// ../editor/src/editor.vision.worker.ts
var runtime;
var session;
var RESOLUTION = 644;
var CHANNEL_SIZE = RESOLUTION * RESOLUTION;
var CLASS_SYMBOLS = ".PNBRQKpnbrqk";
var MEAN = [0.485, 0.456, 0.406];
var STD = [0.229, 0.224, 0.225];
var worker = globalThis;
worker.onmessage = (event) => handleMessage(event.data).catch(
  (error) => worker.postMessage({
    type: "error",
    message: error instanceof Error ? error.message : String(error)
  })
);
async function handleMessage(request) {
  if (request.type === "load") {
    runtime = await import(request.runtimeUrl);
    const threads = worker.crossOriginIsolated && typeof SharedArrayBuffer === "function" ? request.threads : 1;
    runtime.env.wasm.numThreads = Math.max(1, threads);
    runtime.env.wasm.proxy = false;
    runtime.env.wasm.wasmPaths = { wasm: request.wasmUrl, mjs: request.wasmModuleUrl };
    session = await runtime.InferenceSession.create(request.modelUrl, {
      executionProviders: request.executionProviders,
      graphOptimizationLevel: "all"
    });
    worker.postMessage({ type: "ready" });
    return;
  }
  if (!runtime || !session) throw new Error("Vision model is not loaded");
  let tensor;
  try {
    tensor = makeTensor(runtime, request.image);
  } finally {
    request.image.close();
  }
  const output = await session.run({ image: tensor });
  const logits = output.logits;
  if (!logits || logits.dims.join(",") !== "1,64,13") {
    throw new Error("unexpected output");
  }
  worker.postMessage({ type: "placement", boardFen: boardFen(logits.data) });
}
function makeTensor(runtime2, image) {
  const canvas = new OffscreenCanvas(RESOLUTION, RESOLUTION);
  const context = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
  if (!context) throw new Error("canvas unavailable");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, RESOLUTION, RESOLUTION);
  const pixels = context.getImageData(0, 0, RESOLUTION, RESOLUTION).data;
  const input = new Float32Array(3 * CHANNEL_SIZE);
  for (let pixel = 0, rgba = 0; pixel < CHANNEL_SIZE; pixel++, rgba += 4) {
    for (let ch = 0; ch < 3; ch++) {
      input[ch * CHANNEL_SIZE + pixel] = (pixels[rgba + ch] / 255 - MEAN[ch]) / STD[ch];
    }
  }
  return new runtime2.Tensor("float32", input, [1, 3, RESOLUTION, RESOLUTION]);
}
function boardFen(logits) {
  const labels = new Uint8Array(64);
  for (let square = 0; square < 64; square++) {
    const offset = square * 13;
    let best = 0;
    for (let piece = 1; piece < 13; piece++) {
      if (logits[offset + piece] > logits[offset + best]) best = piece;
    }
    labels[square] = best;
  }
  const ranks = [];
  for (let rank = 0; rank < 8; rank++) {
    let encoded = "";
    let empty = 0;
    for (const label of labels.slice(rank * 8, rank * 8 + 8)) {
      if (label === 0) empty++;
      else {
        if (empty) encoded += empty;
        empty = 0;
        encoded += CLASS_SYMBOLS[label];
      }
    }
    ranks.push(encoded + (empty || ""));
  }
  return ranks.join("/");
}
//# sourceMappingURL=editor.vision.worker.6T332KUL.js.map
