import {
  Chessground,
  read
} from "./lib.RQR4T6EV.js";
import {
  files,
  invRanks,
  ranks,
  uciToMove
} from "./lib.GE2Z5A3D.js";
import {
  makeFen,
  makeSanAndPlay,
  parseComment,
  parsePgn,
  parseSan,
  scalachessCharPair,
  startingPosition,
  transform
} from "./lib.FHCQZREZ.js";
import {
  makeSquare,
  makeUci,
  opposite,
  squareRank
} from "./lib.IHTEXBHJ.js";
import {
  attributesModule,
  classModule,
  h,
  init
} from "./lib.Z3JHBA64.js";

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/config.js
var defaults = {
  pgn: "*",
  // the PGN to render
  fen: void 0,
  // initial FEN, will append [FEN "initial FEN"] to the PGN
  showPlayers: "auto",
  // show the players above and under the board
  showClocks: true,
  // show the clocks alongside the players
  showMoves: "auto",
  // false | "right" | "bottom" | auto. "auto" uses media queries
  showControls: true,
  // show the [prev, menu, next] buttons
  maxGlyphs: 4,
  // maximum number of glyphs to show on the board, 0 to disable them
  showRepetitions: true,
  // show repeated positions in movelist and possibly as annotation depending on `maxGlyphs` when the game ended in a threefold/fivefold repetition
  scrollToMove: true,
  // enable scrolling through moves with a mouse wheel
  keyboardToMove: true,
  // enable keyboard navigation through moves
  orientation: void 0,
  // orientation of the board. Undefined to use the Orientation PGN tag.
  initialPly: 0,
  // current position to display. Can be a number, or "last"
  chessground: {},
  // chessground configuration https://github.com/lichess-org/chessground/blob/master/src/config.ts#L7
  drawArrows: true,
  // allow mouse users to draw volatile arrows on the board. Disable for little perf boost
  menu: {
    getPgn: {
      enabled: true,
      // enable the "Get PGN" menu entry
      fileName: void 0
      // name of the file when user clicks "Download PGN". Leave empty for automatic name.
    },
    practiceWithComputer: {
      enabled: true
    },
    analysisBoard: {
      enabled: true
    }
  },
  lichess: "https://lichess.org",
  // support for Lichess games, with links to the game and players. Set to false to disable.
  classes: void 0
  // CSS classes to set on the root element. Defaults to the element classes before being replaced by LPV.
};
function Config(element, cfg) {
  const opts = { ...defaults };
  deepMerge(opts, cfg);
  if (opts.fen)
    opts.pgn = `[FEN "${opts.fen}"]
${opts.pgn}`;
  if (!opts.classes)
    opts.classes = element.className;
  return opts;
}
function deepMerge(base, extend) {
  for (const key in extend) {
    if (typeof extend[key] !== "undefined") {
      if (isPlainObject(base[key]) && isPlainObject(extend[key]))
        deepMerge(base[key], extend[key]);
      else
        base[key] = extend[key];
    }
  }
}
function isPlainObject(o) {
  if (typeof o !== "object" || o === null)
    return false;
  const proto = Object.getPrototypeOf(o);
  return proto === Object.prototype || proto === null;
}

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/path.js
var Path = class _Path {
  constructor(path) {
    this.path = path;
    this.size = () => this.path.length / 2;
    this.head = () => this.path.slice(0, 2);
    this.tail = () => new _Path(this.path.slice(2));
    this.init = () => new _Path(this.path.slice(0, -2));
    this.last = () => this.path.slice(-2);
    this.empty = () => this.path === "";
    this.contains = (other) => this.path.startsWith(other.path);
    this.isChildOf = (parent) => this.init() === parent;
    this.append = (id) => new _Path(this.path + id);
    this.equals = (other) => this.path === other.path;
  }
};
Path.root = new Path("");

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/game.js
var Game = class {
  constructor(initial, moves, players, metadata) {
    this.initial = initial;
    this.moves = moves;
    this.players = players;
    this.metadata = metadata;
    this.nodeAt = (path) => nodeAtPathFrom(this.moves, path);
    this.dataAt = (path) => {
      const node = this.nodeAt(path);
      return node ? isMoveNode(node) ? node.data : this.initial : void 0;
    };
    this.title = () => this.players.white.name ? [
      this.players.white.title,
      this.players.white.name,
      "vs",
      this.players.black.title,
      this.players.black.name
    ].filter((x) => x && !!x.trim()).join("_").replace(" ", "-") : "lichess-pgn-viewer";
    this.pathAtMainlinePly = (ply) => {
      var _a;
      return ply === 0 ? Path.root : ((_a = this.mainline[Math.max(0, Math.min(this.mainline.length - 1, ply === "last" ? 9999 : ply - 1))]) === null || _a === void 0 ? void 0 : _a.path) || Path.root;
    };
    this.hasPlayerName = () => {
      var _a, _b;
      var _c;
      return !!((_c = (_a = this.players.white) === null || _a === void 0 ? void 0 : _a.name) !== null && _c !== void 0 ? _c : (_b = this.players.black) === null || _b === void 0 ? void 0 : _b.name);
    };
    this.mainline = Array.from(this.moves.mainline());
    markRepetitions(this.initial, this.mainline);
  }
};
var childById = (node, id) => node.children.find((c) => c.data.path.last() === id);
var nodeAtPathFrom = (node, path) => {
  if (path.empty())
    return node;
  const child = childById(node, path.head());
  return child ? nodeAtPathFrom(child, path.tail()) : void 0;
};
var isMoveNode = (n) => "data" in n;
var isMoveData = (d) => "uci" in d;
var fenToEpd = (fen) => fen.split(" ").slice(0, 4).join(" ");
var markRepetitions = (initial, mainline) => {
  if (!mainline.length)
    return;
  const positions = [initial.fen, ...mainline.map((m) => m.fen)];
  const finalEpd = fenToEpd(positions[positions.length - 1]);
  const occurrences = [];
  positions.forEach((fen, i) => {
    if (fenToEpd(fen) === finalEpd)
      occurrences.push(i);
  });
  if (occurrences.length < 3)
    return;
  occurrences.forEach((positionIndex, i) => {
    const move = mainline[positionIndex - 1];
    if (move)
      move.repetition = Math.min(i + 1, 5);
  });
};

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/pgn.js
var State = class _State {
  constructor(pos, path, clocks) {
    this.pos = pos;
    this.path = path;
    this.clocks = clocks;
    this.clone = () => new _State(this.pos.clone(), this.path, { ...this.clocks });
  }
};
var parseComments = (strings) => {
  const comments = strings.map((comment) => parseComment(comment.replace(/\[%anno(?:\s+[^\]]*)?\]\s*/g, "")));
  const reduceTimes = (times) => times.reduce((last, time) => typeof time === "undefined" ? last : time, void 0);
  return {
    texts: comments.map((c) => eraseTagsFromCommentText(c.text)).filter((t) => !!t),
    shapes: comments.flatMap((c) => c.shapes),
    clock: reduceTimes(comments.map((c) => c.clock)),
    emt: reduceTimes(comments.map((c) => c.emt))
  };
};
var eraseTagsFromCommentText = (text) => text.replace(/\s?\[%[^\]]+\]/g, "").trim();
var makeGame = (pgn, lichess = false) => {
  var _a, _b;
  var _c, _d, _e;
  const game = parsePgn(pgn)[0] || parsePgn("*")[0];
  const start2 = startingPosition(game.headers).unwrap();
  const fen = makeFen(start2.toSetup());
  const comments = parseComments((_c = game.comments) !== null && _c !== void 0 ? _c : []);
  const headers = new Map(Array.from(game.headers, ([key, value]) => [key.toLowerCase(), value]));
  const metadata = makeMetadata(headers, lichess);
  const initial = {
    fen,
    turn: start2.turn,
    check: start2.isCheck(),
    pos: start2.clone(),
    comments: comments.texts,
    shapes: comments.shapes,
    clocks: {
      white: (_d = (_a = metadata.timeControl) === null || _a === void 0 ? void 0 : _a.initial) !== null && _d !== void 0 ? _d : comments.clock,
      black: (_e = (_b = metadata.timeControl) === null || _b === void 0 ? void 0 : _b.initial) !== null && _e !== void 0 ? _e : comments.clock
    }
  };
  const moves = makeMoves(start2, game.moves, metadata);
  const players = makePlayers(headers, metadata);
  return new Game(initial, moves, players, metadata);
};
var makeMoves = (start2, moves, metadata) => transform(moves, new State(start2, Path.root, {}), (state, node, _index) => {
  var _a, _b, _c;
  const move = parseSan(state.pos, node.san);
  if (!move)
    return void 0;
  const moveId = scalachessCharPair(move);
  const path = state.path.append(moveId);
  const san = makeSanAndPlay(state.pos, move);
  state.path = path;
  const setup = state.pos.toSetup();
  const comments = parseComments((_a = node.comments) !== null && _a !== void 0 ? _a : []);
  const startingComments = parseComments((_b = node.startingComments) !== null && _b !== void 0 ? _b : []);
  const shapes = [...comments.shapes, ...startingComments.shapes];
  const ply = (setup.fullmoves - 1) * 2 + (state.pos.turn === "white" ? 0 : 1);
  let clocks = state.clocks = makeClocks(state.clocks, state.pos.turn, comments.clock);
  if (ply < 2 && metadata.timeControl)
    clocks = {
      white: metadata.timeControl.initial,
      black: metadata.timeControl.initial,
      ...clocks
    };
  const moveNode = {
    path,
    ply,
    move,
    san,
    uci: makeUci(move),
    fen: makeFen(state.pos.toSetup()),
    turn: state.pos.turn,
    check: state.pos.isCheck(),
    comments: comments.texts,
    startingComments: startingComments.texts,
    nags: (_c = node.nags) !== null && _c !== void 0 ? _c : [],
    shapes,
    clocks,
    emt: comments.emt
  };
  return moveNode;
});
var makeClocks = (prev, turn, clk) => turn === "white" ? { ...prev, black: clk } : { ...prev, white: clk };
function makePlayers(headers, metadata) {
  const get = (color, field) => {
    const raw = headers.get(`${color}${field}`);
    return raw === "?" || raw === "" ? void 0 : raw;
  };
  const makePlayer = (color) => {
    var _a;
    const name = get(color, "");
    return {
      name,
      title: get(color, "title"),
      rating: Number.parseInt((_a = get(color, "elo")) !== null && _a !== void 0 ? _a : "") || void 0,
      isLichessUser: metadata.isLichess && !!(name === null || name === void 0 ? void 0 : name.match(/^[a-z0-9][a-z0-9_-]{0,28}[a-z0-9]$/i))
    };
  };
  return {
    white: makePlayer("white"),
    black: makePlayer("black")
  };
}
function makeMetadata(headers, lichess) {
  var _a;
  var _b, _c, _d;
  const site = (_d = (_c = (_b = headers.get("chapterurl")) !== null && _b !== void 0 ? _b : headers.get("gameurl")) !== null && _c !== void 0 ? _c : headers.get("source")) !== null && _d !== void 0 ? _d : headers.get("site");
  const tcs = (_a = headers.get("timecontrol")) === null || _a === void 0 ? void 0 : _a.split("+").map((x) => Number.parseInt(x));
  const timeControl = tcs && tcs[0] ? {
    initial: tcs[0],
    increment: tcs[1] || 0
  } : void 0;
  const orientation = headers.get("orientation");
  return {
    externalLink: site && site.match(/^https?:\/\//) ? site : void 0,
    isLichess: !!(lichess && (site === null || site === void 0 ? void 0 : site.startsWith(lichess))),
    timeControl,
    orientation: orientation === "white" || orientation === "black" ? orientation : void 0,
    result: headers.get("result")
  };
}

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/translation.js
var defaultTranslator = (key) => defaultTranslations[key];
function translate(custom) {
  return (key, ...args) => {
    var _a;
    const translated = (_a = custom && custom(key)) !== null && _a !== void 0 ? _a : defaultTranslator(key);
    return interpolate(translated !== null && translated !== void 0 ? translated : key, args);
  };
}
var interpolate = (str, args) => {
  let result = str;
  args.forEach((arg, index) => {
    result = result.replace(`%${index + 1}$s`, arg);
    result = result.replace("%s", arg);
  });
  return result;
};
var defaultTranslations = {
  flipTheBoard: "Flip the board",
  analysisBoard: "Analysis board",
  practiceWithComputer: "Practice with computer",
  getPgn: "Get PGN",
  download: "Download",
  viewOnLichess: "View on Lichess",
  viewOnSite: "View on site",
  menu: "Menu",
  "aria.first": "Go to first move",
  "aria.prev": "Go to previous move",
  "aria.next": "Go to next move",
  "aria.last": "Go to last move",
  "aria.gameMoves": "Game moves",
  "aria.gameResult": "Game result",
  "aria.variation": "Variation",
  "aria.navigationControls": "Game navigation controls",
  "aria.viewProfileOnLichess": "View %s's profile on Lichess",
  "aria.chessGameBetween": "Chess game between %1$s as white and %2$s as black. %3$s",
  "aria.gameInProgress": "Game in progress",
  "aria.whiteWins": "White wins",
  "aria.blackWins": "Black wins",
  "aria.draw": "Draw",
  "aria.unknownPlayer": "Unknown player",
  "aria.rated": "rated %s",
  "aria.move": "Move %1$s, %2$s, %3$s",
  "aria.white": "white",
  "aria.black": "black",
  "aria.remaining": "%s remaining",
  "aria.linkOpensInNewTab": "%s, link, opens in new tab",
  "aria.accessibleChessboard": "Accessible chessboard",
  "aria.piece.king": "king",
  "aria.piece.queen": "queen",
  "aria.piece.rook": "rook",
  "aria.piece.bishop": "bishop",
  "aria.piece.knight": "knight",
  "aria.piece.pawn": "pawn",
  "aria.empty": "empty",
  "san.takes": "takes",
  "san.check": "check",
  "san.checkmate": "checkmate",
  "san.promotesTo": "promotes to",
  "san.droppedOn": "dropped on",
  "san.longCastling": "long castling",
  "san.shortCastling": "short castling"
};

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/glyph.js
var glyphStacktoPx = (maxGlyphs, stack) => ({
  x: 71 - stack % maxGlyphs * 28,
  y: -12
});
var makeComposeGlyph = (maxGlyphs) => (fill, path) => (stackedNumber) => {
  const { x, y } = glyphStacktoPx(maxGlyphs, stackedNumber);
  return `<defs><filter id="a"><feDropShadow dx="4" dy="7" flood-opacity=".5" stdDeviation="5"/></filter></defs><g transform="matrix(.4 0 0 .4 ${x} ${y})"><circle cx="50" cy="50" r="50" fill="${fill}" filter="url(#a)"/>${path}</g>`;
};
var glyphToSvg = (maxGlyphs) => {
  const composeGlyph = makeComposeGlyph(maxGlyphs);
  const whiteIsWinning = composeGlyph("#bbb", '<path fill="none" stroke="#fff" stroke-width="7" d="M29 27v46M6 50h46m8 0h36"/>');
  const blackIsWinning = composeGlyph("#333", '<path fill="none" stroke="#fff" stroke-width="8" d="M71 27v46m23-23H48m-8 0H4"/>');
  return {
    // Inaccuracy
    "?!": composeGlyph("#56b4e9", '<path fill="#fff" d="M37.734 21.947c-3.714 0-7.128.464-10.242 1.393-3.113.928-6.009 2.13-8.685 3.605l4.343 8.766c2.35-1.202 4.644-2.157 6.883-2.867a22.366 22.366 0 0 1 6.799-1.065c2.294 0 4.07.464 5.326 1.393 1.311.874 1.967 2.186 1.967 3.933 0 1.748-.546 3.277-1.639 4.588-1.038 1.257-2.786 2.758-5.244 4.506-2.786 2.021-4.751 3.961-5.898 5.819-1.147 1.857-1.721 4.15-1.721 6.88v2.952h10.568v-2.377c0-1.147.137-2.103.41-2.868.328-.764.93-1.557 1.803-2.376.874-.82 2.104-1.803 3.688-2.95 2.13-1.584 3.906-3.058 5.326-4.424 1.42-1.42 2.485-2.95 3.195-4.59.71-1.638 1.065-3.576 1.065-5.816 0-4.206-1.584-7.675-4.752-10.406-3.114-2.731-7.51-4.096-13.192-4.096zm24.745.819 2.048 39.084h9.75l2.047-39.084zM35.357 68.73c-1.966 0-3.632.52-4.998 1.557-1.365.983-2.047 2.732-2.047 5.244 0 2.404.682 4.152 2.047 5.244 1.366 1.038 3.032 1.557 4.998 1.557 1.912 0 3.55-.519 4.916-1.557 1.366-1.092 2.05-2.84 2.05-5.244 0-2.512-.684-4.26-2.05-5.244-1.365-1.038-3.004-1.557-4.916-1.557zm34.004 0c-1.966 0-3.632.52-4.998 1.557-1.365.983-2.049 2.732-2.049 5.244 0 2.404.684 4.152 2.05 5.244 1.365 1.038 3.03 1.557 4.997 1.557 1.912 0 3.55-.519 4.916-1.557 1.366-1.092 2.047-2.84 2.047-5.244 0-2.512-.681-4.26-2.047-5.244-1.365-1.038-3.004-1.557-4.916-1.557z"/>'),
    // Mistake
    "?": composeGlyph("#e69f00", '<path fill="#fff" d="M40.436 60.851q0-4.66 1.957-7.83 1.958-3.17 6.712-6.619 4.195-2.983 5.967-5.127 1.864-2.237 1.864-5.22 0-2.983-2.237-4.475-2.144-1.585-6.06-1.585-3.915 0-7.737 1.212t-7.83 3.263l-4.941-9.975q4.568-2.517 9.881-4.101 5.314-1.585 11.653-1.585 9.695 0 15.008 4.661 5.407 4.661 5.407 11.839 0 3.822-1.212 6.619-1.212 2.796-3.635 5.22-2.424 2.33-6.06 5.034-2.703 1.958-4.195 3.356-1.491 1.398-2.05 2.703-.467 1.305-.467 3.263v2.703H40.436zm-1.492 18.924q0-4.288 2.33-5.966 2.331-1.771 5.687-1.771 3.263 0 5.594 1.771 2.33 1.678 2.33 5.966 0 4.102-2.33 5.966-2.331 1.772-5.594 1.772-3.356 0-5.686-1.772-2.33-1.864-2.33-5.966z"/>'),
    // Blunder
    "??": composeGlyph("#df5353", '<path fill="#fff" d="M31.8 22.22c-3.675 0-7.052.46-10.132 1.38-3.08.918-5.945 2.106-8.593 3.565l4.298 8.674c2.323-1.189 4.592-2.136 6.808-2.838a22.138 22.138 0 0 1 6.728-1.053c2.27 0 4.025.46 5.268 1.378 1.297.865 1.946 2.16 1.946 3.89s-.541 3.242-1.622 4.539c-1.027 1.243-2.756 2.73-5.188 4.458-2.756 2-4.7 3.918-5.836 5.755-1.134 1.837-1.702 4.107-1.702 6.808v2.92h10.457v-2.35c0-1.135.135-2.082.406-2.839.324-.756.918-1.54 1.783-2.35.864-.81 2.079-1.784 3.646-2.918 2.107-1.568 3.863-3.026 5.268-4.376 1.405-1.405 2.46-2.92 3.162-4.541.703-1.621 1.054-3.54 1.054-5.755 0-4.161-1.568-7.592-4.702-10.294-3.08-2.702-7.43-4.052-13.05-4.052zm38.664 0c-3.675 0-7.053.46-10.133 1.38-3.08.918-5.944 2.106-8.591 3.565l4.295 8.674c2.324-1.189 4.593-2.136 6.808-2.838a22.138 22.138 0 0 1 6.728-1.053c2.27 0 4.026.46 5.269 1.378 1.297.865 1.946 2.16 1.946 3.89s-.54 3.242-1.62 4.539c-1.027 1.243-2.757 2.73-5.189 4.458-2.756 2-4.7 3.918-5.835 5.755-1.135 1.837-1.703 4.107-1.703 6.808v2.92h10.457v-2.35c0-1.135.134-2.082.404-2.839.324-.756.918-1.54 1.783-2.35.865-.81 2.081-1.784 3.648-2.918 2.108-1.568 3.864-3.026 5.269-4.376 1.405-1.405 2.46-2.92 3.162-4.541.702-1.621 1.053-3.54 1.053-5.755 0-4.161-1.567-7.592-4.702-10.294-3.08-2.702-7.43-4.052-13.05-4.052zM29.449 68.504c-1.945 0-3.593.513-4.944 1.54-1.351.973-2.027 2.703-2.027 5.188 0 2.378.676 4.108 2.027 5.188 1.35 1.027 3 1.54 4.944 1.54 1.892 0 3.512-.513 4.863-1.54 1.35-1.08 2.026-2.81 2.026-5.188 0-2.485-.675-4.215-2.026-5.188-1.351-1.027-2.971-1.54-4.863-1.54zm38.663 0c-1.945 0-3.592.513-4.943 1.54-1.35.973-2.026 2.703-2.026 5.188 0 2.378.675 4.108 2.026 5.188 1.351 1.027 2.998 1.54 4.943 1.54 1.891 0 3.513-.513 4.864-1.54 1.351-1.08 2.027-2.81 2.027-5.188 0-2.485-.676-4.215-2.027-5.188-1.35-1.027-2.973-1.54-4.864-1.54z"/>'),
    // Interesting move
    "!?": composeGlyph("#ea45d8", '<path fill="#fff" d="M60.823 58.9q0-4.098 1.72-6.883 1.721-2.786 5.9-5.818 3.687-2.622 5.243-4.506 1.64-1.966 1.64-4.588t-1.967-3.933q-1.885-1.393-5.326-1.393t-6.8 1.065q-3.36 1.065-6.883 2.868l-4.343-8.767q4.015-2.212 8.685-3.605 4.67-1.393 10.242-1.393 8.521 0 13.192 4.097 4.752 4.096 4.752 10.405 0 3.36-1.065 5.818-1.066 2.458-3.196 4.588-2.13 2.048-5.326 4.424-2.376 1.72-3.687 2.95-1.31 1.229-1.802 2.376-.41 1.147-.41 2.868v2.376h-10.57zm-1.311 16.632q0-3.77 2.048-5.244 2.049-1.557 4.998-1.557 2.868 0 4.916 1.557 2.049 1.475 2.049 5.244 0 3.605-2.049 5.244-2.048 1.556-4.916 1.556-2.95 0-4.998-1.556-2.048-1.64-2.048-5.244zM36.967 61.849h-9.75l-2.049-39.083h13.847zM25.004 75.532q0-3.77 2.049-5.244 2.048-1.557 4.998-1.557 2.867 0 4.916 1.557 2.048 1.475 2.048 5.244 0 3.605-2.048 5.244-2.049 1.556-4.916 1.556-2.95 0-4.998-1.556-2.049-1.64-2.049-5.244z" vector-effect="non-scaling-stroke"/>'),
    // Good move
    "!": composeGlyph("#22ac38", '<path fill="#fff" d="M54.967 62.349h-9.75l-2.049-39.083h13.847zM43.004 76.032q0-3.77 2.049-5.244 2.048-1.557 4.998-1.557 2.867 0 4.916 1.557 2.048 1.475 2.048 5.244 0 3.605-2.048 5.244-2.049 1.556-4.916 1.556-2.95 0-4.998-1.556-2.049-1.64-2.049-5.244z" vector-effect="non-scaling-stroke"/>'),
    // Brilliant move
    "!!": composeGlyph("#168226", '<path fill="#fff" d="M71.967 62.349h-9.75l-2.049-39.083h13.847zM60.004 76.032q0-3.77 2.049-5.244 2.048-1.557 4.998-1.557 2.867 0 4.916 1.557 2.048 1.475 2.048 5.244 0 3.605-2.048 5.244-2.049 1.556-4.916 1.556-2.95 0-4.998-1.556-2.049-1.64-2.049-5.244zM37.967 62.349h-9.75l-2.049-39.083h13.847zM26.004 76.032q0-3.77 2.049-5.244 2.048-1.557 4.998-1.557 2.867 0 4.916 1.557 2.048 1.475 2.048 5.244 0 3.605-2.048 5.244-2.049 1.556-4.916 1.556-2.95 0-4.998-1.556-2.049-1.64-2.049-5.244z" vector-effect="non-scaling-stroke"/>'),
    // Correct move in a puzzle
    "\u2713": composeGlyph("#22ac38", '<path fill="#fff" d="M87 32.8q0 2-1.4 3.2L51 70.6 44.6 77q-1.7 1.3-3.4 1.3-1.8 0-3.1-1.3L14.3 53.3Q13 52 13 50q0-2 1.3-3.2l6.4-6.5Q22.4 39 24 39q1.9 0 3.2 1.3l14 14L72.7 23q1.3-1.3 3.2-1.3 1.6 0 3.3 1.3l6.4 6.5q1.3 1.4 1.3 3.4z"/>'),
    // Incorrect move in a puzzle
    "\u2717": composeGlyph("#df5353", '<path fill="#fff" d="M79.4 68q0 1.8-1.4 3.2l-6.7 6.7q-1.4 1.4-3.5 1.4-1.9 0-3.3-1.4L50 63.4 35.5 78q-1.4 1.4-3.3 1.4-2 0-3.5-1.4L22 71.2q-1.4-1.4-1.4-3.3 0-1.7 1.4-3.5L36.5 50 22 35.4Q20.6 34 20.6 32q0-1.7 1.4-3.5l6.7-6.5q1.2-1.4 3.5-1.4 2 0 3.3 1.4L50 36.6 64.5 22q1.2-1.4 3.3-1.4 2.3 0 3.5 1.4l6.7 6.5q1.4 1.8 1.4 3.5 0 2-1.4 3.3L63.5 49.9 78 64.4q1.4 1.8 1.4 3.5z"/>'),
    // 1st repetition when a game ends in 3 or 5fold repetition
    "\u2460": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke-linejoin="round" transform="translate(-98.385 -141.885)"><text xml:space="preserve" x="134.688" y="212.334" fill="#fff" stroke="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start"><tspan x="134.688" y="212.334" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">1</tspan></text><path fill="none" stroke="#fff" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M138.401 228.14a37.605 37.605 0 0 1-27.27-41.37 37.605 37.605 0 0 1 37.414-32.489 37.605 37.605 0 0 1 37.137 32.804 37.605 37.605 0 0 1-27.62 41.139"/></g>`),
    // 2nd repetition when a game ends in 3 or 5fold repetition
    "\u2461": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke="#fff" stroke-linejoin="round"><text xml:space="preserve" x="133.23" y="212.334" fill="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start" transform="translate(-98.385 -141.885)"><tspan x="133.23" y="212.334" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">2</tspan></text><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M184.254 203.178a37.605 37.605 0 0 1-35.545 26.31 37.605 37.605 0 0 1-35.993-25.694" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M111.104 186.968a37.605 37.605 0 0 1 36.82-32.684 37.605 37.605 0 0 1 37.611 31.77" transform="translate(-98.385 -141.885)"/></g>`),
    // 3rd repetition when a game ends in 3 or 5fold repetition
    "\u2462": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke="#fff" stroke-linejoin="round"><text xml:space="preserve" x="132.66" y="211.973" fill="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start" transform="translate(-98.385 -141.885)"><tspan x="132.66" y="211.973" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">3</tspan></text><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M113.523 205.982a37.605 37.605 0 0 1 1.385-31.225 37.605 37.605 0 0 1 24.512-19.392" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M173.971 219.444a37.605 37.605 0 0 1-50.362.73" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M155.897 155.039a37.605 37.605 0 0 1 25.473 18.788 37.605 37.605 0 0 1 2.104 31.582" transform="translate(-98.385 -141.885)"/></g>`),
    // 4th repetition when a game ends in 3 or 5fold repetition
    "\u2463": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke="#fff" stroke-linejoin="round"><text xml:space="preserve" x="133.577" y="212.251" fill="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start" transform="translate(-98.385 -141.885)"><tspan x="133.577" y="212.251" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">4</tspan></text><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M116.892 212.435a37.605 37.605 0 0 1-1.568-38.467" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M126.122 161.58a37.605 37.605 0 0 1 41.57-1.964" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M179.944 171.436a37.605 37.605 0 0 1 2.054 37.31" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M169.252 223.17a37.605 37.605 0 0 1-41.083.424" transform="translate(-98.385 -141.885)"/></g>`),
    // 5th repetition when a game ends in 3 or 5fold repetition
    "\u2464": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke="#fff" stroke-linejoin="round"><text xml:space="preserve" x="132.521" y="211.625" fill="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start" transform="translate(-98.385 -141.885)"><tspan x="132.521" y="211.625" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">5</tspan></text><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M156.895 155.256a37.605 37.605 0 0 1 24.718 19.021" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M185.859 188.747a37.605 37.605 0 0 1-8.564 27.187" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M166.31 224.943a37.605 37.605 0 0 1-34.413.74" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M121.307 217.979a37.605 37.605 0 0 1-10.525-26.443" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M114.093 176.455a37.605 37.605 0 0 1 23.563-20.611" transform="translate(-98.385 -141.885)"/></g>`),
    // Only move
    "\u25A1": composeGlyph("#a04048", '<path stroke="#fff" stroke-width="7" fill="none" d="M30,30 H70 V70 H30 z"/>'),
    // Zugzwang
    "\u2A00": composeGlyph("#9171f2", '<circle stroke="#fff" stroke-width="7" fill="none" cx="50" cy="50" r="45"/><circle stroke="#fff" stroke-width="7" fill="none" cx="50" cy="50" r="4"/>'),
    // Equal position
    "=": composeGlyph("#82c2ef", '<path stroke="#fff" stroke-width="7" fill="none" d="M 27,40 h 46 M 27,60 h 46"/>'),
    // Unclear position
    "\u221E": composeGlyph("#f5918f", '<path stroke="#fff" stroke-width="7" fill="none" d="M 40,40 A 14.14 14.14 0 1 0 40,60 L 60,40 A 14.14 14.14 0 1 1 60,60 L 40,40"/>'),
    // White is slightly better
    "\u2A72": composeGlyph("#999", '<path fill="none" stroke="#fff" stroke-width="7" d="M50 51V5M27 28h46M27 64h46M27 78h46"/>'),
    // Black is slightly better
    "\u2A71": composeGlyph("#555", '<path fill="none" stroke="#fff" stroke-width="7" d="M50 49v46M27 72h46M27 36h46M27 22h46"/>'),
    // White is better
    "\xB1": composeGlyph("#aaa", '<path fill="none" stroke="#fff" stroke-width="7" d="M50 59V13M27 36h46M27 72h46"/>'),
    // Black is better
    "\u2213": composeGlyph("#444", '<path fill="none" stroke="#fff" stroke-width="7" d="M50 41v46M27 64h46M27 28h46"/>'),
    // White is winning
    "+\u2212": whiteIsWinning,
    "+-": whiteIsWinning,
    // Black is winning
    "\u2212+": blackIsWinning,
    "-+": blackIsWinning,
    // Novelty
    N: composeGlyph("#90c290", '<path fill="#fff" d="M21.7 85.7V14.3h10.4l38.1 59.1h.4q-.1-1.6-.25-4.8-.15-3.2-.3-7t-.15-7V14.3h8.4v71.4H67.8L29.6 26.4h-.4q.3 3.5.55 8.7.25 5.2.25 10.7v39.9h-8.3"/>'),
    // Development
    "\u2191\u2191": composeGlyph("#c87e9d", '<path fill="#fff" d="M32 29.2q-6.6 3.5-14.8 7.3v-4.4q9.3-8 13.7-16.7h2.2q4.4 8.7 13.7 16.7v4.4q-8.2-3.8-14.8-7.3v55.4m36-55.4q-6.6 3.5-14.8 7.3v-4.4q9.3-8 13.7-16.7h2.2q4.4 8.7 13.7 16.7v4.4q-8.2-3.8-14.8-7.3v55.4"/><path fill="none" stroke="#fff" stroke-width="7" d="M32 29.2v55.4m36-55.4v55.4"/>'),
    // Initiative
    "\u2191": composeGlyph("#2660a4", '<path fill="#fff" d="M50 29.2q-6.6 3.5-14.8 7.3v-4.4q9.3-8 13.7-16.7h2.2q4.4 8.7 13.7 16.7v4.4q-8.2-3.8-14.8-7.3"/><path fill="none" stroke="#fff" stroke-width="7" d="M50 29.2v55.4"/>'),
    // Attack
    "\u2192": composeGlyph("#fb0e3d", '<path fill="#fff" d="M70.8 50q-3.5 6.6-7.3 14.8h4.4q8-9.3 16.7-13.7v-2.2q-8.7-4.4-16.7-13.7h-4.4q3.8 8.2 7.3 14.8"/><path fill="none" stroke="#fff" stroke-width="7" d="M15.4 50h55.4"/>'),
    // Counterplay
    "\u21C6": composeGlyph("#ff784f", '<path fill="#fff" d="M32.1 48.4q-8-9.3-16.7-14.8 8.7-5.5 16.7-14.8h4.4q-3.8 8.2-7.3 14.8 3.5 6.6 7.3 14.8h-4.4m38.7 18q-3.5-6.6-7.3-14.8h4.4q8 9.3 16.7 13.7v2.2q-8.7 4.4-16.7 13.7h-4.4q3.8-8.2 7.3-14.8"/><path fill="none" stroke="#fff" stroke-width="7" d="M29.2 33.6H80M20 66.4h50.8"/>'),
    // Time trouble
    "\u2295": composeGlyph("#c2095a", '<circle cx="50" cy="50" r="25" fill="none" stroke="#fff" stroke-width="7"/><path fill="none" stroke="#fff" stroke-width="7" d="M50 25v50M25 50h50"/>'),
    // With compensation
    "=\u221E": composeGlyph("#180aae", '<path fill="none" stroke="#fff" stroke-width="7" d="M10 42h36M10 58h36m24-15.05a10 10 0 1 0 0 14.1l5-14.1a10 10 0 1 1 0 14.1l-5-14.1"/>'),
    // With the idea
    "\u2206": composeGlyph("#c8c831", '<path fill="#fff" d="M22.95 85.7v-5.5l22.5-65.9h9l22.6 66v5.4h-54.1m9.6-7.9h34.6l-12.5-37.2q-3.3-9.9-4.8-16.5-1.3 4.9-2.4 8.9-1.1 4-2.2 7.2l-12.7 37.6"/>')
  };
};

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/view/glyph.js
var renderNag = (nag) => {
  const glyph = glyphs[nag];
  return glyph ? h("nag", { attrs: { title: glyph.name } }, glyph.symbol) : void 0;
};
var repetitionGlyphs = {
  1: { symbol: "\u2460", name: "First occurrence" },
  2: { symbol: "\u2461", name: "Second occurrence" },
  3: { symbol: "\u2462", name: "Third occurrence" },
  4: { symbol: "\u2463", name: "Fourth occurrence" },
  5: { symbol: "\u2464", name: "Fifth occurrence" }
};
var renderRepetition = (repetition) => {
  const glyph = repetition ? repetitionGlyphs[repetition] : void 0;
  return glyph ? h("nag", { class: { repetition: true }, attrs: { title: glyph.name } }, glyph.symbol) : void 0;
};
var glyphs = {
  1: {
    symbol: "!",
    name: "Good move"
  },
  2: {
    symbol: "?",
    name: "Mistake"
  },
  3: {
    symbol: "!!",
    name: "Brilliant move"
  },
  4: {
    symbol: "??",
    name: "Blunder"
  },
  5: {
    symbol: "!?",
    name: "Interesting move"
  },
  6: {
    symbol: "?!",
    name: "Dubious move"
  },
  7: {
    symbol: "\u25A1",
    name: "Only move"
  },
  22: {
    symbol: "\u2A00",
    name: "Zugzwang"
  },
  10: {
    symbol: "=",
    name: "Equal position"
  },
  13: {
    symbol: "\u221E",
    name: "Unclear position"
  },
  14: {
    symbol: "\u2A72",
    name: "White is slightly better"
  },
  15: {
    symbol: "\u2A71",
    name: "Black is slightly better"
  },
  16: {
    symbol: "\xB1",
    name: "White is better"
  },
  17: {
    symbol: "\u2213",
    name: "Black is better"
  },
  18: {
    symbol: "+\u2212",
    name: "White is winning"
  },
  19: {
    symbol: "-+",
    name: "Black is winning"
  },
  146: {
    symbol: "N",
    name: "Novelty"
  },
  32: {
    symbol: "\u2191\u2191",
    name: "Development"
  },
  36: {
    symbol: "\u2191",
    name: "Initiative"
  },
  40: {
    symbol: "\u2192",
    name: "Attack"
  },
  132: {
    symbol: "\u21C6",
    name: "Counterplay"
  },
  138: {
    symbol: "\u2295",
    name: "Time trouble"
  },
  44: {
    symbol: "=\u221E",
    name: "With compensation"
  },
  140: {
    symbol: "\u2206",
    name: "With the idea"
  }
};
function annotationShapes(data, maxGlyphs, showRepetitions) {
  const { move, nags, san, repetition } = data;
  const curGlyphs = [
    ...showRepetitions && repetition ? [repetitionGlyphs[repetition]] : [],
    ...nags.map((nag) => glyphs[nag])
  ].filter((glyph) => !!glyph).slice(0, maxGlyphs);
  if (!move || !san || !curGlyphs.length)
    return [];
  const destSquare = san.startsWith("O-O") ? squareRank(move.to) === 0 ? san.startsWith("O-O-O") ? "c1" : "g1" : san.startsWith("O-O-O") ? "c8" : "g8" : makeSquare(move.to);
  const toSvg = glyphToSvg(maxGlyphs);
  return curGlyphs.map((glyph, idx) => {
    const symbol = glyph.symbol;
    const prerendered = toSvg[symbol] ? toSvg[symbol](idx) : void 0;
    return {
      orig: destSquare,
      brush: prerendered ? "" : void 0,
      customSvg: prerendered ? { html: prerendered } : void 0,
      label: prerendered ? void 0 : { text: symbol, fill: "purple" }
      // keep some purple just to keep feedback forum on their toes
    };
  }).reverse();
}

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/pgnViewer.js
var PgnViewer = class {
  constructor(opts, redraw) {
    var _a;
    this.opts = opts;
    this.redraw = redraw;
    this.flipped = false;
    this.pane = "board";
    this.autoScrollRequested = false;
    this.curNode = () => {
      var _a2;
      return (_a2 = this.game.nodeAt(this.path)) !== null && _a2 !== void 0 ? _a2 : this.game.moves;
    };
    this.curData = () => {
      var _a2;
      return (_a2 = this.game.dataAt(this.path)) !== null && _a2 !== void 0 ? _a2 : this.game.initial;
    };
    this.goTo = (to, focus = true) => {
      var _a2, _b;
      const path = to === "first" ? Path.root : to === "prev" ? this.path.init() : to === "next" ? (_b = (_a2 = this.game.nodeAt(this.path)) === null || _a2 === void 0 ? void 0 : _a2.children[0]) === null || _b === void 0 ? void 0 : _b.data.path : this.game.pathAtMainlinePly("last");
      this.toPath(path !== null && path !== void 0 ? path : this.path, focus);
    };
    this.canGoTo = (to) => to === "prev" || to === "first" ? !this.path.empty() : !!this.curNode().children[0];
    this.toPath = (path, focus = true) => {
      this.path = path;
      this.pane = "board";
      this.autoScrollRequested = true;
      this.redrawGround();
      this.redraw();
      if (focus)
        this.focus();
    };
    this.focus = () => {
      var _a2;
      return (_a2 = this.div) === null || _a2 === void 0 ? void 0 : _a2.focus();
    };
    this.toggleMenu = () => {
      this.pane = this.pane === "board" ? "menu" : "board";
      this.redraw();
      if (this.pane === "board") {
        setTimeout(() => {
          var _a2;
          return (_a2 = this.menuButton) === null || _a2 === void 0 ? void 0 : _a2.focus();
        }, 0);
      }
    };
    this.togglePgn = () => {
      this.pane = this.pane === "pgn" ? "board" : "pgn";
      this.redraw();
    };
    this.orientation = () => {
      var _a2;
      const base = (_a2 = this.opts.orientation) !== null && _a2 !== void 0 ? _a2 : "white";
      return this.flipped ? opposite(base) : base;
    };
    this.flip = () => {
      this.flipped = !this.flipped;
      this.pane = "board";
      this.redrawGround();
      this.redraw();
    };
    this.cgState = () => {
      var _a2;
      const data = this.curData();
      const lastMove = isMoveData(data) ? uciToMove(data.uci) : (_a2 = this.opts.chessground) === null || _a2 === void 0 ? void 0 : _a2.lastMove;
      return {
        fen: data.fen,
        orientation: this.orientation(),
        check: data.check,
        lastMove,
        turnColor: data.turn
      };
    };
    this.analysisUrl = (forPractice) => {
      const mainlinePly = this.plyOnMainline();
      const onMainline = mainlinePly !== void 0;
      return this.game.metadata.isLichess && this.game.metadata.externalLink && onMainline && !forPractice ? this.game.metadata.externalLink + `#${mainlinePly}` : `https://lichess.org/analysis/${this.curData().fen.replace(" ", "_")}?color=${this.orientation()}`;
    };
    this.practiceUrl = () => `${this.analysisUrl(true)}#practice`;
    this.setGround = (cg) => {
      this.ground = cg;
      this.redrawGround();
    };
    this.redrawGround = () => this.withGround((g) => {
      g.set(this.cgState());
      const currentData = this.curData();
      g.setShapes(currentData.shapes.map((s) => ({
        orig: makeSquare(s.from),
        dest: makeSquare(s.to),
        brush: s.color
      })));
      g.setAutoShapes(this.opts.maxGlyphs > 0 && isMoveData(currentData) ? annotationShapes(currentData, this.opts.maxGlyphs, this.opts.showRepetitions) : []);
    });
    this.withGround = (f) => this.ground && f(this.ground);
    this.game = makeGame(opts.pgn, opts.lichess);
    opts.orientation = (_a = opts.orientation) !== null && _a !== void 0 ? _a : this.game.metadata.orientation;
    this.translate = translate(opts.translate);
    this.path = this.game.pathAtMainlinePly(opts.initialPly);
  }
  plyOnMainline() {
    const data = this.curData();
    const ply = isMoveData(data) ? data.ply : 0;
    const onMainline = ply === 0 ? this.path.empty() : !!this.game.mainline[ply - 1] && this.game.mainline[ply - 1].path.equals(this.path);
    return onMainline ? ply : void 0;
  }
};

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/events.js
function stepwiseScroll(inner) {
  let scrollTotal = 0;
  return (e) => {
    scrollTotal += e.deltaY * (e.deltaMode ? 40 : 1);
    if (Math.abs(scrollTotal) >= 4) {
      inner(e, true);
      scrollTotal = 0;
    } else {
      inner(e, false);
    }
  };
}
function eventRepeater(action, e) {
  const repeat = () => {
    action();
    delay = Math.max(100, delay - delay / 15);
    timeout = setTimeout(repeat, delay);
  };
  let delay = 350;
  let timeout = setTimeout(repeat, 500);
  action();
  const eventName = e.type === "touchstart" ? "touchend" : "mouseup";
  document.addEventListener(eventName, () => clearTimeout(timeout), { once: true });
}
var suppressKeyNavOn = (e) => e.altKey || e.ctrlKey || e.shiftKey || e.metaKey || document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement;
var onKeyDown = (ctrl) => (e) => {
  if (!suppressKeyNavOn(e)) {
    if (e.key === "ArrowLeft")
      ctrl.goTo("prev");
    else if (e.key === "ArrowRight")
      ctrl.goTo("next");
    else if (e.key === "f")
      ctrl.flip();
  }
};

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/view/util.js
function bindMobileMousedown(el, f, redraw) {
  for (const mousedownEvent of ["touchstart", "mousedown"]) {
    el.addEventListener(mousedownEvent, (e) => {
      f(e);
      e.preventDefault();
      if (redraw)
        redraw();
    }, { passive: false });
  }
}
var bind = (eventName, f, redraw, passive = true) => onInsert((el) => el.addEventListener(eventName, (e) => {
  const res = f(e);
  if (res === false)
    e.preventDefault();
  redraw === null || redraw === void 0 ? void 0 : redraw();
  return res;
}, { passive }));
function onInsert(f) {
  return {
    insert: (vnode) => f(vnode.elm)
  };
}
var clockContent = (seconds) => {
  if (!seconds && seconds !== 0)
    return ["-"];
  const date = new Date(seconds * 1e3), sep = ":", baseStr = pad2(date.getUTCMinutes()) + sep + pad2(date.getUTCSeconds());
  return seconds >= 3600 ? [Math.floor(seconds / 3600) + sep + baseStr] : [baseStr];
};
var pad2 = (num) => (num < 10 ? "0" : "") + num;
var formatSquareForScreenReader = (translate2, file, rank, piece) => {
  const square = `${file.toUpperCase()}${rank}`;
  if (!piece)
    return `${square} ${translate2("aria.empty")}`;
  const pieceName = translate2(`aria.piece.${piece.role}`);
  return `${square} ${translate2(`aria.${piece.color}`)} ${pieceName}`;
};
var formatMoveForScreenReader = (san, nags, translate2) => {
  let formatted = translate2 ? transSanToWords(san, translate2) : san;
  if (nags && nags.length > 0) {
    const annotations = nags.map((nag) => {
      var _a;
      return (_a = glyphs[nag]) === null || _a === void 0 ? void 0 : _a.name;
    }).filter(Boolean).join(", ");
    if (annotations) {
      formatted += `, ${annotations}`;
    }
  }
  return formatted;
};
var transSanToWords = (san, translate2) => san.split("").map((c) => {
  if (c === "x")
    return translate2("san.takes");
  if (c === "+")
    return translate2("san.check");
  if (c === "#")
    return translate2("san.checkmate");
  if (c === "=")
    return translate2("san.promotesTo");
  if (c === "@")
    return translate2("san.droppedOn");
  const code = c.charCodeAt(0);
  if (code > 48 && code < 58)
    return c;
  if (code > 96 && code < 105)
    return c.toUpperCase();
  if (c === "K")
    return translate2("aria.piece.king");
  if (c === "Q")
    return translate2("aria.piece.queen");
  if (c === "R")
    return translate2("aria.piece.rook");
  if (c === "B")
    return translate2("aria.piece.bishop");
  if (c === "N")
    return translate2("aria.piece.knight");
  if (c === "O")
    return "O";
  return c;
}).join(" ").replace("O - O - O", translate2("san.longCastling")).replace("O - O", translate2("san.shortCastling"));

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/view/accessibleBoard.js
var renderAccessibleBoard = (ctrl) => {
  const flipped = ctrl.flipped;
  return h("div.lpv__sr-only", {
    attrs: {
      role: "grid",
      "aria-label": ctrl.translate("aria.accessibleChessboard"),
      "aria-hidden": "false"
    }
  }, renderBoardRows(ctrl, flipped));
};
var renderBoardRows = (ctrl, flipped) => {
  var _a;
  var _b;
  const pieces = (_b = (_a = ctrl.ground) === null || _a === void 0 ? void 0 : _a.state.pieces) !== null && _b !== void 0 ? _b : read(ctrl.curData().fen);
  const orderedRanks = flipped ? ranks : invRanks;
  const orderedFiles = flipped ? [...files].reverse() : files;
  return orderedRanks.map((rank) => h("div", {
    attrs: {
      role: "row"
    }
  }, orderedFiles.map((file) => {
    const squareKey = `${file}${rank}`;
    const piece = pieces.get(squareKey);
    return renderSquare(ctrl.translate, file, rank, piece);
  })));
};
var renderSquare = (translate2, file, rank, piece) => {
  const ariaLabel = formatSquareForScreenReader(translate2, file, rank, piece);
  return h("span", {
    attrs: {
      role: "gridcell",
      "aria-label": ariaLabel
    }
  }, ariaLabel);
};

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/view/aria.js
var ariaHidden = { "aria-hidden": true };
var presentation = { role: "presentation", "aria-hidden": "true" };
var renderAriaAnnouncement = (ctrl) => {
  const data = ctrl.curData();
  if (!isMoveData(data))
    return "";
  const moveNumber = Math.ceil(data.ply / 2);
  const color = data.ply % 2 === 1 ? "white" : "black";
  const san = data.san;
  let announcement = ctrl.translate("aria.move", moveNumber.toString(), ctrl.translate(`aria.${color}`), formatMoveForScreenReader(san, data.nags, ctrl.translate));
  const clock = data.clocks && data.clocks[color === "white" ? "white" : "black"];
  if (clock !== void 0 && ctrl.opts.showClocks) {
    const clockTime = clockContent(clock).join("");
    if (clockTime !== "-") {
      announcement += ", " + ctrl.translate("aria.remaining", clockTime);
    }
  }
  const comments = data.comments.join(" ").trim();
  if (comments) {
    announcement += `. ${comments}`;
  }
  return announcement;
};
var renderRootAriaLabel = (ctrl) => {
  const game = ctrl.game;
  const formatPlayer = (player) => {
    var _a;
    let playerInfo = (_a = player.name) !== null && _a !== void 0 ? _a : ctrl.translate("aria.unknownPlayer");
    if (player.title) {
      playerInfo = `${player.title} ${playerInfo}`;
    }
    if (player.rating) {
      playerInfo = `${playerInfo}, ${ctrl.translate("aria.rated", player.rating.toString())}`;
    }
    return playerInfo;
  };
  const formatResult = (result2) => {
    if (!result2 || result2 === "*")
      return ctrl.translate("aria.gameInProgress");
    if (result2 === "1-0")
      return ctrl.translate("aria.whiteWins");
    if (result2 === "0-1")
      return ctrl.translate("aria.blackWins");
    if (result2 === "1/2-1/2")
      return ctrl.translate("aria.draw");
    return result2;
  };
  const whiteName = formatPlayer(game.players.white);
  const blackName = formatPlayer(game.players.black);
  const result = formatResult(game.metadata.result);
  return ctrl.translate("aria.chessGameBetween", whiteName, blackName, result);
};

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/view/menu.js
var renderMenu = (ctrl) => {
  var _a, _b, _c;
  var _d;
  return h("div.lpv__menu.lpv__pane", {
    attrs: {
      role: "menu",
      "aria-label": (_d = ctrl.translate("menu")) !== null && _d !== void 0 ? _d : "Menu"
    },
    hook: {
      insert: (vnode) => {
        const menuEl = vnode.elm;
        const firstItem = menuEl.querySelector('[role="menuitem"]');
        firstItem === null || firstItem === void 0 ? void 0 : firstItem.focus();
        setupMenuKeyboard(ctrl, menuEl);
      }
    }
  }, [
    h("button.lpv__menu__entry.lpv__menu__flip.lpv__fbt", {
      attrs: { role: "menuitem" },
      hook: bind("click", ctrl.flip)
    }, ctrl.translate("flipTheBoard")),
    ((_a = ctrl.opts.menu.analysisBoard) === null || _a === void 0 ? void 0 : _a.enabled) ? h("a.lpv__menu__entry.lpv__menu__analysis.lpv__fbt", {
      attrs: {
        role: "menuitem",
        href: ctrl.analysisUrl(false),
        target: "_blank",
        "aria-label": ctrl.translate("aria.linkOpensInNewTab", ctrl.translate("analysisBoard"))
      }
    }, ctrl.translate("analysisBoard")) : void 0,
    ((_b = ctrl.opts.menu.practiceWithComputer) === null || _b === void 0 ? void 0 : _b.enabled) ? h("a.lpv__menu__entry.lpv__menu__practice.lpv__fbt", {
      attrs: {
        role: "menuitem",
        href: ctrl.practiceUrl(),
        target: "_blank",
        "aria-label": ctrl.translate("aria.linkOpensInNewTab", ctrl.translate("practiceWithComputer"))
      }
    }, ctrl.translate("practiceWithComputer")) : void 0,
    ctrl.opts.menu.getPgn.enabled ? h("button.lpv__menu__entry.lpv__menu__pgn.lpv__fbt", {
      attrs: { role: "menuitem" },
      hook: bind("click", ctrl.togglePgn)
    }, ctrl.translate("getPgn")) : void 0,
    !ctrl.game.metadata.isLichess || !((_c = ctrl.opts.menu.analysisBoard) === null || _c === void 0 ? void 0 : _c.enabled) ? renderExternalLink(ctrl) : void 0
  ]);
};
var renderExternalLink = (ctrl) => {
  const link = ctrl.game.metadata.externalLink;
  const linkText = ctrl.translate(ctrl.game.metadata.isLichess ? "viewOnLichess" : "viewOnSite");
  return link && h("a.lpv__menu__entry.lpv__fbt", {
    attrs: {
      role: "menuitem",
      href: link,
      target: "_blank",
      "aria-label": ctrl.translate("aria.linkOpensInNewTab", linkText)
    }
  }, linkText);
};
var renderControls = (ctrl) => h("div.lpv__controls", {
  attrs: {
    role: "navigation",
    "aria-label": ctrl.translate("aria.navigationControls")
  }
}, [
  ctrl.pane === "board" ? void 0 : dirButton(ctrl, "first", "step-backward"),
  dirButton(ctrl, "prev", "left-open"),
  h("button.lpv__fbt.lpv__controls__menu.lpv__icon", {
    class: {
      active: ctrl.pane !== "board",
      "lpv__icon-ellipsis-vert": ctrl.pane === "board"
    },
    hook: {
      insert: (vnode) => {
        const el = vnode.elm;
        el.addEventListener("click", ctrl.toggleMenu);
        ctrl.menuButton = el;
      }
    },
    attrs: {
      "aria-label": ctrl.translate("menu"),
      "aria-expanded": String(ctrl.pane === "menu"),
      "aria-haspopup": "menu"
    }
  }, ctrl.pane === "board" ? void 0 : "X"),
  dirButton(ctrl, "next", "right-open"),
  ctrl.pane === "board" ? void 0 : dirButton(ctrl, "last", "step-forward")
]);
var dirButton = (ctrl, to, icon) => {
  const isDisabled = ctrl.pane === "board" && !ctrl.canGoTo(to);
  return h(`button.lpv__controls__goto.lpv__controls__goto--${to}.lpv__fbt.lpv__icon.lpv__icon-${icon}`, {
    class: { disabled: isDisabled },
    hook: onInsert((el) => bindMobileMousedown(el, (e) => eventRepeater(() => ctrl.goTo(to), e))),
    attrs: {
      "aria-label": ctrl.translate(`aria.${to}`),
      "aria-disabled": String(isDisabled),
      disabled: isDisabled
    }
  });
};
var setupMenuKeyboard = (ctrl, menuEl) => {
  const handleMenuKeydown = (e) => {
    var _a;
    switch (e.key) {
      case "Enter":
      case " ":
        e.preventDefault();
        (_a = document.activeElement) === null || _a === void 0 ? void 0 : _a.click();
        break;
      case "Escape":
        e.preventDefault();
        ctrl.toggleMenu();
        break;
    }
  };
  menuEl.addEventListener("keydown", handleMenuKeydown);
};

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/view/player.js
function renderPlayer(ctrl, side) {
  const color = side === "bottom" ? ctrl.orientation() : opposite(ctrl.orientation());
  const player = ctrl.game.players[color];
  const personEls = [
    player.title ? h("span.lpv__player__title", player.title) : void 0,
    h("span.lpv__player__name", player.name),
    player.rating ? h("span.lpv__player__rating", ["(", player.rating, ")"]) : void 0
  ];
  return h(`div.lpv__player.lpv__player--${side}`, [
    player.isLichessUser && player.name ? h("a.lpv__player__person.ulpt.user-link", {
      attrs: {
        href: `${ctrl.opts.lichess}/@/${player.name}`,
        "aria-label": ctrl.translate("aria.viewProfileOnLichess", player.name)
      }
    }, personEls) : h("span.lpv__player__person", personEls),
    ctrl.opts.showClocks ? renderClock(ctrl, color) : void 0
  ]);
}
var renderClock = (ctrl, color) => {
  const move = ctrl.curData();
  const clock = move.clocks && move.clocks[color];
  return typeof clock === "undefined" ? void 0 : h("div.lpv__player__clock", {
    class: { active: color === move.turn },
    attrs: {
      role: "timer",
      "aria-label": clockContent(clock).join("")
    }
  }, clockContent(clock));
};

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/view/side.js
var renderMoves = (ctrl) => h("div.lpv__side", [
  h("div.lpv__moves", {
    attrs: {
      role: "complementary",
      "aria-label": ctrl.translate("aria.gameMoves")
    },
    hook: {
      insert: (vnode) => {
        const el = vnode.elm;
        if (!ctrl.path.empty())
          autoScroll(ctrl, el);
        el.addEventListener("click", (e) => {
          var _a;
          const path = (_a = e.target.closest("[data-path]")) === null || _a === void 0 ? void 0 : _a.getAttribute("data-path");
          if (path)
            ctrl.toPath(new Path(path));
        }, { passive: true });
      },
      postpatch: (_, vnode) => {
        if (ctrl.autoScrollRequested) {
          autoScroll(ctrl, vnode.elm);
          ctrl.autoScrollRequested = false;
        }
      }
    }
  }, [...ctrl.game.initial.comments.map(commentNode), ...makeMoveNodes(ctrl), ...renderResultComment(ctrl)])
]);
var renderResultComment = (ctrl) => {
  const res = ctrl.game.metadata.result;
  return res && res !== "*" ? [
    h("comment.result", { attrs: { role: "note", "aria-label": ctrl.translate("aria.gameResult") } }, ctrl.game.metadata.result)
  ] : [];
};
var emptyMove = () => h("button.move.empty", { attrs: { "aria-hidden": "true", disabled: true } }, "...");
var indexNode = (turn) => h("index", { attrs: presentation }, `${turn}.`);
var commentNode = (comment) => h("comment", { attrs: { role: "note" } }, comment);
var parenOpen = () => h("paren.open", { attrs: ariaHidden }, "(");
var parenClose = () => h("paren.close", { attrs: ariaHidden }, ")");
var moveTurn = (move) => Math.floor((move.ply - 1) / 2) + 1;
var makeMoveNodes = (ctrl) => {
  const moveDom = renderMove(ctrl);
  const elms = [];
  let node, variations = ctrl.game.moves.children.slice(1);
  if (ctrl.game.initial.pos.turn === "black" && ctrl.game.mainline[0])
    elms.push(indexNode(ctrl.game.initial.pos.fullmoves), emptyMove());
  while (node = (node !== null && node !== void 0 ? node : ctrl.game.moves).children[0]) {
    const move = node.data;
    const oddMove = move.ply % 2 === 1;
    if (oddMove)
      elms.push(indexNode(moveTurn(move)));
    elms.push(moveDom(move));
    const addEmptyMove = oddMove && (variations.length || move.comments.length) && node.children.length;
    if (addEmptyMove)
      elms.push(emptyMove());
    move.comments.forEach((comment) => elms.push(commentNode(comment)));
    variations.forEach((variation) => elms.push(makeMainVariation(ctrl.translate, moveDom, variation)));
    if (addEmptyMove)
      elms.push(indexNode(moveTurn(move)), emptyMove());
    variations = node.children.slice(1);
  }
  return elms;
};
var makeMainVariation = (translate2, moveDom, node) => h("variation", { attrs: { role: "group", "aria-label": translate2("aria.variation") } }, makeVariationMoves(moveDom, node));
var makeVariationMoves = (moveDom, node) => {
  let elms = [];
  let variations = [];
  let firstMove = true;
  do {
    const move = node.data;
    move.startingComments.forEach((comment) => elms.push(commentNode(comment)));
    if (firstMove && move.ply % 2 === 0)
      elms.push(h("index", { attrs: presentation }, [moveTurn(move), "..."]));
    if (move.ply % 2 === 1)
      elms.push(h("index", { attrs: presentation }, [moveTurn(move), "."]));
    elms.push(moveDom(move));
    move.comments.forEach((comment) => elms.push(commentNode(comment)));
    variations.forEach((variation) => {
      elms = [...elms, parenOpen(), ...makeVariationMoves(moveDom, variation), parenClose()];
    });
    variations = node.children.slice(1);
    node = node.children[0];
    firstMove = false;
  } while (node);
  return elms;
};
var renderMove = (ctrl) => (move) => h("button.move", {
  class: {
    current: ctrl.path.equals(move.path),
    ancestor: ctrl.path.contains(move.path),
    good: move.nags.includes(1),
    mistake: move.nags.includes(2),
    brilliant: move.nags.includes(3),
    blunder: move.nags.includes(4),
    interesting: move.nags.includes(5),
    inaccuracy: move.nags.includes(6)
  },
  attrs: {
    "data-path": move.path.path,
    role: "button",
    "aria-label": ctrl.translate("aria.move", Math.ceil(move.ply / 2).toString(), ctrl.translate(`aria.${move.ply % 2 === 1 ? "white" : "black"}`), formatMoveForScreenReader(move.san, move.nags, ctrl.translate))
  }
}, [
  move.san,
  ...move.nags.map(renderNag),
  ...ctrl.opts.showRepetitions ? [renderRepetition(move.repetition)] : []
]);
var autoScroll = (ctrl, cont) => {
  const target = cont.querySelector(".current");
  if (!target) {
    cont.scrollTop = ctrl.path.empty() ? 0 : 99999;
    return;
  }
  cont.scrollTop = target.offsetTop - cont.offsetHeight / 2 + target.offsetHeight;
};

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/view/main.js
function view(ctrl) {
  const opts = ctrl.opts, staticClasses = `lpv.lpv--moves-${opts.showMoves}.lpv--controls-${opts.showControls}${opts.classes ? "." + opts.classes.replace(" ", ".") : ""}`;
  const showPlayers = opts.showPlayers === "auto" ? ctrl.game.hasPlayerName() : opts.showPlayers;
  return h(`div.${staticClasses}`, {
    class: {
      "lpv--menu": ctrl.pane !== "board",
      "lpv--players": showPlayers
    },
    attrs: {
      role: "region",
      tabindex: 0,
      "aria-label": renderRootAriaLabel(ctrl)
    },
    hook: onInsert((el) => {
      ctrl.setGround(Chessground(el.querySelector(".cg-wrap"), makeConfig(ctrl, el)));
      if (opts.keyboardToMove)
        el.addEventListener("keydown", onKeyDown(ctrl));
    })
  }, [
    h("div.lpv__sr-only", {
      attrs: { "aria-live": "polite", "aria-atomic": "true" }
    }, renderAriaAnnouncement(ctrl)),
    renderAccessibleBoard(ctrl),
    showPlayers ? renderPlayer(ctrl, "top") : void 0,
    renderBoard(ctrl),
    showPlayers ? renderPlayer(ctrl, "bottom") : void 0,
    opts.showControls ? renderControls(ctrl) : void 0,
    opts.showMoves ? renderMoves(ctrl) : void 0,
    ctrl.pane === "menu" ? renderMenu(ctrl) : ctrl.pane === "pgn" ? renderPgnPane(ctrl) : void 0
  ]);
}
var renderBoard = (ctrl) => h("div.lpv__board", {
  attrs: ariaHidden,
  hook: onInsert((el) => {
    el.addEventListener("click", ctrl.focus);
    if (ctrl.opts.scrollToMove && !("ontouchstart" in window))
      el.addEventListener("wheel", stepwiseScroll((e, scroll) => {
        e.preventDefault();
        if (e.deltaY > 0 && scroll)
          ctrl.goTo("next", false);
        else if (e.deltaY < 0 && scroll)
          ctrl.goTo("prev", false);
      }));
  })
}, h("div.cg-wrap"));
var renderPgnPane = (ctrl) => {
  var _a;
  const blob = new Blob([ctrl.opts.pgn], { type: "text/plain" });
  return h("div.lpv__pgn.lpv__pane", [
    h("a.lpv__pgn__download.lpv__fbt", {
      attrs: {
        href: window.URL.createObjectURL(blob),
        download: (_a = ctrl.opts.menu.getPgn.fileName) !== null && _a !== void 0 ? _a : `${ctrl.game.title()}.pgn`
      }
    }, ctrl.translate("download")),
    h("textarea.lpv__pgn__text", ctrl.opts.pgn)
  ]);
};
var makeConfig = (ctrl, rootEl) => ({
  viewOnly: !ctrl.opts.drawArrows,
  addDimensionsCssVarsTo: rootEl,
  drawable: {
    enabled: ctrl.opts.drawArrows,
    visible: true
  },
  disableContextMenu: ctrl.opts.drawArrows,
  ...ctrl.opts.chessground,
  movable: {
    free: false
  },
  draggable: {
    enabled: false
  },
  selectable: {
    enabled: false
  },
  ...ctrl.cgState()
});

// ../../node_modules/.pnpm/@lichess-org+pgn-viewer@2.7.3/node_modules/@lichess-org/pgn-viewer/dist/main.js
function start(element, cfg) {
  const patch = init([classModule, attributesModule]);
  const opts = Config(element, cfg);
  const ctrl = new PgnViewer(opts, redraw);
  const blueprint = view(ctrl);
  element.innerHTML = "";
  let vnode = patch(element, blueprint);
  ctrl.div = vnode.elm;
  function redraw() {
    vnode = patch(vnode, view(ctrl));
  }
  return ctrl;
}

export {
  start
};
//# sourceMappingURL=lib.F575WBOB.js.map
