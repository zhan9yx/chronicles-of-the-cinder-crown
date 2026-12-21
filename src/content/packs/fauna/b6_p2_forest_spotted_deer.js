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
export const VOXEL_SIZE_M = 0.015;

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
  bendSign: -1,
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
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -6.5 * VOXEL_SIZE_M, 23.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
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
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 74, 38],
    lip: (z) => Math.round(75.2 - Math.max(0, z - 38) * 0.13),
    tip: 60,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const isOuterLip = (x, z) => {
    const [, rx] = headProfile(z);
    return Math.abs(x) >= rx - 2.2;
  };
  const shadeUpperMouth = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c == null) return null;
    if ((c === PALETTE.gum || c === PALETTE.palate) && (isOuterLip(x, z) || z >= 56)) {
      return shadeHead(x, y, z, v, u);
    }
    if (c === mouth.meta.throat && (isOuterLip(x, z) || depth <= 1.5)) {
      return shadeHead(x, y, z, v, u);
    }
    return c;
  };
  const shadeLowerMouth = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c == null) return null;
    if ((c === PALETTE.gum || c === PALETTE.tongue) && (isOuterLip(x, z) || depth <= 1.2 || z >= 56)) {
      return shadeHead(x, y, z, v, u);
    }
    return c;
  };

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    motionProfile,
    motionFit,
    availableActions: RIG_DECLARED_ACTIONS,
    limits: {
      neck_0: { rx: [-0.40, 0.74], bend: 0.78 },
      neck_1: { rx: [-0.40, 0.70], bend: 0.74 },
      head: { rx: [-0.40, 0.60], bend: 0.64 },
      jaw: { rx: [0, 0.42] },
    },
  });
  const part = sculptor(model);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    model.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. Pelvis / Hindquarters (main translating root child)
  part('pelvis', 'root', [0, 46, -12], [-13, 35, -30], [13, 60, 4], (draw) => {
    draw.loft(trunkProfile, -28, 2, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.2, 46.5, -16.0, 4.8],
          [s * 7.6, 45.2, -16.0, 4.0],
        ],
        PALETTE.coatBase,
      );
    }
  });

  // 2. Torso / Ribcage and Withers (socket-plugged into pelvis)
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 46, -2], [-13, 34, -12], [13, 64, 30], (draw) => {
    draw.loft(trunkProfile, -2, 28, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.coatDark);
    // Pronounced withers ridge at top of shoulders (~y = 62 -> 0.93m)
    draw.rod(
      [
        [0, 56.5, 11.0, 4.2],
        [0, 58.6, 17.0, 4.4],
        [0, 57.6, 22.0, 3.8],
      ],
      PALETTE.coatDark,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.2, 46.8, 16.0, 4.8],
          [s * 7.6, 45.5, 16.0, 4.0],
        ],
        PALETTE.coatBase,
      );
    }
  });

  // 3. Short Tail with white flash underside (socket-plugged into pelvis)
  const tailPlug = loftSocketPlug(tailProfile, -25, 1, 0.42, 2);
  part('tail_0', 'pelvis', [0, 48, -25], [-6, 41, -37], [6, 54, -17], (draw) => {
    draw.loft(tailProfile, -36, -24, (_x, _y, z, v) => {
      if (v < 0.08 || z <= -34) return PALETTE.rumpPatch;
      return v > 0.52 ? PALETTE.dorsalStripe : PALETTE.coatDark;
    });
    tailPlug.draw(draw.loft, PALETTE.coatDark);
  });

  // 4. Lower Neck (`neck_0`, socket-plugged into torso)
  const neck0Plug = loftSocketPlug(neckProfile, 22, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 51, 22], [-8, 43, 12], [8, 72, 32], (draw) => {
    draw.loft(neckProfile, 21, 30, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.neckShade);
  });

  // 5. Upper Neck (`neck_1`, socket-plugged into lower neck)
  const neck1Plug = loftSocketPlug(neckProfile, 30, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 67, 30], [-8, 56, 21], [8, 82, 40], (draw) => {
    draw.loft(neckProfile, 29, 37, shadeNeck);
    neck1Plug.draw(draw.loft, PALETTE.coatBase);
  });

  // 6. Head (cranium, dark eyes, tapered muzzle, upper oral cavity, branched antlers)
  const headPlug = loftSocketPlug(headProfile, 36, -1, 0.44, 2);
  partEye('head', 'neck_1', [0, 77, 36], [-15, 66, 27], [15, 114, 62], (draw, setMat, clearMat) => {
    draw.loft(headProfile, 33, 61, shadeUpperMouth);
    for (let z = 49; z <= 61; z++) clearMat(0, 72, z);
    headPlug.draw(draw.loft, PALETTE.coatBase);
    // Cheekbone fullness behind jaw hinge
    draw.rod([[-6.4, 74.2, 36.5, 4.0], [6.4, 74.2, 36.5, 4.0]], PALETTE.coatBase);

    for (const s of [-1, 1]) {
      for (let x = Math.min(s * 5, s * 6); x <= Math.max(s * 5, s * 6); x++) {
        for (let y = 76; y <= 80; y++) {
          for (let z = 42; z <= 45; z++) {
            const isCore = y >= 78 && y <= 79 && z >= 43 && z <= 44;
            if (isCore) {
              const col = (y === 79 && z === 43) ? PALETTE.eyeHighlight : PALETTE.eyeDark;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 80 || y <= 77 || z === 42 || z === 45) {
              setMat(x, y, z, PALETTE.eyeRim, 'eyelid_skin');
            }
          }
        }
      }
    }

    sculptBranchedAntlers(draw, -1);
    sculptBranchedAntlers(draw, 1);
  });

  // 7. Articulated Lower Jaw with closed fur-lined lip edge and interior hinge plug
  partEye('jaw', 'head', [0, 74, 38], [-10, 65, 33], [10, 79, 61], (draw, setMat, clearMat) => {
    draw.loft(headProfile, 37, 60, shadeLowerMouth);
    draw.rod([[-2.4, 74, 38, 1.8], [2.4, 74, 38, 1.8]], PALETTE.coatDark);
    for (let z = 43; z <= 57; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = 73 - (ax === 0 ? 4 : ax === 1 ? 2 : 0);
        for (let y = yTop + 1; y <= 76; y++) clearMat(x, y, z);
        setMat(x, yTop, z, ax <= 1 ? PALETTE.tongue : PALETTE.coatBase, 1);
        setMat(x, yTop - 1, z, PALETTE.coatLight, 1);
        if (ax === 0) setMat(0, 68, z, PALETTE.coatLight, 1);
      }
      for (const sx of [-2, 2]) {
        for (let y = 68; y <= 71; y++) setMat(sx, y, z, PALETTE.coatBase, 1);
      }
    }
  });

  // 8 & 9. Independent Leaf-Shaped Deer Ears (`ear_L`, `ear_R`) for hearing alert
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -16 : 2;
    const xHi = s < 0 ? -2 : 16;
    part(name, 'head', [s * 5, 82, 35], [xLo, 78, 30], [xHi, 98, 40], (draw) => {
      draw.rod(
        [
          [s * 3.4, 80.6, 35.4, 2.5],
          [s * 5.6, 82.8, 35.0, 2.4],
          [s * 8.6, 87.2, 34.4, 2.4],
          [s * 11.4, 91.6, 34.0, 1.8],
          [s * 13.0, 94.8, 34.0, 1.1],
        ],
        PALETTE.coatBase,
      );
      draw.rod(
        [
          [s * 6.4, 84.4, 35.6, 1.3],
          [s * 8.8, 88.0, 35.4, 1.4],
          [s * 10.8, 91.2, 35.0, 1.0],
        ],
        PALETTE.earInner,
      );
      draw.point(s * 12, 94, 34, PALETTE.earEdge);
      draw.point(s * 13, 95, 34, PALETTE.earEdge);
    });
  }

  // 10-15. Forelegs: Upper Arm -> Cannon Lower (stops cleanly at y >= 7) -> Cloven Hoof (y = 0..10)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 7;
    const cz = 16;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 44, cz], [cx - 5, 23, cz - 6], [cx + 5, 50, cz + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 47.0, cz, 3.8],
          [cx, 42.5, cz + 0.4, 3.4],
          [cx, 34.0, cz - 0.6, 2.7],
          [cx, 26.2, cz, 2.4],
        ],
        PALETTE.coatBase,
      );
    });

    // Lower cannon stops cleanly at fetlock pivot y = 7 so distal limb never penetrates floor
    part(lowerName, upperName, [cx, 26, cz], [cx - 4, 7, cz - 4], [cx + 4, 30, cz + 4], (draw) => {
      draw.rod(
        [
          [cx, 28.4, cz, 2.5],
          [cx, 23.0, cz, 2.15],
          [cx, 15.0, cz - 0.2, 1.95],
          [cx, 8.6, cz, 2.05],
        ],
        PALETTE.legLower,
      );
    });

    part(hoofName, lowerName, [cx, 7, cz], [cx - 4, 0, cz - 4], [cx + 4, 12, cz + 6], (draw) => {
      sculptClovenHoof(draw, cx, cz);
    });
  }

  // 16-21. Hindlegs: Muscular Thigh -> Hock and Cannon (y >= 7) -> Cloven Hoof (y = 0..10)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 7;
    const hipZ = -16;
    const hockZ = -20;
    const hoofZ = -17;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 44, hipZ], [cx - 5, 25, hockZ - 5], [cx + 5, 50, hipZ + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 47.0, hipZ, 4.3],
          [cx, 42.0, hipZ + 0.6, 3.8],
          [cx, 35.0, hipZ - 1.6, 3.1],
          [cx, 28.0, hockZ, 2.6],
        ],
        PALETTE.coatBase,
      );
    });

    // Lower cannon stops cleanly at fetlock pivot y = 7 so distal limb never penetrates floor
    part(lowerName, upperName, [cx, 28, hockZ], [cx - 4, 7, hockZ - 4], [cx + 4, 32, hoofZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 30.2, hockZ + 0.6, 2.6],
          [cx, 25.4, hockZ - 0.4, 2.3],
          [cx, 16.0, hoofZ - 0.8, 2.0],
          [cx, 8.6, hoofZ, 2.05],
        ],
        PALETTE.legLower,
      );
    });

    part(hoofName, lowerName, [cx, 7, hoofZ], [cx - 4, 0, hoofZ - 4], [cx + 4, 12, hoofZ + 6], (draw) => {
      sculptClovenHoof(draw, cx, hoofZ);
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
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.09, -0.015, 0.09]),
      max: Object.freeze([-0.06, 0.06, 0.15]),
    }),
    center: Object.freeze([-0.075, 0.03, 0.12]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: '#382414',
    eyelidHex: '#8e6844',
    nocturnal: false,
    nearLodMode: 'option_2',
    farLodMode: 'option_1',
    corneaMaterialId: 30,
    eyelidMaterialId: 31,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, -0.015, 0.09]),
      max: Object.freeze([0.105, 0.06, 0.15]),
    }),
    center: Object.freeze([0.09, 0.03, 0.12]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: '#382414',
    eyelidHex: '#8e6844',
    nocturnal: false,
    nearLodMode: 'option_2',
    farLodMode: 'option_1',
    corneaMaterialId: 30,
    eyelidMaterialId: 31,
  }),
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
