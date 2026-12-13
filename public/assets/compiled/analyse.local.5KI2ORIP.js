import "./lib.TOYZWQTJ.js";
import "./lib.3MMU3F24.js";
import "./lib.CARBOP2Y.js";
import "./lib.CZV25NMR.js";
import "./lib.KIQ2UL35.js";
import "./lib.KA2G7BEY.js";
import "./lib.UM33QBHV.js";
import "./lib.XRWDRZ3C.js";
import "./lib.ZPXMW3V2.js";
import {
  isFinished,
  renderFullTxt
} from "./lib.LB57G3R6.js";
import "./lib.2RF2FZ2T.js";
import "./lib.CHQN6WF7.js";
import "./lib.RWAE2DAF.js";
import {
  mainlineNodeList,
  structuredCloneLite
} from "./lib.H5IPHUTA.js";
import "./lib.K4QJWY4Q.js";
import "./lib.TTKFTGKI.js";
import "./lib.BVPBVWDR.js";
import "./lib.MYVAJNOC.js";
import "./lib.K56376XN.js";
import "./lib.LVU7DKAD.js";
import "./lib.TSMVECCD.js";
import "./lib.LDYEPMQF.js";
import "./lib.UC3BNX5J.js";
import {
  engineSelect,
  hashSetting,
  maxBrowserHash,
  searchTicks
} from "./lib.JSVCG4F3.js";
import "./lib.G7U4PX3U.js";
import "./lib.MM37GDZB.js";
import {
  numberFormat
} from "./lib.EJQKEWZT.js";
import "./lib.NSCF772L.js";
import {
  alert,
  confirm,
  rangeConfig,
  spinnerVdom
} from "./lib.E4HS7KBP.js";
import "./lib.KANV2NZ4.js";
import {
  snabDialog
} from "./lib.GZVDAATE.js";
import {
  clamp,
  randomId
} from "./lib.Q7DMLQ7W.js";
import "./lib.LMN5H67R.js";
import "./lib.GO62SDWS.js";
import "./lib.C7DKFT42.js";
import {
  compat_exports,
  lichessRules,
  parsePgn,
  san_exports,
  setupPosition
} from "./lib.CST3K5S2.js";
import {
  fen_exports
} from "./lib.UPO4VT6E.js";
import {
  parseUci
} from "./lib.PM233RJM.js";
import "./lib.23HTWUBN.js";
import {
  log
} from "./lib.O4CG7CWH.js";
import "./lib.4H42KJPA.js";
import "./lib.LMQRBGYL.js";
import "./lib.3VFZRSDR.js";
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
  storedIntProp,
  storedStringProp
} from "./lib.NU3PEJZE.js";
import {
  jsx,
  myUserId,
  onInsert,
  withEffect
} from "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../analyse/src/local/localAnalysisEngine.ts
var LocalAnalysisEngine = class {
  constructor(ctrl) {
    this.ctrl = ctrl;
    this.busy = false;
    this.nodesSearched = 0;
    this.finishNode = () => {
    };
    this.stop = () => {
      this.ctrl.ceval.reset();
      this.finishNode(this.isRunning() ? "cancelled" : void 0);
    };
    this.onEval = (ev) => {
      if (!ev) return this.stop();
      if (!this.isRunning()) return this.finishNode();
      if (ev.bestmove) {
        this.nodesSearched += ev.nodes;
        this.nodes[this.nodeIndex].eval = {
          cp: ev.cp,
          mate: ev.mate,
          best: ev.bestmove,
          fen: ev.fen,
          knodes: Math.round(ev.nodes / 1e3),
          depth: ev.depth,
          pvs: ev.pvs.map((pv) => ({ ...pv, moves: pv.moves.join(" ") }))
        };
        this.nodeIndex--;
        this.finishNode();
      }
    };
    this.nodes = mainlineNodeList(structuredCloneLite(this.ctrl.tree.root));
    this.nodeIndex = this.nodes.length - 1;
    for (const [i, node] of this.nodes.entries()) {
      node.eval = node.ceval = void 0;
      node.comments = void 0;
      node.glyphs = void 0;
      node.children = [this.nodes[i + 1]].filter(Boolean);
    }
    this.path = this.nodes.map((n) => n.id).join("");
  }
  async getDivision() {
    var _a, _b;
    const url = (_b = (_a = this.ctrl.study) == null ? void 0 : _a.chapterConfigUrl()) != null ? _b : `/game/export/${this.ctrl.data.game.id}`;
    const rsp = await fetch(`${url}?divisionOnly=1`);
    if (!rsp.ok) throw new Error(`${rsp.status} ${rsp.statusText} ${(await rsp.text()).slice(0, 255)}`);
    return rsp.json();
  }
  async analyse(custom, division, status) {
    try {
      this.busy = true;
      this.ctrl.ceval.reset();
      this.ctrl.initCeval({ emit: this.onEval, custom });
      const update = () => {
        const done = this.nodes.length - this.nodeIndex - 1;
        status(done, this.nodes.length, this.nodesSearched / done);
      };
      for (update(); this.isRunning(); update()) {
        await this.evaluateNode();
      }
      return this.review(division);
    } finally {
      this.busy = false;
      this.ctrl.initCeval();
      this.ctrl.startCevalIfEnabled();
    }
  }
  evaluateNode() {
    if (!this.isRunning()) return this.finishNode();
    this.nodes[this.nodeIndex].eval = void 0;
    this.ctrl.ceval.start(
      this.path.slice(0, this.nodeIndex * 2),
      this.nodes.slice(0, this.nodeIndex + 1),
      false,
      this.ctrl.idbTree.id
    );
    return new Promise((resolve, reject) => {
      this.finishNode = (error) => {
        if (error) reject(error);
        else resolve();
      };
    });
  }
  async review(division) {
    var _a, _b, _c, _d;
    const lines = this.nodes.slice(0, -1).map((parent, i) => {
      const chess = setupPosition(
        lichessRules(this.ctrl.variantKey),
        fen_exports.parseFen(parent.fen).unwrap()
      ).unwrap();
      const ucis = parent.eval.pvs[0].moves.split(" ").slice(0, 12);
      if (ucis[0] === this.nodes[i + 1].uci) return { ucis: [], sans: [] };
      return {
        ucis,
        sans: ucis.map((uci) => san_exports.makeSanAndPlay(chess, parseUci(uci)))
      };
    });
    const nodesPerMove = "nodes" in this.ctrl.ceval.search.by ? this.ctrl.ceval.search.by.nodes : Math.round(
      this.nodes.reduce((sum, node) => {
        var _a2, _b2;
        return sum + ((_b2 = (_a2 = node.eval) == null ? void 0 : _a2.knodes) != null ? _b2 : 1e3);
      }, 0) / this.nodes.length
    ) * 1e3;
    const engine = {
      id: String(this.ctrl.ceval.engines.active().id),
      nodesPerMove,
      userId: (_a = myUserId()) != null ? _a : "lichess",
      engineVersion: this.ctrl.ceval.engineVersion
    };
    const serverDocument = {
      id: this.ctrl.idbTree.id,
      studyId: (_b = this.ctrl.study) == null ? void 0 : _b.data.id,
      initialEval: serverEvalScore(this.ctrl.variantKey, this.nodes[0]),
      infos: this.nodes.slice(1).map((node, i) => ({
        ply: node.ply,
        eval: { ...serverEvalScore(this.ctrl.variantKey, node), best: lines[i].ucis[0] },
        variation: lines[i].sans
      })),
      startPly: this.nodes[0].ply,
      date: /* @__PURE__ */ new Date(),
      engine
    };
    const rsp = await fetch("/analysis/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysis: serverDocument, division })
    });
    if (!rsp.ok) throw new Error(`${rsp.status} ${rsp.statusText}`);
    const review = await rsp.json();
    review.moves.forEach((move, i) => {
      var _a2, _b2;
      if (!((_a2 = move.judgment) == null ? void 0 : _a2.comment) && !((_b2 = move.judgment) == null ? void 0 : _b2.glyph)) {
        serverDocument.infos[i].eval.best = void 0;
        serverDocument.infos[i].variation = [];
        return;
      }
      const [parent, bad] = this.nodes.slice(i, i + 2);
      bad.comments = [{ id: randomId().slice(0, 4), by: "lichess", comp: true, text: move.judgment.comment }];
      bad.glyphs = [{ ...move.judgment.glyph, comp: true }];
      parent.children.push(
        ucisToNodes(
          lines[i].ucis,
          setupPosition(lichessRules(this.ctrl.variantKey), fen_exports.parseFen(parent.fen).unwrap()).unwrap(),
          bad.ply,
          { comp: true, clock: bad.clock, eval: void 0 }
        )[0]
      );
    });
    return {
      localUpdate: {
        division,
        ch: (_d = (_c = this.ctrl.study) == null ? void 0 : _c.data.chapter.id) != null ? _d : "",
        tree: this.nodes[0],
        analysis: {
          id: this.ctrl.idbTree.id,
          white: review.summary.white,
          black: review.summary.black,
          partial: false,
          engine
        }
      },
      serverDocument
    };
  }
  isRunning() {
    return this.nodeIndex >= 0;
  }
};
function serverEvalScore(variant, node) {
  var _a, _b;
  if (((_a = node.eval) == null ? void 0 : _a.cp) !== void 0 || ((_b = node.eval) == null ? void 0 : _b.mate)) return { cp: node.eval.cp, mate: node.eval.mate };
  const pos = setupPosition(lichessRules(variant), fen_exports.parseFen(node.fen).unwrap()).unwrap();
  const outcome = pos.outcome();
  if (!outcome) return {};
  return outcome.winner ? { mate: 0, mateGiven: outcome.winner === pos.turn } : { cp: 0 };
}
function ucisToNodes(ucis, initial, ply, props) {
  var _a;
  const nodes = [];
  const position = initial.clone();
  for (const [i, uci] of ucis.entries()) {
    const move = parseUci(uci);
    const san = san_exports.makeSanAndPlay(position, move);
    nodes.push({
      id: compat_exports.scalachessCharPair(move),
      ply: ply + i,
      fen: fen_exports.makeFen(position.toSetup()),
      san,
      uci,
      ...props,
      children: []
    });
    if (i > 0) (_a = nodes[i - 1].children) == null ? void 0 : _a.push(nodes[i]);
  }
  return nodes;
}

// ../analyse/src/local/localAnalysisDialog.tsx
async function localAnalysisDialog(ctrl) {
  const state = new LocalAnalysisDialog(ctrl, await site.asset.loadEsm("chart.game"));
  snabDialog({
    closeButton: true,
    class: "local-analysis-dialog",
    show: true,
    css: [{ key: "analyse.local-dialog" }],
    modal: true,
    onClose: state.close,
    render: state.render
  });
}
var LocalAnalysisDialog = class {
  constructor(ctrl, chartGame) {
    this.ctrl = ctrl;
    this.chartGame = chartGame;
    this.render = (redraw, dialog) => {
      var _a;
      if (!this.updateDownloadStatus) {
        this.updateDownloadStatus = (d) => {
          const megabytes = (n) => Math.round(n / 1e3 / 1e3) + "MB";
          const downloadStatus = d.total > 0 ? i18n.localAnalysis.downloadingXofY(
            Math.round(d.bytes * 100 / d.total) + "%",
            megabytes(d.total)
          ) : megabytes(d.bytes);
          if (downloadStatus === this.status) return;
          this.status = downloadStatus;
          redraw();
        };
        pubsub.on("ceval.engine.download", this.updateDownloadStatus);
      }
      return [
        /* @__PURE__ */ jsx("div", { class: "main-content" }, /* @__PURE__ */ jsx("h2", { class: [!(this.canAnalyse && this.engine) && "hidden"] }, i18n.study.analysisEditor), /* @__PURE__ */ jsx("div", { class: ["analysis-editor", !(this.canAnalyse && this.engine) && "hidden"] }, this.analysisEditor(redraw)), /* @__PURE__ */ jsx("div", { key: "chart", class: ["chart-container", this.canAnalyse && "none"] }, /* @__PURE__ */ jsx(
          "canvas",
          {
            class: "chart",
            hook: onInsert(async (canvas) => {
              this.chart = await this.chartGame.acpl(canvas, this.ctrl.data, this.engine.nodes);
            })
          }
        ), /* @__PURE__ */ jsx("span", { class: ["actions", this.engine && "none"] }, this.pgnButtons())), /* @__PURE__ */ jsx("div", { class: ["working", this.isIdle && "none"] }, spinnerVdom(), /* @__PURE__ */ jsx("span", null, i18n.localAnalysis.keepThisBrowserTabActive))),
        /* @__PURE__ */ jsx("span", { class: "footer" }, /* @__PURE__ */ jsx(
          "button",
          {
            class: ["button button-empty button-red cancel-btn", this.isIdle && "none"],
            on: { click: () => dialog.close("cancel") }
          },
          i18n.site.cancel
        ), /* @__PURE__ */ jsx(
          "button",
          {
            class: [
              "button button-empty button-clas publish-btn",
              !(this.isIdle && this.canPublish.showButton) && "none"
            ],
            on: { click: async () => this.clickPublish().then(redraw) }
          },
          i18n.localAnalysis.publish
        ), /* @__PURE__ */ jsx("p", { class: "status" }, (_a = this.status) != null ? _a : this.canPublish.showButton && i18n.localAnalysis.youCanPublish), /* @__PURE__ */ jsx(
          "button",
          {
            class: ["button analyse-btn", !this.canAnalyse && "none"],
            on: { click: async () => this.analyse(dialog, redraw) }
          },
          i18n.localAnalysis.analyse
        ), /* @__PURE__ */ jsx("button", { class: ["button ok-btn", this.engine && "none"], on: { click: () => dialog.close("ok") } }, i18n.site.ok))
      ];
    };
    this.close = () => {
      var _a;
      pubsub.off("ceval.engine.download", this.updateDownloadStatus);
      (_a = this.engine) == null ? void 0 : _a.stop();
    };
    this.clickClearLocal = async () => {
      if (await confirm(i18n.study.clearLocal)) {
        await this.ctrl.idbTree.clear("analysis");
        site.reload();
      }
    };
    this.clickClearPublished = async () => {
      if (!this.ctrl.opts.study || !await confirm(i18n.study.clearPublished)) return;
      try {
        await text(`/analysis/${this.ctrl.opts.study.id}/${this.ctrl.opts.study.chapter.id}`, {
          method: "DELETE"
        });
        site.reload();
      } catch (e) {
        await alert(String(e));
      }
    };
    this.clickCopyPgn = async (e) => {
      const button = e.currentTarget;
      try {
        if (typeof ClipboardItem === "undefined") {
          await navigator.clipboard.writeText(await this.pgn());
        } else {
          await navigator.clipboard.write([
            new ClipboardItem({
              "text/plain": this.pgn().then((pgn) => new Blob([pgn], { type: "text/plain" }))
            })
          ]);
        }
        button.style.color = "var(--c-secondary)";
        button.innerText = licon.Checkmark;
        setTimeout(() => {
          button.style.color = "";
          button.innerText = licon.Clipboard;
        }, 1e3);
      } catch (error) {
        await alert(String(error));
      }
    };
    this.clickDownloadPgn = async () => {
      try {
        const url = URL.createObjectURL(new Blob([await this.pgn()], { type: "application/x-chess-pgn" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = `lichess_${this.ctrl.idbTree.id}.pgn`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1e3);
      } catch (error) {
        await alert(String(error));
      }
    };
    this.updateEngineStatus = (nodeIndex, totalNodes, nodesPerMove) => {
      const progress = nodeIndex === 0 ? i18n.localAnalysis.startingPosition : i18n.localAnalysis.moveXOfY(nodeIndex, totalNodes - 1);
      const efficiency = this.engineNodeEfficiency;
      if (isFinite(nodesPerMove) && efficiency && this.quality() > 0) {
        nodesPerMove *= efficiency;
        const val = nodesPerMove / 1e6;
        if (val >= 0.05) {
          this.status = [
            progress,
            /* @__PURE__ */ jsx("br", null),
            `(${i18n.localAnalysis.xTimesStandardQuality(
              val < 5 ? Math.round(10 * val) / 10 : Math.round(val)
            )})`
          ];
          return;
        }
      }
      this.status = progress;
    };
    const info = this.bestEngineDefaults;
    this.engineId = storedStringProp("local-analysis.engine", info.id);
    this.threads = storedIntProp("local-analysis.threads", info.threads);
    this.hashSize = storedIntProp("local-analysis.hash", info.hashSize);
    this.engineId(this.customSearch.engine.id);
    const quality = storedIntProp("local-analysis.quality", 0);
    this.quality = (value) => quality(Math.max(this.minQuality, value != null ? value : quality()));
    this.engine = new LocalAnalysisEngine(ctrl);
  }
  async analyse(dlg, redraw) {
    const then = performance.now();
    const engine = this.engine;
    try {
      const division = await engine.getDivision();
      this.chartData = {
        ...this.ctrl.data,
        game: { ...this.ctrl.data.game, division },
        analysis: { partial: true }
      };
      const result = await engine.analyse(
        this.customSearch,
        division,
        (moves, totalMoves, nodesPerMove) => {
          var _a;
          this.updateEngineStatus(moves, totalMoves, nodesPerMove);
          (_a = this.chart) == null ? void 0 : _a.updateData(this.chartData, engine.nodes);
          redraw();
        }
      );
      await this.ctrl.idbTree.saveAnalysis(result);
      this.status = [
        `${i18n.site.done} ${i18n.site.nbSeconds(Math.round((performance.now() - then) / 100) / 10)}`,
        /* @__PURE__ */ jsx("br", null),
        this.canPublish.showButton && i18n.localAnalysis.youCanPublish
      ];
      this.ctrl.mergeMainlineAnalysisData(result.localUpdate);
      this.engine = void 0;
      redraw();
    } catch (e) {
      if (e !== "cancelled") {
        log(e);
        await alert(String(e));
      }
      dlg.close("cancel");
    }
  }
  async clickPublish() {
    var _a;
    if (this.canPublish.whyNot) {
      return alert(this.canPublish.whyNot);
    }
    if (this.ctrl.study && !this.ctrl.study.canMergeAnalysisCleanly() && !await confirm(i18n.localAnalysis.whenUpgradingOldChapters, i18n.localAnalysis.publish)) {
      return;
    }
    const serverDoc = await this.ctrl.idbTree.serverDocument();
    if (!serverDoc) {
      log(`localAnalysisDialog: getVerified failed for ${this.ctrl.idbTree.id}`);
      this.status = i18n.localAnalysis.analysisUploadFailed;
      return this.ctrl.idbTree.clear("analysis");
    }
    const rsp = await fetch("/analysis/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(serverDoc)
    });
    if (rsp.status === 423) {
      return alert(i18n.localAnalysis.serverAnalysisInProgress);
    } else if (!rsp.ok) {
      log(`${rsp.status} ${rsp.statusText} ${(await rsp.text()).slice(0, 255)}`);
      this.status = i18n.localAnalysis.analysisUploadFailed;
    } else {
      this.ctrl.publishedEvalEngine = structuredClone((_a = this.ctrl.mainlineAnalysis) == null ? void 0 : _a.engine);
      await this.ctrl.idbTree.clear("analysis");
      this.ctrl.redraw();
      this.status = i18n.site.success;
    }
  }
  analysisEditor(redraw) {
    var _a, _b;
    const ceval = this.ctrl.ceval;
    const info = ceval.info(this.customSearch);
    const bestBrowserEngine = this.bestBrowserEngine;
    const mainlineEngine = (_a = this.ctrl.mainlineAnalysis) == null ? void 0 : _a.engine;
    const preludes = [];
    const trailers = [];
    const [current, published] = [
      mainlineEngine,
      this.ctrl.idbTree.hasLocalAnalysis && this.ctrl.publishedEvalEngine
    ].filter(Boolean);
    if (!current) {
      preludes.push(/* @__PURE__ */ jsx("p", null, i18n.localAnalysis.chooseYourEngineSettings));
      if (!ceval.engines.supporting({
        rules: ceval.rules,
        nonStandardMaterial: ceval.nonStandardMaterial,
        filter: "external"
      }).includes(info.engine) && (info.engine.id !== bestBrowserEngine.id || info.threads !== navigator.hardwareConcurrency)) {
        preludes.push(
          /* @__PURE__ */ jsx("p", null, i18n.localAnalysis.bestResultsUseXWithYThreads(
            this.bestBrowserEngine.name,
            navigator.hardwareConcurrency
          ))
        );
      }
    }
    if (this.timeToComplete) {
      const seconds = Math.ceil(this.timeToComplete);
      const minutes = Math.ceil(this.timeToComplete / 60);
      trailers.push(
        i18n.localAnalysis.timeToComplete(
          minutes > 1 ? i18n.site.nbMinutes(minutes) : i18n.site.nbSeconds(seconds)
        )
      );
    }
    if (this.quality() === 0 && info.engine.id !== bestBrowserEngine.id && ((_b = this.engineNodeEfficiency) != null ? _b : 1) < 0.5) {
      if (trailers.length) trailers.push(". ");
      trailers.push(i18n.localAnalysis.xWouldBeFaster(bestBrowserEngine.name));
    }
    return [
      preludes.length > 0 && /* @__PURE__ */ jsx("span", null, preludes),
      published && [
        this.separator(i18n.localAnalysis.onTheServer),
        this.ctrl.publishedEvalEngine && this.analysisInfo(this.ctrl.publishedEvalEngine),
        this.separator(i18n.localAnalysis.currentAnalysis)
      ],
      current && mainlineEngine && this.analysisInfo(mainlineEngine),
      this.separator(i18n.localAnalysis.willUse),
      /* @__PURE__ */ jsx("div", { class: "analysis-settings" }, /* @__PURE__ */ jsx("div", { class: "setting" }, /* @__PURE__ */ jsx("label", { for: "local-analysis-engine" }, "Engine:"), engineSelect(
        this.browserEngines,
        // TODO - allow external engines once supported
        info.engine.id,
        withEffect(this.engineId, redraw),
        "local-analysis-engine"
      )), this.searchQualitySetting(redraw), /* @__PURE__ */ jsx("div", { class: "setting" }, /* @__PURE__ */ jsx("label", { for: "local-analysis-threads" }, i18n.site.threads), /* @__PURE__ */ jsx(
        "input",
        {
          id: "local-analysis-threads",
          type: "range",
          min: info.engine.minThreads,
          max: info.engine.maxThreads,
          step: 1,
          disabled: info.engine.minThreads === info.engine.maxThreads,
          hook: rangeConfig(() => info.threads, withEffect(this.threads, redraw))
        }
      ), /* @__PURE__ */ jsx("div", { class: "range_value" }, info.threads, " / ", info.engine.maxThreads)), hashSetting(
        info.engine,
        info.hashSize,
        withEffect(this.hashSize, redraw),
        "local-analysis-hash",
        "Hash"
      )),
      /* @__PURE__ */ jsx("hr", { class: "separator" }),
      /* @__PURE__ */ jsx("span", null, trailers)
    ];
  }
  analysisInfo(info) {
    var _a;
    const isPublished = info === this.ctrl.publishedEvalEngine;
    const isLocal = this.ctrl.idbTree.hasLocalAnalysis && info !== this.ctrl.publishedEvalEngine;
    const splitVersion = info.engineVersion.split("/");
    const isFishnet = splitVersion.length === 3;
    const engineName = isFishnet ? splitVersion[1] : info.engineVersion;
    const [clearText, clearClick] = isLocal ? [i18n.study.clearLocal, this.clickClearLocal] : [i18n.study.clearPublished, this.clickClearPublished];
    const provenance = isFishnet ? "Fishnet" : isLocal ? i18n.localAnalysis.local : i18n.site.by(info.userId);
    return [
      /* @__PURE__ */ jsx("label", null, isPublished ? i18n.localAnalysis.published : i18n.localAnalysis.using),
      /* @__PURE__ */ jsx("p", { class: "info-line" }, /* @__PURE__ */ jsx("strong", null, provenance), /* @__PURE__ */ jsx("span", { class: "weak" }, engineName), /* @__PURE__ */ jsx("span", { class: "actions" }, isLocal && this.pgnButtons(), (isLocal || ((_a = this.ctrl.study) == null ? void 0 : _a.members.canContribute()) && this.ctrl.study.canMergeAnalysisCleanly()) && /* @__PURE__ */ jsx("button", { class: "clear", title: clearText, on: { click: clearClick } }, licon.X))),
      /* @__PURE__ */ jsx("label", null, i18n.localAnalysis.nodesPerMove, ":"),
      /* @__PURE__ */ jsx("strong", null, numberFormat(info.nodesPerMove))
    ];
  }
  pgnButtons() {
    return [
      /* @__PURE__ */ jsx("button", { class: "button-empty", title: "Copy annotated PGN", on: { click: this.clickCopyPgn } }, licon.Clipboard),
      /* @__PURE__ */ jsx("button", { class: "button-empty", title: "Download annotated PGN", on: { click: this.clickDownloadPgn } }, licon.Download)
    ];
  }
  async pgn() {
    const ctrl = this.ctrl;
    const study = ctrl.study;
    const url = study ? `/study/${study.data.id}/${study.data.chapter.id}.pgn` : `/game/export/${ctrl.data.game.id}`;
    const headers = parsePgn(await text(url))[0].headers;
    return renderFullTxt(ctrl, ctrl.tree.root, true, headers);
  }
  searchQualitySetting(redraw) {
    const ticks = [0, ...searchTicks].filter(
      (seconds2) => Number.isFinite(seconds2) && seconds2 * 1e3 >= this.minQuality
    );
    const getTick = () => clamp(
      ticks.findIndex((seconds2) => seconds2 * 1e3 >= this.quality()),
      { min: 0, max: ticks.length - 1 }
    );
    const seconds = ticks[getTick()];
    const value = seconds === 0 ? i18n.site.standard : `${seconds}s`;
    return /* @__PURE__ */ jsx("div", { class: "setting", title: i18n.site.searchTimeDescription }, /* @__PURE__ */ jsx("label", { for: "local-analysis-quality" }, i18n.localAnalysis.quality), /* @__PURE__ */ jsx(
      "input",
      {
        id: "local-analysis-quality",
        key: ticks.join(","),
        type: "range",
        max: ticks.length - 1,
        "aria-valuetext": seconds === 0 ? value : i18n.site.nbSeconds(seconds),
        hook: rangeConfig(getTick, (index) => {
          this.quality(ticks[index] * 1e3);
          redraw();
        })
      }
    ), /* @__PURE__ */ jsx("div", { class: "range_value" }, value));
  }
  get minQuality() {
    var _a;
    return ((_a = this.engineNodeEfficiency) != null ? _a : 0) >= 0.1 ? 0 : 2e3;
  }
  separator(label) {
    return /* @__PURE__ */ jsx("div", { class: "separator" }, /* @__PURE__ */ jsx("hr", null), label, /* @__PURE__ */ jsx("hr", null));
  }
  get isIdle() {
    var _a;
    return !((_a = this.engine) == null ? void 0 : _a.busy);
  }
  get canAnalyse() {
    var _a;
    return ((_a = this.engine) == null ? void 0 : _a.busy) === false;
  }
  get canPublish() {
    const ctrl = this.ctrl;
    if (!this.ctrl.idbTree.hasLocalAnalysis) return { showButton: false };
    if (!this.isIdle || !ctrl.canAnalyseMainline() || !ctrl.allowLines()) return { showButton: false };
    if (ctrl.mainline.length < 10 || !ctrl.ceval.analysable) return { showButton: false, whyNot: "invalid" };
    if (!ctrl.study || !ctrl.study.members.canContribute())
      return { showButton: false, whyNot: "permission" };
    if (!ctrl.study.vm.mode.write) return { showButton: true, whyNot: i18n.localAnalysis.turnOnRec };
    if (ctrl.study.relay && !isFinished(ctrl.study.data.chapter))
      return { showButton: false, whyNot: "ongoing" };
    return { showButton: true };
  }
  get engineNodeEfficiency() {
    var _a, _b;
    const flavor = this.ctrl.ceval.rules === "chess" ? "chess" : "variant";
    return (_b = (_a = this.browserEngines.find((engine) => engine.id === this.engineId())) == null ? void 0 : _a.nodeEfficiencyVsFishnet) == null ? void 0 : _b[flavor];
  }
  standardQualityNodesAt(nodes = 1e6) {
    var _a;
    const threadDilution = 1 + this.threads() / 32 * Math.sqrt(1e6 / nodes);
    return Math.max(1e6, Math.round(threadDilution * nodes / ((_a = this.engineNodeEfficiency) != null ? _a : 1)));
  }
  get timeToComplete() {
    const info = this.ctrl.ceval.info(this.customSearch);
    if (!info) return void 0;
    if ("movetime" in info.search.by) return info.search.by.movetime * this.ctrl.mainline.length / 1e3;
    const nodesPerSecond = this.ctrl.ceval.nodesPerSecond(info.engine.id, info.threads);
    if (!nodesPerSecond || !this.engineNodeEfficiency) return void 0;
    return this.standardQualityNodesAt() * this.ctrl.mainline.length / nodesPerSecond;
  }
  get customSearch() {
    var _a;
    const engine = (_a = this.browserEngines.find((engine2) => engine2.id === this.engineId())) != null ? _a : this.bestBrowserEngine;
    return {
      engine: { id: engine.id, threads: this.threads(), hashSize: this.hashSize() },
      search: () => {
        var _a2;
        return {
          by: this.quality() === 0 ? { nodes: this.standardQualityNodesAt() } : { movetime: Math.min(this.quality(), (_a2 = engine.maxMovetime) != null ? _a2 : 3e5) },
          multiPv: 1
        };
      },
      canBackground: true
    };
  }
  get bestEngineDefaults() {
    const engine = this.bestBrowserEngine;
    const threads = (
      /*engine.tech === 'EXTERNAL' ? engine.maxThreads :*/
      navigator.hardwareConcurrency
    );
    const hashSize = (
      /*engine.tech === 'EXTERNAL' ? (engine.maxHash ?? 512) :*/
      maxBrowserHash
    );
    return { id: engine.id, threads, hashSize };
  }
  get browserEngines() {
    const { rules, nonStandardMaterial } = this.ctrl.ceval;
    return this.ctrl.ceval.engines.supporting({ rules, nonStandardMaterial, filter: "browser" });
  }
  get bestBrowserEngine() {
    return this.browserEngines[0];
  }
};

// ../analyse/src/local/analyse.local.ts
async function initModule(ctrl) {
  await site.asset.loadI18n("localAnalysis");
  return localAnalysisDialog(ctrl);
}
export {
  initModule
};
//# sourceMappingURL=analyse.local.5KI2ORIP.js.map
