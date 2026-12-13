import {
  makeVoice
} from "./lib.WWKUOZXE.js";
import "./lib.IVO3KPE3.js";
import {
  renderVoiceBar
} from "./lib.ZBQQZXYY.js";
import {
  toggleZenMode
} from "./lib.3Y6RTDRD.js";
import {
  colorChoiceName,
  colors
} from "./lib.TOFJ4VI7.js";
import {
  menuHover_default
} from "./lib.LYGTAUG6.js";
import {
  resizeHandle
} from "./lib.LVU7DKAD.js";
import "./lib.TSMVECCD.js";
import "./lib.LDYEPMQF.js";
import "./lib.UC3BNX5J.js";
import {
  cmnToggleWrapProp
} from "./lib.E4HS7KBP.js";
import {
  capitalize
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
  COLORS
} from "./lib.PM233RJM.js";
import "./lib.23HTWUBN.js";
import "./lib.O4CG7CWH.js";
import "./lib.4H42KJPA.js";
import {
  isSafari
} from "./lib.LMQRBGYL.js";
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import {
  form,
  text
} from "./lib.CXHTMKUZ.js";
import {
  storedBooleanProp,
  storedProp
} from "./lib.NU3PEJZE.js";
import {
  bind,
  getEventTarget,
  getEventTargetInputValue,
  jsx,
  myUserId,
  onInsert,
  withEffect
} from "./lib.24ZFMY6U.js";
import {
  attributesModule,
  classModule,
  eventListenersModule,
  h,
  init,
  propsModule,
  styleModule
} from "./lib.XCMQF4UO.js";
import {
  __commonJS,
  __toESM
} from "./lib.KO2KTNGK.js";

// ../../node_modules/.pnpm/@fnando+sparkline@0.3.10/node_modules/@fnando/sparkline/dist/sparkline.commonjs2.js
var require_sparkline_commonjs2 = __commonJS({
  "../../node_modules/.pnpm/@fnando+sparkline@0.3.10/node_modules/@fnando/sparkline/dist/sparkline.commonjs2.js"(exports, module) {
    module.exports = (function(t) {
      var e = {};
      function r(n) {
        if (e[n]) return e[n].exports;
        var o = e[n] = { i: n, l: false, exports: {} };
        return t[n].call(o.exports, o, o.exports, r), o.l = true, o.exports;
      }
      return r.m = t, r.c = e, r.d = function(t2, e2, n) {
        r.o(t2, e2) || Object.defineProperty(t2, e2, { enumerable: true, get: n });
      }, r.r = function(t2) {
        "undefined" != typeof Symbol && Symbol.toStringTag && Object.defineProperty(t2, Symbol.toStringTag, { value: "Module" }), Object.defineProperty(t2, "__esModule", { value: true });
      }, r.t = function(t2, e2) {
        if (1 & e2 && (t2 = r(t2)), 8 & e2) return t2;
        if (4 & e2 && "object" == typeof t2 && t2 && t2.__esModule) return t2;
        var n = /* @__PURE__ */ Object.create(null);
        if (r.r(n), Object.defineProperty(n, "default", { enumerable: true, value: t2 }), 2 & e2 && "string" != typeof t2) for (var o in t2) r.d(n, o, function(e3) {
          return t2[e3];
        }.bind(null, o));
        return n;
      }, r.n = function(t2) {
        var e2 = t2 && t2.__esModule ? function() {
          return t2.default;
        } : function() {
          return t2;
        };
        return r.d(e2, "a", e2), e2;
      }, r.o = function(t2, e2) {
        return Object.prototype.hasOwnProperty.call(t2, e2);
      }, r.p = "", r(r.s = 1);
    })([function(t, e, r) {
      var n = r(2), o = r(3), i = r(4);
      t.exports = function(t2) {
        return n(t2) || o(t2) || i();
      };
    }, function(t, e, r) {
      "use strict";
      r.r(e), r.d(e, "sparkline", function() {
        return c;
      });
      var n = r(0), o = r.n(n);
      function i(t2, e2, r2, n2) {
        return parseFloat((e2 - n2 * e2 / t2 + r2).toFixed(2));
      }
      function a(t2) {
        return t2.value;
      }
      function u(t2, e2) {
        var r2 = document.createElementNS("http://www.w3.org/2000/svg", t2);
        for (var n2 in e2) r2.setAttribute(n2, e2[n2]);
        return r2;
      }
      function c(t2, e2, r2) {
        var n2;
        if (n2 = t2, o()(n2.querySelectorAll("*")).forEach(function(t3) {
          return n2.removeChild(t3);
        }), !(e2.length <= 1)) {
          r2 = r2 || {}, "number" == typeof e2[0] && (e2 = e2.map(function(t3) {
            return { value: t3 };
          }));
          var c2 = r2.onmousemove, l = r2.onmouseout, s = "interactive" in r2 ? r2.interactive : !!c2, f = r2.spotRadius || 2, p = 2 * f, d = r2.cursorWidth || 2, v = parseFloat(t2.attributes["stroke-width"].value), b = r2.fetch || a, h2 = e2.map(function(t3) {
            return b(t3);
          }), y = parseFloat(t2.attributes.width.value) - 2 * p, x = parseFloat(t2.attributes.height.value), m = x - 2 * v - p, g = Math.max.apply(Math, o()(h2)), A = -1e3, w = h2.length - 1, j = y / w, O = [], k = i(g, m, v + f, h2[0]), S = "M".concat(p, " ").concat(k);
          h2.forEach(function(t3, r3) {
            var n3 = r3 * j + p, o2 = i(g, m, v + f, t3);
            O.push(Object.assign({}, e2[r3], { index: r3, x: n3, y: o2 })), S += " L ".concat(n3, " ").concat(o2);
          });
          var M = u("path", { class: "sparkline--line", d: S, fill: "none" }), C = u("path", { class: "sparkline--fill", d: "".concat(S, " V ").concat(x, " L ").concat(p, " ").concat(x, " Z"), stroke: "none" });
          if (t2.appendChild(C), t2.appendChild(M), s) {
            var E = u("line", { class: "sparkline--cursor", x1: A, x2: A, y1: 0, y2: x, "stroke-width": d }), _ = u("circle", { class: "sparkline--spot", cx: A, cy: A, r: f });
            t2.appendChild(E), t2.appendChild(_);
            var F = u("rect", { width: t2.attributes.width.value, height: t2.attributes.height.value, style: "fill: transparent; stroke: transparent", class: "sparkline--interaction-layer" });
            t2.appendChild(F), F.addEventListener("mouseout", function(t3) {
              E.setAttribute("x1", A), E.setAttribute("x2", A), _.setAttribute("cx", A), l && l(t3);
            }), F.addEventListener("mousemove", function(t3) {
              var e3 = t3.offsetX, r3 = O.find(function(t4) {
                return t4.x >= e3;
              });
              r3 || (r3 = O[w]);
              var n3, o2 = O[O.indexOf(r3) - 1], i2 = (n3 = o2 ? o2.x + (r3.x - o2.x) / 2 <= e3 ? r3 : o2 : r3).x, a2 = n3.y;
              _.setAttribute("cx", i2), _.setAttribute("cy", a2), E.setAttribute("x1", i2), E.setAttribute("x2", i2), c2 && c2(t3, n3);
            });
          }
        }
      }
      e.default = c;
    }, function(t, e) {
      t.exports = function(t2) {
        if (Array.isArray(t2)) {
          for (var e2 = 0, r = new Array(t2.length); e2 < t2.length; e2++) r[e2] = t2[e2];
          return r;
        }
      };
    }, function(t, e) {
      t.exports = function(t2) {
        if (Symbol.iterator in Object(t2) || "[object Arguments]" === Object.prototype.toString.call(t2)) return Array.from(t2);
      };
    }, function(t, e) {
      t.exports = function() {
        throw new TypeError("Invalid attempt to spread non-iterable instance");
      };
    }]);
  }
});

// ../coordinateTrainer/src/ctrl.ts
var import_sparkline = __toESM(require_sparkline_commonjs2());

// ../coordinateTrainer/src/constants.ts
var TIME_CONTROLS = [
  ["untimed", "\u221E"],
  ["thirtySeconds", "0:30"]
];
var FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
var RANKS = ["1", "2", "3", "4", "5", "6", "7", "8"];

// ../coordinateTrainer/src/ctrl.ts
var orientationFromColorChoice = (colorChoice) => colorChoice === "random" ? COLORS[Math.round(Math.random())] : colorChoice;
var randomChoice = (max) => Math.floor(Math.random() * max);
var newKey = (oldKey, selectedFiles, selectedRanks) => {
  const rand = randomChoice(2);
  let files = (selectedFiles == null ? void 0 : selectedFiles.size) ? FILES.filter((f) => selectedFiles.has(f)) : FILES;
  let rows = (selectedRanks == null ? void 0 : selectedRanks.size) ? RANKS.filter((r) => selectedRanks.has(r)) : RANKS;
  if (files.length > 1 && rand === 0) files = files.filter((f) => f !== oldKey[0]);
  if (rows.length > 1 && rand === 1) rows = rows.filter((r) => r !== oldKey[1]);
  return files[randomChoice(files.length)] + rows[randomChoice(rows.length)];
};
var targetSvg = (target) => `<g transform="translate(50, 50)"><rect class="${target}-target" fill="none" stroke-width="10" x="-50" y="-50" width="100" height="100" rx="5" /></g>`;
var rankWords = {
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8"
};
var DURATION = 30 * 1e3;
var TICK_DELAY = 50;
var CoordinateTrainerCtrl = class {
  constructor(config, redraw) {
    this.config = config;
    this.redraw = redraw;
    this.currentKey = "a1";
    this.hasPlayed = false;
    this.isAuth = !!myUserId();
    this.modeScores = this.config.scores;
    this.nextKey = newKey("a1");
    this.playing = false;
    this.score = 0;
    this.timeLeft = DURATION;
    this.colorChoice = withEffect(
      storedProp("coordinateTrainer.colorChoice", "random", (str) => str),
      () => this.setOrientationFromColorChoice()
    );
    this.orientation = orientationFromColorChoice(this.colorChoice());
    this.setOrientationFromColorChoice = () => {
      this.orientation = orientationFromColorChoice(this.colorChoice());
      if (this.chessground.state.orientation !== this.orientation) this.chessground.toggleOrientation();
      this.redraw();
    };
    this.mode = withEffect(
      storedProp(
        "coordinateTrainer.mode",
        window.location.hash === "#name" ? "nameSquare" : "findSquare",
        (str) => str
      ),
      () => this.onModeChange()
    );
    this.onModeChange = () => {
      this.redraw();
      this.updateCharts();
      window.location.hash = `#${this.mode().substring(0, 4)}`;
    };
    this.selectionEnabled = withEffect(
      storedBooleanProp("coordinateTrainer.selectionEnabled", false),
      this.redraw
    );
    this.selectedFiles = /* @__PURE__ */ new Set();
    this.selectedRanks = /* @__PURE__ */ new Set();
    this.onFilesChange = (file, on) => {
      if (on) this.selectedFiles.add(file);
      else this.selectedFiles.delete(file);
    };
    this.onRanksChange = (rank, on) => {
      if (on) this.selectedRanks.add(rank);
      else this.selectedRanks.delete(rank);
    };
    this.timeControl = withEffect(
      storedProp(
        "coordinateTrainer.timeControl",
        document.body.classList.contains("kid") ? "untimed" : "thirtySeconds",
        (str) => str
      ),
      this.redraw
    );
    this.timeDisabled = () => this.timeControl() === "untimed";
    this.showCoordinates = withEffect(
      storedBooleanProp("coordinateTrainer.showCoordinates", document.body.classList.contains("kid")),
      (show) => this.onShowCoordinatesChange(show)
    );
    this.onShowCoordinatesChange = (show) => {
      var _a, _b;
      (_a = this.chessground) == null ? void 0 : _a.set({ coordinates: show });
      (_b = this.chessground) == null ? void 0 : _b.redrawAll();
    };
    this.showCoordsOnAllSquares = withEffect(
      storedBooleanProp("coordinateTrainer.showCoordsOnAllSquares", document.body.classList.contains("kid")),
      (show) => this.onShowCoordsOnAllSquaresChange(show)
    );
    this.onShowCoordsOnAllSquaresChange = (show) => {
      var _a, _b;
      (_a = this.chessground) == null ? void 0 : _a.set({ coordinatesOnSquares: show });
      (_b = this.chessground) == null ? void 0 : _b.redrawAll();
    };
    this.showPieces = withEffect(
      storedBooleanProp("coordinateTrainer.showPieces", true),
      () => this.onShowPiecesChange()
    );
    this.onShowPiecesChange = () => {
      var _a, _b;
      (_a = this.chessground) == null ? void 0 : _a.set({ fen: this.boardFEN() });
      (_b = this.chessground) == null ? void 0 : _b.redrawAll();
    };
    this.boardFEN = () => this.showPieces() ? "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR" : "8/8/8/8/8/8/8/8";
    this.start = () => {
      var _a, _b;
      if (this.playing) return;
      this.playing = true;
      this.hasPlayed = true;
      this.score = 0;
      this.timeLeft = DURATION;
      this.currentKey = "";
      this.nextKey = "";
      (_a = this.chessground) == null ? void 0 : _a.redrawAll();
      this.setOrientationFromColorChoice();
      if (this.mode() === "nameSquare") (_b = this.keyboardInput) == null ? void 0 : _b.focus();
      setTimeout(() => {
        this.advanceCoordinates();
        this.advanceCoordinates();
        this.timeAtStart = /* @__PURE__ */ new Date();
        if (!this.timeDisabled()) this.tick();
      }, 1e3);
    };
    this.tick = () => {
      if (!this.playing) return;
      const timeSpent = Math.min(DURATION, Date.now() - Number(this.timeAtStart));
      this.timeLeft = DURATION - timeSpent;
      this.redraw();
      if (this.timeLeft > 0) setTimeout(this.tick, TICK_DELAY);
      else this.stop();
    };
    this.advanceCoordinates = () => {
      var _a;
      this.currentKey = this.nextKey;
      if (this.selectionEnabled()) this.nextKey = newKey(this.nextKey, this.selectedFiles, this.selectedRanks);
      else this.nextKey = newKey(this.nextKey);
      if (this.mode() === "nameSquare")
        (_a = this.chessground) == null ? void 0 : _a.setShapes([
          { orig: this.currentKey, customSvg: { html: targetSvg("current") } },
          { orig: this.nextKey, customSvg: { html: targetSvg("next") } }
        ]);
      this.redraw();
    };
    this.stop = () => {
      var _a, _b, _c;
      if (!this.playing) return;
      this.playing = false;
      this.wrong = false;
      if (this.mode() === "nameSquare") {
        (_a = this.keyboardInput) == null ? void 0 : _a.blur();
        if (this.keyboardInput) this.keyboardInput.value = "";
      }
      if (this.timeControl() === "thirtySeconds") {
        this.updateScoreList();
        if (this.isAuth)
          text("/training/coordinate/score", {
            method: "post",
            body: form({ mode: this.mode(), color: this.orientation, score: this.score })
          });
      }
      (_b = this.chessground) == null ? void 0 : _b.setShapes([]);
      (_c = this.chessground) == null ? void 0 : _c.redrawAll();
      this.redraw();
    };
    this.updateScoreList = () => {
      const scoreList = this.modeScores[this.mode()][this.orientation];
      if (scoreList.length >= 20) this.modeScores[this.mode()][this.orientation] = scoreList.slice(1, 20);
      this.modeScores[this.mode()][this.orientation].push(this.score);
      requestAnimationFrame(() => this.updateCharts());
    };
    this.updateCharts = () => {
      for (const color of COLORS) {
        const svgElement = document.getElementById(`${color}-sparkline`);
        if (!svgElement || !(svgElement instanceof SVGSVGElement)) continue;
        this.updateChart(svgElement, color);
      }
    };
    this.updateChart = (svgElement, color) => {
      const parent = svgElement.parentElement;
      const scoreValues = this.modeScores[this.mode()][color];
      const tooltip = svgElement.nextElementSibling;
      svgElement.setAttribute("width", `${parent.offsetWidth}px`);
      const options = {
        onmousemove(_, datapoint) {
          tooltip.hidden = false;
          tooltip.textContent = scoreValues[datapoint.index].toString();
          tooltip.style.top = `${datapoint.y}px`;
          tooltip.style.left = `${datapoint.x}px`;
        },
        onmouseout() {
          tooltip.hidden = true;
        }
      };
      (0, import_sparkline.sparkline)(svgElement, scoreValues, options);
    };
    this.hasModeScores = () => this.modeScores[this.mode()].white.length + this.modeScores[this.mode()].black.length > 0;
    this.handleCorrect = () => {
      this.score++;
      this.advanceCoordinates();
      this.wrong = false;
    };
    this.handleWrong = () => {
      clearTimeout(this.wrongTimeout);
      this.wrong = true;
      this.redraw();
      this.wrongTimeout = setTimeout(() => {
        this.wrong = false;
        this.redraw();
      }, 500);
    };
    this.onChessgroundSelect = (key) => {
      if (!this.playing || this.mode() !== "findSquare") return;
      if (key === this.currentKey) this.handleCorrect();
      else this.handleWrong();
    };
    this.onRadioInputKeyUp = (e) => {
      if (!this.playing && e.key === "Enter") this.start();
    };
    this.onVoice = (txt) => {
      if (this.playing) {
        if (txt.includes("stop")) {
          this.stop();
          return;
        }
        const words = txt.split(" ").map((w) => {
          var _a;
          return (_a = rankWords[w]) != null ? _a : w;
        });
        if (this.currentKey && words.join("").includes(this.currentKey)) this.handleCorrect();
      } else if (txt.includes("start")) this.start();
    };
    this.onKeyboardInputKeyUp = (e) => {
      const input = getEventTarget(e);
      input.value = input.value.toLowerCase().replace(/[^a-h1-8]/, "");
      if (!e.isTrusted || !this.playing) {
        input.value = "";
        if (e.key === "Enter") this.start();
      } else this.checkKeyboardInput();
    };
    this.checkKeyboardInput = () => {
      const input = this.keyboardInput;
      if (input.value.length === 1) {
        input.value = input.value.replace(/[^a-h]/, "");
      } else if (input.value.length === 2 && input.value === this.currentKey) {
        input.value = "";
        this.handleCorrect();
      } else if (input.value.length === 2 && !/[a-h][1-8]/.test(input.value)) {
        input.value = input.value[1];
      } else if (input.value.length >= 2) {
        input.value = "";
        this.handleWrong();
      }
    };
    pubsub.on("zen", () => toggleZenMode({ unconditional: true }));
    $("#zentog").on("click", () => pubsub.emit("zen"));
    site.mousetrap.bind("z", () => pubsub.emit("zen"));
    window.addEventListener("resize", () => requestAnimationFrame(this.updateCharts), true);
    this.voice = makeVoice({ redraw: this.redraw, tpe: "coords" });
    this.voice.mic.initRecognizer([...Array.from("abcdefgh"), ...Object.keys(rankWords), "start", "stop"], {
      partial: true,
      listener: this.onVoice.bind(this)
    });
  }
};

// ../coordinateTrainer/src/chessground.ts
function chessground_default(ctrl) {
  return h("div.cg-wrap", {
    hook: {
      ...onInsert((el) => {
        ctrl.chessground = Chessground(el, makeConfig(ctrl));
        pubsub.on("board.change", (is3d) => {
          ctrl.chessground.state.addPieceZIndex = is3d;
          ctrl.chessground.redrawAll();
        });
      }),
      destroy: () => ctrl.chessground.destroy()
    }
  });
}
function makeConfig(ctrl) {
  return {
    fen: ctrl.boardFEN(),
    orientation: ctrl.orientation,
    blockTouchScroll: true,
    coordinates: ctrl.showCoordinates(),
    coordinatesOnSquares: ctrl.showCoordsOnAllSquares(),
    addPieceZIndex: ctrl.config.is3d,
    jsHover: isSafari(),
    movable: { free: false, color: void 0 },
    drawable: { enabled: false },
    draggable: { enabled: false },
    selectable: { enabled: false },
    events: {
      insert(elements) {
        resizeHandle(elements, ctrl.config.resizePref, ctrl.playing ? 2 : 0);
      },
      select: ctrl.onChessgroundSelect
    }
  };
}

// ../coordinateTrainer/src/side.tsx
var filesAndRanksSelection = (ctrl) => {
  if (!ctrl.selectionEnabled() || ctrl.mode() !== "findSquare") return null;
  return [
    /* @__PURE__ */ jsx("form", { class: "files buttons" }, /* @__PURE__ */ jsx("group", { class: "radio" }, FILES.map((letter) => /* @__PURE__ */ jsx("div", null, /* @__PURE__ */ jsx(
      "input",
      {
        type: "checkbox",
        id: `coord_file_${letter}`,
        name: "files_selection",
        value: letter,
        checked: ctrl.selectedFiles.has(letter),
        on: {
          change: (e) => {
            const target = getEventTarget(e);
            ctrl.onFilesChange(target.value, target.checked);
          },
          keyup: ctrl.onRadioInputKeyUp
        }
      }
    ), /* @__PURE__ */ jsx("label", { class: `file_${letter}`, for: `coord_file_${letter}`, title: letter }, letter))))),
    /* @__PURE__ */ jsx("form", { class: "ranks buttons" }, /* @__PURE__ */ jsx("group", { class: "radio" }, RANKS.map((rank) => /* @__PURE__ */ jsx("div", null, /* @__PURE__ */ jsx(
      "input",
      {
        type: "checkbox",
        id: `coord_rank_${rank}`,
        name: "ranks_selection",
        value: rank,
        checked: ctrl.selectedRanks.has(rank),
        on: {
          change: (e) => {
            const target = getEventTarget(e);
            ctrl.onRanksChange(target.value, target.checked);
          },
          keyup: ctrl.onRadioInputKeyUp
        }
      }
    ), /* @__PURE__ */ jsx("label", { class: `rank_${rank}`, for: `coord_rank_${rank}`, title: rank }, rank)))))
  ];
};
var radio = (name, value, checked, change, keyup, label, title) => /* @__PURE__ */ jsx("div", { class: `${name}_option` }, /* @__PURE__ */ jsx(
  "input",
  {
    type: "radio",
    id: `coord_${name}_${value}`,
    name,
    value,
    checked,
    on: { change, keyup }
  }
), /* @__PURE__ */ jsx("label", { class: `${name}_${value}`, for: `coord_${name}_${value}`, title }, label));
var configurationButtons = (ctrl) => {
  const modes = ["findSquare", "nameSquare"];
  return [
    /* @__PURE__ */ jsx("form", { class: "mode buttons" }, /* @__PURE__ */ jsx("group", { class: "radio" }, modes.map(
      (mode) => radio(
        "mode",
        mode,
        mode === ctrl.mode(),
        (e) => {
          const value = getEventTargetInputValue(e);
          ctrl.mode(value);
          if (value === "nameSquare") {
            if (ctrl.voice.enabled()) ctrl.voice.mic.start();
          } else ctrl.voice.mic.stop();
        },
        ctrl.onRadioInputKeyUp,
        i18n.coordinates[mode],
        i18n.coordinates[mode === "findSquare" ? "aCoordinateAppears" : "aSquareIsHighlightedExplanation"]
      )
    ))),
    /* @__PURE__ */ jsx("form", { class: "timeControl buttons" }, /* @__PURE__ */ jsx("group", { class: "radio" }, TIME_CONTROLS.map(
      ([value, label]) => radio(
        "timeControl",
        value,
        value === ctrl.timeControl(),
        (e) => ctrl.timeControl(getEventTargetInputValue(e)),
        ctrl.onRadioInputKeyUp,
        label,
        i18n.coordinates[value === "thirtySeconds" ? "youHaveThirtySeconds" : "goAsLongAsYouWant"]
      )
    ))),
    /* @__PURE__ */ jsx("form", { class: "color buttons" }, /* @__PURE__ */ jsx("group", { class: "radio" }, colors.map((c) => /* @__PURE__ */ jsx("div", null, /* @__PURE__ */ jsx(
      "input",
      {
        type: "radio",
        id: `coord_color_${c}`,
        name: "color",
        value: c,
        checked: c === ctrl.colorChoice(),
        on: {
          change: (e) => ctrl.colorChoice(getEventTargetInputValue(e)),
          keyup: ctrl.onRadioInputKeyUp
        }
      }
    ), /* @__PURE__ */ jsx("label", { class: `color_${c}`, for: `coord_color_${c}`, title: colorChoiceName(c) }, /* @__PURE__ */ jsx("icon", null))))))
  ];
};
var average = (array) => array.reduce((a, b) => a + b) / array.length;
var scoreCharts = (ctrl) => {
  const scores = [
    ["white", i18n.coordinates.averageScoreAsWhiteX, ctrl.modeScores[ctrl.mode()].white],
    ["black", i18n.coordinates.averageScoreAsBlackX, ctrl.modeScores[ctrl.mode()].black]
  ];
  return /* @__PURE__ */ jsx("div", { class: "box scores" }, scores.map(
    ([color, fmt, scoreList]) => scoreList.length > 0 && /* @__PURE__ */ jsx("div", { class: "color-chart" }, /* @__PURE__ */ jsx("p", null, fmt.asArray(/* @__PURE__ */ jsx("strong", null, average(scoreList).toFixed(2)))), scoreList.length > 1 && /* @__PURE__ */ jsx("div", { class: "sparkline-box" }, /* @__PURE__ */ jsx(
      "svg",
      {
        class: "sparkline",
        height: "80px",
        "stroke-width": "3",
        id: `${color}-sparkline`,
        hook: onInsert((el) => ctrl.updateChart(el, color))
      }
    ), /* @__PURE__ */ jsx("span", { class: "sparkline-tooltip", hidden: "true" })))
  ));
};
var scoreBox = (ctrl) => /* @__PURE__ */ jsx("div", { class: "box current-status" }, /* @__PURE__ */ jsx("h1", null, i18n.storm.score), /* @__PURE__ */ jsx("div", { class: "score" }, ctrl.score));
var timeBox = (ctrl) => /* @__PURE__ */ jsx("div", { class: "box current-status" }, /* @__PURE__ */ jsx("h1", null, i18n.site.time), /* @__PURE__ */ jsx("div", { class: ["timer", ctrl.timeLeft <= 10 * 1e3 && "hurry"] }, (ctrl.timeLeft / 1e3).toFixed(1)));
var backButton = (ctrl) => /* @__PURE__ */ jsx("button", { class: "button button-empty back", hook: bind("click", ctrl.stop) }, "\xAB ", i18n.study.back);
var settings = (ctrl) => /* @__PURE__ */ jsx("div", { class: "settings" }, ctrl.mode() === "findSquare" && cmnToggleWrapProp({
  id: "enableSelection",
  name: i18n.coordinates.practiceOnlySomeFilesAndRanks,
  prop: ctrl.selectionEnabled,
  redraw: ctrl.redraw
}), filesAndRanksSelection(ctrl), cmnToggleWrapProp({
  id: "showCoordinates",
  name: i18n.coordinates.showCoordinates,
  prop: ctrl.showCoordinates,
  redraw: ctrl.redraw
}), cmnToggleWrapProp({
  id: "showCoordsOnAllSquares",
  name: i18n.coordinates.showCoordsOnAllSquares,
  prop: ctrl.showCoordsOnAllSquares,
  disabled: !ctrl.showCoordinates(),
  redraw: ctrl.redraw
}), cmnToggleWrapProp({
  id: "showPieces",
  name: i18n.coordinates.showPieces,
  prop: ctrl.showPieces,
  redraw: ctrl.redraw
}));
var playingAs = (ctrl) => /* @__PURE__ */ jsx("div", { class: "box current-status current-status--color" }, /* @__PURE__ */ jsx("label", { class: `color_${ctrl.orientation}` }, /* @__PURE__ */ jsx("icon", null)), /* @__PURE__ */ jsx("em", null, i18n.site[`youPlayThe${capitalize(ctrl.orientation)}Pieces`]));
var side = (ctrl) => /* @__PURE__ */ jsx("div", { class: "side" }, ctrl.playing ? [
  scoreBox(ctrl),
  !ctrl.timeDisabled() && timeBox(ctrl),
  playingAs(ctrl),
  ctrl.isAuth && ctrl.hasModeScores() && scoreCharts(ctrl),
  ctrl.timeDisabled() && backButton(ctrl)
] : [
  ctrl.hasPlayed && scoreBox(ctrl),
  configurationButtons(ctrl),
  ctrl.isAuth && ctrl.hasModeScores() && scoreCharts(ctrl),
  settings(ctrl)
]);
var side_default = side;

// ../coordinateTrainer/src/view.tsx
var textOverlay = (ctrl) => {
  if (!ctrl.playing || ctrl.mode() !== "findSquare") return null;
  return /* @__PURE__ */ jsx("svg", { viewBox: "0 0 100 100", class: "coords-svg" }, ["current", "next"].map((modifier) => /* @__PURE__ */ jsx(
    "g",
    {
      class: modifier,
      key: `${ctrl.score}-${modifier}`,
      style: modifier === "current" ? {
        remove: { opacity: "0", transform: "translate(-8px, 60px)" }
      } : void 0
    },
    /* @__PURE__ */ jsx("text", null, modifier === "current" ? ctrl.currentKey : ctrl.nextKey)
  )));
};
var explanation = (ctrl) => {
  const i18nModeKey = ctrl.mode() === "findSquare" ? "aCoordinateAppears" : "aSquareIsHighlightedExplanation";
  const i18nTimeControlKey = ctrl.timeControl() === "thirtySeconds" ? "youHaveThirtySeconds" : "goAsLongAsYouWant";
  return /* @__PURE__ */ jsx("div", { class: "explanation box" }, /* @__PURE__ */ jsx("h1", null, i18n.coordinates.coordinates), /* @__PURE__ */ jsx("p", null, i18n.coordinates.knowingTheChessBoard), /* @__PURE__ */ jsx("ul", null, /* @__PURE__ */ jsx("li", null, i18n.coordinates.mostChessCourses), /* @__PURE__ */ jsx("li", null, i18n.coordinates.talkToYourChessFriends), /* @__PURE__ */ jsx("li", null, i18n.coordinates.youCanAnalyseAGameMoreEffectively)), /* @__PURE__ */ jsx("strong", null, i18n.coordinates[ctrl.mode()]), /* @__PURE__ */ jsx("p", null, i18n.coordinates[i18nModeKey]), /* @__PURE__ */ jsx("p", null, i18n.coordinates[i18nTimeControlKey]));
};
var table = (ctrl) => /* @__PURE__ */ jsx("div", { class: "table" }, !ctrl.hasPlayed && explanation(ctrl), !ctrl.playing && /* @__PURE__ */ jsx("button", { class: "button button-fat start", on: { click: ctrl.start } }, i18n.coordinates.startTraining));
var progress = (ctrl) => {
  if (!ctrl.hasPlayed || ctrl.timeControl() === "untimed") return null;
  return /* @__PURE__ */ jsx("div", { class: "progress" }, /* @__PURE__ */ jsx("div", { class: "progress__bar", style: { width: `${100 * (1 - ctrl.timeLeft / DURATION)}%` } }));
};
var coordinateInput = (ctrl) => {
  if (ctrl.mode() !== "nameSquare") return null;
  return /* @__PURE__ */ jsx("div", { class: "coordinate-input" }, /* @__PURE__ */ jsx("div", { class: "files-ranks" }, [...FILES, ...RANKS].map((fileOrRank) => /* @__PURE__ */ jsx(
    "button",
    {
      class: "button button-empty file-rank",
      on: {
        click: () => {
          if (ctrl.playing) {
            ctrl.keyboardInput.value += fileOrRank;
            ctrl.checkKeyboardInput();
          }
        }
      }
    },
    fileOrRank
  ))), /* @__PURE__ */ jsx("div", { class: "voice-container" }, renderVoiceBar(ctrl.voice, ctrl.redraw, "coords")), /* @__PURE__ */ jsx("div", { class: "keyboard-container" }, /* @__PURE__ */ jsx("span", null, /* @__PURE__ */ jsx(
    "input",
    {
      type: "text",
      class: "keyboard",
      hook: onInsert((el) => {
        el.focus();
        ctrl.keyboardInput = el;
      }),
      on: { keyup: ctrl.onKeyboardInputKeyUp }
    }
  ), ctrl.playing ? /* @__PURE__ */ jsx("span", null, i18n.coordinates.enterTheCoordinate) : /* @__PURE__ */ jsx("strong", null, i18n.coordinates.pressEnterToStart.asArray(/* @__PURE__ */ jsx("kbd", null, "enter"))))));
};
var view = (ctrl) => /* @__PURE__ */ jsx("div", { class: ["trainer", ctrl.wrong && "wrong"] }, side_default(ctrl), /* @__PURE__ */ jsx("div", { class: "main-board" }, chessground_default(ctrl)), textOverlay(ctrl), table(ctrl), progress(ctrl), coordinateInput(ctrl));
var view_default = view;

// ../coordinateTrainer/src/coordinateTrainer.ts
var patch = init([classModule, attributesModule, propsModule, eventListenersModule, styleModule]);
function initModule(config) {
  const ctrl = new CoordinateTrainerCtrl(config, redraw);
  const element = document.getElementById("trainer");
  element.innerHTML = "";
  const inner = document.createElement("div");
  element.appendChild(inner);
  let vnode = patch(inner, view_default(ctrl));
  function redraw() {
    vnode = patch(vnode, view_default(ctrl));
  }
  menuHover_default();
}
export {
  initModule
};
//# sourceMappingURL=coordinateTrainer.G7E2QQNF.js.map
