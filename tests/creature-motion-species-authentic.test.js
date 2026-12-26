import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ARCHETYPE_ACTION_CATALOG,
  SPECIES_AUTHENTIC_CLIPS,
  actionNames,
  allActionNames,
  getArchetypeActionCatalog,
  isSpeciesAuthenticClip,
  jawAngle,
  resolveActionPose,
  sampleCreaturePose,
  sampleSpeciesGelDeform,
  speciesActionNames,
} from '../src/core/creature_motion/CreatureActions.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import {
  ensureHeadlessThreeRuntime,
  loadEnabledCatalogMap,
} from '../scripts/engineering/check-motion-quality.mjs';

const SAMPLE_TIMES = Object.freeze([0, 0.25, 0.5, 0.75]);
const LIMIT_EPS = 1e-4;

const REQUIRED_CLIPS = Object.freeze([
  'wolf_snarl_stalk',
  'bear_rear_roar',
  'boar_mud_wallow',
  'slime_split_pulse',
  'slime_absorb',
  'spider_web_drop',
  'spider_threat_rear',
  'bat_echo_screech',
  'bat_swoop_dive',
  'lizard_swim_ambush',
  'shamble_lunge',
  'corpse_feast',
  'boulder_heave',
  'troll_regen_crouch',
  'goatman_ram_butt',
  'rat_burrow_scurry',
  'bandit_whistle_signal',
]);

const CLIP_TARGET_MONSTERS = Object.freeze([
  ['wolf_snarl_stalk', 'cfam_wolf_grey_pack'],
  ['bear_rear_roar', 'cfam_bear_mossback_wild'],
  ['boar_mud_wallow', 'cfam_boar_bramble_wild'],
  ['slime_split_pulse', 'cfam_slime_mire_gel'],
  ['slime_absorb', 'cfam_slime_mire_gel'],
  ['spider_web_drop', 'cfam_spider_cave_weaver'],
  ['spider_threat_rear', 'cfam_spider_cave_weaver'],
  ['bat_echo_screech', 'cfam_bat_echo_giant'],
  ['bat_swoop_dive', 'cfam_bat_echo_giant'],
  ['lizard_swim_ambush', 'cfam_lizardfolk_marsh_stalker'],
  ['lizard_swim_ambush', 'c6_mhe_cragback_lizard'],
  ['shamble_lunge', 'cfam_zombie_crypt_shambler'],
  ['corpse_feast', 'cfam_zombie_crypt_shambler'],
  ['boulder_heave', 'cfam_ogre_crag_brute'],
  ['troll_regen_crouch', 'cfam_troll_base'],
  ['goatman_ram_butt', 'cfam_goatman_base'],
  ['rat_burrow_scurry', 'cfam_giant_rat_base'],
  ['rat_burrow_scurry', 'cfam_giant_rat_elite'],
  ['bandit_whistle_signal', 'cfam_bandit_base'],
]);

let catalogMap = null;

test.before(async () => {
  await ensureHeadlessThreeRuntime();
  catalogMap = await loadEnabledCatalogMap();
});

function poseDistance(a, b) {
  let sumSq = 0;
  for (const name of Object.keys(a.joints)) {
    if (name === 'root') continue;
    const ja = a.joints[name];
    const jb = b.joints[name];
    if (!ja || !jb) continue;
    sumSq +=
      (ja.rx - jb.rx) ** 2 +
      (ja.ry - jb.ry) ** 2 +
      (ja.rz - jb.rz) ** 2 +
      (ja.px - jb.px) ** 2 +
      (ja.py - jb.py) ** 2 +
      (ja.pz - jb.pz) ** 2 +
      (ja.sx - jb.sx) ** 2 +
      (ja.sy - jb.sy) ** 2 +
      (ja.sz - jb.sz) ** 2;
  }
  return Math.sqrt(sumSq);
}

function assertJointConstraintsAndMatrices(handle, clip, t) {
  const joints = Object.values(handle.joints);
  if (handle.root?.updateMatrixWorld) {
    handle.root.updateMatrixWorld(true);
  }
  const heightM = Math.max(0.05, (handle.bounds?.max?.y ?? 1) - (handle.bounds?.min?.y ?? 0));
  const preset = handle.motionFit?.preset ?? '';
  const arch = handle.archetype ?? '';

  for (const j of joints) {
    if (!j || !j.name) continue;
    const { rotation: r, position: p, scale: sc, limits, object3D } = j;
    assert.ok(
      Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z),
      `${handle.assetId}:${clip}@${t} non-finite rotation on ${j.name}`
    );
    assert.ok(
      Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z),
      `${handle.assetId}:${clip}@${t} non-finite position on ${j.name}`
    );
    if (sc) {
      assert.ok(
        Number.isFinite(sc.x) && Number.isFinite(sc.y) && Number.isFinite(sc.z) && sc.x > 0 && sc.y > 0 && sc.z > 0,
        `${handle.assetId}:${clip}@${t} invalid scale on ${j.name}: ${JSON.stringify(sc)}`
      );
    }
    if (object3D?.matrixWorld?.elements) {
      for (let i = 0; i < 16; i += 1) {
        assert.ok(
          Number.isFinite(object3D.matrixWorld.elements[i]),
          `${handle.assetId}:${clip}@${t} non-finite matrixWorld[${i}] on ${j.name}`
        );
      }
    }
    if (j.name === 'root') continue;

    // Joint limit compliance (zero overflow)
    if (limits) {
      assert.ok(
        r.x >= limits.rx[0] - LIMIT_EPS && r.x <= limits.rx[1] + LIMIT_EPS,
        `${handle.assetId}:${clip}@${t} ${j.name}.rx=${r.x.toFixed(4)} outside [${limits.rx[0]}, ${limits.rx[1]}]`
      );
      assert.ok(
        r.y >= limits.ry[0] - LIMIT_EPS && r.y <= limits.ry[1] + LIMIT_EPS,
        `${handle.assetId}:${clip}@${t} ${j.name}.ry=${r.y.toFixed(4)} outside [${limits.ry[0]}, ${limits.ry[1]}]`
      );
      assert.ok(
        r.z >= limits.rz[0] - LIMIT_EPS && r.z <= limits.rz[1] + LIMIT_EPS,
        `${handle.assetId}:${clip}@${t} ${j.name}.rz=${r.z.toFixed(4)} outside [${limits.rz[0]}, ${limits.rz[1]}]`
      );
      if (limits.bend != null) {
        const bendMag = Math.hypot(r.x, r.y);
        assert.ok(
          bendMag <= limits.bend + LIMIT_EPS,
          `${handle.assetId}:${clip}@${t} ${j.name} bend=${bendMag.toFixed(4)} > ${limits.bend}`
        );
      }
    }

    // Strict anatomical elbow invariant: forearm lower arm never hyperextends (> 0)
    if (/^arm_[LR]_lower$/.test(j.name)) {
      assert.ok(
        r.x <= LIMIT_EPS,
        `${handle.assetId}:${clip}@${t} backward elbow on ${j.name}: rx=${r.x.toFixed(4)}`
      );
    }

    // Strict anatomical knee / hock polarity (respecting explicit one-sided rig limits first, matching CreatureMotionDriver)
    if (/^leg_(?:F|B)?[LR]_lower$/.test(j.name) && preset !== 'arachnid' && arch !== 'arachnid' && arch !== 'crustacean_arachnid') {
      const lim = limits?.rx;
      const expectedSign = lim && lim[0] === 0 && lim[1] > 0 ? 1
        : lim && lim[1] === 0 && lim[0] < 0 ? -1
        : /^leg_F[LR]_lower$/.test(j.name) ? 1
        : /^leg_B[LR]_lower$/.test(j.name) ? -1
        : (arch === 'avian' || arch === 'avian_winged') ? -1
        : (arch === 'biped' && preset === 'humanoid') ? 1
        : 0;
      if (expectedSign > 0) {
        assert.ok(r.x >= -LIMIT_EPS, `${handle.assetId}:${clip}@${t} inverted lower leg ${j.name}: rx=${r.x.toFixed(4)}`);
      } else if (expectedSign < 0) {
        assert.ok(r.x <= LIMIT_EPS, `${handle.assetId}:${clip}@${t} inverted lower leg ${j.name}: rx=${r.x.toFixed(4)}`);
      }
    }

    // Ground sink safety bound on main translating bone
    if (j.main && j.pivotLocal) {
      const dy = p.y - j.pivotLocal.y;
      assert.ok(
        dy >= -0.15 * heightM - 0.01,
        `${handle.assetId}:${clip}@${t} excessive ground sink dy=${dy.toFixed(4)}m (H=${heightM.toFixed(2)}m)`
      );
    }
  }
}

test('canonical creature action taxonomy exports 17 frozen species clips and 8 body archetypes with backward compatibility', () => {
  // Preserve exact 31 legacy base keys for Turn 21 vocabulary compatibility
  assert.equal(Object.keys(actionNames).length, 31);
  assert.equal(Object.keys(SPECIES_AUTHENTIC_CLIPS).length, 17);
  assert.equal(Object.keys(speciesActionNames).length, 17);
  assert.equal(Object.keys(allActionNames).length, 48);

  assert.equal(Object.isFrozen(SPECIES_AUTHENTIC_CLIPS), true);
  assert.equal(Object.isFrozen(ARCHETYPE_ACTION_CATALOG), true);
  assert.equal(creatureVocabulary.speciesClips, SPECIES_AUTHENTIC_CLIPS);
  assert.equal(creatureVocabulary.archetypeCatalog, ARCHETYPE_ACTION_CATALOG);

  const expectedArchetypes = [
    'quadruped',
    'biped',
    'avian_winged',
    'crustacean_arachnid',
    'aquatic',
    'serpentine',
    'gel',
    'floating_ethereal',
  ];
  assert.deepEqual(Object.keys(ARCHETYPE_ACTION_CATALOG), expectedArchetypes);
  for (const arch of expectedArchetypes) {
    const cat = ARCHETYPE_ACTION_CATALOG[arch];
    assert.equal(Object.isFrozen(cat), true);
    assert.ok(cat.locomotion.length >= 4, `${arch} missing locomotion actions`);
    assert.ok(cat.combat.length >= 3, `${arch} missing combat actions`);
    assert.ok(cat.habitForage.length >= 5, `${arch} missing habitForage actions`);
    assert.ok(cat.socialAlert.length >= 3, `${arch} missing socialAlert actions`);
    assert.ok(cat.speciesSignature.length >= 1, `${arch} missing speciesSignature actions`);
  }

  // Verify alias normalization
  assert.equal(getArchetypeActionCatalog('slime_elemental').archetype, 'gel');
  assert.equal(getArchetypeActionCatalog('slime').archetype, 'gel');
  assert.equal(getArchetypeActionCatalog('avian').archetype, 'avian_winged');
  assert.equal(getArchetypeActionCatalog('arachnid').archetype, 'crustacean_arachnid');
  assert.equal(getArchetypeActionCatalog('serpentine_aquatic').archetype, 'aquatic');

  for (const clip of REQUIRED_CLIPS) {
    assert.equal(isSpeciesAuthenticClip(clip), true, `Missing required species clip: ${clip}`);
    assert.equal(creatureVocabulary.isSpeciesClip(clip), true);
    const spec = SPECIES_AUTHENTIC_CLIPS[clip];
    assert.equal(Object.isFrozen(spec), true);
    assert.ok(spec.label.length > 0 && !/\s\u00b7|\u00b7\s/.test(spec.label));
    assert.ok(spec.duration > 0.5 && spec.duration <= 2.5);
    assert.ok(spec.archetypes.length >= 1);
    assert.ok(typeof spec.fallback === 'string' && spec.fallback.length > 0);
  }
});

test('all 17 species-authentic clips produce finite, limit-safe, dynamically articulated poses across real monster builds at t=[0, 0.25, 0.5, 0.75]', () => {
  for (const [clip, entryId] of CLIP_TARGET_MONSTERS) {
    const entry = catalogMap.get(entryId);
    assert.ok(entry, `Catalog entry missing: ${entryId}`);
    const handle = entry.buildVisual({ lodLevel: 1, instanceId: `species_test_${entryId}_${clip}` });
    try {
      const snaps = [];
      let maxDeltaMag = 0;
      for (const t of SAMPLE_TIMES) {
        const snap = sampleCreaturePose(clip, t, handle);
        assert.equal(snap.ok, true, `${entryId}:${clip}@${t} sample failed`);
        assert.equal(snap.finite, true, `${entryId}:${clip}@${t} non-finite sample`);
        assert.equal(snap.resolvedClip, clip, `${entryId}:${clip}@${t} unexpectedly fell back to ${snap.resolvedClip}`);
        assertJointConstraintsAndMatrices(handle, clip, t);
        maxDeltaMag = Math.max(maxDeltaMag, snap.deltaMag);
        snaps.push(snap);
      }

      // Non-trivial pose deviation from bind
      assert.ok(
        maxDeltaMag >= 0.25,
        `${entryId}:${clip} pose deltaMag=${maxDeltaMag.toFixed(4)} too small (< 0.25)`
      );

      // Dynamic motion evolution across t = [0, 0.25, 0.5, 0.75]
      let maxFrameDiff = 0;
      for (let i = 0; i < snaps.length; i += 1) {
        for (let j = i + 1; j < snaps.length; j += 1) {
          maxFrameDiff = Math.max(maxFrameDiff, poseDistance(snaps[i], snaps[j]));
        }
      }
      assert.ok(
        maxFrameDiff >= 0.15,
        `${entryId}:${clip} static pose across t=[0,0.25,0.5,0.75] (maxFrameDiff=${maxFrameDiff.toFixed(4)} < 0.15)`
      );
    } finally {
      handle.dispose?.();
    }
  }
});

test('signature biomechanical cues verify distinct wild monster silhouettes', () => {
  // 1. Bear rear roar: rears torso/pelvis upward (negative rx) and opens jaw wide
  {
    const h = catalogMap.get('cfam_bear_mossback_wild').buildVisual({ lodLevel: 1, instanceId: 'sig_bear' });
    try {
      const mid = sampleCreaturePose('bear_rear_roar', 0.5, h);
      assert.ok(mid.joints.pelvis.rx < -0.35, `bear_rear_roar pelvis.rx=${mid.joints.pelvis.rx} did not rear upward`);
      assert.ok(mid.joints.jaw.rx > 0.35, `bear_rear_roar jaw.rx=${mid.joints.jaw.rx} did not bellow open`);
    } finally {
      h.dispose?.();
    }
  }

  // 2. Slime split pulse & absorb: real gel deformation scale modulation without sinking
  {
    const h = catalogMap.get('cfam_slime_mire_gel').buildVisual({ lodLevel: 1, instanceId: 'sig_slime' });
    try {
      const sStretch = sampleCreaturePose('slime_split_pulse', 0.35, h);
      const sPinch = sampleCreaturePose('slime_split_pulse', 0.72, h);
      assert.ok(sStretch.scale[0] > 1.15, `slime_split_pulse did not horizontally stretch: sx=${sStretch.scale[0]}`);
      assert.ok(sPinch.scale[0] < 0.96, `slime_split_pulse did not pinch inward: sx=${sPinch.scale[0]}`);
      assert.ok(sPinch.scale[1] > 1.12, `slime_split_pulse did not spring vertically: sy=${sPinch.scale[1]}`);

      const aSurge = sampleCreaturePose('slime_absorb', 0.35, h);
      const aSwell = sampleCreaturePose('slime_absorb', 0.65, h);
      assert.ok(aSurge.scale[2] > 1.12, `slime_absorb did not surge forward: sz=${aSurge.scale[2]}`);
      assert.ok(aSwell.scale[1] > 1.12, `slime_absorb did not swell vertically: sy=${aSwell.scale[1]}`);
      assert.ok(sampleSpeciesGelDeform('slime_absorb', 0.5, 0.65).offsetM[1] >= 0);
    } finally {
      h.dispose?.();
    }
  }

  // 3. Spider threat rear: raises front leg pair high and tilts cephalothorax up
  {
    const h = catalogMap.get('cfam_spider_cave_weaver').buildVisual({ lodLevel: 1, instanceId: 'sig_spider' });
    try {
      const peak = sampleCreaturePose('spider_threat_rear', 0.5, h);
      assert.ok(peak.joints.pelvis.rx < -0.20, `spider_threat_rear pelvis.rx=${peak.joints.pelvis.rx} did not rear`);
      assert.ok(
        Math.abs(peak.joints.leg_L_1_upper.rz) > 0.35 && Math.abs(peak.joints.leg_R_1_upper.rz) > 0.35,
        'spider_threat_rear front leg pair did not raise in threat display'
      );
    } finally {
      h.dispose?.();
    }
  }

  // 4. Ogre boulder heave: squat pickup -> overhead two-hand lift -> torso-twist throw
  {
    const h = catalogMap.get('cfam_ogre_crag_brute').buildVisual({ lodLevel: 1, instanceId: 'sig_ogre' });
    try {
      const squat = sampleCreaturePose('boulder_heave', 0.15, h);
      const lift = sampleCreaturePose('boulder_heave', 0.70, h);
      const throwPose = sampleCreaturePose('boulder_heave', 1.15, h);
      assert.ok(squat.joints.leg_L_lower.rx > 0.45, `boulder_heave pickup knee too straight: ${squat.joints.leg_L_lower.rx}`);
      assert.ok(lift.joints.arm_R_upper.rx < -1.0 && lift.joints.arm_L_upper.rx < -1.0, 'boulder_heave did not lift both arms overhead');
      assert.ok(throwPose.joints.torso.ry < -0.10, `boulder_heave throw did not twist torso: ry=${throwPose.joints.torso.ry}`);
    } finally {
      h.dispose?.();
    }
  }

  // 5. Bat swoop dive: sweeps wings back during plunge then flares wide on pull-up
  {
    const h = catalogMap.get('cfam_bat_echo_giant').buildVisual({ lodLevel: 1, instanceId: 'sig_bat' });
    try {
      const plunge = sampleCreaturePose('bat_swoop_dive', 0.45, h);
      const flare = sampleCreaturePose('bat_swoop_dive', 1.0, h);
      assert.ok(plunge.joints.pelvis.rx > 0.20, `bat_swoop_dive plunge did not pitch nose down: ${plunge.joints.pelvis.rx}`);
      assert.ok(flare.joints.pelvis.rx < -0.15, `bat_swoop_dive flare did not pull up: ${flare.joints.pelvis.rx}`);
    } finally {
      h.dispose?.();
    }
  }

  // 6. Bandit whistle signal: right arm raises to mouth then sweeps outward in rally
  {
    const h = catalogMap.get('cfam_bandit_base').buildVisual({ lodLevel: 1, instanceId: 'sig_bandit' });
    try {
      const whistle = sampleCreaturePose('bandit_whistle_signal', 0.25, h);
      const rally = sampleCreaturePose('bandit_whistle_signal', 1.0, h);
      assert.ok(whistle.joints.arm_R_upper.rx < -0.75 && whistle.joints.arm_R_lower.rx < -0.80, 'bandit whistle did not bring hand to mouth');
      assert.ok(rally.joints.arm_R_upper.rz > 0.20, `bandit rally did not sweep right arm outward: rz=${rally.joints.arm_R_upper.rz}`);
    } finally {
      h.dispose?.();
    }
  }

  // 7. jawAngle returns finite bounded openings for species clips
  for (const clip of REQUIRED_CLIPS) {
    for (const t of SAMPLE_TIMES) {
      const a = jawAngle(clip, t, 0.72, 0.02);
      assert.ok(Number.isFinite(a) && a >= 0.02 - 1e-6 && a <= 0.72 + 1e-6, `jawAngle(${clip}, ${t}) out of range: ${a}`);
    }
  }
});

test('resolveActionPose and sampleCreaturePose handle strict archetype fallbacks and cross-archetype safety cleanly', () => {
  const strictBatOnQuad = resolveActionPose('bat_swoop_dive', { archetype: 'quadruped', strictArchetype: true });
  assert.equal(strictBatOnQuad.ok, true);
  assert.equal(strictBatOnQuad.compatible, false);
  assert.equal(strictBatOnQuad.usedFallback, true);
  assert.equal(strictBatOnQuad.resolvedClip, 'fly_flap');

  const strictBoulderOnSlime = resolveActionPose('boulder_heave', { archetype: 'slime_elemental', strictArchetype: true });
  assert.equal(strictBoulderOnSlime.compatible, false);
  assert.equal(strictBoulderOnSlime.usedFallback, true);
  assert.equal(strictBoulderOnSlime.resolvedClip, 'attack_stomp');

  const unknownRes = resolveActionPose('nonexistent_clip_xyz', { archetype: 'biped' });
  assert.equal(unknownRes.ok, false);
  assert.equal(unknownRes.resolvedClip, 'idle');

  // Cross-archetype sampling never crashes or produces NaN / limit overflow
  const crossPairs = [
    ['slime_split_pulse', 'cfam_wolf_grey_pack'],
    ['bat_swoop_dive', 'cfam_slime_mire_gel'],
    ['boulder_heave', 'cfam_spider_cave_weaver'],
    ['spider_threat_rear', 'cfam_bandit_base'],
  ];
  for (const [clip, entryId] of crossPairs) {
    const h = catalogMap.get(entryId).buildVisual({ lodLevel: 1, instanceId: `cross_${entryId}_${clip}` });
    try {
      for (const strictArchetype of [false, true]) {
        const snap = sampleCreaturePose(clip, 0.5, h, { strictArchetype });
        assert.equal(snap.ok, true);
        assert.equal(snap.finite, true);
        assertJointConstraintsAndMatrices(h, clip, 0.5);
      }
    } finally {
      h.dispose?.();
    }
  }
});
