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
		if (this.timer) cancelAnimationFrame(this.timer);
    this.timer = null;
		this.meta = data.meta;
		this.plies = data.plies;
		this.i = 0;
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
		const initialDelay = this.meta.liveTiming
  		? (this.plies[0]?.rawTimeTaken ?? this.plies[0]?.timeTaken ?? 0) * 1000
  		: 3000;

		const delay = Math.max(
  		0,
  		initialDelay - (performance.now() - this.bornAt)
		);
		this._opponentMove(delay);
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

_opponentMove(delayMs) {
    const fireAt = performance.now() + delayMs;
    const self = this;
    function tick() {
        if (performance.now() >= fireAt) {
            self.timer = null;
            const p = self.plies[self.i];
            if (!p || p.mover === self.meta.playerColor) return;
            self._emit(p, true);
            self.i++;
            self._afterPly(p);
        } else {
            self.timer = requestAnimationFrame(tick);
        }
    }
    if (this.timer) cancelAnimationFrame(this.timer);
    this.timer = requestAnimationFrame(tick);
}	

_afterPly(lastPly) {
  if (this.meta?.liveTiming && lastPly) {
    this._notifyLeelaTiming(lastPly);
  }

  const next = this.plies[this.i];

 	  if (!next) {
   	 const end = this.meta.end;

    	if (end) {
      	setTimeout(() => {
        	const endData = { ...end };

        	// Send the actual live clock values so Lichess
        	// freezes both clocks when the game ends.
        	if (this.meta.liveTiming && this.liveClock) {
          	endData.clock = {
            	wc: Math.round(this.liveClock.white * 100),
            	bc: Math.round(this.liveClock.black * 100),
          	};
        	}

        		this._receive({ t: 'endData', d: endData });
      		}, 1500);
    	}

    return;
  } 

  if (next.mover !== this.meta.playerColor) {
    const delaySeconds = this.meta.liveTiming
      ? (next.rawTimeTaken ?? next.timeTaken ?? 0)
      : next.timeTaken;

    this._opponentMove(delaySeconds * 1000);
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

_emit(p, fromOpponent) {
    const d = {
        uci: p.uci,
        san: p.san,
        fen: p.fen,
        ply: p.ply,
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

    this._receive({ t: 'move', v: p.ply, d });
}

	_receive(obj) {
		console.log('[FakeSocket.receive]', JSON.stringify(obj));
		if (this.onmessage) this.onmessage({ data: JSON.stringify(obj) });
	}
	close() {    console.log('[FakeSocket] close() called');  }
}
