(() => {
  'use strict';
  const MAX_TIMEOUT_MS = 2147483647;

  class MasterTimelineScheduler {
    constructor() {
      this.events = new Map();
      this.nextId = 0;
      this.timer = null;
      this.audio = null;
      this.onAudioClockChange = this.onAudioClockChange.bind(this);
      this.onVisibilityChange = this.onVisibilityChange.bind(this);
      document.addEventListener('visibilitychange', this.onVisibilityChange);
      document.addEventListener('DOMContentLoaded', () => this.arm());
    }

    getAudio() {
      const audio = document.getElementById('narration');
      if (audio !== this.audio) {
        if (this.audio) {
          for (const type of ['playing', 'pause', 'ratechange', 'seeked', 'ended']) {
            this.audio.removeEventListener(type, this.onAudioClockChange);
          }
        }
        this.audio = audio || null;
        if (this.audio) {
          for (const type of ['playing', 'pause', 'ratechange', 'seeked', 'ended']) {
            this.audio.addEventListener(type, this.onAudioClockChange);
          }
        }
      }
      return this.audio;
    }

    scheduleAt(audioTimeMs, callback, metadata = {}) {
      const targetMs = Number(audioTimeMs);
      if (!Number.isFinite(targetMs)) {
        throw new Error(`Invalid absolute narration timestamp: ${audioTimeMs}`);
      }
      if (typeof callback !== 'function') {
        throw new TypeError('Master scheduler callback must be a function');
      }

      const id = ++this.nextId;
      this.events.set(id, {
        id,
        sequence: id,
        targetAudioTime: targetMs / 1000,
        callback,
        source: metadata.source || 'unspecified',
      });
      this.arm();
      return { scheduler: 'master-timeline', id };
    }

    cancel(handle) {
      if (!handle || handle.scheduler !== 'master-timeline') return false;
      const removed = this.events.delete(handle.id);
      if (removed) this.arm();
      return removed;
    }

    cancelAll() {
      this.events.clear();
      this.clearTimer();
    }

    get pendingCount() {
      return this.events.size;
    }

    clearTimer() {
      if (this.timer !== null) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    }

    onAudioClockChange() {
      this.wake();
    }

    onVisibilityChange() {
      if (document.visibilityState === 'visible') this.wake();
    }

    orderedEvents() {
      return [...this.events.values()].sort((a, b) =>
        a.targetAudioTime - b.targetAudioTime || a.sequence - b.sequence
      );
    }

    arm() {
      this.clearTimer();
      if (!this.events.size) return;

      const audio = this.getAudio();
      if (!audio || !Number.isFinite(Number(audio.currentTime))) return;

      const currentTime = Number(audio.currentTime);
      const next = this.orderedEvents()[0];

      // Already-due events are dispatched asynchronously, including after
      // a seek past the deadline while playback is paused.
      if (next.targetAudioTime <= currentTime) {
        this.timer = setTimeout(() => {
          this.timer = null;
          this.wake();
        }, 0);
        return;
      }

      if (audio.paused || audio.ended) return;
      const playbackRate = Number(audio.playbackRate);
      if (!Number.isFinite(playbackRate) || playbackRate <= 0) return;

      const remainingAudioMs = (next.targetAudioTime - currentTime) * 1000;
      const remainingWallMs = remainingAudioMs / playbackRate;
      const delay = Math.max(1, Math.min(MAX_TIMEOUT_MS, remainingWallMs));
      this.timer = setTimeout(() => {
        this.timer = null;
        this.wake();
      }, delay);
    }

    wake() {
      this.clearTimer();
      const audio = this.getAudio();
      if (!audio) return;

      const currentAudioTime = Number(audio.currentTime);
      if (!Number.isFinite(currentAudioTime)) return;

      const due = this.orderedEvents().filter(
        entry => entry.targetAudioTime <= currentAudioTime
      );
      for (const entry of due) {
        if (!this.events.delete(entry.id)) continue;
        const dispatchAudioTime = Number(audio.currentTime);
        const dispatchWallTime = performance.now();
        const timing = Object.freeze({
          targetAudioTime: entry.targetAudioTime,
          dispatchAudioTime,
          dispatchWallTime,
          latenessMs: Math.max(
            0,
            (dispatchAudioTime - entry.targetAudioTime) * 1000
          ),
          source: entry.source,
          sequence: entry.sequence,
        });
        try {
          entry.callback(timing);
        } catch (error) {
          console.error('[MasterScheduler] scheduled callback failed:', error);
        }
      }
      this.arm();
    }
  }

  window.masterScheduler = new MasterTimelineScheduler();
  console.log('[MasterScheduler] narration-anchored scheduler ready');
})();
