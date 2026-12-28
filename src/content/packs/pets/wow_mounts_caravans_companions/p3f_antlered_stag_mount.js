/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_antlered_stag_mount.js
 * Session 5 Phase 3 (Wave P3F01 / Seat neon04) standalone Creature V3.2 module:
 * `c6_mnt_antlered_stag_mount` (pack_c6_wow_mounts_caravans_companions).
 *
 * Great-Antlered Woodland Stag mount:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` cervid anatomy
 *   (slender deep-chested trunk, arched two-stage neck with creamy throat ruff,
 *   sculpted deer skull with dark velvet muzzle, articulated `oralSculpt` jaw,
 *   independent alert ears, and short white-underneath cervid tail).
 * - Symmetrical multi-tined woodland stag antlers (burr, main sweeping beam,
 *   brow tine, trez tine, and royal crown fork).
 * - Fitted emerald-green woodland felt saddle blanket with gold trim, stitched
 *   leather expedition saddle, brass stirrups, hemp-rope breastplate harness,
 *   and leather bridle with brass cheek rings.
 * - Full 3-segment ungulate legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) with cloven dark hooves grounded flush at y = 0,
 *   `JointConstraints`, and `motionFit` (`preset: 'ungulate'`, `muzzle` and
 *   `seat` anchors) so `graze` brings the muzzle low toward ground.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "deer_cervid",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.013,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#5a4634",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.12,
      eyeGlowHex: "#d9a452",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.065,
        0,
        0.065
      ],
      "max": [
        -0.039,
        0.039,
        0.13
      ]
    },
    "center": [
      -0.0455,
      0.0195,
      0.0975
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.013,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d9a452",
    "eyelidHex": "#62462e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d9a452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.052,
        0,
        0.065
      ],
      "max": [
        0.078,
        0.039,
        0.13
      ]
    },
    "center": [
      0.0585,
      0.0195,
      0.0975
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.013,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d9a452",
    "eyelidHex": "#62462e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d9a452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


export const ASSET_ID = 'c6_mnt_antlered_stag_mount';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.013;

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: true,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.36, 0.24, 0.14]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, -0.04, 0.1]),
      max: Object.freeze([-0.08, 0.06, 0.16]),
    }),
    center: Object.freeze([-0.1, 0, 0.13]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0x5a3c22,
    eyelidHex: 0x62462e,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.1, -0.04, 0.1]),
      max: Object.freeze([0.14, 0.06, 0.16]),
    }),
    center: Object.freeze([0.12, 0, 0.13]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0x5a3c22,
    eyelidHex: 0x62462e,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.54,
  breathHz: 0.36,
  breath: 0.006,
  sway: 0.048,
  counter: 0.068,
  curiosity: 0.16,
  tailLag: 0.45,
  crestLag: 0.24,
  anatomicalPreset: 'ungulate',
  attackStyle: 'antler_gore',
  intelligenceTier: 'Low',
  windup: 0.42,
  strike: 0.2,
  recovery: 0.48,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Hoof pivot sits at y = 6 voxels (0.120m); cloven sole rests flush at global y = 0.
// Head pivot sits at [0, 79, 53]; muzzle tip sits at [0, 66, 77] -> local [0, -13, 24] vox.
// Torso pivot sits at [0, 56, -2]; leather saddle seat sits at [0, 71, 2] -> local [0, 15, 4] vox.

export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -6 * VOXEL_SIZE, 18 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'torso',
      at: Object.freeze([0, 15 * VOXEL_SIZE, 4 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const STAG_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58], bend: 0.24 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.42], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.32, 0.36], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.35, 0.42], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
  antler_L: jointLimits('antler_L', false, { rx: [-0.12, 0.12], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  antler_R: jointLimits('antler_R', false, { rx: [-0.12, 0.12], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.30, 0.34], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
  leg_FL_upper: jointLimits('shoulder', false, { rx: [-0.72, 0.78], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('shoulder', false, { rx: [-0.72, 0.78], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('hip', false, { rx: [-0.76, 0.72], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('hip', false, { rx: [-0.76, 0.72], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('elbow', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_lower: jointLimits('elbow', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_lower: jointLimits('knee', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_lower: jointLimits('knee', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_FL: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_FR: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_BL: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_BR: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const PALETTE = Object.freeze({
  coatMain: 0x8d5b2d,
  coatDark: 0x623c1b,
  coatLight: 0xc9a378,
  dappleSpot: 0xe3c7a1,
  ruff: 0xefe5d4,
  ruffShade: 0xd9cbb6,
  antlerBase: 0xc2b299,
  antler: 0xe2d7c3,
  antlerTip: 0xf5efe4,
  hoof: 0x292421,
  hoofRim: 0x453e38,
  muzzleDark: 0x3b2a20,
  nostrilBlack: 0x1b1512,
  sclera: 0xf4eee0,
  eye: 0x1b1815,
  eyeRim: 0x4f3018,
  earInner: 0xdabaa8,
  leather: 0x4f321e,
  leatherDark: 0x362012,
  leatherHighlight: 0x6f482c,
  hempRope: 0xb69c72,
  hempDark: 0x8e7650,
  blanket: 0x1c6637,
  blanketDark: 0x144c28,
  trim: 0xc99c3b,
  metal: 0xc89a38,
  gum: 0x2e2420,
  palate: 0x8e4c51,
  tongue: 0xc67177,
});

function coatHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Lean, athletic woodland stag trunk: sculpted croup, clean waist, deep brisket, crisp withers.
const trunkProfile = axialProfile([
  [-32, 58.6, 3.2, 3.2],
  [-28, 60.2, 7.2, 7.2],
  [-22, 60.8, 10.4, 10.0],
  [-15, 60.0, 10.6, 9.8],
  [-7, 58.4, 9.6, 9.4],
  [2, 58.0, 10.2, 10.2],
  [11, 59.2, 11.4, 11.4],
  [19, 60.8, 11.2, 12.2],
  [25, 61.6, 9.6, 10.8],
  [30, 61.8, 6.8, 7.8],
  [33, 62.0, 4.0, 4.8],
]);

// Proud forward-arched cervid neck with full winter/woodland ruff at chest base.
const neckProfile = axialProfile([
  [15, 57.2, 7.2, 8.2],
  [23, 60.0, 6.8, 7.8],
  [30, 63.8, 6.0, 7.2],
  [37, 68.0, 5.4, 6.4],
  [44, 72.6, 4.8, 5.8],
  [50, 76.6, 4.6, 5.4],
  [54, 79.4, 4.8, 5.2],
]);

// Refined cervid skull sloping from poll [0, 79, 53] forward to tapered velvet muzzle [0, 66, 77].
const headProfile = axialProfile([
  [47, 79.6, 4.4, 4.6],
  [51, 79.8, 5.4, 5.6],
  [55, 78.8, 6.4, 6.8],
  [59, 77.0, 6.2, 6.6],
  [63, 74.8, 5.4, 6.0],
  [67, 72.6, 4.8, 5.4],
  [71, 70.4, 4.2, 4.8],
  [74, 68.6, 3.6, 4.0],
  [77, 67.2, 2.8, 3.0],
  [79, 66.4, 2.0, 2.2],
]);

// Short alert cervid scut tail (-Z from croup, dark dorsal coat with pale cream underside).
const tailProfile = axialProfile([
  [-40, 56.2, 1.5, 1.8],
  [-37, 58.6, 2.3, 2.6],
  [-34, 60.4, 2.8, 3.0],
  [-30, 60.8, 3.0, 3.0],
  [-25, 60.4, 3.0, 3.0],
]);

function woodlandDapple(x, y, z) {
  if (Math.abs(x) < 4 || y < 54 || z < -25 || z > 14) return false;
  const cellZ = Math.round(z / 4.8);
  const cellY = Math.round(y / 4.4);
  const jz = cellZ * 4.8 + ((cellY & 1) ? 2.2 : 0);
  const jy = cellY * 4.4;
  const d2 = (z - jz) * (z - jz) + (y - jy) * (y - jy);
  if (d2 > 2.4) return false;
  return coatHash(x >= 0 ? 3 : 7, cellY + 19, cellZ + 29) > 0.56;
}

function shadeBody(x, y, z, v, u) {
  // Emerald woodland felt saddle blanket with gold trim and expedition leather saddle
  if (z >= -9 && z <= 13 && v > 0.14) {
    if (z >= -7 && z <= 10 && v > 0.42 && Math.abs(u) < 0.72) {
      if (z <= -5 || z >= 8 || Math.abs(u) > 0.62) return PALETTE.leatherDark;
      return v > 0.80 ? PALETTE.leatherHighlight : PALETTE.leather;
    }
    if (z === -9 || z === 13 || (v > 0.14 && v < 0.23)) return PALETTE.trim;
    return Math.abs(u) > 0.72 && v < 0.34 ? PALETTE.blanketDark : PALETTE.blanket;
  }
  // Leather cinch strap under ribcage behind forelegs
  if (z >= 4 && z <= 7 && v <= 0.14 && Math.abs(u) < 0.94) {
    return z === 5 || z === 6 ? PALETTE.leatherDark : PALETTE.leather;
  }
  // Hemp rope breastplate strap wrapping front brisket
  if (z >= 25 && z <= 28 && v > -0.35 && v < 0.45) {
    return Math.abs(u) < 0.18 ? PALETTE.metal : (z === 26 ? PALETTE.hempRope : PALETTE.hempDark);
  }
  // Pale woodland stag rump patch
  if (z <= -26 && v > -0.35 && v < 0.55) {
    return v > 0.35 ? PALETTE.ruffShade : PALETTE.ruff;
  }
  // Creamy underside belly
  if (v < -0.54) return PALETTE.coatLight;
  // Dark dorsal stripe along spine
  if (v > 0.76 && Math.abs(u) < 0.24) return PALETTE.coatDark;
  // Subtle woodland stag flank dapples
  if (Math.abs(u) > 0.48 && v > 0.0 && v < 0.68 && woodlandDapple(x, y, z)) {
    return PALETTE.dappleSpot;
  }
  const n = coatHash(x + 5, y + 11, z + 19);
  if (v > 0.36 && n > 0.62) return PALETTE.coatDark;
  if (v < -0.18 && n < 0.44) return PALETTE.coatLight;
  return PALETTE.coatMain;
}

function shadeNeck(x, y, z, v, u) {
  // Hemp-rope and leather collar harness at lower neck base
  if (z >= 20 && z <= 23 && v < 0.30) {
    if (Math.abs(u) < 0.20 && v < -0.10) return PALETTE.metal;
    return z === 21 || z === 22 ? PALETTE.hempRope : PALETTE.hempDark;
  }
  // Creamy thick stag throat/chest ruff
  if (v < -0.36 && Math.abs(u) < 0.62) {
    const n = coatHash(x + 3, y + 7, z + 13);
    return n > 0.55 ? PALETTE.ruff : PALETTE.ruffShade;
  }
  // Rich dark dorsal mane ridge along upper neck
  if (v > 0.74 && Math.abs(u) < 0.28) return PALETTE.coatDark;
  const n = coatHash(x + 9, y + 13, z + 3);
  return n < 0.26 ? PALETTE.coatLight : n > 0.70 ? PALETTE.coatDark : PALETTE.coatMain;
}

function shadeHead(_x, _y, z, v, u) {
  // Dark velvet nose and nostrils
  if (z >= 75 && v > -0.25) return Math.abs(u) > 0.34 && v > 0.02 ? PALETTE.nostrilBlack : PALETTE.muzzleDark;
  if (z >= 72 && v < 0.20) return PALETTE.muzzleDark;
  // Pale cream chin and inner cheek blaze
  if (z >= 68 && z <= 73 && v < -0.35) return PALETTE.ruff;
  // Leather bridle noseband and browband
  if ((z === 69 || z === 70) && v > -0.55) return PALETTE.leatherDark;
  if ((z === 57 || z === 58) && v > 0.35) return PALETTE.leatherDark;
  // Dark woodland forehead crown
  if (v > 0.52 && z >= 52 && z <= 64) return PALETTE.coatDark;
  if (v > 0.20) return PALETTE.coatMain;
  return PALETTE.coatLight;
}

function sculptCervidHoof(draw, cx, cz) {
  // Slender deer pastern sloping cleanly from fetlock pivot y = 6 down to coronet y = 3
  draw.rod(
    [
      [cx, 8.6, cz, 2.3],
      [cx, 6.0, cz + 0.3, 2.1],
      [cx, 3.8, cz + 0.9, 2.0],
      [cx, 2.2, cz + 1.3, 2.2],
    ],
    PALETTE.coatDark,
  );
  // Subtle cervid dewclaws at back of fetlock
  draw.point(cx - 1, 5, cz - 2, PALETTE.hoof);
  draw.point(cx + 1, 5, cz - 2, PALETTE.hoof);

  // Cloven dark woodland stag hoof resting flush on ground plane y = 0
  for (let y = 0; y <= 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        if (Math.abs(dx) === 2 && (dz === -1 || dz === 3)) continue;
        // Central cloven cleft accent at front toe tip
        if (dx === 0 && dz === 3 && y === 0) continue;
        const c = (dx === 0 && dz >= 2) ? PALETTE.hoofRim : PALETTE.hoof;
        draw.point(cx + dx, y, cz + dz, c);
      }
    }
  }
}

function sculptAntlerRack(draw) {
  for (const s of [-1, 1]) {
    // Pedicle & textured antler burr/coronet on skull crown
    draw.rod(
      [
        [s * 2.4, 82.0, 55.2, 2.0],
        [s * 3.2, 84.4, 55.0, 2.1],
        [s * 5.2, 86.8, 53.8, 1.7],
      ],
      PALETTE.antlerBase,
    );

    // Sweeping main antler beam: outward, upward, curving gracefully back then forward
    draw.rod(
      [
        [s * 5.2, 86.8, 53.8, 1.65],
        [s * 9.8, 91.2, 51.2, 1.55],
        [s * 14.8, 97.6, 48.6, 1.45],
        [s * 18.8, 105.4, 49.4, 1.35],
        [s * 19.8, 113.0, 52.6, 1.2],
      ],
      PALETTE.antler,
    );

    // Brow tine sweeping forward over forehead
    draw.rod(
      [
        [s * 6.0, 87.8, 53.6, 1.25],
        [s * 7.2, 90.2, 58.2, 1.1],
        [s * 7.8, 93.4, 62.4, 0.9],
      ],
      PALETTE.antler,
    );
    draw.rod(
      [
        [s * 7.6, 92.6, 61.6, 0.95],
        [s * 7.8, 95.6, 64.2, 0.75],
      ],
      PALETTE.antlerTip,
    );

    // Bez / Trez mid-beam tine curving forward and upward
    draw.rod(
      [
        [s * 13.8, 96.4, 49.0, 1.25],
        [s * 16.0, 101.6, 53.2, 1.1],
        [s * 17.2, 106.8, 57.6, 0.9],
      ],
      PALETTE.antler,
    );
    draw.rod(
      [
        [s * 17.0, 106.2, 57.2, 0.9],
        [s * 17.4, 110.2, 59.4, 0.75],
      ],
      PALETTE.antlerTip,
    );

    // Royal crown outer tine
    draw.rod(
      [
        [s * 18.8, 107.6, 50.2, 1.15],
        [s * 22.0, 113.2, 49.2, 1.0],
        [s * 24.0, 118.4, 48.6, 0.8],
      ],
      PALETTE.antlerTip,
    );

    // Royal crown forward-upper tine
    draw.rod(
      [
        [s * 19.6, 112.4, 52.4, 1.1],
        [s * 18.2, 117.6, 55.6, 0.95],
        [s * 16.2, 121.6, 58.0, 0.75],
      ],
      PALETTE.antlerTip,
    );

    // Royal crown inner tine
    draw.rod(
      [
        [s * 19.0, 110.8, 51.6, 1.05],
        [s * 15.6, 115.6, 52.8, 0.95],
        [s * 12.6, 119.6, 54.4, 0.75],
      ],
      PALETTE.antlerTip,
    );
  }
}


/* Option B in-place recessed eye socket sculptor (LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xOuter = s * ex;
  const xInner = s * Math.max(1, ex - 1);
  const xBack = s * Math.max(0, ex - 2);
  // 1. Clear outer eye recess so cheek/bridle never occludes cornea
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
        draw.clear(s * (ex + 1), ey + dy, ez + dz);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      draw.point(xBack, ey + dy, ez + dz, backHex);
    }
  }
  // 3. Layered eye_cornea (ID 30) 2x2x3 block for crisp LOD0 & LOD1 survival
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const col = (dy === 1 && dz === 1) ? glintHex : (dy === 0 && dz === 0) ? pupilHex : irisHex;
      draw.point(xInner, ey + dy, ez + dz, col, 'eye_cornea');
      draw.point(xOuter, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let by = 2; by <= 3; by += 1) {
      draw.point(xOuter, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
      draw.point(xInner, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
    }
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, drawFn) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const point = (x, y, z, color, matKey) => g.set(x - a, y - b, z - c, color, matKey);
    const rod = (nodes, color) =>
      g.sculptTaperedSpine(nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })), { color, stepsPerSeg: 44 });
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z += 1) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x += 1) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    drawFn({ point, clear, rod, loft });
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  const vs = VOXEL_SIZE;
  const model = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    limits: STAG_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: { ...motionProfile, attackStyle: 'hoof_kick' },
    availableActions,
  });

  const walnut = 0x61422c;
  const walnutLight = 0x7d583d;
  const walnutDeep = 0x3e291b;
  const maneCream = 0xcbb899;
  const saddleGreen = 0x254f34;
  const leatherBrown = 0x4b2f1c;
  const brass = 0xd4aa4b;
  const antlerBone = 0x9b8668;
  const antlerTip = 0xe3d6be;
  const hoofDark = 0x1c1816;

  const stagProf = anatomicalProfile([
    { z: -42, cy: 78, rx: 6.4, ryTop: 8.8, ryBot: 9.6, ...ANATOMY_STATIONS.muscular_croup },
    { z: -31, cy: 80, rx: 14.0, ryTop: 18.0, ryBot: 19.6, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.20 },
    { z: -14, cy: 78, rx: 14.6, ryTop: 18.6, ryBot: 21.0, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.42 },
    { z: 6, cy: 77, rx: 15.6, ryTop: 20.4, ryBot: 22.8, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.46 },
    { z: 22, cy: 79, rx: 14.4, ryTop: 23.0, ryBot: 21.4, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.26 },
    { z: 36, cy: 79, rx: 8.6, ryTop: 13.0, ryBot: 14.0, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const isBare = ctx?.saddleMode === 'bare' || Boolean(ctx?.bareback);
  const stagShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    // Seated green wool saddle blanket + leather saddle (skipped when bare)
    if (!isBare && z >= -11 && z <= 13 && y >= 78 && ax >= 7) {
      if (z <= -9 || z >= 11 || y <= 81) return { color: brass, mat: 'brass' };
      return { color: saddleGreen, mat: 'fabric' };
    }
    if (!isBare && z >= -8 && z <= 10 && y >= 95 && ax <= 10) {
      return { color: leatherBrown, mat: 'leather' };
    }
    if (z <= -35 && y >= 68 && y <= 86 && ax <= 5.5) return { color: maneCream, mat: 'fur' };
    if (vNorm < -0.52) return { color: walnutDeep, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.50, 0.14, 83);
    if (f > 0.26) return { color: walnutLight, mat: 'fur' };
    if (f < -0.24) return { color: walnutDeep, mat: 'fur' };
    return { color: walnut, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(model);
  const HEAD_PIVOT = [0, 114, 48];
  const EYE_X_ABS = 5.2;
  const EYE_Y = 115;
  const EYE_Z = 55;

  bone('torso', 'root', [0, 78, 0], [-22, 48, -50], [22, 114, 44], ({ loft }) => {
    loft(stagProf, -42, 36, stagShade, { capStart: true, capEnd: true });
  });

  // Decoupled swappable saddle/tack group (controlled by ctx?.saddleMode !== 'bare')
  if (!isBare) {
    bone('mount_saddle_attachment', 'torso', [0, 78, 0], [-20, 50, -13], [20, 114, 14], ({ point }) => {
      // Contoured woodland expedition leather saddle hugging stagProf spine & ribs
      const stagSurfY = (x, z) => {
        const s = stagProf(z);
        const u = Math.min(0.98, Math.abs(x) / Math.max(1, s.rx));
        const pU = s.pU ?? 2.2;
        const arch = Math.pow(Math.max(0, 1 - Math.pow(u, pU)), 0.5);
        return Math.round(s.cy + s.ryTop * arch);
      };
      // Contoured seat cushion & side flaps hugging flanks
      for (let z = -10; z <= 11; z++) {
        const s = stagProf(z);
        const maxX = Math.round(s.rx * 0.82);
        const uZ = (z - 0.5) / 10.5;
        const seatDip = Math.round(1.5 * (1 - uZ * uZ));
        for (let x = -maxX; x <= maxX; x++) {
          const ax = Math.abs(x);
          const ySurf = stagSurfY(x, z);
          const isFlap = ax >= 8;
          const thick = isFlap ? 1 : (2 - (ax <= 5 ? Math.min(1, seatDip) : 0));
          for (let y = ySurf - 1; y <= ySurf + thick; y++) {
            const isEdge = z === -10 || z === 11 || ax === maxX;
            point(x, y, z, isEdge ? brass : (isFlap ? 0x362012 : leatherBrown), isEdge ? 'brass' : 'leather');
          }
        }
      }
      // Curved rear cantle arch (z = -10..-8) with brass trim
      for (let x = -7; x <= 7; x++) {
        const arch = Math.round(4.0 * Math.max(0, 1 - (x / 7.5) ** 2));
        for (let z = -10; z <= -8; z++) {
          const y0 = stagSurfY(x, z) + 1;
          const top = y0 + Math.max(1, arch - (z === -8 ? 1 : 0));
          for (let y = y0; y <= top; y++) {
            const isTrim = y === top && z !== -8;
            point(x, y, z, isTrim ? brass : leatherBrown, isTrim ? 'brass' : 'leather');
          }
        }
      }
      // Curved front pommel arch (z = 9..11) clearing withers cleanly
      for (let x = -6; x <= 6; x++) {
        const arch = Math.round(3.6 * Math.max(0, 1 - (x / 6.5) ** 2));
        for (let z = 9; z <= 11; z++) {
          const y0 = stagSurfY(x, z) + 1;
          const top = y0 + Math.max(1, arch - (z === 9 ? 1 : 0));
          for (let y = y0; y <= top; y++) {
            const isTrim = y === top && z !== 9;
            point(x, y, z, isTrim ? brass : leatherBrown, isTrim ? 'brass' : 'leather');
          }
        }
      }
      // Contoured leather girth strap wrapping solidly underneath ribcage (z = 2..4)
      for (let z = 2; z <= 4; z++) {
        const s = stagProf(z);
        const outerX = Math.round(s.rx + 0.5);
        for (let x = -outerX; x <= outerX; x++) {
          const ax = Math.abs(x);
          const u = Math.min(0.99, ax / Math.max(1, s.rx));
          const yBot = Math.round(s.cy - s.ryBot * Math.sqrt(Math.max(0, 1 - u * u)));
          if (ax <= outerX - 2) {
            point(x, yBot, z, 0x362012, 'leather');
          } else {
            const yTop = stagSurfY(Math.sign(x) * Math.round(s.rx * 0.80), z);
            for (let y = Math.min(yBot + 1, Math.round(s.cy - 6)); y <= yTop; y++) {
              point(x, y, z, z === 3 && y === Math.round(s.cy - 8) ? brass : 0x362012, z === 3 && y === Math.round(s.cy - 8) ? 'brass' : 'leather');
            }
          }
        }
      }
    });
  }

  // Proud thick noble stag neck deeply socketed into chest/withers with pale throat ruff
  bone('neck_0', 'torso', [0, 81, 26], [-15, 60, 11], [15, 120, 54], ({ sweep }) => {
    sweep([
      { x: 0, y: 81, z: 17, rx: 13.0, ryTop: 18.0, ryBot: 17.2, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 85, z: 25, rx: 10.6, ryTop: 14.4, ryBot: 13.8, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 94, z: 33, rx: 8.4, ryTop: 11.0, ryBot: 10.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 104, z: 41, rx: 6.6, ryTop: 8.4, ryBot: 7.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 114, z: 48, rx: 5.4, ryTop: 6.4, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => ({
      color: vNorm < -0.35 ? maneCream : (y < 96 ? walnutDeep : walnut),
      mat: 'fur',
    }), {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: walnutDeep, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.36, color: { color: walnutDeep, mat: 'fur' } },
    });
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-11, 100, 44], [11, 126, 70], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 114, z: 47, rx: 5.6, ryTop: 6.2, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 113, z: 54, rx: 5.7, ryTop: 6.2, ryBot: 6.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 110, z: 61, rx: 4.0, ryTop: 4.4, ryBot: 4.0, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 108, z: 66, rx: 3.0, ryTop: 3.2, ryBot: 2.8, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => {
      if (z >= 65) return { color: 0x1e1917, mat: 'hide' };
      if (z >= 61 && z <= 62) return { color: leatherBrown, mat: 'leather' };
      return { color: vNorm < -0.45 ? maneCream : walnut, mat: 'fur' };
    }, { capStart: true, capEnd: 'dome' });
    builtSockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: vs,
      eyeXAbs: EYE_X_ABS, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: 0x8f5b20, irisBrightHex: 0xe0a242, pupilHex: 0x101114,
      scleraHex: 0xe8e0d2, catchlightHex: 0xf8fbff, eyelidHex: walnutDeep, browHex: walnutDeep, nocturnal: false,
    });
  });

  bone('jaw', 'head', [0, 108, 53], [-5, 102, 50], [5, 111, 67], ({ sweep }) => {
    sweep([
      { x: 0, y: 108.5, z: 52, rx: 3.8, ryTop: 1.9, ryBot: 2.3 },
      { x: 0, y: 107.0, z: 59, rx: 2.9, ryTop: 1.5, ryBot: 1.8 },
      { x: 0, y: 106.0, z: 65, rx: 2.2, ryTop: 1.3, ryBot: 1.5 },
    ], (x, y, z) => ({ color: z >= 63 ? 0x1e1917 : walnutDeep, mat: z >= 63 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // Grand 8-point royal stag antlers
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.2, 118, 48], [s < 0 ? -14 : 2, 116, 43], [s < 0 ? -2 : 14, 130, 52], ({ sweep }) => {
      sweep([
        { x: s * 4.2, y: 117, z: 48, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
        { x: s * 7.6, y: 122, z: 47, rx: 2.1, ryTop: 1.8, ryBot: 1.6 },
        { x: s * 9.8, y: 127, z: 46, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y, z) => ({ color: z > 47.2 ? maneCream : walnutDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
    bone(`antler_${tag}`, 'head', [s * 2.6, 120, 51], [s < 0 ? -32 : 0, 118, 32], [s < 0 ? 0 : 32, 162, 64], ({ sweep }) => {
      sweep([
        { x: s * 2.6, y: 119, z: 51, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
        { x: s * 8.0, y: 128, z: 46, rx: 1.3, ryTop: 1.3, ryBot: 1.3 },
        { x: s * 14.5, y: 140, z: 43, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
        { x: s * 19.0, y: 152, z: 45, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
        { x: s * 20.5, y: 158, z: 48, rx: 0.7, ryTop: 0.7, ryBot: 0.7 },
      ], (x, y) => ({ color: y > 148 ? antlerTip : antlerBone, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 6.4, y: 126, z: 47, rx: 1.0, ryTop: 1.0, ryBot: 1.0 }, { x: s * 8.5, y: 132, z: 56, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 11.2, y: 134, z: 45, rx: 1.0, ryTop: 1.0, ryBot: 1.0 }, { x: s * 16.0, y: 141, z: 52, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 15.8, y: 143, z: 43, rx: 0.9, ryTop: 0.9, ryBot: 0.9 }, { x: s * 22.8, y: 149, z: 39, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 18.8, y: 151, z: 45, rx: 0.8, ryTop: 0.8, ryBot: 0.8 }, { x: s * 24.5, y: 157, z: 46, rx: 0.6, ryTop: 0.6, ryBot: 0.6 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 79, -41], [-5, 64, -50], [5, 83, -38], ({ sweep }) => {
    sweep([
      { x: 0, y: 79, z: -40, rx: 2.5, ryTop: 2.5, ryBot: 2.5 },
      { x: 0, y: 72, z: -45, rx: 2.8, ryTop: 2.2, ryBot: 2.6 },
      { x: 0, y: 67, z: -46, rx: 2.0, ryTop: 1.8, ryBot: 2.0 },
    ], (x, y, z) => ({ color: z > -43.5 ? maneCream : walnutDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 9.0;
    const hx = s * 9.4;
    bone(`leg_F${side}_upper`, 'torso', [fx, 68, 24], [fx - 10, 26, 13], [fx + 10, 86, 35], ({ limb }) => {
      limb([
        { x: fx, y: 80, z: 22, rxLat: 5.6, rxMed: 5.8, rFront: 7.4, rBack: 7.0 },
        { x: fx, y: 62, z: 24, rxLat: 5.0, rxMed: 5.0, rFront: 6.2, rBack: 6.4 },
        { x: fx, y: 44, z: 23, rxLat: 4.3, rxMed: 4.2, rFront: 4.8, rBack: 5.2 },
        { x: fx, y: 28, z: 24, rxLat: 3.9, rxMed: 3.8, rFront: 4.1, rBack: 4.3 },
      ], (x, y, z, vNorm) => (y < 38 ? { color: walnutDeep, mat: 'fur' } : stagShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 28, 24], [fx - 8, 8, 16], [fx + 8, 32, 33], ({ limb }) => {
      limb([
        { x: fx, y: 29, z: 24, rxLat: 3.9, rxMed: 3.8, rFront: 4.1, rBack: 4.3 },
        { x: fx, y: 19, z: 24, rxLat: 3.7, rxMed: 3.7, rFront: 3.8, rBack: 4.0 },
        { x: fx, y: 10, z: 24.5, rxLat: 3.9, rxMed: 3.9, rFront: 4.0, rBack: 4.2 },
      ], () => ({ color: walnutDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 10, 24.5], [fx - 8, 0, 16], [fx + 8, 13, 34], ({ hoof }) => {
      hoof({
        cx: fx, cz: 24.5, fetlockY: 10, pasternR: 3.6, hoofRadiusX: 4.0, hoofLenBack: 4.0, hoofLenFront: 4.8,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: walnutDeep, coronet: 0x35251a, hoofRim: 0x2a231e, hoofMid: hoofDark, hoofDark: 0x131110, fetlockHair: walnutDeep },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 70, -25], [hx - 11, 26, -45], [hx + 11, 90, -12], ({ limb }) => {
      limb([
        { x: hx, y: 82, z: -24, rxLat: 6.4, rxMed: 6.6, rFront: 8.8, rBack: 8.4 },
        { x: hx, y: 64, z: -28, rxLat: 5.5, rxMed: 5.5, rFront: 7.2, rBack: 7.2 },
        { x: hx, y: 46, z: -34, rxLat: 4.6, rxMed: 4.4, rFront: 5.2, rBack: 5.8 },
        { x: hx, y: 29, z: -32, rxLat: 3.9, rxMed: 3.8, rFront: 4.2, rBack: 4.4 },
      ], (x, y, z, vNorm) => (y < 38 ? { color: walnutDeep, mat: 'fur' } : stagShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 29, -32], [hx - 8, 8, -40], [hx + 8, 33, -23], ({ limb }) => {
      limb([
        { x: hx, y: 30, z: -32, rxLat: 3.9, rxMed: 3.8, rFront: 4.1, rBack: 4.4 },
        { x: hx, y: 19, z: -30.5, rxLat: 3.7, rxMed: 3.7, rFront: 3.8, rBack: 4.0 },
        { x: hx, y: 10, z: -29.8, rxLat: 3.9, rxMed: 3.9, rFront: 4.0, rBack: 4.2 },
      ], () => ({ color: walnutDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 10, -29.8], [hx - 8, 0, -39], [hx + 8, 13, -21], ({ hoof }) => {
      hoof({
        cx: hx, cz: -29.8, fetlockY: 10, pasternR: 3.6, hoofRadiusX: 4.0, hoofLenBack: 4.0, hoofLenFront: 4.8,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: walnutDeep, coronet: 0x35251a, hoofRim: 0x2a231e, hoofMid: hoofDark, hoofDark: 0x131110, fetlockHair: walnutDeep },
      });
    });
  }

  const handle = model.complete();
  const saddleNode = handle.joints?.mount_saddle_attachment;
  if (saddleNode) {
    saddleNode.userData = { ...(saddleNode.userData ?? {}), isMountSaddle: true };
  }
  const sMid = stagProf(0);
  const rootObj = handle.object3D ?? handle.root;
  const mountSaddleSocket = Object.freeze({
    anchorLocal: Object.freeze([0, +((sMid.cy + sMid.ryTop) * vs).toFixed(4), +((rootObj?.position?.z ?? 0)).toFixed(4)]),
    backLengthM: +(22 * vs).toFixed(4),
    torsoWidthM: +(sMid.rx * 2 * vs).toFixed(4),
    girthHeightM: +((sMid.ryTop + sMid.ryBot) * vs).toFixed(4),
    mountClass: 'stag',
    humpType: 'none',
    bone: 'torso',
  });
  if (rootObj) {
    rootObj.userData = { ...(rootObj.userData ?? {}), mountSaddleSocket };
  }
  handle.mountSaddleSocket = mountSaddleSocket;
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.3315, y: 0, z: -0.7605 }),
  max: Object.freeze({ x: 0.3315, y: 2.067, z: 0.7605 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.42,
  height: 1.56,
  center: Object.freeze({ x: 0, y: 0.78, z: 0.12 }),
});

const MOUNT_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'saddle_rider_primary',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.30, z: 0.08 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'bridle.head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: -0.18, z: 0.36 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export function createArchetypeMeta() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '巨角牡鹿',
    nameEn: 'Great-Antlered Woodland Stag',
    lore: '林间驯养的宽角成年牡鹿，披挂青绿毛毡鞍垫与麻绳胸带，擅长跨越倒木溪涧，喜食嫩芽橡果与苔藓。',
    icon: `icon_${ASSET_ID}`,
    tags: ['pets', 'mount', 'fauna', 'woodland_stag', 'antlered', 'forest_travel', 'ungulate'],
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.20,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.pets.wow_mounts_caravans_companions.${ASSET_ID}.name`,
  i18nLoreKey: `pack.pets.wow_mounts_caravans_companions.${ASSET_ID}.lore`,
  name: '巨角牡鹿',
  nameEn: 'Great-Antlered Woodland Stag',
  lore: '林间驯养的宽角成年牡鹿，披挂青绿毛毡鞍垫与麻绳胸带，擅长跨越倒木溪涧，喜食嫩芽橡果与苔藓。',
  category: 'fauna',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  defaultPolityId: 'concord_emerald_bough',
  craftTier: MASTER,
  tags: Object.freeze([
    'pets',
    'mount',
    'fauna',
    'woodland_stag',
    'antlered',
    'forest_travel',
    'ungulate',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  availableActions,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.20,
    withersHeightM: 1.48,
    shoulderHeightM: 1.48,
    crownHeightM: 2.48,
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    sockets: MOUNT_SOCKETS,
    animateStates: availableActions,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  createInstance,
  createArchetypeMeta,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
