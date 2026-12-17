/**
 * @file tests/turn21-profession-roster.test.js
 * Turn 21 WP-21X verification suite covering:
 * - Export budget (1 named export in ProfessionRoster.js, 0 new in panel/HUD),
 *   strict no-W-import boundary, config validation, and text/IP hygiene.
 * - Reference exemplar: fighter activates cooking in a safe location, switches
 *   to fishing, preserves combat subclassId and existing recipes, swaps HUD
 *   material/recipe hints, and ignores late passport writebacks after switching.
 * - Fail-closed gates: missing/mismatched/archived passport (never falls back
 *   to first passport), non-human controller, read-only guest, unnegotiated
 *   multiplayer host/room, missing/unsafe location, combat, pending production,
 *   stale expectedRevision, departed/disabled state, and throwing/async readers.
 * - Real ProfileRosterStore async merge with expectedRevision, high-water-mark
 *   Math.max, deduplicated masteryFlags, unknown entry preservation, zero extra
 *   Passport.d.ts:107 fields, untouched hiddenFortune/other fields, and no-op
 *   skip when nothing changed.
 * - REVISION_CONFLICT reread and recompute against the same absolute target
 *   (including when progress advances mid-flight), plus retry exhaustion.
 * - Per-character serial queue and 4-tuple late-callback guard across passport
 *   switch, world switch, sessionEpoch bump, leave(), setEnabled(false), and
 *   dispose() (both after getCharacterPassport and after updateCharacterPassport).
 * - Pending target capture(), validateSnapshot(), and two-phase prepareRestore()
 *   with apply() and rollback().
 * - RosterAndWorldModePanel legacy compatibility, strict active passport, HTML
 *   escaping of untrusted strings, balanced double quotes, glyph validity,
 *   source/restriction/pending rendering, and disabled state.
 * - Live DiegeticHudController integration: rejection never optimistically
 *   mutates UI, async stale switch callback ignored, HUD hint bar & item
 *   tooltip & party status badge appear/swap/remove immediately on toggle off,
 *   actor switch, clear slot, leave, and HUD mode switch, plus destroy() cleanup.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createActorId,
  createPassportId,
  createProfileId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { validateTextHygiene } from '../src/contracts/validators.js';
import { professionCatalog } from '../src/domain/professions/ProfessionCatalog.js';
import { createProfessionProgress } from '../src/domain/professions/ProfessionProgress.js';
import * as rosterModule from '../src/app/ProfessionRoster.js';
import { createProfessionRoster } from '../src/app/ProfessionRoster.js';
import { ProfileRosterStore } from '../src/save/ProfileRosterStore.js';
import * as panelModule from '../src/ui/panels/RosterAndWorldModePanel.js';
import {
  RosterAndWorldModePanel,
  extractRosterPanelViewModel,
  renderRosterAndWorldModePanelHtml,
} from '../src/ui/panels/RosterAndWorldModePanel.js';
import * as panelsIndexModule from '../src/ui/panels/index.js';
import {
  hydrateWave8ViewDataFromStore,
  renderWave8RosterCodexEstateModalHtml,
} from '../src/ui/panels/index.js';
import { DiegeticHudController } from '../src/ui/DiegeticHudController.js';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const WORLD_A = createWorldId({ seed: 'turn21-wp21x-world-a', createdAtMs: 1765920000000 });
const WORLD_B = createWorldId({ seed: 'turn21-wp21x-world-b', createdAtMs: 1765920001000 });
const PROFILE_A = createProfileId({ deterministicSeed: 'turn21-wp21x-profile-a' });
const ACTOR_A = createActorId({ deterministicSeed: 'turn21-wp21x-actor-a' });
const ACTOR_B = createActorId({ deterministicSeed: 'turn21-wp21x-actor-b' });
const RESIDENT_A = createActorId({ deterministicSeed: 'turn21-wp21x-resident-a' });
const PASS_A = createPassportId({ deterministicSeed: 'turn21-wp21x-pass-a' });
const PASS_B = createPassportId({ deterministicSeed: 'turn21-wp21x-pass-b' });
const PASS_MISSING = createPassportId({ deterministicSeed: 'turn21-wp21x-pass-missing' });

const ALLOWED_PASSPORT_ENTRY_KEYS = new Set([
  'professionId',
  'rank',
  'experience',
  'masteryFlags',
]);

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createReceiptFixtureProgress(worldId = WORLD_A) {
  const sourceReceipts = new Map();
  const rewardReceipts = new Map();
  let seq = 0;

  const progress = createProfessionProgress({
    worldId,
    readSourceReceipt: (req) => sourceReceipts.get(req.commandId) ?? null,
    readRewardReceipt: (req) => rewardReceipts.get(req.receiptId) ?? null,
  });

  function grantCompletion({
    actorId = ACTOR_A,
    passportId = PASS_A,
    operation = 'cook_dish',
    domain = 'cooking',
    stationId = 'station_hearth_1',
    quantity = 1,
    subjectKind = 'player',
  } = {}) {
    seq += 1;
    const commandId = `cmd_wp21x_${seq}`;
    const sourceId = `evt_wp21x_${seq}`;
    const stationRevision = seq;
    sourceReceipts.set(commandId, {
      ok: true,
      committed: true,
      staged: false,
      worldId,
      actorId,
      commandId,
      sourceId,
      eventId: sourceId,
      operation,
      domain,
      stationId,
      stationRevision,
      produced: [{ itemId: operation === 'catch_fish' ? 'river_fish' : 'crusty_bread', quantity }],
      totalProducedQuantity: quantity,
    });
    const res = progress.recordCompletion({
      worldId,
      actorId,
      commandId,
      operation,
      domain,
      stationId,
      stationRevision,
      sourceId,
      subjectKind,
      ...(subjectKind === 'player' && passportId ? { passportId } : {}),
    });
    assert.equal(res.ok, true, `Expected completion ${operation} to succeed: ${JSON.stringify(res)}`);
    return res;
  }

  function grantSkillReward({
    actorId = ACTOR_A,
    passportId = PASS_A,
    professionKey = 'tailoring',
    skillId = 'skill_tailor_hem',
    masteryFlags = ['hem_stitch'],
    recipeIds = [],
  } = {}) {
    seq += 1;
    const receiptId = `rcpt_wp21x_${seq}`;
    const claimKey = `claim_wp21x_${seq}`;
    const transactionId = `tx_wp21x_${seq}`;
    rewardReceipts.set(receiptId, {
      committed: true,
      staged: false,
      worldId,
      recipientPassportId: passportId,
      category: 'skill_art',
      receiptId,
      claimKey,
      transactionId,
      rewardDefinitionId: `rew_${skillId}`,
      skillArt: {
        skillId,
        professionKey,
        masteryFlags,
        recipeIds,
      },
    });
    const res = progress.recordReward({
      worldId,
      actorId,
      passportId,
      receiptId,
      claimKey,
      transactionId,
      subjectKind: 'player',
    });
    assert.equal(res.ok, true, `Expected reward ${professionKey} to succeed: ${JSON.stringify(res)}`);
    return res;
  }

  return { progress, grantCompletion, grantSkillReward };
}

function makeSafeActive(overrides = {}) {
  return {
    enabled: true,
    worldId: WORLD_A,
    profileId: PROFILE_A,
    actorId: ACTOR_A,
    passportId: PASS_A,
    sessionEpoch: 1,
    controller: 'human',
    isActiveActor: true,
    subjectKind: 'player',
    authority: 'solo',
    inRoom: false,
    readOnly: false,
    inWorld: true,
    isAlive: true,
    location: { safe: true, zoneId: 'town_square', labelZh: '河湾广场' },
    inCombat: false,
    hasPendingProduction: false,
    combatClassId: 'fighter',
    subclassId: 'battle_master',
    actorDisplayName: '艾林',
    knownMaterials: ['river_fish', 'fresh_greens'],
    knownRecipeIds: ['recipe_fish_stew', 'recipe_hearth_bread'],
    knownRecipes: [
      {
        recipeId: 'recipe_fish_stew',
        labelZh: '河鱼炖锅',
        ingredientIds: ['river_fish', 'fresh_greens'],
        professionId: 'cooking',
      },
    ],
    ...overrides,
  };
}

function assertAllHtmlOpeningTagsHaveClosedQuotes(html, label = 'html') {
  const raw = String(html || '');
  const tagRe = /<[a-zA-Z][^>]*>/g;
  let m;
  while ((m = tagRe.exec(raw)) !== null) {
    const tagText = m[0];
    const quoteCount = (tagText.match(/"/g) || []).length;
    assert.equal(
      quoteCount % 2,
      0,
      `Odd/unclosed double quotes (${quoteCount}) in ${label}: ${tagText}`
    );
  }
}

/* ============================================================================
 * Minimal Headless DOM Shim for DiegeticHudController Tests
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

function kebabToCamel(str) {
  return String(str || '').replace(/-([a-z0-9])/gi, (_, c) => c.toUpperCase());
}

function decodeHtmlEntities(str) {
  return String(str ?? '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

class MiniClassList {
  constructor(owner) {
    this._owner = owner;
    this._set = new Set();
  }
  _syncFromString(str) {
    this._set.clear();
    for (const part of String(str || '').split(/\s+/)) {
      if (part) this._set.add(part);
    }
  }
  add(...names) {
    for (const n of names) if (n) this._set.add(String(n));
    this._owner._attrs.set('class', this.toString());
  }
  remove(...names) {
    for (const n of names) this._set.delete(String(n));
    this._owner._attrs.set('class', this.toString());
  }
  toggle(name, force) {
    const k = String(name);
    if (force === true) {
      this.add(k);
      return true;
    }
    if (force === false) {
      this.remove(k);
      return false;
    }
    if (this._set.has(k)) {
      this.remove(k);
      return false;
    }
    this.add(k);
    return true;
  }
  contains(name) {
    return this._set.has(String(name));
  }
  toString() {
    return [...this._set].join(' ');
  }
}

class MiniElement {
  constructor(tagName, ownerDocument) {
    this.nodeType = 1;
    this.tagName = String(tagName || 'div').toUpperCase();
    this.ownerDocument = ownerDocument;
    this.parentElement = null;
    this.parentNode = null;
    this.children = [];
    this.childNodes = [];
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
    if (k === 'class') this.classList._syncFromString(s);
    else if (k === 'value') this.value = s;
    else if (k === 'disabled') this.disabled = true;
    else if (k === 'checked') this.checked = true;
    else if (k === 'hidden') this.hidden = true;
    else if (k.startsWith('data-')) this.dataset[kebabToCamel(k.slice(5))] = s;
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
    this.childNodes.push(child);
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
  getBoundingClientRect() {
    return { left: 100, top: 60, right: 180, bottom: 96, width: 80, height: 36 };
  }
  get textContent() {
    if (this.children.length === 0) return this._textContent;
    return this._textContent + this.children.map((c) => c.textContent).join('');
  }
  set textContent(v) {
    this.children = [];
    this.childNodes = [];
    this._rawInnerHtml = '';
    this._textContent = String(v ?? '');
  }
  get innerHTML() {
    return this._rawInnerHtml;
  }
  set innerHTML(html) {
    const raw = String(html ?? '');
    this._rawInnerHtml = raw;
    this.children = [];
    this.childNodes = [];
    this._textContent = '';
    parseHtmlIntoElement(raw, this, this.ownerDocument);
  }
  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }
  removeEventListener(type, fn) {
    const arr = this._listeners.get(type);
    if (!arr) return;
    const idx = arr.indexOf(fn);
    if (idx >= 0) arr.splice(idx, 1);
  }
  async dispatchAsyncClick() {
    const event = {
      type: 'click',
      target: this,
      currentTarget: null,
      defaultPrevented: false,
      _stopped: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
      stopPropagation() {
        this._stopped = true;
      },
    };
    let cur = this;
    while (cur && !event._stopped) {
      event.currentTarget = cur;
      const list = cur._listeners.get('click');
      if (list) {
        for (const fn of [...list]) {
          await fn(event);
        }
      }
      cur = cur.parentElement;
    }
  }
  closest(selector) {
    let cur = this;
    while (cur) {
      if (matchesSimpleSelector(cur, selector)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }
  querySelector(selector) {
    const found = this.querySelectorAll(selector);
    return found.length > 0 ? found[0] : null;
  }
  querySelectorAll(selector) {
    const groups = String(selector)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const out = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (groups.some((g) => matchesCompoundSelector(child, g))) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }
}

function matchesSimpleSelector(el, sel) {
  if (!el || el.nodeType !== 1 || !sel) return false;
  return String(sel)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .some((p) => matchesCompoundSelector(el, p));
}

function matchesCompoundSelector(el, compound) {
  const segments = compound.trim().split(/\s+/);
  let cur = el;
  for (let i = segments.length - 1; i >= 0; i -= 1) {
    const seg = segments[i];
    if (i === segments.length - 1) {
      if (!matchesAtomicSelector(cur, seg)) return false;
    } else {
      let anc = cur.parentElement;
      let matched = null;
      while (anc) {
        if (matchesAtomicSelector(anc, seg)) {
          matched = anc;
          break;
        }
        anc = anc.parentElement;
      }
      if (!matched) return false;
      cur = matched;
    }
  }
  return true;
}

function matchesAtomicSelector(el, atomic) {
  if (!el || el.nodeType !== 1) return false;
  let rem = atomic;
  const attrRegex = /\[([a-zA-Z0-9_:-]+)(?:="([^"]*)")?\]/g;
  let m;
  while ((m = attrRegex.exec(atomic)) !== null) {
    const attrName = m[1].toLowerCase();
    const expectedVal = m[2];
    if (!el.hasAttribute(attrName)) return false;
    if (expectedVal !== undefined && el.getAttribute(attrName) !== expectedVal) return false;
  }
  rem = rem.replace(attrRegex, '');
  const idMatch = rem.match(/#([a-zA-Z0-9_-]+)/);
  if (idMatch && el.id !== idMatch[1]) return false;
  rem = rem.replace(/#[a-zA-Z0-9_-]+/g, '');
  for (const cls of [...rem.matchAll(/\.([a-zA-Z0-9_-]+)/g)].map((x) => x[1])) {
    if (!el.classList.contains(cls)) return false;
  }
  rem = rem.replace(/\.[a-zA-Z0-9_-]+/g, '').trim();
  if (rem && rem !== '*' && el.tagName !== rem.toUpperCase()) return false;
  return true;
}

function parseAttributesInto(attrText, el) {
  const attrRe = /([a-zA-Z0-9_:@-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = attrRe.exec(attrText)) !== null) {
    const name = m[1];
    if (name === '/') continue;
    const rawVal = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : '';
    el.setAttribute(name, decodeHtmlEntities(rawVal));
  }
}

function parseHtmlIntoElement(html, rootEl, doc) {
  const cleaned = String(html ?? '').replace(/<!--[\s\S]*?-->/g, '');
  const stack = [rootEl];
  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9:-]*)(\s[^<>]*?)?\s*(\/?)>/g;
  let lastIndex = 0;
  let match;
  while ((match = tagRe.exec(cleaned)) !== null) {
    const textChunk = cleaned.slice(lastIndex, match.index);
    if (textChunk) {
      const decoded = decodeHtmlEntities(textChunk);
      if (decoded.trim()) {
        const top = stack[stack.length - 1];
        top._textContent += (top._textContent ? ' ' : '') + decoded.trim();
      }
    }
    lastIndex = tagRe.lastIndex;
    const full = match[0];
    const tag = match[1].toLowerCase();
    const attrs = match[2] || '';
    const selfClose = match[3] === '/' || VOID_TAGS.has(tag);
    const isClosing = full.startsWith('</');
    if (tag === 'svg') {
      if (!isClosing && !selfClose) {
        const closeSvgIdx = cleaned.indexOf('</svg>', tagRe.lastIndex);
        if (closeSvgIdx >= 0) {
          const svgEl = new MiniElement('svg', doc);
          parseAttributesInto(attrs, svgEl);
          stack[stack.length - 1].appendChild(svgEl);
          tagRe.lastIndex = closeSvgIdx + 6;
          lastIndex = tagRe.lastIndex;
          continue;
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
    } else {
      const el = new MiniElement(tag, doc);
      parseAttributesInto(attrs, el);
      stack[stack.length - 1].appendChild(el);
      if (!selfClose) stack.push(el);
    }
  }
  const tail = cleaned.slice(lastIndex);
  if (tail && tail.trim()) {
    const top = stack[stack.length - 1];
    top._textContent += (top._textContent ? ' ' : '') + decodeHtmlEntities(tail.trim());
  }
}

function installHeadlessBrowserEnv(width = 1440, height = 900) {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevLocalStorage = globalThis.localStorage;
  const storageMap = new Map();
  const localStorageMock = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v)),
    removeItem: (k) => storageMap.delete(k),
    clear: () => storageMap.clear(),
  };
  const doc = {
    head: null,
    body: null,
    _listeners: new Map(),
    createElement(tag) {
      if (String(tag).toLowerCase() === 'canvas') {
        const c = new MiniElement('canvas', doc);
        c.width = 256;
        c.height = 256;
        c.getContext = () => ({
          clearRect() {},
          fillRect() {},
          beginPath() {},
          arc() {},
          fill() {},
          stroke() {},
          moveTo() {},
          lineTo() {},
          closePath() {},
          save() {},
          restore() {},
          translate() {},
          scale() {},
          rotate() {},
          fillText() {},
          createLinearGradient: () => ({ addColorStop() {} }),
          createRadialGradient: () => ({ addColorStop() {} }),
          drawImage() {},
          putImageData() {},
          getImageData: () => ({ data: new Uint8ClampedArray(16) }),
        });
        c.toDataURL = () => 'data:image/png;base64,AA==';
        return c;
      }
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
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = this._listeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
  };
  doc.head = new MiniElement('head', doc);
  doc.body = new MiniElement('body', doc);

  const winListeners = new Map();
  const win = {
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: 1,
    document: doc,
    localStorage: localStorageMock,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = winListeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
  };
  globalThis.window = win;
  globalThis.document = doc;
  globalThis.localStorage = localStorageMock;
  return {
    window: win,
    document: doc,
    restore() {
      if (prevWindow === undefined) delete globalThis.window;
      else globalThis.window = prevWindow;
      if (prevDocument === undefined) delete globalThis.document;
      else globalThis.document = prevDocument;
      if (prevLocalStorage === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLocalStorage;
    },
  };
}

/* ============================================================================
 * 1. Export Budget, Boundaries, Config Validation & Hygiene
 * ========================================================================== */

test('WP-21X.1 export budget, zero W-slice imports, config validation, and copy hygiene', () => {
  assert.deepEqual(Object.keys(rosterModule).sort(), ['createProfessionRoster']);
  assert.deepEqual(Object.keys(panelModule).sort(), [
    'FRIEND_ROOM_CARRY_POLICIES',
    'RosterAndWorldModePanel',
    'WORLD_MODE_OVERVIEW_CARDS',
    'extractRosterPanelViewModel',
    'renderRosterAndWorldModePanelHtml',
  ]);

  const rosterSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/app/ProfessionRoster.js'), 'utf8');
  const importLines = rosterSrc
    .split(/\r?\n/)
    .filter((line) => /^\s*import\b/.test(line) || /\bimport\s*\(/.test(line))
    .join('\n');
  assert.equal(/GrowthSlice|SeedSession|SessionServices/.test(importLines), false);
  assert.equal(/['"]three['"]/.test(importLines), false);

  for (const rel of [
    'src/app/ProfessionRoster.js',
    'src/ui/panels/RosterAndWorldModePanel.js',
    'src/ui/DiegeticHudController.js',
    'tests/turn21-profession-roster.test.js',
  ]) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(content.includes(' \u00b7 '), false, `Spaced middle dot in ${rel}`);
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed for ${rel}: ${JSON.stringify(hygiene.errors)}`);
    const ipIssues = scanSourceForCopyAndIp(content, rel);
    assert.equal(ipIssues.length, 0, `Copy/IP issues in ${rel}: ${JSON.stringify(ipIssues)}`);
  }

  const { progress } = createReceiptFixtureProgress();
  const base = { readActive: () => null, progress };

  assert.throws(() => createProfessionRoster(null), TypeError);
  assert.throws(() => createProfessionRoster(Promise.resolve(base)), TypeError);
  assert.throws(() => createProfessionRoster({ ...base, extraKey: 1 }), TypeError);
  assert.throws(() => createProfessionRoster({ ...base, readActive: async () => null }), TypeError);
  assert.throws(() => createProfessionRoster({ ...base, onChange: async () => {} }), TypeError);
  assert.throws(() => createProfessionRoster({ ...base, progress: {} }), TypeError);
  assert.throws(() => createProfessionRoster({ ...base, store: {} }), TypeError);
  assert.throws(() => createProfessionRoster({ ...base, worldId: PASS_A }), TypeError);
  assert.throws(() => createProfessionRoster({ ...base, enabled: 'yes' }), TypeError);
  assert.throws(() => createProfessionRoster({ ...base, autoSync: 1 }), TypeError);
  assert.throws(() => createProfessionRoster({ ...base, maxConflictRetries: -1 }), RangeError);
  assert.throws(() => createProfessionRoster({ ...base, maxConflictRetries: 99 }), RangeError);

  let getterInvoked = false;
  const withGetter = { ...base };
  Object.defineProperty(withGetter, 'worldId', {
    enumerable: true,
    get() {
      getterInvoked = true;
      return WORLD_A;
    },
  });
  assert.throws(() => createProfessionRoster(withGetter), TypeError);
  assert.equal(getterInvoked, false);
});

/* ============================================================================
 * 2. Reference Exemplar, Switching, Qualification, Hints & Privacy
 * ========================================================================== */

test('WP-21X.2 fighter activates cooking then switches to fishing, preserving subclassId and recipes', async () => {
  const store = new ProfileRosterStore({ allowMemoryFallback: true });
  await store.createProfile({ profileId: PROFILE_A, displayName: '战士档案' });
  const passRes = await store.createCharacterPassport(PROFILE_A, {
    passportId: PASS_A,
    name: '艾林',
    raceId: 'human',
    classId: 'fighter',
    subclassId: 'battle_master',
    recipeIds: ['recipe_fish_stew', 'recipe_hearth_bread'],
  });
  assert.equal(passRes.ok, true);

  // Guard hiddenFortune with a throwing getter on the active passport view.
  const passportWithTrap = {
    ...passRes.passport,
  };
  let fortuneAccessed = false;
  Object.defineProperty(passportWithTrap, 'hiddenFortune', {
    enumerable: true,
    get() {
      fortuneAccessed = true;
      throw new Error('hiddenFortune must never be accessed');
    },
  });

  const { progress, grantCompletion, grantSkillReward } = createReceiptFixtureProgress();
  grantCompletion({ operation: 'cook_dish', domain: 'cooking', quantity: 2 });
  grantCompletion({ operation: 'catch_fish', domain: 'farming', quantity: 1 });

  let active = makeSafeActive({ passport: passportWithTrap });
  const events = [];
  const roster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => active,
    progress,
    store,
    onChange: (ev) => events.push(ev),
  });

  const initial = roster.list();
  assert.equal(initial.ok, true);
  assert.equal(initial.canSelect, true);
  assert.equal(initial.activeProfessionId, null);
  assert.equal(initial.hints.length, 0);
  assert.equal(initial.pendingSync.hasPending, true);
  assert.equal(fortuneAccessed, false);
  assert.equal(initial.subclassId, 'battle_master');
  assert.deepEqual(initial.recipeIds, ['recipe_fish_stew', 'recipe_hearth_bread']);

  // Activate cooking.
  const selCook = roster.select({ professionId: 'cooking', expectedRevision: initial.revision });
  assert.equal(selCook.ok, true);
  assert.equal(selCook.changed, true);
  assert.equal(selCook.activeProfessionId, 'cooking');
  assert.equal(selCook.previousProfessionId, null);
  assert.ok(selCook.hints.some((h) => h.kind === 'recipe_match' && h.recipeId === 'recipe_fish_stew'));
  assert.ok(selCook.hints.some((h) => h.materialId === 'river_fish' && h.lineZh.includes('河鱼炖锅')));

  // Re-selecting cooking is a clean no-op.
  const selSame = roster.select({ professionId: 'cooking', expectedRevision: selCook.revision });
  assert.equal(selSame.ok, true);
  assert.equal(selSame.changed, false);

  // Unknown materials & unknown recipes are never leaked into hints.
  const withSecretRecipe = roster.list({
    knownRecipes: [
      {
        recipeId: 'recipe_secret_unlearned',
        labelZh: '秘传未学炖汤',
        ingredientIds: ['river_fish'],
        professionId: 'cooking',
      },
    ],
  });
  assert.equal(
    withSecretRecipe.hints.some((h) => h.recipeId === 'recipe_secret_unlearned'),
    false
  );
  assert.equal(roster.getMaterialHint('wheat_flour'), null);
  assert.ok(roster.getMaterialHint('river_fish'));

  // Switch to fishing.
  const selFish = roster.select({ professionId: 'fishing', expectedRevision: selCook.revision });
  assert.equal(selFish.ok, true);
  assert.equal(selFish.activeProfessionId, 'fishing');
  assert.equal(selFish.previousProfessionId, 'cooking');
  const fishHint = roster.getMaterialHint('river_fish');
  assert.ok(fishHint && fishHint.lineZh.includes('水畔鲜获'));
  assert.equal(
    selFish.hints.some((h) => h.recipeId === 'recipe_fish_stew'),
    false,
    'Old cooking recipe hint must be removed immediately upon switching to fishing'
  );

  // Verify cooking progress, subclassId, and recipes are preserved.
  const afterSwitch = roster.list();
  const cookRow = afterSwitch.entries.find((e) => e.professionId === 'cooking');
  assert.equal(cookRow.qualified, true);
  assert.equal(cookRow.experience, 30);
  assert.equal(afterSwitch.subclassId, 'battle_master');
  assert.deepEqual(afterSwitch.recipeIds, ['recipe_fish_stew', 'recipe_hearth_bread']);

  // Unqualified farming & unwired smithing are rejected.
  const rejFarm = roster.select({ professionId: 'farming', expectedRevision: afterSwitch.revision });
  assert.equal(rejFarm.ok, false);
  assert.equal(rejFarm.reason, 'profession_not_qualified');

  const rejSmith = roster.select({ professionId: 'smithing', expectedRevision: afterSwitch.revision });
  assert.equal(rejSmith.ok, false);
  assert.equal(rejSmith.reason, 'profession_not_activatable');

  // Tailoring unlocked via skill_art reward (0 XP) is activatable.
  grantSkillReward({ professionKey: 'tailoring', skillId: 'skill_tailor_hem', masteryFlags: ['hem_stitch'] });
  const revAfterReward = roster.list().revision;
  const selTailor = roster.select({ professionId: 'tailoring', expectedRevision: revAfterReward });
  assert.equal(selTailor.ok, true);
  assert.equal(selTailor.activeProfessionId, 'tailoring');
  const tailorRow = roster.list().entries.find((e) => e.professionId === 'tailoring');
  assert.equal(tailorRow.experience, 0);
  assert.equal(tailorRow.source, 'reward');

  // Clear to empty slot.
  const cleared = roster.select({ professionId: null, expectedRevision: selTailor.revision });
  assert.equal(cleared.ok, true);
  assert.equal(cleared.activeProfessionId, null);
  assert.equal(roster.getHudHints().hints.length, 0);

  // Active hints never access hiddenFortune.
  assert.equal(fortuneAccessed, false);
  assert.ok(events.length >= 4);
  assert.equal(professionCatalog.getProfession('cooking').labelZh, '庖厨');
});

/* ============================================================================
 * 3. Fail-Closed Switching Gates & Read-Only Guest
 * ========================================================================== */

test('WP-21X.3 fail-closed gates reject missing/invalid/unsafe/guest/npc/combat/pending states', async () => {
  const { progress, grantCompletion } = createReceiptFixtureProgress();
  grantCompletion({ operation: 'cook_dish', domain: 'cooking', quantity: 1 });
  grantCompletion({
    actorId: RESIDENT_A,
    passportId: null,
    operation: 'cook_dish',
    domain: 'cooking',
    quantity: 1,
    subjectKind: 'resident',
  });

  let storeWrites = 0;
  const spyStore = {
    async getCharacterPassport() {
      return { ok: false, code: 'PASSPORT_NOT_FOUND' };
    },
    async updateCharacterPassport() {
      storeWrites += 1;
      return { ok: true };
    },
  };

  let active = makeSafeActive();
  const roster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => active,
    progress,
    store: spyStore,
  });

  const cases = [
    ['missing passport', { passportId: null }, 'missing_passport'],
    ['invalid passport id', { passportId: ACTOR_A }, 'invalid_passport_id'],
    [
      'mismatched inline passport',
      {
        passportId: PASS_A,
        passport: {
          passportId: PASS_B,
          profileId: PROFILE_A,
          revision: 1,
          progression: { professionProgress: [] },
        },
      },
      'passport_mismatch',
    ],
    [
      'mismatched profile activePassportId',
      { passportId: PASS_A, profile: { profileId: PROFILE_A, activePassportId: PASS_B } },
      'passport_mismatch',
    ],
    [
      'archived passport',
      {
        passportId: PASS_A,
        passport: {
          passportId: PASS_A,
          profileId: PROFILE_A,
          revision: 1,
          archived: true,
          progression: { professionProgress: [] },
        },
      },
      'passport_archived',
    ],
    ['npc controlled', { controller: 'npc_ai' }, 'not_human_controlled'],
    ['missing controller', { controller: undefined }, 'not_human_controlled'],
    ['not active actor', { isActiveActor: false }, 'not_active_actor'],
    ['resident subject', { actorId: RESIDENT_A, subjectKind: 'resident' }, 'resident_cannot_select'],
    ['dead actor', { isAlive: false }, 'actor_not_alive'],
    ['guest authority', { authority: 'guest' }, 'read_only_guest'],
    ['guest readOnly flag', { readOnly: true }, 'read_only_guest'],
    ['missing authority', { authority: undefined }, 'missing_session_evidence'],
    ['host unnegotiated', { authority: 'host' }, 'multiplayer_unnegotiated'],
    ['inRoom unnegotiated', { inRoom: true }, 'multiplayer_unnegotiated'],
    ['invalid authority', { authority: 'admin' }, 'invalid_authority'],
    ['missing location', { location: undefined, safeLocation: undefined }, 'missing_location_evidence'],
    ['unsafe location obj', { location: { safe: false } }, 'unsafe_location'],
    ['unsafe safeLocation bool', { safeLocation: false }, 'unsafe_location'],
    ['missing combat', { inCombat: undefined }, 'missing_combat_evidence'],
    ['in combat', { inCombat: true }, 'in_combat'],
    ['missing production', { hasPendingProduction: undefined }, 'missing_production_evidence'],
    ['pending production flag', { hasPendingProduction: true }, 'pending_production_active'],
    ['pending production count', { hasPendingProduction: undefined, pendingProductionCount: 2 }, 'pending_production_active'],
    ['departed', { departed: true }, 'not_in_world'],
    ['inWorld false', { inWorld: false }, 'not_in_world'],
    ['cross world', { worldId: WORLD_B }, 'world_mismatch'],
    ['disabled active flag', { enabled: false }, 'professions_disabled'],
  ];

  for (const [label, patch, expectedReason] of cases) {
    active = makeSafeActive(patch);
    const res = roster.select({ professionId: 'cooking' });
    assert.equal(res.ok, false, `Case "${label}" should fail`);
    assert.equal(res.reason, expectedReason, `Case "${label}" got ${res.reason}`);
    assert.equal(progress.read({ worldId: WORLD_A, actorId: ACTOR_A }).activeProfessionId, null);
  }

  // Read-only guest: list succeeds as read-only with empty hints, sync refuses to write store.
  active = makeSafeActive({ authority: 'guest' });
  const guestList = roster.list();
  assert.equal(guestList.ok, true);
  assert.equal(guestList.readOnly, true);
  assert.equal(guestList.canSelect, false);
  assert.equal(guestList.canSync, false);
  assert.equal(guestList.restriction.reason, 'read_only_guest');
  assert.equal(guestList.hints.length, 0);
  const guestSync = await roster.sync();
  assert.equal(guestSync.ok, false);
  assert.equal(guestSync.reason, 'read_only_guest');

  // Resident cannot write passport.
  active = makeSafeActive({ actorId: RESIDENT_A, subjectKind: 'resident', passportId: PASS_A });
  const resSync = await roster.sync();
  assert.equal(resSync.ok, false);
  assert.equal(resSync.reason, 'resident_cannot_write_passport');

  // Stale expectedRevision rejected.
  active = makeSafeActive();
  const staleRes = roster.select({ professionId: 'cooking', expectedRevision: 99 });
  assert.equal(staleRes.ok, false);
  assert.equal(staleRes.reason, 'revision_conflict');
  assert.equal(staleRes.currentRevision, 1);

  // Disabled via setEnabled(false) rejects select & sync and drops hints.
  roster.select({ professionId: 'cooking', expectedRevision: 1 });
  assert.ok(roster.getHudHints().hints.length > 0);
  roster.setEnabled(false);
  assert.equal(roster.getHudHints().hints.length, 0);
  assert.equal(roster.select({ professionId: 'cooking' }).reason, 'professions_disabled');
  assert.equal((await roster.sync()).reason, 'professions_disabled');
  roster.setEnabled(true);

  // Null / throwing / async readActive fail closed without throwing.
  const nullRoster = createProfessionRoster({ readActive: () => null, progress });
  assert.equal(nullRoster.select({ professionId: 'cooking' }).reason, 'missing_active_context');
  assert.equal(nullRoster.getHudHints().hints.length, 0);

  const throwRoster = createProfessionRoster({
    readActive: () => {
      throw new Error('boom');
    },
    progress,
  });
  assert.equal(throwRoster.select({ professionId: 'cooking' }).reason, 'active_reader_failed');

  const thenableRoster = createProfessionRoster({
    readActive: () => ({ then() {} }),
    progress,
  });
  assert.equal(thenableRoster.select({ professionId: 'cooking' }).reason, 'async_reader_not_supported');

  assert.equal(storeWrites, 0, 'Rejected paths must never write to passport store');
});

/* ============================================================================
 * 4. Real ProfileRosterStore High-Water-Mark Merge & Field Preservation
 * ========================================================================== */

test('WP-21X.4 real ProfileRosterStore merge takes Math.max, dedups flags, preserves unknown entries and fields', async () => {
  const store = new ProfileRosterStore({ allowMemoryFallback: true });
  await store.createProfile({ profileId: PROFILE_A, displayName: '合并测试档' });
  const created = await store.createCharacterPassport(PROFILE_A, {
    passportId: PASS_A,
    name: '艾林',
    raceId: 'human',
    classId: 'fighter',
    subclassId: 'battle_master',
    recipeIds: ['recipe_keep_me'],
    professionProgress: [
      { professionId: 'cooking', rank: 5, experience: 850, masteryFlags: ['old_flag', 'old_flag'] },
      { professionId: 'legacy_glassblowing', rank: 3, experience: 120, masteryFlags: ['blown_vase'] },
    ],
    extensions: { customNote: 'keep-intact', counter: 42 },
  });
  assert.equal(created.ok, true);
  const initialFortune = structuredClone(created.passport.hiddenFortune);

  let updateCalls = 0;
  let lastOptions = null;
  const origUpdate = store.updateCharacterPassport.bind(store);
  store.updateCharacterPassport = async (pid, patch, opts) => {
    updateCalls += 1;
    lastOptions = opts;
    return origUpdate(pid, patch, opts);
  };

  const { progress, grantCompletion, grantSkillReward } = createReceiptFixtureProgress();
  // Lower cooking XP (15) than passport (850) -> MUST keep 850, NEVER 865!
  grantCompletion({ operation: 'cook_dish', domain: 'cooking', quantity: 1 });
  grantSkillReward({ professionKey: 'cooking', skillId: 'skill_hearth', masteryFlags: ['new_flag', 'old_flag'] });
  // New fishing entry (2 * 18 = 36).
  grantCompletion({ operation: 'catch_fish', domain: 'farming', quantity: 2 });

  const active = makeSafeActive();
  const roster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => active,
    progress,
    store,
  });

  const syncRes = await roster.sync();
  assert.equal(syncRes.ok, true);
  assert.equal(syncRes.changed, true);
  assert.equal(updateCalls, 1);
  assert.equal(lastOptions.expectedRevision, created.passport.revision);
  assert.equal(syncRes.pendingSync.hasPending, false);

  const stored = (await store.getCharacterPassport(PASS_A)).passport;
  assert.equal(stored.revision, created.passport.revision + 1);
  assert.deepEqual(stored.progression.professionProgress, [
    { professionId: 'cooking', rank: 5, experience: 850, masteryFlags: ['old_flag', 'new_flag', 'skill_hearth'] },
    { professionId: 'legacy_glassblowing', rank: 3, experience: 120, masteryFlags: ['blown_vase'] },
    { professionId: 'fishing', rank: 1, experience: 36 },
  ]);
  // Verify strict Passport.d.ts:107 entry keys (zero extra fields).
  for (const entry of stored.progression.professionProgress) {
    for (const k of Object.keys(entry)) {
      assert.ok(ALLOWED_PASSPORT_ENTRY_KEYS.has(k), `Unexpected passport entry key: ${k}`);
    }
  }
  // Verify untouched sibling and top-level passport fields.
  assert.equal(stored.progression.classId, 'fighter');
  assert.equal(stored.progression.subclassId, 'battle_master');
  assert.deepEqual(stored.progression.recipeIds, ['recipe_keep_me']);
  assert.deepEqual(stored.extensions, { customNote: 'keep-intact', counter: 42 });
  assert.deepEqual(stored.hiddenFortune, initialFortune);

  // Syncing again with no changes is skipped (0 extra writes).
  const secondSync = await roster.sync();
  assert.equal(secondSync.ok, true);
  assert.equal(secondSync.changed, false);
  assert.equal(secondSync.skipped, true);
  assert.equal(updateCalls, 1);

  // Switching active profession doesn't change professionProgress -> acknowledges without bumping passport revision!
  const sel = roster.select({ professionId: 'fishing' });
  assert.equal(sel.ok, true);
  assert.equal(roster.list().pendingSync.hasPending, true);
  const thirdSync = await roster.sync();
  assert.equal(thirdSync.ok, true);
  assert.equal(thirdSync.changed, false);
  assert.equal(thirdSync.acknowledged, true);
  assert.equal(updateCalls, 1);
  assert.equal(roster.list().pendingSync.hasPending, false);
  assert.equal((await store.getCharacterPassport(PASS_A)).passport.revision, stored.revision);
});

/* ============================================================================
 * 5. REVISION_CONFLICT Reread & Recompute (Same Absolute Target) & Exhaustion
 * ========================================================================== */

test('WP-21X.5 REVISION_CONFLICT rereads, recomputes same absolute target, and handles retry exhaustion', async () => {
  const store = new ProfileRosterStore({ allowMemoryFallback: true });
  await store.createProfile({ profileId: PROFILE_A, displayName: '冲突测试档' });
  await store.createCharacterPassport(PROFILE_A, {
    passportId: PASS_A,
    name: '艾林',
    professionProgress: [{ professionId: 'cooking', rank: 1, experience: 10 }],
  });

  const { progress, grantCompletion } = createReceiptFixtureProgress();
  // Revision 1: cooking 15 XP.
  grantCompletion({ operation: 'cook_dish', domain: 'cooking', quantity: 1 });

  const origUpdate = store.updateCharacterPassport.bind(store);
  let interceptedFirst = false;
  let attempts = 0;
  store.updateCharacterPassport = async (pid, patch, opts) => {
    attempts += 1;
    if (!interceptedFirst) {
      interceptedFirst = true;
      // Simulate concurrent external writer bumping passport revision and adding a higher cooking XP + title.
      await origUpdate(pid, {
        possessions: { titleIds: ['title_concurrent_chef'] },
        progression: {
          professionProgress: [
            { professionId: 'cooking', rank: 6, experience: 1300 },
            { professionId: 'masonry_farming', rank: 2, experience: 40 },
          ],
        },
      });
      // Also advance local world progress to revision 2 (fishing 18 XP) mid-flight!
      // Retry MUST still recompute against the captured revision 1 target (not silently swallow rev 2)!
      grantCompletion({ operation: 'catch_fish', domain: 'farming', quantity: 1 });
    }
    return origUpdate(pid, patch, opts);
  };

  const active = makeSafeActive();
  const roster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => active,
    progress,
    store,
  });

  const res = await roster.sync();
  assert.equal(res.ok, true);
  assert.equal(attempts, 1 + 0); // First attempt conflicts, retry sees changed===false (1300 > 15) -> acks!
  assert.equal(res.changed, false);
  assert.equal(res.revision, 1);

  const stored = (await store.getCharacterPassport(PASS_A)).passport;
  assert.ok(stored.possessions.titleIds.includes('title_concurrent_chef'));
  assert.deepEqual(stored.progression.professionProgress, [
    { professionId: 'cooking', rank: 6, experience: 1300 },
    { professionId: 'masonry_farming', rank: 2, experience: 40 },
  ]);
  // Revision 2 (fishing) was NOT swallowed by rev 1's conflict retry -> remains pending!
  assert.equal(progress.read({ worldId: WORLD_A, actorId: ACTOR_A }).syncedRevision, 1);
  assert.equal(roster.list().pendingSync.hasPending, true);

  // Conflict where retry genuinely writes on attempt 2 with the bumped expectedRevision (preserving concurrent title).
  let writeAttemptsRev2 = 0;
  const expectedRevsSeen = [];
  let conflictOnce = true;
  store.updateCharacterPassport = async (pid, patch, opts) => {
    writeAttemptsRev2 += 1;
    expectedRevsSeen.push(opts?.expectedRevision);
    if (conflictOnce) {
      conflictOnce = false;
      await origUpdate(pid, {
        possessions: { titleIds: ['title_concurrent_chef', 'title_angler_friend'] },
      });
    }
    return origUpdate(pid, patch, opts);
  };
  const revBefore2 = (await store.getCharacterPassport(PASS_A)).passport.revision;
  const res2 = await roster.sync();
  assert.equal(res2.ok, true);
  assert.equal(res2.changed, true);
  assert.equal(writeAttemptsRev2, 2);
  assert.deepEqual(expectedRevsSeen, [revBefore2, revBefore2 + 1]);
  const stored2 = (await store.getCharacterPassport(PASS_A)).passport;
  assert.deepEqual(stored2.possessions.titleIds, ['title_concurrent_chef', 'title_angler_friend']);
  assert.ok(stored2.progression.professionProgress.some((e) => e.professionId === 'fishing' && e.experience === 18));

  // Now exhaust conflict retries on rev 3 with a store that always returns REVISION_CONFLICT.
  grantCompletion({ operation: 'catch_fish', domain: 'farming', quantity: 1 });
  const conflictStore = {
    async getCharacterPassport(pid) {
      return store.getCharacterPassport(pid);
    },
    async updateCharacterPassport() {
      return { ok: false, code: 'REVISION_CONFLICT', currentRevision: 99 };
    },
  };
  const exhaustRoster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => active,
    progress,
    store: conflictStore,
    maxConflictRetries: 2,
  });
  const failRes = await exhaustRoster.sync();
  assert.equal(failRes.ok, false);
  assert.equal(failRes.reason, 'revision_conflict_exhausted');
  assert.equal(failRes.pending, true);
  assert.equal(failRes.attempts, 3);
  assert.equal(exhaustRoster.hasPending(), true);
  assert.equal(exhaustRoster.list().pendingSync.lastError, 'revision_conflict_exhausted');
});

/* ============================================================================
 * 6. Serial Queue, 4-Tuple Late-Callback Isolation & Store Failure Safety
 * ========================================================================== */

test('WP-21X.6 serial queue prevents overlap and 4-tuple guard ignores late callbacks after switch/leave/dispose', async () => {
  const store = new ProfileRosterStore({ allowMemoryFallback: true });
  await store.createProfile({ profileId: PROFILE_A, displayName: '串行与迟到测试' });
  await store.createCharacterPassport(PROFILE_A, { passportId: PASS_A, name: '角色甲' });
  await store.createCharacterPassport(PROFILE_A, { passportId: PASS_B, name: '角色乙' });

  const { progress, grantCompletion } = createReceiptFixtureProgress();
  grantCompletion({ actorId: ACTOR_A, passportId: PASS_A, operation: 'cook_dish', domain: 'cooking', quantity: 1 });
  grantCompletion({ actorId: ACTOR_B, passportId: PASS_B, operation: 'catch_fish', domain: 'farming', quantity: 1 });

  // Part A: Serial execution of overlapping sync() calls for same character.
  let concurrent = 0;
  let maxConcurrent = 0;
  let gateA1 = deferred();
  let gateA1Started = deferred();
  let releaseAll = false;
  const origGet = store.getCharacterPassport.bind(store);
  const origUpdate = store.updateCharacterPassport.bind(store);

  const gatedStore = {
    async getCharacterPassport(pid) {
      return origGet(pid);
    },
    async updateCharacterPassport(pid, patch, opts) {
      concurrent += 1;
      maxConcurrent = Math.max(maxConcurrent, concurrent);
      try {
        if (!releaseAll) {
          gateA1Started.resolve();
          await gateA1.promise;
        }
        return await origUpdate(pid, patch, opts);
      } finally {
        concurrent -= 1;
      }
    },
  };

  let active = makeSafeActive({ actorId: ACTOR_A, passportId: PASS_A, sessionEpoch: 1 });
  const events = [];
  const roster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => active,
    progress,
    store: gatedStore,
    onChange: (ev) => events.push(ev),
  });

  const p1 = roster.sync();
  await gateA1Started.promise;
  // Queue second sync after adding more XP while p1 is in flight.
  grantCompletion({ actorId: ACTOR_A, passportId: PASS_A, operation: 'cook_dish', domain: 'cooking', quantity: 2 });
  const p2 = roster.sync();
  releaseAll = true;
  gateA1.resolve();
  const [r1, r2] = await Promise.all([p1, p2]);
  assert.equal(maxConcurrent, 1, 'Same-character syncs must run strictly serially');
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.equal((await origGet(PASS_A)).passport.progression.professionProgress[0].experience, 45);

  // Part B: Late writeback after switching from Character A to Character B.
  grantCompletion({ actorId: ACTOR_A, passportId: PASS_A, operation: 'cook_dish', domain: 'cooking', quantity: 1 });
  gateA1 = deferred();
  gateA1Started = deferred();
  releaseAll = false;
  events.length = 0;

  const lateWrite = roster.sync();
  await gateA1Started.promise;

  // Switch active character to Character B before A's write resolves!
  active = makeSafeActive({ actorId: ACTOR_B, passportId: PASS_B, sessionEpoch: 1 });
  const bRevBefore = progress.read({ worldId: WORLD_A, actorId: ACTOR_B }).syncedRevision;

  // Now resolve A's writeback late.
  gateA1.resolve();
  const lateRes = await lateWrite;
  assert.equal(lateRes.ok, false);
  assert.equal(lateRes.stale, true);
  assert.equal(lateRes.reason, 'stale_sync_callback');
  // Character B must be 100% untouched.
  assert.equal(progress.read({ worldId: WORLD_A, actorId: ACTOR_B }).syncedRevision, bRevBefore);
  assert.equal((await origGet(PASS_B)).passport.progression.professionProgress.length, 0);
  assert.equal(events.some((e) => e.kind === 'sync_committed'), false);
  // Character A's ack was ignored on the stale callback; returning to A and retrying acks idempotently without doubling XP!
  assert.equal(progress.read({ worldId: WORLD_A, actorId: ACTOR_A }).syncedRevision, 2);
  active = makeSafeActive({ actorId: ACTOR_A, passportId: PASS_A, sessionEpoch: 1 });
  releaseAll = true;
  const retryA = await roster.sync();
  assert.equal(retryA.ok, true);
  assert.equal(retryA.changed, false);
  assert.equal((await origGet(PASS_A)).passport.progression.professionProgress[0].experience, 60);

  // Part C: Abort before updateCharacterPassport when sessionEpoch bumps during getCharacterPassport.
  grantCompletion({ actorId: ACTOR_A, passportId: PASS_A, operation: 'cook_dish', domain: 'cooking', quantity: 1 });
  const getGate = deferred();
  const getStarted = deferred();
  let updateAfterStaleGet = 0;
  const staleGetStore = {
    async getCharacterPassport(pid) {
      getStarted.resolve();
      await getGate.promise;
      return origGet(pid);
    },
    async updateCharacterPassport(pid, patch, opts) {
      updateAfterStaleGet += 1;
      return origUpdate(pid, patch, opts);
    },
  };
  let epochActive = makeSafeActive({ actorId: ACTOR_A, passportId: PASS_A, sessionEpoch: 10 });
  const epochRoster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => epochActive,
    progress,
    store: staleGetStore,
  });
  const staleGetSync = epochRoster.sync();
  await getStarted.promise;
  epochActive = makeSafeActive({ actorId: ACTOR_A, passportId: PASS_A, sessionEpoch: 11 });
  getGate.resolve();
  const staleGetRes = await staleGetSync;
  assert.equal(staleGetRes.stale, true);
  assert.equal(updateAfterStaleGet, 0);

  // Part D: leave() & worldId switch & store redirect/throw safety.
  let multiWorldActive = makeSafeActive({ worldId: WORLD_A, actorId: ACTOR_A, passportId: PASS_A });
  const redirectStore = {
    async getCharacterPassport() {
      return {
        ok: true,
        passport: {
          passportId: 'pass_default',
          profileId: PROFILE_A,
          revision: 1,
          progression: { professionProgress: [] },
        },
      };
    },
    async updateCharacterPassport() {
      throw new Error('must not write on mismatched passportId');
    },
  };
  const redirectRoster = createProfessionRoster({
    readActive: () => multiWorldActive,
    progress,
    store: redirectStore,
  });
  const redirRes = await redirectRoster.sync();
  assert.equal(redirRes.ok, false);
  assert.equal(redirRes.reason, 'passport_id_mismatch');

  const throwingStore = {
    async getCharacterPassport() {
      throw new Error('disk failure');
    },
    async updateCharacterPassport() {
      throw new Error('disk failure');
    },
  };
  const throwRoster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => multiWorldActive,
    progress,
    store: throwingStore,
  });
  const throwRes = await throwRoster.sync();
  assert.equal(throwRes.ok, false);
  assert.equal(throwRes.reason, 'store_read_failed');
  assert.equal(throwRes.pending, true);

  // leave() bumps sessionEpoch; dispose() is idempotent and does not dispose borrowed progress.
  const prevEpoch = roster.sessionEpoch;
  roster.leave();
  assert.ok(roster.sessionEpoch > prevEpoch);
  roster.dispose();
  roster.dispose();
  assert.equal(roster.disposed, true);
  assert.equal(progress.disposed, false);
  assert.equal(roster.list().reason, 'disposed');
  assert.equal(roster.select({ professionId: 'cooking' }).reason, 'disposed');
  assert.equal((await roster.sync()).reason, 'disposed');
});

/* ============================================================================
 * 7. Pending Target Capture, Validation & Two-Phase PrepareRestore
 * ========================================================================== */

test('WP-21X.7 capture, validateSnapshot, and two-phase prepareRestore apply/rollback', async () => {
  const store = new ProfileRosterStore({ allowMemoryFallback: true });
  await store.createProfile({ profileId: PROFILE_A, displayName: '持久化测试' });
  await store.createCharacterPassport(PROFILE_A, { passportId: PASS_A, name: '艾林' });

  const { progress, grantCompletion } = createReceiptFixtureProgress();
  grantCompletion({ operation: 'cook_dish', domain: 'cooking', quantity: 2 });

  const failingStore = {
    async getCharacterPassport() {
      return store.getCharacterPassport(PASS_A);
    },
    async updateCharacterPassport() {
      return { ok: false, code: 'STORAGE_WRITE_FAILED' };
    },
  };
  const active = makeSafeActive();
  const roster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => active,
    progress,
    store: failingStore,
  });

  const failed = await roster.sync();
  assert.equal(failed.ok, false);
  assert.equal(failed.pending, true);

  const snap = JSON.parse(JSON.stringify(roster.capture()));
  assert.equal(snap.version, 1);
  assert.equal(snap.worldId, WORLD_A);
  assert.equal(snap.pending.length, 1);
  assert.equal(snap.pending[0].passportId, PASS_A);
  assert.equal(snap.pending[0].lastError, 'store_write_failed');
  assert.equal(roster.validateSnapshot(snap, { requireSorted: true }).ok, true);

  // Reject cross-world, bad version, dangerous key, accessor, and unknown field.
  assert.equal(roster.validateSnapshot({ ...snap, worldId: WORLD_B }).reason, 'world_mismatch');
  assert.equal(roster.validateSnapshot({ ...snap, version: 2 }).ok, false);
  assert.equal(roster.validateSnapshot({ ...snap, extra: 1 }).ok, false);
  const badGetterSnap = { version: 1, worldId: WORLD_A };
  Object.defineProperty(badGetterSnap, 'pending', {
    enumerable: true,
    get() {
      throw new Error('getter must not run');
    },
  });
  assert.equal(roster.validateSnapshot(badGetterSnap).ok, false);

  // Restore onto a fresh roster backed by the healthy store, test rollback and apply, then retry sync.
  const freshRoster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => active,
    progress,
    store,
  });
  const prep1 = freshRoster.prepareRestore(snap);
  assert.equal(prep1.ok, true);
  assert.equal(prep1.apply().ok, true);
  assert.equal(freshRoster.getPending().length, 1);
  assert.equal(prep1.apply().ok, false);
  assert.equal(prep1.rollback().ok, true);
  assert.equal(freshRoster.getPending().length, 0);
  assert.equal(prep1.rollback().ok, true);

  const prep2 = freshRoster.prepareRestore(snap);
  assert.equal(prep2.apply().ok, true);
  const retryRes = await freshRoster.sync();
  assert.equal(retryRes.ok, true);
  assert.equal(retryRes.changed, true);
  assert.equal(freshRoster.getPending().length, 0);
  assert.equal((await store.getCharacterPassport(PASS_A)).passport.progression.professionProgress[0].experience, 30);
});

/* ============================================================================
 * 8. RosterAndWorldModePanel: Escaping, Strict Active Passport & Compatibility
 * ========================================================================== */

test('WP-21X.8 RosterAndWorldModePanel preserves legacy output, enforces strict passport, and escapes untrusted text', () => {
  // Legacy call without professionRoster renders zero profession section.
  const legacyHtml = renderRosterAndWorldModePanelHtml({
    passports: [
      {
        passportId: PASS_A,
        identity: { name: '艾林', raceId: 'human' },
        progression: { level: 3, classLevels: { fighter: 3 }, professionProgress: [{ professionId: 'cooking', rank: 2 }] },
      },
    ],
  });
  assert.equal(legacyHtml.includes('data-profession-roster-section'), false);
  assert.ok(legacyHtml.includes('庖厨 Lv.2'));

  // Strict active passport mismatch must NOT fall back to first passport.
  const vmMismatch = extractRosterPanelViewModel({
    activePassportId: PASS_MISSING,
    strictActivePassport: true,
    passports: [
      { passportId: PASS_A, identity: { name: '甲' }, progression: { level: 1, classLevels: { fighter: 1 } } },
      { passportId: PASS_B, identity: { name: '乙' }, progression: { level: 1, classLevels: { wizard: 1 } } },
    ],
  });
  assert.equal(vmMismatch.activePassportId, PASS_MISSING);
  const mismatchHtml = renderRosterAndWorldModePanelHtml({
    activePassportId: PASS_MISSING,
    strictActivePassport: true,
    passports: vmMismatch.passports,
    professionRosterView: {
      ok: true,
      enabled: true,
      passportId: null,
      activeProfessionId: null,
      revision: 0,
      readOnly: false,
      canSelect: false,
      canClear: false,
      canSync: false,
      restriction: { reason: 'missing_passport', labelZh: '未绑定有效护照' },
      pendingSync: { hasPending: false },
      entries: [],
    },
  });
  assert.equal(mismatchHtml.includes('data-passport-card="' + PASS_A + '"') && mismatchHtml.includes('出战'), false);
  assert.ok(mismatchHtml.includes('data-profession-restriction="missing_passport"'));

  // XSS escaping & balanced quotes & valid glyphs.
  const xss = '<img src=x onerror=alert(1)>"\'';
  const { progress, grantCompletion } = createReceiptFixtureProgress();
  grantCompletion({ operation: 'cook_dish', domain: 'cooking', quantity: 1 });
  const roster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () =>
      makeSafeActive({
        actorDisplayName: xss,
        passport: {
          passportId: PASS_A,
          profileId: PROFILE_A,
          revision: 1,
          progression: {
            professionProgress: [{ professionId: xss, rank: 1, experience: 5, masteryFlags: [xss] }],
          },
        },
      }),
    progress,
  });
  const panel = new RosterAndWorldModePanel({
    professionRoster: roster,
    professionFeedback: { ok: false, reason: 'in_combat', labelZh: `拒绝:${xss}` },
  });
  const html = panel.renderHtml({
    activePassportId: PASS_A,
    passports: [
      {
        passportId: PASS_A,
        identity: { name: xss, raceId: 'human' },
        progression: { level: 2, classLevels: { fighter: 2 }, professionProgress: [] },
      },
    ],
  });
  assertAllHtmlOpeningTagsHaveClosedQuotes(html, 'roster_xss');
  assert.equal(html.includes('<img'), false);
  assert.equal(html.includes('onerror=alert(1)>'), false);
  assert.ok(html.includes('&lt;img'));
  assert.equal(html.includes('diagnostic'), false);
  assert.equal(html.includes('MISSING'), false);
  assert.ok(html.includes('data-profession-source="production"'));
  assert.ok(html.includes('工序回执'));
  assert.ok(html.includes('data-profession-sync-status="pending"'));
  assert.ok(html.includes('data-profession-feedback="in_combat"'));

  // Disabled state renders cleanly with zero switch buttons.
  roster.setEnabled(false);
  const disabledHtml = panel.renderHtml();
  assertAllHtmlOpeningTagsHaveClosedQuotes(disabledHtml, 'roster_disabled');
  assert.ok(disabledHtml.includes('data-profession-disabled="true"'));
  assert.equal(disabledHtml.includes('data-w8-action="select-profession"'), false);

  // Read-only guest view disables all buttons.
  const guestRoster = createProfessionRoster({
    worldId: WORLD_A,
    readActive: () => makeSafeActive({ authority: 'guest' }),
    progress,
  });
  const guestHtml = renderRosterAndWorldModePanelHtml({ professionRoster: guestRoster });
  assertAllHtmlOpeningTagsHaveClosedQuotes(guestHtml, 'roster_guest');
  assert.ok(guestHtml.includes('data-profession-read-only="true"'));
  assert.ok(guestHtml.includes('只读访客'));
  assert.equal(guestHtml.includes('切换激活'), false);
});

/* ============================================================================
 * 9. Live DiegeticHudController: No Optimistic UI, HUD Hints, Tooltip & Cleanup
 * ========================================================================== */

test('WP-21X.9 DiegeticHudController never mutates UI on rejection and immediately updates/removes HUD hints', async () => {
  const env = installHeadlessBrowserEnv(1440, 900);
  try {
    const store = new ProfileRosterStore({ allowMemoryFallback: true });
    await store.createProfile({ profileId: PROFILE_A, displayName: 'HUD 测试档' });
    await store.createCharacterPassport(PROFILE_A, {
      passportId: PASS_A,
      name: '艾林',
      classId: 'fighter',
      subclassId: 'battle_master',
    });
    await store.createCharacterPassport(PROFILE_A, {
      passportId: PASS_B,
      name: '薇拉',
      classId: 'wizard',
    });
    await store.setActiveCharacterPassport(PROFILE_A, PASS_A);

    const { progress, grantCompletion } = createReceiptFixtureProgress();
    grantCompletion({ operation: 'cook_dish', domain: 'cooking', quantity: 1 });
    grantCompletion({ operation: 'catch_fish', domain: 'farming', quantity: 1 });

    let active = makeSafeActive();
    const roster = createProfessionRoster({
      worldId: WORLD_A,
      readActive: () => active,
      progress,
      store,
    });

    const viewData = await hydrateWave8ViewDataFromStore(store, PROFILE_A, {
      professionRoster: roster,
    });
    const hud = new DiegeticHudController({
      initialHudMode: 'exploration',
      wave8ViewData: viewData,
    });

    // Initially no active profession -> hint bar hidden & empty, no partyStatusStrip badge.
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), true);
    assert.equal(hud.els.professionHintBar.innerHTML, '');
    assert.equal(hud.els.partyStatusStrip.innerHTML.includes('data-profession-badge'), false);

    // Open roster modal and click cooking.
    hud.openWave8RosterAndCodexModal('roster');
    assertAllHtmlOpeningTagsHaveClosedQuotes(hud.els.wave8RosterCodexModal.innerHTML, 'hud_roster_open');
    const cookBtn = hud.els.wave8RosterCodexModal.querySelector(
      '[data-w8-action="select-profession"][data-profession-id="cooking"]'
    );
    assert.ok(cookBtn);
    await cookBtn.dispatchAsyncClick();

    // Cooking active in modal, HUD hint bar, party status strip, and item tooltip.
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), false);
    assert.equal(hud.els.professionHintBar.getAttribute('data-active-profession'), 'cooking');
    assert.ok(hud.els.professionHintBar.innerHTML.includes('河鱼炖锅'));
    assert.ok(hud.els.partyStatusStrip.innerHTML.includes('data-profession-badge="cooking"'));
    hud.showItemTooltip({ id: 'river_fish', name: '河鱼' });
    assert.ok(hud.els.richTooltip.innerHTML.includes('data-profession-tooltip-hint="river_fish"'));

    // Enter combat behind the scenes while the modal is still open (fishing button is currently rendered enabled!).
    const fishBtnBeforeCombat = hud.els.wave8RosterCodexModal.querySelector(
      '[data-w8-action="select-profession"][data-profession-id="fishing"]'
    );
    assert.ok(fishBtnBeforeCombat);
    assert.equal(fishBtnBeforeCombat.disabled, false);
    active = makeSafeActive({ inCombat: true });
    await fishBtnBeforeCombat.dispatchAsyncClick();

    // Rejection MUST NOT change active profession or HUD hints!
    assert.equal(roster.list().activeProfessionId, 'cooking');
    assert.equal(hud.els.professionHintBar.getAttribute('data-active-profession'), 'cooking');
    assert.ok(hud.els.wave8RosterCodexModal.innerHTML.includes('data-profession-feedback="in_combat"'));
    const cookCard = hud.els.wave8RosterCodexModal.querySelector('[data-profession-card="cooking"]');
    assert.equal(cookCard.getAttribute('data-profession-active'), 'true');
    const fishCard = hud.els.wave8RosterCodexModal.querySelector('[data-profession-card="fishing"]');
    assert.equal(fishCard.getAttribute('data-profession-active'), 'false');

    // Leave combat & switch to fishing -> hints swap immediately.
    active = makeSafeActive({ inCombat: false });
    hud.renderWave8RosterAndCodexModal('roster');
    const fishBtn = hud.els.wave8RosterCodexModal.querySelector(
      '[data-w8-action="select-profession"][data-profession-id="fishing"]'
    );
    await fishBtn.dispatchAsyncClick();
    assert.equal(hud.els.professionHintBar.getAttribute('data-active-profession'), 'fishing');
    assert.ok(hud.els.professionHintBar.innerHTML.includes('水畔鲜获'));
    assert.equal(hud.els.professionHintBar.innerHTML.includes('河鱼炖锅'), false);

    // Click sync-profession button -> clears pending badge and writes real store.
    const syncBtn = hud.els.wave8RosterCodexModal.querySelector('[data-w8-action="sync-profession"]');
    assert.ok(syncBtn);
    await syncBtn.dispatchAsyncClick();
    assert.equal(roster.list().pendingSync.hasPending, false);
    assert.ok(hud.els.wave8RosterCodexModal.innerHTML.includes('data-profession-sync-status="synced"'));

    // Async callback rejection does NOT optimistically flip UI, and stale callback after switch-passport is ignored.
    const asyncGate = deferred();
    hud.setCallbacks({
      onSelectProfession: () => asyncGate.promise,
    });
    const cookBtnAsync = hud.els.wave8RosterCodexModal.querySelector(
      '[data-w8-action="select-profession"][data-profession-id="cooking"]'
    );
    const clickPromise = cookBtnAsync.dispatchAsyncClick();
    // Before resolution, fishing is still active (no optimistic flip).
    assert.equal(hud.els.professionHintBar.getAttribute('data-active-profession'), 'fishing');
    // Switch to PASS_B before asyncGate resolves!
    active = makeSafeActive({ actorId: ACTOR_B, passportId: PASS_B });
    const switchToB = hud.els.wave8RosterCodexModal.querySelector(
      `[data-w8-action="switch-passport"][data-passport-id="${PASS_B}"]`
    );
    await switchToB.dispatchAsyncClick();
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), true);
    asyncGate.resolve({ ok: false, reason: 'unsafe_location', reasonLabelZh: '旧回调不应显示' });
    await clickPromise;
    assert.equal(hud.els.wave8RosterCodexModal.innerHTML.includes('旧回调不应显示'), false);

    // Restore PASS_A and test immediate removal on toggle off, clear, leave, and HUD mode switch.
    hud.setCallbacks({ onSelectProfession: undefined });
    active = makeSafeActive({ actorId: ACTOR_A, passportId: PASS_A });
    hud.refreshProfessionHud();
    assert.equal(hud.els.professionHintBar.getAttribute('data-active-profession'), 'fishing');

    // Mode switch to combat hides hint bar; exploration restores it.
    hud.setHudMode('combat');
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), true);
    hud.setHudMode('exploration');
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), false);

    // Toggle feature off immediately removes HUD hints & badge & tooltip hint.
    roster.setEnabled(false);
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), true);
    assert.equal(hud.els.professionHintBar.innerHTML, '');
    assert.equal(hud.els.partyStatusStrip.innerHTML.includes('data-profession-badge'), false);
    hud.showItemTooltip({ id: 'river_fish', name: '河鱼' });
    assert.equal(hud.els.richTooltip.innerHTML.includes('data-profession-tooltip-hint'), false);

    // Re-enable, verify hint returns, then leave() removes it immediately.
    roster.setEnabled(true);
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), false);
    active = makeSafeActive({ departed: true });
    roster.leave();
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), true);
    assert.equal(hud.els.professionHintBar.innerHTML, '');

    // Re-enter, verify actor change via renderActionDeck clears hints when next actor has none.
    active = makeSafeActive({ actorId: ACTOR_A, passportId: PASS_A });
    hud.refreshProfessionHud();
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), false);
    active = makeSafeActive({ actorId: ACTOR_B, passportId: PASS_B });
    hud.renderActionDeck({ id: ACTOR_B, name: '薇拉', hp: 10, maxHp: 10 });
    assert.equal(hud.els.professionHintBar.classList.contains('is-hidden'), true);

    // destroy() unbinds HUD cleanly without disposing borrowed roster.
    active = makeSafeActive({ actorId: ACTOR_A, passportId: PASS_A });
    hud.refreshProfessionHud();
    hud.destroy();
    assert.equal(roster.disposed, false);
    assert.equal(hud.els.professionHintBar.innerHTML, '');
    assert.equal(roster.select({ professionId: 'cooking' }).ok, true);
    assert.equal(hud.els.professionHintBar.innerHTML, '');
  } finally {
    env.restore();
  }
});

/* ============================================================================
 * 10. WP-21X2: panels/index.js Exact Passport Match & Empty-State Safety
 * ========================================================================== */

test('WP-21X.10 panels/index.js never falls back to passports[0], guards empty states, and keeps zero new exports', async () => {
  assert.deepEqual(Object.keys(panelsIndexModule).sort(), [
    'CLAIM_BOX_REASON_LABELS_ZH',
    'CODEX_DISCOVERY_CATEGORIES_5',
    'DiscoveryCodexAndProvenancePanel',
    'ESTATE_CONSTRUCTION_TIERS_3',
    'EstateVisitAndTerritoryPanel',
    'FRIEND_ROOM_CARRY_POLICIES',
    'RosterAndWorldModePanel',
    'TERRITORY_PERMISSION_LEVELS_5',
    'WAVE8_MODAL_TABS',
    'WAVE8_PANELS_SOLID_BRONZE_CSS',
    'WORLD_MODE_OVERVIEW_CARDS',
    'assertZeroHiddenFortuneLeakage',
    'extractRosterPanelViewModel',
    'hydrateWave8ViewDataFromStore',
    'injectWave8PanelsStyles',
    'normalizeWave8ModalTabId',
    'renderCloseMedallionSvgHtml',
    'renderDiscoveryCodexAndProvenancePanelHtml',
    'renderEstateVisitAndTerritoryPanelHtml',
    'renderProvenanceInspectionCardHtml',
    'renderRosterAndWorldModePanelHtml',
    'renderWave8RosterCodexEstateModalHtml',
  ]);

  const panelsIndexSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/panels/index.js'), 'utf8');
  assert.equal(panelsIndexSrc.includes('passports[0]'), false, 'panels/index.js must not fall back to passports[0]');
  assert.equal(panelsIndexSrc.includes(' \u00b7 '), false);
  assert.equal(validateTextHygiene(panelsIndexSrc, 'src/ui/panels/index.js').ok, true);
  assert.equal(scanSourceForCopyAndIp(panelsIndexSrc, 'src/ui/panels/index.js').length, 0);

  const claimA = {
    claimEntryId: 'claim_x2_a',
    rewardDefinitionId: 'rew_x2_lantern',
    itemInstance: { nameZh: '甲的铜灯' },
    status: 'pending',
    reason: 'inventory_full',
  };
  const claimB = {
    claimEntryId: 'claim_x2_b',
    rewardDefinitionId: 'rew_x2_compass',
    itemInstance: { nameZh: '乙的罗盘' },
    status: 'pending',
    reason: 'inventory_full',
  };
  const passA = {
    passportId: PASS_A,
    identity: { name: '艾林', raceId: 'human' },
    progression: { level: 3, classLevels: { fighter: 3 } },
    possessions: {
      inventory: [{ instanceId: 'inst_x2_a', nameZh: '甲的行旅披风', binding: 'account_heirloom' }],
    },
    claimBox: [claimA],
  };
  const passB = {
    passportId: PASS_B,
    identity: { name: '薇拉', raceId: 'elf' },
    progression: { level: 5, classLevels: { wizard: 5 } },
    possessions: {
      inventory: [{ instanceId: 'inst_x2_b', nameZh: '乙的银叶怀表', binding: 'account_heirloom' }],
    },
    claimBox: [claimB],
  };

  // 1. Mismatched activePassportId from profile must NOT fall back to passports[0], and clears stale fields.
  const mismatchProfileStore = {
    getProfile: async () => ({
      ok: true,
      profile: { profileId: PROFILE_A, displayName: '校验档', activePassportId: PASS_MISSING },
    }),
    listCharacterPassports: async () => [passA, passB],
  };
  const mismatchVd = await hydrateWave8ViewDataFromStore(mismatchProfileStore, PROFILE_A, {
    activePassport: passA,
    passport: passA,
    claimBox: [claimA],
  });
  assert.equal(mismatchVd.activePassportId, PASS_MISSING);
  assert.equal(mismatchVd.activePassport, null);
  assert.equal(mismatchVd.passport, null);
  assert.deepEqual(mismatchVd.claimBox, []);
  assert.equal(mismatchVd.strictActivePassport, true);
  for (const tabId of ['roster', 'codex', 'estate']) {
    const html = renderWave8RosterCodexEstateModalHtml(tabId, mismatchVd);
    assertAllHtmlOpeningTagsHaveClosedQuotes(html, `x2_mismatch_${tabId}`);
    assert.equal(html.includes('甲的行旅披风'), false, `${tabId} must not leak first passport inventory`);
    assert.equal(html.includes('甲的铜灯'), false, `${tabId} must not leak first passport claimBox`);
    assert.equal(html.includes('claim_x2_a'), false, `${tabId} must not leak first passport claim entry id`);
    assert.equal(html.includes('出战'), false, `${tabId} must not mark any passport active on mismatch`);
  }

  // 2. Explicit target.activePassportId mismatch when profile has no activePassportId.
  const nullProfileStore = {
    getProfile: async () => ({
      ok: true,
      profile: { profileId: PROFILE_A, activePassportId: null },
    }),
    listCharacterPassports: async () => [passA, passB],
  };
  const targetMismatchVd = await hydrateWave8ViewDataFromStore(nullProfileStore, PROFILE_A, {
    activePassportId: PASS_MISSING,
  });
  assert.equal(targetMismatchVd.activePassportId, PASS_MISSING);
  assert.equal(targetMismatchVd.activePassport, null);
  assert.equal(targetMismatchVd.passport, null);
  assert.deepEqual(targetMismatchVd.claimBox, []);

  // 3. Mismatched activePassportId returned by listCharacterPassports and unwrapped getProfile.
  const listMismatchStore = {
    listCharacterPassports: async () => ({
      ok: true,
      activePassportId: PASS_MISSING,
      passports: [passA, passB],
    }),
  };
  const listMismatchVd = await hydrateWave8ViewDataFromStore(listMismatchStore, PROFILE_A, {});
  assert.equal(listMismatchVd.activePassportId, PASS_MISSING);
  assert.equal(listMismatchVd.activePassport, null);
  assert.deepEqual(listMismatchVd.claimBox, []);

  const rawProfileMismatchStore = {
    getProfile: async () => ({ profileId: PROFILE_A, activePassportId: PASS_MISSING }),
    listCharacterPassports: async () => [passA, passB],
  };
  const rawMismatchVd = await hydrateWave8ViewDataFromStore(rawProfileMismatchStore, PROFILE_A, {});
  assert.equal(rawMismatchVd.activePassportId, PASS_MISSING);
  assert.equal(rawMismatchVd.activePassport, null);
  assert.deepEqual(rawMismatchVd.claimBox, []);

  // 4. Missing or whitespace activePassportId during hydration stays null and never falls back to passports[0].
  const emptyIdVd = await hydrateWave8ViewDataFromStore(nullProfileStore, PROFILE_A, {
    activePassportId: '   ',
  });
  assert.equal(emptyIdVd.activePassportId, null);
  assert.equal(emptyIdVd.activePassport, null);
  assert.equal(emptyIdVd.passport, null);
  assert.deepEqual(emptyIdVd.claimBox, []);
  assert.equal(emptyIdVd.strictActivePassport, true);
  const emptyIdRosterHtml = renderRosterAndWorldModePanelHtml(emptyIdVd);
  assert.equal(emptyIdRosterHtml.includes('甲的行旅披风'), false);
  assert.equal(emptyIdRosterHtml.includes('出战'), false);

  // 5. Exact match selects the requested passport safely even with nullish holes in passports array.
  const exactStore = {
    getProfile: async () => ({
      ok: true,
      profile: { profileId: PROFILE_A, activePassportId: PASS_B },
    }),
    listCharacterPassports: async () => [null, passA, passB],
  };
  const exactVd = await hydrateWave8ViewDataFromStore(exactStore, PROFILE_A, {});
  assert.equal(exactVd.activePassportId, PASS_B);
  assert.equal(exactVd.activePassport, passB);
  assert.equal(exactVd.passport, passB);
  assert.deepEqual(exactVd.claimBox, [claimB]);
  const exactRosterHtml = renderWave8RosterCodexEstateModalHtml('roster', {
    ...exactVd,
    passports: [passA, passB],
  });
  assertAllHtmlOpeningTagsHaveClosedQuotes(exactRosterHtml, 'x2_exact_roster');
  assert.ok(exactRosterHtml.includes('乙的银叶怀表'));
  assert.equal(exactRosterHtml.includes('甲的行旅披风'), false);
  assert.ok(exactRosterHtml.includes(`class="w8-roster-card is-active" data-passport-card="${PASS_B}"`));
  assert.equal(exactRosterHtml.includes(`class="w8-roster-card is-active" data-passport-card="${PASS_A}"`), false);
  assert.ok(exactRosterHtml.includes('出战'));
  const exactCodexHtml = renderWave8RosterCodexEstateModalHtml('codex', exactVd);
  assertAllHtmlOpeningTagsHaveClosedQuotes(exactCodexHtml, 'x2_exact_codex');
  assert.ok(exactCodexHtml.includes('乙的罗盘'));
  assert.ok(exactCodexHtml.includes('claim_x2_b'));
  assert.equal(exactCodexHtml.includes('甲的铜灯'), false);
  assert.equal(exactCodexHtml.includes('claim_x2_a'), false);

  // 6. Real ProfileRosterStore: switch refresh updates activePassport, and omitted active passport returns null.
  const realStore = new ProfileRosterStore({ allowMemoryFallback: true });
  await realStore.createProfile({ profileId: PROFILE_A, displayName: '实库档' });
  await realStore.createCharacterPassport(PROFILE_A, { passportId: PASS_A, name: '艾林', classId: 'fighter' });
  await realStore.createCharacterPassport(PROFILE_A, { passportId: PASS_B, name: '薇拉', classId: 'wizard' });
  await realStore.setActiveCharacterPassport(PROFILE_A, PASS_A);
  const hydrated = await hydrateWave8ViewDataFromStore(realStore, PROFILE_A, {});
  assert.equal(hydrated.activePassport?.passportId, PASS_A);
  await realStore.setActiveCharacterPassport(PROFILE_A, PASS_B);
  await hydrateWave8ViewDataFromStore(realStore, PROFILE_A, hydrated);
  assert.equal(hydrated.activePassport?.passportId, PASS_B);

  const missingActiveWrapper = {
    getProfile: (id) => realStore.getProfile(id),
    listCharacterPassports: async (id) => {
      const res = await realStore.listCharacterPassports(id);
      return { ...res, passports: res.passports.filter((p) => p.passportId !== PASS_B) };
    },
  };
  await hydrateWave8ViewDataFromStore(missingActiveWrapper, PROFILE_A, hydrated);
  assert.equal(hydrated.activePassportId, PASS_B);
  assert.equal(hydrated.activePassport, null);
  assert.equal(hydrated.passport, null);
  assert.deepEqual(hydrated.claimBox, []);

  // 7. Empty passports: [] clears stale passport/claimBox and renders safely across all tabs.
  const emptyListStore = {
    getProfile: async () => ({
      ok: true,
      profile: { profileId: PROFILE_A, activePassportId: PASS_A },
    }),
    listCharacterPassports: async () => [],
  };
  const emptyListVd = await hydrateWave8ViewDataFromStore(emptyListStore, PROFILE_A, {
    activePassport: passA,
    passport: passA,
    claimBox: [claimA],
  });
  assert.deepEqual(emptyListVd.passports, []);
  assert.equal(emptyListVd.activePassport, null);
  assert.equal(emptyListVd.passport, null);
  assert.deepEqual(emptyListVd.claimBox, []);
  for (const tabId of ['roster', 'codex', 'estate']) {
    const html = renderWave8RosterCodexEstateModalHtml(tabId, emptyListVd);
    assertAllHtmlOpeningTagsHaveClosedQuotes(html, `x2_empty_${tabId}`);
  }
  assert.ok(renderWave8RosterCodexEstateModalHtml('roster', emptyListVd).includes('名册尚空'));

  // 8. Direct modal render forwards strictActivePassport for explicit activePassportId while keeping legacy call intact.
  const directMismatchHtml = renderWave8RosterCodexEstateModalHtml('roster', {
    activePassportId: PASS_MISSING,
    passports: [passA, passB],
  });
  assert.equal(directMismatchHtml.includes('甲的行旅披风'), false);
  assert.equal(directMismatchHtml.includes('出战'), false);

  const directNullHtml = renderWave8RosterCodexEstateModalHtml('roster', {
    activePassportId: null,
    passports: [passA, passB],
  });
  assert.equal(directNullHtml.includes('甲的行旅披风'), false);
  assert.equal(directNullHtml.includes('出战'), false);

  const directStrictHtml = renderWave8RosterCodexEstateModalHtml('roster', {
    strictActivePassport: true,
    passports: [passA, passB],
  });
  assert.equal(directStrictHtml.includes('甲的行旅披风'), false);
  assert.equal(directStrictHtml.includes('出战'), false);

  const directLegacyHtml = renderWave8RosterCodexEstateModalHtml('roster', {
    passports: [passA, passB],
  });
  assertAllHtmlOpeningTagsHaveClosedQuotes(directLegacyHtml, 'x2_direct_legacy');
  assert.ok(directLegacyHtml.includes('出战'));
  assert.ok(directLegacyHtml.includes('甲的行旅披风'));

  for (const tabId of ['roster', 'codex', 'estate']) {
    assertAllHtmlOpeningTagsHaveClosedQuotes(
      renderWave8RosterCodexEstateModalHtml(tabId, null),
      `x2_null_view_${tabId}`
    );
    assertAllHtmlOpeningTagsHaveClosedQuotes(
      renderWave8RosterCodexEstateModalHtml(tabId, { activePassportId: PASS_MISSING, passports: [] }),
      `x2_empty_direct_${tabId}`
    );
  }
});
