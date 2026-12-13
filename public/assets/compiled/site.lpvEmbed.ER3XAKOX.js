import {
  start
} from "./lib.F575WBOB.js";
import "./lib.RQR4T6EV.js";
import "./lib.GE2Z5A3D.js";
import "./lib.FHCQZREZ.js";
import "./lib.IHTEXBHJ.js";
import "./lib.Z3JHBA64.js";
import "./lib.S6S5F2WR.js";

// ../site/src/site.lpvEmbed.ts
function initModule(opts) {
  var _a;
  const elem = document.body.firstChild.firstChild;
  const lpv = start(elem, {
    initialPly: parseInt(location.hash.slice(1)) || void 0,
    ...opts.gamebook ? {
      showPlayers: false,
      showMoves: false,
      showClocks: false,
      showControls: false,
      scrollToMove: false,
      drawArrows: false,
      classes: "lpv--gamebook"
    } : {
      showMoves: "auto"
    },
    ...opts,
    pgn: elem.innerHTML,
    translate: (key) => {
      var _a2;
      return (_a2 = opts.i18n) == null ? void 0 : _a2[key];
    }
  });
  if (opts.gamebook) {
    const text = lpv.game.initial.comments[0] || "Start";
    (_a = lpv.div) == null ? void 0 : _a.insertAdjacentHTML(
      "beforeend",
      `<a href="${opts.gamebook.url}" target="_blank" class="button button-no-upper lpv__gamebook">${text}</a>`
    );
  }
}
export {
  initModule
};
//# sourceMappingURL=site.lpvEmbed.ER3XAKOX.js.map
