/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_redhorn_aurochs.js
 * Wave-9B (W9B-03) Quadruped Anatomy V2 upgrade:
 * `c6_mhe_redhorn_aurochs` (Redhorn Wild Aurochs / 赤角原牛).
 */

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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c6_mhe_redhorn_aurochs';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE = 0.016;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.91, 0.71, 0.33]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#2e221b',
  lipHex: '#3b2c22',
  backingHex: '#1f1612',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('RedhornAurochs invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 76, 48];
const EYE_X = 9.5;
const EYE_Y = 78;
const EYE_Z = 60;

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
      -0.144,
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
    "irisHex": "#e8b654",
    "eyelidHex": "#544438",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.128,
        0.016,
        0.16
      ],
      "max": [
        0.16,
        0.064,
        0.24
      ]
    },
    "center": [
      0.144,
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
    "irisHex": "#e8b654",
    "eyelidHex": "#544438",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);

export const MOTION_PROFILE = Object.freeze({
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
  pelvis: jointLimits('pelvis', true, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.24, 0.24], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.49], ry: [-0.42, 0.42], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.38], ry: [-0.42, 0.42], rz: [-0.21, 0.21] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  horn_L: jointLimits('horn_L', false, { rx: [-0.08, 0.08], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  horn_R: jointLimits('horn_R', false, { rx: [-0.08, 0.08], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.4, 0.4] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.4, 0.4] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.45], ry: [-0.45, 0.45], rz: [-0.18, 0.18] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.35, 0.45], ry: [-0.45, 0.45], rz: [-0.18, 0.18] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
});

export const MOTION_FIT = Object.freeze({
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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -6.5 * VOXEL_SIZE, 18.0 * VOXEL_SIZE]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const PAL = Object.freeze({
  coat: 0x3b2c23,
  coatDark: 0x241a15,
  coatRusset: 0x6b3a28,
  dorsalStripe: 0xab8e68,
  maneDark: 0x211915,
  maneRusset: 0x5c2e1e,
  hornBase: 0xc2b294,
  hornMid: 0xa23a2c,
  hornTip: 0x6b1814,
  muzzle: 0x2c231f,
  nostrilRing: 0x736355,
  hoof: 0x1a1c20,
  irisDark: 0xc88e28,
  irisBright: 0xf0c25c,
  pupil: 0x14100c,
  sclera: 0xeae2d2,
  catchlight: 0xfff5d8,
  eyelid: 0x544438,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const AUROCHS_TORSO = anatomicalProfile([
  { z: -50, cy: 63, rx: 11, ryTop: 10, ryBot: 10 },
  { z: -36, cy: 65, rx: 19, ryTop: 18, ryBot: 18 },
  { z: -12, cy: 67, rx: 21, ryTop: 20, ryBot: 20 },
  { z: 14, cy: 71, rx: 24, ryTop: 24, ryBot: 22 },
  { z: 32, cy: 75, rx: 26, ryTop: 28, ryBot: 24 },
  { z: 44, cy: 73, rx: 18, ryTop: 19, ryBot: 18 },
]);

const AUROCHS_HEAD = anatomicalProfile([
  { z: 48, cy: 76, rx: 11.2, ryTop: 10.8, ryBot: 9.0 },
  { z: 60, cy: 75, rx: 10.6, ryTop: 10.2, ryBot: 8.4 },
  { z: 70, cy: 71, rx: 8.4, ryTop: 7.4, ryBot: 6.8 },
  { z: 77, cy: 69, rx: 6.4, ryTop: 5.5, ryBot: 5.4 },
]);

const coatRelief = (x, y, z) => coatFlowRelief(x, y, z, 1.5, 0.25, 353);

function shadeAurochs(x, y, z) {
  const h = hash3(x, y, z);
  if (Math.abs(x) <= 2 && z < 26 && y > 82) return { color: PAL.dorsalStripe, mat: 'hide' };
  if (z > 20 && y > 76) return { color: h > 0.45 ? PAL.maneRusset : PAL.maneDark, mat: 'fur' };
  if (y < 49) return { color: PAL.coatDark, mat: 'hide' };
  if (h > 0.56) return { color: PAL.coatRusset, mat: 'hide' };
  return { color: h > 0.35 ? PAL.coat : PAL.coatDark, mat: 'hide' };
}

function shadeHead(x, y, z) {
  if (z > 71) return { color: PAL.muzzle, mat: 'hide' };
  if (z > 67) return { color: PAL.nostrilRing, mat: 'hide' };
  if (y > 81 && Math.abs(x) < 5) return { color: PAL.maneRusset, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.55 ? PAL.coatDark : PAL.coat, mat: 'hide' };
}

export function buildRedhornAurochsRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 69, 56];
  const mouth = oralSculpt(
    (z) => {
      const s = AUROCHS_HEAD(Math.max(48, Math.min(77, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 69.5, tip: 75, baleen: false, skin: () => PAL.muzzle, gum: PAL.muzzle, palate: 0x56292b, tongue: 0xa04a52 }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 63, -28], [-28, 36, -56], [28, 90, -2], ({ loft }) => {
    loft(AUROCHS_TORSO, -50, -6, shadeAurochs, { relief: coatRelief, maxReliefPad: 1.8 });
  });

  part('torso', 'pelvis', [0, 69, -6], [-32, 34, -14], [32, 114, 48], ({ loft, plug, sweep }) => {
    plug(AUROCHS_TORSO, -6, -1, 0.35, PAL.coatDark, 2);
    loft(AUROCHS_TORSO, -6, 44, shadeAurochs, { relief: coatRelief, maxReliefPad: 2.0 });
    // Thick shaggy shoulder hump mane crest
    sweep(
      [
        { x: 0, y: 98, z: 36, rx: 8.5, ry: 7.5 },
        { x: 0, y: 100, z: 26, rx: 7.5, ry: 6.5 },
        { x: 0, y: 93, z: 14, rx: 5.5, ry: 4.5 },
        { x: 0, y: 86, z: 2, rx: 3.5, ry: 3.0 },
      ],
      (x, y, z) => ({ color: hash3(x, y, z) > 0.45 ? PAL.maneRusset : PAL.maneDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  part('neck_0', 'torso', [0, 74, 36], [-22, 52, 20], [22, 98, 62], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 73, z: 34, rx: 17.5, ry: 17.2 },
        { x: 0, y: 75, z: 43, rx: 14.8, ry: 14.5 },
        { x: 0, y: 76, z: 50, rx: 12.0, ry: 11.6 },
      ],
      (x, y, z) => ({ color: y > 82 || y < 62 ? PAL.maneDark : hash3(x, y, z) > 0.4 ? PAL.maneRusset : PAL.coat, mat: 'fur' }),
      { capStart: true, capEnd: true, startCollar: { length: 5, bendRad: 0.35 }, endCollar: { length: 4, bendRad: 0.32 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-18, 60, 44], [18, 94, 82], ({ point, clear, loft }) => {
    loft(AUROCHS_HEAD, 48, 77, shadeHead, { maxReliefPad: 1.5 });
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X,
      eyeY: EYE_Y,
      eyeZ: EYE_Z,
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
      browHex: PAL.maneDark,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 60, 52], [10, 74, 78], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 68, z: 56, rx: 6.6, ry: 3.4 },
        { x: 0, y: 66.5, z: 66, rx: 5.4, ry: 2.7 },
        { x: 0, y: 66, z: 75, rx: 4.4, ry: 2.2 },
      ],
      () => ({ color: PAL.muzzle, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 8, 83, 53], [s < 0 ? -40 : 4, 74, 44], [s < 0 ? -4 : 40, 114, 92], ({ sweep }) => {
      sweep(
        [
          { x: s * 8, y: 83, z: 53, rx: 4.8, ry: 4.6 },
          { x: s * 19, y: 86, z: 53, rx: 4.4, ry: 4.2 },
          { x: s * 29, y: 87, z: 61, rx: 3.6, ry: 3.4 },
          { x: s * 32, y: 92, z: 73, rx: 2.5, ry: 2.4 },
          { x: s * 24, y: 101, z: 82, rx: 1.3, ry: 1.3 },
        ],
        (x, y, z) => ({
          color: z > 74 ? PAL.hornTip : z < 58 ? PAL.hornBase : PAL.hornMid,
          mat: 'horn',
        }),
        { capStart: true, capEnd: true }
      );
    });

    const ex = s * 10;
    part(`ear_${side}`, 'head', [ex, 80, 51], [Math.min(ex, ex + s * 15) - 3, 72, 44], [Math.max(ex, ex + s * 15) + 3, 86, 58], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 80, z: 51, rx: 2.6, ry: 2.4 },
          { x: ex + s * 6, y: 81, z: 49, rx: 2.2, ry: 1.9 },
          { x: ex + s * 11, y: 80, z: 47, rx: 1.3, ry: 1.2 },
        ],
        () => ({ color: PAL.coatRusset, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 63, -47], [-8, 34, -60], [8, 72, -40], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 64, z: -45, rx: 3.6, ry: 3.6 },
        { x: 0, y: 52, z: -51, rx: 2.4, ry: 2.4 },
        { x: 0, y: 39, z: -53, rx: 1.9, ry: 1.9 },
      ],
      () => ({ color: PAL.coatDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  part('tail_1', 'tail_0', [0, 39, -53], [-8, 18, -60], [8, 44, -46], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 40, z: -53, rx: 2.3, ry: 2.3 },
        { x: 0, y: 30, z: -54, rx: 3.9, ry: 3.9 },
        { x: 0, y: 22, z: -53, rx: 2.9, ry: 2.9 },
      ],
      (x, y, z) => ({ color: hash3(x, y, z) > 0.5 ? PAL.maneRusset : PAL.maneDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 26, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 26, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -30, midZ: -36, kneeZ: -35, footZ: -30, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -30, midZ: -36, kneeZ: -35, footZ: -30, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 14;
    part(`leg_${id}_upper`, parent, [x, 55, topZ], [x - 12, 28, Math.min(topZ, midZ) - 12], [x + 12, 68, Math.max(topZ, midZ) + 12], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 59, z: topZ, rxLat: 8.2, rxMed: 7.4, rFront: 8.6, rBack: 8.6 },
            { x, y: 44, z: midZ + 1, rxLat: 6.4, rxMed: 5.8, rFront: 6.5, rBack: 6.6 },
            { x, y: 32, z: kneeZ, rxLat: 5.1, rxMed: 4.8, rFront: 5.1, rBack: 5.2 },
          ]
          : [
            { x, y: 57, z: topZ, rxLat: 9.0, rxMed: 8.0, rFront: 9.4, rBack: 9.5 },
            { x, y: 43, z: midZ + 2, rxLat: 6.6, rxMed: 5.8, rFront: 6.9, rBack: 7.1 },
            { x, y: 32, z: kneeZ, rxLat: 5.2, rxMed: 4.8, rFront: 5.2, rBack: 5.5 },
          ],
        (lx, ly, lz) => shadeAurochs(lx, ly, lz),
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
        () => ({ color: PAL.coatDark, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 11, footZ], [x - 11, 0, footZ - 10], [x + 11, 14, footZ + 12], ({ hoof, clear }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 11,
        pasternR: front ? 4.6 : 4.8,
        hoofRadiusX: front ? 6.2 : 6.8,
        hoofLenBack: front ? 5.4 : 5.8,
        hoofLenFront: front ? 6.8 : 7.2,
        hoofHeight: 6,
        pasternFwd: 1.3,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: PAL.coatDark,
          coronet: 0x5d5044,
          hoofRim: 0x3a373b,
          hoofMid: 0x26262b,
          hoofDark: PAL.hoof,
        },
      });
      // Distinct anterior cloven cleft between heavy aurochs toes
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
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

const AUROCHS_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '赤角原牛',
  nameEn: 'Redhorn Wild Aurochs',
  ecosystemBiome: 'steppe_crag',
  rigCategory: 'quadruped',
  sizeTier: 'large',
});

export function buildVisual(ctx = {}) { return buildRedhornAurochsRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildRedhornAurochsRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildRedhornAurochsRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '赤角原牛',
  nameEn: 'Redhorn Wild Aurochs',
  domain: 'monsters',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  voxelSizeMeters: VOXEL_SIZE,
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: AUROCHS_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
