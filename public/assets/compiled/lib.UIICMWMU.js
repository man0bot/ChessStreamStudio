import {
  Chessground,
  Coords,
  MoveEvent,
  ShowResizeHandle,
  abortable,
  aborted,
  addPointerListeners,
  adjacentSquares,
  berserkableBy,
  bind,
  bindClickAndFocus,
  bishopDir,
  blurIfPrimaryClick,
  boardMenu,
  boolPrefXhrToggle,
  bothPlayersHavePlayed,
  capitalize,
  cmnToggleWrap,
  dataIcon,
  debounce,
  defined,
  diff,
  displayColumns,
  domDialog,
  drawableSwiss,
  elemAt,
  finished,
  h,
  hl,
  isPlayerTurn,
  isSafari,
  isTouchDevice,
  key2pos,
  kingDirNonCastling,
  knightDir,
  licon,
  makeSquare,
  moretimeable,
  onInsert,
  opposite,
  opposite2,
  parseFen,
  pawnDirAdvance,
  pawnDirCapture,
  playable,
  plyColor,
  pos2key,
  pubsub,
  queenDir,
  ratingDiff,
  rematchable,
  repeater,
  replayable,
  resignable,
  rookDir,
  samePiece,
  spinnerVdom,
  squareShiftedVertically,
  squaresBetween,
  storage,
  takebackable,
  text,
  throttle,
  toggle,
  toggleButton,
  uciToMove,
  userAnalysable,
  userLink,
  wsAverageLag
} from "./lib.NXQBKHZD.js";

// ../lib/src/game/clock/clockView.ts
function renderClock(ctrl, color, position, onTheSide2) {
  const millis = ctrl.millisOf(color);
  const isRunning = color === ctrl.times.activeColor;
  const update = (el) => {
    const els = ctrl.elements[color];
    const millis2 = ctrl.millisOf(color);
    const isRunning2 = color === ctrl.times.activeColor;
    els.time = el;
    els.clock = el.parentElement;
    el.innerHTML = formatClockTime(millis2, ctrl.showTenths(millis2), isRunning2);
  };
  const timeHook = {
    insert: (vnode) => update(vnode.elm),
    postpatch: (_, vnode) => update(vnode.elm)
  };
  return hl(
    // the player.color class ensures that when the board is flipped, the clock is redrawn. solves bug where clock
    // would be incorrectly latched to red color: https://github.com/lichess-org/lila/issues/10774
    `div.rclock.rclock-${position}.rclock-${color}`,
    { class: { outoftime: millis <= 0, running: isRunning, emerg: millis < ctrl.emergMs } },
    site.blindMode ? [hl("div.time", { attrs: { role: "timer" }, hook: timeHook })] : [
      ctrl.showBar && ctrl.opts.bothPlayersHavePlayed() ? showBar(ctrl, color) : void 0,
      hl("div.time", { class: { hour: millis > 3600 * 1e3 }, hook: timeHook }),
      onTheSide2(color, position)
    ]
  );
}
var pad2 = (num) => (num < 10 ? "0" : "") + num;
var sepHigh = "<sep>:</sep>";
var sepLow = '<sep class="low">:</sep>';
function parseClockTime(time) {
  const totalSeconds = time / 1e3;
  return {
    millis: Math.floor(time % 1e3),
    seconds: Math.floor(totalSeconds % 60),
    minutes: Math.floor(totalSeconds / 60 % 60),
    hours: Math.floor(totalSeconds / 3600)
  };
}
function formatClockTimeVerbal(time) {
  const { seconds, minutes, hours } = parseClockTime(time);
  const hoursOfDay = hours % 24;
  const days = Math.floor(hours / 24);
  const parts = [];
  if (days > 0) {
    parts.push(i18n.site.nbDays(days));
    if (hoursOfDay > 0) parts.push(i18n.site.nbHours(hoursOfDay));
  } else if (hours > 0) {
    parts.push(i18n.site.nbHours(hours));
    if (minutes > 0) parts.push(i18n.site.nbMinutes(minutes));
  } else {
    if (minutes > 0) parts.push(i18n.site.nbMinutes(minutes));
    if (seconds > 0 || parts.length === 0) parts.push(i18n.site.nbSeconds(seconds));
  }
  return parts.join(" ");
}
function formatClockTime(time, showTenths, isRunning) {
  if (site.blindMode) return formatClockTimeVerbal(time);
  const { millis, seconds, minutes, hours } = parseClockTime(time);
  const sep = isRunning && millis < 500 ? sepLow : sepHigh;
  const baseStr = pad2(minutes) + sep + pad2(seconds);
  if (hours > 0) {
    return pad2(hours) + sepHigh + baseStr;
  } else if (showTenths) {
    let tenthsStr = Math.floor(millis / 100).toString();
    if (!isRunning && time < 1e3) {
      tenthsStr += `<huns>${Math.floor(millis / 10) % 10}</huns>`;
    }
    return `${baseStr}<tenths><sep>.</sep>${tenthsStr}</tenths>`;
  } else {
    return baseStr;
  }
}
function showBar(ctrl, color) {
  const update = (el) => {
    if (el.animate !== void 0) {
      let anim = ctrl.elements[color].barAnim;
      if (!(anim == null ? void 0 : anim.effect) || anim.effect.target !== el) {
        anim = el.animate([{ transform: "scale(1)" }, { transform: "scale(0, 1)" }], {
          duration: ctrl.barTime,
          fill: "both"
        });
        ctrl.elements[color].barAnim = anim;
      }
      const remaining = ctrl.millisOf(color);
      anim.currentTime = ctrl.barTime - remaining;
      if (color === ctrl.times.activeColor) {
        if (remaining > ctrl.barTime) {
          el.style.animationDuration = `${remaining}ms`;
        } else if (remaining > 0) {
          anim.play();
        }
      } else anim.pause();
    } else {
      ctrl.elements[color].bar = el;
      el.style.transform = "scale(" + ctrl.timeRatio(ctrl.millisOf(color)) + ",1)";
    }
  };
  return displayColumns() === 1 ? void 0 : hl("div.bar", {
    class: { berserk: ctrl.opts.hasGoneBerserk(color) },
    hook: {
      insert: (vnode) => update(vnode.elm),
      postpatch: (_, vnode) => update(vnode.elm)
    }
  });
}
function updateElements(clock, els, millis) {
  if (els.time) els.time.innerHTML = formatClockTime(millis, clock.showTenths(millis), true);
  if (els.clock) {
    const cl = els.clock.classList;
    if (millis < clock.emergMs) cl.add("emerg");
    else if (cl.contains("emerg")) cl.remove("emerg");
  }
}

// ../lib/src/game/router.ts
function game(data, color, embed) {
  const id = typeof data === "string" ? data : data.game.id;
  return (embed ? "/embed/" : "/game/") + id + (color ? "/" + color : "");
}

// ../round/src/view/button.ts
function analysisBoardOrientation(data) {
  return data.game.variant.key === "racingKings" ? "white" : data.player.color;
}
function poolUrl(clock, blocking) {
  return "/#pool/" + clock.initial / 60 + "+" + clock.increment + (blocking ? "/" + blocking.id : "");
}
function analysisButton(ctrl) {
  const d = ctrl.data;
  const url = game(d, analysisBoardOrientation(d)) + "#" + ctrl.ply;
  return replayable(d) && hl(
    "a.fbt",
    {
      attrs: { href: url },
      hook: bind(
        "click",
        (e) => {
          if (d.local) {
            d.local.analyse();
            return e.preventDefault();
          }
          if (location.pathname === url.split("#")[0]) location.reload();
        },
        void 0,
        false
      )
    },
    i18n.site.analysis
  );
}
function rematchButtons(ctrl) {
  const d = ctrl.data;
  const me = !!d.player.offeringRematch;
  const disabled = !me && !d.opponent.onGame && (!!d.clock || !d.player.user || !d.opponent.user);
  const them = !!d.opponent.offeringRematch && !disabled;
  if (!rematchable(d)) return [];
  return [
    them && hl(
      "button.rematch-decline",
      {
        attrs: { "data-icon": licon.X, title: i18n.site.decline },
        hook: bind("click", () => ctrl.socket.send("rematch-no"))
      },
      ctrl.nvui ? i18n.site.decline : ""
    ),
    hl(
      "button.fbt.rematch.white",
      {
        class: { me, glowing: them },
        attrs: {
          disabled,
          title: them ? i18n.site.yourOpponentWantsToPlayANewGameWithYou : me ? i18n.site.rematchOfferSent : ""
        },
        hook: bind(
          "click",
          () => {
            const d2 = ctrl.data;
            if (d2.game.rematch) location.href = game(d2.game.rematch, d2.opponent.color);
            else if (d2.player.offeringRematch) {
              d2.player.offeringRematch = false;
              ctrl.socket.send("rematch-no");
            } else if (d2.opponent.onGame || !d2.clock) {
              d2.player.offeringRematch = true;
              if (d2.opponent.onGame) ctrl.socket.send("rematch-yes");
              else if (!disabled && !d2.opponent.onGame) ctrl.challengeRematch();
            }
          },
          ctrl.redraw
        )
      },
      [me ? spinnerVdom() : hl("span", i18n.site.rematch)]
    )
  ];
}
function standard(ctrl, condition, icon, hint, socketMsg, onclick) {
  const enabled = () => !condition || condition(ctrl.data).enabled;
  const hintFn = () => {
    var _a;
    return ((_a = condition == null ? void 0 : condition(ctrl.data)) == null ? void 0 : _a.overrideHint) || hint;
  };
  return hl(
    "button.fbt." + socketMsg,
    {
      attrs: { disabled: !enabled(), ...!ctrl.nvui ? { title: hintFn() } : {} },
      hook: bind("click", () => {
        if (enabled()) onclick ? onclick() : ctrl.socket.sendLoading(socketMsg);
      })
    },
    ctrl.nvui ? [hintFn()] : [hl("span", { attrs: dataIcon(icon) })]
  );
}
function opponentGone(ctrl) {
  var _a;
  const gone = ctrl.opponentGone();
  if ((_a = ctrl.data.game.rules) == null ? void 0 : _a.includes("noClaimWin")) return null;
  return gone === true ? hl("div.suggestion", [
    hl("p", { hook: onSuggestionHook }, i18n.site.opponentLeftChoices),
    hl(
      "button.button.button-green",
      { hook: bind("click", () => ctrl.socket.sendLoading("resign-force")) },
      i18n.site.forceResignation
    ),
    hl(
      "button.button",
      { hook: bind("click", () => ctrl.socket.sendLoading("draw-force")) },
      i18n.site.forceDraw
    )
  ]) : gone !== false && hl(
    "div.suggestion.opponent-left-counter",
    hl("p", i18n.site.opponentLeftCounter.asArray(gone, hl("strong", gone)))
  );
}
var fbtCancel = (f) => hl("button.fbt.no", {
  attrs: { title: i18n.site.cancel, "data-icon": licon.X },
  hook: bind("click", () => f(false))
});
var resignConfirm = (ctrl) => hl("div.act-confirm", [
  hl("button.fbt.yes", {
    attrs: { title: i18n.site.resign, "data-icon": licon.FlagOutline },
    hook: bindClickAndFocus(() => ctrl.resign(true))
  }),
  fbtCancel(ctrl.resign)
]);
var drawConfirm = (ctrl) => hl("div.act-confirm", [
  hl("button.fbt.yes.draw-yes", {
    attrs: { title: i18n.site.offerDraw, "data-icon": licon.OneHalf },
    hook: bindClickAndFocus(() => ctrl.offerDraw(true))
  }),
  fbtCancel(ctrl.offerDraw)
]);
var claimThreefold = (ctrl, condition) => {
  var _a;
  return hl(
    "button.button.draw-yes",
    {
      hook: bind(
        "click",
        () => condition(ctrl.data).enabled ? ctrl.socket.sendLoading("draw-claim") : void 0
      ),
      attrs: {
        title: ((_a = condition(ctrl.data)) == null ? void 0 : _a.overrideHint) || i18n.site.claimADraw,
        disabled: !condition(ctrl.data).enabled
      },
      class: { disabled: !condition(ctrl.data).enabled }
    },
    hl("span", "\xBD")
  );
};
function threefoldSuggestion(ctrl) {
  return ctrl.data.game.threefold && hl("div.suggestion", [hl("p", { hook: onSuggestionHook }, i18n.site.threefoldRepetition)]);
}
function backToTournament(ctrl) {
  var _a;
  const d = ctrl.data;
  return ((_a = d.tournament) == null ? void 0 : _a.running) && hl("div.follow-up", [
    hl(
      "a.text.fbt.strong.glowing",
      {
        attrs: { "data-icon": licon.PlayTriangle, href: "/tournament/" + d.tournament.id },
        hook: bind("click", ctrl.setRedirecting)
      },
      i18n.site.backToTournament
    ),
    hl("form", { attrs: { method: "post", action: "/tournament/" + d.tournament.id + "/withdraw" } }, [
      hl("button.text.fbt.weak", { attrs: dataIcon(licon.Pause) }, i18n.site.pause)
    ]),
    analysisButton(ctrl)
  ]);
}
function backToSwiss(ctrl) {
  var _a;
  const d = ctrl.data;
  return ((_a = d.swiss) == null ? void 0 : _a.running) && hl("div.follow-up", [
    hl(
      "a.text.fbt.strong.glowing",
      {
        attrs: { "data-icon": licon.PlayTriangle, href: "/swiss/" + d.swiss.id },
        hook: bind("click", ctrl.setRedirecting)
      },
      i18n.site.backToTournament
    ),
    analysisButton(ctrl)
  ]);
}
function moretime(ctrl) {
  return moretimeable(ctrl.data) && hl("button.moretime", {
    attrs: {
      type: "button",
      title: ctrl.data.clock ? i18n.site.giveNbSeconds(ctrl.data.clock.moretime) : i18n.preferences.giveMoreTime,
      "data-icon": licon.PlusButton
    },
    hook: bind("click", ctrl.socket.moreTime)
  });
}
function followUp(ctrl) {
  const d = ctrl.data;
  const rematchable2 = !d.game.rematch && (finished(d) || aborted(d) && (!d.game.rated || !["lobby", "pool"].includes(d.game.source))) && !d.tournament && !d.simul && !d.swiss && !d.game.boosted;
  const newable = (finished(d) || aborted(d)) && ["lobby", "pool", "local"].includes(d.game.source);
  const rematchZone = rematchable2 || d.game.rematch ? rematchButtons(ctrl) : [];
  return hl("div.follow-up", [
    rematchZone,
    d.tournament && hl("a.fbt", { attrs: { href: "/tournament/" + d.tournament.id } }, i18n.site.viewTournament),
    d.swiss && hl("a.fbt", { attrs: { href: "/swiss/" + d.swiss.id } }, i18n.site.viewTournament),
    newable && hl(
      "button.fbt.new-opponent",
      {
        hook: bind("click", () => {
          var _a;
          if (d.game.source === "local") (_a = d.local) == null ? void 0 : _a.newOpponent();
          else if (d.game.source === "pool") location.href = poolUrl(d.clock, d.opponent.user);
          else location.href = "/?hook_like=" + d.game.id;
        })
      },
      i18n.site.newOpponent
    ),
    analysisButton(ctrl)
  ]);
}
function watcherFollowUp(ctrl) {
  const d = ctrl.data;
  const content = [
    d.game.rematch && hl(
      "a.fbt.text",
      { attrs: { href: `/game/${d.game.rematch}/${d.opponent.color}` } },
      i18n.site.viewRematch
    ),
    d.tournament && hl("a.fbt", { attrs: { href: "/tournament/" + d.tournament.id } }, i18n.site.viewTournament),
    d.swiss && hl("a.fbt", { attrs: { href: "/swiss/" + d.swiss.id } }, i18n.site.viewTournament),
    analysisButton(ctrl)
  ];
  return content.find((x) => !!x) && hl("div.follow-up", content);
}
var onSuggestionHook = onInsert((el) => pubsub.emit("round.suggestion", el.textContent));

// ../round/src/corresClock/corresClockView.ts
var prefixInteger = (num, length) => (num / Math.pow(10, length)).toFixed(length).slice(2);
var bold = (x) => `<b>${x}</b>`;
function formatClockTime2(time) {
  const date = new Date(time);
  const minutes = prefixInteger(date.getUTCMinutes(), 2);
  const seconds = prefixInteger(date.getSeconds(), 2);
  let hours;
  let str = "";
  if (time >= 86400 * 1e3) {
    const days = date.getUTCDate() - 1;
    hours = date.getUTCHours();
    str += (days === 1 ? i18n.site.oneDay : i18n.site.nbDays(days)) + " ";
    if (hours !== 0) str += i18n.site.nbHours(hours);
  } else if (time >= 3600 * 1e3) {
    hours = date.getUTCHours();
    str += bold(prefixInteger(hours, 2)) + ":" + bold(minutes);
  } else {
    str += bold(minutes) + ":" + bold(seconds);
  }
  return str;
}
function corresClockView_default(ctrl, color, position, runningColor) {
  const millis = ctrl.millisOf(color);
  const update = (el) => {
    el.innerHTML = site.blindMode ? formatClockTimeVerbal(millis) : formatClockTime2(millis);
  };
  const isPlayer = ctrl.root.data.player.color === color;
  const direction = document.dir === "rtl" && millis < 86400 * 1e3 ? "ltr" : void 0;
  return hl(
    "div.rclock.rclock-correspondence.rclock-" + position,
    { class: { outoftime: millis <= 0, running: runningColor === color } },
    [
      ctrl.data.showBar && hl("div.bar", [hl("span", { attrs: { style: `width: ${ctrl.timePercent(color)}%` } })]),
      hl("div.time", {
        attrs: direction && { style: `direction: ${direction}` },
        hook: {
          ...onInsert(update),
          postpatch: (_, vnode) => update(vnode.elm)
        }
      }),
      !isPlayer && moretime(ctrl.root)
    ]
  );
}

// ../round/src/util.ts
function parsePossibleMoves(dests) {
  const dec = /* @__PURE__ */ new Map();
  if (!dests) return dec;
  if (typeof dests === "string")
    for (const ds of dests.split(" ")) {
      dec.set(ds.slice(0, 2), ds.slice(2).match(/.{2}/g) || []);
    }
  else for (const k in dests) dec.set(k, dests[k].match(/.{2}/g) || []);
  return dec;
}
var firstPly = (d) => d.steps[0].ply;
var lastPly = (d) => lastStep(d).ply;
var lastStep = (d) => d.steps[d.steps.length - 1];
var plyStep = (d, ply) => d.steps[ply - firstPly(d)];
var upgradeServerData = (d) => {
  if (d.correspondence) d.correspondence.showBar = d.pref.clockBar;
  if (["horde", "crazyhouse"].includes(d.game.variant.key)) d.pref.showCaptured = false;
  if (d.expiration) d.expiration.movedAt = Date.now() - d.expiration.idleMillis;
};

// ../lib/src/chessgroundResize.ts
function resizeHandle(els, pref, ply, visible) {
  if (pref === ShowResizeHandle.Never) return;
  const el = document.createElement("cg-resize");
  els.container.appendChild(el);
  const startResize = (start) => {
    start.preventDefault();
    const mousemoveEvent = start.type === "touchstart" ? "touchmove" : "mousemove";
    const mouseupEvent = start.type === "touchstart" ? "touchend" : "mouseup";
    const startPos = eventPosition(start);
    const initialZoom = parseInt(window.getComputedStyle(document.body).getPropertyValue("---zoom"));
    let zoom = initialZoom;
    const saveZoom = debounce(() => text(`/pref/zoom?v=${zoom}`, { method: "post" }), 700);
    const resize = (move) => {
      const pos = eventPosition(move);
      const delta = pos[0] - startPos[0] + pos[1] - startPos[1];
      zoom = Math.round(Math.min(100, Math.max(0, initialZoom + delta / 10)));
      document.body.style.setProperty("---zoom", zoom.toString());
      window.dispatchEvent(new Event("resize"));
      saveZoom();
    };
    document.body.classList.add("resizing");
    document.addEventListener(mousemoveEvent, resize);
    document.addEventListener(
      mouseupEvent,
      () => {
        document.removeEventListener(mousemoveEvent, resize);
        document.body.classList.remove("resizing");
      },
      { once: true }
    );
  };
  el.addEventListener("touchstart", startResize, { passive: false });
  el.addEventListener("mousedown", startResize, { passive: false });
  if (pref === ShowResizeHandle.OnlyAtStart) {
    const toggle2 = (ply2) => el.classList.toggle("none", visible ? !visible(ply2) : ply2 >= 2);
    toggle2(ply);
    pubsub.on("ply", toggle2);
  }
}
function eventPosition(e) {
  var _a;
  if (e.clientX || e.clientX === 0) return [e.clientX, e.clientY];
  if ((_a = e.targetTouches) == null ? void 0 : _a[0]) return [e.targetTouches[0].clientX, e.targetTouches[0].clientY];
  return void 0;
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/glyph.js
var glyphStacktoPx = (maxGlyphs2, stack) => ({
  x: 71 - stack % maxGlyphs2 * 28,
  y: -12
});
var makeComposeGlyph = (maxGlyphs2) => (fill, path) => (stackedNumber) => {
  const { x, y } = glyphStacktoPx(maxGlyphs2, stackedNumber);
  return `<defs><filter id="a"><feDropShadow dx="4" dy="7" flood-opacity=".5" stdDeviation="5"/></filter></defs><g transform="matrix(.4 0 0 .4 ${x} ${y})"><circle cx="50" cy="50" r="50" fill="${fill}" filter="url(#a)"/>${path}</g>`;
};
var glyphToSvg = (maxGlyphs2) => {
  const composeGlyph = makeComposeGlyph(maxGlyphs2);
  const whiteIsWinning = composeGlyph("#bbb", '<path fill="none" stroke="#fff" stroke-width="7" d="M29 27v46M6 50h46m8 0h36"/>');
  const blackIsWinning = composeGlyph("#333", '<path fill="none" stroke="#fff" stroke-width="8" d="M71 27v46m23-23H48m-8 0H4"/>');
  return {
    // Inaccuracy
    "?!": composeGlyph("#56b4e9", '<path fill="#fff" d="M37.734 21.947c-3.714 0-7.128.464-10.242 1.393-3.113.928-6.009 2.13-8.685 3.605l4.343 8.766c2.35-1.202 4.644-2.157 6.883-2.867a22.366 22.366 0 0 1 6.799-1.065c2.294 0 4.07.464 5.326 1.393 1.311.874 1.967 2.186 1.967 3.933 0 1.748-.546 3.277-1.639 4.588-1.038 1.257-2.786 2.758-5.244 4.506-2.786 2.021-4.751 3.961-5.898 5.819-1.147 1.857-1.721 4.15-1.721 6.88v2.952h10.568v-2.377c0-1.147.137-2.103.41-2.868.328-.764.93-1.557 1.803-2.376.874-.82 2.104-1.803 3.688-2.95 2.13-1.584 3.906-3.058 5.326-4.424 1.42-1.42 2.485-2.95 3.195-4.59.71-1.638 1.065-3.576 1.065-5.816 0-4.206-1.584-7.675-4.752-10.406-3.114-2.731-7.51-4.096-13.192-4.096zm24.745.819 2.048 39.084h9.75l2.047-39.084zM35.357 68.73c-1.966 0-3.632.52-4.998 1.557-1.365.983-2.047 2.732-2.047 5.244 0 2.404.682 4.152 2.047 5.244 1.366 1.038 3.032 1.557 4.998 1.557 1.912 0 3.55-.519 4.916-1.557 1.366-1.092 2.05-2.84 2.05-5.244 0-2.512-.684-4.26-2.05-5.244-1.365-1.038-3.004-1.557-4.916-1.557zm34.004 0c-1.966 0-3.632.52-4.998 1.557-1.365.983-2.049 2.732-2.049 5.244 0 2.404.684 4.152 2.05 5.244 1.365 1.038 3.03 1.557 4.997 1.557 1.912 0 3.55-.519 4.916-1.557 1.366-1.092 2.047-2.84 2.047-5.244 0-2.512-.681-4.26-2.047-5.244-1.365-1.038-3.004-1.557-4.916-1.557z"/>'),
    // Mistake
    "?": composeGlyph("#e69f00", '<path fill="#fff" d="M40.436 60.851q0-4.66 1.957-7.83 1.958-3.17 6.712-6.619 4.195-2.983 5.967-5.127 1.864-2.237 1.864-5.22 0-2.983-2.237-4.475-2.144-1.585-6.06-1.585-3.915 0-7.737 1.212t-7.83 3.263l-4.941-9.975q4.568-2.517 9.881-4.101 5.314-1.585 11.653-1.585 9.695 0 15.008 4.661 5.407 4.661 5.407 11.839 0 3.822-1.212 6.619-1.212 2.796-3.635 5.22-2.424 2.33-6.06 5.034-2.703 1.958-4.195 3.356-1.491 1.398-2.05 2.703-.467 1.305-.467 3.263v2.703H40.436zm-1.492 18.924q0-4.288 2.33-5.966 2.331-1.771 5.687-1.771 3.263 0 5.594 1.771 2.33 1.678 2.33 5.966 0 4.102-2.33 5.966-2.331 1.772-5.594 1.772-3.356 0-5.686-1.772-2.33-1.864-2.33-5.966z"/>'),
    // Blunder
    "??": composeGlyph("#df5353", '<path fill="#fff" d="M31.8 22.22c-3.675 0-7.052.46-10.132 1.38-3.08.918-5.945 2.106-8.593 3.565l4.298 8.674c2.323-1.189 4.592-2.136 6.808-2.838a22.138 22.138 0 0 1 6.728-1.053c2.27 0 4.025.46 5.268 1.378 1.297.865 1.946 2.16 1.946 3.89s-.541 3.242-1.622 4.539c-1.027 1.243-2.756 2.73-5.188 4.458-2.756 2-4.7 3.918-5.836 5.755-1.134 1.837-1.702 4.107-1.702 6.808v2.92h10.457v-2.35c0-1.135.135-2.082.406-2.839.324-.756.918-1.54 1.783-2.35.864-.81 2.079-1.784 3.646-2.918 2.107-1.568 3.863-3.026 5.268-4.376 1.405-1.405 2.46-2.92 3.162-4.541.703-1.621 1.054-3.54 1.054-5.755 0-4.161-1.568-7.592-4.702-10.294-3.08-2.702-7.43-4.052-13.05-4.052zm38.664 0c-3.675 0-7.053.46-10.133 1.38-3.08.918-5.944 2.106-8.591 3.565l4.295 8.674c2.324-1.189 4.593-2.136 6.808-2.838a22.138 22.138 0 0 1 6.728-1.053c2.27 0 4.026.46 5.269 1.378 1.297.865 1.946 2.16 1.946 3.89s-.54 3.242-1.62 4.539c-1.027 1.243-2.757 2.73-5.189 4.458-2.756 2-4.7 3.918-5.835 5.755-1.135 1.837-1.703 4.107-1.703 6.808v2.92h10.457v-2.35c0-1.135.134-2.082.404-2.839.324-.756.918-1.54 1.783-2.35.865-.81 2.081-1.784 3.648-2.918 2.108-1.568 3.864-3.026 5.269-4.376 1.405-1.405 2.46-2.92 3.162-4.541.702-1.621 1.053-3.54 1.053-5.755 0-4.161-1.567-7.592-4.702-10.294-3.08-2.702-7.43-4.052-13.05-4.052zM29.449 68.504c-1.945 0-3.593.513-4.944 1.54-1.351.973-2.027 2.703-2.027 5.188 0 2.378.676 4.108 2.027 5.188 1.35 1.027 3 1.54 4.944 1.54 1.892 0 3.512-.513 4.863-1.54 1.35-1.08 2.026-2.81 2.026-5.188 0-2.485-.675-4.215-2.026-5.188-1.351-1.027-2.971-1.54-4.863-1.54zm38.663 0c-1.945 0-3.592.513-4.943 1.54-1.35.973-2.026 2.703-2.026 5.188 0 2.378.675 4.108 2.026 5.188 1.351 1.027 2.998 1.54 4.943 1.54 1.891 0 3.513-.513 4.864-1.54 1.351-1.08 2.027-2.81 2.027-5.188 0-2.485-.676-4.215-2.027-5.188-1.35-1.027-2.973-1.54-4.864-1.54z"/>'),
    // Interesting move
    "!?": composeGlyph("#ea45d8", '<path fill="#fff" d="M60.823 58.9q0-4.098 1.72-6.883 1.721-2.786 5.9-5.818 3.687-2.622 5.243-4.506 1.64-1.966 1.64-4.588t-1.967-3.933q-1.885-1.393-5.326-1.393t-6.8 1.065q-3.36 1.065-6.883 2.868l-4.343-8.767q4.015-2.212 8.685-3.605 4.67-1.393 10.242-1.393 8.521 0 13.192 4.097 4.752 4.096 4.752 10.405 0 3.36-1.065 5.818-1.066 2.458-3.196 4.588-2.13 2.048-5.326 4.424-2.376 1.72-3.687 2.95-1.31 1.229-1.802 2.376-.41 1.147-.41 2.868v2.376h-10.57zm-1.311 16.632q0-3.77 2.048-5.244 2.049-1.557 4.998-1.557 2.868 0 4.916 1.557 2.049 1.475 2.049 5.244 0 3.605-2.049 5.244-2.048 1.556-4.916 1.556-2.95 0-4.998-1.556-2.048-1.64-2.048-5.244zM36.967 61.849h-9.75l-2.049-39.083h13.847zM25.004 75.532q0-3.77 2.049-5.244 2.048-1.557 4.998-1.557 2.867 0 4.916 1.557 2.048 1.475 2.048 5.244 0 3.605-2.048 5.244-2.049 1.556-4.916 1.556-2.95 0-4.998-1.556-2.049-1.64-2.049-5.244z" vector-effect="non-scaling-stroke"/>'),
    // Good move
    "!": composeGlyph("#22ac38", '<path fill="#fff" d="M54.967 62.349h-9.75l-2.049-39.083h13.847zM43.004 76.032q0-3.77 2.049-5.244 2.048-1.557 4.998-1.557 2.867 0 4.916 1.557 2.048 1.475 2.048 5.244 0 3.605-2.048 5.244-2.049 1.556-4.916 1.556-2.95 0-4.998-1.556-2.049-1.64-2.049-5.244z" vector-effect="non-scaling-stroke"/>'),
    // Brilliant move
    "!!": composeGlyph("#168226", '<path fill="#fff" d="M71.967 62.349h-9.75l-2.049-39.083h13.847zM60.004 76.032q0-3.77 2.049-5.244 2.048-1.557 4.998-1.557 2.867 0 4.916 1.557 2.048 1.475 2.048 5.244 0 3.605-2.048 5.244-2.049 1.556-4.916 1.556-2.95 0-4.998-1.556-2.049-1.64-2.049-5.244zM37.967 62.349h-9.75l-2.049-39.083h13.847zM26.004 76.032q0-3.77 2.049-5.244 2.048-1.557 4.998-1.557 2.867 0 4.916 1.557 2.048 1.475 2.048 5.244 0 3.605-2.048 5.244-2.049 1.556-4.916 1.556-2.95 0-4.998-1.556-2.049-1.64-2.049-5.244z" vector-effect="non-scaling-stroke"/>'),
    // Correct move in a puzzle
    "\u2713": composeGlyph("#22ac38", '<path fill="#fff" d="M87 32.8q0 2-1.4 3.2L51 70.6 44.6 77q-1.7 1.3-3.4 1.3-1.8 0-3.1-1.3L14.3 53.3Q13 52 13 50q0-2 1.3-3.2l6.4-6.5Q22.4 39 24 39q1.9 0 3.2 1.3l14 14L72.7 23q1.3-1.3 3.2-1.3 1.6 0 3.3 1.3l6.4 6.5q1.3 1.4 1.3 3.4z"/>'),
    // Incorrect move in a puzzle
    "\u2717": composeGlyph("#df5353", '<path fill="#fff" d="M79.4 68q0 1.8-1.4 3.2l-6.7 6.7q-1.4 1.4-3.5 1.4-1.9 0-3.3-1.4L50 63.4 35.5 78q-1.4 1.4-3.3 1.4-2 0-3.5-1.4L22 71.2q-1.4-1.4-1.4-3.3 0-1.7 1.4-3.5L36.5 50 22 35.4Q20.6 34 20.6 32q0-1.7 1.4-3.5l6.7-6.5q1.2-1.4 3.5-1.4 2 0 3.3 1.4L50 36.6 64.5 22q1.2-1.4 3.3-1.4 2.3 0 3.5 1.4l6.7 6.5q1.4 1.8 1.4 3.5 0 2-1.4 3.3L63.5 49.9 78 64.4q1.4 1.8 1.4 3.5z"/>'),
    // 1st repetition when a game ends in 3 or 5fold repetition
    "\u2460": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke-linejoin="round" transform="translate(-98.385 -141.885)"><text xml:space="preserve" x="134.688" y="212.334" fill="#fff" stroke="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start"><tspan x="134.688" y="212.334" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">1</tspan></text><path fill="none" stroke="#fff" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M138.401 228.14a37.605 37.605 0 0 1-27.27-41.37 37.605 37.605 0 0 1 37.414-32.489 37.605 37.605 0 0 1 37.137 32.804 37.605 37.605 0 0 1-27.62 41.139"/></g>`),
    // 2nd repetition when a game ends in 3 or 5fold repetition
    "\u2461": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke="#fff" stroke-linejoin="round"><text xml:space="preserve" x="133.23" y="212.334" fill="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start" transform="translate(-98.385 -141.885)"><tspan x="133.23" y="212.334" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">2</tspan></text><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M184.254 203.178a37.605 37.605 0 0 1-35.545 26.31 37.605 37.605 0 0 1-35.993-25.694" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M111.104 186.968a37.605 37.605 0 0 1 36.82-32.684 37.605 37.605 0 0 1 37.611 31.77" transform="translate(-98.385 -141.885)"/></g>`),
    // 3rd repetition when a game ends in 3 or 5fold repetition
    "\u2462": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke="#fff" stroke-linejoin="round"><text xml:space="preserve" x="132.66" y="211.973" fill="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start" transform="translate(-98.385 -141.885)"><tspan x="132.66" y="211.973" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">3</tspan></text><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M113.523 205.982a37.605 37.605 0 0 1 1.385-31.225 37.605 37.605 0 0 1 24.512-19.392" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M173.971 219.444a37.605 37.605 0 0 1-50.362.73" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M155.897 155.039a37.605 37.605 0 0 1 25.473 18.788 37.605 37.605 0 0 1 2.104 31.582" transform="translate(-98.385 -141.885)"/></g>`),
    // 4th repetition when a game ends in 3 or 5fold repetition
    "\u2463": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke="#fff" stroke-linejoin="round"><text xml:space="preserve" x="133.577" y="212.251" fill="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start" transform="translate(-98.385 -141.885)"><tspan x="133.577" y="212.251" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">4</tspan></text><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M116.892 212.435a37.605 37.605 0 0 1-1.568-38.467" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M126.122 161.58a37.605 37.605 0 0 1 41.57-1.964" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M179.944 171.436a37.605 37.605 0 0 1 2.054 37.31" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M169.252 223.17a37.605 37.605 0 0 1-41.083.424" transform="translate(-98.385 -141.885)"/></g>`),
    // 5th repetition when a game ends in 3 or 5fold repetition
    "\u2464": composeGlyph("#6e7781", `<defs><marker id="b" markerHeight="2.286" markerWidth="1.226" orient="auto" preserveAspectRatio="xMidYMid" refX=".613" refY="1.143" viewBox="0 0 1.226 2.286"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".068" d="M60.547 143.301c.08-1.166.131-1.428.291-1.515.103-.056.283.033.61.301.291.24 1.062.949 1.886 1.735.608.58.868.82 1.058.978.099.082.236.207.305.278.207.212.428.574.495.81l.029.098-.063.091c-.211.306-1.015 1.106-2.592 2.578-1.122 1.046-1.511 1.353-1.719 1.354-.24 0-.299-.25-.36-1.524-.027-.559-.027-.803-.005-2.615.022-1.689.031-2.087.065-2.569z" transform="matrix(.25424 0 0 .27515 -15.365 -38.999)"/></marker><marker id="c" markerHeight="1.016" markerWidth=".681" orient="auto" preserveAspectRatio="xMidYMid" refX=".34" refY=".508" viewBox="0 0 .681 1.016"><path fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width=".023" d="M.67.018C.01.01.671.01.011.013c.007.06.052.068.171.185A.592.592 0 0 1 .32.446c.023.068-.068.205-.162.3C.105.797.036.954.018 1l.648.004z"/></marker></defs><g stroke="#fff" stroke-linejoin="round"><text xml:space="preserve" x="132.521" y="211.625" fill="#fff" stroke-width="4.622" font-family="Arial" font-size="56.9" font-weight="400" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal;text-align:start" transform="translate(-98.385 -141.885)"><tspan x="132.521" y="211.625" style="-inkscape-font-specification:'Arial,Normal';font-variant-ligatures:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-east-asian:normal">5</tspan></text><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M156.895 155.256a37.605 37.605 0 0 1 24.718 19.021" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M185.859 188.747a37.605 37.605 0 0 1-8.564 27.187" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M166.31 224.943a37.605 37.605 0 0 1-34.413.74" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M121.307 217.979a37.605 37.605 0 0 1-10.525-26.443" transform="translate(-98.385 -141.885)"/><path fill="none" stroke-width="9.791" marker-end="url(#b)" marker-start="url(#c)" d="M114.093 176.455a37.605 37.605 0 0 1 23.563-20.611" transform="translate(-98.385 -141.885)"/></g>`),
    // Only move
    "\u25A1": composeGlyph("#a04048", '<path stroke="#fff" stroke-width="7" fill="none" d="M30,30 H70 V70 H30 z"/>'),
    // Zugzwang
    "\u2A00": composeGlyph("#9171f2", '<circle stroke="#fff" stroke-width="7" fill="none" cx="50" cy="50" r="45"/><circle stroke="#fff" stroke-width="7" fill="none" cx="50" cy="50" r="4"/>'),
    // Equal position
    "=": composeGlyph("#82c2ef", '<path stroke="#fff" stroke-width="7" fill="none" d="M 27,40 h 46 M 27,60 h 46"/>'),
    // Unclear position
    "\u221E": composeGlyph("#f5918f", '<path stroke="#fff" stroke-width="7" fill="none" d="M 40,40 A 14.14 14.14 0 1 0 40,60 L 60,40 A 14.14 14.14 0 1 1 60,60 L 40,40"/>'),
    // White is slightly better
    "\u2A72": composeGlyph("#999", '<path fill="none" stroke="#fff" stroke-width="7" d="M50 51V5M27 28h46M27 64h46M27 78h46"/>'),
    // Black is slightly better
    "\u2A71": composeGlyph("#555", '<path fill="none" stroke="#fff" stroke-width="7" d="M50 49v46M27 72h46M27 36h46M27 22h46"/>'),
    // White is better
    "\xB1": composeGlyph("#aaa", '<path fill="none" stroke="#fff" stroke-width="7" d="M50 59V13M27 36h46M27 72h46"/>'),
    // Black is better
    "\u2213": composeGlyph("#444", '<path fill="none" stroke="#fff" stroke-width="7" d="M50 41v46M27 64h46M27 28h46"/>'),
    // White is winning
    "+\u2212": whiteIsWinning,
    "+-": whiteIsWinning,
    // Black is winning
    "\u2212+": blackIsWinning,
    "-+": blackIsWinning,
    // Novelty
    N: composeGlyph("#90c290", '<path fill="#fff" d="M21.7 85.7V14.3h10.4l38.1 59.1h.4q-.1-1.6-.25-4.8-.15-3.2-.3-7t-.15-7V14.3h8.4v71.4H67.8L29.6 26.4h-.4q.3 3.5.55 8.7.25 5.2.25 10.7v39.9h-8.3"/>'),
    // Development
    "\u2191\u2191": composeGlyph("#c87e9d", '<path fill="#fff" d="M32 29.2q-6.6 3.5-14.8 7.3v-4.4q9.3-8 13.7-16.7h2.2q4.4 8.7 13.7 16.7v4.4q-8.2-3.8-14.8-7.3v55.4m36-55.4q-6.6 3.5-14.8 7.3v-4.4q9.3-8 13.7-16.7h2.2q4.4 8.7 13.7 16.7v4.4q-8.2-3.8-14.8-7.3v55.4"/><path fill="none" stroke="#fff" stroke-width="7" d="M32 29.2v55.4m36-55.4v55.4"/>'),
    // Initiative
    "\u2191": composeGlyph("#2660a4", '<path fill="#fff" d="M50 29.2q-6.6 3.5-14.8 7.3v-4.4q9.3-8 13.7-16.7h2.2q4.4 8.7 13.7 16.7v4.4q-8.2-3.8-14.8-7.3"/><path fill="none" stroke="#fff" stroke-width="7" d="M50 29.2v55.4"/>'),
    // Attack
    "\u2192": composeGlyph("#fb0e3d", '<path fill="#fff" d="M70.8 50q-3.5 6.6-7.3 14.8h4.4q8-9.3 16.7-13.7v-2.2q-8.7-4.4-16.7-13.7h-4.4q3.8 8.2 7.3 14.8"/><path fill="none" stroke="#fff" stroke-width="7" d="M15.4 50h55.4"/>'),
    // Counterplay
    "\u21C6": composeGlyph("#ff784f", '<path fill="#fff" d="M32.1 48.4q-8-9.3-16.7-14.8 8.7-5.5 16.7-14.8h4.4q-3.8 8.2-7.3 14.8 3.5 6.6 7.3 14.8h-4.4m38.7 18q-3.5-6.6-7.3-14.8h4.4q8 9.3 16.7 13.7v2.2q-8.7 4.4-16.7 13.7h-4.4q3.8-8.2 7.3-14.8"/><path fill="none" stroke="#fff" stroke-width="7" d="M29.2 33.6H80M20 66.4h50.8"/>'),
    // Time trouble
    "\u2295": composeGlyph("#c2095a", '<circle cx="50" cy="50" r="25" fill="none" stroke="#fff" stroke-width="7"/><path fill="none" stroke="#fff" stroke-width="7" d="M50 25v50M25 50h50"/>'),
    // With compensation
    "=\u221E": composeGlyph("#180aae", '<path fill="none" stroke="#fff" stroke-width="7" d="M10 42h36M10 58h36m24-15.05a10 10 0 1 0 0 14.1l5-14.1a10 10 0 1 1 0 14.1l-5-14.1"/>'),
    // With the idea
    "\u2206": composeGlyph("#c8c831", '<path fill="#fff" d="M22.95 85.7v-5.5l22.5-65.9h9l22.6 66v5.4h-54.1m9.6-7.9h34.6l-12.5-37.2q-3.3-9.9-4.8-16.5-1.3 4.9-2.4 8.9-1.1 4-2.2 7.2l-12.7 37.6"/>')
  };
};
var analysisGlyphs = (maxGlyphs2) => {
  const composeGlyph = makeComposeGlyph(maxGlyphs2);
  return {
    pin: composeGlyph("#333", '<path fill="#fff" d="M31 21V28L37 30 34 47 27 50V57H45V77L50 86 55 77V57H73V50L66 47 63 30 69 28V21Z"/>'),
    undefended: composeGlyph("#df5353", '<path fill="#fff" d="M50 17 80 27v25c0 25-30 36-30 36S20 77 20 52V27ZM44 51 34 61 40 67 50 57 60 67 66 61 56 51 66 41 60 35 50 45 40 35 34 41Z"/>'),
    checkable: composeGlyph("#2660a4", '<path fill="#fff" d="M46 28H54V46H72V54H54V72H46V54H28V46H46Z"/>'),
    trapped: composeGlyph("#df5353", '<path fill="#fff" fill-rule="evenodd" d="M32 46V36A18 18 0 0 1 68 36V46H76V82H24V46ZM40 46H60V36A10 10 0 0 0 40 36ZM55 59A1 1 0 0 0 45 59V72H55Z"/>')
  };
};
var endgameGlyphs = (maxGlyphs2) => {
  const composeGlyph = makeComposeGlyph(maxGlyphs2);
  return {
    mate: composeGlyph("#df5353", '<path fill="none" stroke="#fff" stroke-width="8" d="M38 18 33 82M62 18l-5 64M20 40h60M18 62h60"/>'),
    resign: composeGlyph("#df5353", '<path fill="#fff" transform="translate(10 10) scale(.8)" d="M20 14h8v72h-8zm8 4h45c4 0 6 3 3 6l-9 19 9 19c3 3 1 6-3 6H28z"/>'),
    abandoned: composeGlyph("#df5353", '<path fill="#fff" transform="translate(11 11) scale(.78)" d="M18 12h10v76H18zm10 0h28v10H28zm0 66h28v10H28zM47 42h25L62 32l7-7 23 24-23 24-7-7 10-10H47z"/>'),
    outoftime: composeGlyph("#df5353", '<circle cx="50" cy="50" r="32" fill="none" stroke="#fff" stroke-width="8"/><path fill="#fff" d="M46 30h8v22h-8zm0 18h20v8H46z"/>'),
    unknown: composeGlyph("#df5353", '<path fill="#fff" transform="translate(10 10) scale(.8)" d="M18 18h12l20 20 20-20h12v12L62 50l20 20v12H70L50 62 30 82H18V70l20-20L18 30z"/>'),
    draw: composeGlyph("#82c2ef", '<path fill="#fff" transform="translate(10 10) scale(.8)" d="M18 27h64v12H18zm0 34h64v12H18z"/>'),
    stalemate: composeGlyph("#82c2ef", '<path fill="none" stroke="#fff" stroke-width="9" d="M31 48v-9c0-11 8-19 19-19s19 8 19 19v9"/><path fill="#fff" d="M24 43h52v38H24z"/><circle cx="50" cy="59" r="4" fill="#82c2ef"/><path fill="#82c2ef" d="M47 60h6v12h-6z"/>')
  };
};

// ../lib/src/game/glyphs.ts
var maxGlyphs = 4;
var glyphToSvg2 = glyphToSvg(maxGlyphs);
var analysisGlyphs2 = analysisGlyphs(maxGlyphs);
var endgameGlyphs2 = endgameGlyphs(maxGlyphs);

// ../lib/src/game/endgame.ts
var glyphRoles = ["king", "queen", "rook", "bishop", "knight", "pawn"];
function findGlyphSquare(fen, color) {
  const square = parseFen(fen).unwrap(
    (setup) => glyphRoles.map((role) => setup.board.pieces(color, role).first()).find((sq) => sq !== void 0),
    (_) => void 0
  );
  return square === void 0 ? void 0 : makeSquare(square);
}
var loserGlyph = (status2) => status2 === "mate" ? "mate" : status2 === "resign" ? "resign" : status2 === "timeout" ? "abandoned" : status2 === "outoftime" ? "outoftime" : "unknown";
var drawGlyph = (status2) => status2 === "stalemate" ? "stalemate" : status2 === "draw" || status2 === "insufficientMaterialClaim" || status2 === "outoftime" || status2 === "timeout" ? "draw" : void 0;
function endgameShapes(fen, winner, status2) {
  if (status2 === "aborted" || status2 === "noStart") return [];
  const shapes = [];
  const add = (color, glyph) => {
    const square = findGlyphSquare(fen, color);
    if (square)
      shapes.push({
        orig: square,
        brush: "",
        customSvg: { html: endgameGlyphs2[glyph](0), center: "orig" }
      });
  };
  if (winner) {
    add(opposite2(winner), loserGlyph(status2));
  } else {
    const glyph = drawGlyph(status2);
    if (glyph) {
      add("white", glyph);
      add("black", glyph);
    }
  }
  return shapes;
}

// ../round/src/premove.ts
var Premove = class {
  constructor(variant, rookCastle) {
    this.variant = variant;
    this.rookCastle = rookCastle;
    this.isDestOccupiedByFriendly = (ctx) => ctx.friendlies.has(ctx.dest.key);
    this.isDestOccupiedByEnemy = (ctx) => ctx.enemies.has(ctx.dest.key);
    this.anyPieceBetween = (orig, dest, pieces) => squaresBetween(...orig, ...dest).some((s) => pieces.has(s));
    this.canEnemyPawnAdvanceToSquare = (pawnStart, dest, ctx) => {
      const piece = ctx.enemies.get(pawnStart);
      if ((piece == null ? void 0 : piece.role) !== "pawn") return false;
      const step = piece.color === "white" ? 1 : -1;
      const startPos = key2pos(pawnStart);
      const destPos = key2pos(dest);
      return pawnDirAdvance(...startPos, ...destPos, piece.color === "white") && !this.anyPieceBetween(startPos, [destPos[0], destPos[1] + step], ctx.allPieces);
    };
    this.canEnemyPawnCaptureOnSquare = (pawnStart, dest, ctx) => {
      const enemyPawn = ctx.enemies.get(pawnStart);
      return (enemyPawn == null ? void 0 : enemyPawn.role) === "pawn" && pawnDirCapture(...key2pos(pawnStart), ...key2pos(dest), enemyPawn.color === "white") && (ctx.friendlies.has(dest) || this.canBeCapturedBySomeEnemyEnPassant(
        ctx,
        squareShiftedVertically(dest, enemyPawn.color === "white" ? -1 : 1)
      ));
    };
    this.canSomeEnemyPawnAdvanceToDest = (ctx) => [...ctx.enemies.keys()].some((key) => this.canEnemyPawnAdvanceToSquare(key, ctx.dest.key, ctx));
    this.isDestControlledByEnemy = (ctx, pieceRolesExclude, specificEnemies) => {
      const square = ctx.dest.pos;
      return [...specificEnemies != null ? specificEnemies : ctx.enemies].some(([key, piece]) => {
        const piecePos = key2pos(key);
        return !(pieceRolesExclude == null ? void 0 : pieceRolesExclude.includes(piece.role)) && (piece.role === "pawn" && pawnDirCapture(...piecePos, ...square, piece.color === "white") || piece.role === "knight" && knightDir(...piecePos, ...square) || piece.role === "bishop" && bishopDir(...piecePos, ...square) || piece.role === "rook" && rookDir(...piecePos, ...square) || piece.role === "queen" && queenDir(...piecePos, ...square) || piece.role === "king" && kingDirNonCastling(...piecePos, ...square)) && (!["bishop", "rook", "queen"].includes(piece.role) || !this.anyPieceBetween(piecePos, square, ctx.allPieces));
      });
    };
    this.canBeCapturedBySomeEnemyEnPassant = (ctx, potentialSquareOfFriendlyPawn, specificEnemies, forbiddenEnPassantSquares) => {
      var _a;
      if (!potentialSquareOfFriendlyPawn || ctx.lastMove && potentialSquareOfFriendlyPawn !== ctx.lastMove[1])
        return false;
      const pos = key2pos(potentialSquareOfFriendlyPawn);
      return ((_a = ctx.friendlies.get(potentialSquareOfFriendlyPawn)) == null ? void 0 : _a.role) === "pawn" && pos[1] === (ctx.color === "white" ? 3 : 4) && (!ctx.lastMove || diff(key2pos(ctx.lastMove[0])[1], pos[1]) === 2) && [1, -1].some((delta) => {
        var _a2;
        const k = pos2key([pos[0] + delta, pos[1]]);
        return k && ((_a2 = (specificEnemies != null ? specificEnemies : ctx.enemies).get(k)) == null ? void 0 : _a2.role) === "pawn";
      }) && !(forbiddenEnPassantSquares == null ? void 0 : forbiddenEnPassantSquares.includes(
        squareShiftedVertically(potentialSquareOfFriendlyPawn, ctx.color === "white" ? -1 : 1)
      ));
    };
    this.isPathClearEnoughForPremove = (ctx, isPawnAdvance) => {
      var _a;
      if (this.unrestrictedPremoves) return true;
      const squaresBetween2 = squaresBetween(...ctx.orig.pos, ...ctx.dest.pos);
      if (isPawnAdvance) squaresBetween2.push(ctx.dest.key);
      const squaresOfFriendliesBetween = squaresBetween2.filter((s) => ctx.friendlies.has(s));
      const squaresOfEnemiesBetween = squaresBetween2.filter((s) => ctx.enemies.has(s));
      if (squaresOfEnemiesBetween.length > 1 || squaresOfFriendliesBetween.length > 1) return false;
      const friendlySqBetween = elemAt(squaresOfFriendliesBetween, 0);
      const enemySqBetween = elemAt(squaresOfEnemiesBetween, 0);
      if (enemySqBetween) {
        if (((_a = ctx.enemies.get(enemySqBetween)) == null ? void 0 : _a.role) === "pawn") {
          const enemyStep = ctx.color === "white" ? -1 : 1;
          const squareAbove = squareShiftedVertically(enemySqBetween, enemyStep);
          const enemyPawnDests = squareAbove ? [
            ...adjacentSquares(squareAbove).filter((s) => this.canEnemyPawnCaptureOnSquare(enemySqBetween, s, ctx)),
            ...[squareAbove, squareShiftedVertically(squareAbove, enemyStep)].filter((s) => !!s).filter((s) => this.canEnemyPawnAdvanceToSquare(enemySqBetween, s, ctx))
          ] : [];
          const badSquares = /* @__PURE__ */ new Set([...squaresBetween2, ctx.orig.key]);
          if (enemyPawnDests.every((square) => badSquares.has(square))) return false;
        }
      }
      const enemies = enemySqBetween ? new Map([...ctx.enemies].filter(([sq]) => sq === enemySqBetween)) : ctx.enemies;
      return !isPawnAdvance && this.isDestOccupiedByFriendly(ctx) ? !friendlySqBetween && (this.isDestControlledByEnemy(ctx, void 0, enemies) || this.canBeCapturedBySomeEnemyEnPassant(ctx, ctx.dest.key, enemies, squaresBetween2)) : !friendlySqBetween || this.canBeCapturedBySomeEnemyEnPassant(ctx, friendlySqBetween, enemies, squaresBetween2);
    };
    this.pawn = (ctx) => {
      const step = ctx.color === "white" ? 1 : -1;
      if (diff(ctx.orig.pos[0], ctx.dest.pos[0]) > 1) return false;
      if (!diff(ctx.orig.pos[0], ctx.dest.pos[0]))
        return pawnDirAdvance(...ctx.orig.pos, ...ctx.dest.pos, ctx.color === "white") && this.isPathClearEnoughForPremove(ctx, true);
      if (ctx.dest.pos[1] !== ctx.orig.pos[1] + step) return false;
      if (this.unrestrictedPremoves || this.isDestOccupiedByEnemy(ctx)) return true;
      if (this.isDestOccupiedByFriendly(ctx)) return this.isDestControlledByEnemy(ctx);
      else
        return this.canSomeEnemyPawnAdvanceToDest(ctx) || this.canBeCapturedBySomeEnemyEnPassant(
          ctx,
          pos2key([ctx.dest.pos[0], ctx.dest.pos[1] + step])
        ) || this.isDestControlledByEnemy(ctx, ["pawn"]);
    };
    this.king = (ctx) => kingDirNonCastling(...ctx.orig.pos, ...ctx.dest.pos) && (this.unrestrictedPremoves || !this.isDestOccupiedByFriendly(ctx) || this.canBeCapturedBySomeEnemyEnPassant(ctx, ctx.dest.key) || this.isDestControlledByEnemy(ctx)) || this.variant !== "antichess" && ctx.orig.pos[1] === ctx.dest.pos[1] && ctx.orig.pos[1] === (ctx.color === "white" ? 0 : 7) && (ctx.orig.pos[0] === 4 && this.variant !== "chess960" && (ctx.dest.pos[0] === 2 && ctx.rookFilesFriendlies.includes(0) || ctx.dest.pos[0] === 6 && ctx.rookFilesFriendlies.includes(7) || this.rookCastle && ctx.rookFilesFriendlies.includes(ctx.dest.pos[0])) || this.variant === "chess960" && ctx.rookFilesFriendlies.includes(ctx.dest.pos[0])) && (this.unrestrictedPremoves || /* The following checks if no non-rook friendly piece is in the way between the king and its castling destination.
     Note that for the Chess960 edge case of Kb1 "long castling", the check passes even if there is a piece in the way
     on c1. But this is fine, since premoving from b1 to a1 as a normal move would have already returned true. */
    squaresBetween(...ctx.orig.pos, ctx.dest.pos[0] > ctx.orig.pos[0] ? 7 : 1, ctx.dest.pos[1]).map((s) => ctx.allPieces.get(s)).every((p) => !p || samePiece(p, { role: "rook", color: ctx.color })));
    this.basicPieceMobility = (dir) => (ctx) => dir(...ctx.orig.pos, ...ctx.dest.pos) && this.isPathClearEnoughForPremove(ctx, false);
    this.mobilityByRole = {
      pawn: this.pawn,
      knight: this.basicPieceMobility(knightDir),
      bishop: this.basicPieceMobility(bishopDir),
      rook: this.basicPieceMobility(rookDir),
      queen: this.basicPieceMobility(queenDir),
      king: this.king
    };
    this.additionalPremoveRequirements = (ctx) => {
      try {
        return this.mobilityByRole[ctx.role](ctx);
      } catch (e) {
        console.error(e);
        return true;
      }
    };
    this.unrestrictedPremoves = ["atomic", "crazyhouse"].includes(variant);
  }
};

// ../round/src/ground.ts
function makeConfig(ctrl) {
  const data = ctrl.data;
  const hooks = ctrl.makeCgHooks();
  const step = plyStep(data, ctrl.ply);
  const playing = ctrl.isPlaying();
  const premove = new Premove(data.game.variant.key, !!data.pref.rookCastle);
  return {
    fen: step.fen,
    orientation: boardOrientation(data, ctrl.flip),
    turnColor: plyColor(step.ply),
    lastMove: uciToMove(step.uci),
    check: !!step.check,
    coordinates: data.pref.coords !== Coords.Hidden,
    coordinatesOnSquares: data.pref.coords === Coords.All,
    addPieceZIndex: ctrl.data.pref.is3d,
    addDimensionsCssVarsTo: document.body,
    touchIgnoreRadius: data.correspondence ? 0 : 1,
    jsHover: isSafari(),
    highlight: {
      lastMove: data.pref.highlight,
      check: data.pref.highlight
    },
    events: {
      move: hooks.onMove,
      dropNewPiece: hooks.onNewPiece,
      insert(elements) {
        const firstPly2 = firstPly(ctrl.data);
        const isSecond = plyColor(firstPly2) !== data.player.color;
        const showUntil = firstPly2 + 2 + Number(isSecond);
        resizeHandle(
          elements,
          playing ? ctrl.data.pref.resizeHandle : ShowResizeHandle.Always,
          ctrl.ply,
          (p) => p <= showUntil
        );
      }
    },
    movable: {
      free: false,
      ...movableState(data, playing),
      showDests: data.pref.destination && !ctrl.blindfold(),
      rookCastle: data.pref.rookCastle,
      events: {
        after: hooks.onUserMove,
        afterNewPiece: hooks.onUserNewPiece
      }
    },
    animation: {
      enabled: true,
      duration: data.pref.animationDuration
    },
    premovable: {
      enabled: data.pref.enablePremove,
      showDests: data.pref.destination && !ctrl.blindfold(),
      events: {
        set: hooks.onPremove,
        unset: hooks.onCancelPremove
      },
      additionalPremoveRequirements: premove.additionalPremoveRequirements
    },
    predroppable: {
      enabled: data.pref.enablePremove && data.game.variant.key === "crazyhouse",
      events: {
        set: hooks.onPredrop,
        unset() {
          hooks.onPredrop(void 0);
        }
      }
    },
    draggable: {
      enabled: data.pref.moveEvent !== MoveEvent.Click,
      showGhost: data.pref.highlight
    },
    selectable: {
      enabled: data.pref.moveEvent !== MoveEvent.Drag
    },
    drawable: {
      enabled: true,
      defaultSnapToValidMove: storage.boolean("arrow.snap").getOrDefault(true),
      autoShapes: endgameShapesForStep(ctrl, step)
    },
    disableContextMenu: true
  };
}
var movableState = (data, playing) => ({
  color: playing ? data.player.color : void 0,
  dests: playing ? parsePossibleMoves(data.possibleMoves) : /* @__PURE__ */ new Map()
});
var reload = (ctrl) => ctrl.chessground.set(makeConfig(ctrl));
var sync = (ctrl, step, playing) => ctrl.chessground.set({
  fen: step.fen,
  lastMove: uciToMove(step.uci),
  check: !!step.check,
  turnColor: plyColor(step.ply),
  movable: movableState(ctrl.data, playing),
  drawable: { autoShapes: endgameShapesForStep(ctrl, step) }
});
var endgameShapesForStep = (ctrl, step) => finished(ctrl.data) && ctrl.ply === ctrl.lastPly() ? endgameShapes(step.fen, ctrl.data.game.winner, ctrl.data.game.status.name) : [];
var boardOrientation = (data, flip) => data.game.variant.key === "racingKings" ? flip ? "black" : "white" : flip ? data.opponent.color : data.player.color;
var render = (ctrl) => h("div.cg-wrap", {
  hook: onInsert((el) => ctrl.setChessground(Chessground(el, makeConfig(ctrl))))
});

// ../round/src/keyboard.ts
var prev = (ctrl) => ctrl.userJump(ctrl.ply - 1);
var next = (ctrl) => ctrl.userJump(ctrl.ply + 1);
var init = (ctrl) => {
  if (location.hash === "#keyboard") showHelp();
  return site.mousetrap.bind(["left", "k"], () => {
    prev(ctrl);
    ctrl.redraw();
  }).bind(["right", "j"], () => {
    next(ctrl);
    ctrl.redraw();
  }).bind(["up", "0", "home"], () => {
    ctrl.userJump(0);
    ctrl.redraw();
  }).bind(["down", "$", "end"], () => {
    ctrl.userJump(ctrl.data.steps.length - 1);
    ctrl.redraw();
  }).bind("f", ctrl.flipNow).bind("z", () => pubsub.emit("zen")).bind("F", ctrl.yeet).bind("G", ctrl.googlyEyesStart).bind("?", showHelp).bind("h", ctrl.menu.toggle);
};
var showHelp = () => domDialog({
  closeButton: true,
  class: "help",
  htmlUrl: "/round/help",
  modal: true,
  show: true,
  easyClose: "clickOutside"
});

// ../lib/src/game/view/status.ts
function bishopOnColor(expandedFen, offset) {
  if (expandedFen.length !== 64) throw new Error("Expanded FEN expected to be 64 characters");
  for (let row = 0; row < 8; row++) {
    for (let col = row % 2 === offset ? 0 : 1; col < 8; col += 2) {
      if (/[bB]/.test(expandedFen[row * 8 + col])) return true;
    }
  }
  return false;
}
function expandFen(fullFen) {
  return fullFen.split(" ")[0].replace(/\d/g, (n) => "1".repeat(Number(n))).replace(/\//g, "");
}
function insufficientMaterial(variant, fullFen) {
  if (variant === "horde" || variant === "kingOfTheHill" || variant === "racingKings" || variant === "crazyhouse" || variant === "atomic" || variant === "antichess" || variant === "threeCheck")
    return false;
  const pieces = fullFen.split(" ")[0].replace(/[^a-z]/gi, "");
  if (/^[Kk]{2}$/.test(pieces)) return true;
  if (/[prq]/i.test(pieces)) return false;
  if (/^[KkNn]{3}$/.test(pieces)) return true;
  if (/b/i.test(pieces)) {
    const expandedFen = expandFen(fullFen);
    return (!bishopOnColor(expandedFen, 0) || !bishopOnColor(expandedFen, 1)) && !/[nN]/.test(pieces);
  }
  return false;
}
function status(d) {
  return statusOf({
    winner: d.game.winner,
    status: d.game.status.name,
    abortedBy: d.game.abortedBy,
    ply: d.game.turns,
    fen: d.game.fen,
    variant: d.game.variant.key,
    fiftyMoves: d.game.fiftyMoves,
    threefold: d.game.threefold,
    drawOffers: d.game.drawOffers,
    source: d.game.source
  });
}
function statusOf(d) {
  var _a, _b, _c;
  const winnerSuffix = d.winner ? ` \u2022 ${i18n.site[`${d.winner}IsVictorious`]}` : "";
  switch (d.status) {
    case "started":
      return i18n.site.playingRightNow;
    case "aborted":
      const abortReasonText = d.abortedBy ? i18n.site[`${d.abortedBy}Aborted`] : i18n.site[`${plyColor(d.ply)}DidntMove`];
      return `${abortReasonText}${winnerSuffix}`;
    case "mate":
      return i18n.site.checkmate + winnerSuffix;
    case "resign":
      return i18n.site[`${opposite((_a = d.winner) != null ? _a : "black")}Resigned`] + winnerSuffix;
    case "stalemate":
      return i18n.site.stalemate + winnerSuffix;
    case "timeout":
      return d.winner ? i18n.site[`${opposite(d.winner)}LeftTheGame`] + winnerSuffix : `${i18n.site[`${plyColor(d.ply)}LeftTheGame`]} \u2022 ${i18n.site.draw}`;
    case "draw": {
      if (d.fiftyMoves || d.fen.split(" ")[4] === "100")
        return `${i18n.site.fiftyMovesWithoutProgress} \u2022 ${i18n.site.draw}`;
      if (d.threefold) return `${i18n.site.threefoldRepetition} \u2022 ${i18n.site.draw}`;
      if (insufficientMaterial(d.variant, d.fen))
        return `${i18n.site.insufficientMaterial} \u2022 ${i18n.site.draw}`;
      if ((_b = d.drawOffers) == null ? void 0 : _b.some((turn) => turn >= d.ply)) return i18n.site.drawByMutualAgreement;
      return i18n.site.draw;
    }
    case "insufficientMaterialClaim":
      return `${i18n.site.drawClaimed} \u2022 ${i18n.site.insufficientMaterial}`;
    case "outoftime":
      return `${i18n.site[`${plyColor(d.ply)}RanOutOfTime`]}${winnerSuffix || ` \u2022 ${i18n.site.draw}`}`;
    case "noStart":
      return i18n.site[`${opposite((_c = d.winner) != null ? _c : "black")}DidntMove`] + winnerSuffix;
    case "cheat":
      return i18n.site.cheatDetected + winnerSuffix;
    case "variantEnd":
      switch (d.variant) {
        case "kingOfTheHill":
          return i18n.site.kingInTheCenter + winnerSuffix;
        case "threeCheck":
          return i18n.site.threeChecks + winnerSuffix;
      }
      return i18n.site.variantEnding + winnerSuffix;
    case "unknownFinish":
      return d.winner ? i18n.site[`${d.winner}IsVictorious`] : i18n.site.finished;
    default:
      return d.status + winnerSuffix;
  }
}

// ../round/src/view/boardMenu.ts
function boardMenu_default(ctrl) {
  return boardMenu(ctrl.redraw, ctrl.menu, (menu) => {
    const d = ctrl.data;
    const spectator = d.player.spectator;
    const portraitMobile = displayColumns() === 1 && isTouchDevice();
    const swapClockStorage = storage.boolean("swapClock");
    return [
      hl("section", [
        menu.flip(i18n.site.flipBoard, ctrl.flip, () => {
          ctrl.flipNow();
          ctrl.menu.toggle();
        })
      ]),
      hl("section", [
        menu.zenMode(true),
        menu.blindfold(
          toggle(ctrl.blindfold(), (v) => ctrl.blindfold(v)),
          !spectator
        ),
        "vibrate" in navigator && cmnToggleWrap({
          id: "haptics",
          name: "Vibration feedback",
          checked: ctrl.vibration(),
          change: ctrl.vibration,
          redraw: ctrl.redraw
        }),
        !portraitMobile && cmnToggleWrap({
          id: "streamer",
          name: "Streamer mode",
          checked: ctrl.streamer(),
          change: ctrl.streamerMode,
          redraw: ctrl.redraw
        }),
        portraitMobile && cmnToggleWrap({
          id: "swapClock",
          name: "Show clock on left",
          checked: swapClockStorage.get(),
          change: swapClockStorage.set,
          redraw: ctrl.redraw
        }),
        menu.voiceInput(boolPrefXhrToggle("voice", !!ctrl.voiceMove), !spectator),
        !portraitMobile && menu.keyboardInput(boolPrefXhrToggle("keyboardMove", !!ctrl.keyboardMove), !spectator),
        !spectator && (d.pref.submitMove || ctrl.voiceMove) ? menu.confirmMove(ctrl.confirmMoveToggle) : void 0
      ]),
      hl("section.board-menu__links", [
        hl(
          "a",
          { attrs: { target: "_blank", href: "/account/preferences/display" } },
          i18n.preferences.display
        ),
        hl(
          "a",
          { attrs: { target: "_blank", href: "/account/preferences/game-behavior " } },
          i18n.preferences.gameBehavior
        )
      ])
    ];
  });
}

// ../round/src/view/replay.ts
var scrollMax = 99999;
var moveTag = "Z7yx";
var indexTag = "qZM";
var indexTagUC = indexTag.toUpperCase();
var movesTag = "aPp";
var rmovesTag = "i5d";
var rbuttonsTag = "bo3";
var autoScroll = throttle(
  100,
  (movesEl, ctrl) => window.requestAnimationFrame(() => {
    if (ctrl.data.steps.length < 7 && !finished(ctrl.data)) return;
    let st;
    if (ctrl.ply < 3) st = 0;
    else if (ctrl.ply === lastPly(ctrl.data)) st = scrollMax;
    else {
      const plyEl = movesEl.querySelector(".a1t");
      if (plyEl)
        st = displayColumns() === 1 ? plyEl.offsetLeft - movesEl.offsetWidth / 2 + plyEl.offsetWidth / 2 : plyEl.offsetTop - movesEl.offsetHeight / 2 + plyEl.offsetHeight / 2;
    }
    if (typeof st === "number") {
      if (st === scrollMax) movesEl.scrollLeft = movesEl.scrollTop = st;
      else if (displayColumns() === 1) movesEl.scrollLeft = st;
      else movesEl.scrollTop = st;
    }
  })
);
var renderDrawOffer = () => hl("draw", { attrs: { title: "Draw offer" } }, "\xBD?");
var renderMove = (step, curPly, orEmpty, drawOffers) => step ? hl(moveTag, { class: { a1t: step.ply === curPly } }, [
  step.san.startsWith("P") ? step.san.slice(1) : step.san,
  drawOffers.has(step.ply) ? renderDrawOffer() : void 0
]) : orEmpty && hl(moveTag, "\u2026");
function renderResult(ctrl) {
  let result;
  if (finished(ctrl.data))
    switch (ctrl.data.game.winner) {
      case "white":
        result = "1-0";
        break;
      case "black":
        result = "0-1";
        break;
      default:
        result = "\xBD-\xBD";
    }
  if (result || aborted(ctrl.data)) {
    return hl("div.result-wrap", [
      hl("p.result", result || ""),
      hl(
        "p.status",
        {
          hook: onInsert(() => {
            if (ctrl.autoScroll) ctrl.autoScroll();
            else setTimeout(() => ctrl.autoScroll(), 200);
          })
        },
        status(ctrl.data)
      )
    ]);
  }
  return void 0;
}
function renderMoves(ctrl) {
  const pending = ctrl.pendingStep();
  const steps = pending ? [...ctrl.data.steps, pending] : ctrl.data.steps;
  const firstPly2 = firstPly(ctrl.data);
  const lastPly2 = lastPly(ctrl.data);
  const indexOffset = Math.trunc(firstPly2 / 2) + 1;
  const drawPlies = new Set(ctrl.data.game.drawOffers || []);
  if (typeof lastPly2 === "undefined") return [];
  const pairs = [];
  let startAt = 1;
  if (firstPly2 % 2 === 1) {
    pairs.push([null, steps[1]]);
    startAt = 2;
  }
  for (let i = startAt; i < steps.length; i += 2) pairs.push([steps[i], steps[i + 1]]);
  const els = [];
  const curPly = pending ? pending.ply : ctrl.ply;
  for (let i = 0; i < pairs.length; i++) {
    els.push(
      hl(indexTag, i + indexOffset),
      renderMove(pairs[i][0], curPly, true, drawPlies),
      renderMove(pairs[i][1], curPly, false, drawPlies)
    );
  }
  els.push(renderResult(ctrl));
  return els;
}
function analysisButton2(ctrl) {
  const forecastCount = ctrl.data.forecastCount;
  return userAnalysable(ctrl.data) && !ctrl.data.local && hl(
    "a.fbt.analysis",
    {
      class: { text: !!forecastCount },
      attrs: {
        title: i18n.site.analysis,
        href: game(ctrl.data, ctrl.data.player.color) + "/analysis#" + ctrl.ply,
        "data-icon": licon.Microscope
      }
    },
    !!forecastCount && String(forecastCount)
  );
}
var goThroughMoves = (ctrl, e) => {
  const targetPly = () => parseInt(e.target.getAttribute("data-ply") || "");
  repeater(
    () => {
      const ply = targetPly();
      if (!isNaN(ply)) ctrl.userJump(ply);
      ctrl.redraw();
    },
    () => isNaN(targetPly())
  );
};
function renderButtons(ctrl) {
  const firstPly2 = firstPly(ctrl.data);
  const lastPly2 = lastPly(ctrl.data);
  return hl(rbuttonsTag, [
    analysisButton2(ctrl) || hl("div.noop"),
    [
      ["JumpFirst", firstPly2],
      ["JumpPrev", ctrl.ply - 1],
      ["JumpNext", ctrl.ply + 1],
      ["JumpLast", lastPly2]
    ].map((b, i) => {
      const enabled = ctrl.ply !== b[1] && b[1] >= firstPly2 && b[1] <= lastPly2;
      return hl("button.fbt.repeatable", {
        class: { glowing: i === 3 && ctrl.isLate() },
        attrs: { disabled: !enabled, "data-icon": licon[b[0]], "data-ply": enabled ? b[1] : "-" },
        hook: onInsert(
          (el) => addPointerListeners(el, {
            click: (e) => {
              goThroughMoves(ctrl, e);
              blurIfPrimaryClick(e);
            },
            hold: "click"
          })
        )
      });
    }),
    toggleButton(ctrl.menu, i18n.site.menu)
  ]);
}
function initMessage(ctrl) {
  const d = ctrl.data;
  return (ctrl.replayEnabledByPref() || displayColumns() > 1) && playable(d) && d.game.turns === 0 && !d.player.spectator && hl("div.message", { attrs: dataIcon(licon.InfoCircle) }, [
    hl("div", [
      i18n.site[`youPlayThe${capitalize(ctrl.data.player.color)}Pieces`],
      d.player.color === "white" && [hl("br"), hl("strong", i18n.site.itsYourTurn)]
    ])
  ]);
}
var col1Button = (ctrl, dir, icon, disabled) => hl("button.fbt", {
  attrs: { disabled, "data-icon": icon, "data-ply": ctrl.ply + dir },
  hook: onInsert((el) => addPointerListeners(el, { click: (e) => goThroughMoves(ctrl, e), hold: "click" }))
});
function render2(ctrl) {
  const d = ctrl.data;
  const moves = ctrl.replayEnabledByPref() && hl(
    movesTag,
    {
      hook: onInsert((el) => {
        el.addEventListener("mousedown", (e) => {
          let node = e.target;
          let offset = -2;
          if (node.tagName !== moveTag.toUpperCase()) return;
          while (node = node.previousSibling) {
            offset++;
            if (node.tagName === indexTagUC) {
              if (ctrl.toSubmit) ctrl.submitMove(false);
              ctrl.userJump(2 * parseInt(node.textContent || "") + offset);
              ctrl.redraw();
              break;
            }
          }
        });
        ctrl.autoScroll = () => autoScroll(el, ctrl);
        if (ctrl.ply > 2) {
          ctrl.autoScroll();
          if (displayColumns() === 1) ctrl.autoScroll();
        }
      })
    },
    renderMoves(ctrl)
  );
  const renderMovesOrResult = moves ? moves : renderResult(ctrl);
  return !ctrl.nvui && hl(rmovesTag, [
    renderButtons(ctrl),
    boardMenu_default(ctrl),
    initMessage(ctrl) || (displayColumns() === 1 ? hl("div.col1-moves", [
      col1Button(ctrl, -1, licon.JumpPrev, ctrl.ply === firstPly(d)),
      renderMovesOrResult,
      col1Button(ctrl, 1, licon.JumpNext, ctrl.ply === lastPly(d))
    ]) : renderMovesOrResult)
  ]);
}

// ../round/src/view/user.ts
function userHtml(ctrl, player, position) {
  var _a, _b, _c;
  const d = ctrl.data;
  const user = player.user;
  const perf = (_a = user == null ? void 0 : user.perfs) == null ? void 0 : _a[d.game.perf];
  const rating = player.rating || (perf == null ? void 0 : perf.rating);
  const showSignals = defined(d.opponentSignal) && defined(user == null ? void 0 : user.id) && ctrl.isPlaying();
  const signal = showSignals ? user.id === ((_b = d.opponent.user) == null ? void 0 : _b.id) ? d.opponentSignal : user.id === ((_c = d.player.user) == null ? void 0 : _c.id) ? myWsLagAsSignal() : void 0 : void 0;
  if (user) {
    const connecting2 = !player.onGame && ctrl.firstSeconds && user.online;
    return hl(
      `div.ruser-${position}.ruser.user-link`,
      {
        class: {
          online: player.onGame,
          offline: !player.onGame,
          long: user.username.length > 16,
          connecting: connecting2
        }
      },
      [
        hl("icon.line", {
          class: user.patron ? {
            patron: true,
            ...user.patronColor ? { [`paco${user.patronColor}`]: true } : {}
          } : {},
          attrs: {
            title: connecting2 ? "Connecting to the game" : player.onGame ? "Joined the game" : "Left the game"
          }
        }),
        userLink({
          name: user.username,
          ...user,
          attrs: { "data-pt-pos": "s", ...ctrl.isPlaying() ? { target: "_blank" } : {} },
          online: false,
          line: false
        }),
        !!signal && signalBars(signal),
        !!rating && hl("rating", rating + (player.provisional ? "?" : "")),
        !!rating && ratingDiff(player),
        player.engine && hl("span", {
          attrs: { ...dataIcon(licon.CautionCircle), title: i18n.site.thisAccountViolatedTos }
        })
      ]
    );
  }
  const connecting = !player.onGame && ctrl.firstSeconds;
  return hl(
    `div.ruser-${position}.ruser.user-link`,
    { class: { online: player.onGame, offline: !player.onGame, connecting } },
    [
      hl("icon.line", {
        attrs: {
          title: connecting ? "Connecting to the game" : player.onGame ? "Joined the game" : "Left the game"
        }
      }),
      hl("name", player.name || i18n.site.anonymous)
    ]
  );
}
var signalBars = (signal) => {
  const bars = [];
  for (let i = 1; i <= 4; i++) bars.push(hl(i <= signal ? "icon" : "icon.off"));
  return hl("signal.q" + signal, bars);
};
var myWsLagAsSignal = () => {
  const ping = wsAverageLag();
  return !ping ? 0 : ping < 150 ? 4 : ping < 300 ? 3 : ping < 500 ? 2 : 1;
};
var userTxt = (player) => player.user ? (player.user.title ? player.user.title + " " : "") + player.user.username : player.ai ? i18n.site.aiNameLevelAiLevel("Stockfish", player.ai) : i18n.site.anonymous;

// ../round/src/view/clock.ts
var anyClockView = (ctrl, position) => {
  const player = ctrl.playerAt(position);
  if (ctrl.clock) return renderClock(ctrl.clock, player.color, position, onTheSide(ctrl));
  else if (ctrl.data.correspondence && ctrl.data.game.turns > 1)
    return corresClockView_default(ctrl.corresClock, player.color, position, ctrl.data.game.player);
  else return whosTurn(ctrl, player.color, position);
};
var onTheSide = (round) => (color, position) => {
  var _a, _b;
  const isPlayer = !round.data.player.spectator && round.data.player.color === color;
  const ranks = ((_a = round.data.tournament) == null ? void 0 : _a.ranks) || ((_b = round.data.swiss) == null ? void 0 : _b.ranks);
  return [
    renderBerserk(round, color, position) || (isPlayer ? goBerserk(round, color) : moretime(round)),
    clockSide(round, color, position, ranks)
  ];
};
function whosTurn(ctrl, color, position) {
  const d = ctrl.data;
  if (finished(d) || aborted(d)) return void 0;
  return hl(
    "div.rclock.rclock-turn.rclock-" + position,
    d.game.player === color && hl(
      "div.rclock-turn__text",
      d.player.spectator ? i18n.site[`${d.game.player}Plays`] : i18n.site[d.game.player === d.player.color ? "yourTurn" : "waitingForOpponent"]
    )
  );
}
var showBerserk = (ctrl, color) => ctrl.hasGoneBerserk(color) && !bothPlayersHavePlayed(ctrl.data) && playable(ctrl.data);
var renderBerserk = (ctrl, color, position) => showBerserk(ctrl, color) ? hl("div.berserked." + position, { attrs: dataIcon(licon.Berserk) }) : null;
var goBerserk = (ctrl, color) => berserkableBy(ctrl.data) && !ctrl.hasGoneBerserk(color) && hl("button.fbt.go-berserk", {
  attrs: { title: "GO BERSERK! Half the time, no increment, bonus point", ...dataIcon(licon.Berserk) },
  hook: bind("click", ctrl.goBerserk)
});
var clockSide = (ctrl, color, position, ranks) => ranks && !showBerserk(ctrl, color) && hl("div.tour-rank." + position, { attrs: { title: "Current tournament rank" } }, "#" + ranks[color]);

// ../round/src/view/expiration.ts
var rang = false;
function expiration_default(ctrl) {
  const d = playable(ctrl.data) && ctrl.data.expiration;
  if (!d) return void 0;
  const timeLeft = Math.max(0, d.movedAt - Date.now() + d.millisToMove);
  const secondsLeft = Math.floor(timeLeft / 1e3);
  const myTurn = isPlayerTurn(ctrl.data);
  const emerg = myTurn && timeLeft < 8e3;
  if (!rang && emerg) {
    site.sound.play("lowTime");
    rang = true;
  }
  const side = myTurn !== ctrl.flip ? "bottom" : "top";
  return h(
    "div.expiration.expiration-" + side,
    { class: { emerg, "bar-glider": myTurn } },
    i18n.site.nbSecondsToPlayTheFirstMove.asArray(secondsLeft, h("strong", secondsLeft))
  );
}

// ../round/src/view/table.ts
function renderPlayer(ctrl, position) {
  if (ctrl.nvui) return void 0;
  const player = ctrl.playerAt(position);
  return player.ai ? h("div.user-link.online.ruser.ruser-" + position, [
    h("icon.line"),
    h("name", i18n.site.aiNameLevelAiLevel("Stockfish", player.ai))
  ]) : userHtml(ctrl, player, position);
}
var isLoading = (ctrl) => ctrl.loading || ctrl.redirecting;
var loader = () => h("icon.ddloader");
var renderTableWith = (ctrl, buttons) => [
  render2(ctrl),
  buttons.find((x) => !!x) && hl("div.rcontrols", buttons)
];
var renderTableEnd = (ctrl) => renderTableWith(ctrl, [
  isLoading(ctrl) ? loader() : backToTournament(ctrl) || backToSwiss(ctrl) || followUp(ctrl)
]);
var renderTableWatch = (ctrl) => renderTableWith(ctrl, [
  isLoading(ctrl) ? loader() : playable(ctrl.data) ? void 0 : watcherFollowUp(ctrl)
]);
var prompt = (ctrl) => {
  const o = ctrl.question();
  if (!o) return {};
  const btn = (tpe, icon, text2, action) => ctrl.nvui ? hl("button", { hook: bind("click", action) }, text2) : hl(`a.${tpe}`, { attrs: dataIcon(icon), hook: bind("click", action) });
  const noBtn = o.no && btn("no", o.no.icon || licon.X, o.no.text || i18n.site.decline, o.no.action);
  const yesBtn = o.yes && btn("yes", o.yes.icon || licon.Checkmark, o.yes.text || i18n.site.accept, o.yes.action);
  return {
    promptVNode: hl("div.question", { key: o.prompt }, [noBtn, hl("p", o.prompt), yesBtn]),
    isQuestion: o.no !== void 0 || o.yes !== void 0
  };
};
var renderTablePlay = (ctrl) => {
  const d = ctrl.data;
  const loading = isLoading(ctrl);
  const { promptVNode, isQuestion } = prompt(ctrl);
  const icons = loading || isQuestion ? [] : [
    abortable(d) ? standard(ctrl, void 0, licon.X, i18n.site.abortGame, "abort") : standard(
      ctrl,
      (d2) => ({ enabled: takebackable(d2) }),
      licon.Back,
      i18n.site.proposeATakeback,
      "takeback-yes",
      ctrl.takebackYes
    ),
    ctrl.drawConfirm ? drawConfirm(ctrl) : ctrl.data.game.threefold ? claimThreefold(ctrl, (d2) => {
      const threefoldable = drawableSwiss(d2);
      return {
        enabled: threefoldable,
        overrideHint: threefoldable ? void 0 : i18n.site.noDrawBeforeSwissLimit
      };
    }) : standard(
      ctrl,
      (d2) => ({
        enabled: ctrl.canOfferDraw(),
        overrideHint: drawableSwiss(d2) ? void 0 : i18n.site.noDrawBeforeSwissLimit
      }),
      licon.OneHalf,
      i18n.site.offerDraw,
      "draw-yes",
      () => ctrl.offerDraw(true)
    ),
    ctrl.resignConfirm ? resignConfirm(ctrl) : standard(
      ctrl,
      (d2) => ({ enabled: resignable(d2) }),
      licon.FlagOutline,
      i18n.site.resign,
      "resign",
      () => ctrl.resign(true)
    ),
    analysisButton2(ctrl),
    toggleButton(ctrl.menu, i18n.site.menu)
  ];
  const buttons = loading ? [loader()] : [promptVNode, opponentGone(ctrl), threefoldSuggestion(ctrl)];
  return [
    render2(ctrl),
    hl("div.rcontrols", [
      hl(
        "div.ricons",
        { class: { confirm: !!(ctrl.drawConfirm || ctrl.resignConfirm), empty: !icons.length } },
        icons
      ),
      buttons
    ])
  ];
};
var renderTable = (ctrl) => [
  hl("div.round__app__table"),
  expiration_default(ctrl),
  renderPlayer(ctrl, "top"),
  ctrl.data.player.spectator ? renderTableWatch(ctrl) : playable(ctrl.data) ? renderTablePlay(ctrl) : renderTableEnd(ctrl),
  renderPlayer(ctrl, "bottom"),
  /* render clocks after players so they display on top of them in col1,
   * since they occupy the same grid cell. This is required to avoid
   * having two columns with min-content, which causes the horizontal moves
   * to overflow: it couldn't be contained in the parent anymore */
  anyClockView(ctrl, "top"),
  anyClockView(ctrl, "bottom")
];

export {
  renderClock,
  formatClockTimeVerbal,
  updateElements,
  game,
  corresClockView_default,
  parsePossibleMoves,
  firstPly,
  lastPly,
  lastStep,
  plyStep,
  upgradeServerData,
  makeConfig,
  reload,
  sync,
  endgameShapesForStep,
  boardOrientation,
  render,
  prev,
  next,
  init,
  status,
  renderResult,
  userTxt,
  renderTableEnd,
  renderTableWatch,
  renderTablePlay,
  renderTable
};
//# sourceMappingURL=lib.UIICMWMU.js.map
