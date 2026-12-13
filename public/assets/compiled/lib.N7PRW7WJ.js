// ../lib/src/nvui/helpText.ts
function extractText(node) {
  if (node === null || node === void 0) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node))
    return node.map(extractText).join(" ").replace(/\s{2,}/g, " ").trim();
  const vnode = node;
  if (vnode.text !== void 0) return vnode.text;
  if (vnode.children) return extractText(vnode.children);
  return "";
}
function buildInputHelpString(inputCommands) {
  const cmds = inputCommands.map((c) => {
    const help = typeof c.help === "string" ? c.help : extractText(c.help);
    return `${c.cmd}: ${help}`;
  });
  return [cmds].join(". ");
}
function buildBoardHelpString(nodes) {
  const raw = nodes.map(extractText).join(" ");
  return raw.replace(/\s{2,}/g, " ").trim();
}

export {
  buildInputHelpString,
  buildBoardHelpString
};
//# sourceMappingURL=lib.N7PRW7WJ.js.map
