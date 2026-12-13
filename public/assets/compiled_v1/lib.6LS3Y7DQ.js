import {
  h
} from "./lib.Z3JHBA64.js";

// ../lib/src/async.ts
function throttlePromiseWithResult(wrapped) {
  let current;
  let pending;
  return function(...args) {
    const self = this;
    const runCurrent = () => {
      current = wrapped.apply(self, args).finally(() => {
        current = void 0;
        if (pending) {
          pending.run();
          pending = void 0;
        }
      });
      return current;
    };
    if (!current) return runCurrent();
    pending == null ? void 0 : pending.reject();
    return new Promise((resolve, reject) => {
      pending = {
        run: () => runCurrent().then(
          (res) => {
            resolve(res);
            return res;
          },
          (err) => {
            reject(err);
            throw err;
          }
        ),
        reject: () => reject(new Error("Throttled"))
      };
    });
  };
}
function throttlePromise(wrapped) {
  const throttler = throttlePromiseWithResult(wrapped);
  return async function(...args) {
    return throttler.apply(this, args).catch(() => {
    });
  };
}
function finallyDelay(delay, wrapped) {
  return function(...args) {
    const self = this;
    return new Promise((resolve) => {
      wrapped.apply(self, args).finally(() => setTimeout(resolve, delay.apply(self, args)));
    });
  };
}
function throttlePromiseDelay(delay, wrapped) {
  return throttlePromise(finallyDelay(delay, wrapped));
}
function throttle(delay, wrapped) {
  return throttlePromise(function(...args) {
    wrapped.apply(this, args);
    return new Promise((resolve) => setTimeout(resolve, delay));
  });
}
async function promiseTimeout(asyncPromise, timeLimit) {
  let timeoutHandle;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutHandle = setTimeout(() => reject(new Error("Async call timeout limit reached")), timeLimit);
  });
  const result = await Promise.race([asyncPromise, timeoutPromise]);
  if (timeoutHandle) clearTimeout(timeoutHandle);
  return result;
}
function debounce(f, wait, immediate = false) {
  let timeout;
  let lastBounce = 0;
  return function(...args) {
    const self = this;
    if (timeout) clearTimeout(timeout);
    timeout = void 0;
    const elapsed = performance.now() - lastBounce;
    lastBounce = performance.now();
    if (immediate && elapsed > wait) f.apply(self, args);
    else
      timeout = setTimeout(() => {
        timeout = void 0;
        f.apply(self, args);
      }, wait);
  };
}

// ../lib/src/view/snabbdom.ts
function onInsert(f) {
  return {
    insert: (vnode) => f(vnode.elm)
  };
}
function bind(eventName, f, redraw, passive = true) {
  return onInsert(
    (el) => el.addEventListener(
      eventName,
      (e) => {
        const res = f(e);
        if (res === false && !passive) e.preventDefault();
        redraw == null ? void 0 : redraw();
        return res;
      },
      { passive }
    )
  );
}
var dataIcon = (icon) => ({
  "data-icon": icon
});
var kidFilter = (x) => x && x !== true || x === "" || x === 0;
var filterKids = (children) => {
  const flatKids = [];
  flattenKids(children, flatKids);
  return flatKids.filter(kidFilter);
};
function hl(sel, dataOrKids, kids) {
  if (kids) return h(sel, dataOrKids, filterKids(kids));
  if (!kidFilter(dataOrKids)) return h(sel);
  if (Array.isArray(dataOrKids) || typeof dataOrKids === "object" && "sel" in dataOrKids)
    return h(sel, filterKids(dataOrKids));
  else return h(sel, dataOrKids);
}
var flattenKids = (maybeArray, out) => {
  if (Array.isArray(maybeArray)) for (const el of maybeArray) flattenKids(el, out);
  else out.push(maybeArray);
};

// ../lib/src/view/userLink.ts
var profileUrl = (name) => `/@/${name}`;
var userLine = (u) => u.line !== false ? h("icon.line", {
  class: {
    patron: !!u.patronColor,
    moderator: !!u.moderator,
    ...u.patronColor ? { [`paco${u.patronColor}`]: true } : {}
  },
  attrs: u.patronColor ? { title: "Lichess Patron" } : {}
}) : void 0;

// ../lib/src/common.ts
var defined = (value) => value !== void 0;
var notNull = (value) => value !== null && value !== void 0;
var prop = (initialValue) => {
  let value = initialValue;
  return (v) => {
    if (defined(v)) value = v;
    return value;
  };
};
var propWithEffect = (initialValue, effect) => {
  let value = initialValue;
  return (v) => {
    if (defined(v)) {
      value = v;
      effect(v);
    }
    return value;
  };
};
var toggle = (initialValue, effect = () => {
}) => {
  const prop2 = propWithEffect(initialValue, effect);
  prop2.toggle = () => prop2(!prop2());
  return prop2;
};
var memoize = (compute) => {
  let computed;
  return () => {
    if (computed === void 0) computed = compute();
    return computed;
  };
};
var scrollToInnerSelector = (el, selector, horiz = false, behavior = "instant") => scrollTo(el, el.querySelector(selector), horiz, behavior);
var scrollTo = (el, target, horiz = false, behavior = "instant") => {
  if (!target) return;
  el.scrollTo(
    horiz ? { behavior, left: target.offsetLeft - el.offsetWidth / 2 + target.offsetWidth / 2 } : { behavior, top: target.offsetTop - el.offsetHeight / 2 + target.offsetHeight / 2 }
  );
};
var hyphenToCamel = (str) => str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
var requestIdleCallbackSafe = (f, timeout) => {
  if (window.requestIdleCallback) window.requestIdleCallback(f, timeout ? { timeout } : void 0);
  else requestAnimationFrame(f);
};
function escapeHtml(str) {
  return /[&<>"']/.test(str) ? str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "&#39;").replace(/"/g, "&quot;") : str;
}
function frag(html) {
  const fragment = document.createRange().createContextualFragment(html);
  return fragment.childElementCount === 1 ? fragment.firstElementChild : fragment;
}
function scopedQuery(scope) {
  return (sel) => scope.querySelector(sel);
}
var myUserId = () => document.body.dataset.user;
var myUsername = () => document.body.dataset.username;
function blurIfPrimaryClick(e) {
  if (!(e instanceof MouseEvent)) return;
  const target = document.activeElement;
  if (target instanceof HTMLElement && e.button === 0 && (e.clientX || e.clientY))
    requestAnimationFrame(() => target.blur());
}
function blurIfEscape(e) {
  if (e.target instanceof HTMLElement && e.key === "Escape") {
    e.stopPropagation();
    e.target.blur();
  }
}

// ../lib/src/storage.ts
var storage = builder(window.localStorage);
var tempStorage = builder(window.sessionStorage);
function once(key, every) {
  var _a, _b, _c;
  const now = Date.now();
  const last = Number(storage.get(key)) || 0;
  const seconds = ((_a = every == null ? void 0 : every.seconds) != null ? _a : 0) + ((_b = every == null ? void 0 : every.hours) != null ? _b : 0) * 3600 + ((_c = every == null ? void 0 : every.days) != null ? _c : 0) * 24 * 3600;
  if (last && (!every || now - last < seconds * 1e3)) return false;
  storage.set(key, now.toString());
  return true;
}
function builder(storage2) {
  const api = {
    get: (k) => storage2.getItem(k),
    set: (k, v) => storage2.setItem(k, v),
    fire: (k, v) => storage2.setItem(
      k,
      JSON.stringify({
        sri: site.sri,
        nonce: Math.random(),
        // ensure item changes
        value: v
      })
    ),
    remove: (k) => storage2.removeItem(k),
    make: (k, ttl) => {
      const bdKey = ttl && `${k}--bd`;
      const remove = () => {
        api.remove(k);
        if (bdKey) api.remove(bdKey);
      };
      return {
        get: () => {
          if (!bdKey) return api.get(k);
          const birthday = Number(api.get(bdKey));
          if (!birthday) api.set(bdKey, String(Date.now()));
          else if (Date.now() - birthday > ttl) remove();
          return api.get(k);
        },
        set: (v) => {
          api.set(k, v);
          if (bdKey) api.set(bdKey, String(Date.now()));
        },
        fire: (v) => api.fire(k, v),
        remove,
        listen: (f) => window.addEventListener("storage", (e) => {
          if (e.key !== k || e.storageArea !== storage2 || e.newValue === null) return;
          let parsed;
          try {
            parsed = JSON.parse(e.newValue);
          } catch (_) {
            return;
          }
          if ((parsed == null ? void 0 : parsed.sri) && parsed.sri !== site.sri) f(parsed);
        })
      };
    },
    boolean: (k) => ({
      get: () => api.get(k) === "1",
      getOrDefault: (defaultValue) => {
        const stored = api.get(k);
        return stored === null ? defaultValue : stored === "1";
      },
      set: (v) => api.set(k, v ? "1" : "0"),
      toggle: () => api.set(k, api.get(k) === "1" ? "0" : "1")
    })
  };
  return api;
}

// ../lib/src/objectStorage.ts
async function objectStorage(dbInfo) {
  const db = await dbConnect(dbInfo);
  let hashDb;
  return {
    list: () => promise(() => objectStore("readonly").getAllKeys()),
    has: (key) => promise(() => objectStore("readonly").getKey(key)).then(Boolean).catch(() => false),
    get: (key) => promise(() => objectStore("readonly").get(key)),
    getOpt: (key) => promise(() => objectStore("readonly").get(key)).catch(() => void 0),
    getMany: (keys) => promise(() => objectStore("readonly").getAll(keys)),
    put: (key, value) => promise(() => objectStore("readwrite").put(value, key)),
    count: (key) => promise(() => objectStore("readonly").count(key)),
    remove: (key) => promise(() => objectStore("readwrite").delete(key)),
    clear: () => promise(() => objectStore("readwrite").clear()),
    txn: (mode) => db.transaction(dbInfo.store, mode),
    cursor,
    readCursor: async (opts, it) => {
      for await (const c of cursor("readonly", opts)) await it(c.value);
    },
    writeCursor: async (opts, it) => {
      for await (const c of cursor("readwrite", opts)) {
        await it({
          value: c.value,
          update: (v) => promise(() => c.update(v)),
          delete: () => promise(() => c.delete())
        });
      }
    },
    deleteDb: () => {
      var _a;
      return "deleteDatabase" in window.indexedDB && window.indexedDB.deleteDatabase((_a = dbInfo.db) != null ? _a : dbInfo.store);
    },
    getVerified: async (key) => {
      const hashKey = await makeHashKey(key);
      const [value, expectedHash] = await Promise.all([
        promise(() => objectStore("readonly").get(key)),
        hashStore().then((store) => store.get(hashKey))
      ]);
      if (value === void 0 || expectedHash === void 0) return void 0;
      return await makeHash(value).catch(() => void 0) === expectedHash ? value : void 0;
    },
    putVerified: async (key, value) => {
      const [hash, hashKey, hashes] = await Promise.all([makeHash(value), makeHashKey(key), hashStore()]);
      await Promise.all([promise(() => objectStore("readwrite").put(value, key)), hashes.put(hashKey, hash)]);
      return key;
    },
    removeVerified: async (key) => {
      const hashKey = await makeHashKey(key);
      await Promise.allSettled([
        promise(() => objectStore("readwrite").delete(key)),
        hashStore().then((store) => store.remove(hashKey))
      ]).catch(() => {
      });
    }
  };
  function objectStore(mode, info = dbInfo) {
    return db.transaction(info.store, mode).objectStore(info.store);
  }
  async function hashStore() {
    hashDb != null ? hashDb : hashDb = await objectStorage({ store: "last-drink" });
    return hashDb;
  }
  function makeHashKey(key) {
    var _a;
    return makeHash([(_a = dbInfo.db) != null ? _a : dbInfo.store, dbInfo.store, key]);
  }
  function promise(f) {
    return new Promise((resolve, reject) => {
      const res = f();
      res.onsuccess = (e) => resolve(e.target.result);
      res.onerror = (e) => reject(e.target.result);
    });
  }
  function cursor(mode, { index, query, dir } = {}) {
    const store = objectStore(mode);
    const req = index ? store.index(index).openCursor(query, dir) : store.openCursor(query, dir);
    return (async function* () {
      while (true) {
        const cursor2 = await promise(() => req);
        if (!cursor2) break;
        yield cursor2;
        cursor2.continue();
      }
    })();
  }
}
function deleteObjectStorage(info) {
  var _a;
  return "indexedDB" in window && "deleteDatabase" in window.indexedDB ? window.indexedDB.deleteDatabase((_a = info.db) != null ? _a : info.store) : void 0;
}
async function dbConnect(info) {
  var _a;
  const dbName = (_a = info.db) != null ? _a : info.store;
  return new Promise((resolve, reject) => {
    var _a2;
    if (!("indexedDB" in window) || !("open" in window.indexedDB)) reject(new Error("no indexedDB"));
    const result = window.indexedDB.open(dbName, (_a2 = info == null ? void 0 : info.version) != null ? _a2 : 1);
    result.onsuccess = (e) => resolve(e.target.result);
    result.onerror = (e) => {
      var _a3;
      return reject((_a3 = e.target.error) != null ? _a3 : "IndexedDB Unavailable");
    };
    result.onupgradeneeded = (e) => {
      var _a3, _b;
      const db = e.target.result;
      const txn = e.target.transaction;
      const store = db.objectStoreNames.contains(info.store) ? txn.objectStore(info.store) : db.createObjectStore(info.store);
      const existing = new Set(store.indexNames);
      (_a3 = info.indices) == null ? void 0 : _a3.forEach(({ name, keyPath, options }) => {
        if (!existing.has(name)) store.createIndex(name, keyPath, options);
        else {
          const idx = store.index(name);
          if (idx.keyPath !== keyPath || idx.unique !== !!(options == null ? void 0 : options.unique) || idx.multiEntry !== !!(options == null ? void 0 : options.multiEntry)) {
            store.deleteIndex(name);
            store.createIndex(name, keyPath, options);
          }
        }
        existing.delete(name);
      });
      existing.forEach((indexName) => store.deleteIndex(indexName));
      (_b = info.upgrade) == null ? void 0 : _b.call(info, e, store);
    };
  });
}
async function makeHash(value) {
  const json = JSON.stringify(value);
  if (json === void 0) throw new TypeError("Verified values must be JSON-compatible");
  const bytes = new TextEncoder().encode(json);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export {
  throttlePromiseDelay,
  throttle,
  promiseTimeout,
  debounce,
  objectStorage,
  deleteObjectStorage,
  onInsert,
  bind,
  dataIcon,
  hl,
  profileUrl,
  userLine,
  defined,
  notNull,
  prop,
  toggle,
  memoize,
  scrollToInnerSelector,
  hyphenToCamel,
  requestIdleCallbackSafe,
  escapeHtml,
  frag,
  scopedQuery,
  myUserId,
  myUsername,
  blurIfPrimaryClick,
  blurIfEscape,
  storage,
  tempStorage,
  once
};
//# sourceMappingURL=lib.6LS3Y7DQ.js.map
