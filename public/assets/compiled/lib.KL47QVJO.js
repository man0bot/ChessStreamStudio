// ../lib/src/game/router.ts
function game(data, color, embed) {
  const id = typeof data === "string" ? data : data.game.id;
  return (embed ? "/embed/" : "/game/") + id + (color ? "/" + color : "");
}

export {
  game
};
//# sourceMappingURL=lib.KL47QVJO.js.map
