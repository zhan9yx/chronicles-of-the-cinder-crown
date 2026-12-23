/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/p3f_bactrian_wool_camel.js
 * Wave-9B (W9B-04) Quadruped Anatomy V2 upgrade:
 * `c4_sk_fauna_bactrian_wool_camel` (Bactrian Wool Camel / 双峰绒驼).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  woolLockField,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c4_sk_fauna_bactrian_wool_camel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_steppe_naadam_caravan_bazaar';
export const VOXEL_SIZE = 0.016;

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
  nightGlow: 0.1,
  moodTint: Object.freeze([0.85, 0.65, 0.35]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#634328',
  lipHex: '#4f3828',
  backingHex: '#201610',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('BactrianWoolCamel invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 114, 62];
const EYE_X = 7.6;
const EYE_Y = 117;
const EYE_Z = 71;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.128,
        0.032,
        0.112
      ],
      "max": [
        -0.096,
        0.08,
        0.192
      ]
    },
    "center": [
      -0.104,
      0.056,
      0.152
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#6b4420",
    "eyelidHex": "#7d5b3a",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.112,
        0.032,
        0.112
      ],
      "max": [
        0.144,
        0.08,
        0.192
      ]
    },
    "center": [
      0.12,
      0.056,
      0.152
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#6b4420",
    "eyelidHex": "#7d5b3a",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const availableActions = Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.35,
  sway: 0.045,
  lateral: 0.032,
  counter: 0.042,
  tailLag: 0.36,
  breathHz: 0.38,
  breath: 0.014,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const CAMEL_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.12, 0.12], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.16 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.56], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.48], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.36 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.26, 0.26], ry: [-0.26, 0.26], rz: [-0.28, 0.28] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.26, 0.26], ry: [-0.26, 0.26], rz: [-0.28, 0.28] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.24, 0.24], bend: 0.38 }),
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
});
export const JOINT_LIMITS = CAMEL_JOINT_LIMITS;

export const motionFit = Object.freeze({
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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.03, 0.28]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const PAL = Object.freeze({
  coat: 0xb68b5a,
  woolMid: 0x986f42,
  coatDark: 0x7b532f,
  woolCrest: 0x623f22,
  belly: 0xcfa978,
  pad: 0x52463a,
  nose: 0x3b2c22,
  irisDark: 0x4b2f16,
  irisBright: 0x996532,
  pupil: 0x130e0a,
  sclera: 0xece6d9,
  catchlight: 0xfff8e2,
  eyelid: 0x7d5b3a,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -42, cy: 76, rx: 10, ryTop: 10, ryBot: 9 },
  { z: -26, cy: 78, rx: 17, ryTop: 16, ryBot: 16 },
  { z: -2, cy: 79, rx: 20, ryTop: 19, ryBot: 19 },
  { z: 22, cy: 80, rx: 19, ryTop: 18, ryBot: 18 },
  { z: 38, cy: 81, rx: 14, ryTop: 15, ryBot: 14 },
]);

const HEAD = anatomicalProfile([
  { z: 62, cy: 114, rx: 8.6, ryTop: 8.4, ryBot: 7.4 },
  { z: 72, cy: 114, rx: 8.0, ryTop: 7.8, ryBot: 7.0 },
  { z: 82, cy: 112, rx: 5.8, ryTop: 5.6, ryBot: 5.2 },
  { z: 89, cy: 111, rx: 4.5, ryTop: 4.4, ryBot: 4.2 },
]);

const coatRel = (x, y, z) => coatFlowRelief(x, y, z, 0.85, 0.2, 83);

function shadeWoolBlend(x, y, z, darkWeight) {
  const wl = woolLockField(x, y, z, { amp: 1.2, lockSize: 5.2, droop: 0.34, seed: 89 });
  const h = hash3(x, y, z);
  const w = darkWeight + wl.tuftVal * 0.24 + (h - 0.5) * 0.22;
  if (w > 0.72) return { color: PAL.woolCrest, mat: 'wool' };
  if (w > 0.44) return { color: PAL.coatDark, mat: 'wool' };
  if (w > 0.18) return { color: PAL.woolMid, mat: 'wool' };
  return { color: PAL.coat, mat: 'wool' };
}

function shadeCamel(x, y, z) {
  const h = hash3(x, y, z);
  if (y < 66 && z < 20) return { color: PAL.belly, mat: 'wool' };
  // Feather front chest/brisket wool smoothly into neck base and shoulder wool
  if (z > 18 && y < 78) {
    const chestFactor = Math.max(0, Math.min(1, (z - 18) / 20)) * Math.max(0, Math.min(1, (78 - y) / 16));
    return shadeWoolBlend(x, y, z, 0.22 + chestFactor * 0.45);
  }
  if (y > 95) return { color: h > 0.45 ? PAL.woolCrest : PAL.coatDark, mat: 'wool' };
  return { color: h > 0.65 ? PAL.coatDark : h > 0.32 ? PAL.woolMid : PAL.coat, mat: 'wool' };
}

function buildBactrianCamelRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 110, 70];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(62, Math.min(89, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 110.5, tip: 87, baleen: false, skin: () => PAL.nose, gum: PAL.nose, palate: 0x5c2c34, tongue: 0xa4525c }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: CAMEL_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 77, -24], [-26, 52, -48], [26, 124, -2], ({ loft, sweep }) => {
    loft(TORSO, -42, -4, shadeCamel, { relief: coatRel, maxReliefPad: 1.8 });
    // Rear shaggy wool hump anchored solidly on pelvis
    sweep(
      [
        { x: 0, y: 92, z: -20, rx: 12.0, ry: 12.0 },
        { x: 0, y: 106, z: -20, rx: 9.5, ry: 9.5 },
        { x: 0, y: 117, z: -20, rx: 5.5, ry: 5.5 },
      ],
      (x, y, z) => ({ color: y > 107 ? PAL.woolCrest : hash3(x, y, z) > 0.45 ? PAL.coatDark : PAL.coat, mat: 'wool' }),
      { capStart: true, capEnd: true, relief: coatRel, maxReliefPad: 2.2 }
    );
  });

  part('torso', 'pelvis', [0, 79, -4], [-28, 52, -14], [28, 128, 42], ({ loft, plug, sweep }) => {
    plug(TORSO, -4, -1, 0.35, PAL.coatDark, 2);
    loft(TORSO, -4, 38, shadeCamel, { relief: coatRel, maxReliefPad: 1.8 });
    // Front shaggy wool hump anchored solidly on torso
    sweep(
      [
        { x: 0, y: 94, z: 14, rx: 12.5, ry: 12.5 },
        { x: 0, y: 109, z: 14, rx: 10.0, ry: 10.0 },
        { x: 0, y: 120, z: 14, rx: 5.8, ry: 5.8 },
      ],
      (x, y, z) => ({ color: y > 110 ? PAL.woolCrest : hash3(x, y, z) > 0.45 ? PAL.coatDark : PAL.coat, mat: 'wool' }),
      { capStart: true, capEnd: true, relief: coatRel, maxReliefPad: 2.2 }
    );
  });

  // Iconic swooping S-curved Bactrian camel neck with smoothly feathered wool throat beard
  part('neck_0', 'torso', [0, 78, 34], [-18, 54, 28], [18, 122, 68], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 78, z: 32, rx: 13.0, ry: 14.0 },
        { x: 0, y: 72, z: 46, rx: 10.5, ry: 12.0 },
        { x: 0, y: 88, z: 56, rx: 9.0, ry: 9.8 },
        { x: 0, y: 106, z: 60, rx: 8.4, ry: 8.8 },
        { x: 0, y: 114, z: 62, rx: 7.8, ry: 8.2 },
      ],
      (x, y, z) => {
        const lowThroat = Math.max(0, Math.min(1, (77 - y) / 14));
        const highCrest = Math.max(0, Math.min(1, (y - 104) / 10));
        const baseFade = Math.max(0, Math.min(1, (z - 32) / 14));
        const darkW = Math.max(lowThroat * (0.45 + 0.35 * baseFade), highCrest * 0.72, 0.16);
        return shadeWoolBlend(x, y, z, darkW);
      },
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.34 }, relief: coatRel, maxReliefPad: 2.0 }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 102, 56], [12, 128, 92], ({ point, clear, loft }) => {
    loft(HEAD, 62, 89, (x, y, z) => ({ color: z > 84 ? PAL.nose : y > 120 ? PAL.woolCrest : PAL.coat, mat: 'wool' }), { maxReliefPad: 1.4 });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.woolCrest, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-7, 102, 66], [7, 114, 90], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 109, z: 70, rx: 4.8, ry: 2.6 },
        { x: 0, y: 108, z: 80, rx: 3.9, ry: 2.1 },
        { x: 0, y: 107.5, z: 87, rx: 3.3, ry: 1.8 },
      ],
      () => ({ color: PAL.nose, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 6, 121, 63], [s < 0 ? -14 : 2, 116, 58], [s < 0 ? -2 : 14, 128, 68], ({ sweep }) => {
      sweep(
        [
          { x: s * 6, y: 121, z: 63, rx: 2.2, ry: 2.2 },
          { x: s * 9, y: 124, z: 62, rx: 1.8, ry: 1.8 },
        ],
        () => ({ color: PAL.coatDark, mat: 'wool' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 75, -40], [-8, 42, -52], [8, 82, -34], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 76, z: -38, rx: 2.8, ry: 2.8 },
        { x: 0, y: 63, z: -45, rx: 2.2, ry: 2.2 },
        { x: 0, y: 50, z: -47, rx: 3.0, ry: 3.0 },
      ],
      (x, y) => ({ color: y < 58 ? PAL.woolCrest : PAL.coatDark, mat: 'wool' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 24, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 24, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -26, midZ: -32, kneeZ: -31, footZ: -26, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -26, midZ: -32, kneeZ: -31, footZ: -26, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 13;
    part(`leg_${id}_upper`, parent, [x, 66, topZ], [x - 11, 34, Math.min(topZ, midZ) - 11], [x + 11, 80, Math.max(topZ, midZ) + 11], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 71, z: topZ, rxLat: 7.4, rxMed: 6.6, rFront: 7.8, rBack: 8.0 },
            { x, y: 54, z: midZ + 1, rxLat: 5.5, rxMed: 5.0, rFront: 5.8, rBack: 6.0 },
            { x, y: 38, z: kneeZ, rxLat: 4.5, rxMed: 4.2, rFront: 4.5, rBack: 4.7 },
          ]
          : [
            { x, y: 69, z: topZ, rxLat: 8.2, rxMed: 7.2, rFront: 8.8, rBack: 9.0 },
            { x, y: 53, z: midZ + 2, rxLat: 5.6, rxMed: 5.0, rFront: 6.0, rBack: 6.2 },
            { x, y: 38, z: kneeZ, rxLat: 4.6, rxMed: 4.3, rFront: 4.6, rBack: 4.8 },
          ],
        (lx, ly, lz) => {
          if (!front) return shadeWoolBlend(lx, ly, lz, 0.15 + Math.max(0, (56 - ly) / 28) * 0.25);
          // Smooth feathered shoulder wool cuff blending naturally into torso and forearm
          const cuffBand = Math.exp(-Math.pow((ly - 60) / 8.5, 2));
          const upperFade = Math.max(0, Math.min(1, (ly - 48) / 22));
          return shadeWoolBlend(lx, ly, lz, 0.14 + cuffBand * 0.42 + upperFade * 0.16);
        },
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 38, kneeZ], [x - 9, 5, Math.min(kneeZ, footZ) - 9], [x + 9, 42, Math.max(kneeZ, footZ) + 9], ({ limb }) => {
      limb(
        [
          { x, y: 39, z: kneeZ, rxLat: 4.4, rxMed: 4.2, rFront: 4.4, rBack: 4.6 },
          { x, y: 24, z: (kneeZ + footZ) * 0.5, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
          { x, y: 10, z: footZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.2, rBack: 4.4 },
        ],
        () => ({ color: PAL.coatDark, mat: 'wool' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 10, 0, footZ - 10], [x + 10, 14, footZ + 10], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.1,
        hoofRadiusX: 6.0, hoofLenBack: 5.8, hoofLenFront: 6.4, hoofHeight: 5,
        pasternFwd: 0.7, cloven: true, dewclaws: false,
        horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: PAL.coatDark, mat: 'wool' },
          coronet: { color: PAL.pad, mat: 'hoof' },
          hoofWall: { color: PAL.pad, mat: 'hoof' },
          hoofEdge: { color: PAL.pad, mat: 'hoof' },
        },
      });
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

export function buildVisual(ctx = {}) { return buildBactrianCamelRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildBactrianCamelRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildBactrianCamelRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '双峰绒驼',
  nameEn: 'Bactrian Wool Camel',
  domain: 'cultures',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions,
  motionProfile,
  motionFit,
  jointLimits: CAMEL_JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
