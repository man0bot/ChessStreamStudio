import {
  api
} from "./lib.I5BPASGJ.js";
import "./lib.IWRKTI42.js";
import "./lib.CPH2EJ6I.js";
import "./lib.RQR4T6EV.js";
import "./lib.GE2Z5A3D.js";
import "./lib.FHCQZREZ.js";
import "./lib.IHTEXBHJ.js";
import "./lib.23HTWUBN.js";
import "./lib.Q3PS7QP5.js";
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import "./lib.5KEAUDXT.js";
import {
  json
} from "./lib.EIIKAAPN.js";
import "./lib.6LS3Y7DQ.js";
import "./lib.Z3JHBA64.js";
import "./lib.S6S5F2WR.js";

// ../bits/src/bits.tvGames.ts
var getId = (el) => {
  var _a;
  return (_a = el.getAttribute("href")) == null ? void 0 : _a.substring(1, 9);
};
var isRequestPending = false;
var finishedIdQueue = [];
var requestReplacementGame = () => {
  if (isRequestPending) return;
  const oldId = finishedIdQueue.shift();
  if (!oldId) return;
  isRequestPending = true;
  requestAnimationFrame(() => {
    const main = $("main.tv-games");
    const url = new URL(main.data("rel").replace("gameId", oldId));
    main.find(".mini-game").each((_i, el) => url.searchParams.append("exclude", getId(el)));
    json(url.toString()).then((data) => {
      main.find(`.mini-game[href^="/${oldId}"]`).replaceWith(data.html);
      if (data.html.includes("mini-game__result")) api.overrides.tvGamesOnFinish(data.id);
      pubsub.emit("content-loaded");
    }).then(retryRequest, retryRequest);
  });
};
var retryRequest = () => {
  isRequestPending = false;
  requestReplacementGame();
};
api.overrides.tvGamesOnFinish = (id) => setTimeout(() => {
  finishedIdQueue.push(id);
  requestReplacementGame();
}, 7e3);
site.load.then(() => {
  pubsub.on("socket.in.finish", ({ id }) => api.overrides.tvGamesOnFinish(id));
  $("main.tv-games").find(".mini-game").each((_i, el) => {
    if ($(el).find(".mini-game__result").length > 0) api.overrides.tvGamesOnFinish(getId(el));
  });
});
//# sourceMappingURL=bits.tvGames.EBZGQIY3.js.map
