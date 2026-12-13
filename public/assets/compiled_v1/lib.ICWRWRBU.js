import {
  keyFromAttrs,
  renderKey,
  transPieceStr
} from "./lib.CWGAJUCR.js";
import {
  key2pos,
  pos2key
} from "./lib.GO62SDWS.js";

// ../lib/src/nvui/directionScan.ts
var directions = ["top", "topRight", "right", "bottomRight", "bottom", "bottomLeft", "left", "topLeft"];
function getKeysOnRay(originKey, direction, pov) {
  const originPos = key2pos(originKey);
  const [fileIndex, rankIndex] = originPos;
  const asWhite = pov === "white";
  const result = [];
  for (let d = 1; d < 8; d++) {
    let pos = [-1, -1];
    switch (direction) {
      case "top":
        pos = asWhite ? [fileIndex, rankIndex + d] : [fileIndex, rankIndex - d];
        break;
      case "topRight":
        pos = asWhite ? [fileIndex + d, rankIndex + d] : [fileIndex - d, rankIndex - d];
        break;
      case "right":
        pos = asWhite ? [fileIndex + d, rankIndex] : [fileIndex - d, rankIndex];
        break;
      case "bottomRight":
        pos = asWhite ? [fileIndex + d, rankIndex - d] : [fileIndex - d, rankIndex + d];
        break;
      case "bottom":
        pos = asWhite ? [fileIndex, rankIndex - d] : [fileIndex, rankIndex + d];
        break;
      case "bottomLeft":
        pos = asWhite ? [fileIndex - d, rankIndex - d] : [fileIndex + d, rankIndex + d];
        break;
      case "left":
        pos = asWhite ? [fileIndex - d, rankIndex] : [fileIndex + d, rankIndex];
        break;
      case "topLeft":
        pos = asWhite ? [fileIndex - d, rankIndex + d] : [fileIndex + d, rankIndex - d];
        break;
    }
    const key = pos2key(pos);
    if (key) result.push(key);
    else break;
  }
  return result;
}
function scanDirectionsHandler(pov, pieces, style) {
  return (ev) => {
    const target = ev.target;
    const originKey = keyFromAttrs(target);
    if (!originKey) return;
    const currentDirection = target.getAttribute("ray");
    let nextRay = [];
    let nextDirectionIndex = 0;
    if (currentDirection === null) {
      nextDirectionIndex = ev.altKey ? 0 : 1;
    } else {
      nextDirectionIndex = directions.indexOf(currentDirection);
      if (ev.altKey && nextDirectionIndex % 2 === 0 || !ev.altKey && nextDirectionIndex % 2 === 1)
        nextDirectionIndex = (nextDirectionIndex + (ev.shiftKey ? 6 : 2)) % 8;
      else nextDirectionIndex = (nextDirectionIndex + (ev.shiftKey ? 7 : 1)) % 8;
    }
    for (let i = 0; i < 4; i++) {
      const rayKeys = getKeysOnRay(originKey, directions[nextDirectionIndex], pov);
      if (rayKeys.length === 0) {
        nextDirectionIndex = (nextDirectionIndex + (ev.shiftKey ? 6 : 2)) % 8;
      } else {
        nextRay = rayKeys;
        target.setAttribute("ray", directions[nextDirectionIndex]);
        break;
      }
    }
    const $boardLive = $(".boardstatus");
    const renderedPieces = nextRay.flatMap((key) => {
      const piece = pieces.get(key);
      return piece ? [`${renderKey(key, style)} ${transPieceStr(piece.role, piece.color, i18n)}`] : [];
    });
    $boardLive.text(
      `${renderKey(originKey, style)}: ${directions[nextDirectionIndex]}: ${renderedPieces.length > 0 ? renderedPieces.join(" , ") : i18n.site.none}`
    );
  };
}

export {
  scanDirectionsHandler
};
//# sourceMappingURL=lib.ICWRWRBU.js.map
