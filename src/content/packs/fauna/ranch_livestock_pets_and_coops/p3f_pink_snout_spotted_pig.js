/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_pink_snout_spotted_pig.js
 * Wave-9B (W9B-06) Quadruped Anatomy V2 upgrade:
 * `c8_rnch_pink_snout_spotted_pig` (Pink-Snout Spotted Pig / 粉鼻黑花猪).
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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c8_rnch_pink_snout_spotted_pig';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.011;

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
  nightGlow: 0.04,
  moodTint: Object.freeze([0.85, 0.56, 0.52]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#8d645c',
  lipHex: '#a36864',
  backingHex: '#281818',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('PinkSnoutSpottedPig invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 39, 31];
const EYE_X = 9.0;
const EYE_Y = 42;
const EYE_Z = 42;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.099,
        0.022,
        0.099
      ],
      "max": [
        -0.077,
        0.055,
        0.154
      ]
    },
    "center": [
      -0.0825,
      0.0385,
      0.1265
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "HorizontalRect",
    "irisHex": "#3f2c22",
    "eyelidHex": "#d2958b",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.077,
        0.022,
        0.099
      ],
      "max": [
        0.099,
        0.055,
        0.154
      ]
    },
    "center": [
      0.0825,
      0.0385,
      0.1265
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "HorizontalRect",
    "irisHex": "#3f2c22",
    "eyelidHex": "#d2958b",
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
  strideHz: 2.0,
  sway: 0.04,
  lateral: 0.028,
  counter: 0.032,
  tailLag: 0.28,
  breathHz: 0.52,
  breath: 0.015,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.22], ry: [-0.20, 0.20], rz: [-0.16, 0.16] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.20, 0.20], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.30, 0.65], ry: [-0.36, 0.36], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.52], ry: [-0.38, 0.38], rz: [-0.20, 0.20] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.3, 0.35], ry: [-0.25, 0.25], rz: [-0.24, 0.32] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.3, 0.35], ry: [-0.25, 0.25], rz: [-0.32, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.4], ry: [-0.48, 0.48], rz: [-0.32, 0.32] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.46, 0.46], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.68], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.46, 0.46], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.68], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.46, 0.46], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.68, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.46, 0.46], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.68, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.0, 0.25]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const PAL = Object.freeze({
  pink: 0xe3a89d,
  pinkDark: 0xc9887d,
  spot: 0x353230,
  snout: 0xd97d7d,
  snoutRim: 0xc2696c,
  nostril: 0x38191e,
  mouthCrease: 0x6e373c,
  hoof: 0x5c4b44,
  irisDark: 0x2c1c14,
  irisBright: 0x624234,
  pupil: 0x100c0a,
  sclera: 0xf4eee8,
  catchlight: 0xffffff,
  eyelid: 0xd2958b,
});

function isPigSpot(x, y, z) {
  const s1 = (z - 12) ** 2 + (y - 46) ** 2 + (x - 10) ** 2 < 140;
  const s2 = (z + 18) ** 2 + (y - 44) ** 2 + (x + 8) ** 2 < 165;
  const s3 = (z + 2) ** 2 + (y - 50) ** 2 + (x - 2) ** 2 < 95;
  return s1 || s2 || s3;
}

const TORSO = anatomicalProfile([
  { z: -41, cy: 36.2, rx: 4.8, ryTop: 4.8, ryBot: 4.2 },
  { z: -37, cy: 36.5, rx: 10.6, ryTop: 10.2, ryBot: 9.6 },
  { z: -32, cy: 36.8, rx: 14.5, ryTop: 14.0, ryBot: 13.5 },
  { z: -20, cy: 37, rx: 17, ryTop: 16.5, ryBot: 16 },
  { z: 0, cy: 37, rx: 19, ryTop: 18, ryBot: 18 },
  { z: 20, cy: 39, rx: 18, ryTop: 17.5, ryBot: 17 },
  { z: 32, cy: 39, rx: 14, ryTop: 14.5, ryBot: 13.5 },
]);

const HEAD = anatomicalProfile([
  { z: 32, cy: 39, rx: 10.5, ryTop: 10.0, ryBot: 9.0 },
  { z: 42, cy: 38, rx: 10.2, ryTop: 9.5, ryBot: 8.6 },
  { z: 50, cy: 36, rx: 7.4, ryTop: 6.8, ryBot: 6.4 },
  { z: 56, cy: 35, rx: 5.8, ryTop: 5.2, ryBot: 5.0 },
]);

const skinRel = (x, y, z) => coatFlowRelief(x, y, z, 0.42, 0.22, 41);

function shadePig(x, y, z) {
  if (isPigSpot(x, y, z)) return { color: PAL.spot, mat: 'hide' };
  return { color: y < 28 ? PAL.pinkDark : PAL.pink, mat: 'hide' };
}

function buildPigRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 34, 40];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(32, Math.min(56, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 34.5, tip: 54, baleen: false, skin: () => PAL.pinkDark, gum: PAL.snout, palate: 0x823a42, tongue: 0xc8646e }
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

  part('pelvis', 'root', [0, 37, -18], [-22, 18, -48], [22, 58, 8], ({ loft, sweep }) => {
    loft(TORSO, -41, -2, shadePig, { capStart: true, capEnd: true, relief: skinRel, maxReliefPad: 1.0 });
    // Smooth rounded pink hindquarters dome + tail dock transition (zero flat cap)
    sweep(
      [
        { x: 0, y: 36.5, z: -36, rx: 10.2, ry: 9.8 },
        { x: 0, y: 36.3, z: -40.5, rx: 6.2, ry: 5.8 },
        { x: 0, y: 36.4, z: -43.0, rx: 3.0, ry: 2.8 },
      ],
      shadePig,
      { capStart: true, capEnd: 'dome', relief: skinRel, maxReliefPad: 0.8 }
    );
  });

  part('torso', 'pelvis', [0, 38, -2], [-24, 18, -14], [24, 60, 36], ({ loft, plug }) => {
    plug(TORSO, -2, -1, 0.35, PAL.pinkDark, 2);
    loft(TORSO, -2, 32, shadePig, { relief: skinRel, maxReliefPad: 1.0 });
  });

  part('neck_0', 'torso', [0, 39, 26], [-16, 22, 14], [16, 56, 44], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 39, z: 24, rx: 13.5, ry: 13.5 },
        { x: 0, y: 39, z: 34, rx: 10.6, ry: 10.2 },
      ],
      shadePig,
      { capStart: true, capEnd: true, startCollar: { length: 4, bendRad: 0.32 }, endCollar: { length: 4, bendRad: 0.3 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-14, 26, 28], [14, 52, 60], ({ point, clear, loft }) => {
    loft(HEAD, 32, 56, (x, y, z) => ({
      color: z > 52 ? PAL.snout : (z < 37 && y > 44 && x < -6 ? PAL.spot : PAL.pink),
      mat: 'hide',
    }), { maxReliefPad: 1.0 });
    // Softly beveled fleshy snout disc face + twin recessed dark nostril slits + mouth crease
    for (let y = 31; y <= 39; y++) {
      for (let x = -5; x <= 5; x++) {
        const nx = x / 4.8;
        const ny = (y - 35.2) / 4.0;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const isRim = r2 > 0.68;
          point(x, y, 57, isRim ? PAL.snoutRim : PAL.snout, 'hide');
        }
      }
    }
    for (const s of [-1, 1]) {
      // Recessed vertical oval nostril slits
      clear(s * 2, 35, 57);
      clear(s * 2, 36, 57);
      clear(s * 2, 35, 56);
      clear(s * 2, 36, 56);
      point(s * 2, 35, 55, PAL.nostril, 'hide');
      point(s * 2, 36, 55, PAL.nostril, 'hide');
      point(s * 2, 37, 56, PAL.snoutRim, 'hide');
      point(s * 3, 35, 56, PAL.snoutRim, 'hide');
      point(s * 3, 36, 56, PAL.snoutRim, 'hide');
    }
    // Crisp lower mouth crease beneath snout disc curving up at smile corners
    for (let x = -4; x <= 4; x++) {
      point(x, 31, 55, PAL.mouthCrease, 'hide');
      point(x, 31, 56, PAL.mouthCrease, 'hide');
    }
    for (const s of [-1, 1]) {
      for (let z = 47; z <= 54; z++) {
        const my = z < 50 ? 32 : 31;
        const mx = Math.round(s * (z < 50 ? 6 : 5));
        point(mx, my, z, PAL.mouthCrease, 'hide');
      }
    }
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.pinkDark, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-9, 26, 36], [9, 38, 56], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 33, z: 40, rx: 5.8, ry: 2.8 },
        { x: 0, y: 32.5, z: 48, rx: 4.5, ry: 2.2 },
        { x: 0, y: 32.5, z: 53, rx: 3.8, ry: 1.9 },
      ],
      () => ({ color: PAL.pinkDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  // Floppy folded pink ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 8, 46, 36], [s < 0 ? -18 : 4, 38, 32], [s < 0 ? -4 : 18, 52, 46], ({ sweep }) => {
      sweep(
        [
          { x: s * 8, y: 46, z: 36, rx: 2.6, ry: 2.2 },
          { x: s * 12, y: 45, z: 39, rx: 2.8, ry: 1.8 },
          { x: s * 13, y: 42, z: 42, rx: 1.8, ry: 1.2 },
        ],
        () => ({ color: PAL.pinkDark, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  // Cute curly pig tail rooted smoothly into rounded hindquarters dome
  part('tail_0', 'pelvis', [0, 39, -39], [-7, 30, -50], [7, 50, -34], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 39, z: -38, rx: 1.8, ry: 1.8 },
        { x: 2, y: 42, z: -43, rx: 1.4, ry: 1.4 },
        { x: 0, y: 45, z: -45, rx: 1.3, ry: 1.3 },
        { x: -2, y: 42, z: -43, rx: 1.1, ry: 1.1 },
      ],
      () => ({ color: PAL.pinkDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 18, midZ: 16, kneeZ: 16, footZ: 17, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 18, midZ: 16, kneeZ: 16, footZ: 17, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -20, midZ: -24, kneeZ: -23, footZ: -20, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -20, midZ: -24, kneeZ: -23, footZ: -20, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 11;
    part(`leg_${id}_upper`, parent, [x, 30, topZ], [x - 9, 14, Math.min(topZ, midZ) - 9], [x + 9, 38, Math.max(topZ, midZ) + 9], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 33, z: topZ, rxLat: 5.8, rxMed: 5.2, rFront: 6.2, rBack: 6.4 },
            { x, y: 24, z: midZ + 1, rxLat: 4.5, rxMed: 4.1, rFront: 4.7, rBack: 4.9 },
            { x, y: 17, z: kneeZ, rxLat: 4.0, rxMed: 3.7, rFront: 4.0, rBack: 4.2 },
          ]
          : [
            { x, y: 32, z: topZ, rxLat: 6.4, rxMed: 5.6, rFront: 6.8, rBack: 7.0 },
            { x, y: 23, z: midZ + 1, rxLat: 4.6, rxMed: 4.2, rFront: 4.9, rBack: 5.1 },
            { x, y: 17, z: kneeZ, rxLat: 4.0, rxMed: 3.7, rFront: 4.0, rBack: 4.2 },
          ],
        () => ({ color: PAL.pink, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 17, kneeZ], [x - 8, 5, Math.min(kneeZ, footZ) - 8], [x + 8, 21, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 18, z: kneeZ, rxLat: 3.9, rxMed: 3.7, rFront: 3.9, rBack: 4.1 },
          { x, y: 13, z: (kneeZ + footZ) * 0.5, rxLat: 3.7, rxMed: 3.5, rFront: 3.7, rBack: 3.9 },
          { x, y: 9, z: footZ, rxLat: 3.8, rxMed: 3.6, rFront: 3.8, rBack: 4.0 },
        ],
        () => ({ color: PAL.pinkDark, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 9, footZ], [x - 8, 0, footZ - 8], [x + 8, 12, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 10, pasternR: 3.6,
        hoofRadiusX: 4.2, hoofLenBack: 4.0, hoofLenFront: 4.6, hoofHeight: 5,
        pasternFwd: 0.7, cloven: true, dewclaws: true,
        horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: PAL.pinkDark, mat: 'hide' },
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

export function buildVisual(ctx = {}) { return buildPigRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildPigRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildPigRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '粉鼻黑花猪',
  nameEn: 'Pink-Snout Spotted Pig',
  domain: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'medium',
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  jointLimits: JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
