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
        -0.072,
        0,
        0.126
      ],
      "max": [
        -0.054,
        0.036,
        0.162
      ]
    },
    "center": [
      -0.063,
      0.018,
      0.144
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.018,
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
        0.072,
        0,
        0.126
      ],
      "max": [
        0.09,
        0.036,
        0.162
      ]
    },
    "center": [
      0.081,
      0.018,
      0.144
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.018,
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
export const VOXEL_SIZE = 0.018;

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
  bendSign: 1,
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
      at: Object.freeze([0, -6 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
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
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(DEER_PROFILE, {
    hinge: [0, 58, 35],
    lip: (z) => 58.6 - Math.max(0, (z - 36) * 0.08),
    tip: 46,
    baleen: false,
    skin: (x, y, z) => (z >= 41 ? PAL.cream : shadeDeerCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });

  const part = sculptor(rigHandle);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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

  const plugTorso = loftSocketPlug(DEER_PROFILE, -6, -1, 0.26, 2);
  const plugNeck = loftSocketPlug(DEER_PROFILE, 17, -1, 0.34, 2);
  const plugHead = loftSocketPlug(DEER_PROFILE, 29, -1, 0.36, 2);

  // 1. PELVIS: Spotted chestnut hindquarters + iconic white heart-shaped rump patch
  part('pelvis', 'root', [0, 44, -18], [-12, 34, -33], [12, 57, -4], ({ loft }) => {
    loft(DEER_PROFILE, -31, -6, (x, y, z, v) => shadeDeerCoat(x, y, z, v));
  });

  // 2. TORSO: Slender summer-spotted chestnut barrel + cream underbelly
  part('torso', 'pelvis', [0, 45, -6], [-12, 34, -11], [12, 58, 20], ({ loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeDeerCoat(x, y, z, 0));
    loft(DEER_PROFILE, -6, 17, (x, y, z, v) => shadeDeerCoat(x, y, z, v));
  });

  // 3. NECK_0: Graceful upright cervid neck with pale cream throat bib
  part('neck_0', 'torso', [0, 49, 17], [-9, 40, 12], [9, 68, 32], ({ loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeDeerCoat(x, y, z, 0));
    loft(DEER_PROFILE, 17, 29, (x, y, z, v) => {
      if (v < -0.18) return PAL.cream;
      if (v > 0.62 && Math.abs(x) <= 2) return PAL.coatDeep;
      return shadeDeerCoat(x, y, z, v);
    });
  });

  // 4. HEAD: Tapered deer head, dark nose leather, gentle eyes & slender 4-point branching antlers
  partEye('head', 'neck_0', [0, 62, 29], [-16, 54, 23], [16, 86, 49], ({ point, rod, loft }, setMat, clearMat) => {
    plugHead.draw(loft, (x, y, z) => shadeDeerCoat(x, y, z, 0));
    loft(DEER_PROFILE, 29, 47, (x, y, z, v, u, depth) => {
      if (z >= 35) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      if (z >= 45 && v >= -0.05 && Math.abs(x) <= 2) return PAL.hoofDark;
      if (z >= 42 && v < 0.2) return PAL.cream;
      return shadeDeerCoat(x, y, z, v);
    });

    mouth.dentition({ point }, true);

    // Option B recessed glossy dark doe eyes seated 1 voxel inside the |x|=5 sika skull contour (zero cream goggle box)
    for (const s of [-1, 1]) {
      for (let y = 61; y <= 64; y++) {
        for (let z = 35; z <= 38; z++) clearMat(s * 6, y, z);
      }
      for (let y = 62; y <= 63; y++) {
        for (let z = 36; z <= 37; z++) {
          clearMat(s * 5, y, z);
          setMat(s * 3, y, z, 0x111014, 1);
          const col = (y === 63 && z === 37) ? PAL.eyeGlint : PAL.eyeDark;
          setMat(s * 4, y, z, col, 'eye_cornea');
        }
      }
      // Flush warm brown sika fur brow & lower orbital rim strictly at |x| = 4..5
      for (let z = 36; z <= 37; z++) {
        setMat(s * 5, 64, z, PAL.coatWarm, 'eyelid_skin');
        setMat(s * 4, 64, z, PAL.coatDark, 'eyelid_skin');
        setMat(s * 5, 61, z, PAL.coatWarm, 'eyelid_skin');
      }
      for (let y = 61; y <= 64; y++) {
        setMat(s * 5, y, 35, shadeDeerCoat(s * 5, y, 35, 0.1), 1);
        setMat(s * 5, y, 38, shadeDeerCoat(s * 5, y, 38, 0.1), 1);
      }

      // Slender branching 4-point sika antlers rising gracefully above the crown
      rod(
        [
          [s * 2.5, 67, 32, 1.2],
          [s * 5.5, 73, 30, 1.0],
          [s * 9.5, 79, 29, 0.9],
          [s * 12, 84, 31, 0.7],
        ],
        (x, y, z) => (y >= 80 ? PAL.spotWhite : PAL.antlerBone)
      );
      // Forward brow tine
      rod(
        [
          [s * 4.5, 71, 31, 0.9],
          [s * 5.5, 74, 36, 0.7],
        ],
        PAL.spotWhite
      );
      // Upper trez tine
      rod(
        [
          [s * 8.5, 77, 29.5, 0.8],
          [s * 7.5, 82, 34, 0.6],
        ],
        PAL.spotWhite
      );
    }
    // Interior-only sealed throat bulkhead (z = 35..36) wrapped in cream/warm coat + vaulted upper palate (z = 42..43)
    for (let z = 35; z <= 36; z++) {
      for (let x = -2; x <= 2; x++) point(x, 55, z, PAL.cream);
      for (let y = 56; y <= 60; y++) {
        for (const sx of [-3, 3]) point(sx, y, z, PAL.coatWarm);
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 60 : 58;
        for (let y = 54; y < roofY; y++) clearMat(x, y, z);
        if (ax === 2) {
          for (let y = 58; y <= 60; y++) point(x, y, z, PAL.cream);
        } else {
          point(x, 60, z, ax === 0 ? PAL.palate : PAL.cream);
          point(x, 61, z, PAL.coatWarm);
        }
      }
    }
  });

  // 5. JAW: Articulated slender lower cervid jaw via oralSculpt
  partEye('jaw', 'head', [0, 58, 35], [-5, 55, 36], [5, 61, 47], ({ point, rod, loft }, _setMat, clearMat) => {
    loft(DEER_PROFILE, 36, 46, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.tongue || col === PAL.gum) return PAL.cream;
      return col;
    });
    mouth.dentition({ point }, false);
    for (let z = 37; z <= 41; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 56, z, PAL.cream);
        point(x, 57, z, PAL.cream);
      }
    }
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = ax === 2 ? 59 : 57;
        for (let y = topY + 1; y <= 61; y++) clearMat(x, y, z);
        if (ax === 2) {
          for (let y = 56; y <= 59; y++) point(x, y, z, PAL.cream);
        } else {
          point(x, 56, z, PAL.cream);
          point(x, 57, z, ax === 0 ? PAL.tongue : PAL.cream);
        }
      }
    }
    for (let z = 44; z <= 45; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 56, z, PAL.cream);
        point(x, 57, z, PAL.cream);
      }
    }
  });

  // 6 & 7. EAR_L / EAR_R: Large alert leaf-shaped sika ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -12 : 2;
    const hiX = s < 0 ? -2 : 12;
    part(`ear_${side}`, 'head', [s * 5, 67, 30], [loX, 64, 27], [hiX, 77, 33], ({ point }) => {
      for (let dy = 0; dy <= 9; dy++) {
        const w = Math.max(1, Math.round(2.4 * Math.sin(((dy + 1) / 10) * Math.PI)));
        const cx = Math.round(s * (5 + dy * 0.45));
        const cz = Math.round(30 - dy * 0.15);
        for (let ox = -w; ox <= w; ox++) {
          point(cx + ox, 67 + dy, cz - 1, dy > 6 ? PAL.coatDeep : PAL.coatChestnut);
          point(cx + ox, 67 + dy, cz, Math.abs(ox) < w ? PAL.cream : PAL.coatWarm);
        }
      }
    });
  }

  // 8. TAIL_0: Short sika flag tail (dark chestnut dorsal, bright white underside)
  part('tail_0', 'pelvis', [0, 46, -30], [-4, 38, -36], [4, 50, -28], ({ rod }) => {
    rod(
      [
        [0, 46, -30, 2.2],
        [0, 43, -33, 2.0],
        [0, 40, -34, 1.4],
      ],
      (x, y, z) => (z <= -33 || y >= 45 ? PAL.coatDeep : PAL.spotWhite)
    );
  });

  // 9..20. FOUR SLENDER 3-SEGMENT UNGULATE LEGS (FL, FR, BL, BR: upper -> lower -> paw/hoof)
  // Every cloven hoof rests strictly flush at y = 0..2 so LOD0 & LOD1 lock min.y === 0.
  const legSpecs = [
    { id: 'FL', sx: -7, hipZ: 13, kneeZ: 12, ankleZ: 13, isRear: false },
    { id: 'FR', sx: 7, hipZ: 13, kneeZ: 12, ankleZ: 13, isRear: false },
    { id: 'BL', sx: -7, hipZ: -21, kneeZ: -25, ankleZ: -22, isRear: true },
    { id: 'BR', sx: 7, hipZ: -21, kneeZ: -25, ankleZ: -22, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 5, 20, Math.min(hipZ, kneeZ) - 5];
    const uHi = [sx + 5, 47, Math.max(hipZ, kneeZ) + 5];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 42, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 43, hipZ, isRear ? 3.8 : 3.4],
          [sx, 33, Math.round((hipZ + kneeZ) * 0.5), isRear ? 2.8 : 2.5],
          [sx, 23, kneeZ, 2.0],
        ],
        (x, y, z) => (y >= 34 ? PAL.coatChestnut : PAL.coatTan)
      );
    });

    const lLo = [sx - 3, 4, Math.min(kneeZ, ankleZ) - 3];
    const lHi = [sx + 3, 25, Math.max(kneeZ, ankleZ) + 3];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 23, kneeZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [sx, 23, kneeZ, 1.9],
          [sx, 14, Math.round((kneeZ + ankleZ) * 0.5), 1.5],
          [sx, 6, ankleZ, 1.4],
        ],
        (x, y, z) => (y <= 12 ? PAL.cream : PAL.coatTan)
      );
    });

    const pLo = [sx - 3, 0, ankleZ - 3];
    const pHi = [sx + 3, 8, ankleZ + 4];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 6, ankleZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [sx, 6, ankleZ, 1.4],
          [sx, 3.5, ankleZ + 0.5, 1.5],
          [sx, 2, ankleZ + 0.8, 1.6],
        ],
        PAL.coatDark
      );
      // Grounded cloven dark hoof sitting flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        if (x === sx && z === ankleZ + 3 && y <= 1) return null; // Cloven hoof cleft
        return PAL.hoofDark;
      });
    });
  }

  const handle = rigHandle.complete();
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
