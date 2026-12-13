import {
  checkBoxAll,
  expandCheckboxZone,
  selector,
  shiftClickCheckboxRange
} from "./lib.A3YBJLO7.js";
import {
  extendTablesortNumber,
  sortTable
} from "./lib.NSCF772L.js";
import {
  confirm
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
import "./lib.O4CG7CWH.js";
import "./lib.4H42KJPA.js";
import "./lib.LMQRBGYL.js";
import "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import {
  text
} from "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../mod/src/mod.search.ts
site.load.then(() => {
  $(".slist, slist-pad").find(".mark-alt").on("click", async function() {
    if (await confirm("Close alt account?")) {
      text(this.getAttribute("href"), { method: "post" });
      $(this).remove();
    }
  });
  $(".mod-user-table").each(function() {
    const table = this;
    extendTablesortNumber();
    sortTable(table, { descending: true });
    expandCheckboxZone(table, "td:last-child", shiftClickCheckboxRange(table));
    checkBoxAll(table);
    const select = table.querySelector("thead select");
    if (select)
      selector(
        table,
        select
      )(async (action) => {
        if (action === "alt") {
          const usernames = Array.from(
            $(table).find("td:last-child input:checked").map((_, input) => $(input).parents("tr").find("td:first-child").data("sort"))
          );
          if (usernames.length > 0 && await confirm(`Close ${usernames.length} alt accounts?`)) {
            console.log(usernames);
            await text("/mod/alt-many", { method: "post", body: usernames.join(" ") });
            location.reload();
          }
        }
      });
  });
});
//# sourceMappingURL=mod.search.RLZELJB5.js.map
