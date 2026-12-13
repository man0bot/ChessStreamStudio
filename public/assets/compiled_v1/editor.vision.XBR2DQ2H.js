import {
  domDialog
} from "./lib.GZVDAATE.js";
import {
  Chessground
} from "./lib.LMN5H67R.js";
import "./lib.GO62SDWS.js";
import "./lib.C7DKFT42.js";
import {
  Chess,
  makeFen
} from "./lib.UPO4VT6E.js";
import {
  makeSquare
} from "./lib.PM233RJM.js";
import "./lib.4H42KJPA.js";
import {
  features
} from "./lib.LMQRBGYL.js";
import "./lib.YEBTRFZ3.js";
import "./lib.GOD5GCFK.js";
import "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import {
  memoize
} from "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../editor/src/editor.vision.ts
async function initModule(input) {
  const statusDialog = await domDialog({
    htmlText: `<p><strong class="status">Downloading ChessQueries Lite...</strong></p><div class="mini-board cg-wrap is2d standard" style="width: 240px;height:240px"></div>`,
    class: "vision-status",
    modal: false
  });
  const cg = Chessground(statusDialog.view.querySelector(".mini-board"), {
    viewOnly: true,
    coordinates: false,
    drawable: { enabled: false, visible: false }
  });
  const randomBoard = () => {
    const chess = Chess.default();
    let move = { from: 0, to: 0 };
    for (let i = 0; i < 15 + Math.floor(Math.random() * 100); i++) {
      const moves = [...chess.allDests()].flatMap(([from, dests]) => [...dests].map((to) => ({ from, to })));
      move = moves[Math.floor(Math.random() * moves.length)];
      chess.play(move);
      if (chess.isEnd()) break;
    }
    cg.set({ fen: makeFen(chess.toSetup()), lastMove: [makeSquare(move.from), makeSquare(move.to)] });
  };
  const interval = setInterval(randomBoard, 200);
  statusDialog.show();
  try {
    const [worker, image] = await Promise.all([getReader(), imageBitmap(input)]);
    return await new Promise((resolve, reject) => {
      statusDialog.view.querySelector(".status").textContent = "Processing...";
      worker.onmessage = (event) => {
        const response = event.data;
        if (response.type === "placement") resolve(response.boardFen);
        else if (response.type === "error") reject(new Error(response.message));
      };
      worker.onerror = (event) => reject(new Error(event.message));
      worker.postMessage({ type: "image", image }, [image]);
    });
  } finally {
    clearInterval(interval);
    statusDialog.close();
  }
}
function imageBitmap(input) {
  if ("file" in input) return createImageBitmap(input.file, { imageOrientation: "from-image" });
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.referrerPolicy = "no-referrer";
  img.src = input.url;
  return img.decode().then(() => createImageBitmap(img));
}
var getReader = memoize(async () => {
  const boardReaders = [
    // {
    //   model: 'lifat/vision/chessq-lite-v4-fp16.onnx',
    //   runtime: 'npm/onnxruntime-web/ort.webgpu.min.mjs',
    //   wasm: 'npm/onnxruntime-web/ort-wasm-simd-threaded.asyncify',
    //   providers: ['webgpu', 'wasm'],
    //   requires: ['wasm', 'webgpu', 'dynamicImportFromWorker'],
    // },
    {
      model: "lifat/vision/chessq-lite-v4-int8.onnx",
      runtime: "npm/onnxruntime-web/ort.wasm.min.mjs",
      wasm: "npm/onnxruntime-web/ort-wasm-simd-threaded",
      providers: ["wasm"],
      requires: ["wasm", "dynamicImportFromWorker"]
    }
  ];
  const deviceFeatures = [...features()];
  if ("gpu" in navigator && await navigator.gpu.requestAdapter()) deviceFeatures.push("webgpu");
  const reader = boardReaders.find(
    (reader2) => reader2.requires.every((requirement) => deviceFeatures.includes(requirement))
  );
  if (!reader) throw new Error("device not supported");
  return new Promise((resolve, reject) => {
    const worker = new Worker(site.asset.url(site.asset.jsModule("editor.vision.worker")), {
      type: "module"
    });
    worker.onmessage = (event) => {
      const response = event.data;
      if (response.type === "ready") resolve(worker);
      else if (response.type === "error") reject(new Error(response.message));
    };
    worker.onerror = (event) => reject(new Error(event.message));
    worker.postMessage({
      type: "load",
      runtimeUrl: site.asset.url(reader.runtime),
      modelUrl: site.asset.url(reader.model),
      wasmUrl: site.asset.url(`${reader.wasm}.wasm`),
      wasmModuleUrl: site.asset.url(`${reader.wasm}.mjs`),
      executionProviders: reader.providers,
      threads: Math.min(4, navigator.hardwareConcurrency || 1)
    });
  });
});
export {
  initModule
};
//# sourceMappingURL=editor.vision.XBR2DQ2H.js.map
