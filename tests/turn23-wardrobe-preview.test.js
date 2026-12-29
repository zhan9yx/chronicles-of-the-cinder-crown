/**
 * @file tests/turn23-wardrobe-preview.test.js
 * Turn 23 WP-23AL verification suite:
 *   1. Static import boundaries, lazy routing, exact export budgets, and ES2020 hygiene.
 *   2. Per-ID audit of the 4 real `wardrobe_ui` entries (n = 4 live, 63 total live,
 *      87 total hidden: 72 story_data + 9 polity_ui + 5 layout + 1 marine_encounter),
 *      schema version 4 stale-index invalidation, and zero overlap with 42 weather / 17 expression.
 *   3. Strict rejection evidence for missing/corrupt/accessor/spoofed/static/legacy-only inputs.
 *   4. Interactive slot switching, garment switching, dual-channel 3D vertex-color dyeing
 *      (with hardware-fixed channel protection and honest single-channel reporting),
 *      unequip/body-mask restoration, bounded update/suspend, reset, and idempotent disposal.
 *   5. Isolation from player `WardrobeFashionAndDyeSystem3D`, `SHARED_GARMENT_FIT_RESOLVER`,
 *      and sibling `buildWardrobePreview` instances.
 *   6. `AssetMuseumViewer` lazy routing, switch-away revert & disposal, stale-token guard,
 *      and preservation of the `nonStandard` / `#toggle-show-nonstandard` default filter.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import * as PreviewCapMod from '../src/dev/showcase/PreviewCapabilities.js';
import {
  CAPABILITY_FILTER_OPTIONS,
  CAPABILITY_FLAGS,
  PREVIEW_CAPABILITY_SCHEMA_VERSION,
  REPLACEMENT_SYSTEM_INFO,
  capabilitiesFromFlags,
  classifyEntryCapabilities,
  describeHiddenReplacement,
  formatPrimaryCapabilityBadge,
  hasLiveExpressionAdapter,
  hasLiveWardrobeAdapter,
  hasLiveWeatherAdapter,
  matchesCapabilityFilter,
} from '../src/dev/showcase/PreviewCapabilities.js';
import * as WardrobePreviewMod from '../src/dev/showcase/WardrobePreview.js';
import { buildWardrobePreview } from '../src/dev/showcase/WardrobePreview.js';
import * as AssetViewerMod from '../src/dev/assetViewerApp.js';
import {
  AssetMuseumViewer,
  filterCatalogItems,
  parseViewerUrlParams,
} from '../src/dev/assetViewerApp.js';
import {
  CATALOG_INDEX_SCHEMA_VERSION,
  decodeCatalogIndex,
  inspectCatalogIndexPayload,
  isCatalogIndexCurrent,
} from '../src/dev/showcase/CatalogIndexClient.js';
import {
  SHOWCASE_INDEX_SCHEMA_VERSION,
  buildCatalogIndex,
} from '../scripts/build/showcase-index.mjs';
import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import {
  DYE_CHANNEL_ACCENT,
  DYE_CHANNEL_HARDWARE_FIXED,
  DYE_CHANNEL_PRIMARY,
  FASHION_GARMENTS_140_LIST,
  WardrobeFashionAndDyeSystem3D,
  getSharedFashionVoxelMaterial,
} from '../src/systems/WardrobeFashionAndDyeSystem3D.js';
import { SHARED_GARMENT_FIT_RESOLVER } from '../src/physics/GarmentFitResolver.js';
import { inspectSourceModules, scanModuleImports } from '../scripts/engineering/lib/world-cost.mjs';
import { pack as REAL_WARDROBE_PACK } from '../src/content/packs/wardrobe/legacy_wardrobe_zone_meta/index.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const WARDROBE_PACK_ID = 'pack_c7_legacy_wardrobe_zone_meta';
const WARDROBE_ATLAS_IDS = Object.freeze([
  'c7_wzone_atlas_head_face',
  'c7_wzone_atlas_upper_torso',
  'c7_wzone_atlas_lower_foot',
  'c7_wzone_atlas_cloak_waist',
]);

function getRealAtlas(id) {
  const entry = REAL_WARDROBE_PACK.entries.find((e) => e.id === id);
  assert.ok(entry, `missing real atlas entry ${id}`);
  return entry;
}

function cloneAtlasPlain(entry) {
  return {
    id: entry.id,
    name: entry.name,
    category: entry.category,
    domain: entry.domain,
    baseClass: entry.baseClass,
    craftTier: entry.craftTier,
    createInstance: entry.createInstance,
    iconRecipe: {
      ...entry.iconRecipe,
      tintChannels: [...entry.iconRecipe.tintChannels],
    },
    zoneAtlasMeta: {
      atlasId: entry.zoneAtlasMeta.atlasId,
      coveredSlots: [...entry.zoneAtlasMeta.coveredSlots],
      totalRecords: entry.zoneAtlasMeta.totalRecords,
      routeCToggleableCount: entry.zoneAtlasMeta.routeCToggleableCount,
      pureRigidCount: entry.zoneAtlasMeta.pureRigidCount,
      records: entry.zoneAtlasMeta.records.map((r) => ({
        garmentId: r.garmentId,
        slot: r.slot,
        shellLayer: r.shellLayer,
        sourceTier: r.sourceTier,
        sourcePackId: r.sourcePackId,
        canToggleRouteC: r.canToggleRouteC,
        rigidMicroVoxelZones: r.rigidMicroVoxelZones.map((z) => ({ ...z })),
        routeCSoftClothZones: r.routeCSoftClothZones.map((z) => ({ ...z })),
      })),
    },
  };
}

function collectMountedMeshes(root) {
  const out = [];
  root.traverse((node) => {
    if (node.isMesh && node.userData?.isMountedFashionPart) {
      out.push(node);
    }
  });
  return out;
}

function sampleChannelColors(meshes, channelCode, limit = 6) {
  const samples = [];
  for (const mesh of meshes) {
    const colorAttr = mesh.geometry?.getAttribute?.('color');
    const bake = mesh.geometry?.userData?.dyeBakeData;
    const channels = bake?.channels || bake?.vertexChannels;
    if (!colorAttr || !channels) continue;
    for (let i = 0; i < colorAttr.count; i += 1) {
      if (channels[i] === channelCode) {
        samples.push([
          Number(colorAttr.getX(i).toFixed(6)),
          Number(colorAttr.getY(i).toFixed(6)),
          Number(colorAttr.getZ(i).toFixed(6)),
        ]);
        if (samples.length >= limit) return samples;
      }
    }
  }
  return samples;
}

function isDescendantOf(root, node) {
  let cur = node;
  while (cur) {
    if (cur === root) return true;
    cur = cur.parent;
  }
  return false;
}

function createHeadlessViewer(overrides = {}) {
  const viewer = Object.create(AssetMuseumViewer.prototype);
  viewer.currentLod = 0;
  viewer._deviceProfile = { isMobile: false };
  viewer._selectionToken = 0;
  viewer._contextLost = false;
  viewer._isHidden = false;
  viewer.wireframe = false;
  viewer.lightPresetIdx = 0;
  viewer.surfaceTime = 0;
  viewer.turntableGroup = new THREE.Group();
  viewer.activeBuiltHandle = null;
  viewer.activeConverted = null;
  viewer.currentItem = null;
  viewer.activeViewPreset = '';
  viewer.camera = { aspect: 1.4 };
  viewer.target = new THREE.Vector3();
  viewer.sunLight = {
    shadow: {
      camera: { left: 0, right: 0, top: 0, bottom: 0, updateProjectionMatrix() {} },
      bias: 0,
      normalBias: 0,
    },
  };
  viewer.showScaleRef = false;
  viewer.scaleRefGroup = null;
  viewer.showTechnicalIds = false;
  viewer.backdropDiorama = null;
  viewer.stageActionBar = null;
  viewer._stageStatus = null;
  viewer.postureGauge = null;
  viewer.postureGaugeMode = false;
  viewer.activeMotionPlan = null;
  viewer._motionPreviewHandle = null;
  viewer._previewGaugeButton = null;
  viewer._lastStageBoxHtml = '';
  viewer._inspectorDirty = false;
  viewer._lastInspectorArgs = null;
  viewer._v2Count = 0;
  viewer._v3Count = 0;
  viewer._hiddenReplacementCount = 0;
  viewer._nonStandardCount = 0;
  viewer._hiddenBothCount = 0;
  viewer._liveWeatherCount = 0;
  viewer._liveExpressionCount = 0;
  viewer._liveWardrobeCount = 0;
  viewer.allEntries = [];
  viewer._entryById = new Map();
  viewer._entriesByPackId = new Map();
  viewer.requestRenderCalls = 0;
  viewer.requestRender = () => {
    viewer.requestRenderCalls += 1;
  };
  viewer._updateRowTierBadge = () => {};
  viewer._updateV2CoveragePill = () => {};
  viewer._updateHiddenEntryBanner = () => {};
  viewer._renderInspectorPanel = () => {};
  viewer.showcaseExperience = null;
  return Object.assign(viewer, overrides);
}

/* ============================================================================
 * 1. Static Boundaries, Lazy Routing, Export Budgets & ES2020 Hygiene
 * ========================================================================== */

test('WP-23AL.1 Static boundaries, lazy imports, exact named export budgets, and nonStandard preservation', () => {
  const capSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/PreviewCapabilities.js'), 'utf8');
  const wpSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/WardrobePreview.js'), 'utf8');
  const viewerSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/assetViewerApp.js'), 'utf8');

  // PreviewCapabilities stays pure (zero three, world, app, engine, avatar, systems, packs)
  assert.equal(/(?:from\s+|import\s*\(\s*)['"]three['"]/.test(capSrc), false);
  assert.equal(
    /(?:from\s+|import\s*\(\s*)['"][^'"]*(?:\/world\/|\/app\/|\/engine\/|\/avatar\/|\/systems\/|content\/packs)/.test(capSrc),
    false
  );
  assert.equal(scanModuleImports(capSrc).hasTopLevelAwait, false);
  assert.doesNotMatch(capSrc, /\bObject\.hasOwn\b|\.findLast\s*\(|\.at\s*\(/);

  // WardrobePreview stays isolated from world/app/packs/main and uses hasLiveWardrobeAdapter
  assert.equal(
    /(?:from\s+|import\s*\(\s*)['"][^'"]*(?:\/world\/|\/app\/|content\/packs|src\/main\.js)/.test(wpSrc),
    false
  );
  assert.equal(
    /MacroWorldGraph|UnifiedOpenWorldDirector|WorldSession|content\/packs|src\/main\.js/.test(wpSrc),
    false
  );
  assert.match(wpSrc, /export async function buildWardrobePreview[\s\S]*?hasLiveWardrobeAdapter\s*\(/);
  assert.equal(scanModuleImports(wpSrc).hasTopLevelAwait, false);
  assert.doesNotMatch(wpSrc, /\bObject\.hasOwn\b|\.findLast\s*\(|\.at\s*\(/);

  // assetViewerApp keeps WardrobePreview strictly lazy, preserves nonStandard filter
  assert.equal(/import\s+[^;]*WardrobePreview\.js/.test(viewerSrc), false, 'WardrobePreview stays lazy');
  assert.match(viewerSrc, /import\(\s*'\.\/showcase\/WardrobePreview\.js'\s*\)/);
  assert.match(viewerSrc, /hasLiveWardrobeAdapter\s*\(/);
  assert.match(viewerSrc, /toggle-show-nonstandard/);
  assert.match(viewerSrc, /showNonStandard/);

  // Transitive static module check: WardrobePreview does not pull world/app/packs/main
  const cmp = inspectSourceModules(
    REPO_ROOT,
    [{ label: 'wardrobe-preview', modulePath: 'src/dev/showcase/WardrobePreview.js' }],
    { includeGzip: false }
  );
  assert.equal(cmp.ok, true);
  const staticFiles = cmp.entries[0].staticModules.map((m) => m.file);
  assert.deepEqual(
    staticFiles.filter((f) => /^src\/(?:world|app|main\.js|content\/packs\/(?!PackLoader\.js))/.test(f)),
    []
  );

  // Exact named export budgets (zero dangling exports)
  assert.deepEqual(Object.keys(WardrobePreviewMod).sort(), ['buildWardrobePreview']);
  assert.deepEqual(Object.keys(PreviewCapMod).sort(), [
    'CAPABILITY_FILTER_OPTIONS',
    'CAPABILITY_FLAGS',
    'LIVE_WEATHER_SYSTEMS',
    'PREVIEW_CAPABILITY_SCHEMA_VERSION',
    'REPLACEMENT_SYSTEM_INFO',
    'WEATHER_PARTICLE_SHAPES',
    'WEATHER_RECIPE_FAMILIES',
    'capabilitiesFromFlags',
    'classifyEntryCapabilities',
    'describeHiddenReplacement',
    'formatCapabilityLabels',
    'formatCraftTierLabel',
    'formatPackDisplayName',
    'formatPrimaryCapabilityBadge',
    'hasLiveExpressionAdapter',
    'hasLiveWardrobeAdapter',
    'hasLiveWeatherAdapter',
    'isDualVariantAsset',
    'isHiddenReplacement',
    'matchesCapabilityFilter',
  ]);
  assert.deepEqual(Object.keys(AssetViewerMod).sort(), [
    'AUDIT_12_ASSET_IDS',
    'AUDIT_12_BY_ID',
    'AUDIT_12_PRESET',
    'AssetMuseumViewer',
    'BOTTOM_LIGHT_PRESET_OPTIONS',
    'CAPABILITY_FILTER_OPTIONS',
    'CRAFT_CATEGORY_BUDGETS',
    'CRAFT_FILTER_OPTIONS',
    'DOMAIN_LABELS_ZH',
    'ExpressionSpecController',
    'SHOWCASE_TOP_CATEGORIES',
    'SHOWCASE_TOP_CATEGORY_IDS',
    'STUDIO_LIGHT_PRESETS',
    'analyzeVertexColorAO',
    'classifyTopCategory',
    'convertHandleToThreeGroup',
    'countInteractionSocketsAndRooms',
    'describeStyleVariantStatus',
    'detectCraftTelemetry',
    'detectStaticCraftTier',
    'filterCatalogItems',
    'formatPackDisplayName',
    'getCleanAssetTag',
    'inferCraftBucket',
    'matchesTopCategory',
    'normalizeTopCategoryId',
    'parseViewerUrlParams',
    'resolveAssetExpressionSpec',
    'resolveGlassToneForPreset',
    'resolveStyleVariantEntry',
  ]);

  // Schema version bumped to 4; stale v1/v2/v3 index payloads rejected
  assert.equal(PREVIEW_CAPABILITY_SCHEMA_VERSION, 4);
  assert.equal(SHOWCASE_INDEX_SCHEMA_VERSION, 4);
  assert.equal(CATALOG_INDEX_SCHEMA_VERSION, 4);
  for (const staleV of [1, 2, 3]) {
    const stale = { v: staleV, packs: [], entries: [], systems: [] };
    assert.equal(isCatalogIndexCurrent(stale), false, `v${staleV} must be stale`);
    assert.equal(inspectCatalogIndexPayload(stale).reason, 'stale_schema');
  }
  assert.equal(REPLACEMENT_SYSTEM_INFO.wardrobe_ui.liveAdapter, true);
  assert.ok(CAPABILITY_FILTER_OPTIONS.some((o) => o.id === 'wardrobe' && o.mask === CAPABILITY_FLAGS.LIVE_WARDROBE));
});

/* ============================================================================
 * 2. Full Catalog Audit: 42 Weather + 17 Expression + 4 Wardrobe = 63 Live, 87 Hidden
 * ========================================================================== */

test('WP-23AL.2 Full catalog audit confirms 42 weather, 0 legacy expression, 4 wardrobe live (46) and 87 hidden', async () => {
  const allSources = packSources();
  let liveWeather = 0;
  let liveExpression = 0;
  let standaloneExpression = 0;
  let liveWardrobe = 0;
  let hiddenTotal = 0;
  const hiddenBySystem = new Map();
  const seenWardrobeIds = [];

  for (const rec of allSources) {
    const pack = await readDescriptor(rec);
    for (const entry of pack.entries) {
      const cap = classifyEntryCapabilities(rec.packId, entry, { hasBakedAO: true });
      const liveKinds = [cap.hasLiveWeather, cap.hasLiveExpression, cap.hasLiveWardrobe].filter(Boolean).length;
      assert.ok(liveKinds <= 1, `${rec.packId}:${entry.id} must have disjoint live adapters`);

      if (cap.hasLiveWeather) {
        liveWeather += 1;
        assert.equal(hasLiveWardrobeAdapter(entry, 'wardrobe_ui'), false);
      }
      if (cap.hasLiveExpression) {
        // The 17 legacy adapters replace catalog entries. Standalone rig
        // expressions stay on their own assets and must not count as replacements.
        if (cap.replacementSystem === 'avatar_expression') liveExpression += 1;
        else {
          assert.equal(cap.replacementSystem, null);
          assert.equal(cap.hiddenByDefault, false);
          assert.ok(hasLiveExpressionAdapter(entry));
          standaloneExpression += 1;
        }
        assert.equal(hasLiveWardrobeAdapter(entry, 'wardrobe_ui'), false);
      }
      if (cap.hasLiveWardrobe) {
        liveWardrobe += 1;
        seenWardrobeIds.push(entry.id);
        assert.equal(rec.packId, WARDROBE_PACK_ID);
        assert.equal(cap.replacementSystem, 'wardrobe_ui');
        assert.equal(cap.hiddenByDefault, false);
        assert.equal((cap.flags & CAPABILITY_FLAGS.LIVE_WARDROBE) !== 0, true);
        assert.equal((cap.flags & CAPABILITY_FLAGS.HIDDEN_REPLACEMENT) !== 0, false);
        assert.equal(hasLiveWeatherAdapter(entry, 'wardrobe_ui'), false);
        assert.equal(hasLiveExpressionAdapter(entry, 'wardrobe_ui'), false);

        const decoded = capabilitiesFromFlags(cap.flags, cap.replacementSystem);
        assert.equal(decoded.hasLiveWardrobe, true);
        assert.equal(decoded.hiddenByDefault, false);
        assert.ok(decoded.list.includes('wardrobe'));
        const row = { capabilityFlags: cap.flags, replacementSystem: cap.replacementSystem, hiddenByDefault: false };
        assert.equal(matchesCapabilityFilter(row, 'wardrobe'), true);
        assert.equal(matchesCapabilityFilter(row, 'static'), false);
        assert.equal(matchesCapabilityFilter(row, 'replacement_stub'), false);
        assert.equal(formatPrimaryCapabilityBadge(row).label, '衣橱试穿');
      }
      if (cap.hiddenByDefault) {
        hiddenTotal += 1;
        hiddenBySystem.set(cap.replacementSystem, (hiddenBySystem.get(cap.replacementSystem) || 0) + 1);
      }
    }
  }

  assert.equal(liveWeather, 42);
  assert.equal(liveExpression, 0);
  assert.equal(standaloneExpression, 627);
  assert.equal(liveWardrobe, 4);
  assert.equal(liveWeather + liveExpression + liveWardrobe, 46);
  assert.equal(hiddenTotal, 87);
  assert.deepEqual(seenWardrobeIds.sort(), [...WARDROBE_ATLAS_IDS].sort());
  assert.deepEqual(Object.fromEntries(hiddenBySystem), {
    story_data: 72,
    polity_ui: 9,
    layout: 5,
    marine_encounter: 1,
  });

  // Verify closed 140-ID mirror in PreviewCapabilities accepts every canonical garment
  assert.equal(FASHION_GARMENTS_140_LIST.length, 140);
  const allAtlasCoreIds = new Set();
  for (const id of WARDROBE_ATLAS_IDS) {
    const entry = getRealAtlas(id);
    for (const r of entry.zoneAtlasMeta.records) {
      if (r.sourceTier === 'core_140_catalog') allAtlasCoreIds.add(r.garmentId);
    }
  }
  assert.equal(allAtlasCoreIds.size, 140);
  for (const g of FASHION_GARMENTS_140_LIST) {
    assert.ok(allAtlasCoreIds.has(g.id), `missing core garment ${g.id} in 4 atlas entries`);
  }

  // Single-pack catalog index encode/decode parity for pack_c7_legacy_wardrobe_zone_meta
  const tmpCache = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-t23-wardrobe-idx-'));
  try {
    const [rec] = allSources.filter((r) => r.packId === WARDROBE_PACK_ID);
    const built = await buildCatalogIndex({ root: REPO_ROOT, cacheDir: tmpCache, onlyPack: WARDROBE_PACK_ID, workerCount: 1 });
    assert.equal(built.stats.entryCount, 24);
    assert.equal(built.stats.hiddenReplacementCount, 0);
    assert.equal(built.stats.visibleEntryCount, 24);
    const decoded = decodeCatalogIndex(built.payload, [rec]);
    assert.ok(decoded);
    assert.equal(filterCatalogItems(decoded.items).length, 24);
    const wardrobeFiltered = filterCatalogItems(decoded.items, { capabilityFilter: 'wardrobe' });
    assert.deepEqual(wardrobeFiltered.map((i) => i.entry.id).sort(), [...WARDROBE_ATLAS_IDS].sort());
  } finally {
    fs.rmSync(tmpCache, { recursive: true, force: true });
  }
});

/* ============================================================================
 * 3. Strict Rejection Evidence (Missing/Corrupt/Accessor/Spoofed/Legacy-Only)
 * ========================================================================== */

test('WP-23AL.3 Rejects invalid, missing-spec, accessor, spoofed-pack, static, and legacy-only inputs', async () => {
  const realHead = getRealAtlas('c7_wzone_atlas_head_face');
  const realWorkwear = REAL_WARDROBE_PACK.entries.find((e) => e.id === 'c7_wzone_farm_hemp_shirt');
  assert.ok(realWorkwear);

  // Wrong packId rejected across classifyEntryCapabilities, hasLiveWardrobeAdapter, and buildWardrobePreview
  const wrongPackEntry = { ...cloneAtlasPlain(realHead), packId: 'pack_c1_flora_instanced_botany' };
  assert.equal(hasLiveWardrobeAdapter(wrongPackEntry, 'wardrobe_ui'), false);
  assert.equal(hasLiveWardrobeAdapter(wrongPackEntry), false);
  const wrongPackCap = classifyEntryCapabilities('pack_c1_flora_instanced_botany', realHead);
  assert.equal(wrongPackCap.hasLiveWardrobe, false);
  assert.equal(wrongPackCap.hiddenByDefault, true);
  assert.ok(describeHiddenReplacement(wrongPackCap));
  await assert.rejects(
    buildWardrobePreview(realHead, { packId: 'pack_c1_flora_instanced_botany' }),
    (err) => err?.reason === 'unsupported_wardrobe_preview'
  );
  await assert.rejects(
    buildWardrobePreview(
      { ...cloneAtlasPlain(realHead), packId: WARDROBE_PACK_ID },
      { packId: 'pack_c2_wardrobe_fashion_dyes' }
    ),
    (err) => err?.reason === 'unsupported_wardrobe_preview'
  );

  // Wrong explicit system rejected
  for (const sys of ['weather_fx', 'avatar_expression', 'story_data', 'polity_ui', 'layout', 'marine_encounter', '']) {
    assert.equal(hasLiveWardrobeAdapter(realHead, sys), false, `system=${sys}`);
  }

  // Build bad fixtures
  const badFixtures = [];
  badFixtures.push(['null', null]);
  badFixtures.push(['string', 'c7_wzone_atlas_head_face']);
  badFixtures.push(['array', []]);
  badFixtures.push(['date', new Date()]);
  badFixtures.push(['static_workwear', realWorkwear]);
  badFixtures.push(['unknown_atlas_id', { ...cloneAtlasPlain(realHead), id: 'c7_wzone_atlas_unknown' }]);

  const symObj = cloneAtlasPlain(realHead);
  symObj[Symbol('x')] = 1;
  badFixtures.push(['symbol_key', symObj]);

  const protoObj = cloneAtlasPlain(realHead);
  Object.defineProperty(protoObj, '__proto__', { value: {}, enumerable: true, configurable: true });
  badFixtures.push(['own_proto_key', protoObj]);

  const ctorObj = cloneAtlasPlain(realHead);
  ctorObj.constructor = 'x';
  badFixtures.push(['own_constructor_key', ctorObj]);

  let getterTriggered = 0;
  const getterObj = cloneAtlasPlain(realHead);
  Object.defineProperty(getterObj, 'zoneAtlasMeta', {
    enumerable: true,
    get() {
      getterTriggered += 1;
      return realHead.zoneAtlasMeta;
    },
  });
  badFixtures.push(['getter_zoneAtlasMeta', getterObj]);

  const nonEnumObj = cloneAtlasPlain(realHead);
  Object.defineProperty(nonEnumObj, 'domain', { value: 'wardrobe', enumerable: false });
  badFixtures.push(['non_enumerable_domain', nonEnumObj]);

  const noCreate = cloneAtlasPlain(realHead);
  delete noCreate.createInstance;
  badFixtures.push(['missing_createInstance', noCreate]);

  const wrongDomain = cloneAtlasPlain(realHead);
  wrongDomain.domain = 'story';
  badFixtures.push(['wrong_domain', wrongDomain]);

  const noMeta = cloneAtlasPlain(realHead);
  delete noMeta.zoneAtlasMeta;
  badFixtures.push(['missing_zoneAtlasMeta', noMeta]);

  const badAtlasId = cloneAtlasPlain(realHead);
  badAtlasId.zoneAtlasMeta.atlasId = 'c7_wzone_atlas_upper_torso';
  badFixtures.push(['mismatched_atlasId', badAtlasId]);

  const badSlots = cloneAtlasPlain(realHead);
  badSlots.zoneAtlasMeta.coveredSlots = ['headwear_hat'];
  badFixtures.push(['missing_coveredSlot', badSlots]);

  const singleTint = cloneAtlasPlain(realHead);
  singleTint.iconRecipe.tintChannels = ['primary'];
  badFixtures.push(['single_tint_channel', singleTint]);

  const noIcon = cloneAtlasPlain(realHead);
  delete noIcon.iconRecipe;
  badFixtures.push(['missing_iconRecipe', noIcon]);

  const emptyRecs = cloneAtlasPlain(realHead);
  emptyRecs.zoneAtlasMeta.records = [];
  emptyRecs.zoneAtlasMeta.totalRecords = 0;
  emptyRecs.zoneAtlasMeta.routeCToggleableCount = 0;
  emptyRecs.zoneAtlasMeta.pureRigidCount = 0;
  badFixtures.push(['empty_records', emptyRecs]);

  const sparseRecs = cloneAtlasPlain(realHead);
  delete sparseRecs.zoneAtlasMeta.records[0];
  badFixtures.push(['sparse_records', sparseRecs]);

  const wrongTotal = cloneAtlasPlain(realHead);
  wrongTotal.zoneAtlasMeta.totalRecords -= 1;
  badFixtures.push(['wrong_totalRecords', wrongTotal]);

  const wrongToggleCount = cloneAtlasPlain(realHead);
  wrongToggleCount.zoneAtlasMeta.routeCToggleableCount += 1;
  wrongToggleCount.zoneAtlasMeta.pureRigidCount -= 1;
  badFixtures.push(['wrong_toggleCount', wrongToggleCount]);

  const dupId = cloneAtlasPlain(realHead);
  dupId.zoneAtlasMeta.records[1].garmentId = dupId.zoneAtlasMeta.records[0].garmentId;
  badFixtures.push(['duplicate_garmentId', dupId]);

  const badLayer = cloneAtlasPlain(realHead);
  badLayer.zoneAtlasMeta.records[0].shellLayer = '2';
  badFixtures.push(['implicit_string_shellLayer', badLayer]);

  const emptyRigid = cloneAtlasPlain(realHead);
  emptyRigid.zoneAtlasMeta.records[0].rigidMicroVoxelZones = [];
  badFixtures.push(['empty_rigidMicroVoxelZones', emptyRigid]);

  const toggleNoSoft = cloneAtlasPlain(realHead);
  const toggleRec = toggleNoSoft.zoneAtlasMeta.records.find((r) => r.canToggleRouteC);
  toggleRec.routeCSoftClothZones = [];
  badFixtures.push(['canToggle_without_softZones', toggleNoSoft]);

  const nanSoft = cloneAtlasPlain(realHead);
  const softRec = nanSoft.zoneAtlasMeta.records.find((r) => r.routeCSoftClothZones.length > 0);
  softRec.routeCSoftClothZones[0].stiffness = Number.NaN;
  badFixtures.push(['nan_soft_stiffness', nanSoft]);

  // Legacy/workwear-only records (no core_140_catalog runtime garments)
  const legacyOnly = cloneAtlasPlain(realHead);
  legacyOnly.zoneAtlasMeta.records = legacyOnly.zoneAtlasMeta.records.filter(
    (r) => r.sourceTier !== 'core_140_catalog'
  );
  legacyOnly.zoneAtlasMeta.totalRecords = legacyOnly.zoneAtlasMeta.records.length;
  legacyOnly.zoneAtlasMeta.routeCToggleableCount = legacyOnly.zoneAtlasMeta.records.filter(
    (r) => r.canToggleRouteC
  ).length;
  legacyOnly.zoneAtlasMeta.pureRigidCount =
    legacyOnly.zoneAtlasMeta.totalRecords - legacyOnly.zoneAtlasMeta.routeCToggleableCount;
  badFixtures.push(['legacy_only_records', legacyOnly]);

  // Missing core_140 samples in one of the two covered slots
  const missingFaceCore = cloneAtlasPlain(realHead);
  missingFaceCore.zoneAtlasMeta.records = missingFaceCore.zoneAtlasMeta.records.filter(
    (r) => !(r.sourceTier === 'core_140_catalog' && r.slot === 'face_accessory')
  );
  missingFaceCore.zoneAtlasMeta.totalRecords = missingFaceCore.zoneAtlasMeta.records.length;
  missingFaceCore.zoneAtlasMeta.routeCToggleableCount = missingFaceCore.zoneAtlasMeta.records.filter(
    (r) => r.canToggleRouteC
  ).length;
  missingFaceCore.zoneAtlasMeta.pureRigidCount =
    missingFaceCore.zoneAtlasMeta.totalRecords - missingFaceCore.zoneAtlasMeta.routeCToggleableCount;
  badFixtures.push(['missing_one_slot_core_samples', missingFaceCore]);

  // Unknown core garment ID
  const unknownCore = cloneAtlasPlain(realHead);
  const coreIdx = unknownCore.zoneAtlasMeta.records.findIndex((r) => r.sourceTier === 'core_140_catalog');
  unknownCore.zoneAtlasMeta.records[coreIdx].garmentId = 'hat_fake_unregistered_999';
  badFixtures.push(['unknown_core_garmentId', unknownCore]);

  // Cross-slot core garment ID
  const crossSlotCore = cloneAtlasPlain(realHead);
  crossSlotCore.zoneAtlasMeta.records[coreIdx].garmentId = 'upper_sunspire_velvet_tailcoat';
  badFixtures.push(['cross_slot_core_garmentId', crossSlotCore]);

  for (const [label, bad] of badFixtures) {
    assert.equal(hasLiveWardrobeAdapter(bad, 'wardrobe_ui'), false, `${label}: adapter must be false`);
    await assert.rejects(
      buildWardrobePreview(bad, { packId: WARDROBE_PACK_ID }),
      (err) => err?.reason === 'unsupported_wardrobe_preview',
      `${label}: buildWardrobePreview must reject`
    );
  }
  assert.equal(getterTriggered, 0, 'zoneAtlasMeta getter must never be invoked');

  // Invalid options, stale token, and aborted signal
  await assert.rejects(
    buildWardrobePreview(realHead, { packId: WARDROBE_PACK_ID, raceId: 'unknown_race' }),
    (err) => err?.reason === 'invalid_race_id'
  );
  await assert.rejects(
    buildWardrobePreview(realHead, { packId: WARDROBE_PACK_ID, heightScale: 2.5 }),
    (err) => err?.reason === 'invalid_height_scale'
  );
  await assert.rejects(
    buildWardrobePreview(realHead, { packId: WARDROBE_PACK_ID, bodyBuildId: 'giant' }),
    (err) => err?.reason === 'invalid_body_build'
  );
  await assert.rejects(
    buildWardrobePreview(realHead, { packId: WARDROBE_PACK_ID, isStale: () => true }),
    (err) => err?.reason === 'stale_generation'
  );
  const ac = new AbortController();
  ac.abort();
  await assert.rejects(
    buildWardrobePreview(realHead, { packId: WARDROBE_PACK_ID, signal: ac.signal }),
    (err) => err?.reason === 'stale_generation'
  );
});

/* ============================================================================
 * 4. Interactive Try-On, Dual-Channel Dyeing, Reset, Update & Disposal
 * ========================================================================== */

test('WP-23AL.4 All 4 real atlas entries support slot/garment/dye switching, reset, suspend, and idempotent disposal', async () => {
  const expectedCounts = {
    c7_wzone_atlas_head_face: { live: 40, excluded: 41, total: 81, slots: ['headwear_hat', 'face_accessory'] },
    c7_wzone_atlas_upper_torso: { live: 20, excluded: 35, total: 55, slots: ['upper_outfit'] },
    c7_wzone_atlas_lower_foot: { live: 40, excluded: 25, total: 65, slots: ['lower_outfit', 'footwear_shoes'] },
    c7_wzone_atlas_cloak_waist: { live: 40, excluded: 38, total: 78, slots: ['cloak_backpiece', 'waist_ornament'] },
  };

  for (const id of WARDROBE_ATLAS_IDS) {
    const entry = getRealAtlas(id);
    const exp = expectedCounts[id];
    const preview = await buildWardrobePreview(entry, { packId: WARDROBE_PACK_ID });
    assert.equal(typeof preview.update, 'function');
    assert.equal(typeof preview.dispose, 'function');
    assert.equal(preview.handle.nativePreview, true);
    assert.equal(preview.handle.ephemeralPreview, true);
    assert.equal(preview.handle.assetId, id);

    const { stage, group } = preview.handle;
    const init = stage.inspection;
    assert.equal(init.kind, 'wardrobe');
    assert.equal(init.entryId, id);
    assert.equal(init.liveSampleCount, exp.live);
    assert.equal(init.excludedRecordCount, exp.excluded);
    assert.equal(init.totalRecordCount, exp.total);
    assert.deepEqual([...init.coveredSlots], exp.slots);
    assert.equal(init.activeSlot, exp.slots[0]);
    const initialGarmentId = init.equippedSlots[exp.slots[0]].garmentId;
    assert.equal(init.activeCard.atlasKey, `garment:${initialGarmentId}`);
    assert.ok(init.equippedSlots[exp.slots[0]].partMeshCount > 0);
    for (const mesh of collectMountedMeshes(group)) {
      assert.equal(isDescendantOf(group, mesh), true, `${id}: mounted mesh must descend from handle.group`);
    }

    // Cycle garment and verify change
    const cycled = stage.cycleGarment(1);
    assert.equal(cycled.ok, true);
    assert.notEqual(cycled.garmentId, initialGarmentId);
    assert.equal(stage.inspection.equippedSlots[exp.slots[0]].garmentId, cycled.garmentId);

    // Reject legacy/workwear/unknown garment IDs
    assert.equal(stage.selectGarment('c7_wzone_farm_hemp_shirt').reason, 'unknown_garment_in_atlas');
    assert.equal(stage.selectGarment('hat_nonexistent').reason, 'unknown_garment_in_atlas');

    // Dye primary & accent channels and check real vertex color mutation + hardware protection
    const meshesBefore = collectMountedMeshes(group);
    const hwBefore = sampleChannelColors(meshesBefore, DYE_CHANNEL_HARDWARE_FIXED);
    const dyeA = stage.setDye({ primaryDyeId: 'dye_madder_crimson', accentDyeId: 'dye_turmeric_dark_gold' });
    assert.equal(dyeA.ok, true);
    assert.ok(dyeA.updatedVertices > 0);
    const priA = sampleChannelColors(meshesBefore, DYE_CHANNEL_PRIMARY);
    const accA = sampleChannelColors(meshesBefore, DYE_CHANNEL_ACCENT);

    const dyeB = stage.setDye({ primaryDyeId: 'dye_lapis_royal_blue', accentDyeId: 'dye_malachite_emerald' });
    assert.equal(dyeB.ok, true);
    const priB = sampleChannelColors(meshesBefore, DYE_CHANNEL_PRIMARY);
    const accB = sampleChannelColors(meshesBefore, DYE_CHANNEL_ACCENT);
    const hwAfter = sampleChannelColors(meshesBefore, DYE_CHANNEL_HARDWARE_FIXED);
    assert.ok(priA.length > 0, `${id}: expected primary dye channel vertices`);
    assert.ok(accA.length > 0, `${id}: expected accent dye channel vertices`);
    assert.notDeepEqual(priB, priA, `${id}: primary vertex colors must update`);
    assert.notDeepEqual(accB, accA, `${id}: accent vertex colors must update`);
    assert.deepEqual(hwAfter, hwBefore, `${id}: hardware-fixed vertex colors must stay unchanged`);

    // Reject invalid dyes, getters, and prototype keys
    assert.equal(stage.setDye({ primaryDyeId: 'dye_missing' }).reason, 'unknown_dye');
    assert.equal(stage.setDye({ primaryDyeId: 'toString' }).reason, 'unknown_dye');
    assert.equal(stage.setDye({ accentDyeId: '__proto__' }).reason, 'unknown_dye');
    assert.equal(stage.setDye({}).reason, 'missing_dye_input');
    const badDyeInput = {};
    Object.defineProperty(badDyeInput, 'primaryDyeId', { enumerable: true, get: () => 'dye_madder_crimson' });
    assert.equal(stage.setDye(badDyeInput).reason, 'invalid_options');
    assert.equal(stage.cycleDye('invalid').reason, 'invalid_dye_channel');

    // Switch second slot if multi-slot atlas; reject out-of-atlas slot
    if (exp.slots.length > 1) {
      const s2 = stage.selectSlot(exp.slots[1]);
      assert.equal(s2.ok, true);
      assert.equal(s2.slotId, exp.slots[1]);
      assert.equal(s2.equipped, true);
      assert.ok(stage.inspection.equippedSlots[exp.slots[0]]);
      assert.ok(stage.inspection.equippedSlots[exp.slots[1]]);
    }
    const outsideSlot = exp.slots.includes('upper_outfit') ? 'headwear_hat' : 'upper_outfit';
    assert.equal(stage.selectSlot(outsideSlot).reason, 'unsupported_slot');

    // Update, suspend, and reset bind pose
    const torso = group.getObjectByName('torsoMesh');
    const cape = group.getObjectByName('capePivot');
    const initCapeX = cape.rotation.x;
    preview.update(0.08);
    const afterYaw = torso.rotation.y;
    assert.notEqual(afterYaw, 0);
    stage.setSuspended(true);
    preview.update(0.08);
    assert.equal(torso.rotation.y, afterYaw);
    stage.setSuspended(false);
    preview.update(Number.NaN);
    preview.update(-1);
    assert.equal(torso.rotation.y, afterYaw);

    // Unequip clears slot and restores 18/18 base body regions
    const uneq = stage.unequipSlot(exp.slots[0]);
    assert.equal(uneq.ok, true);
    assert.equal(uneq.equipped, false);
    if (exp.slots.length > 1) {
      assert.equal(stage.unequipSlot(exp.slots[1]).ok, true);
    }
    let bodyRegionCount = 0;
    let visibleBodyRegionCount = 0;
    group.traverse((node) => {
      if (node.isMesh && node.userData?.isBaseBodyRegionMesh) {
        bodyRegionCount += 1;
        if (node.visible) visibleBodyRegionCount += 1;
      }
    });
    assert.equal(bodyRegionCount, 18, `${id}: expected 18 base body regions`);
    assert.equal(visibleBodyRegionCount, 18, `${id}: all 18 base body regions must be visible after unequip`);
    assert.equal(stage.setDye({ slotId: exp.slots[0], primaryDyeId: 'dye_madder_crimson' }).reason, 'slot_empty');

    // Reset restores initial garment, clears secondary slot, restores bind pose
    stage.reset();
    const afterReset = stage.inspection;
    assert.equal(afterReset.activeSlot, exp.slots[0]);
    assert.equal(afterReset.equippedSlots[exp.slots[0]].garmentId, initialGarmentId);
    if (exp.slots.length > 1) {
      assert.equal(afterReset.equippedSlots[exp.slots[1]], null);
    }
    assert.equal(torso.rotation.y, 0);
    assert.equal(cape.rotation.x, initCapeX);

    // Dispose is idempotent, clears children, blocks further mutations, preserves shared material
    const sharedMat = getSharedFashionVoxelMaterial();
    let sharedDisposeCount = 0;
    const origSharedDispose = sharedMat.dispose;
    sharedMat.dispose = () => {
      sharedDisposeCount += 1;
    };
    try {
      preview.dispose();
      preview.dispose();
    } finally {
      sharedMat.dispose = origSharedDispose;
    }
    assert.equal(sharedDisposeCount, 0, 'shared fashion material must never be disposed');
    assert.equal(group.children.length, 0);
    assert.equal(stage.inspection.disposed, true);
    assert.equal(stage.selectGarment(initialGarmentId).reason, 'disposed');
    assert.equal(stage.setDye({ primaryDyeId: 'dye_madder_crimson' }).reason, 'disposed');
    assert.equal(stage.selectSlot(exp.slots[0]).reason, 'disposed');
    assert.equal(stage.unequipSlot(exp.slots[0]).reason, 'disposed');
    assert.doesNotThrow(() => preview.update(0.05));
    assert.doesNotThrow(() => stage.reset());
  }

  // Honest single-channel garment reporting (hat_common_bamboo_rain_kasa has 0 primary vertices)
  const headPreview = await buildWardrobePreview(getRealAtlas('c7_wzone_atlas_head_face'), {
    packId: WARDROBE_PACK_ID,
  });
  try {
    const pick = headPreview.handle.stage.selectGarment('hat_common_bamboo_rain_kasa', 'headwear_hat');
    assert.equal(pick.ok, true);
    const dye = headPreview.handle.stage.setDye({ primaryDyeId: 'dye_madder_crimson', accentDyeId: 'dye_woad_indigo' });
    assert.equal(dye.ok, true);
    assert.equal(dye.primaryVertices, 0);
    assert.ok(dye.accentVertices > 0);
    assert.ok(dye.hardwareProtectedVertices > 0);
  } finally {
    headPreview.dispose();
  }
});

/* ============================================================================
 * 5. Isolation: Player Wardrobe, Shared Resolver & Sibling Preview Instances
 * ========================================================================== */

test('WP-23AL.5 Preview try-on is strictly isolated from player wardrobe, shared resolver, and sibling handles', async () => {
  const playerWardrobe = new WardrobeFashionAndDyeSystem3D();
  const playerSnapshotBefore = JSON.stringify(playerWardrobe.serializeWardrobeState());
  const sharedStatsBefore = JSON.stringify(SHARED_GARMENT_FIT_RESOLVER.getStats());

  const entry = getRealAtlas('c7_wzone_atlas_upper_torso');
  const previewA = await buildWardrobePreview(entry, {
    packId: WARDROBE_PACK_ID,
    wardrobeSystem: playerWardrobe,
  });
  const previewB = await buildWardrobePreview(entry, {
    packId: WARDROBE_PACK_ID,
  });

  try {
    const bInitId = previewB.handle.stage.inspection.equippedSlots.upper_outfit.garmentId;
    const bMeshes = collectMountedMeshes(previewB.handle.group);
    const bColorsBefore = sampleChannelColors(bMeshes, DYE_CHANNEL_PRIMARY);

    // Mutate A heavily
    previewA.handle.stage.cycleGarment(3);
    previewA.handle.stage.setDye({ primaryDyeId: 'dye_madder_crimson', accentDyeId: 'dye_violet_amethyst' });
    previewA.handle.stage.unequipSlot('upper_outfit');
    previewA.handle.stage.reset();
    previewA.handle.stage.setDye({ primaryDyeId: 'dye_madder_crimson' });

    // B stays completely untouched
    assert.equal(previewB.handle.stage.inspection.equippedSlots.upper_outfit.garmentId, bInitId);
    assert.deepEqual(sampleChannelColors(bMeshes, DYE_CHANNEL_PRIMARY), bColorsBefore);

    // Disposing A leaves B operational
    previewA.dispose();
    const bDye = previewB.handle.stage.setDye({ primaryDyeId: 'dye_malachite_emerald' });
    assert.equal(bDye.ok, true);
    assert.notDeepEqual(sampleChannelColors(bMeshes, DYE_CHANNEL_PRIMARY), bColorsBefore);
  } finally {
    previewA.dispose();
    previewB.dispose();
  }

  assert.equal(JSON.stringify(playerWardrobe.serializeWardrobeState()), playerSnapshotBefore);
  assert.equal(JSON.stringify(SHARED_GARMENT_FIT_RESOLVER.getStats()), sharedStatsBefore);
});

/* ============================================================================
 * 6. AssetMuseumViewer Routing, Switch-Away Revert/Dispose & nonStandard Filter
 * ========================================================================== */

test('WP-23AL.6 AssetMuseumViewer routes live wardrobe lazily, reverts/disposes on switch, and preserves nonStandard filter', async () => {
  const storeCalls = [];
  const releaseCalls = [];
  const viewer = createHeadlessViewer({
    showcaseExperience: {
      tryRestoreCachedEntry() {
        return null;
      },
      storeBuiltEntry(item) {
        storeCalls.push(item.entry.id);
      },
      releaseActiveVisual(forceDispose) {
        releaseCalls.push(Boolean(forceDispose));
        while (viewer.turntableGroup.children.length > 0) {
          viewer.turntableGroup.remove(viewer.turntableGroup.children[0]);
        }
        viewer.activeConverted?.dispose?.();
        viewer.activeBuiltHandle?.dispose?.();
        viewer.activeConverted = null;
        viewer.activeBuiltHandle = null;
      },
      onViewerContextChanged() {},
    },
  });

  const headEntry = getRealAtlas('c7_wzone_atlas_head_face');
  const torsoEntry = getRealAtlas('c7_wzone_atlas_upper_torso');
  const headItem = { packId: WARDROBE_PACK_ID, domain: 'wardrobe', pack: REAL_WARDROBE_PACK, entry: headEntry, _hydrated: true };
  const torsoItem = { packId: WARDROBE_PACK_ID, domain: 'wardrobe', pack: REAL_WARDROBE_PACK, entry: torsoEntry, _hydrated: true };

  // Register updates _liveWardrobeCount and preserves nonStandard flag separation
  viewer._registerCatalogItem(headItem);
  assert.equal(headItem.hasLiveWardrobe, true);
  assert.equal(headItem.hiddenByDefault, false);
  assert.equal(viewer._liveWardrobeCount, 1);

  // Render head atlas -> lazy wardrobe preview, never cached in LRU
  const ok1 = await viewer._renderHydratedEntry(headItem, ++viewer._selectionToken);
  assert.equal(ok1, true);
  assert.equal(storeCalls.length, 0, 'ephemeral wardrobe preview must not be stored in LRU cache');
  assert.equal(viewer.activeBuiltHandle.nativePreview, true);
  assert.equal(viewer.activeBuiltHandle.ephemeralPreview, true);
  const firstHandle = viewer.activeBuiltHandle;
  const initHeadId = viewer.activeConverted.stage.inspection.equippedSlots.headwear_hat.garmentId;
  const inspHtml = viewer._renderStageInspectionHtml();
  assert.match(inspHtml, /衣橱分区试穿/);
  assert.match(inspHtml, /隔离试穿/);
  assert.match(viewer.activeConverted.stage.status, /^试穿：/);

  // Mutate active wardrobe try-on
  viewer.activeConverted.stage.cycleGarment(2);
  viewer.activeConverted.stage.setDye({ primaryDyeId: 'dye_madder_crimson' });
  assert.notEqual(viewer.activeConverted.stage.inspection.equippedSlots.headwear_hat.garmentId, initHeadId);

  // Switch to torso atlas -> previous wardrobe preview is force-disposed and reverted
  const ok2 = await viewer._renderHydratedEntry(torsoItem, ++viewer._selectionToken);
  assert.equal(ok2, true);
  assert.equal(releaseCalls[releaseCalls.length - 1], true);
  assert.equal(firstHandle.stage.inspection.disposed, true);
  assert.equal(firstHandle.group.children.length, 0);
  assert.equal(viewer.activeBuiltHandle.assetId, 'c7_wzone_atlas_upper_torso');

  // Switch back to head atlas -> fresh initial state
  const ok3 = await viewer._renderHydratedEntry(headItem, ++viewer._selectionToken);
  assert.equal(ok3, true);
  assert.equal(viewer.activeConverted.stage.inspection.equippedSlots.headwear_hat.garmentId, initHeadId);

  // Stale token rejected without disposing active handle
  const activeBeforeStale = viewer.activeBuiltHandle;
  const staleOk = await viewer._renderHydratedEntry(torsoItem, viewer._selectionToken - 1);
  assert.equal(staleOk, false);
  assert.equal(viewer.activeBuiltHandle, activeBeforeStale);
  assert.equal(activeBeforeStale.stage.inspection.disposed, false);

  // Missing-metadata wardrobe_ui entry does NOT enter WardrobePreview
  const brokenEntry = cloneAtlasPlain(headEntry);
  delete brokenEntry.zoneAtlasMeta;
  const brokenCap = classifyEntryCapabilities(WARDROBE_PACK_ID, brokenEntry);
  assert.equal(brokenCap.hasLiveWardrobe, false);
  assert.equal(brokenCap.hiddenByDefault, true);
  const brokenItem = {
    packId: WARDROBE_PACK_ID,
    domain: 'wardrobe',
    pack: REAL_WARDROBE_PACK,
    entry: brokenEntry,
    capabilityFlags: brokenCap.flags,
    hiddenByDefault: brokenCap.hiddenByDefault,
    _hydrated: true,
  };
  await viewer._renderHydratedEntry(brokenItem, ++viewer._selectionToken);
  assert.equal(viewer.activeBuiltHandle, null);
  assert.equal(viewer.activeConverted.stage, undefined);

  viewer._clearActiveVisual(true);

  // nonStandard filter behavior remains intact alongside live wardrobe entries
  assert.equal(parseViewerUrlParams('?showNonStandard=1').showNonStandard, true);
  assert.equal(parseViewerUrlParams('?showNonStandard=0').showNonStandard, false);
  const mixed = [
    headItem,
    { entry: { id: 'coarse_bldg', name: '待升级建筑' }, capabilityFlags: 0, hiddenByDefault: false, nonStandard: true, qualityStandard: false },
    { entry: { id: 'story_stub', name: '剧情卡' }, capabilityFlags: CAPABILITY_FLAGS.HIDDEN_REPLACEMENT, hiddenByDefault: true, nonStandard: false, qualityStandard: true },
  ];
  assert.deepEqual(filterCatalogItems(mixed).map((i) => i.entry.id), ['c7_wzone_atlas_head_face']);
  assert.deepEqual(
    filterCatalogItems(mixed, { showNonStandard: true }).map((i) => i.entry.id),
    ['c7_wzone_atlas_head_face', 'coarse_bldg']
  );
  assert.deepEqual(
    filterCatalogItems(mixed, { showHiddenReplacements: true, showNonStandard: true }).map((i) => i.entry.id),
    ['c7_wzone_atlas_head_face', 'coarse_bldg', 'story_stub']
  );
});
