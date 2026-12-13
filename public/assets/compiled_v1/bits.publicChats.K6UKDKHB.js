import {
  domDialog
} from "./lib.IWRKTI42.js";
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
  form,
  text
} from "./lib.EIIKAAPN.js";
import "./lib.6LS3Y7DQ.js";
import "./lib.Z3JHBA64.js";
import "./lib.S6S5F2WR.js";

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
//# sourceMappingURL=bits.publicChats.K6UKDKHB.js.map
