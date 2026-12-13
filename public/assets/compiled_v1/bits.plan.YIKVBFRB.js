import {
  alert
} from "./lib.IWRKTI42.js";
import "./lib.CPH2EJ6I.js";
import "./lib.RQR4T6EV.js";
import "./lib.GE2Z5A3D.js";
import "./lib.FHCQZREZ.js";
import "./lib.IHTEXBHJ.js";
import "./lib.23HTWUBN.js";
import {
  log
} from "./lib.Q3PS7QP5.js";
import "./lib.YEBTRFZ3.js";
import "./lib.5KEAUDXT.js";
import {
  json
} from "./lib.EIIKAAPN.js";
import "./lib.6LS3Y7DQ.js";
import "./lib.Z3JHBA64.js";
import "./lib.S6S5F2WR.js";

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
//# sourceMappingURL=bits.plan.YIKVBFRB.js.map
