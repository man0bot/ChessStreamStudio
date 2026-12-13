import {
  esm_default
} from "./lib.TCRGWMNK.js";
import {
  use24h
} from "./lib.LMGEHCL4.js";
import "./lib.S6S5F2WR.js";

// ../bits/src/bits.tourForm.ts
site.load.then(() => {
  const $variant = $("#form3-variant");
  const showPosition = () => $(".form3 .position").toggleClass("none", !["1", "standard"].includes($variant.val()));
  $variant.on("change", showPosition);
  showPosition();
  $(".flatpickr").each(function() {
    esm_default(this, {
      minDate: "today",
      maxDate: new Date(Date.now() + 1e3 * 3600 * 24 * 31 * 6),
      dateFormat: "Z",
      altInput: true,
      altFormat: "Y-m-d h:i K",
      monthSelectorType: "static",
      disableMobile: true,
      time_24hr: use24h()
    });
  });
});
//# sourceMappingURL=bits.tourForm.NTU5XBQN.js.map
