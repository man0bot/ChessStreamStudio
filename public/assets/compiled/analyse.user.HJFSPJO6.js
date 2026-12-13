import {
  start_default
} from "./lib.D4DH4WSE.js";
import "./lib.KL47QVJO.js";
import "./lib.LYGTAUG6.js";
import "./lib.TOYZWQTJ.js";
import "./lib.3MMU3F24.js";
import "./lib.CARBOP2Y.js";
import "./lib.CZV25NMR.js";
import "./lib.KIQ2UL35.js";
import "./lib.KA2G7BEY.js";
import "./lib.UM33QBHV.js";
import "./lib.XRWDRZ3C.js";
import "./lib.ZPXMW3V2.js";
import {
  patch
} from "./lib.LB57G3R6.js";
import "./lib.2RF2FZ2T.js";
import "./lib.CHQN6WF7.js";
import "./lib.RWAE2DAF.js";
import "./lib.H5IPHUTA.js";
import "./lib.K4QJWY4Q.js";
import "./lib.TTKFTGKI.js";
import "./lib.BVPBVWDR.js";
import "./lib.MYVAJNOC.js";
import "./lib.K56376XN.js";
import "./lib.LVU7DKAD.js";
import "./lib.TSMVECCD.js";
import "./lib.LDYEPMQF.js";
import "./lib.UC3BNX5J.js";
import "./lib.JSVCG4F3.js";
import "./lib.G7U4PX3U.js";
import "./lib.MM37GDZB.js";
import "./lib.EJQKEWZT.js";
import "./lib.NSCF772L.js";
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
import {
  wsConnect
} from "./lib.O4CG7CWH.js";
import "./lib.4H42KJPA.js";
import "./lib.LMQRBGYL.js";
import "./lib.3VFZRSDR.js";
import "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../analyse/src/boot.ts
function boot_default(start2) {
  return function(cfg) {
    var _a;
    const socketUrl = `/watch/${cfg.data.game.id}/${cfg.data.player.color}/v6`;
    cfg.$side = $(".analyse__side").clone();
    cfg.$underboard = $(".analyse__underboard").clone();
    cfg.socketSend = wsConnect(socketUrl, cfg.data.player.version, {
      params: {
        userTv: (_a = cfg.data.userTv) == null ? void 0 : _a.id
      },
      receive(t, d) {
        analyse.socketReceive(t, d);
      }
    }).send;
    const analyse = start2(cfg);
  };
}

// ../analyse/src/analyse.user.ts
var start = start_default(patch);
var boot = boot_default(start);
async function initModule({ mode, cfg }) {
  await site.asset.loadPieces;
  if (mode === "replay") boot(cfg);
  else userAnalysis(cfg);
}
function userAnalysis(cfg) {
  cfg.$side = $(".analyse__side").clone();
  cfg.socketSend = wsConnect(cfg.socketUrl || "/analysis/socket/v5", cfg.socketVersion, {
    receive: (t, d) => analyse.socketReceive(t, d)
  }).send;
  const analyse = start(cfg);
}
export {
  initModule,
  patch
};
//# sourceMappingURL=analyse.user.HJFSPJO6.js.map
