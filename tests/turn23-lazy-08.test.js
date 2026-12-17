/**
 * @file tests/turn23-lazy-08.test.js
 * Turn 23 A9-08 regression suite for `pack_c6_random_encounters_and_copy_audit`
 * (cold-import meshing removal: 16 -> 0, offline descriptorMetrics.json contract,
 * encounter filter/query isolation, single-entry lazy build isolation, dual-LOD
 * base-vs-final parity, offline and runtime fail-closed rejection paths, and
 * ResourceScope ownership/rollback hygiene).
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
  packId: 'pack_c6_random_encounters_and_copy_audit',
  packRelDir: 'src/content/packs/quests_factions/random_encounters_and_copy_audit',
  packRelFromPacks: 'quests_factions/random_encounters_and_copy_audit',
  expectedEntryCount: 32,
  expectedPropCount: 16,
  expectedNarrativeCount: 16,
  expectedOverrideCount: 32,
  expectedIndexExports: Object.freeze([
    'NINE_CANONICAL_POLITY_IDS',
    'PACK_ID',
    'RANDOM_ENCOUNTER_ENTRIES',
    'default',
    'filterEligibleRandomEncounters',
    'pack',
  ]),
  expectedSculptorExports: Object.freeze([
    'ENCOUNTER_PROP_BLUEPRINTS',
    'ENCOUNTER_SHARED_MATERIAL_KEYS',
    'ENCOUNTER_VOXEL_SIZE_METERS',
    'buildEncounterVisual',
    'buildNarrativeDataOnlyHandle',
    'computeBlueprintBounds',
    'freezeEncounterTemplate',
    'getEncounterBlueprintBudget',
  ]),
  expectedPropEntriesExports: Object.freeze(['PROP_ENCOUNTER_ENTRIES']),
  expectedNarrativeEntriesExports: Object.freeze(['NARRATIVE_ENCOUNTER_ENTRIES']),
  phase2OverrideIds: Object.freeze([
    'c6_enc_fog_guide_lantern',
    'c6_enc_old_well_rumble',
    'c6_enc_stolen_tax_chest',
  ]),
  samplePropIds: Object.freeze([
    'c6_enc_stolen_tax_chest',
    'c6_enc_old_well_rumble',
    'c6_enc_fog_guide_lantern',
    'c6_enc_broken_axle_wagon',
    'c6_enc_spilled_ale_barrels',
    'c6_enc_wandering_smith',
    'c6_enc_lightning_charred_tree',
  ]),
  sampleNarrativeIds: Object.freeze([
    'c6_enc_lost_wayfarer',
    'c6_enc_wounded_hound',
    'c6_enc_black_market_fence',
  ]),
});

// Pinned pre-migration baseline (`e88e5f57`, import=16) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  '0fd714403fc785e1e5b00733b8c07486e22b1e0de1a3dffda914a218d426efb7';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  'c6d0d7a200bc4388ea93fec7c651a97cef2eae7a8f12c24d5cf0b22ed0e87510';
const BASELINE_BASE_LOD0_SHA =
  'feda3e2d641647a98d3b1fec0f9abc9254311cc41aaf1ec5e8c8ed2f2d8a172a';
const BASELINE_BASE_LOD1_SHA =
  '0014b63495793edbf7f059764004ad19d8c968b985e7b69be87fa6d6df7ddb0c';
const BASELINE_FINAL_LOD0_SHA =
  'd3197fb582c0992e5d2c6afb9170de60acf9c60db4ad76d8256f6d660abb4eda';
const BASELINE_FINAL_LOD1_SHA =
  '6e311a53ae80934de46b4cf6a464c5f01bb07927756d1ecf33881e474e389325';
const BASELINE_PROP_ENTRIES_SHA =
  'e4337be7ddbe36ff870cafd9e56700caad6f571a443cda98a999b004abfdeb75';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const SCULPTOR_PATH = path.join(PACK_DIR, 'encounterPropSculptor.js');
const PROP_ENTRIES_PATH = path.join(PACK_DIR, 'propEncounterEntries.js');
const NARRATIVE_ENTRIES_PATH = path.join(PACK_DIR, 'narrativeEncounterEntries.js');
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

test('A9-08 cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity', () => {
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

test('A9-08 fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, queries, scan, register, and load', () => {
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
    const sculptor = await import(${JSON.stringify(pathToFileURL(SCULPTOR_PATH).href)});
    const propMod = await import(${JSON.stringify(pathToFileURL(PROP_ENTRIES_PATH).href)});
    const narrMod = await import(${JSON.stringify(pathToFileURL(NARRATIVE_ENTRIES_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    const eligible = mod.filterEligibleRandomEncounters({
      biomeTag: 'farmland_road',
      partyLevel: 3,
      cooldownMap: { c6_enc_broken_axle_wagon: 10 },
      currentDay: 11,
    });
    const wagon = mod.pack.entries.find((e) => e.id === 'c6_enc_broken_axle_wagon');
    const chest = mod.pack.entries.find((e) => e.id === 'c6_enc_stolen_tax_chest');
    const hound = mod.pack.entries.find((e) => e.id === 'c6_enc_wounded_hound');
    const querySummary = {
      eligibleCount: eligible.length,
      wagonFilteredOut: !eligible.some((e) => e.id === 'c6_enc_broken_axle_wagon'),
      wagonBaseDeclVerts: wagon.budgetVariant.budget.declaredVertices,
      wagonFinalMaxY: wagon.bounds.max.y,
      chestBaseMaxY: chest.budgetVariant.bounds.max.y,
      houndBranches: hound.encounterTemplate.branches.length,
    };
    const afterQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.RANDOM_ENCOUNTER_ENTRIES) {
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
            packId: 'pack_c6_random_encounters_and_copy_audit',
            domain: 'quests_factions',
            modulePath: './quests_factions/random_encounters_and_copy_audit/index.js',
            enabled: true,
            loader: async () => mod,
          },
        ],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack('pack_c6_random_encounters_and_copy_audit');
    const unloaded = loader.unloadPack('pack_c6_random_encounters_and_copy_audit');
    rootScope.dispose();
    const afterPackLoader = {
      meshCalls,
      setCalls,
      loadedEntries: rec.entries.length,
      unloaded,
      isLoaded: loader.isLoaded('pack_c6_random_encounters_and_copy_audit'),
    };

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    const phase2Overridden = mod.pack.entries
      .filter((e, i) => e !== mod.RANDOM_ENCOUNTER_ENTRIES[i])
      .map((e) => e.id)
      .sort();
    const categories = mod.pack.entries.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + 1;
      return acc;
    }, {});
    const propEntriesSha = sha(
      propMod.PROP_ENCOUNTER_ENTRIES.map((e) => ({
        id: e.id,
        bounds: e.bounds,
        budget: e.budget,
        colliders: e.colliders,
        bvBounds: e.budgetVariant.bounds,
        bvBudget: e.budgetVariant.budget,
        bvColliders: e.budgetVariant.colliders,
      }))
    );

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      sculptorExports: Object.keys(sculptor).sort(),
      propEntriesExports: Object.keys(propMod).sort(),
      narrativeEntriesExports: Object.keys(narrMod).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      querySummary,
      categories,
      phase2Overridden,
      propEntriesSha,
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        budget: countField(mod.pack.entries, 'budget'),
        encounterTemplate: countField(mod.pack.entries, 'encounterTemplate'),
        atomicSpec: countField(mod.pack.entries, 'atomicSpec'),
        furnishingMeta: countField(mod.pack.entries, 'furnishingMeta'),
        waterLayout: countField(mod.pack.entries, 'waterLayout'),
        kineticParts: countField(mod.pack.entries, 'kineticParts'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
        interactionSockets: countField(mod.pack.entries, 'interactionSockets'),
      },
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
  assert.deepEqual(out.sculptorExports, [...PACK_REGRESSION_CONFIG.expectedSculptorExports]);
  assert.deepEqual(out.propEntriesExports, [...PACK_REGRESSION_CONFIG.expectedPropEntriesExports]);
  assert.deepEqual(out.narrativeEntriesExports, [...PACK_REGRESSION_CONFIG.expectedNarrativeEntriesExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.ok(out.querySummary.eligibleCount >= 3);
  assert.equal(out.querySummary.wagonFilteredOut, true);
  assert.equal(out.querySummary.wagonBaseDeclVerts, 2688);
  assert.equal(out.querySummary.wagonFinalMaxY, 1.86);
  assert.equal(out.querySummary.chestBaseMaxY, 0.44);
  assert.ok(out.querySummary.houndBranches >= 3);
  assert.deepEqual(out.categories, { prop: 13, relic: 3, narrative: 16 });
  assert.deepEqual(out.phase2Overridden, [...PACK_REGRESSION_CONFIG.phase2OverrideIds]);
  assert.equal(out.propEntriesSha, BASELINE_PROP_ENTRIES_SHA);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterQuery, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 32 });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 32 });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 32 });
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
    loadedEntries: 32,
    unloaded: true,
    isLoaded: false,
  });
  assert.deepEqual(out.fieldCounts, {
    bounds: 32,
    colliders: 32,
    iconRecipe: 32,
    budget: 32,
    encounterTemplate: 32,
    atomicSpec: 3,
    furnishingMeta: 3,
    waterLayout: 1,
    kineticParts: 0,
    budgetVariant: 32,
    interactionSockets: 3,
  });
});

test('A9-08 descriptorMetrics.json schema, hygiene, pack JS audit, and 32-entry budgetVariant parity', async () => {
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

  for (const fileName of ['index.js', 'propEncounterEntries.js', 'encounterPropSculptor.js']) {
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

  const { pack, RANDOM_ENCOUNTER_ENTRIES } = await import(pathToFileURL(INDEX_PATH).href);
  assert.equal(pack.entries.length, 32);

  let propCount = 0;
  let narrativeCount = 0;
  const { calls: inspectCalls } = withMeshCounter(() => {
    for (let i = 0; i < 32; i += 1) {
      const finalEntry = pack.entries[i];
      const modEntry = RANDOM_ENCOUNTER_ENTRIES[i];
      const baseEntry = finalEntry.budgetVariant;
      assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
      assert.equal(modEntry.budgetVariant, baseEntry);

      const row = rowById.get(finalEntry.id);
      assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
      assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
      assert.equal(Object.isFrozen(baseEntry.bounds), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
      assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
      assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
      assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
      assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);

      if (baseEntry.category === 'narrative') {
        narrativeCount += 1;
        assert.equal(row.metrics.voxelSizeMeters, 0);
        assert.equal(row.metrics.declaredVertices, 0);
        assert.equal(row.metrics.declaredPrimitives, 0);
        assert.equal(row.metrics.declaredDrawCalls, 0);
        assert.equal(baseEntry.colliders.length, 0);
        assert.equal(
          maxBoundsDiff(row.metrics.bounds, { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } }),
          0
        );
      } else {
        propCount += 1;
        assert.ok(row.metrics.voxelSizeMeters > 0);
        assert.equal(baseEntry.bounds.min.y, 0);
        assert.equal(baseEntry.colliders.length, 1);
        assert.equal(maxBoundsDiff(baseEntry.colliders[0].bounds, row.metrics.bounds), 0);
      }
    }
  });
  assert.equal(inspectCalls, 0);
  assert.equal(propCount, PACK_REGRESSION_CONFIG.expectedPropCount);
  assert.equal(narrativeCount, PACK_REGRESSION_CONFIG.expectedNarrativeCount);
});

test('A9-08 single-entry lazy build isolation, dual-LOD parity, contractBudget, and on-demand failure recovery', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { computeBlueprintBounds, getEncounterBlueprintBudget } = await import(
    pathToFileURL(SCULPTOR_PATH).href
  );
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  for (const id of PACK_REGRESSION_CONFIG.samplePropIds) {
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
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    const cbReport = budgetScope.dispose();
    assert.equal(cbReport.errors.length, 0);
    assert.equal(cbHandle.disposed, true);
  }

  for (const id of PACK_REGRESSION_CONFIG.sampleNarrativeIds) {
    const finalEntry = entryById.get(id);
    assert.ok(finalEntry, `Missing narrative entry ${id}`);
    const baseEntry = finalEntry.budgetVariant;

    const { value: baseHandle, calls: baseCalls } = withMeshCounter(() =>
      baseEntry.buildVisual({ lodLevel: 0 })
    );
    assert.equal(baseCalls, 0, `Base narrative build for ${id} must perform 0 mesh calls`);
    assert.equal(baseHandle.object3D.children.length, 0);
    baseHandle.dispose();
    assert.equal(baseHandle.disposed, true);

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_narr_final_${id}_${lodLevel}`);
      const { value: handle, calls } = withMeshCounter(() =>
        finalEntry.buildVisual({ lodLevel, scope })
      );
      assert.ok(calls >= 1, `Final narrative diorama for ${id} LOD${lodLevel} must build mesh geometry`);
      assert.equal(handle.craftTier, 'v3_mastercraft');
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      assert.equal(handle.disposed, true);
    }
  }

  // Rebuild after dispose succeeds with identical bounds and stats.
  const smithBase = entryById.get('c6_enc_wandering_smith').budgetVariant;
  const smithRow = rowById.get('c6_enc_wandering_smith');
  const first = smithBase.buildVisual({ lodLevel: 0 });
  first.dispose();
  assert.equal(first.disposed, true);
  const rebuilt = smithBase.buildVisual({ lodLevel: 0 });
  assert.equal(rebuilt.disposed, false);
  assert.equal(maxBoundsDiff(rebuilt.bounds, smithRow.metrics.bounds), 0);
  assert.equal(rebuilt.stats.vertexCount, smithRow.metrics.lod0.vertexCount);
  rebuilt.dispose();
  assert.equal(rebuilt.disposed, true);

  // Verify on-demand computeBlueprintBounds does not retain a half-cache on failure, then caches on success.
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
      () => computeBlueprintBounds('portable_anvil_forge', 'c6_enc_wandering_smith'),
      /simulated_mesh_failure/
    );
    const recoveredBounds = computeBlueprintBounds('portable_anvil_forge', 'c6_enc_wandering_smith');
    assert.equal(maxBoundsDiff(recoveredBounds, smithRow.metrics.bounds), 0);
    assert.equal(Object.isFrozen(recoveredBounds), true);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }

  const { value: cachedBudget, calls: cachedCalls } = withMeshCounter(() =>
    getEncounterBlueprintBudget('portable_anvil_forge', 'c6_enc_wandering_smith')
  );
  assert.equal(cachedCalls, 0);
  assert.equal(cachedBudget.declaredVertices, smithRow.metrics.declaredVertices);
  assert.equal(cachedBudget.declaredPrimitives, smithRow.metrics.declaredPrimitives);
  assert.equal(cachedBudget.declaredDrawCalls, smithRow.metrics.declaredDrawCalls);
  assert.equal(cachedBudget.voxelSizeMeters, smithRow.metrics.voxelSizeMeters);
  assert.throws(() => computeBlueprintBounds('nonexistent_blueprint', 'c6_enc_none'), /Unknown encounter blueprint/);
});

test('A9-08 offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'a908-metrics-'));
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
      id: 'c6_enc_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c6_enc_zzz_nonexistent'), true);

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
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c6_enc_wandering_smith');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c6_enc_wandering_smith'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c6_nonexistent_pack');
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

test('A9-08 runtime import fails closed with 0 mesh and 0 set calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missingProp = cloneJson(baseDoc);
  missingProp.rows.shift();
  cases.missing_prop_row = { source: JSON.stringify(missingProp), expect: /Missing descriptorMetrics\.json row/ };

  const missingNarr = cloneJson(baseDoc);
  missingNarr.rows.pop();
  cases.missing_narrative_row = { source: JSON.stringify(missingNarr), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c6_enc_zzz_extra',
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

  const boundsLodMismatch = cloneJson(baseDoc);
  boundsLodMismatch.rows[0].metrics.bounds.max.y += 0.05;
  cases.bounds_lod0_mismatch = { source: JSON.stringify(boundsLodMismatch), expect: /Mismatched bounds vs lod0\.bounds/ };

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
  cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const negVs = cloneJson(baseDoc);
  negVs.rows[0].metrics.voxelSizeMeters = -0.01;
  cases.negative_voxel_size = { source: JSON.stringify(negVs), expect: /Invalid voxelSizeMeters/ };

  const dvMismatch = cloneJson(baseDoc);
  dvMismatch.rows[0].metrics.declaredVertices += 8;
  cases.declared_vertices_mismatch = { source: JSON.stringify(dvMismatch), expect: /declaredVertices mismatch/ };

  const dpMismatch = cloneJson(baseDoc);
  dpMismatch.rows[0].metrics.declaredPrimitives += 1;
  cases.declared_primitives_mismatch = { source: JSON.stringify(dpMismatch), expect: /declaredPrimitives mismatch/ };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[0].metrics.declaredDrawCalls = 3;
  cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

  const narrNonZero = cloneJson(baseDoc);
  const narrRow = narrNonZero.rows.find((r) => r.id === 'c6_enc_wounded_hound');
  narrRow.metrics.declaredVertices = 12;
  cases.narrative_nonzero_metrics = { source: JSON.stringify(narrNonZero), expect: /narrative zero-metrics mismatch/ };

  const badLodHash = cloneJson(baseDoc);
  badLodHash.rows[0].metrics.lod0.buildHash = 'xyz';
  cases.bad_lod_hash = { source: JSON.stringify(badLodHash), expect: /Invalid buildHash/ };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c6_random_encounters_and_copy_audit","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'a908-runtime-'));
  const casesPath = path.join(tmpDir, 'cases.json');
  const hookPath = path.join(tmpDir, 'hook.mjs');
  const registerPath = path.join(tmpDir, 'register.mjs');
  const packDirUrl = `${pathToFileURL(PACK_DIR).href}/`;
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
      const PACK_DIR_URL = ${JSON.stringify(packDirUrl)};
      export async function resolve(specifier, context, nextResolve) {
        if (context.parentURL && context.parentURL.includes('?a908_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('a908_case');
          const resolved = await nextResolve(specifier, context);
          if (resolved.url.startsWith(PACK_DIR_URL) && !resolved.url.includes('?a908_case=')) {
            return { ...resolved, url: resolved.url + '?a908_case=' + encodeURIComponent(tag) };
          }
          return resolved;
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?a908_case=')) {
          const tag = new URL(url).searchParams.get('a908_case');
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
          await import(baseUrl + '?a908_case=' + encodeURIComponent(name));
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

test('A9-08 ResourceScope ownership, duplicate build isolation, manual release, error rollback, and load scope hygiene', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { buildEncounterVisual } = await import(pathToFileURL(SCULPTOR_PATH).href);
  const { upgradeEncounterPart1Entry } = await import(pathToFileURL(PART1_PATH).href);
  const { upgradeEncounterPart2Entry } = await import(pathToFileURL(PART2_PATH).href);

  // Unknown entry IDs pass through upgrade helpers with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c6_enc_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeEncounterPart1Entry(passthrough), passthrough);
    assert.equal(upgradeEncounterPart2Entry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // registerInto fails closed on invalid registry or missing method.
  assert.throws(() => pack.registerInto(null), TypeError);
  assert.throws(() => pack.registerInto({}), /must expose registerQuestChain|missing method/i);

  // pack.load manual dispose unregisters callbacks and never calls borrowed scope.dispose().
  const loadScope = new ResourceScope('a908_load_manual');
  let scopeDisposeCalls = 0;
  const origScopeDispose = loadScope.dispose.bind(loadScope);
  loadScope.dispose = () => {
    scopeDisposeCalls += 1;
    return origScopeDispose();
  };
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false);
  assert.equal(scopeDisposeCalls, 0);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(scopeDisposeCalls, 0);
  assert.equal(origScopeDispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('a908_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // Already-disposed scope on load skips registration and lets caller dispose loaded handle.
  const deadLoadScope = new ResourceScope('a908_dead_load');
  deadLoadScope.dispose();
  const loadedDead = await pack.load(deadLoadScope);
  assert.equal(loadedDead.disposed, false);
  loadedDead.dispose();
  assert.equal(loadedDead.disposed, true);

  // Throwing onDispose during load rejects cleanly without calling scope.dispose().
  let throwScopeDisposed = false;
  const throwingLoadScope = {
    disposed: false,
    onDispose() {
      throw new Error('simulated_load_scope_error');
    },
    dispose() {
      throwScopeDisposed = true;
    },
  };
  await assert.rejects(() => pack.load(throwingLoadScope), /simulated_load_scope_error/);
  assert.equal(throwScopeDisposed, false);

  // trackDisposable-only scope on load releases on manual dispose.
  const loadTracked = new Map();
  const trackLoadScope = {
    disposed: false,
    trackDisposable(fn, meta) {
      loadTracked.set(meta.id, fn);
      return {
        release() {
          loadTracked.delete(meta.id);
        },
      };
    },
  };
  const loadedTracked = await pack.load(trackLoadScope);
  assert.equal(loadTracked.size, 1);
  loadedTracked.dispose();
  assert.equal(loadedTracked.disposed, true);
  assert.equal(loadTracked.size, 0);

  // Invalid inputs to buildEncounterVisual fail closed.
  assert.throws(() => buildEncounterVisual(null, 'portable_anvil_forge', null), TypeError);
  assert.throws(() => buildEncounterVisual({ id: 'c6_enc_bad' }, 'missing_bp', null), /Unknown encounter blueprint/);

  const sampleFinal = pack.entries.find((e) => e.id === 'c6_enc_wandering_smith');
  assert.ok(sampleFinal);
  const sampleBase = sampleFinal.budgetVariant;

  // Duplicate base visuals get distinct handle IDs without colliding in ResourceScope.
  const dupScope = new ResourceScope('a908_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  assert.notEqual(h1, h2);
  assert.equal(dupScope._entries.size, 4);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  const h1Geoms = h1.object3D.children.map((c) => c.geometry);
  const h2Geoms = h2.object3D.children.map((c) => c.geometry);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1Geoms.every((g) => g.disposed === true), true);
  assert.equal(h2.disposed, false);
  assert.equal(h2Geoms.every((g) => g.disposed === false), true);
  assert.equal(dupScope.disposed, false);
  assert.equal(dupScope._entries.size, 2);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  h1.dispose();

  // Throwing trackGeometry mid-build rolls back h3 without harming live h2 or leaking entries.
  let trackGeoCalls = 0;
  const origTrackGeo = dupScope.trackGeometry.bind(dupScope);
  const rejectedGeoms = [];
  dupScope.trackGeometry = (geo, meta) => {
    trackGeoCalls += 1;
    if (trackGeoCalls === 2) {
      rejectedGeoms.push(geo);
      throw new Error('simulated_track_geo_failure');
    }
    return origTrackGeo(geo, meta);
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_track_geo_failure/);
  } finally {
    dupScope.trackGeometry = origTrackGeo;
  }
  assert.equal(rejectedGeoms.length, 1);
  assert.equal(rejectedGeoms[0].disposed, true);
  assert.equal(dupScope._entries.size, 2);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(h2Geoms.every((g) => g.disposed === false), true);

  // Throwing onDispose mid-build rolls back all geometries of h4 without harming live h2.
  const origOnDispose = dupScope.onDispose.bind(dupScope);
  dupScope.onDispose = () => {
    throw new Error('simulated_on_dispose_failure');
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_on_dispose_failure/);
  } finally {
    dupScope.onDispose = origOnDispose;
  }
  assert.equal(dupScope._entries.size, 2);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(h2Geoms.every((g) => g.disposed === false), true);

  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(h2Geoms.every((g) => g.disposed === true), true);
  assert.equal(dupScope._entries.size, 0);
  assert.equal(dupScope._disposeCallbacks.size, 0);

  // Minimal retain-only scope receives object meta, releases cleanly, and rolls back on throw.
  const retained = new Map();
  let retainThrowOn = -1;
  const retainScope = {
    disposed: false,
    retain(resource, meta) {
      assert.equal(typeof meta, 'object');
      assert.equal(meta.kind, 'geometry');
      assert.equal(typeof meta.id, 'string');
      if (retained.size === retainThrowOn) {
        throw new Error('simulated_retain_only_failure');
      }
      retained.set(meta.id, resource);
      let released = false;
      return {
        get disposed() {
          return released;
        },
        release() {
          if (released) return;
          released = true;
          retained.delete(meta.id);
          if (typeof meta.disposeFn === 'function') meta.disposeFn();
        },
      };
    },
  };
  const hRet = sampleBase.buildVisual({ lodLevel: 0, scope: retainScope });
  const retGeoms = hRet.object3D.children.map((c) => c.geometry);
  assert.equal(retained.size, 2);
  hRet.dispose();
  assert.equal(hRet.disposed, true);
  assert.equal(retained.size, 0);
  assert.equal(retGeoms.every((g) => g.disposed === true), true);

  retainThrowOn = 1;
  assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: retainScope }), /simulated_retain_only_failure/);
  assert.equal(retained.size, 0);

  // Minimal onDispose-only scope cancels callback on manual dispose and frees owned geometries.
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
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(miniGeoms.every((g) => g.disposed === true), true);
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

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('a908_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  const deadGeoms = hDead.object3D.children.map((c) => c.geometry);
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(deadGeoms.every((g) => g.disposed === true), true);
});
