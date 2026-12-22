/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_ironhorn_battle_ram.js
 * Session 5 Phase 3 (Wave P3F02 / Seat neon04) standalone Creature V3.2 module:
 * `c6_mnt_ironhorn_battle_ram` (pack_c6_wow_mounts_caravans_companions).
 *
 * Iron-Horned Mountain Battle Ram mount:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` stout mountain ram
 *   anatomy (broad barrel-chested woolly torso, thick muscular two-stage neck
 *   with shaggy throat beard, broad horned cranium with articulated `oralSculpt`
 *   jaw, independent ears, and short woolly tail).
 * - Massive coiled ram horns sweeping up, back, down, and forward past the cheeks,
 *   banded with forged iron rings and bronze battering sheaths.
 * - Dwarven lamellar scale shoulder/chest barding with bronze rivets, cobalt-blue
 *   thick felt saddle blanket, studded high-cantle leather battle saddle, and
 *   bronze stirrups.
 * - Stout 3-segment ungulate legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) with broad cloven mountain hooves grounded flush at
 *   y = 0, `JointConstraints`, and `motionFit` (`preset: 'ungulate'`, `muzzle`
 *   and `seat` anchors) so `graze` brings the snout low toward ground.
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
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.04,
        0.12
      ],
      "max": [
        -0.08,
        0,
        0.18
      ]
    },
    "center": [
      -0.1,
      -0.02,
      0.15
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#ebb83c",
    "eyelidHex": "#5c524a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.1,
        -0.04,
        0.12
      ],
      "max": [
        0.14,
        0,
        0.18
      ]
    },
    "center": [
      0.12,
      -0.02,
      0.15
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#ebb83c",
    "eyelidHex": "#5c524a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


export const ASSET_ID = 'c6_mnt_ironhorn_battle_ram';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.02;

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.15,
  moodTint: Object.freeze([0.82, 0.62, 0.22]),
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
    irisHex: 0xd09e34,
    eyelidHex: 0x5c524a,
    nocturnal: false,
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
    irisHex: 0xd09e34,
    eyelidHex: 0x5c524a,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.62,
  breathHz: 0.38,
  breath: 0.007,
  sway: 0.056,
  counter: 0.074,
  curiosity: 0.12,
  tailLag: 0.40,
  crestLag: 0.22,
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  windup: 0.44,
  strike: 0.22,
  recovery: 0.5,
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

// Hoof pivot sits at y = 5 voxels (0.100m); broad cloven sole rests flush at global y = 0.
// Head pivot sits at [0, 60, 42]; muzzle tip sits at [0, 48, 66] -> local [0, -12, 24] vox.
// Torso pivot sits at [0, 43, -2]; studded battle saddle seat sits at [0, 57, 1] -> local [0, 14, 3] vox.

export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -12 * VOXEL_SIZE, 24 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'torso',
      at: Object.freeze([0, 14 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const RAM_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.20], ry: [-0.20, 0.20], rz: [-0.16, 0.16], bend: 0.24 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.30, 0.36], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.36 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.30, 0.36], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.35, 0.40], ry: [-0.40, 0.40], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.66], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.30, 0.34], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
});

const PALETTE = Object.freeze({
  woolMain: 0xd4d0ca,
  woolLight: 0xebe7e0,
  woolShade: 0xa69f96,
  woolDark: 0x625c56,
  hornBase: 0x6e665e,
  horn: 0x8a8075,
  hornRidge: 0xa3988b,
  hoof: 0x1e1b19,
  hoofRim: 0x3b3632,
  iron: 0x4c5562,
  ironBright: 0x737e8e,
  bronze: 0xd4962a,
  bronzeDark: 0x9b6b1c,
  blanket: 0x203e8a,
  blanketDark: 0x152b63,
  leather: 0x5c3920,
  leatherDark: 0x3c2313,
  leatherHighlight: 0x7c5030,
  muzzleDark: 0x3c3733,
  nostrilBlack: 0x191716,
  eye: 0x181614,
  eyeGold: 0xc99c38,
  earInner: 0xd1b3a7,
  gum: 0x2e2420,
  palate: 0x8c4b50,
  tongue: 0xc47076,
});

function woolHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Stout, barrel-chested mountain battle ram trunk with deep muscular shoulders.
const trunkProfile = axialProfile([
  [-29, 44.0, 3.6, 3.6],
  [-25, 45.6, 8.2, 8.0],
  [-19, 46.2, 11.8, 11.0],
  [-12, 45.6, 12.2, 11.2],
  [-5, 44.4, 11.6, 10.8],
  [3, 44.2, 12.2, 11.4],
  [11, 45.4, 13.4, 12.6],
  [18, 46.8, 13.4, 13.2],
  [23, 47.4, 11.4, 11.6],
  [27, 47.6, 8.2, 8.8],
  [30, 47.8, 4.8, 5.4],
]);

// Thick, bull-strong two-stage ram neck rising into a heavy battering poll.
const neckProfile = axialProfile([
  [14, 44.2, 8.6, 9.2],
  [21, 46.6, 8.2, 8.8],
  [27, 49.8, 7.6, 8.2],
  [33, 53.2, 7.0, 7.6],
  [38, 56.6, 6.6, 7.2],
  [43, 59.6, 6.6, 7.0],
]);

// Broad, Roman-nosed ram skull sloping from poll [0, 60, 42] to blunt muzzle [0, 48, 66].
const headProfile = axialProfile([
  [36, 60.2, 5.2, 5.4],
  [40, 60.6, 6.4, 6.6],
  [44, 59.8, 7.2, 7.4],
  [48, 58.0, 6.8, 7.0],
  [52, 56.0, 6.0, 6.4],
  [56, 53.8, 5.2, 5.6],
  [60, 51.6, 4.4, 4.8],
  [63, 50.0, 3.8, 4.0],
  [66, 48.6, 3.0, 3.2],
  [68, 47.8, 2.2, 2.2],
]);

// Short tufted woolly ram tail (-Z from croup).
const tailProfile = axialProfile([
  [-36, 42.2, 1.8, 2.0],
  [-33, 44.4, 2.6, 2.8],
  [-29, 46.0, 3.2, 3.2],
  [-25, 46.0, 3.2, 3.2],
]);

function shadeBody(x, y, z, v, u) {
  // Dwarven cobalt-blue felt saddle blanket with bronze trim and studded leather battle saddle
  if (z >= -9 && z <= 11 && v > 0.10) {
    if (z >= -7 && z <= 9 && v > 0.40 && Math.abs(u) < 0.74) {
      // Bronze studs along saddle border
      if ((z === -6 || z === 8) && Math.abs(x) % 3 === 1 && v > 0.55) return PALETTE.bronze;
      if (z <= -5 || z >= 7 || Math.abs(u) > 0.64) return PALETTE.leatherDark;
      return v > 0.80 ? PALETTE.leatherHighlight : PALETTE.leather;
    }
    if (z === -9 || z === 11 || (v > 0.10 && v < 0.20)) return PALETTE.bronze;
    return Math.abs(u) > 0.70 && v < 0.34 ? PALETTE.blanketDark : PALETTE.blanket;
  }
  // Leather girth cinch strap under barrel chest
  if (z >= 3 && z <= 6 && v <= 0.10 && Math.abs(u) < 0.94) {
    return z === 4 || z === 5 ? PALETTE.leatherDark : PALETTE.leather;
  }
  // Dwarven lamellar scale shoulder and breastplate barding (z >= 14)
  if (z >= 14 && z <= 27 && v > -0.35 && v < 0.72) {
    // Bronze border trim at rear and front edge of lamellar barding
    if (z === 14 || z === 27 || (v > -0.35 && v < -0.22)) return PALETTE.bronze;
    // Scale-lamellar staggered pattern
    const row = Math.floor((y + 100) / 2);
    const col = Math.floor((z + (row & 1)) / 2);
    if ((y & 1) === 0 && ((z + row) & 1) === 0) return PALETTE.ironBright;
    if ((col & 1) === 0 && v < 0.10 && Math.abs(u) < 0.22) return PALETTE.bronze;
    return PALETTE.iron;
  }
  // Shaggy mountain wool fleece shading
  if (v < -0.52) return PALETTE.woolShade;
  const n = woolHash(x + 7, y + 13, z + 17);
  if (v > 0.55 && n < 0.48) return PALETTE.woolLight;
  if (n > 0.74) return PALETTE.woolShade;
  if (n < 0.26) return PALETTE.woolLight;
  return PALETTE.woolMain;
}

function shadeNeck(x, y, z, v, u) {
  // Dwarven armored iron-and-bronze gorget collar at neck base
  if (z >= 18 && z <= 23 && v < 0.42) {
    if (z === 18 || z === 23) return PALETTE.bronze;
    if (Math.abs(u) < 0.18 && v < 0.0) return PALETTE.bronze;
    return ((x + y + z) & 1) === 0 ? PALETTE.ironBright : PALETTE.iron;
  }
  // Thick light-wool throat ruff and mane
  if (v < -0.32 && Math.abs(u) < 0.65) {
    const n = woolHash(x + 3, y + 5, z + 11);
    return n > 0.42 ? PALETTE.woolLight : PALETTE.woolMain;
  }
  const n = woolHash(x + 9, y + 13, z + 3);
  if (v > 0.50 && n < 0.45) return PALETTE.woolLight;
  return n > 0.72 ? PALETTE.woolShade : PALETTE.woolMain;
}

function shadeHead(_x, _y, z, v, u) {
  // Dark velvety ram nose and nostrils
  if (z >= 64 && v > -0.25) return Math.abs(u) > 0.34 && v > 0.02 ? PALETTE.nostrilBlack : PALETTE.muzzleDark;
  if (z >= 60 && v < 0.22) return PALETTE.muzzleDark;
  // Iron-and-bronze armored nasal chamfer plate on bridge of nose
  if (z >= 49 && z <= 61 && v > 0.56 && Math.abs(u) < 0.38) {
    if (z === 49 || z === 61 || Math.abs(u) > 0.28) return PALETTE.bronze;
    return (z & 1) === 0 ? PALETTE.ironBright : PALETTE.iron;
  }
  // Leather bridle straps
  if ((z === 57 || z === 58) && v > -0.55) return PALETTE.leatherDark;
  if ((z === 45 || z === 46) && v > 0.30) return PALETTE.leatherDark;
  // Charcoal-dark mountain ram face shading with wool crown
  if (z <= 45 && v > 0.45) return PALETTE.woolLight;
  if (v > 0.20) return PALETTE.woolDark;
  return PALETTE.woolShade;
}

function sculptRamHoof(draw, cx, cz) {
  // Sturdy ram pastern from fetlock pivot y = 5 down to coronet y = 2.5
  draw.rod(
    [
      [cx, 7.6, cz, 2.8],
      [cx, 5.2, cz + 0.3, 2.6],
      [cx, 3.2, cz + 0.9, 2.5],
      [cx, 2.0, cz + 1.2, 2.7],
    ],
    PALETTE.woolDark,
  );
  // Dewclaws behind fetlock
  draw.point(cx - 1, 4, cz - 2, PALETTE.hoof);
  draw.point(cx + 1, 4, cz - 2, PALETTE.hoof);

  // Broad, sure-footed cloven mountain ram hoof resting flush at y = 0
  for (let y = 0; y <= 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        if (Math.abs(dx) === 2 && (dz === -1 || dz === 3)) continue;
        if (dx === 0 && dz === 3 && y === 0) continue;
        const c = (dx === 0 && dz >= 2) ? PALETTE.hoofRim : PALETTE.hoof;
        draw.point(cx + dx, y, cz + dz, c);
      }
    }
  }
}

function sculptCoiledBattleHorns(draw) {
  for (const s of [-1, 1]) {
    // Broad horn boss emerging from heavy brow ridge
    draw.rod(
      [
        [s * 2.2, 64.0, 44.5, 3.2],
        [s * 5.2, 67.6, 42.5, 3.0],
        [s * 9.0, 70.2, 39.2, 2.8],
      ],
      PALETTE.hornBase,
    );

    // Upper-rear sweeping curl of coiled ram horn
    draw.rod(
      [
        [s * 9.0, 70.2, 39.2, 2.8],
        [s * 13.4, 69.2, 36.2, 2.6],
        [s * 16.4, 64.8, 35.6, 2.45],
        [s * 17.6, 59.0, 38.0, 2.3],
      ],
      PALETTE.horn,
    );

    // Lower-forward battering hook curling past cheek
    draw.rod(
      [
        [s * 17.6, 59.0, 38.0, 2.3],
        [s * 17.2, 53.8, 42.8, 2.1],
        [s * 17.8, 52.4, 48.2, 1.9],
        [s * 19.2, 54.4, 53.2, 1.6],
      ],
      PALETTE.hornRidge,
    );

    // Forged iron clamping bands around the horn coil
    draw.rod(
      [
        [s * 6.8, 69.0, 41.2, 3.15],
        [s * 8.2, 70.0, 40.0, 3.1],
      ],
      PALETTE.iron,
    );
    draw.rod(
      [
        [s * 15.6, 66.4, 35.6, 2.75],
        [s * 16.6, 64.2, 35.8, 2.7],
      ],
      PALETTE.iron,
    );

    // Bronze-plated dwarven battering sheath on horn crest and forward tip
    draw.rod(
      [
        [s * 11.4, 70.0, 37.6, 2.95],
        [s * 12.8, 69.5, 36.6, 2.9],
      ],
      PALETTE.bronze,
    );
    draw.rod(
      [
        [s * 18.2, 53.2, 50.4, 2.05],
        [s * 19.6, 55.2, 54.4, 1.8],
        [s * 20.6, 56.8, 56.6, 1.3],
      ],
      PALETTE.bronze,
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
  // 1. Clear outer eye recess so wool cheek/bridle never occludes cornea
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
        draw.clear(s * (ex + 1), ey + dy, ez + dz);
        draw.clear(s * (ex + 2), ey + dy, ez + dz);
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
  // 4. Sculpted brow rim + lower shutter rim (eyelid_skin ID 31)
  for (let dz = -1; dz <= 1; dz += 1) {
    draw.point(xOuter, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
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
    hinge: [0, 57, 46],
    lip: (z) => Math.round(56.4 - Math.max(0, z - 46) * 0.43),
    tip: 66,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: RAM_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  const part = sculptor(model);

  // 1. Pelvis / Stocky Hindquarters (main translating root child)
  part('pelvis', 'root', [0, 43, -15], [-16, 30, -32], [16, 60, 4], (draw) => {
    draw.loft(trunkProfile, -29, 2, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 6.8, 43.2, -18.0, 5.8],
          [s * 9.0, 41.2, -18.0, 4.8],
        ],
        PALETTE.woolMain,
      );
    }
  });

  // 2. Torso / Barrel Ribcage, Lamellar Armor, Cobalt Felt Blanket, Studded Battle Saddle
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 43, -2], [-16, 28, -13], [16, 64, 33], (draw) => {
    draw.loft(trunkProfile, -2, 30, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.woolShade);

    // Stout wool-covered withers hump
    draw.rod(
      [
        [0, 55.6, 12.0, 4.8],
        [0, 57.6, 17.5, 4.8],
        [0, 56.6, 22.0, 4.4],
      ],
      PALETTE.woolLight,
    );

    // High dwarven battle saddle cantle (rear) and pommel (front) with bronze cap studs
    draw.rod([[-6.4, 56.4, -6.4, 1.9], [0, 59.2, -7.2, 2.2], [6.4, 56.4, -6.4, 1.9]], PALETTE.leatherDark);
    draw.rod([[-5.8, 56.6, 8.8, 1.8], [0, 59.4, 9.6, 2.0], [5.8, 56.6, 8.8, 1.8]], PALETTE.leatherDark);
    draw.point(0, 61, 10, PALETTE.bronze);
    draw.point(-4, 59, -7, PALETTE.bronze);
    draw.point(4, 59, -7, PALETTE.bronze);

    // Saddle flaps, stirrup leathers, bronze stirrup irons, and muscular shoulders
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 12.4, 51.0, 2.0, 1.4],
          [s * 13.0, 44.0, 2.5, 1.3],
          [s * 12.6, 38.0, 3.0, 1.1],
        ],
        PALETTE.leatherDark,
      );
      draw.rod(
        [
          [s * 12.6, 36.8, 1.6, 0.9],
          [s * 12.6, 34.0, 1.8, 0.9],
          [s * 12.6, 34.0, 4.2, 0.9],
          [s * 12.6, 36.8, 4.0, 0.9],
        ],
        PALETTE.bronze,
      );
      // Heavy iron shoulder pauldron boss
      draw.rod(
        [
          [s * 7.2, 44.5, 18.0, 5.6],
          [s * 9.4, 42.5, 18.0, 4.6],
        ],
        PALETTE.iron,
      );
      draw.point(s * 13, 44, 18, PALETTE.bronze);
    }
  });

  // 3. Short Tufted Woolly Ram Tail (`tail_0`)
  const tailPlug = loftSocketPlug(tailProfile, -29, 1, 0.40, 2);
  part('tail_0', 'pelvis', [0, 46, -29], [-5, 39, -38], [5, 51, -24], (draw) => {
    draw.loft(tailProfile, -36, -28, (_x, _y, _z, v) => {
      if (v > 0.40) return PALETTE.woolLight;
      return v < -0.20 ? PALETTE.woolShade : PALETTE.woolMain;
    });
    tailPlug.draw(draw.loft, PALETTE.woolMain);
  });

  // 4. Lower Neck (`neck_0`, thick bull-ram neck with lamellar gorget and shaggy wool beard)
  const neck0Plug = loftSocketPlug(neckProfile, 21, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 44, 21], [-11, 35, 13], [11, 61, 36], (draw) => {
    draw.loft(neckProfile, 20, 33, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.woolMain);
    // Shaggy mountain ram chest/throat wool beard
    draw.rod(
      [
        [0, 39.5, 22.5, 4.4],
        [0, 42.2, 28.0, 4.0],
        [0, 46.2, 32.5, 3.4],
      ],
      PALETTE.woolLight,
    );
  });

  // 5. Upper Neck (`neck_1`, muscular sweep to heavy horned poll)
  const neck1Plug = loftSocketPlug(neckProfile, 32, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 53, 32], [-10, 43, 25], [10, 68, 45], (draw) => {
    draw.loft(neckProfile, 31, 43, shadeNeck);
    neck1Plug.draw(draw.loft, PALETTE.woolMain);
    draw.rod(
      [
        [0, 59.5, 33.0, 2.6],
        [0, 62.6, 38.0, 2.5],
        [0, 65.2, 42.2, 2.3],
      ],
      PALETTE.woolLight,
    );
  });

  // 6. Head (broad ram cranium, armored nasal plate, amber eyes, massive coiled iron-banded horns, upper oral cavity)
  const headPlug = loftSocketPlug(headProfile, 42, -1, 0.44, 2);
  sculptBoneWithMat(model, 'head', 'neck_1', [0, 60, 42], [-24, 44, 32], [24, 76, 70], (draw) => {
    // Full ram cheek and jowl housing enclosing jaw condyle behind hinge (drawn BEFORE oralSculpt)
    draw.rod([[-6.0, 56.2, 43.8, 4.4], [6.0, 56.2, 43.8, 4.4]], PALETTE.woolDark);
    headPlug.draw(draw.loft, PALETTE.woolDark);
    draw.loft(headProfile, 38, 68, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PALETTE.palate || col === PALETTE.gum) {
        return shadeHead(x, y, z, v, u, depth);
      }
      return col;
    });
    // Interior-only sealed throat bulkhead (z = 46..48) and deep midline palate (z = 54..56)
    for (let z = 46; z <= 48; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 55; y <= 59; y += 1) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 54; z <= 56; z += 1) {
      const roofY = Math.round(56.4 - Math.max(0, z - 46) * 0.43) + 2;
      for (let y = 44; y < roofY; y += 1) draw.clear(0, y, z);
      draw.point(0, roofY, z, PALETTE.palate);
      draw.point(0, roofY + 1, z, PALETTE.woolDark);
    }

    // Massive coiled iron-banded & bronze-sheathed battle ram horns
    sculptCoiledBattleHorns(draw);

    for (const s of [-1, 1]) {
      // Leather battle bridle cheek strap and bronze bit ring
      draw.rod(
        [
          [s * 6.4, 57.6, 46.5, 0.9],
          [s * 5.4, 54.0, 53.0, 0.9],
          [s * 4.6, 51.0, 59.0, 0.9],
        ],
        PALETTE.leatherDark,
      );
      draw.point(s * 5, 50, 60, PALETTE.bronze);
      draw.point(s * 5, 51, 60, PALETTE.bronze);
    }

    for (const s of [-1, 1]) {
      carveOptionBEyeSocket(draw, {
        s, ex: 6, ey: 58, ez: 49,
        irisHex: 0xebb83c, pupilHex: 0x161214,
        glintHex: 0xf8fbff, eyelidHex: 0x5c524a,
      });
    }
  });

  // 7. Articulated Lower Jaw with oral cavity, gums, tongue, and condyle plug
  part('jaw', 'head', [0, 57, 46], [-9, 44, 41], [9, 61, 67], (draw) => {
    draw.loft(headProfile, 45, 67, (x, y, z, v, u, depth) => {
      if (z >= 54 && z <= 56 && x === 0 && y > 50) return null;
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PALETTE.tongue || col === PALETTE.gum) {
        return shadeHead(x, y, z, v, u, depth);
      }
      return col;
    });
    for (let z = 54; z <= 56; z += 1) {
      draw.point(0, 48, z, PALETTE.woolDark);
      draw.point(0, 49, z, PALETTE.woolDark);
      draw.point(0, 50, z, PALETTE.tongue);
    }
    draw.rod([[-3.2, 57, 46, 2.8], [3.2, 57, 46, 2.8]], PALETTE.woolDark);
  });

  // 8 & 9. Independent Ram Ears (`ear_L`, `ear_R`) tucked cleanly inside the horn curl
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -13 : 2;
    const xHi = s < 0 ? -2 : 13;
    part(name, 'head', [s * 5, 61, 42], [xLo, 57, 38], [xHi, 66, 46], (draw) => {
      draw.rod(
        [
          [s * 4.4, 60.8, 42.0, 1.8],
          [s * 7.4, 61.6, 41.6, 1.6],
          [s * 10.6, 61.2, 42.2, 1.1],
        ],
        PALETTE.woolDark,
      );
      draw.rod(
        [
          [s * 6.8, 61.2, 42.6, 0.9],
          [s * 9.2, 61.0, 42.8, 0.8],
        ],
        PALETTE.earInner,
      );
    });
  }

  // 10-15. Forelegs: Muscular Woolly Upper Arm -> Sturdy Dark Cannon (y >= 5) -> Broad Cloven Hoof (y = 0..8)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 9.0;
    const cz = 18.0;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 38, cz], [cx - 6, 18, cz - 6], [cx + 6, 46, cz + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 42.0, cz, 4.8],
          [cx, 36.0, cz + 0.4, 4.2],
          [cx, 28.0, cz - 0.3, 3.4],
          [cx, 20.6, cz, 3.0],
        ],
        PALETTE.woolMain,
      );
    });

    // Cannon ends cleanly at fetlock y >= 5 so distal lower leg never penetrates ground
    part(lowerName, upperName, [cx, 20, cz], [cx - 4, 5, cz - 4], [cx + 4, 24, cz + 4], (draw) => {
      draw.rod(
        [
          [cx, 22.4, cz, 3.1],
          [cx, 16.8, cz, 2.6],
          [cx, 11.0, cz - 0.2, 2.4],
          [cx, 6.6, cz, 2.5],
        ],
        PALETTE.woolDark,
      );
    });

    part(hoofName, lowerName, [cx, 5, cz], [cx - 4, 0, cz - 4], [cx + 4, 10, cz + 6], (draw) => {
      sculptRamHoof(draw, cx, cz);
    });
  }

  // 16-21. Hindlegs: Powerful Haunch -> Angled Hock and Cannon (y >= 5) -> Broad Cloven Hoof (y = 0..8)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 9.0;
    const hipZ = -18.0;
    const hockZ = -23.0;
    const hoofZ = -19.0;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 38, hipZ], [cx - 6, 20, hockZ - 5], [cx + 6, 46, hipZ + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.6, 42.5, hipZ, 5.4],
          [cx, 36.5, hipZ + 0.8, 4.7],
          [cx, 29.0, hipZ - 1.8, 3.8],
          [cx, 22.4, hockZ, 3.2],
        ],
        PALETTE.woolMain,
      );
    });

    // Cannon ends cleanly at fetlock y >= 5 so distal lower leg never penetrates ground
    part(lowerName, upperName, [cx, 22, hockZ], [cx - 4, 5, hockZ - 4], [cx + 4, 26, hoofZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 24.4, hockZ + 0.6, 3.2],
          [cx, 19.2, hockZ - 0.4, 2.7],
          [cx, 12.2, hoofZ - 0.8, 2.45],
          [cx, 6.6, hoofZ, 2.5],
        ],
        PALETTE.woolDark,
      );
    });

    part(hoofName, lowerName, [cx, 5, hoofZ], [cx - 4, 0, hoofZ - 4], [cx + 4, 10, hoofZ + 6], (draw) => {
      sculptRamHoof(draw, cx, hoofZ);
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
  min: Object.freeze({ x: -0.46, y: 0, z: -0.78 }),
  max: Object.freeze({ x: 0.46, y: 1.50, z: 1.38 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.44,
  height: 1.30,
  center: Object.freeze({ x: 0, y: 0.65, z: 0.08 }),
});

const MOUNT_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'saddle_rider_primary',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.28, z: 0.06 }),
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
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '铁角战羊',
    nameEn: 'Iron-Horned Mountain Battle Ram',
    lore: '盘曲粗角包覆黄铜护套的矮人山地战羊，肩披锁子鳞纹护甲与厚毡骑鞍，蹄力惊人擅长在窄脊岩道奔跃。',
    icon: `icon_${ASSET_ID}`,
    tags: ['pets', 'mount', 'creature', 'battle_ram', 'dwarven_mount', 'mountain_charger', 'ungulate'],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    combatStats: { level: 5, maxHp: 64, ac: 16, speed: 9.2 },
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
  name: '铁角战羊',
  nameEn: 'Iron-Horned Mountain Battle Ram',
  lore: '盘曲粗角包覆黄铜护套的矮人山地战羊，肩披锁子鳞纹护甲与厚毡骑鞍，蹄力惊人擅长在窄脊岩道奔跃。',
  category: 'creature',
  domain: 'pets',
  baseClass: 'ArticulatedCreatureSculptBase',
  defaultPolityId: 'commonwealth_copperanvil',
  craftTier: MASTER,
  tags: Object.freeze([
    'pets',
    'mount',
    'creature',
    'battle_ram',
    'dwarven_mount',
    'mountain_charger',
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
    bodySizeM: 2.10,
    withersHeightM: 1.16,
    shoulderHeightM: 1.16,
    crownHeightM: 1.48,
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    combatStats: Object.freeze({ level: 5, maxHp: 64, ac: 16, speed: 9.2 }),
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
