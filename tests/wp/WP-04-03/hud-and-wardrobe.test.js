/**
 * @file tests/wp/WP-04-03/hud-and-wardrobe.test.js
 * T(04-03) Automated Verification Suite for WP-04-03 (ui-hud-and-wardrobe):
 *   1. Standard Commercial CRPG 5-Item Title Menu (Continue disabled without valid save,
 *      never silently falling back to New Game; New Game routes into 4-step creator)
 *   2. Unified 4-Step Creator Wizard wired to CampaignDraft (1280x800 zero bottom clipping,
 *      horizontal single-row turntable buttons with zero vertical Chinese squeeze, lossless
 *      step back/forward retention, seed edits never rebuilding world, flat CampaignDraft output)
 *   3. Mutually Exclusive 9-Mode HUD State Machine & Viewport Coverage Budgets
 *      (Exploration <= 15%, Combat <= 25% across 1280x800 / 1440x900 / 1920x1080, zero overlaps,
 *      100% hiding of exploration/combat bars in dialogue / creator / title)
 *   4. Combat authoritative moveRemainingMeters binding & InputRouter semantic action dispatch
 *      with zero unconditional global window keydown listener preemption
 *   5. Wardrobe 140-garment canonical `garment:<garmentId>` atlas keys & dual-channel dye CSS vars
 *   6. 100% export preservation & strict text/CSS hygiene redlines (0 emoji, 0 spaced middle-dots,
 *      0 blur()/backdrop-filter)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  validateCharacterRecord,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { CampaignDraft } from '../../../src/app/CampaignDraft.js';
import { CampaignFactory } from '../../../src/app/CampaignFactory.js';
import {
  listAll140GarmentDescriptors,
  getGarmentDescriptor,
} from '../../../src/systems/WardrobeFashionAndDyeSystem3D.js';

import * as HudModule from '../../../src/ui/DiegeticHudController.js';
import {
  DiegeticHudController,
  HUD_MODES,
  HUD_COVERAGE_BUDGETS,
  STANDARD_TITLE_MENU_ITEMS,
  CREATOR_STEPS_4,
  computeHudModeLayoutMetrics,
  computeCreatorWizardLayoutMetrics,
  resolveGarmentAtlasKey,
  buildGarmentDisplayCardModel,
  auditAll140WardrobeAtlasMappings,
} from '../../../src/ui/DiegeticHudController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/* ============================================================================
 * Lightweight Headless HTML/DOM Harness for Live DiegeticHudController Tests
 * ========================================================================== */

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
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
    for (const t of tokens) {
      for (const sub of String(t || '').split(/\s+/)) {
        if (sub) this._set.add(sub);
      }
    }
    this._writeBack();
  }

  remove(...tokens) {
    for (const t of tokens) {
      for (const sub of String(t || '').split(/\s+/)) {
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
          const prop = decl.slice(0, idx).trim();
          const pVal = decl.slice(idx + 1).trim();
          this.style[prop] = pVal;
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
    const all = this.querySelectorAll(selectorGroup);
    return all[0] || null;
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
      // Skip SVG inner paths quickly while preserving the <svg> element node
      if (!isClosing) {
        const svgEl = new MiniElement('svg', doc);
        parseAttributes(attrPart, svgEl);
        stack[stack.length - 1].appendChild(svgEl);
        if (!selfClosing) {
          const closeIdx = clean.indexOf('</svg>', tokenRegex.lastIndex);
          if (closeIdx !== -1) {
            tokenRegex.lastIndex = closeIdx + 6;
          }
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
    if (!selfClosing) {
      stack.push(el);
    }
  }
}

function matchesSimpleSelector(el, rawSel) {
  if (!el || el.nodeType !== 1 || !rawSel) return false;
  let sel = rawSel.trim();
  if (!sel) return false;

  // Handle :not(...) pseudo-clauses
  const notRegex = /:not\(([^)]+)\)/g;
  let notMatch;
  while ((notMatch = notRegex.exec(sel)) !== null) {
    if (matchesSimpleSelector(el, notMatch[1])) return false;
  }
  sel = sel.replace(notRegex, '').trim();
  if (!sel) return true;

  // Attribute selectors [attr] or [attr="val"]
  const attrRegex = /\[([A-Za-z0-9_:-]+)(?:="([^"]*)")?\]/g;
  let am;
  while ((am = attrRegex.exec(sel)) !== null) {
    const attrName = am[1].toLowerCase();
    const expectedVal = am[2];
    if (!el.hasAttribute(attrName)) return false;
    if (expectedVal !== undefined && el.getAttribute(attrName) !== expectedVal) return false;
  }
  sel = sel.replace(attrRegex, '');

  // ID selector #id
  const idMatch = sel.match(/#([A-Za-z0-9_-]+)/);
  if (idMatch && el.id !== idMatch[1]) return false;
  sel = sel.replace(/#[A-Za-z0-9_-]+/g, '');

  // Class selectors .cls
  const clsRegex = /\.([A-Za-z0-9_-]+)/g;
  let cm;
  while ((cm = clsRegex.exec(sel)) !== null) {
    if (!el.classList.contains(cm[1])) return false;
  }
  sel = sel.replace(/\.[A-Za-z0-9_-]+/g, '').trim();

  // Tag name if remaining
  if (sel && sel !== '*' && el.tagName.toLowerCase() !== sel.toLowerCase()) {
    return false;
  }
  return true;
}

function matchesCompoundSelector(el, compoundSel) {
  const parts = compoundSel.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return false;
  if (!matchesSimpleSelector(el, parts[parts.length - 1])) return false;
  let cur = el.parentElement;
  for (let i = parts.length - 2; i >= 0; i -= 1) {
    while (cur && !matchesSimpleSelector(cur, parts[i])) {
      cur = cur.parentElement;
    }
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
    getListenerCount(type) {
      return windowListeners.get(type)?.size || 0;
    },
    hasListener(type, fn) {
      return Boolean(windowListeners.get(type)?.has(fn));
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
 * T(04-03) Test Cases
 * ========================================================================== */

test('T(04-03).1 Unified Commercial CRPG 5-Item Title Menu: eliminates 5 fragmented launch buttons & prevents Continue fallback to New Game', async () => {
  const env = installHeadlessHudDom({ width: 1280, height: 800 });
  try {
    let startGameCalls = 0;
    let continueCalls = 0;
    let loadSaveCalls = 0;
    let settingsCalls = 0;
    let exitCalls = 0;

    const hud = new DiegeticHudController({
      rootEl: env.document.body,
      titleConfig: {
        hasSave: false,
      },
      callbacks: {
        onStartGame: () => {
          startGameCalls += 1;
        },
        onContinueGame: () => {
          continueCalls += 1;
        },
        onLoadSave: () => {
          loadSaveCalls += 1;
        },
        onOpenSettings: () => {
          settingsCalls += 1;
        },
        onExitGame: () => {
          exitCalls += 1;
        },
      },
    });

    assert.equal(hud.getHudMode(), 'title');
    assert.equal(STANDARD_TITLE_MENU_ITEMS.length, 5);

    // Verify none of the old fragmented launch commands or drawers exist
    assert.equal(hud.els.titleScreen.querySelector('[data-title-cmd="quick_start"]'), null);
    assert.equal(hud.els.titleScreen.querySelector('[data-title-cmd="open_creator"]'), null);
    assert.equal(hud.els.titleScreen.querySelector('[data-title-cmd="open_v19_wizard"]'), null);
    assert.equal(hud.els.titleScreen.querySelector('[data-title-cmd="open_cipher"]'), null);
    assert.equal(hud.els.titleScreen.querySelector('.title-forge-drawer'), null);

    // Verify exact 5 standard menu buttons exist in canonical order
    const menuButtons = hud.els.titleScreen.querySelectorAll('[data-title-action]');
    assert.equal(menuButtons.length, 5);
    assert.deepEqual(
      menuButtons.map((b) => b.getAttribute('data-title-action')),
      ['continue_game', 'new_game', 'load_save', 'open_settings', 'exit_game']
    );

    // 1. Continue button MUST be explicitly disabled when hasSave === false
    const continueBtn = hud.els.titleScreen.querySelector('[data-title-action="continue_game"]');
    assert.equal(continueBtn.disabled, true);
    assert.equal(continueBtn.getAttribute('aria-disabled'), 'true');
    assert.equal(continueBtn.classList.contains('is-disabled'), true);

    // Even if forced via synthetic click event, Continue MUST NOT hide title or start a new game
    continueBtn.dispatchEvent({ type: 'click', bubbles: true });
    assert.equal(continueCalls, 0);
    assert.equal(startGameCalls, 0);
    assert.equal(hud.getHudMode(), 'title');
    assert.equal(hud.els.titleScreen.classList.contains('is-hidden'), false);

    // 2. When recent save exists (`hasSave: true`) but load fails (`{ ok: false }`), stay on Title with error banner and NEVER start a new game
    hud.renderTitleAndCreator({
      hasSave: true,
      recentSaveSummary: {
        slotId: 'autosave_1',
        exists: true,
        checksumVerified: true,
        heroName: '林松弦',
        level: 4,
        regionName: '碎石水车峡谷',
      },
      onContinueGame: () => ({
        ok: false,
        code: 'CHECKSUM_MISMATCH',
        message: '最近存档校验失败，已拦截并保留在标题界面',
      }),
    });
    const enabledContinueBtn = hud.els.titleScreen.querySelector('[data-title-action="continue_game"]');
    assert.equal(enabledContinueBtn.disabled, false);
    enabledContinueBtn.click();
    assert.equal(startGameCalls, 0);
    assert.equal(hud.getHudMode(), 'title');
    assert.equal(hud.els.titleScreen.classList.contains('is-hidden'), false);
    const errBanner = hud.els.titleScreen.querySelector('[data-title-error-banner="1"]');
    assert.ok(errBanner, 'Load failure must surface an explicit alert banner on Title Screen');
    assert.match(errBanner.textContent, /校验失败/);

    // 3. Settings, Load Save, Exit actions work cleanly from Title Screen
    hud.els.titleScreen.querySelector('[data-title-action="load_save"]').click();
    assert.equal(loadSaveCalls, 1);

    hud.els.titleScreen.querySelector('[data-title-action="open_settings"]').click();
    assert.equal(settingsCalls, 1);
    assert.equal(hud.state.settingsOpen, true);
    assert.equal(hud.els.settingsPopover.classList.contains('is-hidden'), false);
    hud.closeSettingsPopover();

    hud.els.titleScreen.querySelector('[data-title-action="exit_game"]').click();
    assert.equal(exitCalls, 1);

    // 4. Clicking `新游戏` routes directly into the 4-Step Character Creation Wizard (never quick-start bypass)
    hud.els.titleScreen.querySelector('[data-title-action="new_game"]').click();
    assert.equal(startGameCalls, 0);
    assert.equal(hud.getHudMode(), 'creator');
    assert.equal(hud.isCharacterCreationWizardOpen(), true);
    assert.equal(hud.campaignDraft.currentStep, 1);

    hud.destroy();
  } finally {
    env.restore();
  }
});

test('T(04-03).2 Unified 4-Step Creator Wizard & CampaignDraft: 1280x800 zero clipping/wrapping, lossless back-step, seed safety & canonical flat payload', () => {
  const env = installHeadlessHudDom({ width: 1280, height: 800 });
  try {
    let seedChangeRebuildTriggers = 0;
    let submittedPayload = null;

    const hud = new DiegeticHudController({
      rootEl: env.document.body,
      callbacks: {
        onSeedChange: () => {
          seedChangeRebuildTriggers += 1;
        },
        onCreateCharacter: (payload) => {
          submittedPayload = payload;
        },
      },
    });

    assert.equal(CREATOR_STEPS_4.length, 4);

    // Verify 1280x800 layout metrics across all 4 steps: zero bottom clipping & horizontal turntable row
    for (const stepNum of [1, 2, 3, 4]) {
      const layout = computeCreatorWizardLayoutMetrics({
        viewportWidth: 1280,
        viewportHeight: 800,
        step: stepNum,
      });
      assert.equal(layout.zeroBottomClipping, true, `Step ${stepNum} footer clipped at 1280x800`);
      assert.ok(layout.footerRect.bottom <= 800);
      assert.ok(layout.footerRect.top >= 0);
      assert.equal(layout.zeroVerticalButtonTextWrap, true, `Step ${stepNum} turntable buttons wrapped vertically`);
      assert.equal(layout.allButtonsSameRow, true);
      assert.equal(layout.turntableButtons.length, 5);
    }

    hud.openCharacterCreationWizard({ step: 1 });
    assert.equal(hud.getHudMode(), 'creator');

    const modal = hud.els.characterCreationWizardModal;
    const turntableBtns = modal.querySelectorAll('[data-cc-turntable-bar="1"] .v19-wiz-stage-btn');
    assert.equal(turntableBtns.length, 5);
    for (const btn of turntableBtns) {
      const label = btn.textContent.trim();
      assert.ok(Array.from(label).length <= 2, `Turntable short label "${label}" must be <= 2 chars`);
    }
    assert.ok(modal.querySelector('[data-cc-pinned-footer="1"]'));
    assert.ok(modal.querySelector('[data-cc-wiz-cancel="1"]'));

    // Step 1: Pick elf + slender build + heightScale 1.07
    modal.querySelector('[data-cc-wiz-race="elf"]').click();
    modal.querySelector('[data-cc-wiz-build="slender"]').click();
    const heightInput = modal.querySelector('[data-cc-wiz-height]');
    heightInput.value = '1.07';
    heightInput.dispatchEvent({ type: 'input', target: heightInput });

    // Advance to Step 2: Pick face, hair, hairColor, eyeStyle
    modal.querySelector('[data-cc-wiz-next="1"]').click();
    assert.equal(hud.campaignDraft.currentStep, 2);
    const secondHairBtn = modal.querySelectorAll('[data-cc-wiz-hair]')[2];
    const pickedHairId = secondHairBtn.getAttribute('data-cc-wiz-hair');
    secondHairBtn.click();

    // Advance to Step 3: Pick ranger + adjust DEX +1
    modal.querySelector('[data-cc-wiz-next="1"]').click();
    assert.equal(hud.campaignDraft.currentStep, 3);
    modal.querySelector('[data-cc-wiz-class="ranger"]').click();
    const snapshotAbilitiesStep3 = { ...hud.campaignDraft.character.abilities };

    // Advance to Step 4: Pick origin_border_hunter, faction_verdant_bough_pact, name, and edit world seed
    modal.querySelector('[data-cc-wiz-next="1"]').click();
    assert.equal(hud.campaignDraft.currentStep, 4);
    modal.querySelector('[data-cc-wiz-origin="origin_border_hunter"]').click();
    modal.querySelector('[data-cc-wiz-faction="faction_verdant_bough_pact"]').click();

    const nameInput = modal.querySelector('[data-cc-wiz-name="1"]');
    nameInput.value = '林松弦';
    nameInput.dispatchEvent({ type: 'input', target: nameInput });

    // Open collapsible Advanced World Settings drawer & change difficulty + seed
    modal.querySelector('[data-cc-wiz-toggle-adv="1"]').click();
    assert.equal(hud.campaignDraft.advancedWorldSettingsOpen, true);
    modal.querySelector('[data-cc-wiz-difficulty="tactical"]').click();

    const seedInput = modal.querySelector('[data-cc-wiz-seed-input="1"]');
    seedInput.value = 'CINDER-8848-HUNTER';
    seedInput.dispatchEvent({ type: 'input', target: seedInput });
    assert.equal(hud.campaignDraft.seed, 'CINDER-8848-HUNTER');
    assert.equal(seedChangeRebuildTriggers, 0, 'Editing seed in creator must NEVER rebuild world early');

    // Step backward 4 -> 3 -> 2 -> 1 and forward 1 -> 4: verify 100% lossless retention!
    modal.querySelector('[data-cc-wiz-prev="1"]').click();
    assert.equal(hud.campaignDraft.currentStep, 3);
    modal.querySelector('[data-cc-wiz-prev="1"]').click();
    assert.equal(hud.campaignDraft.currentStep, 2);
    modal.querySelector('[data-cc-wiz-prev="1"]').click();
    assert.equal(hud.campaignDraft.currentStep, 1);

    assert.equal(hud.campaignDraft.character.raceId, 'elf');
    assert.equal(hud.campaignDraft.character.appearanceMorph.bodyBuildId, 'slender');
    assert.equal(hud.campaignDraft.character.appearanceMorph.hairstyleId, pickedHairId);
    assert.equal(hud.campaignDraft.character.classId, 'ranger');
    assert.deepEqual(hud.campaignDraft.character.abilities, snapshotAbilitiesStep3);
    assert.equal(hud.campaignDraft.character.originId, 'origin_border_hunter');
    assert.equal(hud.campaignDraft.character.allegianceFactionId, 'faction_verdant_bough_pact');
    assert.equal(hud.campaignDraft.character.name, '林松弦');
    assert.equal(hud.campaignDraft.seed, 'CINDER-8848-HUNTER');
    assert.equal(hud.campaignDraft.difficultyId, 'tactical');

    // Jump back to Step 4 and confirm campaign creation
    hud.setCharacterCreationWizardStep(4);
    modal.querySelector('[data-cc-wiz-confirm="1"]').click();

    assert.ok(submittedPayload, 'Submitting creator wizard must invoke creation callback');
    assert.equal('characterRecord' in submittedPayload, false, 'Must NOT emit legacy nested characterRecord wrapper');
    assert.equal('backgroundOriginId' in submittedPayload, false, 'Must NOT emit legacy backgroundOriginId alias');
    assert.equal(submittedPayload.seed, 'CINDER-8848-HUNTER');
    assert.equal(submittedPayload.difficultyId, 'tactical');
    assert.equal(submittedPayload.character.originId, 'origin_border_hunter');
    assert.equal(submittedPayload.character.raceId, 'elf');
    assert.equal(submittedPayload.character.classId, 'ranger');
    assert.equal(submittedPayload.character.name, '林松弦');
    assert.notEqual(
      hud.state.creatorForm.originId,
      'elf',
      'Must NOT overwrite creatorForm.originId with raceId'
    );

    // Verify CampaignFactory.create consumes the flat payload directly and passes validateCharacterRecord()
    const createdBundle = CampaignFactory.create(submittedPayload);
    const validation = validateCharacterRecord(createdBundle.character);
    assert.equal(validation.ok, true, JSON.stringify(validation.errors));
    assert.equal(createdBundle.character.level, 1);
    assert.equal(createdBundle.character.originId, 'origin_border_hunter');
    assert.equal(createdBundle.character.goldGp, 22);
    assert.equal(createdBundle.character.bodyProfile.footPlaneY, 0);

    hud.destroy();
  } finally {
    env.restore();
  }
});

test('T(04-03).3 Mutually Exclusive 9-Mode HUD State Machine & Coverage Budgets (Exploration <= 15%, Combat <= 25%)', () => {
  const env = installHeadlessHudDom({ width: 1280, height: 800 });
  try {
    const hud = new DiegeticHudController({ rootEl: env.document.body });

    assert.deepEqual(HUD_MODES, [
      'title',
      'creator',
      'exploration',
      'combat',
      'dialogue',
      'mounted',
      'maritime',
      'dungeon',
      'bardic',
    ]);
    assert.equal(HUD_COVERAGE_BUDGETS.exploration, 0.15);
    assert.equal(HUD_COVERAGE_BUDGETS.combat, 0.25);

    // 1. Verify coverage budgets & zero overlaps across 1280x800, 1440x900, and 1920x1080
    for (const vp of [
      { width: 1280, height: 800 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ]) {
      hud.setHudMode('exploration');
      const expMetrics = hud.getHudLayoutMetrics({
        viewportWidth: vp.width,
        viewportHeight: vp.height,
      });
      assert.ok(
        expMetrics.unionCoverageRatio <= 0.15 && expMetrics.rawSumCoverageRatio <= 0.15,
        `Exploration coverage ${expMetrics.coveragePct}% exceeded 15% at ${vp.width}x${vp.height}`
      );
      assert.equal(expMetrics.overlapCount, 0);
      assert.equal(expMetrics.centerOcclusionPx2, 0, 'Central 50% observation zone must stay 100% clear');

      hud.setHudMode('combat');
      const cbtMetrics = hud.getHudLayoutMetrics({
        viewportWidth: vp.width,
        viewportHeight: vp.height,
        includeOptionalCombatOverlays: true,
      });
      assert.ok(
        cbtMetrics.unionCoverageRatio <= 0.25 && cbtMetrics.rawSumCoverageRatio <= 0.25,
        `Combat coverage ${cbtMetrics.coveragePct}% exceeded 25% at ${vp.width}x${vp.height}`
      );
      assert.equal(cbtMetrics.overlapCount, 0);

      for (const specialMode of ['mounted', 'maritime', 'dungeon', 'bardic']) {
        hud.setHudMode(specialMode);
        const spMetrics = computeHudModeLayoutMetrics({
          mode: specialMode,
          viewportWidth: vp.width,
          viewportHeight: vp.height,
        });
        assert.ok(spMetrics.unionCoverageRatio <= 0.15, `${specialMode} exceeded 15% at ${vp.width}x${vp.height}`);
        assert.equal(spMetrics.overlapCount, 0);
      }
    }

    // 2. Verify mutual exclusion in Dialogue, Creator, Title, Maritime, and Bardic modes
    hud.setTitleVisible(false);
    assert.equal(hud.getHudMode(), 'exploration');
    assert.equal(hud.els.actionDeck.classList.contains('is-hidden'), false);
    assert.equal(hud.els.regionalEcologyBriefingBar.classList.contains('is-hidden'), true);

    // Entering dialogue MUST hide exploration quickbar and combat bottom bar
    hud.openCinematicDialogue({
      speakerName: '守望者格伦',
      text: '雾气正在漫过旧水车桥。',
      choices: [{ label: '询问峡谷巡逻路线' }, { label: '告别离开' }],
    });
    assert.equal(hud.getHudMode(), 'dialogue');
    assert.equal(hud.els.cinematicDialogue.classList.contains('is-hidden'), false);
    assert.equal(hud.els.actionDeck.classList.contains('is-hidden'), true);
    assert.equal(hud.els.partyRail.classList.contains('is-hidden'), true);
    assert.equal(hud.els.cornerCompass.classList.contains('is-hidden'), true);
    assert.equal(hud.els.combatTicker.classList.contains('is-hidden'), true);
    assert.equal(hud.els.initRibbon.classList.contains('is-hidden'), true);
    assert.equal(hud.getHudLayoutMetrics({ viewportWidth: 1280, viewportHeight: 800 }).visibleExplorationOrCombatBars, 0);

    // Closing dialogue restores exploration HUD
    hud.closeCinematicDialogue();
    assert.equal(hud.getHudMode(), 'exploration');
    assert.equal(hud.els.cinematicDialogue.classList.contains('is-hidden'), true);
    assert.equal(hud.els.actionDeck.classList.contains('is-hidden'), false);

    // Maritime hides land quickbar and shows maritimeNavigationHud
    hud.setHudMode('maritime');
    assert.equal(hud.els.actionDeck.classList.contains('is-hidden'), true);
    assert.equal(hud.els.maritimeNavigationHud.classList.contains('is-hidden'), false);

    // Bardic hides land quickbar and shows bardicPerformanceHud
    hud.setHudMode('bardic');
    assert.equal(hud.els.actionDeck.classList.contains('is-hidden'), true);
    assert.equal(hud.els.maritimeNavigationHud.classList.contains('is-hidden'), true);
    assert.equal(hud.els.bardicPerformanceHud.classList.contains('is-hidden'), false);

    // Legacy bounding-box auditor remains 100% zero-overlap and within budget
    hud.setHudMode('exploration');
    const audit = hud.auditHudElementBoundingBoxes({ viewportWidth: 1280, viewportHeight: 800 });
    assert.equal(audit.overlapCount, 0);
    assert.equal(audit.withinBudget, true);
    assert.equal(audit.dualResolutionDomainMatrix.allModesZeroOverlap, true);

    hud.destroy();
  } finally {
    env.restore();
  }
});

test('T(04-03).4 Combat moveRemainingMeters Authoritative Binding & InputRouter Semantic Action Dispatch (0 Global Keydown Preemption)', () => {
  const env = installHeadlessHudDom({ width: 1280, height: 800 });
  try {
    let endTurnCount = 0;
    let triggeredSlotIdx = -1;
    let chosenDialogueIdx = -1;

    const hud = new DiegeticHudController({
      rootEl: env.document.body,
      callbacks: {
        onEndTurn: () => {
          endTurnCount += 1;
        },
        onUseAbility: (_ab, idx) => {
          triggeredSlotIdx = idx;
        },
      },
    });

    // 1. Zero global window keydown registration by DiegeticHudController by default!
    assert.equal(hud.isLegacyGlobalKeydownEnabled(), false);
    assert.equal(env.window.hasListener('keydown', hud._onKeyDown), false);

    // Controlled opt-in switch attaches/detaches DiegeticHudController._onKeyDown cleanly when needed
    hud.setLegacyGlobalKeydownEnabled(true);
    assert.equal(env.window.hasListener('keydown', hud._onKeyDown), true);
    hud.setLegacyGlobalKeydownEnabled(false);
    assert.equal(env.window.hasListener('keydown', hud._onKeyDown), false);

    // 2. Combat movement bar reads authoritative `moveRemainingMeters` (including exact 0m spent movement!)
    hud.setTitleVisible(false);
    hud.renderActionDeck(
      {
        id: 'hero_1',
        name: '林松弦',
        hp: 12,
        maxHp: 12,
        ac: 15,
        level: 1,
        moveRemainingMeters: 0,
        baseMoveSpeedMeters: 9.0,
        abilities: [{ id: 'slash', name: '挥砍', costType: 'action' }],
      },
      { active: true, isPlayerTurn: true }
    );

    assert.equal(hud.getHudMode(), 'combat');
    let moveTrack = hud.els.actionDeck.querySelector('.move-meter-track');
    let moveFill = hud.els.actionDeck.querySelector('.move-meter-fill');
    let moveLabel = hud.els.actionDeck.querySelector('.move-meter-label');
    assert.ok(moveTrack, 'Combat action deck must render move-meter-track');
    assert.equal(moveTrack.getAttribute('data-move-remaining-meters'), '0.00');
    assert.equal(moveTrack.getAttribute('data-base-move-speed-meters'), '9.00');
    assert.equal(moveFill.getAttribute('data-move-pct'), '0.0');
    assert.match(moveLabel.textContent, /0\.0m \/ 9\.0m/);

    // Partial movement remaining via TurnResourceBudget (`moveRemainingMeters: 3.6`, `baseMoveSpeedMeters: 9.0`)
    hud.renderActionDeck(
      {
        id: 'hero_1',
        name: '林松弦',
        hp: 12,
        maxHp: 12,
        ac: 15,
        level: 1,
        abilities: [{ id: 'slash', name: '挥砍', costType: 'action' }],
      },
      {
        active: true,
        isPlayerTurn: true,
        budgetAfter: {
          moveRemainingMeters: 3.6,
          baseMoveSpeedMeters: 9.0,
        },
      }
    );
    moveTrack = hud.els.actionDeck.querySelector('.move-meter-track');
    moveFill = hud.els.actionDeck.querySelector('.move-meter-fill');
    assert.equal(moveTrack.getAttribute('data-move-remaining-meters'), '3.60');
    assert.equal(moveFill.getAttribute('data-move-pct'), '40.0');

    // 3. InputRouter semantic action dispatch via `dispatchHudAction` and `createInputContext()`
    const inputCtx = hud.createInputContext({ priority: 120 });
    assert.equal(inputCtx.id, 'hud.chrome');
    assert.equal(inputCtx.priority, 120);

    // IME composing actions must be ignored
    assert.equal(
      inputCtx.handle({ id: 'ui.inventory', phase: 'pressed', isComposing: true }),
      false
    );
    assert.equal(hud.state.codexOpen, false);

    // Trigger hotbar slot 1 & end turn in combat
    assert.equal(hud.dispatchHudAction('hotbar.slot.1'), true);
    assert.equal(triggeredSlotIdx, 0);
    assert.equal(hud.dispatchHudAction('combat.end_turn'), true);
    assert.equal(endTurnCount, 1);

    // Open & close portable wardrobe via semantic actions (`ui.wardrobe` -> `ui.escape`)
    assert.equal(hud.dispatchHudAction('ui.wardrobe'), true);
    assert.equal(hud.state.codexOpen, true);
    assert.equal(hud.state.inventorySubTab, 'wardrobe');
    assert.equal(hud.dispatchHudAction('ui.escape'), true);
    assert.equal(hud.state.codexOpen, false);

    // Dialogue mode routes `dialogue.choice.2` exclusively to dialogue option 2 and blocks exploration hotkeys
    hud.openCinematicDialogue({
      speakerName: '铁匠巴尔',
      text: '需要修补哪件兵刃？',
      choices: [{ label: '长剑' }, { label: '猎弓' }],
      onChoice: (_ch, idx) => {
        chosenDialogueIdx = idx;
      },
    });
    assert.equal(hud.dispatchHudAction('ui.inventory'), false);
    assert.equal(hud.dispatchHudAction('dialogue.choice.2'), true);
    assert.equal(chosenDialogueIdx, 1);

    hud.destroy();
  } finally {
    env.restore();
  }
});

test('T(04-03).5 Wardrobe 140-Garment Real garmentId Atlas Keys & Dual-Channel Dye CSS Variables', () => {
  // 1. Static catalog audit across all 140 garments from WP-03-05 `listAll140GarmentDescriptors()`
  const audit = auditAll140WardrobeAtlasMappings();
  assert.equal(audit.totalCatalogCount, 140);
  assert.equal(audit.uniqueGarmentIdCount, 140);
  assert.equal(audit.uniqueAtlasKeyCount, 140);
  assert.equal(audit.uniquenessRatio, 1);
  assert.equal(audit.allUnique140, true);

  const all140 = listAll140GarmentDescriptors();
  for (const desc of all140) {
    assert.ok(getGarmentDescriptor(desc.garmentId));
    const atlasKey = resolveGarmentAtlasKey(desc);
    assert.equal(atlasKey, `garment:${desc.garmentId}`);
    const card = buildGarmentDisplayCardModel(desc, {
      primaryDyeId: 'dye_madder_crimson',
      secondaryDyeId: 'dye_woad_indigo',
    });
    assert.equal(card.icon.track, 'atlas');
    assert.equal(card.icon.assetId, `garment:${desc.garmentId}`);
    assert.equal(card.isFallbackMissingName, false);
    assert.match(card.cssVarsStyle, /--garment-dye-primary:#[0-9a-fA-F]{6};/);
    assert.match(card.cssVarsStyle, /--garment-dye-secondary:#[0-9a-fA-F]{6};/);
  }

  // 2. Live DOM rendering verification in DiegeticHudController across portable wardrobe & dye vat
  const env = installHeadlessHudDom({ width: 1280, height: 800 });
  try {
    const hud = new DiegeticHudController({ rootEl: env.document.body });

    // Every garment resolves to `garment:<garmentId>` (140 distinct keys, NOT 9 coarse slot icons!)
    const resolvedFromController = new Set(
      all140.map((g) => hud._resolveFashionGarmentVoxelIconId(g))
    );
    assert.equal(resolvedFromController.size, 140);

    const fullCatalogHtml = hud.renderWardrobeAndDyeingPanel({
      mode: 'portable_wardrobe',
      showFull140Catalog: true,
    });
    const host = env.document.createElement('div');
    host.innerHTML = fullCatalogHtml;

    const tiles = host.querySelectorAll('.v19-wardrobe-garment-tile');
    assert.equal(tiles.length, 140);

    const domAtlasKeys = new Set();
    for (const tile of tiles) {
      const key = tile.getAttribute('data-atlas-key');
      const gid = tile.getAttribute('data-garment-id');
      const styleAttr = tile.getAttribute('style') || '';
      assert.equal(key, `garment:${gid}`);
      assert.match(styleAttr, /--garment-dye-primary:#[0-9a-fA-F]{6}/);
      assert.match(styleAttr, /--garment-dye-secondary:#[0-9a-fA-F]{6}/);
      domAtlasKeys.add(key);
    }
    assert.equal(domAtlasKeys.size, 140);

    // Verify on-site Dye Vat dual-channel dye preview updates `--garment-dye-primary` & `--garment-dye-secondary`
    const ownedFirst = Array.from(hud.wardrobeSystem.ownedGarments.values())[0];
    assert.ok(ownedFirst, 'Default wardrobe must seed starter owned garments');
    hud.state.selectedWardrobeUid = ownedFirst.uid;
    hud.state.previewPrimaryDyeId = 'dye_madder_crimson';
    hud.state.previewAccentDyeId = 'dye_woad_indigo';

    const dyeHtml = hud.renderWardrobeAndDyeingPanel({
      mode: 'physical_dye_vat',
      venueContext: {
        anchorType: 'stone_dye_vat',
        distanceM: 2.1,
      },
    });
    const dyeHost = env.document.createElement('div');
    dyeHost.innerHTML = dyeHtml;
    const focusThumb = dyeHost.querySelector('.v19-wardrobe-focus-card .v20-garment-atlas-thumb');
    assert.ok(focusThumb);
    assert.equal(focusThumb.getAttribute('data-atlas-key'), `garment:${ownedFirst.garmentId}`);
    assert.match(focusThumb.getAttribute('style') || '', /--garment-dye-primary:/);
    assert.match(focusThumb.getAttribute('style') || '', /--garment-dye-secondary:/);

    hud.destroy();
  } finally {
    env.restore();
  }
});

test('T(04-03).6 Export Parity & Strict Hygiene Redlines (0 Emoji, 0 Spaced Middle-Dots, 0 blur()/backdrop-filter)', () => {
  const REQUIRED_LEGACY_EXPORTS = [
    'ALL_TWELVE_UTILITY_MOUNT_ALIASES',
    'CANONICAL_F1_F6_STRATUM_HUD_PROFILES',
    'CANONICAL_WORLD_TOUR_PRESETS',
    'DEFAULT_GRAPHICS_DH_SETTINGS',
    'DEFAULT_HOTBAR_9_VOXEL_ICONS',
    'DiegeticHudController',
    'FOUR_TIER_ROAD_LABELS',
    'GRAPHICS_SETTINGS_STORAGE_KEY',
    'HOSTILE_FACTION_ID_ALIASES',
    'HOSTILE_TERRITORY_BANNER_CATALOG',
    'LabyrinthStratumHudBanner',
    'NEUTRAL_ENCLAVE_BANNER_CATALOG',
    'NEUTRAL_FACTION_ID_ALIASES',
    'PACK_CAMEL_COMPANION_SPEC',
    'PACK_COMPANION_SPECS_BY_ID',
    'PACK_DONKEY_COMPANION_SPEC',
    'QUICK_TRANSPORT_MOUNTS_CATALOG',
    'SVG_ICONS',
    'TACTICAL_SURFACE_CHAIN_CATALOG',
    'V18_GUILD_EIGHT_METAL_RANKS',
    'V18_GUILD_SIX_METAL_RANKS',
    'V18_TWELVE_WEATHER_CATALOG',
    'buildGameDomShell',
    'computeHudBoundingBoxAudit',
    'default',
    'formatTransportRoadMicroTag',
    'loadPersistedGraphicsSettings',
    'normalizeGraphicsDhSettings',
    'normalizeHostileTerritoryFactionId',
    'normalizeNeutralEnclaveFactionId',
    'normalizeQuickTransportMountId',
    'renderAbilityMedallionSvg',
    'renderBakedAbilitySlotArtHtml',
    'renderCharacterCreationWizardModal',
    'renderOilPortraitImgHtml',
    'renderPolychromeUiIcon',
    'renderTwelveWeatherCrestSvg',
    'renderVoxelIconImgHtml',
    'renderWardrobeAndDyeingPanel',
    'resolveAbilityOrSystemToVoxelIconId',
    'resolveBakedOilPortraitKey',
    'resolveBakedOilSkillIconKey',
    'resolveFourTierRoadLabelZh',
    'resolveGuildMetallicRankTier',
    'resolveHostileTerritoryBannerMeta',
    'resolveItemOrDishToVoxelIconId',
    'resolveNeutralEnclaveBannerMeta',
    'resolveNextThreeShichenForecast',
    'resolveRegionalEcologyAndWeatherBriefing',
    'resolveTacticalSurfaceChainReaction',
    'resolveTwelveWeatherEntry',
    'resolveUnitOilPortraitDataUrl',
    'resolveWeatherToVoxelIconId',
    'resolveWorldTourPresets',
    'savePersistedGraphicsSettings',
    'svgIcon',
  ];

  for (const expName of REQUIRED_LEGACY_EXPORTS) {
    assert.ok(
      expName in HudModule && HudModule[expName] !== undefined,
      `Missing required preserved export "${expName}" on DiegeticHudController.js`
    );
  }

  const wpFiles = [
    'src/ui/DiegeticHudController.js',
    'src/ui/hud/HudLayoutMetrics.js',
    'src/ui/hud/HudModeController.js',
    'src/ui/hud/TitleMenuView.js',
    'src/ui/hud/CreatorWizardView.js',
    'src/ui/hud/WardrobeCatalogAdapter.js',
    'src/ui/hud/index.js',
    'tests/wp/WP-04-03/hud-and-wardrobe.test.js',
  ];

  const handoffRel = 'docs/engineering/handoffs/WP-04-03.md';
  if (fs.existsSync(path.join(REPO_ROOT, handoffRel))) {
    wpFiles.push(handoffRel);
  }

  for (const rel of wpFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
    assert.equal(
      content.includes(' \u00b7 '),
      false,
      `Forbidden spaced middle-dot found in ${rel}`
    );

    if (rel.startsWith('src/')) {
      assert.equal(
        /\bbackdrop-filter\b/i.test(content),
        false,
        `Forbidden backdrop-filter CSS in ${rel}`
      );
      assert.equal(
        /\bblur\s*\(/i.test(content),
        false,
        `Forbidden blur() CSS filter in ${rel}`
      );
    }
  }
});
