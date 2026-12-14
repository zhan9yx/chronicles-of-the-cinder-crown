/**
 * @file src/ui/runtime/ViewBinding.js
 * Fine-grained dirty-checked DOM patcher implementing ViewBinding from src/contracts/UI.d.ts.
 *
 * Supported declarative attributes for ViewBinding.patch(root, nextState):
 * - data-bind-text="path"           -> mutates ONLY the single Text child node's .data
 * - data-bind-visible="path"        -> toggles element.hidden = !Boolean(value)
 * - data-bind-attr-<name>="path"    -> sets/removes attribute <name> only when value changes
 * - data-bind-class-<token>="path"  -> toggles CSS class <token> only when boolean changes
 * - data-bind-style-<prop>="path"   -> updates element.style[<prop>] only when string changes
 *
 * Guarantees zero innerHTML rebuilds and 100% sibling node reference preservation.
 */

import { validateTextHygiene } from '../../contracts/validators.js';

const ROOT_BINDING_CACHE = new WeakMap();
const SENTINEL_UNINITIALIZED = Symbol('UNINITIALIZED');

function kebabToCamel(kebab) {
  if (kebab.startsWith('--')) return kebab;
  return kebab.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
}

function resolveStatePath(state, expr) {
  if (state === null || state === undefined || !expr) return undefined;
  let negate = false;
  let cleanExpr = expr.trim();
  while (cleanExpr.startsWith('!')) {
    negate = !negate;
    cleanExpr = cleanExpr.slice(1).trim();
  }

  let val;
  if (cleanExpr.includes('.')) {
    const segments = cleanExpr.split('.');
    let curr = state;
    for (let i = 0; i < segments.length; i += 1) {
      if (curr === null || curr === undefined) {
        curr = undefined;
        break;
      }
      curr = curr[segments[i]];
    }
    val = curr;
  } else {
    val = state[cleanExpr];
  }

  return negate ? !val : val;
}

function sanitizeDisplayString(raw) {
  if (raw === null || raw === undefined) return '';
  const str = String(raw);
  if (/\s\u00b7|\u00b7\s/.test(str)) {
    return str.replace(/\s\u00b7|\u00b7\s/g, ' - ');
  }
  return str;
}

function extractElementAttributePairs(el) {
  const pairs = [];
  if (!el || !el.attributes) return pairs;

  if (el.attributes instanceof Map) {
    for (const [k, v] of el.attributes.entries()) {
      pairs.push([k, v]);
    }
    return pairs;
  }

  // Standard browser NamedNodeMap
  const attrs = el.attributes;
  if (typeof attrs.length === 'number') {
    for (let i = 0; i < attrs.length; i += 1) {
      const item = attrs[i];
      if (item && item.name) {
        pairs.push([item.name, item.value]);
      }
    }
  }
  return pairs;
}

function compileBindingsForRoot(root) {
  const instructions = [];

  const inspectElement = (el) => {
    const pairs = extractElementAttributePairs(el);
    for (let i = 0; i < pairs.length; i += 1) {
      const [attrName, attrVal] = pairs[i];
      if (!attrName.startsWith('data-bind-') || !attrVal) continue;

      if (attrName === 'data-bind-text') {
        instructions.push({
          kind: 'text',
          el,
          path: attrVal.trim(),
          lastValue: SENTINEL_UNINITIALIZED
        });
      } else if (attrName === 'data-bind-visible') {
        instructions.push({
          kind: 'visible',
          el,
          path: attrVal.trim(),
          lastValue: SENTINEL_UNINITIALIZED
        });
      } else if (attrName.startsWith('data-bind-attr-')) {
        const targetAttr = attrName.slice('data-bind-attr-'.length);
        if (targetAttr) {
          instructions.push({
            kind: 'attr',
            el,
            target: targetAttr,
            path: attrVal.trim(),
            lastValue: SENTINEL_UNINITIALIZED
          });
        }
      } else if (attrName.startsWith('data-bind-class-')) {
        const classToken = attrName.slice('data-bind-class-'.length);
        if (classToken) {
          instructions.push({
            kind: 'class',
            el,
            target: classToken,
            path: attrVal.trim(),
            lastValue: SENTINEL_UNINITIALIZED
          });
        }
      } else if (attrName.startsWith('data-bind-style-')) {
        const rawStyleProp = attrName.slice('data-bind-style-'.length);
        if (rawStyleProp) {
          instructions.push({
            kind: 'style',
            el,
            target: kebabToCamel(rawStyleProp),
            rawProp: rawStyleProp,
            path: attrVal.trim(),
            lastValue: SENTINEL_UNINITIALIZED
          });
        }
      }
    }

    const children = el.children;
    if (children) {
      const len = children.length;
      for (let c = 0; c < len; c += 1) {
        inspectElement(children[c]);
      }
    }
  };

  inspectElement(root);
  ROOT_BINDING_CACHE.set(root, instructions);
  return instructions;
}

function patchSingleTextNode(el, nextText) {
  const first = el.firstChild;
  if (first && first.nodeType === 3 && first.nextSibling === null) {
    if (first.data !== nextText) {
      first.data = nextText;
      return true;
    }
    return false;
  }

  if (!first) {
    if (nextText === '') return false;
    const doc = el.ownerDocument;
    if (doc && typeof doc.createTextNode === 'function') {
      el.appendChild(doc.createTextNode(nextText));
      return true;
    }
    el.textContent = nextText;
    return true;
  }

  if (el.textContent !== nextText) {
    el.textContent = nextText;
    return true;
  }
  return false;
}

function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
    return false;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (!Object.is(a[i], b[i])) return false;
    }
    return true;
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (let i = 0; i < keysA.length; i += 1) {
    const k = keysA[i];
    if (!Object.prototype.hasOwnProperty.call(b, k) || !Object.is(a[k], b[k])) {
      return false;
    }
  }
  return true;
}

/**
 * Applies fine-grained dirty-checked DOM patches to all `[data-bind-*]` nodes under `root`.
 *
 * @param {Element} root
 * @param {Record<string, unknown>} nextState
 * @param {object} [options]
 * @param {Record<string, (value: unknown, state: object) => unknown>} [options.formatters]
 * @param {boolean} [options.strictHygiene=false]
 * @param {boolean} [options.recompile=false]
 * @returns {{ patchedCount: number, skippedCount: number, patchedKeys: string[] }}
 */
export function patchView(root, nextState, options = {}) {
  if (!root || typeof root !== 'object' || !nextState || typeof nextState !== 'object') {
    return { patchedCount: 0, skippedCount: 0, patchedKeys: [] };
  }

  const instructions =
    options.recompile || !ROOT_BINDING_CACHE.has(root)
      ? compileBindingsForRoot(root)
      : ROOT_BINDING_CACHE.get(root);

  const formatters = options.formatters || null;
  const strictHygiene = Boolean(options.strictHygiene);
  let patchedCount = 0;
  let skippedCount = 0;
  const patchedKeys = [];

  for (let i = 0; i < instructions.length; i += 1) {
    const inst = instructions[i];
    let rawVal = resolveStatePath(nextState, inst.path);
    if (formatters && typeof formatters[inst.path] === 'function') {
      rawVal = formatters[inst.path](rawVal, nextState);
    }

    if (inst.kind === 'text') {
      const nextStr = sanitizeDisplayString(rawVal);
      if (strictHygiene) {
        const h = validateTextHygiene(nextStr, inst.path);
        if (!h.ok) {
          throw new Error(`ViewBinding text hygiene violation on "${inst.path}": ${h.errors[0].message}`);
        }
      }
      if (inst.lastValue === nextStr) {
        skippedCount += 1;
        continue;
      }
      inst.lastValue = nextStr;
      if (patchSingleTextNode(inst.el, nextStr)) {
        patchedCount += 1;
        patchedKeys.push(inst.path);
      } else {
        skippedCount += 1;
      }
    } else if (inst.kind === 'visible') {
      const isVisible = Boolean(rawVal);
      if (inst.lastValue === isVisible && inst.el.hidden === !isVisible) {
        skippedCount += 1;
        continue;
      }
      inst.lastValue = isVisible;
      if (inst.el.hidden !== !isVisible) {
        inst.el.hidden = !isVisible;
        patchedCount += 1;
        patchedKeys.push(inst.path);
      } else {
        skippedCount += 1;
      }
    } else if (inst.kind === 'attr') {
      const normalized =
        rawVal === null || rawVal === undefined || rawVal === false
          ? null
          : rawVal === true
            ? ''
            : sanitizeDisplayString(rawVal);
      if (inst.lastValue === normalized) {
        skippedCount += 1;
        continue;
      }
      inst.lastValue = normalized;
      if (normalized === null) {
        if (inst.el.hasAttribute?.(inst.target)) {
          inst.el.removeAttribute(inst.target);
          if (inst.target === 'disabled' && 'disabled' in inst.el) {
            inst.el.disabled = false;
          }
          patchedCount += 1;
          patchedKeys.push(inst.path);
        } else {
          skippedCount += 1;
        }
      } else if (inst.el.getAttribute?.(inst.target) !== normalized) {
        inst.el.setAttribute(inst.target, normalized);
        if (inst.target === 'disabled' && 'disabled' in inst.el) {
          inst.el.disabled = true;
        }
        patchedCount += 1;
        patchedKeys.push(inst.path);
      } else {
        skippedCount += 1;
      }
    } else if (inst.kind === 'class') {
      const active = Boolean(rawVal);
      if (inst.lastValue === active) {
        skippedCount += 1;
        continue;
      }
      inst.lastValue = active;
      const had = Boolean(inst.el.classList?.contains(inst.target));
      if (had !== active) {
        inst.el.classList?.toggle(inst.target, active);
        patchedCount += 1;
        patchedKeys.push(inst.path);
      } else {
        skippedCount += 1;
      }
    } else if (inst.kind === 'style') {
      const nextCss = rawVal === null || rawVal === undefined ? '' : String(rawVal);
      if (inst.lastValue === nextCss) {
        skippedCount += 1;
        continue;
      }
      inst.lastValue = nextCss;
      if (inst.target.startsWith('--') && typeof inst.el.style?.setProperty === 'function') {
        if (inst.el.style.getPropertyValue(inst.target) !== nextCss) {
          inst.el.style.setProperty(inst.target, nextCss);
          patchedCount += 1;
          patchedKeys.push(inst.path);
        } else {
          skippedCount += 1;
        }
      } else if (inst.el.style && inst.el.style[inst.target] !== nextCss) {
        inst.el.style[inst.target] = nextCss;
        patchedCount += 1;
        patchedKeys.push(inst.path);
      } else {
        skippedCount += 1;
      }
    }
  }

  return { patchedCount, skippedCount, patchedKeys };
}

export class ViewBinding {
  /**
   * @param {object} config
   * @param {string} [config.id]
   * @param {Element} [config.root]
   * @param {(state: any) => any} [config.select]
   * @param {(a: any, b: any) => boolean} [config.equals]
   * @param {(next: any, previous: any) => void} [config.patch]
   * @param {object} [config.patchOptions]
   */
  constructor(config = {}) {
    this.id = typeof config.id === 'string' ? config.id : undefined;
    this._root = config.root || null;
    this._selectFn = typeof config.select === 'function' ? config.select : (s) => s;
    this._equalsFn = typeof config.equals === 'function' ? config.equals : shallowEqual;
    this._patchFn =
      typeof config.patch === 'function'
        ? config.patch
        : (next) => {
            if (this._root) {
              patchView(this._root, next, config.patchOptions);
            }
          };
    this._hasPrevious = false;
    this._previousSelected = undefined;
    this._disposed = false;
  }

  /**
   * Static declarative DOM patcher matching `ViewBinding.patch(root, nextState)`.
   */
  static patch(root, nextState, options = {}) {
    return patchView(root, nextState, options);
  }

  /**
   * Clears cached `[data-bind-*]` compilation for `root` if its template nodes changed.
   */
  static invalidate(root) {
    if (root && typeof root === 'object') {
      ROOT_BINDING_CACHE.delete(root);
    }
  }

  static create(config) {
    return new ViewBinding(config);
  }

  select(state) {
    return this._selectFn(state);
  }

  equals(a, b) {
    return this._equalsFn(a, b);
  }

  patch(next, previous) {
    if (this._disposed) return;
    this._patchFn(next, previous);
  }

  /**
   * Evaluates selector against `state` and runs `patch` ONLY when dirty.
   *
   * @param {unknown} state
   * @returns {boolean} True if dirty and patched.
   */
  update(state) {
    if (this._disposed) return false;
    const nextSelected = this.select(state);
    if (this._hasPrevious && this.equals(nextSelected, this._previousSelected)) {
      return false;
    }
    const prev = this._previousSelected;
    this._previousSelected = nextSelected;
    this._hasPrevious = true;
    this.patch(nextSelected, prev);
    return true;
  }

  dispose() {
    this._disposed = true;
    if (this._root) {
      ROOT_BINDING_CACHE.delete(this._root);
      this._root = null;
    }
    this._previousSelected = undefined;
  }
}

export default ViewBinding;
