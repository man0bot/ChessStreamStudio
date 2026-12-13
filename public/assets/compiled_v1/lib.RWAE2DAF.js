import {
  fixCrazySan
} from "./lib.KANV2NZ4.js";

// ../lib/src/game/nodePGN.ts
var plyPrefix = (node) => `${Math.floor((node.ply + 1) / 2)}${node.ply % 2 === 1 ? ". " : "... "}`;
function renderNodesTxt(node, forcePly, includeVariations = true, includeAnnotations = false) {
  const first = node.children[0];
  if (!first || !includeVariations && first.forceVariation) return "";
  let s = "";
  if (forcePly || first.ply % 2 === 1) s += plyPrefix(first);
  s += fixCrazySan(first.san);
  if (includeAnnotations) s += renderAnnotations(first);
  if (includeVariations) {
    for (let i = 1; i < node.children.length; i++) {
      const child = node.children[i];
      s += ` (${plyPrefix(child)}${fixCrazySan(child.san)}`;
      if (includeAnnotations) s += renderAnnotations(child);
      const variation = renderNodesTxt(child, false, includeVariations, includeAnnotations);
      if (variation) s += " " + variation;
      s += ")";
    }
  }
  const mainline = renderNodesTxt(first, s.endsWith(")"), includeVariations, includeAnnotations);
  if (mainline) s += " " + mainline;
  return s;
}
function renderAnnotations(node) {
  var _a, _b, _c, _d, _e;
  const glyphs = (_b = (_a = node.glyphs) == null ? void 0 : _a.map((glyph) => glyph.symbol).join(" ")) != null ? _b : "";
  const comments = (_d = (_c = node.comments) == null ? void 0 : _c.map((comment) => comment.text.replace(/[{}]/g, "")).filter(Boolean)) != null ? _d : [];
  const evaluation = (_e = node.eval) != null ? _e : node.ceval;
  if ((evaluation == null ? void 0 : evaluation.mate) !== void 0) comments.push(`[%eval #${evaluation.mate}]`);
  else if ((evaluation == null ? void 0 : evaluation.cp) !== void 0) comments.push(`[%eval ${evaluation.cp / 100}]`);
  if (node.clock !== void 0) {
    const seconds = Math.floor(node.clock / 100);
    comments.push(
      `[%clk ${Math.floor(seconds / 3600)}:${String(Math.floor(seconds % 3600 / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}]`
    );
  }
  return glyphs + (comments.length ? ` { ${comments.join(" ")} }` : "");
}

export {
  plyPrefix,
  renderNodesTxt
};
//# sourceMappingURL=lib.RWAE2DAF.js.map
