import {
  createSelectSearch
} from "./lib.YZSNSZUQ.js";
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

// ../bits/src/bits.relayForm.ts
site.load.then(() => {
  if ($("#form3-markdown").length) {
    $("#form3-info_timeZone").each(function() {
      const newForm = $('.form3[action="/broadcast/new"]');
      if (newForm.length && !newForm.find(".is-invalid").length)
        this.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
      createSelectSearch(this);
    });
    $('select[id^="form3-tiebreaks_"]').each(function() {
      createSelectSearch(this);
    });
    wireCropDialog({
      aspectRatio: 2 / 1,
      post: { url: $(".relay-image-edit").attr("data-post-url"), field: "image" },
      selectClicks: $(".select-image, .drop-target"),
      selectDrags: $(".drop-target")
    });
  } else {
    const $source = $("#form3-syncSource");
    const showSource = () => $(".relay-form__sync").each(function() {
      this.classList.toggle("none", !this.classList.contains(`relay-form__sync-${$source.val()}`));
    });
    $source.on("change", showSource);
    showSource();
    const $label = $(`label[for="form3-delay"]`);
    const $delay = $("#form3-delay");
    const convertDelay = () => {
      const seconds = parseInt($delay.val(), 10);
      if (isNaN(seconds) || seconds <= 0) {
        $label.find("span").remove();
        return;
      }
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      const delayText = ` (${minutes}m${remainingSeconds}s)`;
      const $span = $label.find("span");
      if ($span.length === 0) {
        $label.append($("<span>").text(delayText));
      } else {
        $span.text(delayText);
      }
    };
    $delay.on("input", convertDelay);
    convertDelay();
  }
});
//# sourceMappingURL=bits.relayForm.Z3N5OPIN.js.map
