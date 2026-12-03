import { FakeSocket } from './fakeSocket.js';

// 1. Replace WebSocket globally BEFORE site.js instantiates one.
const NativeWebSocket = window.WebSocket;
window.WebSocket = class extends FakeSocket {
    constructor(url) {
        super(url);
        window.activeSocket = this;
        console.log('🔌 FakeSocket created by Lichess:', url);
    }
};

// Rewrite Lichess's "Analysis board" link to our local analysis page.
// Scoped to #main-wrap so the top-nav general link is untouched.
(() => {
    const scope = document.getElementById('main-wrap');
    if (!scope) return;

    function rewrite(a) {
        if (!a || a.tagName !== 'A') return;
        const href = a.getAttribute('href') || '';
        if (!href || href === '/analysis.html') return;

        const isAnalysis =
            a.classList.contains('analysis') ||
            (a.getAttribute('title') || '').toLowerCase() === 'analysis board' ||
            (a.textContent || '').trim().toLowerCase() === 'analysis board';

        if (isAnalysis) {
            a.setAttribute('href', '/analysis.html');
            console.log('[analysis-link] rewrote:', href, '→ /analysis.html');
        }
    }

    function scan(root) {
        if (root.nodeType !== 1) return;
        if (root.tagName === 'A') rewrite(root);
        root.querySelectorAll?.('a').forEach?.(rewrite);
    }

    const obs = new MutationObserver(muts => {
        for (const m of muts) {
            if (m.type === 'attributes' && m.attributeName === 'href') rewrite(m.target);
            else if (m.type === 'childList') m.addedNodes.forEach(scan);
        }
    });

    obs.observe(scope, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['href'],
    });

    scan(scope);
})();

// ===== Clock rate patch (performance.now + Date.now) =====
// ClockCtrl reads performance.now() → scaling it slows the clock.
// The expiration banner reads Date.now() → scaling it slows the banner.
// Both are re-anchored together so rate changes stay continuous.
(() => {
    const _realNow = performance.now.bind(performance);
    const _realDateNow = Date.now.bind(Date);
    let _rate = 1;
    let _anchor_real = _realNow();
    let _anchor_perf = _anchor_real;       // scaled performance.now baseline
    let _anchor_date = _realDateNow();     // scaled Date.now baseline

    performance.now = () => _anchor_perf + (_realNow() - _anchor_real) * _rate;
    Date.now = () => _anchor_date + (_realNow() - _anchor_real) * _rate;

    window.setClockRate = (newRate) => {
        if (typeof newRate !== 'number' || newRate < 0) return;
        const now = _realNow();
        const elapsed = now - _anchor_real;
        _anchor_perf += elapsed * _rate;
        _anchor_date += elapsed * _rate;
        _anchor_real = now;
        _rate = newRate;
        console.log('[clock] rate →', newRate);
    };
    window.getClockRate = () => _rate;
    console.log('[clock] patched performance.now + Date.now; setClockRate() ready');
})();

// 2. Load timeline + blob, inject blob, fill side panel, prime socket, boot.
Promise.all([
    fetch('/timeline.json').then(r => r.json()),
    fetch('/blob.json').then(r => r.json()),
]).then(([timeline, blob]) => {
    // Inject the blob into the placeholder tag
    document.getElementById('page-init-data').innerHTML = JSON.stringify(blob);

    // Store timeline globally so the FakeSocket constructor can pick it up
    window.__timeline__ = timeline;

    // Fill the static side panel (which Lichess's round module doesn't touch)
    const m = timeline.meta || {};
    const setupEl = document.querySelector('.game__meta .setup');
    if (setupEl && m.setup) setupEl.textContent = m.setup;

    const playerEls = document.querySelectorAll('.game__meta__players .user-link');
    if (playerEls.length >= 2) {
        if (m.white) playerEls[0].textContent = m.white;
        if (m.black) playerEls[1].textContent = m.black;
    }

    // Load timeline into the FakeSocket (or poll until it exists)
    if (window.activeSocket && window.activeSocket.load) {
        window.activeSocket.load(timeline);
    } else {
        const poll = setInterval(() => {
            if (window.activeSocket && window.activeSocket.load) {
                clearInterval(poll);
                window.activeSocket.load(timeline);
            }
        }, 50);
    }

    console.log('✅ Blob + timeline ready. Booting round module...');
		window.site.load
        .then(() => window.site.asset.loadEsmPage('round'))
        .then(() => setTimeout(() => {
            try { window.site?.sound?.play?.('genericNotify'); }
            catch (e) { console.warn('[start sound]', e); }
        }, 100));
}).catch(e => console.error('❌ Load failed:', e));
