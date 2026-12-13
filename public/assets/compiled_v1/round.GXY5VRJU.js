import {
  boardOrientation,
  endgameShapesForStep,
  firstPly,
  formatClockTimeVerbal,
  game,
  init as init2,
  lastPly,
  lastStep,
  next,
  parsePossibleMoves,
  plyStep,
  prev,
  reload,
  render,
  renderTable,
  status,
  sync,
  updateElements,
  upgradeServerData,
  userTxt
} from "./lib.UIICMWMU.js";
import {
  PromotionCtrl,
  flash,
  openHelpDialog,
  promote,
  renderVoiceBar
} from "./lib.BZRELJLA.js";
import {
  COLORS,
  ROLES,
  Replay,
  ShowClockTenths,
  a,
  aborted,
  alert,
  almostSanOf,
  attributesModule,
  berserkableBy,
  bind,
  blurIfEscape,
  blurOnEscape,
  bothPlayersHavePlayed,
  button,
  cancelDropMode,
  charToRole,
  classModule,
  cmnToggleProp,
  confirm,
  dataIcon,
  debounce,
  defined,
  displayColumns,
  div,
  domDialog,
  dragNewPiece,
  drawable,
  enhance,
  enter,
  finished,
  form,
  h,
  hl,
  i,
  init,
  input,
  isContained,
  isMac,
  isMobile,
  isMoreThanText,
  isPlayerPlaying,
  isPlayerTurn,
  isSwitchable,
  isTouchDevice,
  json,
  key2pos,
  li,
  licon,
  memoize,
  myUserId,
  objectStorage,
  onInsert,
  once,
  opposite,
  playable,
  playedTurns,
  playing,
  plyColor,
  plyOpponentColor,
  plyToTurn,
  pos2key,
  profileUrl,
  propWithEffect,
  pubsub,
  readFen,
  rematchable,
  requestIdleCallbackSafe,
  resignable,
  roleToChar,
  setClockWidget,
  setDropMode,
  setGone,
  setOnGame,
  span,
  speakable,
  storage,
  storedBooleanProp,
  storedBooleanPropWithEffect,
  storedStringProp,
  storedStringPropWithEffect,
  strong,
  table,
  tbody,
  td,
  tempStorage,
  text,
  textarea,
  throttle,
  throttlePromiseDelay,
  thunk,
  toggle,
  tr,
  uciToMove,
  userLink,
  userPattern,
  wsConnect,
  wsDestroy,
  wsSign,
  wsVersion
} from "./lib.NXQBKHZD.js";
import {
  Switch
} from "./lib.IVO3KPE3.js";

// ../lib/src/i18n.ts
var displayLocale = document.documentElement.lang.startsWith("ar-") ? "ar-ly" : document.documentElement.lang;
var commonDateFormatter = new Intl.DateTimeFormat(displayLocale, {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "numeric"
});
var commonDateFormat = commonDateFormatter.format;
var agoUnits = [
  ["nbYearsAgo", "inNbYears", 60 * 60 * 24 * 365, 1],
  ["nbMonthsAgo", "inNbMonths", 60 * 60 * 24 * 365 / 12, 1],
  ["nbWeeksAgo", "inNbWeeks", 60 * 60 * 24 * 7, 1],
  ["nbDaysAgo", "inNbDays", 60 * 60 * 24, 2],
  ["nbHoursAgo", "inNbHours", 60 * 60, 1],
  ["nbMinutesAgo", "inNbMinutes", 60, 1],
  [void 0, "inNbSeconds", 1, 9],
  ["rightNow", "justNow", 1, 0]
];
var numberFormatter = false;
var getNumberFormatter = () => {
  if (numberFormatter === false)
    numberFormatter = window.Intl && Intl.NumberFormat ? new Intl.NumberFormat(displayLocale) : null;
  return numberFormatter;
};
var numberFormat = (n) => {
  const nf = getNumberFormatter();
  return nf ? nf.format(n) : String(n);
};

// ../lib/src/chat/xhr.ts
var userModInfo = (username) => json("/mod/chat-user/" + username);
var flag = (resource, username, text2) => json("/report/flag", {
  method: "post",
  body: form({ username, resource, text: text2 })
});
var getNote = (id) => text(noteUrl(id));
var setNote = (id, text2) => json(noteUrl(id), {
  method: "post",
  body: form({ text: text2 })
});
var noteUrl = (id) => `/game/${id}/note`;
var timeout = (resourceId, body) => {
  const [chan, roomId] = resourceId.split("/");
  return text(`/mod/public-chat/timeout`, {
    method: "post",
    body: form({
      ...body,
      chan,
      roomId
    })
  });
};

// ../lib/src/chat/moderation.ts
function moderationCtrl(opts) {
  let data;
  let loading = false;
  const open = (line) => {
    const userA = line.querySelector("a.user-link");
    const text2 = line.querySelector("t").innerText;
    const username = userA.href.split("/")[4];
    if (opts.permissions.timeout) {
      loading = true;
      userModInfo(username).then((d) => {
        data = { ...d, text: text2 };
        loading = false;
        opts.redraw();
      });
    } else {
      data = { id: username.toLowerCase(), name: username, text: text2 };
    }
    opts.redraw();
  };
  const close = () => {
    data = void 0;
    loading = false;
    opts.redraw();
  };
  return {
    loading: () => loading,
    data: () => data,
    opts,
    open,
    close,
    async timeout(reason, text2) {
      if (data) {
        const body = { userId: data.id, reason: reason.key, text: text2 };
        if (new URLSearchParams(window.location.search).get("mod") === "true") {
          await timeout(opts.resourceId, body);
          window.location.reload();
        } else pubsub.emit("socket.send", "timeout", body);
      }
      close();
      opts.redraw();
    }
  };
}
function flagReport(ctrl2, flag2) {
  const line = flag2.parentNode;
  const text2 = flag2.dataset["text"];
  const userA = line.querySelector("a.user-link");
  if (text2 && userA) reportUserText(ctrl2.data.resourceId, userA.href.split("/")[4], text2);
}
async function reportUserText(resourceId, username, text2) {
  if (await confirm(`Report "${text2}" to moderators?`)) flag(resourceId, username, text2);
}
var lineAction = () => h("action.mod", { attrs: dataIcon(licon.Agent) });
function moderationView(ctrl2) {
  if (!ctrl2) return void 0;
  if (ctrl2.loading()) return [div(".loading")];
  const data = ctrl2.data();
  if (!data) return void 0;
  const perms = ctrl2.opts.permissions;
  const infos = data.history ? div(
    ".infos.block",
    [numberFormat(data.games || 0) + " games", data.tos ? "TOS" : void 0].map((t) => t && span(t)).concat([a(profileUrl(data.name) + "?mod")("profile")]).concat(perms.shadowban ? [a("/mod/" + data.name + "/communication")("coms")] : [])
  ) : void 0;
  const timeout2 = perms.timeout || perms.broadcast ? div(".timeout.block", [
    strong("Timeout 15 minutes for"),
    ...ctrl2.opts.reasons.map(
      (r) => button(
        ".text",
        {
          ...dataIcon(licon.Clock),
          hook: bind("click", () => ctrl2.timeout(r, data.text))
        },
        r.name.split(";")[0]
      )
    )
  ]) : div(".timeout.block", [
    strong("Moderation"),
    button(
      ".text",
      {
        ...dataIcon(licon.Clock),
        hook: bind("click", () => ctrl2.timeout(ctrl2.opts.reasons[0], data.text))
      },
      "Timeout 15 minutes"
    ),
    button(
      ".text",
      {
        ...dataIcon(licon.Clock),
        hook: bind("click", async () => {
          await reportUserText(ctrl2.opts.resourceId, data.name, data.text);
          ctrl2.timeout(ctrl2.opts.reasons[0], data.text);
        })
      },
      "Timeout and report to Lichess"
    )
  ]);
  const history2 = data.history ? div(".history.block", [
    strong("Timeout history"),
    table(
      tbody(
        ".slist",
        {
          hook: onInsert(() => pubsub.emit("content-loaded"))
        },
        data.history.map(function(e) {
          return tr([
            td(".reason", e.reason.name),
            td(".mod", e.mod),
            td(h("time.timeago", { attrs: { datetime: e.date } }))
          ]);
        })
      )
    )
  ]) : void 0;
  return [
    div(".top", { key: "mod-" + data.id }, [
      span(".text", dataIcon(licon.Agent), userLink(data)),
      button({ ...dataIcon(licon.X), hook: bind("click", ctrl2.close) })
    ]),
    div(".mchat__content.moderation", [i(".line-text.block", `"${data.text}"`), infos, timeout2, history2])
  ];
}

// ../lib/src/chat/note.ts
function noteCtrl(opts) {
  let text2 = opts.text;
  const doPost = debounce(() => {
    setNote(opts.id, text2 || "");
  }, 1e3);
  return {
    id: opts.id,
    text: () => text2,
    fetch() {
      getNote(opts.id).then((t) => {
        text2 = t || "";
        opts.redraw();
      });
    },
    post(t) {
      text2 = t;
      doPost();
    }
  };
}
function noteView(ctrl2, autofocus) {
  const text2 = ctrl2.text();
  if (text2 === void 0) return div(".loading", { hook: { insert: ctrl2.fetch } });
  return textarea()(".mchat__note", {
    attrs: { placeholder: i18n.site.typePrivateNotesHere, spellcheck: "false" },
    hook: onInsert((el) => {
      el.value = text2;
      if (autofocus) el.focus();
      blurOnEscape(el);
      $(el).on("change keyup paste", () => ctrl2.post(el.value));
    })
  });
}

// ../lib/src/chat/preset.ts
var groups = {
  start: ["hi/Hello", "gl/Good luck", "hf/Have fun!", "u2/You too!"].map(splitIt),
  end: ["gg/Good game", "wp/Well played", "ty/Thank you", "gtg/I've got to go", "bye/Bye!"].map(splitIt)
};
function presetCtrl(opts) {
  let group = opts.initialGroup;
  let said = [];
  return {
    group: () => group,
    said: () => said,
    setGroup(p) {
      if (p !== group) {
        group = p;
        if (!p) said = [];
        opts.redraw();
      }
    },
    post(preset) {
      if (!group) return;
      const sets = groups[group];
      if (!sets) return;
      if (said.includes(preset.key)) return;
      if (opts.post(preset.text)) said.push(preset.key);
    }
  };
}
function presetView(ctrl2) {
  const group = ctrl2.group();
  if (!group) return void 0;
  const sets = groups[group];
  const said = ctrl2.said();
  return sets && said.length < 2 ? div(
    ".mchat__presets",
    { key: group },
    sets.map((p) => {
      const disabled = said.includes(p.key);
      return span(
        {
          class: { disabled },
          title: p.text,
          disabled,
          hook: bind("click", () => !disabled && ctrl2.post(p))
        },
        p.key
      );
    })
  ) : void 0;
}
function splitIt(s) {
  const parts = s.split("/");
  return {
    key: parts[0],
    text: parts[1]
  };
}

// ../lib/src/chat/chatCtrl.ts
var ChatCtrl = class {
  constructor(opts, redraw) {
    this.opts = opts;
    this.redraw = redraw;
    this.maxLines = 200;
    this.maxLinesDrop = 50;
    this.allTabs = [];
    this.canPostArbitraryText = () => this.vm.writeable && !this.vm.timeout && (!this.data.loginRequired || !!this.data.userId) && !this.data.restricted;
    this.post = (text2) => {
      text2 = text2.trim();
      if (!text2) return false;
      if (text2 === "You too!" && !this.data.lines.some((l) => l.u !== this.data.userId)) return false;
      if (text2.length > 140) {
        alert("Max length: 140 chars. " + text2.length + " chars used.");
        return false;
      }
      pubsub.emit("socket.send", "talk", text2);
      return true;
    };
    this.listenToIncoming = (cb) => pubsub.on("socket.in.message", cb);
    this.onTimeout = (userId) => {
      let change = false;
      this.data.lines.forEach((l) => {
        var _a;
        if (((_a = l.u) == null ? void 0 : _a.toLowerCase()) === userId) {
          l.d = true;
          change = true;
        }
      });
      if (userId === this.data.userId) this.vm.timeout = change = true;
      if (change) {
        this.vm.domVersion++;
        this.redraw();
      }
    };
    this.onReinstate = (userId) => {
      if (userId === this.data.userId) {
        this.vm.timeout = false;
        this.redraw();
      }
    };
    this.onMessage = (line) => {
      this.data.lines.push(line);
      const nb = this.data.lines.length;
      if (nb > this.maxLines) {
        this.data.lines.splice(0, nb - this.maxLines + this.maxLinesDrop);
        this.vm.domVersion++;
      }
      this.redraw();
    };
    this.onWriteable = (v) => {
      this.vm.writeable = v;
    };
    this.onPermissions = (perms) => {
      if (isContained(this.opts.permissions, perms)) return;
      Object.assign(this.opts.permissions, perms);
      this.instanciateModeration();
    };
    this.instanciateModeration = () => {
      if (this.opts.permissions.timeout || this.opts.permissions.broadcast || this.opts.permissions.local) {
        this.maxLines = 1e3;
        this.maxLinesDrop = 500;
        this.moderation = moderationCtrl({
          reasons: this.opts.timeoutReasons || [{ key: "other", name: "Inappropriate behavior" }],
          permissions: this.opts.permissions,
          resourceId: this.data.resourceId,
          redraw: this.redraw
        });
        site.asset.loadCss({ key: "lib.chat.mod" });
      }
    };
    this.setTab = (tab = this.getTab()) => {
      this.vm.autofocus = !isMobile();
      this.storedTabKey(tab.key);
      return tab;
    };
    var _a, _b;
    this.data = opts.data;
    this.chatEnabled = storedBooleanProp(`chat.${this.data.resourceType}.enabled.${myUserId()}`, true);
    this.storedTabKey = storedStringProp(`chat.${opts.plugin ? opts.plugin.key + "." : ""}tab`, "discussion");
    if (!opts.kidMode) this.allTabs.push({ key: "discussion" });
    if (opts.noteId) this.allTabs.push({ key: "note" });
    if (opts.plugin && (opts.plugin.kidSafe || !opts.kidMode)) {
      opts.plugin.redraw = redraw;
      this.allTabs.push(opts.plugin);
    }
    this.vm = {
      loading: false,
      autofocus: false,
      timeout: (_a = opts.timeout) != null ? _a : false,
      writeable: (_b = opts.writeable) != null ? _b : false,
      domVersion: 1
      // increment to force redraw
    };
    this.note = opts.noteId ? noteCtrl({
      id: opts.noteId,
      text: opts.noteText,
      redraw: this.redraw
    }) : void 0;
    this.preset = presetCtrl({
      initialGroup: opts.preset,
      post: this.post,
      redraw: this.redraw
    });
    if (opts.kidMode) return;
    this.instanciateModeration();
    const subs = [
      ["socket.in.message", this.onMessage],
      ["socket.in.chat_timeout", this.onTimeout],
      ["socket.in.chat_reinstate", this.onReinstate],
      ["chat.writeable", this.onWriteable],
      ["chat.permissions", this.onPermissions]
    ];
    subs.forEach(([eventName, callback]) => pubsub.on(eventName, callback));
  }
  get isOptional() {
    const tabs = this.visibleTabs;
    return tabs.length === 1 && tabs[0].key === "discussion";
  }
  get visibleTabs() {
    return this.allTabs.filter((x) => {
      var _a;
      return !((_a = x.isDisabled) == null ? void 0 : _a.call(x));
    });
  }
  get plugin() {
    return this.opts.plugin;
  }
  getTab() {
    var _a;
    const tabs = this.visibleTabs;
    return this.chatEnabled() ? (_a = tabs.find((t) => t.key === this.storedTabKey())) != null ? _a : tabs[0] : tabs[tabs.length - 1];
  }
};

// ../lib/src/chat/spam.ts
var skip = (txt) => (suspLink(txt) || followMe(txt)) && !isKnownSpammer();
var selfReport = (txt) => {
  if (isKnownSpammer()) return;
  const hasSuspLink = suspLink(txt);
  if (hasSuspLink) text(`/jslog/${window.location.href.slice(-12)}?n=spam`, { method: "post" });
  if (hasSuspLink || followMe(txt)) storage.set("chat-spam", "1");
};
var isKnownSpammer = () => storage.get("chat-spam") === "1";
var spamRegex = new RegExp(
  [
    "xcamweb.com",
    "(^|[^i])chess-bot",
    "chess-cheat",
    "coolteenbitch",
    "letcafa.webcam",
    "tinyurl.com/",
    "wooga.info/",
    "bit.ly/",
    "wbt.link/",
    "eb.by/",
    "001.rs/",
    "shr.name/",
    "u.to/",
    ".3-a.net",
    ".ssl443.org",
    ".ns02.us",
    ".myftp.info",
    ".flinkup.com",
    ".serveusers.com",
    "badoogirls.com",
    "hide.su",
    "wyon.de",
    "sexdatingcz.club",
    "qps.ru",
    "tiny.cc/",
    "trasderk.blogspot.com",
    "t.ly/",
    "shorturl.at/",
    "lichess77",
    "77Casino.cfd",
    "Betspin.life"
  ].map((url) => url.replace(/\./g, "\\.").replace(/\//g, "\\/")).join("|")
);
var suspLink = (txt) => spamRegex.test(txt);
var followMeRegex = /follow me|join my team/i;
var followMe = (txt) => followMeRegex.test(txt);
var teamUrlRegex = /lichess\.org\/team\//i;
var hasTeamUrl = (txt) => teamUrlRegex.test(txt);

// ../lib/src/chat/discussion.ts
var whisperRegex = /^\/[wW](?:hisper)?\s/;
var scrollState = { pinToBottom: true, lastScrollTop: 0 };
var resizeObserver = null;
var scrollToBottom = (el, smooth) => {
  if (document.hidden || !smooth) el.scrollTop = el.scrollHeight;
  else if (el.scrollTop + el.clientHeight < el.scrollHeight)
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  scrollState.lastScrollTop = el.scrollTop;
};
function discussion_default(ctrl2) {
  if (!ctrl2.chatEnabled()) return [];
  const hasMod = !!ctrl2.moderation;
  const vnodes = [
    h(
      `ol.mchat__messages.chat-v-${ctrl2.vm.domVersion}`,
      {
        class: { "as-mod": hasMod },
        attrs: { role: "log", "aria-live": "polite", "aria-atomic": "false" },
        hook: {
          ...onInsert((el) => {
            const $el = $(el).on("click", "a.jump", (e) => {
              const ply = e.target.getAttribute("data-ply");
              if (ply) pubsub.emit("jump", ply);
            });
            $el.on("click", ".reply", (e) => {
              var _a, _b, _c, _d;
              const el2 = e.target;
              const username = (_c = (_b = (_a = el2.parentElement) == null ? void 0 : _a.querySelector(".user-link")) == null ? void 0 : _b.getAttribute("href")) == null ? void 0 : _c.slice(3);
              const input2 = (_d = el2.closest(".mchat")) == null ? void 0 : _d.querySelector("input.mchat__say");
              if (username && input2) prependChatInput(input2, `@${username} `);
            });
            if (hasMod)
              $el.on(
                "click",
                ".mod",
                (e) => {
                  var _a;
                  return (_a = ctrl2.moderation) == null ? void 0 : _a.open(e.target.parentNode);
                }
              );
            else $el.on("click", ".flag", (e) => flagReport(ctrl2, e.target));
            el.addEventListener("scroll", () => {
              if (el.scrollTop < scrollState.lastScrollTop) scrollState.pinToBottom = false;
              else if (el.scrollTop + el.clientHeight > el.scrollHeight - 10) scrollState.pinToBottom = true;
              scrollState.lastScrollTop = el.scrollTop;
            });
            resizeObserver == null ? void 0 : resizeObserver.disconnect();
            resizeObserver = new ResizeObserver(() => {
              if (scrollState.pinToBottom) scrollToBottom(el, false);
            });
            resizeObserver.observe(el);
            requestAnimationFrame(() => scrollToBottom(el, false));
          }),
          postpatch: (_, vnode) => {
            if (scrollState.pinToBottom) scrollToBottom(vnode.elm, true);
          },
          destroy(_) {
            resizeObserver == null ? void 0 : resizeObserver.disconnect();
            resizeObserver = null;
          }
        }
      },
      selectLines(ctrl2).map((line) => renderLine(ctrl2, line))
    ),
    renderInput(ctrl2)
  ];
  const presets = presetView(ctrl2.preset);
  if (presets) vnodes.push(presets);
  return vnodes;
}
function renderInput(ctrl2) {
  if (!ctrl2.vm.writeable) return void 0;
  if (ctrl2.data.loginRequired && !ctrl2.data.userId || ctrl2.data.restricted)
    return input("text")(".mchat__say", {
      placeholder: i18n.site.loginToChat,
      disabled: true
    });
  let placeholder;
  if (ctrl2.vm.timeout) placeholder = i18n.site.youHaveBeenTimedOut;
  else if (ctrl2.opts.blind) placeholder = "Chat";
  else placeholder = i18n.site.talkInChat;
  return input("text")(".mchat__say", {
    placeholder,
    autocomplete: "off",
    enterkeyhint: "send",
    maxlength: 140,
    disabled: ctrl2.vm.timeout || !ctrl2.vm.writeable,
    "aria-label": "Chat input",
    hook: onInsert((el) => setupHooks(ctrl2, el))
  });
}
function prependChatInput(chatInput, prefix) {
  if (!chatInput.value.includes(prefix)) chatInput.value = prefix + chatInput.value;
  chatInput.focus();
  chatInput.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
}
var mouchListener;
var setupHooks = (ctrl2, chatEl) => {
  const inner = tempStorage.make(`chat.input`);
  const storage2 = {
    get: () => {
      const v = inner.get();
      if (v) {
        try {
          const parsed = JSON.parse(v);
          if (parsed[0] === (ctrl2.data.opponentId || "")) {
            return parsed[1];
          }
        } catch (e) {
          console.log(`Could not parse "chat.input" value ${v}`);
        }
      }
      return void 0;
    },
    set: (txt) => {
      inner.set(JSON.stringify([ctrl2.data.opponentId || "", txt]));
    },
    inner
  };
  const previousText = storage2.get();
  if (previousText) {
    chatEl.value = previousText;
    chatEl.focus();
    if (!ctrl2.opts.public && whisperRegex.test(previousText)) chatEl.classList.add("whisper");
  } else if (ctrl2.vm.autofocus) chatEl.focus();
  chatEl.addEventListener("keydown", (e) => {
    blurIfEscape(e);
    enter((target) => {
      setTimeout(() => {
        const el = target;
        const txt = el.value;
        const pub = ctrl2.opts.public;
        if (txt === "")
          $(".input-move input").each(function() {
            this.focus();
          });
        else {
          if (!ctrl2.opts.kobold) selfReport(txt);
          if (pub && hasTeamUrl(txt)) alert("Please don't advertise teams in the chat.");
          else {
            scrollState.pinToBottom = true;
            ctrl2.post(txt);
          }
          el.value = "";
          storage2.inner.remove();
          if (!pub) el.classList.remove("whisper");
        }
      });
    })(e);
  });
  chatEl.addEventListener(
    "input",
    (e) => setTimeout(() => {
      const el = e.target;
      const txt = el.value;
      el.removeAttribute("placeholder");
      if (!ctrl2.opts.public) el.classList.toggle("whisper", whisperRegex.test(txt));
      storage2.set(txt);
    })
  );
  site.mousetrap.bind(
    "c",
    () => {
      var _a;
      return (_a = document.querySelector("input.mchat__say")) == null ? void 0 : _a.focus();
    },
    void 0,
    false
  );
  const mouchEvents = ["touchstart", "mousedown"];
  if (mouchListener)
    mouchEvents.forEach((event) => document.body.removeEventListener(event, mouchListener, { capture: true }));
  mouchListener = (e) => {
    if (!e.shiftKey && e.buttons !== 2 && e.button !== 2 && e.target !== chatEl) chatEl.blur();
  };
  chatEl.onfocus = () => mouchEvents.forEach(
    (event) => document.body.addEventListener(event, mouchListener, { passive: true, capture: true })
  );
  chatEl.onblur = () => mouchEvents.forEach((event) => document.body.removeEventListener(event, mouchListener, { capture: true }));
};
var sameLines = (l1, l2) => l1.d && l2.d && l1.u === l2.u;
function selectLines(ctrl2) {
  const ls = [];
  let prev2;
  ctrl2.data.lines.forEach((line) => {
    if (!line.d && (!prev2 || !sameLines(prev2, line)) && (!line.r || (line.u || "").toLowerCase() === ctrl2.data.userId) && !skip(line.t))
      ls.push(line);
    prev2 = line;
  });
  return ls;
}
var updateText = (opts) => (oldVnode, vnode) => {
  if (vnode.data.lichessChat !== oldVnode.data.lichessChat)
    vnode.elm.innerHTML = enhance(vnode.data.lichessChat, opts);
};
var profileLinkRegex = /(https:\/\/)?lichess\.org\/@\/([a-zA-Z0-9_-]+)/g;
var processProfileLink = (text2) => text2.replace(profileLinkRegex, "@$2");
function renderText(t, opts) {
  const processedText = processProfileLink(t);
  if (isMoreThanText(processedText)) {
    const hook = updateText(opts);
    return h("t", { lichessChat: processedText, hook: { create: hook, update: hook } });
  }
  return h("t", processedText);
}
var userThunk = (name, title, patronColor, flair) => userLink({ name, title, patronColor, line: !!patronColor, flair, online: !!patronColor });
var actionIcons = (ctrl2, line) => {
  if (!ctrl2.data.userId || !line.u || ctrl2.data.userId === line.u) return [];
  const icons = [];
  if (ctrl2.canPostArbitraryText() && !ctrl2.data.resourceId.startsWith("game"))
    icons.push(
      h("action.reply", {
        attrs: { "data-icon": licon.Back, title: "Reply" }
      })
    );
  icons.push(
    ctrl2.moderation ? lineAction() : h("action.flag", {
      attrs: { "data-icon": licon.CautionTriangle, title: "Report", "data-text": line.t }
    })
  );
  return icons;
};
function renderLine(ctrl2, line) {
  var _a, _b, _c;
  const textNode = renderText(line.t, ctrl2.opts.enhance);
  if (line.u === "lichess") return li(".system", textNode);
  if (line.c) return li([span(".color", "[" + line.c + "]"), textNode]);
  const userNode = thunk("a", line.u, userThunk, [line.u, line.title, line.pc, line.f]);
  const userId = (_a = line.u) == null ? void 0 : _a.toLowerCase();
  const myUserId2 = ctrl2.data.userId;
  const mentioned = !!myUserId2 && !!((_b = line.t.match(userPattern)) == null ? void 0 : _b.find((mention) => mention.trim().toLowerCase() === `@${ctrl2.data.userId}`));
  return li(
    {
      class: {
        me: userId === myUserId2,
        host: !!(userId && ((_c = ctrl2.data.hostIds) == null ? void 0 : _c.includes(userId))),
        mentioned
      }
    },
    [...actionIcons(ctrl2, line), userNode, " ", textNode]
  );
}

// ../lib/src/chat/renderChat.ts
function renderChat(ctrl2, hook = {}) {
  return hl(
    "section.mchat" + (ctrl2.isOptional ? ".mchat-optional" : ""),
    { class: { "mchat-mod": !!ctrl2.moderation }, hook },
    moderationView(ctrl2.moderation) || normalView(ctrl2)
  );
}
function normalView(ctrl2) {
  const active = ctrl2.getTab();
  return [
    div(`.mchat__tabs.nb_${ctrl2.visibleTabs.length}`, { role: "tablist" }, [
      ctrl2.visibleTabs.map((t) => renderTab(ctrl2, t, active))
    ]),
    div(
      `.mchat__content.${active.key}`,
      active.key === "note" && ctrl2.note ? [noteView(ctrl2.note, ctrl2.vm.autofocus)] : ctrl2.plugin && active.key === ctrl2.plugin.key ? [ctrl2.plugin.view()] : discussion_default(ctrl2)
    )
  ];
}
var renderTab = (ctrl2, tab, active) => hl(
  "button.mchat__tab." + tab.key,
  {
    attrs: { role: "tab" },
    class: { "mchat__tab-active": tab.key === active.key },
    hook: bind("click", (e) => {
      if (e.target.closest("input,label")) return;
      ctrl2.setTab(tab);
      ctrl2.redraw();
    })
  },
  tabName(ctrl2, tab)
);
function tabName(ctrl2, tab) {
  var _a;
  if (tab.key === "discussion") {
    const id = `chat-toggle-${ctrl2.data.id}`;
    return [
      span(ctrl2.data.name),
      ctrl2.isOptional && cmnToggleProp({ id, prop: ctrl2.chatEnabled, redraw: ctrl2.redraw })
    ];
  }
  if (tab.key === "note") return [span(i18n.site.notes)];
  if (tab.key === ((_a = ctrl2.plugin) == null ? void 0 : _a.key)) return [span(ctrl2.plugin.name)];
  return [];
}

// ../lib/src/chat/standalone.ts
function standaloneChat(data) {
  const opts = { el: document.querySelector(".mchat"), ...data };
  const patch2 = init([classModule, attributesModule]);
  const ctrl2 = new ChatCtrl(opts, redraw);
  const blueprint = renderChat(ctrl2);
  opts.el.innerHTML = "";
  let vnode = patch2(opts.el, blueprint);
  function redraw() {
    vnode = patch2(vnode, renderChat(ctrl2));
  }
  return ctrl2;
}

// ../lib/src/menuHover.ts
function menuHover_default() {
  if ("ontouchstart" in window) return;
  const interval = 200;
  const sensitivity = 8;
  let cX;
  let cY;
  const track = (ev) => {
    cX = ev.pageX;
    cY = ev.pageY;
  };
  let state = {};
  $("#topnav.hover").each(function() {
    const $el = $(this).removeClass("hover");
    const handler = () => $el.toggleClass("hover");
    const compare = () => {
      if (Math.sqrt((state.pX - cX) * (state.pX - cX) + (state.pY - cY) * (state.pY - cY)) < sensitivity) {
        $el.off(state.event, track);
        delete state.timeoutId;
        state.isActive = true;
        handler();
      } else {
        state.pX = cX;
        state.pY = cY;
        state.timeoutId = setTimeout(compare, interval);
      }
    };
    const handleHover = function(ev) {
      if (state.timeoutId) {
        clearTimeout(state.timeoutId);
        delete state.timeoutId;
      }
      const mousemove = state.event = "mousemove";
      if (ev.type === "mouseover") {
        if (state.isActive || ev.buttons) return;
        state.pX = ev.pageX;
        state.pY = ev.pageY;
        $el.off(mousemove, track).on(mousemove, track);
        state.timeoutId = setTimeout(compare, interval);
      } else {
        if (!state.isActive) return;
        $el.off(mousemove, track);
        state = {};
        handler();
      }
    };
    $el.on("mouseover", handleHover).on("mouseleave", handleHover);
  });
}

// ../../node_modules/.pnpm/ab@https+++codeload.github.com+lichess-org+ab-stub+tar.gz+e391b56a82b7c71e7663082a797f6fc21b18776d/node_modules/ab/round.js
function init3(round) {
}
function move(round, meta, emit) {
}

// ../keyboardMove/src/keyboardChecker.ts
var KeyboardChecker = class {
  constructor() {
    this.keys = [];
    this.oks = 0;
    this.kos = 0;
    this.prev = "";
    this.press = (e) => {
      const v = e.target.value;
      if (v === this.prev) return;
      this.prev = v;
      if (e.key.length === 1) this.keys.push(e.key);
      else {
        if (v === "") this.clear();
        else if (e.key === "Enter") {
          if (v.length > 1) {
            if (v.split("").every((c) => this.keys.includes(c))) this.oks++;
            else {
              this.kos++;
              if (this.kos === 9 && this.kos > this.oks) pubsub.emit("ab.rep", "kbc");
            }
          }
        }
      }
    };
    this.clear = () => {
      this.keys = [];
    };
  }
};

// ../keyboardMove/src/exports.ts
function render2(ctrl2) {
  if (!ctrl2) return h("div.keyboard-move");
  return h("div.keyboard-move", [
    h("input", {
      attrs: { spellcheck: "false", autocomplete: "off" },
      hook: onInsert(
        (input2) => site.asset.loadEsm("keyboardMove", { init: { input: input2, ctrl: ctrl2 } }).then((m) => ctrl2.registerHandler(m))
      )
    }),
    ctrl2.isFocused() ? h("em", "Enter SAN (Nc3), ICCF (2133) or UCI (b1c3) moves, type ? to learn more") : h("strong", ["Press ", h("kbd", "m"), " to focus"])
  ]);
}
function ctrl(root) {
  var _a, _b;
  const isFocused = propWithEffect(false, root.redraw);
  let handler;
  let lastSelect = performance.now();
  let lastFen;
  let cg;
  const select = (key) => {
    if (cg.state.selected === key) cg.cancelMove();
    else {
      cg.selectSquare(key, true);
      lastSelect = performance.now();
    }
  };
  let usedSan = false;
  return {
    drop(key, piece) {
      var _a2;
      const role = charToRole(piece);
      const crazyhousePockets = (_a2 = root.getCrazyhousePockets) == null ? void 0 : _a2.call(root);
      const color = root.data.player.color === "both" ? cg.state.movable.color : root.data.player.color;
      if (!color || color === "both") return;
      if (!root.crazyValid || !root.sendNewPiece) return;
      if (!role || !crazyhousePockets || cg.state.pieces.has(key)) return;
      if (role === "king" || !crazyhousePockets[color === "white" ? 0 : 1][role]) return;
      if (!root.crazyValid(role, key)) return;
      cg.cancelMove();
      cg.newPiece({ role, color }, key);
      root.sendNewPiece(role, key, false);
    },
    promote(orig, dest, piece) {
      const role = charToRole(piece);
      const variant = root.data.game.variant.key;
      if (!role || role === "pawn" || role === "king" && variant !== "antichess") return;
      cg.cancelMove();
      promote(cg, dest, role);
      root.pluginMove(orig, dest, role);
    },
    update(up) {
      if (up.cg) cg = up.cg;
      if (handler) handler(up.fen, cg.state.movable.dests, up.canMove);
      lastFen = up.fen;
    },
    registerHandler(h2) {
      handler = h2;
      if (lastFen) handler(lastFen, cg.state.movable.dests);
    },
    san(orig, dest) {
      usedSan = true;
      cg.cancelMove();
      select(orig);
      select(dest);
      cg.cancelMove();
    },
    select,
    hasSelected: () => cg.state.selected,
    confirmMove: () => root.submitMove ? root.submitMove(true) : null,
    usedSan,
    legalSans: null,
    arrowNavigate(arrowKey) {
      var _a2, _b2;
      if (root.handleArrowKey) {
        (_a2 = root.handleArrowKey) == null ? void 0 : _a2.call(root, arrowKey);
        return;
      }
      const arrowKeyToPlyDelta = {
        ArrowUp: -999,
        ArrowDown: 999,
        ArrowLeft: -1,
        ArrowRight: 1
      };
      (_b2 = root.userJumpPlyDelta) == null ? void 0 : _b2.call(root, arrowKeyToPlyDelta[arrowKey]);
    },
    justSelected: () => performance.now() - lastSelect < 500,
    draw: () => root.offerDraw ? root.offerDraw(true, true) : null,
    resign: (v, immediately) => root.resign ? root.resign(v, immediately) : null,
    next: () => {
      var _a2;
      return (_a2 = root.nextPuzzle) == null ? void 0 : _a2.call(root);
    },
    vote: (v) => {
      var _a2;
      return (_a2 = root.vote) == null ? void 0 : _a2.call(root, v);
    },
    showHelp: () => domDialog({
      closeButton: true,
      class: "help.keyboard-move-help",
      htmlUrl: "/help/keyboard-move",
      modal: true,
      show: true,
      easyClose: "clickOutside"
    }),
    isFocused,
    checker: root.speakClock ? new KeyboardChecker() : void 0,
    opponent: (_b = (_a = root.data.opponent) == null ? void 0 : _a.user) == null ? void 0 : _b.username,
    speakClock: root.speakClock,
    goBerserk: root.goBerserk
  };
}

// ../voice/src/mic.ts
var Mic = class {
  constructor() {
    this.recId = "default";
    this.language = "en";
    this.deviceId = storedStringProp("voice.micDeviceId", "default");
    this.recs = new Switch();
    this.ctrl = () => {
    };
    this.ctrlState = ["", "status"];
    this.voskStatus = "";
    this.busy = false;
    this.interrupt = false;
    this.paused = 0;
    this.soundListener = (event) => {
      switch (event) {
        case "start":
          return this.pause();
        case "stop":
          return this.resume();
      }
    };
  }
  get lang() {
    return this.language;
  }
  setLang(lang) {
    if (lang === this.language) return;
    this.stop();
    this.language = lang;
  }
  async getMics() {
    return navigator.mediaDevices.enumerateDevices().then((d) => d.filter((d2) => d2.kind === "audioinput" && d2.label));
  }
  get micId() {
    return this.deviceId();
  }
  setMic(id) {
    var _a;
    const listening2 = this.isListening;
    this.stop();
    this.deviceId(id);
    this.recs.close();
    (_a = this.audioCtx) == null ? void 0 : _a.close();
    this.audioCtx = void 0;
    if (listening2) this.start();
  }
  setController(ctrl2) {
    this.ctrl = ctrl2;
    this.ctrl(...this.ctrlState);
  }
  addListener(listener, also = {}) {
    var _a, _b;
    const recId = (_a = also.recId) != null ? _a : "default";
    if (!this.recs.items.has(recId)) throw `No recognizer for '${recId}'`;
    this.recs.items.get(recId).listenerMap.set((_b = also.listenerId) != null ? _b : recId, listener);
  }
  removeListener(listenerId) {
    this.recs.items.forEach((v) => v.listenerMap.delete(listenerId));
  }
  initRecognizer(words, also = {}) {
    var _a, _b;
    if (words.length === 0) {
      this.recs.remove(also.recId);
      return;
    }
    const recId = (_a = also.recId) != null ? _a : "default";
    const rec = new RecNode(words.slice(), !!also.partial);
    if ((_b = this.vosk) == null ? void 0 : _b.isLoaded(this.lang)) this.initKaldi(recId, rec);
    this.recs.add(recId, rec);
    if (also.listener) this.addListener(also.listener, { recId, listenerId: also.listenerId });
  }
  setRecognizer(recId = "default") {
    var _a;
    this.recId = recId;
    if (!this.isListening) return;
    this.recs.set(recId);
    (_a = this.vosk) == null ? void 0 : _a.select(recId);
  }
  async start(listen = true) {
    var _a;
    try {
      if (listen && this.isListening && this.recId === this.recs.key) return;
      this.busy = true;
      await this.initModel();
      if (!this.busy) throw "";
      for (const [recId, rec] of this.recs.items) this.initKaldi(recId, rec);
      this.recs.set(listen && this.recId);
      (_a = this.vosk) == null ? void 0 : _a.select(listen && this.recId);
      this.micTrack.enabled = listen;
      this.busy = false;
      site.sound.listeners.add(this.soundListener);
      this.broadcast(listen ? "Listening..." : "", "start");
    } catch (e) {
      if (e instanceof DOMException && e.name === "NotAllowedError") this.stop(["No permission", "error"]);
      else this.stop([e.toString(), "error"]);
      if (e !== "") throw e;
    }
  }
  stop(reason = ["", "stop"]) {
    var _a, _b;
    site.sound.listeners.delete(this.soundListener);
    if (this.micTrack) this.micTrack.enabled = false;
    (_a = this.download) == null ? void 0 : _a.abort();
    this.download = void 0;
    this.paused = 0;
    this.busy = false;
    this.recs.set(false);
    (_b = this.vosk) == null ? void 0 : _b.select(false);
    this.broadcast(...reason);
  }
  get isListening() {
    var _a;
    return !!this.recs.value && !!(((_a = this.micTrack) == null ? void 0 : _a.enabled) || this.paused) && !this.isBusy;
  }
  get isBusy() {
    return this.busy;
  }
  get status() {
    return this.voskStatus;
  }
  stopPropagation() {
    this.interrupt = true;
  }
  get micTrack() {
    var _a;
    return (_a = this.mediaStream) == null ? void 0 : _a.getAudioTracks()[0];
  }
  initKaldi(recId, rec) {
    var _a;
    if (rec.node) return;
    rec.node = (_a = this.vosk) == null ? void 0 : _a.initRecognizer({
      recId,
      audioCtx: this.audioCtx,
      partial: rec.partial,
      words: rec.words,
      broadcast: this.broadcast.bind(this)
    });
  }
  async initModel() {
    var _a, _b;
    if ((_a = this.vosk) == null ? void 0 : _a.isLoaded(this.lang)) {
      await this.initAudio();
      return;
    }
    this.broadcast("Loading...");
    const modelUrl = site.asset.url(models.get(this.lang));
    const downloadAsync = this.downloadModel(`/vosk/${modelUrl.replace(/[\W]/g, "_")}`);
    const audioAsync = this.initAudio();
    (_b = this.vosk) != null ? _b : this.vosk = await site.asset.loadEsm("voice.vosk");
    await downloadAsync;
    await this.vosk.initModel(modelUrl, this.lang);
    await audioAsync;
  }
  async initAudio() {
    var _a, _b;
    if (((_a = this.audioCtx) == null ? void 0 : _a.state) === "suspended") await this.audioCtx.resume();
    if (((_b = this.audioCtx) == null ? void 0 : _b.state) === "running") return;
    else if (this.audioCtx) throw `Error ${this.audioCtx.state}`;
    this.mediaStream = await navigator.mediaDevices.getUserMedia({
      video: false,
      audio: {
        sampleRate: { ideal: 16e3 },
        echoCancellation: { ideal: true },
        noiseSuppression: { ideal: true },
        deviceId: this.micId
      }
    });
    this.audioCtx = new AudioContext({
      sampleRate: this.mediaStream.getAudioTracks()[0].getSettings().sampleRate
    });
    this.micSource = this.audioCtx.createMediaStreamSource(this.mediaStream);
    this.recs.setContext({ source: this.micSource, ctx: this.audioCtx });
  }
  broadcast(text2, msgType = "status", forMs = 0) {
    var _a, _b;
    this.ctrlState = [text2, msgType];
    this.ctrl(text2, msgType);
    if (msgType === "status" || msgType === "full") window.clearTimeout(this.broadcastTimeout);
    this.voskStatus = text2;
    for (const li2 of (_b = (_a = this.recs.items.get(this.recId)) == null ? void 0 : _a.listeners) != null ? _b : []) {
      if (!this.interrupt) li2(text2, msgType);
    }
    this.interrupt = false;
    this.broadcastTimeout = forMs > 0 ? window.setTimeout(() => this.broadcast(""), forMs) : void 0;
  }
  async downloadModel(emscriptenPath) {
    const voskStore = await objectStorage({
      db: "/vosk",
      store: "FILE_DATA",
      version: 21,
      upgrade: (_, idbStore) => {
        idbStore == null ? void 0 : idbStore.createIndex("timestamp", "timestamp", { unique: false });
      }
    });
    if (await voskStore.count(`${emscriptenPath}/extracted.ok`) > 0) return;
    const modelBlob = await new Promise((resolve, reject) => {
      this.download = new XMLHttpRequest();
      this.download.open("GET", site.asset.url(models.get(this.lang)), true);
      this.download.responseType = "arraybuffer";
      this.download.onerror = (_) => reject(new Error("Failed. See console"));
      this.download.onabort = (_) => reject(new Error("Aborted"));
      this.download.onprogress = (e) => {
        this.broadcast(
          e.total <= 0 ? "Downloading..." : `Downloaded ${Math.round(100 * e.loaded / e.total)}% of ${Math.round(e.total / 1e6)}MB`
        );
      };
      this.download.onload = (_) => {
        var _a, _b, _c;
        if (((_a = this.download) == null ? void 0 : _a.status) !== 200) reject(new Error(`${(_b = this.download) == null ? void 0 : _b.status} Failed`));
        else resolve((_c = this.download) == null ? void 0 : _c.response);
      };
      this.download.send();
    });
    this.broadcast("Extracting...");
    const now = /* @__PURE__ */ new Date();
    await voskStore.put(emscriptenPath, { timestamp: now, mode: 16877 });
    await voskStore.put(`${emscriptenPath}/downloaded.ok`, {
      contents: new Uint8Array([]),
      timestamp: now,
      mode: 33206
    });
    await voskStore.remove(`${emscriptenPath}/downloaded.tar.gz`);
    await voskStore.put(`${emscriptenPath}/downloaded.tar.gz`, {
      contents: new Uint8Array(modelBlob),
      timestamp: now,
      mode: 33188
    });
    voskStore.txn("readwrite").objectStore("FILE_DATA").index("timestamp");
  }
  // pause/resume use a counter so calls must be balanced.
  // short duration interruptions, use start/stop otherwise
  pause() {
    var _a;
    if (++this.paused !== 1 || !((_a = this.micTrack) == null ? void 0 : _a.enabled)) return;
    this.micTrack.enabled = false;
  }
  resume() {
    this.paused = Math.min(this.paused - 1, 0);
    if (this.paused !== 0 || this.micTrack === void 0) return;
    this.micTrack.enabled = !!this.recs.value;
  }
};
var models = /* @__PURE__ */ new Map([
  ["ca", "lifat/vosk/model-ca-0.4.tar.gz"],
  ["cn", "lifat/vosk/model-cn-0.22.tar.gz"],
  ["cs", "lifat/vosk/model-cs-0.4.tar.gz"],
  ["de", "lifat/vosk/model-de-0.15.tar.gz"],
  ["en", "lifat/vosk/model-en-us-0.15.tar.gz"],
  ["eo", "lifat/vosk/model-eo-0.42.tar.gz"],
  ["es", "lifat/vosk/model-es-0.42.tar.gz"],
  ["fa", "lifat/vosk/model-fa-0.4.tar.gz"],
  ["fr", "lifat/vosk/model-fr-0.22.tar.gz"],
  ["hi", "lifat/vosk/model-hi-0.22.tar.gz"],
  ["it", "lifat/vosk/model-it-0.22.tar.gz"],
  ["ja", "lifat/vosk/model-ja-0.22.tar.gz"],
  ["ko", "lifat/vosk/model-ko-0.22.tar.gz"],
  ["kz", "lifat/vosk/model-kz-0.15.tar.gz"],
  ["nl", "lifat/vosk/model-nl-0.22.tar.gz"],
  ["pl", "lifat/vosk/model-pl-0.22.tar.gz"],
  ["pt", "lifat/vosk/model-pt-0.3.tar.gz"],
  ["ru", "lifat/vosk/model-ru-0.22.tar.gz"],
  ["tr", "lifat/vosk/model-tr-0.3.tar.gz"],
  ["uk", "lifat/vosk/model-uk-v3.tar.gz"],
  ["uz", "lifat/vosk/model-uz-0.22.tar.gz"],
  ["vi", "lifat/vosk/model-vi-0.4.tar.gz"]
]);
var RecNode = class {
  constructor(words, partial) {
    this.listenerMap = /* @__PURE__ */ new Map();
    this.words = words;
    this.partial = partial;
  }
  select(audio) {
    if (!(audio == null ? void 0 : audio.source) || !this.node) return;
    audio.source.connect(this.node);
    this.node.connect(audio.ctx.destination);
  }
  deselect() {
    var _a;
    (_a = this.node) == null ? void 0 : _a.disconnect();
  }
  close() {
    this.node = void 0;
  }
  get listeners() {
    return [...this.listenerMap.values()].reverse();
  }
};

// ../voice/src/voice.ts
function makeVoice(opts) {
  let keyupTimeout;
  let shiftDown = false;
  const mic = new Mic();
  const enabled = storedBooleanProp("voice.on", false);
  const pushTalk = storedBooleanPropWithEffect("voice.pushTalk", false, (val) => {
    mic.stop();
    enabled(val);
    if (enabled()) mic.start(!val);
  });
  const lang = storedStringPropWithEffect("voice.lang", "en", (code) => {
    var _a;
    if (code === mic.lang) return;
    mic.setLang(code);
    (_a = opts.module) == null ? void 0 : _a.call(opts).initGrammar().then(() => {
      if (enabled()) mic.start(!pushTalk());
    });
  });
  mic.setLang(lang());
  document.addEventListener("keydown", (e) => {
    var _a;
    if (e.key !== "Shift" || shiftDown) return;
    shiftDown = true;
    (_a = window.speechSynthesis) == null ? void 0 : _a.cancel();
    if (pushTalk()) mic.start();
    clearTimeout(keyupTimeout);
  });
  document.addEventListener("keyup", (e) => {
    if (e.key !== "Shift") return;
    shiftDown = false;
    if (!pushTalk()) return;
    clearTimeout(keyupTimeout);
    keyupTimeout = setTimeout(() => mic.stop(), 600);
  });
  if (pushTalk()) mic.start(false);
  else if (enabled()) mic.start(true);
  const ctrl2 = {
    mic,
    lang,
    micId,
    enabled,
    toggle: toggle2,
    pushTalk,
    flash,
    showPrefs: toggle(false, opts.redraw),
    module: () => {
      var _a;
      return (_a = opts.module) == null ? void 0 : _a.call(opts);
    },
    moduleId: opts.tpe
  };
  return ctrl2;
  function toggle2() {
    if (pushTalk()) {
      enabled(false);
      pushTalk(false);
    } else enabled(!enabled()) ? mic.start() : mic.stop();
    if (opts.tpe === "move" && once("voice.rtfm")) openHelpDialog(ctrl2);
  }
  function micId(deviceId) {
    if (deviceId) mic.setMic(deviceId);
    return mic.micId;
  }
}
function makeVoiceMove(ctrl2, initial) {
  let move2;
  const voice = makeVoice({ redraw: ctrl2.redraw, module: () => move2, tpe: "move" });
  site.asset.loadEsm("voice.move", { init: { root: ctrl2, voice, initial } }).then((x) => move2 = x);
  return {
    ctrl: voice,
    initGrammar: () => move2 == null ? void 0 : move2.initGrammar(),
    update: (up) => move2 == null ? void 0 : move2.update(up),
    listenForResponse: (key, action) => move2 == null ? void 0 : move2.listenForResponse(key, action),
    question: () => move2 == null ? void 0 : move2.question(),
    promotionHook: () => move2 == null ? void 0 : move2.promotionHook(),
    allPhrases: () => move2 == null ? void 0 : move2.allPhrases(),
    prefNodes: () => move2 == null ? void 0 : move2.prefNodes()
  };
}

// ../lib/src/game/clock/clockCtrl.ts
var ClockCtrl = class {
  constructor(data, pref, ticking, opts) {
    this.opts = opts;
    this.emergSound = {
      play: () => site.sound.play("lowTime"),
      delay: 2e4,
      playable: {
        white: true,
        black: true
      }
    };
    this.elements = { white: {}, black: {} };
    this.timeRatio = (millis) => Math.min(1, millis * this.timeRatioDivisor);
    this.setClock = (d) => {
      const delayMs = (d.delay || 0) * 10;
      this.times = {
        white: d.white * 1e3,
        black: d.black * 1e3,
        activeColor: d.ticking,
        lastUpdate: performance.now() + delayMs
      };
      if (d.ticking) this.scheduleTick(this.times[d.ticking], delayMs);
    };
    this.addTime = (color, time) => {
      this.times[color] += time * 10;
    };
    this.stopClock = () => {
      const color = this.times.activeColor;
      if (color) {
        const curElapse = this.elapsed();
        this.times[color] = Math.max(0, this.times[color] - curElapse);
        this.times.activeColor = void 0;
        return curElapse;
      }
    };
    this.hardStopClock = () => this.times.activeColor = void 0;
    this.scheduleTick = (time, extraDelay) => {
      if (this.tickTimeout !== void 0) clearTimeout(this.tickTimeout);
      const tickInterval = site.blindMode ? 1e3 : this.showTenths(time) ? 100 : 500;
      this.tickTimeout = setTimeout(this.tick, time % tickInterval + 1 + extraDelay);
    };
    // Should only be invoked by scheduleTick.
    this.tick = () => {
      this.tickTimeout = void 0;
      const color = this.times.activeColor;
      if (color === void 0) return;
      const now = performance.now();
      const millis = Math.max(0, this.times[color] - this.elapsed(now));
      this.scheduleTick(millis, 0);
      if (millis === 0) this.opts.onFlag();
      else updateElements(this, this.elements[color], millis);
      if (this.opts.alarmColor === color) {
        if (this.alarmAction && millis < this.alarmAction.seconds * 1e3) {
          this.alarmAction.fire();
          this.alarmAction = void 0;
        }
        if (this.emergSound.playable[color]) {
          if (millis < this.emergMs && !(now < this.emergSound.next)) {
            this.emergSound.play();
            this.emergSound.next = now + this.emergSound.delay;
            this.emergSound.playable[color] = false;
          }
        } else if (millis > 1.5 * this.emergMs) {
          this.emergSound.playable[color] = true;
        }
      }
    };
    this.elapsed = (now = performance.now()) => Math.max(0, now - this.times.lastUpdate);
    this.millisOf = (color) => this.times.activeColor === color ? Math.max(0, this.times[color] - this.elapsed()) : this.times[color];
    this.isRunning = () => this.times.activeColor !== void 0;
    this.speak = () => {
      const msgs = COLORS.map((color) => `${i18n.site[color]} - ${formatClockTimeVerbal(this.millisOf(color))}`);
      site.sound.say(msgs.join(". "), false, true, true);
    };
    this.config = data;
    this.showTenths = pref.clockTenths === ShowClockTenths.Never ? () => false : pref.clockTenths === ShowClockTenths.Below10Secs ? (time) => time < 1e4 : (time) => time < 36e5;
    this.showBar = pref.clockBar && !site.blindMode;
    this.barTime = 1e3 * (Math.max(data.initial, 2) + 5 * data.increment);
    this.timeRatioDivisor = 1 / this.barTime;
    this.emergMs = 1e3 * Math.min(60, data.initial < 60 ? Math.max(2, data.initial * 0.2) : Math.max(10, data.initial * 0.125));
    this.setClock({
      white: data.white,
      black: data.black,
      ticking
    });
  }
};

// ../lib/src/notification.ts
var notifications = [];
var listening = false;
function listenToFocus() {
  if (!listening) {
    listening = true;
    window.addEventListener("focus", () => {
      notifications.forEach((n) => n.close());
      notifications = [];
    });
  }
}
function notify(msg) {
  const store = storage.make("just-notified");
  if (document.hasFocus() || Date.now() - parseInt(store.get(), 10) < 1e3) return;
  store.set(String(Date.now()));
  if ($.isFunction(msg)) msg = msg();
  const notification = new Notification("lichess.org", {
    icon: site.asset.url("logo/lichess-favicon-256.png"),
    body: msg
  });
  notification.onclick = () => window.focus();
  notifications.push(notification);
  listenToFocus();
}
function notification_default(msg) {
  if (document.hasFocus() || !("Notification" in window)) return;
  if (Notification.permission === "granted") setTimeout(notify, 10 + Math.random() * 500, msg);
}

// ../lib/src/poolRangeStorage.ts
var makeKey = (username, poolId) => `lobby-pool-range.${username || "anon"}.${poolId}`;
var set = (username, poolId, range) => {
  const key = makeKey(username, poolId);
  if (range) storage.set(key, range);
  else storage.remove(key);
};
var get = (username, poolId) => storage.get(makeKey(username, poolId));
var shiftRangeAfter = (game2) => {
  var _a, _b, _c;
  const username = (_a = game2.player.user) == null ? void 0 : _a.username;
  const delta = game2.player.ratingDiff;
  if (game2.game.variant.key === "standard" && username && delta && defined((_b = game2.clock) == null ? void 0 : _b.initial) && defined((_c = game2.clock) == null ? void 0 : _c.increment)) {
    const poolId = `${game2.clock.initial / 60}+${game2.clock.increment}`;
    const currRange = get(username, poolId);
    if (!currRange) return;
    const [min, max] = currRange.split("-").map(Number);
    set(username, poolId, `${min + delta}-${max + delta}`);
  }
};

// ../lib/src/view/zen.ts
var setZen = throttlePromiseDelay(
  () => 1e3,
  (zen) => text("/pref/zen", {
    method: "post",
    body: form({ zen: zen ? 1 : 0 })
  })
);
function toggleZenMode({ unconditional } = {}) {
  const $body = $("body");
  const zen = $body.toggleClass("zen").hasClass("zen");
  window.dispatchEvent(new Event("resize"));
  if (unconditional || !$body.hasClass("zen-auto")) {
    setZen(zen);
  }
}

// ../lib/src/wakeLock.ts
var primerEvents = ["touchend", "pointerup", "pointerdown", "mousedown", "keydown"];
var wakeLock = null;
var keepScreenAwake = false;
function request() {
  keepScreenAwake = true;
  acquire();
}
function release() {
  keepScreenAwake = false;
  wakeLock == null ? void 0 : wakeLock.release().catch(() => {
  });
  wakeLock = null;
}
function primer() {
  if (!wakeLock && keepScreenAwake) acquire();
}
function acquire() {
  var _a;
  if ("wakeLock" in navigator)
    (_a = navigator.wakeLock) == null ? void 0 : _a.request("screen").then((sentinel) => {
      wakeLock = sentinel;
      primerEvents.forEach((e) => window.removeEventListener(e, primer, { capture: true }));
      primerEvents = [];
    }).catch(() => wakeLock = null);
}
primerEvents.forEach((e) => window.addEventListener(e, primer, { capture: true }));
document.addEventListener("visibilitychange", () => {
  if (keepScreenAwake && (!wakeLock || wakeLock.released) && !document.hidden) acquire();
  else if (document.hidden) {
    wakeLock == null ? void 0 : wakeLock.release().catch(() => {
    });
    wakeLock = null;
  }
});

// ../round/src/atomic.ts
function capture(ctrl2, key) {
  const exploding = [];
  const diff = /* @__PURE__ */ new Map();
  const orig = key2pos(key);
  const minX = Math.max(0, orig[0] - 1);
  const maxX = Math.min(7, orig[0] + 1);
  const minY = Math.max(0, orig[1] - 1);
  const maxY = Math.min(7, orig[1] + 1);
  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      const k = pos2key([x, y]);
      if (k) {
        exploding.push(k);
        const p = ctrl2.chessground.state.pieces.get(k);
        const explodes = p && (k === key || p.role !== "pawn");
        if (explodes) diff.set(k, void 0);
      }
    }
  }
  ctrl2.chessground.setPieces(diff);
  ctrl2.chessground.explode(exploding);
}

// ../round/src/blur.ts
var lastFocus = 0;
var focusCutoff = 0;
function init4(withBlur) {
  if (!withBlur) focusCutoff = Date.now() + 1e4;
  window.addEventListener("focus", () => lastFocus = Date.now());
}
var get2 = () => lastFocus >= focusCutoff;
var onMove = () => focusCutoff = Date.now() + 1e3;

// ../round/src/cevalSub.ts
var found = false;
var truncateFen = (fen) => fen.split(" ")[0];
function subscribe(ctrl2) {
  var _a;
  if (ctrl2.data.opponent.ai) return;
  if (((_a = ctrl2.data.player.user) == null ? void 0 : _a.title) === "BOT") return;
  storage.fire("ceval.pullThePlug");
  storage.make("ceval.fen").listen((e) => {
    const d = ctrl2.data;
    const step = lastStep(ctrl2.data);
    if (!found && step.ply > 14 && playedTurns(ctrl2.data) > 5 && ctrl2.isPlaying() && e.value && truncateFen(step.fen) === truncateFen(e.value)) {
      text(`/jslog/${d.game.id}${d.player.id}?n=ceval`, { method: "post" });
      found = true;
    }
  });
}
function publish(d, move2) {
  if (d.opponent.ai) storage.fire("ceval.fen", move2.fen);
}

// ../round/src/corresClock/corresClockCtrl.ts
var CorresClockController = class {
  constructor(root, data, onFlag) {
    this.root = root;
    this.data = data;
    this.onFlag = onFlag;
    this.timePercent = (color) => Math.max(0, Math.min(100, this.times[color] * this.timePercentDivisor));
    this.update = (white, black) => {
      this.times = {
        white: white * 1e3,
        black: black * 1e3,
        lastUpdate: performance.now()
      };
    };
    this.tick = (color) => {
      const now = performance.now();
      this.times[color] -= now - this.times.lastUpdate;
      this.times.lastUpdate = now;
      if (this.times[color] <= 0) this.onFlag();
    };
    this.millisOf = (color) => Math.max(0, this.times[color]);
    this.timePercentDivisor = 0.1 / data.increment;
    this.update(data.white, data.black);
    this.ticker = setInterval(() => {
      if (!root.data.correspondence || !root.corresClock) return clearInterval(this.ticker);
      this.tick(root.data.game.player);
      root.redraw();
    }, 1e3);
  }
};

// ../round/src/crazy/crazyCtrl.ts
var pieceRoles = ["pawn", "knight", "bishop", "rook", "queen"];
function drag(ctrl2, e) {
  if (e.button !== void 0 && e.button !== 0) return;
  if (ctrl2.replaying() || !ctrl2.isPlaying()) return;
  const el = e.target;
  const role = el.getAttribute("data-role");
  const color = el.getAttribute("data-color");
  const number = el.getAttribute("data-nb");
  if (!role || !color || number === "0") return;
  e.stopPropagation();
  e.preventDefault();
  dragNewPiece(ctrl2.chessground.state, { color, role }, e);
}
var dropWithKey = false;
var dropWithDrag = false;
var mouseIconsLoaded = false;
function valid(data, role, key) {
  if (crazyKeys.length === 0) dropWithDrag = true;
  else {
    dropWithKey = true;
    if (!mouseIconsLoaded) preloadMouseIcons(data);
  }
  if (!isPlayerTurn(data)) return false;
  if (role === "pawn" && (key[1] === "1" || key[1] === "8")) return false;
  const dropStr = data.possibleDrops;
  if (typeof dropStr === "undefined" || dropStr === null) return true;
  const drops = dropStr.match(/.{2}/g);
  return !!(drops == null ? void 0 : drops.includes(key));
}
function onEnd() {
  const store = storage.make("crazyKeyHist");
  if (dropWithKey) store.set(10);
  else if (dropWithDrag) {
    const cur = parseInt(store.get());
    if (cur > 0 && cur <= 10) store.set(cur - 1);
    else if (cur !== 0) store.set(3);
  }
}
var crazyKeys = [];
function init5(ctrl2) {
  const k = site.mousetrap;
  let activeCursor;
  const setDrop = () => {
    if (activeCursor) document.body.classList.remove(activeCursor);
    if (crazyKeys.length > 0) {
      const role = pieceRoles[crazyKeys[crazyKeys.length - 1] - 1];
      const color = ctrl2.data.player.color;
      const crazyData = ctrl2.data.crazyhouse;
      if (!crazyData) return;
      const nb = crazyData.pockets[color === "white" ? 0 : 1][role];
      setDropMode(ctrl2.chessground.state, nb ? { color, role } : void 0);
      activeCursor = `cursor-${color}-${role}`;
      document.body.classList.add(activeCursor);
    } else {
      cancelDropMode(ctrl2.chessground.state);
      activeCursor = void 0;
    }
  };
  pubsub.on("ply", () => {
    if (crazyKeys.length > 0) setDrop();
  });
  for (let i2 = 1; i2 <= 5; i2++) {
    const iStr = i2.toString();
    k.bind(iStr, () => {
      if (!crazyKeys.includes(i2)) {
        crazyKeys.push(i2);
        setDrop();
      }
    }).bind(
      iStr,
      () => {
        const idx = crazyKeys.indexOf(i2);
        if (idx !== -1) {
          crazyKeys.splice(idx, 1);
          if (idx === crazyKeys.length) {
            setDrop();
          }
        }
      },
      "keyup"
    );
  }
  const resetKeys = () => {
    if (crazyKeys.length > 0) {
      crazyKeys.length = 0;
      setDrop();
    }
  };
  window.addEventListener("blur", resetKeys);
  window.addEventListener(
    "focus",
    (e) => {
      if (e.target.localName === "input") resetKeys();
    },
    { capture: true }
  );
  if (storage.get("crazyKeyHist") !== "0") preloadMouseIcons(ctrl2.data);
}
function preloadMouseIcons(data) {
  const colorKey = data.player.color[0];
  for (const pKey of "PNBRQ") fetch(site.asset.url(`piece/cburnett/${colorKey}${pKey}.svg`));
  mouseIconsLoaded = true;
}

// ../round/src/xhr.ts
var reload2 = (d) => {
  const url = d.player.spectator ? `/game/${d.game.id}/${d.player.color}` : `/game/${d.game.id}${d.player.id}`;
  return json(url);
};
var whatsNext = (ctrl2) => json(`/whats-next/${ctrl2.data.game.id}${ctrl2.data.player.id}`);
var challengeRematch = (gameId) => json("/challenge/rematch-of/" + gameId, {
  method: "post"
});

// ../round/src/moveOn.ts
var MoveOn = class {
  constructor(ctrl2, key) {
    this.ctrl = ctrl2;
    this.key = key;
    this.storage = storage.boolean(this.key);
    this.toggle = () => {
      this.storage.toggle();
      this.next(true);
    };
    this.get = this.storage.get;
    this.redirect = (href) => {
      this.ctrl.setRedirecting();
      window.location.href = href;
    };
    this.next = (force) => {
      const d = this.ctrl.data;
      if (d.player.spectator || !isSwitchable(d) || isPlayerTurn(d) || !this.get()) return;
      if (force) this.redirect("/round-next/" + d.game.id);
      else if (d.simul) {
        if (d.simul.hostId === this.ctrl.opts.userId && d.simul.nbPlaying > 1)
          this.redirect("/round-next/" + d.game.id);
      } else
        whatsNext(this.ctrl).then((data) => {
          if (data.next) this.redirect("/game/" + data.next);
        });
    };
  }
};

// ../round/src/server.ts
var Server = class {
  constructor(getData) {
    this.getData = getData;
    this.alive = () => {
      if (this.scheduledCheck) {
        clearTimeout(this.scheduledCheck);
        this.scheduledCheck = void 0;
      }
    };
    this.onServerRestart = () => {
      const wait = (12 + Math.random() * 15) * 1e3;
      this.scheduledCheck = setTimeout(this.checkForDesync, wait);
    };
    this.checkForDesync = () => {
      const d = this.getData();
      if (d.game.player !== d.player.color) {
        reload2(d).then((n) => {
          if (isPlayerTurn(n)) site.reload("Server desync detected");
        }, this.onServerRestart);
      }
    };
    if (isPlayerPlaying(this.getData())) pubsub.on("socket.in.serverRestart", this.onServerRestart);
  }
};

// ../round/src/socket.ts
function backoff(delay, factor, callback) {
  let timer;
  let lastExec = 0;
  return function(...args) {
    const self = this;
    const elapsed = performance.now() - lastExec;
    const exec = () => {
      timer = void 0;
      lastExec = performance.now();
      delay *= factor;
      callback.apply(self, args);
    };
    if (timer) clearTimeout(timer);
    if (elapsed > delay) exec();
    else timer = setTimeout(exec, delay - elapsed);
  };
}
function make(send, ctrl2) {
  wsSign(ctrl2.sign);
  const reload3 = (o, isRetry) => {
    if (o == null ? void 0 : o.t) {
      ctrl2.setLoading(false);
      const handler = handlers[o.t];
      handler(o.d);
    } else
      reload2(ctrl2.data).then((data) => {
        const version = wsVersion();
        if (version !== false && version > data.player.version) {
          if (isRetry) site.reload();
          else reload3(o, true);
        } else ctrl2.reload(data);
      }, site.reload);
  };
  const handlers = {
    takebackOffers(o) {
      ctrl2.data.player.proposingTakeback = o[ctrl2.data.player.color];
      const fromOp = ctrl2.data.opponent.proposingTakeback = o[ctrl2.data.opponent.color];
      if (fromOp) ctrl2.opponentRequest("takeback", i18n.site.yourOpponentProposesATakeback);
      ctrl2.redraw();
    },
    move: ctrl2.apiMove,
    drop: ctrl2.apiMove,
    reload: reload3,
    redirect: ctrl2.setRedirecting,
    clockInc(o) {
      if (ctrl2.clock) {
        ctrl2.clock.addTime(o.color, o.time);
        ctrl2.redraw();
      }
    },
    cclock(o) {
      if (ctrl2.corresClock) {
        ctrl2.data.correspondence.white = o.white;
        ctrl2.data.correspondence.black = o.black;
        ctrl2.corresClock.update(o.white, o.black);
        ctrl2.redraw();
      }
    },
    crowd(o) {
      COLORS.forEach((c) => {
        setOnGame(ctrl2.data, c, o[c]);
      });
      ctrl2.redraw();
    },
    endData: ctrl2.endWithData,
    rematchOffer(by) {
      ctrl2.data.player.offeringRematch = by === ctrl2.data.player.color;
      if (ctrl2.data.opponent.offeringRematch = by === ctrl2.data.opponent.color)
        ctrl2.opponentRequest("rematch", i18n.site.yourOpponentWantsToPlayANewGameWithYou);
      ctrl2.redraw();
    },
    rematchTaken(nextId) {
      ctrl2.data.game.rematch = nextId;
      if (!ctrl2.data.player.spectator) ctrl2.setLoading(true);
      else ctrl2.redraw();
    },
    drawOffer(by) {
      if (ctrl2.isPlaying()) {
        ctrl2.data.player.offeringDraw = by === ctrl2.data.player.color;
        const fromOp = ctrl2.data.opponent.offeringDraw = by === ctrl2.data.opponent.color;
        if (fromOp) ctrl2.opponentRequest("draw", i18n.site.yourOpponentOffersADraw);
      }
      if (by) {
        let ply = ctrl2.lastPly();
        if (by === plyColor(ply)) ply++;
        ctrl2.data.game.drawOffers = (ctrl2.data.game.drawOffers || []).concat([ply]);
      }
      ctrl2.redraw();
    },
    berserk(color) {
      ctrl2.setBerserk(color);
    },
    gone: ctrl2.setGone,
    goneIn: ctrl2.setGone,
    checkCount(e) {
      ctrl2.data.player.checks = ctrl2.data.player.color === "white" ? e.white : e.black;
      ctrl2.data.opponent.checks = ctrl2.data.opponent.color === "white" ? e.white : e.black;
      ctrl2.redraw();
    },
    simulPlayerMove(gameId) {
      if (ctrl2.opts.userId && ctrl2.data.simul && ctrl2.opts.userId === ctrl2.data.simul.hostId && gameId !== ctrl2.data.game.id && ctrl2.moveOn.get() && !isPlayerTurn(ctrl2.data)) {
        ctrl2.setRedirecting();
        site.sound.play("move");
        location.href = "/game/" + gameId;
      }
    },
    simulEnd(simul) {
      domDialog({
        closeButton: true,
        easyClose: "clickOutside",
        htmlText: `<div><p>Simul complete!</p><br /><br /><a class="button" href="/simul/${simul.id}">Back to ${simul.name} simul</a></div>`
      });
    }
  };
  pubsub.on("ab.rep", (n) => send("rep", { n }));
  return {
    send,
    handlers,
    moreTime: throttle(300, () => send("moretime")),
    outoftime: backoff(500, 1.1, () => send("flag", ctrl2.data.game.player)),
    berserk: throttle(200, () => send("berserk", void 0, { ackable: true })),
    sendLoading(typ) {
      ctrl2.setLoading(true);
      send(typ);
    },
    receive(typ, data) {
      const handler = handlers[typ];
      if (handler) {
        handler(data);
        return true;
      }
      return false;
    },
    reload: reload3
  };
}

// ../round/src/title.ts
var initialTitle = document.title;
var curFaviconIdx = 0;
var F = ["/assets/logo/lichess-favicon.svg", "/assets/logo/lichess-favicon-invert.svg"].map(
  (path, i2) => () => {
    if (curFaviconIdx !== i2) {
      document.getElementById("favicon").href = path;
      curFaviconIdx = i2;
    }
  }
);
var tickerTimer;
function resetTicker() {
  if (tickerTimer) clearTimeout(tickerTimer);
  tickerTimer = void 0;
  F[0]();
}
function startTicker() {
  function tick() {
    if (!document.hasFocus()) {
      F[1 - curFaviconIdx]();
      tickerTimer = setTimeout(tick, 1e3);
    }
  }
  if (!tickerTimer) tickerTimer = setTimeout(tick, 200);
}
var init6 = () => window.addEventListener("focus", resetTicker);
function set2(ctrl2) {
  if (ctrl2.data.player.spectator) return;
  let text2 = "";
  if (aborted(ctrl2.data) || finished(ctrl2.data)) {
    text2 = i18n.site.gameOver;
  } else if (isPlayerTurn(ctrl2.data)) {
    text2 = i18n.site.yourTurn;
    if (!document.hasFocus()) startTicker();
  } else {
    text2 = i18n.site.waitingForOpponent;
    resetTicker();
  }
  document.title = `${text2} - ${initialTitle}`;
}

// ../round/src/transientMove.ts
var TransientMove = class {
  constructor(socket) {
    this.socket = socket;
    this.current = void 0;
    this.register = () => {
      this.current = setTimeout(this.expire, 1e4);
    };
    this.clear = () => {
      if (this.current) clearTimeout(this.current);
    };
    this.expire = () => {
      this.socket.reload();
    };
  }
};

// ../lib/src/game/material.ts
function getMaterialDiff(chess) {
  const diff = {
    white: { king: 0, queen: 0, rook: 0, bishop: 0, knight: 0, pawn: 0 },
    black: { king: 0, queen: 0, rook: 0, bishop: 0, knight: 0, pawn: 0 }
  };
  if (isFen(chess)) {
    const fenLike = chess.split(" ")[0];
    for (let i2 = 0, part = 0; i2 < fenLike.length && part < 8; i2++) {
      const ch = fenLike[i2];
      const lower = ch.toLowerCase();
      const role = charToRole(ch);
      if (role) {
        const color = ch === lower ? "black" : "white";
        const them = diff[opposite(color)];
        if (them[role] > 0) them[role]--;
        else diff[color][role]++;
      } else if (ch === "[" || ch === " ") break;
      else if (ch === "/") part++;
    }
  } else {
    for (const role of ROLES) {
      const c = [chess.pieces("white", role).size(), chess.pieces("black", role).size()];
      diff.white[role] = c[0] > c[1] ? c[0] - c[1] : 0;
      diff.black[role] = c[1] > c[0] ? c[1] - c[0] : 0;
    }
  }
  return diff;
}
function getScore(diff) {
  return (diff.white.queen - diff.black.queen) * 9 + (diff.white.rook - diff.black.rook) * 5 + (diff.white.bishop - diff.black.bishop) * 3 + (diff.white.knight - diff.black.knight) * 3 + (diff.white.pawn - diff.black.pawn);
}
var NO_CHECKS = {
  white: 0,
  black: 0
};
function countChecks(steps, ply) {
  const checks = { ...NO_CHECKS };
  for (const step of steps) {
    if (ply < step.ply) break;
    if (step.check === true || typeof step.check === "function" && step.check()) {
      if (step.ply % 2 === 1) checks.white++;
      else checks.black++;
    }
  }
  return checks;
}
function isFen(chess) {
  return typeof chess === "string";
}

// ../lib/src/game/view/material.ts
function renderMaterialDiff(material, score, position, checks) {
  const children = [];
  let role;
  for (role in material) {
    if (material[role] > 0) {
      const content = [];
      for (let i2 = 0; i2 < material[role]; i2++) content.push(h("mpiece." + role));
      children.push(h("div", content));
    }
  }
  if (checks) for (let i2 = 0; i2 < checks; i2++) children.push(h("div", h("mpiece.king")));
  if (score > 0) children.push(h("score", "+" + score));
  return h("div.material.material-" + position, children);
}
function renderMaterialDiffs(showCaptured, bottomColor, chess, showChecks, checkStates, ply) {
  const material = getMaterialDiff(showCaptured ? chess : "");
  const score = getScore(material) * (bottomColor === "white" ? 1 : -1);
  const checks = showChecks ? countChecks(checkStates, ply) : NO_CHECKS;
  const topColor = opposite(bottomColor);
  return [
    renderMaterialDiff(material[topColor], -score, "top", checks[topColor]),
    renderMaterialDiff(material[bottomColor], score, "bottom", checks[bottomColor])
  ];
}

// ../lib/src/view/blindfold.ts
function renderBlindfoldToggle(toggle2) {
  return toggle2() ? hl("div#blindfoldzone", [
    hl(
      "a#blindfoldtog.text",
      {
        attrs: dataIcon(licon.CautionCircle),
        hook: bind("click", () => toggle2(false))
      },
      i18n.preferences.blindfold
    )
  ]) : void 0;
}

// ../lib/src/view/stepwiseScroll.ts
function stepwiseScroll(scrollAction, shouldSkip, ifSkipShouldStillPreventDefault) {
  let accumulatedDeltaPixelMode = 0;
  return (e) => {
    if (e.ctrlKey) return;
    if (shouldSkip(e)) {
      if (ifSkipShouldStillPreventDefault) e.preventDefault();
      return;
    }
    e.preventDefault();
    if (e.deltaMode === 0) {
      accumulatedDeltaPixelMode += e.deltaY;
      if (isMac() && Math.abs(accumulatedDeltaPixelMode) < 10) return;
    }
    accumulatedDeltaPixelMode = 0;
    scrollAction(e);
  };
}

// ../round/src/crazy/crazyView.ts
var eventNames = ["mousedown", "touchstart"];
function pocket(ctrl2, color, position) {
  const step = plyStep(ctrl2.data, ctrl2.ply);
  if (!step.crazy) return void 0;
  const pocket2 = step.crazy.pockets[color === "white" ? 0 : 1];
  const usablePos = position === (ctrl2.flip ? "top" : "bottom");
  const usable = usablePos && !ctrl2.replaying() && ctrl2.isPlaying();
  const activeColor = color === ctrl2.data.player.color;
  const capturedPiece = ctrl2.justCaptured;
  const captured = capturedPiece && (capturedPiece.promoted ? "pawn" : capturedPiece.role);
  return h(
    "div.pocket.is2d.pocket-" + position,
    {
      class: { usable },
      hook: onInsert(
        (el) => eventNames.forEach(
          (name) => el.addEventListener(name, (e) => {
            if (position === (ctrl2.flip ? "top" : "bottom") && crazyKeys.length === 0) drag(ctrl2, e);
          })
        )
      )
    },
    pieceRoles.map((role) => {
      let nb = pocket2[role] || 0;
      if (activeColor) {
        if (ctrl2.justDropped === role) nb--;
        if (captured === role) nb++;
      }
      return h(
        "div.pocket-c1",
        h(
          "div.pocket-c2",
          h("piece." + role + "." + color, {
            class: { premove: activeColor && ctrl2.preDrop === role },
            attrs: { "data-role": role, "data-color": color, "data-nb": nb }
          })
        )
      );
    })
  );
}

// ../round/src/view/main.ts
function main(ctrl2) {
  if (ctrl2.nvui) return ctrl2.nvui.render();
  const d = ctrl2.data;
  const topColor = d[ctrl2.flip ? "player" : "opponent"].color;
  const bottomColor = d[ctrl2.flip ? "opponent" : "player"].color;
  const pending = ctrl2.pendingStep();
  const materialDiffs = renderMaterialDiffs(
    d.pref.showCaptured,
    ctrl2.flip ? d.opponent.color : d.player.color,
    pending ? pending.fen : ctrl2.stepAt(ctrl2.ply).fen,
    !!(d.player.checks || d.opponent.checks),
    // showChecks
    d.steps,
    ctrl2.ply
  );
  const hideBoard = d.player.blindfold && playable(d);
  return hl(
    "div.round__app.variant-" + d.game.variant.key,
    {
      class: {
        "swap-clock": isTouchDevice() && displayColumns() === 1 && storage.boolean("swapClock").get()
      }
    },
    [
      renderBlindfoldToggle(ctrl2.blindfold),
      hl(
        "div.round__app__board.main-board" + (hideBoard ? ".blindfold" : ""),
        {
          hook: "ontouchstart" in window || !storage.boolean("scrollMoves").getOrDefault(true) ? void 0 : bind(
            "wheel",
            stepwiseScroll(
              (e) => {
                if (e.deltaY > 0) next(ctrl2);
                else if (e.deltaY < 0) prev(ctrl2);
                ctrl2.redraw();
              },
              () => ctrl2.isPlaying()
            ),
            void 0,
            false
          )
        },
        [render(ctrl2), ctrl2.promotion.view(d.game.variant.key === "antichess")]
      ),
      ctrl2.voiceMove && renderVoiceBar(ctrl2.voiceMove.ctrl, ctrl2.redraw),
      pocket(ctrl2, topColor, "top") || materialDiffs[0],
      renderTable(ctrl2),
      pocket(ctrl2, bottomColor, "bottom") || materialDiffs[1],
      ctrl2.keyboardMove && render2(ctrl2.keyboardMove)
    ]
  );
}
function endGameView() {
  const $body = $("body");
  if ($body.hasClass("zen-auto") && $body.hasClass("zen")) {
    $body.toggleClass("zen");
    window.dispatchEvent(new Event("resize"));
  }
}

// ../round/src/ctrl.ts
var RoundController = class {
  constructor(opts, redraw) {
    this.opts = opts;
    this.redraw = redraw;
    this.firstSeconds = true;
    this.flip = false;
    this.loading = false;
    this.redirecting = false;
    this.goneBerserk = {};
    this.resignConfirm = void 0;
    this.drawConfirm = void 0;
    this.preventDrawOffer = void 0;
    // will be replaced by view layer
    this.autoScroll = () => {
    };
    this.shouldSendMoveTime = false;
    this.sign = Math.random().toString(36);
    this.vibration = storedBooleanProp("vibration", false);
    this.streamer = storedBooleanProp("streamermode", false);
    this.showExpiration = () => {
      if (!this.data.expiration) return;
      this.redraw();
      setTimeout(this.showExpiration, 250);
    };
    this.onUserMove = (orig, dest, meta) => {
      var _a;
      if (!((_a = this.keyboardMove) == null ? void 0 : _a.usedSan) && !this.opts.noab) move(this, meta, pubsub.emit);
      if (!this.startPromotion(orig, dest, meta)) this.sendMove(orig, dest, void 0, meta);
    };
    this.onUserNewPiece = (role, key, meta) => {
      if (!this.replaying() && valid(this.data, role, key)) {
        this.sendNewPiece(role, key, !!meta.predrop);
      } else this.jump(this.ply);
    };
    this.onMove = (orig, dest, captured) => {
      if (captured || this.enpassant(orig, dest)) {
        if (this.data.game.variant.key === "atomic") {
          site.sound.play("explosion");
          capture(this, dest);
        } else site.sound.move({ name: "capture", filter: "game" });
      } else site.sound.move({ name: "move", filter: "game" });
    };
    this.startPromotion = (orig, dest, meta) => {
      var _a, _b;
      return this.promotion.start(
        orig,
        dest,
        {
          submit: (orig2, dest2, role) => this.sendMove(orig2, dest2, role, meta),
          show: (_a = this.voiceMove) == null ? void 0 : _a.promotionHook()
        },
        meta,
        (_b = this.keyboardMove) == null ? void 0 : _b.justSelected()
      );
    };
    this.onPremove = (orig, dest, meta) => this.startPromotion(orig, dest, meta);
    this.onCancelPremove = () => this.promotion.cancelPrePromotion();
    this.onNewPiece = (piece, key) => {
      if (piece.role === "pawn" && (key[1] === "1" || key[1] === "8")) return;
      site.sound.move();
    };
    this.onPredrop = (role) => {
      this.preDrop = role;
      this.redraw();
    };
    this.isSimulHost = () => this.data.simul && this.data.simul.hostId === this.opts.userId;
    this.enpassant = (orig, dest) => {
      var _a;
      if (dest.startsWith(orig[0]) || ((_a = this.chessground.state.pieces.get(dest)) == null ? void 0 : _a.role) !== "pawn") return false;
      const pos = dest[0] + orig[1];
      this.chessground.setPieces(/* @__PURE__ */ new Map([[pos, void 0]]));
      return true;
    };
    this.streamerMode = (v) => {
      $("main.round").toggleClass("round--streamer", this.streamer(v));
    };
    this.lastPly = () => lastPly(this.data);
    this.makeCgHooks = () => ({
      onUserMove: this.onUserMove,
      onUserNewPiece: this.onUserNewPiece,
      onMove: this.data.local ? void 0 : this.onMove,
      onNewPiece: this.onNewPiece,
      onPremove: this.onPremove,
      onCancelPremove: this.onCancelPremove,
      onPredrop: this.onPredrop
    });
    this.replaying = () => this.ply !== this.lastPly() && !this.data.local;
    this.userJump = (ply) => {
      this.toSubmit = void 0;
      this.promotion.dismiss();
      this.chessground.selectSquare(null);
      if (ply !== this.ply && this.jump(ply)) site.sound.saySan(this.stepAt(this.ply).san, true);
      else this.redraw();
    };
    this.userJumpPlyDelta = (plyDelta) => this.userJump(this.ply + plyDelta);
    this.isPlaying = () => isPlayerPlaying(this.data);
    this.jump = (ply) => {
      ply = Math.max(firstPly(this.data), Math.min(this.lastPly(), ply));
      const isForwardStep = ply === this.ply + 1;
      this.ply = ply;
      this.justDropped = void 0;
      this.preDrop = void 0;
      const s = this.stepAt(ply);
      const config = {
        fen: s.fen,
        lastMove: uciToMove(s.uci),
        check: !!s.check,
        turnColor: plyColor(this.ply),
        drawable: { autoShapes: endgameShapesForStep(this, s) }
      };
      this.promotion.dismiss();
      if (this.replaying()) this.chessground.stop();
      else
        config.movable = {
          color: this.isPlaying() ? this.data.player.color : void 0,
          dests: parsePossibleMoves(this.data.possibleMoves)
        };
      this.chessground.cancelMove();
      this.chessground.set(config);
      if (s.san && isForwardStep) site.sound.move(s);
      this.autoScroll();
      pubsub.emit("ply", ply);
      this.pluginUpdate(s.fen);
      return true;
    };
    this.canMove = () => !this.replaying() && this.data.player.color === this.chessground.state.turnColor;
    this.replayEnabledByPref = () => {
      const d = this.data;
      return d.pref.replay === Replay.Always || d.pref.replay === Replay.OnlySlowGames && (d.game.speed === "classical" || d.game.speed === "correspondence");
    };
    this.isLate = () => this.replaying() && playing(this.data);
    this.playerAt = (position) => this.flip !== (position === "top") ? this.data.opponent : this.data.player;
    this.flipNow = () => {
      this.flip = !this.nvui && !this.flip;
      this.chessground.set({
        orientation: boardOrientation(this.data, this.flip)
      });
      pubsub.emit("flip", this.flip);
      this.redraw();
    };
    this.setTitle = () => set2(this);
    this.actualSendMove = (tpe, data, meta = { premove: false }) => {
      var _a;
      const socketOpts = {
        sign: this.sign,
        ackable: true
      };
      if (this.clock) {
        socketOpts.withLag = !this.shouldSendMoveTime || !this.clock.isRunning();
        if (meta.premove && this.shouldSendMoveTime) {
          this.clock.hardStopClock();
          socketOpts.millis = 0;
        } else {
          const moveMillis = this.clock.stopClock();
          if (moveMillis !== void 0 && this.shouldSendMoveTime) {
            socketOpts.millis = moveMillis;
          }
        }
      }
      this.socket.send(tpe, data, socketOpts);
      this.justDropped = meta.justDropped;
      this.justCaptured = meta.justCaptured;
      this.preDrop = void 0;
      (_a = this.transientMove) == null ? void 0 : _a.register();
      this.redraw();
    };
    this.pluginMove = (orig, dest, role, preConfirmed) => {
      if (!role) {
        this.chessground.move(orig, dest);
        this.chessground.state.movable.dests = void 0;
        this.chessground.state.turnColor = opposite(this.chessground.state.turnColor);
        if (this.startPromotion(orig, dest, { premove: false })) return;
      }
      this.sendMove(orig, dest, role, { premove: false, preConfirmed });
    };
    this.pluginUpdate = (fen) => {
      var _a, _b;
      (_a = this.voiceMove) == null ? void 0 : _a.update({ fen, canMove: this.canMove() });
      (_b = this.keyboardMove) == null ? void 0 : _b.update({ fen, canMove: this.canMove() });
    };
    this.sendMove = (orig, dest, prom, meta) => {
      const move2 = { u: orig + dest };
      if (prom) move2.u += prom === "knight" ? "n" : prom[0];
      if (get2()) move2.b = 1;
      this.resign(false);
      if (!meta.preConfirmed && this.confirmMoveToggle() && !meta.premove) {
        if (site.sound.isSpeech()) {
          const spoken = `${speakable(almostSanOf(readFen(this.stepAt(this.ply).fen), move2.u))}. confirm?`;
          site.sound.say(spoken, false, true);
        }
        this.toSubmit = move2;
        this.redraw();
        return;
      }
      this.actualSendMove("move", move2, { justCaptured: meta.captured, premove: meta.premove });
    };
    this.sendNewPiece = (role, key, isPredrop) => {
      const drop = { role, pos: key };
      if (get2()) drop.b = 1;
      this.resign(false);
      if (this.confirmMoveToggle() && !isPredrop) {
        this.toSubmit = drop;
        this.redraw();
      } else {
        this.actualSendMove("drop", drop, {
          justDropped: role,
          premove: isPredrop
        });
      }
    };
    this.showYourMoveNotification = () => {
      if (this.data.local) return;
      const d = this.data;
      const opponent = $("body").hasClass("zen") ? "Your opponent" : userTxt(d.opponent);
      const joined = `${opponent}
joined the game.`;
      if (isPlayerTurn(d))
        notification_default(() => {
          let txt = i18n.site.yourTurn;
          if (this.ply < 1) txt = `${joined}
${txt}`;
          else {
            let move2 = lastStep(this.data).san;
            const turn = plyToTurn(this.ply);
            move2 = `${turn}${this.ply % 2 === 1 ? "." : "..."} ${move2}`;
            txt = `${opponent}
played ${move2}.
${txt}`;
          }
          return txt;
        });
      else if (this.isPlaying() && this.ply < 1) notification_default(joined);
    };
    this.playerByColor = (c) => this.data[c === this.data.player.color ? "player" : "opponent"];
    this.apiMove = (o) => {
      var _a, _b, _c, _d;
      const d = this.data;
      const playing2 = this.isPlaying();
      d.game.turns = o.ply;
      d.game.player = plyColor(o.ply);
      const playedColor = plyOpponentColor(o.ply);
      const activeColor = d.player.color === d.game.player;
      if (o.status) d.game.status = o.status;
      if (o.winner) d.game.winner = o.winner;
      this.playerByColor("white").offeringDraw = o.wDraw;
      this.playerByColor("black").offeringDraw = o.bDraw;
      d.possibleMoves = activeColor ? o.dests : void 0;
      d.possibleDrops = activeColor ? o.drops : void 0;
      d.crazyhouse = o.crazyhouse;
      this.setTitle();
      if (!this.replaying()) {
        this.ply++;
        if (o.role)
          this.chessground.newPiece(
            {
              role: o.role,
              color: playedColor
            },
            o.uci.slice(2, 4)
          );
        else {
          const keys = uciToMove(o.uci);
          const pieces = this.chessground.state.pieces;
          if (!o.castle || ((_a = pieces.get(o.castle.king[0])) == null ? void 0 : _a.role) === "king" && ((_b = pieces.get(o.castle.rook[0])) == null ? void 0 : _b.role) === "rook") {
            this.chessground.move(keys[0], keys[1]);
          }
        }
        if (o.promotion) promote(this.chessground, o.promotion.key, o.promotion.pieceClass);
        this.chessground.set({
          turnColor: d.game.player,
          movable: {
            dests: playing2 ? parsePossibleMoves(d.possibleMoves) : /* @__PURE__ */ new Map()
          },
          check: !!o.check
        });
        if (this.googlyEyes) this.chessground.setAutoShapes(this.googlyEyes());
        if (((_c = o.status) == null ? void 0 : _c.name) === "mate") {
          site.sound.play("checkmate", o.volume);
        } else if (o.check) {
          site.sound.play("check", o.volume);
        }
        onMove();
        pubsub.emit("ply", this.ply);
      }
      d.game.threefold = !!o.threefold;
      d.game.fiftyMoves = !!o.fiftyMoves;
      const step = {
        ply: this.lastPly() + 1,
        fen: o.fen,
        san: o.san,
        uci: o.uci,
        check: o.check,
        crazy: o.crazyhouse
      };
      d.steps.push(step);
      if (this.ply === step.ply && this.chessground.getFen() !== step.fen) sync(this, step, playing2);
      this.justDropped = void 0;
      this.justCaptured = void 0;
      setOnGame(d, playedColor, true);
      this.data.forecastCount = void 0;
      if (o.clock) {
        this.shouldSendMoveTime = true;
        const oc = o.clock;
        const delay = playing2 && activeColor ? 0 : oc.lag || 1;
        if (this.clock)
          this.clock.setClock({
            white: oc.white,
            black: oc.black,
            ticking: this.tickingClockColor(),
            delay
          });
        else if (this.corresClock) this.corresClock.update(oc.white, oc.black);
      }
      if (this.data.expiration) {
        if (this.data.steps.length > 2) this.data.expiration = void 0;
        else this.data.expiration.movedAt = Date.now();
      }
      this.redraw();
      if (playing2 && playedColor === d.player.color) {
        (_d = this.transientMove) == null ? void 0 : _d.clear();
        this.moveOn.next();
        publish(d, o);
      }
      if (!this.replaying() && playedColor !== d.player.color) {
        if (this.vibration() && "vibrate" in navigator) navigator.vibrate(100);
        const premoveDelay = d.game.variant.key === "atomic" ? 100 : 1;
        const premovePly = this.ply;
        const premoveFen = step.fen;
        setTimeout(() => {
          if (this.ply !== premovePly || this.stepAt(this.ply).fen !== premoveFen) return;
          if (this.nvui) this.nvui.playPremove();
          else if (!this.chessground.playPremove() && !this.playPredrop()) {
            this.promotion.cancel();
            this.showYourMoveNotification();
          }
        }, premoveDelay);
      }
      this.autoScroll();
      this.onChange();
      this.pluginUpdate(step.fen);
      if (!this.data.local) site.sound.move({ ...o, filter: "music" });
      site.sound.saySan(step.san);
      this.server.alive();
      return true;
    };
    this.crazyValid = (role, key) => valid(this.data, role, key);
    this.getCrazyhousePockets = () => {
      var _a;
      return (_a = this.data.crazyhouse) == null ? void 0 : _a.pockets;
    };
    this.playPredrop = () => {
      return this.chessground.playPredrop((drop) => {
        return valid(this.data, drop.role, drop.key);
      });
    };
    this.reload = (d) => {
      const posChanged = d.steps.length !== this.data.steps.length;
      if (posChanged) this.ply = lastPly(d);
      upgradeServerData(d);
      this.data = d;
      this.clearJust();
      this.shouldSendMoveTime = false;
      this.updateClockCtrl();
      if (this.clock)
        this.clock.setClock({
          white: d.clock.white,
          black: d.clock.black,
          ticking: this.tickingClockColor()
        });
      if (this.corresClock) this.corresClock.update(d.correspondence.white, d.correspondence.black);
      if (posChanged || !this.replaying()) reload(this);
      if (posChanged) this.chessground.cancelPremove();
      this.setTitle();
      this.moveOn.next();
      this.setQuietMode();
      this.redraw();
      this.autoScroll();
      this.onChange();
      this.setLoading(false);
      this.pluginUpdate(lastStep(this.data).fen);
    };
    this.endWithData = (o) => {
      const d = this.data;
      const ply = this.lastPly();
      const step = this.stepAt(ply);
      d.game.winner = o.winner;
      d.game.status = o.status;
      d.game.abortedBy = o.abortedBy;
      d.game.boosted = o.boosted;
      d.player.blindfold = false;
      this.userJump(ply);
      d.game.fen = lastStep(this.data).fen;
      if (o.status.name === "outoftime" && d.player.color !== o.winner && this.chessground.state.turnColor === d.opponent.color) {
        this.reload(d);
      }
      this.promotion.cancel();
      this.chessground.stop();
      if (o.ratingDiff) {
        d.player.ratingDiff = o.ratingDiff[d.player.color];
        d.opponent.ratingDiff = o.ratingDiff[d.opponent.color];
      }
      if (!d.player.spectator && d.game.turns > 1) {
        shiftRangeAfter(d);
        const key = o.winner ? d.player.color === o.winner ? "victory" : "defeat" : "draw";
        if (o.status.name === "mate") site.sound.playAndDelayMateResultIfNecessary(key);
        else site.sound.play(key);
      }
      this.onTimeTrouble(false);
      endGameView();
      if (d.crazyhouse) onEnd();
      this.clearJust();
      this.setTitle();
      this.moveOn.next();
      this.setQuietMode();
      this.setLoading(false);
      if (this.clock && o.clock)
        this.clock.setClock({
          white: o.clock.wc * 0.01,
          black: o.clock.bc * 0.01,
          ticking: void 0
        });
      this.redraw();
      this.autoScroll();
      this.onChange();
      if (d.tv) setTimeout(site.reload, 1e4);
      release();
      if (this.data.game.status.name === "started") site.sound.saySan(step.san, false);
      else site.sound.say(status(this.data), false, false, true);
      this.server.alive();
      if (!d.player.spectator && o.status.name === "outoftime" && this.chessground.state.turnColor === d.opponent.color) {
        notification_default(status(this.data));
      }
      sync(this, step, false);
    };
    this.challengeRematch = async () => {
      if (this.data.game.id !== "synthetic") await challengeRematch(this.data.game.id);
      pubsub.emit("challenge-app.open");
      if (once("rematch-challenge")) {
        setTimeout(async () => {
          const [tour] = await Promise.all([
            site.asset.loadEsm("round.tour"),
            site.asset.loadCss({ key: "bits.shepherd" })
          ]);
          tour.corresRematchOffline();
        }, 1e3);
      }
    };
    this.makeClockOpts = () => ({
      onFlag: this.socket.outoftime,
      bothPlayersHavePlayed: () => bothPlayersHavePlayed(this.data),
      hasGoneBerserk: this.hasGoneBerserk,
      alarmColor: this.data.simul || this.data.player.spectator || !this.data.pref.clockSound ? void 0 : this.data.player.color
    });
    this.tickingClockColor = () => {
      var _a;
      return playable(this.data) && (playedTurns(this.data) > 1 || ((_a = this.data.clock) == null ? void 0 : _a.running)) ? this.data.game.player : void 0;
    };
    this.setQuietMode = () => {
      const was = site.quietMode;
      const is = this.isPlaying();
      if (was !== is) {
        site.quietMode = is;
        $("body").toggleClass(
          "no-select",
          is && this.clock && this.clock.millisOf(this.data.player.color) <= 3e5
        );
      }
    };
    this.question = () => {
      var _a;
      if (this.toSubmit) {
        setTimeout(() => {
          var _a2;
          return (_a2 = this.voiceMove) == null ? void 0 : _a2.listenForResponse("submitMove", this.submitMove);
        });
        return {
          prompt: i18n.site.confirmMove,
          yes: { action: () => this.submitMove(true) },
          no: { action: () => this.submitMove(false), text: i18n.site.cancel }
        };
      } else if (this.data.player.proposingTakeback) {
        (_a = this.voiceMove) == null ? void 0 : _a.listenForResponse("cancelTakeback", this.cancelTakebackPreventDraws);
        return {
          prompt: i18n.site.takebackPropositionSent,
          no: { action: this.cancelTakebackPreventDraws, text: i18n.site.cancel }
        };
      } else if (this.data.player.offeringDraw) return { prompt: i18n.site.drawOfferSent };
      else if (this.data.opponent.offeringDraw)
        return {
          prompt: i18n.site.yourOpponentOffersADraw,
          yes: { action: () => this.socket.send("draw-yes"), icon: licon.OneHalf },
          no: { action: () => this.socket.send("draw-no") }
        };
      else if (this.data.opponent.proposingTakeback)
        return {
          prompt: i18n.site.yourOpponentProposesATakeback,
          yes: { action: this.takebackYes, icon: licon.Back },
          no: { action: () => this.socket.send("takeback-no") }
        };
      else if (this.voiceMove) return this.voiceMove.question();
      else return false;
    };
    this.takebackYes = () => {
      this.socket.sendLoading("takeback-yes");
      this.chessground.cancelPremove();
      this.promotion.cancel();
    };
    this.resign = (v, immediately) => {
      if (v) {
        if (this.resignConfirm || !this.data.pref.confirmResign || immediately) {
          this.socket.sendLoading("resign");
          clearTimeout(this.resignConfirm);
        } else {
          this.resignConfirm = setTimeout(() => this.resign(false), 3e3);
        }
        this.redraw();
      } else if (this.resignConfirm) {
        clearTimeout(this.resignConfirm);
        this.resignConfirm = void 0;
        this.redraw();
      }
    };
    this.hasGoneBerserk = (color) => !!this.goneBerserk[color];
    this.goBerserk = () => {
      if (berserkableBy(this.data) && !this.hasGoneBerserk(this.data.player.color)) {
        this.socket.berserk();
        site.sound.play("berserk");
      }
    };
    this.setBerserk = (color) => {
      if (this.goneBerserk[color]) return;
      this.goneBerserk[color] = true;
      if (color !== this.data.player.color) site.sound.play("berserk");
      this.redraw();
      $(`<icon data-icon="${licon.Berserk}">`).appendTo($(`.game__meta .player.${color} .user-link`));
    };
    this.setLoading = (v, duration = 1500) => {
      clearTimeout(this.loadingTimeout);
      if (v) {
        this.loading = true;
        this.loadingTimeout = setTimeout(() => {
          this.loading = false;
          this.redraw();
        }, duration);
        this.redraw();
      } else if (this.loading) {
        this.loading = false;
        this.redraw();
      }
    };
    this.setRedirecting = () => {
      this.redirecting = true;
      site.unload.expected = true;
      setTimeout(() => {
        this.redirecting = false;
        this.redraw();
      }, 2500);
      this.redraw();
    };
    this.submitMove = (v) => {
      if (!this.toSubmit) return;
      const submit = this.toSubmit;
      this.toSubmit = void 0;
      this.setLoading(true, 300);
      if (v) {
        this.actualSendMove("u" in submit ? "move" : "drop", submit);
        site.sound.play("confirmation");
      } else this.jump(this.ply);
    };
    this.onChange = () => {
      if (this.opts.onChange) setTimeout(() => this.opts.onChange(this.data), 150);
    };
    this.setGone = (gone) => {
      setGone(this.data, this.data.opponent.color, gone);
      clearTimeout(this.goneTick);
      if (Number(gone) > 1)
        this.goneTick = setTimeout(() => {
          const g = Number(this.opponentGone());
          if (g > 1) this.setGone(g - 1);
        }, 1e3);
      this.redraw();
    };
    this.opponentGone = () => {
      const d = this.data;
      return defined(d.opponent.isGone) && d.opponent.isGone !== false && !isPlayerTurn(d) && resignable(d) && d.opponent.isGone;
    };
    this.canOfferDraw = () => !this.preventDrawOffer && drawable(this.data) && (this.data.player.lastDrawOfferAtPly || -99) < this.lastPly() - 20;
    this.cancelTakebackPreventDraws = () => {
      this.socket.sendLoading("takeback-no");
      clearTimeout(this.preventDrawOffer);
      this.preventDrawOffer = setTimeout(() => {
        this.preventDrawOffer = void 0;
        this.redraw();
      }, 4e3);
    };
    this.offerDraw = (v, immediately) => {
      if (this.canOfferDraw()) {
        if (this.drawConfirm) {
          if (v) this.doOfferDraw();
          clearTimeout(this.drawConfirm);
          this.drawConfirm = void 0;
        } else if (v) {
          if (this.data.pref.confirmResign && !immediately)
            this.drawConfirm = setTimeout(() => {
              this.offerDraw(false);
            }, 3e3);
          else this.doOfferDraw();
        }
      }
      this.redraw();
    };
    this.doOfferDraw = () => {
      this.data.player.lastDrawOfferAtPly = this.lastPly();
      this.socket.sendLoading("draw-yes");
    };
    this.setChessground = (cg) => {
      this.chessground = cg;
      const up = { fen: this.stepAt(this.ply).fen, canMove: this.canMove(), cg };
      pubsub.on("board.change", (is3d) => {
        this.chessground.state.addPieceZIndex = is3d;
        this.chessground.redrawAll();
      });
      if (!this.isPlaying()) return;
      if (this.data.pref.keyboardMove) {
        if (!this.keyboardMove) this.keyboardMove = ctrl(this);
        this.keyboardMove.update(up);
      }
      if (this.data.pref.voiceMove) {
        if (this.voiceMove) this.voiceMove.update(up);
        else this.voiceMove = makeVoiceMove(this, up);
      }
      if (this.keyboardMove || this.voiceMove) requestAnimationFrame(() => this.redraw());
    };
    this.stepAt = (ply) => plyStep(this.data, ply);
    this.pendingStep = () => {
      const submit = this.toSubmit;
      if (!submit) return void 0;
      const uci = "u" in submit ? submit.u : `${roleToChar(submit.role).toUpperCase()}@${submit.pos}`;
      return {
        ply: this.ply + 1,
        fen: this.chessground.getFen(),
        san: almostSanOf(readFen(this.stepAt(this.ply).fen), uci),
        uci
      };
    };
    this.speakClock = () => {
      var _a;
      (_a = this.clock) == null ? void 0 : _a.speak();
    };
    this.blindfold = (v) => {
      var _a, _b, _c;
      (_b = (_a = this.data.player).blindfold) != null ? _b : _a.blindfold = false;
      if (v === void 0 || v === this.data.player.blindfold) return (_c = this.data.player.blindfold) != null ? _c : false;
      this.blindfoldStorage.set(v);
      this.data.player.blindfold = v;
      this.socket.send(`blindfold-${v ? "yes" : "no"}`);
      this.redraw();
      return v;
    };
    this.onTimeTrouble = (t) => {
      if (this.data.player.spectator) return;
      site.powertip.forcePlacementHook = t ? (el) => el.closest(".crosstable") && "s" : void 0;
      this.chessground.state.touchIgnoreRadius = t ? Math.SQRT2 : 1;
    };
    this.yeet = () => {
      if (!this.data.player.spectator) this.doYeet();
    };
    this.doYeet = memoize(() => {
      this.chessground.stop();
      site.asset.loadEsm("round.yeet");
    });
    this.googlyEyesStart = memoize(async () => {
      const redraw = () => this.googlyEyes && this.chessground.setAutoShapes(this.googlyEyes());
      const { makeGooglyShapes } = await site.asset.loadEsm("bits.googlyHorsey", {
        init: { cg: this.chessground, redraw }
      });
      this.googlyEyes = makeGooglyShapes;
      redraw();
    });
    this.delayedInit = () => requestIdleCallbackSafe(
      () => {
        const d = this.data;
        if (this.isPlaying()) {
          if (!d.simul) init4(d.steps.length > 2);
          init6();
          this.setTitle();
          if (d.crazyhouse) init5(this);
          if (!this.nvui && d.clock && !d.opponent.ai && !this.isSimulHost() && !d.local)
            window.addEventListener("beforeunload", (e) => {
              if (site.unload.expected || !this.isPlaying()) return;
              this.socket.send("bye2");
              e.preventDefault();
            });
          if (!this.nvui && d.pref.submitMove) {
            site.mousetrap.bind("esc", () => {
              this.submitMove(false);
              this.chessground.cancelMove();
            }).bind("return", () => this.submitMove(true));
          }
          subscribe(this);
        }
        if (!this.nvui) init2(this);
        if (this.isPlaying() && d.steps.length === 1) {
          this.blindfold(this.blindfoldStorage.get());
        }
        if (!d.local && d.game.speed !== "correspondence") request();
      },
      800
    );
    var _a, _b, _c, _d;
    upgradeServerData(opts.data);
    const d = this.data = opts.data;
    this.ply = lastPly(d);
    this.goneBerserk[d.player.color] = d.player.berserk;
    this.goneBerserk[d.opponent.color] = d.opponent.berserk;
    setTimeout(() => {
      this.firstSeconds = false;
      this.redraw();
    }, 3e3);
    this.socket = (_a = d.local) != null ? _a : make(opts.socketSend, this);
    this.blindfoldStorage = storage.boolean(`blindfold.${(_c = (_b = this.data.player.user) == null ? void 0 : _b.id) != null ? _c : "anon"}`);
    this.updateClockCtrl();
    this.promotion = new PromotionCtrl(
      (f) => f(this.chessground),
      () => {
        this.chessground.cancelPremove();
        reload2(this.data).then(this.reload, site.reload);
      },
      this.redraw,
      () => d.game.variant.key,
      d.pref.autoQueen
    );
    this.setQuietMode();
    this.confirmMoveToggle = toggle(d.pref.submitMove);
    this.moveOn = new MoveOn(this, "move-on");
    if (!d.local) this.transientMove = new TransientMove(this.socket);
    this.server = new Server(() => this.data);
    this.menu = toggle(false, redraw);
    const nvuiPromise = site.blindMode && site.asset.loadEsm("round.nvui", { init: this });
    setTimeout(async () => {
      if (nvuiPromise) this.nvui = await nvuiPromise;
      this.delayedInit();
    }, 200);
    setTimeout(this.showExpiration, 350);
    if (this.streamer()) this.streamerMode(true);
    if (!((_d = document.referrer) == null ? void 0 : _d.includes("/serviceWorker."))) setTimeout(this.showYourMoveNotification, 500);
    pubsub.on("jump", (ply) => {
      this.jump(parseInt(ply));
      this.redraw();
    });
    pubsub.on("zen", toggleZenMode);
    if (!this.opts.noab && this.isPlaying()) init3(this);
  }
  clearJust() {
    this.justDropped = void 0;
    this.justCaptured = void 0;
    this.preDrop = void 0;
  }
  updateClockCtrl() {
    var _a, _b;
    const d = this.data;
    if (d.clock) {
      this.corresClock = void 0;
      (_a = this.clock) != null ? _a : this.clock = new ClockCtrl(d.clock, d.pref, this.tickingClockColor(), this.makeClockOpts());
      this.clock.alarmAction = {
        seconds: 60,
        fire: () => this.onTimeTrouble(true)
      };
    } else {
      this.clock = void 0;
      if (d.correspondence)
        (_b = this.corresClock) != null ? _b : this.corresClock = new CorresClockController(this, d.correspondence, this.socket.outoftime);
    }
  }
  opponentRequest(req, text2) {
    var _a;
    (_a = this.voiceMove) == null ? void 0 : _a.listenForResponse(
      req,
      (v) => this.socket.sendLoading(`${req}-${v ? "yes" : "no"}`)
    );
    notification_default(text2);
  }
  rematch(accept) {
    if (accept === void 0)
      return !!this.data.opponent.offeringRematch || !!this.data.player.offeringRematch;
    else if (accept) {
      if (this.data.game.rematch) location.href = game(this.data.game.rematch, this.data.opponent.color);
      if (!rematchable(this.data)) return false;
      if (!this.data.opponent.offeringRematch) this.data.player.offeringRematch = true;
      this.socket.send("rematch-yes");
    } else {
      if (!this.data.opponent.offeringRematch) return false;
      this.socket.send("rematch-no");
    }
    this.redraw();
    return true;
  }
};

// ../round/src/tourStanding.ts
var tourStandingCtrl = (players, team, name) => ({
  set(d) {
    players = d;
  },
  key: "tourStanding",
  name,
  view() {
    return h("div", { hook: onInsert((_) => site.asset.loadCss({ key: "round.tour-standing" })) }, [
      team ? h("h3.text", { attrs: dataIcon(licon.Group) }, team.name) : null,
      h("table.slist", [
        h(
          "tbody",
          players.map(
            (p, i2) => h("tr." + p.n, [
              h("td.name", [
                h("span.rank", i2 + 1),
                h("a.user-link.ulpt", { attrs: { href: profileUrl(p.n) } }, (p.t ? p.t + " " : "") + p.n)
              ]),
              h("td.total", p.f ? { class: { "is-gold": true }, attrs: dataIcon(licon.Fire) } : {}, p.s)
            ])
          )
        )
      ])
    ]);
  }
});

// ../round/src/round.ts
var patch = init([classModule, attributesModule]);
async function initModule(opts) {
  await site.asset.loadPieces;
  return opts.data.local ? app(opts) : boot(opts, app);
}
async function app(opts) {
  var _a;
  const ctrl2 = new RoundController(opts, redraw);
  const blueprint = main(ctrl2);
  const el = (_a = opts.element) != null ? _a : document.querySelector(".round__app");
  let vnode = patch(el, blueprint);
  function redraw() {
    vnode = patch(vnode, main(ctrl2));
  }
  window.addEventListener("resize", () => {
    redraw();
    ctrl2.autoScroll();
  });
  if (ctrl2.isPlaying()) menuHover_default();
  site.sound.preloadBoardSounds();
  return ctrl2;
}
async function boot(opts, roundMain) {
  var _a, _b;
  const { data, chat } = opts;
  if (data.tournament) document.body.dataset.tournamentId = data.tournament.id;
  const socketUrl = data.player.spectator ? `/watch/${data.game.id}/${data.player.color}/v6` : `/play/${data.game.id}${data.player.id}/v6`;
  opts.socketSend = wsConnect(socketUrl, data.player.version, {
    options: { reloadOnResume: true },
    params: { userTv: (_a = data.userTv) == null ? void 0 : _a.id },
    receive(t, d) {
      round.socketReceive(t, d);
    },
    events: {
      tvSelect({ channel, player }) {
        var _a2;
        if (((_a2 = data.tv) == null ? void 0 : _a2.channel) === channel) site.reload();
        else
          $(`.tv-channels .${channel} .champion`).html(
            player ? [player.title, player.name, data.pref.ratings ? player.rating : ""].filter(Boolean).join("&nbsp") : "Anonymous"
          );
      },
      endData() {
        text(`/${data.tv ? "tv" : "game"}/${data.game.id}/${data.player.color}/sides`).then((html) => {
          const $html = $(html);
          const $meta = $html.find(".game__meta");
          $meta.length && $(".game__meta").replaceWith($meta);
          $(".crosstable").replaceWith($html.find(".crosstable"));
          startTournamentClock();
          pubsub.emit("content-loaded");
        });
      },
      tourStanding(s) {
        const chatInstance = (chat == null ? void 0 : chat.plugin) && (chat == null ? void 0 : chat.instance);
        if (chatInstance) {
          chat.plugin.set(s);
          chatInstance.redraw();
        }
      }
    }
  }).send;
  const startTournamentClock = () => {
    if (data.tournament)
      $(".game__tournament .clock").each(function() {
        setClockWidget(this, {
          time: parseFloat(this.dataset.time)
        });
      });
  };
  const getPresetGroup = (d) => {
    if (d.player.spectator) return void 0;
    if (finished(d)) return "end";
    if (d.steps.length < 6) return "start";
    return void 0;
  };
  const ctrl2 = await roundMain(opts);
  const round = { socketReceive: ctrl2.socket.receive, moveOn: ctrl2.moveOn };
  if (chat) {
    if ((_b = data.tournament) == null ? void 0 : _b.top) {
      chat.plugin = tourStandingCtrl(data.tournament.top, data.tournament.team, i18n.site.standings);
    } else if (!data.simul && !data.swiss) {
      chat.preset = getPresetGroup(data);
      chat.enhance = { plies: true };
    }
    if (chat.noteId && (chat.noteAge || 0) < 10) chat.noteText = "";
    chat.instance = standaloneChat(chat);
    if (!data.tournament && !data.simul && !data.swiss) {
      opts.onChange = (d) => chat.instance.preset.setGroup(getPresetGroup(d));
      if (myUserId())
        chat.instance.listenToIncoming((line) => {
          if (line.u === "lichess" && (startsWithPrefix(line.t, "warning") || startsWithPrefix(line.t, "reminder")))
            alert(line.t);
        });
    }
  }
  startTournamentClock();
  $("#round-toggle-autoswitch").on("change", round.moveOn.toggle).prop("checked", round.moveOn.get()).on("click", "a", () => {
    site.unload.expected = true;
    return true;
  });
  if (location.pathname.lastIndexOf("/round-next/", 0) === 0) {
    history.replaceState(null, "", "/game/" + data.game.id);
  }
  $("#zentog").on("click", () => pubsub.emit("zen"));
  storage.make("reload-round-tabs").listen(site.reload);
  if (!data.player.spectator && location.hostname !== document["Location".toLowerCase()].hostname) {
    alert(`Games cannot be played through a web proxy. Please use ${location.hostname} instead.`);
    wsDestroy();
  }
  return ctrl2;
}
var startsWithPrefix = (t, prefix) => t.toLowerCase().startsWith(`${prefix}, ${myUserId()}`);
export {
  initModule
};
/*!
 * hoverIntent v1.10.0 // 2019.02.25 // jQuery v1.7.0+
 * http://briancherne.github.io/jquery-hoverIntent/
 *
 * You may use hoverIntent under the terms of the MIT license. Basically that
 * means you are free to use hoverIntent as long as this header is left intact.
 * Copyright 2007-2019 Brian Cherne
 */
//# sourceMappingURL=round.GXY5VRJU.js.map
