/**
 * @file tests/turn23-lazy-01.test.js
 * Turn 23 A9-01 regression suite for `pack_c7_seasonal_crops_orchards_fish`
 * (A9 cold-import meshing removal: 54 -> 0, offline descriptorMetrics.json contract,
 * metadata query isolation, single-entry lazy build isolation, 3-stage crop growth
 * and dual-LOD base-vs-final parity, offline and runtime fail-closed rejection paths
 * including Symbol/accessor/proto-pollution guards, and ResourceScope ownership/rollback hygiene).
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
  packId: 'pack_c7_seasonal_crops_orchards_fish',
  packRelDir: 'src/content/packs/flora/seasonal_crops_orchards_fish',
  packRelFromPacks: 'flora/seasonal_crops_orchards_fish',
  expectedEntryCount: 54,
  expectedOverrideCount: 54,
  expectedIndexExports: Object.freeze([
    'NINE_POLITY_IDS',
    'PACK_BASE_CLASSES_USED',
    'VALID_GROWTH_STAGES',
    'default',
    'pack',
  ]),
  expectedMesherExports: Object.freeze([
    'SHARED_SLOW_LIFE_MATERIALS',
    'VALID_GROWTH_STAGES',
    'VoxelCraftGrid',
    'buildSculptedSlowLifeGrid',
    'buildSlowLifeVisualHandle',
    'lerpColorHex',
    'measureSlowLifeDefaultLod0',
    'modulateProsperityHex',
    'normalizeGrowthStage',
    'packColorHex',
    'shadeColorHex',
  ]),
  sampleIds: Object.freeze([
    'c7_life_spring_gold_wheat_plot',
    'c7_life_early_sweet_cherry_tree',
    'c7_life_golden_pumpkin_patch',
    'c7_life_redspot_brook_trout',
    'c7_life_blueback_river_eel',
    'c7_life_coldspring_taimen',
    'c7_life_deepsea_flat_flounder',
    'c7_life_bamboo_long_fishing_rod',
    'c7_life_warm_straw_brood_nest',
  ]),
});

// Pinned pre-migration baseline (`e88e5f57`, import=54) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  'bb60697f29c418e39939adfc9a1c4af13ba039309ef1ac16b901dd681e399820';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  'c8b97ae3c9184ec34c1b46c824f1dcd60d5c69ee23d376b60cf949f7ce606a17';
const BASELINE_BASE_LOD0_SHA =
  '092cb9850cb8ab31326b529c6e290332ca3170738c84c4cd5a0e4dde9760ae93';
const BASELINE_BASE_LOD1_SHA =
  'c2b84686bd2ab0d83149603bb29d86b90023d612a3b25a058b8fd8c9817cdd3c';
const BASELINE_FINAL_LOD0_SHA =
  'cf422652c4505dc9809c38bd4a89cd5c2a946026ec856db2b7307a588fe5373f';
const BASELINE_FINAL_LOD1_SHA =
  '2165ea49b807b65c3057c8329898e31367bcf8c3b17d9801944c59893e14c7c9';
const BASELINE_BASE_META_SHA =
  '5b4bc381b9e7ee09a0510c568820f55490072a14a50941abce8f2675e9dcff7d';
const BASELINE_CROP_STAGES_SHA =
  'a1fd8315522b89926eba3e428e0a04e33925eb0ac424949e7e41b4c98ac4008f';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const MESHER_PATH = path.join(PACK_DIR, 'voxelSlowLifeMesher.js');
const CROPS_CATALOG_PATH = path.join(PACK_DIR, 'cropsOrchardsCatalog.js');
const FISH_CATALOG_PATH = path.join(PACK_DIR, 'aquaticFishCatalog.js');
const TOOLS_CATALOG_PATH = path.join(PACK_DIR, 'slowLifeToolsCatalog.js');
const SCULPTORS_PATH = path.join(PACK_DIR, 'slowLifeSculptors.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const PACK_REGISTRY_PATH = path.join(REPO_ROOT, 'src/content/packs/PackRegistry.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');

const FORBIDDEN_SMOOTH_WORD_RE =
  /\b(?:sphere|cylinder|cone|torus|torusknot|icosahedron|dodecahedron|octahedron|tetrahedron|capsule|lathe|tube|ring|circle)\b/i;
const EMOJI_RE = /\p{Extended_Pictographic}/u;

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
  let lastResult = null;
  VoxelCraftGrid.prototype.meshWithBakedAO = function countedMesh(...args) {
    calls += 1;
    const res = original.apply(this, args);
    lastResult = res;
    return res;
  };
  try {
    const value = fn(() => calls);
    return { value, calls, lastResult };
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

test('A9-01 cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity', () => {
  const report = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    requireMetrics: true,
    measure: true,
    timeoutMs: 120000,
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
    sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['0'].buildHash])),
    BASELINE_BASE_LOD0_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.base.lods['1'].buildHash])),
    BASELINE_BASE_LOD1_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['0'].buildHash])),
    BASELINE_FINAL_LOD0_SHA
  );
  assert.equal(
    sha256Json(report.entries.map((e) => [e.id, e.measurement.final.lods['1'].buildHash])),
    BASELINE_FINAL_LOD1_SHA
  );
});

test('A9-01 fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, metadata queries, register, and load', () => {
  const script = `
    import { createHash } from 'node:crypto';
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

    const crop = mod.pack.entries.find((e) => e.id === 'c7_life_spring_gold_wheat_plot');
    const fish = mod.pack.entries.find((e) => e.id === 'c7_life_redspot_brook_trout');
    const tool = mod.pack.entries.find((e) => e.id === 'c7_life_bamboo_long_fishing_rod');
    const querySummary = {
      cropStages: crop.cropGrowthMeta.stages.length,
      cropBaseMaxY: crop.budgetVariant.bounds.max.y,
      fishHabitat: fish.aquaticEcologyMeta.waterHabitat,
      fishActions: fish.availableActions.length,
      toolKind: tool.toolRoleMeta.toolKind,
      toolBaseDrawCalls: tool.budgetVariant.budget.declaredDrawCalls,
    };
    const afterQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    const afterScan = { meshCalls, setCalls };

    const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

    const scope = new ResourceScope('cold_load');
    const loaded = await mod.pack.load(scope);
    const afterLoad = {
      meshCalls,
      setCalls,
      instanceCount: loaded.instances.length,
      scopeEntries: scope._entries.size,
      scopeCallbacks: scope._disposeCallbacks.size,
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
      scopeEntries: scope._entries.size,
      scopeCallbacks: scope._disposeCallbacks.size,
    };
    scope.dispose();

    const rootScope = new ResourceScope('cold_pack_loader');
    const packReg = new PackRegistry({
      manifest: {
        schemaVersion: 1,
        contractVersion: 1,
        packs: [
          {
            packId: 'pack_c7_seasonal_crops_orchards_fish',
            domain: 'flora',
            modulePath: './flora/seasonal_crops_orchards_fish/index.js',
            enabled: true,
            loader: async () => mod,
          },
        ],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack('pack_c7_seasonal_crops_orchards_fish');
    const unloaded = loader.unloadPack('pack_c7_seasonal_crops_orchards_fish');
    rootScope.dispose();
    const afterPackLoader = {
      meshCalls,
      setCalls,
      loadedEntries: rec.entries.length,
      unloaded,
      isLoaded: loader.isLoaded('pack_c7_seasonal_crops_orchards_fish'),
    };

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    const baseMeta = mod.pack.entries.map((e) => ({
      id: e.id,
      bounds: e.budgetVariant.bounds,
      colliderBounds: e.budgetVariant.colliders[0].bounds,
      budget: e.budgetVariant.budget,
    }));
    const baseMetaSha = createHash('sha256').update(JSON.stringify(baseMeta)).digest('hex');

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      mesherExports: Object.keys(mesher).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      querySummary,
      categories: {
        flora: mod.pack.entries.filter((e) => e.category === 'flora').length,
        fauna: mod.pack.entries.filter((e) => e.category === 'fauna').length,
        prop: mod.pack.entries.filter((e) => e.category === 'prop').length,
      },
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        budget: countField(mod.pack.entries, 'budget'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        craftTier: countField(mod.pack.entries, 'craftTier'),
        cropGrowthMeta: countField(mod.pack.entries, 'cropGrowthMeta'),
        aquaticEcologyMeta: countField(mod.pack.entries, 'aquaticEcologyMeta'),
        creatureMeta: countField(mod.pack.entries, 'creatureMeta'),
        toolRoleMeta: countField(mod.pack.entries, 'toolRoleMeta'),
        availableActions: countField(mod.pack.entries, 'availableActions'),
        motionProfile: countField(mod.pack.entries, 'motionProfile'),
        motionFit: countField(mod.pack.entries, 'motionFit'),
        allowSubmergedBelowZero: countField(mod.pack.entries, 'allowSubmergedBelowZero'),
        polymorphicInstance: countField(mod.pack.entries, 'polymorphicInstance'),
      },
      baseMetaSha,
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
  assert.deepEqual(out.querySummary, {
    cropStages: 3,
    cropBaseMaxY: 0.65,
    fishHabitat: 'mountain_stream_river',
    fishActions: out.querySummary.fishActions,
    toolKind: out.querySummary.toolKind,
    toolBaseDrawCalls: 2,
  });
  assert.ok(out.querySummary.fishActions >= 1);
  assert.ok(typeof out.querySummary.toolKind === 'string' && out.querySummary.toolKind.length > 0);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterQuery, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 54 });
  assert.equal(out.afterLoad.meshCalls, 0);
  assert.equal(out.afterLoad.setCalls, 0);
  assert.equal(out.afterLoad.instanceCount, 54);
  assert.equal(out.afterLoad.scopeEntries, 0);
  assert.ok(out.afterLoad.scopeCallbacks >= 1);
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 54 });
  assert.deepEqual(out.afterManualDispose, {
    meshCalls: 0,
    setCalls: 0,
    loadedDisposed: true,
    scopeDisposed: false,
    scopeEntries: 0,
    scopeCallbacks: 0,
  });
  assert.deepEqual(out.afterPackLoader, {
    meshCalls: 0,
    setCalls: 0,
    loadedEntries: 54,
    unloaded: true,
    isLoaded: false,
  });
  assert.deepEqual(out.categories, { flora: 24, fauna: 24, prop: 6 });
  assert.deepEqual(out.fieldCounts, {
    bounds: 54,
    colliders: 54,
    budget: 54,
    budgetVariant: 54,
    iconRecipe: 54,
    craftTier: 54,
    cropGrowthMeta: 24,
    aquaticEcologyMeta: 24,
    creatureMeta: 24,
    toolRoleMeta: 6,
    availableActions: 24,
    motionProfile: 24,
    motionFit: 21,
    allowSubmergedBelowZero: 6,
    polymorphicInstance: 9,
  });
  assert.equal(out.baseMetaSha, BASELINE_BASE_META_SHA);
});

test('A9-01 descriptorMetrics.json schema, hygiene, pack JS audit, and 54-entry budgetVariant parity', async () => {
  const rawText = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(rawText.includes(' \u00b7 '), false);
  assert.equal(rawText.includes('\u00b7'), false);
  assert.equal(EMOJI_RE.test(rawText), false);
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

  for (const fileName of ['index.js', 'voxelSlowLifeMesher.js']) {
    const relFromPacks = `${PACK_REGRESSION_CONFIG.packRelFromPacks}/${fileName}`;
    const repoRelPath = `${PACK_REGRESSION_CONFIG.packRelDir}/${fileName}`;
    const src = fs.readFileSync(path.join(REPO_ROOT, repoRelPath), 'utf8');
    const errs = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
    assert.deepEqual(errs, [], `Unexpected auditPackJsSource errors in ${repoRelPath}`);
    const parsed = parseModuleImports(src, repoRelPath, REPO_ROOT);
    const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
    assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}`);
    assert.equal(validateTextHygiene(src, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(src, repoRelPath).ok, true);
    const copyIssues = scanSourceForCopyAndIp(src, repoRelPath);
    assert.deepEqual(copyIssues, [], `Copy/IP issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`);
    assert.equal(src.includes(' \u00b7 '), false);
    assert.equal(src.includes('\u00b7'), false);
    assert.equal(EMOJI_RE.test(src), false);
  }

  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { CROPS_ORCHARDS_SPECS } = await import(pathToFileURL(CROPS_CATALOG_PATH).href);
  const { AQUATIC_FISH_SPECS } = await import(pathToFileURL(FISH_CATALOG_PATH).href);
  const { SLOW_LIFE_TOOLS_SPECS } = await import(pathToFileURL(TOOLS_CATALOG_PATH).href);
  const specById = new Map(
    [...CROPS_ORCHARDS_SPECS, ...AQUATIC_FISH_SPECS, ...SLOW_LIFE_TOOLS_SPECS].map((s) => [s.id, s])
  );
  assert.equal(pack.entries.length, 54);

  const { calls: inspectCalls } = withMeshCounter(() => {
    for (let i = 0; i < 54; i += 1) {
      const finalEntry = pack.entries[i];
      const baseEntry = finalEntry.budgetVariant;
      const spec = specById.get(finalEntry.id);
      assert.ok(spec, `Missing spec for ${finalEntry.id}`);
      assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);

      const row = rowById.get(finalEntry.id);
      assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
      assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
      assert.equal(maxBoundsDiff(baseEntry.colliders[0].bounds, row.metrics.bounds), 0);
      assert.equal(Object.is(baseEntry.bounds.min.y, 0), true);
      assert.equal(Object.isFrozen(baseEntry.bounds), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
      assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
      assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
      assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
      assert.ok(Math.abs(baseEntry.budget.voxelSizeMeters - row.metrics.voxelSizeMeters) <= 1e-6);

      const inst = baseEntry.createInstance();
      assert.equal(inst.id, finalEntry.id);
    }
  });
  assert.equal(inspectCalls, 0);
});

test('A9-01 single-entry lazy build isolation, 3-stage crop growth parity, measure helper cleanup, and failure recovery', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { measureSlowLifeDefaultLod0 } = await import(pathToFileURL(MESHER_PATH).href);
  const { CROPS_ORCHARDS_SPECS } = await import(pathToFileURL(CROPS_CATALOG_PATH).href);
  const { SLOW_LIFE_SCULPTORS } = await import(pathToFileURL(SCULPTORS_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  for (const id of PACK_REGRESSION_CONFIG.sampleIds) {
    const finalEntry = entryById.get(id);
    assert.ok(finalEntry, `Missing entry ${id}`);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);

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
      assert.equal(handle.stats.primitiveCount, expectedLod.primitiveCount);
      assert.equal(handle.stats.drawCalls, expectedLod.drawCalls);
      assert.equal(handle.stats.solidVoxels, expectedLod.solidVoxels);
      assert.equal(handle.stats.distinctColorCount, expectedLod.distinctColorCount);
      assert.ok(Math.abs(handle.stats.voxelSizeMeters - expectedLod.voxelSizeMeters) <= 1e-6);

      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      assert.equal(handle.disposed, true);
      assert.equal(handle.isDisposed(), true);
      assert.equal(handle.object3D.buffers.length, 0);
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
      assert.ok(handle && handle.object3D, `Final build for ${id} LOD${lodLevel} must return object3D`);
      assert.equal(handle.craftTier, 'v3_mastercraft');
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      if (typeof handle.dispose === 'function' && !handle.disposed) {
        handle.dispose();
      }
      if ('disposed' in handle) {
        assert.equal(handle.disposed, true);
      }
    }

    const budgetScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: budgetScope })
    );
    assert.equal(cbCalls, 1, `contractBudget build for ${id} must delegate to base factory (1 mesh call)`);
    assert.equal(cbHandle.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    const cbReport = budgetScope.dispose();
    assert.equal(cbReport.errors.length, 0);
    assert.equal(cbHandle.disposed, true);
  }

  // Verify 3-stage crop growth parity against pre-migration baseline.
  const cropStages = {};
  for (const id of ['c7_life_spring_gold_wheat_plot', 'c7_life_early_sweet_cherry_tree']) {
    const baseEntry = entryById.get(id).budgetVariant;
    cropStages[id] = {};
    for (const st of ['seedling', 'flowering', 'fruiting']) {
      const { value: h, calls } = withMeshCounter(() =>
        baseEntry.buildVisual({ growthStage: st, variantSeed: 0 })
      );
      assert.equal(calls, 1);
      assert.equal(h.growthStage, st);
      cropStages[id][st] = {
        bounds: h.bounds,
        vertexCount: h.stats.vertexCount,
        solidVoxels: h.stats.solidVoxels,
      };
      h.dispose();
      assert.equal(h.disposed, true);
    }
  }
  assert.equal(sha256Json(cropStages), BASELINE_CROP_STAGES_SHA);

  // Verify on-demand measureSlowLifeDefaultLod0 matches stored row and recovers after a transient mesh failure.
  const wheatSpec = CROPS_ORCHARDS_SPECS.find((s) => s.id === 'c7_life_spring_gold_wheat_plot');
  assert.ok(wheatSpec);
  const wheatSculpt = SLOW_LIFE_SCULPTORS[wheatSpec.sculptArchetype];
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  let capturedBuffers = null;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_mesh_failure');
    }
    const res = meshDesc.value.apply(this, args);
    capturedBuffers = res.buffers;
    return res;
  };
  try {
    assert.throws(() => measureSlowLifeDefaultLod0(wheatSpec, wheatSculpt), /simulated_mesh_failure/);
    const measured = measureSlowLifeDefaultLod0(wheatSpec, wheatSculpt);
    const stored = rowById.get(wheatSpec.id).metrics;
    assert.equal(maxBoundsDiff(measured.bounds, stored.bounds), 0);
    assert.equal(measured.vertexCount, stored.declaredVertices);
    assert.equal(measured.declaredPrimitives, stored.declaredPrimitives);
    assert.equal(measured.drawCalls, stored.declaredDrawCalls);
    assert.ok(Array.isArray(capturedBuffers) && capturedBuffers.length === 0);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
});

test('A9-01 offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'a901-metrics-'));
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

    const extraDoc = cloneJson(baseDoc);
    extraDoc.rows.push({
      id: 'c7_life_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c7_life_zzz_nonexistent'), true);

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
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c7_life_spring_gold_wheat_plot');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c7_life_spring_gold_wheat_plot'],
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

test('A9-01 runtime index.js fails closed with 0 mesh calls on corrupt, missing, tampered, Symbol, or accessor descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c7_life_zzz_extra',
    inputDigest: '1'.repeat(64),
    metrics: cloneJson(baseDoc.rows[0].metrics),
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
  inverted.rows[0].metrics.bounds.min.y = inverted.rows[0].metrics.bounds.max.y + 1;
  cases.inverted_bounds = { source: JSON.stringify(inverted), expect: /Inverted bounds/ };

  const nonZeroMinY = cloneJson(baseDoc);
  nonZeroMinY.rows[0].metrics.bounds.min.y = -0.1;
  nonZeroMinY.rows[0].metrics.lod0.bounds.min.y = -0.1;
  cases.nonzero_min_y = { source: JSON.stringify(nonZeroMinY), expect: /Non-zero bounds\.min\.y/ };

  const missingCoord = cloneJson(baseDoc);
  delete missingCoord.rows[0].metrics.bounds.max.z;
  cases.missing_coord = { source: JSON.stringify(missingCoord), expect: /Missing required property/ };

  const boundsLod0 = cloneJson(baseDoc);
  boundsLod0.rows[0].metrics.bounds.max.y += 0.05;
  cases.bounds_lod0_mismatch = { source: JSON.stringify(boundsLod0), expect: /Mismatched bounds vs lod0\.bounds/ };

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
  cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const vsSpecMismatch = cloneJson(baseDoc);
  vsSpecMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
  vsSpecMismatch.rows[0].metrics.lod0.voxelSizeMeters += 0.01;
  cases.voxel_size_spec_mismatch = { source: JSON.stringify(vsSpecMismatch), expect: /voxelSizeMeters mismatch/ };

  const dvMismatch = cloneJson(baseDoc);
  dvMismatch.rows[0].metrics.declaredVertices += 8;
  cases.declared_vertices_mismatch = { source: JSON.stringify(dvMismatch), expect: /declaredVertices mismatch/ };

  const dpMismatch = cloneJson(baseDoc);
  dpMismatch.rows[0].metrics.declaredPrimitives += 1;
  cases.declared_primitives_mismatch = { source: JSON.stringify(dpMismatch), expect: /declaredPrimitives mismatch/ };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[0].metrics.declaredDrawCalls = 3;
  cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

  const ddBudgetCap = cloneJson(baseDoc);
  const floraRow = ddBudgetCap.rows.find((r) => r.id === 'c7_life_spring_gold_wheat_plot');
  floraRow.metrics.declaredDrawCalls = 2;
  floraRow.metrics.lod0.drawCalls = 2;
  cases.declared_draw_calls_budget_cap = {
    source: JSON.stringify(ddBudgetCap),
    expect: /exceeds cap 1/,
  };

  const ddMaterialCap = cloneJson(baseDoc);
  const faunaRow = ddMaterialCap.rows.find((r) => r.id === 'c7_life_redspot_brook_trout');
  faunaRow.metrics.declaredDrawCalls = 2;
  faunaRow.metrics.lod0.drawCalls = 2;
  cases.declared_draw_calls_material_cap = {
    source: JSON.stringify(ddMaterialCap),
    expect: /exceeds shared material count/,
  };

  const zeroVerts = cloneJson(baseDoc);
  zeroVerts.rows[0].metrics.declaredVertices = 0;
  zeroVerts.rows[0].metrics.lod0.vertexCount = 0;
  cases.zero_vertices = { source: JSON.stringify(zeroVerts), expect: /Expected positive safe integer/ };

  const badLodHash = cloneJson(baseDoc);
  badLodHash.rows[0].metrics.lod1.buildHash = 'xyz';
  cases.bad_lod_hash = { source: JSON.stringify(badLodHash), expect: /Invalid buildHash/ };

  cases.null_root = { source: 'null', expect: /root must be a plain object/ };
  cases.non_array_rows = {
    source: '{"version":1,"packId":"pack_c7_seasonal_crops_orchards_fish","rows":{}}',
    expect: /must be an array/,
  };
  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c7_seasonal_crops_orchards_fish","rows":[]}',
    expect: /Forbidden key/,
  };
  cases.constructor_key = {
    source: '{"constructor":{},"version":1,"packId":"pack_c7_seasonal_crops_orchards_fish","rows":[]}',
    expect: /Forbidden key/,
  };
  cases.prototype_key = {
    source: '{"prototype":{},"version":1,"packId":"pack_c7_seasonal_crops_orchards_fish","rows":[]}',
    expect: /Forbidden key/,
  };
  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  // In-memory JS object cases (Symbol keys, accessors, sparse rows, extra array keys, non-plain root).
  const objCases = {
    symbol_root_key: { expect: /Symbol key is forbidden/ },
    symbol_metrics_key: { expect: /Symbol key is forbidden/ },
    symbol_rows_key: { expect: /Symbol key is forbidden/ },
    accessor_root_key: { expect: /Accessor property .* is forbidden/ },
    accessor_row_key: { expect: /Accessor property .* is forbidden/ },
    accessor_metrics_key: { expect: /Accessor property .* is forbidden/ },
    accessor_rows_elem: { expect: /Accessor property .* is forbidden/ },
    sparse_rows: { expect: /Missing required property/ },
    extra_rows_prop: { expect: /Unexpected key/ },
    non_plain_root: { expect: /root must be a plain object/ },
  };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'a901-runtime-'));
  const casesPath = path.join(tmpDir, 'cases.json');
  const hookPath = path.join(tmpDir, 'hook.mjs');
  const registerPath = path.join(tmpDir, 'register.mjs');
  fs.writeFileSync(
    casesPath,
    JSON.stringify(
      Object.fromEntries(Object.entries(cases).map(([k, v]) => [k, { source: v.source ?? null, missing: Boolean(v.missing) }]))
    ),
    'utf8'
  );
  fs.writeFileSync(
    hookPath,
    `
      import fs from 'node:fs';
      import { fileURLToPath } from 'node:url';
      const CASES = JSON.parse(fs.readFileSync(${JSON.stringify(casesPath)}, 'utf8'));
      const BASE_JSON = fs.readFileSync(${JSON.stringify(METRICS_PATH)}, 'utf8');
      export async function resolve(specifier, context, nextResolve) {
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?a901_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('a901_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?a901_case=' + encodeURIComponent(tag) };
        }
        if (specifier.startsWith('virtual:a901_obj:')) {
          return { url: specifier, shortCircuit: true };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?a901_case=')) {
          const tag = new URL(url).searchParams.get('a901_case');
          const spec = CASES[tag];
          if (!spec || spec.missing) {
            throw new Error('missing_metrics_fixture:' + tag);
          }
          return { format: 'json', shortCircuit: true, source: spec.source };
        }
        if (url.includes('seasonal_crops_orchards_fish/index.js?a901_obj=')) {
          const tag = new URL(url).searchParams.get('a901_obj');
          const raw = fs.readFileSync(fileURLToPath(url.split('?')[0]), 'utf8');
          const patched = raw.replace(
            "import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };",
            "import DESCRIPTOR_METRICS from 'virtual:a901_obj:" + tag + "';"
          );
          if (patched === raw) throw new Error('failed_to_patch_index_import');
          return { format: 'module', shortCircuit: true, source: patched };
        }
        if (url.startsWith('virtual:a901_obj:')) {
          const tag = url.slice('virtual:a901_obj:'.length);
          const source = [
            'const doc = ' + BASE_JSON + ';',
            'const sym = Symbol("bad");',
            'let out = doc;',
            'if (' + JSON.stringify(tag) + ' === "symbol_root_key") { out[sym] = 1; }',
            'else if (' + JSON.stringify(tag) + ' === "symbol_metrics_key") { out.rows[0].metrics[sym] = 1; }',
            'else if (' + JSON.stringify(tag) + ' === "symbol_rows_key") { out.rows[sym] = 1; }',
            'else if (' + JSON.stringify(tag) + ' === "accessor_root_key") { Object.defineProperty(out, "version", { get() { return 1; }, enumerable: true }); }',
            'else if (' + JSON.stringify(tag) + ' === "accessor_row_key") { Object.defineProperty(out.rows[0], "id", { get() { return "c7_life_a"; }, enumerable: true }); }',
            'else if (' + JSON.stringify(tag) + ' === "accessor_metrics_key") { Object.defineProperty(out.rows[0].metrics, "hiddenGetter", { get() { return 1; }, enumerable: false }); }',
            'else if (' + JSON.stringify(tag) + ' === "accessor_rows_elem") { Object.defineProperty(out.rows, "0", { get() { return doc.rows[1]; }, enumerable: true, configurable: true }); }',
            'else if (' + JSON.stringify(tag) + ' === "sparse_rows") { delete out.rows[0]; }',
            'else if (' + JSON.stringify(tag) + ' === "extra_rows_prop") { out.rows.extraProp = 1; }',
            'else if (' + JSON.stringify(tag) + ' === "non_plain_root") { class Box {} out = Object.assign(new Box(), doc); }',
            'export default out;',
          ].join('\\n');
          return { format: 'module', shortCircuit: true, source };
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
      const jsonNames = ${JSON.stringify(Object.keys(cases))};
      const objNames = ${JSON.stringify(Object.keys(objCases))};
      const baseUrl = ${JSON.stringify(pathToFileURL(INDEX_PATH).href)};
      const results = {};
      for (const name of jsonNames) {
        const m0 = meshCalls;
        const s0 = setCalls;
        try {
          await import(baseUrl + '?a901_case=' + encodeURIComponent(name));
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
      for (const name of objNames) {
        const m0 = meshCalls;
        const s0 = setCalls;
        try {
          await import(baseUrl + '?a901_obj=' + encodeURIComponent(name));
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
    for (const [name, spec] of [...Object.entries(cases), ...Object.entries(objCases)]) {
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

test('A9-01 ResourceScope ownership, concurrent loads, manual release, error rollback, and minimal scopes', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);

  // pack.load manual dispose unregisters callbacks and never disposes borrowed scope.
  const loadScope = new ResourceScope('a901_load_manual');
  let scopeDisposeCalls = 0;
  const origScopeDispose = loadScope.dispose.bind(loadScope);
  loadScope.dispose = () => {
    scopeDisposeCalls += 1;
    return origScopeDispose();
  };
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.equal(loadScope._entries.size, 0);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(scopeDisposeCalls, 0);
  assert.equal(loadScope._entries.size, 0);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(loadScope.dispose().errors.length, 0);
  assert.equal(scopeDisposeCalls, 1);

  // Two concurrent loads on same scope stay isolated and never collide on track IDs.
  const multiScope = new ResourceScope('a901_load_multi');
  const l1 = await pack.load(multiScope);
  const cbAfter1 = multiScope._disposeCallbacks.size;
  const l2 = await pack.load(multiScope);
  assert.equal(multiScope._entries.size, 0);
  assert.equal(multiScope._disposeCallbacks.size, cbAfter1 * 2);
  l1.dispose();
  assert.equal(l1.disposed, true);
  assert.equal(l2.disposed, false);
  assert.equal(multiScope._disposeCallbacks.size, cbAfter1);
  assert.equal(multiScope.dispose().errors.length, 0);
  assert.equal(l2.disposed, true);
  assert.equal(multiScope._disposeCallbacks.size, 0);

  // pack.load with trackDisposable-only minimal scope uses unique IDs and releases on manual dispose.
  const loadTracked = new Map();
  let loadScopeDisposedFlag = false;
  const loadTrackScope = {
    disposed: false,
    dispose() {
      loadScopeDisposedFlag = true;
    },
    trackDisposable(fn, meta) {
      assert.equal(loadTracked.has(meta.id), false, `Duplicate load trackDisposable id: ${meta.id}`);
      loadTracked.set(meta.id, fn);
      return {
        release() {
          loadTracked.delete(meta.id);
        },
      };
    },
  };
  const lt1 = await pack.load(loadTrackScope);
  const lt2 = await pack.load(loadTrackScope);
  assert.equal(loadTracked.size, 2);
  lt1.dispose();
  assert.equal(lt1.disposed, true);
  assert.equal(lt2.disposed, false);
  assert.equal(loadScopeDisposedFlag, false);
  assert.equal(loadTracked.size, 1);
  for (const fn of loadTracked.values()) fn();
  assert.equal(lt2.disposed, true);
  assert.equal(loadScopeDisposedFlag, false);

  // pack.load with throwing scope.onDispose (1st call in base pack) rolls back cleanly.
  let throwScopeDisposed = false;
  const throwingLoadScope = {
    disposed: false,
    dispose() {
      throwScopeDisposed = true;
    },
    onDispose() {
      throw new Error('simulated_load_on_dispose_error');
    },
  };
  await assert.rejects(() => pack.load(throwingLoadScope), /simulated_load_on_dispose_error/);
  assert.equal(throwScopeDisposed, false);

  // pack.load with already-disposed scope succeeds without tracking; pack.dispose() clears live loads.
  const deadLoadScope = new ResourceScope('a901_load_dead');
  deadLoadScope.dispose();
  const lDead = await pack.load(deadLoadScope);
  assert.equal(lDead.disposed, false);
  const livePackScope = new ResourceScope('a901_pack_dispose');
  const lLive = await pack.load(livePackScope);
  pack.dispose();
  assert.equal(lDead.disposed, true);
  assert.equal(lLive.disposed, true);
  assert.equal(livePackScope.disposed, false);
  assert.equal(livePackScope._disposeCallbacks.size, 0);
  assert.equal(livePackScope.dispose().errors.length, 0);

  // Base visual handle ResourceScope ownership and rollback.
  const sampleFinal = pack.entries.find((e) => e.id === 'c7_life_spring_gold_wheat_plot');
  assert.ok(sampleFinal);
  const sampleBase = sampleFinal.budgetVariant;

  const dupScope = new ResourceScope('a901_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  assert.notEqual(h1, h2);
  assert.equal(dupScope.getStats().activeHandles, 2);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1.object3D.buffers.length, 0);
  assert.equal(h1.object3D.children.length, 0);
  assert.equal(h2.disposed, false);
  assert.ok(h2.object3D.buffers.length >= 1);
  assert.equal(dupScope.getStats().activeHandles, 1);
  h1.dispose();

  // Throwing scope.retain mid-build rolls back h3 buffers/children without harming h2 or leaking entries.
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let rolledBackBuffers = null;
  let rolledBackChildren = null;
  VoxelCraftGrid.prototype.meshWithBakedAO = function captureMesh(...args) {
    const res = meshDesc.value.apply(this, args);
    rolledBackBuffers = res.buffers;
    rolledBackChildren = res.children;
    return res;
  };
  const origRetain = dupScope.retain.bind(dupScope);
  dupScope.retain = () => {
    throw new Error('simulated_retain_failure');
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_retain_failure/);
  } finally {
    dupScope.retain = origRetain;
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.ok(Array.isArray(rolledBackBuffers) && rolledBackBuffers.length === 0);
  assert.ok(Array.isArray(rolledBackChildren) && rolledBackChildren.length === 0);
  assert.equal(dupScope.getStats().activeHandles, 1);
  assert.equal(h2.disposed, false);
  assert.ok(h2.object3D.buffers.length >= 1);

  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(h2.object3D.buffers.length, 0);
  assert.equal(dupScope._entries.size, 0);
  assert.equal(dupScope._disposeCallbacks.size, 0);

  // Minimal onDispose-only scope cancels callback on manual dispose.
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
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(hMini.object3D.buffers.length, 0);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Minimal trackDisposable-only scope uses unique monotonic IDs and disposes cleanly.
  const trackedMap = new Map();
  const trackDispScope = {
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
  const ht1 = sampleBase.buildVisual({ lodLevel: 0, scope: trackDispScope });
  const ht2 = sampleBase.buildVisual({ lodLevel: 0, scope: trackDispScope });
  assert.equal(trackedMap.size, 2);
  ht1.dispose();
  assert.equal(ht1.disposed, true);
  assert.equal(ht2.disposed, false);
  assert.equal(trackedMap.size, 1);
  for (const fn of trackedMap.values()) fn();
  assert.equal(ht2.disposed, true);

  // Minimal track-only scope returning itself must never have scope.dispose() invoked.
  let selfTrackScopeDisposed = false;
  let trackedResource = null;
  const selfTrackScope = {
    disposed: false,
    dispose() {
      selfTrackScopeDisposed = true;
    },
    track(res) {
      trackedResource = res;
      return selfTrackScope;
    },
  };
  const hSelf = sampleBase.buildVisual({ lodLevel: 0, scope: selfTrackScope });
  assert.equal(trackedResource, hSelf);
  hSelf.dispose();
  assert.equal(hSelf.disposed, true);
  assert.equal(selfTrackScopeDisposed, false);

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('a901_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(hDead.object3D.buffers.length, 0);

  // Throwing trackDisposable rolls back buffers/children before rethrowing.
  let failedBufs = null;
  let failedChildren = null;
  VoxelCraftGrid.prototype.meshWithBakedAO = function captureFail(...args) {
    const res = meshDesc.value.apply(this, args);
    failedBufs = res.buffers;
    failedChildren = res.children;
    return res;
  };
  const throwingTrackScope = {
    disposed: false,
    trackDisposable() {
      throw new Error('simulated_scope_track_error');
    },
  };
  try {
    assert.throws(
      () => sampleBase.buildVisual({ lodLevel: 0, scope: throwingTrackScope }),
      /simulated_scope_track_error/
    );
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.ok(Array.isArray(failedBufs) && failedBufs.length === 0);
  assert.ok(Array.isArray(failedChildren) && failedChildren.length === 0);
});
