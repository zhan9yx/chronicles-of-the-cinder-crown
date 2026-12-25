/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_hardy_grey_pack_mule.js
 * Wave-9B (W9B-04) Quadruped Anatomy V2 upgrade:
 * `c8_rnch_hardy_grey_pack_mule` (Hardy Grey Pack Mule / 耐力灰驮骡).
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

export const ASSET_ID = 'c8_rnch_hardy_grey_pack_mule';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.013;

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
  nightGlow: 0.06,
  moodTint: Object.freeze([0.52, 0.56, 0.60]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#464a4e',
  lipHex: '#35383c',
  backingHex: '#1b1d20',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('HardyGreyPackMule invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 84, 50];
const EYE_X = 7.4;
const EYE_Y = 85;
const EYE_Z = 58;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.091,
        0,
        0.078
      ],
      "max": [
        -0.065,
        0.039,
        0.143
      ]
    },
    "center": [
      -0.0715,
      0.0195,
      0.1105
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.013,
    "pupilShape": "HorizontalRect",
    "irisHex": "#8a6234",
    "eyelidHex": "#5a6066",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.078,
        0,
        0.078
      ],
      "max": [
        0.104,
        0.039,
        0.143
      ]
    },
    "center": [
      0.0845,
      0.0195,
      0.1105
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.013,
    "pupilShape": "HorizontalRect",
    "irisHex": "#8a6234",
    "eyelidHex": "#5a6066",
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
  lateral: 0.024,
  counter: 0.038,
  tailLag: 0.34,
  breathHz: 0.42,
  breath: 0.012,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const MULE_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.24, 0.24], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.66], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.6], ry: [-0.52, 0.52], rz: [-0.25, 0.25] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.4, 0.4] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.4, 0.4] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.45], ry: [-0.48, 0.48], rz: [-0.35, 0.35] }),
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
export const JOINT_LIMITS = MULE_JOINT_LIMITS;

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
  coat: 0x6f767c,
  coatDark: 0x4b5156,
  belly: 0xbac0c4,
  stripe: 0x26292c,
  muzzle: 0xc2c7ca,
  nose: 0x242628,
  hoof: 0x1c1d1f,
  olivePack: 0x5c6848,
  oliveTrim: 0x76825c,
  timber: 0x6f4f32,
  rope: 0xa48c64,
  irisDark: 0x634322,
  irisBright: 0xab7842,
  pupil: 0x120f0c,
  sclera: 0xece8df,
  catchlight: 0xfff8e6,
  eyelid: 0x5a6066,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -40, cy: 59, rx: 9, ryTop: 9, ryBot: 8 },
  { z: -26, cy: 61, rx: 14.5, ryTop: 14, ryBot: 13.5 },
  { z: -2, cy: 61, rx: 15.6, ryTop: 15, ryBot: 14.5 },
  { z: 20, cy: 63, rx: 16.0, ryTop: 16.2, ryBot: 15.4 },
  { z: 36, cy: 64, rx: 12.2, ryTop: 13.2, ryBot: 12.0 },
]);

const HEAD = anatomicalProfile([
  { z: 48, cy: 84, rx: 8.4, ryTop: 8.2, ryBot: 7.2 },
  { z: 58, cy: 82, rx: 7.8, ryTop: 7.6, ryBot: 6.6 },
  { z: 66, cy: 79, rx: 5.8, ryTop: 5.5, ryBot: 5.0 },
  { z: 72, cy: 77, rx: 4.5, ryTop: 4.3, ryBot: 4.0 },
]);

const rel = (x, y, z) => coatFlowRelief(x, y, z, 1.1, 0.26, 311);

function shadeMule(x, y, z) {
  if (Math.abs(x) <= 1 && y > 71 && z > -34 && z < 28) return { color: PAL.stripe, mat: 'fur' };
  if (y < 50) return { color: PAL.belly, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.62 ? PAL.coatDark : PAL.coat, mat: 'fur' };
}

function buildHardyMuleRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 77, 56];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(48, Math.min(72, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 77.5, tip: 70, baleen: false, skin: () => PAL.muzzle, gum: PAL.nose, palate: 0x562a32, tongue: 0xa2545e }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: MULE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 60, -22], [-22, 38, -46], [22, 82, 10], ({ loft }) => {
    loft(TORSO, -40, -2, shadeMule, { relief: rel, maxReliefPad: 1.4, capStart: true, capEnd: true });
  });

  part('torso', 'pelvis', [0, 62, -2], [-26, 38, -20], [26, 88, 40], ({ loft, plug, point, sweep }) => {
    plug(TORSO, -2, -1, 0.34, PAL.coatDark, 2);
    loft(TORSO, -2, 36, shadeMule, { relief: rel, maxReliefPad: 1.4 });
    // Timber pack saddle frame & olive-drab rolled canvas cargo bags
    for (const fz of [-10, 8]) {
      sweep(
        [
          { x: -13, y: 69, z: fz, rx: 1.8, ry: 1.8 },
          { x: -7, y: 78, z: fz, rx: 1.8, ry: 1.8 },
          { x: 0, y: 80, z: fz, rx: 1.8, ry: 1.8 },
          { x: 7, y: 78, z: fz, rx: 1.8, ry: 1.8 },
          { x: 13, y: 69, z: fz, rx: 1.8, ry: 1.8 },
        ],
        () => ({ color: PAL.timber, mat: 'wood' }),
        { capStart: true, capEnd: true }
      );
    }
    for (const s of [-1, 1]) {
      for (let z = -15; z <= 13; z++) {
        for (let y = 58; y <= 73; y++) {
          for (let dx = 0; dx < 7; dx++) {
            const x = s * (13 + dx);
            const isRope = z === -8 || z === 6;
            point(x, y, z, isRope ? PAL.rope : (y >= 71 ? PAL.oliveTrim : PAL.olivePack), 'fabric');
          }
        }
      }
    }
    // Top olive bedroll strapped between frame arches
    sweep(
      [
        { x: -10, y: 79, z: -1, rx: 4.0, ry: 4.0 },
        { x: 0, y: 81, z: -1, rx: 4.0, ry: 4.0 },
        { x: 10, y: 79, z: -1, rx: 4.0, ry: 4.0 },
      ],
      (x, y, z) => ({ color: Math.abs(x) === 5 ? PAL.rope : hash3(x, y, z) > 0.5 ? PAL.olivePack : PAL.oliveTrim, mat: 'fabric' }),
      { capStart: true, capEnd: true }
    );
  });

  part('neck_0', 'torso', [0, 66, 30], [-16, 52, 22], [16, 96, 54], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 65, z: 28, rx: 11.8, ry: 12.0 },
        { x: 0, y: 75, z: 40, rx: 9.8, ry: 10.2 },
        { x: 0, y: 84, z: 50, rx: 8.2, ry: 8.4 },
      ],
      (x, y) => ({ color: y > 76 && Math.abs(x) <= 2 ? PAL.stripe : PAL.coat, mat: 'fur' }),
      { startCollar: { length: 5, bendRad: 0.35 }, endCollar: { length: 4, bendRad: 0.32 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 70, 44], [12, 96, 76], ({ point, clear, loft }) => {
    loft(HEAD, 48, 72, (x, y, z) => ({ color: z > 68 ? PAL.nose : z > 62 ? PAL.muzzle : hash3(x, y, z) > 0.6 ? PAL.coatDark : PAL.coat, mat: 'fur' }), { maxReliefPad: 1.2 });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.stripe, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-7, 70, 52], [7, 80, 74], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 76, z: 56, rx: 4.8, ry: 2.5 },
        { x: 0, y: 75, z: 64, rx: 3.9, ry: 2.0 },
        { x: 0, y: 74.5, z: 70, rx: 3.2, ry: 1.6 },
      ],
      () => ({ color: PAL.muzzle, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 5, 91, 49], [s < 0 ? -16 : 2, 88, 40], [s < 0 ? -2 : 16, 114, 54], ({ sweep }) => {
      sweep(
        [
          { x: s * 5, y: 91, z: 49, rx: 2.5, ry: 2.5 },
          { x: s * 7, y: 100, z: 47, rx: 2.1, ry: 2.0 },
          { x: s * 8, y: 108, z: 45, rx: 1.1, ry: 1.1 },
        ],
        (x, y) => ({ color: y > 103 ? PAL.nose : PAL.coat, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 59, -38], [-7, 26, -52], [7, 66, -32], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 60, z: -36, rx: 2.7, ry: 2.7 },
        { x: 0, y: 47, z: -43, rx: 2.0, ry: 2.0 },
        { x: 0, y: 33, z: -45, rx: 2.7, ry: 2.7 },
      ],
      (x, y) => ({ color: y < 42 ? PAL.stripe : PAL.coatDark, mat: 'fur' }),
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
    const x = s * 11;
    part(`leg_${id}_upper`, parent, [x, 58, topZ], [x - 10, 26, Math.min(topZ, midZ) - 10], [x + 10, 72, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 63, z: topZ, rxLat: 6.4, rxMed: 5.8, rFront: 6.8, rBack: 7.0 },
            { x, y: 46, z: midZ + 1, rxLat: 5.0, rxMed: 4.6, rFront: 5.1, rBack: 5.3 },
            { x, y: 30, z: kneeZ, rxLat: 4.3, rxMed: 4.0, rFront: 4.3, rBack: 4.4 },
          ]
          : [
            { x, y: 62, z: topZ, rxLat: 7.2, rxMed: 6.4, rFront: 7.8, rBack: 8.0 },
            { x, y: 45, z: midZ + 2, rxLat: 5.1, rxMed: 4.7, rFront: 5.4, rBack: 5.6 },
            { x, y: 30, z: kneeZ, rxLat: 4.4, rxMed: 4.1, rFront: 4.4, rBack: 4.6 },
          ],
        () => ({ color: PAL.coat, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 30, kneeZ], [x - 8, 5, Math.min(kneeZ, footZ) - 8], [x + 8, 34, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 31, z: kneeZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.2, rBack: 4.4 },
          { x, y: 20, z: (kneeZ + footZ) * 0.5, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
          { x, y: 10, z: footZ, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
        ],
        (lx, ly) => ({ color: ly < 18 ? PAL.coatDark : PAL.coat, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 8, 0, footZ - 8], [x + 8, 13, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 3.9,
        hoofRadiusX: 4.5, hoofLenBack: 4.5, hoofLenFront: 5.1, hoofHeight: 5,
        pasternFwd: 0.7, cloven: false, dewclaws: false,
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
  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = EYE_PROFILE;
  out.eyeSockets = sockets;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function buildVisual(ctx = {}) { return buildHardyMuleRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildHardyMuleRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildHardyMuleRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '耐力灰驮骡',
  nameEn: 'Hardy Grey Pack Mule',
  domain: 'fauna',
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
  jointLimits: MULE_JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
