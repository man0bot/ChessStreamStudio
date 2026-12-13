import {
  COLORS
} from "./lib.IHTEXBHJ.js";
import {
  script
} from "./lib.EIIKAAPN.js";
import {
  memoize
} from "./lib.6LS3Y7DQ.js";
import {
  __export
} from "./lib.S6S5F2WR.js";

// ../site/src/asset.ts
var asset_exports = {};
__export(asset_exports, {
  baseUrl: () => baseUrl,
  embedChessground: () => embedChessground,
  fideFedSrc: () => fideFedSrc,
  flairSrc: () => flairSrc,
  jsModule: () => jsModule,
  loadCss: () => loadCss,
  loadEsm: () => loadEsm,
  loadEsmPage: () => loadEsmPage,
  loadI18n: () => loadI18n,
  loadIife: () => loadIife,
  loadPieces: () => loadPieces,
  releaseCss: () => releaseCss,
  removeCss: () => removeCss,
  url: () => url
});
var baseUrl = memoize(() => document.body.getAttribute("data-asset-url") || "");
var assetVersion = memoize(() => document.body.getAttribute("data-asset-version"));
var url = (path, opts = {}) => {
  const base = opts.pathOnly ? "" : baseUrl();
  const pathVersion = !opts.pathVersion ? "" : opts.pathVersion === true ? `_${assetVersion()}/` : `_${opts.pathVersion}/`;
  const hash = !pathVersion && site.manifest.hashed[path];
  return `${base}/assets/${hash ? asHashed(path, hash) : `${pathVersion}${path}`}`;
};
function asHashed(path, hash) {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const extPos = name.lastIndexOf(".");
  return `hashed/${extPos === -1 ? `${name}.${hash}` : `${name.slice(0, extPos)}.${hash}${name.slice(extPos)}`}`;
}
var flairSrc = (flair) => url(`flair/img/${flair}.webp`, { pathVersion: "_____5" });
var fideFedSrc = (fideFed) => url(`fide/fed-webp/${fideFed}.webp`, { pathVersion: "_____3" });
var resolveCss = (loc) => "href" in loc ? loc.href.startsWith("https:") ? loc.href : url(loc.href) : url([`css/${loc.key}`, site.manifest.css[loc.key], "css"].filter(Boolean).join("."));
var stylesheets = /* @__PURE__ */ new Map();
var loadCss = (loc) => {
  const href = resolveCss(loc);
  const existing = stylesheets.get(href);
  if (existing) {
    existing.refs++;
    return existing.ready;
  }
  if (document.head.querySelector(`link[href="${href}"]`)) return Promise.resolve();
  const el = document.createElement("link");
  el.rel = "stylesheet";
  el.href = href;
  const ready = new Promise((resolve, reject) => {
    el.onload = () => resolve();
    el.onerror = () => {
      var _a;
      if (((_a = stylesheets.get(href)) == null ? void 0 : _a.el) === el) stylesheets.delete(href);
      el.remove();
      reject(new Error(`Failed to load CSS: ${href}`));
    };
  });
  stylesheets.set(href, { el, ready, refs: 1 });
  document.head.append(el);
  return ready;
};
var releaseCss = (loc) => {
  const href = resolveCss(loc);
  const existing = stylesheets.get(href);
  if (!existing || --existing.refs > 0) return;
  existing.el.remove();
  stylesheets.delete(href);
};
var removeCss = (loc) => {
  var _a;
  const href = "href" in loc ? url(loc.href) : resolveCss(loc);
  const el = document.querySelector(`head > link[href="${href}"]`);
  if (el) el.remove();
  else (_a = document.querySelector(`head > link[data-css-key="${loc.key}"]`)) == null ? void 0 : _a.remove();
  stylesheets.delete(href);
};
var jsModule = (name, prefix = "compiled/") => {
  if (name.endsWith(".js")) name = name.slice(0, -3);
  return [`${prefix}${name}`, site.manifest.js[name], "js"].filter(Boolean).join(".");
};
var loadIife = (u, opts = {}) => {
  return script(url(u, opts));
};
async function loadEsm(name, opts = {}) {
  var _a;
  const module = await import(url(opts.npm ? jsModule(name, "npm/") : jsModule(name), opts));
  const initializer = (_a = module.initModule) != null ? _a : module.default;
  return opts.npm && !opts.init ? initializer : initializer(opts.init);
}
var loadEsmPage = async (name) => {
  const modulePromise = import(url(jsModule(name)));
  const dataScript = document.getElementById("page-init-data");
  const opts = dataScript && JSON.parse(dataScript.innerHTML);
  dataScript == null ? void 0 : dataScript.remove();
  const module = await modulePromise;
  module.initModule ? module.initModule(opts) : module.default(opts);
};
var loadI18n = async (catalog) => {
  await import(document.body.dataset.i18nCatalog);
  await import(url(`compiled/i18n/${catalog}.${window.site.manifest.i18n[catalog]}.js`));
};
function embedChessground() {
  return import(url("npm/chessground.min.js"));
}
var loadPieces = new Promise((resolve) => {
  var _a;
  if ((_a = document.getElementById("main-wrap")) == null ? void 0 : _a.classList.contains("is3d")) return resolve();
  const style = window.getComputedStyle(document.body);
  const urls = COLORS.flatMap(
    (c) => ["pawn", "knight", "bishop", "rook", "queen", "king"].map((r) => `---${c}-${r}`)
  ).map(
    (u) => style.getPropertyValue(u).slice(4, -1).replace(/\\([:/.])/g, "$1")
    // webkit escapes
  ).filter(Boolean);
  let assetsToDecode = urls.length;
  if (assetsToDecode === 0) return resolve();
  urls.forEach((url2) => {
    const img = new Image();
    img.src = url2;
    img.decode().then(() => {
      if (--assetsToDecode === 0) resolve();
    }).catch(resolve);
  });
});

export {
  url,
  loadCss,
  jsModule,
  loadEsm,
  embedChessground,
  asset_exports
};
//# sourceMappingURL=lib.RB7NZCJU.js.map
