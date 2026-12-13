import {
  initMiniBoard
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
import {
  frag
} from "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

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
//# sourceMappingURL=bits.devMode.7VOLSRU5.js.map
