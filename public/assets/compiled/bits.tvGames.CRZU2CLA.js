import {
  api
} from "./lib.XRWDRZ3C.js";
import "./lib.E4HS7KBP.js";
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
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import {
  json
} from "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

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
//# sourceMappingURL=bits.tvGames.CRZU2CLA.js.map
