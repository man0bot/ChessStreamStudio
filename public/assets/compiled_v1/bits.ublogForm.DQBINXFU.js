import {
  wireCropDialog
} from "./lib.WBMG6AJL.js";
import {
  getSanitizedMarkdown,
  makeToastEditor
} from "./lib.JMLPHEST.js";
import "./lib.PSUOHMB3.js";
import {
  require_tagify_min
} from "./lib.CHOKQWUY.js";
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
import {
  throttle
} from "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import {
  __toESM
} from "./lib.KO2KTNGK.js";

// ../bits/src/bits.ublogForm.ts
var import_tagify = __toESM(require_tagify_min(), 1);
site.load.then(() => {
  $(".markdown-toastui").each(function() {
    const markdownForm = this.querySelector(".markdown-content-textarea");
    const editor = makeToastEditor(this, markdownForm.value);
    editor.on(
      "change",
      throttle(500, () => markdownForm.value = getSanitizedMarkdown(editor))
    );
  });
  $("#form3-topics").each(function() {
    setupTopics(this);
  });
  $(".flash").addClass("fade");
  wireCropDialog({
    aspectRatio: 8 / 5,
    post: { url: $(".ublog-image-edit").attr("data-post-url"), field: "image" },
    max: { pixels: 1600 },
    selectClicks: $(".select-image, .drop-target"),
    selectDrags: $(".drop-target"),
    onCropped: (blob) => {
      if (!blob) return;
      const img = document.querySelector("img.ublog-post-image");
      const url = URL.createObjectURL(blob);
      img.src = url;
      img.onload = img.onerror = () => URL.revokeObjectURL(url);
    }
  });
});
var setupTopics = (el) => {
  var _a;
  return new import_tagify.default(el, {
    whitelist: (_a = el.dataset["rel"]) == null ? void 0 : _a.split(","),
    enforceWhitelist: true,
    // userInput: false,
    maxTags: 5,
    dropdown: { enabled: 0, maxItems: 20, highlightFirst: true, closeOnSelect: false },
    originalInputValueFormat: (tags) => tags.map((t) => t.value).join(",")
  });
};
//# sourceMappingURL=bits.ublogForm.DQBINXFU.js.map
