/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_greysail_twinsaddle_mule.js
 * Wave-9B (W9B-03) Quadruped Anatomy V2 upgrade:
 * `c9_pet_greysail_twinsaddle_mule` (Greysail Twinsaddle Mule / 灰帆双鞍骡).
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

export const ASSET_ID = 'c9_pet_greysail_twinsaddle_mule';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.014;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.32, 0.34, 0.40]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#4f5a66',
  lipHex: '#3c4045',
  backingHex: '#1f1c1a',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('GreysailTwinsaddleMule invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 88, 52];
const EYE_X = 7.4;
const EYE_Y = 89;
const EYE_Z = 60;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.098,
        0,
        0.084
      ],
      "max": [
        -0.07,
        0.042,
        0.154
      ]
    },
    "center": [
      -0.077,
      0.021,
      0.119
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#6c7782",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.084,
        0,
        0.084
      ],
      "max": [
        0.112,
        0.042,
        0.154
      ]
    },
    "center": [
      0.091,
      0.021,
      0.119
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#6c7782",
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
  neck_0: jointLimits('neck_0', false, { rx: [-0.52, 0.59], ry: [-0.45, 0.45], rz: [-0.21, 0.21] }),
  head: jointLimits('head', false, { rx: [-0.52, 0.45], ry: [-0.49, 0.49], rz: [-0.21, 0.21] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.4, 0.4] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.4, 0.4] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.52], ry: [-0.49, 0.49], rz: [-0.18, 0.18] }),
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
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.096, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.096, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.096, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.096, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -6.5 * VOXEL_SIZE, 18.0 * VOXEL_SIZE]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const PAL = Object.freeze({
  coat: 0x8f9aa6,
  coatDark: 0x5c6672,
  coatLight: 0xdce2e8,
  dorsalStripe: 0x2f363d,
  mane: 0x2b3036,
  muzzle: 0xcfd6dc,
  muzzleTip: 0x35393f,
  earTip: 0x25282c,
  hoof: 0x1e2022,
  leather: 0x614028,
  leatherDark: 0x3c2718,
  sailCanvas: 0x6c7d88,
  sailTrim: 0x9aaab3,
  rope: 0xa68f68,
  brass: 0xc9a042,
  irisDark: 0x9c6e22,
  irisBright: 0xe6b450,
  pupil: 0x14110c,
  sclera: 0xebe6dc,
  catchlight: 0xfff8e2,
  eyelid: 0x6c7782,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const MULE_TORSO = anatomicalProfile([
  { z: -42, cy: 61, rx: 9, ryTop: 9, ryBot: 8 },
  { z: -28, cy: 63, rx: 14.5, ryTop: 14, ryBot: 13.5 },
  { z: -4, cy: 63, rx: 15.5, ryTop: 15, ryBot: 14.5 },
  { z: 22, cy: 65, rx: 16.0, ryTop: 16.5, ryBot: 15.5 },
  { z: 38, cy: 66, rx: 12.5, ryTop: 13.5, ryBot: 12.0 },
]);

const MULE_HEAD = anatomicalProfile([
  { z: 50, cy: 88, rx: 8.4, ryTop: 8.2, ryBot: 7.2 },
  { z: 60, cy: 86, rx: 7.8, ryTop: 7.8, ryBot: 6.8 },
  { z: 69, cy: 82, rx: 5.8, ryTop: 5.6, ryBot: 5.2 },
  { z: 75, cy: 80, rx: 4.5, ryTop: 4.4, ryBot: 4.2 },
]);

const muleCoat = (x, y, z) => coatFlowRelief(x, y, z, 1.0, 0.25, 331);

function shadeMule(x, y, z) {
  if (Math.abs(x) <= 1 && y > 73 && z > -36 && z < 30) return { color: PAL.dorsalStripe, mat: 'fur' };
  if (z >= 18 && z <= 24 && Math.abs(x) > 5 && y > 64) return { color: PAL.dorsalStripe, mat: 'fur' };
  if (y < 52) return { color: PAL.coatLight, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.65 ? PAL.coatDark : PAL.coat, mat: 'fur' };
}

function shadeMuleHead(x, y, z) {
  if (z > 71) return { color: PAL.muzzleTip, mat: 'fur' };
  if (z > 65) return { color: PAL.muzzle, mat: 'fur' };
  if (z >= 62 && z <= 64 && y < 86) return { color: PAL.leatherDark, mat: 'leather' };
  return { color: hash3(x, y, z) > 0.65 ? PAL.coatDark : PAL.coat, mat: 'fur' };
}

function buildGreysailMuleRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 81, 58];
  const mouth = oralSculpt(
    (z) => {
      const s = MULE_HEAD(Math.max(50, Math.min(75, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 81.5, tip: 73, baleen: false, skin: () => PAL.muzzle, gum: PAL.muzzleTip, palate: 0x562a32, tongue: 0xa2545e }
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

  part('pelvis', 'root', [0, 62, -24], [-22, 40, -48], [22, 84, -2], ({ loft }) => {
    loft(MULE_TORSO, -42, -4, shadeMule, { relief: muleCoat, maxReliefPad: 1.4 });
  });

  part('torso', 'pelvis', [0, 64, -4], [-26, 40, -24], [26, 92, 42], ({ loft, plug, sweep, point }) => {
    plug(MULE_TORSO, -4, -1, 0.34, PAL.coatDark, 2);
    loft(MULE_TORSO, -4, 38, shadeMule, { relief: muleCoat, maxReliefPad: 1.4 });
    // Grounded grey-sail blanket & saddle pad over the back
    for (let z = -20; z <= 20; z++) {
      for (let x = -17; x <= 17; x++) {
        for (let y = 60; y <= 82; y++) {
          if (Math.abs(x) >= 14 && y >= 61 && y <= 75) {
            const isTrim = z === -20 || z === 20 || y === 61;
            point(x, y, z, isTrim ? PAL.sailTrim : PAL.sailCanvas, 'fabric');
          }
          if (y >= 76 && y <= 81 && Math.abs(x) <= 11) {
            point(x, y, z, z >= -2 && z <= 16 ? PAL.leather : PAL.sailCanvas, z >= -2 && z <= 16 ? 'leather' : 'fabric');
          }
        }
      }
    }
    // Grounded pommel & cantle arches
    for (const az of [15, -1]) {
      sweep(
        [
          { x: -9, y: 76, z: az, rx: 2.0, ry: 2.0 },
          { x: -5, y: 82, z: az, rx: 2.0, ry: 2.0 },
          { x: 0, y: 84, z: az, rx: 2.0, ry: 2.0 },
          { x: 5, y: 82, z: az, rx: 2.0, ry: 2.0 },
          { x: 9, y: 76, z: az, rx: 2.0, ry: 2.0 },
        ],
        (x, y) => ({ color: y >= 83 ? PAL.brass : PAL.leatherDark, mat: 'leather' }),
        { capStart: true, capEnd: true }
      );
    }
    // Rolled grey-sail tarp behind saddle
    sweep(
      [
        { x: -12, y: 80, z: -12, rx: 4.5, ry: 4.5 },
        { x: 0, y: 82, z: -12, rx: 4.5, ry: 4.5 },
        { x: 12, y: 80, z: -12, rx: 4.5, ry: 4.5 },
      ],
      (x, y, z) => ({ color: Math.abs(x) === 7 ? PAL.rope : hash3(x, y, z) > 0.5 ? PAL.sailCanvas : PAL.sailTrim, mat: 'fabric' }),
      { capStart: true, capEnd: true }
    );
    // Symmetric waterproof canvas panniers anchored directly into flanks
    for (const s of [-1, 1]) {
      for (let z = -18; z <= -4; z++) {
        for (let y = 59; y <= 74; y++) {
          for (let dx = 0; dx < 7; dx++) {
            const x = s * (13 + dx);
            const isStrap = z === -13 || z === -8;
            const isBuckle = isStrap && y === 66 && dx >= 5;
            point(
              x, y, z,
              isBuckle ? PAL.brass : isStrap ? PAL.leatherDark : (y >= 72 ? PAL.sailTrim : PAL.sailCanvas),
              isBuckle ? 'metallic_forged' : 'fabric'
            );
          }
        }
      }
    }
  });

  part('neck_0', 'torso', [0, 68, 32], [-16, 54, 24], [16, 100, 56], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 67, z: 30, rx: 12.0, ry: 12.2 },
        { x: 0, y: 78, z: 42, rx: 9.8, ry: 10.2 },
        { x: 0, y: 88, z: 52, rx: 8.2, ry: 8.5 },
      ],
      (x, y, z) => ({ color: y > 78 && Math.abs(x) <= 2 ? PAL.mane : PAL.coat, mat: 'fur' }),
      { startCollar: { length: 5, bendRad: 0.35 }, endCollar: { length: 4, bendRad: 0.32 } }
    );
    // Upright dark mule mane crest
    sweep(
      [
        { x: 0, y: 77, z: 31, rx: 2.2, ry: 2.2 },
        { x: 0, y: 87, z: 42, rx: 2.0, ry: 2.0 },
        { x: 0, y: 95, z: 50, rx: 1.6, ry: 1.8 },
      ],
      () => ({ color: PAL.mane, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 74, 46], [12, 100, 78], ({ point, clear, loft }) => {
    loft(MULE_HEAD, 50, 75, shadeMuleHead, { maxReliefPad: 1.2 });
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
      browHex: PAL.mane,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-7, 74, 54], [7, 84, 76], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 80, z: 58, rx: 5.0, ry: 2.6 },
        { x: 0, y: 79, z: 66, rx: 4.0, ry: 2.1 },
        { x: 0, y: 78.5, z: 73, rx: 3.2, ry: 1.7 },
      ],
      () => ({ color: PAL.muzzle, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 5, 95, 51], [s < 0 ? -16 : 2, 92, 42], [s < 0 ? -2 : 16, 118, 56], ({ sweep }) => {
      sweep(
        [
          { x: s * 5, y: 95, z: 51, rx: 2.5, ry: 2.5 },
          { x: s * 7, y: 104, z: 49, rx: 2.1, ry: 2.0 },
          { x: s * 8, y: 113, z: 47, rx: 1.1, ry: 1.1 },
        ],
        (x, y) => ({ color: y > 107 ? PAL.earTip : y < 99 ? PAL.coatLight : PAL.coat, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 61, -40], [-7, 26, -54], [7, 68, -34], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 62, z: -38, rx: 2.8, ry: 2.8 },
        { x: 0, y: 49, z: -45, rx: 2.1, ry: 2.1 },
        { x: 0, y: 33, z: -47, rx: 2.8, ry: 2.8 },
      ],
      (x, y) => ({ color: y < 44 ? PAL.mane : PAL.coatDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 26, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 26, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -28, midZ: -34, kneeZ: -33, footZ: -28, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -28, midZ: -34, kneeZ: -33, footZ: -28, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 11;
    part(`leg_${id}_upper`, parent, [x, 54, topZ], [x - 10, 28, Math.min(topZ, midZ) - 10], [x + 10, 66, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 58, z: topZ, rxLat: 6.4, rxMed: 5.8, rFront: 6.8, rBack: 7.0 },
            { x, y: 44, z: midZ + 1, rxLat: 5.0, rxMed: 4.6, rFront: 5.2, rBack: 5.4 },
            { x, y: 31, z: kneeZ, rxLat: 4.3, rxMed: 4.0, rFront: 4.3, rBack: 4.4 },
          ]
          : [
            { x, y: 56, z: topZ, rxLat: 7.4, rxMed: 6.5, rFront: 8.0, rBack: 8.2 },
            { x, y: 43, z: midZ + 2, rxLat: 5.2, rxMed: 4.7, rFront: 5.5, rBack: 5.7 },
            { x, y: 31, z: kneeZ, rxLat: 4.4, rxMed: 4.1, rFront: 4.4, rBack: 4.6 },
          ],
        () => ({ color: PAL.coat, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 31, kneeZ], [x - 8, 5, Math.min(kneeZ, footZ) - 8], [x + 8, 35, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 32, z: kneeZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.2, rBack: 4.4 },
          { x, y: 20, z: (kneeZ + footZ) * 0.5, rxLat: 3.9, rxMed: 3.7, rFront: 3.9, rBack: 4.1 },
          { x, y: 10, z: footZ, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
        ],
        (lx, ly) => ({ color: ly < 21 ? PAL.coatLight : PAL.coatDark, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 8, 0, footZ - 8], [x + 8, 13, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 11,
        pasternR: 4.0,
        hoofRadiusX: 4.8,
        hoofLenBack: 4.6,
        hoofLenFront: 5.2,
        hoofHeight: 5,
        pasternFwd: 0.7,
        cloven: false,
        dewclaws: false,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: { color: PAL.coatLight, mat: 'hide' },
          coronet: { color: PAL.hoof, mat: 'hoof' },
          hoofWall: { color: PAL.hoof, mat: 'hoof' },
          hoofEdge: { color: PAL.hoof, mat: 'hoof' },
        },
      });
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

export function buildVisual(ctx = {}) { return buildGreysailMuleRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildGreysailMuleRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildGreysailMuleRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '灰帆双鞍骡',
  nameEn: 'Greysail Twinsaddle Mule',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'greysail_mule', 'twinsaddle']),
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
