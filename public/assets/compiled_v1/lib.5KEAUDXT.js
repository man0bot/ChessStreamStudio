import {
  memoize
} from "./lib.6LS3Y7DQ.js";

// ../lib/src/licon.ts
var licon = {
  CautionTriangle: "\uE000",
  // e000
  Link: "\uE001",
  // e001
  Rabbit: "\uE002",
  // e002
  ShareIos: "\uE003",
  // e003
  ShareAndroid: "\uE004",
  // e004
  Gear: "\uE005",
  // e005
  DieSix: "\uE006",
  // e006
  FlagKingHill: "\uE007",
  // e007
  FlameBlitz: "\uE008",
  // e008
  Feather: "\uE009",
  // e009
  Turtle: "\uE00A",
  // e00a
  FlagChessboard: "\uE00B",
  // e00b
  ArcheryTarget: "\uE00C",
  // e00c
  ThreeCheckStack: "\uE00D",
  // e00d
  UploadCloud: "\uE00E",
  // e00e
  ExternalArrow: "\uE00F",
  // e00f
  AnalogTv: "\uE010",
  // e010
  RssFeed: "\uE011",
  // e011
  StudyBoard: "\uE012",
  // e012
  Shield: "\uE013",
  // e013
  InkQuill: "\uE014",
  // e014
  Target: "\uE015",
  // e015
  Crown: "\uE016",
  // e016
  LineGraph: "\uE017",
  // e017
  GraduateCap: "\uE018",
  // e018
  PaperAirplane: "\uE019",
  // e019
  ZoomIn: "\uE01A",
  // e01a
  Expand: "\uE01B",
  // e01b
  Atom: "\uE01C",
  // e01c
  List: "\uE01D",
  // e01d
  Antichess: "\uE01E",
  // e01e
  Microscope: "\uE01F",
  // e01f
  ChasingArrows: "\uE020",
  // e020
  CrownElite: "\uE021",
  // e021
  Funnel: "\uE022",
  // e022
  Checkmark: "\uE023",
  // e023
  InternalArrow: "\uE024",
  // e024
  PlayTriangle: "\uE025",
  // e025
  GreaterThan: "\uE026",
  // e026
  LessThan: "\uE027",
  // e027
  DiscBig: "\uE028",
  // e028
  DiscBigOutline: "\uE029",
  // e029
  X: "\uE02A",
  // e02a
  ArrowDownRight: "\uE02B",
  // e02b
  ArrowUpRight: "\uE02C",
  // e02c
  PlusButton: "\uE02D",
  // e02d
  MinusButton: "\uE02E",
  // e02e
  Fire: "\uE02F",
  // e02f
  DownTriangle: "\uE030",
  // e030
  UpTriangle: "\uE031",
  // e031
  Bullet: "\uE032",
  // e032
  Swords: "\uE033",
  // e033
  JumpLast: "\uE034",
  // e034
  JumpFirst: "\uE035",
  // e035
  JumpNext: "\uE036",
  // e036
  JumpPrev: "\uE037",
  // e037
  Pause: "\uE038",
  // e038
  Hamburger: "\uE039",
  // e039
  Globe: "\uE03A",
  // e03a
  Book: "\uE03B",
  // e03b
  BarGraph: "\uE03C",
  // e03c
  Keypad: "\uE03D",
  // e03d
  Berserk: "\uE03E",
  // e03e
  Padlock: "\uE03F",
  // e03f
  FlagOutline: "\uE040",
  // e040
  BubbleSpeech: "\uE041",
  // e041
  BubbleConvo: "\uE042",
  // e042
  Envelope: "\uE043",
  // e043
  Group: "\uE044",
  // e044
  Trophy: "\uE045",
  // e045
  ThumbsUp: "\uE046",
  // e046
  Back: "\uE047",
  // e047
  CautionCircle: "\uE048",
  // e048
  NotAllowed: "\uE049",
  // e049
  RandomColor: "\uE04A",
  // e04a
  Pencil: "\uE04B",
  // e04b
  Cogs: "\uE04C",
  // e04c
  Tag: "\uE04D",
  // e04d
  Clock: "\uE04E",
  // e04e
  Trash: "\uE04F",
  // e04f
  User: "\uE050",
  // e050
  StarOutline: "\uE051",
  // e051
  Star: "\uE052",
  // e052
  MoreTriangle: "\uE053",
  // e053
  Eye: "\uE054",
  // e054
  Power: "\uE055",
  // e055
  Download: "\uE056",
  // e056
  Search: "\uE057",
  // e057
  Forward: "\uE058",
  // e058
  UltraBullet: "\uE059",
  // e059
  Storm: "\uE05A",
  // e05a
  Tools: "\uE05B",
  // e05b
  Bullseye: "\uE05C",
  // e05c
  Agent: "\uE05D",
  // e05d
  Mic: "\uE05E",
  // e05e
  BarChart: "\uE05F",
  // e05f
  InfoCircle: "\uE060",
  // e060
  ScreenDesktop: "\uE061",
  // e061
  PhoneMobile: "\uE062",
  // e062
  Multiboard: "\uE063",
  // e063
  HeartOutline: "\uE064",
  // e064
  FlagRacingKings: "\uE065",
  // e065
  Crazyhouse: "\uE066",
  // e066
  Tshirt: "\uE067",
  // e067
  Heart: "\uE068",
  // e068
  RadioTower: "\uE069",
  // e069
  BellOutline: "\uE06A",
  // e06a
  Disc: "\uE06B",
  // e06b
  Wings: "\uE06C",
  // e06c
  DiscOutline: "\uE06D",
  // e06d
  Language: "\uE06E",
  // e06e
  ArrowThruApple: "\uE06F",
  // e06f
  Clipboard: "\uE070",
  // e070
  Move: "\uE071",
  // e071
  Ibeam: "\uE072",
  // e072
  Cancel: "\uE073",
  // e073
  Voice: "\uE074",
  // e074
  OneHalf: "\uE076",
  // e076
  Mute: "\uE077",
  // e077
  Reload: "\uE078",
  // e078
  AccountCircle: "\uE079",
  // e079
  Logo: "\uE07A",
  // e07a
  Switch: "\uE07B",
  // e07b
  Cpu: "\uE07E",
  // e07e
  Prune: "\uE07F",
  // e07f
  Friends: "\uE080"
  // e080
};

// ../lib/src/device.ts
var prefersLightThemeQuery = () => window.matchMedia("(prefers-color-scheme: light)");
var currentTheme = () => {
  const dataTheme = document.body.dataset.theme;
  if (dataTheme === "system") return prefersLightThemeQuery().matches ? "light" : "dark";
  return dataTheme.includes("light") ? "light" : "dark";
};
var colCache;
window.addEventListener("resize", () => colCache = void 0);
var lowerAgent = navigator.userAgent.toLowerCase();
var isTouchDevice = () => !hasMouse();
var isAndroid = memoize(() => lowerAgent.includes("android"));
var isIos = memoize(() => /iphone|ipod/.test(lowerAgent) || isIPad());
var isIPad = () => (navigator == null ? void 0 : navigator.maxTouchPoints) > 2 && /ipad|macintosh/.test(lowerAgent);
var isChrome = (constraint) => {
  var _a;
  return isVersionCompatible((_a = lowerAgent.match(/chrome\/(.*)/)) == null ? void 0 : _a[1], constraint);
};
var isFirefox = (constraint) => {
  var _a;
  return isVersionCompatible((_a = lowerAgent.match(/firefox\/(.*)/)) == null ? void 0 : _a[1], constraint);
};
var isSafari = (constraint) => lowerAgent.includes("version/") && isWebkit(constraint);
var isWebkit = (constraint) => isVersionCompatible(webkitVersion(), constraint);
var isApple = memoize(() => /macintosh|iphone|ipad|ipod/.test(lowerAgent));
var isMac = memoize(
  () => lowerAgent.includes("macintosh") && !("ontouchstart" in window)
);
var webkitVersion = memoize(
  () => {
    var _a, _b;
    return lowerAgent.includes("safari") && !lowerAgent.includes("chrome") && !lowerAgent.includes("android") && (((_a = lowerAgent.match(/version\/(.*)/)) == null ? void 0 : _a[1]) || lowerAgent.includes("crios/") && ((_b = lowerAgent.match(/ os ((?:\d+[._]?){1,3})/i)) == null ? void 0 : _b[1])) || false;
  }
);
var features = memoize(() => {
  const features2 = [];
  if (typeof BigInt === "function") features2.push("bigint");
  if (typeof WebAssembly === "object" && typeof WebAssembly.validate === "function" && WebAssembly.validate(Uint8Array.from([0, 97, 115, 109, 1, 0, 0, 0]))) {
    features2.push("wasm");
    const sourceWithSimd = Uint8Array.from([
      0,
      97,
      115,
      109,
      1,
      0,
      0,
      0,
      1,
      12,
      2,
      96,
      2,
      123,
      123,
      1,
      123,
      96,
      1,
      123,
      1,
      123,
      3,
      3,
      2,
      0,
      1,
      7,
      9,
      2,
      1,
      97,
      0,
      0,
      1,
      98,
      0,
      1,
      10,
      19,
      2,
      9,
      0,
      32,
      0,
      32,
      1,
      253,
      186,
      1,
      11,
      7,
      0,
      32,
      0,
      253,
      253,
      1,
      11
    ]);
    if (WebAssembly.validate(sourceWithSimd)) features2.push("simd");
    const sourceWithRelaxedSimd = Uint8Array.from([
      0,
      97,
      115,
      109,
      1,
      0,
      0,
      0,
      1,
      8,
      1,
      96,
      3,
      123,
      123,
      123,
      1,
      123,
      3,
      2,
      1,
      0,
      7,
      5,
      1,
      1,
      99,
      0,
      0,
      10,
      13,
      1,
      11,
      0,
      32,
      0,
      32,
      1,
      32,
      2,
      253,
      147,
      2,
      11
    ]);
    if (WebAssembly.validate(sourceWithRelaxedSimd)) features2.push("relaxedSimd");
    if (sharedMemoryTest()) features2.push("sharedMem");
  }
  try {
    new Worker(
      URL.createObjectURL(
        new Blob(["import('data:text/javascript,export default {}')"], { type: "application/javascript" })
      )
    ).terminate();
    features2.push("dynamicImportFromWorker");
  } catch (e) {
  }
  return Object.freeze(features2);
});
var hasMouse = memoize(() => window.matchMedia("(hover: hover) and (pointer: fine)").matches);
var reducedMotion = memoize(
  () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
);
function sharedMemoryTest() {
  if (lowerAgent.includes("version/26.2")) return false;
  if (typeof Atomics !== "object" || typeof SharedArrayBuffer !== "function") return false;
  let mem;
  try {
    mem = new WebAssembly.Memory({ shared: true, initial: 1, maximum: 2 });
    if (!(mem.buffer instanceof SharedArrayBuffer)) return false;
    window.postMessage(mem.buffer, "*");
    return true;
  } catch (e) {
    return false;
  }
}
function isVersionCompatible(version, vc) {
  if (!version) return false;
  if (!vc) return true;
  const v = split(version);
  if (vc.atLeast && isGreaterThan(split(vc.atLeast), v)) return false;
  return !vc.below || isGreaterThan(split(vc.below), v);
  function split(v2) {
    return v2.split(/[._]/).map((x) => parseInt(x) || 0).concat([0, 0, 0, 0]);
  }
  function isGreaterThan(left, right) {
    for (let i = 0; i < 4; i++) if (left[i] !== right[i]) return left[i] > right[i];
    return false;
  }
}

export {
  licon,
  prefersLightThemeQuery,
  currentTheme,
  isTouchDevice,
  isIos,
  isChrome,
  isFirefox,
  isSafari,
  isWebkit
};
//# sourceMappingURL=lib.5KEAUDXT.js.map
