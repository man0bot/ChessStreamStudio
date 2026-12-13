import {
  corresClockView_default,
  makeConfig,
  next,
  plyStep,
  prev,
  renderResult,
  renderTableEnd,
  renderTablePlay,
  renderTableWatch
} from "./lib.3YDEXQOK.js";
import {
  perfName
} from "./lib.CYIZDU6P.js";
import {
  buildBoardHelpString,
  buildInputHelpString
} from "./lib.N7PRW7WJ.js";
import {
  scanDirectionsHandler
} from "./lib.ICWRWRBU.js";
import {
  ARROW_KEYS_MULTIJUMP,
  arrowKeyHandler,
  boardCommands,
  boardCommandsHandler,
  castlingFlavours,
  commands,
  inputToMove,
  lastCapturedCommandHandler,
  leaveSquareHandler,
  makeContext,
  pieceJumpingHandler,
  pocketsStr,
  positionJumpHandler,
  possibleMovesHandler,
  renderAdvancedSettings,
  renderBoard,
  renderPieces,
  renderPockets,
  renderSan,
  selectionHandler
} from "./lib.CWGAJUCR.js";
import "./lib.KL47QVJO.js";
import "./lib.KA2G7BEY.js";
import "./lib.ZPXMW3V2.js";
import {
  renderClock
} from "./lib.K56376XN.js";
import "./lib.LVU7DKAD.js";
import "./lib.TSMVECCD.js";
import {
  playable
} from "./lib.LDYEPMQF.js";
import "./lib.UC3BNX5J.js";
import "./lib.E4HS7KBP.js";
import {
  capitalize,
  plyToTurn
} from "./lib.KANV2NZ4.js";
import "./lib.GZVDAATE.js";
import "./lib.Q7DMLQ7W.js";
import {
  Chessground
} from "./lib.LMN5H67R.js";
import "./lib.GO62SDWS.js";
import "./lib.C7DKFT42.js";
import "./lib.CST3K5S2.js";
import "./lib.UPO4VT6E.js";
import {
  COLORS,
  opposite
} from "./lib.PM233RJM.js";
import "./lib.23HTWUBN.js";
import "./lib.O4CG7CWH.js";
import "./lib.4H42KJPA.js";
import {
  isTouchDevice
} from "./lib.LMQRBGYL.js";
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import {
  bind,
  hl,
  onInsert,
  profileUrl
} from "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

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
var renderMoves = (steps, style) => steps.flatMap((s) => {
  const turn = s.ply & 1 ? `${plyToTurn(s.ply)}.` : "";
  const san = `${renderSan(s.san, s.uci, style)}, `;
  return s.ply % 2 === 0 ? [`${turn} ${san}`, hl("br")] : [`${turn} ${san}`];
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
//# sourceMappingURL=round.nvui.KN4JIGS2.js.map
