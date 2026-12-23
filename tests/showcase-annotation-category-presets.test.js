/**
 * @file tests/showcase-annotation-category-presets.test.js
 * Unit & integration verification for category-aware showcase feedback presets,
 * live context auto-capture (category, presetGroup, issueCodes, activeStyleVariant,
 * activeMotionClip, severity inference), and backwards compatibility with legacy
 * saved annotations.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ANNOTATION_PRESET_BY_CODE,
  ANNOTATION_PRESET_GROUPS,
  GENERAL_ANNOTATION_PRESETS,
  getPresetCountsByGroup,
  inferSeverityFromPresets,
  resolveAnnotationPresetGroupId,
  resolveAnnotationPresets,
  resolveIssueCodes,
} from '../src/dev/showcase/AnnotationCategoryPresets.js';
import {
  ANNOTATION_STORAGE_KEY,
  AnnotationStore,
  formatForAgentMarkdown,
} from '../src/dev/showcase/AnnotationStore.js';
import { AnnotationDock } from '../src/dev/showcase/AnnotationDock.js';
import { AssetMuseumViewer } from '../src/dev/assetViewerApp.js';
import { StageActionBarState } from '../src/dev/showcase/StageActionBar.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

function makeMemoryStorage() {
  const backing = new Map();
  return {
    backing,
    getItem(k) {
      return backing.has(String(k)) ? backing.get(String(k)) : null;
    },
    setItem(k, v) {
      backing.set(String(k), String(v));
    },
    removeItem(k) {
      backing.delete(String(k));
    },
  };
}

function toKebab(name) {
  return String(name).replace(/([A-Z])/g, '-$1').toLowerCase();
}

function decodeEntities(raw) {
  return String(raw || '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function createMiniDom(url = 'http://localhost/asset-viewer.html') {
  const parsedUrl = new URL(url);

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
    }
    add(...names) {
      for (const n of names) if (n) this._set.add(String(n));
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
      this.classList = new MiniClassList(this);
      this.style = {
        _props: new Map(),
        setProperty(k, v) {
          this._props.set(k, String(v));
        },
        removeProperty(k) {
          this._props.delete(k);
        },
      };
      this.dataset = new Proxy(
        {},
        {
          get: (_, key) => this._attrs.get(`data-${toKebab(key)}`),
          set: (_, key, val) => {
            this.setAttribute(`data-${toKebab(key)}`, String(val));
            return true;
          },
        }
      );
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
    get id() {
      return this._attrs.get('id') || '';
    }
    set id(val) {
      this.setAttribute('id', String(val));
    }
    get className() {
      return this._attrs.get('class') || '';
    }
    set className(val) {
      this.classList._syncFromString(val);
      this.classList._syncToAttr();
    }
    get hidden() {
      return this._hidden;
    }
    set hidden(val) {
      this._hidden = Boolean(val);
      if (this._hidden) this._attrs.set('hidden', '');
      else this._attrs.delete('hidden');
    }
    get textContent() {
      if (this.children.length === 0) return this._text;
      let out = this._text;
      for (const child of this.children) out += child.textContent;
      return out;
    }
    set textContent(val) {
      for (const c of this.children) c.parentNode = null;
      this.children = [];
      this._text = String(val ?? '');
      this._innerHTML = this._text;
    }
    get innerHTML() {
      return this._innerHTML;
    }
    set innerHTML(html) {
      for (const c of this.children) c.parentNode = null;
      this.children = [];
      this._text = '';
      this._innerHTML = String(html ?? '');
      parseHtmlInto(this, this._innerHTML, this.ownerDocument);
    }
    setAttribute(name, value) {
      const key = String(name);
      const str = String(value);
      this._attrs.set(key, str);
      if (key === 'class') this.classList._syncFromString(str);
      if (key === 'hidden') this._hidden = true;
      if (key === 'open') this.open = true;
    }
    getAttribute(name) {
      const key = String(name);
      return this._attrs.has(key) ? this._attrs.get(key) : null;
    }
    hasAttribute(name) {
      return this._attrs.has(String(name));
    }
    removeAttribute(name) {
      const key = String(name);
      this._attrs.delete(key);
      if (key === 'class') this.classList._syncFromString('');
      if (key === 'hidden') this._hidden = false;
      if (key === 'open') this.open = false;
    }
    appendChild(child) {
      if (!child) return child;
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) {
        this.children.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
    remove() {
      this.parentNode?.removeChild(this);
    }
    showModal() {
      this.open = true;
      this._attrs.set('open', '');
    }
    close() {
      if (!this.open) return;
      this.open = false;
      this._attrs.delete('open');
      this.dispatchEvent({ type: 'close', target: this });
    }
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(fn);
    }
    removeEventListener(type, fn) {
      this._listeners.get(type)?.delete(fn);
    }
    dispatchEvent(event) {
      const ev = typeof event === 'string' ? { type: event, target: this } : { ...event };
      if (!ev.target) ev.target = this;
      if (typeof ev.preventDefault !== 'function') ev.preventDefault = () => {};
      let cur = this;
      while (cur) {
        ev.currentTarget = cur;
        for (const fn of Array.from(cur._listeners.get(ev.type) || [])) {
          fn.call(cur, ev);
        }
        cur = ev.type === 'close' ? null : cur.parentNode;
      }
      return true;
    }
    click() {
      this.dispatchEvent({ type: 'click', target: this });
    }
    matches(selector) {
      return matchesSelector(this, selector);
    }
    closest(selector) {
      let cur = this;
      while (cur && cur.tagName) {
        if (matchesSelector(cur, selector)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    querySelectorAll(selector) {
      const results = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (matchesSelector(child, selector)) results.push(child);
          walk(child);
        }
      };
      walk(this);
      return results;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
  }

  function matchesSimple(el, part) {
    const clean = part.trim();
    if (!clean) return false;
    let rest = clean;
    const tagMatch = /^[a-zA-Z][a-zA-Z0-9-]*/.exec(rest);
    if (tagMatch) {
      if (el.tagName !== tagMatch[0].toUpperCase()) return false;
      rest = rest.slice(tagMatch[0].length);
    }
    while (rest.length > 0) {
      if (rest.startsWith('#')) {
        const m = /^#([^\s.#[]+)/.exec(rest);
        if (!m || el.id !== m[1]) return false;
        rest = rest.slice(m[0].length);
      } else if (rest.startsWith('.')) {
        const m = /^\.([^\s.#[]+)/.exec(rest);
        if (!m || !el.classList.contains(m[1])) return false;
        rest = rest.slice(m[0].length);
      } else if (rest.startsWith('[')) {
        const m = /^\[([^\s=\]]+)(?:=["']?([^"'\]]*)["']?)?\]/.exec(rest);
        if (!m) return false;
        const [, attr, expected] = m;
        if (expected === undefined) {
          if (!el.hasAttribute(attr)) return false;
        } else if (el.getAttribute(attr) !== expected) {
          return false;
        }
        rest = rest.slice(m[0].length);
      } else {
        return false;
      }
    }
    return true;
  }

  function matchesSelector(el, selector) {
    return String(selector)
      .split(',')
      .some((branch) => {
        const parts = branch.trim().split(/\s+/).filter(Boolean);
        if (!parts.length) return false;
        if (!matchesSimple(el, parts[parts.length - 1])) return false;
        let cur = el.parentElement;
        for (let i = parts.length - 2; i >= 0; i -= 1) {
          let found = false;
          while (cur) {
            if (matchesSimple(cur, parts[i])) {
              found = true;
              cur = cur.parentElement;
              break;
            }
            cur = cur.parentElement;
          }
          if (!found) return false;
        }
        return true;
      });
  }

  const VOID_TAGS = new Set(['INPUT', 'IMG', 'BR', 'HR', 'PATH', 'RECT', 'CIRCLE', 'LINE']);
  function parseHtmlInto(root, html, doc) {
    const stack = [root];
    const tokenRe = /<!--[\s\S]*?-->|<\/([a-zA-Z0-9-]+)\s*>|<([a-zA-Z0-9-]+)([^>]*?)(\/?)>|([^<]+)/g;
    let match;
    while ((match = tokenRe.exec(html))) {
      const parent = stack[stack.length - 1];
      if (match[1]) {
        const closing = match[1].toUpperCase();
        for (let i = stack.length - 1; i >= 1; i -= 1) {
          if (stack[i].tagName === closing) {
            stack.length = i;
            break;
          }
        }
      } else if (match[2]) {
        const el = doc.createElement(match[2]);
        const attrText = match[3] || '';
        const attrRe = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
        let am;
        while ((am = attrRe.exec(attrText))) {
          const val = am[2] ?? am[3] ?? am[4] ?? '';
          el.setAttribute(am[1], decodeEntities(val));
        }
        parent.appendChild(el);
        const selfClosing = Boolean(match[4]) || VOID_TAGS.has(el.tagName);
        if (!selfClosing) stack.push(el);
      } else if (match[5]) {
        const text = decodeEntities(match[5]);
        if (text) parent._text += text;
      }
    }
  }

  const doc = {
    documentElement: null,
    body: null,
    createElement(tag) {
      return new MiniElement(tag, doc);
    },
    getElementById(id) {
      return doc.body?.querySelector(`#${id}`) || null;
    },
    querySelector(sel) {
      return doc.documentElement?.querySelector(sel) || null;
    },
    querySelectorAll(sel) {
      return doc.documentElement?.querySelectorAll(sel) || [];
    },
  };
  doc.documentElement = new MiniElement('html', doc);
  doc.body = new MiniElement('body', doc);
  doc.documentElement.appendChild(doc.body);

  const win = {
    innerWidth: 390,
    innerHeight: 844,
    location: {
      href: parsedUrl.href,
      pathname: parsedUrl.pathname,
      search: parsedUrl.search,
      hash: parsedUrl.hash,
    },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
  };

  return { win, doc };
}

test('AnnotationCategoryPresets: all 16+ catalog categories & aliases resolve to rich presets', () => {
  const expectedMapping = {
    building: 'building',
    complex: 'building',
    creature: 'creature',
    fauna: 'creature',
    pet: 'creature',
    garment: 'garment',
    races_classes: 'garment',
    hair: 'garment',
    furnishing: 'prop',
    prop: 'prop',
    relic: 'prop',
    weapon_tool: 'weapon_tool',
    flora: 'nature',
    biome_wonder: 'nature',
    vessel: 'vessel',
    dish_tableware: 'dish_tableware',
    weather_curtain: 'general',
    narrative: 'general',
  };

  for (const [category, expectedGroup] of Object.entries(expectedMapping)) {
    const resolved = resolveAnnotationPresets(category);
    assert.equal(resolved.groupId, expectedGroup, `category "${category}" should map to "${expectedGroup}"`);
    assert.ok(resolved.primaryPresets.length >= 3, `category "${category}" should expose >= 3 primary presets`);
    assert.ok(resolved.badgeLabel.length > 0, `category "${category}" should have a badgeLabel`);
    if (expectedGroup === 'general') {
      assert.equal(resolved.hasSecondary, false);
      assert.equal(resolved.secondaryPresets.length, 0);
    } else {
      assert.equal(resolved.hasSecondary, true);
      assert.equal(resolved.secondaryPresets.length, GENERAL_ANNOTATION_PRESETS.length);
    }
  }

  // Domain + packId overrides for races_classes & hero avatar exemplars
  assert.equal(
    resolveAnnotationPresetGroupId({ category: 'creature', domain: 'races_classes', packId: 'pack_c7_race_facial_expressions' }),
    'garment'
  );
  assert.equal(
    resolveAnnotationPresetGroupId({ category: 'prop', domain: 'fauna', subCategory: 'avatar_hero_exemplar', packId: 'pack_hero_avatar_exemplars' }),
    'garment'
  );

  // Legacy Chinese category labels from old saved annotations also resolve cleanly
  assert.equal(resolveAnnotationPresetGroupId('主城/公共'), 'building');
  assert.equal(resolveAnnotationPresetGroupId('室内店铺'), 'building');
  assert.equal(resolveAnnotationPresetGroupId('自然动物'), 'creature');
  assert.equal(resolveAnnotationPresetGroupId('衣橱披风'), 'garment');
  assert.equal(resolveAnnotationPresetGroupId('庄园家具'), 'prop');
  assert.equal(resolveAnnotationPresetGroupId('武器工具'), 'weapon_tool');
  assert.equal(resolveAnnotationPresetGroupId('植被作物'), 'nature');
  assert.equal(resolveAnnotationPresetGroupId('航海舰船'), 'vessel');
  assert.equal(resolveAnnotationPresetGroupId('美食宴席'), 'dish_tableware');
  assert.equal(resolveAnnotationPresetGroupId('水雾气象'), 'general');
});

test('AnnotationCategoryPresets: all required building, creature, and category-specific issue codes exist with exact defaults', () => {
  const counts = getPresetCountsByGroup();
  assert.deepEqual(counts, {
    building: 9,
    creature: 9,
    garment: 7,
    prop: 6,
    weapon_tool: 4,
    nature: 4,
    vessel: 4,
    dish_tableware: 3,
    general: 4,
  });

  // Verify every user-requested building issue code & severity
  const requiredBuilding = {
    bld_no_entrance: 'P0',
    bld_solid_window: 'P1',
    bld_glass_offset: 'P0',
    bld_unexpected_hole: 'P0',
    bld_flag_misplaced: 'P1',
    bld_door_pillar_overlap: 'P0',
    bld_legacy_static_water: 'P0',
    bld_ungrounded_or_floating: 'P0',
    bld_coarse_or_flat: 'P1',
  };
  for (const [code, sev] of Object.entries(requiredBuilding)) {
    const preset = ANNOTATION_PRESET_BY_CODE[code];
    assert.ok(preset, `missing building preset ${code}`);
    assert.equal(preset.groupId, 'building');
    assert.equal(preset.severity, sev, `${code} severity`);
  }

  // Verify every user-requested creature issue code & severity
  const requiredCreature = {
    cre_eye_detached: 'P0',
    cre_eye_back_gap: 'P0',
    cre_double_eyes: 'P0',
    cre_eye_color_style: 'P1',
    cre_body_proportion: 'P0',
    cre_ellipsoid_blob: 'P0',
    cre_motion_joint_break: 'P0',
    cre_motion_clip_weird: 'P1',
    cre_oral_or_floating: 'P0',
  };
  for (const [code, sev] of Object.entries(requiredCreature)) {
    const preset = ANNOTATION_PRESET_BY_CODE[code];
    assert.ok(preset, `missing creature preset ${code}`);
    assert.equal(preset.groupId, 'creature');
    assert.equal(preset.severity, sev, `${code} severity`);
  }

  // Disambiguate shared label `遗留历史静态水体` by preset group
  assert.deepEqual(
    resolveIssueCodes({ tags: ['遗留历史静态水体'], groupId: 'building' }),
    ['bld_legacy_static_water']
  );
  assert.deepEqual(
    resolveIssueCodes({ tags: ['遗留历史静态水体'], groupId: 'prop' }),
    ['prop_legacy_static_water']
  );

  // Severity inference picks highest priority (P0 > P1 > P2)
  assert.equal(inferSeverityFromPresets(['wpn_flat_material']), 'P2');
  assert.equal(inferSeverityFromPresets(['wpn_flat_material', 'wpn_grip_unclear']), 'P1');
  assert.equal(inferSeverityFromPresets(['wpn_flat_material', 'wpn_detached_parts']), 'P0');
  assert.equal(inferSeverityFromPresets([]), 'P1');
});

test('AnnotationDock: switches category presets dynamically, infers severity with override, supports 1-click save, and round-trips context', () => {
  const { win, doc } = createMiniDom('http://localhost/asset-viewer.html?asset=c1_civic_hall');
  const storage = makeMemoryStorage();
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  globalThis.window = win;
  globalThis.document = doc;

  try {
    const store = new AnnotationStore({
      storage,
      dispatchedRegistry: { schemaVersion: 1, batches: [] },
    });

    let activeTarget = {
      targetType: 'asset',
      targetId: 'c1_civic_sample_guild',
      targetName: '晨星商栈',
      packId: 'pack_c1_buildings_civic_landmarks',
      category: 'building',
      assetCategory: 'building',
      domain: 'buildings_civic',
      activeStyleVariant: 'v2',
      activeMotionClip: null,
      context: {
        craft: 'v3_mastercraft',
        lighting: '白昼工坊',
        viewPreset: '外观',
        url: './asset-viewer.html?asset=c1_civic_sample_guild&variant=v2&spin=0',
        page: 'asset-viewer',
      },
    };

    const dock = new AnnotationDock({
      mode: 'asset',
      store,
      getTargetContext: () => activeTarget,
    }).mount();

    // 1. Building target shows building badge + 9 building presets + collapsed general toggle
    dock.openSheet('compose');
    const badge = dock.dialogEl.querySelector('[data-ad-slot="category-badge"]');
    assert.equal(badge.hidden, false);
    assert.equal(badge.textContent, '建筑问题');
    const buildingChips = dock.dialogEl.querySelectorAll('[data-ad-slot="tag-grid"] [data-ad-code]');
    assert.equal(buildingChips.length, 9);

    const generalGrid = dock.dialogEl.querySelector('[data-ad-slot="general-tag-grid"]');
    assert.equal(generalGrid.hidden, true);
    dock.dialogEl.querySelector('[data-ad-action="toggle-general-tags"]').click();
    assert.equal(generalGrid.hidden, false);
    assert.equal(generalGrid.querySelectorAll('[data-ad-code]').length, 4);

    // 2. Click P1 chip -> P1, then P0 chip -> auto-upgrades to P0; 1-click save with empty note works
    const solidWinChip = dock.dialogEl.querySelector('[data-ad-code="bld_solid_window"]');
    const noEntranceChip = dock.dialogEl.querySelector('[data-ad-code="bld_no_entrance"]');
    const variantChip = dock.dialogEl.querySelector('[data-ad-code="gen_variant_issue"]');
    assert.ok(solidWinChip && noEntranceChip && variantChip);

    solidWinChip.click();
    assert.equal(dock.draftSeverity, 'P1');
    noEntranceChip.click();
    assert.equal(dock.draftSeverity, 'P0');
    variantChip.click();

    const generalCount = dock.dialogEl.querySelector('[data-ad-slot="general-toggle-count"]');
    assert.equal(generalCount.hidden, false);
    assert.equal(generalCount.textContent, '1');

    // Save with zero typed note!
    dock.dialogEl.querySelector('[data-ad-action="save-primary"]').click();
    const savedBuilding = store.list().find((r) => r.targetId === 'c1_civic_sample_guild');
    assert.ok(savedBuilding);
    assert.equal(savedBuilding.category, 'building');
    assert.equal(savedBuilding.presetGroup, 'building');
    assert.equal(savedBuilding.severity, 'P0');
    assert.equal(savedBuilding.activeStyleVariant, 'v2');
    assert.equal(savedBuilding.activeMotionClip, null);
    assert.deepEqual(savedBuilding.issueCodes, [
      'bld_solid_window',
      'bld_no_entrance',
      'gen_variant_issue',
    ]);
    assert.deepEqual(savedBuilding.tags, [
      '窗户实体 / 纯黑无采光',
      '没有入口 / 门洞封死',
      '双变体 V1/V2 异常',
    ]);

    // 3. Switch to creature target with active motion clip `gallop_bound`
    activeTarget = {
      targetType: 'asset',
      targetId: 'c5_fau_forest_spotted_deer',
      targetName: '林鹿',
      packId: 'pack_c2_fauna_natural_wildlife',
      category: 'fauna',
      assetCategory: 'fauna',
      domain: 'fauna',
      activeStyleVariant: 'v1',
      activeMotionClip: 'gallop_bound',
      activeMotionLabel: '奔袭',
      context: {
        craft: 'v3_mastercraft',
        lighting: '白昼工坊',
        viewPreset: '奔袭',
        url: './asset-viewer.html?asset=c5_fau_forest_spotted_deer&spin=0',
        page: 'asset-viewer',
      },
    };
    dock.openSheet('compose');
    assert.equal(badge.textContent, '生物问题');
    assert.equal(
      dock.dialogEl.querySelectorAll('[data-ad-slot="tag-grid"] [data-ad-code]').length,
      9
    );

    // User manually overrides severity to P2, then clicks a P0 chip -> user override sticks!
    dock.dialogEl.querySelector('[data-severity="P2"]').click();
    assert.equal(dock.draftSeverity, 'P2');
    dock.dialogEl.querySelector('[data-ad-code="cre_eye_back_gap"]').click();
    dock.dialogEl.querySelector('[data-ad-code="cre_motion_clip_weird"]').click();
    assert.equal(dock.draftSeverity, 'P2', 'explicit user severity selection must not be overwritten');

    dock.dialogEl.querySelector('[data-ad-action="save-primary"]').click();
    const savedCreature = store.list().find((r) => r.targetId === 'c5_fau_forest_spotted_deer');
    assert.ok(savedCreature);
    assert.equal(savedCreature.category, 'fauna');
    assert.equal(savedCreature.presetGroup, 'creature');
    assert.equal(savedCreature.severity, 'P2');
    assert.equal(savedCreature.activeStyleVariant, 'v1');
    assert.equal(savedCreature.activeMotionClip, 'gallop_bound');
    assert.deepEqual(savedCreature.issueCodes, ['cre_eye_back_gap', 'cre_motion_clip_weird']);

    // 4. Reload from localStorage + export/import JSON + Agent Markdown handoff round-trip
    const reloadedStore = new AnnotationStore({
      storage,
      dispatchedRegistry: { schemaVersion: 1, batches: [] },
    });
    const reloadedCreature = reloadedStore.getById(savedCreature.id);
    assert.deepEqual(reloadedCreature.issueCodes, ['cre_eye_back_gap', 'cre_motion_clip_weird']);
    assert.equal(reloadedCreature.activeMotionClip, 'gallop_bound');
    assert.equal(reloadedCreature.activeStyleVariant, 'v1');
    assert.equal(reloadedCreature.presetGroup, 'creature');

    const exportedJson = reloadedStore.exportJson({ onlyOpen: true, pretty: true });
    const parsedExport = JSON.parse(exportedJson);
    assert.equal(parsedExport.count, 2);

    const importTargetStore = new AnnotationStore({
      storage: makeMemoryStorage(),
      dispatchedRegistry: { schemaVersion: 1, batches: [] },
    });
    const importRes = importTargetStore.importJson(exportedJson);
    assert.equal(importRes.added, 2);
    const importedCreature = importTargetStore.getById(savedCreature.id);
    assert.equal(importedCreature.activeMotionClip, 'gallop_bound');
    assert.equal(importedCreature.activeStyleVariant, 'v1');
    assert.deepEqual(importedCreature.issueCodes, ['cre_eye_back_gap', 'cre_motion_clip_weird']);

    const md = formatForAgentMarkdown(importTargetStore.list(), { onlyOpen: true });
    assert.ok(md.includes('clip=gallop_bound'), 'Agent markdown should pin activeMotionClip');
    assert.ok(md.includes('variant=v2'), 'Agent markdown should include activeStyleVariant');
    assert.ok(md.includes('bld_no_entrance'), 'Agent markdown should include canonical issue code');
    assert.ok(md.includes('cre_motion_clip_weird'), 'Agent markdown should include creature motion code');

    // 5. Fallback general category (`weather_curtain`) renders general presets directly with no duplicate toggle
    activeTarget = {
      targetType: 'asset',
      targetId: 'c1_weather_rain_curtain',
      targetName: '细雨帷幕',
      packId: 'pack_c1_weather_curtains',
      category: 'weather_curtain',
      assetCategory: 'weather_curtain',
      domain: 'weather_curtains',
      context: { page: 'asset-viewer', url: './asset-viewer.html?asset=c1_weather_rain_curtain' },
    };
    dock.openSheet('compose');
    assert.equal(badge.textContent, '通用问题');
    assert.equal(dock.dialogEl.querySelector('[data-ad-slot="general-tags-wrap"]').hidden, true);
    assert.equal(
      dock.dialogEl.querySelectorAll('[data-ad-slot="tag-grid"] [data-ad-code]').length,
      4
    );

    dock.dispose();
    store.dispose();
    reloadedStore.dispose();
    importTargetStore.dispose();
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});

test('AssetMuseumViewer.getAnnotationContext: auto-captures category, activeStyleVariant, and activeMotionClip', () => {
  // 1. Animated creature with active StageActionBar clip `sleep`
  const stageState = new StageActionBarState();
  stageState.configure({
    mode: 'actions',
    items: [
      { id: 's0', label: '待机', clipKey: 'idle' },
      { id: 's1', label: '休息', clipKey: 'sleep' },
      { id: 's2', label: '奔袭', clipKey: 'gallop_bound' },
    ],
    initialIndex: 1,
    canPause: true,
  });

  const mockCreatureViewer = {
    currentItem: {
      packId: 'pack_c2_fauna_natural_wildlife',
      domain: 'fauna',
      craftTier: 'v3_mastercraft',
      entry: {
        id: 'c5_fau_forest_spotted_deer',
        name: '林鹿',
        category: 'fauna',
        styleVariants: { v1: { id: 'c5_fau_forest_spotted_deer' }, v2: { id: 'c5_fau_forest_spotted_deer_v2' } },
      },
    },
    currentIndex: 0,
    filteredEntries: [{ entry: { id: 'c5_fau_forest_spotted_deer' } }],
    lightPresetIdx: 0,
    activeStyleVariant: 'v2',
    activeViewPreset: '休息',
    activeClip: 'sleep',
    _activeCombatSetId: null,
    _motionStageV2: { getActiveClip: () => 'sleep' },
    activeBuiltHandle: { animate: () => {} },
    stageActionBar: { state: stageState },
    yaw: 0.5,
    pitch: 0.2,
    distance: 4.0,
    audit12Mode: false,
  };

  const creatureCtx = AssetMuseumViewer.prototype.getAnnotationContext.call(mockCreatureViewer);
  assert.equal(creatureCtx.category, 'fauna');
  assert.equal(creatureCtx.assetCategory, 'fauna');
  assert.equal(creatureCtx.domain, 'fauna');
  assert.equal(creatureCtx.activeStyleVariant, 'v2');
  assert.equal(creatureCtx.activeMotionClip, 'sleep');
  assert.equal(creatureCtx.context.activeMotionClip, 'sleep');
  assert.equal(creatureCtx.context.activeStyleVariant, 'v2');

  // 2. Static single-variant building: activeMotionClip and activeStyleVariant must be null
  const viewStageState = new StageActionBarState();
  viewStageState.configure({
    mode: 'views',
    items: [{ id: 'v0', label: '外观' }, { id: 'v1', label: '一层剖切' }],
    initialIndex: 0,
    canPause: false,
  });

  const mockBuildingViewer = {
    currentItem: {
      packId: 'pack_c1_buildings_civic_landmarks',
      domain: 'buildings_civic',
      craftTier: 'v3_mastercraft',
      entry: {
        id: 'c1_civic_sample_tower',
        name: '钟塔',
        category: 'building',
      },
    },
    currentIndex: 0,
    filteredEntries: [{ entry: { id: 'c1_civic_sample_tower' } }],
    lightPresetIdx: 0,
    activeStyleVariant: 'v1',
    activeViewPreset: '外观',
    activeClip: 'idle',
    _activeCombatSetId: null,
    _motionStageV2: null,
    activeBuiltHandle: {},
    stageActionBar: { state: viewStageState },
    yaw: 1.0,
    pitch: 0.3,
    distance: 15.0,
    audit12Mode: false,
  };

  const buildingCtx = AssetMuseumViewer.prototype.getAnnotationContext.call(mockBuildingViewer);
  assert.equal(buildingCtx.category, 'building');
  assert.equal(buildingCtx.activeStyleVariant, null);
  assert.equal(buildingCtx.activeMotionClip, null);
  assert.equal('activeMotionClip' in buildingCtx.context, false);
  assert.equal('activeStyleVariant' in buildingCtx.context, false);
});

test('Backwards compatibility: legacy batch annotations load without data loss and preserve legacy tags on edit', () => {
  const batch3 = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'docs/review_annotations/batch_20261216_03.json'), 'utf8')
  );
  const storage = makeMemoryStorage();
  storage.setItem(
    ANNOTATION_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      updatedAt: '2026-12-16T15:05:00Z',
      annotations: batch3.annotations,
    })
  );

  const store = new AnnotationStore({
    storage,
    dispatchedRegistry: { schemaVersion: 1, batches: [] },
  });
  assert.equal(store.count(), batch3.annotations.length);

  // Legacy building record `ann_mxq866d2_qyxiw` with legacy tag `焊死/缺交互` stays intact
  const legacyTagged = store.getById('ann_mxq866d2_qyxiw');
  assert.ok(legacyTagged);
  assert.equal(legacyTagged.category, '主城/公共');
  assert.equal(legacyTagged.presetGroup, 'building');
  assert.deepEqual(legacyTagged.tags, ['焊死/缺交互']);
  assert.deepEqual(legacyTagged.issueCodes, []);
  assert.equal(legacyTagged.activeStyleVariant, null);
  assert.equal(legacyTagged.activeMotionClip, null);

  // Editing legacy record inside AnnotationDock keeps its legacy tag rendered & pressed
  const { win, doc } = createMiniDom();
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  globalThis.window = win;
  globalThis.document = doc;
  try {
    const dock = new AnnotationDock({ mode: 'asset', store }).mount();
    dock.openSheet('ledger');
    const editBtn = dock.dialogEl.querySelector(
      `[data-row-action="edit"][data-record-id="${legacyTagged.id}"]`
    );
    assert.ok(editBtn);
    editBtn.click();

    const preservedChip = dock.dialogEl.querySelector('[data-ad-tag="焊死/缺交互"]');
    assert.ok(preservedChip, 'legacy tag chip must stay visible when editing old record');
    assert.equal(preservedChip.getAttribute('aria-pressed'), 'true');
    dock.dispose();
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }

  store.dispose();
});

test('Text hygiene: zero spaced middle dots and zero emojis in annotation preset modules', () => {
  const files = [
    'src/dev/showcase/AnnotationCategoryPresets.js',
    'src/dev/showcase/AnnotationDock.js',
    'src/dev/showcase/AnnotationStore.js',
  ];
  const emojiRe = /\p{Extended_Pictographic}/u;

  for (const rel of files) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(content.includes(' \u00b7 '), false, `${rel} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(content), false, `${rel} must not contain emojis`);
  }
});
