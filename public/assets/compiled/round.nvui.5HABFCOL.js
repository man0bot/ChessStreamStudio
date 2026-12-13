import {
  corresClockView_default,
  makeConfig,
  next,
  plyStep,
  prev,
  renderClock,
  renderResult,
  renderTableEnd,
  renderTablePlay,
  renderTableWatch
} from "./lib.UIICMWMU.js";
import {
  COLORS,
  Chessground,
  RANK_NAMES,
  ROLES,
  bind,
  capitalize,
  charToRole,
  chessgroundDests,
  destsToUcis,
  files,
  h,
  hl,
  isMac,
  isTouchDevice,
  key2pos,
  lichessRules,
  memoize,
  noTrans,
  onInsert,
  opposite2 as opposite,
  parseFen,
  parseUci,
  playable,
  plyToTurn,
  pos2key,
  profileUrl,
  pubsub,
  requestIdleCallbackSafe,
  roleToChar,
  sanToUci,
  sanToWords,
  sanWriter,
  setupPosition,
  storage,
  transRole
} from "./lib.NXQBKHZD.js";

// ../lib/src/nvui/notify.ts
var Notify = class {
  constructor(redraw) {
    this.redraw = redraw;
    this.text = "";
    this.set = (msg) => {
      this.text = msg + (this.text === msg ? "\xA0" : "");
      this.date = /* @__PURE__ */ new Date();
      requestIdleCallbackSafe(() => {
        var _a;
        return (_a = this.redraw) == null ? void 0 : _a.call(this);
      }, 500);
    };
    this.render = () => liveText(this.text, "assertive", "div.notify", this.date);
    pubsub.on("socket.online", (online) => {
      this.set(online ? "You are online" : "You are disconnected");
    });
  }
};
function liveText(text, live = "polite", sel = "p", forceKey) {
  const data = isMac() ? { key: (forceKey == null ? void 0 : forceKey.getTime().toString()) || text, attrs: { role: "alert" } } : { attrs: { "aria-live": live, "aria-atomic": "true" } };
  return h(sel, data, text);
}

// ../lib/src/nvui/render.ts
var renderPieceStyle = (ch, pieceStyle) => pieceStyle === "letter" ? ch.toLowerCase() : pieceStyle === "white uppercase letter" ? ch : pieceStyle === "name" ? charToRole(ch) : `${ch.replace("N", "K").replace("n", "k")}${charToRole(ch).slice(1)}`;
var renderPrefixStyle = (color, prefixStyle) => prefixStyle === "letter" ? color === "white" ? "w" : "b" : prefixStyle === "name" ? `${color} ` : "";
var renderPieceStr = (ch, pieceStyle, c, prefixStyle) => `${renderPrefixStyle(c, prefixStyle)} ${renderPieceStyle(c === "white" ? ch.toUpperCase() : ch, pieceStyle)}`;
var renderSan = (san, uci, style) => !san ? i18n.nvui.gameStart : style === "uci" ? uci != null ? uci : "" : style === "san" ? san : sanToWords(san).split(" ").map(
  (f) => files.includes(f.toLowerCase()) ? renderFile(f.toLowerCase(), style) : f
).join(" ");
var renderPieces = (pieces, style, pov) => h(
  "div.pieces",
  COLORS.map(
    (color) => h(`div.${color}-pieces`, [
      h("h3", i18n.site[color]),
      ...renderPiecesByColorAsVNodes(pieces, style, color, pov)
    ])
  )
);
var renderPockets = (pockets) => h(
  "div.pieces",
  COLORS.map(
    (color, i) => {
      var _a;
      return h(`div.${color}-pieces`, [h("h3", i18n.site[color]), (_a = pocketsStr(pockets[i])) != null ? _a : "0"]);
    }
  )
);
var pocketsStr = (pocket) => Object.entries(pocket).map(([role, count]) => `${i18n.nvui[role]}: ${count}`).join(", ");
function renderPieceKeys(pieces, p, style, pov) {
  const color = p === p.toUpperCase() ? "white" : "black";
  if (p.toLowerCase() === "a") return renderPiecesByColorAsString(pieces, style, color);
  const role = charToRole(p);
  const keys = keysWithPiece(pieces, role, color, pov);
  let pieceStr2 = transPieceStr(role, color, i18n);
  if (!pieceStr2) {
    console.error(`Missing piece name for ${color} ${role}`);
    pieceStr2 = `${color} ${role}`;
  }
  return `${pieceStr2}: ${keys.length ? keys.map((k) => renderKey(k, style)).join(", ") : i18n.site.none}`;
}
function renderPiecesOn(pieces, rankOrFile, style, pov) {
  const renderedKeysWithPiece = Array.from(pieces).sort(
    pov === "black" ? ([key1], [key2]) => key2.localeCompare(key1) : ([key1], [key2]) => key1.localeCompare(key2)
  ).flatMap(
    ([key, p]) => key.includes(rankOrFile) ? [`${renderKey(key, style)} ${transPieceStr(p.role, p.color, i18n)}`] : []
  );
  return renderedKeysWithPiece.length ? renderedKeysWithPiece.join(", ") : i18n.site.none;
}
function renderBoard(pieces, pov, pieceStyle, prefixStyle, positionStyle, boardStyle) {
  const doRankHeader = (rank) => h("th", { attrs: { scope: "row" } }, rank);
  const doFileHeaders = () => {
    const ths = files.map((file) => h("th", { attrs: { scope: "col" } }, file));
    return h("tr", [h("td"), ...pov === "black" ? ths.reverse() : ths, h("td")]);
  };
  const renderPositionStyle = (rank, file, orig) => positionStyle === "before" ? file.toUpperCase() + rank + " " + orig : positionStyle === "after" ? orig + " " + file.toUpperCase() + rank : orig;
  const doPieceButton = (rank, file, letter, color, text, isLightSquare) => {
    const pieceClass = {
      [color]: letter !== "-" && letter !== "+",
      [charToRole(letter.toLowerCase())]: letter !== "-" && letter !== "+",
      dark: !isLightSquare,
      light: isLightSquare
    };
    return h(
      "button",
      {
        class: pieceClass,
        attrs: {
          text: renderPositionStyle(rank, file, text),
          rank,
          file,
          piece: letter.toLowerCase(),
          color,
          "trap-bypass": true
        }
      },
      renderPositionStyle(rank, file, text)
    );
  };
  const doPiece = (rank, file) => {
    const key = `${file}${rank}`;
    const piece = pieces.get(key);
    const pieceWrapper = boardStyle === "table" ? "td" : "span";
    const plusOrMinus = (key.charCodeAt(0) + key.charCodeAt(1)) % 2 ? "-" : "+";
    if (piece) {
      const roleCh = roleToChar(piece.role);
      const pieceText = pieceStyle === "name" || pieceStyle === "white uppercase name" ? transPieceStr(piece.role, piece.color, i18n) : renderPieceStr(roleCh, pieceStyle, piece.color, prefixStyle);
      return h(pieceWrapper, doPieceButton(rank, file, roleCh, piece.color, pieceText, plusOrMinus === "-"));
    } else {
      return h(
        pieceWrapper,
        doPieceButton(rank, file, plusOrMinus, "none", plusOrMinus, plusOrMinus === "-")
      );
    }
  };
  const doRank = (pov2, rank) => {
    const rankElements = [];
    if (boardStyle === "table") rankElements.push(doRankHeader(rank));
    rankElements.push(...files.map((file) => doPiece(rank, file)));
    if (boardStyle === "table") rankElements.push(doRankHeader(rank));
    if (pov2 === "black") rankElements.reverse();
    return h(boardStyle === "table" ? "tr" : "div", rankElements);
  };
  const ranks = [];
  if (boardStyle === "table") ranks.push(doFileHeaders());
  ranks.push(
    ...RANK_NAMES.slice().reverse().map((rank) => doRank(pov, rank))
  );
  if (boardStyle === "table") ranks.push(doFileHeaders());
  if (pov === "black") ranks.reverse();
  return h(boardStyle === "table" ? "table.board-wrapper" : "div.board-wrapper", ranks);
}
var renderFile = (f, style) => style === "nato" ? nato[f] : style === "anna" ? anna[f] : f;
var renderKey = (key, style) => style === "nato" || style === "anna" ? `${renderFile(key[0], style)} ${key[1]}` : key;
function castlingFlavours(input) {
  switch (input.toLowerCase().replace(/[-\s]+/g, "")) {
    case "oo":
    case "00":
      return "o-o";
    case "ooo":
    case "000":
      return "o-o-o";
  }
  return input;
}
var isKey = (maybeKey) => /^[a-h][1-8]$/.test(maybeKey);
var keyFromAttrs = (el) => {
  var _a, _b;
  const maybeKey = `${(_a = el.getAttribute("file")) != null ? _a : ""}${(_b = el.getAttribute("rank")) != null ? _b : ""}`;
  return isKey(maybeKey) ? maybeKey : void 0;
};
var pieceStr = (role, color) => transPieceStr(role, color, i18n);
var transPieceStr = (role, color, i18n2) => i18n2.nvui[`${color}${role.charAt(0).toUpperCase()}${role.slice(1)}`];
var getPiecesByColor = (pieces, color, pov) => {
  return ROLES.slice().reverse().map((role) => ({
    role,
    keys: keysWithPiece(pieces, role, color, pov)
  })).filter((l) => l.keys.length);
};
var renderPiecesByColorAsString = (pieces, style, color) => {
  return getPiecesByColor(pieces, color).map((l) => `${transRole(l.role)}: ${l.keys.map((k) => renderKey(k, style)).join(", ")}`).join(", ");
};
var renderPiecesByColorAsVNodes = (pieces, style, color, pov) => {
  return getPiecesByColor(pieces, color).map((l) => {
    const sortedKeys = l.keys.sort((a, b) => a[0].localeCompare(b[0]));
    if (pov === "black") sortedKeys.reverse();
    return h("p", `${transRole(l.role)}: ${sortedKeys.map((k) => renderKey(k, style)).join(", ")}`);
  });
};
var keysWithPiece = (pieces, role, color, pov) => {
  return Array.from(pieces).filter(([_, p]) => (!color || p.color === color) && (!role || p.role === role)).map(([key]) => key).sort((a, b) => pov === "black" ? b.localeCompare(a) : a.localeCompare(b));
};
var nato = {
  a: "alpha",
  b: "bravo",
  c: "charlie",
  d: "delta",
  e: "echo",
  f: "foxtrot",
  g: "golf",
  h: "hotel"
};
var anna = {
  a: "anna",
  b: "bella",
  c: "cesar",
  d: "david",
  e: "eva",
  f: "felix",
  g: "gustav",
  h: "hector"
};

// ../lib/src/nvui/setting.ts
function makeSetting(opts) {
  return {
    choices: opts.choices,
    get: () => opts.storage.get() || opts.default,
    set(v) {
      opts.storage.set(v);
      return v;
    }
  };
}
function renderSetting(setting, redraw) {
  const v = setting.get();
  return h(
    "select",
    {
      hook: onInsert((el) => {
        el.addEventListener("change", (e) => {
          setting.set(e.target.value);
          redraw();
        });
      })
    },
    setting.choices.map((choice) => {
      const [key, name] = choice;
      return h("option", { attrs: { value: String(key), selected: key === v } }, name);
    })
  );
}
var moveStyles = ["uci", "san", "literate", "nato", "anna"];
var pieceStyles = ["letter", "white uppercase letter", "name", "white uppercase name"];
var prefixStyles = ["letter", "name", "none"];
function boardSetting() {
  return makeSetting({
    choices: [
      ["plain", "plain: layout with no semantic rows or columns"],
      ["table", "table: layout using a table with rank and file columns and row headers"]
    ],
    default: "plain",
    storage: storage.make("nvui.boardLayout")
  });
}
function pageSetting() {
  return makeSetting({
    choices: [
      ["actions-board", `${i18n.nvui.actions} ${i18n.site.board}`],
      ["board-actions", `${i18n.site.board} ${i18n.nvui.actions}`]
    ],
    default: "actions-board",
    storage: storage.make("nvui.pageLayout")
  });
}
function styleSetting() {
  return makeSetting({
    choices: moveStyles.map((s2) => [s2, `${s2}: ${renderSan("Nxf3", "g1f3", s2)}`]),
    default: "literate",
    storage: storage.make("nvui.moveNotation")
  });
}
function pieceSetting() {
  return makeSetting({
    choices: pieceStyles.map((p) => [p, `${p}: ${renderPieceStyle("P", p)}`]),
    default: "white uppercase name",
    storage: storage.make("nvui.pieceStyle")
  });
}
function prefixSetting() {
  return makeSetting({
    choices: prefixStyles.map((p) => [p, `${p}: ${renderPrefixStyle("white", p)}`]),
    default: "name",
    storage: storage.make("nvui.prefixStyle")
  });
}
function positionSetting() {
  return makeSetting({
    choices: [
      ["before", "before: c2: wp"],
      ["after", "after: wp: c2"],
      ["none", "none"]
    ],
    default: "before",
    storage: storage.make("nvui.positionStyle")
  });
}

// ../lib/src/nvui/handler.ts
function leaveSquareHandler(buttons) {
  return (ev) => {
    const $currBtn = $(ev.target);
    $currBtn.removeAttr("ray");
    buttons.removeClass("active");
    $currBtn.addClass("active");
  };
}
function positionJumpHandler() {
  return (ev) => {
    var _a;
    const key = keyFromAttrs(ev.target);
    const digitMatch = ev.code.match(/^Digit([1-8])$/);
    if (!digitMatch || !key) return;
    const newRank = ev.shiftKey ? key[1] : digitMatch[1];
    const newFile = ev.shiftKey ? files[Number(digitMatch[1]) - 1] : key[0];
    (_a = document.querySelector(squareSelector(newRank, newFile))) == null ? void 0 : _a.focus();
  };
}
function pieceJumpingHandler(selectSound2, errorSound2, isAntichess = false) {
  return (ev) => {
    var _a, _b;
    const $currBtn = $(ev.target);
    if ($currBtn.attr("promotion") === "true") {
      const $moveBox = $("input.move");
      const $boardLive = $(".boardstatus");
      const promotionPiece = ev.key.toLowerCase();
      const promotionChoice = isAntichess ? /^[kqnrb]$/ : /^[qnrb]$/;
      if (!promotionChoice.test(promotionPiece)) {
        const msg = "Invalid promotion piece. q for queen, n for knight, r for rook, b for bishop";
        $boardLive.text(msg + (isAntichess ? ", k for king" : ""));
        return;
      }
      $moveBox.val($moveBox.val() + promotionPiece);
      $currBtn.removeAttr("promotion");
      $("#move-form").trigger("submit");
    }
    const myBtnAttrs = squareSelector((_a = $currBtn.attr("rank")) != null ? _a : "", (_b = $currBtn.attr("file")) != null ? _b : "");
    const $allPieces = $(`.board-wrapper [piece="${ev.key.toLowerCase()}"], ${myBtnAttrs}`);
    const myPieceIndex = $allPieces.index(myBtnAttrs);
    const next2 = ev.key.toLowerCase() === ev.key;
    const $prevNextPieces = next2 ? $allPieces.slice(myPieceIndex + 1) : $allPieces.slice(0, myPieceIndex);
    const pieceEl = next2 ? $prevNextPieces.get(0) : $prevNextPieces.get($prevNextPieces.length - 1);
    if (pieceEl) pieceEl.focus();
    else if ($allPieces.length >= 2) {
      const wrapPieceEl = next2 ? $allPieces.get(0) : $allPieces.get($allPieces.length - 1);
      wrapPieceEl == null ? void 0 : wrapPieceEl.focus();
      selectSound2();
    } else errorSound2();
  };
}
function arrowKeyHandler(pov, borderSound2) {
  return (ev) => {
    const isWhite = pov === "white";
    const key = keyFromAttrs(ev.target);
    if (!key) return;
    let file = key[0];
    let rank = Number(key[1]);
    if (ev.key === "ArrowUp") rank = isWhite ? rank += 1 : rank -= 1;
    else if (ev.key === "ArrowDown") rank = isWhite ? rank -= 1 : rank += 1;
    else if (ev.key === "ArrowLeft")
      file = String.fromCharCode(isWhite ? file.charCodeAt(0) - 1 : file.charCodeAt(0) + 1);
    else if (ev.key === "ArrowRight")
      file = String.fromCharCode(isWhite ? file.charCodeAt(0) + 1 : file.charCodeAt(0) - 1);
    const newSqEl = document.querySelector(squareSelector(`${rank}`, file));
    newSqEl ? newSqEl.focus() : borderSound2();
    ev.preventDefault();
  };
}
function selectionHandler(getOpponentColor, isTouchDevice2 = false, isAntichess = false) {
  return (ev) => {
    var _a, _b;
    const opponentColor = getOpponentColor();
    const $evBtn = $(ev.target);
    const rank = $evBtn.attr("rank");
    const file = $evBtn.attr("file");
    const pos = ((_a = $evBtn.attr("file")) != null ? _a : "") + rank;
    const $boardLive = $(".boardstatus");
    const promotionRank = opponentColor === "black" ? "8" : "1";
    const $moveBox = $("input.move");
    if (!$moveBox.length) return;
    if ($moveBox.val() !== "" && $evBtn.attr("color") === opposite(opponentColor) && !$evBtn.attr("promoteTo")) {
      $moveBox.val("");
    }
    if ($moveBox.val() === "") {
      if ($evBtn.attr("color") === opponentColor || $evBtn.attr("piece") === "-" || $evBtn.attr("piece") === "+") {
        $boardLive.text(keyText(ev.target) + " not selectable");
      } else {
        $moveBox.val(pos);
        clear("selection");
        $evBtn.addClass("selected");
        $evBtn.text($evBtn.attr("text") + " selected");
      }
    } else {
      const input = $moveBox.val();
      if (typeof input !== "string") return;
      if (isKey(input)) {
        const $firstPiece = $(squareSelector(input[1], input[0]));
        $moveBox.val($moveBox.val() + pos);
        if (rank === promotionRank && file && ((_b = $firstPiece.attr("piece")) == null ? void 0 : _b.toLowerCase()) === "p") {
          $evBtn.attr("promotion", "true");
          if (!isTouchDevice2) {
            const msg = "Promote to: q for queen, n for knight, r for rook, b for bishop";
            $boardLive.text(msg + (isAntichess ? ", k for king" : ""));
          } else {
            const promotions = [
              { role: "q", text: "promote to queen" },
              { role: "n", text: "promote to knight" },
              { role: "r", text: "promote to rook" },
              { role: "b", text: "promote to bishop" }
            ];
            if (isAntichess) promotions.push({ role: "k", text: "promote to king" });
            promotions.push({ role: "x", text: "cancel" });
            promotions.forEach(({ role, text }, index) => {
              const rank2 = promotionRank === "8" ? 8 - index : 1 + index;
              const piecePromotionEl = $(squareSelector(rank2.toString(), file));
              piecePromotionEl.attr("promoteTo", role);
              piecePromotionEl.text(text);
            });
          }
          return;
        }
        clear("selection");
        $("#move-form").trigger("submit");
      } else {
        const first = input.substring(0, 2);
        const second = input.substring(2, 4);
        if (isKey(first) && isKey(second)) {
          const promoteTo = $evBtn.attr("promoteTo");
          if (promoteTo) {
            if (promoteTo === "x") {
              clear("promotion");
              $moveBox.val("");
              $boardLive.text("promotion cancelled");
            } else {
              $moveBox.val($moveBox.val() + promoteTo);
              clear("all");
              $("#move-form").trigger("submit");
            }
          }
        }
      }
    }
  };
}
function clear(what) {
  const $allSquares = $(`.board-wrapper button`);
  $allSquares.each(function() {
    if (what === "promotion" || what === "all") this.removeAttribute("promoteTo");
    if (what === "selection" || what === "all") this.classList.remove("selected");
    this.textContent = this.getAttribute("text");
  });
}
function keyText(target) {
  const color = target.getAttribute("color");
  const piece = target.getAttribute("piece");
  const key = keyFromAttrs(target);
  return key && color && piece && color !== "none" && piece !== "-" ? key + " " + pieceStr(charToRole(piece), color) + (target.classList.contains("selected") ? " selected" : "") : key ? key : "";
}
function boardCommandsHandler() {
  return (ev) => {
    const target = ev.target;
    const $boardLive = $(".boardstatus");
    if (ev.key === "o") {
      $boardLive.text(keyText(target));
    } else if (ev.key === "l") $boardLive.text($("p.lastMove").text());
    else if (ev.key === "t") $boardLive.text(`${$(".nvui .botc").text()} - ${$(".nvui .topc").text()}`);
  };
}
function lastCapturedCommandHandler(fensteps, pieceStyle, prefixStyle) {
  const lastCaptured = () => {
    const fens = fensteps();
    const oldFen = fens[fens.length - 2];
    const currentFen = fens[fens.length - 1];
    if (!oldFen || !currentFen) return "none";
    const oldBoardFen = oldFen.split(" ")[0];
    const currentBoardFen = currentFen.split(" ")[0];
    for (const p of "kKqQrRbBnNpP") {
      const diff = oldBoardFen.split(p).length - 1 - (currentBoardFen.split(p).length - 1);
      const pcolor = p.toUpperCase() === p ? "white" : "black";
      if (diff === 1) return renderPieceStr(p, pieceStyle, pcolor, prefixStyle);
    }
    return "none";
  };
  return () => $(".boardstatus").text(lastCaptured());
}
function possibleMovesHandler(yourColor, cg, variant, steps) {
  return (ev) => {
    var _a, _b;
    if (ev.key.toLowerCase() !== "m") return;
    const pos = keyFromAttrs(ev.target);
    if (!pos) return;
    const $boardLive = $(".boardstatus");
    const playThroughToFinalDests = () => {
      {
        const fromSetup = setupPosition(lichessRules(variant), parseFen(steps[0].fen).unwrap()).unwrap();
        steps.forEach((s2) => {
          if (s2.uci) {
            const move = parseUci(s2.uci);
            if (move) fromSetup.play(move);
          }
        });
        fromSetup.turn = yourColor;
        return chessgroundDests(fromSetup);
      }
    };
    const rawMoves = cg.state.turnColor === yourColor ? cg.state.movable.dests : playThroughToFinalDests();
    const possibleMoves = (_b = (_a = rawMoves == null ? void 0 : rawMoves.get(pos)) == null ? void 0 : _a.map((i) => {
      const p = cg.state.pieces.get(i);
      return p && p.color !== yourColor ? `${i} captures ${p.role}` : i;
    })) == null ? void 0 : _b.filter((i) => ev.key === "m" || i.includes("captures"));
    $boardLive.text(
      !possibleMoves ? "None" : !possibleMoves.length ? "No captures" : possibleMoves.join(", ")
    );
  };
}
var promotionRegex = /^([a-h]x?)?[a-h](1|8)=[kqnbr]$/;
var uciPromotionRegex = /^([a-h][1-8])([a-h](1|8))[kqnbr]$/;
var dropRegex = /^(([qrnb])@([a-h][1-8])|p?@([a-h][2-7]))$/;
function inputToMove(input, fen, chessground) {
  var _a;
  const dests = chessground.state.movable.dests;
  if (!dests || input.length < 1) return void 0;
  const legalUcis = destsToUcis(dests);
  const legalSans = sanWriter(fen, legalUcis);
  const cleanedMixedCase = input[0] + input.slice(1).replace(/\+|#/g, "").toLowerCase();
  let uci = (sanToUci(cleanedMixedCase, legalSans) || cleanedMixedCase).toLowerCase();
  let promotion = "";
  const cleaned = cleanedMixedCase.toLowerCase();
  const drop = cleaned.match(dropRegex);
  if (drop)
    return {
      role: charToRole(cleaned[0]) || "pawn",
      key: cleaned.split("@")[1].slice(0, 2)
    };
  if (promotionRegex.test(cleaned)) {
    uci = sanToUci(cleaned.slice(0, -2), legalSans) || cleaned;
    promotion = cleaned.slice(-1);
  } else if (uciPromotionRegex.test(cleaned)) {
    uci = cleaned.slice(0, -1);
    promotion = cleaned.slice(-1);
  } else if ("18".includes(uci[3]) && ((_a = chessground.state.pieces.get(uci.slice(0, 2))) == null ? void 0 : _a.role) === "pawn")
    promotion = "q";
  return legalUcis.includes(uci) ? `${uci}${promotion}` : void 0;
}
var squareSelector = (rank, file) => `.board-wrapper button[rank="${rank}"][file="${file}"]`;

// ../lib/src/nvui/chess.ts
function makeContext(ctx, redraw) {
  return {
    notify: new Notify(redraw),
    moveStyle: styleSetting(),
    pieceStyle: pieceSetting(),
    prefixStyle: prefixSetting(),
    positionStyle: positionSetting(),
    boardStyle: boardSetting(),
    pageStyle: pageSetting(),
    ...ctx
  };
}

// ../lib/src/game/perf.ts
var variants = [
  "standard",
  "chess960",
  "fromPosition",
  "kingOfTheHill",
  "threeCheck",
  "antichess",
  "atomic",
  "horde",
  "racingKings",
  "crazyhouse"
];
var perfIsVariant = (perf) => variants.includes(perf);
var perfName = (perf) => perfIsVariant(perf) ? i18n.variant[perf] : i18n.site[perf];

// ../lib/src/nvui/command.ts
var commands = memoize(() => ({
  piece: {
    help: i18n.nvui.announcePieceLocations,
    apply(c, pieces, style, pov) {
      return tryC(c, /^\/?p ([apnbrqk])$/i, (p) => renderPieceKeys(pieces, p, style, pov));
    }
  },
  scan: {
    help: i18n.nvui.announcePiecesOnRankOrFile,
    apply(c, pieces, style, pov) {
      return tryC(c, /^\/?s ([a-h1-8])$/i, (p) => renderPiecesOn(pieces, p, style, pov));
    }
  },
  board: {
    help: i18n.nvui.goToBoard,
    apply(c, _pieces, _style) {
      var _a, _b;
      const words = c.split(" ");
      const file = ((_a = words[1]) == null ? void 0 : _a.charAt(0)) || "e";
      const rank = ((_b = words[1]) == null ? void 0 : _b.charAt(1)) || "4";
      const button = !words[1] && $("button.active").get(0) || $('button[file="' + file + '"][rank="' + rank + '"]').get(0);
      if (button) {
        button.focus();
        return "";
      } else {
        return file + "." + rank + " is not a valid square";
      }
    }
  }
}));
function tryC(c, regex, f) {
  return regex.test(c) ? f(c.replace(regex, "$1")) : void 0;
}
var ARROW_KEYS_MULTIJUMP = 6;
var boardCommands = (isCrazyHouse = false) => [
  h("h2", i18n.nvui.boardCommandList),
  h("p", [
    `i: ${i18n.nvui.goToInputForm}`,
    ...[
      `o: ${i18n.nvui.announceCurrentSquare}`,
      `c: ${i18n.nvui.announceLastMoveCapture}`,
      `l: ${i18n.nvui.announceLastMove}`,
      `t: ${i18n.keyboardMove.readOutClocks}`,
      `m: ${i18n.nvui.announcePossibleMoves}`,
      "f: flip the board",
      `arrow keys: ${i18n.nvui.moveWithArrows}`,
      `k-q-r-b-n-p: ${i18n.nvui.moveToPieceByType}`,
      `1 to 8: ${i18n.nvui.moveToRank}`,
      `shift+1 to 8: ${i18n.nvui.moveToFile}`,
      `shift+a/d: ${i18n.site.keyMoveBackwardOrForward}`,
      "x: announce pieces around this square (try shift and alt)",
      `shift+m: ${i18n.nvui.announcePossibleCaptures}`,
      "v: announce computer evaluation",
      `ctrl+arrow down/up: go to first or last move`,
      "ctrl+left/right arrow: go back or forward " + ARROW_KEYS_MULTIJUMP / 2 + " turns",
      "g: announce computer best move",
      "shift+g: play computer best move",
      `alt+shift+a/d: ${i18n.site.cyclePreviousOrNextVariation}`,
      ...isCrazyHouse ? ["9: announce white pocket pieces", "0: announce black pocket pieces"] : [],
      `shift+h: ${i18n.nvui.boardCommandList}`
    ].reduce(addBreaks, [])
  ])
];
var addBreaks = (acc, strOrVNode) => acc.concat([h("br"), strOrVNode]);

// ../lib/src/nvui/directionScan.ts
var directions = ["top", "topRight", "right", "bottomRight", "bottom", "bottomLeft", "left", "topLeft"];
function getKeysOnRay(originKey, direction, pov) {
  const originPos = key2pos(originKey);
  const [fileIndex, rankIndex] = originPos;
  const asWhite = pov === "white";
  const result = [];
  for (let d = 1; d < 8; d++) {
    let pos = [-1, -1];
    switch (direction) {
      case "top":
        pos = asWhite ? [fileIndex, rankIndex + d] : [fileIndex, rankIndex - d];
        break;
      case "topRight":
        pos = asWhite ? [fileIndex + d, rankIndex + d] : [fileIndex - d, rankIndex - d];
        break;
      case "right":
        pos = asWhite ? [fileIndex + d, rankIndex] : [fileIndex - d, rankIndex];
        break;
      case "bottomRight":
        pos = asWhite ? [fileIndex + d, rankIndex - d] : [fileIndex - d, rankIndex + d];
        break;
      case "bottom":
        pos = asWhite ? [fileIndex, rankIndex - d] : [fileIndex, rankIndex + d];
        break;
      case "bottomLeft":
        pos = asWhite ? [fileIndex - d, rankIndex - d] : [fileIndex + d, rankIndex + d];
        break;
      case "left":
        pos = asWhite ? [fileIndex - d, rankIndex] : [fileIndex + d, rankIndex];
        break;
      case "topLeft":
        pos = asWhite ? [fileIndex - d, rankIndex + d] : [fileIndex + d, rankIndex - d];
        break;
    }
    const key = pos2key(pos);
    if (key) result.push(key);
    else break;
  }
  return result;
}
function scanDirectionsHandler(pov, pieces, style) {
  return (ev) => {
    const target = ev.target;
    const originKey = keyFromAttrs(target);
    if (!originKey) return;
    const currentDirection = target.getAttribute("ray");
    let nextRay = [];
    let nextDirectionIndex = 0;
    if (currentDirection === null) {
      nextDirectionIndex = ev.altKey ? 0 : 1;
    } else {
      nextDirectionIndex = directions.indexOf(currentDirection);
      if (ev.altKey && nextDirectionIndex % 2 === 0 || !ev.altKey && nextDirectionIndex % 2 === 1)
        nextDirectionIndex = (nextDirectionIndex + (ev.shiftKey ? 6 : 2)) % 8;
      else nextDirectionIndex = (nextDirectionIndex + (ev.shiftKey ? 7 : 1)) % 8;
    }
    for (let i = 0; i < 4; i++) {
      const rayKeys = getKeysOnRay(originKey, directions[nextDirectionIndex], pov);
      if (rayKeys.length === 0) {
        nextDirectionIndex = (nextDirectionIndex + (ev.shiftKey ? 6 : 2)) % 8;
      } else {
        nextRay = rayKeys;
        target.setAttribute("ray", directions[nextDirectionIndex]);
        break;
      }
    }
    const $boardLive = $(".boardstatus");
    const renderedPieces = nextRay.flatMap((key) => {
      const piece = pieces.get(key);
      return piece ? [`${renderKey(key, style)} ${transPieceStr(piece.role, piece.color, i18n)}`] : [];
    });
    $boardLive.text(
      `${renderKey(originKey, style)}: ${directions[nextDirectionIndex]}: ${renderedPieces.length > 0 ? renderedPieces.join(" , ") : i18n.site.none}`
    );
  };
}

// ../lib/src/nvui/helpText.ts
function extractText(node) {
  if (node === null || node === void 0) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node))
    return node.map(extractText).join(" ").replace(/\s{2,}/g, " ").trim();
  const vnode = node;
  if (vnode.text !== void 0) return vnode.text;
  if (vnode.children) return extractText(vnode.children);
  return "";
}
function buildInputHelpString(inputCommands2) {
  const cmds = inputCommands2.map((c) => {
    const help = typeof c.help === "string" ? c.help : extractText(c.help);
    return `${c.cmd}: ${help}`;
  });
  return [cmds].join(". ");
}
function buildBoardHelpString(nodes) {
  const raw = nodes.map(extractText).join(" ");
  return raw.replace(/\s{2,}/g, " ").trim();
}

// ../lib/src/nvui/renderAdvancedSettings.ts
function renderAdvancedSettings(moveStyle, pageStyle, pieceStyle, prefixStyle, positionStyle, boardStyle, ctrl) {
  return [
    hl("h2", i18n.site.advancedSettings),
    hl("label", [noTrans("Move notation"), renderSetting(moveStyle, ctrl.redraw)]),
    hl("label", [noTrans("Page layout"), renderSetting(pageStyle, ctrl.redraw)]),
    hl("h3", noTrans("Board settings")),
    hl("label", [noTrans("Piece style"), renderSetting(pieceStyle, ctrl.redraw)]),
    hl("label", [noTrans("Piece prefix style"), renderSetting(prefixStyle, ctrl.redraw)]),
    hl("label", [noTrans("Show position"), renderSetting(positionStyle, ctrl.redraw)]),
    hl("label", [noTrans("Board layout"), renderSetting(boardStyle, ctrl.redraw)])
  ];
}

// ../round/src/view/nvuiView.ts
var selectSound = () => site.sound.play("select");
var borderSound = () => site.sound.play("outOfBound");
var errorSound = () => site.sound.play("error");
function renderNvui(ctx) {
  const { ctrl, notify, moveStyle, pieceStyle, prefixStyle, positionStyle, boardStyle, pageStyle } = ctx;
  notify.redraw = ctrl.redraw;
  site.mousetrap.bind("f", () => {
    if (ctrl.data.game.variant.key !== "racingKings") {
      notify.set("Flipping the board");
      setTimeout(() => {
        ctrl.flip = !ctrl.flip;
        ctrl.redraw();
      }, 1e3);
    }
  });
  if (!ctrl.chessground) {
    ctrl.setChessground(
      Chessground(document.createElement("div"), {
        ...makeConfig(ctrl),
        animation: { enabled: false },
        drawable: { enabled: false },
        coordinates: false
      })
    );
  }
  const nvuiHook = {
    hook: onInsert((_) => setTimeout(() => notify.set(gameText(ctrl)), 2e3))
  };
  const keyboardInput = [
    hl("h2", i18n.keyboardMove.keyboardInputCommands),
    hl("p", [
      i18n.nvui.inputFormCommandList,
      hl("br"),
      i18n.nvui.movePiece,
      hl("br"),
      i18n.nvui.promotion,
      hl("br"),
      inputCommands.filter((c) => {
        var _a;
        return !((_a = c.invalid) == null ? void 0 : _a.call(c, ctrl));
      }).flatMap((cmd) => [`${cmd.cmd}${cmd.alt ? ` / ${cmd.alt}` : ""}: `, cmd.help, hl("br")])
    ])
  ];
  if (isTouchDevice() && pageStyle.get() === "board-actions") {
    pieceStyle.set("name");
    prefixStyle.set("name");
    boardStyle.set("plain");
    return hl("div.nvui", nvuiHook, [
      pageStyle.get() === "actions-board" ? [ctrl.isPlaying() && inputForm(ctx), renderActions(ctx), renderBoard2(ctx)] : [
        renderBoard2(ctx),
        renderTouchDeviceCommands(ctx),
        renderActions(ctx),
        ctrl.isPlaying() && inputForm(ctx)
      ],
      gameInfo(ctx),
      ...renderAdvancedSettings(moveStyle, pageStyle, pieceStyle, prefixStyle, positionStyle, boardStyle, {
        redraw: ctrl.redraw
      }),
      ...keyboardInput
    ]);
  } else
    return hl("div.nvui", nvuiHook, [
      gameInfo(ctx),
      ctrl.isPlaying() && inputForm(ctx),
      pageStyle.get() === "actions-board" ? [renderActions(ctx), renderBoard2(ctx)] : [renderBoard2(ctx), renderActions(ctx)],
      ...renderAdvancedSettings(moveStyle, pageStyle, pieceStyle, prefixStyle, positionStyle, boardStyle, {
        redraw: ctrl.redraw
      }),
      ...keyboardInput,
      boardCommands()
    ]);
}
function inputForm(ctx) {
  const { ctrl, notify, moveStyle } = ctx;
  const d = ctrl.data;
  const nvui = ctrl.nvui;
  return hl("div.move-input", [
    hl("h2", i18n.nvui.inputForm),
    hl(
      "form#move-form",
      {
        hook: onInsert((el) => {
          const $form = $(el);
          const $input = $form.find(".move").val("");
          nvui.submitMove = createSubmitHandler(ctrl, notify.set, moveStyle.get, $input);
          $form.on("submit", (ev) => {
            var _a;
            ev.preventDefault();
            (_a = nvui.submitMove) == null ? void 0 : _a.call(nvui);
          });
        })
      },
      [
        hl("label", [
          d.player.color === d.game.player ? i18n.site.yourTurn : i18n.site.waiting,
          hl("input.move.mousetrap", {
            attrs: {
              name: "move",
              type: "text",
              autocomplete: "off",
              autofocus: true
            }
          })
        ])
      ]
    )
  ]);
}
function gameInfo(ctx) {
  var _a;
  const { ctrl, notify, moveStyle } = ctx;
  const d = ctrl.data;
  const step = plyStep(d, ctrl.ply);
  const style = moveStyle.get();
  const pockets = (_a = step.crazy) == null ? void 0 : _a.pockets;
  const clocks = [anyClock(ctrl, "bottom"), anyClock(ctrl, "top")];
  return [
    hl("h1", gameText(ctrl)),
    hl("h2", i18n.nvui.gameInfo),
    COLORS.map((color) => hl("p", [i18n.site[color], ":", playerHtml(ctrl, ctrl.playerByColor(color))])),
    hl("p", [i18n.site[d.game.rated ? "rated" : "casual"] + " " + perfName(d.game.perf)]),
    d.clock ? hl("p", [i18n.site.clock, `${d.clock.initial / 60} + ${d.clock.increment}`]) : null,
    hl("h2", i18n.nvui.moveList),
    hl("p.moves", { attrs: { role: "log", "aria-live": "off" } }, renderMoves(d.steps.slice(1), style)),
    hl("h2", i18n.nvui.pieces),
    renderPieces(ctrl.chessground.state.pieces, style, d.player.color),
    pockets && hl("h2", i18n.nvui.pockets),
    pockets && renderPockets(pockets),
    hl("h2", i18n.nvui.gameStatus),
    hl(
      "div.status",
      {
        attrs: {
          role: "status",
          "aria-live": "assertive",
          "aria-atomic": "true"
        }
      },
      [ctrl.data.game.status.name === "started" ? i18n.site.playingRightNow : renderResult(ctrl)]
    ),
    hl("h2", i18n.nvui.lastMove),
    hl(
      "p.lastMove",
      { attrs: { "aria-live": "assertive", "aria-atomic": "true" } },
      // make sure consecutive moves are different so that they get re-read
      renderSan(step.san, step.uci, style) + (ctrl.ply % 2 === 0 ? "" : "\xA0")
    ),
    clocks.some((c) => !!c) && hl("div.clocks", [
      hl("h2", i18n.nvui.yourClock),
      hl("div.botc", clocks[0]),
      hl("h2", i18n.nvui.opponentClock),
      hl("div.topc", clocks[1])
    ]),
    notify.render()
  ];
}
function renderActions({ ctrl }) {
  return [
    hl("h2", i18n.nvui.actions),
    ctrl.data.player.spectator ? renderTableWatch(ctrl) : playable(ctrl.data) ? renderTablePlay(ctrl) : renderTableEnd(ctrl)
  ];
}
function renderTouchDeviceCommands(ctx) {
  const { notify, ctrl } = ctx;
  return [
    hl("div.actions", [
      hl("button", { hook: bind("click", () => notify.set($(".lastMove").text())) }, "last move"),
      hl(
        "button",
        {
          hook: bind("click", () => {
            if ($(".nvui .botc").text().trim() !== "")
              notify.set($(".nvui .botc").text() + " - " + $(".nvui .topc").text());
            else notify.set("not available");
          })
        },
        "clocks"
      ),
      hl(
        "button",
        {
          hook: bind("click", () => {
            if (ctrl.isPlaying()) {
              $("input.move").val("");
              $("#move-form").trigger("submit");
            } else notify.set("not available");
          })
        },
        "cancel premove"
      ),
      hl(
        "button",
        {
          hook: bind("click", () => {
            flipBoard(ctx);
          })
        },
        "flip the board"
      )
    ])
  ];
}
function renderBoard2(ctx) {
  const { ctrl, prefixStyle, pieceStyle, positionStyle, boardStyle } = ctx;
  return [
    hl("h2", i18n.site.board),
    hl(
      "div.board",
      {
        hook: {
          insert: (el) => boardEventsHook(ctx, el.elm),
          update: (_, vnode) => boardEventsHook(ctx, vnode.elm)
        }
      },
      renderBoard(
        ctrl.chessground.state.pieces,
        ctrl.data.game.variant.key === "racingKings" ? "white" : ctrl.flip ? opposite(ctrl.data.player.color) : ctrl.data.player.color,
        pieceStyle.get(),
        prefixStyle.get(),
        positionStyle.get(),
        boardStyle.get()
      )
    ),
    hl("div.boardstatus", { attrs: { "aria-live": "polite", "aria-atomic": "true" } }, "")
  ];
}
function flipBoard(ctx) {
  const { ctrl, notify } = ctx;
  if (ctrl.data.game.variant.key !== "racingKings") {
    notify.set("Flipping the board");
    setTimeout(() => {
      ctrl.flip = !ctrl.flip;
      ctrl.redraw();
    }, 1e3);
  }
}
function boardEventsHook(ctx, el) {
  const { ctrl, prefixStyle, pieceStyle, moveStyle, notify } = ctx;
  const $board = $(el);
  $board.off(".nvui");
  $board.on("blur.nvui", "button", (e) => {
    leaveSquareHandler($board.find("button"))(e);
  });
  $board.on("click.nvui", "button", (e) => {
    selectionHandler(
      () => ctrl.data.opponent.color,
      isTouchDevice(),
      ctrl.data.game.variant.key === "antichess"
    )(e);
  });
  $board.on("keydown.nvui", "button", (e) => {
    var _a, _b;
    const isZh = ctrl.data.game.variant.key === "crazyhouse";
    if (e.shiftKey && /^[ad]$/i.test(e.key)) nextOrPrev(ctrl)(e);
    else if (e.shiftKey && e.key === "H") {
      e.preventDefault();
      notify.set(buildBoardHelpString(boardCommands(isZh)));
    } else if ((e.key === "9" || e.key === "0") && isZh) {
      e.preventDefault();
      const step = plyStep(ctrl.data, ctrl.ply);
      const pockets = (_a = step.crazy) == null ? void 0 : _a.pockets;
      if (pockets) {
        const idx = e.key === "9" ? 0 : 1;
        notify.set(pocketsStr(pockets[idx]) || i18n.site.none);
      }
    } else if (e.ctrlKey && e.key === "ArrowDown") {
      e.preventDefault();
      ctrl.userJump(0);
      ctrl.redraw();
    } else if (e.ctrlKey && e.key === "ArrowUp") {
      e.preventDefault();
      ctrl.userJump(ctrl.data.steps.length - 1);
      ctrl.redraw();
    } else if (e.ctrlKey && e.key === "ArrowLeft") {
      e.preventDefault();
      const ply = ctrl.ply;
      if (ply < ARROW_KEYS_MULTIJUMP) ctrl.userJump(0);
      else ctrl.userJump(ply - ARROW_KEYS_MULTIJUMP);
      ctrl.redraw();
    } else if (e.ctrlKey && e.key === "ArrowRight") {
      e.preventDefault();
      const ply = ctrl.ply;
      const totalMoves = ctrl.data.steps.length;
      if (totalMoves < ply + ARROW_KEYS_MULTIJUMP) ctrl.userJump(ctrl.data.steps.length - 1);
      else ctrl.userJump(ply + ARROW_KEYS_MULTIJUMP);
      ctrl.redraw();
    } else if (/^x$/i.test(e.key))
      scanDirectionsHandler(
        ctrl.flip ? opposite(ctrl.data.player.color) : ctrl.data.player.color,
        ctrl.chessground.state.pieces,
        moveStyle.get()
      )(e);
    else if (e.key.toLowerCase() === "f") {
      flipBoard(ctx);
    } else if (["o", "l", "t"].includes(e.key)) boardCommandsHandler()(e);
    else if (e.key.startsWith("Arrow"))
      arrowKeyHandler(
        ctrl.flip ? opposite(ctrl.data.player.color) : ctrl.data.player.color,
        borderSound
      )(e);
    else if (e.key === "c")
      lastCapturedCommandHandler(
        () => ctrl.data.steps.map((step) => step.fen),
        pieceStyle.get(),
        prefixStyle.get()
      )();
    else if (/^Digit([1-8])$/.test(e.code)) positionJumpHandler()(e);
    else if (/^[kqrbnp]$/i.test(e.key))
      pieceJumpingHandler(selectSound, errorSound, ctrl.data.game.variant.key === "antichess")(e);
    else if (e.key.toLowerCase() === "m")
      possibleMovesHandler(
        ctrl.data.player.color,
        ctrl.chessground,
        ctrl.data.game.variant.key,
        ctrl.data.steps
      )(e);
    else if (e.key === "i") {
      e.preventDefault();
      (_b = $("input.move").get(0)) == null ? void 0 : _b.focus();
    }
  });
}
function isDrop(u) {
  return typeof u !== "string";
}
function createSubmitHandler(ctrl, notify, style, $input) {
  return (submitStoredPremove = false) => {
    const nvui = ctrl.nvui;
    if (submitStoredPremove && nvui.premoveInput === "") return;
    if (!submitStoredPremove && $input.val() === "") {
      if (nvui.premoveInput !== "") {
        nvui.premoveInput = "";
        notify(i18n.nvui.premoveCancelled);
      } else notify(i18n.nvui.invalidMove);
    }
    const input = submitStoredPremove ? nvui.premoveInput : castlingFlavours($input.val().trim());
    if (!input) return;
    const command = isInputCommand(input) || isInputCommand(input.slice(1));
    if (command) command.cb(notify, ctrl, style(), input);
    else {
      const move = inputToMove(input, plyStep(ctrl.data, ctrl.ply).fen, ctrl.chessground);
      const isOpponentsTurn = ctrl.data.player.color !== ctrl.data.game.player;
      const isInvalidDrop = (d) => !ctrl.crazyValid(d.role, d.key) || !isOpponentsTurn && ctrl.chessground.state.pieces.has(d.key);
      if (isOpponentsTurn) {
        nvui.premoveInput = input;
        notify(i18n.nvui.premoveRecorded(input));
      } else if (move && isDrop(move) && isInvalidDrop(move)) notify(`Invalid drop: ${input}`);
      else if (move) sendMove(move, ctrl, !!nvui.premoveInput);
      else notify(`${i18n.nvui.invalidMove}: ${input}`);
    }
    $input.val("");
  };
}
var inputCommands = [
  {
    cmd: "board",
    help: i18n.nvui.goToBoard,
    cb: (notify, ctrl, style, input) => {
      notify(commands().board.apply(input, ctrl.chessground.state.pieces, style) || "");
    },
    alt: "b"
  },
  {
    cmd: "clock",
    help: i18n.keyboardMove.readOutClocks,
    cb: (notify) => notify($(".nvui .botc").text() + " - " + $(".nvui .topc").text()),
    alt: "c"
  },
  {
    cmd: "last",
    help: i18n.nvui.announceLastMove,
    cb: (notify) => notify($(".lastMove").text()),
    alt: "l"
  },
  {
    cmd: "abort",
    help: i18n.site.abortGame,
    cb: () => $(".nvui button.abort").trigger("click")
  },
  {
    cmd: "resign",
    help: i18n.site.resign,
    cb: () => $(".nvui button.resign").trigger("click")
  },
  {
    cmd: "draw",
    help: i18n.keyboardMove.offerOrAcceptDraw,
    cb: () => $(".nvui button.draw-yes").trigger("click")
  },
  {
    cmd: "takeback",
    help: i18n.site.proposeATakeback,
    cb: () => $(".nvui button.takeback-yes").trigger("click")
  },
  {
    cmd: "p",
    help: commands().piece.help,
    cb: (notify, ctrl, style, input) => {
      var _a;
      return notify(
        (_a = commands().piece.apply(input, ctrl.chessground.state.pieces, style, ctrl.data.player.color)) != null ? _a : `Bad input: ${input}. Expected format: ${commands().piece.help}`
      );
    }
  },
  {
    cmd: "s",
    help: commands().scan.help,
    cb: (notify, ctrl, style, input) => {
      var _a;
      return notify(
        (_a = commands().scan.apply(input, ctrl.chessground.state.pieces, style)) != null ? _a : `Bad input: ${input}. Expected format: ${commands().scan.help}`
      );
    }
  },
  {
    cmd: "opponent",
    help: i18n.keyboardMove.readOutOpponentName,
    cb: (notify, ctrl) => notify(playerText(ctrl)),
    alt: "o"
  },
  {
    cmd: "pocket",
    help: 'Read out pockets for white or black. Example: "pocket black"',
    cb: (notify, ctrl, _, input) => {
      var _a, _b, _c, _d;
      const pockets = (_b = (_a = ctrl.data) == null ? void 0 : _a.crazyhouse) == null ? void 0 : _b.pockets;
      const color = (_d = (_c = input.split(" ")) == null ? void 0 : _c[1]) == null ? void 0 : _d.trim();
      return notify(
        pockets ? color ? pocketsStr(color === "white" ? pockets[0] : pockets[1]) || i18n.site.none : "Expected format: pocket [white|black]" : "Command only available in crazyhouse"
      );
    },
    invalid: (ctrl) => ctrl.data.game.variant.key !== "crazyhouse"
  },
  {
    cmd: "help",
    help: "list all available input commands",
    cb: (notify, ctrl) => notify(buildInputHelpString(inputCommands.filter((c) => {
      var _a;
      return !((_a = c.invalid) == null ? void 0 : _a.call(c, ctrl));
    }))),
    alt: "h"
  }
];
var isInputCommand = (input) => {
  const firstWordLowerCase = input.split(" ")[0].toLowerCase();
  return inputCommands.find((c) => c.cmd === firstWordLowerCase || (c == null ? void 0 : c.alt) === firstWordLowerCase);
};
var sendMove = (uciOrDrop, ctrl, premove) => typeof uciOrDrop === "string" ? ctrl.socket.send("move", { u: uciOrDrop }, { ackable: true }) : ctrl.sendNewPiece(uciOrDrop.role, uciOrDrop.key, premove);
function anyClock(ctrl, position) {
  const d = ctrl.data;
  const player = ctrl.playerAt(position);
  return ctrl.clock && renderClock(ctrl.clock, player.color, position, (_) => []) || d.correspondence && corresClockView_default(ctrl.corresClock, player.color, position, d.game.player);
}
var renderMoves = (steps, style) => steps.flatMap((s2) => {
  const turn = s2.ply & 1 ? `${plyToTurn(s2.ply)}.` : "";
  const san = `${renderSan(s2.san, s2.uci, style)}, `;
  return s2.ply % 2 === 0 ? [`${turn} ${san}`, hl("br")] : [`${turn} ${san}`];
});
function playerHtml(ctrl, player) {
  var _a;
  if (player.ai) return i18n.site.aiNameLevelAiLevel("Stockfish", player.ai);
  const perf = ctrl.data.game.perf;
  const user = player.user;
  const rating = (_a = user == null ? void 0 : user.perfs[perf]) == null ? void 0 : _a.rating;
  const rd = player.ratingDiff;
  const ratingDiff = rd ? rd > 0 ? "+" + rd : rd < 0 ? "\u2212" + -rd : "" : "";
  return user ? hl("span", [
    hl(
      "a",
      { attrs: { href: profileUrl(user.username) } },
      user.title ? `${user.title} ${user.username}` : user.username
    ),
    rating ? ` ${rating}` : ``,
    " " + ratingDiff
  ]) : i18n.site.anonymous;
}
function playerText(ctrl) {
  var _a, _b, _c;
  const player = ctrl.data.opponent;
  if (player.ai) return i18n.site.aiNameLevelAiLevel("Stockfish", player.ai);
  const user = player.user;
  const rating = (_c = (_b = player == null ? void 0 : player.rating) != null ? _b : (_a = user == null ? void 0 : user.perfs[ctrl.data.game.perf]) == null ? void 0 : _a.rating) != null ? _c : i18n.site.unknown;
  return !user ? i18n.site.anonymous : `${user.title || ""} ${user.username}. ${i18n.site.rating} ${rating}`;
}
function gameText(ctrl) {
  const d = ctrl.data;
  return [
    d.game.status.name === "started" ? ctrl.isPlaying() ? i18n.site[`youPlayThe${capitalize(ctrl.data.player.color)}Pieces`] : "Spectating." : i18n.site.gameOver,
    i18n.site[ctrl.data.game.rated ? "rated" : "casual"],
    d.clock ? `${d.clock.initial / 60} + ${d.clock.increment}` : "",
    perfName(d.game.perf),
    i18n.site.gameVsX(playerText(ctrl))
  ].join(" ");
}
function doAndRedraw(ctrl, f) {
  f(ctrl);
  ctrl.redraw();
}
function nextOrPrev(ctrl) {
  return (e) => {
    if (e.key === "A") doAndRedraw(ctrl, prev);
    else if (e.key === "D") doAndRedraw(ctrl, next);
  };
}

// ../round/src/round.nvui.ts
function initModule(ctrl) {
  const ctx = makeContext({
    ctrl
  });
  pubsub.on("socket.in.message", (line) => {
    if (line.u === "lichess") ctx.notify.set(line.t);
  });
  pubsub.on("round.suggestion", ctx.notify.set);
  const nvui = {
    premoveInput: "",
    playPremove() {
      var _a;
      (_a = nvui.submitMove) == null ? void 0 : _a.call(nvui, true);
      nvui.premoveInput = "";
    },
    submitMove: void 0,
    render: () => renderNvui(ctx)
  };
  return nvui;
}
export {
  initModule
};
//# sourceMappingURL=round.nvui.5HABFCOL.js.map
