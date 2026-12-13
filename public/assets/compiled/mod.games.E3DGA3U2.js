import {
  checkBoxAll,
  expandCheckboxZone,
  shiftClickCheckboxRange
} from "./lib.A3YBJLO7.js";
import {
  extendTablesortNumber,
  sortTable
} from "./lib.NSCF772L.js";
import {
  confirm,
  enter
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
  formToXhr
} from "./lib.CXHTMKUZ.js";
import {
  debounce
} from "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../mod/src/mod.games.ts
site.load.then(() => {
  setupTable();
  setupFilter();
  setupActionForm();
});
var setupFilter = () => {
  const form = document.querySelector(".mod-games__filter-form");
  $(form).find("select").on("change", () => form.submit());
  $(form).find("input").on(
    "keydown",
    enter(() => form.submit())
  );
};
var setupTable = () => {
  const table = document.querySelector("table.game-list");
  extendTablesortNumber();
  sortTable(table, { descending: true });
  expandCheckboxZone(table, "td:first-child", shiftClickCheckboxRange(table));
  checkBoxAll(table);
};
var setupActionForm = () => {
  const form = document.querySelector(".mod-games__analysis-form");
  const debouncedSubmit = debounce(
    () => formToXhr(form).then(async () => {
      if (await confirm("Analysis completed. Reload the page?")) site.reload();
    }),
    1e3
  );
  $(form).on("click", "button", async (e) => {
    const button = e.target;
    const action = button.getAttribute("value");
    const nbSelected = form.querySelectorAll("input:checked").length;
    if (action !== "analyse") return;
    e.preventDefault();
    if (nbSelected < 1) return;
    if (nbSelected >= 20 && !await confirm(`Analyse ${nbSelected} games?`)) return;
    $(form).find('button[value="analyse"]').text("Sent").prop("disabled", true);
    debouncedSubmit();
  });
};
//# sourceMappingURL=mod.games.E3DGA3U2.js.map
