import "./lib.E4HS7KBP.js";
import "./lib.KANV2NZ4.js";
import {
  domDialog
} from "./lib.GZVDAATE.js";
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
  form,
  text
} from "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../bits/src/bits.publicChats.ts
site.load.then(() => {
  let autoRefreshEnabled = true;
  let autoRefreshOnHold = false;
  const renderButton = () => $(".auto-refresh").toggleClass("active", autoRefreshEnabled).toggleClass("hold", autoRefreshOnHold);
  const reloadNow = () => text("/mod/public-chat").then((html) => {
    $(html).find("#communication").appendTo($("#comm-wrap").empty());
    onPageReload();
  });
  const onPageReload = () => {
    $("#communication").append(
      $('<a class="auto-refresh button">Auto refresh</a>').on("click", () => {
        autoRefreshEnabled = !autoRefreshEnabled;
        renderButton();
      })
    ).on("mouseenter", ".chat", () => {
      autoRefreshOnHold = true;
      $(".auto-refresh").addClass("hold");
    }).on("mouseleave", ".chat", () => {
      autoRefreshOnHold = false;
      $(".auto-refresh").removeClass("hold");
    }).on("click", ".line:not(.lichess)", function() {
      const $l = $(this);
      domDialog({
        cash: $(".timeout-modal"),
        closeButton: true,
        modal: true,
        easyClose: "clickOutside"
      }).then((dlg) => {
        $(".username", dlg.view).text($l.find(".user-link").text());
        $(".text", dlg.view).text($l.text().split(" ").slice(1).join(" "));
        $(".button", dlg.view).on("click", function() {
          const roomId = $l.parents(".game").data("room");
          const chan = $l.parents(".game").data("chan");
          text("/mod/public-chat/timeout", {
            method: "post",
            body: form({
              roomId,
              chan,
              userId: $(".username", dlg.view).text().toLowerCase(),
              reason: this.value,
              text: $(".text", dlg.view).text()
            })
          }).then((_) => setTimeout(reloadNow, 1e3));
          dlg.close();
        });
        dlg.show();
      });
    });
    renderButton();
    $("#communication .chat").each(function() {
      this.scrollTop = 99999;
    });
  };
  onPageReload();
  setInterval(function() {
    if (!autoRefreshEnabled || document.hidden || autoRefreshOnHold) return;
    reloadNow();
  }, 5e3);
});
//# sourceMappingURL=bits.publicChats.X5LST3N2.js.map
