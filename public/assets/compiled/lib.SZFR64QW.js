import {
  fenColor
} from "./lib.KANV2NZ4.js";
import {
  charToRole
} from "./lib.PM233RJM.js";
import {
  h
} from "./lib.XCMQF4UO.js";

// ../learn/src/hashRouting.ts
var BASE_LEARN_PATH = "/learn";
var hashNavigate = (stageId2, levelId) => {
  let hashPath = "";
  if (typeof stageId2 === "number") hashPath += `/${stageId2}`;
  if (typeof levelId === "number") hashPath += `/${levelId}`;
  window.location.hash = hashPath;
};
var hashHref = (stageId2, levelId) => {
  let href = BASE_LEARN_PATH;
  if (typeof stageId2 === "number") {
    href += `#/${stageId2}`;
    if (typeof levelId === "number") href += "/" + levelId;
  }
  return href;
};
var extractHashParameters = () => {
  const hash = window.location.hash;
  if (!hash) return { stageId: null, levelId: null };
  const parts = hash.split("/");
  const nanToNull = (n) => isNaN(n) ? null : n;
  return { stageId: nanToNull(parseInt(parts[1], 10)), levelId: nanToNull(parseInt(parts[2], 10)) };
};

// ../learn/src/util.ts
function toLevel(l, it) {
  if (l.fen.split(" ").length === 4) l.fen += " 0 1";
  return {
    id: it + 1,
    apples: [],
    color: fenColor(l.fen),
    detectCapture: l.apples ? false : "unprotected",
    ...l
  };
}
var assetUrl = document.body.dataset.assetUrl + "/assets/";
var isRole = (str) => str.length > 1;
var arrow = (vector, brush) => ({
  brush: brush || "paleGreen",
  orig: vector.slice(0, 2),
  dest: vector.slice(2, 4)
});
var circle = (key, brush) => ({
  brush: brush || "green",
  orig: key
});
var readKeys = (keys) => typeof keys === "string" ? keys.split(" ") : keys;
var pieceImg = (role) => h("div.no-square", h("piece.white." + role));
var roundSvg = (url) => h("div.round-svg", h("img", { attrs: { src: url } }));
var withLinebreaks = (text) => text.split(/(\n)/g).map((part) => part === "\n" ? h("br") : part);
var decomposeUci = (uci) => [uci.slice(0, 2), uci.slice(2, 4), uci.slice(4, 5)];

// ../learn/src/stage/bishop.ts
var stage = {
  key: "bishop",
  title: i18n.learn.theBishop,
  subtitle: i18n.learn.itMovesDiagonally,
  image: assetUrl + "images/learn/pieces/B.svg",
  intro: i18n.learn.bishopIntro,
  illustration: pieceImg("bishop"),
  levels: [
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/8/5B2/8/8 w - -",
      apples: "d5 g8",
      nbMoves: 2,
      shapes: [arrow("f3d5"), arrow("d5g8")]
    },
    {
      goal: i18n.learn.theFewerMoves,
      fen: "8/8/8/8/8/1B6/8/8 w - -",
      apples: "a2 b1 b5 d1 d3 e2",
      nbMoves: 6
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/3B4/8/8/8 w - -",
      apples: "a1 b6 c1 e3 g7 h6",
      nbMoves: 6
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/2B5/8/8/8 w - -",
      apples: "a4 b1 b3 c2 d3 e2",
      nbMoves: 6
    },
    {
      goal: i18n.learn.youNeedBothBishops,
      fen: "8/8/8/8/8/8/8/2B2B2 w - -",
      apples: "d3 d4 d5 e3 e4 e5",
      nbMoves: 6
    },
    {
      goal: i18n.learn.youNeedBothBishops,
      fen: "8/3B4/8/8/8/2B5/8/8 w - -",
      apples: "a3 c2 e7 f5 f6 g8 h4 h7",
      nbMoves: 11
    }
  ].map(toLevel),
  complete: i18n.learn.bishopComplete
};
var bishop_default = stage;

// ../learn/src/assert.ts
var pieceMatch = (piece, matcher) => (piece == null ? void 0 : piece.role) === matcher.role && piece.color === matcher.color;
var pieceOnAnyOf = (matcher, keys) => (level) => keys.some((key) => pieceMatch(level.chess.get(key), matcher));
var fenToMatcher = (fenPiece) => ({
  role: charToRole(fenPiece),
  color: fenPiece.toLowerCase() === fenPiece ? "black" : "white"
});
var pieceOn = (fenPiece, key) => (level) => pieceMatch(level.chess.get(key), fenToMatcher(fenPiece));
var pieceNotOn = (fenPiece, key) => (level) => !pieceMatch(level.chess.get(key), fenToMatcher(fenPiece));
var noPieceOn = (keys) => {
  const keyArr = readKeys(keys);
  return (level) => level.chess.occupiedKeys().some((sq) => !keyArr.includes(sq));
};
var whitePawnOnAnyOf = (keys) => pieceOnAnyOf(fenToMatcher("P"), readKeys(keys));
var extinct = (color) => (level) => {
  const fen = level.chess.fen().split(" ")[0].replace(/\//g, "");
  return fen === (color === "white" ? fen.toLowerCase() : fen.toUpperCase());
};
var check = (level) => level.chess.instance.isCheck();
var mate = (level) => level.chess.defaultChessMate();
var lastMoveSan = (san) => (level) => {
  const moves = level.chess.sanHistory();
  return moves[moves.length - 1] === san;
};
function checkIn(nbMoves) {
  return (level) => level.vm.nbMoves <= nbMoves && level.chess.instance.isCheck();
}
function noCheckIn(nbMoves) {
  return (level) => level.vm.nbMoves >= nbMoves && !level.chess.instance.isCheck();
}
function not(assert) {
  return (level) => !assert(level);
}
var and = (...asserts) => (level) => asserts.every((a) => a(level));
function or(...asserts) {
  return (level) => asserts.some((a) => a(level));
}
var scenarioComplete = (level) => level.scenario.isComplete();
var scenarioFailed = (level) => level.scenario.isFailed();

// ../learn/src/stage/capture.ts
var imgUrl = assetUrl + "images/learn/bowman.svg";
var stage2 = {
  key: "capture",
  title: i18n.learn.capture,
  subtitle: i18n.learn.takeTheEnemyPieces,
  image: imgUrl,
  intro: i18n.learn.captureIntro,
  illustration: roundSvg(imgUrl),
  levels: [
    {
      // rook
      goal: i18n.learn.takeTheBlackPieces,
      fen: "8/2p2p2/8/8/8/2R5/8/8 w - -",
      nbMoves: 2,
      captures: 2,
      shapes: [arrow("c3c7"), arrow("c7f7")]
    },
    {
      // queen
      goal: i18n.learn.takeTheBlackPiecesAndDontLoseYours,
      fen: "8/2r2p2/8/8/5Q2/8/8/8 w - -",
      nbMoves: 2,
      captures: 2,
      shapes: [arrow("f4c7"), arrow("f4f7", "red"), arrow("c7f7", "yellow")]
    },
    {
      // bishop
      goal: i18n.learn.takeTheBlackPiecesAndDontLoseYours,
      fen: "8/5r2/8/1r3p2/8/3B4/8/8 w - -",
      nbMoves: 5,
      captures: 3
    },
    {
      // queen
      goal: i18n.learn.takeTheBlackPiecesAndDontLoseYours,
      fen: "8/5b2/5p2/3n2p1/8/6Q1/8/8 w - -",
      nbMoves: 7,
      captures: 4
    },
    {
      // knight
      goal: i18n.learn.takeTheBlackPiecesAndDontLoseYours,
      fen: "8/3b4/2p2q2/8/3p1N2/8/8/8 w - -",
      nbMoves: 6,
      captures: 4
    }
  ].map((l, i) => toLevel({ ...l, pointsForCapture: true, success: extinct("black") }, i)),
  complete: i18n.learn.captureComplete
};
var capture_default = stage2;

// ../learn/src/stage/castling.ts
var imgUrl2 = assetUrl + "images/learn/castle.svg";
var castledKingSide = lastMoveSan("O-O");
var castledQueenSide = lastMoveSan("O-O-O");
var cantCastleKingSide = and(
  not(castledKingSide),
  or(pieceNotOn("K", "e1"), pieceNotOn("R", "h1"), mate, pieceNotOn("k", "e8"))
);
var cantCastleQueenSide = and(
  not(castledQueenSide),
  or(pieceNotOn("K", "e1"), pieceNotOn("R", "a1"), mate, pieceNotOn("k", "e8"))
);
var cantCastleKingSide8 = and(
  not(castledKingSide),
  or(pieceNotOn("K", "e1"), pieceNotOn("R", "h1"), mate, pieceNotOn("k", "g8"))
);
var cantCastleQueenSide9 = and(
  not(castledQueenSide),
  or(pieceNotOn("K", "e1"), pieceNotOn("R", "a1"), mate, pieceNotOn("k", "d8"))
);
var stage3 = {
  key: "castling",
  title: i18n.learn.castling,
  subtitle: i18n.learn.theSpecialKingMove,
  image: imgUrl2,
  intro: i18n.learn.castlingIntro,
  illustration: roundSvg(imgUrl2),
  levels: [
    {
      goal: i18n.learn.castleKingSide,
      fen: "rnbqkbnr/pppppppp/8/8/2B5/4PN2/PPPP1PPP/RNBQK2R w KQkq -",
      nbMoves: 1,
      shapes: [arrow("e1g1")],
      success: castledKingSide,
      failure: cantCastleKingSide
    },
    {
      goal: i18n.learn.castleQueenSide,
      fen: "rnbqkbnr/pppppppp/8/8/4P3/1PN5/PBPPQPPP/R3KBNR w KQkq -",
      nbMoves: 1,
      shapes: [arrow("e1c1")],
      success: castledQueenSide,
      failure: cantCastleQueenSide
    },
    {
      goal: i18n.learn.theKnightIsInTheWay,
      fen: "rnbqkbnr/pppppppp/8/8/8/4P3/PPPPBPPP/RNBQK1NR w KQkq -",
      nbMoves: 2,
      shapes: [arrow("e1g1"), arrow("g1f3")],
      success: castledKingSide,
      failure: cantCastleKingSide
    },
    {
      goal: i18n.learn.castleKingSideMovePiecesFirst,
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -",
      nbMoves: 4,
      shapes: [arrow("e1g1")],
      success: castledKingSide,
      failure: cantCastleKingSide
    },
    {
      goal: i18n.learn.castleQueenSideMovePiecesFirst,
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -",
      nbMoves: 6,
      shapes: [arrow("e1c1")],
      success: castledQueenSide,
      failure: cantCastleQueenSide
    },
    {
      goal: i18n.learn.youCannotCastleIfMoved,
      fen: "rnbqkbnr/pppppppp/8/8/3P4/1PN1PN2/PBPQBPPP/R3K1R1 w Qkq -",
      nbMoves: 1,
      shapes: [arrow("e1g1", "red"), arrow("e1c1")],
      success: castledQueenSide,
      failure: cantCastleQueenSide
    },
    {
      goal: i18n.learn.youCannotCastleIfAttacked,
      fen: "rn1qkbnr/ppp1pppp/3p4/8/2b5/4PN2/PPPP1PPP/RNBQK2R w KQkq -",
      nbMoves: 2,
      shapes: [arrow("c4f1", "red"), circle("e1"), circle("f1"), circle("g1")],
      success: castledKingSide,
      failure: cantCastleKingSide,
      detectCapture: false
    },
    {
      goal: i18n.learn.findAWayToCastleKingSide,
      fen: "rnb2rk1/pppppppp/8/8/8/4Nb1n/PPPP1P1P/RNB1KB1R w KQkq -",
      nbMoves: 2,
      shapes: [arrow("e1g1")],
      success: castledKingSide,
      failure: cantCastleKingSide8,
      detectCapture: false
    },
    {
      goal: i18n.learn.findAWayToCastleQueenSide,
      fen: "1r1k2nr/p2ppppp/7b/7b/4P3/2nP4/P1P2P2/RN2K3 w Q -",
      nbMoves: 4,
      shapes: [arrow("e1c1")],
      success: castledQueenSide,
      failure: cantCastleQueenSide9,
      detectCapture: false
    }
  ].map((l, i) => toLevel({ ...l, autoCastle: true }, i)),
  complete: i18n.learn.castlingComplete
};
var castling_default = stage3;

// ../learn/src/stage/check1.ts
var imgUrl3 = assetUrl + "images/learn/winged-sword.svg";
var common = {
  nbMoves: 1,
  failure: not(check),
  success: check
};
var stage4 = {
  key: "check1",
  title: i18n.learn.checkInOne,
  subtitle: i18n.learn.attackTheOpponentsKing,
  image: imgUrl3,
  intro: i18n.learn.checkInOneIntro,
  illustration: roundSvg(imgUrl3),
  levels: [
    {
      goal: i18n.learn.checkInOneGoal,
      fen: "4k3/8/2b5/8/8/8/8/R7 w - -",
      shapes: [arrow("a1e1")]
    },
    {
      goal: i18n.learn.checkInOneGoal,
      fen: "8/8/4k3/3n4/8/1Q6/8/8 w - -"
    },
    {
      goal: i18n.learn.checkInOneGoal,
      fen: "3qk3/1pp5/3p4/4p3/8/3B4/6r1/8 w - -"
    },
    {
      goal: i18n.learn.checkInOneGoal,
      fen: "2r2q2/2n5/8/4k3/8/2N1P3/3P2B1/8 w - -"
    },
    {
      goal: i18n.learn.checkInOneGoal,
      fen: "8/2b1q2n/1ppk4/2N5/8/8/8/8 w - -"
    },
    {
      goal: i18n.learn.checkInOneGoal,
      fen: "6R1/1k3r2/8/4Q3/8/2n5/8/8 w - -"
    },
    {
      goal: i18n.learn.checkInOneGoal,
      fen: "7r/4k3/8/3n4/4N3/8/2R5/4Q3 w - -"
    }
  ].map((l, i) => toLevel({ ...common, ...l }, i)),
  complete: i18n.learn.checkInOneComplete
};
var check1_default = stage4;

// ../learn/src/stage/check2.ts
var imgUrl4 = assetUrl + "images/learn/crossed-swords.svg";
var common2 = () => ({
  nbMoves: 2,
  failure: noCheckIn(2),
  success: checkIn(2)
});
var stage5 = {
  key: "check2",
  title: i18n.learn.checkInTwo,
  subtitle: i18n.learn.twoMovesToGiveCheck,
  image: imgUrl4,
  intro: i18n.learn.checkInTwoIntro,
  illustration: roundSvg(imgUrl4),
  levels: [
    {
      goal: i18n.learn.checkInTwoGoal,
      fen: "2k5/2pb4/8/2R5/8/8/8/8 w - -",
      shapes: [arrow("c5a5"), arrow("a5a8")]
    },
    {
      goal: i18n.learn.checkInTwoGoal,
      fen: "8/8/5k2/8/8/1N6/5b2/8 w - -"
    },
    {
      goal: i18n.learn.checkInTwoGoal,
      fen: "6k1/2r3pp/8/1N6/8/8/4B3/8 w - -"
    },
    {
      goal: i18n.learn.checkInTwoGoal,
      fen: "r3k3/7b/8/4B3/8/8/4N3/4R3 w - -"
    },
    {
      goal: i18n.learn.checkInTwoGoal,
      fen: "r1bqkb1r/pppp1p1p/2n2np1/4p3/2B5/4PN2/PPPP1PPP/RNBQK2R w KQkq -"
    },
    {
      goal: i18n.learn.checkInTwoGoal,
      fen: "8/8/8/2k5/q7/4N3/3B4/8 w - -"
    },
    {
      goal: i18n.learn.checkInTwoGoal,
      fen: "r6r/1Q2nk2/1B3p2/8/8/8/8/8 w - -"
    }
  ].map((l, i) => toLevel({ ...common2(), ...l }, i)),
  complete: i18n.learn.checkInTwoComplete
};
var check2_default = stage5;

// ../learn/src/stage/checkmate1.ts
var imgUrl5 = assetUrl + "images/learn/guillotine.svg";
var common3 = {
  nbMoves: 1,
  failure: not(mate),
  success: mate,
  showFailureFollowUp: true
};
var stage6 = {
  key: "checkmate1",
  title: i18n.learn.mateInOne,
  subtitle: i18n.learn.defeatTheOpponentsKing,
  image: imgUrl5,
  intro: i18n.learn.mateInOneIntro,
  illustration: roundSvg(imgUrl5),
  levels: [
    {
      // rook
      goal: i18n.learn.attackYourOpponentsKing,
      fen: "3qk3/3ppp2/8/8/2B5/5Q2/8/8 w - -",
      shapes: [arrow("f3f7")]
    },
    {
      // smothered
      goal: i18n.learn.attackYourOpponentsKing,
      fen: "6rk/6pp/7P/6N1/8/8/8/8 w - -"
    },
    {
      // rook
      goal: i18n.learn.attackYourOpponentsKing,
      fen: "R7/8/7k/2r5/5n2/8/6Q1/8 w - -"
    },
    {
      // Q+N
      goal: i18n.learn.attackYourOpponentsKing,
      fen: "2rb4/2k5/5N2/1Q6/8/8/8/8 w - -"
    },
    {
      // discovered
      goal: i18n.learn.attackYourOpponentsKing,
      fen: "1r2kb2/ppB1p3/2P2p2/2p1N3/B7/8/8/3R4 w - -"
    },
    {
      // tricky
      goal: i18n.learn.attackYourOpponentsKing,
      fen: "8/pk1N4/n7/b7/6B1/1r3b2/8/1RR5 w - -",
      scenario: [
        {
          move: "g4f3",
          shapes: [arrow("b1b7", "yellow"), arrow("f3b7", "yellow")]
        }
      ]
    },
    {
      // tricky
      goal: i18n.learn.attackYourOpponentsKing,
      fen: "r1b5/ppp5/2N2kpN/5q2/8/Q7/8/4B3 w - -"
    }
  ].map((l, i) => toLevel({ ...common3, ...l }, i)),
  complete: i18n.learn.mateInOneComplete
};
var checkmate1_default = stage6;

// ../learn/src/stage/combat.ts
var imgUrl6 = assetUrl + "images/learn/battle-gear.svg";
var stage7 = {
  key: "combat",
  title: i18n.learn.combat,
  subtitle: i18n.learn.captureAndDefendPieces,
  image: imgUrl6,
  intro: i18n.learn.combatIntro,
  illustration: roundSvg(imgUrl6),
  levels: [
    {
      // rook
      goal: i18n.learn.takeTheBlackPiecesAndDontLoseYours,
      fen: "8/8/8/8/P2r4/6B1/8/8 w - -",
      nbMoves: 3,
      captures: 1,
      shapes: [arrow("a4a5"), arrow("g3f2"), arrow("f2d4"), arrow("d4a4", "yellow")]
    },
    {
      goal: i18n.learn.takeTheBlackPiecesAndDontLoseYours,
      fen: "2r5/8/3b4/2P5/8/1P6/2B5/8 w - -",
      nbMoves: 4,
      captures: 2
    },
    {
      goal: i18n.learn.takeTheBlackPiecesAndDontLoseYours,
      fen: "1r6/8/5n2/3P4/4P1P1/1Q6/8/8 w - -",
      nbMoves: 4,
      captures: 2
    },
    {
      goal: i18n.learn.takeTheBlackPiecesAndDontLoseYours,
      fen: "2r5/8/3N4/5b2/8/8/PPP5/8 w - -",
      nbMoves: 4,
      captures: 2
    },
    {
      goal: i18n.learn.takeTheBlackPiecesAndDontLoseYours,
      fen: "8/6q1/8/4P1P1/8/4B3/r2P2N1/8 w - -",
      nbMoves: 8,
      captures: 2
    }
  ].map((l, i) => toLevel({ ...l, pointsForCapture: true, success: extinct("black") }, i)),
  complete: i18n.learn.combatComplete
};
var combat_default = stage7;

// ../learn/src/stage/enpassant.ts
var imgUrl7 = assetUrl + "images/learn/spinning-blades.svg";
var stage8 = {
  key: "enpassant",
  title: i18n.learn.enPassant,
  subtitle: i18n.learn.theSpecialPawnMove,
  image: imgUrl7,
  intro: i18n.learn.enPassantIntro,
  illustration: roundSvg(imgUrl7),
  levels: [
    {
      goal: i18n.learn.blackJustMovedThePawnByTwoSquares,
      fen: "rnbqkbnr/pppppppp/8/2P5/8/8/PP1PPPPP/RNBQKBNR b KQkq -",
      color: "white",
      nbMoves: 1,
      success: scenarioComplete,
      failure: scenarioFailed,
      detectCapture: false,
      scenario: [
        {
          move: "d7d5",
          shapes: [arrow("c5d6")]
        },
        "c5d6"
      ],
      captures: 1
    },
    {
      goal: i18n.learn.enPassantOnlyWorksImmediately,
      fen: "rnbqkbnr/ppp1pppp/8/2Pp3P/8/8/PP1PPPP1/RNBQKBNR b KQkq -",
      color: "white",
      nbMoves: 1,
      success: scenarioComplete,
      failure: scenarioFailed,
      detectCapture: false,
      scenario: [
        {
          move: "g7g5",
          shapes: [arrow("h5g6"), arrow("c5d6", "red")]
        },
        "h5g6"
      ],
      captures: 1
    },
    {
      goal: i18n.learn.enPassantOnlyWorksOnFifthRank,
      fen: "rnbqkbnr/pppppppp/P7/2P5/8/8/PP1PPPP1/RNBQKBNR b KQkq -",
      color: "white",
      nbMoves: 1,
      success: scenarioComplete,
      failure: scenarioFailed,
      detectCapture: false,
      scenario: [
        {
          move: "b7b5",
          shapes: [arrow("c5b6"), arrow("a6b7", "red")]
        },
        "c5b6"
      ],
      captures: 1,
      cssClass: "highlight-5th-rank"
    },
    {
      goal: i18n.learn.takeAllThePawnsEnPassant,
      fen: "rnbqkbnr/pppppppp/8/2PPP2P/8/8/PP1P1PP1/RNBQKBNR b KQkq -",
      color: "white",
      nbMoves: 4,
      detectCapture: false,
      success: scenarioComplete,
      failure: scenarioFailed,
      scenario: ["b7b5", "c5b6", "f7f5", "e5f6", "c7c5", "d5c6", "g7g5", "h5g6"],
      captures: 4
    }
  ].map(toLevel),
  complete: i18n.learn.enPassantComplete
};
var enpassant_default = stage8;

// ../learn/src/stage/king.ts
var stage9 = {
  key: "king",
  title: i18n.learn.theKing,
  subtitle: i18n.learn.theMostImportantPiece,
  image: assetUrl + "images/learn/pieces/K.svg",
  intro: i18n.learn.kingIntro,
  illustration: pieceImg("king"),
  levels: [
    {
      goal: i18n.learn.theKingIsSlow,
      fen: "8/8/8/8/8/3K4/8/8 w - -",
      apples: "e6",
      nbMoves: 3,
      shapes: [arrow("d3d4"), arrow("d4d5"), arrow("d5e6")]
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/8/8/8/4K3 w - -",
      apples: "c2 d3 e2 e3",
      nbMoves: 4
    },
    {
      goal: i18n.learn.lastOne,
      fen: "8/8/8/4K3/8/8/8/8 w - -",
      apples: "b5 c5 d6 e3 f3 g4",
      nbMoves: 8
    }
  ].map((l, i) => toLevel({ ...l, emptyApples: true }, i)),
  complete: i18n.learn.kingComplete
};
var king_default = stage9;

// ../learn/src/stage/knight.ts
var stage10 = {
  key: "knight",
  title: i18n.learn.theKnight,
  subtitle: i18n.learn.itMovesInAnLShape,
  image: assetUrl + "images/learn/pieces/N.svg",
  intro: i18n.learn.knightIntro,
  illustration: pieceImg("knight"),
  levels: [
    {
      goal: i18n.learn.knightsHaveAFancyWay,
      fen: "8/8/8/8/4N3/8/8/8 w - -",
      apples: "c5 d7",
      nbMoves: 2,
      shapes: [arrow("e4c5"), arrow("c5d7")]
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/8/8/8/1N6 w - -",
      apples: "c3 d4 e2 f3 f7 g5 h8",
      nbMoves: 8
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/2N5/8/8/8/8/8/8 w - -",
      apples: "b6 d5 d7 e6 f4",
      nbMoves: 5
    },
    {
      goal: i18n.learn.knightsCanJumpOverObstacles,
      fen: "8/8/8/8/5N2/8/8/8 w - -",
      apples: "e3 e4 e5 f3 f5 g3 g4 g5",
      nbMoves: 9
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/8/3N4/8/8 w - -",
      apples: "c3 e2 e4 f2 f4 g6",
      nbMoves: 6
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/2N5/8/8/8/8/8/8 w - -",
      apples: "b4 b5 c6 c8 d4 d5 e3 e7 f5",
      nbMoves: 9
    }
  ].map(toLevel),
  complete: i18n.learn.knightComplete
};
var knight_default = stage10;

// ../learn/src/stage/outOfCheck.ts
var imgUrl8 = assetUrl + "images/learn/guards.svg";
var common4 = {
  detectCapture: false,
  offerIllegalMove: true,
  nbMoves: 1
};
var stage11 = {
  key: "outOfCheck",
  title: i18n.learn.outOfCheck,
  subtitle: i18n.learn.defendYourKing,
  image: imgUrl8,
  intro: i18n.learn.outOfCheckIntro,
  illustration: roundSvg(imgUrl8),
  levels: [
    {
      goal: i18n.learn.escapeWithTheKing,
      fen: "8/8/8/4q3/8/8/8/4K3 w - -",
      shapes: [arrow("e5e1", "red"), arrow("e1f1")]
    },
    {
      goal: i18n.learn.escapeWithTheKing,
      fen: "8/2n5/5b2/8/2K5/8/2q5/8 w - -"
    },
    {
      goal: i18n.learn.theKingCannotEscapeButBlock,
      fen: "8/7r/6r1/8/R7/7K/8/8 w - -"
    },
    {
      goal: i18n.learn.youCanGetOutOfCheckByTaking,
      fen: "8/8/8/3b4/8/4N3/KBn5/1R6 w - -"
    },
    {
      goal: i18n.learn.thisKnightIsCheckingThroughYourDefenses,
      fen: "4q3/8/8/8/8/5nb1/3PPP2/3QKBNr w - -"
    },
    {
      goal: i18n.learn.escapeOrBlock,
      fen: "8/8/7p/2q5/5n2/1N1KP2r/3R4/8 w - -"
    },
    {
      goal: i18n.learn.escapeOrBlock,
      fen: "8/6b1/8/8/q4P2/2KN4/3P4/8 w - -"
    }
  ].map((l, i) => toLevel({ ...common4, ...l }, i)),
  complete: i18n.learn.outOfCheckComplete
};
var outOfCheck_default = stage11;

// ../learn/src/stage/pawn.ts
var stage12 = {
  key: "pawn",
  title: i18n.learn.thePawn,
  subtitle: i18n.learn.itMovesForwardOnly,
  image: assetUrl + "images/learn/pieces/P.svg",
  intro: i18n.learn.pawnIntro,
  illustration: pieceImg("pawn"),
  levels: [
    {
      goal: i18n.learn.pawnsMoveOneSquareOnly,
      fen: "8/8/8/P7/8/8/8/8 w - -",
      apples: "f3",
      nbMoves: 4,
      shapes: [arrow("a5a6"), arrow("a6a7"), arrow("a7a8"), arrow("a8f3")],
      explainPromotion: true
    },
    {
      goal: i18n.learn.mostOfTheTimePromotingToAQueenIsBest,
      fen: "8/8/8/5P2/8/8/8/8 w - -",
      apples: "b6 c4 d7 e5 a8",
      nbMoves: 8
    },
    {
      goal: i18n.learn.pawnsMoveForward,
      fen: "8/8/8/8/8/4P3/8/8 w - -",
      apples: "c6 d5 d7",
      nbMoves: 4,
      shapes: [arrow("e3e4"), arrow("e4d5"), arrow("d5c6"), arrow("c6d7")],
      failure: noPieceOn("e3 e4 c6 d5 d7")
    },
    {
      goal: i18n.learn.captureThenPromote,
      fen: "8/8/8/8/8/1P6/8/8 w - -",
      apples: "b4 b6 c4 c6 c7 d6",
      nbMoves: 8
    },
    {
      goal: i18n.learn.captureThenPromote,
      fen: "8/8/8/8/8/3P4/8/8 w - -",
      apples: "c4 b5 b6 d5 d7 e6 c8",
      failure: whitePawnOnAnyOf("b5 d4 d6 c7"),
      nbMoves: 8
    },
    {
      goal: i18n.learn.useAllThePawns,
      fen: "8/8/8/8/8/P1PP3P/8/8 w - -",
      apples: "b5 c5 d4 e5 g4",
      nbMoves: 7
    },
    {
      goal: i18n.learn.aPawnOnTheSecondRank,
      fen: "8/8/8/8/8/8/4P3/8 w - -",
      apples: "d6",
      nbMoves: 3,
      shapes: [arrow("e2e4")],
      failure: whitePawnOnAnyOf("e3"),
      cssClass: "highlight-2nd-rank"
    },
    {
      goal: i18n.learn.grabAllTheStarsNoNeedToPromote,
      fen: "8/8/8/8/8/8/2PPPP2/8 w - -",
      apples: "c5 d5 e5 f5 d3 e4",
      nbMoves: 9
    }
  ].map(toLevel),
  complete: i18n.learn.pawnComplete
};
var pawn_default = stage12;

// ../learn/src/stage/protection.ts
var imgUrl9 = assetUrl + "images/learn/bolt-shield.svg";
var stage13 = {
  key: "protection",
  title: i18n.learn.protection,
  subtitle: i18n.learn.keepYourPiecesSafe,
  image: imgUrl9,
  intro: i18n.learn.protectionIntro,
  illustration: roundSvg(imgUrl9),
  levels: [
    {
      goal: i18n.learn.escape,
      fen: "8/8/8/4bb2/8/8/P2P4/R2K4 w - -",
      shapes: [arrow("e5a1", "red"), arrow("a1c1")]
    },
    {
      // escape
      goal: i18n.learn.escape,
      fen: "8/8/2q2N2/8/8/8/8/8 w - -"
    },
    {
      // protect
      goal: i18n.learn.noEscape,
      fen: "8/N2q4/8/8/8/8/6R1/8 w - -",
      scenario: [
        {
          move: "g2a2",
          shapes: [arrow("a2a7", "green")]
        }
      ]
    },
    {
      goal: i18n.learn.noEscape,
      fen: "8/8/1Bq5/8/2P5/8/8/8 w - -"
    },
    {
      goal: i18n.learn.noEscape,
      fen: "1r6/8/5b2/8/8/5N2/P2P4/R1B5 w - -",
      shapes: [arrow("f6a1", "red"), arrow("d2d4")]
    },
    {
      goal: i18n.learn.dontLetThemTakeAnyUndefendedPiece,
      fen: "8/1b6/8/8/8/3P2P1/5NRP/r7 w - -"
    },
    {
      goal: i18n.learn.dontLetThemTakeAnyUndefendedPiece,
      fen: "rr6/3q4/4n3/4P1B1/7P/P7/1B1N1PP1/R5K1 w - -"
    },
    {
      goal: i18n.learn.dontLetThemTakeAnyUndefendedPiece,
      fen: "8/3q4/8/1N3R2/8/2PB4/8/8 w - -"
    }
  ].map((l, i) => toLevel({ nbMoves: 1, ...l }, i)),
  complete: i18n.learn.protectionComplete
};
var protection_default = stage13;

// ../learn/src/stage/queen.ts
var stage14 = {
  key: "queen",
  title: i18n.learn.theQueen,
  subtitle: i18n.learn.queenCombinesRookAndBishop,
  image: assetUrl + "images/learn/pieces/Q.svg",
  intro: i18n.learn.queenIntro,
  illustration: pieceImg("queen"),
  levels: [
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/8/8/4Q3/8 w - -",
      apples: "e5 b8",
      nbMoves: 2,
      shapes: [arrow("e2e5"), arrow("e5b8")]
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/3Q4/8/8/8 w - -",
      apples: "a3 f2 f8 h3",
      nbMoves: 4
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/2Q5/8/8/8 w - -",
      apples: "a3 d6 f1 f8 g3 h6",
      nbMoves: 6
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/6Q1/8/8/8/8/8/8 w - -",
      apples: "a2 b5 d3 g1 g8 h2 h5",
      nbMoves: 7
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/8/8/8/8/8/8/4Q3 w - -",
      apples: "a6 d1 f2 f6 g6 g8 h1 h4",
      nbMoves: 9
    }
  ].map(toLevel),
  complete: i18n.learn.queenComplete
};
var queen_default = stage14;

// ../learn/src/stage/rook.ts
var stage15 = {
  key: "rook",
  title: i18n.learn.theRook,
  subtitle: i18n.learn.itMovesInStraightLines,
  image: assetUrl + "images/learn/pieces/R.svg",
  intro: i18n.learn.rookIntro,
  illustration: pieceImg("rook"),
  levels: [
    {
      goal: i18n.learn.rookGoal,
      fen: "8/8/8/8/8/8/4R3/8 w - -",
      apples: "e7",
      nbMoves: 1,
      shapes: [arrow("e2e7")]
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: "8/2R5/8/8/8/8/8/8 w - -",
      apples: "c5 g5",
      nbMoves: 2,
      shapes: [arrow("c7c5"), arrow("c5g5")]
    },
    {
      goal: i18n.learn.theFewerMoves,
      fen: "8/8/8/8/3R4/8/8/8 w - -",
      apples: "a4 g3 g4",
      nbMoves: 3
    },
    {
      goal: i18n.learn.theFewerMoves,
      fen: "7R/8/8/8/8/8/8/8 w - -",
      apples: "f8 g1 g7 g8 h7",
      nbMoves: 5
    },
    {
      goal: i18n.learn.useTwoRooks,
      fen: "8/1R6/8/8/3R4/8/8/8 w - -",
      apples: "a4 g3 g7 h4",
      nbMoves: 4
    },
    {
      goal: i18n.learn.useTwoRooks,
      fen: "8/8/8/8/8/5R2/8/R7 w - -",
      apples: "b7 d1 d5 f2 f7 g4 g7",
      nbMoves: 7
    }
  ].map(toLevel),
  complete: i18n.learn.rookComplete
};
var rook_default = stage15;

// ../learn/src/stage/setup.ts
var imgUrl10 = assetUrl + "images/learn/rally-the-troops.svg";
var stage16 = {
  key: "setup",
  title: i18n.learn.boardSetup,
  subtitle: i18n.learn.howTheGameStarts,
  image: imgUrl10,
  intro: i18n.learn.boardSetupIntro,
  illustration: roundSvg(imgUrl10),
  levels: [
    {
      // rook
      goal: i18n.learn.thisIsTheInitialPosition,
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - -",
      nbMoves: 1
    },
    {
      goal: i18n.learn.firstPlaceTheRooks,
      fen: "r6r/pppppppp/8/8/8/8/8/2RR4 w - -",
      apples: "a1 h1",
      nbMoves: 2,
      shapes: [arrow("c1a1"), arrow("d1h1")],
      success: and(pieceOn("R", "a1"), pieceOn("R", "h1"))
    },
    {
      goal: i18n.learn.thenPlaceTheKnights,
      fen: "rn4nr/pppppppp/8/8/8/8/2NN4/R6R w - -",
      apples: "b1 g1",
      nbMoves: 4,
      success: and(pieceOn("N", "b1"), pieceOn("N", "g1"))
    },
    {
      goal: i18n.learn.placeTheBishops,
      fen: "rnb2bnr/pppppppp/8/8/4BB2/8/8/RN4NR w - -",
      apples: "c1 f1",
      nbMoves: 4,
      success: and(pieceOn("B", "c1"), pieceOn("B", "f1"))
    },
    {
      goal: i18n.learn.placeTheQueen,
      fen: "rnbq1bnr/pppppppp/8/8/5Q2/8/8/RNB2BNR w - -",
      apples: "d1",
      nbMoves: 2,
      success: pieceOn("Q", "d1")
    },
    {
      goal: i18n.learn.placeTheKing,
      fen: "rnbqkbnr/pppppppp/8/8/5K2/8/8/RNBQ1BNR w - -",
      apples: "e1",
      nbMoves: 3,
      success: pieceOn("K", "e1")
    },
    {
      goal: i18n.learn.pawnsFormTheFrontLine,
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - -",
      nbMoves: 1,
      cssClass: "highlight-2nd-rank"
    }
  ].map(toLevel),
  complete: i18n.learn.boardSetupComplete,
  cssClass: "no-go-home"
};
var setup_default = stage16;

// ../learn/src/stage/stalemate.ts
var imgUrl11 = assetUrl + "images/learn/scales.svg";
var common5 = {
  goal: i18n.learn.stalemateGoal,
  detectCapture: false,
  nbMoves: 1,
  nextButton: true,
  showFailureFollowUp: true,
  success: scenarioComplete,
  failure: scenarioFailed
};
var stage17 = {
  key: "stalemate",
  title: i18n.learn.stalemate,
  subtitle: i18n.learn.theGameIsADraw,
  image: imgUrl11,
  intro: i18n.learn.stalemateIntro,
  illustration: roundSvg(imgUrl11),
  levels: [
    {
      fen: "k7/8/8/6B1/8/1R6/8/8 w - -",
      shapes: [arrow("g5e3")],
      scenario: [
        {
          move: "g5e3",
          shapes: [
            arrow("e3a7", "blue"),
            arrow("b3b7", "blue"),
            arrow("b3b8", "blue"),
            circle("a7", "blue"),
            circle("b7", "blue"),
            circle("b8", "blue")
          ]
        }
      ]
    },
    {
      fen: "8/7p/4N2k/8/8/3N4/8/1K6 w - -",
      scenario: [
        {
          move: "d3f4",
          shapes: [
            arrow("e6g7", "blue"),
            arrow("e6g5", "blue"),
            arrow("f4g6", "blue"),
            arrow("f4h5", "blue"),
            circle("g7", "blue"),
            circle("g5", "blue"),
            circle("g6", "blue"),
            circle("h5", "blue")
          ]
        }
      ]
    },
    {
      fen: "4k3/6p1/5p2/p4P2/PpB2N2/1K6/8/3R4 w - -",
      scenario: [
        {
          move: "f4g6",
          shapes: [
            arrow("c4f7", "blue"),
            arrow("d1d8", "blue"),
            arrow("g6e7", "blue"),
            arrow("g6f8", "blue")
          ]
        }
      ]
    },
    {
      fen: "8/6pk/6np/7K/8/3B4/8/1R6 w - -",
      scenario: [
        {
          move: "b1b8",
          shapes: [arrow("b8g8", "blue"), arrow("b8h8", "blue"), arrow("d3h7", "red"), arrow("g6e7", "red")]
        }
      ]
    },
    {
      fen: "7R/pk6/p1pP4/K7/3BB2p/7p/1r5P/8 w - -",
      scenario: [
        {
          move: "d4b2",
          shapes: [
            arrow("h8a8", "blue"),
            arrow("a5b6", "blue"),
            arrow("d6c7", "blue"),
            arrow("e4b7", "red"),
            arrow("c6c5", "red")
          ]
        }
      ]
    }
  ].map((l, i) => toLevel({ ...common5, ...l }, i)),
  complete: i18n.learn.stalemateComplete
};
var stalemate_default = stage17;

// ../learn/src/stage/value.ts
var imgUrl12 = assetUrl + "images/learn/sprint.svg";
var common6 = {
  nbMoves: 1,
  captures: 1,
  pointsForCapture: true,
  showPieceValues: true
};
var stage18 = {
  key: "value",
  title: i18n.learn.pieceValue,
  subtitle: i18n.learn.evaluatePieceStrength,
  image: imgUrl12,
  intro: i18n.learn.pieceValueIntro,
  illustration: roundSvg(imgUrl12),
  levels: [
    {
      // rook
      goal: i18n.learn.queenOverBishop,
      fen: "8/8/2qrbnp1/3P4/8/8/8/8 w - -",
      scenario: ["d5c6"],
      shapes: [arrow("d5c6")],
      success: scenarioComplete,
      failure: scenarioFailed,
      detectCapture: false
    },
    {
      goal: i18n.learn.pieceValueExchange,
      fen: "8/8/4b3/1p6/6r1/8/4Q3/8 w - -",
      scenario: ["e2e6"],
      success: scenarioComplete,
      failure: scenarioFailed,
      detectCapture: true
    },
    {
      goal: i18n.learn.pieceValueLegal,
      fen: "5b2/8/6N1/2q5/3Kn3/2rp4/3B4/8 w - -",
      scenario: ["d4e4"],
      offerIllegalMove: true,
      success: scenarioComplete,
      failure: scenarioFailed
    },
    {
      goal: i18n.learn.takeThePieceWithTheHighestValue,
      fen: "1k4q1/pp6/8/3B4/2P5/1P1p2P1/P3Kr1P/3n4 w - -",
      scenario: ["e2d1"],
      offerIllegalMove: true,
      success: scenarioComplete,
      failure: scenarioFailed,
      detectCapture: false
    },
    {
      goal: i18n.learn.takeThePieceWithTheHighestValue,
      fen: "7k/3bqp1p/7r/5N2/6K1/6n1/PPP5/R1B5 w - -",
      scenario: ["c1h6"],
      offerIllegalMove: true,
      success: scenarioComplete,
      failure: scenarioFailed
    }
  ].map((l, i) => toLevel({ ...common6, ...l }, i)),
  complete: i18n.learn.pieceValueComplete
};
var value_default = stage18;

// ../learn/src/stage/list.ts
var rawCategs = [
  {
    key: "chess-pieces",
    name: i18n.learn.chessPieces,
    stages: [rook_default, bishop_default, queen_default, king_default, knight_default, pawn_default]
  },
  {
    key: "fundamentals",
    name: i18n.learn.fundamentals,
    stages: [capture_default, protection_default, combat_default, check1_default, outOfCheck_default, checkmate1_default]
  },
  {
    key: "intermediate",
    name: i18n.learn.intermediate,
    stages: [setup_default, castling_default, enpassant_default, stalemate_default]
  },
  {
    key: "advanced",
    name: i18n.learn.advanced,
    stages: [
      value_default,
      // draw,
      // fork,
      check2_default
    ]
  }
];
var stageId = 1;
var categs = rawCategs.map((c) => ({
  ...c,
  stages: c.stages.map((s) => ({ ...s, id: stageId++ }))
}));
var stages = categs.flatMap((c) => c.stages);
var stagesByKey = Object.fromEntries(stages.map((s) => [s.key, s]));
var stagesById = Object.fromEntries(stages.map((s) => [s.id, s]));
var list = stages;
var byId = stagesById;
var byKey = stagesByKey;
function stageIdToCategId(stageId2) {
  const stage19 = stagesById[stageId2];
  const maybeFound = categs.findIndex((c) => c.stages.some((s) => s.key === stage19.key));
  return maybeFound !== -1 ? maybeFound : void 0;
}

export {
  BASE_LEARN_PATH,
  hashNavigate,
  hashHref,
  extractHashParameters,
  assetUrl,
  isRole,
  arrow,
  readKeys,
  withLinebreaks,
  decomposeUci,
  categs,
  list,
  byId,
  byKey,
  stageIdToCategId
};
//# sourceMappingURL=lib.SZFR64QW.js.map
