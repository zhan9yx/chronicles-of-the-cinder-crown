import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { compileAssetRoutes } from '../src/core/asset_runtime/AssetRoutes.js';
import { validateAssetPackDescriptor } from '../src/contracts/validators.js';
import {
  ArticulatedCreatureSculptBase,
  WorldContentRegistry,
} from '../src/registry/PolymorphicBaseClasses.js';
import { PackRegistry, validateManifest } from '../src/content/packs/PackRegistry.js';
import { PackLoader, registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { checkFamilyModel } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { declaredLooks, familyCoverage } from '../src/core/creature_motion/FamilyCoverage.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import { readSocketBindings } from '../src/core/creature_motion/SocketBindings.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import { pack as corePack } from '../src/content/packs/fauna/creature_families_core/index.js';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import { probeEntry, auditCatalog } from '../scripts/engineering/lib/atomic-audit.mjs';
import { measure } from '../scripts/engineering/lib/v3-measure.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACKS_DIR = path.join(REPO_ROOT, 'src/content/packs');
const EXP_DIR = path.join(PACKS_DIR, 'fauna/creature_families_expansion');
const MANIFEST_PATH = path.join(PACKS_DIR, 'manifest.json');
const TARGET_PACK_ID = 'pack_fauna_creature_families_expansion';

const EXPECTED_PAIR_FAMILIES = Object.freeze([
  'antfolk',
  'bandit',
  'boarfolk',
  'dragonkin',
  'dryad',
  'fire_elemental',
  'ghost',
  'ghoul',
  'giant_rat',
  'goatman',
  'griffin',
  'harpy',
  'ice_elemental',
  'man_eating_plant',
  'snow_leopard',
  'treant',
  'troll',
  'vampire',
  'werewolf',
]);

const BASE_ONLY_FAMILIES = Object.freeze(['crow', 'wind_sprite']);

const EXPECTED_FAMILIES = Object.freeze([...EXPECTED_PAIR_FAMILIES, ...BASE_ONLY_FAMILIES].sort());

const EXPECTED_IDS = Object.freeze([
  ...EXPECTED_PAIR_FAMILIES.flatMap((id) => [`cfam_${id}_base`, `cfam_${id}_elite`]),
  ...BASE_ONLY_FAMILIES.map((id) => `cfam_${id}_base`),
]);

const PENDING_FAMILY_IDS = Object.freeze([]);
const ALL_IDS = Object.freeze([...EXPECTED_IDS, ...PENDING_FAMILY_IDS]);
const BASE_ONLY_FILES = Object.freeze(['fam_crow.js', 'fam_wind_sprite.js']);

const EXPECTED_EXPORTS = Object.freeze([
  'ENTRIES',
  'NINE_CANONICAL_POLITY_IDS',
  'PACK_ID',
  'VARIANT_MATRICES',
  'default',
  'entries',
  'pack',
]);

// Retained for the isolated legacy failure fixture in the final test below.
const ARRAY_SOCKET_ELITES = Object.freeze([
  'cfam_boarfolk_elite',
  'cfam_ghost_elite',
  'cfam_goatman_elite',
  'cfam_harpy_elite',
  'cfam_ice_elemental_elite',
  'cfam_man_eating_plant_elite',
  'cfam_snow_leopard_elite',
  'cfam_treant_elite',
  'cfam_troll_elite',
  'cfam_werewolf_elite',
]);

function countMeshesDuring(fn) {
  const orig = VoxelCraftGrid.prototype.meshWithBakedAO;
  let count = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function wrappedMesh(...args) {
    count += 1;
    return orig.apply(this, args);
  };
  try {
    const value = fn();
    if (value && typeof value.then === 'function') {
      return value.then(
        (resolved) => {
          VoxelCraftGrid.prototype.meshWithBakedAO = orig;
          return { value: resolved, count };
        },
        (err) => {
          VoxelCraftGrid.prototype.meshWithBakedAO = orig;
          throw err;
        }
      );
    }
    VoxelCraftGrid.prototype.meshWithBakedAO = orig;
    return { value, count };
  } catch (err) {
    VoxelCraftGrid.prototype.meshWithBakedAO = orig;
    throw err;
  }
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

function buildSkeletonGroup(rootBone) {
  const group = new THREE.Group();
  const walk = (joint, parent) => {
    const node = new THREE.Group();
    node.name = joint.name;
    node.position.set(joint.position.x, joint.position.y, joint.position.z);
    node.rotation.set(joint.rotation.x, joint.rotation.y, joint.rotation.z);
    parent.add(node);
    for (const child of joint.children) walk(child, node);
  };
  walk(rootBone, group);
  return group;
}

function snapshotPose(handle) {
  return Object.values(handle.joints).flatMap((n) => [
    n.rotation.x,
    n.rotation.y,
    n.rotation.z,
    n.position.x,
    n.position.y,
    n.position.z,
  ]);
}

function maxPoseDiff(a, b) {
  let peak = 0;
  for (let i = 0; i < a.length; i += 1) {
    const d = Math.abs(a[i] - b[i]);
    if (d > peak) peak = d;
  }
  return peak;
}

function evaluateExpansionAdmission(report) {
  const blockers = [];
  if (report.descriptorErrors > 0) blockers.push(`descriptor_errors:${report.descriptorErrors}`);
  if (report.staticErrors > 0) blockers.push(`static_errors:${report.staticErrors}`);
  if (report.missingLooks > 0) blockers.push(`missing_looks:${report.missingLooks}`);
  if (report.coverageGaps > 0) blockers.push(`coverage_gaps:${report.coverageGaps}`);
  if (report.checkFamilyModelFailures.length > 0) {
    blockers.push(`check_family_model:${report.checkFamilyModelFailures.length}`);
  }
  if (report.lookBuildFailures.length > 0) {
    blockers.push(`look_build_failures:${report.lookBuildFailures.length}`);
  }
  if (report.reversedOralCalls.length > 0) {
    blockers.push(`reversed_oral_calls:${report.reversedOralCalls.length}`);
  }
  if (report.mountFailures.length > 0) {
    blockers.push(`family_visuals_mount:${report.mountFailures.length}`);
  }
  if (report.invalidClipSlots.length > 0) {
    blockers.push(`invalid_clip_slots:${report.invalidClipSlots.length}`);
  }
  if ((report.invalidLiveSocketIds?.length ?? 0) > 0) {
    blockers.push(`invalid_live_sockets:${report.invalidLiveSocketIds.length}`);
  }
  if (report.deadSpecialClips.length > 0) {
    blockers.push(`dead_special_clips:${report.deadSpecialClips.length}`);
  }
  if (report.measureP0Entries.length > 0) {
    blockers.push(`measure_p0_entries:${report.measureP0Entries.length}`);
  }
  if (report.catalogCollisions.length > 0) {
    blockers.push(`catalog_collisions:${report.catalogCollisions.length}`);
  }
  return { admitted: blockers.length === 0, blockers };
}

const { value: expMod, count: importMeshCount } = await countMeshesDuring(() =>
  import(pathToFileURL(path.join(EXP_DIR, 'index.js')).href)
);
const { pack, ENTRIES, entries, PACK_ID, VARIANT_MATRICES } = expMod;
const FAMILY_ENTRIES = ENTRIES.filter((e) => e.creatureFamily !== undefined);

test('zero top-level mesh building, frozen export surface, static hygiene, and descriptor parity', async () => {
  assert.equal(importMeshCount, 0, 'importing expansion pack index.js must not build meshes');
  assert.deepEqual(Object.keys(expMod).sort(), [...EXPECTED_EXPORTS]);
  assert.equal(PACK_ID, TARGET_PACK_ID);
  assert.equal(pack.packId, TARGET_PACK_ID);
  assert.equal(entries, ENTRIES);
  assert.equal(pack.entries, ENTRIES);
  assert.equal(ENTRIES.length, 40);
  assert.deepEqual(
    ENTRIES.map((e) => e.id).sort(),
    [...ALL_IDS].sort()
  );
  assert.deepEqual(FAMILY_ENTRIES.map((e) => e.id).sort(), [...EXPECTED_IDS].sort());
  assert.equal(PENDING_FAMILY_IDS.length, 0);
  for (const id of BASE_ONLY_FAMILIES) {
    const e = ENTRIES.find((x) => x.id === `cfam_${id}_base`);
    assert.equal(e.creatureFamily?.id, id, `cfam_${id}_base must bind live to creatureFamily`);
    assert.equal(e.pendingCreatureFamily, undefined, `cfam_${id}_base must not stay parked`);
    assert.ok(families.byCard[id], `${id} family card must be registered in FamilyCatalog`);
  }

  const uniqueRecipes = new Set(ENTRIES.map((e) => e.iconRecipe?.recipeId).filter(Boolean));
  assert.equal(uniqueRecipes.size, 40, 'all 40 expansion entries must have unique iconRecipe.recipeId');
  assert.deepEqual(Object.keys(VARIANT_MATRICES).sort(), [...ALL_IDS].sort());

  const descVal = validateAssetPackDescriptor(pack);
  assert.equal(descVal.ok, true, `descriptor validation errors: ${JSON.stringify(descVal.errors)}`);

  const allFiles = fs.readdirSync(EXP_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.equal(allFiles.length, 41, 'expected index.js plus 40 family modules');
  for (const file of BASE_ONLY_FILES) assert.ok(allFiles.includes(file), file);
  for (const file of allFiles) {
    const rel = `fauna/creature_families_expansion/${file}`;
    const src = fs.readFileSync(path.join(EXP_DIR, file), 'utf8');
    const errs = auditPackJsSource(src, rel, {
      repoRoot: REPO_ROOT,
      repoRelPath: `src/content/packs/${rel}`,
    });
    assert.deepEqual(errs, [], `auditPackJsSource failed on ${file}: ${JSON.stringify(errs)}`);
    const stripped = stripComments(src);
    assert.equal(
      /\bmouth\.(upper|lower)\s*\(\s*loft\s*\)/.test(stripped),
      false,
      `${file} must not retain reversed mouth.upper(loft) / mouth.lower(loft) calls`
    );
  }

  for (const id of EXPECTED_IDS) {
    const directFile = path.join(EXP_DIR, `fam_${id.slice(5)}.js`);
    const fallbackFile = path.join(EXP_DIR, `fam_${id.slice(5).replace(/_base$/, '')}.js`);
    const modPath = fs.existsSync(directFile) ? directFile : fallbackFile;
    const rawMod = await import(pathToFileURL(modPath).href);
    assert.equal(rawMod.ASSET_ENTRY.id, id);
    assert.equal(rawMod.ASSET_ENTRY.packId, TARGET_PACK_ID);
    assert.equal(VARIANT_MATRICES[id], rawMod.VARIANT_MATRIX, `${id} VARIANT_MATRIX mismatch`);
  }
});

test('manifest enables expansion pack while isolated disabled override rejects PACK_DISABLED and live registry supports lazy load, dedupe, and disposal', async () => {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const mVal = validateManifest(manifest);
  assert.equal(mVal.ok, true, `manifest invalid: ${JSON.stringify(mVal.errors)}`);
  const rec = manifest.packs.find((p) => p.packId === TARGET_PACK_ID);
  assert.ok(rec, 'expansion pack must be registered in manifest.json');
  assert.equal(rec.enabled, true, 'expansion pack must be enabled after resolving all admission blockers');
  assert.equal(rec.domain, pack.domain);
  assert.equal(rec.modulePath, './fauna/creature_families_expansion/index.js');

  const defaultRegistry = new PackRegistry();
  assert.equal(
    packSources(defaultRegistry).some((r) => r.packId === TARGET_PACK_ID),
    true,
    'packSources() must include enabled expansion pack'
  );

  const disabledRegistry = new PackRegistry({
    manifest: { ...manifest, packs: [{ ...rec, enabled: false }] },
    baseUrl: pathToFileURL(path.join(PACKS_DIR, 'PackRegistry.js')).href,
  });
  assert.equal(
    packSources(disabledRegistry).some((r) => r.packId === TARGET_PACK_ID),
    false,
    'packSources() must exclude disabled pack overrides'
  );
  const disabledLoader = new PackLoader({ registry: disabledRegistry });
  try {
    await assert.rejects(
      () => disabledLoader.loadPack(TARGET_PACK_ID),
      (err) => err?.code === 'PACK_DISABLED'
    );
  } finally {
    disabledLoader.dispose();
  }

  const loader = new PackLoader({ registry: defaultRegistry });
  try {
    const { value: pair, count: loadMeshes } = await countMeshesDuring(() =>
      Promise.all([loader.loadPack(TARGET_PACK_ID), loader.loadPack(TARGET_PACK_ID)])
    );
    assert.equal(loadMeshes, 0, 'lazy PackLoader.loadPack must not build visual meshes');
    assert.equal(pair[0], pair[1], 'concurrent loadPack calls must deduplicate');
    const loadedRec = pair[0];
    assert.equal(loadedRec.entries.length, 40);
    assert.equal(loadedRec.loaded.instances.length, 40);
    assert.equal(loadedRec.loaded.disposed, false);
    assert.ok(loadedRec.loaded.instances.every((i) => i instanceof ArticulatedCreatureSculptBase));

    const contentRegistry = new WorldContentRegistry();
    const { value: regRes, count: regMeshes } = countMeshesDuring(() =>
      registerIntoWorldContentRegistry(loadedRec, contentRegistry)
    );
    assert.equal(regMeshes, 0, 'registerIntoWorldContentRegistry must not build visual meshes');
    assert.equal(regRes.registeredCount, 40);

    assert.equal(loader.unloadPack(TARGET_PACK_ID), true);
    assert.equal(loadedRec.loaded.disposed, true);
    assert.equal(loadedRec.scope.disposed, true);
    assert.equal(loader.unloadPack(TARGET_PACK_ID), false);
    loadedRec.loaded.dispose();

    const reloaded = await loader.loadPack(TARGET_PACK_ID);
    assert.notEqual(reloaded, loadedRec);
    assert.equal(reloaded.loaded.disposed, false);
    reloaded.dispose();
    assert.equal(reloaded.loaded.disposed, true);
    reloaded.dispose();
  } finally {
    loader.dispose();
  }
});

test('aggregation adapter normalizes build/buildVisual/createInstance, scope cleanup, and load rollback on all 40 entries', async () => {
  for (const entry of ENTRIES) {
    const { value: inst, count: instMeshes } = countMeshesDuring(() => entry.createInstance());
    assert.equal(instMeshes, 0, `${entry.id} createInstance() must not build meshes`);
    assert.ok(inst instanceof ArticulatedCreatureSculptBase, `${entry.id} createInstance must return ArticulatedCreatureSculptBase`);
    assert.equal(inst.id, entry.id);

    const rigHandle = inst.buildRigFn(null, inst.voxelSize, 0);
    assert.equal(rigHandle.assetId, entry.id);
    assert.equal(typeof rigHandle.dispose, 'function');
    rigHandle.dispose();
    rigHandle.dispose();

    for (const mode of ['buildVisual', 'build_id_ctx', 'build_ctx']) {
      const scope = new ResourceScope(`adapter_${entry.id}_${mode}`);
      const frozenCtx = Object.freeze({ lodLevel: 1, scope });
      const handle =
        mode === 'buildVisual'
          ? entry.buildVisual(frozenCtx)
          : mode === 'build_id_ctx'
            ? entry.build(entry.id, frozenCtx)
            : entry.build(frozenCtx);
      assert.equal(handle.assetId, entry.id, `${entry.id} ${mode} assetId`);
      assert.equal(scope.getStats().activeCallbacks, 1, `${entry.id} ${mode} single scope callback`);
      assert.equal(handle.disposed, false);
      handle.dispose();
      assert.equal(handle.disposed, true);
      assert.equal(scope.getStats().activeCallbacks, 0, `${entry.id} ${mode} cancels scope callback`);
      handle.dispose();
      scope.dispose();
    }

    const deadScope = new ResourceScope(`dead_${entry.id}`);
    deadScope.dispose();
    const deadHandle = entry.buildVisual({ lodLevel: 1, scope: deadScope });
    assert.equal(deadHandle.assetId, entry.id);
    deadHandle.dispose();
    assert.equal(deadHandle.disposed, true);
  }

  const sample = ENTRIES[0];
  const { count: badIdMeshes } = countMeshesDuring(() => {
    assert.throws(() => sample.build('wrong_asset_id', { lodLevel: 1 }), RangeError);
    assert.throws(() => sample.build('', { lodLevel: 1 }), RangeError);
    assert.throws(() => sample.build(123, { lodLevel: 1 }), RangeError);
    assert.throws(() => sample.build([], { lodLevel: 1 }), RangeError);
    assert.throws(() => sample.buildVisual(null), TypeError);
    assert.throws(() => sample.buildVisual([]), TypeError);
    assert.throws(() => sample.buildVisual('invalid'), TypeError);
  });
  assert.equal(badIdMeshes, 0, 'invalid build/buildVisual arguments must fail before meshing');

  const throwingScope = {
    disposed: false,
    onDispose() {
      throw new Error('scope_attach_failed');
    },
  };
  assert.throws(() => sample.buildVisual({ lodLevel: 1, scope: throwingScope }), /scope_attach_failed/);

  const liveScope = new ResourceScope('pack_load_live');
  const loaded = await pack.load(liveScope);
  assert.equal(loaded.disposed, false);
  assert.equal(liveScope.getStats().activeCallbacks, 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(liveScope.getStats().activeCallbacks, 0);
  loaded.dispose();
  liveScope.dispose();

  const deadPackScope = new ResourceScope('pack_load_dead');
  deadPackScope.dispose();
  const loadedDead = await pack.load(deadPackScope);
  assert.equal(loadedDead.disposed, false);
  loadedDead.dispose();
  assert.equal(loadedDead.disposed, true);

  let disposedFirst = 0;
  await assert.rejects(
    () =>
      pack.load.call({
        entries: [
          {
            id: 'ok_entry',
            createInstance: () => ({
              dispose() {
                disposedFirst += 1;
              },
            }),
          },
          {
            id: 'boom_entry',
            createInstance() {
              throw new Error('partial_load_failure');
            },
          },
        ],
      }),
    /partial_load_failure/
  );
  assert.equal(disposedFirst, 1, 'pack.load must dispose earlier owned instances on partial failure');

  let disposedOnScopeThrow = 0;
  await assert.rejects(
    () =>
      pack.load.call(
        {
          entries: [
            {
              id: 'ok_entry',
              createInstance: () => ({
                dispose() {
                  disposedOnScopeThrow += 1;
                },
              }),
            },
          ],
        },
        throwingScope
      ),
    /scope_attach_failed/
  );
  assert.equal(disposedOnScopeThrow, 1, 'pack.load must dispose owned instances if scope.onDispose throws');

  assert.throws(() => pack.registerInto(null), TypeError);
  assert.throws(() => pack.registerInto('bad'), TypeError);
  assert.equal(pack.registerInto({}), 0);
});

test('21-family coverage hits 472/472 and dropping any entry or required action blocks admission', () => {
  assert.equal(Object.keys(families.byCard).length, 51);
  assert.equal(Object.keys(families.expansion.byCard).length, 21);
  assert.deepEqual(
    [families.camps, families.wild, families.domestic].map((pool) => Object.keys(pool).length),
    [7, 13, 10]
  );

  let covered = 0;
  let missing = 0;
  let gaps = 0;
  for (const [familyId, spec] of Object.entries(families.expansion.byCard)) {
    const cov = familyCoverage(spec, FAMILY_ENTRIES);
    covered += cov.covered.length;
    missing += cov.missing.length;
    gaps += cov.gaps?.length ?? 0;
    assert.equal(cov.missing.length, 0, `${familyId} missing looks`);
    assert.equal(cov.gaps?.length ?? 0, 0, `${familyId} coverage gaps`);
  }
  assert.equal(covered, 472);
  assert.equal(missing, 0);
  assert.equal(gaps, 0);

  for (const omitted of FAMILY_ENTRIES) {
    const spec = families.expansion.byCard[omitted.creatureFamily.id];
    const cov = familyCoverage(
      spec,
      FAMILY_ENTRIES.filter((e) => e.id !== omitted.id)
    );
    assert.ok(cov.missing.length > 0, `omitting ${omitted.id} must produce missing looks`);
  }

  const boar = ENTRIES.find((e) => e.id === 'cfam_boarfolk_base');
  const boarSpec = families.expansion.byCard.boarfolk;
  const requiredAction = boarSpec.availableActions[0];
  const brokenBoar = {
    ...boar,
    availableActions: boar.availableActions.filter((a) => a !== requiredAction),
  };
  const brokenCov = familyCoverage(
    boarSpec,
    FAMILY_ENTRIES.map((e) => (e.id === boar.id ? brokenBoar : e))
  );
  assert.ok(brokenCov.missing.length > 0, 'removing a required action must fail familyCoverage');
  assert.ok((brokenCov.gaps?.length ?? 0) > 0, 'removing a required action must record a coverage gap');

  const h = boar.buildVisual({ lodLevel: 1 });
  try {
    assert.throws(() => checkFamilyModel(boarSpec, brokenBoar, h), TypeError);
    assert.throws(
      () =>
        checkFamilyModel(boarSpec, boar, {
          ...h,
          availableActions: h.availableActions.filter((a) => a !== requiredAction),
        }),
      TypeError
    );
  } finally {
    h.dispose();
  }
});

test('all 40 family-bound entries pass dual-LOD build, checkFamilyModel, bindMotion root invariance, and all 472 reachable looks', () => {
  const checkFamilyModelFailures = [];
  const reversedOralCalls = [];

  for (const entry of FAMILY_ENTRIES) {
    const spec = families.byCard[entry.creatureFamily.id];
    const probed = probeEntry(TARGET_PACK_ID, entry);
    assert.equal(probed.creature, true, `${entry.id} must classify as world creature`);
    assert.equal(probed.route, null, `${entry.id} must not be replaced by another system`);

    const part = creatureVocabulary.partitionActions(entry.availableActions);
    assert.equal(part.ok, true, `${entry.id} invalid declared actions`);
    assert.equal(part.aliases.length, 0, `${entry.id} must not declare alias in availableActions`);
    assert.equal(part.primitives.length, 0, `${entry.id} must not declare primitive in availableActions`);

    const statsByLod = [];
    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`dual_${entry.id}_${lodLevel}`);
      const handle = entry.buildVisual({
        lodLevel,
        scope,
        motionProfile: entry.motionProfile,
        availableActions: entry.availableActions,
      });
      try {
        assert.equal(handle.assetId, entry.id);
        assert.equal(handle.rigSchema, 'voxel_v3_articulated');
        assert.equal(handle.craftTier, 'v3_mastercraft');
        assert.ok(handle.stats.vertexCount > 0, `${entry.id} LOD${lodLevel} vertexCount`);
        assert.ok(handle.stats.drawCalls > 0, `${entry.id} LOD${lodLevel} drawCalls`);
        assert.equal(handle.bounds.min.y, 0, `${entry.id} LOD${lodLevel} min.y`);
        for (const axis of ['x', 'y', 'z']) {
          assert.ok(Number.isFinite(handle.bounds.min[axis]) && Number.isFinite(handle.bounds.max[axis]));
        }
        statsByLod.push(handle.stats.vertexCount);

        if (lodLevel === 0 && (handle.oral?.reversedCalls?.length ?? 0) > 0) {
          reversedOralCalls.push({ id: entry.id, reversedCalls: handle.oral.reversedCalls });
        }

        try {
          checkFamilyModel(spec, entry, handle);
        } catch (err) {
          checkFamilyModelFailures.push({ id: entry.id, lodLevel, message: err.message });
        }

        for (const action of entry.availableActions) {
          assert.equal(handle.animate(0.25, action), true, `${entry.id} LOD${lodLevel} animate(${action})`);
        }

        const g1 = buildSkeletonGroup(handle.object3D);
        const g2 = buildSkeletonGroup(handle.object3D);
        const root1 = g1.getObjectByName('root');
        const initRoot = root1 ? [root1.position.x, root1.position.y, root1.position.z] : null;
        const d1 = handle.bindMotion(g1, entry.motionProfile, `${entry.id}_a`);
        const d2 = handle.bindMotion(g2, entry.motionProfile, `${entry.id}_b`);
        try {
          d1.update(0.2, 'walk');
          d2.update(0.7, 'run');
          if (root1 && initRoot) {
            assert.ok(Math.abs(root1.position.x - initRoot[0]) < 1e-6, `${entry.id} root.x moved`);
            assert.ok(Math.abs(root1.position.y - initRoot[1]) < 1e-6, `${entry.id} root.y moved`);
            assert.ok(Math.abs(root1.position.z - initRoot[2]) < 1e-6, `${entry.id} root.z moved`);
          }
          g1.traverse((node) => {
            assert.ok(
              Number.isFinite(node.rotation.x) &&
                Number.isFinite(node.rotation.y) &&
                Number.isFinite(node.rotation.z),
              `${entry.id} LOD${lodLevel} non-finite rotation on ${node.name}`
            );
          });
        } finally {
          d1.dispose?.();
          d2.dispose?.();
        }
      } finally {
        scope.dispose();
        assert.equal(handle.disposed, true, `${entry.id} LOD${lodLevel} scope.dispose must dispose handle`);
        handle.dispose();
      }
    }
    assert.ok(statsByLod[1] < statsByLod[0], `${entry.id} LOD1 (${statsByLod[1]}) must reduce LOD0 (${statsByLod[0]})`);
  }

  assert.deepEqual(checkFamilyModelFailures, []);
  assert.deepEqual(reversedOralCalls, []);

  let totalLookBuilds = 0;
  for (const [familyId, spec] of Object.entries(families.expansion.byCard)) {
    const table = spec.family.lookTable;
    const baseEntry = ENTRIES.find((e) => e.id === table.models.base.assetId);
    const eliteEntry = table.models.elite
      ? ENTRIES.find((e) => e.id === table.models.elite.assetId)
      : null;
    const matchBase = declaredLooks(spec, baseEntry);
    const matchElite = eliteEntry ? declaredLooks(spec, eliteEntry) : () => false;
    for (const look of table.looks) {
      const mb = matchBase(look);
      const me = matchElite(look);
      assert.equal(mb !== me, true, `${familyId} look must match exactly one model: ${JSON.stringify(look)}`);
      const target = mb ? baseEntry : eliteEntry;
      for (const lodLevel of [0, 1]) {
        const h = target.buildVisual({ lodLevel, look });
        try {
          assert.ok(h.stats.vertexCount > 0 && h.stats.drawCalls > 0);
          assert.equal(h.bounds.min.y, 0);
          totalLookBuilds += 1;
        } finally {
          h.dispose();
          assert.equal(h.disposed, true);
        }
      }
    }
  }
  assert.equal(totalLookBuilds, 944, 'all 472 reachable looks must build and dispose at both LOD0 and LOD1');
});

test('zero-build catalog delta confirms zero ID/recipeId collisions and live 348-pack / 4591-asset / 86-family / 611-creature totals', async () => {
  const records = packSources();
  assert.equal(records.length, 348);
  assert.equal(records.some((r) => r.packId === TARGET_PACK_ID), true);
  const descriptors = [];
  for (const rec of records) {
    descriptors.push(await readDescriptor(rec));
  }
  const otherDescriptors = descriptors.filter((d) => d.packId !== TARGET_PACK_ID);
  assert.equal(otherDescriptors.length, 347);

  const otherIds = new Set();
  const otherRecipes = new Set();
  const otherRows = [];
  let otherFamilyModels = 0;
  for (const desc of otherDescriptors) {
    for (const entry of desc.entries) {
      otherIds.add(entry.id);
      if (entry.iconRecipe?.recipeId) otherRecipes.add(entry.iconRecipe.recipeId);
      if (entry.creatureFamily !== undefined) otherFamilyModels += 1;
      otherRows.push(probeEntry(desc.packId, entry));
    }
  }
  const otherAudit = auditCatalog(otherRows, { requireFit: false });
  assert.equal(otherAudit.summary.packs, 347);
  assert.equal(otherAudit.summary.assets, 4551);
  assert.equal(otherAudit.summary.creatures, 571);
  assert.equal(otherFamilyModels, 46);

  const collisions = ENTRIES.filter(
    (e) => otherIds.has(e.id) || (e.iconRecipe?.recipeId && otherRecipes.has(e.iconRecipe.recipeId))
  ).map((e) => e.id);
  assert.deepEqual(collisions, []);

  const routes = compileAssetRoutes(descriptors);
  assert.equal(routes.all.length, 4591);
  assert.equal(routes.select('world').length, 4458);

  const allFamilyModels = descriptors.reduce(
    (n, desc) => n + desc.entries.filter((e) => e.creatureFamily !== undefined).length,
    0
  );
  assert.equal(allFamilyModels, 86);

  const liveAudit = auditCatalog(
    [...otherRows, ...ENTRIES.map((e) => probeEntry(TARGET_PACK_ID, e))],
    { requireFit: false }
  );
  assert.equal(liveAudit.summary.packs, 348);
  assert.equal(liveAudit.summary.assets, 4591);
  assert.equal(liveAudit.summary.creatures, 611);
  assert.equal(liveAudit.summary.unmatchedPorts, otherAudit.summary.unmatchedPorts);
});

test('live admission gate confirms all expansion models pass mount, socket, action, oral, and measure checks with zero blockers', () => {
  const channels = new SpecialMaterialChannels();
  const compiledBindings = compileBodyBindings(familyBindings);
  const visuals = new FamilyVisuals({
    resolveEntry: (look) =>
      FAMILY_ENTRIES.find(
        (e) => e.creatureFamily.id === look.familyId && e.creatureFamily.ranks.includes(look.rank)
      ),
    channels,
    bodyBindings: compiledBindings,
  });

  const mountFailures = [];
  const mountedInvalidLiveSocketIds = new Set();
  const pseudoSocketIds = [];
  const invalidClipSlots = [];
  const arraySocketIds = [];
  const deadSpecialClips = [];
  let iceEliteClips = null;

  try {
    for (const entry of FAMILY_ENTRIES) {
      const spec = families.byCard[entry.creatureFamily.id];
      const side = entry.id.endsWith('_base') ? 'base' : 'elite';
      const slot = spec.family.lookTable.tiers.find((t) => t && t.model === side);
      const app = appearance(`adm_${entry.id}`, spec.speciesId, spec.biomes[0], slot.tier, '00000001', []);

      for (const lod of [0, 1]) {
        try {
          const mounted = visuals.mount(spec, app, lod);
          assert.equal(mounted.animate(0.3, 'idle'), true);
          assert.equal(
            mounted.gaps.some((g) => typeof g.target === 'string' && /^\d+$/.test(g.target)),
            false,
            `${entry.id} LOD${lod} must not synthesize numeric socket targets`
          );
          if (mounted.gaps.some((g) => g.reason === 'invalid_live_sockets')) {
            mountedInvalidLiveSocketIds.add(entry.id);
          }
          mounted.dispose();
        } catch (err) {
          mountFailures.push({ id: entry.id, lod, message: err.message });
        }
      }

      const h = entry.buildVisual({ lodLevel: 0 });
      try {
        if (entry.id === 'cfam_ice_elemental_elite') {
          iceEliteClips = Array.isArray(h.clips) ? [...h.clips] : h.clips;
        }
        if (!Array.isArray(h.clips) || h.clips.length !== 5 || h.clips.some((c) => typeof c !== 'string' || !c)) {
          invalidClipSlots.push({ id: entry.id, clips: h.clips });
        }
        if (Array.isArray(h.sockets)) {
          arraySocketIds.push(entry.id);
        }
        const resolved = compiledBindings.resolve({ entry, nodes: h.joints, lodStep: h.lodStep ?? 1 });
        if ((resolved.gaps ?? []).some((g) => g.reason === 'pseudo_socket_parent')) {
          pseudoSocketIds.push(entry.id);
        }
        if (entry.availableActions.includes('special')) {
          const diffs = [0.1, 0.35, 0.65, 0.9].map((t) => {
            h.animate(t, 'idle');
            const idlePose = snapshotPose(h);
            h.animate(t, 'special');
            const specialPose = snapshotPose(h);
            return maxPoseDiff(idlePose, specialPose);
          });
          if (diffs.every((d) => d < 1e-6)) {
            deadSpecialClips.push(entry.id);
          }
        }
      } finally {
        h.dispose();
      }
    }

    // Equipped boarfolk elite now mounts cleanly without invalid_live_sockets or detached_socket
    const boarSpec = families.byCard.boarfolk;
    const equippedApp = appearance('adm_boar_eq', 'boarfolk', boarSpec.biomes[0], 3, '00000001', ['iron_sword']);
    const mountedEq = visuals.mount(boarSpec, equippedApp, 0);
    try {
      assert.equal(
        mountedEq.gaps.some((g) => g.reason === 'invalid_live_sockets'),
        false,
        'migrated elite live sockets must not emit invalid_live_sockets'
      );
      assert.equal(
        mountedEq.gaps.some((g) => g.reason === 'detached_socket'),
        false,
        'migrated elite live sockets must not emit detached_socket'
      );
      assert.equal(
        mountedEq.gaps.some((g) => typeof g.target === 'string' && /^\d+$/.test(g.target)),
        false,
        'migrated elite live sockets must not synthesize numeric socket targets'
      );
    } finally {
      mountedEq.dispose();
    }
  } finally {
    channels.dispose();
  }

  assert.deepEqual(mountFailures, [], 'all 38 expansion entries must mount cleanly at LOD0 and LOD1');
  assert.deepEqual(
    invalidClipSlots,
    [],
    'all 38 expansion entries must expose 5 defined string clip slots'
  );
  assert.deepEqual(iceEliteClips, ['idle', 'walk', 'run', 'attack', 'special']);
  assert.deepEqual(arraySocketIds, [], 'all expansion elites must expose live Map/dict sockets, not descriptor arrays');
  assert.deepEqual([...mountedInvalidLiveSocketIds], []);
  assert.deepEqual(pseudoSocketIds, [], 'zero expansion models may depend on pseudo_socket_parent');
  assert.deepEqual(deadSpecialClips, [], 'every expansion model declaring special must animate distinctly from idle');

  const measureP0Entries = [];
  const cleanEntries = [];
  const exposedCondyle = {};
  const oralIssueIds = [];
  const drawCallBloatP0 = [];
  const rigErrorMap = {};

  for (const entry of ENTRIES) {
    const row = measure(entry, TARGET_PACK_ID, false);
    assert.equal(row.error, undefined, `${entry.id} measure error: ${row.error}`);
    const defects = row.defects ?? [];
    if (defects.length === 0) cleanEntries.push(entry.id);
    if (defects.some((d) => d.severity === 'P0_BLOCKER')) measureP0Entries.push(entry.id);
    if ((row.rig?.oral?.issues?.length ?? 0) > 0) oralIssueIds.push(entry.id);
    if ((row.rig?.oral?.exposed ?? 0) > 0) exposedCondyle[entry.id] = row.rig.oral.exposed;
    if (defects.some((d) => d.code === 'creature_vertex_budget_bloat' && d.severity === 'P0_BLOCKER')) {
      drawCallBloatP0.push(entry.id);
    }
    if ((row.rig?.errors?.length ?? 0) > 0) rigErrorMap[entry.id] = row.rig.errors;
  }

  assert.deepEqual(
    cleanEntries.filter((id) => !PENDING_FAMILY_IDS.includes(id)).sort(),
    [...EXPECTED_IDS].sort(),
    'all 38 family-bound expansion entries must be defect-free'
  );
  assert.deepEqual(measureP0Entries, [], 'zero P0 blockers allowed on enabled expansion pack');
  assert.deepEqual(oralIssueIds, [], 'zero oral integrity issues allowed on enabled expansion pack');
  assert.deepEqual(exposedCondyle, {});
  assert.deepEqual(drawCallBloatP0, []);
  assert.deepEqual(rigErrorMap, {});

  // Core-pack slime & skeleton action gaps are now fixed; synthetic missing-action copies must still throw
  for (const [id, requiredAction] of [
    ['cfam_slime_mire_gel', 'graze'],
    ['cfam_skeleton_crypt_warden', 'attack_charge'],
  ]) {
    const coreEntry = corePack.entries.find((e) => e.id === id);
    const coreSpec = families.byCard[coreEntry.creatureFamily.id];
    assert.ok(coreSpec.availableActions.includes(requiredAction));
    assert.equal(coreEntry.availableActions.includes(requiredAction), true);
    const ch = coreEntry.buildVisual({ lodLevel: 0 });
    try {
      assert.doesNotThrow(() => checkFamilyModel(coreSpec, coreEntry, ch));
      const syntheticMissing = {
        ...coreEntry,
        availableActions: coreEntry.availableActions.filter((a) => a !== requiredAction),
      };
      assert.throws(() => checkFamilyModel(coreSpec, syntheticMissing, ch), TypeError);
    } finally {
      ch.dispose();
    }
  }

  const realVerdict = evaluateExpansionAdmission({
    descriptorErrors: 0,
    staticErrors: 0,
    missingLooks: 0,
    coverageGaps: 0,
    checkFamilyModelFailures: [],
    lookBuildFailures: [],
    reversedOralCalls: [],
    mountFailures,
    invalidClipSlots,
    invalidLiveSocketIds: arraySocketIds,
    deadSpecialClips,
    measureP0Entries,
    catalogCollisions: [],
  });
  assert.equal(realVerdict.admitted, true);
  assert.deepEqual(realVerdict.blockers, []);
});

test('isolated failure fixtures preserve legacy schema, undefined 5th slot, array socket, detached socket, and admission-gate rejections', () => {
  // 1. Legacy unknown rig archetype reproduces undefined 5th slot and ['schema'] P0 rejection.
  const unknownEntry = {
    id: 'fixture_unknown_rig_elite',
    name: 'Unknown Rig Fixture',
    category: 'creature',
    motionProfile: { archetype: 'floating_ethereal', strideHz: 0.4, idle: 'perch' },
    buildVisual: (ctx) => {
      const r = rig('fixture_unknown_rig_elite', 0.05, 'unknown_legacy_rig', ctx, {
        motionProfile: ctx.motionProfile,
      });
      r.bone('root', null, [0, 0, 0]);
      r.bone('pelvis', 'root', [0, 2, 0], [2, 2, 2], [0, 0, 0], (g) => g.set(0, 0, 0, 0x808080));
      r.bone('head', 'pelvis', [0, 4, 0], [2, 2, 2], [0, 0, 0], (g) => g.set(0, 0, 0, 0x808080));
      return r.complete();
    },
  };
  const badHandle = unknownEntry.buildVisual({ lodLevel: 0, motionProfile: unknownEntry.motionProfile });
  try {
    assert.equal(badHandle.clips[4], undefined);
    assert.deepEqual(badHandle.clips.slice(0, 4), ['idle', 'walk', 'run', 'attack']);
  } finally {
    badHandle.dispose();
  }
  const badRow = measure(unknownEntry, 'pack_fixture_only', true);
  assert.equal(badRow.error, undefined);
  assert.deepEqual(badRow.rig.errors, ['schema']);
  assert.ok(badRow.defects.some((d) => d.code === 'rig_or_clip_defect' && d.severity === 'P0_BLOCKER'));

  // 2. Legacy handle.sockets descriptor array emits invalid_live_sockets and never creates numeric IDs '0'..'3'.
  const sceneRoot = new THREE.Group();
  const handBone = new THREE.Group();
  handBone.name = 'arm_R_lower';
  sceneRoot.add(handBone);
  const legacyArray = [
    { socketId: 'hand.R', parentBoneId: 'arm_R_lower' },
    { socketId: 'hand.L', parentBoneId: 'arm_L_lower' },
    { socketId: 'back.high', parentBoneId: 'torso' },
    { socketId: 'head', parentBoneId: 'head' },
  ];
  const arrRes = readSocketBindings({ sockets: legacyArray, disposed: false }, sceneRoot);
  assert.deepEqual(Object.keys(arrRes.live), []);
  assert.ok(arrRes.gaps.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(arrRes.gaps.some((g) => g.reason === 'detached_socket'), false);
  assert.equal(arrRes.gaps.some((g) => typeof g.target === 'string' && /^\d+$/.test(g.target)), false);

  // 3. Explicit numeric key in a plain dict is also rejected as invalid_live_sockets.
  const numericRes = readSocketBindings({ sockets: { '0': handBone }, disposed: false }, sceneRoot);
  assert.deepEqual(Object.keys(numericRes.live), []);
  assert.ok(numericRes.gaps.some((g) => g.reason === 'invalid_live_sockets' && g.target === '0'));

  // 4. Only a genuinely detached Object3D node emits detached_socket under its named socketId.
  const orphanNode = new THREE.Group();
  orphanNode.name = 'socket_hand_r';
  const detachedRes = readSocketBindings({ sockets: new Map([['hand.R', orphanNode]]), disposed: false }, sceneRoot);
  assert.deepEqual(Object.keys(detachedRes.live), []);
  assert.deepEqual(
    detachedRes.gaps.map((g) => [g.target, g.reason]),
    [['hand.R', 'detached_socket']]
  );

  // 5. Legacy failure counts (including 1 invalid clip slot and 10 invalid live socket arrays) block admission.
  const cleanReport = {
    descriptorErrors: 0,
    staticErrors: 0,
    missingLooks: 0,
    coverageGaps: 0,
    checkFamilyModelFailures: [],
    lookBuildFailures: [],
    reversedOralCalls: [],
    mountFailures: [],
    invalidClipSlots: [],
    invalidLiveSocketIds: [],
    deadSpecialClips: [],
    measureP0Entries: [],
    catalogCollisions: [],
  };
  const legacySlotVerdict = evaluateExpansionAdmission({
    ...cleanReport,
    invalidClipSlots: [{ id: 'fixture_unknown_rig_elite', clips: ['idle', 'walk', 'run', 'attack', undefined] }],
  });
  assert.equal(legacySlotVerdict.admitted, false);
  assert.deepEqual(legacySlotVerdict.blockers, ['invalid_clip_slots:1']);

  const legacySocketVerdict = evaluateExpansionAdmission({
    ...cleanReport,
    invalidLiveSocketIds: [...ARRAY_SOCKET_ELITES],
  });
  assert.equal(legacySocketVerdict.admitted, false);
  assert.deepEqual(legacySocketVerdict.blockers, ['invalid_live_sockets:10']);
});
