/**
 * @file tests/turn24-showcase-extensions.test.js
 * Comprehensive verification suite for Turn-24 Web Showcase upgrades:
 *   1. IntelligenceTier-gated 5 extended creature emergent cues (`doze`, `sleep`,
 *      `dance`, `tantrum`, `flee_panic`) + 0.22s smooth pose cross-fade
 *   2. LivingCreatureEye controller: natural blinking, nocturnal pupil dilation,
 *      hostile crimson mood shift, glossy cornea catchlight, and zero GPU leaks
 *   3. Sculpted non-cube micro-voxel Hero Head (<= 0.018m), 3D articulated
 *      expressions, 3 body archetypes (0.88 / 1.00 / 1.14), and bone-segmented
 *      voxel garment overlay preserving HEAD/NECK/HAND_L/HAND_R
 *   4. Stage-1 Megacity Blueprint Gallery on `preview-portal.html` grounded in
 *      `docs/city_bibles/pilot/site_plan_metrics.json` + strict repo hygiene
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  CLADE_ACTION_CATALOG,
  CREATURE_CLADES,
  CUE_SPEC_REGISTRY,
  CreaturePoseCrossfader,
  EYE_LOD_SWITCH_DISTANCE_M,
  EYE_SCHEMES,
  EXTENDED_EMERGENT_ACTIONS,
  ExtendedCreatureCueDriver,
  INTELLIGENCE_TIERS,
  PUPIL_SHAPES,
  ShowcaseAnatomicalStabilizer,
  attachLivingEyeController,
  clearMotionLibraryData,
  computeBoundedPupilMicro,
  getCladeShowcaseActions,
  getCueTiming,
  getEligibleExtendedActions,
  getMotionLibraryState,
  loadMotionLibraryRules,
  readOptionBEyeSockets,
  registerMotionLibraryData,
  resolveCreatureClade,
  resolveCreatureDignity,
  resolveCreaturePupilShape,
  resolveFamilyIntelligenceTier,
  sampleCreatureEyeState,
} from '../src/dev/showcase/Turn24ShowcaseExtensions.js';
import {
  BODY_ARCHETYPES,
  GARMENT_SEGMENT_BONES,
  HERO_HEAD_VOXEL_SIZE_M,
  PROTECTED_BODY_REGIONS,
} from '../src/dev/showcase/SculptedHeroStageRig.js';
import { buildExpressionPreview } from '../src/dev/showcase/ExpressionPreview.js';
import { AssetMuseumViewer, convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { previewTiming } from '../src/dev/MotionPreview.js';
import { StageActionBarController } from '../src/dev/showcase/StageActionBar.js';
import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { pack as REAL_FACE_PACK } from '../src/content/packs/races_classes/race_facial_expressions/index.js';
import { validateTextHygiene } from '../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function trackGpuResources(root) {
  const seenGeo = new Set();
  const seenMat = new Set();
  const stats = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      stats.geoAllocated += 1;
      obj.geometry.addEventListener('dispose', () => {
        stats.geoDisposed += 1;
      });
    }
    if (obj.material && !seenMat.has(obj.material)) {
      seenMat.add(obj.material);
      stats.matAllocated += 1;
      obj.material.addEventListener('dispose', () => {
        stats.matDisposed += 1;
      });
    }
  });
  return stats;
}

function makeFakeButton(tag = 'button') {
  const classes = new Set();
  const attrs = new Map();
  return {
    tagName: tag.toUpperCase(),
    children: [],
    style: {},
    dataset: {},
    textContent: '',
    title: '',
    hidden: false,
    classList: {
      toggle(cls, force) {
        const next = force === undefined ? !classes.has(cls) : Boolean(force);
        if (next) classes.add(cls);
        else classes.delete(cls);
        return next;
      },
      contains(cls) {
        return classes.has(cls);
      },
    },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    appendChild(child) { this.children.push(child); return child; },
    replaceChildren(...nodes) { this.children = [...nodes]; },
    get childElementCount() { return this.children.length; },
    click() { if (typeof this.onclick === 'function') this.onclick(); },
    remove() {},
  };
}

test('Turn-24 IntelligenceTier gating exposes 5 extended cues selectively and avoids duplicate keys', () => {
  assert.equal(EXTENDED_EMERGENT_ACTIONS.length, 5);
  assert.deepEqual(
    EXTENDED_EMERGENT_ACTIONS.map((a) => [a.key, a.label]),
    [
      ['doze', '瞌睡'],
      ['sleep', '睡觉'],
      ['dance', '跳舞'],
      ['tantrum', '气急败坏'],
      ['flee_panic', '落荒而逃'],
    ]
  );

  // Camp-social intelligent families get all 5 including dance
  const campSocialIds = [
    'cfam_goblin_camp_scavenger',
    'cfam_orc_camp_raider',
    'cfam_kobold_tunnel_scout',
  ];
  for (const id of campSocialIds) {
    const tier = resolveFamilyIntelligenceTier(id);
    assert.ok(
      INTELLIGENCE_TIERS[tier] >= INTELLIGENCE_TIERS.Medium,
      `${id} must be High or Medium intelligence (got ${tier})`
    );
    const keys = getEligibleExtendedActions(id).map((a) => a.key);
    assert.deepEqual(keys, ['doze', 'sleep', 'dance', 'tantrum', 'flee_panic'], id);
  }
  // Non-camp intelligent families keep Medium/High intelligence without goblin celebrate_camp_dance
  const intelligentNonCampIds = [
    'cfam_lizardfolk_marsh_stalker',
    'cfam_ogre_brute',
    'cfam_antfolk_worker',
    'cfam_boarfolk_raider',
    'cfam_dragonkin_sentinel',
    'cfam_goatman_raider',
    'cfam_vampire_lord',
    'cfam_werewolf_alpha',
    'cfam_bandit_scout',
    'cfam_harpy_windcaller',
    'cfam_troll_berserker',
    'humanoid_guard',
  ];
  for (const id of intelligentNonCampIds) {
    const tier = resolveFamilyIntelligenceTier(id);
    assert.ok(
      INTELLIGENCE_TIERS[tier] >= INTELLIGENCE_TIERS.Medium,
      `${id} must be High or Medium intelligence (got ${tier})`
    );
    const keys = getEligibleExtendedActions(id).map((a) => a.key);
    assert.equal(keys.includes('doze') && keys.includes('sleep') && keys.includes('flee_panic'), true, id);
    if (['cfam_dragonkin_sentinel', 'cfam_lizardfolk_marsh_stalker', 'humanoid_guard'].includes(id)) {
      assert.equal(keys.includes('dance'), false, `${id} must NOT inherit goblin celebrate_camp_dance`);
    }
  }
  // Botanical treant/dryad keep Medium/High intelligence without blind tantrum routing
  for (const id of ['cfam_treant_elder', 'cfam_dryad_warden']) {
    const keys = getEligibleExtendedActions(id).map((a) => a.key);
    assert.equal(keys.includes('tantrum'), false, `${id} botanical plant must NEVER get tantrum`);
  }

  // Low beasts hide dance, keep doze/sleep/tantrum/flee_panic
  for (const id of ['cfam_wolf_grey_pack', 'c6_mnt_dapple_saddle_horse', 'c2_fauna_mountain_brown_bear', 'c2_fauna_forest_sika_deer']) {
    assert.equal(resolveFamilyIntelligenceTier(id), 'Low', id);
    const keys = getEligibleExtendedActions(id).map((a) => a.key);
    assert.deepEqual(keys, ['doze', 'sleep', 'tantrum', 'flee_panic'], id);
    assert.equal(keys.includes('dance'), false, `${id} must never dance`);
  }

  // Instinct creatures hide dance, tantrum, and flee_panic
  for (const id of [
    'c2_mon_stalactite_amber_gel_slime',
    'cfam_skeleton_crypt_warden',
    'cfam_zombie_shambler',
    'cfam_cavern_spider',
    'cfam_fire_elemental',
    'c2_mon_colonial_living_plate_armor',
  ]) {
    assert.equal(resolveFamilyIntelligenceTier(id), 'Instinct', id);
    const keys = getEligibleExtendedActions(id).map((a) => a.key);
    assert.deepEqual(keys, ['doze', 'sleep'], id);
  }

  // Native key deduplication: slime with native `sleep` does not duplicate `sleep`
  const slimeKeys = getEligibleExtendedActions('exemplar_slime', ['idle', 'walk', 'run', 'attack', 'sleep']).map((a) => a.key);
  assert.deepEqual(slimeKeys, ['doze']);
});

test('ExtendedCreatureCueDriver & CreaturePoseCrossfader animate real goblin/wolf bones with 0.22s smooth cross-fade', async () => {
  const coreRec = packSources().find((p) => p.packId === 'pack_fauna_creature_families_core');
  assert.ok(coreRec);
  const corePack = await readDescriptor(coreRec);
  const goblinEntry = corePack.entries.find((e) => e.id === 'cfam_goblin_camp_scavenger');
  assert.ok(goblinEntry);

  const handle = goblinEntry.buildVisual({ lodLevel: 1 });
  const converted = convertHandleToThreeGroup(handle, false, 1, goblinEntry);
  try {
    const crossfader = new CreaturePoseCrossfader(converted.group, 0.22);
    const driver = new ExtendedCreatureCueDriver(converted.group, crossfader);
    const head = converted.group.getObjectByName('head');
    const armL = converted.group.getObjectByName('arm_L_upper');
    assert.ok(head && armL);

    const restHeadQuat = head.quaternion.clone();

    // Drive each of the 5 extended cues and confirm distinct non-zero bone articulation
    for (const key of ['doze', 'sleep', 'dance', 'tantrum', 'flee_panic']) {
      assert.equal(driver.apply(key, 0.35), true, key);
      const angleDelta = head.quaternion.angleTo(restHeadQuat);
      assert.ok(angleDelta > 0.05, `${key} must visibly articulate head bone (got ${angleDelta})`);
    }

    // Verify smooth 0.22s quaternion slerp cross-fade from sleep -> dance
    driver.apply('sleep', 0.2);
    const sleepHeadQuat = head.quaternion.clone();
    crossfader.beginTransition(0.22);
    assert.equal(crossfader.isBlending(), true);

    driver.apply('dance', 0.3);
    const targetDanceQuat = head.quaternion.clone();
    crossfader.applyBlend(0.1); // ~45% blend
    const midQuat = head.quaternion.clone();
    assert.ok(midQuat.angleTo(sleepHeadQuat) > 0.02, 'mid-blend must move away from sleep pose');
    assert.ok(midQuat.angleTo(targetDanceQuat) > 0.02, 'mid-blend must not snap instantly to dance pose');

    driver.apply('dance', 0.4);
    crossfader.applyBlend(0.08);
    driver.apply('dance', 0.48);
    crossfader.applyBlend(0.08); // completes 0.22s blend (0.10 + 0.08 + 0.08 >= 0.22)
    assert.equal(crossfader.isBlending(), false);

    driver.dispose();
    crossfader.dispose();
  } finally {
    converted.dispose();
    handle.dispose?.();
  }
});

test('LivingEyeController: explicit eye_cornea binding, zero fallback spheres, nocturnal/mood state, and clean teardown', async () => {
  const coreRec = packSources().find((p) => p.packId === 'pack_fauna_creature_families_core');
  const monRec = packSources().find((p) => p.packId === 'pack_c2_monsters_isekai_ecology');
  const petRec = packSources().find((p) => p.packId === 'pack_c2_pets_companions');
  const corePack = await readDescriptor(coreRec);
  const monPack = await readDescriptor(monRec);
  const petPack = await readDescriptor(petRec);

  // 1. Wolf (Option B eyeSockets with numeric 0xRRGGBB colors) mounts 2 pure voxel-box eyes, zero spheres
  const wolfEntry = corePack.entries.find((e) => e.id === 'cfam_wolf_grey_pack');
  const wolfHandle = wolfEntry.buildVisual({ lodLevel: 1 });
  const wolfCv = convertHandleToThreeGroup(wolfHandle, false, 1, wolfEntry);
  try {
    const eyes = attachLivingEyeController(wolfCv.group, { entry: wolfEntry, handle: wolfHandle });
    assert.equal(eyes.optionB, true, 'wolf eyeSockets must mount Option B eyes');
    assert.equal(eyes.mountedRoots.length, 2, 'wolf mounts exactly 2 Option B socket groups');
    assert.equal(eyes.eyeAssemblies.length, 2);
    for (const a of eyes.eyeAssemblies) {
      assert.match(a.socket.irisHex, /^#[0-9a-f]{6}$/, 'numeric irisHex must normalize to #rrggbb');
      assert.match(a.socket.eyelidHex, /^#[0-9a-f]{6}$/, 'numeric eyelidHex must normalize to #rrggbb');
      assert.ok(a.irisColor, 'species iris color must be applied');
      assert.equal(a.lidMat.color.getHexString(), a.socket.eyelidHex.slice(1));
    }
    const eyeGeoTypes = new Set();
    for (const root of eyes.mountedRoots) {
      root.traverse((n) => {
        if (n.isMesh) eyeGeoTypes.add(n.geometry.type);
      });
    }
    assert.deepEqual([...eyeGeoTypes], ['BoxGeometry'], 'Option B eyes are orthogonal voxel boxes only');
    let sphereCount = 0;
    wolfCv.group.traverse((n) => {
      if (n.isMesh && /Sphere|Circle/.test(n.geometry?.type ?? '')) sphereCount += 1;
    });
    assert.equal(sphereCount, 0, 'must NEVER synthesize SphereGeometry / CircleGeometry eyeballs');
    assert.equal(wolfCv.group.getObjectByName('Turn24LivingEye_L'), undefined);
    assert.equal(wolfCv.group.getObjectByName('Turn24LivingEye_R'), undefined);
    if (eyes.explicitNodes.length > 0) {
      assert.equal(eyes.mounted, true);
      const corneaMat = eyes.explicitNodes[0].material;
      assert.equal(corneaMat.name, 'eye_cornea');
      assert.ok(corneaMat.roughness <= 0.08, 'explicit eye_cornea voxel mesh must be glossy wet');
    }

    // Day vs Night state telemetry & nocturnal glow
    eyes.setAmbientOverride('day');
    const dayState = eyes.update(0, { primitive: 'idle', paused: true });
    eyes.setAmbientOverride('night');
    const nightState = eyes.update(0, { primitive: 'idle', paused: true });
    assert.ok(nightState.pupilDilation > dayState.pupilDilation + 0.2, 'wolf pupil must dilate noticeably at night');
    assert.ok(nightState.nightGlow > 0.2, 'nocturnal wolf must exhibit subtle tapetum eyeshine');

    // Doze half-droop & sleep full close
    const dozeState = eyes.update(0.2, { primitive: 'doze', paused: false });
    assert.ok(dozeState.blinkClosed >= 0.55 && dozeState.blinkClosed <= 0.92);
    const sleepState = eyes.update(0.2, { primitive: 'sleep', paused: false });
    assert.equal(sleepState.blinkClosed, 1.0);
    assert.equal(sleepState.catchlightGain, 0);

    // Hostile crimson shift
    eyes.setHostileMood(true);
    const crimsonState = eyes.update(0, { primitive: 'idle', paused: true });
    assert.equal(crimsonState.mood, 'HostileCrimson');
    assert.ok(crimsonState.irisTintRgb[0] > 0.9 && crimsonState.irisTintRgb[1] < 0.3);

    // Natural blink occurs across a 5-second window
    eyes.setHostileMood(false);
    eyes.setAmbientOverride('day');
    let maxNaturalBlink = 0;
    for (let i = 0; i < 200; i += 1) {
      const s = eyes.update(0.025, { primitive: 'idle', paused: false });
      if (s.blinkClosed > maxNaturalBlink) maxNaturalBlink = s.blinkClosed;
    }
    assert.ok(maxNaturalBlink > 0.7, 'natural blink cycle must trigger over 5 seconds');

    // VerticalSlit cat/lizard widens markedly at night
    assert.equal(resolveCreaturePupilShape('cfam_lizardfolk_marsh_stalker'), PUPIL_SHAPES.VERTICAL_SLIT);
    const catDay = sampleCreatureEyeState({ familyId: 'hearth_ginger_cat', ambientLight01: 0.95, timeSec: 1.0 });
    const catNight = sampleCreatureEyeState({ familyId: 'hearth_ginger_cat', ambientLight01: 0.08, timeSec: 1.0 });
    assert.equal(catDay.pupilShape, PUPIL_SHAPES.VERTICAL_SLIT);
    assert.ok(catNight.pupilDilation > catDay.pupilDilation + 0.4);

    // Dispose is idempotent
    eyes.dispose();
    eyes.dispose();
    assert.equal(wolfCv.group.getObjectByName('Turn24LivingEye_L'), undefined);
  } finally {
    wolfCv.dispose();
    wolfHandle.dispose?.();
  }

  // 2. Socketed pets mount exactly their Option B voxel eyes (never extra snout/chin spheres);
  //    an un-socketed creature without eye_cornea mounts 0 fallback meshes
  for (const petId of ['c5_pet_clover_lop_rabbit', 'c5_pet_carrier_homing_pigeon']) {
    const petEntry = petPack?.entries?.find((e) => e.id === petId);
    if (!petEntry) continue;
    const petHandle = petEntry.buildVisual({ lodLevel: 1 });
    const petCv = convertHandleToThreeGroup(petHandle, false, 1, petEntry);
    try {
      const petEyes = attachLivingEyeController(petCv.group, { entry: petEntry, handle: petHandle });
      assert.equal(petEyes.mountedRoots.length, readOptionBEyeSockets({ entry: petEntry }).length, `${petId} mounts one group per socket`);
      assert.equal(petCv.group.getObjectByName('Turn24LivingEye_L'), undefined);
      assert.equal(petCv.group.getObjectByName('Turn24LivingEye_R'), undefined);
      petEyes.dispose();
    } finally {
      petCv.dispose();
      petHandle.dispose?.();
    }
  }
  const expRec = packSources().find((p) => p.packId === 'pack_fauna_creature_families_expansion');
  const expPack = await readDescriptor(expRec);
  const bareEntry = expPack.entries.find((e) => e.id === 'cfam_man_eating_plant_base');
  assert.equal(readOptionBEyeSockets({ entry: bareEntry }).length, 0, 'fixture must stay un-socketed');
  const bareHandle = bareEntry.buildVisual({ lodLevel: 1 });
  const bareCv = convertHandleToThreeGroup(bareHandle, false, 1, bareEntry);
  try {
    const bareEyes = attachLivingEyeController(bareCv.group, { entry: bareEntry, handle: bareHandle });
    assert.equal(bareEyes.mounted, false, 'un-socketed creature must stay unmounted');
    assert.equal(bareEyes.mountedRoots.length, 0, 'un-socketed creature must get 0 fallback meshes');
    bareEyes.dispose();
  } finally {
    bareCv.dispose();
    bareHandle.dispose?.();
  }

  // 3. Headless slime skips eye mounting cleanly without floating artifacts
  const slimeEntry = monPack.entries.find((e) => e.id === 'c2_mon_stalactite_amber_gel_slime');
  const slimeHandle = slimeEntry.buildVisual({ lodLevel: 1 });
  const slimeCv = convertHandleToThreeGroup(slimeHandle, false, 1, slimeEntry);
  try {
    const slimeEyes = attachLivingEyeController(slimeCv.group, { entry: slimeEntry, handle: slimeHandle });
    assert.equal(slimeEyes.mounted, false);
    assert.equal(slimeEyes.mountedRoots.length, 0);
    slimeEyes.dispose();
  } finally {
    slimeCv.dispose();
    slimeHandle.dispose?.();
  }
});

test('LivingEyeController Option B: eyeSockets drive hard-edged micro-voxel eyelid, pupil aperture, eyeshine, and idempotent GPU disposal', () => {
  const vs = 0.02;
  const socket = (side, x) => ({
    side,
    bone: 'head',
    bounds: { min: [x - 0.02, 0.06, 0.1], max: [x + 0.02, 0.1, 0.12] },
    center: [x, 0.08, 0.11],
    facing: [0, 0, 1],
    voxelSize: vs,
    pupilShape: PUPIL_SHAPES.VERTICAL_SLIT,
    irisHex: '#d8a030',
    eyelidHex: '#4a3a2c',
    nocturnal: true,
  });
  const makeRig = () => {
    const root = new THREE.Group();
    const head = new THREE.Group();
    head.name = 'head';
    root.add(head);
    return { root, head };
  };
  const countMeshes = (root) => {
    let n = 0;
    root.traverse((o) => {
      if (o.isMesh) n += 1;
    });
    return n;
  };
  const isWholeSteps = (v, step) => Math.abs(v / step - Math.round(v / step)) < 1e-9;

  // Neither eyeSockets[] nor eye_cornea: strictly unmounted, 0 added meshes.
  const bare = makeRig();
  const bareEyes = attachLivingEyeController(bare.root, { entry: { id: 'test_bare_beast' } });
  assert.equal(bareEyes.mounted, false);
  assert.equal(bareEyes.optionB, false);
  assert.equal(countMeshes(bare.root), 0);
  bareEyes.dispose();

  // Invalid sockets (oblique facing, unknown bone, bad side) are dropped, never guessed.
  const invalid = [
    { ...socket('L', -0.03), facing: [0.5, 0, 0.5] },
    { ...socket('R', 0.03), bone: 'missing_bone' },
    { ...socket('X', 0.03) },
  ];
  assert.equal(readOptionBEyeSockets({ entry: { eyeSockets: invalid } }).length, 1);
  const bad = makeRig();
  const badEyes = attachLivingEyeController(bad.root, { entry: { id: 'test_bad_owl', eyeSockets: invalid } });
  assert.equal(badEyes.mounted, false);
  assert.equal(countMeshes(bad.root), 0);
  badEyes.dispose();

  // Valid L/R sockets mount pure orthogonal voxel layers under the socket bone
  // using approved Option 2 (Near LOD0) + Option 1 (Far LOD1), flush recessed with bounded pupil <= 60%.
  const { root, head } = makeRig();
  const eyes = attachLivingEyeController(root, { entry: { id: 'test_marsh_owl', eyeSockets: [socket('L', -0.03), socket('R', 0.03)] } });
  assert.equal(eyes.mounted, true);
  assert.equal(eyes.optionB, true);
  assert.equal(eyes.eyeScheme, 'option2_near_option1_far');
  assert.equal(eyes.eyeAssemblies.length, 2);
  assert.equal(eyes.mountedRoots.length, 2);
  assert.ok(eyes.mountedRoots.every((g) => g.parent === head));
  const geoTypes = new Set();
  root.traverse((o) => {
    if (o.isMesh) geoTypes.add(o.geometry.type);
  });
  assert.deepEqual([...geoTypes], ['BoxGeometry']);

  eyes.setAmbientOverride('day');
  const dayState = eyes.update(0, { primitive: 'idle', paused: true, distanceM: 1.5 });
  const a = eyes.eyeAssemblies[0];
  assert.equal(a.cols, 2);
  assert.equal(a.rows, 2);
  assert.equal(a.lodLevel, 0, 'close-up distance < 4.5m selects Option 2 Near LOD0');
  assert.equal(a.lodMode, EYE_SCHEMES.OPTION2_NEAR);
  assert.equal(a.nearGroup.visible, true);
  assert.equal(a.farGroup.visible, false);
  const dayPupilW = a.pupil.scale.x;
  assert.ok(isWholeSteps(a.pupil.scale.x, a.pv) && isWholeSteps(a.pupil.scale.y, a.pv));
  assert.ok(a.pupilWidthRatio <= 0.6 && a.pupilHeightRatio <= 0.6, 'bounded pupil must NEVER span 100% of socket height/width');
  assert.ok(a.lid.position.z + a.lid.scale.z * 0.5 <= a.front + 1e-6, 'eyelid shutter must stay strictly flush inside socket (zero protruding slab)');
  assert.ok(a.catchlight.position.z + a.catchlight.scale.z * 0.5 <= a.front + 1e-6, 'catchlight must stay flush inside cornea');
  assert.equal(a.lid.visible, dayState.blinkClosed * a.rows >= 0.5);

  // Far distance switches cleanly to Option 1 Far LOD1 (NO Option 3!)
  eyes.update(0, { primitive: 'idle', paused: true, distanceM: EYE_LOD_SWITCH_DISTANCE_M + 2.0 });
  assert.equal(a.lodLevel, 1, 'far distance >= 4.5m selects Option 1 Far LOD1');
  assert.equal(a.lodMode, EYE_SCHEMES.OPTION1_FAR);
  assert.equal(a.nearGroup.visible, false);
  assert.equal(a.farGroup.visible, true);

  // Switch back to Near LOD0 + Night Dilated: verify Bright Cat Night-Eye luminous amber-gold iris rim + catchlight!
  eyes.setAmbientOverride('night');
  const nightState = eyes.update(0, { primitive: 'idle', paused: true, distanceM: 1.4 });
  assert.equal(a.lodLevel, 0);
  assert.ok(nightState.pupilDilation > dayState.pupilDilation);
  assert.ok(a.pupil.scale.x > dayPupilW, 'slit aperture must widen by whole micro-voxels at night');
  assert.ok(isWholeSteps(a.pupil.scale.x, a.pv));
  assert.ok(a.pupilWidthRatio <= 0.6 && a.pupilHeightRatio <= 0.6, 'even night-dilated pupil stays <= 60% leaving glowing iris rim');
  assert.ok(a.irisRimMat.emissiveIntensity >= 0.72, 'Option 2 night dilated mode must keep vivid glowing nocturnal iris rim');
  assert.ok(a.irisRimMat.emissive.r > 0.9 && a.irisRimMat.emissive.g > 0.5 && a.irisRimMat.emissive.b < 0.15, 'amber nocturnal iris rim must glow amber-gold (linear RGB)');
  assert.equal(a.irisRimMat.emissive.getHexString(), 'fac848', 'amber nocturnal iris rim sRGB hex must be vivid #fac848');
  assert.equal(a.catchlight.visible, true, 'night dilated mode must keep bright specular catchlight visible');
  assert.ok(a.pupilMat.emissiveIntensity >= 0.2, 'nocturnal socket preserves subtle tapetum eyeshine');

  // Emerald-eyed cat chooses luminous emerald nocturnal iris rim in Option 2 night mode!
  const emRig = makeRig();
  const emSocket = { ...socket('L', -0.03), irisHex: '#28c864' };
  const emEyes = attachLivingEyeController(emRig.root, { entry: { id: 'test_emerald_cat', eyeSockets: [emSocket] } });
  emEyes.setAmbientOverride('night');
  emEyes.update(0, { primitive: 'idle', paused: true, distanceM: 1.2 });
  const emA = emEyes.eyeAssemblies[0];
  assert.ok(emA.irisRimMat.emissiveIntensity >= 0.72 && emA.irisRimMat.emissive.g > emA.irisRimMat.emissive.r, 'emerald cat must glow emerald nocturnal rim');
  emEyes.dispose();

  // Compound arthropod pupilShape is accepted in readOptionBEyeSockets & mounts faceted ommatidia (zero null drops!)
  assert.equal(PUPIL_SHAPES.COMPOUND, 'Compound');
  const crabSocket = {
    side: 'L',
    bone: 'head',
    bounds: { min: [-0.04, 0.04, 0.04], max: [-0.02, 0.06, 0.06] },
    center: [-0.03, 0.05, 0.05],
    facing: [-1, 0, 0],
    voxelSize: 0.01,
    pupilShape: 'Compound',
    irisHex: '#7ceeff',
    eyelidHex: '#9b5a68',
    nocturnal: false,
  };
  const parsedCrab = readOptionBEyeSockets({ entry: { eyeSockets: [crabSocket] } });
  assert.equal(parsedCrab.length, 1);
  assert.equal(parsedCrab[0].pupilShape, 'Compound', 'Compound arthropod sockets must NEVER silently drop to null');
  const crabRig = makeRig();
  const crabEyes = attachLivingEyeController(crabRig.root, { entry: { id: 'p3f_crystal_shell_crab', eyeSockets: [crabSocket] } });
  assert.equal(crabEyes.mounted, true);
  assert.equal(crabEyes.eyeAssemblies[0].compoundGroup.visible, true, 'Compound eye mounts faceted ommatidia grid');
  assert.equal(crabEyes.eyeAssemblies[0].pupil.visible, false, 'Compound eye must not draw black slit pupil');
  crabEyes.dispose();

  // Bounded pupil math never spans 100% of a 6x6 cat or 8x4 deer eye face
  const [catDayW, catDayH] = computeBoundedPupilMicro(PUPIL_SHAPES.VERTICAL_SLIT, 0.3, 6, 6);
  const [deerDayW, deerDayH] = computeBoundedPupilMicro(PUPIL_SHAPES.HORIZONTAL_RECT, 0.3, 8, 4);
  assert.ok(catDayW / 6 <= 0.6 && catDayH / 6 <= 0.6, `cat day pupil must stay <= 60% (got ${catDayW}x${catDayH})`);
  assert.ok(deerDayW / 8 <= 0.6 && deerDayH / 4 <= 0.6, `deer day pupil must stay <= 60% (got ${deerDayW}x${deerDayH})`);

  // Eyelid shutter slides down in whole-voxel rows only & shows Option 2 Rev C3 lash bar.
  const doze = eyes.update(0.2, { primitive: 'doze', paused: false, distanceM: 1.4 });
  assert.ok(doze.blinkClosed > 0.5);
  assert.equal(a.lid.visible, true);
  assert.equal(a.lashBar.visible, true, 'Option 2 near half-blink shows Rev C3 horizontal lash crease');
  assert.ok(isWholeSteps(a.lid.scale.y, a.vs));
  assert.equal(a.lid.scale.x, a.cols * a.vs);
  eyes.update(0.2, { primitive: 'sleep', paused: false, distanceM: 1.4 });
  assert.equal(a.lid.scale.y, a.rows * a.vs);
  assert.equal(a.catchlight.visible, false);

  eyes.setHostileMood(true);
  eyes.update(0, { primitive: 'idle', paused: true, distanceM: 1.4 });
  assert.ok(a.pupilMat.emissive.r > 0.9 && a.pupilMat.emissive.g < 0.3);
  assert.ok(a.irisRimMat.emissive.r > 0.9 && a.irisRimMat.emissive.g < 0.3);

  // Idempotent GPU disposal of every created geometry and material.
  let disposed = 0;
  for (const res of [...eyes._geos, ...eyes._mats]) res.addEventListener('dispose', () => (disposed += 1));
  const expected = eyes._geos.length + eyes._mats.length;
  eyes.dispose();
  eyes.dispose();
  assert.equal(disposed, expected);
  assert.equal(head.children.length, 0);
  assert.equal(countMeshes(root), 0);
});

test('AssetMuseumViewer integrates Turn-24 extended actions, eye chips, light-preset sync, and clean teardown', async (t) => {
  const coreRec = packSources().find((p) => p.packId === 'pack_fauna_creature_families_core');
  const corePack = await readDescriptor(coreRec);
  const goblinEntry = corePack.entries.find((e) => e.id === 'cfam_goblin_camp_scavenger');
  const goblinHandle = goblinEntry.buildVisual({ lodLevel: 1 });
  const goblinCv = convertHandleToThreeGroup(goblinHandle, false, 1, goblinEntry);

  const controls = makeFakeButton('div');
  const origDoc = globalThis.document;
  globalThis.document = {
    getElementById: (id) => (id === 'preview-controls' ? controls : null),
    createElement: (tag) => makeFakeButton(tag),
    querySelectorAll: () => [],
  };
  const stageBar = new StageActionBarController();
  const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
    currentItem: { entry: goblinEntry, packId: coreRec.packId, domain: 'fauna' },
    activeBuiltHandle: goblinHandle,
    activeConverted: goblinCv,
    lightPresetIdx: 0,
    paused: false,
    autoSpin: false,
    _isHidden: false,
    _contextLost: false,
    turntableGroup: new THREE.Group(),
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(),
    target: new THREE.Vector3(),
    hemiLight: new THREE.HemisphereLight(),
    sunLight: new THREE.DirectionalLight(),
    rimLight: new THREE.DirectionalLight(),
    renderer: { toneMappingExposure: 1, render() {} },
    stageActionBar: stageBar,
    requestRender() {},
  });
  viewer.turntableGroup.add(goblinCv.group);
  viewer.scene.background = new THREE.Color(0xcce8fd);

  t.after(() => {
    viewer._clearActiveVisual();
    goblinCv.dispose();
    goblinHandle.dispose?.();
    if (origDoc === undefined) delete globalThis.document;
    else globalThis.document = origDoc;
  });

  viewer._configurePreview(goblinHandle, false);
  const clipKeys = stageBar.state.items.map((it) => it.clipKey);
  const labels = stageBar.state.items.map((it) => it.label);
  // Deduplicated goblin life/social/combat keys: one sleep/rest (no duplicate doze+sleep) and vivid nimble_stab
  for (const key of ['sleep', 'dance', 'tantrum', 'flee_panic', 'loot_rummage', 'cackle_taunt', 'bicker_quarrel', 'cower_beg', 'nimble_stab']) {
    assert.ok(clipKeys.includes(key), `Goblin StageActionBar must include clipKey ${key}`);
  }
  assert.equal(clipKeys.includes('doze') && clipKeys.includes('sleep'), false, 'doze and sleep must deduplicate into one sleep/rest button');
  assert.ok(clipKeys.length <= 18, `Goblin StageActionBar must stay compact (got ${clipKeys.length})`);
  for (const expected of ['翻找战利品', '怪笑挑衅', '推搡争吵', '畏缩求饶', '刁钻低刺', '篝火蹦跳', '气急败坏', '落荒而逃']) {
    assert.ok(labels.includes(expected), `Goblin StageActionBar must include ${expected}`);
  }
  assert.ok(viewer._anatomicalStabilizer instanceof ShowcaseAnatomicalStabilizer);
  assert.equal(viewer._curatedClipOverrides.get('attack'), 'nimble_stab');
  const lightToggle = stageBar.state.extraToggles.find((x) => x.id === 't24_eye_lighting');
  const moodToggle = stageBar.state.extraToggles.find((x) => x.id === 't24_eye_mood');
  assert.ok(lightToggle && moodToggle, 'LivingEyeController toggles must appear on StageActionBar');

  // Switch to dance -> activates extended driver & starts smooth cross-fade
  const danceIdx = stageBar.state.items.findIndex((it) => it.clipKey === 'dance');
  stageBar.selectIndex(danceIdx);
  assert.equal(viewer.activeClip, 'dance');
  assert.equal(viewer._activeClipIsExtended, true);
  assert.equal(viewer._creatureCrossfader.isBlending(), true);

  // Tick a frame and verify eye & crossfader step cleanly
  viewer.lastTick = performance.now() - 40;
  viewer._tick();
  assert.ok(viewer.clipTime > 0);

  // Toggle eye chips
  lightToggle.onToggle();
  assert.equal(viewer._livingEyeController.getAmbientMode(), 'night');
  moodToggle.onToggle();
  assert.equal(viewer._livingEyeController.isHostileMood(), true);

  // Switching to moonlight preset syncs eye lighting cleanly
  viewer.setLightPreset('moonlight');
  assert.equal(viewer._livingEyeController.getAmbientMode(), 'night');

  // Clearing visual disposes eyes and stabilizer cleanly
  viewer._clearActiveVisual();
  assert.equal(viewer._livingEyeController, null);
  assert.equal(viewer._anatomicalStabilizer, null);
  assert.equal(goblinCv.group.getObjectByName('Turn24LivingEye_L'), undefined);
});

async function loadCreatureEntriesById(ids) {
  const want = new Set(ids);
  const found = new Map();
  for (const rec of packSources()) {
    if (found.size === want.size) break;
    const pack = await readDescriptor(rec);
    for (const entry of pack.entries || []) {
      if (want.has(entry.id)) {
        found.set(entry.id, { entry, packId: rec.packId });
      }
    }
  }
  return found;
}

test('All 22 clades (including dragon/construct/plant/aquatic) resolve distinct cues with dignity gating & zero mandrake->bird_raptor bug', async () => {
  assert.equal(CREATURE_CLADES.length, 22);

  const sampleSubjects = [
    ['c7_apex_blacksteel_taildrake', 'dragon', 'wing_mantle', 'tail_lash'],
    ['c4_ca_mon_steam_slag_furnace_golem', 'construct', 'core_hum_idle', 'seismic_slam'],
    ['c2_mon_shrieking_abyss_mandrake', 'plant', 'root_anchor_sway', 'root_tendril_slam'],
    ['c10_amb_stream_red_koi', 'aquatic', 'fin_hover_idle', 'jaw_snap_lunge'],
    ['cfam_goblin_camp_scavenger', 'goblin', 'loot_rummage', 'nimble_stab'],
    ['cfam_skeleton_crypt_warden', 'skeleton', 'bone_rattle_idle', 'rigid_hack'],
    ['cfam_boar_bramble_wild', 'boarfolk_pig', 'snout_root_soil', 'tusk_gore'],
    ['cfam_wolf_grey_pack', 'wolf', 'pack_howl', 'canid_lunge_bite'],
    ['cfam_hound_domestic_companion', 'dog', 'play_bow', 'canid_lunge_bite'],
    ['cfam_cat_mouser_domestic', 'cat', 'paw_lick_groom', 'feline_pounce_rake'],
    ['c4_wildlife_chicken', 'poultry_waterfowl', 'rooster_crow', 'beak_peck_spur'],
    ['c4_wildlife_sheep', 'sheep_goat', 'ruminate_cud', 'horn_headbutt'],
    ['c4_wildlife_sparrow', 'bird_raptor', 'wing_fan_display', 'raptor_talon_dive'],
    ['cfam_bear_mossback_wild', 'bear', 'bipedal_stand_roar', 'bear_maul'],
    ['c4_wildlife_deer', 'deer', 'grazing_alert', 'antler_gore'],
    ['cfam_slime_mire_gel', 'slime', 'gel_breathe_pulse', 'gel_wobble_slam'],
    ['cfam_spider_cave_weaver', 'spider', 'web_weave', 'venom_fang_strike'],
    ['c4_wildlife_frog', 'frog', 'throat_sac_croak', 'tongue_snap_lunge'],
    ['cfam_lizardfolk_marsh_stalker', 'lizardfolk', 'sun_bask_flat', 'tail_whip_sweep'],
    ['c4_wildlife_cattle', 'horse_cattle', 'standing_doze', 'horn_sweep_charge'],
    ['cfam_ogre_crag_brute', 'ogre_troll', 'chest_beat_roar', 'colossal_overhead_smash'],
    ['c2_rc_race_morningstar_human', 'humanoid', 'guard_stand', 'heroic_slash'],
  ];

  const distinctActionSignatures = new Set();
  const distinctAttackKeys = new Set();

  for (const [id, expectedClade, expectedLifeKey, expectedCombatKey] of sampleSubjects) {
    assert.equal(resolveCreatureClade(id), expectedClade, `${id} clade mismatch`);
    const pack = getCladeShowcaseActions(id, []);
    assert.equal(pack.clade, expectedClade);
    const keys = pack.actions.map((a) => a.key);
    assert.ok(keys.includes(expectedLifeKey), `${expectedClade} missing life/social cue ${expectedLifeKey}`);
    assert.ok(keys.includes(expectedCombatKey), `${expectedClade} missing combat cue ${expectedCombatKey}`);
    assert.equal(pack.overrides.get('attack'), expectedCombatKey, `${expectedClade} curated attack mismatch`);
    assert.ok(keys.length >= 4, `${expectedClade} should expose rich actions (got ${keys.length})`);
    distinctActionSignatures.add(keys.join(','));
    distinctAttackKeys.add(expectedCombatKey);
    for (const k of keys) {
      assert.ok(CUE_SPEC_REGISTRY[k], `Cue ${k} must exist in CUE_SPEC_REGISTRY`);
    }
  }

  // Far beyond the original 5 actions: >= 20 unique clade rosters and >= 19 unique clade attacks
  assert.ok(distinctActionSignatures.size >= 20, `Expected rich distinct clade rosters, got ${distinctActionSignatures.size}`);
  assert.ok(distinctAttackKeys.size >= 19, `Expected distinct clade attacks, got ${distinctAttackKeys.size}`);

  // Zero mandrake -> bird_raptor substring hijack & zero preen/tantrum on mandrake!
  assert.equal(resolveCreatureClade('c2_mon_shrieking_abyss_mandrake'), 'plant');
  const mandrakeKeys = getCladeShowcaseActions('c2_mon_shrieking_abyss_mandrake', []).actions.map((a) => a.key);
  assert.equal(mandrakeKeys.includes('preen'), false, 'mandrake must NEVER preen feathers');
  assert.equal(mandrakeKeys.includes('raptor_talon_dive'), false, 'mandrake must NEVER dive like a raptor');
  assert.equal(mandrakeKeys.includes('tantrum'), false, 'mandrake must NEVER throw tantrum');

  // Dragons get true dragon clade + ApexRegal dignity, ZERO tantrum/preen/ruminate_cud!
  for (const drakeId of ['c7_apex_blacksteel_taildrake', 'c6_mhe_redscale_wyvern', 'c6_mnt_magma_saddle_drake']) {
    assert.equal(resolveCreatureClade(drakeId), 'dragon', `${drakeId} must resolve to dragon clade`);
    assert.equal(resolveCreatureDignity(drakeId), 'ApexRegal');
    const dKeys = getCladeShowcaseActions(drakeId, []).actions.map((a) => a.key);
    assert.ok(dKeys.includes('wing_mantle') && dKeys.includes('smoke_exhale') && dKeys.includes('tail_lash'));
    assert.equal(dKeys.includes('tantrum'), false, `${drakeId} dragon must NEVER throw tantrum`);
    assert.equal(dKeys.includes('preen'), false, `${drakeId} dragon must NEVER preen feathers`);
    assert.equal(dKeys.includes('ruminate_cud'), false, `${drakeId} dragon must NEVER ruminate cud`);
  }

  // Constructs & aquatic fish get ZERO tantrum/preen/bone_rattle_idle/heroic_slash
  const golemKeys = getCladeShowcaseActions('c4_ca_mon_steam_slag_furnace_golem', []).actions.map((a) => a.key);
  assert.equal(golemKeys.includes('tantrum'), false);
  assert.equal(golemKeys.includes('bone_rattle_idle'), false);
  const koiKeys = getCladeShowcaseActions('c10_amb_stream_red_koi', []).actions.map((a) => a.key);
  assert.equal(koiKeys.includes('tantrum'), false);
  assert.equal(koiKeys.includes('heroic_slash'), false);

  // Graceful data/motion_library/ pure-data loader & override registry
  const absentRes = await loadMotionLibraryRules('data/nonexistent_motion_library');
  assert.equal(absentRes.loaded, false);
  const regRes = registerMotionLibraryData({
    source: 'test_motion_lib',
    taxonomy: {
      cladeOverrides: { custom_clockwork_wyrm: 'dragon' },
      forbiddenByClade: { wolf: ['tantrum'] },
    },
  });
  assert.equal(regRes.loaded, true);
  assert.equal(getMotionLibraryState().cladeOverrides, 1);
  assert.equal(resolveCreatureClade('custom_clockwork_wyrm'), 'dragon');
  assert.equal(getCladeShowcaseActions('cfam_wolf_grey_pack', []).actions.some((a) => a.key === 'tantrum'), false);
  clearMotionLibraryData();
  assert.equal(getMotionLibraryState().loaded, false);

  // Skeleton strictly forbids dance/tantrum/flee_panic/biting
  const skelPack = getCladeShowcaseActions('cfam_skeleton_crypt_warden', []);
  const skelKeys = skelPack.actions.map((a) => a.key);
  assert.equal(skelKeys.includes('dance'), false);
  assert.equal(skelKeys.includes('tantrum'), false);
  assert.equal(skelKeys.includes('flee_panic'), false);
  assert.equal(skelKeys.some((k) => k.includes('bite')), false);

  // Boarfolk (Medium intelligence) unlocks war_dance whereas wild pig (Low) omits war_dance
  assert.equal(getCladeShowcaseActions('cfam_boarfolk_raider', []).actions.some((a) => a.key === 'war_dance'), true);
  assert.equal(getCladeShowcaseActions('c4_wildlife_pig', []).actions.some((a) => a.key === 'war_dance'), false);

  // Cattle must never match cat!
  assert.equal(resolveCreatureClade('c4_wildlife_cattle'), 'horse_cattle');
  assert.ok(CLADE_ACTION_CATALOG.horse_cattle.actions.includes('horn_sweep_charge'));
  assert.ok(CLADE_ACTION_CATALOG.horse_cattle.actions.includes('rear_double_kick'));
});

test('ShowcaseAnatomicalStabilizer & ExtendedCreatureCueDriver fix idle jitter, joint polarity, bird preen, frog sink, and attack cadence on 9 real built creatures', async () => {
  const realIds = [
    'cfam_wolf_grey_pack',
    'cfam_goblin_camp_scavenger',
    'c4_wildlife_chicken',
    'c4_wildlife_sparrow',
    'c4_wildlife_cattle',
    'c4_wildlife_frog',
    'cfam_ogre_crag_brute',
    'cfam_skeleton_crypt_warden',
    'cfam_slime_mire_gel',
  ];
  const entries = await loadCreatureEntriesById(realIds);
  assert.equal(entries.size, realIds.length, 'All 9 real benchmark creatures must load');

  const rad2deg = 180 / Math.PI;
  const measuredWindup = {};

  for (const id of realIds) {
    const { entry } = entries.get(id);
    const handle = entry.buildVisual({ lodLevel: 1 });
    const cv = convertHandleToThreeGroup(handle, false, 1, entry);
    const subject = { entry, handle };
    const cf = new CreaturePoseCrossfader(cv.group, 0.22);
    const stab = new ShowcaseAnatomicalStabilizer(cv.group, subject);
    const driver = new ExtendedCreatureCueDriver(cv.group, cf, subject);
    const cladePack = getCladeShowcaseActions(subject, []);

    try {
      // 1. IDLE leg jitter <= 3 deg and 0 mid-idle knee sign flips across all 9 real creatures
      const legStats = new Map();
      for (let i = 0; i <= 60; i += 1) {
        const t = i * 0.05;
        handle.animate(t, 'idle', previewTiming(handle, 'idle', t));
        if (!handle.rigSchema) cv.syncPose?.();
        stab.stabilize('idle', 0.05, t);
        cv.group.traverse((n) => {
          if (n === cv.group || n.isMesh || !n.name || !/^leg_/.test(n.name)) return;
          let st = legStats.get(n.name);
          if (!st) {
            st = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity, flips: 0, last: 0 };
            legStats.set(n.name, st);
          }
          const rx = n.rotation.x * rad2deg;
          const rz = n.rotation.z * rad2deg;
          st.minX = Math.min(st.minX, rx);
          st.maxX = Math.max(st.maxX, rx);
          st.minZ = Math.min(st.minZ, rz);
          st.maxZ = Math.max(st.maxZ, rz);
          const sgn = rx > 0.5 ? 1 : rx < -0.5 ? -1 : 0;
          if (sgn !== 0) {
            if (st.last !== 0 && st.last !== sgn) st.flips += 1;
            st.last = sgn;
          }
        });
      }
      for (const [boneName, st] of legStats.entries()) {
        const span = Math.max(st.maxX - st.minX, st.maxZ - st.minZ);
        assert.ok(span <= 3.0, `${id} idle ${boneName} angular range must be <= 3 deg (got ${span.toFixed(2)})`);
        assert.equal(st.flips, 0, `${id} idle ${boneName} must have 0 mid-idle sign flips`);
      }

      // 2. Dynamic walk/run anatomical polarity & grounded wing-wrist clamp
      for (const clip of ['walk', 'run']) {
        cf.restoreRestPose();
        for (let i = 0; i <= 50; i += 1) {
          const t = i * 0.05;
          handle.animate(t, clip, previewTiming(handle, clip, t));
          if (!handle.rigSchema) cv.syncPose?.();
          stab.stabilize(clip, 0.05, t);

          const armLL = cv.group.getObjectByName('arm_L_lower');
          const armRL = cv.group.getObjectByName('arm_R_lower');
          if (armLL) assert.ok(armLL.rotation.x <= 0.05, `${id} ${clip} arm_L_lower must not bend backward (got ${armLL.rotation.x})`);
          if (armRL) assert.ok(armRL.rotation.x <= 0.05, `${id} ${clip} arm_R_lower must not bend backward (got ${armRL.rotation.x})`);

          if (id === 'c4_wildlife_chicken') {
            const lLo = cv.group.getObjectByName('leg_L_lower');
            const rLo = cv.group.getObjectByName('leg_R_lower');
            if (lLo) assert.ok(lLo.rotation.x <= 0.05, `chicken ${clip} leg_L_lower must bend backward (got ${lLo.rotation.x})`);
            if (rLo) assert.ok(rLo.rotation.x <= 0.05, `chicken ${clip} leg_R_lower must bend backward (got ${rLo.rotation.x})`);
          }

          if (handle.archetype === 'quadruped') {
            for (const hindName of ['leg_BL_lower', 'leg_BR_lower']) {
              const b = cv.group.getObjectByName(hindName);
              if (b) assert.ok(b.rotation.x <= 0.08, `${id} ${clip} ${hindName} must not whiplash forward (got ${b.rotation.x})`);
            }
            for (const frontName of ['leg_FL_lower', 'leg_FR_lower']) {
              const b = cv.group.getObjectByName(frontName);
              if (b) assert.ok(b.rotation.x >= -0.05, `${id} ${clip} ${frontName} must not buckle backward (got ${b.rotation.x})`);
            }
          }

          if (handle.archetype === 'avian') {
            for (const wName of ['wing_L_wrist', 'wing_R_wrist']) {
              const w = cv.group.getObjectByName(wName);
              if (w) assert.ok(Math.abs(w.rotation.z) <= 0.95, `${id} ${clip} ${wName} over-folded (got ${w.rotation.z})`);
            }
          }
        }
      }

      // 3. Bird preen moves wing >= 12 deg, head/neck >= 18 deg, jaw >= 6 deg (when jaw present)
      if (id === 'c4_wildlife_chicken' || id === 'c4_wildlife_sparrow') {
        assert.equal(cladePack.overrides.get('preen'), 'preen');
        cf.restoreRestPose();
        const wingNode = cv.group.getObjectByName('wing_L_shoulder');
        const headNode = cv.group.getObjectByName('head');
        const neckNode = cv.group.getObjectByName('neck') || cv.group.getObjectByName('neck_0');
        const jawNode = cv.group.getObjectByName('jaw');
        const restWingQ = wingNode.quaternion.clone();
        const restHeadQ = headNode.quaternion.clone();
        const restNeckQ = neckNode.quaternion.clone();
        let maxWingDeg = 0;
        let maxHeadNeckDeg = 0;
        let maxJawDeg = 0;
        for (let i = 0; i <= 70; i += 1) {
          const t = i * 0.05;
          driver.apply('preen', t);
          stab.stabilize('preen', 0.05, t);
          maxWingDeg = Math.max(maxWingDeg, wingNode.quaternion.angleTo(restWingQ) * rad2deg);
          const hn = (headNode.quaternion.angleTo(restHeadQ) + neckNode.quaternion.angleTo(restNeckQ)) * rad2deg;
          maxHeadNeckDeg = Math.max(maxHeadNeckDeg, hn);
          if (jawNode) maxJawDeg = Math.max(maxJawDeg, Math.abs(jawNode.rotation.x) * rad2deg);
        }
        assert.ok(maxWingDeg >= 12, `${id} preen must lift/unfold wing >= 12 deg (got ${maxWingDeg.toFixed(1)})`);
        assert.ok(maxHeadNeckDeg >= 18, `${id} preen must bend head/neck >= 18 deg (got ${maxHeadNeckDeg.toFixed(1)})`);
        if (jawNode) {
          assert.ok(maxJawDeg >= 6, `${id} preen must nibble beak >= 6 deg (got ${maxJawDeg.toFixed(1)})`);
        }
      }

      // 4. Tiny frog (0.12 m) NEVER sinks below -0.20 * H on attack, doze, sleep, or legacy sleep
      if (id === 'c4_wildlife_frog') {
        assert.ok(stab.bodyHeightM <= 0.16, `Expected tiny frog height ~0.12m (got ${stab.bodyHeightM})`);
        cf.restoreRestPose();
        const base = cv.group.getObjectByName('torso');
        const restY = base.position.y;
        const floorLimit = -0.20 * stab.bodyHeightM;
        for (const cue of ['tongue_snap_lunge', 'doze', 'sleep', 'throat_sac_croak']) {
          cf.restoreRestPose();
          for (let i = 0; i <= 40; i += 1) {
            const t = i * 0.05;
            driver.apply(cue, t);
            stab.stabilize(cue, 0.05, t);
            const dy = base.position.y - restY;
            assert.ok(dy >= floorLimit, `frog ${cue} sank underground: dy=${dy.toFixed(4)} < ${floorLimit.toFixed(4)}`);
          }
        }
        // Even legacy sleep (which raw-dropped -0.097m = -81% H!) is guarded safely above -0.20 * H
        cf.restoreRestPose();
        for (let i = 0; i <= 30; i += 1) {
          const t = i * 0.05;
          handle.animate(t, 'sleep', previewTiming(handle, 'sleep', t));
          stab.stabilize('sleep', 0.05, t);
          const dy = base.position.y - restY;
          assert.ok(dy >= floorLimit, `frog legacy sleep sank underground: dy=${dy.toFixed(4)} < ${floorLimit.toFixed(4)}`);
        }
      }

      // 5. Cattle horn_sweep_charge keeps jaw closed (never bites or rears backward like a bear)
      if (id === 'c4_wildlife_cattle') {
        const jaw = cv.group.getObjectByName('jaw');
        const pelvis = cv.group.getObjectByName('pelvis');
        cf.restoreRestPose();
        for (let i = 0; i <= 40; i += 1) {
          const t = i * 0.04;
          driver.apply('horn_sweep_charge', t);
          stab.stabilize('horn_sweep_charge', 0.04, t);
          assert.ok(Math.abs(jaw.rotation.x) <= 0.02, `cattle horn_sweep_charge jaw must stay closed (got ${jaw.rotation.x})`);
          assert.ok(pelvis.rotation.x >= -0.05, `cattle must not rear backward like a bear (got ${pelvis.rotation.x})`);
        }
      }

      // 6. Measure curated attack windup cadence for goblin vs ogre comparison
      const atkKey = cladePack.overrides.get('attack');
      assert.ok(atkKey && CUE_SPEC_REGISTRY[atkKey], `${id} must have curated attack cue`);
      measuredWindup[id] = driver.getCueTiming(atkKey).windupSec;
    } finally {
      driver.dispose();
      stab.dispose();
      cf.dispose();
      cv.dispose();
      handle.dispose?.();
    }
  }

  // Ogre heavy overhead smash windup must be visibly slower than goblin nimble stab (>= 1.45x)
  const ratio = measuredWindup.cfam_ogre_crag_brute / measuredWindup.cfam_goblin_camp_scavenger;
  assert.ok(
    ratio >= 1.45,
    `Ogre attack windup (${measuredWindup.cfam_ogre_crag_brute}s) must be >= 1.45x slower than goblin (${measuredWindup.cfam_goblin_camp_scavenger}s), got ${ratio.toFixed(2)}x`
  );
  // Also confirm standalone getCueTiming preserves >= 1.45x weight separation
  assert.ok(getCueTiming('colossal_overhead_smash', 1.4).windupSec / getCueTiming('nimble_stab', 0.9).windupSec >= 1.45);
});

test('SculptedHeroStageRig & ExpressionPreview: non-cube <=0.018m hero head, 3 archetypes, bone-segmented clothing, zero leaks', async () => {
  assert.ok(HERO_HEAD_VOXEL_SIZE_M <= 0.018, `Hero head voxel size must be <= 0.018m (got ${HERO_HEAD_VOXEL_SIZE_M})`);
  assert.deepEqual(
    Object.values(BODY_ARCHETYPES).map((a) => [a.id, a.heightScale]),
    [
      ['petite', 0.88],
      ['standard', 1.0],
      ['stout', 1.14],
    ]
  );

  for (const id of ['c7_face_human', 'c7_face_elf', 'c7_face_dwarf', 'c7_face_dragonborn', 'c7_face_catfolk']) {
    const entry = REAL_FACE_PACK.entries.find((e) => e.id === id);
    const { handle } = await buildExpressionPreview(entry, { pack: REAL_FACE_PACK });
    const rig = handle.sculptedStageRig;
    assert.ok(rig, `${id}: sculptedStageRig must be attached`);
    assert.ok(rig.headVoxelSizeM <= 0.018);

    // Track every sculpted GPU allocation
    const headCounters = trackGpuResources(rig.headRoot);
    const bodyCounters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
    const seenG = new Set();
    const seenM = new Set();
    for (const mesh of [...rig.bodyMeshes, ...rig.garmentMeshes]) {
      if (!seenG.has(mesh.geometry)) {
        seenG.add(mesh.geometry);
        bodyCounters.geoAllocated += 1;
        mesh.geometry.addEventListener('dispose', () => { bodyCounters.geoDisposed += 1; });
      }
      if (!seenM.has(mesh.material)) {
        seenM.add(mesh.material);
        bodyCounters.matAllocated += 1;
        mesh.material.addEventListener('dispose', () => { bodyCounters.matDisposed += 1; });
      }
    }
    assert.ok(headCounters.geoAllocated >= 6);
    assert.ok(rig.garmentMeshes.length === GARMENT_SEGMENT_BONES.length);

    // Verify every bone-segmented garment mesh is parented directly onto its exact canonical body bone
    const boundBones = rig.garmentMeshes.map((m) => m.parent?.name);
    for (const boneName of GARMENT_SEGMENT_BONES) {
      assert.ok(boundBones.includes(boneName), `${id}: garment segment missing on bone ${boneName}`);
    }
    // Protected regions HEAD, NECK, HAND_L, HAND_R are never covered/hidden by garment
    assert.deepEqual([...PROTECTED_BODY_REGIONS], ['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
    assert.equal(rig.headRoot.visible, true);
    assert.ok(handle.avatar.bones['hand.L'].children.some((c) => c.name === 'SculptedBody_hand_L' && c.visible));
    assert.ok(handle.avatar.bones['hand.R'].children.some((c) => c.name === 'SculptedBody_hand_R' && c.visible));
    assert.ok(handle.avatar.bones.neck.children.some((c) => c.name === 'SculptedBody_neck' && c.visible));

    // Verify sculpted hero expressions articulate 3D jaw, eyebrows, and glossy cornea eyelids
    handle.stage.setExpression('surprised', 1.0, { immediate: true });
    assert.ok(rig.jawPivot.rotation.x > 0.25, `${id}: surprised must open sculpted 3D jaw`);
    handle.stage.setExpression('angry', 1.0, { immediate: true });
    assert.ok(rig.brows.L.rotation.z < -0.2, `${id}: angry must furrow sculpted 3D brows`);

    // Verify 3 body archetypes & outfit toggle via stage commands
    assert.equal(handle.stage.setArchetype('petite').ok, true);
    assert.equal(handle.avatar.root.scale.y, 0.88);
    assert.equal(handle.stage.inspection.archetype, 'petite');

    assert.equal(handle.stage.setArchetype('stout').ok, true);
    assert.equal(handle.avatar.root.scale.y, 1.14);
    assert.equal(handle.avatar.root.scale.x, 1.16);
    assert.equal(handle.stage.inspection.archetype, 'stout');

    assert.equal(handle.stage.toggleOutfit().outfitVisible, false);
    assert.equal(rig.garmentMeshes.every((m) => !m.visible), true);
    assert.equal(handle.stage.toggleOutfit().outfitVisible, true);
    assert.equal(rig.garmentMeshes.every((m) => m.visible), true);

    // Dispose frees 100% of sculpted GPU allocations
    handle.dispose();
    assert.equal(headCounters.geoDisposed, headCounters.geoAllocated, `${id}: sculpted head geo leak`);
    assert.equal(headCounters.matDisposed, headCounters.matAllocated, `${id}: sculpted head mat leak`);
    assert.equal(bodyCounters.geoDisposed, bodyCounters.geoAllocated, `${id}: sculpted body/garment geo leak`);
    assert.equal(bodyCounters.matDisposed, bodyCounters.matAllocated, `${id}: sculpted body/garment mat leak`);
  }
});

test('Stage-1 Megacity Blueprint Gallery on preview-portal.html matches site_plan_metrics.json & strict hygiene', () => {
  const expectedBlueprints = [
    '01-masterplan-axonometric.jpg',
    '02-harbor-to-citadel.jpg',
    '03-elevation-section.jpg',
    '04-module-kit-sheet.jpg',
    '05-topdown-siteplan-v2.jpg',
  ];
  for (const name of expectedBlueprints) {
    const abs = path.join(REPO_ROOT, 'public/art/megacity', name);
    assert.equal(fs.existsSync(abs), true, `Missing megacity blueprint: ${abs}`);
    assert.ok(fs.statSync(abs).size > 100_000, `Megacity blueprint too small: ${name}`);
  }

  const metrics = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'docs/city_bibles/pilot/site_plan_metrics.json'), 'utf8')
  );
  const portalHtml = fs.readFileSync(path.join(REPO_ROOT, 'preview-portal.html'), 'utf8');
  assert.ok(portalHtml.includes('第一主城施工蓝图总览（海港水力阶梯巨城，1.8 km × 1.4 km）'));
  assert.ok(portalHtml.includes('id="megacity-lightbox"'));
  assert.ok(portalHtml.includes('closedby="any"'));
  for (const name of expectedBlueprints) {
    assert.ok(portalHtml.includes(`./art/megacity/${name}`), `preview-portal.html missing ${name}`);
  }
  for (const tier of metrics.tiers) {
    assert.ok(portalHtml.includes(`data-tier="${tier.tierId}"`), `Missing card for ${tier.tierId}`);
    const datumStr = tier.datumYM === 0 ? '基准 0 m' : `基准 +${tier.datumYM} m`;
    assert.ok(portalHtml.includes(datumStr), `Missing elevation ${datumStr} for ${tier.tierId}`);
  }
  assert.ok(portalHtml.includes('+184 m'));

  // Strict hygiene check across all new & modified Turn-24 showcase production files
  const filesToCheck = [
    'src/dev/showcase/Turn24ShowcaseExtensions.js',
    'src/dev/showcase/SculptedHeroStageRig.js',
    'src/dev/showcase/ExpressionPreview.js',
    'src/dev/assetViewerApp.js',
    'src/dev/showcase/showcasePortalApp.js',
    'preview-portal.html',
  ];
  for (const rel of filesToCheck) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(content.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    assert.equal(/backdrop-?filter/i.test(content), false, `Forbidden backdrop-filter in ${rel}`);
    assert.equal(/blur\s*\(/i.test(content), false, `Forbidden blur() in ${rel}`);
    assert.equal(/!important/i.test(content), false, `Forbidden !important in ${rel}`);
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${rel}: ${JSON.stringify(hygiene.errors)}`);
    const ipIssues = scanSourceForCopyAndIp(content, rel).filter((x) => x.severity === 'error');
    assert.equal(ipIssues.length, 0, `Copy/IP errors in ${rel}: ${JSON.stringify(ipIssues)}`);
  }

  // Zero world/ imports in Turn24ShowcaseExtensions and SculptedHeroStageRig
  for (const rel of ['src/dev/showcase/Turn24ShowcaseExtensions.js', 'src/dev/showcase/SculptedHeroStageRig.js']) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/(?:from\s+|import\s*\(\s*)['"][^'"]*\/world\//.test(src), false, `${rel} must not import world/`);
  }
});
