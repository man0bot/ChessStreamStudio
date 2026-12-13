import {
  Chessground
} from "./lib.RQR4T6EV.js";
import {
  uciToMove
} from "./lib.GE2Z5A3D.js";
import {
  COLORS
} from "./lib.IHTEXBHJ.js";
import {
  get,
  set
} from "./lib.23HTWUBN.js";
import {
  Janitor,
  wsSend
} from "./lib.Q3PS7QP5.js";
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import {
  isTouchDevice,
  licon
} from "./lib.5KEAUDXT.js";
import {
  text
} from "./lib.EIIKAAPN.js";
import {
  bind,
  blurIfPrimaryClick,
  defined,
  escapeHtml,
  frag,
  hl,
  onInsert
} from "./lib.6LS3Y7DQ.js";
import {
  attributesModule,
  classModule,
  eventListenersModule,
  h,
  init,
  propsModule,
  styleModule
} from "./lib.Z3JHBA64.js";

// ../lib/src/view/controls.ts
function enter(effect) {
  return (e) => {
    if (e instanceof KeyboardEvent && e.key === "Enter") effect(e.target);
  };
}
function toggleBoxInit() {
  $(".toggle-box--toggle:not(.toggle-box--ready)").each(function() {
    const toggle2 = () => this.classList.toggle("toggle-box--toggle-off");
    $(this).addClass("toggle-box--ready").children("legend").on("click", toggle2).on("keydown", enter(toggle2));
  });
}
var addPasswordVisibilityToggleListener = () => {
  $(".password-wrapper").each(function() {
    const $wrapper = $(this);
    const $button = $wrapper.find(".password-reveal");
    $button.on("click", (e) => {
      e.preventDefault();
      const $input = $wrapper.find("input");
      const type = $input.attr("type") === "password" ? "text" : "password";
      $input.attr("type", type);
      $button.toggleClass("revealed", type === "text");
      $button.attr("aria-pressed", String(type === "text"));
    });
  });
};
var pathAttrs = [
  {
    "stroke-width": 3.779,
    d: "m21.78 12.64c-1.284 8.436 8.943 12.7 14.54 17.61 3 2.632 4.412 4.442 5.684 7.93"
  },
  {
    "stroke-width": 4.157,
    d: "m43.19 36.32c2.817-1.203 6.659-5.482 5.441-7.623-2.251-3.957-8.883-14.69-11.89-19.73-0.4217-0.7079-0.2431-1.835 0.5931-3.3 1.358-2.38 1.956-5.628 1.956-5.628"
  },
  {
    "stroke-width": 4.535,
    d: "m37.45 2.178s-3.946 0.6463-6.237 2.234c-0.5998 0.4156-2.696 0.7984-3.896 0.6388-17.64-2.345-29.61 14.08-25.23 27.34 4.377 13.26 22.54 25.36 39.74 8.666"
  }
];
var spinnerHtml = `<div class="spinner" aria-label="loading"><svg viewBox="-2 -2 54 54"><g mask="url(#spinner-mask)" fill="none"> ${pathAttrs.map(
  (a2, i2) => `<path id="${String.fromCharCode(97 + i2)}" stroke-width="${a2["stroke-width"]}" d="${a2.d}"/>`
)}
      </g>
    </svg>
  </div>`;
var spinnerVdom = (box = "-2 -2 54 54") => h("div.spinner", { "aria-label": "loading" }, [
  h("svg", { attrs: { viewBox: box } }, [
    h(
      "g",
      { attrs: { mask: "url(#spinner-mask)", fill: "none" } },
      pathAttrs.map((attrs) => h("path", { attrs }))
    )
  ])
]);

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
      for (const a2 of Array.isArray(actions) ? actions : [actions]) {
        for (const event of Array.isArray(a2.event) ? a2.event : a2.event ? [a2.event] : ["click"]) {
          for (const el of a2.selector ? this.view.querySelectorAll(a2.selector) : [this.view]) {
            const listener = "listener" in a2 ? (e) => a2.listener(e, this, a2) : () => this.close(a2.result);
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
        focii.sort((a2, b) => {
          var _a, _b;
          const ati = Number((_a = a2.getAttribute("tabindex")) != null ? _a : "0");
          const bti = Number((_b = b.getAttribute("tabindex")) != null ? _b : "0");
          if (ati > 0 && (bti === 0 || ati < bti)) return -1;
          else if (bti > 0 && ati !== bti) return 1;
          else return a2.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1;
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

// ../lib/src/view/dialogs.ts
async function alert(msg) {
  await domDialog({
    htmlText: `<div>${escapeHtmlAddBreaks(msg)}</div><span><button class="button">${i18n.site.ok}</button></span>`,
    class: "alert",
    modal: true,
    show: true,
    actions: { selector: "button", result: "ok" }
  });
}
async function info(msg, autoDismiss) {
  const dlg = await domDialog({
    htmlText: escapeHtmlAddBreaks(msg),
    easyClose: "anyClick"
  });
  if (autoDismiss) setTimeout(() => dlg.close(), autoDismiss);
  return dlg.show();
}
async function confirm(msg, ok = i18n.site.ok, cancel = i18n.site.cancel) {
  const confirmDialog = await domDialog({
    htmlText: `<div>${escapeHtmlAddBreaks(msg)}</div><span><button class="button button-empty cancel">${cancel}</button><button class="button ok">${ok}</button></span>`,
    class: "alert",
    modal: true,
    show: true,
    focus: ".ok",
    actions: [
      { selector: ".cancel", result: "cancel" },
      { selector: ".ok", result: "ok" }
    ]
  });
  return confirmDialog.returnValue === "ok";
}
async function prompt(msg, def = "", valid = () => true) {
  const res = await domDialog({
    htmlText: `<div>${escapeHtmlAddBreaks(msg)}</div><input type="text"${valid(def) ? "" : ' class="invalid"'} value="${escapeHtml(def)}"><span><button class="button button-empty cancel">${i18n.site.cancel}</button><button class="button ok${valid(def) ? '"' : ' disabled" disabled'}>${i18n.site.ok}</button></span>`,
    class: "alert",
    modal: true,
    show: true,
    focus: "input",
    actions: [
      { selector: ".ok", result: "ok" },
      { selector: ".cancel", result: "cancel" },
      {
        selector: "input",
        event: "keydown",
        listener: (e, dlg) => {
          if (e.key !== "Enter" && e.key !== "Escape") return;
          e.preventDefault();
          if (e.key === "Enter" && valid(dlg.view.querySelector("input").value))
            dlg.close("ok");
          else if (e.key === "Escape") dlg.close("cancel");
        }
      },
      {
        selector: "input",
        event: "input",
        listener: (e, dlg) => {
          if (!(e.target instanceof HTMLInputElement)) return;
          const ok = dlg.view.querySelector(".ok");
          const invalid = !valid(e.target.value);
          e.target.classList.toggle("invalid", invalid);
          ok.classList.toggle("disabled", invalid);
          ok.disabled = invalid;
        }
      }
    ]
  });
  return res.returnValue === "ok" ? res.view.querySelector("input").value : null;
}
async function choose(msg, options, initial, mustChoose = false) {
  const res = await domDialog({
    htmlText: `<div>${escapeHtmlAddBreaks(msg)}</div><select ${initial ? 'value="' + initial + '"' : ""}>` + options.map(
      (option2) => `<option value="${escapeHtml(option2)}"${option2 === initial ? " selected" : ""}> ${escapeHtml(option2)} </option>`
    ) + `</select><span>` + (mustChoose ? "" : `<button class="button button-empty cancel">${i18n.site.cancel}</button>`) + `<button class="button ok">${i18n.site.ok}</button></span>`,
    class: "alert",
    closeButton: !mustChoose,
    modal: true,
    show: true,
    actions: [
      {
        selector: ".ok",
        listener: (_, dlg) => {
          var _a;
          return dlg.close((_a = dlg.view.querySelector("select")) == null ? void 0 : _a.value);
        }
      },
      { selector: ".cancel", result: "cancel" }
    ]
  });
  return res.returnValue === "cancel" ? void 0 : res.returnValue;
}
function escapeHtmlAddBreaks(s) {
  return escapeHtml(s).replace(/\n/g, "<br>");
}

// ../lib/src/game/chess.ts
var fenColor = (fen) => fen.includes(" w") ? "white" : "black";

// ../lib/src/game/clock/clockWidget.ts
var formatMs = (msTime) => {
  const date = new Date(Math.max(0, msTime + 500));
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = date.getUTCSeconds();
  return hours > 0 ? hours + ":" + pad(minutes) + ":" + pad(seconds) : minutes + ":" + pad(seconds);
};
var lichessClockIsRunning = (fen, color) => color === "white" ? !fen.includes("PPPPPPPP/RNBQKBNR") : !fen.startsWith("rnbqkbnr/pppppppp");
function setClockWidget(el, opts) {
  const instance = get(el, "clock");
  if (instance) instance.set(opts);
  else set(el, "clock", new ClockWidget(el, opts));
}
var pad = (x) => (x < 10 ? "0" : "") + x;
var ClockWidget = class {
  constructor(el, opts) {
    this.el = el;
    this.opts = opts;
    this.set = (opts) => {
      this.opts = opts;
      this.target = opts.time * 1e3 + Date.now();
      this.render();
      clearInterval(this.interval);
      if (!opts.pause) this.interval = setInterval(this.render, 1e3);
    };
    this.render = () => {
      if (document.body.contains(this.el)) {
        this.el.textContent = formatMs(this.target - Date.now());
        this.el.classList.toggle("clock--run", !this.opts.pause);
      } else clearInterval(this.interval);
    };
    this.target = opts.time * 1e3 + Date.now();
    if (!opts.pause) this.interval = setInterval(this.render, 1e3);
    this.render();
  }
};

// ../lib/src/view/miniBoard.ts
var initMiniBoard = (node) => {
  const [fen, orientation, lm] = node.getAttribute("data-state").split(",");
  initMiniBoardWith(node, { fen, orientation, lastMove: uciToMove(lm) });
};
var initMiniBoardWith = (node, config) => {
  const cgConfig = {
    coordinates: false,
    viewOnly: !node.getAttribute("data-playable"),
    drawable: { enabled: false, visible: false },
    // scoped to the board, not the body: a page can hold many of these
    addDimensionsCssVarsTo: node,
    ...config
  };
  set(node, "chessground", Chessground(node, cgConfig));
};
var initMiniBoards = (parent) => Array.from((parent || document).getElementsByClassName("mini-board--init")).forEach((el) => {
  el.classList.remove("mini-board--init");
  initMiniBoard(el);
});
var initMiniGame = (node, withCg) => {
  const [fen, color, lm] = node.getAttribute("data-state").split(",");
  const config = {
    coordinates: false,
    viewOnly: true,
    fen,
    orientation: color,
    lastMove: uciToMove(lm),
    drawable: {
      enabled: false,
      visible: false
    }
  };
  const $el = $(node).removeClass("mini-game--init");
  const $cg = $el.find(".cg-wrap");
  const turnColor = fenColor(fen);
  const cgEl = $cg[0];
  set(
    cgEl,
    "chessground",
    (withCg != null ? withCg : Chessground)(cgEl, { ...config, addDimensionsCssVarsTo: cgEl })
  );
  COLORS.forEach(
    (color2) => $el.find(".mini-game__clock--" + color2).each(function() {
      setClockWidget(this, {
        time: parseInt(this.getAttribute("data-time")),
        pause: color2 !== turnColor || !lichessClockIsRunning(fen, color2)
      });
    })
  );
  return node.getAttribute("data-live");
};
var getChessground = (node) => get(node, "chessground");
var initMiniGames = (parent) => {
  const nodes = Array.from((parent || document).getElementsByClassName("mini-game--init"));
  const ids = nodes.map((x) => initMiniGame(x)).filter(Boolean);
  if (ids.length) pubsub.after("socket.hasConnected").then(() => wsSend("startWatching", ids.join(" ")));
};
var updateMiniGame = (node, data) => {
  const lm = data.lm;
  const cg = getChessground(node.querySelector(".cg-wrap"));
  if (cg)
    cg.set({
      fen: data.fen,
      lastMove: uciToMove(lm)
    });
  const turnColor = fenColor(data.fen);
  const updateClock = (time2, color) => {
    const clockEl = node == null ? void 0 : node.querySelector(".mini-game__clock--" + color);
    if (clockEl && !isNaN(time2))
      setClockWidget(clockEl, {
        time: time2,
        pause: color !== turnColor || !lichessClockIsRunning(data.fen, color)
      });
  };
  updateClock(data.wc, "white");
  updateClock(data.bc, "black");
};
var finishMiniGame = (node, win) => COLORS.forEach((color) => {
  const clock = node.querySelector(".mini-game__clock--" + color);
  if (clock && !clock.dataset["managed"])
    $(clock).replaceWith(
      `<span class="mini-game__result">${win ? win === color[0] ? 1 : 0 : "\xBD"}</span>`
    );
});

// ../lib/src/view/cmn-toggle.ts
var cmnToggle = (opts) => h("span.cmn-toggle", { attrs: { role: "button" } }, [
  h(`input#cmn-tg-${opts.id}`, {
    attrs: { type: "checkbox", checked: opts.checked, disabled: !!opts.disabled },
    on: {
      click: blurIfPrimaryClick
    },
    props: defined(opts.propsChecked) ? { checked: opts.propsChecked } : void 0,
    hook: bind("change", (e) => opts.change(e.target.checked), opts.redraw)
  }),
  h("label", { attrs: { for: `cmn-tg-${opts.id}` } })
]);
var cmnToggleWrap = (opts) => h("label.cmn-toggle-wrap", opts.title ? { attrs: { title: opts.title } } : {}, [
  cmnToggle({ ...opts, title: void 0 }),
  opts.name
]);

// ../lib/src/view/snabbdomElements.ts
var VNODE_DATA_KEYS = /* @__PURE__ */ new Set([
  "props",
  "attrs",
  "class",
  "dataset",
  "on",
  "attachData",
  "hook",
  "key",
  "ns",
  "fn",
  "args"
]);
var MAX_CHILDREN_NEST_LEVEL = 5;
function movePropsToAttrs(data) {
  if (data == null) return null;
  let next = null;
  let attrs = null;
  for (const key of Object.keys(data)) {
    if (VNODE_DATA_KEYS.has(key)) continue;
    const value = data[key];
    if (!isAttrValue(value)) continue;
    if (next === null || attrs === null) {
      attrs = { ...data.attrs };
      next = { ...data, attrs };
    }
    attrs[key] = value;
    delete next[key];
  }
  return next != null ? next : data;
}
function isAttrValue(value) {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}
function isVNode(value) {
  return value !== null && typeof value === "object" && ("sel" in value || "text" in value || "children" in value);
}
function isVNodeData(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) && !isVNode(value);
}
function isSelector(value) {
  return typeof value === "string" && (value.startsWith(".") || value.startsWith("#") || value.startsWith("["));
}
function normalizeArgs(a2, b) {
  if (b !== void 0) {
    if (!isVNodeData(a2) && a2 !== null) {
      throw new TypeError(
        "Invalid arguments: when passing 2 arguments, the first must be VNodeDataExtended or null"
      );
    }
    return [a2, b];
  }
  if (isVNodeData(a2) || a2 === null) {
    return [a2, []];
  }
  return [{}, a2 != null ? a2 : []];
}
function makeTag(tag, defaultData) {
  return makeExoticTag(tag, defaultData);
}
function makeExoticTag(tag, defaultData) {
  function tagFn(a2, b, c) {
    const [sel, data, children] = isSelector(a2) ? [`${tag}${a2}`, ...normalizeArgs(b, c)] : [tag, ...normalizeArgs(a2, b)];
    return h(
      sel,
      movePropsToAttrs({ ...defaultData, ...data }),
      Array.isArray(children) ? children.flat(MAX_CHILDREN_NEST_LEVEL) : children
    );
  }
  return tagFn;
}
var div = makeTag("div");
var p = makeTag("p");
var i = makeTag("i");
var button = makeTag("button");
var span = makeTag("span");
var strong = makeTag("strong");
var small = makeTag("small");
var time = makeTag("time");
var label = makeTag("label");
var main = makeTag("main");
var ol = makeTag("ol");
var ul = makeTag("ul");
var li = makeTag("li");
var kbd = makeTag("kbd");
var h1 = makeTag("h1");
var h2 = makeTag("h2");
var form2 = makeTag("form");
var select = makeTag("select");
var option = makeTag("option");
var table = makeTag("table");
var thead = makeTag("thead");
var tbody = makeTag("tbody");
var tr = makeTag("tr");
var th = makeTag("th");
var td = makeTag("td");
var canvas = makeTag("canvas");
var a = (href) => makeTag("a", { href });

export {
  cmnToggleWrap,
  enter,
  toggleBoxInit,
  addPasswordVisibilityToggleListener,
  spinnerHtml,
  spinnerVdom,
  previousFocusable,
  domDialog,
  snabDialog,
  alert,
  info,
  confirm,
  prompt,
  choose,
  div,
  button,
  span,
  label,
  form2 as form,
  a,
  initMiniBoard,
  initMiniBoards,
  initMiniGame,
  initMiniGames,
  updateMiniGame,
  finishMiniGame
};
//# sourceMappingURL=lib.IWRKTI42.js.map
