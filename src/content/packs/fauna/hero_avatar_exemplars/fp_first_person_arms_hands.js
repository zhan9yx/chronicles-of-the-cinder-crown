/**
 * @file src/content/packs/fauna/hero_avatar_exemplars/fp_first_person_arms_hands.js
 * Bespoke First-Person Sculpted Arms & Hands Micro-Voxel Asset (0.006 m pitch).
 *
 * Engineered specifically for close-up 1.62 m / 72 deg FOV first-person
 * foreground viewing (~25-65 cm from camera):
 * - Bilateral 5-bone articulated foreground arm & hand chains
 *   (`forearm.R`, `wrist.R`, `hand.R`, `thumb.R`, `fingers.R`,
 *    `forearm.L`, `wrist.L`, `hand.L`, `thumb.L`, `fingers.L`) + `root`.
 * - Tailored royal-blue/slate adventurer sleeve cuff with sculpted drape folds,
 *   embroidered gold cuff trim, and 2+ voxel folded cream-linen inner cuff.
 * - Articulated leather-and-brass adventurer vambrace/bracer with rolled welt
 *   edges, dorsal contour plate, waxed-linen saddle stitching, underside lacing,
 *   twin oiled-leather cinch straps, and sculpted hollow-frame brass buckles
 *   with central prongs & rivets (`VoxelV3SurfaceCraft.paint()` micro-grain).
 * - Anatomically sculpted wrist, cupped palm with thenar/hypothenar mounds and
 *   metacarpal tendons, opposable thumb, and 4 individually separated curled
 *   3-phalanx fingers with MCP/PIP/DIP knuckles & subtle nails (`skin_living`
 *   semantic ID 32, smooth `blendBase = 0.90` warm skin shading).
 * - Pure-data `gripSockets` (`weapon_grip_R`, `bucket_handle_R`, `staff_grip_R`,
 *   `torch_grip_L`, `spell_palm_L`) aligned directly inside the curled grip
 *   cavities for mastercraft `.glb` weapons, buckets, staffs, pickaxes & lanterns.
 * - Dual-LOD (`LOD0` 0.006 m, `LOD1` 0.012 m), zero `three` imports, zero
 *   top-level build invocation.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'fp_first_person_arms_hands';
export const VOXEL_SIZE = 0.006;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;

export const LOD_VOXEL_SIZES = Object.freeze({
  LOD0: 0.006,
  LOD1: 0.012,
});

export const SEMANTIC_MATERIAL_IDS = Object.freeze({
  forged_metal: 9,
  brass: 10,
  fabric: 12,
  silk: 13,
  leather: 14,
  skin_living: 32,
});

export const SKIN_SHADING_PROFILE = Object.freeze({
  semanticKey: 'skin_living',
  semanticId: 32,
  blendBase: 0.90,
  baseHex: '#e3b490',
  warmHex: '#d7a17d',
  knuckleRoseHex: '#dc9a7b',
  palmShadeHex: '#cc9470',
  undersideShadeHex: '#c28a68',
  nailHex: '#eed6c4',
});

export const FP_VIEW_CONFIG = Object.freeze({
  eyeHeightMeters: 1.62,
  fovDeg: 72,
  nearClipMeters: 0.06,
  viewingDistanceMeters: Object.freeze([0.25, 0.65]),
  cameraMountOffset: Object.freeze({ x: 0.003, y: -0.324, z: -0.381 }),
  coordinateConvention: 'camera_space_right_handed_neg_z_forward',
});

export const BONE_NAMES = Object.freeze([
  'root',
  'forearm.R',
  'wrist.R',
  'hand.R',
  'thumb.R',
  'fingers.R',
  'forearm.L',
  'wrist.L',
  'hand.L',
  'thumb.L',
  'fingers.L',
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'hit_flinch',
]);

export const FP_VIEWMODEL_CLIPS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swing',
  'cast',
  'pour',
  'block',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.65,
  sway: 0.018,
  lateral: 0.012,
  counter: 0.06,
  breathHz: 0.34,
  breath: 0.004,
  curiosity: 0.08,
  windup: 0.14,
  strike: 0.12,
  recovery: 0.22,
});

export const FP_JOINT_LIMITS = Object.freeze({
  'forearm.R': jointLimits('forearm.R', false, { rx: [-0.95, 0.75], ry: [-0.65, 0.65], rz: [-0.55, 0.55], bend: 0.95 }),
  'wrist.R': jointLimits('wrist.R', false, { rx: [-0.68, 0.68], ry: [-0.45, 0.45], rz: [-0.75, 0.75], bend: 0.72 }),
  'hand.R': jointLimits('hand.R', false, { rx: [-0.45, 0.45], ry: [-0.32, 0.32], rz: [-0.42, 0.42], bend: 0.48 }),
  'thumb.R': jointLimits('thumb.R', false, { rx: [-0.55, 0.65], ry: [-0.55, 0.55], rz: [-0.45, 0.45] }),
  'fingers.R': jointLimits('fingers.R', false, { rx: [-0.85, 0.55], ry: [-0.18, 0.18], rz: [-0.35, 0.35] }),
  'forearm.L': jointLimits('forearm.L', false, { rx: [-0.95, 0.75], ry: [-0.65, 0.65], rz: [-0.55, 0.55], bend: 0.95 }),
  'wrist.L': jointLimits('wrist.L', false, { rx: [-0.68, 0.68], ry: [-0.45, 0.45], rz: [-0.75, 0.75], bend: 0.72 }),
  'hand.L': jointLimits('hand.L', false, { rx: [-0.45, 0.45], ry: [-0.32, 0.32], rz: [-0.42, 0.42], bend: 0.48 }),
  'thumb.L': jointLimits('thumb.L', false, { rx: [-0.55, 0.65], ry: [-0.55, 0.55], rz: [-0.45, 0.45] }),
  'fingers.L': jointLimits('fingers.L', false, { rx: [-0.85, 0.55], ry: [-0.18, 0.18], rz: [-0.35, 0.35] }),
});

/* ==========================================================================
 * PURE-DATA VECTOR / FRAME / MATRIX MATH (ZERO THREE.JS IMPORTS)
 * ========================================================================== */

function vAdd(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function vSub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function vScale(a, s) {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function vDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vCross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function vLen(a) {
  return Math.hypot(a[0], a[1], a[2]);
}

function vNorm(a) {
  const l = vLen(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function r4(v) {
  return Math.round(v * 10000) / 10000;
}

function basisToQuaternion(bx, by, bz) {
  // Columns: bx (X), by (Y), bz (Z) — right-handed orthonormal 3x3
  const m00 = bx[0], m01 = by[0], m02 = bz[0];
  const m10 = bx[1], m11 = by[1], m12 = bz[1];
  const m20 = bx[2], m21 = by[2], m22 = bz[2];
  const trace = m00 + m11 + m22;
  let qx, qy, qz, qw;
  if (trace > 0) {
    const s = Math.sqrt(trace + 1.0) * 2;
    qw = 0.25 * s;
    qx = (m21 - m12) / s;
    qy = (m02 - m20) / s;
    qz = (m10 - m01) / s;
  } else if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1.0 + m00 - m11 - m22) * 2;
    qw = (m21 - m12) / s;
    qx = 0.25 * s;
    qy = (m01 + m10) / s;
    qz = (m02 + m20) / s;
  } else if (m11 > m22) {
    const s = Math.sqrt(1.0 + m11 - m00 - m22) * 2;
    qw = (m02 - m20) / s;
    qx = (m01 + m10) / s;
    qy = 0.25 * s;
    qz = (m12 + m21) / s;
  } else {
    const s = Math.sqrt(1.0 + m22 - m00 - m11) * 2;
    qw = (m10 - m01) / s;
    qx = (m02 + m20) / s;
    qy = (m12 + m21) / s;
    qz = 0.25 * s;
  }
  const qLen = Math.hypot(qx, qy, qz, qw) || 1;
  return Object.freeze({
    x: r4(qx / qLen),
    y: r4(qy / qLen),
    z: r4(qz / qLen),
    w: r4(qw / qLen),
  });
}

function basisToEulerXYZ(bx, by, bz) {
  // Intrinsic XYZ rotation matrix R = Rx(ex) * Ry(ey) * Rz(ez):
  // R02 = sin(ey), R12 = -sin(ex)*cos(ey), R22 = cos(ex)*cos(ey),
  // R01 = -cos(ey)*sin(ez), R00 = cos(ey)*cos(ez)
  const m00 = bx[0], m01 = by[0], m02 = bz[0];
  const m10 = bx[1], m11 = by[1], m12 = bz[1];
  const m20 = bx[2], m21 = by[2], m22 = bz[2];
  const ey = Math.asin(clamp(m02, -1, 1));
  let ex, ez;
  if (Math.abs(m02) < 0.99999) {
    ex = Math.atan2(-m12, m22);
    ez = Math.atan2(-m01, m00);
  } else {
    ex = Math.atan2(m21, m11);
    ez = 0;
  }
  return Object.freeze({
    x: r4(ex),
    y: r4(ey),
    z: r4(ez),
    order: 'XYZ',
  });
}

function composeColumnMajorMatrix(pos, quat) {
  const { x, y, z, w } = quat;
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  return Object.freeze([
    r4(1 - (yy + zz)), r4(xy + wz), r4(xz - wy), 0,
    r4(xy - wz), r4(1 - (xx + zz)), r4(yz + wx), 0,
    r4(xz + wy), r4(yz - wx), r4(1 - (xx + yy)), 0,
    r4(pos.x), r4(pos.y), r4(pos.z), 1,
  ]);
}

/* ==========================================================================
 * ANATOMICAL ARM & HAND FRAME SPECIFICATION (VOXEL UNITS, 1 v = 0.006 m)
 * ========================================================================== */

function createArmSpec(side) {
  const sgn = side === 'R' ? 1 : -1;
  // Right arm leads slightly forward-up in dominant weapon-ready guard;
  // Left arm sits 1.2 cm lower & slightly closer in balanced off-hand lantern/spell guard.
  const elbow = side === 'R' ? [45, -43, -38] : [-45, -45, -36];
  const wrist = side === 'R' ? [30, -31, -76] : [-30, -33, -74];
  const armDelta = vSub(wrist, elbow);
  const armLen = vLen(armDelta);
  const T_arm = vNorm(armDelta);

  // Dorsal-up-outward reference so leather vambrace crest & twin brass buckles
  // present at a clear 3/4 angle to the 1.62m / 72 deg FOV first-person camera.
  const dorsalHintArm = vNorm([0.52 * sgn, 0.82, 0.22]);
  const D_arm = vNorm(vSub(dorsalHintArm, vScale(T_arm, vDot(dorsalHintArm, T_arm))));
  // W_arm points toward the inner/medial radial (thumb & index) side on BOTH hands.
  const W_arm = vNorm(vScale(vCross(D_arm, T_arm), sgn));

  // Hand continues smoothly along forearm line (only ~6 deg natural radial/ulnar poise,
  // zero awkward wrist kink!) with a flattering 3/4 dorsal-up-outward roll.
  const handOrigin = vAdd(wrist, vScale(T_arm, 4.4));
  const handDirHint = side === 'R'
    ? vNorm([-0.30, 0.25, -0.920])
    : vNorm([0.28, 0.24, -0.929]);
  const T_hand = handDirHint;

  const dorsalHintHand = side === 'R'
    ? vNorm([0.66, 0.71, 0.24])
    : vNorm([-0.62, 0.74, 0.25]);
  const D_hand = vNorm(vSub(dorsalHintHand, vScale(T_hand, vDot(dorsalHintHand, T_hand))));
  const W_hand = vNorm(vScale(vCross(D_hand, T_hand), sgn));

  const handOriginInt = handOrigin.map(Math.round);
  const fingersPivot = vAdd(handOrigin, vScale(T_hand, 13.5)).map(Math.round);
  const thumbPivot = vAdd(
    vAdd(handOrigin, vScale(T_hand, 4.2)),
    vAdd(vScale(W_hand, 5.4), vScale(D_hand, -0.4))
  ).map(Math.round);

  return Object.freeze({
    side,
    sgn,
    elbow,
    wrist,
    armLen,
    T_arm,
    D_arm,
    W_arm,
    handOrigin,
    handOriginInt,
    T_hand,
    D_hand,
    W_hand,
    fingersPivot,
    thumbPivot,
  });
}

const ARM_R = createArmSpec('R');
const ARM_L = createArmSpec('L');

// Exact VoxelV3RigKernel ground/center rebase offset (root.pivotLocal) so static
// gripSockets.position matches the built asset coordinate space to < 0.0001 m.
const RIG_REBASE_SHIFT = Object.freeze({
  x: -FP_VIEW_CONFIG.cameraMountOffset.x,
  y: -FP_VIEW_CONFIG.cameraMountOffset.y,
  z: -FP_VIEW_CONFIG.cameraMountOffset.z,
});

function handPointToCameraMeters(arm, s, w, d) {
  const pVox = vAdd(
    arm.handOrigin,
    vAdd(vScale(arm.T_hand, s), vAdd(vScale(arm.W_hand, w), vScale(arm.D_hand, d)))
  );
  return Object.freeze({
    x: r4(pVox[0] * VOXEL_SIZE),
    y: r4(pVox[1] * VOXEL_SIZE),
    z: r4(pVox[2] * VOXEL_SIZE),
  });
}

function buildGripSocket({
  socketId,
  arm,
  s,
  w,
  d,
  yAxis,
  zAxisHint,
  apertureDiameterM,
  itemOriginOffset,
  compatibleItems,
  poseHint,
}) {
  const cameraSpacePosition = handPointToCameraMeters(arm, s, w, d);
  const worldPos = Object.freeze({
    x: r4(cameraSpacePosition.x + RIG_REBASE_SHIFT.x),
    y: r4(cameraSpacePosition.y + RIG_REBASE_SHIFT.y),
    z: r4(cameraSpacePosition.z + RIG_REBASE_SHIFT.z),
  });
  const parentMeters = {
    x: arm.handOriginInt[0] * VOXEL_SIZE,
    y: arm.handOriginInt[1] * VOXEL_SIZE,
    z: arm.handOriginInt[2] * VOXEL_SIZE,
  };
  const localPosition = Object.freeze({
    x: r4(cameraSpacePosition.x - parentMeters.x),
    y: r4(cameraSpacePosition.y - parentMeters.y),
    z: r4(cameraSpacePosition.z - parentMeters.z),
  });

  const by = vNorm(yAxis);
  const bzRaw = vSub(zAxisHint, vScale(by, vDot(zAxisHint, by)));
  const bz = vNorm(bzRaw);
  const bx = vNorm(vCross(by, bz));
  const bzOrtho = vNorm(vCross(bx, by));

  const rotation = basisToQuaternion(bx, by, bzOrtho);
  const rotationEuler = basisToEulerXYZ(bx, by, bzOrtho);
  const radToDeg = 180 / Math.PI;
  const rotationDeg = Object.freeze({
    x: r4(rotationEuler.x * radToDeg),
    y: r4(rotationEuler.y * radToDeg),
    z: r4(rotationEuler.z * radToDeg),
  });
  const localMatrix = composeColumnMajorMatrix(worldPos, rotation);
  const parentBoneId = `hand.${arm.side}`;

  return Object.freeze({
    socketId,
    parentBoneId,
    bone: parentBoneId,
    side: arm.side,
    position: worldPos,
    localPosition,
    cameraSpacePosition,
    rotationEuler,
    rotationDeg,
    rotation,
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix,
    gripAxis: Object.freeze(by.map(r4)),
    forwardAxis: Object.freeze(bzOrtho.map(r4)),
    palmNormal: Object.freeze(vScale(arm.D_hand, -1).map(r4)),
    apertureDiameterM,
    itemOriginOffset: Object.freeze({
      x: r4(itemOriginOffset.x),
      y: r4(itemOriginOffset.y),
      z: r4(itemOriginOffset.z),
    }),
    compatibleItems: Object.freeze([...compatibleItems]),
    poseHint,
  });
}

/* ==========================================================================
 * PURE-DATA GRIP SOCKETS (EXACT MILLIMETER ALIGNMENT INTO CURLED FINGERS)
 * ========================================================================== */

const WEAPON_GRIP_R = buildGripSocket({
  socketId: 'weapon_grip_R',
  arm: ARM_R,
  s: 14.0,
  w: 0.8,
  d: -5.3,
  // Saber/longsword grip axis runs upward through curled index/thumb and tilts ~22 deg forward.
  yAxis: vAdd(vScale(ARM_R.W_hand, 0.92), vScale(ARM_R.T_hand, 0.39)),
  zAxisHint: ARM_R.T_hand,
  apertureDiameterM: 0.036,
  // Matches c9_wpn_dawn_giltridge_longsword leather grip center (y = 0.23m above pommel base).
  itemOriginOffset: { x: 0, y: -0.23, z: 0 },
  compatibleItems: [
    'c9_wpn_dawn_giltridge_longsword',
    'sword',
    'longsword',
    'pickaxe',
    'axe',
    'mace',
  ],
  poseHint: 'firm_curled_weapon_grip',
});

const BUCKET_HANDLE_R = buildGripSocket({
  socketId: 'bucket_handle_R',
  arm: ARM_R,
  s: 14.4,
  w: -0.2,
  d: -5.5,
  // Bucket hangs vertically under gravity (+Y up); iron bail bar rests horizontally across curled fingers.
  yAxis: [0, 1, 0],
  zAxisHint: ARM_R.T_hand,
  apertureDiameterM: 0.028,
  // Matches pi_item_wooden_bucket turned oak center bail handle (y = 0.23m above chime base).
  itemOriginOffset: { x: 0, y: -0.23, z: 0 },
  compatibleItems: [
    'pi_item_wooden_bucket',
    'bucket',
    'pail',
    'lantern_bail',
  ],
  poseHint: 'hooked_bail_carry_grip',
});

const STAFF_GRIP_R = buildGripSocket({
  socketId: 'staff_grip_R',
  arm: ARM_R,
  s: 14.1,
  w: 0.6,
  d: -5.4,
  // Staff shaft sits upright with slight forward lean (~15 deg) for spell aiming.
  yAxis: vAdd(vScale(ARM_R.W_hand, 0.96), vScale(ARM_R.T_hand, 0.28)),
  zAxisHint: ARM_R.T_hand,
  apertureDiameterM: 0.034,
  itemOriginOffset: { x: 0, y: -0.42, z: 0 },
  compatibleItems: [
    'water_staff',
    'fire_staff',
    'staff',
    'polearm',
    'spear',
  ],
  poseHint: 'upright_staff_channel_grip',
});

const TORCH_GRIP_L = buildGripSocket({
  socketId: 'torch_grip_L',
  arm: ARM_L,
  s: 14.2,
  w: 0.6,
  d: -5.6,
  // Off-hand torch/lantern handle held upright with subtle outward cant for sightline clarity.
  yAxis: vAdd(vScale(ARM_L.W_hand, 0.95), vScale(ARM_L.T_hand, 0.30)),
  zAxisHint: ARM_L.T_hand,
  apertureDiameterM: 0.034,
  itemOriginOffset: { x: 0, y: -0.14, z: 0 },
  compatibleItems: [
    'lantern',
    'torch',
    'map',
    'shield_handle',
  ],
  poseHint: 'offhand_lantern_torch_grip',
});

const SPELL_PALM_L = buildGripSocket({
  socketId: 'spell_palm_L',
  arm: ARM_L,
  s: 11.2,
  w: 0.4,
  d: -7.4,
  // Arcane focal point hovering cleanly above the cupped inner left palm & fingertips.
  yAxis: vScale(ARM_L.D_hand, -1),
  zAxisHint: ARM_L.T_hand,
  apertureDiameterM: 0.055,
  itemOriginOffset: { x: 0, y: 0, z: 0 },
  compatibleItems: [
    'water_magic_focus',
    'fire_magic_focus',
    'arcane_sigil',
    'ration',
  ],
  poseHint: 'cupped_palm_spell_focus',
});

export const gripSockets = Object.freeze({
  weapon_grip_R: WEAPON_GRIP_R,
  bucket_handle_R: BUCKET_HANDLE_R,
  staff_grip_R: STAFF_GRIP_R,
  torch_grip_L: TORCH_GRIP_L,
  spell_palm_L: SPELL_PALM_L,
});

export const GRIP_SOCKET_LIST = Object.freeze([
  WEAPON_GRIP_R,
  BUCKET_HANDLE_R,
  STAFF_GRIP_R,
  TORCH_GRIP_L,
  SPELL_PALM_L,
]);

/* ==========================================================================
 * SURFACE PALETTES (paint() MICRO-GRAIN + SMOOTH blendBase = 0.90 SKIN)
 * ========================================================================== */

function paintSmoothSkin(baseHex, blendBase = SKIN_SHADING_PROFILE.blendBase) {
  const grain = paint('plaster', baseHex);
  return (x, y, z) => lerpColorHex(grain(x, y, z), baseHex, blendBase);
}

const skinBase = paintSmoothSkin(0xe3b490, 0.90);
const skinWarm = paintSmoothSkin(0xd7a17d, 0.90);
const skinKnuckleRose = paintSmoothSkin(0xdc9a7b, 0.90);
const skinPalmShade = paintSmoothSkin(0xcc9470, 0.90);
const skinUnderside = paintSmoothSkin(0xc28a68, 0.90);
const skinNail = paintSmoothSkin(0xeed6c4, 0.92);

// Royal-blue / slate tailored adventurer sleeve + gold embroidery + cream linen cuff
const sleeveMain = paint('silk', 0x2a4366);
const sleeveFold = paint('silk', 0x1c2e47);
const sleeveHighlight = paint('silk', 0x3b5c87);
const sleevePiping = paint('silk', 0x162336);
const goldTrimBright = paint('metal', 0xe5bb52);
const goldTrimDeep = paint('metal', 0xa67c25);
const linenLight = paint('silk', 0xe4dac6);
const linenFold = paint('silk', 0xc9bca4);

// Articulated boiled-leather vambrace, straps, stitching & forged brass buckles
const leatherBody = paint('timber', 0x6c3e23);
const leatherRich = paint('timber', 0x7e4c2c);
const leatherDark = paint('timber', 0x452615);
const strapLeather = paint('timber', 0x371d10);
const stitchThread = paint('silk', 0xd7c39d);
const brassBright = paint('metal', 0xf0d27a);
const brassMain = paint('metal', 0xd4a43e);
const brassAged = paint('metal', 0x8e6820);
const ironEyelet = paint('metal', 0x5c6470);

/* ==========================================================================
 * WORLD-SPACE BONE SCULPTING & IMPLICIT ANATOMICAL PRIMITIVES
 * ========================================================================== */

function createWorldWriter(g, ox, oy, oz) {
  return {
    set(x, y, z, col, matKey = 'skin_living') {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      const c = typeof col === 'function' ? col(ix, iy, iz) : col;
      if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, matKey);
    },
    forBox(lo, hi, fn) {
      const x0 = Math.floor(lo[0]);
      const y0 = Math.floor(lo[1]);
      const z0 = Math.floor(lo[2]);
      const x1 = Math.ceil(hi[0]);
      const y1 = Math.ceil(hi[1]);
      const z1 = Math.ceil(hi[2]);
      for (let y = y0; y <= y1; y += 1) {
        for (let z = z0; z <= z1; z += 1) {
          for (let x = x0; x <= x1; x += 1) {
            fn(x, y, z);
          }
        }
      }
    },
  };
}

function makePart(model) {
  model.bone('root', null, [0, 0, 0]);
  return function part(name, parent, pivot, lo, hi, sculptFn) {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    model.bone(name, parent, pivot, dims, anchor, (g) => {
      sculptFn(createWorldWriter(g, lo[0], lo[1], lo[2]), g, lo);
      // Eliminate any accidental stray 1-voxel speck so every bone is a clean solid sculpt.
      g.pruneFloatingVoxels();
    });
  };
}

function computeCapsuleDist(px, py, pz, a, b, rA, rB) {
  const abx = b[0] - a[0];
  const aby = b[1] - a[1];
  const abz = b[2] - a[2];
  const abLenSq = abx * abx + aby * aby + abz * abz || 1;
  const t = clamp(((px - a[0]) * abx + (py - a[1]) * aby + (pz - a[2]) * abz) / abLenSq, 0, 1);
  const cx = a[0] + abx * t;
  const cy = a[1] + aby * t;
  const cz = a[2] + abz * t;
  const dist = Math.hypot(px - cx, py - cy, pz - cz);
  const rad = rA + (rB - rA) * t;
  return { dist, rad, t };
}

function expandAabb(aabb, p, pad = 2) {
  for (let i = 0; i < 3; i += 1) {
    if (p[i] - pad < aabb.lo[i]) aabb.lo[i] = Math.floor(p[i] - pad);
    if (p[i] + pad > aabb.hi[i]) aabb.hi[i] = Math.ceil(p[i] + pad);
  }
}

function emptyAabb() {
  return { lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] };
}

/* ==========================================================================
 * 1. FOREARM: ROYAL-BLUE SLEEVE + GOLD TRIM + LINEN CUFF + LEATHER BRACER
 * ========================================================================== */

function sculptForearm(arm, w) {
  const { elbow, armLen, T_arm, D_arm, W_arm } = arm;

  // Bare anatomical forearm radii along s in [-4, armLen + 2.2]
  const coreRadii = (s) => {
    const t = clamp(s / armLen, 0, 1);
    const muscle = Math.sin(clamp(s / 30, 0, 1) * Math.PI);
    const rd = 5.9 - 1.75 * t + muscle * 0.52;
    const rw = 6.6 - 1.25 * t + muscle * 0.62;
    return [rd, rw];
  };

  // Compute tight bounding box covering sleeve + bracer + brass buckles
  const box = emptyAabb();
  for (const s of [-4.5, 16, 26, 36, armLen + 2.5]) {
    const c = vAdd(elbow, vScale(T_arm, s));
    expandAabb(box, c, 12);
  }

  w.forBox(box.lo, box.hi, (x, y, z) => {
    const dx = x - elbow[0];
    const dy = y - elbow[1];
    const dz = z - elbow[2];
    const s = dx * T_arm[0] + dy * T_arm[1] + dz * T_arm[2];
    if (s < -4.2 || s > armLen + 2.2) return;

    const d = dx * D_arm[0] + dy * D_arm[1] + dz * D_arm[2];
    const lat = dx * W_arm[0] + dy * W_arm[1] + dz * W_arm[2];
    const theta = Math.atan2(lat, d); // 0 = dorsal (+D) facing 1P camera, +-PI = underside (-D)
    const [coreRd, coreRw] = coreRadii(s);
    const ellipCore = Math.hypot(d / coreRd, lat / coreRw);

    // Local coordinates for textured paint sampling aligned to forearm grain
    const sx = Math.round(s * 1.5);
    const sy = Math.round(theta * 14);
    const sz = Math.round(d + lat);

    // A. Sculpted miniature hollow-frame brass buckles perched on upper-dorsal flank of twin straps
    //    Strap 1 center s = 26.2, Strap 2 center s = 34.4; buckle centered at theta = -0.14
    for (const sStrap of [26.2, 34.4]) {
      const ds = s - sStrap;
      const dTheta = theta - (-0.14);
      const uBuckle = dTheta * (coreRw + 2.0); // tangential arc voxels across strap
      if (Math.abs(ds) <= 2.05 && Math.abs(uBuckle) <= 2.45) {
        const radialScale = Math.hypot(
          Math.cos(theta) * coreRd,
          Math.sin(theta) * coreRw
        );
        const rActual = Math.hypot(d, lat);
        const rBase = radialScale + 1.40;
        const rStrapTop = rBase + 1.10;
        const rBuckleTop = rBase + 2.20;
        if (rActual >= rBase + 0.35 && rActual <= rBuckleTop) {
          const isOuterFrame = Math.abs(ds) >= 1.05 || Math.abs(uBuckle) >= 1.45;
          const isProng = Math.abs(uBuckle) <= 0.52 && ds >= -1.05 && ds <= 1.25 && rActual >= rStrapTop - 0.15;
          if (isOuterFrame || isProng) {
            const isTopBevel = rActual >= rBuckleTop - 0.55;
            const isInnerWall = !isProng && (Math.abs(ds) < 1.3 && Math.abs(uBuckle) < 1.75);
            const brush = isProng || isTopBevel ? brassBright : isInnerWall ? brassAged : brassMain;
            w.set(x, y, z, brush(sx, sy, sz), 'brass');
            return;
          }
        }
      }
    }

    // B. Crisp miniature hammered brass corner rivets flanking the dorsal leather contour plate
    for (const sRiv of [22.8, 37.2]) {
      for (const thRiv of [-0.94, 0.88]) {
        const ds = s - sRiv;
        const du = (theta - thRiv) * (coreRw + 1.5);
        if (ds * ds + du * du <= 0.62) {
          const radialScale = Math.hypot(Math.cos(theta) * coreRd, Math.sin(theta) * coreRw);
          const rActual = Math.hypot(d, lat);
          if (rActual >= radialScale + 1.1 && rActual <= radialScale + 2.25) {
            w.set(x, y, z, brassBright(sx, sy, sz), 'brass');
            return;
          }
        }
      }
    }

    // C. Articulated leather vambrace / bracer (s = 20.0..40.4, snug up to wrist!)
    if (s >= 20.0 && s <= 40.4) {
      const isWeltRim = s <= 21.5 || s >= 38.9;
      const isDorsalPlate = s >= 22.4 && s <= 37.9 && Math.abs(theta) <= 1.02;
      const isStrap1 = Math.abs(s - 26.2) <= 1.28;
      const isStrap2 = Math.abs(s - 34.4) <= 1.28;
      const isStrap = isStrap1 || isStrap2;
      const isUnderLaceGap = Math.abs(theta) > 2.72 && !isStrap;

      let shellAdd = 1.40;
      if (isWeltRim) shellAdd += 0.50;
      if (isDorsalPlate) {
        const bevel = Math.min(1, (1.02 - Math.abs(theta)) * 4.0);
        shellAdd += 0.48 * bevel;
      }
      if (isStrap) {
        shellAdd = Math.max(shellAdd, 2.45);
      }
      if (isUnderLaceGap) {
        shellAdd -= 0.32;
      }

      const outerRd = coreRd + shellAdd;
      const outerRw = coreRw + shellAdd;
      const ellipOuter = Math.hypot(d / outerRd, lat / outerRw);

      if (ellipOuter <= 1.0 && ellipCore >= 0.84) {
        // Underside lacing cord & forged-iron eyelets
        if (Math.abs(theta) > 2.52 && !isStrap && !isWeltRim) {
          const lacePhase = ((Math.round(s * 0.85) % 3) + 3) % 3;
          if (Math.abs(theta) <= 2.78 && lacePhase === 0) {
            w.set(x, y, z, ironEyelet(sx, sy, sz), 'forged_metal');
            return;
          }
          if (Math.abs(theta) > 2.78) {
            const cross = Math.abs(Math.sin(s * 0.95 + theta * 2.5)) > 0.55;
            w.set(x, y, z, cross ? strapLeather(sx, sy, sz) : leatherDark(sx, sy, sz), 'leather');
            return;
          }
        }

        // Raised oiled-leather cinch straps
        if (isStrap && ellipOuter >= 0.84) {
          const isStrapEdge = Math.abs(Math.abs(s - (isStrap1 ? 26.2 : 34.4)) - 1.08) < 0.28;
          const col = isStrapEdge ? leatherDark(sx, sy, sz) : strapLeather(sx, sy, sz);
          w.set(x, y, z, col, 'leather');
          return;
        }

        // Rolled dark-leather proximal & distal welt edges
        if (isWeltRim) {
          w.set(x, y, z, leatherDark(sx, sy, sz), 'leather');
          return;
        }

        // Waxed-linen saddle-stitched seams along cuff edges & dorsal panel contour
        const nearStitchBand =
          (Math.abs(s - 22.0) <= 0.42 || Math.abs(s - 38.3) <= 0.42) &&
          Math.abs(theta) < 2.45;
        const nearPanelStitch =
          s >= 22.4 && s <= 37.9 && Math.abs(Math.abs(theta) - 1.08) <= 0.14;
        if ((nearStitchBand && (Math.round(theta * 11) & 1) === 0) ||
            (nearPanelStitch && (Math.round(s * 0.9) & 1) === 0)) {
          w.set(x, y, z, stitchThread(sx, sy, sz), 'silk');
          return;
        }

        // Dorsal armor plate contour vs main chestnut vambrace body
        if (isDorsalPlate) {
          const isSeam = Math.abs(Math.abs(theta) - 0.96) < 0.12 || Math.abs(theta) < 0.10;
          const brush = isSeam ? leatherDark : leatherRich;
          w.set(x, y, z, brush(sx, sy, sz), 'leather');
          return;
        }

        w.set(x, y, z, leatherBody(sx, sy, sz), 'leather');
        return;
      }
    }

    // D. Folded cream-linen inner cuff (s = 16.8..20.8, >= 2 voxels thick)
    if (s >= 16.8 && s <= 20.8) {
      const gather = 0.28 * Math.cos(7 * theta + 0.12 * s);
      const linenRd = coreRd + 1.82 + gather;
      const linenRw = coreRw + 1.92 + gather;
      const ellipLinen = Math.hypot(d / linenRd, lat / linenRw);
      if (ellipLinen <= 1.0 && ellipCore >= 0.80) {
        const brush = gather < -0.05 || s > 20.0 ? linenFold : linenLight;
        w.set(x, y, z, brush(sx, sy, sz), 'fabric');
        return;
      }
    }

    // E. Tailored royal-blue / slate adventurer sleeve + embroidered gold trim (s = -4.0..17.6)
    if (s >= -4.0 && s <= 17.6) {
      const pleat = 0.55 * Math.cos(5 * theta + 0.12 * s) + 0.25 * Math.cos(3 * theta - 0.16 * s);
      const cuffFlare = s > 11.5 ? (s - 11.5) * 0.14 : 0;
      const isGoldBand = s >= 14.5 && s <= 16.7;
      const isPiping = (s >= 13.7 && s < 14.5) || (s > 16.7 && s <= 17.6);
      const relief = isGoldBand ? 0.42 : isPiping ? 0.18 : 0;
      const sleeveRd = coreRd + 2.35 + cuffFlare + pleat + relief;
      const sleeveRw = coreRw + 2.55 + cuffFlare + pleat + relief;
      const ellipSleeve = Math.hypot(d / sleeveRd, lat / sleeveRw);

      // Seal the proximal sleeve opening cleanly with deep dark sleeve cloth (ZERO severed flesh stump!)
      if (s <= 1.2 && ellipSleeve <= 1.0) {
        const capBrush = ellipCore < 0.72 ? sleevePiping : pleat < -0.18 ? sleeveFold : sleeveMain;
        w.set(x, y, z, capBrush(sx, sy, sz), 'fabric');
        return;
      }

      if (ellipSleeve <= 1.0 && ellipCore >= 0.78) {
        if (isGoldBand) {
          // Woven chevron / meander embroidery motif along the gold cuff border
          const stepU = ((Math.round(theta * 14) % 4) + 4) % 4;
          const stepS = Math.round((s - 14.5) * 1.4);
          const isChevronCrest = Math.abs(stepU - 2) === (stepS & 1);
          w.set(
            x,
            y,
            z,
            isChevronCrest ? goldTrimBright(sx, sy, sz) : goldTrimDeep(sx, sy, sz),
            isChevronCrest ? 'brass' : 'silk'
          );
          return;
        }
        if (isPiping) {
          w.set(x, y, z, sleevePiping(sx, sy, sz), 'fabric');
          return;
        }
        const brush = pleat < -0.18 ? sleeveFold : pleat > 0.28 ? sleeveHighlight : sleeveMain;
        w.set(x, y, z, brush(sx, sy, sz), 'fabric');
        return;
      }
    }

    // F. Solid bare forearm core inside bracer & distal wrist opening (never exposed at proximal cut end)
    if (s > 1.2 && s <= armLen + 1.8 && ellipCore <= 1.0) {
      const brush = d < -1.2 ? skinUnderside : d > 1.4 ? skinBase : skinWarm;
      w.set(x, y, z, brush(x, y, z), 'skin_living');
    }
  });
}

/* ==========================================================================
 * 2. SCULPTED WRIST BRIDGE (ZERO GAP UNDER FLEXION / SUPINATION)
 * ========================================================================== */

function sculptWrist(arm, w) {
  const { wrist, T_arm, D_arm, W_arm, handOrigin, T_hand, D_hand, W_hand } = arm;
  const wristStart = vAdd(wrist, vScale(T_arm, -2.5));
  const wristEnd = vAdd(handOrigin, vScale(T_hand, 2.4));
  const spanVec = vSub(wristEnd, wristStart);
  const spanLen = vLen(spanVec);
  const T_w = vNorm(spanVec);
  const D_w = vNorm(vAdd(D_arm, D_hand));
  const W_w = vNorm(vAdd(W_arm, W_hand));

  const box = emptyAabb();
  expandAabb(box, wristStart, 8);
  expandAabb(box, wristEnd, 8);

  w.forBox(box.lo, box.hi, (x, y, z) => {
    const dx = x - wristStart[0];
    const dy = y - wristStart[1];
    const dz = z - wristStart[2];
    const s = dx * T_w[0] + dy * T_w[1] + dz * T_w[2];
    if (s < -1.0 || s > spanLen + 1.0) return;

    const t = clamp(s / spanLen, 0, 1);
    const d = dx * D_w[0] + dy * D_w[1] + dz * D_w[2];
    const lat = dx * W_w[0] + dy * W_w[1] + dz * W_w[2];

    // Smooth sturdy transition from muscular wrist to wider base of palm (zero narrow pinch!)
    const rd = 4.15 - 0.35 * t;
    const rw = 5.45 + 0.65 * t;

    // Subtle ulnar styloid bone prominence on outer-dorsal wrist (lat < 0, d > 0)
    const ulnarDist = Math.hypot((s - 3.6) * 0.55, (lat + 4.0) * 0.65, (d - 1.6) * 0.7);
    const ulnarBump = ulnarDist < 1.8 ? 0.55 * (1 - ulnarDist / 1.8) : 0;

    // Gentle palmar flexor tendon contour on underside (d < 0)
    const tendonGroove = d < -2.0 && Math.abs(lat) < 2.2 ? 0.18 * Math.cos(lat * 2.2) : 0;

    const rNorm = Math.hypot(d / (rd + ulnarBump - tendonGroove), lat / (rw + ulnarBump * 0.7));
    // Soft rounded end-caps for seamless joint nesting inside bracer & palm
    const endCap = s < 0 ? Math.abs(s) / 1.2 : s > spanLen ? (s - spanLen) / 1.2 : 0;
    if (rNorm * rNorm + endCap * endCap <= 1.0) {
      const isCrease = Math.abs(s - 5.2) < 0.75 && d < -2.2;
      const brush = isCrease
        ? skinPalmShade
        : d < -1.4
          ? skinUnderside
          : d > 1.4
            ? skinBase
            : skinWarm;
      w.set(x, y, z, brush(x, y, z), 'skin_living');
    }
  });
}

/* ==========================================================================
 * 3. SCULPTED ANATOMICAL PALM, THENAR / HYPOTHENAR MOUNDS & KNUCKLE RIDGE
 * ========================================================================== */

function sculptPalm(arm, w) {
  const { handOrigin, T_hand, D_hand, W_hand } = arm;
  const box = emptyAabb();
  for (const s of [-2, 6, 15]) {
    expandAabb(box, vAdd(handOrigin, vScale(T_hand, s)), 11);
  }

  // 4 MCP knuckle centers in (s, w, d) palm space
  const knuckles = [
    { s: 13.3, w: 5.4, d: 0.45, r: 1.86 },  // Index MCP
    { s: 14.0, w: 1.8, d: 0.72, r: 1.92 },  // Middle MCP
    { s: 13.3, w: -1.8, d: 0.40, r: 1.82 }, // Ring MCP
    { s: 12.0, w: -5.2, d: -0.05, r: 1.66 }, // Pinky MCP
  ];

  w.forBox(box.lo, box.hi, (x, y, z) => {
    const dx = x - handOrigin[0];
    const dy = y - handOrigin[1];
    const dz = z - handOrigin[2];
    const s = dx * T_hand[0] + dy * T_hand[1] + dz * T_hand[2];
    const lat = dx * W_hand[0] + dy * W_hand[1] + dz * W_hand[2];
    const d = dx * D_hand[0] + dy * D_hand[1] + dz * D_hand[2];

    // Check MCP knuckle domes first for warm rosy knuckle highlights
    let onKnuckleDome = false;
    let inKnuckle = false;
    for (const k of knuckles) {
      const kd = Math.hypot((s - k.s) / k.r, (lat - k.w) / (k.r * 0.92), (d - k.d) / (k.r * 0.95));
      if (kd <= 1.0) {
        inKnuckle = true;
        if (d > k.d + 0.25 && s > k.s - 0.7) onKnuckleDome = true;
      }
    }

    // Palm body silhouette (s in [-1.8, 13.6])
    let inPalm = false;
    let isPalmHollow = false;
    let isTendonRidge = false;
    if (s >= -1.8 && s <= 13.8) {
      const t = clamp(s / 13.5, 0, 1);
      // Curved distal MCP edge (middle finger reaches furthest, pinky slopes back)
      const distalLimit = 13.6 - 0.052 * (lat - 1.2) * (lat - 1.2);
      if (s <= distalLimit + 0.6) {
        // Width widens organically from sturdy wrist (5.6 v) to knuckle bar (7.5 v)
        const halfW = 5.6 + 1.95 * Math.pow(t, 0.75);
        const uW = lat / halfW;
        if (Math.abs(uW) <= 1.08) {
          // Transverse palmar arch: back arches gently outward (+D), inner palm cups gently
          const arch = 0.65 * Math.max(0, 1 - uW * uW);
          const dShifted = d - arch;

          // Dorsal thickness tapers gently toward knuckles + subtle metacarpal tendon ridges
          const tendonVal = Math.max(
            Math.exp(-Math.pow((lat - 5.2) * 1.1, 2)),
            Math.exp(-Math.pow((lat - 1.8) * 1.1, 2)),
            Math.exp(-Math.pow((lat + 1.8) * 1.1, 2)),
            Math.exp(-Math.pow((lat + 5.1) * 1.1, 2))
          );
          const tendonBump = t > 0.18 && t < 0.92 ? 0.36 * tendonVal : 0;
          const dorsalCap = 2.75 - 0.38 * t + tendonBump;

          // Palmar thickness features cupped hollow + plump thenar & hypothenar pads
          const cupDepth = 0.82 * Math.sin(t * Math.PI) * Math.max(0, 1 - uW * uW * 1.25);
          const thenarPad = 1.75 * Math.exp(
            -Math.pow((s - 4.8) / 4.2, 2) - Math.pow((lat - 4.4) / 3.1, 2)
          );
          const hypothenarPad = 1.05 * Math.exp(
            -Math.pow((s - 4.5) / 4.0, 2) - Math.pow((lat + 4.7) / 2.6, 2)
          );
          const distalPad = 0.58 * Math.exp(-Math.pow((s - 11.6) / 2.0, 2));
          const palmarCap = 2.55 - cupDepth + thenarPad + hypothenarPad + distalPad;

          const edgeRound = Math.pow(clamp(Math.abs(uW), 0, 1), 2.6);
          const dTop = dorsalCap * Math.sqrt(Math.max(0, 1 - edgeRound));
          const dBot = -palmarCap * Math.sqrt(Math.max(0, 1 - edgeRound));

          // Soft bevel at wrist & distal MCP boundaries
          const sEndPad = s < 0 ? Math.abs(s) / 2.1 : s > distalLimit ? (s - distalLimit) / 1.4 : 0;
          if (dShifted <= dTop - sEndPad * 1.1 && dShifted >= dBot + sEndPad * 1.1) {
            inPalm = true;
            if (dShifted < dBot + 1.1 && cupDepth > 0.35 && thenarPad < 0.7 && hypothenarPad < 0.5) {
              isPalmHollow = true;
            }
            if (dShifted > dTop - 0.75 && tendonBump > 0.22) {
              isTendonRidge = true;
            }
          }
        }
      }
    }

    // Sculpted first dorsal interosseous thumb-index web muscle (purlicue)
    // bridging the radial palm edge smoothly into the base of the thumb
    const webD = Math.hypot((s - 8.2) / 3.6, (lat - 6.3) / 2.2, (d + 1.1) / 1.95);
    const inThumbWeb = webD <= 1.0;

    if (!inPalm && !inKnuckle && !inThumbWeb) return;

    let brush = skinWarm;
    if (onKnuckleDome) {
      brush = skinKnuckleRose;
    } else if (isPalmHollow) {
      brush = skinPalmShade;
    } else if (isTendonRidge || d > 1.8) {
      brush = skinBase;
    } else if (d < -2.3) {
      brush = skinPalmShade;
    }
    w.set(x, y, z, brush(x, y, z), 'skin_living');
  });
}

/* ==========================================================================
 * 4. SCULPTED OPPOSABLE THUMB (CMC/MCP OVERLAP + PROXIMAL + DISTAL + NAIL)
 * ========================================================================== */

function sculptThumb(arm, w) {
  const { handOrigin, T_hand, D_hand, W_hand, side } = arm;
  const toWorld = (s, lat, d) =>
    vAdd(handOrigin, vAdd(vScale(T_hand, s), vAdd(vScale(W_hand, lat), vScale(D_hand, d))));

  // Right thumb curves firmly over the top of the weapon grip;
  // Left thumb opens slightly wider for off-hand lantern/spell balance.
  const isRight = side === 'R';
  const p0 = toWorld(3.4, 4.8, -0.8);   // Nested CMC/thenar root overlap
  const p1 = toWorld(8.6, 7.2, -2.4);   // Thumb MCP joint
  const p2 = toWorld(13.2, 6.9, -4.4);  // Thumb IP knuckle
  const p3 = toWorld(
    isRight ? 16.0 : 16.5,
    isRight ? 4.2 : 5.0,
    isRight ? -5.8 : -5.5
  ); // Opposable thumb pad tip curving over grip aperture

  const segments = [
    { a: p0, b: p1, rA: 2.38, rB: 1.84 },
    { a: p1, b: p2, rA: 1.78, rB: 1.54 },
    { a: p2, b: p3, rA: 1.50, rB: 1.22 },
  ];
  const ipJoint = p2;
  const nailDir = vNorm(vAdd(vScale(D_hand, 0.55), vScale(W_hand, 0.84)));

  const box = emptyAabb();
  for (const pt of [p0, p1, p2, p3]) expandAabb(box, pt, 4);

  w.forBox(box.lo, box.hi, (x, y, z) => {
    let hit = false;
    let onDistal = false;
    let distalT = 0;
    let bestD = Infinity;
    let bestR = 1;

    for (let i = 0; i < segments.length; i += 1) {
      const seg = segments[i];
      const { dist, rad, t } = computeCapsuleDist(x, y, z, seg.a, seg.b, seg.rA, seg.rB);
      if (dist <= rad) {
        hit = true;
        if (dist < bestD) {
          bestD = dist;
          bestR = rad;
          onDistal = i === 2;
          distalT = t;
        }
      }
    }

    // Subtle IP knuckle bulge
    const ipD = Math.hypot(x - ipJoint[0], y - ipJoint[1], z - ipJoint[2]);
    const nearIp = ipD <= 1.56;
    if (nearIp) hit = true;
    if (!hit) return;

    // Dorsal thumbnail facet on the distal third of the thumb tip
    const fromTipCenter = vSub([x, y, z], vAdd(p2, vScale(vSub(p3, p2), distalT)));
    const nailAlign = vDot(fromTipCenter, nailDir);
    if (onDistal && distalT >= 0.42 && distalT <= 0.92 && nailAlign >= bestR * 0.48) {
      w.set(x, y, z, skinNail(x, y, z), 'skin_living');
      return;
    }

    // Warm rosy knuckle/pad blush vs sunlit dorsal vs inner palmar shade
    const dRel = vDot(vSub([x, y, z], handOrigin), D_hand);
    let brush = skinWarm;
    if (nearIp && nailAlign > 0.25) {
      brush = skinKnuckleRose;
    } else if (onDistal && distalT > 0.72 && nailAlign < -0.15) {
      brush = skinKnuckleRose;
    } else if (dRel > 0.6 || nailAlign > 0.4) {
      brush = skinBase;
    } else if (nailAlign < -0.45) {
      brush = skinPalmShade;
    }
    w.set(x, y, z, brush(x, y, z), 'skin_living');
  });
}

/* ==========================================================================
 * 5. SCULPTED 4 ARTICULATED CURLED FINGERS (CRISP 1-VOXEL SEPARATION!)
 * ========================================================================== */

function buildFingerSpecs(arm) {
  const { handOrigin, T_hand, D_hand, W_hand, side } = arm;
  const toWorld = (s, lat, d) =>
    vAdd(handOrigin, vAdd(vScale(T_hand, s), vAdd(vScale(W_hand, lat), vScale(D_hand, d))));

  const deg = Math.PI / 180;
  const isRight = side === 'R';

  // Center-to-center spacing (3.4..3.6 v) exceeds sum of adjacent finger radii (2.7..2.9 v),
  // guaranteeing crisp inter-digital separation while reading cohesive & sturdy at 0.006m & 0.012m!
  const defs = [
    {
      name: 'index',
      w0: 5.4,
      s0: 13.3,
      d0: 0.45,
      splay: 0.036,
      r0: 1.44,
      r1: 1.36,
      r2: 1.26,
      r3: 1.15,
      l1: 6.4,
      l2: 4.3,
      l3: 3.4,
      angles: isRight ? [32, 66, 46] : [27, 57, 39],
    },
    {
      name: 'middle',
      w0: 1.8,
      s0: 14.0,
      d0: 0.70,
      splay: 0.008,
      r0: 1.48,
      r1: 1.40,
      r2: 1.30,
      r3: 1.18,
      l1: 7.1,
      l2: 4.7,
      l3: 3.6,
      angles: isRight ? [36, 70, 48] : [31, 61, 42],
    },
    {
      name: 'ring',
      w0: -1.8,
      s0: 13.3,
      d0: 0.38,
      splay: -0.018,
      r0: 1.42,
      r1: 1.34,
      r2: 1.24,
      r3: 1.14,
      l1: 6.5,
      l2: 4.3,
      l3: 3.4,
      angles: isRight ? [40, 74, 50] : [35, 65, 45],
    },
    {
      name: 'pinky',
      w0: -5.2,
      s0: 12.0,
      d0: -0.05,
      splay: -0.044,
      r0: 1.30,
      r1: 1.22,
      r2: 1.14,
      r3: 1.06,
      l1: 5.2,
      l2: 3.4,
      l3: 3.0,
      angles: isRight ? [45, 78, 52] : [40, 68, 48],
    },
  ];

  return defs.map((f) => {
    const a1 = f.angles[0] * deg;
    const a2 = (f.angles[0] + f.angles[1]) * deg;
    const a3 = (f.angles[0] + f.angles[1] + f.angles[2]) * deg;

    // Slight natural lateral fan splay along W_hand as finger extends
    const stepDir = (ang) => {
      const forward = Math.cos(ang);
      const palmar = -Math.sin(ang);
      return vNorm(
        vAdd(
          vAdd(vScale(T_hand, forward), vScale(D_hand, palmar)),
          vScale(W_hand, f.splay * Math.max(0.25, forward))
        )
      );
    };
    const dorsalDir = (ang) =>
      vNorm(vAdd(vScale(D_hand, Math.cos(ang)), vScale(T_hand, Math.sin(ang))));

    // Root sits 1.2 v inside MCP knuckle dome for seamless flexion & single-component linkage
    const pRoot = toWorld(f.s0 - 1.2, f.w0, f.d0 - 0.1);
    const pMcp = toWorld(f.s0, f.w0, f.d0);
    const d1 = stepDir(a1);
    const pPip = vAdd(pMcp, vScale(d1, f.l1));
    const d2 = stepDir(a2);
    const pDip = vAdd(pPip, vScale(d2, f.l2));
    const d3 = stepDir(a3);
    const pTip = vAdd(pDip, vScale(d3, f.l3));

    return {
      ...f,
      pRoot,
      pMcp,
      pPip,
      pDip,
      pTip,
      dorsal1: dorsalDir(a1),
      dorsal2: dorsalDir(a2),
      dorsal3: dorsalDir(a3),
      segments: [
        { a: pRoot, b: pMcp, rA: f.r0 * 0.92, rB: f.r0, dorsal: D_hand, kind: 'root' },
        { a: pMcp, b: pPip, rA: f.r0, rB: f.r1, dorsal: dorsalDir(a1), kind: 'proximal' },
        { a: pPip, b: pDip, rA: f.r1, rB: f.r2, dorsal: dorsalDir(a2), kind: 'middle' },
        { a: pDip, b: pTip, rA: f.r2, rB: f.r3, dorsal: dorsalDir(a3), kind: 'distal' },
      ],
    };
  });
}

function sculptFingers(arm, w) {
  const { handOrigin, T_hand, D_hand, W_hand } = arm;
  const fingers = buildFingerSpecs(arm);

  // Internal MCP knuckle-bridge bar hidden strictly inside hand.R/L's distal palm
  // so all 4 fingers form a single connected component with zero external webbing!
  const bridgeA = vAdd(
    handOrigin,
    vAdd(vScale(T_hand, 11.4), vAdd(vScale(W_hand, 5.4), vScale(D_hand, 0.25)))
  );
  const bridgeB = vAdd(
    handOrigin,
    vAdd(vScale(T_hand, 10.6), vAdd(vScale(W_hand, -5.3), vScale(D_hand, -0.05)))
  );

  const box = emptyAabb();
  expandAabb(box, bridgeA, 3);
  expandAabb(box, bridgeB, 3);
  for (const f of fingers) {
    for (const pt of [f.pRoot, f.pMcp, f.pPip, f.pDip, f.pTip]) {
      expandAabb(box, pt, 3);
    }
  }

  w.forBox(box.lo, box.hi, (x, y, z) => {
    // Check internal hidden MCP connector bar
    const bridgeHit = computeCapsuleDist(x, y, z, bridgeA, bridgeB, 1.05, 1.05);
    let hit = bridgeHit.dist <= bridgeHit.rad;
    let chosenFinger = null;
    let chosenSeg = null;
    let chosenT = 0;
    let bestNormDist = hit ? bridgeHit.dist / bridgeHit.rad : Infinity;

    for (const f of fingers) {
      for (const seg of f.segments) {
        const { dist, rad, t } = computeCapsuleDist(x, y, z, seg.a, seg.b, seg.rA, seg.rB);
        if (dist <= rad) {
          const nd = dist / rad;
          if (nd < bestNormDist) {
            bestNormDist = nd;
            hit = true;
            chosenFinger = f;
            chosenSeg = seg;
            chosenT = t;
          }
        }
      }
      // Subtle PIP and DIP knuckle domes for authentic joint silhouette
      const pipD = Math.hypot(x - f.pPip[0], y - f.pPip[1], z - f.pPip[2]);
      if (pipD <= f.r1 + 0.14) {
        const nd = pipD / (f.r1 + 0.14);
        if (nd < bestNormDist) {
          bestNormDist = nd;
          hit = true;
          chosenFinger = f;
          chosenSeg = { kind: 'pip_knuckle', dorsal: f.dorsal1, a: f.pPip, b: f.pPip, rA: f.r1 + 0.14 };
          chosenT = 0.5;
        }
      }
      const dipD = Math.hypot(x - f.pDip[0], y - f.pDip[1], z - f.pDip[2]);
      if (dipD <= f.r2 + 0.10) {
        const nd = dipD / (f.r2 + 0.10);
        if (nd < bestNormDist) {
          bestNormDist = nd;
          hit = true;
          chosenFinger = f;
          chosenSeg = { kind: 'dip_knuckle', dorsal: f.dorsal2, a: f.pDip, b: f.pDip, rA: f.r2 + 0.10 };
          chosenT = 0.5;
        }
      }
    }

    if (!hit) return;

    if (!chosenFinger || !chosenSeg) {
      w.set(x, y, z, skinWarm(x, y, z), 'skin_living');
      return;
    }

    // Local dorsal alignment along the active phalanx
    const segCenter = vAdd(chosenSeg.a, vScale(vSub(chosenSeg.b, chosenSeg.a), chosenT));
    const offset = vSub([x, y, z], segCenter);
    const dorsalDot = vDot(offset, chosenSeg.dorsal);

    // Subtle pale fingernail plate on dorsal distal tip
    if (chosenSeg.kind === 'distal' && chosenT >= 0.45 && chosenT <= 0.94 && dorsalDot >= 0.46) {
      w.set(x, y, z, skinNail(x, y, z), 'skin_living');
      return;
    }

    // Rosy dorsal knuckles & warm fingertip pads vs sunlit dorsal phalanx vs palmar flexion shade
    let brush = skinWarm;
    if ((chosenSeg.kind === 'pip_knuckle' || chosenSeg.kind === 'dip_knuckle') && dorsalDot > 0.2) {
      brush = skinKnuckleRose;
    } else if (chosenSeg.kind === 'distal' && chosenT > 0.7 && dorsalDot < -0.1) {
      brush = skinKnuckleRose;
    } else if (dorsalDot > 0.35) {
      brush = skinBase;
    } else if (dorsalDot < -0.35) {
      brush = skinPalmShade;
    }
    w.set(x, y, z, brush(x, y, z), 'skin_living');
  });
}

/* ==========================================================================
 * FIRST-PERSON PROCEDURAL ANIMATION SOLVER
 * ========================================================================== */

function solveFirstPersonMotion(n, t, clip) {
  const c = String(clip || 'idle').toLowerCase();
  const key = n.name;
  const r = n.rotation;
  const breath = Math.sin(t * 2.15);

  if (c === 'walk' || c === 'run') {
    const freq = c === 'run' ? 9.2 : 5.8;
    const amp = c === 'run' ? 0.085 : 0.042;
    const s = Math.sin(t * freq);
    const c2 = Math.cos(t * freq * 2);
    if (key === 'forearm.R') {
      r.x += amp * s + 0.018 * c2;
      r.z -= 0.025 * s;
    } else if (key === 'forearm.L') {
      r.x -= amp * s - 0.018 * c2;
      r.z += 0.025 * s;
    } else if (key === 'wrist.R' || key === 'wrist.L') {
      r.x += 0.03 * c2;
    }
    return;
  }

  if (c === 'attack' || c === 'swing') {
    const phase = Math.sin(t * 9.0);
    if (key === 'forearm.R') {
      r.x += -0.38 + 0.42 * phase;
      r.y += -0.22 * phase;
      r.z += 0.18 * phase;
    } else if (key === 'wrist.R') {
      r.x += 0.24 * phase;
      r.z += 0.16 * phase;
    } else if (key === 'fingers.R') {
      r.x -= 0.18;
    } else if (key === 'forearm.L') {
      r.x += 0.12 - 0.10 * phase;
      r.y += 0.12 * phase;
    }
    return;
  }

  if (c === 'cast' || c === 'special') {
    const pulse = Math.sin(t * 4.5);
    if (key === 'forearm.L') {
      r.x += 0.24 + 0.08 * pulse;
      r.y += 0.18;
    } else if (key === 'wrist.L') {
      r.x += -0.18 + 0.06 * pulse;
      r.z += 0.22;
    } else if (key === 'fingers.L') {
      r.x += 0.36 + 0.08 * pulse;
    } else if (key === 'thumb.L') {
      r.y -= 0.22;
    }
    return;
  }

  if (c === 'pour') {
    const tilt = 0.5 + 0.5 * Math.sin(t * 3.0);
    if (key === 'forearm.R') {
      r.x += 0.14 * tilt;
    } else if (key === 'wrist.R') {
      r.z += 0.48 * tilt;
      r.x += 0.12 * tilt;
    }
    return;
  }

  if (c === 'block') {
    if (key === 'forearm.R') {
      r.x += 0.28;
      r.y -= 0.32;
      r.z += 0.26;
    } else if (key === 'forearm.L') {
      r.x += 0.26;
      r.y += 0.34;
      r.z -= 0.24;
    }
    return;
  }

  if (c === 'hit_flinch') {
    const recoil = Math.sin(t * 10.0);
    if (key === 'forearm.R' || key === 'forearm.L') {
      r.x += 0.22 * recoil;
    } else if (key === 'wrist.R' || key === 'wrist.L') {
      r.x -= 0.18 * recoil;
    }
    return;
  }

  // Natural idle breathing & subtle micro-grip readiness
  if (key === 'forearm.R') {
    r.x += 0.016 * breath;
    r.z -= 0.008 * Math.cos(t * 1.4);
  } else if (key === 'forearm.L') {
    r.x += 0.014 * Math.sin(t * 2.15 + 0.45);
    r.z += 0.008 * Math.cos(t * 1.4);
  } else if (key === 'wrist.R' || key === 'wrist.L') {
    r.x += 0.012 * breath;
  } else if (key === 'fingers.R' || key === 'fingers.L') {
    r.x += 0.025 * Math.sin(t * 1.6);
  }
}

/* ==========================================================================
 * OPTIONAL THREE.JS SCENE GRAPH BUILDER (ONLY WHEN CALLER INJECTS ctx.THREE)
 * ========================================================================== */

function buildThreeSceneGraph(handle, THREE) {
  if (!THREE || typeof THREE.Group !== 'function') return null;
  const matCache = new Map();
  const getMaterial = (matKey) => {
    if (matCache.has(matKey)) return matCache.get(matKey);
    const isMetal = matKey === 'brass' || matKey === 'forged_metal';
    const isSkin = matKey === 'skin_living';
    const isLeather = matKey === 'leather';
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: isMetal ? 0.30 : isSkin ? 0.60 : isLeather ? 0.72 : 0.86,
      metalness: isMetal ? 0.88 : 0.03,
      name: matKey,
    });
    mat.userData = {
      materialKey: matKey,
      semanticMaterialId: SEMANTIC_MATERIAL_IDS[matKey] ?? 29,
    };
    matCache.set(matKey, mat);
    return mat;
  };

  const groupByBone = new Map();
  const buildNode = (node) => {
    const grp = new THREE.Group();
    grp.name = node.name;
    grp.position.set(node.pivotLocal.x, node.pivotLocal.y, node.pivotLocal.z);
    grp.userData = { boneName: node.name };
    for (const buf of node.buffers || []) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(buf.positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(buf.normals, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(buf.colors, 3));
      if (buf.indices) geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
      const mesh = new THREE.Mesh(geo, getMaterial(buf.materialKey));
      mesh.name = `${node.name}_${buf.materialKey}`;
      mesh.userData = {
        materialKey: buf.materialKey,
        semanticMaterialId: SEMANTIC_MATERIAL_IDS[buf.materialKey] ?? 29,
        parentBone: node.name,
      };
      grp.add(mesh);
    }
    for (const child of node.children || []) {
      grp.add(buildNode(child));
    }
    groupByBone.set(node.name, grp);
    return grp;
  };

  const threeRoot = buildNode(handle.joints.root);
  threeRoot.name = ASSET_ID;
  return { threeRoot, groupByBone };
}

/* ==========================================================================
 * BOUNDS HELPER & MAIN LAZY BUILDER
 * ========================================================================== */

function computeForearmBounds(arm) {
  const b = emptyAabb();
  for (const s of [-5, 16, 26, 36, arm.armLen + 3]) {
    expandAabb(b, vAdd(arm.elbow, vScale(arm.T_arm, s)), 12);
  }
  return [b.lo, b.hi];
}

function computeWristBounds(arm) {
  const b = emptyAabb();
  expandAabb(b, vAdd(arm.wrist, vScale(arm.T_arm, -3)), 8);
  expandAabb(b, vAdd(arm.handOrigin, vScale(arm.T_hand, 3)), 8);
  return [b.lo, b.hi];
}

function computePalmBounds(arm) {
  const b = emptyAabb();
  for (const s of [-2, 6, 15]) {
    expandAabb(b, vAdd(arm.handOrigin, vScale(arm.T_hand, s)), 11);
  }
  return [b.lo, b.hi];
}

function computeThumbBounds(arm) {
  const b = emptyAabb();
  const { handOrigin, T_hand, D_hand, W_hand } = arm;
  const toW = (s, lat, d) =>
    vAdd(handOrigin, vAdd(vScale(T_hand, s), vAdd(vScale(W_hand, lat), vScale(D_hand, d))));
  for (const pt of [toW(3, 4.5, -1), toW(9, 8, -3), toW(14, 7.5, -5), toW(17, 4, -6.5)]) {
    expandAabb(b, pt, 4);
  }
  return [b.lo, b.hi];
}

function computeFingersBounds(arm) {
  const b = emptyAabb();
  const fingers = buildFingerSpecs(arm);
  for (const f of fingers) {
    for (const pt of [f.pRoot, f.pMcp, f.pPip, f.pDip, f.pTip]) {
      expandAabb(b, pt, 3);
    }
  }
  return [b.lo, b.hi];
}

export function buildVisual(ctx = {}) {
  const rawLod = ctx.lodLevel ?? (ctx.lod === 'LOD1' ? 1 : ctx.lod ?? 0);
  const lodLevel = Number(rawLod) >= 1 ? 1 : 0;
  const lodStep = lodLevel >= 1 ? 2 : 1;

  const model = rig(ASSET_ID, VOXEL_SIZE, 'biped', { ...ctx, lodLevel }, {
    lodStep: 2,
    limits: FP_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    solve: solveFirstPersonMotion,
  });

  const part = makePart(model);

  for (const arm of [ARM_R, ARM_L]) {
    const s = arm.side;
    const [faLo, faHi] = computeForearmBounds(arm);
    part(`forearm.${s}`, 'root', arm.elbow, faLo, faHi, (w) => {
      sculptForearm(arm, w);
    });

    const [wrLo, wrHi] = computeWristBounds(arm);
    part(`wrist.${s}`, `forearm.${s}`, arm.wrist, wrLo, wrHi, (w) => {
      sculptWrist(arm, w);
    });

    const [haLo, haHi] = computePalmBounds(arm);
    part(`hand.${s}`, `wrist.${s}`, arm.handOriginInt, haLo, haHi, (w) => {
      sculptPalm(arm, w);
    });

    const [thLo, thHi] = computeThumbBounds(arm);
    part(`thumb.${s}`, `hand.${s}`, arm.thumbPivot, thLo, thHi, (w) => {
      sculptThumb(arm, w);
    });

    const [fiLo, fiHi] = computeFingersBounds(arm);
    part(`fingers.${s}`, `hand.${s}`, arm.fingersPivot, fiLo, fiHi, (w) => {
      sculptFingers(arm, w);
    });
  }

  const handle = model.complete();
  handle.lodLevel = lodLevel;
  handle.lodStep = lodStep;
  handle.baseVoxelSizeMeters = VOXEL_SIZE;
  handle.voxelSizeMeters = +(VOXEL_SIZE * lodStep).toFixed(4);
  if (handle.stats) {
    handle.stats.voxelSizeMeters = handle.voxelSizeMeters;
  }
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.gripSockets = gripSockets;
  handle.gripSocketList = GRIP_SOCKET_LIST;
  handle.semanticMaterialIds = SEMANTIC_MATERIAL_IDS;
  handle.skinShadingProfile = SKIN_SHADING_PROFILE;
  handle.viewConfig = FP_VIEW_CONFIG;
  handle.meta = meta;

  if (ctx.THREE) {
    const builtThree = buildThreeSceneGraph(handle, ctx.THREE);
    if (builtThree) {
      handle.threeRoot = builtThree.threeRoot;
      handle.threeBones = builtThree.groupByBone;
    }
  }

  if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }

  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

/* ==========================================================================
 * STATIC PURE-DATA BOUNDS, COLLIDERS, META & ASSET_ENTRY CONTRACT
 * ========================================================================== */

export const bounds = Object.freeze({
  min: Object.freeze({ x: -0.327, y: 0, z: -0.213 }),
  max: Object.freeze({ x: 0.327, y: 0.198, z: 0.213 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'fp_viewmodel_bounds',
    bounds,
  }),
]);

export const meta = Object.freeze({
  id: ASSET_ID,
  name: '第一人称冒险者双臂',
  nameEn: 'First-Person Sculpted Adventurer Arms and Hands',
  category: 'viewmodel',
  domain: 'fauna',
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  lodVoxelSizes: LOD_VOXEL_SIZES,
  viewConfig: FP_VIEW_CONFIG,
  skinShadingProfile: SKIN_SHADING_PROFILE,
  semanticMaterialIds: SEMANTIC_MATERIAL_IDS,
  boneNames: BONE_NAMES,
  availableActions: AVAILABLE_ACTIONS,
  viewmodelClips: FP_VIEWMODEL_CLIPS,
  gripSockets,
  gripSocketList: GRIP_SOCKET_LIST,
  bounds,
  zeroThreeImport: true,
  lazyExport: true,
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '第一人称冒险者双臂',
  nameEn: 'First-Person Sculpted Adventurer Arms and Hands',
  lore: '为近景第一人称视角精雕的冒险者双臂与双手，袖口裁作靛蓝金线织边并衬折边亚麻里袖，前臂束有带双铜扣与明线缝饰的压模皮革护腕，五指与掌丘自然微曲以贴合剑柄、木桶提梁、法杖与提灯。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze([
    'hero',
    'first_person',
    'viewmodel',
    'arms',
    'hands',
    'sculpted_anatomy',
    'leather_vambrace',
    'brass_buckle',
    'adventurer_sleeve',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: '-Z',
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds,
  colliders: COLLIDERS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  gripSockets,
  gripSocketList: GRIP_SOCKET_LIST,
  semanticMaterialIds: SEMANTIC_MATERIAL_IDS,
  skinShadingProfile: SKIN_SHADING_PROFILE,
  viewConfig: FP_VIEW_CONFIG,
  meta,
  rig: Object.freeze({
    archetype: 'biped',
    voxelSizeMeters: VOXEL_SIZE,
    lodVoxelSizes: LOD_VOXEL_SIZES,
    boneNames: BONE_NAMES,
    limits: FP_JOINT_LIMITS,
    availableActions: AVAILABLE_ACTIONS,
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'small',
    voxelSizeMeters: VOXEL_SIZE,
    lodVoxelSizes: LOD_VOXEL_SIZES,
    plainNamingVerified: true,
    gripSockets,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  createInstance() {
    return new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      icon: `icon_${ASSET_ID}`,
      rigCategory: 'biped',
      voxelSize: VOXEL_SIZE,
      buildRigFn() {
        return buildVisual({ lodLevel: 0 });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
  },
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
