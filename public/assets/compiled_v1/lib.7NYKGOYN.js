import {
  ChatCtrl
} from "./lib.3MMU3F24.js";
import {
  renderChat
} from "./lib.CHQN6WF7.js";
import {
  attributesModule,
  classModule,
  init
} from "./lib.XCMQF4UO.js";

// ../lib/src/chat/standalone.ts
function standaloneChat(data) {
  const opts = { el: document.querySelector(".mchat"), ...data };
  const patch = init([classModule, attributesModule]);
  const ctrl = new ChatCtrl(opts, redraw);
  const blueprint = renderChat(ctrl);
  opts.el.innerHTML = "";
  let vnode = patch(opts.el, blueprint);
  function redraw() {
    vnode = patch(vnode, renderChat(ctrl));
  }
  return ctrl;
}

export {
  standaloneChat
};
//# sourceMappingURL=lib.7NYKGOYN.js.map
