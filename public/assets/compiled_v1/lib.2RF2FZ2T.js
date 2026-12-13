import {
  get,
  set
} from "./lib.23HTWUBN.js";
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import {
  licon
} from "./lib.GOD5GCFK.js";
import {
  profileUrl
} from "./lib.24ZFMY6U.js";

// ../lib/src/view/watchers.ts
var watchersData;
var name = (u) => u.includes(" ") ? u.split(" ")[1] : u;
function watchers(element, withUserList = true) {
  if (element.dataset.watched) return;
  element.dataset.watched = "1";
  const $innerElement = $('<div class="chat__members__inner">').appendTo(element);
  const $numberEl = $(
    `<div class="chat__members__number" data-icon="${licon.User}" title="Spectators"></div>`
  ).appendTo($innerElement);
  const $listEl = $("<div>").appendTo($innerElement);
  const listEl = $listEl[0];
  pubsub.on("socket.in.crowd", (data) => setWatchers(data.watchers || data));
  const setWatchers = (data) => {
    watchersData = data;
    if (!data.nb && data.users) data.nb = data.users.length;
    if (!data.nb) {
      element.classList.add("none");
      return;
    }
    $numberEl.text(withUserList ? String(data.nb) : i18n.broadcast.nbViewers(data.nb));
    if (data.users && withUserList) {
      const currUsers = data.users.map((u) => u || "").join(";");
      if (get(listEl, "prevUsers") !== currUsers) {
        set(listEl, "prevUsers", currUsers);
        const tags = data.users.map(
          (u) => u ? `<a class="user-link ulpt" href="${profileUrl(name(u))}">${u}</a>` : i18n.site.anonymous
        );
        $listEl.html(tags.join(", "));
      }
    } else $listEl.html("");
    element.classList.remove("none");
  };
  if (watchersData) setWatchers(watchersData);
}

export {
  watchers
};
//# sourceMappingURL=lib.2RF2FZ2T.js.map
