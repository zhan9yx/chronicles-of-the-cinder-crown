/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_donkey.js
 * Wave-9B (W9B-04) Quadruped Anatomy V2 upgrade:
 * `c4_wildlife_donkey` (Village Donkey / 村镇毛驴).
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

export const ASSET_ID = 'c4_wildlife_donkey';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.012;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.78, 0.72, 0.62]),
});
export const EYE_PROFILE = eyeProfile;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile,
  browHex: '#4f4a45',
  lipHex: '#3b342e',
  backingHex: '#1f1b18',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('WildlifeDonkey invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 74, 46];
const EYE_X = 7.0;
const EYE_Y = 75;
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
    "irisHex": "#6c4e32",
    "eyelidHex": "#6b6560",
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
    "irisHex": "#6c4e32",
    "eyelidHex": "#6b6560",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);
export const RANKS = Object.freeze(['adult']);
export const FORMS = Object.freeze(['base', 'long_ears']);
export const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'backstep', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.7,
  sway: 0.036,
  lateral: 0.025,
  counter: 0.038,
  tailLag: 0.35,
  breathHz: 0.44,
  breath: 0.012,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
});

export const DONKEY_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.56], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.56 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.48], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.5 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.45, 0.45] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.45, 0.45] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.32], ry: [-0.42, 0.42], rz: [-0.25, 0.25] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});
export const JOINT_LIMITS = DONKEY_JOINT_LIMITS;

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
  coat: 0x7e7a74,
  coatDark: 0x56524d,
  belly: 0xd9d3c6,
  cross: 0x2e2b27,
  muzzle: 0xe3ded3,
  nose: 0x2a2622,
  earTip: 0x24201c,
  hoof: 0x1e1b18,
  irisDark: 0x4f3620,
  irisBright: 0x8b623c,
  pupil: 0x130f0c,
  sclera: 0xeee9df,
  catchlight: 0xfff8e6,
  eyelid: 0x6b6560,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -38, cy: 55, rx: 8.5, ryTop: 8.5, ryBot: 8 },
  { z: -24, cy: 56, rx: 14, ryTop: 13.5, ryBot: 13 },
  { z: 0, cy: 56, rx: 15, ryTop: 14.5, ryBot: 14 },
  { z: 22, cy: 58, rx: 14.8, ryTop: 14.8, ryBot: 14.5 },
  { z: 34, cy: 59, rx: 11.5, ryTop: 12.2, ryBot: 11.2 },
]);

const HEAD = anatomicalProfile([
  { z: 44, cy: 74, rx: 8.0, ryTop: 7.8, ryBot: 6.8 },
  { z: 54, cy: 72, rx: 7.6, ryTop: 7.4, ryBot: 6.4 },
  { z: 62, cy: 69, rx: 5.5, ryTop: 5.3, ryBot: 4.8 },
  { z: 67, cy: 67, rx: 4.4, ryTop: 4.2, ryBot: 4.0 },
]);

const coatRel = (x, y, z) => coatFlowRelief(x, y, z, 1.0, 0.28, 307);

function shadeBody(x, y, z) {
  if (Math.abs(x) <= 1 && y > 65 && z > -32 && z < 28) return { color: PAL.cross, mat: 'fur' };
  if (z >= 15 && z <= 21 && Math.abs(x) > 4 && y > 56) return { color: PAL.cross, mat: 'fur' };
  if (y < 46) return { color: PAL.belly, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.65 ? PAL.coatDark : PAL.coat, mat: 'fur' };
}

function shadeHead(x, y, z) {
  if (z > 64) return { color: PAL.nose, mat: 'fur' };
  if (z > 58) return { color: PAL.muzzle, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.6 ? PAL.coatDark : PAL.coat, mat: 'fur' };
}

function buildDonkeyRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 67, 52];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(44, Math.min(67, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 67.5, tip: 65, baleen: false, skin: () => PAL.muzzle, gum: PAL.nose, palate: 0x562a32, tongue: 0xa2545e }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: DONKEY_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 55, -20], [-22, 34, -44], [22, 76, 10], ({ loft }) => {
    loft(TORSO, -38, -2, shadeBody, { relief: coatRel, maxReliefPad: 1.4, capStart: true });
    const capLen = 5;
    loft((z) => {
      const s = TORSO(-2);
      const t = Math.max(0, Math.min(1, (z - (-2)) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.96;
      return { ...s, rx: s.rx * k, ryTop: s.ryTop * k, ryBot: s.ryBot * k };
    }, -1, -2 + capLen, shadeBody, { capEnd: true });
  });

  part('torso', 'pelvis', [0, 57, -2], [-22, 34, -14], [22, 78, 38], ({ loft, plug }) => {
    plug(TORSO, -2, -1, 0.34, PAL.coatDark, 2);
    loft(TORSO, -2, 34, shadeBody, { relief: coatRel, maxReliefPad: 1.4 });
  });

  part('neck_0', 'torso', [0, 61, 28], [-15, 48, 22], [15, 86, 50], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 60, z: 26, rx: 11.2, ry: 11.4 },
        { x: 0, y: 68, z: 36, rx: 9.4, ry: 9.6 },
        { x: 0, y: 74, z: 46, rx: 8.0, ry: 8.2 },
      ],
      (x, y) => ({ color: y > 70 && Math.abs(x) <= 2 ? PAL.cross : PAL.coat, mat: 'fur' }),
      { startCollar: { length: 5, bendRad: 0.35 }, endCollar: { length: 4, bendRad: 0.32 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 60, 40], [12, 86, 70], ({ point, clear, loft }) => {
    loft(HEAD, 44, 67, shadeHead, { maxReliefPad: 1.2 });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.cross, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-7, 60, 48], [7, 70, 68], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 66, z: 52, rx: 4.6, ry: 2.4 },
        { x: 0, y: 65, z: 59, rx: 3.7, ry: 2.0 },
        { x: 0, y: 64.5, z: 65, rx: 3.0, ry: 1.6 },
      ],
      () => ({ color: PAL.muzzle, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 5, 81, 45], [s < 0 ? -20 : 2, 78, 38], [s < 0 ? -2 : 20, 108, 52], ({ sweep }) => {
      sweep(
        [
          { x: s * 5, y: 81, z: 45, rx: 2.5, ry: 2.5 },
          { x: s * 9, y: 91, z: 43, rx: 2.2, ry: 2.0 },
          { x: s * 12, y: 101, z: 41, rx: 1.1, ry: 1.1 },
        ],
        (x, y) => ({ color: y > 95 ? PAL.earTip : y < 86 ? PAL.belly : PAL.coat, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 54, -36], [-7, 24, -48], [7, 62, -30], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 55, z: -34, rx: 2.5, ry: 2.5 },
        { x: 0, y: 43, z: -40, rx: 1.9, ry: 1.9 },
        { x: 0, y: 31, z: -42, rx: 2.7, ry: 2.7 },
      ],
      (x, y) => ({ color: y < 40 ? PAL.cross : PAL.coatDark, mat: 'fur' }),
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
    const x = s * 10.5;
    part(`leg_${id}_upper`, parent, [x, 48, topZ], [x - 10, 24, Math.min(topZ, midZ) - 10], [x + 10, 60, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 52, z: topZ, rxLat: 6.0, rxMed: 5.5, rFront: 6.4, rBack: 6.6 },
            { x, y: 40, z: midZ + 1, rxLat: 4.8, rxMed: 4.4, rFront: 4.9, rBack: 5.1 },
            { x, y: 28, z: kneeZ, rxLat: 4.2, rxMed: 3.9, rFront: 4.2, rBack: 4.3 },
          ]
          : [
            { x, y: 50, z: topZ, rxLat: 6.8, rxMed: 6.0, rFront: 7.4, rBack: 7.6 },
            { x, y: 39, z: midZ + 2, rxLat: 4.9, rxMed: 4.5, rFront: 5.2, rBack: 5.4 },
            { x, y: 28, z: kneeZ, rxLat: 4.3, rxMed: 4.0, rFront: 4.3, rBack: 4.5 },
          ],
        () => ({ color: PAL.coat, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 28, kneeZ], [x - 8, 5, Math.min(kneeZ, footZ) - 8], [x + 8, 32, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 29, z: kneeZ, rxLat: 4.1, rxMed: 3.9, rFront: 4.1, rBack: 4.3 },
          { x, y: 19, z: (kneeZ + footZ) * 0.5, rxLat: 3.9, rxMed: 3.7, rFront: 3.9, rBack: 4.1 },
          { x, y: 10, z: footZ, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
        ],
        (lx, ly) => ({ color: ly < 18 ? PAL.coatDark : PAL.coat, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 8, 0, footZ - 8], [x + 8, 13, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 3.9,
        hoofRadiusX: 4.4, hoofLenBack: 4.4, hoofLenFront: 5.0, hoofHeight: 5,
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
  out.eyeProfile = eyeProfile;
  out.eyeSockets = sockets;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function buildVisual(ctx = {}) { return buildDonkeyRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildDonkeyRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildDonkeyRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '村镇毛驴',
  nameEn: 'Village Donkey',
  domain: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'medium',
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  jointLimits: DONKEY_JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
