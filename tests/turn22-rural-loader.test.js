/**
 * @file tests/turn22-rural-loader.test.js
 * Turn 22 WP-22X regression & rejection suite for `pack_c10_farmlands_pastures_and_fences`:
 * - Zero meshing across cold import, registration, and pack.load()
 * - Preserved real base-factory statistics (verifiedColors, verifiedVertices) with zero default-to-zero
 * - Separation of base factory (budgetVariant) vs final Phase 2/mastercraft override geometry
 * - Single-entry lazy build (viewing one fence meshes only that fence)
 * - In-flight deduplication, single instantiation per load, PackLoader reuse, downstream applyPhase2Pack
 * - Scope ownership, manual dispose, callback unregistration, repeated dispose, mid-load dispose, pack.dispose
 * - Partial failure disposal and atomic half-registration rollback in registerInto
 * - Runtime and CLI rejection of missing, zero, stale, unsorted, duplicate, or drifted descriptorMetrics.json
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { types } from 'node:util';

import * as ruralMod from '../src/content/packs/buildings_rural/farmlands_pastures_and_fences/index.js';
import pack, {
  ALL_FARMLAND_RURAL_ENTRIES,
  FARMLAND_PLOT_AND_FENCE_ENTRIES,
  RURAL_LABOR_AND_BUILDING_ENTRIES,
  verifyFarmlandsPackContract,
} from '../src/content/packs/buildings_rural/farmlands_pastures_and_fences/index.js';
import { applyPhase2Pack } from '../src/content/packs/phase2Wire.js';
import { createPackLoader, registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import {
  ArchitecturalBuildingBase,
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_ID = 'pack_c10_farmlands_pastures_and_fences';
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/buildings_rural/farmlands_pastures_and_fences');
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const CHECK_CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-pack-imports.mjs');

const ORIGINAL_MESH_WITH_BAKED_AO = VoxelCraftGrid.prototype.meshWithBakedAO;
const EXPECTED_EXPORTS = Object.freeze([
  'ALL_FARMLAND_RURAL_ENTRIES',
  'FARMLAND_PLOTS_AND_FENCES_SPECS',
  'FARMLAND_PLOT_AND_FENCE_ENTRIES',
  'NINE_POLITY_IDS',
  'PACK_BASE_CLASSES_USED',
  'RURAL_LABOR_AND_BUILDINGS_SPECS',
  'RURAL_LABOR_AND_BUILDING_ENTRIES',
  'default',
  'pack',
  'verifyFarmlandsPackContract',
]);

function withMeshSpy(fn) {
  const original = VoxelCraftGrid.prototype.meshWithBakedAO;
  const calls = [];
  VoxelCraftGrid.prototype.meshWithBakedAO = function spiedMeshWithBakedAO(...args) {
    calls.push({
      dims: [this.dimX, this.dimY, this.dimZ],
      voxelSizeMeters: this.voxelSizeMeters,
      stack: new Error().stack,
    });
    return original.apply(this, args);
  };
  let done;
  try {
    done = fn(calls);
  } catch (err) {
    VoxelCraftGrid.prototype.meshWithBakedAO = original;
    throw err;
  }
  if (done && typeof done.then === 'function') {
    return done.finally(() => {
      VoxelCraftGrid.prototype.meshWithBakedAO = original;
    });
  }
  VoxelCraftGrid.prototype.meshWithBakedAO = original;
  return done;
}

function unwrapBudgetVariant(entry) {
  let cur = entry;
  while (cur && cur.budgetVariant && cur.budgetVariant !== cur) {
    cur = cur.budgetVariant;
  }
  return cur;
}

function readMetricsJson() {
  return JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
}

function runCheckCli(args) {
  const res = spawnSync(process.execPath, [CHECK_CLI_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 60000,
    maxBuffer: 32 * 1024 * 1024,
  });
  assert.equal(res.error, undefined, `CLI spawn error: ${res.error?.message}`);
  assert.equal(res.signal, null, `CLI terminated by signal ${res.signal}`);
  return res;
}

function rewriteIndexForTempMetrics(source) {
  return source.replace(/from\s+(['"])([^'"]+)\1/g, (match, quote, spec) => {
    if (spec === './descriptorMetrics.json') return match;
    if (spec.startsWith('./') || spec.startsWith('../')) {
      const abs = path.resolve(PACK_DIR, spec);
      return `from ${quote}${pathToFileURL(abs).href}${quote}`;
    }
    return match;
  });
}

function createSinglePackLoader(moduleObj = ruralMod) {
  const rootScope = new ResourceScope('t22_rural_loader_root');
  const registry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: PACK_ID,
          domain: 'buildings_rural',
          modulePath: './buildings_rural/farmlands_pastures_and_fences/index.js',
          loader: async () => moduleObj,
        },
      ],
    },
  });
  const loader = createPackLoader({
    registry,
    resourceScope: rootScope,
    sessionId: 't22_rural_test',
    onError: () => {},
  });
  return { rootScope, loader };
}

function makeMockEntry(id, overrides = {}) {
  return {
    id,
    category: overrides.category ?? 'prop',
    baseClass: overrides.baseClass ?? 'IsekaiRelicAndGuildArtifactBase',
    discoveryMeta: overrides.discoveryMeta ?? { rarityTier: 1 },
    createInstance: overrides.createInstance ?? (() => ({ id })),
    ...overrides,
  };
}

test.after(() => {
  pack.dispose();
  assert.equal(VoxelCraftGrid.prototype.meshWithBakedAO, ORIGINAL_MESH_WITH_BAKED_AO);
});

test('export surface is unchanged, descriptor has zero proxies/getters, and cold CLI reports 0/0/0 with valid metrics', () => {
  assert.deepEqual(Object.keys(ruralMod).sort(), [...EXPECTED_EXPORTS]);
  assert.equal(pack, ruralMod.pack);
  assert.equal(FARMLAND_PLOT_AND_FENCE_ENTRIES.length, 21);
  assert.equal(RURAL_LABOR_AND_BUILDING_ENTRIES.length, 11);
  assert.equal(ALL_FARMLAND_RURAL_ENTRIES.length, 32);
  assert.equal(pack.entries.length, 32);
  assert.equal(verifyFarmlandsPackContract().ok, true);

  let phase2OverrideCount = 0;
  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    if (entry !== ALL_FARMLAND_RURAL_ENTRIES[i]) phase2OverrideCount += 1;
    assert.equal(types.isProxy(entry), false);
    for (const key of Object.getOwnPropertyNames(entry)) {
      const desc = Object.getOwnPropertyDescriptor(entry, key);
      assert.equal(typeof desc?.get, 'undefined', `Unexpected getter on ${entry.id}.${key}`);
    }
    const base = unwrapBudgetVariant(entry);
    assert.notEqual(base, entry, `${entry.id} must retain base budgetVariant`);
  }
  assert.equal(phase2OverrideCount, 14);
  assert.equal(types.isProxy(pack), false);
  assert.equal(types.isProxy(pack.entries), false);
  for (const key of Object.getOwnPropertyNames(pack)) {
    const desc = Object.getOwnPropertyDescriptor(pack, key);
    assert.equal(typeof desc?.get, 'undefined', `Unexpected getter on pack.${key}`);
  }

  const relJs = 'buildings_rural/farmlands_pastures_and_fences/index.js';
  const jsSource = fs.readFileSync(INDEX_PATH, 'utf8');
  const auditErrors = auditPackJsSource(jsSource, relJs, {
    repoRoot: REPO_ROOT,
    repoRelPath: `src/content/packs/${relJs}`,
  });
  assert.deepEqual(auditErrors, []);

  const jsonSource = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(validateTextHygiene(jsonSource, 'descriptorMetrics.json').ok, true);
  assert.equal(validateNoSmoothPrimitives(jsonSource, 'descriptorMetrics.json').ok, true);

  const metricsData = readMetricsJson();
  assert.deepEqual(Object.keys(metricsData).sort(), ['packId', 'rows', 'version']);
  assert.equal(metricsData.version, 1);
  assert.equal(metricsData.packId, PACK_ID);
  assert.equal(metricsData.rows.length, 32);
  const sortedIds = metricsData.rows.map((r) => r.id);
  const expectedSorted = [...sortedIds].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  assert.deepEqual(sortedIds, expectedSorted);
  for (const row of metricsData.rows) {
    assert.deepEqual(Object.keys(row).sort(), ['id', 'inputDigest', 'metrics']);
    assert.match(row.inputDigest, /^[0-9a-f]{64}$/);
    assert.ok(Number.isSafeInteger(row.metrics.verifiedColors) && row.metrics.verifiedColors > 0);
    assert.ok(Number.isSafeInteger(row.metrics.verifiedVertices) && row.metrics.verifiedVertices > 0);
    assert.equal(row.metrics.lod0.distinctColors, row.metrics.verifiedColors);
    assert.equal(row.metrics.lod0.vertexCount, row.metrics.verifiedVertices);
    assert.equal(Object.hasOwn(row.metrics, 'bounds'), false);
    assert.ok(row.metrics.lod0.bounds && row.metrics.lod1.bounds);
  }

  const cliRes = runCheckCli(['--pack', PACK_ID, '--require-metrics', '--json']);
  assert.equal(cliRes.status, 0, cliRes.stderr || cliRes.stdout);
  const report = JSON.parse(cliRes.stdout);
  const packRep = report.packs[0];
  assert.equal(packRep.ok, true);
  assert.equal(packRep.cold, true);
  assert.equal(packRep.isolated, true);
  assert.equal(packRep.probeRestored, true);
  assert.deepEqual(packRep.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.equal(packRep.descriptorMetrics.status, 'valid');
  assert.equal(packRep.descriptorMetrics.rowCount, 32);
});

test('pack.load performs zero meshing and returns 32 raw polymorphic instances plus verified records', async () => {
  const metricsById = new Map(readMetricsJson().rows.map((r) => [r.id, r.metrics]));
  const scope = new ResourceScope('t22_rural_load_zero_mesh');
  try {
    const loaded = await withMeshSpy(async (calls) => {
      const rec = await pack.load(scope);
      assert.equal(calls.length, 0, `Expected 0 meshWithBakedAO calls during pack.load, got ${calls.length}`);
      return rec;
    });

    assert.equal(Object.isFrozen(loaded), true);
    assert.equal(loaded.packId, PACK_ID);
    assert.equal(loaded.packVersion, '1.0.0');
    assert.equal(loaded.domain, 'buildings_rural');
    assert.equal(loaded.entryCount, 32);
    assert.equal(loaded.entries, pack.entries);
    assert.equal(loaded.disposed, false);
    assert.equal(Object.isFrozen(loaded.instances), true);
    assert.equal(Object.isFrozen(loaded.records), true);
    assert.equal(loaded.instances.length, 32);
    assert.equal(loaded.records.length, 32);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(scope.getStats().activeCallbacks, 1);

    let buildings = 0;
    let biomes = 0;
    let relics = 0;
    for (let i = 0; i < 32; i += 1) {
      const entry = pack.entries[i];
      const inst = loaded.instances[i];
      const rec = loaded.records[i];
      assert.equal(Object.hasOwn(inst, 'instance'), false);
      assert.equal(inst.id, entry.id);
      if (inst instanceof ArchitecturalBuildingBase) buildings += 1;
      else if (inst instanceof BiomeAndLandformBase) biomes += 1;
      else if (inst instanceof IsekaiRelicAndGuildArtifactBase) relics += 1;
      else assert.fail(`Unexpected instance constructor for ${entry.id}`);

      assert.equal(Object.isFrozen(rec), true);
      assert.deepEqual(Object.keys(rec).sort(), [
        'baseClass',
        'category',
        'id',
        'instance',
        'rarityTier',
        'verifiedColors',
        'verifiedVertices',
      ]);
      assert.equal(rec.id, entry.id);
      assert.equal(rec.category, entry.category);
      assert.equal(rec.baseClass, entry.baseClass);
      assert.equal(rec.rarityTier, entry.discoveryMeta.rarityTier);
      assert.equal(rec.instance, inst);

      const expected = metricsById.get(entry.id);
      assert.ok(expected);
      assert.equal(rec.verifiedColors, expected.verifiedColors);
      assert.equal(rec.verifiedVertices, expected.verifiedVertices);
      assert.ok(rec.verifiedColors > 0);
      assert.ok(rec.verifiedVertices > 0);
    }
    assert.deepEqual({ buildings, biomes, relics }, { buildings: 2, biomes: 11, relics: 19 });

    loaded.dispose();
    assert.equal(loaded.disposed, true);
    assert.equal(scope.getStats().activeCallbacks, 0);
  } finally {
    scope.dispose();
  }
});

test('verified stats match real base factory without substituting override geometry; building one fence builds only that fence', async () => {
  const scope = new ResourceScope('t22_rural_base_vs_final');
  const metricsById = new Map(readMetricsJson().rows.map((r) => [r.id, r.metrics]));
  try {
    const loaded = await pack.load(scope);
    const recById = new Map(loaded.records.map((r) => [r.id, r]));

    // Reference exemplar: build a single overridden fence and confirm only 1 mesh call occurs.
    const fenceId = 'c10_frm_birch_wattle_hurdle';
    const fenceEntry = pack.entries.find((e) => e.id === fenceId);
    const fenceScope = new ResourceScope('t22_rural_single_fence');
    try {
      const fenceHandle = withMeshSpy((calls) => {
        const h = fenceEntry.buildVisual({ scope: fenceScope });
        assert.equal(calls.length, 1, 'Viewing one fence must trigger exactly 1 meshWithBakedAO call');
        assert.match(calls[0].stack, /p5p_birch_wattle_hurdle\.js/);
        return h;
      });
      assert.equal(fenceHandle.craftTier, 'v3_mastercraft');
      assert.equal(fenceHandle.object3D?.userData?.voxelStats, undefined);
      assert.notEqual(fenceHandle.stats.vertexCount, recById.get(fenceId).verifiedVertices);
      assert.ok(fenceScope.getStats().activeCallbacks >= 1);
      fenceHandle.dispose();
      assert.equal(fenceScope.getStats().activeCallbacks, 0);
    } finally {
      fenceScope.dispose();
    }

    const sampleIds = [
      'c10_frm_birch_wattle_hurdle',
      'c10_frm_timber_water_windmill',
      'c10_frm_castiron_lever_pump_well',
      'c10_frm_morningglory_bamboo_fence',
      'c10_frm_golden_wheat_plot',
    ];
    for (const id of sampleIds) {
      const entry = pack.entries.find((e) => e.id === id);
      const base = unwrapBudgetVariant(entry);
      const rec = recById.get(id);
      const stored = metricsById.get(id);

      const baseScope = new ResourceScope(`t22_base_${id}`);
      const baseHandle = entry.buildVisual({ scope: baseScope, contractBudget: true, lodLevel: 0 });
      try {
        assert.equal(baseHandle.craftTier, 'v2_sculpted');
        const vs = baseHandle.object3D.userData.voxelStats;
        assert.equal(vs.distinctColors, rec.verifiedColors);
        assert.equal(vs.vertexCount, rec.verifiedVertices);
        assert.deepEqual(baseHandle.bounds, stored.lod0.bounds);
        assert.ok(baseScope.getStats().activeHandles > 0);
      } finally {
        baseHandle.dispose();
        assert.equal(baseScope.getStats().activeHandles, 0);
        baseScope.dispose();
      }

      const directBaseHandle = base.buildVisual({ lodLevel: 0 });
      try {
        assert.equal(directBaseHandle.object3D.userData.voxelStats.distinctColors, rec.verifiedColors);
        assert.equal(directBaseHandle.object3D.userData.voxelStats.vertexCount, rec.verifiedVertices);
      } finally {
        directBaseHandle.dispose();
      }

      const finalHandle = entry.buildVisual({ lodLevel: 0 });
      try {
        assert.equal(finalHandle.craftTier, 'v3_mastercraft');
        const finalVerts = finalHandle.stats.vertexCount;
        const finalColors =
          finalHandle.object3D?.userData?.voxelStats?.distinctColors ?? finalHandle.stats.distinctColorCount;
        assert.ok(Number.isSafeInteger(finalVerts) && finalVerts > 0);
        assert.ok(Number.isSafeInteger(finalColors) && finalColors > 0);
        assert.notEqual(finalVerts, rec.verifiedVertices, `${id} base metrics must not match override vertexCount`);
      } finally {
        finalHandle.dispose();
      }
    }

    loaded.dispose();
  } finally {
    scope.dispose();
  }
});

test('in-flight dedupe, single instantiation per load, PackLoader reuse, and downstream applyPhase2Pack', async () => {
  const s1 = new ResourceScope('t22_dedupe_s1');
  const s2 = new ResourceScope('t22_dedupe_s2');
  const { rootScope, loader } = createSinglePackLoader();
  try {
    await withMeshSpy(async (calls) => {
      const p1 = pack.load(s1);
      const p2 = pack.load(s1);
      assert.equal(p1, p2, 'Concurrent pack.load on same scope must return the exact same Promise');
      const [r1, r2] = await Promise.all([p1, p2]);
      assert.equal(r1, r2);
      assert.equal(s1.getStats().activeCallbacks, 1);

      // Unscoped concurrent dedupe.
      const u1 = pack.load();
      const u2 = pack.load(null);
      assert.equal(u1, u2);
      const ur = await u1;
      ur.dispose();

      // Different scopes stay independent.
      const a1 = pack.load(s1);
      const a2 = pack.load(s2);
      assert.notEqual(a1, a2);
      const [ra1, ra2] = await Promise.all([a1, a2]);
      assert.notEqual(ra1, ra2);
      assert.equal(s1.getStats().activeCallbacks, 2);
      assert.equal(s2.getStats().activeCallbacks, 1);
      ra1.dispose();
      assert.equal(ra1.disposed, true);
      assert.equal(ra2.disposed, false);
      assert.equal(r1.disposed, false);
      assert.equal(s1.getStats().activeCallbacks, 1);

      r1.dispose();
      ra2.dispose();

      // Single instantiation per entry (32 total, not 46 or 64) even under concurrent calls.
      let createCalls = 0;
      const spied32 = pack.entries.map((entry) =>
        Object.freeze({
          ...entry,
          createInstance() {
            createCalls += 1;
            return entry.createInstance();
          },
        })
      );
      const [c1, c2] = await Promise.all([
        pack.load.call({ entries: spied32 }, s1),
        pack.load.call({ entries: spied32 }, s1),
      ]);
      assert.equal(c1, c2);
      assert.equal(createCalls, 32);
      c1.dispose();

      // PackLoader concurrent dedupe, caching, unload, and reload.
      const lp1 = loader.loadPack(PACK_ID);
      const lp2 = loader.loadPack(PACK_ID);
      assert.equal(lp1, lp2);
      const [lrec1, lrec2] = await Promise.all([lp1, lp2]);
      assert.equal(lrec1, lrec2);
      const lrec3 = await loader.loadPack(PACK_ID);
      assert.equal(lrec3, lrec1);
      assert.equal(lrec1.loaded.entryCount, 32);
      assert.equal(lrec1.loaded.instances.length, 32);
      assert.equal(lrec1.loaded.records.length, 32);

      assert.equal(loader.unloadPack(PACK_ID), true);
      assert.equal(lrec1.loaded.disposed, true);
      assert.equal(loader.isLoaded(PACK_ID), false);

      const reloaded = await loader.loadPack(PACK_ID);
      assert.notEqual(reloaded, lrec1);
      assert.equal(reloaded.loaded.disposed, false);
      loader.dispose();
      assert.equal(reloaded.loaded.disposed, true);
      assert.equal(rootScope.getStats().activeHandles, 0);

      // Downstream applyPhase2Pack keeps zero-mesh load, raw instances, records, and lazy override build.
      let customFenceBuilds = 0;
      const customFenceMod = {
        build() {
          customFenceBuilds += 1;
          return { object3D: { userData: {} }, stats: { vertexCount: 48 }, dispose() {} };
        },
      };
      const wrapped2 = applyPhase2Pack(pack, {
        c10_frm_birch_wattle_hurdle: { mod: customFenceMod },
      });
      const wScope = new ResourceScope('t22_rural_wrapped2');
      try {
        const wLoaded = await wrapped2.load(wScope);
        assert.equal(customFenceBuilds, 0);
        assert.equal(wLoaded.entryCount, 32);
        assert.equal(wLoaded.instances.length, 32);
        assert.equal(wLoaded.records.length, 32);
        assert.equal(Object.hasOwn(wLoaded.instances[0], 'instance'), false);
        const h = wrapped2.entries.find((e) => e.id === 'c10_frm_birch_wattle_hurdle').buildVisual({ scope: wScope });
        assert.equal(customFenceBuilds, 1);
        h.dispose();
        wLoaded.dispose();
        assert.equal(wLoaded.disposed, true);
      } finally {
        wScope.dispose();
      }

      assert.equal(calls.length, 0);
    });
  } finally {
    loader.dispose();
    rootScope.dispose();
    s1.dispose();
    s2.dispose();
  }
});

test('scope ownership, manual dispose, callback unregistration, repeated dispose, mid-load dispose, and pack.dispose', async () => {
  await assert.rejects(() => pack.load('bad'), TypeError);
  await assert.rejects(() => pack.load(123), TypeError);

  const disposedLog = [];
  let sharedDisposed = 0;
  const sharedPoly = {
    id: 'c10_frm_irrigated_rice_paddy',
    dispose() {
      sharedDisposed += 1;
    },
  };
  let seq = 0;
  const entries = [
    makeMockEntry('c10_frm_golden_wheat_plot', {
      createInstance() {
        const n = ++seq;
        return {
          id: 'c10_frm_golden_wheat_plot',
          dispose() {
            disposedLog.push(`first:${n}`);
          },
        };
      },
    }),
    makeMockEntry('c10_frm_irrigated_rice_paddy', {
      polymorphicInstance: sharedPoly,
      createInstance: () => sharedPoly,
    }),
    makeMockEntry('c10_frm_birch_wattle_hurdle', {
      createInstance() {
        const n = ++seq;
        return {
          id: 'c10_frm_birch_wattle_hurdle',
          dispose() {
            disposedLog.push(`third:${n}`);
          },
        };
      },
    }),
  ];

  // Manual dispose unregisters callback, does not dispose borrowed scope, reverses order, is idempotent.
  const s1 = new ResourceScope('t22_life_s1');
  const l1 = await pack.load.call({ entries }, s1);
  assert.equal(s1.getStats().activeCallbacks, 1);
  l1.dispose();
  l1.dispose();
  assert.equal(l1.disposed, true);
  assert.equal(s1.disposed, false);
  assert.equal(s1.getStats().activeCallbacks, 0);
  assert.deepEqual(disposedLog, ['third:2', 'first:1']);
  assert.equal(sharedDisposed, 0);
  s1.dispose();

  // Scope dispose cascades once; subsequent manual dispose is a no-op.
  disposedLog.length = 0;
  const s2 = new ResourceScope('t22_life_s2');
  const l2 = await pack.load.call({ entries }, s2);
  s2.dispose();
  l2.dispose();
  assert.equal(l2.disposed, true);
  assert.deepEqual(disposedLog, ['third:4', 'first:3']);
  assert.equal(sharedDisposed, 0);

  // Already-disposed scope skips hook registration and allows manual dispose.
  disposedLog.length = 0;
  const dead = new ResourceScope('t22_life_dead');
  dead.dispose();
  const lDead = await pack.load.call({ entries }, dead);
  assert.equal(lDead.disposed, false);
  lDead.dispose();
  assert.equal(lDead.disposed, true);
  assert.deepEqual(disposedLog, ['third:6', 'first:5']);

  // Throwing cancel() returned by scope.onDispose still releases owned instances.
  disposedLog.length = 0;
  const badCancelScope = {
    disposed: false,
    onDispose() {
      return () => {
        throw new Error('cancel_boom');
      };
    },
  };
  const lBadCancel = await pack.load.call({ entries }, badCancelScope);
  assert.throws(() => lBadCancel.dispose(), /cancel_boom/);
  assert.equal(lBadCancel.disposed, true);
  assert.deepEqual(disposedLog, ['third:8', 'first:7']);

  // Throwing dispose() on one owned instance still releases earlier owned instances.
  const partialDisposeLog = [];
  const throwDisposeEntries = [
    makeMockEntry('c10_frm_golden_wheat_plot', {
      createInstance: () => ({
        id: 'c10_frm_golden_wheat_plot',
        dispose() {
          partialDisposeLog.push('first');
        },
      }),
    }),
    makeMockEntry('c10_frm_birch_wattle_hurdle', {
      createInstance: () => ({
        id: 'c10_frm_birch_wattle_hurdle',
        dispose() {
          partialDisposeLog.push('second_boom');
          throw new Error('dispose_boom');
        },
      }),
    }),
  ];
  const lThrowDisp = await pack.load.call({ entries: throwDisposeEntries }, null);
  lThrowDisp.dispose();
  assert.deepEqual(partialDisposeLog, ['second_boom', 'first']);

  // Scope disposed mid-load (before microtask) rejects deduped callers with 0 creations.
  let preTickCreated = 0;
  const midScope = new ResourceScope('t22_life_mid');
  const preTickEntries = [
    makeMockEntry('c10_frm_golden_wheat_plot', {
      createInstance() {
        preTickCreated += 1;
        return { id: 'c10_frm_golden_wheat_plot' };
      },
    }),
  ];
  const mp1 = pack.load.call({ entries: preTickEntries }, midScope);
  const mp2 = pack.load.call({ entries: preTickEntries }, midScope);
  assert.equal(mp1, mp2);
  midScope.dispose();
  await assert.rejects(() => mp1, /disposed while loading/);
  await assert.rejects(() => mp2, /disposed while loading/);
  assert.equal(preTickCreated, 0);

  // Scope disposed synchronously inside createInstance() rejects and disposes earlier owned instances.
  const syncMidLog = [];
  const syncMidScope = new ResourceScope('t22_life_sync_mid');
  const syncMidEntries = [
    makeMockEntry('c10_frm_golden_wheat_plot', {
      createInstance: () => ({
        id: 'c10_frm_golden_wheat_plot',
        dispose() {
          syncMidLog.push('first');
        },
      }),
    }),
    makeMockEntry('c10_frm_birch_wattle_hurdle', {
      createInstance() {
        syncMidScope.dispose();
        return {
          id: 'c10_frm_birch_wattle_hurdle',
          dispose() {
            syncMidLog.push('second');
          },
        };
      },
    }),
  ];
  await assert.rejects(() => pack.load.call({ entries: syncMidEntries }, syncMidScope), /disposed while loading/);
  assert.deepEqual(syncMidLog, ['second', 'first']);

  // pack.dispose() disposes active loads across scopes and unregisters callbacks; mid-load pack.dispose rejects doomed load while fresh load succeeds.
  const ps1 = new ResourceScope('t22_pack_disp_1');
  const ps2 = new ResourceScope('t22_pack_disp_2');
  const ps3 = new ResourceScope('t22_pack_disp_3');
  try {
    const pl1 = await pack.load(ps1);
    const pl2 = await pack.load(ps2);
    pack.dispose();
    pack.dispose();
    assert.equal(pl1.disposed, true);
    assert.equal(pl2.disposed, true);
    assert.equal(ps1.getStats().activeCallbacks, 0);
    assert.equal(ps2.getStats().activeCallbacks, 0);

    const doomed = pack.load(ps3);
    pack.dispose();
    const fresh = pack.load(ps3);
    assert.notEqual(doomed, fresh);
    await assert.rejects(() => doomed, /Pack was disposed while loading/);
    const freshRec = await fresh;
    assert.equal(freshRec.disposed, false);
    assert.equal(freshRec.entryCount, 32);
    freshRec.dispose();
    assert.equal(ps3.getStats().activeCallbacks, 0);

    // Detached load() call defaults to FINAL_FARMLAND_ENTRIES.
    const { load: detachedLoad } = pack;
    const det = await detachedLoad(ps3);
    assert.equal(det.entryCount, 32);
    assert.equal(det.entries, pack.entries);
    det.dispose();
  } finally {
    ps1.dispose();
    ps2.dispose();
    ps3.dispose();
  }
});

test('partial failure in load and atomic half-registration rollback in registerInto', async () => {
  // Partial failure during createInstance disposes earlier owned instances in reverse order and does not poison retries.
  const disposed = [];
  let shouldThrow = true;
  const flakyEntries = [
    makeMockEntry('c10_frm_golden_wheat_plot', {
      baseClass: 'BiomeAndLandformBase',
      createInstance: () => ({
        id: 'c10_frm_golden_wheat_plot',
        dispose() {
          disposed.push('first');
        },
      }),
    }),
    makeMockEntry('c10_frm_irrigated_rice_paddy', {
      baseClass: 'BiomeAndLandformBase',
      createInstance: () => ({
        id: 'c10_frm_irrigated_rice_paddy',
        dispose() {
          disposed.push('second');
        },
      }),
    }),
    makeMockEntry('c10_frm_birch_wattle_hurdle', {
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      createInstance() {
        if (shouldThrow) throw new Error('boom_on_third');
        return { id: 'c10_frm_birch_wattle_hurdle' };
      },
    }),
  ];
  const scope = new ResourceScope('t22_partial_load');
  try {
    await assert.rejects(() => pack.load.call({ entries: flakyEntries }, scope), /boom_on_third/);
    assert.deepEqual(disposed, ['second', 'first']);
    assert.equal(scope.getStats().activeCallbacks, 0);
    assert.equal(scope.getStats().activeHandles, 0);

    shouldThrow = false;
    const recovered = await pack.load.call({ entries: flakyEntries }, scope);
    assert.equal(recovered.instances.length, 3);
    recovered.dispose();
  } finally {
    scope.dispose();
  }

  // scope.onDispose throwing disposes all already-created owned instances.
  disposed.length = 0;
  const throwingScope = {
    disposed: false,
    onDispose() {
      throw new Error('attach_boom');
    },
  };
  await assert.rejects(() => pack.load.call({ entries: flakyEntries.slice(0, 2) }, throwingScope), /attach_boom/);
  assert.deepEqual(disposed, ['second', 'first']);

  // Unknown, prototype-chain, duplicate, or missing-factory entries fail BEFORE creating any instance or calling onDispose.
  let createdCount = 0;
  let hookCalls = 0;
  const spyScope = {
    disposed: false,
    onDispose() {
      hookCalls += 1;
      return () => {};
    },
  };
  const countingValid = makeMockEntry('c10_frm_golden_wheat_plot', {
    createInstance() {
      createdCount += 1;
      return { id: 'c10_frm_golden_wheat_plot' };
    },
  });
  for (const badId of ['c10_frm_does_not_exist', '__proto__', 'constructor', 'prototype', 'toString', '']) {
    await assert.rejects(
      () => pack.load.call({ entries: [countingValid, makeMockEntry(badId)] }, spyScope),
      Error
    );
  }
  await assert.rejects(
    () => pack.load.call({ entries: [countingValid, makeMockEntry('c10_frm_golden_wheat_plot')] }, spyScope),
    /Duplicate/
  );
  await assert.rejects(
    () =>
      pack.load.call(
        { entries: [countingValid, { id: 'c10_frm_birch_wattle_hurdle', createInstance: null }] },
        spyScope
      ),
    TypeError
  );
  assert.equal(createdCount, 0);
  assert.equal(hookCalls, 0);

  // registerInto happy path (direct, detached, and via registerIntoWorldContentRegistry) with 0 mesh calls.
  withMeshSpy((calls) => {
    const reg1 = new WorldContentRegistry();
    const report = registerIntoWorldContentRegistry(pack, reg1);
    assert.equal(report.registeredCount, 32);
    assert.deepEqual(report.byBaseClass, {
      ArchitecturalBuildingBase: 2,
      BiomeAndLandformBase: 11,
      IsekaiRelicAndGuildArtifactBase: 19,
    });
    assert.equal(reg1.buildingArchetypes.size, 2);
    assert.equal(reg1.biomes.size, 11);
    assert.equal(reg1.isekaiRelicsAndArtifacts.size, 19);

    const reg2 = new WorldContentRegistry();
    const { registerInto: detachedRegister } = pack;
    assert.equal(detachedRegister(reg2), 32);
    assert.equal(reg2.biomes.size, 11);
    assert.equal(calls.length, 0);
  });

  // registerInto rejects invalid registry, missing method, and unsupported baseClass with 0 creates/writes.
  assert.throws(() => pack.registerInto(null), TypeError);
  assert.throws(() => pack.registerInto('bad'), TypeError);
  let partialRegWrites = 0;
  assert.throws(
    () =>
      pack.registerInto.call(
        {
          entries: [
            makeMockEntry('c10_frm_golden_wheat_plot', {
              baseClass: 'BiomeAndLandformBase',
              createInstance() {
                createdCount += 1;
                return { id: 'c10_frm_golden_wheat_plot' };
              },
            }),
            makeMockEntry('c10_frm_birch_wattle_hurdle', {
              baseClass: 'IsekaiRelicAndGuildArtifactBase',
            }),
          ],
        },
        {
          registerBiome() {
            partialRegWrites += 1;
          },
        }
      ),
    /registerIsekaiRelicOrArtifact/
  );
  assert.throws(
    () =>
      pack.registerInto.call(
        { entries: [makeMockEntry('c10_frm_golden_wheat_plot', { baseClass: 'UnknownBase' })] },
        new WorldContentRegistry()
      ),
    /Unsupported baseClass/
  );
  assert.equal(createdCount, 0);
  assert.equal(partialRegWrites, 0);

  // registerInto createInstance failure disposes earlier owned instances and performs 0 writes.
  disposed.length = 0;
  shouldThrow = true;
  const untouchedReg = {
    biomes: new Map(),
    buildingArchetypes: new Map(),
    isekaiRelicsAndArtifacts: new Map(),
    registerBiome(inst) {
      this.biomes.set(inst.id, inst);
    },
    registerBuildingArchetype(inst) {
      this.buildingArchetypes.set(inst.id, inst);
    },
    registerIsekaiRelicOrArtifact(inst) {
      this.isekaiRelicsAndArtifacts.set(inst.id, inst);
    },
  };
  assert.throws(() => pack.registerInto.call({ entries: flakyEntries }, untouchedReg), /boom_on_third/);
  assert.deepEqual(disposed, ['second', 'first']);
  assert.equal(untouchedReg.biomes.size, 0);
  assert.equal(untouchedReg.isekaiRelicsAndArtifacts.size, 0);

  // registerInto throwing midway rolls back inserted keys, restores overwritten keys, preserves sentinels, and disposes owned instances.
  disposed.length = 0;
  const sentinelBiome = { id: 'existing_sentinel_biome' };
  const prevWheat = { id: 'c10_frm_golden_wheat_plot', tag: 'prior' };
  const rollbackReg = {
    biomes: new Map([
      ['existing_sentinel_biome', sentinelBiome],
      ['c10_frm_golden_wheat_plot', prevWheat],
    ]),
    buildingArchetypes: new Map(),
    isekaiRelicsAndArtifacts: new Map(),
    registerBiome(inst) {
      this.biomes.set(inst.id, inst);
    },
    registerBuildingArchetype(inst) {
      this.buildingArchetypes.set(inst.id, inst);
    },
    registerIsekaiRelicOrArtifact(inst) {
      // Simulate throwing AFTER mutating the target map to verify rollback of the failing entry too.
      this.isekaiRelicsAndArtifacts.set(inst.id, inst);
      throw new Error('registry_write_boom');
    },
  };
  const atomicEntries = [
    makeMockEntry('c10_frm_golden_wheat_plot', {
      baseClass: 'BiomeAndLandformBase',
      createInstance: () => ({
        id: 'c10_frm_golden_wheat_plot',
        tag: 'replacement',
        dispose() {
          disposed.push('wheat');
        },
      }),
    }),
    makeMockEntry('c10_frm_irrigated_rice_paddy', {
      baseClass: 'BiomeAndLandformBase',
      createInstance: () => ({
        id: 'c10_frm_irrigated_rice_paddy',
        dispose() {
          disposed.push('paddy');
        },
      }),
    }),
    makeMockEntry('c10_frm_birch_wattle_hurdle', {
      baseClass: 'IsekaiRelicAndGuildArtifactBase',
      createInstance: () => ({
        id: 'c10_frm_birch_wattle_hurdle',
        dispose() {
          disposed.push('hurdle');
        },
      }),
    }),
  ];
  assert.throws(() => pack.registerInto.call({ entries: atomicEntries }, rollbackReg), /registry_write_boom/);
  assert.equal(rollbackReg.biomes.size, 2);
  assert.equal(rollbackReg.biomes.get('existing_sentinel_biome'), sentinelBiome);
  assert.equal(rollbackReg.biomes.get('c10_frm_golden_wheat_plot'), prevWheat);
  assert.equal(rollbackReg.biomes.has('c10_frm_irrigated_rice_paddy'), false);
  assert.equal(rollbackReg.isekaiRelicsAndArtifacts.size, 0);
  assert.deepEqual(disposed, ['hurdle', 'paddy', 'wheat']);
});

test('runtime and CLI reject missing, zero, stale, unsorted, duplicate, or drifted descriptorMetrics.json', async () => {
  const baseMetrics = readMetricsJson();
  const rewrittenIndex = rewriteIndexForTempMetrics(fs.readFileSync(INDEX_PATH, 'utf8'));
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 't22-rural-metrics-'));

  const cloneMetrics = () => JSON.parse(JSON.stringify(baseMetrics));
  const cases = [
    {
      name: 'missing_row',
      mutate: (m) => {
        m.rows.pop();
      },
      pattern: /Missing descriptorMetrics row/,
    },
    {
      name: 'zero_verified_colors',
      mutate: (m) => {
        m.rows[0].metrics.verifiedColors = 0;
        m.rows[0].metrics.lod0.distinctColors = 0;
      },
      pattern: /positive safe integer/,
    },
    {
      name: 'zero_verified_vertices',
      mutate: (m) => {
        m.rows[0].metrics.verifiedVertices = 0;
        m.rows[0].metrics.lod0.vertexCount = 0;
      },
      pattern: /positive safe integer/,
    },
    {
      name: 'negative_verified_colors',
      mutate: (m) => {
        m.rows[0].metrics.verifiedColors = -3;
      },
      pattern: /positive safe integer/,
    },
    {
      name: 'float_verified_vertices',
      mutate: (m) => {
        m.rows[0].metrics.verifiedVertices = 123.5;
      },
      pattern: /positive safe integer/,
    },
    {
      name: 'string_verified_colors',
      mutate: (m) => {
        m.rows[0].metrics.verifiedColors = '252';
      },
      pattern: /positive safe integer/,
    },
    {
      name: 'wrong_version',
      mutate: (m) => {
        m.version = 2;
      },
      pattern: /version must be 1/,
    },
    {
      name: 'wrong_pack_id',
      mutate: (m) => {
        m.packId = 'pack_other';
      },
      pattern: /packId mismatch/,
    },
    {
      name: 'bad_input_digest',
      mutate: (m) => {
        m.rows[0].inputDigest = 'not-a-sha256';
      },
      pattern: /Invalid inputDigest/,
    },
    {
      name: 'duplicate_row',
      mutate: (m) => {
        m.rows.splice(1, 0, JSON.parse(JSON.stringify(m.rows[0])));
      },
      pattern: /Duplicate descriptorMetrics row/,
    },
    {
      name: 'unsorted_rows',
      mutate: (m) => {
        const first = m.rows[0];
        m.rows[0] = m.rows[1];
        m.rows[1] = first;
      },
      pattern: /sorted ascending/,
    },
    {
      name: 'extra_row',
      mutate: (m) => {
        m.rows.push({
          id: 'z_unknown_entry',
          inputDigest: '0'.repeat(64),
          metrics: { verifiedColors: 12, verifiedVertices: 100 },
        });
      },
      pattern: /Unexpected descriptorMetrics row/,
    },
    {
      name: 'lod0_mismatch',
      mutate: (m) => {
        m.rows[0].metrics.lod0.vertexCount += 1;
      },
      pattern: /Inconsistent verifiedVertices/,
    },
    {
      name: 'unexpected_top_key',
      mutate: (m) => {
        m.extra = true;
      },
      pattern: /Unexpected key/,
    },
  ];

  try {
    for (const tc of cases) {
      const dir = path.join(tmpRoot, tc.name);
      fs.mkdirSync(dir, { recursive: true });
      const bad = cloneMetrics();
      tc.mutate(bad);
      fs.writeFileSync(path.join(dir, 'descriptorMetrics.json'), JSON.stringify(bad, null, 2), 'utf8');
      const idxFile = path.join(dir, 'index.mjs');
      fs.writeFileSync(idxFile, rewrittenIndex, 'utf8');
      const mod = await import(pathToFileURL(idxFile).href);
      await withMeshSpy(async (calls) => {
        await assert.rejects(() => mod.pack.load(), tc.pattern, `Case ${tc.name} must reject`);
        assert.equal(calls.length, 0, `Case ${tc.name} must not mesh before rejecting`);
      });
    }

    // CLI offline checks against tampered metrics files.
    const stalePath = path.join(tmpRoot, 'stale.json');
    const stale = cloneMetrics();
    stale.rows[0].inputDigest = 'a'.repeat(64);
    fs.writeFileSync(stalePath, JSON.stringify(stale, null, 2), 'utf8');
    const staleRes = runCheckCli(['--pack', PACK_ID, '--metrics-file', stalePath, '--json']);
    assert.equal(staleRes.status, 1);
    const staleBody = JSON.parse(staleRes.stdout);
    assert.equal(staleBody.packs[0].descriptorMetrics.status, 'stale');

    const missingPath = path.join(tmpRoot, 'missing.json');
    const missing = cloneMetrics();
    missing.rows.pop();
    fs.writeFileSync(missingPath, JSON.stringify(missing, null, 2), 'utf8');
    const missingRes = runCheckCli(['--pack', PACK_ID, '--metrics-file', missingPath, '--json']);
    assert.equal(missingRes.status, 1);
    const missingBody = JSON.parse(missingRes.stdout);
    assert.equal(missingBody.packs[0].descriptorMetrics.status, 'incomplete');

    const driftPath = path.join(tmpRoot, 'drift.json');
    const drift = cloneMetrics();
    const fenceRow = drift.rows.find((r) => r.id === 'c10_frm_birch_wattle_hurdle');
    fenceRow.metrics.verifiedColors = 0;
    fs.writeFileSync(driftPath, JSON.stringify(drift, null, 2), 'utf8');
    const driftRes = runCheckCli([
      '--pack',
      PACK_ID,
      '--metrics-file',
      driftPath,
      '--measure',
      '--id',
      'c10_frm_birch_wattle_hurdle',
      '--json',
    ]);
    assert.equal(driftRes.status, 1);
    const driftBody = JSON.parse(driftRes.stdout);
    assert.equal(driftBody.packs[0].descriptorMetrics.status, 'invalid');
    assert.ok(
      driftBody.packs[0].descriptorMetrics.errors.some(
        (e) => e.code === 'metrics_drift' && e.path === 'verifiedColors'
      )
    );
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
