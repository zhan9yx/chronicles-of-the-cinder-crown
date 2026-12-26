import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { createPlayableAvatar } from '../src/avatar/PlayableAvatarRig.js';
import {
  AVATAR_ACTIONS,
  HUMANOID_ACTION_METADATA,
  UPPER_BODY_BONES,
  sampleAvatarPose,
  sampleBlendedAvatarPose,
} from '../src/avatar/AvatarActions.js';
import { actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { evaluateCreatureHandle, loadEnabledCatalogMap } from '../scripts/engineering/check-motion-quality.mjs';
import { RACES_CLASSES_PART1_CONFIGS } from '../src/content/packs/races_classes/mastercraftPart1.js';
import { RACES_CLASSES_PART2_CONFIGS } from '../src/content/packs/races_classes/mastercraftPart2.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');

const REQUIRED_NEW_ACTIONS = [
  // Traversal
  'jog', 'sprint', 'crouch_walk', 'jump', 'fall', 'land', 'climb', 'swim', 'mount_ride',
  // Combat & Recovery
  'weapon_draw', 'weapon_sheathe', 'combo_slash_1', 'combo_slash_2', 'combo_slash_3',
  'heavy_cleave', 'shield_block', 'bow_draw', 'bow_release', 'cast_channel',
  'dual_flurry', 'potion_drink', 'knockdown', 'get_up',
  // Life, Craft & Interaction
  'sit_chair', 'sit_ground', 'eat_seated', 'drink_mug', 'read_book', 'sleep_bed',
  'lean_wall', 'smith_hammer', 'cook_stir', 'chop_wood', 'mine_pickaxe', 'fish_cast',
  'harvest_gather', 'sweep_broom', 'carry_crate', 'inspect_clue', 'pick_lock',
  'play_lute', 'open_chest', 'pour_bucket', 'pull_lever',
  // Social & Emotes
  'wave_greet', 'bow_courtesy', 'salute_guard', 'talk_gesture', 'talk_emphatic',
  'laugh_hearty', 'nod_agree', 'shake_head', 'point_direction', 'beckon_follow',
  'cheer_celebrate', 'shrug', 'cower_rain', 'warm_hands_fire',
];

const VALID_CATEGORIES = new Set([
  'idle', 'traversal', 'combat', 'recovery', 'life', 'craft', 'interaction', 'social', 'emote',
]);
const VALID_EXPRESSIONS = new Set([
  'neutral', 'happy', 'angry', 'surprised', 'focused', 'tired', 'talking', 'injured',
]);

function poseVector(avatar) {
  const out = [];
  for (const [id, node] of avatar.bones) {
    if (id === 'root') continue;
    if (id === 'pelvis') out.push(node.position.x, node.position.y, node.position.z);
    out.push(node.rotation.x, node.rotation.y, node.rotation.z);
  }
  return out;
}

function poseDistance(a, b) {
  let sum = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

function lowestFootBoneY(avatar) {
  const v = new THREE.Vector3();
  const yL = avatar.bones['foot.L'].getWorldPosition(v).y;
  const yR = avatar.bones['foot.R'].getWorldPosition(v).y;
  return Math.min(yL, yR) - avatar.rigMetrics.footSoleOffset;
}

function assertStrictJointInvariants(avatar, label) {
  for (const [id, node] of avatar.bones) {
    if (id === 'root') continue;
    assert.ok(
      Number.isFinite(node.position.x) && Number.isFinite(node.position.y) && Number.isFinite(node.position.z),
      `${label}: non-finite position on ${id}`
    );
    assert.ok(
      Number.isFinite(node.rotation.x) && Number.isFinite(node.rotation.y) && Number.isFinite(node.rotation.z),
      `${label}: non-finite rotation on ${id}`
    );
    assert.ok(
      node.matrixWorld.elements.every(Number.isFinite),
      `${label}: non-finite matrixWorld on ${id}`
    );
    if (id !== 'pelvis') {
      assert.ok(
        node.position.distanceTo(avatar.bindPose[id].position) < 1e-6,
        `${label}: non-pelvis bone ${id} translated from bindPose`
      );
    }
    if (id.startsWith('shin.')) {
      assert.ok(node.rotation.x >= -1e-6, `${label}: backward knee on ${id} (rx=${node.rotation.x})`);
      assert.ok(node.rotation.x <= 2.09 + 1e-6, `${label}: over-bent knee on ${id} (rx=${node.rotation.x})`);
    }
    if (id.startsWith('forearm.')) {
      assert.ok(node.rotation.x <= 1e-6, `${label}: hyperextended elbow on ${id} (rx=${node.rotation.x})`);
      assert.ok(node.rotation.x >= -2.26 - 1e-6, `${label}: over-bent elbow on ${id} (rx=${node.rotation.x})`);
    }
    if (id.startsWith('upperArm.')) {
      assert.ok(node.rotation.x >= -2.95 - 1e-6 && node.rotation.x <= 1.2 + 1e-6,
        `${label}: upperArm rx out of bounds on ${id} (${node.rotation.x})`);
    }
  }
}

test('AVATAR_ACTIONS and HUMANOID_ACTION_METADATA preserve legacy keys and expose complete frozen metadata', () => {
  assert.ok(Object.isFrozen(AVATAR_ACTIONS));
  assert.ok(Object.isFrozen(HUMANOID_ACTION_METADATA));
  assert.ok(Object.isFrozen(UPPER_BODY_BONES));

  for (const legacy of [
    ...Object.keys(actionNames),
    'guard', 'parry', 'dodge', 'cast', 'crouch', 'turn', 'raise_arms',
    'defense', 'block', 'flinch', 'spellcast', 'raiseArms',
  ]) {
    assert.ok(Object.hasOwn(AVATAR_ACTIONS, legacy), `missing legacy key ${legacy}`);
  }
  const uniqueAttacks = new Set(Object.keys(actionNames).filter((k) => k.startsWith('attack_')).map((k) => AVATAR_ACTIONS[k]));
  assert.equal(uniqueAttacks.size, 10, '10 attack_* legacy keys must stay distinct');

  for (const key of REQUIRED_NEW_ACTIONS) {
    assert.ok(Object.hasOwn(AVATAR_ACTIONS, key), `missing required action ${key}`);
    assert.equal(AVATAR_ACTIONS[key], key, `${key} should resolve to its own dedicated action`);
  }

  for (const key of Object.keys(AVATAR_ACTIONS)) {
    const info = HUMANOID_ACTION_METADATA[key];
    assert.ok(info && Object.isFrozen(info), `missing or unfrozen metadata for ${key}`);
    assert.ok(VALID_CATEGORIES.has(info.category), `${key}: invalid category ${info.category}`);
    assert.ok(VALID_EXPRESSIONS.has(info.facialExpression), `${key}: invalid facialExpression ${info.facialExpression}`);
    assert.equal(typeof info.allowsUpperOverlay, 'boolean', `${key}: allowsUpperOverlay must be boolean`);
    assert.ok(Number.isInteger(info.defaultDurationMs) && info.defaultDurationMs > 0,
      `${key}: defaultDurationMs must be positive integer`);
    assert.equal(typeof info.loop, 'boolean', `${key}: loop must be boolean`);
  }

  // Hygiene guard on all files edited by W6-3
  for (const rel of [
    'src/avatar/AvatarActions.js',
    'src/avatar/PlayableAvatarRig.js',
    'src/core/creature_motion/CreatureActions.js',
    'scripts/engineering/check-motion-quality.mjs',
  ]) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${rel} must not contain spaced middot`);
  }
});

test('all humanoid actions stay finite, respect strict joint limits, keep knees/elbows valid, and ground feet across t=0..2000ms', () => {
  const avatar = createPlayableAvatar({ actorId: 'test_all', raceId: 'human' });
  try {
    const allKeys = Object.keys(AVATAR_ACTIONS);
    assert.ok(allKeys.length >= 90, `expected >= 90 action keys, got ${allKeys.length}`);

    const sampleTimes = [0, 125, 250, 380, 500, 700, 900, 1200, 1600, 2000];
    const airborneOrProne = new Set([
      'jump', 'fall', 'climb', 'swim', 'mount_ride', 'leap', 'fly_flap', 'fly_glide',
      'takeoff', 'attack_pounce', 'attack_breach_slam', 'death', 'knockdown', 'get_up',
      'sleep_bed', 'sit_ground', 'cheer_celebrate', 'combo_slash_3',
    ]);

    for (const clip of allKeys) {
      for (const ms of sampleTimes) {
        sampleAvatarPose(avatar, { clip, elapsedMs: ms });
        assertStrictJointInvariants(avatar, `${clip}@${ms}ms`);
        if (!airborneOrProne.has(clip) && !airborneOrProne.has(AVATAR_ACTIONS[clip])) {
          const soleY = lowestFootBoneY(avatar);
          assert.ok(
            soleY >= -0.06 && soleY <= 0.14,
            `${clip}@${ms}ms foot sole out of grounded range: ${soleY.toFixed(3)}m`
          );
        }
      }
    }
    assert.throws(() => sampleAvatarPose(avatar, { clip: 'nonexistent_pose_xyz' }), RangeError);
  } finally {
    avatar.dispose();
  }
});

test('distinct silhouettes across combat, traversal, life, craft, and social actions', () => {
  const avatar = createPlayableAvatar({ actorId: 'test_sil', raceId: 'human' });
  try {
    const showcase = [
      ['idle', 500],
      ['walk', 250],
      ['jog', 200],
      ['run', 180],
      ['sprint', 160],
      ['crouch_walk', 260],
      ['jump', 420],
      ['fall', 500],
      ['land', 180],
      ['climb', 400],
      ['swim', 400],
      ['mount_ride', 400],
      ['combo_slash_1', 420],
      ['combo_slash_2', 410],
      ['combo_slash_3', 500],
      ['heavy_cleave', 740],
      ['shield_block', 500],
      ['bow_draw', 800],
      ['bow_release', 180],
      ['cast_channel', 500],
      ['dual_flurry', 300],
      ['potion_drink', 700],
      ['dodge', 380],
      ['knockdown', 1200],
      ['sit_chair', 500],
      ['sit_ground', 500],
      ['eat_seated', 500],
      ['drink_mug', 800],
      ['read_book', 500],
      ['sleep_bed', 800],
      ['lean_wall', 500],
      ['smith_hammer', 380],
      ['cook_stir', 400],
      ['chop_wood', 420],
      ['mine_pickaxe', 420],
      ['harvest_gather', 500],
      ['sweep_broom', 400],
      ['carry_crate', 500],
      ['inspect_clue', 500],
      ['pick_lock', 500],
      ['play_lute', 500],
      ['pour_bucket', 650],
      ['pull_lever', 800],
      ['wave_greet', 450],
      ['bow_courtesy', 650],
      ['salute_guard', 550],
      ['talk_gesture', 500],
      ['talk_emphatic', 500],
      ['laugh_hearty', 400],
      ['point_direction', 500],
      ['beckon_follow', 450],
      ['cheer_celebrate', 350],
      ['shrug', 500],
      ['cower_rain', 500],
      ['warm_hands_fire', 400],
    ];

    const vecs = showcase.map(([clip, ms]) => {
      sampleAvatarPose(avatar, { clip, elapsedMs: ms });
      return { clip, v: poseVector(avatar) };
    });

    for (let i = 0; i < vecs.length; i++) {
      for (let j = i + 1; j < vecs.length; j++) {
        const d = poseDistance(vecs[i].v, vecs[j].v);
        assert.ok(
          d >= 0.14,
          `poses ${vecs[i].clip} and ${vecs[j].clip} are too similar (dist=${d.toFixed(3)})`
        );
      }
    }
  } finally {
    avatar.dispose();
  }
});

test('idle stays alive (breathing, weight shift, look sway) and gaits scale knee flexion and counter-rotation', () => {
  const avatar = createPlayableAvatar({ actorId: 'test_gait', raceId: 'human' });
  try {
    let minChest = Infinity, maxChest = -Infinity;
    let minPelvX = Infinity, maxPelvX = -Infinity;
    let minHeadY = Infinity, maxHeadY = -Infinity;
    for (let ms = 0; ms <= 8500; ms += 100) {
      sampleAvatarPose(avatar, { clip: 'idle', elapsedMs: ms });
      minChest = Math.min(minChest, avatar.bones.chest.rotation.x);
      maxChest = Math.max(maxChest, avatar.bones.chest.rotation.x);
      minPelvX = Math.min(minPelvX, avatar.bones.pelvis.position.x);
      maxPelvX = Math.max(maxPelvX, avatar.bones.pelvis.position.x);
      minHeadY = Math.min(minHeadY, avatar.bones.head.rotation.y);
      maxHeadY = Math.max(maxHeadY, avatar.bones.head.rotation.y);
    }
    assert.ok(maxChest - minChest > 0.03, 'idle chest must breathe');
    assert.ok(maxPelvX - minPelvX > 0.015, 'idle pelvis must weight-shift subtly');
    assert.ok(maxHeadY - minHeadY > 0.08, 'idle head must gently look/sway');

    const peakKnee = {};
    for (const gait of ['walk', 'jog', 'run', 'sprint', 'crouch_walk']) {
      let maxK = 0;
      let sawCounterYaw = false;
      let minFootX = Infinity, maxFootX = -Infinity;
      for (let ms = 0; ms <= 1500; ms += 25) {
        sampleAvatarPose(avatar, { clip: gait, elapsedMs: ms });
        maxK = Math.max(maxK, avatar.bones['shin.L'].rotation.x, avatar.bones['shin.R'].rotation.x);
        if (avatar.bones.pelvis.rotation.y * avatar.bones.chest.rotation.y < -0.0005) {
          sawCounterYaw = true;
        }
        minFootX = Math.min(minFootX, avatar.bones['foot.L'].rotation.x);
        maxFootX = Math.max(maxFootX, avatar.bones['foot.L'].rotation.x);
      }
      peakKnee[gait] = maxK;
      assert.ok(sawCounterYaw, `${gait}: chest must counter-rotate against pelvis`);
      assert.ok(maxFootX - minFootX > 0.35, `${gait}: foot must roll through heel-strike and toe-off`);
    }
    assert.ok(peakKnee.walk < peakKnee.jog, `expected walk knee < jog (${peakKnee.walk} vs ${peakKnee.jog})`);
    assert.ok(peakKnee.jog < peakKnee.run, `expected jog knee < run (${peakKnee.jog} vs ${peakKnee.run})`);
    assert.ok(peakKnee.run < peakKnee.sprint, `expected run knee < sprint (${peakKnee.run} vs ${peakKnee.sprint})`);
  } finally {
    avatar.dispose();
  }
});

test('upper-body overlay blending preserves legs while overriding upper body across walk+wave, walk+carry, sit+drink', () => {
  const avatar = createPlayableAvatar({ actorId: 'test_overlay', raceId: 'human' });
  try {
    const cases = [
      ['walk', 300, 'wave_greet', 450],
      ['walk', 350, 'carry_crate', 500],
      ['sit_chair', 500, 'drink_mug', 800],
    ];
    for (const [baseClip, baseMs, upperClip, upperMs] of cases) {
      sampleAvatarPose(avatar, { clip: baseClip, elapsedMs: baseMs });
      const baseSnap = Object.fromEntries([...avatar.bones].map(([id, n]) => [id, n.rotation.toArray()]));
      const basePelvPos = avatar.bones.pelvis.position.clone();

      sampleAvatarPose(avatar, { clip: upperClip, elapsedMs: upperMs });
      const upperSnap = Object.fromEntries([...avatar.bones].map(([id, n]) => [id, n.rotation.toArray()]));

      sampleAvatarPose(avatar, {
        clip: baseClip,
        elapsedMs: baseMs,
        upperClip,
        upperWeight: 1.0,
        upperElapsedMs: upperMs,
      });
      assertStrictJointInvariants(avatar, `${baseClip}+${upperClip}@1.0`);

      for (const id of ['pelvis', 'thigh.L', 'shin.L', 'foot.L', 'thigh.R', 'shin.R', 'foot.R']) {
        const cur = avatar.bones[id].rotation.toArray();
        for (let k = 0; k < 3; k++) {
          assert.ok(Math.abs(cur[k] - baseSnap[id][k]) < 1e-4, `${baseClip}+${upperClip} altered lower bone ${id}`);
        }
      }
      assert.ok(avatar.bones.pelvis.position.distanceTo(basePelvPos) < 1e-5);
      for (const id of ['upperArm.R', 'forearm.R', 'hand.R']) {
        const qCur = avatar.bones[id].quaternion;
        const qTarget = new THREE.Quaternion().setFromEuler(new THREE.Euler(...upperSnap[id]));
        assert.ok(qCur.angleTo(qTarget) < 1e-3, `${baseClip}+${upperClip} failed to apply upper bone ${id}`);
      }

      // Partial 0.5 weight stays strictly valid and halfway between pure base and full overlay
      sampleAvatarPose(avatar, {
        clip: baseClip,
        elapsedMs: baseMs,
        upperClip,
        upperWeight: 0.5,
        upperElapsedMs: upperMs,
      });
      assertStrictJointInvariants(avatar, `${baseClip}+${upperClip}@0.5`);
      const qBase = new THREE.Quaternion().setFromEuler(new THREE.Euler(...baseSnap['upperArm.R']));
      const qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(...upperSnap['upperArm.R']));
      const qHalf = avatar.bones['upperArm.R'].quaternion;
      const dTotal = qBase.angleTo(qUp);
      if (dTotal > 0.1) {
        assert.ok(qHalf.angleTo(qBase) > 0.05 && qHalf.angleTo(qUp) > 0.05,
          `${baseClip}+${upperClip}@0.5 did not interpolate upperArm.R`);
      }
    }
  } finally {
    avatar.dispose();
  }
});

test('sampleBlendedAvatarPose crossfades smoothly with strict post-blend joint limits', () => {
  const avatar = createPlayableAvatar({ actorId: 'test_blend', raceId: 'human' });
  try {
    const pairs = [
      [{ clip: 'idle', elapsedMs: 300 }, { clip: 'sit_chair', elapsedMs: 500 }],
      [{ clip: 'walk', elapsedMs: 250 }, { clip: 'heavy_cleave', elapsedMs: 740 }],
      [{ clip: 'sit_chair', elapsedMs: 500 }, { clip: 'sleep_bed', elapsedMs: 800 }],
      [{ clip: 'cower_rain', elapsedMs: 400 }, { clip: 'cheer_celebrate', elapsedMs: 350 }],
    ];
    for (const [fromOpts, toOpts] of pairs) {
      sampleBlendedAvatarPose(avatar, fromOpts, toOpts, 0);
      const v0 = poseVector(avatar);
      sampleBlendedAvatarPose(avatar, fromOpts, toOpts, 1);
      const v1 = poseVector(avatar);
      const total = poseDistance(v0, v1);
      assert.ok(total > 0.4, `expected distinct blend endpoints for ${fromOpts.clip}->${toOpts.clip}`);

      let prevToDist = total;
      for (const alpha of [0.25, 0.5, 0.75]) {
        sampleBlendedAvatarPose(avatar, fromOpts, toOpts, alpha);
        assertStrictJointInvariants(avatar, `blend:${fromOpts.clip}->${toOpts.clip}@${alpha}`);
        const va = poseVector(avatar);
        const toDist = poseDistance(va, v1);
        assert.ok(toDist < prevToDist, `blend distance to target should decrease monotonically at alpha=${alpha}`);
        prevToDist = toDist;
      }
    }
    assert.throws(() => sampleBlendedAvatarPose(avatar, { clip: 'idle' }, { clip: 'walk' }, NaN), TypeError);
  } finally {
    avatar.dispose();
  }
});

test('all 17 humanoid race mastercraft rigs and 3 hero bodies report zero attack_scale_overflow', async () => {
  const allMastercraft = { ...RACES_CLASSES_PART1_CONFIGS, ...RACES_CLASSES_PART2_CONFIGS };
  const raceEntries = Object.entries(allMastercraft).filter(([id]) => id.startsWith('c2_rc_race_'));
  assert.equal(raceEntries.length, 17, 'expected 17 c2_rc_race_* mastercraft configs');

  for (const [id, cfg] of raceEntries) {
    const h = cfg.build(id, { lodLevel: 0 });
    try {
      const res = evaluateCreatureHandle(id, h);
      const overflows = res.issues.filter((i) => i.rule === 'attack_scale_overflow');
      assert.deepEqual(overflows, [], `${id} unexpected attack_scale_overflow: ${JSON.stringify(overflows)}`);
      const lungeRefM = res.archetype === 'biped' && res.heightM / res.lengthM > 1.8
        ? Math.max(res.lengthM, 0.45 * res.heightM)
        : res.lengthM;
      const rawDz = res.metrics.maxAttackLungeFrac * lungeRefM;
      assert.ok(
        rawDz / res.lengthM <= 1.25,
        `${id}: normalized root lunge fix should also keep raw dz/L <= 1.25 (got ${(rawDz / res.lengthM).toFixed(3)}, rawDz=${rawDz.toFixed(3)}m, L=${res.lengthM}m)`
      );
    } finally {
      h.dispose?.();
    }
  }

  const catalog = await loadEnabledCatalogMap();
  for (const id of ['hero_body_petite_088', 'hero_body_standard_100', 'hero_body_stout_114']) {
    const entry = catalog.get(id);
    assert.ok(entry, `missing hero body ${id}`);
    const h = entry.buildVisual({ lodLevel: 0, instanceId: `test_${id}` });
    try {
      const res = evaluateCreatureHandle(id, h);
      const overflows = res.issues.filter((i) => i.rule === 'attack_scale_overflow');
      assert.deepEqual(overflows, [], `${id} unexpected attack_scale_overflow: ${JSON.stringify(overflows)}`);
      assert.ok(res.metrics.maxAttackLungeFrac <= 1.25);
    } finally {
      h.dispose?.();
    }
  }
});
