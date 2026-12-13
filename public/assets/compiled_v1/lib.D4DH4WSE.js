import {
  game
} from "./lib.KL47QVJO.js";
import {
  menuHover_default
} from "./lib.LYGTAUG6.js";
import {
  AnalyseCtrl,
  crazyView_default,
  render as render2,
  renderControls,
  renderTools,
  studyView,
  wikiToggleBox
} from "./lib.TOYZWQTJ.js";
import {
  render
} from "./lib.KIQ2UL35.js";
import {
  allowVideo,
  renderBoard,
  renderMain,
  renderNodesHtml,
  renderRelayTour,
  renderUnderboard,
  tourSide,
  viewContext
} from "./lib.LB57G3R6.js";
import {
  watchers
} from "./lib.2RF2FZ2T.js";
import {
  renderChat
} from "./lib.CHQN6WF7.js";
import {
  playable
} from "./lib.LDYEPMQF.js";
import {
  main_exports
} from "./lib.JSVCG4F3.js";
import {
  spinnerVdom
} from "./lib.E4HS7KBP.js";
import {
  fixCrazySan
} from "./lib.KANV2NZ4.js";
import {
  displayColumns,
  isTouchDevice
} from "./lib.LMQRBGYL.js";
import {
  licon
} from "./lib.GOD5GCFK.js";
import {
  bind,
  dataIcon,
  hl,
  onInsert
} from "./lib.24ZFMY6U.js";
import {
  h
} from "./lib.XCMQF4UO.js";

// ../analyse/src/forecast/forecastView.ts
function onMyTurn(fctrl, cNodes) {
  const firstNode = cNodes[0];
  if (!firstNode) return void 0;
  const fcs = fctrl.findStartingWithNode(firstNode);
  if (!fcs.length) return void 0;
  const lines = fcs.filter((fc) => fc.length > 1);
  return h(
    "button.on-my-turn.button.text",
    {
      attrs: dataIcon(licon.Checkmark),
      hook: bind("click", () => fctrl.playAndSave(firstNode))
    },
    [
      h("span", [
        h("strong", i18n.site.playX(fixCrazySan(cNodes[0].san))),
        lines.length ? h("span", i18n.site.andSaveNbPremoveLines(lines.length)) : h("span", i18n.site.noConditionalPremoves)
      ])
    ]
  );
}
function makeCnodes(ctrl, fctrl) {
  const afterPly = ctrl.tree.getCurrentNodesAfterPly(ctrl.nodeList, ctrl.mainline, ctrl.data.game.turns);
  return fctrl.truncate(
    afterPly.map((node) => ({
      ply: node.ply,
      fen: node.fen,
      uci: node.uci,
      san: node.san
    }))
  );
}
function forecastView_default(ctrl, fctrl) {
  const cNodes = makeCnodes(ctrl, fctrl);
  const isCandidate = fctrl.isCandidate(cNodes);
  return h("div.forecast", { class: { loading: fctrl.loading() } }, [
    fctrl.loading() ? h("div.overlay", spinnerVdom()) : null,
    h("div.box", [
      h("div.top", i18n.site.conditionalPremoves),
      h(
        "div.list",
        fctrl.forecasts().map(
          (nodes, i) => h(
            "button.entry.text",
            {
              attrs: dataIcon(licon.PlayTriangle),
              hook: bind(
                "click",
                () => ctrl.userJump(
                  fctrl.showForecast(
                    ctrl.variantKey,
                    playable(ctrl.data) && ctrl.initialPath || "",
                    ctrl.tree,
                    nodes
                  )
                ),
                ctrl.redraw
              )
            },
            [
              h("button.del", {
                hook: bind("click", (_) => fctrl.removeIndex(i), ctrl.redraw),
                attrs: { ...dataIcon(licon.X), type: "button" }
              }),
              h("sans", renderNodesHtml(nodes))
            ]
          )
        )
      ),
      h(
        "button.add.text",
        {
          class: { enabled: isCandidate },
          attrs: dataIcon(isCandidate ? licon.PlusButton : licon.InfoCircle),
          hook: bind("click", () => fctrl.addNodes(makeCnodes(ctrl, fctrl)), ctrl.redraw)
        },
        [
          isCandidate ? h("span", [h("span", i18n.site.addCurrentVariation), h("sans", renderNodesHtml(cNodes))]) : h("span", i18n.site.playVariationToCreateConditionalPremoves)
        ]
      )
    ]),
    fctrl.onMyTurn() ? onMyTurn(fctrl, cNodes) : null
  ]);
}

// ../analyse/src/study/relay/relayView.ts
function relayView(ctrl, study, relay, deps) {
  const ctx = { ...viewContext(ctrl, deps), study, deps, relay, allowVideo: allowVideo() };
  const renderTourView = () => {
    const resizable = displayColumns() > (ctx.hasRelayTour ? 1 : 2);
    return [
      tourSide(ctx, resizable && deps.relayManager(relay, study)),
      renderRelayTour(ctx),
      !resizable && deps.relayManager(relay, study)
    ];
  };
  return renderMain(ctx, ctx.hasRelayTour ? renderTourView() : renderBoardView(ctx));
}
function renderBoardView(ctx) {
  var _a;
  const { ctrl, deps, study, gaugeOn, relay } = ctx;
  const resizable = !isTouchDevice() && displayColumns() > 2;
  return [
    renderBoard(ctx),
    gaugeOn && main_exports.renderGauge(ctrl),
    renderTools(ctx, relay.userClosedTheVideoEmbed() ? void 0 : (_a = relay.videoPlayer) == null ? void 0 : _a.render()),
    renderControls(ctrl),
    !ctrl.isEmbed && renderUnderboard(ctx),
    tourSide(ctx, resizable && deps.relayManager(relay, study)),
    !resizable && deps.relayManager(relay, study)
  ];
}

// ../analyse/src/view/main.ts
var resizeCache;
function main_default(deps) {
  return function(ctrl) {
    var _a;
    resizeCache != null ? resizeCache : resizeCache = resizeHandler(ctrl);
    if (ctrl.nvui) return ctrl.nvui.render(deps);
    else if (deps && ((_a = ctrl.study) == null ? void 0 : _a.relay)) return relayView(ctrl, ctrl.study, ctrl.study.relay, deps);
    else if (deps && ctrl.study) return studyView(ctrl, ctrl.study, deps);
    else return analyseView(ctrl, deps);
  };
}
function analyseView(ctrl, deps) {
  const ctx = viewContext(ctrl, deps);
  return renderMain(
    ctx,
    renderBoard(ctx),
    ctx.gaugeOn && main_exports.renderGauge(ctrl),
    crazyView_default(ctrl, ctrl.topColor(), "top"),
    renderTools(ctx),
    crazyView_default(ctrl, ctrl.bottomColor(), "bottom"),
    renderControls(ctrl),
    renderUnderboard(ctx),
    ctrl.data.pref.keyboardMove && render(ctrl.keyboardMove),
    render2(ctrl),
    hl(
      "aside.analyse__side",
      {
        hook: onInsert((elm) => {
          var _a;
          if ((_a = ctrl.opts.$side) == null ? void 0 : _a.length) {
            $(elm).replaceWith(ctrl.opts.$side);
            wikiToggleBox();
          }
        })
      },
      [
        ctrl.forecast && forecastView_default(ctrl, ctrl.forecast),
        !ctrl.synthetic && playable(ctrl.data) && hl(
          "div.back-to-game",
          hl(
            "a.button.button-empty.text",
            {
              attrs: {
                href: game(ctrl.data, ctrl.data.player.color),
                "data-icon": licon.Back
              }
            },
            i18n.site.backToGame
          )
        )
      ]
    ),
    ctrl.chatCtrl && renderChat(ctrl.chatCtrl, { insert: (v) => v.elm && fixChatHeight(v.elm) }),
    hl("div.chat__members.none", { hook: onInsert(watchers) })
  );
}
function resizeHandler(ctrl) {
  window.addEventListener("resize", () => {
    var _a;
    if (resizeCache.columns !== displayColumns()) ctrl.redraw();
    resizeCache.columns = displayColumns();
    if (ctrl.study || resizeCache.columns < 3) return;
    (_a = resizeCache.chat) != null ? _a : resizeCache.chat = document.querySelector(".mchat");
    if (resizeCache.chat) fixChatHeight(resizeCache.chat);
  });
  return { columns: displayColumns(), chat: null, board: null, meta: null };
}
function fixChatHeight(el) {
  var _a, _b;
  if (!(el instanceof HTMLElement)) return;
  (_a = resizeCache.board) != null ? _a : resizeCache.board = document.querySelector(".analyse__board .cg-wrap");
  (_b = resizeCache.meta) != null ? _b : resizeCache.meta = document.querySelector(".game__meta");
  if (!resizeCache.board || !resizeCache.meta) return;
  el.style.height = `${resizeCache.board.offsetHeight - resizeCache.meta.offsetHeight - 16}px`;
}

// ../analyse/src/start.ts
function start_default(patch, deps) {
  return function(opts) {
    opts.element = document.querySelector("main.analyse");
    const ctrl = site.analysis = new AnalyseCtrl(opts, redraw, deps == null ? void 0 : deps.StudyCtrl);
    const view = main_default(deps);
    const blueprint = view(ctrl);
    opts.element.innerHTML = "";
    let vnode = patch(opts.element, blueprint);
    function redraw() {
      vnode = patch(vnode, view(ctrl));
    }
    menuHover_default();
    return {
      socketReceive: ctrl.socket.receive,
      path: () => ctrl.path,
      setChapter(id) {
        if (ctrl.study) ctrl.study.setChapter(id);
      }
    };
  };
}

export {
  start_default
};
//# sourceMappingURL=lib.D4DH4WSE.js.map
