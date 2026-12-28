/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_twin_hump_pack_camel.js
 * Wave-9B (W9B-04) Quadruped Anatomy V2 upgrade:
 * `c6_mnt_twin_hump_pack_camel` (Twin-Hump Caravan Pack Camel / 双峰驮驼).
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

export const ASSET_ID = 'c6_mnt_twin_hump_pack_camel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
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
  throw new Error('TwinHumpPackCamel invalid EXPRESSION_SPEC');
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
    "eyelidHex": "#94724a",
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
    "eyelidHex": "#94724a",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const INTELLIGENCE_TIER = 'Low';
export const ATTACK_STYLE = 'horn_butt';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);
export const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.35,
  sway: 0.044,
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

const CAMEL_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.18, 0.18], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.65], ry: [-0.48, 0.48], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.58], ry: [-0.52, 0.52], rz: [-0.26, 0.26] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.22, 0.22], ry: [-0.25, 0.25], rz: [-0.32, 0.32] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.22, 0.22], ry: [-0.25, 0.25], rz: [-0.32, 0.32] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.45], ry: [-0.45, 0.45], rz: [-0.35, 0.35] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.96, 0], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.96, 0], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
});
export const JOINT_LIMITS = CAMEL_JOINT_LIMITS;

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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.03, 0.28]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const PAL = Object.freeze({
  coat: 0xc9a06a,
  coatDark: 0x997044,
  belly: 0xe1c596,
  crest: 0x73502c,
  cloth: 0x9e2b25,
  clothTrim: 0xdca83b,
  leather: 0x5c3a22,
  bag: 0x7d5434,
  pad: 0x584c40,
  nose: 0x423226,
  irisDark: 0x4b2f16,
  irisBright: 0x996532,
  pupil: 0x130e0a,
  sclera: 0xece6d9,
  catchlight: 0xfff8e2,
  eyelid: 0x94724a,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -42, cy: 76, rx: 10, ryTop: 10, ryBot: 9 },
  { z: -26, cy: 78, rx: 17, ryTop: 16, ryBot: 16 },
  { z: -2, cy: 79, rx: 19.5, ryTop: 19, ryBot: 19 },
  { z: 22, cy: 80, rx: 19, ryTop: 18, ryBot: 18 },
  { z: 38, cy: 81, rx: 14, ryTop: 15, ryBot: 14 },
]);

const HEAD = anatomicalProfile([
  { z: 62, cy: 114, rx: 8.6, ryTop: 8.4, ryBot: 7.4 },
  { z: 72, cy: 114, rx: 8.0, ryTop: 7.8, ryBot: 7.0 },
  { z: 82, cy: 112, rx: 5.8, ryTop: 5.6, ryBot: 5.2 },
  { z: 89, cy: 111, rx: 4.5, ryTop: 4.4, ryBot: 4.2 },
]);

const coatRel = (x, y, z) => coatFlowRelief(x, y, z, 1.1, 0.24, 317);

function shadeCamel(x, y, z) {
  if (y < 66) return { color: PAL.belly, mat: 'fur' };
  if (y > 96) return { color: PAL.crest, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.62 ? PAL.coatDark : PAL.coat, mat: 'fur' };
}

function buildPackCamelRig(assetId = ASSET_ID, ctx = {}) {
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
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  const isBare = ctx?.saddleMode === 'bare' || Boolean(ctx?.bareback);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 77, -24], [-26, 52, -48], [26, 122, -2], ({ loft, sweep }) => {
    loft(TORSO, -42, -4, shadeCamel, { relief: coatRel, maxReliefPad: 1.6 });
    sweep(
      [
        { x: 0, y: 92, z: -20, rx: 11.5, ry: 11.5 },
        { x: 0, y: 105, z: -20, rx: 9.0, ry: 9.0 },
        { x: 0, y: 116, z: -20, rx: 5.2, ry: 5.2 },
      ],
      (x, y) => ({ color: y > 107 ? PAL.crest : PAL.coatDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  part('torso', 'pelvis', [0, 79, -4], [-30, 52, -16], [30, 126, 42], ({ loft, plug, sweep }) => {
    plug(TORSO, -4, -1, 0.35, PAL.coatDark, 2);
    loft(TORSO, -4, 38, shadeCamel, { relief: coatRel, maxReliefPad: 1.6 });
    // Front hump
    sweep(
      [
        { x: 0, y: 94, z: 14, rx: 12.0, ry: 12.0 },
        { x: 0, y: 108, z: 14, rx: 9.5, ry: 9.5 },
        { x: 0, y: 119, z: 14, rx: 5.5, ry: 5.5 },
      ],
      (x, y) => ({ color: y > 110 ? PAL.crest : PAL.coatDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Decoupled swappable caravan saddle cloth & twin panniers between humps (controlled by ctx?.saddleMode !== 'bare')
  if (!isBare) {
    part('mount_saddle_attachment', 'torso', [0, 79, -4], [-28, 72, -14], [28, 102, 10], ({ point }) => {
      // Crimson & gold caravan saddle cloth draped between humps
      for (let z = -12; z <= 8; z++) {
        for (let x = -22; x <= 22; x++) {
          for (let y = 76; y <= 98; y++) {
            if (Math.abs(x) >= 18 && y >= 78 && y <= 93) {
              const isTrim = z === -12 || z === 8 || y === 78;
              point(x, y, z, isTrim ? PAL.clothTrim : PAL.cloth, 'fabric');
            }
            if (y >= 94 && y <= 98 && Math.abs(x) <= 16) {
              point(x, y, z, z === -12 || z === 8 ? PAL.clothTrim : PAL.cloth, 'fabric');
            }
          }
        }
      }
      // Twin leather caravan saddlebags anchored tightly to cloth flanks
      for (const s of [-1, 1]) {
        for (let z = -9; z <= 5; z++) {
          for (let y = 77; y <= 91; y++) {
            for (let dx = 0; dx < 6; dx++) {
              const x = s * (19 + dx);
              const isStrap = z === -4 || z === 1;
              point(x, y, z, isStrap ? PAL.clothTrim : PAL.bag, isStrap ? 'fabric' : 'leather');
            }
          }
        }
      }
    });
  }

  part('neck_0', 'torso', [0, 78, 34], [-18, 54, 28], [18, 122, 68], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 78, z: 32, rx: 12.6, ry: 13.5 },
        { x: 0, y: 72, z: 46, rx: 10.2, ry: 11.4 },
        { x: 0, y: 88, z: 56, rx: 8.8, ry: 9.5 },
        { x: 0, y: 106, z: 60, rx: 8.2, ry: 8.6 },
        { x: 0, y: 114, z: 62, rx: 7.6, ry: 8.0 },
      ],
      (x, y) => ({ color: y < 74 || y > 108 ? PAL.crest : PAL.coat, mat: 'fur' }),
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.34 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 102, 56], [12, 128, 92], ({ point, clear, loft }) => {
    loft(HEAD, 62, 89, (x, y, z) => ({
      color: z >= 76 && z <= 78 && y < 119 ? PAL.leather : (z > 84 ? PAL.nose : y > 120 ? PAL.crest : PAL.coat),
      mat: z >= 76 && z <= 78 ? 'leather' : 'fur',
    }), { maxReliefPad: 1.4 });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.crest, nocturnal: false,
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
        () => ({ color: PAL.coatDark, mat: 'fur' }),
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
      (x, y) => ({ color: y < 58 ? PAL.crest : PAL.coatDark, mat: 'fur' }),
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
        () => ({ color: PAL.coat, mat: 'fur' }),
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
        () => ({ color: PAL.coatDark, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 10, 0, footZ - 10], [x + 10, 14, footZ + 11], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.1,
        hoofRadiusX: 6.2, hoofLenBack: 5.8, hoofLenFront: 6.8, hoofHeight: 5,
        pasternFwd: 1.0, cloven: true, dewclaws: false,
        horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: PAL.coatDark,
          coronet: 0x736252,
          hoofRim: PAL.pad,
          hoofMid: 0x453b31,
          hoofDark: 0x2e2721,
        },
      });
    });
  }

  const out = rigH.complete();
  const saddleNode = out.joints?.mount_saddle_attachment;
  if (saddleNode) {
    saddleNode.userData = { ...(saddleNode.userData ?? {}), isMountSaddle: true };
  }
  const sMid = TORSO(-2);
  const rootObj = out.object3D ?? out.root;
  const mountSaddleSocket = Object.freeze({
    anchorLocal: Object.freeze([0, +((sMid.cy + sMid.ryTop) * VOXEL_SIZE).toFixed(4), +(-2 * VOXEL_SIZE + (rootObj?.position?.z ?? 0)).toFixed(4)]),
    backLengthM: +(20 * VOXEL_SIZE).toFixed(4),
    torsoWidthM: +(sMid.rx * 2 * VOXEL_SIZE).toFixed(4),
    girthHeightM: +((sMid.ryTop + sMid.ryBot) * VOXEL_SIZE).toFixed(4),
    mountClass: 'camel',
    humpType: 'twin_hump',
    bone: 'torso',
  });
  if (rootObj) {
    rootObj.userData = { ...(rootObj.userData ?? {}), mountSaddleSocket };
  }
  out.mountSaddleSocket = mountSaddleSocket;
  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = EYE_PROFILE;
  out.eyeSockets = sockets;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function buildVisual(ctx = {}) { return buildPackCamelRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildPackCamelRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildPackCamelRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '双峰驮驼',
  nameEn: 'Twin-Hump Caravan Pack Camel',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  limits: CAMEL_JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
