import {
  getSanitizedMarkdown,
  makeToastEditor
} from "./lib.QT4HCOEJ.js";
import "./lib.DPOSPAIF.js";
import {
  require_tagify_min
} from "./lib.UYBDTOXY.js";
import {
  wireCropDialog
} from "./lib.YHPJEXI6.js";
import "./lib.IWRKTI42.js";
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
import {
  throttle
} from "./lib.6LS3Y7DQ.js";
import "./lib.Z3JHBA64.js";
import {
  __toESM
} from "./lib.S6S5F2WR.js";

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
//# sourceMappingURL=bits.ublogForm.4EAKTZCJ.js.map
