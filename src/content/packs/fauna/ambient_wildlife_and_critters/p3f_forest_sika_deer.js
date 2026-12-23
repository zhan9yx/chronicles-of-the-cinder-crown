/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_forest_sika_deer.js
 * Session 5 Phase 3 - Wave P3F06 - Seat neon02
 *
 * Asset: `c10_amb_forest_sika_deer`
 * Pack: `pack_c10_ambient_wildlife_and_critters`
 * Name: 林间梅花鹿 / Woodland Spotted Sika Deer
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted graceful cervid ungulate silhouette (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) spanning hindquarters (`pelvis`) with iconic white heart-shaped rump patch,
 *   summer-spotted warm chestnut torso (`torso`), elongated arched neck (`neck_0`), refined
 *   tapered head (`head`) crowned with slender branching antlers, alert leaf ears (`ear_L/R`),
 *   and white-underside flag tail (`tail_0`).
 * - Articulated herbivore oral cavity & jaw via `oralSculpt` (`oral: mouth.meta`).
 * - Four slender 3-segment ungulate legs (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) ending in
 *   cloven dark hooves grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'ungulate'`), with generous
 *   neck/head pitch so `graze` smoothly lowers the snout to meadow grass.
 */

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
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "deer_cervid",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5c4a3a",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#eab858",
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
        -0.044,
        0,
        0.044
      ],
      "max": [
        -0.033,
        0.033,
        0.099
      ]
    },
    "center": [
      -0.0385,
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
    "irisHex": "#eab858",
    "eyelidHex": "#ba7d4c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#eab858",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.044,
        0,
        0.044
      ],
      "max": [
        0.055,
        0.033,
        0.099
      ]
    },
    "center": [
      0.0495,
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
    "irisHex": "#eab858",
    "eyelidHex": "#ba7d4c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#eab858",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c10_amb_forest_sika_deer';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.011;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.12, moodTint: 'warm_amber' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, 0, 0.126]),
      max: Object.freeze([-0.054, 0.036, 0.162]),
    }),
    center: Object.freeze([-0.063, 0.018, 0.144]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.018,
    pupilShape: 'HorizontalRect',
    irisHex: '#171210',
    eyelidHex: '#ba7d4c',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.072, 0, 0.126]),
      max: Object.freeze([0.09, 0.036, 0.162]),
    }),
    center: Object.freeze([0.081, 0.018, 0.144]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.018,
    pupilShape: 'HorizontalRect',
    irisHex: '#171210',
    eyelidHex: '#ba7d4c',
    nocturnal: false,
  }),
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.48,
  sway: 0.036,
  lateral: 0.022,
  counter: 0.044,
  tailLag: 0.45,
  crestLag: 0.2,
  breathHz: 0.38,
  breath: 0.011,
  curiosity: 0.36,
  idle: 'forage',
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'antler_gore',
  emergentActions: Object.freeze(['antler_display', 'ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  eyeSockets: EYE_SOCKETS,
});

// Grounded in PAL_SIKA_DEER (never 0)
const PAL = Object.freeze({
  hoofDark: 0x2b211b,
  coatDeep: 0x5c3e2b,
  coatUmber: 0x6b4228,
  coatDark: 0x7d5338,
  coatChestnut: 0xa86b3e,
  coatWarm: 0xba7d4c,
  coatTan: 0xd49c6a,
  cream: 0xf0e2cf,
  spotWhite: 0xfff5e6,
  antlerBone: 0xd9c7a8,
  eyeDark: 0x171210,
  eyeGlint: 0xf5efe6,
  throat: 0x361c22,
  palate: 0x7a3b48,
  gum: 0x2e2420,
  tongue: 0xc96e7d,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Deterministic crisp summer white dorsal spots on flanks & back
const SIKA_SPOTS = [
  [-21, 50, 6], [-15, 51, 7], [-9, 51, 7], [-3, 51, 7], [3, 51, 7], [9, 50, 7],
  [-18, 47, 8], [-12, 47, 8], [-6, 47, 8], [0, 47, 8], [6, 47, 8], [12, 47, 8],
  [-14, 44, 8], [-8, 44, 8], [-2, 44, 8], [4, 44, 8], [10, 44, 8],
];

function isSikaSpot(x, y, z) {
  const ax = Math.abs(x);
  if (ax < 3) return false;
  for (let i = 0; i < SIKA_SPOTS.length; i++) {
    const [sz, sy, sx] = SIKA_SPOTS[i];
    const dz = z - sz;
    const dy = y - sy;
    const dx = ax - sx;
    if (dz * dz + dy * dy + dx * dx * 0.5 <= 2.3) return true;
  }
  return false;
}

function shadeDeerCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Iconic white heart-shaped rump patch framed by dark brown border on rear pelvis
  if (z <= -27 && Math.abs(x) <= 6 && v > -0.35 && v < 0.65) {
    const rim = Math.abs(x) >= 5 || v > 0.52;
    return rim ? PAL.coatDeep : PAL.spotWhite;
  }
  // Soft cream underbelly & throat bib
  if (v < -0.38) return n > 0.35 ? PAL.cream : PAL.coatTan;
  // Dark chestnut dorsal spine stripe
  if (v > 0.68 && Math.abs(x) <= 2) return PAL.coatDeep;
  // Crisp white summer sika spots along upper flanks
  if (z >= -24 && z <= 14 && v > -0.08 && isSikaSpot(x, y, z)) {
    return PAL.spotWhite;
  }
  if (n > 0.68) return PAL.coatWarm;
  if (n > 0.28) return PAL.coatChestnut;
  return PAL.coatDark;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.22, 0.24], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 1.05], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.72], ry: [-0.58, 0.58], rz: [-0.3, 0.3] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.48], ry: [-0.05, 0.05], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.36, 0.3], ry: [-0.32, 0.42], rz: [-0.24, 0.46] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.36, 0.3], ry: [-0.42, 0.32], rz: [-0.46, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.52, 0.58], ry: [-0.42, 0.42], rz: [-0.3, 0.3] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.95, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.95, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.72], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.92], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.72], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.92], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

// Ungulate motionFit: 4 grounded 3-bone cloven-hoof chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -9 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -9 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -9 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -9 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Continuous sika deer axial profile [z, centreY, rx, ry] from rump (-31) to muzzle tip (+47)
const DEER_PROFILE = axialProfile([
  [-31, 46.0, 4.4, 4.8],
  [-24, 46.8, 9.2, 8.8],
  [-13, 45.8, 8.8, 8.4],
  [0, 45.6, 8.6, 8.6],
  [12, 46.4, 9.2, 9.2],
  [18, 49.4, 7.2, 7.6],
  [24, 56.2, 5.4, 5.8],
  [30, 62.2, 5.8, 5.8],
  [35, 62.4, 6.0, 5.6],
  [41, 60.0, 3.8, 3.8],
  [47, 59.2, 2.2, 2.4],
]);

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y, z);
        if (c != null) point(x, y, z, c);
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const vs = VOXEL_SIZE;
  const r = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: { ...MOTION_PROFILE, attackStyle: 'hoof_kick' },
    availableActions: AVAILABLE_ACTIONS,
  });

  const tawny = 0x9b6434;
  const tawnyWarm = 0xb47942;
  const tawnyDeep = 0x6f4320;
  const bellyCream = 0xe8ddc6;
  const spotWhite = 0xf4efe4;
  const dorsalDark = 0x4b2f19;
  const hoofDark = 0x1d1916;
  const antlerBone = 0xb8a382;
  const antlerTip = 0xdfd0b4;

  const sikaProfile = anatomicalProfile([
    { z: -38, cy: 73, rx: 5.5, ryTop: 8.0, ryBot: 8.5, ...ANATOMY_STATIONS.muscular_croup },
    { z: -29, cy: 74, rx: 12.6, ryTop: 15.5, ryBot: 17.5, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.16 },
    { z: -2, cy: 72, rx: 13.2, ryTop: 16.0, ryBot: 18.5, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.36 },
    { z: 8, cy: 71, rx: 13.4, ryTop: 17.5, ryBot: 19.5, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.42 },
    { z: 22, cy: 73, rx: 12.0, ryTop: 19.7, ryBot: 18.7, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.22 },
    { z: 32, cy: 73, rx: 7.3, ryTop: 11.4, ryBot: 12.7, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const spotCoords = [
    [-22, 78, 8], [-15, 81, 10], [-7, 79, 12], [2, 81, 11], [10, 77, 10],
    [-26, 72, 11], [-18, 72, 12], [-9, 71, 13], [0, 72, 13], [9, 71, 12], [17, 74, 11],
    [-12, 65, 11], [-3, 66, 12], [6, 65, 12],
  ];

  const sikaShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    if (z <= -31 && y >= 63 && y <= 78 && ax <= 5.5) return { color: spotWhite, mat: 'fur' };
    if (vNorm > 0.78 && ax <= 1.6) return { color: dorsalDark, mat: 'fur' };
    if (vNorm < -0.48) return { color: bellyCream, mat: 'fur' };
    for (const [sz, sy, minX] of spotCoords) {
      if (ax >= minX - 2.2 && Math.hypot(z - sz, y - sy) <= 1.9) {
        return { color: spotWhite, mat: 'fur' };
      }
    }
    const flow = coatFlowRelief(x, y, z, 0.48, 0.14, 23);
    if (flow > 0.25) return { color: tawnyWarm, mat: 'fur' };
    if (flow < -0.25) return { color: tawnyDeep, mat: 'fur' };
    return { color: tawny, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(r);
  const HEAD_PIVOT = [0, 102, 42];
  const EYE_X_ABS = 4.6;
  const EYE_Y = 103;
  const EYE_Z = 48;

  bone('torso', 'root', [0, 72, 0], [-20, 46, -46], [20, 100, 40], ({ loft }) => {
    loft(sikaProfile, -38, 32, sikaShade, {
      capStart: true,
      capEnd: true,
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.30, 0.18, 31),
      maxReliefPad: 1,
    });
  });

  // Slender upright parallel-transport cervid neck
  bone('neck_0', 'torso', [0, 74, 24], [-10, 62, 16], [10, 108, 48], ({ sweep }) => {
    sweep([
      { x: 0, y: 74, z: 23, rx: 7.4, ryTop: 10.2, ryBot: 10.2, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 84, z: 29, rx: 5.8, ryTop: 7.8, ryBot: 7.4, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 94, z: 36, rx: 4.8, ryTop: 6.2, ryBot: 5.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 102, z: 42, rx: 4.4, ryTop: 5.4, ryBot: 5.0, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => ({
      color: vNorm < -0.45 ? bellyCream : (vNorm > 0.72 ? dorsalDark : tawny),
      mat: 'fur',
    }), {
      capStart: true,
      capEnd: true,
      startCollar: { bendRad: 0.35, color: { color: tawnyDeep, mat: 'fur' } },
    });
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-9, 90, 38], [9, 114, 62], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 102, z: 41, rx: 5.0, ryTop: 5.4, ryBot: 5.4, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 101, z: 47, rx: 5.1, ryTop: 5.5, ryBot: 5.6, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 98, z: 53, rx: 3.4, ryTop: 3.8, ryBot: 3.4, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 96, z: 58, rx: 2.5, ryTop: 2.7, ryBot: 2.4, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => ({
      color: z >= 57 ? 0x241d1a : (vNorm < -0.4 ? bellyCream : (vNorm > 0.6 ? tawnyDeep : tawny)),
      mat: z >= 57 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
    builtSockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: HEAD_PIVOT,
      voxelSize: vs,
      eyeXAbs: EYE_X_ABS,
      eyeY: EYE_Y,
      eyeZ: EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: 0x7a4920,
      irisBrightHex: 0xc88a3e,
      pupilHex: 0x101114,
      scleraHex: 0xe3dcd0,
      catchlightHex: 0xf6f9ff,
      eyelidHex: tawnyDeep,
      browHex: dorsalDark,
      nocturnal: false,
    });
  });

  bone('jaw', 'head', [0, 97, 46], [-5, 91, 44], [5, 99, 59], ({ sweep }) => {
    sweep([
      { x: 0, y: 97.2, z: 45, rx: 3.4, ryTop: 1.8, ryBot: 2.2 },
      { x: 0, y: 95.8, z: 52, rx: 2.5, ryTop: 1.4, ryBot: 1.7 },
      { x: 0, y: 94.6, z: 57, rx: 1.9, ryTop: 1.2, ryBot: 1.4 },
    ], (x, y, z) => ({ color: z >= 55 ? 0x241d1a : bellyCream, mat: z >= 55 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // Alert cupped sika ears + 4-point forked antlers
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 3.8, 106, 42], [s < 0 ? -12 : 2, 104, 38], [s < 0 ? -2 : 12, 118, 46], ({ sweep }) => {
      sweep([
        { x: s * 3.8, y: 105, z: 42, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
        { x: s * 6.4, y: 110, z: 41.2, rx: 1.9, ryTop: 1.6, ryBot: 1.4 },
        { x: s * 8.4, y: 115, z: 40.4, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
      ], (x, y, z) => ({ color: z > 41.4 ? bellyCream : tawnyDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
    bone(`antler_${tag}`, 'head', [s * 2.2, 108, 45], [s < 0 ? -16 : 0, 106, 36], [s < 0 ? 0 : 16, 134, 52], ({ sweep }) => {
      // Main beam
      sweep([
        { x: s * 2.2, y: 107, z: 45, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
        { x: s * 5.2, y: 115, z: 42, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
        { x: s * 7.8, y: 123, z: 41, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
        { x: s * 8.6, y: 130, z: 43, rx: 0.7, ryTop: 0.7, ryBot: 0.7 },
      ], (x, y) => ({ color: y > 125 ? antlerTip : antlerBone, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      // Brow tine
      sweep([
        { x: s * 4.4, y: 113, z: 43, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
        { x: s * 5.4, y: 117, z: 48, rx: 0.6, ryTop: 0.6, ryBot: 0.6 },
      ], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      // Upper fork tine
      sweep([
        { x: s * 7.4, y: 121, z: 41, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
        { x: s * 10.6, y: 126, z: 39, rx: 0.6, ryTop: 0.6, ryBot: 0.6 },
      ], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
    });
  }

  // Short sika white-underside tail
  bone('tail_0', 'torso', [0, 74, -37], [-5, 58, -46], [5, 78, -34], ({ sweep }) => {
    sweep([
      { x: 0, y: 74, z: -36, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
      { x: 0, y: 67, z: -41, rx: 2.5, ryTop: 2.0, ryBot: 2.4 },
      { x: 0, y: 61, z: -42, rx: 1.8, ryTop: 1.6, ryBot: 1.8 },
    ], (x, y, z) => ({ color: z > -39.5 ? spotWhite : dorsalDark, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // 4 Articulated limbs matching motionFit 3-segment chains (grounded flush at y=0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 7.6;
    const hx = s * 7.8;
    bone(`leg_F${side}_upper`, 'torso', [fx, 60, 22], [fx - 9, 24, 12], [fx + 9, 76, 32], ({ limb }) => {
      limb([
        { x: fx, y: 72, z: 20, rxLat: 4.8, rxMed: 5.0, rFront: 6.4, rBack: 6.0 },
        { x: fx, y: 56, z: 22, rxLat: 4.3, rxMed: 4.3, rFront: 5.4, rBack: 5.6 },
        { x: fx, y: 40, z: 21, rxLat: 3.7, rxMed: 3.6, rFront: 4.2, rBack: 4.6 },
        { x: fx, y: 26, z: 22, rxLat: 3.4, rxMed: 3.3, rFront: 3.6, rBack: 3.8 },
      ], (x, y, z, vNorm) => (y < 36 ? { color: 0x6f4320, mat: 'fur' } : sikaShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 26, 22], [fx - 8, 7, 14], [fx + 8, 30, 31], ({ limb }) => {
      limb([
        { x: fx, y: 27, z: 22, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 3.8 },
        { x: fx, y: 18, z: 22, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4000000000000004 },
        { x: fx, y: 9, z: 22.5, rxLat: 3.4000000000000004, rxMed: 3.4000000000000004, rFront: 3.4000000000000004, rBack: 3.6 },
      ], () => ({ color: 0x6f4320, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_F${side}_paw`, `leg_F${side}_lower`, [fx, 9, 22.5], [fx - 8, 0, 15], [fx + 8, 12, 31], ({ hoof }) => {
      hoof({
        cx: fx,
        cz: 22.5,
        fetlockY: 9,
        pasternR: 3.1,
        hoofRadiusX: 3.5,
        hoofLenBack: 3.5,
        hoofLenFront: 4.1,
        hoofHeight: 6,
        pasternFwd: 1.4,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: 0x6f4320,
          coronet: 0x35281f,
          hoofRim: 0x2c2520,
          hoofMid: 0x1d1916,
          hoofDark: 0x141210,
          
          fetlockHair: 0x6f4320,
        },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 64, -22], [hx - 10, 24, -41], [hx + 10, 82, -11], ({ limb }) => {
      limb([
        { x: hx, y: 74, z: -21, rxLat: 5.5, rxMed: 5.7, rFront: 7.6, rBack: 7.2 },
        { x: hx, y: 58, z: -25, rxLat: 4.8, rxMed: 4.8, rFront: 6.2, rBack: 6.2 },
        { x: hx, y: 42, z: -31, rxLat: 4.0, rxMed: 3.8, rFront: 4.6, rBack: 5.2 },
        { x: hx, y: 27, z: -28, rxLat: 3.4, rxMed: 3.3, rFront: 3.7, rBack: 3.9 },
      ], (x, y, z, vNorm) => (y < 36 ? { color: 0x6f4320, mat: 'fur' } : sikaShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 27, -28], [hx - 8, 7, -35], [hx + 8, 31, -18], ({ limb }) => {
      limb([
        { x: hx, y: 28, z: -28, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 4.0 },
        { x: hx, y: 18, z: -26.5, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4000000000000004 },
        { x: hx, y: 9, z: -25.8, rxLat: 3.4000000000000004, rxMed: 3.4000000000000004, rFront: 3.4000000000000004, rBack: 3.6 },
      ], () => ({ color: 0x6f4320, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_B${side}_paw`, `leg_B${side}_lower`, [hx, 9, -25.8], [hx - 8, 0, -34], [hx + 8, 12, -17], ({ hoof }) => {
      hoof({
        cx: hx,
        cz: -25.8,
        fetlockY: 9,
        pasternR: 3.1,
        hoofRadiusX: 3.5,
        hoofLenBack: 3.5,
        hoofLenFront: 4.1,
        hoofHeight: 6,
        pasternFwd: 1.4,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: 0x6f4320,
          coronet: 0x35281f,
          hoofRim: 0x2c2520,
          hoofMid: 0x1d1916,
          hoofDark: 0x141210,
          
          fetlockHair: 0x6f4320,
        },
      });
    });
  }

  const handle = r.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w8aAttachContracts(handle);
}


function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '林间梅花鹿',
  nameEn: 'Woodland Spotted Sika Deer',
  lore: '栖息在落叶林缘与溪谷草地的温驯偶蹄兽，夏季棕背缀满白斑，晨昏结小群低头啃食嫩芽与苔草。',
  category: 'fauna',
  domain: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'forest_meadow', 'sika_deer']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
