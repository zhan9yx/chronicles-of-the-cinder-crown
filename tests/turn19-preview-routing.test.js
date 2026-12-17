/**
 * @file tests/turn19-preview-routing.test.js
 * Turn 19 WP-19D verification suite:
 *   1. WeatherPreview.buildWeatherPreview consumes supportsWeatherPreview, preserves
 *      real live weather entries and rejects hidden replacements/invalid entries.
 *   2. AnnotationDock reuses formatPackDisplayName and formatCraftTierLabel across all
 *      display branches without mutating storage, deep links, or dispatched archive.
 *   3. uiPreviewViews default routing consumes PREVIEW_VIEWS, preserves extended loaders
 *      and synchronous title mounting, and rejects unknown views cleanly.
 *   4. dom-qa.mjs performs bounded condition waits for READY and visible modals/dialogs,
 *      reports actual view/state/errors on timeout, uses no fixed sleep, loads stylesheets
 *      via JSDOM ResourceLoader, and never opens index.html.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildWeatherPreview,
  supportsWeatherPreview,
} from '../src/dev/showcase/WeatherPreview.js';
import {
  classifyEntryCapabilities,
  formatCraftTierLabel,
  formatPackDisplayName,
} from '../src/dev/showcase/PreviewCapabilities.js';
import { AnnotationDock } from '../src/dev/showcase/AnnotationDock.js';
import {
  ANNOTATION_STORAGE_KEY,
  AnnotationStore,
} from '../src/dev/showcase/AnnotationStore.js';
import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { bootPreview } from '../src/dev/uiPreviewBoot.js';
import {
  PREVIEW_VIEWS,
  createPreviewController,
  getViewLoaderKeys,
  syncPreviewSwitcher,
} from '../src/dev/uiPreviewViews.js';
import {
  inspectSourceModules,
  scanModuleImports,
} from '../scripts/engineering/lib/world-cost.mjs';
import {
  VIEW_SELECTORS,
  runDomQa,
  waitForCondition,
} from './wp/ASTRA-REBUILD/dom-qa.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const DOM_QA_PATH = path.join(REPO_ROOT, 'tests/wp/ASTRA-REBUILD/dom-qa.mjs');
const DISPATCHED_PATH = path.join(REPO_ROOT, 'src/dev/showcase/dispatchedAnnotations.json');
const VERSION_TOKEN_RE = /\bv[123]\b|v[123]_(?:legacy|sculpted|mastercraft)/i;
const RAW_PACK_PREFIX_RE = /\bpack_c\d+_/i;

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  let done;
  try {
    done = fn(dir);
  } catch (err) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw err;
  }
  if (done && typeof done.then === 'function') {
    return done.finally(() => {
      fs.rmSync(dir, { recursive: true, force: true });
    });
  }
  fs.rmSync(dir, { recursive: true, force: true });
  return done;
}

function decodeEntities(raw) {
  return String(raw || '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function toKebab(name) {
  return String(name).replace(/([A-Z])/g, '-$1').toLowerCase();
}

function createMiniDom({ url = 'http://localhost/asset-viewer.html', observers = null } = {}) {
  const activeObservers = observers || new Set();
  const parsedUrl = new URL(url);

  function notifyMutation(record) {
    for (const obs of Array.from(activeObservers)) {
      obs._notify(record);
    }
  }

  class MiniClassList {
    constructor(el) {
      this._el = el;
      this._set = new Set();
    }
    _syncFromString(str) {
      this._set.clear();
      for (const tok of String(str || '').split(/\s+/).filter(Boolean)) {
        this._set.add(tok);
      }
    }
    _syncToAttr() {
      const val = Array.from(this._set).join(' ');
      if (val) this._el._attrs.set('class', val);
      else this._el._attrs.delete('class');
      notifyMutation({ type: 'attributes', target: this._el, attributeName: 'class' });
    }
    add(...names) {
      for (const n of names) {
        if (n) this._set.add(String(n));
      }
      this._syncToAttr();
    }
    remove(...names) {
      for (const n of names) this._set.delete(String(n));
      this._syncToAttr();
    }
    toggle(name, force) {
      const key = String(name);
      const next = force === undefined ? !this._set.has(key) : Boolean(force);
      if (next) this._set.add(key);
      else this._set.delete(key);
      this._syncToAttr();
      return next;
    }
    contains(name) {
      return this._set.has(String(name));
    }
  }

  class MiniElement {
    constructor(tagName, ownerDocument) {
      this.tagName = String(tagName || 'DIV').toUpperCase();
      this.ownerDocument = ownerDocument;
      this.parentNode = null;
      this.children = [];
      this._attrs = new Map();
      this._listeners = new Map();
      this._text = '';
      this._innerHTML = '';
      this._hidden = false;
      this.open = false;
      this.disabled = false;
      this.checked = false;
      this.value = '';
      this.scrollTop = 0;
      this.sheet = null;
      this.classList = new MiniClassList(this);
      this.style = {
        _props: new Map(),
        setProperty(k, v) { this._props.set(k, String(v)); },
        removeProperty(k) { this._props.delete(k); },
      };
      this.dataset = new Proxy({}, {
        get: (_, key) => this._attrs.get(`data-${toKebab(key)}`),
        set: (_, key, val) => {
          this.setAttribute(`data-${toKebab(key)}`, String(val));
          return true;
        },
      });
    }

    get parentElement() {
      return this.parentNode && this.parentNode.tagName ? this.parentNode : null;
    }
    get isConnected() {
      let cur = this;
      while (cur) {
        if (cur === this.ownerDocument.documentElement) return true;
        cur = cur.parentNode;
      }
      return false;
    }
    get id() { return this._attrs.get('id') || ''; }
    set id(val) { this.setAttribute('id', String(val)); }
    get className() { return this._attrs.get('class') || ''; }
    set className(val) {
      this.classList._syncFromString(val);
      this.classList._syncToAttr();
    }
    get hidden() { return this._hidden; }
    set hidden(val) {
      this._hidden = Boolean(val);
      if (this._hidden) this._attrs.set('hidden', '');
      else this._attrs.delete('hidden');
      notifyMutation({ type: 'attributes', target: this, attributeName: 'hidden' });
    }
    get childElementCount() { return this.children.length; }

    get textContent() {
      if (this.children.length === 0) return this._text;
      let out = this._text;
      for (const child of this.children) {
        out += child.textContent;
      }
      return out;
    }
    set textContent(val) {
      for (const c of this.children) c.parentNode = null;
      this.children = [];
      this._text = String(val ?? '');
      this._innerHTML = this._text;
      notifyMutation({ type: 'characterData', target: this });
    }

    get innerHTML() { return this._innerHTML; }
    set innerHTML(html) {
      for (const c of this.children) c.parentNode = null;
      this.children = [];
      this._text = '';
      this._innerHTML = String(html ?? '');
      parseHtmlInto(this, this._innerHTML, this.ownerDocument);
      notifyMutation({ type: 'childList', target: this });
    }

    setAttribute(name, value) {
      const key = String(name);
      const str = String(value);
      this._attrs.set(key, str);
      if (key === 'class') this.classList._syncFromString(str);
      if (key === 'hidden') this._hidden = true;
      if (key === 'open') this.open = true;
      notifyMutation({ type: 'attributes', target: this, attributeName: key });
    }
    getAttribute(name) {
      const key = String(name);
      return this._attrs.has(key) ? this._attrs.get(key) : null;
    }
    hasAttribute(name) { return this._attrs.has(String(name)); }
    removeAttribute(name) {
      const key = String(name);
      this._attrs.delete(key);
      if (key === 'class') this.classList._syncFromString('');
      if (key === 'hidden') this._hidden = false;
      if (key === 'open') this.open = false;
      notifyMutation({ type: 'attributes', target: this, attributeName: key });
    }

    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.children.push(child);
      notifyMutation({ type: 'childList', target: this });
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) {
        this.children.splice(idx, 1);
        child.parentNode = null;
        notifyMutation({ type: 'childList', target: this });
      }
      return child;
    }
    remove() {
      if (this.parentNode) this.parentNode.removeChild(this);
    }

    showModal() {
      this.open = true;
      this._attrs.set('open', '');
      notifyMutation({ type: 'attributes', target: this, attributeName: 'open' });
    }
    close() {
      if (!this.open) return;
      this.open = false;
      this._attrs.delete('open');
      this.dispatchEvent({ type: 'close', target: this, currentTarget: this });
      notifyMutation({ type: 'attributes', target: this, attributeName: 'open' });
    }

    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(fn);
    }
    removeEventListener(type, fn) {
      this._listeners.get(type)?.delete(fn);
    }
    dispatchEvent(event) {
      let cur = this;
      const ev = {
        ...event,
        target: event.target || this,
        preventDefault() { this.defaultPrevented = true; },
        stopPropagation() { this._stopped = true; },
      };
      while (cur && !ev._stopped) {
        const set = cur._listeners.get(ev.type);
        if (set) {
          ev.currentTarget = cur;
          for (const fn of Array.from(set)) fn(ev);
        }
        cur = ev.type === 'close' ? null : cur.parentNode;
      }
      return !ev.defaultPrevented;
    }
    click() {
      this.dispatchEvent({ type: 'click', target: this });
    }

    _matchesCompound(selector) {
      const s = selector.trim();
      if (!s) return false;
      let rest = s;
      const tagMatch = /^([a-zA-Z][a-zA-Z0-9-]*)/.exec(rest);
      if (tagMatch) {
        if (this.tagName !== tagMatch[1].toUpperCase()) return false;
        rest = rest.slice(tagMatch[0].length);
      }
      const tokenRe = /#([a-zA-Z0-9_-]+)|\.([a-zA-Z0-9_-]+)|\[([a-zA-Z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/g;
      let consumed = 0;
      let m;
      while ((m = tokenRe.exec(rest)) !== null) {
        if (m.index !== consumed) return false;
        consumed = tokenRe.lastIndex;
        if (m[1] !== undefined) {
          if (this.id !== m[1]) return false;
        } else if (m[2] !== undefined) {
          if (!this.classList.contains(m[2])) return false;
        } else if (m[3] !== undefined) {
          if (!this._attrs.has(m[3])) return false;
          const expected = m[4] ?? m[5] ?? m[6];
          if (expected !== undefined && this._attrs.get(m[3]) !== expected) return false;
        }
      }
      return consumed === rest.length;
    }

    matches(selector) {
      const parts = String(selector).trim().split(/\s+/).filter(Boolean);
      if (parts.length === 0) return false;
      if (!this._matchesCompound(parts[parts.length - 1])) return false;
      let cur = this.parentElement;
      for (let i = parts.length - 2; i >= 0; i -= 1) {
        let matched = false;
        while (cur) {
          if (cur._matchesCompound(parts[i])) {
            matched = true;
            cur = cur.parentElement;
            break;
          }
          cur = cur.parentElement;
        }
        if (!matched) return false;
      }
      return true;
    }

    closest(selector) {
      let cur = this;
      while (cur) {
        if (cur.matches(selector)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }

    querySelectorAll(selector) {
      const out = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (child.matches(selector)) out.push(child);
          walk(child);
        }
      };
      walk(this);
      return out;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
    getBoundingClientRect() {
      return { top: 0, left: 0, width: 320, height: 480, right: 320, bottom: 480 };
    }
    focus() {}
    select() {}
    setSelectionRange() {}
    scrollIntoView() {}
  }

  const VOID_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr', 'path', 'rect', 'circle',
  ]);

  function parseHtmlInto(rootEl, html, ownerDocument) {
    const stack = [rootEl];
    const tokenRe = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][a-zA-Z0-9-]*)\s*>|<([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^<>'"=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>|([^<]+)/gi;
    let m;
    while ((m = tokenRe.exec(html)) !== null) {
      const top = stack[stack.length - 1];
      if (m[1]) {
        const closeTag = m[1].toUpperCase();
        for (let i = stack.length - 1; i >= 1; i -= 1) {
          if (stack[i].tagName === closeTag) {
            stack.length = i;
            break;
          }
        }
      } else if (m[2]) {
        const tag = m[2].toLowerCase();
        const attrText = m[3] || '';
        const selfClosing = Boolean(m[4]) || VOID_TAGS.has(tag);
        const child = new MiniElement(tag, ownerDocument);
        const attrRe = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
        let am;
        while ((am = attrRe.exec(attrText)) !== null) {
          const k = am[1];
          const v = decodeEntities(am[2] ?? am[3] ?? am[4] ?? '');
          child._attrs.set(k, v);
          if (k === 'class') child.classList._syncFromString(v);
          if (k === 'hidden') child._hidden = true;
          if (k === 'open') child.open = true;
          if (k === 'value') child.value = v;
        }
        child.parentNode = top;
        top.children.push(child);
        if (!selfClosing) stack.push(child);
      } else if (m[5]) {
        const text = decodeEntities(m[5]);
        if (top === rootEl && top.children.length === 0) {
          top._text += text;
        } else if (top.children.length === 0) {
          top._text += text;
        } else if (text.trim()) {
          const span = new MiniElement('span', ownerDocument);
          span._text = text;
          span.parentNode = top;
          top.children.push(span);
        }
      }
    }
  }

  class MiniMutationObserver {
    constructor(cb) {
      this._cb = cb;
      this._target = null;
      this._queued = false;
      this._pending = [];
    }
    observe(target) {
      this._target = target;
      activeObservers.add(this);
    }
    disconnect() {
      this._target = null;
      this._pending = [];
      activeObservers.delete(this);
    }
    _notify(record) {
      if (!this._target) return;
      this._pending.push(record);
      if (this._queued) return;
      this._queued = true;
      queueMicrotask(() => {
        this._queued = false;
        if (!this._target || this._pending.length === 0) return;
        const batch = this._pending.splice(0, this._pending.length);
        this._cb(batch, this);
      });
    }
  }

  const winListeners = new Map();
  const win = {
    location: {
      href: parsedUrl.href,
      pathname: parsedUrl.pathname,
      search: parsedUrl.search,
      hash: parsedUrl.hash,
    },
    innerWidth: 390,
    innerHeight: 844,
    Element: MiniElement,
    HTMLElement: MiniElement,
    HTMLCanvasElement: class HTMLCanvasElement extends MiniElement {},
    MutationObserver: MiniMutationObserver,
    CustomEvent: class CustomEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    Image: class Image {},
    localStorage: {
      _map: new Map(),
      getItem(k) { return this._map.has(k) ? this._map.get(k) : null; },
      setItem(k, v) { this._map.set(String(k), String(v)); },
      removeItem(k) { this._map.delete(String(k)); },
    },
    getComputedStyle(el) {
      const hidden = Boolean(el?.hidden || el?.classList?.contains('is-hidden'));
      return { display: hidden ? 'none' : 'block' };
    },
    requestAnimationFrame(cb) { return setTimeout(() => cb(Date.now()), 0); },
    cancelAnimationFrame(id) { clearTimeout(id); },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, new Set());
      winListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      winListeners.get(type)?.delete(fn);
    },
    close() {
      activeObservers.clear();
      winListeners.clear();
    },
  };

  const doc = {
    defaultView: win,
    documentElement: null,
    head: null,
    body: null,
    createElement(tag) { return new MiniElement(tag, doc); },
    getElementById(id) { return doc.documentElement.querySelector(`#${id}`); },
    querySelector(sel) { return doc.documentElement.querySelector(sel); },
    querySelectorAll(sel) { return doc.documentElement.querySelectorAll(sel); },
  };
  doc.documentElement = new MiniElement('html', doc);
  doc.head = new MiniElement('head', doc);
  doc.body = new MiniElement('body', doc);
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);
  win.document = doc;
  win.window = win;

  return { win, doc, parseHtmlInto, MiniMutationObserver };
}

function makeFakeJsdom(options = {}) {
  const { stylesheetDelayMs = 0, onFetchAsset = null } = options;
  class VirtualConsole {
    constructor() { this._listeners = new Map(); }
    on(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(fn);
    }
    emit(type, payload) {
      const set = this._listeners.get(type);
      if (set) for (const fn of set) fn(payload);
    }
  }
  class ResourceLoader {
    fetch() {
      const p = Promise.resolve(Buffer.alloc(0));
      p.abort = () => {};
      return p;
    }
  }
  class JSDOM {
    constructor(html, cfg = {}) {
      const dom = createMiniDom({ url: cfg.url || 'http://localhost/ui-preview.html' });
      this.window = dom.win;
      this.window.__vc = cfg.virtualConsole || null;
      const bodyMatch = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html);
      const headMatch = /<head[^>]*>([\s\S]*?)<\/head>/i.exec(html);
      if (headMatch) dom.parseHtmlInto(dom.doc.head, headMatch[1], dom.doc);
      if (bodyMatch) dom.parseHtmlInto(dom.doc.body, bodyMatch[1], dom.doc);
      if (!headMatch && !bodyMatch) dom.parseHtmlInto(dom.doc.body, html, dom.doc);

      if (cfg.resources) {
        const links = dom.doc.querySelectorAll('link[rel="stylesheet"]');
        for (const link of links) {
          const href = link.getAttribute('href');
          if (!href) continue;
          const resolved = new URL(href, cfg.url || 'http://localhost/').href;
          if (onFetchAsset) onFetchAsset(resolved);
          const load = () =>
            Promise.resolve(cfg.resources.fetch(resolved, { element: link })).then(
              (buf) => { link.sheet = { cssText: String(buf) }; },
              (err) => { cfg.virtualConsole?.emit('jsdomError', err); }
            );
          if (stylesheetDelayMs > 0) setTimeout(load, stylesheetDelayMs);
          else load();
        }
      }
    }
  }
  return { JSDOM, VirtualConsole, ResourceLoader };
}

test('Static boundaries: production consumers are wired, lazy imports preserved, and ES2020 hygiene holds', () => {
  const weatherSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/WeatherPreview.js'), 'utf8');
  assert.match(weatherSrc, /export function supportsWeatherPreview\s*\(/);
  assert.match(weatherSrc, /export async function buildWeatherPreview[\s\S]*?supportsWeatherPreview\s*\(/);

  const exprSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/ExpressionPreview.js'), 'utf8');
  assert.match(exprSrc, /export async function buildExpressionPreview[\s\S]*?hasLiveExpressionAdapter\s*\(/);

  const viewerSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/assetViewerApp.js'), 'utf8');
  assert.equal(/import\s+[^;]*WeatherPreview\.js/.test(viewerSrc), false, 'WeatherPreview stays lazy');
  assert.equal(/import\s+[^;]*ExpressionPreview\.js/.test(viewerSrc), false, 'ExpressionPreview stays lazy');

  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/uiPreviewViews.js'), 'utf8');
  assert.equal(scanModuleImports(viewsSrc).hasTopLevelAwait, false);
  assert.doesNotMatch(viewsSrc, /\bObject\.hasOwn\b|\.findLast\s*\(|\.at\s*\(/);
  assert.match(viewsSrc, /new Set\(\s*PREVIEW_VIEWS\s*\)/);

  const cmp = inspectSourceModules(
    REPO_ROOT,
    [{ label: 'boot', modulePath: 'src/dev/uiPreviewBoot.js' }],
    { includeGzip: false }
  );
  assert.equal(cmp.ok, true);
  const bootStatic = cmp.entries[0].staticModules.map((m) => m.file);
  assert.ok(!bootStatic.includes('src/ui/DiegeticHudController.js'));
  assert.ok(!cmp.entries[0].unresolved.staticExternal.includes('three'));

  const dockSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/AnnotationDock.js'), 'utf8');
  assert.match(dockSrc, /formatPackDisplayName/);
  assert.match(dockSrc, /formatCraftTierLabel/);
  assert.doesNotMatch(dockSrc, /精雕 v[123]|旧版 v[123]/);
  assert.equal(dockSrc.includes('dispatchedAnnotations.json'), false);

  const domQaSrc = fs.readFileSync(DOM_QA_PATH, 'utf8');
  const domQaCode = domQaSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  assert.equal(domQaCode.includes('index.html'), false, 'dom-qa must never open index.html');
  assert.doesNotMatch(domQaCode, /new Promise\s*\(\s*\w+\s*=>\s*setTimeout\s*\(/, 'no fixed sleep');
  assert.deepEqual(Object.keys(VIEW_SELECTORS).sort(), [...PREVIEW_VIEWS].sort());
});

test('WeatherPreview: buildWeatherPreview enforces supportsWeatherPreview across 42 live weather, 17 live expression, 4 live wardrobe, and 87 hidden entries', async () => {
  const allSources = packSources();
  let liveWeatherCount = 0;
  let liveExpressionCount = 0;
  let liveWardrobeCount = 0;
  let hiddenReplacementCount = 0;
  const sampleLive = new Map();
  let sampleExpression = null;
  let sampleHidden = null;

  for (const rec of allSources) {
    const pack = await readDescriptor(rec);
    for (const entry of pack.entries) {
      const cap = classifyEntryCapabilities(rec.packId, entry, { hasBakedAO: true });
      if (cap.hasLiveWeather) {
        liveWeatherCount += 1;
        assert.equal(cap.hasLiveExpression, false, `${rec.packId}:${entry.id} must not overlap expression`);
        assert.equal(supportsWeatherPreview(entry, rec.packId), true, `${rec.packId}:${entry.id} with packId`);
        assert.equal(supportsWeatherPreview(entry), true, `${rec.packId}:${entry.id} without packId`);
        const bucket = entry.recipeFamily || (rec.packId.startsWith('pack_c1_') ? 'c1_curtain' : 'other_curtain');
        if (!sampleLive.has(bucket)) sampleLive.set(bucket, { packId: rec.packId, entry });
      }
      if (cap.hasLiveExpression) {
        liveExpressionCount += 1;
        assert.equal(cap.replacementSystem, 'avatar_expression', `${rec.packId}:${entry.id}`);
        assert.equal(cap.hasLiveWeather, false, `${rec.packId}:${entry.id}`);
        assert.equal(cap.hiddenByDefault, false, `${rec.packId}:${entry.id}`);
        assert.equal(supportsWeatherPreview(entry, rec.packId), false, `expression ${rec.packId}:${entry.id} is not weather`);
        if (!sampleExpression) sampleExpression = { packId: rec.packId, entry };
      }
      if (cap.hasLiveWardrobe) {
        liveWardrobeCount += 1;
        assert.equal(cap.replacementSystem, 'wardrobe_ui', `${rec.packId}:${entry.id}`);
        assert.equal(cap.hasLiveWeather, false, `${rec.packId}:${entry.id}`);
        assert.equal(cap.hasLiveExpression, false, `${rec.packId}:${entry.id}`);
        assert.equal(cap.hiddenByDefault, false, `${rec.packId}:${entry.id}`);
        assert.equal(supportsWeatherPreview(entry, rec.packId), false, `wardrobe ${rec.packId}:${entry.id} is not weather`);
      }
      if (cap.hiddenByDefault) {
        hiddenReplacementCount += 1;
        assert.equal(supportsWeatherPreview(entry, rec.packId), false, `hidden stub ${rec.packId}:${entry.id}`);
        if (!sampleHidden) sampleHidden = { packId: rec.packId, entry };
      }
    }
  }

  assert.equal(liveWeatherCount, 42, `expected 42 real live weather entries, got ${liveWeatherCount}`);
  assert.equal(liveExpressionCount, 17, `expected 17 real live expression entries, got ${liveExpressionCount}`);
  assert.equal(liveWardrobeCount, 4, `expected 4 real live wardrobe entries, got ${liveWardrobeCount}`);
  assert.equal(hiddenReplacementCount, 87, `expected 87 real hidden replacement entries, got ${hiddenReplacementCount}`);
  assert.equal(liveWeatherCount + liveExpressionCount + liveWardrobeCount, 63);
  assert.ok(sampleLive.has('c1_curtain'));
  assert.ok(sampleLive.has('water_flow'));
  assert.ok(sampleLive.has('cascade_mist'));
  assert.ok(sampleLive.has('atmosphere_particle'));
  assert.ok(sampleExpression);
  assert.ok(sampleHidden);

  // Build representative real weather entries and dispose cleanly.
  for (const { entry } of sampleLive.values()) {
    const built = await buildWeatherPreview(entry, { isMobile: true });
    assert.ok(built.handle.nativePreview);
    built.handle.dispose();
  }

  // Real avatar_expression entry is rejected by WeatherPreview, and missing-metadata fixture stays hidden.
  await assert.rejects(
    buildWeatherPreview(sampleExpression.entry, { packId: sampleExpression.packId }),
    (err) => err?.reason === 'unsupported_weather_preview' && /气象/.test(err.message)
  );
  const brokenExpression = classifyEntryCapabilities(sampleExpression.packId, {
    ...sampleExpression.entry,
    facialExpressionMeta: undefined,
  });
  assert.equal(brokenExpression.hasLiveExpression, false);
  assert.equal(brokenExpression.hasLiveWeather, false);
  assert.equal(brokenExpression.hiddenByDefault, true);

  // Real hidden replacement stub is rejected before building preview.
  await assert.rejects(
    buildWeatherPreview(sampleHidden.entry, { packId: sampleHidden.packId }),
    (err) => err?.reason === 'unsupported_weather_preview' && /气象/.test(err.message)
  );

  // Broken weather entries and null input are rejected cleanly.
  await assert.rejects(
    buildWeatherPreview(null),
    (err) => err?.reason === 'unsupported_weather_preview' && /气象/.test(err.message)
  );
  await assert.rejects(
    buildWeatherPreview({ id: 'c1_weather_missing_instance' }),
    (err) => err?.reason === 'unsupported_weather_preview' && /气象/.test(err.message)
  );
  await assert.rejects(
    buildWeatherPreview({ id: 'c7_atmo_missing_recipe', recipeFamily: 'water_flow' }),
    (err) => err?.reason === 'unsupported_weather_preview' && /气象/.test(err.message)
  );

  // Non-weather entry with createInstance is rejected without invoking createInstance.
  let invoked = 0;
  await assert.rejects(
    buildWeatherPreview({
      id: 'plain_oak_chair',
      category: 'furnishing',
      createInstance() {
        invoked += 1;
        return {};
      },
    }),
    (err) => err?.reason === 'unsupported_weather_preview'
  );
  assert.equal(invoked, 0);

  // Synthetic entry relying on options.packId works when packId is supplied and fails without it.
  const synthetic = {
    id: 'custom_petal_sample',
    createInstance: () => ({
      particleCurtainSpec: {
        morphology: 'sakura_petals',
        maxParticleCount: 64,
        fallSpeedRangeMps: [1, 2],
        particleScaleRangeM: [0.05, 0.1],
        flutterAmplitudeM: 0.2,
        primaryHex: 0xffffff,
        secondaryHex: 0xffd0dc,
        opacity: 0.8,
        stretchAlongVelocityFactor: 1,
      },
      windVectorSpec: {
        dirX: 1,
        dirY: 0,
        dirZ: 0,
        baseWindSpeedMps: 2,
        gustAmplitudeMps: 0.5,
        gustFrequencyHz: 0.2,
      },
    }),
  };
  await assert.rejects(
    buildWeatherPreview(synthetic),
    (err) => err?.reason === 'unsupported_weather_preview'
  );
  const builtSynthetic = await buildWeatherPreview(synthetic, {
    isMobile: true,
    packId: 'pack_c1_weather_curtains_volumetric',
  });
  assert.ok(builtSynthetic.handle.nativePreview);
  builtSynthetic.handle.dispose();
});

test('AnnotationDock: all display branches reuse pack and craft formatters while storage and deep links stay unchanged', () => {
  const archiveHashBefore = sha256File(DISPATCHED_PATH);
  const batch3 = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'docs/review_annotations/batch_20261216_03.json'), 'utf8')
  );
  const realLegacy = batch3.annotations[0];
  assert.equal(realLegacy.packId, 'pack_c2_fauna_natural_wildlife');
  assert.equal(realLegacy.context.craft, 'v3_mastercraft');

  const seededRecords = [
    {
      id: realLegacy.id,
      createdAt: realLegacy.createdAt,
      updatedAt: realLegacy.updatedAt,
      targetType: realLegacy.targetType,
      targetId: realLegacy.targetId,
      targetName: realLegacy.targetName,
      packId: realLegacy.packId,
      category: realLegacy.category,
      severity: realLegacy.severity,
      tags: ['动画/关节问题'],
      note: realLegacy.note,
      context: { ...realLegacy.context },
      status: 'open',
      dispatchedAt: null,
      dispatchedBatch: '',
      reopenedManually: false,
    },
    {
      id: 'ann_legacy_v2_sample',
      createdAt: '2026-12-16T09:00:00.000Z',
      updatedAt: '2026-12-16T09:00:00.000Z',
      targetType: 'asset',
      targetId: 'c1_civic_sample_hall',
      targetName: '旧版雕琢大厅',
      packId: 'pack_c1_buildings_civic_landmarks',
      category: '主城/公共',
      severity: 'P1',
      tags: ['造型粗糙'],
      note: '检查屋檐比例',
      context: {
        craft: 'v2_sculpted',
        lighting: '白昼工坊',
        viewPreset: '外观',
        cameraPose: { yaw: 0.5, pitch: 0.25, distance: 4.5 },
        url: './asset-viewer.html?asset=c1_civic_sample_hall&pack=pack_c1_buildings_civic_landmarks&craft=v2_sculpted&spin=0',
        page: 'asset-viewer',
        tab: '',
        viewport: '390x844',
      },
      status: 'open',
      dispatchedAt: null,
      dispatchedBatch: '',
      reopenedManually: false,
    },
    {
      id: 'ann_legacy_v1_unknown_pack',
      createdAt: '2026-12-16T09:05:00.000Z',
      updatedAt: '2026-12-16T09:05:00.000Z',
      targetType: 'asset',
      targetId: 'c99_prop_star_lamp',
      targetName: '星港旧灯',
      packId: 'pack_c99_culture_star_harbor_v2',
      category: '道具',
      severity: 'P2',
      tags: ['材质/配色怪'],
      note: '需要重绘底座',
      context: {
        craft: 'v1',
        lighting: '',
        viewPreset: '',
        cameraPose: null,
        url: './asset-viewer.html?asset=c99_prop_star_lamp&pack=pack_c99_culture_star_harbor_v2&craft=v1&spin=0',
        page: 'asset-viewer',
        tab: '',
        viewport: '390x844',
      },
      status: 'open',
      dispatchedAt: null,
      dispatchedBatch: '',
      reopenedManually: false,
    },
  ];

  const { win, doc } = createMiniDom({
    url: 'http://localhost/asset-viewer.html?asset=c5_fau_forest_spotted_deer&pack=pack_c2_fauna_natural_wildlife',
  });
  const backing = new Map();
  let writeCount = 0;
  const storage = {
    getItem(k) { return backing.has(k) ? backing.get(k) : null; },
    setItem(k, v) {
      writeCount += 1;
      backing.set(String(k), String(v));
    },
    removeItem(k) { backing.delete(String(k)); },
  };
  backing.set(
    ANNOTATION_STORAGE_KEY,
    JSON.stringify({ schemaVersion: 1, updatedAt: '2026-12-16T09:10:00.000Z', annotations: seededRecords })
  );

  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  globalThis.window = win;
  globalThis.document = doc;

  try {
    const store = new AnnotationStore({
      storage,
      dispatchedRegistry: { schemaVersion: 1, batches: [] },
    });
    const rawBefore = backing.get(ANNOTATION_STORAGE_KEY);
    const recordsBefore = structuredClone(store.list());
    const writesAfterInit = writeCount;

    const jumped = [];
    const dock = new AnnotationDock({
      mode: 'asset',
      store,
      getTargetContext: () => ({
        targetType: 'asset',
        targetId: realLegacy.targetId,
        targetName: realLegacy.targetName,
        packId: realLegacy.packId,
        category: realLegacy.category,
        indexLabel: '3/12',
        context: { ...realLegacy.context },
      }),
      onJumpToRecord: (rec) => {
        jumped.push(structuredClone(rec));
        return false;
      },
    }).mount();

    // 1. Asset dock subtitle formats craft tier without version tokens.
    const assetSub = dock.dockEl.querySelector('[data-ad-slot="target-sub"]').textContent;
    assert.ok(assetSub.includes('3/12'));
    assert.ok(assetSub.includes(formatCraftTierLabel('v3_mastercraft')));
    assert.equal(VERSION_TOKEN_RE.test(assetSub), false, `asset dock leaked version: ${assetSub}`);
    assert.equal(RAW_PACK_PREFIX_RE.test(assetSub), false);

    // 2. Compose target strip hides raw packId and version tokens.
    dock.openSheet('compose');
    const composeMeta = dock.dialogEl.querySelector('[data-ad-slot="compose-meta"]').textContent;
    assert.ok(composeMeta.includes(formatPackDisplayName('pack_c2_fauna_natural_wildlife')));
    assert.ok(composeMeta.includes(formatCraftTierLabel('v3_mastercraft')));
    assert.equal(VERSION_TOKEN_RE.test(composeMeta), false, `compose leaked version: ${composeMeta}`);
    assert.equal(RAW_PACK_PREFIX_RE.test(composeMeta), false, `compose leaked packId: ${composeMeta}`);

    // 3. Ledger rows format all 3 legacy records (v3_mastercraft, v2_sculpted, v1 alias, unknown pack).
    dock.openSheet('ledger');
    const ledgerText = dock.dialogEl.querySelector('[data-ad-slot="ledger-list"]').textContent;
    assert.ok(ledgerText.includes('自然野生动物'));
    assert.ok(ledgerText.includes('主城公共地标'));
    assert.ok(ledgerText.includes('Star Harbor'));
    assert.ok(ledgerText.includes('高精雕琢'));
    assert.ok(ledgerText.includes('烘焙光影'));
    assert.ok(ledgerText.includes('基础待修'));
    assert.equal(VERSION_TOKEN_RE.test(ledgerText), false, `ledger leaked version: ${ledgerText}`);
    assert.equal(RAW_PACK_PREFIX_RE.test(ledgerText), false, `ledger leaked packId: ${ledgerText}`);
    assert.equal(ledgerText.includes('pack_'), false);

    // 4. Ledger search matches both readable Chinese pack name and raw packId.
    const ledgerListEl = dock.dialogEl.querySelector('[data-ad-slot="ledger-list"]');
    const searchEl = dock.dialogEl.querySelector('[data-ad-slot="ledger-search"]');
    searchEl.value = '主城公共地标';
    searchEl.dispatchEvent({ type: 'input', target: searchEl });
    assert.equal(ledgerListEl.querySelectorAll('.ad-row').length, 1);
    searchEl.value = 'pack_c2_fauna_natural_wildlife';
    searchEl.dispatchEvent({ type: 'input', target: searchEl });
    assert.equal(ledgerListEl.querySelectorAll('.ad-row').length, 1);
    searchEl.value = '';
    searchEl.dispatchEvent({ type: 'input', target: searchEl });
    assert.equal(ledgerListEl.querySelectorAll('.ad-row').length, 3);

    // 5. Jump deep link keeps exact unmodified record fields and URL.
    const jumpBtn = dock.dialogEl.querySelector(`[data-row-action="jump"][data-record-id="${realLegacy.id}"]`);
    assert.ok(jumpBtn);
    jumpBtn.click();
    assert.equal(jumped.length, 1);
    assert.equal(jumped[0].packId, 'pack_c2_fauna_natural_wildlife');
    assert.equal(jumped[0].context.craft, 'v3_mastercraft');
    assert.equal(jumped[0].context.url, realLegacy.context.url);
    assert.equal(win.location.href, realLegacy.context.url);

    // 6. Begin edit shows formatted metadata and leaves storage untouched until save.
    dock.openSheet('ledger');
    const editBtn = dock.dialogEl.querySelector('[data-row-action="edit"][data-record-id="ann_legacy_v2_sample"]');
    assert.ok(editBtn);
    editBtn.click();
    const editMeta = dock.dialogEl.querySelector('[data-ad-slot="compose-meta"]').textContent;
    assert.ok(editMeta.includes('主城公共地标'));
    assert.ok(editMeta.includes('烘焙光影'));
    assert.equal(VERSION_TOKEN_RE.test(editMeta), false);
    assert.equal(RAW_PACK_PREFIX_RE.test(editMeta), false);
    dock.dialogEl.querySelector('[data-ad-action="cancel-edit"]').click();

    // Zero writes and exact field-for-field preservation across viewing.
    assert.equal(writeCount, writesAfterInit);
    assert.equal(backing.get(ANNOTATION_STORAGE_KEY), rawBefore);
    assert.deepEqual(store.list(), recordsBefore);

    // 7. Editing note preserves raw packId, craft, and deep-link URL verbatim.
    dock.openSheet('ledger');
    dock.dialogEl.querySelector('[data-row-action="edit"][data-record-id="ann_legacy_v2_sample"]').click();
    const noteEl = dock.dialogEl.querySelector('[data-ad-slot="note-input"]');
    noteEl.value = '检查屋檐比例并复核立面';
    noteEl.dispatchEvent({ type: 'input', target: noteEl });
    dock.dialogEl.querySelector('[data-ad-action="save-primary"]').click();
    const updated = store.getById('ann_legacy_v2_sample');
    assert.equal(updated.packId, 'pack_c1_buildings_civic_landmarks');
    assert.equal(updated.context.craft, 'v2_sculpted');
    assert.equal(
      updated.context.url,
      './asset-viewer.html?asset=c1_civic_sample_hall&pack=pack_c1_buildings_civic_landmarks&craft=v2_sculpted&spin=0'
    );
    assert.deepEqual(updated.context.cameraPose, { yaw: 0.5, pitch: 0.25, distance: 4.5 });

    // 8. Saving a new annotation stores raw packId/craft/url verbatim.
    dock.openSheet('compose');
    const newNote = dock.dialogEl.querySelector('[data-ad-slot="note-input"]');
    newNote.value = '补充新批注';
    newNote.dispatchEvent({ type: 'input', target: newNote });
    dock.dialogEl.querySelector('[data-ad-action="save-primary"]').click();
    const added = store.list().find((r) => r.note === '补充新批注');
    assert.ok(added);
    assert.equal(added.packId, 'pack_c2_fauna_natural_wildlife');
    assert.equal(added.context.craft, 'v3_mastercraft');
    assert.equal(added.context.url, realLegacy.context.url);

    dock.dispose();

    // 9. Chronicle mode dock subtitle also formats raw packId and preserves Chinese labels.
    let chroniclePack = 'pack_c1_flora_instanced_botany';
    const chronicleDock = new AnnotationDock({
      mode: 'chronicle',
      store,
      getTargetContext: () => ({
        targetType: 'world_card',
        targetId: 'card_birch',
        targetName: '白桦',
        packId: chroniclePack,
        context: { url: './world-chronicle.html#codex/card_birch', page: 'world-chronicle' },
      }),
    }).mount();
    const chSub1 = chronicleDock.dockEl.querySelector('[data-ad-slot="target-sub"]').textContent;
    assert.ok(chSub1.includes('常规植被与林木'));
    assert.equal(RAW_PACK_PREFIX_RE.test(chSub1), false);
    chroniclePack = '共通常识';
    chronicleDock.refreshContext();
    const chSub2 = chronicleDock.dockEl.querySelector('[data-ad-slot="target-sub"]').textContent;
    assert.ok(chSub2.includes('共通常识'));
    chronicleDock.dispose();

    store.dispose?.();
    assert.equal(sha256File(DISPATCHED_PATH), archiveHashBefore, 'dispatched archive must remain untouched');
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});

test('uiPreviewViews: default routing consumes PREVIEW_VIEWS, rejects unknown views, keeps extended loaders and sync title', async () => {
  const { win, doc } = createMiniDom({ url: 'http://localhost/ui-preview.html' });
  const root = doc.createElement('main');
  root.id = 'preview-root';
  doc.body.appendChild(root);
  const nav = doc.createElement('details');
  nav.id = 'preview-switcher';
  for (const v of [...PREVIEW_VIEWS, 'bogus_link']) {
    const a = doc.createElement('a');
    a.setAttribute('data-view', v);
    nav.appendChild(a);
  }
  doc.body.appendChild(nav);

  // Every PREVIEW_VIEWS entry has a valid loader key list (fresh copy on every call).
  for (const view of PREVIEW_VIEWS) {
    const keys = getViewLoaderKeys(view);
    assert.ok(Array.isArray(keys));
    keys.push('mutated');
    assert.equal(getViewLoaderKeys(view).includes('mutated'), false);
  }
  assert.deepEqual(getViewLoaderKeys('unknown_view'), []);
  assert.deepEqual(getViewLoaderKeys('__proto__'), []);
  assert.deepEqual(getViewLoaderKeys('constructor'), []);

  // syncPreviewSwitcher refuses to mark unknown views active.
  syncPreviewSwitcher(nav, 'bogus_link', new URLSearchParams());
  for (const a of nav.querySelectorAll('a[data-view]')) {
    assert.equal(a.getAttribute('aria-current'), null);
  }
  syncPreviewSwitcher(nav, 'journal', new URLSearchParams('chrome=0'));
  assert.equal(nav.hidden, true);
  assert.equal(nav.querySelector('a[data-view="journal"]').getAttribute('aria-current'), 'page');

  const loaded = [];
  const hudGate = deferred();
  let useHudGate = false;
  let extraLoaderCalled = false;
  class StubHud {
    constructor(cfg) {
      this.els = { uiLayer: doc.createElement('div') };
      this.els.uiLayer.id = 'crpg-ui-layer';
      cfg.rootEl.querySelector('#crpg-ui-layer')?.remove();
      cfg.rootEl.appendChild(this.els.uiLayer);
      this.v11Panels = { openMultiplayerCoopLobbyModal() {} };
    }
    showTitleScreen() {}
    hideTitleScreen() {}
    openCharacterCreationWizard() {}
    openCodex() {}
    openSettingsPopover() {}
    openGuildBoardModal() {}
    openCookingModal() {}
    openFishingOverlay() {}
    openRegionalTradeModal() {}
    openWave8RosterAndCodexModal() {}
    renderPartyRail() {}
    renderActionDeck() {}
    updateCompassYaw() {}
    updateSeasonWeatherBadge() {}
    updateRealmBadge() {}
    updateRegionalEcologyBriefing() {}
    destroy() {}
  }
  const loaders = {
    glyphs: () => { loaded.push('glyphs'); return Promise.resolve({ mountGlyphSpriteSheet() {} }); },
    hud: () => {
      loaded.push('hud');
      if (useHudGate) return hudGate.promise;
      return Promise.resolve({ DiegeticHudController: StubHud });
    },
    minimap: () => { loaded.push('minimap'); return Promise.resolve({ LiveWorldMinimapWidget: class { destroy() {} } }); },
    dialogue: () => {
      loaded.push('dialogue');
      return Promise.resolve({
        InteractiveDialogueModalUI: class {
          openDialogue() {}
          destroy() {}
        },
      });
    },
    realmPolicy: () => { loaded.push('realmPolicy'); return Promise.resolve({ resolveZoneRealmPolicy: () => ({}) }); },
    discoveryJournal: () => { loaded.push('discoveryJournal'); return Promise.resolve({ buildPersonalTravelJournalView: () => ({}) }); },
    hiddenLuck: () => { loaded.push('hiddenLuck'); return Promise.resolve({ getPublicFortuneView: () => ({}) }); },
    customExtension: () => { extraLoaderCalled = true; return Promise.resolve({ ok: true }); },
  };

  // Synchronous title mount with zero loaders invoked.
  const controller = createPreviewController({ win, doc, root, loaders });
  const titlePromise = controller.show('');
  assert.equal(win.__UI_PREVIEW_READY__, 'title');
  assert.deepEqual(loaded, []);
  const titleRes = await titlePromise;
  assert.equal(titleRes.ok, true);
  assert.equal(titleRes.kind, 'light_title');

  // Unknown views reject with { ok: false, reason: 'unknown_view' } and keep prior state intact.
  for (const bad of ['nope', '__proto__', 'constructor', 'toString', '  ', 'journal ', 42]) {
    const res = await controller.show(bad);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'unknown_view');
    assert.equal(win.__UI_PREVIEW_READY__, 'title');
    assert.equal(controller.getState().view, 'title');
    assert.equal(controller.getState().activeKind, 'light_title');
    assert.deepEqual(loaded, []);
  }

  // Unknown view during an in-flight transition does not cancel the valid transition.
  useHudGate = true;
  const inflight = controller.show('hud');
  const badDuring = await controller.show('missing_route');
  assert.equal(badDuring.ok, false);
  assert.equal(badDuring.reason, 'unknown_view');
  assert.equal(win.__UI_PREVIEW_READY__, undefined);
  hudGate.resolve({ DiegeticHudController: StubHud });
  const hudRes = await inflight;
  assert.equal(hudRes.ok, true);
  assert.equal(win.__UI_PREVIEW_READY__, 'hud');
  useHudGate = false;

  // All 13 canonical views succeed with extended/injected loaders preserved.
  for (const view of PREVIEW_VIEWS) {
    const res = await controller.show(view);
    assert.equal(res.ok, true, `expected view ${view} to succeed`);
    assert.equal(win.__UI_PREVIEW_READY__, view);
  }
  assert.equal(extraLoaderCalled, false);
  assert.ok(loaded.includes('hud'));
  assert.ok(loaded.includes('dialogue'));
  controller.dispose();

  // Cold bootPreview on unknown view leaves READY unset and never loads heavy modules.
  const cold = createMiniDom({ url: 'http://localhost/ui-preview.html?view=not_a_view' });
  const coldRoot = cold.doc.createElement('main');
  coldRoot.id = 'preview-root';
  cold.doc.body.appendChild(coldRoot);
  const coldLoaded = [];
  const coldLoaders = {
    glyphs: () => { coldLoaded.push('glyphs'); return Promise.resolve({}); },
    hud: () => { coldLoaded.push('hud'); return Promise.resolve({}); },
  };
  const booted = bootPreview(coldRoot, { win: cold.win, doc: cold.doc, nav: null, loaders: coldLoaders });
  const bootRes = await booted.ready;
  assert.equal(bootRes.ok, false);
  assert.equal(bootRes.reason, 'unknown_view');
  assert.equal(cold.win.__UI_PREVIEW_READY__, undefined);
  assert.deepEqual(coldLoaded, []);
  booted.controller.dispose();
});

test('dom-qa: bounded waits handle delayed journal and title dialogs, report timeout diagnostics, and block index.html', async () => {
  // Direct waitForCondition check: resolves on MutationObserver without waiting for timeout.
  const obsDom = createMiniDom();
  const box = obsDom.doc.createElement('div');
  obsDom.doc.body.appendChild(box);
  const started = Date.now();
  setTimeout(() => { box.setAttribute('data-done', '1'); }, 5);
  await waitForCondition(() => box.getAttribute('data-done') === '1', {
    timeoutMs: 1000,
    pollMs: 500,
    observeTarget: obsDom.doc.documentElement,
    MutationObserverCtor: obsDom.MiniMutationObserver,
  });
  assert.ok(Date.now() - started < 250, 'MutationObserver woke waitForCondition before slow poll');

  await withTempDir('cc-t19d-domqa-', async (dir) => {
    fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'assets/ui.css'), '.is-hidden { display: none; }\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'index.html'), '<html><body>HEAVY_MAIN</body></html>', 'utf8');
    fs.writeFileSync(
      path.join(dir, 'ui-preview.html'),
      [
        '<!doctype html><html><head>',
        '<link rel="stylesheet" href="./assets/ui.css">',
        '</head><body>',
        '<main id="preview-root"></main>',
        '<details id="preview-switcher"></details>',
        '<script type="module" src="./assets/entry.js"></script>',
        '</body></html>',
      ].join(''),
      'utf8'
    );

    // 1. Delayed lazy journal and delayed title action dialog promotion pass after ready.
    fs.writeFileSync(
      path.join(dir, 'assets/entry.js'),
      `
const params = new URLSearchParams(window.location.search);
const view = params.get('view') || 'title';
const root = document.getElementById('preview-root');
const nav = document.getElementById('preview-switcher');
nav.hidden = params.get('chrome') === '0';

if (view === 'journal') {
  // Mount DOM after 10ms, set READY after 25ms (journal must not pass before READY).
  setTimeout(() => {
    root.innerHTML = \`
      <div class="v20-wave8-panels-modal">
        <button data-w8-modal-tab="roster"></button>
        <button data-w8-modal-tab="codex"></button>
        <button data-w8-modal-tab="estate"></button>
        <button data-w8-modal-close="1"></button>
        <div class="w8-modal-body" data-w8-modal-pane="codex">
          <div class="cc-imprint"></div>
          <div class="w8-provenance-title">烬誓古剑</div>
          <button data-instance-id="inst_birch_shuttle_02"></button>
          <button data-codex-category="crafts"></button>
          <div data-codex-entry="1"></div>
          <div data-codex-entry="2"></div>
        </div>
      </div>
    \`;
    let activePassport = 'pass_thorin_01';
    root.addEventListener('click', (ev) => {
      const t = ev.target;
      if (t.matches('[data-instance-id="inst_birch_shuttle_02"]')) {
        root.querySelector('.w8-provenance-title').textContent = '古黄杨织梭';
      } else if (t.matches('[data-codex-category="crafts"]')) {
        root.querySelector('[data-codex-entry="2"]')?.remove();
      } else if (t.matches('[data-w8-modal-tab="roster"]')) {
        const body = root.querySelector('.w8-modal-body');
        body.setAttribute('data-w8-modal-pane', 'roster');
        body.innerHTML = '<button data-w8-action="switch-passport" data-passport-id="pass_elira_02"></button>';
      } else if (t.matches('[data-w8-action="switch-passport"]')) {
        activePassport = 'pass_elira_02';
      } else if (t.matches('[data-w8-modal-tab="codex"]')) {
        const body = root.querySelector('.w8-modal-body');
        body.setAttribute('data-w8-modal-pane', 'codex');
        body.textContent = activePassport === 'pass_elira_02' ? '林地行迹' : '霜纹古锻锤 烬誓古剑 盐滩';
      } else if (t.matches('[data-w8-modal-tab="estate"]')) {
        const body = root.querySelector('.w8-modal-body');
        body.setAttribute('data-w8-modal-pane', 'estate');
        body.innerHTML = '<div class="w8-perm-grid"></div>';
      } else if (t.matches('[data-w8-modal-close]')) {
        root.querySelector('.v20-wave8-panels-modal').classList.add('is-hidden');
      }
    });
  }, 10);
  setTimeout(() => { window.__UI_PREVIEW_READY__ = 'journal'; }, 25);
} else if (view === 'title') {
  root.innerHTML = \`
    <div id="crpg-ui-layer" class="mode-title">
      <div data-title-menu-root>
        <button data-title-action="load_save"></button>
        <button data-title-action="open_settings"></button>
        <button data-title-action="multiplayer"></button>
        <button data-title-action="new_game"></button>
      </div>
    </div>
  \`;
  let promoted = false;
  root.addEventListener('click', (ev) => {
    const t = ev.target;
    const layer = root.querySelector('#crpg-ui-layer');
    const action = t.getAttribute('data-title-action');
    if (action) {
      const openDialog = () => {
        if (!promoted) {
          promoted = true;
          const modalHost = document.createElement('div');
          modalHost.innerHTML = \`
            <div class="bg3-codex-modal is-hidden"><button data-codex-close></button></div>
            <div class="bg3-settings-popover is-hidden"><button data-settings-cmd="close"></button></div>
            <div data-hook="multiplayerCoopModal" class="is-hidden"><button data-coop-action="close"></button></div>
          \`;
          layer.appendChild(modalHost);
        }
        if (action === 'load_save') root.querySelector('.bg3-codex-modal').classList.remove('is-hidden');
        if (action === 'open_settings') root.querySelector('.bg3-settings-popover').classList.remove('is-hidden');
        if (action === 'multiplayer') root.querySelector('[data-hook="multiplayerCoopModal"]').classList.remove('is-hidden');
        if (action === 'new_game') {
          const wiz = document.createElement('div');
          wiz.setAttribute('data-current-step', '1');
          layer.appendChild(wiz);
        }
        layer.removeAttribute('data-preview-loading-action');
        window.__UI_PREVIEW_READY__ = 'title';
      };
      if (!promoted) {
        layer.setAttribute('data-preview-loading-action', action);
        setTimeout(openDialog, 15);
      } else {
        openDialog();
      }
    } else if (t.matches('[data-codex-close]')) {
      root.querySelector('.bg3-codex-modal').classList.add('is-hidden');
    } else if (t.matches('[data-settings-cmd="close"]')) {
      root.querySelector('.bg3-settings-popover').classList.add('is-hidden');
    } else if (t.matches('[data-coop-action="close"]')) {
      root.querySelector('[data-hook="multiplayerCoopModal"]').classList.add('is-hidden');
    }
  });
  window.__UI_PREVIEW_READY__ = 'title';
}
      `,
      'utf8'
    );

    const fetchedAssets = [];
    const logs = [];
    const res = await runDomQa({
      dir,
      jsdom: makeFakeJsdom({ stylesheetDelayMs: 5, onFetchAsset: (u) => fetchedAssets.push(u) }),
      timeoutMs: 600,
      pollMs: 5,
      routes: [
        ['journal', VIEW_SELECTORS.journal],
        ['title', VIEW_SELECTORS.title],
      ],
      log: (...args) => logs.push(args.join(' ')),
    });
    assert.equal(res.ok, true);
    assert.deepEqual(res.passed, ['journal', 'title']);
    assert.ok(fetchedAssets.some((u) => u.endsWith('/assets/ui.css')));
    assert.equal(fetchedAssets.some((u) => u.includes('index.html')), false);
    assert.deepEqual(logs, ['PASS journal', 'PASS title']);
    assert.equal(globalThis.window, undefined, 'global window restored after runDomQa');

    // 2. Timeout reports real view, actual READY value, selector state, and captured errors.
    fs.writeFileSync(
      path.join(dir, 'assets/entry.js'),
      `
document.getElementById('preview-switcher').hidden = true;
window.__UI_PREVIEW_READY__ = 'title';
window.__vc?.emit('jsdomError', new Error('chunk_load_boom'));
      `,
      'utf8'
    );
    await assert.rejects(
      runDomQa({
        dir,
        jsdom: makeFakeJsdom(),
        timeoutMs: 60,
        pollMs: 5,
        routes: [['journal', VIEW_SELECTORS.journal]],
        log: () => {},
      }),
      (err) => {
        assert.equal(err.reason, 'timeout');
        assert.match(err.message, /view=journal/);
        assert.match(err.message, /actualReady="title"/);
        assert.match(err.message, /selector="\.cc-imprint" \(missing\)/);
        assert.match(err.message, /chunk_load_boom/);
        return true;
      }
    );

    // 3. Timeout when selector stays hidden behind display:none ancestor reports the ancestor.
    fs.writeFileSync(
      path.join(dir, 'assets/entry.js'),
      `
document.getElementById('preview-switcher').hidden = true;
document.getElementById('preview-root').innerHTML = '<div class="is-hidden"><div class="cc-imprint"></div></div>';
window.__UI_PREVIEW_READY__ = 'journal';
      `,
      'utf8'
    );
    await assert.rejects(
      runDomQa({
        dir,
        jsdom: makeFakeJsdom(),
        timeoutMs: 60,
        pollMs: 5,
        routes: [['journal', VIEW_SELECTORS.journal]],
        log: () => {},
      }),
      (err) => {
        assert.equal(err.reason, 'timeout');
        assert.match(err.message, /view=journal/);
        assert.match(err.message, /actualReady="journal"/);
        assert.match(err.message, /hidden at <div class="is-hidden"> via display:none/);
        return true;
      }
    );

    // 4. fetch rejects index.html and external origins.
    fs.writeFileSync(
      path.join(dir, 'assets/entry.js'),
      `
await fetch('/index.html');
      `,
      'utf8'
    );
    await assert.rejects(
      runDomQa({
        dir,
        jsdom: makeFakeJsdom(),
        timeoutMs: 60,
        routes: [['journal', VIEW_SELECTORS.journal]],
        log: () => {},
      }),
      /Blocked disallowed asset path/
    );

    // 5. CLI invocation with missing dist reports failure without touching index.html.
    const fakeJsdomPath = path.join(dir, 'fake-jsdom.cjs');
    fs.writeFileSync(
      fakeJsdomPath,
      'module.exports = { JSDOM: class {}, VirtualConsole: class { on() {} }, ResourceLoader: class {} };\n',
      'utf8'
    );
    const missingDir = path.join(dir, 'no-such-dist');
    const cliRun = spawnSync(process.execPath, [DOM_QA_PATH, missingDir], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      env: { ...process.env, JSDOM_MODULE: fakeJsdomPath },
    });
    assert.notEqual(cliRun.status, 0);
    assert.match(cliRun.stderr, /ui-preview\.html/);
  });
});
