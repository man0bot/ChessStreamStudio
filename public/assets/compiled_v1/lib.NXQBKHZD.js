// ../../node_modules/.pnpm/snabbdom@3.5.1/node_modules/snabbdom/build/vnode.js
function vnode(sel, data, children, text2, elm) {
  const key = data === void 0 ? void 0 : data.key;
  return { sel, data, children, text: text2, elm, key };
}

// ../../node_modules/.pnpm/snabbdom@3.5.1/node_modules/snabbdom/build/is.js
var array = Array.isArray;
function primitive(s) {
  return typeof s === "string" || typeof s === "number" || s instanceof String || s instanceof Number;
}

// ../../node_modules/.pnpm/snabbdom@3.5.1/node_modules/snabbdom/build/htmldomapi.js
function createElement(tagName2, options) {
  return document.createElement(tagName2, options);
}
function createElementNS(namespaceURI, qualifiedName, options) {
  return document.createElementNS(namespaceURI, qualifiedName, options);
}
function createDocumentFragment() {
  return parseFragment(document.createDocumentFragment());
}
function createTextNode(text2) {
  return document.createTextNode(text2);
}
function createComment(text2) {
  return document.createComment(text2);
}
function insertBefore(parentNode2, newNode, referenceNode) {
  if (isDocumentFragment(parentNode2)) {
    let node = parentNode2;
    while (node && isDocumentFragment(node)) {
      const fragment2 = parseFragment(node);
      node = fragment2.parent;
    }
    parentNode2 = node !== null && node !== void 0 ? node : parentNode2;
  }
  if (isDocumentFragment(newNode)) {
    newNode = parseFragment(newNode, parentNode2);
  }
  if (referenceNode && isDocumentFragment(referenceNode)) {
    referenceNode = parseFragment(referenceNode).firstChildNode;
  }
  parentNode2.insertBefore(newNode, referenceNode);
}
function removeChild(node, child) {
  node.removeChild(child);
}
function appendChild(node, child) {
  if (isDocumentFragment(child)) {
    child = parseFragment(child, node);
  }
  node.appendChild(child);
}
function parentNode(node) {
  if (isDocumentFragment(node)) {
    while (node && isDocumentFragment(node)) {
      const fragment2 = parseFragment(node);
      node = fragment2.parent;
    }
    return node !== null && node !== void 0 ? node : null;
  }
  return node.parentNode;
}
function nextSibling(node) {
  var _a;
  if (isDocumentFragment(node)) {
    const fragment2 = parseFragment(node);
    const parent = parentNode(fragment2);
    if (parent && fragment2.lastChildNode) {
      const children = Array.from(parent.childNodes);
      const index = children.indexOf(fragment2.lastChildNode);
      return (_a = children[index + 1]) !== null && _a !== void 0 ? _a : null;
    }
    return null;
  }
  return node.nextSibling;
}
function tagName(elm) {
  return elm.tagName;
}
function setTextContent(node, text2) {
  node.textContent = text2;
}
function getTextContent(node) {
  return node.textContent;
}
function isElement(node) {
  return node.nodeType === 1;
}
function isText(node) {
  return node.nodeType === 3;
}
function isComment(node) {
  return node.nodeType === 8;
}
function isDocumentFragment(node) {
  return node.nodeType === 11;
}
function parseFragment(fragmentNode, parentNode2) {
  var _a, _b, _c;
  const fragment2 = fragmentNode;
  (_a = fragment2.parent) !== null && _a !== void 0 ? _a : fragment2.parent = parentNode2 !== null && parentNode2 !== void 0 ? parentNode2 : null;
  (_b = fragment2.firstChildNode) !== null && _b !== void 0 ? _b : fragment2.firstChildNode = fragmentNode.firstChild;
  (_c = fragment2.lastChildNode) !== null && _c !== void 0 ? _c : fragment2.lastChildNode = fragmentNode.lastChild;
  return fragment2;
}
var htmlDomApi = {
  createElement,
  createElementNS,
  createTextNode,
  createDocumentFragment,
  createComment,
  insertBefore,
  removeChild,
  appendChild,
  parentNode,
  nextSibling,
  tagName,
  setTextContent,
  getTextContent,
  isElement,
  isText,
  isComment,
  isDocumentFragment
};

// ../../node_modules/.pnpm/snabbdom@3.5.1/node_modules/snabbdom/build/init.js
function isUndef(s) {
  return s === void 0;
}
function isDef(s) {
  return s !== void 0;
}
var emptyNode = vnode("", {}, [], void 0, void 0);
function sameVnode(vnode1, vnode2) {
  var _a, _b;
  const isSameKey = vnode1.key === vnode2.key;
  const isSameIs = ((_a = vnode1.data) === null || _a === void 0 ? void 0 : _a.is) === ((_b = vnode2.data) === null || _b === void 0 ? void 0 : _b.is);
  const isSameSel = vnode1.sel === vnode2.sel;
  const isSameTextOrFragment = !vnode1.sel && vnode1.sel === vnode2.sel ? typeof vnode1.text === typeof vnode2.text : true;
  return isSameSel && isSameKey && isSameIs && isSameTextOrFragment;
}
function documentFragmentIsNotSupported() {
  throw new Error("The document fragment is not supported on this platform.");
}
function isElement2(api, vnode2) {
  return api.isElement(vnode2);
}
function isDocumentFragment2(api, vnode2) {
  return api.isDocumentFragment(vnode2);
}
function createKeyToOldIdx(children, beginIdx, endIdx) {
  var _a;
  const map = {};
  for (let i2 = beginIdx; i2 <= endIdx; ++i2) {
    const key = (_a = children[i2]) === null || _a === void 0 ? void 0 : _a.key;
    if (key !== void 0) {
      map[key] = i2;
    }
  }
  return map;
}
var hooks = [
  "create",
  "update",
  "remove",
  "destroy",
  "pre",
  "post"
];
function init(modules, domApi, options) {
  const cbs = {
    create: [],
    update: [],
    remove: [],
    destroy: [],
    pre: [],
    post: []
  };
  const api = domApi !== void 0 ? domApi : htmlDomApi;
  for (const hook of hooks) {
    for (const module of modules) {
      const currentHook = module[hook];
      if (currentHook !== void 0) {
        cbs[hook].push(currentHook);
      }
    }
  }
  function emptyNodeAt(elm) {
    const id = elm.id ? "#" + elm.id : "";
    const classes = elm.getAttribute("class");
    const c = classes ? "." + classes.split(" ").join(".") : "";
    return vnode(api.tagName(elm).toLowerCase() + id + c, {}, [], void 0, elm);
  }
  function emptyDocumentFragmentAt(frag2) {
    return vnode(void 0, {}, [], void 0, frag2);
  }
  function createRmCb(childElm, listeners) {
    return function rmCb() {
      if (--listeners === 0) {
        const parent = api.parentNode(childElm);
        api.removeChild(parent, childElm);
      }
    };
  }
  function createElm(vnode2, insertedVnodeQueue) {
    var _a, _b, _c, _d;
    let i2;
    let data = vnode2.data;
    if (data !== void 0) {
      const init3 = (_a = data.hook) === null || _a === void 0 ? void 0 : _a.init;
      if (isDef(init3)) {
        init3(vnode2);
        data = vnode2.data;
      }
    }
    const children = vnode2.children;
    const sel = vnode2.sel;
    if (sel === "!") {
      if (isUndef(vnode2.text)) {
        vnode2.text = "";
      }
      vnode2.elm = api.createComment(vnode2.text);
    } else if (sel !== void 0) {
      const hashIdx = sel.indexOf("#");
      const dotIdx = sel.indexOf(".", hashIdx);
      const hash2 = hashIdx > 0 ? hashIdx : sel.length;
      const dot = dotIdx > 0 ? dotIdx : sel.length;
      const tag = hashIdx !== -1 || dotIdx !== -1 ? sel.slice(0, Math.min(hash2, dot)) : sel;
      const elm = vnode2.elm = isDef(data) && isDef(i2 = data.ns) ? api.createElementNS(i2, tag, data) : api.createElement(tag, data);
      if (hash2 < dot)
        elm.setAttribute("id", sel.slice(hash2 + 1, dot));
      if (dotIdx > 0)
        elm.setAttribute("class", sel.slice(dot + 1).replace(/\./g, " "));
      for (i2 = 0; i2 < cbs.create.length; ++i2)
        cbs.create[i2](emptyNode, vnode2);
      if (array(children)) {
        for (i2 = 0; i2 < children.length; ++i2) {
          const ch = children[i2];
          if (ch != null) {
            api.appendChild(elm, createElm(ch, insertedVnodeQueue));
          }
        }
      } else if (primitive(vnode2.text)) {
        api.appendChild(elm, api.createTextNode(vnode2.text));
      }
      const hook = vnode2.data.hook;
      if (isDef(hook)) {
        (_b = hook.create) === null || _b === void 0 ? void 0 : _b.call(hook, emptyNode, vnode2);
        if (hook.insert) {
          insertedVnodeQueue.push(vnode2);
        }
      }
    } else if (((_c = options === null || options === void 0 ? void 0 : options.experimental) === null || _c === void 0 ? void 0 : _c.fragments) && vnode2.children) {
      vnode2.elm = ((_d = api.createDocumentFragment) !== null && _d !== void 0 ? _d : documentFragmentIsNotSupported)();
      for (i2 = 0; i2 < cbs.create.length; ++i2)
        cbs.create[i2](emptyNode, vnode2);
      for (i2 = 0; i2 < vnode2.children.length; ++i2) {
        const ch = vnode2.children[i2];
        if (ch != null) {
          api.appendChild(vnode2.elm, createElm(ch, insertedVnodeQueue));
        }
      }
    } else {
      vnode2.elm = api.createTextNode(vnode2.text);
    }
    return vnode2.elm;
  }
  function addVnodes(parentElm, before, vnodes, startIdx, endIdx, insertedVnodeQueue) {
    for (; startIdx <= endIdx; ++startIdx) {
      const ch = vnodes[startIdx];
      if (ch != null) {
        api.insertBefore(parentElm, createElm(ch, insertedVnodeQueue), before);
      }
    }
  }
  function invokeDestroyHook(vnode2) {
    var _a, _b;
    const data = vnode2.data;
    if (data !== void 0) {
      (_b = (_a = data === null || data === void 0 ? void 0 : data.hook) === null || _a === void 0 ? void 0 : _a.destroy) === null || _b === void 0 ? void 0 : _b.call(_a, vnode2);
      for (let i2 = 0; i2 < cbs.destroy.length; ++i2)
        cbs.destroy[i2](vnode2);
      if (vnode2.children !== void 0) {
        for (let j = 0; j < vnode2.children.length; ++j) {
          const child = vnode2.children[j];
          if (child != null && typeof child !== "string") {
            invokeDestroyHook(child);
          }
        }
      }
    }
  }
  function removeVnodes(parentElm, vnodes, startIdx, endIdx) {
    var _a, _b;
    for (; startIdx <= endIdx; ++startIdx) {
      let listeners;
      let rm;
      const ch = vnodes[startIdx];
      if (ch != null) {
        if (isDef(ch.sel)) {
          invokeDestroyHook(ch);
          listeners = cbs.remove.length + 1;
          rm = createRmCb(ch.elm, listeners);
          for (let i2 = 0; i2 < cbs.remove.length; ++i2)
            cbs.remove[i2](ch, rm);
          const removeHook = (_b = (_a = ch === null || ch === void 0 ? void 0 : ch.data) === null || _a === void 0 ? void 0 : _a.hook) === null || _b === void 0 ? void 0 : _b.remove;
          if (isDef(removeHook)) {
            removeHook(ch, rm);
          } else {
            rm();
          }
        } else if (ch.children) {
          invokeDestroyHook(ch);
          removeVnodes(parentElm, ch.children, 0, ch.children.length - 1);
        } else {
          api.removeChild(parentElm, ch.elm);
        }
      }
    }
  }
  function updateChildren(parentElm, oldCh, newCh, insertedVnodeQueue) {
    let oldStartIdx = 0;
    let newStartIdx = 0;
    let oldEndIdx = oldCh.length - 1;
    let oldStartVnode = oldCh[0];
    let oldEndVnode = oldCh[oldEndIdx];
    let newEndIdx = newCh.length - 1;
    let newStartVnode = newCh[0];
    let newEndVnode = newCh[newEndIdx];
    let oldKeyToIdx;
    let idxInOld;
    let elmToMove;
    let before;
    while (oldStartIdx <= oldEndIdx && newStartIdx <= newEndIdx) {
      if (oldStartVnode == null) {
        oldStartVnode = oldCh[++oldStartIdx];
      } else if (oldEndVnode == null) {
        oldEndVnode = oldCh[--oldEndIdx];
      } else if (newStartVnode == null) {
        newStartVnode = newCh[++newStartIdx];
      } else if (newEndVnode == null) {
        newEndVnode = newCh[--newEndIdx];
      } else if (sameVnode(oldStartVnode, newStartVnode)) {
        patchVnode(oldStartVnode, newStartVnode, insertedVnodeQueue);
        oldStartVnode = oldCh[++oldStartIdx];
        newStartVnode = newCh[++newStartIdx];
      } else if (sameVnode(oldEndVnode, newEndVnode)) {
        patchVnode(oldEndVnode, newEndVnode, insertedVnodeQueue);
        oldEndVnode = oldCh[--oldEndIdx];
        newEndVnode = newCh[--newEndIdx];
      } else if (sameVnode(oldStartVnode, newEndVnode)) {
        patchVnode(oldStartVnode, newEndVnode, insertedVnodeQueue);
        api.insertBefore(parentElm, oldStartVnode.elm, api.nextSibling(oldEndVnode.elm));
        oldStartVnode = oldCh[++oldStartIdx];
        newEndVnode = newCh[--newEndIdx];
      } else if (sameVnode(oldEndVnode, newStartVnode)) {
        patchVnode(oldEndVnode, newStartVnode, insertedVnodeQueue);
        api.insertBefore(parentElm, oldEndVnode.elm, oldStartVnode.elm);
        oldEndVnode = oldCh[--oldEndIdx];
        newStartVnode = newCh[++newStartIdx];
      } else {
        if (oldKeyToIdx === void 0) {
          oldKeyToIdx = createKeyToOldIdx(oldCh, oldStartIdx, oldEndIdx);
        }
        idxInOld = oldKeyToIdx[newStartVnode.key];
        if (isUndef(idxInOld)) {
          api.insertBefore(parentElm, createElm(newStartVnode, insertedVnodeQueue), oldStartVnode.elm);
        } else {
          elmToMove = oldCh[idxInOld];
          if (elmToMove.sel !== newStartVnode.sel) {
            api.insertBefore(parentElm, createElm(newStartVnode, insertedVnodeQueue), oldStartVnode.elm);
          } else {
            patchVnode(elmToMove, newStartVnode, insertedVnodeQueue);
            oldCh[idxInOld] = void 0;
            api.insertBefore(parentElm, elmToMove.elm, oldStartVnode.elm);
          }
        }
        newStartVnode = newCh[++newStartIdx];
      }
    }
    if (newStartIdx <= newEndIdx) {
      before = newCh[newEndIdx + 1] == null ? null : newCh[newEndIdx + 1].elm;
      addVnodes(parentElm, before, newCh, newStartIdx, newEndIdx, insertedVnodeQueue);
    }
    if (oldStartIdx <= oldEndIdx) {
      removeVnodes(parentElm, oldCh, oldStartIdx, oldEndIdx);
    }
  }
  function patchVnode(oldVnode, vnode2, insertedVnodeQueue) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const hook = (_a = vnode2.data) === null || _a === void 0 ? void 0 : _a.hook;
    (_b = hook === null || hook === void 0 ? void 0 : hook.prepatch) === null || _b === void 0 ? void 0 : _b.call(hook, oldVnode, vnode2);
    const elm = vnode2.elm = oldVnode.elm;
    if (oldVnode === vnode2)
      return;
    if (vnode2.data !== void 0 || isDef(vnode2.text) && vnode2.text !== oldVnode.text) {
      (_c = vnode2.data) !== null && _c !== void 0 ? _c : vnode2.data = {};
      (_d = oldVnode.data) !== null && _d !== void 0 ? _d : oldVnode.data = {};
      for (let i2 = 0; i2 < cbs.update.length; ++i2)
        cbs.update[i2](oldVnode, vnode2);
      (_g = (_f = (_e = vnode2.data) === null || _e === void 0 ? void 0 : _e.hook) === null || _f === void 0 ? void 0 : _f.update) === null || _g === void 0 ? void 0 : _g.call(_f, oldVnode, vnode2);
    }
    const oldCh = oldVnode.children;
    const ch = vnode2.children;
    if (isUndef(vnode2.text)) {
      if (isDef(oldCh) && isDef(ch)) {
        if (oldCh !== ch)
          updateChildren(elm, oldCh, ch, insertedVnodeQueue);
      } else if (isDef(ch)) {
        if (isDef(oldVnode.text))
          api.setTextContent(elm, "");
        addVnodes(elm, null, ch, 0, ch.length - 1, insertedVnodeQueue);
      } else if (isDef(oldCh)) {
        removeVnodes(elm, oldCh, 0, oldCh.length - 1);
      } else if (isDef(oldVnode.text)) {
        api.setTextContent(elm, "");
      }
    } else if (oldVnode.text !== vnode2.text) {
      if (isDef(oldCh)) {
        removeVnodes(elm, oldCh, 0, oldCh.length - 1);
      }
      api.setTextContent(elm, vnode2.text);
    }
    (_h = hook === null || hook === void 0 ? void 0 : hook.postpatch) === null || _h === void 0 ? void 0 : _h.call(hook, oldVnode, vnode2);
  }
  return function patch(oldVnode, vnode2) {
    let i2, elm, parent;
    const insertedVnodeQueue = [];
    for (i2 = 0; i2 < cbs.pre.length; ++i2)
      cbs.pre[i2]();
    if (isElement2(api, oldVnode)) {
      oldVnode = emptyNodeAt(oldVnode);
    } else if (isDocumentFragment2(api, oldVnode)) {
      oldVnode = emptyDocumentFragmentAt(oldVnode);
    }
    if (sameVnode(oldVnode, vnode2)) {
      patchVnode(oldVnode, vnode2, insertedVnodeQueue);
    } else {
      elm = oldVnode.elm;
      parent = api.parentNode(elm);
      createElm(vnode2, insertedVnodeQueue);
      if (parent !== null) {
        api.insertBefore(parent, vnode2.elm, api.nextSibling(elm));
        removeVnodes(parent, [oldVnode], 0, 0);
      }
    }
    for (i2 = 0; i2 < insertedVnodeQueue.length; ++i2) {
      insertedVnodeQueue[i2].data.hook.insert(insertedVnodeQueue[i2]);
    }
    for (i2 = 0; i2 < cbs.post.length; ++i2)
      cbs.post[i2]();
    return vnode2;
  };
}

// ../../node_modules/.pnpm/snabbdom@3.5.1/node_modules/snabbdom/build/modules/attributes.js
var xlinkNS = "http://www.w3.org/1999/xlink";
var xmlNS = "http://www.w3.org/XML/1998/namespace";
var colonChar = 58;
var xChar = 120;
function updateAttrs(oldVnode, vnode2) {
  let key;
  const elm = vnode2.elm;
  let oldAttrs = oldVnode.data.attrs;
  let attrs = vnode2.data.attrs;
  if (!oldAttrs && !attrs)
    return;
  if (oldAttrs === attrs)
    return;
  oldAttrs = oldAttrs || {};
  attrs = attrs || {};
  for (key in attrs) {
    const cur = attrs[key];
    const old = oldAttrs[key];
    if (old !== cur) {
      if (cur === true) {
        elm.setAttribute(key, "");
      } else if (cur === false) {
        elm.removeAttribute(key);
      } else {
        if (key.charCodeAt(0) !== xChar) {
          elm.setAttribute(key, cur);
        } else if (key.charCodeAt(3) === colonChar) {
          elm.setAttributeNS(xmlNS, key, cur);
        } else if (key.charCodeAt(5) === colonChar) {
          elm.setAttributeNS(xlinkNS, key, cur);
        } else {
          elm.setAttribute(key, cur);
        }
      }
    }
  }
  for (key in oldAttrs) {
    if (!(key in attrs)) {
      elm.removeAttribute(key);
    }
  }
}
var attributesModule = {
  create: updateAttrs,
  update: updateAttrs
};

// ../../node_modules/.pnpm/snabbdom@3.5.1/node_modules/snabbdom/build/modules/class.js
function updateClass(oldVnode, vnode2) {
  let cur;
  let name;
  const elm = vnode2.elm;
  let oldClass = oldVnode.data.class;
  let klass = vnode2.data.class;
  if (!oldClass && !klass)
    return;
  if (oldClass === klass)
    return;
  oldClass = oldClass || {};
  klass = klass || {};
  for (name in oldClass) {
    if (oldClass[name] && !Object.prototype.hasOwnProperty.call(klass, name)) {
      elm.classList.remove(name);
    }
  }
  for (name in klass) {
    cur = klass[name];
    if (cur !== oldClass[name]) {
      elm.classList[cur ? "add" : "remove"](name);
    }
  }
}
var classModule = { create: updateClass, update: updateClass };

// ../../node_modules/.pnpm/snabbdom@3.5.1/node_modules/snabbdom/build/h.js
function addNS(data, children, sel) {
  data.ns = "http://www.w3.org/2000/svg";
  if (sel !== "foreignObject" && children !== void 0) {
    for (let i2 = 0; i2 < children.length; ++i2) {
      const child = children[i2];
      if (typeof child === "string")
        continue;
      const childData = child.data;
      if (childData !== void 0) {
        addNS(childData, child.children, child.sel);
      }
    }
  }
}
function h(sel, b, c) {
  let data = {};
  let children;
  let text2;
  let i2;
  if (c !== void 0) {
    if (b !== null) {
      data = b;
    }
    if (array(c)) {
      children = c;
    } else if (primitive(c)) {
      text2 = c.toString();
    } else if (c && c.sel) {
      children = [c];
    }
  } else if (b !== void 0 && b !== null) {
    if (array(b)) {
      children = b;
    } else if (primitive(b)) {
      text2 = b.toString();
    } else if (b && b.sel) {
      children = [b];
    } else {
      data = b;
    }
  }
  if (children !== void 0) {
    for (i2 = 0; i2 < children.length; ++i2) {
      if (primitive(children[i2]))
        children[i2] = vnode(void 0, void 0, void 0, children[i2], void 0);
    }
  }
  if (sel[0] === "s" && sel[1] === "v" && sel[2] === "g" && (sel.length === 3 || sel[3] === "." || sel[3] === "#")) {
    addNS(data, children, sel);
  }
  return vnode(sel, data, children, text2, void 0);
}

// ../../node_modules/.pnpm/snabbdom@3.5.1/node_modules/snabbdom/build/thunk.js
function copyToThunk(vnode2, thunk3) {
  var _a;
  const ns = (_a = thunk3.data) === null || _a === void 0 ? void 0 : _a.ns;
  vnode2.data.fn = thunk3.data.fn;
  vnode2.data.args = thunk3.data.args;
  thunk3.data = vnode2.data;
  thunk3.children = vnode2.children;
  thunk3.text = vnode2.text;
  thunk3.elm = vnode2.elm;
  if (ns)
    addNS(thunk3.data, thunk3.children, thunk3.sel);
}
function init2(thunk3) {
  const cur = thunk3.data;
  const vnode2 = cur.fn(...cur.args);
  copyToThunk(vnode2, thunk3);
}
function prepatch(oldVnode, thunk3) {
  let i2;
  const old = oldVnode.data;
  const cur = thunk3.data;
  const oldArgs = old.args;
  const args = cur.args;
  if (old.fn !== cur.fn || oldArgs.length !== args.length) {
    copyToThunk(cur.fn(...args), thunk3);
    return;
  }
  for (i2 = 0; i2 < args.length; ++i2) {
    if (oldArgs[i2] !== args[i2]) {
      copyToThunk(cur.fn(...args), thunk3);
      return;
    }
  }
  copyToThunk(oldVnode, thunk3);
}
var thunk = function thunk2(sel, key, fn, args) {
  if (args === void 0) {
    args = fn;
    fn = key;
    key = void 0;
  }
  return h(sel, {
    key,
    hook: { init: init2, prepatch },
    fn,
    args
  });
};

// ../lib/src/pubsub.ts
var Pubsub = class {
  constructor() {
    this.allSubs = /* @__PURE__ */ new Map();
    this.oneTimeEvents = /* @__PURE__ */ new Map();
    this.on = (name, cb) => {
      const subs = this.allSubs.get(name);
      if (subs) subs.add(cb);
      else this.allSubs.set(name, /* @__PURE__ */ new Set([cb]));
    };
    this.off = (name, cb) => {
      var _a;
      (_a = this.allSubs.get(name)) == null ? void 0 : _a.delete(cb);
    };
    this.emit = (name, ...args) => {
      const callbacks = this.allSubs.get(name);
      if (callbacks) {
        for (const cb of callbacks) {
          cb(...args);
        }
      }
    };
  }
  after(event) {
    const found = this.oneTimeEvents.get(event);
    if (found) return found.promise;
    const handler = {};
    handler.promise = new Promise((resolve) => handler.resolve = resolve);
    this.oneTimeEvents.set(event, handler);
    return handler.promise;
  }
  complete(event, value) {
    var _a;
    const found = this.oneTimeEvents.get(event);
    if (found) {
      (_a = found.resolve) == null ? void 0 : _a.call(found, value);
      found.resolve = void 0;
    } else this.oneTimeEvents.set(event, { promise: Promise.resolve(value) });
  }
  past(event) {
    var _a;
    return this.oneTimeEvents.has(event) && !((_a = this.oneTimeEvents.get(event)) == null ? void 0 : _a.resolve);
  }
};
var pubsub = new Pubsub();

// ../lib/src/common.ts
var defined = (value) => value !== void 0;
var notNull = (value) => value !== null && value !== void 0;
var elemAt = (arr, idx) => arr[idx];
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
var withEffect = (prop, effect) => (v) => {
  let returnValue;
  if (defined(v)) {
    returnValue = prop(v);
    effect(v);
  } else returnValue = prop();
  return returnValue;
};
var toggle = (initialValue, effect = () => {
}) => {
  const prop = propWithEffect(initialValue, effect);
  prop.toggle = () => prop(!prop());
  return prop;
};
var memoize = (compute) => {
  let computed;
  return () => {
    if (computed === void 0) computed = compute();
    return computed;
  };
};
var onClickAway = (f) => (el) => {
  const listen = () => $(document).one("click", (e) => {
    if (!document.contains(el)) return;
    if (el.contains(e.target)) listen();
    else f();
  });
  setTimeout(listen, 300);
};
var requestIdleCallbackSafe = (f, timeout) => {
  if (window.requestIdleCallback) window.requestIdleCallback(f, timeout ? { timeout } : void 0);
  else requestAnimationFrame(f);
};
function escapeHtml(str) {
  return /[&<>"']/.test(str) ? str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "&#39;").replace(/"/g, "&quot;") : str;
}
function frag(html) {
  const fragment2 = document.createRange().createContextualFragment(html);
  return fragment2.childElementCount === 1 ? fragment2.firstElementChild : fragment2;
}
var myUserId = () => document.body.dataset.user;
function repeater(f, additionalStopCond) {
  let timeout = void 0;
  const delay = (function* () {
    yield 500;
    for (let d = 350; ; ) {
      d *= 14 / 15;
      yield Math.max(100, d);
    }
  })();
  const repeat = () => {
    f();
    timeout = setTimeout(repeat, delay.next().value);
    if (additionalStopCond == null ? void 0 : additionalStopCond()) clearTimeout(timeout);
  };
  repeat();
  document.addEventListener("pointerup", () => clearTimeout(timeout), { once: true });
}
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
function blurOnEscape(el) {
  el.addEventListener("keydown", blurIfEscape);
}

// ../lib/src/storage.ts
var storage = builder(window.localStorage);
var tempStorage = builder(window.sessionStorage);
function storedProp(key, defaultValue, fromStr, toStr = (v) => {
  if (v !== void 0 && v !== null && typeof v.toString === "function") {
    return v.toString();
  }
  throw new Error(`storedProp: value ${typeof v} has no toString method, provide a custom stringifier`);
}) {
  const compatKey = "analyse." + key;
  let cached;
  return function(replacement) {
    if (defined(replacement) && replacement !== cached) {
      cached = replacement;
      storage.set(key, toStr(replacement));
    } else if (!defined(cached)) {
      const compatValue = storage.get(compatKey);
      if (notNull(compatValue)) {
        storage.set(key, compatValue);
        storage.remove(compatKey);
      }
      const str = storage.get(key);
      cached = str === null ? defaultValue : fromStr(str);
    }
    return cached;
  };
}
var storedStringProp = (k, defaultValue) => storedProp(k, defaultValue, (str) => str);
var storedBooleanProp = (k, defaultValue) => storedProp(k, defaultValue, (str) => str === "true");
var storedStringPropWithEffect = (k, defaultValue, effect) => withEffect(storedStringProp(k, defaultValue), effect);
var storedBooleanPropWithEffect = (k, defaultValue, effect) => withEffect(storedBooleanProp(k, defaultValue), effect);
var storedIntProp = (k, defaultValue) => storedProp(k, defaultValue, Number);
var storedIntPropWithEffect = (k, defaultValue, effect) => withEffect(storedIntProp(k, defaultValue), effect);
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
      const [hash2, hashKey, hashes] = await Promise.all([makeHash(value), makeHashKey(key), hashStore()]);
      await Promise.all([promise(() => objectStore("readwrite").put(value, key)), hashes.put(hashKey, hash2)]);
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
  const json2 = JSON.stringify(value);
  if (json2 === void 0) throw new TypeError("Verified values must be JSON-compatible");
  const bytes = new TextEncoder().encode(json2);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// ../lib/src/view/snabbdom.ts
function onInsert(f) {
  return {
    insert: (vnode2) => f(vnode2.elm)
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
function bindClickAndFocus(f) {
  return {
    insert: (vnode2) => {
      var _a, _b;
      (_b = (_a = bind("click", f)).insert) == null ? void 0 : _b.call(_a, vnode2);
      vnode2.elm.focus();
    }
  };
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
var noTrans = (s) => h("span", { attrs: { lang: "en" } }, s);

// ../lib/src/view/userLink.ts
var userLink = (u) => h("a", userLinkData(u), [userLine(u), ...fullName(u), u.rating && ` ${userRating(u)} `]);
var profileUrl = (name) => `/@/${name}`;
var userLinkData = (u) => ({
  // can't be inlined because of thunks
  class: { "user-link": true, ulpt: u.name !== "ghost", online: !!u.online },
  attrs: { href: profileUrl(u.name), ...u.attrs }
});
var userFlair = (u) => u.flair ? h("img.uflair", { attrs: { src: site.asset.flairSrc(u.flair) } }) : void 0;
var userLine = (u) => u.line !== false ? h("icon.line", {
  class: {
    patron: !!u.patronColor,
    moderator: !!u.moderator,
    ...u.patronColor ? { [`paco${u.patronColor}`]: true } : {}
  },
  attrs: u.patronColor ? { title: "Lichess Patron" } : {}
}) : void 0;
var userTitle = ({ title }) => title ? h("span.utitle", title === "BOT" ? { attrs: { "data-bot": true } } : {}, [title, "\xA0"]) : void 0;
var fullName = (u) => [userTitle(u), u.name, userFlair(u)];
var userRating = (u) => {
  if (u.rating) {
    const rating = `${u.rating}${u.provisional ? "?" : ""}`;
    return u.brackets !== false ? `(${rating})` : rating;
  }
  return void 0;
};
var ratingDiff = ({ ratingDiff: ratingDiff2 }) => ratingDiff2 === 0 ? h("span", "\xB10") : ratingDiff2 && ratingDiff2 > 0 ? h("good", "+" + ratingDiff2) : ratingDiff2 && ratingDiff2 < 0 ? h("bad", "\u2212" + -ratingDiff2) : void 0;

// ../lib/src/richText.ts
var userPattern = /(^|[^\w@#/])@([a-z0-9_-]{2,30})/gi;
var movePattern = /\b(\d+)\s*(\.+)\s*(?:[o0-]+[o0]|[NBRQK\u2654\u2655\u2656\u2657\u2658]?[a-h]?[1-8]?[x@]?[a-h][1-8](?:=[NBRQK\u2654\u2655\u2656\u2657\u2658\u2659])?)\+?#?[!\?=]{0,5}/gi;
var isMoreThanText = (str) => /(\n|(@|#|\.)\w{2,}|(board|game) \d)/i.test(str);
var linkHtml = (href, content, expandable = true) => `<a${expandable ? "" : ' class="text"'} target="_blank" rel="nofollow noreferrer" href="${href}">${content}</a>`;
function linkReplace(href, body, expandable = true) {
  if (href.includes("&quot;")) return href;
  return linkHtml(
    href.startsWith("/") || href.includes("://") ? href : "//" + href,
    body ? body : href,
    expandable
  );
}
var userLinkReplace = (_, prefix, user) => prefix + linkReplace(profileUrl(user), "@" + user);
var linkPattern = /\b\b(?:https?:\/\/)?(lichess\.org\/[-–—\w+&'@#\/%?=()~|!:,.;*$]+[\w+&@#\/%=~|])/gi;
var pawnDropPattern = /^[a-h][2-7]$/;
var boardPattern = /\b(?:board|game)\s(\d+)/gi;
function moveReplacer(match, turn, dots) {
  if (turn < 1 || turn > 200) return match;
  const ply = turn * 2 - (dots.length > 1 ? 0 : 1);
  return '<a class="jump" data-ply="' + ply + '">' + match + "</a>";
}
function boardReplacer(match, board) {
  if (board < 1 || board > 100) return match;
  return '<a data-board="' + board + '">' + match + "</a>";
}
var addPlies = (html) => html.replace(movePattern, moveReplacer);
var addBoards = (html) => html.replace(boardPattern, boardReplacer);
var userLinkReplacePawn = (orig, prefix, user) => pawnDropPattern.test(user) ? orig : userLinkReplace(orig, prefix, user);
function enhance(text2, opts) {
  const escaped = escapeHtml(text2);
  const linked = escaped.replace(userPattern, userLinkReplacePawn).replace(linkPattern, linkReplace);
  const plied = (opts == null ? void 0 : opts.plies) && linked === escaped ? addPlies(linked) : linked;
  return (opts == null ? void 0 : opts.boards) && linked === escaped ? addBoards(plied) : linked;
}

// ../lib/src/licon.ts
var licon = {
  CautionTriangle: "\uE000",
  // e000
  Link: "\uE001",
  // e001
  Rabbit: "\uE002",
  // e002
  ShareIos: "\uE003",
  // e003
  ShareAndroid: "\uE004",
  // e004
  Gear: "\uE005",
  // e005
  DieSix: "\uE006",
  // e006
  FlagKingHill: "\uE007",
  // e007
  FlameBlitz: "\uE008",
  // e008
  Feather: "\uE009",
  // e009
  Turtle: "\uE00A",
  // e00a
  FlagChessboard: "\uE00B",
  // e00b
  ArcheryTarget: "\uE00C",
  // e00c
  ThreeCheckStack: "\uE00D",
  // e00d
  UploadCloud: "\uE00E",
  // e00e
  ExternalArrow: "\uE00F",
  // e00f
  AnalogTv: "\uE010",
  // e010
  RssFeed: "\uE011",
  // e011
  StudyBoard: "\uE012",
  // e012
  Shield: "\uE013",
  // e013
  InkQuill: "\uE014",
  // e014
  Target: "\uE015",
  // e015
  Crown: "\uE016",
  // e016
  LineGraph: "\uE017",
  // e017
  GraduateCap: "\uE018",
  // e018
  PaperAirplane: "\uE019",
  // e019
  ZoomIn: "\uE01A",
  // e01a
  Expand: "\uE01B",
  // e01b
  Atom: "\uE01C",
  // e01c
  List: "\uE01D",
  // e01d
  Antichess: "\uE01E",
  // e01e
  Microscope: "\uE01F",
  // e01f
  ChasingArrows: "\uE020",
  // e020
  CrownElite: "\uE021",
  // e021
  Funnel: "\uE022",
  // e022
  Checkmark: "\uE023",
  // e023
  InternalArrow: "\uE024",
  // e024
  PlayTriangle: "\uE025",
  // e025
  GreaterThan: "\uE026",
  // e026
  LessThan: "\uE027",
  // e027
  DiscBig: "\uE028",
  // e028
  DiscBigOutline: "\uE029",
  // e029
  X: "\uE02A",
  // e02a
  ArrowDownRight: "\uE02B",
  // e02b
  ArrowUpRight: "\uE02C",
  // e02c
  PlusButton: "\uE02D",
  // e02d
  MinusButton: "\uE02E",
  // e02e
  Fire: "\uE02F",
  // e02f
  DownTriangle: "\uE030",
  // e030
  UpTriangle: "\uE031",
  // e031
  Bullet: "\uE032",
  // e032
  Swords: "\uE033",
  // e033
  JumpLast: "\uE034",
  // e034
  JumpFirst: "\uE035",
  // e035
  JumpNext: "\uE036",
  // e036
  JumpPrev: "\uE037",
  // e037
  Pause: "\uE038",
  // e038
  Hamburger: "\uE039",
  // e039
  Globe: "\uE03A",
  // e03a
  Book: "\uE03B",
  // e03b
  BarGraph: "\uE03C",
  // e03c
  Keypad: "\uE03D",
  // e03d
  Berserk: "\uE03E",
  // e03e
  Padlock: "\uE03F",
  // e03f
  FlagOutline: "\uE040",
  // e040
  BubbleSpeech: "\uE041",
  // e041
  BubbleConvo: "\uE042",
  // e042
  Envelope: "\uE043",
  // e043
  Group: "\uE044",
  // e044
  Trophy: "\uE045",
  // e045
  ThumbsUp: "\uE046",
  // e046
  Back: "\uE047",
  // e047
  CautionCircle: "\uE048",
  // e048
  NotAllowed: "\uE049",
  // e049
  RandomColor: "\uE04A",
  // e04a
  Pencil: "\uE04B",
  // e04b
  Cogs: "\uE04C",
  // e04c
  Tag: "\uE04D",
  // e04d
  Clock: "\uE04E",
  // e04e
  Trash: "\uE04F",
  // e04f
  User: "\uE050",
  // e050
  StarOutline: "\uE051",
  // e051
  Star: "\uE052",
  // e052
  MoreTriangle: "\uE053",
  // e053
  Eye: "\uE054",
  // e054
  Power: "\uE055",
  // e055
  Download: "\uE056",
  // e056
  Search: "\uE057",
  // e057
  Forward: "\uE058",
  // e058
  UltraBullet: "\uE059",
  // e059
  Storm: "\uE05A",
  // e05a
  Tools: "\uE05B",
  // e05b
  Bullseye: "\uE05C",
  // e05c
  Agent: "\uE05D",
  // e05d
  Mic: "\uE05E",
  // e05e
  BarChart: "\uE05F",
  // e05f
  InfoCircle: "\uE060",
  // e060
  ScreenDesktop: "\uE061",
  // e061
  PhoneMobile: "\uE062",
  // e062
  Multiboard: "\uE063",
  // e063
  HeartOutline: "\uE064",
  // e064
  FlagRacingKings: "\uE065",
  // e065
  Crazyhouse: "\uE066",
  // e066
  Tshirt: "\uE067",
  // e067
  Heart: "\uE068",
  // e068
  RadioTower: "\uE069",
  // e069
  BellOutline: "\uE06A",
  // e06a
  Disc: "\uE06B",
  // e06b
  Wings: "\uE06C",
  // e06c
  DiscOutline: "\uE06D",
  // e06d
  Language: "\uE06E",
  // e06e
  ArrowThruApple: "\uE06F",
  // e06f
  Clipboard: "\uE070",
  // e070
  Move: "\uE071",
  // e071
  Ibeam: "\uE072",
  // e072
  Cancel: "\uE073",
  // e073
  Voice: "\uE074",
  // e074
  OneHalf: "\uE076",
  // e076
  Mute: "\uE077",
  // e077
  Reload: "\uE078",
  // e078
  AccountCircle: "\uE079",
  // e079
  Logo: "\uE07A",
  // e07a
  Switch: "\uE07B",
  // e07b
  Cpu: "\uE07E",
  // e07e
  Prune: "\uE07F",
  // e07f
  Friends: "\uE080"
  // e080
};

// ../lib/src/xhr.ts
var ValidationError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
};
var jsonHeader = {
  Accept: "application/web.lichess+json"
};
var defaultInit = {
  cache: "no-cache",
  credentials: "same-origin"
  // required for safari < 12
};
var xhrHeader = {
  "X-Requested-With": "XMLHttpRequest"
  // so lila knows it's XHR
};
var ensureOk = async (res) => {
  if (res.ok) return res;
  if (res.status === 413) throw new Error("The uploaded file is too large");
  if (res.status === 422) {
    const body = await res.json().catch(() => null);
    throw new ValidationError((body == null ? void 0 : body.error) || "Unprocessable entity");
  }
  if (res.status === 429) throw new Error("Too many requests");
  throw new Error(`Error ${res.status} ${res.statusText} ${await res.text()}`);
};
var jsonSimple = (url2, init3 = {}) => fetch(url2, {
  headers: {
    ...jsonHeader
  },
  ...init3
}).then((res) => ensureOk(res).then((r) => r.json()));
var json = (url2, init3 = {}) => jsonAnyResponse(url2, init3).then((res) => ensureOk(res).then((r) => r.json()));
var jsonAnyResponse = (url2, init3 = {}) => fetch(url2, {
  ...defaultInit,
  headers: {
    ...jsonHeader,
    ...xhrHeader
  },
  ...init3
});
var text = (url2, init3 = {}) => textRaw(url2, init3).then((res) => ensureOk(res).then((r) => r.text()));
var textRaw = (url2, init3 = {}) => fetch(url2, {
  ...defaultInit,
  headers: { ...xhrHeader },
  ...init3
});
var form = (data) => {
  const formData = new FormData();
  for (const k of Object.keys(data)) if (notNull(data[k])) formData.append(k, data[k].toString());
  return formData;
};
var url = (path, params) => {
  const searchParams = new URLSearchParams();
  for (const k of Object.keys(params)) if (defined(params[k])) searchParams.append(k, params[k].toString());
  const query = searchParams.toString();
  return query ? `${path}?${query}` : path;
};

// ../lib/src/device.ts
var colCache;
window.addEventListener("resize", () => colCache = void 0);
function displayColumns() {
  if (colCache === void 0)
    colCache = Number(window.getComputedStyle(document.body).getPropertyValue("---display-columns"));
  return colCache;
}
var lowerAgent = navigator.userAgent.toLowerCase();
var isTouchDevice = () => !hasMouse();
var isMobile = () => isAndroid() || isIos();
var isAndroid = memoize(() => lowerAgent.includes("android"));
var isIos = memoize(() => /iphone|ipod/.test(lowerAgent) || isIPad());
var isIPad = () => (navigator == null ? void 0 : navigator.maxTouchPoints) > 2 && /ipad|macintosh/.test(lowerAgent);
var isSafari = (constraint) => lowerAgent.includes("version/") && isWebkit(constraint);
var isWebkit = (constraint) => isVersionCompatible(webkitVersion(), constraint);
var isApple = memoize(() => /macintosh|iphone|ipad|ipod/.test(lowerAgent));
var isMac = memoize(
  () => lowerAgent.includes("macintosh") && !("ontouchstart" in window)
);
var webkitVersion = memoize(
  () => {
    var _a, _b;
    return lowerAgent.includes("safari") && !lowerAgent.includes("chrome") && !lowerAgent.includes("android") && (((_a = lowerAgent.match(/version\/(.*)/)) == null ? void 0 : _a[1]) || lowerAgent.includes("crios/") && ((_b = lowerAgent.match(/ os ((?:\d+[._]?){1,3})/i)) == null ? void 0 : _b[1])) || false;
  }
);
var features = memoize(() => {
  const features2 = [];
  if (typeof BigInt === "function") features2.push("bigint");
  if (typeof WebAssembly === "object" && typeof WebAssembly.validate === "function" && WebAssembly.validate(Uint8Array.from([0, 97, 115, 109, 1, 0, 0, 0]))) {
    features2.push("wasm");
    const sourceWithSimd = Uint8Array.from([
      0,
      97,
      115,
      109,
      1,
      0,
      0,
      0,
      1,
      12,
      2,
      96,
      2,
      123,
      123,
      1,
      123,
      96,
      1,
      123,
      1,
      123,
      3,
      3,
      2,
      0,
      1,
      7,
      9,
      2,
      1,
      97,
      0,
      0,
      1,
      98,
      0,
      1,
      10,
      19,
      2,
      9,
      0,
      32,
      0,
      32,
      1,
      253,
      186,
      1,
      11,
      7,
      0,
      32,
      0,
      253,
      253,
      1,
      11
    ]);
    if (WebAssembly.validate(sourceWithSimd)) features2.push("simd");
    const sourceWithRelaxedSimd = Uint8Array.from([
      0,
      97,
      115,
      109,
      1,
      0,
      0,
      0,
      1,
      8,
      1,
      96,
      3,
      123,
      123,
      123,
      1,
      123,
      3,
      2,
      1,
      0,
      7,
      5,
      1,
      1,
      99,
      0,
      0,
      10,
      13,
      1,
      11,
      0,
      32,
      0,
      32,
      1,
      32,
      2,
      253,
      147,
      2,
      11
    ]);
    if (WebAssembly.validate(sourceWithRelaxedSimd)) features2.push("relaxedSimd");
    if (sharedMemoryTest()) features2.push("sharedMem");
  }
  try {
    new Worker(
      URL.createObjectURL(
        new Blob(["import('data:text/javascript,export default {}')"], { type: "application/javascript" })
      )
    ).terminate();
    features2.push("dynamicImportFromWorker");
  } catch (e) {
  }
  return Object.freeze(features2);
});
var hasMouse = memoize(() => window.matchMedia("(hover: hover) and (pointer: fine)").matches);
var reducedMotion = memoize(
  () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
);
function sharedMemoryTest() {
  if (lowerAgent.includes("version/26.2")) return false;
  if (typeof Atomics !== "object" || typeof SharedArrayBuffer !== "function") return false;
  let mem;
  try {
    mem = new WebAssembly.Memory({ shared: true, initial: 1, maximum: 2 });
    if (!(mem.buffer instanceof SharedArrayBuffer)) return false;
    window.postMessage(mem.buffer, "*");
    return true;
  } catch (e) {
    return false;
  }
}
function isVersionCompatible(version, vc) {
  if (!version) return false;
  if (!vc) return true;
  const v = split(version);
  if (vc.atLeast && isGreaterThan(split(vc.atLeast), v)) return false;
  return !vc.below || isGreaterThan(split(vc.below), v);
  function split(v2) {
    return v2.split(/[._]/).map((x) => parseInt(x) || 0).concat([0, 0, 0, 0]);
  }
  function isGreaterThan(left, right) {
    for (let i2 = 0; i2 < 4; i2++) if (left[i2] !== right[i2]) return left[i2] > right[i2];
    return false;
  }
}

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

// ../lib/src/view/focus.ts
var focusQuery = 'button, input, select, textarea, [href], [tabindex], [role="tab"], [role="button"], [role="link"]';
function focusableWithin(container) {
  return [...container.querySelectorAll(focusQuery)].filter(
    (el) => el.tabIndex !== -1 && el.checkVisibility({ visibilityProperty: true }) && !el.matches(":disabled") && !el.closest("[inert]")
  );
}

// ../lib/src/view/dialog.ts
async function domDialog(o) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i;
  const html = await loadWithCss(
    o.css,
    o.htmlUrl ? text(o.htmlUrl) : Promise.resolve((_c = (_b = (_a = o.cash) == null ? void 0 : _a.clone().removeClass("none")[0]) == null ? void 0 : _b.outerHTML) != null ? _c : o.htmlText)
  );
  const dialog = document.createElement("dialog");
  for (const [k, v] of Object.entries((_e = (_d = o.attrs) == null ? void 0 : _d.dialog) != null ? _e : {})) dialog.setAttribute(k, String(v));
  if (isTouchDevice()) dialog.classList.add("touch-scroll");
  if (o.parentEl) dialog.style.position = "absolute";
  if (o.closeButton) {
    const anchor = frag('<div class="close-button-anchor">');
    anchor.innerHTML = `<button class="close-button" aria-label="Close" data-icon="${licon.X}">`;
    dialog.appendChild(anchor);
  }
  const view = document.createElement("div");
  view.classList.add("dialog-content");
  if (o.class) view.classList.add(...o.class.split(/[. ]/).filter(Boolean));
  for (const [k, v] of Object.entries((_g = (_f = o.attrs) == null ? void 0 : _f.view) != null ? _g : {})) view.setAttribute(k, String(v));
  if (html) view.innerHTML = html;
  const scrollable = frag(`<div class="${o.noScrollable ? "not-" : ""}scrollable">`);
  scrollable.appendChild(view);
  dialog.appendChild(scrollable);
  ((_h = o.parentEl) != null ? _h : document.body).appendChild(dialog);
  for (const app of (_i = o.insert) != null ? _i : []) {
    if (app.nodes === view) break;
    const nodes = Array.isArray(app.nodes) ? app.nodes : [app.nodes];
    const target = app.selector ? view.querySelector(app.selector) : view;
    if (app.position === "before") target.before(...nodes);
    else if (app.position === "after") target.after(...nodes);
    else target.append(...nodes);
  }
  const wrapper = new DialogWrapper(dialog, view, o);
  return o.show ? wrapper.show() : wrapper;
}
var easyCloseHandler = new class {
  constructor() {
    this.stack = [];
    this.pointerdown = (e) => {
      var _a;
      if (!((_a = this.top) == null ? void 0 : _a.o.easyClose)) return;
      if (this.top.o.easyClose === "clickOutside") {
        const { clientX: x, clientY: y } = e;
        const bounds = this.top.dialog.getBoundingClientRect();
        if (x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom) return;
      }
      if (e.pointerType === "touch" || !this.top.o.modal) {
        const preventClick = (e2) => {
          e2.preventDefault();
          e2.stopImmediatePropagation();
        };
        window.addEventListener("click", preventClick, { once: true, capture: true });
        window.addEventListener("pointerdown", () => window.removeEventListener("click", preventClick, true), {
          once: true,
          capture: true
        });
      }
      this.top.close("cancel");
      e.stopPropagation();
    };
  }
  push(dlg) {
    if (!dlg.o.easyClose) return;
    if (this.stack.length === 0)
      document.addEventListener("pointerdown", this.pointerdown, { capture: true });
    this.stack.push(dlg);
  }
  remove(dlg) {
    this.stack = this.stack.filter((d) => d !== dlg);
    if (this.stack.length === 0)
      document.removeEventListener("pointerdown", this.pointerdown, { capture: true });
  }
  get top() {
    return this.stack[this.stack.length - 1];
  }
}();
var DialogWrapper = class {
  constructor(dialog, view, o, redraw = () => {
  }, ctx = o.ctx) {
    this.dialog = dialog;
    this.view = view;
    this.o = o;
    this.redraw = redraw;
    this.ctx = ctx;
    this.dialogEvents = new Janitor();
    this.actionEvents = new Janitor();
    this.observer = new MutationObserver((list) => {
      for (const m of list)
        if (m.type === "childList")
          for (const n of m.removedNodes) {
            if (n === this.dialog) {
              this.onRemove();
              return;
            }
          }
    });
    this.show = async () => {
      var _a, _b, _c;
      (_a = await pubsub.after("polyfill.dialog")) == null ? void 0 : _a(this.dialog);
      if (this.o.modal) {
        this.view.scrollTop = 0;
        this.dialog.showModal();
      } else this.dialog.show();
      easyCloseHandler.push(this);
      this.dialogEvents.addCleanupTask(() => easyCloseHandler.remove(this));
      this.autoFocus();
      (_c = (_b = this.o).onShow) == null ? void 0 : _c.call(_b, this);
      return new Promise((resolve) => this.resolve = resolve);
    };
    this.close = (v) => {
      if (!this.dialog.isConnected) return;
      this.dialog.close(v || this.returnValue || "ok");
      this.onRemove();
    };
    this.updateActions = (actions = this.o.actions) => {
      this.actionEvents.cleanup();
      this.o.actions = actions;
      if (!actions) return;
      for (const a2 of Array.isArray(actions) ? actions : [actions]) {
        for (const event of Array.isArray(a2.event) ? a2.event : a2.event ? [a2.event] : ["click"]) {
          for (const el of a2.selector ? this.view.querySelectorAll(a2.selector) : [this.view]) {
            const listener = "listener" in a2 ? (e) => a2.listener(e, this, a2) : () => this.close(a2.result);
            this.actionEvents.addListener(el, event, listener);
          }
        }
      }
    };
    this.onKeydown = (e) => {
      if (e.key === "Escape" && (this.o.easyClose || this.o.closeButton)) {
        this.close("cancel");
        e.preventDefault();
      } else if (e.key === "Tab" && !this.o.noTabCycle) {
        const focii = focusableWithin(this.dialog);
        focii.sort((a2, b) => {
          var _a, _b;
          const ati = Number((_a = a2.getAttribute("tabindex")) != null ? _a : "0");
          const bti = Number((_b = b.getAttribute("tabindex")) != null ? _b : "0");
          if (ati > 0 && (bti === 0 || ati < bti)) return -1;
          else if (bti > 0 && ati !== bti) return 1;
          else return a2.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1;
        });
        const first = focii[0];
        const last = focii[focii.length - 1];
        const focus = document.activeElement;
        if (focus === last && !e.shiftKey) first == null ? void 0 : first.focus();
        else if (focus === first && e.shiftKey) last == null ? void 0 : last.focus();
        else return;
        e.preventDefault();
      }
      if (e.key === "Escape" || e.key === "Tab" && !this.o.noTabCycle) e.stopPropagation();
    };
    this.onRemove = () => {
      var _a, _b, _c, _d;
      this.observer.disconnect();
      if (!this.dialog.returnValue) this.dialog.returnValue = "cancel";
      (_a = this.resolve) == null ? void 0 : _a.call(this, this);
      this.dialog.remove();
      (_b = this.o.css) == null ? void 0 : _b.forEach(site.asset.releaseCss);
      this.actionEvents.cleanup();
      this.dialogEvents.cleanup();
      (_d = (_c = this.o).onClose) == null ? void 0 : _d.call(_c, this);
    };
    this.observer.observe(document.body, { childList: true, subtree: true });
    document.body.style.setProperty("---viewport-height", `${window.innerHeight}px`);
    this.dialogEvents.addListener(view, "click", (e) => e.stopPropagation());
    this.dialogEvents.addListener(dialog, "cancel", (e) => {
      if (!o.easyClose && !o.closeButton && o.class !== "alert") return e.preventDefault();
      if (!this.dialog.returnValue) this.dialog.returnValue = "cancel";
    });
    this.dialogEvents.addListener(dialog, "close", this.onRemove);
    if (o.closeButton)
      this.dialogEvents.addListener(
        dialog.querySelector(".close-button-anchor > .close-button"),
        "click",
        () => this.close("cancel")
      );
    this.updateActions();
    this.dialogEvents.addListener(this.dialog, "keydown", this.onKeydown);
  }
  get returnValue() {
    return this.dialog.returnValue;
  }
  autoFocus() {
    var _a;
    const focus = (_a = this.o.focus ? this.view.querySelector(this.o.focus) : this.view.querySelector("input[autofocus]")) != null ? _a : focusableWithin(this.view)[0];
    if (!(focus instanceof HTMLElement)) return;
    focus.focus();
    if (focus instanceof HTMLInputElement) focus.select();
  }
};
async function loadWithCss(css = [], loadMe) {
  var _a;
  const results = await Promise.allSettled([
    loadMe,
    site.asset.loadCss({ key: "bits.dialog" }),
    ...css.map(site.asset.loadCss)
  ]);
  return ((_a = results[0]) == null ? void 0 : _a.status) === "fulfilled" ? results[0].value : void 0;
}

// ../lib/src/view/dialogs.ts
async function alert(msg) {
  await domDialog({
    htmlText: `<div>${escapeHtmlAddBreaks(msg)}</div><span><button class="button">${i18n.site.ok}</button></span>`,
    class: "alert",
    modal: true,
    show: true,
    actions: { selector: "button", result: "ok" }
  });
}
async function confirm(msg, ok = i18n.site.ok, cancel3 = i18n.site.cancel) {
  const confirmDialog = await domDialog({
    htmlText: `<div>${escapeHtmlAddBreaks(msg)}</div><span><button class="button button-empty cancel">${cancel3}</button><button class="button ok">${ok}</button></span>`,
    class: "alert",
    modal: true,
    show: true,
    focus: ".ok",
    actions: [
      { selector: ".cancel", result: "cancel" },
      { selector: ".ok", result: "ok" }
    ]
  });
  return confirmDialog.returnValue === "ok";
}
function escapeHtmlAddBreaks(s) {
  return escapeHtml(s).replace(/\n/g, "<br>");
}

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/types.js
var FILE_NAMES = ["a", "b", "c", "d", "e", "f", "g", "h"];
var RANK_NAMES = ["1", "2", "3", "4", "5", "6", "7", "8"];
var COLORS = ["white", "black"];
var ROLES = ["pawn", "knight", "bishop", "rook", "queen", "king"];
var CASTLING_SIDES = ["a", "h"];
var isDrop = (v) => "role" in v;

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/util.js
var defined2 = (v) => v !== void 0;
var opposite = (color) => color === "white" ? "black" : "white";
var squareRank = (square2) => square2 >> 3;
var squareFile = (square2) => square2 & 7;
var squareFromCoords = (file, rank) => 0 <= file && file < 8 && 0 <= rank && rank < 8 ? file + 8 * rank : void 0;
var roleToChar = (role) => {
  switch (role) {
    case "pawn":
      return "p";
    case "knight":
      return "n";
    case "bishop":
      return "b";
    case "rook":
      return "r";
    case "queen":
      return "q";
    case "king":
      return "k";
  }
};
function charToRole(ch) {
  switch (ch.toLowerCase()) {
    case "p":
      return "pawn";
    case "n":
      return "knight";
    case "b":
      return "bishop";
    case "r":
      return "rook";
    case "q":
      return "queen";
    case "k":
      return "king";
    default:
      return;
  }
}
function parseSquare(str) {
  if (str.length !== 2)
    return;
  return squareFromCoords(str.charCodeAt(0) - "a".charCodeAt(0), str.charCodeAt(1) - "1".charCodeAt(0));
}
var makeSquare = (square2) => FILE_NAMES[squareFile(square2)] + RANK_NAMES[squareRank(square2)];
var parseUci = (str) => {
  if (str[1] === "@" && str.length === 4) {
    const role = charToRole(str[0]);
    const to = parseSquare(str.slice(2));
    if (role && defined2(to))
      return { role, to };
  } else if (str.length === 4 || str.length === 5) {
    const from = parseSquare(str.slice(0, 2));
    const to = parseSquare(str.slice(2, 4));
    let promotion;
    if (str.length === 5) {
      promotion = charToRole(str[4]);
      if (!promotion)
        return;
    }
    if (defined2(from) && defined2(to))
      return { from, to, promotion };
  }
  return;
};
var kingCastlesTo = (color, side) => color === "white" ? side === "a" ? 2 : 6 : side === "a" ? 58 : 62;
var rookCastlesTo = (color, side) => color === "white" ? side === "a" ? 3 : 5 : side === "a" ? 59 : 61;

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/squareSet.js
var popcnt32 = (n) => {
  n = n - (n >>> 1 & 1431655765);
  n = (n & 858993459) + (n >>> 2 & 858993459);
  return Math.imul(n + (n >>> 4) & 252645135, 16843009) >> 24;
};
var bswap32 = (n) => {
  n = n >>> 8 & 16711935 | (n & 16711935) << 8;
  return n >>> 16 & 65535 | (n & 65535) << 16;
};
var rbit32 = (n) => {
  n = n >>> 1 & 1431655765 | (n & 1431655765) << 1;
  n = n >>> 2 & 858993459 | (n & 858993459) << 2;
  n = n >>> 4 & 252645135 | (n & 252645135) << 4;
  return bswap32(n);
};
var SquareSet = class _SquareSet {
  constructor(lo, hi) {
    this.lo = lo | 0;
    this.hi = hi | 0;
  }
  static fromSquare(square2) {
    return square2 >= 32 ? new _SquareSet(0, 1 << square2 - 32) : new _SquareSet(1 << square2, 0);
  }
  static fromRank(rank) {
    return new _SquareSet(255, 0).shl64(8 * rank);
  }
  static fromFile(file) {
    return new _SquareSet(16843009 << file, 16843009 << file);
  }
  static empty() {
    return new _SquareSet(0, 0);
  }
  static full() {
    return new _SquareSet(4294967295, 4294967295);
  }
  static corners() {
    return new _SquareSet(129, 2164260864);
  }
  static center() {
    return new _SquareSet(402653184, 24);
  }
  static backranks() {
    return new _SquareSet(255, 4278190080);
  }
  static backrank(color) {
    return color === "white" ? new _SquareSet(255, 0) : new _SquareSet(0, 4278190080);
  }
  static lightSquares() {
    return new _SquareSet(1437226410, 1437226410);
  }
  static darkSquares() {
    return new _SquareSet(2857740885, 2857740885);
  }
  complement() {
    return new _SquareSet(~this.lo, ~this.hi);
  }
  xor(other) {
    return new _SquareSet(this.lo ^ other.lo, this.hi ^ other.hi);
  }
  union(other) {
    return new _SquareSet(this.lo | other.lo, this.hi | other.hi);
  }
  intersect(other) {
    return new _SquareSet(this.lo & other.lo, this.hi & other.hi);
  }
  diff(other) {
    return new _SquareSet(this.lo & ~other.lo, this.hi & ~other.hi);
  }
  intersects(other) {
    return this.intersect(other).nonEmpty();
  }
  isDisjoint(other) {
    return this.intersect(other).isEmpty();
  }
  supersetOf(other) {
    return other.diff(this).isEmpty();
  }
  subsetOf(other) {
    return this.diff(other).isEmpty();
  }
  shr64(shift) {
    if (shift >= 64)
      return _SquareSet.empty();
    if (shift >= 32)
      return new _SquareSet(this.hi >>> shift - 32, 0);
    if (shift > 0)
      return new _SquareSet(this.lo >>> shift ^ this.hi << 32 - shift, this.hi >>> shift);
    return this;
  }
  shl64(shift) {
    if (shift >= 64)
      return _SquareSet.empty();
    if (shift >= 32)
      return new _SquareSet(0, this.lo << shift - 32);
    if (shift > 0)
      return new _SquareSet(this.lo << shift, this.hi << shift ^ this.lo >>> 32 - shift);
    return this;
  }
  bswap64() {
    return new _SquareSet(bswap32(this.hi), bswap32(this.lo));
  }
  rbit64() {
    return new _SquareSet(rbit32(this.hi), rbit32(this.lo));
  }
  minus64(other) {
    const lo = this.lo - other.lo;
    const c = (lo & other.lo & 1) + (other.lo >>> 1) + (lo >>> 1) >>> 31;
    return new _SquareSet(lo, this.hi - (other.hi + c));
  }
  equals(other) {
    return this.lo === other.lo && this.hi === other.hi;
  }
  size() {
    return popcnt32(this.lo) + popcnt32(this.hi);
  }
  isEmpty() {
    return this.lo === 0 && this.hi === 0;
  }
  nonEmpty() {
    return this.lo !== 0 || this.hi !== 0;
  }
  has(square2) {
    return (square2 >= 32 ? this.hi & 1 << square2 - 32 : this.lo & 1 << square2) !== 0;
  }
  set(square2, on) {
    return on ? this.with(square2) : this.without(square2);
  }
  with(square2) {
    return square2 >= 32 ? new _SquareSet(this.lo, this.hi | 1 << square2 - 32) : new _SquareSet(this.lo | 1 << square2, this.hi);
  }
  without(square2) {
    return square2 >= 32 ? new _SquareSet(this.lo, this.hi & ~(1 << square2 - 32)) : new _SquareSet(this.lo & ~(1 << square2), this.hi);
  }
  toggle(square2) {
    return square2 >= 32 ? new _SquareSet(this.lo, this.hi ^ 1 << square2 - 32) : new _SquareSet(this.lo ^ 1 << square2, this.hi);
  }
  last() {
    if (this.hi !== 0)
      return 63 - Math.clz32(this.hi);
    if (this.lo !== 0)
      return 31 - Math.clz32(this.lo);
    return;
  }
  first() {
    if (this.lo !== 0)
      return 31 - Math.clz32(this.lo & -this.lo);
    if (this.hi !== 0)
      return 63 - Math.clz32(this.hi & -this.hi);
    return;
  }
  withoutFirst() {
    if (this.lo !== 0)
      return new _SquareSet(this.lo & this.lo - 1, this.hi);
    return new _SquareSet(0, this.hi & this.hi - 1);
  }
  moreThanOne() {
    return this.hi !== 0 && this.lo !== 0 || (this.lo & this.lo - 1) !== 0 || (this.hi & this.hi - 1) !== 0;
  }
  singleSquare() {
    return this.moreThanOne() ? void 0 : this.last();
  }
  *[Symbol.iterator]() {
    let lo = this.lo;
    let hi = this.hi;
    while (lo !== 0) {
      const idx = 31 - Math.clz32(lo & -lo);
      lo ^= 1 << idx;
      yield idx;
    }
    while (hi !== 0) {
      const idx = 31 - Math.clz32(hi & -hi);
      hi ^= 1 << idx;
      yield 32 + idx;
    }
  }
  *reversed() {
    let lo = this.lo;
    let hi = this.hi;
    while (hi !== 0) {
      const idx = 31 - Math.clz32(hi);
      hi ^= 1 << idx;
      yield 32 + idx;
    }
    while (lo !== 0) {
      const idx = 31 - Math.clz32(lo);
      lo ^= 1 << idx;
      yield idx;
    }
  }
};

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/attacks.js
var computeRange = (square2, deltas) => {
  let range = SquareSet.empty();
  for (const delta of deltas) {
    const sq = square2 + delta;
    if (0 <= sq && sq < 64 && Math.abs(squareFile(square2) - squareFile(sq)) <= 2) {
      range = range.with(sq);
    }
  }
  return range;
};
var tabulate = (f) => {
  const table2 = [];
  for (let square2 = 0; square2 < 64; square2++)
    table2[square2] = f(square2);
  return table2;
};
var KING_ATTACKS = tabulate((sq) => computeRange(sq, [-9, -8, -7, -1, 1, 7, 8, 9]));
var KNIGHT_ATTACKS = tabulate((sq) => computeRange(sq, [-17, -15, -10, -6, 6, 10, 15, 17]));
var PAWN_ATTACKS = {
  white: tabulate((sq) => computeRange(sq, [7, 9])),
  black: tabulate((sq) => computeRange(sq, [-7, -9]))
};
var kingAttacks = (square2) => KING_ATTACKS[square2];
var knightAttacks = (square2) => KNIGHT_ATTACKS[square2];
var pawnAttacks = (color, square2) => PAWN_ATTACKS[color][square2];
var FILE_RANGE = tabulate((sq) => SquareSet.fromFile(squareFile(sq)).without(sq));
var RANK_RANGE = tabulate((sq) => SquareSet.fromRank(squareRank(sq)).without(sq));
var DIAG_RANGE = tabulate((sq) => {
  const diag = new SquareSet(134480385, 2151686160);
  const shift = 8 * (squareRank(sq) - squareFile(sq));
  return (shift >= 0 ? diag.shl64(shift) : diag.shr64(-shift)).without(sq);
});
var ANTI_DIAG_RANGE = tabulate((sq) => {
  const diag = new SquareSet(270549120, 16909320);
  const shift = 8 * (squareRank(sq) + squareFile(sq) - 7);
  return (shift >= 0 ? diag.shl64(shift) : diag.shr64(-shift)).without(sq);
});
var hyperbola = (sq, range, occupied) => {
  const o = range.intersect(occupied);
  const fwd = o.minus64(SquareSet.fromSquare(sq));
  const rev = o.bswap64().minus64(SquareSet.fromSquare(56 ^ sq));
  return fwd.xor(rev.bswap64()).intersect(range);
};
var rankAttacks = (sq, occupied) => {
  const range = RANK_RANGE[sq];
  const o = range.intersect(occupied);
  const fwd = o.minus64(SquareSet.fromSquare(sq));
  const rev = o.rbit64().minus64(SquareSet.fromSquare(63 - sq));
  return fwd.xor(rev.rbit64()).intersect(range);
};
var bishopAttacks = (square2, occupied) => {
  return hyperbola(square2, DIAG_RANGE[square2], occupied).xor(hyperbola(square2, ANTI_DIAG_RANGE[square2], occupied));
};
var rookAttacks = (square2, occupied) => hyperbola(square2, FILE_RANGE[square2], occupied).xor(rankAttacks(square2, occupied));
var queenAttacks = (square2, occupied) => bishopAttacks(square2, occupied).xor(rookAttacks(square2, occupied));
var attacks = (piece, square2, occupied) => {
  switch (piece.role) {
    case "pawn":
      return pawnAttacks(piece.color, square2);
    case "knight":
      return knightAttacks(square2);
    case "bishop":
      return bishopAttacks(square2, occupied);
    case "rook":
      return rookAttacks(square2, occupied);
    case "queen":
      return queenAttacks(square2, occupied);
    case "king":
      return kingAttacks(square2);
  }
};
var ray = (a2, b) => {
  const other = SquareSet.fromSquare(b);
  if (RANK_RANGE[a2].intersects(other))
    return RANK_RANGE[a2].with(a2);
  if (ANTI_DIAG_RANGE[a2].intersects(other))
    return ANTI_DIAG_RANGE[a2].with(a2);
  if (DIAG_RANGE[a2].intersects(other))
    return DIAG_RANGE[a2].with(a2);
  if (FILE_RANGE[a2].intersects(other))
    return FILE_RANGE[a2].with(a2);
  return SquareSet.empty();
};
var between = (a2, b) => ray(a2, b).intersect(SquareSet.full().shl64(a2).xor(SquareSet.full().shl64(b))).withoutFirst();

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/board.js
var Board = class _Board {
  constructor() {
  }
  static default() {
    const board = new _Board();
    board.reset();
    return board;
  }
  /**
   * Resets all pieces to the default starting position for standard chess.
   */
  reset() {
    this.occupied = new SquareSet(65535, 4294901760);
    this.promoted = SquareSet.empty();
    this.white = new SquareSet(65535, 0);
    this.black = new SquareSet(0, 4294901760);
    this.pawn = new SquareSet(65280, 16711680);
    this.knight = new SquareSet(66, 1107296256);
    this.bishop = new SquareSet(36, 603979776);
    this.rook = new SquareSet(129, 2164260864);
    this.queen = new SquareSet(8, 134217728);
    this.king = new SquareSet(16, 268435456);
  }
  static empty() {
    const board = new _Board();
    board.clear();
    return board;
  }
  clear() {
    this.occupied = SquareSet.empty();
    this.promoted = SquareSet.empty();
    for (const color of COLORS)
      this[color] = SquareSet.empty();
    for (const role of ROLES)
      this[role] = SquareSet.empty();
  }
  clone() {
    const board = new _Board();
    board.occupied = this.occupied;
    board.promoted = this.promoted;
    for (const color of COLORS)
      board[color] = this[color];
    for (const role of ROLES)
      board[role] = this[role];
    return board;
  }
  getColor(square2) {
    if (this.white.has(square2))
      return "white";
    if (this.black.has(square2))
      return "black";
    return;
  }
  getRole(square2) {
    for (const role of ROLES) {
      if (this[role].has(square2))
        return role;
    }
    return;
  }
  get(square2) {
    const color = this.getColor(square2);
    if (!color)
      return;
    const role = this.getRole(square2);
    const promoted = this.promoted.has(square2);
    return { color, role, promoted };
  }
  /**
   * Removes and returns the piece from the given `square`, if any.
   */
  take(square2) {
    const piece = this.get(square2);
    if (piece) {
      this.occupied = this.occupied.without(square2);
      this[piece.color] = this[piece.color].without(square2);
      this[piece.role] = this[piece.role].without(square2);
      if (piece.promoted)
        this.promoted = this.promoted.without(square2);
    }
    return piece;
  }
  /**
   * Put `piece` onto `square`, potentially replacing an existing piece.
   * Returns the existing piece, if any.
   */
  set(square2, piece) {
    const old = this.take(square2);
    this.occupied = this.occupied.with(square2);
    this[piece.color] = this[piece.color].with(square2);
    this[piece.role] = this[piece.role].with(square2);
    if (piece.promoted)
      this.promoted = this.promoted.with(square2);
    return old;
  }
  has(square2) {
    return this.occupied.has(square2);
  }
  *[Symbol.iterator]() {
    for (const square2 of this.occupied) {
      yield [square2, this.get(square2)];
    }
  }
  pieces(color, role) {
    return this[color].intersect(this[role]);
  }
  rooksAndQueens() {
    return this.rook.union(this.queen);
  }
  bishopsAndQueens() {
    return this.bishop.union(this.queen);
  }
  steppers() {
    return this.knight.union(this.pawn).union(this.king);
  }
  sliders() {
    return this.bishop.union(this.rook).union(this.queen);
  }
  /**
   * Finds the unique king of the given `color`, if any.
   */
  kingOf(color) {
    return this.pieces(color, "king").singleSquare();
  }
};

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/setup.js
var MaterialSide = class _MaterialSide {
  constructor() {
  }
  static empty() {
    const m = new _MaterialSide();
    for (const role of ROLES)
      m[role] = 0;
    return m;
  }
  static fromBoard(board, color) {
    const m = new _MaterialSide();
    for (const role of ROLES)
      m[role] = board.pieces(color, role).size();
    return m;
  }
  clone() {
    const m = new _MaterialSide();
    for (const role of ROLES)
      m[role] = this[role];
    return m;
  }
  equals(other) {
    return ROLES.every((role) => this[role] === other[role]);
  }
  add(other) {
    const m = new _MaterialSide();
    for (const role of ROLES)
      m[role] = this[role] + other[role];
    return m;
  }
  subtract(other) {
    const m = new _MaterialSide();
    for (const role of ROLES)
      m[role] = this[role] - other[role];
    return m;
  }
  nonEmpty() {
    return ROLES.some((role) => this[role] > 0);
  }
  isEmpty() {
    return !this.nonEmpty();
  }
  hasPawns() {
    return this.pawn > 0;
  }
  hasNonPawns() {
    return this.knight > 0 || this.bishop > 0 || this.rook > 0 || this.queen > 0 || this.king > 0;
  }
  size() {
    return this.pawn + this.knight + this.bishop + this.rook + this.queen + this.king;
  }
};
var Material = class _Material {
  constructor(white, black) {
    this.white = white;
    this.black = black;
  }
  static empty() {
    return new _Material(MaterialSide.empty(), MaterialSide.empty());
  }
  static fromBoard(board) {
    return new _Material(MaterialSide.fromBoard(board, "white"), MaterialSide.fromBoard(board, "black"));
  }
  clone() {
    return new _Material(this.white.clone(), this.black.clone());
  }
  equals(other) {
    return this.white.equals(other.white) && this.black.equals(other.black);
  }
  add(other) {
    return new _Material(this.white.add(other.white), this.black.add(other.black));
  }
  subtract(other) {
    return new _Material(this.white.subtract(other.white), this.black.subtract(other.black));
  }
  count(role) {
    return this.white[role] + this.black[role];
  }
  size() {
    return this.white.size() + this.black.size();
  }
  isEmpty() {
    return this.white.isEmpty() && this.black.isEmpty();
  }
  nonEmpty() {
    return !this.isEmpty();
  }
  hasPawns() {
    return this.white.hasPawns() || this.black.hasPawns();
  }
  hasNonPawns() {
    return this.white.hasNonPawns() || this.black.hasNonPawns();
  }
};
var RemainingChecks = class _RemainingChecks {
  constructor(white, black) {
    this.white = white;
    this.black = black;
  }
  static default() {
    return new _RemainingChecks(3, 3);
  }
  clone() {
    return new _RemainingChecks(this.white, this.black);
  }
  equals(other) {
    return this.white === other.white && this.black === other.black;
  }
};

// ../../node_modules/.pnpm/@badrap+result@0.3.1/node_modules/@badrap/result/dist/mjs/index.mjs
var _Result = class {
  unwrap(ok, err) {
    const r = this._chain((value) => Result.ok(ok ? ok(value) : value), (error) => err ? Result.ok(err(error)) : Result.err(error));
    if (r.isErr) {
      throw r.error;
    }
    return r.value;
  }
  map(ok, err) {
    return this._chain((value) => Result.ok(ok(value)), (error) => Result.err(err ? err(error) : error));
  }
  chain(ok, err) {
    return this._chain(ok, err !== null && err !== void 0 ? err : ((error) => Result.err(error)));
  }
};
var _Ok = class extends _Result {
  constructor(value) {
    super();
    this.value = value;
    this.isOk = true;
    this.isErr = false;
  }
  _chain(ok, _err) {
    return ok(this.value);
  }
};
var _Err = class extends _Result {
  constructor(error) {
    super();
    this.error = error;
    this.isOk = false;
    this.isErr = true;
  }
  _chain(_ok, err) {
    return err(this.error);
  }
};
var Result;
(function(Result2) {
  function ok(value) {
    return new _Ok(value);
  }
  Result2.ok = ok;
  function err(error) {
    return new _Err(error || new Error());
  }
  Result2.err = err;
  function all(obj) {
    if (Array.isArray(obj)) {
      const res2 = [];
      for (let i2 = 0; i2 < obj.length; i2++) {
        const item = obj[i2];
        if (item.isErr) {
          return item;
        }
        res2.push(item.value);
      }
      return Result2.ok(res2);
    }
    const res = {};
    const keys = Object.keys(obj);
    for (let i2 = 0; i2 < keys.length; i2++) {
      const item = obj[keys[i2]];
      if (item.isErr) {
        return item;
      }
      res[keys[i2]] = item.value;
    }
    return Result2.ok(res);
  }
  Result2.all = all;
})(Result || (Result = {}));

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/chess.js
var IllegalSetup;
(function(IllegalSetup2) {
  IllegalSetup2["Empty"] = "ERR_EMPTY";
  IllegalSetup2["OppositeCheck"] = "ERR_OPPOSITE_CHECK";
  IllegalSetup2["PawnsOnBackrank"] = "ERR_PAWNS_ON_BACKRANK";
  IllegalSetup2["Kings"] = "ERR_KINGS";
  IllegalSetup2["Variant"] = "ERR_VARIANT";
})(IllegalSetup || (IllegalSetup = {}));
var PositionError = class extends Error {
};
var attacksTo = (square2, attacker, board, occupied) => board[attacker].intersect(rookAttacks(square2, occupied).intersect(board.rooksAndQueens()).union(bishopAttacks(square2, occupied).intersect(board.bishopsAndQueens())).union(knightAttacks(square2).intersect(board.knight)).union(kingAttacks(square2).intersect(board.king)).union(pawnAttacks(opposite(attacker), square2).intersect(board.pawn)));
var Castles = class _Castles {
  constructor() {
  }
  static default() {
    const castles = new _Castles();
    castles.castlingRights = SquareSet.corners();
    castles.rook = {
      white: { a: 0, h: 7 },
      black: { a: 56, h: 63 }
    };
    castles.path = {
      white: { a: new SquareSet(14, 0), h: new SquareSet(96, 0) },
      black: { a: new SquareSet(0, 234881024), h: new SquareSet(0, 1610612736) }
    };
    return castles;
  }
  static empty() {
    const castles = new _Castles();
    castles.castlingRights = SquareSet.empty();
    castles.rook = {
      white: { a: void 0, h: void 0 },
      black: { a: void 0, h: void 0 }
    };
    castles.path = {
      white: { a: SquareSet.empty(), h: SquareSet.empty() },
      black: { a: SquareSet.empty(), h: SquareSet.empty() }
    };
    return castles;
  }
  clone() {
    const castles = new _Castles();
    castles.castlingRights = this.castlingRights;
    castles.rook = {
      white: { a: this.rook.white.a, h: this.rook.white.h },
      black: { a: this.rook.black.a, h: this.rook.black.h }
    };
    castles.path = {
      white: { a: this.path.white.a, h: this.path.white.h },
      black: { a: this.path.black.a, h: this.path.black.h }
    };
    return castles;
  }
  add(color, side, king2, rook2) {
    const kingTo = kingCastlesTo(color, side);
    const rookTo = rookCastlesTo(color, side);
    this.castlingRights = this.castlingRights.with(rook2);
    this.rook[color][side] = rook2;
    this.path[color][side] = between(rook2, rookTo).with(rookTo).union(between(king2, kingTo).with(kingTo)).without(king2).without(rook2);
  }
  static fromSetup(setup) {
    const castles = _Castles.empty();
    const rooks = setup.castlingRights.intersect(setup.board.rook);
    for (const color of COLORS) {
      const backrank = SquareSet.backrank(color);
      const king2 = setup.board.kingOf(color);
      if (!defined2(king2) || !backrank.has(king2))
        continue;
      const side = rooks.intersect(setup.board[color]).intersect(backrank);
      const aSide = side.first();
      if (defined2(aSide) && aSide < king2)
        castles.add(color, "a", king2, aSide);
      const hSide = side.last();
      if (defined2(hSide) && king2 < hSide)
        castles.add(color, "h", king2, hSide);
    }
    return castles;
  }
  discardRook(square2) {
    if (this.castlingRights.has(square2)) {
      this.castlingRights = this.castlingRights.without(square2);
      for (const color of COLORS) {
        for (const side of CASTLING_SIDES) {
          if (this.rook[color][side] === square2)
            this.rook[color][side] = void 0;
        }
      }
    }
  }
  discardColor(color) {
    this.castlingRights = this.castlingRights.diff(SquareSet.backrank(color));
    this.rook[color].a = void 0;
    this.rook[color].h = void 0;
  }
};
var Position = class {
  constructor(rules) {
    this.rules = rules;
  }
  reset() {
    this.board = Board.default();
    this.pockets = void 0;
    this.turn = "white";
    this.castles = Castles.default();
    this.epSquare = void 0;
    this.remainingChecks = void 0;
    this.halfmoves = 0;
    this.fullmoves = 1;
  }
  setupUnchecked(setup) {
    this.board = setup.board.clone();
    this.board.promoted = SquareSet.empty();
    this.pockets = void 0;
    this.turn = setup.turn;
    this.castles = Castles.fromSetup(setup);
    this.epSquare = validEpSquare(this, setup.epSquare);
    this.remainingChecks = void 0;
    this.halfmoves = setup.halfmoves;
    this.fullmoves = setup.fullmoves;
  }
  // When subclassing overwrite at least:
  //
  // - static default()
  // - static fromSetup()
  // - static clone()
  //
  // - dests()
  // - isVariantEnd()
  // - variantOutcome()
  // - hasInsufficientMaterial()
  // - isStandardMaterial()
  kingAttackers(square2, attacker, occupied) {
    return attacksTo(square2, attacker, this.board, occupied);
  }
  playCaptureAt(square2, captured) {
    this.halfmoves = 0;
    if (captured.role === "rook")
      this.castles.discardRook(square2);
    if (this.pockets)
      this.pockets[opposite(captured.color)][captured.promoted ? "pawn" : captured.role]++;
  }
  ctx() {
    const variantEnd = this.isVariantEnd();
    const king2 = this.board.kingOf(this.turn);
    if (!defined2(king2)) {
      return { king: king2, blockers: SquareSet.empty(), checkers: SquareSet.empty(), variantEnd, mustCapture: false };
    }
    const snipers = rookAttacks(king2, SquareSet.empty()).intersect(this.board.rooksAndQueens()).union(bishopAttacks(king2, SquareSet.empty()).intersect(this.board.bishopsAndQueens())).intersect(this.board[opposite(this.turn)]);
    let blockers = SquareSet.empty();
    for (const sniper of snipers) {
      const b = between(king2, sniper).intersect(this.board.occupied);
      if (!b.moreThanOne())
        blockers = blockers.union(b);
    }
    const checkers = this.kingAttackers(king2, opposite(this.turn), this.board.occupied);
    return {
      king: king2,
      blockers,
      checkers,
      variantEnd,
      mustCapture: false
    };
  }
  clone() {
    var _a, _b;
    const pos = new this.constructor();
    pos.board = this.board.clone();
    pos.pockets = (_a = this.pockets) === null || _a === void 0 ? void 0 : _a.clone();
    pos.turn = this.turn;
    pos.castles = this.castles.clone();
    pos.epSquare = this.epSquare;
    pos.remainingChecks = (_b = this.remainingChecks) === null || _b === void 0 ? void 0 : _b.clone();
    pos.halfmoves = this.halfmoves;
    pos.fullmoves = this.fullmoves;
    return pos;
  }
  validate() {
    if (this.board.occupied.isEmpty())
      return Result.err(new PositionError(IllegalSetup.Empty));
    if (this.board.king.size() !== 2)
      return Result.err(new PositionError(IllegalSetup.Kings));
    if (!defined2(this.board.kingOf(this.turn)))
      return Result.err(new PositionError(IllegalSetup.Kings));
    const otherKing = this.board.kingOf(opposite(this.turn));
    if (!defined2(otherKing))
      return Result.err(new PositionError(IllegalSetup.Kings));
    if (this.kingAttackers(otherKing, this.turn, this.board.occupied).nonEmpty()) {
      return Result.err(new PositionError(IllegalSetup.OppositeCheck));
    }
    if (SquareSet.backranks().intersects(this.board.pawn)) {
      return Result.err(new PositionError(IllegalSetup.PawnsOnBackrank));
    }
    return Result.ok(void 0);
  }
  dropDests(_ctx) {
    return SquareSet.empty();
  }
  dests(square2, ctx) {
    ctx = ctx || this.ctx();
    if (ctx.variantEnd)
      return SquareSet.empty();
    const piece = this.board.get(square2);
    if (!piece || piece.color !== this.turn)
      return SquareSet.empty();
    let pseudo, legal;
    if (piece.role === "pawn") {
      pseudo = pawnAttacks(this.turn, square2).intersect(this.board[opposite(this.turn)]);
      const delta = this.turn === "white" ? 8 : -8;
      const step2 = square2 + delta;
      if (0 <= step2 && step2 < 64 && !this.board.occupied.has(step2)) {
        pseudo = pseudo.with(step2);
        const canDoubleStep = this.turn === "white" ? square2 < 16 : square2 >= 64 - 16;
        const doubleStep = step2 + delta;
        if (canDoubleStep && !this.board.occupied.has(doubleStep)) {
          pseudo = pseudo.with(doubleStep);
        }
      }
      if (defined2(this.epSquare) && canCaptureEp(this, square2, ctx)) {
        legal = SquareSet.fromSquare(this.epSquare);
      }
    } else if (piece.role === "bishop")
      pseudo = bishopAttacks(square2, this.board.occupied);
    else if (piece.role === "knight")
      pseudo = knightAttacks(square2);
    else if (piece.role === "rook")
      pseudo = rookAttacks(square2, this.board.occupied);
    else if (piece.role === "queen")
      pseudo = queenAttacks(square2, this.board.occupied);
    else
      pseudo = kingAttacks(square2);
    pseudo = pseudo.diff(this.board[this.turn]);
    if (defined2(ctx.king)) {
      if (piece.role === "king") {
        const occ = this.board.occupied.without(square2);
        for (const to of pseudo) {
          if (this.kingAttackers(to, opposite(this.turn), occ).nonEmpty())
            pseudo = pseudo.without(to);
        }
        return pseudo.union(castlingDest(this, "a", ctx)).union(castlingDest(this, "h", ctx));
      }
      if (ctx.checkers.nonEmpty()) {
        const checker = ctx.checkers.singleSquare();
        if (!defined2(checker))
          return SquareSet.empty();
        pseudo = pseudo.intersect(between(checker, ctx.king).with(checker));
      }
      if (ctx.blockers.has(square2))
        pseudo = pseudo.intersect(ray(square2, ctx.king));
    }
    if (legal)
      pseudo = pseudo.union(legal);
    return pseudo;
  }
  isVariantEnd() {
    return false;
  }
  variantOutcome(_ctx) {
    return;
  }
  hasInsufficientMaterial(color) {
    if (this.board[color].intersect(this.board.pawn.union(this.board.rooksAndQueens())).nonEmpty())
      return false;
    if (this.board[color].intersects(this.board.knight)) {
      return this.board[color].size() <= 2 && this.board[opposite(color)].diff(this.board.king).diff(this.board.queen).isEmpty();
    }
    if (this.board[color].intersects(this.board.bishop)) {
      const sameColor2 = !this.board.bishop.intersects(SquareSet.darkSquares()) || !this.board.bishop.intersects(SquareSet.lightSquares());
      return sameColor2 && this.board.pawn.isEmpty() && this.board.knight.isEmpty();
    }
    return true;
  }
  // The following should be identical in all subclasses
  toSetup() {
    var _a, _b;
    return {
      board: this.board.clone(),
      pockets: (_a = this.pockets) === null || _a === void 0 ? void 0 : _a.clone(),
      turn: this.turn,
      castlingRights: this.castles.castlingRights,
      epSquare: legalEpSquare(this),
      remainingChecks: (_b = this.remainingChecks) === null || _b === void 0 ? void 0 : _b.clone(),
      halfmoves: Math.min(this.halfmoves, 150),
      fullmoves: Math.min(Math.max(this.fullmoves, 1), 9999)
    };
  }
  isInsufficientMaterial() {
    return COLORS.every((color) => this.hasInsufficientMaterial(color));
  }
  hasDests(ctx) {
    ctx = ctx || this.ctx();
    for (const square2 of this.board[this.turn]) {
      if (this.dests(square2, ctx).nonEmpty())
        return true;
    }
    return this.dropDests(ctx).nonEmpty();
  }
  isLegal(move3, ctx) {
    if (isDrop(move3)) {
      if (!this.pockets || this.pockets[this.turn][move3.role] <= 0)
        return false;
      if (move3.role === "pawn" && SquareSet.backranks().has(move3.to))
        return false;
      return this.dropDests(ctx).has(move3.to);
    } else {
      if (move3.promotion === "pawn")
        return false;
      if (move3.promotion === "king" && this.rules !== "antichess")
        return false;
      if (!!move3.promotion !== (this.board.pawn.has(move3.from) && SquareSet.backranks().has(move3.to)))
        return false;
      const dests = this.dests(move3.from, ctx);
      return dests.has(move3.to) || dests.has(normalizeMove(this, move3).to);
    }
  }
  isCheck() {
    const king2 = this.board.kingOf(this.turn);
    return defined2(king2) && this.kingAttackers(king2, opposite(this.turn), this.board.occupied).nonEmpty();
  }
  isEnd(ctx) {
    if (ctx ? ctx.variantEnd : this.isVariantEnd())
      return true;
    return this.isInsufficientMaterial() || !this.hasDests(ctx);
  }
  isCheckmate(ctx) {
    ctx = ctx || this.ctx();
    return !ctx.variantEnd && ctx.checkers.nonEmpty() && !this.hasDests(ctx);
  }
  isStalemate(ctx) {
    ctx = ctx || this.ctx();
    return !ctx.variantEnd && ctx.checkers.isEmpty() && !this.hasDests(ctx);
  }
  outcome(ctx) {
    const variantOutcome = this.variantOutcome(ctx);
    if (variantOutcome)
      return variantOutcome;
    ctx = ctx || this.ctx();
    if (this.isCheckmate(ctx))
      return { winner: opposite(this.turn) };
    else if (this.isInsufficientMaterial() || this.isStalemate(ctx))
      return { winner: void 0 };
    else
      return;
  }
  allDests(ctx) {
    ctx = ctx || this.ctx();
    const d = /* @__PURE__ */ new Map();
    if (ctx.variantEnd)
      return d;
    for (const square2 of this.board[this.turn]) {
      d.set(square2, this.dests(square2, ctx));
    }
    return d;
  }
  play(move3) {
    const turn = this.turn;
    const epSquare = this.epSquare;
    const castling = castlingSide(this, move3);
    this.epSquare = void 0;
    this.halfmoves += 1;
    if (turn === "black")
      this.fullmoves += 1;
    this.turn = opposite(turn);
    if (isDrop(move3)) {
      this.board.set(move3.to, { role: move3.role, color: turn });
      if (this.pockets)
        this.pockets[turn][move3.role]--;
      if (move3.role === "pawn")
        this.halfmoves = 0;
    } else {
      const piece = this.board.take(move3.from);
      if (!piece)
        return;
      let epCapture;
      if (piece.role === "pawn") {
        this.halfmoves = 0;
        if (move3.to === epSquare) {
          epCapture = this.board.take(move3.to + (turn === "white" ? -8 : 8));
        }
        const delta = move3.from - move3.to;
        if (Math.abs(delta) === 16 && 8 <= move3.from && move3.from <= 55) {
          this.epSquare = move3.from + move3.to >> 1;
        }
        if (move3.promotion) {
          piece.role = move3.promotion;
          piece.promoted = !!this.pockets;
        }
      } else if (piece.role === "rook") {
        this.castles.discardRook(move3.from);
      } else if (piece.role === "king") {
        if (castling) {
          const rookFrom = this.castles.rook[turn][castling];
          if (defined2(rookFrom)) {
            const rook2 = this.board.take(rookFrom);
            this.board.set(kingCastlesTo(turn, castling), piece);
            if (rook2)
              this.board.set(rookCastlesTo(turn, castling), rook2);
          }
        }
        this.castles.discardColor(turn);
      }
      if (!castling) {
        const capture = this.board.set(move3.to, piece) || epCapture;
        if (capture)
          this.playCaptureAt(move3.to, capture);
      }
    }
    if (this.remainingChecks) {
      if (this.isCheck())
        this.remainingChecks[turn] = Math.max(this.remainingChecks[turn] - 1, 0);
    }
  }
};
var Chess = class extends Position {
  constructor() {
    super("chess");
  }
  static default() {
    const pos = new this();
    pos.reset();
    return pos;
  }
  static fromSetup(setup) {
    const pos = new this();
    pos.setupUnchecked(setup);
    return pos.validate().map((_) => pos);
  }
  clone() {
    return super.clone();
  }
};
var validEpSquare = (pos, square2) => {
  if (!defined2(square2))
    return;
  const epRank = pos.turn === "white" ? 5 : 2;
  const forward = pos.turn === "white" ? 8 : -8;
  if (squareRank(square2) !== epRank)
    return;
  if (pos.board.occupied.has(square2 + forward))
    return;
  const pawn2 = square2 - forward;
  if (!pos.board.pawn.has(pawn2) || !pos.board[opposite(pos.turn)].has(pawn2))
    return;
  return square2;
};
var legalEpSquare = (pos) => {
  if (!defined2(pos.epSquare))
    return;
  const ctx = pos.ctx();
  const ourPawns = pos.board.pieces(pos.turn, "pawn");
  const candidates = ourPawns.intersect(pawnAttacks(opposite(pos.turn), pos.epSquare));
  for (const candidate of candidates) {
    if (pos.dests(candidate, ctx).has(pos.epSquare))
      return pos.epSquare;
  }
  return;
};
var canCaptureEp = (pos, pawnFrom, ctx) => {
  if (!defined2(pos.epSquare))
    return false;
  if (!pawnAttacks(pos.turn, pawnFrom).has(pos.epSquare))
    return false;
  if (!defined2(ctx.king))
    return true;
  const delta = pos.turn === "white" ? 8 : -8;
  const captured = pos.epSquare - delta;
  return pos.kingAttackers(ctx.king, opposite(pos.turn), pos.board.occupied.toggle(pawnFrom).toggle(captured).with(pos.epSquare)).without(captured).isEmpty();
};
var castlingDest = (pos, side, ctx) => {
  if (!defined2(ctx.king) || ctx.checkers.nonEmpty())
    return SquareSet.empty();
  const rook2 = pos.castles.rook[pos.turn][side];
  if (!defined2(rook2))
    return SquareSet.empty();
  if (pos.castles.path[pos.turn][side].intersects(pos.board.occupied))
    return SquareSet.empty();
  const kingTo = kingCastlesTo(pos.turn, side);
  const kingPath = between(ctx.king, kingTo);
  const occ = pos.board.occupied.without(ctx.king);
  for (const sq of kingPath) {
    if (pos.kingAttackers(sq, opposite(pos.turn), occ).nonEmpty())
      return SquareSet.empty();
  }
  const rookTo = rookCastlesTo(pos.turn, side);
  const after = pos.board.occupied.toggle(ctx.king).toggle(rook2).toggle(rookTo);
  if (pos.kingAttackers(kingTo, opposite(pos.turn), after).nonEmpty())
    return SquareSet.empty();
  return SquareSet.fromSquare(rook2);
};
var pseudoDests = (pos, square2, ctx) => {
  if (ctx.variantEnd)
    return SquareSet.empty();
  const piece = pos.board.get(square2);
  if (!piece || piece.color !== pos.turn)
    return SquareSet.empty();
  let pseudo = attacks(piece, square2, pos.board.occupied);
  if (piece.role === "pawn") {
    let captureTargets = pos.board[opposite(pos.turn)];
    if (defined2(pos.epSquare))
      captureTargets = captureTargets.with(pos.epSquare);
    pseudo = pseudo.intersect(captureTargets);
    const delta = pos.turn === "white" ? 8 : -8;
    const step2 = square2 + delta;
    if (0 <= step2 && step2 < 64 && !pos.board.occupied.has(step2)) {
      pseudo = pseudo.with(step2);
      const canDoubleStep = pos.turn === "white" ? square2 < 16 : square2 >= 64 - 16;
      const doubleStep = step2 + delta;
      if (canDoubleStep && !pos.board.occupied.has(doubleStep)) {
        pseudo = pseudo.with(doubleStep);
      }
    }
    return pseudo;
  } else {
    pseudo = pseudo.diff(pos.board[pos.turn]);
  }
  if (square2 === ctx.king)
    return pseudo.union(castlingDest(pos, "a", ctx)).union(castlingDest(pos, "h", ctx));
  else
    return pseudo;
};
var castlingSide = (pos, move3) => {
  if (isDrop(move3))
    return;
  const delta = move3.to - move3.from;
  if (Math.abs(delta) !== 2 && !pos.board[pos.turn].has(move3.to))
    return;
  if (!pos.board.king.has(move3.from))
    return;
  return delta > 0 ? "h" : "a";
};
var normalizeMove = (pos, move3) => {
  const side = castlingSide(pos, move3);
  if (!side)
    return move3;
  const rookFrom = pos.castles.rook[pos.turn][side];
  return {
    from: move3.from,
    to: defined2(rookFrom) ? rookFrom : move3.to
  };
};

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/compat.js
var chessgroundDests = (pos, opts) => {
  const result = /* @__PURE__ */ new Map();
  const ctx = pos.ctx();
  for (const [from, squares] of pos.allDests(ctx)) {
    if (squares.nonEmpty()) {
      const d = Array.from(squares, makeSquare);
      if (!(opts === null || opts === void 0 ? void 0 : opts.chess960) && from === ctx.king && squareFile(from) === 4) {
        if (squares.has(0))
          d.push("c1");
        else if (squares.has(56))
          d.push("c8");
        if (squares.has(7))
          d.push("g1");
        else if (squares.has(63))
          d.push("g8");
      }
      result.set(makeSquare(from), d);
    }
  }
  return result;
};
var lichessRules = (variant) => {
  switch (variant) {
    case "standard":
    case "chess960":
    case "fromPosition":
      return "chess";
    case "threeCheck":
      return "3check";
    case "kingOfTheHill":
      return "kingofthehill";
    case "racingKings":
      return "racingkings";
    default:
      return variant;
  }
};

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/fen.js
var INITIAL_BOARD_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
var INITIAL_EPD = INITIAL_BOARD_FEN + " w KQkq -";
var INITIAL_FEN = INITIAL_EPD + " 0 1";
var EMPTY_BOARD_FEN = "8/8/8/8/8/8/8/8";
var EMPTY_EPD = EMPTY_BOARD_FEN + " w - -";
var EMPTY_FEN = EMPTY_EPD + " 0 1";
var InvalidFen;
(function(InvalidFen2) {
  InvalidFen2["Fen"] = "ERR_FEN";
  InvalidFen2["Board"] = "ERR_BOARD";
  InvalidFen2["Pockets"] = "ERR_POCKETS";
  InvalidFen2["Turn"] = "ERR_TURN";
  InvalidFen2["Castling"] = "ERR_CASTLING";
  InvalidFen2["EpSquare"] = "ERR_EP_SQUARE";
  InvalidFen2["RemainingChecks"] = "ERR_REMAINING_CHECKS";
  InvalidFen2["Halfmoves"] = "ERR_HALFMOVES";
  InvalidFen2["Fullmoves"] = "ERR_FULLMOVES";
})(InvalidFen || (InvalidFen = {}));
var FenError = class extends Error {
};
var nthIndexOf = (haystack, needle, n) => {
  let index = haystack.indexOf(needle);
  while (n-- > 0) {
    if (index === -1)
      break;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return index;
};
var parseSmallUint = (str) => /^\d{1,4}$/.test(str) ? parseInt(str, 10) : void 0;
var charToPiece = (ch) => {
  const role = charToRole(ch);
  return role && { role, color: ch.toLowerCase() === ch ? "black" : "white" };
};
var parseBoardFen = (boardPart) => {
  const board = Board.empty();
  let rank = 7;
  let file = 0;
  for (let i2 = 0; i2 < boardPart.length; i2++) {
    const c = boardPart[i2];
    if (c === "/" && file === 8) {
      file = 0;
      rank--;
    } else {
      const step2 = parseInt(c, 10);
      if (step2 > 0)
        file += step2;
      else {
        if (file >= 8 || rank < 0)
          return Result.err(new FenError(InvalidFen.Board));
        const square2 = file + rank * 8;
        const piece = charToPiece(c);
        if (!piece)
          return Result.err(new FenError(InvalidFen.Board));
        if (boardPart[i2 + 1] === "~") {
          piece.promoted = true;
          i2++;
        }
        board.set(square2, piece);
        file++;
      }
    }
  }
  if (rank !== 0 || file !== 8)
    return Result.err(new FenError(InvalidFen.Board));
  return Result.ok(board);
};
var parsePockets = (pocketPart) => {
  if (pocketPart.length > 64)
    return Result.err(new FenError(InvalidFen.Pockets));
  const pockets = Material.empty();
  for (const c of pocketPart) {
    const piece = charToPiece(c);
    if (!piece)
      return Result.err(new FenError(InvalidFen.Pockets));
    pockets[piece.color][piece.role]++;
  }
  return Result.ok(pockets);
};
var parseCastlingFen = (board, castlingPart) => {
  let castlingRights = SquareSet.empty();
  if (castlingPart === "-")
    return Result.ok(castlingRights);
  for (const c of castlingPart) {
    const lower = c.toLowerCase();
    const color = c === lower ? "black" : "white";
    const rank = color === "white" ? 0 : 7;
    if ("a" <= lower && lower <= "h") {
      castlingRights = castlingRights.with(squareFromCoords(lower.charCodeAt(0) - "a".charCodeAt(0), rank));
    } else if (lower === "k" || lower === "q") {
      const rooksAndKings = board[color].intersect(SquareSet.backrank(color)).intersect(board.rook.union(board.king));
      const candidate = lower === "k" ? rooksAndKings.last() : rooksAndKings.first();
      castlingRights = castlingRights.with(defined2(candidate) && board.rook.has(candidate) ? candidate : squareFromCoords(lower === "k" ? 7 : 0, rank));
    } else
      return Result.err(new FenError(InvalidFen.Castling));
  }
  if (COLORS.some((color) => SquareSet.backrank(color).intersect(castlingRights).size() > 2)) {
    return Result.err(new FenError(InvalidFen.Castling));
  }
  return Result.ok(castlingRights);
};
var parseRemainingChecks = (part) => {
  const parts = part.split("+");
  if (parts.length === 3 && parts[0] === "") {
    const white = parseSmallUint(parts[1]);
    const black = parseSmallUint(parts[2]);
    if (!defined2(white) || white > 3 || !defined2(black) || black > 3) {
      return Result.err(new FenError(InvalidFen.RemainingChecks));
    }
    return Result.ok(new RemainingChecks(3 - white, 3 - black));
  } else if (parts.length === 2) {
    const white = parseSmallUint(parts[0]);
    const black = parseSmallUint(parts[1]);
    if (!defined2(white) || white > 3 || !defined2(black) || black > 3) {
      return Result.err(new FenError(InvalidFen.RemainingChecks));
    }
    return Result.ok(new RemainingChecks(white, black));
  } else
    return Result.err(new FenError(InvalidFen.RemainingChecks));
};
var parseFen = (fen) => {
  const parts = fen.split(/[\s_]+/);
  const boardPart = parts.shift();
  let board;
  let pockets = Result.ok(void 0);
  if (boardPart.endsWith("]")) {
    const pocketStart = boardPart.indexOf("[");
    if (pocketStart === -1)
      return Result.err(new FenError(InvalidFen.Fen));
    board = parseBoardFen(boardPart.slice(0, pocketStart));
    pockets = parsePockets(boardPart.slice(pocketStart + 1, -1));
  } else {
    const pocketStart = nthIndexOf(boardPart, "/", 7);
    if (pocketStart === -1)
      board = parseBoardFen(boardPart);
    else {
      board = parseBoardFen(boardPart.slice(0, pocketStart));
      pockets = parsePockets(boardPart.slice(pocketStart + 1));
    }
  }
  let turn;
  const turnPart = parts.shift();
  if (!defined2(turnPart) || turnPart === "w")
    turn = "white";
  else if (turnPart === "b")
    turn = "black";
  else
    return Result.err(new FenError(InvalidFen.Turn));
  return board.chain((board2) => {
    const castlingPart = parts.shift();
    const castlingRights = defined2(castlingPart) ? parseCastlingFen(board2, castlingPart) : Result.ok(SquareSet.empty());
    const epPart = parts.shift();
    let epSquare;
    if (defined2(epPart) && epPart !== "-") {
      epSquare = parseSquare(epPart);
      if (!defined2(epSquare))
        return Result.err(new FenError(InvalidFen.EpSquare));
    }
    let halfmovePart = parts.shift();
    let earlyRemainingChecks;
    if (defined2(halfmovePart) && halfmovePart.includes("+")) {
      earlyRemainingChecks = parseRemainingChecks(halfmovePart);
      halfmovePart = parts.shift();
    }
    const halfmoves = defined2(halfmovePart) ? parseSmallUint(halfmovePart) : 0;
    if (!defined2(halfmoves))
      return Result.err(new FenError(InvalidFen.Halfmoves));
    const fullmovesPart = parts.shift();
    const fullmoves = defined2(fullmovesPart) ? parseSmallUint(fullmovesPart) : 1;
    if (!defined2(fullmoves))
      return Result.err(new FenError(InvalidFen.Fullmoves));
    const remainingChecksPart = parts.shift();
    let remainingChecks = Result.ok(void 0);
    if (defined2(remainingChecksPart)) {
      if (defined2(earlyRemainingChecks))
        return Result.err(new FenError(InvalidFen.RemainingChecks));
      remainingChecks = parseRemainingChecks(remainingChecksPart);
    } else if (defined2(earlyRemainingChecks)) {
      remainingChecks = earlyRemainingChecks;
    }
    if (parts.length > 0)
      return Result.err(new FenError(InvalidFen.Fen));
    return pockets.chain((pockets2) => castlingRights.chain((castlingRights2) => remainingChecks.map((remainingChecks2) => {
      return {
        board: board2,
        pockets: pockets2,
        turn,
        castlingRights: castlingRights2,
        remainingChecks: remainingChecks2,
        epSquare,
        halfmoves,
        fullmoves: Math.max(1, fullmoves)
      };
    })));
  });
};

// ../../node_modules/.pnpm/chessops@0.15.1/node_modules/chessops/dist/esm/variant.js
var Crazyhouse = class extends Position {
  constructor() {
    super("crazyhouse");
  }
  reset() {
    super.reset();
    this.pockets = Material.empty();
  }
  setupUnchecked(setup) {
    super.setupUnchecked(setup);
    this.board.promoted = setup.board.promoted.intersect(setup.board.occupied).diff(setup.board.king).diff(setup.board.pawn);
    this.pockets = setup.pockets ? setup.pockets.clone() : Material.empty();
  }
  static default() {
    const pos = new this();
    pos.reset();
    return pos;
  }
  static fromSetup(setup) {
    const pos = new this();
    pos.setupUnchecked(setup);
    return pos.validate().map((_) => pos);
  }
  clone() {
    return super.clone();
  }
  validate() {
    return super.validate().chain((_) => {
      var _a, _b;
      if ((_a = this.pockets) === null || _a === void 0 ? void 0 : _a.count("king")) {
        return Result.err(new PositionError(IllegalSetup.Kings));
      }
      if ((((_b = this.pockets) === null || _b === void 0 ? void 0 : _b.size()) || 0) + this.board.occupied.size() > 64) {
        return Result.err(new PositionError(IllegalSetup.Variant));
      }
      return Result.ok(void 0);
    });
  }
  hasInsufficientMaterial(color) {
    if (!this.pockets)
      return super.hasInsufficientMaterial(color);
    return this.board.occupied.size() + this.pockets.size() <= 3 && this.board.pawn.isEmpty() && this.board.promoted.isEmpty() && this.board.rooksAndQueens().isEmpty() && this.pockets.count("pawn") <= 0 && this.pockets.count("rook") <= 0 && this.pockets.count("queen") <= 0;
  }
  dropDests(ctx) {
    var _a, _b;
    const mask = this.board.occupied.complement().intersect(((_a = this.pockets) === null || _a === void 0 ? void 0 : _a[this.turn].hasNonPawns()) ? SquareSet.full() : ((_b = this.pockets) === null || _b === void 0 ? void 0 : _b[this.turn].hasPawns()) ? SquareSet.backranks().complement() : SquareSet.empty());
    ctx = ctx || this.ctx();
    if (defined2(ctx.king) && ctx.checkers.nonEmpty()) {
      const checker = ctx.checkers.singleSquare();
      if (!defined2(checker))
        return SquareSet.empty();
      return mask.intersect(between(checker, ctx.king));
    } else
      return mask;
  }
};
var Atomic = class extends Position {
  constructor() {
    super("atomic");
  }
  static default() {
    const pos = new this();
    pos.reset();
    return pos;
  }
  static fromSetup(setup) {
    const pos = new this();
    pos.setupUnchecked(setup);
    return pos.validate().map((_) => pos);
  }
  clone() {
    return super.clone();
  }
  validate() {
    if (this.board.occupied.isEmpty())
      return Result.err(new PositionError(IllegalSetup.Empty));
    if (this.board.king.size() > 2)
      return Result.err(new PositionError(IllegalSetup.Kings));
    const otherKing = this.board.kingOf(opposite(this.turn));
    if (!defined2(otherKing))
      return Result.err(new PositionError(IllegalSetup.Kings));
    if (this.kingAttackers(otherKing, this.turn, this.board.occupied).nonEmpty()) {
      return Result.err(new PositionError(IllegalSetup.OppositeCheck));
    }
    if (SquareSet.backranks().intersects(this.board.pawn)) {
      return Result.err(new PositionError(IllegalSetup.PawnsOnBackrank));
    }
    return Result.ok(void 0);
  }
  kingAttackers(square2, attacker, occupied) {
    const attackerKings = this.board.pieces(attacker, "king");
    if (attackerKings.isEmpty() || kingAttacks(square2).intersects(attackerKings)) {
      return SquareSet.empty();
    }
    return super.kingAttackers(square2, attacker, occupied);
  }
  playCaptureAt(square2, captured) {
    super.playCaptureAt(square2, captured);
    this.board.take(square2);
    for (const explode of kingAttacks(square2).intersect(this.board.occupied).diff(this.board.pawn)) {
      const piece = this.board.take(explode);
      if ((piece === null || piece === void 0 ? void 0 : piece.role) === "rook")
        this.castles.discardRook(explode);
      if ((piece === null || piece === void 0 ? void 0 : piece.role) === "king")
        this.castles.discardColor(piece.color);
    }
  }
  hasInsufficientMaterial(color) {
    if (this.board.pieces(opposite(color), "king").isEmpty())
      return false;
    if (this.board[color].diff(this.board.king).isEmpty())
      return true;
    if (this.board[opposite(color)].diff(this.board.king).nonEmpty()) {
      if (this.board.occupied.equals(this.board.bishop.union(this.board.king))) {
        if (!this.board.bishop.intersect(this.board.white).intersects(SquareSet.darkSquares())) {
          return !this.board.bishop.intersect(this.board.black).intersects(SquareSet.lightSquares());
        }
        if (!this.board.bishop.intersect(this.board.white).intersects(SquareSet.lightSquares())) {
          return !this.board.bishop.intersect(this.board.black).intersects(SquareSet.darkSquares());
        }
      }
      return false;
    }
    if (this.board.queen.nonEmpty() || this.board.pawn.nonEmpty())
      return false;
    if (this.board.knight.union(this.board.bishop).union(this.board.rook).size() === 1)
      return true;
    if (this.board.occupied.equals(this.board.knight.union(this.board.king))) {
      return this.board.knight.size() <= 2;
    }
    return false;
  }
  dests(square2, ctx) {
    ctx = ctx || this.ctx();
    let dests = SquareSet.empty();
    for (const to of pseudoDests(this, square2, ctx)) {
      const after = this.clone();
      after.play({ from: square2, to });
      const ourKing = after.board.kingOf(this.turn);
      if (defined2(ourKing) && (!defined2(after.board.kingOf(after.turn)) || after.kingAttackers(ourKing, after.turn, after.board.occupied).isEmpty())) {
        dests = dests.with(to);
      }
    }
    return dests;
  }
  isVariantEnd() {
    return !!this.variantOutcome();
  }
  variantOutcome(_ctx) {
    for (const color of COLORS) {
      if (this.board.pieces(color, "king").isEmpty())
        return { winner: opposite(color) };
    }
    return;
  }
};
var Antichess = class extends Position {
  constructor() {
    super("antichess");
  }
  reset() {
    super.reset();
    this.castles = Castles.empty();
  }
  setupUnchecked(setup) {
    super.setupUnchecked(setup);
    this.castles = Castles.empty();
  }
  static default() {
    const pos = new this();
    pos.reset();
    return pos;
  }
  static fromSetup(setup) {
    const pos = new this();
    pos.setupUnchecked(setup);
    return pos.validate().map((_) => pos);
  }
  clone() {
    return super.clone();
  }
  validate() {
    if (this.board.occupied.isEmpty())
      return Result.err(new PositionError(IllegalSetup.Empty));
    if (SquareSet.backranks().intersects(this.board.pawn)) {
      return Result.err(new PositionError(IllegalSetup.PawnsOnBackrank));
    }
    return Result.ok(void 0);
  }
  kingAttackers(_square, _attacker, _occupied) {
    return SquareSet.empty();
  }
  ctx() {
    const ctx = super.ctx();
    if (defined2(this.epSquare) && pawnAttacks(opposite(this.turn), this.epSquare).intersects(this.board.pieces(this.turn, "pawn"))) {
      ctx.mustCapture = true;
      return ctx;
    }
    const enemy = this.board[opposite(this.turn)];
    for (const from of this.board[this.turn]) {
      if (pseudoDests(this, from, ctx).intersects(enemy)) {
        ctx.mustCapture = true;
        return ctx;
      }
    }
    return ctx;
  }
  dests(square2, ctx) {
    ctx = ctx || this.ctx();
    const dests = pseudoDests(this, square2, ctx);
    const enemy = this.board[opposite(this.turn)];
    return dests.intersect(ctx.mustCapture ? defined2(this.epSquare) && this.board.getRole(square2) === "pawn" ? enemy.with(this.epSquare) : enemy : SquareSet.full());
  }
  hasInsufficientMaterial(color) {
    if (this.board[color].isEmpty())
      return false;
    if (this.board[opposite(color)].isEmpty())
      return true;
    if (this.board.occupied.equals(this.board.bishop)) {
      const weSomeOnLight = this.board[color].intersects(SquareSet.lightSquares());
      const weSomeOnDark = this.board[color].intersects(SquareSet.darkSquares());
      const theyAllOnDark = this.board[opposite(color)].isDisjoint(SquareSet.lightSquares());
      const theyAllOnLight = this.board[opposite(color)].isDisjoint(SquareSet.darkSquares());
      return weSomeOnLight && theyAllOnDark || weSomeOnDark && theyAllOnLight;
    }
    if (this.board.occupied.equals(this.board.knight) && this.board.occupied.size() === 2) {
      return this.board.white.intersects(SquareSet.lightSquares()) !== this.board.black.intersects(SquareSet.darkSquares()) !== (this.turn === color);
    }
    return false;
  }
  isVariantEnd() {
    return this.board[this.turn].isEmpty();
  }
  variantOutcome(ctx) {
    ctx = ctx || this.ctx();
    if (ctx.variantEnd || this.isStalemate(ctx)) {
      return { winner: this.turn };
    }
    return;
  }
};
var KingOfTheHill = class extends Position {
  constructor() {
    super("kingofthehill");
  }
  static default() {
    const pos = new this();
    pos.reset();
    return pos;
  }
  static fromSetup(setup) {
    const pos = new this();
    pos.setupUnchecked(setup);
    return pos.validate().map((_) => pos);
  }
  clone() {
    return super.clone();
  }
  hasInsufficientMaterial(_color) {
    return false;
  }
  isVariantEnd() {
    return this.board.king.intersects(SquareSet.center());
  }
  variantOutcome(_ctx) {
    for (const color of COLORS) {
      if (this.board.pieces(color, "king").intersects(SquareSet.center()))
        return { winner: color };
    }
    return;
  }
};
var ThreeCheck = class extends Position {
  constructor() {
    super("3check");
  }
  reset() {
    super.reset();
    this.remainingChecks = RemainingChecks.default();
  }
  setupUnchecked(setup) {
    var _a;
    super.setupUnchecked(setup);
    this.remainingChecks = ((_a = setup.remainingChecks) === null || _a === void 0 ? void 0 : _a.clone()) || RemainingChecks.default();
  }
  static default() {
    const pos = new this();
    pos.reset();
    return pos;
  }
  static fromSetup(setup) {
    const pos = new this();
    pos.setupUnchecked(setup);
    return pos.validate().map((_) => pos);
  }
  clone() {
    return super.clone();
  }
  hasInsufficientMaterial(color) {
    return this.board.pieces(color, "king").equals(this.board[color]);
  }
  isVariantEnd() {
    return !!this.remainingChecks && (this.remainingChecks.white <= 0 || this.remainingChecks.black <= 0);
  }
  variantOutcome(_ctx) {
    if (this.remainingChecks) {
      for (const color of COLORS) {
        if (this.remainingChecks[color] <= 0)
          return { winner: color };
      }
    }
    return;
  }
};
var racingKingsBoard = () => {
  const board = Board.empty();
  board.occupied = new SquareSet(65535, 0);
  board.promoted = SquareSet.empty();
  board.white = new SquareSet(61680, 0);
  board.black = new SquareSet(3855, 0);
  board.pawn = SquareSet.empty();
  board.knight = new SquareSet(6168, 0);
  board.bishop = new SquareSet(9252, 0);
  board.rook = new SquareSet(16962, 0);
  board.queen = new SquareSet(129, 0);
  board.king = new SquareSet(33024, 0);
  return board;
};
var RacingKings = class extends Position {
  constructor() {
    super("racingkings");
  }
  reset() {
    this.board = racingKingsBoard();
    this.pockets = void 0;
    this.turn = "white";
    this.castles = Castles.empty();
    this.epSquare = void 0;
    this.remainingChecks = void 0;
    this.halfmoves = 0;
    this.fullmoves = 1;
  }
  setupUnchecked(setup) {
    super.setupUnchecked(setup);
    this.castles = Castles.empty();
  }
  static default() {
    const pos = new this();
    pos.reset();
    return pos;
  }
  static fromSetup(setup) {
    const pos = new this();
    pos.setupUnchecked(setup);
    return pos.validate().map((_) => pos);
  }
  clone() {
    return super.clone();
  }
  validate() {
    if (this.isCheck() || this.board.pawn.nonEmpty())
      return Result.err(new PositionError(IllegalSetup.Variant));
    return super.validate();
  }
  dests(square2, ctx) {
    ctx = ctx || this.ctx();
    let dests = SquareSet.empty();
    for (const to of super.dests(square2, ctx)) {
      const move3 = { from: square2, to };
      const after = this.clone();
      after.play(move3);
      if (!after.isCheck())
        dests = dests.with(to);
    }
    return dests;
  }
  hasInsufficientMaterial(_color) {
    return false;
  }
  isVariantEnd() {
    const goal = SquareSet.fromRank(7);
    const inGoal = this.board.king.intersect(goal);
    if (inGoal.isEmpty())
      return false;
    if (this.turn === "white" || inGoal.intersects(this.board.black))
      return true;
    const blackKing = this.board.kingOf("black");
    if (defined2(blackKing)) {
      const occ = this.board.occupied.without(blackKing);
      for (const target of kingAttacks(blackKing).intersect(goal).diff(this.board.black)) {
        if (this.kingAttackers(target, "white", occ).isEmpty())
          return false;
      }
    }
    return true;
  }
  variantOutcome(ctx) {
    if (ctx ? !ctx.variantEnd : !this.isVariantEnd())
      return;
    const goal = SquareSet.fromRank(7);
    const blackInGoal = this.board.pieces("black", "king").intersects(goal);
    const whiteInGoal = this.board.pieces("white", "king").intersects(goal);
    if (blackInGoal && !whiteInGoal)
      return { winner: "black" };
    if (whiteInGoal && !blackInGoal)
      return { winner: "white" };
    return { winner: void 0 };
  }
};
var hordeBoard = () => {
  const board = Board.empty();
  board.occupied = new SquareSet(4294967295, 4294901862);
  board.promoted = SquareSet.empty();
  board.white = new SquareSet(4294967295, 102);
  board.black = new SquareSet(0, 4294901760);
  board.pawn = new SquareSet(4294967295, 16711782);
  board.knight = new SquareSet(0, 1107296256);
  board.bishop = new SquareSet(0, 603979776);
  board.rook = new SquareSet(0, 2164260864);
  board.queen = new SquareSet(0, 134217728);
  board.king = new SquareSet(0, 268435456);
  return board;
};
var Horde = class extends Position {
  constructor() {
    super("horde");
  }
  reset() {
    this.board = hordeBoard();
    this.pockets = void 0;
    this.turn = "white";
    this.castles = Castles.default();
    this.castles.discardColor("white");
    this.epSquare = void 0;
    this.remainingChecks = void 0;
    this.halfmoves = 0;
    this.fullmoves = 1;
  }
  static default() {
    const pos = new this();
    pos.reset();
    return pos;
  }
  static fromSetup(setup) {
    const pos = new this();
    pos.setupUnchecked(setup);
    return pos.validate().map((_) => pos);
  }
  clone() {
    return super.clone();
  }
  validate() {
    if (this.board.occupied.isEmpty())
      return Result.err(new PositionError(IllegalSetup.Empty));
    if (this.board.king.size() !== 1)
      return Result.err(new PositionError(IllegalSetup.Kings));
    const otherKing = this.board.kingOf(opposite(this.turn));
    if (defined2(otherKing) && this.kingAttackers(otherKing, this.turn, this.board.occupied).nonEmpty()) {
      return Result.err(new PositionError(IllegalSetup.OppositeCheck));
    }
    for (const color of COLORS) {
      const backranks = this.board.pieces(color, "king").isEmpty() ? SquareSet.backrank(opposite(color)) : SquareSet.backranks();
      if (this.board.pieces(color, "pawn").intersects(backranks)) {
        return Result.err(new PositionError(IllegalSetup.PawnsOnBackrank));
      }
    }
    return Result.ok(void 0);
  }
  hasInsufficientMaterial(color) {
    if (this.board.pieces(color, "king").nonEmpty())
      return false;
    const oppositeSquareColor = (squareColor) => squareColor === "light" ? "dark" : "light";
    const coloredSquares = (squareColor) => squareColor === "light" ? SquareSet.lightSquares() : SquareSet.darkSquares();
    const hasBishopPair = (side) => {
      const bishops = this.board.pieces(side, "bishop");
      return bishops.intersects(SquareSet.darkSquares()) && bishops.intersects(SquareSet.lightSquares());
    };
    const horde = MaterialSide.fromBoard(this.board, color);
    const hordeBishops = (squareColor) => coloredSquares(squareColor).intersect(this.board.pieces(color, "bishop")).size();
    const hordeBishopColor = hordeBishops("light") >= 1 ? "light" : "dark";
    const hordeNum = horde.pawn + horde.knight + horde.rook + horde.queen + Math.min(hordeBishops("dark"), 2) + Math.min(hordeBishops("light"), 2);
    const pieces = MaterialSide.fromBoard(this.board, opposite(color));
    const piecesBishops = (squareColor) => coloredSquares(squareColor).intersect(this.board.pieces(opposite(color), "bishop")).size();
    const piecesNum = pieces.size();
    const piecesOfRoleNot = (piece) => piecesNum - piece;
    if (hordeNum === 0)
      return true;
    if (hordeNum >= 4) {
      return false;
    }
    if ((horde.pawn >= 1 || horde.queen >= 1) && hordeNum >= 2) {
      return false;
    }
    if (horde.rook >= 1 && hordeNum >= 2) {
      if (!(hordeNum === 2 && horde.rook === 1 && horde.bishop === 1 && piecesOfRoleNot(piecesBishops(hordeBishopColor)) === 1)) {
        return false;
      }
    }
    if (hordeNum === 1) {
      if (piecesNum === 1) {
        return true;
      } else if (horde.queen === 1) {
        return !(pieces.pawn >= 1 || pieces.rook >= 1 || piecesBishops("light") >= 2 || piecesBishops("dark") >= 2);
      } else if (horde.pawn === 1) {
        const pawnSquare = this.board.pieces(color, "pawn").last();
        const promoteToQueen = this.clone();
        promoteToQueen.board.set(pawnSquare, { color, role: "queen" });
        const promoteToKnight = this.clone();
        promoteToKnight.board.set(pawnSquare, { color, role: "knight" });
        return promoteToQueen.hasInsufficientMaterial(color) && promoteToKnight.hasInsufficientMaterial(color);
      } else if (horde.rook === 1) {
        return !(pieces.pawn >= 2 || pieces.rook >= 1 && pieces.pawn >= 1 || pieces.rook >= 1 && pieces.knight >= 1 || pieces.pawn >= 1 && pieces.knight >= 1);
      } else if (horde.bishop === 1) {
        return !// The king can be mated on A1 if there is a pawn/opposite-color-bishop
        // on A2 and an opposite-color-bishop on B1.
        // If black has two or more pawns, white gets the benefit of the doubt;
        // there is an outside chance that white promotes its pawns to
        // opposite-color-bishops and selfmates theirself.
        // Every other case that the king is mated by the bishop requires that
        // black has two pawns or two opposite-color-bishop or a pawn and an
        // opposite-color-bishop.
        // For example a king on A3 can be mated if there is
        // a pawn/opposite-color-bishop on A4, a pawn/opposite-color-bishop on
        // B3, a pawn/bishop/rook/queen on A2 and any other piece on B2.
        (piecesBishops(oppositeSquareColor(hordeBishopColor)) >= 2 || piecesBishops(oppositeSquareColor(hordeBishopColor)) >= 1 && pieces.pawn >= 1 || pieces.pawn >= 2);
      } else if (horde.knight === 1) {
        return !// The king on A1 can be smother mated by a knight on C2 if there is
        // a pawn/knight/bishop on B2, a knight/rook on B1 and any other piece
        // on A2.
        // Moreover, when black has four or more pieces and two of them are
        // pawns, black can promote their pawns and selfmate theirself.
        (piecesNum >= 4 && (pieces.knight >= 2 || pieces.pawn >= 2 || pieces.rook >= 1 && pieces.knight >= 1 || pieces.rook >= 1 && pieces.bishop >= 1 || pieces.knight >= 1 && pieces.bishop >= 1 || pieces.rook >= 1 && pieces.pawn >= 1 || pieces.knight >= 1 && pieces.pawn >= 1 || pieces.bishop >= 1 && pieces.pawn >= 1 || hasBishopPair(opposite(color)) && pieces.pawn >= 1) && (piecesBishops("dark") < 2 || piecesOfRoleNot(piecesBishops("dark")) >= 3) && (piecesBishops("light") < 2 || piecesOfRoleNot(piecesBishops("light")) >= 3));
      }
    } else if (hordeNum === 2) {
      if (piecesNum === 1) {
        return true;
      } else if (horde.knight === 2) {
        return pieces.pawn + pieces.bishop + pieces.knight < 1;
      } else if (hasBishopPair(color)) {
        return !// A king on A1 obstructed by a pawn/bishop on A2 is mated
        // by the bishop pair.
        (pieces.pawn >= 1 || pieces.bishop >= 1 || pieces.knight >= 1 && pieces.rook + pieces.queen >= 1);
      } else if (horde.bishop >= 1 && horde.knight >= 1) {
        return !// A king on A1 obstructed by a pawn/opposite-color-bishop on
        // A2 is mated by a knight on D2 and a bishop on C3.
        (pieces.pawn >= 1 || piecesBishops(oppositeSquareColor(hordeBishopColor)) >= 1 || piecesOfRoleNot(piecesBishops(hordeBishopColor)) >= 3);
      } else {
        return !// A king on A1 obstructed by a pawn/opposite-bishop/knight
        // on A2 and a opposite-bishop/knight on B1 is mated by two
        // bishops on B2 and C3. This position is theoretically
        // achievable even when black has two pawns or when they
        // have a pawn and an opposite color bishop.
        (pieces.pawn >= 1 && piecesBishops(oppositeSquareColor(hordeBishopColor)) >= 1 || pieces.pawn >= 1 && pieces.knight >= 1 || piecesBishops(oppositeSquareColor(hordeBishopColor)) >= 1 && pieces.knight >= 1 || piecesBishops(oppositeSquareColor(hordeBishopColor)) >= 2 || pieces.knight >= 2 || pieces.pawn >= 2);
      }
    } else if (hordeNum === 3) {
      if (horde.knight === 2 && horde.bishop === 1 || horde.knight === 3 || hasBishopPair(color)) {
        return false;
      } else {
        return piecesNum === 1;
      }
    }
    return true;
  }
  isVariantEnd() {
    return this.board.white.isEmpty() || this.board.black.isEmpty();
  }
  variantOutcome(_ctx) {
    if (this.board.white.isEmpty())
      return { winner: "black" };
    if (this.board.black.isEmpty())
      return { winner: "white" };
    return;
  }
};
var setupPosition = (rules, setup) => {
  switch (rules) {
    case "chess":
      return Chess.fromSetup(setup);
    case "antichess":
      return Antichess.fromSetup(setup);
    case "atomic":
      return Atomic.fromSetup(setup);
    case "horde":
      return Horde.fromSetup(setup);
    case "racingkings":
      return RacingKings.fromSetup(setup);
    case "kingofthehill":
      return KingOfTheHill.fromSetup(setup);
    case "3check":
      return ThreeCheck.fromSetup(setup);
    case "crazyhouse":
      return Crazyhouse.fromSetup(setup);
  }
};

// ../lib/src/algo.ts
function isEquivalent(a2, b) {
  if (a2 === b) return true;
  if (typeof a2 !== typeof b) return false;
  if (Array.isArray(a2))
    return Array.isArray(b) && a2.length === b.length && a2.every((x, i2) => isEquivalent(x, b[i2]));
  if (typeof a2 !== "object" || a2 === null || b === null) return false;
  const [aKeys, bKeys] = [Object.keys(a2), Object.keys(b)];
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every((key) => bKeys.includes(key) && isEquivalent(a2[key], b[key]));
}
function isContained(o, sub) {
  if (o === sub || sub === void 0) return true;
  if (typeof o !== typeof sub) return false;
  if (Array.isArray(o))
    return Array.isArray(sub) && o.length === sub.length && o.every((x, i2) => isEquivalent(x, sub[i2]));
  if (typeof o !== "object" || o === null || sub === null) return false;
  const [aKeys, subKeys] = [Object.keys(o), Object.keys(sub)];
  if (aKeys.length < subKeys.length) return false;
  return subKeys.every((key) => aKeys.includes(key) && isContained(o[key], sub[key]));
}

// ../lib/src/game/chess.ts
var fixCrazySan = (san) => san.startsWith("P") ? san.slice(1) : san;
var destsToUcis = (destMap) => Array.from(destMap).flatMap(([orig, dests]) => dests.map((dest) => orig + dest));
var plyToTurn = (ply) => Math.floor((ply - 1) / 2) + 1;
var plyColor = (ply) => ply % 2 === 0 ? "white" : "black";
var capitalize = (color) => color === "white" ? "White" : "Black";
var plyOpponentColor = (ply) => opposite(plyColor(ply));

// ../lib/src/data.ts
var makeKey = (key) => `lichess-${key}`;
var get = (owner, key) => owner[makeKey(key)];
var set = (owner, key, value) => owner[makeKey(key)] = value;

// ../lib/src/game/clock/clockWidget.ts
var formatMs = (msTime) => {
  const date = new Date(Math.max(0, msTime + 500));
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = date.getUTCSeconds();
  return hours > 0 ? hours + ":" + pad(minutes) + ":" + pad(seconds) : minutes + ":" + pad(seconds);
};
function setClockWidget(el, opts) {
  const instance = get(el, "clock");
  if (instance) instance.set(opts);
  else set(el, "clock", new ClockWidget(el, opts));
}
var pad = (x) => (x < 10 ? "0" : "") + x;
var ClockWidget = class {
  constructor(el, opts) {
    this.el = el;
    this.opts = opts;
    this.set = (opts) => {
      this.opts = opts;
      this.target = opts.time * 1e3 + Date.now();
      this.render();
      clearInterval(this.interval);
      if (!opts.pause) this.interval = setInterval(this.render, 1e3);
    };
    this.render = () => {
      if (document.body.contains(this.el)) {
        this.el.textContent = formatMs(this.target - Date.now());
        this.el.classList.toggle("clock--run", !this.opts.pause);
      } else clearInterval(this.interval);
    };
    this.target = opts.time * 1e3 + Date.now();
    if (!opts.pause) this.interval = setInterval(this.render, 1e3);
    this.render();
  }
};

// ../lib/src/permalog.ts
var log = makeLog(
  {
    db: "log--db",
    store: "log",
    version: 3,
    upgrade: (_, store) => store == null ? void 0 : store.clear()
    // blow it all away when we rev version
  },
  parseInt(localStorage.getItem("log.window") || "100")
);
function makeLog(dbInfo, windowSize) {
  var _a, _b;
  let store;
  let resolveReady;
  let lastKey = 0;
  let drift = 1e-3;
  const ready = new Promise((resolve) => resolveReady = resolve);
  (_b = (_a = Error.prototype).toJSON) != null ? _b : _a.toJSON = function() {
    return { [this.name]: this.message, stack: this.stack };
  };
  objectStorage(dbInfo).then(async (s) => {
    store = s;
    resolveReady();
  }).catch((e) => {
    console.error(e);
    deleteObjectStorage(dbInfo);
    resolveReady();
  });
  function stringify(val) {
    return !val || typeof val === "string" ? String(val) : JSON.stringify(val);
  }
  const log2 = (...args) => {
    if (dbInfo.store === "log") console.log(...args);
    const msg = (dbInfo.store === "log" && site.info ? `#${site.info.commit.substring(0, 7)} - ` : "") + args.map(stringify).join(" ");
    let nextKey = Date.now();
    if (nextKey === lastKey) {
      nextKey += drift;
      drift += 1e-3;
    } else {
      drift = 1e-3;
      lastKey = nextKey;
    }
    return ready.then(() => store == null ? void 0 : store.put(nextKey, msg)).catch(console.error);
  };
  log2.clear = async () => {
    await ready;
    await (store == null ? void 0 : store.clear());
    lastKey = 0;
  };
  log2.get = async () => {
    await ready;
    if (!store) return "";
    try {
      const keys2 = await store.list();
      if (windowSize >= 0 && keys2.length > windowSize)
        await store.remove(IDBKeyRange.upperBound(keys2[keys2.length - windowSize], true));
    } catch (e) {
      console.error(e);
      store.clear();
      deleteObjectStorage(dbInfo);
      return "";
    }
    const [keys, vals] = await Promise.all([store.list(), store.getMany()]);
    return keys.map((k, i2) => `${new Date(k).toISOString().replace(/[TZ]/g, " ")}${vals[i2]}`).join("\n");
  };
  return log2;
}

// ../lib/src/socket.ts
var siteSocket;
function wsConnect(url2, version, settings = {}) {
  return siteSocket = new WsSocket(url2, version, settings);
}
function wsDestroy() {
  siteSocket == null ? void 0 : siteSocket.destroy();
  siteSocket = void 0;
}
function wsSign(s) {
  siteSocket == null ? void 0 : siteSocket.sign(s);
}
function wsVersion() {
  var _a;
  return (_a = siteSocket == null ? void 0 : siteSocket.getVersion()) != null ? _a : false;
}
function wsAverageLag() {
  var _a;
  return (_a = siteSocket == null ? void 0 : siteSocket.averageLag) != null ? _a : 0;
}
var isOnline = () => !("onLine" in navigator) || navigator.onLine;
var WsSocket = class {
  constructor(url2, version, settings = {}) {
    this.url = url2;
    this.averageLag = 0;
    this.ackable = new Ackable((t, d, o) => this.send(t, d, o));
    this.lastPingTime = performance.now();
    this.pongCount = 0;
    this.tryOtherUrl = false;
    this.storage = storage.make("surl18", 30 * 60 * 1e3);
    this.resendWhenOpen = [];
    this.baseUrls = document.body.dataset.socketDomains.split(",");
    this.sign = (s) => {
      this._sign = s;
      this.ackable.sign(s);
    };
    this.onOnline = (online) => {
      const cl = document.body.classList;
      cl.toggle("offline", !online);
      cl.toggle("online", online);
      if (pubsub.past("socket.hasConnected")) {
        if (online) document.body.classList.add("reconnected");
        pubsub.emit("socket.online", online);
      }
    };
    this.connect = () => {
      this.destroy();
      this.lastUrl = url(this.options.protocol + "//" + this.nextBaseUrl() + this.url, {
        ...this.settings.params,
        v: this.version === false ? void 0 : this.version
      });
      this.debug("connection attempt to " + this.lastUrl);
      try {
        const ws = this.ws = new WebSocket(this.lastUrl);
        ws.onerror = (e) => this.onError(e);
        ws.onclose = this.onClose;
        ws.onopen = () => {
          this.lastUrl = ws.url;
          this.debug("connected to " + this.lastUrl);
          this.onOnline(true);
          this.onSuccess();
          this.pingNow();
          this.resendWhenOpen.forEach(([t, d, o]) => this.send(t, d, o));
          this.resendWhenOpen = [];
          pubsub.emit("socket.open");
          this.ackable.resend();
        };
        ws.onmessage = (e) => {
          if (e.data === "0") return this.pong();
          const m = JSON.parse(e.data);
          if (m.t === "n") this.pong();
          this.handle(m);
        };
      } catch (e) {
        this.onClose({ code: 4e3, reason: String(e) });
      }
      this.scheduleConnect();
    };
    this.send = (t, d, o = {}, noRetry = false) => {
      const msg = { t };
      if (d !== void 0) {
        if (o.withLag) d.l = Math.round(this.averageLag);
        if (defined(o.millis) && o.millis >= 0) d.s = Math.round(o.millis * 0.1).toString(36);
        msg.d = d;
      }
      if (o.ackable) {
        msg.d = msg.d || {};
        this.ackable.register(t, msg.d);
      }
      const message = JSON.stringify(msg);
      if (t === "racerScore" && o.sign !== this._sign) return;
      if (t === "move" && o.sign !== this._sign) {
        let stack;
        try {
          stack = new Error("Move error").stack.split("\n").join(" / ").replace(/\s+/g, " ");
        } catch (e) {
          stack = `${e.message} ${navigator.userAgent}`;
        }
        if (!stack.includes("round.nvui")) {
          setTimeout(() => {
            if (once(`socket.rep.${Math.round(Date.now() / 1e3 / 3600 / 3)}`))
              this.send("rep", { n: `soc: ${message} ${stack}` });
            else wsDestroy();
          }, 1e4);
        }
      }
      this.debug("send " + message);
      if (!this.ws || this.ws.readyState === WebSocket.CONNECTING) {
        if (!noRetry) this.resendWhenOpen.push([t, msg.d, o]);
      } else this.ws.send(message);
    };
    this.scheduleConnect = (delay = this.options.pongTimeout) => {
      if (this.options.idle) delay = 10 * 1e3 + Math.random() * 10 * 1e3;
      clearTimeout(this.pingSchedule);
      clearTimeout(this.connectSchedule);
      this.connectSchedule = setTimeout(() => {
        var _a, _b, _c, _d;
        this.onOnline(false);
        if (isOnline()) $("#network-status").text((_b = (_a = i18n == null ? void 0 : i18n.site) == null ? void 0 : _a.reconnecting) != null ? _b : "Reconnecting");
        else $("#network-status").text((_d = (_c = i18n == null ? void 0 : i18n.site) == null ? void 0 : _c.noNetwork) != null ? _d : "Offline");
        this.tryOtherUrl = true;
        this.connect();
      }, delay);
    };
    this.schedulePing = (delay) => {
      clearTimeout(this.pingSchedule);
      this.pingSchedule = setTimeout(this.pingNow, delay);
    };
    this.pingNow = () => {
      clearTimeout(this.pingSchedule);
      clearTimeout(this.connectSchedule);
      const pingData = this.options.isAuth && this.pongCount % 10 === 2 ? JSON.stringify({
        t: "p",
        l: Math.round(0.1 * this.averageLag)
      }) : "p";
      try {
        this.ws.send(pingData);
        this.lastPingTime = performance.now();
      } catch (e) {
        this.debug(e, true);
      }
      this.scheduleConnect();
    };
    this.computePingDelay = () => this.options.pingDelay + (this.options.idle ? 1e3 : 0);
    this.pong = () => {
      clearTimeout(this.connectSchedule);
      this.schedulePing(this.computePingDelay());
      const currentLag = Math.min(performance.now() - this.lastPingTime, 1e4);
      this.pongCount++;
      const mix = this.pongCount > 4 ? 0.1 : 1 / this.pongCount;
      this.averageLag += mix * (currentLag - this.averageLag);
      pubsub.emit("socket.lag", this.averageLag);
    };
    this.handle = (m, retries = 10) => {
      var _a, _b;
      if (m.v && this.version !== false) {
        if (m.v <= this.version) {
          this.debug("already has event " + m.v);
          return;
        }
        if (m.v > this.version + 1) {
          if (retries > 0) {
            console.debug("version gap, retrying", m.v, this.version, retries);
            setTimeout(() => this.handle(m, retries - 1), 200);
          } else {
            log(`${window.location.pathname}: version incoming ${m.v} vs current ${this.version}`);
            site.reload();
          }
          return;
        }
        this.version = m.v;
      }
      switch (m.t || false) {
        case false:
          break;
        case "resync":
          setTimeout(() => site.reload("lila-ws resync"), 500);
          break;
        case "ack":
          this.ackable.onServerAck(m.d);
          break;
        case "batch":
          m.d.forEach(this.handle);
          break;
        default:
          if (!((_b = (_a = this.settings).receive) == null ? void 0 : _b.call(_a, m.t, m.d))) {
            if (this.settings.events[m.t]) {
              if (this.settings.events[m.t](m.d || null, m)) {
                return;
              }
            }
            pubsub.emit("socket.in." + m.t, m.d, m);
          }
      }
    };
    this.debug = (msg, always = false) => {
      if (always || this.options.debug) console.debug(msg);
    };
    this.destroy = () => {
      clearTimeout(this.pingSchedule);
      clearTimeout(this.connectSchedule);
      this.disconnect();
      this.ws = void 0;
    };
    this.disconnect = () => {
      const ws = this.ws;
      if (ws) {
        this.debug("Disconnect");
        ws.onerror = ws.onclose = ws.onopen = ws.onmessage = () => {
        };
        ws.close();
      }
    };
    this.onError = (e) => {
      this.options.debug = true;
      this.debug(`error: ${e} ${JSON.stringify(e)}`);
    };
    this.onClose = (e) => {
      pubsub.emit("socket.close");
      if (this.ws) {
        this.debug("Will autoreconnect in " + this.options.autoReconnectDelay);
        this.scheduleConnect(this.options.autoReconnectDelay);
      }
      if (e.wasClean && e.code < 1002) return;
      if (isOnline()) this.tryOtherUrl = true;
      clearTimeout(this.pingSchedule);
    };
    this.onSuccess = () => {
      if (pubsub.past("socket.hasConnected")) return;
      pubsub.complete("socket.hasConnected");
      let disconnectTimeout;
      idleTimer(
        10 * 60 * 1e3,
        () => {
          this.options.idle = true;
          disconnectTimeout = setTimeout(this.destroy, 2 * 60 * 60 * 1e3);
        },
        () => {
          this.options.idle = false;
          if (this.ws) clearTimeout(disconnectTimeout);
          else if (this.options.reloadOnResume) location.reload();
        }
      );
    };
    this.nextBaseUrl = () => {
      let url2 = this.storage.get();
      if (!url2 || !this.baseUrls.includes(url2)) {
        url2 = this.baseUrls[Math.floor(Math.random() * this.baseUrls.length)];
        this.storage.set(url2);
      } else if (this.tryOtherUrl) {
        const i2 = this.baseUrls.findIndex((u) => u === url2);
        url2 = this.baseUrls[(i2 + 1) % this.baseUrls.length];
        this.storage.set(url2);
      }
      this.tryOtherUrl = false;
      return url2;
    };
    this.pingInterval = () => this.computePingDelay() + this.averageLag;
    this.getVersion = () => this.version;
    this.options = {
      idle: false,
      debug: false,
      pongTimeout: 9e3,
      autoReconnectDelay: 3500,
      protocol: location.protocol === "https:" ? "wss:" : "ws:",
      isAuth: !!myUserId(),
      ...settings.options,
      pingDelay: 2500
    };
    this.settings = {
      receive: settings.receive,
      events: settings.events || {},
      params: {
        sri: site.sri,
        from: "website",
        ...settings.params
      }
    };
    this.version = version;
    pubsub.on("socket.send", this.send);
    this.connect();
  }
};
var Ackable = class {
  constructor(send) {
    this.send = send;
    this.currentId = 1;
    // increment with each ackable message sent
    this.messages = [];
    this.sign = (s) => this._sign = s;
    this.resend = () => {
      const resendCutoff = performance.now() - 2500;
      this.messages.forEach((m) => {
        if (m.at < resendCutoff) this.send(m.t, m.d, { sign: this._sign });
      });
    };
    this.register = (t, d) => {
      d.a = this.currentId++;
      this.messages.push({
        t,
        d,
        at: performance.now()
      });
    };
    this.onServerAck = (id) => {
      this.messages = this.messages.filter((m) => m.d.a !== id);
    };
    setInterval(this.resend, 1200);
  }
};

// ../lib/src/pointer.ts
function addPointerListeners(el, listeners) {
  var _a;
  const { click, hold } = listeners;
  const g = { timer: 0, y: 0 };
  const holdDuration = (_a = listeners.holdDuration) != null ? _a : 500;
  const reset = (e) => {
    clearTimeout(g.timer);
    el.releasePointerCapture(e.pointerId);
    el.removeEventListener("pointermove", pointermove);
    g.y = g.timer = 0;
  };
  const pointerdown = (e) => {
    g.y = e.clientY;
    g.timer = window.setTimeout(() => {
      if (!hold) return;
      if (hold === "click") click == null ? void 0 : click(e);
      else hold(e);
      reset(e);
    }, holdDuration);
    el.addEventListener("pointermove", pointermove, { passive: false });
  };
  const pointermove = (e) => {
    const dy = e.clientY - g.y;
    if (Math.abs(dy) > 12) return reset(e);
  };
  const pointerup = (e) => {
    if (g.timer && click) click(e);
    reset(e);
    e.preventDefault();
  };
  el.addEventListener("pointerup", pointerup, { passive: false });
  el.addEventListener("pointerdown", pointerdown, { passive: true });
  el.addEventListener("pointercancel", reset, { passive: true });
  if (isTouchDevice() && hold) {
    el.addEventListener("contextmenu", (e) => e.preventDefault(), { passive: false });
  }
}

// ../lib/src/view/cmn-toggle.ts
var cmnToggleProp = (opts) => cmnToggle({
  ...opts,
  checked: opts.prop(),
  change: (v) => opts.prop(v)
});
var cmnToggle = (opts) => h("span.cmn-toggle", { attrs: { role: "button" } }, [
  h(`input#cmn-tg-${opts.id}`, {
    attrs: { type: "checkbox", checked: opts.checked, disabled: !!opts.disabled },
    on: {
      click: blurIfPrimaryClick
    },
    props: defined(opts.propsChecked) ? { checked: opts.propsChecked } : void 0,
    hook: bind("change", (e) => opts.change(e.target.checked), opts.redraw)
  }),
  h("label", { attrs: { for: `cmn-tg-${opts.id}` } })
]);
var cmnToggleWrapProp = (opts) => cmnToggleWrap({
  ...opts,
  checked: opts.prop(),
  change: (v) => opts.prop(v)
});
var cmnToggleWrap = (opts) => h("label.cmn-toggle-wrap", opts.title ? { attrs: { title: opts.title } } : {}, [
  cmnToggle({ ...opts, title: void 0 }),
  opts.name
]);

// ../lib/src/view/boardMenu.ts
var toggleButton = (toggle2, title) => h("button.fbt.board-menu-toggle-btn", {
  class: { active: toggle2() },
  attrs: { title, "data-icon": licon.Hamburger },
  hook: onInsert(
    (el) => addPointerListeners(el, {
      click: (e) => {
        toggle2.toggle();
        blurIfPrimaryClick(e);
      }
    })
  )
});
var boardMenu = (redraw, toggle2, content) => toggle2() ? h(
  "div.board-menu",
  { hook: onInsert(onClickAway(() => toggle2(false))) },
  content(new BoardMenu(redraw))
) : void 0;
var BoardMenu = class {
  constructor(redraw) {
    this.redraw = redraw;
    // The simplification collides with our TS config.
    // oxlint-disable-next-line no-inferrable-types
    this.anonymous = !myUserId();
    this.flip = (name, active, onChange2) => h(
      "button.button.text",
      {
        class: { active },
        attrs: { title: "Hotkey: f", ...dataIcon(licon.ChasingArrows) },
        hook: onInsert((el) => addPointerListeners(el, { click: onChange2 }))
      },
      name
    );
    this.zenMode = (enabled = true) => cmnToggleWrap({
      id: "zen",
      name: i18n.preferences.zenMode,
      checked: $("body").hasClass("zen"),
      change: () => pubsub.emit("zen"),
      disabled: !enabled,
      redraw: this.redraw
    });
    this.voiceInput = (toggle2, enabled = true) => cmnToggleWrapProp({
      id: "voice",
      name: i18n.preferences.inputMovesWithVoice,
      prop: toggle2,
      title: this.anonymous ? "Must be logged in" : "",
      disabled: this.anonymous || !enabled,
      redraw: this.redraw
    });
    this.keyboardInput = (toggle2, enabled = true) => cmnToggleWrapProp({
      id: "keyboard",
      name: i18n.preferences.inputMovesWithTheKeyboard,
      prop: toggle2,
      title: this.anonymous ? "Must be logged in" : "",
      disabled: this.anonymous || !enabled,
      redraw: this.redraw
    });
    this.blindfold = (toggle2, enabled = true) => cmnToggleWrapProp({
      id: "blindfold",
      name: i18n.preferences.blindfold,
      prop: toggle2,
      disabled: !enabled,
      redraw: this.redraw
    });
    this.confirmMove = (toggle2, enabled = true) => cmnToggleWrapProp({
      id: "confirmmove",
      name: i18n.preferences.moveConfirmation,
      prop: toggle2,
      disabled: !enabled,
      redraw: this.redraw
    });
  }
};

// ../lib/src/view/controls.ts
function enter(effect) {
  return (e) => {
    if (e instanceof KeyboardEvent && e.key === "Enter") effect(e.target);
  };
}
function rangeConfig(read2, write2) {
  return {
    ...onInsert((el) => {
      el.value = String(read2());
      el.addEventListener("input", () => write2(parseInt(el.value)));
      el.addEventListener("mouseout", () => el.blur());
    }),
    update: (_, v) => {
      v.elm.value = `${read2()}`;
    }
  };
}
var boolPrefXhrToggle = (prefKey, val, effect = site.reload) => toggle(val, async (v) => {
  await text(`/pref/${prefKey}`, { method: "post", body: form({ [prefKey]: v ? "1" : "0" }) });
  effect();
});
var pathAttrs = [
  {
    "stroke-width": 3.779,
    d: "m21.78 12.64c-1.284 8.436 8.943 12.7 14.54 17.61 3 2.632 4.412 4.442 5.684 7.93"
  },
  {
    "stroke-width": 4.157,
    d: "m43.19 36.32c2.817-1.203 6.659-5.482 5.441-7.623-2.251-3.957-8.883-14.69-11.89-19.73-0.4217-0.7079-0.2431-1.835 0.5931-3.3 1.358-2.38 1.956-5.628 1.956-5.628"
  },
  {
    "stroke-width": 4.535,
    d: "m37.45 2.178s-3.946 0.6463-6.237 2.234c-0.5998 0.4156-2.696 0.7984-3.896 0.6388-17.64-2.345-29.61 14.08-25.23 27.34 4.377 13.26 22.54 25.36 39.74 8.666"
  }
];
var spinnerHtml = `<div class="spinner" aria-label="loading"><svg viewBox="-2 -2 54 54"><g mask="url(#spinner-mask)" fill="none"> ${pathAttrs.map(
  (a2, i2) => `<path id="${String.fromCharCode(97 + i2)}" stroke-width="${a2["stroke-width"]}" d="${a2.d}"/>`
)}
      </g>
    </svg>
  </div>`;
var spinnerVdom = (box = "-2 -2 54 54") => h("div.spinner", { "aria-label": "loading" }, [
  h("svg", { attrs: { viewBox: box } }, [
    h(
      "g",
      { attrs: { mask: "url(#spinner-mask)", fill: "none" } },
      pathAttrs.map((attrs) => h("path", { attrs }))
    )
  ])
]);

// ../lib/src/view/snabbdomElements.ts
var VNODE_DATA_KEYS = /* @__PURE__ */ new Set([
  "props",
  "attrs",
  "class",
  "dataset",
  "on",
  "attachData",
  "hook",
  "key",
  "ns",
  "fn",
  "args"
]);
var MAX_CHILDREN_NEST_LEVEL = 5;
function movePropsToAttrs(data) {
  if (data == null) return null;
  let next = null;
  let attrs = null;
  for (const key of Object.keys(data)) {
    if (VNODE_DATA_KEYS.has(key)) continue;
    const value = data[key];
    if (!isAttrValue(value)) continue;
    if (next === null || attrs === null) {
      attrs = { ...data.attrs };
      next = { ...data, attrs };
    }
    attrs[key] = value;
    delete next[key];
  }
  return next != null ? next : data;
}
function isAttrValue(value) {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}
function isVNode(value) {
  return value !== null && typeof value === "object" && ("sel" in value || "text" in value || "children" in value);
}
function isVNodeData(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) && !isVNode(value);
}
function isSelector(value) {
  return typeof value === "string" && (value.startsWith(".") || value.startsWith("#") || value.startsWith("["));
}
function normalizeArgs(a2, b) {
  if (b !== void 0) {
    if (!isVNodeData(a2) && a2 !== null) {
      throw new TypeError(
        "Invalid arguments: when passing 2 arguments, the first must be VNodeDataExtended or null"
      );
    }
    return [a2, b];
  }
  if (isVNodeData(a2) || a2 === null) {
    return [a2, []];
  }
  return [{}, a2 != null ? a2 : []];
}
function makeTag(tag, defaultData) {
  return makeExoticTag(tag, defaultData);
}
function makeExoticTag(tag, defaultData) {
  function tagFn(a2, b, c) {
    const [sel, data, children] = isSelector(a2) ? [`${tag}${a2}`, ...normalizeArgs(b, c)] : [tag, ...normalizeArgs(a2, b)];
    return h(
      sel,
      movePropsToAttrs({ ...defaultData, ...data }),
      Array.isArray(children) ? children.flat(MAX_CHILDREN_NEST_LEVEL) : children
    );
  }
  return tagFn;
}
var div = makeTag("div");
var p = makeTag("p");
var i = makeTag("i");
var button = makeTag("button");
var span = makeTag("span");
var strong = makeTag("strong");
var small = makeTag("small");
var time = makeTag("time");
var label = makeTag("label");
var main = makeTag("main");
var ol = makeTag("ol");
var ul = makeTag("ul");
var li = makeTag("li");
var kbd = makeTag("kbd");
var h1 = makeTag("h1");
var h2 = makeTag("h2");
var form2 = makeTag("form");
var select = makeTag("select");
var option = makeTag("option");
var table = makeTag("table");
var thead = makeTag("thead");
var tbody = makeTag("tbody");
var tr = makeTag("tr");
var th = makeTag("th");
var td = makeTag("td");
var canvas = makeTag("canvas");
var a = (href) => makeTag("a", { href });
var input = (type) => makeTag("input", { type });
var textarea = (rows, cols) => makeTag("textarea", { rows, cols });

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/types.js
var colors = ["white", "black"];
var files = ["a", "b", "c", "d", "e", "f", "g", "h"];
var ranks = ["1", "2", "3", "4", "5", "6", "7", "8"];

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/util.js
var invRanks = [...ranks].reverse();
var allKeys = files.flatMap((f) => ranks.map((r) => f + r));
var pos2key = (pos) => pos.every((x) => x >= 0 && x <= 7) ? allKeys[8 * pos[0] + pos[1]] : void 0;
var pos2keyUnsafe = (pos) => pos2key(pos);
var key2pos = (k) => [k.charCodeAt(0) - 97, k.charCodeAt(1) - 49];
var uciToMove = (uci) => {
  if (!uci)
    return void 0;
  if (uci[1] === "@")
    return [uci.slice(2, 4)];
  return [uci.slice(0, 2), uci.slice(2, 4)];
};
var allPos = allKeys.map(key2pos);
var allPosAndKey = allKeys.map((key, i2) => ({ key, pos: allPos[i2] }));
function memo(f) {
  let v;
  const ret = () => {
    if (v === void 0)
      v = f();
    return v;
  };
  ret.clear = () => {
    v = void 0;
  };
  return ret;
}
var timer = () => {
  let startAt;
  return {
    start() {
      startAt = performance.now();
    },
    cancel() {
      startAt = void 0;
    },
    stop() {
      if (!startAt)
        return 0;
      const time2 = performance.now() - startAt;
      startAt = void 0;
      return time2;
    }
  };
};
var opposite2 = (c) => c === "white" ? "black" : "white";
var distanceSq = (pos1, pos2) => (pos1[0] - pos2[0]) ** 2 + (pos1[1] - pos2[1]) ** 2;
var samePiece = (p1, p2) => p1.role === p2.role && p1.color === p2.color;
var samePos = (p1, p2) => p1[0] === p2[0] && p1[1] === p2[1];
var posToTranslate = (bounds) => (pos, asWhite) => [
  (asWhite ? pos[0] : 7 - pos[0]) * bounds.width / 8,
  (asWhite ? 7 - pos[1] : pos[1]) * bounds.height / 8
];
var translate = (el, pos) => {
  el.style.transform = `translate(${pos[0]}px,${pos[1]}px)`;
};
var translateAndScale = (el, pos, scale = 1) => {
  el.style.transform = `translate(${pos[0]}px,${pos[1]}px) scale(${scale})`;
};
var setVisible = (el, v) => {
  el.style.display = v ? "" : "none";
};
var eventPosition = (e) => {
  var _a;
  if (e.clientX || e.clientX === 0)
    return [e.clientX, e.clientY];
  if ((_a = e.targetTouches) == null ? void 0 : _a[0])
    return [e.targetTouches[0].clientX, e.targetTouches[0].clientY];
  return void 0;
};
var isFireMac = memo(() => !("ontouchstart" in window) && ["macintosh", "firefox"].every((x) => navigator.userAgent.toLowerCase().includes(x)));
var isRightButton = (e) => e.button === 2 && !(e.ctrlKey && isFireMac());
var createEl = (tagName2, className) => {
  const el = document.createElement(tagName2);
  if (className)
    el.className = className;
  return el;
};
function computeSquareCenter(key, asWhite, bounds) {
  const pos = key2pos(key);
  if (!asWhite) {
    pos[0] = 7 - pos[0];
    pos[1] = 7 - pos[1];
  }
  return [
    bounds.left + bounds.width * pos[0] / 8 + bounds.width / 16,
    bounds.top + bounds.height * (7 - pos[1]) / 8 + bounds.height / 16
  ];
}
var diff = (a2, b) => Math.abs(a2 - b);
var knightDir = (x1, y1, x2, y2) => diff(x1, x2) * diff(y1, y2) === 2;
var rookDir = (x1, y1, x2, y2) => x1 === x2 !== (y1 === y2);
var bishopDir = (x1, y1, x2, y2) => diff(x1, x2) === diff(y1, y2) && x1 !== x2;
var queenDir = (x1, y1, x2, y2) => rookDir(x1, y1, x2, y2) || bishopDir(x1, y1, x2, y2);
var kingDirNonCastling = (x1, y1, x2, y2) => Math.max(diff(x1, x2), diff(y1, y2)) === 1;
var pawnDirCapture = (x1, y1, x2, y2, isDirectionUp) => diff(x1, x2) === 1 && y2 === y1 + (isDirectionUp ? 1 : -1);
var pawnDirAdvance = (x1, y1, x2, y2, isDirectionUp) => {
  const step2 = isDirectionUp ? 1 : -1;
  return x1 === x2 && (y2 === y1 + step2 || // allow 2 squares from first two ranks, for horde
  y2 === y1 + 2 * step2 && (isDirectionUp ? y1 <= 1 : y1 >= 6));
};
var squaresBetween = (x1, y1, x2, y2) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx && dy && Math.abs(dx) !== Math.abs(dy))
    return [];
  const stepX = Math.sign(dx), stepY = Math.sign(dy);
  const squares = [];
  let x = x1 + stepX, y = y1 + stepY;
  while (x !== x2 || y !== y2) {
    squares.push([x, y]);
    x += stepX;
    y += stepY;
  }
  return squares.map(pos2key).filter((k) => k !== void 0);
};
var adjacentSquares = (square2) => {
  const pos = key2pos(square2);
  const adjacentSquares2 = [];
  if (pos[0] > 0)
    adjacentSquares2.push([pos[0] - 1, pos[1]]);
  if (pos[0] < 7)
    adjacentSquares2.push([pos[0] + 1, pos[1]]);
  return adjacentSquares2.map(pos2key).filter((k) => k !== void 0);
};
var squareShiftedVertically = (square2, delta) => {
  const pos = key2pos(square2);
  pos[1] += delta;
  return pos2key(pos);
};

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/anim.js
var anim = (mutation, state) => state.animation.enabled ? animate(mutation, state) : render(mutation, state);
function render(mutation, state) {
  const result = mutation(state);
  state.dom.redraw();
  return result;
}
var makePiece = (key, piece) => ({
  key,
  pos: key2pos(key),
  piece
});
var closer = (piece, pieces) => pieces.sort((p1, p2) => distanceSq(piece.pos, p1.pos) - distanceSq(piece.pos, p2.pos))[0];
function computePlan(prevPieces, current) {
  const anims = /* @__PURE__ */ new Map(), animedOrigs = [], fadings = /* @__PURE__ */ new Map(), missings = [], news = [], prePieces = /* @__PURE__ */ new Map();
  let curP, preP, vector;
  for (const [k, p2] of prevPieces) {
    prePieces.set(k, makePiece(k, p2));
  }
  for (const key of allKeys) {
    curP = current.pieces.get(key);
    preP = prePieces.get(key);
    if (curP) {
      if (preP) {
        if (!samePiece(curP, preP.piece)) {
          missings.push(preP);
          news.push(makePiece(key, curP));
        }
      } else
        news.push(makePiece(key, curP));
    } else if (preP)
      missings.push(preP);
  }
  for (const newP of news) {
    preP = closer(newP, missings.filter((p2) => samePiece(newP.piece, p2.piece)));
    if (preP) {
      vector = [preP.pos[0] - newP.pos[0], preP.pos[1] - newP.pos[1]];
      anims.set(newP.key, vector.concat(vector));
      animedOrigs.push(preP.key);
    }
  }
  for (const p2 of missings) {
    if (!animedOrigs.includes(p2.key))
      fadings.set(p2.key, p2.piece);
  }
  return {
    anims,
    fadings
  };
}
function step(state, now) {
  const cur = state.animation.current;
  if (cur === void 0) {
    if (!state.dom.destroyed)
      state.dom.redrawNow();
    return;
  }
  const rest = 1 - (now - cur.start) * cur.frequency;
  if (rest <= 0) {
    state.animation.current = void 0;
    state.dom.redrawNow();
  } else {
    const ease = easing(rest);
    for (const cfg of cur.plan.anims.values()) {
      cfg[2] = cfg[0] * ease;
      cfg[3] = cfg[1] * ease;
    }
    state.dom.redrawNow(true);
    requestAnimationFrame((now2 = performance.now()) => step(state, now2));
  }
}
function animate(mutation, state) {
  const prevPieces = new Map(state.pieces);
  const result = mutation(state);
  const plan = computePlan(prevPieces, state);
  if (plan.anims.size || plan.fadings.size) {
    const alreadyRunning = state.animation.current && state.animation.current.start;
    state.animation.current = {
      start: performance.now(),
      frequency: 1 / state.animation.duration,
      plan
    };
    if (!alreadyRunning)
      step(state, performance.now());
  } else {
    state.dom.redraw();
  }
  return result;
}
var easing = (t) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/premove.js
var pawn = (ctx) => diff(ctx.orig.pos[0], ctx.dest.pos[0]) <= 1 && (diff(ctx.orig.pos[0], ctx.dest.pos[0]) === 1 ? ctx.dest.pos[1] === ctx.orig.pos[1] + (ctx.color === "white" ? 1 : -1) : pawnDirAdvance(...ctx.orig.pos, ...ctx.dest.pos, ctx.color === "white"));
var knight = (ctx) => knightDir(...ctx.orig.pos, ...ctx.dest.pos);
var bishop = (ctx) => bishopDir(...ctx.orig.pos, ...ctx.dest.pos);
var rook = (ctx) => rookDir(...ctx.orig.pos, ...ctx.dest.pos);
var queen = (ctx) => bishop(ctx) || rook(ctx);
var king = (ctx) => kingDirNonCastling(...ctx.orig.pos, ...ctx.dest.pos) || ctx.orig.pos[1] === ctx.dest.pos[1] && ctx.orig.pos[1] === (ctx.color === "white" ? 0 : 7) && (ctx.orig.pos[0] === 4 && (ctx.dest.pos[0] === 2 && ctx.rookFilesFriendlies.includes(0) || ctx.dest.pos[0] === 6 && ctx.rookFilesFriendlies.includes(7)) || ctx.rookFilesFriendlies.includes(ctx.dest.pos[0]));
var mobilityByRole = { pawn, knight, bishop, rook, queen, king };
function premove(state, key) {
  const pieces = state.pieces;
  const piece = pieces.get(key);
  if (!piece || piece.color === state.turnColor)
    return [];
  const color = piece.color, friendlies = new Map([...pieces].filter(([_, p2]) => p2.color === color)), enemies = new Map([...pieces].filter(([_, p2]) => p2.color === opposite2(color))), orig = { key, pos: key2pos(key) }, mobility = (ctx) => mobilityByRole[piece.role](ctx) && state.premovable.additionalPremoveRequirements(ctx), partialCtx = {
    orig,
    role: piece.role,
    allPieces: pieces,
    friendlies,
    enemies,
    color,
    rookFilesFriendlies: Array.from(pieces).filter(([k, p2]) => k[1] === (color === "white" ? "1" : "8") && p2.color === color && p2.role === "rook").map(([k]) => key2pos(k)[0]),
    lastMove: state.lastMove
  };
  return allPosAndKey.filter((dest) => mobility({ ...partialCtx, dest })).map((pk) => pk.key);
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/board.js
function callUserFunction(f, ...args) {
  if (f)
    setTimeout(() => f(...args), 1);
}
function toggleOrientation(state) {
  state.orientation = opposite2(state.orientation);
  state.animation.current = state.draggable.current = state.selected = void 0;
}
function setPieces(state, pieces) {
  for (const [key, piece] of pieces) {
    if (piece)
      state.pieces.set(key, piece);
    else
      state.pieces.delete(key);
  }
}
function setCheck(state, color) {
  state.check = void 0;
  if (color === true)
    color = state.turnColor;
  if (color)
    for (const [k, p2] of state.pieces) {
      if (p2.role === "king" && p2.color === color) {
        state.check = k;
      }
    }
}
function setPremove(state, orig, dest, meta) {
  unsetPredrop(state);
  state.premovable.current = [orig, dest];
  callUserFunction(state.premovable.events.set, orig, dest, meta);
}
function unsetPremove(state) {
  if (state.premovable.current) {
    state.premovable.current = void 0;
    callUserFunction(state.premovable.events.unset);
  }
}
function setPredrop(state, role, key) {
  unsetPremove(state);
  state.predroppable.current = { role, key };
  callUserFunction(state.predroppable.events.set, role, key);
}
function unsetPredrop(state) {
  const pd = state.predroppable;
  if (pd.current) {
    pd.current = void 0;
    callUserFunction(pd.events.unset);
  }
}
function tryAutoCastle(state, orig, dest) {
  if (!state.autoCastle)
    return false;
  const king2 = state.pieces.get(orig);
  if (!king2 || king2.role !== "king")
    return false;
  const origPos = key2pos(orig);
  const destPos = key2pos(dest);
  if (origPos[1] !== 0 && origPos[1] !== 7 || origPos[1] !== destPos[1])
    return false;
  if (origPos[0] === 4 && !state.pieces.has(dest)) {
    if (destPos[0] === 6)
      dest = pos2keyUnsafe([7, destPos[1]]);
    else if (destPos[0] === 2)
      dest = pos2keyUnsafe([0, destPos[1]]);
  }
  const rook2 = state.pieces.get(dest);
  if (!rook2 || rook2.color !== king2.color || rook2.role !== "rook")
    return false;
  state.pieces.delete(orig);
  state.pieces.delete(dest);
  if (origPos[0] < destPos[0]) {
    state.pieces.set(pos2keyUnsafe([6, destPos[1]]), king2);
    state.pieces.set(pos2keyUnsafe([5, destPos[1]]), rook2);
  } else {
    state.pieces.set(pos2keyUnsafe([2, destPos[1]]), king2);
    state.pieces.set(pos2keyUnsafe([3, destPos[1]]), rook2);
  }
  return true;
}
function tryEnPassant(state, orig, dest) {
  const origPiece = state.pieces.get(orig);
  if (!origPiece || origPiece.role !== "pawn")
    return void 0;
  const origPos = key2pos(orig);
  const destPos = key2pos(dest);
  if (origPos[0] === destPos[0])
    return void 0;
  if (state.pieces.has(dest))
    return void 0;
  const captureKey = pos2key([destPos[0], origPos[1]]);
  if (!captureKey)
    return void 0;
  const captured = state.pieces.get(captureKey);
  if (!captured || captured.color === origPiece.color || captured.role !== "pawn")
    return void 0;
  state.pieces.delete(captureKey);
  return captured;
}
function baseMove(state, orig, dest) {
  const origPiece = state.pieces.get(orig), destPiece = state.pieces.get(dest);
  if (orig === dest || !origPiece)
    return false;
  const captured = destPiece && destPiece.color !== origPiece.color ? destPiece : tryEnPassant(state, orig, dest);
  if (dest === state.selected)
    unselect(state);
  callUserFunction(state.events.move, orig, dest, captured);
  if (!tryAutoCastle(state, orig, dest)) {
    state.pieces.set(dest, origPiece);
    state.pieces.delete(orig);
  }
  state.lastMove = [orig, dest];
  state.check = void 0;
  callUserFunction(state.events.change);
  return captured || true;
}
function baseNewPiece(state, piece, key, force) {
  if (state.pieces.has(key)) {
    if (force)
      state.pieces.delete(key);
    else
      return false;
  }
  callUserFunction(state.events.dropNewPiece, piece, key);
  state.pieces.set(key, piece);
  state.lastMove = [key];
  state.check = void 0;
  callUserFunction(state.events.change);
  state.movable.dests = void 0;
  state.turnColor = opposite2(state.turnColor);
  return true;
}
function baseUserMove(state, orig, dest) {
  const result = baseMove(state, orig, dest);
  if (result) {
    state.movable.dests = void 0;
    state.turnColor = opposite2(state.turnColor);
    state.animation.current = void 0;
  }
  return result;
}
function userMove(state, orig, dest) {
  if (canMove(state, orig, dest)) {
    const result = baseUserMove(state, orig, dest);
    if (result) {
      const holdTime = state.hold.stop();
      unselect(state);
      const metadata = {
        premove: false,
        ctrlKey: state.stats.ctrlKey,
        holdTime
      };
      if (result !== true)
        metadata.captured = result;
      callUserFunction(state.movable.events.after, orig, dest, metadata);
      return true;
    }
  } else if (canPremove(state, orig, dest)) {
    setPremove(state, orig, dest, {
      ctrlKey: state.stats.ctrlKey
    });
    unselect(state);
    return true;
  }
  unselect(state);
  return false;
}
function dropNewPiece(state, orig, dest, force) {
  const piece = state.pieces.get(orig);
  if (piece && (canDrop(state, orig, dest) || force)) {
    state.pieces.delete(orig);
    baseNewPiece(state, piece, dest, force);
    callUserFunction(state.movable.events.afterNewPiece, piece.role, dest, {
      premove: false,
      predrop: false
    });
  } else if (piece && canPredrop(state, orig, dest)) {
    setPredrop(state, piece.role, dest);
  } else {
    unsetPremove(state);
    unsetPredrop(state);
  }
  state.pieces.delete(orig);
  unselect(state);
}
function selectSquare(state, key, force) {
  callUserFunction(state.events.select, key);
  if (state.selected) {
    if (state.selected === key && !state.draggable.enabled) {
      unselect(state);
      state.hold.cancel();
      return;
    } else if ((state.selectable.enabled || force) && state.selected !== key) {
      if (userMove(state, state.selected, key)) {
        state.stats.dragged = false;
        return;
      }
    }
  }
  if ((state.selectable.enabled || state.draggable.enabled) && (isMovable(state, key) || isPremovable(state, key))) {
    setSelected(state, key);
    state.hold.start();
  }
}
function setSelected(state, key) {
  state.selected = key;
  if (!isPremovable(state, key))
    state.premovable.dests = void 0;
  else if (!state.premovable.customDests)
    state.premovable.dests = premove(state, key);
}
function unselect(state) {
  state.selected = void 0;
  state.premovable.dests = void 0;
  state.hold.cancel();
}
function isMovable(state, orig) {
  const piece = state.pieces.get(orig);
  return !!piece && (state.movable.color === "both" || state.movable.color === piece.color && state.turnColor === piece.color);
}
var canMove = (state, orig, dest) => {
  var _a, _b;
  return orig !== dest && isMovable(state, orig) && (state.movable.free || !!((_b = (_a = state.movable.dests) == null ? void 0 : _a.get(orig)) == null ? void 0 : _b.includes(dest)));
};
function canDrop(state, orig, dest) {
  const piece = state.pieces.get(orig);
  return !!piece && (orig === dest || !state.pieces.has(dest)) && (state.movable.color === "both" || state.movable.color === piece.color && state.turnColor === piece.color);
}
function isPremovable(state, orig) {
  const piece = state.pieces.get(orig);
  return !!piece && state.premovable.enabled && state.movable.color === piece.color && state.turnColor !== piece.color;
}
var canPremove = (state, orig, dest) => {
  var _a, _b;
  return orig !== dest && isPremovable(state, orig) && ((_b = (_a = state.premovable.customDests) == null ? void 0 : _a.get(orig)) != null ? _b : premove(state, orig)).includes(dest);
};
function canPredrop(state, orig, dest) {
  const piece = state.pieces.get(orig);
  const destPiece = state.pieces.get(dest);
  return !!piece && (!destPiece || destPiece.color !== state.movable.color) && state.predroppable.enabled && (piece.role !== "pawn" || dest[1] !== "1" && dest[1] !== "8") && state.movable.color === piece.color && state.turnColor !== piece.color;
}
function isDraggable(state, orig) {
  const piece = state.pieces.get(orig);
  return !!piece && state.draggable.enabled && (state.movable.color === "both" || state.movable.color === piece.color && (state.turnColor === piece.color || state.premovable.enabled));
}
function playPremove(state) {
  const move3 = state.premovable.current;
  if (!move3)
    return false;
  const orig = move3[0], dest = move3[1];
  let success = false;
  if (canMove(state, orig, dest)) {
    const result = baseUserMove(state, orig, dest);
    if (result) {
      const metadata = { premove: true };
      if (result !== true)
        metadata.captured = result;
      callUserFunction(state.movable.events.after, orig, dest, metadata);
      success = true;
    }
  }
  unsetPremove(state);
  return success;
}
function playPredrop(state, validate) {
  const drop2 = state.predroppable.current;
  let success = false;
  if (!drop2)
    return false;
  if (validate(drop2)) {
    const piece = {
      role: drop2.role,
      color: state.movable.color
    };
    if (baseNewPiece(state, piece, drop2.key)) {
      callUserFunction(state.movable.events.afterNewPiece, drop2.role, drop2.key, {
        premove: false,
        predrop: true
      });
      success = true;
    }
  }
  unsetPredrop(state);
  return success;
}
function cancelMove(state) {
  unsetPremove(state);
  unsetPredrop(state);
  unselect(state);
}
function stop(state) {
  state.movable.color = state.movable.dests = state.animation.current = void 0;
  cancelMove(state);
}
function getKeyAtDomPos(pos, asWhite, bounds) {
  let file = Math.floor(8 * (pos[0] - bounds.left) / bounds.width);
  if (!asWhite)
    file = 7 - file;
  let rank = 7 - Math.floor(8 * (pos[1] - bounds.top) / bounds.height);
  if (!asWhite)
    rank = 7 - rank;
  return file >= 0 && file < 8 && rank >= 0 && rank < 8 ? pos2key([file, rank]) : void 0;
}
function getSnappedKeyAtDomPos(orig, pos, asWhite, bounds) {
  const origPos = key2pos(orig);
  const validSnapPos = allPos.filter((pos2) => samePos(origPos, pos2) || queenDir(origPos[0], origPos[1], pos2[0], pos2[1]) || knightDir(origPos[0], origPos[1], pos2[0], pos2[1]));
  const validSnapCenters = validSnapPos.map((pos2) => computeSquareCenter(pos2keyUnsafe(pos2), asWhite, bounds));
  const validSnapDistances = validSnapCenters.map((pos2) => distanceSq(pos, pos2));
  const [, closestSnapIndex] = validSnapDistances.reduce((a2, b, index) => a2[0] < b ? a2 : [b, index], [validSnapDistances[0], 0]);
  return pos2key(validSnapPos[closestSnapIndex]);
}
var whitePov = (s) => s.orientation === "white";

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/fen.js
var initial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
var roles = {
  p: "pawn",
  r: "rook",
  n: "knight",
  b: "bishop",
  q: "queen",
  k: "king"
};
var letters = {
  pawn: "p",
  rook: "r",
  knight: "n",
  bishop: "b",
  queen: "q",
  king: "k"
};
function read(fen) {
  if (fen === "start")
    fen = initial;
  const pieces = /* @__PURE__ */ new Map();
  let row = 7, col = 0;
  for (const c of fen) {
    switch (c) {
      case " ":
      case "[":
        return pieces;
      case "/":
        --row;
        if (row < 0)
          return pieces;
        col = 0;
        break;
      case "~": {
        const k = pos2key([col - 1, row]);
        const piece = k && pieces.get(k);
        if (piece)
          piece.promoted = true;
        break;
      }
      default: {
        const nb = c.charCodeAt(0);
        if (nb < 57)
          col += nb - 48;
        else {
          const role = c.toLowerCase();
          const key = pos2key([col, row]);
          if (key)
            pieces.set(key, {
              role: roles[role],
              color: c === role ? "black" : "white"
            });
          ++col;
        }
      }
    }
  }
  return pieces;
}
function write(pieces) {
  return invRanks.map((y) => files.map((x) => {
    const piece = pieces.get(x + y);
    if (piece) {
      let p2 = letters[piece.role];
      if (piece.color === "white")
        p2 = p2.toUpperCase();
      if (piece.promoted)
        p2 += "~";
      return p2;
    } else
      return "1";
  }).join("")).join("/").replace(/1{2,}/g, (s) => s.length.toString());
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/config.js
function applyAnimation(state, config) {
  if (config.animation) {
    deepMerge(state.animation, config.animation);
    if ((state.animation.duration || 0) < 70)
      state.animation.enabled = false;
  }
}
function configure(state, config) {
  var _a, _b, _c;
  if ((_a = config.movable) == null ? void 0 : _a.dests)
    state.movable.dests = void 0;
  if ((_b = config.drawable) == null ? void 0 : _b.autoShapes)
    state.drawable.autoShapes = [];
  deepMerge(state, config);
  if (config.fen) {
    state.pieces = read(config.fen);
    state.drawable.shapes = ((_c = config.drawable) == null ? void 0 : _c.shapes) || [];
  }
  if ("check" in config)
    setCheck(state, config.check || false);
  if ("lastMove" in config && !config.lastMove)
    state.lastMove = void 0;
  else if (config.lastMove)
    state.lastMove = config.lastMove;
  if (state.selected)
    setSelected(state, state.selected);
  applyAnimation(state, config);
  if (!state.movable.rookCastle && state.movable.dests) {
    const rank = state.movable.color === "white" ? "1" : "8", kingStartPos = "e" + rank, dests = state.movable.dests.get(kingStartPos), king2 = state.pieces.get(kingStartPos);
    if (!dests || !king2 || king2.role !== "king")
      return;
    state.movable.dests.set(kingStartPos, dests.filter((d) => !(d === "a" + rank && dests.includes("c" + rank)) && !(d === "h" + rank && dests.includes("g" + rank))));
  }
}
function deepMerge(base, extend) {
  for (const key in extend) {
    if (key === "__proto__" || key === "constructor" || !Object.prototype.hasOwnProperty.call(extend, key))
      continue;
    if (Object.prototype.hasOwnProperty.call(base, key) && isPlainObject(base[key]) && isPlainObject(extend[key]))
      deepMerge(base[key], extend[key]);
    else
      base[key] = extend[key];
  }
}
function isPlainObject(o) {
  if (typeof o !== "object" || o === null)
    return false;
  const proto = Object.getPrototypeOf(o);
  return proto === Object.prototype || proto === null;
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/draw.js
var brushes = ["green", "red", "blue", "yellow"];
function start(state, e) {
  if (e.touches && e.touches.length > 1)
    return;
  e.stopPropagation();
  e.preventDefault();
  if (e.ctrlKey) {
    unselect(state);
  } else {
    cancelMove(state);
  }
  const pos = eventPosition(e), orig = getKeyAtDomPos(pos, whitePov(state), state.dom.bounds());
  if (!orig)
    return;
  state.drawable.current = {
    orig,
    pos,
    brush: eventBrush(e),
    snapToValidMove: state.drawable.defaultSnapToValidMove
  };
  processDraw(state);
}
function processDraw(state) {
  requestAnimationFrame(() => {
    const cur = state.drawable.current;
    if (cur) {
      const keyAtDomPos = getKeyAtDomPos(cur.pos, whitePov(state), state.dom.bounds());
      if (!keyAtDomPos) {
        cur.snapToValidMove = false;
      }
      const mouseSq = cur.snapToValidMove ? getSnappedKeyAtDomPos(cur.orig, cur.pos, whitePov(state), state.dom.bounds()) : keyAtDomPos;
      if (mouseSq !== cur.mouseSq) {
        cur.mouseSq = mouseSq;
        cur.dest = mouseSq !== cur.orig ? mouseSq : void 0;
        state.dom.redrawNow();
      }
      processDraw(state);
    }
  });
}
function move(state, e) {
  if (state.drawable.current)
    state.drawable.current.pos = eventPosition(e);
}
function end(state) {
  const cur = state.drawable.current;
  if (cur) {
    if (cur.mouseSq)
      addShape(state.drawable, cur);
    cancel(state);
  }
}
function cancel(state) {
  if (state.drawable.current) {
    state.drawable.current = void 0;
    state.dom.redraw();
  }
}
function clear(state) {
  if (state.drawable.shapes.length) {
    state.drawable.shapes = [];
    state.dom.redraw();
    onChange(state.drawable);
  }
}
var sameEndpoints = (s1, s2) => s1.orig === s2.orig && s1.dest === s2.dest;
var sameColor = (s1, s2) => s1.brush === s2.brush;
function eventBrush(e) {
  var _a;
  const modA = (e.shiftKey || e.ctrlKey) && isRightButton(e);
  const modB = e.altKey || e.metaKey || ((_a = e.getModifierState) == null ? void 0 : _a.call(e, "AltGraph"));
  return brushes[(modA ? 1 : 0) + (modB ? 2 : 0)];
}
function addShape(drawable2, cur) {
  const similar = drawable2.shapes.find((s) => sameEndpoints(s, cur));
  if (similar)
    drawable2.shapes = drawable2.shapes.filter((s) => !sameEndpoints(s, cur));
  if (!similar || !sameColor(similar, cur))
    drawable2.shapes.push({
      orig: cur.orig,
      dest: cur.dest,
      brush: cur.brush
    });
  onChange(drawable2);
}
function onChange(drawable2) {
  if (drawable2.onChange)
    drawable2.onChange(drawable2.shapes);
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/drag.js
function start2(s, e) {
  if (!(s.trustAllEvents || e.isTrusted))
    return;
  if (e.buttons !== void 0 && e.buttons > 1)
    return;
  if (e.touches && e.touches.length > 1)
    return;
  const bounds = s.dom.bounds(), position = eventPosition(e), orig = getKeyAtDomPos(position, whitePov(s), bounds);
  if (!orig)
    return;
  const piece = s.pieces.get(orig);
  const previouslySelected = s.selected;
  if (!previouslySelected && s.drawable.enabled && (s.drawable.eraseOnMovablePieceClick || !piece || piece.color !== s.turnColor))
    clear(s);
  if (e.cancelable !== false && (!e.touches || s.blockTouchScroll || piece || previouslySelected || pieceCloseTo(s, position)))
    e.preventDefault();
  else if (e.touches)
    return;
  const hadPremove = !!s.premovable.current;
  const hadPredrop = !!s.predroppable.current;
  s.stats.ctrlKey = e.ctrlKey;
  if (s.selected && canMove(s, s.selected, orig)) {
    anim((state) => selectSquare(state, orig), s);
  } else {
    selectSquare(s, orig);
  }
  const stillSelected = s.selected === orig;
  const element = pieceElementByKey(s, orig);
  if (piece && element && stillSelected && isDraggable(s, orig)) {
    s.draggable.current = {
      orig,
      piece,
      origPos: position,
      pos: position,
      started: s.draggable.autoDistance && s.stats.dragged,
      element,
      previouslySelected,
      originTarget: e.target,
      keyHasChanged: false
    };
    element.cgDragging = true;
    element.classList.add("dragging");
    const ghost = s.dom.elements.ghost;
    if (ghost) {
      ghost.className = `ghost ${piece.color} ${piece.role}`;
      translate(ghost, posToTranslate(bounds)(key2pos(orig), whitePov(s)));
      setVisible(ghost, true);
    }
    processDrag(s);
  } else {
    if (hadPremove)
      unsetPremove(s);
    if (hadPredrop)
      unsetPredrop(s);
  }
  s.dom.redraw();
}
function pieceCloseTo(s, pos) {
  const asWhite = whitePov(s), bounds = s.dom.bounds(), radiusSq = Math.pow(s.touchIgnoreRadius * bounds.width / 16, 2) * 2;
  for (const key of s.pieces.keys()) {
    const center = computeSquareCenter(key, asWhite, bounds);
    if (distanceSq(center, pos) <= radiusSq)
      return true;
  }
  return false;
}
function dragNewPiece(s, piece, e, force) {
  const key = "a0";
  s.pieces.set(key, piece);
  s.dom.redraw();
  const position = eventPosition(e);
  s.draggable.current = {
    orig: key,
    piece,
    origPos: position,
    pos: position,
    started: true,
    element: () => pieceElementByKey(s, key),
    originTarget: e.target,
    newPiece: true,
    force: !!force,
    keyHasChanged: false
  };
  processDrag(s);
}
function processDrag(s) {
  requestAnimationFrame(() => {
    var _a;
    const cur = s.draggable.current;
    if (!cur)
      return;
    if ((_a = s.animation.current) == null ? void 0 : _a.plan.anims.has(cur.orig))
      s.animation.current = void 0;
    const origPiece = s.pieces.get(cur.orig);
    if (!origPiece || !samePiece(origPiece, cur.piece))
      cancel2(s);
    else {
      if (!cur.started && distanceSq(cur.pos, cur.origPos) >= Math.pow(s.draggable.distance, 2))
        cur.started = true;
      if (cur.started) {
        if (typeof cur.element === "function") {
          const found = cur.element();
          if (!found)
            return;
          found.cgDragging = true;
          found.classList.add("dragging");
          cur.element = found;
        }
        const bounds = s.dom.bounds();
        translate(cur.element, [
          cur.pos[0] - bounds.left - bounds.width / 16,
          cur.pos[1] - bounds.top - bounds.height / 16
        ]);
        if (s.jsHover)
          handleJsHover(s, cur);
        else
          cur.keyHasChanged || (cur.keyHasChanged = cur.orig !== getKeyAtDomPos(cur.pos, whitePov(s), bounds));
      }
    }
    processDrag(s);
  });
}
function handleJsHover(s, cur) {
  var _a, _b, _c, _d;
  const hoveredKey = getKeyAtDomPos(cur.pos, whitePov(s), s.dom.bounds());
  if (cur.orig !== hoveredKey) {
    cur.keyHasChanged = true;
    if (hoveredKey) {
      const isValidMove = (_d = (_b = (_a = s.movable.dests) == null ? void 0 : _a.get(cur.orig)) == null ? void 0 : _b.includes(hoveredKey)) != null ? _d : (_c = s.premovable.dests) == null ? void 0 : _c.includes(hoveredKey);
      if (isValidMove) {
        const hoveredValidDestSquare = s.dom.elements.board.querySelector(`.move-dest[data-key="${hoveredKey}"], .premove-dest[data-key="${hoveredKey}"]`);
        if (hoveredValidDestSquare && !hoveredValidDestSquare.classList.contains("hover")) {
          resetHoverState(s);
          hoveredValidDestSquare.classList.add("hover");
        }
      } else {
        resetHoverState(s);
      }
    }
  } else {
    resetHoverState(s);
  }
}
function resetHoverState(s) {
  const squares = s.dom.elements.board.querySelectorAll(`.move-dest, .premove-dest`);
  if (squares.length > 0) {
    squares.forEach((sq) => sq.classList.remove("hover"));
  }
}
function move2(s, e) {
  if (s.draggable.current && (!e.touches || e.touches.length < 2)) {
    s.draggable.current.pos = eventPosition(e);
  }
}
function end2(s, e) {
  const cur = s.draggable.current;
  if (!cur)
    return;
  if (e.type === "touchend" && e.cancelable !== false)
    e.preventDefault();
  if (e.type === "touchend" && cur.originTarget !== e.target && !cur.newPiece) {
    s.draggable.current = void 0;
    return;
  }
  unsetPremove(s);
  unsetPredrop(s);
  const eventPos = eventPosition(e) || cur.pos;
  const dest = getKeyAtDomPos(eventPos, whitePov(s), s.dom.bounds());
  if (dest && cur.started && cur.orig !== dest) {
    if (cur.newPiece)
      dropNewPiece(s, cur.orig, dest, cur.force);
    else {
      s.stats.ctrlKey = e.ctrlKey;
      if (userMove(s, cur.orig, dest))
        s.stats.dragged = true;
    }
  } else if (cur.newPiece) {
    s.pieces.delete(cur.orig);
  } else if (s.draggable.deleteOnDropOff && !dest) {
    s.pieces.delete(cur.orig);
    callUserFunction(s.events.change);
  }
  if ((cur.orig === cur.previouslySelected || cur.keyHasChanged) && (cur.orig === dest || !dest))
    unselect(s);
  else if (!s.selectable.enabled)
    unselect(s);
  removeDragElements(s);
  s.draggable.current = void 0;
  s.dom.redraw();
}
function cancel2(s) {
  const cur = s.draggable.current;
  if (cur) {
    if (cur.newPiece)
      s.pieces.delete(cur.orig);
    s.draggable.current = void 0;
    unselect(s);
    removeDragElements(s);
    s.dom.redraw();
  }
}
function removeDragElements(s) {
  const e = s.dom.elements;
  if (e.ghost)
    setVisible(e.ghost, false);
}
function pieceElementByKey(s, key) {
  let el = s.dom.elements.board.firstChild;
  while (el) {
    if (el.cgKey === key && el.tagName === "PIECE")
      return el;
    el = el.nextSibling;
  }
  return void 0;
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/explosion.js
function explosion(state, keys) {
  state.exploding = { stage: 1, keys };
  state.dom.redraw();
  setTimeout(() => {
    setStage(state, 2);
    setTimeout(() => setStage(state, void 0), 120);
  }, 120);
}
function setStage(state, stage) {
  if (state.exploding) {
    if (stage)
      state.exploding.stage = stage;
    else
      state.exploding = void 0;
    state.dom.redraw();
  }
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/api.js
function start3(state, redrawAll) {
  function toggleOrientation2() {
    toggleOrientation(state);
    redrawAll();
  }
  return {
    set(config) {
      if (config.orientation && config.orientation !== state.orientation)
        toggleOrientation2();
      applyAnimation(state, config);
      (config.fen ? anim : render)((state2) => configure(state2, config), state);
    },
    state,
    getFen: () => write(state.pieces),
    toggleOrientation: toggleOrientation2,
    setPieces(pieces) {
      anim((state2) => setPieces(state2, pieces), state);
    },
    selectSquare(key, force) {
      if (key)
        anim((state2) => selectSquare(state2, key, force), state);
      else if (state.selected) {
        unselect(state);
        state.dom.redraw();
      }
    },
    move(orig, dest) {
      anim((state2) => baseMove(state2, orig, dest), state);
    },
    newPiece(piece, key) {
      anim((state2) => baseNewPiece(state2, piece, key), state);
    },
    playPremove() {
      if (state.premovable.current) {
        if (anim(playPremove, state))
          return true;
        state.dom.redraw();
      }
      return false;
    },
    playPredrop(validate) {
      if (state.predroppable.current) {
        const result = playPredrop(state, validate);
        state.dom.redraw();
        return result;
      }
      return false;
    },
    cancelPremove() {
      render(unsetPremove, state);
    },
    cancelPredrop() {
      render(unsetPredrop, state);
    },
    cancelMove() {
      render((state2) => {
        cancelMove(state2);
        cancel2(state2);
      }, state);
    },
    stop() {
      render((state2) => {
        stop(state2);
        cancel2(state2);
      }, state);
    },
    explode(keys) {
      explosion(state, keys);
    },
    setAutoShapes(shapes) {
      render((state2) => state2.drawable.autoShapes = shapes, state);
    },
    setShapes(shapes) {
      render((state2) => state2.drawable.shapes = shapes.slice(), state);
    },
    getKeyAtDomPos(pos) {
      return getKeyAtDomPos(pos, whitePov(state), state.dom.bounds());
    },
    redrawAll,
    dragNewPiece(piece, event, force) {
      dragNewPiece(state, piece, event, force);
    },
    destroy() {
      var _a, _b;
      stop(state);
      (_b = (_a = state.dom).unbind) == null ? void 0 : _b.call(_a);
      state.dom.destroyed = true;
    }
  };
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/sync.js
function syncShapes(shapes, root, renderShape3) {
  const hashesInDom = /* @__PURE__ */ new Map(), toRemove = [];
  for (const sc of shapes)
    hashesInDom.set(sc.hash, false);
  let el = root.firstElementChild, elHash;
  while (el) {
    elHash = el.getAttribute("cgHash");
    if (hashesInDom.has(elHash))
      hashesInDom.set(elHash, true);
    else
      toRemove.push(el);
    el = el.nextElementSibling;
  }
  for (const el2 of toRemove)
    root.removeChild(el2);
  for (const sc of shapes) {
    if (!hashesInDom.get(sc.hash))
      root.appendChild(renderShape3(sc));
  }
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/autoPieces.js
function render2(state, autoPieceEl) {
  const autoPieces = state.drawable.autoShapes.filter((autoShape) => autoShape.piece);
  const autoPieceShapes = autoPieces.map((s) => {
    return {
      shape: s,
      hash: hash(s),
      current: false,
      pendingErase: false
    };
  });
  syncShapes(autoPieceShapes, autoPieceEl, (shape) => renderShape(state, shape, state.dom.bounds()));
}
function renderResized(state) {
  var _a;
  const asWhite = whitePov(state), posToTranslate2 = posToTranslate(state.dom.bounds());
  let el = (_a = state.dom.elements.autoPieces) == null ? void 0 : _a.firstChild;
  while (el) {
    translateAndScale(el, posToTranslate2(key2pos(el.cgKey), asWhite), el.cgScale);
    el = el.nextSibling;
  }
}
function renderShape(state, { shape, hash: hash2 }, bounds) {
  var _a, _b, _c;
  const orig = shape.orig;
  const role = (_a = shape.piece) == null ? void 0 : _a.role;
  const color = (_b = shape.piece) == null ? void 0 : _b.color;
  const scale = (_c = shape.piece) == null ? void 0 : _c.scale;
  const pieceEl = createEl("piece", `${role} ${color}`);
  pieceEl.setAttribute("cgHash", hash2);
  pieceEl.cgKey = orig;
  pieceEl.cgScale = scale;
  translateAndScale(pieceEl, posToTranslate(bounds)(key2pos(orig), whitePov(state)), scale);
  return pieceEl;
}
var hash = (autoPiece) => {
  var _a, _b, _c;
  return [autoPiece.orig, (_a = autoPiece.piece) == null ? void 0 : _a.role, (_b = autoPiece.piece) == null ? void 0 : _b.color, (_c = autoPiece.piece) == null ? void 0 : _c.scale].join(",");
};

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/drop.js
function setDropMode(s, piece) {
  s.dropmode = {
    active: true,
    piece
  };
  cancel2(s);
}
function cancelDropMode(s) {
  s.dropmode = {
    active: false
  };
}
function drop(s, e) {
  if (!s.dropmode.active)
    return;
  unsetPremove(s);
  unsetPredrop(s);
  const piece = s.dropmode.piece;
  if (piece) {
    s.pieces.set("a0", piece);
    const position = eventPosition(e);
    const dest = position && getKeyAtDomPos(position, whitePov(s), s.dom.bounds());
    if (dest)
      dropNewPiece(s, "a0", dest);
  }
  s.dom.redraw();
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/events.js
function bindBoard(s) {
  const boardEl = s.dom.elements.board;
  if (s.disableContextMenu || s.drawable.enabled) {
    boardEl.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  if (s.viewOnly)
    return;
  const onStart = startDragOrDraw(s);
  boardEl.addEventListener("touchstart", onStart, {
    passive: false
  });
  boardEl.addEventListener("mousedown", onStart, {
    passive: false
  });
}
function bindDocument(s, onResize) {
  const unbinds = [];
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(onResize);
    ro.observe(s.dom.elements.wrap);
    unbinds.push(() => ro.disconnect());
  } else
    unbinds.push(unbindable(document.body, "chessground.resize", onResize));
  if (!s.viewOnly) {
    const onmove = dragOrDraw(s, move2, move);
    const onend = dragOrDraw(s, end2, end);
    for (const ev of ["touchmove", "mousemove"])
      unbinds.push(unbindable(document, ev, onmove));
    for (const ev of ["touchend", "mouseup"])
      unbinds.push(unbindable(document, ev, onend));
    const onScroll = () => s.dom.bounds.clear();
    unbinds.push(unbindable(document, "scroll", onScroll, { capture: true, passive: true }));
    unbinds.push(unbindable(window, "resize", onScroll, { passive: true }));
  }
  return () => unbinds.forEach((f) => f());
}
function unbindable(el, eventName, callback, options) {
  el.addEventListener(eventName, callback, options);
  return () => el.removeEventListener(eventName, callback, options);
}
var startDragOrDraw = (s) => (e) => {
  if (s.draggable.current)
    cancel2(s);
  else if (s.drawable.current)
    cancel(s);
  else if (e.shiftKey || isRightButton(e)) {
    if (s.drawable.enabled)
      start(s, e);
  } else if (!s.viewOnly) {
    if (s.dropmode.active)
      drop(s, e);
    else
      start2(s, e);
  }
};
var dragOrDraw = (s, withDrag, withDraw) => (e) => {
  if (s.drawable.current) {
    if (s.drawable.enabled)
      withDraw(s, e);
  } else if (!s.viewOnly)
    withDrag(s, e);
};

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/render.js
function render3(s) {
  var _a;
  const asWhite = whitePov(s), posToTranslate2 = posToTranslate(s.dom.bounds()), boardEl = s.dom.elements.board, pieces = s.pieces, curAnim = s.animation.current, anims = curAnim ? curAnim.plan.anims : /* @__PURE__ */ new Map(), fadings = curAnim ? curAnim.plan.fadings : /* @__PURE__ */ new Map(), curDrag = s.draggable.current, samePieces = /* @__PURE__ */ new Set(), movedPieces = /* @__PURE__ */ new Map(), desiredSquares = computeSquareClasses(s), availableSquares = /* @__PURE__ */ new Map();
  let k, el, pieceAtKey, elPieceName, anim2, fading, pMvdset, pMvd, sAvail;
  el = boardEl.firstChild;
  while (el) {
    k = el.cgKey;
    if (isPieceNode(el)) {
      pieceAtKey = pieces.get(k);
      anim2 = anims.get(k);
      fading = fadings.get(k);
      elPieceName = el.cgPiece;
      if (el.cgDragging && (!curDrag || curDrag.orig !== k)) {
        el.classList.remove("dragging");
        translate(el, posToTranslate2(key2pos(k), asWhite));
        el.cgDragging = false;
      }
      if (!fading && el.cgFading) {
        el.cgFading = false;
        el.classList.remove("fading");
      }
      if (pieceAtKey) {
        if (anim2 && el.cgAnimating && elPieceName === pieceNameOf(pieceAtKey)) {
          const pos = key2pos(k);
          pos[0] += anim2[2];
          pos[1] += anim2[3];
          el.classList.add("anim");
          translate(el, posToTranslate2(pos, asWhite));
        } else if (el.cgAnimating) {
          el.cgAnimating = false;
          el.classList.remove("anim");
          translate(el, posToTranslate2(key2pos(k), asWhite));
          if (s.addPieceZIndex)
            el.style.zIndex = posZIndex(key2pos(k), asWhite);
        }
        if (elPieceName === pieceNameOf(pieceAtKey) && (!fading || !el.cgFading))
          samePieces.add(k);
        else if (fading && elPieceName === pieceNameOf(fading)) {
          el.classList.add("fading");
          el.cgFading = true;
        } else
          appendValue(movedPieces, elPieceName, el);
      } else
        appendValue(movedPieces, elPieceName, el);
    } else if (isSquareNode(el)) {
      const cls = el.className;
      if (desiredSquares.get(k) === cls) {
        setVisible(el, true);
        desiredSquares.delete(k);
      } else
        appendValue(availableSquares, cls, el);
    }
    el = el.nextSibling;
  }
  for (const [sk, className] of desiredSquares) {
    sAvail = (_a = availableSquares.get(className)) == null ? void 0 : _a.pop();
    const translation = posToTranslate2(key2pos(sk), asWhite);
    if (sAvail) {
      sAvail.cgKey = sk;
      if (s.jsHover)
        sAvail.dataset["key"] = sk;
      translate(sAvail, translation);
      setVisible(sAvail, true);
    } else {
      const squareNode = createEl("square", className);
      squareNode.cgKey = sk;
      if (s.jsHover)
        squareNode.dataset["key"] = sk;
      translate(squareNode, translation);
      boardEl.insertBefore(squareNode, boardEl.firstChild);
    }
  }
  for (const [, nodes] of availableSquares.entries()) {
    for (const node of nodes)
      setVisible(node, false);
  }
  for (const [k2, p2] of pieces) {
    anim2 = anims.get(k2);
    if (!samePieces.has(k2)) {
      pMvdset = movedPieces.get(pieceNameOf(p2));
      pMvd = pMvdset && pMvdset.pop();
      if (pMvd) {
        pMvd.cgKey = k2;
        if (pMvd.cgFading) {
          pMvd.classList.remove("fading");
          pMvd.cgFading = false;
        }
        const pos = key2pos(k2);
        if (s.addPieceZIndex)
          pMvd.style.zIndex = posZIndex(pos, asWhite);
        if (anim2) {
          pMvd.cgAnimating = true;
          pMvd.classList.add("anim");
          pos[0] += anim2[2];
          pos[1] += anim2[3];
        }
        translate(pMvd, posToTranslate2(pos, asWhite));
      } else {
        const pieceName = pieceNameOf(p2), pieceNode = createEl("piece", pieceName), pos = key2pos(k2);
        pieceNode.cgPiece = pieceName;
        pieceNode.cgKey = k2;
        if (anim2) {
          pieceNode.cgAnimating = true;
          pos[0] += anim2[2];
          pos[1] += anim2[3];
        }
        translate(pieceNode, posToTranslate2(pos, asWhite));
        if (s.addPieceZIndex)
          pieceNode.style.zIndex = posZIndex(pos, asWhite);
        boardEl.appendChild(pieceNode);
      }
    }
  }
  for (const nodes of movedPieces.values())
    removeNodes(s, nodes);
}
function renderResized2(s) {
  const asWhite = whitePov(s), posToTranslate2 = posToTranslate(s.dom.bounds());
  let el = s.dom.elements.board.firstChild;
  while (el) {
    if (isPieceNode(el) && !el.cgAnimating || isSquareNode(el)) {
      translate(el, posToTranslate2(key2pos(el.cgKey), asWhite));
    }
    el = el.nextSibling;
  }
}
function updateBounds(s) {
  var _a, _b;
  const bounds = s.dom.elements.wrap.getBoundingClientRect();
  const container = s.dom.elements.container;
  const ratio = bounds.height / bounds.width;
  const width = Math.floor(bounds.width * window.devicePixelRatio / 8) * 8 / window.devicePixelRatio;
  const height = width * ratio;
  container.style.width = width + "px";
  container.style.height = height + "px";
  s.dom.bounds.clear();
  (_a = s.addDimensionsCssVarsTo) == null ? void 0 : _a.style.setProperty("---cg-width", width + "px");
  (_b = s.addDimensionsCssVarsTo) == null ? void 0 : _b.style.setProperty("---cg-height", height + "px");
}
var isPieceNode = (el) => el.tagName === "PIECE";
var isSquareNode = (el) => el.tagName === "SQUARE";
function removeNodes(s, nodes) {
  for (const node of nodes)
    s.dom.elements.board.removeChild(node);
}
function posZIndex(pos, asWhite) {
  const minZ = 3;
  const rank = pos[1];
  const z = asWhite ? minZ + 7 - rank : minZ + rank;
  return `${z}`;
}
var pieceNameOf = (piece) => `${piece.color} ${piece.role}`;
var normalizeLastMoveStandardRookCastle = (s, k) => {
  var _a;
  return !!((_a = s.lastMove) == null ? void 0 : _a[1]) && !s.pieces.has(s.lastMove[1]) && s.lastMove[0][0] === "e" && ["h", "a"].includes(s.lastMove[1][0]) && s.lastMove[0][1] === s.lastMove[1][1] && squaresBetween(...key2pos(s.lastMove[0]), ...key2pos(s.lastMove[1])).some((sq) => s.pieces.has(sq)) ? (k > s.lastMove[0] ? "g" : "c") + k[1] : k;
};
function computeSquareClasses(s) {
  var _a, _b, _c, _d, _e;
  const squares = /* @__PURE__ */ new Map();
  if (s.lastMove && s.highlight.lastMove)
    for (const [i2, k] of s.lastMove.entries())
      addSquare(squares, i2 === 1 ? normalizeLastMoveStandardRookCastle(s, k) : k, "last-move");
  if (s.check && s.highlight.check)
    addSquare(squares, s.check, "check");
  if (s.selected) {
    addSquare(squares, s.selected, "selected");
    if (s.movable.showDests) {
      for (const k of (_b = (_a = s.movable.dests) == null ? void 0 : _a.get(s.selected)) != null ? _b : [])
        addSquare(squares, k, "move-dest" + (s.pieces.has(k) ? " oc" : ""));
      for (const k of (_e = (_d = (_c = s.premovable.customDests) == null ? void 0 : _c.get(s.selected)) != null ? _d : s.premovable.dests) != null ? _e : [])
        addSquare(squares, k, "premove-dest" + (s.pieces.has(k) ? " oc" : ""));
    }
  }
  const premove2 = s.premovable.current;
  if (premove2)
    for (const k of premove2)
      addSquare(squares, k, "current-premove");
  else if (s.predroppable.current)
    addSquare(squares, s.predroppable.current.key, "current-premove");
  const o = s.exploding;
  if (o)
    for (const k of o.keys)
      addSquare(squares, k, "exploding" + o.stage);
  if (s.highlight.custom) {
    s.highlight.custom.forEach((v, k) => {
      addSquare(squares, k, v);
    });
  }
  return squares;
}
function addSquare(squares, key, klass) {
  const classes = squares.get(key);
  if (classes)
    squares.set(key, `${classes} ${klass}`);
  else
    squares.set(key, klass);
}
function appendValue(map, key, value) {
  const arr = map.get(key);
  if (arr)
    arr.push(value);
  else
    map.set(key, [value]);
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/state.js
function defaults() {
  return {
    pieces: read(initial),
    orientation: "white",
    turnColor: "white",
    coordinates: true,
    coordinatesOnSquares: false,
    ranksPosition: "right",
    autoCastle: true,
    viewOnly: false,
    disableContextMenu: false,
    addPieceZIndex: false,
    blockTouchScroll: false,
    touchIgnoreRadius: 1,
    pieceKey: false,
    trustAllEvents: false,
    jsHover: false,
    highlight: {
      lastMove: true,
      check: true
    },
    animation: {
      enabled: true,
      duration: 200
    },
    movable: {
      free: true,
      color: "both",
      showDests: true,
      events: {},
      rookCastle: true
    },
    premovable: {
      enabled: true,
      showDests: true,
      castle: true,
      additionalPremoveRequirements: (_) => true,
      events: {}
    },
    predroppable: {
      enabled: false,
      events: {}
    },
    draggable: {
      enabled: true,
      distance: 3,
      autoDistance: true,
      showGhost: true,
      deleteOnDropOff: false
    },
    dropmode: {
      active: false
    },
    selectable: {
      enabled: true
    },
    stats: {
      // on touchscreen, default to "tap-tap" moves
      // instead of drag
      dragged: !("ontouchstart" in window)
    },
    events: {},
    drawable: {
      enabled: true,
      // can draw
      visible: true,
      // can view
      defaultSnapToValidMove: true,
      eraseOnMovablePieceClick: true,
      shapes: [],
      autoShapes: [],
      brushes: {
        green: { key: "g", color: "#15781B", opacity: 1, lineWidth: 10 },
        red: { key: "r", color: "#882020", opacity: 1, lineWidth: 10 },
        blue: { key: "b", color: "#003088", opacity: 1, lineWidth: 10 },
        yellow: { key: "y", color: "#e68f00", opacity: 1, lineWidth: 10 },
        paleBlue: { key: "pb", color: "#003088", opacity: 0.4, lineWidth: 15 },
        paleGreen: { key: "pg", color: "#15781B", opacity: 0.4, lineWidth: 15 },
        paleRed: { key: "pr", color: "#882020", opacity: 0.4, lineWidth: 15 },
        paleGrey: {
          key: "pgr",
          color: "#4a4a4a",
          opacity: 0.35,
          lineWidth: 15
        },
        purple: { key: "purple", color: "#68217a", opacity: 0.65, lineWidth: 10 },
        pink: { key: "pink", color: "#ee2080", opacity: 0.5, lineWidth: 10 },
        white: { key: "white", color: "white", opacity: 1, lineWidth: 10 },
        paleWhite: { key: "pwhite", color: "white", opacity: 0.6, lineWidth: 10 },
        variation: { key: "variation", color: "white", opacity: 0.5, lineWidth: 12 }
      },
      prevSvgHash: ""
    },
    hold: timer()
  };
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/svg.js
function createDefs() {
  const defs = createElement2("defs");
  const filter = setAttributes(createElement2("filter"), { id: "cg-filter-blur" });
  filter.appendChild(setAttributes(createElement2("feGaussianBlur"), { stdDeviation: "0.013" }));
  defs.appendChild(filter);
  return defs;
}
function renderSvg(state, els) {
  var _a;
  const d = state.drawable, curD = d.current, cur = curD && curD.mouseSq ? curD : void 0, dests = /* @__PURE__ */ new Map(), bounds = state.dom.bounds(), nonPieceAutoShapes = d.autoShapes.filter((autoShape) => !autoShape.piece);
  for (const s of d.shapes.concat(nonPieceAutoShapes).concat(cur ? [cur] : [])) {
    if (!s.dest)
      continue;
    const sources = (_a = dests.get(s.dest)) != null ? _a : /* @__PURE__ */ new Set(), from = pos2user(orient(key2pos(s.orig), state.orientation), bounds), to = pos2user(orient(key2pos(s.dest), state.orientation), bounds);
    sources.add(angleToSlot(moveAngle(from, to)));
    dests.set(s.dest, sources);
  }
  const shapes = [];
  const pendingEraseIdx = cur ? d.shapes.findIndex((s) => sameEndpoints(s, cur) && sameColor(s, cur)) : -1;
  for (const [idx, s] of d.shapes.concat(nonPieceAutoShapes).entries()) {
    const isPendingErase = pendingEraseIdx !== -1 && pendingEraseIdx === idx;
    shapes.push({
      shape: s,
      current: false,
      pendingErase: isPendingErase,
      hash: shapeHash(s, isShort(s.dest, dests), false, bounds, isPendingErase, angleCount(s.dest, dests))
    });
  }
  if (cur && pendingEraseIdx === -1)
    shapes.push({
      shape: cur,
      current: true,
      hash: shapeHash(cur, isShort(cur.dest, dests), true, bounds, false, angleCount(cur.dest, dests)),
      pendingErase: false
    });
  const fullHash = shapes.map((sc) => sc.hash).join(";");
  if (fullHash === state.drawable.prevSvgHash)
    return;
  state.drawable.prevSvgHash = fullHash;
  syncDefs(d, shapes, els);
  syncShapes2(shapes, els, (s) => renderShape2(state, s, d.brushes, dests, bounds));
}
function syncDefs(d, shapes, els) {
  for (const shapesEl of [els.shapes, els.shapesBelow]) {
    const defsEl = shapesEl.querySelector("defs");
    const thisPlane = shapes.filter((s) => shapesEl === els.shapesBelow === !!s.shape.below);
    const brushes2 = /* @__PURE__ */ new Map();
    for (const s of thisPlane.filter((s2) => s2.shape.dest && s2.shape.brush)) {
      const brush = makeCustomBrush(d.brushes[s.shape.brush], s.shape.modifiers);
      const { key, color } = hiliteOf(s.shape);
      if (key && color)
        brushes2.set(key, { key, color, opacity: 1, lineWidth: 1 });
      brushes2.set(brush.key, brush);
    }
    const keysInDom = /* @__PURE__ */ new Set();
    let el = defsEl.firstElementChild;
    while (el) {
      keysInDom.add(el.getAttribute("cgKey"));
      el = el.nextElementSibling;
    }
    for (const [key, brush] of brushes2.entries()) {
      if (!keysInDom.has(key))
        defsEl.appendChild(renderMarker(brush));
    }
  }
}
function syncShapes2(shapes, els, renderShape3) {
  for (const [shapesEl, customEl] of [
    [els.shapes, els.custom],
    [els.shapesBelow, els.customBelow]
  ]) {
    const [shapesG, customG] = [shapesEl, customEl].map((el) => el.querySelector("g"));
    const thisPlane = shapes.filter((s) => shapesEl === els.shapesBelow === !!s.shape.below);
    const hashesInDom = /* @__PURE__ */ new Map();
    for (const sc of thisPlane)
      hashesInDom.set(sc.hash, false);
    for (const root of [shapesG, customG]) {
      const toRemove = [];
      let el = root.firstElementChild, elHash;
      while (el) {
        elHash = el.getAttribute("cgHash");
        if (hashesInDom.has(elHash))
          hashesInDom.set(elHash, true);
        else
          toRemove.push(el);
        el = el.nextElementSibling;
      }
      for (const el2 of toRemove)
        root.removeChild(el2);
    }
    for (const sc of thisPlane.filter((s) => !hashesInDom.get(s.hash))) {
      for (const svg of renderShape3(sc)) {
        if (svg.isCustom)
          customG.appendChild(svg.el);
        else
          shapesG.appendChild(svg.el);
      }
    }
  }
}
function shapeHash({ orig, dest, brush, piece, modifiers, customSvg, label: label2, below }, shorten, current, bounds, pendingErase, angleCountOfDest) {
  var _a, _b;
  return [
    bounds.width,
    bounds.height,
    current,
    pendingErase && "pendingErase",
    angleCountOfDest,
    orig,
    dest,
    brush,
    shorten && "-",
    piece && pieceHash(piece),
    modifiers && modifiersHash(modifiers),
    customSvg && `custom-${textHash(customSvg.html)},${(_b = (_a = customSvg.center) == null ? void 0 : _a[0]) != null ? _b : "o"}`,
    label2 && `label-${textHash(label2.text)}`,
    below && "below"
  ].filter(Boolean).join(",");
}
var pieceHash = (piece) => [piece.color, piece.role, piece.scale].filter(Boolean).join(",");
var modifiersHash = (m) => [m.lineWidth, m.hilite].filter(Boolean).join(",");
function textHash(s) {
  let h3 = 0;
  for (let i2 = 0; i2 < s.length; i2++) {
    h3 = (h3 << 5) - h3 + s.charCodeAt(i2) >>> 0;
  }
  return h3.toString();
}
function renderShape2(state, { shape, current, pendingErase, hash: hash2 }, brushes2, dests, bounds) {
  var _a, _b, _c;
  const from = pos2user(orient(key2pos(shape.orig), state.orientation), bounds), to = shape.dest ? pos2user(orient(key2pos(shape.dest), state.orientation), bounds) : from, brush = shape.brush && makeCustomBrush(brushes2[shape.brush], shape.modifiers), slots = dests.get(shape.dest), svgs = [];
  if (brush) {
    const el = setAttributes(createElement2("g"), { cgHash: hash2 });
    svgs.push({ el });
    if (from[0] !== to[0] || from[1] !== to[1])
      el.appendChild(renderArrow(shape, brush, from, to, current, isShort(shape.dest, dests), pendingErase));
    else
      el.appendChild(renderCircle(brushes2[shape.brush], from, current, bounds, pendingErase, (_a = shape.modifiers) == null ? void 0 : _a.hilite));
  }
  if (shape.label) {
    const label2 = shape.label;
    (_b = label2.fill) != null ? _b : label2.fill = shape.brush && brushes2[shape.brush].color;
    const corner = shape.brush ? void 0 : "tr";
    svgs.push({ el: renderLabel(label2, hash2, from, to, slots, corner), isCustom: true });
  }
  if (shape.customSvg) {
    const on = (_c = shape.customSvg.center) != null ? _c : "orig";
    const [x, y] = on === "label" ? labelCoords(from, to, slots).map((c) => c - 0.5) : on === "dest" ? to : from;
    const el = setAttributes(createElement2("g"), { transform: `translate(${x},${y})`, cgHash: hash2 });
    el.innerHTML = `<svg width="1" height="1" viewBox="0 0 100 100">${shape.customSvg.html}</svg>`;
    svgs.push({ el, isCustom: true });
  }
  return svgs;
}
function renderCircle(brush, at, current, bounds, pendingErase, hiliteColor) {
  const widths = circleWidth(), radius = (bounds.width + bounds.height) / (4 * Math.max(bounds.width, bounds.height));
  function renderOneCircle(isHilite) {
    return setAttributes(createElement2("circle"), {
      stroke: isHilite ? hiliteColor : brush.color,
      "stroke-width": widths[current ? 0 : 1] * (isHilite ? 2 : 1),
      fill: "none",
      opacity: hiliteColor && !pendingErase ? 1 : opacity(brush, current, pendingErase),
      cx: at[0],
      cy: at[1],
      r: radius - widths[1] / 2
    });
  }
  if (!hiliteColor)
    return renderOneCircle(false);
  const g = setAttributes(createElement2("g"), { opacity: brush.opacity });
  const blurred = setAttributes(createElement2("g"), { filter: "url(#cg-filter-blur)" });
  blurred.appendChild(renderOneCircle(true));
  g.appendChild(blurred);
  g.appendChild(renderOneCircle(false));
  return g;
}
function renderArrow(s, brush, from, to, current, shorten, pendingErase) {
  var _a;
  function renderLine(isHilite) {
    var _a2;
    const m = arrowMargin(shorten && !current), dx = to[0] - from[0], dy = to[1] - from[1], angle = Math.atan2(dy, dx), xo = Math.cos(angle) * m, yo = Math.sin(angle) * m;
    const hilite = hiliteOf(s);
    return setAttributes(createElement2("line"), {
      stroke: isHilite ? hilite.color : brush.color,
      "stroke-width": lineWidth(brush, current) * (isHilite ? 1.14 : 1),
      "stroke-linecap": "round",
      "marker-end": `url(#arrowhead-${isHilite ? hilite.key : brush.key})`,
      opacity: ((_a2 = s.modifiers) == null ? void 0 : _a2.hilite) && !pendingErase ? 1 : opacity(brush, current, pendingErase),
      x1: from[0],
      y1: from[1],
      x2: to[0] - xo,
      y2: to[1] - yo
    });
  }
  if (!((_a = s.modifiers) == null ? void 0 : _a.hilite))
    return renderLine(false);
  const g = setAttributes(createElement2("g"), { opacity: brush.opacity });
  const blurred = setAttributes(createElement2("g"), { filter: "url(#cg-filter-blur)" });
  blurred.appendChild(filterBox(from, to));
  blurred.appendChild(renderLine(true));
  g.appendChild(blurred);
  g.appendChild(renderLine(false));
  return g;
}
function renderMarker(brush) {
  const marker = setAttributes(createElement2("marker"), {
    id: "arrowhead-" + brush.key,
    orient: "auto",
    overflow: "visible",
    markerWidth: 4,
    markerHeight: 4,
    refX: brush.key.startsWith("hilite") ? 1.86 : 2.05,
    refY: 2
  });
  marker.appendChild(setAttributes(createElement2("path"), {
    d: "M0,0 V4 L3,2 Z",
    fill: brush.color
  }));
  marker.setAttribute("cgKey", brush.key);
  return marker;
}
function renderLabel(label2, hash2, from, to, slots, corner) {
  var _a;
  const labelSize = 0.4, fontSize = labelSize * 0.75 ** label2.text.length, at = labelCoords(from, to, slots), cornerOff = corner === "tr" ? 0.4 : 0, g = setAttributes(createElement2("g"), {
    transform: `translate(${at[0] + cornerOff},${at[1] - cornerOff})`,
    cgHash: hash2
  });
  g.appendChild(setAttributes(createElement2("circle"), {
    r: labelSize / 2,
    "fill-opacity": corner ? 1 : 0.8,
    "stroke-opacity": corner ? 1 : 0.7,
    "stroke-width": 0.03,
    fill: (_a = label2.fill) != null ? _a : "#666",
    stroke: "white"
  }));
  const labelEl = setAttributes(createElement2("text"), {
    "font-size": fontSize,
    "font-family": "Noto Sans",
    "text-anchor": "middle",
    fill: "white",
    y: 0.13 * 0.75 ** label2.text.length
  });
  labelEl.innerHTML = label2.text;
  g.appendChild(labelEl);
  return g;
}
var orient = (pos, color) => color === "white" ? pos : [7 - pos[0], 7 - pos[1]];
var mod = (n, m) => (n % m + m) % m;
var rotateAngleSlot = (slot, steps) => mod(slot + steps, 16);
var anyTwoCloserThan90Degrees = (slots) => [...slots].some((slot) => [-3, -2, -1, 1, 2, 3].some((i2) => slots.has(rotateAngleSlot(slot, i2))));
var isShort = (dest, dests) => !!dest && dests.has(dest) && anyTwoCloserThan90Degrees(dests.get(dest));
var createElement2 = (tagName2) => document.createElementNS("http://www.w3.org/2000/svg", tagName2);
var angleCount = (dest, dests) => dest && dests.has(dest) ? dests.get(dest).size : 0;
function setAttributes(el, attrs) {
  for (const key in attrs) {
    if (Object.prototype.hasOwnProperty.call(attrs, key))
      el.setAttribute(key, attrs[key]);
  }
  return el;
}
var makeCustomBrush = (base, modifiers) => !modifiers ? base : {
  color: base.color,
  opacity: Math.round(base.opacity * 10) / 10,
  lineWidth: Math.round(modifiers.lineWidth || base.lineWidth),
  key: [base.key, modifiers.lineWidth].filter(Boolean).join("")
};
var circleWidth = () => [3 / 64, 4 / 64];
var lineWidth = (brush, current) => (brush.lineWidth || 10) * (current ? 0.85 : 1) / 64;
function hiliteOf(shape) {
  var _a;
  const hilite = (_a = shape.modifiers) == null ? void 0 : _a.hilite;
  return { key: hilite && `hilite-${hilite.replace("#", "")}`, color: hilite };
}
var opacity = (brush, current, pendingErase) => (brush.opacity || 1) * (pendingErase ? 0.6 : current ? 0.9 : 1);
var arrowMargin = (shorten) => (shorten ? 20 : 10) / 64;
function pos2user(pos, bounds) {
  const xScale = Math.min(1, bounds.width / bounds.height);
  const yScale = Math.min(1, bounds.height / bounds.width);
  return [(pos[0] - 3.5) * xScale, (3.5 - pos[1]) * yScale];
}
function filterBox(from, to) {
  const box = {
    from: [Math.floor(Math.min(from[0], to[0])), Math.floor(Math.min(from[1], to[1]))],
    to: [Math.ceil(Math.max(from[0], to[0])), Math.ceil(Math.max(from[1], to[1]))]
  };
  return setAttributes(createElement2("rect"), {
    x: box.from[0],
    y: box.from[1],
    width: box.to[0] - box.from[0],
    height: box.to[1] - box.from[1],
    fill: "none",
    stroke: "none"
  });
}
var angleToSlot = (angle) => mod(Math.round(angle * 8 / Math.PI), 16);
var moveAngle = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) + Math.PI;
var dist = (from, to) => Math.sqrt([from[0] - to[0], from[1] - to[1]].reduce((acc, x) => acc + x * x, 0));
function labelCoords(from, to, slots) {
  let mag = dist(from, to);
  const angle = moveAngle(from, to);
  if (slots) {
    mag -= 33 / 64;
    if (anyTwoCloserThan90Degrees(slots)) {
      mag -= 10 / 64;
      const slot = angleToSlot(angle);
      if (slot & 1 && [-1, 1].some((s) => slots.has(rotateAngleSlot(slot, s))))
        mag -= 0.4;
    }
  }
  return [from[0] - Math.cos(angle) * mag, from[1] - Math.sin(angle) * mag].map((c) => c + 0.5);
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/wrap.js
function renderWrap(element, s) {
  element.innerHTML = "";
  element.classList.add("cg-wrap");
  for (const c of colors)
    element.classList.toggle("orientation-" + c, s.orientation === c);
  element.classList.toggle("manipulable", !s.viewOnly);
  const container = createEl("cg-container");
  element.appendChild(container);
  const board = createEl("cg-board");
  container.appendChild(board);
  let shapesBelow;
  let shapes;
  let customBelow;
  let custom;
  let autoPieces;
  if (s.drawable.visible) {
    [shapesBelow, shapes] = ["cg-shapes-below", "cg-shapes"].map((cls) => svgContainer(cls, true));
    [customBelow, custom] = ["cg-custom-below", "cg-custom-svgs"].map((cls) => svgContainer(cls, false));
    autoPieces = createEl("cg-auto-pieces");
    container.appendChild(shapesBelow);
    container.appendChild(customBelow);
    container.appendChild(shapes);
    container.appendChild(custom);
    container.appendChild(autoPieces);
  }
  if (s.coordinates) {
    const orientClass = s.orientation === "black" ? " black" : "";
    const ranksPositionClass = s.ranksPosition === "left" ? " left" : "";
    if (s.coordinatesOnSquares) {
      const rankN = s.orientation === "white" ? (i2) => i2 + 1 : (i2) => 8 - i2;
      files.forEach((f, i2) => container.appendChild(renderCoords(ranks.map((r) => f + r), "squares rank" + rankN(i2) + orientClass + ranksPositionClass, i2 % 2 === 0 ? "black" : "white")));
    } else {
      container.appendChild(renderCoords(ranks, "ranks" + orientClass + ranksPositionClass, s.ranksPosition === "right" === (s.orientation === "white") ? "white" : "black"));
      container.appendChild(renderCoords(files, "files" + orientClass, opposite2(s.orientation)));
    }
  }
  let ghost;
  if (!s.viewOnly && s.draggable.enabled && s.draggable.showGhost) {
    ghost = createEl("piece", "ghost");
    setVisible(ghost, false);
    container.appendChild(ghost);
  }
  return { board, container, wrap: element, ghost, shapes, shapesBelow, custom, customBelow, autoPieces };
}
function svgContainer(cls, isShapes) {
  const svg = setAttributes(createElement2("svg"), {
    class: cls,
    viewBox: isShapes ? "-4 -4 8 8" : "-3.5 -3.5 8 8",
    preserveAspectRatio: "xMidYMid slice",
    style: "color-scheme:light only"
  });
  if (isShapes)
    svg.appendChild(createDefs());
  svg.appendChild(createElement2("g"));
  return svg;
}
function renderCoords(elems, className, firstColor) {
  const el = createEl("coords", className);
  let f;
  elems.forEach((elem, i2) => {
    const light = i2 % 2 === (firstColor === "white" ? 0 : 1);
    f = createEl("coord", `coord-${light ? "light" : "dark"}`);
    f.textContent = elem;
    el.appendChild(f);
  });
  return el;
}

// ../../node_modules/.pnpm/@lichess-org+chessground@10.5.0/node_modules/@lichess-org/chessground/dist/chessground.js
function Chessground(element, config) {
  const maybeState = defaults();
  configure(maybeState, config || {});
  function redrawAll() {
    var _a, _b;
    const prevUnbind = "dom" in maybeState ? maybeState.dom.unbind : void 0;
    const elements = renderWrap(element, maybeState), bounds = memo(() => elements.board.getBoundingClientRect()), redrawNow = (skipSvg) => {
      render3(state);
      if (elements.autoPieces)
        render2(state, elements.autoPieces);
      if (!skipSvg && elements.shapes)
        renderSvg(state, elements);
    }, onResize = () => {
      updateBounds(state);
      renderResized2(state);
      if (elements.autoPieces)
        renderResized(state);
    };
    const state = maybeState;
    state.dom = {
      elements,
      bounds,
      redraw: debounceRedraw(redrawNow),
      redrawNow,
      unbind: prevUnbind
    };
    state.drawable.prevSvgHash = "";
    updateBounds(state);
    redrawNow(false);
    bindBoard(state);
    if (!prevUnbind)
      state.dom.unbind = bindDocument(state, onResize);
    (_b = (_a = state.events).insert) == null ? void 0 : _b.call(_a, elements);
    return state;
  }
  return start3(redrawAll(), redrawAll);
}
function debounceRedraw(redrawNow) {
  let redrawing = false;
  return () => {
    if (redrawing)
      return;
    redrawing = true;
    requestAnimationFrame(() => {
      redrawNow();
      redrawing = false;
    });
  };
}

// ../lib/src/game/status.ts
var status = {
  created: 10,
  started: 20,
  aborted: 25,
  mate: 30,
  resign: 31,
  stalemate: 32,
  timeout: 33,
  draw: 34,
  outoftime: 35,
  cheat: 36,
  noStart: 37,
  unknownFinish: 38,
  insufficientMaterialClaim: 39,
  variantEnd: 60
};
var started = (data) => data.game.status.id >= status.started;
var finished = (data) => data.game.status.id >= status.mate;
var aborted = (data) => data.game.status.id === status.aborted;
var playing = (data) => started(data) && !finished(data) && !aborted(data);

// ../lib/src/game/sanWriter.ts
function decomposeUci(uci) {
  return [uci.slice(0, 2), uci.slice(2, 4), uci.slice(4, 5)];
}
function square(name) {
  return name.charCodeAt(0) - 97 + (name.charCodeAt(1) - 49) * 8;
}
function squareDist(a2, b) {
  const x1 = a2 & 7;
  const x2 = b & 7;
  const y1 = a2 >> 3;
  const y2 = b >> 3;
  return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2));
}
function isBlack(p2) {
  return p2 === p2.toLowerCase();
}
function readFen(fen) {
  const parts = fen.split(" ");
  const board = {
    pieces: {},
    turn: parts[1] === "w"
  };
  parts[0].split("/").slice(0, 8).forEach((row, y) => {
    let x = 0;
    row.split("").forEach((v) => {
      if (v === "~") return;
      const nb = parseInt(v, 10);
      if (nb) x += nb;
      else {
        board.pieces[(7 - y) * 8 + x] = v;
        x++;
      }
    });
  });
  return board;
}
function kingMovesTo(s) {
  return [s - 1, s - 9, s - 8, s - 7, s + 1, s + 9, s + 8, s + 7].filter(function(o) {
    return o >= 0 && o < 64 && squareDist(s, o) === 1;
  });
}
function knightMovesTo(s) {
  return [s + 17, s + 15, s + 10, s + 6, s - 6, s - 10, s - 15, s - 17].filter(function(o) {
    return o >= 0 && o < 64 && squareDist(s, o) <= 2;
  });
}
var ROOK_DELTAS = [8, 1, -8, -1];
var BISHOP_DELTAS = [9, -9, 7, -7];
var QUEEN_DELTAS = [...ROOK_DELTAS, ...BISHOP_DELTAS];
function slidingMovesTo(s, deltas, board) {
  const result = [];
  deltas.forEach(function(delta) {
    for (let square2 = s + delta; square2 >= 0 && square2 < 64 && squareDist(square2, square2 - delta) === 1; square2 += delta) {
      result.push(square2);
      if (board.pieces[square2]) break;
    }
  });
  return result;
}
function almostSanOf(board, uci, legalUcis) {
  if (uci.includes("@")) return fixCrazySan(uci);
  const move3 = decomposeUci(uci);
  const from = square(move3[0]);
  const to = square(move3[1]);
  const p2 = board.pieces[from];
  const d = board.pieces[to];
  const pt = board.pieces[from].toLowerCase();
  if (pt === "p") {
    let san2;
    if (uci.startsWith(uci[2])) san2 = move3[1];
    else san2 = uci[0] + "x" + move3[1];
    if (move3[2]) san2 += "=" + move3[2].toUpperCase();
    return san2;
  }
  if (pt === "k" && (d && isBlack(p2) === isBlack(d) || squareDist(from, to) > 1)) {
    if (to < from) return "O-O-O";
    else return "O-O";
  }
  let san = pt.toUpperCase();
  let candidates = [];
  if (pt === "k") candidates = kingMovesTo(to);
  else if (pt === "n") candidates = knightMovesTo(to);
  else if (pt === "r") candidates = slidingMovesTo(to, ROOK_DELTAS, board);
  else if (pt === "b") candidates = slidingMovesTo(to, BISHOP_DELTAS, board);
  else if (pt === "q") candidates = slidingMovesTo(to, QUEEN_DELTAS, board);
  let rank = false;
  let file = false;
  for (let i2 = 0; i2 < candidates.length; i2++) {
    if (candidates[i2] === from || board.pieces[candidates[i2]] !== p2) continue;
    if (legalUcis && !legalUcis.has(makeSquare(candidates[i2]) + move3[1])) continue;
    if (from >> 3 === candidates[i2] >> 3) file = true;
    if ((from & 7) === (candidates[i2] & 7)) rank = true;
    else file = true;
  }
  if (file) san += uci[0];
  if (rank) san += uci[1];
  if (d) san += "x";
  san += move3[1];
  return san;
}
function sanWriter(fen, ucis) {
  const board = readFen(fen);
  const sans = {};
  const legalUcis = new Set(ucis);
  ucis.forEach(function(uci) {
    const san = almostSanOf(board, uci, legalUcis);
    sans[san] = uci;
    if (san.includes("x")) sans[san.replace("x", "")] = uci;
  });
  return sans;
}
function sanToUci(san, legalSans) {
  if (san in legalSans) return legalSans[san];
  const lowered = san.toLowerCase();
  for (const i2 in legalSans) if (i2.toLowerCase() === lowered) return legalSans[i2];
  return void 0;
}
var sanToWords = (san) => san.split("").map((c) => {
  if (c === "x") return i18n.nvui.sanTakes;
  if (c === "+") return i18n.nvui.sanCheck;
  if (c === "#") return i18n.nvui.sanCheckmate;
  if (c === "=") return i18n.nvui.sanPromotesTo;
  if (c === "@") return i18n.nvui.sanDroppedOn;
  const code = c.charCodeAt(0);
  if (code > 48 && code < 58) return c;
  if (code > 96 && code < 105) return c.toUpperCase();
  const role = charToRole(c);
  return role ? transRole(role) : c;
}).join(" ").replace("O - O - O", i18n.nvui.sanLongCastling).replace("O - O", i18n.nvui.sanShortCastling);
var transRole = (role) => i18n.nvui[role] || role;
function speakable(san) {
  return !san ? i18n.nvui.gameStart : sanToWords(san).replace(/^A /, '"A"').replace(/(\d) E (\d)/, "$1,E $2").replace(/C /, "c ").replace(/F /, "f ").replace(/(\d) H (\d)/, "$1H$2").replace(/(\d) H (\d)/, "$1H$2");
}

// ../lib/src/game/index.ts
var playable = (data) => data.game.status.id < status.aborted && !imported(data);
var isPlayerPlaying = (data) => playable(data) && !data.player.spectator;
var isPlayerTurn = (data) => isPlayerPlaying(data) && data.game.player === data.player.color;
var mandatory = (data) => !!data.tournament || !!data.simul || !!data.swiss;
var playedTurns = (data) => data.game.turns - (data.game.startedAtTurn || 0);
var bothPlayersHavePlayed = (data) => playedTurns(data) > 1;
var abortable = (data) => {
  var _a;
  return playable(data) && !bothPlayersHavePlayed(data) && !mandatory(data) && !((_a = data.game.rules) == null ? void 0 : _a.includes("noAbort"));
};
var rematchable = (data) => {
  var _a;
  return !((_a = data.game.rules) == null ? void 0 : _a.includes("noRematch"));
};
var takebackable = (data) => playable(data) && data.takebackable && bothPlayersHavePlayed(data) && !data.player.proposingTakeback && !data.opponent.proposingTakeback;
var drawable = (data) => playable(data) && data.game.turns >= 2 && !data.player.offeringDraw && !hasAi(data) && drawableSwiss(data);
var drawableSwiss = (data) => !data.swiss || playedTurns(data) >= 60;
var resignable = (data) => playable(data) && !abortable(data);
var berserkableBy = (data) => !!data.tournament && data.tournament.berserkable && isPlayerPlaying(data) && !bothPlayersHavePlayed(data);
var moretimeable = (data) => isPlayerPlaying(data) && data.moretimeable && (!!data.clock || !!data.correspondence && data.correspondence[data.opponent.color] < data.correspondence.increment - 3600);
var imported = (data) => data.game.source === "import";
var replayable = (data) => imported(data) || finished(data) || aborted(data) && bothPlayersHavePlayed(data);
function getPlayer(data, color) {
  if (data.player.color === color) return data.player;
  if (data.opponent.color === color) return data.opponent;
  return null;
}
var hasAi = (data) => !!(data.player.ai || data.opponent.ai);
var userAnalysable = (data) => finished(data) || playable(data) && (!data.clock || !isPlayerPlaying(data));
var isCorrespondence = (data) => data.game.speed === "correspondence";
var setOnGame = (data, color, onGame) => {
  const player = getPlayer(data, color);
  onGame = onGame || !!player.ai;
  player.onGame = onGame;
  if (onGame) setGone(data, color, false);
};
var setGone = (data, color, gone) => {
  const player = getPlayer(data, color);
  player.isGone = !player.ai && gone;
  if (player.isGone === false && player.user) player.user.online = true;
};
var isSwitchable = (data) => isCorrespondence(data) || !hasAi(data) && !!data.simul;

// ../lib/src/prefs.ts
var Coords = {
  Hidden: 0,
  Inside: 1,
  Outside: 2,
  All: 3
};
var AutoQueen = {
  Never: 1,
  OnPremove: 2,
  Always: 3
};
var ShowClockTenths = {
  Never: 0,
  Below10Secs: 1,
  Always: 2
};
var ShowResizeHandle = {
  Never: 0,
  OnlyAtStart: 1,
  Always: 2
};
var MoveEvent = {
  Click: 0,
  Drag: 1,
  ClickOrDrag: 2
};
var Replay = {
  Never: 0,
  OnlySlowGames: 1,
  Always: 2
};

export {
  init,
  h,
  thunk,
  attributesModule,
  classModule,
  pubsub,
  throttlePromiseDelay,
  throttle,
  debounce,
  objectStorage,
  onInsert,
  bind,
  bindClickAndFocus,
  dataIcon,
  hl,
  noTrans,
  userLink,
  profileUrl,
  ratingDiff,
  defined,
  elemAt,
  propWithEffect,
  toggle,
  memoize,
  onClickAway,
  requestIdleCallbackSafe,
  myUserId,
  repeater,
  blurIfPrimaryClick,
  blurIfEscape,
  blurOnEscape,
  userPattern,
  isMoreThanText,
  enhance,
  storage,
  tempStorage,
  storedStringProp,
  storedBooleanProp,
  storedStringPropWithEffect,
  storedBooleanPropWithEffect,
  storedIntProp,
  storedIntPropWithEffect,
  once,
  licon,
  displayColumns,
  isTouchDevice,
  isMobile,
  isSafari,
  isMac,
  addPointerListeners,
  cmnToggleProp,
  cmnToggleWrap,
  toggleButton,
  boardMenu,
  jsonSimple,
  json,
  text,
  form,
  enter,
  rangeConfig,
  boolPrefXhrToggle,
  spinnerVdom,
  domDialog,
  alert,
  confirm,
  div,
  i,
  button,
  span,
  strong,
  li,
  table,
  tbody,
  tr,
  td,
  a,
  input,
  textarea,
  files,
  pos2key,
  key2pos,
  uciToMove,
  opposite2 as opposite,
  samePiece,
  diff,
  knightDir,
  rookDir,
  bishopDir,
  queenDir,
  kingDirNonCastling,
  pawnDirCapture,
  pawnDirAdvance,
  squaresBetween,
  adjacentSquares,
  squareShiftedVertically,
  dragNewPiece,
  setDropMode,
  cancelDropMode,
  Chessground,
  RANK_NAMES,
  COLORS,
  ROLES,
  opposite as opposite2,
  roleToChar,
  charToRole,
  makeSquare,
  parseUci,
  chessgroundDests,
  lichessRules,
  parseFen,
  setupPosition,
  isContained,
  destsToUcis,
  plyToTurn,
  plyColor,
  capitalize,
  plyOpponentColor,
  setClockWidget,
  wsConnect,
  wsDestroy,
  wsSign,
  wsVersion,
  wsAverageLag,
  finished,
  aborted,
  playing,
  square,
  squareDist,
  readFen,
  almostSanOf,
  sanWriter,
  sanToUci,
  sanToWords,
  transRole,
  speakable,
  playable,
  isPlayerPlaying,
  isPlayerTurn,
  playedTurns,
  bothPlayersHavePlayed,
  abortable,
  rematchable,
  takebackable,
  drawable,
  drawableSwiss,
  resignable,
  berserkableBy,
  moretimeable,
  replayable,
  userAnalysable,
  setOnGame,
  setGone,
  isSwitchable,
  Coords,
  AutoQueen,
  ShowClockTenths,
  ShowResizeHandle,
  MoveEvent,
  Replay
};
//# sourceMappingURL=lib.NXQBKHZD.js.map
