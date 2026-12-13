// ../lib/src/algo.ts
var randomToken = () => {
  try {
    const data = globalThis.crypto.getRandomValues(new Uint8Array(9));
    return btoa(String.fromCharCode(...data)).replace(/[/+]/g, "_");
  } catch (e) {
    return Math.random().toString(36).slice(2, 12);
  }
};
function clamp(value, bounds) {
  const [min, max] = [validNumber(bounds.min), validNumber(bounds.max)];
  if (validNumber(value) === false) return min !== false ? min : max !== false ? max : NaN;
  if (max !== false) value = Math.min(value, max);
  if (min !== false) value = Math.max(value, min);
  return value;
}
var validNumber = (n) => Number(n) === n && n;
function deepFreeze(obj) {
  if (obj !== null && typeof obj === "object")
    Object.values(obj).filter((v) => v !== null && typeof v === "object").forEach((o) => deepFreeze(o));
  return Object.freeze(obj);
}
function isEquivalent(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (Array.isArray(a))
    return Array.isArray(b) && a.length === b.length && a.every((x, i) => isEquivalent(x, b[i]));
  if (typeof a !== "object" || a === null || b === null) return false;
  const [aKeys, bKeys] = [Object.keys(a), Object.keys(b)];
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every((key) => bKeys.includes(key) && isEquivalent(a[key], b[key]));
}

export {
  randomToken,
  clamp,
  deepFreeze,
  isEquivalent
};
//# sourceMappingURL=lib.CPH2EJ6I.js.map
