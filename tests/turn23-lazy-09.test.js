/**
 * @file tests/turn23-lazy-09.test.js
 * Turn 23 A9 regression suite for `pack_c2_monsters_isekai_ecology`
 * (cold-import meshing removal: 14 -> 0, offline descriptorMetrics.json contract,
 * borrowed creature metadata query isolation, single-entry lazy build isolation,
 * dual-LOD base-vs-final parity, offline and runtime fail-closed rejection paths,
 * and ResourceScope ownership/rollback hygiene).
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
  packId: 'pack_c2_monsters_isekai_ecology',
  packRelDir: 'src/content/packs/monsters',
  packRelFromPacks: 'monsters',
  expectedEntryCount: 14,
  expectedOverrideCount: 14,
  expectedIndexExports: Object.freeze([
    'CANONICAL_MONSTER_ANIMATE_STATES',
    'NINE_POLITY_IDS',
    'default',
    'pack',
  ]),
  expectedMesherExports: Object.freeze([
    'MONSTER_SHARED_MATERIAL_KEYS',
    'TINT_CHANNEL_CODES',
    'animateArticulatedMonsterRig',
    'buildArticulatedMonsterRig',
    'buildGreedyVoxelMeshFromBoxes',
    'buildLazyMonsterVisualHandle',
    'buildMonsterCraftGrid',
    'computeMonsterSteppedBounds',
    'deriveMonsterLod1Boxes',
  ]),
  expectedMastercraftExports: Object.freeze([
    'PART1_MONSTER_SPECS',
    'upgradeIsekaiEcologyMonsterEntry',
  ]),
  expectedSculptsExports: Object.freeze([
    'MONSTER_SCULPT_SPECS',
  ]),
  expectedEntryOrder: Object.freeze([
    'c2_mon_colonial_living_plate_armor',
    'c2_mon_shrieking_abyss_mandrake',
    'c2_mon_petrifying_crest_cockatrice',
    'c2_mon_treasure_chest_hermit_mimic',
    'c2_mon_stalactite_amber_gel_slime',
    'c2_mon_sporelight_walking_myconid_guard',
    'c2_mon_golden_belfry_gargoyle_sentry',
    'c2_mon_aquifer_frostjaw_sea_serpent',
    'c2_mon_magma_crucible_salamander',
    'c2_mon_crimson_miasma_carrion_roc',
    'c2_mon_boss_sunken_belfry_bronze_colossus',
    'c2_mon_boss_cinder_crown_chimera_lord',
    'c2_mon_boss_frostspine_ironclad_behemoth',
    'c2_mon_boss_karst_abyss_hydra_matriarch',
  ]),
  finalSampleIds: Object.freeze([
    'c2_mon_colonial_living_plate_armor',
    'c2_mon_petrifying_crest_cockatrice',
    'c2_mon_treasure_chest_hermit_mimic',
    'c2_mon_stalactite_amber_gel_slime',
    'c2_mon_aquifer_frostjaw_sea_serpent',
    'c2_mon_magma_crucible_salamander',
    'c2_mon_boss_sunken_belfry_bronze_colossus',
    'c2_mon_boss_cinder_crown_chimera_lord',
  ]),
});

// Pinned pre-migration baseline (`e88e5f57`, import=14) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  '54e43dafbdecf46e4e77feba8b43e01a5da7977a1e8069ece06bb896525407e8';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  '0373c0f8d9464b7b5f47a5abe853165f6c76ea1244dfc0f32226e92de03b18bd';
const BASELINE_BASE_LOD0_SHA =
  'b4043810a2083cd0b711d7bd78e170036b0242ca25070159487c57c6b05cfaa6';
const BASELINE_BASE_LOD1_SHA =
  '85086f4c7d0b574af19fa9209028b345b78b7a16f7453c4d5fc938166da63434';
const BASELINE_FINAL_LOD0_SHA =
  '822ef579a25e955ab3923391488ce7f7d60f723e61251a823f8f38c3c772d654';
const BASELINE_FINAL_LOD1_SHA =
  '2b54393fb6988d9b5ba2fd02fe528d1012cbb1af92bb8e5483a56877bc52a842';
const BASELINE_BASE_SNAPSHOTS_SHA =
  '69ca92ef96f330af07c7b2d9239302069589ef5c5a00223d7e898d67c0248c92';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const MESHER_PATH = path.join(PACK_DIR, 'articulatedMonsterMesher.js');
const MASTERCRAFT_PATH = path.join(PACK_DIR, 'mastercraftPart1.js');
const SCULPTS_PATH = path.join(PACK_DIR, 'monsterSculpts.js');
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

function roundDim(n, minVal = 0.2) {
  return Math.max(minVal, Math.round(n * 1e4) / 1e4);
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

test('T23-A9-09 cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity', () => {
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

test('T23-A9-09 fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, creature metadata queries, register, and load', () => {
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
    const mc = await import(${JSON.stringify(pathToFileURL(MASTERCRAFT_PATH).href)});
    const sculpts = await import(${JSON.stringify(pathToFileURL(SCULPTS_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    const borrowed = mod.pack.entries.find((e) => e.id === 'c2_mon_boss_cinder_crown_chimera_lord');
    const borrowedQuery = {
      id: borrowed.id,
      socketCount: borrowed.creatureMeta.sockets.length,
      stature: borrowed.creatureMeta.bodyProfile.stature,
      boundsMaxY: borrowed.bounds.max.y,
      baseBoundsMaxY: borrowed.budgetVariant.bounds.max.y,
      hasMotionProfile: Boolean(borrowed.motionProfile),
      actionCount: borrowed.availableActions.length,
      ac: borrowed.combatStats.ac,
    };
    const afterBorrowedQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    const afterScan = { meshCalls, setCalls };

    const worldRegistry = new WorldContentRegistry();
    const reg = registerIntoWorldContentRegistry(mod.pack, worldRegistry);
    const afterRegister = {
      meshCalls,
      setCalls,
      registeredCount: reg.registeredCount,
      ecologyCount: worldRegistry.isekaiMonsterEcologies.size,
      sculptCount: worldRegistry.creatureSculpts.size,
    };

    const scope = new ResourceScope('cold_load');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const extraInstances = mod.pack.entries.map((e) => e.createInstance());
    const distinctInstanceIds = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const afterCreateInstance = { meshCalls, setCalls, distinctInstanceIds };

    loaded.dispose();
    const afterManualDispose = {
      meshCalls,
      setCalls,
      loadedDisposed: loaded.disposed,
      scopeDisposed: scope.disposed,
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
            packId: 'pack_c2_monsters_isekai_ecology',
            domain: 'monsters',
            modulePath: './monsters/index.js',
            enabled: true,
            loader: async () => mod,
          },
        ],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack('pack_c2_monsters_isekai_ecology');
    const unloaded = loader.unloadPack('pack_c2_monsters_isekai_ecology');
    rootScope.dispose();
    const afterPackLoader = {
      meshCalls,
      setCalls,
      loadedEntries: rec.entries.length,
      unloaded,
      isLoaded: loader.isLoaded('pack_c2_monsters_isekai_ecology'),
    };

    const baseSnapshots = mod.pack.entries.map((e) => {
      const b = e.budgetVariant;
      return {
        id: b.id,
        bounds: b.bounds,
        budget: b.budget,
        colliders: b.colliders,
        creatureMeta: b.creatureMeta,
        finalCreatureMetaBodyProfile: e.creatureMeta?.bodyProfile,
        finalCreatureMetaSockets: e.creatureMeta?.sockets,
        finalBounds: e.bounds,
      };
    });
    const baseSnapshotsSha = createHash('sha256').update(JSON.stringify(baseSnapshots)).digest('hex');

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      mesherExports: Object.keys(mesher).sort(),
      mcExports: Object.keys(mc).sort(),
      sculptsExports: Object.keys(sculpts).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      entryOrder: mod.pack.entries.map((e) => e.id),
      baseSnapshotsSha,
      borrowedQuery,
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        creatureMeta: countField(mod.pack.entries, 'creatureMeta'),
        combatStats: countField(mod.pack.entries, 'combatStats'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        budget: countField(mod.pack.entries, 'budget'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
        motionProfile: countField(mod.pack.entries, 'motionProfile'),
        availableActions: countField(mod.pack.entries, 'availableActions'),
      },
      proxyPaths,
      getterPaths,
      afterImport,
      afterBorrowedQuery,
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
  assert.deepEqual(out.mcExports, [...PACK_REGRESSION_CONFIG.expectedMastercraftExports]);
  assert.deepEqual(out.sculptsExports, [...PACK_REGRESSION_CONFIG.expectedSculptsExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.deepEqual(out.entryOrder, [...PACK_REGRESSION_CONFIG.expectedEntryOrder]);
  assert.equal(out.baseSnapshotsSha, BASELINE_BASE_SNAPSHOTS_SHA);
  assert.equal(out.borrowedQuery.id, 'c2_mon_boss_cinder_crown_chimera_lord');
  assert.equal(out.borrowedQuery.socketCount, 2);
  assert.ok(out.borrowedQuery.stature > 0 && out.borrowedQuery.boundsMaxY > 0 && out.borrowedQuery.baseBoundsMaxY > 0);
  assert.equal(out.borrowedQuery.hasMotionProfile, true);
  assert.ok(out.borrowedQuery.actionCount >= 5);
  assert.equal(out.borrowedQuery.ac, 19);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterBorrowedQuery, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, {
    meshCalls: 0,
    setCalls: 0,
    registeredCount: 14,
    ecologyCount: 10,
    sculptCount: 4,
  });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 14 });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 14 });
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
    loadedEntries: 14,
    unloaded: true,
    isLoaded: false,
  });
  assert.deepEqual(out.fieldCounts, {
    bounds: 14,
    colliders: 14,
    creatureMeta: 14,
    combatStats: 14,
    iconRecipe: 14,
    budget: 14,
    budgetVariant: 14,
    motionProfile: 14,
    availableActions: 14,
  });
});

test('T23-A9-09 descriptorMetrics.json schema, hygiene, pack JS audit, and 14-entry budgetVariant parity', async () => {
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

  for (const fileName of ['index.js', 'articulatedMonsterMesher.js']) {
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
  }

  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { MONSTER_SCULPT_SPECS } = await import(pathToFileURL(SCULPTS_PATH).href);
  const specById = new Map(MONSTER_SCULPT_SPECS.map((s) => [s.id, s]));
  assert.equal(pack.entries.length, 14);

  const { calls: inspectCalls } = withMeshCounter(() => {
    for (let i = 0; i < 14; i += 1) {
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
      assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);

      const width = row.metrics.bounds.max.x - row.metrics.bounds.min.x;
      const height = row.metrics.bounds.max.y - row.metrics.bounds.min.y;
      const depth = row.metrics.bounds.max.z - row.metrics.bounds.min.z;
      const bp = baseEntry.creatureMeta.bodyProfile;
      assert.equal(bp.stature, roundDim(height, 0.4));
      assert.equal(bp.shoulderWidth, roundDim(width * 0.62, 0.2));
      assert.equal(bp.chestDepth, roundDim(depth * 0.48, 0.18));
      assert.equal(bp.footPlaneY, 0);
      assert.equal(baseEntry.creatureMeta.sockets.length, 2);
      assert.equal(baseEntry.creatureMeta.sockets[0].position.y, roundDim(height * 0.55, 0.2));
      assert.equal(baseEntry.creatureMeta.sockets[1].position.y, roundDim(height * 0.85, 0.3));
      assert.deepEqual(finalEntry.creatureMeta.bodyProfile, bp);
      assert.deepEqual(finalEntry.creatureMeta.sockets, baseEntry.creatureMeta.sockets);
    }
  });
  assert.equal(inspectCalls, 0);
});

test('T23-A9-09 single-entry lazy build isolation, animation parity, dual-LOD metrics, and failure recovery', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack, CANONICAL_MONSTER_ANIMATE_STATES } = await import(pathToFileURL(INDEX_PATH).href);
  const { computeMonsterSteppedBounds } = await import(pathToFileURL(MESHER_PATH).href);
  const { MONSTER_SCULPT_SPECS } = await import(pathToFileURL(SCULPTS_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));
  const specById = new Map(MONSTER_SCULPT_SPECS.map((s) => [s.id, s]));

  // All 14 base entries: LOD0 + LOD1 + animation + clean disposal.
  for (const id of PACK_REGRESSION_CONFIG.expectedEntryOrder) {
    const finalEntry = entryById.get(id);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);

    const scope0 = new ResourceScope(`lazy_base_${id}_0`);
    const { value: h0, calls: calls0 } = withMeshCounter(() =>
      baseEntry.buildVisual({ lodLevel: 0, scope: scope0 })
    );
    assert.equal(calls0, 2, `Base build for ${id} LOD0 must trigger exactly 2 mesh calls (lod0 + lod1)`);
    assert.equal(h0.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(h0.bounds, row.metrics.lod0.bounds), 0);
    assert.equal(h0.stats.vertexCount, row.metrics.lod0.vertexCount);
    assert.equal(h0.stats.triangleCount, row.metrics.lod0.triangleCount);
    assert.equal(h0.stats.quadCount, row.metrics.lod0.quadCount);
    assert.equal(h0.stats.primitiveCount, row.metrics.lod0.primitiveCount);
    assert.equal(h0.stats.drawCalls, row.metrics.lod0.drawCalls);
    assert.equal(h0.stats.solidVoxels, row.metrics.lod0.solidVoxels);
    assert.equal(h0.stats.distinctColorCount, row.metrics.lod0.distinctColorCount);
    assert.ok(Math.abs(h0.stats.voxelSizeMeters - row.metrics.lod0.voxelSizeMeters) <= 1e-6);
    assert.ok(h0.object3D.lod1.vertexCount < h0.object3D.lod0.vertexCount);

    for (const state of CANONICAL_MONSTER_ANIMATE_STATES) {
      h0.animate(state, 0.35, 0.016);
      assert.equal(h0.object3D.animState, state);
    }
    const rep0 = scope0.dispose();
    assert.equal(rep0.errors.length, 0);
    assert.equal(h0.disposed, true);
    assert.equal(h0.object3D.buffers.length, 0);
    assert.equal(h0.object3D.lod0.attributes, null);
    assert.equal(h0.object3D.lod1.attributes, null);
    assert.equal(scope0._disposeCallbacks.size, 0);

    const scope1 = new ResourceScope(`lazy_base_${id}_1`);
    const { value: h1, calls: calls1 } = withMeshCounter(() =>
      baseEntry.buildVisual({ lodLevel: 1, scope: scope1 })
    );
    assert.equal(calls1, 2, `Base build for ${id} LOD1 must trigger exactly 2 mesh calls`);
    assert.equal(maxBoundsDiff(h1.object3D.lod1.bounds, row.metrics.lod1.bounds), 0);
    assert.equal(h1.object3D.lod1.vertexCount, row.metrics.lod1.vertexCount);
    assert.equal(h1.object3D.lod1.triangleCount, row.metrics.lod1.triangleCount);
    assert.equal(h1.object3D.lod1.quadCount, row.metrics.lod1.quadCount);
    assert.equal(h1.object3D.lod1.primitiveCount, row.metrics.lod1.primitiveCount);
    assert.ok(Math.abs(h1.object3D.lod1.voxelSizeMeters - row.metrics.lod1.voxelSizeMeters) <= 1e-6);
    const rep1 = scope1.dispose();
    assert.equal(rep1.errors.length, 0);
    assert.equal(h1.disposed, true);
  }

  // Representative sample across all rig categories + bosses for final V3 builds and contractBudget delegation.
  for (const id of PACK_REGRESSION_CONFIG.finalSampleIds) {
    const finalEntry = entryById.get(id);
    const row = rowById.get(id);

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
    assert.equal(cbCalls, 2, `contractBudget build for ${id} must delegate to base factory`);
    assert.equal(cbHandle.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    const cbReport = budgetScope.dispose();
    assert.equal(cbReport.errors.length, 0);
    assert.equal(cbHandle.disposed, true);
  }

  // On-demand computeMonsterSteppedBounds must not retain a half-cache on failure and must return frozen bounds.
  const targetSpec = specById.get('c2_mon_stalactite_amber_gel_slime');
  assert.ok(targetSpec);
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
    assert.throws(() => computeMonsterSteppedBounds(targetSpec), /simulated_mesh_failure/);
    const recovered = computeMonsterSteppedBounds(targetSpec);
    assert.equal(maxBoundsDiff(recovered, rowById.get(targetSpec.id).metrics.bounds), 0);
    assert.equal(Object.isFrozen(recovered), true);
    assert.equal(Object.isFrozen(recovered.min), true);
    assert.equal(Object.isFrozen(recovered.max), true);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }

  // Legacy box-array overload runs with 0 mesh calls.
  const { value: boxBounds, calls: boxCalls } = withMeshCounter(() =>
    computeMonsterSteppedBounds(targetSpec.boxes, targetSpec.voxelSizeMeters)
  );
  assert.equal(boxCalls, 0);
  assert.ok(boxBounds.max.y > boxBounds.min.y);
});

test('T23-A9-09 offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23a909-metrics-'));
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
      id: 'c2_mon_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c2_mon_zzz_nonexistent'), true);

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
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c2_mon_stalactite_amber_gel_slime');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c2_mon_stalactite_amber_gel_slime'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c2_nonexistent_pack');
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

test('T23-A9-09 runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c2_mon_zzz_extra',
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

  const nullCoord = cloneJson(baseDoc);
  nullCoord.rows[0].metrics.bounds.max.x = null;
  cases.null_coord = { source: JSON.stringify(nullCoord), expect: /Non-finite coordinate/ };

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
  cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const dvMismatch = cloneJson(baseDoc);
  dvMismatch.rows[0].metrics.declaredVertices += 8;
  cases.declared_vertices_mismatch = { source: JSON.stringify(dvMismatch), expect: /declaredVertices mismatch/ };

  const dpMismatch = cloneJson(baseDoc);
  dpMismatch.rows[0].metrics.declaredPrimitives += 1;
  cases.declared_primitives_mismatch = { source: JSON.stringify(dpMismatch), expect: /declaredPrimitives mismatch/ };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[0].metrics.declaredDrawCalls = 3;
  cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c2_monsters_isekai_ecology","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.invalid_json = {
    source: '{not valid json',
    expect: /JSON|SyntaxError|Expected/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23a909-runtime-'));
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
      const CASES = JSON.parse(fs.readFileSync(${JSON.stringify(casesPath)}, 'utf8'));
      export async function resolve(specifier, context, nextResolve) {
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?t23a909_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('t23a909_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?t23a909_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?t23a909_case=')) {
          const tag = new URL(url).searchParams.get('t23a909_case');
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
          await import(baseUrl + '?t23a909_case=' + encodeURIComponent(name));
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

test('T23-A9-09 ResourceScope ownership, manual release, error rollback, and upgrade passthrough', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { MONSTER_SHARED_MATERIAL_KEYS } = await import(pathToFileURL(MESHER_PATH).href);
  const { upgradeIsekaiEcologyMonsterEntry } = await import(pathToFileURL(MASTERCRAFT_PATH).href);

  // Unknown entry ID passes through upgrade helper with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c2_mon_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeIsekaiEcologyMonsterEntry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load manual dispose unregisters callbacks and never disposes borrowed scope.
  const loadScope = new ResourceScope('t23a909_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(loadScope.dispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('t23a909_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // pack.load with trackDisposable-only scope uses unique monotonic IDs and releases cleanly.
  const loadTracked = new Map();
  const loadTrackScope = {
    disposed: false,
    disposeCalled: false,
    dispose() {
      this.disposeCalled = true;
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
  assert.equal(loadTrackScope.disposeCalled, false);
  assert.equal(loadTracked.size, 1);
  for (const fn of loadTracked.values()) fn();
  assert.equal(lt2.disposed, true);

  // pack.load propagates onDispose errors cleanly.
  const throwingLoadScope = {
    disposed: false,
    onDispose() {
      throw new Error('simulated_load_on_dispose_error');
    },
  };
  await assert.rejects(() => pack.load(throwingLoadScope), /simulated_load_on_dispose_error/);

  // pack.load with already-disposed scope does not throw and never calls dispose on scope.
  const deadLoadScope = new ResourceScope('t23a909_dead_load');
  deadLoadScope.dispose();
  const loadedDead = await pack.load(deadLoadScope);
  assert.equal(loadedDead.instances.length, 14);
  loadedDead.dispose();
  assert.equal(loadedDead.disposed, true);

  const sampleFinal = pack.entries.find((e) => e.id === 'c2_mon_stalactite_amber_gel_slime');
  assert.ok(sampleFinal);
  const sampleBase = sampleFinal.budgetVariant;

  // Duplicate base visuals in same ResourceScope dispose independently without harming sibling or scope.
  const dupScope = new ResourceScope('t23a909_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  assert.notEqual(h1, h2);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1.object3D.buffers.length, 0);
  assert.equal(h1.object3D.lod0.attributes, null);
  assert.equal(h2.disposed, false);
  assert.ok(h2.object3D.buffers.length > 0);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  h1.dispose();
  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(dupScope._disposeCallbacks.size, 0);

  // Minimal onDispose-only scope cancels callback on manual dispose and clears buffers.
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

  // Minimal onDispose returning a throwing cancel hook still clears buffers via finally.
  const throwingCancelScope = {
    disposed: false,
    onDispose() {
      return () => {
        throw new Error('simulated_cancel_error');
      };
    },
  };
  const hThrowCancel = sampleBase.buildVisual({ lodLevel: 0, scope: throwingCancelScope });
  assert.throws(() => hThrowCancel.dispose(), /simulated_cancel_error/);
  assert.equal(hThrowCancel.disposed, true);
  assert.equal(hThrowCancel.object3D.buffers.length, 0);
  assert.equal(hThrowCancel.object3D.lod0.attributes, null);
  assert.equal(hThrowCancel.object3D.lod1.attributes, null);
  for (const j of Object.values(hThrowCancel.object3D.joints)) {
    assert.equal(j.mesh.attributes, null);
    assert.equal(j.mesh.indices, null);
  }

  // Minimal trackDisposable-only scope uses unique monotonic IDs for identical variantSeed and releases cleanly.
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
  const ht1 = sampleBase.buildVisual({ lodLevel: 0, variantSeed: 0, scope: trackScope });
  const ht2 = sampleBase.buildVisual({ lodLevel: 0, variantSeed: 0, scope: trackScope });
  assert.equal(trackedMap.size, 2);
  ht1.dispose();
  assert.equal(ht1.disposed, true);
  assert.equal(ht2.disposed, false);
  assert.equal(trackedMap.size, 1);
  for (const fn of trackedMap.values()) fn();
  assert.equal(ht2.disposed, true);

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('t23a909_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(hDead.object3D.buffers.length, 0);

  // Throwing onDispose or trackDisposable rolls back buffers before rethrowing.
  const throwingOnDisposeScope = {
    disposed: false,
    onDispose() {
      throw new Error('simulated_on_dispose_error');
    },
  };
  assert.throws(
    () => sampleBase.buildVisual({ lodLevel: 0, scope: throwingOnDisposeScope }),
    /simulated_on_dispose_error/
  );

  const throwingTrackScope = {
    disposed: false,
    trackDisposable() {
      throw new Error('simulated_scope_track_error');
    },
  };
  assert.throws(
    () => sampleBase.buildVisual({ lodLevel: 0, scope: throwingTrackScope }),
    /simulated_scope_track_error/
  );

  // Verify rollback actually empties rigGroup buffers when onDispose throws after capturing buffers.
  const capturedBuffers = [];
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  VoxelCraftGrid.prototype.meshWithBakedAO = function captureMesh(...args) {
    const res = meshDesc.value.apply(this, args);
    capturedBuffers.push(res.buffers);
    return res;
  };
  try {
    assert.throws(
      () => sampleBase.buildVisual({ lodLevel: 0, scope: throwingOnDisposeScope }),
      /simulated_on_dispose_error/
    );
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.equal(capturedBuffers.length, 2);
  assert.equal(capturedBuffers[0].length, 0, 'Primary rig buffers must be emptied on scope registration rollback');

  // Borrowed external sharedMaterials are never disposed by handle.dispose().
  const extMat0 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const extMat1 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const hExt = sampleBase.buildVisual({
    lodLevel: 0,
    sharedMaterials: {
      [MONSTER_SHARED_MATERIAL_KEYS[0]]: extMat0,
      [MONSTER_SHARED_MATERIAL_KEYS[1]]: extMat1,
    },
  });
  hExt.dispose();
  assert.equal(hExt.disposed, true);
  assert.equal(extMat0.disposed, false);
  assert.equal(extMat1.disposed, false);
});
