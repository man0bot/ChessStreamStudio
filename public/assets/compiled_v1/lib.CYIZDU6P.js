// ../lib/src/game/perf.ts
var variants = [
  "standard",
  "chess960",
  "fromPosition",
  "kingOfTheHill",
  "threeCheck",
  "antichess",
  "atomic",
  "horde",
  "racingKings",
  "crazyhouse"
];
var perfIsVariant = (perf) => variants.includes(perf);
var perfName = (perf) => perfIsVariant(perf) ? i18n.variant[perf] : i18n.site[perf];

export {
  variants,
  perfIsVariant,
  perfName
};
//# sourceMappingURL=lib.CYIZDU6P.js.map
