import {
  DevAssets,
  DevBotCtrl,
  GameCtrl,
  LocalDb,
  env,
  makeEnv,
  renderGameView,
  showSetupDialog
} from "./lib.4CO7HXRC.js";
import "./lib.FRMJ2RIS.js";
import "./lib.MAMCKG3Y.js";
import "./lib.LDYEPMQF.js";
import "./lib.UC3BNX5J.js";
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
import "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import {
  attributesModule,
  classModule,
  init
} from "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../botDev/src/botDev.user.ts
var patch = init([classModule, attributesModule]);
async function initModule(opts) {
  var _a, _b, _c;
  makeEnv({
    redraw: () => {
    },
    bot: new DevBotCtrl(),
    db: new LocalDb(),
    game: new GameCtrl(opts),
    assets: new DevAssets(void 0)
  });
  await Promise.all([env.db.init(), env.bot.init()]);
  const setup = hashOpts();
  env.game.load({
    ...JSON.parse((_a = localStorage.getItem("botdev.user")) != null ? _a : "{}"),
    ...setup.id || !Object.keys(setup).length ? await env.db.get(setup.id) : setup
  });
  const el = (_b = document.querySelector("main")) != null ? _b : document.createElement("main");
  (_c = document.getElementById("main-wrap")) == null ? void 0 : _c.appendChild(el);
  let vnode = patch(el, renderGameView());
  env.round = await site.asset.loadEsm("round", { init: env.game.proxy.roundOpts });
  redraw();
  if ("go" in setup || "id" in setup) return;
  showSetupDialog(JSON.parse(localStorage.getItem("botdev.user") || "{}"));
  function redraw() {
    vnode = patch(vnode, renderGameView());
    env.round.redraw();
  }
}
function hashOpts() {
  const params = location.hash.slice(1).split("&").map((p) => decodeURIComponent(p).split("=")).filter((p) => p.length === 2);
  const opts = Object.fromEntries(params);
  if ("initial" in opts) opts.initial = Number(opts.initial);
  if ("increment" in opts) opts.increment = Number(opts.increment);
  return opts;
}
export {
  initModule as default
};
//# sourceMappingURL=botDev.user.S6UIXOWP.js.map
