import {
  spinnerHtml
} from "./lib.IWRKTI42.js";
import "./lib.CPH2EJ6I.js";
import "./lib.RQR4T6EV.js";
import "./lib.GE2Z5A3D.js";
import "./lib.FHCQZREZ.js";
import "./lib.IHTEXBHJ.js";
import "./lib.23HTWUBN.js";
import "./lib.Q3PS7QP5.js";
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import "./lib.5KEAUDXT.js";
import {
  text
} from "./lib.EIIKAAPN.js";
import "./lib.6LS3Y7DQ.js";
import "./lib.Z3JHBA64.js";
import "./lib.S6S5F2WR.js";

// ../bits/src/bits.infiniteScroll.ts
function initModule(selector = ".infinite-scroll") {
  $(selector).each(function() {
    register(this, selector);
  });
}
function register(el, selector, backoff = 500) {
  const nav = el.querySelector(".pager");
  const next = nav == null ? void 0 : nav.querySelector("a");
  const nextUrl = next == null ? void 0 : next.href;
  const scrollSelector = el.dataset.scrollSelector;
  const scrollEl = scrollSelector && document.querySelector(scrollSelector) || window;
  if (nav && nextUrl)
    new Promise((res) => {
      if (isVisible(nav)) res();
      else
        scrollEl.addEventListener(
          "scroll",
          function scrollListener() {
            if (isVisible(nav)) {
              scrollEl.removeEventListener("scroll", scrollListener);
              res();
            }
          },
          { passive: true }
        );
    }).then(() => {
      if (nav.tagName !== "TR") nav.innerHTML = spinnerHtml;
      return text(nextUrl);
    }).then(
      (html) => {
        nav.remove();
        $(el).append(($(html).is(selector) ? $(html) : $(html).find(selector)).html());
        dedupEntries(el);
        pubsub.emit("content-loaded", el);
        setTimeout(() => register(el, selector, backoff * 1.05), backoff);
      },
      (e) => {
        console.log(e);
        nav.remove();
      }
    );
}
function isVisible(el) {
  const { top, bottom } = el.getBoundingClientRect();
  return (top > 0 || bottom > 0) && top < window.innerHeight;
}
function dedupEntries(el) {
  const ids = /* @__PURE__ */ new Set();
  $(el).find("[data-dedup]").each(function() {
    const id = this.dataset.dedup;
    if (id) {
      if (ids.has(id)) $(this).remove();
      else ids.add(id);
    }
  });
}
export {
  initModule
};
//# sourceMappingURL=bits.infiniteScroll.3DO2UG7J.js.map
