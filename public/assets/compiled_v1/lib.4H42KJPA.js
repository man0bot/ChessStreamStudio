// ../lib/src/event.ts
function idleTimer(delay, onIdle, onWakeUp) {
  const events = ["mousemove", "touchstart"];
  let listening = false;
  let active = true;
  let lastSeenActive = performance.now();
  const onActivity = () => {
    if (!active) {
      onWakeUp();
    }
    active = true;
    lastSeenActive = performance.now();
    stopListening();
  };
  const startListening = () => {
    if (!listening) {
      events.forEach((e) => document.addEventListener(e, onActivity));
      listening = true;
    }
  };
  const stopListening = () => {
    if (listening) {
      events.forEach((e) => document.removeEventListener(e, onActivity));
      listening = false;
    }
  };
  setInterval(() => {
    if (active && performance.now() - lastSeenActive > delay) {
      onIdle();
      active = false;
    }
    startListening();
  }, 1e4);
}
var Janitor = class {
  constructor() {
    this.cleanupTasks = [];
  }
  addListener(target, type, listener, options) {
    target.addEventListener(type, listener, options);
    this.cleanupTasks.push(() => target.removeEventListener(type, listener, options));
  }
  addCleanupTask(task) {
    this.cleanupTasks.push(task);
  }
  cleanup() {
    for (const task of this.cleanupTasks) task();
    this.cleanupTasks.length = 0;
  }
};

export {
  idleTimer,
  Janitor
};
//# sourceMappingURL=lib.4H42KJPA.js.map
