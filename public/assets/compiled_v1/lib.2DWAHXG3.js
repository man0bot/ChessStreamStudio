import {
  throttle
} from "./lib.NU3PEJZE.js";

// ../lib/src/nvui/sound.ts
var throttledSound = (name) => throttle(100, () => site.sound.play(name));
var selectSound = throttledSound("select");
var borderSound = throttledSound("outOfBound");
var errorSound = throttledSound("error");

export {
  selectSound,
  borderSound,
  errorSound
};
//# sourceMappingURL=lib.2DWAHXG3.js.map
