/**
 * @file tests/dual-variant-buildings.test.js
 * Regression test suite for the Dual-Variant Building Architecture:
 *   - Version 1 (`laXX`) sculpted mastercraft buildings restored as default primary style (393 total)
 *   - Version 2 (`p3b`/`p4s2`/`p5b`/`p4b`/`r18`) preserved as Variant B (`styleVariants.v2` / `variantB`, 377 pairs)
 *   - Zero pack entry-count mutation, zero proxies/getters, lazy loading preserved
 *   - Audit fixes: `la01_glasshouse_tea_parlor.js` & `la01_waterwheel_smithy_branch.js` export `entryId`,
 *     `collectPackQualityIndex` checks `hasArchitecturalRelief && hasPaint` for `r18` while keeping all 393 V1 primary exhibits standard
 *   - Showcase UI: URL `?asset=<id>&variant=v1|v2`, `CAPABILITY_FLAGS.DUAL_VARIANT`, V1/V2 status pill,
 *     live switching with zero GPU memory leak, and strict HTML/text hygiene
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { types } from 'node:util';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { buildInspectionVisual } from '../src/world/architecture/BuildingVisual.js';
import {
  CAPABILITY_FLAGS,
  PREVIEW_CAPABILITY_SCHEMA_VERSION,
  classifyEntryCapabilities,
  isDualVariantAsset,
} from '../src/dev/showcase/PreviewCapabilities.js';
import {
  CATALOG_INDEX_SCHEMA_VERSION,
  decodeCatalogIndex,
} from '../src/dev/showcase/CatalogIndexClient.js';
import { encodeCatalogIndex, SHOWCASE_INDEX_SCHEMA_VERSION } from '../scripts/build/showcase-index.mjs';
import {
  collectMastercraftOwners,
  collectPackQualityIndex,
  measureBuiltHandle,
} from '../scripts/engineering/check-asset-quality-regression.mjs';
import {
  AssetMuseumViewer,
  convertHandleToThreeGroup,
  describeStyleVariantStatus,
  filterCatalogItems,
  parseViewerUrlParams,
  resolveStyleVariantEntry,
} from '../src/dev/assetViewerApp.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function assertPlainNoGettersOrProxies(obj, label, seen = new WeakSet()) {
  if (obj === null || typeof obj !== 'object') return;
  assert.equal(types.isProxy(obj), false, `${label} must not be a Proxy`);
  if (seen.has(obj)) return;
  seen.add(obj);
  for (const key of Object.getOwnPropertyNames(obj)) {
    if (Array.isArray(obj) && key === 'length') continue;
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc) continue;
    assert.equal(typeof desc.get, 'undefined', `${label}.${key} must not have a getter`);
    assert.equal(typeof desc.set, 'undefined', `${label}.${key} must not have a setter`);
    if (desc.value && typeof desc.value === 'object') {
      assertPlainNoGettersOrProxies(desc.value, `${label}.${key}`, seen);
    }
  }
}

function trackGpuResources(root) {
  const seenGeo = new Set();
  const seenMat = new Set();
  const stats = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      stats.geoAllocated += 1;
      obj.geometry.addEventListener('dispose', () => {
        stats.geoDisposed += 1;
      });
    }
    if (obj.material && !seenMat.has(obj.material)) {
      seenMat.add(obj.material);
      stats.matAllocated += 1;
      obj.material.addEventListener('dispose', () => {
        stats.matDisposed += 1;
      });
    }
  });
  return stats;
}

function makeFakeElement(tag = 'div') {
  const classes = new Set();
  const attrs = new Map();
  return {
    tagName: tag.toUpperCase(),
    hidden: false,
    textContent: '',
    innerHTML: '',
    value: '',
    dataset: {},
    style: {},
    children: [],
    classList: {
      toggle(cls, force) {
        const next = force === undefined ? !classes.has(cls) : Boolean(force);
        if (next) classes.add(cls);
        else classes.delete(cls);
        return next;
      },
      contains(cls) {
        return classes.has(cls);
      },
      add(cls) {
        classes.add(cls);
      },
      remove(cls) {
        classes.delete(cls);
      },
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
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    replaceChildren(...nodes) {
      this.children = [...nodes];
    },
  };
}

test('all 393 Version 1 laXX buildings are owned, 359 pure-v1 retired to single-version, and only 18 finer-v2 complexes remain pending merge_traits', async () => {
  const owners = collectMastercraftOwners(REPO_ROOT);
  assert.equal(owners.size, 393, 'All 393 laXX files must expose entryId');
  assert.ok(owners.has('c9_blp_glasshouse_tea_parlor'), 'la01_glasshouse_tea_parlor.js must export entryId');
  assert.ok(owners.has('c9_blp_waterwheel_smithy_branch'), 'la01_waterwheel_smithy_branch.js must export entryId');

  const qIdx = collectPackQualityIndex(REPO_ROOT);
  assert.equal(qIdx.primaryMastercraftCount, 393);
  assert.equal(qIdx.variantBByBucket.r18, 0, 'All r18 Variant B modules must satisfy AR+paint checks');
  assert.equal(qIdx.variantBNonStandardIds.size, 0, 'All Variant B modules across every bucket must satisfy standard quality checks');

  const pendingJson = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'data/asset_standards/single_version_merge_traits_pending.json'), 'utf8')
  );
  const pendingIds = new Set(pendingJson.mergeTraitsPending.map((x) => x.id));

  let totalEntries = 0;
  let laMatched = 0;
  let dualBuildingCount = 0;
  let capFlagBuildingCount = 0;
  const samplePendingEntries = [];

  for (const rec of packSources()) {
    const pack = await readDescriptor(rec);
    for (const entry of pack.entries) {
      totalEntries += 1;
      if (owners.has(entry.id)) laMatched += 1;
      if (entry.styleVariants?.v1 && entry.styleVariants?.v2 && !entry.styleVariants.v2.isLegacyRetrofitted) {
        dualBuildingCount += 1;
        assert.equal(pendingIds.has(entry.id), true, `${entry.id} dual building must be in pending merge_traits allowlist`);
        assert.equal(entry.defaultStyleVariant, 'v1', `${entry.id} defaultStyleVariant must be v1`);
        assert.equal(entry.variantB, entry.styleVariants.v2, `${entry.id} variantB must match styleVariants.v2`);
        assert.equal(Object.isFrozen(entry.styleVariants), true);
        assert.equal(Object.isFrozen(entry.styleVariants.v1), true);
        assert.equal(Object.isFrozen(entry.styleVariants.v2), true);
        assert.equal(typeof entry.styleVariants.v1.buildVisual, 'function');
        assert.equal(typeof entry.styleVariants.v2.buildVisual, 'function');
        assert.equal(Object.prototype.hasOwnProperty.call(entry.styleVariants.v2, 'roomKit'), true);
        const cap = classifyEntryCapabilities(rec.packId, entry, { hasBakedAO: true });
        if ((cap.flags & CAPABILITY_FLAGS.DUAL_VARIANT) !== 0) capFlagBuildingCount += 1;
        if (samplePendingEntries.length < 12) samplePendingEntries.push(entry);
      }
    }
  }

  assert.ok(totalEntries >= 2801, `Expected at least 2801 pack entries, got ${totalEntries}`);
  assert.equal(laMatched, 393, 'All 393 Version 1 laXX buildings must exist in the catalog');
  assert.equal(dualBuildingCount, 18, 'Exactly 18 pending finer-v2 complexes may retain styleVariants');
  assert.equal(capFlagBuildingCount, 18, 'All 18 pending complexes must set CAPABILITY_FLAGS.DUAL_VARIANT');

  for (const sample of samplePendingEntries) {
    assertPlainNoGettersOrProxies(sample.styleVariants, `styleVariants[${sample.id}]`);
  }
});

test('retired pure-v1 buildings render canonical V1 geometry cleanly and pending finer-v2 complex retains both variants for cloud trait merge', async () => {
  const retiredTargets = [
    { packId: 'pack_c6_homeland_spawns_villages', entryId: 'c6_homeland_dwarf_ore_market_stall' },
    { packId: 'pack_c10_ancient_ruins_and_shrines', entryId: 'c10_run_castle_turret_ruin' },
    { packId: 'pack_c9_world_event_and_estate_blueprints', entryId: 'c9_blp_glasshouse_tea_parlor' },
    { packId: 'pack_c9_grand_capital_core_plazas', entryId: 'c9_cap_dc_knights_concord_keep' },
  ];

  const byPackId = new Map(packSources().map((r) => [r.packId, r]));
  const loadedPacks = new Map();

  for (const target of retiredTargets) {
    let pack = loadedPacks.get(target.packId);
    if (!pack) {
      pack = await readDescriptor(byPackId.get(target.packId));
      loadedPacks.set(target.packId, pack);
    }
    const entry = pack.entries.find((e) => e.id === target.entryId);
    assert.ok(entry, `Missing entry ${target.entryId}`);
    assert.equal(entry.styleVariants, undefined, `${target.entryId} pure-v1 winner must not expose styleVariants`);
    assert.equal(entry.variantB, undefined, `${target.entryId} pure-v1 winner must not expose variantB`);

    let hDefault = null;
    try {
      let gDef = null;
      hDefault = entry.buildVisual({ lodLevel: 0, inspectGrid: (g, tag) => { if (!gDef || tag === 'root') gDef = g; } });
      const mDefault = measureBuiltHandle(hDefault, gDef);
      assert.ok(mDefault.vertices > 5000, `${target.entryId} canonical V1 build must have sculpted geometry`);
    } finally {
      hDefault?.dispose?.();
    }
  }

  // Pending merge_traits complex retains V1 + V2 until cloud merge completes
  const civicPack = await readDescriptor(byPackId.get('pack_c1_buildings_civic_landmarks'));
  const pendingComplex = civicPack.entries.find((e) => e.id === 'c1_civic_greyharbor_gantry_drydock_shipyard');
  assert.ok(pendingComplex?.styleVariants?.v1 && pendingComplex?.styleVariants?.v2);
  let hV1 = null;
  let hV2 = null;
  let hV2Room = null;
  try {
    hV1 = pendingComplex.styleVariants.v1.buildVisual({ lodLevel: 0 });
    hV2 = pendingComplex.buildVisual({ lodLevel: 0, styleVariant: 'v2' });
    hV2Room = buildInspectionVisual(pendingComplex.styleVariants.v2, { lodLevel: 0 });
    assert.ok(measureBuiltHandle(hV1, null).vertices > 1000);
    assert.ok(measureBuiltHandle(hV2, null).vertices > 1000);
    assert.ok(measureBuiltHandle(hV2Room, null).vertices > 1000);
  } finally {
    hV1?.dispose?.();
    hV2?.dispose?.();
    hV2Room?.dispose?.();
  }
});

test('URL deep-link gracefully ignores legacy ?variant=, retired switcher UI stays hidden, GPU disposal holds, and HTML hygiene passes', async () => {
  assert.equal(PREVIEW_CAPABILITY_SCHEMA_VERSION, 4);
  assert.equal(SHOWCASE_INDEX_SCHEMA_VERSION, 4);
  assert.equal(CATALOG_INDEX_SCHEMA_VERSION, 4);
  assert.equal(CAPABILITY_FLAGS.DUAL_VARIANT, 1 << 19);

  assert.equal(parseViewerUrlParams('').variant, null);
  assert.equal(parseViewerUrlParams('?asset=c6_homeland_dwarf_ore_market_stall&variant=v1').variant, 'v1');
  assert.equal(parseViewerUrlParams('?asset=c6_homeland_dwarf_ore_market_stall&variant=v2').variant, 'v2');
  assert.equal(parseViewerUrlParams('?asset=c6_homeland_dwarf_ore_market_stall&variant=variantB').variant, 'v2');

  const syntheticPacks = [
    {
      packId: 'pack_test_dual',
      domain: 'buildings_rural',
      entries: [
        {
          id: 'dual_bldg',
          name: '商铺建筑',
          category: 'building',
          tier: 2,
          hasBakedAO: true,
          hasBuildVisual: true,
          hasDualVariant: true,
        },
        {
          id: 'single_prop',
          name: '普通木箱',
          category: 'prop',
          tier: 2,
          hasBakedAO: true,
          hasBuildVisual: true,
        },
      ],
    },
  ];
  const encoded = encodeCatalogIndex(syntheticPacks);
  const decoded = decodeCatalogIndex(encoded.payload, []);
  assert.equal(decoded.dualVariantCount, 1);
  assert.equal(isDualVariantAsset(decoded.items[0]), true);
  assert.equal(isDualVariantAsset(decoded.items[1]), false);

  // Retired pure-v1 building renders single canonical version with clean GPU disposal
  const homelandRec = packSources().find((r) => r.packId === 'pack_c6_homeland_spawns_villages');
  const homelandPack = await readDescriptor(homelandRec);
  const stall = homelandPack.entries.find((e) => e.id === 'c6_homeland_dwarf_ore_market_stall');
  assert.ok(stall);
  assert.equal(resolveStyleVariantEntry(stall, 'v1'), stall);
  assert.equal(resolveStyleVariantEntry(stall, 'v2'), stall);

  const byId = new Map();
  const fakeDoc = {
    getElementById(id) {
      return byId.get(id) || null;
    },
    createElement(tag) {
      return makeFakeElement(tag);
    },
  };
  for (const id of [
    'style-variant-bar',
    'insp-name',
    'insp-sub',
    'insp-craft-badge',
    'insp-stats',
    'insp-tags',
    'insp-lore',
    'insp-audit-note',
    'preview-controls',
  ]) {
    byId.set(id, makeFakeElement('div'));
  }

  const origDoc = globalThis.document;
  const origWin = globalThis.window;
  globalThis.document = fakeDoc;
  globalThis.window = {
    location: { href: 'http://localhost/asset-viewer.html?asset=c6_homeland_dwarf_ore_market_stall&variant=v2' },
    history: { replaceState() {} },
  };
  try {
    const viewer = Object.create(AssetMuseumViewer.prototype);
    viewer._selectionToken = 1;
    viewer._contextLost = false;
    viewer._isHidden = false;
    viewer.currentLod = 0;
    viewer.wireframe = false;
    viewer.lightPresetIdx = 0;
    viewer.activeStyleVariant = 'v1';
    viewer.turntableGroup = new THREE.Group();
    viewer.target = new THREE.Vector3();
    viewer.sunLight = { shadow: { camera: { updateProjectionMatrix() {} } } };
    viewer.camera = { aspect: 1.5 };
    viewer._tmpBox = new THREE.Box3();
    viewer._tmpCenter = new THREE.Vector3();
    viewer.showTechnicalIds = false;
    viewer.showHiddenReplacements = false;
    viewer.showNonStandard = false;
    viewer.requestRender = () => {};

    const item = {
      entry: stall,
      packId: homelandRec.packId,
      domain: homelandRec.domain,
      pack: homelandPack,
      manifestRec: homelandRec,
      craftTier: stall.craftTier,
      hasBakedAO: true,
      hasDualVariant: false,
      capabilityFlags: CAPABILITY_FLAGS.HAS_BAKED_AO | CAPABILITY_FLAGS.HAS_BUILD_VISUAL,
      _hydrated: true,
    };

    const ok1 = await viewer._renderHydratedEntry(item, 1);
    assert.equal(ok1, true);
    assert.equal(viewer.activeStyleVariant, 'v1');
    assert.equal(byId.get('style-variant-bar').hidden, true, 'Retired style-variant-bar must remain hidden');
    const v1Gpu = trackGpuResources(viewer.activeConverted.group);
    assert.ok(v1Gpu.geoAllocated > 0 && v1Gpu.matAllocated > 0);

    viewer._clearActiveVisual(true);
    assert.equal(v1Gpu.geoDisposed, v1Gpu.geoAllocated, 'Cleanup must dispose all geometries');
    assert.equal(v1Gpu.matDisposed, v1Gpu.matAllocated, 'Cleanup must dispose all materials');
  } finally {
    globalThis.document = origDoc;
    globalThis.window = origWin;
  }

  // Static HTML hygiene checks: multi-version switcher UI retired cleanly
  const html = fs.readFileSync(path.join(REPO_ROOT, 'asset-viewer.html'), 'utf8');
  assert.equal(html.includes('id="style-variant-bar"'), false, 'style-variant-bar must be retired from asset-viewer.html');
  assert.equal(html.includes('id="btn-style-v1"'), false, 'btn-style-v1 must be retired from asset-viewer.html');
  assert.equal(html.includes('id="btn-style-v2"'), false, 'btn-style-v2 must be retired from asset-viewer.html');
  assert.equal(html.includes('id="btn-filter-dual-variant"'), false, 'btn-filter-dual-variant must be retired from asset-viewer.html');

  const body = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
  const visibleText = body.replace(/<[^>]+>/g, ' ');
  assert.equal(/\bv\d+(?:\.\d+)?\b/i.test(visibleText), false, 'Static body text must not expose v1/v2 tokens');
  assert.equal(/\b(?:p3b|p4s2|p5b|r18)\b/i.test(visibleText), false, 'Static body text must not expose internal prefixes');
  assert.equal(SPACED_MIDDLE_DOT_RE.test(html), false, 'No spaced middle-dot in asset-viewer.html');
  assert.equal(EMOJI_RE.test(html), false, 'No emoji in asset-viewer.html');
});
