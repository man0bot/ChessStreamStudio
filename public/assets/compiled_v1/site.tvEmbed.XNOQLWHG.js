import {
  embedChessground
} from "./lib.RB7NZCJU.js";
import {
  initMiniGame,
  updateMiniGame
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
import "./lib.6LS3Y7DQ.js";
import "./lib.Z3JHBA64.js";
import "./lib.S6S5F2WR.js";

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
//# sourceMappingURL=site.tvEmbed.XNOQLWHG.js.map
