/**
 * @file tests/turn22-lazy-ad.test.js
 * Turn 22 WP-22AD regression suite for `pack_c9_hub_social_exhibits_and_life`
 * (A9 cold-import meshing removal: 32 -> 0, offline descriptorMetrics.json contract,
 * borrowed exhibit socket/bounds query isolation, single-entry lazy build isolation,
 * color/relief metrics and dual-LOD base-vs-final parity, offline and runtime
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
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const PACK_REGRESSION_CONFIG = Object.freeze({
  packId: 'pack_c9_hub_social_exhibits_and_life',
  packRelDir: 'src/content/packs/furnishings/hub_social_exhibits_and_life',
  packRelFromPacks: 'furnishings/hub_social_exhibits_and_life',
  expectedEntryCount: 32,
  expectedOverrideCount: 32,
  expectedIndexExports: Object.freeze([
    'HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES',
    'HUB_SOCIAL_EXHIBIT_SPECS',
    'NINE_CANONICAL_POLITY_IDS',
    'PART1_HUB_EXHIBIT_IDS',
    'PART2_HUB_EXHIBIT_IDS',
    'SHARED_HUB_EXHIBIT_MATERIAL_KEYS',
    'default',
    'inspectExhibitColorAndReliefMetrics',
    'pack',
    'upgradeHubExhibitsPart1Entry',
    'upgradeHubExhibitsPart2Entry',
  ]),
  expectedBuilderExports: Object.freeze([
    'ExhibitCraftCanvas',
    'PART_MATTE',
    'PART_METALLIC_GLASS',
    'buildHubExhibitSnapshot',
    'buildHubExhibitVisual',
    'computeExhibitLayout',
    'inspectExhibitColorAndReliefMetrics',
    'stampHubExhibitGrid',
    'verifyZeroFloatingVoxels6N',
  ]),
  nonPhase2Ids: Object.freeze([
    'c9_exh_brass_harbor_spyglass',
    'c9_exh_carved_compass_fountain',
    'c9_exh_carved_twinblade_rack',
    'c9_exh_deepwell_record_stele',
    'c9_exh_dockside_jib_hoist',
    'c9_exh_draped_cloak_mannequin',
    'c9_exh_quay_bronze_bollard',
    'c9_exh_rare_companion_paddock',
    'c9_exh_stepped_bloom_planter',
    'c9_exh_stone_dove_water_basin',
    'c9_exh_velvet_relic_pedestal',
    'c9_exh_vine_trellis_photo_arch',
  ]),
  sampleIds: Object.freeze([
    'c9_exh_charcoal_chestnut_cart',
    'c9_exh_parasol_cafe_table_set',
    'c9_exh_provenance_weapon_vitrine',
    'c9_exh_bard_tip_coffer_stand',
    'c9_exh_wrought_seaview_bench',
    'c9_exh_carved_twinblade_rack',
    'c9_exh_dockside_jib_hoist',
    'c9_exh_carved_compass_fountain',
    'c9_exh_stone_dove_water_basin',
    'c9_exh_rare_companion_paddock',
    'c9_exh_quay_bronze_bollard',
  ]),
});

// Pinned pre-migration baseline (`b6b23f0c`, import=32) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  'e7b0327c4eb7060f36523540fafa505bdf906df5c47db796631387094c2a7891';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  '42404bf824c2d7bba69a786b6bf6ce776b599a59a9adbb5137bf6cd48a835e10';
const BASELINE_BASE_LOD0_SHA =
  '5dd169e13f61c59678ee99f4e5806d7fe1a89a544482bbd89fbe44e006bf8727';
const BASELINE_BASE_LOD1_SHA =
  'f06885d5286e1f53aa37dd1f97191f99be53cb5728f7d4fa8b28d750d4efc3d0';
const BASELINE_FINAL_LOD0_SHA =
  '5d555ba267066a8b9cc4b3689cf80be45c3e95124ccc2838f5553d7a668d5db2';
const BASELINE_FINAL_LOD1_SHA =
  'abc695422e3da02801cb1b397acb4db12de30618d2371bdec96dbdfd9b28a1c9';
const BASELINE_RELIEF_SHA =
  '7855a8789728ec8741083b588fc0395c2bda0800f4db4ca97131cc414b25259f';

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const BUILDER_PATH = path.join(PACK_DIR, 'hubExhibitsVoxelBuilder.js');
const SPECS_PATH = path.join(PACK_DIR, 'hubExhibitsSpecs.js');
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

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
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

test('WP-22AD cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity', () => {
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

test('WP-22AD fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, exhibit placement queries, register, and load', () => {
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

    const indexUrl = ${JSON.stringify(pathToFileURL(INDEX_PATH).href)};
    const mod = await import(indexUrl);
    const builder = await import(${JSON.stringify(pathToFileURL(BUILDER_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    // Reference exemplar: querying item placement / sockets on a borrowed exhibit triggers 0 mesh builds.
    const borrowed = mod.pack.entries.find((e) => e.id === 'c9_exh_provenance_weapon_vitrine');
    const borrowedQuery = {
      id: borrowed.id,
      socketCount: borrowed.interactionSockets.length,
      primaryContactZ: borrowed.interactionSockets[0].contactLocal.position.z,
      boundsMaxY: borrowed.bounds.max.y,
      baseBoundsMaxY: borrowed.budgetVariant.bounds.max.y,
      hasFurnishingMeta: Boolean(borrowed.furnishingMeta),
    };
    const afterBorrowedQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES) {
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
            packId: 'pack_c9_hub_social_exhibits_and_life',
            domain: 'furnishings',
            modulePath: './furnishings/hub_social_exhibits_and_life/index.js',
            enabled: true,
            loader: async () => mod,
          },
        ],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack('pack_c9_hub_social_exhibits_and_life');
    const unloaded = loader.unloadPack('pack_c9_hub_social_exhibits_and_life');
    rootScope.dispose();
    const afterPackLoader = {
      meshCalls,
      setCalls,
      loadedEntries: rec.entries.length,
      unloaded,
      isLoaded: loader.isLoaded('pack_c9_hub_social_exhibits_and_life'),
    };

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    const nonPhase2 = mod.pack.entries
      .filter((e, i) => e === mod.HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES[i])
      .map((e) => e.id)
      .sort();

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      builderExports: Object.keys(builder).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      borrowedQuery,
      partCounts: {
        total: mod.pack.entries.length,
        part1: mod.PART1_HUB_EXHIBIT_IDS.length,
        part2: mod.PART2_HUB_EXHIBIT_IDS.length,
      },
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        interactionSockets: countField(mod.pack.entries, 'interactionSockets'),
        furnishingMeta: countField(mod.pack.entries, 'furnishingMeta'),
        discoveryMeta: countField(mod.pack.entries, 'discoveryMeta'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        budget: countField(mod.pack.entries, 'budget'),
        atomicSpec: countField(mod.pack.entries, 'atomicSpec'),
        waterLayout: countField(mod.pack.entries, 'waterLayout'),
        kineticParts: countField(mod.pack.entries, 'kineticParts'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
      },
      nonPhase2,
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
  assert.deepEqual(out.builderExports, [...PACK_REGRESSION_CONFIG.expectedBuilderExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.equal(out.borrowedQuery.id, 'c9_exh_provenance_weapon_vitrine');
  assert.ok(out.borrowedQuery.socketCount >= 1);
  assert.ok(out.borrowedQuery.boundsMaxY > 0 && out.borrowedQuery.baseBoundsMaxY > 0);
  assert.equal(out.borrowedQuery.hasFurnishingMeta, true);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterBorrowedQuery, { meshCalls: 0, setCalls: 0 });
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
  assert.deepEqual(out.partCounts, { total: 32, part1: 16, part2: 16 });
  assert.deepEqual(out.fieldCounts, {
    bounds: 32,
    colliders: 32,
    interactionSockets: 32,
    furnishingMeta: 32,
    discoveryMeta: 32,
    iconRecipe: 32,
    budget: 32,
    atomicSpec: 24,
    waterLayout: 2,
    kineticParts: 18,
    budgetVariant: 32,
  });
  assert.deepEqual(out.nonPhase2, [...PACK_REGRESSION_CONFIG.nonPhase2Ids]);
});

test('WP-22AD descriptorMetrics.json schema, hygiene, pack JS audit, and 32-entry budgetVariant parity', async () => {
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

  for (const fileName of ['index.js', 'hubExhibitsVoxelBuilder.js']) {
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

  const { pack, HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES, HUB_SOCIAL_EXHIBIT_SPECS } = await import(
    pathToFileURL(INDEX_PATH).href
  );
  const specById = new Map(HUB_SOCIAL_EXHIBIT_SPECS.map((s) => [s.id, s]));
  assert.equal(pack.entries.length, 32);

  const { calls: inspectCalls } = withMeshCounter(() => {
    for (let i = 0; i < 32; i += 1) {
      const finalEntry = pack.entries[i];
      const modEntry = HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES[i];
      const baseEntry = finalEntry.budgetVariant;
      const spec = specById.get(finalEntry.id);
      assert.ok(spec, `Missing spec for ${finalEntry.id}`);
      assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
      assert.equal(modEntry.budgetVariant, baseEntry);

      const row = rowById.get(finalEntry.id);
      assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
      assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
      assert.equal(maxBoundsDiff(baseEntry.colliders[0].bounds, row.metrics.bounds), 0);
      assert.equal(baseEntry.bounds.min.y, 0);
      assert.equal(baseEntry.furnishingMeta.heightM, row.metrics.bounds.max.y);
      assert.equal(Object.isFrozen(baseEntry.bounds), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
      assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
      assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
      assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
      assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
      assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);

      // Verify base interaction sockets derive accurately from measured bounds.
      const primary = baseEntry.interactionSockets[0];
      assert.equal(primary.contactLocal.position.z, round4(row.metrics.bounds.max.z + 0.42));
      const expectsSecondary =
        spec.functionalSlotType === 'counter' || spec.functionalSlotType === 'dining_table';
      assert.equal(baseEntry.interactionSockets.length, expectsSecondary ? 2 : 1);
      if (expectsSecondary) {
        assert.equal(baseEntry.interactionSockets[1].contactLocal.position.z, round4(row.metrics.bounds.min.z - 0.42));
      }

      const inst = baseEntry.createInstance();
      assert.equal(inst.heightM, Math.round(Math.max(0.25, row.metrics.bounds.max.y) * 100) / 100);
    }
  });
  assert.equal(inspectCalls, 0);
});

test('WP-22AD single-entry lazy build isolation, relief metrics parity, snapshot build, and failure recovery', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack, inspectExhibitColorAndReliefMetrics } = await import(pathToFileURL(INDEX_PATH).href);
  const { buildHubExhibitSnapshot, buildHubExhibitVisual, computeExhibitLayout } = await import(
    pathToFileURL(BUILDER_PATH).href
  );
  const { HUB_SOCIAL_EXHIBIT_SPECS } = await import(pathToFileURL(SPECS_PATH).href);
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

      const relief = inspectExhibitColorAndReliefMetrics(handle.object3D);
      assert.deepEqual(relief, handle.object3D.userData.colorMetrics);
      assert.ok(relief.distinctColors >= 11);
      assert.ok(relief.xDepthPlanes > 0 && relief.yElevationPlanes > 0 && relief.zDepthPlanes > 0);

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

  // Verify full 32-entry color/relief metrics remain bit-identical to pre-migration baseline.
  const reliefById = {};
  for (const spec of HUB_SOCIAL_EXHIBIT_SPECS) {
    const h = buildHubExhibitVisual(spec, { lodLevel: 0 });
    const m = inspectExhibitColorAndReliefMetrics(h.object3D);
    reliefById[spec.id] = {
      distinctColors: m.distinctColors,
      vertexCount: m.vertexCount,
      xDepthPlanes: m.xDepthPlanes,
      yElevationPlanes: m.yElevationPlanes,
      zDepthPlanes: m.zDepthPlanes,
    };
    h.dispose();
    assert.equal(h.disposed, true);
  }
  assert.equal(sha256Json(reliefById), BASELINE_RELIEF_SHA);

  // Verify on-demand computeExhibitLayout does not retain a half-cache on failure, and snapshot matches stored row.
  const vitrineSpec = HUB_SOCIAL_EXHIBIT_SPECS.find((s) => s.id === 'c9_exh_provenance_weapon_vitrine');
  assert.ok(vitrineSpec);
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
    assert.throws(() => computeExhibitLayout(vitrineSpec), /simulated_mesh_failure/);
    const recovered = computeExhibitLayout(vitrineSpec);
    assert.equal(maxBoundsDiff(recovered.bounds, rowById.get(vitrineSpec.id).metrics.bounds), 0);
    assert.equal(recovered.heightM, rowById.get(vitrineSpec.id).metrics.bounds.max.y);
    assert.equal(Object.isFrozen(recovered), true);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }

  const snapshot = buildHubExhibitSnapshot(vitrineSpec);
  assert.equal(snapshot.furnishingId, vitrineSpec.id);
  assert.equal(snapshot.floatingVoxelCount, 0);
  assert.equal(maxBoundsDiff(snapshot.bounds, rowById.get(vitrineSpec.id).metrics.bounds), 0);
  assert.equal(snapshot.dimensionsM.heightM, rowById.get(vitrineSpec.id).metrics.bounds.max.y);
  assert.equal(snapshot.vertexCount, rowById.get(vitrineSpec.id).metrics.lod0.vertexCount);
});

test('WP-22AD offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22ad-metrics-'));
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
      id: 'c9_exh_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c9_exh_zzz_nonexistent'), true);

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
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c9_exh_rare_companion_paddock');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c9_exh_rare_companion_paddock'],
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

test('WP-22AD runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c9_exh_zzz_extra',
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
    source: '{"__proto__":{},"version":1,"packId":"pack_c9_hub_social_exhibits_and_life","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22ad-runtime-'));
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
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?wp22ad_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('wp22ad_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?wp22ad_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?wp22ad_case=')) {
          const tag = new URL(url).searchParams.get('wp22ad_case');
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
          await import(baseUrl + '?wp22ad_case=' + encodeURIComponent(name));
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

test('WP-22AD ResourceScope ownership, shared-material refcount, manual release, error rollback, and upgrade passthrough', async () => {
  const {
    pack,
    SHARED_HUB_EXHIBIT_MATERIAL_KEYS,
    upgradeHubExhibitsPart1Entry,
    upgradeHubExhibitsPart2Entry,
  } = await import(pathToFileURL(INDEX_PATH).href);

  // Unknown entry IDs pass through upgrade helpers with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c9_exh_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeHubExhibitsPart1Entry(passthrough), passthrough);
    assert.equal(upgradeHubExhibitsPart2Entry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load manual dispose unregisters callbacks and does not dispose borrowed scope.
  const loadScope = new ResourceScope('wp22ad_load_manual');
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
  const loadScope2 = new ResourceScope('wp22ad_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  const sampleFinal = pack.entries.find((e) => e.id === 'c9_exh_rare_companion_paddock');
  assert.ok(sampleFinal);
  const sampleBase = sampleFinal.budgetVariant;

  // Duplicate base visuals share 2 materials via refcount while tracking 4 geom/mesh entries each.
  const dupScope = new ResourceScope('wp22ad_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  assert.notEqual(h1, h2);
  assert.equal(dupScope._entries.size, 10);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  const h1Geoms = h1.object3D.children.map((c) => c.geometry);
  const h2Mats = h2.object3D.children.map((c) => c.material);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1Geoms.every((g) => g.disposed === true), true);
  assert.equal(h2.disposed, false);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);
  assert.equal(dupScope._entries.size, 6);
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
  assert.equal(dupScope._entries.size, 6);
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
  const deadScope = new ResourceScope('wp22ad_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  const deadGeoms = hDead.object3D.children.map((c) => c.geometry);
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(deadGeoms.every((g) => g.disposed === true), true);

  // Throwing trackDisposable cleans up all owned fallback geometries/materials before rethrowing.
  const createdGeoms = [];
  const createdMats = [];
  const fakeThree = {
    BufferAttribute: class {
      constructor(array, itemSize) {
        this.array = array;
        this.itemSize = itemSize;
        this.count = Math.floor(array.length / itemSize);
      }
    },
    BufferGeometry: class {
      constructor() {
        this.attributes = {};
        this.index = null;
        this.disposed = false;
        createdGeoms.push(this);
      }
      setAttribute(name, attr) {
        this.attributes[name] = attr;
      }
      setIndex(idx) {
        this.index = idx;
      }
      dispose() {
        this.disposed = true;
      }
    },
    MeshStandardMaterial: class {
      constructor(opts) {
        Object.assign(this, opts);
        this.disposed = false;
        createdMats.push(this);
      }
      dispose() {
        this.disposed = true;
      }
    },
    Mesh: class {
      constructor(geometry, material) {
        this.geometry = geometry;
        this.material = material;
        this.userData = {};
      }
    },
    Group: class {
      constructor() {
        this.children = [];
        this.userData = {};
      }
      add(c) {
        this.children.push(c);
      }
      remove(c) {
        const idx = this.children.indexOf(c);
        if (idx !== -1) this.children.splice(idx, 1);
      }
    },
  };
  const throwingTrackScope = {
    disposed: false,
    trackDisposable() {
      throw new Error('simulated_scope_track_error');
    },
  };
  assert.throws(
    () => sampleBase.buildVisual({ lodLevel: 0, scope: throwingTrackScope, three: fakeThree }),
    /simulated_scope_track_error/
  );
  assert.equal(createdGeoms.length, 2);
  assert.equal(createdMats.length, 2);
  assert.equal(createdGeoms.every((g) => g.disposed === true), true);
  assert.equal(createdMats.every((m) => m.disposed === true), true);

  // Borrowed external sharedMaterials are never disposed by handle.dispose().
  const extMat0 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const extMat1 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const hExt = sampleBase.buildVisual({
    lodLevel: 0,
    sharedMaterials: {
      [SHARED_HUB_EXHIBIT_MATERIAL_KEYS[0]]: extMat0,
      [SHARED_HUB_EXHIBIT_MATERIAL_KEYS[1]]: extMat1,
    },
  });
  hExt.dispose();
  assert.equal(hExt.disposed, true);
  assert.equal(extMat0.disposed, false);
  assert.equal(extMat1.disposed, false);
});
