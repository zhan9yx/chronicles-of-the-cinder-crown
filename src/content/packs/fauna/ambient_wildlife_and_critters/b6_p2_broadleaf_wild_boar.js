/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_broadleaf_wild_boar.js
 * Wave-9B (W9B-05) Quadruped Anatomy V2 upgrade:
 * `c10_amb_broadleaf_wild_boar` (Broadleaf Forest Wild Boar / 阔叶林野猪).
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

export const ASSET_ID = 'c10_amb_broadleaf_wild_boar';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.011;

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
  nightGlow: 0.12,
  moodTint: Object.freeze([0.85, 0.58, 0.24]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#3b281c',
  lipHex: '#4f3228',
  backingHex: '#1f1410',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('BroadleafWildBoar invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 44, 34];
const EYE_X = 9.0;
const EYE_Y = 47;
const EYE_Z = 45;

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
    "irisHex": "#634022",
    "eyelidHex": "#563e2c",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.088,
        0.022,
        0.099
      ],
      "max": [
        0.11,
        0.055,
        0.154
      ]
    },
    "center": [
      0.0935,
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
    "irisHex": "#634022",
    "eyelidHex": "#563e2c",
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
  counter: 0.036,
  tailLag: 0.3,
  breathHz: 0.5,
  breath: 0.014,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const BOAR_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.14, 0.14], ry: [-0.20, 0.20], rz: [-1.58, 1.58] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.38], ry: [-0.34, 0.34], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.26, 0.34], ry: [-0.38, 0.38], rz: [-0.18, 0.18] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  tusk_L: jointLimits('tusk_L', false, { rx: [-0.12, 0.12], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  tusk_R: jointLimits('tusk_R', false, { rx: [-0.12, 0.12], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.32], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.90], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.90], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.90, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.90, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});
export const JOINT_LIMITS = BOAR_JOINT_LIMITS;

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.099, 0.01]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.099, 0.01]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.099, 0.01]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.099, 0.01]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.03, 0.28]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const PAL = Object.freeze({
  coat: 0x5c3e2b,
  coatDark: 0x3b2619,
  bristle: 0x2a1c14,
  snout: 0x996e62,
  snoutRim: 0x765047,
  nostril: 0x221310,
  tusk: 0xe6dcc4,
  hoof: 0x1e1a18,
  irisDark: 0x4b2f16,
  irisBright: 0x8f6034,
  pupil: 0x120e0a,
  sclera: 0xeae4d8,
  catchlight: 0xfff8e2,
  eyelid: 0x563e2c,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -38, cy: 40, rx: 10, ryTop: 9.5, ryBot: 9.5 },
  { z: -24, cy: 41, rx: 15.5, ryTop: 15, ryBot: 14.5 },
  { z: -2, cy: 42, rx: 17.5, ryTop: 17, ryBot: 16.5 },
  { z: 18, cy: 45, rx: 19.0, ryTop: 19.5, ryBot: 18.0 },
  { z: 32, cy: 45, rx: 15.5, ryTop: 16.5, ryBot: 14.5 },
]);

const HEAD = anatomicalProfile([
  { z: 34, cy: 44, rx: 10.6, ryTop: 10.0, ryBot: 8.6 },
  { z: 44, cy: 43, rx: 10.2, ryTop: 9.6, ryBot: 8.4 },
  { z: 54, cy: 40, rx: 7.4, ryTop: 6.8, ryBot: 6.4 },
  { z: 62, cy: 38, rx: 5.5, ryTop: 5.0, ryBot: 4.8 },
]);

const coatRel = (x, y, z) => coatFlowRelief(x, y, z, 0.85, 0.24, 53);

function shadeBoar(x, y, z) {
  if (Math.abs(x) <= 2 && y > 54) return { color: PAL.bristle, mat: 'fur' };
  if (y < 30) return { color: PAL.coatDark, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.58 ? PAL.coatDark : PAL.coat, mat: 'fur' };
}

function buildBoarRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 38, 42];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(34, Math.min(62, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 38.5, tip: 60, baleen: false, skin: () => PAL.coatDark, gum: PAL.snout, palate: 0x622e36, tongue: 0xaa5862 }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: BOAR_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 41, -20], [-22, 22, -44], [22, 62, 10], ({ loft }) => {
    loft(TORSO, -38, -2, shadeBoar, { relief: coatRel, maxReliefPad: 1.6, capStart: true, capEnd: true });
  });

  part('torso', 'pelvis', [0, 43, -2], [-24, 22, -14], [24, 72, 36], ({ loft, plug, sweep }) => {
    plug(TORSO, -2, -1, 0.35, PAL.coatDark, 2);
    loft(TORSO, -2, 32, shadeBoar, { relief: coatRel, maxReliefPad: 1.8 });
    // Coarse bristled dorsal ridge
    sweep(
      [
        { x: 0, y: 63, z: 26, rx: 3.5, ry: 4.5 },
        { x: 0, y: 60, z: 10, rx: 3.0, ry: 4.0 },
        { x: 0, y: 56, z: -4, rx: 2.2, ry: 2.8 },
      ],
      () => ({ color: PAL.bristle, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  part('neck_0', 'torso', [0, 45, 28], [-18, 28, 14], [18, 64, 46], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 45, z: 26, rx: 14.5, ry: 14.5 },
        { x: 0, y: 44, z: 36, rx: 11.2, ry: 10.6 },
      ],
      (x, y) => ({ color: y > 54 ? PAL.bristle : PAL.coat, mat: 'fur' }),
      { startCollar: { length: 4, bendRad: 0.35 }, endCollar: { length: 4, bendRad: 0.32 }, capStart: true, capEnd: true }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-14, 30, 30], [14, 58, 66], ({ point, clear, loft }) => {
    loft(HEAD, 34, 62, (x, y, z) => ({
      color: z > 58 ? PAL.snout : (y > 51 && Math.abs(x) <= 2 ? PAL.bristle : hash3(x, y, z) > 0.55 ? PAL.coatDark : PAL.coat),
      mat: z > 58 ? 'hide' : 'fur',
    }), { maxReliefPad: 1.4 });
    // Sculpted rooting snout disc bevel + twin recessed dark nostril slits
    for (let y = 34; y <= 42; y++) {
      for (let x = -5; x <= 5; x++) {
        const nx = x / 4.6;
        const ny = (y - 38.2) / 3.9;
        const r2 = nx * nx + ny * ny;
        if (r2 <= 1.0) {
          const isRim = r2 > 0.64;
          point(x, y, 63, isRim ? PAL.snoutRim : PAL.snout, 'hide');
        }
      }
    }
    for (const s of [-1, 1]) {
      clear(s * 2, 38, 63);
      clear(s * 2, 39, 63);
      clear(s * 2, 38, 62);
      clear(s * 2, 39, 62);
      point(s * 2, 38, 61, PAL.nostril, 'hide');
      point(s * 2, 39, 61, PAL.nostril, 'hide');
      point(s * 2, 40, 62, PAL.snoutRim, 'hide');
      point(s * 3, 38, 62, PAL.snoutRim, 'hide');
      point(s * 3, 39, 62, PAL.snoutRim, 'hide');
    }
    // Subtle philtrum cleft at lower center of boar snout disc
    point(0, 35, 63, PAL.snoutRim, 'hide');
    point(0, 35, 62, PAL.nostril, 'hide');
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.bristle, nocturnal: false,
    });
    // Symmetric +Z specular eye highlights aligned across LOD0 and lodStep:2 bins
    // (head lo=[-14,30,30]: -X bin 3 is {-8,-7}, +X bin 11 is {8,9}; eliminate competing matte_voxel pupil in -X bin)
    for (const [ex0, ex1] of [[-8, -7], [7, 8]]) {
      for (let z = 46; z <= 54; z += 1) {
        for (let x = ex0; x <= ex1; x += 1) {
          clear(x, 46, z);
          clear(x, 47, z);
        }
      }
      for (let z = 46; z <= 50; z += 1) {
        for (let x = ex0; x <= ex1; x += 1) {
          point(x, 46, z, PAL.catchlight, 'eye_cornea');
          point(x, 47, z, PAL.catchlight, 'eye_cornea');
        }
      }
      for (let x = ex0; x <= ex1; x += 1) {
        point(x, 46, 45, PAL.pupil, 'eye_cornea');
        point(x, 47, 45, PAL.pupil, 'eye_cornea');
      }
    }
    // Clear competing dark matte_voxel backing at upper catchlight row so -X and +X lodStep:2 bins both show eye_cornea
    for (const x of [-8, -7, 8, 9]) {
      for (let z = 46; z <= 47; z += 1) {
        clear(x, 48, z);
        point(x, 48, z, PAL.catchlight, 'eye_cornea');
      }
    }
  });

  part('jaw', 'head', jawPivot, [-9, 30, 38], [9, 44, 62], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 37, z: 42, rx: 6.2, ry: 3.0 },
        { x: 0, y: 36, z: 52, rx: 4.8, ry: 2.4 },
        { x: 0, y: 35.5, z: 59, rx: 3.8, ry: 2.0 },
      ],
      () => ({ color: PAL.coatDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    // Small upturned ivory boar tusks
    part(`tusk_${side}`, 'head', [s * 5, 36, 54], [s < 0 ? -14 : 2, 32, 48], [s < 0 ? -2 : 14, 48, 66], ({ sweep }) => {
      sweep(
        [
          { x: s * 5, y: 36, z: 54, rx: 1.7, ry: 1.7 },
          { x: s * 8, y: 39, z: 57, rx: 1.4, ry: 1.4 },
          { x: s * 9, y: 44, z: 58, rx: 0.9, ry: 0.9 },
        ],
        () => ({ color: PAL.tusk, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });

    part(`ear_${side}`, 'head', [s * 8, 52, 38], [s < 0 ? -18 : 4, 48, 32], [s < 0 ? -4 : 18, 64, 44], ({ sweep }) => {
      sweep(
        [
          { x: s * 8, y: 52, z: 38, rx: 2.4, ry: 2.4 },
          { x: s * 11, y: 57, z: 37, rx: 1.8, ry: 1.8 },
          { x: s * 12, y: 60, z: 36, rx: 1.2, ry: 1.2 },
        ],
        () => ({ color: PAL.bristle, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 39, -36], [-6, 18, -48], [6, 46, -32], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 40, z: -34, rx: 2.0, ry: 2.0 },
        { x: 0, y: 31, z: -41, rx: 1.5, ry: 1.5 },
        { x: 0, y: 24, z: -43, rx: 2.2, ry: 2.2 },
      ],
      (x, y) => ({ color: y < 30 ? PAL.bristle : PAL.coatDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -22, midZ: -26, kneeZ: -25, footZ: -22, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -22, midZ: -26, kneeZ: -25, footZ: -22, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 11;
    part(`leg_${id}_upper`, parent, [x, 34, topZ], [x - 10, 16, Math.min(topZ, midZ) - 10], [x + 10, 44, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 37, z: topZ, rxLat: 6.2, rxMed: 5.5, rFront: 6.5, rBack: 6.8 },
            { x, y: 28, z: midZ + 1, rxLat: 4.9, rxMed: 4.4, rFront: 5.0, rBack: 5.2 },
            { x, y: 20, z: kneeZ, rxLat: 4.2, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
          ]
          : [
            { x, y: 36, z: topZ, rxLat: 6.8, rxMed: 6.0, rFront: 7.2, rBack: 7.4 },
            { x, y: 27, z: midZ + 1, rxLat: 5.0, rxMed: 4.5, rFront: 5.2, rBack: 5.4 },
            { x, y: 20, z: kneeZ, rxLat: 4.3, rxMed: 4.0, rFront: 4.3, rBack: 4.5 },
          ],
        () => ({ color: PAL.coat, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 20, kneeZ], [x - 8, 5, Math.min(kneeZ, footZ) - 8], [x + 8, 24, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 21, z: kneeZ, rxLat: 4.1, rxMed: 3.9, rFront: 4.1, rBack: 4.3 },
          { x, y: 14, z: (kneeZ + footZ) * 0.5, rxLat: 3.8, rxMed: 3.6, rFront: 3.8, rBack: 4.0 },
          { x, y: 9, z: footZ, rxLat: 3.9, rxMed: 3.7, rFront: 3.9, rBack: 4.1 },
        ],
        () => ({ color: PAL.coatDark, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 9, footZ], [x - 8, 0, footZ - 8], [x + 8, 12, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 10, pasternR: 3.7,
        hoofRadiusX: 4.3, hoofLenBack: 4.2, hoofLenFront: 4.8, hoofHeight: 5,
        pasternFwd: 0.7, cloven: true, dewclaws: true,
        horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: PAL.coatDark, mat: 'fur' },
          coronet: { color: PAL.hoof, mat: 'hoof' },
          hoofWall: { color: PAL.hoof, mat: 'hoof' },
          hoofEdge: { color: PAL.hoof, mat: 'hoof' },
        },
      });
    });
  }

  const out = rigH.complete();
  const baseAnimate = out.animate;
  if (typeof baseAnimate === 'function') {
    const pelvisRest = out.joints?.pelvis?.pivotLocal
      ? { x: out.joints.pelvis.pivotLocal.x, y: out.joints.pelvis.pivotLocal.y, z: out.joints.pelvis.pivotLocal.z }
      : { x: 0, y: 0.451, z: -0.22 };
    const hoofIds = ['hoof_FL', 'hoof_FR', 'hoof_BL', 'hoof_BR'];
    const cacheBoneMinY = (node) => {
      let minY = 0;
      let found = false;
      for (const buf of node?.buffers || []) {
        const ps = buf?.positions;
        if (!ps) continue;
        for (let i = 1; i < ps.length; i += 3) {
          if (!found || ps[i] < minY) {
            minY = ps[i];
            found = true;
          }
        }
      }
      return found ? minY : 0;
    };
    const buildChain = (id) => {
      const chain = [];
      let cur = out.joints?.[id];
      const byName = new Map();
      const walk = (n) => {
        if (!n) return;
        if (n.name) byName.set(n.name, n);
        for (const c of n.children || []) walk(c);
      };
      walk(out.object3D);
      cur = byName.get(id);
      while (cur) {
        chain.push(cur);
        cur = cur.parentId ? byName.get(cur.parentId) : null;
      }
      chain.reverse();
      return { chain, localMinY: cacheBoneMinY(byName.get(id)) };
    };
    const groundTargets = [...hoofIds, 'head'].map(buildChain).filter((t) => t.chain.length > 0);
    const eulerToMat3 = (rx, ry, rz) => {
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const cz = Math.cos(rz), sz = Math.sin(rz);
      // Three.js intrinsic XYZ order: R = Rx * Ry * Rz
      return [
        cy * cz, -cy * sz, sy,
        sx * sy * cz + cx * sz, -sx * sy * sz + cx * cz, -sx * cy,
        -cx * sy * cz + sx * sz, cx * sy * sz + sx * cz, cx * cy,
      ];
    };
    const mulMat3 = (a, b) => [
      a[0]*b[0] + a[1]*b[3] + a[2]*b[6], a[0]*b[1] + a[1]*b[4] + a[2]*b[7], a[0]*b[2] + a[1]*b[5] + a[2]*b[8],
      a[3]*b[0] + a[4]*b[3] + a[5]*b[6], a[3]*b[1] + a[4]*b[4] + a[5]*b[7], a[3]*b[2] + a[4]*b[5] + a[5]*b[8],
      a[6]*b[0] + a[7]*b[3] + a[8]*b[6], a[6]*b[1] + a[7]*b[4] + a[8]*b[7], a[6]*b[2] + a[7]*b[5] + a[8]*b[8],
    ];
    const computeLowestY = () => {
      let lowest = Infinity;
      for (const target of groundTargets) {
        let m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
        let tx = 0, ty = 0, tz = 0;
        for (const node of target.chain) {
          const p = node.position || { x: 0, y: 0, z: 0 };
          const r = node.rotation || { x: 0, y: 0, z: 0 };
          tx += m[0]*p.x + m[1]*p.y + m[2]*p.z;
          ty += m[3]*p.x + m[4]*p.y + m[5]*p.z;
          tz += m[6]*p.x + m[7]*p.y + m[8]*p.z;
          m = mulMat3(m, eulerToMat3(r.x || 0, r.y || 0, r.z || 0));
        }
        const y = ty + m[4] * target.localMinY;
        if (y < lowest) lowest = y;
      }
      return lowest;
    };

    const DAMP_Z = Object.freeze({ attack: 0.22, attack_charge: 0.20, stagger: 0.35 });
    const DAMP_Y = Object.freeze({ attack: 0.45, attack_charge: 0.45, stagger: 0.55 });
    let lastPelvisZ = null;
    let lastPelvisY = null;
    let lastAction = null;

    out.animate = function boarSmoothAnimate(a, b, c) {
      const res = baseAnimate(a, b, c);
      const action = typeof a === 'string' ? a : (typeof b === 'string' ? b : '');
      const pelvis = out.joints?.pelvis;
      if (pelvis && pelvis.position && action in DAMP_Z) {
        const dz = pelvis.position.z - pelvisRest.z;
        const dy = pelvis.position.y - pelvisRest.y;
        let nextZ = pelvisRest.z + dz * DAMP_Z[action];
        let nextY = pelvisRest.y + dy * DAMP_Y[action];
        if (lastAction === action && lastPelvisZ !== null && lastPelvisY !== null) {
          const maxStepZ = 0.018;
          const maxStepY = 0.015;
          if (Math.abs(nextZ - lastPelvisZ) > maxStepZ) {
            nextZ = lastPelvisZ + Math.sign(nextZ - lastPelvisZ) * maxStepZ;
          }
          if (Math.abs(nextY - lastPelvisY) > maxStepY) {
            nextY = lastPelvisY + Math.sign(nextY - lastPelvisY) * maxStepY;
          }
        }
        pelvis.position.z = nextZ;
        pelvis.position.y = nextY;
        lastPelvisZ = nextZ;
        lastPelvisY = nextY;
        lastAction = action;
      } else {
        lastPelvisZ = pelvis?.position?.z ?? null;
        lastPelvisY = pelvis?.position?.y ?? null;
        lastAction = action;
      }

      if (action === 'graze' || action === 'attack' || action === 'attack_charge' || action === 'stagger') {
        const minY = computeLowestY();
        if (Number.isFinite(minY) && minY < 0 && out.object3D?.position) {
          out.object3D.position.y += -minY;
        }
      }
      return res;
    };
  }

  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = EYE_PROFILE;
  out.eyeSockets = sockets;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function buildVisual(ctx = {}) { return buildBoarRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildBoarRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildBoarRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '阔叶林野猪',
  nameEn: 'Broadleaf Forest Wild Boar',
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
  jointLimits: BOAR_JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
