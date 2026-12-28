/**
 * @file src/content/packs/fauna/b6_p2_forest_sika_deer.js
 * S5 Phase 2 (Wave P2F07 / Seat neon02) standalone V3.2 fauna module:
 * `c2_fauna_forest_sika_deer` (pack_c2_fauna_natural_wildlife).
 *
 * Distinct summer-coat sika stag sculpt:
 * - Deep chestnut-amber summer coat with dense, crisp longitudinal rows of
 *   ivory-white sika spots, iconic white heart-shaped rump mirror with dark
 *   border, black-tipped short tail, slender dark-stocking legs and black
 *   cloven hooves, alert tall leaf ears, and multi-tine ivory-velvet antlers
 *   with prominent brow tines.
 * - Built with `VoxelV3RigKernel`, `AnatomyLoft` (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`), `OralSculpt` (`oral: mouth.meta`), `motionProfile`
 *   (`hearing: 'deer'`, `idle: 'graze'`), and calibrated `motionFit`
 *   (`preset: 'ungulate'`, four hoof contacts + grazing `muzzle` anchor).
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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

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
    "irisHex": "#eab858",
    "eyelidHex": "#a87648",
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
    "irisHex": "#eab858",
    "eyelidHex": "#a87648",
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


export const ITEM_ID = 'c2_fauna_forest_sika_deer';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE_M = 0.011;

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'eye_L' || name === 'eye_R') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 1);
        eyeG.set(lx, ly, lz, c, mat);
      }
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0];
    const ly = Math.round(y) - eyeLo[1];
    const lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      eyeG.clear(lx, ly, lz);
    }
  };
  return { part, eyeSet, eyeClear, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.09, -0.015, 0.09]),
      max: Object.freeze([-0.06, 0.075, 0.15]),
    }),
    center: Object.freeze([-0.075, 0.03, 0.12]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: '#4b2e1a',
    eyelidHex: '#a87648',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, -0.015, 0.09]),
      max: Object.freeze([0.105, 0.075, 0.15]),
    }),
    center: Object.freeze([0.09, 0.03, 0.12]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: '#4b2e1a',
    eyelidHex: '#a87648',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  hearing: 'deer',
  idle: 'graze',
  strideHz: 1.56,
  breathHz: 0.36,
  breath: 0.0055,
  sway: 0.054,
  counter: 0.076,
  curiosity: 0.17,
  tailLag: 0.50,
  crestLag: 0.22,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'antler_gore',
  emergentActions: Object.freeze(['antler_display', 'ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

// Core actions validated by CreatureActions.actionNames; `alert` is appended
// automatically via `hearing: 'deer'` and `rest` aliases to `sleep` in runtime wrapper.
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

// Hoof pivot sits at y = 9 voxels (0.099m); black cloven sole rests flat at y = 0.
// Head pivot sits at [0, 109, 46]; muzzle lower-lip contact sits at [0, 102, 63].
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
  coatBase: 0x9c4d24,
  coatWarm: 0xb86231,
  coatRich: 0x7a3818,
  coatDark: 0x5c2912,
  dorsalStripe: 0x38190b,
  bellyCream: 0xf4ead8,
  throatWhite: 0xfaf4e8,
  sikaSpot: 0xfef8ec,
  sikaSpotRing: 0xf0dfbe,
  rumpPatch: 0xfbf7ef,
  rumpBorder: 0x261a16,
  tailTipBlack: 0x1c1716,
  neckChestnut: 0x6f3418,
  muzzleDark: 0x2d1f1a,
  chinWhite: 0xf5ecdc,
  noseBlack: 0x161212,
  eyeDark: 0x110e0e,
  eyeHighlight: 0xf5f7fa,
  eyeIris: 0xf2c248,
  eyeIrisRim: 0xe6b23a,
  eyeRim: 0x4b2a19,
  earInner: 0xebbda9,
  earEdge: 0x381c10,
  legLower: 0x7d4222,
  fetlockDark: 0x3b2316,
  hoofBlack: 0x191615,
  hoofRim: 0x2f2926,
  antlerVelvet: 0x5e4938,
  antlerMid: 0xc2ab8a,
  antlerIvory: 0xf2e9d6,
  gum: 0x7b4a4d,
  palate: 0x673a3f,
  tongue: 0x94555b,
});

function spotHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Slender athletic sika stag trunk profile: high crisp withers (~0.96m), trim waist, rounded croup.
const trunkProfile = axialProfile([
  [-29, 47.4, 2.5, 2.4],
  [-25, 48.8, 6.0, 5.8],
  [-20, 49.4, 8.6, 7.9],
  [-13, 48.6, 8.8, 8.0],
  [-6, 47.6, 7.9, 7.2],
  [2, 47.8, 8.3, 8.0],
  [10, 49.4, 9.4, 9.4],
  [18, 51.0, 9.5, 10.2],
  [23, 52.4, 8.2, 9.0],
  [27, 54.0, 5.9, 6.8],
  [30, 55.6, 3.6, 4.2],
]);

// Graceful upright-sweeping stag neck profile from withers to occiput.
const neckProfile = axialProfile([
  [13, 49.8, 6.6, 7.2],
  [19, 53.0, 6.1, 6.8],
  [23, 57.8, 5.4, 6.0],
  [27, 63.6, 4.8, 5.4],
  [31, 69.8, 4.4, 4.9],
  [35, 75.6, 4.2, 4.6],
  [38, 79.6, 4.6, 4.8],
]);

// Refined sika head & tapered muzzle profile (+Z toward dark nose).
const headProfile = axialProfile([
  [29, 76.2, 4.2, 4.4],
  [33, 79.0, 5.2, 5.4],
  [37, 79.2, 6.6, 6.8],
  [41, 78.4, 6.8, 7.0],
  [45, 77.4, 6.1, 6.5],
  [49, 76.4, 5.3, 5.9],
  [53, 75.4, 4.6, 5.1],
  [57, 74.6, 3.8, 4.2],
  [60, 74.2, 2.9, 3.1],
  [62, 74.0, 2.1, 2.1],
]);

// Short sika tail profile (-Z backward, white underside with dark dorsal tip).
const tailProfile = axialProfile([
  [-37, 45.6, 1.4, 1.4],
  [-34, 47.0, 2.4, 2.5],
  [-30, 48.6, 3.1, 3.3],
  [-25, 49.4, 3.4, 3.6],
  [-19, 49.4, 3.4, 3.6],
]);

// Dense, crisp longitudinal sika spot rows along the upper back and flanks.
function sikaSpotLevel(x, y, z) {
  if (Math.abs(x) < 2.5 || y < 44 || z < -23 || z > 19) return 0;
  const rowSpacingY = 3.5;
  const colSpacingZ = 3.8;
  const row = Math.round(y / rowSpacingY);
  const col = Math.round(z / colSpacingZ);
  const centerZ = col * colSpacingZ + ((row & 1) ? 1.9 : 0);
  const centerY = row * rowSpacingY;
  const dz = z - centerZ;
  const dy = y - centerY;
  const r2 = dz * dz + dy * dy;
  if (r2 > 2.15) return 0;
  const h = spotHash(x >= 0 ? 3 : 1, row + 17, col + 53);
  if (h < 0.20) return 0;
  return r2 <= 1.25 ? 2 : 1;
}

// Iconic heart-shaped white rump mirror framed by a dark upper-side border.
function rumpHeartZone(z, v, u) {
  if (z > -20) return 0;
  const ax = Math.abs(u);
  const heartTop = 0.44 - Math.pow(ax - 0.34, 2) * 1.45;
  const inside = ax < 0.78 && v < heartTop && v > -0.58 + ax * 0.45;
  if (!inside) return 0;
  const nearEdge = ax > 0.65 || v > heartTop - 0.14;
  return nearEdge ? 2 : 1;
}

function shadeBody(x, y, z, v, u) {
  const rump = rumpHeartZone(z, v, u);
  if (rump === 1) return PALETTE.rumpPatch;
  if (rump === 2) return PALETTE.rumpBorder;
  if (v < -0.50) return PALETTE.bellyCream;
  if (v < -0.32 && Math.abs(u) < 0.68) return PALETTE.coatWarm;
  if (v > 0.78 && Math.abs(u) < 0.24) return PALETTE.dorsalStripe;
  if (Math.abs(u) > 0.44 && v > -0.10 && v < 0.76) {
    const sp = sikaSpotLevel(x, y, z);
    if (sp === 2) return PALETTE.sikaSpot;
    if (sp === 1) return PALETTE.sikaSpotRing;
  }
  const n = spotHash(x + 9, y + 17, z + 31);
  if (v > 0.34 && n > 0.64) return PALETTE.coatRich;
  if (n < 0.32) return PALETTE.coatWarm;
  return PALETTE.coatBase;
}

function shadeNeck(x, y, z, v, u) {
  if (v < -0.44 && Math.abs(u) < 0.56) {
    return z >= 26 ? PALETTE.throatWhite : PALETTE.bellyCream;
  }
  if (v > 0.74 && Math.abs(u) < 0.28) return PALETTE.dorsalStripe;
  const n = spotHash(x + 13, y + 7, z + 19);
  if (z < 26 && v < 0.24 && n > 0.52) return PALETTE.neckChestnut;
  return n < 0.34 ? PALETTE.coatWarm : n > 0.74 ? PALETTE.coatRich : PALETTE.coatBase;
}

function shadeHead(_x, _y, z, v, u) {
  if (z >= 60 && v > -0.18) return PALETTE.noseBlack;
  if (z >= 55 && v < 0.24) return v < -0.38 ? PALETTE.chinWhite : PALETTE.muzzleDark;
  if (z >= 37 && z <= 48 && v < -0.24 && Math.abs(u) > 0.54) return PALETTE.bellyCream;
  if (v > 0.74 && Math.abs(u) < 0.32 && z <= 49) return PALETTE.dorsalStripe;
  return v > 0.26 ? PALETTE.coatBase : PALETTE.coatWarm;
}

function sculptStagAntlers(draw, side) {
  const s = side;
  // Velvet-rimmed pedicle burr
  draw.rod(
    [
      [s * 2.5, 84.8, 38.5, 1.6],
      [s * 3.1, 86.6, 38.2, 1.35],
    ],
    PALETTE.antlerVelvet,
  );
  // Sweeping main beam with graceful lyre-like sika curve
  draw.rod(
    [
      [s * 3.1, 86.6, 38.2, 1.25],
      [s * 5.2, 91.2, 36.8, 1.12],
      [s * 8.2, 97.2, 34.8, 1.00],
      [s * 10.6, 103.8, 34.0, 0.86],
      [s * 11.4, 110.2, 36.0, 0.72],
    ],
    PALETTE.antlerVelvet,
  );
  draw.rod(
    [
      [s * 6.8, 94.4, 35.6, 0.98],
      [s * 10.6, 103.8, 34.0, 0.84],
      [s * 11.4, 110.2, 36.0, 0.70],
      [s * 10.6, 115.6, 38.2, 0.54],
    ],
    PALETTE.antlerMid,
  );
  // Polished ivory upper crown tip
  draw.rod(
    [
      [s * 11.1, 111.8, 36.8, 0.64],
      [s * 10.2, 117.2, 39.2, 0.48],
    ],
    PALETTE.antlerIvory,
  );
  // Prominent forward-sweeping brow tine
  draw.rod(
    [
      [s * 5.4, 91.8, 36.6, 0.90],
      [s * 6.4, 94.8, 40.8, 0.74],
      [s * 6.0, 98.4, 44.6, 0.54],
    ],
    PALETTE.antlerMid,
  );
  draw.rod(
    [
      [s * 6.2, 96.8, 43.0, 0.58],
      [s * 5.8, 99.6, 45.8, 0.46],
    ],
    PALETTE.antlerIvory,
  );
  // Inner mid trez tine
  draw.rod(
    [
      [s * 9.4, 100.4, 34.4, 0.80],
      [s * 8.0, 105.6, 38.2, 0.64],
      [s * 7.2, 109.8, 40.6, 0.50],
    ],
    PALETTE.antlerIvory,
  );
  // Outer posterior crown fork tine
  draw.rod(
    [
      [s * 10.4, 103.4, 34.0, 0.82],
      [s * 13.8, 108.4, 31.6, 0.66],
      [s * 15.2, 112.8, 30.6, 0.50],
    ],
    PALETTE.antlerIvory,
  );
}

function sculptSlenderBlackHoof(draw, cx, cz) {
  // Slender dark fetlock & pastern anchored at pivot y = 7
  draw.rod(
    [
      [cx, 9.6, cz, 2.1],
      [cx, 7.0, cz + 0.2, 1.9],
      [cx, 4.4, cz + 0.8, 1.85],
      [cx, 2.6, cz + 1.3, 1.95],
    ],
    PALETTE.fetlockDark,
  );
  // Delicate jet-black cloven hoof resting flat at y = 0
  for (let y = 0; y <= 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        if (dx === 0 && dz >= 2 && y <= 1) continue;
        if (Math.abs(dx) === 2 && (dz === -1 || dz === 3)) continue;
        const c = (y === 2 || dz === -1) ? PALETTE.hoofRim : PALETTE.hoofBlack;
        draw.point(cx + dx, y, cz + dz, c);
      }
    }
  }
  // Small rear dewclaws
  draw.point(cx - 1, 4, cz - 1, PALETTE.hoofRim);
  draw.point(cx + 1, 4, cz - 1, PALETTE.hoofRim);
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applySikaAntlerGore(joints, t, clip, params) {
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
      set('neck_0', 0.5 * load + 0.7 * force, null, null);
      set('neck_1', 0.46 * load + 0.62 * force, null, null);
      set('head', 0.38 * load + 0.54 * force, 0.1 * (force - load), null);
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

function wrapSikaHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);

  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  handle.variants = Object.freeze({ ...(handle.variants ?? {}), attack: 'attack_charge' });
  handle.animate = function animateSikaDeer(t, clip = 'idle', params) {
    const resolved = clip === 'rest' ? 'sleep' : clip === 'attack' ? 'attack_charge' : clip;
    const out = baseAnimate(t, resolved, params);
    if (out !== false) applySikaAntlerGore(handle.joints, t, resolved, params);
    return out;
  };
  handle.bindMotion = function bindSikaDeerMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateSikaDeer(t, clip = 'idle', params) {
      const resolved = clip === 'rest' ? 'sleep' : clip === 'attack' ? 'attack_charge' : clip;
      const out = baseUpdate(t, resolved, params);
      if (out !== false) applySikaAntlerGore(driver.handle?.joints, t, resolved, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const vs = VOXEL_SIZE_M;
  const r = rig(ITEM_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: { ...motionProfile, attackStyle: 'hoof_kick' },
    availableActions,
    limits: JOINT_LIMITS,
  });

  const russet = 0x8e4b22;
  const russetBright = 0xae6532;
  const russetDark = 0x5c3015;
  const bellyPale = 0xebdfd0;
  const spotIvory = 0xf7f2e7;
  const stripe = 0x3b2010;
  const hoof = 0x1a1715;
  const antlerBase = 0xa99272;
  const antlerTip = 0xe5d7bd;

  const buckProfile = anatomicalProfile([
    { z: -42, cy: 77, rx: 5.5, ryTop: 8.0, ryBot: 8.5, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0 },
    { z: -33, cy: 78, rx: 13.8, ryTop: 17.0, ryBot: 19.0, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0 },
    { z: -2, cy: 76, rx: 14.4, ryTop: 17.5, ryBot: 20.0, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.36, croupGroove: 0 },
    { z: 9, cy: 75, rx: 14.6, ryTop: 19.0, ryBot: 21.0, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.42, croupGroove: 0 },
    { z: 26, cy: 77, rx: 13.2, ryTop: 21.2, ryBot: 20.2, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.22, croupGroove: 0 },
    { z: 36, cy: 77, rx: 8.0, ryTop: 12.3, ryBot: 13.7, ...ANATOMY_STATIONS.chest_keel, croupGroove: 0 },
  ]);

  const buckSpots = [
    [-25, 83, 9], [-18, 86, 10], [-11, 84, 12], [-3, 86, 12], [5, 85, 11], [13, 84, 11],
    [-30, 77, 10], [-22, 77, 13], [-14, 76, 13], [-5, 76, 14], [4, 77, 14], [12, 76, 13], [20, 79, 12],
    [-16, 70, 12], [-7, 70, 13], [2, 69, 13], [11, 70, 12],
  ];

  const buckShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    if (z <= -35 && y >= 68 && y <= 84 && ax <= 6) return { color: spotIvory, mat: 'fur' };
    if (vNorm > 0.76 && ax <= 1.8) return { color: stripe, mat: 'fur' };
    if (vNorm < -0.50) return { color: bellyPale, mat: 'fur' };
    for (const [sz, sy, minX] of buckSpots) {
      if (ax >= minX - 2.3 && Math.hypot(z - sz, y - sy) <= 2.0) {
        return { color: spotIvory, mat: 'fur' };
      }
    }
    const flow = coatFlowRelief(x, y, z, 0.52, 0.14, 41);
    if (flow > 0.24) return { color: russetBright, mat: 'fur' };
    if (flow < -0.24) return { color: russetDark, mat: 'fur' };
    return { color: russet, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(r);
  const HEAD_PIVOT = [0, 109, 46];
  const EYE_X_ABS = 4.9;
  const EYE_Y = 110;
  const EYE_Z = 52;

  bone('torso', 'root', [0, 76, 0], [-20, 50, -50], [20, 104, 44], ({ loft }) => {
    loft(buckProfile, -42, 36, buckShade, {
      capStart: true,
      capEnd: true,
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.34, 0.20, 43),
      maxReliefPad: 1,
    });
  });

  // Proud thick buck neck deeply socketed into chest/withers (parallel-transport, zero z-slice thinning)
  bone('neck_0', 'torso', [0, 79, 26], [-14, 59, 13], [14, 115, 52], ({ sweep }) => {
    sweep([
      { x: 0, y: 79, z: 18, rx: 11.6, ryTop: 16.0, ryBot: 15.2, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 83, z: 26, rx: 9.2, ryTop: 12.6, ryBot: 12.0, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 92, z: 33, rx: 7.2, ryTop: 9.6, ryBot: 9.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 101, z: 40, rx: 5.8, ryTop: 7.4, ryBot: 6.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 109, z: 46, rx: 4.9, ryTop: 6.0, ryBot: 5.6, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => ({
      color: vNorm < -0.45 ? bellyPale : (vNorm > 0.72 ? stripe : (y < 94 ? russetDark : russet)),
      mat: 'fur',
    }), {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.50, color: { color: russetDark, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.36, color: { color: russetDark, mat: 'fur' } },
    });
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 96, 42], [10, 121, 67], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 109, z: 45, rx: 5.3, ryTop: 5.8, ryBot: 5.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 108, z: 51, rx: 5.4, ryTop: 5.9, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 105, z: 58, rx: 3.7, ryTop: 4.1, ryBot: 3.7, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 103, z: 63, rx: 2.7, ryTop: 2.9, ryBot: 2.6, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => ({
      color: z >= 62 ? 0x201916 : (vNorm < -0.42 ? bellyPale : (vNorm > 0.62 ? russetDark : russet)),
      mat: z >= 62 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
    sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: HEAD_PIVOT,
      voxelSize: vs,
      eyeXAbs: 5,
      eyeY: EYE_Y,
      eyeZ: EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: 0x824c1e,
      irisBrightHex: 0xd09242,
      pupilHex: 0x101114,
      scleraHex: 0xe4ddd2,
      catchlightHex: 0xf7faff,
      eyelidHex: russetDark,
      browHex: stripe,
      nocturnal: false,
    });
    // Guarantee strict front-facing L/R mirror symmetry under LOD0 and lodStep=2 downsampling
    for (const s of [-1, 1]) {
      for (let z = EYE_Z - 1; z <= EYE_Z + 1; z++) {
        point(s * 4, EYE_Y, z, 0x101114, 'eye_cornea');
        point(s * 4, EYE_Y + 1, z, 0x101114, 'eye_cornea');
      }
      point(s * 4, EYE_Y - 1, EYE_Z + 1, 0x824c1e, 'eye_cornea');
    }
    builtSockets = EYE_SOCKETS;
  });

  bone('jaw', 'head', [0, 104, 50], [-5, 98, 48], [5, 106, 64], ({ sweep }) => {
    sweep([
      { x: 0, y: 104.2, z: 49, rx: 3.6, ryTop: 1.9, ryBot: 2.3 },
      { x: 0, y: 102.6, z: 56, rx: 2.7, ryTop: 1.5, ryBot: 1.8 },
      { x: 0, y: 101.4, z: 62, rx: 2.1, ryTop: 1.3, ryBot: 1.5 },
    ], (x, y, z) => ({ color: z >= 60 ? 0x201916 : bellyPale, mat: z >= 60 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // Alert ears + full 6-point swept buck antlers
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.0, 113, 46], [s < 0 ? -13 : 2, 111, 41], [s < 0 ? -2 : 13, 125, 49], ({ sweep }) => {
      sweep([
        { x: s * 4.0, y: 112, z: 46, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
        { x: s * 7.0, y: 117, z: 45, rx: 2.0, ryTop: 1.7, ryBot: 1.5 },
        { x: s * 9.0, y: 122, z: 44, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y, z) => ({ color: z > 45.2 ? bellyPale : russetDark, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
    bone(`antler_${tag}`, 'head', [s * 2.4, 115, 49], [s < 0 ? -22 : 0, 113, 34], [s < 0 ? 0 : 22, 146, 58], ({ sweep }) => {
      sweep([
        { x: s * 2.4, y: 114, z: 49, rx: 1.2, ryTop: 1.2, ryBot: 1.2 },
        { x: s * 6.5, y: 122, z: 45, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
        { x: s * 10.5, y: 132, z: 43, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
        { x: s * 12.2, y: 141, z: 46, rx: 0.7, ryTop: 0.7, ryBot: 0.7 },
      ], (x, y) => ({ color: y > 136 ? antlerTip : antlerBase, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      // Brow tine
      sweep([
        { x: s * 5.2, y: 120, z: 46, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
        { x: s * 6.8, y: 125, z: 53, rx: 0.6, ryTop: 0.6, ryBot: 0.6 },
      ], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      // Bez tine
      sweep([
        { x: s * 8.6, y: 127, z: 44, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
        { x: s * 12.2, y: 132, z: 49, rx: 0.6, ryTop: 0.6, ryBot: 0.6 },
      ], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      // Rear royal fork
      sweep([
        { x: s * 10.4, y: 132, z: 43, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
        { x: s * 15.0, y: 138, z: 40, rx: 0.6, ryTop: 0.6, ryBot: 0.6 },
      ], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 79, -41], [-5, 62, -50], [5, 83, -38], ({ sweep }) => {
    sweep([
      { x: 0, y: 79, z: -40, rx: 2.3, ryTop: 2.3, ryBot: 2.3 },
      { x: 0, y: 71, z: -45, rx: 2.6, ryTop: 2.2, ryBot: 2.5 },
      { x: 0, y: 65, z: -46, rx: 1.9, ryTop: 1.6, ryBot: 1.8 },
    ], (x, y, z) => ({ color: z > -43.5 ? spotIvory : stripe, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // 4 Articulated limbs matching motionFit 3-segment chains (grounded flush at y=0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 8.2;
    const hx = s * 8.4;
    bone(`leg_F${side}_upper`, 'torso', [fx, 64, 25], [fx - 9, 24, 15], [fx + 9, 80, 35], ({ limb }) => {
      limb([
        { x: fx, y: 76, z: 23, rxLat: 4.8, rxMed: 5.0, rFront: 6.4, rBack: 6.0 },
        { x: fx, y: 58, z: 25, rxLat: 4.3, rxMed: 4.3, rFront: 5.4, rBack: 5.6 },
        { x: fx, y: 40, z: 24, rxLat: 3.7, rxMed: 3.6, rFront: 4.2, rBack: 4.6 },
        { x: fx, y: 26, z: 25, rxLat: 3.4, rxMed: 3.3, rFront: 3.6, rBack: 3.8 },
      ], (x, y, z, vNorm) => (y < 36 ? { color: 0x5c3015, mat: 'fur' } : buckShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 28, 25], [fx - 8, 7, 17], [fx + 8, 32, 34], ({ limb }) => {
      limb([
        { x: fx, y: 29, z: 25, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 3.8 },
        { x: fx, y: 18, z: 25, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4000000000000004 },
        { x: fx, y: 9, z: 25.5, rxLat: 3.4000000000000004, rxMed: 3.4000000000000004, rFront: 3.4000000000000004, rBack: 3.6 },
      ], () => ({ color: 0x5c3015, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 9, 25.5], [fx - 8, 0, 18], [fx + 8, 12, 34], ({ hoof }) => {
      hoof({
        cx: fx,
        cz: 25.5,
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
          pastern: 0x5c3015,
          coronet: 0x35281f,
          hoofRim: 0x2a221d,
          hoofMid: 0x1a1715,
          hoofDark: 0x141210,
          
          fetlockHair: 0x5c3015,
        },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 68, -25], [hx - 10, 24, -44], [hx + 10, 86, -14], ({ limb }) => {
      limb([
        { x: hx, y: 78, z: -24, rxLat: 5.5, rxMed: 5.7, rFront: 7.6, rBack: 7.2 },
        { x: hx, y: 60, z: -28, rxLat: 4.8, rxMed: 4.8, rFront: 6.2, rBack: 6.2 },
        { x: hx, y: 42, z: -34, rxLat: 4.0, rxMed: 3.8, rFront: 4.6, rBack: 5.2 },
        { x: hx, y: 27, z: -31, rxLat: 3.4, rxMed: 3.3, rFront: 3.7, rBack: 3.9 },
      ], (x, y, z, vNorm) => (y < 36 ? { color: 0x5c3015, mat: 'fur' } : buckShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 29, -31], [hx - 8, 7, -38], [hx + 8, 33, -21], ({ limb }) => {
      limb([
        { x: hx, y: 30, z: -31, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 4.0 },
        { x: hx, y: 18, z: -29.5, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4000000000000004 },
        { x: hx, y: 9, z: -28.8, rxLat: 3.4000000000000004, rxMed: 3.4000000000000004, rFront: 3.4000000000000004, rBack: 3.6 },
      ], () => ({ color: 0x5c3015, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 9, -28.8], [hx - 8, 0, -37], [hx + 8, 12, -20], ({ hoof }) => {
      hoof({
        cx: hx,
        cz: -28.8,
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
          pastern: 0x5c3015,
          coronet: 0x35281f,
          hoofRim: 0x2a221d,
          hoofMid: 0x1a1715,
          hoofDark: 0x141210,
          
          fetlockHair: 0x5c3015,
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


function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.25, y: 0, z: -0.76 }),
  max: Object.freeze({ x: 0.25, y: 1.78, z: 0.76 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.34,
  height: 1.22,
  center: Object.freeze({ x: 0, y: 0.61, z: 0 }),
});

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '林间梅花鹿',
    nameEn: 'Forest Sika Deer',
    lore: '身披深栗琥珀夏毛与密集象牙白梅花斑的林间雄鹿，臀生雪白心形镜斑与黑尖短尾，头顶多叉象牙微绒鹿角，听声先竖耳回望，警觉轻跃穿林。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'sika_deer', 'stag', 'woodland'],
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.50,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '林间梅花鹿',
  nameEn: 'Forest Sika Deer',
  lore: '身披深栗琥珀夏毛与密集象牙白梅花斑的林间雄鹿，臀生雪白心形镜斑与黑尖短尾，头顶多叉象牙微绒鹿角，听声先竖耳回望，警觉轻跃穿林。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'medium_herd_predator',
    'terrestrial',
    'sika_deer',
    'stag',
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
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.50,
    withersHeightM: 0.96,
    shoulderHeightM: 0.96,
    crownHeightM: 1.76,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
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
