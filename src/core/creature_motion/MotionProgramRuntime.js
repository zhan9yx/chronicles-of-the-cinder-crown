/**
 * @file src/core/creature_motion/MotionProgramRuntime.js
 * WP-AC15: Authoritative JS Motion Program v2 Runtime & Compat Executor.
 *
 * Pure engine-neutral ES module (zero `three` imports, zero Node-only imports).
 * Consumes compiled `public/data/motion_library/motion_program.v2.json` (or an
 * in-memory program object) and executes the exact 10-stage Pose Commit Pipeline
 * mirroring `rust/seed_core/src/motion_v2/{avian,posture,gait,stride,combat,solver,layers,contacts,evaluator}.rs`.
 *
 * Spatial & unit invariants:
 * - Right-handed asset space: +Y up, +Z forward, +X right, -X left.
 * - Distance in meters (m), angles in radians (rad), local rotations as unit
 *   quaternions [x, y, z, w] (intrinsic XYZ Euler fallback), time in ms.
 * - Unified bendSign polarity (rig_topologies.json):
 *   foreleg carpus (FL/FR) = +1, hindleg hock (BL/BR) = -1,
 *   avian intertarsal (L/R) = -1, humanoid knee (L/R) = +1, humanoid elbow = -1.
 */

import { classifyMotionSpecies } from './MotionClassification.js';
import { compileSupportMesh, findLowestSupportPoint } from './MotionGroundSupport.js';
import {
  TONGUE_BONE_RE,
  getRevampActionClip,
  getSpeciesSkillClip,
  sampleCreaturePose,
  sampleSkillVfxEvent,
} from './CreatureActions.js';
import { resolveCanonicalAssetId } from '../../content/packs/AssetIdAliases.js';

const TAU = 2 * Math.PI;
const PI = Math.PI;
const DEG2RAD = PI / 180;

export const MOTION_V2_SCHEMA_VERSION = 2;
export const MAX_CONTACT_RESIDUAL_M = 0.001;
export const MAX_STANCE_SLIP_M = 0.002;
export const MAX_REPEATED_EVAL_DRIFT_M = 0.0001;
export const QUAT_NORM_EPSILON = 1e-3;
export const GRAVITY_MPS2 = 9.80665;
export const MAX_AVIAN_FEATHER_COMPRESSION_M = 0.005;
export const MAX_AVIAN_VISIBLE_TIBIA_RATIO = 0.15;
export const EQUINE_FLAT_BEDDING_MIN_NORMAL_Y = 0.985;
export const SOFT_IK_START_RATIO = 0.94;
export const PELVIS_DROP_START_RATIO = 0.96;
export const SOFT_IK_DAMP_ZONE_RATIO = 0.055;
export const MAX_PELVIS_DROP_RATIO = 0.25;
export const MAX_RESOLVE_ITERATIONS = 3;
export const ELBOW_RX_MIN_RAD = -2.3562;
export const ELBOW_RX_MAX_RAD = 0.0;
export const KNEE_RX_MIN_RAD = 0.0;
export const KNEE_RX_MAX_RAD = 2.3038;
export const QUAT_IDENTITY = Object.freeze([0, 0, 0, 1]);

export const POSE_COMMIT_STAGES = Object.freeze([
  'read_immutable_bind_pose',
  'sample_base_locomotion_or_posture',
  'posture_transition_and_crossfade',
  'upper_body_combat_and_equipment_override',
  'additive_breath_head_look_ear_tail',
  'joint_rom_and_contact_ik_joint_solve',
  'forward_kinematics_revalidation',
  'face_eye_expression_independent_channel',
  'single_commit_final_skeleton',
  'secondary_cloth_garment_weapon_follow',
]);

export const FACIAL_CHANNEL_BONES = Object.freeze([
  'jaw',
  'eyelid.L',
  'eyelid.R',
  'brow.L',
  'brow.R',
]);
const FACIAL_BONE_SET = new Set(FACIAL_CHANNEL_BONES);

export const PRESENTATION_MODES = Object.freeze({
  IN_PLACE: 'in_place',
  TREADMILL: 'treadmill',
  REAL_MOVE: 'real_move',
});
const VALID_PRESENTATION_MODES = new Set(Object.values(PRESENTATION_MODES));

export const HUMANOID_CANONICAL_BONES_20 = Object.freeze([
  'root',
  'pelvis',
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder.L',
  'upperArm.L',
  'forearm.L',
  'hand.L',
  'shoulder.R',
  'upperArm.R',
  'forearm.R',
  'hand.R',
  'thigh.L',
  'shin.L',
  'foot.L',
  'thigh.R',
  'shin.R',
  'foot.R',
]);

export const QUADRUPED_TOPOLOGIES = Object.freeze([
  'equine',
  'ruminant',
  'canid_felid',
  'swine_bear',
]);
const QUADRUPED_TOPOLOGY_SET = new Set(QUADRUPED_TOPOLOGIES);

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DISALLOWED_ANCHOR_ALIASES = new Set([
  'saddle->seat',
  'mount->seat',
  'rider_seat->seat',
  'saddle.mount->seat',
  'mount.saddle->seat',
]);

/**
 * Activities explicitly forbidden for specific topologies (never silently routed to legacy or fallback).
 */
const FORBIDDEN_TOPOLOGY_ACTIVITIES = Object.freeze({
  winged_drake: new Set(['tantrum_stomp', 'temper_tantrum', 'humanoid_seated_rest', 'humanoid_bed_sleep', 'chair_sit', 'sit']),
  avian: new Set(['humanoid_seated_rest', 'humanoid_bed_sleep', 'chair_sit', 'sit', 'equine_standing_rest', 'canid_curled_rest', 'ruminant_sternal_rest']),
  equine: new Set(['canid_curled_rest', 'canid_curl_sleep', 'curl_sleep_breath', 'feline_loaf_rest', 'humanoid_seated_rest', 'humanoid_bed_sleep', 'chair_sit', 'sit', 'avian_tucked_rest']),
  ruminant: new Set(['canid_curled_rest', 'humanoid_seated_rest', 'humanoid_bed_sleep', 'chair_sit', 'sit', 'avian_tucked_rest']),
  canid_felid: new Set(['humanoid_seated_rest', 'humanoid_bed_sleep', 'chair_sit', 'sit', 'equine_standing_rest', 'avian_tucked_rest']),
  swine_bear: new Set(['humanoid_seated_rest', 'humanoid_bed_sleep', 'chair_sit', 'sit', 'equine_standing_rest', 'avian_tucked_rest']),
});

/**
 * Canonical migrated V2 activity IDs (never allowed to double-write via legacy pose overrides).
 */
export const V2_MIGRATED_ACTIVITIES = Object.freeze([
  'avian_tucked_rest',
  'avian_perch_sleep',
  'avian_water_float_rest',
  'equine_standing_rest',
  'equine_deep_sleep',
  'ruminant_sternal_rest',
  'canid_curled_rest',
  'swine_bear_sternal_rest',
  'humanoid_seated_rest',
  'humanoid_bed_sleep',
  'serpentine_coiled_rest',
  'aquatic_drift_rest',
  'arthropod_low_tuck_rest',
  'draconic_roost_rest',
  'amorphous_settle_rest',
  'collapse_loss_of_support',
  'death_terminal',
  'quadruped_walk',
  'quadruped_trot',
  'quadruped_gallop_transverse',
  'quadruped_gallop_rotary',
  'humanoid_walk',
  'humanoid_run',
  'avian_stride_walk',
  'unarmed',
  '1h_sword',
  'sword_shield',
  '2h_greatsword',
  '2h_cleave',
  '2h_hammer',
  'polearm_spear',
  '1h_axe',
  'dagger_dual',
  'bow_ranged',
  'bow_draw',
  'shield_bash',
  'magic_staff',
  'magic_staff_channel',
  'staff_melee',
  'magic_wand',
  'magic_wand_flick',
  'magic_hands',
  'magic_hands_chant',
  'hybrid_spellsword',
]);
const V2_MIGRATED_ACTIVITY_SET = new Set(V2_MIGRATED_ACTIVITIES);

const V2_POSTURE_KEYS = new Set([
  'avian_tucked_rest',
  'avian_perch_sleep',
  'avian_water_float_rest',
  'equine_standing_rest',
  'equine_deep_sleep',
  'ruminant_sternal_rest',
  'canid_curled_rest',
  'swine_bear_sternal_rest',
  'humanoid_seated_rest',
  'humanoid_bed_sleep',
  'serpentine_coiled_rest',
  'aquatic_drift_rest',
  'arthropod_low_tuck_rest',
  'draconic_roost_rest',
  'amorphous_settle_rest',
  'collapse_loss_of_support',
  'death_terminal',
]);

const REST_ALIASES = new Set([
  'rest',
  'sleep',
  'doze',
  'ground_brood_rest',
  'avian_ground_rest',
  'head_tuck_sleep',
  'head_tuck_perch_sleep',
  'perch_oneleg_sleep',
  'duck_water_rest',
  'standing_doze',
  'equine_stay_sleep',
  'horse_standing_doze',
  'sheep_sternal_rest',
  'cattle_sternal_rest',
  'canid_curl_sleep',
  'curl_sleep',
  'curl_sleep_breath',
  'feline_loaf_rest',
  'swine_lateral_rest',
  'bear_den_rest',
  'chair_sit',
  'bed_sleep',
  'collapse',
  'knockdown',
  'death',
]);

const QUADRUPED_GAIT_ALIASES = new Set([
  'walk',
  'walk_cycle',
  'trot',
  'trot_diagonal',
  'canter',
  'run',
  'run_sprint',
  'gallop',
  'gallop_bound',
  'rotary_gallop',
  'quadruped_walk',
  'quadruped_trot',
  'quadruped_gallop_transverse',
  'quadruped_gallop_rotary',
  'sheep_gallop_left',
  'sheep_gallop_right',
  'bound',
  'stotting_leap',
]);

const HUMANOID_COMBAT_ALIASES = new Set([
  'attack_cleave',
  'attack_thrust',
  'attack_smash',
  'attack_cast',
  'attack_sweep',
  'heroic_slash',
  'slash_horizontal',
  'overhead_heavy_smash',
  'nimble_double_stab',
]);

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const mix = (a, b, t) => a + (b - a) * t;
const smoothstep = (x) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
const isFiniteVec3 = (v) =>
  Array.isArray(v) && v.length === 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

function wrapPi(angle) {
  let a = angle;
  while (a > PI) a -= TAU;
  while (a < -PI) a += TAU;
  return a;
}

// ============================================================================
// Pure Right-Handed 3D Math (Exact Parity with rust/seed_core/src/motion_v2/solver.rs)
// ============================================================================

export function vec3Add(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function vec3Sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function vec3Scale(a, s) {
  return [a[0] * s, a[1] * s, a[2] * s];
}

export function vec3Dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function vec3Cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function vec3Len(a) {
  return Math.hypot(a[0], a[1], a[2]);
}

export function vec3Dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

export function vec3Lerp(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function vec3Normalize(v, fallback = [0, 1, 0]) {
  const len = vec3Len(v);
  if (len > 1e-8) return [v[0] / len, v[1] / len, v[2] / len];
  return [fallback[0], fallback[1], fallback[2]];
}

export function quatNormalize(q) {
  const n = Math.hypot(q[0], q[1], q[2], q[3]);
  if (!(n > 1e-8) || !Number.isFinite(n)) return [0, 0, 0, 1];
  const inv = 1 / n;
  const sign = q[3] < 0 ? -1 : 1;
  return [q[0] * inv * sign, q[1] * inv * sign, q[2] * inv * sign, q[3] * inv * sign];
}

export function quatMul(a, b) {
  return quatNormalize([
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ]);
}

export function quatConjugate(q) {
  return [-q[0], -q[1], -q[2], q[3]];
}

export function quatRotateVec3(q, v) {
  const qv = [q[0], q[1], q[2]];
  const t = vec3Scale(vec3Cross(qv, v), 2);
  return vec3Add(vec3Add(v, vec3Scale(t, q[3])), vec3Cross(qv, t));
}

export function quatSlerp(a, b, tRaw) {
  const t = clamp(tRaw, 0, 1);
  const qa = quatNormalize(a);
  let qb = quatNormalize(b);
  let dot = qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3];
  if (dot < 0) {
    qb = [-qb[0], -qb[1], -qb[2], -qb[3]];
    dot = -dot;
  }
  if (dot > 0.9995) {
    return quatNormalize([
      qa[0] + (qb[0] - qa[0]) * t,
      qa[1] + (qb[1] - qa[1]) * t,
      qa[2] + (qb[2] - qa[2]) * t,
      qa[3] + (qb[3] - qa[3]) * t,
    ]);
  }
  const theta0 = Math.acos(clamp(dot, -1, 1));
  const sin0 = Math.sin(theta0);
  const s0 = Math.sin((1 - t) * theta0) / sin0;
  const s1 = Math.sin(t * theta0) / sin0;
  return quatNormalize([
    qa[0] * s0 + qb[0] * s1,
    qa[1] * s0 + qb[1] * s1,
    qa[2] * s0 + qb[2] * s1,
    qa[3] * s0 + qb[3] * s1,
  ]);
}

export function quatFromAxisAngle(axis, angleRad) {
  const n = vec3Normalize(axis, [1, 0, 0]);
  const half = 0.5 * angleRad;
  const s = Math.sin(half);
  const c = Math.cos(half);
  return quatNormalize([n[0] * s, n[1] * s, n[2] * s, c]);
}

export function quatFromUnitVectors(fromRaw, toRaw) {
  const from = vec3Normalize(fromRaw, [0, -1, 0]);
  const to = vec3Normalize(toRaw, [0, -1, 0]);
  const dot = clamp(vec3Dot(from, to), -1, 1);
  if (dot > 0.999999) return [0, 0, 0, 1];
  if (dot < -0.999999) {
    let ortho = vec3Cross([1, 0, 0], from);
    if (vec3Len(ortho) < 1e-4) ortho = vec3Cross([0, 0, 1], from);
    return quatFromAxisAngle(ortho, PI);
  }
  const c = vec3Cross(from, to);
  return quatNormalize([c[0], c[1], c[2], 1 + dot]);
}

export function quatScaleAngle(qRaw, scale) {
  const q = quatNormalize(qRaw);
  const vLen = Math.hypot(q[0], q[1], q[2]);
  if (vLen < 1e-7) return [0, 0, 0, 1];
  const halfAngle = Math.atan2(vLen, clamp(q[3], -1, 1));
  return quatFromAxisAngle([q[0] / vLen, q[1] / vLen, q[2] / vLen], 2 * halfAngle * scale);
}

/** Intrinsic XYZ Euler (q = q_x * q_y * q_z) to normalized local unit quaternion [x, y, z, w]. */
export function quatFromEulerXyz(rx, ry, rz) {
  const s1 = Math.sin(0.5 * rx);
  const c1 = Math.cos(0.5 * rx);
  const s2 = Math.sin(0.5 * ry);
  const c2 = Math.cos(0.5 * ry);
  const s3 = Math.sin(0.5 * rz);
  const c3 = Math.cos(0.5 * rz);
  return quatNormalize([
    s1 * c2 * c3 + c1 * s2 * s3,
    c1 * s2 * c3 - s1 * c2 * s3,
    c1 * c2 * s3 + s1 * s2 * c3,
    c1 * c2 * c3 - s1 * s2 * s3,
  ]);
}

/** Normalized quaternion [x, y, z, w] to intrinsic XYZ Euler [rx, ry, rz] (matches solver.rs). */
export function quatToEulerXyz(qRaw) {
  const [x, y, z, w] = quatNormalize(qRaw);
  const m00 = 1 - 2 * (y * y + z * z);
  const m01 = 2 * (x * y - z * w);
  const m02 = 2 * (x * z + y * w);
  const m11 = 1 - 2 * (x * x + z * z);
  const m12 = 2 * (y * z - x * w);
  const m21 = 2 * (y * z + x * w);
  const m22 = 1 - 2 * (x * x + y * y);

  const sinp = clamp(m02, -1, 1);
  const ry = Math.asin(sinp);
  if (Math.abs(sinp) < 0.999999) {
    const rx = Math.atan2(-m12, m22);
    const rz = Math.atan2(-m01, m00);
    return [rx, ry, rz];
  }
  const rx = Math.atan2(m21, m11);
  return [rx, ry, 0];
}

export function downwardSegmentPitchVec(rxRad) {
  return [0, -Math.cos(rxRad), -Math.sin(rxRad)];
}

function quatToMat3(qRaw) {
  const [x, y, z, w] = quatNormalize(qRaw);
  const xx = x * x;
  const yy = y * y;
  const zz = z * z;
  const xy = x * y;
  const xz = x * z;
  const yz = y * z;
  const wx = w * x;
  const wy = w * y;
  const wz = w * z;
  return [
    [1 - 2 * (yy + zz), 2 * (xy - wz), 2 * (xz + wy)],
    [2 * (xy + wz), 1 - 2 * (xx + zz), 2 * (yz - wx)],
    [2 * (xz - wy), 2 * (yz + wx), 1 - 2 * (xx + yy)],
  ];
}

function mat3Mul(a, b) {
  const out = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      out[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
    }
  }
  return out;
}

function mat3MulVec3(m, v) {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ];
}

function mat3TransposeMulVec3(m, v) {
  return [
    m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2],
    m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2],
    m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2],
  ];
}

function mat3ToQuat(m) {
  const tr = m[0][0] + m[1][1] + m[2][2];
  let q;
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2;
    q = [(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, 0.25 * s];
  } else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) {
    const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2;
    q = [0.25 * s, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s, (m[2][1] - m[1][2]) / s];
  } else if (m[1][1] > m[2][2]) {
    const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2;
    q = [(m[0][1] + m[1][0]) / s, 0.25 * s, (m[1][2] + m[2][1]) / s, (m[0][2] - m[2][0]) / s];
  } else {
    const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2;
    q = [(m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, 0.25 * s, (m[1][0] - m[0][1]) / s];
  }
  return quatNormalize(q);
}

function mat3ToEulerXyz(m) {
  const sinp = clamp(m[0][2], -1, 1);
  const ry = Math.asin(sinp);
  if (Math.abs(sinp) < 0.999999) {
    return [Math.atan2(-m[1][2], m[2][2]), ry, Math.atan2(-m[0][1], m[0][0])];
  }
  return [Math.atan2(m[2][1], m[1][1]), ry, 0];
}

function rotX(rx, v) {
  const s = Math.sin(rx);
  const c = Math.cos(rx);
  return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
}

function rotatePointAroundPivotX(pt, pivot, rx, dy) {
  const rel = vec3Sub(pt, pivot);
  const rot = rotX(rx, rel);
  return [pivot[0] + rot[0], pivot[1] + rot[1] + dy, pivot[2] + rot[2]];
}

const MAT3_IDENTITY = Object.freeze([
  Object.freeze([1, 0, 0]),
  Object.freeze([0, 1, 0]),
  Object.freeze([0, 0, 1]),
]);

// ============================================================================
// Program Parsing, Validation, & O(1) WeakMap Indexing
// ============================================================================

const PROGRAM_INDEX_CACHE = new WeakMap();

export function parseMotionProgramV2(source) {
  if (typeof source === 'string') {
    const parsed = JSON.parse(source);
    return prepareMotionProgramV2(parsed).program;
  }
  if (!source || typeof source !== 'object') {
    throw new TypeError('MotionProgramRuntime: expected motion_program.v2.json object or JSON string');
  }
  return prepareMotionProgramV2(source).program;
}

export function validateMotionProgramV2(program) {
  const issues = [];
  if (!program || typeof program !== 'object') {
    return { ok: false, issues: ['program must be a non-null object'] };
  }
  if (program.schemaVersion !== MOTION_V2_SCHEMA_VERSION) {
    issues.push(`unsupported schemaVersion: expected ${MOTION_V2_SCHEMA_VERSION}, got ${String(program.schemaVersion)}`);
  }
  if (program.coordinateSystem?.handedness !== 'right_handed') {
    issues.push('coordinateSystem.handedness must be right_handed');
  }
  if (program.coordinateSystem?.upAxis !== '+Y' || program.coordinateSystem?.forwardAxis !== '+Z') {
    issues.push('coordinateSystem must use +Y up and +Z forward');
  }
  const stages = program.layerMasks?.poseCommitOrder;
  if (!Array.isArray(stages) || stages.length !== POSE_COMMIT_STAGES.length) {
    issues.push(`poseCommitOrder must contain ${POSE_COMMIT_STAGES.length} canonical stages`);
  } else {
    for (let i = 0; i < POSE_COMMIT_STAGES.length; i += 1) {
      if (stages[i]?.stageId !== POSE_COMMIT_STAGES[i] || stages[i]?.order !== i + 1) {
        issues.push(`poseCommitOrder[${i}] mismatch: expected ${POSE_COMMIT_STAGES[i]}`);
      }
    }
  }
  if (!Array.isArray(program.rigTopologies?.topologies) || program.rigTopologies.topologies.length < 11) {
    issues.push('rigTopologies.topologies must define all 11 canonical topologies');
  }
  if (!Array.isArray(program.activityMapping?.activities) || program.activityMapping.activities.length === 0) {
    issues.push('activityMapping.activities must be non-empty');
  }
  if (program.activityMapping?.forbidDisplayNameRouting !== true) {
    issues.push('activityMapping.forbidDisplayNameRouting must be true');
  }
  return { ok: issues.length === 0, issues };
}

export function prepareMotionProgramV2(program) {
  if (!program || typeof program !== 'object') {
    throw new TypeError('MotionProgramRuntime: invalid motion program');
  }
  const cached = PROGRAM_INDEX_CACHE.get(program);
  if (cached) return cached;

  const check = validateMotionProgramV2(program);
  if (!check.ok) {
    throw new Error(`Invalid MotionProgramV2: ${check.issues.join('; ')}`);
  }

  const topologyById = new Map();
  for (const topo of program.rigTopologies.topologies) {
    topologyById.set(topo.id, topo);
  }

  const layerById = new Map();
  for (const layer of program.layerMasks.layers ?? []) {
    layerById.set(layer.id, layer);
  }

  const activityById = new Map();
  for (const act of program.activityMapping.activities) {
    activityById.set(act.activityId, act);
  }

  const legacyRouteByName = new Map();
  for (const route of program.activityMapping.legacyActivityRoutes ?? []) {
    legacyRouteByName.set(route.legacyName, route);
  }

  const templateById = new Map();
  for (const tpl of program.templates ?? []) {
    templateById.set(tpl.id, tpl);
  }

  const canonicalJointByName = new Map();
  const aliasToCanonical = new Map();
  for (const j of program.jointAliases?.canonicalJoints ?? []) {
    canonicalJointByName.set(j.canonicalName, j);
    aliasToCanonical.set(j.canonicalName, j.canonicalName);
    for (const alias of j.aliases ?? []) {
      if (!aliasToCanonical.has(alias)) aliasToCanonical.set(alias, j.canonicalName);
    }
  }

  const speciesById = new Map();
  const speciesByAssetId = new Map();
  for (const sp of program.optionalProfiles?.speciesProfiles?.species ?? []) {
    const idLower = String(sp.speciesId).toLowerCase();
    speciesById.set(idLower, sp);
    speciesByAssetId.set(idLower, sp);
    for (const aid of sp.assetIds ?? []) {
      speciesByAssetId.set(String(aid).toLowerCase(), sp);
    }
  }

  const postureById = new Map();
  for (const pr of program.optionalProfiles?.postureProfiles?.profiles ?? []) {
    postureById.set(pr.id, pr);
  }

  const gaitById = new Map();
  const gaitByAlias = new Map();
  for (const gp of program.optionalProfiles?.gaitProfiles?.speciesProfiles ?? []) {
    const idLower = String(gp.id).toLowerCase();
    gaitById.set(idLower, gp);
    gaitByAlias.set(idLower, gp);
    for (const alias of gp.aliases ?? []) {
      gaitByAlias.set(String(alias).toLowerCase(), gp);
    }
  }

  const combatSetById = new Map();
  const combatSetByActivityId = new Map();
  const combatSetBySkillAlias = new Map();
  const combatSetByLegacyAlias = new Map();
  const combatSetsList = program.optionalProfiles?.combatSets?.combatSets ?? [];
  for (const cs of combatSetsList) {
    const sid = String(cs.setId).toLowerCase();
    combatSetById.set(sid, cs);
    if (cs.activityId && !combatSetByActivityId.has(cs.activityId)) {
      combatSetByActivityId.set(cs.activityId, cs);
    }
    for (const sa of cs.skillAliases ?? []) {
      const k = String(sa).toLowerCase();
      if (!combatSetBySkillAlias.has(k)) combatSetBySkillAlias.set(k, cs);
    }
    for (const la of cs.legacyAliases ?? []) {
      const k = String(la).toLowerCase();
      if (!combatSetByLegacyAlias.has(k)) combatSetByLegacyAlias.set(k, cs);
    }
  }

  const bodyScaleById = new Map();
  for (const bs of program.optionalProfiles?.combatSets?.bodyScaleProfiles ?? []) {
    bodyScaleById.set(String(bs.id).toLowerCase(), bs);
  }

  const speciesActionClipsList = Array.isArray(program.speciesActionClips)
    ? program.speciesActionClips
    : Array.isArray(program.activityMapping?.speciesActionClips)
      ? program.activityMapping.speciesActionClips
      : [];
  const speciesActionClipById = new Map();
  for (const clip of speciesActionClipsList) {
    if (clip?.clipId) {
      speciesActionClipById.set(String(clip.clipId).toLowerCase(), clip);
    }
  }

  const index = Object.freeze({
    program,
    topologyById,
    layerById,
    activityById,
    legacyRouteByName,
    speciesActionClipsList: Object.freeze([...speciesActionClipsList]),
    speciesActionClipById,
    templateById,
    canonicalJointByName,
    aliasToCanonical,
    speciesById,
    speciesByAssetId,
    postureById,
    gaitById,
    gaitByAlias,
    combatSetsList,
    combatSetById,
    combatSetByActivityId,
    combatSetBySkillAlias,
    combatSetByLegacyAlias,
    bodyScaleById,
  });
  PROGRAM_INDEX_CACHE.set(program, index);
  return index;
}

export function listSpeciesActionClipsV2(program) {
  const idx = prepareMotionProgramV2(program);
  return idx.speciesActionClipsList;
}

export function lookupSpeciesActionClipV2(program, clipId) {
  if (typeof clipId !== 'string' || !clipId.trim()) return null;
  const idx = prepareMotionProgramV2(program);
  return idx.speciesActionClipById.get(clipId.trim().toLowerCase()) ?? null;
}

export function resolveSpeciesActionClipV2(program, clipId, options = {}) {
  const idx = prepareMotionProgramV2(program);
  const key = String(clipId ?? '').trim().toLowerCase();
  const rule = idx.speciesActionClipById.get(key) ?? null;
  const topology = inferTopologyFromInput(idx, options) ?? 'humanoid';
  if (!rule) {
    return Object.freeze({
      ok: false,
      clipId: key,
      group: null,
      resolvedClip: 'idle',
      compatible: false,
      usedFallback: true,
      fallback: 'idle',
      topology,
      rule: null,
    });
  }
  const compatible = Array.isArray(rule.allowedTopologies) && rule.allowedTopologies.includes(topology);
  const useFallback = options.strictTopology === true && !compatible;
  return Object.freeze({
    ok: true,
    clipId: rule.clipId,
    group: rule.group,
    resolvedClip: useFallback ? rule.fallback : rule.clipId,
    compatible,
    usedFallback: useFallback,
    fallback: rule.fallback,
    topology,
    rule,
  });
}

/**
 * Unified bendSign polarity from rig_topologies.json:
 * - Quadruped foreleg carpus (FL, FR): +1 (poleLocal = [0, 0, +1], rx >= 0)
 * - Quadruped hindleg hock (BL, BR): -1 (poleLocal = [0, 0, -1], rx <= 0)
 * - Avian / digitigrade intertarsal (L, R): -1 (poleLocal = [0, 0, -1], rx <= 0)
 * - Humanoid knee (L, R): +1 (poleLocal = [0, 0, +1], rx >= 0)
 * - Humanoid elbow (arm_L, arm_R): -1 (poleLocal = [0, 0, -1], rx <= 0)
 */
export function canonicalBendSignV2(programOrNull, topologyOrPreset, contactId) {
  const topo = String(topologyOrPreset ?? '').toLowerCase();
  const id = String(contactId ?? '');
  if (programOrNull && typeof programOrNull === 'object') {
    const idx = prepareMotionProgramV2(programOrNull);
    const topoSpec = idx.topologyById.get(topo);
    if (topoSpec && Array.isArray(topoSpec.limbs)) {
      const match = topoSpec.limbs.find(limb => limb.id === id || limb.id === `leg_${id}`) ??
        topoSpec.limbs.find(limb => limb.bones?.some(bone => bone.includes(`_${id}_`) || bone.endsWith(`.${id}`)));
      if (match && (match.bendSign === -1 || match.bendSign === 0 || match.bendSign === 1)) {
        return match.bendSign;
      }
    }
  }
  if (id.startsWith('arm') || id.includes('forearm') || id.includes('elbow')) return -1;
  if (topo === 'arachnid') return 1;
  if (topo === 'avian' || topo === 'avian_winged' || topo === 'digitigrade_biped' ||
    (topo === 'winged_drake' && /^(leg_)?[LR]$/.test(id))) return -1;
  if (topo === 'humanoid' || topo === 'biped') return 1;
  if (id === 'FL' || id === 'FR' || id === 'leg_FL' || id === 'leg_FR' || id.startsWith('F')) return 1;
  if (id === 'BL' || id === 'BR' || id === 'leg_BL' || id === 'leg_BR' || id.startsWith('B')) return -1;
  return 1;
}

// ============================================================================
// Default ROM Limits (Exact Port of solver.rs::default_rom_limit_for_key)
// ============================================================================

function defaultRomLimitForKey(romKey, side = 'center', topology = 'humanoid') {
  const isLeft = side === 'left';
  const isRight = side === 'right';
  switch (romKey) {
    case 'root':
      return { rx: [0, 0], ry: [0, 0], rz: [0, 0], bendConeRad: 0, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    case 'pelvis':
      return { rx: [-1.45, 0.7854], ry: [-0.733, 0.733], rz: [-0.4538, 0.4538], bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    case 'spine':
      return { rx: [-0.5585, 0.733], ry: [-0.6632, 0.6632], rz: [-0.4538, 0.4538], bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    case 'torso':
      return { rx: [-0.6283, 0.8029], ry: [-0.733, 0.733], rz: [-0.4887, 0.4887], bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    case 'neck':
      return { rx: [-0.6981, 0.733], ry: [-0.9076, 0.9076], rz: [-0.4887, 0.4887], bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    case 'head':
      return { rx: [-0.733, 0.733], ry: [-1.0472, 1.0472], rz: [-0.5236, 0.5236], bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    case 'jaw':
      return { rx: [0, 0.7156], ry: [0, 0], rz: [0, 0], bendConeRad: null, unidirectionalLock: 'positive_only', bendSign: 1, flexionAxis: [1, 0, 0] };
    case 'leg_upper': {
      const rx = topology === 'humanoid'
        ? [-1.6, 0.75]
        : (topology === 'avian' || topology === 'winged_drake')
          ? [-1.35, 1.85]
          : [-1.52, 1.05];
      const rz = isLeft ? [-0.733, 0.1745] : isRight ? [-0.1745, 0.733] : [-0.733, 0.733];
      return { rx, ry: [-0.45, 0.45], rz, bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    }
    case 'leg_lower_plantigrade':
      return { rx: [0, 2.3038], ry: [-0.1047, 0.1047], rz: [-0.0698, 0.0698], bendConeRad: null, unidirectionalLock: 'positive_only', bendSign: 1, flexionAxis: [1, 0, 0] };
    case 'leg_lower_digitigrade':
      return { rx: [-2.68, 0], ry: [-0.1047, 0.1047], rz: [-0.0698, 0.0698], bendConeRad: null, unidirectionalLock: 'negative_only', bendSign: -1, flexionAxis: [1, 0, 0] };
    case 'foot_ankle':
      return { rx: [-0.85, 1.35], ry: [-0.2094, 0.2094], rz: [-0.2618, 0.2618], bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    case 'arm_upper': {
      const rz = isLeft ? [-1.6581, 0.1396] : isRight ? [-0.1396, 1.6581] : [-1.6581, 1.6581];
      return { rx: [-2.85, 1.15], ry: [-1.65, 1.65], rz, bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    }
    case 'arm_lower':
      return { rx: [-2.3562, 0], ry: [-0.95, 0.95], rz: [-0.65, 0.65], bendConeRad: null, unidirectionalLock: 'negative_only', bendSign: -1, flexionAxis: [1, 0, 0] };
    case 'wing_shoulder': {
      const rz = isLeft ? [-1.6581, 0.2618] : isRight ? [-0.2618, 1.6581] : [-1.4835, 1.4835];
      return { rx: [-0.5585, 0.5585], ry: [-0.8029, 0.8029], rz, bendConeRad: 0.8727, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [0, 0, 1] };
    }
    case 'wing_elbow':
      return { rx: [-0.3142, 0.3142], ry: [-0.2618, 0.2618], rz: [-1.6581, 0.2094], bendConeRad: null, unidirectionalLock: 'none', bendSign: -1, flexionAxis: [0, 0, 1] };
    case 'wing_wrist_outer':
      return { rx: [-0.4363, 0.6109], ry: [-0.3491, 0.3491], rz: [-1.309, 1.309], bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [0, 0, 1] };
    case 'tail':
      return { rx: [-0.3142, 0.3142], ry: [-0.95, 0.95], rz: [-0.2269, 0.2269], bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    case 'ear':
      return { rx: [-0.5585, 0.5585], ry: [-0.5585, 0.5585], rz: [-0.5585, 0.5585], bendConeRad: 0.6109, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
    default:
      return { rx: [-1.65, 1.65], ry: [-1.2, 1.2], rz: [-1.25, 1.25], bendConeRad: null, unidirectionalLock: 'none', bendSign: 0, flexionAxis: [1, 0, 0] };
  }
}

function inferBoneRomKey(name, topology) {
  if (name === 'root') return 'root';
  if (name === 'pelvis') return 'pelvis';
  if (name === 'spine' || name.startsWith('spine_')) return 'spine';
  if (name === 'torso' || name === 'chest' || name === 'body') return 'torso';
  if (name === 'neck' || name.startsWith('neck_')) return 'neck';
  if (name === 'head') return 'head';
  if (name === 'jaw') return 'jaw';
  if (name.startsWith('tail')) return 'tail';
  if (name.startsWith('ear')) return 'ear';
  if (name.startsWith('wing_') && name.includes('shoulder')) return 'wing_shoulder';
  if (name.startsWith('wing_') && (name.includes('elbow') || name.includes('inner'))) return 'wing_elbow';
  if (name.startsWith('wing_')) return 'wing_wrist_outer';
  if (name.startsWith('upperArm') || (name.startsWith('arm_') && name.endsWith('_upper'))) return 'arm_upper';
  if (name.startsWith('forearm') || (name.startsWith('arm_') && name.endsWith('_lower'))) return 'arm_lower';
  if (name.startsWith('thigh') || (name.startsWith('leg_') && name.endsWith('_upper'))) return 'leg_upper';
  if (name.startsWith('shin') || (name.startsWith('leg_') && name.endsWith('_lower'))) {
    if (topology !== 'arachnid' && (name.includes('_BL_') || name.includes('_BR_') || topology === 'avian' || (topology === 'winged_drake' && !name.includes('_FL_') && !name.includes('_FR_')))) {
      return 'leg_lower_digitigrade';
    }
    return 'leg_lower_plantigrade';
  }
  if (name.startsWith('foot') || name.startsWith('hoof') || name.startsWith('paw')) return 'foot_ankle';
  return 'generic';
}

function inferSideFromName(name) {
  if (name.endsWith('.L') || name.includes('_L') || name.includes('_FL') || name.includes('_BL')) return 'left';
  if (name.endsWith('.R') || name.includes('_R') || name.includes('_FR') || name.includes('_BR')) return 'right';
  return 'center';
}

// ============================================================================
// Immutable RigBindPose Compiler & Forward Kinematics
// ============================================================================

export function compileRigBindPose(rigInput, programOrNull = null) {
  if (!rigInput || typeof rigInput !== 'object') {
    throw new TypeError('compileRigBindPose: rigInput must be an object');
  }
  if (rigInput.__compiledBindPoseV2 === true) return rigInput;

  const idx = programOrNull ? prepareMotionProgramV2(programOrNull) : null;
  const topology = inferTopologyFromInput(idx, rigInput) ?? 'humanoid';
  const rigId = String(rigInput.rigId ?? rigInput.assetId ?? rigInput.id ?? 'rig_v2');

  let rawBones = [];
  if (Array.isArray(rigInput.bones)) {
    rawBones = rigInput.bones;
  } else if (rigInput.joints && typeof rigInput.joints === 'object') {
    const entries = Array.isArray(rigInput.joints)
      ? rigInput.joints.map((j) => [j.name, j])
      : Object.entries(rigInput.joints);
    for (const [name, j] of entries) {
      if (!j || typeof j !== 'object') continue;
      const piv = j.pivotLocal;
      const offset = Array.isArray(piv)
        ? [piv[0] ?? 0, piv[1] ?? 0, piv[2] ?? 0]
        : piv && typeof piv === 'object'
          ? [piv.x ?? 0, piv.y ?? 0, piv.z ?? 0]
          : [0, 0, 0];
      rawBones.push({
        name: j.name ?? name,
        parent: j.parentId ?? j.parent ?? null,
        bindLocalOffsetM: offset,
        bindLocalRotation: j.bindLocalRotation ?? QUAT_IDENTITY,
        side: j.side === -1 ? 'left' : j.side === 1 ? 'right' : inferSideFromName(j.name ?? name),
        romLimit: j.romLimit ?? null,
        legacyLimits: j.limits ?? null,
        isMain: Boolean(j.main),
        supportBuffers: j.buffers,
      });
    }
  }

  // Ensure root bone exists if referenced or missing.
  const byRawName = new Map();
  for (const b of rawBones) {
    if (b && typeof b.name === 'string' && !byRawName.has(b.name)) {
      byRawName.set(b.name, b);
    }
  }
  if (!byRawName.has('root')) {
    byRawName.set('root', {
      name: 'root',
      parent: null,
      bindLocalOffsetM: [0, 0, 0],
      bindLocalRotation: QUAT_IDENTITY,
      side: 'center',
      isMain: false,
    });
  }

  // Topological sort (parent before child).
  const ordered = [];
  const state = new Map();
  const visit = (name) => {
    const st = state.get(name) ?? 0;
    if (st === 2) return;
    if (st === 1) throw new Error(`compileRigBindPose: cycle detected at bone ${name}`);
    state.set(name, 1);
    const b = byRawName.get(name);
    if (b && b.parent && byRawName.has(b.parent)) visit(b.parent);
    state.set(name, 2);
    if (b) ordered.push(b);
  };
  for (const name of byRawName.keys()) visit(name);

  const boneIndex = Object.create(null);
  const bones = [];
  const fitContacts = Array.isArray(rigInput.motionFit?.contacts) ? rigInput.motionFit.contacts : [];
  const fitBendSign = c => c.bendSign ?? canonicalBendSignV2(programOrNull, topology, c.id);
  const fitRoles = new Map();
  for (const c of fitContacts) {
    if (!Array.isArray(c?.chain) || c.chain.length < 2) continue;
    fitRoles.set(c.chain[0], 'leg_upper');
    fitRoles.set(c.chain[1], fitBendSign(c) < 0 ? 'leg_lower_digitigrade' : 'leg_lower_plantigrade');
    if (c.chain.length >= 3) fitRoles.set(c.chain.at(-1), 'foot_ankle');
  }
  let rootMotionBone = 'pelvis';
  for (let i = 0; i < ordered.length; i += 1) {
    const raw = ordered[i];
    const side = raw.side ?? inferSideFromName(raw.name);
    const romKey = raw.romKey ?? fitRoles.get(raw.name) ?? inferBoneRomKey(raw.name, topology);
    const defaultRom = defaultRomLimitForKey(romKey, side, topology);
    const romLimit = raw.romLimit ? { ...defaultRom, ...raw.romLimit } : defaultRom;
    const offset = isFiniteVec3(raw.bindLocalOffsetM) ? [...raw.bindLocalOffsetM] : [0, 0, 0];
    const bindQ = Array.isArray(raw.bindLocalRotation) && raw.bindLocalRotation.length === 4
      ? quatNormalize(raw.bindLocalRotation)
      : [0, 0, 0, 1];
    boneIndex[raw.name] = i;
    if (raw.isMain || (raw.name === 'pelvis' && rootMotionBone === 'pelvis')) {
      rootMotionBone = raw.name;
    }
    bones.push(
      Object.freeze({
        name: raw.name,
        parent: raw.parent && byRawName.has(raw.parent) ? raw.parent : null,
        parentIndex: raw.parent && hasOwn(boneIndex, raw.parent) ? boneIndex[raw.parent] : -1,
        bindLocalOffsetM: Object.freeze(offset),
        bindLocalRotation: Object.freeze(bindQ),
        side,
        romKey,
        romLimit: Object.freeze({
          rx: Object.freeze([...romLimit.rx]),
          ry: Object.freeze([...romLimit.ry]),
          rz: Object.freeze([...romLimit.rz]),
          bendConeRad: romLimit.bendConeRad ?? null,
          unidirectionalLock: romLimit.unidirectionalLock ?? 'none',
          bendSign: romLimit.bendSign ?? 0,
          flexionAxis: Object.freeze([...(romLimit.flexionAxis ?? [1, 0, 0])]),
        }),
      }),
    );
  }
  if (!hasOwn(boneIndex, rootMotionBone)) {
    rootMotionBone = hasOwn(boneIndex, 'torso') ? 'torso' : (bones[1]?.name ?? bones[0]?.name ?? 'root');
  }

  const supportMeshByBone = new Map();
  const movingBones = new Set();
  for (const raw of ordered) {
    if (raw.name === rootMotionBone || movingBones.has(raw.parent)) movingBones.add(raw.name);
    if (!movingBones.has(raw.name) || FACIAL_BONE_SET.has(raw.name)) continue;
    const mesh = compileSupportMesh(raw.name, raw.supportBuffers);
    if (mesh) supportMeshByBone.set(raw.name, mesh);
  }

  // Extract limb chains from explicit rigInput.limbChains, motionFit.contacts, or topology spec.
  const limbChains = [];
  if (Array.isArray(rigInput.limbChains)) {
    for (const lc of rigInput.limbChains) {
      if (!lc || !Array.isArray(lc.bones) || lc.bones.length < 2) continue;
      limbChains.push(
        Object.freeze({
          id: lc.id,
          role: lc.role ?? 'humanoid_leg',
          side: lc.side ?? inferSideFromName(lc.id),
          bones: Object.freeze([...lc.bones]),
          bendSign: lc.bendSign ?? canonicalBendSignV2(programOrNull, topology, lc.id),
          poleLocal: Object.freeze([...(lc.poleLocal ?? [0, 0, lc.bendSign === -1 ? -1 : 1])]),
          flexionAxis: Object.freeze([...(lc.flexionAxis ?? [1, 0, 0])]),
          flexionRangeRad: Object.freeze([...(lc.flexionRangeRad ?? (lc.bendSign === -1 ? [-2.0595, 0] : [0, 2.3038]))]),
          soleLocalOffsetM: Object.freeze([...(lc.soleLocalOffsetM ?? [0, 0, 0])]),
        }),
      );
    }
  } else if (Array.isArray(rigInput.motionFit?.contacts)) {
    for (const c of fitContacts) {
      if (!c || !Array.isArray(c.chain) || c.chain.length < 2) continue;
      const bSign = fitBendSign(c);
      const sole = isFiniteVec3(c.at) ? [...c.at] : [0, 0, 0];
      const endMesh = supportMeshByBone.get(c.chain.at(-1));
      if (endMesh && c.chain.length === 3 && c.up?.[1] >= 0.99) {
        // Keep the authored placement on the sole and use the emitted surface for its height.
        sole[1] = endMesh.min[1];
      }
      limbChains.push(
        Object.freeze({
          id: c.id,
          role: topology === 'avian' ? 'avian_leg' : c.id.startsWith('F') ? 'foreleg' : c.id.startsWith('B') ? 'hindleg' : 'humanoid_leg',
          side: c.id.endsWith('L') ? 'left' : c.id.endsWith('R') ? 'right' : 'center',
          bones: Object.freeze([...c.chain]),
          bendSign: bSign,
          poleLocal: Object.freeze([0, 0, bSign < 0 ? -1 : 1]),
          flexionAxis: Object.freeze([1, 0, 0]),
          flexionRangeRad: Object.freeze(bSign < 0 ? [-2.0595, 0] : [0, 2.3038]),
          soleLocalOffsetM: Object.freeze(sole),
        }),
      );
    }
  } else if (idx) {
    const topoSpec = idx.topologyById.get(topology);
    for (const lc of topoSpec?.limbs ?? []) {
      const presentBones = lc.bones.filter((b) => hasOwn(boneIndex, b));
      if (presentBones.length >= 2) {
        limbChains.push(
          Object.freeze({
            id: lc.id,
            role: lc.role,
            side: lc.side,
            bones: Object.freeze(presentBones),
            bendSign: lc.bendSign,
            poleLocal: Object.freeze([...lc.poleLocal]),
            flexionAxis: Object.freeze([...lc.flexionAxis]),
            flexionRangeRad: Object.freeze([...lc.flexionRangeRad]),
            soleLocalOffsetM: Object.freeze([0, 0, 0]),
          }),
        );
      }
    }
  }

  // Extract sockets (read-only descriptors for Stage 10).
  const sockets = [];
  if (Array.isArray(rigInput.sockets)) {
    for (const s of rigInput.sockets) {
      if (typeof s === 'string') {
        sockets.push(Object.freeze({ socketId: s, parentBone: hasOwn(boneIndex, s) ? s : rootMotionBone, localOffsetM: Object.freeze([0, 0, 0]), localRotation: QUAT_IDENTITY }));
      } else if (s && typeof s === 'object' && typeof s.socketId === 'string') {
        const off = isFiniteVec3(s.localOffsetM)
          ? [...s.localOffsetM]
          : s.position && typeof s.position === 'object'
            ? [s.position.x ?? 0, s.position.y ?? 0, s.position.z ?? 0]
            : [0, 0, 0];
        sockets.push(
          Object.freeze({
            socketId: s.socketId,
            parentBone: s.parentBone ?? s.parentBoneId ?? rootMotionBone,
            localOffsetM: Object.freeze(off),
            localRotation: Object.freeze(Array.isArray(s.localRotation) && s.localRotation.length === 4 ? quatNormalize(s.localRotation) : [0, 0, 0, 1]),
          }),
        );
      }
    }
  }

  const anchors = new Set();
  for (const a of rigInput.anchors ?? rigInput.motionFit?.anchors ?? []) {
    if (typeof a === 'string') anchors.add(a);
    else if (a && typeof a === 'object' && typeof a.id === 'string') anchors.add(a.id);
  }

  const limbChannelTargets = Object.create(null);
  for (const chain of limbChains) {
    const id = String(chain.id).replace(/^leg_/, '');
    if (!/^(FL|FR|BL|BR|L|R)$/.test(id)) continue;
    if (hasOwn(boneIndex, chain.bones[0])) limbChannelTargets[`leg_${id}_upper`] = chain.bones[0];
    if (hasOwn(boneIndex, chain.bones[1])) limbChannelTargets[`leg_${id}_lower`] = chain.bones[1];
    if (chain.bones.length >= 3 && hasOwn(boneIndex, chain.bones.at(-1))) {
      limbChannelTargets[`foot_${id}`] = chain.bones.at(-1);
    }
  }

  const supportMeshes = [...supportMeshByBone.values()];
  const bodySupportMeshes = supportMeshes.filter(mesh => mesh.boneName === rootMotionBone ||
    /^(torso|chest|pelvis|abdomen|body)(?:[._]|$)/i.test(mesh.boneName));

  const bindPose = {
    __compiledBindPoseV2: true,
    rigId,
    topology,
    rootMotionBone,
    bones: Object.freeze(bones),
    boneNames: Object.freeze(bones.map((b) => b.name)),
    boneIndex: Object.freeze(boneIndex),
    limbChains: Object.freeze(limbChains),
    limbChannelTargets: Object.freeze(limbChannelTargets),
    supportMeshes: Object.freeze(supportMeshes),
    bodySupportMeshes: Object.freeze(bodySupportMeshes),
    sockets: Object.freeze(sockets),
    boundAnchors: Object.freeze([...anchors]),
    bellyClearanceM: typeof rigInput.bellyClearanceM === 'number' ? rigInput.bellyClearanceM : 0.05,
    rigMetrics: rigInput.rigMetrics && typeof rigInput.rigMetrics === 'object' ? Object.freeze({ ...rigInput.rigMetrics }) : null,
  };
  if (supportMeshes.length > 0 && !bindPose.rigMetrics) {
    const fk = computeForwardKinematics(bindPose);
    const floor = findLowestSupportPoint(supportMeshes, fk);
    const belly = findLowestSupportPoint(bodySupportMeshes, fk);
    const hips = limbChains.map(c => fk.worldPos[c.bones[0]]?.[1]).filter(Number.isFinite);
    const hipHeightM = hips.length > 0 ? hips.reduce((sum, y) => sum + y, 0) / hips.length : fk.worldPos[rootMotionBone]?.[1];
    const width = Math.max(0, ...bodySupportMeshes.map(mesh => (mesh.max[0] - mesh.min[0]) * 0.5));
    const bounds = rigInput.bounds;
    bindPose.rigMetrics = Object.freeze({
      ...(Number.isFinite(hipHeightM) && hipHeightM > 0 ? { hipHeightM } : {}),
      ...(belly && floor ? { bellyKeelRestYM: Math.max(0, belly.y - floor.y) } : {}),
      ...(width > 0 ? { bellyHalfWidthM: width } : {}),
      ...(Number.isFinite(bounds?.max?.y - bounds?.min?.y) ? { bodyHeightM: bounds.max.y - bounds.min.y } : {}),
      ...(Number.isFinite(bounds?.max?.z - bounds?.min?.z) ? { bodyLengthM: bounds.max.z - bounds.min.z } : {}),
    });
  }
  return Object.freeze(bindPose);
}

export function computeForwardKinematics(
  bindPose,
  rootDeltaM = [0, 0, 0],
  localRotationsByName = {},
  actorWorldPos = [0, 0, 0],
  actorWorldRot = QUAT_IDENTITY,
) {
  const worldPos = Object.create(null);
  const worldRot = Object.create(null);
  const aRot = quatNormalize(actorWorldRot);
  for (let i = 0; i < bindPose.bones.length; i += 1) {
    const bone = bindPose.bones[i];
    const pPos = bone.parent && worldPos[bone.parent] ? worldPos[bone.parent] : actorWorldPos;
    const pRot = bone.parent && worldRot[bone.parent] ? worldRot[bone.parent] : aRot;

    let localOff = bone.bindLocalOffsetM;
    if (bone.name === bindPose.rootMotionBone) {
      localOff = [localOff[0] + rootDeltaM[0], localOff[1] + rootDeltaM[1], localOff[2] + rootDeltaM[2]];
    }
    const wPos = vec3Add(pPos, quatRotateVec3(pRot, localOff));
    const animQ = hasOwn(localRotationsByName, bone.name) ? localRotationsByName[bone.name] : QUAT_IDENTITY;
    const localQ = quatMul(bone.bindLocalRotation, animQ);
    const wRot = quatMul(pRot, localQ);
    worldPos[bone.name] = wPos;
    worldRot[bone.name] = wRot;
  }
  return { worldPos, worldRot };
}

// ============================================================================
// Topology & Species Resolution (Never Routes By Display Name!)
// ============================================================================

const speciesKindToTopology = new Map([
  ['equine', 'equine'], ['proboscidean', 'swine_bear'], ['arthropod', 'arachnid'], ['crustacean', 'arachnid'],
  ['amphibian', 'aquatic'], ['aquatic', 'aquatic'], ['drake', 'winged_drake'],
  ['small_mammal', 'canid_felid'], ['rodent_lagomorph', 'canid_felid'],
  ['swine_bear', 'swine_bear'], ['ruminant', 'ruminant'], ['canid_felid', 'canid_felid'], ['avian', 'avian'],
]);

const BIPED_FOLK_TOKEN_RE = /^(boarfolk|dragonkin|dragonborn|lizardfolk)$/;

export function inferMotionTopology(programOrNull, input) {
  return inferTopologyFromInput(programOrNull ? prepareMotionProgramV2(programOrNull) : null, input);
}

function inferTopologyFromInput(idx, input) {
  if (!input || typeof input !== 'object') return null;
  const direct = input.topology ?? input.resolvedTopology;
  if (typeof direct === 'string' && direct.trim()) {
    const key = direct.trim().toLowerCase();
    if (!idx || idx.topologyById.has(key)) return key;
  }
  const ids = [input.speciesId, input.profileId, input.assetId, input.rigId, ...(input.ids ?? [])]
    .filter(id => typeof id === 'string' && id.trim())
    .map(id => resolveCanonicalAssetId(id.trim().toLowerCase()));
  if (idx) {
    for (const key of ids) {
      const profile = idx.speciesById.get(key) ?? idx.speciesByAssetId.get(key);
      if (profile) return profile.topology;
      const override = idx.program.rigTopologies?.speciesTopologyOverrides?.[key];
      if (override) return override;
    }
  }

  const preset = String(input.preset ?? input.anatomicalPreset ?? input.motionFit?.preset ?? '').toLowerCase();
  const speciesKind = String(input.speciesKind ?? '').toLowerCase();
  const arch = String(input.archetype ?? '').toLowerCase();
  const words = ids.flatMap(id => id.split(/[^a-z0-9]+/));

  // Explicit biped/humanoid presets, racial face portrait sheets, and bipedal folk lineages take precedence over coarse legacy clades.
  if (
    preset === 'humanoid' ||
    speciesKind === 'humanoid' ||
    ids.some(id => id.startsWith('c7_face_')) ||
    words.some(w => BIPED_FOLK_TOKEN_RE.test(w))
  ) {
    return 'humanoid';
  }
  if (speciesKindToTopology.has(speciesKind)) {
    return speciesKindToTopology.get(speciesKind);
  }

  // Accurate anatomical species classification resolves before coarse legacyCladeToTopology
  // (e.g., boars/swine in horse_cattle_swine must resolve to swine_bear, not ruminant).
  const kind = classifyMotionSpecies(ids, input.speciesTaxonomy);
  const speciesTopology = speciesKindToTopology.get(kind);
  if (speciesTopology) return speciesTopology;

  if (arch === 'aquatic' || arch === 'serpentine_aquatic' || preset === 'aquatic' || preset === 'amphibian') return 'aquatic';
  if (arch === 'crustacean_arachnid' || arch === 'arachnid' || preset === 'arachnid') return 'arachnid';
  if (arch === 'winged_drake' || arch === 'dragon') return 'winged_drake';
  if (preset === 'avian' || preset === 'digitigrade_biped') return 'avian';
  if (preset === 'equine') return 'equine';
  if (preset === 'swine_bear' || preset === 'heavy' || preset === 'plantigrade') return 'swine_bear';
  if (preset === 'canid' || preset === 'canid_felid') return 'canid_felid';
  if (preset === 'gel' || preset === 'slime_amorphous') return 'slime_amorphous';

  const clade = String(input.speciesTaxonomy?.clade ?? input.clade ?? input.rustClade ?? '').toLowerCase();
  if (idx && clade) {
    const topology = idx.program.rigTopologies?.rustCladeToTopology?.[clade] ??
      idx.program.rigTopologies?.legacyCladeToTopology?.[clade];
    if (topology) return topology;
  }

  if (preset === 'ruminant' || preset === 'ungulate') return 'ruminant';
  if (arch === 'avian' || arch === 'avian_winged') return 'avian';
  if (arch === 'biped' || arch === 'humanoid') return 'humanoid';
  if (arch === 'serpentine') return 'serpentine';
  if (arch === 'floating_ethereal' || arch === 'slime_elemental' || arch === 'slime_amorphous') return 'slime_amorphous';
  const names = new Set(Array.from(input.boneNames ?? [], name => name.toLowerCase()));
  if (names.has('wing_l_shoulder') && names.has('leg_l_upper')) return 'avian';
  if (arch === 'quadruped' || (names.has('leg_fl_upper') && names.has('leg_bl_upper'))) return 'ruminant';
  return null;
}

function resolveSpeciesProfile(idx, request, topology) {
  const candidates = [request.speciesId, request.profileId, request.assetId, request.rigId]
    .filter((v) => typeof v === 'string' && v.trim().length > 0)
    .map((v) => resolveCanonicalAssetId(v.trim().toLowerCase()));
  for (const key of candidates) {
    const sp = idx.speciesById.get(key) ?? idx.speciesByAssetId.get(key);
    if (sp?.topology === topology) return sp;
  }
  const words = candidates.flatMap(key => key.split(/[^a-z0-9]+/));
  for (const word of words) {
    const sp = idx.speciesById.get(word);
    if (sp?.topology === topology) return sp;
  }
  if (topology === 'canid_felid') {
    if (words.some(word => /^(hound|husky|shepherd|retriever|terrier|mastiff|corgi|beagle|spaniel)$/.test(word))) {
      return idx.speciesById.get('dog');
    }
    if (words.some(word => /^(coyote|jackal|warg|hyena)$/.test(word))) {
      return idx.speciesById.get('wolf');
    }
    if (words.some(word => /^(feline|tabby|kitten|lion|tiger|leopard|panther|lynx|bobcat|wildcat)$/.test(word))) {
      return idx.speciesById.get('cat');
    }
    // Rodents and other unprofiled quadrupeds share the topology, not feline behavior.
    return null;
  }
  if (topology === 'equine' && idx.speciesById.has('horse')) {
    return idx.speciesById.get('horse');
  }
  if (speciesKindToTopology.has(classifyMotionSpecies(candidates, request.speciesTaxonomy))) return null;
  for (const sp of idx.speciesById.values()) {
    if (sp.topology === topology) return sp;
  }
  return null;
}

function resolveGaitProfile(idx, request, topology, species) {
  const candidates = [request.gaitProfileId, request.speciesId, request.profileId, species?.speciesId, request.assetId, topology]
    .filter((v) => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim().toLowerCase());
  for (const key of candidates) {
    const gp = idx.gaitById.get(key) ?? idx.gaitByAlias.get(key);
    if (gp) return gp;
  }
  if (topology === 'equine') return idx.gaitById.get('horse') ?? null;
  if (topology === 'ruminant') return idx.gaitById.get('sheep') ?? null;
  if (topology === 'canid_felid') return idx.gaitById.get('canid') ?? null;
  if (topology === 'swine_bear') return idx.gaitById.get('swine_bear') ?? null;
  if (topology === 'avian') return idx.gaitById.get('avian') ?? null;
  if (topology === 'humanoid') return idx.gaitById.get('humanoid') ?? null;
  return null;
}

function normalizeEquipmentView(raw) {
  const eq = raw && typeof raw === 'object' ? raw : {};
  return {
    weaponClass: typeof eq.weaponClass === 'string' && eq.weaponClass.trim() ? eq.weaponClass.trim().toLowerCase() : null,
    offhandClass: typeof eq.offhandClass === 'string' && eq.offhandClass.trim() ? eq.offhandClass.trim().toLowerCase() : null,
    grip: typeof eq.grip === 'string' ? eq.grip.trim().toLowerCase() : 'unarmed',
    dominantHand: eq.dominantHand === 'L' ? 'L' : 'R',
    hasShield: Boolean(eq.hasShield),
    armLIntact: eq.armLIntact !== false,
    armRIntact: eq.armRIntact !== false,
    canCastMagic: Boolean(eq.canCastMagic),
    silenced: Boolean(eq.silenced),
  };
}

function normalizeEnvironment(raw) {
  const env = raw && typeof raw === 'object' ? raw : {};
  const surface = typeof env.surface === 'string' ? env.surface.trim().toLowerCase() : 'land';
  const normal = isFiniteVec3(env.groundNormal) ? vec3Normalize(env.groundNormal, [0, 1, 0]) : [0, 1, 0];
  return {
    surface,
    groundYM: Number.isFinite(env.groundYM) ? env.groundYM : Number.isFinite(env.groundY) ? env.groundY : 0,
    groundNormal: normal,
    waterDepthM: Number.isFinite(env.waterDepthM) ? env.waterDepthM : 0,
    availableAnchors: Array.isArray(env.availableAnchors) ? env.availableAnchors.map(String) : [],
    anchorTargets: Array.isArray(env.anchorTargets) ? env.anchorTargets : [],
    anchorAliases: env.anchorAliases && typeof env.anchorAliases === 'object' ? env.anchorAliases : null,
    alerted: Boolean(env.alerted),
    flatBedding: env.flatBedding,
  };
}

function hasAnchor(anchorName, env, rigBoundAnchors = []) {
  if (env.anchorAliases) {
    for (const [from, to] of Object.entries(env.anchorAliases)) {
      if (DISALLOWED_ANCHOR_ALIASES.has(`${from}->${to}`)) {
        return { ok: false, reason: 'disallowed_anchor_alias' };
      }
    }
  }
  if (env.availableAnchors.includes(anchorName)) return { ok: true };
  if (env.anchorTargets.some((t) => t && t.anchorId === anchorName)) return { ok: true };
  if (rigBoundAnchors.includes(anchorName)) return { ok: true };
  if (env.anchorAliases) {
    for (const [from, to] of Object.entries(env.anchorAliases)) {
      if (to === anchorName && !DISALLOWED_ANCHOR_ALIASES.has(`${from}->${to}`)) {
        if (env.availableAnchors.includes(from) || rigBoundAnchors.includes(from)) return { ok: true };
      }
    }
  }
  return { ok: false, reason: 'missing_required_anchor' };
}

function resolveCombatSetSpec(idx, token, equipment) {
  const raw = String(token ?? '').trim().toLowerCase();
  if (!raw) return null;
  if (idx.combatSetById.has(raw)) return idx.combatSetById.get(raw);
  if (raw === 'magic_staff_channel') return idx.combatSetById.get('magic_staff') ?? null;
  if (raw === 'magic_wand_flick') return idx.combatSetById.get('magic_wand') ?? null;
  if (raw === 'magic_hands_chant') return idx.combatSetById.get('magic_hands') ?? null;
  if (raw === '2h_cleave') return idx.combatSetById.get('2h_greatsword') ?? null;
  if (raw === 'bow_draw') return idx.combatSetById.get('bow_ranged') ?? null;
  if (raw === 'shield_bash') return idx.combatSetById.get('sword_shield') ?? null;
  if (raw === 'polearm_spear') {
    if (equipment.weaponClass === 'staff' || equipment.weaponClass === 'quarterstaff') {
      return idx.combatSetById.get('staff_melee') ?? idx.combatSetById.get('polearm_spear') ?? null;
    }
    return idx.combatSetById.get('polearm_spear') ?? null;
  }
  if (raw === '1h_sword') {
    if (equipment.weaponClass === 'axe' || equipment.weaponClass === 'handaxe' || equipment.weaponClass === 'hatchet') {
      return idx.combatSetById.get('1h_axe') ?? idx.combatSetById.get('1h_sword') ?? null;
    }
    return idx.combatSetById.get('1h_sword') ?? null;
  }
  if (idx.combatSetBySkillAlias.has(raw)) return idx.combatSetBySkillAlias.get(raw);
  if (idx.combatSetByLegacyAlias.has(raw)) {
    const candidate = idx.combatSetByLegacyAlias.get(raw);
    if (raw === 'attack_cast') {
      if (equipment.weaponClass === 'wand') return idx.combatSetById.get('magic_wand') ?? candidate;
      if (!equipment.weaponClass) return idx.combatSetById.get('magic_hands') ?? candidate;
    }
    return candidate;
  }
  return null;
}

function acceptsWeaponClass(spec, weaponClass) {
  if (!weaponClass) return false;
  const norm = weaponClass.trim().toLowerCase();
  if (spec.weaponClass && spec.weaponClass.toLowerCase() === norm) return true;
  return Array.isArray(spec.acceptedWeaponClasses) && spec.acceptedWeaponClasses.some((c) => String(c).toLowerCase() === norm);
}

/**
 * Determine whether an activity/clip is migrated to Motion Program v2 for the given topology/program.
 */
export function isMigratedV2Action(programOrNull, actionOrActivity, context = {}) {
  const key = String(actionOrActivity ?? '').trim();
  if (!key || DANGEROUS_KEYS.has(key)) return false;
  if (V2_MIGRATED_ACTIVITY_SET.has(key)) return true;

  const idx = programOrNull ? prepareMotionProgramV2(programOrNull) : null;
  const topo = inferTopologyFromInput(idx, context);

  if (topo && FORBIDDEN_TOPOLOGY_ACTIVITIES[topo]?.has(key)) return true;
  if (REST_ALIASES.has(key)) return true;
  if (key === 'sit' || key === 'lie_down') {
    // Non-humanoids requesting chair sit/bed sleep are strictly gated by V2 (forbidden);
    // humanoids only route to V2 when a V2 program is attached and explicitly requested via V2.
    if (topo && topo !== 'humanoid') return true;
    return Boolean(context.preferV2Posture);
  }
  if (topo && QUADRUPED_TOPOLOGY_SET.has(topo) && QUADRUPED_GAIT_ALIASES.has(key)) return true;
  if ((topo === 'humanoid' || !topo) && HUMANOID_COMBAT_ALIASES.has(key)) return true;
  if (idx && (idx.combatSetById.has(key.toLowerCase()) || idx.combatSetBySkillAlias.has(key.toLowerCase()))) {
    return true;
  }
  if (idx && topo && idx.legacyRouteByName.has(key)) {
    const mapped = idx.legacyRouteByName.get(key).byTopology?.[topo];
    if (mapped && V2_MIGRATED_ACTIVITY_SET.has(mapped)) return true;
  }
  return false;
}

// ============================================================================
// Motion v2 Resolution & Capability Gate (`resolveMotionV2`)
// ============================================================================

export function resolveMotionV2(program, request) {
  const idx = prepareMotionProgramV2(program);
  if (!request || typeof request !== 'object') {
    return {
      ok: false,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      reason: 'invalid_request',
      approvedFallback: null,
    };
  }
  const rawActivity = String(request.combatSetId ?? request.activity ?? request.clip ?? '').trim();
  if (!rawActivity || DANGEROUS_KEYS.has(rawActivity)) {
    return {
      ok: false,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      reason: 'invalid_activity',
      approvedFallback: null,
    };
  }

  const presentationMode = request.presentationMode ?? (request.actorWorld || Number.isFinite(request.travelMm) ? PRESENTATION_MODES.REAL_MOVE : PRESENTATION_MODES.IN_PLACE);
  if (!VALID_PRESENTATION_MODES.has(presentationMode)) {
    return {
      ok: false,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      reason: 'invalid_presentation_mode',
      detail: `unsupported presentationMode '${presentationMode}'`,
      approvedFallback: null,
    };
  }

  const topology = inferTopologyFromInput(idx, request);
  if (!topology || !idx.topologyById.has(topology)) {
    return {
      ok: false,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      reason: 'unknown_topology',
      approvedFallback: null,
    };
  }
  const topoSpec = idx.topologyById.get(topology);
  const species = resolveSpeciesProfile(idx, request, topology);
  const equipment = normalizeEquipmentView(request.equipment);
  const environment = normalizeEnvironment(request.environment);
  const rigBoundAnchors = Array.isArray(request.boundAnchors) ? request.boundAnchors : [];
  const rigBoundBones = Array.isArray(request.boundBones) ? new Set(request.boundBones) : null;

  const rejectV2 = (reason, approvedFallback = null, extra = {}) => ({
    ok: false,
    route: 'v2',
    isV2Migrated: true,
    legacyOverrideSkipped: true,
    requestedActivity: rawActivity,
    resolvedTopology: topology,
    speciesId: species?.speciesId ?? request.speciesId ?? request.assetId ?? null,
    presentationMode,
    reason,
    approvedFallback,
    ...extra,
  });

  // 1. Explicit cross-topology forbidden activities (e.g. dragon -> tantrum_stomp, bird -> sit, horse -> canid_curled_rest).
  if (FORBIDDEN_TOPOLOGY_ACTIVITIES[topology]?.has(rawActivity.toLowerCase())) {
    const fallback =
      rawActivity === 'sit' || rawActivity === 'chair_sit' || rawActivity === 'humanoid_seated_rest'
        ? topoSpec.defaultRestActivity
        : null;
    return rejectV2('TopologyExplicitlyForbidden', fallback, {
      activityId: rawActivity,
      forbiddenForTopology: topology,
    });
  }

  // 2. Check if this is one of the 14 humanoid weapon x magic combat sets.
  const combatSet = resolveCombatSetSpec(idx, rawActivity, equipment);
  if (combatSet) {
    if (topology !== 'humanoid') {
      return rejectV2('TopologyExplicitlyForbidden', null, { activityId: combatSet.setId });
    }
    // Check mutually exclusive layers (upper_combat_weapon vs upper_combat_magic).
    const otherLayers = Array.isArray(request.activeOtherLayers) ? request.activeOtherLayers : [];
    const conflict = validateActiveLayerSetV2(idx, [...otherLayers, combatSet.layerId]);
    if (!conflict.ok) {
      return rejectV2('LayerPriorityConflict', null, {
        activityId: combatSet.setId,
        layerId: combatSet.layerId,
        conflict,
      });
    }
    const domIntact = equipment.dominantHand === 'L' ? equipment.armLIntact : equipment.armRIntact;
    const offIntact = equipment.dominantHand === 'L' ? equipment.armRIntact : equipment.armLIntact;
    if (combatSet.requiresIntactDominantArm && !domIntact) {
      return rejectV2('BrokenOrMissingLimb', null, { activityId: combatSet.setId, limb: 'dominant_arm' });
    }
    if (combatSet.requiresIntactOffhandArm && !offIntact) {
      const fb =
        combatSet.setId === 'hybrid_spellsword' && domIntact
          ? '1h_sword'
          : domIntact && !combatSet.requiresShield
            ? 'unarmed'
            : null;
      return rejectV2('BrokenOrMissingLimb', fb, { activityId: combatSet.setId, limb: 'offhand_arm' });
    }
    if (combatSet.requiresMagicCapability) {
      if (equipment.silenced) {
        return rejectV2('Silenced', combatSet.approvedSilencedFallback ?? null, { activityId: combatSet.setId });
      }
      if (!equipment.canCastMagic) {
        return rejectV2('CannotCastMagic', combatSet.approvedSilencedFallback ?? null, { activityId: combatSet.setId });
      }
    }
    if (combatSet.requiresShield) {
      const hasShield =
        equipment.hasShield ||
        acceptsWeaponClass(combatSet, equipment.offhandClass) ||
        (equipment.weaponClass && equipment.weaponClass.includes('shield'));
      if (!hasShield) {
        return rejectV2('MissingWeapon', equipment.weaponClass ? '1h_sword' : 'unarmed', {
          activityId: combatSet.setId,
          requiredWeaponClass: 'shield',
        });
      }
    } else if (combatSet.requiresWeaponEquipped) {
      if (!acceptsWeaponClass(combatSet, equipment.weaponClass)) {
        const fb =
          combatSet.delivery === 'magic' && equipment.canCastMagic && !equipment.silenced
            ? (combatSet.approvedDisarmFallback ?? 'unarmed')
            : 'unarmed';
        return rejectV2('MissingWeapon', fb, {
          activityId: combatSet.setId,
          requiredWeaponClass: combatSet.weaponClass,
        });
      }
      if (combatSet.grip === 'dual' && equipment.grip !== 'dual') {
        return rejectV2('WeaponGripMismatch', 'unarmed', {
          activityId: combatSet.setId,
          requiredGrip: 'dual',
          actualGrip: equipment.grip,
        });
      }
      if (combatSet.grip === 'bow' && equipment.grip !== 'bow') {
        return rejectV2('WeaponGripMismatch', 'unarmed', {
          activityId: combatSet.setId,
          requiredGrip: 'bow',
          actualGrip: equipment.grip,
        });
      }
    }
    if (request.strictTimeline === true) {
      const tl = request.action;
      if (!tl) return rejectV2('MissingActionTimeline', null, { activityId: combatSet.setId });
      if (tl.startMs > tl.activeAtMs || tl.activeAtMs > tl.recoverAtMs || tl.recoverAtMs > tl.endMs) {
        return rejectV2('InvalidActionTimeline', null, { activityId: combatSet.setId });
      }
    }
    const actRule = idx.activityById.get(combatSet.activityId) ?? null;
    return {
      ok: true,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      kind: 'combat',
      requestedActivity: rawActivity,
      activityId: combatSet.activityId,
      combatSetId: combatSet.setId,
      combatSet,
      activityRule: actRule,
      layerId: combatSet.layerId,
      suppressedLayers: actRule?.suppressedLayers ?? [],
      resolvedTopology: topology,
      speciesId: species?.speciesId ?? 'humanoid_standard',
      species,
      presentationMode,
      equipment,
      environment,
    };
  }

  // 3. Check posture / rest / collapse / death activities (17 posture profiles).
  const postureResolution = tryResolvePostureActivity(idx, rawActivity, topology, species, environment, rigBoundAnchors, request);
  if (postureResolution) {
    if (!postureResolution.ok) return postureResolution;
    return {
      ...postureResolution,
      presentationMode,
      equipment,
      environment,
    };
  }

  // 4. Check migrated locomotion / gait activities (quadruped walk/trot/gallop, humanoid walk/run, avian_stride_walk).
  const gaitResolution = tryResolveGaitActivity(idx, rawActivity, topology, species, environment, presentationMode, request);
  if (gaitResolution) {
    if (!gaitResolution.ok) return gaitResolution;
    return {
      ...gaitResolution,
      equipment,
      environment,
    };
  }

  // 5. Check direct canonical V2 activity rules (e.g., idle_alert, serpentine_slither, aquatic_swim, etc.)
  //    ONLY if caller explicitly requested a canonical V2 activity ID.
  const exactRule = idx.activityById.get(rawActivity);
  if (exactRule) {
    if (exactRule.forbiddenTopologies?.includes(topology)) {
      return rejectV2('TopologyExplicitlyForbidden', exactRule.approvedFallback ?? null, { activityId: exactRule.activityId });
    }
    if (!exactRule.allowedTopologies.includes(topology)) {
      return rejectV2('TopologyNotAllowed', exactRule.approvedFallback ?? null, { activityId: exactRule.activityId });
    }
    if (exactRule.requiredSurfaces?.length > 0 && !exactRule.requiredSurfaces.includes(environment.surface)) {
      return rejectV2('UnsupportedSurface', exactRule.approvedFallback ?? null, {
        activityId: exactRule.activityId,
        surface: environment.surface,
      });
    }
    if (rigBoundBones) {
      for (const reqBone of exactRule.requiredBones ?? []) {
        if (!rigBoundBones.has(reqBone)) {
          return rejectV2('MissingRequiredBone', exactRule.approvedFallback ?? null, {
            activityId: exactRule.activityId,
            bone: reqBone,
          });
        }
      }
    }
    return {
      ok: true,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      kind: exactRule.category === 'locomotion' ? 'gait' : exactRule.category === 'posture_rest' ? 'posture' : 'template',
      requestedActivity: rawActivity,
      activityId: exactRule.activityId,
      activityRule: exactRule,
      layerId: exactRule.layerId,
      suppressedLayers: exactRule.suppressedLayers ?? [],
      resolvedTopology: topology,
      speciesId: species?.speciesId ?? null,
      species,
      gaitProfile: resolveGaitProfile(idx, request, topology, species),
      presentationMode,
      equipment,
      environment,
    };
  }

  // 5b. Unified species, BotW camp-life, and expansion species action clips compiled into motion_program.v2.json.
  const speciesClipRule = idx.speciesActionClipById.get(rawActivity.toLowerCase());
  if (speciesClipRule) {
    if (!speciesClipRule.allowedTopologies.includes(topology)) {
      return rejectV2('TopologyNotAllowed', speciesClipRule.fallback ?? null, {
        activityId: speciesClipRule.clipId,
        group: speciesClipRule.group,
      });
    }
    return {
      ok: true,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      kind: 'species_action_clip',
      requestedActivity: rawActivity,
      activityId: speciesClipRule.clipId,
      speciesClipRule,
      layerId: speciesClipRule.layerId,
      suppressedLayers: [],
      resolvedTopology: topology,
      speciesId: species?.speciesId ?? null,
      species,
      presentationMode,
      equipment,
      environment,
    };
  }

  // 5c. Track #8 revamp clips (smooth 10-clade flee, amphibian vocal-sac/tongue-lash, bear maul).
  const revampClipSpec = getRevampActionClip(rawActivity.toLowerCase());
  if (revampClipSpec) {
    return {
      ok: true,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      kind: 'revamp_action_clip',
      requestedActivity: rawActivity,
      activityId: revampClipSpec.key,
      revampClipSpec,
      layerId: revampClipSpec.category === 'flee' ? 'base_locomotion' : 'full_body_combat',
      suppressedLayers: [],
      resolvedTopology: topology,
      speciesId: species?.speciesId ?? null,
      species,
      presentationMode,
      equipment,
      environment,
    };
  }

  // 6. Unmigrated legacy action -> explicit, traceable legacy route!
  return {
    ok: true,
    route: 'legacy',
    isV2Migrated: false,
    legacyOverrideSkipped: false,
    kind: 'legacy',
    requestedActivity: rawActivity,
    activityId: null,
    resolvedTopology: topology,
    speciesId: species?.speciesId ?? null,
    presentationMode,
    reason: 'unmigrated_legacy_activity',
  };
}

function tryResolvePostureActivity(idx, rawActivity, topology, species, environment, rigBoundAnchors, request) {
  const raw = rawActivity.toLowerCase();
  let intent = request.restIntent ? String(request.restIntent).toLowerCase() : null;
  let targetProfileId = null;

  if (raw === 'death_terminal' || raw === 'death' || intent === 'death') {
    intent = 'death';
    targetProfileId = 'death_terminal';
  } else if (raw === 'collapse_loss_of_support' || raw === 'collapse' || raw === 'knockdown' || intent === 'collapse') {
    intent = 'collapse';
    targetProfileId = 'collapse_loss_of_support';
  } else if (V2_POSTURE_KEYS.has(raw)) {
    targetProfileId = raw;
    if (!intent) intent = raw.includes('sleep') ? 'sleep' : 'rest';
  } else if (raw === 'head_tuck_sleep' || raw === 'ground_brood_rest' || raw === 'avian_ground_rest') {
    targetProfileId = 'avian_tucked_rest';
    intent = intent ?? (raw.includes('sleep') ? 'sleep' : 'rest');
  } else if (raw === 'head_tuck_perch_sleep' || raw === 'perch_oneleg_sleep') {
    targetProfileId = 'avian_perch_sleep';
    intent = intent ?? 'sleep';
  } else if (raw === 'duck_water_rest') {
    targetProfileId = 'avian_water_float_rest';
    intent = intent ?? 'rest';
  } else if (raw === 'standing_doze' || raw === 'equine_stay_sleep' || raw === 'horse_standing_doze') {
    targetProfileId = 'equine_standing_rest';
    intent = intent ?? 'doze';
  } else if (raw === 'sheep_sternal_rest' || raw === 'cattle_sternal_rest') {
    targetProfileId = 'ruminant_sternal_rest';
    intent = intent ?? 'rest';
  } else if (raw === 'canid_curl_sleep' || raw === 'curl_sleep' || raw === 'curl_sleep_breath' || raw === 'feline_loaf_rest') {
    targetProfileId = 'canid_curled_rest';
    intent = intent ?? (raw.includes('sleep') ? 'sleep' : 'rest');
  } else if (raw === 'swine_lateral_rest' || raw === 'bear_den_rest') {
    targetProfileId = 'swine_bear_sternal_rest';
    intent = intent ?? 'rest';
  } else if (raw === 'chair_sit' || (raw === 'sit' && request.preferV2Posture !== false)) {
    targetProfileId = 'humanoid_seated_rest';
    intent = intent ?? 'rest';
  } else if (raw === 'bed_sleep' || (raw === 'lie_down' && request.preferV2Posture !== false)) {
    targetProfileId = 'humanoid_bed_sleep';
    intent = intent ?? 'sleep';
  } else if (raw === 'rest' || raw === 'doze' || raw === 'sleep') {
    intent = intent ?? raw;
    if (topology === 'avian') {
      if (environment.surface === 'perch') {
        targetProfileId = species?.perchRestProfileId ?? 'avian_perch_sleep';
      } else if (environment.surface === 'water') {
        targetProfileId = species?.waterRestProfileId ?? 'avian_water_float_rest';
      } else {
        targetProfileId = species?.defaultRestProfileId ?? 'avian_tucked_rest';
      }
    } else if (species) {
      targetProfileId =
        intent === 'sleep'
          ? species.sleepProfileId
          : intent === 'doze'
            ? species.dozeProfileId
            : species.defaultRestProfileId;
    } else {
      targetProfileId = idx.topologyById.get(topology)?.defaultRestActivity ?? null;
    }
  } else {
    return null;
  }

  const profile = idx.postureById.get(targetProfileId);
  if (!profile) return null;
  const actRule = idx.activityById.get(profile.activityId) ?? null;

  const rejectPosture = (reason, approvedFallback = null, extra = {}) => ({
    ok: false,
    route: 'v2',
    isV2Migrated: true,
    legacyOverrideSkipped: true,
    kind: 'posture',
    requestedActivity: rawActivity,
    activityId: profile.activityId,
    postureProfileId: profile.id,
    resolvedTopology: topology,
    speciesId: species?.speciesId ?? null,
    reason,
    approvedFallback: approvedFallback ?? profile.fallback?.[0] ?? actRule?.approvedFallback ?? null,
    ...extra,
  });

  // Collapse and terminal death apply to every topology.
  if (profile.isVoluntaryRest) {
    if (profile.topology && profile.topology !== topology) {
      return rejectPosture('TopologyExplicitlyForbidden');
    }
    if (species?.forbiddenRestProfiles?.includes(profile.id)) {
      return rejectPosture('TopologyExplicitlyForbidden');
    }
    if (species && Array.isArray(species.allowedRestProfiles) && !species.allowedRestProfiles.includes(profile.id)) {
      return rejectPosture('MissingRequiredCapability', species.defaultRestProfileId ?? null, {
        capability: profile.id,
      });
    }
    if (profile.requiresSpeciesTrait && species?.specialTraits && species.specialTraits[profile.requiresSpeciesTrait] !== true) {
      return rejectPosture('MissingRequiredCapability', species.defaultRestProfileId ?? null, {
        capability: profile.requiresSpeciesTrait,
      });
    }
    if (profile.forbidsAlertState && environment.alerted) {
      return rejectPosture('AlertStateBlocksDeepSleep');
    }
    if (profile.requiredSurfaces?.length > 0 && !profile.requiredSurfaces.includes(environment.surface)) {
      return rejectPosture('UnsupportedSurface', null, { surface: environment.surface });
    }
    if (profile.minWaterDepthM > 0 && environment.waterDepthM < profile.minWaterDepthM) {
      return rejectPosture('UnsupportedSurface', species?.defaultRestProfileId ?? 'avian_tucked_rest', {
        waterDepthM: environment.waterDepthM,
        minWaterDepthM: profile.minWaterDepthM,
      });
    }
    if (profile.requiresFlatBedding) {
      const normalFlat = environment.groundNormal[1] >= EQUINE_FLAT_BEDDING_MIN_NORMAL_Y;
      const beddingAnchor = hasAnchor('flat_bedding', environment, rigBoundAnchors).ok || hasAnchor('bedding', environment, rigBoundAnchors).ok;
      const explicitFlat = environment.flatBedding === true;
      if (environment.flatBedding === false || !normalFlat || (!beddingAnchor && !explicitFlat)) {
        return rejectPosture('MissingRequiredAnchor', 'equine_standing_rest', { anchor: 'flat_bedding' });
      }
    }
    for (const reqAnchor of profile.requiredAnchors ?? []) {
      if (reqAnchor === 'belly_keel' || reqAnchor === 'sternum' || reqAnchor === 'chest_belly' || reqAnchor === 'hooves_4' || reqAnchor === 'coil_base' || reqAnchor === 'buoyancy_center' || reqAnchor === 'abdomen_ventral' || reqAnchor === 'base_membrane') {
        continue;
      }
      const check = hasAnchor(reqAnchor, environment, rigBoundAnchors);
      if (!check.ok) {
        return rejectPosture(
          check.reason === 'disallowed_anchor_alias' ? 'DisallowedAnchorAlias' : 'MissingRequiredAnchor',
          null,
          { anchor: reqAnchor },
        );
      }
    }
  }

  return {
    ok: true,
    route: 'v2',
    isV2Migrated: true,
    legacyOverrideSkipped: true,
    kind: 'posture',
    requestedActivity: rawActivity,
    activityId: profile.activityId,
    postureProfileId: profile.id,
    postureProfile: profile,
    restIntent: intent ?? profile.restIntent,
    isVoluntaryRest: profile.isVoluntaryRest,
    isTerminal: profile.isTerminal,
    activityRule: actRule,
    layerId: actRule?.layerId ?? 'posture_rest',
    suppressedLayers: profile.suppressedLayers ?? actRule?.suppressedLayers ?? [],
    resolvedTopology: topology,
    speciesId: species?.speciesId ?? request.speciesId ?? request.assetId ?? null,
    species,
  };
}

const INTENT_VARIANT_POSTURES = new Set([
  'avian_tucked_rest', 'avian_perch_sleep', 'avian_water_float_rest',
  'ruminant_sternal_rest', 'canid_curled_rest', 'swine_bear_sternal_rest',
]);

function motionPostureIdentity(resolved) {
  if (!resolved.ok || resolved.kind !== 'posture') return null;
  const id = resolved.postureProfileId;
  return INTENT_VARIANT_POSTURES.has(id) && resolved.restIntent === 'sleep' ? `${id}:sleep` : id;
}

/** Two cue labels are equivalent when they sample the same supported posture. */
export function resolveMotionPosturePreview(program, request) {
  const key = String(request.activity ?? '').toLowerCase();
  if (!program || (!REST_ALIASES.has(key) && !V2_POSTURE_KEYS.has(key) && key !== 'sit' && key !== 'lie_down')) return null;
  const resolved = resolveMotionV2(program, request);
  return { resolved, identity: motionPostureIdentity(resolved) };
}

function tryResolveGaitActivity(idx, rawActivity, topology, species, environment, presentationMode, request) {
  const raw = rawActivity.toLowerCase();
  const isQuad = QUADRUPED_TOPOLOGY_SET.has(topology);
  let activityId = null;
  let gaitKey = null;

  if (isQuad && QUADRUPED_GAIT_ALIASES.has(raw)) {
    if (raw === 'walk' || raw === 'walk_cycle' || raw === 'quadruped_walk') {
      activityId = 'quadruped_walk';
      gaitKey = 'walk';
    } else if (raw === 'trot' || raw === 'trot_diagonal' || raw === 'quadruped_trot') {
      activityId = 'quadruped_trot';
      gaitKey = 'trot';
    } else if (raw === 'canter') {
      activityId = 'quadruped_gallop_transverse';
      gaitKey = 'canter';
    } else if (raw === 'quadruped_gallop_rotary' || raw === 'rotary_gallop' || (topology === 'canid_felid' && (raw === 'gallop' || raw === 'run' || raw === 'run_sprint' || raw === 'gallop_bound'))) {
      activityId = 'quadruped_gallop_rotary';
      gaitKey = 'rotary_gallop';
    } else {
      activityId = 'quadruped_gallop_transverse';
      gaitKey = raw === 'bound' || raw === 'stotting_leap' ? 'bound' : 'gallop';
    }
  } else if (topology === 'humanoid' && (raw === 'humanoid_walk' || raw === 'humanoid_run')) {
    activityId = raw;
    gaitKey = raw === 'humanoid_run' ? 'run' : 'walk';
  } else if (topology === 'avian' && raw === 'avian_stride_walk') {
    activityId = 'avian_stride_walk';
    gaitKey = 'walk';
  } else {
    return null;
  }

  const actRule = idx.activityById.get(activityId);
  if (!actRule) return null;
  if (actRule.forbiddenTopologies?.includes(topology) || !actRule.allowedTopologies.includes(topology)) {
    return {
      ok: false,
      route: 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      kind: 'gait',
      requestedActivity: rawActivity,
      activityId,
      resolvedTopology: topology,
      speciesId: species?.speciesId ?? null,
      presentationMode,
      reason: 'TopologyNotAllowed',
      approvedFallback: actRule.approvedFallback ?? null,
    };
  }
  const gaitProfile = resolveGaitProfile(idx, request, topology, species);
  return {
    ok: true,
    route: 'v2',
    isV2Migrated: true,
    legacyOverrideSkipped: true,
    kind: 'gait',
    requestedActivity: rawActivity,
    activityId,
    gaitKey,
    gaitProfile,
    activityRule: actRule,
    layerId: actRule.layerId ?? 'base_locomotion',
    suppressedLayers: actRule.suppressedLayers ?? [],
    resolvedTopology: topology,
    speciesId: species?.speciesId ?? request.speciesId ?? request.assetId ?? null,
    species,
    presentationMode,
  };
}

// ============================================================================
// Layer Mask Priority & Mutual-Exclusion Validator (`layers.rs`)
// ============================================================================

export function validateActiveLayerSetV2(programOrIndex, activeLayerIds) {
  const idx = programOrIndex?.layerById ? programOrIndex : prepareMotionProgramV2(programOrIndex);
  const layers = [];
  for (const id of activeLayerIds) {
    const spec = idx.layerById.get(id);
    if (!spec) return { ok: false, reason: 'unknown_layer', layerId: id };
    layers.push(spec);
  }
  for (let i = 0; i < layers.length; i += 1) {
    for (let j = i + 1; j < layers.length; j += 1) {
      const a = layers[i];
      const b = layers[j];
      if (a.id === b.id) continue;
      const aBones = Object.keys(a.boneWeights ?? {});
      const overlap = aBones.filter((bone) => hasOwn(b.boneWeights ?? {}, bone));
      const mutuallyExclusive =
        (a.mutuallyExclusiveWith ?? []).includes(b.id) || (b.mutuallyExclusiveWith ?? []).includes(a.id);
      const samePriorityReplaceConflict =
        a.priority === b.priority && a.blendMode === 'replace' && b.blendMode === 'replace' && overlap.length > 0;
      if (mutuallyExclusive || samePriorityReplaceConflict) {
        return {
          ok: false,
          reason: 'layer_priority_conflict',
          layerA: a.id,
          layerB: b.id,
          priority: a.priority,
          overlappingBones: overlap,
        };
      }
    }
  }
  return { ok: true };
}

// ============================================================================
// Avian Z-Fold Tuck, Perch, Water Float Solver (Exact Port of avian.rs)
// ============================================================================

function speciesToAvianGeom(species, rigMetrics = null) {
  const hipH = Number.isFinite(rigMetrics?.hipHeightM) ? Math.max(0.08, rigMetrics.hipHeightM) : 0.34;
  const bellyY = Number.isFinite(rigMetrics?.bellyKeelRestYM) ? Math.max(0.04, rigMetrics.bellyKeelRestYM) : hipH * 0.78;
  const halfW = Number.isFinite(rigMetrics?.bellyHalfWidthM) ? Math.max(0.03, rigMetrics.bellyHalfWidthM) : hipH * 0.32;
  const bodyLen = Number.isFinite(rigMetrics?.bodyLengthM) ? Math.max(0.14, rigMetrics.bodyLengthM) : hipH * 1.45;
  const m = species?.bodyMetrics ?? {
    bellyKeelRestYM: bellyY,
    bellyKeelRestZM: 0,
    chestFrontZM: bodyLen * 0.36,
    rumpBackZM: -bodyLen * 0.38,
    bellyHalfWidthM: halfW,
    featherOrSoftCompressionM: 0.003,
    settlePelvisPitchRad: 0.08,
  };
  const chains = species?.limbChains ?? [];
  const makeFallbackLeg = (side) => {
    const sx = side === 'left' ? -halfW * 0.65 : halfW * 0.65;
    const kneeY = hipH * 0.52;
    const kneeZ = -hipH * 0.12;
    const ankleY = hipH * 0.08;
    return {
      side,
      bones: side === 'left' ? ['leg_L_upper', 'leg_L_lower', 'foot_L'] : ['leg_R_upper', 'leg_R_lower', 'foot_R'],
      hipRestLocalM: [sx, hipH, 0],
      kneeRestLocalM: [sx, kneeY, kneeZ],
      ankleRestLocalM: [sx, ankleY, 0],
      soleLocalM: [0, -ankleY, 0],
      toeTipLocalM: [0, -ankleY, hipH * 0.22],
      limitsRad: [{ rx: [-1.1345, 1.85] }, { rx: [-2.0595, 0] }, { rx: [-0.85, 1.35] }],
      foldedEnvelope: {
        minM: [-halfW * 1.6, 0, -bodyLen * 0.55],
        maxM: [halfW * 1.6, hipH * 1.15, bodyLen * 0.45],
      },
      reducedChain: false,
    };
  };
  const legLSpec = chains.find((c) => c.side === 'left' || c.id === 'leg_L') ?? chains[0] ?? makeFallbackLeg('left');
  const legRSpec = chains.find((c) => c.side === 'right' || c.id === 'leg_R') ?? chains[1] ?? makeFallbackLeg('right');

  const toLeg = (spec, fallbackSide) => {
    const fb = makeFallbackLeg(fallbackSide);
    return {
      side: spec.side ?? fallbackSide,
      upperBone: spec.bones?.[0] ?? fb.bones[0],
      lowerBone: spec.bones?.[1] ?? fb.bones[1],
      footBone: spec.bones?.[2] ?? fb.bones[2],
      hipRestM: spec.hipRestLocalM ?? fb.hipRestLocalM,
      kneeRestM: spec.kneeRestLocalM ?? fb.kneeRestLocalM,
      ankleRestM: spec.ankleRestLocalM ?? fb.ankleRestLocalM,
      soleLocalM: spec.soleLocalM ?? fb.soleLocalM,
      toeTipLocalM: spec.toeTipLocalM ?? fb.toeTipLocalM,
      upperRxLimitsRad: spec.limitsRad?.[0]?.rx ?? [-1.1345, 1.85],
      lowerRxLimitsRad: spec.limitsRad?.[1]?.rx ?? [-2.0595, 0],
      footRxLimitsRad: spec.limitsRad?.[2]?.rx ?? [-0.85, 1.35],
      foldedEnvelope: spec.foldedEnvelope ?? fb.foldedEnvelope,
      reducedChain: Boolean(spec.reducedChain),
    };
  };

  return {
    speciesId: species?.speciesId ?? 'avian_fallback',
    bellyKeelRestM: [0, m.bellyKeelRestYM, m.bellyKeelRestZM ?? 0],
    chestFrontZM: m.chestFrontZM,
    rumpBackZM: m.rumpBackZM,
    bellyHalfWidthM: m.bellyHalfWidthM,
    featherCompressionM: Math.min(m.featherOrSoftCompressionM ?? 0.003, MAX_AVIAN_FEATHER_COMPRESSION_M),
    settlePelvisPitchRad: m.settlePelvisPitchRad ?? 0.08,
    hasWings: species?.specialTraits?.hasWings !== false,
    legL: toLeg(legLSpec, 'left'),
    legR: toLeg(legRSpec, 'right'),
    neck: species?.neckChain ?? {
      bones: ['neck'],
      segmentLengthsM: [Math.max(0.05, hipH * 0.28)],
      sCurveBasePitchRad: [0.12],
      maxPitchRadPerBone: [-0.55, 0.72],
      maxYawRadPerBone: [-0.65, 0.65],
    },
  };
}

function envelopeContainsShifted(env, pt, dy) {
  if (!env?.minM || !env?.maxM) return true;
  const eps = 1e-4;
  return (
    pt[0] >= env.minM[0] - eps &&
    pt[0] <= env.maxM[0] + eps &&
    pt[1] >= env.minM[1] + dy - eps &&
    pt[1] <= env.maxM[1] + dy + eps &&
    pt[2] >= env.minM[2] - eps &&
    pt[2] <= env.maxM[2] + eps
  );
}

function solve2BoneAvianPosteriorPole(hip, v1, v2, targetY, targetZ, pelvisRx) {
  const l1 = Math.hypot(v1[1], v1[2]);
  const l2 = Math.hypot(v2[1], v2[2]);
  const dy = targetY - hip[1];
  const dz = targetZ - hip[2];
  const dRaw = Math.hypot(dy, dz);
  const dMin = Math.abs(l1 - l2) + 1e-4;
  const dMax = Math.max(l1 + l2 - 1e-4, dMin + 1e-4);
  const d = clamp(dRaw, dMin, dMax);

  const phiV1 = Math.atan2(v1[2], v1[1]);
  const phiV2 = Math.atan2(v2[2], v2[1]);
  const phiHt = Math.atan2(dz, dy);

  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const a = Math.acos(cosA);

  // Fixed posterior/dorsal pole branch (intertarsal joint strictly posterior -Z).
  const phi1 = phiHt + a;
  const ky = hip[1] + l1 * Math.cos(phi1);
  const kz = hip[2] + l1 * Math.sin(phi1);
  const tyEff = hip[1] + d * Math.cos(phiHt);
  const tzEff = hip[2] + d * Math.sin(phiHt);
  const phi2 = Math.atan2(tzEff - kz, tyEff - ky);

  const ru = wrapPi(phi1 - phiV1 - pelvisRx);
  const rl = wrapPi(phi2 - (phiV2 + pelvisRx + ru));
  const rf = -(pelvisRx + ru + rl);
  return { ru, rl, rf, ky, kz, tyEff, tzEff };
}

function optimizeAvianTuckAnkleZ(geom, leg, groundYM, dyFull) {
  const v1 = vec3Sub(leg.kneeRestM, leg.hipRestM);
  const v2 = vec3Sub(leg.ankleRestM, leg.kneeRestM);
  const l1 = Math.hypot(v1[1], v1[2]);
  const l2 = Math.hypot(v2[1], v2[2]);

  const pRx = geom.settlePelvisPitchRad;
  const hipSeat = rotatePointAroundPivotX(leg.hipRestM, geom.bellyKeelRestM, pRx, dyFull);
  const targetY = groundYM - leg.soleLocalM[1];

  const maxAz = Math.max(geom.chestFrontZM - leg.toeTipLocalM[2] - 0.015, hipSeat[2] - 0.01);
  const minAz = Math.min(hipSeat[2] - 0.025, maxAz - 0.005);
  const samples = 160;

  let bestAz = clamp(hipSeat[2], minAz, maxAz);
  let bestEnergy = Infinity;

  for (let idx = 0; idx <= samples; idx += 1) {
    const frac = idx / samples;
    const az = minAz + (maxAz - minAz) * frac;
    const dRaw = Math.hypot(targetY - hipSeat[1], az - hipSeat[2]);
    if (dRaw < Math.abs(l1 - l2) + 0.001 || dRaw > l1 + l2 - 0.002) continue;
    const sol = solve2BoneAvianPosteriorPole(hipSeat, v1, v2, targetY, az, pRx);
    if (sol.ky < groundYM + 0.005 || sol.kz >= hipSeat[2] - 0.005 || sol.ru <= 0.2 || sol.rl >= -0.5) continue;

    const eSupport = Math.abs(sol.tyEff + leg.soleLocalM[1] - groundYM) * 1000;
    const eFold = Math.abs(az - hipSeat[2]) * 12;
    const eRom =
      Math.max(0, sol.ru - leg.upperRxLimitsRad[1]) * 18 +
      Math.max(0, leg.lowerRxLimitsRad[0] - sol.rl) * 18 +
      Math.max(0, sol.rf - leg.footRxLimitsRad[1]) * 12 +
      Math.max(0, leg.footRxLimitsRad[0] - sol.rf) * 12;
    const eCollision = Math.max(0, groundYM + 0.018 - sol.ky) * 30;
    const eContinuity = Math.abs(az - leg.ankleRestM[2]) * 2;
    const energy = eSupport + eFold + eRom + eCollision + eContinuity;
    if (energy < bestEnergy) {
      bestEnergy = energy;
      bestAz = az;
    }
  }
  return { bestAz, bestEnergy: Number.isFinite(bestEnergy) ? bestEnergy : 0 };
}

export function verifyAvianLegFkV2(
  geom,
  leg,
  supportYM,
  curDy,
  curPelvisRx,
  upperRxRad,
  lowerRxRad,
  footRxRad,
  upperRzRad,
  expectTuckedRetraction,
  soleMustTouchSupport,
) {
  const v1 = vec3Sub(leg.kneeRestM, leg.hipRestM);
  const v2 = vec3Sub(leg.ankleRestM, leg.kneeRestM);

  const hipWorldM = rotatePointAroundPivotX(leg.hipRestM, geom.bellyKeelRestM, curPelvisRx, curDy);
  const worldRxUpper = curPelvisRx + upperRxRad;
  const worldRxLower = worldRxUpper + lowerRxRad;
  const worldRxFoot = worldRxLower + footRxRad;

  const kneeWorldM = vec3Add(hipWorldM, rotX(worldRxUpper, v1));
  const ankleWorldM = vec3Add(kneeWorldM, rotX(worldRxLower, v2));
  const soleWorldM = vec3Add(ankleWorldM, rotX(worldRxFoot, leg.soleLocalM));
  const toeTipWorldM = vec3Add(ankleWorldM, rotX(worldRxFoot, leg.toeTipLocalM));

  const soleResidualM = soleMustTouchSupport ? Math.abs(soleWorldM[1] - supportYM) : 0;
  const minLegY = Math.min(soleWorldM[1], toeTipWorldM[1], kneeWorldM[1]);
  const rawPen = supportYM - minLegY;
  const groundPenetrationM = rawPen > 1e-4 ? rawPen : 0;

  const chestWorldPt = rotatePointAroundPivotX(
    [0, geom.bellyKeelRestM[1] + 0.04, geom.chestFrontZM],
    geom.bellyKeelRestM,
    curPelvisRx,
    curDy,
  );
  const chestFrontZWorld = chestWorldPt[2];
  const footAheadOfChest = toeTipWorldM[2] > chestFrontZWorld + 1e-4 || ankleWorldM[2] > chestFrontZWorld;
  const thighKickedForward = expectTuckedRetraction && upperRxRad < -1e-4;

  const sampleCount = 32;
  let outsideCount = 0;
  for (let i = 0; i <= sampleCount; i += 1) {
    const pt = vec3Lerp(kneeWorldM, ankleWorldM, i / sampleCount);
    if (!envelopeContainsShifted(leg.foldedEnvelope, pt, curDy)) outsideCount += 1;
  }
  const visibleTibiaRatio = outsideCount / (sampleCount + 1);

  const jointInverted = lowerRxRad > 1e-4;
  const romExceeded =
    upperRxRad < leg.upperRxLimitsRad[0] - 1e-4 ||
    upperRxRad > leg.upperRxLimitsRad[1] + 1e-4 ||
    lowerRxRad < leg.lowerRxLimitsRad[0] - 1e-4 ||
    lowerRxRad > leg.lowerRxLimitsRad[1] + 1e-4 ||
    footRxRad < leg.footRxLimitsRad[0] - 1e-4 ||
    footRxRad > leg.footRxLimitsRad[1] + 1e-4;

  return {
    side: leg.side,
    upperRxRad,
    lowerRxRad,
    footRxRad,
    upperRzRad,
    hipWorldM,
    kneeWorldM,
    ankleWorldM,
    soleWorldM,
    toeTipWorldM,
    footWorldPitchRad: worldRxFoot,
    soleResidualM,
    groundPenetrationM,
    footAheadOfChest,
    thighKickedForward,
    visibleTibiaRatio,
    jointInverted,
    romExceeded,
  };
}

function clampRomRange(val, lim) {
  if (val < lim[0]) return [lim[0], true];
  if (val > lim[1]) return [lim[1], true];
  return [val, false];
}

function solveAvianNeckSCurve(geom, tuckWeight, neckSleepWeight, beakTuckSide, pelvisRx, romClampedBones) {
  const bones = geom.neck.bones ?? [];
  const n = bones.length;
  const out = [];
  if (n === 0) {
    out.push(['head', [-pelvisRx * 0.5, 0, 0]]);
    return out;
  }
  const sideSign = beakTuckSide === 'left' ? -1 : 1;
  const segLens = geom.neck.segmentLengthsM ?? [];
  const totalLen = Math.max(segLens.reduce((a, b) => a + b, 0), 1e-4);
  const maxYawLim = geom.neck.maxYawRadPerBone ?? [-0.65, 0.65];
  const maxPitchLim = geom.neck.maxPitchRadPerBone ?? [-0.55, 0.72];
  const maxBoneYaw = Math.max(Math.abs(maxYawLim[1]), 0.35);
  const desiredTotalYaw = Math.min(1.65, maxBoneYaw * 0.85 * n);

  let accPitch = pelvisRx;
  for (let i = 0; i < n; i += 1) {
    const bone = bones[i];
    const segLen = segLens[i] ?? totalLen / n;
    const lenWeight = segLen / totalLen;
    const baseS = geom.neck.sCurveBasePitchRad?.[i] ?? 0;
    const frac = n === 1 ? 0 : i / (n - 1);
    const restSPitch = baseS * tuckWeight + (0.2 - 0.34 * frac) * tuckWeight;
    const sleepPitchDelta = (0.14 + 0.16 * frac) * neckSleepWeight;
    const rawRx = restSPitch + sleepPitchDelta;
    const rawRy = sideSign * desiredTotalYaw * lenWeight * neckSleepWeight;
    const rawRz = -sideSign * 0.1 * lenWeight * neckSleepWeight;

    const [rx, rxC] = clampRomRange(rawRx, maxPitchLim);
    const [ry, ryC] = clampRomRange(rawRy, maxYawLim);
    const rz = clamp(rawRz, -0.24, 0.24);
    if ((rxC || ryC) && !romClampedBones.includes(bone)) romClampedBones.push(bone);
    accPitch += rx;
    out.push([bone, [rx, ry, rz]]);
  }

  const restHeadRx = -accPitch * 0.72 * tuckWeight;
  const sleepHeadRx = 0.22 * neckSleepWeight;
  const headRx = clamp(restHeadRx * (1 - neckSleepWeight) + sleepHeadRx, -0.48, 0.48);
  const headRy = clamp(sideSign * 0.45 * neckSleepWeight, -0.58, 0.58);
  const headRz = clamp(-sideSign * 0.14 * neckSleepWeight, -0.24, 0.24);
  out.push(['head', [headRx, headRy, headRz]]);
  return out;
}

export function solveAvianTuckV2(species, options = {}) {
  const geom = speciesToAvianGeom(species, options.rigMetrics ?? null);
  const mode = options.mode ?? 'ground_brood_tuck';
  const stage = options.stage ?? (options.restIntent === 'sleep' ? 'deep_sleep' : 'tucked_rest');
  const stageProgress01 = clamp(options.stageProgress01 ?? 1.0, 0, 1);
  const groundYM = Number.isFinite(options.groundYM) ? options.groundYM : 0;
  const breathPhaseRad = Number.isFinite(options.breathPhaseRad) ? options.breathPhaseRad : 0;
  const beakTuckSide = options.beakTuckSide ?? 'right';

  let tuckWeight = 1;
  let neckSleepWeight = 0;
  if (stage === 'stand') {
    tuckWeight = 0;
    neckSleepWeight = 0;
  } else if (stage === 'settle') {
    tuckWeight = smoothstep(stageProgress01);
    neckSleepWeight = 0;
  } else if (stage === 'tucked_rest') {
    tuckWeight = 1;
    neckSleepWeight = 0;
  } else if (stage === 'deep_sleep') {
    tuckWeight = 1;
    neckSleepWeight = smoothstep(stageProgress01);
  } else if (stage === 'stand_up') {
    tuckWeight = 1 - smoothstep(stageProgress01);
    neckSleepWeight = 0;
  }

  const romClampedBones = [];
  const solveLegAtTuck = (leg, supportY, curDy, curPelvisRx, tw, tuckAz, soleMustTouch) => {
    const v1 = vec3Sub(leg.kneeRestM, leg.hipRestM);
    const v2 = vec3Sub(leg.ankleRestM, leg.kneeRestM);
    const hipW = rotatePointAroundPivotX(leg.hipRestM, geom.bellyKeelRestM, curPelvisRx, curDy);
    let rawRu = 0;
    let rawRl = 0;
    let rawRf = 0;
    if (tw > 1e-5) {
      const targetY = supportY - leg.soleLocalM[1];
      const targetZ = leg.ankleRestM[2] + (tuckAz - leg.ankleRestM[2]) * tw;
      const sol = solve2BoneAvianPosteriorPole(hipW, v1, v2, targetY, targetZ, curPelvisRx);
      rawRu = sol.ru;
      rawRl = sol.rl;
      rawRf = sol.rf;
    }
    const [ru, ruC] = clampRomRange(rawRu, leg.upperRxLimitsRad);
    const [rl, rlC] = clampRomRange(rawRl, leg.lowerRxLimitsRad);
    const [rf, rfC] = clampRomRange(rawRf, leg.footRxLimitsRad);
    if (ruC && !romClampedBones.includes(leg.upperBone)) romClampedBones.push(leg.upperBone);
    if (rlC && !romClampedBones.includes(leg.lowerBone)) romClampedBones.push(leg.lowerBone);
    if (rfC && !romClampedBones.includes(leg.footBone)) romClampedBones.push(leg.footBone);
    const sideSign = leg.side === 'left' ? -1 : 1;
    return verifyAvianLegFkV2(geom, leg, supportY, curDy, curPelvisRx, ru, rl, rf, sideSign * 0.05 * tw, tw > 0.05, soleMustTouch);
  };

  if (mode === 'perch_sleep') {
    const perchY = Number.isFinite(options.perchYM) ? options.perchYM : groundYM + 0.85;
    const crouchDepth = (geom.bellyKeelRestM[1] - geom.featherCompressionM) * 0.52;
    const curDy = perchY - crouchDepth * tuckWeight;
    const curPelvisRx = geom.settlePelvisPitchRad * 0.6 * tuckWeight;
    const rootDeltaM = [0, curDy, 0];
    const tuckRight = options.perchTuckLeg !== 'left';
    const legLFk = solveLegAtTuck(geom.legL, perchY, curDy, curPelvisRx, tuckWeight, geom.legL.ankleRestM[2], true);
    const legRFk = tuckRight
      ? (() => {
          const [ru] = clampRomRange(1.25 * tuckWeight, geom.legR.upperRxLimitsRad);
          const [rl] = clampRomRange(-2.05 * tuckWeight, geom.legR.lowerRxLimitsRad);
          const [rf] = clampRomRange(-(curPelvisRx + ru + rl), geom.legR.footRxLimitsRad);
          return verifyAvianLegFkV2(geom, geom.legR, perchY, curDy, curPelvisRx, ru, rl, rf, 0.04 * tuckWeight, tuckWeight > 0.05, false);
        })()
      : solveLegAtTuck(geom.legR, perchY, curDy, curPelvisRx, tuckWeight, geom.legR.ankleRestM[2], true);

    const boneEulerXyz = Object.create(null);
    boneEulerXyz.pelvis = [curPelvisRx, 0, 0];
    boneEulerXyz.torso = [0.012 * Math.sin(breathPhaseRad) * (1 - 0.35 * neckSleepWeight), 0, 0];
    boneEulerXyz[geom.legL.upperBone] = [legLFk.upperRxRad, 0, legLFk.upperRzRad];
    boneEulerXyz[geom.legL.lowerBone] = [legLFk.lowerRxRad, 0, 0];
    boneEulerXyz[geom.legL.footBone] = [legLFk.footRxRad, 0, 0];
    boneEulerXyz[geom.legR.upperBone] = [legRFk.upperRxRad, 0, legRFk.upperRzRad];
    boneEulerXyz[geom.legR.lowerBone] = [legRFk.lowerRxRad, 0, 0];
    boneEulerXyz[geom.legR.footBone] = [legRFk.footRxRad, 0, 0];
    for (const [b, e] of solveAvianNeckSCurve(geom, tuckWeight, neckSleepWeight, beakTuckSide, curPelvisRx, romClampedBones)) {
      boneEulerXyz[b] = e;
    }
    if (geom.hasWings) {
      const wt = 0.14 * tuckWeight;
      boneEulerXyz.wing_L_shoulder = [0.03 * tuckWeight, 0, -wt];
      boneEulerXyz.wing_R_shoulder = [0.03 * tuckWeight, 0, wt];
    }
    const contacts = [
      {
        contactId: 'perch',
        boneName: geom.legL.footBone,
        grounded: true,
        weight: 1,
        targetWorldM: [legLFk.soleWorldM[0], perchY, legLFk.soleWorldM[2]],
        solvedWorldM: legLFk.soleWorldM,
        residualM: legLFk.soleResidualM,
        slipM: 0,
      },
    ];
    return {
      speciesId: geom.speciesId,
      mode,
      stage,
      tuckWeight01: tuckWeight,
      neckSleepWeight01: neckSleepWeight,
      rootDeltaM,
      pelvisRxRad: curPelvisRx,
      boneEulerXyz,
      legLFk,
      legRFk,
      feetAheadOfChest: Number(legLFk.footAheadOfChest) + Number(legRFk.footAheadOfChest),
      maxVisibleTibiaRatio: Math.max(legLFk.visibleTibiaRatio, legRFk.visibleTibiaRatio),
      maxContactResidualM: legLFk.soleResidualM,
      inversionDetected: legLFk.jointInverted || legRFk.jointInverted,
      romClampedBones,
      contacts,
    };
  }

  if (mode === 'water_float_rest') {
    const waterSurfaceY = Number.isFinite(options.waterSurfaceYM) ? options.waterSurfaceYM : groundYM + 0.25;
    const targetKeelY = waterSurfaceY - 0.015;
    const curDy = targetKeelY - geom.bellyKeelRestM[1];
    const curPelvisRx = 0.03 * tuckWeight;
    const rootDeltaM = [0, curDy, 0];
    const trailLeg = (leg) => {
      const [ru] = clampRomRange(Math.min(0.85 + 0.45 * tuckWeight, leg.upperRxLimitsRad[1]), leg.upperRxLimitsRad);
      const [rl] = clampRomRange(-Math.min(1.55 + 0.5 * tuckWeight, -leg.lowerRxLimitsRad[0]), leg.lowerRxLimitsRad);
      const [rf] = clampRomRange(-(curPelvisRx + ru + rl), leg.footRxLimitsRad);
      const sideSign = leg.side === 'left' ? -1 : 1;
      return verifyAvianLegFkV2(geom, leg, groundYM, curDy, curPelvisRx, ru, rl, rf, sideSign * 0.04 * tuckWeight, true, false);
    };
    const legLFk = trailLeg(geom.legL);
    const legRFk = trailLeg(geom.legR);
    const boneEulerXyz = Object.create(null);
    boneEulerXyz.pelvis = [curPelvisRx, 0, 0];
    boneEulerXyz.torso = [0.014 * Math.sin(breathPhaseRad), 0, 0];
    boneEulerXyz[geom.legL.upperBone] = [legLFk.upperRxRad, 0, legLFk.upperRzRad];
    boneEulerXyz[geom.legL.lowerBone] = [legLFk.lowerRxRad, 0, 0];
    boneEulerXyz[geom.legL.footBone] = [legLFk.footRxRad, 0, 0];
    boneEulerXyz[geom.legR.upperBone] = [legRFk.upperRxRad, 0, legRFk.upperRzRad];
    boneEulerXyz[geom.legR.lowerBone] = [legRFk.lowerRxRad, 0, 0];
    boneEulerXyz[geom.legR.footBone] = [legRFk.footRxRad, 0, 0];
    for (const [b, e] of solveAvianNeckSCurve(geom, tuckWeight, neckSleepWeight, beakTuckSide, curPelvisRx, romClampedBones)) {
      boneEulerXyz[b] = e;
    }
    if (geom.hasWings) {
      const wt = 0.15 * tuckWeight;
      boneEulerXyz.wing_L_shoulder = [0.02 * tuckWeight, 0, -wt];
      boneEulerXyz.wing_R_shoulder = [0.02 * tuckWeight, 0, wt];
    }
    const bellyWorld = [geom.bellyKeelRestM[0], geom.bellyKeelRestM[1] + curDy, geom.bellyKeelRestM[2]];
    const residual = Math.abs(bellyWorld[1] - targetKeelY);
    return {
      speciesId: geom.speciesId,
      mode,
      stage,
      tuckWeight01: tuckWeight,
      neckSleepWeight01: neckSleepWeight,
      rootDeltaM,
      pelvisRxRad: curPelvisRx,
      boneEulerXyz,
      legLFk,
      legRFk,
      feetAheadOfChest: Number(legLFk.footAheadOfChest) + Number(legRFk.footAheadOfChest),
      maxVisibleTibiaRatio: Math.max(legLFk.visibleTibiaRatio, legRFk.visibleTibiaRatio),
      maxContactResidualM: residual,
      inversionDetected: legLFk.jointInverted || legRFk.jointInverted,
      romClampedBones,
      contacts: [
        {
          contactId: 'belly_keel',
          boneName: 'torso',
          grounded: true,
          weight: 1,
          targetWorldM: [geom.bellyKeelRestM[0], targetKeelY, geom.bellyKeelRestM[2]],
          solvedWorldM: bellyWorld,
          residualM: residual,
          slipM: 0,
        },
      ],
    };
  }

  // Ground Brood Tuck (Plan Section 5.3)
  const baseCompression = Math.min(geom.featherCompressionM, MAX_AVIAN_FEATHER_COMPRESSION_M);
  const rigBellyY = Number.isFinite(options.rigMetrics?.bellyKeelRestYM) ? options.rigMetrics.bellyKeelRestYM : geom.bellyKeelRestM[1];
  const targetGroundClearance = options.rigMetrics ? Math.max(0.018, baseCompression) : baseCompression;
  const dyFull = groundYM + targetGroundClearance - rigBellyY;
  const curDy = dyFull * tuckWeight;
  const curPelvisRx = geom.settlePelvisPitchRad * tuckWeight;
  const rootDeltaM = [0, curDy, 0];

  const bellyKeelWorldM = [geom.bellyKeelRestM[0], rigBellyY + curDy, geom.bellyKeelRestM[2]];
  const expectedKeelY = groundYM + targetGroundClearance;
  const bellySupportResidualM = tuckWeight >= 0.999 ? Math.abs(bellyKeelWorldM[1] - expectedKeelY) : 0;

  const optL = optimizeAvianTuckAnkleZ(geom, geom.legL, groundYM, dyFull);
  const optR = optimizeAvianTuckAnkleZ(geom, geom.legR, groundYM, dyFull);
  const sharedTuckAz = 0.5 * (optL.bestAz + optR.bestAz);
  const energyCost = 0.5 * (optL.bestEnergy + optR.bestEnergy);

  const legLFk = solveLegAtTuck(geom.legL, groundYM, curDy, curPelvisRx, tuckWeight, sharedTuckAz, true);
  const legRFk = solveLegAtTuck(geom.legR, groundYM, curDy, curPelvisRx, tuckWeight, sharedTuckAz, true);

  const boneEulerXyz = Object.create(null);
  const breathTorsoRx = 0.014 * Math.sin(breathPhaseRad) * (1 - 0.3 * neckSleepWeight);
  boneEulerXyz.pelvis = [curPelvisRx, 0, 0];
  boneEulerXyz.torso = [breathTorsoRx, 0, 0];
  boneEulerXyz[geom.legL.upperBone] = [legLFk.upperRxRad, 0, legLFk.upperRzRad];
  boneEulerXyz[geom.legL.lowerBone] = [legLFk.lowerRxRad, 0, 0];
  boneEulerXyz[geom.legL.footBone] = [legLFk.footRxRad, 0, 0];
  boneEulerXyz[geom.legR.upperBone] = [legRFk.upperRxRad, 0, legRFk.upperRzRad];
  boneEulerXyz[geom.legR.lowerBone] = [legRFk.lowerRxRad, 0, 0];
  boneEulerXyz[geom.legR.footBone] = [legRFk.footRxRad, 0, 0];

  for (const [b, e] of solveAvianNeckSCurve(geom, tuckWeight, neckSleepWeight, beakTuckSide, curPelvisRx, romClampedBones)) {
    boneEulerXyz[b] = e;
  }
  if (geom.hasWings) {
    const wingTuck = 0.14 * tuckWeight + 0.04 * neckSleepWeight;
    const broodFluff = mode === 'brood_incubate' ? 0.08 * tuckWeight : 0;
    boneEulerXyz.wing_L_shoulder = [0.04 * tuckWeight, 0, -(wingTuck + broodFluff)];
    boneEulerXyz.wing_R_shoulder = [0.04 * tuckWeight, 0, wingTuck + broodFluff];
    boneEulerXyz.wing_L_elbow = [0, 0, -0.1 * tuckWeight];
    boneEulerXyz.wing_R_elbow = [0, 0, 0.1 * tuckWeight];
  }

  const contacts = [
    {
      contactId: 'belly_keel',
      boneName: 'torso',
      grounded: tuckWeight >= 0.999,
      weight: tuckWeight,
      targetWorldM: [geom.bellyKeelRestM[0], expectedKeelY, geom.bellyKeelRestM[2]],
      solvedWorldM: bellyKeelWorldM,
      residualM: bellySupportResidualM,
      slipM: 0,
    },
    {
      contactId: 'foot_L_sole',
      boneName: geom.legL.footBone,
      grounded: true,
      weight: 1,
      targetWorldM: [legLFk.soleWorldM[0], groundYM, legLFk.soleWorldM[2]],
      solvedWorldM: legLFk.soleWorldM,
      residualM: legLFk.soleResidualM,
      slipM: 0,
    },
    {
      contactId: 'foot_R_sole',
      boneName: geom.legR.footBone,
      grounded: true,
      weight: 1,
      targetWorldM: [legRFk.soleWorldM[0], groundYM, legRFk.soleWorldM[2]],
      solvedWorldM: legRFk.soleWorldM,
      residualM: legRFk.soleResidualM,
      slipM: 0,
    },
  ];

  return {
    speciesId: geom.speciesId,
    mode,
    stage,
    tuckWeight01: tuckWeight,
    neckSleepWeight01: neckSleepWeight,
    rootDeltaM,
    pelvisRxRad: curPelvisRx,
    boneEulerXyz,
    legLFk,
    legRFk,
    bellyKeelWorldM,
    bellySupportResidualM,
    feetAheadOfChest: Number(legLFk.footAheadOfChest) + Number(legRFk.footAheadOfChest),
    maxVisibleTibiaRatio: Math.max(legLFk.visibleTibiaRatio, legRFk.visibleTibiaRatio),
    maxContactResidualM: Math.max(bellySupportResidualM, legLFk.soleResidualM, legRFk.soleResidualM),
    maxGroundPenetrationM: Math.max(legLFk.groundPenetrationM, legRFk.groundPenetrationM),
    inversionDetected: legLFk.jointInverted || legRFk.jointInverted,
    romClampedBones,
    energyCost,
    contacts,
  };
}

// ============================================================================
// All-Species Posture / Collapse / Death Solver (Exact Port of posture.rs)
// ============================================================================

function addCollapsedLimbs(eulers, topology, fallW, rollSign) {
  if (topology === 'avian') {
    eulers.leg_L_upper = [0.68 * fallW, 0, -0.2 * fallW];
    eulers.leg_L_lower = [-1.45 * fallW, 0, 0];
    eulers.foot_L = [0.35 * fallW, 0, 0];
    eulers.leg_R_upper = [0.72 * fallW, 0, 0.2 * fallW];
    eulers.leg_R_lower = [-1.52 * fallW, 0, 0];
    eulers.foot_R = [0.35 * fallW, 0, 0];
    eulers.wing_L_shoulder = [0.15 * fallW, 0, -0.62 * fallW];
    eulers.wing_R_shoulder = [0.15 * fallW, 0, 0.62 * fallW];
  } else if (topology === 'humanoid') {
    eulers['thigh.L'] = [-0.28 * fallW, 0, -0.18 * fallW];
    eulers['shin.L'] = [0.62 * fallW, 0, 0];
    eulers['foot.L'] = [0.22 * fallW, 0, 0];
    eulers['thigh.R'] = [-0.14 * fallW, 0, 0.14 * fallW];
    eulers['shin.R'] = [0.38 * fallW, 0, 0];
    eulers['foot.R'] = [0.18 * fallW, 0, 0];
    eulers['upperArm.L'] = [-0.35 * fallW, 0, -0.85 * fallW];
    eulers['forearm.L'] = [-0.45 * fallW, 0, 0];
    eulers['upperArm.R'] = [-0.25 * fallW, 0, 0.72 * fallW];
    eulers['forearm.R'] = [-0.38 * fallW, 0, 0];
  } else if (QUADRUPED_TOPOLOGY_SET.has(topology) || topology === 'winged_drake') {
    for (const [side, s] of [['FL', -1], ['FR', 1]]) {
      eulers[`leg_${side}_upper`] = [-0.48 * fallW, 0, (s * 0.16 + rollSign * 0.14) * fallW];
      eulers[`leg_${side}_lower`] = [0.95 * fallW, 0, 0];
      eulers[`foot_${side}`] = [-0.25 * fallW, 0, 0];
    }
    for (const [side, s] of [['BL', -1], ['BR', 1]]) {
      eulers[`leg_${side}_upper`] = [0.42 * fallW, 0, (s * 0.16 + rollSign * 0.14) * fallW];
      eulers[`leg_${side}_lower`] = [-0.92 * fallW, 0, 0];
      eulers[`foot_${side}`] = [0.28 * fallW, 0, 0];
    }
  }
}

export function evaluatePostureV2(resolved, simMs, request = {}) {
  const profile = resolved.postureProfile;
  const species = resolved.species;
  const env = resolved.environment;
  const seed = Number.isFinite(request.variantSeed) ? request.variantSeed : 0;
  const groundY = env.groundYM;
  const rigM = request.rigMetrics ?? null;
  const baseMetrics = species?.bodyMetrics ?? {
    bellyKeelRestYM: 0.45,
    bellyKeelRestZM: 0,
    hipHeightM: 0.85,
    bellyHalfWidthM: 0.2,
    featherOrSoftCompressionM: 0.004,
  };
  const metrics = rigM
    ? {
        ...baseMetrics,
        bellyKeelRestYM: Number.isFinite(rigM.bellyKeelRestYM) ? rigM.bellyKeelRestYM : baseMetrics.bellyKeelRestYM,
        hipHeightM: Number.isFinite(rigM.hipHeightM) ? rigM.hipHeightM : baseMetrics.hipHeightM,
        bellyHalfWidthM: Number.isFinite(rigM.bellyHalfWidthM) ? rigM.bellyHalfWidthM : baseMetrics.bellyHalfWidthM,
      }
    : baseMetrics;

  if (profile.isTerminal) {
    const collapse = request.collapseInput ?? {};
    const dur = Math.max(1, collapse.settleDurationMs ?? 650);
    const elapsed = Number.isFinite(collapse.elapsedMs) ? collapse.elapsedMs : request.postureElapsedMs ?? dur;
    const fallW = smoothstep(Math.min(1, elapsed / dur));
    const impact = isFiniteVec3(collapse.impactDirXz) ? collapse.impactDirXz : [1, 0];
    const dn = Math.hypot(impact[0] ?? 1, impact[1] ?? 0);
    const dx = dn > 1e-4 ? (impact[0] ?? 1) / dn : 1;
    const dz = dn > 1e-4 ? (impact[1] ?? 0) / dn : 0;
    const rollSign = dx >= 0 ? 1 : -1;
    const bodyHalf = Math.max(metrics.bellyHalfWidthM * 0.6, 0.025);
    const targetY = groundY + bodyHalf;
    const dy = (targetY - metrics.hipHeightM) * fallW;
    const rootDeltaM = [dx * 0.1 * fallW, dy, dz * 0.1 * fallW];

    // Terminal death: ZERO breathing, ZERO idle loop, ZERO dependence on simMs once settled!
    const eulers = Object.create(null);
    eulers.pelvis = [dz * 0.3 * fallW, 0, rollSign * 1.48 * fallW];
    eulers.torso = [0.06 * fallW, 0, rollSign * 0.08 * fallW];
    eulers.neck = [0.18 * fallW, -rollSign * 0.14 * fallW, 0];
    eulers.head = [0.12 * fallW, -rollSign * 0.1 * fallW, 0];
    addCollapsedLimbs(eulers, resolved.resolvedTopology, fallW, rollSign);

    const solvedY = metrics.hipHeightM + dy;
    const contacts = [
      {
        contactId: 'ground_terminal_body',
        boneName: 'pelvis',
        grounded: fallW >= 0.999,
        weight: fallW,
        targetWorldM: [rootDeltaM[0], targetY, rootDeltaM[2]],
        solvedWorldM: [rootDeltaM[0], solvedY, rootDeltaM[2]],
        residualM: fallW >= 0.999 ? Math.abs(solvedY - targetY) : 0,
        slipM: 0,
      },
    ];
    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: false,
      isTerminal: true,
      breathAmplitudeRad: 0,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion', 'upper_combat_weapon', 'upper_combat_magic', 'head_look_at', 'additive_breath_recoil'],
      rootDeltaM,
      boneEulerXyz: eulers,
      contacts,
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: fallW >= 0.999 ? 'terminal_still' : 'collapse_fall' }],
      maxContactResidualM: contacts[0].residualM,
      avianMetrics: null,
    };
  }

  if (!profile.isVoluntaryRest) {
    const collapse = request.collapseInput ?? {};
    const dur = Math.max(1, collapse.settleDurationMs ?? 480);
    const elapsed = Number.isFinite(collapse.elapsedMs) ? collapse.elapsedMs : simMs;
    const fallW = smoothstep(Math.min(1, elapsed / dur));
    const impact = Array.isArray(collapse.impactDirXz) ? collapse.impactDirXz : [seed % 2 === 0 ? 1 : -1, 0];
    const dn = Math.hypot(impact[0] ?? 1, impact[1] ?? 0);
    const dx = dn > 1e-4 ? (impact[0] ?? 1) / dn : 1;
    const dz = dn > 1e-4 ? (impact[1] ?? 0) / dn : 0;
    const rollSign = dx >= 0 ? 1 : -1;
    const bodyHalf = Math.max(metrics.bellyHalfWidthM * 0.65, 0.03);
    const targetY = groundY + bodyHalf;
    const dy = (targetY - metrics.hipHeightM) * fallW;
    const rootDeltaM = [dx * 0.08 * fallW, dy, dz * 0.08 * fallW];
    const breath = Math.sin((simMs / 1000) * 0.65 * TAU) * (profile.breathAmplitudeRad ?? 0.01);

    const eulers = Object.create(null);
    eulers.pelvis = [dz * 0.35 * fallW, 0, rollSign * 1.18 * fallW];
    eulers.torso = [0.12 * fallW + breath, 0, rollSign * 0.14 * fallW];
    eulers.neck = [0.22 * fallW, -rollSign * 0.18 * fallW, 0];
    eulers.head = [0.14 * fallW, -rollSign * 0.12 * fallW, 0];
    addCollapsedLimbs(eulers, resolved.resolvedTopology, fallW, rollSign);
    const solvedY = metrics.hipHeightM + dy;
    const contacts = [
      {
        contactId: 'ground_impact_body',
        boneName: 'pelvis',
        grounded: fallW >= 0.999,
        weight: fallW,
        targetWorldM: [rootDeltaM[0], targetY, rootDeltaM[2]],
        solvedWorldM: [rootDeltaM[0], solvedY, rootDeltaM[2]],
        residualM: fallW >= 0.999 ? Math.abs(solvedY - targetY) : 0,
        slipM: 0,
      },
    ];
    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: false,
      isTerminal: false,
      breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.01,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion', 'upper_combat_weapon', 'upper_combat_magic'],
      rootDeltaM,
      boneEulerXyz: eulers,
      contacts,
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: fallW >= 0.999 ? 'ground_settle' : 'buckle' }],
      maxContactResidualM: contacts[0].residualM,
      avianMetrics: null,
    };
  }

  // Avian postures -> exact avian.rs solver
  if (profile.id === 'avian_tucked_rest' || profile.id === 'avian_perch_sleep' || profile.id === 'avian_water_float_rest') {
    const mode =
      profile.id === 'avian_perch_sleep'
        ? 'perch_sleep'
        : profile.id === 'avian_water_float_rest'
          ? 'water_float_rest'
          : request.avianMode ?? 'ground_brood_tuck';
    const perchTarget = env.anchorTargets.find((t) => t.anchorId === 'perch');
    const stage = request.stage ?? (resolved.restIntent === 'sleep' ? 'deep_sleep' : 'tucked_rest');
    const progress = Number.isFinite(request.stageProgress01)
      ? request.stageProgress01
      : clamp(simMs / 800, 0, 1);
    const sol = solveAvianTuckV2(species, {
      mode,
      stage,
      stageProgress01: progress,
      groundYM: groundY,
      perchYM: perchTarget ? perchTarget.positionM[1] : groundY + 0.85,
      waterSurfaceYM: groundY + env.waterDepthM,
      beakTuckSide: seed % 2 === 0 ? 'right' : 'left',
      breathPhaseRad: (simMs / 1000) * 0.52 * TAU,
      restIntent: resolved.restIntent,
      rigMetrics: rigM,
    });
    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: true,
      isTerminal: false,
      breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.014,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion'],
      rootDeltaM: sol.rootDeltaM,
      boneEulerXyz: sol.boneEulerXyz,
      contacts: sol.contacts,
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: sol.stage }],
      maxContactResidualM: sol.maxContactResidualM,
      inversionDetected: sol.inversionDetected,
      romClampedBones: sol.romClampedBones,
      avianMetrics: sol,
    };
  }

  if (profile.id === 'equine_standing_rest') {
    const settleW = smoothstep(Math.min(1, simMs / 900));
    const breath = Math.sin((simMs / 1000) * 0.35 * TAU) * (profile.breathAmplitudeRad ?? 0.015);
    const rootDeltaM = [0, -0.008 * settleW, 0];
    const cockedRightHind = seed % 2 === 0;
    const eulers = Object.create(null);
    eulers.pelvis = [0.015 * settleW, 0, 0];
    eulers.spine = [0.01 * settleW + breath * 0.5, 0, 0];
    eulers.torso = [0.01 * settleW + breath, 0, 0];
    eulers.neck = [0.34 * settleW, 0, 0];
    eulers.neck_0 = [0.22 * settleW, 0, 0];
    eulers.neck_1 = [0.16 * settleW, 0, 0];
    eulers.head = [0.18 * settleW + breath * 0.6, 0, 0];
    eulers.ear_L = [0.08 * settleW, -0.18 * settleW, -0.28 * settleW];
    eulers.ear_R = [0.08 * settleW, 0.18 * settleW, 0.28 * settleW];

    for (const side of ['FL', 'FR']) {
      eulers[`leg_${side}_upper`] = [0.02 * settleW, 0, 0];
      eulers[`leg_${side}_lower`] = [0.03 * settleW, 0, 0];
      eulers[`foot_${side}`] = [-0.05 * settleW, 0, 0];
    }
    const loadedHind = cockedRightHind ? 'BL' : 'BR';
    const cockedHind = cockedRightHind ? 'BR' : 'BL';
    eulers[`leg_${loadedHind}_upper`] = [0.02 * settleW, 0, 0];
    eulers[`leg_${loadedHind}_lower`] = [-0.04 * settleW, 0, 0];
    eulers[`foot_${loadedHind}`] = [0.02 * settleW, 0, 0];
    eulers[`leg_${cockedHind}_upper`] = [0.14 * settleW, 0, 0];
    eulers[`leg_${cockedHind}_lower`] = [-0.28 * settleW, 0, 0];
    eulers[`foot_${cockedHind}`] = [0.36 * settleW, 0, 0];

    const contacts = [
      ['FL', -0.21, 0.38, true],
      ['FR', 0.21, 0.38, true],
      ['BL', -0.22, -0.44, !cockedRightHind],
      ['BR', 0.22, -0.44, cockedRightHind],
    ].map(([id, x, z, loaded]) => ({
      contactId: `foot_${id}_sole`,
      boneName: `foot_${id}`,
      grounded: true,
      weight: loaded ? 1 : 0.25,
      targetWorldM: [x, groundY, z],
      solvedWorldM: [x, groundY, z],
      residualM: 0,
      slipM: 0,
    }));

    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: true,
      isTerminal: false,
      breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.015,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion'],
      rootDeltaM,
      boneEulerXyz: eulers,
      contacts,
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: 'standing_doze' }],
      maxContactResidualM: 0,
      avianMetrics: null,
    };
  }

  if (profile.id === 'equine_deep_sleep') {
    const settleW = smoothstep(Math.min(1, simMs / 1400));
    const breath = Math.sin((simMs / 1000) * 0.28 * TAU) * (profile.breathAmplitudeRad ?? 0.014);
    const dy = (groundY + metrics.featherOrSoftCompressionM - metrics.bellyKeelRestYM) * settleW;
    const rootDeltaM = [0, dy, 0];
    const tuckSide = seed % 2 === 0 ? 1 : -1;
    const eulers = Object.create(null);
    eulers.pelvis = [0.04 * settleW, 0, tuckSide * 0.1 * settleW];
    eulers.spine = [0.03 * settleW + breath * 0.4, tuckSide * 0.06 * settleW, 0];
    eulers.torso = [0.02 * settleW + breath, tuckSide * 0.05 * settleW, 0];
    eulers.neck = [0.58 * settleW, tuckSide * 0.12 * settleW, 0];
    eulers.neck_0 = [0.34 * settleW, tuckSide * 0.06 * settleW, 0];
    eulers.neck_1 = [0.24 * settleW, tuckSide * 0.06 * settleW, 0];
    eulers.head = [0.22 * settleW, 0, 0];
    for (const [side, s] of [['FL', -1], ['FR', 1]]) {
      eulers[`leg_${side}_upper`] = [-0.72 * settleW, 0, s * 0.1 * settleW];
      eulers[`leg_${side}_lower`] = [1.62 * settleW, 0, 0];
      eulers[`foot_${side}`] = [-0.45 * settleW, 0, 0];
    }
    for (const side of ['BL', 'BR']) {
      eulers[`leg_${side}_upper`] = [0.52 * settleW, 0, tuckSide * 0.18 * settleW];
      eulers[`leg_${side}_lower`] = [-1.38 * settleW, 0, 0];
      eulers[`foot_${side}`] = [0.52 * settleW, 0, 0];
    }
    const keelY = metrics.bellyKeelRestYM + dy;
    const targetY = groundY + metrics.featherOrSoftCompressionM;
    const residual = settleW >= 0.999 ? Math.abs(keelY - targetY) : 0;
    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: true,
      isTerminal: false,
      breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.014,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion'],
      rootDeltaM,
      boneEulerXyz: eulers,
      contacts: [
        {
          contactId: 'sternum',
          boneName: 'torso',
          grounded: settleW >= 0.999,
          weight: settleW,
          targetWorldM: [0, targetY, metrics.bellyKeelRestZM],
          solvedWorldM: [0, keelY, metrics.bellyKeelRestZM],
          residualM: residual,
          slipM: 0,
        },
      ],
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: 'deep_sleep' }],
      maxContactResidualM: residual,
      avianMetrics: null,
    };
  }

  if (profile.id === 'ruminant_sternal_rest') {
    const settleW = smoothstep(Math.min(1, simMs / 1100));
    const sleepW = resolved.restIntent === 'sleep' ? settleW : 0;
    const breath = Math.sin((simMs / 1000) * 0.42 * TAU) * (profile.breathAmplitudeRad ?? 0.016);
    const restClearanceY = rigM ? Math.max(0.07, metrics.bellyKeelRestYM * 0.36) : metrics.featherOrSoftCompressionM;
    const dy = (groundY + restClearanceY - metrics.bellyKeelRestYM) * settleW;
    const rootDeltaM = [0, dy, 0];
    const hindSide = seed % 2 === 0 ? 1 : -1;
    const eulers = Object.create(null);
    eulers.pelvis = [0.03 * settleW, 0, hindSide * 0.06 * settleW];
    eulers.spine = [0.03 * settleW + breath * 0.4, hindSide * 0.08 * sleepW, 0];
    eulers.torso = [0.03 * settleW + breath, 0, 0];
    const neckRx = 0.08 * settleW + 0.30 * sleepW;
    const neckRy = hindSide * 0.56 * sleepW;
    eulers.neck = [neckRx, neckRy, 0];
    eulers.neck_0 = [neckRx, neckRy, 0];
    eulers.head = [-0.06 * settleW + 0.22 * sleepW, hindSide * 0.32 * sleepW, 0];
    // Fold forelegs cleanly tucked back underneath the sternum within rig_topologies carpus ROM [0, 1.85].
    for (const [side, s] of [['FL', -1], ['FR', 1]]) {
      eulers[`leg_${side}_upper`] = [-1.02 * settleW, 0, s * 0.12 * settleW];
      eulers[`leg_${side}_lower`] = [1.82 * settleW, 0, 0];
      eulers[`foot_${side}`] = [-0.78 * settleW, 0, 0];
    }
    eulers.leg_BL_upper = [-0.82 * settleW, hindSide * 0.12 * settleW, -0.22 * settleW + hindSide * 0.08 * settleW];
    eulers.leg_BL_lower = [-0.88 * settleW, 0, 0];
    eulers.foot_BL = [0.72 * settleW, 0, 0];
    eulers.leg_BR_upper = [-0.80 * settleW, hindSide * 0.12 * settleW, 0.22 * settleW + hindSide * 0.08 * settleW];
    eulers.leg_BR_lower = [-0.86 * settleW, 0, 0];
    eulers.foot_BR = [0.70 * settleW, 0, 0];

    const keelY = metrics.bellyKeelRestYM + dy;
    const targetY = groundY + restClearanceY;
    const residual = settleW >= 0.999 ? Math.abs(keelY - targetY) : 0;
    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: true,
      isTerminal: false,
      breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.016,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion'],
      rootDeltaM,
      boneEulerXyz: eulers,
      contacts: [
        {
          contactId: 'sternum',
          boneName: 'torso',
          grounded: settleW >= 0.999,
          weight: settleW,
          targetWorldM: [0, targetY, metrics.bellyKeelRestZM],
          solvedWorldM: [0, keelY, metrics.bellyKeelRestZM],
          residualM: residual,
          slipM: 0,
        },
      ],
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: sleepW > 0.5 ? 'sleep' : 'sternal_rest' }],
      maxContactResidualM: residual,
      avianMetrics: null,
    };
  }

  if (profile.id === 'canid_curled_rest') {
    const settleW = smoothstep(Math.min(1, simMs / 950));
    const isCurledSleep = resolved.restIntent === 'sleep';
    const isFeline = species?.speciesId === 'cat' || /(?:feline|tabby|kitten|lion|tiger|leopard|panther|lynx|bobcat|wildcat|catfolk)|(?:^|_)cat(?:_|$)/i.test(String(resolved.speciesId ?? ''));
    const curlW = isCurledSleep ? settleW : 0;
    const curlSide = seed % 2 === 0 ? 1 : -1;
    const breath = Math.sin((simMs / 1000) * 0.48 * TAU) * (profile.breathAmplitudeRad ?? 0.018);
    const restClearanceY = rigM ? Math.max(0.03, metrics.bellyKeelRestYM * 0.16) : metrics.featherOrSoftCompressionM;
    const dy = (groundY + restClearanceY - metrics.bellyKeelRestYM) * settleW;
    const rootDeltaM = [0, dy, 0];
    const eulers = Object.create(null);
    eulers.pelvis = [0.03 * settleW, curlSide * 0.16 * curlW, curlSide * 0.06 * curlW];
    eulers.spine = [0.05 * settleW + breath * 0.5, curlSide * 0.28 * curlW, 0];
    eulers.torso = [0.04 * settleW + breath, curlSide * 0.24 * curlW, 0];
    eulers.neck = [0.16 * settleW + 0.24 * curlW, curlSide * 0.32 * curlW, 0];
    eulers.neck_0 = [0.16 * settleW + 0.24 * curlW, curlSide * 0.32 * curlW, 0];
    eulers.head = [0.04 * settleW + 0.18 * curlW, curlSide * 0.26 * curlW, -curlSide * 0.08 * curlW];
    // Natural sphinx/curled sleep for dogs/wolves (flat forelegs on y=0, zero '<' jackknife),
    // and authentic tucked sternal loaf for resting felines (leg_FL_lower > 1.0 rad tucked under chest!).
    const [foreUpperRx, foreLowerRx, foreFootRx] = isFeline && !isCurledSleep
      ? [-1.18 * settleW, 2.26 * settleW, -0.82 * settleW]
      : [-1.46 * settleW, 0.08 * settleW, 1.32 * settleW];
    for (const [side, s] of [['FL', -1], ['FR', 1]]) {
      eulers[`leg_${side}_upper`] = [foreUpperRx, 0, s * 0.14 * settleW];
      eulers[`leg_${side}_lower`] = [foreLowerRx, 0, 0];
      eulers[`foot_${side}`] = [clamp(foreFootRx, -0.66, 1.34), 0, 0];
    }
    const [hindUpperRx, hindLowerRx, hindFootRx] = isFeline && !isCurledSleep
      ? [-0.64 * settleW, -1.08 * settleW, 1.02 * settleW]
      : [-1.32 * settleW, -0.22 * settleW, 1.22 * settleW];
    for (const [side, s] of [['BL', -1], ['BR', 1]]) {
      eulers[`leg_${side}_upper`] = [hindUpperRx, 0, s * 0.24 * settleW + curlSide * 0.08 * curlW];
      eulers[`leg_${side}_lower`] = [hindLowerRx, 0, 0];
      eulers[`foot_${side}`] = [hindFootRx, 0, 0];
    }
    const tailWrap = isCurledSleep ? 0.55 * curlW : isFeline ? 0.38 * settleW : 0.22 * settleW;
    eulers.tail_0 = [-0.1 * settleW, curlSide * tailWrap, 0];
    eulers.tail_1 = [0, curlSide * tailWrap * 1.15, 0];
    eulers.tail_2 = [0, curlSide * tailWrap * 1.25, 0];
    const keelY = metrics.bellyKeelRestYM + dy;
    const targetY = groundY + restClearanceY;
    const residual = settleW >= 0.999 ? Math.abs(keelY - targetY) : 0;
    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: true,
      isTerminal: false,
      breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.018,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion'],
      rootDeltaM,
      boneEulerXyz: eulers,
      contacts: [
        {
          contactId: 'chest_belly',
          boneName: 'torso',
          grounded: settleW >= 0.999,
          weight: settleW,
          targetWorldM: [0, targetY, metrics.bellyKeelRestZM],
          solvedWorldM: [0, keelY, metrics.bellyKeelRestZM],
          residualM: residual,
          slipM: 0,
        },
      ],
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: isCurledSleep ? 'curled_sleep' : isFeline ? 'loaf' : 'sphinx' }],
      maxContactResidualM: residual,
      avianMetrics: null,
    };
  }

  if (profile.id === 'swine_bear_sternal_rest') {
    const settleW = smoothstep(Math.min(1, simMs / 1200));
    const breath = Math.sin((simMs / 1000) * 0.38 * TAU) * (profile.breathAmplitudeRad ?? 0.016);
    const restClearanceY = rigM ? Math.max(0.07, metrics.bellyKeelRestYM * 0.36) : metrics.featherOrSoftCompressionM;
    const dy = (groundY + restClearanceY - metrics.bellyKeelRestYM) * settleW;
    const rootDeltaM = [0, dy, 0];
    const tilt = resolved.restIntent === 'sleep' ? 0.12 * settleW : 0.04 * settleW;
    const eulers = Object.create(null);
    eulers.pelvis = [0.03 * settleW, 0, tilt];
    eulers.spine = [0.04 * settleW + breath * 0.5, 0, 0];
    eulers.torso = [0.04 * settleW + breath, 0, 0];
    eulers.neck = [0.22 * settleW, 0, 0];
    eulers.head = [0.14 * settleW, 0, 0];
    for (const [side, s] of [['FL', -1], ['FR', 1]]) {
      eulers[`leg_${side}_upper`] = [-1.42 * settleW, 0, s * 0.16 * settleW];
      eulers[`leg_${side}_lower`] = [0.10 * settleW, 0, 0];
      eulers[`foot_${side}`] = [1.26 * settleW, 0, 0];
    }
    for (const [side, s] of [['BL', -1], ['BR', 1]]) {
      eulers[`leg_${side}_upper`] = [-1.26 * settleW, 0, s * 0.22 * settleW];
      eulers[`leg_${side}_lower`] = [-0.22 * settleW, 0, 0];
      eulers[`foot_${side}`] = [1.16 * settleW, 0, 0];
    }
    const keelY = metrics.bellyKeelRestYM + dy;
    const targetY = groundY + restClearanceY;
    const residual = settleW >= 0.999 ? Math.abs(keelY - targetY) : 0;
    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: true,
      isTerminal: false,
      breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.016,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion'],
      rootDeltaM,
      boneEulerXyz: eulers,
      contacts: [
        {
          contactId: 'sternum',
          boneName: 'torso',
          grounded: settleW >= 0.999,
          weight: settleW,
          targetWorldM: [0, targetY, metrics.bellyKeelRestZM],
          solvedWorldM: [0, keelY, metrics.bellyKeelRestZM],
          residualM: residual,
          slipM: 0,
        },
      ],
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: 'sternal_rest' }],
      maxContactResidualM: residual,
      avianMetrics: null,
    };
  }

  if (profile.id === 'humanoid_seated_rest') {
    const settleW = smoothstep(Math.min(1, simMs / 800));
    const breath = Math.sin((simMs / 1000) * 0.3 * TAU) * (profile.breathAmplitudeRad ?? 0.012);
    const seatAnchor = env.anchorTargets.find((t) => t.anchorId === 'seat');
    const seatY = seatAnchor ? seatAnchor.positionM[1] : groundY + 0.48;
    const dy = (seatY - metrics.hipHeightM) * settleW;
    const rootDeltaM = [0, dy, 0];
    const eulers = Object.create(null);
    eulers.pelvis = [0.04 * settleW, 0, 0];
    eulers.spine = [-0.02 * settleW + breath * 0.4, 0, 0];
    eulers.chest = [breath, 0, 0];
    eulers.torso = [breath, 0, 0];
    eulers.neck = [0.02 * settleW, 0, 0];
    eulers.head = [0, 0, 0];
    for (const side of ['L', 'R']) {
      eulers[`thigh.${side}`] = [-1.48 * settleW, 0, 0];
      eulers[`shin.${side}`] = [1.48 * settleW, 0, 0];
      eulers[`foot.${side}`] = [0, 0, 0];
      eulers[`leg_${side}_upper`] = [-1.48 * settleW, 0, 0];
      eulers[`leg_${side}_lower`] = [1.48 * settleW, 0, 0];
      eulers[`foot_${side}`] = [0, 0, 0];
    }
    const hipY = metrics.hipHeightM + dy;
    const residual = settleW >= 0.999 ? Math.abs(hipY - seatY) : 0;
    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: true,
      isTerminal: false,
      breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.012,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion'],
      rootDeltaM,
      boneEulerXyz: eulers,
      contacts: [
        { contactId: 'seat', boneName: 'pelvis', grounded: settleW >= 0.999, weight: settleW, targetWorldM: [0, seatY, 0], solvedWorldM: [0, hipY, 0], residualM: residual, slipM: 0 },
        { contactId: 'foot_L_sole', boneName: 'foot.L', grounded: true, weight: 1, targetWorldM: [-0.105, groundY, 0.42 * settleW], solvedWorldM: [-0.105, groundY, 0.42 * settleW], residualM: 0, slipM: 0 },
        { contactId: 'foot_R_sole', boneName: 'foot.R', grounded: true, weight: 1, targetWorldM: [0.105, groundY, 0.42 * settleW], solvedWorldM: [0.105, groundY, 0.42 * settleW], residualM: 0, slipM: 0 },
      ],
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: 'seated_rest' }],
      maxContactResidualM: residual,
      avianMetrics: null,
    };
  }

  if (profile.id === 'humanoid_bed_sleep') {
    const settleW = smoothstep(Math.min(1, simMs / 1100));
    const breath = Math.sin((simMs / 1000) * 0.26 * TAU) * (profile.breathAmplitudeRad ?? 0.012);
    const backAnchor = env.anchorTargets.find((t) => t.anchorId === 'back');
    const supineOffsetY = rigM
      ? Math.max(0.05, Math.min(0.28, Math.max(metrics.bellyHalfWidthM * 0.58, metrics.hipHeightM * 0.20)))
      : 0.14;
    const bedY = backAnchor ? backAnchor.positionM[1] : groundY + supineOffsetY;
    const dy = (bedY - metrics.hipHeightM) * settleW;
    const rootDeltaM = [0, dy, 0];
    const eulers = Object.create(null);
    eulers.pelvis = [-1.52 * settleW, 0, 0];
    eulers.spine = [breath * 0.5, 0, 0];
    eulers.chest = [breath, 0, 0];
    eulers.torso = [breath, 0, 0];
    eulers.neck = [0.08 * settleW, 0.12 * settleW, 0];
    eulers.head = [0.05 * settleW, 0.1 * settleW, 0];
    for (const side of ['L', 'R']) {
      eulers[`thigh.${side}`] = [-0.28 * settleW, 0, 0];
      eulers[`shin.${side}`] = [0.52 * settleW, 0, 0];
      eulers[`foot.${side}`] = [0.18 * settleW, 0, 0];
      eulers[`leg_${side}_upper`] = [-0.28 * settleW, 0, 0];
      eulers[`leg_${side}_lower`] = [0.52 * settleW, 0, 0];
      eulers[`foot_${side}`] = [0.18 * settleW, 0, 0];
      eulers[`upperArm.${side}`] = [-0.18 * settleW, 0, (side === 'L' ? -0.18 : 0.18) * settleW];
      eulers[`forearm.${side}`] = [-0.48 * settleW, 0, 0];
      eulers[`arm_${side}_upper`] = [-0.18 * settleW, 0, (side === 'L' ? -0.18 : 0.18) * settleW];
      eulers[`arm_${side}_lower`] = [-0.48 * settleW, 0, 0];
    }
    const solvedY = metrics.hipHeightM + dy;
    const residual = settleW >= 0.999 ? Math.abs(solvedY - bedY) : 0;
    return {
      profileId: profile.id,
      activityId: profile.activityId,
      isVoluntaryRest: true,
      isTerminal: false,
      breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.012,
      suppressedLayers: profile.suppressedLayers ?? ['base_locomotion'],
      rootDeltaM,
      boneEulerXyz: eulers,
      contacts: [
        { contactId: 'back', boneName: 'chest', grounded: settleW >= 0.999, weight: settleW, targetWorldM: [0, bedY, 0], solvedWorldM: [0, solvedY, 0], residualM: residual, slipM: 0 },
      ],
      events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: 'deep_sleep' }],
      maxContactResidualM: residual,
      avianMetrics: null,
    };
  }

  // Nonstandard rests (serpentine, aquatic, arachnid, winged_drake, slime_amorphous)
  const settleW = smoothstep(Math.min(1, simMs / 900));
  const breath = Math.sin((simMs / 1000) * 0.35 * TAU) * (profile.breathAmplitudeRad ?? 0.012);
  const nonStdClearance = rigM && resolved.resolvedTopology === 'winged_drake'
    ? Math.max(0.08, metrics.bellyKeelRestYM * 0.26)
    : rigM && resolved.resolvedTopology === 'arachnid'
      ? Math.max(0.04, metrics.bellyKeelRestYM * 0.72)
      : metrics.featherOrSoftCompressionM;
  const dy = (groundY + nonStdClearance - metrics.bellyKeelRestYM) * settleW;
  const rootDeltaM = [0, dy, 0];
  const eulers = Object.create(null);
  eulers.pelvis = [0, 0, 0];
  eulers.torso = [breath, 0, 0];
  if (resolved.resolvedTopology === 'serpentine') {
    eulers.spine = [0, 0.72 * settleW, 0];
    eulers.tail_0 = [0, 0.85 * settleW, 0];
    eulers.tail_1 = [0, 0.95 * settleW, 0];
  } else if (resolved.resolvedTopology === 'winged_drake') {
    eulers.wing_L_shoulder = [0.08 * settleW, 0.15 * settleW, -0.35 * settleW];
    eulers.wing_R_shoulder = [0.08 * settleW, -0.15 * settleW, 0.35 * settleW];
    eulers.neck = [0.22 * settleW, 0, 0];
    eulers.neck_0 = [0.18 * settleW, 0, 0];
    eulers.head = [0.14 * settleW, 0, 0];
    // Support BOTH bipedal wyvern/drake rigs (leg_L/R) AND 4-legged dragon rigs (leg_FL/FR/BL/BR)
    for (const side of ['L', 'R']) {
      eulers[`leg_${side}_upper`] = [1.02 * settleW, 0, 0];
      eulers[`leg_${side}_lower`] = [-1.72 * settleW, 0, 0];
      eulers[`foot_${side}`] = [0.72 * settleW, 0, 0];
    }
    for (const [side, s] of [['FL', -1], ['FR', 1]]) {
      eulers[`leg_${side}_upper`] = [-1.44 * settleW, 0, s * 0.14 * settleW];
      eulers[`leg_${side}_lower`] = [0.08 * settleW, 0, 0];
      eulers[`foot_${side}`] = [1.26 * settleW, 0, 0];
    }
    for (const [side, s] of [['BL', -1], ['BR', 1]]) {
      eulers[`leg_${side}_upper`] = [-1.36 * settleW, 0, s * 0.22 * settleW];
      eulers[`leg_${side}_lower`] = [-0.16 * settleW, 0, 0];
      eulers[`foot_${side}`] = [1.20 * settleW, 0, 0];
    }
  } else if (resolved.resolvedTopology === 'arachnid') {
    // Support 4-leg (FL/FR/BL/BR), 6-leg (L1..3/R1..3), and 8-leg (L_1..4/R_1..4, ML1..2/MR1..2) rigs
    // with upward-safe leg curl (s * rz > 0) so arachnid legs fold softly without plunging below y=0.
    const arachnidLegs = [
      ['leg_FL', -1], ['leg_FR', 1], ['leg_BL', -1], ['leg_BR', 1],
      ['leg_ML1', -1], ['leg_MR1', 1], ['leg_ML2', -1], ['leg_MR2', 1],
      ['leg_L1', -1], ['leg_R1', 1], ['leg_L2', -1], ['leg_R2', 1], ['leg_L3', -1], ['leg_R3', 1],
      ['leg_L_1', -1], ['leg_R_1', 1], ['leg_L_2', -1], ['leg_R_2', 1],
      ['leg_L_3', -1], ['leg_R_3', 1], ['leg_L_4', -1], ['leg_R_4', 1],
    ];
    for (const [prefix, s] of arachnidLegs) {
      eulers[`${prefix}_upper`] = [0.06 * settleW, 0, s * 0.28 * settleW];
      eulers[`${prefix}_lower`] = [0.46 * settleW, 0, 0];
    }
  } else if (resolved.resolvedTopology === 'aquatic') {
    for (const [side, s] of [['FL', -1], ['FR', 1]]) {
      eulers[`leg_${side}_upper`] = [-0.65 * settleW, 0, s * 0.18 * settleW];
      eulers[`leg_${side}_lower`] = [0.58 * settleW, 0, 0];
    }
    for (const [side, s] of [['BL', -1], ['BR', 1]]) {
      eulers[`leg_${side}_upper`] = [-0.55 * settleW, 0, s * 0.24 * settleW];
      eulers[`leg_${side}_lower`] = [-0.82 * settleW, 0, 0];
    }
  }
  const solvedY = metrics.bellyKeelRestYM + dy;
  const targetY = groundY + nonStdClearance;
  const residual = settleW >= 0.999 ? Math.abs(solvedY - targetY) : 0;
  return {
    profileId: profile.id,
    activityId: profile.activityId,
    isVoluntaryRest: true,
    isTerminal: false,
    breathAmplitudeRad: profile.breathAmplitudeRad ?? 0.012,
    suppressedLayers: profile.suppressedLayers ?? ['base_locomotion'],
    rootDeltaM,
    boneEulerXyz: eulers,
    contacts: [
      { contactId: profile.supports?.[0]?.id ?? 'body_support', boneName: 'pelvis', grounded: settleW >= 0.999, weight: settleW, targetWorldM: [0, targetY, 0], solvedWorldM: [0, solvedY, 0], residualM: residual, slipM: 0 },
    ],
    events: [{ kind: 'posture_stage', simMs, channel: profile.id, payload: 'rest' }],
    maxContactResidualM: residual,
    avianMetrics: null,
  };
}

// ============================================================================
// Quadruped & Biped Locomotion / StrideClock (Exact Port of gait.rs + stride.rs)
// ============================================================================

export function createStrideClockV2(initialGait = 'walk', initialLead = 'L', presentationMode = PRESENTATION_MODES.REAL_MOVE) {
  return {
    cycle: 0,
    phase: 0,
    smoothedSpeedMps: 0,
    activeGait: initialGait,
    fromGait: null,
    gaitBlend: 1,
    activeLead: initialLead === 'R' ? 'R' : 'L',
    fromLead: null,
    pendingLead: null,
    leadBlend: 1,
    stopState: 'stopped',
    stopSettleProgress: 1,
    treadmillBeltM: 0,
    totalTravelM: 0,
    presentationMode,
    lastSimMs: null,
  };
}

function circularPhaseDistance(a, b) {
  const d = (((b - a) % 1) + 1) % 1;
  return Math.min(d, 1 - d);
}

function circularPhaseMix(a, b, t) {
  const delta = b - a;
  const shortest = delta - Math.round(delta);
  const raw = a + shortest * clamp(t, 0, 1);
  return raw - Math.floor(raw);
}

function selectGaitWithHysteresis(profile, currentGait, froude, requestedGait) {
  const gaits = profile?.gaits ?? {};
  if (requestedGait && hasOwn(gaits, requestedGait)) return requestedGait;
  const ft = profile?.froudeTransitions;
  if (!ft) return hasOwn(gaits, currentGait) ? currentGait : Object.keys(gaits)[0] ?? 'walk';
  const fastKey = hasOwn(gaits, 'gallop') ? 'gallop' : hasOwn(gaits, 'rotary_gallop') ? 'rotary_gallop' : hasOwn(gaits, 'run') ? 'run' : 'walk';
  const hasCanter = hasOwn(gaits, 'canter');
  const hasTrot = hasOwn(gaits, 'trot');

  if (!hasTrot && !hasCanter) {
    if (currentGait === fastKey) return froude < (ft.runToWalkDown ?? 0.5) ? 'walk' : fastKey;
    return froude >= (ft.walkToRunUp ?? 0.65) ? fastKey : 'walk';
  }
  if (currentGait === 'walk') {
    if (froude >= (ft.canterToGallopUp ?? 3.0)) return fastKey;
    if (hasCanter && froude >= (ft.trotToCanterUp ?? 1.55)) return 'canter';
    if (hasTrot && froude >= (ft.walkToTrotUp ?? 0.45)) return 'trot';
    return 'walk';
  }
  if (currentGait === 'trot') {
    if (froude < (ft.trotToWalkDown ?? 0.32)) return 'walk';
    if (froude >= (ft.canterToGallopUp ?? 3.0)) return fastKey;
    if (hasCanter && froude >= (ft.trotToCanterUp ?? 1.55)) return 'canter';
    return 'trot';
  }
  if (currentGait === 'canter') {
    if (froude < (ft.trotToWalkDown ?? 0.32)) return 'walk';
    if (froude < (ft.canterToTrotDown ?? 1.2)) return hasTrot ? 'trot' : 'walk';
    if (froude >= (ft.canterToGallopUp ?? 3.0)) return fastKey;
    return 'canter';
  }
  if (froude < (ft.trotToWalkDown ?? 0.32)) return 'walk';
  if (froude < (ft.canterToTrotDown ?? 1.2)) return hasTrot ? 'trot' : 'walk';
  if (froude < (ft.gallopToCanterDown ?? 2.4)) return hasCanter ? 'canter' : hasTrot ? 'trot' : 'walk';
  return fastKey;
}

function getGaitSpecWithLead(profile, gaitKey, lead) {
  const spec = profile?.gaits?.[gaitKey] ?? profile?.gaits?.walk ?? Object.values(profile?.gaits ?? {})[0];
  if (!spec) return null;
  if (lead === 'R' && spec.phaseOffsetsRightLead) {
    return { ...spec, phaseOffsets: spec.phaseOffsetsRightLead };
  }
  if (spec.phaseOffsetsLeftLead) {
    return { ...spec, phaseOffsets: spec.phaseOffsetsLeftLead };
  }
  const rawOffsets = spec.phaseOffsets ?? {};
  if (lead === 'R' && hasOwn(rawOffsets, 'FL') && hasOwn(rawOffsets, 'FR')) {
    return {
      ...spec,
      phaseOffsets: {
        FL: rawOffsets.FR,
        FR: rawOffsets.FL,
        BL: rawOffsets.BR,
        BR: rawOffsets.BL,
      },
    };
  }
  return spec;
}

export function stepGaitV2(profile, clock, dtSec, options = {}) {
  const dt = Math.max(0, Number.isFinite(dtSec) ? dtSec : 0);
  const mode = options.presentationMode ?? clock.presentationMode ?? PRESENTATION_MODES.REAL_MOVE;
  clock.presentationMode = mode;

  const legLen = Math.max(0.05, profile?.legLengthM ?? 0.5);
  const targetGaitReq = options.requestedGait ?? null;
  const requestedSpec = targetGaitReq ? profile?.gaits?.[targetGaitReq] : null;
  const defaultSpeed = Number.isFinite(requestedSpec?.nominalSpeedMps)
    ? requestedSpec.nominalSpeedMps
    : requestedSpec?.speedRangeMps
      ? (requestedSpec.speedRangeMps[0] + requestedSpec.speedRangeMps[1]) * 0.5
      : (profile?.gaits?.walk?.nominalSpeedMps ?? 1.2);
  const rawSpeed = Number.isFinite(options.speedMps) ? options.speedMps : defaultSpeed;

  const tau = rawSpeed >= clock.smoothedSpeedMps ? (profile?.clockTuning?.accelTauS ?? 0.18) : (profile?.clockTuning?.decelTauS ?? 0.15);
  const alpha = dt > 0 ? 1 - Math.exp(-dt / tau) : 1;
  clock.smoothedSpeedMps = options.snapSpeed ? rawSpeed : mix(clock.smoothedSpeedMps, rawSpeed, alpha);

  const froude = (clock.smoothedSpeedMps * clock.smoothedSpeedMps) / (GRAVITY_MPS2 * legLen);
  const targetGait = selectGaitWithHysteresis(profile, clock.activeGait, froude, targetGaitReq);
  if (targetGait !== clock.activeGait) {
    if (dt === 0 || options.snapSpeed || clock.lastSimMs === null) {
      clock.fromGait = null;
      clock.activeGait = targetGait;
      clock.gaitBlend = 1;
    } else {
      clock.fromGait = clock.activeGait;
      clock.activeGait = targetGait;
      clock.gaitBlend = 0;
    }
  } else if (clock.gaitBlend < 1 && dt > 0) {
    clock.gaitBlend = Math.min(1, clock.gaitBlend + dt / (profile?.clockTuning?.gaitBlendTauS ?? 0.16));
    if (clock.gaitBlend >= 1) clock.fromGait = null;
  }
  clock.lastSimMs = (clock.lastSimMs ?? 0) + Math.round(dt * 1000);

  const desiredLead = options.lead === 'R' ? 'R' : options.lead === 'L' ? 'L' : clock.activeLead;
  if (desiredLead !== clock.activeLead) {
    clock.fromLead = clock.activeLead;
    clock.activeLead = desiredLead;
    clock.leadBlend = options.immediateLead ? 1 : 0;
  } else if (clock.leadBlend < 1 && dt > 0) {
    clock.leadBlend = Math.min(1, clock.leadBlend + dt / (profile?.clockTuning?.leadBlendTauS ?? 0.14));
    if (clock.leadBlend >= 1) clock.fromLead = null;
  }

  const activeSpec = getGaitSpecWithLead(profile, clock.activeGait, clock.activeLead);
  const strideLen = Math.max(0.05, activeSpec?.strideLengthM ?? legLen * 1.4);
  const stopThresh = profile?.clockTuning?.stopSpeedThresholdMps ?? 0.05;
  const speedEff = Math.abs(clock.smoothedSpeedMps) < stopThresh ? 0 : clock.smoothedSpeedMps;
  const distanceM = Number.isFinite(options.distanceDeltaM) ? options.distanceDeltaM : speedEff * dt;

  const prevCycle = clock.cycle;
  if (Math.abs(distanceM) > 1e-12) {
    clock.cycle += distanceM / strideLen;
    clock.phase = clock.cycle - Math.floor(clock.cycle);
    clock.stopState = 'moving';
    clock.stopSettleProgress = 0;
  } else if (speedEff === 0) {
    clock.stopState = 'stopped';
    clock.stopSettleProgress = 1;
  }

  if (mode === PRESENTATION_MODES.TREADMILL) {
    clock.treadmillBeltM += distanceM;
  } else if (mode === PRESENTATION_MODES.REAL_MOVE) {
    clock.totalTravelM += distanceM;
  }

  const evaluated = evaluateGaitV2(profile, {
    gaitKey: clock.activeGait,
    fromGaitKey: clock.fromGait,
    gaitBlend: clock.gaitBlend,
    phase: Number.isFinite(options.phaseOverride) ? options.phaseOverride : clock.phase,
    lead: clock.activeLead,
    fromLead: clock.fromLead,
    leadBlend: clock.leadBlend,
    speedMps: speedEff,
    slopePitchRad: Number.isFinite(options.slopePitchRad) ? options.slopePitchRad : 0,
    presentationMode: mode,
    treadmillBeltM: clock.treadmillBeltM,
    totalTravelM: clock.totalTravelM,
    cycleWrapped: Math.floor(clock.cycle) !== Math.floor(prevCycle),
    rigMetrics: options.rigMetrics ?? null,
  });
  return evaluated;
}

export function evaluateGaitV2(profile, params = {}) {
  const gaitKey = params.gaitKey ?? 'walk';
  const phaseRaw = Number.isFinite(params.phase) ? params.phase : 0;
  const phase = phaseRaw - Math.floor(phaseRaw);
  const lead = params.lead === 'R' ? 'R' : 'L';
  const speedMps = Number.isFinite(params.speedMps) ? params.speedMps : 1.0;
  const slopePitchRad = Number.isFinite(params.slopePitchRad) ? params.slopePitchRad : 0;
  const mode = params.presentationMode ?? PRESENTATION_MODES.REAL_MOVE;

  const spec = getGaitSpecWithLead(profile, gaitKey, lead);
  const fromSpec = params.fromGaitKey && params.gaitBlend < 1 ? getGaitSpecWithLead(profile, params.fromGaitKey, params.fromLead ?? lead) : null;
  const blend = smoothstep(params.gaitBlend ?? 1);

  const rigM = params.rigMetrics ?? null;
  const bodyH = Math.max(0.1, rigM?.bodyHeightM ?? profile?.bodyHeightM ?? profile?.shoulderHeightM ?? profile?.legLengthM ?? 0.6);
  const legLen = Math.max(0.05, rigM?.legLengthM ?? profile?.legLengthM ?? 0.5);
  const isQuadruped = QUADRUPED_TOPOLOGY_SET.has(profile?.topology);
  const contactIds = isQuadruped ? ['FL', 'FR', 'BL', 'BR'] : ['L', 'R'];

  const blendNum = (a, b) => (fromSpec ? mix(a, b, blend) : b);
  const bounceMaxRatio = profile?.maxPelvisBounceHeightRatio ?? profile?.maxBounceRatioOfShoulderHeight ?? 0.14;
  const bounceMax = Math.min(0.14, bounceMaxRatio) * bodyH;
  const stanceDip = blendNum(fromSpec?.stanceDipHeightRatio ?? 0.02, spec?.stanceDipHeightRatio ?? 0.02);
  const suspLift = blendNum(fromSpec?.suspensionLiftScale ?? 0.5, spec?.suspensionLiftScale ?? 0.5);
  const rawBounceAmp = (stanceDip + 0.022 * suspLift) * bodyH;
  const bounceAmp = Math.min(rawBounceAmp, bounceMax * 0.36);

  const spineMaxRad = Math.min(22 * DEG2RAD, profile?.maxSpinePitchRad ?? (profile?.maxSpinePitchDeg ?? 22) * DEG2RAD);
  const spineFlexAmp = Math.min(blendNum(fromSpec?.spineFlexRad ?? 0.06, spec?.spineFlexRad ?? 0.06), spineMaxRad * 0.45);
  const pelvisPitchAmp = Math.min(blendNum(fromSpec?.pelvisPitchRad ?? spineFlexAmp * 0.6, spec?.pelvisPitchRad ?? spineFlexAmp * 0.6), spineMaxRad * 0.35);
  const pelvisRollAmp = blendNum(fromSpec?.pelvisRollRad ?? 0.03, spec?.pelvisRollRad ?? 0.03);
  const neckCounter = blendNum(fromSpec?.neckCounterPitchRad ?? 0.04, spec?.neckCounterPitchRad ?? 0.04);

  const isGallop = gaitKey === 'gallop' || gaitKey === 'rotary_gallop' || gaitKey === 'canter' || gaitKey === 'bound';
  const freq = isGallop ? 1 : 2;
  const stopped = Math.abs(speedMps) < 1e-4;
  const ampScale = stopped ? 0 : 1;

  // Vertical bounce bounded strictly within <= 0.14 * bodyHeightM.
  const bounceY = ampScale * bounceAmp * Math.sin(TAU * freq * phase - 0.35);
  const spinePitch = ampScale * spineFlexAmp * Math.cos(TAU * freq * phase);
  const torsoPitch = ampScale * spineFlexAmp * 0.85 * Math.cos(TAU * freq * phase + 0.15);
  const pelvisPitch = ampScale * pelvisPitchAmp * Math.sin(TAU * freq * phase) + slopePitchRad * 0.25;
  const pelvisRoll = ampScale * pelvisRollAmp * Math.sin(TAU * phase);

  const eulers = Object.create(null);
  eulers.pelvis = [pelvisPitch, 0, pelvisRoll];
  eulers.spine = [spinePitch, ampScale * 0.03 * Math.sin(TAU * phase), 0];
  eulers.torso = [torsoPitch, -ampScale * 0.03 * Math.sin(TAU * phase), 0];
  eulers.chest = [torsoPitch, -ampScale * 0.03 * Math.sin(TAU * phase), 0];
  eulers.neck = [-neckCounter * ampScale * Math.cos(TAU * freq * phase), 0, 0];
  eulers.neck_0 = [-neckCounter * 0.6 * ampScale * Math.cos(TAU * freq * phase), 0, 0];
  eulers.head = [neckCounter * 0.5 * ampScale * Math.cos(TAU * freq * phase), 0, 0];

  const feet = [];
  const contacts = [];
  const dutyFactor = clamp(blendNum(fromSpec?.dutyFactor ?? 0.6, spec?.dutyFactor ?? 0.6), 0.18, 0.92);
  const rawSwingClearance = blendNum(fromSpec?.swingClearanceM ?? legLen * 0.12, spec?.swingClearanceM ?? legLen * 0.12);
  const swingLiftM = Math.min(rawSwingClearance, legLen * 0.22) + Math.max(0, slopePitchRad) * 0.05;
  const rawStrideArc = blendNum(fromSpec?.strideLengthM ?? legLen * 1.4, spec?.strideLengthM ?? legLen * 1.4) / (2 * Math.max(0.15, profile?.legLengthM ?? legLen));
  const strideArcRad = clamp(rawStrideArc, 0.24, isGallop ? 0.62 : 0.52);

  for (const cid of contactIds) {
    const offA = fromSpec?.phaseOffsets?.[cid] ?? 0;
    const offB = spec?.phaseOffsets?.[cid] ?? 0;
    const footOffset = fromSpec ? circularPhaseMix(offA, offB, blend) : offB;
    const localPhase = (((phase - footOffset) % 1) + 1) % 1;
    const stance = stopped ? true : localPhase < dutyFactor;
    const bSign = canonicalBendSignV2(null, profile?.topology ?? 'ruminant', cid);
    const isFore = cid === 'FL' || cid === 'FR';
    const restHinge = rigM?.restBendRadByChain?.[cid] ?? 0;

    let upperRx = 0;
    let lowerRx = 0;
    let footRx = 0;
    let stanceWeight = 1;

    if (!stopped) {
      if (stance) {
        const sU = localPhase / Math.max(dutyFactor, 1e-4);
        const edge = Math.min(sU, 1 - sU) / 0.12;
        stanceWeight = clamp(edge, 0, 1);
        // Stance sweep: foot sweeps from forward (+Z, upperRx < 0) to backward (-Z, upperRx > 0).
        const sweep = mix(-strideArcRad * 0.52, strideArcRad * 0.54, sU);
        const midFlex = 0.14 * Math.sin(PI * sU);
        if (isQuadruped) {
          if (isFore) {
            // Weight-bearing foreleg stays cleanly columnar during stance (NO forward '<' jut!)
            upperRx = clamp(sweep - 0.05 * midFlex, -0.38, 0.36);
            lowerRx = clamp(0.04 + midFlex * 0.45, 0.02, 0.16);
          } else {
            // Cap hind hip backward pitch strictly so proximal thigh stays inside pelvis socket
            upperRx = clamp(sweep + 0.06 * midFlex, -0.38, 0.32);
            const targetTotal = -Math.max(0.08, 0.14 + midFlex * 0.55);
            lowerRx = clamp(targetTotal - Math.min(0, restHinge * 0.65), -0.34, -0.02);
          }
        } else if (profile?.topology === 'avian') {
          upperRx = clamp(sweep + 0.22, -0.35, 0.52);
          lowerRx = -Math.max(0.14, 0.32 + midFlex * 0.45);
        } else {
          upperRx = sweep;
          lowerRx = Math.max(0.04, 0.14 + midFlex * 0.40);
        }
        footRx = clamp(-(upperRx + lowerRx), -0.52, 0.52);
      } else {
        stanceWeight = 0;
        const swU = (localPhase - dutyFactor) / Math.max(1 - dutyFactor, 1e-4);
        const arc = Math.sin(PI * swU);
        const sweep = mix(strideArcRad * 0.54, -strideArcRad * 0.52, smoothstep(swU));
        if (isQuadruped) {
          const swingLiftRatio = clamp(swingLiftM / Math.max(0.12, legLen), 0.08, 0.28);
          if (bSign > 0) {
            // Foreleg lift folds carpus cleanly UNDER the shoulder during early/mid swing,
            // then extends straight ahead during late reach (swU > 0.48) so front knees NEVER form '<'!
            const foldWindow = Math.sin(PI * swU) * (1 - 0.82 * smoothstep((swU - 0.42) / 0.58));
            upperRx = clamp(sweep - 0.08 * foldWindow, -0.44, 0.38);
            const maxForeSwing = isGallop ? 0.68 : 0.44;
            lowerRx = clamp((0.08 + (isGallop ? 0.52 : 0.34) * foldWindow) * (1 + swingLiftRatio), 0.03, maxForeSwing);
          } else {
            // Hindleg swing tucks smoothly forward without splaying thigh backward or pretzel-folding
            const hindFlex = Math.sin(PI * swU) * (1 - 0.35 * smoothstep((swU - 0.68) / 0.32));
            upperRx = clamp(sweep + 0.12 * arc, -0.46, 0.36);
            const maxHindSwing = isGallop ? 0.86 : 0.64;
            const rawTarget = -(0.14 + (isGallop ? 0.58 : 0.46) * hindFlex) * (1 + swingLiftRatio);
            lowerRx = clamp(rawTarget - Math.min(0, restHinge * 0.55), -maxHindSwing, -0.05);
          }
        } else if (profile?.topology === 'avian') {
          upperRx = clamp(sweep + 0.28 + 0.18 * arc, -0.35, 0.68);
          lowerRx = -clamp(0.24 + 0.62 * arc, 0.20, 0.95);
        } else {
          upperRx = sweep - 0.24 * arc;
          lowerRx = Math.max(0.08, 0.20 + 0.78 * arc);
        }
        footRx = clamp(-(upperRx + lowerRx) * 0.55, -0.58, 0.58);
      }
    }

    if (profile?.topology === 'humanoid') {
      eulers[`thigh.${cid}`] = [upperRx, 0, 0];
      eulers[`shin.${cid}`] = [lowerRx, 0, 0];
      eulers[`foot.${cid}`] = [footRx, 0, 0];
      eulers[`leg_${cid}_upper`] = [upperRx, 0, 0];
      eulers[`leg_${cid}_lower`] = [lowerRx, 0, 0];
      eulers[`foot_${cid}`] = [footRx, 0, 0];
      // Counter-swing arms (elbow strictly <= 0).
      eulers[`upperArm.${cid}`] = [-0.8 * upperRx, 0, 0];
      eulers[`forearm.${cid}`] = [-0.28 - 0.22 * Math.max(0, -upperRx), 0, 0];
      eulers[`arm_${cid}_upper`] = [-0.8 * upperRx, 0, 0];
      eulers[`arm_${cid}_lower`] = [-0.28 - 0.22 * Math.max(0, -upperRx), 0, 0];
    } else {
      eulers[`leg_${cid}_upper`] = [upperRx, 0, 0];
      eulers[`leg_${cid}_lower`] = [lowerRx, 0, 0];
      eulers[`foot_${cid}`] = [footRx, 0, 0];
      eulers[`hoof_${cid}`] = [footRx, 0, 0];
    }

    feet.push({
      id: cid,
      stance,
      weight: stanceWeight,
      localPhase,
      bendSign: bSign,
      liftM: stance ? 0 : swingLiftM * Math.sin(PI * clamp((localPhase - dutyFactor) / Math.max(1 - dutyFactor, 1e-4), 0, 1)),
    });
    contacts.push({
      contactId: `foot_${cid}_sole`,
      boneName: profile?.topology === 'humanoid' ? `foot.${cid}` : `foot_${cid}`,
      grounded: stance,
      weight: stanceWeight,
      targetWorldM: [0, 0, 0],
      solvedWorldM: [0, 0, 0],
      residualM: 0,
      slipM: 0,
    });
  }

  const cumulativeSpinePitchRad = Math.abs(pelvisPitch) + Math.abs(spinePitch) + Math.abs(torsoPitch);
  const rootDisplacementWorldZ =
    mode === PRESENTATION_MODES.REAL_MOVE ? (params.totalTravelM ?? 0) : 0;
  const treadmillBeltM =
    mode === PRESENTATION_MODES.TREADMILL ? (params.treadmillBeltM ?? 0) : 0;

  return {
    gaitKey,
    phase,
    lead,
    dutyFactor,
    presentationMode: mode,
    rootDeltaM: [0, bounceY, 0],
    rootDisplacementWorldZ,
    treadmillBeltM,
    boneEulerXyz: eulers,
    feet,
    contacts,
    metrics: {
      bounceAmplitudeM: Math.abs(bounceY),
      maxAllowedBounceM: bounceMax,
      cumulativeSpinePitchRad,
      maxAllowedSpinePitchRad: spineMaxRad,
      suspensionFrame: feet.every((f) => !f.stance),
      antiLockstepDeltaFLvsBL: isQuadruped
        ? Math.abs((eulers.leg_FL_upper?.[0] ?? 0) - (eulers.leg_BL_upper?.[0] ?? 0)) +
          circularPhaseDistance(spec?.phaseOffsets?.FL ?? 0, spec?.phaseOffsets?.BL ?? 0)
        : 0,
    },
  };
}

// ============================================================================
// Humanoid 14 Weapon x Magic Combat Sets (Exact Port of combat.rs)
// ============================================================================

export function sampleTimelineCombatPhaseV2(timeline, simMs, prevSimMs = null, cancelAfterMs = null, interruptStartedMs = null) {
  if (timeline.cancelled || timeline.phase === 'cancelled' || timeline.phase === 'Cancelled') {
    const startInt = interruptStartedMs ?? timeline.startMs + (timeline.elapsedMs ?? 0);
    const u = clamp((simMs - startInt) / 180, 0, 1);
    return { phase: 'interrupted', phaseU: u, done: u >= 1, interrupted: true, impactWindowActive: false };
  }
  const impactAt = timeline.impactAtMs ?? timeline.activeAtMs;
  const impactWindowActive =
    prevSimMs != null && prevSimMs < simMs ? prevSimMs < impactAt && impactAt <= simMs : simMs === impactAt;

  if (simMs < timeline.activeAtMs && timeline.activeAtMs > timeline.startMs) {
    const u = clamp((simMs - timeline.startMs) / (timeline.activeAtMs - timeline.startMs), 0, 1);
    return { phase: 'windup', phaseU: u, done: false, interrupted: false, impactWindowActive };
  }
  if (simMs < timeline.recoverAtMs && timeline.recoverAtMs > timeline.activeAtMs) {
    const activeU = clamp((simMs - timeline.activeAtMs) / (timeline.recoverAtMs - timeline.activeAtMs), 0, 1);
    if (activeU < 0.5) {
      return { phase: 'active', phaseU: clamp(activeU * 2, 0, 1), done: false, interrupted: false, impactWindowActive };
    }
    return { phase: 'release', phaseU: clamp((activeU - 0.5) * 2, 0, 1), done: false, interrupted: false, impactWindowActive };
  }
  if (simMs < timeline.endMs && timeline.endMs > timeline.recoverAtMs) {
    const recSpan = timeline.endMs - timeline.recoverAtMs;
    const defaultCancel = timeline.recoverAtMs + Math.max(1, Math.floor((recSpan * 60) / 100));
    const cancelAt = Math.min(
      timeline.endMs,
      cancelAfterMs != null ? clamp(timeline.startMs + cancelAfterMs, timeline.recoverAtMs + 1, timeline.endMs) : defaultCancel,
    );
    if (simMs < cancelAt && cancelAt > timeline.recoverAtMs) {
      const u = clamp((simMs - timeline.recoverAtMs) / (cancelAt - timeline.recoverAtMs), 0, 1);
      return { phase: 'recovery', phaseU: u, done: false, interrupted: false, impactWindowActive };
    }
    const u = clamp((simMs - cancelAt) / Math.max(1, timeline.endMs - cancelAt), 0, 1);
    return { phase: 'cancel_window', phaseU: u, done: false, interrupted: false, impactWindowActive };
  }
  return { phase: 'cancel_window', phaseU: 1, done: true, interrupted: false, impactWindowActive };
}

function mirrorHumanoidBoneName(bone) {
  if (bone.endsWith('.L')) return `${bone.slice(0, -2)}.R`;
  if (bone.endsWith('.R')) return `${bone.slice(0, -2)}.L`;
  return bone;
}

function phaseKeyName(phase) {
  return phase === 'cancel_window' ? 'cancelWindow' : phase;
}

function sampleCombatBoneEuler(keyframes, bone, phase, u, twoHandReady) {
  const s = smoothstep(u);
  const zero = [0, 0, 0];
  const kf = (ph) => keyframes?.[phaseKeyName(ph)]?.[bone] ?? zero;
  const anchor = twoHandReady ? kf('cancel_window') : zero;
  switch (phase) {
    case 'windup':
      return vec3Lerp(anchor, kf('windup'), s);
    case 'active':
      return vec3Lerp(kf('windup'), kf('active'), s);
    case 'release':
      return vec3Lerp(kf('active'), kf('release'), s);
    case 'recovery':
      return vec3Lerp(kf('release'), kf('recovery'), s);
    case 'cancel_window': {
      const from = kf('recovery');
      const mid = kf('cancel_window');
      if (twoHandReady) return vec3Lerp(from, mid, s);
      return u < 0.5 ? vec3Lerp(from, mid, smoothstep(u * 2)) : vec3Lerp(mid, zero, smoothstep((u - 0.5) * 2));
    }
    case 'interrupted':
      return vec3Lerp(kf('interrupted'), anchor, s);
    default:
      return [0, 0, 0];
  }
}

function clampHumanoidCombatRom(bone, raw) {
  let rxL = [-PI, PI];
  let ryL = [-PI, PI];
  let rzL = [-PI, PI];
  if (bone === 'pelvis') { rxL = [-0.65, 0.75]; ryL = [-1.05, 1.05]; rzL = [-0.45, 0.45]; }
  else if (bone === 'spine') { rxL = [-0.55, 0.65]; ryL = [-0.85, 0.85]; rzL = [-0.45, 0.45]; }
  else if (bone === 'chest') { rxL = [-0.65, 0.75]; ryL = [-1.05, 1.05]; rzL = [-0.5, 0.5]; }
  else if (bone === 'neck') { rxL = [-0.65, 0.65]; ryL = [-0.95, 0.95]; rzL = [-0.45, 0.45]; }
  else if (bone === 'head') { rxL = [-0.7, 0.7]; ryL = [-1.1, 1.1]; rzL = [-0.45, 0.45]; }
  else if (bone === 'shoulder.L' || bone === 'shoulder.R') { rxL = [-0.65, 0.65]; ryL = [-0.65, 0.65]; rzL = [-0.65, 0.65]; }
  else if (bone === 'upperArm.L' || bone === 'upperArm.R') { rxL = [-2.85, 1.15]; ryL = [-1.65, 1.65]; rzL = [-1.65, 1.65]; }
  else if (bone === 'forearm.L' || bone === 'forearm.R') { rxL = [ELBOW_RX_MIN_RAD, ELBOW_RX_MAX_RAD]; ryL = [-0.95, 0.95]; rzL = [-0.65, 0.65]; }
  else if (bone === 'hand.L' || bone === 'hand.R') { rxL = [-1.15, 1.15]; ryL = [-0.95, 0.95]; rzL = [-0.95, 0.95]; }
  else if (bone === 'thigh.L' || bone === 'thigh.R') { rxL = [-1.75, 0.85]; ryL = [-0.65, 0.65]; rzL = [-0.65, 0.65]; }
  else if (bone === 'shin.L' || bone === 'shin.R') { rxL = [KNEE_RX_MIN_RAD, KNEE_RX_MAX_RAD]; ryL = [-0.2, 0.2]; rzL = [-0.15, 0.15]; }
  else if (bone === 'foot.L' || bone === 'foot.R') { rxL = [-0.85, 0.85]; ryL = [-0.45, 0.45]; rzL = [-0.45, 0.45]; }

  const cx = clamp(raw[0], rxL[0], rxL[1]);
  const cy = clamp(raw[1], ryL[0], ryL[1]);
  const cz = clamp(raw[2], rzL[0], rzL[1]);
  const clamped = Math.abs(cx - raw[0]) > 1e-5 || Math.abs(cy - raw[1]) > 1e-5 || Math.abs(cz - raw[2]) > 1e-5;
  return { angles: [cx, cy, cz], clamped };
}

function evaluateHumanoidCombatFk(scaleProfile, localQuats) {
  const halfSw = 0.5 * scaleProfile.shoulderWidthM;
  const thighLen = 0.48 * scaleProfile.pelvisHeightM;
  const shinLen = 0.46 * scaleProfile.pelvisHeightM;
  const offsets = {
    root: [null, [0, 0, 0]],
    pelvis: ['root', [0, scaleProfile.pelvisHeightM, 0]],
    spine: ['pelvis', [0, 0.36 * scaleProfile.torsoHeightM, 0]],
    chest: ['spine', [0, 0.44 * scaleProfile.torsoHeightM, 0]],
    neck: ['chest', [0, 0.24 * scaleProfile.torsoHeightM, 0]],
    head: ['neck', [0, 0.14 * scaleProfile.heightScale, 0]],
    'shoulder.L': ['chest', [-0.55 * halfSw, 0.18 * scaleProfile.torsoHeightM, 0]],
    'shoulder.R': ['chest', [0.55 * halfSw, 0.18 * scaleProfile.torsoHeightM, 0]],
    'upperArm.L': ['shoulder.L', [-0.45 * halfSw, 0, 0]],
    'upperArm.R': ['shoulder.R', [0.45 * halfSw, 0, 0]],
    'forearm.L': ['upperArm.L', [0, -scaleProfile.upperArmLenM, 0]],
    'forearm.R': ['upperArm.R', [0, -scaleProfile.upperArmLenM, 0]],
    'hand.L': ['forearm.L', [0, -scaleProfile.forearmLenM, 0]],
    'hand.R': ['forearm.R', [0, -scaleProfile.forearmLenM, 0]],
    'thigh.L': ['pelvis', [-0.28 * scaleProfile.shoulderWidthM, 0, 0]],
    'thigh.R': ['pelvis', [0.28 * scaleProfile.shoulderWidthM, 0, 0]],
    'shin.L': ['thigh.L', [0, -thighLen, 0]],
    'shin.R': ['thigh.R', [0, -thighLen, 0]],
    'foot.L': ['shin.L', [0, -shinLen, 0]],
    'foot.R': ['shin.R', [0, -shinLen, 0]],
  };
  const worldPos = Object.create(null);
  const worldRot = Object.create(null);
  for (const bone of HUMANOID_CANONICAL_BONES_20) {
    const [parent, off] = offsets[bone];
    const pPos = parent ? worldPos[parent] : [0, 0, 0];
    const pRot = parent ? worldRot[parent] : MAT3_IDENTITY;
    const rLocal = quatToMat3(localQuats[bone] ?? QUAT_IDENTITY);
    worldPos[bone] = vec3Add(pPos, mat3MulVec3(pRot, off));
    worldRot[bone] = mat3Mul(pRot, rLocal);
  }
  return { worldPos, worldRot };
}

function solveTwoBoneArmIk(shoulderWorldPos, parentWorldRot, targetWorldPos, l1, l2, poleLocal) {
  const deltaWorld = vec3Sub(targetWorldPos, shoulderWorldPos);
  const v = mat3TransposeMulVec3(parentWorldRot, deltaWorld);
  const rawDist = vec3Len(v);
  const minReach = Math.max(Math.abs(l1 - l2), Math.sqrt(Math.max(1e-4, l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(ELBOW_RX_MIN_RAD))));
  const maxReach = Math.max(l1 + l2 - 0.001, minReach + 0.01);
  const d = clamp(rawDist, minReach, maxReach);

  const cosPhi = clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1);
  const phi = clamp(Math.acos(cosPhi), 0, -ELBOW_RX_MIN_RAD);
  const rxElbow = -phi;

  const u = [0, -l1 - l2 * Math.cos(phi), l2 * Math.sin(phi)];
  const u1 = vec3Normalize(u, [0, -1, 0]);
  const elbowVec = [0, -l1, 0];
  const elbowPerp = vec3Sub(elbowVec, vec3Scale(u1, vec3Dot(elbowVec, u1)));
  const u2 = vec3Len(elbowPerp) > 1e-5 ? vec3Normalize(elbowPerp, [0, 0, -1]) : [0, 0, -1];
  const u3 = vec3Cross(u1, u2);

  const v1 = vec3Normalize(v, [0, -1, 0]);
  const pPerp = vec3Sub(poleLocal, vec3Scale(v1, vec3Dot(poleLocal, v1)));
  let v2;
  if (vec3Len(pPerp) > 1e-4) {
    v2 = vec3Normalize(pPerp, [0, 0, -1]);
  } else {
    const fb = [0, -1, 0];
    v2 = vec3Normalize(vec3Sub(fb, vec3Scale(v1, vec3Dot(fb, v1))), [1, 0, 0]);
  }
  const v3 = vec3Cross(v1, v2);

  const r = [
    [v1[0] * u1[0] + v2[0] * u2[0] + v3[0] * u3[0], v1[0] * u1[1] + v2[0] * u2[1] + v3[0] * u3[1], v1[0] * u1[2] + v2[0] * u2[2] + v3[0] * u3[2]],
    [v1[1] * u1[0] + v2[1] * u2[0] + v3[1] * u3[0], v1[1] * u1[1] + v2[1] * u2[1] + v3[1] * u3[1], v1[1] * u1[2] + v2[1] * u2[2] + v3[1] * u3[2]],
    [v1[2] * u1[0] + v2[2] * u2[0] + v3[2] * u3[0], v1[2] * u1[1] + v2[2] * u2[1] + v3[2] * u3[1], v1[2] * u1[2] + v2[2] * u2[2] + v3[2] * u3[2]],
  ];
  return { qUpper: mat3ToQuat(r), rxElbow, upperEuler: mat3ToEulerXyz(r) };
}

export function evaluateCombatV2(programOrIndex, resolved, simMs, request = {}) {
  const idx = programOrIndex?.combatSetById ? programOrIndex : prepareMotionProgramV2(programOrIndex);
  const set = resolved.combatSet;
  const equipment = resolved.equipment;
  const scaleKey = String(request.bodyScale ?? 'standard').toLowerCase();
  const scaleProfile = idx.bodyScaleById.get(scaleKey) ?? idx.bodyScaleById.get('standard') ?? {
    id: 'standard',
    heightScale: 1,
    shoulderWidthM: 0.38,
    upperArmLenM: 0.3,
    forearmLenM: 0.27,
    handGripLenM: 0.07,
    torsoHeightM: 0.5,
    pelvisHeightM: 0.95,
    forwardHunchRad: 0,
    girthAbductionRad: 0,
    tempoScale: 1,
  };

  const defaults = set.timingDefaultsMs ?? { windupMs: 220, activeMs: 140, releaseMs: 110, recoveryMs: 260, cancelAfterMs: 620 };
  const timeline = request.action ?? {
    actionId: 1,
    skillId: set.setId,
    phase: 'active',
    startMs: 0,
    activeAtMs: defaults.windupMs,
    recoverAtMs: defaults.windupMs + defaults.activeMs + (defaults.releaseMs ?? 100),
    endMs: defaults.windupMs + defaults.activeMs + (defaults.releaseMs ?? 100) + defaults.recoveryMs,
    impactAtMs: defaults.windupMs + Math.floor(defaults.activeMs * 0.5),
    elapsedMs: simMs,
    cancelled: false,
  };
  const sampled = sampleTimelineCombatPhaseV2(
    timeline,
    simMs,
    request.prevSimMs ?? null,
    request.cancelAfterMs ?? defaults.cancelAfterMs ?? null,
    request.interruptStartedMs ?? null,
  );

  const mirrorLeft = equipment.dominantHand === 'L';
  const layerSpec = idx.layerById.get(set.layerId);
  const excludedSet = new Set(layerSpec?.excludedBones ?? []);

  const boneEuler = Object.create(null);
  for (const b of HUMANOID_CANONICAL_BONES_20) boneEuler[b] = [0, 0, 0];

  const tech = String(request.technique ?? '').toLowerCase();
  const techEnv =
    sampled.phase === 'active'
      ? smoothstep(sampled.phaseU)
      : sampled.phase === 'release'
        ? 1 - 0.5 * smoothstep(sampled.phaseU)
        : sampled.phase === 'windup'
          ? 0.4 * smoothstep(sampled.phaseU)
          : 0;
  const scaleBlend =
    sampled.phase === 'windup'
      ? smoothstep(sampled.phaseU)
      : sampled.phase === 'active' || sampled.phase === 'release'
        ? 1
        : sampled.phase === 'recovery'
          ? 1 - 0.4 * smoothstep(sampled.phaseU)
          : sampled.phase === 'cancel_window'
            ? (1 - smoothstep(sampled.phaseU)) * 0.6
            : 1 - smoothstep(sampled.phaseU);

  if (!sampled.done) {
    for (const canonicalBone of HUMANOID_CANONICAL_BONES_20) {
      if (excludedSet.has(canonicalBone)) continue;
      const lookup = mirrorLeft ? mirrorHumanoidBoneName(canonicalBone) : canonicalBone;
      const ang = sampleCombatBoneEuler(set.phaseKeyframes, lookup, sampled.phase, sampled.phaseU, Boolean(set.requiresSecondaryGripIk));

      if (techEnv > 0) {
        if (tech.includes('thrust') && set.setId === '1h_sword') {
          if (lookup === 'upperArm.R') { ang[1] *= 1 - 0.75 * techEnv; ang[0] -= 0.14 * techEnv; }
          else if (lookup === 'hand.R') { ang[0] -= 0.48 * techEnv; ang[2] *= 1 - 0.8 * techEnv; }
        } else if (tech.includes('hook') || tech.includes('roundhouse')) {
          if (lookup === 'upperArm.R') { ang[1] -= 0.36 * techEnv; ang[2] += 0.28 * techEnv; }
          else if (lookup === 'forearm.R') { ang[0] = Math.max(ELBOW_RX_MIN_RAD, ang[0] - 0.85 * techEnv); }
        } else if (tech.includes('backhand')) {
          if (lookup === 'upperArm.R' || lookup === 'chest') ang[1] = -ang[1];
        } else if (tech.includes('guard') || tech.includes('parry')) {
          if (lookup === 'upperArm.L') { ang[0] -= 0.16 * techEnv; ang[1] += 0.22 * techEnv; }
        } else if (tech.includes('aoe') || tech.includes('raise')) {
          if (lookup === 'upperArm.R' || lookup === 'upperArm.L') ang[0] -= 0.32 * techEnv;
        }
      }

      if (lookup === 'spine' || lookup === 'chest') ang[0] += (scaleProfile.forwardHunchRad ?? 0) * 0.5 * scaleBlend;
      else if (lookup === 'upperArm.R') ang[2] += (scaleProfile.girthAbductionRad ?? 0) * scaleBlend;
      else if (lookup === 'upperArm.L') ang[2] -= (scaleProfile.girthAbductionRad ?? 0) * scaleBlend;

      if (mirrorLeft) {
        ang[1] = -ang[1];
        ang[2] = -ang[2];
      }
      boneEuler[canonicalBone] = ang;
    }
  }

  const romClampedBones = [];
  const localQuats = Object.create(null);
  for (const bone of HUMANOID_CANONICAL_BONES_20) {
    const res = clampHumanoidCombatRom(bone, boneEuler[bone]);
    if (res.clamped && !romClampedBones.includes(bone)) romClampedBones.push(bone);
    boneEuler[bone] = res.angles;
    localQuats[bone] = quatFromEulerXyz(res.angles[0], res.angles[1], res.angles[2]);
  }

  const initialFk = evaluateHumanoidCombatFk(scaleProfile, localQuats);
  const rawPrimarySocket = set.weaponSidecar?.primaryGrip ?? 'hand.R';
  const primarySocket = mirrorLeft ? mirrorHumanoidBoneName(rawPrimarySocket) : rawPrimarySocket;
  const primaryHandBone = primarySocket.endsWith('.L') ? 'hand.L' : 'hand.R';
  const offhandIsLeft = primaryHandBone === 'hand.R';

  const gripPos = (fk, hb) => vec3Add(fk.worldPos[hb], mat3MulVec3(fk.worldRot[hb], [0, -scaleProfile.handGripLenM, 0]));
  const primaryGripInit = gripPos(initialFk, primaryHandBone);
  const primaryRotInit = initialFk.worldRot[primaryHandBone];

  const contacts = [];
  let secondaryGripResidualM = 0;
  let secondaryGripTargetWorldM = null;
  let secondaryGripSolvedWorldM = null;
  const armScale = (scaleProfile.upperArmLenM + scaleProfile.forearmLenM) / 0.57;

  const engageSecondaryIk = !sampled.done && Boolean(set.requiresSecondaryGripIk) && equipment.armLIntact && equipment.armRIntact;
  if (engageSecondaryIk) {
    const byPhase = set.weaponSidecar?.secondaryGripOffsetByPhase;
    let localOff = set.weaponSidecar?.secondaryGripOffsetLocalM ?? [0, -0.2, 0];
    if (byPhase) {
      const s = smoothstep(sampled.phaseU);
      const getOff = (ph) => byPhase[phaseKeyName(ph)] ?? localOff;
      if (sampled.phase === 'windup') localOff = vec3Lerp(getOff('cancel_window'), getOff('windup'), s);
      else if (sampled.phase === 'active') localOff = vec3Lerp(getOff('windup'), getOff('active'), s);
      else if (sampled.phase === 'release') localOff = vec3Lerp(getOff('active'), getOff('release'), s);
      else if (sampled.phase === 'recovery') localOff = vec3Lerp(getOff('release'), getOff('recovery'), s);
      else if (sampled.phase === 'cancel_window') localOff = vec3Lerp(getOff('recovery'), getOff('cancel_window'), s);
      else localOff = vec3Lerp(getOff('interrupted'), getOff('cancel_window'), s);
    }
    const scaledOff = [
      (mirrorLeft ? -localOff[0] : localOff[0]) * armScale,
      localOff[1] * armScale,
      localOff[2] * armScale,
    ];
    secondaryGripTargetWorldM = vec3Add(primaryGripInit, mat3MulVec3(primaryRotInit, scaledOff));

    const shoulderBone = offhandIsLeft ? 'shoulder.L' : 'shoulder.R';
    const upperBone = offhandIsLeft ? 'upperArm.L' : 'upperArm.R';
    const forearmBone = offhandIsLeft ? 'forearm.L' : 'forearm.R';
    const handBone = offhandIsLeft ? 'hand.L' : 'hand.R';
    const poleLocal = offhandIsLeft
      ? [-0.36, -0.22, -0.9]
      : set.grip === 'bow'
        ? [0.52, 0.28, -0.8]
        : [0.36, -0.22, -0.9];

    const ik = solveTwoBoneArmIk(
      initialFk.worldPos[upperBone],
      initialFk.worldRot[shoulderBone],
      secondaryGripTargetWorldM,
      scaleProfile.upperArmLenM,
      scaleProfile.forearmLenM + scaleProfile.handGripLenM,
      poleLocal,
    );
    const elbowRes = clampHumanoidCombatRom(forearmBone, [ik.rxElbow, 0, 0]);
    if (elbowRes.clamped && !romClampedBones.includes(forearmBone)) romClampedBones.push(forearmBone);

    localQuats[upperBone] = ik.qUpper;
    localQuats[forearmBone] = quatFromEulerXyz(elbowRes.angles[0], elbowRes.angles[1], elbowRes.angles[2]);
    localQuats[handBone] = [0, 0, 0, 1];
    boneEuler[upperBone] = ik.upperEuler;
    boneEuler[forearmBone] = elbowRes.angles;
    boneEuler[handBone] = [0, 0, 0];
  }

  const finalFk = evaluateHumanoidCombatFk(scaleProfile, localQuats);
  const primaryGripWorldM = gripPos(finalFk, primaryHandBone);
  const tipOff = set.weaponSidecar?.tipOffsetLocalM ?? [0, -0.7, 0];
  const weaponTipWorldM = vec3Add(
    primaryGripWorldM,
    mat3MulVec3(finalFk.worldRot[primaryHandBone], [(mirrorLeft ? -tipOff[0] : tipOff[0]) * armScale, tipOff[1] * armScale, tipOff[2] * armScale]),
  );

  if (secondaryGripTargetWorldM) {
    const offHand = offhandIsLeft ? 'hand.L' : 'hand.R';
    secondaryGripSolvedWorldM = gripPos(finalFk, offHand);
    secondaryGripResidualM = vec3Dist(secondaryGripTargetWorldM, secondaryGripSolvedWorldM);
    contacts.push({
      contactId: set.weaponSidecar?.secondaryGrip ?? 'grip.secondary',
      boneName: offHand,
      grounded: secondaryGripResidualM <= MAX_CONTACT_RESIDUAL_M,
      weight: 1,
      targetWorldM: secondaryGripTargetWorldM,
      solvedWorldM: secondaryGripSolvedWorldM,
      residualM: secondaryGripResidualM,
      slipM: 0,
    });
  }

  // Mirror canonical humanoid names to legacy JS rig names too (`arm_R_upper`, `arm_R_lower`, `torso`) so both rigs consume seamlessly.
  const aliasPairs = [
    ['chest', 'torso'],
    ['upperArm.L', 'arm_L_upper'],
    ['forearm.L', 'arm_L_lower'],
    ['upperArm.R', 'arm_R_upper'],
    ['forearm.R', 'arm_R_lower'],
    ['thigh.L', 'leg_L_upper'],
    ['shin.L', 'leg_L_lower'],
    ['foot.L', 'foot_L'],
    ['thigh.R', 'leg_R_upper'],
    ['shin.R', 'leg_R_lower'],
    ['foot.R', 'foot_R'],
  ];
  const expandedQuats = { ...localQuats };
  const expandedEulers = { ...boneEuler };
  for (const [canon, legacy] of aliasPairs) {
    if (!hasOwn(expandedQuats, legacy) && hasOwn(localQuats, canon)) {
      expandedQuats[legacy] = localQuats[canon];
      expandedEulers[legacy] = boneEuler[canon];
    }
  }

  let inversionDetected = false;
  for (const b of ['forearm.L', 'forearm.R']) {
    if (boneEuler[b][0] > ELBOW_RX_MAX_RAD + 1e-4 || boneEuler[b][0] < ELBOW_RX_MIN_RAD - 1e-4) inversionDetected = true;
  }
  for (const b of ['shin.L', 'shin.R']) {
    if (boneEuler[b][0] < KNEE_RX_MIN_RAD - 1e-4 || boneEuler[b][0] > KNEE_RX_MAX_RAD + 1e-4) inversionDetected = true;
  }

  // Discrete combat events
  const events = [];
  if (sampled.interrupted) {
    const ev = (set.phaseEvents ?? []).find((e) => e.phase === 'interrupted');
    if (ev) events.push({ kind: ev.kind, simMs, channel: ev.channel, payload: ev.payload ?? null });
  } else {
    const prevPhase = request.prevSimMs != null ? sampleTimelineCombatPhaseV2(timeline, request.prevSimMs).phase : null;
    if (prevPhase !== sampled.phase && !sampled.done) {
      for (const ev of set.phaseEvents ?? []) {
        if (ev.phase === sampled.phase) events.push({ kind: ev.kind, simMs, channel: ev.channel, payload: ev.payload ?? null });
      }
    }
    if (sampled.impactWindowActive) {
      events.push({ kind: 'authoritative_impact_tick', simMs: timeline.impactAtMs ?? simMs, channel: set.layerId, payload: set.setId });
    }
  }

  return {
    setId: set.setId,
    activityId: set.activityId,
    layerId: set.layerId,
    delivery: set.delivery,
    grip: set.grip,
    phase: sampled.phase,
    phaseU: sampled.phaseU,
    done: sampled.done,
    interrupted: sampled.interrupted,
    impactWindowActive: sampled.impactWindowActive,
    primaryGripSocket: primarySocket,
    primaryGripWorldM,
    secondaryGripTargetWorldM,
    secondaryGripSolvedWorldM,
    secondaryGripResidualM,
    weaponTipWorldM,
    boneEulerXyz: expandedEulers,
    localQuats: expandedQuats,
    contacts,
    events,
    romClampedBones,
    inversionDetected,
  };
}

// ============================================================================
// Stage 6: Unified ROM Clamping + 3D 2-Bone Soft-IK Solver (contacts.rs + solver.rs)
// ============================================================================

export function clampJointRomV2(qLocal, limit) {
  if (!limit) return { q: quatNormalize(qLocal), clamped: false };
  const [rawRx, rawRy, rawRz] = quatToEulerXyz(qLocal);
  let rxLo = limit.rx[0];
  let rxHi = limit.rx[1];
  if (limit.unidirectionalLock === 'positive_only' || limit.bendSign === 1) {
    rxLo = Math.max(rxLo, 0);
  } else if (limit.unidirectionalLock === 'negative_only' || limit.bendSign === -1) {
    rxHi = Math.min(rxHi, 0);
  }
  const rx = clamp(rawRx, rxLo, rxHi);
  const ry = clamp(rawRy, limit.ry[0], limit.ry[1]);
  const rz = clamp(rawRz, limit.rz[0], limit.rz[1]);
  const clamped = Math.abs(rx - rawRx) > 1e-5 || Math.abs(ry - rawRy) > 1e-5 || Math.abs(rz - rawRz) > 1e-5;
  return { q: clamped ? quatFromEulerXyz(rx, ry, rz) : quatNormalize(qLocal), clamped };
}

/**
 * 3D 2-bone Soft-IK solver matching `rust/seed_core/src/motion_v2/contacts.rs`:
 * - Exponential reach damping starting above 0.94 * L_total (SOFT_IK_DAMP_ZONE_RATIO = 0.055)
 * - Unidirectional hinge angle strictly locked to `bendSign`
 * - Pole-plane twist alignment avoiding knee/hock/intertarsal inversion
 */
export function solveTwoBoneSoftIkV2({
  hipWorldPos,
  parentWorldRot,
  targetWorldPos,
  upperBindVec,
  lowerBindVec,
  bendSign,
  poleLocal = [0, 0, bendSign < 0 ? -1 : 1],
  flexionRangeRad = bendSign < 0 ? [-2.0595, 0] : [0, 2.3038],
  enableSoftDamping = true,
}) {
  const l1 = Math.max(1e-5, vec3Len(upperBindVec));
  const l2 = Math.max(1e-5, vec3Len(lowerBindVec));
  const lTotal = l1 + l2;
  const minReach = Math.abs(l1 - l2) + 1e-4;
  const maxReach = Math.max(minReach + 1e-4, lTotal - 1e-5);

  const deltaWorld = vec3Sub(targetWorldPos, hipWorldPos);
  const invParent = quatConjugate(quatNormalize(parentWorldRot));
  const deltaLocal = quatRotateVec3(invParent, deltaWorld);
  const rawDist = vec3Len(deltaLocal);

  let effectiveDist = rawDist;
  let softDamped = false;
  const softStart = SOFT_IK_START_RATIO * lTotal;
  const softZone = SOFT_IK_DAMP_ZONE_RATIO * lTotal;
  if (enableSoftDamping && rawDist > softStart && softZone > 1e-6) {
    const excess = rawDist - softStart;
    effectiveDist = softStart + softZone * (1 - Math.exp(-excess / softZone));
    softDamped = true;
  }
  const d = clamp(effectiveDist, minReach, maxReach);

  // Account for any sculpted pre-bent bind geometry between upperBindVec and lowerBindVec
  // so pre-bent hind hocks (e.g. -23.8 deg) are NOT double-bent into ~90 deg folds!
  const thetaU = Math.atan2(-upperBindVec[2], -upperBindVec[1]);
  const thetaL = Math.atan2(-lowerBindVec[2], -lowerBindVec[1]);
  let restHingeRx = thetaL - thetaU;
  while (restHingeRx > Math.PI) restHingeRx -= TAU;
  while (restHingeRx < -Math.PI) restHingeRx += TAU;
  if (!Number.isFinite(restHingeRx) || Math.abs(restHingeRx) < 1e-4) restHingeRx = 0;

  // Law of cosines for interior hinge angle phi >= 0
  const cosPhi = clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1);
  const rawPhi = Math.acos(cosPhi);
  const targetTotalAngle = bendSign < 0 ? -rawPhi : rawPhi;
  // Delta local rotation from bind pose; keep strict unidirectional polarity on local hinge
  const rawDelta = targetTotalAngle - restHingeRx;
  const hingeRx = clamp(rawDelta, flexionRangeRad[0], flexionRangeRad[1]);
  const qLower = quatFromEulerXyz(hingeRx, 0, 0);

  // Construct upper-to-end vector in upper local space with lower rotated by qLower
  const lowerRot = quatRotateVec3(qLower, lowerBindVec);
  const chainEndLocal = vec3Add(upperBindVec, lowerRot);
  const u1 = vec3Normalize(chainEndLocal, [0, -1, 0]);
  const upperPerp = vec3Sub(upperBindVec, vec3Scale(u1, vec3Dot(upperBindVec, u1)));
  const defaultPole = [0, 0, bendSign < 0 ? -1 : 1];
  const u2 = vec3Len(upperPerp) > 1e-5 ? vec3Normalize(upperPerp, defaultPole) : vec3Normalize(poleLocal, defaultPole);
  const u3 = vec3Cross(u1, u2);

  const v1 = vec3Normalize(deltaLocal, [0, -1, 0]);
  const poleVec = vec3Normalize(poleLocal, defaultPole);
  const polePerp = vec3Sub(poleVec, vec3Scale(v1, vec3Dot(poleVec, v1)));
  const v2 = vec3Len(polePerp) > 1e-4 ? vec3Normalize(polePerp, defaultPole) : vec3Normalize(vec3Cross([1, 0, 0], v1), defaultPole);
  const v3 = vec3Cross(v1, v2);

  const r = [
    [v1[0] * u1[0] + v2[0] * u2[0] + v3[0] * u3[0], v1[0] * u1[1] + v2[0] * u2[1] + v3[0] * u3[1], v1[0] * u1[2] + v2[0] * u2[2] + v3[0] * u3[2]],
    [v1[1] * u1[0] + v2[1] * u2[0] + v3[1] * u3[0], v1[1] * u1[1] + v2[1] * u2[1] + v3[1] * u3[1], v1[1] * u1[2] + v2[1] * u2[2] + v3[1] * u3[2]],
    [v1[2] * u1[0] + v2[2] * u2[0] + v3[2] * u3[0], v1[2] * u1[1] + v2[2] * u2[1] + v3[2] * u3[1], v1[2] * u1[2] + v2[2] * u2[2] + v3[2] * u3[2]],
  ];
  const qUpper = mat3ToQuat(r);

  return {
    qUpper,
    qLower,
    hingeRx,
    rawDist,
    effectiveDist: d,
    totalLen: lTotal,
    softDamped,
  };
}

export function detectJointInversionsV2(bindPose, localRotations) {
  const inverted = [];
  for (const chain of bindPose.limbChains) {
    const midBone = chain.bones[1];
    if (!midBone || !hasOwn(localRotations, midBone)) continue;
    const [rx] = quatToEulerXyz(localRotations[midBone]);
    if (chain.bendSign > 0 && rx < -1e-4) inverted.push(midBone);
    if (chain.bendSign < 0 && rx > 1e-4) inverted.push(midBone);
  }
  return inverted;
}

function solveContactsAndRomStage6(bindPose, rootDeltaM, localRotations, contactConstraints, actorWorldPos, actorWorldRot, allowPelvisDrop = true) {
  const romClampedBones = [];
  const markClamped = (bone) => {
    if (!romClampedBones.includes(bone)) romClampedBones.push(bone);
  };

  // 1. Pre-IK ROM clamp
  for (const bone of bindPose.bones) {
    if (bone.name === 'root') {
      localRotations[bone.name] = [0, 0, 0, 1];
      continue;
    }
    if (hasOwn(localRotations, bone.name)) {
      const c = clampJointRomV2(localRotations[bone.name], bone.romLimit);
      localRotations[bone.name] = c.q;
      if (c.clamped) markClamped(bone.name);
    }
  }

  let pelvisDropAppliedM = 0;
  let softIkEngaged = false;

  if (Array.isArray(contactConstraints) && contactConstraints.length > 0) {
    // 2. Automatic pelvis drop when any grounded foot target exceeds 0.96 * L_total
    let fk = computeForwardKinematics(bindPose, rootDeltaM, localRotations, actorWorldPos, actorWorldRot);
    let requiredDrop = 0;
    for (const cc of allowPelvisDrop ? contactConstraints : []) {
      if (!cc || cc.kind !== 'foot_plant' || !(cc.weight > 0)) continue;
      const chain = bindPose.limbChains.find((l) => l.id === cc.limbId || l.bones.includes(cc.boneName));
      if (!chain || chain.bones.length < 2) continue;
      const upper = bindPose.bones[bindPose.boneIndex[chain.bones[0]]];
      const lower = bindPose.bones[bindPose.boneIndex[chain.bones[1]]];
      const end = chain.bones[2] ? bindPose.bones[bindPose.boneIndex[chain.bones[2]]] : null;
      if (!upper || !lower) continue;
      const l1 = vec3Len(lower.bindLocalOffsetM);
      const l2 = end ? vec3Len(end.bindLocalOffsetM) : vec3Len(chain.soleLocalOffsetM);
      const lTotal = l1 + l2;
      if (!(lTotal > 1e-4)) continue;

      const hipW = fk.worldPos[upper.name];
      const target = end
        ? vec3Sub(cc.targetWorldM, quatRotateVec3(fk.worldRot[end.name], chain.soleLocalOffsetM))
        : cc.targetWorldM;
      const dist = vec3Dist(hipW, target);
      if (dist > PELVIS_DROP_START_RATIO * lTotal) {
        const horizSq = Math.pow(hipW[0] - target[0], 2) + Math.pow(hipW[2] - target[2], 2);
        const maxVert = Math.sqrt(Math.max(0, Math.pow(PELVIS_DROP_START_RATIO * lTotal, 2) - horizSq));
        const curVert = Math.max(0, hipW[1] - target[1]);
        const drop = Math.min(MAX_PELVIS_DROP_RATIO * lTotal, Math.max(0, curVert - maxVert));
        if (drop > requiredDrop) requiredDrop = drop;
      }
    }
    if (requiredDrop > 1e-6) {
      rootDeltaM[1] -= requiredDrop;
      pelvisDropAppliedM = requiredDrop;
    }

    // 3. Iterative 3D 2-bone Soft-IK + post-IK ROM clamp (up to MAX_RESOLVE_ITERATIONS = 3)
    for (let iter = 0; iter < MAX_RESOLVE_ITERATIONS; iter += 1) {
      fk = computeForwardKinematics(bindPose, rootDeltaM, localRotations, actorWorldPos, actorWorldRot);
      let maxRes = 0;
      for (const cc of contactConstraints) {
        if (!cc || cc.kind !== 'foot_plant' || !(cc.weight > 0)) continue;
        const chain = bindPose.limbChains.find((l) => l.id === cc.limbId || l.bones.includes(cc.boneName));
        if (!chain || chain.bones.length < 2) continue;
        const upper = bindPose.bones[bindPose.boneIndex[chain.bones[0]]];
        const lower = bindPose.bones[bindPose.boneIndex[chain.bones[1]]];
        const end = chain.bones[2] ? bindPose.bones[bindPose.boneIndex[chain.bones[2]]] : null;
        if (!upper || !lower) continue;

        const parentRot = upper.parent ? fk.worldRot[upper.parent] : quatNormalize(actorWorldRot);
        const upperBindVec = lower.bindLocalOffsetM;
        const lowerBindVec = end ? end.bindLocalOffsetM : chain.soleLocalOffsetM;
        const endWorld = end ? fk.worldRot[end.name] : null;
        const groundNormal = cc.groundNormal ?? [0, 1, 0];
        const soleOff = endWorld
          ? quatRotateVec3(quatMul(quatFromUnitVectors(quatRotateVec3(endWorld, [0, 1, 0]), groundNormal), endWorld), chain.soleLocalOffsetM)
          : [0, 0, 0];
        const targetAnkle = vec3Sub(cc.targetWorldM, soleOff);

        const effectiveFlexRange = Array.isArray(cc.flexionRangeRad) && cc.flexionRangeRad.length === 2
          ? cc.flexionRangeRad
          : chain.flexionRangeRad;
        const ik = solveTwoBoneSoftIkV2({
          hipWorldPos: fk.worldPos[upper.name],
          parentWorldRot: parentRot,
          targetWorldPos: targetAnkle,
          upperBindVec,
          lowerBindVec,
          bendSign: chain.bendSign,
          poleLocal: chain.poleLocal,
          flexionRangeRad: effectiveFlexRange,
          enableSoftDamping: cc.softDamping !== false,
        });
        if (ik.softDamped) softIkEngaged = true;

        const w = clamp(cc.weight, 0, 1);
        const qUpAnim = quatMul(quatConjugate(upper.bindLocalRotation), ik.qUpper);
        const qLowAnim = quatMul(quatConjugate(lower.bindLocalRotation), ik.qLower);
        const blendedUp = quatSlerp(localRotations[upper.name] ?? QUAT_IDENTITY, qUpAnim, w);
        const blendedLow = quatSlerp(localRotations[lower.name] ?? QUAT_IDENTITY, qLowAnim, w);

        const cUp = clampJointRomV2(blendedUp, upper.romLimit);
        const cLow = clampJointRomV2(blendedLow, lower.romLimit);
        localRotations[upper.name] = cUp.q;
        localRotations[lower.name] = cLow.q;
        if (cUp.clamped) markClamped(upper.name);
        if (cLow.clamped) markClamped(lower.name);

        if (end) {
          const fkMid = computeForwardKinematics(bindPose, rootDeltaM, localRotations, actorWorldPos, actorWorldRot);
          const curUp = quatRotateVec3(fkMid.worldRot[end.name], [0, 1, 0]);
          const alignDelta = quatFromUnitVectors(curUp, groundNormal);
          const desiredEndWorld = quatMul(alignDelta, fkMid.worldRot[end.name]);
          const endParentRot = fkMid.worldRot[lower.name];
          const endLocal = quatMul(quatConjugate(endParentRot), desiredEndWorld);
          const endAnim = quatMul(quatConjugate(end.bindLocalRotation), endLocal);
          const cEnd = clampJointRomV2(quatSlerp(localRotations[end.name] ?? QUAT_IDENTITY, endAnim, w), end.romLimit);
          localRotations[end.name] = cEnd.q;
          if (cEnd.clamped) markClamped(end.name);
        }

        const fkAfter = computeForwardKinematics(bindPose, rootDeltaM, localRotations, actorWorldPos, actorWorldRot);
        const tipBone = end ? end.name : lower.name;
        const solvedTip = vec3Add(fkAfter.worldPos[tipBone], quatRotateVec3(fkAfter.worldRot[tipBone], chain.soleLocalOffsetM));
        const res = vec3Dist(solvedTip, cc.targetWorldM);
        if (res > maxRes) maxRes = res;
      }
      if (maxRes <= MAX_CONTACT_RESIDUAL_M) break;
    }
  }

  // 4. Final ROM safety sweep
  for (const bone of bindPose.bones) {
    if (bone.name === 'root') {
      localRotations[bone.name] = [0, 0, 0, 1];
      continue;
    }
    if (hasOwn(localRotations, bone.name)) {
      const c = clampJointRomV2(localRotations[bone.name], bone.romLimit);
      localRotations[bone.name] = c.q;
      if (c.clamped) markClamped(bone.name);
    }
  }

  return { romClampedBones, pelvisDropAppliedM, softIkEngaged };
}

function clearUnplantedLegs(bindPose, fk, readFk, localRotations, constraints, groundY) {
  const planted = constraints.filter(cc => cc?.kind === 'foot_plant' && cc.weight > 0);
  if (planted.length === 0) return fk;
  const floor = groundY - 1e-6;
  for (const chain of bindPose.limbChains) {
    if (planted.some(cc => cc.limbId === chain.id || chain.bones.includes(cc.boneName))) continue;
    const lower = bindPose.bones[bindPose.boneIndex[chain.bones[1]]];
    if (!lower || !chain.bendSign || !localRotations[lower.name]) continue;
    const meshes = bindPose.supportMeshes.filter(mesh => chain.bones.indexOf(mesh.boneName) >= 1);
    const support = findLowestSupportPoint(meshes, fk, floor);
    if (!support) continue;

    // Pelvis drop for a planted foot can push the free leg below the floor.
    // Use the smallest knee flexion that clears its mesh while keeping the plant fixed.
    const original = localRotations[lower.name];
    const [rx, ry, rz] = quatToEulerXyz(original);
    const limit = lower.romLimit.rx[chain.bendSign < 0 ? 0 : 1];
    const probe = amount => {
      localRotations[lower.name] = quatFromEulerXyz(mix(rx, limit, amount), ry, rz);
      const candidateFk = readFk();
      return { fk: candidateFk, support: findLowestSupportPoint(meshes, candidateFk, floor) };
    };
    let clear = probe(1);
    if (clear.support) {
      localRotations[lower.name] = original;
      continue;
    }
    let blockedAmount = 0;
    let clearAmount = 1;
    let clearRotation = localRotations[lower.name];
    for (let step = 0; step < 7; step += 1) {
      const amount = (blockedAmount + clearAmount) / 2;
      const candidate = probe(amount);
      if (candidate.support) blockedAmount = amount;
      else {
        clearAmount = amount;
        clearRotation = localRotations[lower.name];
        clear = candidate;
      }
    }
    localRotations[lower.name] = clearRotation;
    fk = clear.fk;
  }
  return fk;
}

function relaxSupineLegs(bindPose, fk, readFk, localRotations, groundY, weight) {
  for (const chain of bindPose.limbChains) {
    if (chain.role !== 'humanoid_leg') continue;
    const hip = bindPose.bones[bindPose.boneIndex[chain.bones[0]]];
    const rotation = localRotations[hip?.name];
    if (!rotation) continue;
    const [rx, ry, rz] = quatToEulerXyz(rotation);
    const neutralPitch = clamp(0, ...hip.romLimit.rx);
    if (rx >= neutralPitch) continue;
    const meshes = bindPose.supportMeshes.filter(mesh => chain.bones.includes(mesh.boneName));
    const initial = findLowestSupportPoint(meshes, fk);
    if (!initial || initial.y <= groundY + MAX_CONTACT_RESIDUAL_M) continue;

    // Relax thigh pitch toward neutral until the heel or lower leg has support.
    // Knee flex and the upper-body rest pose remain under the authored profile.
    const targetY = mix(initial.y, groundY, weight);
    const probe = pitch => {
      localRotations[hip.name] = quatFromEulerXyz(pitch, ry, rz);
      return findLowestSupportPoint(meshes, readFk());
    };
    const neutral = probe(neutralPitch);
    if (!neutral || neutral.y > targetY) {
      localRotations[hip.name] = rotation;
      continue;
    }
    let clearPitch = rx;
    let lowerPitch = neutralPitch;
    for (let step = 0; step < 8; step += 1) {
      const pitch = (clearPitch + lowerPitch) * 0.5;
      if (probe(pitch).y >= targetY) clearPitch = pitch;
      else lowerPitch = pitch;
    }
    localRotations[hip.name] = quatFromEulerXyz(clearPitch, ry, rz);
    fk = readFk();
  }
  return fk;
}

function solveLandSupport(bindPose, rootDeltaM, localRotations, actorWorldPos, actorWorldRot, resolved, posture, constraints) {
  const readFk = () => computeForwardKinematics(bindPose, rootDeltaM, localRotations, actorWorldPos, actorWorldRot);
  let fk = readFk();
  const meshes = bindPose.supportMeshes;
  const env = resolved.environment;
  if (!meshes?.length || env?.surface !== 'land' || (resolved.kind !== 'posture' && resolved.kind !== 'gait')) {
    return { fk, contact: null };
  }

  const lockedGait = resolved.kind === 'gait' && constraints.some(cc => cc?.kind === 'foot_plant' && cc.weight > 0);
  if (lockedGait) {
    fk = clearUnplantedLegs(bindPose, fk, readFk, localRotations, constraints, env.groundYM);
  }

  const profile = resolved.postureProfile;
  const freeSupine = profile?.id === 'humanoid_bed_sleep' && !env.anchorTargets.some(target => target?.anchorId === 'back');
  const supineWeight = freeSupine ? posture?.contacts.find(contact => contact.contactId === 'back')?.weight ?? 0 : 0;
  const anchored = !freeSupine && profile?.requiredAnchors?.some(id => id === 'seat' || id === 'back' || id === 'perch');
  const settled = !anchored && posture?.contacts.some(c => c.grounded) && profile.id !== 'equine_standing_rest';
  let support = findLowestSupportPoint(meshes, fk, settled || supineWeight > 0 ? Infinity : env.groundYM - 1e-6);
  if (!support) return { fk, contact: null };

  const moveRootY = deltaY => {
    const parent = bindPose.bones[bindPose.boneIndex[bindPose.rootMotionBone]]?.parent;
    const parentRot = fk.worldRot[parent] ?? actorWorldRot;
    const localDelta = quatRotateVec3(quatConjugate(parentRot), [0, deltaY, 0]);
    for (let axis = 0; axis < 3; axis += 1) rootDeltaM[axis] += localDelta[axis];
  };

  if (lockedGait) {
    // A planted shin can overhang the hoof at deep flexion. Lift the pelvis and
    // solve the same floor anchors again so the body correction keeps the feet planted.
    for (let step = 0; step < 6; step += 1) {
      moveRootY(env.groundYM - support.y);
      solveContactsAndRomStage6(bindPose, rootDeltaM, localRotations, constraints, actorWorldPos, actorWorldRot, false);
      fk = clearUnplantedLegs(bindPose, readFk(), readFk, localRotations, constraints, env.groundYM);
      support = findLowestSupportPoint(meshes, fk, env.groundYM - 1e-6);
      if (!support) return { fk, contact: null };
    }
  }

  // Give a low-slung head room within its pitch limits before moving the whole body.
  // This keeps the torso closer to the intended support and leaves the limb pose intact.
  if (posture && env.groundYM - support.y > MAX_CONTACT_RESIDUAL_M) {
    const joints = [];
    let boneName = support.boneName;
    while (boneName && boneName !== bindPose.rootMotionBone) {
      if (/^(head|neck)(?:[._]|$)/.test(boneName)) {
        const q = localRotations[boneName];
        const bone = bindPose.bones[bindPose.boneIndex[boneName]];
        if (q && bone) joints.push({ name: boneName, q, angles: quatToEulerXyz(q), minPitch: bone.romLimit.rx[0] });
      }
      boneName = bindPose.bones[bindPose.boneIndex[boneName]]?.parent;
    }
    if (joints.length > 0) {
      let bestAmount = 0;
      for (const amount of [0.25, 0.5, 1]) {
        for (const { name, angles: [rx, ry, rz], minPitch } of joints) {
          localRotations[name] = quatFromEulerXyz(mix(rx, minPitch, amount), ry, rz);
        }
        const trialFk = readFk();
        const trial = findLowestSupportPoint(meshes, trialFk);
        if (trial && trial.y > support.y) {
          support = trial;
          fk = trialFk;
          bestAmount = amount;
          if (support.y >= env.groundYM) break;
        }
      }
      for (const { name, q, angles: [rx, ry, rz], minPitch } of joints) {
        localRotations[name] = bestAmount === 0 ? q : quatFromEulerXyz(mix(rx, minPitch, bestAmount), ry, rz);
      }
    }
  }

  const deltaY = env.groundYM - support.y;
  if (settled || deltaY > 0 || supineWeight > 0) {
    moveRootY(settled || deltaY > 0 ? deltaY : deltaY * supineWeight);
    fk = readFk();
  }
  if (supineWeight > 0) {
    fk = relaxSupineLegs(bindPose, fk, readFk, localRotations, env.groundYM, settled ? 1 : supineWeight);
  }
  if (!settled) return { fk, contact: null };
  const solved = vec3Add(fk.worldPos[support.boneName], quatRotateVec3(fk.worldRot[support.boneName], support.localM));
  return {
    fk,
    contact: {
      contactId: 'ground_surface',
      boneName: support.boneName,
      grounded: true,
      weight: 1,
      targetWorldM: [solved[0], env.groundYM, solved[2]],
      solvedWorldM: solved,
      residualM: Math.abs(solved[1] - env.groundYM),
      slipM: 0,
    },
  };
}

// ============================================================================
// 10-Stage Unified Pose Commit Pipeline (`evaluateMotionPoseV2`)
// ============================================================================

export function createMotionRuntimeStateV2(initial = {}) {
  return {
    simMs: Number.isFinite(initial.simMs) ? initial.simMs : 0,
    lastActivity: initial.lastActivity ?? null,
    previousPose: null,
    transitionElapsedMs: 0,
    transitionDurationMs: 0,
    strideClock: createStrideClockV2('walk', initial.lead ?? 'L', initial.presentationMode ?? PRESENTATION_MODES.REAL_MOVE),
    previousContacts: Object.create(null),
    evalCount: 0,
    lastRequest: null,
  };
}

function sampleCompiledTemplateAtPhase(template, phase) {
  const out = Object.create(null);
  if (!template?.channels) return out;
  const p = phase - Math.floor(phase);
  for (const [bone, ch] of Object.entries(template.channels)) {
    const samples = ch?.localQuaternions;
    if (!Array.isArray(samples) || samples.length === 0) continue;
    if (samples.length === 1) {
      out[bone] = quatNormalize(samples[0][1]);
      continue;
    }
    let idx = 0;
    while (idx < samples.length - 1 && samples[idx + 1][0] < p) idx += 1;
    const [t0, q0] = samples[idx];
    const [t1, q1] = samples[Math.min(samples.length - 1, idx + 1)];
    const u = t1 > t0 ? clamp((p - t0) / (t1 - t0), 0, 1) : 0;
    out[bone] = quatSlerp(q0, q1, u);
  }
  return out;
}

/**
 * Execute the exact 10-stage Motion Program v2 Pose Commit Pipeline.
 *
 * Signature supports both `(program, rigBindPose, state, dt)` (where `state.request` holds
 * the resolved or raw request) AND `(program, rigBindPose, state, dt, request)`.
 */
export function evaluateMotionPoseV2(program, rigBindPoseInput, stateInput, dtSec = 0, requestOverride = null) {
  const idx = prepareMotionProgramV2(program);
  const bindPose = compileRigBindPose(rigBindPoseInput, program);
  const state = stateInput ?? createMotionRuntimeStateV2();
  const dt = Math.max(0, Number.isFinite(dtSec) ? dtSec : 0);
  const dtMs = Math.round(dt * 1000);
  const request = requestOverride ?? state.request ?? {};

  const simMs = Number.isFinite(request.simMs) ? request.simMs : state.simMs + dtMs;
  const resolved = request.__resolvedV2 ? request : resolveMotionV2(program, { topology: bindPose.topology, boundAnchors: bindPose.boundAnchors, ...request });
  if (!resolved.ok) {
    return {
      ok: false,
      route: resolved.route ?? 'v2',
      isV2Migrated: true,
      legacyOverrideSkipped: true,
      reason: resolved.reason,
      approvedFallback: resolved.approvedFallback ?? null,
      resolved,
    };
  }
  if (resolved.route === 'legacy') {
    return {
      ok: true,
      route: 'legacy',
      isV2Migrated: false,
      legacyOverrideSkipped: false,
      resolved,
    };
  }

  const stageTrace = [];
  const activeLayers = [];
  const pushLayer = (id) => {
    if (id && !activeLayers.includes(id)) activeLayers.push(id);
  };
  const suppressedLayers = new Set(resolved.suppressedLayers ?? []);
  const events = [];

  // -------------------------------------------------------------------------
  // Stage 1: read_immutable_bind_pose
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[0]);
  const localRotations = Object.create(null);
  for (const name of bindPose.boneNames) {
    localRotations[name] = [0, 0, 0, 1];
  }
  const rootDeltaM = [0, 0, 0];

  // -------------------------------------------------------------------------
  // Stage 2: sample_base_locomotion_or_posture
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[1]);
  let avianMetrics = null;
  let gaitMetrics = null;
  let postureMetrics = null;
  let combatMetrics = null;
  let speciesClipMetrics = null;
  let speciesClipJawOpenRad = null;
  let solverContacts = [];
  let solverRomClamped = [];
  let solverInversion = false;

  const writeEulersToPose = (eulerMap, weight = 1, excluded = null) => {
    const main = bindPose.rootMotionBone;
    const useMainAsPelvis = resolved.kind === 'posture' && !hasOwn(bindPose.boneIndex, 'pelvis') && main !== 'root';
    for (const [bone, ang] of Object.entries(eulerMap)) {
      if (bone === 'root' || (excluded && excluded.has(bone))) continue;
      if (useMainAsPelvis && bone === main && eulerMap.pelvis) continue;
      const target = useMainAsPelvis && bone === 'pelvis' ? main : bindPose.limbChannelTargets?.[bone] ?? bone;
      if (!hasOwn(bindPose.boneIndex, target) && !request.preserveAllSolverBones) continue;
      let q = quatFromEulerXyz(ang[0], ang[1], ang[2]);
      if (useMainAsPelvis && bone === 'pelvis' && eulerMap[main]) q = quatMul(q, quatFromEulerXyz(...eulerMap[main]));
      localRotations[target] = weight >= 0.999 ? q : quatSlerp(localRotations[target] ?? QUAT_IDENTITY, q, weight);
    }
  };

  if (resolved.kind === 'posture') {
    pushLayer(resolved.layerId ?? 'posture_rest');
    const elapsedMs = Number.isFinite(request.postureElapsedMs) ? Math.max(0, request.postureElapsedMs) : simMs;
    const pRes = evaluatePostureV2(resolved, elapsedMs, { ...request, rigMetrics: request.rigMetrics ?? bindPose.rigMetrics });
    postureMetrics = pRes;
    avianMetrics = pRes.avianMetrics ?? null;
    rootDeltaM[0] = pRes.rootDeltaM[0];
    rootDeltaM[1] = pRes.rootDeltaM[1];
    rootDeltaM[2] = pRes.rootDeltaM[2];
    writeEulersToPose(pRes.boneEulerXyz, 1);
    solverContacts = pRes.contacts ?? [];
    if (Array.isArray(pRes.romClampedBones)) solverRomClamped.push(...pRes.romClampedBones);
    if (pRes.inversionDetected) solverInversion = true;
    for (const s of pRes.suppressedLayers ?? []) suppressedLayers.add(s);
    for (const ev of pRes.events ?? []) events.push({ ...ev, simMs });
  } else if (resolved.kind === 'gait') {
    pushLayer('base_locomotion');
    const gProfile = resolved.gaitProfile;
    const gRes = stepGaitV2(gProfile, state.strideClock, dt, {
      requestedGait: resolved.gaitKey,
      speedMps: request.speedMps ?? (Number.isFinite(request.speedMmS) ? request.speedMmS / 1000 : undefined),
      distanceDeltaM: Number.isFinite(request.distanceDeltaM) ? request.distanceDeltaM : undefined,
      lead: request.lead,
      slopePitchRad: request.slopePitchRad ?? 0,
      presentationMode: resolved.presentationMode,
      phaseOverride: request.phaseOverride,
      snapSpeed: request.snapSpeed === true || dt === 0,
      rigMetrics: request.rigMetrics ?? bindPose.rigMetrics,
    });
    gaitMetrics = gRes;
    rootDeltaM[0] = gRes.rootDeltaM[0];
    rootDeltaM[1] = gRes.rootDeltaM[1];
    rootDeltaM[2] = gRes.rootDeltaM[2];
    writeEulersToPose(gRes.boneEulerXyz, 1);
    solverContacts = gRes.contacts ?? [];
  } else if (resolved.kind === 'species_action_clip' || resolved.kind === 'revamp_action_clip') {
    pushLayer(resolved.layerId ?? 'full_body_combat');
    const topoToArch = {
      humanoid: 'biped',
      avian: 'avian',
      winged_drake: 'winged_drake',
      arachnid: 'arachnid',
      aquatic: 'serpentine_aquatic',
      serpentine: 'serpentine',
      slime_amorphous: 'slime_elemental',
      equine: 'quadruped',
      ruminant: 'quadruped',
      canid_felid: 'quadruped',
      swine_bear: 'quadruped',
    };
    const clipArch = topoToArch[bindPose.topology] ?? 'quadruped';
    const scratchJoints = bindPose.bones.map((bone) => ({
      name: bone.name,
      parentId: bone.parent,
      main: bone.name === bindPose.rootMotionBone,
      pivotLocal: { x: bone.bindLocalOffsetM[0], y: bone.bindLocalOffsetM[1], z: bone.bindLocalOffsetM[2] },
      position: { x: bone.bindLocalOffsetM[0], y: bone.bindLocalOffsetM[1], z: bone.bindLocalOffsetM[2] },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    }));
    const dims = {
      heightM: Math.max(0.2, bindPose.rigMetrics?.bodyHeightM ?? resolved.species?.bodyMetrics?.standingHeightM ?? 1.2),
      lengthM: Math.max(0.2, bindPose.rigMetrics?.bodyLengthM ?? 1.2),
    };
    const sampled = sampleCreaturePose(resolved.activityId, simMs / 1000, { joints: scratchJoints, archetype: clipArch }, { archetype: clipArch, dims });
    const eulerMap = Object.create(null);
    for (const sj of scratchJoints) {
      if (sj.name === 'root') continue;
      if (sj.main) {
        rootDeltaM[0] = sj.position.x - sj.pivotLocal.x;
        rootDeltaM[1] = sj.position.y - sj.pivotLocal.y;
        rootDeltaM[2] = sj.position.z - sj.pivotLocal.z;
      }
      if (sj.name === 'jaw' || sj.name === 'beak_lower') {
        speciesClipJawOpenRad = sj.rotation.x;
      }
      eulerMap[sj.name] = [sj.rotation.x, sj.rotation.y, sj.rotation.z];
    }
    writeEulersToPose(eulerMap, 1, FACIAL_BONE_SET);
    const skillSpec = getSpeciesSkillClip(resolved.activityId);
    const skillVfxEvent = skillSpec
      ? sampleSkillVfxEvent(resolved.activityId, simMs / 1000, skillSpec.duration, bindPose.boneIndex)
      : null;
    speciesClipMetrics = {
      clipId: resolved.activityId,
      group: resolved.speciesClipRule?.group ?? resolved.revampClipSpec?.group ?? 'wild_species',
      deltaMag: sampled.deltaMag,
      scale: sampled.scale,
      vfxEvent: skillVfxEvent,
    };
  } else if (resolved.kind === 'template') {
    pushLayer(resolved.layerId ?? 'base_locomotion');
    const tpl = idx.templateById.get(resolved.activityId) ?? idx.templateById.get('idle_alert');
    if (tpl) {
      const dur = Math.max(1, tpl.durationMs ?? 1000);
      const sampled = sampleCompiledTemplateAtPhase(tpl, (simMs % dur) / dur);
      for (const [b, q] of Object.entries(sampled)) {
        if (b !== 'root' && hasOwn(bindPose.boneIndex, b)) localRotations[b] = q;
      }
    }
  } else if (resolved.kind === 'combat') {
    // Base idle stance before Stage 4 upper-body/full-body combat override.
    pushLayer('base_locomotion');
  }

  // -------------------------------------------------------------------------
  // Stage 3: posture_transition_and_crossfade (strictly BEFORE Stage 6 IK/ROM!)
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[2]);
  const crossfadeMs = Number.isFinite(request.crossfadeDurationMs) ? request.crossfadeDurationMs : 0;
  const postureIdentity = motionPostureIdentity(resolved);
  if (state.lastActivity && (state.lastActivity !== resolved.activityId || state.lastPostureIdentity !== postureIdentity) && state.previousPose && crossfadeMs > 0) {
    state.transitionDurationMs = crossfadeMs;
    state.transitionElapsedMs = 0;
  }
  let crossfadeWeight = 1;
  if (state.transitionDurationMs > 0 && state.previousPose && state.transitionElapsedMs < state.transitionDurationMs) {
    state.transitionElapsedMs = Math.min(state.transitionDurationMs, state.transitionElapsedMs + dtMs);
    crossfadeWeight = smoothstep(state.transitionElapsedMs / state.transitionDurationMs);
    const prevR = state.previousPose.localRotations;
    const prevD = state.previousPose.rootDeltaM;
    rootDeltaM[0] = mix(prevD[0], rootDeltaM[0], crossfadeWeight);
    rootDeltaM[1] = mix(prevD[1], rootDeltaM[1], crossfadeWeight);
    rootDeltaM[2] = mix(prevD[2], rootDeltaM[2], crossfadeWeight);
    for (const bone of Object.keys(localRotations)) {
      if (bone === 'root') continue;
      if (hasOwn(prevR, bone)) {
        localRotations[bone] = quatSlerp(prevR[bone], localRotations[bone], crossfadeWeight);
      }
    }
  }

  // -------------------------------------------------------------------------
  // Stage 4: upper_body_combat_and_equipment_override (mutually exclusive layers)
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[3]);
  const combatReq = resolved.kind === 'combat' ? resolved : request.upperCombatResolved ?? null;
  if (combatReq && combatReq.combatSet) {
    const combatLayerId = combatReq.combatSet.layerId;
    if (!suppressedLayers.has(combatLayerId)) {
      const layerCheck = validateActiveLayerSetV2(idx, [...activeLayers.filter((l) => l !== 'base_locomotion'), combatLayerId]);
      if (!layerCheck.ok) {
        return {
          ok: false,
          route: 'v2',
          isV2Migrated: true,
          legacyOverrideSkipped: true,
          reason: 'LayerPriorityConflict',
          detail: layerCheck,
        };
      }
      pushLayer(combatLayerId);
      const cRes = evaluateCombatV2(idx, combatReq, simMs, request);
      combatMetrics = cRes;
      const layerSpec = idx.layerById.get(combatLayerId);
      const excluded = new Set(layerSpec?.excludedBones ?? []);
      const weights = layerSpec?.boneWeights ?? null;

      for (const [bone, q] of Object.entries(cRes.localQuats)) {
        if (bone === 'root' || excluded.has(bone)) continue;
        if (!hasOwn(bindPose.boneIndex, bone) && !request.preserveAllSolverBones) continue;
        const w = weights && hasOwn(weights, bone) ? weights[bone] : 1;
        if (w <= 0) continue;
        localRotations[bone] = w >= 0.999 ? q : quatSlerp(localRotations[bone] ?? QUAT_IDENTITY, q, w);
      }
      if (cRes.contacts.length > 0) solverContacts = solverContacts.concat(cRes.contacts);
      if (cRes.romClampedBones.length > 0) solverRomClamped.push(...cRes.romClampedBones);
      if (cRes.inversionDetected) solverInversion = true;
      for (const ev of cRes.events) events.push(ev);
    }
  }

  // -------------------------------------------------------------------------
  // Stage 5: additive_breath_head_look_ear_tail
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[4]);
  const additive = request.additive ?? null;
  if (additive && !suppressedLayers.has('head_look_at')) {
    const yaw = Number.isFinite(additive.headLookYawRad) ? clamp(additive.headLookYawRad, -0.9, 0.9) : 0;
    const pitch = Number.isFinite(additive.headLookPitchRad) ? clamp(additive.headLookPitchRad, -0.55, 0.55) : 0;
    if (Math.abs(yaw) > 1e-5 || Math.abs(pitch) > 1e-5) {
      pushLayer('head_look_at');
      if (hasOwn(localRotations, 'neck')) {
        localRotations.neck = quatMul(localRotations.neck, quatFromEulerXyz(pitch * 0.4, yaw * 0.4, 0));
      }
      if (hasOwn(localRotations, 'head')) {
        localRotations.head = quatMul(localRotations.head, quatFromEulerXyz(pitch * 0.6, yaw * 0.6, 0));
      }
    }
  }
  if (additive && !suppressedLayers.has('additive_breath_recoil')) {
    const breathAmp = Number.isFinite(additive.breathAmplitudeRad) ? additive.breathAmplitudeRad : 0;
    if (Math.abs(breathAmp) > 1e-6) {
      pushLayer('additive_breath_recoil');
      const bVal = Math.sin((simMs / 1000) * 0.4 * TAU) * breathAmp;
      const chestBone = hasOwn(localRotations, 'chest') ? 'chest' : hasOwn(localRotations, 'torso') ? 'torso' : null;
      if (chestBone) {
        localRotations[chestBone] = quatMul(localRotations[chestBone], quatFromEulerXyz(bVal, 0, 0));
      }
    }
    if (Number.isFinite(additive.earPitchRad) && Math.abs(additive.earPitchRad) > 1e-6) {
      for (const eb of ['ear_L', 'ear_R']) {
        if (hasOwn(localRotations, eb)) {
          localRotations[eb] = quatMul(localRotations[eb], quatFromEulerXyz(additive.earPitchRad, 0, 0));
        }
      }
    }
    if (Number.isFinite(additive.tailWagRad) && Math.abs(additive.tailWagRad) > 1e-6) {
      for (const tb of ['tail_0', 'tail_1', 'tail_2']) {
        if (hasOwn(localRotations, tb)) {
          localRotations[tb] = quatMul(localRotations[tb], quatFromEulerXyz(0, additive.tailWagRad, 0));
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // Stage 6: joint_rom_and_contact_ik_joint_solve
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[5]);
  const actorWorldPos = isFiniteVec3(request.actorWorldPos) ? request.actorWorldPos : [0, 0, 0];
  const actorWorldRot = Array.isArray(request.actorWorldRot) && request.actorWorldRot.length === 4 ? quatNormalize(request.actorWorldRot) : QUAT_IDENTITY;
  const contactConstraints = Array.isArray(request.contactConstraints) ? request.contactConstraints : [];
  const skipGenericRom = resolved.kind === 'posture' && (resolved.postureProfile?.isTerminal || !resolved.postureProfile?.isVoluntaryRest);

  let stage6Res = { romClampedBones: [], pelvisDropAppliedM: 0, softIkEngaged: false };
  if (!skipGenericRom) {
    if (contactConstraints.length > 0) pushLayer('ik_contact_constraint');
    stage6Res = solveContactsAndRomStage6(bindPose, rootDeltaM, localRotations, contactConstraints, actorWorldPos, actorWorldRot);
    for (const b of stage6Res.romClampedBones) {
      if (!solverRomClamped.includes(b)) solverRomClamped.push(b);
    }
  } else {
    localRotations.root = [0, 0, 0, 1];
  }

  // -------------------------------------------------------------------------
  // Stage 7: forward_kinematics_revalidation
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[6]);
  const { fk: finalFk, contact: groundContact } = solveLandSupport(
    bindPose, rootDeltaM, localRotations, actorWorldPos, actorWorldRot, resolved, postureMetrics, contactConstraints,
  );
  const invertedBones = skipGenericRom ? [] : detectJointInversionsV2(bindPose, localRotations);
  const inversionDetected = solverInversion || invertedBones.length > 0;

  const finalContacts = [];
  for (const cc of contactConstraints) {
    if (!cc || cc.kind !== 'foot_plant') continue;
    const chain = bindPose.limbChains.find((l) => l.id === cc.limbId || l.bones.includes(cc.boneName));
    const tipBone = chain ? chain.bones[chain.bones.length - 1] : cc.boneName;
    const tipOff = chain ? chain.soleLocalOffsetM : [0, 0, 0];
    const solvedPos = finalFk.worldPos[tipBone]
      ? vec3Add(finalFk.worldPos[tipBone], quatRotateVec3(finalFk.worldRot[tipBone], tipOff))
      : [0, 0, 0];
    const residualM = vec3Dist(solvedPos, cc.targetWorldM);
    const prevPos = state.previousContacts[cc.contactId ?? tipBone];
    const slipM = cc.weight >= 0.99 && prevPos ? Math.hypot(solvedPos[0] - prevPos[0], solvedPos[2] - prevPos[2]) : 0;
    finalContacts.push({
      contactId: cc.contactId ?? `${tipBone}_sole`,
      boneName: tipBone,
      grounded: cc.weight > 0,
      weight: cc.weight,
      targetWorldM: [...cc.targetWorldM],
      solvedWorldM: solvedPos,
      residualM,
      slipM,
    });
  }
  const mergedContacts = finalContacts.length > 0 ? finalContacts : groundContact ? [groundContact] : solverContacts;
  let maxContactResidualM = 0;
  for (const c of mergedContacts) {
    if (Number.isFinite(c.residualM) && c.residualM > maxContactResidualM) {
      maxContactResidualM = c.residualM;
    }
  }

  // -------------------------------------------------------------------------
  // Stage 8: face_eye_expression_independent_channel (STRICTLY ISOLATED!)
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[7]);
  const frozenRootDelta = [rootDeltaM[0], rootDeltaM[1], rootDeltaM[2]];
  const frozenNonFacial = Object.create(null);
  for (const [bone, q] of Object.entries(localRotations)) {
    if (!FACIAL_BONE_SET.has(bone)) frozenNonFacial[bone] = [q[0], q[1], q[2], q[3]];
  }

  const facialOutputs = Object.create(null);
  const facialReq = request.facial ?? (speciesClipJawOpenRad !== null ? { jawOpenRad: speciesClipJawOpenRad } : null);
  if (facialReq && typeof facialReq === 'object') {
    pushLayer('face_eye_expression');
    const jawRx = clamp(Number.isFinite(facialReq.jawOpenRad) ? facialReq.jawOpenRad : 0, 0, 0.7156);
    const blinkL = clamp(Number.isFinite(facialReq.blinkL) ? facialReq.blinkL : Number.isFinite(facialReq.blink) ? facialReq.blink : 0, 0, 1);
    const blinkR = clamp(Number.isFinite(facialReq.blinkR) ? facialReq.blinkR : Number.isFinite(facialReq.blink) ? facialReq.blink : 0, 0, 1);
    const browL = clamp(Number.isFinite(facialReq.browPitchL) ? facialReq.browPitchL : 0, -0.35, 0.35);
    const browR = clamp(Number.isFinite(facialReq.browPitchR) ? facialReq.browPitchR : 0, -0.35, 0.35);

    const facialWrites = {
      jaw: quatFromEulerXyz(jawRx, 0, 0),
      'eyelid.L': quatFromEulerXyz(blinkL * 0.85, 0, 0),
      'eyelid.R': quatFromEulerXyz(blinkR * 0.85, 0, 0),
      'brow.L': quatFromEulerXyz(browL, 0, 0),
      'brow.R': quatFromEulerXyz(browR, 0, 0),
    };
    for (const [fBone, fq] of Object.entries(facialWrites)) {
      facialOutputs[fBone] = fq;
      if (hasOwn(bindPose.boneIndex, fBone)) {
        localRotations[fBone] = fq;
      }
    }
  }

  // Assert strict zero mutation of non-facial bones and rootDeltaM in Stage 8.
  let stage8IsolationVerified =
    rootDeltaM[0] === frozenRootDelta[0] &&
    rootDeltaM[1] === frozenRootDelta[1] &&
    rootDeltaM[2] === frozenRootDelta[2];
  if (stage8IsolationVerified) {
    for (const [bone, prevQ] of Object.entries(frozenNonFacial)) {
      const curQ = localRotations[bone];
      if (!curQ || curQ[0] !== prevQ[0] || curQ[1] !== prevQ[1] || curQ[2] !== prevQ[2] || curQ[3] !== prevQ[3]) {
        stage8IsolationVerified = false;
        break;
      }
    }
  }
  if (!stage8IsolationVerified) {
    throw new Error('Stage 8 facial isolation violation: non-facial bone or rootDeltaM mutated after Stage 7');
  }

  // -------------------------------------------------------------------------
  // Stage 9: single_commit_final_skeleton
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[8]);
  const outputBoneNames = Object.keys(localRotations);
  const outputLocalRotations = [];
  const poseEulerRotation = Object.create(null);
  for (let i = 0; i < outputBoneNames.length; i += 1) {
    const b = outputBoneNames[i];
    const q = b === 'root' ? [0, 0, 0, 1] : quatNormalize(localRotations[b]);
    localRotations[b] = q;
    outputLocalRotations.push(q);
    poseEulerRotation[b] = b === 'root' ? [0, 0, 0] : quatToEulerXyz(q);
  }

  // Update persistent runtime state atomically
  state.simMs = simMs;
  state.lastActivity = resolved.activityId;
  state.lastPostureIdentity = postureIdentity;
  state.evalCount = (state.evalCount ?? 0) + 1;
  state.previousPose = {
    rootDeltaM: [...rootDeltaM],
    localRotations: Object.fromEntries(outputBoneNames.map((b, i) => [b, [...outputLocalRotations[i]]])),
  };
  for (const c of mergedContacts) {
    if (c.grounded && isFiniteVec3(c.solvedWorldM)) {
      state.previousContacts[c.contactId] = [...c.solvedWorldM];
    } else {
      delete state.previousContacts[c.contactId];
    }
  }

  // -------------------------------------------------------------------------
  // Stage 10: secondary_cloth_garment_weapon_follow (READ-ONLY)
  // -------------------------------------------------------------------------
  stageTrace.push(POSE_COMMIT_STAGES[9]);
  const committedFk = computeForwardKinematics(bindPose, rootDeltaM, localRotations, actorWorldPos, actorWorldRot);
  const secondaryFollows = Object.create(null);
  for (const sock of bindPose.sockets) {
    const pPos = committedFk.worldPos[sock.parentBone] ?? actorWorldPos;
    const pRot = committedFk.worldRot[sock.parentBone] ?? actorWorldRot;
    secondaryFollows[sock.socketId] = Object.freeze({
      socketId: sock.socketId,
      parentBone: sock.parentBone,
      worldPositionM: Object.freeze(vec3Add(pPos, quatRotateVec3(pRot, sock.localOffsetM))),
      worldRotation: Object.freeze(quatMul(pRot, sock.localRotation)),
    });
  }

  const commitOrderVerified =
    stageTrace.length === POSE_COMMIT_STAGES.length &&
    stageTrace.every((s, i) => s === POSE_COMMIT_STAGES[i]);

  const diagnostics = {
    resolvedActivity: resolved.activityId,
    resolvedTopology: resolved.resolvedTopology,
    speciesId: resolved.speciesId,
    presentationMode: resolved.presentationMode,
    activeLayers,
    romClampedBones: solverRomClamped,
    maxContactResidualM,
    inversionDetected,
    invertedBones,
    fkRevalidated: true,
    stage8IsolationVerified,
    commitOrderVerified,
    stageTrace,
    pelvisDropAppliedM: stage6Res.pelvisDropAppliedM,
    softIkEngaged: stage6Res.softIkEngaged,
    crossfadeWeight,
  };

  const poseFrame = {
    schemaVersion: MOTION_V2_SCHEMA_VERSION,
    simMs,
    rootDeltaM: [...rootDeltaM],
    boneNames: outputBoneNames,
    localRotations: outputLocalRotations,
    contacts: mergedContacts,
    events,
    diagnostics,
  };

  return {
    ok: true,
    route: 'v2',
    isV2Migrated: true,
    legacyOverrideSkipped: true,
    poseFrame,
    poseEuler: {
      mainDelta: [...rootDeltaM],
      rotation: poseEulerRotation,
    },
    worldTransforms: committedFk,
    secondaryFollows,
    facialOutputs,
    diagnostics,
    metrics: {
      avian: avianMetrics,
      gait: gaitMetrics,
      combat: combatMetrics,
      posture: postureMetrics,
      speciesClip: speciesClipMetrics,
    },
  };
}

/**
 * Single atomic commit helper applying a MotionPoseFrameV2 to a JS skeleton/handle
 * without invoking any legacy animation pass.
 */
export function applyPoseFrameV2(targetJoints, poseFrame, options = {}) {
  if (!targetJoints || !poseFrame) return 0;
  const jointList = Array.isArray(targetJoints) ? targetJoints : Object.values(targetJoints);
  const byName = new Map();
  for (const j of jointList) {
    if (j && typeof j.name === 'string') byName.set(j.name, j);
  }
  const commitFn = typeof options.commitJoint === 'function' ? options.commitJoint : null;
  const mainName = options.mainBoneName ?? (byName.has('pelvis') ? 'pelvis' : byName.has('torso') ? 'torso' : null);

  // Reset all joints cleanly to bind before single atomic commit
  for (const j of byName.values()) {
    if (j.pivotLocal && j.position) {
      j.position.x = j.pivotLocal.x ?? 0;
      j.position.y = j.pivotLocal.y ?? 0;
      j.position.z = j.pivotLocal.z ?? 0;
    }
    if (j.rotation) {
      j.rotation.x = 0;
      j.rotation.y = 0;
      j.rotation.z = 0;
    }
    if (TONGUE_BONE_RE.test(j.name || '')) {
      if (j.scale && typeof j.scale.set === 'function') j.scale.set(0.001, 0.001, 0.001);
      else if (j.scale && typeof j.scale === 'object') { j.scale.x = 0.001; j.scale.y = 0.001; j.scale.z = 0.001; }
      else j.scale = { x: 0.001, y: 0.001, z: 0.001 };
    }
  }

  const syncObject3D = (joint) => {
    if (commitFn) {
      commitFn(joint);
      return;
    }
    if (joint.object3D) {
      if (joint.rotation && typeof joint.object3D.rotation?.set === 'function') {
        joint.object3D.rotation.set(joint.rotation.x, joint.rotation.y, joint.rotation.z);
      }
      if (joint.position && typeof joint.object3D.position?.set === 'function') {
        joint.object3D.position.set(joint.position.x, joint.position.y, joint.position.z);
      }
      if (joint.scale && typeof joint.object3D.scale?.set === 'function') {
        joint.object3D.scale.set(joint.scale.x, joint.scale.y, joint.scale.z);
      }
    }
  };

  let written = 0;
  for (let i = 0; i < poseFrame.boneNames.length; i += 1) {
    const name = poseFrame.boneNames[i];
    const q = poseFrame.localRotations[i];
    const joint = byName.get(name);
    if (!joint) continue;
    if (name === 'root') {
      if (joint.rotation) {
        joint.rotation.x = 0;
        joint.rotation.y = 0;
        joint.rotation.z = 0;
      }
      syncObject3D(joint);
      continue;
    }
    const [rx, ry, rz] = quatToEulerXyz(q);
    if (joint.rotation) {
      joint.rotation.x = Number.isFinite(rx) ? rx : 0;
      joint.rotation.y = Number.isFinite(ry) ? ry : 0;
      joint.rotation.z = Number.isFinite(rz) ? rz : 0;
    }
    if (name === mainName && joint.position && joint.pivotLocal) {
      joint.position.x = (joint.pivotLocal.x ?? 0) + (poseFrame.rootDeltaM[0] ?? 0);
      joint.position.y = (joint.pivotLocal.y ?? 0) + (poseFrame.rootDeltaM[1] ?? 0);
      joint.position.z = (joint.pivotLocal.z ?? 0) + (poseFrame.rootDeltaM[2] ?? 0);
    }
    syncObject3D(joint);
    written += 1;
  }

  // Sync untouched bones once so bind reset is reflected atomically
  const writtenSet = new Set(poseFrame.boneNames);
  for (const [name, joint] of byName.entries()) {
    if (!writtenSet.has(name)) syncObject3D(joint);
  }
  return written;
}
