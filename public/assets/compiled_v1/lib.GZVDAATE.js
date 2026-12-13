import {
  Janitor
} from "./lib.4H42KJPA.js";
import {
  isTouchDevice
} from "./lib.LMQRBGYL.js";
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import {
  licon
} from "./lib.GOD5GCFK.js";
import {
  text
} from "./lib.CXHTMKUZ.js";
import {
  frag,
  hl,
  onInsert
} from "./lib.24ZFMY6U.js";
import {
  attributesModule,
  classModule,
  eventListenersModule,
  init,
  propsModule,
  styleModule
} from "./lib.XCMQF4UO.js";

// ../lib/src/view/focus.ts
var focusQuery = 'button, input, select, textarea, [href], [tabindex], [role="tab"], [role="button"], [role="link"]';
function previousFocusable(current = document.activeElement) {
  const focii = focusableWithin(document.body);
  const index = focii.indexOf(current);
  return index > 0 ? focii[index - 1] : null;
}
function focusableWithin(container) {
  return [...container.querySelectorAll(focusQuery)].filter(
    (el) => el.tabIndex !== -1 && el.checkVisibility({ visibilityProperty: true }) && !el.matches(":disabled") && !el.closest("[inert]")
  );
}

// ../lib/src/view/dialog.ts
async function domDialog(o) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i;
  const html = await loadWithCss(
    o.css,
    o.htmlUrl ? text(o.htmlUrl) : Promise.resolve((_c = (_b = (_a = o.cash) == null ? void 0 : _a.clone().removeClass("none")[0]) == null ? void 0 : _b.outerHTML) != null ? _c : o.htmlText)
  );
  const dialog = document.createElement("dialog");
  for (const [k, v] of Object.entries((_e = (_d = o.attrs) == null ? void 0 : _d.dialog) != null ? _e : {})) dialog.setAttribute(k, String(v));
  if (isTouchDevice()) dialog.classList.add("touch-scroll");
  if (o.parentEl) dialog.style.position = "absolute";
  if (o.closeButton) {
    const anchor = frag('<div class="close-button-anchor">');
    anchor.innerHTML = `<button class="close-button" aria-label="Close" data-icon="${licon.X}">`;
    dialog.appendChild(anchor);
  }
  const view = document.createElement("div");
  view.classList.add("dialog-content");
  if (o.class) view.classList.add(...o.class.split(/[. ]/).filter(Boolean));
  for (const [k, v] of Object.entries((_g = (_f = o.attrs) == null ? void 0 : _f.view) != null ? _g : {})) view.setAttribute(k, String(v));
  if (html) view.innerHTML = html;
  const scrollable = frag(`<div class="${o.noScrollable ? "not-" : ""}scrollable">`);
  scrollable.appendChild(view);
  dialog.appendChild(scrollable);
  ((_h = o.parentEl) != null ? _h : document.body).appendChild(dialog);
  for (const app of (_i = o.insert) != null ? _i : []) {
    if (app.nodes === view) break;
    const nodes = Array.isArray(app.nodes) ? app.nodes : [app.nodes];
    const target = app.selector ? view.querySelector(app.selector) : view;
    if (app.position === "before") target.before(...nodes);
    else if (app.position === "after") target.after(...nodes);
    else target.append(...nodes);
  }
  const wrapper = new DialogWrapper(dialog, view, o);
  return o.show ? wrapper.show() : wrapper;
}
function snabDialog(o) {
  var _a;
  const patch = init([classModule, attributesModule, propsModule, eventListenersModule, styleModule]);
  let vnode = ((_a = o.parentEl) != null ? _a : document.body).appendChild(document.createElement("div"));
  let resolve;
  let dialog;
  let dialogEl;
  const redraw = () => {
    if (!dialog || !dialogEl.isConnected) return;
    vnode = patch(vnode, makeVNode());
  };
  const innerHook = onInsert(async (view) => {
    await loadWithCss(o.css);
    dialog = new DialogWrapper(dialogEl, view, o, redraw);
    vnode = patch(vnode, makeVNode());
    resolve(dialog);
    if (o.show) dialog.show();
  });
  const outerHook = onInsert((el) => {
    if (o.parentEl) el.style.position = "absolute";
    dialogEl = el;
  });
  const makeVNode = () => {
    var _a2, _b, _c, _d, _e;
    return hl(
      "dialog",
      {
        class: { "touch-scroll": isTouchDevice() },
        key: (_a2 = o.class) != null ? _a2 : "dialog",
        attrs: (_b = o.attrs) == null ? void 0 : _b.dialog,
        hook: outerHook
      },
      [
        o.closeButton && hl(
          "div.close-button-anchor",
          hl("button.close-button", { attrs: { "data-icon": licon.X, "aria-label": i18n.site.close } })
        ),
        hl(
          "div",
          { class: { scrollable: !o.noScrollable } },
          hl(
            "div.dialog-content",
            {
              class: Object.fromEntries(((_d = (_c = o.class) == null ? void 0 : _c.split(/[. ]/).filter(Boolean)) != null ? _d : []).map((c) => [c, true])),
              attrs: (_e = o.attrs) == null ? void 0 : _e.view,
              hook: innerHook
            },
            dialog && o.render(redraw, dialog)
          )
        )
      ]
    );
  };
  return new Promise((res) => {
    resolve = res;
    vnode = patch(vnode, makeVNode());
  });
}
var easyCloseHandler = new class {
  constructor() {
    this.stack = [];
    this.pointerdown = (e) => {
      var _a;
      if (!((_a = this.top) == null ? void 0 : _a.o.easyClose)) return;
      if (this.top.o.easyClose === "clickOutside") {
        const { clientX: x, clientY: y } = e;
        const bounds = this.top.dialog.getBoundingClientRect();
        if (x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom) return;
      }
      if (e.pointerType === "touch" || !this.top.o.modal) {
        const preventClick = (e2) => {
          e2.preventDefault();
          e2.stopImmediatePropagation();
        };
        window.addEventListener("click", preventClick, { once: true, capture: true });
        window.addEventListener("pointerdown", () => window.removeEventListener("click", preventClick, true), {
          once: true,
          capture: true
        });
      }
      this.top.close("cancel");
      e.stopPropagation();
    };
  }
  push(dlg) {
    if (!dlg.o.easyClose) return;
    if (this.stack.length === 0)
      document.addEventListener("pointerdown", this.pointerdown, { capture: true });
    this.stack.push(dlg);
  }
  remove(dlg) {
    this.stack = this.stack.filter((d) => d !== dlg);
    if (this.stack.length === 0)
      document.removeEventListener("pointerdown", this.pointerdown, { capture: true });
  }
  get top() {
    return this.stack[this.stack.length - 1];
  }
}();
var DialogWrapper = class {
  constructor(dialog, view, o, redraw = () => {
  }, ctx = o.ctx) {
    this.dialog = dialog;
    this.view = view;
    this.o = o;
    this.redraw = redraw;
    this.ctx = ctx;
    this.dialogEvents = new Janitor();
    this.actionEvents = new Janitor();
    this.observer = new MutationObserver((list) => {
      for (const m of list)
        if (m.type === "childList")
          for (const n of m.removedNodes) {
            if (n === this.dialog) {
              this.onRemove();
              return;
            }
          }
    });
    this.show = async () => {
      var _a, _b, _c;
      (_a = await pubsub.after("polyfill.dialog")) == null ? void 0 : _a(this.dialog);
      if (this.o.modal) {
        this.view.scrollTop = 0;
        this.dialog.showModal();
      } else this.dialog.show();
      easyCloseHandler.push(this);
      this.dialogEvents.addCleanupTask(() => easyCloseHandler.remove(this));
      this.autoFocus();
      (_c = (_b = this.o).onShow) == null ? void 0 : _c.call(_b, this);
      return new Promise((resolve) => this.resolve = resolve);
    };
    this.close = (v) => {
      if (!this.dialog.isConnected) return;
      this.dialog.close(v || this.returnValue || "ok");
      this.onRemove();
    };
    this.updateActions = (actions = this.o.actions) => {
      this.actionEvents.cleanup();
      this.o.actions = actions;
      if (!actions) return;
      for (const a of Array.isArray(actions) ? actions : [actions]) {
        for (const event of Array.isArray(a.event) ? a.event : a.event ? [a.event] : ["click"]) {
          for (const el of a.selector ? this.view.querySelectorAll(a.selector) : [this.view]) {
            const listener = "listener" in a ? (e) => a.listener(e, this, a) : () => this.close(a.result);
            this.actionEvents.addListener(el, event, listener);
          }
        }
      }
    };
    this.onKeydown = (e) => {
      if (e.key === "Escape" && (this.o.easyClose || this.o.closeButton)) {
        this.close("cancel");
        e.preventDefault();
      } else if (e.key === "Tab" && !this.o.noTabCycle) {
        const focii = focusableWithin(this.dialog);
        focii.sort((a, b) => {
          var _a, _b;
          const ati = Number((_a = a.getAttribute("tabindex")) != null ? _a : "0");
          const bti = Number((_b = b.getAttribute("tabindex")) != null ? _b : "0");
          if (ati > 0 && (bti === 0 || ati < bti)) return -1;
          else if (bti > 0 && ati !== bti) return 1;
          else return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1;
        });
        const first = focii[0];
        const last = focii[focii.length - 1];
        const focus = document.activeElement;
        if (focus === last && !e.shiftKey) first == null ? void 0 : first.focus();
        else if (focus === first && e.shiftKey) last == null ? void 0 : last.focus();
        else return;
        e.preventDefault();
      }
      if (e.key === "Escape" || e.key === "Tab" && !this.o.noTabCycle) e.stopPropagation();
    };
    this.onRemove = () => {
      var _a, _b, _c, _d;
      this.observer.disconnect();
      if (!this.dialog.returnValue) this.dialog.returnValue = "cancel";
      (_a = this.resolve) == null ? void 0 : _a.call(this, this);
      this.dialog.remove();
      (_b = this.o.css) == null ? void 0 : _b.forEach(site.asset.releaseCss);
      this.actionEvents.cleanup();
      this.dialogEvents.cleanup();
      (_d = (_c = this.o).onClose) == null ? void 0 : _d.call(_c, this);
    };
    this.observer.observe(document.body, { childList: true, subtree: true });
    document.body.style.setProperty("---viewport-height", `${window.innerHeight}px`);
    this.dialogEvents.addListener(view, "click", (e) => e.stopPropagation());
    this.dialogEvents.addListener(dialog, "cancel", (e) => {
      if (!o.easyClose && !o.closeButton && o.class !== "alert") return e.preventDefault();
      if (!this.dialog.returnValue) this.dialog.returnValue = "cancel";
    });
    this.dialogEvents.addListener(dialog, "close", this.onRemove);
    if (o.closeButton)
      this.dialogEvents.addListener(
        dialog.querySelector(".close-button-anchor > .close-button"),
        "click",
        () => this.close("cancel")
      );
    this.updateActions();
    this.dialogEvents.addListener(this.dialog, "keydown", this.onKeydown);
  }
  get returnValue() {
    return this.dialog.returnValue;
  }
  autoFocus() {
    var _a;
    const focus = (_a = this.o.focus ? this.view.querySelector(this.o.focus) : this.view.querySelector("input[autofocus]")) != null ? _a : focusableWithin(this.view)[0];
    if (!(focus instanceof HTMLElement)) return;
    focus.focus();
    if (focus instanceof HTMLInputElement) focus.select();
  }
};
async function loadWithCss(css = [], loadMe) {
  var _a;
  const results = await Promise.allSettled([
    loadMe,
    site.asset.loadCss({ key: "bits.dialog" }),
    ...css.map(site.asset.loadCss)
  ]);
  return ((_a = results[0]) == null ? void 0 : _a.status) === "fulfilled" ? results[0].value : void 0;
}

export {
  previousFocusable,
  domDialog,
  snabDialog
};
//# sourceMappingURL=lib.GZVDAATE.js.map
