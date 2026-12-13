import {
  licon
} from "./lib.GOD5GCFK.js";
import {
  bind,
  dataIcon,
  hl
} from "./lib.24ZFMY6U.js";

// ../lib/src/view/blindfold.ts
function renderBlindfoldToggle(toggle) {
  return toggle() ? hl("div#blindfoldzone", [
    hl(
      "a#blindfoldtog.text",
      {
        attrs: dataIcon(licon.CautionCircle),
        hook: bind("click", () => toggle(false))
      },
      i18n.preferences.blindfold
    )
  ]) : void 0;
}

export {
  renderBlindfoldToggle
};
//# sourceMappingURL=lib.2MHEHT3Q.js.map
