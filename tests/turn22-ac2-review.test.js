/**
 * @file tests/turn22-ac2-review.test.js
 * WP-22AG cross-seat AC2 verification suite (Turn 22 Wave 3).
 *
 * Validates:
 * 1. Expansion pack remains disabled in manifest.json and rejected by PackLoader;
 *    expansionPackApproved stays default-off; no Symbol.for/globalThis proof slot;
 *    new AC2 production exports have real non-test consumers.
 * 2. Two real expansion sample models (cfam_ice_elemental_elite and
 *    cfam_man_eating_plant_base) plus paired synthetic migrated serpentine
 *    (rooted) and floating_ethereal rigs through driver, bindMotion,
 *    MotionPreview, FamilyVisuals, and v3-measure.
 * 3. Live socket separation (readSocketBindings), appendage chain-set proofs
 *    (resolveAppendages), legacy wrapper proofs (getProvenLegacyWrappers),
 *    unknown rig archetype ['schema'] + undefined 5th slot fixture, and
 *    boarfolk base/elite startle & array-socket behavior.
 * 4. Two real frogs (c2_fauna_pond_green_frog and c4_wildlife_frog) across
 *    5-phase hop and strict 1 mm peck (rejecting [0, 0.09, 0.145], accepting
 *    a rigid-sphere reachable control).
 *
 * Full 38-entry / 920-look sweeps remain serialized on the host in
 * tests/turn21-expansion-admission.test.js.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { profiles, rig } from '../src/core/VoxelV3RigKernel.js';
import { actionDefaults, actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { motionDNA } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { readSocketBindings } from '../src/core/creature_motion/SocketBindings.js';
import { resolveAppendages } from '../src/core/creature_motion/AppendageChains.js';
import { compileBodyBindings } from '../src/core/creature_motion/BodyBindings.js';
import { familyBindings } from '../src/core/creature_motion/FamilyBindings.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { packSources } from '../src/core/asset_runtime/PackSources.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { checkFamilyModel } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import * as PacksBarrel from '../src/content/packs/index.js';
import * as Phase2Wire from '../src/content/packs/phase2Wire.js';
import { PackLoader } from '../src/content/packs/PackLoader.js';
import { PackRegistry, validateManifest } from '../src/content/packs/PackRegistry.js';
import { previewClips, previewTiming } from '../src/dev/MotionPreview.js';
import { measure } from '../scripts/engineering/lib/v3-measure.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const PACKS_DIR = path.join(ROOT, 'src/content/packs');
const EXP_DIR = path.join(PACKS_DIR, 'fauna/creature_families_expansion');
const TARGET_PACK_ID = 'pack_fauna_creature_families_expansion';
const ONE_MM = 0.001;
const IDENTITY = new THREE.Matrix4().elements;

const compiledBindings = compileBodyBindings(familyBindings);

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function solidBox(color = 0x558855) {
  return (g) => {
    for (let x = 0; x < 2; x += 1) {
      for (let y = 0; y < 2; y += 1) {
        for (let z = 0; z < 2; z += 1) {
          g.set(x, y, z, color);
        }
      }
    }
  };
}

function snapPose(handle) {
  return Object.values(handle.joints).flatMap((n) => [
    n.rotation.x,
    n.rotation.y,
    n.rotation.z,
    n.position.x,
    n.position.y,
    n.position.z,
  ]);
}

function maxDiff(a, b) {
  let peak = 0;
  for (let i = 0; i < a.length; i += 1) {
    const d = Math.abs(a[i] - b[i]);
    if (d > peak) peak = d;
  }
  return peak;
}

function buildSkeletonGroup(handle) {
  const group = new THREE.Group();
  const byName = new Map();
  const joints = Object.values(handle.joints);
  for (const j of joints) {
    const node = new THREE.Group();
    node.name = j.name;
    node.position.set(j.pivotLocal.x, j.pivotLocal.y, j.pivotLocal.z);
    byName.set(j.name, node);
  }
  for (const j of joints) {
    const node = byName.get(j.name);
    if (j.parentId && byName.has(j.parentId)) byName.get(j.parentId).add(node);
    else group.add(node);
  }
  return { group, byName };
}

function assertRootLocked(handle, expectedPos, label = '') {
  assert.deepEqual(
    [handle.joints.root.position.x, handle.joints.root.position.y, handle.joints.root.position.z],
    expectedPos,
    `${label} root position mutated`,
  );
  assert.deepEqual(
    [handle.joints.root.rotation.x, handle.joints.root.rotation.y, handle.joints.root.rotation.z],
    [0, 0, 0],
    `${label} root rotation mutated`,
  );
}

function assertFootPadsPlanted(handle, maxDriftM = ONE_MM, label = '') {
  const supports = handle.motionState?.supports ?? [];
  const main = Object.values(handle.joints).find((j) => j.main);
  const mainDelta = main
    ? [
        main.position.x - main.pivotLocal.x,
        main.position.y - main.pivotLocal.y,
        main.position.z - main.pivotLocal.z,
      ]
    : [0, 0, 0];
  const world = Object.create(null);
  const rootMat = new THREE.Matrix4().fromArray(IDENTITY);
  const visit = (id) => {
    if (world[id]) return world[id];
    const j = handle.joints[id];
    const local = new THREE.Matrix4().makeRotationFromEuler(
      new THREE.Euler(j.rotation.x, j.rotation.y, j.rotation.z, 'XYZ'),
    );
    const v = new THREE.Vector3(j.pivotLocal.x, j.pivotLocal.y, j.pivotLocal.z);
    if (j.main) v.add(new THREE.Vector3(mainDelta[0], mainDelta[1], mainDelta[2]));
    const parentMat = j.parentId && handle.joints[j.parentId] ? visit(j.parentId) : rootMat;
    world[id] = local.setPosition(v).premultiply(parentMat);
    return world[id];
  };
  for (const id of Object.keys(handle.joints)) visit(id);
  let checked = 0;
  for (const row of supports) {
    if (!row.stance || !(row.weight > 0) || !row.at || row.status === 'unverified') continue;
    const contact = handle.motionFit.contacts.find((c) => c.id === row.id);
    assert.ok(contact, `${label} missing contact ${row.id}`);
    const endBone = contact.chain[contact.chain.length - 1];
    const pad = new THREE.Vector3(...contact.at).applyMatrix4(world[endBone]);
    const drift = pad.distanceTo(new THREE.Vector3(...row.at));
    assert.ok(
      Number.isFinite(drift) && drift <= maxDriftM + 1e-9,
      `${label} ${row.id} drift ${(drift * 1000).toFixed(4)} mm > ${(maxDriftM * 1000).toFixed(4)} mm`,
    );
    checked += 1;
  }
  assert.ok(checked >= 1, `${label} expected at least one stance support`);
}

function makeSyntheticMigratedPlant() {
  const mp = { archetype: 'serpentine', strideHz: 0.9, idle: 'coil', rooted: true };
  const actions = ['idle', 'walk', 'run', 'attack', 'special', 'hit_flinch', 'stagger', 'death'];
  return {
    id: 'fixture_serpentine_plant',
    name: 'Synthetic Rooted Plant',
    category: 'creature',
    motionProfile: mp,
    availableActions: actions,
    buildVisual: (ctx = {}) => {
      const r = rig('fixture_serpentine_plant', 0.05, 'serpentine', ctx, {
        motionProfile: mp,
        availableActions: actions,
      });
      r.bone('root', null, [0, 0, 0]);
      r.bone('pelvis', 'root', [0, 0, 0], [2, 2, 2], [0, 0, 0], solidBox(0x3b6e3b));
      r.bone('segment_0', 'pelvis', [0, 2, 0], [2, 2, 2], [0, 0, 0], solidBox(0x478047));
      r.bone('segment_1', 'segment_0', [0, 4, 0], [2, 2, 2], [0, 0, 0], solidBox(0x529252));
      r.bone('segment_2', 'segment_1', [0, 6, 0], [2, 2, 2], [0, 0, 0], solidBox(0x5ea45e));
      r.bone('segment_3', 'segment_2', [0, 8, 0], [2, 2, 2], [0, 0, 0], solidBox(0x6ab66a));
      r.bone('head', 'segment_3', [0, 10, 0], [2, 2, 2], [0, 0, 0], solidBox(0x9a3d52));
      return r.complete();
    },
  };
}

function makeSyntheticMigratedFloater() {
  const mp = { archetype: 'floating_ethereal', strideHz: 0.5, idle: 'perch' };
  const actions = ['idle', 'walk', 'run', 'attack', 'special', 'hit_flinch', 'stagger', 'death'];
  return {
    id: 'fixture_floating_core',
    name: 'Synthetic Floating Core',
    category: 'creature',
    motionProfile: mp,
    availableActions: actions,
    buildVisual: (ctx = {}) => {
      const r = rig('fixture_floating_core', 0.05, 'floating_ethereal', ctx, {
        motionProfile: mp,
        availableActions: actions,
      });
      r.bone('root', null, [0, 0, 0]);
      r.bone('core', 'root', [0, 4, 0], [2, 2, 2], [0, 0, 0], solidBox(0x5ab8e6));
      r.bone('shard_0', 'core', [2, 4, 0], [2, 2, 2], [0, 0, 0], solidBox(0xa0e0ff));
      return r.complete();
    },
  };
}

test('enabled expansion pack admission, disabled-pack rejection, zero eager import meshes, no global proof slot, and AC2 export consumers', async () => {
  const manifest = JSON.parse(readRepoFile('src/content/packs/manifest.json'));
  const mVal = validateManifest(manifest);
  assert.equal(mVal.ok, true, `manifest invalid: ${JSON.stringify(mVal.errors)}`);
  const rec = manifest.packs.find((p) => p.packId === TARGET_PACK_ID);
  assert.ok(rec, 'expansion pack must exist in manifest.json');
  assert.equal(rec.enabled, true, 'expansion pack must be enabled after all blockers resolved');

  const registry = new PackRegistry();
  assert.equal(
    packSources(registry).some((r) => r.packId === TARGET_PACK_ID),
    true,
    'packSources() must include enabled expansion pack',
  );
  // Preserve isolated disabled-pack rejection gate in PackLoader.
  const disabledRegistry = new PackRegistry({
    manifest: { ...manifest, packs: [{ ...rec, enabled: false }] },
    baseUrl: pathToFileURL(path.join(PACKS_DIR, 'PackRegistry.js')).href,
  });
  const loader = new PackLoader({ registry: disabledRegistry });
  try {
    await assert.rejects(
      () => loader.loadPack(TARGET_PACK_ID),
      (err) => err?.code === 'PACK_DISABLED',
    );
  } finally {
    loader.dispose();
  }

  // Zero-mesh check for importing the expansion pack index.
  const origMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
  let meshCalls = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function wrappedMesh(...args) {
    meshCalls += 1;
    return origMesh.apply(this, args);
  };
  let expMod;
  try {
    expMod = await import(pathToFileURL(path.join(EXP_DIR, 'index.js')).href);
  } finally {
    VoxelCraftGrid.prototype.meshWithBakedAO = origMesh;
  }
  assert.equal(meshCalls, 0);
  assert.equal(expMod.ENTRIES.length, 40);
  assert.equal(expMod.ENTRIES.filter((e) => e.creatureFamily !== undefined).length, 38);

  // Confirm all 10 expansion elite files have removed legacy handle.sockets array assignment.
  const socketAssignFiles = fs
    .readdirSync(EXP_DIR)
    .filter((f) => f.startsWith('fam_') && f.endsWith('.js'))
    .filter((f) => /\bhandle\.sockets\s*=/.test(fs.readFileSync(path.join(EXP_DIR, f), 'utf8')))
    .sort();
  assert.deepEqual(socketAssignFiles, []);

  // expansionPackApproved remains default-false in WorldSystemBinding.js.
  const bindingSrc = readRepoFile('src/app/WorldSystemBinding.js');
  assert.ok(bindingSrc.includes('expansionPackApproved: false'));

  // Zero Symbol.for / globalThis proof slot in phase2Wire and MotionPreview.
  const phase2Src = readRepoFile('src/content/packs/phase2Wire.js');
  const previewSrc = readRepoFile('src/dev/MotionPreview.js');
  assert.equal(/Symbol\.for|globalThis/.test(phase2Src), false);
  assert.equal(/Symbol\.for|globalThis/.test(previewSrc), false);
  assert.equal(PacksBarrel.getProvenLegacyWrappers, Phase2Wire.getProvenLegacyWrappers);
  assert.equal('applyPhase2Pack' in PacksBarrel, false, 'packs/index.js must remain read-only for proofs');

  // Verify the 2 new AC2 named production exports + 1 read-only re-export have real production callers.
  const consumers = {
    readSocketBindings: [
      'src/core/creature_motion/BodyBindings.js',
      'src/core/creature_motion/FamilyVisuals.js',
      'src/core/creature_motion/CreatureMotionDriver.js',
    ],
    resolveAppendages: [
      'src/core/creature_motion/BodyBindings.js',
      'src/core/creature_motion/CreatureMotionDriver.js',
      'src/dev/MotionPreview.js',
      'scripts/engineering/lib/creature-actions.mjs',
    ],
    getProvenLegacyWrappers: [
      'src/dev/MotionPreview.js',
      'scripts/engineering/lib/creature-actions.mjs',
    ],
  };
  for (const [symbol, files] of Object.entries(consumers)) {
    for (const rel of files) {
      const src = readRepoFile(rel);
      assert.ok(
        src.includes(`import { ${symbol}`) && src.includes(`${symbol}(`),
        `${symbol} must be imported and called by ${rel}`,
      );
    }
  }
});

test('real plant and floating-core samples plus migrated synthetic rigs align across driver, preview, FamilyVisuals, and v3-measure', async (t) => {
  const { pack } = await import(pathToFileURL(path.join(EXP_DIR, 'index.js')).href);
  const iceEntry = pack.entries.find((e) => e.id === 'cfam_ice_elemental_elite');
  const plantEntry = pack.entries.find((e) => e.id === 'cfam_man_eating_plant_base');
  assert.ok(iceEntry && plantEntry);

  // 1. Profile registry keeps all 8 legacy profiles and adds standalone serpentine & floating_ethereal.
  assert.equal(Object.keys(profiles).length, 10);
  assert.deepEqual(profiles.serpentine_aquatic, { bones: 7, special: 'swim', pace: 3 });
  assert.deepEqual(profiles.serpentine, { bones: 7, special: 'special', pace: 3 });
  assert.deepEqual(profiles.slime_elemental, { bones: 3, special: 'pulse', pace: 4 });
  assert.deepEqual(profiles.floating_ethereal, { bones: 3, special: 'special', pace: 4 });
  assert.equal(motionDNA({}, 'serpentine_aquatic').archetype, 'aquatic');
  assert.equal(motionDNA({}, 'serpentine').archetype, 'serpentine');
  assert.equal(motionDNA({ rooted: true }, 'serpentine').lateral, 0);
  assert.equal(motionDNA({}, 'floating_ethereal').archetype, 'floating_ethereal');
  assert.deepEqual(actionDefaults('serpentine'), []);
  assert.deepEqual(actionDefaults('floating_ethereal'), []);
  assert.deepEqual(actionDefaults('serpentine_aquatic'), ['swim', 'dive', 'attack_charge']);
  assert.equal(Object.keys(actionNames).length, 31);
  assert.equal(Object.keys(creatureVocabulary.entries).length, 86);

  // 2. Real cfam_ice_elemental_elite: 5th slot 'special' resolves and moves, preview exposes literal special (no pulse),
  //    legacy handle.sockets array removed, and v3-measure reports zero rig errors / zero P0 blockers.
  const hIce = iceEntry.buildVisual({ lodLevel: 0 });
  t.after(() => hIce.dispose());
  assert.deepEqual(hIce.clips, ['idle', 'walk', 'run', 'attack', 'special']);
  assert.equal(hIce.special, 'special');
  assert.equal(Array.isArray(hIce.sockets), false);
  checkFamilyModel(families.byCard.ice_elemental, iceEntry, hIce);

  hIce.animate(0.35, 'idle');
  const iceIdle = snapPose(hIce);
  hIce.animate(0.35, 'special');
  assert.ok(maxDiff(iceIdle, snapPose(hIce)) > 0.05, 'ice elemental elite special must differ from idle');

  const icePreview = previewClips(hIce);
  assert.deepEqual(icePreview.primary.map((c) => c.key), ['idle', 'walk', 'run', 'attack', 'special']);
  assert.equal(icePreview.extra.some((c) => c.key === 'pulse'), false);
  const iceTiming = previewTiming(hIce, 'special', 0.25);
  assert.equal(iceTiming.mode, 'once');

  const iceSkel = buildSkeletonGroup(hIce);
  const iceRootNode = iceSkel.byName.get('root');
  const iceRootInit = [iceRootNode.position.x, iceRootNode.position.y, iceRootNode.position.z];
  const iceClone = hIce.bindMotion(iceSkel.group, iceEntry.motionProfile, 'ice_clone_0');
  t.after(() => iceClone.dispose?.());
  assert.equal(iceClone.update(0.4, 'special'), true);
  assert.deepEqual([iceRootNode.position.x, iceRootNode.position.y, iceRootNode.position.z], iceRootInit);

  const iceRow = measure(iceEntry, TARGET_PACK_ID, true);
  assert.equal(iceRow.error, undefined);
  assert.deepEqual(iceRow.rig.errors, []);
  assert.equal(iceRow.defects.some((d) => d.severity === 'P0_BLOCKER'), false);

  // 3. Real cfam_man_eating_plant_base: migrated onto rooted serpentine, live special clip,
  //    zero v3-measure rig errors, and clean FamilyVisuals mount.
  const hPlant = plantEntry.buildVisual({ lodLevel: 0 });
  t.after(() => hPlant.dispose());
  assert.deepEqual(hPlant.clips, ['idle', 'walk', 'run', 'attack', 'special']);
  const plantPreview = previewClips(hPlant);
  assert.equal(plantPreview.primary[4].key, 'special');
  const plantSpecDiff = Math.max(
    ...[0.1, 0.35, 0.65, 0.9].map((sec) => {
      hPlant.animate(sec, 'idle');
      const a = snapPose(hPlant);
      hPlant.animate(sec, 'special');
      return maxDiff(a, snapPose(hPlant));
    }),
  );
  assert.ok(plantSpecDiff > 0.01, 'migrated plant base special must animate distinctly from idle');
  const plantRow = measure(plantEntry, TARGET_PACK_ID, true);
  assert.deepEqual(plantRow.rig.errors, []);

  // FamilyVisuals mount check on both migrated real samples + synthetic locomotor-mismatch rejection.
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const visuals = new FamilyVisuals({
    resolveEntry: (look) =>
      pack.entries.find(
        (e) => e.creatureFamily.id === look.familyId && e.creatureFamily.ranks.includes(look.rank),
      ),
    channels,
    bodyBindings: compiledBindings,
  });
  const plantSpec = families.byCard.man_eating_plant;
  const plantTier = plantSpec.family.lookTable.tiers.find((row) => row && row.model === 'base').tier;
  const mountedPlant = visuals.mount(
    plantSpec,
    appearance('ac2_plant', plantSpec.speciesId, plantSpec.biomes[0], plantTier, '00000001', []),
    0,
  );
  try {
    assert.equal(mountedPlant.animate(0.3, 'special'), true);
  } finally {
    mountedPlant.dispose();
  }

  // Synthetic mismatched locomotor fixture remains strictly rejected by FamilyVisuals.mount.
  const badPlantEntry = {
    ...plantEntry,
    motionFit: undefined,
    buildVisual: (ctx = {}) => {
      const { motionFit: _ignored, ...cleanCtx } = ctx;
      const r = rig(plantEntry.id, 0.05, 'serpentine_aquatic', cleanCtx, {
        motionProfile: { ...plantEntry.motionProfile, archetype: 'aquatic' },
        availableActions: plantEntry.availableActions,
      });
      r.bone('root', null, [0, 0, 0]);
      r.bone('pelvis', 'root', [0, 0, 0], [2, 2, 2], [0, 0, 0], solidBox(0x3b6e3b));
      r.bone('segment_0', 'pelvis', [0, 2, 0], [2, 2, 2], [0, 0, 0], solidBox(0x478047));
      r.bone('segment_1', 'segment_0', [0, 4, 0], [2, 2, 2], [0, 0, 0], solidBox(0x529252));
      r.bone('segment_2', 'segment_1', [0, 6, 0], [2, 2, 2], [0, 0, 0], solidBox(0x5ea45e));
      r.bone('segment_3', 'segment_2', [0, 8, 0], [2, 2, 2], [0, 0, 0], solidBox(0x6ab66a));
      r.bone('head', 'segment_3', [0, 10, 0], [2, 2, 2], [0, 0, 0], solidBox(0x9a3d52));
      return r.complete();
    },
  };
  const badVisuals = new FamilyVisuals({
    resolveEntry: () => badPlantEntry,
    channels,
    bodyBindings: compiledBindings,
  });
  assert.throws(
    () =>
      badVisuals.mount(
        plantSpec,
        appearance('ac2_plant_bad', plantSpec.speciesId, plantSpec.biomes[0], plantTier, '00000001', []),
        0,
      ),
    /locomotor mismatch/,
  );

  const iceSpec = families.byCard.ice_elemental;
  const iceTier = iceSpec.family.lookTable.tiers.find((row) => row && row.model === 'elite').tier;
  const mountedIce = visuals.mount(
    iceSpec,
    appearance('ac2_ice', iceSpec.speciesId, iceSpec.biomes[0], iceTier, '00000001', ['iron_sword']),
    0,
  );
  try {
    assert.equal(mountedIce.gaps.some((g) => g.reason === 'invalid_live_sockets'), false);
    assert.equal(mountedIce.gaps.some((g) => g.reason === 'detached_socket'), false);
    assert.equal(
      mountedIce.gaps.some((g) => typeof g.target === 'string' && /^\d+$/.test(g.target)),
      false,
    );
  } finally {
    mountedIce.dispose();
  }

  // 4. Synthetic migrated plant (rooted serpentine) and floating core (floating_ethereal).
  for (const [label, entry, isRooted] of [
    ['serpentine_plant', makeSyntheticMigratedPlant(), true],
    ['floating_core', makeSyntheticMigratedFloater(), false],
  ]) {
    const row = measure(entry, 'pack_fixture_only', true);
    assert.equal(row.error, undefined, `${label} measure error`);
    assert.deepEqual(row.rig.errors, [], `${label} expected zero rig errors`);

    const h = entry.buildVisual({ lodLevel: 0 });
    t.after(() => h.dispose());
    assert.deepEqual(h.clips, ['idle', 'walk', 'run', 'attack', 'special']);
    const rootPos = [h.joints.root.position.x, h.joints.root.position.y, h.joints.root.position.z];
    const main = Object.values(h.joints).find((j) => j.main);
    const mainInit = [main.pivotLocal.x, main.pivotLocal.y, main.pivotLocal.z];

    h.animate(0.13, 'special');
    const s1 = snapPose(h);
    h.animate(0.74, 'special');
    const s2 = snapPose(h);
    h.animate(0.74, 'idle');
    const i2 = snapPose(h);
    assert.ok(maxDiff(s1, s2) > 1e-4, `${label} special must animate across 0.13/0.74`);
    assert.ok(maxDiff(s2, i2) > 1e-4, `${label} special must differ from idle at 0.74`);

    h.animate(0.45, 'run');
    assertRootLocked(h, rootPos, label);
    if (isRooted) {
      assert.deepEqual(
        [main.position.x, main.position.y, main.position.z],
        mainInit,
        `${label} rooted main bone must not displace on run`,
      );
    }

    // Legacy array attached onto a migrated handle is still rejected without numeric '0'.
    const skel = buildSkeletonGroup(h);
    const badSock = readSocketBindings(
      { sockets: [{ socketId: 'core', parentBoneId: main.name }], disposed: false },
      skel.group,
    );
    assert.deepEqual(Object.keys(badSock.live), []);
    assert.equal(Object.hasOwn(badSock.live, '0'), false);
    assert.ok(badSock.gaps.some((g) => g.reason === 'invalid_live_sockets'));

    // bindMotion clone cannot strip rooted or drift root; preview shows literal special and no pulse.
    const clone = h.bindMotion(skel.group, { ...entry.motionProfile, rooted: false }, `${label}_clone`);
    t.after(() => clone.dispose?.());
    assert.equal(clone.update(0.45, 'run'), true);
    if (isRooted) {
      const mainClone = skel.byName.get(main.name);
      assert.deepEqual(
        [mainClone.position.x, mainClone.position.y, mainClone.position.z],
        mainInit,
        `${label} clone must not strip rooted lock`,
      );
    }
    const pc = previewClips(h);
    assert.deepEqual(pc.primary.map((c) => c.key), ['idle', 'walk', 'run', 'attack', 'special']);
    assert.equal(pc.extra.some((c) => c.key === 'pulse'), false);

    // Non-finite time fails closed without mutating pose.
    const beforeNan = snapPose(h);
    assert.throws(() => h.animate(Number.NaN, 'special'), RangeError);
    assert.deepEqual(snapPose(h), beforeNan, `${label} pose mutated on NaN time`);
  }

  // 5. Reject undersized serpentine (< 7 bones) and floating_ethereal without active subordinate descendant.
  assert.throws(() => {
    const r = rig('bad_serp', 0.05, 'serpentine');
    r.bone('root', null, [0, 0, 0]);
    r.bone('pelvis', 'root', [0, 0, 0], [2, 2, 2], [0, 0, 0], solidBox());
    r.bone('segment_0', 'pelvis', [0, 2, 0], [2, 2, 2], [0, 0, 0], solidBox());
    r.complete();
  });
  assert.throws(() => {
    const r = rig('bad_float', 0.05, 'floating_ethereal');
    r.bone('root', null, [0, 0, 0]);
    r.bone('core', 'root', [0, 4, 0], [2, 2, 2], [0, 0, 0], solidBox());
    r.complete();
  });
});

test('socket bindings, appendage chain sets, legacy wrapper proofs, and boarfolk/fixture rejections', async (t) => {
  const { pack } = await import(pathToFileURL(path.join(EXP_DIR, 'index.js')).href);
  const boarBase = pack.entries.find((e) => e.id === 'cfam_boarfolk_base');
  const boarElite = pack.entries.find((e) => e.id === 'cfam_boarfolk_elite');

  // 1. Real boarfolk base startle passes enter/hold/exit <= 1 mm with root locked.
  const hBoar = boarBase.buildVisual({ lodLevel: 0, instanceId: 'ac2_boar_0' });
  t.after(() => hBoar.dispose());
  const boarRoot = [hBoar.joints.root.position.x, hBoar.joints.root.position.y, hBoar.joints.root.position.z];
  hBoar.animate(1.0, 'idle');
  const boarIdle = snapPose(hBoar);
  for (const phase of ['enter', 'hold', 'exit']) {
    hBoar.clearOverlays();
    hBoar.animate(1.0, 'idle', { overlays: [{ key: 'startle', phase, u: 0.5, weight: 1 }] });
    assert.ok(hBoar.motionState.composition.applied.some((a) => a.key === 'startle'));
    assert.deepEqual(hBoar.motionState.composition.rejected, []);
    assertRootLocked(hBoar, boarRoot, `boar_${phase}`);
    assertFootPadsPlanted(hBoar, ONE_MM, `boar_${phase}`);
    if (phase === 'hold') {
      assert.ok(maxDiff(boarIdle, snapPose(hBoar)) > 0.01, 'boarfolk startle must remain visible');
    }
  }

  // 2. Isolated extreme pelvis roll fixture still fails closed with unplanted_foot and reverts cleanly.
  hBoar.clearOverlays();
  hBoar.animate(1.0, 'idle');
  const safePose = snapPose(hBoar);
  let revertReport = null;
  hBoar.fitted.finish(1.0, 'idle', {}, hBoar.motionProfile, 0, 0, {
    applyOverlays(pose) {
      pose.rotation.pelvis[2] += 1.2;
      pose.rotation.head[0] -= 0.2;
      return {
        applied: true,
        touchedLegs: false,
        touchedLoaded: true,
        onRevert(_failures, report) {
          revertReport = report;
        },
      };
    },
  });
  assert.ok(revertReport && revertReport.ok === false && revertReport.reverted === true);
  assert.ok(revertReport.failures.some((f) => f.reason === 'unplanted_foot' && f.maxFootDriftM === ONE_MM));
  assert.ok(maxDiff(snapPose(hBoar), safePose) < 1e-12, 'unplanted_foot revert must restore safe base pose');
  assertRootLocked(hBoar, boarRoot, 'boar_revert');

  // 3. Real boarfolk elite has removed legacy array sockets; synthetic array-socket fixture still rejected below.
  const hBoarE = boarElite.buildVisual({ lodLevel: 0 });
  t.after(() => hBoarE.dispose());
  assert.equal(Array.isArray(hBoarE.sockets), false);
  const eliteRoot = new THREE.Group();
  const synthEliteRes = readSocketBindings(
    { sockets: [{ socketId: 'hand.R', parentBoneId: 'arm_R_lower' }], disposed: false },
    eliteRoot,
  );
  assert.deepEqual(Object.keys(synthEliteRes.live), []);
  assert.ok(synthEliteRes.gaps.some((g) => g.reason === 'invalid_live_sockets'));
  assert.equal(synthEliteRes.gaps.some((g) => typeof g.target === 'string' && /^\d+$/.test(g.target)), false);

  // 4. SocketBindings strict container/accessor/key/detachment matrix.
  const sceneRoot = new THREE.Group();
  const armBone = new THREE.Group();
  armBone.name = 'arm_R_lower';
  sceneRoot.add(armBone);
  const gripNode = new THREE.Group();
  gripNode.name = 'grip_r';
  armBone.add(gripNode);
  const stand = new THREE.Group();
  stand.name = '__display_stand';
  sceneRoot.add(stand);
  const standChild = new THREE.Group();
  standChild.name = 'stand_peg';
  stand.add(standChild);
  const orphan = new THREE.Group();
  orphan.name = 'orphan_socket';

  const validMap = readSocketBindings({ sockets: new Map([['hand.R', gripNode]]), disposed: false }, sceneRoot);
  assert.equal(Object.isFrozen(validMap), true);
  assert.deepEqual(validMap.gaps, []);
  assert.equal(validMap.live['hand.R'].node, gripNode);

  let getterHits = 0;
  const accessorDict = {};
  Object.defineProperty(accessorDict, 'hand.R', {
    enumerable: true,
    get() {
      getterHits += 1;
      return gripNode;
    },
  });
  const accRes = readSocketBindings({ sockets: accessorDict, disposed: false }, sceneRoot);
  assert.equal(getterHits, 0, 'readSocketBindings must never invoke property getters');
  assert.ok(accRes.gaps.some((g) => g.reason === 'invalid_live_sockets'));

  assert.ok(
    readSocketBindings({ sockets: { '0': gripNode }, disposed: false }, sceneRoot).gaps.some(
      (g) => g.reason === 'invalid_live_sockets' && g.target === '0',
    ),
  );
  assert.ok(
    readSocketBindings({ sockets: { rootSock: sceneRoot }, disposed: false }, sceneRoot).gaps.some(
      (g) => g.reason === 'invalid_live_sockets',
    ),
  );
  assert.ok(
    readSocketBindings({ sockets: { standSock: standChild }, disposed: false }, sceneRoot).gaps.some(
      (g) => g.reason === 'invalid_live_sockets',
    ),
  );
  assert.ok(
    readSocketBindings({ sockets: new Map([['hand.R', gripNode]]), disposed: true }, sceneRoot).gaps.some(
      (g) => g.reason === 'invalid_live_sockets',
    ),
  );
  assert.deepEqual(
    readSocketBindings({ sockets: new Map([['hand.R', orphan]]), disposed: false }, sceneRoot).gaps.map((g) => [
      g.target,
      g.reason,
    ]),
    [['hand.R', 'detached_socket']],
  );

  // 5. Appendage chain sets: 4 disjoint chains (2 claws + 2 single-node antennae), brokenParts, and rejections.
  const crabJoints = {
    root: { name: 'root', parentId: null, solidVoxels: 0, empty: true },
    torso: { name: 'torso', parentId: 'root', solidVoxels: 8, empty: false },
    claw_L_upper: { name: 'claw_L_upper', parentId: 'torso', solidVoxels: 4, empty: false },
    claw_L_tip: { name: 'claw_L_tip', parentId: 'claw_L_upper', solidVoxels: 4, empty: false },
    claw_R_upper: { name: 'claw_R_upper', parentId: 'torso', solidVoxels: 4, empty: false },
    claw_R_tip: { name: 'claw_R_tip', parentId: 'claw_R_upper', solidVoxels: 4, empty: false },
    antenna_L: { name: 'antenna_L', parentId: 'torso', solidVoxels: 2, empty: false },
    antenna_R: { name: 'antenna_R', parentId: 'torso', solidVoxels: 2, empty: false },
  };
  const fourChains = [
    ['claw_L_upper', 'claw_L_tip'],
    ['claw_R_upper', 'claw_R_tip'],
    ['antenna_L'],
    ['antenna_R'],
  ];
  const flatBones = fourChains.flat();
  const appOk = resolveAppendages({
    joints: crabJoints,
    chains: { appendages: flatBones },
    appendageChains: fourChains,
  });
  assert.equal(appOk.ok, true);
  assert.equal(appOk.intactChains.length, 4);
  assert.equal(appOk.brokenChains.length, 0);

  const appOneBroken = resolveAppendages({
    joints: crabJoints,
    chains: { appendages: flatBones },
    appendageChains: fourChains,
    brokenParts: ['claw_L_tip'],
  });
  assert.equal(appOneBroken.ok, true);
  assert.equal(appOneBroken.intactChains.length, 3);
  assert.equal(appOneBroken.brokenChains.length, 1);

  const appAllBroken = resolveAppendages({
    joints: crabJoints,
    chains: { appendages: flatBones },
    appendageChains: fourChains,
    brokenParts: ['claw_L_upper', 'claw_R_upper', 'antenna_L', 'antenna_R'],
  });
  assert.equal(appAllBroken.ok, false);
  assert.equal(appAllBroken.reason, 'broken_limb');

  assert.equal(
    resolveAppendages({ joints: crabJoints, chains: { appendages: true } }).ok,
    false,
    'boolean chains.appendages === true must be rejected',
  );
  assert.equal(
    resolveAppendages({
      joints: crabJoints,
      chains: { appendages: flatBones.slice(0, 5) },
      appendageChains: fourChains,
    }).reason,
    'coverage_mismatch',
  );
  assert.equal(
    resolveAppendages({
      joints: crabJoints,
      chains: { appendages: [...flatBones, 'claw_L_upper'] },
      appendageChains: [...fourChains, ['claw_L_upper']],
    }).reason,
    'duplicate_bone',
  );
  assert.equal(
    resolveAppendages({ joints: crabJoints, chains: { appendages: ['claw_L_upper', 'claw_R_upper'] } }).ok,
    false,
    'non-linear self-reported 1D appendages array must be rejected',
  );

  // 6. Legacy wrapper proof isolation (no forged global, clone, or swapped animate).
  const fakeSymbol = Symbol.for('dod.phase2Wire.provenLegacyWrappers');
  const unregistered = { assetId: 'c2_fauna_mountain_brown_bear', animate: () => true };
  assert.equal(PacksBarrel.getProvenLegacyWrappers(unregistered), null);
  assert.equal(PacksBarrel.getProvenLegacyWrappers(Object.create(unregistered)), null);
  globalThis[fakeSymbol] = new WeakMap([[unregistered, { stand: { verified: true, target: 'roar' } }]]);
  try {
    assert.equal(PacksBarrel.getProvenLegacyWrappers(unregistered), null);
  } finally {
    delete globalThis[fakeSymbol];
  }

  // 7. Unknown rig archetype fixture preserves legacy undefined 5th slot and ['schema'] rejection.
  const unknownEntry = {
    id: 'ac2_unknown_rig',
    name: 'Unknown Rig',
    category: 'creature',
    motionProfile: { archetype: 'floating_ethereal', strideHz: 0.4, idle: 'perch' },
    buildVisual: (ctx) => {
      const r = rig('ac2_unknown_rig', 0.05, 'unknown_legacy_rig', ctx, { motionProfile: ctx.motionProfile });
      r.bone('root', null, [0, 0, 0]);
      r.bone('pelvis', 'root', [0, 2, 0], [2, 2, 2], [0, 0, 0], solidBox());
      r.bone('head', 'pelvis', [0, 4, 0], [2, 2, 2], [0, 0, 0], solidBox());
      return r.complete();
    },
  };
  const hUnk = unknownEntry.buildVisual({ lodLevel: 0, motionProfile: unknownEntry.motionProfile });
  t.after(() => hUnk.dispose());
  assert.equal(hUnk.clips[4], undefined);
  assert.deepEqual(measure(unknownEntry, 'pack_fixture_only', true).rig.errors, ['schema']);
});

test('both real frogs pass 5-phase hop and enforce strict 1 mm peck (reject [0, 0.09, 0.145], accept reachable sphere)', async (t) => {
  const { ASSET_ENTRY: pondFrog } = await import(
    pathToFileURL(path.join(PACKS_DIR, 'fauna/b6_p2_pond_green_frog.js')).href
  );
  const { ASSET_ENTRY: wildlifeFrog } = await import(
    pathToFileURL(path.join(PACKS_DIR, 'fauna/creature_families_wildlife/b6_p2_wildlife_frog.js')).href
  );

  for (const [label, entry, expectsSwim] of [
    ['pond_frog', pondFrog, false],
    ['wildlife_frog', wildlifeFrog, true],
  ]) {
    const f = entry.buildVisual({ lodLevel: 0, instanceId: `ac2_${label}` });
    t.after(() => f.dispose());
    const rootPos = [f.joints.root.position.x, f.joints.root.position.y, f.joints.root.position.z];

    assert.equal(f.resolveAction('swim', { environment: 'water' }).ok, expectsSwim, `${label} swim capability`);

    f.animate(1.0, 'idle');
    const idlePose = snapPose(f);

    // 5-phase hop sweep.
    const phases = [
      ['enter', 0.25],
      ['enter', 0.8],
      ['hold', 0.2],
      ['hold', 0.45],
      ['exit', 0.5],
    ];
    let anyHindMoved = false;
    for (const [phase, u] of phases) {
      f.clearOverlays();
      f.animate(1.0, 'idle', { overlays: [{ key: 'hop', phase, u, weight: 1, landing: [0, 0, 0.4], grounded: true }] });
      assert.ok(
        f.motionState.composition.applied.some((a) => a.key === 'hop'),
        `${label} hop must apply at ${phase}:${u}`,
      );
      assertRootLocked(f, rootPos, `${label}_hop_${phase}_${u}`);
      if (maxDiff(idlePose, snapPose(f)) > 1e-3) anyHindMoved = true;
    }
    assert.equal(anyHindMoved, true, `${label} hop must move joints`);

    // Unreachable [0, 0.09, 0.145] rejected under strict 1 mm default (no 3 cm relaxation).
    f.clearOverlays();
    f.animate(1.0, 'idle');
    const muzzle = f.motionFit.anchors.find((a) => a.id === 'muzzle');
    const headPos = new THREE.Vector3().setFromMatrixPosition({ elements: f.motionState.worldByBone.head });
    const radius = new THREE.Vector3(...muzzle.at).length();
    f.animate(1.0, 'idle', {
      overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: [0, 0.09, 0.145], reachable: true }],
    });
    const rej = f.motionState.composition.rejected.find((r) => r.key === 'peck');
    assert.ok(rej, `${label} must reject [0, 0.09, 0.145]`);
    assert.equal(rej.reason, 'residual_exceeded');
    assert.equal(rej.fallback, 'look');
    assert.equal(rej.maxResidualM, ONE_MM);
    assert.ok(rej.residualM > 0.004, `${label} expected > 4 mm residual, got ${rej.residualM}`);

    // Reachable rotated target on rigid head->muzzle sphere accepted under strict 1 mm default.
    const muzzleWorld = new THREE.Vector3(...muzzle.at).applyMatrix4({ elements: f.motionState.worldByBone.head });
    const aimDir = muzzleWorld.clone().sub(headPos).normalize();
    const sphereDir = new THREE.Vector3(aimDir.x + 0.1, aimDir.y - 0.12, aimDir.z).normalize();
    const reachableTarget = headPos.clone().addScaledVector(sphereDir, radius).toArray();
    f.clearOverlays();
    f.animate(1.0, 'idle', {
      overlays: [{ key: 'peck', phase: 'hold', u: 0.5, weight: 1, targetLocal: reachableTarget, reachable: true }],
    });
    const ok = f.motionState.composition.applied.find((a) => a.key === 'peck');
    assert.ok(ok, `${label} reachable sphere target must pass`);
    assert.ok(ok.residualM <= ONE_MM, `${label} residual ${ok.residualM} > 1 mm`);
    assertFootPadsPlanted(f, ONE_MM, `${label}_peck`);
  }
});
