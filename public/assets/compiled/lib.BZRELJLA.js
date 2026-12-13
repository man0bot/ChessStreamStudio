import {
  AutoQueen,
  bind,
  charToRole,
  cmnToggleProp,
  dataIcon,
  domDialog,
  h,
  hl,
  jsonSimple,
  key2pos,
  licon,
  onClickAway,
  onInsert,
  opposite,
  squareDist
} from "./lib.NXQBKHZD.js";

// ../lib/src/game/promotion.ts
var PROMOTABLE_ROLES = ["queen", "knight", "rook", "bishop"];
function promote(g, key, role) {
  const piece = g.state.pieces.get(key);
  if ((piece == null ? void 0 : piece.role) === "pawn") g.setPieces(/* @__PURE__ */ new Map([[key, { color: piece.color, role, promoted: true }]]));
}
var PromotionCtrl = class {
  constructor(withGround, onCancel, redraw, variant = () => "standard", autoQueenPref = AutoQueen.Never) {
    this.withGround = withGround;
    this.onCancel = onCancel;
    this.redraw = redraw;
    this.variant = variant;
    this.autoQueenPref = autoQueenPref;
    this.start = (orig, dest2, hooks, meta, forceAutoQueen = false) => this.withGround((g) => {
      var _a;
      const premovePiece = g.state.pieces.get(orig);
      const piece = premovePiece || g.state.pieces.get(dest2);
      if ((piece == null ? void 0 : piece.role) === "pawn" && (dest2[1] === "8" && g.state.turnColor === "black" || dest2[1] === "1" && g.state.turnColor === "white")) {
        if (this.variant() === "atomic" && (premovePiece ? ((_a = g.state.pieces.get(dest2)) == null ? void 0 : _a.color) === opposite(premovePiece.color) : !!(meta == null ? void 0 : meta.captured))) {
          if (premovePiece) this.setPrePromotion(dest2, "queen");
          else this.doPromote({ orig, dest: dest2, hooks }, "queen");
          return true;
        }
        if (this.prePromotionRole && (meta == null ? void 0 : meta.premove)) {
          this.doPromote({ orig, dest: dest2, hooks }, this.prePromotionRole);
          return true;
        }
        if (!(meta == null ? void 0 : meta.ctrlKey) && !this.promoting && (this.autoQueenPref === AutoQueen.Always || this.autoQueenPref === AutoQueen.OnPremove && premovePiece || forceAutoQueen)) {
          if (premovePiece) this.setPrePromotion(dest2, "queen");
          else this.doPromote({ orig, dest: dest2, hooks }, "queen");
          return true;
        }
        this.promoting = { orig, dest: dest2, pre: !!premovePiece, hooks };
        this.redraw();
        return true;
      }
      return false;
    }) || false;
    this.cancel = () => {
      if (this.dismiss()) this.onCancel();
    };
    this.dismiss = () => {
      const promoting = this.promoting;
      this.promoting = void 0;
      this.cancelPrePromotion(promoting);
      if (promoting) {
        this.redraw();
      }
      return !!promoting;
    };
    this.cancelPrePromotion = (promoting = this.promoting) => {
      var _a, _b;
      (_b = promoting == null ? void 0 : (_a = promoting.hooks).show) == null ? void 0 : _b.call(_a, this, false);
      if (this.prePromotionRole) {
        this.withGround((g) => g.setAutoShapes([]));
        this.prePromotionRole = void 0;
        this.redraw();
      }
    };
    this.view = (antichess) => {
      var _a, _b;
      const promoting = this.promoting;
      if (!promoting) return void 0;
      (_b = (_a = promoting.hooks).show) == null ? void 0 : _b.call(_a, this, antichess ? [...PROMOTABLE_ROLES, "king"] : PROMOTABLE_ROLES);
      return this.withGround(
        (g) => this.renderPromotion(
          promoting.dest,
          antichess ? PROMOTABLE_ROLES.concat("king") : PROMOTABLE_ROLES,
          opposite(g.state.turnColor),
          g.state.orientation
        )
      ) || null;
    };
  }
  finish(role) {
    var _a, _b;
    const promoting = this.promoting;
    if (promoting) {
      this.promoting = void 0;
      if (promoting.pre) this.setPrePromotion(promoting.dest, role);
      else this.doPromote(promoting, role);
      (_b = (_a = promoting.hooks).show) == null ? void 0 : _b.call(_a, this, false);
      this.redraw();
    }
  }
  doPromote(promoting, role) {
    this.withGround((g) => promote(g, promoting.dest, role));
    promoting.hooks.submit(promoting.orig, promoting.dest, role);
  }
  setPrePromotion(dest2, role) {
    this.prePromotionRole = role;
    this.withGround(
      (g) => g.setAutoShapes([
        {
          orig: dest2,
          piece: { color: opposite(g.state.turnColor), role },
          brush: ""
        }
      ])
    );
  }
  renderPromotion(dest2, pieces, color, orientation) {
    let left = (7 - key2pos(dest2)[0]) * 12.5;
    if (orientation === "white") left = 87.5 - left;
    const vertical = color === orientation ? "top" : "bottom";
    return h(
      "div#promotion-choice." + vertical,
      {
        hook: onInsert((el) => {
          el.addEventListener("click", this.cancel);
          el.oncontextmenu = () => false;
        })
      },
      pieces.map((serverRole, i) => {
        const top = (color === orientation ? i : 7 - i) * 12.5;
        return h(
          "square",
          {
            attrs: { style: "top: " + top + "%;left: " + left + "%" },
            hook: bind("click", (e) => {
              e.stopPropagation();
              this.finish(serverRole);
            })
          },
          [h("piece." + serverRole + "." + color)]
        );
      })
    );
  }
};

// ../voice/src/util.ts
var mode = { del: true, sub: 2 };
function findTransforms(h2, x, pos = 0, line = [], lines = [], crumbs = /* @__PURE__ */ new Map()) {
  if (h2 === x) return [line];
  if (pos >= x.length && !mode.del) return [];
  if (crumbs.has(h2 + pos) && crumbs.get(h2 + pos) <= line.length) return [];
  crumbs.set(h2 + pos, line.length);
  return validOps(h2, x, pos).flatMap(
    ({ hnext, op }) => findTransforms(
      hnext,
      x,
      pos + (op === "skip" ? 1 : op.to.length),
      op === "skip" ? line : [...line, op],
      lines,
      crumbs
    )
  );
}
function validOps(h2, x, pos) {
  var _a;
  const validOps2 = [];
  if (h2[pos] === x[pos]) validOps2.push({ hnext: h2, op: "skip" });
  const minSlice = !mode.del || validOps2.length > 0 ? 1 : 0;
  let slen = Math.min((_a = mode.sub) != null ? _a : 0, x.length - pos);
  while (slen >= minSlice) {
    const slice = x.slice(pos, pos + slen);
    if (pos < h2.length && !(slen > 0 && h2.startsWith(slice, pos)))
      validOps2.push({
        hnext: h2.slice(0, pos) + slice + h2.slice(pos + 1),
        op: { from: h2[pos], at: pos, to: slice }
      });
    slen--;
  }
  return validOps2;
}
function movesTo(s, role, board) {
  const deltas = (d, s2 = 0) => d.flatMap((x) => [s2 - x, s2 + x]);
  if (role === "K") return deltas([1, 7, 8, 9], s).filter((o) => o >= 0 && o < 64 && squareDist(s, o) === 1);
  else if (role === "N")
    return deltas([6, 10, 15, 17], s).filter((o) => o >= 0 && o < 64 && squareDist(s, o) <= 2);
  const dests = [];
  for (const delta of deltas(
    role === "Q" ? [1, 7, 8, 9] : role === "R" ? [1, 8] : role === "B" ? [7, 9] : []
  )) {
    for (let square = s + delta; square >= 0 && square < 64 && squareDist(square, square - delta) === 1; square += delta) {
      dests.push(square);
      if (board.pieces[square]) break;
    }
  }
  return dests;
}
function as(v, f) {
  return () => {
    f();
    return v;
  };
}
function spread(v) {
  return v instanceof Set ? [...v] : [v];
}
function spreadMap(m) {
  return [...m].map(([k, v]) => [k, spread(v)]);
}
function getSpread(m, key) {
  const v = m.get(key);
  return v ? spread(v) : [];
}
function remove(m, key, val) {
  const v = m.get(key);
  if (v === val) m.delete(key);
  else if (v instanceof Set) v.delete(val);
}
function pushMap(m, key, val) {
  const v = m.get(key);
  if (!v) m.set(key, val);
  else {
    if (v instanceof Set) v.add(val);
    else if (v !== val) m.set(key, /* @__PURE__ */ new Set([v, val]));
  }
}
function src(uci) {
  return uci.slice(0, 2);
}
function dest(uci) {
  return uci.slice(2, 4);
}
var promo = (uci) => charToRole(uci.slice(4, 5));
function flash() {
  const div = document.querySelector("#voice-status-row");
  div.classList.add("flash");
  div.onanimationend = () => div.classList.remove("flash");
}

// ../voice/src/languages.ts
var supportedLangs = [
  ["en", "English"],
  ["fr", "Fran\xE7ais"],
  ["pl", "Polski"]
];
if (site.debug)
  supportedLangs.push(
    ["de", "Deutsch"],
    ["tr", "T\xFCrk\xE7e"],
    ["vi", "Ti\u1EBFng Vi\u1EC7t"],
    ["ru", "\u0420\u0443\u0441\u0441\u043A\u0438\u0439"],
    ["it", "Italiano"],
    ["sv", "Svenska"]
  );

// ../voice/src/view.ts
function renderVoiceBar(ctrl, redraw, cls) {
  var _a;
  return hl(`div#voice-bar${cls ? "." + cls : ""}`, [
    hl("div#voice-status-row", [
      hl("button#microphone-button", {
        hook: onInsert((el) => el.addEventListener("click", () => ctrl.toggle()))
      }),
      hl("span#voice-status", {
        hook: onInsert((el) => ctrl.mic.setController(voiceBarUpdater(ctrl, el)))
      }),
      hl("button#voice-help-button", {
        attrs: { ...dataIcon(licon.InfoCircle), title: i18n.voiceCommands.voiceHelp },
        hook: bind("click", () => openHelpDialog(ctrl), void 0, false)
      }),
      hl("button#voice-settings-button", {
        attrs: { ...dataIcon(licon.Gear), title: i18n.voiceCommands.voiceSettings },
        class: { active: ctrl.showPrefs() },
        hook: bind("click", () => ctrl.showPrefs.toggle(), redraw, false)
      })
    ]),
    ctrl.showPrefs() && hl("div#voice-settings", { hook: onInsert(onClickAway(() => ctrl.showPrefs(false))) }, [
      deviceSelector(ctrl, redraw),
      langSetting(ctrl),
      (_a = ctrl.module()) == null ? void 0 : _a.prefNodes(redraw),
      pushTalkSetting(ctrl)
    ])
  ]);
}
function voiceBarUpdater(ctrl, el) {
  const voiceBtn = $("button#microphone-button");
  return (txt, tpe) => {
    voiceBtn.toggleClass("listening", ctrl.mic.isListening);
    voiceBtn.toggleClass("error", tpe === "error");
    voiceBtn.toggleClass("push-to-talk", ctrl.pushTalk() && !ctrl.mic.isListening && !ctrl.mic.isBusy);
    voiceBtn.html(ctrl.mic.isBusy ? '<span class="ddloader"></span>' : "");
    if (ctrl.mic.isBusy) voiceBtn.removeAttr("data-icon");
    else voiceBtn.attr("data-icon", tpe === "error" ? licon.Cancel : licon.Voice);
    if (tpe !== "partial") el.innerText = txt;
  };
}
function pushTalkSetting(ctrl) {
  return hl("div.voice-setting", [
    hl("label.cmn-toggle-wrap", { attrs: { title: i18n.voiceCommands.holdShiftKeyWhileSpeaking } }, [
      cmnToggleProp({ id: "wake-mode", prop: ctrl.pushTalk }),
      ...i18n.voiceCommands.pushShiftKeyToTalk.asArray(hl("kbd", "Shift"))
    ])
  ]);
}
function langSetting(ctrl) {
  return supportedLangs.length > 1 && hl("div.voice-setting", [
    hl("label", { attrs: { for: "voice-lang" } }, i18n.site.language),
    hl(
      "select#voice-lang",
      {
        attrs: { name: "lang" },
        hook: bind("change", (e) => ctrl.lang(e.target.value))
      },
      supportedLangs.map(
        (l) => hl(
          "option",
          { attrs: l[0] === ctrl.lang() ? { value: l[0], selected: "" } : { value: l[0] } },
          l[1]
        )
      )
    )
  ]);
}
var nullMic = {
  deviceId: "null",
  label: "None selected",
  groupId: "",
  kind: "audioinput",
  toJSON: () => "[]"
};
var devices = [nullMic];
function deviceSelector(ctrl, redraw) {
  return hl("div.voice-setting", [
    hl("label", { attrs: { for: "voice-mic" } }, i18n.voiceCommands.microphone),
    hl(
      "select#voice-mic",
      {
        hook: onInsert((el) => {
          el.addEventListener("change", () => ctrl.micId(el.value));
          ctrl.mic.getMics().then((ds) => {
            devices = ds.length ? ds : [nullMic];
            redraw();
          });
        })
      },
      devices.map(
        (d) => hl(
          "option",
          {
            attrs: {
              value: d.deviceId,
              selected: d.deviceId === ctrl.micId()
            }
          },
          d.deviceId === "null" ? i18n.voiceCommands.noneSelected : d.label
        )
      )
    )
  ]);
}
async function openHelpDialog(ctrl) {
  var _a;
  const [dlg, { entries }] = await Promise.all([
    domDialog({
      closeButton: true,
      class: "help.voice-move-help",
      htmlUrl: `/help/voice/${ctrl.moduleId}`,
      css: [{ key: "voice.move.help" }],
      modal: true,
      easyClose: "clickOutside",
      actions: [{ selector: ".all-phrases-button", listener: () => openAllPhrasesDialog(ctrl) }]
    }),
    ctrl.moduleId === "coords" ? { entries: [] } : jsonSimple(site.asset.url(`compiled/grammar/${ctrl.moduleId}-${ctrl.lang()}.json`)).catch(() => ({
      entries: []
    }))
  ]);
  (_a = ctrl.helpDialog) == null ? void 0 : _a.close();
  ctrl.helpDialog = dlg;
  const valToWord = (val, phonetic) => {
    var _a2;
    return (_a2 = entries.find(
      (entry) => {
        var _a3, _b;
        return ((_a3 = entry.val) != null ? _a3 : entry.tok) === val && (!phonetic || ((_b = entry.tags) == null ? void 0 : _b.includes("phonetic")));
      }
    )) == null ? void 0 : _a2.in;
  };
  dlg.view.querySelectorAll(".val-to-word").forEach((el) => {
    const tryPhonetic = (val) => el.classList.contains("phonetic") && valToWord(val, true) || valToWord(val, false);
    el.innerText = el.innerText.split(",").map((v) => tryPhonetic(v)).join(" ");
  });
  dlg.show();
}
async function openAllPhrasesDialog(ctrl) {
  var _a, _b, _c, _d;
  const all = (_c = (_b = (_a = ctrl.module()) == null ? void 0 : _a.allPhrases()) == null ? void 0 : _b.sort((a, b) => a[0].localeCompare(b[0]))) != null ? _c : [];
  const colCount = Math.min(3, Math.ceil(window.innerWidth / 399));
  const rowCount = Math.ceil(all.length / colCount);
  const rows = [];
  for (let row = 0; row < rowCount; row++) {
    rows.push(document.createElement("tr"));
    for (let index = row; index < all.length; index += rowCount) {
      rows[row].insertCell().textContent = all[index][0];
      rows[row].insertCell().textContent = all[index][1];
    }
  }
  (_d = ctrl.helpDialog) == null ? void 0 : _d.close();
  ctrl.helpDialog = await domDialog({
    closeButton: true,
    class: "help.voice-move-help",
    htmlText: '<table class="big-table"><tbody></tbody></table>',
    insert: [{ nodes: rows, selector: "tbody" }],
    css: [{ key: "voice.move.help" }],
    modal: true,
    easyClose: "clickOutside"
  });
  ctrl.helpDialog.show();
}

export {
  promote,
  PromotionCtrl,
  findTransforms,
  movesTo,
  as,
  spread,
  spreadMap,
  getSpread,
  remove,
  pushMap,
  src,
  dest,
  promo,
  flash,
  renderVoiceBar,
  openHelpDialog,
  openAllPhrasesDialog
};
//# sourceMappingURL=lib.BZRELJLA.js.map
