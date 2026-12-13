import {
  initMiniBoardWith
} from "./lib.E4HS7KBP.js";
import "./lib.KANV2NZ4.js";
import "./lib.GZVDAATE.js";
import "./lib.Q7DMLQ7W.js";
import "./lib.LMN5H67R.js";
import "./lib.GO62SDWS.js";
import "./lib.C7DKFT42.js";
import "./lib.CST3K5S2.js";
import "./lib.UPO4VT6E.js";
import "./lib.PM233RJM.js";
import "./lib.23HTWUBN.js";
import "./lib.O4CG7CWH.js";
import "./lib.4H42KJPA.js";
import "./lib.LMQRBGYL.js";
import "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../puzzle/src/puzzle.opening.ts
site.load.then(() => {
  const rootEl = document.querySelector(".puzzle-openings");
  if (rootEl && !("ontouchstart" in window)) loadBoardTips(rootEl);
});
function loadBoardTips(rootEl) {
  rootEl.addEventListener("mouseover", (e) => {
    var _a;
    const el = e.target;
    if (el.classList.contains("blpt")) makeBoardTip(el, e);
    else {
      const parent = el.parentNode;
      if ((_a = parent == null ? void 0 : parent.classList) == null ? void 0 : _a.contains("blpt")) makeBoardTip(parent, e);
    }
  });
}
var makeBoardTip = (el, e) => {
  $(el).removeClass("blpt").powerTip({
    popupId: "miniBoard",
    async render(el2) {
      const tipEl = document.getElementById("miniBoard");
      tipEl.innerHTML = `<div class="mini-board mini-board--init cg-wrap standard is2d"/>`;
      initMiniBoardWith(tipEl.querySelector(".cg-wrap"), {
        fen: el2.dataset["fen"],
        orientation: "white"
      });
    }
  });
  $.powerTip.show(el, e);
};
//# sourceMappingURL=puzzle.opening.UWX63GOA.js.map
