/**
 * @file src/content/packs/pets/p3f_pack_companion_burro.js
 * Wave-9B (W9B-03) Quadruped Anatomy V2 upgrade:
 * `c2_pet_pack_companion_burro` (Pack Companion Burro / 驮包伙伴驴).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_pet_pack_companion_burro';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.012;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.85, 0.65, 0.35]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#4e4238',
  lipHex: '#3b2c22',
  backingHex: '#1f1612',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('PackCompanionBurro invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 76, 46];
const EYE_X = 7.2;
const EYE_Y = 77;
const EYE_Z = 54;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.084,
        0,
        0.072
      ],
      "max": [
        -0.06,
        0.036,
        0.132
      ]
    },
    "center": [
      -0.066,
      0.018,
      0.102
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#736c66",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.072,
        0,
        0.072
      ],
      "max": [
        0.096,
        0.036,
        0.132
      ]
    },
    "center": [
      0.078,
      0.018,
      0.102
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#736c66",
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
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.18, 0.18], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.52, 0.56], ry: [-0.45, 0.45], rz: [-0.21, 0.21] }),
  head: jointLimits('head', false, { rx: [-0.52, 0.45], ry: [-0.45, 0.45], rz: [-0.21, 0.21] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.52], ry: [-0.45, 0.45], rz: [-0.18, 0.18] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.18, 0.18] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.18, 0.18] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.18, 0.18] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [0, 0], rz: [0, 0] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [0, 0], rz: [0, 0] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [0, 0], rz: [0, 0] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [0, 0], rz: [0, 0] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [0, 0], rz: [-0.12, 0.12] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [0, 0], rz: [-0.12, 0.12] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [0, 0], rz: [-0.12, 0.12] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [0, 0], rz: [-0.12, 0.12] }),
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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.03, 0.28]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});
export const motionFit = MOTION_FIT;

const PAL = Object.freeze({
  coat: 0x8f7e6c,
  coatDark: 0x625447,
  coatBelly: 0xd8cdb8,
  stripe: 0x3b312a,
  muzzle: 0xe2d8c5,
  noseTip: 0x322b26,
  earTip: 0x2f2822,
  hoof: 0x211d1b,
  blanket: 0x9b3e2e,
  blanketTrim: 0xd4a24c,
  bag: 0xb69c72,
  strap: 0x4c3422,
  irisDark: 0xa47424,
  irisBright: 0xf0be5c,
  pupil: 0x16110c,
  sclera: 0xeee8dc,
  catchlight: 0xfff6dc,
  eyelid: 0x736c66,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const BURRO_TORSO = anatomicalProfile([
  { z: -38, cy: 55, rx: 9, ryTop: 9, ryBot: 8 },
  { z: -24, cy: 57, rx: 14.5, ryTop: 14, ryBot: 13.5 },
  { z: -2, cy: 57, rx: 15.8, ryTop: 15, ryBot: 14.5 },
  { z: 20, cy: 59, rx: 15.5, ryTop: 15.5, ryBot: 15.0 },
  { z: 34, cy: 60, rx: 12.0, ryTop: 12.8, ryBot: 11.5 },
]);

const BURRO_HEAD = anatomicalProfile([
  { z: 44, cy: 76, rx: 8.2, ryTop: 8.0, ryBot: 7.0 },
  { z: 54, cy: 74, rx: 7.8, ryTop: 7.6, ryBot: 6.6 },
  { z: 62, cy: 71, rx: 5.8, ryTop: 5.5, ryBot: 5.0 },
  { z: 67, cy: 69, rx: 4.5, ryTop: 4.4, ryBot: 4.1 },
]);

const burroCoat = (x, y, z) => coatFlowRelief(x, y, z, 1.0, 0.28, 313);

function shadeBurro(x, y, z) {
  if (Math.abs(x) <= 1 && y > 67 && z > -32 && z < 26) return { color: PAL.stripe, mat: 'fur' };
  if (z >= 15 && z <= 21 && Math.abs(x) > 4 && y > 58) return { color: PAL.stripe, mat: 'fur' };
  if (y < 46) return { color: PAL.coatBelly, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.65 ? PAL.coatDark : PAL.coat, mat: 'fur' };
}

function shadeBurroHead(x, y, z) {
  if (z > 64) return { color: PAL.noseTip, mat: 'fur' };
  if (z > 58) return { color: PAL.muzzle, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.65 ? PAL.coatDark : PAL.coat, mat: 'fur' };
}

function buildBurroRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 69, 52];
  const mouth = oralSculpt(
    (z) => {
      const s = BURRO_HEAD(Math.max(44, Math.min(67, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 69.5, tip: 65, baleen: false, skin: () => PAL.muzzle, gum: PAL.noseTip, palate: 0x562a32, tongue: 0xa2545e }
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

  part('pelvis', 'root', [0, 56, -20], [-22, 34, -44], [22, 78, 4], ({ loft, point }) => {
    loft(BURRO_TORSO, -38, -2, shadeBurro, { relief: burroCoat, maxReliefPad: 1.4 });
    const sF = BURRO_TORSO(-2);
    const cyF = sF.cy ?? sF[0] ?? 57;
    const rxF = sF.rx ?? sF[1] ?? 15.8;
    const ryF = sF.ryTop ?? sF.ry ?? sF[2] ?? 15;
    for (let step = 1; step <= 4; step++) {
      const zc = -2 + step;
      const sc = Math.sqrt(Math.max(0.08, 1 - (step / 4.4) ** 2));
      const rrx = Math.max(1, rxF * sc);
      const rry = Math.max(1, ryF * sc);
      for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
        for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
          if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
            point(dx, Math.round(cyF + dy), zc, PAL.coatDark, 'fur');
          }
        }
      }
    }
  });

  part('torso', 'pelvis', [0, 58, -2], [-25, 34, -20], [25, 80, 38], ({ loft, plug, point }) => {
    plug(BURRO_TORSO, -2, -1, 0.34, PAL.coatDark, 2);
    loft(BURRO_TORSO, -2, 34, shadeBurro, { relief: burroCoat, maxReliefPad: 1.4 });
    // Woven terracotta-red saddle blanket wrapped snugly over back
    for (let z = -15; z <= 13; z++) {
      for (let x = -17; x <= 17; x++) {
        for (let y = 55; y <= 75; y++) {
          if (Math.abs(x) >= 14 && y >= 56 && y <= 69) {
            const isTrim = z === -15 || z === 13 || y === 56;
            point(x, y, z, isTrim ? PAL.blanketTrim : PAL.blanket, 'fabric');
          }
          if (y >= 70 && y <= 74 && Math.abs(x) <= 12) {
            point(x, y, z, z === -15 || z === 13 ? PAL.blanketTrim : PAL.blanket, 'fabric');
          }
        }
      }
    }
    // Twin canvas saddlebags anchored into blanket flanks
    for (const s of [-1, 1]) {
      for (let z = -11; z <= 8; z++) {
        for (let y = 55; y <= 68; y++) {
          for (let dx = 0; dx < 6; dx++) {
            const x = s * (14 + dx);
            const isStrap = z === -5 || z === 2;
            point(x, y, z, isStrap ? PAL.strap : PAL.bag, isStrap ? 'leather' : 'fabric');
          }
        }
      }
    }
  });

  part('neck_0', 'torso', [0, 62, 28], [-16, 48, 22], [16, 88, 50], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 61, z: 26, rx: 11.5, ry: 11.5 },
        { x: 0, y: 69, z: 36, rx: 9.8, ry: 10.0 },
        { x: 0, y: 76, z: 46, rx: 8.2, ry: 8.4 },
      ],
      (x, y) => ({ color: y > 71 && Math.abs(x) <= 2 ? PAL.stripe : PAL.coat, mat: 'fur' }),
      { startCollar: { length: 5, bendRad: 0.35 }, endCollar: { length: 4, bendRad: 0.32 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 62, 40], [12, 88, 70], ({ point, clear, loft }) => {
    loft(BURRO_HEAD, 44, 67, shadeBurroHead, { maxReliefPad: 1.2 });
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
      browHex: PAL.stripe,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-7, 62, 48], [7, 72, 68], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 68, z: 52, rx: 4.8, ry: 2.5 },
        { x: 0, y: 67, z: 59, rx: 3.9, ry: 2.0 },
        { x: 0, y: 66.5, z: 65, rx: 3.2, ry: 1.6 },
      ],
      () => ({ color: PAL.muzzle, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 5, 83, 45], [s < 0 ? -18 : 2, 80, 38], [s < 0 ? -2 : 18, 108, 52], ({ sweep }) => {
      sweep(
        [
          { x: s * 5, y: 83, z: 45, rx: 2.5, ry: 2.5 },
          { x: s * 8, y: 92, z: 43, rx: 2.1, ry: 2.0 },
          { x: s * 10, y: 101, z: 41, rx: 1.1, ry: 1.1 },
        ],
        (x, y) => ({ color: y > 95 ? PAL.earTip : y < 87 ? PAL.coatBelly : PAL.coat, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 55, -36], [-7, 24, -48], [7, 62, -30], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 56, z: -34, rx: 2.6, ry: 2.6 },
        { x: 0, y: 44, z: -40, rx: 2.0, ry: 2.0 },
        { x: 0, y: 31, z: -42, rx: 2.6, ry: 2.6 },
      ],
      (x, y) => ({ color: y < 40 ? PAL.stripe : PAL.coatDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 22, midZ: 18, kneeZ: 19, footZ: 20, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 22, midZ: 18, kneeZ: 19, footZ: 20, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -24, midZ: -30, kneeZ: -29, footZ: -24, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -24, midZ: -30, kneeZ: -29, footZ: -24, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 11;
    const hipX = s * 9.5;
    part(`leg_${id}_upper`, parent, [hipX, 51, topZ], [x - 10, 24, Math.min(topZ, midZ) - 10], [x + 10, 64, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x: hipX, y: 57, z: topZ, rxLat: 7.4, rxMed: 6.8, rFront: 7.2, rBack: 7.4 },
            { x, y: 40, z: midZ + 1, rxLat: 4.9, rxMed: 4.5, rFront: 5.0, rBack: 5.2 },
            { x, y: 28, z: kneeZ, rxLat: 4.3, rxMed: 4.0, rFront: 4.3, rBack: 4.4 },
          ]
          : [
            { x: hipX, y: 56, z: topZ, rxLat: 7.8, rxMed: 7.0, rFront: 8.0, rBack: 8.2 },
            { x, y: 39, z: midZ + 2, rxLat: 5.0, rxMed: 4.6, rFront: 5.3, rBack: 5.5 },
            { x, y: 28, z: kneeZ, rxLat: 4.4, rxMed: 4.1, rFront: 4.4, rBack: 4.6 },
          ],
        () => ({ color: PAL.coat, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 28, kneeZ], [x - 8, 5, Math.min(kneeZ, footZ) - 8], [x + 8, 32, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 29, z: kneeZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.2, rBack: 4.4 },
          { x, y: 19, z: (kneeZ + footZ) * 0.5, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
          { x, y: 10, z: footZ, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
        ],
        (lx, ly) => ({ color: ly < 18 ? PAL.coatDark : PAL.coat, mat: 'fur' }),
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
          pastern: { color: PAL.coatDark, mat: 'hide' },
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

export function buildVisual(ctx = {}) { return buildBurroRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildBurroRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildBurroRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '驮包伙伴驴',
  nameEn: 'Pack Companion Burro',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'medium_beast',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
