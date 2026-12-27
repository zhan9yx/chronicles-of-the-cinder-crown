/**
 * @file src/motion/ArtisanInstrumentOffhandMotion.js
 * Pure-JS, zero-Three.js skeletal pose-overlay spec and kinematics helper for
 * Cultural Bard Instruments (`ins_*`), Artisan Guild Tools (`tl_*`), and
 * Regional Shields & Off-Hand Grimoire (`shd_*`).
 *
 * Mirrors `godot/scripts/motion/npc_tool_instrument_motion.gd` 1:1 so WebGL2
 * Gallery/Preview and Godot runtime share identical harmonic pose profiles,
 * timeline phase splits, anatomical ROM clamps, and intrinsic-XYZ quaternion math
 * matching `rust/seed_core/src/motion_v2/combat.rs` and `solver.rs`.
 *
 * Lower-body bones (`pelvis`, `thigh.L/R`, `shin.L/R`, `foot.L/R`) are never
 * mutated by this overlay, preserving foot-planted stability and protected pivots.
 */

const TAU = Math.PI * 2;

export const OVERLAY_BONES_10 = Object.freeze([
  'shoulder_l',
  'shoulder_r',
  'upper_arm_l',
  'upper_arm_r',
  'forearm_l',
  'forearm_r',
  'hand_l',
  'hand_r',
  'torso',
  'head',
]);

export const AVATAR_RIG_BONE_MAP = Object.freeze({
  shoulder_l: 'shoulder.L',
  shoulder_r: 'shoulder.R',
  upper_arm_l: 'upperArm.L',
  upper_arm_r: 'upperArm.R',
  forearm_l: 'forearm.L',
  forearm_r: 'forearm.R',
  hand_l: 'hand.L',
  hand_r: 'hand.R',
  torso: 'chest',
  head: 'head',
});

// Anatomical Euler limits in radians (right-handed +Y up, +Z forward, +X right).
// Forearm rx strictly <= 0.0 (zero elbow hyperextension) matching combat.rs and avatar_rig.gd.
export const JOINT_LIMITS = Object.freeze({
  torso: Object.freeze({ rx: Object.freeze([-0.65, 0.75]), ry: Object.freeze([-1.05, 1.05]), rz: Object.freeze([-0.50, 0.50]) }),
  head: Object.freeze({ rx: Object.freeze([-0.70, 0.70]), ry: Object.freeze([-1.10, 1.10]), rz: Object.freeze([-0.45, 0.45]) }),
  shoulder_l: Object.freeze({ rx: Object.freeze([-0.65, 0.65]), ry: Object.freeze([-0.65, 0.65]), rz: Object.freeze([-0.65, 0.65]) }),
  shoulder_r: Object.freeze({ rx: Object.freeze([-0.65, 0.65]), ry: Object.freeze([-0.65, 0.65]), rz: Object.freeze([-0.65, 0.65]) }),
  upper_arm_l: Object.freeze({ rx: Object.freeze([-2.85, 1.15]), ry: Object.freeze([-1.65, 1.65]), rz: Object.freeze([-1.65, 1.65]) }),
  upper_arm_r: Object.freeze({ rx: Object.freeze([-2.85, 1.15]), ry: Object.freeze([-1.65, 1.65]), rz: Object.freeze([-1.65, 1.65]) }),
  forearm_l: Object.freeze({ rx: Object.freeze([-2.35, 0.0]), ry: Object.freeze([-0.95, 0.95]), rz: Object.freeze([-0.65, 0.65]) }),
  forearm_r: Object.freeze({ rx: Object.freeze([-2.35, 0.0]), ry: Object.freeze([-0.95, 0.95]), rz: Object.freeze([-0.65, 0.65]) }),
  hand_l: Object.freeze({ rx: Object.freeze([-1.15, 1.15]), ry: Object.freeze([-0.95, 0.95]), rz: Object.freeze([-0.95, 0.95]) }),
  hand_r: Object.freeze({ rx: Object.freeze([-1.15, 1.15]), ry: Object.freeze([-0.95, 0.95]), rz: Object.freeze([-0.95, 0.95]) }),
});

function boneTrack(base, sin1 = [0, 0, 0], cos1 = [0, 0, 0], sin2 = [0, 0, 0]) {
  return Object.freeze({
    base: Object.freeze([base[0], base[1], base[2]]),
    sin1: Object.freeze([sin1[0], sin1[1], sin1[2]]),
    cos1: Object.freeze([cos1[0], cos1[1], cos1[2]]),
    sin2: Object.freeze([sin2[0], sin2[1], sin2[2]]),
  });
}

function freezeClip(spec) {
  const bones = {};
  for (const name of OVERLAY_BONES_10) {
    bones[name] = spec.bones[name] || boneTrack([0, 0, 0]);
  }
  return Object.freeze({
    clipId: spec.clipId,
    category: spec.category,
    baseAction: spec.baseAction,
    handedness: spec.handedness,
    gripSocket: spec.gripSocket,
    expression: spec.expression,
    durationS: spec.durationS,
    cycles: spec.cycles,
    loop: spec.loop,
    phaseSplits: Object.freeze([...spec.phaseSplits]),
    primaryBones: Object.freeze([...spec.primaryBones]),
    lowerBodyLocked: true,
    bones: Object.freeze(bones),
  });
}

// 13 distinct skeletal pose-overlay clips using Fourier-2 periodic curves:
// angle(u) = base + sin1 * sin(theta) + cos1 * cos(theta) + sin2 * sin(2 * theta)
// where theta = u * 2 * PI * cycles, guaranteeing seamless looping at u = 0 and u = 1.
export const CLIP_PROFILES = Object.freeze({
  lute_strum: freezeClip({
    clipId: 'lute_strum',
    category: 'instrument',
    baseAction: 'play_lute',
    handedness: 'two_handed',
    gripSocket: 'grip.L+grip.R',
    expression: 'happy',
    durationS: 1.6,
    cycles: 2,
    loop: true,
    phaseSplits: [0.22, 0.56, 0.80],
    primaryBones: ['forearm_r', 'hand_r', 'upper_arm_r'],
    bones: {
      torso: boneTrack([0.08, -0.10, 0.0], [0.03, 0.04, 0.04], [0.0, 0.02, 0.0]),
      head: boneTrack([0.18, -0.14, 0.04], [0.04, 0.06, 0.06], [0.0, 0.0, 0.02]),
      shoulder_l: boneTrack([-0.04, 0.06, -0.04], [0.0, 0.02, 0.0]),
      upper_arm_l: boneTrack([-0.84, 0.42, -0.24], [0.05, 0.06, 0.0]),
      forearm_l: boneTrack([-1.22, 0.14, 0.0], [-0.08, 0.04, 0.0]),
      hand_l: boneTrack([0.08, 0.10, -0.12], [0.10, 0.06, 0.0]),
      shoulder_r: boneTrack([-0.02, -0.04, 0.04], [0.03, 0.0, 0.02]),
      upper_arm_r: boneTrack([-0.58, -0.24, 0.24], [0.12, -0.06, 0.04]),
      forearm_r: boneTrack([-1.26, -0.12, 0.0], [-0.24, 0.08, 0.0], [0.0, 0.0, 0.0], [-0.12, 0.0, 0.0]),
      hand_r: boneTrack([0.04, -0.06, 0.08], [0.22, 0.0, -0.14], [0.0, 0.0, 0.0], [0.10, 0.0, 0.0]),
    },
  }),

  harp_pluck: freezeClip({
    clipId: 'harp_pluck',
    category: 'instrument',
    baseAction: 'play_lute',
    handedness: 'two_handed',
    gripSocket: 'grip.L+grip.R',
    expression: 'calm',
    durationS: 2.0,
    cycles: 2,
    loop: true,
    phaseSplits: [0.25, 0.55, 0.78],
    primaryBones: ['forearm_l', 'forearm_r', 'hand_l', 'hand_r'],
    bones: {
      torso: boneTrack([0.05, 0.0, 0.0], [0.0, 0.0, 0.0], [0.025, 0.03, 0.035]),
      head: boneTrack([0.20, 0.0, 0.0], [0.04, -0.07, 0.05]),
      shoulder_l: boneTrack([-0.05, 0.08, -0.03], [0.02, 0.02, 0.0]),
      upper_arm_l: boneTrack([-0.92, 0.34, -0.18], [0.09, 0.05, 0.03]),
      forearm_l: boneTrack([-1.32, 0.10, 0.0], [-0.18, 0.06, 0.0]),
      hand_l: boneTrack([0.12, -0.14, 0.06], [0.20, 0.08, 0.10], [0.08, 0.0, 0.0]),
      shoulder_r: boneTrack([-0.05, -0.08, 0.03], [0.0, 0.0, 0.0], [0.02, -0.02, 0.0]),
      upper_arm_r: boneTrack([-0.92, -0.34, 0.18], [0.0, 0.0, 0.0], [0.09, -0.05, -0.03]),
      forearm_r: boneTrack([-1.32, -0.10, 0.0], [0.0, 0.0, 0.0], [-0.18, -0.06, 0.0]),
      hand_r: boneTrack([0.12, 0.14, -0.06], [0.08, 0.0, 0.0], [0.20, -0.08, -0.10]),
    },
  }),

  warhorn_blow: freezeClip({
    clipId: 'warhorn_blow',
    category: 'instrument',
    baseAction: 'play_lute',
    handedness: 'one_right',
    gripSocket: 'grip.R',
    expression: 'focused',
    durationS: 2.2,
    cycles: 1,
    loop: true,
    phaseSplits: [0.26, 0.62, 0.84],
    primaryBones: ['upper_arm_r', 'forearm_r', 'head', 'torso'],
    bones: {
      torso: boneTrack([-0.08, 0.06, 0.0], [-0.09, 0.05, 0.0], [-0.04, 0.0, 0.0]),
      head: boneTrack([-0.22, 0.04, 0.0], [-0.14, 0.04, 0.03], [-0.05, 0.0, 0.0]),
      shoulder_l: boneTrack([0.0, 0.0, -0.03], [-0.03, 0.0, -0.02]),
      upper_arm_l: boneTrack([-0.24, 0.10, -0.20], [-0.12, 0.04, -0.08]),
      forearm_l: boneTrack([-0.86, 0.0, 0.0], [-0.14, 0.0, 0.0]),
      hand_l: boneTrack([0.0, 0.0, 0.06], [0.06, 0.0, 0.0]),
      shoulder_r: boneTrack([-0.14, -0.08, 0.10], [-0.08, -0.04, 0.05]),
      upper_arm_r: boneTrack([-1.42, -0.46, 0.28], [-0.20, -0.10, 0.06], [0.12, 0.05, 0.0]),
      forearm_r: boneTrack([-1.78, -0.18, 0.0], [-0.20, -0.06, 0.0], [0.14, 0.0, 0.0]),
      hand_r: boneTrack([-0.18, -0.12, 0.10], [-0.14, 0.0, 0.08]),
    },
  }),

  drum_beat: freezeClip({
    clipId: 'drum_beat',
    category: 'instrument',
    baseAction: 'play_lute',
    handedness: 'one_right',
    gripSocket: 'grip.R',
    expression: 'happy',
    durationS: 1.4,
    cycles: 2,
    loop: true,
    phaseSplits: [0.20, 0.50, 0.76],
    primaryBones: ['forearm_r', 'forearm_l', 'hand_r', 'upper_arm_r'],
    bones: {
      torso: boneTrack([0.06, 0.0, 0.0], [0.04, -0.10, 0.06], [0.03, 0.0, 0.0]),
      head: boneTrack([0.08, 0.0, 0.0], [0.06, 0.08, -0.06], [0.04, 0.0, 0.0]),
      shoulder_l: boneTrack([-0.04, 0.06, -0.04], [0.04, 0.04, -0.02]),
      upper_arm_l: boneTrack([-0.90, 0.36, -0.22], [0.18, 0.08, -0.05], [0.06, 0.0, 0.0]),
      forearm_l: boneTrack([-1.28, 0.12, 0.0], [-0.36, 0.08, 0.0], [0.0, 0.0, 0.0], [-0.14, 0.0, 0.0]),
      hand_l: boneTrack([0.06, 0.0, 0.08], [0.28, 0.0, 0.14]),
      shoulder_r: boneTrack([-0.06, -0.06, 0.06], [-0.04, -0.03, 0.03]),
      upper_arm_r: boneTrack([-0.96, -0.28, 0.28], [-0.18, -0.08, 0.08], [0.10, 0.0, 0.0]),
      forearm_r: boneTrack([-1.18, -0.16, 0.0], [0.28, -0.08, 0.0], [0.0, 0.0, 0.0], [-0.14, 0.0, 0.0]),
      hand_r: boneTrack([0.0, 0.10, -0.12], [-0.24, 0.18, 0.26], [0.0, 0.0, 0.0], [0.12, 0.0, 0.10]),
    },
  }),

  smith_hammer_strike: freezeClip({
    clipId: 'smith_hammer_strike',
    category: 'artisan_tool',
    baseAction: 'smith_hammer',
    handedness: 'one_right',
    gripSocket: 'grip.R',
    expression: 'focused',
    durationS: 1.5,
    cycles: 1,
    loop: true,
    phaseSplits: [0.34, 0.56, 0.78],
    primaryBones: ['upper_arm_r', 'forearm_r', 'torso', 'hand_r'],
    bones: {
      torso: boneTrack([0.22, -0.06, 0.0], [0.16, 0.18, 0.04], [0.0, 0.0, 0.0], [-0.06, -0.06, 0.0]),
      head: boneTrack([0.26, 0.04, 0.0], [0.08, -0.10, 0.0]),
      shoulder_l: boneTrack([0.02, 0.04, -0.04], [0.02, 0.02, 0.0]),
      upper_arm_l: boneTrack([-0.76, 0.20, -0.18], [0.05, 0.02, 0.0]),
      forearm_l: boneTrack([-1.04, 0.08, 0.0], [-0.06, 0.0, 0.0]),
      hand_l: boneTrack([0.06, 0.12, -0.06], [0.04, 0.0, 0.0]),
      shoulder_r: boneTrack([-0.08, -0.06, 0.10], [0.14, -0.10, 0.06], [0.0, 0.0, 0.0], [-0.05, 0.0, 0.0]),
      upper_arm_r: boneTrack([-1.24, -0.12, 0.26], [0.82, 0.16, -0.06], [0.0, 0.0, 0.0], [-0.28, 0.0, 0.0]),
      forearm_r: boneTrack([-0.86, -0.08, 0.0], [0.38, 0.0, 0.0], [0.0, 0.0, 0.0], [-0.20, 0.0, 0.0]),
      hand_r: boneTrack([0.08, 0.0, -0.08], [0.34, 0.0, -0.08], [0.0, 0.0, 0.0], [-0.12, 0.0, 0.0]),
    },
  }),

  alchemist_stir: freezeClip({
    clipId: 'alchemist_stir',
    category: 'artisan_tool',
    baseAction: 'cook_stir',
    handedness: 'one_right',
    gripSocket: 'grip.R',
    expression: 'focused',
    durationS: 1.8,
    cycles: 1,
    loop: true,
    phaseSplits: [0.25, 0.50, 0.75],
    primaryBones: ['upper_arm_r', 'forearm_r', 'hand_r'],
    bones: {
      torso: boneTrack([0.18, 0.0, 0.0], [0.03, 0.08, 0.03], [0.03, 0.0, 0.0]),
      head: boneTrack([0.30, 0.0, 0.0], [0.03, -0.06, 0.04], [0.03, 0.0, 0.0]),
      shoulder_l: boneTrack([0.0, 0.04, -0.04], [0.02, 0.0, 0.0]),
      upper_arm_l: boneTrack([-0.64, 0.22, -0.16], [0.04, 0.04, 0.0]),
      forearm_l: boneTrack([-1.08, 0.08, 0.0], [-0.06, 0.0, 0.0]),
      hand_l: boneTrack([0.08, -0.06, 0.06], [0.04, 0.0, 0.0]),
      shoulder_r: boneTrack([-0.02, -0.04, 0.04], [0.0, -0.05, 0.04], [0.04, 0.0, 0.0]),
      upper_arm_r: boneTrack([-0.86, -0.18, 0.22], [0.02, 0.24, 0.10], [0.18, 0.0, 0.0]),
      forearm_r: boneTrack([-1.04, -0.10, 0.0], [-0.22, 0.14, 0.0], [-0.10, 0.0, 0.0]),
      hand_r: boneTrack([0.06, 0.0, 0.0], [0.14, 0.18, 0.14], [0.16, 0.0, -0.10]),
    },
  }),

  woodcutter_chop: freezeClip({
    clipId: 'woodcutter_chop',
    category: 'artisan_tool',
    baseAction: 'chop_wood',
    handedness: 'two_handed',
    gripSocket: 'grip.L+grip.R',
    expression: 'focused',
    durationS: 1.6,
    cycles: 1,
    loop: true,
    phaseSplits: [0.36, 0.56, 0.80],
    primaryBones: ['upper_arm_r', 'upper_arm_l', 'forearm_r', 'torso'],
    bones: {
      torso: boneTrack([0.24, 0.0, 0.0], [0.22, 0.22, 0.06], [0.0, 0.0, 0.0], [-0.08, -0.06, 0.0]),
      head: boneTrack([0.20, 0.0, 0.0], [0.08, -0.10, 0.0]),
      shoulder_l: boneTrack([-0.06, 0.08, -0.06], [0.12, 0.08, -0.04]),
      upper_arm_l: boneTrack([-1.12, 0.28, -0.18], [0.84, -0.18, 0.06], [0.0, 0.0, 0.0], [-0.24, 0.0, 0.0]),
      forearm_l: boneTrack([-0.74, 0.08, 0.0], [0.28, 0.0, 0.0], [0.0, 0.0, 0.0], [-0.14, 0.0, 0.0]),
      hand_l: boneTrack([0.06, -0.06, 0.06], [0.22, 0.0, 0.06]),
      shoulder_r: boneTrack([-0.08, -0.08, 0.08], [0.14, -0.10, 0.06]),
      upper_arm_r: boneTrack([-1.22, -0.20, 0.20], [0.92, -0.22, -0.06], [0.0, 0.0, 0.0], [-0.28, 0.0, 0.0]),
      forearm_r: boneTrack([-0.68, -0.08, 0.0], [0.32, 0.0, 0.0], [0.0, 0.0, 0.0], [-0.16, 0.0, 0.0]),
      hand_r: boneTrack([0.08, 0.06, -0.06], [0.26, 0.0, -0.08]),
    },
  }),

  miner_swing: freezeClip({
    clipId: 'miner_swing',
    category: 'artisan_tool',
    baseAction: 'mine_pickaxe',
    handedness: 'two_handed',
    gripSocket: 'grip.L+grip.R',
    expression: 'focused',
    durationS: 1.75,
    cycles: 1,
    loop: true,
    phaseSplits: [0.38, 0.58, 0.80],
    primaryBones: ['upper_arm_r', 'upper_arm_l', 'torso', 'forearm_r'],
    bones: {
      torso: boneTrack([0.28, -0.10, 0.0], [0.28, 0.12, 0.0], [0.0, 0.0, 0.0], [-0.10, 0.0, 0.0]),
      head: boneTrack([0.24, 0.04, 0.0], [0.10, -0.06, 0.0]),
      shoulder_l: boneTrack([-0.08, 0.06, -0.06], [0.16, 0.06, -0.04]),
      upper_arm_l: boneTrack([-1.24, 0.22, -0.16], [0.98, -0.08, 0.04], [0.0, 0.0, 0.0], [-0.30, 0.0, 0.0]),
      forearm_l: boneTrack([-0.66, 0.06, 0.0], [0.30, 0.0, 0.0], [0.0, 0.0, 0.0], [-0.16, 0.0, 0.0]),
      hand_l: boneTrack([0.08, 0.0, 0.04], [0.26, 0.0, 0.0]),
      shoulder_r: boneTrack([-0.10, -0.06, 0.08], [0.18, -0.06, 0.05]),
      upper_arm_r: boneTrack([-1.32, -0.16, 0.18], [1.04, -0.10, -0.04], [0.0, 0.0, 0.0], [-0.32, 0.0, 0.0]),
      forearm_r: boneTrack([-0.60, -0.06, 0.0], [0.32, 0.0, 0.0], [0.0, 0.0, 0.0], [-0.18, 0.0, 0.0]),
      hand_r: boneTrack([0.10, 0.0, -0.04], [0.30, 0.0, 0.0]),
    },
  }),

  scholar_write: freezeClip({
    clipId: 'scholar_write',
    category: 'artisan_tool',
    baseAction: 'read_book',
    handedness: 'one_right',
    gripSocket: 'grip.R',
    expression: 'focused',
    durationS: 2.4,
    cycles: 2,
    loop: true,
    phaseSplits: [0.20, 0.52, 0.78],
    primaryBones: ['forearm_r', 'hand_r', 'upper_arm_r', 'head'],
    bones: {
      torso: boneTrack([0.20, 0.04, 0.0], [0.025, 0.03, 0.0]),
      head: boneTrack([0.34, 0.04, 0.03], [0.04, -0.08, 0.04], [0.02, 0.0, 0.0]),
      shoulder_l: boneTrack([0.0, 0.06, -0.03], [0.015, 0.0, 0.0]),
      upper_arm_l: boneTrack([-0.72, 0.28, -0.14], [0.02, 0.02, 0.0]),
      forearm_l: boneTrack([-1.24, 0.12, 0.0], [-0.03, 0.0, 0.0]),
      hand_l: boneTrack([0.14, -0.18, 0.08], [0.03, 0.0, 0.0]),
      shoulder_r: boneTrack([-0.02, -0.06, 0.03], [0.02, -0.03, 0.02]),
      upper_arm_r: boneTrack([-0.78, -0.24, 0.18], [0.06, -0.10, 0.04], [0.05, 0.0, 0.0]),
      forearm_r: boneTrack([-1.34, -0.10, 0.0], [-0.12, 0.08, 0.0], [0.0, 0.0, 0.0], [-0.08, 0.0, 0.0]),
      hand_r: boneTrack([0.12, 0.08, -0.08], [0.14, -0.12, 0.10], [0.0, 0.0, 0.0], [0.08, 0.0, -0.06]),
    },
  }),

  cook_ladle: freezeClip({
    clipId: 'cook_ladle',
    category: 'artisan_tool',
    baseAction: 'cook_stir',
    handedness: 'one_right',
    gripSocket: 'grip.R',
    expression: 'calm',
    durationS: 2.0,
    cycles: 1,
    loop: true,
    phaseSplits: [0.25, 0.50, 0.75],
    primaryBones: ['upper_arm_r', 'forearm_r', 'hand_r', 'torso'],
    bones: {
      torso: boneTrack([0.16, 0.0, 0.0], [0.05, 0.10, 0.04], [0.04, 0.0, 0.0]),
      head: boneTrack([0.24, 0.0, 0.0], [0.05, 0.08, 0.0], [0.04, 0.0, 0.0]),
      shoulder_l: boneTrack([0.0, 0.04, -0.04], [0.02, 0.0, 0.0]),
      upper_arm_l: boneTrack([-0.58, 0.16, -0.16], [0.04, 0.04, 0.0]),
      forearm_l: boneTrack([-0.98, 0.06, 0.0], [-0.06, 0.0, 0.0]),
      hand_l: boneTrack([0.06, 0.0, 0.0], [0.04, 0.0, 0.0]),
      shoulder_r: boneTrack([-0.04, -0.04, 0.06], [0.05, -0.05, 0.04], [0.04, 0.0, 0.0]),
      upper_arm_r: boneTrack([-0.92, -0.18, 0.22], [0.22, 0.26, 0.10], [0.24, 0.0, 0.0]),
      forearm_r: boneTrack([-0.96, -0.10, 0.0], [-0.26, 0.14, 0.0], [-0.14, 0.0, 0.0]),
      hand_r: boneTrack([0.10, 0.06, -0.06], [0.20, 0.14, 0.12], [0.14, 0.0, -0.08]),
    },
  }),

  shield_guard_brace: freezeClip({
    clipId: 'shield_guard_brace',
    category: 'offhand_shield',
    baseAction: 'shield_block',
    handedness: 'one_left',
    gripSocket: 'grip.L',
    expression: 'stern',
    durationS: 2.0,
    cycles: 1,
    loop: true,
    phaseSplits: [0.24, 0.58, 0.82],
    primaryBones: ['upper_arm_l', 'forearm_l', 'torso', 'shoulder_l'],
    bones: {
      torso: boneTrack([0.16, 0.28, -0.04], [0.05, 0.08, -0.02], [0.03, 0.0, 0.0]),
      head: boneTrack([-0.10, -0.30, 0.02], [-0.04, -0.06, 0.0]),
      shoulder_l: boneTrack([-0.10, 0.16, -0.08], [-0.06, 0.06, -0.03]),
      upper_arm_l: boneTrack([-0.98, 0.36, -0.24], [-0.14, 0.10, 0.04], [0.06, 0.0, 0.0]),
      forearm_l: boneTrack([-1.36, 0.18, 0.0], [-0.16, 0.06, 0.0]),
      hand_l: boneTrack([0.08, 0.12, -0.10], [0.08, 0.04, -0.06]),
      shoulder_r: boneTrack([0.04, -0.08, 0.06], [0.03, -0.04, 0.02]),
      upper_arm_r: boneTrack([-0.58, -0.18, 0.24], [0.08, -0.06, 0.04]),
      forearm_r: boneTrack([-1.14, -0.08, 0.0], [-0.12, 0.0, 0.0]),
      hand_r: boneTrack([0.04, -0.06, 0.0], [0.06, 0.0, 0.0]),
    },
  }),

  shield_parry_bash: freezeClip({
    clipId: 'shield_parry_bash',
    category: 'offhand_shield',
    baseAction: 'parry',
    handedness: 'one_left',
    gripSocket: 'grip.L',
    expression: 'hostile',
    durationS: 0.9,
    cycles: 1,
    loop: true,
    phaseSplits: [0.22, 0.48, 0.72],
    primaryBones: ['upper_arm_l', 'forearm_l', 'torso', 'shoulder_l'],
    bones: {
      torso: boneTrack([0.12, 0.10, 0.0], [0.10, -0.44, 0.06], [0.0, 0.0, 0.0], [-0.04, 0.14, 0.0]),
      head: boneTrack([-0.06, -0.12, 0.0], [-0.06, 0.34, -0.04]),
      shoulder_l: boneTrack([-0.08, 0.12, -0.08], [-0.16, -0.18, -0.06]),
      upper_arm_l: boneTrack([-1.08, 0.18, -0.34], [-0.48, -0.46, -0.18], [0.0, 0.0, 0.0], [0.18, 0.14, 0.0]),
      forearm_l: boneTrack([-1.06, 0.12, 0.0], [0.44, -0.16, 0.0], [0.0, 0.0, 0.0], [-0.18, 0.0, 0.0]),
      hand_l: boneTrack([0.06, 0.08, -0.10], [0.24, -0.18, 0.14]),
      shoulder_r: boneTrack([0.06, -0.08, 0.08], [0.08, 0.14, 0.04]),
      upper_arm_r: boneTrack([-0.46, -0.14, 0.28], [0.26, 0.12, 0.08]),
      forearm_r: boneTrack([-1.16, -0.06, 0.0], [-0.22, 0.0, 0.0]),
      hand_r: boneTrack([0.0, -0.06, 0.04], [0.12, 0.0, 0.0]),
    },
  }),

  grimoire_astral_channel: freezeClip({
    clipId: 'grimoire_astral_channel',
    category: 'offhand_focus',
    baseAction: 'cast_channel',
    handedness: 'one_left',
    gripSocket: 'grip.L',
    expression: 'alert',
    durationS: 2.2,
    cycles: 1,
    loop: true,
    phaseSplits: [0.25, 0.56, 0.80],
    primaryBones: ['upper_arm_r', 'forearm_r', 'hand_r', 'upper_arm_l'],
    bones: {
      torso: boneTrack([-0.06, 0.10, 0.0], [-0.06, -0.08, 0.03], [-0.03, 0.0, 0.0]),
      head: boneTrack([-0.08, -0.12, 0.0], [-0.08, 0.10, -0.03]),
      shoulder_l: boneTrack([-0.08, 0.10, -0.04], [-0.04, 0.02, -0.02]),
      upper_arm_l: boneTrack([-1.08, 0.30, -0.22], [-0.12, 0.06, 0.02], [0.06, 0.0, 0.0]),
      forearm_l: boneTrack([-1.18, 0.16, 0.0], [-0.10, 0.06, 0.0]),
      hand_l: boneTrack([-0.22, -0.16, 0.14], [0.08, 0.04, 0.04]),
      shoulder_r: boneTrack([-0.10, -0.10, 0.08], [-0.06, -0.06, 0.04]),
      upper_arm_r: boneTrack([-1.42, -0.24, 0.32], [-0.20, 0.26, 0.12], [0.18, 0.0, 0.0]),
      forearm_r: boneTrack([-0.68, -0.14, 0.0], [-0.26, 0.16, 0.0], [-0.14, 0.0, 0.0]),
      hand_r: boneTrack([-0.18, 0.08, -0.08], [0.24, 0.20, 0.18], [0.16, 0.0, -0.12]),
    },
  }),
});

export const CLIP_IDS = Object.freeze(Object.keys(CLIP_PROFILES));

// Complete 18/18 item coverage across Wave 6F-3 instruments, Wave 8A-2 artisan tools,
// and Wave 10B-3 regional shields & off-hand grimoire.
export const ITEM_CLIP_BINDINGS = Object.freeze({
  // Wave 6F-3 Cultural Bard Instruments (6/6)
  ins_des_oasis_carved_oud: 'lute_strum',
  ins_alp_frostgate_curved_bugle: 'warhorn_blow',
  ins_elv_silverwoods_star_lyre: 'harp_pluck',
  ins_dwf_copperanvil_brass_hunt_horn: 'warhorn_blow',
  ins_stp_nomad_frame_tambourine: 'drum_beat',
  ins_udk_myconid_chime_kalimba: 'harp_pluck',
  // Wave 8A-2 Artisan Guild Tools (6/6)
  tl_dwf_copperanvil_runic_tongs: 'smith_hammer_strike',
  tl_mir_mistfen_herbal_sickle: 'alchemist_stir',
  tl_for_emerald_lumber_felling_axe: 'woodcutter_chop',
  tl_udk_deepwell_crystal_pickaxe: 'miner_swing',
  tl_ast_scholar_brass_dividers: 'scholar_write',
  tl_tvn_master_cook_copper_ladle: 'cook_ladle',
  // Wave 10B-3 Regional Shields & Off-Hand Grimoire (6/6)
  shd_morningstar_suncrest_heater_shield: 'shield_parry_bash',
  shd_copperanvil_riveted_tower_bulwark: 'shield_guard_brace',
  shd_silverwoods_living_oak_kite_shield: 'shield_guard_brace',
  shd_blacksail_studded_buckler_and_hook: 'shield_parry_bash',
  shd_drow_chitin_crescent_targe: 'shield_parry_bash',
  shd_scholar_chained_astral_grimoire: 'grimoire_astral_channel',
});

export const CULTURAL_INSTRUMENT_IDS = Object.freeze(
  Object.keys(ITEM_CLIP_BINDINGS).filter((id) => id.startsWith('ins_'))
);
export const ARTISAN_TOOL_IDS = Object.freeze(
  Object.keys(ITEM_CLIP_BINDINGS).filter((id) => id.startsWith('tl_'))
);
export const OFFHAND_SHIELD_GRIMOIRE_IDS = Object.freeze(
  Object.keys(ITEM_CLIP_BINDINGS).filter((id) => id.startsWith('shd_'))
);

export const ACTION_ALIAS_TO_CLIP = Object.freeze({
  play_bard_instrument_oud: 'lute_strum',
  play_bard_instrument_bugle: 'warhorn_blow',
  play_bard_instrument_lyre: 'harp_pluck',
  play_bard_instrument_hunt_horn: 'warhorn_blow',
  play_bard_instrument_tambourine: 'drum_beat',
  play_bard_instrument_kalimba: 'harp_pluck',
  use_artisan_tool_blacksmith: 'smith_hammer_strike',
  use_artisan_tool_alchemist: 'alchemist_stir',
  use_artisan_tool_woodcutter: 'woodcutter_chop',
  use_artisan_tool_miner: 'miner_swing',
  use_artisan_tool_scholar: 'scholar_write',
  use_artisan_tool_cook: 'cook_ladle',
  regional_shield_parry: 'shield_parry_bash',
  regional_shield_brace: 'shield_guard_brace',
  regional_buckler_hook_parry: 'shield_parry_bash',
  regional_targe_deflect: 'shield_parry_bash',
  arcane_grimoire_channel: 'grimoire_astral_channel',
});

function finiteOrZero(v) {
  return Number.isFinite(v) ? v : 0;
}

function clampVal(v, lo, hi) {
  const safe = finiteOrZero(v);
  if (safe < lo) return lo;
  if (safe > hi) return hi;
  return safe;
}

function wrapUnit(t) {
  const safe = finiteOrZero(t);
  const w = safe - Math.floor(safe);
  return w >= 1 ? 0 : w;
}

function smooth01(x) {
  const c = clampVal(x, 0, 1);
  return c * c * (3 - 2 * c);
}

export function clampBoneEuler(boneName, euler) {
  const lim = JOINT_LIMITS[boneName];
  const rxRaw = finiteOrZero(euler?.[0]);
  const ryRaw = finiteOrZero(euler?.[1]);
  const rzRaw = finiteOrZero(euler?.[2]);
  if (!lim) {
    return { euler: [rxRaw, ryRaw, rzRaw], clamped: false };
  }
  const rx = clampVal(rxRaw, lim.rx[0], lim.rx[1]);
  const ry = clampVal(ryRaw, lim.ry[0], lim.ry[1]);
  const rz = clampVal(rzRaw, lim.rz[0], lim.rz[1]);
  const clamped = Math.abs(rx - rxRaw) > 1e-6 || Math.abs(ry - ryRaw) > 1e-6 || Math.abs(rz - rzRaw) > 1e-6;
  return { euler: [rx, ry, rz], clamped };
}

/**
 * Intrinsic right-handed XYZ Euler (radians) to canonical unit quaternion [x, y, z, w].
 * Matches `godot/scripts/skeleton_pose.gd::euler_xyz_to_quat` and
 * `rust/seed_core/src/motion_v2/solver.rs::quat_from_euler_xyz`.
 */
export function eulerXyzToQuatXyzw(euler) {
  const rx = finiteOrZero(euler?.[0]);
  const ry = finiteOrZero(euler?.[1]);
  const rz = finiteOrZero(euler?.[2]);
  const s1 = Math.sin(rx * 0.5);
  const c1 = Math.cos(rx * 0.5);
  const s2 = Math.sin(ry * 0.5);
  const c2 = Math.cos(ry * 0.5);
  const s3 = Math.sin(rz * 0.5);
  const c3 = Math.cos(rz * 0.5);
  let qx = s1 * c2 * c3 + c1 * s2 * s3;
  let qy = c1 * s2 * c3 - s1 * c2 * s3;
  let qz = c1 * c2 * s3 + s1 * s2 * c3;
  let qw = c1 * c2 * c3 - s1 * s2 * s3;
  const lenSq = qx * qx + qy * qy + qz * qz + qw * qw;
  if (!(lenSq > 1e-12) || !Number.isFinite(lenSq)) {
    return [0, 0, 0, 1];
  }
  const inv = 1 / Math.sqrt(lenSq);
  qx *= inv;
  qy *= inv;
  qz *= inv;
  qw *= inv;
  if (qw < 0) {
    return [-qx, -qy, -qz, -qw];
  }
  return [qx, qy, qz, qw];
}

export function quatXyzwToEulerXyz(quat) {
  const qx = finiteOrZero(quat?.[0]);
  const qy = finiteOrZero(quat?.[1]);
  const qz = finiteOrZero(quat?.[2]);
  const qw = finiteOrZero(quat?.[3]);
  const m00 = 1 - 2 * (qy * qy + qz * qz);
  const m01 = 2 * (qx * qy - qw * qz);
  const m02 = 2 * (qx * qz + qw * qy);
  const m11 = 1 - 2 * (qx * qx + qz * qz);
  const m12 = 2 * (qy * qz - qw * qx);
  const m21 = 2 * (qy * qz + qw * qx);
  const m22 = 1 - 2 * (qx * qx + qy * qy);
  const ry = Math.asin(clampVal(m02, -1, 1));
  if (Math.abs(m02) < 0.999999) {
    return [Math.atan2(-m12, m22), ry, Math.atan2(-m01, m00)];
  }
  return [Math.atan2(m21, m11), ry, 0];
}

function slerpShortestXyzw(a, b, t) {
  const w = clampVal(t, 0, 1);
  let bx = b[0], by = b[1], bz = b[2], bw = b[3];
  let dot = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
  if (dot < 0) {
    dot = -dot;
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
  }
  let qx, qy, qz, qw;
  if (dot > 0.9995) {
    qx = a[0] + (bx - a[0]) * w;
    qy = a[1] + (by - a[1]) * w;
    qz = a[2] + (bz - a[2]) * w;
    qw = a[3] + (bw - a[3]) * w;
  } else {
    const theta0 = Math.acos(clampVal(dot, -1, 1));
    const sinT0 = Math.sin(theta0);
    const theta = theta0 * w;
    const s0 = Math.sin(theta0 - theta) / sinT0;
    const s1 = Math.sin(theta) / sinT0;
    qx = a[0] * s0 + bx * s1;
    qy = a[1] * s0 + by * s1;
    qz = a[2] * s0 + bz * s1;
    qw = a[3] * s0 + bw * s1;
  }
  const inv = 1 / Math.sqrt(Math.max(1e-12, qx * qx + qy * qy + qz * qz + qw * qw));
  qx *= inv;
  qy *= inv;
  qz *= inv;
  qw *= inv;
  return qw < 0 ? [-qx, -qy, -qz, -qw] : [qx, qy, qz, qw];
}

export function resolveClipIdForItem(itemIdOrClip) {
  if (typeof itemIdOrClip !== 'string') return '';
  const key = itemIdOrClip.trim().toLowerCase();
  if (Object.hasOwn(CLIP_PROFILES, key)) return key;
  if (Object.hasOwn(ITEM_CLIP_BINDINGS, key)) return ITEM_CLIP_BINDINGS[key];
  if (Object.hasOwn(ACTION_ALIAS_TO_CLIP, key)) return ACTION_ALIAS_TO_CLIP[key];
  return '';
}

export function resolveClipProfile(itemIdOrClip) {
  const clipId = resolveClipIdForItem(itemIdOrClip);
  return clipId ? CLIP_PROFILES[clipId] : null;
}

export function resolvePhase(u, phaseSplits = [0.25, 0.55, 0.8]) {
  const w = wrapUnit(u);
  if (w < phaseSplits[0]) return 'windup';
  if (w < phaseSplits[1]) return 'active';
  if (w < phaseSplits[2]) return 'release';
  return 'recovery';
}

export function sampleClipPose(itemIdOrClip, t = 0, options = {}) {
  const profile = resolveClipProfile(itemIdOrClip);
  if (!profile) return null;
  const weight = clampVal(options.weight ?? 1, 0, 1);
  const u = profile.loop ? wrapUnit(t) : clampVal(t, 0, 1);
  const theta = u * TAU * profile.cycles;
  const s1 = Math.sin(theta);
  const c1 = Math.cos(theta);
  const s2 = Math.sin(theta * 2);
  const eulers = {};
  const quaternions = {};
  const clampedBones = [];

  for (const boneName of OVERLAY_BONES_10) {
    const tr = profile.bones[boneName];
    const raw = [
      (tr.base[0] + tr.sin1[0] * s1 + tr.cos1[0] * c1 + tr.sin2[0] * s2) * weight,
      (tr.base[1] + tr.sin1[1] * s1 + tr.cos1[1] * c1 + tr.sin2[1] * s2) * weight,
      (tr.base[2] + tr.sin1[2] * s1 + tr.cos1[2] * c1 + tr.sin2[2] * s2) * weight,
    ];
    const { euler, clamped } = clampBoneEuler(boneName, raw);
    if (clamped) clampedBones.push(boneName);
    eulers[boneName] = euler;
    quaternions[boneName] = eulerXyzToQuatXyzw(euler);
  }

  return {
    clipId: profile.clipId,
    category: profile.category,
    baseAction: profile.baseAction,
    handedness: profile.handedness,
    gripSocket: profile.gripSocket,
    expression: profile.expression,
    phase: resolvePhase(u, profile.phaseSplits),
    u,
    durationS: profile.durationS,
    lowerBodyLocked: true,
    footPlantedOffsetM: [0, 0, 0],
    pelvisOffsetM: [0, 0, 0],
    eulers,
    quaternions,
    clampedBones,
  };
}

export function sampleCrossfadePose(fromId, toId, tFrom, tTo, alpha) {
  const fromPose = sampleClipPose(fromId, tFrom);
  const toPose = sampleClipPose(toId, tTo);
  if (!fromPose || !toPose) return null;
  const w = smooth01(alpha);
  const eulers = {};
  const quaternions = {};
  const clampedBones = [];
  for (const boneName of OVERLAY_BONES_10) {
    const q = slerpShortestXyzw(fromPose.quaternions[boneName], toPose.quaternions[boneName], w);
    const { euler, clamped } = clampBoneEuler(boneName, quatXyzwToEulerXyz(q));
    if (clamped) clampedBones.push(boneName);
    eulers[boneName] = euler;
    quaternions[boneName] = eulerXyzToQuatXyzw(euler);
  }
  return {
    clipId: w >= 0.5 ? toPose.clipId : fromPose.clipId,
    fromClipId: fromPose.clipId,
    toClipId: toPose.clipId,
    blendAlpha: w,
    lowerBodyLocked: true,
    footPlantedOffsetM: [0, 0, 0],
    pelvisOffsetM: [0, 0, 0],
    eulers,
    quaternions,
    clampedBones,
  };
}

export function toAvatarRigBoneMap(poseMap) {
  const out = {};
  if (!poseMap || typeof poseMap !== 'object') return out;
  for (const boneName of OVERLAY_BONES_10) {
    if (Object.hasOwn(poseMap, boneName)) {
      out[AVATAR_RIG_BONE_MAP[boneName]] = poseMap[boneName];
    }
  }
  return out;
}
