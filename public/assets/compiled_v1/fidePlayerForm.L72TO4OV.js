import {
  wireCropDialog
} from "./lib.WBMG6AJL.js";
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
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../fide/src/fidePlayerForm.ts
function initModule() {
  $(".fide-player__photo-edit").each(function() {
    const form = this;
    wireCropDialog({
      aspectRatio: 1,
      post: { url: $(form).data("post-url"), field: "photo" },
      selectClicks: $(".select-image")
    });
  });
}
export {
  initModule
};
//# sourceMappingURL=fidePlayerForm.L72TO4OV.js.map
