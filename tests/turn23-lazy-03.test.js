/**
 * @file tests/turn23-lazy-03.test.js
 * Turn 23 A9 (`WP-23AR`) regression suite for `pack_c10_temperate_and_birch_forests`
 * (cold-import meshing removal: 36 -> 0, offline descriptorMetrics.json contract,
 * lazy flora descriptor/stamp/scatter isolation, single-entry lazy build isolation,
 * prosperity/color variation, dual-LOD base-vs-final parity, offline and runtime
 * fail-closed rejection paths, and ResourceScope ownership/rollback hygiene).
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
  ASSET_BUDGETS,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const PACK_REGRESSION_CONFIG = Object.freeze({
  packId: 'pack_c10_temperate_and_birch_forests',
  packRelDir: 'src/content/packs/flora/temperate_and_birch_forests',
  packRelFromPacks: 'flora/temperate_and_birch_forests',
  expectedEntryCount: 36,
  expectedOverrideCount: 36,
  expectedIndexExports: Object.freeze([
    'BIRCH_FOREST_FLORA_ENTRIES',
    'NINE_POLITY_IDS',
    'PACK_ID',
    'default',
    'pack',
    'verifyTemperateBirchPackContract',
  ]),
  expectedMesherExports: Object.freeze([
    'FLORA_SHARED_MATERIAL_KEY',
    'TINT_CHANNEL_MAP',
    'auditGroundedBirchGrid6Bfs',
    'buildBirchBotanicalCraftGrid',
    'buildInstancedMatrixTemplate',
    'buildLazyBirchFloraVisualHandle',
    'cleanBounds',
    'makeMacroStampBoxesForSpec',
    'stampFloraBoxesIntoPainter',
  ]),
  sampleIds: Object.freeze([
    'c10_bir_buttress_giant_whitebirch',
    'c10_bir_twin_trunk_silverbirch',
    'c10_bir_golden_autumn_sugar_maple',
    'c10_bir_waterside_weeping_willow',
    'c10_bir_whitebirch_sapling_thicket',
    'c10_bir_amber_barberry_thicket',
    'c10_bir_ivy_wrapped_tree_stump',
    'c10_bir_broadleaf_wood_fern_clump',
    'c10_bir_bluebell_meadow_tuft',
    'c10_bir_leaf_litter_seedpod_mat',
    'c10_bir_mossy_fallen_birch_log',
  ]),
});

// Pinned pre-migration baseline (`e88e5f57`, import=36) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  '2516d14c7b5ebe933b8485ddbb1b1a4b2e9877db6cf9c19b674bcd0a4991c8bf';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  '6368b34b1048130365ea477afe8ee37191fbae1be931c83a0cc2e360b0ae66fd';
const BASELINE_BASE_LOD0_SHA =
  '1cbecad305997dd2b7b2fb76b67a8f5f3aa3cb321eea83d3fd297cd64661e0d3';
const BASELINE_BASE_LOD1_SHA =
  '72bd78cb85a94a6c2b239e9fd9882fd071f3755762a6814f1097a2ac27c9b599';
const BASELINE_FINAL_LOD0_SHA =
  'dde60a5c54e37e3b36b017f501d97ecd8547b4659ebbb4c9c420f8259c83f0c0';
const BASELINE_FINAL_LOD1_SHA =
  'da27f93316dc40ab99cbc6a460af10529f02842829b36cb1727b35a08dab986b';
const BASELINE_STAMPS_SHA =
  'be63773268142de41eb40694bd235286e98893de9e68a697d9531c970656e611';
const BASELINE_BASE_BOUNDS_SHA =
  'a172c8814eac9c431d728353c2c421854219a12408d5d83128e8a46a439610db';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const MESHER_PATH = path.join(PACK_DIR, 'birchForestMesher.js');
const SPECS_PATH = path.join(PACK_DIR, 'birchForestSpecs.js');
const PART1_PATH = path.join(PACK_DIR, 'mastercraftPart1.js');
const PART2_PATH = path.join(PACK_DIR, 'mastercraftPart2.js');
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

function round3(n) {
  const r = Math.round(Number(n) * 1000) / 1000;
  return r === 0 ? 0 : r;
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

test('A9-03 cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity', () => {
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

test('A9-03 fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, query, stamp, register, and load', () => {
  const script = `
    import { createHash } from 'node:crypto';
    import { types } from 'node:util';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { PackLoader, registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
    import { PackRegistry } from ${JSON.stringify(pathToFileURL(PACK_REGISTRY_PATH).href)};
    import { WorldContentRegistry } from ${JSON.stringify(pathToFileURL(REGISTRY_PATH).href)};
    import { ResourceScope } from ${JSON.stringify(pathToFileURL(SCOPE_PATH).href)};

    const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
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

    const tree = mod.pack.entries.find((e) => e.id === 'c10_bir_buttress_giant_whitebirch');
    const treeQuery = {
      id: tree.id,
      floraStratum: tree.floraStratum,
      colliderCount: tree.colliders.length,
      boundsMinY: tree.bounds.min.y,
      boundsMaxY: tree.bounds.max.y,
      baseBoundsMinY: tree.budgetVariant.bounds.min.y,
      baseBoundsMaxY: tree.budgetVariant.bounds.max.y,
      declaredVertices: tree.budget.declaredVertices,
    };
    const afterQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.BIRCH_FOREST_FLORA_ENTRIES) {
      scanObj(e, 'entries[' + e.id + ']');
    }
    const afterScan = { meshCalls, setCalls };

    const worldReg = new WorldContentRegistry();
    const reg = registerIntoWorldContentRegistry(mod.pack, worldReg);
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

    const scope = new ResourceScope('cold_load');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const stamps = {};
    const baseBounds = {};
    let scatterOk = true;
    let elevOk = true;
    for (let i = 0; i < mod.pack.entries.length; i += 1) {
      const e = mod.pack.entries[i];
      const inst = e.createInstance();
      if (inst === loaded.instances[i]) {
        throw new Error('createInstance returned shared instance for ' + e.id);
      }
      const boxes = [];
      inst.stampGeologicalWonder({ addBox(...a) { boxes.push(a); } }, 0, 0, 0, 0);
      stamps[e.id] = boxes;
      baseBounds[e.id] = e.budgetVariant.bounds;
      const sc1 = inst.sampleColonyScatter(17);
      const sc2 = inst.sampleColonyScatter(17);
      if (!(sc1.instanceMatrices instanceof Float32Array) || sc1.instanceMatrices.length !== sc1.defaultScatterCount * 16) {
        scatterOk = false;
      }
      if (sc1.instanceMatrices[12] !== sc2.instanceMatrices[12]) scatterOk = false;
      if (inst.sampleElevationDelta(3.5, -2.1) !== inst.sampleElevationDelta(3.5, -2.1)) elevOk = false;
    }
    // Clearing pack cache must remain lazy and produce identical stamp boxes on re-query.
    mod.pack.dispose();
    const reBoxes = [];
    worldReg.biomes.get('c10_bir_buttress_giant_whitebirch').stampGeologicalWonder(
      { addBox(...a) { reBoxes.push(a); } }, 0, 0, 0, 0
    );
    const restampMatches = sha(reBoxes) === sha(stamps.c10_bir_buttress_giant_whitebirch);
    const afterInstances = { meshCalls, setCalls, scatterOk, elevOk, restampMatches };

    loaded.dispose();
    const afterManualDispose = {
      meshCalls,
      setCalls,
      loadedDisposed: loaded.disposed,
      scopeDisposed: scope.disposed,
      scopeCallbacks: scope._disposeCallbacks.size,
      scopeEntries: scope._entries.size,
    };
    scope.dispose();

    const rootScope = new ResourceScope('cold_pack_loader');
    const packReg = new PackRegistry({
      manifest: {
        schemaVersion: 1,
        contractVersion: 1,
        packs: [
          {
            packId: 'pack_c10_temperate_and_birch_forests',
            domain: 'flora',
            modulePath: './flora/temperate_and_birch_forests/index.js',
            enabled: true,
            loader: async () => mod,
          },
        ],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack('pack_c10_temperate_and_birch_forests');
    const unloaded = loader.unloadPack('pack_c10_temperate_and_birch_forests');
    rootScope.dispose();
    const afterPackLoader = {
      meshCalls,
      setCalls,
      loadedEntries: rec.entries.length,
      unloaded,
      isLoaded: loader.isLoaded('pack_c10_temperate_and_birch_forests'),
    };

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      mesherExports: Object.keys(mesher).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      contractOk: mod.verifyTemperateBirchPackContract().ok,
      treeQuery,
      stampsSha: sha(stamps),
      baseBoundsSha: sha(baseBounds),
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        discoveryMeta: countField(mod.pack.entries, 'discoveryMeta'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        budget: countField(mod.pack.entries, 'budget'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
        floraStratum: countField(mod.pack.entries, 'floraStratum'),
      },
      proxyPaths,
      getterPaths,
      afterImport,
      afterQuery,
      afterScan,
      afterRegister,
      afterLoad,
      afterInstances,
      afterManualDispose,
      afterPackLoader,
    }));
  `;

  const out = JSON.parse(runIsolatedNode(script));
  assert.deepEqual(out.indexExports, [...PACK_REGRESSION_CONFIG.expectedIndexExports]);
  assert.deepEqual(out.mesherExports, [...PACK_REGRESSION_CONFIG.expectedMesherExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.equal(out.contractOk, true);
  assert.equal(out.treeQuery.id, 'c10_bir_buttress_giant_whitebirch');
  assert.equal(out.treeQuery.floraStratum, 'tall_canopy_tree');
  assert.equal(out.treeQuery.colliderCount, 1);
  assert.equal(out.treeQuery.baseBoundsMinY, 0);
  assert.ok(out.treeQuery.baseBoundsMaxY > 7 && out.treeQuery.boundsMaxY > 5);
  assert.equal(out.stampsSha, BASELINE_STAMPS_SHA);
  assert.equal(out.baseBoundsSha, BASELINE_BASE_BOUNDS_SHA);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterQuery, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 36 });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 36 });
  assert.deepEqual(out.afterInstances, {
    meshCalls: 0,
    setCalls: 0,
    scatterOk: true,
    elevOk: true,
    restampMatches: true,
  });
  assert.deepEqual(out.afterManualDispose, {
    meshCalls: 0,
    setCalls: 0,
    loadedDisposed: true,
    scopeDisposed: false,
    scopeCallbacks: 0,
    scopeEntries: 0,
  });
  assert.deepEqual(out.afterPackLoader, {
    meshCalls: 0,
    setCalls: 0,
    loadedEntries: 36,
    unloaded: true,
    isLoaded: false,
  });
  assert.deepEqual(out.fieldCounts, {
    bounds: 36,
    colliders: 36,
    discoveryMeta: 36,
    iconRecipe: 36,
    budget: 36,
    budgetVariant: 36,
    floraStratum: 36,
  });
});

test('A9-03 descriptorMetrics.json schema, hygiene, pack JS audit, and 36-entry budgetVariant parity', async () => {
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

  for (const fileName of ['index.js', 'birchForestMesher.js']) {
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
  }

  const { pack, BIRCH_FOREST_FLORA_ENTRIES } = await import(pathToFileURL(INDEX_PATH).href);
  const { BIRCH_FOREST_FLORA_SPECS } = await import(pathToFileURL(SPECS_PATH).href);
  const { BIRCH_FOREST_PART1_CONFIGS } = await import(pathToFileURL(PART1_PATH).href);
  const { BIRCH_FOREST_PART2_CONFIGS } = await import(pathToFileURL(PART2_PATH).href);
  const specById = new Map(BIRCH_FOREST_FLORA_SPECS.map((s) => [s.id, s]));
  assert.equal(pack.entries.length, 36);
  assert.equal(Object.keys(BIRCH_FOREST_PART1_CONFIGS).length, 18);
  assert.equal(Object.keys(BIRCH_FOREST_PART2_CONFIGS).length, 18);

  const { calls: inspectCalls } = withMeshCounter(() => {
    for (let i = 0; i < 36; i += 1) {
      const finalEntry = pack.entries[i];
      const modEntry = BIRCH_FOREST_FLORA_ENTRIES[i];
      const baseEntry = finalEntry.budgetVariant;
      const spec = specById.get(finalEntry.id);
      assert.equal(finalEntry, modEntry);
      assert.ok(spec, `Missing spec for ${finalEntry.id}`);
      assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);

      const row = rowById.get(finalEntry.id);
      assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
      assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
      assert.equal(Object.is(baseEntry.bounds.min.y, 0), true);
      assert.equal(Object.isFrozen(baseEntry.bounds), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
      assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
      assert.equal(
        baseEntry.budget.declaredVertices,
        Math.min(row.metrics.lod0.vertexCount, ASSET_BUDGETS.flora.maxVertices)
      );
      assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
      assert.equal(baseEntry.budget.declaredPrimitives, spec.declaredPrimitives);
      assert.equal(baseEntry.budget.declaredDrawCalls, 1);
      assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);

      const col = baseEntry.colliders[0];
      assert.ok(col && col.id === `col_${spec.id}`);
      if (spec.floraStratum === 'tall_canopy_tree') {
        const expectedHalf = round3(Math.max(0.32, spec.voxelSizeMeters * 3.2));
        const expectedTop = round3(Math.min(row.metrics.bounds.max.y * 0.52, 6.2));
        assert.equal(col.isTrigger, false);
        assert.equal(col.layerMask, 1);
        assert.equal(col.bounds.min.x, -expectedHalf);
        assert.equal(col.bounds.max.x, expectedHalf);
        assert.equal(col.bounds.max.y, expectedTop);
      } else {
        assert.equal(col.bounds.max.y, round3(row.metrics.bounds.max.y * 0.85));
        assert.equal(col.bounds.max.x, round3(row.metrics.bounds.max.x * 0.72));
      }
    }
  });
  assert.equal(inspectCalls, 0);
});

test('A9-03 single-entry lazy build isolation, prosperity color variation, dual-LOD parity, and reverse-order disposal', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  for (const id of PACK_REGRESSION_CONFIG.sampleIds) {
    const finalEntry = entryById.get(id);
    assert.ok(finalEntry, `Missing entry ${id}`);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);

    // Build both LOD0 and LOD1 for base entry, verify counts & stats, then dispose in reverse order.
    const baseScope0 = new ResourceScope(`lazy_base_${id}_0`);
    const baseScope1 = new ResourceScope(`lazy_base_${id}_1`);
    const { value: bh0, calls: bc0 } = withMeshCounter(() =>
      baseEntry.buildVisual({ lodLevel: 0, scope: baseScope0, variantSeed: 11 })
    );
    const { value: bh1, calls: bc1 } = withMeshCounter(() =>
      baseEntry.buildVisual({ lodLevel: 1, scope: baseScope1, variantSeed: 11 })
    );
    assert.equal(bc0, 2, `Base LOD0 for ${id} should emit exactly 2 mesh calls (lod0 + lod1 view)`);
    assert.equal(bc1, 2, `Base LOD1 for ${id} should reuse lodStep=2 and emit exactly 2 mesh calls`);
    assert.equal(bh0.craftTier, 'v2_sculpted');
    assert.equal(bh1.craftTier, 'v2_sculpted');
    assert.equal(bh0.object3D.floatingVoxelAudit.floatingVoxelCount, 0);
    assert.equal(maxBoundsDiff(bh0.bounds, row.metrics.lod0.bounds), 0);
    assert.equal(bh0.stats.vertexCount, row.metrics.lod0.vertexCount);
    assert.equal(bh0.stats.primitiveCount, row.metrics.lod0.primitiveCount);
    assert.equal(bh0.stats.drawCalls, 1);
    assert.equal(bh0.stats.exposedColorCount, row.metrics.lod0.exposedColorCount);
    assert.equal(bh1.stats.vertexCount, row.metrics.lod1.vertexCount);
    assert.ok(bh1.stats.vertexCount < bh0.stats.vertexCount, `LOD1 must reduce vertices for ${id}`);
    assert.equal(maxBoundsDiff(bh1.bounds, row.metrics.lod1.bounds), 0);
    assert.equal(bh0.object3D.instanceTemplate.instanceMatrices instanceof Float32Array, true);

    assert.equal(baseScope1.dispose().errors.length, 0);
    assert.equal(bh1.disposed, true);
    assert.equal(bh0.disposed, false);
    assert.equal(baseScope0.dispose().errors.length, 0);
    assert.equal(bh0.disposed, true);
    assert.equal(bh0.object3D.buffers.length, 0);
    assert.equal(bh0.object3D.lod0.attributes, null);
    assert.equal(bh0.object3D.lod1.attributes, null);
    assert.equal(bh0.object3D.instanceTemplate.instanceMatrices, null);
    assert.equal(baseScope0.getStats().activeHandles, 0);
    assert.equal(baseScope1.getStats().activeHandles, 0);

    // Build both LOD0 and LOD1 for final V3 mastercraft entry, dispose in reverse order.
    const finScope0 = new ResourceScope(`lazy_final_${id}_0`);
    const finScope1 = new ResourceScope(`lazy_final_${id}_1`);
    const { value: fh0, calls: fc0 } = withMeshCounter(() =>
      finalEntry.buildVisual({ lodLevel: 0, scope: finScope0 })
    );
    const { value: fh1, calls: fc1 } = withMeshCounter(() =>
      finalEntry.buildVisual({ lodLevel: 1, scope: finScope1 })
    );
    assert.equal(fc0, 1, `Final V3 LOD0 for ${id} should emit 1 mesh call`);
    assert.equal(fc1, 1, `Final V3 LOD1 for ${id} should emit 1 mesh call`);
    assert.equal(fh0.craftTier, 'v3_mastercraft');
    assert.equal(fh1.craftTier, 'v3_mastercraft');
    assert.ok(fh1.stats.vertexCount <= fh0.stats.vertexCount);

    assert.equal(finScope1.dispose().errors.length, 0);
    assert.equal(fh1.disposed, true);
    assert.equal(fh0.disposed, false);
    assert.equal(finScope0.dispose().errors.length, 0);
    assert.equal(fh0.disposed, true);

    // contractBudget delegates to base factory.
    const cbScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: cbScope })
    );
    assert.equal(cbCalls, 2);
    assert.equal(cbHandle.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    assert.equal(cbScope.dispose().errors.length, 0);
    assert.equal(cbHandle.disposed, true);
  }

  // Verify prosperityState modulates vertex colors and rebuild after dispose works cleanly.
  const maple = entryById.get('c10_bir_golden_autumn_sugar_maple').budgetVariant;
  const hFlourish = maple.buildVisual({ lodLevel: 0, prosperityState: 'flourishing' });
  const hRuined = maple.buildVisual({ lodLevel: 0, prosperityState: 'ruined' });
  const cFlourish = Array.from(hFlourish.object3D.buffers[0].colors.slice(0, 60));
  const cRuined = Array.from(hRuined.object3D.buffers[0].colors.slice(0, 60));
  assert.notDeepEqual(cRuined, cFlourish, 'ruined prosperityState must modulate vertex colors');
  hRuined.dispose();
  hFlourish.dispose();
  assert.equal(hRuined.disposed, true);
  assert.equal(hFlourish.disposed, true);

  const hRebuilt = maple.buildVisual({ lodLevel: 0, prosperityState: 'flourishing' });
  assert.equal(hRebuilt.disposed, false);
  assert.deepEqual(Array.from(hRebuilt.object3D.buffers[0].colors.slice(0, 60)), cFlourish);
  hRebuilt.dispose();
  assert.equal(hRebuilt.disposed, true);
});

test('A9-03 offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-lazy03-metrics-'));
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
      id: 'c10_bir_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c10_bir_zzz_nonexistent'), true);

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
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c10_bir_bluebell_meadow_tuft');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c10_bir_bluebell_meadow_tuft'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    // Verify sourceDigest excludes descriptorMetrics.json edits and reacts to source edits.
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

test('A9-03 runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c10_bir_zzz_extra',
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

  const degenerate = cloneJson(baseDoc);
  degenerate.rows[0].metrics.bounds.max.x = degenerate.rows[0].metrics.bounds.min.x;
  cases.degenerate_bounds = { source: JSON.stringify(degenerate), expect: /Degenerate bounds/ };

  const ungrounded = cloneJson(baseDoc);
  ungrounded.rows[0].metrics.bounds.min.y = -0.1;
  cases.ungrounded_bounds = { source: JSON.stringify(ungrounded), expect: /bounds\.min\.y mismatch/ };

  const missingCoord = cloneJson(baseDoc);
  delete missingCoord.rows[0].metrics.bounds.max.z;
  cases.missing_coord = { source: JSON.stringify(missingCoord), expect: /Missing required property/ };

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
  cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const dvOverBudget = cloneJson(baseDoc);
  dvOverBudget.rows[0].metrics.declaredVertices = ASSET_BUDGETS.flora.maxVertices + 1;
  cases.declared_vertices_over = { source: JSON.stringify(dvOverBudget), expect: /declaredVertices exceeds budget/ };

  const dvLodMismatch = cloneJson(baseDoc);
  const bellRow = dvLodMismatch.rows.find((r) => r.id === 'c10_bir_bluebell_meadow_tuft');
  bellRow.metrics.declaredVertices -= 10;
  cases.declared_vertices_mismatch = { source: JSON.stringify(dvLodMismatch), expect: /declaredVertices mismatch/ };

  const dpMismatch = cloneJson(baseDoc);
  dpMismatch.rows[0].metrics.declaredPrimitives += 1;
  cases.declared_primitives_mismatch = { source: JSON.stringify(dpMismatch), expect: /declaredPrimitives mismatch/ };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[0].metrics.declaredDrawCalls = 2;
  cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c10_temperate_and_birch_forests","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-lazy03-runtime-'));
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
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?t23_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('t23_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?t23_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?t23_case=')) {
          const tag = new URL(url).searchParams.get('t23_case');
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
          await import(baseUrl + '?t23_case=' + encodeURIComponent(name));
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

test('A9-03 ResourceScope ownership, duplicate isolation, rollback on throw, and borrowed scope safety', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { FLORA_SHARED_MATERIAL_KEY } = await import(pathToFileURL(MESHER_PATH).href);
  const { upgradeBirchForestPart1Entry } = await import(pathToFileURL(PART1_PATH).href);
  const { upgradeBirchForestPart2Entry } = await import(pathToFileURL(PART2_PATH).href);

  // Unknown entry IDs pass through upgrade helpers with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c10_bir_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeBirchForestPart1Entry(passthrough), passthrough);
    assert.equal(upgradeBirchForestPart2Entry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load manual dispose cancels callback and never disposes borrowed scope.
  const loadScope = new ResourceScope('t23_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(loadScope.dispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('t23_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // Throwing scope.onDispose inside pack.load rejects cleanly without disposing scope.
  let scopeDisposeCalled = false;
  const throwingLoadScope = {
    disposed: false,
    onDispose() {
      throw new Error('simulated_load_on_dispose_error');
    },
    dispose() {
      scopeDisposeCalled = true;
    },
  };
  await assert.rejects(() => pack.load(throwingLoadScope), /simulated_load_on_dispose_error/);
  assert.equal(scopeDisposeCalled, false);

  // trackDisposable-only scope works with pack.load and cancels on manual dispose.
  const loadTracked = new Map();
  const loadTrackScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      loadTracked.set(meta.id, fn);
      return {
        disposed: false,
        release() {
          this.disposed = true;
          loadTracked.delete(meta.id);
        },
      };
    },
    dispose() {
      throw new Error('borrowed scope.dispose must not be called');
    },
  };
  const loaded3 = await pack.load(loadTrackScope);
  assert.equal(loadTracked.size, 1);
  loaded3.dispose();
  assert.equal(loaded3.disposed, true);
  assert.equal(loadTracked.size, 0);

  const sampleFinal = pack.entries.find((e) => e.id === 'c10_bir_bluebell_meadow_tuft');
  assert.ok(sampleFinal);
  const sampleBase = sampleFinal.budgetVariant;

  // Duplicate base visuals receive distinct activeHandles in ResourceScope and release independently.
  const dupScope = new ResourceScope('t23_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope, variantSeed: 5 });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope, variantSeed: 5 });
  assert.notEqual(h1, h2);
  assert.notEqual(h1.object3D, h2.object3D);
  assert.equal(dupScope.getStats().activeHandles, 2);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1.object3D.disposed, true);
  assert.equal(h2.disposed, false);
  assert.equal(dupScope.getStats().activeHandles, 1);
  h1.dispose();

  // Throwing trackDisposable rolls back newly built object3D without touching live h2.
  const origTrack = dupScope.trackDisposable.bind(dupScope);
  let rejectedObj = null;
  dupScope.trackDisposable = (resource, meta) => {
    rejectedObj = resource;
    throw new Error('simulated_track_failure');
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_track_failure/);
  } finally {
    dupScope.trackDisposable = origTrack;
  }
  assert.ok(rejectedObj);
  assert.equal(rejectedObj.disposed, true);
  assert.equal(rejectedObj.buffers.length, 0);
  assert.equal(rejectedObj.lod0.attributes, null);
  assert.equal(rejectedObj.lod1.attributes, null);
  assert.equal(dupScope.getStats().activeHandles, 1);
  assert.equal(h2.disposed, false);

  // Direct object3D.dispose also releases from scope cleanly.
  h2.object3D.dispose();
  assert.equal(h2.disposed, true);
  assert.equal(dupScope.getStats().activeHandles, 0);
  assert.equal(dupScope.dispose().errors.length, 0);

  // Mid-build mesh failure after craftHandle succeeds leaves no handle registered in scope.
  const failScope = new ResourceScope('t23_mid_mesh_fail');
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let meshSeq = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failSecond(...args) {
    meshSeq += 1;
    if (meshSeq === 2) {
      throw new Error('simulated_second_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(
      () => sampleBase.buildVisual({ lodLevel: 0, scope: failScope }),
      /simulated_second_mesh_failure/
    );
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.equal(failScope.getStats().activeHandles, 0);
  assert.equal(failScope.getStats().activeCallbacks, 0);
  assert.equal(failScope.dispose().errors.length, 0);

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
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Minimal trackDisposable-only scope uses unique monotonic IDs and disposes cleanly.
  const trackedMap = new Map();
  const trackScope = {
    disposed: false,
    trackDisposable(obj, meta) {
      assert.equal(trackedMap.has(meta.id), false, `Duplicate trackDisposable id: ${meta.id}`);
      trackedMap.set(meta.id, obj);
      return {
        disposed: false,
        release() {
          this.disposed = true;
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
  for (const obj of [...trackedMap.values()]) obj.dispose();
  assert.equal(ht2.disposed, true);
  assert.equal(trackedMap.size, 0);

  // Minimal retain-only scope rolls back on throw and releases on manual dispose.
  const retainedMap = new Map();
  const retainScope = {
    disposed: false,
    retain(obj, meta) {
      retainedMap.set(meta.id, obj);
      return {
        disposed: false,
        release() {
          this.disposed = true;
          retainedMap.delete(meta.id);
        },
      };
    },
  };
  const hr = sampleBase.buildVisual({ lodLevel: 0, scope: retainScope });
  assert.equal(retainedMap.size, 1);
  hr.dispose();
  assert.equal(hr.disposed, true);
  assert.equal(retainedMap.size, 0);

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('t23_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);

  // Borrowed external sharedMaterials are never disposed by handle.dispose().
  const extMat = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const hExt = sampleBase.buildVisual({
    lodLevel: 0,
    sharedMaterials: { [FLORA_SHARED_MATERIAL_KEY]: extMat },
  });
  hExt.dispose();
  assert.equal(hExt.disposed, true);
  assert.equal(extMat.disposed, false);
});
