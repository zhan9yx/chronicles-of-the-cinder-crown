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
  CreaturePoseCrossfader,
  EXTENDED_EMERGENT_ACTIONS,
  ExtendedCreatureCueDriver,
  INTELLIGENCE_TIERS,
  PUPIL_SHAPES,
  attachLivingEyeController,
  getEligibleExtendedActions,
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

  // High / Medium intelligent families get all 5 including dance
  const intelligentIds = [
    'cfam_goblin_camp_scavenger',
    'cfam_orc_camp_raider',
    'cfam_kobold_tunnel_scout',
    'cfam_lizardfolk_marsh_stalker',
    'cfam_ogre_brute',
    'cfam_antfolk_worker',
    'cfam_boarfolk_raider',
    'cfam_dragonkin_sentinel',
    'cfam_goatman_raider',
    'cfam_vampire_lord',
    'cfam_werewolf_alpha',
    'cfam_treant_elder',
    'cfam_dryad_warden',
    'cfam_bandit_scout',
    'cfam_harpy_windcaller',
    'cfam_troll_berserker',
    'humanoid_guard',
  ];
  for (const id of intelligentIds) {
    const tier = resolveFamilyIntelligenceTier(id);
    assert.ok(
      INTELLIGENCE_TIERS[tier] >= INTELLIGENCE_TIERS.Medium,
      `${id} must be High or Medium intelligence (got ${tier})`
    );
    const keys = getEligibleExtendedActions(id).map((a) => a.key);
    assert.deepEqual(keys, ['doze', 'sleep', 'dance', 'tantrum', 'flee_panic'], id);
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

test('LivingEyeController: blinking, nocturnal dilation, crimson mood shift, glossy cornea, and zero GPU leaks', async () => {
  const coreRec = packSources().find((p) => p.packId === 'pack_fauna_creature_families_core');
  const monRec = packSources().find((p) => p.packId === 'pack_c2_monsters_isekai_ecology');
  const corePack = await readDescriptor(coreRec);
  const monPack = await readDescriptor(monRec);

  // 1. Wolf (nocturnal species) mounts glossy cornea eyes & responds to night/crimson/doze/sleep
  const wolfEntry = corePack.entries.find((e) => e.id === 'cfam_wolf_grey_pack');
  const wolfHandle = wolfEntry.buildVisual({ lodLevel: 1 });
  const wolfCv = convertHandleToThreeGroup(wolfHandle, false, 1, wolfEntry);
  try {
    const eyes = attachLivingEyeController(wolfCv.group, { entry: wolfEntry, handle: wolfHandle });
    assert.equal(eyes.mounted, true);
    assert.equal(eyes.eyeAssemblies.length, 2);

    const corneaMat = eyes.eyeAssemblies[0].corneaMesh.material;
    assert.equal(corneaMat.name, 'eye_cornea');
    assert.ok(corneaMat.roughness <= 0.08, 'cornea must be glossy wet');

    // Track every allocated eye mesh resource
    const eyeGroupL = eyes.mountedRoots[0];
    const eyeGroupR = eyes.mountedRoots[1];
    const tracked = new THREE.Group();
    const counters = trackGpuResources(eyeGroupL);
    const countersR = trackGpuResources(eyeGroupR);
    assert.ok(counters.geoAllocated >= 5 && counters.matAllocated >= 5);
    assert.ok(countersR.geoAllocated >= 5);

    // Day vs Night dilation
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

    // Dispose frees 100% of allocated eye GPU resources idempotently
    eyes.dispose();
    eyes.dispose();
    assert.equal(counters.geoDisposed, counters.geoAllocated);
    assert.equal(counters.matDisposed, counters.matAllocated);
    assert.equal(wolfCv.group.getObjectByName('Turn24LivingEye_L'), undefined);
    assert.equal(tracked.children.length, 0);
  } finally {
    wolfCv.dispose();
    wolfHandle.dispose?.();
  }

  // 2. Headless slime skips eye mounting cleanly without floating artifacts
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
  // All 5 extended emergent keys are present (native `sleep` preserved without duplication, plus 4 appended Turn-24 cues)
  for (const key of ['doze', 'sleep', 'dance', 'tantrum', 'flee_panic']) {
    assert.ok(clipKeys.includes(key), `Goblin StageActionBar must include clipKey ${key}`);
  }
  for (const expected of ['瞌睡', '跳舞', '气急败坏', '落荒而逃']) {
    assert.ok(labels.includes(expected), `Goblin StageActionBar must include ${expected}`);
  }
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

  // Clearing visual disposes eyes cleanly
  viewer._clearActiveVisual();
  assert.equal(viewer._livingEyeController, null);
  assert.equal(goblinCv.group.getObjectByName('Turn24LivingEye_L'), undefined);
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
