/**
 * @file tests/wp/W6-B7/ui-de-ai-and-i18n.test.js
 * W6-B7a Automated Verification Suite:
 *   1. Title Screen De-AI & `src/i18n` `t()` Wiring (TitleMenuView + DiegeticHudController):
 *      - Clean formal `v1.0` badge, game title, English subtitle, and 5 menu buttons via `t()`.
 *      - Strips any architecture self-praise tokens (`V20 契约架构 | 单一权威状态 | 零玻璃拟态`).
 *      - Preserves canonical `data-title-action` and `data-title-cmd` hooks.
 *   2. Creator Wizard Step 4 Birthplace & Start Mode Selector (`CreatorWizardView` + `DiegeticHudController`):
 *      - Wires 4-step tabs, action buttons, and race/class/origin/difficulty/seed labels to `t()` & `resolveTerm()`.
 *      - Renders 3 birth-mode capsules (`recommended_homeland`, `custom_homeland`, `random_anywhere`),
 *        expands the 8 homeland chips (`morningstar_heartland`, `copperanvil_highlands`,
 *        `emerald_bough_woods`, `ironthorn_frontier`, `clifferry_coast`, `saltlamp_vales`,
 *        `southbay_freeport`, `underland_gate`) in `custom_homeland` mode, and displays dynamic
 *        1-line birthplace preview (honoring `activeDraft.getBirthplacePreview()` when present,
 *        never hardcoding `水车峡谷`).
 *      - Preserves `birthMode` and `homelandId` across name edits, origin/faction clicks,
 *        step back/forward transitions, and `submitCharacterCreationWizard()`.
 *      - Guarantees 0% bottom button clipping at `1280x800` and `1440x900`.
 *   3. HUD, MapDomainResolver & PolychromeIconLibrary De-AI, `t()` / `resolveTerm()`, & Strict Copy/IP Gate:
 *      - 0 errors and 0 warnings under `scripts/engineering/check-copy-and-ip.mjs --strict`.
 *      - Zero broken `"width:20px` quote leaks, zero Unicode emoji, zero spaced middle-dots, zero `backdrop-filter`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { I18nService } from '../../../src/i18n/I18nService.js';
import { defaultI18n, t, resolveTerm } from '../../../src/i18n/index.js';
import { CampaignDraft } from '../../../src/app/CampaignDraft.js';
import { CampaignFactory } from '../../../src/app/CampaignFactory.js';
import { validateCharacterRecord, validateTextHygiene } from '../../../src/contracts/validators.js';
import {
  STANDARD_TITLE_MENU_ITEMS,
  renderStandardTitleMenuHtml,
} from '../../../src/ui/hud/TitleMenuView.js';
import {
  BIRTH_MODES_3,
  HOMELAND_REGIONS_8,
  resolveRecommendedHomelandForCharacter,
  resolveBirthplacePreviewZh,
  renderCreatorWizardHtml,
} from '../../../src/ui/hud/CreatorWizardView.js';
import { computeCreatorWizardLayoutMetrics } from '../../../src/ui/hud/HudLayoutMetrics.js';
import { MapDomainResolver } from '../../../src/ui/maps/MapDomainResolver.js';
import { resolvePolychromeVoxelIconId } from '../../../src/ui/PolychromeIconLibrary.js';
import { DiegeticHudController } from '../../../src/ui/DiegeticHudController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/* ============================================================================
 * Minimal Headless HTML/DOM Harness for Live HUD & Wizard Event Verification
 * ========================================================================== */

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img',
  'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

function decodeHtmlEntities(str) {
  return String(str ?? '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function kebabToCamel(str) {
  return str.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
}

class MiniClassList {
  constructor(owner) {
    this._owner = owner;
    this._set = new Set();
  }

  _syncFromString(raw) {
    this._set.clear();
    for (const part of String(raw || '').split(/\s+/)) {
      if (part) this._set.add(part);
    }
  }

  _writeBack() {
    this._owner._attrs.set('class', Array.from(this._set).join(' '));
  }

  add(...tokens) {
    for (const tok of tokens) {
      for (const sub of String(tok || '').split(/\s+/)) {
        if (sub) this._set.add(sub);
      }
    }
    this._writeBack();
  }

  remove(...tokens) {
    for (const tok of tokens) {
      for (const sub of String(tok || '').split(/\s+/)) {
        if (sub) this._set.delete(sub);
      }
    }
    this._writeBack();
  }

  toggle(token, force) {
    const has = this._set.has(token);
    const next = force !== undefined ? Boolean(force) : !has;
    if (next) this._set.add(token);
    else this._set.delete(token);
    this._writeBack();
    return next;
  }

  contains(token) {
    return this._set.has(token);
  }

  toString() {
    return Array.from(this._set).join(' ');
  }
}

class MiniElement {
  constructor(tagName = 'div', ownerDocument = null) {
    this.nodeType = 1;
    this.tagName = String(tagName || 'div').toUpperCase();
    this.ownerDocument = ownerDocument;
    this.parentElement = null;
    this.parentNode = null;
    this.children = [];
    this._attrs = new Map();
    this.dataset = {};
    this.style = {
      setProperty(k, v) {
        this[k] = v;
      },
      getPropertyValue(k) {
        return this[k] || '';
      },
    };
    this.classList = new MiniClassList(this);
    this._listeners = new Map();
    this._textContent = '';
    this._rawInnerHtml = '';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.hidden = false;
    this.scrollTop = 0;
  }

  get id() {
    return this._attrs.get('id') || '';
  }

  set id(v) {
    this.setAttribute('id', String(v ?? ''));
  }

  get className() {
    return this.classList.toString();
  }

  set className(v) {
    this.setAttribute('class', String(v ?? ''));
  }

  setAttribute(name, val) {
    const k = String(name).toLowerCase();
    const s = String(val ?? '');
    this._attrs.set(k, s);
    if (k === 'class') {
      this.classList._syncFromString(s);
    } else if (k === 'value') {
      this.value = s;
    } else if (k === 'disabled') {
      this.disabled = true;
    } else if (k === 'checked') {
      this.checked = true;
    } else if (k === 'hidden') {
      this.hidden = true;
    } else if (k.startsWith('data-')) {
      this.dataset[kebabToCamel(k.slice(5))] = s;
    } else if (k === 'style') {
      for (const decl of s.split(';')) {
        const idx = decl.indexOf(':');
        if (idx > 0) {
          this.style[decl.slice(0, idx).trim()] = decl.slice(idx + 1).trim();
        }
      }
    }
  }

  getAttribute(name) {
    const k = String(name).toLowerCase();
    return this._attrs.has(k) ? this._attrs.get(k) : null;
  }

  hasAttribute(name) {
    return this._attrs.has(String(name).toLowerCase());
  }

  removeAttribute(name) {
    const k = String(name).toLowerCase();
    this._attrs.delete(k);
    if (k === 'class') this.classList._syncFromString('');
    if (k === 'disabled') this.disabled = false;
    if (k === 'hidden') this.hidden = false;
    if (k.startsWith('data-')) delete this.dataset[kebabToCamel(k.slice(5))];
  }

  appendChild(child) {
    if (!child) return child;
    if (child.parentElement) {
      const idx = child.parentElement.children.indexOf(child);
      if (idx >= 0) child.parentElement.children.splice(idx, 1);
    }
    child.parentElement = this;
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  remove() {
    if (this.parentElement) {
      const idx = this.parentElement.children.indexOf(this);
      if (idx >= 0) this.parentElement.children.splice(idx, 1);
      this.parentElement = null;
      this.parentNode = null;
    }
  }

  contains(other) {
    let cur = other;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  closest(selector) {
    let cur = this;
    while (cur) {
      if (matchesSimpleSelector(cur, selector)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  get textContent() {
    if (this.children.length === 0) return this._textContent;
    return this._textContent + this.children.map((c) => c.textContent).join('');
  }

  set textContent(v) {
    this.children = [];
    this._rawInnerHtml = '';
    this._textContent = String(v ?? '');
  }

  get innerHTML() {
    return this._rawInnerHtml;
  }

  set innerHTML(html) {
    const str = String(html ?? '');
    this._rawInnerHtml = str;
    this._textContent = '';
    this.children = [];
    if (str.trim()) {
      parseHtmlFragmentInto(str, this, this.ownerDocument);
    }
  }

  querySelectorAll(selectorGroup) {
    const selectors = String(selectorGroup || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const results = [];
    const visit = (node) => {
      for (const child of node.children) {
        if (selectors.some((sel) => matchesCompoundSelector(child, sel))) {
          results.push(child);
        }
        visit(child);
      }
    };
    visit(this);
    return results;
  }

  querySelector(selectorGroup) {
    return this.querySelectorAll(selectorGroup)[0] || null;
  }

  addEventListener(type, fn) {
    if (typeof fn !== 'function') return;
    if (!this._listeners.has(type)) this._listeners.set(type, new Set());
    this._listeners.get(type).add(fn);
  }

  removeEventListener(type, fn) {
    this._listeners.get(type)?.delete(fn);
  }

  dispatchEvent(evt) {
    const event = evt || { type: 'click' };
    if (!event.target) event.target = this;
    event.currentTarget = this;
    event.preventDefault = event.preventDefault || (() => {});
    event.stopPropagation =
      event.stopPropagation ||
      (() => {
        event._stopped = true;
      });
    const set = this._listeners.get(event.type);
    if (set) {
      for (const fn of Array.from(set)) {
        fn.call(this, event);
      }
    }
    if (!event._stopped && event.bubbles !== false && this.parentElement) {
      this.parentElement.dispatchEvent(event);
    }
    return true;
  }

  click() {
    if (this.disabled) return;
    this.dispatchEvent({ type: 'click', bubbles: true, target: this });
  }

  getContext() {
    return null;
  }

  getBoundingClientRect() {
    return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  }
}

function parseAttributes(attrText, el) {
  const attrRegex = /([:@A-Za-z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = attrRegex.exec(attrText)) !== null) {
    const name = m[1];
    const rawVal = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : '';
    el.setAttribute(name, decodeHtmlEntities(rawVal));
  }
}

function parseHtmlFragmentInto(html, rootParent, doc) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '');
  const tokenRegex = /<\/?([A-Za-z][A-Za-z0-9-]*)([^>]*?)(\/?)>|([^<]+)/g;
  const stack = [rootParent];
  let m;

  while ((m = tokenRegex.exec(clean)) !== null) {
    if (m[4] !== undefined) {
      const txt = decodeHtmlEntities(m[4]);
      if (txt) {
        const top = stack[stack.length - 1];
        if (top.children.length === 0) {
          top._textContent += txt;
        }
      }
      continue;
    }

    const fullTag = m[0];
    const tag = m[1].toLowerCase();
    const attrPart = m[2] || '';
    const selfClosing = m[3] === '/' || VOID_TAGS.has(tag);
    const isClosing = fullTag.startsWith('</');

    if (tag === 'svg') {
      if (!isClosing) {
        const svgEl = new MiniElement('svg', doc);
        parseAttributes(attrPart, svgEl);
        stack[stack.length - 1].appendChild(svgEl);
        if (!selfClosing) {
          const closeIdx = clean.indexOf('</svg>', tokenRegex.lastIndex);
          if (closeIdx !== -1) tokenRegex.lastIndex = closeIdx + 6;
        }
      }
      continue;
    }

    if (isClosing) {
      for (let i = stack.length - 1; i >= 1; i -= 1) {
        if (stack[i].tagName.toLowerCase() === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    const el = new MiniElement(tag, doc);
    parseAttributes(attrPart, el);
    stack[stack.length - 1].appendChild(el);
    if (!selfClosing) stack.push(el);
  }
}

function matchesSimpleSelector(el, rawSel) {
  if (!el || el.nodeType !== 1 || !rawSel) return false;
  let sel = rawSel.trim();
  if (!sel) return false;

  const notRegex = /:not\(([^)]+)\)/g;
  let notMatch;
  while ((notMatch = notRegex.exec(sel)) !== null) {
    if (matchesSimpleSelector(el, notMatch[1])) return false;
  }
  sel = sel.replace(notRegex, '').trim();
  if (!sel) return true;

  const attrRegex = /\[([A-Za-z0-9_:-]+)(?:="([^"]*)")?\]/g;
  let am;
  while ((am = attrRegex.exec(sel)) !== null) {
    const attrName = am[1].toLowerCase();
    const expectedVal = am[2];
    if (!el.hasAttribute(attrName)) return false;
    if (expectedVal !== undefined && el.getAttribute(attrName) !== expectedVal) return false;
  }
  sel = sel.replace(attrRegex, '');

  const idMatch = sel.match(/#([A-Za-z0-9_-]+)/);
  if (idMatch && el.id !== idMatch[1]) return false;
  sel = sel.replace(/#[A-Za-z0-9_-]+/g, '');

  const clsRegex = /\.([A-Za-z0-9_-]+)/g;
  let cm;
  while ((cm = clsRegex.exec(sel)) !== null) {
    if (!el.classList.contains(cm[1])) return false;
  }
  sel = sel.replace(/\.[A-Za-z0-9_-]+/g, '').trim();

  if (sel && sel !== '*' && el.tagName.toLowerCase() !== sel.toLowerCase()) return false;
  return true;
}

function matchesCompoundSelector(el, compoundSel) {
  const parts = compoundSel.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return false;
  if (!matchesSimpleSelector(el, parts[parts.length - 1])) return false;
  let cur = el.parentElement;
  for (let i = parts.length - 2; i >= 0; i -= 1) {
    while (cur && !matchesSimpleSelector(cur, parts[i])) cur = cur.parentElement;
    if (!cur) return false;
    cur = cur.parentElement;
  }
  return true;
}

function installHeadlessHudDom({ width = 1280, height = 800 } = {}) {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevHTMLElement = globalThis.HTMLElement;
  const windowListeners = new Map();
  const docListeners = new Map();

  const doc = {
    head: null,
    body: null,
    createElement(tag) {
      return new MiniElement(tag, doc);
    },
    getElementById(id) {
      return doc.head.querySelector(`#${id}`) || doc.body.querySelector(`#${id}`);
    },
    querySelector(sel) {
      return doc.body.querySelector(sel) || doc.head.querySelector(sel);
    },
    querySelectorAll(sel) {
      return [...doc.head.querySelectorAll(sel), ...doc.body.querySelectorAll(sel)];
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      docListeners.get(type)?.delete(fn);
    },
  };
  doc.head = new MiniElement('head', doc);
  doc.body = new MiniElement('body', doc);

  const win = {
    innerWidth: width,
    innerHeight: height,
    document: doc,
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set());
      windowListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      windowListeners.get(type)?.delete(fn);
    },
    getComputedStyle(el) {
      return {
        display: el?.style?.display || 'block',
        visibility: el?.style?.visibility || 'visible',
      };
    },
  };

  globalThis.HTMLElement = MiniElement;
  globalThis.document = doc;
  globalThis.window = win;

  return {
    window: win,
    document: doc,
    restore() {
      globalThis.window = prevWindow;
      globalThis.document = prevDocument;
      globalThis.HTMLElement = prevHTMLElement;
    },
  };
}

/* ============================================================================
 * W6-B7a Test Cases
 * ========================================================================== */

test('W6-B7.1 TitleMenuView wires i18n t(), outputs formal v1.0 badge, strips dev-architecture brag copy, and preserves 5 canonical actions', () => {
  assert.equal(STANDARD_TITLE_MENU_ITEMS.length, 5);
  assert.ok(defaultI18n instanceof I18nService);

  const html = renderStandardTitleMenuHtml({
    hasSave: true,
    epigraph: 'V20 契约架构 | 单一权威状态 | 零玻璃拟态',
    versionLabel: 'V20 契约架构 | 单一权威状态 | 零玻璃拟态',
  });

  // Must sanitize architecture brag badges and render clean formal v1.0 + game title + English subtitle
  assert.equal(html.includes('契约架构'), false);
  assert.equal(html.includes('单一权威状态'), false);
  assert.equal(html.includes('零玻璃拟态'), false);
  assert.equal(html.includes('烬冠之门'), true);
  assert.equal(html.includes('Chronicles of the Cinder Crown'), true);
  assert.equal(html.includes('>v1.0<'), true);

  // Canonical data-title-action hooks preserved 100%
  for (const actionId of ['continue_game', 'new_game', 'load_save', 'open_settings', 'exit_game']) {
    assert.equal(html.includes(`data-title-action="${actionId}"`), true, `Missing ${actionId}`);
  }

  // Optional multiplayer menu item supported via t('title.multiplayer') when enabled
  const mpHtml = renderStandardTitleMenuHtml({ hasSave: false, enableMultiplayer: true });
  assert.equal(mpHtml.includes('data-title-action="multiplayer"'), true);
  assert.equal(mpHtml.includes(t('title.multiplayer', {}, '多人联机')), true);

  assert.equal(validateTextHygiene(html).ok, true);
});

test('W6-B7.2 CreatorWizardView Step 4 Birthplace & Start Mode Selector: 3 modes, 8 homelands, dynamic preview, lossless draft sync & 1280x800 / 1440x900 zero clipping', () => {
  assert.deepEqual(
    BIRTH_MODES_3.map((m) => m.id),
    ['recommended_homeland', 'custom_homeland', 'random_anywhere']
  );
  assert.deepEqual(
    HOMELAND_REGIONS_8.map((h) => h.id),
    [
      'morningstar_heartland',
      'copperanvil_highlands',
      'emerald_bough_woods',
      'ironthorn_frontier',
      'clifferry_coast',
      'saltlamp_vales',
      'southbay_freeport',
      'underland_gate',
    ]
  );

  // Verify race-aware recommended homelands never hardcode 水车峡谷
  assert.equal(resolveRecommendedHomelandForCharacter('dwarf', 'origin_border_hunter'), 'copperanvil_highlands');
  assert.equal(resolveRecommendedHomelandForCharacter('elf', 'origin_border_hunter'), 'emerald_bough_woods');
  assert.equal(resolveRecommendedHomelandForCharacter('drow', 'origin_monastery_scribe'), 'underland_gate');
  assert.equal(resolveRecommendedHomelandForCharacter('human', 'origin_caravan_merchant'), 'southbay_freeport');

  // Verify activeDraft.getBirthplacePreview() hook takes precedence when provided
  const draftWithCustomPreviewHook = new CampaignDraft({ initialStep: 4 });
  draftWithCustomPreviewHook.getBirthplacePreview = () => '预计落点：铜砧山国 铁脉城西门驿站';
  assert.equal(
    resolveBirthplacePreviewZh(draftWithCustomPreviewHook),
    '预计落点：铜砧山国 铁脉城西门驿站'
  );
  const hookHtml = renderCreatorWizardHtml({ draft: draftWithCustomPreviewHook });
  assert.equal(hookHtml.includes('预计落点：铜砧山国 铁脉城西门驿站'), true);
  const previewMatch = hookHtml.match(/data-cc-wiz-birthplace-preview="1">([^<]+)</);
  assert.ok(previewMatch);
  assert.equal(previewMatch[1].includes('水车峡谷'), false);

  // Verify 1280x800 and 1440x900 viewport layout metrics have 0% bottom clipping on Step 4
  for (const vp of [
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
  ]) {
    const metrics = computeCreatorWizardLayoutMetrics({
      viewportWidth: vp.width,
      viewportHeight: vp.height,
      step: 4,
    });
    assert.equal(metrics.zeroBottomClipping, true, `Clipped at ${vp.width}x${vp.height}`);
    assert.ok(metrics.footerRect.bottom <= vp.height);
    assert.equal(metrics.zeroVerticalButtonTextWrap, true);
  }

  // Live headless DOM interaction test through DiegeticHudController
  const env = installHeadlessHudDom({ width: 1280, height: 800 });
  try {
    let submittedPayload = null;
    const hud = new DiegeticHudController({
      rootEl: env.document.body,
      callbacks: {
        onCreateCharacter: (payload) => {
          submittedPayload = payload;
        },
      },
    });

    hud.openCharacterCreationWizard({ step: 1 });
    const modal = hud.els.characterCreationWizardModal;

    // Pick dwarf in Step 1 -> go to Step 4 -> verify recommended_homeland defaults to copperanvil_highlands
    modal.querySelector('[data-cc-wiz-race="dwarf"]').click();
    hud.setCharacterCreationWizardStep(4);

    assert.equal(hud.campaignDraft.character.birthMode, 'recommended_homeland');
    assert.equal(hud.campaignDraft.character.homelandId, null);
    const previewEl1 = modal.querySelector('[data-cc-wiz-birthplace-preview="1"]');
    assert.ok(previewEl1);
    assert.match(previewEl1.textContent, /铜砧山国/);
    assert.equal(previewEl1.textContent.includes('水车峡谷'), false);
    assert.equal(modal.querySelector('[data-cc-wiz-homeland-grid="1"]'), null);

    // Click custom_homeland -> 8 homeland chips appear -> pick southbay_freeport
    modal.querySelector('[data-cc-wiz-birth-mode="custom_homeland"]').click();
    const homelandChips = modal.querySelectorAll('[data-cc-wiz-homeland]');
    assert.equal(homelandChips.length, 8);

    modal.querySelector('[data-cc-wiz-homeland="southbay_freeport"]').click();
    assert.equal(hud.campaignDraft.character.birthMode, 'custom_homeland');
    assert.equal(hud.campaignDraft.character.homelandId, 'homeland_southbay_freeport');
    assert.equal(
      modal.querySelector('[data-cc-wiz-homeland="southbay_freeport"]').getAttribute('aria-pressed'),
      'true'
    );
    assert.match(
      modal.querySelector('[data-cc-wiz-birthplace-preview="1"]').textContent,
      /南湾.*商港/
    );

    // Edit hero name, switch faction, and navigate 4 -> 2 -> 4: custom homeland selection must NOT be wiped
    const nameInput = modal.querySelector('[data-cc-wiz-name="1"]');
    nameInput.value = '陆潮生';
    nameInput.dispatchEvent({ type: 'input', target: nameInput });
    modal.querySelectorAll('[data-cc-wiz-faction]')[1].click();

    // Verify Step 2 de-AI hairstyle label (`发型与发辫`, never `立体微体素发型`)
    hud.setCharacterCreationWizardStep(2);
    assert.equal(modal.innerHTML.includes('立体微体素发型'), false);
    assert.equal(modal.innerHTML.includes('发型与发辫'), true);

    hud.setCharacterCreationWizardStep(4);
    assert.equal(hud.campaignDraft.character.birthMode, 'custom_homeland');
    assert.equal(hud.campaignDraft.character.homelandId, 'homeland_southbay_freeport');
    assert.equal(hud.campaignDraft.character.name, '陆潮生');

    // Switch to random_anywhere, verify preview, then switch back to custom_homeland (underland_gate) and submit
    modal.querySelector('[data-cc-wiz-birth-mode="random_anywhere"]').click();
    assert.equal(hud.campaignDraft.character.birthMode, 'random_anywhere');
    assert.match(
      modal.querySelector('[data-cc-wiz-birthplace-preview="1"]').textContent,
      /随机开局/
    );

    modal.querySelector('[data-cc-wiz-birth-mode="custom_homeland"]').click();
    modal.querySelector('[data-cc-wiz-homeland="underland_gate"]').click();
    modal.querySelector('[data-cc-wiz-confirm="1"]').click();

    assert.ok(submittedPayload);
    assert.equal(submittedPayload.character.name, '陆潮生');
    assert.equal(submittedPayload.character.raceId, 'dwarf');
    assert.equal(submittedPayload.character.birthMode, 'custom_homeland');
    assert.equal(submittedPayload.character.homelandId, 'homeland_underlands_gate');

    // Downstream CampaignFactory compatibility check
    const created = CampaignFactory.create(submittedPayload);
    assert.equal(validateCharacterRecord(created.character).ok, true);

    hud.destroy();
  } finally {
    env.restore();
  }
});

test('W6-B7.3 MapDomainResolver, PolychromeIconLibrary & DiegeticHudController pass strict copy/IP audit and HTML attribute hygiene', () => {
  // 1. MapDomainResolver resolves clean localized titles and strips legacy IP tokens
  const resolver = new MapDomainResolver();
  const overworld = resolver.resolve({ domainId: 'overworld', regionName: 'sword_coast' });
  assert.equal(overworld.titleZh, t('map.domain.overworld', {}, '四国舆图'));
  assert.equal(overworld.titleZh.includes('剑湾'), false);
  assert.equal(overworld.plaqueRegionLabelZh, resolveTerm('sword_coast'));
  assert.equal(overworld.plaqueRegionLabelZh, '四国');

  const maritime = resolver.resolve({ domainId: 'maritime', isAtSea: true, vesselNameZh: '白鸥号' });
  assert.equal(maritime.titleZh.includes(t('map.domain.maritime', {}, '长湾海图')), true);
  assert.equal(maritime.titleZh.includes('剑湾'), false);

  const dungeon = resolver.resolve({ domainId: 'subterranean', inDungeon: true, floorIndex: -1 });
  assert.equal(dungeon.dungeonId, 'deepwell_subterranean');
  assert.equal(dungeon.titleZh.includes('艾恩葛朗特'), false);

  // 2. PolychromeIconLibrary maps clean wall-chart keys without storing legacy IP terms
  assert.equal(resolvePolychromeVoxelIconId({ name: '墙挂长湾南洋羊皮海图' }), 'hud_world_map_scroll');
  assert.equal(resolvePolychromeVoxelIconId({ name: '墙挂四国南洋羊皮海图' }), 'hud_world_map_scroll');

  // 3. Live HUD top weather bar, right 4-item quickbar, action deck & [F] prompt have zero broken quote leaks
  const env = installHeadlessHudDom({ width: 1440, height: 900 });
  try {
    const hud = new DiegeticHudController({ rootEl: env.document.body });
    hud.setHudMode('exploration');
    hud.updateContextualPlacePrompt({
      id: 'anvil_1',
      placeCategory: 'smithy',
      nameZh: '铁脉铁匠铺',
      promptBodyZh: '使用锻铁砧',
      distanceMeters: 1.8,
    });
    const fullHudHtml = hud.els.uiLayer.innerHTML;
    assert.equal(fullHudHtml.includes('"width:20px'), false);
    assert.equal(fullHudHtml.includes('""width'), false);
    assert.equal(validateTextHygiene(fullHudHtml).ok, true);
    hud.destroy();
  } finally {
    env.restore();
  }

  // 4. Strict copy & IP engineering scanner across all 5 owned source files: 0 errors, 0 warnings
  const targetFiles = [
    'src/ui/hud/TitleMenuView.js',
    'src/ui/hud/CreatorWizardView.js',
    'src/ui/DiegeticHudController.js',
    'src/ui/maps/MapDomainResolver.js',
    'src/ui/PolychromeIconLibrary.js',
  ];

  const rawJson = execFileSync(
    process.execPath,
    [
      path.join(REPO_ROOT, 'scripts/engineering/check-copy-and-ip.mjs'),
      '--json',
      ...targetFiles,
    ],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  const report = JSON.parse(rawJson);
  assert.equal(report.errorCount, 0, `Expected 0 copy/IP errors, got: ${JSON.stringify(report.issues)}`);
  assert.equal(report.warnCount, 0, `Expected 0 copy/IP warnings, got: ${JSON.stringify(report.issues)}`);

  for (const rel of targetFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/backdrop-filter\s*:/i.test(src), false, `${rel} must contain 0 backdrop-filter`);
  }
});
