import { Chessground } from 'https://esm.sh/@lichess-org/chessground@10.5.0';
import { parsePgn } from 'https://esm.sh/chessops/pgn';
import { parseFen } from 'https://esm.sh/chessops/fen';
import { Chess } from 'https://esm.sh/chessops/chess';
import { parseSan } from 'https://esm.sh/chessops/san';
import { makeFen } from 'https://esm.sh/chessops/fen';
import { makeSquare } from 'https://esm.sh/chessops/util';

const STANDARD_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const $ = id => document.getElementById(id);
const elements = {
  board: $('board'), gameList: $('game-list'), gameTitle: $('game-title'),
  moveLabel: $('move-label'), timerCard: $('timer-card'), timeValue: $('time-value'),
  timerStatus: $('timer-status'), timeBar: $('time-bar'), previous: $('previous'),
  next: $('next'), toggle: $('toggle-play'), toggleIcon: $('toggle-icon'),
  opponentClock: $('opponent-clock'), opponentClockLabel: $('opponent-clock-label'),
  opponentClockValue: $('opponent-clock-value'), leelaClock: $('leela-clock'),
  leelaClockLabel: $('leela-clock-label'), leelaClockValue: $('leela-clock-value'),
  situationList: $('situation-list'), downloadSituations: $('download-situations'),
  message: $('message'), error: $('error'),
};

const ground = Chessground(elements.board, {
  fen: STANDARD_FEN,
  orientation: 'black',
  coordinates: true,
  viewOnly: true,
  animation: { enabled: true, duration: 180 },
});

const state = {
  games: [],
  selected: -1,
  currentIndex: 0, // Number of moves already played on the board.
  paused: false,
  remainingMs: null,
  durationMs: null,
  startedAt: null,
  clockBaseRemainingMs: null,
  timeout: 0,
  redrawInterval: 0,
  moves: [],
  positions: [STANDARD_FEN],
  lastMoves: [undefined],
  clockPositions: [null],
  terminalColor: null,
  terminalThinkMs: null,
  terminalDurationMs: null,
  leelaColor: 'black',
  opponentColor: 'white',
  situations: [],
  finished: false,
};

const PLAY_ICON = '<path d="M7 4v16l13-8z"/>';
const PAUSE_ICON = '<path d="M6 4h4v16H6zm8 0h4v16h-4z"/>';

function setError(message) {
  elements.error.textContent = message;
}
function setMessage(message) {
  elements.message.textContent = message;
}
function gameIdFromHeaders(headers) {
  // Lichess PGNs can use several URL forms, e.g. /<id>, /game/<id>,
  // or /game/export/<id>. The game ID is the final 8-character path segment.
  const values = ['Site', 'LichessId', 'GameId']
    .map(key => headers.get(key))
    .filter(Boolean);

  for (const value of values) {
    const text = String(value).trim();
    const match = text.match(/(?:^|\/)([a-zA-Z0-9]{8})(?:[?#].*)?$/);
    if (match) return match[1];
    if (/^[a-zA-Z0-9]{8}$/.test(text)) return text;
  }
  return null;
}
function gameTitle(game, index) {
  const white = game.headers.get('White') || 'White';
  const black = game.headers.get('Black') || 'Black';
  const event = game.headers.get('Event');
  return { title: `Game ${index + 1}`, detail: `${white} — ${black}${event ? ' · ' + event : ''}` };
}
function buildGame(game, api) {
  const headers = game.headers;
  const id = gameIdFromHeaders(headers);
  if (!id) throw new Error(`PGN game is missing a Lichess game ID in its [Site] header: ${headers.get('Event') || 'unnamed game'}`);
  if (!api || String(api.id).toLowerCase() !== id.toLowerCase()) {
    throw new Error(`No matching JSON game found for Lichess ID ${id}.`);
  }

  const nodes = [...game.moves.mainline()];
  const pgnSans = nodes.map(node => node.san);
  const apiSans = String(api.moves ?? '').trim().split(/\s+/).filter(Boolean);
  if (!apiSans.length && nodes.length) throw new Error(`JSON game ${id} has no moves.`);
  if (pgnSans.join(' ') !== apiSans.join(' ')) {
    throw new Error(`PGN and JSON move sequences differ for game ${id}.`);
  }
  if (Number(api.turns) !== nodes.length) {
    throw new Error(`Move count mismatch for game ${id}: PGN has ${nodes.length}, JSON says ${api.turns}.`);
  }

  const startFen = headers.get('FEN') || STANDARD_FEN;
  const setup = parseFen(startFen).unwrap();
  const pos = Chess.fromSetup(setup).unwrap();
  const moveOrdinal = { white: 0, black: 0 };
  const moves = [];
  const positions = [startFen];
  const lastMoves = [undefined];

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const move = parseSan(pos, node.san);
    if (!move) throw new Error(`Illegal move "${node.san}" in game ${id}, ply ${i + 1}.`);
    const mover = pos.turn;
    const ordinal = moveOrdinal[mover]++;
    const centis = api.players?.[mover]?.moveCentis?.[ordinal];
    if (!Number.isInteger(centis) || centis < 0) {
      throw new Error(`Missing or invalid ${mover}.moveCentis[${ordinal}] in game ${id}.`);
    }

    pos.play(move);
    const fen = makeFen(pos.toSetup());
    moves.push({
      san: node.san,
      mover,
      // Match Lichess analysis autoplay: the first two plies get 1 second.
      // Later moves use the recorded centiseconds plus its 130 ms lag allowance.
      // Keep Lichess's 2000 ms fallback for a falsy calculated delay.
      durationMs: ordinal === 0 ? 1000 : (centis * 10 + 130 || 2000),
      clockThinkMs: centis * 10,
      from: 'from' in move ? makeSquare(move.from) : null,
      to: 'to' in move ? makeSquare(move.to) : null,
    });
    positions.push(fen);
    lastMoves.push('from' in move && 'to' in move
      ? [makeSquare(move.from), makeSquare(move.to)]
      : undefined);
  }

  // Reconstruct both players' clocks from the initial time, increment,
  // and recorded per-move thinking times. Each entry is the clock state
  // immediately before the move at the same ply index.
  const initialClockMs = Number.isFinite(api.clock?.initial) && api.clock.initial > 0
    ? api.clock.initial * 1000
    : null;
  const clockIncrementMs = Number.isFinite(api.clock?.increment) && api.clock.increment >= 0
    ? api.clock.increment * 1000
    : 0;
  const clockPositions = [];
  if (initialClockMs !== null) {
    const clockValues = { white: initialClockMs, black: initialClockMs };
    clockPositions.push({ ...clockValues });
    const clockOrdinals = { white: 0, black: 0 };
    let clockTurn = startFen.split(' ')[1] === 'b' ? 'black' : 'white';
    for (const node of nodes) {
      const mover = clockTurn;
      const ordinal = clockOrdinals[mover]++;
      const thinkingCentis = api.players?.[mover]?.moveCentis?.[ordinal];
      if (!Number.isInteger(thinkingCentis) || thinkingCentis < 0) {
        clockPositions.length = 0;
        break;
      }
      clockValues[mover] = Math.max(0, clockValues[mover] - thinkingCentis * 10) +
        (ordinal === 0 ? 0 : clockIncrementMs);
      clockPositions.push({ ...clockValues });
      clockTurn = mover === 'white' ? 'black' : 'white';
    }
  }
  const whiteIsLeela = /leela/i.test(api.players?.white?.user?.name || '') ||
    api.players?.white?.user?.title === 'BOT';
  const blackIsLeela = /leela/i.test(api.players?.black?.user?.name || '') ||
    api.players?.black?.user?.title === 'BOT';
  const leelaColor = whiteIsLeela !== blackIsLeela
    ? (whiteIsLeela ? 'white' : 'black')
    : 'black';

  // Lichess exposes the last-move timestamp, but not the resignation timestamp.
  // For resignation games, estimate the resigning player's final think time
  // from the median of their last five recorded move times.
  const startTurn = startFen.split(' ')[1] === 'b' ? 'black' : 'white';
  const sideToMoveAfterLastMove = nodes.length % 2 === 0
    ? startTurn
    : (startTurn === 'white' ? 'black' : 'white');
  const terminalColor = api.status === 'resign'
    ? (api.winner === 'white' ? 'black' : api.winner === 'black' ? 'white' : sideToMoveAfterLastMove)
    : null;
  const terminalSamples = terminalColor
    ? moves.filter(move => move.mover === terminalColor).slice(-5).map(move => move.clockThinkMs).sort((a, b) => a - b)
    : [];
  const sampledTerminalThinkMs = terminalSamples.length
    ? terminalSamples[Math.floor(terminalSamples.length / 2)]
    : 2000;
  const terminalThinkMs = sampledTerminalThinkMs > 0 ? sampledTerminalThinkMs : 2000;
  const terminalDurationMs = terminalThinkMs + 130;

  return {
    id,
    title: headers.get('Event') || '',
    players: `${headers.get('White') || 'White'} — ${headers.get('Black') || 'Black'}`,
    startFen,
    moves,
    positions,
    lastMoves,
    clockPositions,
    terminalColor,
    terminalThinkMs,
    terminalDurationMs,
    leelaColor,
    opponentColor: leelaColor === 'white' ? 'black' : 'white',
  };
}

function cancelClock() {
  if (state.timeout) clearTimeout(state.timeout);
  if (state.redrawInterval) clearInterval(state.redrawInterval);
  state.timeout = 0;
  state.redrawInterval = 0;
  state.startedAt = null;
  state.clockBaseRemainingMs = null;
}
function formatGameClock(milliseconds) {
  if (!Number.isFinite(milliseconds)) return '—';
  const totalSeconds = Math.max(0, milliseconds) / 1000;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(1).padStart(4, '0');
  return `${minutes}:${seconds}`;
}
function renderGameClocks() {
  const position = state.clockPositions[state.currentIndex];
  const leelaColor = state.leelaColor;
  const opponentColor = state.opponentColor;
  const activeColor = state.moves[state.currentIndex]?.mover ||
    (state.currentIndex === state.moves.length ? state.terminalColor : null);
  let timerElapsedMs = 0;
  if (state.durationMs !== null && state.remainingMs !== null) {
    if (state.startedAt !== null) {
      const liveRemaining = Math.max(0, state.clockBaseRemainingMs - (performance.now() - state.startedAt));
      timerElapsedMs = Math.max(0, state.durationMs - liveRemaining);
    } else {
      timerElapsedMs = Math.max(0, state.durationMs - state.remainingMs);
    }
  }
  const activeMove = state.moves[state.currentIndex];
  const recordedThinkMs = activeMove?.clockThinkMs ??
    (state.currentIndex === state.moves.length ? state.terminalThinkMs : null);
  const clockElapsedMs = Number.isFinite(recordedThinkMs) && state.durationMs > 0
    ? Math.min(recordedThinkMs, timerElapsedMs / state.durationMs * recordedThinkMs)
    : 0;

  const clockFor = color => {
    if (!position || !Number.isFinite(position[color])) return '—';
    const elapsed = activeColor === color ? clockElapsedMs : 0;
    return formatGameClock(Math.max(0, position[color] - elapsed));
  };

  elements.opponentClockLabel.textContent = '';
  elements.leelaClockLabel.textContent = '';
  elements.opponentClockValue.textContent = clockFor(opponentColor);
  elements.leelaClockValue.textContent = clockFor(leelaColor);
  elements.opponentClock.classList.toggle('active', activeColor === opponentColor);
  elements.leelaClock.classList.toggle('active', activeColor === leelaColor);
  elements.opponentClock.classList.toggle('paused', state.paused);
  elements.leelaClock.classList.toggle('paused', state.paused);
}

function renderClock() {
  const duration = state.durationMs;
  const remaining = state.remainingMs;
  if (remaining === null || duration === null) {
    elements.timeValue.textContent = '—';
    elements.timeBar.style.width = '0%';
    elements.timerStatus.textContent = state.paused ? 'Paused' : 'Ready';
    elements.timerCard.classList.toggle('paused', state.paused);
    elements.timerCard.classList.remove('expired');
    renderGameClocks();
    return;
  }
  if (!Number.isFinite(remaining) || !Number.isFinite(duration) || duration < 0) {
    elements.timeValue.textContent = '—';
    elements.timeBar.style.width = '0%';
    elements.timerStatus.textContent = 'Invalid move timing';
    elements.timerCard.classList.toggle('paused', state.paused);
    elements.timerCard.classList.add('expired');
    renderGameClocks();
    return;
  }
  const seconds = Math.max(0, remaining) / 1000;
  elements.timeValue.textContent = seconds.toFixed(1) + 's';
  elements.timeBar.style.width = (duration > 0 ? Math.max(0, Math.min(100, remaining / duration * 100)) : 0) + '%';
  elements.timerStatus.textContent = state.paused ? 'Paused' : remaining <= 0 ? 'Time up' : 'Counting down';
  elements.timerCard.classList.toggle('paused', state.paused);
  elements.timerCard.classList.toggle('expired', remaining <= 0);
  renderGameClocks();
}
function updateControls() {
  elements.previous.disabled = state.selected < 0 || state.currentIndex === 0;
  elements.next.disabled = state.selected < 0 || state.currentIndex >= state.moves.length;
  elements.opponentClock.disabled = state.selected < 0;
  elements.leelaClock.disabled = state.selected < 0;
  elements.downloadSituations.disabled = state.selected < 0 || !state.finished;
  const toggleLabel = state.paused ? 'Resume' : 'Pause';
  elements.toggle.setAttribute('aria-label', toggleLabel);
  elements.toggle.title = toggleLabel;
  elements.toggleIcon.innerHTML = state.paused ? PLAY_ICON : PAUSE_ICON;
  renderClock();
}
function showPosition() {
  const fen = state.positions[state.currentIndex] || STANDARD_FEN;
  ground.set({
    fen,
    orientation: state.selected >= 0 ? state.leelaColor : 'black',
    lastMove: state.lastMoves[state.currentIndex],
    turnColor: state.currentIndex > 0 ? state.moves[state.currentIndex - 1].mover === 'white' ? 'black' : 'white' : fen.split(' ')[1] === 'b' ? 'black' : 'white',
  });
  elements.moveLabel.textContent = state.currentIndex
    ? `Ply ${state.currentIndex} · ${state.moves[state.currentIndex - 1].san}`
    : 'Starting position';
}
function startClock() {
  cancelClock();
  if (state.remainingMs === null || state.paused) {
    updateControls();
    return;
  }
  if (state.remainingMs <= 0) {
    state.timeout = setTimeout(() => {
      state.timeout = 0;
      if (!state.paused) advanceAutomatically();
    }, 0);
    updateControls();
    return;
  }

  // Match Lichess: schedule each move with its own chained timeout.
  // The interval below only refreshes the visible countdown; it never
  // determines when the next move is played.
  state.clockBaseRemainingMs = state.remainingMs;
  state.startedAt = performance.now();
  state.timeout = setTimeout(() => {
    state.timeout = 0;
    if (state.paused) return;
    state.remainingMs = 0;
    if (state.redrawInterval) clearInterval(state.redrawInterval);
    state.redrawInterval = 0;
    state.startedAt = null;
    state.clockBaseRemainingMs = null;
    advanceAutomatically();
  }, state.clockBaseRemainingMs);

  state.redrawInterval = setInterval(() => {
    if (state.paused || state.startedAt === null) return;
    state.remainingMs = Math.max(
      0,
      state.clockBaseRemainingMs - (performance.now() - state.startedAt),
    );
    renderClock();
  }, 100);
}
function getMoveDurationMs(move) {
  const duration = move?.durationMs;
  if (typeof duration !== 'number' || !Number.isFinite(duration) || duration < 0) {
    throw new Error(`Invalid duration for move "${move?.san ?? 'unknown'}": ${String(duration)}. Check games.json moveCentis data.`);
  }
  return duration;
}
function setCurrentMoveClock(move, start = true) {
  const duration = getMoveDurationMs(move);
  state.durationMs = duration;
  state.remainingMs = duration;
  renderClock();
  if (start) startClock();
}
function setUpcomingMoveClock(start = true) {
  // currentIndex is the number of moves already shown on the board.
  // The next countdown therefore belongs to moves[currentIndex], not
  // to the move that was just displayed.
  const upcomingMove = state.moves[state.currentIndex];
  if (!upcomingMove) {
    if (state.currentIndex === state.moves.length && state.terminalColor &&
        Number.isFinite(state.terminalDurationMs) && state.terminalDurationMs > 0) {
      setCurrentMoveClock({
        durationMs: state.terminalDurationMs,
        clockThinkMs: state.terminalThinkMs,
      }, start);
      return true;
    }
    cancelClock();
    state.durationMs = null;
    state.remainingMs = null;
    state.finished = state.currentIndex === state.moves.length;
    renderClock();
    return false;
  }
  state.finished = false;
  setCurrentMoveClock(upcomingMove, start);
  return true;
}
function advanceOne(autoplay = false) {
  if (state.selected < 0 || state.paused || state.currentIndex >= state.moves.length) return false;
  const move = state.moves[state.currentIndex];
  try {
    getMoveDurationMs(move);
  } catch (error) {
    setError(error.message);
    setMessage('Playback stopped because this move has invalid timing data.');
    return false;
  }

  state.currentIndex++;
  showPosition();

  let hasUpcomingMove;
  try {
    // Prepare the next move's duration first, but defer scheduling until
    // this transition and its UI updates have completed. Lichess does the
    // same: move(), redraw(), then schedule() its next timeout.
    hasUpcomingMove = setUpcomingMoveClock(false);
  } catch (error) {
    state.durationMs = null;
    state.remainingMs = null;
    setError(error.message);
    setMessage('Playback stopped because the upcoming move has invalid timing data.');
    updateControls();
    return false;
  }

  setMessage(hasUpcomingMove
    ? `${move.mover === 'white' ? 'White' : 'Black'} played ${move.san}.`
    : 'Game complete.');
  updateControls();
  if (autoplay && hasUpcomingMove) startClock();
  return true;
}
function stepForward() {
  if (state.selected < 0 || state.currentIndex >= state.moves.length) return;
  const move = state.moves[state.currentIndex];
  try {
    getMoveDurationMs(move);
  } catch (error) {
    setError(error.message);
    setMessage('Cannot step forward because this move has invalid timing data.');
    return;
  }

  // Manual navigation replaces the active countdown with the duration for
  // the move now pending, but never changes the playback paused/running state.
  const keepPlaying = !state.paused;
  cancelClock();
  state.currentIndex++;
  showPosition();

  let hasUpcomingMove;
  try {
    hasUpcomingMove = setUpcomingMoveClock(keepPlaying);
  } catch (error) {
    state.durationMs = null;
    state.remainingMs = null;
    setError(error.message);
    setMessage('Cannot continue because the upcoming move has invalid timing data.');
    updateControls();
    return;
  }

  setMessage(hasUpcomingMove
    ? `${move.mover === 'white' ? 'White' : 'Black'} played ${move.san}.`
    : 'Game complete.');
  updateControls();
}
function advanceAutomatically() {
  cancelClock();
  if (state.paused) return;
  if (state.currentIndex >= state.moves.length) {
    state.finished = true;
    state.remainingMs = 0;
    renderClock();
    setMessage('Game complete.');
    updateControls();
    return;
  }
  advanceOne(true);
}
function pause() {
  if (state.paused) return;
  if (state.startedAt !== null) {
    state.remainingMs = Math.max(
      0,
      state.clockBaseRemainingMs - (performance.now() - state.startedAt),
    );
  }
  state.paused = true;
  cancelClock();
  updateControls();
}
function resume() {
  if (!state.paused) return;
  state.paused = false;
  if (state.remainingMs !== null) startClock();
  updateControls();
}
function stepBack() {
  if (state.selected < 0 || state.currentIndex === 0) return;

  // Preserve whether playback was active, and restart the pending move's
  // full time budget from this newly selected position.
  const keepPlaying = !state.paused;
  cancelClock();
  state.currentIndex--;
  showPosition();

  try {
    setUpcomingMoveClock(keepPlaying);
  } catch (error) {
    state.durationMs = null;
    state.remainingMs = null;
    setError(error.message);
    setMessage('Cannot continue because the upcoming move has invalid timing data.');
    updateControls();
    return;
  }

  setMessage(state.currentIndex ? 'Stepped back.' : 'Back at the starting position.');
  updateControls();
}
function selectGame(index) {
  cancelClock();
  state.selected = index;
  state.currentIndex = 0;
  state.paused = false;
  state.durationMs = null;
  state.remainingMs = null;
  const game = state.games[index];
  state.moves = game.moves;
  state.positions = game.positions;
  state.lastMoves = game.lastMoves;
  state.clockPositions = game.clockPositions;
  state.terminalColor = game.terminalColor;
  state.terminalThinkMs = game.terminalThinkMs;
  state.terminalDurationMs = game.terminalDurationMs;
  state.leelaColor = game.leelaColor;
  state.opponentColor = game.opponentColor;
  state.situations = [];
  state.finished = false;
  renderSituations();
  showPosition();
  elements.gameTitle.textContent = game.players;
  [...elements.gameList.children].forEach((button, i) => button.classList.toggle('active', i === index));
  setMessage('Ready. Press Next to show the first move.');
  updateControls();
}
function getGameElapsedMs() {
  let elapsedMs = 0;
  const completedMoves = Math.min(state.currentIndex, state.moves.length);
  for (let i = 0; i < completedMoves; i++) {
    const duration = state.moves[i]?.durationMs;
    if (Number.isFinite(duration) && duration >= 0) elapsedMs += duration;
  }
  if (state.durationMs !== null && state.remainingMs !== null) {
    const liveRemaining = state.startedAt !== null
      ? Math.max(0, state.clockBaseRemainingMs - (performance.now() - state.startedAt))
      : Math.max(0, state.remainingMs);
    elapsedMs += Math.max(0, state.durationMs - liveRemaining);
  }
  return elapsedMs;
}

function renderSituations() {
  elements.situationList.replaceChildren();
  state.situations.forEach((situation, index) => {
    const item = document.createElement('li');
    item.className = 'situation-item';
    const number = document.createElement('span');
    number.className = 'situation-number';
    number.textContent = String(index + 1);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-situation';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete situation ${index + 1}`);
    remove.title = `Delete situation ${index + 1}`;
    remove.addEventListener('click', () => {
      state.situations.splice(index, 1);
      renderSituations();
    });
    item.append(number, remove);
    elements.situationList.append(item);
  });
}

function markSituation() {
  if (state.selected < 0) return;
  state.situations.push({ gameTimeMs: Math.round(getGameElapsedMs()) });
  renderSituations();
}

function downloadSituations() {
  if (state.selected < 0 || !state.finished) return;
  const data = {
    situations: state.situations.map((situation, index) => ({
      id: index + 1,
      gameTimeMs: situation.gameTimeMs,
    })),
  };
  const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'situations.json';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderGameList() {
  elements.gameList.replaceChildren();
  state.games.forEach((game, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'game-item';
    button.innerHTML = `<span>${index + 1}. ${escapeHtml(game.players)}</span><small>${game.moves.length} plies</small>`;
    button.addEventListener('click', () => selectGame(index));
    elements.gameList.append(button);
  });
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

elements.next.addEventListener('click', stepForward);
elements.previous.addEventListener('click', stepBack);
elements.toggle.addEventListener('click', () => state.paused ? resume() : pause());
elements.opponentClock.addEventListener('click', markSituation);
elements.leelaClock.addEventListener('click', markSituation);
elements.downloadSituations.addEventListener('click', downloadSituations);

// Desktop keyboard controls. Ignore editable fields so typing never triggers
// playback, and prevent Space from scrolling the page when it is a shortcut.
document.addEventListener('keydown', event => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = event.target;
  if (target instanceof HTMLElement &&
      (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
  // Let focused buttons handle Space natively (notably the clickable clocks).
  if (event.code === 'Space' && target instanceof HTMLElement && target.closest('button')) return;

  if (event.code === 'Space') {
    event.preventDefault();
    state.paused ? resume() : pause();
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    stepForward();
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    stepBack();
  }
});

async function init() {
  try {
    const [pgnResponse, jsonResponse] = await Promise.all([
      fetch('./games/games.pgn'),
      fetch('./games/games.json'),
    ]);
    if (!pgnResponse.ok) throw new Error('Could not load games/games.pgn. Run scripts/assemble-pgn.mjs first.');
    if (!jsonResponse.ok) throw new Error('Could not load games/games.json. Run scripts/download-game-json.mjs after assembling the PGN.');
    const [pgnText, jsonData] = await Promise.all([pgnResponse.text(), jsonResponse.json()]);
    const parsedGames = parsePgn(pgnText);
    const apiGames = Array.isArray(jsonData) ? jsonData : jsonData.games;
    if (!Array.isArray(apiGames)) throw new Error('games.json must contain a "games" array.');
    const apiById = new Map(apiGames.map(game => [String(game.id).toLowerCase(), game]));
    state.games = parsedGames.map(game => {
      const id = gameIdFromHeaders(game.headers);
      return buildGame(game, id ? apiById.get(id.toLowerCase()) : null);
    });
    if (!state.games.length) throw new Error('No games were found in games.pgn.');
    renderGameList();
    selectGame(0);
    setError('');
  } catch (error) {
    setError(error?.message || String(error));
    setMessage('Could not load the game collection.');
  }
}
init();
