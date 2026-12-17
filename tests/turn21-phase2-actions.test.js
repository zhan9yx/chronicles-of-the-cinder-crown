import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { MASTER } from '../src/core/VoxelV3SurfaceCraft.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { validateAssetPackDescriptor } from '../src/contracts/validators.js';
import {
  ArticulatedCreatureSculptBase,
  WorldContentRegistry,
} from '../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../src/content/packs/PackLoader.js';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import { previewClips, previewTiming } from '../src/dev/MotionPreview.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const CORE_FIVE = Object.freeze(['idle', 'walk', 'run', 'attack', 'special']);
const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.5, y: 0, z: -0.5 }),
  max: Object.freeze({ x: 0.5, y: 1, z: 0.5 }),
});
const VALID_SURFACE = Object.freeze({
  at: Object.freeze([0, 0.4, 0]),
  normal: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

function makeQuadrupedJoints({ withEars = true } = {}) {
  const joints = Object.create(null);
  joints.root = { name: 'root', parentId: null };
  joints.torso = { name: 'torso', parentId: 'root' };
  joints.neck_0 = { name: 'neck_0', parentId: 'torso' };
  joints.head = { name: 'head', parentId: 'neck_0' };
  joints.leg_FL_upper = { name: 'leg_FL_upper', parentId: 'torso' };
  joints.leg_FR_upper = { name: 'leg_FR_upper', parentId: 'torso' };
  joints.leg_BL_upper = { name: 'leg_BL_upper', parentId: 'torso' };
  joints.leg_BR_upper = { name: 'leg_BR_upper', parentId: 'torso' };
  if (withEars) {
    joints.ear_L = { name: 'ear_L', parentId: 'head' };
    joints.ear_R = { name: 'ear_R', parentId: 'head' };
  }
  return joints;
}

function makeBipedJoints({ attachArmR = true } = {}) {
  const joints = Object.create(null);
  joints.root = { name: 'root', parentId: null };
  joints.torso = { name: 'torso', parentId: 'root' };
  joints.head = { name: 'head', parentId: 'torso' };
  joints.leg_L_upper = { name: 'leg_L_upper', parentId: 'torso' };
  joints.leg_R_upper = { name: 'leg_R_upper', parentId: 'torso' };
  joints.arm_L_upper = { name: 'arm_L_upper', parentId: 'torso' };
  joints.arm_L_lower = { name: 'arm_L_lower', parentId: 'arm_L_upper' };
  joints.arm_R_upper = { name: 'arm_R_upper', parentId: 'torso' };
  joints.arm_R_lower = { name: 'arm_R_lower', parentId: attachArmR ? 'arm_R_upper' : 'torso' };
  return joints;
}

function makeBaseEntry(id, overrides = {}) {
  return Object.freeze({
    id,
    name: id,
    baseClass: 'ArticulatedCreatureSculptBase',
    bounds: DEFAULT_BOUNDS,
    budget: Object.freeze({ voxelSizeMeters: 0.02 }),
    ...overrides,
  });
}

function makeCraftBaseEntry(id, overrides = {}) {
  return Object.freeze({
    id,
    name: id,
    baseClass: 'PlaceableInteriorFurnishingBase',
    bounds: DEFAULT_BOUNDS,
    colliders: Object.freeze([Object.freeze({ id: 'body', kind: 'aabb', bounds: DEFAULT_BOUNDS })]),
    budget: Object.freeze({ voxelSizeMeters: 0.02 }),
    furnishingMeta: Object.freeze({ heightM: 1 }),
    createInstance() {
      return { id: this.id, tier: this.craftTier ?? 'base' };
    },
    ...overrides,
  });
}

// Track eager mesh builds during dynamic import before loading target modules.
let importMeshCalls = 0;
const origMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
VoxelCraftGrid.prototype.meshWithBakedAO = function trackedMesh(...args) {
  importMeshCalls += 1;
  return origMesh.apply(this, args);
};

const { applyPhase2Pack, getProvenLegacyWrappers } = await import('../src/content/packs/phase2Wire.js');
const phase2WireImportMeshes = importMeshCalls;

const coreMod = await import('../src/content/packs/fauna/creature_families_core/index.js');
const corePackImportMeshes = importMeshCalls - phase2WireImportMeshes;

VoxelCraftGrid.prototype.meshWithBakedAO = origMesh;

const corePack = coreMod.pack;
const coreBaseEntries = coreMod.ENTRIES;

function countMeshesDuring(fn) {
  let count = 0;
  const saved = VoxelCraftGrid.prototype.meshWithBakedAO;
  VoxelCraftGrid.prototype.meshWithBakedAO = function countMesh(...args) {
    count += 1;
    return saved.apply(this, args);
  };
  try {
    const result = fn();
    if (result && typeof result.then === 'function') {
      return result.finally(() => {
        VoxelCraftGrid.prototype.meshWithBakedAO = saved;
      }).then((value) => ({ value, count }));
    }
    VoxelCraftGrid.prototype.meshWithBakedAO = saved;
    return { value: result, count };
  } catch (err) {
    VoxelCraftGrid.prototype.meshWithBakedAO = saved;
    throw err;
  }
}

test('zero top-level mesh building on import and valid pack hygiene on creature_families_core', () => {
  assert.equal(phase2WireImportMeshes, 0, 'phase2Wire.js must not mesh at top level');
  assert.equal(corePackImportMeshes, 0, 'creature_families_core/index.js must not mesh at top level');

  const val = validateAssetPackDescriptor(corePack);
  assert.equal(val.ok, true, JSON.stringify(val.errors));

  const coreIdxPath = path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_core/index.js');
  const coreSrc = fs.readFileSync(coreIdxPath, 'utf8');
  assert.deepEqual(
    auditPackJsSource(coreSrc, 'fauna/creature_families_core/index.js', {
      repoRoot: REPO_ROOT,
      repoRelPath: 'src/content/packs/fauna/creature_families_core/index.js',
    }),
    []
  );
});

test('A7: creature_families_core load, registerInto, and PackLoader align with final entries without touching old goblin elite', async () => {
  const scope = new ResourceScope('t21_core_load');
  const baseElite = coreBaseEntries.find((e) => e.id === 'cfam_goblin_elite_hierarchy');
  assert.equal(baseElite.createInstance, undefined);

  const { value: loaded, count: loadMeshes } = await countMeshesDuring(() => corePack.load(scope));
  assert.equal(loadMeshes, 0, 'corePack.load must not build visual meshes');
  assert.equal(loaded.packId, 'pack_fauna_creature_families_core');
  assert.equal(loaded.entries, corePack.entries);
  assert.equal(loaded.entries.length, 10);
  assert.equal(loaded.instances.length, 10);
  assert.deepEqual(
    loaded.instances.map((i) => i.id),
    corePack.entries.map((e) => e.id)
  );

  const eliteInst = loaded.instances.find((i) => i.id === 'cfam_goblin_elite_hierarchy');
  assert.ok(eliteInst instanceof ArticulatedCreatureSculptBase);
  assert.notEqual(eliteInst, baseElite.polymorphicInstance);

  // this-bound wolf entry factory must succeed cleanly.
  const wolfInst = loaded.instances.find((i) => i.id === 'cfam_wolf_grey_pack');
  assert.ok(Array.isArray(wolfInst.tags) && wolfInst.tags.length > 0);

  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(scope.getStats().activeCallbacks, 0);
  // Idempotent second dispose.
  loaded.dispose();
  scope.dispose();

  const registry = new WorldContentRegistry();
  const { value: regRes, count: regMeshes } = countMeshesDuring(() =>
    registerIntoWorldContentRegistry(corePack, registry)
  );
  assert.equal(regMeshes, 0, 'registerInto must not build visual meshes');
  assert.equal(regRes.registeredCount, 10);
  assert.deepEqual(regRes.entryIds, corePack.entries.map((e) => e.id));
  assert.equal(registry.creatureSculpts.get('cfam_goblin_elite_hierarchy'), eliteInst);
  assert.notEqual(registry.creatureSculpts.get('cfam_goblin_elite_hierarchy'), baseElite.polymorphicInstance);

  // End-to-end PackLoader path using the real manifest.json entry.
  const loader = new PackLoader();
  try {
    const rec = await loader.loadPack('pack_fauna_creature_families_core');
    assert.equal(rec.entries, corePack.entries);
    assert.equal(rec.loaded.instances.length, 10);
    assert.equal(rec.loaded.disposed, false);
    const loaderReg = new WorldContentRegistry();
    const loaderRegRes = rec.registerInto(loaderReg);
    assert.equal(loaderRegRes.registeredCount, 10);
    assert.equal(loaderReg.creatureSculpts.get('cfam_goblin_elite_hierarchy'), eliteInst);
    loader.unloadPack('pack_fauna_creature_families_core');
    assert.equal(rec.loaded.disposed, true);
  } finally {
    loader.dispose();
  }
});

test('A7 synthetic: overridden factory skips basePack.load, prefers polymorphicInstance over visual createInstance, and preserves registerInto fallback', async () => {
  let baseLoadCalls = 0;
  let oldFactoryCalls = 0;
  let oldBuildCalls = 0;
  let visualFactoryCalls = 0;

  const oldPoly = { id: 'elite_a', version: 1 };
  const newPoly = { id: 'elite_a', version: 2 };
  const baseEntries = [
    makeBaseEntry('elite_a', {
      polymorphicInstance: oldPoly,
      buildVisual() {
        oldBuildCalls += 1;
        return { availableActions: [...CORE_FIVE], dispose() {} };
      },
    }),
    makeBaseEntry('elite_b', {
      createInstance() {
        oldFactoryCalls += 1;
        return { id: 'elite_b', from: 'old' };
      },
    }),
  ];

  const basePack = {
    packId: 'pack_synth_elite',
    entries: baseEntries,
    async load() {
      baseLoadCalls += 1;
      return {
        packId: 'pack_synth_elite',
        entries: baseEntries,
        instances: baseEntries.map((e) => e.createInstance()),
        dispose() {},
      };
    },
    registerInto() {
      throw new Error('should not call basePack.registerInto when baseClass map applies');
    },
  };

  const wrapped = applyPhase2Pack(basePack, {
    elite_a: {
      creature: true,
      mod: {
        default: { polymorphicInstance: newPoly },
        createInstance() {
          visualFactoryCalls += 1;
          return { assetId: 'elite_a', object3D: {}, stats: {}, dispose() {} };
        },
        buildVisual() {
          return { availableActions: [...CORE_FIVE], dispose() {} };
        },
      },
    },
    elite_b: {
      creature: true,
      createInstance() {
        return { id: 'elite_b', from: 'override' };
      },
      mod: {
        buildVisual() {
          return { availableActions: [...CORE_FIVE], dispose() {} };
        },
      },
    },
  });

  const loaded = await wrapped.load(new ResourceScope('synth_elite'));
  assert.equal(baseLoadCalls, 0);
  assert.equal(oldFactoryCalls, 0);
  assert.equal(oldBuildCalls, 0);
  assert.equal(visualFactoryCalls, 0);
  assert.equal(loaded.instances[0], newPoly);
  assert.deepEqual(loaded.instances[1], { id: 'elite_b', from: 'override' });

  const registered = [];
  const regCount = wrapped.registerInto({
    registerCreatureSculpt(inst) {
      registered.push(inst);
    },
  });
  assert.equal(regCount, 2);
  assert.equal(registered[0], newPoly);
  assert.deepEqual(registered[1], { id: 'elite_b', from: 'override' });
  assert.equal(oldFactoryCalls, 0);
  assert.equal(visualFactoryCalls, 0);
  loaded.dispose();

  // When an entry lacks a mapped baseClass, fallback registerInto receives final `this.entries`.
  let seenEntries = null;
  const unmappedBase = {
    packId: 'pack_unmapped',
    entries: [makeBaseEntry('custom_1', { baseClass: 'CustomUnmappedBase' })],
    registerInto() {
      seenEntries = this.entries;
      return this.entries.length;
    },
  };
  const unmappedWrapped = applyPhase2Pack(unmappedBase, {
    custom_1: {
      creature: true,
      mod: { buildVisual: () => ({ availableActions: [...CORE_FIVE], dispose() {} }) },
    },
  });
  assert.equal(unmappedWrapped.registerInto({}), 1);
  assert.equal(seenEntries, unmappedWrapped.entries);
  assert.notEqual(seenEntries, unmappedBase.entries);
});

test('non-creature loader preserves extra work, getters, scope, live disposed state, and single root load across double-wrap', async () => {
  let rootLoadCalls = 0;
  let baseDisposeCalls = 0;
  let packDisposeCalls = 0;
  let loadThisOk = false;
  let disposeThisOk = false;
  let scopeHookCleaned = 0;
  let getterReads = 0;

  const basePack = {
    packId: 'pack_craft_extra',
    marker: 'root',
    entries: [makeCraftBaseEntry('prop_kept'), makeCraftBaseEntry('prop_over')],
    async load(scope) {
      rootLoadCalls += 1;
      loadThisOk = this === basePack;
      let innerDisposed = false;
      scope?.onDispose?.(() => {
        scopeHookCleaned += 1;
      });
      const rec = {
        packId: 'pack_craft_extra',
        extraTag: 'preserved',
        entries: basePack.entries,
        instances: [
          basePack.entries[0].createInstance(),
          basePack.entries[1].createInstance(),
        ],
        get lazyMetric() {
          getterReads += 1;
          return 77;
        },
        get disposed() {
          return innerDisposed;
        },
        dispose() {
          disposeThisOk = this === rec;
          innerDisposed = true;
          baseDisposeCalls += 1;
        },
      };
      return rec;
    },
    dispose() {
      packDisposeCalls += 1;
    },
  };

  const craftMod = {
    build() {
      return { object3D: {}, stats: { vertexCount: 12 }, dispose() {} };
    },
  };
  const layer1 = applyPhase2Pack(basePack, { prop_over: { mod: craftMod } });
  const layer2 = applyPhase2Pack(layer1, { prop_over: { mod: craftMod } });

  const scope = new ResourceScope('craft_extra');
  const loaded = await layer2.load(scope);
  assert.equal(rootLoadCalls, 1, 'double-wrapped craft pack must invoke rootBasePack.load once');
  assert.equal(loadThisOk, true);
  assert.equal(loaded.extraTag, 'preserved');
  assert.equal(getterReads, 0, 'getters on baseLoaded must not be eagerly evaluated');
  assert.equal(loaded.lazyMetric, 77);
  assert.equal(loaded.entries, layer2.entries);
  assert.equal(loaded.instances[0].id, 'prop_kept');
  assert.equal(loaded.instances[1].tier, MASTER);
  assert.equal(loaded.disposed, false);

  loaded.dispose();
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(disposeThisOk, true);
  assert.equal(baseDisposeCalls, 1);
  assert.equal(scope.getStats().activeCallbacks, 1); // only basePack's own hook remains
  scope.dispose();
  assert.equal(scopeHookCleaned, 1);

  layer2.dispose();
  assert.equal(packDisposeCalls, 1);

  // Real ranch & warfront packs preserve scope handle tracking and extra loader fields.
  const { pack: ranchPack } = await import('../src/content/packs/fauna/ranch_livestock_pets_and_coops/index.js');
  const rScope = new ResourceScope('ranch_check');
  const rLoaded = await ranchPack.load(rScope);
  assert.equal(rScope.getStats().activeHandles, 1);
  assert.equal(rLoaded.disposed, false);
  rScope.dispose();
  assert.equal(rLoaded.disposed, true);
  assert.equal(rScope.getStats().activeHandles, 0);

  const { pack: warfrontPack } = await import('../src/content/packs/buildings_civic/warfront_and_calamity_setpieces/index.js');
  const wScope = new ResourceScope('warfront_check');
  const wLoaded = await warfrontPack.load(wScope);
  assert.equal(wLoaded.entryCount, 24);
  assert.equal(wLoaded.instances.length, 24);
  assert.equal(wScope.getStats().activeHandles, 0);
  assert.equal(Object.hasOwn(wLoaded.instances[0], 'instance'), false);
  assert.equal(wLoaded.instances[0].id, warfrontPack.entries[0].id);
  wScope.dispose();
  assert.equal(wLoaded.disposed, true);
});

test('repeated loads, independent disposal, pack.dispose, and failure cleanup in load and registerInto', async () => {
  const disposeOrder = [];
  let sharedPolyDisposed = 0;
  let seq = 0;
  let shouldFailSecond = false;
  const sharedPoly = {
    id: 'shared',
    dispose() {
      sharedPolyDisposed += 1;
    },
  };

  const basePack = {
    packId: 'pack_lifecycle',
    entries: [
      makeBaseEntry('first'),
      makeBaseEntry('shared', { polymorphicInstance: sharedPoly }),
      makeBaseEntry('third'),
    ],
    registerInto() {},
  };

  const wrapped = applyPhase2Pack(basePack, {
    first: {
      creature: true,
      createInstance() {
        const idx = ++seq;
        return {
          id: 'first',
          idx,
          dispose() {
            disposeOrder.push(`first:${idx}`);
          },
        };
      },
      mod: { buildVisual: () => ({ availableActions: [...CORE_FIVE], dispose() {} }) },
    },
    third: {
      creature: true,
      createInstance() {
        if (shouldFailSecond) throw new Error('boom on third');
        const idx = ++seq;
        return {
          id: 'third',
          idx,
          dispose() {
            disposeOrder.push(`third:${idx}`);
          },
        };
      },
      mod: { buildVisual: () => ({ availableActions: [...CORE_FIVE], dispose() {} }) },
    },
  });

  const s1 = new ResourceScope('s1');
  const s2 = new ResourceScope('s2');
  const l1 = await wrapped.load(s1);
  const l2 = await wrapped.load(s2);
  assert.equal(l1.disposed, false);
  assert.equal(l2.disposed, false);

  l1.dispose();
  assert.equal(l1.disposed, true);
  assert.equal(l2.disposed, false);
  assert.equal(s1.getStats().activeCallbacks, 0);
  assert.deepEqual(disposeOrder, ['third:2', 'first:1']);
  assert.equal(sharedPolyDisposed, 0);

  wrapped.dispose();
  assert.equal(l2.disposed, true);
  assert.equal(s2.getStats().activeCallbacks, 0);
  assert.deepEqual(disposeOrder, ['third:2', 'first:1', 'third:4', 'first:3']);

  // Failure during load disposes previously created instances and adds no scope hook.
  shouldFailSecond = true;
  disposeOrder.length = 0;
  const s3 = new ResourceScope('s3');
  await assert.rejects(() => wrapped.load(s3), /boom on third/);
  assert.deepEqual(disposeOrder, ['first:5']);
  assert.equal(sharedPolyDisposed, 0);
  assert.equal(s3.getStats().activeCallbacks, 0);

  // Failure during delegated non-creature load disposes baseLoaded too.
  let baseLoadedDisposed = 0;
  let failCraft = true;
  const craftPack = applyPhase2Pack(
    {
      packId: 'pack_fail_craft',
      entries: [
        makeCraftBaseEntry('c1', {
          createInstance() {
            return {
              id: 'c1',
              dispose() {
                disposeOrder.push('c1');
              },
            };
          },
        }),
        makeCraftBaseEntry('c2', {
          createInstance() {
            if (failCraft) throw new Error('craft fail');
            return { id: 'c2' };
          },
        }),
      ],
      async load() {
        return {
          packId: 'pack_fail_craft',
          entries: [],
          instances: [],
          dispose() {
            baseLoadedDisposed += 1;
          },
        };
      },
    },
    {}
  );
  disposeOrder.length = 0;
  await assert.rejects(() => craftPack.load(s3), /craft fail/);
  assert.equal(baseLoadedDisposed, 1);
  assert.deepEqual(disposeOrder, ['c1']);

  // Scope disposed mid-async-load rejects and disposes baseLoaded.
  let releaseLoad;
  let midDisposed = 0;
  const slowPack = applyPhase2Pack(
    {
      packId: 'pack_slow',
      entries: [makeCraftBaseEntry('s1')],
      load() {
        return new Promise((resolve) => {
          releaseLoad = () =>
            resolve({
              packId: 'pack_slow',
              dispose() {
                midDisposed += 1;
              },
            });
        });
      },
    },
    {}
  );
  const midScope = new ResourceScope('mid');
  const pending = slowPack.load(midScope);
  midScope.dispose();
  releaseLoad();
  await assert.rejects(() => pending, /disposed while loading/);
  assert.equal(midDisposed, 1);

  // registerInto pre-validates methods before instantiating or mutating registry.
  let touchedOnBadReg = 0;
  const badRegPack = applyPhase2Pack(
    {
      packId: 'pack_bad_reg',
      entries: [
        makeBaseEntry('ok_e', {
          createInstance() {
            touchedOnBadReg += 1;
            return { id: 'ok_e' };
          },
        }),
        makeBaseEntry('miss_e', { baseClass: 'NaturalFaunaSizeTierArchetypeBase' }),
      ],
      registerInto() {},
    },
    {}
  );
  assert.throws(
    () => badRegPack.registerInto({ registerCreatureSculpt() {} }),
    /registerNaturalFaunaArchetype/
  );
  assert.equal(touchedOnBadReg, 0);

  // registerInto failure on entry 3 disposes entry 1 and never calls registry.
  disposeOrder.length = 0;
  let regWrites = 0;
  assert.throws(
    () =>
      wrapped.registerInto({
        registerCreatureSculpt() {
          regWrites += 1;
        },
      }),
    /boom on third/
  );
  assert.equal(regWrites, 0);
  assert.deepEqual(disposeOrder, ['first:6']);
  assert.equal(sharedPolyDisposed, 0);

  failCraft = false;
  shouldFailSecond = false;
});

test('reference exemplar: hearing deer stays alert across two wrapper layers, only two deer get rest->sleep, and goblin elite keeps sword variants', async () => {
  const { pack: faunaPack } = await import('../src/content/packs/fauna/index.js');
  const { pack: wildPack } = await import('../src/content/packs/fauna/creature_families_wildlife/index.js');

  const spotted = faunaPack.entries.find((e) => e.id === 'c5_fau_forest_spotted_deer');
  const sika = faunaPack.entries.find((e) => e.id === 'c2_fauna_forest_sika_deer');
  const wildDeer = wildPack.entries.find((e) => e.id === 'c4_wildlife_deer');

  // Double-wrap spotted deer with a second applyPhase2Pack layer delegating to the first.
  const doubleFauna = applyPhase2Pack(faunaPack, {
    c5_fau_forest_spotted_deer: {
      creature: true,
      mod: {
        availableActions: spotted.availableActions,
        buildVisual(ctx) {
          return spotted.buildVisual(ctx);
        },
      },
    },
  });
  const spotted2 = doubleFauna.entries.find((e) => e.id === 'c5_fau_forest_spotted_deer');

  const h = spotted2.buildVisual({ lodLevel: 1, availableActions: spotted2.availableActions });
  try {
    assert.ok(h.availableActions.includes('alert'), 'spotted deer must retain alert after two wrapper layers');
    assert.deepEqual(h.clips, ['idle', 'walk', 'run', 'attack', 'graze']);
    assert.equal(h.actionAliases?.rest, 'sleep');
    const preview = previewClips(h);
    assert.ok([...preview.primary, ...preview.extra].some((c) => c.key === 'alert'));

    h.animate(1, 'idle', { actionElapsed: 1 });
    const idlePose = JSON.stringify([h.joints.head.rotation, h.joints.ear_L.rotation]);
    h.animate(1, 'alert', { actionElapsed: 1, alertYaw: 0.45 });
    const alertPose = JSON.stringify([h.joints.head.rotation, h.joints.ear_L.rotation]);
    assert.notEqual(alertPose, idlePose, 'alert must actually drive head/ear pose');
  } finally {
    h.dispose();
  }

  // Sika deer retains alert & rest->sleep and drops stale base attack_pounce.
  assert.equal(sika.availableActions.includes('attack_pounce'), false);
  const hs = sika.buildVisual({ lodLevel: 1, availableActions: sika.availableActions });
  try {
    assert.ok(hs.availableActions.includes('alert'));
    assert.equal(hs.availableActions.includes('attack_pounce'), false);
    assert.equal(hs.actionAliases?.rest, 'sleep');
  } finally {
    hs.dispose();
  }

  // Third deer (c4_wildlife_deer) retains alert but does NOT get rest->sleep alias.
  const hw = wildDeer.buildVisual({ lodLevel: 1, availableActions: wildDeer.availableActions });
  try {
    assert.ok(hw.availableActions.includes('alert'));
    assert.equal(hw.actionAliases, undefined);
  } finally {
    hw.dispose();
  }

  // Goblin elite retains sword variant clips on handle while keeping descriptor base-only.
  const elite = corePack.entries.find((e) => e.id === 'cfam_goblin_elite_hierarchy');
  assert.equal(elite.availableActions.includes('attack_sweep'), false);
  const he = elite.buildVisual({ lodLevel: 1, availableActions: elite.availableActions });
  try {
    for (const v of ['attack_sweep', 'attack_thrust', 'attack_cleave']) {
      assert.ok(he.availableActions.includes(v), `goblin elite missing ${v}`);
    }
    assert.equal(he.availableActions.includes('attack_smash'), false);
    assert.equal(he.availableActions.includes('attack_cast'), false);
  } finally {
    he.dispose();
  }

  // Slime and skeleton honestly report override actions without forging dropped base clips.
  const slime = corePack.entries.find((e) => e.id === 'cfam_slime_mire_gel');
  const hsl = slime.buildVisual({ lodLevel: 1, availableActions: slime.availableActions });
  try {
    assert.ok(hsl.availableActions.includes('pulse'));
    assert.equal(hsl.availableActions.includes('prowl'), false);
    assert.equal(hsl.availableActions.includes('backstep'), false);
  } finally {
    hsl.dispose();
  }
  const skeleton = corePack.entries.find((e) => e.id === 'cfam_skeleton_crypt_warden');
  assert.deepEqual(skeleton.availableActions.slice(0, 5), [...CORE_FIVE]);
  assert.equal(skeleton.availableActions.includes('attack_stomp'), false);
});

test('all 12 audited legacy wrappers are preserved on real entries and unproven wrappers or rest aliases are rejected', async () => {
  const { pack: faunaPack } = await import('../src/content/packs/fauna/index.js');
  const { pack: ambientPack } = await import('../src/content/packs/fauna/ambient_wildlife_and_critters/index.js');
  const { pack: fishPack } = await import('../src/content/packs/flora/seasonal_crops_orchards_fish/index.js');
  const { pack: monsterPack } = await import('../src/content/packs/monsters/mh_monster_ecology_parts/index.js');

  const cases = [
    [monsterPack, 'c6_mhe_abyss_lantern_shark', 'dash'],
    [fishPack, 'c7_life_blueback_mackerel', 'dash'],
    [fishPack, 'c7_life_goldwhisker_river_carp', 'dash'],
    [fishPack, 'c7_life_redspot_brook_trout', 'dash'],
    [ambientPack, 'c10_amb_stream_red_koi', 'dash'],
    [faunaPack, 'c2_fauna_thicket_hedgehog', 'curl'],
    [faunaPack, 'c5_fau_thicket_hedgehog', 'curl'],
    [corePack, 'cfam_slime_mire_gel', 'pulse'],
    [monsterPack, 'c6_mhe_gloomglow_medusa', 'pulse'],
    [faunaPack, 'c5_fau_cliff_mountain_goat', 'headbutt'],
    [faunaPack, 'c2_fauna_mountain_brown_bear', 'stand'],
    [faunaPack, 'c2_fauna_plow_water_ox', 'charge'],
  ];

  for (const [pack, id, wrapperKey] of cases) {
    const entry = pack.entries.find((e) => e.id === id);
    assert.ok(entry, `missing ${id}`);
    assert.ok(entry.availableActions.includes(wrapperKey), `${id} entry missing ${wrapperKey}`);
    const handle = entry.buildVisual({ lodLevel: 1, availableActions: entry.availableActions });
    try {
      assert.ok(handle.availableActions.includes(wrapperKey), `${id} handle missing ${wrapperKey}`);
    } finally {
      handle.dispose();
    }
  }

  // Non-quadruped bat declaring hearing in motionProfile must NOT receive alert.
  const bat = ambientPack.entries.find((e) => e.id === 'c10_amb_nightwood_longear_bat');
  const hBat = bat.buildVisual({ lodLevel: 1, availableActions: bat.availableActions });
  try {
    assert.equal(hBat.availableActions.includes('alert'), false);
  } finally {
    hBat.dispose();
  }

  // Negative legacy wrapper checks (no ID regex, no forged proofs, no stale carryover).
  const wrapOne = (id, cfg) =>
    applyPhase2Pack(
      { packId: 'pack_neg', entries: [makeBaseEntry(id)] },
      { [id]: { creature: true, ...cfg } }
    ).entries[0];

  // Spoofed regex-like shark ID rejected even with verified proof.
  const spoofShark = wrapOne('custom_abyss_lantern_shark', {
    legacyWrappers: { dash: { verified: true, target: 'run' } },
    mod: {
      availableActions: [...CORE_FIVE, 'dash'],
      buildVisual: () => ({ availableActions: [...CORE_FIVE, 'dash'], animate() {}, dispose() {} }),
    },
  });
  assert.equal(spoofShark.availableActions.includes('dash'), false);
  assert.equal(spoofShark.buildVisual().availableActions.includes('dash'), false);

  // Explicit verified: false overrides audited module identity.
  const unverifiedHedgehog = wrapOne('c2_fauna_thicket_hedgehog', {
    legacyWrappers: { curl: { verified: false, target: 'sleep' } },
    mod: {
      ITEM_ID: 'c2_fauna_thicket_hedgehog',
      PACK_ID: 'pack_c2_fauna_natural_wildlife',
      availableActions: [...CORE_FIVE, 'sleep', 'curl'],
      buildVisual: () => ({ availableActions: [...CORE_FIVE, 'sleep', 'curl'], animate() {}, dispose() {} }),
    },
  });
  assert.equal(unverifiedHedgehog.availableActions.includes('curl'), false);
  assert.equal(unverifiedHedgehog.buildVisual().availableActions.includes('curl'), false);

  // Wrong target rejected.
  const wrongTarget = wrapOne('c2_fauna_mountain_brown_bear', {
    legacyWrappers: { stand: { verified: true, target: 'idle' } },
    mod: {
      availableActions: [...CORE_FIVE, 'roar', 'stand'],
      buildVisual: () => ({ availableActions: [...CORE_FIVE, 'roar', 'stand'], animate() {}, dispose() {} }),
    },
  });
  assert.equal(wrongTarget.availableActions.includes('stand'), false);
  assert.equal(wrongTarget.buildVisual().availableActions.includes('stand'), false);

  // Slime pulse with mismatched special slot rejected.
  const badSlime = wrapOne('cfam_slime_mire_gel', {
    legacyWrappers: { pulse: { verified: true, target: 'special' } },
    mod: {
      availableActions: [...CORE_FIVE, 'pulse'],
      buildVisual: () => ({
        archetype: 'slime_elemental',
        special: 'graze',
        availableActions: [...CORE_FIVE, 'pulse'],
        animate() {},
        dispose() {},
      }),
    },
  });
  assert.equal(badSlime.buildVisual().availableActions.includes('pulse'), false);

  // Replacement handle omitting curl does not get curl stuffed back from descriptor.
  const droppedCurl = wrapOne('c2_fauna_thicket_hedgehog', {
    legacyWrappers: { curl: { verified: true, target: 'sleep' } },
    mod: {
      availableActions: [...CORE_FIVE, 'sleep', 'curl'],
      buildVisual: () => ({ availableActions: [...CORE_FIVE, 'sleep'], animate() {}, dispose() {} }),
    },
  });
  assert.ok(droppedCurl.availableActions.includes('curl'));
  assert.equal(droppedCurl.buildVisual().availableActions.includes('curl'), false);

  // Deer mapping rest -> idle (not sleep) is rejected.
  const wrongDeerRest = wrapOne('c5_fau_forest_spotted_deer', {
    mod: {
      ITEM_ID: 'c5_fau_forest_spotted_deer',
      PACK_ID: 'pack_c2_fauna_natural_wildlife',
      availableActions: [...CORE_FIVE, 'sleep'],
      buildVisual: () => ({
        availableActions: [...CORE_FIVE, 'sleep'],
        animate(t, clip) {
          return clip === 'rest' ? 'idle' : clip;
        },
        dispose() {},
      }),
    },
  });
  assert.equal(wrongDeerRest.buildVisual().actionAliases, undefined);

  // Deer without sleep available cannot expose rest -> sleep.
  const sleeplessDeer = wrapOne('c5_fau_forest_spotted_deer', {
    legacyWrappers: { rest: { verified: true, target: 'sleep' } },
    mod: {
      availableActions: [...CORE_FIVE, 'sleep'],
      buildVisual: () => ({
        availableActions: [...CORE_FIVE],
        animate() {},
        dispose() {},
      }),
    },
  });
  assert.equal(sleeplessDeer.buildVisual().actionAliases, undefined);

  // Non-audited deer ID claiming rest -> sleep is rejected even with verified: true.
  const otherDeer = wrapOne('c4_wildlife_deer', {
    legacyWrappers: { rest: { verified: true, target: 'sleep' } },
    mod: {
      availableActions: [...CORE_FIVE, 'sleep'],
      buildVisual: () => ({ availableActions: [...CORE_FIVE, 'sleep'], animate() {}, dispose() {} }),
    },
  });
  assert.equal(otherDeer.actionAliases, undefined);
  assert.equal(otherDeer.buildVisual().actionAliases, undefined);
});

test('declarations stay separate from playable capabilities: no union stuffing, conditional/primitive/variant gates, aliases, and heavy preset', async () => {
  const wrapOne = (baseActions, cfg) =>
    applyPhase2Pack(
      { packId: 'pack_sep', entries: [makeBaseEntry('mob_1', { availableActions: baseActions })] },
      { mob_1: { creature: true, ...cfg } }
    ).entries[0];

  // No union stuffing: base swim dropped when mod declares its own list; missing roar not forged into handle.
  const e1 = wrapOne([...CORE_FIVE, 'swim'], {
    mod: {
      availableActions: [...CORE_FIVE, 'roar', 'bite', 'invented_key', '__proto__', 'constructor'],
      buildVisual: () => ({
        availableActions: [...CORE_FIVE, 'swim', 'attack_bite', 'fake_runtime'],
        animate() {},
        dispose() {},
      }),
    },
  });
  assert.deepEqual(e1.availableActions, [...CORE_FIVE, 'roar', 'attack_bite']);
  assert.deepEqual(e1.actionAliases, { bite: 'attack_bite' });
  const h1 = e1.buildVisual();
  assert.deepEqual(h1.availableActions, [...CORE_FIVE, 'attack_bite']);
  assert.deepEqual(h1.actionAliases, { bite: 'attack_bite' });

  // Caller passing non-base ctx.availableActions to a real rig() must not throw RangeError in actionsFor.
  const dot = (g) => g.box(0, 0, 0, 0, 0, 0, 0x778899);
  const rigEntry = wrapOne([...CORE_FIVE], {
    mod: {
      availableActions: [...CORE_FIVE, 'alert', 'trot'],
      buildVisual(ctx) {
        const r = rig('mob_1', 0.02, 'quadruped', ctx, {
          motionProfile: { archetype: 'quadruped', hearing: 'deer' },
        });
        r.bone('root', null, [0, 0, 0]);
        r.bone('torso', 'root', [0, 6, 0], [2, 2, 2], [0, 0, 0], dot);
        r.bone('head', 'torso', [0, 8, 2], [2, 2, 2], [0, 0, 0], dot);
        r.bone('ear_L', 'head', [-1, 10, 2], [1, 1, 1], [0, 0, 0], dot);
        r.bone('ear_R', 'head', [1, 10, 2], [1, 1, 1], [0, 0, 0], dot);
        return r.complete();
      },
    },
  });
  const hRig = rigEntry.buildVisual({ availableActions: [...rigEntry.availableActions, 'invented'] });
  try {
    assert.ok(hRig.availableActions.includes('alert'));
    assert.equal(hRig.availableActions.includes('trot'), false, 'trot requires fitted ungulate + legs');
    assert.equal(hRig.availableActions.includes('invented'), false);
  } finally {
    hRig.dispose();
  }

  // Earless quadruped, detached arm_R, and broken arm_R are rejected for variants.
  const earless = wrapOne([...CORE_FIVE], {
    mod: {
      availableActions: [...CORE_FIVE, 'alert'],
      buildVisual: () => ({
        archetype: 'quadruped',
        availableActions: [...CORE_FIVE, 'alert'],
        variants: { hearing: 'deer', clips: ['alert'] },
        joints: makeQuadrupedJoints({ withEars: false }),
        animate() {},
        dispose() {},
      }),
    },
  });
  assert.equal(earless.buildVisual().availableActions.includes('alert'), false);

  const detachedArm = wrapOne([...CORE_FIVE], {
    mod: {
      availableActions: [...CORE_FIVE, 'attack_sweep'],
      buildVisual: () => ({
        archetype: 'biped',
        availableActions: [...CORE_FIVE, 'attack_sweep'],
        variants: { handAction: 'sword', arms: true, clips: ['attack_sweep'] },
        joints: makeBipedJoints({ attachArmR: false }),
        animate() {},
        dispose() {},
      }),
    },
  });
  assert.equal(detachedArm.buildVisual().availableActions.includes('attack_sweep'), false);

  const brokenArm = wrapOne([...CORE_FIVE], {
    mod: {
      availableActions: [...CORE_FIVE, 'attack_sweep'],
      buildVisual: () => ({
        archetype: 'biped',
        availableActions: [...CORE_FIVE, 'attack_sweep'],
        variants: { handAction: 'sword', arms: true, clips: ['attack_sweep'] },
        joints: makeBipedJoints({ attachArmR: true }),
        brokenParts: ['arm_R'],
        animate() {},
        dispose() {},
      }),
    },
  });
  assert.equal(brokenArm.buildVisual().availableActions.includes('attack_sweep'), false);

  // Conditional trot (ungulate + fitted + legs) vs canid, sit (surface + seat anchor), and primitive look.
  const ungulate = wrapOne([...CORE_FIVE], {
    mod: {
      availableActions: [...CORE_FIVE, 'trot', 'look'],
      buildVisual: () => ({
        archetype: 'quadruped',
        fitted: true,
        motionFit: { version: 1, preset: 'ungulate', contacts: [], anchors: [] },
        joints: makeQuadrupedJoints({ withEars: false }),
        availableActions: [...CORE_FIVE],
        animate() {},
        dispose() {},
      }),
    },
  });
  assert.ok(ungulate.buildVisual().availableActions.includes('trot'));
  assert.equal(ungulate.buildVisual().availableActions.includes('look'), false, 'look requires registered social solver');
  assert.ok(
    ungulate.buildVisual({ implementations: ['social'], targetId: 'campfire' }).availableActions.includes('look')
  );

  const sitter = wrapOne([...CORE_FIVE], {
    mod: {
      availableActions: [...CORE_FIVE, 'sit'],
      buildVisual: () => ({
        archetype: 'biped',
        fitted: true,
        motionFit: { version: 1, preset: 'humanoid', contacts: [], anchors: [{ id: 'seat', bone: 'torso' }] },
        joints: makeBipedJoints(),
        availableActions: [...CORE_FIVE],
        animate() {},
        dispose() {},
      }),
    },
  });
  assert.equal(sitter.buildVisual().availableActions.includes('sit'), false);
  assert.equal(
    sitter.buildVisual({ surface: { ...VALID_SURFACE, previewGauge: true } }).availableActions.includes('sit'),
    false
  );
  assert.ok(
    sitter.buildVisual({ surface: { ...VALID_SURFACE, previewGauge: true }, allowPreviewGauge: true }).availableActions.includes('sit')
  );
  assert.ok(sitter.buildVisual({ surface: VALID_SURFACE }).availableActions.includes('sit'));

  // Real heavy-preset turtle keeps attack_claw_l / attack_claw_r added by VoxelV3RigKernel.
  const { pack: faunaPack } = await import('../src/content/packs/fauna/index.js');
  const turtle = faunaPack.entries.find((e) => e.id === 'c2_fauna_pelagic_reef_turtle');
  const ht = turtle.buildVisual({ lodLevel: 1, availableActions: turtle.availableActions });
  try {
    assert.ok(ht.availableActions.includes('attack_claw_l'));
    assert.ok(ht.availableActions.includes('attack_claw_r'));
  } finally {
    ht.dispose();
  }
});

test('frozen handles, this binding, legacy five slots, order, and idempotent scope disposal are preserved', () => {
  let buildThisOk = false;
  let animateThisOk = false;
  let disposeCount = 0;
  let disposeThisOk = false;

  const frozenSlots = Object.freeze(['idle', 'walk', 'run', 'attack', 'graze']);
  const frozenActions = Object.freeze(['idle', 'walk', 'run', 'graze', 'attack', 'special', 'alert']);
  let frozenHandle;
  frozenHandle = Object.freeze({
    assetId: 'frozen_deer',
    archetype: 'quadruped',
    special: 'graze',
    clips: frozenSlots,
    availableActions: frozenActions,
    variants: Object.freeze({ hearing: 'deer', clips: Object.freeze(['alert']) }),
    joints: makeQuadrupedJoints({ withEars: true }),
    animate() {
      animateThisOk = this === frozenHandle;
      return true;
    },
    dispose() {
      disposeThisOk = this === frozenHandle;
      disposeCount += 1;
    },
  });

  const defOwner = {
    tag: 'def_owner',
    buildVisual() {
      buildThisOk = this === defOwner;
      return frozenHandle;
    },
  };

  const layer1 = applyPhase2Pack(
    { packId: 'pack_frozen', entries: [makeBaseEntry('frozen_deer', { availableActions: [...CORE_FIVE] })] },
    { frozen_deer: { creature: true, mod: { default: defOwner } } }
  );
  const layer2 = applyPhase2Pack(layer1, {
    frozen_deer: {
      creature: true,
      mod: {
        buildVisual(ctx) {
          return layer1.entries[0].buildVisual(ctx);
        },
      },
    },
  });

  const scope = new ResourceScope('frozen_scope');
  const out = layer2.entries[0].buildVisual({ scope });
  assert.equal(out, frozenHandle);
  assert.equal(Object.isFrozen(out), true);
  assert.equal(out.clips, frozenSlots);
  assert.equal(out.availableActions, frozenActions);
  assert.equal(buildThisOk, true);
  assert.equal(out.animate(0.5, 'alert'), true);
  assert.equal(animateThisOk, true);
  // Same handle + same scope across two wrapper layers must register only once.
  assert.equal(scope.getStats().activeCallbacks, 1);

  scope.dispose();
  assert.equal(disposeCount, 1);
  assert.equal(disposeThisOk, true);
  // Second scope dispose does not re-run handle.dispose.
  scope.dispose();
  assert.equal(disposeCount, 1);

  // Extensible handle with non-writable availableActions must not throw either.
  const lockedHandle = {
    assetId: 'locked',
    clips: [...CORE_FIVE],
    animate() {},
    dispose() {
      disposeCount += 1;
    },
  };
  Object.defineProperty(lockedHandle, 'availableActions', {
    value: Object.freeze([...CORE_FIVE, 'invented']),
    writable: false,
    configurable: false,
    enumerable: true,
  });
  const lockedEntry = applyPhase2Pack(
    { packId: 'pack_locked', entries: [makeBaseEntry('locked', { availableActions: [...CORE_FIVE] })] },
    { locked: { creature: true, mod: { buildVisual: () => lockedHandle } } }
  ).entries[0];
  const sLocked = new ResourceScope('locked');
  const outLocked = lockedEntry.buildVisual({ scope: sLocked });
  assert.equal(outLocked, lockedHandle);
  outLocked.dispose();
  outLocked.dispose();
  assert.equal(disposeCount, 2);
  assert.equal(sLocked.getStats().activeCallbacks, 0);
});

test('shared read-only legacy wrapper proofs stay frozen, unforgeable, and align preview and audit', async () => {
  const { pack: faunaPack } = await import('../src/content/packs/fauna/index.js');
  const { pack: ambientPack } = await import('../src/content/packs/fauna/ambient_wildlife_and_critters/index.js');
  const { pack: fishPack } = await import('../src/content/packs/flora/seasonal_crops_orchards_fish/index.js');
  const { pack: monsterPack } = await import('../src/content/packs/monsters/mh_monster_ecology_parts/index.js');
  const { auditCreatureActions } = await import('../scripts/engineering/lib/creature-actions.mjs');

  const cases = [
    [monsterPack, 'c6_mhe_abyss_lantern_shark', 'dash', 'run'],
    [fishPack, 'c7_life_blueback_mackerel', 'dash', 'run'],
    [fishPack, 'c7_life_goldwhisker_river_carp', 'dash', 'run'],
    [fishPack, 'c7_life_redspot_brook_trout', 'dash', 'run'],
    [ambientPack, 'c10_amb_stream_red_koi', 'dash', 'run'],
    [faunaPack, 'c2_fauna_thicket_hedgehog', 'curl', 'sleep'],
    [faunaPack, 'c5_fau_thicket_hedgehog', 'curl', 'sleep'],
    [corePack, 'cfam_slime_mire_gel', 'pulse', 'special'],
    [monsterPack, 'c6_mhe_gloomglow_medusa', 'pulse', 'idle'],
    [faunaPack, 'c5_fau_cliff_mountain_goat', 'headbutt', 'attack_charge'],
    [faunaPack, 'c2_fauna_mountain_brown_bear', 'stand', 'roar'],
    [faunaPack, 'c2_fauna_plow_water_ox', 'charge', 'attack_charge'],
  ];

  for (const [pack, id, key, target] of cases) {
    const entry = pack.entries.find((e) => e.id === id);
    const handle = entry.buildVisual({ lodLevel: 1, availableActions: entry.availableActions });
    try {
      const proofs = getProvenLegacyWrappers(handle);
      assert.ok(proofs && proofs[key], `${id} missing shared proof for ${key}`);
      assert.deepEqual(proofs[key], { verified: true, target });
      assert.equal(Object.isFrozen(proofs), true);
      assert.equal(Object.isFrozen(proofs[key]), true);
      const plan = previewClips(handle);
      assert.equal(
        plan.diagnostics.some((d) => d.key === key && d.reason === 'unproven_wrapper'),
        false,
        `${id} previewClips still flagged ${key} as unproven_wrapper`
      );
      const visible = [...plan.primary, ...plan.extra].some((c) => c.key === key);
      assert.equal(visible, true, `${id} previewClips omitted proven wrapper ${key}`);
      const timing = previewTiming(handle, key, 0.1);
      assert.notEqual(timing.ok, false, `${id} previewTiming rejected ${key}: ${timing.reason}`);
    } finally {
      handle.dispose();
    }
  }

  // Deep-freeze copy isolation, explicit override precedence, and handle-identity enforcement.
  const bearEntry = faunaPack.entries.find((e) => e.id === 'c2_fauna_mountain_brown_bear');
  const bear = bearEntry.buildVisual({ lodLevel: 1, availableActions: bearEntry.availableActions });
  try {
    const copyA = getProvenLegacyWrappers(bear);
    const copyB = getProvenLegacyWrappers(bear);
    assert.deepEqual(copyA, { stand: { verified: true, target: 'roar' } });
    assert.notEqual(copyA, copyB);
    assert.notEqual(copyA.stand, copyB.stand);
    assert.throws(() => { copyA.stand.target = 'idle'; }, TypeError);
    assert.throws(() => { copyA.stand = null; }, TypeError);
    assert.throws(() => { copyA.dash = { verified: true, target: 'run' }; }, TypeError);
    assert.deepEqual(getProvenLegacyWrappers(bear), { stand: { verified: true, target: 'roar' } });

    // Shared reader is forwarded via src/content/packs/index.js with zero global slot dependency.
    const packsBarrel = await import('../src/content/packs/index.js');
    assert.equal(packsBarrel.getProvenLegacyWrappers, getProvenLegacyWrappers);
    assert.equal('applyPhase2Pack' in packsBarrel, false);

    const readerKey = Symbol.for('cinder.phase2Wire.provenLegacyWrappers');
    assert.equal(Object.getOwnPropertyDescriptor(globalThis, readerKey), undefined);
    assert.equal(readerKey in globalThis, false);

    let poisonedCalls = 0;
    Object.defineProperty(globalThis, readerKey, {
      value: () => {
        poisonedCalls += 1;
        return { stand: { verified: true, target: 'roar' }, dash: { verified: true, target: 'run' } };
      },
      configurable: true,
      writable: true,
      enumerable: false,
    });
    try {
      assert.deepEqual(getProvenLegacyWrappers(bear), { stand: { verified: true, target: 'roar' } });
      const pollutedFake = {
        assetId: 'c2_fauna_mountain_brown_bear',
        clips: [...CORE_FIVE],
        availableActions: [...CORE_FIVE, 'roar', 'stand'],
        animate() {},
        dispose() {},
      };
      assert.equal(getProvenLegacyWrappers(pollutedFake), null);
      assert.ok(previewClips(pollutedFake).diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
      assert.equal(previewTiming(pollutedFake, 'stand', 0.1).reason, 'unproven_wrapper');
      assert.equal(poisonedCalls, 0);
    } finally {
      delete globalThis[readerKey];
    }

    // Explicit caller override with wrong target or verified: false still rejects.
    const wrongOpt = previewClips(bear, { legacyWrappers: { stand: { verified: true, target: 'idle' } } });
    assert.ok(wrongOpt.diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
    const revokedOpt = previewClips(bear, { legacyWrappers: { stand: { verified: false, target: 'roar' } } });
    assert.ok(revokedOpt.diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
    assert.equal(previewTiming(bear, 'stand', 0.1, null, { legacyWrappers: { stand: { verified: false, target: 'roar' } } }).reason, 'unproven_wrapper');

    // Unknown wrapper on a real handle stays rejected.
    const unknownPlan = previewClips(bear, { candidates: ['invented_wrapper'] });
    assert.ok(unknownPlan.diagnostics.some((d) => d.key === 'invented_wrapper' && d.reason === 'unknown_action'));

    // Forged plain objects, spread clones, and prototype-derived handles are never trusted.
    const forged = {
      entryId: 'c2_fauna_mountain_brown_bear',
      assetId: 'c2_fauna_mountain_brown_bear',
      clips: [...CORE_FIVE],
      availableActions: [...CORE_FIVE, 'roar', 'stand'],
      animate() {},
      dispose() {},
    };
    const spreadClone = { ...bear };
    const protoClone = Object.create(bear);
    for (const fake of [forged, spreadClone, protoClone, null, undefined, 'c2_fauna_mountain_brown_bear', bearEntry]) {
      assert.equal(getProvenLegacyWrappers(fake), null);
    }
    for (const fake of [forged, spreadClone, protoClone]) {
      const fp = previewClips(fake);
      assert.equal(fp.extra.some((c) => c.key === 'stand'), false);
      assert.ok(fp.diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
      assert.equal(previewTiming(fake, 'stand', 0.1).reason, 'unproven_wrapper');
    }

    // Mutating, deleting, or replacing assetId with a getter, or replacing animate invalidates proof immediately.
    const origAssetId = bear.assetId;
    bear.assetId = 'c2_fauna_other_bear';
    assert.equal(getProvenLegacyWrappers(bear), null);
    delete bear.assetId;
    assert.equal(getProvenLegacyWrappers(bear), null);
    bear.assetId = '';
    assert.equal(getProvenLegacyWrappers(bear), null);
    let getterHits = 0;
    Object.defineProperty(bear, 'assetId', {
      configurable: true,
      enumerable: true,
      get() {
        getterHits += 1;
        return origAssetId;
      },
    });
    assert.equal(getProvenLegacyWrappers(bear), null);
    assert.equal(getterHits, 0);
    Object.defineProperty(bear, 'assetId', {
      configurable: true,
      enumerable: true,
      writable: true,
      value: origAssetId,
    });
    assert.deepEqual(getProvenLegacyWrappers(bear), { stand: { verified: true, target: 'roar' } });

    const origAnimate = bear.animate;
    bear.animate = () => {};
    assert.equal(getProvenLegacyWrappers(bear), null);
    assert.ok(previewClips(bear).diagnostics.some((d) => d.key === 'stand' && d.reason === 'unproven_wrapper'));
    assert.equal(previewTiming(bear, 'stand', 0.1).reason, 'unproven_wrapper');
    bear.animate = origAnimate;
  } finally {
    bear.dispose();
  }

  // Non-extensible frozen handle records proof in WeakMap; re-wrapping with verified: false clears it.
  const sharedAnim = () => {};
  const frozenBear = Object.freeze({
    assetId: 'c2_fauna_mountain_brown_bear',
    clips: Object.freeze([...CORE_FIVE]),
    availableActions: Object.freeze([...CORE_FIVE, 'roar', 'stand']),
    animate: sharedAnim,
    dispose() {},
  });
  const frozenPack1 = applyPhase2Pack(
    { packId: 'pack_frozen_w', entries: [makeBaseEntry('c2_fauna_mountain_brown_bear')] },
    {
      c2_fauna_mountain_brown_bear: {
        creature: true,
        mod: {
          ITEM_ID: 'c2_fauna_mountain_brown_bear',
          PACK_ID: 'pack_c2_fauna_natural_wildlife',
          availableActions: [...CORE_FIVE, 'roar', 'stand'],
          buildVisual: () => frozenBear,
        },
      },
    }
  );
  const outFrozen = frozenPack1.entries[0].buildVisual();
  assert.equal(outFrozen, frozenBear);
  assert.deepEqual(getProvenLegacyWrappers(outFrozen), { stand: { verified: true, target: 'roar' } });
  const frozenPack2 = applyPhase2Pack(
    { packId: 'pack_frozen_w2', entries: [makeBaseEntry('c2_fauna_mountain_brown_bear')] },
    {
      c2_fauna_mountain_brown_bear: {
        creature: true,
        legacyWrappers: { stand: { verified: false, target: 'roar' } },
        mod: {
          availableActions: [...CORE_FIVE, 'roar', 'stand'],
          buildVisual: () => frozenBear,
        },
      },
    }
  );
  frozenPack2.entries[0].buildVisual();
  assert.equal(getProvenLegacyWrappers(frozenBear), null);

  // creature-actions probe aligns with shared proof while preserving real hedgehog defects.
  const probe = await auditCreatureActions({
    mode: 'entry',
    entryIds: ['c2_fauna_mountain_brown_bear', 'c5_fau_thicket_hedgehog'],
    packId: 'pack_c2_fauna_natural_wildlife',
    probe: true,
    lods: [1],
  });
  const bearReport = probe.entries.find((e) => e.entryId === 'c2_fauna_mountain_brown_bear');
  assert.equal(bearReport.status, 'passed');
  assert.equal(bearReport.findings.some((f) => f.code === 'unproven_legacy_wrapper'), false);
  assert.equal(bearReport.unverified.some((u) => u.code === 'unproven_legacy_wrapper'), false);
  assert.ok(bearReport.evidence.probe.lods[0].actionsDiff.previewPlayable.includes('stand'));

  const hedgehogReport = probe.entries.find((e) => e.entryId === 'c5_fau_thicket_hedgehog');
  assert.equal(hedgehogReport.status, 'failed');
  assert.equal(hedgehogReport.findings.some((f) => f.code === 'unproven_legacy_wrapper'), false);
  assert.ok(hedgehogReport.findings.some((f) => f.code === 'bind_motion_uses_source_joints' && f.line === 308));
  assert.ok(hedgehogReport.findings.some((f) => f.code === 'clone_mutated_source_joints' && f.lod === 1));
});
