/**
 * @file tests/turn22-lazy-ac.test.js
 * Turn 22 WP-22AC (A9) regression suite for `pack_c6_mh_monster_forged_gear`
 * (cold-import meshing removal: 32 -> 0, offline descriptorMetrics.json contract,
 * single-entry lazy build isolation, equipment-swap release exemplar, dual-LOD
 * base-vs-final parity against pinned pre-migration `b6b23f0c` digests, offline
 * and runtime fail-closed rejection paths, and ResourceScope disposal hygiene).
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
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import { PackLoader } from '../src/content/packs/PackLoader.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { validateTextHygiene } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const PACK_REGRESSION_CONFIG = Object.freeze({
  packId: 'pack_c6_mh_monster_forged_gear',
  packRelDir: 'src/content/packs/weapons_tools/mh_monster_forged_gear',
  packRelFromPacks: 'weapons_tools/mh_monster_forged_gear',
  expectedEntryCount: 32,
  expectedWeaponCount: 24,
  expectedArmorCount: 8,
  expectedOverrideCount: 32,
  expectedIndexExports: Object.freeze([
    'MONSTER_ARMOR_ENTRIES',
    'MONSTER_WEAPON_ENTRIES',
    'PACK_BASE_CLASSES_USED',
    'PACK_DOMAIN',
    'PACK_ID',
    'PACK_POLITY_IDS',
    'PACK_VERSION',
    'TWENTY_FOUR_SOURCE_MONSTERS',
    'WEAPON_ARCHETYPES',
    'default',
    'entries',
    'pack',
  ]),
  expectedEngineExports: Object.freeze([
    'buildMonsterForgedGearVisual',
    'clearMonsterForgedGearSculptCache',
    'measureMonsterForgedGearSculpt',
  ]),
  sampleIds: Object.freeze([
    'c6_mhg_wep_frosthorn_greatsword',
    'c6_mhg_wep_cragback_warhammer',
    'c6_mhg_shd_mire_crab_greatshield',
    'c6_mhg_wep_lantern_shark_staff',
    'c6_mhg_arm_redscale_cuirass',
    'c6_mhg_arm_magmacore_heavy_plate',
  ]),
});

// Pinned pre-migration baseline (`b6b23f0c`, import=32, 32/32 overrides) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  'bbed62194ce9cf9202c83665941ee2f7c0a70b4968f4b0d17731ac5920a6cdfe';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  '3d4005800781df93618f91479b4aff02c85bc5f7d1281660b4eb2a86404cf099';
const BASELINE_BASE_LOD0_SHA =
  '3ab5df9d455b7b8909eff58b19dd4d63b98f839241726e5bf078a1a8eb39651a';
const BASELINE_BASE_LOD1_SHA =
  '1eccbeaf8c33ae4bdae592ffd24c70f30279abfe214da083f37e006c6966c058';
const BASELINE_FINAL_LOD0_SHA =
  '86288f9945c5cdd3338ae53b7ca8f271e0075d147c91eb2cd2107a7420822ded';
const BASELINE_FINAL_LOD1_SHA =
  '99a2d2241a229f6707f8d4f216c02408e9e4145c94835bdbeb23f5d74e53b281';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const ENGINE_PATH = path.join(PACK_DIR, 'monsterVoxelMesher.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const MANIFEST_PATH = path.join(REPO_ROOT, 'src/content/packs/manifest.json');
const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');

const FORBIDDEN_SMOOTH_WORD_RE =
  /\b(?:sphere|cylinder|cone|torus|torusknot|capsule|lathe|tube|ring|circle)\b/i;

function sha256Json(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function readDiskMetrics() {
  return JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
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

function withGridCounters(fn) {
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
  let meshCalls = 0;
  let setCalls = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function countedMesh(...args) {
    meshCalls += 1;
    return meshDesc.value.apply(this, args);
  };
  VoxelCraftGrid.prototype.set = function countedSet(...args) {
    setCalls += 1;
    return setDesc.value.apply(this, args);
  };
  try {
    const value = fn(() => ({ meshCalls, setCalls }));
    return { value, meshCalls, setCalls };
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
    Object.defineProperty(VoxelCraftGrid.prototype, 'set', setDesc);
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

test('WP-22AC cold-import probe reports 0 mesh calls across import/register/load with valid descriptorMetrics.json', () => {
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

test('WP-22AC fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set across import, metadata read, register, and load', () => {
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

    const scope = new ResourceScope('cold_load_ac');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const extraInstances = mod.pack.entries.map((e) => e.createInstance());
    const distinctInstanceIds = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const afterCreateInstance = { meshCalls, setCalls, distinctInstanceIds };

    scope.dispose();
    const afterDispose = { meshCalls, setCalls, disposed: loaded.disposed };

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    process.stdout.write(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      engineExports: Object.keys(eng).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      entriesEqualsPackEntries: mod.entries === mod.pack.entries,
      counts: {
        total: mod.pack.entries.length,
        weapons: mod.MONSTER_WEAPON_ENTRIES.length,
        armors: mod.MONSTER_ARMOR_ENTRIES.length,
        archetypes: mod.WEAPON_ARCHETYPES.length,
        sourceMonsters: mod.TWENTY_FOUR_SOURCE_MONSTERS.length,
        masterTier: mod.pack.entries.filter((e) => e.craftTier === 'v3_mastercraft').length,
      },
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        interactionSockets: countField(mod.pack.entries, 'interactionSockets'),
        equipmentMeta: countField(mod.pack.entries, 'equipmentMeta'),
        budget: countField(mod.pack.entries, 'budget'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        monsterForgeMeta: countField(mod.pack.entries, 'monsterForgeMeta'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
        attachmentProfile: countField(mod.pack.entries, 'attachmentProfile'),
        gripSockets: countField(mod.pack.entries, 'gripSockets'),
        garmentMeta: countField(mod.pack.entries, 'garmentMeta'),
        hybridRenderHints: countField(mod.pack.entries, 'hybridRenderHints'),
        displayStand: countField(mod.pack.entries, 'displayStand'),
      },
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
  assert.equal(out.entriesEqualsPackEntries, true);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 32 });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 32 });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 32 });
  assert.deepEqual(out.afterDispose, { meshCalls: 0, setCalls: 0, disposed: true });
  assert.deepEqual(out.counts, {
    total: 32,
    weapons: 24,
    armors: 8,
    archetypes: 8,
    sourceMonsters: 24,
    masterTier: 32,
  });
  assert.deepEqual(out.fieldCounts, {
    bounds: 32,
    colliders: 32,
    interactionSockets: 32,
    equipmentMeta: 32,
    budget: 32,
    iconRecipe: 32,
    monsterForgeMeta: 32,
    budgetVariant: 32,
    attachmentProfile: 24,
    gripSockets: 24,
    garmentMeta: 8,
    hybridRenderHints: 8,
    displayStand: 1,
  });
});

test('WP-22AC descriptorMetrics.json schema, hygiene, JS audit, and full 32-entry dual-LOD parity match pinned b6b23f0c baseline', async () => {
  const rawText = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(rawText.includes(' \u00b7 '), false);
  assert.equal(rawText.includes('\u00b7'), false);
  assert.equal(FORBIDDEN_SMOOTH_WORD_RE.test(rawText), false);
  const hygiene = validateTextHygiene(rawText, 'descriptorMetrics.json');
  assert.equal(hygiene.ok, true, `Unexpected text hygiene errors: ${JSON.stringify(hygiene.errors)}`);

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

  for (const fileName of ['index.js', 'monsterVoxelMesher.js']) {
    const relFromPacks = `${PACK_REGRESSION_CONFIG.packRelFromPacks}/${fileName}`;
    const repoRelPath = `${PACK_REGRESSION_CONFIG.packRelDir}/${fileName}`;
    const src = fs.readFileSync(path.join(REPO_ROOT, repoRelPath), 'utf8');
    const errs = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
    assert.deepEqual(errs, [], `Unexpected auditPackJsSource errors in ${repoRelPath}: ${JSON.stringify(errs)}`);
    const parsed = parseModuleImports(src, repoRelPath, REPO_ROOT);
    const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
    assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}`);
    assert.equal(src.includes(' \u00b7 '), false);
    assert.equal(src.includes('\u00b7'), false);
  }

  const { pack, MONSTER_WEAPON_ENTRIES, MONSTER_ARMOR_ENTRIES } = await import(
    pathToFileURL(INDEX_PATH).href
  );
  assert.equal(MONSTER_WEAPON_ENTRIES.length, 24);
  assert.equal(MONSTER_ARMOR_ENTRIES.length, 8);
  assert.equal(pack.entries.length, 32);

  for (const finalEntry of pack.entries) {
    const baseEntry = finalEntry.budgetVariant;
    assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
    assert.equal(finalEntry.craftTier, 'v3_mastercraft');
    assert.equal(baseEntry.bounds.min.y, 0);
    const row = rowById.get(finalEntry.id);
    assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
    assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
    assert.equal(Object.isFrozen(baseEntry.bounds), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
    assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
    assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
    assert.equal(baseEntry.budget.declaredDrawCalls, 2);
    assert.equal(row.metrics.declaredDrawCalls, 2);
    assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
  }

  const measured = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    requireMetrics: true,
    measure: true,
    timeoutMs: 60000,
  });
  assert.equal(measured.ok, true, `Measured probe failed: ${JSON.stringify(measured.violations)}`);
  assert.deepEqual(measured.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.equal(measured.descriptorMetrics.status, 'valid');
  assert.equal(measured.measureSummary.measuredEntries, 32);
  assert.equal(measured.measureSummary.baseMeasuredEntries, 32);
  assert.equal(measured.measureSummary.finalMeasuredEntries, 32);
  assert.equal(measured.measureSummary.failedEntries, 0);
  assert.equal(measured.measureSummary.totalMeshCalls, 128);
  assert.deepEqual(doc, measured.suggestedDescriptorMetrics);

  const byId = new Map(measured.entries.map((e) => [e.id, e]));
  const sortedIds = [...byId.keys()].sort(compareStrings);
  assert.equal(sha256Json(sortedIds), BASELINE_ENTRY_IDS_SHA);
  assert.equal(
    sha256Json(sortedIds.map((id) => [id, byId.get(id).descriptorDigest])),
    BASELINE_DESCRIPTOR_DIGESTS_SHA
  );
  assert.equal(
    sha256Json(sortedIds.map((id) => [id, byId.get(id).measurement.base.lods['0'].buildHash])),
    BASELINE_BASE_LOD0_SHA
  );
  assert.equal(
    sha256Json(sortedIds.map((id) => [id, byId.get(id).measurement.base.lods['1'].buildHash])),
    BASELINE_BASE_LOD1_SHA
  );
  assert.equal(
    sha256Json(sortedIds.map((id) => [id, byId.get(id).measurement.final.lods['0'].buildHash])),
    BASELINE_FINAL_LOD0_SHA
  );
  assert.equal(
    sha256Json(sortedIds.map((id) => [id, byId.get(id).measurement.final.lods['1'].buildHash])),
    BASELINE_FINAL_LOD1_SHA
  );
});

test('WP-22AC single-entry lazy build isolation, equip-swap release, cache reuse, and pack.dispose eviction', async () => {
  const script = `
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { ResourceScope } from ${JSON.stringify(pathToFileURL(SCOPE_PATH).href)};
    import { MONSTER_FORGED_WEAPON_SPECS } from ${JSON.stringify(pathToFileURL(path.join(PACK_DIR, 'weaponSpecs.js')).href)};
    import { MONSTER_WEAPON_MATERIAL_KEYS } from ${JSON.stringify(pathToFileURL(path.join(PACK_DIR, 'monsterForgeHelpers.js')).href)};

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

    const { pack } = await import(${JSON.stringify(pathToFileURL(INDEX_PATH).href)});
    const { measureMonsterForgedGearSculpt } = await import(${JSON.stringify(pathToFileURL(ENGINE_PATH).href)});
    const afterCatalog = { meshCalls, setCalls };

    const weaponA = pack.entries.find((e) => e.id === 'c6_mhg_wep_cragback_warhammer');
    const armorB = pack.entries.find((e) => e.id === 'c6_mhg_arm_redscale_cuirass');
    const weaponASpec = MONSTER_FORGED_WEAPON_SPECS.find((s) => s.id === 'c6_mhg_wep_cragback_warhammer');
    const equipScope = new ResourceScope('equip_swap');

    const m0 = meshCalls;
    const s0 = setCalls;
    const handleA0 = weaponA.budgetVariant.buildVisual({ lodLevel: 0, scope: equipScope });
    const buildA0 = { meshCalls: meshCalls - m0, setCalls: setCalls - s0, tracked: equipScope._entries.size };

    const m1 = meshCalls;
    const s1 = setCalls;
    const handleA1 = weaponA.budgetVariant.buildVisual({ lodLevel: 1, scope: equipScope });
    const buildA1 = { meshCalls: meshCalls - m1, setCalls: setCalls - s1, tracked: equipScope._entries.size };

    const m2 = meshCalls;
    const s2 = setCalls;
    const rec1 = measureMonsterForgedGearSculpt(weaponASpec, MONSTER_WEAPON_MATERIAL_KEYS);
    const measure1 = { meshCalls: meshCalls - m2, setCalls: setCalls - s2, verts: rec1.vertexCount, prims: rec1.primitiveCount };

    const m3 = meshCalls;
    const s3 = setCalls;
    const rec2 = measureMonsterForgedGearSculpt(weaponASpec, MONSTER_WEAPON_MATERIAL_KEYS);
    const measure2 = { meshCalls: meshCalls - m3, setCalls: setCalls - s3, sameRef: rec1 === rec2 };

    // Swap out weapon A (release both LOD visuals) and equip armor B.
    handleA0.dispose();
    handleA1.dispose();
    const afterUnequip = {
      a0Disposed: handleA0.disposed,
      a1Disposed: handleA1.disposed,
      tracked: equipScope._entries.size,
    };

    const m4 = meshCalls;
    const s4 = setCalls;
    const handleB = armorB.budgetVariant.buildVisual({ lodLevel: 0, scope: equipScope });
    const buildB = { meshCalls: meshCalls - m4, setCalls: setCalls - s4, tracked: equipScope._entries.size };

    // pack.dispose clears cached sculpt grids without harming live armor B handle.
    pack.dispose();
    const liveBAfterPackDispose = {
      disposed: handleB.disposed,
      buffers: handleB.object3D.buffers.length,
      children: handleB.object3D.children.length,
    };

    const m5 = meshCalls;
    const s5 = setCalls;
    const handleARebuilt = weaponA.budgetVariant.buildVisual({ lodLevel: 0, scope: equipScope });
    const rebuildA = { meshCalls: meshCalls - m5, setCalls: setCalls - s5 };

    handleARebuilt.dispose();
    const report = equipScope.dispose();
    process.stdout.write(JSON.stringify({
      afterCatalog,
      buildA0,
      buildA1,
      measure1,
      measure2,
      afterUnequip,
      buildB,
      liveBAfterPackDispose,
      rebuildA,
      bDisposed: handleB.disposed,
      disposeErrors: report.errors.length,
      finalTracked: equipScope._entries.size,
    }));
  `;

  const out = JSON.parse(runIsolatedNode(script));
  const rowA = readDiskMetrics().rows.find((r) => r.id === 'c6_mhg_wep_cragback_warhammer');
  assert.deepEqual(out.afterCatalog, { meshCalls: 0, setCalls: 0 });
  assert.equal(out.buildA0.meshCalls, 1);
  assert.ok(out.buildA0.setCalls > 0);
  assert.equal(out.buildA0.tracked, 1);
  assert.deepEqual(out.buildA1, { meshCalls: 1, setCalls: 0, tracked: 2 });
  assert.deepEqual(out.measure1, {
    meshCalls: 1,
    setCalls: 0,
    verts: rowA.metrics.declaredVertices,
    prims: rowA.metrics.declaredPrimitives,
  });
  assert.deepEqual(out.measure2, { meshCalls: 0, setCalls: 0, sameRef: true });
  assert.deepEqual(out.afterUnequip, { a0Disposed: true, a1Disposed: true, tracked: 0 });
  assert.equal(out.buildB.meshCalls, 1);
  assert.ok(out.buildB.setCalls > 0);
  assert.equal(out.buildB.tracked, 1);
  assert.equal(out.liveBAfterPackDispose.disposed, false);
  assert.ok(out.liveBAfterPackDispose.buffers > 0);
  assert.ok(out.liveBAfterPackDispose.children > 0);
  assert.equal(out.rebuildA.meshCalls, 1);
  assert.ok(out.rebuildA.setCalls > 0, 'pack.dispose must evict cached sculpt grid');
  assert.equal(out.bDisposed, true);
  assert.equal(out.disposeErrors, 0);
  assert.equal(out.finalTracked, 0);

  // Verify all 6 representative entries (frosthorn golden exemplar, Part 1, Part 2 weapons & armors).
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  for (const id of PACK_REGRESSION_CONFIG.sampleIds) {
    const finalEntry = entryById.get(id);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);
    assert.ok(finalEntry && baseEntry && row, `Missing sample ${id}`);

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`ac_base_${id}_${lodLevel}`);
      const { value: handle, meshCalls } = withGridCounters(() =>
        baseEntry.buildVisual({ lodLevel, scope })
      );
      assert.equal(meshCalls, 1, `Base ${id} LOD${lodLevel} must trigger exactly 1 mesh call`);
      assert.equal(handle.craftTier, 'v2_sculpted');
      const expectedLod = row.metrics[`lod${lodLevel}`];
      assert.equal(maxBoundsDiff(handle.bounds, expectedLod.bounds), 0);
      assert.equal(handle.stats.vertexCount, expectedLod.vertexCount);
      assert.equal(handle.stats.triangleCount, expectedLod.triangleCount);
      assert.equal(handle.stats.quadCount, expectedLod.quadCount);
      assert.equal(handle.stats.drawCalls, expectedLod.drawCalls);
      assert.equal(handle.stats.solidVoxels, expectedLod.solidVoxels);
      assert.equal(handle.stats.distinctColorCount, expectedLod.distinctColorCount);
      assert.equal(scope.dispose().errors.length, 0);
      assert.equal(handle.disposed, true);
    }

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`ac_final_${id}_${lodLevel}`);
      const { value: handle, meshCalls } = withGridCounters(() =>
        finalEntry.buildVisual({ lodLevel, scope })
      );
      assert.ok(meshCalls >= 1, `Final ${id} LOD${lodLevel} must build real mesh geometry`);
      assert.equal(handle.craftTier, 'v3_mastercraft');
      assert.ok(handle.object3D && handle.object3D.children.length > 0);
      assert.equal(scope.dispose().errors.length, 0);
      assert.equal(handle.disposed, true);
    }

    const cbScope = new ResourceScope(`ac_cb_${id}`);
    const { value: cbHandle, meshCalls: cbCalls } = withGridCounters(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: cbScope })
    );
    assert.equal(cbCalls, 1);
    assert.equal(cbHandle.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    assert.equal(cbScope.dispose().errors.length, 0);
    assert.equal(cbHandle.disposed, true);
  }
});

test('WP-22AC offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22ac-metrics-'));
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
      id: 'c6_mhg_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c6_mhg_zzz_nonexistent'), true);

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

    const boundsDriftDoc = cloneJson(baseDoc);
    boundsDriftDoc.rows[0].metrics.bounds.max.y += 0.05;
    const boundsDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('bounds_drift', boundsDriftDoc),
    });
    assert.equal(boundsDriftRes.ok, false);
    assert.equal(boundsDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const vertDriftDoc = cloneJson(baseDoc);
    vertDriftDoc.rows[0].metrics.declaredVertices += 4;
    const vertDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('vert_drift', vertDriftDoc),
    });
    assert.equal(vertDriftRes.ok, false);
    assert.equal(vertDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const lodDriftDoc = cloneJson(baseDoc);
    const targetId = 'c6_mhg_arm_redscale_cuirass';
    const targetRow = lodDriftDoc.rows.find((r) => r.id === targetId);
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: [targetId],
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

test('WP-22AC runtime index.js and mesher fail closed with 0 mesh calls on corrupt metrics or invalid specs', async () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c6_mhg_zzz_extra',
    inputDigest: '1'.repeat(64),
    metrics: cloneJson(baseDoc.rows[0].metrics),
  });
  cases.extra_row = { source: JSON.stringify(extra), expect: /Unexpected descriptorMetrics\.json row/ };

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

  const badMetricsKey = cloneJson(baseDoc);
  badMetricsKey.rows[0].metrics.extraMetric = 1;
  cases.unexpected_metrics_key = { source: JSON.stringify(badMetricsKey), expect: /Unexpected key/ };

  const badDigest = cloneJson(baseDoc);
  badDigest.rows[0].inputDigest = 'not-a-sha256';
  cases.bad_digest = { source: JSON.stringify(badDigest), expect: /Invalid inputDigest/ };

  const inverted = cloneJson(baseDoc);
  inverted.rows[0].metrics.bounds.min.y = inverted.rows[0].metrics.bounds.max.y + 1;
  cases.inverted_bounds = { source: JSON.stringify(inverted), expect: /Inverted bounds/ };

  const missingCoord = cloneJson(baseDoc);
  delete missingCoord.rows[0].metrics.bounds.max.z;
  cases.missing_coord = { source: JSON.stringify(missingCoord), expect: /Missing required field/ };

  const badDrawCalls = cloneJson(baseDoc);
  badDrawCalls.rows[0].metrics.declaredDrawCalls = 1;
  cases.bad_draw_calls = { source: JSON.stringify(badDrawCalls), expect: /declaredDrawCalls mismatch/ };

  const badVoxelSize = cloneJson(baseDoc);
  badVoxelSize.rows[0].metrics.voxelSizeMeters = 0;
  cases.bad_voxel_size = { source: JSON.stringify(badVoxelSize), expect: /Invalid voxelSizeMeters/ };

  const mismatchVoxelSize = cloneJson(baseDoc);
  mismatchVoxelSize.rows[0].metrics.voxelSizeMeters += 0.005;
  cases.mismatch_voxel_size = { source: JSON.stringify(mismatchVoxelSize), expect: /voxelSizeMeters mismatch/ };

  const negVerts = cloneJson(baseDoc);
  negVerts.rows[0].metrics.declaredVertices = -1;
  cases.negative_vertices = { source: JSON.stringify(negVerts), expect: /non-negative safe integer/ };

  const badLodBounds = cloneJson(baseDoc);
  badLodBounds.rows[0].metrics.lod0.bounds.min.x = badLodBounds.rows[0].metrics.lod0.bounds.max.x + 2;
  cases.bad_lod_bounds = { source: JSON.stringify(badLodBounds), expect: /Inverted bounds/ };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c6_mh_monster_forged_gear","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22ac-runtime-'));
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
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?wp22ac_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('wp22ac_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?wp22ac_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?wp22ac_case=')) {
          const tag = new URL(url).searchParams.get('wp22ac_case');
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
          await import(baseUrl + '?wp22ac_case=' + encodeURIComponent(name));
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
      process.stdout.write(JSON.stringify(results));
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

  // Direct mesher input validation (0 mesh / 0 grid.set calls).
  const { buildMonsterForgedGearVisual, measureMonsterForgedGearSculpt } = await import(
    pathToFileURL(ENGINE_PATH).href
  );
  const { meshCalls, setCalls } = withGridCounters(() => {
    assert.throws(() => measureMonsterForgedGearSculpt(null), /requires a gear spec object/);
    assert.throws(
      () => measureMonsterForgedGearSculpt({ id: 'x', sculptKind: 'mhg_unknown_kind', palette: {} }),
      /unknown monster gear sculptKind/
    );
    assert.throws(
      () => measureMonsterForgedGearSculpt({ id: 'x', sculptKind: 'mhg_warhammer_cragback' }),
      /requires a palette object/
    );
    assert.throws(
      () =>
        measureMonsterForgedGearSculpt({
          id: 'x',
          sculptKind: 'mhg_warhammer_cragback',
          palette: {},
          voxelSizeMeters: -0.01,
        }),
      /invalid voxelSizeMeters/
    );
    assert.throws(
      () =>
        measureMonsterForgedGearSculpt(
          { id: 'x', sculptKind: 'mhg_warhammer_cragback', palette: {}, voxelSizeMeters: 0.018 },
          []
        ),
      /sharedMaterialKeys must be a non-empty array/
    );
    assert.throws(
      () => buildMonsterForgedGearVisual({ sculptKind: 'mhg_warhammer_cragback', palette: {} }),
      /requires a spec with a non-empty id/
    );
  });
  assert.equal(meshCalls, 0);
  assert.equal(setCalls, 0);
});

test('WP-22AC failure isolation (no half-cache), ResourceScope lifecycle, and PackLoader unload', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const {
    clearMonsterForgedGearSculptCache,
    measureMonsterForgedGearSculpt,
  } = await import(pathToFileURL(ENGINE_PATH).href);
  const { MONSTER_FORGED_ARMOR_SPECS } = await import(
    pathToFileURL(path.join(PACK_DIR, 'armorSpecs.js')).href
  );
  const { MONSTER_GARMENT_MATERIAL_KEYS } = await import(
    pathToFileURL(path.join(PACK_DIR, 'monsterForgeHelpers.js')).href
  );

  const helmId = 'c6_mhg_arm_frosthorn_helm';
  const helmFinal = pack.entries.find((e) => e.id === helmId);
  const helmSpec = MONSTER_FORGED_ARMOR_SPECS.find((s) => s.id === helmId);
  const helmRow = readDiskMetrics().rows.find((r) => r.id === helmId);
  assert.ok(helmFinal && helmSpec && helmRow);

  // One-shot mesh failure during buildVisual must not cache a half-built sculpt record.
  clearMonsterForgedGearSculptCache();
  {
    const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
    const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
    let failOnce = true;
    let setCalls = 0;
    VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
      if (failOnce) {
        failOnce = false;
        throw new Error('simulated_build_mesh_failure');
      }
      return meshDesc.value.apply(this, args);
    };
    VoxelCraftGrid.prototype.set = function countedSet(...args) {
      setCalls += 1;
      return setDesc.value.apply(this, args);
    };
    try {
      assert.throws(() => helmFinal.budgetVariant.buildVisual({ lodLevel: 0 }), /simulated_build_mesh_failure/);
      const setsBeforeRetry = setCalls;
      assert.ok(setsBeforeRetry > 0);
      const recovered = helmFinal.budgetVariant.buildVisual({ lodLevel: 0 });
      assert.ok(setCalls > setsBeforeRetry, 'Retry must re-sculpt because failed call must not leave half-cache');
      assert.equal(maxBoundsDiff(recovered.bounds, helmRow.metrics.bounds), 0);
      recovered.dispose();
    } finally {
      Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
      Object.defineProperty(VoxelCraftGrid.prototype, 'set', setDesc);
    }
  }

  // One-shot mesh failure during measureMonsterForgedGearSculpt must not cache a half-built record.
  clearMonsterForgedGearSculptCache();
  {
    const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
    const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
    let failOnce = true;
    let setCalls = 0;
    VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
      if (failOnce) {
        failOnce = false;
        throw new Error('simulated_measure_failure');
      }
      return meshDesc.value.apply(this, args);
    };
    VoxelCraftGrid.prototype.set = function countedSet(...args) {
      setCalls += 1;
      return setDesc.value.apply(this, args);
    };
    try {
      assert.throws(
        () => measureMonsterForgedGearSculpt(helmSpec, MONSTER_GARMENT_MATERIAL_KEYS),
        /simulated_measure_failure/
      );
      const setsBeforeRetry = setCalls;
      const recovered = measureMonsterForgedGearSculpt(helmSpec, MONSTER_GARMENT_MATERIAL_KEYS);
      assert.ok(setCalls > setsBeforeRetry, 'Measure retry must re-sculpt after failure');
      assert.equal(maxBoundsDiff(recovered.bounds, helmRow.metrics.bounds), 0);
      assert.equal(Object.isFrozen(recovered), true);
    } finally {
      Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
      Object.defineProperty(VoxelCraftGrid.prototype, 'set', setDesc);
    }
  }

  // Duplicate base visuals in the same ResourceScope must remain independently tracked.
  {
    const scope = new ResourceScope('wp22ac_dup');
    const h1 = helmFinal.budgetVariant.buildVisual({ lodLevel: 0, scope });
    const h2 = helmFinal.budgetVariant.buildVisual({ lodLevel: 0, scope });
    assert.notEqual(h1, h2);
    assert.equal(scope._entries.size, 2);
    h1.dispose();
    assert.equal(h1.disposed, true);
    assert.equal(h2.disposed, false);
    assert.equal(scope._entries.size, 1);
    h1.dispose();
    const report = scope.dispose();
    assert.equal(report.errors.length, 0);
    assert.equal(h2.disposed, true);
    assert.equal(scope._entries.size, 0);
  }

  // Minimal onDispose-only scope cancels callback on manual dispose.
  {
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
    const hMini = helmFinal.budgetVariant.buildVisual({ lodLevel: 0, scope: miniScope });
    assert.equal(callbacks.size, 1);
    hMini.dispose();
    assert.equal(hMini.disposed, true);
    assert.equal(cancels, 1);
    assert.equal(callbacks.size, 0);
  }

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  {
    const deadScope = new ResourceScope('wp22ac_dead');
    deadScope.dispose();
    const hDead = helmFinal.budgetVariant.buildVisual({ lodLevel: 0, scope: deadScope });
    assert.equal(hDead.disposed, false);
    hDead.dispose();
    assert.equal(hDead.disposed, true);
  }

  // Throwing trackDisposable disposes newly built handle and leaves no fresh cache entry.
  clearMonsterForgedGearSculptCache();
  {
    const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
    const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
    let capturedBuffers = null;
    let capturedChildren = null;
    let setCalls = 0;
    VoxelCraftGrid.prototype.meshWithBakedAO = function captureMesh(...args) {
      const meshed = meshDesc.value.apply(this, args);
      capturedBuffers = meshed.buffers;
      capturedChildren = meshed.children;
      assert.ok(capturedBuffers.length > 0 && capturedChildren.length > 0);
      return meshed;
    };
    VoxelCraftGrid.prototype.set = function countedSet(...args) {
      setCalls += 1;
      return setDesc.value.apply(this, args);
    };
    const throwingScope = {
      disposed: false,
      trackDisposable() {
        throw new Error('simulated_scope_track_error');
      },
    };
    try {
      assert.throws(
        () => helmFinal.budgetVariant.buildVisual({ lodLevel: 0, scope: throwingScope }),
        /simulated_scope_track_error/
      );
      assert.equal(capturedBuffers.length, 0);
      assert.equal(capturedChildren.length, 0);
      const setsBeforeRetry = setCalls;
      const okHandle = helmFinal.budgetVariant.buildVisual({ lodLevel: 0 });
      assert.ok(setCalls > setsBeforeRetry, 'Scope throw on cold cache must not leave cached grid');
      okHandle.dispose();
    } finally {
      Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
      Object.defineProperty(VoxelCraftGrid.prototype, 'set', setDesc);
    }
  }

  // pack.load manual dispose unregisters callback; pack.dispose releases active load records.
  {
    const loadScope = new ResourceScope('wp22ac_load_manual');
    const loaded = await pack.load(loadScope);
    assert.equal(loaded.disposed, false);
    assert.equal(loadScope._disposeCallbacks.size, 1);
    loaded.dispose();
    assert.equal(loaded.disposed, true);
    assert.equal(loadScope._disposeCallbacks.size, 0);
    loaded.dispose();
    assert.equal(loadScope.dispose().errors.length, 0);

    const activeScope = new ResourceScope('wp22ac_load_pack_dispose');
    const activeLoaded = await pack.load(activeScope);
    assert.equal(activeLoaded.disposed, false);
    pack.dispose();
    assert.equal(activeLoaded.disposed, true);
    assert.equal(activeScope._disposeCallbacks.size, 0);
    assert.equal(activeScope.dispose().errors.length, 0);

    const badLoadScope = {
      disposed: false,
      onDispose() {
        throw new Error('simulated_load_scope_error');
      },
    };
    await assert.rejects(() => pack.load(badLoadScope), /simulated_load_scope_error/);
  }

  // PackLoader loadPack -> unloadPack lifecycle with 0 mesh calls and clean disposal.
  {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    const registry = new PackRegistry({
      manifest,
      baseUrl: pathToFileURL(MANIFEST_PATH).href,
    });
    const rootScope = new ResourceScope('wp22ac_loader_root');
    const loader = new PackLoader({ registry, scope: rootScope });
    const loadedRec = await loader.loadPack(PACK_REGRESSION_CONFIG.packId);
    assert.equal(loadedRec.loaded.instances.length, 32);
    assert.equal(loadedRec.loaded.disposed, false);
    assert.equal(loader.unloadPack(PACK_REGRESSION_CONFIG.packId), true);
    assert.equal(loadedRec.loaded.disposed, true);
    loader.dispose();
    assert.equal(rootScope.dispose().errors.length, 0);
  }
});
