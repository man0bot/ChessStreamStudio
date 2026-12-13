import {
  chessgroundDests,
  lichessRules,
  scalachessCharPair,
  setupPosition
} from "./lib.CST3K5S2.js";
import {
  parseFen
} from "./lib.UPO4VT6E.js";
import {
  makeSquare,
  parseUci
} from "./lib.PM233RJM.js";
import {
  memoize
} from "./lib.24ZFMY6U.js";

// ../lib/src/tree/node.ts
var completeNode = (variant) => (from) => {
  const node = from;
  node.id || (node.id = node.uci ? scalachessCharPair(parseUci(node.uci)) : "");
  node.children || (node.children = []);
  node.pos || (node.pos = memoize(
    () => parseFen(node.fen).chain((setup) => setupPosition(lichessRules(variant), setup))
  ));
  node.dests = memoize(() => computeDests(node.pos(), variant === "chess960"));
  node.drops = memoize(() => computeDrops(variant, node.pos()));
  node.check = memoize(() => computeCheck(node.pos()));
  node.outcome || (node.outcome = memoize(() => computeOutcome(node.pos())));
  node.children.forEach(completeNode(variant));
  return node;
};
var computeDests = (position, chess960) => withPosition(position, /* @__PURE__ */ new Map(), (p) => chessgroundDests(p, { chess960 }));
var computeDrops = (variant, position) => variant === "crazyhouse" ? withPosition(position, void 0, (p) => Array.from(p.dropDests(), makeSquare)) : [];
var computeCheck = (position) => withPosition(position, false, (p) => p.isCheck());
var computeOutcome = (position) => withPosition(position, void 0, (p) => p.outcome());
var withPosition = (position, defaultValue, f) => position.unwrap(f, (err) => {
  console.error(err);
  return defaultValue;
});

export {
  completeNode
};
//# sourceMappingURL=lib.BVPBVWDR.js.map
