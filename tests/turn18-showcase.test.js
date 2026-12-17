/**
 * @file tests/turn18-showcase.test.js
 * Turn 18 WP-18O focused verification suite:
 *   1. Versionless capability labels & readable pack names (preserving internal craftTier/packId/URLs)
 *   2. Static & dynamic import boundary isolation (zero direct world/ imports in viewer & backdrop loader)
 *   3. Build-time vs fallback capability parity driven by replacementSystem & real adapters
 *   4. Stale catalog index schema detection & cache invalidation
 *   5. Default visibility (live weather visible, static replacement stubs hidden) & deep-link notice
 *   6. Reference exemplar: thermal preview (cold rain <-> hearthside, source, expiry, steam, eat -> independent warmth)
 *   7. Reference exemplar: window opening (unblocked vs blocked sweep), wind drive, deferred metadata gap
 *   8. Reference exemplar: live weather preview switch/pause/dispose & wearable try-on / gap
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  CAPABILITY_FILTER_OPTIONS,
  CAPABILITY_FLAGS,
  PREVIEW_CAPABILITY_SCHEMA_VERSION,
  capabilitiesFromFlags,
  classifyEntryCapabilities,
  describeHiddenReplacement,
  formatCraftTierLabel,
  formatPackDisplayName,
  formatPrimaryCapabilityBadge,
  hasLiveWeatherAdapter,
  isHiddenReplacement,
  matchesCapabilityFilter,
} from '../src/dev/showcase/PreviewCapabilities.js';
import {
  CATALOG_INDEX_SCHEMA_VERSION,
  decodeCatalogIndex,
  inspectCatalogIndexPayload,
  isCatalogIndexCurrent,
  loadPrebuiltCatalogIndex,
} from '../src/dev/showcase/CatalogIndexClient.js';
import {
  SHOWCASE_INDEX_SCHEMA_VERSION,
  buildCatalogIndex,
  encodeCatalogIndex,
} from '../scripts/build/showcase-index.mjs';
import { attachThermalPreview, THERMAL_ENVIRONMENT_PRESETS } from '../src/dev/showcase/ThermalPreview.js';
import { attachMechanismPreview } from '../src/dev/showcase/MechanismPreview.js';
import { buildWeatherPreview, supportsWeatherPreview } from '../src/dev/showcase/WeatherPreview.js';
import { VirtualAssetList } from '../src/dev/showcase/VirtualAssetList.js';
import {
  AssetMuseumViewer,
  CRAFT_FILTER_OPTIONS,
  convertHandleToThreeGroup,
  filterCatalogItems,
  parseViewerUrlParams,
} from '../src/dev/assetViewerApp.js';
import { KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { packSources, readDescriptor, selectSources } from '../src/core/asset_runtime/PackSources.js';
import { buildWearablePreview } from '../src/avatar/WearablePreview.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { buildMinerLanternBrassHelm } from '../src/content/packs/cultures/commonwealth_copperanvil/mastercraftPart1.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function makeFakeElement(tag, ownerDocument) {
  const classes = new Set();
  const attrs = new Map();
  const listeners = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    ownerDocument,
    parentNode: null,
    children: [],
    style: {},
    dataset: {},
    hidden: false,
    open: false,
    checked: false,
    value: '',
    tabIndex: 0,
    type: '',
    textContent: '',
    innerHTML: '',
    title: '',
    scrollTop: 0,
    clientHeight: 400,
    get childElementCount() {
      return el.children.length;
    },
    get className() {
      return Array.from(classes).join(' ');
    },
    set className(val) {
      classes.clear();
      for (const part of String(val || '').split(/\s+/).filter(Boolean)) classes.add(part);
    },
    classList: {
      add(...names) {
        for (const n of names) classes.add(n);
      },
      remove(...names) {
        for (const n of names) classes.delete(n);
      },
      toggle(name, force) {
        if (force === undefined) {
          if (classes.has(name)) {
            classes.delete(name);
            return false;
          }
          classes.add(name);
          return true;
        }
        if (force) classes.add(name);
        else classes.delete(name);
        return Boolean(force);
      },
      contains(name) {
        return classes.has(name);
      },
    },
    appendChild(child) {
      child.parentNode = el;
      el.children.push(child);
      return child;
    },
    replaceChildren(...nodes) {
      for (const c of el.children) c.parentNode = null;
      el.children = [];
      for (const n of nodes) {
        if (n?.isFragment) {
          for (const fc of n.children) el.appendChild(fc);
        } else if (n) {
          el.appendChild(n);
        }
      }
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    removeAttribute(k) {
      attrs.delete(k);
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(event) {
      const set = listeners.get(event.type);
      if (!set) return;
      for (const fn of set) fn(event);
    },
    click() {
      if (typeof el.onclick === 'function') el.onclick();
      el.dispatchEvent({ type: 'click', target: el, currentTarget: el });
    },
    contains(other) {
      let cur = other;
      while (cur) {
        if (cur === el) return true;
        cur = cur.parentNode;
      }
      return false;
    },
    closest() {
      return null;
    },
    getBoundingClientRect() {
      return { height: 44, width: 240, top: 0, left: 0 };
    },
    scrollIntoView() {},
    remove() {
      el.parentNode = null;
    },
  };
  return el;
}

function makeFakeDocument() {
  const byId = new Map();
  const doc = {
    createElement(tag) {
      return makeFakeElement(tag, doc);
    },
    createDocumentFragment() {
      return {
        isFragment: true,
        children: [],
        appendChild(c) {
          this.children.push(c);
          return c;
        },
      };
    },
    register(id, tag = 'div') {
      const el = makeFakeElement(tag, doc);
      byId.set(id, el);
      return el;
    },
    getElementById(id) {
      return byId.get(id) || null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  };
  return doc;
}

function makeDishConverted() {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.08, 0.2),
    new THREE.MeshBasicMaterial()
  );
  mesh.position.y = 0.04;
  group.add(mesh);
  let disposed = 0;
  return {
    group,
    isDataOnly: false,
    get disposeCount() {
      return disposed;
    },
    dispose() {
      disposed += 1;
      mesh.geometry.dispose();
      mesh.material.dispose();
    },
  };
}

test('import boundaries keep world/ out of viewer and backdrop loader, and keep adapters free of generators/sessions/packs', () => {
  const viewerSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/assetViewerApp.js'), 'utf8');
  const backdropSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/GalleryBackdropDiorama.js'), 'utf8');
  const capSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/PreviewCapabilities.js'), 'utf8');

  for (const [label, src] of [
    ['src/dev/assetViewerApp.js', viewerSrc],
    ['src/dev/showcase/GalleryBackdropDiorama.js', backdropSrc],
  ]) {
    const clean = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.equal(
      /(?:from\s+|import\s*\(\s*)['"][^'"]*\/world\//.test(clean),
      false,
      `${label} must not statically or dynamically import any world/ module`
    );
  }
  assert.ok(
    viewerSrc.includes('backdropDiorama?.applyExhibitClearance(size)'),
    'assetViewerApp.js must preserve applyExhibitClearance(size)'
  );

  assert.equal(/(?:from\s+|import\s*\(\s*)['"]three['"]/.test(capSrc), false);
  assert.equal(/(?:from\s+|import\s*\(\s*)['"][^'"]*(?:\/world\/|\/app\/|\/engine\/|\/avatar\/|content\/packs)/.test(capSrc), false);

  for (const rel of [
    'src/dev/showcase/ThermalPreview.js',
    'src/dev/showcase/WeatherPreview.js',
    'src/dev/showcase/ExpressionPreview.js',
    'src/dev/showcase/MechanismPreview.js',
  ]) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(
      /MacroWorldGraph|UnifiedOpenWorldDirector|WorldSession|content\/packs|src\/main\.js/.test(src),
      false,
      `${rel} must not pull generators, sessions, or full packs`
    );
  }
});

test('versionless capability labels, legacy filter/URL compatibility, and readable pack names across all manifest packs', () => {
  const versionRe = /\bv[123]\b/i;
  for (const opt of CRAFT_FILTER_OPTIONS) {
    assert.equal(versionRe.test(opt.label), false, `Craft label must not contain version token: ${opt.label}`);
  }
  assert.deepEqual(
    CRAFT_FILTER_OPTIONS.map((o) => o.id),
    ['all', 'v3_mastercraft', 'v2_sculpted', 'v1_legacy']
  );
  for (const opt of CAPABILITY_FILTER_OPTIONS) {
    assert.equal(versionRe.test(opt.label), false, `Capability label must not contain version token: ${opt.label}`);
  }
  for (const tier of ['v3_mastercraft', 'v2_sculpted', 'v1_legacy']) {
    assert.equal(versionRe.test(formatCraftTierLabel(tier)), false);
    assert.equal(versionRe.test(formatCraftTierLabel(tier, { short: true })), false);
  }

  // Legacy URL aliases + new capability & advanced params
  assert.equal(parseViewerUrlParams('?craft=v3').craft, 'v3_mastercraft');
  assert.equal(parseViewerUrlParams('?craft=v2').craft, 'v2_sculpted');
  assert.equal(parseViewerUrlParams('?craft=v1').craft, 'v1_legacy');
  const parsed = parseViewerUrlParams('?capability=weather&showReplaced=1&showTech=1');
  assert.equal(parsed.capability, 'weather');
  assert.equal(parsed.showReplaced, true);
  assert.equal(parsed.showTechnicalIds, true);
  assert.equal(parseViewerUrlParams('?capability=unknown_cap').capability, null);
  assert.equal(parseViewerUrlParams('?advanced=1').showReplaced, true);

  // Check asset-viewer.html default visible text contains no v1/v2/v3 version wording
  const html = fs.readFileSync(path.join(REPO_ROOT, 'asset-viewer.html'), 'utf8');
  const body = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
  const visibleText = body.replace(/<[^>]+>/g, ' ');
  assert.equal(/\bv[123]\b/i.test(visibleText), false, 'asset-viewer.html visible body text must not expose v1/v2/v3');
  assert.equal(/v[123]_(?:legacy|sculpted|mastercraft)/i.test(visibleText), false);
  assert.ok(html.includes('id="capability-select"'));
  assert.ok(html.includes('id="advanced-settings"'));
  assert.ok(html.includes('id="toggle-show-replaced"'));
  assert.ok(html.includes('id="toggle-show-tech-ids"'));
  assert.ok(html.includes('id="hidden-entry-banner"'));

  // All enabled packs in manifest.json map to unique, clean names without raw pack_c* prefixes
  const manifest = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/content/packs/manifest.json'), 'utf8'));
  const enabled = manifest.packs.filter((p) => p.enabled !== false);
  const seen = new Set();
  for (const rec of enabled) {
    const clean = formatPackDisplayName(rec.packId);
    assert.ok(clean.length >= 2, `Empty pack display name for ${rec.packId}`);
    assert.equal(/^pack_c\d+_/i.test(clean), false, `Raw pack_c prefix leaked: ${clean}`);
    assert.equal(clean.startsWith('pack_'), false, `Raw pack_ prefix leaked: ${clean}`);
    assert.equal(seen.has(clean), false, `Duplicate pack display name "${clean}" for ${rec.packId}`);
    seen.add(clean);
    assert.equal(formatPackDisplayName(rec.packId, { showTechnical: true }), rec.packId);
  }
  // Unknown future pack falls back without leaking pack_c prefix or version token
  const fallbackName = formatPackDisplayName('pack_c99_culture_star_harbor_v2');
  assert.equal(/^pack_c/i.test(fallbackName), false);
  assert.equal(/\bv2\b/i.test(fallbackName), false);
});

test('capability classification matches real adapter inputs, hides static stubs, and aligns build-time index with fallback', async () => {
  assert.equal(SHOWCASE_INDEX_SCHEMA_VERSION, PREVIEW_CAPABILITY_SCHEMA_VERSION);
  assert.equal(CATALOG_INDEX_SCHEMA_VERSION, PREVIEW_CAPABILITY_SCHEMA_VERSION);

  // Synthetic entries exercising baseClass/category/adapter checks (not name guessing)
  const samplePacks = [
    {
      packId: 'pack_c1_weather_curtains_volumetric',
      domain: 'weather_curtains',
      entries: [
        {
          id: 'c1_weather_valid',
          name: '樱风幕',
          category: 'weather_curtain',
          tier: 2,
          hasBakedAO: true,
          hasBuildVisual: true,
          createInstance: () => ({
            particleCurtainSpec: { morphology: 'sakura_petals', maxParticleCount: 400 },
            windVectorSpec: { dirX: 1, dirY: 0, dirZ: 0, baseWindSpeedMps: 2, gustAmplitudeMps: 0.5, gustFrequencyHz: 0.2 },
          }),
          tags: [],
        },
        {
          id: 'c1_weather_broken_no_instance',
          name: '缺失配置幕',
          category: 'weather_curtain',
          tier: 0,
          hasBakedAO: false,
          hasBuildVisual: true,
          tags: [],
        },
      ],
    },
    {
      packId: 'pack_c7_water_cascade_weather_recipes',
      domain: 'weather_curtains',
      entries: [
        {
          id: 'c7_atmo_water_sample',
          name: '溪流配方',
          category: 'weather_curtain',
          recipeFamily: 'water_flow',
          waterFlowRecipe: { waterOpticalDepthM: 1.2 },
          tier: 2,
          hasBakedAO: true,
          hasBuildVisual: true,
          tags: [],
        },
      ],
    },
    {
      packId: 'pack_c3_culture_astral_monastic_order',
      domain: 'cultures',
      entries: [
        {
          id: 'c3_as_weather_zenith_meteor_mana_curtain',
          name: '天顶流星幕',
          category: 'weather_curtain',
          baseClass: 'VolumetricWeatherCurtainProfileBase',
          tier: 2,
          hasBakedAO: true,
          hasBuildVisual: true,
          createInstance: () => ({
            particleCurtainSpec: { morphology: 'mana_aurora_spores', maxParticleCount: 800 },
            windVectorSpec: { dirX: 0.5, dirY: 0, dirZ: 0.5, baseWindSpeedMps: 2, gustAmplitudeMps: 0.5, gustFrequencyHz: 0.2 },
          }),
          tags: [],
        },
      ],
    },
    {
      packId: 'pack_c1_settlement_layouts_landmarks',
      domain: 'settlement_layouts',
      entries: [
        {
          // Name gives NO hint; only baseClass reveals replacementSystem === 'polity_ui'
          id: 'plain_banner_record',
          name: '普通徽记',
          category: 'prop',
          baseClass: 'PolityNationArchetype',
          tier: 1,
          hasBakedAO: true,
          hasBuildVisual: false,
          tags: [],
        },
        {
          id: 'deferred_drawer_prop',
          name: '待拆抽屉柜',
          category: 'furnishing',
          articulationMetadata: [{ id: 'drawer_0', node: 'drawer_0' }],
          tier: 2,
          hasBakedAO: true,
          hasBuildVisual: true,
          tags: [],
        },
      ],
    },
  ];

  // Verify build-time encoded flags match direct classifyEntryCapabilities (fallback)
  const expectedById = new Map();
  for (const p of samplePacks) {
    for (const e of p.entries) {
      const raw = classifyEntryCapabilities(p.packId, e, { hasBakedAO: e.hasBakedAO });
      expectedById.set(e.id, capabilitiesFromFlags(raw.flags, raw.replacementSystem));
    }
  }

  const encoded = encodeCatalogIndex(samplePacks, { probed: true });
  assert.equal(encoded.stats.liveWeatherCount, 3);
  assert.equal(encoded.stats.hiddenReplacementCount, 2); // broken weather + polity_ui
  assert.equal(encoded.stats.visibleEntryCount, 4);

  const decoded = decodeCatalogIndex(encoded.payload, []);
  assert.ok(decoded);
  for (const item of decoded.items) {
    const exp = expectedById.get(item.entry.id);
    assert.equal(item.capabilityFlags, exp.flags, `Flags mismatch for ${item.entry.id}`);
    assert.equal(item.replacementSystem, exp.replacementSystem, `System mismatch for ${item.entry.id}`);
    assert.equal(item.hasLiveWeather, exp.hasLiveWeather);
    assert.equal(item.hiddenByDefault, exp.hiddenByDefault);
    assert.equal(/\bv[123]\b/i.test(formatPrimaryCapabilityBadge(item).label), false);
  }

  // Deferred metadata is NOT flagged as interactive MECHANISM
  const deferred = decoded.items.find((x) => x.entry.id === 'deferred_drawer_prop');
  assert.equal((deferred.capabilityFlags & CAPABILITY_FLAGS.MECHANISM) !== 0, false);
  assert.equal((deferred.capabilityFlags & CAPABILITY_FLAGS.DEFERRED_MECHANISM) !== 0, true);
  assert.equal(matchesCapabilityFilter(deferred, 'mechanism'), false);
  assert.equal(matchesCapabilityFilter(deferred, 'static'), true);

  // Name-agnostic baseClass polity_ui stub is hidden by default and preserves exact system label
  const polity = decoded.items.find((x) => x.entry.id === 'plain_banner_record');
  assert.equal(isHiddenReplacement(polity), true);
  assert.equal(polity.replacementSystem, 'polity_ui');
  assert.equal(describeHiddenReplacement(polity).label, '政体与势力界面');

  // Filtering: default hides stubs, keeps live weather; advanced reveals stubs
  const defaultVisible = filterCatalogItems(decoded.items);
  assert.equal(defaultVisible.length, 4);
  assert.equal(defaultVisible.some((x) => x.entry.id === 'plain_banner_record'), false);
  assert.equal(defaultVisible.some((x) => x.entry.id === 'c1_weather_broken_no_instance'), false);
  assert.equal(defaultVisible.some((x) => x.entry.id === 'c1_weather_valid'), true);
  assert.equal(defaultVisible.some((x) => x.entry.id === 'c3_as_weather_zenith_meteor_mana_curtain'), true);

  const withHidden = filterCatalogItems(decoded.items, { showHiddenReplacements: true });
  assert.equal(withHidden.length, 6);
  const onlyWeather = filterCatalogItems(decoded.items, { capabilityFilter: 'weather' });
  assert.equal(onlyWeather.length, 3);
  const onlyWater = filterCatalogItems(decoded.items, { capabilityFilter: 'water' });
  assert.deepEqual(onlyWater.map((x) => x.entry.id), ['c7_atmo_water_sample']);
  const onlyStubs = filterCatalogItems(decoded.items, { capabilityFilter: 'replacement_stub' });
  assert.equal(onlyStubs.length, 2);

  // Real single-pack buildCatalogIndex parity (weather pack: all 16 live)
  const tmpCache = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-t18o-'));
  try {
    const packId = 'pack_c1_weather_curtains_volumetric';
    const [rec] = selectSources(packSources(), packId);
    const built = await buildCatalogIndex({ root: REPO_ROOT, cacheDir: tmpCache, onlyPack: packId, workerCount: 1 });
    assert.equal(built.stats.liveWeatherCount, 16);
    assert.equal(built.stats.hiddenReplacementCount, 0);
    const realPack = await readDescriptor(rec);
    const decReal = decodeCatalogIndex(built.payload, [rec]);
    for (let i = 0; i < realPack.entries.length; i += 1) {
      const liveCap = classifyEntryCapabilities(packId, realPack.entries[i], { hasBakedAO: decReal.items[i].hasBakedAO });
      assert.equal(decReal.items[i].capabilityFlags, liveCap.flags, realPack.entries[i].id);
      assert.equal(decReal.items[i].replacementSystem, liveCap.replacementSystem, realPack.entries[i].id);
    }
    assert.equal(supportsWeatherPreview(realPack.entries[0], packId), true);
    assert.equal(hasLiveWeatherAdapter({ id: 'c1_weather_empty' }, 'weather_fx'), false);

    // Real single-pack live expression parity (avatar_expression pack: 17 paired entries)
    const exprPackId = 'pack_c7_race_facial_expressions';
    const [exprRec] = selectSources(packSources(), exprPackId);
    const exprBuilt = await buildCatalogIndex({ root: REPO_ROOT, cacheDir: tmpCache, onlyPack: exprPackId, workerCount: 1 });
    assert.equal(exprBuilt.stats.liveWeatherCount, 0);
    assert.equal(exprBuilt.stats.entryCount, 17);
    assert.equal(exprBuilt.stats.hiddenReplacementCount, 0);
    assert.equal(exprBuilt.stats.visibleEntryCount, 17);
    const exprDec = decodeCatalogIndex(exprBuilt.payload, [exprRec]);
    assert.equal(filterCatalogItems(exprDec.items).length, 17);
    assert.equal(filterCatalogItems(exprDec.items, { capabilityFilter: 'expression' }).length, 17);
    assert.equal(filterCatalogItems(exprDec.items, { capabilityFilter: 'weather' }).length, 0);
    assert.equal(filterCatalogItems(exprDec.items, { showHiddenReplacements: true }).length, 17);
    for (const item of exprDec.items) {
      assert.equal((item.capabilityFlags & CAPABILITY_FLAGS.LIVE_EXPRESSION) !== 0, true, item.entry.id);
      assert.equal(item.hasLiveWeather, false, item.entry.id);
      assert.equal(item.hiddenByDefault, false, item.entry.id);
    }
    // Missing-metadata facial fixture stays rejected and hidden by default
    const missingMetaFace = classifyEntryCapabilities(exprPackId, {
      id: 'c7_face_human',
      name: '缺元数据表情',
      category: 'creature',
    });
    assert.equal(missingMetaFace.replacementSystem, 'avatar_expression');
    assert.equal(missingMetaFace.hasLiveExpression, false);
    assert.equal(missingMetaFace.hasLiveWeather, false);
    assert.equal(missingMetaFace.hiddenByDefault, true);
    assert.equal((missingMetaFace.flags & CAPABILITY_FLAGS.HIDDEN_REPLACEMENT) !== 0, true);
  } finally {
    fs.rmSync(tmpCache, { recursive: true, force: true });
  }
});

test('stale v1 catalog index payloads are recognized, rejected, and invalidated in loadPrebuiltCatalogIndex', async () => {
  const staleV1 = { v: 1, probed: true, domains: [], categories: [], tags: [], packs: [], entries: [] };
  assert.equal(isCatalogIndexCurrent(staleV1), false);
  assert.equal(decodeCatalogIndex(staleV1, []), null);
  const info = inspectCatalogIndexPayload(staleV1);
  assert.equal(info.ok, false);
  assert.equal(info.reason, 'stale_schema');
  assert.equal(info.version, 1);

  const staleV2 = { v: 2, probed: true, domains: [], categories: [], tags: [], systems: [], packs: [], entries: [] };
  assert.equal(isCatalogIndexCurrent(staleV2), false);
  assert.equal(inspectCatalogIndexPayload(staleV2).reason, 'stale_schema');

  assert.equal(inspectCatalogIndexPayload(null).reason, 'invalid_payload');
  assert.equal(inspectCatalogIndexPayload({ v: CATALOG_INDEX_SCHEMA_VERSION }).reason, 'invalid_payload');

  const freshV2 = encodeCatalogIndex([
    {
      packId: 'pack_a',
      domain: 'flora',
      entries: [{ id: 'a1', name: '白桦', category: 'flora', tier: 2, hasBakedAO: true, hasBuildVisual: true, tags: [] }],
    },
  ]).payload;

  const doc = {
    querySelector(sel) {
      if (sel === 'meta[name="cc-catalog-index"]') return { getAttribute: () => './assets/showcase-catalog-index-abc123.json' };
      if (sel === 'meta[name="cc-catalog-hash"]') return { getAttribute: () => 'abc123' };
      return null;
    },
  };

  let prunedPrefix = null;
  let fetchOptsSeen = null;
  const mockCache = {
    async fetchCachedJson() {
      return staleV1;
    },
    async pruneCacheEntriesByPrefix(prefix) {
      prunedPrefix = prefix;
      return 1;
    },
  };

  const origFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (_url, opts) => {
      fetchOptsSeen = opts;
      return new Response(JSON.stringify(freshV2), { status: 200 });
    };
    const loaded = await loadPrebuiltCatalogIndex({
      manifestEntries: [{ packId: 'pack_a', domain: 'flora' }],
      cache: mockCache,
      doc,
      baseHref: 'https://example.test/asset-viewer.html',
    });
    assert.ok(loaded);
    assert.equal(loaded.revalidated, true);
    assert.equal(prunedPrefix, 'showcase-catalog-index-');
    assert.equal(fetchOptsSeen?.cache, 'no-store');
    assert.equal(loaded.items.length, 1);

    // If re-fetch also returns stale v1, return null so caller falls back to live pack scan
    globalThis.fetch = async () => new Response(JSON.stringify(staleV1), { status: 200 });
    const stillStale = await loadPrebuiltCatalogIndex({
      manifestEntries: [{ packId: 'pack_a', domain: 'flora' }],
      cache: mockCache,
      doc,
      baseHref: 'https://example.test/asset-viewer.html',
    });
    assert.equal(stillStale, null);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('hidden replacement deep-link shows explanation banner and advanced settings entry, and clears when enabled or switched', () => {
  const doc = makeFakeDocument();
  const banner = doc.register('hidden-entry-banner');
  banner.hidden = true;
  const bannerText = doc.register('hidden-entry-text');
  const advDetails = doc.register('advanced-settings', 'details');
  const toggleRep = doc.register('toggle-show-replaced', 'input');
  const toggleRepLabel = doc.register('toggle-show-replaced-label', 'span');
  const toggleTech = doc.register('toggle-show-tech-ids', 'input');
  const capSelect = doc.register('capability-select', 'select');
  const packSelect = doc.register('pack-select', 'select');
  const totalSummary = doc.register('total-summary', 'span');
  const listCount = doc.register('list-count', 'span');
  const listContainer = doc.register('asset-list', 'div');

  const origDoc = globalThis.document;
  globalThis.document = doc;
  try {
    let sheetOpened = false;
    let sheetTab = '';
    const hiddenItem = {
      packId: 'pack_c7_race_facial_expressions',
      domain: 'races_classes',
      craftTier: 'v1_legacy',
      entry: { id: 'expr_happy', name: '微笑表情' },
      searchText: '微笑表情 expr_happy',
      capabilityFlags: CAPABILITY_FLAGS.HIDDEN_REPLACEMENT | CAPABILITY_FLAGS.REPLACED_BY_ENGINE,
      replacementSystem: 'avatar_expression',
      hiddenByDefault: true,
    };
    const hiddenCheck = classifyEntryCapabilities(hiddenItem.packId, hiddenItem.entry);
    assert.equal(hiddenCheck.hasLiveExpression, false);
    assert.equal(hiddenCheck.hiddenByDefault, true);
    const normalItem = {
      packId: 'pack_c1_flora_instanced_botany',
      domain: 'flora',
      craftTier: 'v3_mastercraft',
      entry: { id: 'birch_tree', name: '白桦' },
      searchText: '白桦 birch_tree',
      capabilityFlags: CAPABILITY_FLAGS.HAS_BAKED_AO | CAPABILITY_FLAGS.HAS_BUILD_VISUAL,
      replacementSystem: null,
      hiddenByDefault: false,
    };

    const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
      allEntries: [],
      filteredEntries: [],
      _entryById: new Map(),
      _entriesByPackId: new Map(),
      _audit12Items: [],
      packManifestEntries: [
        { packId: 'pack_c7_race_facial_expressions', domain: 'races_classes' },
        { packId: 'pack_c1_flora_instanced_botany', domain: 'flora' },
      ],
      indexedPackCount: 2,
      selectedDomain: 'all',
      selectedPackId: 'all',
      selectedCraftFilter: 'all',
      selectedCapabilityFilter: 'all',
      showHiddenReplacements: false,
      showTechnicalIds: false,
      audit12Mode: false,
      searchQuery: '',
      currentIndex: -1,
      currentItem: hiddenItem,
      showcaseExperience: {
        setDetailsOpen(v) { sheetOpened = v; },
        setSheetTab(t) { sheetTab = t; },
      },
      _syncAudit12Ui() {},
    });
    viewer._registerCatalogItem(hiddenItem);
    viewer._registerCatalogItem(normalItem);
    viewer._refreshPackSelectOptions();
    viewer._refreshCapabilitySelectOptions();
    viewer._syncAdvancedSettingsUi();
    viewer._applyFilter(false);

    // Pack select hides raw pack_c* by default, shows clean label, keeps internal value
    const floraOpt = packSelect.children.find((o) => o.value === 'pack_c1_flora_instanced_botany');
    assert.ok(floraOpt.textContent.includes('常规植被与林木'));
    assert.equal(floraOpt.textContent.includes('pack_c1_'), false);
    assert.equal(toggleRepLabel.textContent.includes('(1)'), true);
    assert.equal(capSelect.children.some((o) => o.value === 'replacement_stub'), false);
    assert.equal(viewer.filteredEntries.length, 1);

    // Deep-link to hidden stub shows explanation
    viewer._updateHiddenEntryBanner(hiddenItem);
    assert.equal(banner.hidden, false);
    assert.ok(bannerText.textContent.includes('角色表情系统'));
    assert.equal(viewer.activeHiddenNotice?.system, 'avatar_expression');

    // Open advanced settings reveals controls tab and opens disclosure
    viewer.openAdvancedSettings();
    assert.equal(sheetOpened, true);
    assert.equal(sheetTab, 'controls');
    assert.equal(advDetails.open, true);

    // Enable technical IDs toggles raw packId in pack select
    viewer.setShowTechnicalIds(true);
    const floraOptTech = packSelect.children.find((o) => o.value === 'pack_c1_flora_instanced_botany');
    assert.ok(floraOptTech.textContent.includes('pack_c1_flora_instanced_botany'));
    assert.equal(toggleTech.checked, true);

    // Enabling hidden replacements reveals stub and hides the warning banner
    viewer.setShowHiddenReplacements(true);
    assert.equal(toggleRep.checked, true);
    assert.equal(banner.hidden, true);
    assert.equal(viewer.filteredEntries.length, 2);
    assert.equal(capSelect.children.some((o) => o.value === 'replacement_stub'), true);
    assert.ok(totalSummary.textContent.includes('2 项'));
    assert.ok(listCount.textContent.includes('2 / 2'));

    // Switching back to default & inspecting normal item keeps banner hidden
    viewer.setShowHiddenReplacements(false);
    viewer.currentItem = normalItem;
    viewer._updateHiddenEntryBanner(normalItem);
    assert.equal(banner.hidden, true);

    // VirtualAssetList hides empty tierPill and marks hidden replacements
    const vlist = new VirtualAssetList(listContainer, {
      formatRow: (it) => ({
        assetId: it.entry.id,
        name: it.entry.name,
        tierClass: '',
        tierLabel: '',
        domainLabel: '分类',
        metaSub: '',
        isHiddenReplacement: it.hiddenByDefault,
      }),
      onSelect() {},
    });
    vlist.setItems([hiddenItem]);
    const slot = vlist._pool[0];
    assert.equal(slot.tierPill.hidden, true);
    assert.equal(slot.el.classList.contains('asset-item--replaced'), true);
    vlist.dispose();
  } finally {
    if (origDoc === undefined) delete globalThis.document;
    else globalThis.document = origDoc;
  }
});

test('reference exemplar: thermal preview switches cold rain/hearthside, shows source/expiry/steam, and grants independent warmth on eat', () => {
  const coldEnv = sampleEnvironment({ ...THERMAL_ENVIRONMENT_PRESETS.cold_rain.input, position: { x: 0, y: 0, z: 0 }, wind: { x: 4, z: 0 }, heatSources: [] });
  assert.equal(coldEnv.ambientC, 5);
  assert.equal(coldEnv.heatC, 0);
  assert.ok(coldEnv.rain01 > 0.8);

  const hotConverted = makeDishConverted();
  const hotId = 'c2_dish_ironplate_spicy_salamander_loin';
  let clockMs = 0;
  attachThermalPreview(hotConverted, hotId, () => clockMs);
  const { stage } = hotConverted;
  stage.reset();

  // 1. Cold rain: steam active, food.warm sourced from distinct dish instance
  const snapCold = stage.inspection;
  assert.equal(snapCold.environment.id, 'cold_rain');
  assert.equal(snapCold.environment.ambientC, 5);
  assert.equal(snapCold.food.effectId, 'food.warm');
  assert.notEqual(snapCold.food.instanceId, hotId);
  assert.equal(snapCold.food.sourceKey, snapCold.food.key);
  assert.equal(snapCold.food.expiresAt, 1200);
  assert.equal(snapCold.food.remainingSec, 1200);
  assert.equal(snapCold.food.plume, 'steam');
  assert.ok(snapCold.food.intensity > 0);
  assert.equal(stage.active, true);
  const plume = hotConverted.group.getObjectByName('meal_steam');
  assert.equal(plume.visible, true);

  // 2. Mild indoor near hearth (choices[2]): steam dims strictly
  stage.choices[2][1]();
  const snapWarm = stage.inspection;
  assert.ok(snapWarm.environment.heatC > 0);
  assert.equal(snapWarm.food.plume, 'steam');
  assert.ok(snapWarm.food.intensity > 0 && snapWarm.food.intensity < snapCold.food.intensity);

  // 3. Hearthside (choices[1]): heat source pushes ambientC >= threshold, steam turns off
  stage.choices[1][1]();
  const snapHearth = stage.inspection;
  assert.equal(snapHearth.environment.id, 'hearthside');
  assert.ok(snapHearth.environment.heatC > 15);
  assert.ok(snapHearth.environment.ambientC >= 26);
  assert.equal(
    Math.round((snapHearth.environment.backgroundC + snapHearth.environment.heatC) * 10) / 10,
    snapHearth.environment.ambientC
  );
  assert.equal(snapHearth.food.plume, null);
  assert.equal(plume.visible, false);
  assert.equal(stage.active, false);

  // 4. Pause freezes clock even while idle; resume allows return to cold rain without reheating
  stage.setSuspended(true);
  clockMs += 60_000;
  stage.setSuspended(false);
  stage.choices[0][1]();
  assert.equal(stage.inspection.food.remainingSec, 1200);
  assert.equal(stage.inspection.food.plume, 'steam');
  assert.equal(plume.visible, true);

  // 5. Advance to t=300 and eat -> eater gains independent actor.warmth (expiresAt = 1500), bystander untouched
  stage.advance(300);
  assert.equal(stage.inspection.food.remainingSec, 900);
  const ate = stage.eat();
  assert.equal(ate.ok, true);
  assert.equal(ate.fact.type, 'meal.consumed');
  assert.equal(ate.fact.sourceKey, snapCold.food.key);
  assert.equal(ate.fact.payload.temperature, 'warm');
  assert.notEqual(ate.fact.payload.dishUid, hotId);

  const afterEat = stage.inspection;
  assert.equal(afterEat.actor.active.length, 1);
  assert.equal(afterEat.actor.active[0].effectId, 'actor.warmth');
  assert.equal(afterEat.actor.active[0].sourceKey, afterEat.food.key);
  assert.equal(afterEat.actor.active[0].expiresAt, 1500);
  assert.equal(afterEat.actor.active[0].remainingSec, 1200);
  assert.ok(Math.abs(afterEat.actor.coldExposure - afterEat.actor.baseColdExposure * 0.5) < 0.002);
  assert.equal(afterEat.bystander.active.length, 0);
  assert.equal(afterEat.bystander.coldExposure, afterEat.actor.baseColdExposure);

  // 6. Dish expires at t=1200; steam stays off even in cold rain, while eater keeps 300s of warmth
  stage.setElapsed(1200);
  const afterExpire = stage.inspection;
  assert.equal(afterExpire.food.effectId, null);
  assert.equal(afterExpire.food.remainingSec, 0);
  assert.equal(afterExpire.food.plume, null);
  assert.equal(plume.visible, false);
  assert.equal(afterExpire.actor.active.length, 1);
  assert.equal(afterExpire.actor.active[0].remainingSec, 300);

  // 7. Re-serving a fresh dish and letting it expire before eating grants NO warmth
  stage.commands.find(([label]) => label === '重新上菜')[1]();
  assert.equal(stage.inspection.actor.active.length, 0);
  stage.setElapsed(1200);
  const ateCold = stage.eat();
  assert.equal(ateCold.ok, true);
  assert.equal(ateCold.fact.payload.temperature, null);
  assert.equal(stage.inspection.actor.active.length, 0);

  hotConverted.dispose();
  assert.equal(hotConverted.disposeCount, 1);
  assert.equal(hotConverted.group.getObjectByName('meal_steam'), undefined);

  // 8. Chilled dish: mist in hearthside, none in cold rain, eat grants actor.heat_relief
  const coldConverted = makeDishConverted();
  attachThermalPreview(coldConverted, 'c2_dish_goblet_chilled_slime_berry_parfait', () => 0);
  coldConverted.stage.reset();
  assert.equal(coldConverted.stage.inspection.food.plume, 'mist');
  const ateChilled = coldConverted.stage.eat();
  assert.equal(ateChilled.ok, true);
  assert.equal(coldConverted.stage.inspection.actor.active[0].effectId, 'actor.heat_relief');
  coldConverted.stage.choices[1][1]();
  assert.equal(coldConverted.stage.active, false);
  coldConverted.dispose();
});

test('reference exemplar: window opening via FixtureBindings (unblocked vs blocked), deferred metadata gap, and wind drive', () => {
  function makeWindowEntryAndConverted(blocked) {
    const entry = {
      id: 'sample_casement_window',
      name: '平开木窗',
      category: 'furnishing',
      furnishingMeta: {
        role: 'window',
        interactionSockets: [
          {
            id: 'sock_window',
            kind: 'interact',
            part: 'window_leaf',
            approachLocal: { position: { x: 0.25, y: 0, z: 0.6 } },
            contactLocal: { position: { x: 0.25, y: 0.5, z: 0.1 } },
            exitLocal: { position: { x: 0.25, y: 0, z: 0.7 } },
          },
        ],
        articulations: [
          { node: 'window_leaf', type: 'hinge', axis: [0, 1, 0], pivot: [0, 0, 0], angle: Math.PI / 2, damping: 20 },
        ],
      },
      atomicSpec: {
        version: 1,
        ports: [{ id: 'casement', kind: 'door', socket: 'sock_window', node: 'window_leaf', at: [0.25, 0.5, 0] }],
      },
    };
    const root = new THREE.Group();
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.9, 0.04),
      new THREE.MeshBasicMaterial()
    );
    leaf.name = 'window_leaf';
    leaf.position.set(0.25, 0.5, 0);
    root.add(leaf);
    const converted = {
      group: root,
      isDataOnly: false,
      dispose() {
        leaf.geometry.dispose();
        leaf.material.dispose();
      },
    };
    attachMechanismPreview(converted, { entry, root, blocked });
    return { entry, root, leaf, converted };
  }

  // Unblocked window opens and never rotates root
  const clear = makeWindowEntryAndConverted(() => false);
  assert.ok(clear.converted.stage);
  assert.ok(clear.converted.stage.commands.some(([label]) => label.includes('开合')));
  const opened = clear.converted.stage.setOpen('window_leaf', true);
  assert.equal(opened.ok, true);
  clear.converted.stage.advance(0.5);
  assert.ok(Math.abs(clear.leaf.quaternion.y) > 0.2, 'window leaf should rotate when opened');
  assert.equal(clear.root.quaternion.y, 0, 'root must never rotate');
  // Pausing halts motion
  const midY = clear.leaf.quaternion.y;
  clear.converted.stage.setSuspended(true);
  clear.converted.stage.advance(0.5);
  assert.equal(clear.leaf.quaternion.y, midY);
  // Reset restores bind pose
  clear.converted.stage.reset();
  assert.equal(clear.leaf.quaternion.y, 0);
  clear.converted.dispose();

  // Blocked window is rejected by sweep check and exposes NO fake toggle command
  const blocked = makeWindowEntryAndConverted(() => true);
  assert.equal(blocked.converted.stage, undefined);
  assert.ok(blocked.converted.fixtureGaps.some((g) => g.scope === 'sweep'));
  assert.ok(blocked.converted.previewNote.includes('受阻'));
  assert.equal(blocked.leaf.quaternion.y, 0);
  blocked.converted.dispose();

  // Deferred articulationMetadata without split nodes records gap and emits zero fake controls
  const deferredRoot = new THREE.Group();
  const deferredConverted = { group: deferredRoot, isDataOnly: false, dispose() {} };
  attachMechanismPreview(deferredConverted, {
    entry: { id: 'deferred_shutter', articulationMetadata: [{ id: 's0', node: 'shutter' }] },
    root: deferredRoot,
  });
  assert.equal(deferredConverted.stage, undefined);
  assert.ok(deferredConverted.fixtureGaps.some((g) => g.reason === 'unsplit_articulation_metadata'));
  assert.ok(deferredConverted.previewNote.includes('待拆件'));

  // Wind-driven mechanism uses KineticAndWaterDriver.setWind
  const millRoot = new THREE.Group();
  const blade = new THREE.Group();
  blade.name = 'sail_rotor';
  millRoot.add(blade);
  const driver = new KineticAndWaterDriver({ update() {} });
  const kineticParts = [{ node: 'sail_rotor', mode: 'wind', axis: [0, 0, 1], speed: 1 }];
  const binding = driver.bind(millRoot, { kineticParts });
  const millConverted = {
    group: millRoot,
    binding,
    updateSurfaces: (s, h, clock) => driver.update(s, h, { x: 0, y: 0, z: 0 }, clock),
    dispose() { driver.dispose(); },
  };
  attachMechanismPreview(millConverted, { entry: { id: 'sample_windmill', kineticParts }, root: millRoot });
  assert.equal(millConverted.stage.choices.length, 3);
  millConverted.stage.reset();
  millConverted.updateSurfaces(0, 12);
  millConverted.updateSurfaces(0.2, 12);
  assert.equal(blade.quaternion.z, 0, 'calm wind keeps rotor still');
  millConverted.stage.setWind({ x: 10, z: 0 }); // pure crosswind relative to Z shaft
  millConverted.updateSurfaces(0.3, 12);
  assert.equal(blade.quaternion.z, 0, 'pure crosswind does not drive Z-axis rotor');
  millConverted.stage.choices[2][1](); // strong wind aligned along rotor axis
  millConverted.updateSurfaces(0.5, 12);
  assert.notEqual(blade.quaternion.z, 0, 'strong wind drives rotor via sampleDrive');
  millConverted.dispose();
});

test('reference exemplar: live weather preview and wearable try-on (real miner helm + explicit descriptor + legacy gap)', async () => {
  // 1. Live weather preview switch/pause/dispose on 1 real entry
  const [weatherRec] = selectSources(packSources(), 'pack_c1_weather_curtains_volumetric');
  const weatherPack = await readDescriptor(weatherRec);
  const sakura = weatherPack.entries.find((e) => e.id === 'c1_weather_spring_sakura_breeze') || weatherPack.entries[0];
  const { handle } = await buildWeatherPreview(sakura, { isMobile: true });
  handle.stage.choices[1][1](); // quarter speed
  handle.stage.advance(1);
  const field = handle.group.children[0].getObjectByName('GPUWeatherParticleField');
  assert.equal(field.material.uniforms.uTime.value, 0.25);
  let disposed = 0;
  field.geometry.addEventListener('dispose', () => { disposed += 1; });
  handle.dispose();
  handle.dispose();
  assert.equal(disposed, 1);

  // 2. Wearable try-on: real miner lantern brass helm
  const helmId = 'c3_ca_garment_miner_lantern_brass_helm';
  const helmEntry = {
    id: helmId,
    garmentMeta: { slot: 'headwear_hat', requiredBones: ['head', 'neck'], shellLayer: 3 },
    buildVisual: (ctx) => buildMinerLanternBrassHelm(helmId, ctx),
  };
  const helmPreview = buildWearablePreview(
    { entry: helmEntry, packId: 'pack_c3_culture_commonwealth_copperanvil' },
    { lodLevel: 1 }
  );
  assert.equal(helmPreview.wearableGap, false);
  assert.equal(helmPreview.handle.mounts.equipped.size, 1);
  const convertedHelm = convertHandleToThreeGroup(helmPreview.handle, false, 1, helmEntry);
  assert.ok(convertedHelm.stats.totalVertices > 0);
  convertedHelm.dispose();
  helmPreview.handle.dispose();

  // 3. Legacy unconverted garment reports honest wearableGap
  const legacyPreview = buildWearablePreview(
    { entry: { id: 'legacy_hat', garmentMeta: { slot: 'headwear_hat' }, buildVisual: () => ({}) }, packId: 'pack_x' },
    {}
  );
  assert.equal(legacyPreview.wearableGap, true);
  assert.ok(legacyPreview.gaps.length >= 1);

  // 4. Missing buildVisual throws structured rejection
  assert.throws(
    () => buildWearablePreview({ entry: { id: 'broken_hat' }, packId: 'pack_x' }, {}),
    (err) => err?.reason === 'missing_build_visual'
  );
});
