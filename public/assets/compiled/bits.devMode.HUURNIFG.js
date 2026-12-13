import {
  initMiniBoard
} from "./lib.IWRKTI42.js";
import "./lib.CPH2EJ6I.js";
import "./lib.RQR4T6EV.js";
import "./lib.GE2Z5A3D.js";
import "./lib.FHCQZREZ.js";
import "./lib.IHTEXBHJ.js";
import "./lib.23HTWUBN.js";
import "./lib.Q3PS7QP5.js";
import "./lib.YEBTRFZ3.js";
import "./lib.5KEAUDXT.js";
import "./lib.EIIKAAPN.js";
import {
  frag
} from "./lib.6LS3Y7DQ.js";
import "./lib.Z3JHBA64.js";
import "./lib.S6S5F2WR.js";

// ../bits/src/bits.devMode.ts
function initModule() {
  var _a;
  if (!document.querySelector("main.lobby") || document.querySelector("#fake-tv, .lobby__tv .mini-game"))
    return;
  const ds = document.body.dataset;
  const tv = frag(`<a href="/tv" class="mini-game mini-game-abcd1234 standard is2d"><span class="mini-game__player"><span class="mini-game__user"><span class="utitle" title="Candidate Master">CM</span> &nbsp;Tester1 <img class="uflair" src="${ds.assetUrl}/assets/______5/flair/img/activity.lichess-horsey.webp"><span class="rating">2649</span></span><span class="mini-game__clock mini-game__clock--black clock--run" data-time="60">0:26</span></span><span id="fake-tv" data-state="3R1r1k/pp4p1/2n1Q1bp/1Bp5/PqN4P/2b2NP1/1P4P1/2K4R,black,d1d8"></span><span class="mini-game__player"><span class="mini-game__user"><span class="utitle" title="FIDE Master">FM</span> &nbsp;tester2 <img class="uflair" src="${ds.assetUrl}/assets/______5/flair/img/activity.lichess-berserk.webp"><span class="rating">2760</span></span><span class="mini-game__clock mini-game__clock--white" data-time="60">0:19</span></span></a>`);
  initMiniBoard(tv.querySelector("#fake-tv"));
  (_a = document.querySelector(".lobby__tv")) == null ? void 0 : _a.append(tv);
}
export {
  initModule
};
//# sourceMappingURL=bits.devMode.HUURNIFG.js.map
