import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import batch from '../docs/review_annotations/batch_20261216_03.json' with { type: 'json' };
import { packSources, readDescriptor, selectSources } from '../src/core/asset_runtime/PackSources.js';
import { compileAssetRoutes } from '../src/core/asset_runtime/AssetRoutes.js';
import {
  buildColossalHumpbackWhaleExemplar,
  buildFourFoldWyvernExemplar,
} from '../src/core/asset_runtime/NextGenExemplarBuilders.js';
import { convertHandleToThreeGroup } from '../src/dev/assetViewerApp.js';
import { entry as sandCrab } from '../src/content/packs/fauna/creature_families_wildlife/fam_sand_crab.js';
import { entry as deer } from '../src/content/packs/fauna/creature_families_wildlife/fam_deer.js';
import { jawAngle } from '../src/core/creature_motion/CreatureActions.js';
import { motionDNA } from '../src/core/creature_motion/CreatureMotionDNA.js';
import { evaluateCreatureHandle } from '../scripts/engineering/check-motion-quality.mjs';
import { RACES_CLASSES_PART1_CONFIGS } from '../src/content/packs/races_classes/mastercraftPart1.js';
import { RACES_CLASSES_PART2_CONFIGS } from '../src/content/packs/races_classes/mastercraftPart2.js';

// Wave 7 replaced the default preview mesh with the modular body. Verify
// its bind skeleton too, then exercise the original articulated W500A rig
// for the same ID. Only the latter implements the legacy animate API.
function buildMotionFixture(entry, options) {
  const current = entry.buildVisual(options);
  if (!entry.id.startsWith('c2_rc_race_')) return current;
  try {
    assert.equal(current.assetId, entry.id);
    assert.equal(Object.keys(current.bones).length, 25, entry.id);
    for (const id of ['pelvis', 'forearm.R', 'hand.R', 'foot.L', 'foot.R']) {
      assert.ok(current.bones[id].pos.every(Number.isFinite), entry.id + ' ' + id);
    }
  } finally {
    current.dispose();
  }
  const rig = RACES_CLASSES_PART1_CONFIGS[entry.id] ?? RACES_CLASSES_PART2_CONFIGS[entry.id];
  assert.ok(rig, entry.id);
  return rig.build(entry.id, options);
}

const AFFECTED_18_HUMANOID_IDS = [
  'c2_rc_race_astral_bladekin',
  'c2_rc_race_astral_high_elf',
  'c2_rc_race_clockwork_rock_gnome',
  'c2_rc_race_copperanvil_shield_dwarf',
  'c2_rc_race_dawn_aasimar',
  'c2_rc_race_deepforge_gold_dwarf',
  'c2_rc_race_diplomat_half_elf',
  'c2_rc_race_frostspine_goliath',
  'c2_rc_race_ironthorn_half_orc',
  'c2_rc_race_morningstar_human',
  'c2_rc_race_rivervale_lightfoot_halfling',
  'c2_rc_race_sporelight_myconid_kin',
  'c2_rc_race_steppe_nomad_human',
  'c2_rc_race_underdark_drow',
  'c2_rc_race_wood_elf',
  'hero_body_petite_088',
  'hero_body_standard_100',
  'hero_body_stout_114',
];

async function loadCatalogById() {
  const descriptors = [];
  for (const record of packSources()) {
    if (record.enabled === false) continue;
    descriptors.push(await readDescriptor(record));
  }
  const routes = compileAssetRoutes(descriptors);
  const refs = new Map(routes.select('world').map((row) => [row.assetId, row.packId]));
  const byId = new Map();
  for (const desc of descriptors) {
    for (const entry of desc.entries || []) {
      if (refs.get(entry.id) === desc.packId) byId.set(entry.id, entry);
    }
  }
  return byId;
}

test('W500A Fix 1: whales and winged dragons/wyverns open jaw on generic attack and attack_charge while herbivores/humanoids stay closed', () => {
  // winged_drake DNA infers raptor_talon_dive rather than beak_peck_spur
  const drakeDna = motionDNA({}, 'winged_drake');
  assert.equal(drakeDna.attackStyle, 'raptor_talon_dive');

  for (const h of [buildColossalHumpbackWhaleExemplar(), buildFourFoldWyvernExemplar()]) {
    try {
      const { windup: w, strike: s, recovery: r } = h.motionProfile;
      const max = h.joints.jaw.limits.rx[1];
      for (const key of ['attack', 'attack_charge', h.joints.spine_0 ? 'attack_breach_slam' : 'attack_bite']) {
        const at = (t) => {
          h.animate(t, key, { actionElapsed: t });
          return h.joints.jaw.rotation.x;
        };
        const rest = at(0);
        const peak = at(w);
        assert.ok(peak > 0.6 * max && peak <= max, `${h.assetId} ${key} peak ${peak} should exceed 0.6*${max}`);
        assert.ok(at(0.5 * w) > rest && at(0.5 * w) < peak, `${h.assetId} ${key} windup ramp`);
        assert.ok(at(w + 0.5 * s) > 0.65 * peak && at(w + 0.95 * s) < 0.2 * peak, `${h.assetId} ${key} strike snap`);
        assert.ok(Math.abs(at(w + s + r) - rest) < 1e-4, `${h.assetId} ${key} recovery settle`);
      }
    } finally {
      h.dispose();
    }
  }

  // Herbivores and humanoids remain closed on generic attack and attack_charge
  const deerDna = motionDNA({ idle: 'graze', attackStyle: 'antler_gore' }, 'quadruped');
  const humanDna = motionDNA({ attackStyle: 'nimble_stab' }, 'biped');
  for (const dna of [deerDna, humanDna]) {
    for (const key of ['attack', 'attack_charge']) {
      assert.equal(jawAngle(key, dna.windup, 0.72, 0.018, dna), 0.018, `${dna.archetype} ${key} should stay at rest`);
    }
  }
});

test('W500A Fix 2: four-fold-wing dragons fold wings on ground in idle, walk, and prowl without wrist overfold', () => {
  const h = buildFourFoldWyvernExemplar();
  const cv = convertHandleToThreeGroup(h);
  try {
    const span = (clip) => {
      h.animate(0.6, clip, { distance: 5 });
      cv.group.updateMatrixWorld(true);
      return new THREE.Box3().setFromObject(cv.group, true).getSize(new THREE.Vector3()).x;
    };
    const openSpan = span('fly_glide');
    for (const clip of ['idle', 'walk', 'prowl']) {
      const groundSpan = span(clip);
      assert.ok(
        groundSpan < openSpan * 0.65,
        `wyvern ${clip} span ${groundSpan.toFixed(3)} should be < 65% of fly_glide ${openSpan.toFixed(3)}`
      );
    }
    h.animate(0.6, 'idle', { distance: 5 });
    const wristDeg = Math.abs(h.joints.wing_L_wrist.rotation.z) * (180 / Math.PI);
    assert.ok(wristDeg <= 45, `idle wrist fold ${wristDeg.toFixed(2)} deg must stay <= 45 deg`);
  } finally {
    cv.dispose();
    h.dispose();
  }
});

test('W500A Fix 3: sand_crab idle is non-static via appendage breathing fallback with zero leg/root jitter', () => {
  const h = sandCrab.buildVisual({ lodLevel: 0 });
  try {
    const nodes = Object.values(h.joints);
    const sample = (t) => {
      h.animate(t, 'idle', { distance: 5 });
      return nodes.flatMap((n) => [
        n.rotation.x,
        n.rotation.y,
        n.rotation.z,
        n.position.x,
        n.position.y,
        n.position.z,
      ]);
    };
    const a = sample(0.13);
    const b = sample(0.74);
    assert.ok(a.some((v, i) => Math.abs(v - b[i]) > 1e-5), 'sand_crab idle clip must not be static');

    const audit = evaluateCreatureHandle('sand_crab', h);
    assert.equal(audit.metrics.idleLegJitterRangeDeg, 0, 'sand_crab legs must remain planted during idle');
    assert.equal(audit.metrics.idleRootFloatSinkMm, 0, 'sand_crab body root must not float/sink during idle');
    assert.deepEqual(audit.issues, [], `sand_crab should have zero motion quality issues: ${JSON.stringify(audit.issues)}`);
  } finally {
    h.dispose();
  }
});

test('W500A Fix 4: Morningstar human keeps natural run elbow flexion and armed plate armor stays within <0.25 rad sword-carry envelope', async () => {
  const { packId: p30, targetId: t30 } = batch.annotations[29];
  const pack30 = await readDescriptor(selectSources(packSources(), p30)[0]);
  const e30 = pack30.entries.find((e) => e.id === t30);
  const h30 = buildMotionFixture(e30, { lodLevel: 0, availableActions: e30.availableActions, motionProfile: e30.motionProfile });

  const { packId: p31, targetId: t31 } = batch.annotations[30];
  const pack31 = await readDescriptor(selectSources(packSources(), p31)[0]);
  const e31 = pack31.entries.find((e) => e.id === t31);
  const h31 = e31.buildVisual({ lodLevel: 0, availableActions: e31.availableActions, motionProfile: e31.motionProfile });

  try {
    let maxUnarmedFlex = 0;
    let maxArmedAbs = 0;
    let maxElbowBackward = -Infinity;
    for (let i = 0; i < 64; i += 1) {
      h30.animate(i / 30, 'run');
      const rx30 = h30.joints.arm_R_lower.rotation.x;
      maxUnarmedFlex = Math.max(maxUnarmedFlex, -rx30);
      maxElbowBackward = Math.max(maxElbowBackward, rx30);

      h31.animate(i / 30, 'run');
      const rx31 = h31.joints.arm_R_lower.rotation.x;
      maxArmedAbs = Math.max(maxArmedAbs, Math.abs(rx31));
      maxElbowBackward = Math.max(maxElbowBackward, rx31);
    }
    assert.ok(maxUnarmedFlex >= 0.25, `unarmed Morningstar run elbow flexion ${maxUnarmedFlex.toFixed(4)} must be >= 0.25 rad`);
    assert.ok(maxArmedAbs < 0.25, `armed plate armor run elbow |rx| ${maxArmedAbs.toFixed(4)} must be < 0.25 rad`);
    assert.ok(maxElbowBackward <= 0.05, `forearm elbow must not bend backward (max rx=${maxElbowBackward.toFixed(4)})`);
  } finally {
    h30.dispose();
    h31.dispose();
  }
});

test('W500A Fix 5: all 18 upright humanoid races and hero bodies pass attack_scale_overflow while quadruped attack values are unchanged', async () => {
  const byId = await loadCatalogById();

  for (const id of AFFECTED_18_HUMANOID_IDS) {
    const entry = byId.get(id);
    assert.ok(entry, `catalog entry ${id} must exist`);
    const h = buildMotionFixture(entry, { lodLevel: 0, instanceId: `w500a_${id}` });
    try {
      const res = evaluateCreatureHandle(id, h);
      const overflows = res.issues.filter((i) => i.rule === 'attack_scale_overflow');
      assert.deepEqual(overflows, [], `${id} must have zero attack_scale_overflow issues`);
      assert.ok(
        res.metrics.maxAttackLungeFrac <= 1.25,
        `${id} normalized lunge ${res.metrics.maxAttackLungeFrac} must be <= 1.25`
      );
    } finally {
      h.dispose?.();
    }
  }

  // Quadruped (deer) uses raw lengthM unchanged (heightM <= lengthM * 1.5 and archetype !== 'biped')
  const deerHandle = deer.buildVisual({ lodLevel: 0, instanceId: 'w500a_deer' });
  try {
    const res = evaluateCreatureHandle('fam_deer', deerHandle);
    const lengthM = (deerHandle.bounds?.max?.z ?? 1) - (deerHandle.bounds?.min?.z ?? 0);
    let maxDz = 0;
    const deerClips = ['attack', ...['attack_pounce', 'attack_charge', 'attack_bite'].filter((c) => (deerHandle.availableActions || []).includes(c))];
    for (const clip of deerClips) {
      for (let f = 0; f < 61; f += 1) {
        deerHandle.animate(f / 30, clip, { distance: 5, actionElapsed: f / 30 });
        const main = Object.values(deerHandle.joints).find((j) => j.main);
        if (main) maxDz = Math.max(maxDz, Math.abs(main.position.z - main.pivotLocal.z));
      }
    }
    const rawQuadLunge = Math.round((maxDz / lengthM) * 1000) / 1000;
    assert.equal(res.metrics.maxAttackLungeFrac, rawQuadLunge, 'quadruped attack lunge metric must remain raw dz/lengthM');
    assert.deepEqual(res.issues, [], `deer should remain clean: ${JSON.stringify(res.issues)}`);
  } finally {
    deerHandle.dispose?.();
  }
});
