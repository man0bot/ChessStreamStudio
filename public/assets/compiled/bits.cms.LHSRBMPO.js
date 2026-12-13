import {
  getSanitizedMarkdown,
  makeToastEditor
} from "./lib.QT4HCOEJ.js";
import "./lib.DPOSPAIF.js";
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
import {
  sortTable
} from "./lib.MFJKUHUN.js";
import "./lib.EIIKAAPN.js";
import {
  throttle
} from "./lib.6LS3Y7DQ.js";
import "./lib.Z3JHBA64.js";
import "./lib.S6S5F2WR.js";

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
//# sourceMappingURL=bits.cms.LHSRBMPO.js.map
