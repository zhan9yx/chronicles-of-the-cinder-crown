/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/p3f_bactrian_wool_camel.js
 * Session 5 Phase 3 (Wave P3F27 / Seat neon04) standalone Creature V3.2 module:
 * `c4_sk_fauna_bactrian_wool_camel` (pack_c4_culture_steppe_naadam_caravan_bazaar).
 *
 * Bactrian Wool Camel (双峰绒驼):
 * - Strictly plain, natural steppe/Gobi two-humped Bactrian camel sculpted with
 *   continuous `axialProfile` + `loft` + `loftSocketPlug` (zero fantasy armor,
 *   zero glowing ornaments): thick shaggy natural sandy-brown wool coat with
 *   darker chestnut winter ruff, two prominent upright shaggy humps (rear hump
 *   over `pelvis`, front hump over `torso` separated by a clean saddle valley),
 *   deep U-curved two-stage neck (`neck_0` -> `neck_1`) with a heavy hanging
 *   throat beard, desert-adapted head with split-lip sand-shielding muzzle,
 *   slit nostrils, shaggy brow wool, long-lashed eyes, small rounded fuzzy
 *   ears (`ear_L`, `ear_R`), articulated `oralSculpt` jaw with cheek molars
 *   (`oral: mouth.meta`), and a tufted camel tail (`tail_0` -> `tail_1` ->
 *   `tail_2`).
 * - Long sturdy 3-segment legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) with calloused knee pads and broad cushioned two-toed
 *   Gobi desert footpads grounded strictly flush at y = 0, wired with
 *   `JointConstraints` and `motionFit` (`preset: 'ungulate'`, `muzzle` anchor)
 *   for smooth `graze`, `attack_charge`, and `attack_stomp`.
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
  clade: "horse_cattle_swine",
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
        -0.154,
        0.022,
        0.11
      ],
      "max": [
        -0.11,
        0.11,
        0.198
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
    "irisHex": "#e8b654",
    "eyelidHex": "#3b281e",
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
        0.132,
        0.022,
        0.11
      ],
      "max": [
        0.176,
        0.11,
        0.198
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
    "irisHex": "#e8b654",
    "eyelidHex": "#3b281e",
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


export const ASSET_ID = 'c4_sk_fauna_bactrian_wool_camel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_steppe_naadam_caravan_bazaar';
export const VOXEL_SIZE = 0.022;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.12, moodTint: 'warm_amber' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.154, 0.022, 0.11]),
      max: Object.freeze([-0.11, 0.11, 0.198]),
    }),
    center: Object.freeze([-0.132, 0.066, 0.154]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'HorizontalRect',
    irisHex: '#1a1310',
    eyelidHex: '#3b281e',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.132, 0.022, 0.11]),
      max: Object.freeze([0.176, 0.11, 0.198]),
    }),
    center: Object.freeze([0.154, 0.066, 0.154]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'HorizontalRect',
    irisHex: '#1a1310',
    eyelidHex: '#3b281e',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.14,
  breathHz: 0.26,
  breath: 0.008,
  sway: 0.06,
  counter: 0.052,
  curiosity: 0.15,
  tailLag: 0.56,
  crestLag: 0.2,
  intelligenceTier: 'Low',
  attackStyle: 'hoof_kick',
  emergentActions: Object.freeze(['hoof_paw_ground', 'dust_bathe', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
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

// Broad cushioned two-toed Gobi footpad pivot sits at y = 6 voxels (0.132m); sole rests strictly flush at y = 0.
// Head pivot sits at [0, 66, 42]; split-lip desert muzzle tip sits at [0, 56, 66] -> local [0, -10, 24] vox.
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
  // Natural shaggy Gobi sandy-brown winter camel wool
  woolCream: 0xdec49e,
  woolLight: 0xc29666,
  woolMain: 0xa37548,
  woolWarm: 0x8b5f38,
  woolRuff: 0x6b4628,
  woolDeep: 0x52341c,
  // Cushioned two-toed Gobi footpads, calloused knees & dark toenails
  padCallous: 0x7c6552,
  padSole: 0x473b32,
  nailDark: 0x2c2520,
  // Desert-adapted eyes, long lashes, split-lip & ear lining
  eyeDark: 0x1a1310,
  eyeLash: 0x3b281e,
  eyeGlint: 0xffffff,
  nostrilDark: 0x3b2a20,
  lipShade: 0x78563c,
  earInner: 0xd4b28c,
  // Oral cavity, herbivore cheek molars & tongue
  palate: 0x9c555f,
  gum: 0x2e2420,
  tongue: 0xde9aa1,
  molarIvory: 0xf0e7d8,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Natural shaggy sandy-brown Bactrian winter fleece with warm cream underside & darker shaggy dorsal wool
function shadeBactrianCoat(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  // Shaggy darker brown wool capping the humps and upper shoulders
  if (y > 68) {
    return n > 0.5 ? PAL.woolRuff : PAL.woolWarm;
  }
  if (ny < -0.42) {
    return n > 0.5 ? PAL.woolCream : PAL.woolLight;
  }
  if (ny > 0.45) {
    return n > 0.52 ? PAL.woolWarm : PAL.woolMain;
  }
  return n > 0.52 ? PAL.woolLight : PAL.woolMain;
}

function shadeBactrianHead(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Characteristic Bactrian split upper lip & slit sand-shielding nostrils (z >= 62)
  if (z >= 62) {
    if (z >= 64 && Math.abs(nx) > 0.25 && Math.abs(nx) < 0.55 && ny > -0.1 && ny < 0.35) {
      return PAL.nostrilDark;
    }
    if (z >= 65 && Math.abs(x) === 0 && ny < 0.1) {
      return PAL.lipShade;
    }
    return n > 0.5 ? PAL.woolCream : PAL.woolLight;
  }
  // Shaggy dark wool crown forelock tuft (z = 41..47, ny > 0.65)
  if (z >= 41 && z <= 47 && ny > 0.65) {
    return n > 0.5 ? PAL.woolRuff : PAL.woolDeep;
  }
  if (ny < -0.35) return PAL.woolCream;
  return n > 0.5 ? PAL.woolLight : PAL.woolMain;
}

function shadeBactrianLeg(x, y, z) {
  const n = hash3(x, y, z);
  // Heavy shaggy upper-leg winter wool trousers (y >= 33)
  if (y >= 33) {
    return n > 0.48 ? PAL.woolRuff : PAL.woolWarm;
  }
  // Tough calloused desert knee pad around y = 21..23
  if (y >= 21 && y <= 23) return PAL.padCallous;
  return n > 0.5 ? PAL.woolLight : PAL.woolMain;
}

// Sturdy, deep-chested Bactrian camel trunk supporting twin humps (z = -32..+28)
const TRUNK_PROFILE = axialProfile([
  [-32, 50.0, 4.6, 4.8],
  [-28, 51.5, 9.4, 9.6],
  [-20, 52.0, 12.6, 12.6],
  [-10, 51.5, 13.6, 13.6],
  [0, 51.0, 14.0, 13.8],
  [10, 51.5, 13.6, 13.8],
  [18, 51.5, 11.8, 12.4],
  [24, 51.0, 9.0, 9.8],
  [28, 50.5, 5.4, 6.0],
]);

// Deep U-curved Bactrian neck dipping low before sweeping gracefully up to the head
const NECK_PROFILE = axialProfile([
  [14, 50.0, 8.2, 8.8],
  [18, 48.2, 7.8, 8.4],
  [24, 46.8, 7.2, 7.8],
  [30, 49.8, 6.6, 7.2],
  [36, 56.5, 6.0, 6.6],
  [41, 63.0, 5.6, 6.2],
  [44, 66.5, 5.2, 5.8],
]);

// Desert camel skull sloping to a split-lip muzzle (proven zero-defect oral cavity proportions)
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

// Natural tufted camel tail
const TAIL_PROFILE = axialProfile([
  [-44, 34.0, 1.4, 1.4],
  [-40, 41.0, 1.8, 1.8],
  [-36, 47.0, 2.2, 2.2],
  [-31, 50.5, 2.8, 2.8],
  [-25, 51.0, 3.2, 3.2],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.12, 0.12], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.16 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.56], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.38 }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.26, 0.52], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
    head: jointLimits('head', false, { rx: [-0.28, 0.48], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.36 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.26, 0.26], ry: [-0.26, 0.26], rz: [-0.28, 0.28] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.26, 0.26], ry: [-0.26, 0.26], rz: [-0.28, 0.28] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.24, 0.24], bend: 0.38 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.4, 0.4], ry: [-0.46, 0.46], rz: [-0.26, 0.26], bend: 0.42 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.6], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.44 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.74], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.48 }),
    hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.36 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.6], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.44 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.74], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.48 }),
    hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.36 }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.5, 0.56], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.44 }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.7, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.48 }),
    hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.36 }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.5, 0.56], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.44 }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.7, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.48 }),
    hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.36 }),
  };
}

// Helper to sculpt one upright shaggy Bactrian wool hump
function drawShaggyHump(draw, zCenter, peakY, rxBase, rzBase) {
  for (let y = 60; y <= peakY; y++) {
    const t = (y - 60) / Math.max(1, peakY - 60);
    const rx = rxBase * Math.sqrt(Math.max(0.02, 1 - t * t * 0.92));
    const rz = rzBase * Math.sqrt(Math.max(0.02, 1 - t * t * 0.92));
    const ixMax = Math.ceil(rx);
    const izMax = Math.ceil(rz);
    for (let dx = -ixMax; dx <= ixMax; dx++) {
      for (let dz = -izMax; dz <= izMax; dz++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dz * dz) / (rz * rz + 0.01);
        if (d <= 1.0) {
          const z = zCenter + dz;
          const n = hash3(dx, y, z);
          const col =
            t > 0.72
              ? n > 0.45
                ? PAL.woolDeep
                : PAL.woolRuff
              : t > 0.38
                ? n > 0.5
                  ? PAL.woolRuff
                  : PAL.woolWarm
                : n > 0.5
                  ? PAL.woolMain
                  : PAL.woolLight;
          draw.point(dx, y, z, col);
        }
      }
    }
  }
}

function buildBactrianCamelRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated camel oral cavity with herbivore cheek molars & tongue via oralSculpt
  const hinge = [0, 64, 46];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge,
    lip: (z) => Math.round(64.0 - Math.max(0, z - 46) * 0.42),
    tip: 66,
    skin: shadeBactrianHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const torsoPlug = loftSocketPlug(TRUNK_PROFILE, -2, -1, 0.26, 3);
  const neck0Plug = loftSocketPlug(NECK_PROFILE, 22, -1, 0.36, 3);
  const neck1Plug = loftSocketPlug(NECK_PROFILE, 34, -1, 0.36, 3);
  const headPlug = loftSocketPlug(HEAD_PROFILE, 42, -1, 0.4, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -31, 1, 0.36, 2);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -36, 1, 0.4, 2);
  const tail2Plug = loftSocketPlug(TAIL_PROFILE, -40, 1, 0.44, 2);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: buildJointLimits(),
    motionFit,
    motionProfile,
    availableActions,
    lodStep: 2,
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
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. PELVIS (shaggy sandy-brown hindquarters + tall upright REAR Bactrian hump, z = -32..0)
  part('pelvis', 'root', [0, 51, -16], [-15, 36, -34], [15, 81, 2], (draw) => {
    draw.loft(TRUNK_PROFILE, -32, 0, shadeBactrianCoat);
    // Prominent rear shaggy Bactrian wool hump centered at z = -14, peaking at y = 78
    drawShaggyHump(draw, -14, 78, 7.6, 8.6);
  });

  // 2. TORSO (deep shaggy ribcage + tall upright FRONT Bactrian hump separated by natural valley, z = -2..28)
  part('torso', 'pelvis', [0, 51, -2], [-15, 36, torsoPlug.from - 1], [15, 83, 30], (draw) => {
    torsoPlug.draw(draw.loft, () => PAL.woolMain);
    draw.loft(TRUNK_PROFILE, -2, 28, shadeBactrianCoat);
    // Prominent front shaggy Bactrian wool hump centered at z = +10, peaking at y = 80
    drawShaggyHump(draw, 10, 80, 7.8, 8.8);
  });

  // 3. NECK_0 (deep U-curving lower camel neck with thick hanging dark-brown throat beard, z = 22..35)
  part('neck_0', 'torso', [0, 48, 22], [-10, 32, neck0Plug.from - 1], [10, 62, 37], (draw) => {
    neck0Plug.draw(draw.loft, () => PAL.woolRuff);
    draw.loft(NECK_PROFILE, 22, 35, shadeBactrianCoat);
    // Heavy hanging Bactrian winter throat beard / ruff cascading beneath the deep U-curve
    draw.rod(
      [
        [0, 40.5, 22, 4.4],
        [0, 37.5, 27, 4.2],
        [0, 41.0, 33, 3.6],
      ],
      (x, y, z) => (hash3(x, y, z) > 0.45 ? PAL.woolRuff : PAL.woolDeep),
    );
  });

  // 4. NECK_1 (sweeping upper camel neck with shaggy throat ruff meeting the skull, z = 34..43)
  part('neck_1', 'neck_0', [0, 56, 34], [-9, 44, neck1Plug.from - 1], [9, 73, 45], (draw) => {
    neck1Plug.draw(draw.loft, () => PAL.woolMain);
    draw.loft(NECK_PROFILE, 34, 43, shadeBactrianCoat);
    draw.rod(
      [
        [0, 50.0, 36, 3.2],
        [0, 56.5, 41, 2.6],
      ],
      (x, y, z) => ((y + z) % 2 === 0 ? PAL.woolRuff : PAL.woolWarm),
    );
  });

  // 5. HEAD (desert-adapted Bactrian head, shaggy brow wool, long-lashed eyes, split-lip muzzle)
  partEye('head', 'neck_1', [0, 66, 42], [-10, 52, headPlug.from - 1], [10, 79, 70], (draw, setMat) => {
    // Transverse cheek/jowl housing rod BEFORE headPlug & draw.loft(..., mouth.upper)
    draw.rod([[-6.6, 64.5, 44.0, 4.4], [6.6, 64.5, 44.0, 4.4]], () => PAL.woolMain);
    headPlug.draw(draw.loft, () => PAL.woolMain);
    const isOral = (c) => c === mouth.meta.gum || c === mouth.meta.palate || c === mouth.meta.tongue || c === mouth.meta.throat;
    draw.loft(HEAD_PROFILE, 38, 68, (x, y, z, v, u, d) => {
      const c = mouth.upper(x, y, z, v, u, d);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 65)) return shadeBactrianHead(x, y, z, v, u);
      return c;
    });

    // Gentle desert camel eyes shielded by heavy shaggy brow & long protective lashes (semantic eyelid + cornea)
    for (const s of [-1, 1]) {
      for (let x = Math.min(s * 6, s * 7); x <= Math.max(s * 6, s * 7); x++) {
        for (let y = 67; y <= 70; y++) {
          for (let z = 47; z <= 50; z++) {
            const isCore = y >= 68 && y <= 69 && z >= 48 && z <= 49;
            if (isCore) {
              const col = (y === 69 && z === 49 && Math.abs(x) === 7) ? PAL.eyeGlint : PAL.eyeDark;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 70 || y === 67 || z === 47 || z === 50) {
              setMat(x, y, z, PAL.eyeLash, 'eyelid_skin');
            }
          }
        }
      }
    }
    // Natural shaggy winter forelock tuft atop the crown (z = 42..46, y = 74..77)
    draw.rod(
      [
        [0, 74.5, 42.5, 2.8],
        [0, 75.5, 45.5, 2.4],
      ],
      (x, y, z) => (hash3(x, y, z) > 0.5 ? PAL.woolRuff : PAL.woolDeep),
    );
  });

  // 6. JAW (articulated camel lower jaw with herbivore cheek molars & tongue via oralSculpt)
  part('jaw', 'head', hinge, [-9, 51, 42], [9, 68, 67], (draw) => {
    const isOral = (c) => c === mouth.meta.gum || c === mouth.meta.palate || c === mouth.meta.tongue || c === mouth.meta.throat;
    draw.loft(HEAD_PROFILE, 45, 67, (x, y, z, v, u, d) => {
      const c = mouth.lower(x, y, z, v, u, d);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.50 || z >= 65)) return shadeBactrianHead(x, y, z, v, u);
      return c;
    });
    for (const s of [-1, 1]) {
      for (const zm of [54, 57, 60]) {
        draw.point(s * 3, 57, zm, PAL.molarIvory);
      }
    }
  });

  // 7-8. SMALL ROUNDED FUZZY BACTRIAN EARS (`ear_L`, `ear_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -12 : 4;
    const x1 = s < 0 ? -4 : 12;
    part(`ear_${tag}`, 'head', [s * 6, 72, 40], [x0, 70, 37], [x1, 78, 43], (draw) => {
      draw.rod(
        [
          [s * 6.0, 72.5, 40.2, 1.8],
          [s * 8.4, 74.6, 39.8, 1.6],
          [s * 9.6, 76.0, 39.6, 1.1],
        ],
        (x, y, z) => (z > 40 ? PAL.earInner : PAL.woolWarm),
      );
    });
  }

  // 9-11. NATURAL TUFTED BACTRIAN TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 50, -31], [-4, 44, -38], [4, 54, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => PAL.woolMain);
    draw.loft(TAIL_PROFILE, -36, -31, shadeBactrianCoat);
  });

  part('tail_1', 'tail_0', [0, 47, -36], [-4, 28, -47], [4, 50, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => PAL.woolMain);
    draw.loft(TAIL_PROFILE, -44, -36, shadeBactrianCoat);
    // Shaggy dark-brown tail switch tuft
    draw.rod(
      [
        [0, 34.0, -44.0, 1.8],
        [0, 30.0, -45.0, 2.2],
      ],
      () => PAL.woolDeep,
    );
  });

  // 12-23. FOUR STURDY CAMEL LEGS WITH BROAD CUSHIONED TWO-TOED GOBI FOOTPADS FLUSH AT y = 0
  const legs = [
    ['FL', 'torso', -1, 14, 15],
    ['FR', 'torso', 1, 14, 15],
    ['BL', 'pelvis', -1, -20, -21],
    ['BR', 'pelvis', 1, -20, -21],
  ];

  for (const [idTag, parentBone, s, zHip, zFoot] of legs) {
    const xHip = s * 9;
    const xMin = xHip - 6;
    const xMax = xHip + 6;
    const zMin = Math.min(zHip, zFoot) - 6;
    const zMax = Math.max(zHip, zFoot) + 7;

    // Upper sturdy camel leg with shaggy winter wool trousers (y = 22..48)
    part(`leg_${idTag}_upper`, parentBone, [xHip, 44, zHip], [xMin, 20, zMin], [xMax, 52, zMax], (draw) => {
      draw.rod(
        [
          [xHip, 48.0, zHip, 4.6],
          [xHip, 38.0, zHip, 3.8],
          [xHip, 29.0, zHip - 0.5, 3.0],
          [xHip, 22.0, zFoot, 2.8],
        ],
        shadeBactrianLeg,
      );
    });

    // Lower tall slender camel cannon leg (y = 5..24)
    part(`leg_${idTag}_lower`, `leg_${idTag}_upper`, [xHip, 22, zFoot], [xMin, 4, zMin], [xMax, 26, zMax], (draw) => {
      draw.rod(
        [
          [xHip, 23.5, zFoot, 2.8],
          [xHip, 14.0, zFoot, 2.2],
          [xHip, 6.0, zFoot, 2.4],
        ],
        shadeBactrianLeg,
      );
    });

    // Broad cushioned two-toed Gobi desert footpad resting strictly flush at y = 0 (y = 0..7)
    part(`hoof_${idTag}`, `leg_${idTag}_lower`, [xHip, 6, zFoot], [xMin, 0, zMin], [xMax, 9, zMax + 2], (draw) => {
      draw.rod(
        [
          [xHip, 7.0, zFoot, 2.3],
          [xHip, 4.0, zFoot + 0.6, 2.7],
          [xHip, 2.0, zFoot + 1.4, 3.4],
        ],
        () => PAL.woolLight,
      );
      // Wide cushioned Gobi leather footpad flush at y = 0
      for (let y = 0; y <= 2; y++) {
        const radX = y === 0 ? 4.0 : 3.6;
        const radZ = y === 0 ? 4.4 : 4.0;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 5; dz++) {
            if ((dx * dx) / (radX * radX) + ((dz - 1) * (dz - 1)) / (radZ * radZ) <= 1.0) {
              const col = y === 0 ? PAL.padSole : PAL.padCallous;
              draw.point(xHip + dx, y, zFoot + dz, col);
            }
          }
        }
      }
      // Paired dark camel toenails at the front of the two-toed pad
      for (const tx of [-2, 2]) {
        draw.point(xHip + tx, 0, zFoot + 5, PAL.nailDark);
        draw.point(xHip + tx, 1, zFoot + 5, PAL.nailDark);
        draw.point(xHip + tx, 1, zFoot + 4, PAL.nailDark);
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
  const handle = buildBactrianCamelRig(ASSET_ID, ctx);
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

const BACTRIAN_CAMEL_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '双峰绒驼',
  nameEn: 'Bactrian Wool Camel',
  sizeTier: 'large_beast',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildBactrianCamelRig(ASSET_ID, {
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
  name: '双峰绒驼',
  nameEn: 'Bactrian Wool Camel',
  lore: '草原与戈壁商路常见的朴素自然双峰绒驼，通体覆盖沙褐厚实冬绒与深褐垂髯长颈毛，背负前后两座高耸直立双驼峰，生有防沙裂唇驼吻与宽厚耐走的双趾戈壁肉垫。',
  category: 'fauna',
  subCategory: 'steppe_bactrian_camel',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.72, h: 1.8, d: 2.55 }),
  tags: Object.freeze(['fauna', 'camel', 'bactrian_camel', 'steppe_caravan', 'natural_wildlife']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 136,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'shaggy_wool']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'bactrian_wool_camel',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  availableActions,
  motionFit,
  polymorphicInstance: BACTRIAN_CAMEL_ARCHETYPE_INSTANCE,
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
