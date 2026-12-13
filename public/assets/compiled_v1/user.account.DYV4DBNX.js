import {
  createSelectSearch
} from "./lib.YZSNSZUQ.js";
import {
  flairPickerLoader
} from "./lib.QZHPB66Z.js";
import {
  addPasswordVisibilityToggleListener,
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
import {
  licon
} from "./lib.GOD5GCFK.js";
import {
  formToXhr,
  text
} from "./lib.CXHTMKUZ.js";
import {
  storage
} from "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../user/src/user.account.ts
site.load.then(() => {
  $(".emoji-details").each(function() {
    flairPickerLoader(this);
  });
  $("#form3-flag").each(function() {
    createSelectSearch(this);
  });
  addPasswordVisibilityToggleListener();
  const localPrefs = [
    ["clock", "swapClock", "swapClock", false],
    ["behavior", "arrowSnap", "arrow.snap", true],
    ["behavior", "scrollMoves", "scrollMoves", true],
    ["notification", "playBellSound", "playBellSound", true]
  ];
  $(".security table form").on("submit", function() {
    text(this.action, { method: "post", body: new URLSearchParams(new FormData(this)) });
    $(this).parent().parent().remove();
    return false;
  });
  $("form.autosubmit").each(function() {
    const form = this;
    const $form = $(form);
    const showSaved = () => $form.find(".saved").removeClass("none");
    computeBitChoices($form, "behavior.submitMove");
    $form.find("input").on("change", function() {
      computeBitChoices($form, "behavior.submitMove");
      localPrefs.forEach(([categ, name, storeKey]) => {
        if (this.name === `${categ}.${name}`) {
          storage.boolean(storeKey).set(this.value === "1");
          showSaved();
        }
      });
      formToXhr(form).then(() => {
        showSaved();
        storage.fire("reload-round-tabs");
      });
    });
  });
  localPrefs.forEach(
    ([categ, name, storeKey, def]) => $(`#ir${categ}_${name}_${storage.boolean(storeKey).getOrDefault(def) ? 1 : 0}`).prop("checked", true)
  );
  $('form[action="/account/oauth/token/create"]').each(function() {
    const form = $(this);
    const submit = form.find("button.submit");
    let isDanger = false;
    const checkDanger = () => {
      isDanger = !!form.find(".danger input:checked").length;
      submit.toggleClass("button-red", isDanger);
      submit.attr("data-icon", isDanger ? licon.CautionTriangle : licon.Checkmark);
      submit.attr("title", isDanger ? submit.data("danger-title") : "");
    };
    checkDanger();
    form.find("input").on("change", checkDanger);
    submit.on("click", function(e) {
      if (!isDanger) return true;
      e.preventDefault();
      confirm(this.title).then((yes) => {
        if (yes) form[0].submit();
      });
      return false;
    });
  });
  $("form.dirty-alert").each(function() {
    const form = this;
    const serialize = () => {
      const data = new FormData(form);
      return Array.from(data.keys()).map((k) => `${k}=${data.get(k)}`).join("&");
    };
    let clean = serialize();
    $(form).on("submit", () => {
      clean = serialize();
    });
    window.addEventListener("beforeunload", (e) => {
      if (clean !== serialize() && !window.confirm("You have unsaved changes. Are you sure you want to leave?"))
        e.preventDefault();
    });
  });
});
function computeBitChoices($form, name) {
  let sum = 0;
  $form.find(`input[type="checkbox"][data-name="${name}"]:checked`).each(function() {
    sum |= parseInt(this.value);
  });
  $form.find(`input[type="hidden"][name="${name}"]`).val(sum.toString());
}
//# sourceMappingURL=user.account.DYV4DBNX.js.map
