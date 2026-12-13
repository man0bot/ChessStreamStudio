import {
  analysisGlyphs,
  endgameGlyphs,
  glyphToSvg
} from "./lib.ZPXMW3V2.js";
import {
  fenColor
} from "./lib.KANV2NZ4.js";
import {
  parseFen
} from "./lib.UPO4VT6E.js";
import {
  makeSquare,
  opposite,
  parseUci,
  squareRank
} from "./lib.PM233RJM.js";

// ../lib/src/game/glyphs.ts
var maxGlyphs = 4;
function annotationShapes(node, existingShapes = []) {
  const { uci, glyphs, san } = node;
  if (uci && san && glyphs) {
    return glyphs.slice(0, maxGlyphs).map((glyph, idx) => {
      const move = parseUci(uci);
      const destSquare = san.startsWith("O-O") ? squareRank(move.to) === 0 ? san.startsWith("O-O-O") ? "c1" : "g1" : san.startsWith("O-O-O") ? "c8" : "g8" : makeSquare(move.to);
      const symbol = glyph.symbol;
      const stackedNumber = idx + existingShapes.filter((shape) => shape.orig === destSquare && shape.customSvg).length;
      const prerendered = glyphToSvg2[symbol] ? glyphToSvg2[symbol](stackedNumber) : void 0;
      return {
        orig: destSquare,
        brush: prerendered ? "" : void 0,
        customSvg: prerendered ? { html: prerendered } : void 0,
        label: prerendered ? void 0 : { text: symbol, fill: "purple" }
        // keep some purple just to keep feedback forum on their toes
      };
    }).reverse();
  } else return [];
}
var glyphToSvg2 = glyphToSvg(maxGlyphs);
var analysisGlyphs2 = analysisGlyphs(maxGlyphs);
var endgameGlyphs2 = endgameGlyphs(maxGlyphs);

// ../lib/src/game/endgame.ts
var endgameResult = (node, gameWinner, gameStatus) => {
  var _a, _b, _c;
  const outcome = node.outcome();
  const isTerminal = node.dests().size === 0 && ((_b = (_a = node.drops()) == null ? void 0 : _a.length) != null ? _b : 0) === 0;
  const isMate = isTerminal && node.check();
  const isStalemate = isTerminal && !node.check() && outcome && !outcome.winner;
  return {
    winner: isMate ? opposite(fenColor(node.fen)) : isStalemate ? void 0 : (_c = outcome == null ? void 0 : outcome.winner) != null ? _c : gameWinner,
    status: isMate ? "mate" : isStalemate ? "stalemate" : gameStatus
  };
};
function endgameShapesForNode(node, gameWinner, gameStatus) {
  const result = endgameResult(node, gameWinner, gameStatus);
  return endgameShapes(node.fen, result.winner, result.status);
}
var glyphRoles = ["king", "queen", "rook", "bishop", "knight", "pawn"];
function findGlyphSquare(fen, color) {
  const square = parseFen(fen).unwrap(
    (setup) => glyphRoles.map((role) => setup.board.pieces(color, role).first()).find((sq) => sq !== void 0),
    (_) => void 0
  );
  return square === void 0 ? void 0 : makeSquare(square);
}
var loserGlyph = (status) => status === "mate" ? "mate" : status === "resign" ? "resign" : status === "timeout" ? "abandoned" : status === "outoftime" ? "outoftime" : "unknown";
var drawGlyph = (status) => status === "stalemate" ? "stalemate" : status === "draw" || status === "insufficientMaterialClaim" || status === "outoftime" || status === "timeout" ? "draw" : void 0;
function endgameShapes(fen, winner, status) {
  if (status === "aborted" || status === "noStart") return [];
  const shapes = [];
  const add = (color, glyph) => {
    const square = findGlyphSquare(fen, color);
    if (square)
      shapes.push({
        orig: square,
        brush: "",
        customSvg: { html: endgameGlyphs2[glyph](0), center: "orig" }
      });
  };
  if (winner) {
    add(opposite(winner), loserGlyph(status));
  } else {
    const glyph = drawGlyph(status);
    if (glyph) {
      add("white", glyph);
      add("black", glyph);
    }
  }
  return shapes;
}

export {
  annotationShapes,
  analysisGlyphs2 as analysisGlyphs,
  endgameShapesForNode,
  endgameShapes
};
//# sourceMappingURL=lib.KA2G7BEY.js.map
