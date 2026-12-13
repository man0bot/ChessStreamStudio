import {
  getSanitizedMarkdown,
  makeToastEditor
} from "./lib.JMLPHEST.js";
import "./lib.PSUOHMB3.js";
import {
  sortTable
} from "./lib.NSCF772L.js";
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
import "./lib.KO2KTNGK.js";

// ../bits/src/bits.cms.ts
site.load.then(() => {
  $(".markdown-toastui").each(function() {
    const markdownForm = $("#form3-markdown");
    const editor = makeToastEditor(this, markdownForm.val(), "60vh");
    editor.on(
      "change",
      throttle(500, () => markdownForm.val(getSanitizedMarkdown(editor)))
    );
  });
  $(".flash").addClass("fade");
  $("table.cms__pages").each(function() {
    sortTable(this, { descending: true });
  });
  $(".cms__pages__search").on("input", function() {
    const query = this.value.toLowerCase().trim();
    $(".cms__pages").toggleClass("searching", !!query).find("tbody tr").each(function() {
      const match = $(this).find(".title").text().toLowerCase().includes(query) || $(this).find(".lang").text().toLowerCase() === query;
      this.hidden = !!query && !match;
    });
  });
});
//# sourceMappingURL=bits.cms.ELZ3T2ZZ.js.map
