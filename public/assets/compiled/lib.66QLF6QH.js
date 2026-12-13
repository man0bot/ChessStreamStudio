import {
  json,
  url
} from "./lib.EIIKAAPN.js";
import {
  memoize,
  profileUrl
} from "./lib.6LS3Y7DQ.js";
import {
  __commonJS,
  __toESM
} from "./lib.S6S5F2WR.js";

// ../../node_modules/.pnpm/debounce-promise@3.1.2/node_modules/debounce-promise/dist/index.js
var require_dist = __commonJS({
  "../../node_modules/.pnpm/debounce-promise@3.1.2/node_modules/debounce-promise/dist/index.js"(exports, module) {
    "use strict";
    module.exports = function debounce2(fn) {
      var wait = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0;
      var options = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
      var lastCallAt = void 0;
      var deferred = void 0;
      var timer = void 0;
      var pendingArgs = [];
      return function debounced() {
        var currentWait = getWait(wait);
        var currentTime = (/* @__PURE__ */ new Date()).getTime();
        var isCold = !lastCallAt || currentTime - lastCallAt > currentWait;
        lastCallAt = currentTime;
        for (var _len = arguments.length, args = Array(_len), _key = 0; _key < _len; _key++) {
          args[_key] = arguments[_key];
        }
        if (isCold && options.leading) {
          return options.accumulate ? Promise.resolve(fn.call(this, [args])).then(function(result) {
            return result[0];
          }) : Promise.resolve(fn.call.apply(fn, [this].concat(args)));
        }
        if (deferred) {
          clearTimeout(timer);
        } else {
          deferred = defer();
        }
        pendingArgs.push(args);
        timer = setTimeout(flush.bind(this), currentWait);
        if (options.accumulate) {
          var argsIndex = pendingArgs.length - 1;
          return deferred.promise.then(function(results) {
            return results[argsIndex];
          });
        }
        return deferred.promise;
      };
      function flush() {
        var thisDeferred = deferred;
        clearTimeout(timer);
        Promise.resolve(options.accumulate ? fn.call(this, pendingArgs) : fn.apply(this, pendingArgs[pendingArgs.length - 1])).then(thisDeferred.resolve, thisDeferred.reject);
        pendingArgs = [];
        deferred = null;
      }
    };
    function getWait(wait) {
      return typeof wait === "function" ? wait() : wait;
    }
    function defer() {
      var deferred = {};
      deferred.promise = new Promise(function(resolve, reject) {
        deferred.resolve = resolve;
        deferred.reject = reject;
      });
      return deferred;
    }
  }
});

// ../lib/src/view/userComplete.ts
var import_debounce_promise = __toESM(require_dist(), 1);

// ../lib/src/view/complete.ts
function complete(opts) {
  const minLength = opts.minLength || 4;
  const empty = opts.empty || (() => '<div class="complete-list__empty">No results.</div>');
  const cache = /* @__PURE__ */ new Map();
  const fetchResults = async (term) => {
    if (cache.has(term)) return new Promise((res) => setTimeout(() => res(cache.get(term)), 50));
    else if (term.length > 4 && Array.from({ length: term.length - 4 }, (_, i) => -i - 1).map((i) => term.slice(0, i)).some((sub) => cache.has(sub) && !cache.get(sub).length))
      return Promise.resolve([]);
    return opts.fetch(term).then((results) => {
      cache.set(term, results);
      return results;
    });
  };
  const selectedResult = () => {
    if (selectedIndex === null) return void 0;
    return renderedResults[selectedIndex];
  };
  const moveSelection = (offset) => {
    const nb = renderedResults.length;
    selectedIndex = (selectedIndex === null ? offset === 1 ? 0 : -1 : selectedIndex + offset) % nb;
    if (selectedIndex < 0) selectedIndex += nb;
    renderSelection();
    const result = selectedResult();
    if (result) opts.input.value = opts.populate(result);
  };
  const renderSelection = () => {
    $container().find(".complete-selected").removeClass("complete-selected");
    if (selectedIndex !== null)
      $container().find(".complete-result").eq(selectedIndex).addClass("complete-selected");
  };
  const $container = memoize(
    () => $('<div class="complete-list none"></div>').insertAfter(opts.input)
  );
  let selectedIndex = null;
  let renderedResults = [];
  opts.input.autocomplete = "off";
  const update = () => {
    const term = opts.input.value.trim();
    if (term.length >= minLength && (!opts.regex || opts.regex.test(term)))
      fetchResults(term).then(renderResults, console.log);
    else $container().addClass("none");
  };
  $(opts.input).on({
    input: update,
    focus: update,
    // must be delayed, otherwise the result click event doesn't fire
    blur() {
      setTimeout(() => $container().addClass("none"), 100);
      return true;
    },
    keydown(e) {
      if ($container().hasClass("none")) return void 0;
      if (e.code === "ArrowDown") {
        moveSelection(1);
        return false;
      }
      if (e.code === "ArrowUp") {
        moveSelection(-1);
        return false;
      }
      if (e.code === "Enter") {
        $container().addClass("none");
        const result = selectedResult() || (renderedResults[0] && opts.populate(renderedResults[0]) === opts.input.value ? renderedResults[0] : void 0);
        if (result) {
          if (opts.onSelect) opts.onSelect(result);
          return false;
        }
      }
      return void 0;
    }
  });
  const renderResults = (results) => {
    $container().empty();
    if (results[0]) {
      results.forEach(
        (result) => $(opts.render(result)).on("mousedown touchdown", () => {
          const newValue = opts.populate(result);
          opts.input.value = newValue;
          if (opts.onSelect) opts.onSelect(result);
          return true;
        }).appendTo($container())
      );
    } else $container().html(empty());
    renderedResults = results;
    selectedIndex = null;
    renderSelection();
    $container().removeClass("none");
  };
}

// ../lib/src/view/userComplete.ts
function userComplete(opts) {
  const debouncedXhr = (0, import_debounce_promise.default)((t) => fetchUsers(t, opts), 150);
  complete({
    input: opts.input,
    fetch: (t) => debouncedXhr(t).then(checkDebouncedResultAgainstTerm(t)),
    render: (o) => renderUserEntry(o, opts.tag),
    populate: opts.populate || ((r) => r.name),
    onSelect: opts.onSelect,
    regex: /^[a-z][\w-]{3,28}$/i
  });
  if (opts.focus) setTimeout(() => opts.input.focus());
}
var fetchUsers = async (term, { friend, tour, swiss, team }) => {
  const result = await json(
    url("/api/player/autocomplete", {
      term,
      friend: friend ? 1 : 0,
      tour,
      swiss,
      team,
      object: 1
    })
  );
  return { term, ...result };
};
var checkDebouncedResultAgainstTerm = (term) => (got) => term === got.term ? Promise.resolve(got.result) : Promise.reject(new Error("Debounced " + term));
var renderUserEntry = (o, tag = "a") => {
  const patronClass = o.patronColor ? ` paco${o.patronColor}` : "";
  const hrefAttr = tag === "a" ? "href" : "data-href";
  const title = o.title ? `<span class="utitle"${o.title === "BOT" ? ' data-bot="data-bot"' : ""}>${o.title}</span>&nbsp;` : "";
  const flair = o.flair ? `<img class="uflair" src="${site.asset.flairSrc(o.flair)}" alt="" />` : "";
  return `<${tag} class="complete-result ulpt user-link${o.online ? " online" : ""}" ${hrefAttr}="${profileUrl(o.name)}"><icon class="line${o.patron ? " patron" : ""}${patronClass}"></icon>${title}${o.name}${flair}</${tag}>`;
};

export {
  require_dist,
  complete,
  userComplete,
  fetchUsers,
  checkDebouncedResultAgainstTerm,
  renderUserEntry
};
//# sourceMappingURL=lib.66QLF6QH.js.map
