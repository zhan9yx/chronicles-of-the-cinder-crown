/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_sulfur_twinhorn_bull.js
 * Wave-9B (W9B-03) Quadruped Anatomy V2 upgrade:
 * `c11_mhb_mon_sulfur_twinhorn_bull` (Sulfur-Plume Twinhorn Crater Bull).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

export const ITEM_ID = 'c11_mhb_mon_sulfur_twinhorn_bull';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE_M = 0.016;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.92, 0.65, 0.18]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#2b241e',
  lipHex: '#312620',
  backingHex: '#1b1410',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('SulfurTwinhornBull invalid EXPRESSION_SPEC');
}

const BULL_HEAD_PIVOT = [0, 74, 46];
const B_EYE_X = 9.6;
const B_EYE_Y = 76;
const B_EYE_Z = 58;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.16,
        0.016,
        0.16
      ],
      "max": [
        -0.128,
        0.064,
        0.24
      ]
    },
    "center": [
      -0.136,
      0.04,
      0.2
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0a626",
    "eyelidHex": "#4b3b2c",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.144,
        0.016,
        0.16
      ],
      "max": [
        0.176,
        0.064,
        0.24
      ]
    },
    "center": [
      0.152,
      0.04,
      0.2
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0a626",
    "eyelidHex": "#4b3b2c",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const availableActions = Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death', 'special']);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.65,
  sway: 0.036,
  lateral: 0.025,
  counter: 0.038,
  tailLag: 0.35,
  breathHz: 0.42,
  breath: 0.012,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58], bend: 0.14 }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58], bend: 0.14 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.32], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.3, 0.36], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.42 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.45], ry: [-0.42, 0.42], rz: [-0.18, 0.18] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.56], ry: [-0.18, 0.18], rz: [-0.24, 0.24], bend: 0.48 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.55 }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.56], ry: [-0.18, 0.18], rz: [-0.24, 0.24], bend: 0.48 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.55 }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.56], ry: [-0.18, 0.18], rz: [-0.24, 0.24], bend: 0.48 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.55 }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.56], ry: [-0.18, 0.18], rz: [-0.24, 0.24], bend: 0.48 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.55 }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.14, 0.14], bend: 0.36 }),
});

export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.176, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.176, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.176, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.176, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.03, 0.28]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const PAL = Object.freeze({
  hide: 0x3b3532,
  hideDark: 0x262120,
  hideWarm: 0x4f4138,
  armorPlate: 0x5c554f,
  armorRim: 0x72695f,
  mane: 0x1e1b1a,
  maneAsh: 0x383431,
  sulfurBright: 0xf0d63a,
  sulfurDeep: 0xba9a1e,
  sulfurEmber: 0x7d5718,
  nostrilChar: 0x120f0f,
  hornBase: 0x463d34,
  hornMid: 0x7d6c52,
  hornTip: 0xc2aa76,
  muzzle: 0x241e1d,
  hoof: 0x181616,
  irisDark: 0xd07e12,
  irisBright: 0xf5c23c,
  pupil: 0x14100c,
  sclera: 0xeae2d2,
  catchlight: 0xfff6d4,
  eyelid: 0x4b3b2c,
  tailTip: 0x23201e,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const BULL_TORSO = anatomicalProfile([
  { z: -48, cy: 62, rx: 11, ryTop: 10, ryBot: 10 },
  { z: -34, cy: 64, rx: 19, ryTop: 18, ryBot: 18 },
  { z: -12, cy: 66, rx: 21, ryTop: 20, ryBot: 20 },
  { z: 12, cy: 69, rx: 24, ryTop: 23, ryBot: 22 },
  { z: 28, cy: 73, rx: 26, ryTop: 27, ryBot: 24 },
  { z: 42, cy: 71, rx: 19, ryTop: 19, ryBot: 19 },
]);

const BULL_HEAD = anatomicalProfile([
  { z: 46, cy: 74, rx: 11.5, ryTop: 11.0, ryBot: 9.0 },
  { z: 58, cy: 73, rx: 11.0, ryTop: 10.5, ryBot: 8.5 },
  { z: 68, cy: 69, rx: 8.5, ryTop: 7.5, ryBot: 7.0 },
  { z: 75, cy: 67, rx: 6.5, ryTop: 5.5, ryBot: 5.5 },
]);

const bullCoat = (x, y, z) => coatFlowRelief(x, y, z, 1.4, 0.22, 349);

function shadeBullHide(x, y, z) {
  const h = hash3(x, y, z);
  if (z > 6 && y > 78) return { color: h > 0.5 ? PAL.armorRim : PAL.armorPlate, mat: 'hide' };
  if (z > 18 && y < 52) return { color: h > 0.4 ? PAL.mane : PAL.maneAsh, mat: 'fur' };
  if (y < 48) return { color: PAL.hideDark, mat: 'hide' };
  if (h > 0.65) return { color: PAL.hideWarm, mat: 'hide' };
  return { color: h > 0.35 ? PAL.hide : PAL.hideDark, mat: 'hide' };
}

function shadeBullHead(x, y, z) {
  if (z > 67) return { color: hash3(x, y, z) > 0.6 ? PAL.hideDark : PAL.muzzle, mat: 'hide' };
  if (y > 79 && z < 60) return { color: PAL.armorRim, mat: 'hide' };
  return { color: hash3(x, y, z) > 0.5 ? PAL.hide : PAL.hideDark, mat: 'hide' };
}

function buildSulfurTwinhornBullRig(assetId = ITEM_ID, ctx = {}) {
  const jawPivot = [0, 67, 54];
  const mouth = oralSculpt(
    (z) => {
      const s = BULL_HEAD(Math.max(46, Math.min(75, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 67.5, tip: 73, baleen: false, skin: () => PAL.muzzle, gum: PAL.muzzle, palate: 0x52282a, tongue: 0x9c4850 }
  );

  const rigH = rig(assetId, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 62, -26], [-28, 36, -54], [28, 88, -2], ({ loft }) => {
    loft(BULL_TORSO, -48, -6, shadeBullHide, { relief: bullCoat, maxReliefPad: 1.8 });
  });

  part('torso', 'pelvis', [0, 67, -6], [-32, 34, -14], [32, 118, 46], ({ loft, plug, sweep }) => {
    plug(BULL_TORSO, -6, -1, 0.35, PAL.hideDark, 2);
    loft(BULL_TORSO, -6, 42, shadeBullHide, { relief: bullCoat, maxReliefPad: 2.0 });
    // Shaggy dewlap brisket mane
    sweep(
      [
        { x: 0, y: 60, z: 36, rx: 9.0, ry: 8.5 },
        { x: 0, y: 50, z: 34, rx: 7.5, ry: 7.5 },
        { x: 0, y: 45, z: 24, rx: 6.0, ry: 5.5 },
      ],
      (x, y, z) => ({ color: hash3(x, y, z) > 0.45 ? PAL.mane : PAL.maneAsh, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    // Grounded dorsal sulfur crystal spikes (deeply rooted inside spine)
    const spikes = [
      { z: 30, y0: 94, y1: 112, r0: 4.5, x: 0 },
      { z: 22, y0: 92, y1: 109, r0: 4.0, x: -4 },
      { z: 16, y0: 88, y1: 106, r0: 3.8, x: 4 },
      { z: 6, y0: 85, y1: 100, r0: 3.6, x: -2 },
      { z: -2, y0: 83, y1: 96, r0: 3.2, x: 2 },
    ];
    for (const sp of spikes) {
      sweep(
        [
          { x: sp.x, y: sp.y0, z: sp.z, rx: sp.r0, ry: sp.r0 },
          { x: sp.x, y: Math.round((sp.y0 + sp.y1) * 0.5), z: sp.z - 2, rx: sp.r0 * 0.72, ry: sp.r0 * 0.72 },
          { x: sp.x, y: sp.y1, z: sp.z - 4, rx: 1.2, ry: 1.2 },
        ],
        (x, y) => ({ color: y > (sp.y0 + sp.y1) * 0.52 ? PAL.sulfurBright : PAL.sulfurDeep, mat: 'crystal' }),
        { capStart: true, capEnd: true }
      );
    }
  });

  part('neck_0', 'torso', [0, 72, 34], [-22, 50, 18], [22, 96, 54], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 70, z: 22, rx: 4.5, ry: 4.2 },
        { x: 0, y: 70, z: 24, rx: 9.8, ry: 9.4 },
        { x: 0, y: 70.5, z: 27, rx: 14.2, ry: 13.8 },
        { x: 0, y: 71, z: 32, rx: 17.5, ry: 17.0 },
        { x: 0, y: 73, z: 41, rx: 15.0, ry: 14.5 },
        { x: 0, y: 74, z: 48, rx: 12.2, ry: 11.8 },
      ],
      (x, y, z) => ({ color: y > 81 || y < 60 ? PAL.mane : PAL.hide, mat: y > 81 ? 'fur' : 'hide' }),
      { capStart: true, capEnd: true, endCollar: { length: 4, bendRad: 0.32 } }
    );
  });

  part('head', 'neck_0', BULL_HEAD_PIVOT, [-18, 58, 42], [18, 92, 80], ({ point, clear, loft }) => {
    loft(BULL_HEAD, 46, 75, shadeBullHead, { maxReliefPad: 1.5 });
    // Deep recessed dark-charcoal nostrils with subtle inner muted amber ember core
    for (const s of [-1, 1]) {
      clear(s * 3, 66, 75);
      clear(s * 3, 67, 75);
      clear(s * 4, 67, 75);
      clear(s * 3, 66, 74);
      point(s * 3, 67, 74, PAL.nostrilChar, 'hide');
      point(s * 4, 67, 74, PAL.nostrilChar, 'hide');
      point(s * 4, 66, 74, PAL.nostrilChar, 'hide');
      point(s * 2, 66, 74, PAL.nostrilChar, 'hide');
      point(s * 3, 66, 73, PAL.sulfurEmber, 'hide');
      point(s * 3, 65, 74, PAL.nostrilChar, 'hide');
    }
    point(0, 65, 75, PAL.nostrilChar, 'hide');
    point(0, 66, 75, PAL.nostrilChar, 'hide');
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: BULL_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE_M,
      eyeXAbs: B_EYE_X,
      eyeY: B_EYE_Y,
      eyeZ: B_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark,
      irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil,
      scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight,
      eyelidHex: PAL.eyelid,
      browHex: PAL.mane,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 58, 50], [10, 72, 76], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 66, z: 54, rx: 6.8, ry: 3.4 },
        { x: 0, y: 64.5, z: 64, rx: 5.5, ry: 2.8 },
        { x: 0, y: 64, z: 73, rx: 4.5, ry: 2.2 },
      ],
      () => ({ color: PAL.muzzle, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 8, 81, 51], [s < 0 ? -38 : 4, 72, 42], [s < 0 ? -4 : 38, 108, 86], ({ sweep }) => {
      sweep(
        [
          { x: s * 8, y: 81, z: 51, rx: 5.2, ry: 5.0 },
          { x: s * 18, y: 83, z: 52, rx: 4.6, ry: 4.4 },
          { x: s * 27, y: 84, z: 59, rx: 3.6, ry: 3.5 },
          { x: s * 29, y: 89, z: 69, rx: 2.6, ry: 2.5 },
          { x: s * 22, y: 96, z: 77, rx: 1.4, ry: 1.4 },
        ],
        (x, y, z) => ({
          color: z > 70 ? PAL.hornTip : z < 56 ? PAL.hornBase : PAL.hornMid,
          mat: 'horn',
        }),
        { capStart: true, capEnd: true }
      );
    });

    const ex = s * 10;
    part(`ear_${side}`, 'head', [ex, 78, 49], [Math.min(ex, ex + s * 14) - 3, 70, 42], [Math.max(ex, ex + s * 14) + 3, 84, 56], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 78, z: 49, rx: 2.8, ry: 2.6 },
          { x: ex + s * 6, y: 77, z: 47, rx: 2.4, ry: 2.0 },
          { x: ex + s * 10, y: 75, z: 45, rx: 1.4, ry: 1.3 },
        ],
        () => ({ color: PAL.hideWarm, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 62, -45], [-8, 34, -58], [8, 70, -38], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 63, z: -43, rx: 3.8, ry: 3.8 },
        { x: 0, y: 52, z: -49, rx: 2.6, ry: 2.6 },
        { x: 0, y: 40, z: -51, rx: 2.0, ry: 2.0 },
      ],
      () => ({ color: PAL.hideDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  part('tail_1', 'tail_0', [0, 40, -51], [-8, 18, -58], [8, 45, -44], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 41, z: -51, rx: 2.4, ry: 2.4 },
        { x: 0, y: 31, z: -52, rx: 3.8, ry: 3.8 },
        { x: 0, y: 23, z: -51, rx: 2.8, ry: 2.8 },
      ],
      (x, y, z) => ({ color: y < 29 && hash3(x, y, z) > 0.55 ? PAL.sulfurDeep : PAL.tailTip, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 24, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 24, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -28, midZ: -32, kneeZ: -31, footZ: -28, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -28, midZ: -32, kneeZ: -31, footZ: -28, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 14;
    part(`leg_${id}_upper`, parent, [x, 54, topZ], [x - 12, 28, Math.min(topZ, midZ) - 12], [x + 12, 66, Math.max(topZ, midZ) + 12], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 58, z: topZ, rxLat: 8.2, rxMed: 7.4, rFront: 8.4, rBack: 8.6 },
            { x, y: 44, z: midZ + 1, rxLat: 6.4, rxMed: 5.8, rFront: 6.5, rBack: 6.6 },
            { x, y: 32, z: kneeZ, rxLat: 5.1, rxMed: 4.8, rFront: 5.1, rBack: 5.2 },
          ]
          : [
            { x, y: 56, z: topZ, rxLat: 8.8, rxMed: 7.8, rFront: 9.2, rBack: 9.4 },
            { x, y: 43, z: midZ + 2, rxLat: 6.5, rxMed: 5.8, rFront: 6.8, rBack: 7.0 },
            { x, y: 32, z: kneeZ, rxLat: 5.2, rxMed: 4.8, rFront: 5.2, rBack: 5.5 },
          ],
        (lx, ly, lz) => (front && ly > 44 ? { color: PAL.armorPlate, mat: 'hide' } : shadeBullHide(lx, ly, lz)),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 32, kneeZ], [x - 9, 6, Math.min(kneeZ, footZ) - 9], [x + 9, 36, Math.max(kneeZ, footZ) + 9], ({ limb }) => {
      limb(
        [
          { x, y: 33, z: kneeZ, rxLat: 5.0, rxMed: 4.7, rFront: 5.0, rBack: 5.2 },
          { x, y: 21, z: (kneeZ + footZ) * 0.5, rxLat: 4.6, rxMed: 4.4, rFront: 4.6, rBack: 4.9 },
          { x, y: 11, z: footZ, rxLat: 4.8, rxMed: 4.5, rFront: 4.8, rBack: 5.0 },
        ],
        () => ({ color: PAL.hideDark, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 11, footZ], [x - 11, 0, footZ - 11], [x + 11, 14, footZ + 12], ({ hoof, clear }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 11,
        pasternR: front ? 4.5 : 4.8,
        hoofRadiusX: front ? 5.8 : 6.5,
        hoofLenBack: front ? 5.4 : 6.2,
        hoofLenFront: front ? 6.6 : 7.2,
        hoofHeight: 6,
        pasternFwd: 1.3,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: PAL.hideDark,
          coronet: PAL.armorRim,
          hoofRim: 0x3b3634,
          hoofMid: 0x282424,
          hoofDark: PAL.hoof,
        },
      });
      // Distinct anterior cloven cleft between crater bull claws
      for (let cy = 0; cy <= 4; cy++) {
        clear(x, cy, footZ + 6);
        clear(x, cy, footZ + 7);
        clear(x, cy, footZ + 8);
      }
    });
  }

  const out = rigH.complete();
  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = EYE_PROFILE;
  out.eyeSockets = sockets;
  out.availableActions = availableActions;
  out.motionProfile = motionProfile;
  out.motionFit = motionFit;
  return out;
}

export class SulfurTwinhornBullAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '硫烟双角牛',
      nameEn: 'Sulfur-Plume Twinhorn Crater Bull',
      ecosystemBiome: 'volcanic_scorch',
      rigCategory: 'quadruped',
      sizeTier: 'large',
    });
  }
  buildVisual(ctx = {}) { return buildSulfurTwinhornBullRig(ITEM_ID, ctx); }
}

export function buildVisual(ctx = {}) { return buildSulfurTwinhornBullRig(ITEM_ID, ctx); }
export function build(ctx = {}) { return buildSulfurTwinhornBullRig(ITEM_ID, ctx); }
export function createInstance(ctx = {}) { return buildSulfurTwinhornBullRig(ITEM_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '硫烟双角牛',
  nameEn: 'Sulfur-Plume Twinhorn Crater Bull',
  domain: 'monsters',
  ecosystemBiome: 'volcanic_scorch',
  polityId: 'marches_ironthorn',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  voxelSizeMeters: VOXEL_SIZE_M,
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions,
  motionProfile,
  motionFit,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
