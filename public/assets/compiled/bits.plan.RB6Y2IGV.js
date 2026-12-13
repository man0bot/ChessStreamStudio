import {
  alert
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
import {
  log
} from "./lib.O4CG7CWH.js";
import "./lib.4H42KJPA.js";
import "./lib.LMQRBGYL.js";
import "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import {
  json
} from "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../bits/src/bits.plan.ts
var showError = (error) => alert(error);
function initModule(opts) {
  if (opts == null ? void 0 : opts.stripePublicKey) stripeStart(opts.stripePublicKey);
  else payPalStart();
}
var changeForm = () => {
  const $change = $(".plan table.all .change");
  $change.find("a").on("click", function() {
    const f = this.dataset.form;
    $change.find("form:not(." + f + ")").hide();
    $change.find("form." + f).toggle();
  });
};
function stripeStart(publicKey) {
  $(".update-payment-method").on("click", () => {
    const stripe = window.Stripe(publicKey);
    json("/patron/stripe/update-payment", { method: "post" }).then((data) => {
      var _a;
      if ((_a = data.session) == null ? void 0 : _a.id) {
        stripe.redirectToCheckout({
          sessionId: data.session.id
        }).then((result) => showError(result.error.message)).catch((e) => {
          log("Stripe.redirectToCheckout", e);
          if (e instanceof Error) showError(e.message);
          else if (typeof e === "string") showError(e);
        });
      } else {
        location.assign("/patron");
      }
    }, showError);
  });
  changeForm();
}
function payPalStart() {
  changeForm();
}
export {
  initModule,
  payPalStart,
  stripeStart
};
//# sourceMappingURL=bits.plan.RB6Y2IGV.js.map
