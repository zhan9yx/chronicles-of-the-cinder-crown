/**
 * @file src/content/packs/fauna/b6_p2_forest_spotted_deer.js
 * S5 Phase 2 (Wave P2F01 / Seat neon02) standalone V3.2 fauna module:
 * `c5_fau_forest_spotted_deer` (pack_c2_fauna_natural_wildlife).
 *
 * Batch 3 P1 remediation:
 * - Independent `ear_L`, `ear_R`, `neck_0`, `neck_1`, `head` joints with
 *   `motionProfile: { hearing: 'deer', idle: 'graze' }` so `alert` twitches
 *   the near ear first, then turns and raises the neck/head before relaxing.
 * - Full action repertoire including `alert`, `graze`, `rest`, `sleep`,
 *   `prowl`, `backstep`, `hit_flinch`, `death` with `rest` cleanly distinct
 *   from `idle`.
 * - Full 3-segment ungulate legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) with calibrated `motionFit` (`preset: 'ungulate'`,
 *   four hoof sole contacts, and `muzzle` anchor at the lower lip for grazing)
 *   and zero distal lower-leg ground penetration at LOD0 and LOD1.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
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
} from '../../../core/creature_motion/AnatomyLoft.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { commitJoint } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ITEM_ID = 'c5_fau_forest_spotted_deer';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE_M = 0.011;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'deer_cervid',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.015,
  speciesRigTarget: 'cervid_ungulate',
  speciesClade: 'deer_cervid',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#8e6844',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#8e6844' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#8e6844' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.12,
      eyeGlowHex: '#382414',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  hearing: 'deer',
  idle: 'graze',
  strideHz: 1.54,
  breathHz: 0.36,
  breath: 0.0055,
  sway: 0.055,
  counter: 0.078,
  curiosity: 0.16,
  tailLag: 0.52,
  crestLag: 0.24,
  intelligenceTier: 'Low',
  speciesTaxonomy: SPECIES_TAXONOMY,
  attackStyle: 'antler_gore',
  emergentActions: Object.freeze(['antler_display', 'ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  expressionSpec: EXPRESSION_SPEC,
});

// Core actions validated by CreatureActions.actionNames; `alert` is appended
// automatically via `hearing: 'deer'`, and `rest` aliases to `sleep` in runtime wrapper.
const RIG_DECLARED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'graze',
  'sleep',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'death',
]);

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'graze',
  'sleep',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Hoof pivot sits at y = 7 voxels (0.105m); sole sits at global y = 0.
// Head pivot sits at [0, 77, 36]; muzzle lower-lip contact sits at [0, 70.5, 59.5].
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -6.5 * VOXEL_SIZE_M, 18.0 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const JOINT_LIMITS = Object.freeze({
  torso: Object.freeze({ rx: Object.freeze([-0.08, 0.04]), ry: Object.freeze([-0.25, 0.25]), rz: Object.freeze([-1.58, 1.58]) }),
  leg_FL_lower: Object.freeze({ rx: Object.freeze([0, 1.05]), ry: Object.freeze([-0.08, 0.08]), rz: Object.freeze([-0.08, 0.08]) }),
  leg_FR_lower: Object.freeze({ rx: Object.freeze([0, 1.05]), ry: Object.freeze([-0.08, 0.08]), rz: Object.freeze([-0.08, 0.08]) }),
  leg_BL_lower: Object.freeze({ rx: Object.freeze([-1.05, 0]), ry: Object.freeze([-0.08, 0.08]), rz: Object.freeze([-0.08, 0.08]) }),
  leg_BR_lower: Object.freeze({ rx: Object.freeze([-1.05, 0]), ry: Object.freeze([-0.08, 0.08]), rz: Object.freeze([-0.08, 0.08]) }),
  hoof_FL: Object.freeze({ rx: Object.freeze([-0.45, 0.45]), ry: Object.freeze([-0.12, 0.12]), rz: Object.freeze([-0.12, 0.12]) }),
  hoof_FR: Object.freeze({ rx: Object.freeze([-0.45, 0.45]), ry: Object.freeze([-0.12, 0.12]), rz: Object.freeze([-0.12, 0.12]) }),
  hoof_BL: Object.freeze({ rx: Object.freeze([-0.45, 0.45]), ry: Object.freeze([-0.12, 0.12]), rz: Object.freeze([-0.12, 0.12]) }),
  hoof_BR: Object.freeze({ rx: Object.freeze([-0.45, 0.45]), ry: Object.freeze([-0.12, 0.12]), rz: Object.freeze([-0.12, 0.12]) }),
});

const PALETTE = Object.freeze({
  coatBase: 0xb6743d,
  coatWarm: 0xcb874c,
  coatRich: 0x9b5d2f,
  coatDark: 0x734321,
  dorsalStripe: 0x4d2a14,
  bellyCream: 0xf1e3c9,
  throatWhite: 0xf6eedf,
  sikaSpot: 0xf9f2e3,
  sikaSpotSoft: 0xeedfc4,
  rumpPatch: 0xf7f2e8,
  rumpBorder: 0x3b2416,
  neckShade: 0x875029,
  muzzleDark: 0x36251d,
  chinWhite: 0xefe3ce,
  noseBlack: 0x1a1514,
  eyeDark: 0x120f0e,
  eyeHighlight: 0x483830,
  eyeRim: 0x5c3a26,
  earInner: 0xe6bfa8,
  earEdge: 0x4b2c18,
  legLower: 0xa46636,
  fetlockDark: 0x5d3920,
  hoofDark: 0x221d1a,
  hoofCrown: 0x3a322c,
  antlerBurr: 0x5e4630,
  antlerBase: 0x7c6146,
  antlerMid: 0xb39776,
  antlerTip: 0xe8ddc6,
  gum: 0x7d4c4e,
  palate: 0x6b3d41,
  tongue: 0x99585e,
});

function spotHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous trunk loft: rounded croup, tucked flank waist, deep ribcage, crisp withers (~0.93m).
const trunkProfile = axialProfile([
  [-28, 46.2, 2.6, 2.4],
  [-24, 47.6, 6.2, 6.0],
  [-19, 48.2, 8.8, 8.0],
  [-13, 47.6, 9.2, 8.2],
  [-6, 46.6, 8.2, 7.5],
  [2, 46.8, 8.6, 8.2],
  [10, 48.2, 9.6, 9.6],
  [17, 49.8, 9.8, 10.4],
  [22, 51.2, 8.6, 9.4],
  [26, 52.8, 6.2, 7.0],
  [29, 54.4, 3.8, 4.4],
]);

// Graceful two-segment neck loft rising smoothly from withers to occiput.
const neckProfile = axialProfile([
  [12, 48.8, 6.8, 7.4],
  [18, 51.8, 6.4, 7.0],
  [22, 56.4, 5.6, 6.2],
  [26, 62.0, 5.0, 5.6],
  [30, 68.0, 4.6, 5.1],
  [34, 73.8, 4.4, 4.8],
  [37, 77.6, 4.8, 5.0],
]);

// Cranium and tapered muzzle loft (+Z toward nose tip) sized for oralSculpt cavity.
const headProfile = axialProfile([
  [28, 74.2, 4.4, 4.6],
  [32, 77.0, 5.4, 5.6],
  [36, 77.2, 6.8, 7.0],
  [40, 76.6, 7.0, 7.2],
  [44, 75.6, 6.4, 6.8],
  [48, 74.6, 5.6, 6.2],
  [52, 73.6, 4.8, 5.4],
  [56, 72.8, 4.0, 4.4],
  [59, 72.4, 3.0, 3.2],
  [61, 72.2, 2.2, 2.2],
]);

// Short expressive sika deer tail with white underside and dark dorsal tip.
const tailProfile = axialProfile([
  [-36, 44.6, 1.5, 1.5],
  [-33, 46.0, 2.5, 2.6],
  [-29, 47.4, 3.2, 3.4],
  [-24, 48.2, 3.5, 3.7],
  [-18, 48.2, 3.5, 3.7],
]);

function isSikaSpot(x, y, z) {
  if (Math.abs(x) < 3 || y < 44 || z < -22 || z > 18) return false;
  const spacingZ = 4.6;
  const spacingY = 4.2;
  const cellZ = Math.round(z / spacingZ);
  const cellY = Math.round(y / spacingY);
  const jz = cellZ * spacingZ + ((cellY & 1) ? 2.1 : 0);
  const jy = cellY * spacingY;
  const dz = z - jz;
  const dy = y - jy;
  const r2 = dz * dz + dy * dy;
  if (r2 > 2.25) return false;
  const h = spotHash(x >= 0 ? 1 : 0, cellY + 23, cellZ + 41);
  if (h < 0.34) return false;
  return r2 <= 1.35 ? 2 : 1;
}

function shadeBody(x, y, z, v, u) {
  if (z <= -21 && v < 0.42 && Math.abs(u) < 0.80) {
    if (Math.abs(u) > 0.64 || v > 0.28) return PALETTE.rumpBorder;
    return PALETTE.rumpPatch;
  }
  if (v < -0.50) return PALETTE.bellyCream;
  if (v < -0.32 && Math.abs(u) < 0.68) return PALETTE.coatWarm;
  if (v > 0.76 && Math.abs(u) < 0.26) return PALETTE.dorsalStripe;
  if (Math.abs(u) > 0.54 && v > -0.14 && v < 0.74) {
    const spot = isSikaSpot(x, y, z);
    if (spot === 2) return PALETTE.sikaSpot;
    if (spot === 1) return PALETTE.sikaSpotSoft;
  }
  const n = spotHash(x + 7, y + 13, z + 29);
  if (v > 0.36 && n > 0.64) return PALETTE.coatRich;
  if (n < 0.34) return PALETTE.coatWarm;
  return PALETTE.coatBase;
}

function shadeNeck(x, y, z, v, u) {
  if (v < -0.46 && Math.abs(u) < 0.54) {
    return z >= 26 ? PALETTE.throatWhite : PALETTE.bellyCream;
  }
  if (v > 0.74 && Math.abs(u) < 0.30) return PALETTE.dorsalStripe;
  const n = spotHash(x + 11, y + 5, z + 17);
  if (z < 24 && v < 0.20 && n > 0.55) return PALETTE.neckShade;
  return n < 0.34 ? PALETTE.coatWarm : n > 0.76 ? PALETTE.coatRich : PALETTE.coatBase;
}

function shadeHead(_x, _y, z, v, u) {
  if (z >= 59 && v > -0.18) return PALETTE.noseBlack;
  if (z >= 54 && v < 0.24) return v < -0.38 ? PALETTE.chinWhite : PALETTE.muzzleDark;
  if (z >= 36 && z <= 47 && v < -0.26 && Math.abs(u) > 0.55) return PALETTE.bellyCream;
  if (v > 0.74 && Math.abs(u) < 0.34 && z <= 48) return PALETTE.dorsalStripe;
  return v > 0.26 ? PALETTE.coatBase : PALETTE.coatWarm;
}

function sculptBranchedAntlers(draw, side) {
  const s = side;
  // Coronet burr at frontal pedicle
  draw.rod(
    [
      [s * 2.6, 82.8, 37.5, 1.55],
      [s * 3.1, 84.4, 37.3, 1.35],
    ],
    PALETTE.antlerBurr,
  );
  // Sweeping main beam curving outward, backward, then upward-forward
  draw.rod(
    [
      [s * 3.1, 84.4, 37.3, 1.25],
      [s * 4.8, 88.6, 36.2, 1.12],
      [s * 7.2, 93.8, 34.4, 1.00],
      [s * 9.4, 99.6, 33.4, 0.88],
      [s * 10.2, 105.6, 35.0, 0.74],
    ],
    PALETTE.antlerBase,
  );
  draw.rod(
    [
      [s * 7.2, 93.8, 34.4, 0.96],
      [s * 9.4, 99.6, 33.4, 0.84],
      [s * 10.2, 105.6, 35.0, 0.70],
      [s * 9.8, 110.4, 36.8, 0.56],
    ],
    PALETTE.antlerMid,
  );
  // Royal tip
  draw.rod(
    [
      [s * 10.0, 107.6, 35.8, 0.64],
      [s * 9.6, 111.8, 37.6, 0.50],
    ],
    PALETTE.antlerTip,
  );
  // Forward brow tine
  draw.rod(
    [
      [s * 5.2, 89.6, 35.8, 0.88],
      [s * 6.0, 92.2, 39.4, 0.72],
      [s * 5.6, 95.0, 42.4, 0.56],
    ],
    PALETTE.antlerMid,
  );
  draw.rod(
    [
      [s * 5.8, 93.8, 41.2, 0.60],
      [s * 5.4, 96.2, 43.4, 0.48],
    ],
    PALETTE.antlerTip,
  );
  // Mid forward-inner bez/trez tine
  draw.rod(
    [
      [s * 8.4, 96.8, 33.8, 0.80],
      [s * 7.4, 101.4, 37.2, 0.66],
      [s * 6.8, 105.0, 39.4, 0.52],
    ],
    PALETTE.antlerTip,
  );
  // Outer rear crown fork tine
  draw.rod(
    [
      [s * 9.2, 99.2, 33.4, 0.82],
      [s * 12.2, 103.6, 31.2, 0.68],
      [s * 13.4, 107.6, 30.2, 0.52],
    ],
    PALETTE.antlerTip,
  );
}

function sculptClovenHoof(draw, cx, cz) {
  // Pastern and fetlock cleanly anchored at pivot y = 7, descending to coronet y = 3
  draw.rod(
    [
      [cx, 9.8, cz, 2.25],
      [cx, 7.0, cz + 0.2, 2.05],
      [cx, 4.4, cz + 0.8, 1.95],
      [cx, 2.6, cz + 1.3, 2.05],
    ],
    PALETTE.fetlockDark,
  );
  // Cloven two-toe hoof wall with flat grounded sole at y = 0
  for (let y = 0; y <= 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        if (dx === 0 && dz >= 2 && y <= 1) continue;
        if (Math.abs(dx) === 2 && (dz === -1 || dz === 3)) continue;
        const c = (y === 2 || dz === -1) ? PALETTE.hoofCrown : PALETTE.hoofDark;
        draw.point(cx + dx, y, cz + dz, c);
      }
    }
  }
  // Rear dewclaws above pastern
  draw.point(cx - 1, 4, cz - 1, PALETTE.hoofCrown);
  draw.point(cx + 1, 4, cz - 1, PALETTE.hoofCrown);
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyDeerAntlerGore(joints, t, clip, params) {
  const byName = jointsMap(joints);
  if (!byName) return;
  if (clip === 'attack_charge' || clip === 'attack_stomp') {
    const w = 0.4;
    const s = 0.19;
    const r = 0.48;
    const raw = params?.attackElapsed ?? params?.actionElapsed;
    let elapsed = Math.max(0, raw ?? t);
    if (raw == null) elapsed %= w + s + r;
    const strike = smoothstep((elapsed - w) / s);
    const load = smoothstep(elapsed / w) * (1 - strike);
    const force = strike * (1 - smoothstep((elapsed - w - s) / r));
    const set = (name, rx, ry, rz) => {
      const j = byName[name];
      if (!j) return;
      if (rx != null) j.rotation.x = rx;
      if (ry != null) j.rotation.y = ry;
      if (rz != null) j.rotation.z = rz;
      commitJoint(j);
    };
    if (clip === 'attack_charge') {
      set('pelvis', 0.12 * load + 0.16 * force, 0.08 * (load - force), null);
      set('torso', -0.06 * load + 0.18 * force, -0.1 * (load - force), null);
      set('neck_0', 0.48 * load + 0.68 * force, null, null);
      set('neck_1', 0.44 * load + 0.6 * force, null, null);
      set('head', 0.36 * load + 0.52 * force, 0.1 * (force - load), null);
      set('leg_FL_upper', -0.34 * load + 0.46 * force, null, null);
      set('leg_FR_upper', 0.24 * load - 0.52 * force, null, null);
      set('leg_FL_lower', -0.42 * load, null, null);
      set('leg_FR_lower', -0.48 * force, null, null);
      set('leg_BL_upper', 0.3 * load + 0.42 * force, null, null);
      set('leg_BR_upper', -0.22 * load + 0.36 * force, null, null);
      set('hoof_FL', 0.18 * load, null, null);
      set('hoof_FR', 0.18 * force, null, null);
    } else {
      set('pelvis', -0.26 * load + 0.08 * force, null, null);
      set('torso', -0.12 * load + 0.1 * force, null, null);
      set('leg_FL_upper', -0.82 * load + 0.38 * force, null, null);
      set('leg_FR_upper', -0.82 * load + 0.38 * force, null, null);
      set('leg_FL_lower', -0.58 * load, null, null);
      set('leg_FR_lower', -0.58 * load, null, null);
      set('leg_BL_upper', 0.22 * load, null, null);
      set('leg_BR_upper', 0.22 * load, null, null);
    }
    set('jaw', 0, 0, 0);
  }
}

function wrapDeerHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);

  handle.availableActions = availableActions;
  handle.variants = Object.freeze({ ...(handle.variants ?? {}), attack: 'attack_charge' });
  handle.animate = function animateSpottedDeer(t, clip = 'idle', params) {
    const resolved = clip === 'rest' ? 'sleep' : clip === 'attack' ? 'attack_charge' : clip;
    const out = baseAnimate(t, resolved, params);
    if (out !== false) applyDeerAntlerGore(handle.joints, t, resolved, params);
    return out;
  };
  handle.bindMotion = function bindSpottedDeerMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateSpottedDeer(t, clip = 'idle', params) {
      const resolved = clip === 'rest' ? 'sleep' : clip === 'attack' ? 'attack_charge' : clip;
      const out = baseUpdate(t, resolved, params);
      if (out !== false) applyDeerAntlerGore(driver.handle?.joints, t, resolved, params);
      return out;
    };
    return driver;
  };
  return handle;
}

export function buildVisual(ctx = {}) {
  const vs = VOXEL_SIZE_M;
  const model = rig(ITEM_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: { ...motionProfile, attackStyle: 'hoof_kick' },
    availableActions,
    limits: JOINT_LIMITS,
  });

  const cinn = 0xb56d32;
  const cinnWarm = 0xcf8748;
  const cinnDeep = 0x7d451b;
  const cream = 0xf0e8d4;
  const ivory = 0xfaf6ec;
  const ridge = 0x522d12;
  const hoofDark = 0x1e1915;
  const antlerA = 0xb8a17d;
  const antlerB = 0xe8d9be;

  const prof = anatomicalProfile([
    { z: -38, cy: 73, rx: 5.8, ryTop: 8.2, ryBot: 8.8, ...ANATOMY_STATIONS.muscular_croup },
    { z: -28, cy: 74, rx: 12.8, ryTop: 15.8, ryBot: 17.6, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.16 },
    { z: -12, cy: 72, rx: 13.4, ryTop: 16.4, ryBot: 18.8, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.36 },
    { z: 6, cy: 71, rx: 13.8, ryTop: 17.8, ryBot: 19.8, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.42 },
    { z: 22, cy: 73, rx: 12.4, ryTop: 19.8, ryBot: 18.8, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.22 },
    { z: 33, cy: 73, rx: 7.4, ryTop: 11.4, ryBot: 12.4, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const spotPts = [
    [-25, 79, 9], [-19, 82, 10], [-12, 80, 11], [-4, 82, 12], [4, 81, 11], [12, 79, 10],
    [-28, 73, 10], [-21, 72, 12], [-13, 73, 12], [-5, 72, 13], [3, 73, 13], [11, 72, 12], [19, 75, 11],
    [-15, 66, 11], [-6, 66, 12], [3, 66, 12],
  ];

  const coatShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    if (z <= -31 && y >= 64 && y <= 78 && ax <= 5.5) return { color: ivory, mat: 'fur' };
    if (vNorm > 0.78 && ax <= 1.7) return { color: ridge, mat: 'fur' };
    if (vNorm < -0.48) return { color: cream, mat: 'fur' };
    for (const [sz, sy, minX] of spotPts) {
      if (ax >= minX - 2.3 && Math.hypot(z - sz, y - sy) <= 2.0) return { color: ivory, mat: 'fur' };
    }
    const f = coatFlowRelief(x, y, z, 0.48, 0.14, 71);
    if (f > 0.24) return { color: cinnWarm, mat: 'fur' };
    if (f < -0.24) return { color: cinnDeep, mat: 'fur' };
    return { color: cinn, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(model);
  const HEAD_PIVOT = [0, 104, 43];
  const EYE_X_ABS = 4.7;
  const EYE_Y = 105;
  const EYE_Z = 49;

  bone('torso', 'root', [0, 72, 0], [-20, 44, -46], [20, 102, 41], ({ loft }) => {
    loft(prof, -38, 33, coatShade, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 75, 23], [-13, 56, 11], [13, 110, 49], ({ sweep }) => {
    sweep([
      { x: 0, y: 75, z: 16, rx: 10.6, ryTop: 14.8, ryBot: 14.2, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 78, z: 23, rx: 8.4, ryTop: 11.4, ryBot: 11.0, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 87, z: 30, rx: 6.4, ryTop: 8.4, ryBot: 8.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 96, z: 37, rx: 5.2, ryTop: 6.6, ryBot: 6.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 104, z: 43, rx: 4.5, ryTop: 5.6, ryBot: 5.2, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => ({
      color: vNorm < -0.44 ? cream : (vNorm > 0.72 ? ridge : cinn),
      mat: 'fur',
    }), {
      capStart: true,
      capEnd: true,
      startCollar: { length: 6, bendRad: 0.50, color: { color: cinnDeep, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.36, color: { color: cinnDeep, mat: 'fur' } },
    });
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 92, 39], [10, 116, 63], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 104, z: 42, rx: 5.1, ryTop: 5.6, ryBot: 5.5, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 103, z: 48, rx: 5.2, ryTop: 5.6, ryBot: 5.7, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 100, z: 54, rx: 3.5, ryTop: 3.9, ryBot: 3.5, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 98, z: 59, rx: 2.6, ryTop: 2.8, ryBot: 2.5, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => ({
      color: z >= 58 ? 0x221b17 : (vNorm < -0.42 ? cream : (vNorm > 0.60 ? cinnDeep : cinn)),
      mat: z >= 58 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
    sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: vs,
      eyeXAbs: EYE_X_ABS, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: 0x8a521f, irisBrightHex: 0xd49644, pupilHex: 0x101114,
      scleraHex: 0xe7e0d4, catchlightHex: 0xf8fbff, eyelidHex: cinnDeep, browHex: ridge, nocturnal: false,
    });
    builtSockets = EYE_SOCKETS;
  });

  bone('jaw', 'head', [0, 99, 47], [-5, 93, 45], [5, 101, 60], ({ sweep }) => {
    sweep([
      { x: 0, y: 99.2, z: 46, rx: 3.4, ryTop: 1.8, ryBot: 2.2 },
      { x: 0, y: 97.8, z: 53, rx: 2.6, ryTop: 1.4, ryBot: 1.7 },
      { x: 0, y: 96.6, z: 58, rx: 2.0, ryTop: 1.2, ryBot: 1.4 },
    ], (x, y, z) => ({ color: z >= 56 ? 0x221b17 : cream, mat: z >= 56 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 3.8, 108, 43], [s < 0 ? -12 : 2, 106, 38], [s < 0 ? -2 : 12, 120, 47], ({ sweep }) => {
      sweep([
        { x: s * 3.8, y: 107, z: 43, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
        { x: s * 6.6, y: 112, z: 42, rx: 1.9, ryTop: 1.6, ryBot: 1.5 },
        { x: s * 8.6, y: 117, z: 41, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
      ], (x, y, z) => ({ color: z > 42.2 ? cream : cinnDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
    bone(`antler_${tag}`, 'head', [s * 2.3, 110, 46], [s < 0 ? -20 : 0, 108, 34], [s < 0 ? 0 : 20, 140, 56], ({ sweep }) => {
      sweep([
        { x: s * 2.3, y: 109, z: 46, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
        { x: s * 5.8, y: 117, z: 42, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
        { x: s * 9.0, y: 126, z: 41, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
        { x: s * 10.6, y: 135, z: 44, rx: 0.7, ryTop: 0.7, ryBot: 0.7 },
      ], (x, y) => ({ color: y > 130 ? antlerB : antlerA, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([
        { x: s * 4.8, y: 115, z: 43, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
        { x: s * 6.4, y: 120, z: 50, rx: 0.6, ryTop: 0.6, ryBot: 0.6 },
      ], () => ({ color: antlerB, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([
        { x: s * 8.4, y: 124, z: 41, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
        { x: s * 12.6, y: 130, z: 39, rx: 0.6, ryTop: 0.6, ryBot: 0.6 },
      ], () => ({ color: antlerB, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 74, -37], [-5, 58, -46], [5, 78, -34], ({ sweep }) => {
    sweep([
      { x: 0, y: 74, z: -36, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
      { x: 0, y: 67, z: -41, rx: 2.5, ryTop: 2.0, ryBot: 2.4 },
      { x: 0, y: 61, z: -42, rx: 1.8, ryTop: 1.6, ryBot: 1.8 },
    ], (x, y, z) => ({ color: z > -39.5 ? ivory : ridge, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 7.8;
    const hx = s * 8.0;
    bone(`leg_F${side}_upper`, 'torso', [fx, 60, 22], [fx - 9, 24, 12], [fx + 9, 76, 32], ({ limb }) => {
      limb([
        { x: fx, y: 72, z: 20, rxLat: 4.8, rxMed: 5.0, rFront: 6.4, rBack: 6.0 },
        { x: fx, y: 56, z: 22, rxLat: 4.3, rxMed: 4.3, rFront: 5.4, rBack: 5.6 },
        { x: fx, y: 40, z: 21, rxLat: 3.7, rxMed: 3.6, rFront: 4.2, rBack: 4.6 },
        { x: fx, y: 26, z: 22, rxLat: 3.4, rxMed: 3.3, rFront: 3.6, rBack: 3.8 },
      ], (x, y, z, vNorm) => (y < 36 ? { color: cinnDeep, mat: 'fur' } : coatShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 26, 22], [fx - 8, 7, 14], [fx + 8, 30, 31], ({ limb }) => {
      limb([
        { x: fx, y: 27, z: 22, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 3.8 },
        { x: fx, y: 18, z: 22, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4 },
        { x: fx, y: 9, z: 22.5, rxLat: 3.4, rxMed: 3.4, rFront: 3.4, rBack: 3.6 },
      ], () => ({ color: cinnDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 9, 22.5], [fx - 8, 0, 15], [fx + 8, 12, 31], ({ hoof }) => {
      hoof({
        cx: fx, cz: 22.5, fetlockY: 9, pasternR: 3.1, hoofRadiusX: 3.5, hoofLenBack: 3.5, hoofLenFront: 4.1,
        hoofHeight: 6, pasternFwd: 1.4, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: { pastern: cinnDeep, coronet: 0x3a2a1d, hoofRim: 0x2c241d, hoofMid: hoofDark, hoofDark: 0x151210, fetlockHair: cinnDeep },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 64, -22], [hx - 10, 24, -41], [hx + 10, 82, -11], ({ limb }) => {
      limb([
        { x: hx, y: 74, z: -21, rxLat: 5.5, rxMed: 5.7, rFront: 7.6, rBack: 7.2 },
        { x: hx, y: 58, z: -25, rxLat: 4.8, rxMed: 4.8, rFront: 6.2, rBack: 6.2 },
        { x: hx, y: 42, z: -31, rxLat: 4.0, rxMed: 3.8, rFront: 4.6, rBack: 5.2 },
        { x: hx, y: 27, z: -28, rxLat: 3.4, rxMed: 3.3, rFront: 3.7, rBack: 3.9 },
      ], (x, y, z, vNorm) => (y < 36 ? { color: cinnDeep, mat: 'fur' } : coatShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 27, -28], [hx - 8, 7, -36], [hx + 8, 31, -19], ({ limb }) => {
      limb([
        { x: hx, y: 28, z: -28, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 3.9 },
        { x: hx, y: 18, z: -26.5, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4 },
        { x: hx, y: 9, z: -25.8, rxLat: 3.4, rxMed: 3.4, rFront: 3.4, rBack: 3.6 },
      ], () => ({ color: cinnDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 9, -25.8], [hx - 8, 0, -34], [hx + 8, 12, -17], ({ hoof }) => {
      hoof({
        cx: hx, cz: -25.8, fetlockY: 9, pasternR: 3.1, hoofRadiusX: 3.5, hoofLenBack: 3.5, hoofLenFront: 4.1,
        hoofHeight: 6, pasternFwd: 1.4, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: { pastern: cinnDeep, coronet: 0x3a2a1d, hoofRim: 0x2c241d, hoofMid: hoofDark, hoofDark: 0x151210, fetlockHair: cinnDeep },
      });
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return wrapDeerHandle(handle);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.24, y: 0, z: -0.74 }),
  max: Object.freeze({ x: 0.24, y: 1.71, z: 0.74 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.34,
  height: 1.18,
  center: Object.freeze({ x: 0, y: 0.59, z: 0 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '林间梅花鹿',
    nameEn: 'Forest Spotted Deer',
    lore: '栖息于温带阔叶林深处的灵动梅花鹿，茶褐被毛点缀浅白梅花斑，听见枝叶异响会先竖耳定向，再抬颈回望警戒，平素俯首啃食林地嫩草。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'deer', 'sika', 'woodland'],
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.47,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.0495,
        0,
        0.044
      ],
      "max": [
        -0.0385,
        0.033,
        0.099
      ]
    },
    "center": [
      -0.044,
      0.0165,
      0.0715
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "HorizontalRect",
    "irisHex": "#382414",
    "eyelidHex": "#8e6844",
    "nocturnal": false,
    "nearLodMode": "option_2",
    "farLodMode": "option_1",
    "corneaMaterialId": 30,
    "eyelidMaterialId": 31
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0385,
        0,
        0.044
      ],
      "max": [
        0.0495,
        0.033,
        0.099
      ]
    },
    "center": [
      0.044,
      0.0165,
      0.0715
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "HorizontalRect",
    "irisHex": "#382414",
    "eyelidHex": "#8e6844",
    "nocturnal": false,
    "nearLodMode": "option_2",
    "farLodMode": "option_1",
    "corneaMaterialId": 30,
    "eyelidMaterialId": 31
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '林间梅花鹿',
  nameEn: 'Forest Spotted Deer',
  lore: '栖息于温带阔叶林深处的灵动梅花鹿，茶褐被毛点缀浅白梅花斑，听见枝叶异响会先竖耳定向，再抬颈回望警戒，平素俯首啃食林地嫩草。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'medium_herd_predator',
    'terrestrial',
    'deer',
    'sika',
    'woodland',
    'ungulate',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.47,
    withersHeightM: 0.93,
    shoulderHeightM: 0.93,
    crownHeightM: 1.68,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
  }),
  createInstance,
  buildVisual,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
