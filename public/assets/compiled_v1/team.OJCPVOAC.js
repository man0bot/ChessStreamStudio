import {
  standaloneChat
} from "./lib.7NYKGOYN.js";
import {
  flairPickerLoader
} from "./lib.QZHPB66Z.js";
import "./lib.3MMU3F24.js";
import "./lib.CHQN6WF7.js";
import "./lib.EJQKEWZT.js";
import {
  prompt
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
import {
  wsConnect
} from "./lib.O4CG7CWH.js";
import "./lib.4H42KJPA.js";
import "./lib.LMQRBGYL.js";
import "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../team/src/team.ts
function initModule(opts) {
  wsConnect("/team/" + opts.id, opts.socketVersion);
  if (opts.chat) standaloneChat(opts.chat);
}
$("button.explain").on("click", async (e) => {
  var _a;
  if (!e.isTrusted) return;
  e.preventDefault();
  const why = (_a = await prompt("Please explain the reason for this action")) == null ? void 0 : _a.trim();
  if (why && why.length > 3) {
    $(e.target).parents("form").find('input[name="explain"]').val(why);
    e.target.click();
  }
});
$(".emoji-details").each(async function() {
  await flairPickerLoader(this);
});
export {
  initModule
};
//# sourceMappingURL=team.OJCPVOAC.js.map
