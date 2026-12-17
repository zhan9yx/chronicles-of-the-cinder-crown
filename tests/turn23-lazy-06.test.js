/**
 * @file tests/turn23-lazy-06.test.js
 * Turn 23 A9-06 regression suite for `pack_c1_flora_instanced_botany`
 * (cold-import meshing removal: 28 -> 0, offline descriptorMetrics.json contract,
 * cold-process descriptor/stamp/scatter isolation, single-entry lazy build and
 * dual-tier reverse-order disposal, baseline parity, offline and runtime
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
  packId: 'pack_c1_flora_instanced_botany',
  packRelDir: 'src/content/packs/flora',
  packRelFromPacks: 'flora',
  expectedEntryCount: 28,
  expectedOverrideCount: 28,
  expectedSourceFileCount: 13,
  expectedIndexExports: Object.freeze([
    'NINE_POLITY_IDS',
    'default',
    'pack',
  ]),
  expectedMesherExports: Object.freeze([
    'FLORA_SHARED_MATERIAL_KEY',
    'TINT_CHANNEL_MAP',
    'VoxelCraftGrid',
    'buildInstancedMatrixTemplate',
    'buildLazyFloraVisualHandle',
    'cleanBounds',
    'lerpColorHex',
    'packColorHex',
    'polishBotanicalCraftGrid',
    'shadeColorHex',
    'stampFloraBoxesIntoPainter',
    'verifyGroundedCraftGrid6Bfs',
  ]),
  expectedSculptsExports: Object.freeze([
    'FLORA_SCULPT_SPECS',
    'buildFloraStampBoxes',
    'clearFloraBaselineCache',
  ]),
  expectedPart1Exports: Object.freeze([
    'buildAmberChanterelleCluster',
    'buildAutumnCrimsonMapleTree',
    'buildAzureSporeParasolFungus',
    'buildCinnabarEmberCrystalNode',
    'buildDawnBriarRoseBush',
    'buildFrostspineEdelweissTuft',
    'buildGoldenWheatRidgeRow',
    'buildMistfenGlowCattailReed',
    'buildMoonlightOrchidClump',
    'buildStarQuartzCrystalSpire',
    'buildSummerCanopyWhiteOak',
    'buildTrellisWineGrapeVine',
    'buildWinterSnowladenLarch',
    'resolvePart1FloraSpec',
    'upgradeC1FloraPart1Entry',
  ]),
  expectedPart2Exports: Object.freeze([
    'PART2_FLORA_V3_IDS',
    'PART2_FLORA_V3_SPECS',
    'upgradeC1FloraPart2Entry',
  ]),
  expectedCherryExports: Object.freeze([
    'CHERRY_ORIGIN_Y',
    'cherry',
  ]),
  sampleIds: Object.freeze([
    'c1_flora_spring_blossom_cherry_tree',
    'c1_flora_summer_canopy_white_oak',
    'c1_flora_autumn_crimson_maple_tree',
    'c1_flora_amber_chanterelle_cluster',
    'c5_flr_pond_lotus_leaf_bloom_patch',
    'c5_flr_golden_ginkgo_fan_canopy',
    'c5_flr_wisteria_vine_pergola_trellis',
    'c5_flr_alpine_edelweiss_moss_outcrop',
  ]),
});

// Pinned pre-migration baseline (`e88e5f57`, import=28) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  '9beb4b0fad81cead9005ba0930786da0f1dd795e4734e0d0bf6260483fb4c27e';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  '34001d4dbf563a6b7ee5f711aafa887af0f69ed4222d344be52ead66ae2bbbd4';
const BASELINE_BASE_LOD0_SHA =
  '08823fdcb688db1bc0f23bc6636ff2c5189183bf11169a5be6ef3e0d443a9d38';
const BASELINE_BASE_LOD1_SHA =
  'e496490c0e508e08a94962c69189bf239017ca3e3016be25419fd58829a0cb0d';
const BASELINE_FINAL_LOD0_SHA =
  '26a59c686b23707fdc5eb1f97a464f3180cdca1e98f38ebf08f49b1a4069d620';
const BASELINE_FINAL_LOD1_SHA =
  '27b3f1966e4fb120e44a3b27236a3a8c35d6bdd0cd7323438bda5a14f5ff6619';
const BASELINE_STAMP_BOXES_SHA =
  '6e7e4f5920e567dd4da2567bda517139c065d322d7140f26eb3a52342fbb2a04';
const BASELINE_BASE_BOUNDS_SHA =
  '6deb55e57d340c757646e3fbfd99a8fcfdd74097b909d83b44cb4dad52484564';
const BASELINE_BASE_BUDGET_SHA =
  '0c6250b08378e3b65907c4f3ce31ae9e30f662d0082445a27ee064d5581a797b';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const MESHER_PATH = path.join(PACK_DIR, 'voxelFloraMesher.js');
const SCULPTS_PATH = path.join(PACK_DIR, 'floraSculpts.js');
const PART1_PATH = path.join(PACK_DIR, 'mastercraftPart1.js');
const PART2_PATH = path.join(PACK_DIR, 'mastercraftPart2.js');
const CHERRY_PATH = path.join(PACK_DIR, 'cherry.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const PACK_REGISTRY_PATH = path.join(REPO_ROOT, 'src/content/packs/PackRegistry.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');

const FORBIDDEN_SMOOTH_WORD_RE = new RegExp(
  `\\b(?:${[
    'sph' + 'ere',
    'cyl' + 'inder',
    'co' + 'ne',
    'tor' + 'us',
    'torus' + 'knot',
    'icosa' + 'hedron',
    'dodeca' + 'hedron',
    'octa' + 'hedron',
    'tetra' + 'hedron',
    'cap' + 'sule',
    'la' + 'the',
    'tu' + 'be',
    'ri' + 'ng',
    'cir' + 'cle',
  ].join('|')})\\b`,
  'i'
);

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

test('A9-06 cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity', () => {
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

  assert.equal(report.sourceSummary.files.length, PACK_REGRESSION_CONFIG.expectedSourceFileCount);
  const subDirLeak = report.sourceSummary.files.some((f) => f.path.includes('/'));
  assert.equal(subDirLeak, false, 'sourceSummary must only include direct files under src/content/packs/flora/');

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

test('A9-06 fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, queries, register, and load, then builds dual tiers and disposes in reverse', () => {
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
    const sculpts = await import(${JSON.stringify(pathToFileURL(SCULPTS_PATH).href)});
    const part1 = await import(${JSON.stringify(pathToFileURL(PART1_PATH).href)});
    const part2 = await import(${JSON.stringify(pathToFileURL(PART2_PATH).href)});
    const cherryMod = await import(${JSON.stringify(pathToFileURL(CHERRY_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    const afterScan = { meshCalls, setCalls };

    const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
    const directReg = mod.pack.registerInto(new WorldContentRegistry());
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount, directReg };

    const loadScope = new ResourceScope('cold_flora_load');
    const loaded = await mod.pack.load(loadScope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length, disposed: loaded.disposed };

    let totalStamped = 0;
    let totalScatter = 0;
    const extraInstances = mod.pack.entries.map((e) => e.createInstance());
    const distinctInstanceCount = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    for (const inst of extraInstances) {
      inst.sampleElevationDelta(4.5, -3.25);
      inst.stampGeologicalWonder({ addBox() { totalStamped += 1; } }, 0, 0, 0, 0);
      const scatter = inst.sampleColonyScatter(17);
      totalScatter += scatter.defaultScatterCount;
    }
    const afterQueries = { meshCalls, setCalls, distinctInstanceCount, totalStamped, totalScatter };

    loaded.dispose();
    const afterManualDispose = {
      meshCalls,
      setCalls,
      loadedDisposed: loaded.disposed,
      scopeDisposed: loadScope.disposed,
      scopeCallbacks: loadScope._disposeCallbacks.size,
    };
    loadScope.dispose();

    const rootScope = new ResourceScope('cold_flora_pack_loader');
    const packReg = new PackRegistry({
      manifest: {
        schemaVersion: 1,
        contractVersion: 1,
        packs: [
          {
            packId: 'pack_c1_flora_instanced_botany',
            domain: 'flora',
            modulePath: './flora/index.js',
            enabled: true,
            loader: async () => mod,
          },
        ],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack('pack_c1_flora_instanced_botany');
    const unloaded = loader.unloadPack('pack_c1_flora_instanced_botany');
    rootScope.dispose();
    const afterPackLoader = {
      meshCalls,
      setCalls,
      loadedEntries: rec.entries.length,
      unloaded,
      isLoaded: loader.isLoaded('pack_c1_flora_instanced_botany'),
    };

    // Build one real ID across base (contractBudget) and final tiers, LOD0 and LOD1, then dispose in reverse.
    const cherryEntry = mod.pack.entries.find((e) => e.id === 'c1_flora_spring_blossom_cherry_tree');
    const buildScope = new ResourceScope('cold_cherry_dual');
    const base0 = cherryEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: buildScope, variantSeed: 3 });
    const base1 = cherryEntry.buildVisual({ contractBudget: true, lodLevel: 1, scope: buildScope, variantSeed: 4 });
    const final0 = cherryEntry.buildVisual({ lodLevel: 0, scope: buildScope, variantSeed: 3 });
    const final1 = cherryEntry.buildVisual({ lodLevel: 1, scope: buildScope, variantSeed: 4 });
    const afterBuild = {
      meshCalls,
      tiers: [base0.craftTier, base1.craftTier, final0.craftTier, final1.craftTier],
      distinctHandles: new Set([base0, base1, final0, final1]).size,
      base0MinY: base0.bounds.min.y,
      final0MinY: final0.bounds.min.y,
      activeCallbacksBeforeDispose: buildScope._disposeCallbacks.size,
    };
    const reverseOrder = [];
    for (const [label, h] of [['final1', final1], ['final0', final0], ['base1', base1], ['base0', base0]]) {
      h.dispose();
      reverseOrder.push({ label, disposed: h.disposed, scopeDisposed: buildScope.disposed });
    }
    const buildScopeCallbacksAfter = buildScope._disposeCallbacks.size;
    buildScope.dispose();

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      mesherExports: Object.keys(mesher).sort(),
      sculptsExports: Object.keys(sculpts).sort(),
      part1Exports: Object.keys(part1).sort(),
      part2Exports: Object.keys(part2).sort(),
      cherryExports: Object.keys(cherryMod).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      orderMatchesSpecs:
        JSON.stringify(mod.pack.entries.map((e) => e.id)) ===
        JSON.stringify(sculpts.FLORA_SCULPT_SPECS.map((s) => s.id)),
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        budget: countField(mod.pack.entries, 'budget'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
        waterLayout: countField(mod.pack.entries, 'waterLayout'),
        spec: countField(mod.pack.entries, 'spec'),
      },
      proxyPaths,
      getterPaths,
      afterImport,
      afterScan,
      afterRegister,
      afterLoad,
      afterQueries,
      afterManualDispose,
      afterPackLoader,
      afterBuild,
      reverseOrder,
      buildScopeCallbacksAfter,
    }));
  `;

  const out = JSON.parse(runIsolatedNode(script));
  assert.deepEqual(out.indexExports, [...PACK_REGRESSION_CONFIG.expectedIndexExports]);
  assert.deepEqual(out.mesherExports, [...PACK_REGRESSION_CONFIG.expectedMesherExports]);
  assert.deepEqual(out.sculptsExports, [...PACK_REGRESSION_CONFIG.expectedSculptsExports]);
  assert.deepEqual(out.part1Exports, [...PACK_REGRESSION_CONFIG.expectedPart1Exports]);
  assert.deepEqual(out.part2Exports, [...PACK_REGRESSION_CONFIG.expectedPart2Exports]);
  assert.deepEqual(out.cherryExports, [...PACK_REGRESSION_CONFIG.expectedCherryExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.equal(out.orderMatchesSpecs, true);
  assert.deepEqual(out.fieldCounts, {
    bounds: 28,
    colliders: 28,
    budget: 28,
    iconRecipe: 28,
    budgetVariant: 28,
    waterLayout: 1,
    spec: 7,
  });
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 28, directReg: 28 });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 28, disposed: false });
  assert.equal(out.afterQueries.meshCalls, 0);
  assert.equal(out.afterQueries.setCalls, 0);
  assert.equal(out.afterQueries.distinctInstanceCount, 28);
  assert.ok(out.afterQueries.totalStamped > 0);
  assert.ok(out.afterQueries.totalScatter > 0);
  assert.deepEqual(out.afterManualDispose, {
    meshCalls: 0,
    setCalls: 0,
    loadedDisposed: true,
    scopeDisposed: false,
    scopeCallbacks: 0,
  });
  assert.deepEqual(out.afterPackLoader, {
    meshCalls: 0,
    setCalls: 0,
    loadedEntries: 28,
    unloaded: true,
    isLoaded: false,
  });
  assert.ok(out.afterBuild.meshCalls >= 7);
  assert.deepEqual(out.afterBuild.tiers, ['v2_sculpted', 'v2_sculpted', 'v3_mastercraft', 'v3_mastercraft']);
  assert.equal(out.afterBuild.distinctHandles, 4);
  assert.equal(out.afterBuild.base0MinY, 0);
  assert.equal(out.afterBuild.final0MinY, -0.24);
  assert.equal(out.afterBuild.activeCallbacksBeforeDispose, 4);
  assert.deepEqual(out.reverseOrder, [
    { label: 'final1', disposed: true, scopeDisposed: false },
    { label: 'final0', disposed: true, scopeDisposed: false },
    { label: 'base1', disposed: true, scopeDisposed: false },
    { label: 'base0', disposed: true, scopeDisposed: false },
  ]);
  assert.equal(out.buildScopeCallbacksAfter, 0);
});

test('A9-06 descriptorMetrics.json schema, hygiene, pack JS audit, and 28-entry budgetVariant and stampBoxes parity', async () => {
  const rawText = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(rawText.includes(' \u00b7 '), false);
  assert.equal(rawText.includes('\u00b7'), false);
  assert.equal(FORBIDDEN_SMOOTH_WORD_RE.test(rawText), false);
  assert.equal(validateTextHygiene(rawText, `${PACK_REGRESSION_CONFIG.packRelDir}/descriptorMetrics.json`).ok, true);
  assert.deepEqual(
    scanSourceForCopyAndIp(rawText, `${PACK_REGRESSION_CONFIG.packRelDir}/descriptorMetrics.json`),
    []
  );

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

  for (const fileName of ['index.js', 'voxelFloraMesher.js', 'floraSculpts.js']) {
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
    assert.deepEqual(scanSourceForCopyAndIp(src, repoRelPath), []);
    assert.equal(src.includes(' \u00b7 '), false);
    assert.equal(src.includes('\u00b7'), false);
  }

  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { FLORA_SCULPT_SPECS, buildFloraStampBoxes } = await import(pathToFileURL(SCULPTS_PATH).href);
  const specById = new Map(FLORA_SCULPT_SPECS.map((s) => [s.id, s]));
  assert.equal(pack.entries.length, 28);

  const stampBoxesById = {};
  const baseBoundsById = {};
  const baseBudgetById = {};
  const { calls: inspectCalls } = withMeshCounter(() => {
    for (const finalEntry of pack.entries) {
      const baseEntry = finalEntry.budgetVariant;
      const spec = specById.get(finalEntry.id);
      const row = rowById.get(finalEntry.id);
      assert.ok(spec, `Missing spec for ${finalEntry.id}`);
      assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
      assert.ok(baseEntry && baseEntry !== finalEntry);
      assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
      assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.lod0.bounds), 0);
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
      assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
      assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
      assert.equal(baseEntry.budget.instanced, true);

      const inst = finalEntry.createInstance();
      const stamped = [];
      inst.stampGeologicalWonder(
        {
          addBox(x, y, z, sx, sy, sz, col) {
            stamped.push([x, y, z, sx, sy, sz, col]);
          },
        },
        0,
        0,
        0,
        0
      );
      const expectedBoxes = buildFloraStampBoxes(spec, baseEntry.bounds);
      assert.deepEqual(stamped, expectedBoxes);
      assert.equal(Object.isFrozen(expectedBoxes), true);
      assert.equal(Object.isFrozen(expectedBoxes[0]), true);

      stampBoxesById[finalEntry.id] = expectedBoxes;
      baseBoundsById[finalEntry.id] = baseEntry.bounds;
      baseBudgetById[finalEntry.id] = {
        declaredVertices: baseEntry.budget.declaredVertices,
        declaredPrimitives: baseEntry.budget.declaredPrimitives,
        declaredDrawCalls: baseEntry.budget.declaredDrawCalls,
        voxelSizeMeters: baseEntry.budget.voxelSizeMeters,
      };
    }
  });
  assert.equal(inspectCalls, 0);
  assert.equal(sha256Json(stampBoxesById), BASELINE_STAMP_BOXES_SHA);
  assert.equal(sha256Json(baseBoundsById), BASELINE_BASE_BOUNDS_SHA);
  assert.equal(sha256Json(baseBudgetById), BASELINE_BASE_BUDGET_SHA);
});

test('A9-06 single-entry lazy build isolation, wind/instanceTemplate separation, cache reset, and failure recovery', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { FLORA_SCULPT_SPECS, clearFloraBaselineCache } = await import(pathToFileURL(SCULPTS_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  for (const id of PACK_REGRESSION_CONFIG.sampleIds) {
    const finalEntry = entryById.get(id);
    assert.ok(finalEntry, `Missing entry ${id}`);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);

    const scope0 = new ResourceScope(`lazy_base_${id}_0`);
    const { value: h0, calls: calls0 } = withMeshCounter(() =>
      baseEntry.buildVisual({ lodLevel: 0, scope: scope0, variantSeed: 5 })
    );
    assert.equal(calls0, 2, `Base LOD0 for ${id} performs 2 mesh calls (lod0 + lod1 view)`);
    assert.equal(h0.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(h0.bounds, row.metrics.lod0.bounds), 0);
    assert.equal(h0.stats.vertexCount, row.metrics.lod0.vertexCount);
    assert.equal(h0.stats.triangleCount, row.metrics.lod0.triangleCount);
    assert.equal(h0.stats.quadCount, row.metrics.lod0.quadCount);
    assert.equal(h0.stats.primitiveCount, row.metrics.lod0.primitiveCount);
    assert.equal(h0.stats.drawCalls, 1);
    assert.equal(h0.stats.solidVoxels, row.metrics.lod0.solidVoxels);
    assert.equal(h0.stats.distinctColorCount, row.metrics.lod0.distinctColorCount);
    assert.equal(h0.stats.floatingVoxelCount, 0);
    assert.equal(h0.object3D.floatingVoxelAudit.ok, true);
    assert.ok(Number.isFinite(h0.object3D.instanceTemplate.windSwayAmplitudeM));
    assert.ok(Number.isFinite(h0.object3D.instanceTemplate.windPhaseSpeed));
    assert.equal(scope0.dispose().errors.length, 0);
    assert.equal(h0.disposed, true);
    assert.equal(scope0._disposeCallbacks.size, 0);

    // Rebuild after dispose works cleanly and matches metrics.
    const rebuilt = baseEntry.buildVisual({ lodLevel: 0, variantSeed: 5 });
    assert.equal(rebuilt.disposed, false);
    assert.equal(rebuilt.stats.vertexCount, row.metrics.lod0.vertexCount);
    rebuilt.dispose();
    assert.equal(rebuilt.disposed, true);

    const scope1 = new ResourceScope(`lazy_base_${id}_1`);
    const { value: h1, calls: calls1 } = withMeshCounter(() =>
      baseEntry.buildVisual({ lodLevel: 1, scope: scope1 })
    );
    assert.equal(calls1, 3, `Base LOD1 for ${id} performs 3 mesh calls`);
    assert.equal(h1.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(h1.bounds, row.metrics.lod1.bounds), 0);
    assert.equal(h1.stats.vertexCount, row.metrics.lod1.vertexCount);
    assert.equal(scope1.dispose().errors.length, 0);
    assert.equal(h1.disposed, true);

    const h2 = baseEntry.buildVisual({ lodLevel: 2 });
    assert.ok(h2.stats.vertexCount < row.metrics.lod0.vertexCount);
    h2.dispose();
    assert.equal(h2.disposed, true);

    const cbScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: cbScope })
    );
    assert.equal(cbCalls, 2);
    assert.equal(cbHandle.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    assert.equal(cbScope.dispose().errors.length, 0);
    assert.equal(cbHandle.disposed, true);

    for (const lodLevel of [0, 1]) {
      const fScope = new ResourceScope(`lazy_final_${id}_${lodLevel}`);
      const { value: fh, calls: fCalls } = withMeshCounter(() =>
        finalEntry.buildVisual({ lodLevel, scope: fScope })
      );
      assert.ok(fCalls >= 1);
      assert.equal(fh.craftTier, 'v3_mastercraft');
      assert.ok(fh.object3D);
      assert.equal(fScope.dispose().errors.length, 0);
      assert.equal(fh.disposed, true);
    }
  }

  // Distinct variantSeed and prosperityState keep independent handles and batch templates.
  const oakBase = entryById.get('c1_flora_summer_canopy_white_oak').budgetVariant;
  const vA = oakBase.buildVisual({ variantSeed: 11, prosperityState: 'flourishing' });
  const vB = oakBase.buildVisual({ variantSeed: 29, prosperityState: 'ruined' });
  assert.notEqual(vA, vB);
  assert.notEqual(vA.object3D, vB.object3D);
  assert.notEqual(vA.object3D.instanceTemplate.instanceMatrices, vB.object3D.instanceTemplate.instanceMatrices);
  assert.notDeepEqual(
    Array.from(vA.object3D.instanceTemplate.instanceSeeds),
    Array.from(vB.object3D.instanceTemplate.instanceSeeds)
  );
  assert.equal(vA.object3D.userData.prosperityState, 'flourishing');
  assert.equal(vB.object3D.userData.prosperityState, 'ruined');
  vA.dispose();
  assert.equal(vA.disposed, true);
  assert.equal(vB.disposed, false);
  assert.ok(vB.object3D.instanceTemplate.instanceMatrices instanceof Float32Array);
  vB.dispose();
  assert.equal(vB.disposed, true);

  // On-demand spec.getBaseline does not retain a half-cache on failure, and clearFloraBaselineCache resets it.
  clearFloraBaselineCache();
  const sampleSpec = FLORA_SCULPT_SPECS.find((s) => s.id === 'c1_flora_amber_chanterelle_cluster');
  assert.ok(sampleSpec);
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failFirst = true;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failFirst) {
      failFirst = false;
      throw new Error('simulated_baseline_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(() => sampleSpec.getBaseline(), /simulated_baseline_mesh_failure/);
    const { value: recovered, calls: recoverCalls } = withMeshCounter(() => sampleSpec.getBaseline());
    assert.equal(recoverCalls, 1);
    assert.equal(Object.isFrozen(recovered), true);
    assert.equal(Object.isFrozen(recovered.bounds), true);
    assert.equal(maxBoundsDiff(recovered.bounds, rowById.get(sampleSpec.id).metrics.bounds), 0);
    assert.equal(recovered.measuredVertices, rowById.get(sampleSpec.id).metrics.lod0.vertexCount);

    const { calls: cachedCalls } = withMeshCounter(() => sampleSpec.getBaseline());
    assert.equal(cachedCalls, 0);

    clearFloraBaselineCache();
    const { calls: recomputeCalls } = withMeshCounter(() => sampleSpec.getBaseline());
    assert.equal(recomputeCalls, 1);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
    clearFloraBaselineCache();
  }

  // Mid-build mesh failure after craftHandle creation disposes the already-built LOD0 buffers.
  const firstBuffers = [];
  let midCallCount = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingSecond(...args) {
    midCallCount += 1;
    if (midCallCount === 2) {
      throw new Error('simulated_lod1_mesh_failure');
    }
    const res = meshDesc.value.apply(this, args);
    firstBuffers.push(res.buffers);
    return res;
  };
  const midScope = new ResourceScope('mid_build_fail');
  try {
    assert.throws(
      () => oakBase.buildVisual({ lodLevel: 0, scope: midScope }),
      /simulated_lod1_mesh_failure/
    );
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.equal(firstBuffers.length, 1);
  assert.equal(firstBuffers[0].length, 0, 'Already-built craftHandle buffers must be disposed on mid-build failure');
  assert.equal(midScope._disposeCallbacks.size, 0);
  midScope.dispose();
});

test('A9-06 offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23a906-metrics-'));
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
      id: 'c5_flr_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c5_flr_zzz_nonexistent'), true);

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
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c1_flora_amber_chanterelle_cluster');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c1_flora_amber_chanterelle_cluster'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c1_nonexistent_flora');
    assert.equal(unknownPackRes.ok, false);
    assert.equal(unknownPackRes.reason, 'unknown_or_disabled_pack');

    // Verify sourceDigest ignores descriptorMetrics.json and unimported subpack edits, and changes on source edits.
    const packsCopy = path.join(tmpDir, 'packs');
    const miniDir = path.join(packsCopy, 'flora');
    const subDir = path.join(miniDir, 'seasonal_crops_orchards_fish');
    fs.mkdirSync(subDir, { recursive: true });
    fs.writeFileSync(path.join(miniDir, 'spec.js'), 'export const V = 1;\n', 'utf8');
    fs.writeFileSync(
      path.join(miniDir, 'index.js'),
      'import { V } from "./spec.js";\nimport m from "./descriptorMetrics.json" with { type: "json" };\nexport const x = [V, m.version];\n',
      'utf8'
    );
    fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1}\n', 'utf8');
    fs.writeFileSync(path.join(subDir, 'index.js'), 'export const SUB = 1;\n', 'utf8');
    const rec = { packId: 'flora', resolvedUrl: pathToFileURL(path.join(miniDir, 'index.js')).href };
    const s1 = computePackSourceSummary(rec, { repoRoot: tmpDir, packsRoot: packsCopy });
    fs.writeFileSync(path.join(miniDir, 'descriptorMetrics.json'), '{"version":1,"rows":[]}\n', 'utf8');
    fs.writeFileSync(path.join(subDir, 'index.js'), 'export const SUB = 999;\n', 'utf8');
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

test('A9-06 runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c5_flr_zzz_extra',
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

  const missingCoord = cloneJson(baseDoc);
  delete missingCoord.rows[0].metrics.bounds.max.z;
  cases.missing_coord = { source: JSON.stringify(missingCoord), expect: /Missing required property/ };

  const nonzeroMinY = cloneJson(baseDoc);
  nonzeroMinY.rows[0].metrics.bounds.min.y = 0.02;
  nonzeroMinY.rows[0].metrics.lod0.bounds.min.y = 0.02;
  cases.nonzero_min_y = { source: JSON.stringify(nonzeroMinY), expect: /bounds\.min\.y must be 0/ };

  const boundsLodMismatch = cloneJson(baseDoc);
  boundsLodMismatch.rows[0].metrics.lod0.bounds.max.y += 0.05;
  cases.bounds_lod0_mismatch = {
    source: JSON.stringify(boundsLodMismatch),
    expect: /Mismatched bounds vs lod0\.bounds/,
  };

  const missingLod0 = cloneJson(baseDoc);
  delete missingLod0.rows[0].metrics.lod0;
  cases.missing_lod0 = { source: JSON.stringify(missingLod0), expect: /Missing required property/ };

  const badLod0Hash = cloneJson(baseDoc);
  badLod0Hash.rows[0].metrics.lod0.buildHash = 'xyz';
  cases.bad_lod0_hash = { source: JSON.stringify(badLod0Hash), expect: /Invalid buildHash/ };

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
  cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const dvMismatch = cloneJson(baseDoc);
  dvMismatch.rows[0].metrics.declaredVertices -= 4;
  cases.declared_vertices_mismatch = {
    source: JSON.stringify(dvMismatch),
    expect: /declaredVertices mismatch/,
  };

  const dpMismatch = cloneJson(baseDoc);
  dpMismatch.rows[0].metrics.declaredPrimitives += 1;
  cases.declared_primitives_mismatch = {
    source: JSON.stringify(dpMismatch),
    expect: /declaredPrimitives mismatch/,
  };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[0].metrics.declaredDrawCalls = 2;
  cases.declared_draw_calls_mismatch = {
    source: JSON.stringify(ddMismatch),
    expect: /declaredDrawCalls mismatch/,
  };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c1_flora_instanced_botany","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23a906-runtime-'));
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
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?t23a906_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('t23a906_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?t23a906_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?t23a906_case=')) {
          const tag = new URL(url).searchParams.get('t23a906_case');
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
          await import(baseUrl + '?t23a906_case=' + encodeURIComponent(name));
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

test('A9-06 ResourceScope ownership, manual/reverse release, rollback, pack.dispose, and upgrade passthrough', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { FLORA_SHARED_MATERIAL_KEY } = await import(pathToFileURL(MESHER_PATH).href);
  const { FLORA_SCULPT_SPECS } = await import(pathToFileURL(SCULPTS_PATH).href);
  const { upgradeC1FloraPart1Entry } = await import(pathToFileURL(PART1_PATH).href);
  const { upgradeC1FloraPart2Entry } = await import(pathToFileURL(PART2_PATH).href);

  // Unknown entry IDs pass through upgrade helpers with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c5_flr_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeC1FloraPart1Entry(passthrough), passthrough);
    assert.equal(upgradeC1FloraPart2Entry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load manual dispose never calls borrowed scope.dispose().
  let borrowedDisposeCalled = false;
  const guardedScope = new ResourceScope('t23a906_guarded');
  const origScopeDispose = guardedScope.dispose.bind(guardedScope);
  guardedScope.dispose = () => {
    borrowedDisposeCalled = true;
    throw new Error('borrowed_scope_must_not_be_disposed');
  };
  const loaded = await pack.load(guardedScope);
  assert.equal(loaded.disposed, false);
  assert.equal(guardedScope._disposeCallbacks.size, 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(borrowedDisposeCalled, false);
  assert.equal(guardedScope.disposed, false);
  assert.equal(guardedScope._disposeCallbacks.size, 0);
  loaded.dispose();
  guardedScope.dispose = origScopeDispose;
  assert.equal(guardedScope.dispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('t23a906_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // pack.load with trackDisposable-only scope assigns unique monotonic IDs and handles rollback on throw.
  const loadTracked = new Map();
  const loadTrackScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      assert.equal(loadTracked.has(meta.id), false, `Duplicate load trackDisposable id: ${meta.id}`);
      loadTracked.set(meta.id, fn);
      return {
        release() {
          loadTracked.delete(meta.id);
        },
      };
    },
    dispose() {
      throw new Error('borrowed_track_scope_must_not_be_disposed');
    },
  };
  const lt1 = await pack.load(loadTrackScope);
  const lt2 = await pack.load(loadTrackScope);
  assert.equal(loadTracked.size, 2);
  lt1.dispose();
  assert.equal(lt1.disposed, true);
  assert.equal(lt2.disposed, false);
  assert.equal(loadTracked.size, 1);
  lt2.dispose();
  assert.equal(lt2.disposed, true);
  assert.equal(loadTracked.size, 0);

  await assert.rejects(
    () =>
      pack.load({
        disposed: false,
        onDispose() {
          throw new Error('simulated_load_on_dispose_fail');
        },
      }),
    /simulated_load_on_dispose_fail/
  );

  // Already-disposed scope skips tracking on pack.load.
  const deadLoadScope = new ResourceScope('t23a906_dead_load');
  deadLoadScope.dispose();
  const deadLoaded = await pack.load(deadLoadScope);
  assert.equal(deadLoaded.disposed, false);
  deadLoaded.dispose();
  assert.equal(deadLoaded.disposed, true);

  // pack.dispose() disposes active load records in reverse order (surviving a throwing cancel) and clears baseline cache.
  const cancelOrder = [];
  const recA = await pack.load({
    disposed: false,
    onDispose() {
      return () => cancelOrder.push('A');
    },
    dispose() {
      throw new Error('pack_dispose_must_not_dispose_scope_A');
    },
  });
  const recB = await pack.load({
    disposed: false,
    onDispose() {
      return () => {
        cancelOrder.push('B');
        throw new Error('cancel_B_error');
      };
    },
  });
  const sampleSpec = FLORA_SCULPT_SPECS[0];
  sampleSpec.getBaseline();
  const { calls: beforePackDispose } = withMeshCounter(() => sampleSpec.getBaseline());
  assert.equal(beforePackDispose, 0);
  pack.dispose();
  assert.deepEqual(cancelOrder, ['B', 'A']);
  assert.equal(recB.disposed, true);
  assert.equal(recA.disposed, true);
  const { calls: afterPackDispose } = withMeshCounter(() => sampleSpec.getBaseline());
  assert.equal(afterPackDispose, 1);
  pack.dispose();

  // 28 base visuals register 28 activeCallbacks on ResourceScope and dispose with 0 leaks.
  const batchScope = new ResourceScope('t23a906_batch');
  const batchHandles = pack.entries.map((e) => e.budgetVariant.buildVisual({ scope: batchScope, variantSeed: 9 }));
  assert.equal(batchScope.getStats().activeCallbacks, 28);
  const batchReport = batchScope.dispose();
  assert.equal(batchReport.errors.length, 0);
  assert.equal(batchHandles.every((h) => h.disposed === true), true);
  assert.equal(batchScope.getStats().activeCallbacks, 0);
  assert.equal(batchScope.getStats().activeHandles, 0);

  const sampleBase = pack.entries.find((e) => e.id === 'c5_flr_alpine_edelweiss_moss_outcrop').budgetVariant;

  // Minimal onDispose-only scope cancels callback on manual dispose and handles synchronous disposal.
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
  hMini.dispose();

  let syncCancelCalled = false;
  const hSync = sampleBase.buildVisual({
    lodLevel: 0,
    scope: {
      disposed: false,
      onDispose(fn) {
        fn();
        return () => {
          syncCancelCalled = true;
        };
      },
    },
  });
  assert.equal(hSync.disposed, true);
  hSync.dispose();
  assert.equal(syncCancelCalled, false);

  // Minimal trackDisposable-only scope assigns unique monotonic IDs for identical variantSeed and releases cleanly.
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
  const ht1 = sampleBase.buildVisual({ lodLevel: 0, variantSeed: 42, scope: trackScope });
  const ht2 = sampleBase.buildVisual({ lodLevel: 0, variantSeed: 42, scope: trackScope });
  assert.equal(trackedMap.size, 2);
  ht1.dispose();
  assert.equal(ht1.disposed, true);
  assert.equal(ht2.disposed, false);
  assert.equal(trackedMap.size, 1);
  for (const fn of trackedMap.values()) fn();
  assert.equal(ht2.disposed, true);

  // Throwing onDispose or trackDisposable rolls back craftHandle buffers before rethrowing.
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  for (const kind of ['onDispose', 'trackDisposable']) {
    const captured = [];
    VoxelCraftGrid.prototype.meshWithBakedAO = function captureMesh(...args) {
      const res = meshDesc.value.apply(this, args);
      if (captured.length === 0) captured.push(res.buffers);
      return res;
    };
    const badScope =
      kind === 'onDispose'
        ? { disposed: false, onDispose() { throw new Error('simulated_on_dispose_error'); } }
        : { disposed: false, trackDisposable() { throw new Error('simulated_track_error'); } };
    try {
      assert.throws(
        () => sampleBase.buildVisual({ lodLevel: 0, scope: badScope }),
        kind === 'onDispose' ? /simulated_on_dispose_error/ : /simulated_track_error/
      );
    } finally {
      Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
    }
    assert.equal(captured.length, 1);
    assert.equal(captured[0].length, 0, `${kind} failure must dispose built buffers`);
  }

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('t23a906_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(hDead.object3D.buffers.length, 0);

  // Borrowed external sharedMaterial is never disposed by handle.dispose().
  const extMat = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const hExt = sampleBase.buildVisual({
    lodLevel: 0,
    sharedMaterials: { [FLORA_SHARED_MATERIAL_KEY]: extMat },
  });
  hExt.dispose();
  assert.equal(hExt.disposed, true);
  assert.equal(extMat.disposed, false);
});
