import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ARCHETYPE_ACTION_CATALOG,
  BOTW_CAMP_CLIPS,
  EXPANSION_SPECIES_CLIPS,
  EXTENDED_CREATURE_CLIPS,
  SPECIES_AUTHENTIC_CLIPS,
  actionNames,
  allActionNames,
  botwCampActionNames,
  expansionActionNames,
  extendedActionNames,
  getExtendedCreatureClip,
  isBotwCampClip,
  isExpansionSpeciesClip,
  isExtendedCreatureClip,
  jawAngle,
  resolveActionPose,
  sampleCreaturePose,
  sampleSpeciesGelDeform,
} from '../src/core/creature_motion/CreatureActions.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import {
  compileRigBindPose,
  createMotionRuntimeStateV2,
  evaluateMotionPoseV2,
  listSpeciesActionClipsV2,
  lookupSpeciesActionClipV2,
  resolveMotionV2,
  resolveSpeciesActionClipV2,
} from '../src/core/creature_motion/MotionProgramRuntime.js';
import {
  ensureHeadlessThreeRuntime,
  loadEnabledCatalogMap,
} from '../scripts/engineering/check-motion-quality.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');

const PROGRAM_PUBLIC_PATH = path.join(REPO_ROOT, 'public/data/motion_library/motion_program.v2.json');
const PROGRAM_GODOT_PATH = path.join(REPO_ROOT, 'godot/data/motion_library/motion_program.v2.json');
const ACTIVITIES_V2_PATH = path.join(REPO_ROOT, 'data/motion_library/v2/activity_mapping.json');
const RUST_TYPES_PATH = path.join(REPO_ROOT, 'rust/seed_core/src/motion_v2/types.rs');
const RUST_EVAL_PATH = path.join(REPO_ROOT, 'rust/seed_core/src/motion_v2/evaluator.rs');
const RUST_VOCAB_PATH = path.join(REPO_ROOT, 'rust/seed_core/src/action_vocab.rs');
const GODOT_ANIM_PATH = path.join(REPO_ROOT, 'godot/scripts/creature_animator.gd');

const SAMPLE_TIMES = Object.freeze([0, 0.25, 0.5, 0.75]);
const LIMIT_EPS = 1e-4;

const REQUIRED_BOTW_CAMP_CLIPS = Object.freeze([
  'roast_food',
  'warm_fire',
  'doze_nod',
  'blow_alarm_horn',
  'point_taunt',
  'rock_toss',
  'cower_rain',
  'campfire_banter',
  'celebrate_beat',
  'grab_weapon',
]);

const REQUIRED_EXPANSION_CLIPS = Object.freeze([
  'dragonkin_flame_roar',
  'griffin_sky_pounce',
  'harpy_shriek_gust',
  'dryad_vine_bloom',
  'treant_root_slam',
  'vampire_cape_stalk',
  'werewolf_moon_howl',
  'ghost_phase_wail',
  'elemental_core_surge',
  'plant_tendril_snap',
  'antfolk_mandible_rally',
  'leopard_stalk_pounce',
]);

const CORE_BOTW_TARGETS = Object.freeze([
  ['roast_food', 'cfam_bandit_base'],
  ['warm_fire', 'cfam_lizardfolk_marsh_stalker'],
  ['doze_nod', 'cfam_troll_base'],
  ['blow_alarm_horn', 'cfam_bandit_base'],
  ['point_taunt', 'cfam_lizardfolk_marsh_stalker'],
  ['rock_toss', 'cfam_troll_base'],
  ['cower_rain', 'cfam_bandit_base'],
  ['campfire_banter', 'cfam_lizardfolk_marsh_stalker'],
  ['celebrate_beat', 'cfam_troll_base'],
  ['grab_weapon', 'cfam_bandit_base'],
]);

const EXPANSION_TARGETS = Object.freeze([
  ['dragonkin_flame_roar', 'cfam_dragonkin_base'],
  ['dragonkin_flame_roar', 'cfam_dragonkin_elite'],
  ['griffin_sky_pounce', 'cfam_griffin_base'],
  ['griffin_sky_pounce', 'cfam_griffin_elite'],
  ['harpy_shriek_gust', 'cfam_harpy_base'],
  ['harpy_shriek_gust', 'cfam_harpy_elite'],
  ['dryad_vine_bloom', 'cfam_dryad_base'],
  ['dryad_vine_bloom', 'cfam_dryad_elite'],
  ['treant_root_slam', 'cfam_treant_base'],
  ['treant_root_slam', 'cfam_treant_elite'],
  ['vampire_cape_stalk', 'cfam_vampire_base'],
  ['vampire_cape_stalk', 'cfam_vampire_elite'],
  ['werewolf_moon_howl', 'cfam_werewolf_base'],
  ['werewolf_moon_howl', 'cfam_werewolf_elite'],
  ['ghost_phase_wail', 'cfam_ghost_base'],
  ['ghost_phase_wail', 'cfam_ghost_elite'],
  ['elemental_core_surge', 'cfam_fire_elemental_base'],
  ['elemental_core_surge', 'cfam_fire_elemental_elite'],
  ['elemental_core_surge', 'cfam_ice_elemental_base'],
  ['elemental_core_surge', 'cfam_ice_elemental_elite'],
  ['plant_tendril_snap', 'cfam_man_eating_plant_base'],
  ['plant_tendril_snap', 'cfam_man_eating_plant_elite'],
  ['antfolk_mandible_rally', 'cfam_antfolk_base'],
  ['antfolk_mandible_rally', 'cfam_antfolk_elite'],
  ['leopard_stalk_pounce', 'cfam_snow_leopard_base'],
  ['leopard_stalk_pounce', 'cfam_snow_leopard_elite'],
]);

let catalogMap = null;
let programV2 = null;

test.before(async () => {
  await ensureHeadlessThreeRuntime();
  catalogMap = await loadEnabledCatalogMap();
  programV2 = JSON.parse(fs.readFileSync(PROGRAM_PUBLIC_PATH, 'utf8'));
});

function extractBalancedBlock(src, startIdx, openCh, closeCh) {
  let depth = 0;
  for (let i = startIdx; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === openCh) depth += 1;
    else if (ch === closeCh) {
      depth -= 1;
      if (depth === 0) return src.slice(startIdx, i + 1);
    }
  }
  return '';
}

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

    if (/^arm_[LR]_lower$/.test(j.name)) {
      assert.ok(
        r.x <= LIMIT_EPS,
        `${handle.assetId}:${clip}@${t} backward elbow on ${j.name}: rx=${r.x.toFixed(4)}`
      );
    }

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

    if (j.main && j.pivotLocal) {
      const dy = p.y - j.pivotLocal.y;
      assert.ok(
        dy >= -0.15 * heightM - 0.01,
        `${handle.assetId}:${clip}@${t} excessive ground sink dy=${dy.toFixed(4)}m (H=${heightM.toFixed(2)}m)`
      );
    }
  }
}

test('1. Unified 39-clip taxonomy (17 wild + 10 BotW camp + 12 Wave 11 expansion) preserves 100% backward compatibility', () => {
  assert.equal(Object.keys(actionNames).length, 31);
  assert.equal(Object.keys(SPECIES_AUTHENTIC_CLIPS).length, 17);
  assert.equal(Object.keys(BOTW_CAMP_CLIPS).length, 10);
  assert.equal(Object.keys(EXPANSION_SPECIES_CLIPS).length, 12);
  assert.equal(Object.keys(EXTENDED_CREATURE_CLIPS).length, 39);
  assert.equal(Object.keys(allActionNames).length, 48);
  assert.equal(Object.keys(botwCampActionNames).length, 10);
  assert.equal(Object.keys(expansionActionNames).length, 12);
  assert.equal(Object.keys(extendedActionNames).length, 70);

  assert.equal(Object.isFrozen(BOTW_CAMP_CLIPS), true);
  assert.equal(Object.isFrozen(EXPANSION_SPECIES_CLIPS), true);
  assert.equal(Object.isFrozen(EXTENDED_CREATURE_CLIPS), true);
  assert.equal(creatureVocabulary.botwCampClips, BOTW_CAMP_CLIPS);
  assert.equal(creatureVocabulary.expansionSpeciesClips, EXPANSION_SPECIES_CLIPS);
  assert.equal(creatureVocabulary.extendedSpeciesClips, EXTENDED_CREATURE_CLIPS);
  assert.deepEqual(Object.keys(BOTW_CAMP_CLIPS), [...REQUIRED_BOTW_CAMP_CLIPS]);
  assert.deepEqual(Object.keys(EXPANSION_SPECIES_CLIPS), [...REQUIRED_EXPANSION_CLIPS]);
  assert.deepEqual([...ARCHETYPE_ACTION_CATALOG.biped.campLife], [...REQUIRED_BOTW_CAMP_CLIPS]);

  for (const key of [...REQUIRED_BOTW_CAMP_CLIPS, ...REQUIRED_EXPANSION_CLIPS]) {
    assert.equal(isExtendedCreatureClip(key), true);
    const spec = getExtendedCreatureClip(key);
    assert.ok(spec);
    assert.equal(isBotwCampClip(key), REQUIRED_BOTW_CAMP_CLIPS.includes(key));
    assert.equal(isExpansionSpeciesClip(key), REQUIRED_EXPANSION_CLIPS.includes(key));
    assert.ok(spec.duration >= 1.1 && spec.duration <= 2.0);
    assert.ok(spec.archetypes.length >= 1);
    assert.ok(typeof spec.fallback === 'string' && spec.fallback.length > 0);
  }
});

test('2. 1:1 3-engine metadata and evaluator parity across JS, Rust motion_v2/action_vocab, and Godot creature_animator.gd', () => {
  const rustTypes = fs.readFileSync(RUST_TYPES_PATH, 'utf8');
  const rustEval = fs.readFileSync(RUST_EVAL_PATH, 'utf8');
  const rustVocab = fs.readFileSync(RUST_VOCAB_PATH, 'utf8');
  const godotSrc = fs.readFileSync(GODOT_ANIM_PATH, 'utf8');

  const rustBotwStart = rustTypes.indexOf('pub const BOTW_CAMP_CLIPS:');
  assert.ok(rustBotwStart >= 0, 'Rust BOTW_CAMP_CLIPS missing');
  const rustBotwBlock = extractBalancedBlock(rustTypes, rustTypes.indexOf('= [', rustBotwStart) + 2, '[', ']');

  const rustExpStart = rustTypes.indexOf('pub const EXPANSION_SPECIES_CLIPS:');
  assert.ok(rustExpStart >= 0, 'Rust EXPANSION_SPECIES_CLIPS missing');
  const rustExpBlock = extractBalancedBlock(rustTypes, rustTypes.indexOf('= [', rustExpStart) + 2, '[', ']');

  const gdBotwStart = godotSrc.indexOf('const BOTW_CAMP_CLIP_METADATA: Dictionary = {');
  assert.ok(gdBotwStart >= 0, 'Godot BOTW_CAMP_CLIP_METADATA missing');
  const gdBotwBlock = extractBalancedBlock(godotSrc, godotSrc.indexOf('{', gdBotwStart), '{', '}');

  const gdExpStart = godotSrc.indexOf('const EXPANSION_SPECIES_CLIP_METADATA: Dictionary = {');
  assert.ok(gdExpStart >= 0, 'Godot EXPANSION_SPECIES_CLIP_METADATA missing');
  const gdExpBlock = extractBalancedBlock(godotSrc, godotSrc.indexOf('{', gdExpStart), '{', '}');

  const gdEvalStart = godotSrc.indexOf('func _evaluate_species_authentic_pose(');
  assert.ok(gdEvalStart >= 0);
  const gdEvalBody = godotSrc.slice(gdEvalStart);

  for (const clipKey of REQUIRED_BOTW_CAMP_CLIPS) {
    const jsSpec = BOTW_CAMP_CLIPS[clipKey];
    const rIdx = rustBotwBlock.indexOf(`key: "${clipKey}"`);
    assert.ok(rIdx >= 0, `Rust BOTW_CAMP_CLIPS missing "${clipKey}"`);
    const rEntry = extractBalancedBlock(rustBotwBlock, rustBotwBlock.lastIndexOf('{', rIdx), '{', '}');
    assert.ok(Math.abs(Number(/duration_sec:\s*([0-9.]+)/.exec(rEntry)[1]) - jsSpec.duration) < 1e-5, `Rust duration mismatch for ${clipKey}`);
    assert.equal(/is_loop:\s*(true|false)/.exec(rEntry)[1], String(jsSpec.loop));
    assert.equal(/fallback:\s*"([a-z0-9_]+)"/.exec(rEntry)[1], jsSpec.fallback);

    const enumM = new RegExp(`"${clipKey}"\\s*=>\\s*Some\\(Self::([A-Za-z]+)\\)`).exec(rustTypes);
    assert.ok(enumM, `Rust BotwCampClipId missing "${clipKey}"`);
    assert.ok(rustEval.includes(`BotwCampClipId::${enumM[1]}) =>`), `Rust evaluate_extended_creature_pose missing arm for ${enumM[1]}`);
    assert.ok(rustVocab.includes(`"${clipKey}"`), `Rust action_vocab.rs missing "${clipKey}"`);

    const gLineM = new RegExp(`"${clipKey}":\\s*\\{([^\\n]+)\\}`).exec(gdBotwBlock);
    assert.ok(gLineM, `Godot BOTW_CAMP_CLIP_METADATA missing "${clipKey}"`);
    assert.ok(Math.abs(Number(/"duration":\s*([0-9.]+)/.exec(gLineM[1])[1]) - jsSpec.duration) < 1e-5, `Godot duration mismatch for ${clipKey}`);
    assert.equal(/"loop":\s*(true|false)/.exec(gLineM[1])[1], String(jsSpec.loop));
    assert.equal(/"fallback":\s*"([a-z0-9_]+)"/.exec(gLineM[1])[1], jsSpec.fallback);
  }

  for (const clipKey of REQUIRED_EXPANSION_CLIPS) {
    const jsSpec = EXPANSION_SPECIES_CLIPS[clipKey];
    const rIdx = rustExpBlock.indexOf(`key: "${clipKey}"`);
    assert.ok(rIdx >= 0, `Rust EXPANSION_SPECIES_CLIPS missing "${clipKey}"`);
    const rEntry = extractBalancedBlock(rustExpBlock, rustExpBlock.lastIndexOf('{', rIdx), '{', '}');
    assert.ok(Math.abs(Number(/duration_sec:\s*([0-9.]+)/.exec(rEntry)[1]) - jsSpec.duration) < 1e-5, `Rust duration mismatch for ${clipKey}`);
    assert.equal(/is_loop:\s*(true|false)/.exec(rEntry)[1], String(jsSpec.loop));
    assert.equal(/fallback:\s*"([a-z0-9_]+)"/.exec(rEntry)[1], jsSpec.fallback);
    assert.equal(/uses_gel_deform:\s*(true|false)/.exec(rEntry)[1], String(jsSpec.usesGelDeform));

    const enumM = new RegExp(`"${clipKey}"\\s*=>\\s*Some\\(Self::([A-Za-z]+)\\)`).exec(rustTypes);
    assert.ok(enumM, `Rust ExpansionSpeciesClipId missing "${clipKey}"`);
    assert.ok(rustEval.includes(`ExpansionSpeciesClipId::${enumM[1]}) =>`), `Rust evaluate_extended_creature_pose missing arm for ${enumM[1]}`);
    assert.ok(rustVocab.includes(`"${clipKey}"`), `Rust action_vocab.rs missing "${clipKey}"`);

    const gLineM = new RegExp(`"${clipKey}":\\s*\\{([^\\n]+)\\}`).exec(gdExpBlock);
    assert.ok(gLineM, `Godot EXPANSION_SPECIES_CLIP_METADATA missing "${clipKey}"`);
    assert.ok(Math.abs(Number(/"duration":\s*([0-9.]+)/.exec(gLineM[1])[1]) - jsSpec.duration) < 1e-5, `Godot duration mismatch for ${clipKey}`);
    assert.equal(/"loop":\s*(true|false)/.exec(gLineM[1])[1], String(jsSpec.loop));
    assert.equal(/"fallback":\s*"([a-z0-9_]+)"/.exec(gLineM[1])[1], jsSpec.fallback);
    assert.equal(/"uses_gel_deform":\s*(true|false)/.exec(gLineM[1])[1], String(jsSpec.usesGelDeform));
    assert.ok(gdEvalBody.includes(`"${clipKey}":`), `Godot _evaluate_species_authentic_pose missing arm for "${clipKey}"`);
  }
});

test('3. All 10 promoted BotW camp clips and all 12 Wave 11 expansion clips animate real monster builds cleanly without joint defects', () => {
  for (const [clip, entryId] of [...CORE_BOTW_TARGETS, ...EXPANSION_TARGETS]) {
    const entry = catalogMap.get(entryId);
    assert.ok(entry, `Catalog entry missing: ${entryId}`);
    const handle = entry.buildVisual({ lodLevel: 1, instanceId: `w11_test_${entryId}_${clip}` });
    try {
      const snaps = [];
      let maxDeltaMag = 0;
      for (const t of SAMPLE_TIMES) {
        const snap = sampleCreaturePose(clip, t, handle);
        assert.equal(snap.ok, true, `${entryId}:${clip}@${t} sample failed`);
        assert.equal(snap.finite, true, `${entryId}:${clip}@${t} non-finite sample`);
        assert.equal(snap.resolvedClip, clip, `${entryId}:${clip}@${t} fell back to ${snap.resolvedClip}`);
        assertJointConstraintsAndMatrices(handle, clip, t);
        maxDeltaMag = Math.max(maxDeltaMag, snap.deltaMag);
        snaps.push(snap);
      }

      assert.ok(
        maxDeltaMag >= 0.25,
        `${entryId}:${clip} pose deltaMag=${maxDeltaMag.toFixed(4)} < 0.25`
      );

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

test('4. Signature biomechanical cues differentiate Wave 11 expansion monsters and promoted BotW camp life', () => {
  // Dragonkin flame roar: inhales back then blasts forward with wide open jaw and flared wings
  {
    const h = catalogMap.get('cfam_dragonkin_elite').buildVisual({ lodLevel: 1, instanceId: 'sig_dragonkin' });
    try {
      const inhale = sampleCreaturePose('dragonkin_flame_roar', 0.18, h);
      const blast = sampleCreaturePose('dragonkin_flame_roar', 0.80, h);
      assert.ok(inhale.joints.torso.rx < -0.10, `dragonkin inhale did not arch back: ${inhale.joints.torso.rx}`);
      assert.ok(blast.joints.jaw.rx > 0.40, `dragonkin blast jaw did not gape open: ${blast.joints.jaw.rx}`);
      assert.ok(Math.abs(blast.joints.wing_R.rz) > 0.45, `dragonkin wings did not flare wide: ${blast.joints.wing_R.rz}`);
    } finally {
      h.dispose?.();
    }
  }

  // Treant root slam: raises branch arms overhead then drives torso forward in heavy slam
  {
    const h = catalogMap.get('cfam_treant_base').buildVisual({ lodLevel: 1, instanceId: 'sig_treant' });
    try {
      const heave = sampleCreaturePose('treant_root_slam', 0.25, h);
      const slam = sampleCreaturePose('treant_root_slam', 0.86, h);
      assert.ok(heave.joints.arm_L_upper.rx < -1.0 && heave.joints.arm_R_upper.rx < -1.0, 'treant heave did not lift both arms overhead');
      assert.ok(slam.joints.torso.rx > 0.20, `treant slam did not drive torso forward: ${slam.joints.torso.rx}`);
    } finally {
      h.dispose?.();
    }
  }

  // Ghost phase wail & Elemental core surge: ethereal gel deformation with non-negative lift
  {
    const hg = catalogMap.get('cfam_ghost_base').buildVisual({ lodLevel: 1, instanceId: 'sig_ghost' });
    const he = catalogMap.get('cfam_fire_elemental_base').buildVisual({ lodLevel: 1, instanceId: 'sig_elem' });
    try {
      const wail = sampleCreaturePose('ghost_phase_wail', 0.45, hg);
      assert.ok(wail.scale[1] > 1.10, `ghost_phase_wail did not stretch vertically: sy=${wail.scale[1]}`);
      assert.ok(wail.joints.jaw.rx > 0.25, `ghost_phase_wail jaw did not open: ${wail.joints.jaw.rx}`);
      assert.ok(sampleSpeciesGelDeform('ghost_phase_wail', 0.45, 1.63).offsetM[1] >= 0);

      const surge = sampleCreaturePose('elemental_core_surge', 0.72, he);
      assert.ok(surge.scale[1] > 1.10, `elemental_core_surge did not surge vertically: sy=${surge.scale[1]}`);
      assert.ok(surge.joints.arm_R_upper.rx < -0.80, `elemental_core_surge did not flare arms: ${surge.joints.arm_R_upper.rx}`);
      assert.ok(sampleSpeciesGelDeform('elemental_core_surge', 0.72, 1.75).offsetM[1] >= 0);
    } finally {
      hg.dispose?.();
      he.dispose?.();
    }
  }

  // Plant tendril snap: coils stalk back with gaping jaw then snaps forward
  {
    const hp = catalogMap.get('cfam_man_eating_plant_base').buildVisual({ lodLevel: 1, instanceId: 'sig_plant' });
    try {
      const coil = sampleCreaturePose('plant_tendril_snap', 0.22, hp);
      const snap = sampleCreaturePose('plant_tendril_snap', 0.70, hp);
      assert.ok(coil.joints.torso.rx < -0.15, `plant coil did not pull back: ${coil.joints.torso.rx}`);
      assert.ok(snap.joints.torso.rx > 0.20, `plant snap did not lunge forward: ${snap.joints.torso.rx}`);
    } finally {
      hp.dispose?.();
    }
  }

  // Snow leopard stalk pounce: crouches low then leaps upward & forward
  {
    const hl = catalogMap.get('cfam_snow_leopard_elite').buildVisual({ lodLevel: 1, instanceId: 'sig_leopard' });
    try {
      const stalk = sampleCreaturePose('leopard_stalk_pounce', 0.20, hl);
      const leap = sampleCreaturePose('leopard_stalk_pounce', 0.72, hl);
      assert.ok(leap.joints.pelvis.py > stalk.joints.pelvis.py + 0.12, 'leopard pounce did not lift off ground');
      assert.ok(leap.joints.leg_FL_upper.rx < -0.45, `leopard foreleg did not extend forward: ${leap.joints.leg_FL_upper.rx}`);
    } finally {
      hl.dispose?.();
    }
  }

  // jawAngle stays finite and bounded across all 22 new clips
  for (const clip of [...REQUIRED_BOTW_CAMP_CLIPS, ...REQUIRED_EXPANSION_CLIPS]) {
    for (const t of SAMPLE_TIMES) {
      const a = jawAngle(clip, t, 0.72, 0.02);
      assert.ok(Number.isFinite(a) && a >= 0.02 - 1e-6 && a <= 0.72 + 1e-6);
    }
  }

  // Strict archetype fallback checks
  const campOnQuad = resolveActionPose('roast_food', { archetype: 'quadruped', strictArchetype: true });
  assert.equal(campOnQuad.ok, true);
  assert.equal(campOnQuad.compatible, false);
  assert.equal(campOnQuad.usedFallback, true);
  assert.equal(campOnQuad.resolvedClip, 'graze');

  const leopardOnBiped = resolveActionPose('leopard_stalk_pounce', { archetype: 'biped', strictArchetype: true });
  assert.equal(leopardOnBiped.ok, true);
  assert.equal(leopardOnBiped.compatible, false);
  assert.equal(leopardOnBiped.usedFallback, true);
  assert.equal(leopardOnBiped.resolvedClip, 'attack_pounce');
});

test('5. MotionProgramV2 activity_mapping.json & 10-stage evaluator execute all 39 unified clips with byte-identical Godot/public artifacts', () => {
  const actDoc = JSON.parse(fs.readFileSync(ACTIVITIES_V2_PATH, 'utf8'));
  const godotProgramBytes = fs.readFileSync(PROGRAM_GODOT_PATH, 'utf8');
  const publicProgramBytes = fs.readFileSync(PROGRAM_PUBLIC_PATH, 'utf8');

  assert.equal(godotProgramBytes, publicProgramBytes, 'godot and public motion_program.v2.json drifted');
  assert.equal(actDoc.activities.length, 40, 'core v2 activities count must remain 40');
  assert.equal(actDoc.speciesActionClips.length, 39, 'expected 39 unified speciesActionClips in activity_mapping.json');
  assert.equal(programV2.diagnostics.summary.speciesActionClipCount, 39);

  const clipsV2 = listSpeciesActionClipsV2(programV2);
  assert.equal(clipsV2.length, 39);

  // Build lightweight canonical rigs per topology to evaluate every single clip through the 10-stage pipeline
  const makeRig = (topology) => {
    const bones = [
      { name: 'root', parent: null, pivotLocal: { x: 0, y: 0, z: 0 } },
      { name: 'pelvis', parent: 'root', main: true, pivotLocal: { x: 0, y: 0.9, z: 0 } },
      { name: 'torso', parent: 'pelvis', pivotLocal: { x: 0, y: 0.35, z: 0 } },
      { name: 'neck', parent: 'torso', pivotLocal: { x: 0, y: 0.25, z: 0 } },
      { name: 'head', parent: 'neck', pivotLocal: { x: 0, y: 0.14, z: 0 } },
      { name: 'jaw', parent: 'head', pivotLocal: { x: 0, y: -0.04, z: 0.06 } },
      { name: 'arm_L_upper', parent: 'torso', pivotLocal: { x: -0.22, y: 0.2, z: 0 } },
      { name: 'arm_L_lower', parent: 'arm_L_upper', pivotLocal: { x: 0, y: -0.28, z: 0 } },
      { name: 'arm_R_upper', parent: 'torso', pivotLocal: { x: 0.22, y: 0.2, z: 0 } },
      { name: 'arm_R_lower', parent: 'arm_R_upper', pivotLocal: { x: 0, y: -0.28, z: 0 } },
      { name: 'leg_L_upper', parent: 'pelvis', pivotLocal: { x: -0.12, y: 0, z: 0 } },
      { name: 'leg_L_lower', parent: 'leg_L_upper', pivotLocal: { x: 0, y: -0.4, z: 0 } },
      { name: 'foot_L', parent: 'leg_L_lower', pivotLocal: { x: 0, y: -0.4, z: 0 } },
      { name: 'leg_R_upper', parent: 'pelvis', pivotLocal: { x: 0.12, y: 0, z: 0 } },
      { name: 'leg_R_lower', parent: 'leg_R_upper', pivotLocal: { x: 0, y: -0.4, z: 0 } },
      { name: 'foot_R', parent: 'leg_R_lower', pivotLocal: { x: 0, y: -0.4, z: 0 } },
      { name: 'tail_0', parent: 'pelvis', pivotLocal: { x: 0, y: 0, z: -0.25 } },
    ];
    return compileRigBindPose({ rigId: `rig_${topology}`, topology, joints: bones }, programV2);
  };

  const rigCache = new Map();
  for (const clipRule of clipsV2) {
    assert.ok(lookupSpeciesActionClipV2(programV2, clipRule.clipId));
    const topo = clipRule.allowedTopologies[0];
    if (!rigCache.has(topo)) rigCache.set(topo, makeRig(topo));
    const rig = rigCache.get(topo);

    const res = resolveMotionV2(programV2, { topology: topo, activity: clipRule.clipId });
    assert.equal(res.ok, true, `resolveMotionV2 failed for ${clipRule.clipId} on ${topo}`);
    assert.equal(res.kind, 'species_action_clip');

    const state = createMotionRuntimeStateV2({ simMs: 500 });
    const evalRes = evaluateMotionPoseV2(programV2, rig, state, 0, {
      topology: topo,
      activity: clipRule.clipId,
      simMs: 500,
    });
    assert.equal(evalRes.ok, true, `evaluateMotionPoseV2 failed for ${clipRule.clipId}`);
    assert.equal(evalRes.diagnostics.commitOrderVerified, true);
    assert.equal(evalRes.diagnostics.fkRevalidated, true);
    assert.equal(evalRes.diagnostics.stage8IsolationVerified, true);
    assert.equal(evalRes.diagnostics.inversionDetected, false);
    assert.ok(evalRes.metrics.speciesClip && evalRes.metrics.speciesClip.clipId === clipRule.clipId);
  }

  // Topology rejection check through MotionProgramV2
  const badRes = resolveMotionV2(programV2, { topology: 'equine', activity: 'roast_food' });
  assert.equal(badRes.ok, false);
  assert.equal(badRes.reason, 'TopologyNotAllowed');
  assert.equal(badRes.approvedFallback, 'graze');

  const strictHelper = resolveSpeciesActionClipV2(programV2, 'leopard_stalk_pounce', {
    topology: 'humanoid',
    strictTopology: true,
  });
  assert.equal(strictHelper.ok, true);
  assert.equal(strictHelper.compatible, false);
  assert.equal(strictHelper.usedFallback, true);
  assert.equal(strictHelper.resolvedClip, 'attack_pounce');
});

test('6. Hygiene check: zero spaced middots, zero Unicode emoji, and zero three imports in core engine modules', () => {
  const files = [
    'src/core/creature_motion/CreatureActions.js',
    'src/core/creature_motion/CreatureVocabulary.js',
    'src/core/creature_motion/MotionProgramRuntime.js',
    'data/motion_library/v2/activity_mapping.json',
    'godot/scripts/creature_animator.gd',
    'rust/seed_core/src/motion_v2/types.rs',
    'rust/seed_core/src/motion_v2/evaluator.rs',
    'rust/seed_core/src/motion_v2/mod.rs',
    'rust/seed_core/src/action_vocab.rs',
  ];
  const badMiddot = ' \u00b7 ';
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of files) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(text.includes(badMiddot), false, `Spaced middot found in ${rel}`);
    assert.equal(emojiRe.test(text), false, `Emoji found in ${rel}`);
  }
  for (const pureJs of [
    'src/core/creature_motion/CreatureActions.js',
    'src/core/creature_motion/CreatureVocabulary.js',
    'src/core/creature_motion/MotionProgramRuntime.js',
  ]) {
    const text = fs.readFileSync(path.join(REPO_ROOT, pureJs), 'utf8');
    assert.equal(/from\s+['"]three['"]/.test(text), false, `${pureJs} must not import three`);
  }
});
