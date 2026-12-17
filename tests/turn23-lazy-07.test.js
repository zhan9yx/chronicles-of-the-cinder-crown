/**
 * @file tests/turn23-lazy-07.test.js
 * Turn 23 A9 regression suite for `pack_c7_legacy_wardrobe_zone_meta`
 * (cold-import meshing removal: 20 -> 0, offline descriptorMetrics.json contract,
 * zone-index and borrowed garment query isolation, single-entry lazy build isolation,
 * measureWorkwearLod0 and dual-channel dye parity, dual-LOD base-vs-final parity,
 * offline and runtime fail-closed rejection paths, and ResourceScope ownership/rollback hygiene).
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  computeEntryInputDigest,
  computePackSourceSummary,
  inspectPackImports,
} from '../scripts/engineering/lib/pack-imports.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const PACK_REGRESSION_CONFIG = Object.freeze({
  packId: 'pack_c7_legacy_wardrobe_zone_meta',
  packRelDir: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta',
  packRelFromPacks: 'wardrobe/legacy_wardrobe_zone_meta',
  expectedEntryCount: 24,
  expectedAtlasCount: 4,
  expectedGarmentCount: 20,
  expectedOverrideCount: 24,
  expectedZoneIndexCount: 279,
  expectedIndexExports: Object.freeze([
    'BASE_CLASSES_USED',
    'DAILY_WORKWEAR_GARMENT_ENTRIES',
    'LEGACY_WARDROBE_PACK_ENTRIES',
    'LEGACY_WARDROBE_SLOT_DEFAULTS',
    'LEGACY_WARDROBE_ZONE_INDEX',
    'LEGACY_WARDROBE_ZONE_LIST',
    'NINE_POLITY_IDS',
    'WORKWEAR_SHARED_MATERIAL_KEYS',
    'ZONE_ATLAS_NARRATIVE_ENTRIES',
    'default',
    'pack',
    'parseDyeHex',
    'resolveGarmentRigidSoftZones',
  ]),
  expectedMesherExports: Object.freeze([
    'CH_EMPTY',
    'CH_FIXED',
    'CH_PRIMARY',
    'CH_SECONDARY',
    'SHADE_BASE',
    'SHADE_DARK',
    'SHADE_DEEP',
    'SHADE_HIGHLIGHT',
    'SHADE_LIGHT',
    'WORKWEAR_SHARED_MATERIAL_KEYS',
    'WorkwearVoxelGrid',
    'buildWorkwearVisualHandle',
    'buildZoneAtlasDataHandle',
    'measureWorkwearLod0',
    'modulateShadeHex',
    'parseDyeHex',
  ]),
  atlasIds: Object.freeze([
    'c7_wzone_atlas_head_face',
    'c7_wzone_atlas_upper_torso',
    'c7_wzone_atlas_lower_foot',
    'c7_wzone_atlas_cloak_waist',
  ]),
  sampleGarmentIds: Object.freeze([
    'c7_wzone_farm_hemp_shirt',
    'c7_wzone_farm_straw_sunhat',
    'c7_wzone_cook_double_button_apron',
    'c7_wzone_forge_oxhide_apron',
    'c7_wzone_alch_multipocket_robe',
    'c7_wzone_trade_silk_collar_coat',
    'c7_wzone_fish_tungoil_slicker',
  ]),
});

// Pinned pre-migration baseline (`e88e5f57`, import=20) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  '43c0ad597060f7ba4fb5427ab6465d46cd06ef8b98560a9bc100318609745250';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  '1bc0548ca39d0d2c68b7dd1ebbf624192a501dd6682f04231da1e317283ce48c';
const BASELINE_BASE_LOD0_SHA =
  '360ed2efb925635c378193980471e093875d0de9cdc7efdaf8e83bb58b4ec84d';
const BASELINE_BASE_LOD1_SHA =
  'f386c4a3c4db88751a517eb26fbed5b7ec6c8cb351ac04db68c4ebb09298f8d7';
const BASELINE_FINAL_LOD0_SHA =
  '8feb254d4619aed9c5a00f016fb6d34389357505c7206350eacb9445fa9c17ac';
const BASELINE_FINAL_LOD1_SHA =
  'aa10abdf55384f59d40e8f49245fcc0f7c6c95c0a1460219472368b380bba85f';
const BASELINE_MEASURE_LOD0_SHA =
  '2ebeeb1e8433ed3f4ada5675e684ea80c098cae10ed6fe24f02883ae085f3d12';
const BASELINE_DYE_PARITY_SHA =
  'a748926667ffe4c77decf5b793e12ce9327f8606274fb5ad0b007b1a59960496';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const MESHER_PATH = path.join(PACK_DIR, 'workwearVoxelMesher.js');
const SPECS_PATH = path.join(PACK_DIR, 'dailyWorkwearSculptors.js');
const MASTERCRAFT_PATH = path.join(PACK_DIR, 'mastercraftPart1.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const PACK_REGISTRY_PATH = path.join(REPO_ROOT, 'src/content/packs/PackRegistry.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');

const FORBIDDEN_SMOOTH_WORD_RE =
  /\b(?:sphere|cylinder|cone|torus|torusknot|icosahedron|dodecahedron|octahedron|tetrahedron|capsule|lathe|tube|ring|circle)\b/i;

function readDiskMetrics() {
  return JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function sha256Json(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function maxBoundsDiff(a, b) {
  let worst = 0;
  for (const corner of ['min', 'max']) {
    for (const axis of ['x', 'y', 'z']) {
      const diff = Math.abs(a[corner][axis] - b[corner][axis]);
      if (diff > worst) worst = diff;
    }
  }
  return worst;
}

function withMeshCounter(fn) {
  const desc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  const original = desc.value;
  let calls = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function countedMesh(...args) {
    calls += 1;
    return original.apply(this, args);
  };
  try {
    const value = fn(() => calls);
    return { value, calls };
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', desc);
  }
}

function runIsolatedNode(code, extraArgs = [], env = {}) {
  const stdout = execFileSync(
    process.execPath,
    [...extraArgs, '--input-type=module', '-e', code],
    {
      cwd: REPO_ROOT,
      env: { ...process.env, ...env },
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    }
  );
  return stdout.trim();
}

test('Turn 23 A9-07 cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity', () => {
  const report = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    requireMetrics: true,
    measure: true,
    timeoutMs: 90000,
  });

  assert.equal(report.ok, true, `Expected clean report, violations=${JSON.stringify(report.violations)}`);
  assert.equal(report.isolated, true);
  assert.equal(report.cold, true);
  assert.equal(report.probeRestored, true);
  assert.equal(report.countsComplete, true);
  assert.deepEqual(report.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.equal(report.entryCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.uniqueEntryCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.registeredCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.loadedInstanceCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.loadDisposed, true);
  assert.equal(report.contractValidation.ok, true);
  assert.deepEqual(report.structureAudit.proxyPaths, []);
  assert.deepEqual(report.structureAudit.getterPaths, []);
  assert.equal(report.overrideSummary.overriddenCount, PACK_REGRESSION_CONFIG.expectedOverrideCount);
  assert.equal(report.descriptorMetrics.status, 'valid');
  assert.equal(report.descriptorMetrics.ok, true);
  assert.equal(report.descriptorMetrics.rowCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.deepEqual(report.descriptorMetrics.errors, []);

  const selfExcluded = report.sourceSummary.excludedFiles.some(
    (item) => item.path === 'descriptorMetrics.json' && item.reason === 'self_reference'
  );
  assert.equal(selfExcluded, true, 'descriptorMetrics.json must be excluded as self_reference from sourceDigest');
  assert.equal(report.sourceSummary.unresolvedImports.length, 0);

  const diskMetrics = readDiskMetrics();
  assert.deepEqual(diskMetrics, report.suggestedDescriptorMetrics);
  assert.equal(report.measureSummary.measuredEntries, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.measureSummary.failedEntries, 0);
  assert.equal(report.measureSummary.baseMeasuredEntries, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.measureSummary.finalMeasuredEntries, PACK_REGRESSION_CONFIG.expectedEntryCount);

  assert.equal(sha256Json(report.entries.map((e) => e.id)), BASELINE_ENTRY_IDS_SHA);
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.descriptorDigest])),
    BASELINE_DESCRIPTOR_DIGESTS_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['0'].buildHash ?? null])),
    BASELINE_BASE_LOD0_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['1'].buildHash ?? null])),
    BASELINE_BASE_LOD1_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['0'].buildHash ?? null])),
    BASELINE_FINAL_LOD0_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['1'].buildHash ?? null])),
    BASELINE_FINAL_LOD1_SHA
  );
});

test('Turn 23 A9-07 fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, zone queries, register, and load', () => {
  const script = `
    import { types } from 'node:util';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { PackLoader, registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
    import { PackRegistry } from ${JSON.stringify(pathToFileURL(PACK_REGISTRY_PATH).href)};
    import { WorldContentRegistry } from ${JSON.stringify(pathToFileURL(REGISTRY_PATH).href)};
    import { ResourceScope } from ${JSON.stringify(pathToFileURL(SCOPE_PATH).href)};

    const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
    const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
    let meshCalls = 0;
    let setCalls = 0;
    VoxelCraftGrid.prototype.meshWithBakedAO = function (...args) {
      meshCalls += 1;
      return meshDesc.value.apply(this, args);
    };
    VoxelCraftGrid.prototype.set = function (...args) {
      setCalls += 1;
      return setDesc.value.apply(this, args);
    };

    const proxyPaths = [];
    const getterPaths = [];
    const scanObj = (obj, label, seen = new WeakSet()) => {
      if (obj === null || typeof obj !== 'object') return;
      if (types.isProxy(obj)) {
        proxyPaths.push(label);
        return;
      }
      if (seen.has(obj)) return;
      seen.add(obj);
      for (const key of Object.getOwnPropertyNames(obj)) {
        if (Array.isArray(obj) && key === 'length') continue;
        const d = Object.getOwnPropertyDescriptor(obj, key);
        if (!d) continue;
        if (typeof d.get === 'function' || typeof d.set === 'function') {
          getterPaths.push(label + '.' + key);
          continue;
        }
        const val = d.value;
        if (val !== null && typeof val === 'object') {
          scanObj(val, label + '.' + key, seen);
        }
      }
    };

    const mod = await import(${JSON.stringify(pathToFileURL(INDEX_PATH).href)});
    const mesher = await import(${JSON.stringify(pathToFileURL(MESHER_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    const sampleGarment = mod.pack.entries.find((e) => e.id === 'c7_wzone_farm_hemp_shirt');
    const sampleAtlas = mod.pack.entries.find((e) => e.id === 'c7_wzone_atlas_upper_torso');
    const zoneRec = mod.resolveGarmentRigidSoftZones('c7_wzone_farm_hemp_shirt');
    const fallbackRec = mod.resolveGarmentRigidSoftZones('upper_outfit');
    const missingRec = mod.resolveGarmentRigidSoftZones('nonexistent_garment_id');
    const atlasTotal = mod.ZONE_ATLAS_NARRATIVE_ENTRIES.reduce(
      (sum, e) => sum + e.zoneAtlasMeta.totalRecords,
      0
    );
    const queryResult = {
      garmentId: sampleGarment.id,
      slot: sampleGarment.garmentMeta.slot,
      canToggleRouteC: sampleGarment.hybridRenderHints.canToggleRouteC,
      boundsMaxY: sampleGarment.bounds.max.y,
      baseBoundsMaxY: sampleGarment.budgetVariant.bounds.max.y,
      atlasId: sampleAtlas.id,
      atlasRecords: sampleAtlas.zoneAtlasMeta.totalRecords,
      atlasTotal,
      zoneIndexCount: mod.LEGACY_WARDROBE_ZONE_LIST.length,
      zoneResolved: zoneRec === mod.LEGACY_WARDROBE_ZONE_INDEX.c7_wzone_farm_hemp_shirt,
      fallbackSlot: fallbackRec.slot,
      missingRec,
    };
    const afterQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.LEGACY_WARDROBE_PACK_ENTRIES) {
      scanObj(e, 'entries[' + e.id + ']');
    }
    const afterScan = { meshCalls, setCalls };

    const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

    const scope = new ResourceScope('cold_load');
    let scopeDisposeCalls = 0;
    const origScopeDispose = scope.dispose.bind(scope);
    scope.dispose = () => {
      scopeDisposeCalls += 1;
      return origScopeDispose();
    };
    const loaded = await mod.pack.load(scope);
    const afterLoad = {
      meshCalls,
      setCalls,
      instanceCount: loaded.instances.length,
      hasZoneIndex: loaded.legacyWardrobeZoneIndex === mod.LEGACY_WARDROBE_ZONE_INDEX,
      hasResolver: loaded.resolveGarmentRigidSoftZones === mod.resolveGarmentRigidSoftZones,
    };

    const extraInstances = mod.pack.entries.map((e) => e.createInstance());
    const distinctInstanceIds = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const afterCreateInstance = { meshCalls, setCalls, distinctInstanceIds };

    loaded.dispose();
    const afterManualDispose = {
      meshCalls,
      setCalls,
      loadedDisposed: loaded.disposed,
      scopeDisposed: scope.disposed,
      scopeDisposeCalls,
      scopeCallbacks: scope._disposeCallbacks.size,
    };
    origScopeDispose();

    const rootScope = new ResourceScope('cold_pack_loader');
    const packReg = new PackRegistry({
      manifest: {
        schemaVersion: 1,
        contractVersion: 1,
        packs: [
          {
            packId: 'pack_c7_legacy_wardrobe_zone_meta',
            domain: 'wardrobe',
            modulePath: './wardrobe/legacy_wardrobe_zone_meta/index.js',
            enabled: true,
            loader: async () => mod,
          },
        ],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack('pack_c7_legacy_wardrobe_zone_meta');
    const unloaded = loader.unloadPack('pack_c7_legacy_wardrobe_zone_meta');
    rootScope.dispose();
    const afterPackLoader = {
      meshCalls,
      setCalls,
      loadedEntries: rec.entries.length,
      unloaded,
      isLoaded: loader.isLoaded('pack_c7_legacy_wardrobe_zone_meta'),
    };

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      mesherExports: Object.keys(mesher).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      entriesSameRef: mod.pack.entries === mod.LEGACY_WARDROBE_PACK_ENTRIES,
      atlasCount: mod.ZONE_ATLAS_NARRATIVE_ENTRIES.length,
      garmentCount: mod.DAILY_WORKWEAR_GARMENT_ENTRIES.length,
      queryResult,
      proxyPaths,
      getterPaths,
      afterImport,
      afterQuery,
      afterScan,
      afterRegister,
      afterLoad,
      afterCreateInstance,
      afterManualDispose,
      afterPackLoader,
    }));
  `;

  const out = JSON.parse(runIsolatedNode(script));
  assert.deepEqual(out.indexExports, [...PACK_REGRESSION_CONFIG.expectedIndexExports]);
  assert.deepEqual(out.mesherExports, [...PACK_REGRESSION_CONFIG.expectedMesherExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.equal(out.entriesSameRef, true);
  assert.equal(out.atlasCount, PACK_REGRESSION_CONFIG.expectedAtlasCount);
  assert.equal(out.garmentCount, PACK_REGRESSION_CONFIG.expectedGarmentCount);
  assert.equal(out.queryResult.garmentId, 'c7_wzone_farm_hemp_shirt');
  assert.equal(out.queryResult.slot, 'upper_outfit');
  assert.equal(out.queryResult.canToggleRouteC, true);
  assert.ok(out.queryResult.boundsMaxY > 0 && out.queryResult.baseBoundsMaxY > 0);
  assert.equal(out.queryResult.atlasId, 'c7_wzone_atlas_upper_torso');
  assert.equal(out.queryResult.atlasTotal, PACK_REGRESSION_CONFIG.expectedZoneIndexCount);
  assert.equal(out.queryResult.zoneIndexCount, PACK_REGRESSION_CONFIG.expectedZoneIndexCount);
  assert.equal(out.queryResult.zoneResolved, true);
  assert.equal(out.queryResult.fallbackSlot, 'upper_outfit');
  assert.equal(out.queryResult.missingRec, null);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterQuery, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 24 });
  assert.deepEqual(out.afterLoad, {
    meshCalls: 0,
    setCalls: 0,
    instanceCount: 24,
    hasZoneIndex: true,
    hasResolver: true,
  });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 24 });
  assert.deepEqual(out.afterManualDispose, {
    meshCalls: 0,
    setCalls: 0,
    loadedDisposed: true,
    scopeDisposed: false,
    scopeDisposeCalls: 0,
    scopeCallbacks: 0,
  });
  assert.deepEqual(out.afterPackLoader, {
    meshCalls: 0,
    setCalls: 0,
    loadedEntries: 24,
    unloaded: true,
    isLoaded: false,
  });
});

test('Turn 23 A9-07 descriptorMetrics.json schema, hygiene, pack JS audit, and 24-entry budgetVariant parity', async () => {
  const rawText = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(rawText.includes(' \u00b7 '), false);
  assert.equal(rawText.includes('\u00b7'), false);
  assert.equal(FORBIDDEN_SMOOTH_WORD_RE.test(rawText), false);

  const doc = JSON.parse(rawText);
  assert.deepEqual(Object.keys(doc).sort(), ['packId', 'rows', 'version']);
  assert.equal(doc.version, 1);
  assert.equal(doc.packId, PACK_REGRESSION_CONFIG.packId);
  assert.equal(doc.rows.length, PACK_REGRESSION_CONFIG.expectedEntryCount);

  const rowById = new Map();
  let prevId = null;
  for (const row of doc.rows) {
    assert.deepEqual(Object.keys(row).sort(), ['id', 'inputDigest', 'metrics']);
    assert.match(row.inputDigest, /^[0-9a-f]{64}$/);
    if (prevId !== null) assert.ok(prevId < row.id, `Expected sorted rows, got ${row.id} after ${prevId}`);
    prevId = row.id;
    rowById.set(row.id, row);
  }

  for (const fileName of ['index.js', 'workwearVoxelMesher.js']) {
    const relFromPacks = `${PACK_REGRESSION_CONFIG.packRelFromPacks}/${fileName}`;
    const repoRelPath = `${PACK_REGRESSION_CONFIG.packRelDir}/${fileName}`;
    const src = fs.readFileSync(path.join(REPO_ROOT, repoRelPath), 'utf8');
    const errs = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
    assert.deepEqual(errs, [], `Unexpected auditPackJsSource errors in ${repoRelPath}: ${JSON.stringify(errs)}`);
    const parsed = parseModuleImports(src, repoRelPath, REPO_ROOT);
    const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
    assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}`);
    assert.equal(validateTextHygiene(src, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(src, repoRelPath).ok, true);
    const copyIssues = scanSourceForCopyAndIp(src, repoRelPath);
    assert.deepEqual(copyIssues, [], `Copy/IP issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`);
    assert.equal(src.includes(' \u00b7 '), false);
  }

  const {
    pack,
    ZONE_ATLAS_NARRATIVE_ENTRIES,
    DAILY_WORKWEAR_GARMENT_ENTRIES,
  } = await import(pathToFileURL(INDEX_PATH).href);
  const { C7_DAILY_WORKWEAR_SPECS } = await import(pathToFileURL(SPECS_PATH).href);
  const specById = new Map(C7_DAILY_WORKWEAR_SPECS.map((s) => [s.id, s]));
  assert.equal(pack.entries.length, 24);

  const { calls: inspectCalls } = withMeshCounter(() => {
    for (const atlasFinal of ZONE_ATLAS_NARRATIVE_ENTRIES) {
      const base = atlasFinal.budgetVariant;
      const row = rowById.get(atlasFinal.id);
      assert.ok(base && base !== atlasFinal);
      assert.ok(row);
      assert.equal(base.category, 'narrative');
      assert.equal(maxBoundsDiff(base.bounds, row.metrics.bounds), 0);
      assert.deepEqual(base.bounds, { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } });
      assert.equal(base.budget.declaredVertices, 0);
      assert.equal(base.budget.declaredPrimitives, 0);
      assert.equal(base.budget.declaredDrawCalls, 0);
      assert.equal(base.budget.voxelSizeMeters, 0);
      const inst = base.createInstance();
      assert.equal(inst.zoneAtlasMeta, base.zoneAtlasMeta);
    }

    for (const garmentFinal of DAILY_WORKWEAR_GARMENT_ENTRIES) {
      const base = garmentFinal.budgetVariant;
      const spec = specById.get(garmentFinal.id);
      const row = rowById.get(garmentFinal.id);
      assert.ok(base && base !== garmentFinal);
      assert.ok(spec);
      assert.ok(row);
      assert.equal(base.category, 'garment');
      assert.equal(maxBoundsDiff(base.bounds, row.metrics.bounds), 0);
      assert.equal(maxBoundsDiff(base.colliders[0].bounds, row.metrics.bounds), 0);
      assert.equal(base.bounds.min.y, 0);
      assert.equal(Object.isFrozen(base.bounds), true);
      assert.equal(Object.isFrozen(base.bounds.min), true);
      assert.equal(Object.isFrozen(base.bounds.max), true);
      assert.equal(base.budget.declaredVertices, row.metrics.declaredVertices);
      assert.equal(base.budget.declaredPrimitives, row.metrics.declaredPrimitives);
      assert.equal(base.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
      assert.equal(base.budget.declaredDrawCalls, 2);
      assert.ok(Math.abs(base.budget.voxelSizeMeters - spec.voxelSizeMeters) <= 1e-6);
      assert.equal(base.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
      const inst = base.createInstance();
      assert.equal(inst.id, spec.id);
    }
  });
  assert.equal(inspectCalls, 0);
});

test('Turn 23 A9-07 single-entry lazy build isolation, measureWorkwearLod0 parity, dual-channel dyeing, and failure recovery', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack, DAILY_WORKWEAR_GARMENT_ENTRIES } = await import(pathToFileURL(INDEX_PATH).href);
  const { measureWorkwearLod0 } = await import(pathToFileURL(MESHER_PATH).href);
  const { C7_DAILY_WORKWEAR_SPECS } = await import(pathToFileURL(SPECS_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  for (const id of PACK_REGRESSION_CONFIG.atlasIds) {
    const finalEntry = entryById.get(id);
    const baseEntry = finalEntry.budgetVariant;
    assert.ok(finalEntry && baseEntry);

    const baseScope = new ResourceScope(`lazy_atlas_base_${id}`);
    const { value: baseHandle, calls: baseCalls } = withMeshCounter(() =>
      baseEntry.buildVisual({ scope: baseScope })
    );
    assert.equal(baseCalls, 0, `Atlas base build for ${id} must trigger 0 mesh calls`);
    assert.equal(baseHandle.assetId, id);
    assert.equal(baseHandle.disposed, false);
    assert.equal(baseScope.dispose().errors.length, 0);
    assert.equal(baseHandle.disposed, true);
    assert.equal(baseScope._disposeCallbacks.size, 0);

    const cbScope = new ResourceScope(`lazy_atlas_cb_${id}`);
    const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
      finalEntry.buildVisual({ contractBudget: true, scope: cbScope })
    );
    assert.equal(cbCalls, 0, `Atlas contractBudget build for ${id} must delegate to base (0 mesh calls)`);
    assert.equal(cbScope.dispose().errors.length, 0);
    assert.equal(cbHandle.disposed, true);

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_atlas_final_${id}_${lodLevel}`);
      const { value: handle, calls } = withMeshCounter(() =>
        finalEntry.buildVisual({ lodLevel, scope })
      );
      assert.ok(calls >= 1, `Atlas final build for ${id} LOD${lodLevel} must build real mesh geometry`);
      assert.equal(handle.craftTier, 'v3_mastercraft');
      assert.equal(scope.dispose().errors.length, 0);
      if (typeof handle.dispose === 'function' && !handle.disposed) handle.dispose();
      assert.equal(handle.disposed, true);
    }
  }

  for (const id of PACK_REGRESSION_CONFIG.sampleGarmentIds) {
    const finalEntry = entryById.get(id);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);
    assert.ok(finalEntry && baseEntry && row);

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_base_${id}_${lodLevel}`);
      const { value: handle, calls } = withMeshCounter(() =>
        baseEntry.buildVisual({ lodLevel, scope })
      );
      assert.equal(calls, 1, `Base build for ${id} LOD${lodLevel} must trigger exactly 1 mesh call`);
      assert.equal(handle.craftTier, 'v2_sculpted');
      const expectedLod = row.metrics[`lod${lodLevel}`];
      assert.equal(maxBoundsDiff(handle.bounds, expectedLod.bounds), 0);
      assert.equal(handle.stats.vertexCount, expectedLod.vertexCount);
      assert.equal(handle.stats.triangleCount, expectedLod.triangleCount);
      assert.equal(handle.stats.quadCount, expectedLod.quadCount);
      assert.equal(handle.stats.drawCalls, expectedLod.drawCalls);
      assert.equal(handle.stats.solidVoxels, expectedLod.solidVoxels);
      assert.equal(handle.stats.distinctColorCount, expectedLod.distinctColorCount);
      assert.ok(Math.abs(handle.stats.voxelSizeMeters - expectedLod.voxelSizeMeters) <= 1e-6);

      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      assert.equal(handle.disposed, true);
      assert.equal(handle.isDisposed(), true);
      assert.equal(handle.object3D.children.length, 0);
      assert.equal(scope._entries.size, 0);
      assert.equal(scope._disposeCallbacks.size, 0);
    }

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_final_${id}_${lodLevel}`);
      const { value: handle, calls } = withMeshCounter(() =>
        finalEntry.buildVisual({ lodLevel, scope })
      );
      assert.ok(calls >= 1, `Final build for ${id} LOD${lodLevel} must build real mesh geometry`);
      assert.equal(handle.craftTier, 'v3_mastercraft');
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      if (typeof handle.dispose === 'function' && !handle.disposed) handle.dispose();
      assert.equal(handle.disposed, true);
    }

    const budgetScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: budgetScope })
    );
    assert.equal(cbCalls, 1, `contractBudget build for ${id} must delegate to base (1 mesh call)`);
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    assert.equal(budgetScope.dispose().errors.length, 0);
    assert.equal(cbHandle.disposed, true);
  }

  // Verify full 20-entry measureWorkwearLod0 matches pinned baseline.
  const measureMap = {};
  for (const spec of C7_DAILY_WORKWEAR_SPECS) {
    measureMap[spec.id] = measureWorkwearLod0(spec);
  }
  assert.equal(sha256Json(measureMap), BASELINE_MEASURE_LOD0_SHA);

  // Verify on-demand measureWorkwearLod0 recovers cleanly after a transient failure.
  const hempSpec = C7_DAILY_WORKWEAR_SPECS.find((s) => s.id === 'c7_wzone_farm_hemp_shirt');
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(() => measureWorkwearLod0(hempSpec), /simulated_mesh_failure/);
    const recovered = measureWorkwearLod0(hempSpec);
    assert.equal(maxBoundsDiff(recovered.bounds, rowById.get(hempSpec.id).metrics.bounds), 0);
    assert.equal(recovered.verts, rowById.get(hempSpec.id).metrics.declaredVertices);
    assert.equal(recovered.prims, rowById.get(hempSpec.id).metrics.declaredPrimitives);
    assert.equal(recovered.drawCalls, rowById.get(hempSpec.id).metrics.declaredDrawCalls);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }

  // Verify full 20-entry dual-channel dyeing and fixed hardware invariance match pinned baseline.
  const dyeMap = {};
  for (const entry of DAILY_WORKWEAR_GARMENT_ENTRIES) {
    const base = entry.budgetVariant;
    const hDef = base.buildVisual({});
    const hPri = base.buildVisual({ primaryDyeHex: 0xe63946, secondaryDyeHex: '#14b8a6' });
    const fabDef = hDef.object3D.mesh.subMeshes.find((m) => m.channelRole === 'dyeable_fabric');
    const hwDef = hDef.object3D.mesh.subMeshes.find((m) => m.channelRole === 'hardware_fixed');
    const fabPri = hPri.object3D.mesh.subMeshes.find((m) => m.channelRole === 'dyeable_fabric');
    const hwPri = hPri.object3D.mesh.subMeshes.find((m) => m.channelRole === 'hardware_fixed');
    assert.ok(fabDef && hwDef && fabPri && hwPri);
    const hwSame =
      hwDef.colors.length === hwPri.colors.length &&
      hwDef.colors.every((v, i) => v === hwPri.colors[i]);
    assert.equal(hwSame, true, `${entry.id} fixed hardware channel must remain invariant under dyeing`);
    dyeMap[entry.id] = {
      hwSame,
      fabDefSha: sha256Json(Array.from(fabDef.colors)),
      fabPriSha: sha256Json(Array.from(fabPri.colors)),
      hwSha: sha256Json(Array.from(hwDef.colors)),
      voxelStats: hDef.object3D.voxelStats,
      dyeState: hPri.object3D.dyeState,
    };
    hDef.dispose();
    hPri.dispose();
  }
  assert.equal(sha256Json(dyeMap), BASELINE_DYE_PARITY_SHA);
});

test('Turn 23 A9-07 offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23a907-metrics-'));
  const writeCase = (name, obj) => {
    const filePath = path.join(tmpDir, `${name}.json`);
    fs.writeFileSync(filePath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
    return filePath;
  };

  try {
    const missingDoc = cloneJson(baseDoc);
    const removed = missingDoc.rows.pop();
    const missingRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('missing_row', missingDoc),
    });
    assert.equal(missingRes.ok, false);
    assert.equal(missingRes.descriptorMetrics.status, 'incomplete');
    assert.deepEqual(missingRes.descriptorMetrics.missingIds, [removed.id]);

    const missingAtlasDoc = cloneJson(baseDoc);
    const atlasIdx = missingAtlasDoc.rows.findIndex((r) => r.id === 'c7_wzone_atlas_head_face');
    const [removedAtlas] = missingAtlasDoc.rows.splice(atlasIdx, 1);
    const missingAtlasRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('missing_atlas', missingAtlasDoc),
    });
    assert.equal(missingAtlasRes.ok, false);
    assert.equal(missingAtlasRes.descriptorMetrics.status, 'incomplete');
    assert.deepEqual(missingAtlasRes.descriptorMetrics.missingIds, [removedAtlas.id]);

    const extraDoc = cloneJson(baseDoc);
    extraDoc.rows.push({
      id: 'c7_wzone_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c7_wzone_zzz_nonexistent'), true);

    const dupDoc = cloneJson(baseDoc);
    dupDoc.rows.splice(1, 0, cloneJson(dupDoc.rows[0]));
    const dupRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('dup_row', dupDoc),
    });
    assert.equal(dupRes.ok, false);
    assert.equal(dupRes.descriptorMetrics.errors.some((e) => e.code === 'duplicate_metrics_row_id'), true);

    const unsortedDoc = cloneJson(baseDoc);
    [unsortedDoc.rows[0], unsortedDoc.rows[1]] = [unsortedDoc.rows[1], unsortedDoc.rows[0]];
    const unsortedRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('unsorted', unsortedDoc),
    });
    assert.equal(unsortedRes.ok, false);
    assert.equal(unsortedRes.descriptorMetrics.errors.some((e) => e.code === 'unsorted_metrics_rows'), true);

    const staleDoc = cloneJson(baseDoc);
    const oldHex = staleDoc.rows[0].inputDigest;
    staleDoc.rows[0].inputDigest = `${oldHex[0] === 'a' ? 'b' : 'a'}${oldHex.slice(1)}`;
    const staleRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('stale', staleDoc),
    });
    assert.equal(staleRes.ok, false);
    assert.equal(staleRes.descriptorMetrics.status, 'stale');
    assert.deepEqual(staleRes.descriptorMetrics.staleIds, [staleDoc.rows[0].id]);

    const wrongPackDoc = cloneJson(baseDoc);
    wrongPackDoc.packId = 'pack_wrong_id';
    const wrongPackRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('wrong_pack', wrongPackDoc),
    });
    assert.equal(wrongPackRes.ok, false);
    assert.equal(wrongPackRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_pack_id_mismatch'), true);

    const wrongVerDoc = cloneJson(baseDoc);
    wrongVerDoc.version = 2;
    const wrongVerRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('wrong_ver', wrongVerDoc),
    });
    assert.equal(wrongVerRes.ok, false);
    assert.equal(wrongVerRes.descriptorMetrics.errors.some((e) => e.code === 'invalid_metrics_version'), true);

    const extraKeyDoc = cloneJson(baseDoc);
    extraKeyDoc.unexpected = true;
    const extraKeyRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_key', extraKeyDoc),
    });
    assert.equal(extraKeyRes.ok, false);
    assert.equal(extraKeyRes.descriptorMetrics.errors.some((e) => e.code === 'unexpected_metrics_key'), true);

    const driftDoc = cloneJson(baseDoc);
    driftDoc.rows[0].metrics.bounds.max.y += 0.05;
    const driftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('bounds_drift', driftDoc),
    });
    assert.equal(driftRes.ok, false);
    assert.equal(driftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const lodDriftDoc = cloneJson(baseDoc);
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c7_wzone_farm_hemp_shirt');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c7_wzone_farm_hemp_shirt'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c7_nonexistent_pack');
    assert.equal(unknownPackRes.ok, false);
    assert.equal(unknownPackRes.reason, 'unknown_or_disabled_pack');

    // Verify sourceDigest ignores descriptorMetrics.json edits and changes on source edits.
    const packsCopy = path.join(tmpDir, 'packs');
    const miniDir = path.join(packsCopy, 'mini');
    fs.mkdirSync(miniDir, { recursive: true });
    fs.writeFileSync(path.join(miniDir, 'spec.js'), 'export const V = 1;\n', 'utf8');
    fs.writeFileSync(
      path.join(miniDir, 'index.js'),
      'import { V } from "./spec.js";\nimport m from "./descriptorMetrics.json" with { type: "json" };\nexport const x = [V, m.version];\n',
      'utf8'
    );
    fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1}\n', 'utf8');
    const rec = { packId: 'mini', resolvedUrl: pathToFileURL(path.join(miniDir, 'index.js')).href };
    const s1 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1,"rows":[]}\n', 'utf8');
    const s2 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    assert.equal(s1.sourceDigest, s2.sourceDigest);
    assert.equal(computeEntryInputDigest(s1, 'a'), computeEntryInputDigest(s2, 'a'));
    fs.writeFileSync(path.join(miniDir, 'spec.js'), 'export const V = 2;\n', 'utf8');
    const s3 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    assert.notEqual(s1.sourceDigest, s3.sourceDigest);
    assert.notEqual(computeEntryInputDigest(s1, 'a'), computeEntryInputDigest(s3, 'a'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Turn 23 A9-07 runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const garmentIdx = baseDoc.rows.findIndex((r) => r.id === 'c7_wzone_farm_hemp_shirt');
  const atlasIdx = baseDoc.rows.findIndex((r) => r.id === 'c7_wzone_atlas_head_face');
  assert.ok(garmentIdx >= 0 && atlasIdx >= 0);

  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const missingAtlas = cloneJson(baseDoc);
  missingAtlas.rows.splice(atlasIdx, 1);
  cases.missing_atlas_row = { source: JSON.stringify(missingAtlas), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c7_wzone_zzz_extra',
    inputDigest: '1'.repeat(64),
    metrics: cloneJson(baseDoc.rows[garmentIdx].metrics),
  });
  cases.extra_row = { source: JSON.stringify(extra), expect: /Unexpected descriptorMetrics\.json row count/ };

  const dup = cloneJson(baseDoc);
  dup.rows.splice(1, 0, cloneJson(dup.rows[0]));
  cases.duplicate_row = { source: JSON.stringify(dup), expect: /Duplicate descriptorMetrics\.json row/ };

  const unsorted = cloneJson(baseDoc);
  [unsorted.rows[0], unsorted.rows[1]] = [unsorted.rows[1], unsorted.rows[0]];
  cases.unsorted = { source: JSON.stringify(unsorted), expect: /Unsorted descriptorMetrics\.json rows/ };

  const badVer = cloneJson(baseDoc);
  badVer.version = 2;
  cases.bad_version = { source: JSON.stringify(badVer), expect: /Unsupported .* version/ };

  const badPack = cloneJson(baseDoc);
  badPack.packId = 'pack_other';
  cases.bad_pack = { source: JSON.stringify(badPack), expect: /Mismatched descriptorMetrics\.json packId/ };

  const badKey = cloneJson(baseDoc);
  badKey.extraField = 1;
  cases.unexpected_key = { source: JSON.stringify(badKey), expect: /Unexpected key/ };

  const badDigest = cloneJson(baseDoc);
  badDigest.rows[0].inputDigest = 'not-a-sha256';
  cases.bad_digest = { source: JSON.stringify(badDigest), expect: /Invalid inputDigest/ };

  const inverted = cloneJson(baseDoc);
  inverted.rows[garmentIdx].metrics.bounds.min.y = inverted.rows[garmentIdx].metrics.bounds.max.y + 1;
  cases.inverted_bounds = { source: JSON.stringify(inverted), expect: /Inverted bounds/ };

  const degen = cloneJson(baseDoc);
  degen.rows[garmentIdx].metrics.bounds.min.x = 0;
  degen.rows[garmentIdx].metrics.bounds.max.x = 0;
  cases.degenerate_garment_bounds = { source: JSON.stringify(degen), expect: /degenerate bounds/ };

  const nonZeroMinY = cloneJson(baseDoc);
  nonZeroMinY.rows[garmentIdx].metrics.bounds.min.y = 0.01;
  cases.nonzero_garment_min_y = { source: JSON.stringify(nonZeroMinY), expect: /bounds mismatch/ };

  const missingCoord = cloneJson(baseDoc);
  delete missingCoord.rows[garmentIdx].metrics.bounds.max.z;
  cases.missing_coord = { source: JSON.stringify(missingCoord), expect: /Missing required property/ };

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[garmentIdx].metrics.voxelSizeMeters += 0.01;
  cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const negVs = cloneJson(baseDoc);
  negVs.rows[garmentIdx].metrics.voxelSizeMeters = -0.02;
  cases.negative_voxel_size = { source: JSON.stringify(negVs), expect: /Invalid voxelSizeMeters/ };

  const dvMismatch = cloneJson(baseDoc);
  dvMismatch.rows[garmentIdx].metrics.declaredVertices += 8;
  cases.declared_vertices_mismatch = { source: JSON.stringify(dvMismatch), expect: /declaredVertices mismatch/ };

  const dpOutOfRange = cloneJson(baseDoc);
  dpOutOfRange.rows[garmentIdx].metrics.declaredPrimitives = 2;
  cases.declared_primitives_out_of_range = { source: JSON.stringify(dpOutOfRange), expect: /declaredPrimitives mismatch/ };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[garmentIdx].metrics.declaredDrawCalls = 3;
  cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

  const boundsVsLod0 = cloneJson(baseDoc);
  boundsVsLod0.rows[garmentIdx].metrics.bounds.max.y += 0.05;
  cases.bounds_vs_lod0_mismatch = { source: JSON.stringify(boundsVsLod0), expect: /bounds mismatch/ };

  const atlasNonZeroVerts = cloneJson(baseDoc);
  atlasNonZeroVerts.rows[atlasIdx].metrics.declaredVertices = 4;
  cases.atlas_nonzero_verts = { source: JSON.stringify(atlasNonZeroVerts), expect: /declaredVertices mismatch/ };

  const atlasNonZeroBounds = cloneJson(baseDoc);
  atlasNonZeroBounds.rows[atlasIdx].metrics.bounds.max.y = 0.25;
  cases.atlas_nonzero_bounds = { source: JSON.stringify(atlasNonZeroBounds), expect: /bounds mismatch for narrative entry/ };

  const atlasNonZeroVs = cloneJson(baseDoc);
  atlasNonZeroVs.rows[atlasIdx].metrics.voxelSizeMeters = 0.01;
  cases.atlas_nonzero_vs = { source: JSON.stringify(atlasNonZeroVs), expect: /voxelSizeMeters mismatch/ };

  const badLod0 = cloneJson(baseDoc);
  badLod0.rows[garmentIdx].metrics.lod0 = 'invalid';
  cases.bad_lod0_payload = { source: JSON.stringify(badLod0), expect: /Invalid lod0 payload/ };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c7_legacy_wardrobe_zone_meta","rows":[]}',
    expect: /Forbidden key/,
  };

  const lod0Proto = cloneJson(baseDoc);
  const lod0ProtoStr = JSON.stringify(lod0Proto).replace(
    '"lod0":{',
    '"lod0":{"__proto__":{},'
  );
  cases.lod0_proto_key = { source: lod0ProtoStr, expect: /Forbidden key/ };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23a907-runtime-'));
  const casesPath = path.join(tmpDir, 'cases.json');
  const hookPath = path.join(tmpDir, 'hook.mjs');
  const registerPath = path.join(tmpDir, 'register.mjs');
  fs.writeFileSync(
    casesPath,
    JSON.stringify(
      Object.fromEntries(
        Object.entries(cases).map(([k, v]) => [k, { source: v.source ?? null, missing: Boolean(v.missing) }])
      )
    ),
    'utf8'
  );
  fs.writeFileSync(
    hookPath,
    `
      import fs from 'node:fs';
      const CASES = JSON.parse(fs.readFileSync(${JSON.stringify(casesPath)}, 'utf8'));
      export async function resolve(specifier, context, nextResolve) {
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?t23a907_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('t23a907_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?t23a907_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?t23a907_case=')) {
          const tag = new URL(url).searchParams.get('t23a907_case');
          const spec = CASES[tag];
          if (!spec || spec.missing) {
            throw new Error('missing_metrics_fixture:' + tag);
          }
          return { format: 'json', shortCircuit: true, source: spec.source };
        }
        return nextLoad(url, context);
      }
    `,
    'utf8'
  );
  fs.writeFileSync(
    registerPath,
    `import { register } from 'node:module'; register(${JSON.stringify(pathToFileURL(hookPath).href)});\n`,
    'utf8'
  );

  try {
    const runner = `
      import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
      const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
      const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
      let meshCalls = 0;
      let setCalls = 0;
      VoxelCraftGrid.prototype.meshWithBakedAO = function (...args) { meshCalls += 1; return meshDesc.value.apply(this, args); };
      VoxelCraftGrid.prototype.set = function (...args) { setCalls += 1; return setDesc.value.apply(this, args); };
      const names = ${JSON.stringify(Object.keys(cases))};
      const baseUrl = ${JSON.stringify(pathToFileURL(INDEX_PATH).href)};
      const results = {};
      for (const name of names) {
        const m0 = meshCalls;
        const s0 = setCalls;
        try {
          await import(baseUrl + '?t23a907_case=' + encodeURIComponent(name));
          results[name] = { threw: false, message: null, meshCalls: meshCalls - m0, setCalls: setCalls - s0 };
        } catch (err) {
          results[name] = {
            threw: true,
            message: err instanceof Error ? err.message : String(err),
            meshCalls: meshCalls - m0,
            setCalls: setCalls - s0,
          };
        }
      }
      console.log(JSON.stringify(results));
    `;
    const results = JSON.parse(runIsolatedNode(runner, ['--import', pathToFileURL(registerPath).href]));
    for (const [name, spec] of Object.entries(cases)) {
      const res = results[name];
      assert.equal(res.threw, true, `Case "${name}" must reject during import`);
      assert.match(res.message, spec.expect, `Case "${name}" unexpected error: ${res.message}`);
      assert.equal(res.meshCalls, 0, `Case "${name}" must perform 0 mesh calls`);
      assert.equal(res.setCalls, 0, `Case "${name}" must perform 0 grid.set calls`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Turn 23 A9-07 ResourceScope ownership, shared-material refcount, manual release, error rollback, and upgrade passthrough', async () => {
  const { pack, WORKWEAR_SHARED_MATERIAL_KEYS } = await import(pathToFileURL(INDEX_PATH).href);
  const { upgradeLegacyWardrobeEntry } = await import(pathToFileURL(MASTERCRAFT_PATH).href);

  // Unknown entry IDs pass through upgrade helper with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c7_wzone_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeLegacyWardrobeEntry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load manual dispose unregisters callbacks and never disposes borrowed scope.
  const loadScope = new ResourceScope('t23a907_load_manual');
  let borrowedDisposeCalls = 0;
  const origLoadScopeDispose = loadScope.dispose.bind(loadScope);
  loadScope.dispose = () => {
    borrowedDisposeCalls += 1;
    return origLoadScopeDispose();
  };
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(borrowedDisposeCalls, 0);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(origLoadScopeDispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('t23a907_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // pack.load supports already-disposed scope, trackDisposable-only scope, and throwing onDispose.
  const deadLoadScope = new ResourceScope('t23a907_load_dead');
  deadLoadScope.dispose();
  const loadedDead = await pack.load(deadLoadScope);
  assert.equal(loadedDead.disposed, false);
  loadedDead.dispose();
  assert.equal(loadedDead.disposed, true);

  const loadTracked = new Map();
  const loadTrackScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      loadTracked.set(meta.id, fn);
      return { release: () => loadTracked.delete(meta.id) };
    },
  };
  const loadedTracked = await pack.load(loadTrackScope);
  assert.equal(loadTracked.size, 1);
  loadedTracked.dispose();
  assert.equal(loadedTracked.disposed, true);
  assert.equal(loadTracked.size, 0);

  await assert.rejects(
    () =>
      pack.load({
        disposed: false,
        onDispose() {
          throw new Error('simulated_load_on_dispose_error');
        },
      }),
    /simulated_load_on_dispose_error/
  );

  // Atlas data handle supports manual cancellation, trackDisposable-only, already-disposed, and throw rollback.
  const atlasBase = pack.entries.find((e) => e.id === 'c7_wzone_atlas_head_face').budgetVariant;
  const atlasScope = new ResourceScope('t23a907_atlas_manual');
  const ha = atlasBase.buildVisual({ scope: atlasScope });
  assert.equal(atlasScope._disposeCallbacks.size, 1);
  ha.object3D.dispose();
  assert.equal(ha.disposed, true);
  assert.equal(atlasScope.disposed, false);
  assert.equal(atlasScope._disposeCallbacks.size, 0);
  atlasScope.dispose();

  const atlasTracked = new Map();
  const atlasTrackScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      atlasTracked.set(meta.id, fn);
      return { release: () => atlasTracked.delete(meta.id) };
    },
  };
  const hat = atlasBase.buildVisual({ scope: atlasTrackScope });
  assert.equal(atlasTracked.size, 1);
  hat.dispose();
  assert.equal(atlasTracked.size, 0);

  assert.throws(
    () =>
      atlasBase.buildVisual({
        scope: {
          disposed: false,
          onDispose() {
            throw new Error('simulated_atlas_on_dispose_error');
          },
        },
      }),
    /simulated_atlas_on_dispose_error/
  );

  const sampleBase = pack.entries.find((e) => e.id === 'c7_wzone_farm_hemp_shirt').budgetVariant;

  // Duplicate base visuals share 2 materials via refcount while tracking 2 unique geometry entries each.
  const dupScope = new ResourceScope('t23a907_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  assert.notEqual(h1, h2);
  assert.equal(dupScope._entries.size, 6);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  const h1Geoms = h1.object3D.children.map((c) => c.geometry);
  const h2Mats = h2.object3D.children.map((c) => c.material);
  assert.equal(h1.object3D.children[0].material, h2Mats[0]);
  assert.equal(h1.object3D.children[1].material, h2Mats[1]);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1Geoms.every((g) => g.disposed === true), true);
  assert.equal(h2.disposed, false);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);
  assert.equal(dupScope._entries.size, 4);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  h1.dispose();

  // Throwing scope.retain mid-build rolls back h3 without harming live h2 or leaking entries.
  let retainCalls = 0;
  const origRetain = dupScope.retain.bind(dupScope);
  const capturedRejected = [];
  dupScope.retain = (resource, meta) => {
    retainCalls += 1;
    if (retainCalls === 3) {
      capturedRejected.push(resource);
      throw new Error('simulated_retain_failure');
    }
    return origRetain(resource, meta);
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_retain_failure/);
  } finally {
    dupScope.retain = origRetain;
  }
  assert.equal(capturedRejected.length, 1);
  assert.equal(capturedRejected[0].disposed, true);
  assert.equal(dupScope._entries.size, 4);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);

  // Throwing scope.onDispose after retaining rolls back all retained resources cleanly.
  const origOnDispose = dupScope.onDispose.bind(dupScope);
  dupScope.onDispose = () => {
    throw new Error('simulated_on_dispose_failure');
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_on_dispose_failure/);
  } finally {
    dupScope.onDispose = origOnDispose;
  }
  assert.equal(dupScope._entries.size, 4);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);

  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(h2Mats.every((m) => m.disposed === true), true);
  assert.equal(dupScope._entries.size, 0);
  assert.equal(dupScope._disposeCallbacks.size, 0);

  // Minimal onDispose-only scope cancels callback on manual dispose and frees owned fallbacks.
  const callbacks = new Set();
  let cancels = 0;
  const miniScope = {
    disposed: false,
    onDispose(fn) {
      callbacks.add(fn);
      return () => {
        cancels += 1;
        callbacks.delete(fn);
      };
    },
  };
  const hMini = sampleBase.buildVisual({ lodLevel: 0, scope: miniScope });
  const miniGeoms = hMini.object3D.children.map((c) => c.geometry);
  const miniMats = hMini.object3D.children.map((c) => c.material);
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(miniGeoms.every((g) => g.disposed === true), true);
  assert.equal(miniMats.every((m) => m.disposed === true), true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Minimal trackDisposable-only scope uses unique monotonic IDs and disposes cleanly.
  const trackedMap = new Map();
  const trackScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      assert.equal(trackedMap.has(meta.id), false, `Duplicate trackDisposable id: ${meta.id}`);
      trackedMap.set(meta.id, fn);
      return {
        release() {
          trackedMap.delete(meta.id);
        },
      };
    },
  };
  const ht1 = sampleBase.buildVisual({ lodLevel: 0, scope: trackScope });
  const ht2 = sampleBase.buildVisual({ lodLevel: 0, scope: trackScope });
  assert.equal(trackedMap.size, 2);
  ht1.dispose();
  assert.equal(ht1.disposed, true);
  assert.equal(ht2.disposed, false);
  assert.equal(trackedMap.size, 1);
  for (const fn of trackedMap.values()) fn();
  assert.equal(ht2.disposed, true);

  // Throwing trackDisposable rolls back and rethrows cleanly.
  assert.throws(
    () =>
      sampleBase.buildVisual({
        lodLevel: 0,
        scope: {
          disposed: false,
          trackDisposable() {
            throw new Error('simulated_track_disposable_error');
          },
        },
      }),
    /simulated_track_disposable_error/
  );

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('t23a907_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  const deadGeoms = hDead.object3D.children.map((c) => c.geometry);
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(deadGeoms.every((g) => g.disposed === true), true);

  // Borrowed external sharedMaterials are never disposed by handle.dispose().
  const extMat0 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const extMat1 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const hExt = sampleBase.buildVisual({
    lodLevel: 0,
    sharedMaterials: {
      [WORKWEAR_SHARED_MATERIAL_KEYS[0]]: extMat0,
      [WORKWEAR_SHARED_MATERIAL_KEYS[1]]: extMat1,
    },
  });
  hExt.dispose();
  assert.equal(hExt.disposed, true);
  assert.equal(extMat0.disposed, false);
  assert.equal(extMat1.disposed, false);
});
