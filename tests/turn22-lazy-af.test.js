/**
 * @file tests/turn22-lazy-af.test.js
 * Turn 22 WP-22AF regression suite for `pack_c6_guild_and_frontier_halls`
 * (A9 cold-import meshing removal: 24 -> 0, offline descriptorMetrics.json contract,
 * analytical layout/doorway/collider/orientation parity, full 96-build dual-LOD
 * base-vs-final parity, single-entry lazy build isolation, offline and runtime
 * fail-closed rejection paths, and ResourceScope disposal hygiene).
 *
 * Baseline SHA-256 hashes were recorded on `b6b23f0c` prior to migration; update
 * together if legitimate pack geometry or descriptor contracts change later.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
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
  packId: 'pack_c6_guild_and_frontier_halls',
  packRelDir: 'src/content/packs/buildings_civic/guild_and_frontier_halls',
  packRelFromPacks: 'buildings_civic/guild_and_frontier_halls',
  expectedEntryCount: 24,
  expectedOverrideCount: 24,
  expectedIndexExports: Object.freeze([
    'GUILD_AND_FRONTIER_HALL_ENTRIES',
    'GUILD_FRONTIER_SPECS',
    'NINE_CANONICAL_POLITY_IDS',
    'SHARED_GUILD_FRONTIER_MATERIAL_KEYS',
    'default',
    'inspectFacilityMeshReliefMetrics',
    'pack',
  ]),
  expectedBuilderExports: Object.freeze([
    'DIORAMA_SAWMILL_VOXEL_METERS',
    'FOUNDATION_SKIRT_MIN_Y',
    'FOUNDATION_SKIRT_VOX',
    'MAT_FLOOR',
    'MAT_IRON_EMISSIVE',
    'MAT_MASONRY',
    'MAT_PROPS',
    'MAT_ROOF',
    'VOXEL_SIZE_METERS',
    'buildGuildFacilityVisual',
    'computeGuildFacilityLayout',
    'inspectFacilityMeshReliefMetrics',
    'isCompactDioramaSawmill',
    'stampGuildFacilityVoxelGrid',
    'verifyZeroFloatingVoxels6N',
  ]),
  baselineHashes: Object.freeze({
    baseEntries: '18e4406c0a095d16d41800404ac58c57c386ab94cd358929863e680b463144d3',
    moduleEntries: '895c631601a1ac9383b8940ce7c5efae2967ffd7cb631d3048e7419560f972c7',
    finalEntries: '60c8b17c2abd3b509219835644cac6e10da1f6ea8557392f32312e84c64ac884',
    instances: '0ae405a4d0d7a8506033594ff59d50c3eb5d285bf18566b0e50b634677aeb98c',
    baseBuildHashes: 'd89851566818a18e18809d72304f0709653441f83ae15bd0df80477047e51104',
    finalBuildHashes: '8c83fb08ecbe084ea2a6db16f398b844b967ec74c452ee8380dedd881c0c578a',
    metricsPayload: '49b0f4d72583a59b93361dff493e5ba99fd41183efb526503d4cfe8103185bfb',
  }),
  sampleIds: Object.freeze([
    'c6_guild_bounty_board_hall',
    'c6_guild_mana_crystal_watchtower',
    'c6_guild_appraisal_counter_hall',
    'c6_guild_blacksmith_forge_yard',
    'c6_guild_stone_windmill_gristmill',
    'c6_guild_hotspring_bathhouse_inn',
    'c6_guild_carpenter_sawmill_yard',
    'c6_guild_adventurer_mess_hall',
  ]),
});

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const BUILDER_PATH = path.join(PACK_DIR, 'guildFrontierVoxelBuilder.js');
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

function sha256Json(value) {
  return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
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

function pointInsideAabbStrict(pt, bounds, eps = 0.01) {
  return (
    pt.x > bounds.min.x + eps &&
    pt.x < bounds.max.x - eps &&
    pt.y > bounds.min.y + eps &&
    pt.y < bounds.max.y - eps &&
    pt.z > bounds.min.z + eps &&
    pt.z < bounds.max.z - eps
  );
}

function toMeasuredArg(row) {
  return {
    bounds: row.metrics.bounds,
    vertexCount: row.metrics.lod0.vertexCount,
    quadCount: row.metrics.lod0.quadCount,
    declaredVertices: row.metrics.declaredVertices,
    declaredPrimitives: row.metrics.declaredPrimitives,
    declaredDrawCalls: row.metrics.declaredDrawCalls,
    voxelSizeMeters: row.metrics.voxelSizeMeters,
  };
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
    const value = fn({ getMeshCalls: () => meshCalls, getSetCalls: () => setCalls });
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

test('WP-22AF cold-import probe reports 0 mesh calls across import/register/load with valid descriptorMetrics.json', () => {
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

test('WP-22AF fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set and preserves exports & baseline hashes', () => {
  const script = `
    import crypto from 'node:crypto';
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
    const bld = await import(${JSON.stringify(pathToFileURL(BUILDER_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.GUILD_AND_FRONTIER_HALL_ENTRIES) {
      scanObj(e, 'moduleEntries[' + e.id + ']');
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

    const sha = (v) => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
    const stripBv = (e) => {
      const { budgetVariant, ...rest } = e;
      return rest;
    };
    const hashes = {
      baseEntries: sha(mod.pack.entries.map((e) => stripBv(e.budgetVariant ?? e))),
      moduleEntries: sha(mod.GUILD_AND_FRONTIER_HALL_ENTRIES.map(stripBv)),
      finalEntries: sha(mod.pack.entries.map(stripBv)),
      instances: sha(mod.pack.entries.map((e) => ({ id: e.id, ctor: e.createInstance().constructor.name, data: e.createInstance() }))),
    };

    scope.dispose();
    const afterDispose = { meshCalls, setCalls, disposed: loaded.disposed };

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    const nonPhase2 = mod.pack.entries
      .filter((e, i) => e === mod.GUILD_AND_FRONTIER_HALL_ENTRIES[i])
      .map((e) => e.id)
      .sort();

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      builderExports: Object.keys(bld).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      counts: {
        total: mod.pack.entries.length,
        specs: mod.GUILD_FRONTIER_SPECS.length,
        moduleEntries: mod.GUILD_AND_FRONTIER_HALL_ENTRIES.length,
      },
      baseClasses: mod.pack.entries.reduce((acc, e) => {
        acc[e.baseClass] = (acc[e.baseClass] || 0) + 1;
        return acc;
      }, {}),
      categories: mod.pack.entries.reduce((acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + 1;
        return acc;
      }, {}),
      finalFieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        buildingMeta: countField(mod.pack.entries, 'buildingMeta'),
        furnishingMeta: countField(mod.pack.entries, 'furnishingMeta'),
        atomicSpec: countField(mod.pack.entries, 'atomicSpec'),
        interactionSockets: countField(mod.pack.entries, 'interactionSockets'),
        waterLayout: countField(mod.pack.entries, 'waterLayout'),
        kineticParts: countField(mod.pack.entries, 'kineticParts'),
        facadePlan: countField(mod.pack.entries, 'facadePlan'),
        interiorMeta: countField(mod.pack.entries, 'interiorMeta'),
        spec: countField(mod.pack.entries, 'spec'),
      },
      moduleFoundationMetaCount: countField(mod.GUILD_AND_FRONTIER_HALL_ENTRIES, 'foundationMeta'),
      nonPhase2,
      proxyPaths,
      getterPaths,
      hashes,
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
  assert.deepEqual(out.builderExports, [...PACK_REGRESSION_CONFIG.expectedBuilderExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 24 });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 24 });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 24 });
  assert.deepEqual(out.afterDispose, { meshCalls: 0, setCalls: 0, disposed: true });
  assert.deepEqual(out.counts, { total: 24, specs: 24, moduleEntries: 24 });
  assert.deepEqual(out.baseClasses, {
    ArchitecturalComplexBase: 6,
    ArchitecturalBuildingBase: 8,
    LeasablePremisesArchetypeBase: 10,
  });
  assert.deepEqual(out.categories, { complex: 6, building: 18 });
  assert.deepEqual(out.finalFieldCounts, {
    bounds: 24,
    colliders: 24,
    buildingMeta: 24,
    furnishingMeta: 24,
    atomicSpec: 24,
    interactionSockets: 24,
    waterLayout: 5,
    kineticParts: 21,
    facadePlan: 24,
    interiorMeta: 24,
    spec: 24,
  });
  assert.equal(out.moduleFoundationMetaCount, 14);
  assert.deepEqual(out.nonPhase2, []);
  assert.equal(out.hashes.baseEntries, PACK_REGRESSION_CONFIG.baselineHashes.baseEntries);
  assert.equal(out.hashes.moduleEntries, PACK_REGRESSION_CONFIG.baselineHashes.moduleEntries);
  assert.equal(out.hashes.finalEntries, PACK_REGRESSION_CONFIG.baselineHashes.finalEntries);
  assert.equal(out.hashes.instances, PACK_REGRESSION_CONFIG.baselineHashes.instances);
});

test('WP-22AF descriptorMetrics.json schema, hygiene, JS audit, and 24-entry layout/doorway/collider/orientation parity', async () => {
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
  const payloadHash = sha256Json(doc.rows.map((r) => ({ id: r.id, metrics: r.metrics })));
  assert.equal(payloadHash, PACK_REGRESSION_CONFIG.baselineHashes.metricsPayload);

  for (const fileName of ['index.js', 'guildFrontierVoxelBuilder.js']) {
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

  const { pack, GUILD_AND_FRONTIER_HALL_ENTRIES } = await import(pathToFileURL(INDEX_PATH).href);
  assert.equal(pack.entries.length, 24);
  for (let i = 0; i < 24; i += 1) {
    const finalEntry = pack.entries[i];
    const modEntry = GUILD_AND_FRONTIER_HALL_ENTRIES[i];
    const baseEntry = finalEntry.budgetVariant;
    assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
    assert.equal(modEntry.budgetVariant, baseEntry);
    const row = rowById.get(finalEntry.id);
    assert.ok(row, `Missing metrics row for ${finalEntry.id}`);

    assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
    assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.lod0.bounds), 0);
    assert.equal(Object.isFrozen(baseEntry.bounds), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
    assert.equal(baseEntry.bounds.min.y, -2.28);
    assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
    assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
    assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
    assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
    assert.equal(baseEntry.units, 'meter');
    assert.equal(baseEntry.upAxis, '+Y');
    assert.equal(baseEntry.forwardAxis, '+Z');
    assert.equal(baseEntry.pivotOrigin, 'feet_bottom_center');
    assert.equal(baseEntry.allowSubmergedBelowZero, true);
    assert.deepEqual(baseEntry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(baseEntry.colliders.length, 8);
    assert.equal(baseEntry.interactionSockets.length, 3);
    assert.equal(baseEntry.buildingMeta.floors[0].bottomY, -2.28);
    assert.equal(baseEntry.buildingMeta.zeroFloatingVoxelsVerified, true);
    assert.ok(baseEntry.buildingMeta.doorClearWidthM >= 1.6);
    assert.ok(baseEntry.buildingMeta.doorClearHeightM >= 2.2);

    const mainPortal = baseEntry.buildingMeta.portals[0];
    assert.deepEqual(mainPortal.normal, { x: 0, y: 0, z: 1 });
    assert.equal(mainPortal.width, baseEntry.buildingMeta.doorClearWidthM);
    assert.equal(mainPortal.height, baseEntry.buildingMeta.doorClearHeightM);
    for (const ox of [-0.7, 0, 0.7]) {
      const probe = { x: ox, y: 1.0, z: mainPortal.center.z - 0.18 };
      for (const col of baseEntry.colliders) {
        assert.equal(
          pointInsideAabbStrict(probe, col.bounds),
          false,
          `${baseEntry.id} doorway blocked by collider ${col.id}`
        );
      }
    }

    const entranceSocket = baseEntry.interactionSockets[0];
    assert.equal(entranceSocket.socketRole, 'guild_main_entrance');
    assert.equal(entranceSocket.contactLocal.position.z, mainPortal.center.z);
    assert.ok(entranceSocket.approachLocal.position.z > mainPortal.center.z);
    assert.ok(entranceSocket.exitLocal.position.z < mainPortal.center.z);
    assert.deepEqual(entranceSocket.approachLocal.rotation, { x: 0, y: 1, z: 0, w: 0 });
    assert.equal(baseEntry.interactionSockets[1].socketRole, 'guild_service_station');
    assert.equal(baseEntry.interactionSockets[2].socketRole, 'guild_sign_plaque');

    if (baseEntry.id === 'c6_guild_carpenter_sawmill_yard') {
      assert.equal(baseEntry.budget.voxelSizeMeters, 0.015);
      assert.equal(baseEntry.budget.declaredVertices, 4500);
      assert.ok(baseEntry.bounds.max.x - baseEntry.bounds.min.x <= 0.85);
      assert.ok(baseEntry.bounds.max.y - baseEntry.bounds.min.y <= 0.85);
      assert.ok(baseEntry.bounds.max.z - baseEntry.bounds.min.z <= 0.85);
    } else {
      assert.equal(baseEntry.budget.voxelSizeMeters, 0.12);
    }
  }
});

test('WP-22AF full 24-entry dual-LOD --measure matches disk descriptorMetrics.json and pinned b6b23f0c build hashes', () => {
  const report = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    requireMetrics: true,
    measure: true,
    timeoutMs: 180000,
  });

  assert.equal(report.ok, true, `Expected clean measure report, violations=${JSON.stringify(report.violations)}`);
  assert.deepEqual(report.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.equal(report.measureSummary.measuredEntries, 24);
  assert.equal(report.measureSummary.baseMeasuredEntries, 24);
  assert.equal(report.measureSummary.finalMeasuredEntries, 24);
  assert.equal(report.measureSummary.failedEntries, 0);
  assert.equal(report.descriptorMetrics.status, 'valid');
  assert.deepEqual(report.descriptorMetrics.errors, []);

  const diskDoc = readDiskMetrics();
  assert.deepEqual(diskDoc, report.suggestedDescriptorMetrics);

  const sortedEntries = report.entries.slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const rec of sortedEntries) {
    for (const kind of ['base', 'final']) {
      for (const lod of ['0', '1']) {
        const m = rec.measurement[kind].lods[lod];
        assert.equal(m.ok, true, `${rec.id} ${kind} LOD${lod} failed`);
        assert.equal(m.disposed, true, `${rec.id} ${kind} LOD${lod} not disposed`);
        assert.equal(m.scopeDisposed, true, `${rec.id} ${kind} LOD${lod} scope not disposed`);
        assert.equal(m.disposeError, null, `${rec.id} ${kind} LOD${lod} disposeError=${m.disposeError}`);
      }
    }
  }
  const baseBuildHash = sha256Json(
    sortedEntries.map((e) => [e.id, e.measurement.base.lods['0'].buildHash, e.measurement.base.lods['1'].buildHash])
  );
  const finalBuildHash = sha256Json(
    sortedEntries.map((e) => [e.id, e.measurement.final.lods['0'].buildHash, e.measurement.final.lods['1'].buildHash])
  );
  assert.equal(baseBuildHash, PACK_REGRESSION_CONFIG.baselineHashes.baseBuildHashes);
  assert.equal(finalBuildHash, PACK_REGRESSION_CONFIG.baselineHashes.finalBuildHashes);
});

test('WP-22AF single-entry lazy build isolation, layout parity, and computeGuildFacilityLayout fail-closed guards', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack, GUILD_FRONTIER_SPECS } = await import(pathToFileURL(INDEX_PATH).href);
  const { computeGuildFacilityLayout } = await import(pathToFileURL(BUILDER_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));
  const specById = new Map(GUILD_FRONTIER_SPECS.map((s) => [s.id, s]));

  for (const id of PACK_REGRESSION_CONFIG.sampleIds) {
    const finalEntry = entryById.get(id);
    assert.ok(finalEntry, `Missing entry ${id}`);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_base_${id}_${lodLevel}`);
      const { value: handle, meshCalls } = withGridCounters(() =>
        baseEntry.buildVisual({ lodLevel, scope })
      );
      assert.equal(meshCalls, 1, `Base build for ${id} LOD${lodLevel} must trigger exactly 1 mesh call`);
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
      const { value: handle, meshCalls } = withGridCounters(() =>
        finalEntry.buildVisual({ lodLevel, scope })
      );
      assert.ok(meshCalls >= 1, `Final build for ${id} LOD${lodLevel} must build real mesh geometry`);
      assert.ok(handle && handle.object3D, `Final build for ${id} LOD${lodLevel} must return object3D`);
      assert.equal(handle.craftTier, 'v3_mastercraft');
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      if (typeof handle.dispose === 'function' && !handle.disposed) {
        handle.dispose();
      }
      assert.equal(handle.disposed, true);
    }

    const budgetScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, meshCalls: cbCalls } = withGridCounters(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: budgetScope })
    );
    assert.equal(cbCalls, 1, `contractBudget build for ${id} must delegate to base factory (1 mesh call)`);
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    budgetScope.dispose();
    assert.equal(cbHandle.disposed, true);
  }

  // Analytical 2-arg computeGuildFacilityLayout uses 0 grid/mesh calls and matches live 1-arg path without poisoning cache.
  for (const id of ['c6_guild_carpenter_sawmill_yard', 'c6_guild_mana_crystal_watchtower']) {
    const spec = specById.get(id);
    const measured = toMeasuredArg(rowById.get(id));
    const analytical = withGridCounters(() => computeGuildFacilityLayout(spec, measured));
    assert.equal(analytical.meshCalls, 0);
    assert.equal(analytical.setCalls, 0);
    assert.equal(Object.isFrozen(analytical.value), true);

    const live = withGridCounters(() => computeGuildFacilityLayout(spec));
    assert.equal(live.meshCalls, 1, `2-arg call for ${id} must not pre-populate live LAYOUT_CACHE`);
    assert.deepEqual(analytical.value, live.value);

    const cached = withGridCounters(() => computeGuildFacilityLayout(spec));
    assert.equal(cached.meshCalls, 0);
    assert.equal(cached.value, live.value);
  }

  // Failure during live 1-arg computeGuildFacilityLayout leaves no half-cache and recovers cleanly.
  const recoverySpec = specById.get('c6_guild_frontier_camp_cabin');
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
    assert.throws(() => computeGuildFacilityLayout(recoverySpec), /simulated_mesh_failure/);
    const recovered = computeGuildFacilityLayout(recoverySpec);
    assert.equal(maxBoundsDiff(recovered.bounds, rowById.get(recoverySpec.id).metrics.bounds), 0);
    assert.equal(Object.isFrozen(recovered), true);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }

  // Fail-closed validation of spec and measuredMetrics argument (0 mesh calls).
  const bountySpec = specById.get('c6_guild_bounty_board_hall');
  const validMeasured = toMeasuredArg(rowById.get(bountySpec.id));
  const accessorObj = { ...validMeasured };
  Object.defineProperty(accessorObj, 'vertexCount', {
    enumerable: true,
    get() {
      return validMeasured.vertexCount;
    },
  });
  const badCases = [
    [() => computeGuildFacilityLayout(null), /Expected a facility spec/],
    [() => computeGuildFacilityLayout(bountySpec, []), /must be a plain object/],
    [() => computeGuildFacilityLayout(bountySpec, accessorObj), /Accessor property/],
    [() => computeGuildFacilityLayout(bountySpec, { ...validMeasured, bounds: null }), /Invalid bounds/],
    [
      () =>
        computeGuildFacilityLayout(bountySpec, {
          ...validMeasured,
          bounds: { min: { x: 1, y: 0, z: 0 }, max: { x: 0, y: 1, z: 1 } },
        }),
      /Inverted bounds/,
    ],
    [() => computeGuildFacilityLayout(bountySpec, { ...validMeasured, vertexCount: 0 }), /Invalid vertexCount/],
    [() => computeGuildFacilityLayout(bountySpec, { ...validMeasured, quadCount: -1 }), /Invalid quadCount/],
    [
      () => computeGuildFacilityLayout(bountySpec, { ...validMeasured, declaredVertices: validMeasured.declaredVertices + 1 }),
      /declaredVertices mismatch/,
    ],
    [
      () => computeGuildFacilityLayout(bountySpec, { ...validMeasured, declaredPrimitives: validMeasured.declaredPrimitives + 1 }),
      /declaredPrimitives mismatch/,
    ],
    [
      () => computeGuildFacilityLayout(bountySpec, { ...validMeasured, declaredDrawCalls: 4 }),
      /declaredDrawCalls mismatch/,
    ],
    [
      () => computeGuildFacilityLayout(bountySpec, { ...validMeasured, voxelSizeMeters: 0.25 }),
      /voxelSizeMeters mismatch/,
    ],
  ];
  for (const [fn, pattern] of badCases) {
    const { meshCalls, setCalls } = withGridCounters(() => {
      assert.throws(fn, pattern);
    });
    assert.equal(meshCalls, 0);
    assert.equal(setCalls, 0);
  }
});

test('WP-22AF offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22af-metrics-'));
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
      id: 'c6_guild_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c6_guild_zzz_nonexistent'), true);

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

    const budgetDriftDoc = cloneJson(baseDoc);
    budgetDriftDoc.rows[0].metrics.declaredVertices += 1;
    const budgetDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('budget_drift', budgetDriftDoc),
    });
    assert.equal(budgetDriftRes.ok, false);
    assert.equal(budgetDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const lodDriftDoc = cloneJson(baseDoc);
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c6_guild_carpenter_sawmill_yard');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c6_guild_carpenter_sawmill_yard'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c6_nonexistent_guild_pack');
    assert.equal(unknownPackRes.ok, false);
    assert.equal(unknownPackRes.reason, 'unknown_or_disabled_pack');

    // Verify sourceDigest ignores descriptorMetrics.json edits and updates on source edits.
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

test('WP-22AF runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c6_guild_zzz_extra',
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

  const boundsMismatch = cloneJson(baseDoc);
  boundsMismatch.rows[0].metrics.lod0.bounds.max.y += 0.25;
  cases.bounds_lod0_mismatch = { source: JSON.stringify(boundsMismatch), expect: /Mismatched bounds vs lod0\.bounds/ };

  const badLodHash = cloneJson(baseDoc);
  badLodHash.rows[0].metrics.lod0.buildHash = 'xyz';
  cases.bad_lod0_hash = { source: JSON.stringify(badLodHash), expect: /Invalid buildHash/ };

  const missingLod1 = cloneJson(baseDoc);
  delete missingLod1.rows[0].metrics.lod1;
  cases.missing_lod1 = { source: JSON.stringify(missingLod1), expect: /Missing required property.*lod1/ };

  const badDeclVerts = cloneJson(baseDoc);
  badDeclVerts.rows[0].metrics.declaredVertices += 8;
  cases.declared_verts_mismatch = { source: JSON.stringify(badDeclVerts), expect: /declaredVertices mismatch/ };

  const badDeclPrims = cloneJson(baseDoc);
  badDeclPrims.rows[0].metrics.declaredPrimitives += 2;
  cases.declared_prims_mismatch = { source: JSON.stringify(badDeclPrims), expect: /declaredPrimitives mismatch/ };

  const badDeclDraws = cloneJson(baseDoc);
  badDeclDraws.rows[0].metrics.declaredDrawCalls = 3;
  cases.declared_draws_mismatch = { source: JSON.stringify(badDeclDraws), expect: /declaredDrawCalls mismatch/ };

  const badVoxelSize = cloneJson(baseDoc);
  badVoxelSize.rows[0].metrics.voxelSizeMeters = 0.25;
  cases.voxel_size_mismatch = { source: JSON.stringify(badVoxelSize), expect: /voxelSizeMeters mismatch/ };

  cases.proto_key = {
    source: '{"__proto__":{},"version":1,"packId":"pack_c6_guild_and_frontier_halls","rows":[]}',
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22af-runtime-'));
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
        if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?wp22af_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('wp22af_case');
          const resolved = await nextResolve(specifier, context);
          return { ...resolved, url: resolved.url + '?wp22af_case=' + encodeURIComponent(tag) };
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?wp22af_case=')) {
          const tag = new URL(url).searchParams.get('wp22af_case');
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
          await import(baseUrl + '?wp22af_case=' + encodeURIComponent(name));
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

test('WP-22AF ResourceScope ownership, borrowed-scope preservation, duplicate isolation, and throw rollback', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);

  // pack.load manual dispose unregisters callbacks without disposing caller-owned scope.
  const loadScope = new ResourceScope('wp22af_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope.disposed, false, 'loaded.dispose() must not dispose borrowed loadScope');
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  const loadReport = loadScope.dispose();
  assert.equal(loadReport.errors.length, 0);

  // Disposing loadScope flips loaded.disposed = true.
  const loadScope2 = new ResourceScope('wp22af_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loaded2.disposed, false);
  const loadReport2 = loadScope2.dispose();
  assert.equal(loadReport2.errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // registerInto rejects non-object registry.
  assert.throws(() => pack.registerInto(null), TypeError);

  // Two base visuals for the same entry share materials via refCount and isolate geometries/meshes.
  const sawmillFinal = pack.entries.find((e) => e.id === 'c6_guild_carpenter_sawmill_yard');
  assert.ok(sawmillFinal);
  const baseTarget = sawmillFinal.budgetVariant;

  const sharedScope = new ResourceScope('wp22af_dup_base');
  const h1 = baseTarget.buildVisual({ lodLevel: 0, scope: sharedScope });
  assert.equal(sharedScope._entries.size, 15);
  assert.equal(sharedScope._disposeCallbacks.size, 1);
  const h2 = baseTarget.buildVisual({ lodLevel: 0, scope: sharedScope });
  assert.notEqual(h1, h2);
  assert.equal(sharedScope._entries.size, 25);
  assert.equal(sharedScope._disposeCallbacks.size, 2);

  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1.isDisposed(), true);
  assert.equal(h1.object3D.children.length, 0);
  assert.equal(h2.disposed, false);
  assert.equal(h2.object3D.children.length, 5);
  for (const child of h2.object3D.children) {
    assert.equal(child.material.disposed, false, 'Shared material must stay alive while h2 holds a ref');
  }
  assert.equal(sharedScope._entries.size, 15);
  assert.equal(sharedScope._disposeCallbacks.size, 1);
  h1.dispose();

  const dupReport = sharedScope.dispose();
  assert.equal(dupReport.errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(h2.object3D.children.length, 0);
  assert.equal(sharedScope._entries.size, 0);
  assert.equal(sharedScope._disposeCallbacks.size, 0);
  assert.equal(sharedScope.getStats().totalEstimatedGpuBytes, 0);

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
  const hMini = baseTarget.buildVisual({ lodLevel: 0, scope: miniScope });
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Minimal trackDisposable-only scope uses unique monotonic IDs and unregisters on manual dispose.
  const trackedIds = [];
  let releasedTracked = 0;
  const trackOnlyScope = {
    disposed: false,
    trackDisposable(_fn, meta) {
      trackedIds.push(meta.id);
      return {
        release() {
          releasedTracked += 1;
        },
      };
    },
  };
  const ht1 = baseTarget.buildVisual({ lodLevel: 0, scope: trackOnlyScope });
  const ht2 = baseTarget.buildVisual({ lodLevel: 0, scope: trackOnlyScope });
  assert.equal(trackedIds.length, 2);
  assert.notEqual(trackedIds[0], trackedIds[1]);
  ht1.dispose();
  ht2.dispose();
  assert.equal(releasedTracked, 2);

  // Already-disposed scope skips tracking without throwing; caller can dispose handle cleanly.
  const deadScope = new ResourceScope('wp22af_dead');
  deadScope.dispose();
  const hDead = baseTarget.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  const deadMaterials = hDead.object3D.children.map((c) => c.material);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(deadMaterials.every((m) => m.disposed === true), true);

  // Throwing scope.retain mid-loop rolls back previously retained handles and empties buffers/children.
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
  let retainCalls = 0;
  let retainReleases = 0;
  const throwingRetainScope = {
    disposed: false,
    retain(resource) {
      retainCalls += 1;
      if (retainCalls === 4) {
        throw new Error('simulated_scope_retain_error');
      }
      return {
        value: resource,
        disposed: false,
        release() {
          this.disposed = true;
          retainReleases += 1;
        },
      };
    },
  };
  try {
    assert.throws(
      () => baseTarget.buildVisual({ lodLevel: 0, scope: throwingRetainScope }),
      /simulated_scope_retain_error/
    );
    assert.equal(retainReleases, 3, 'All 3 prior retained handles must be released on mid-loop throw');
    assert.equal(capturedBuffers.length, 0, 'buffers must be cleared when scope.retain throws');
    assert.equal(capturedChildren.length, 0, 'children must be cleared when scope.retain throws');

    // Throwing scope.onDispose also releases all retained handles and clears buffers/children.
    let onDisposeReleases = 0;
    const throwingOnDisposeScope = {
      disposed: false,
      retain(resource) {
        return {
          value: resource,
          disposed: false,
          release() {
            this.disposed = true;
            onDisposeReleases += 1;
          },
        };
      },
      onDispose() {
        throw new Error('simulated_scope_on_dispose_error');
      },
    };
    assert.throws(
      () => baseTarget.buildVisual({ lodLevel: 0, scope: throwingOnDisposeScope }),
      /simulated_scope_on_dispose_error/
    );
    assert.equal(onDisposeReleases, 15, 'All 15 retained handles must be released when scope.onDispose throws');
    assert.equal(capturedBuffers.length, 0);
    assert.equal(capturedChildren.length, 0);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
});
