/**
 * @file tests/turn22-lazy-z.test.js
 * Turn 22 WP-22Z regression suite for `pack_c9_deepwell_secret_floors_and_bosses`
 * (A9 cold-import meshing removal: 52 -> 0, offline descriptorMetrics.json contract,
 * single-entry lazy build isolation, dual-LOD base-vs-final parity, offline and
 * runtime fail-closed rejection paths, and ResourceScope disposal hygiene).
 *
 * Wave 3 reuse template (WP-22AA..AF):
 * - Keep production exports at 0 additions (no test-only exports).
 * - Parameterize `PACK_REGRESSION_CONFIG` (packId, packRelDir, expectedCounts,
 *   expectedExports, sampleIds) and reuse `runOfflineMetricsRejections`,
 *   `assertColdZeroMeshing`, and `runRuntimeMetricsRejections` (via Node
 *   `module.register` query-tagged JSON hook in a single isolated child process).
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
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
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const PACK_REGRESSION_CONFIG = Object.freeze({
  packId: 'pack_c9_deepwell_secret_floors_and_bosses',
  packRelDir: 'src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses',
  packRelFromPacks: 'labyrinth_structures/deepwell_secret_floors_and_bosses',
  expectedEntryCount: 52,
  expectedOverrideCount: 52,
  expectedIndexExports: Object.freeze([
    'BREAKABLE_RELIC_ENTRIES',
    'LOST_ENCLAVE_DWELLING_ENTRIES',
    'PACK_BASE_CLASSES_USED',
    'PACK_DOMAIN',
    'PACK_ID',
    'PACK_POLITY_IDS',
    'PACK_VERSION',
    'SECRET_MONSTER_ENTRIES',
    'SECRET_SHORTCUT_ENTRIES',
    'SECRET_STRUCTURE_ENTRIES',
    'default',
    'entries',
    'pack',
  ]),
  expectedEngineExports: Object.freeze([
    'SHARED_C9_DEEPWELL_MATERIAL_KEYS',
    'V3_PART1_BUILDERS',
    'V3_PART1_PRECOMPUTED_BOUNDS',
    'W04_DEEPWELL_SPECS',
    'buildC9DeepwellAssetVisual',
    'buildC9DeepwellCraftSculpt',
    'computeExactC9DeepwellBounds',
    'upgradePart1DeepwellEntry',
    'upgradePart2DeepwellEntry',
    'upgradePart3DeepwellEntry',
    'upgradeW04DeepwellEntry',
    'upgradeW12DeepwellEntry',
    'upgradeW13DeepwellEntry',
  ]),
  nonPhase2Ids: Object.freeze([
    'c9_dws_enc_abyss_echo_organ_chapel',
    'c9_dws_enc_cliffwall_cantilever_lodge',
    'c9_dws_enc_geode_scriptorium_vault',
    'c9_dws_rel_umbral_spider_silksac',
  ]),
  sampleIds: Object.freeze([
    'c9_dws_str_fissure_glimmer_door',
    'c9_dws_str_bronze_hydro_hatch',
    'c9_dws_str_counterweight_secret_lift',
    'c9_dws_str_darkriver_siphon_sluice',
    'c9_dws_enc_abyss_echo_organ_chapel',
    'c9_dws_enc_lost_miner_stonehut',
    'c9_dws_mon_ancient_stalactite_tortoise',
    'c9_dws_rel_umbral_spider_silksac',
    'c9_dws_rel_amethyst_magma_spine',
  ]),
});

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const ENGINE_PATH = path.join(PACK_DIR, 'secretFloorVoxelEngine.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');

const FORBIDDEN_SMOOTH_WORD_RE = /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

function readDiskMetrics() {
  return JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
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

test('WP-22Z cold-import probe reports 0 mesh calls across import/register/load with valid descriptorMetrics.json', () => {
  const report = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    requireMetrics: true,
    timeoutMs: 60000,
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
});

test('WP-22Z fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set across import, metadata read, register, and load', () => {
  const script = `
    import { types } from 'node:util';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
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
    const eng = await import(${JSON.stringify(pathToFileURL(ENGINE_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.entries) {
      scanObj(e, 'entries[' + e.id + ']');
    }
    const afterScan = { meshCalls, setCalls };

    const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

    const scope = new ResourceScope('cold_load');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const extraInstances = mod.pack.entries.map((e) => e.createInstance());
    const distinctInstanceIds = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const afterCreateInstance = { meshCalls, setCalls, distinctInstanceIds };

    scope.dispose();
    const afterDispose = { meshCalls, setCalls, disposed: loaded.disposed };

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    const nonPhase2 = mod.pack.entries
      .filter((e, i) => e === mod.entries[i])
      .map((e) => e.id)
      .sort();

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      engineExports: Object.keys(eng).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      counts: {
        total: mod.pack.entries.length,
        shortcuts: mod.SECRET_SHORTCUT_ENTRIES.length,
        enclaves: mod.LOST_ENCLAVE_DWELLING_ENTRIES.length,
        structures: mod.SECRET_STRUCTURE_ENTRIES.length,
        monsters: mod.SECRET_MONSTER_ENTRIES.length,
        relics: mod.BREAKABLE_RELIC_ENTRIES.length,
      },
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        buildingMeta: countField(mod.pack.entries, 'buildingMeta'),
        furnishingMeta: countField(mod.pack.entries, 'furnishingMeta'),
        atomicSpec: countField(mod.pack.entries, 'atomicSpec'),
        interactionSockets: countField(mod.pack.entries, 'interactionSockets'),
        waterLayout: countField(mod.pack.entries, 'waterLayout'),
        kineticParts: countField(mod.pack.entries, 'kineticParts'),
        creatureMeta: countField(mod.pack.entries, 'creatureMeta'),
        breakablePartMeta: countField(mod.pack.entries, 'breakablePartMeta'),
        foundationMeta: countField(mod.pack.entries, 'foundationMeta'),
      },
      nonPhase2,
      proxyPaths,
      getterPaths,
      afterImport,
      afterScan,
      afterRegister,
      afterLoad,
      afterCreateInstance,
      afterDispose,
    }));
  `;

  const out = JSON.parse(runIsolatedNode(script));
  assert.deepEqual(out.indexExports, [...PACK_REGRESSION_CONFIG.expectedIndexExports]);
  assert.deepEqual(out.engineExports, [...PACK_REGRESSION_CONFIG.expectedEngineExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 52 });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 52 });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 52 });
  assert.deepEqual(out.afterDispose, { meshCalls: 0, setCalls: 0, disposed: true });
  assert.deepEqual(out.counts, {
    total: 52,
    shortcuts: 14,
    enclaves: 14,
    structures: 28,
    monsters: 12,
    relics: 12,
  });
  assert.deepEqual(out.fieldCounts, {
    bounds: 52,
    colliders: 52,
    buildingMeta: 28,
    furnishingMeta: 35,
    atomicSpec: 35,
    interactionSockets: 35,
    waterLayout: 16,
    kineticParts: 24,
    creatureMeta: 12,
    breakablePartMeta: 12,
    foundationMeta: 3,
  });
  assert.deepEqual(out.nonPhase2, [...PACK_REGRESSION_CONFIG.nonPhase2Ids]);
});

test('WP-22Z descriptorMetrics.json schema, hygiene, pack JS audit, and 52-entry budgetVariant parity', async () => {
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

  for (const fileName of ['index.js', 'secretFloorVoxelEngine.js']) {
    const relFromPacks = `${PACK_REGRESSION_CONFIG.packRelFromPacks}/${fileName}`;
    const repoRelPath = `${PACK_REGRESSION_CONFIG.packRelDir}/${fileName}`;
    const src = fs.readFileSync(path.join(REPO_ROOT, repoRelPath), 'utf8');
    const errs = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
    assert.deepEqual(errs, [], `Unexpected auditPackJsSource errors in ${repoRelPath}`);
    const parsed = parseModuleImports(src, repoRelPath, REPO_ROOT);
    const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
    assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}`);
    assert.equal(src.includes(' \u00b7 '), false);
  }

  const { pack, entries, SECRET_MONSTER_ENTRIES, BREAKABLE_RELIC_ENTRIES } = await import(
    pathToFileURL(INDEX_PATH).href
  );
  assert.equal(pack.entries.length, 52);
  for (let i = 0; i < 52; i += 1) {
    const finalEntry = pack.entries[i];
    const modEntry = entries[i];
    const baseEntry = finalEntry.budgetVariant;
    assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
    assert.equal(modEntry.budgetVariant, baseEntry);
    const row = rowById.get(finalEntry.id);
    assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
    assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
    assert.equal(maxBoundsDiff(baseEntry.colliders[0].bounds, row.metrics.bounds), 0);
    assert.equal(baseEntry.bounds, baseEntry.colliders[0].bounds);
    assert.equal(Object.isFrozen(baseEntry.bounds), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
    assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
    assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
    assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
    assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
  }

  for (let i = 0; i < 12; i += 1) {
    const mon = SECRET_MONSTER_ENTRIES[i];
    const rel = BREAKABLE_RELIC_ENTRIES[i];
    assert.equal(mon.pairedRelicId, rel.id);
    assert.equal(rel.sourceMonsterId, mon.id);
  }
});

test('WP-22Z single-entry lazy build isolation and dual-LOD base-vs-final parity across all categories', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { computeExactC9DeepwellBounds } = await import(pathToFileURL(ENGINE_PATH).href);
  const { SECRET_SHORTCUT_SPECS } = await import(
    pathToFileURL(path.join(PACK_DIR, 'secretStructureSpecs.js')).href
  );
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
      assert.equal(handle.stats.drawCalls, expectedLod.drawCalls);
      assert.equal(handle.stats.solidVoxels, expectedLod.solidVoxels);
      assert.equal(handle.stats.distinctColorCount, expectedLod.distinctColorCount);
      assert.ok(Math.abs(handle.stats.voxelSizeMeters - expectedLod.voxelSizeMeters) <= 1e-6);
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      assert.equal(handle.disposed, true);
    }

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_final_${id}_${lodLevel}`);
      const { value: handle, calls } = withMeshCounter(() =>
        finalEntry.buildVisual({ lodLevel, scope })
      );
      assert.ok(calls >= 1, `Final build for ${id} LOD${lodLevel} must build real mesh geometry`);
      assert.ok(handle && handle.object3D, `Final build for ${id} LOD${lodLevel} must return object3D`);
      assert.notEqual(handle.craftTier, 'v2_sculpted');
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      if (typeof handle.dispose === 'function' && !handle.disposed) {
        handle.dispose();
      }
      assert.equal(handle.disposed, true);
    }

    const budgetScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: budgetScope })
    );
    assert.equal(cbCalls, 1, `contractBudget build for ${id} must delegate to base factory (1 mesh call)`);
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    budgetScope.dispose();
    assert.equal(cbHandle.disposed, true);
  }

  // Verify on-demand computeExactC9DeepwellBounds matches stored row and does not retain half-cache on failure.
  const doorSpec = SECRET_SHORTCUT_SPECS.find((s) => s.id === 'c9_dws_str_fissure_glimmer_door');
  assert.ok(doorSpec);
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
    assert.throws(
      () => computeExactC9DeepwellBounds({ ...doorSpec, category: 'building', voxelSizeMeters: 0.1 }),
      /simulated_mesh_failure/
    );
    const recovered = computeExactC9DeepwellBounds({ ...doorSpec, category: 'building', voxelSizeMeters: 0.1 });
    assert.equal(maxBoundsDiff(recovered, rowById.get(doorSpec.id).metrics.bounds), 0);
    assert.equal(Object.isFrozen(recovered), true);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
});

test('WP-22Z offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22z-metrics-'));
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
      id: 'c9_dws_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c9_dws_zzz_nonexistent'), true);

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
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c9_dws_rel_umbral_spider_silksac');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c9_dws_rel_umbral_spider_silksac'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c9_nonexistent_pack');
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

test('WP-22Z runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c9_dws_zzz_extra',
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

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c9_deepwell_secret_floors_and_bosses","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22z-runtime-'));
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
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?wp22z_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('wp22z_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?wp22z_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?wp22z_case=')) {
          const tag = new URL(url).searchParams.get('wp22z_case');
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
          await import(baseUrl + '?wp22z_case=' + encodeURIComponent(name));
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

test('WP-22Z ResourceScope ownership, duplicate-entry isolation, manual release, and unknown upgrade no-op', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const {
    upgradePart1DeepwellEntry,
    upgradePart2DeepwellEntry,
    upgradePart3DeepwellEntry,
    upgradeW13DeepwellEntry,
  } = await import(pathToFileURL(ENGINE_PATH).href);

  // Unknown entry IDs pass through upgrade helpers with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c9_dws_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradePart1DeepwellEntry(passthrough), passthrough);
    assert.equal(upgradePart2DeepwellEntry(passthrough), passthrough);
    assert.equal(upgradePart3DeepwellEntry(passthrough), passthrough);
    assert.equal(upgradeW13DeepwellEntry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load manual dispose unregisters callbacks from long-lived scope.
  const loadScope = new ResourceScope('wp22z_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  const loadReport = loadScope.dispose();
  assert.equal(loadReport.errors.length, 0);

  // Two base visuals for the same entry in one scope must not collide on handleId.
  const relicFinal = pack.entries.find((e) => e.id === 'c9_dws_rel_umbral_spider_silksac');
  assert.ok(relicFinal);
  for (const [label, target] of [
    ['base', relicFinal.budgetVariant],
    ['non_phase2_final', relicFinal],
  ]) {
    const scope = new ResourceScope(`wp22z_dup_${label}`);
    const h1 = target.buildVisual({ lodLevel: 0, scope });
    const h2 = target.buildVisual({ lodLevel: 0, scope });
    assert.notEqual(h1, h2);
    assert.equal(scope._entries.size, 2, `${label}: both instances must remain tracked independently`);
    h1.dispose();
    assert.equal(h1.disposed, true);
    assert.equal(h2.disposed, false);
    assert.equal(scope._entries.size, 1, `${label}: disposing h1 must unregister only h1`);
    h1.dispose();
    const report = scope.dispose();
    assert.equal(report.errors.length, 0);
    assert.equal(h2.disposed, true);
    assert.equal(scope._entries.size, 0);
  }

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
  const hMini = relicFinal.budgetVariant.buildVisual({ lodLevel: 0, scope: miniScope });
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);
  for (const fn of callbacks) fn();

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('wp22z_dead');
  deadScope.dispose();
  const hDead = relicFinal.budgetVariant.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);

  // Throwing trackDisposable disposes newly built handle (emptying buffers/children) before propagating error.
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let capturedBuffers = null;
  let capturedChildren = null;
  VoxelCraftGrid.prototype.meshWithBakedAO = function captureMesh(...args) {
    const meshed = meshDesc.value.apply(this, args);
    capturedBuffers = meshed.buffers;
    capturedChildren = meshed.children;
    assert.ok(capturedBuffers.length > 0 && capturedChildren.length > 0);
    return meshed;
  };
  const throwingScope = {
    disposed: false,
    trackDisposable() {
      throw new Error('simulated_scope_track_error');
    },
  };
  try {
    assert.throws(
      () => relicFinal.budgetVariant.buildVisual({ lodLevel: 0, scope: throwingScope }),
      /simulated_scope_track_error/
    );
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.equal(capturedBuffers.length, 0, 'buffers must be cleared when scope registration throws');
  assert.equal(capturedChildren.length, 0, 'children must be cleared when scope registration throws');
});
