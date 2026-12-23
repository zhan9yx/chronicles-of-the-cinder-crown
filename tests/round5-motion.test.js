import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { Vector3 } from 'three';
import { inferMotionTopology, MAX_CONTACT_RESIDUAL_M, resolveMotionPosturePreview } from '../src/core/creature_motion/MotionProgramRuntime.js';
import { convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { previewTiming } from '../src/dev/MotionPreview.js';
import { MotionStageV2, PRESENTATION_MODES, clearRegisteredMotionProgramV2, registerMotionProgramV2 } from '../src/dev/showcase/MotionStageV2.js';
import { ShowcaseSoftIkRig } from '../src/dev/showcase/ShowcaseSoftIk.js';
import {
  ShowcaseAnatomicalStabilizer,
  getCladeShowcaseActions,
  loadMotionLibraryRules,
  resolveCreatureClade,
  resolveMotionLibraryClade,
} from '../src/dev/showcase/Turn24ShowcaseExtensions.js';
import { ASSET_ENTRY as mammoth } from '../src/content/packs/fauna/b6_p2_frost_woolly_mammoth.js';
import { ASSET_ENTRY as squirrel } from '../src/content/packs/fauna/b6_p2_pine_red_squirrel.js';
import { ASSET_ENTRY as tidalCrab } from '../src/content/packs/fauna/b6_p2_tidal_sand_crab.js';
import { ASSET_ENTRY as sheep } from '../src/content/packs/fauna/b6_p2_highland_wool_sheep.js';
import { ASSET_ENTRY as fox } from '../src/content/packs/fauna/b6_p2_woodland_red_fox.js';
import { ASSET_ENTRY as fireflies } from '../src/content/packs/fauna/ambient_wildlife_and_critters/p3f_nightwood_fireflies.js';
import { ASSET_ENTRY as goblin } from '../src/content/packs/fauna/creature_families_core/fam_goblin_base.js';
import { ASSET_ENTRY as chicken } from '../src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_chicken.js';
import { ASSET_ENTRY as wildlifeSheep } from '../src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_sheep.js';
import { ASSET_ENTRY as creekCrab } from '../src/content/packs/flora/seasonal_crops_orchards_fish/p3f_ironshell_creek_crab.js';
import { ASSET_ENTRY as ray } from '../src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_thermgale_wingsand_ray.js';
import { ASSET_ENTRY as yellowHound } from '../src/content/packs/pets/p3f_courtyard_yellow_hound.js';

const program = JSON.parse(fs.readFileSync(new URL('../public/data/motion_library/motion_program.v2.json', import.meta.url)));

function withStage(entry, inspect) {
  const handle = entry.buildVisual({ id: entry.id, lodLevel: 1 });
  const converted = convertHandleToThreeGroup(handle, false, 1, entry);
  const stage = new MotionStageV2({ program, rootGroup: converted.group, handle, subject: { entry, handle } });
  try {
    return inspect(stage, converted.group, handle, converted.syncPose);
  } finally {
    stage.dispose();
    converted.dispose();
    handle.dispose();
  }
}

function lowestVertexY(group) {
  group.updateMatrixWorld(true);
  const point = new Vector3();
  let y = Infinity;
  group.traverse(node => {
    const positions = node.geometry?.getAttribute('position');
    if (!positions) return;
    for (let i = 0; i < positions.count; i += 1) {
      point.fromBufferAttribute(positions, i).applyMatrix4(node.matrixWorld);
      y = Math.min(y, point.y);
    }
  });
  return y;
}

test('Shared anatomy classification distinguishes representative real asset IDs and contact rigs', async () => {
  await loadMotionLibraryRules();
  for (const [entry, preset, topology, libraryClade] of [
    [mammoth, 'heavy', 'swine_bear', 'megafauna_proboscidean'],
    [fireflies, 'arachnid', 'arachnid', 'arachnid_insect'],
    [tidalCrab, 'arachnid', 'arachnid', 'crustacean_crab'],
    [creekCrab, 'arachnid', 'arachnid', 'crustacean_crab'],
    [squirrel, 'canid', 'canid_felid', 'rodent_lagomorph'],
    [ray, 'aquatic', 'aquatic', 'aquatic_swimmer'],
  ]) {
    withStage(entry, (stage, group, handle) => {
      assert.equal(handle.resolvedMotionFit.preset, preset, entry.id);
      assert.equal(stage.topology, topology, entry.id);
      assert.equal(inferMotionTopology(program, { assetId: entry.id }), topology, entry.id);
      assert.equal(resolveMotionLibraryClade({ entry, handle }).id, libraryClade, entry.id);
      if (preset === 'arachnid') {
        assert.equal(handle.resolvedMotionFit.contacts.length, 4);
        stage.setClip('sleep');
        for (let i = 0; i < 5; i += 1) stage.tick(0.25);
        const lowerName = handle.resolvedMotionFit.contacts.find(contact => contact.id === 'BL').chain[1];
        assert.ok(group.getObjectByName(lowerName).rotation.x > 0.2, `${entry.id} hind curl was clamped away`);
      }
    });
  }
  assert.equal(resolveCreatureClade('clockwork_spider'), 'construct');
  assert.equal(resolveCreatureClade('skeletal_dragon'), 'skeleton');
  assert.equal(resolveCreatureClade('mandrake'), 'plant');
});

test('Posture transitions start at the active cue and real mesh surfaces clear the floor', () => {
  for (const entry of [mammoth, sheep, fox, squirrel, chicken, fireflies]) {
    withStage(entry, (stage, group) => {
      for (let i = 0; i < 12; i += 1) stage.tick(0.25);
      assert.equal(stage.setClip('sleep').restIntent, 'sleep');
      for (let i = 0; i < 14; i += 1) {
        const frame = stage.tick(0.15);
        assert.equal(frame.ok, true);
        assert.equal(frame.diagnostics.restIntent, 'sleep');
        assert.ok(lowestVertexY(group) >= -0.001, `${entry.id} sleep frame ${i} crossed the floor`);
      }
      assert.ok(Math.abs(lowestVertexY(group)) <= 0.001, `${entry.id} sleep never settled onto the floor`);
      if (entry === sheep) {
        assert.ok(group.getObjectByName('leg_FL_lower').rotation.x > 1.4);
        assert.ok(group.getObjectByName('leg_BL_lower').rotation.x < -0.5);
        assert.ok(group.getObjectByName('hoof_FL').rotation.x < -0.4, 'authored hoof channel must be committed');
      }
      if (entry === chicken) assert.ok(group.getObjectByName('leg_L_lower').rotation.x < -0.5);

      stage.setClip('death');
      const early = stage.tick(0.05);
      for (let i = 0; i < 6; i += 1) {
        stage.tick(0.15);
        assert.ok(lowestVertexY(group) >= -0.001, `${entry.id} fall frame ${i} crossed the floor`);
      }
      const settled = stage.tick(0.15);
      assert.notDeepEqual(early.poseFrame.localRotations, settled.poseFrame.localRotations);
      assert.deepEqual(settled.poseFrame.localRotations, stage.tick(0.15).poseFrame.localRotations);
    });
  }
});

test('Goblin sleep settles its pelvis and heels on the floor and respects a raised bedding target', () => {
  withStage(goblin, (stage, group) => {
    stage.setClip('sleep');
    let frame;
    for (let i = 0; i < 18; i += 1) {
      frame = stage.tick(0.1);
      assert.equal(frame.ok, true);
      assert.ok(lowestVertexY(group) >= -MAX_CONTACT_RESIDUAL_M, `sleep frame ${i} crossed the floor`);
    }
    assert.ok(frame.poseFrame.contacts.some(contact => contact.contactId === 'ground_surface' && contact.grounded));
    for (const name of ['pelvis', 'foot_L', 'foot_R']) {
      const bone = group.getObjectByName(name);
      const meshY = Math.min(...bone.children.filter(node => node.isMesh).map(lowestVertexY));
      assert.ok(Math.abs(meshY) <= MAX_CONTACT_RESIDUAL_M, `${name} is at ${meshY} m`);
    }
    for (const side of ['L', 'R']) {
      const knee = group.getObjectByName(`leg_${side}_lower`);
      assert.ok(knee.rotation.x > Math.PI / 9, `${side} knee lost its sleep flexion`);
    }

    const bedY = 0.4;
    stage.setEnvironment({ anchorTargets: [{ anchorId: 'back', positionM: [0, bedY, 0] }] });
    const bedFrame = stage.tick(0.1);
    const back = bedFrame.poseFrame.contacts.find(contact => contact.contactId === 'back');
    assert.equal(back?.targetWorldM[1], bedY);
    assert.equal(back.grounded, true);
    assert.ok(lowestVertexY(group) > MAX_CONTACT_RESIDUAL_M);
  });
});

test('Showcase preserves fitted ground contacts and genuine swing and flight', () => {
  for (const [entry, clips] of [[goblin, ['idle', 'walk', 'run']], [yellowHound, ['prowl']]]) {
    withStage(entry, (_stage, group, handle, syncPose) => {
      const subject = { entry, handle };
      const stabilizer = new ShowcaseAnatomicalStabilizer(group, subject);
      const softIk = new ShowcaseSoftIkRig(group, subject);
      const feet = new Map(handle.resolvedMotionFit.contacts.map(contact => [contact.id, group.getObjectByName(contact.chain.at(-1))]));
      try {
        for (const clip of clips) {
          let sawSwing = false;
          let sawFlight = false;
          for (let i = 1; i <= 180; i += 1) {
            const dt = 1 / 60;
            const t = i * dt;
            const label = `${entry.id} ${clip} frame ${i}`;
            handle.animate(t, clip, previewTiming(handle, clip, t));
            syncPose();
            stabilizer.stabilize(clip, dt, t);
            softIk.applySoftIk(group, t, clip, dt, 0);
            for (const { id, stance, weight } of handle.motionState.supports) {
              const height = lowestVertexY(feet.get(id));
              assert.ok(height >= -MAX_CONTACT_RESIDUAL_M, `${label} foot ${id} crossed the floor by ${-height} m`);
              if (stance && weight > 0) {
                assert.ok(height <= MAX_CONTACT_RESIDUAL_M, `${label} foot ${id} hovered ${height} m in stance`);
              } else if (height > MAX_CONTACT_RESIDUAL_M) {
                sawSwing = true;
              }
            }
            if (handle.motionState.supports.every(foot => !foot.stance)
              && [...feet.values()].every(foot => lowestVertexY(foot) > MAX_CONTACT_RESIDUAL_M)) sawFlight = true;
          }
          if (clip !== 'idle') assert.ok(sawSwing, `${entry.id} ${clip} kept every paw on the floor`);
          if (clip === 'run') assert.ok(sawFlight, 'The run cycle lost its airborne phase');
        }
      } finally {
        stabilizer.dispose();
        softIk.dispose();
      }
    });
  }
});

test('Legacy strikes honor rotated paw geometry without removing airborne frames', () => {
  withStage(yellowHound, (_stage, group, handle, syncPose) => {
    const subject = { entry: yellowHound, handle };
    const stabilizer = new ShowcaseAnatomicalStabilizer(group, subject);
    const ik = new ShowcaseSoftIkRig(group, subject);
    const paws = handle.resolvedMotionFit.contacts.map(c => group.getObjectByName(c.chain[1]));
    let flight = false;
    let contact = false;
    try {
      for (let i = 1; i <= 72; i += 1) {
        const t = i / 60;
        handle.animate(t, 'attack', { ...previewTiming(handle, 'attack', t), actionElapsed: t, distance: 5 });
        syncPose();
        stabilizer.stabilize('attack', 1 / 60, t);
        ik.applySoftIk(group, t, 'attack', 1 / 60, 0);
        const low = Math.min(...paws.map(lowestVertexY));
        assert.ok(low >= -MAX_CONTACT_RESIDUAL_M, `strike frame ${i} penetrated ${-low} m`);
        contact ||= Math.abs(low) < MAX_CONTACT_RESIDUAL_M;
        flight ||= low > 0.01;
      }
      assert.ok(contact && flight);
    } finally {
      stabilizer.dispose();
      ik.dispose();
    }
  });
});

test('Visible rest cues merge resolved aliases while distinct supports and sleep intent stay selectable', async () => {
  await loadMotionLibraryRules();
  registerMotionProgramV2(program);
  try {
    const dog = getCladeShowcaseActions('dog', ['sleep']).actions.map(action => action.key);
    assert.ok(dog.includes('doze'), 'awake sphinx and curled sleep use different poses');
    assert.ok(!dog.includes('curl_sleep_breath'), 'curl sleep aliases duplicate the visible sleep cue');
    const horse = getCladeShowcaseActions('horse', ['sleep']).actions.map(action => action.key);
    assert.ok(!horse.some(key => ['standing_doze', 'curl_sleep_breath', 'doze'].includes(key)));

    const land = resolveMotionPosturePreview(program, { activity: 'sleep', speciesId: 'mallard' }).identity;
    const water = resolveMotionPosturePreview(program, {
      activity: 'sleep', speciesId: 'mallard', environment: { surface: 'water', waterDepthM: 0.6 },
    }).identity;
    const perch = resolveMotionPosturePreview(program, {
      activity: 'sleep', speciesId: 'crow', environment: { surface: 'perch', availableAnchors: ['perch'] },
    }).identity;
    assert.equal(new Set([land, water, perch]).size, 3);
    assert.ok([land, water, perch].every(Boolean));
  } finally {
    clearRegisteredMotionProgramV2();
  }
});

test('Sheep gallop keeps the rendered hooves on their stance anchors and the other limbs above the floor', () => {
  withStage(wildlifeSheep, (stage, group, handle) => {
    const hooves = new Map(handle.resolvedMotionFit.contacts.map(contact => [contact.id, group.getObjectByName(contact.chain.at(-1))]));
    stage.setClip('gallop');
    for (const mode of [PRESENTATION_MODES.TREADMILL, PRESENTATION_MODES.REAL_MOVE]) {
      stage.setPresentationMode(mode);
      const plantedHooves = new Set();
      for (let i = 0; i < 48; i += 1) {
        const { ok, diagnostics } = stage.tick(0.04);
        assert.equal(ok, true);
        assert.ok(lowestVertexY(group) >= -MAX_CONTACT_RESIDUAL_M, `${mode} frame ${i}: surface crossed the floor`);
        for (const { contactId, worldPosM } of diagnostics.activeStanceAnchors) {
          const y = lowestVertexY(hooves.get(contactId));
          assert.ok(Math.abs(y - worldPosM[1]) <= MAX_CONTACT_RESIDUAL_M, `${mode} frame ${i}: hoof ${contactId} was ${y} m above the floor`);
          plantedHooves.add(contactId);
        }
      }
      assert.equal(plantedHooves.size, 4, mode);
    }
  });
});
