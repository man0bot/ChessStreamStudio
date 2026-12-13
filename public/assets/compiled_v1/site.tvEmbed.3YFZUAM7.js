import {
  embedChessground
} from "./lib.IFPWXQ6B.js";
import {
  initMiniGame,
  updateMiniGame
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

// ../site/src/site.tvEmbed.ts
function resize() {
  const el = document.querySelector("#featured-game");
  if (el.offsetHeight > window.innerHeight)
    el.style.maxWidth = window.innerHeight - el.querySelector(".mini-game__player").offsetHeight * 2 + "px";
}
window.onload = async () => {
  const makeChessground = (await embedChessground()).Chessground;
  const findGame = () => document.getElementsByClassName("mini-game").item(0);
  const setup = () => initMiniGame(findGame(), makeChessground);
  setup();
  if (window.EventSource)
    new EventSource(document.body.getAttribute("data-stream-url")).addEventListener(
      "message",
      (e) => {
        const msg = JSON.parse(e.data);
        if (msg.t === "featured") {
          document.getElementById("featured-game").innerHTML = msg.d.html;
          setup();
        } else if (msg.t === "fen") {
          updateMiniGame(findGame(), msg.d);
        }
      },
      false
    );
  resize();
  window.addEventListener("resize", resize);
};
//# sourceMappingURL=site.tvEmbed.3YFZUAM7.js.map
