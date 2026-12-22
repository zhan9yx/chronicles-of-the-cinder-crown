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
        -0.154,
        0.044,
        0.132
      ],
      "max": [
        -0.11,
        0.088,
        0.176
      ]
    },
    "center": [
      -0.132,
      0.066,
      0.154
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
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
        0.132,
        0.044,
        0.132
      ],
      "max": [
        0.176,
        0.088,
        0.176
      ]
    },
    "center": [
      0.154,
      0.066,
      0.154
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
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
export const VOXEL_SIZE = 0.022;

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
      at: Object.freeze([0, -10 * VOXEL_SIZE, 24 * VOXEL_SIZE]),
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
    torso: jointLimits('torso', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.18 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.56], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.38 }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.26, 0.52], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
    head: jointLimits('head', false, { rx: [-0.28, 0.48], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.36 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.36 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.38], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.4 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.56, 0.64], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.78], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.56, 0.64], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.78], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.54, 0.6], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.74, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.54, 0.6], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.74, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
  };
}

function buildElkRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated elk mouth with herbivore molars & tongue via oralSculpt
  const hinge = [0, 64, 46];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge,
    lip: (z) => Math.round(64.0 - Math.max(0, z - 46) * 0.42),
    tip: 66,
    skin: shadeElkHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const torsoPlug = loftSocketPlug(TRUNK_PROFILE, -2, -1, 0.26, 3);
  const neck0Plug = loftSocketPlug(NECK_PROFILE, 22, -1, 0.36, 3);
  const neck1Plug = loftSocketPlug(NECK_PROFILE, 34, -1, 0.36, 3);
  const headPlug = loftSocketPlug(HEAD_PROFILE, 42, -1, 0.4, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -30, 1, 0.36, 2);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -34, 1, 0.4, 2);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: buildJointLimits(),
    motionFit,
    motionProfile,
    availableActions,
    lodStep: 2,
  });

  const part = sculptor(model);

  // 1. PELVIS (moss-brown dappled hindquarters with silver-cream rump patch, z = -32..0)
  part('pelvis', 'root', [0, 51, -16], [-14, 36, -34], [14, 66, 2], (draw) => {
    draw.loft(TRUNK_PROFILE, -32, 0, shadeElkCoat);
  });

  // 2. TORSO (athletic ribcage + emerald-green embossed gold-trimmed woodland riding saddle & herb satchel)
  part('torso', 'pelvis', [0, 51, -2], [-17, 36, torsoPlug.from - 1], [17, 72, 30], (draw) => {
    torsoPlug.draw(draw.loft, () => PAL.coatMoss);
    draw.loft(TRUNK_PROFILE, -2, 28, shadeElkCoat);

    // Emerald-green embossed gold-trimmed leather woodland riding saddle (z = -11..+11)
    for (let z = -11; z <= 11; z++) {
      const [yc, rx, ry] = TRUNK_PROFILE(z);
      for (let x = -13; x <= 13; x++) {
        const normX = x / Math.max(1, rx);
        if (Math.abs(normX) > 0.94) continue;
        const ySurf = Math.round(yc + ry * Math.sqrt(Math.max(0.03, 1 - normX * normX)));
        const ax = Math.abs(x);
        const isBorder = Math.abs(z) >= 10 || ax >= 11;
        const isFiligree = !isBorder && ((x + z) % 4 === 0 || (x - z) % 4 === 0) && ax >= 4;
        const col = isBorder
          ? (x + z) % 2 === 0
            ? PAL.goldHighlight
            : PAL.saddleGold
          : isFiligree
            ? PAL.saddleBright
            : ax <= 5
              ? PAL.saddleDeep
              : PAL.saddleJade;
        draw.point(x, ySurf + 1, z, col);
        if (ax <= 7 && Math.abs(z) <= 8) {
          draw.point(x, ySurf + 2, z, Math.abs(z) === 8 ? PAL.saddleGold : PAL.saddleJade);
        }
      }
      // Leather girth strap & embossed emerald side flaps
      for (const s of [-1, 1]) {
        const xFlap = Math.round(s * (rx + 0.5));
        if (z >= -6 && z <= 6) {
          for (let y = 44; y <= 55; y++) {
            const isRim = y === 44 || Math.abs(z) === 6;
            const isGoldLeaf = y === 49 && Math.abs(z) <= 2;
            draw.point(xFlap, y, z, isRim ? PAL.saddleGold : isGoldLeaf ? PAL.goldHighlight : PAL.saddleJade);
          }
        }
        // Leather girth cinch belt (z = 1..3)
        if (z >= 1 && z <= 3) {
          for (let y = 39; y <= 44; y++) {
            draw.point(xFlap, y, z, y === 42 && z === 2 ? PAL.goldHighlight : PAL.strapBrown);
          }
        }
      }
    }
    // High sculpted woodland-leaf pommel (z = 8..9) and cantle (z = -9..-8) with gold trim
    for (let x = -5; x <= 5; x++) {
      const arch = Math.round(3.0 * (1 - (x / 6) * (x / 6)));
      for (let dy = 0; dy <= arch; dy++) {
        const col = dy === arch ? PAL.goldHighlight : PAL.saddleDeep;
        draw.point(x, 66 + dy, 9, col);
        draw.point(x, 65 + dy, -9, col);
      }
    }
    // Small woven emerald herb-satchel strapped behind saddle on right flank
    for (let z = -14; z <= -9; z++) {
      for (let y = 49; y <= 55; y++) {
        for (let dx = 0; dx <= 2; dx++) {
          const isBuckle = y === 53 && z === -11 && dx === 2;
          draw.point(13 + dx, y, z, isBuckle ? PAL.goldHighlight : y === 55 ? PAL.strapBrown : PAL.saddleDeep);
        }
      }
    }
  });

  // 3. NECK_0 (lower stately elk neck wrapped in thick fluffy pale-cream mane, z = 22..35)
  part('neck_0', 'torso', [0, 53, 22], [-10, 40, neck0Plug.from - 1], [10, 68, 37], (draw) => {
    neck0Plug.draw(draw.loft, () => PAL.maneCream);
    draw.loft(NECK_PROFILE, 22, 35, shadeElkCoat);
    // Thick fluffy pale-cream ventral chest & neck mane cascading along throat
    draw.rod(
      [
        [0, 45.0, 22, 4.8],
        [0, 47.0, 28, 4.4],
        [0, 51.5, 34, 3.8],
      ],
      (x, y, z) => (hash3(x, y, z) > 0.55 ? PAL.maneBright : PAL.maneCream),
    );
    // Soft dorsal neck mane crest
    draw.rod(
      [
        [0, 62.5, 24, 2.6],
        [0, 65.0, 32, 2.2],
      ],
      () => PAL.maneShade,
    );
  });

  // 4. NECK_1 (upper elk neck with pale-cream ruff meeting the skull, z = 34..43)
  part('neck_1', 'neck_0', [0, 58, 34], [-9, 49, neck1Plug.from - 1], [9, 73, 45], (draw) => {
    neck1Plug.draw(draw.loft, () => PAL.maneCream);
    draw.loft(NECK_PROFILE, 34, 43, shadeElkCoat);
    draw.rod(
      [
        [0, 55.0, 36, 3.4],
        [0, 60.0, 41, 2.8],
      ],
      (x, y, z) => ((y + z) % 2 === 0 ? PAL.maneBright : PAL.maneCream),
    );
  });

  // 5. HEAD (noble elk skull, magnificent branching ivory-white giant antlers with emerald leaves & silk ribbons)
  partMatOptB(model.bone, 'head', 'neck_1', [0, 66, 42], [-26, 52, 26], [26, 102, 70], (draw) => {
    // Transverse cheek/jowl housing rod BEFORE headPlug & draw.loft(..., mouth.upper)
    draw.rod([[-6.6, 64.5, 44.0, 4.4], [6.6, 64.5, 44.0, 4.4]], () => PAL.coatMoss);
    headPlug.draw(draw.loft, () => PAL.coatMoss);
    const isOral = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
    draw.loft(HEAD_PROFILE, 38, 68, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.55 || z >= 63)) return shadeElkHead(x, y, z, v, u);
      return c;
    });

    // Option B locked living elk eyes at exact original coordinates (s*6..7, y=68..70, z=48..49)
    for (const s of [-1, 1]) {
      for (let dz = 48; dz <= 49; dz++) {
        for (let dy = 68; dy <= 70; dy++) {
          draw.clear(s * 7, dy, dz);
          draw.clear(s * 8, dy, dz);
        }
      }
      for (let dz = 48; dz <= 49; dz++) {
        for (let dy = 68; dy <= 69; dy++) {
          draw.point(s * 5, dy, dz, 0x100d0a);
          const isGlint = dy === 69 && dz === 49;
          const isIris = dy === 68 && dz === 49;
          draw.point(s * 6, dy, dz, isGlint ? PAL.eyeGlint : isIris ? PAL.eyeAmber : PAL.eyeDark, 'eye_cornea');
          draw.point(s * 7, dy, dz, isGlint ? PAL.eyeGlint : isIris ? PAL.eyeAmber : PAL.eyeDark, 'eye_cornea');
        }
        draw.point(s * 6, 70, dz, 0x4b5c3b, 'eyelid_skin');
        draw.point(s * 7, 70, dz, 0x4b5c3b, 'eyelid_skin');
        draw.point(s * 6, 71, dz, 0x3b4a2e, 'eyelid_skin');
      }
    }

    // Magnificent branching ivory-white giant elk antlers entwined with emerald leaves & silk ribbons
    for (const s of [-1, 1]) {
      // Sweeping main ivory beam curving outward, backward, and soaring skyward
      draw.rod(
        [
          [s * 3.5, 74.0, 43.0, 1.8],
          [s * 9.0, 79.0, 41.0, 1.6],
          [s * 16.0, 85.0, 37.0, 1.4],
          [s * 21.0, 92.0, 32.0, 1.15],
          [s * 23.0, 99.0, 29.0, 0.85],
        ],
        (x, y) => (y < 77 ? PAL.antlerBase : y > 92 ? PAL.antlerIvory : PAL.antlerWarm),
      );
      // Tine 1: Forward-curving brow tine
      draw.rod(
        [
          [s * 7.0, 77.5, 41.5, 1.2],
          [s * 9.5, 81.0, 47.0, 1.0],
          [s * 10.5, 85.5, 50.5, 0.75],
        ],
        () => PAL.antlerIvory,
      );
      // Tine 2: Upright mid-beam bez tine
      draw.rod(
        [
          [s * 13.5, 83.0, 38.5, 1.15],
          [s * 15.5, 89.0, 42.0, 0.95],
          [s * 16.0, 95.0, 44.0, 0.7],
        ],
        () => PAL.antlerIvory,
      );
      // Tine 3: Rear-sweeping crown fork tine
      draw.rod(
        [
          [s * 18.5, 88.5, 34.5, 1.1],
          [s * 23.0, 94.0, 37.0, 0.9],
          [s * 24.5, 99.0, 39.0, 0.7],
        ],
        () => PAL.antlerIvory,
      );

      // Fresh emerald-jade woodland leaves entwined along the antler beams
      for (const [lx, ly, lz] of [
        [s * 10, 80, 41],
        [s * 14, 84, 38],
        [s * 18, 89, 34],
        [s * 10, 83, 48],
      ]) {
        draw.point(lx, ly + 1, lz, PAL.leafBright);
        draw.point(lx + s, ly, lz + 1, PAL.leafDeep);
        draw.point(lx, ly - 1, lz - 1, PAL.leafBright);
      }

      // Fine flowing jade-and-gold silk ribbon streaming gracefully from mid-antler
      draw.rod(
        [
          [s * 15.0, 84.0, 37.5, 0.75],
          [s * 16.5, 79.0, 34.0, 0.7],
          [s * 17.5, 73.5, 30.5, 0.65],
        ],
        (x, y) => (Math.round(y) % 3 === 0 ? PAL.ribbonGold : PAL.ribbonJade),
      );
    }
  });

  // 6. JAW (articulated lower elk jaw with herbivore molars & tongue via oralSculpt)
  part('jaw', 'head', hinge, [-9, 51, 42], [9, 68, 67], (draw) => {
    const isOralJaw = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
    draw.loft(HEAD_PROFILE, 45, 67, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralJaw(c) && (Math.abs(u) >= 0.55 || depth <= 1.2 || z >= 63)) return shadeElkHead(x, y, z, v, u);
      return c;
    });
    for (const s of [-1, 1]) {
      for (const zm of [54, 57, 60]) {
        draw.point(s * 3, 57, zm, PAL.molarIvory);
      }
    }
  });

  // 7-8. ALERT POINTED WOODLAND ELK EARS (`ear_L`, `ear_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -15 : 4;
    const x1 = s < 0 ? -4 : 15;
    part(`ear_${tag}`, 'head', [s * 6, 71, 39], [x0, 69, 35], [x1, 79, 42], (draw) => {
      draw.rod(
        [
          [s * 6.0, 71.5, 39.0, 1.9],
          [s * 10.0, 74.5, 38.2, 1.7],
          [s * 13.2, 77.2, 37.6, 1.0],
        ],
        (x, y, z) => (z > 39 ? PAL.earInner : PAL.coatMoss),
      );
    });
  }

  // 9-11. SHORT FLUFFY WOODLAND ELK TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 50, -30], [-4, 46, -36], [4, 54, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => PAL.bellyCream);
    draw.loft(TAIL_PROFILE, -34, -30, () => PAL.bellyCream);
  });

  part('tail_1', 'tail_0', [0, 49, -34], [-4, 38, -44], [4, 52, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => PAL.bellyCream);
    draw.loft(TAIL_PROFILE, -42, -34, (x, y, z) => (z <= -38 && y < 42 ? PAL.coatDeep : PAL.bellyCream));
  });

  // 12-23. FOUR LONG ATHLETIC ELK LEGS WITH DARK CLOVEN HOOVES FLUSH AT y = 0
  const legs = [
    ['FL', 'torso', -1, 14, 15],
    ['FR', 'torso', 1, 14, 15],
    ['BL', 'pelvis', -1, -20, -21],
    ['BR', 'pelvis', 1, -20, -21],
  ];

  for (const [idTag, parentBone, s, zHip, zFoot] of legs) {
    const xHip = s * 9;
    const xMin = xHip - 5;
    const xMax = xHip + 5;
    const zMin = Math.min(zHip, zFoot) - 5;
    const zMax = Math.max(zHip, zFoot) + 6;

    // Upper athletic stag leg (y = 22..49)
    part(`leg_${idTag}_upper`, parentBone, [xHip, 45, zHip], [xMin, 20, zMin], [xMax, 52, zMax], (draw) => {
      draw.rod(
        [
          [xHip, 49.0, zHip, 4.3],
          [xHip, 38.0, zHip, 3.4],
          [xHip, 29.0, zHip - 0.5, 2.7],
          [xHip, 22.0, zFoot, 2.4],
        ],
        shadeElkLeg,
      );
    });

    // Lower lean powerful cannon leg (y = 5..24)
    part(`leg_${idTag}_lower`, `leg_${idTag}_upper`, [xHip, 22, zFoot], [xMin, 4, zMin], [xMax, 26, zMax], (draw) => {
      draw.rod(
        [
          [xHip, 23.5, zFoot, 2.5],
          [xHip, 14.0, zFoot, 2.0],
          [xHip, 6.0, zFoot, 2.2],
        ],
        shadeElkLeg,
      );
    });

    // Crisp dark cloven ungulate hoof resting strictly flush at y = 0 (y = 0..7)
    part(`hoof_${idTag}`, `leg_${idTag}_lower`, [xHip, 6, zFoot], [xMin, 0, zMin], [xMax, 8, zMax + 2], (draw) => {
      draw.rod(
        [
          [xHip, 7.0, zFoot, 2.2],
          [xHip, 4.2, zFoot + 0.5, 2.3],
          [xHip, 2.4, zFoot + 1.0, 2.4],
        ],
        () => PAL.fetlockDark,
      );
      // Cloven twin hoof toes resting flush at y = 0
      for (const toeS of [-1, 1]) {
        draw.rod(
          [
            [xHip + toeS * 1.1, 2.8, zFoot + 0.4, 1.35],
            [xHip + toeS * 1.2, 1.2, zFoot + 2.2, 1.3],
            [xHip + toeS * 1.15, 0.8, zFoot + 3.2, 1.05],
          ],
          () => PAL.hoofDark,
        );
        for (let dx = -1; dx <= 1; dx++) {
          for (let dz = -1; dz <= 3; dz++) {
            draw.point(
              Math.round(xHip + toeS * 1.1) + dx,
              0,
              zFoot + dz,
              dz === 3 ? PAL.hoofRim : PAL.hoofDark,
            );
          }
        }
      }
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = availableActions;
  return handle;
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
  worldSize: Object.freeze({ w: 1.12, h: 2.22, d: 2.48 }),
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'grove_elk', 'saddle_mount']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 144,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'moss_dapple_coat', 'ivory_antler', 'jade_saddle']),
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
