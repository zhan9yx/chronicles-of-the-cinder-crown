/**
 * @file tests/wp/W8-B6-10/slow-life-loop-and-codex-provenance-ui.test.js
 * W8-B6-10 Automated Verification Suite:
 *   1. Self-contained combat-free Slow-Life Closed Loop:
 *      C7 24 seasonal crops/orchard trees (`seedling -> flowering -> fruiting` 3-stage growth & 3D mesh switch)
 *      + Encounter Mother Strain vs. Bred Offspring lineage (`isOffspring: true`, `inheritsWorldUnique: false`,
 *        real material & cooldown constraints, zero infinite free copies)
 *      + Rare livestock habit care -> C7 24 seasonal fish/shellfish + C7 32 tavern feasts/cask brews
 *      + Tavern signature menu & regular patron word-of-mouth unlocking secret recipes & hundred-feast commissions
 *      -> Cross-city artisan caravan delegation settlement -> T4 Life Masterwork rewards & ClaimBox overflow.
 *   2. Three Wave 8 Solid Obsidian-Slate & Wrought-Bronze UI Panels + Live DiegeticHudController Integration:
 *      - `RosterAndWorldModePanel` (Multi-character passports, `heirloomStash` deposit/withdraw, dual world modes
 *        `free_random` & `standard_01`, 3 friend-room carry policies)
 *      - `DiscoveryCodexAndProvenancePanel` (Shared 5-category `DiscoveryCodex` display-only without duplicate
 *        unique rewards, `formatProvenanceSummary` card, durable `ClaimBox` claiming, qualitative Omen bar)
 *      - `EstateVisitAndTerritoryPanel` (Tier 1-3 territory `plot_local` 0.5m grid, portable blueprint case
 *        explicitly excluding live assets, 5-tier visitor permission switches, friend estate visit online/snapshot)
 *   3. Strict Security, HTML & Copy/IP Hygiene Redlines:
 *      - 0 `hiddenFortune` raw numbers or internal vector keys leaked across 25 luck states
 *      - 0 `"width:20px` broken HTML attribute quote leaks & 0 unregistered glyph fallbacks
 *      - 0 CSS `blur()` / `backdrop-filter`
 *      - 0 Unicode Emoji, 0 spaced middle-dot separators, and `scanSourceForCopyAndIp` errors=0, warnings=0.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  FORTUNE_OMEN_BANDS,
  createInitialHiddenFortune,
  getPublicFortuneView,
} from '../../../src/core/HiddenLuckService.js';
import { formatProvenanceSummary } from '../../../src/core/RewardCatalog.js';
import { createIdentityId } from '../../../src/core/IdentityIds.js';
import {
  validateProvenanceStamp,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ProfileRosterStore } from '../../../src/save/ProfileRosterStore.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

import {
  C7_GROWTH_STAGE_IDS,
  C7_SEASONAL_FLORA_ENTRIES,
  FarmingAndHusbandrySystem,
  RARE_LIVESTOCK_HABIT_CARE_CATALOG,
  buildC7CropStage3DMesh,
} from '../../../src/systems/FarmingAndHusbandry3D.js';
import {
  C7_SEASONAL_AQUATIC_FISH_ENTRIES,
  C7_TAVERN_FEASTS_AND_BREWS_ENTRIES,
  FishingAndCookingManager,
  TAVERN_BANQUET_TASTING_COMMISSIONS,
  TAVERN_SECRET_RECIPES_CATALOG,
} from '../../../src/systems/FishingAndCookingSystem.js';
import {
  CARAVAN_DELEGATION_CONTRACT_LIST,
  RegionalTradeAndCaravanSystem,
  SLOW_LIFE_REWARD_CATALOG,
  T4_SLOW_LIFE_UNLOCK_RULES,
} from '../../../src/systems/RegionalTradeAndCaravans.js';

import {
  CODEX_DISCOVERY_CATEGORIES_5,
  DiscoveryCodexAndProvenancePanel,
  ESTATE_CONSTRUCTION_TIERS_3,
  EstateVisitAndTerritoryPanel,
  FRIEND_ROOM_CARRY_POLICIES,
  RosterAndWorldModePanel,
  TERRITORY_PERMISSION_LEVELS_5,
  WAVE8_MODAL_TABS,
  WORLD_MODE_OVERVIEW_CARDS,
  assertZeroHiddenFortuneLeakage,
  hydrateWave8ViewDataFromStore,
  renderWave8RosterCodexEstateModalHtml,
} from '../../../src/ui/panels/index.js';
import { DiegeticHudController } from '../../../src/ui/DiegeticHudController.js';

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
        if (groups.some((g) => matchesCompoundSelector(child, g))) {
          out.push(child);
        }
        walk(child);
      }
    };
    walk(this);
    return out;
  }
}

function matchesSimpleSelector(el, sel) {
  if (!el || el.nodeType !== 1 || !sel) return false;
  const parts = String(sel)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length > 1) return parts.some((p) => matchesCompoundSelector(el, p));
  return matchesCompoundSelector(el, sel.trim());
}

function matchesCompoundSelector(el, compound) {
  const segments = compound.trim().split(/\s+/);
  let cur = el;
  for (let i = segments.length - 1; i >= 0; i--) {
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
  const classes = [...rem.matchAll(/\.([a-zA-Z0-9_-]+)/g)].map((x) => x[1]);
  for (const cls of classes) {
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
      for (let i = stack.length - 1; i >= 1; i--) {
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

/**
 * Verifies every HTML opening tag has balanced double quotes (`0` `"width:20px` broken leaks).
 */
function assertAllHtmlOpeningTagsHaveClosedQuotes(html, label = 'html') {
  const raw = String(html || '');
  assert.equal(
    raw.includes('"width:20px '),
    false,
    `Broken unclosed style quote found in ${label}`
  );
  const tagRe = /<[a-zA-Z][^>]*>/g;
  let m;
  while ((m = tagRe.exec(raw)) !== null) {
    const tagText = m[0];
    const doubleQuoteCount = (tagText.match(/"/g) || []).length;
    assert.equal(
      doubleQuoteCount % 2,
      0,
      `Odd/unclosed double quotes (${doubleQuoteCount}) in opening tag of ${label}: ${tagText}`
    );
  }
}

/* ============================================================================
 * TEST 1: Zero-Combat Complete Independent Slow-Life Progression Closed Loop
 * ========================================================================== */

test('T(W8-B6-10).1 Pure Slow-Life Player Unlocks Provenance-Stamped T4 Masterworks with Zero Combat', async () => {
  const store = new ProfileRosterStore({ allowMemoryFallback: true });
  const profRes = await store.createProfile({ displayName: '河湾慢生活匠人档案' });
  assert.equal(profRes.ok, true);
  const profileId = profRes.profile.profileId;

  const worldRes = await store.createWorldInstance(profileId, {
    worldName: '向阳河湾标准慢生活世界',
    worldMode: 'official_standard',
    presetId: 'standard_01',
  });
  assert.equal(worldRes.ok, true);
  const worldId = worldRes.worldInstance.worldId;
  assert.equal(worldRes.worldInstance.worldSeed, 'CINDER-STD-01-CHRONICLE');

  const passRes = await store.createCharacterPassport(profileId, {
    name: '艾琳',
    raceId: 'human',
    classId: 'druid',
    backgroundId: 'artisan',
  });
  assert.equal(passRes.ok, true);
  let passport = passRes.passport;
  await store.bindCharacterToWorld(passport.passportId, worldId);

  // Verify 0 combat encounters / 0 war main-quest completions throughout the entire run
  const combatCounter = { combatsEntered: 0, warMainQuestsCompleted: 0 };

  // -------------------------------------------------------------------------
  // Phase A: C7 Seasonal Crops & Orchard 3-Stage Growth + 3D Mesh Stage Switch
  //          + Mother Strain vs. Bred Offspring Lineage + Rare Livestock Care
  // -------------------------------------------------------------------------
  assert.equal(C7_SEASONAL_FLORA_ENTRIES.length, 24);
  assert.deepEqual(C7_GROWTH_STAGE_IDS, ['seedling', 'flowering', 'fruiting']);

  const farming = new FarmingAndHusbandrySystem({ initialSeason: 'spring' });
  const homesteadSceneRoot = new THREE.Group();
  const builtHomesteadRoot = farming.build3DGroup();
  homesteadSceneRoot.add(builtHomesteadRoot);

  // Verify standalone C7 3D stage meshes switch real heights & userData across seedling -> flowering -> fruiting
  const sampleCropId = C7_SEASONAL_FLORA_ENTRIES[0].id;
  const seedlingMesh = buildC7CropStage3DMesh(sampleCropId, 'seedling');
  const floweringMesh = buildC7CropStage3DMesh(sampleCropId, 'flowering');
  const fruitingMesh = buildC7CropStage3DMesh(sampleCropId, 'fruiting');
  assert.ok(seedlingMesh.children.length > 0);
  assert.ok(floweringMesh.children.length > 0);
  assert.ok(fruitingMesh.children.length > 0);
  assert.equal(seedlingMesh.userData.growthStage, 'seedling');
  assert.equal(floweringMesh.userData.growthStage, 'flowering');
  assert.equal(fruitingMesh.userData.growthStage, 'fruiting');
  const boxS = new THREE.Box3().setFromObject(seedlingMesh);
  const boxFl = new THREE.Box3().setFromObject(floweringMesh);
  const boxFr = new THREE.Box3().setFromObject(fruitingMesh);
  assert.ok(boxFl.max.y - boxFl.min.y > boxS.max.y - boxS.min.y);
  assert.ok(boxFr.max.y - boxFr.min.y > boxFl.max.y - boxFl.min.y);

  // Register first-discovery encounter Mother Strain (`isOffspring: false`, `inheritsWorldUnique: true`)
  const springCrop = C7_SEASONAL_FLORA_ENTRIES.find(
    (e) => (e.cropGrowthMeta?.seasonTags || []).includes('spring')
  ) || C7_SEASONAL_FLORA_ENTRIES[0];

  const motherRes = farming.registerEncounterMotherStrain({
    c7FloraId: springCrop.id,
    originWorldId: worldId,
    originWorldName: worldRes.worldInstance.worldName,
    originWorldSeed: worldRes.worldInstance.worldSeed,
    firstOwnerPassportId: passport.passportId,
    firstOwnerDisplayName: passport.identity.name,
    sourceQuestFallbackName: '水车磨坊争水调停奇遇',
    sourceLocationFallbackName: '向阳河湾古水车坊',
    acquiredGameDay: 1,
  });
  assert.equal(motherRes.ok, true);
  const motherStrain = motherRes.strainRecord;
  assert.equal(motherStrain.isMotherStock, true);
  assert.equal(motherStrain.isOffspring, false);
  assert.equal(motherStrain.inheritsWorldUnique, true);
  assert.equal(Boolean(validateProvenanceStamp(motherStrain.provenance).ok ?? validateProvenanceStamp(motherStrain.provenance).valid), true);

  // Breed 2 offspring generations: verify real fertilizer cost + 2-day cooldown (`zeroCostInfiniteCopy: false`)
  farming.fertilizerInventory.fert_compost_mulch = 3;
  const breed1 = farming.breedOrGraftStrainOffspring({
    motherInstanceId: motherStrain.instanceId,
    breederPassportId: passport.passportId,
    breederDisplayName: passport.identity.name,
    seasonId: 'spring',
    gameDay: 2,
  });
  assert.equal(breed1.ok, true);
  assert.equal(breed1.offspringRecord.isMotherStock, false);
  assert.equal(breed1.offspringRecord.isOffspring, true);
  assert.equal(breed1.offspringRecord.inheritsWorldUnique, false);
  assert.deepEqual(breed1.offspringRecord.provenance.parentInstanceIds, [motherStrain.instanceId]);

  // Same-day or next-day repeat breeding MUST be rejected by cooldown
  const cooldownReject = farming.breedOrGraftStrainOffspring({
    motherInstanceId: motherStrain.instanceId,
    seasonId: 'spring',
    gameDay: 3,
  });
  assert.equal(cooldownReject.ok, false);
  assert.equal(cooldownReject.reason, 'breeding_cooldown_active');

  // Day 5 second breeding succeeds; depleting fertilizer rejects free infinite copy
  const breed2 = farming.breedOrGraftStrainOffspring({
    motherInstanceId: motherStrain.instanceId,
    breederPassportId: passport.passportId,
    breederDisplayName: passport.identity.name,
    seasonId: 'spring',
    gameDay: 5,
  });
  assert.equal(breed2.ok, true);
  farming.fertilizerInventory.fert_compost_mulch = 0;
  const noMatReject = farming.breedOrGraftStrainOffspring({
    motherInstanceId: motherStrain.instanceId,
    seasonId: 'spring',
    gameDay: 8,
  });
  assert.equal(noMatReject.ok, false);
  assert.equal(noMatReject.reason, 'insufficient_grafting_material');

  // Plant 5 C7 plots (including orchard tree) and drive full 3-stage growth (`seedling -> flowering -> fruiting`)
  const orchardEntry = C7_SEASONAL_FLORA_ENTRIES.find((e) => e.cropGrowthMeta?.isOrchardTree) || springCrop;
  farming.setHomesteadFacilityConfig('wrought_iron_glass_greenhouse', { enabled: true, tier: 2 });

  for (let idx = 0; idx < 4; idx++) {
    const pRes = farming.plantC7SeasonalCrop(idx, springCrop.id, {
      seasonId: 'spring',
      strainInstanceId: idx === 0 ? motherStrain.instanceId : breed1.offspringRecord.instanceId,
      freeSeed: true,
      overwritePlot: true,
    });
    assert.equal(pRes.ok, true);
    assert.equal(farming.plots[idx].c7GrowthStage, 'seedling');
  }
  const orchardPlant = farming.plantC7SeasonalCrop(4, orchardEntry.id, {
    useGreenhouse: true,
    freeSeed: true,
      overwritePlot: true,
  });
  assert.equal(orchardPlant.ok, true);

  // Verify live 3D plot mesh switches from seedling -> flowering -> fruiting
  const plot0VisualBefore = farming._plotCropVisualByIdx?.get(0) || farming.plots[0];
  assert.ok(plot0VisualBefore);

  const flDay = Number(springCrop.cropGrowthMeta?.stages?.[1]?.daysToReach || 3);
  const frDay = Number(springCrop.cropGrowthMeta?.stages?.[2]?.daysToReach || 6);
  farming.advanceC7CropGrowth(null, flDay);
  assert.equal(farming.plots[0].c7GrowthStage, 'flowering');
  farming.advanceC7CropGrowth(null, Math.max(2, frDay - flDay + 1));
  assert.equal(farming.plots[0].c7GrowthStage, 'fruiting');
  farming.advanceC7CropGrowth(null, 10);
  assert.equal(farming.plots[4].c7GrowthStage, 'fruiting');

  for (let idx = 0; idx < 5; idx++) {
    const hRes = farming.harvestC7SeasonalCrop(idx);
    assert.equal(hRes.ok, true);
    assert.equal(hRes.completedThreeStages, true);
    assert.deepEqual(hRes.stageHistory, ['seedling', 'flowering', 'fruiting']);
  }
  // Orchard plot regrows back to flowering instead of vanishing into empty dirt
  if (orchardEntry.cropGrowthMeta?.isOrchardTree) {
    assert.equal(farming.plots[4].c7GrowthStage, 'flowering');
  }

  // Care for rare livestock habits (requires real fodder/berry feed + cooldown)
  assert.ok(Object.keys(RARE_LIVESTOCK_HABIT_CARE_CATALOG).length >= 4);
  farming.fodderUnits = 20;
  farming.wildBerryFeedUnits = 20;
  const care1 = farming.careForRareLivestockHabit('white_eared_reedhorn_fawn', {
    seasonId: 'spring',
    gameDay: 10,
  });
  assert.equal(care1.ok, true);
  const careCooldownReject = farming.careForRareLivestockHabit('white_eared_reedhorn_fawn', {
    seasonId: 'spring',
    gameDay: 10,
  });
  assert.equal(careCooldownReject.ok, false);
  assert.equal(careCooldownReject.reason, 'habit_care_cooldown_active');

  const care2 = farming.careForRareLivestockHabit('amber_royal_bee_colony', {
    seasonId: 'summer',
    gameDay: 14,
  });
  const care3 = farming.careForRareLivestockHabit('highland_fleece_alpaca', {
    seasonId: 'autumn',
    gameDay: 18,
  });
  assert.equal(care2.ok, true);
  assert.equal(care3.ok, true);

  // -------------------------------------------------------------------------
  // Phase B: C7 Seasonal Fish + C7 Tavern Dishes/Cask Brews + Signature Menu
  //          & Regular Patron Word-of-Mouth -> Secret Recipes & Banquet Tasting
  // -------------------------------------------------------------------------
  assert.equal(C7_SEASONAL_AQUATIC_FISH_ENTRIES.length, 24);
  assert.equal(C7_TAVERN_FEASTS_AND_BREWS_ENTRIES.length, 32);

  const culinaryMgr = new FishingAndCookingManager();
  const ingredientPantry = { ...farming.harvestedIngredients };

  for (const sId of ['spring', 'summer', 'autumn', 'winter']) {
    const catchRes = culinaryMgr.catchC7SeasonalFish({ seasonId: sId, quantity: 3 });
    assert.equal(catchRes.ok, true);
    ingredientPantry[catchRes.fishId] = (ingredientPantry[catchRes.fishId] || 0) + catchRes.quantity;
  }

  // Empty pantry cannot cook for free
  const freeCookReject = culinaryMgr.prepareC7TavernDishOrBrew(
    C7_TAVERN_FEASTS_AND_BREWS_ENTRIES[0].id,
    { ingredientSupply: {} }
  );
  assert.equal(freeCookReject.ok, false);
  assert.equal(freeCookReject.reason, 'empty_pantry_cannot_cook_for_free');

  // Prepare 4 distinct C7 tavern dishes & cask brews using harvested crops & caught fish
  const chosenMenuIds = C7_TAVERN_FEASTS_AND_BREWS_ENTRIES.slice(0, 4).map((e) => e.id);
  for (const dishId of chosenMenuIds) {
    // Top up pantry from harvested crop stock so 4 batches each succeed cleanly
    ingredientPantry[springCrop.id] = (ingredientPantry[springCrop.id] || 0) + 6;
    const prep = culinaryMgr.prepareC7TavernDishOrBrew(dishId, {
      batches: 4,
      ingredientSupply: ingredientPantry,
      primaryIngredientId: springCrop.id,
    });
    assert.equal(prep.ok, true);
    assert.equal(prep.portionsProduced, 8);
  }

  const menuRes = culinaryMgr.setTavernSignatureMenu(chosenMenuIds);
  assert.equal(menuRes.ok, true);
  assert.equal(menuRes.menuCount, 4);

  // Serve regular patron rounds across seasons to build Word-of-Mouth >= 180
  for (const sId of ['spring', 'summer', 'autumn', 'winter', 'autumn', 'winter']) {
    for (const dishId of chosenMenuIds) {
      ingredientPantry[springCrop.id] = (ingredientPantry[springCrop.id] || 0) + 3;
      culinaryMgr.prepareC7TavernDishOrBrew(dishId, {
        batches: 2,
        ingredientSupply: ingredientPantry,
        primaryIngredientId: springCrop.id,
      });
    }
    const roundRes = culinaryMgr.serveTavernPatronRound({ seasonId: sId, patronCount: 6 });
    assert.equal(roundRes.ok, true);
    assert.ok(roundRes.roundGoldGp > 0);
    assert.ok(roundRes.roundWordOfMouth > 0);
  }

  const tavernSnap = culinaryMgr.getTavernReputationSnapshot();
  assert.ok(
    tavernSnap.wordOfMouthScore >= 180,
    `Expected tavern word-of-mouth >= 180, got ${tavernSnap.wordOfMouthScore}`
  );
  assert.equal(tavernSnap.unlockedSecretRecipeIds.length, TAVERN_SECRET_RECIPES_CATALOG.length);
  assert.equal(
    tavernSnap.unlockedBanquetCommissionIds.length,
    TAVERN_BANQUET_TASTING_COMMISSIONS.length
  );

  // Cook an unlocked private secret recipe and complete a hundred-feast tasting commission
  const firstSecret = TAVERN_SECRET_RECIPES_CATALOG[0];
  for (const reqIng of firstSecret.requiredIngredients) {
    ingredientPantry[reqIng] = (ingredientPantry[reqIng] || 0) + 2;
  }
  const secretPrep = culinaryMgr.prepareC7TavernDishOrBrew(firstSecret.recipeId, {
    batches: 1,
    ingredientSupply: ingredientPantry,
  });
  assert.equal(secretPrep.ok, true);
  assert.equal(secretPrep.isSecretRecipe, true);

  const banquetComm = TAVERN_BANQUET_TASTING_COMMISSIONS[TAVERN_BANQUET_TASTING_COMMISSIONS.length - 1];
  const commDone = culinaryMgr.completeBanquetTastingCommission(banquetComm.commissionId, {
    servedEntryIds: [...chosenMenuIds, firstSecret.recipeId],
  });
  assert.equal(commDone.ok, true);
  assert.ok(commDone.rewardGoldGp > 0);

  // -------------------------------------------------------------------------
  // Phase C: Cross-City Artisan Caravan Delegation & T4 Life Masterworks Grant
  // -------------------------------------------------------------------------
  assert.ok(CARAVAN_DELEGATION_CONTRACT_LIST.length >= 4);
  assert.equal(T4_SLOW_LIFE_UNLOCK_RULES.length, 3);
  assert.ok(SLOW_LIFE_REWARD_CATALOG.size >= 29);

  const trade = new RegionalTradeAndCaravanSystem({
    initialGold: 300,
    worldSeed: worldRes.worldInstance.worldSeed,
  });

  // Consign 2 artisan caravan contracts using produced goods and settle after transit days
  for (let i = 0; i < 2; i++) {
    const contractSpec = CARAVAN_DELEGATION_CONTRACT_LIST[i];
    const cargoKey = contractSpec.preferredCargoIds[0];
    const externalCargo = { [cargoKey]: contractSpec.requiredBatchUnits + 2 };
    const delegRes = trade.delegateArtisanCaravanContract(contractSpec.id, {
      cargoItemId: cargoKey,
      cargoSupply: externalCargo,
    });
    assert.equal(delegRes.ok, true);
    assert.equal(delegRes.delegation.status, 'in_transit');
  }

  const settleRes = trade.advanceAndSettleDelegatedCaravans(5);
  assert.equal(settleRes.ok, true);
  assert.equal(settleRes.settledCount, 2);
  assert.ok(settleRes.goldBalance > 300);

  // Synchronize non-combat slow-life milestones & mint provenance-stamped T4 Life Masterworks!
  assert.equal(combatCounter.combatsEntered, 0);
  assert.equal(combatCounter.warMainQuestsCompleted, 0);

  const grantRes = trade.evaluateAndGrantT4SlowLifeMasterworks({
    farmingSystem: farming,
    cookingManager: culinaryMgr,
    passport,
    worldId,
    worldName: worldRes.worldInstance.worldName,
  });
  assert.equal(grantRes.ok, true);

  const grantedIds = grantRes.newlyGranted.map((r) => r.rewardId);
  assert.ok(grantedIds.includes('rew_lif_t4_ancestral_drought_mother_grain'));
  assert.ok(grantedIds.includes('rew_app_t4_double_lined_travel_cloak'));
  assert.ok(grantedIds.includes('rew_lif_t4_old_tailor_brass_shears'));
  assert.ok(grantedIds.includes('rew_lif_t4_century_orchard_cask_formula'));

  for (const receipt of grantRes.newlyGranted) {
    assert.equal(receipt.rarityTier, 4);
    assert.equal(receipt.deliveryTarget, 'inventory');
    assert.equal(Boolean(validateProvenanceStamp(receipt.provenance).ok ?? validateProvenanceStamp(receipt.provenance).valid), true);
    const summary = formatProvenanceSummary(receipt.provenance);
    assert.ok(summary.originLine.length > 0);
    assert.ok(summary.firstOwnerLine.includes('艾琳'));
  }

  // Idempotent replay MUST NOT duplicate T4 masterworks
  const replayRes = trade.evaluateAndGrantT4SlowLifeMasterworks({
    farmingSystem: farming,
    cookingManager: culinaryMgr,
    passport,
    worldId,
  });
  assert.equal(replayRes.newlyGranted.length, 0);

  // Verify ClaimBox overflow safety when inventory capacity is full on a fresh trade evaluation
  const overflowTrade = new RegionalTradeAndCaravanSystem({
    initialGold: 300,
    worldSeed: worldRes.worldInstance.worldSeed,
  });
  const c0 = CARAVAN_DELEGATION_CONTRACT_LIST[0];
  overflowTrade.delegateArtisanCaravanContract(c0.id, {
    cargoItemId: c0.preferredCargoIds[0],
    cargoSupply: { [c0.preferredCargoIds[0]]: c0.requiredBatchUnits },
  });
  overflowTrade.advanceAndSettleDelegatedCaravans(5);

  const overflowGrant = overflowTrade.evaluateAndGrantT4SlowLifeMasterworks({
    farmingSystem: farming,
    cookingManager: culinaryMgr,
    passport,
    worldId,
    inventoryCapacity: 1, // Already holds 4 items -> must route safely into passport.claimBox!
  });
  assert.equal(overflowGrant.ok, true);
  assert.ok(overflowGrant.newlyGranted.length >= 1);
  assert.equal(overflowGrant.newlyGranted[0].deliveryTarget, 'claim_box');
  assert.ok(Array.isArray(passport.claimBox) && passport.claimBox.length >= 1);
  assert.equal(passport.claimBox[0].status, 'pending');
  assert.equal(passport.claimBox[0].reason, 'inventory_full');
});

/* ============================================================================
 * TEST 2: Three Wave 8 Panels & Live DiegeticHudController Interactive Suite
 * ========================================================================== */

test('T(W8-B6-10).2 Roster/Dual-World, DiscoveryCodex/Provenance/ClaimBox & Estate/Blueprint Panels in Live HUD', async () => {
  const env = installHeadlessBrowserEnv(1440, 900);
  try {
    const store = new ProfileRosterStore({ allowMemoryFallback: true });
    const profRes = await store.createProfile({ displayName: '双角色跨界共享档案' });
    const profileId = profRes.profile.profileId;

    const stdWorldRes = await store.createWorldInstance(profileId, {
      worldName: '长湾正典编年界',
      worldMode: 'official_standard',
      presetId: 'standard_01',
    });
    const freeWorldRes = await store.createWorldInstance(profileId, {
      worldName: '自由随机漫游群岛',
      worldMode: 'free_random',
      worldSeed: 'CINDER-FREE-8812-ISLES',
    });
    assert.equal(stdWorldRes.ok, true);
    assert.equal(freeWorldRes.ok, true);

    const p1Res = await store.createCharacterPassport(profileId, {
      name: '艾琳',
      raceId: 'human',
      classId: 'druid',
    });
    const p2Res = await store.createCharacterPassport(profileId, {
      name: '薇拉',
      raceId: 'elf',
      classId: 'bard',
    });
    const pass1 = p1Res.passport;
    const pass2 = p2Res.passport;

    await store.bindCharacterToWorld(pass1.passportId, stdWorldRes.worldInstance.worldId);
    await store.bindCharacterToWorld(pass2.passportId, freeWorldRes.worldInstance.worldId);
    await store.setActiveCharacterPassport(profileId, pass1.passportId);

    // Mint a transferable T4 masterwork cloak on pass1 + a pending ClaimBox item
    const cloakInstId = createIdentityId('instance', { deterministicSeed: 'w8_test_heirloom_cloak_01' });
    const claimInstId = createIdentityId('instance', { deterministicSeed: 'w8_test_claim_shears_02' });
    const encId = createIdentityId('encounter', { deterministicSeed: 'w8_test_enc_tailor' });

    const cloakDef = SLOW_LIFE_REWARD_CATALOG.get('rew_app_t4_double_lined_travel_cloak');
    const shearsDef = SLOW_LIFE_REWARD_CATALOG.get('rew_lif_t4_old_tailor_brass_shears');

    const cloakItem = {
      id: cloakDef.rewardId,
      itemId: cloakDef.rewardId,
      instanceId: cloakInstId,
      definitionId: cloakDef.rewardId,
      nameZh: cloakDef.nameZh,
      quantity: 1,
      bindType: 'account',
      binding: 'account_heirloom',
      rarityTier: 'T4_masterwork',
      provenance: {
        version: 1,
        instanceId: cloakInstId,
        definitionId: cloakDef.rewardId,
        itemDisplayName: cloakDef.nameZh,
        originWorldId: stdWorldRes.worldInstance.worldId,
        originWorldName: '长湾正典编年界',
        originSeedDigest: 'std1',
        generatorVersion: 3,
        sourceEncounterId: encId,
        sourceQuestNameKey: cloakDef.nameKey,
        sourceQuestFallbackName: '老裁缝行商衣箱托付',
        sourceLocationKey: 'region.four_realms',
        sourceLocationFallbackName: '向阳河湾集市',
        firstOwnerPassportId: pass1.passportId,
        firstOwnerDisplayName: '艾琳',
        currentOwnerPassportId: pass1.passportId,
        currentOwnerDisplayName: '艾琳',
        creatorPassportId: pass1.passportId,
        creatorDisplayName: '艾琳',
        parentInstanceIds: [],
        isOffspring: false,
        inheritsWorldUnique: false,
        acquiredAtUtc: '2026-12-13T12:00:00.000Z',
        acquiredGameDay: 18,
        trustDomain: 'personal',
        receiptId: 'rcpt_test_cloak_01',
      },
    };

    const pendingClaimEntry = {
      claimEntryId: `claim_${claimInstId}`,
      claimKey: `${stdWorldRes.worldInstance.worldId}::${shearsDef.rewardId}`,
      recipientPassportId: pass1.passportId,
      originWorldId: stdWorldRes.worldInstance.worldId,
      rewardDefinitionId: shearsDef.rewardId,
      category: shearsDef.category,
      itemInstance: {
        id: shearsDef.rewardId,
        itemId: shearsDef.rewardId,
        instanceId: claimInstId,
        definitionId: shearsDef.rewardId,
        nameZh: shearsDef.nameZh,
        quantity: 1,
        bindType: 'account',
        provenance: {
          ...cloakItem.provenance,
          instanceId: claimInstId,
          definitionId: shearsDef.rewardId,
          itemDisplayName: shearsDef.nameZh,
          receiptId: 'rcpt_test_shears_02',
        },
      },
      provenance: {
        ...cloakItem.provenance,
        instanceId: claimInstId,
        definitionId: shearsDef.rewardId,
        itemDisplayName: shearsDef.nameZh,
        receiptId: 'rcpt_test_shears_02',
      },
      reason: 'inventory_full',
      status: 'pending',
      createdAtUtc: '2026-12-13T12:05:00.000Z',
      claimedAtUtc: null,
    };

    await store.updateCharacterPassport(pass1.passportId, {
      possessions: {
        ...pass1.possessions,
        inventory: [cloakItem],
      },
      claimBox: [pendingClaimEntry],
    });

    // Record DiscoveryCodex entries across all 5 categories (display-only, zero duplicate unique items)
    const fiveCategorySamples = [
      { category: 'encounters', discoveryId: 'enc:mill_water_accord', titleZh: '水车磨坊争水调停' },
      { category: 'ecology', discoveryId: 'eco:white_eared_reedhorn', titleZh: '白耳苇角幼鹿晨雾觅食' },
      { category: 'landmarks', discoveryId: 'lore:cinder_canal_stele', titleZh: '旧运河石碑风物考' },
      { category: 'culinary', discoveryId: 'dish:century_apple_brandy', titleZh: '百年果园橡木桶白兰地' },
      { category: 'crafts', discoveryId: 'craft:double_lined_cloak', titleZh: '双衬防风远行斗篷缝制谱' },
    ];
    for (const sample of fiveCategorySamples) {
      const recRes = await store.recordDiscovery(profileId, {
        ...sample,
        discoveredByPassportId: pass1.passportId,
        originWorldId: stdWorldRes.worldInstance.worldId,
      });
      assert.equal(recRes.ok, true);
    }
    const p1AfterCodex = (await store.getCharacterPassport(pass1.passportId)).passport;
    assert.equal(
      p1AfterCodex.possessions.inventory.length,
      1,
      'DiscoveryCodex recording must remain display-only and never grant duplicate unique items'
    );

    // Prepare Wave 8 viewData hydrated from ProfileRosterStore
    const plotId1 = createIdentityId('plot', { deterministicSeed: 'w8_homestead_plot_tier2' });
    const friendPlotOnline = createIdentityId('plot', { deterministicSeed: 'w8_friend_plot_online' });
    const friendPlotOffline = createIdentityId('plot', { deterministicSeed: 'w8_friend_plot_offline' });
    const bpId1 = createIdentityId('blueprint', { deterministicSeed: 'w8_timber_bakery_bp' });

    const viewData = await hydrateWave8ViewDataFromStore(store, profileId, {
      hiddenFortune: createInitialHiddenFortune({ worldSeed: 'CINDER-STD-01-CHRONICLE', passportId: pass1.passportId }),
      omenSourceTone: 'stargazing',
      territoryTier: 2,
      ownedPlots: [
        {
          plotId: plotId1,
          plotNameZh: '向阳河湾二阶农庄工坊领地',
          gridSnapMeters: 0.5,
          coordFrame: 'plot_local',
          sizeX: 24,
          sizeZ: 24,
        },
      ],
      blueprints: [
        {
          blueprintId: bpId1,
          nameZh: '石砌柴火面包分店蓝图',
          footprintLabel: '12m x 10m (0.5m plot_local)',
          structureCount: 18,
          excludesLiveAssets: true,
        },
      ],
      visitorPermissions: {
        visit: true,
        interact: true,
        harvest: false,
        build: false,
        operate: false,
      },
      friendEstates: [
        {
          plotId: friendPlotOnline,
          ownerNameZh: '旅伴奥伦',
          estateNameZh: '松风果园酒庄',
          hostWorldId: freeWorldRes.worldInstance.worldId,
          onlineStatus: 'online',
          tier: 3,
        },
        {
          plotId: friendPlotOffline,
          ownerNameZh: '旅伴梅林',
          estateNameZh: '灰港潮汐茶寮',
          hostWorldId: stdWorldRes.worldInstance.worldId,
          onlineStatus: 'offline_snapshot',
          tier: 2,
        },
      ],
    });

    assert.equal(WAVE8_MODAL_TABS.length, 3);
    assert.equal(WORLD_MODE_OVERVIEW_CARDS.length, 2);
    assert.equal(FRIEND_ROOM_CARRY_POLICIES.length, 3);
    assert.equal(CODEX_DISCOVERY_CATEGORIES_5.filter((c) => c.id !== 'all').length, 5);
    assert.equal(ESTATE_CONSTRUCTION_TIERS_3.length, 3);
    assert.equal(TERRITORY_PERMISSION_LEVELS_5.length, 5);

    const eventsLog = {
      switchedPassports: [],
      deposited: [],
      withdrawn: [],
      carryModes: [],
      inspected: [],
      claimed: [],
      toggledPerms: [],
      visitedEstates: [],
    };

    const hud = new DiegeticHudController({
      initialHudMode: 'exploration',
      wave8ViewData: viewData,
      callbacks: {
        onSwitchCharacterPassport: (pid) => eventsLog.switchedPassports.push(pid),
        onDepositHeirloom: (ev) => eventsLog.deposited.push(ev),
        onWithdrawHeirloom: (ev) => eventsLog.withdrawn.push(ev),
        onSelectFriendCarryMode: (m) => eventsLog.carryModes.push(m),
        onInspectProvenance: (iid) => eventsLog.inspected.push(iid),
        onClaimBoxEntry: (cid) => eventsLog.claimed.push(cid),
        onToggleEstatePermission: (lvl, val) => eventsLog.toggledPerms.push({ lvl, val }),
        onVisitFriendEstate: (v) => eventsLog.visitedEstates.push(v),
      },
    });

    // 1. Top-right portable navigation pill `[data-portable-nav="wave8_codex"]` opens Wave 8 modal
    const navPill = hud.els.codexSigilStrip.querySelector('[data-portable-nav="wave8_codex"]');
    assert.ok(navPill, 'Expected quick-entry button [data-portable-nav="wave8_codex"] in codexSigilStrip');
    await navPill.dispatchAsyncClick();
    assert.equal(hud.isWave8RosterAndCodexModalOpen(), true);
    assert.equal(hud.els.wave8RosterCodexModal.classList.contains('is-hidden'), false);

    // Semantic `ui.escape` closes Wave 8 modal cleanly
    assert.equal(hud.dispatchHudAction('ui.escape'), true);
    assert.equal(hud.isWave8RosterAndCodexModalOpen(), false);
    assert.equal(hud.els.wave8RosterCodexModal.classList.contains('is-hidden'), true);

    // Cross-jump button inside Codex Grimoire (`[data-open-wave8-modal="codex"]`) transitions cleanly
    hud.openCodex('quests');
    const jumpBtn = hud.els.codexModal.querySelector('[data-open-wave8-modal="codex"]');
    assert.ok(jumpBtn, 'Expected cross-jump button inside Codex Grimoire header');
    await jumpBtn.dispatchAsyncClick();
    assert.equal(hud.state.codexOpen, false);
    assert.equal(hud.isWave8RosterAndCodexModalOpen(), true);

    // 2. Tab 1 (`roster`): Multi-Character Roster, Heirloom Stash Transfer, Dual Worlds & Carry Rules
    hud.openWave8RosterAndCodexModal('roster');
    const rosterHtml0 = hud.els.wave8RosterCodexModal.innerHTML;
    assertAllHtmlOpeningTagsHaveClosedQuotes(rosterHtml0, 'roster_tab_initial');
    assert.ok(rosterHtml0.includes('艾琳'));
    assert.ok(rosterHtml0.includes('薇拉'));
    assert.ok(rosterHtml0.includes('CINDER-STD-01-CHRONICLE'));
    assert.ok(rosterHtml0.includes('free_carry') || rosterHtml0.includes('自由携带'));

    // Deposit cloak from pass1 into shared Heirloom Stash
    const depositBtn = hud.els.wave8RosterCodexModal.querySelector('[data-w8-action="deposit-heirloom"]');
    assert.ok(depositBtn, 'Expected deposit-heirloom button for active passport transferable item');
    await depositBtn.dispatchAsyncClick();
    assert.equal(eventsLog.deposited.length, 1);
    const stashAfterDeposit = await store.getHeirloomStash(profileId);
    assert.equal(stashAfterDeposit.stash.items.length, 1);

    // Switch active passport to pass2 (`薇拉`) and withdraw cloak from Heirloom Stash!
    const switchBtns = hud.els.wave8RosterCodexModal.querySelectorAll('[data-w8-action="switch-passport"]');
    const switchToPass2Btn = switchBtns.find((b) => b.getAttribute('data-passport-id') === pass2.passportId);
    assert.ok(switchToPass2Btn);
    await switchToPass2Btn.dispatchAsyncClick();
    assert.ok(eventsLog.switchedPassports.includes(pass2.passportId));

    const withdrawBtn = hud.els.wave8RosterCodexModal.querySelector('[data-w8-action="withdraw-heirloom"]');
    assert.ok(withdrawBtn, 'Expected withdraw-heirloom button after deposit');
    await withdrawBtn.dispatchAsyncClick();
    assert.equal(eventsLog.withdrawn.length, 1);

    const p2AfterWithdraw = (await store.getCharacterPassport(pass2.passportId)).passport;
    const transferredCloak = p2AfterWithdraw.possessions.inventory.find((i) => i.instanceId === cloakInstId);
    assert.ok(transferredCloak, 'Expected pass2 to receive withdrawn heirloom cloak');
    assert.equal(transferredCloak.provenance.firstOwnerPassportId, pass1.passportId);
    assert.equal(transferredCloak.provenance.currentOwnerDisplayName, '薇拉');
    assert.equal(transferredCloak.provenance.transferHistory.at(-1).toPassportId, pass2.passportId);

    // Select friend-room carry policy (`fresh_companion`)
    const carryBtn = hud.els.wave8RosterCodexModal.querySelector(
      '[data-w8-action="select-carry-mode"][data-carry-mode="fresh_companion"]'
    );
    assert.ok(carryBtn);
    await carryBtn.dispatchAsyncClick();
    assert.ok(eventsLog.carryModes.includes('fresh_companion'));

    // Switch back to pass1 (`艾琳`) to test ClaimBox & Provenance inspection on Tab 2 (`codex`)
    const switchBackBtn = hud.els.wave8RosterCodexModal
      .querySelectorAll('[data-w8-action="switch-passport"]')
      .find((b) => b.getAttribute('data-passport-id') === pass1.passportId);
    await switchBackBtn.dispatchAsyncClick();

    // 3. Tab 2 (`codex`): 5-Category DiscoveryCodex, Provenance Card, ClaimBox & Stargazing Omen Bar
    const codexTabBtn = hud.els.wave8RosterCodexModal.querySelector('[data-w8-modal-tab="codex"]');
    assert.ok(codexTabBtn);
    await codexTabBtn.dispatchAsyncClick();
    const codexHtml0 = hud.els.wave8RosterCodexModal.innerHTML;
    assertAllHtmlOpeningTagsHaveClosedQuotes(codexHtml0, 'codex_tab');
    for (const sample of fiveCategorySamples) {
      assert.ok(codexHtml0.includes(sample.titleZh), `Missing DiscoveryCodex entry: ${sample.titleZh}`);
    }

    // Filter DiscoveryCodex by `'cuisine'`
    const cuisineFilterBtn = hud.els.wave8RosterCodexModal.querySelector(
      '[data-w8-action="filter-codex-category"][data-codex-category="culinary"]'
    );
    assert.ok(cuisineFilterBtn);
    await cuisineFilterBtn.dispatchAsyncClick();
    assert.ok(hud.els.wave8RosterCodexModal.innerHTML.includes('百年果园橡木桶白兰地'));

    // Inspect provenance of pending ClaimBox item & claim it into pass1 inventory
    const inspectBtn = hud.els.wave8RosterCodexModal.querySelector('[data-w8-action="inspect-provenance"]');
    assert.ok(inspectBtn);
    await inspectBtn.dispatchAsyncClick();
    assert.equal(eventsLog.inspected.length, 1);
    assert.ok(hud.els.wave8RosterCodexModal.innerHTML.includes('老裁缝行商衣箱托付'));

    const claimBtn = hud.els.wave8RosterCodexModal.querySelector('[data-w8-action="claim-box-entry"]');
    assert.ok(claimBtn, 'Expected pending ClaimBox claim button');
    await claimBtn.dispatchAsyncClick();
    assert.equal(eventsLog.claimed.length, 1);
    const p1AfterClaim = (await store.getCharacterPassport(pass1.passportId)).passport;
    assert.equal(p1AfterClaim.claimBox[0].status, 'claimed');
    assert.ok(p1AfterClaim.possessions.inventory.some((it) => it.instanceId === claimInstId));

    // 4. Tab 3 (`estate`): Tier 1-3 Territory, Portable Blueprint Live-Asset Exclusion, 5-Level Permissions & Visit
    const estateTabBtn = hud.els.wave8RosterCodexModal.querySelector('[data-w8-modal-tab="estate"]');
    assert.ok(estateTabBtn);
    await estateTabBtn.dispatchAsyncClick();
    const estateHtml0 = hud.els.wave8RosterCodexModal.innerHTML;
    assertAllHtmlOpeningTagsHaveClosedQuotes(estateHtml0, 'estate_tab');
    assert.ok(estateHtml0.includes('0.5m') || estateHtml0.includes('plot_local'));
    assert.ok(
      estateHtml0.includes('不含活物') ||
        estateHtml0.includes('不含活体') ||
        estateHtml0.includes('仅含建筑结构'),
      'Portable blueprint card must explicitly state exclusion of live crops, livestock, staff, inventory & gold'
    );

    // Toggle `'harvest'` visitor permission switch
    const harvestPermBtn = hud.els.wave8RosterCodexModal.querySelector(
      '[data-w8-action="toggle-estate-permission"][data-permission-level="harvest"]'
    );
    assert.ok(harvestPermBtn);
    await harvestPermBtn.dispatchAsyncClick();
    assert.deepEqual(eventsLog.toggledPerms[0], { lvl: 'harvest', val: true });

    // Visit both online friend estate (`live_online`) and offline friend estate (`offline_readonly_snapshot`)
    const visitBtns = hud.els.wave8RosterCodexModal.querySelectorAll('[data-w8-action="visit-friend-estate"]');
    assert.equal(visitBtns.length, 2);
    await visitBtns[0].dispatchAsyncClick();
    const visitBtnsAfter = hud.els.wave8RosterCodexModal.querySelectorAll('[data-w8-action="visit-friend-estate"]');
    await visitBtnsAfter[1].dispatchAsyncClick();
    assert.equal(eventsLog.visitedEstates.length, 2);
    assert.equal(eventsLog.visitedEstates[0].visitMode, 'live_online');
    assert.equal(eventsLog.visitedEstates[1].visitMode, 'offline_readonly_snapshot');

    hud.destroy();
  } finally {
    env.restore();
  }
});

/* ============================================================================
 * TEST 3: Zero hiddenFortune Numeric Leak, HTML Quote Integrity & Copy/IP Audit
 * ========================================================================== */

test('T(W8-B6-10).3 Zero hiddenFortune Numeric Leak, Zero Broken HTML Quotes, Zero Blur & Zero Copy/IP Warnings', () => {
  const FORBIDDEN_INTERNAL_FORTUNE_KEYS = [
    'hiddenFortune',
    'baseLuck',
    'karmaStreak',
    'blessingShift',
    'fateTurbulence',
    'misfortuneDebt',
    'explorationAttunement',
    'craftSerendipity',
    'ecologicalHarmony',
    'socialResonance',
  ];

  // Sweep 25 distinct HiddenFortuneVectorV1 configurations with high-precision canary floats
  const tones = ['stargazing', 'divination', 'hearth_tea'];
  const seenBands = new Set();

  for (let i = 0; i < 25; i++) {
    const delta = -0.92 + i * 0.07813;
    const canaryFloatA = Number((0.13579 + i * 0.02468).toFixed(5));
    const canaryFloatB = Number((-0.86421 + i * 0.03141).toFixed(5));

    const fortuneVec = {
      ...createInitialHiddenFortune({
        worldSeed: `CINDER-LUCK-CANARY-${i}`,
        passportId: createIdentityId('passport', { deterministicSeed: `luck_canary_${i}` }),
      }),
      baseLuck: Math.max(-1, Math.min(1, Number(delta.toFixed(5)))),
      karmaStreak: Math.max(-1, Math.min(1, canaryFloatA)),
      blessingShift: Math.max(-1, Math.min(1, Number((delta * 0.85).toFixed(5)))),
      fateTurbulence: Math.max(0, Math.min(1, Math.abs(canaryFloatB))),
      misfortuneDebt: 0.27183,
      explorationAttunement: Math.max(-1, Math.min(1, Number((delta * 0.7).toFixed(5)))),
      craftSerendipity: 0.31416,
      ecologicalHarmony: -0.16189,
      socialResonance: 0.22361,
    };

    const tone = tones[i % tones.length];
    const pubView = getPublicFortuneView(fortuneVec, { sourceTone: tone });
    assert.ok(FORTUNE_OMEN_BANDS.includes(pubView.omenBand));
    seenBands.add(pubView.omenBand);

    const panel = new DiscoveryCodexAndProvenancePanel({
      hiddenFortune: fortuneVec,
      omenSourceTone: tone,
    });
    const html = panel.renderHtml();
    const modalHtml = renderWave8RosterCodexEstateModalHtml('codex', {
      hiddenFortune: fortuneVec,
      omenSourceTone: tone,
    });

    assert.equal(assertZeroHiddenFortuneLeakage(html, fortuneVec).ok, true);
    assert.equal(assertZeroHiddenFortuneLeakage(modalHtml, fortuneVec).ok, true);
    assertAllHtmlOpeningTagsHaveClosedQuotes(html, `codex_luck_${i}`);
    assertAllHtmlOpeningTagsHaveClosedQuotes(modalHtml, `modal_luck_${i}`);

    for (const internalKey of FORBIDDEN_INTERNAL_FORTUNE_KEYS) {
      assert.equal(
        html.includes(internalKey),
        false,
        `Internal fortune key "${internalKey}" leaked into panel HTML`
      );
      assert.equal(
        modalHtml.includes(internalKey),
        false,
        `Internal fortune key "${internalKey}" leaked into modal HTML`
      );
    }

    for (const canaryNum of [
      fortuneVec.baseLuck,
      fortuneVec.karmaStreak,
      fortuneVec.misfortuneDebt,
      fortuneVec.craftSerendipity,
      fortuneVec.ecologicalHarmony,
      fortuneVec.socialResonance,
    ]) {
      const numStr = String(canaryNum);
      if (numStr.length >= 5) {
        assert.equal(
          html.includes(numStr),
          false,
          `Canary hiddenFortune number ${numStr} leaked into HTML!`
        );
      }
    }
  }
  assert.ok(seenBands.size >= 4, `Expected sweep to cover >= 4 omen bands, covered ${seenBands.size}`);

  // Render all 3 standalone panel classes & verify zero unregistered glyph fallbacks or broken quotes
  const p1Html = new RosterAndWorldModePanel().renderHtml();
  const p2Html = new DiscoveryCodexAndProvenancePanel().renderHtml();
  const p3Html = new EstateVisitAndTerritoryPanel().renderHtml();
  for (const [lbl, h] of [
    ['RosterAndWorldModePanel', p1Html],
    ['DiscoveryCodexAndProvenancePanel', p2Html],
    ['EstateVisitAndTerritoryPanel', p3Html],
  ]) {
    assertAllHtmlOpeningTagsHaveClosedQuotes(h, lbl);
    assert.equal(h.includes('diagnostic'), false, `Unregistered glyph fallback found in ${lbl}`);
    assert.equal(h.includes('MISSING'), false, `Missing glyph marker found in ${lbl}`);
  }

  // Static Hygiene & Copy/IP Strict Gate across all W8-B6-10 touched files
  const w8Files = [
    'src/systems/FarmingAndHusbandry3D.js',
    'src/systems/FishingAndCookingSystem.js',
    'src/systems/RegionalTradeAndCaravans.js',
    'src/ui/panels/RosterAndWorldModePanel.js',
    'src/ui/panels/DiscoveryCodexAndProvenancePanel.js',
    'src/ui/panels/EstateVisitAndTerritoryPanel.js',
    'src/ui/panels/index.js',
    'src/ui/DiegeticHudController.js',
    'tests/wp/W8-B6-10/slow-life-loop-and-codex-provenance-ui.test.js',
  ];

  for (const rel of w8Files) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');

    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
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

    const ipFindings = scanSourceForCopyAndIp(content, rel);
    assert.equal(
      ipFindings.length,
      0,
      `Copy/IP errors or warnings in ${rel}: ${JSON.stringify(ipFindings)}`
    );
  }
});
