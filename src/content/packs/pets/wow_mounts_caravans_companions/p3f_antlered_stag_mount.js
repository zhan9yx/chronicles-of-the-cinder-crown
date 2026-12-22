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
  voxelSizeMeters: 0.012,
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
        -0.12,
        -0.02,
        0.1
      ],
      "max": [
        -0.08,
        0.02,
        0.16
      ]
    },
    "center": [
      -0.1,
      0,
      0.13
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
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
        0.1,
        -0.02,
        0.1
      ],
      "max": [
        0.14,
        0.02,
        0.16
      ]
    },
    "center": [
      0.12,
      0,
      0.13
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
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
export const VOXEL_SIZE = 0.02;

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
  bendSign: -1,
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
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -13 * VOXEL_SIZE, 24 * VOXEL_SIZE]),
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
  torso: jointLimits('torso', false, { rx: [-0.22, 0.20], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 0.24 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.36], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.32, 0.36], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.35, 0.40], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.30, 0.34], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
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
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 75, 57],
    lip: (z) => Math.round(75.0 - Math.max(0, z - 57) * 0.42),
    tip: 77,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: STAG_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  const part = sculptor(model);

  // 1. Pelvis / Hindquarters (main translating root child)
  part('pelvis', 'root', [0, 56, -16], [-14, 44, -34], [14, 73, 4], (draw) => {
    draw.loft(trunkProfile, -32, 2, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 6.0, 56.5, -19.5, 5.0],
          [s * 8.2, 54.5, -19.5, 4.1],
        ],
        PALETTE.coatMain,
      );
    }
  });

  // 2. Torso / Ribcage, Withers, Emerald Felt Blanket, Expedition Saddle and Brass Stirrups
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 56, -2], [-14, 40, -13], [14, 77, 35], (draw) => {
    draw.loft(trunkProfile, -2, 33, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.coatDark);

    // Muscular woodland stag withers ridge (y = 74 -> 1.48m)
    draw.rod(
      [
        [0, 69.2, 13.5, 4.0],
        [0, 71.4, 19.5, 4.2],
        [0, 70.2, 24.5, 3.8],
      ],
      PALETTE.coatDark,
    );

    // Saddle cantle (rear raised lip) and pommel (front horn arch) with brass studs
    draw.rod([[-5.6, 70.2, -6.4, 1.7], [0, 72.8, -7.0, 1.9], [5.6, 70.2, -6.4, 1.7]], PALETTE.leatherDark);
    draw.rod([[-5.2, 70.5, 9.8, 1.6], [0, 73.2, 10.6, 1.8], [5.2, 70.5, 9.8, 1.6]], PALETTE.leatherDark);
    draw.point(0, 74, 11, PALETTE.metal);

    // Saddle flaps, leather stirrup straps, brass stirrup irons, and shoulder muscles
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 10.6, 65.0, 2.5, 1.3],
          [s * 11.4, 57.5, 3.0, 1.2],
          [s * 11.2, 51.0, 3.5, 1.0],
        ],
        PALETTE.leatherDark,
      );
      // Brass stirrup iron loop
      draw.rod(
        [
          [s * 11.2, 49.5, 2.2, 0.85],
          [s * 11.2, 46.8, 2.4, 0.85],
          [s * 11.2, 46.8, 4.6, 0.85],
          [s * 11.2, 49.5, 4.4, 0.85],
        ],
        PALETTE.metal,
      );
      // Hemp rope chest harness buckle on shoulder flank
      draw.point(s * 10, 62, 24, PALETTE.metal);
      // Muscular shoulder blend
      draw.rod(
        [
          [s * 6.0, 56.5, 19.5, 5.0],
          [s * 8.0, 54.5, 19.5, 4.0],
        ],
        PALETTE.coatMain,
      );
    }
  });

  // 3. Short Alert Cervid Scut Tail (`tail_0`)
  const tailPlug = loftSocketPlug(tailProfile, -30, 1, 0.40, 2);
  part('tail_0', 'pelvis', [0, 61, -30], [-5, 53, -42], [5, 65, -24], (draw) => {
    draw.loft(tailProfile, -40, -29, (_x, _y, _z, v) => {
      if (v < 0.05) return PALETTE.ruff;
      return v > 0.50 ? PALETTE.coatDark : PALETTE.coatMain;
    });
    tailPlug.draw(draw.loft, PALETTE.coatMain);
  });

  // 4. Lower Neck (`neck_0`, proud arched cervid neck with thick creamy ruff)
  const neck0Plug = loftSocketPlug(neckProfile, 23, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 56, 23], [-9, 48, 15], [9, 78, 42], (draw) => {
    draw.loft(neckProfile, 22, 40, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.coatMain);
    // Thick woodland stag throat ruff plume along underside of lower neck
    draw.rod(
      [
        [0, 53.5, 25.0, 4.0],
        [0, 56.8, 31.5, 3.6],
        [0, 61.5, 37.5, 3.0],
      ],
      PALETTE.ruff,
    );
  });

  // 5. Upper Neck (`neck_1`, slender sweep up to poll)
  const neck1Plug = loftSocketPlug(neckProfile, 39, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 69, 39], [-8, 59, 30], [8, 87, 56], (draw) => {
    draw.loft(neckProfile, 38, 54, shadeNeck);
    neck1Plug.draw(draw.loft, PALETTE.coatMain);
    // Subtle dark crest ridge along upper nape
    draw.rod(
      [
        [0, 74.2, 40.0, 1.8],
        [0, 78.4, 46.5, 1.7],
        [0, 82.0, 52.5, 1.6],
      ],
      PALETTE.coatDark,
    );
  });

  // 6. Head (refined cervid cranium, dark velvet muzzle, bridle, eyes, branching antlers, upper oral cavity)
  const headPlug = loftSocketPlug(headProfile, 53, -1, 0.44, 2);
  sculptBoneWithMat(model, 'head', 'neck_1', [0, 79, 53], [-26, 62, 44], [26, 124, 80], (draw) => {
    // Full cervid cheek and jowl housing enclosing the jaw condyle behind the hinge
    draw.rod([[-5.6, 75.5, 54.8, 4.2], [5.6, 75.5, 54.8, 4.2]], PALETTE.coatMain);
    headPlug.draw(draw.loft, PALETTE.coatMain);
    draw.loft(headProfile, 49, 79, mouth.upper);

    // Grand branching woodland stag antlers
    sculptAntlerRack(draw);

    for (const s of [-1, 1]) {
      // Leather bridle cheek strap and brass bit ring
      draw.rod(
        [
          [s * 5.8, 77.0, 57.5, 0.85],
          [s * 4.9, 73.0, 64.0, 0.85],
          [s * 4.2, 69.8, 70.0, 0.85],
        ],
        PALETTE.leatherDark,
      );
      draw.point(s * 5, 69, 71, PALETTE.metal);
      draw.point(s * 5, 70, 71, PALETTE.metal);
    }

    for (const s of [-1, 1]) {
      carveOptionBEyeSocket(draw, {
        s, ex: 6, ey: 78, ez: 59,
        irisHex: 0xd9a452, pupilHex: 0x141010,
        glintHex: 0xf8fbff, eyelidHex: 0x62462e,
      });
    }
  });

  // 7. Articulated Lower Jaw with oral cavity, gums, tongue, and condyle plug
  part('jaw', 'head', [0, 75, 57], [-8, 62, 52], [8, 80, 78], (draw) => {
    draw.loft(headProfile, 56, 78, mouth.lower);
  });

  // 8 & 9. Independent Alert Cervid Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -12 : 1;
    const xHi = s < 0 ? -1 : 12;
    part(name, 'head', [s * 4, 82, 52], [xLo, 78, 48], [xHi, 92, 57], (draw) => {
      draw.rod(
        [
          [s * 3.0, 81.2, 52.0, 2.0],
          [s * 5.2, 83.4, 51.6, 2.0],
          [s * 7.8, 86.2, 51.8, 1.8],
          [s * 10.0, 88.8, 52.2, 1.0],
        ],
        PALETTE.coatMain,
      );
      draw.rod(
        [
          [s * 5.4, 83.6, 52.8, 1.1],
          [s * 7.8, 86.2, 52.8, 1.0],
        ],
        PALETTE.earInner,
      );
      draw.point(s * 10, 89, 52, PALETTE.coatDark);
    });
  }

  // 10-15. Forelegs: Lithe Cervid Upper Arm -> Slender Cannon (y >= 6) -> Cloven Hoof (y = 0..9)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 7.5;
    const cz = 19.5;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 52, cz], [cx - 5, 25, cz - 6], [cx + 5, 58, cz + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.3, 55.0, cz, 4.1],
          [cx, 49.0, cz + 0.4, 3.6],
          [cx, 38.0, cz - 0.3, 2.7],
          [cx, 28.4, cz, 2.4],
        ],
        PALETTE.coatMain,
      );
    });

    // Cannon ends cleanly at fetlock y >= 6 so distal lower leg never penetrates ground
    part(lowerName, upperName, [cx, 28, cz], [cx - 4, 6, cz - 4], [cx + 4, 32, cz + 4], (draw) => {
      draw.rod(
        [
          [cx, 30.2, cz, 2.5],
          [cx, 24.0, cz, 2.1],
          [cx, 15.0, cz - 0.2, 1.9],
          [cx, 7.6, cz, 2.1],
        ],
        PALETTE.coatDark,
      );
    });

    part(hoofName, lowerName, [cx, 6, cz], [cx - 4, 0, cz - 4], [cx + 4, 11, cz + 6], (draw) => {
      sculptCervidHoof(draw, cx, cz);
    });
  }

  // 16-21. Hindlegs: Muscular Haunch/Gaskin -> Angled Hock and Cannon (y >= 6) -> Cloven Hoof (y = 0..9)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 7.5;
    const hipZ = -19.5;
    const hockZ = -24.5;
    const hoofZ = -20.5;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 52, hipZ], [cx - 6, 27, hockZ - 5], [cx + 6, 59, hipZ + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.5, 55.5, hipZ, 4.7],
          [cx, 49.0, hipZ + 0.8, 4.1],
          [cx, 39.5, hipZ - 1.8, 3.2],
          [cx, 30.2, hockZ, 2.6],
        ],
        PALETTE.coatMain,
      );
    });

    // Cannon ends cleanly at fetlock y >= 6 so distal lower leg never penetrates ground
    part(lowerName, upperName, [cx, 30, hockZ], [cx - 4, 6, hockZ - 4], [cx + 4, 34, hoofZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 32.2, hockZ + 0.6, 2.6],
          [cx, 26.8, hockZ - 0.4, 2.25],
          [cx, 16.5, hoofZ - 0.8, 1.95],
          [cx, 7.6, hoofZ, 2.1],
        ],
        PALETTE.coatDark,
      );
    });

    part(hoofName, lowerName, [cx, 6, hoofZ], [cx - 4, 0, hoofZ - 4], [cx + 4, 11, hoofZ + 6], (draw) => {
      sculptCervidHoof(draw, cx, hoofZ);
    });
  }

  const handle = model.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.52, y: 0, z: -0.84 }),
  max: Object.freeze({ x: 0.52, y: 2.48, z: 1.60 }),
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
