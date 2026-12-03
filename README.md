# ChessStreamStudio — project summary

## The vision

A channel where **Leela** (LC0) narrates her own piece-odds games against humans, in a format that feels like a live broadcast: real clock ticking, real-time reactions, voice-over commentary. Since you're not a native English speaker, your narration gets processed through a voice changer, but the *performance* stays yours — which is what preserves the liveness TTS can never fake.

Original plan evolved through two models:
- **Model A (Stockfish tool)** — pre-recorded analysis, action recorder synced to audio. Already working before this project.
- **Model B (this project)** — games replayed as if live, with Leela's moves performed on-screen at the exact audio moment they "happen."

The whole architecture of Model B is **"perform once, replay many times."** You record your performance against the audio track; the tool replays it against Lichess's real UI for the final screen recording.

## The central architectural decision

Early on, you tried a custom Lichess-shaped board (chessground + cm-chess + custom Snabbdom views). The premove handling alone burned days. The pivot was decisive: **use Lichess's actual frontend code**, not a lookalike.

Two paths were considered:
- **Frozen snapshot** — copy the HTML from a saved Lichess page and serve it statically. Faster to start, but the code is minified, event handlers are hidden, and you can't patch what you can't read.
- **Build from source** — clone `lichess-org/lila`, run `pnpm install` + `./build` in `ui/`, get the actual TypeScript, patch the actual files, serve the compiled bundles locally.

You chose **build from source** and that choice defined the rest of the project.

## What got built

### 1. The Lichess build (round + site + manifest)

- Cloned `lila`, ran `pnpm install`, then `./build round` and `./build site` (and a later full `./build` to generate `manifest.js`).
- Copied `public/compiled`, `public/css`, `public/hashed` into `ChessStreamStudio/public/assets/`.
- Wrote an `index.html` that boots the **actual** `ui/round` module with the **actual** `ui/site` bootloader.

This is the "hijack" — Lichess's real UI running locally, driven by us.

### 2. FakeSocket (the WebSocket replacement)

Lichess's frontend assumes a WebSocket server. We replaced it with our own class that:
- Fakes `readyState`, `bufferedAmount`, `protocol`, `extensions`, `url`, and the four `WebSocket.OPEN/CLOSING/...` statics.
- Answers pings with a pong (async `setTimeout(…, 30)`, not synchronous — required by the ping scheduler).
- Intercepts the client's move messages, checks them against the PGN's expected move, and echoes a real-shaped move confirmation.
- Fires the **opponent's** moves at the PGN's recorded timing.
- Sends a `crowd` message on open to light the green "in game" dots.
- Uses module-level state (so future reconnects don't restart the game — flagged but not yet needed in practice).

### 3. The PGN pipeline (`build-timeline.mjs`)

With chessops, takes a Lichess PGN and emits three artifacts:
- `timeline.json` — every ply with `uci`, `san`, `fen`, `clock`, `dests`, `timeTaken` (computed from `%clk` + increment).
- `blob.json` — the `RoundData` blob `ui/round` needs, including player objects populated from PGN headers (real names, ratings, BOT titles), `expiration`, `possibleMoves`, pref, clock, treeParts.
- `analyse-blob.json` — the `AnalyseData` blob `ui/analyse` needs: **flat `treeParts` array** (root first, then one node per ply) + parallel `sidelines` array, `mode: 'replay'`, plus the full Lichess analysis pref/explorer/chat shape (reverse-engineered from a captured live analysis page).

The critical distinction learned here: `game.player` is **side-to-move** (always `'white'` at ply 0), while `player.color` is **viewer's color** (Leela's). Getting them consistent fixed the banner-side bug.

### 4. The analysis page

- `analysis.html` shell with `<main class="analyse">` (round's `<main class="round">` won't work — different target).
- Loads `analyse.user` module with `mode: 'replay'`.
- Requires the **study** i18n catalog (`study.en-US.*.js`) alongside site/timeago/preferences — otherwise `chapterNewForm.ts` crashes on `i18n.study.normalAnalysis`.
- Round page's "Analysis board" button is rewritten to `/analysis.html` via a `MutationObserver` scoped to `#main-wrap` (so the top-nav general link isn't touched).

### 5. The shell (`studio.html`)

The key insight: **audio must outlive page navigation.** Solution = a shell page that owns the audio, with the Lichess pages running inside an iframe.

- Full-viewport iframe (`position: fixed; inset: 0`), so no visual difference from serving the page directly.
- Left-side floating audio panel (built-in `<audio controls>`, plus status/position/hint).
- Audio tries to autoplay on load; if the browser blocks it, the first click/keypress anywhere (shell or iframe) unlocks it.
- Cross-navigation: clicking "Analysis board" changes `iframe.src`, not the shell URL. Audio keeps playing through the transition with no gap.
- Exposes `window.narrationAudio`, `window.getNarrationTime()`, `window.resetAudio()`, `window.reloadIframe()`.

### 6. The clock patch (`main.js` in the round page)

Lichess's `ClockCtrl` reads `performance.now()`. The expiration banner reads `Date.now()`. Both got replaced with **rate-scaled, re-anchoring** versions:

```js
performance.now = () => _anchor_perf + (_realNow() - _anchor_real) * _rate;
Date.now        = () => _anchor_date + (_realNow() - _anchor_real) * _rate;
```

`setClockRate(r)` accumulates elapsed time at the old rate into both anchors, then switches — so rate changes and pauses are **continuous** (no jump).

FakeSocket was migrated from `setTimeout(timeTaken*1000)` to `requestAnimationFrame` polling against the patched `performance.now()`. At 0.5× rate, a 3-second PGN move fires after 6 real seconds; the displayed clock loses 3 seconds during those 6. Coherent.

**Keyboard controls (shell, propagated to iframe via `contentWindow.setClockRate`):**
- `1` = 1× · `2` = 0.5× · `3` = 0.25× · `4` = pause/resume · `R` = record toggle
- `audio.ratechange` mirrors to the iframe automatically, so even native `<audio>` menu changes stay synced.
- On pause: audio pauses, `setClockRate(0)` freezes the display, the banner, and the opponent's pending move timer — all at once, from one trigger.

### 7. The recorder (current frontier)

Step 1 (recording) is **working**:
- Attaches listeners to `iframe.contentDocument` on every `iframe.onload`.
- Captures `pointerdown/up/move`, `mousedown/up/move`, `click`, `contextmenu`, `keydown`, `keyup`.
- Each event stores `audioTime` (primary), `realTime`, `x`, `y`, `button`, `key`, `code`, modifier booleans, `page` (`round` | `analysis`), and the board's bounding rect at capture time.
- Filters hotkeys (1/2/3/4/r/R) so they don't pollute the stream.
- Filters `!e.isTrusted` so replay doesn't re-capture its own dispatches.
- Stops on `R`: copies the array to clipboard and dumps to console.
- **Verified:** 917 events captured correctly, `audioTime` freezes during pause (visible as a flat gap in the array), `page` correctly labels `round`.

Step 2 (replay) is **implemented but blocked**:
- `P` reloads the iframe, seeks audio to 0, sets rate 1×, plays, and dispatches events when `audio.currentTime >= evt.audioTime`.
- Console confirms all 917 events dispatched cleanly.
- **Nothing happens visually.**
- Diagnosis: `isTrusted` gate. Three lib bundles check `event.isTrusted`, and Chessground (or a caller above it) silently drops synthetic events.
- Patch proposed (not yet confirmed working): override `Event.prototype.isTrusted` in **the iframe's realm** (not the shell's — they're separate realms) right after `iframe.onload`, before dispatch begins.

## What works right now, end to end

From `studio.html`:

1. Shell loads, audio tries to autoplay (or waits for first gesture).
2. Round page inside iframe renders with the real Lichess UI, real players from PGN, green dots on both sides.
3. Play a move by dragging → FakeSocket accepts it, opponent replies at PGN timing, clock ticks down at whatever rate you selected.
4. Press 1/2/3 to change rate: audio, clock, banner, and pending opponent timer all scale together.
5. Press 4: everything freezes coherently. Press 4 again: resumes from the exact same point, no jump.
6. Press R → record a performance; press R again → 917-event array copied to clipboard.
7. Play through to game end → click "Analysis board" → iframe navigates to `analysis.html`, analysis board loads, **audio keeps playing across the transition**.
8. Analysis page renders with real game data, working move list, working nav.

PART TWO

# ChessStreamStudio — Session Summary

## What we set out to do

Fix replay so that recorded mouse/keyboard events actually drive the Lichess UI on playback. Recording was already working (917 events captured correctly), but replay dispatched all events silently — nothing moved on the board.

---

## The root cause (after much debugging)

**`isTrusted` in chessground's drag handler.** In chessground 10.5.0, `drag.start` begins with `if (!(s.trustAllEvents || e.isTrusted)) return;`. Synthetic events created via `dispatchEvent` always have `isTrusted: false`, so every replayed piece-drag was silently dropped.

The tell was **arrows worked, piece drags didn't**. Arrows route through `draw.start` (no trust check). Drags route through `drag.start` (gated).

My earlier grep missed it because chessground lives in `public/npm/chessground.min.js` and `public/assets/compiled/lib.*.js`, not in the `round.*.js` bundle where I first looked.

---

## The fixes applied

**1. `isTrusted` patch — abandoned.** Chromium makes `isTrusted` non-configurable on both the instance and the prototype. Cannot be overridden from JavaScript. This path was correctly identified as a dead end after ~3 diagnostic rounds.

**2. `trustAllEvents: true` in source.** One-line edit in each of:
- `~/lila/ui/round/src/ground.ts`
- `~/lila/ui/analyse/src/ground.ts`

Inserted at 4-space indent immediately above `movable: {` in each Chessground config object. Confirmed the type exists (`trustAllEvents?: boolean` in `@lichess-org/chessground@10.5.0`).

**3. `./build` in `~/lila/ui`.** Output lands in `~/lila/public/{compiled,css,hashed}/` — **not** `ui/build/public/` as I initially (wrongly) said.

**4. Copied new bundles to `~/ChessStreamStudio/public/assets/{compiled,css}/`.** Only two files changed hash at the top level:
- `manifest.85ca7b6d.js` → `manifest.48ed11e3.js`
- `site.L5M5PA72.js` → `site.CPJOGMFK.js`

**5. Updated HTML hash references** in both `index.html` and `analysis.html`.

**6. Killed and restarted vite.** This was the final unblocker — vite had cached the "file not found" response for the i18n modules from a prior reload, even after the files were on disk. Both vite and the browser were serving stale 404s. Restarting vite and hard-reloading solved it.

---

## Bugs fixed along the way (before the isTrusted discovery)

**`replay.andex` typo** — would have broken every subsequent replay in a session. Fixed to `replay.index = 0`.

**Duplicate `const replay` declaration** — caused by a paste-instead-of-replace during a code edit. Produced `Identifier 'replay' has already been declared` which killed the entire script block (explains "R stops working, audio stops autoplaying"). Fixed by deleting the duplicate.

**`P`/`p` missing from `SKIP_KEYS`** — synthetic `P` during replay would trigger `stopReplay`. Fixed by adding `'p', 'P'` and adding `if (e.__synthetic) return;` guard at top of `onKey`.

**`buttons: 0` on replayed pointer events** — chessground's drag handler checks `e.buttons` to know a drag is in progress. Real events carry `buttons: 1` on moves; synthetic events default to 0. Added `buttonsFor()` tracker and set `buttons:` in event constructors.

**Cross-realm event creation** — events created via shell realm `new PointerEvent(...)` and dispatched onto iframe elements are treated as realm-foreign and may be silently dropped. Fixed by using `iframe.contentWindow.PointerEvent(...)` / `MouseEvent` / `KeyboardEvent`.

**`move`/`up` dispatched on wrong target** — chessground listens on `document` (not the element) during drag. Changed dispatch target for `pointermove`/`pointerup` (and mouse equivalents) to `iframe.contentDocument`.

---

## What currently works end-to-end

1. Shell (`studio.html`) loads; audio panel visible
2. Round page in iframe boots with real Lichess UI, real player data, green dots
3. Playing a move via FakeSocket triggers opponent reply at PGN-recorded timing
4. Rate controls (1/2/3) scale audio, clock, banner, and pending opponent timer together
5. Pause (4) freezes everything coherently; resume continues with no jump
6. Recording (R) captures pointer, mouse, keyboard, click, contextmenu events with `audioTime`/`realTime`/`page` labels
7. Replay (P) reloads iframe, seeks audio to 0, plays at 1×, dispatches events
8. **Piece drags now replay correctly** (post-rebuild)
9. **Arrows replay correctly**
10. Analysis board loads when "Analysis board" button is clicked during replay

## What still doesn't work — the current frontier

**Movelist clicks don't replay.** After "Analysis board" click navigates to `analysis.html` and the movelist is fully loaded (user confirmed they wait several seconds before clicking), replay dispatches the recorded movelist click events but nothing happens — the move doesn't become selected/active, no `move.current` highlight appears.

**Hover effects don't show during replay.** CSS `:hover`/`:active` are driven by OS-level cursor position, not synthetic events. No synthetic dispatch can trigger them. This is a fundamental limitation, not a bug — the only fix is a fake cursor overlay.

**Not yet tested**: `replayTick` has no page-aware buffering. Events dispatch on whatever element is at the recorded coordinates *now*, regardless of which page they were recorded on. This likely affects cross-page replay (round → analysis) but not the movelist bug if user-confirmed timing holds.

---

## Open diagnostic

A test was proposed but not yet run: dispatching a full event sequence (`pointerdown`, `mousedown`, `pointerup`, `mouseup`, `click`) directly onto a `<move>` element in the analysis page, and checking whether `move.current` changes.

This would separate two hypotheses:
- **Coordinate mapping issue** — `elementFromPoint` lands on a different element than the one recorded (movelist has nested `<move>/<index>/<san>` elements; chessground is a single `<cg-board>`, so arrows are immune to this)
- **Event-type/gate issue** — the movelist listens on a different event type, or an `isTrusted` check we haven't found gates it

The user's instinct is that timing is not the issue (they waited seconds during recording, so the same seconds elapse during replay). That rules out my "analysis page not ready" hypothesis.

---

## Separation of record from replay — proposed but not implemented

**Goal:** After recording, save mouse data to a file. Then a button on the audio panel reloads the page and replays everything from storage, independent of the current recording session.

**Recommended approach:**
- Save to `localStorage` (auto-key, or fixed `studio-take`) on record-stop
- Also trigger download of `take-YYYY-MM-DDTHH-MM-SS.json` as backup
- Replay button reads `localStorage`; if empty, fall back to hidden `<input type="file">`
- `startReplay()` already does the reload-first behavior — only change is event source

**Open questions:**
1. Single take (overwrite, simplest) or timestamped takes with index?
2. Hover simulation: arrow-only, arrow + ring-on-hover (recommended), or arrow + ring + click-pulse?
3. Storage: `localStorage` + download (recommended) or download-only?

---

## What's in the code right now (relevant to future edits)

**`studio.html`** — contains:
- Recorder (`recorder` object): captures to `recorder.events`, stops on R
- Replay engine (`replay` object + `dispatchRecordedEvent`, `replayTick`, `startReplay`, `stopReplay`)
- `patchIsTrusted` function — **now dead code**, can be removed
- `buttonsFor` and `_heldButtons` — needed for drag to work
- Clock patch (`performance.now`/`Date.now` scaling via `setClockRate`)

**`main.js`** (in iframe) — contains:
- WebSocket replacement setup
- Clock rate patch (`window.setClockRate`)
- Timeline + blob loading and injection
- Analysis board link rewrite (MutationObserver)

**`fakeSocket.js`** — WebSocket replacement; handles move confirmation, opponent move timing, ping/pong, crowd state

**`analysis.js`** — loads `analyse-blob.json`, boots `analyse.user`

**`build-timeline.mjs`** — PGN → `timeline.json`, `blob.json`, `analyse-blob.json`

**`~/lila/ui/round/src/ground.ts`** and **`~/lila/ui/analyse/src/ground.ts`** — each has one added line: `trustAllEvents: true,`

---

## Caveats for future rebuilds

**Critical gotcha:** After any `./build` in `~/lila/ui`, you must:
1. Copy `~/lila/public/{compiled,css}/*` to `~/ChessStreamStudio/public/assets/{compiled,css}/`
2. Update hashed `<script>` and `<link>` references in `index.html` and `analysis.html`
3. **Kill and restart vite** — otherwise it serves stale 404s for newly added files
4. **Hard-reload browser** (Ctrl+Shift+R) — Chromium caches 404 responses aggressively for ES modules

Skipping any of these produces "files exist on disk but 404 in console" — which cost us ~4 debugging rounds this session.

**Backup location:** `/tmp/public-backup-*` created before the sed patching (which was later superseded by the source rebuild). Safe to delete if the source-level fix is confirmed stable.
