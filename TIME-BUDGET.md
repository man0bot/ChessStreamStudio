# Time Budget tool

This is a standalone page. It does not change the Leela recorder, Stockfish workflow, or their timing code.

## Prepare the game collection

1. Put the downloaded Lichess PGN files in the project root (or another folder).
2. Combine them:

```bash
node scripts/assemble-pgn.mjs
```

By default, this reads `.pgn` files in the current directory and writes `games/games.pgn`. To use another input folder or output path:

```bash
node scripts/assemble-pgn.mjs ./downloads ./games/games.pgn
```

3. Download the matching Lichess JSON records:

```bash
node scripts/download-game-json.mjs
```

This reads `games/games.pgn`, extracts each game's Lichess ID from its `[Site "..."]` header, fetches the JSON records one at a time, and writes `games/games.json`. It waits between requests and pauses for 60 seconds if Lichess responds with HTTP 429.

Each PGN game must have a Lichess game URL in its `[Site "..."]` header. The page matches PGNs to JSON by game ID, not by list order.

## Open the page

Serve the project directory over HTTP (do not open the HTML as a `file://` URL). For example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/time-budget.html`.

The page loads Chessground and chessops as browser ES modules from esm.sh/jsDelivr, so the browser needs an internet connection for those libraries.

## Controls

- **Next:** Show the next move. The timer then loads the following move's Lichess move-time duration, adding the same 130 ms per-move allowance used by Lichess analysis realtime autoplay. The first two plies use a fixed 1-second delay; a falsy calculated delay falls back to 2000 ms.
- **Pause / Resume:** Freeze or continue the countdown to the upcoming move from the exact remaining time.
- **Previous:** Step back one move. This pauses playback and restores the countdown for the move that is now upcoming.
- When a countdown reaches zero, the next move advances automatically. The final position remains displayed when the game is complete.
- Selecting another game resets the board and timer.
