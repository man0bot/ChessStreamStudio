export class FakeSocket extends EventTarget {
	// Static constants — mirror WebSocket so `WebSocket.OPEN` etc. resolve

	static CONNECTING = 0;
	static OPEN = 1;
	static CLOSING = 2;
	static CLOSED = 3;
	constructor(url) {
		super();
		console.log('[FakeSocket] #' + (window.__socketCount = (window.__socketCount||0)+1) + ' created at', new Date().toISOString());
		this.readyState = FakeSocket.OPEN;
		this.bufferedAmount = 0;   // no bytes waiting to send
		this.binaryType = 'blob';  // default per WebSocket spec
		this.protocol = '';        // no subprotocol
		this.extensions = '';      // no extensions
		this.url = url;            // public url (real WebSocket is readonly)
		this.onerror = null;       // error handler slot
		this._url = url;
		this.onmessage = this.onopen = this.onclose = null;
		this.plies = []; this.meta = null; this.i = 0;
		this.clockRemaining = null; this.clockIncrement = 0;
		this.opened = false; this.loaded = false; this.scheduled = false;
		this.timer = null; this.bornAt = performance.now();
		// If main.js already fetched before we were constructed, load now
		if (window.__timeline__) this.load(window.__timeline__);

		setTimeout(() => {
				this.opened = true;
				if (this.url && this.url.includes('/play/')) {
    setTimeout(() => {
        this._receive({ t: 'crowd', d: { white: true, black: true } });
    }, 50);
}
				if (this.onopen) this.onopen(new Event ('open'));
				this._maybeStart();
				}, 100);
	}

	load(data) {
		this._cancelScheduledEvent();
		this.meta = data.meta;
		this.plies = data.plies;
		this.i = 0;

		if (this.meta?.liveTiming) {
			try {
				window.parent?.timeAudit?.setReference(data);
			} catch (err) {
				console.warn('[TimeAudit] could not load reference timeline:', err);
			}
		}
		try {
 			 window.parent.__studioHasTerminalEvent = !!(
    			this.meta.liveTiming &&
    			this.meta.end &&
    			Number.isFinite(this.meta.terminalAtMs)
  			);

  			window.parent.__studioGameEnded = false;
			} catch (err) {
  			console.warn('[FakeSocket] Could not publish terminal state:', err);
			}
		const initial = Number(this.meta.clock?.initial);
		const initialSeconds = Number.isFinite(initial) ? initial : 180;

		this.liveClock = this.meta.liveTiming
  		? {
      		white: initialSeconds,
      		black: initialSeconds,
    		}
  		: null;
		const initialClock = Number(this.meta?.clock?.initial);

		this.clockIncrement = Number(this.meta?.clock?.increment) || 0;

		this.clockRemaining =
  	this.meta?.liveTiming && Number.isFinite(initialClock)
    ? { white: initialClock, black: initialClock }
    : null;

		// Initialize the parent Studio's Leela timing controller.
		if (this.meta?.liveTiming) {
  		try {
    	window.parent?.leelaTimingController?.initialize(
    	  this.meta,
      	this.plies[0] ?? null,
      	this.plies[1] ?? null
    	);
  	} catch (err) {
    		console.warn('[Leela timing] initialization failed:', err);
  		}
		}
		this.scheduled = false;
		this.loaded = true;
		console.log(`Timeline: ${this.plies.length} plies, you are ${this.meta.playerColor}`);
		this._maybeStart();
	}

	_maybeStart() {
    if (!this.opened || !this.loaded || this.scheduled || this.i !== 0) return;
    if (this.meta.playerColor === 'white') return;

    this.scheduled = true;

    const firstMove = this.plies[this.i];
    if (firstMove) this._opponentMove(firstMove);
	}

	send(raw) {
		if (raw === 'p') {
    	setTimeout(() => this.onmessage?.({ data: '0' }), 30);
   	 	return;
 	 	}
		console.log('[FakeSocket.send]', raw, '| loaded:', this.loaded, '| i:', this.i);
		let data;
		try { data = JSON.parse(raw); } catch { return; }
		if (!data || data.t !== 'move' || !this.loaded) return;

		const p = this.plies[this.i];
		console.log('📥 expecting:', p ? `${p.mover} ${p.uci}` : 'END', '| got:', data.d.u);
		if (!p || p.mover !== this.meta.playerColor || p.uci !== data.d.u) {
			console.warn(`Rejected ${data.d.u}; expected ${p ? p.uci : 'END'}`);
			return;
		}
		this._receive({ t: 'ack', d: data.d.a });

		setTimeout(() => {
    	this._emit(p, false, data.d);
    	this.i++;
    	this._afterPly(p);
		}, 0);
	}

_cancelScheduledEvent() {
    if (!this.timer) return;

    if (this.timer.scheduler === 'master-timeline') {
        window.parent?.masterScheduler?.cancel(this.timer);
    } else {
        cancelAnimationFrame(this.timer);
    }
    this.timer = null;
}

_scheduleAt(audioTimeMs, callback) {
    const targetMs = Number(audioTimeMs);
    if (!Number.isFinite(targetMs)) {
        throw new Error(`Invalid absolute narration timestamp: ${audioTimeMs}`);
    }

    this._cancelScheduledEvent();

    const scheduler = window.parent?.masterScheduler;
    if (scheduler && typeof scheduler.scheduleAt === 'function') {
        this.timer = scheduler.scheduleAt(
            targetMs,
            timing => {
                this.timer = null;
                callback(timing);
            },
            { source: 'FakeSocket' }
        );
        return;
    }

    // Compatibility path for pages opened without the Studio shell.
    if (!window.__warnedLegacyMoveScheduler) {
        console.warn(
            '[FakeSocket] Master scheduler unavailable; using legacy RAF timing fallback'
        );
        window.__warnedLegacyMoveScheduler = true;
    }

    const check = () => {
        let currentTime;
        try {
            currentTime = window.parent
                .document
                .getElementById('narration')
                ?.currentTime;
        } catch (err) {
            console.warn('[FakeSocket] Cannot read narration clock:', err);
        }

        if (!Number.isFinite(currentTime) || currentTime * 1000 < targetMs) {
            this.timer = requestAnimationFrame(check);
            return;
        }

        this.timer = null;
        callback({
            targetAudioTime: targetMs / 1000,
            dispatchAudioTime: currentTime,
            dispatchWallTime: window.parent?.performance?.now?.() ?? performance.now(),
            latenessMs: Math.max(0, currentTime * 1000 - targetMs),
            source: 'legacy-raf-fallback',
        });
    };
    this.timer = requestAnimationFrame(check);
}

_opponentMove(p) {
    if (!p) return;

    this._scheduleAt(p.moveAtMs, timing => {
        // Ignore a stale callback if the timeline has advanced.
        if (this.plies[this.i] !== p) return;
        if (p.mover === this.meta.playerColor) return;

        this._emit(p, true, null, timing);
        this.i++;
        this._afterPly(p);
    });
}

_afterPly(lastPly) {
    if (this.meta?.liveTiming && lastPly) {
        this._notifyLeelaTiming(lastPly);
    }

    const next = this.plies[this.i];

    if (!next) {
        const end = this.meta.end;
        if (!end) return;

        const finishGame = () => {
            const endData = { ...end };

            if (this.meta.liveTiming && this.liveClock) {
                const finalClock = { ...this.liveClock };

                // The terminal side continues thinking after the
                // final move. No increment is awarded for resignation.
                if (this.meta.terminalColor) {
                    finalClock[this.meta.terminalColor] = Math.max(
                        0,
                        finalClock[this.meta.terminalColor] -
                            this.meta.terminalThinkMs / 1000
                    );
                }

                endData.clock = {
                    wc: Math.round(finalClock.white * 100),
                    bc: Math.round(finalClock.black * 100),
                };
            }

            this._receive({ t: 'endData', d: endData });

            if (this.meta.liveTiming) {
                window.parent?.leelaTimingController?.recordTermination();
            }
        };

        if (this.meta.liveTiming) {
            this._scheduleAt(this.meta.terminalAtMs, finishGame);
        } else {
            // Preserve the existing non-live/Stockfish behaviour.
            setTimeout(finishGame, 1500);
        }

        return;
    }

    if (next.mover !== this.meta.playerColor) {
        this._opponentMove(next);
    }
}	

_notifyLeelaTiming(lastPly) {
  const next = this.plies[this.i];
  const following = this.plies[this.i + 1];

  const nextLeelaMove =
    next?.mover === this.meta.playerColor
      ? next
      : following?.mover === this.meta.playerColor
        ? following
        : null;

  try {
    window.parent?.leelaTimingController?.onPly({
      lastMover: lastPly.mover,
      opponentMoveJustOccurred:
        lastPly.mover !== this.meta.playerColor,
      nextLeelaMove,
    });
  } catch (err) {
    console.warn('[Leela timing] move notification failed:', err);
  }
}	

_readDisplayedClock(color) {
    try {
        const element = document.querySelector(
            `.rclock-${color} .time`
        );
        const text = (element?.textContent || '').replace(/\s+/g, '');
        if (!text) return null;

        const parts = text.split(':');
        if (parts.length !== 2 && parts.length !== 3) return null;

        const secondsMatch = parts.pop().match(/^(\d{2})(?:\.(\d{1,2}))?$/);
        if (!secondsMatch) return null;

        const minutes = Number(parts.pop());
        const hours = parts.length ? Number(parts.pop()) : 0;
        const seconds = Number(secondsMatch[1]);
        const fraction = secondsMatch[2] ? Number('0.' + secondsMatch[2]) : 0;

        if (![hours, minutes, seconds, fraction].every(Number.isFinite)) return null;

        return {
            seconds: hours * 3600 + minutes * 60 + seconds + fraction,
            text,
        };
    } catch {
        return null;
    }
}

_emit(p, fromOpponent, clientData = null, scheduleTiming = null) {
    const d = {
        uci: p.uci,
        san: p.san,
        fen: p.fen,
        ply: p.ply,
        check: !!p.check,
    };

    for (const k of ['castle', 'enpassant', 'promotion']) {
        if (p[k]) d[k] = p[k];
    }

    if (fromOpponent) d.dests = p.dests;

    if (this.meta.liveTiming) {
        const elapsed = Math.max(0, Number(p.clockElapsed) || 0);
        const increment = Math.max(
            0,
            Number(this.meta.clock?.increment) || 0
        );

        this.liveClock[p.mover] = Math.max(
            0,
            this.liveClock[p.mover] - elapsed + increment
        );

        d.clock = { ...this.liveClock };

        if (fromOpponent) d.clock.lag = 15;
    } else {
        // Preserve existing Stockfish/non-live clock behaviour.
        d.clock = fromOpponent
            ? { ...p.clock, lag: 15 }
            : { ...p.clock };
    }

    const parent = window.parent;
    const readAudioTime = () => {
        const value = parent.document
            ?.getElementById('narration')
            ?.currentTime;
        return Number.isFinite(value) ? value : null;
    };
    const readWallTime = () => {
        const value = parent.performance?.now?.();
        return Number.isFinite(value) ? value : null;
    };

    const socketSubmitAudioTime = this.meta.liveTiming ? readAudioTime() : null;
    const socketSubmitWallTime = this.meta.liveTiming ? readWallTime() : null;

    this._receive({ t: 'move', v: p.ply, d });

    // These bracket the synchronous FakeSocket -> Lichess message handoff;
    // they do not claim to measure the later visual animation or painted frame.
    const receiveCompletedAudioTime = this.meta.liveTiming ? readAudioTime() : null;
    const receiveCompletedWallTime = this.meta.liveTiming ? readWallTime() : null;

    // Passive timing observation after Lichess has received the move.
    if (this.meta.liveTiming) {
        try {
            const audioTime = readAudioTime();
            const whiteDisplayed = this._readDisplayedClock('white');
            const blackDisplayed = this._readDisplayedClock('black');
            const displayedClock =
                whiteDisplayed && blackDisplayed
                    ? {
                        white: whiteDisplayed.seconds,
                        black: blackDisplayed.seconds,
                    }
                    : null;

            parent.timeAudit?.recordMove(p, {
                fromOpponent: !!fromOpponent,
                audioTime,
                wallTime: readWallTime(),
                scheduler: scheduleTiming
                    ? {
                        targetAudioTime: scheduleTiming.targetAudioTime,
                        dispatchAudioTime: scheduleTiming.dispatchAudioTime,
                        dispatchWallTime: scheduleTiming.dispatchWallTime,
                        latenessMs: scheduleTiming.latenessMs,
                        source: scheduleTiming.source,
                    }
                    : null,
                socketSubmitAudioTime,
                socketSubmitWallTime,
                receiveCompletedAudioTime,
                receiveCompletedWallTime,
                clock: displayedClock,
                displayedClockText: {
                    white: whiteDisplayed?.text ?? null,
                    black: blackDisplayed?.text ?? null,
                },
                wireClock: this.liveClock,
                interaction: parent.leelaTimingController
                    ?.getAuditInteraction?.(p.ply),
            });
        } catch (err) {
            console.warn('[TimeAudit] move observation failed:', err);
        }
    }
}

	_receive(obj) {
		console.log('[FakeSocket.receive]', JSON.stringify(obj));
		if (this.onmessage) this.onmessage({ data: JSON.stringify(obj) });
	}
	close() {    console.log('[FakeSocket] close() called');  }
}
