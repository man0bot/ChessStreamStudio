(() => {
  'use strict';

  const isFiniteNumber = Number.isFinite;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const round = (value, places = 3) => {
    const scale = 10 ** places;
    return Math.round(value * scale) / scale;
  };
  const optionalNumber = (value) => {
    if (value === null || value === undefined || value === '') return null;
    const number = Number(value);
    return isFiniteNumber(number) ? number : null;
  };

  function metric(values) {
    const clean = values.filter(isFiniteNumber).sort((a, b) => a - b);
    if (!clean.length) {
      return { count: 0, mean: null, mae: null, medianAbs: null, maxAbs: null, p95Abs: null };
    }

    const abs = clean.map(Math.abs).sort((a, b) => a - b);
    const sum = clean.reduce((total, value) => total + value, 0);
    const medianAt = (arr) => {
      const mid = Math.floor(arr.length / 2);
      return arr.length % 2 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
    };

    return {
      count: clean.length,
      mean: sum / clean.length,
      mae: abs.reduce((total, value) => total + value, 0) / abs.length,
      medianAbs: medianAt(abs),
      maxAbs: abs[abs.length - 1],
      p95Abs: abs[Math.max(0, Math.ceil(abs.length * 0.95) - 1)],
    };
  }

  function copyClock(clock) {
    if (!clock || typeof clock !== 'object') return null;
    const white = Number(clock.white);
    const black = Number(clock.black);
    if (!isFiniteNumber(white) || !isFiniteNumber(black)) return null;
    return { white, black };
  }

  function cloneJson(value) {
    if (value == null) return value;
    return JSON.parse(JSON.stringify(value));
  }

  class TimeAudit {
    constructor() {
      this.meta = null;
      this.enabled = false;
      this.reference = new Map();
      this.run = null;
      this.runs = { recording: null, replay: null };
      this.recordingComparison = null;
      this.interactionWindows = new Map();
    }

    setReference(timeline) {
      if (!timeline || !Array.isArray(timeline.plies)) return false;

      this.meta = timeline.meta || {};
      this.enabled = this.meta.liveTiming === true;
      this.reference.clear();

      if (!this.enabled) {
        if (this.run) this.run = null;
        console.log('[TimeAudit] disabled: timeline is not marked liveTiming');
        return false;
      }

      const initial = Number(this.meta.clock?.initial);
      const increment = Number(this.meta.clock?.increment) || 0;

      if (!isFiniteNumber(initial) || initial < 0) {
        console.warn('[TimeAudit] missing valid initial clock; reference not loaded');
        return false;
      }

      const expectedClock = { white: initial, black: initial };

      for (const ply of timeline.plies) {
        const mover = ply?.mover;
        if (mover !== 'white' && mover !== 'black') continue;

        const elapsed = Number(ply.clockElapsed ?? (Number(ply.moveDurationMs) / 1000));
        const expectedMs = Number(ply.moveAtMs);

        if (!isFiniteNumber(elapsed) || elapsed < 0 || !isFiniteNumber(expectedMs)) {
          console.warn('[TimeAudit] incomplete reference timing at ply', ply.ply);
          continue;
        }

        expectedClock[mover] = Math.max(
          0,
          expectedClock[mover] - elapsed + increment
        );

        this.reference.set(Number(ply.ply), {
          ply: Number(ply.ply),
          mover,
          uci: String(ply.uci || ''),
          san: String(ply.san || ''),
          expectedAudioTime: expectedMs / 1000,
          expectedClock: { ...expectedClock },
        });
      }

      console.log(
        '[TimeAudit] reference loaded:',
        this.reference.size,
        'plies; clock',
        initial,
        '+',
        increment
      );

      return this.reference.size > 0;
    }

    startRun(mode, recordingSnapshot = null) {
      if (mode !== 'recording' && mode !== 'replay') {
        console.warn('[TimeAudit] unsupported run mode:', mode);
        return false;
      }

      if (this.run) this.finishRun(this.run.mode, 'replaced by a new run');

      if (mode === 'recording') {
        this.recordingComparison = null;
        this.runs = { recording: null, replay: null };
      } else {
        this.recordingComparison =
          recordingSnapshot && recordingSnapshot.version === 1
            ? cloneJson(recordingSnapshot)
            : null;
        this.runs.replay = null;
      }

      this.interactionWindows.clear();
      this.run = {
        version: 1,
        mode,
        startedAtAudioTime: this._audioTime(),
        startedAtWallTime: performance.now(),
        moves: new Map(),
        replayEvents: [],
      };

      console.log('[TimeAudit] started', mode);
      return true;
    }

    recordReplayEvent(observation = {}) {
      if (!this.enabled || !this.run || this.run.mode !== 'replay') return false;

      const intendedAudioTime = optionalNumber(observation.intendedAudioTime);
      const dispatchAudioTime = optionalNumber(observation.dispatchAudioTime);
      const latenessMs =
        observation.dispatched === true &&
        intendedAudioTime !== null &&
        dispatchAudioTime !== null
          ? (dispatchAudioTime - intendedAudioTime) * 1000
          : null;

      this.run.replayEvents.push({
        eventIndex: Number.isInteger(Number(observation.eventIndex))
          ? Number(observation.eventIndex)
          : null,
        type: String(observation.type || 'unknown'),
        intendedAudioTime,
        observedAudioTime: optionalNumber(observation.observedAudioTime),
        dispatchAudioTime,
        dispatchWallTime: optionalNumber(observation.dispatchWallTime),
        dispatchCompletedWallTime: optionalNumber(observation.dispatchCompletedWallTime),
        dispatchDurationMs: optionalNumber(observation.dispatchDurationMs),
        latenessMs,
        dispatched: observation.dispatched === true,
        reason: observation.reason == null ? null : String(observation.reason),
        dispatchSucceeded: observation.dispatchSucceeded == null
          ? null
          : observation.dispatchSucceeded === true,
      });
      return true;
    }

    recordMove(ply, observation = {}) {
      if (!this.enabled || !this.run) return false;

      const plyNumber = Number(ply?.ply);
      const reference = this.reference.get(plyNumber);

      if (!reference) {
        console.warn('[TimeAudit] no reference entry for ply', plyNumber);
        return false;
      }

      if (this.run.moves.has(plyNumber)) {
        console.warn('[TimeAudit] duplicate move observation ignored for ply', plyNumber);
        return false;
      }

      const wallTime = Number(observation.wallTime);
      const audioTime = Number(observation.audioTime);
      const interaction =
        observation.interaction || this.interactionWindows.get(plyNumber) || null;
      const scheduler = observation.scheduler || null;
      const socketSubmitWallTime = optionalNumber(observation.socketSubmitWallTime);
      const receiveCompletedWallTime = optionalNumber(observation.receiveCompletedWallTime);
      const move = {
        ply: plyNumber,
        mover: reference.mover,
        uci: reference.uci,
        san: reference.san,
        source: observation.fromOpponent ? 'opponent' : 'leela',
        expectedAudioTime: reference.expectedAudioTime,
        actualAudioTime: isFiniteNumber(audioTime) ? audioTime : null,
        rawAudioTime: isFiniteNumber(audioTime) ? audioTime : null,
        observedWallTime: isFiniteNumber(wallTime) ? wallTime : null,
        scheduledAudioTime: optionalNumber(scheduler?.targetAudioTime),
        schedulerDispatchAudioTime: optionalNumber(scheduler?.dispatchAudioTime),
        schedulerDispatchWallTime: optionalNumber(scheduler?.dispatchWallTime),
        schedulerLatenessMs: optionalNumber(scheduler?.latenessMs),
        socketSubmitAudioTime: optionalNumber(observation.socketSubmitAudioTime),
        socketSubmitWallTime,
        receiveCompletedAudioTime: optionalNumber(observation.receiveCompletedAudioTime),
        receiveCompletedWallTime,
        receiveProcessingMs:
          socketSubmitWallTime !== null && receiveCompletedWallTime !== null
            ? receiveCompletedWallTime - socketSubmitWallTime
            : null,
        timingBasis: 'direct-audio-clock',
        expectedClock: { ...reference.expectedClock },
        actualClock: copyClock(observation.clock),
        displayedClockText: cloneJson(observation.displayedClockText || null),
        wireClock: copyClock(observation.wireClock),
        interaction: null,
      };

      if (
        !observation.fromOpponent &&
        interaction &&
        Number(interaction.ply) === plyNumber &&
        isFiniteNumber(Number(interaction.pauseRealTime)) &&
        isFiniteNumber(Number(interaction.audioStart)) &&
        isFiniteNumber(Number(interaction.windowMs))
      ) {
        move.interaction = {
          ply: plyNumber,
          pauseRealTime: Number(interaction.pauseRealTime),
          audioStart: Number(interaction.audioStart),
          scheduledPauseAudioTime: Number(
            interaction.scheduledPauseAudioTime
          ),
          windowMs: Number(interaction.windowMs),
          interactionEndRealTime: Number(interaction.interactionEndRealTime),
          interactionDurationMs: Number(interaction.interactionDurationMs),
          pauseDispatchAudioTime: optionalNumber(interaction.pauseDispatchAudioTime),
          pauseDispatchLatenessMs: optionalNumber(interaction.pauseDispatchLatenessMs),
          audioAdvancedTo: optionalNumber(interaction.audioAdvancedTo),
          audioAdvanceDeltaMs: optionalNumber(interaction.audioAdvanceDeltaMs),
          audioAdvanceError: interaction.audioAdvanceError == null
            ? null
            : String(interaction.audioAdvanceError),
        };

        if (this._applyInteractionTime(move)) {
          // The pause-window mapping is complete already.
        } else {
          move.actualAudioTime = null;
          move.timingBasis = 'awaiting-pause-window-normalization';
        }
      }

      this.run.moves.set(plyNumber, move);
      return true;
    }

    setInteractionWindow(ply, interaction) {
      const plyNumber = Number(ply);
      if (!Number.isFinite(plyNumber) || !interaction) return false;

      const saved = {
        ...this.interactionWindows.get(plyNumber),
        ...cloneJson(interaction),
        ply: plyNumber,
      };
      this.interactionWindows.set(plyNumber, saved);

      const move = this.run?.moves.get(plyNumber);
      if (!move) return true;

      move.interaction = { ...saved };
      return this._applyInteractionTime(move);
    }

    normalizeInteraction(ply, interaction) {
      return this.setInteractionWindow(ply, interaction);
    }

    _applyInteractionTime(move) {
      const interaction = move.interaction;
      const duration = Number(interaction?.interactionDurationMs);
      const endTime = Number(interaction?.interactionEndRealTime);
      const pauseTime = Number(interaction?.pauseRealTime);

      if (
        !isFiniteNumber(duration) ||
        duration <= 0 ||
        !isFiniteNumber(endTime) ||
        !isFiniteNumber(pauseTime) ||
        !isFiniteNumber(move.observedWallTime)
      ) {
        return false;
      }

      const progress = clamp(
        (move.observedWallTime - pauseTime) / duration,
        0,
        1
      );

      // Use the intended narration anchor, not the browser's late pause
      // execution time. Fall back to audioStart for older audit snapshots.
      const timelineStart = isFiniteNumber(
        Number(interaction.scheduledPauseAudioTime)
      )
        ? Number(interaction.scheduledPauseAudioTime)
        : Number(interaction.audioStart);

      move.actualAudioTime = round(
        timelineStart +
        progress * (Number(interaction.windowMs) / 1000)
      );
      move.timingBasis = 'normalized-pause-window';
      return true;
    }

    finishRun(mode, reason = 'finished') {
      if (!this.run || this.run.mode !== mode) return null;

      const run = this.run;
      const snapshot = {
        version: 1,
        mode: run.mode,
        startedAtAudioTime: run.startedAtAudioTime,
        startedAtWallTime: run.startedAtWallTime,
        finishedAtAudioTime: this._audioTime(),
        finishedAtWallTime: performance.now(),
        finishReason: reason,
        expectedPlies: [...this.reference.keys()].sort((a, b) => a - b),
        moves: [...run.moves.values()]
          .sort((a, b) => a.ply - b.ply)
          .map(move => cloneJson(move)),
        replayEvents: (run.replayEvents || []).map(event => cloneJson(event)),
      };

      this.runs[mode] = snapshot;
      this.run = null;
      this.interactionWindows.clear();
      this._report(snapshot);

      return cloneJson(snapshot);
    }

    exportRun(mode) {
      const snapshot =
        this.run?.mode === mode
          ? {
              version: 1,
              mode,
              startedAtAudioTime: this.run.startedAtAudioTime,
              startedAtWallTime: this.run.startedAtWallTime,
              expectedPlies: [...this.reference.keys()].sort((a, b) => a - b),
              moves: [...this.run.moves.values()]
                .sort((a, b) => a.ply - b.ply)
                .map(move => cloneJson(move)),
              replayEvents: (this.run.replayEvents || []).map(event => cloneJson(event)),
            }
          : this.runs[mode];

      return snapshot ? cloneJson(snapshot) : null;
    }

    _summarizeRun(snapshot) {
      if (!snapshot) return null;

      const moves = snapshot.moves || [];
      const expected = new Set(snapshot.expectedPlies || []);
      const observed = new Set(moves.map(move => Number(move.ply)));
      const missingPlies = [...expected]
        .filter(ply => !observed.has(Number(ply)))
        .sort((a, b) => a - b);

      // Signed differences consistently use observed minus baseline.
      const clockDeltaMs = (baseline, observed) => {
        if (!baseline || !observed) return null;
        return {
          white: round((observed.white - baseline.white) * 1000, 1),
          black: round((observed.black - baseline.black) * 1000, 1),
        };
      };

      const moveRows = moves.map(move => {
        const errorMs =
          isFiniteNumber(move.actualAudioTime) &&
          isFiniteNumber(move.expectedAudioTime)
            ? (move.actualAudioTime - move.expectedAudioTime) * 1000
            : null;
        const expectedVsInternal = clockDeltaMs(
          move.expectedClock,
          move.wireClock
        );
        const internalVsDisplayed = clockDeltaMs(
          move.wireClock,
          move.actualClock
        );
        const expectedVsDisplayed = clockDeltaMs(
          move.expectedClock,
          move.actualClock
        );

        return {
          ply: move.ply,
          mover: move.mover,
          move: move.san,
          expectedAudioTime: round(move.expectedAudioTime, 3),
          actualAudioTime: isFiniteNumber(move.actualAudioTime)
            ? round(move.actualAudioTime, 3)
            : null,
          timingErrorMs: errorMs == null ? null : round(errorMs, 2),
          timingBasis: move.timingBasis,
          // Keep the original field as an alias for expected vs displayed.
          clockDifferenceMs: expectedVsDisplayed,
          clockComparisonsMs: {
            expectedVsInternal,
            internalVsDisplayed,
            expectedVsDisplayed,
          },
        };
      });

      const timingValues = moveRows
        .map(row => row.timingErrorMs)
        .filter(isFiniteNumber);
      const timingByMover = {};
      for (const mover of ['white', 'black']) {
        timingByMover[mover] = this._compactMetric(
          moveRows.filter(row => row.mover === mover).map(row => row.timingErrorMs)
        );
      }

      const clockErrors = [];
      const clockComparisonValues = {
        expectedVsInternal: [],
        internalVsDisplayed: [],
        expectedVsDisplayed: [],
      };
      for (const row of moveRows) {
        if (row.clockDifferenceMs) {
          clockErrors.push(
            row.clockDifferenceMs.white,
            row.clockDifferenceMs.black
          );
        }
        for (const name of Object.keys(clockComparisonValues)) {
          const comparison = row.clockComparisonsMs?.[name];
          if (!comparison) continue;
          clockComparisonValues[name].push(
            comparison.white,
            comparison.black
          );
        }
      }
      const clockComparisonsMs = Object.fromEntries(
        Object.entries(clockComparisonValues).map(([name, values]) => [
          name,
          this._compactMetric(values),
        ])
      );

      const opponentMoves = moves.filter(move => move.source === 'opponent');
      const leelaMoves = moves.filter(move => move.source === 'leela');
      const replayEvents = snapshot.replayEvents || [];
      const dispatchedEvents = replayEvents.filter(event => event.dispatched);
      const eventTypes = new Map();

      for (const event of replayEvents) {
        if (!eventTypes.has(event.type)) eventTypes.set(event.type, []);
        eventTypes.get(event.type).push(event);
      }

      const eventTypeSummary = [...eventTypes.entries()].map(([type, events]) => {
        const dispatched = events.filter(event => event.dispatched);
        const lateness = dispatched.map(event => event.latenessMs).filter(isFiniteNumber);
        const duration = dispatched
          .map(event => event.dispatchDurationMs)
          .filter(isFiniteNumber);
        return {
          type,
          recorded: events.length,
          dispatched: dispatched.length,
          coalesced: events.filter(event => event.reason === 'coalesced').length,
          failed: dispatched.filter(event => event.dispatchSucceeded === false).length,
          latenessMs: this._compactMetric(lateness),
          dispatchDurationMs: this._compactMetric(duration),
        };
      }).sort((a, b) => a.type.localeCompare(b.type));

      const dispatchDurations = dispatchedEvents
        .map(event => event.dispatchDurationMs)
        .filter(isFiniteNumber);
      const eventLateness = dispatchedEvents
        .map(event => event.latenessMs)
        .filter(isFiniteNumber);

      return {
        mode: snapshot.mode,
        finishReason: snapshot.finishReason || null,
        moves: {
          expected: expected.size,
          observed: moves.length,
          missingPlies,
          timingErrorMs: this._compactMetric(timingValues),
          timingErrorByMoverMs: timingByMover,
          clockDifferenceMs: this._compactMetric(clockErrors),
          clockComparisonsMs,
          rows: moveRows,
        },
        schedulerLatenessMs: this._compactMetric(
          opponentMoves.map(move => move.schedulerLatenessMs)
        ),
        fakeSocketHandoffMs: this._compactMetric(
          moves.map(move => move.receiveProcessingMs)
        ),
        leelaPauseDispatchLatenessMs: this._compactMetric(
          leelaMoves.map(move => move.interaction?.pauseDispatchLatenessMs)
        ),
        replayEvents: snapshot.mode === 'replay' ? {
          recorded: replayEvents.length,
          dispatched: dispatchedEvents.length,
          coalesced: replayEvents.filter(event => event.reason === 'coalesced').length,
          failed: dispatchedEvents.filter(event => event.dispatchSucceeded === false).length,
          skipped: replayEvents.filter(event =>
            !event.dispatched && event.reason !== 'coalesced'
          ).length,
          latenessMs: this._compactMetric(eventLateness),
          dispatchDurationMs: this._compactMetric(dispatchDurations),
          byType: eventTypeSummary,
        } : null,
      };
    }

    _compactMetric(values) {
      const stats = metric((values || []).filter(isFiniteNumber));
      return {
        samples: stats.count,
        meanSigned: stats.mean == null ? null : round(stats.mean, 2),
        meanAbsolute: stats.mae == null ? null : round(stats.mae, 2),
        medianAbsolute: stats.medianAbs == null ? null : round(stats.medianAbs, 2),
        p95Absolute: stats.p95Abs == null ? null : round(stats.p95Abs, 2),
        maximumAbsolute: stats.maxAbs == null ? null : round(stats.maxAbs, 2),
      };
    }

    _summarizeReplayComparison(replaySnapshot, recordingSnapshot) {
      if (!replaySnapshot || !recordingSnapshot) return null;
      const originalByPly = new Map(
        (recordingSnapshot.moves || []).map(move => [Number(move.ply), move])
      );
      const rows = [];

      for (const replayMove of replaySnapshot.moves || []) {
        const original = originalByPly.get(Number(replayMove.ply));
        if (
          !original ||
          !isFiniteNumber(original.actualAudioTime) ||
          !isFiniteNumber(replayMove.actualAudioTime)
        ) continue;

        rows.push({
          ply: replayMove.ply,
          move: replayMove.san,
          differenceMs: round(
            (replayMove.actualAudioTime - original.actualAudioTime) * 1000,
            2
          ),
        });
      }

      return {
        differenceMs: this._compactMetric(rows.map(row => row.differenceMs)),
        rows,
      };
    }

    // Compact, calculated report intended for sharing and review.
    exportResults() {
      const recording = this.recordingComparison || this.exportRun('recording');
      const replay = this.exportRun('replay');
      return cloneJson({
        version: 2,
        referencePlies: this.reference.size,
        clock: this.meta?.clock || null,
        recording: this._summarizeRun(recording),
        replay: this._summarizeRun(replay),
        replayComparedWithRecording: this._summarizeReplayComparison(replay, recording),
      });
    }

    // Full raw observations remain available when low-level debugging is needed.
    exportDetailedResults() {
      return cloneJson({
        reference: [...this.reference.values()],
        recording: this.recordingComparison || this.exportRun('recording'),
        replay: this.exportRun('replay'),
      });
    }

    reset() {
      this.run = null;
      this.runs = { recording: null, replay: null };
      this.recordingComparison = null;
      this.interactionWindows.clear();
      console.log('[TimeAudit] reset');
    }

    _audioTime() {
      return Number(document.getElementById('narration')?.currentTime) || 0;
    }

    _report(snapshot) {
      const expectedPlySet = new Set(snapshot.expectedPlies || []);
      const observedPlySet = new Set(snapshot.moves.map(move => move.ply));
      const missing = [...expectedPlySet]
        .filter(ply => !observedPlySet.has(ply))
        .sort((a, b) => a - b);

      const rows = snapshot.moves.map(move => {
        const errorMs =
          isFiniteNumber(move.actualAudioTime) &&
          isFiniteNumber(move.expectedAudioTime)
            ? (move.actualAudioTime - move.expectedAudioTime) * 1000
            : null;

        const whiteClockError =
          move.actualClock && move.expectedClock
            ? (move.actualClock.white - move.expectedClock.white) * 1000
            : null;
        const blackClockError =
          move.actualClock && move.expectedClock
            ? (move.actualClock.black - move.expectedClock.black) * 1000
            : null;

        return {
          ply: move.ply,
          side: move.mover,
          source: move.source,
          move: move.san + ' (' + move.uci + ')',
          expected_s: move.expectedAudioTime,
          actual_s: move.actualAudioTime,
          raw_audio_s: move.rawAudioTime,
          observed_wall_ms: move.observedWallTime,
          scheduled_s: move.scheduledAudioTime ?? '',
          scheduler_dispatch_s: move.schedulerDispatchAudioTime ?? '',
          scheduler_late_ms: move.schedulerLatenessMs == null
            ? ''
            : round(move.schedulerLatenessMs, 2),
          socket_submit_s: move.socketSubmitAudioTime ?? '',
          receive_complete_s: move.receiveCompletedAudioTime ?? '',
          receive_processing_ms: move.receiveProcessingMs == null
            ? ''
            : round(move.receiveProcessingMs, 2),
          error_ms: errorMs == null ? 'pending' : round(errorMs, 1),
          expected_white_s: move.expectedClock.white,
          displayed_white_s: move.actualClock?.white ?? '',
          expected_black_s: move.expectedClock.black,
          displayed_black_s: move.actualClock?.black ?? '',
          displayed_clock_text: move.displayedClockText
            ? `W ${move.displayedClockText.white || '—'} / B ${move.displayedClockText.black || '—'}`
            : 'unavailable',
          fake_socket_white_s: move.wireClock?.white ?? '',
          fake_socket_black_s: move.wireClock?.black ?? '',
          white_clock_error_ms: whiteClockError == null ? '' : round(whiteClockError, 1),
          black_clock_error_ms: blackClockError == null ? '' : round(blackClockError, 1),
          timestamp_basis: move.timingBasis,
          pause_dispatch_audio_s: move.interaction?.pauseDispatchAudioTime ?? '',
          pause_dispatch_lateness_ms: move.interaction?.pauseDispatchLatenessMs ?? '',
          audio_advanced_to_s: move.interaction?.audioAdvancedTo ?? '',
          audio_advance_delta_ms: move.interaction?.audioAdvanceDeltaMs ?? '',
          audio_advance_error: move.interaction?.audioAdvanceError ?? '',
        };
      });

      const timingErrors = rows
        .map(row => row.error_ms)
        .filter(isFiniteNumber);
      const clockErrors = [];
      for (const move of snapshot.moves) {
        if (!move.actualClock || !move.expectedClock) continue;
        clockErrors.push((move.actualClock.white - move.expectedClock.white) * 1000);
        clockErrors.push((move.actualClock.black - move.expectedClock.black) * 1000);
      }

      const timingStats = metric(timingErrors);
      const clockStats = metric(clockErrors);
      const schedulerLatenessStats = metric(
        snapshot.moves
          .filter(move => move.source === 'opponent')
          .map(move => move.schedulerLatenessMs)
          .filter(isFiniteNumber)
      );
      const receiveProcessingStats = metric(
        snapshot.moves
          .map(move => move.receiveProcessingMs)
          .filter(isFiniteNumber)
      );
      const pauseDispatchLatenessStats = metric(
        snapshot.moves
          .filter(move => move.source === 'leela')
          .map(move => move.interaction?.pauseDispatchLatenessMs)
          .filter(isFiniteNumber)
      );
      const sideStats = {};

      for (const side of ['white', 'black']) {
        const sideErrors = rows
          .filter(row => row.side === side)
          .map(row => row.error_ms)
          .filter(isFiniteNumber);
        sideStats[side] = metric(sideErrors);
      }

      console.groupCollapsed(
        '[TimeAudit] ' + snapshot.mode + ' — ' + snapshot.moves.length +
        '/' + expectedPlySet.size + ' moves observed'
      );
      console.log('Finish reason:', snapshot.finishReason || 'not finished');
      console.log('Timing error statistics (milliseconds):', {
        samples: timingStats.count,
        meanSignedError: timingStats.mean == null ? null : round(timingStats.mean, 1),
        meanAbsoluteError: timingStats.mae == null ? null : round(timingStats.mae, 1),
        medianAbsoluteError: timingStats.medianAbs == null ? null : round(timingStats.medianAbs, 1),
        maximumAbsoluteError: timingStats.maxAbs == null ? null : round(timingStats.maxAbs, 1),
        percentile95AbsoluteError: timingStats.p95Abs == null ? null : round(timingStats.p95Abs, 1),
      });
      console.log('Master scheduler deadline-to-dispatch lateness (milliseconds):', {
        samples: schedulerLatenessStats.count,
        mean: schedulerLatenessStats.mean == null ? null : round(schedulerLatenessStats.mean, 2),
        median: schedulerLatenessStats.medianAbs == null ? null : round(schedulerLatenessStats.medianAbs, 2),
        p95: schedulerLatenessStats.p95Abs == null ? null : round(schedulerLatenessStats.p95Abs, 2),
        max: schedulerLatenessStats.maxAbs == null ? null : round(schedulerLatenessStats.maxAbs, 2),
      });
      console.log('FakeSocket-to-Lichess synchronous handoff duration (milliseconds):', {
        samples: receiveProcessingStats.count,
        mean: receiveProcessingStats.mean == null ? null : round(receiveProcessingStats.mean, 2),
        median: receiveProcessingStats.medianAbs == null ? null : round(receiveProcessingStats.medianAbs, 2),
        p95: receiveProcessingStats.p95Abs == null ? null : round(receiveProcessingStats.p95Abs, 2),
        max: receiveProcessingStats.maxAbs == null ? null : round(receiveProcessingStats.maxAbs, 2),
      });
      console.log('Leela pause deadline-to-dispatch lateness (milliseconds):', {
        samples: pauseDispatchLatenessStats.count,
        mean: pauseDispatchLatenessStats.mean == null ? null : round(pauseDispatchLatenessStats.mean, 2),
        median: pauseDispatchLatenessStats.medianAbs == null ? null : round(pauseDispatchLatenessStats.medianAbs, 2),
        p95: pauseDispatchLatenessStats.p95Abs == null ? null : round(pauseDispatchLatenessStats.p95Abs, 2),
        max: pauseDispatchLatenessStats.maxAbs == null ? null : round(pauseDispatchLatenessStats.maxAbs, 2),
      });
      console.log('Displayed clock difference statistics (milliseconds):', {
        samples: clockStats.count,
        meanSignedDifference: clockStats.mean == null ? null : round(clockStats.mean, 1),
        meanAbsoluteDifference: clockStats.mae == null ? null : round(clockStats.mae, 1),
        medianAbsoluteDifference: clockStats.medianAbs == null ? null : round(clockStats.medianAbs, 1),
        maximumAbsoluteDifference: clockStats.maxAbs == null ? null : round(clockStats.maxAbs, 1),
        percentile95AbsoluteDifference: clockStats.p95Abs == null ? null : round(clockStats.p95Abs, 1),
      });
      console.log('Timing error statistics by mover (milliseconds):', {
        white: {
          samples: sideStats.white.count,
          meanSignedError: sideStats.white.mean == null ? null : round(sideStats.white.mean, 1),
          meanAbsoluteError: sideStats.white.mae == null ? null : round(sideStats.white.mae, 1),
          p95AbsoluteError: sideStats.white.p95Abs == null ? null : round(sideStats.white.p95Abs, 1),
        },
        black: {
          samples: sideStats.black.count,
          meanSignedError: sideStats.black.mean == null ? null : round(sideStats.black.mean, 1),
          meanAbsoluteError: sideStats.black.mae == null ? null : round(sideStats.black.mae, 1),
          p95AbsoluteError: sideStats.black.p95Abs == null ? null : round(sideStats.black.p95Abs, 1),
        },
      });
      console.table(rows);

      if (snapshot.mode === 'replay') {
        const eventGroups = new Map();
        for (const event of snapshot.replayEvents || []) {
          if (!eventGroups.has(event.type)) {
            eventGroups.set(event.type, { count: 0, dispatched: 0, coalesced: 0, lateness: [] });
          }
          const group = eventGroups.get(event.type);
          group.count++;
          if (event.dispatched) {
            group.dispatched++;
            if (isFiniteNumber(event.latenessMs)) group.lateness.push(event.latenessMs);
          } else if (event.reason === 'coalesced') {
            group.coalesced++;
          }
        }

        const eventSummary = [...eventGroups.entries()].map(([type, group]) => {
          const stats = metric(group.lateness);
          return {
            type,
            recordedEvents: group.count,
            dispatched: group.dispatched,
            coalesced: group.coalesced,
            meanLatenessMs: stats.mean == null ? null : round(stats.mean, 2),
            medianAbsLatenessMs: stats.medianAbs == null ? null : round(stats.medianAbs, 2),
            p95AbsLatenessMs: stats.p95Abs == null ? null : round(stats.p95Abs, 2),
            maxAbsLatenessMs: stats.maxAbs == null ? null : round(stats.maxAbs, 2),
          };
        });

        const allEventLateness = (snapshot.replayEvents || [])
          .filter(event => event.dispatched)
          .map(event => event.latenessMs)
          .filter(isFiniteNumber);
        const eventStats = metric(allEventLateness);
        console.log('Replay input-event dispatch timing (milliseconds):', {
          recordedEvents: (snapshot.replayEvents || []).length,
          dispatchedEvents: allEventLateness.length,
          meanSignedLateness: eventStats.mean == null ? null : round(eventStats.mean, 2),
          meanAbsoluteLateness: eventStats.mae == null ? null : round(eventStats.mae, 2),
          medianAbsoluteLateness: eventStats.medianAbs == null ? null : round(eventStats.medianAbs, 2),
          p95AbsoluteLateness: eventStats.p95Abs == null ? null : round(eventStats.p95Abs, 2),
          maximumAbsoluteLateness: eventStats.maxAbs == null ? null : round(eventStats.maxAbs, 2),
        });
        console.table(eventSummary);
      }

      if (missing.length) {
        console.warn('[TimeAudit] expected plies not observed:', missing);
      }

      if (snapshot.mode === 'replay' && this.recordingComparison) {
        this._reportReplayComparison(snapshot, this.recordingComparison);
      }

      console.groupEnd();
    }

    _reportReplayComparison(replaySnapshot, recordingSnapshot) {
      const originalByPly = new Map(
        (recordingSnapshot.moves || []).map(move => [Number(move.ply), move])
      );
      const rows = [];

      for (const replayMove of replaySnapshot.moves) {
        const original = originalByPly.get(Number(replayMove.ply));
        if (
          !original ||
          !isFiniteNumber(original.actualAudioTime) ||
          !isFiniteNumber(replayMove.actualAudioTime)
        ) {
          continue;
        }

        rows.push({
          ply: replayMove.ply,
          move: replayMove.san + ' (' + replayMove.uci + ')',
          original_s: original.actualAudioTime,
          replay_s: replayMove.actualAudioTime,
          replay_minus_original_ms: round(
            (replayMove.actualAudioTime - original.actualAudioTime) * 1000,
            1
          ),
        });
      }

      const stats = metric(rows.map(row => row.replay_minus_original_ms));
      console.log('Replay versus original recording (milliseconds):', {
        samples: stats.count,
        meanSignedDifference: stats.mean == null ? null : round(stats.mean, 1),
        meanAbsoluteDifference: stats.mae == null ? null : round(stats.mae, 1),
        medianAbsoluteDifference: stats.medianAbs == null ? null : round(stats.medianAbs, 1),
        maximumAbsoluteDifference: stats.maxAbs == null ? null : round(stats.maxAbs, 1),
        percentile95AbsoluteDifference: stats.p95Abs == null ? null : round(stats.p95Abs, 1),
      });
      console.table(rows);
    }
  }

  window.timeAudit = new TimeAudit();
  console.log('[TimeAudit] module ready');
})();
