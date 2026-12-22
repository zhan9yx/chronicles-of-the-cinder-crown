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
        -0.09,
        -0.015,
        0.09
      ],
      "max": [
        -0.06,
        0.075,
        0.15
      ]
    },
    "center": [
      -0.075,
      0.03,
      0.12
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.015,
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
        0.075,
        -0.015,
        0.09
      ],
      "max": [
        0.105,
        0.075,
        0.15
      ]
    },
    "center": [
      0.09,
      0.03,
      0.12
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.015,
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
export const VOXEL_SIZE_M = 0.015;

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
  bendSign: 1,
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

// Hoof pivot sits at y = 7 voxels (0.105m); black cloven sole rests flat at y = 0.
// Head pivot sits at [0, 79, 37]; muzzle lower-lip contact sits at [0, 72.5, 60.5].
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
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 76, 39],
    lip: (z) => Math.round(77.2 - Math.max(0, z - 39) * 0.13),
    tip: 61,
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
    if ((c === PALETTE.gum || c === PALETTE.palate) && (isOuterLip(x, z) || z >= 57)) {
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
    if ((c === PALETTE.gum || c === PALETTE.tongue) && (isOuterLip(x, z) || depth <= 1.2 || z >= 57)) {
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
      neck_0: { rx: [-0.40, 0.76], bend: 0.80 },
      neck_1: { rx: [-0.40, 0.72], bend: 0.76 },
      head: { rx: [-0.40, 0.62], bend: 0.66 },
      jaw: { rx: [0, 0.42] },
    },
  });
  const { part, eyeClear, eyeBox } = createEyeSculptor(model);

  // 1. Pelvis / Hindquarters with white heart-shaped rump mirror
  part('pelvis', 'root', [0, 47, -13], [-13, 36, -31], [13, 61, 4], (draw) => {
    draw.loft(trunkProfile, -29, 2, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.2, 47.6, -16.5, 4.7],
          [s * 7.4, 46.2, -16.5, 3.9],
        ],
        PALETTE.coatBase,
      );
    }
  });

  // 2. Torso / Ribcage and High Withers (~0.96m)
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 47, -2], [-13, 35, -12], [13, 66, 31], (draw) => {
    draw.loft(trunkProfile, -2, 29, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.coatDark);
    draw.rod(
      [
        [0, 58.0, 12.0, 4.1],
        [0, 60.2, 18.0, 4.3],
        [0, 59.0, 23.0, 3.7],
      ],
      PALETTE.coatDark,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.2, 47.8, 16.5, 4.7],
          [s * 7.4, 46.4, 16.5, 3.9],
        ],
        PALETTE.coatBase,
      );
    }
  });

  // 3. Black-Tipped Short Sika Tail over White Underside
  const tailPlug = loftSocketPlug(tailProfile, -26, 1, 0.42, 2);
  part('tail_0', 'pelvis', [0, 49, -26], [-6, 42, -38], [6, 55, -18], (draw) => {
    draw.loft(tailProfile, -37, -25, (_x, _y, z, v) => {
      if (z <= -34) return v > -0.10 ? PALETTE.tailTipBlack : PALETTE.rumpPatch;
      if (v < 0.08) return PALETTE.rumpPatch;
      return v > 0.45 ? PALETTE.tailTipBlack : PALETTE.coatDark;
    });
    tailPlug.draw(draw.loft, PALETTE.coatDark);
  });

  // 4. Lower Neck (`neck_0`, positioned for full zero-residual grass reach)
  const neck0Plug = loftSocketPlug(neckProfile, 23, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 52, 23], [-8, 43, 13], [8, 74, 33], (draw) => {
    draw.loft(neckProfile, 22, 31, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.neckChestnut);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 31, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 68, 31], [-8, 57, 22], [8, 84, 41], (draw) => {
    draw.loft(neckProfile, 30, 38, shadeNeck);
    neck1Plug.draw(draw.loft, PALETTE.coatBase);
  });

  // 6. Stag Head (cranium, eyes, dark muzzle, upper oral cavity, multi-tine antlers)
  const headPlug = loftSocketPlug(headProfile, 37, -1, 0.44, 2);
  part('head', 'neck_1', [0, 79, 37], [-17, 68, 28], [17, 120, 64], (draw) => {
    draw.loft(headProfile, 34, 62, shadeUpperMouth);
    draw.point(0, 81, 52, PALETTE.coatBase);
    for (let z = 50; z <= 62; z++) eyeClear(0, 74, z);
    headPlug.draw(draw.loft, PALETTE.coatBase);
    draw.rod([[-6.2, 76.2, 37.5, 3.9], [6.2, 76.2, 37.5, 3.9]], PALETTE.coatBase);

    for (const s of [-1, 1]) {
      eyeBox(s * 5, 82, 43, s * 6, 83, 46, PALETTE.eyeRim, 'eyelid_skin');
      eyeBox(s * 5, 78, 43, s * 6, 79, 46, PALETTE.eyeRim, 'eyelid_skin');
      eyeBox(s * 5, 80, 43, s * 6, 81, 45, (x, y, z) => {
        if (y === 81 && z === 45) return PALETTE.eyeHighlight;
        if (y === 80 && z === 44) return PALETTE.eyeDark;
        return y === 81 ? PALETTE.eyeIris : PALETTE.eyeIrisRim;
      }, 'eye_cornea');
    }

    sculptStagAntlers(draw, -1);
    sculptStagAntlers(draw, 1);
  });

  // 7. Articulated Lower Jaw with closed fur-lined lip edge and interior hinge plug
  part('jaw', 'head', [0, 76, 39], [-10, 67, 34], [10, 81, 62], (draw) => {
    draw.loft(headProfile, 38, 61, shadeLowerMouth);
    draw.rod([[-2.4, 76, 39, 1.8], [2.4, 76, 39, 1.8]], PALETTE.coatDark);
  });

  // 8 & 9. Alert Tall Leaf-Shaped Deer Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -17 : 2;
    const xHi = s < 0 ? -2 : 17;
    part(name, 'head', [s * 5, 84, 36], [xLo, 80, 31], [xHi, 102, 41], (draw) => {
      draw.rod(
        [
          [s * 3.4, 82.6, 36.4, 2.4],
          [s * 5.8, 85.0, 36.0, 2.3],
          [s * 9.0, 89.8, 35.4, 2.3],
          [s * 12.0, 94.6, 35.0, 1.7],
          [s * 13.8, 98.2, 35.0, 1.0],
        ],
        PALETTE.coatBase,
      );
      draw.rod(
        [
          [s * 6.6, 86.6, 36.6, 1.3],
          [s * 9.2, 90.6, 36.4, 1.4],
          [s * 11.4, 94.2, 36.0, 1.0],
        ],
        PALETTE.earInner,
      );
      draw.point(s * 13, 97, 35, PALETTE.earEdge);
      draw.point(s * 14, 98, 35, PALETTE.earEdge);
    });
  }

  // 10-15. Slender Forelegs: Upper -> Lower Cannon (y >= 7) -> Black Cloven Hoof (y = 0)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 7;
    const cz = 16;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 45, cz], [cx - 5, 24, cz - 6], [cx + 5, 51, cz + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 48.0, cz, 3.7],
          [cx, 43.2, cz + 0.4, 3.3],
          [cx, 34.4, cz - 0.5, 2.6],
          [cx, 26.4, cz, 2.3],
        ],
        PALETTE.coatBase,
      );
    });

    part(lowerName, upperName, [cx, 26, cz], [cx - 4, 7, cz - 4], [cx + 4, 30, cz + 4], (draw) => {
      draw.rod(
        [
          [cx, 28.4, cz, 2.4],
          [cx, 23.0, cz, 2.05],
          [cx, 15.0, cz - 0.2, 1.85],
          [cx, 8.6, cz, 1.95],
        ],
        PALETTE.legLower,
      );
    });

    part(hoofName, lowerName, [cx, 7, cz], [cx - 4, 0, cz - 4], [cx + 4, 12, cz + 6], (draw) => {
      sculptSlenderBlackHoof(draw, cx, cz);
    });
  }

  // 16-21. Slender Hindlegs: Muscular Thigh -> Hock & Cannon (y >= 7) -> Black Cloven Hoof
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 7;
    const hipZ = -16;
    const hockZ = -20;
    const hoofZ = -17;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 45, hipZ], [cx - 5, 26, hockZ - 5], [cx + 5, 51, hipZ + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 48.0, hipZ, 4.2],
          [cx, 42.8, hipZ + 0.6, 3.7],
          [cx, 35.6, hipZ - 1.5, 3.0],
          [cx, 28.4, hockZ, 2.5],
        ],
        PALETTE.coatBase,
      );
    });

    part(lowerName, upperName, [cx, 28, hockZ], [cx - 4, 7, hockZ - 4], [cx + 4, 32, hoofZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 30.4, hockZ + 0.6, 2.5],
          [cx, 25.6, hockZ - 0.4, 2.2],
          [cx, 16.0, hoofZ - 0.8, 1.9],
          [cx, 8.6, hoofZ, 1.95],
        ],
        PALETTE.legLower,
      );
    });

    part(hoofName, lowerName, [cx, 7, hoofZ], [cx - 4, 0, hoofZ - 4], [cx + 4, 12, hoofZ + 6], (draw) => {
      sculptSlenderBlackHoof(draw, cx, hoofZ);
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
  return wrapSikaHandle(handle);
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
