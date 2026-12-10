#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const pgnFile = path.resolve(process.argv[2] || 'games/games.pgn');
const outputFile = path.resolve(process.argv[3] || 'games/games.json');

if (!fs.existsSync(pgnFile)) throw new Error('PGN file not found: ' + pgnFile);
const pgn = fs.readFileSync(pgnFile, 'utf8');

const ids = [];
const seen = new Set();
for (const match of pgn.matchAll(/^\[(?:Site|LichessId|GameId)\s+"([^"]+)"\]\s*$/gim)) {
  const value = match[1].trim();
  const idMatch = value.match(/lichess\.org\/(?:game\/export\/)?([a-zA-Z0-9]{8})/i)
    ?? value.match(/^([a-zA-Z0-9]{8})$/);
  const id = idMatch?.[1];
  if (id && !seen.has(id)) {
    seen.add(id);
    ids.push(id);
  }
}
if (!ids.length) {
  throw new Error('No Lichess game IDs found. Each PGN needs a [Site "https://lichess.org/<gameId>"] header.');
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const games = [];
for (let i = 0; i < ids.length; i++) {
  const id = ids[i];
  console.log('[' + (i + 1) + '/' + ids.length + '] Fetching ' + id + '...');
  let response;
  while (true) {
    response = await fetch('https://lichess.org/api/game/' + id + '?with_movetimes=true&with_moves=true', {
      headers: { Accept: 'application/json' },
    });
    if (response.status !== 429) break;
    console.warn('Lichess rate limit reached. Waiting 60 seconds before retrying...');
    await wait(60_000);
  }
  if (!response.ok) {
    throw new Error('Lichess returned HTTP ' + response.status + ' for game ' + id + ': ' + await response.text());
  }
  const game = await response.json();
  if (String(game.id).toLowerCase() !== id.toLowerCase()) {
    throw new Error('Unexpected game ID in response for ' + id + '.');
  }

  const whiteTimes = game.players?.white?.moveCentis;
  const blackTimes = game.players?.black?.moveCentis;
  if (!Array.isArray(whiteTimes) || !Array.isArray(blackTimes)) {
    throw new Error('Game ' + id + ' response is missing moveCentis arrays. Check the Lichess API response format.');
  }
  games.push(game);
  if (i < ids.length - 1) await wait(1100);
}

fs.mkdirSync(path.dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, JSON.stringify({
  source: 'Lichess API game export',
  generatedAt: new Date().toISOString(),
  games,
}, null, 2) + '\n', 'utf8');
console.log('\nSaved ' + games.length + ' game JSON record(s) to ' + outputFile);
