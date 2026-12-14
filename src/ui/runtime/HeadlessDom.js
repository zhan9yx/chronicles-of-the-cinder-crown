/**
 * @file src/ui/runtime/HeadlessDom.js
 * Lightweight isomorphic headless W3C DOM subset with exact DOM mutation counters.
 *
 * Enables ModalManager, FocusManager, ViewBinding, KeyedList, and UI controllers to run
 * identically in browser DOM and Node.js unit tests while measuring exact text, attribute,
 * class, style, childList, and innerHTML mutation counts.
 */

function escapeHtmlText(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toCamelDatasetKey(attrAfterData) {
  return attrAfterData.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
}

function toKebabDatasetAttr(propKey) {
  return `data-${String(propKey).replace(/([A-Z])/g, '-$1').toLowerCase()}`;
}

function matchesSimpleSelector(el, rawSel) {
  if (!el || el.nodeType !== 1) return false;
  const sel = rawSel.trim();
  if (!sel) return false;
  if (sel === '*') return true;

  // Exclude :not(...) clauses first
  let base = sel;
  const notMatches = [...sel.matchAll(/:not\(([^)]+)\)/g)];
  for (const m of notMatches) {
    if (matchesSimpleSelector(el, m[1])) {
      return false;
    }
    base = base.replace(m[0], '');
  }

  // Extract attribute selectors [attr] or [attr="val"] or [attr='val']
  const attrMatches = [...base.matchAll(/\[([a-zA-Z0-9_:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]+)))?\]/g)];
  for (const m of attrMatches) {
    const attrName = m[1];
    const expected = m[2] ?? m[3] ?? m[4];
    if (!el.hasAttribute(attrName)) return false;
    if (expected !== undefined && el.getAttribute(attrName) !== expected) {
      return false;
    }
    base = base.replace(m[0], '');
  }

  base = base.trim();
  if (!base) return true;

  // Extract #id and .class tokens
  const idMatch = base.match(/#([a-zA-Z0-9_:-]+)/);
  if (idMatch) {
    if (el.id !== idMatch[1]) return false;
    base = base.replace(idMatch[0], '');
  }

  const classMatches = [...base.matchAll(/\.([a-zA-Z0-9_:-]+)/g)];
  for (const cm of classMatches) {
    if (!el.classList.contains(cm[1])) return false;
    base = base.replace(cm[0], '');
  }

  const tagPart = base.trim();
  if (tagPart && el.tagName !== tagPart.toUpperCase()) {
    return false;
  }
  return true;
}

function matchesSelector(el, selectorGroup) {
  if (!el || el.nodeType !== 1 || typeof selectorGroup !== 'string') return false;
  const branches = selectorGroup.split(',').map((s) => s.trim()).filter(Boolean);
  for (const branch of branches) {
    const parts = branch.split(/\s+/).filter(Boolean);
    if (parts.length === 0) continue;
    if (!matchesSimpleSelector(el, parts[parts.length - 1])) continue;
    let curr = el.parentElement;
    let pi = parts.length - 2;
    while (pi >= 0 && curr) {
      if (matchesSimpleSelector(curr, parts[pi])) {
        pi -= 1;
      }
      curr = curr.parentElement;
    }
    if (pi < 0) return true;
  }
  return false;
}

export class HeadlessTextNode {
  constructor(text, ownerDocument) {
    this.nodeType = 3;
    this.nodeName = '#text';
    this.ownerDocument = ownerDocument;
    this.parentNode = null;
    this._data = String(text ?? '');
  }

  get parentElement() {
    return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null;
  }

  get data() {
    return this._data;
  }

  set data(val) {
    const next = String(val ?? '');
    if (this._data !== next) {
      this._data = next;
      if (this.ownerDocument?.mutationStats) {
        this.ownerDocument.mutationStats.textMutations += 1;
      }
    }
  }

  get nodeValue() {
    return this._data;
  }

  set nodeValue(val) {
    this.data = val;
  }

  get textContent() {
    return this._data;
  }

  set textContent(val) {
    this.data = val;
  }

  get nextSibling() {
    if (!this.parentNode) return null;
    const siblings = this.parentNode.childNodes;
    const idx = siblings.indexOf(this);
    return idx >= 0 && idx + 1 < siblings.length ? siblings[idx + 1] : null;
  }

  get previousSibling() {
    if (!this.parentNode) return null;
    const siblings = this.parentNode.childNodes;
    const idx = siblings.indexOf(this);
    return idx > 0 ? siblings[idx - 1] : null;
  }

  remove() {
    if (this.parentNode) {
      this.parentNode.removeChild(this);
    }
  }
}

export class HeadlessDocumentFragment {
  constructor(ownerDocument) {
    this.nodeType = 11;
    this.nodeName = '#document-fragment';
    this.ownerDocument = ownerDocument;
    this.childNodes = [];
    this.parentNode = null;
  }

  get children() {
    return this.childNodes.filter((n) => n.nodeType === 1);
  }

  appendChild(child) {
    if (!child) return child;
    if (child.nodeType === 11) {
      for (const c of [...child.childNodes]) {
        this.appendChild(c);
      }
      return child;
    }
    if (child.parentNode) {
      child.parentNode.removeChild(child);
    }
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  removeChild(child) {
    const idx = this.childNodes.indexOf(child);
    if (idx >= 0) {
      this.childNodes.splice(idx, 1);
      child.parentNode = null;
    }
    return child;
  }
}

class HeadlessClassList {
  constructor(element) {
    this._el = element;
  }

  _tokens() {
    const raw = this._el._className;
    return raw ? raw.split(/\s+/).filter(Boolean) : [];
  }

  _commit(tokens) {
    const joined = tokens.join(' ');
    if (this._el._className !== joined) {
      this._el._className = joined;
      if (joined) {
        this._el._attributes.set('class', joined);
      } else {
        this._el._attributes.delete('class');
      }
      if (this._el.ownerDocument?.mutationStats) {
        this._el.ownerDocument.mutationStats.classMutations += 1;
      }
    }
  }

  contains(token) {
    return this._tokens().includes(String(token));
  }

  add(...tokensToAdd) {
    const set = new Set(this._tokens());
    for (const t of tokensToAdd) {
      if (t) set.add(String(t));
    }
    this._commit([...set]);
  }

  remove(...tokensToRemove) {
    const rem = new Set(tokensToRemove.map(String));
    const filtered = this._tokens().filter((t) => !rem.has(t));
    this._commit(filtered);
  }

  toggle(token, force) {
    const str = String(token);
    const has = this.contains(str);
    const shouldAdd = force !== undefined ? Boolean(force) : !has;
    if (shouldAdd) {
      if (!has) this.add(str);
      return true;
    }
    if (has) this.remove(str);
    return false;
  }
}

function createTrackedStyle(element) {
  const backing = {
    setProperty(prop, value) {
      const strVal = value === null || value === undefined ? '' : String(value);
      if (backing[prop] !== strVal) {
        backing[prop] = strVal;
        if (element.ownerDocument?.mutationStats) {
          element.ownerDocument.mutationStats.styleMutations += 1;
        }
      }
    },
    getPropertyValue(prop) {
      return backing[prop] || '';
    },
    removeProperty(prop) {
      const prev = backing[prop] || '';
      if (prop in backing) {
        delete backing[prop];
        if (element.ownerDocument?.mutationStats) {
          element.ownerDocument.mutationStats.styleMutations += 1;
        }
      }
      return prev;
    }
  };

  return new Proxy(backing, {
    set(target, prop, value) {
      if (prop === 'cssText') {
        target.cssText = String(value ?? '');
        if (element.ownerDocument?.mutationStats) {
          element.ownerDocument.mutationStats.styleMutations += 1;
        }
        return true;
      }
      const next = value === null || value === undefined ? '' : String(value);
      if (target[prop] !== next) {
        target[prop] = next;
        if (element.ownerDocument?.mutationStats) {
          element.ownerDocument.mutationStats.styleMutations += 1;
        }
      }
      return true;
    }
  });
}

function createTrackedDataset(element) {
  const store = {};
  return new Proxy(store, {
    get(target, prop) {
      if (typeof prop !== 'string') return target[prop];
      return target[prop];
    },
    set(target, prop, value) {
      if (typeof prop !== 'string') {
        target[prop] = value;
        return true;
      }
      const str = String(value ?? '');
      if (target[prop] !== str) {
        target[prop] = str;
        const attrName = toKebabDatasetAttr(prop);
        if (element._attributes.get(attrName) !== str) {
          element._attributes.set(attrName, str);
          if (element.ownerDocument?.mutationStats) {
            element.ownerDocument.mutationStats.attributeMutations += 1;
          }
        }
      }
      return true;
    },
    deleteProperty(target, prop) {
      if (typeof prop === 'string' && prop in target) {
        delete target[prop];
        const attrName = toKebabDatasetAttr(prop);
        element._attributes.delete(attrName);
        if (element.ownerDocument?.mutationStats) {
          element.ownerDocument.mutationStats.attributeMutations += 1;
        }
      }
      return true;
    }
  });
}

export class HeadlessElement {
  constructor(tagName, ownerDocument) {
    this.nodeType = 1;
    this.tagName = String(tagName || 'DIV').toUpperCase();
    this.nodeName = this.tagName;
    this.ownerDocument = ownerDocument;
    this.parentNode = null;

    this._id = '';
    this._className = '';
    this._hidden = false;
    this._inert = false;
    this._disabled = false;
    this._tabIndex = undefined;
    this._rawInnerHtml = null;

    this._attributes = new Map();
    this.childNodes = [];
    this.classList = new HeadlessClassList(this);
    this.style = createTrackedStyle(this);
    this.dataset = createTrackedDataset(this);
    this._rawDatasetTarget = null;
    this._listeners = new Map();

    this.scrollTop = 0;
    this.scrollLeft = 0;
    this.clientHeight = 480;
    this.clientWidth = 640;
  }

  get attributes() {
    return this._attributes;
  }

  get parentElement() {
    return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null;
  }

  get children() {
    return this.childNodes.filter((n) => n.nodeType === 1);
  }

  get firstChild() {
    return this.childNodes.length > 0 ? this.childNodes[0] : null;
  }

  get lastChild() {
    return this.childNodes.length > 0 ? this.childNodes[this.childNodes.length - 1] : null;
  }

  get firstElementChild() {
    return this.children[0] || null;
  }

  get nextSibling() {
    if (!this.parentNode) return null;
    const siblings = this.parentNode.childNodes;
    const idx = siblings.indexOf(this);
    return idx >= 0 && idx + 1 < siblings.length ? siblings[idx + 1] : null;
  }

  get previousSibling() {
    if (!this.parentNode) return null;
    const siblings = this.parentNode.childNodes;
    const idx = siblings.indexOf(this);
    return idx > 0 ? siblings[idx - 1] : null;
  }

  get isConnected() {
    let curr = this;
    while (curr) {
      if (curr === this.ownerDocument?.documentElement || curr === this.ownerDocument?.body || curr === this.ownerDocument?.head) {
        return true;
      }
      curr = curr.parentNode;
    }
    return false;
  }

  get id() {
    return this._id;
  }

  set id(val) {
    const s = String(val ?? '');
    if (this._id !== s) {
      this._id = s;
      if (s) this._attributes.set('id', s);
      else this._attributes.delete('id');
      if (this.ownerDocument?.mutationStats) {
        this.ownerDocument.mutationStats.attributeMutations += 1;
      }
    }
  }

  get className() {
    return this._className;
  }

  set className(val) {
    const s = String(val ?? '').trim();
    if (this._className !== s) {
      this._className = s;
      if (s) this._attributes.set('class', s);
      else this._attributes.delete('class');
      if (this.ownerDocument?.mutationStats) {
        this.ownerDocument.mutationStats.classMutations += 1;
      }
    }
  }

  get hidden() {
    return this._hidden;
  }

  set hidden(val) {
    const b = Boolean(val);
    if (this._hidden !== b) {
      this._hidden = b;
      if (b) this._attributes.set('hidden', '');
      else this._attributes.delete('hidden');
      if (this.ownerDocument?.mutationStats) {
        this.ownerDocument.mutationStats.attributeMutations += 1;
      }
    }
  }

  get inert() {
    return this._inert;
  }

  set inert(val) {
    const b = Boolean(val);
    if (this._inert !== b) {
      this._inert = b;
      if (b) this._attributes.set('inert', '');
      else this._attributes.delete('inert');
      if (this.ownerDocument?.mutationStats) {
        this.ownerDocument.mutationStats.attributeMutations += 1;
      }
    }
  }

  get disabled() {
    return this._disabled;
  }

  set disabled(val) {
    const b = Boolean(val);
    if (this._disabled !== b) {
      this._disabled = b;
      if (b) this._attributes.set('disabled', '');
      else this._attributes.delete('disabled');
      if (this.ownerDocument?.mutationStats) {
        this.ownerDocument.mutationStats.attributeMutations += 1;
      }
    }
  }

  get tabIndex() {
    if (this._tabIndex !== undefined) return this._tabIndex;
    if (['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(this.tagName)) return 0;
    if (this.tagName === 'A' && this._attributes.has('href')) return 0;
    return -1;
  }

  set tabIndex(val) {
    const n = Number(val);
    const intVal = Number.isFinite(n) ? Math.trunc(n) : -1;
    if (this._tabIndex !== intVal) {
      this._tabIndex = intVal;
      this._attributes.set('tabindex', String(intVal));
      if (this.ownerDocument?.mutationStats) {
        this.ownerDocument.mutationStats.attributeMutations += 1;
      }
    }
  }

  hasAttribute(name) {
    return this._attributes.has(String(name));
  }

  getAttribute(name) {
    const k = String(name);
    return this._attributes.has(k) ? this._attributes.get(k) : null;
  }

  setAttribute(name, value) {
    const k = String(name);
    const v = String(value ?? '');
    if (this._attributes.get(k) === v) return;
    this._attributes.set(k, v);
    if (this.ownerDocument?.mutationStats) {
      this.ownerDocument.mutationStats.attributeMutations += 1;
    }
    if (k === 'id') this._id = v;
    else if (k === 'class') this._className = v;
    else if (k === 'hidden') this._hidden = true;
    else if (k === 'inert') this._inert = true;
    else if (k === 'disabled') this._disabled = true;
    else if (k === 'tabindex') {
      const n = Number.parseInt(v, 10);
      this._tabIndex = Number.isNaN(n) ? -1 : n;
    } else if (k.startsWith('data-')) {
      const camel = toCamelDatasetKey(k.slice(5));
      this.dataset[camel] = v;
    }
  }

  removeAttribute(name) {
    const k = String(name);
    if (!this._attributes.has(k)) return;
    this._attributes.delete(k);
    if (this.ownerDocument?.mutationStats) {
      this.ownerDocument.mutationStats.attributeMutations += 1;
    }
    if (k === 'id') this._id = '';
    else if (k === 'class') this._className = '';
    else if (k === 'hidden') this._hidden = false;
    else if (k === 'inert') this._inert = false;
    else if (k === 'disabled') this._disabled = false;
    else if (k === 'tabindex') this._tabIndex = undefined;
    else if (k.startsWith('data-')) {
      const camel = toCamelDatasetKey(k.slice(5));
      delete this.dataset[camel];
    }
  }

  appendChild(child) {
    if (!child) return child;
    this._rawInnerHtml = null;
    if (child.nodeType === 11) {
      for (const c of [...child.childNodes]) {
        this.appendChild(c);
      }
      return child;
    }
    if (child.parentNode) {
      if (child.parentNode === this && this.childNodes[this.childNodes.length - 1] === child) {
        return child;
      }
      child.parentNode.removeChild(child);
    }
    child.parentNode = this;
    this.childNodes.push(child);
    if (this.ownerDocument?.mutationStats) {
      this.ownerDocument.mutationStats.childListMutations += 1;
    }
    return child;
  }

  insertBefore(newNode, referenceNode) {
    if (!newNode) return newNode;
    if (!referenceNode) return this.appendChild(newNode);
    this._rawInnerHtml = null;
    if (newNode === referenceNode) return newNode;
    if (newNode.nodeType === 11) {
      for (const c of [...newNode.childNodes]) {
        this.insertBefore(c, referenceNode);
      }
      return newNode;
    }
    if (newNode.parentNode === this) {
      const curIdx = this.childNodes.indexOf(newNode);
      const refIdx = this.childNodes.indexOf(referenceNode);
      if (curIdx >= 0 && curIdx + 1 === refIdx) {
        return newNode;
      }
    }
    if (newNode.parentNode) {
      newNode.parentNode.removeChild(newNode);
    }
    const refIdx = this.childNodes.indexOf(referenceNode);
    if (refIdx === -1) {
      return this.appendChild(newNode);
    }
    newNode.parentNode = this;
    this.childNodes.splice(refIdx, 0, newNode);
    if (this.ownerDocument?.mutationStats) {
      this.ownerDocument.mutationStats.childListMutations += 1;
    }
    return newNode;
  }

  removeChild(child) {
    const idx = this.childNodes.indexOf(child);
    if (idx === -1) return child;
    this._rawInnerHtml = null;
    this.childNodes.splice(idx, 1);
    child.parentNode = null;
    if (this.ownerDocument?.mutationStats) {
      this.ownerDocument.mutationStats.childListMutations += 1;
    }
    if (this.ownerDocument && this.ownerDocument.activeElement === child) {
      this.ownerDocument.activeElement = this.ownerDocument.body;
    }
    return child;
  }

  replaceChildren(...nodes) {
    this._rawInnerHtml = null;
    while (this.childNodes.length > 0) {
      const last = this.childNodes.pop();
      last.parentNode = null;
    }
    if (this.ownerDocument?.mutationStats) {
      this.ownerDocument.mutationStats.childListMutations += 1;
    }
    for (const n of nodes) {
      if (typeof n === 'string') {
        this.appendChild(new HeadlessTextNode(n, this.ownerDocument));
      } else if (n) {
        this.appendChild(n);
      }
    }
  }

  remove() {
    if (this.parentNode) {
      this.parentNode.removeChild(this);
    }
  }

  contains(other) {
    let curr = other;
    while (curr) {
      if (curr === this) return true;
      curr = curr.parentNode;
    }
    return false;
  }

  get textContent() {
    if (this._rawInnerHtml !== null && this.childNodes.length === 0) {
      return this._rawInnerHtml.replace(/<[^>]+>/g, '');
    }
    let out = '';
    for (const n of this.childNodes) {
      out += n.textContent;
    }
    return out;
  }

  set textContent(val) {
    const str = String(val ?? '');
    this._rawInnerHtml = null;
    if (this.childNodes.length === 1 && this.childNodes[0].nodeType === 3) {
      this.childNodes[0].data = str;
      return;
    }
    if (this.childNodes.length === 0 && str === '') {
      return;
    }
    while (this.childNodes.length > 0) {
      const c = this.childNodes.pop();
      c.parentNode = null;
    }
    if (str !== '') {
      const tn = new HeadlessTextNode(str, this.ownerDocument);
      tn.parentNode = this;
      this.childNodes.push(tn);
    }
    if (this.ownerDocument?.mutationStats) {
      this.ownerDocument.mutationStats.textMutations += 1;
    }
  }

  get outerHTML() {
    const tag = this.tagName.toLowerCase();
    const attrParts = [];
    for (const [k, v] of this._attributes.entries()) {
      if (v === '') attrParts.push(k);
      else attrParts.push(`${k}="${escapeHtmlText(v)}"`);
    }
    const attrStr = attrParts.length > 0 ? ` ${attrParts.join(' ')}` : '';
    if (this.tagName === 'IMG' || this.tagName === 'BR' || this.tagName === 'HR' || this.tagName === 'INPUT') {
      return `<${tag}${attrStr} />`;
    }
    return `<${tag}${attrStr}>${this.innerHTML}</${tag}>`;
  }

  get innerHTML() {
    if (this._rawInnerHtml !== null && this.childNodes.length === 0) {
      return this._rawInnerHtml;
    }
    return this.childNodes
      .map((n) => (n.nodeType === 3 ? escapeHtmlText(n.data) : n.outerHTML || ''))
      .join('');
  }

  set innerHTML(val) {
    const str = String(val ?? '');
    while (this.childNodes.length > 0) {
      const c = this.childNodes.pop();
      c.parentNode = null;
    }
    this._rawInnerHtml = str === '' ? null : str;
    if (this.ownerDocument?.mutationStats) {
      this.ownerDocument.mutationStats.innerHTMLAssignments += 1;
      this.ownerDocument.mutationStats.childListMutations += 1;
    }
  }

  focus() {
    if (this._disabled || this._hidden) return;
    // Do not allow focusing an element inside an inert subtree
    let p = this;
    while (p) {
      if (p._inert) return;
      p = p.parentElement;
    }
    if (this.ownerDocument) {
      const prev = this.ownerDocument.activeElement;
      if (prev === this) return;
      this.ownerDocument.activeElement = this;
      if (prev && typeof prev.dispatchEvent === 'function') {
        prev.dispatchEvent({ type: 'blur', target: prev });
      }
      this.dispatchEvent({ type: 'focus', target: this });
    }
  }

  releaseFocus() {
    if (this.ownerDocument && this.ownerDocument.activeElement === this) {
      this.ownerDocument.activeElement = this.ownerDocument.body;
      this.dispatchEvent({ type: 'blur', target: this });
    }
  }

  matches(selector) {
    return matchesSelector(this, selector);
  }

  closest(selector) {
    let curr = this;
    while (curr && curr.nodeType === 1) {
      if (matchesSelector(curr, selector)) return curr;
      curr = curr.parentElement;
    }
    return null;
  }

  querySelector(selector) {
    for (const ch of this.children) {
      if (matchesSelector(ch, selector)) return ch;
      const found = ch.querySelector(selector);
      if (found) return found;
    }
    return null;
  }

  querySelectorAll(selector) {
    const results = [];
    const walk = (node) => {
      for (const ch of node.children) {
        if (matchesSelector(ch, selector)) results.push(ch);
        walk(ch);
      }
    };
    walk(this);
    return results;
  }

  addEventListener(type, listener) {
    if (typeof listener !== 'function') return;
    const key = String(type);
    if (!this._listeners.has(key)) this._listeners.set(key, new Set());
    this._listeners.get(key).add(listener);
  }

  removeEventListener(type, listener) {
    this._listeners.get(String(type))?.delete(listener);
  }

  dispatchEvent(event) {
    const evt = event && typeof event === 'object' ? event : { type: String(event) };
    if (!evt.target) evt.target = this;
    let stopped = false;
    const origStop = evt.stopPropagation;
    evt.stopPropagation = () => {
      stopped = true;
      if (typeof origStop === 'function') origStop.call(evt);
    };

    let curr = this;
    while (curr) {
      evt.currentTarget = curr;
      const set = curr._listeners?.get(evt.type);
      if (set) {
        for (const fn of [...set]) {
          fn(evt);
        }
      }
      if (stopped || evt.bubbles === false || evt.type === 'focus' || evt.type === 'blur') {
        break;
      }
      curr = curr.parentNode;
    }
    return !evt.defaultPrevented;
  }
}

export function createHeadlessUiDom() {
  const docListeners = new Map();
  const mutationStats = {
    textMutations: 0,
    attributeMutations: 0,
    classMutations: 0,
    styleMutations: 0,
    childListMutations: 0,
    innerHTMLAssignments: 0
  };

  const doc = {
    nodeType: 9,
    nodeName: '#document',
    documentElement: null,
    head: null,
    body: null,
    activeElement: null,
    mutationStats,
    resetMutationStats() {
      mutationStats.textMutations = 0;
      mutationStats.attributeMutations = 0;
      mutationStats.classMutations = 0;
      mutationStats.styleMutations = 0;
      mutationStats.childListMutations = 0;
      mutationStats.innerHTMLAssignments = 0;
    },
    getTotalMutations() {
      return (
        mutationStats.textMutations +
        mutationStats.attributeMutations +
        mutationStats.classMutations +
        mutationStats.styleMutations +
        mutationStats.childListMutations
      );
    },
    getListenerCount(type) {
      if (type !== undefined) {
        return docListeners.get(String(type))?.size || 0;
      }
      let total = 0;
      for (const set of docListeners.values()) total += set.size;
      return total;
    },
    createElement(tagName) {
      return new HeadlessElement(tagName, doc);
    },
    createTextNode(text) {
      return new HeadlessTextNode(text, doc);
    },
    createDocumentFragment() {
      return new HeadlessDocumentFragment(doc);
    },
    getElementById(id) {
      if (!id) return null;
      return (
        doc.head?.querySelector(`#${id}`) ||
        doc.body?.querySelector(`#${id}`) ||
        null
      );
    },
    querySelector(sel) {
      return doc.documentElement?.querySelector(sel) || null;
    },
    querySelectorAll(sel) {
      return doc.documentElement?.querySelectorAll(sel) || [];
    },
    addEventListener(type, fn) {
      if (typeof fn !== 'function') return;
      const k = String(type);
      if (!docListeners.has(k)) docListeners.set(k, new Set());
      docListeners.get(k).add(fn);
    },
    removeEventListener(type, fn) {
      docListeners.get(String(type))?.delete(fn);
    },
    dispatchEvent(evt) {
      const set = docListeners.get(evt?.type);
      if (set) {
        for (const fn of [...set]) fn(evt);
      }
      return true;
    }
  };

  doc.documentElement = new HeadlessElement('HTML', doc);
  doc.head = new HeadlessElement('HEAD', doc);
  doc.body = new HeadlessElement('BODY', doc);
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);
  doc.activeElement = doc.body;
  doc.resetMutationStats();

  return doc;
}

export function resolveDocument(documentRef = null) {
  if (documentRef && typeof documentRef.createElement === 'function') {
    return documentRef;
  }
  if (typeof document !== 'undefined' && document && typeof document.createElement === 'function') {
    return document;
  }
  return createHeadlessUiDom();
}
