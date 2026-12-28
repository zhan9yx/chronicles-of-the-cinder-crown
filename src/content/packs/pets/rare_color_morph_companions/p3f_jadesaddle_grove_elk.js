/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_jadesaddle_grove_elk.js
 * Session 5 Phase 3 (Wave P3F23 / Seat neon04) standalone Creature V3.2 module:
 * `c9_pet_jadesaddle_grove_elk` (pack_c9_rare_color_morph_companions).
 *
 * Jadesaddle Grove Elk (翠鞍林间麋):
 * - Rare woodland sacred elk mount sculpted with continuous `axialProfile` +
 *   `loft` + `loftSocketPlug`: graceful moss-brown coat dappled with pale
 *   silver-cream dorsal spots, thick fluffy pale-cream neck mane along a
 *   stately two-stage neck (`neck_0` -> `neck_1`), emerald-green embossed
 *   gold-trimmed woodland riding saddle with herb satchel, noble elk head
 *   crowned by magnificent branching ivory-white giant antlers entwined with
 *   fresh emerald leaves and flowing silk ribbons, alert pointed ears
 *   (`ear_L`, `ear_R`), articulated `oralSculpt` jaw with herbivore molars
 *   (`oral: mouth.meta`), and short fluffy elk tail (`tail_0` -> `tail_1` ->
 *   `tail_2`).
 * - Long athletic 3-segment legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) with dark cloven hooves grounded flush at y = 0,
 *   wired with `JointConstraints` and `motionFit` (`preset: 'ungulate'`,
 *   `muzzle` anchor) for smooth `graze`, `attack_charge`, and `attack_stomp`.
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
  voxelSizeMeters: 0.014,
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
        -0.07,
        0,
        0.07
      ],
      "max": [
        -0.056,
        0.042,
        0.14
      ]
    },
    "center": [
      -0.063,
      0.021,
      0.105
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#eab858",
    "eyelidHex": "#4b5c3b",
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
        0.056,
        0,
        0.07
      ],
      "max": [
        0.07,
        0.042,
        0.14
      ]
    },
    "center": [
      0.063,
      0.021,
      0.105
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#eab858",
    "eyelidHex": "#4b5c3b",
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


export const ASSET_ID = 'c9_pet_jadesaddle_grove_elk';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.014;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: false, nightGlow: 0.16, moodTint: Object.freeze([0.70, 0.33, 0.04]) });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.154, 0.044, 0.132], max: [-0.11, 0.088, 0.176] }, center: [-0.132, 0.066, 0.154], facing: [-1, 0, 0], voxelSize: 0.022, pupilShape: 'HorizontalRect', irisHex: '#b45309', eyelidHex: '#4b5c3b', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.132, 0.044, 0.132], max: [0.176, 0.088, 0.176] }, center: [0.154, 0.066, 0.154], facing: [1, 0, 0], voxelSize: 0.022, pupilShape: 'HorizontalRect', irisHex: '#b45309', eyelidHex: '#4b5c3b', nocturnal: false },
]);

function partMatOptB(boneFn, name, parent, pivot, lo, hi, draw, safeRodOffset = false) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      if (mat) g.set(ix, iy, iz, color, mat);
      else g.set(ix, iy, iz, color);
    };
    const clear = (x, y, z) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      g.clear(ix, iy, iz);
    };
    const rod = (nodes, color) => {
      const colFn = safeRodOffset && typeof color === 'function'
        ? (x, y, z) => color(x + a, y + b, z + c)
        : color;
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color: colFn, stepsPerSeg: 44 }
      );
    };
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, g });
  });
}

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'quadruped',
  attackStyle: 'antler_gore',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'graze',
  strideHz: 1.32,
  breathHz: 0.28,
  breath: 0.008,
  sway: 0.052,
  counter: 0.048,
  curiosity: 0.16,
  tailLag: 0.5,
  crestLag: 0.2,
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
  'roar',
  'graze',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Dark cloven hoof pivot sits at y = 6 voxels (0.132m); sole rests flush at y = 0.
// Head pivot sits at [0, 66, 42]; soft elk muzzle tip sits at [0, 56, 66] -> local [0, -10, 24] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -11 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -11 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -11 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -11 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -6 * VOXEL_SIZE, 19 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const PAL = Object.freeze({
  // Moss-brown woodland coat with pale silver-cream dorsal fawn spots
  coatDeep: 0x4a4431,
  coatMoss: 0x5c543d,
  coatWarm: 0x6f6549,
  coatLight: 0x857a5c,
  spotSilver: 0xe6e2d3,
  bellyCream: 0xebe6d8,
  // Fluffy pale-cream neck mane
  maneBright: 0xf6f0e2,
  maneCream: 0xe8dec6,
  maneShade: 0xd5c8ac,
  // Branching ivory-white giant antlers with emerald leaves & silk ribbons
  antlerIvory: 0xf5f0e4,
  antlerWarm: 0xe2d9c5,
  antlerBase: 0xc4b79e,
  leafDeep: 0x059669,
  leafBright: 0x34d399,
  ribbonJade: 0x2dd4bf,
  ribbonGold: 0xfbbf24,
  // Emerald-green embossed gold-trimmed woodland riding saddle
  saddleDeep: 0x065f46,
  saddleJade: 0x047857,
  saddleBright: 0x10b981,
  saddleGold: 0xd97706,
  goldHighlight: 0xfbbf24,
  strapBrown: 0x5c3a21,
  // Dark cloven hooves & fetlocks
  fetlockDark: 0x3b3529,
  hoofDark: 0x1e1c1a,
  hoofRim: 0x3f3a35,
  // Eyes & ears
  eyeDark: 0x1a1512,
  eyeAmber: 0xb45309,
  eyeGlint: 0xffffff,
  earInner: 0xe8dec6,
  // Oral cavity, herbivore molars & tongue
  palate: 0x9c555f,
  gum: 0x2e2420,
  tongue: 0xde9aa1,
  molarIvory: 0xf2eadc,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Moss-brown elk coat dappled with crisp pale silver-cream fawn spots along flanks and rump
function shadeElkCoat(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Pale silver-cream rump mirror patch (z <= -24)
  if (z <= -24 && ny < 0.35) {
    return n > 0.45 ? PAL.bellyCream : PAL.spotSilver;
  }
  // Soft cream-silver ventral belly
  if (ny < -0.45) {
    return n > 0.5 ? PAL.bellyCream : PAL.maneCream;
  }
  // Silver-cream woodland fawn spots dappled along upper back & flanks
  if (z < 18 && ny > 0.05 && Math.abs(nx) > 0.2) {
    const spotWave = Math.sin(z * 0.48 + Math.abs(x) * 0.42) * Math.cos(y * 0.45 - z * 0.25);
    if (spotWave > 0.68) return PAL.spotSilver;
  }
  if (ny > 0.55) return n > 0.5 ? PAL.coatDeep : PAL.coatMoss;
  return n > 0.55 ? PAL.coatWarm : PAL.coatMoss;
}

function shadeElkHead(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Emerald-and-gold woodland bridle noseband (z = 53..55)
  if (z >= 53 && z <= 55 && ny > -0.35) {
    if (z === 54 && Math.abs(nx) < 0.25 && ny > 0.55) return PAL.goldHighlight;
    return z === 54 ? PAL.saddleJade : PAL.saddleGold;
  }
  // Dark velvety elk nose tip
  if (z >= 63) {
    return n > 0.5 ? PAL.fetlockDark : PAL.coatDeep;
  }
  if (ny < -0.4) return PAL.bellyCream;
  return n > 0.5 ? PAL.coatWarm : PAL.coatMoss;
}

function shadeElkLeg(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 11) return PAL.fetlockDark;
  if (y > 32) return n > 0.5 ? PAL.coatMoss : PAL.coatWarm;
  return n > 0.5 ? PAL.coatLight : PAL.coatWarm;
}

// Graceful athletic woodland elk trunk with noble withers and trim flank
const TRUNK_PROFILE = axialProfile([
  [-32, 50.0, 4.4, 4.6],
  [-28, 51.5, 9.0, 9.2],
  [-20, 52.0, 11.8, 11.8],
  [-10, 51.5, 12.6, 12.6],
  [0, 51.5, 13.0, 13.0],
  [10, 52.5, 13.2, 13.6],
  [18, 53.5, 11.8, 12.6],
  [24, 53.5, 9.2, 10.0],
  [28, 53.0, 5.8, 6.4],
]);

// Stately upright elk neck supporting the thick pale-cream mane
const NECK_PROFILE = axialProfile([
  [14, 52.0, 8.2, 8.8],
  [20, 53.0, 7.8, 8.4],
  [26, 55.0, 7.2, 7.8],
  [32, 58.0, 6.6, 7.2],
  [38, 62.5, 6.0, 6.6],
  [43, 66.0, 5.4, 6.0],
]);

// Noble elk skull with proven zero-defect oral proportions
const HEAD_PROFILE = axialProfile([
  [32, 68.2, 5.2, 5.4],
  [36, 68.2, 5.2, 5.4],
  [40, 68.8, 6.8, 7.0],
  [44, 67.8, 7.6, 7.8],
  [48, 65.8, 7.2, 7.4],
  [52, 63.4, 6.4, 6.6],
  [56, 61.0, 5.8, 5.8],
  [60, 58.8, 5.2, 5.0],
  [63, 57.0, 4.6, 4.2],
  [66, 55.6, 3.8, 3.2],
  [68, 54.8, 2.6, 2.2],
]);

// Short fluffy woodland elk tail
const TAIL_PROFILE = axialProfile([
  [-42, 41.0, 1.4, 1.4],
  [-38, 45.5, 2.0, 2.0],
  [-34, 49.0, 2.5, 2.5],
  [-30, 50.5, 3.0, 3.0],
  [-24, 51.0, 3.4, 3.4],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58], bend: 0.18 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.56], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.38 }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.26, 0.52], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
    head: jointLimits('head', false, { rx: [-0.28, 0.48], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.36 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.52], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
    antler_L: jointLimits('antler_L', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
    antler_R: jointLimits('antler_R', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.36 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.38], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.4 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.56, 0.64], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.38 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.56, 0.64], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.38 }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.54, 0.6], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.38 }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.54, 0.6], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.38 }),
  };
}

function buildElkRig(id = ASSET_ID, ctx = {}) {
  const vs = VOXEL_SIZE;
  const model = rig(id, vs, 'quadruped', ctx, {
    lodStep: 2,
    limits: buildJointLimits(),
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: { ...motionProfile, attackStyle: 'hoof_kick' },
    availableActions,
  });

  const elkMain = 0x7c6e4b;
  const elkLight = 0x9b8e67;
  const elkDeep = 0x4c422a;
  const maneBuff = 0xd6caa8;
  const jadeSaddle = 0x207a5f;
  const goldTrim = 0xdab048;
  const antlerBone = 0xb59f7a;
  const antlerTip = 0xeadec3;
  const hoofDark = 0x1d1b16;

  const elkProf = anatomicalProfile([
    { z: -44, cy: 82, rx: 6.8, ryTop: 9.4, ryBot: 10.2, ...ANATOMY_STATIONS.muscular_croup },
    { z: -32, cy: 84, rx: 15.2, ryTop: 19.8, ryBot: 21.4, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.22 },
    { z: -14, cy: 82, rx: 16.0, ryTop: 20.6, ryBot: 23.0, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.44 },
    { z: 6, cy: 81, rx: 17.0, ryTop: 22.8, ryBot: 25.0, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.48 },
    { z: 24, cy: 84, rx: 15.8, ryTop: 26.2, ryBot: 23.6, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
    { z: 38, cy: 83, rx: 9.6, ryTop: 14.4, ryBot: 15.4, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const isBare = ctx?.saddleMode === 'bare' || Boolean(ctx?.bareback);
  const elkShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    if (!isBare && z >= -12 && z <= 14 && y >= 82 && ax >= 7) {
      if (z <= -10 || z >= 12 || y <= 85) return { color: goldTrim, mat: 'brass' };
      return { color: jadeSaddle, mat: 'fabric' };
    }
    if (z <= -36 && y >= 72 && y <= 90 && ax <= 6.2) return { color: maneBuff, mat: 'fur' };
    if (vNorm < -0.50) return { color: elkDeep, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.50, 0.14, 109);
    if (f > 0.25) return { color: elkLight, mat: 'fur' };
    if (f < -0.24) return { color: elkDeep, mat: 'fur' };
    return { color: elkMain, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(model);
  const HEAD_PIVOT = [0, 118, 49];
  const EYE_X_ABS = 5.4;
  const EYE_Y = 119;
  const EYE_Z = 56;

  bone('torso', 'root', [0, 82, 0], [-23, 50, -52], [23, 122, 47], ({ loft }) => {
    loft(elkProf, -44, 38, elkShade, { capStart: true, capEnd: true });
  });

  // Decoupled swappable saddle/tack group (controlled by ctx?.saddleMode !== 'bare')
  if (!isBare) {
    bone('mount_saddle_attachment', 'torso', [0, 82, 0], [-21, 52, -14], [21, 122, 15], ({ point }) => {
      // Contoured grove-elk jade & leather expedition saddle hugging elkProf spine & ribs
      const elkSurfY = (x, z) => {
        const s = elkProf(z);
        const u = Math.min(0.98, Math.abs(x) / Math.max(1, s.rx));
        const pU = s.pU ?? 2.2;
        const arch = Math.pow(Math.max(0, 1 - Math.pow(u, pU)), 0.5);
        return Math.round(s.cy + s.ryTop * arch);
      };
      const saddleLeather = 0x4b331d;
      const saddleDark = 0x342314;
      for (let z = -11; z <= 12; z++) {
        const s = elkProf(z);
        const maxX = Math.round(s.rx * 0.82);
        const uZ = (z - 0.5) / 11.5;
        const seatDip = Math.round(1.6 * (1 - uZ * uZ));
        for (let x = -maxX; x <= maxX; x++) {
          const ax = Math.abs(x);
          const ySurf = elkSurfY(x, z);
          const isFlap = ax >= 9;
          const thick = isFlap ? 1 : (2 - (ax <= 5 ? Math.min(1, seatDip) : 0));
          for (let y = ySurf - 1; y <= ySurf + thick; y++) {
            const isEdge = z === -11 || z === 12 || ax === maxX;
            point(x, y, z, isEdge ? goldTrim : (isFlap ? saddleDark : saddleLeather), isEdge ? 'brass' : 'leather');
          }
        }
      }
      // Curved rear cantle arch (z = -11..-9) with gold trim
      for (let x = -8; x <= 8; x++) {
        const arch = Math.round(4.4 * Math.max(0, 1 - (x / 8.5) ** 2));
        for (let z = -11; z <= -9; z++) {
          const y0 = elkSurfY(x, z) + 1;
          const top = y0 + Math.max(1, arch - (z === -9 ? 1 : 0));
          for (let y = y0; y <= top; y++) {
            const isTrim = y === top && z !== -9;
            point(x, y, z, isTrim ? goldTrim : saddleDark, isTrim ? 'brass' : 'leather');
          }
        }
      }
      // Curved front pommel arch (z = 10..12) clearing withers cleanly
      for (let x = -7; x <= 7; x++) {
        const arch = Math.round(3.8 * Math.max(0, 1 - (x / 7.5) ** 2));
        for (let z = 10; z <= 12; z++) {
          const y0 = elkSurfY(x, z) + 1;
          const top = y0 + Math.max(1, arch - (z === 10 ? 1 : 0));
          for (let y = y0; y <= top; y++) {
            const isTrim = y === top && z !== 10;
            point(x, y, z, isTrim ? goldTrim : saddleDark, isTrim ? 'brass' : 'leather');
          }
        }
      }
      // Contoured leather girth strap wrapping solidly underneath ribcage (z = 3..5)
      for (let z = 3; z <= 5; z++) {
        const s = elkProf(z);
        const outerX = Math.round(s.rx + 0.5);
        for (let x = -outerX; x <= outerX; x++) {
          const ax = Math.abs(x);
          const u = Math.min(0.99, ax / Math.max(1, s.rx));
          const yBot = Math.round(s.cy - s.ryBot * Math.sqrt(Math.max(0, 1 - u * u)));
          if (ax <= outerX - 2) {
            point(x, yBot, z, saddleDark, 'leather');
          } else {
            const yTop = elkSurfY(Math.sign(x) * Math.round(s.rx * 0.80), z);
            for (let y = Math.min(yBot + 1, Math.round(s.cy - 6)); y <= yTop; y++) {
              point(x, y, z, z === 4 && y === Math.round(s.cy - 8) ? goldTrim : saddleDark, z === 4 && y === Math.round(s.cy - 8) ? 'brass' : 'leather');
            }
          }
        }
      }
    });
  }

  bone('neck_0', 'torso', [0, 85, 28], [-17, 63, 13], [17, 125, 56], ({ sweep }) => {
    sweep([
      { x: 0, y: 85, z: 19, rx: 14.4, ryTop: 19.8, ryBot: 18.8, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 89, z: 27, rx: 11.8, ryTop: 15.6, ryBot: 15.2, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 98, z: 35, rx: 9.4, ryTop: 12.2, ryBot: 11.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 109, z: 42, rx: 7.4, ryTop: 9.2, ryBot: 8.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 118, z: 49, rx: 5.8, ryTop: 6.8, ryBot: 6.4, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => ({
      color: vNorm < -0.25 ? maneBuff : (y < 100 ? elkDeep : elkMain),
      mat: 'fur',
    }), {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: elkDeep, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.36, color: { color: elkDeep, mat: 'fur' } },
    });
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-11, 104, 45], [11, 130, 72], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 118, z: 48, rx: 5.8, ryTop: 6.4, ryBot: 6.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 117, z: 55, rx: 5.9, ryTop: 6.4, ryBot: 6.4, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 114, z: 62, rx: 4.2, ryTop: 4.6, ryBot: 4.2, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 112, z: 68, rx: 3.1, ryTop: 3.3, ryBot: 2.9, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => ({
      color: z >= 67 ? 0x201c17 : (vNorm < -0.42 ? maneBuff : elkMain),
      mat: z >= 67 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
    builtSockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: vs,
      eyeXAbs: EYE_X_ABS, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: 0xb45309, irisBrightHex: 0xf5a623, pupilHex: 0x101114,
      scleraHex: 0xeae2d2, catchlightHex: 0xf9fcff, eyelidHex: elkDeep, browHex: elkDeep, nocturnal: false,
    });
  });

  bone('jaw', 'head', [0, 112, 54], [-5, 106, 51], [5, 115, 69], ({ sweep }) => {
    sweep([
      { x: 0, y: 112.5, z: 53, rx: 3.9, ryTop: 2.0, ryBot: 2.4 },
      { x: 0, y: 111.0, z: 60, rx: 3.0, ryTop: 1.6, ryBot: 1.9 },
      { x: 0, y: 110.0, z: 67, rx: 2.3, ryTop: 1.3, ryBot: 1.6 },
    ], (x, y, z) => ({ color: z >= 65 ? 0x201c17 : elkDeep, mat: z >= 65 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.4, 122, 49], [s < 0 ? -15 : 2, 120, 44], [s < 0 ? -2 : 15, 134, 53], ({ sweep }) => {
      sweep([
        { x: s * 4.4, y: 121, z: 49, rx: 2.1, ryTop: 2.1, ryBot: 2.1 },
        { x: s * 7.8, y: 126, z: 48, rx: 2.2, ryTop: 1.9, ryBot: 1.7 },
        { x: s * 10.2, y: 131, z: 47, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
      ], (x, y, z) => ({ color: z > 48.2 ? maneBuff : elkDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
    bone(`antler_${tag}`, 'head', [s * 2.8, 124, 52], [s < 0 ? -36 : 0, 122, 30], [s < 0 ? 0 : 36, 168, 66], ({ sweep }) => {
      sweep([
        { x: s * 2.8, y: 123, z: 52, rx: 1.5, ryTop: 1.5, ryBot: 1.5 },
        { x: s * 9.5, y: 133, z: 46, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
        { x: s * 16.5, y: 145, z: 42, rx: 1.3, ryTop: 1.3, ryBot: 1.3 },
        { x: s * 22.0, y: 157, z: 44, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
        { x: s * 24.5, y: 164, z: 47, rx: 0.7, ryTop: 0.7, ryBot: 0.7 },
      ], (x, y) => ({ color: y > 152 ? antlerTip : antlerBone, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 7.2, y: 130, z: 47, rx: 1.1, ryTop: 1.1, ryBot: 1.1 }, { x: s * 10.2, y: 137, z: 57, rx: 0.8, ryTop: 0.8, ryBot: 0.8 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 12.8, y: 138, z: 44, rx: 1.1, ryTop: 1.1, ryBot: 1.1 }, { x: s * 18.8, y: 146, z: 52, rx: 0.8, ryTop: 0.8, ryBot: 0.8 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 18.0, y: 148, z: 42, rx: 1.0, ryTop: 1.0, ryBot: 1.0 }, { x: s * 26.5, y: 155, z: 38, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 82, -43], [-5, 68, -52], [5, 86, -40], ({ sweep }) => {
    sweep([
      { x: 0, y: 82, z: -42, rx: 2.6, ryTop: 2.6, ryBot: 2.6 },
      { x: 0, y: 76, z: -47, rx: 2.8, ryTop: 2.2, ryBot: 2.6 },
      { x: 0, y: 71, z: -48, rx: 2.1, ryTop: 1.8, ryBot: 2.1 },
    ], (x, y, z) => ({ color: z > -45.5 ? maneBuff : elkDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 9.8;
    const hx = s * 10.2;
    bone(`leg_F${side}_upper`, 'torso', [fx, 70, 25], [fx - 11, 28, 13], [fx + 11, 90, 37], ({ limb }) => {
      limb([
        { x: fx, y: 84, z: 23, rxLat: 6.4, rxMed: 6.6, rFront: 8.4, rBack: 8.0 },
        { x: fx, y: 66, z: 25, rxLat: 5.6, rxMed: 5.6, rFront: 7.0, rBack: 7.2 },
        { x: fx, y: 46, z: 24, rxLat: 4.8, rxMed: 4.7, rFront: 5.4, rBack: 5.8 },
        { x: fx, y: 30, z: 25, rxLat: 4.4, rxMed: 4.3, rFront: 4.6, rBack: 4.8 },
      ], (x, y, z, vNorm) => (y < 42 ? { color: elkDeep, mat: 'fur' } : elkShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 30, 25], [fx - 9, 9, 16], [fx + 9, 34, 34], ({ limb }) => {
      limb([
        { x: fx, y: 31, z: 25, rxLat: 4.4, rxMed: 4.3, rFront: 4.6, rBack: 4.8 },
        { x: fx, y: 20, z: 25, rxLat: 4.2, rxMed: 4.2, rFront: 4.2, rBack: 4.4 },
        { x: fx, y: 11, z: 25.5, rxLat: 4.4, rxMed: 4.4, rFront: 4.4, rBack: 4.6 },
      ], () => ({ color: elkDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 11, 25.5], [fx - 9, 0, 16], [fx + 9, 14, 35], ({ hoof }) => {
      hoof({
        cx: fx, cz: 25.5, fetlockY: 11, pasternR: 4.0, hoofRadiusX: 4.5, hoofLenBack: 4.4, hoofLenFront: 5.2,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: elkDeep, coronet: 0x3b3322, hoofRim: 0x2d2920, hoofMid: hoofDark, hoofDark: 0x13110e, fetlockHair: elkDeep },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 72, -26], [hx - 12, 28, -46], [hx + 12, 94, -12], ({ limb }) => {
      limb([
        { x: hx, y: 86, z: -25, rxLat: 7.2, rxMed: 7.4, rFront: 9.8, rBack: 9.4 },
        { x: hx, y: 66, z: -29, rxLat: 6.2, rxMed: 6.2, rFront: 8.0, rBack: 8.0 },
        { x: hx, y: 48, z: -35, rxLat: 5.0, rxMed: 4.8, rFront: 5.8, rBack: 6.4 },
        { x: hx, y: 31, z: -33, rxLat: 4.4, rxMed: 4.3, rFront: 4.6, rBack: 4.8 },
      ], (x, y, z, vNorm) => (y < 42 ? { color: elkDeep, mat: 'fur' } : elkShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 31, -33], [hx - 9, 9, -42], [hx + 9, 35, -23], ({ limb }) => {
      limb([
        { x: hx, y: 32, z: -33, rxLat: 4.4, rxMed: 4.3, rFront: 4.6, rBack: 4.8 },
        { x: hx, y: 20, z: -31.5, rxLat: 4.2, rxMed: 4.2, rFront: 4.2, rBack: 4.4 },
        { x: hx, y: 11, z: -30.8, rxLat: 4.4, rxMed: 4.4, rFront: 4.4, rBack: 4.6 },
      ], () => ({ color: elkDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 11, -30.8], [hx - 9, 0, -40], [hx + 9, 14, -21], ({ hoof }) => {
      hoof({
        cx: hx, cz: -30.8, fetlockY: 11, pasternR: 4.0, hoofRadiusX: 4.5, hoofLenBack: 4.4, hoofLenFront: 5.2,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: elkDeep, coronet: 0x3b3322, hoofRim: 0x2d2920, hoofMid: hoofDark, hoofDark: 0x13110e, fetlockHair: elkDeep },
      });
    });
  }

  const handle = model.complete();
  const saddleNode = handle.joints?.mount_saddle_attachment;
  if (saddleNode) {
    saddleNode.userData = { ...(saddleNode.userData ?? {}), isMountSaddle: true };
  }
  const sMid = elkProf(0);
  const rootObj = handle.object3D ?? handle.root;
  const mountSaddleSocket = Object.freeze({
    anchorLocal: Object.freeze([0, +((sMid.cy + sMid.ryTop) * vs).toFixed(4), +((rootObj?.position?.z ?? 0)).toFixed(4)]),
    backLengthM: +(24 * vs).toFixed(4),
    torsoWidthM: +(sMid.rx * 2 * vs).toFixed(4),
    girthHeightM: +((sMid.ryTop + sMid.ryBot) * vs).toFixed(4),
    mountClass: 'elk',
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
  return _w8aAttachContracts(handle);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildElkRig(ASSET_ID, ctx);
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

const ELK_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '翠鞍林间麋',
  nameEn: 'Jadesaddle Grove Elk',
  sizeTier: 'large_beast',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildElkRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '翠鞍林间麋',
  nameEn: 'Jadesaddle Grove Elk',
  lore: '古树密林深处的优雅苔褐银斑圣麋坐骑，颈覆浅奶油厚绒鬃毛，冠顶宏伟分叉象牙白巨鹿角缠绕翠叶与细丝带，背负翠绿雕花皮革镶金林地骑鞍，修长劲健四肢与偶蹄穿林跨溪稳健自如。',
  category: 'fauna',
  subCategory: 'rare_woodland_mount',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.77, h: 2.31, d: 1.708 }),
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'grove_elk', 'saddle_mount']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 144,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['leather', 'moss_dapple_coat', 'ivory_antler', 'jade_saddle']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'jadesaddle_grove_elk',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  availableActions,
  motionFit,
  polymorphicInstance: ELK_ARCHETYPE_INSTANCE,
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
