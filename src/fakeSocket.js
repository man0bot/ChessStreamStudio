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
		this.scheduled = false;
		this.loaded = true;
		console.log(`Timeline: ${this.plies.length} plies, you are ${this.meta.playerColor}`);
		this._maybeStart();
	}

	_maybeStart() {
		if (!this.opened || !this.loaded || this.scheduled || this.i !== 0) return;
		if (this.meta.playerColor === 'white') return;
		this.scheduled = true;
		const delay = Math.max(0, 3000 - (performance.now() - this.bornAt));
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
    	this._emit(p, false);
    	this.i++;
    	this._afterPly();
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
            self._afterPly();
        } else {
            self.timer = requestAnimationFrame(tick);
        }
    }
    if (this.timer) cancelAnimationFrame(this.timer);
    this.timer = requestAnimationFrame(tick);
}	

	_afterPly() {
		const next = this.plies[this.i];
		if (!next) {
			const end = this.meta.end;
			if (end) setTimeout(() => this._receive({ t: 'endData', d: end }), 1500);
			return;
		}
		if (next.mover !== this.meta.playerColor) this._opponentMove(next.timeTaken * 1000);
	}

	_emit(p, fromOpponent) {
		const d = { uci: p.uci, san: p.san, fen: p.fen, ply: p.ply };
		for (const k of ['castle', 'enpassant', 'promotion']) if (p[k]) d[k] = p[k];
		if (fromOpponent) d.dests = p.dests;
		d.clock = fromOpponent ? { ...p.clock, lag: 15 } : { ...p.clock };
		this._receive({ t: 'move', v: p.ply, d });
	}

	_receive(obj) {
		console.log('[FakeSocket.receive]', JSON.stringify(obj));
		if (this.onmessage) this.onmessage({ data: JSON.stringify(obj) });
	}
	close() {    console.log('[FakeSocket] close() called');  }
}
