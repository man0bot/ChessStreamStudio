import {
  embedChessground
} from "./lib.RB7NZCJU.js";
import {
  uciToMove
} from "./lib.GE2Z5A3D.js";
import "./lib.FHCQZREZ.js";
import "./lib.IHTEXBHJ.js";
import "./lib.EIIKAAPN.js";
import "./lib.6LS3Y7DQ.js";
import "./lib.Z3JHBA64.js";
import "./lib.S6S5F2WR.js";

// ../site/src/site.puzzleEmbed.ts
window.onload = async () => {
  var _a, _b;
  const el = document.querySelector("#daily-puzzle");
  const board = el == null ? void 0 : el.querySelector(".mini-board");
  if (!el || !board) return;
  const [fen, orientation, lm] = (_b = (_a = board.getAttribute("data-state")) == null ? void 0 : _a.split(",")) != null ? _b : [];
  (await embedChessground()).Chessground(board.firstChild, {
    coordinates: false,
    drawable: { enabled: false, visible: false },
    viewOnly: true,
    fen,
    lastMove: uciToMove(lm),
    orientation
  });
  const resize = () => {
    var _a2, _b2;
    const windowHeight = window.innerHeight;
    if (el.offsetHeight > windowHeight) {
      const textHeightOffset = (_b2 = (_a2 = el.querySelector("span.text")) == null ? void 0 : _a2.offsetHeight) != null ? _b2 : 0;
      el.style.maxWidth = windowHeight - textHeightOffset + "px";
    }
  };
  resize();
  window.addEventListener("resize", resize);
};
//# sourceMappingURL=site.puzzleEmbed.M5WFRBA5.js.map
