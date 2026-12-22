/**
 * @file src/content/packs/pets/p3f_pack_grey_donkey.js
 * Session 5 Phase 3 - Wave P3F17 - Seat neon02
 *
 * Asset: `c5_pet_pack_grey_donkey`
 * Pack: `pack_c2_pets_companions`
 * Name: 驮运灰驴 / Pack Grey Donkey
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted hardy pack donkey (`axialProfile`, `sculptor`, `loftSocketPlug`) with
 *   blue-grey short coat, classic dark-grey dorsal stripe and shoulder cross, pale mealy muzzle
 *   and underbelly, upright stiff short mane, tall black-tipped donkey ears (`ear_L/R`), wooden
 *   pack-frame canvas saddle with twin leather saddlebags and brass buckles (`metallic_forged`),
 *   and 3-segment hanging tufted tail (`tail_0 -> tail_1 -> tail_2`).
 * - Full herbivore oral cavity, tongue & incisors/molars via `oralSculpt` (`oral: mouth.meta`).
 * - Four sturdy 3-segment equine legs ending in dark hard hooves
 *   (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at `y = 0` on both LOD0 and
 *   LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'ungulate'`),
 *   with generous neck/head pitch so `graze` lowers the muzzle to crop grass.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Medium",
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
      eyelidHex: "#544438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8b654",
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
        -0.058,
        0.029,
        0.1015
      ],
      "max": [
        -0.0435,
        0.058,
        0.1305
      ]
    },
    "center": [
      -0.05075,
      0.0435,
      0.116
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0145,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#7a746e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.058,
        0.029,
        0.1015
      ],
      "max": [
        0.0725,
        0.058,
        0.1305
      ]
    },
    "center": [
      0.06525,
      0.0435,
      0.116
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0145,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#7a746e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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


export const ASSET_ID = 'c5_pet_pack_grey_donkey';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0145;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'graze',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "HorizontalRect",
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: "warm_amber",
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.058, 0.029, 0.1015]),
      max: Object.freeze([-0.0435, 0.058, 0.1305]),
    }),
    center: Object.freeze([-0.05075, 0.0435, 0.116]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0145,
    pupilShape: 'HorizontalRect',
    irisHex: '#2a221c',
    eyelidHex: '#7a746e',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.058, 0.029, 0.1015]),
      max: Object.freeze([0.0725, 0.058, 0.1305]),
    }),
    center: Object.freeze([0.06525, 0.0435, 0.116]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0145,
    pupilShape: 'HorizontalRect',
    irisHex: '#2a221c',
    eyelidHex: '#7a746e',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "hoof_kick",
  emergentActions: Object.freeze(["hoof_paw_ground", "dust_bathe", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,

  archetype: 'quadruped',
  strideHz: 1.62,
  sway: 0.048,
  lateral: 0.028,
  counter: 0.042,
  tailLag: 0.7,
  crestLag: 0.28,
  breathHz: 0.4,
  breath: 0.012,
  curiosity: 0.36,
  idle: 'forage',
  windup: 0.32,
  strike: 0.15,
  recovery: 0.4,
  availableActions: AVAILABLE_ACTIONS,
});

// Hardy blue-grey donkey & wooden canvas pack-saddle palette (never 0)
const PAL = Object.freeze({
  coatLight: 0x959a9f,
  coatGrey: 0x80858a,
  coatMid: 0x6e7378,
  coatDark: 0x565b60,
  stripeDark: 0x35383c,
  maneDark: 0x26282c,
  bellyPale: 0xd4d6d8,
  bellyWarm: 0xbec2c6,
  muzzlePale: 0xdfe0de,
  nostrilDark: 0x2b2828,
  earInner: 0xd0cfd0,
  earTipBlack: 0x222428,
  eyeDark: 0x1c1714,
  eyeGlint: 0xfaf7f0,
  hoofDark: 0x262423,
  hoofMid: 0x383432,
  woodFrame: 0x7a5230,
  woodDark: 0x593a20,
  canvasPad: 0xc9b796,
  canvasShade: 0xb09d7b,
  leatherBag: 0x855231,
  leatherDeep: 0x643c22,
  strapDark: 0x452a18,
  brassBuckle: 0xe0b13a,
  toothIvory: 0xf7f2e4,
  throat: 0x451e25,
  palate: 0x914252,
  gum: 0x2e2420,
  tongue: 0xe0788b,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeDonkeyCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Pale belly and inner flanks
  if (v < -0.3) return n > 0.4 ? PAL.bellyPale : PAL.bellyWarm;
  // Classic donkey dark dorsal spine stripe
  if (v > 0.54 && Math.abs(x) <= 1 && z >= -24 && z <= 14) return PAL.stripeDark;
  // Classic donkey shoulder cross bar descending down withers at z = 7..10
  if (z >= 7 && z <= 10 && v > -0.1) return PAL.stripeDark;
  if (v > 0.4) return n > 0.45 ? PAL.coatMid : PAL.coatDark;
  return n > 0.65 ? PAL.coatLight : n > 0.25 ? PAL.coatGrey : PAL.coatMid;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.26], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 1.05], ry: [-0.48, 0.48], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.72], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.48], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.32, 0.36], ry: [-0.36, 0.36], rz: [-0.25, 0.35] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.32, 0.36], ry: [-0.36, 0.36], rz: [-0.35, 0.25] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.42], ry: [-0.48, 0.48], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.45], ry: [-0.52, 0.52], rz: [-0.35, 0.35] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.45, 0.48], ry: [-0.58, 0.58], rz: [-0.38, 0.38] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.7], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.88, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.7], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.88, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.7, 0.74], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.4, 0.9], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.7, 0.74], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.4, 0.9], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Ungulate motionFit: 4 grounded hard-hoof 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Hardy pack donkey axial profile [z, centreY, rx, ry] (-25 to +41)
const DONKEY_PROFILE = axialProfile([
  [-25, 34.0, 5.2, 5.0],
  [-19, 35.8, 10.6, 10.2],
  [-8, 35.6, 11.4, 10.8],
  [5, 36.0, 11.2, 10.6],
  [14, 37.8, 9.2, 9.4],
  [20, 42.8, 6.8, 7.6],
  [25, 47.6, 6.2, 6.4],
  [30, 46.8, 5.6, 5.4],
  [36, 44.2, 4.2, 3.8],
  [41, 42.6, 3.4, 3.2],
]);

// Material-aware bone sculptor for forged brass saddle buckles
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const rod = (nodes, color, mat = 1) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, material: mat, stepsPerSeg: 44 }
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(DONKEY_PROFILE, {
    hinge: [0, 40.2, 31],
    lip: () => 41.2,
    tip: 40,
    baleen: false,
    skin: (x, y, z) => (z >= 35 ? PAL.muzzlePale : shadeDonkeyCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 32, tip: 40 },
    lodStep: 2,
  });
  const _origBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (boneName !== 'head' || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      const lx0 = pivot[0] - origin[0];
      const ly0 = pivot[1] - origin[1];
      const lz0 = pivot[2] - origin[2];
      const stampSem = (wx, wy, wz, col, mat) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, col, mat);
        }
      };
      const clearSem = (wx, wy, wz) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.clear(gx, gy, gz);
        }
      };
      // Option B recessed donkey eye sockets seated 1v inside |x|=5 grey skull contour with flush natural-grey rims
      for (const s of [-1, 1]) {
        for (let oy = -1; oy <= 2; oy++) {
          for (let oz = -1; oz <= 2; oz++) clearSem(s * 6, 49 + oy, 31 + oz);
        }
        for (let oy = 0; oy <= 1; oy++) {
          for (let oz = 0; oz <= 1; oz++) {
            clearSem(s * 5, 49 + oy, 31 + oz);
            stampSem(s * 3, 49 + oy, 31 + oz, 0x111014, 1);
            const isGlint = oy === 1 && oz === 1;
            stampSem(s * 4, 49 + oy, 31 + oz, isGlint ? 0xf5f2ea : 0x2a221c, 'eye_cornea');
          }
          stampSem(s * 4, 49 + oy, 30, 0x111014, 1);
        }
        for (let oz = 0; oz <= 1; oz++) {
          stampSem(s * 4, 51, 31 + oz, PAL.coatGrey, 'eyelid_skin');
          stampSem(s * 5, 51, 31 + oz, PAL.coatGrey, 'eyelid_skin');
          stampSem(s * 4, 48, 31 + oz, PAL.coatMid, 'eyelid_skin');
          stampSem(s * 5, 48, 31 + oz, PAL.coatMid, 'eyelid_skin');
        }
      }
    });
  };


  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(DONKEY_PROFILE, -7, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(DONKEY_PROFILE, 14, -1, 0.34, 2);
  const plugHead = loftSocketPlug(DONKEY_PROFILE, 24, -1, 0.36, 2);

  // 1. PELVIS: Sturdy blue-grey donkey hindquarters with dark dorsal line
  part('pelvis', 'root', [0, 35, -16], [-13, 24, -27], [13, 47, -5], ({ loft }) => {
    loft(DONKEY_PROFILE, -25, -7, (x, y, z, v) => shadeDonkeyCoat(x, y, z, v));
  });

  // 2. TORSO: Hardy torso + shoulder cross + wooden pack-frame canvas saddle & twin leather bags
  partMat('torso', 'pelvis', [0, 36, -7], [-22, 23, -13], [22, 54, 17], ({ point, loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeDonkeyCoat(x, y, z, 0));
    loft(DONKEY_PROFILE, -7, 14, (x, y, z, v) => shadeDonkeyCoat(x, y, z, v));

    // Canvas saddle blanket draped over back & flanks (z = -11..7)
    for (let z = -11; z <= 7; z++) {
      const [cy, rx, ry] = DONKEY_PROFILE(z);
      for (let a = -65; a <= 65; a += 5) {
        const rad = (a * Math.PI) / 180;
        const bx = Math.round(Math.sin(rad) * (rx + 1.0));
        const by = Math.round(cy + Math.cos(rad) * (ry + 1.0));
        const isBorder = z === -11 || z === 7 || Math.abs(a) >= 60;
        point(bx, by, z, isBorder ? PAL.canvasShade : PAL.canvasPad);
      }
    }

    // Dark leather cinch girth strap wrapping tightly under the belly at z = 0..1
    for (let a = 0; a < 44; a++) {
      const ang = (a / 44) * Math.PI * 2;
      const gx = Math.round(Math.cos(ang) * 11.8);
      const gy = Math.round(35.8 + Math.sin(ang) * 11.2);
      point(gx, gy, 0, PAL.strapDark);
      point(gx, gy, 1, PAL.strapDark);
    }

    // Wooden sawbuck pack-frame arches (front z = 4..5, rear z = -9..-8) + side rails
    for (const fz of [-9, 4]) {
      fillBox(point, -9, 45, fz, 9, 48, fz + 1, (x, y) => {
        if (Math.abs(x) > 7 && y === 48) return null;
        return y === 48 ? PAL.woodFrame : PAL.woodDark;
      });
      // Crossed sawbuck horns rising atop the pack frame
      for (const s of [-1, 1]) {
        point(s * 3, 49, fz, PAL.woodFrame);
        point(s * 4, 50, fz, PAL.woodFrame);
        point(s * 3, 49, fz + 1, PAL.woodDark);
        point(s * 4, 50, fz + 1, PAL.woodDark);
      }
    }
    for (const s of [-1, 1]) {
      fillBox(point, s * 10, 44, -9, s * 11, 46, 5, PAL.woodFrame);
    }

    // Rolled canvas bedroll strapped across the top of the wooden pack frame
    fillBox(point, -7, 48, -6, 7, 52, 2, (x, y, z) => {
      const dy = (y - 50) / 2.2;
      const dz = (z + 2) / 4.2;
      if (dy * dy + dz * dz > 1.0) return null;
      if (Math.abs(x) === 4) return PAL.strapDark;
      return y >= 51 ? PAL.canvasPad : PAL.canvasShade;
    });

    // Twin plump leather saddlebags hung on left and right flanks (x = ±12..±20)
    for (const s of [-1, 1]) {
      const bx0 = s < 0 ? -20 : 12;
      const bx1 = s < 0 ? -12 : 20;
      fillBox(point, bx0, 29, -9, bx1, 42, 4, (x, y, z) => {
        const edgeX = (x === bx0 || x === bx1);
        const edgeY = (y === 29 || y === 42);
        const edgeZ = (z === -9 || z === 4);
        if ((edgeX && edgeY) || (edgeY && edgeZ)) return null;
        // Top flap overlap & twin vertical leather buckle straps
        if (y === 39 && Math.abs(x) >= 18) return PAL.strapDark;
        if ((z === -6 || z === 1) && Math.abs(x) >= 19 && y >= 33 && y <= 41) {
          if (y === 35) return [PAL.brassBuckle, 'metallic_forged'];
          return PAL.strapDark;
        }
        return y >= 38 ? PAL.leatherBag : PAL.leatherDeep;
      });
    }
  });

  // 3. NECK_0: Muscular grey neck with stiff upright dark short mane
  part('neck_0', 'torso', [0, 38, 14], [-10, 28, 11], [10, 56, 26], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeDonkeyCoat(x, y, z, 0));
    loft(DONKEY_PROFILE, 14, 24, (x, y, z, v) => shadeDonkeyCoat(x, y, z, v));
    // Upright stiff short donkey mane along dorsal crest
    for (let z = 14; z <= 24; z++) {
      const [cy, , ry] = DONKEY_PROFILE(z);
      const topY = Math.round(cy + ry);
      fillBox(point, -1, topY, z, 1, topY + 3, z, (x, y) => (y >= topY + 2 ? PAL.maneDark : PAL.stripeDark));
    }
  });

  // 4. HEAD: Long gentle donkey head, pale mealy muzzle, dark nostrils, eyes & halter brow
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  part('head', 'neck_0', [0, 47, 24], [-14, 35, 21], [14, 68, 43], ({ point, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeDonkeyCoat(x, y, z, 0));
    loft(DONKEY_PROFILE, 24, 41, (x, y, z, v, u, depth) => {
      if (z >= 34 && z <= 37 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 44 : ax === 1 ? 42 : 41;
        if (y < yRoof) return null;
        if (ax === 0 && y === yRoof) return mouth.meta.palate;
        return z >= 36 ? PAL.muzzlePale : shadeDonkeyCoat(x, y, z, v);
      }
      if (z >= 31) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (isOralCol(oral)) return z >= 36 ? PAL.muzzlePale : shadeDonkeyCoat(x, y, z, v);
      }
      // Characteristic pale mealy donkey muzzle & nostrils
      if (z >= 36) {
        if (z >= 40 && Math.abs(x) === 2 && (y === 43 || y === 44)) return PAL.nostrilDark;
        return PAL.muzzlePale;
      }
      return shadeDonkeyCoat(x, y, z, v);
    });

    // Upper herbivore incisors & molar ridges + interior-only vaulted palate & sealed throat bulkhead
    mouth.dentition({ point }, true);
    for (let z = 34; z <= 37; z++) {
      const coatCol = z >= 36 ? PAL.muzzlePale : PAL.coatGrey;
      point(0, 44, z, mouth.meta.palate);
      point(0, 45, z, coatCol);
      for (const sx of [-1, 1]) point(sx, 42, z, coatCol);
      for (const sx of [-2, 2]) point(sx, 41, z, coatCol);
    }
    for (let z = 31; z <= 32; z++) {
      for (let y = 38; y <= 42; y++) {
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
        point(-3, y, z, PAL.coatDark);
        point(3, y, z, PAL.coatDark);
      }
      for (let x = -2; x <= 2; x++) {
        point(x, 37, z, PAL.coatDark);
        point(x, 43, z, PAL.coatGrey);
      }
    }
    point(-1, 41, 39, PAL.toothIvory);
    point(1, 41, 39, PAL.toothIvory);
    // Iconic tall alert black-tipped donkey ears folded onto head (keeps drawCalls <= 24)
    for (const s of [-1, 1]) {
      for (let h = 0; h <= 15; h++) {
        const t = h / 15;
        const cx = s * (4.8 + t * 6.5);
        const cy = 52 + h;
        const cz = 26 - t * 2.5;
        const halfW = Math.max(1.0, (1.0 - t * 0.65) * 2.4);
        const halfD = Math.max(1.0, (1.0 - t * 0.55) * 1.8);
        const x0 = Math.round(cx - halfW);
        const x1 = Math.round(cx + halfW);
        const z0 = Math.round(cz - halfD);
        const z1 = Math.round(cz + halfD);
        for (let z = z0; z <= z1; z++) {
          for (let x = x0; x <= x1; x++) {
            if (h >= 12) point(x, cy, z, PAL.earTipBlack);
            else if (z >= Math.round(cz) && Math.abs(x - cx) < halfW * 0.6) point(x, cy, z, PAL.earInner);
            else point(x, cy, z, h >= 9 ? PAL.coatDark : PAL.coatGrey);
          }
        }
      }
    }
  });

  // 5. JAW: Articulated lower equine jaw with TMJ hinge pin & interior-only cupped tongue trough
  part('jaw', 'head', [0, 40, 31], [-5, 36, 28], [5, 43, 41], ({ point, rod, loft }) => {
    rod([[-1.2, 40, 31, 2.0], [1.2, 40, 31, 2.0]], PAL.coatDark);
    loft(DONKEY_PROFILE, 30, 40, (x, y, z, v, u, depth) => {
      if (z >= 34 && z <= 37 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = ax === 2 ? 40 : 38;
        if (y > troughY) return null;
        if (ax === 0 && y === 38) return mouth.meta.tongue;
        return y <= 37 ? PAL.coatDark : (z >= 36 ? PAL.muzzlePale : PAL.coatGrey);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? (z >= 36 ? PAL.muzzlePale : PAL.coatGrey) : c;
    });
    for (let z = 34; z <= 37; z++) {
      const lipCol = z >= 36 ? PAL.muzzlePale : PAL.coatGrey;
      for (let x = -2; x <= 2; x++) point(x, 37, z, PAL.coatDark);
      for (const sx of [-2, 2]) {
        for (let y = 38; y <= 40; y++) point(sx, y, z, lipCol);
      }
      for (const sx of [-1, 1]) point(sx, 38, z, lipCol);
      point(0, 38, z, mouth.meta.tongue);
    }
    for (let z = 38; z <= 40; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 37, z, PAL.coatDark);
        point(x, 38, z, PAL.muzzlePale);
      }
    }
    mouth.dentition({ point }, false);
  });

  // 6 & 7. Donkey ears are sculpted onto `head` above to keep draw calls <= 24.

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Hanging donkey tail ending in dark hair tuft
  part('tail_0', 'pelvis', [0, 35, -25], [-4, 26, -30], [4, 38, -23], ({ rod }) => {
    rod(
      [
        [0, 35, -25, 2.2],
        [0, 31, -27.5, 1.8],
        [0, 27, -28.2, 1.6],
      ],
      PAL.coatMid
    );
  });

  part('tail_1', 'tail_0', [0, 27, -28.2], [-3, 18, -31], [3, 29, -26], ({ rod }) => {
    rod(
      [
        [0, 27, -28.2, 1.5],
        [0, 23, -28.5, 1.4],
        [0, 19, -28.5, 1.4],
      ],
      PAL.coatDark
    );
  });

  part('tail_2', 'tail_1', [0, 19, -28.5], [-4, 11, -32], [4, 21, -25], ({ rod }) => {
    rod(
      [
        [0, 19, -28.5, 1.8],
        [0, 15.5, -28.8, 2.5],
        [0, 12.5, -28.8, 1.4],
      ],
      PAL.maneDark
    );
  });

  // 11..22. FOUR STURDY 3-SEGMENT EQUINE LEGS WITH DARK HARD HOOVES STRICTLY FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -7, hipZ: 10, kneeZ: 9, ankleZ: 10, isRear: false },
    { id: 'FR', sx: 7, hipZ: 10, kneeZ: 9, ankleZ: 10, isRear: false },
    { id: 'BL', sx: -7, hipZ: -16, kneeZ: -19, ankleZ: -17, isRear: true },
    { id: 'BR', sx: 7, hipZ: -16, kneeZ: -19, ankleZ: -17, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 5, 14, Math.min(hipZ, kneeZ) - 5];
    const uHi = [sx + 5, 34, Math.max(hipZ, kneeZ) + 5];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 30, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 30, hipZ, isRear ? 4.2 : 3.6],
          [sx, 23, Math.round((hipZ + kneeZ) * 0.5), 3.0],
          [sx, 16, kneeZ, 2.3],
        ],
        (x, y) => (y <= 19 ? PAL.coatMid : PAL.coatGrey)
      );
    });

    const lLo = [sx - 4, 3, Math.min(kneeZ, ankleZ) - 4];
    const lHi = [sx + 4, 18, Math.max(kneeZ, ankleZ) + 4];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 16, kneeZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [sx, 16, kneeZ, 2.2],
          [sx, 10, Math.round((kneeZ + ankleZ) * 0.5), 1.9],
          [sx, 4, ankleZ, 1.9],
        ],
        (x, y) => (y <= 7 ? PAL.coatDark : PAL.coatLight)
      );
    });

    const pLo = [sx - 4, 0, ankleZ - 3];
    const pHi = [sx + 4, 6, ankleZ + 4];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 4, ankleZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [sx, 4, ankleZ, 1.9],
          [sx, 2.5, ankleZ + 0.4, 2.0],
        ],
        PAL.coatDark
      );
      // Hard dark solid equine hooves resting strictly flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        return y === 0 ? PAL.hoofDark : PAL.hoofMid;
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '驮运灰驴',
  nameEn: 'Pack Grey Donkey',
  lore: '耐劳稳健的青灰驮运灰驴，背负木架帆布驮鞍与双侧皮革驮袋，长耳黑尖、步履沉稳，能背负沉重行囊翻越山路。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'companion', 'pack_donkey', 'ungulate', 'saddlebags']),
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
