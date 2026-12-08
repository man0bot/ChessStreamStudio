import fs from 'node:fs';
import { parsePgn, parseComment } from 'chessops/pgn';
import { parseFen, makeFen } from 'chessops/fen';
import { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { makeUci, makeSquare, squareFile, squareRank } from 'chessops/util';
import { chessgroundDests } from 'chessops/compat';

const FIRST_MOVE_PAUSE = 2;
const MIN_DELAY = 0.3;

const pgnPath = process.argv[2];
const lichessJsonPath = process.argv[3];

if (!pgnPath || !lichessJsonPath) {
  throw new Error(
    'Usage: node build-timeline.mjs <game.pgn> <lichess-game.json> [white|black]'
  );
}

const game = parsePgn(fs.readFileSync(pgnPath, 'utf8'))[0];
if (!game) throw new Error('Could not parse PGN.');

const h = game.headers;
const lichessGame = JSON.parse(
  fs.readFileSync(lichessJsonPath, 'utf8')
);

const base = Number(lichessGame.clock?.initial);
const inc = Number(lichessGame.clock?.increment);

if (!Number.isFinite(base) || !Number.isFinite(inc)) {
  throw new Error('Lichess JSON is missing valid clock.initial or clock.increment.');
}

const pgnNodes = [...game.moves.mainline()];
const pgnMoveText = pgnNodes.map(node => node.san).join(' ');
const apiMoveText = String(lichessGame.moves ?? '').trim();

if (!apiMoveText || apiMoveText !== pgnMoveText) {
  throw new Error(
    'The Lichess JSON moves do not exactly match the supplied PGN.'
  );
}

if (Number(lichessGame.turns) !== pgnNodes.length) {
  throw new Error('Lichess JSON turn count does not match the PGN.');
}

for (const color of ['white', 'black']) {
  const times = lichessGame.players?.[color]?.moveCentis;

  if (
    !Array.isArray(times) ||
    times.some(value => !Number.isInteger(value) || value < 0)
  ) {
    throw new Error(`Missing or invalid ${color}.moveCentis in Lichess JSON.`);
  }
}

// Detect which side Leela plays. Explicit argv[4] wins.
const isLeelaW = /leela/i.test(h.get('White') ?? '');
const isLeelaB = /leela/i.test(h.get('Black') ?? '');

const playerColor = process.argv[4]
  ?? (isLeelaW ? 'white' : isLeelaB ? 'black' : 'white');

const liveTiming = isLeelaW || isLeelaB;

const side = c => ({
  color: c,
  username: h.get(c === 'white' ? 'White' : 'Black') ?? c,
  rating: Number(h.get(c === 'white' ? 'WhiteElo' : 'BlackElo')) || undefined,
  title: h.get(c === 'white' ? 'WhiteTitle' : 'BlackTitle') ?? undefined,
});
const opp = playerColor === 'white' ? 'black' : 'white';
const me = side(playerColor);
const you = side(opp);

const toPlayer = p => ({
  color: p.color,
  rating: p.rating,
  id: p.username.toLowerCase(),
  user: {
    id: p.username.toLowerCase(),
    username: p.username,
    title: p.title,
    online: true,
    perfs: {},
  },
  version: 0,
});

const fenHeader = h.get('FEN');
const startFen = fenHeader ?? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const pos = Chess.fromSetup(parseFen(startFen).unwrap()).unwrap();

const destsOf = p => Object.fromEntries([...chessgroundDests(p)].map(([k, v]) => [k, v.join('')]));
const possibleMoves = pos.turn === playerColor
  ? Object.entries(destsOf(pos)).map(([k, v]) => k + v).join(' ')
  : '';

const clocks = { white: base, black: base };
const plies = [];
const moveOrdinal = { white: 0, black: 0 };
let timelineMs = 0;
let ply = 0, lastMover = null;

for (const node of pgnNodes) {
  const move = parseSan(pos, node.san);
  if (!move) throw new Error(`Illegal SAN ${node.san} at ply ${ply + 1}`);
  const mover = pos.turn;
	// The API arrays are indexed separately for each player.
	// Values are centiseconds, so multiply by 10 for milliseconds.
	const ordinal = moveOrdinal[mover]++;
	const moveCentis = lichessGame.players[mover].moveCentis[ordinal];

	if (!Number.isInteger(moveCentis) || moveCentis < 0) {
  	throw new Error(
    	`Missing ${mover} move-time entry at move ${ordinal + 1}.`
  	);
	}

	const moveDurationMs = moveCentis * 10;

	// The first game move has no preceding clock sample.
	// Preserve the existing 2-second visual lead-in, but never charge
	// it to the game clock. All subsequent durations come from the API.
	const replayDurationMs =
  	ply === 0 && moveDurationMs === 0
    	? FIRST_MOVE_PAUSE * 1000
    	: moveDurationMs;

	const moveStartMs = timelineMs;
	const moveAtMs = moveStartMs + replayDurationMs;

	const interactionWindowMs =
  	replayDurationMs > 1000
    	? 1000
    	: replayDurationMs > 0
      ? replayDurationMs
      : 30;

	const pauseAtMs =
  	moveStartMs + Math.max(0, replayDurationMs - interactionWindowMs);

	timelineMs = moveAtMs;
  const extra = {};
  let uci = makeUci(move);

  if ('from' in move) {
    const piece = pos.board.get(move.from);
    if (piece?.role === 'king' && pos.board.get(move.to)?.color === mover) {
      const kingSide = move.to > move.from;
      const rank = mover === 'white' ? '1' : '8';
      const kingFrom = makeSquare(move.from), rookFrom = makeSquare(move.to);
      const kingTo = (kingSide ? 'g' : 'c') + rank, rookTo = (kingSide ? 'f' : 'd') + rank;
      uci = kingFrom + kingTo;
      extra.castle = { king: [kingFrom, kingTo], rook: [rookFrom, rookTo], color: mover };
    }
    if (piece?.role === 'pawn' && squareFile(move.from) !== squareFile(move.to) && !pos.board.get(move.to)) {
      extra.enpassant = { key: makeSquare(squareFile(move.to) + 8 * squareRank(move.from)), color: mover === 'white' ? 'black' : 'white' };
    }
    if (move.promotion) extra.promotion = { key: makeSquare(move.to), pieceClass: move.promotion };
  }

  let newClock;
	for (const c of node.comments ?? []) {
	  const cl = parseComment(c).clock;
  	if (cl !== undefined) newClock = cl;
	}

	const isFirstGameMove = ply === 0;

	let rawTimeTaken = FIRST_MOVE_PAUSE;
	let timeTaken = FIRST_MOVE_PAUSE;

	// Actual game-clock deduction, separate from replay timing.

	if (newClock !== undefined) {
  	if (!isFirstGameMove) {
    	rawTimeTaken = Math.max(
      0,
      clocks[mover] + inc - newClock
    );

    timeTaken = Math.max(MIN_DELAY, rawTimeTaken);
  }

  	// Retain the PGN snapshot as the baseline for this player's
  	// next move, even when the first move is exempted.
  	clocks[mover] = newClock;
	}

	// Actual elapsed time always comes from Lichess JSON,
	// independently of whether the PGN contains clock annotations.
	const clockElapsed = moveDurationMs / 1000;

	if (liveTiming) {
 	 	rawTimeTaken = clockElapsed;
  	timeTaken = Math.max(MIN_DELAY, rawTimeTaken);
	}	

  pos.play(move);
  const check = pos.isCheck();
  ply++; lastMover = mover;

  plies.push({
    ply, mover, uci, san: node.san, check,
    fen: makeFen(pos.toSetup()).split(' ')[0],
		fullFen: makeFen(pos.toSetup()),	
    dests: mover === playerColor ? undefined : destsOf(pos),
    clock: { white: clocks.white, black: clocks.black },
    clockElapsed,
		timeTaken,
		rawTimeTaken,
		moveDurationMs,
		moveStartMs,
		moveAtMs,
		pauseAtMs,
		interactionWindowMs,
		...extra,
  });
}

const terminalColor = lichessGame.color;

let terminalThinkMs = 0;

if (lichessGame.status === 'resign') {
  if (!['white', 'black'].includes(terminalColor)) {
    throw new Error('Resignation game has no valid terminal side-to-move.');
  }

  if (terminalColor !== pos.turn) {
    throw new Error(
      `Terminal color mismatch: API says ${terminalColor}, PGN position says ${pos.turn}.`
    );
  }

  // The next array entry after that player's actual moves is
  // the additional terminal thinking interval.
  const terminalIndex = moveOrdinal[terminalColor];
  const terminalTimes =
    lichessGame.players[terminalColor].moveCentis;

  if (terminalTimes.length <= terminalIndex) {
    throw new Error(
      `Missing terminal thinking-time entry for ${terminalColor}.`
    );
  }

  terminalThinkMs = terminalTimes[terminalIndex] * 10;
}

const terminalAtMs = timelineMs + terminalThinkMs;

const result = h.get('Result'), term = h.get('Termination') ?? '';
const winner = result === '1-0' ? 'white' : result === '0-1' ? 'black' : undefined;
let end = null;
if (pos.isCheckmate()) end = { status: { id: 30, name: 'mate' }, winner: lastMover };
else if (pos.isStalemate()) end = { status: { id: 32, name: 'stalemate' } };
else if (/forfeit/i.test(term)) end = { status: { id: 35, name: 'outoftime' }, winner };
else if (winner) end = { status: { id: 31, name: 'resign' }, winner };
else if (result === '1/2-1/2') end = { status: { id: 34, name: 'draw' } };

if (end && plies.length && !liveTiming) {
  const lastClock = plies[plies.length - 1].clock;
  end.clock = {
    wc: Math.round(lastClock.white * 100),
    bc: Math.round(lastClock.black * 100),
  };
}

// --- write timeline.json ---
fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/timeline.json', JSON.stringify({
  meta: {
    playerColor,
  	liveTiming,
  	clock: { initial: base, increment: inc },
    end,
    white: h.get('White'),
    black: h.get('Black'),
    setup: `${base / 60}+${inc} • Casual • Blitz`,
		terminalColor: lichessGame.status === 'resign' ? terminalColor: null,
		terminalThinkMs,
		terminalAtMs: end ? terminalAtMs : null,
  },
  plies,
}));

// --- build blob.json ---
const blob = {
  data: {
    game: {
      id: 'studio-test',
      variant: fenHeader
        ? { key: 'fromPosition', name: 'From Position', short: 'FEN' }
        : { key: 'standard', name: 'Standard', short: 'Std' },
      speed: 'blitz', perf: 'blitz', rated: false, source: 'lobby',
      createdAt: Date.now(),
      fen: startFen,
      turns: 0,
      status: { id: 20, name: 'started' },
      player: 'white',           // side to move at ply 0 — always white
    },
    player: toPlayer(me),        // your player (Leela)
    opponent: toPlayer(you),     // opponent
    userId: me.username.toLowerCase(),
    url: null,
    pref: {
      animationDuration: 100, coords: 1, resizeHandle: 2, replay: 2, autoQueen: 2,
      clockTenths: 1, moveEvent: 2, clockBar: true, clockSound: true,
      confirmResign: true, rookCastle: true, highlight: true, destination: true,
      enablePremove: true, showCaptured: true,
    },
    clock: {
      running: false, initial: base, increment: inc,
      white: base, black: base, emerg: 15, moretime: 15,
    },
    takebackable: true, moretimeable: true,
    possibleMoves,
    expiration: { idleMillis: 0, millisToMove: 25000 },
    steps: [{ ply: 0, uci: null, san: null, fen: startFen }],
  },
  userId: me.username.toLowerCase(),
  chat: {
    data: {
      id: 'studio-test', name: 'Chat room', lines: [],
      resourceType: 'player', resourceId: 'studio-test',
      userId: me.username.toLowerCase(),
      opponentId: you.username.toLowerCase(),
      restricted: true,
    },
    writeable: true, public: false, permissions: { local: false },
  },
};

fs.writeFileSync('public/blob.json', JSON.stringify(blob, null, 2));
// ===== analysis blob =====
const treeParts = [{ ply: 0, fen: startFen, clock: base * 100 }];
const sidelines = [[]];
const moveCentis = [0];

for (const p of plies) {
    const moverClock = p.clock[p.mover] * 100;
    treeParts.push({
        ply: p.ply,
        fen: p.fullFen,
        uci: p.uci,
        san: p.san,
        clock: Math.round(moverClock),
    });
    sidelines.push([]);
    moveCentis.push(Math.round(p.moveDurationMs / 10));
}

const finalPly = plies[plies.length - 1];
const finalClock = finalPly ? finalPly.clock : { white: base, black: base };
const tcEstimate = base + 40 * inc;
const speed = tcEstimate < 30 ? 'ultraBullet'
            : tcEstimate < 180 ? 'bullet'
            : tcEstimate < 480 ? 'blitz'
            : tcEstimate < 1500 ? 'rapid'
            : 'classical';

const analyseBlob = {
    mode: 'replay',
    cfg: {
        data: {
            game: {
                id: 'studio-analysis',
                variant: fenHeader
                    ? { key: 'fromPosition', name: 'From Position', short: 'FEN' }
                    : { key: 'standard', name: 'Standard', short: 'Std' },
                speed,
                perf: speed,
                rated: false,
                source: 'lobby',
                createdAt: Date.now(),
                initialFen: startFen,
                fen: finalPly ? finalPly.fullFen : startFen,
                turns: plies.length,
                status: end ? end.status : { id: 20, name: 'started' },
                winner: end ? end.winner : undefined,
                player: 'white',
                lastMove: finalPly ? finalPly.uci : undefined,
                moveCentis,
                division: {},
            },
            clock: {
                running: false,
                initial: base,
                increment: inc,
                white: finalClock.white,
                black: finalClock.black,
                emerg: 60,
                moretime: 15,
            },
            correspondence: null,
            player: {
                ...toPlayer(me),
                name: null,
                spectator: true,
                provisional: true,
                user: {
                    ...toPlayer(me).user,
                    verified: true,
                },
            },
            opponent: {
                ...toPlayer(you),
                name: null,
            },
            orientation: playerColor,
            url: null,
            pref: {
                animationDuration: 250,
                coords: 1,
                resizeHandle: 2,
                replay: 2,
                clockTenths: 1,
                keyboardMove: false,
                clockBar: true,
                highlight: true,
                destination: true,
                rookCastle: true,
                showCaptured: true,
            },
            treeParts,
            sidelines,
        },
        userId: null,
        chat: {
            data: {
                id: 'studio-analysis',
                name: 'Analysis room',
                lines: [],
                resourceType: 'watcher',
                resourceId: 'game/studio-analysis',
                loginRequired: false,
            },
            writeable: false,
            public: false,
            permissions: { local: false },
        },
        explorer: {
            endpoint: 'https://explorer.lichess.ovh',
            tablebaseEndpoint: 'https://tablebase.lichess.ovh',
            showRatings: true,
        },
        externalEngineEndpoint: 'https://engine.lichess.ovh',
    },
};

fs.writeFileSync('public/analyse-blob.json', JSON.stringify(analyseBlob, null, 2));
console.log('Wrote public/analyse-blob.json');

// --- summary ---
console.log(`\nWrote timeline.json + blob.json (${plies.length} plies).`);
console.log(`  Your side: ${playerColor} (${me.username}${me.rating ? ' ' + me.rating : ''})`);
console.log(`  Opponent:  ${opp} (${you.username}${you.rating ? ' ' + you.rating : ''})`);
console.log(`  Setup:     ${base / 60}+${inc}`);
if (end) console.log(`  End:       ${end.status.name}${end.winner ? ' • ' + end.winner + ' wins' : ''}`);
console.log(`  Leela detected in: ${isLeelaW ? 'White header' : isLeelaB ? 'Black header' : 'neither (defaulted to white)'}`);
