import {
  spinnerHtml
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
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import {
  text
} from "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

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
//# sourceMappingURL=bits.infiniteScroll.WA5MMFL2.js.map
