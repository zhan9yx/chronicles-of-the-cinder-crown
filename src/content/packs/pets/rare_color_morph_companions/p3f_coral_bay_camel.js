/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_coral_bay_camel.js
 * Wave-9B (W9B-05) Quadruped Anatomy V2 upgrade:
 * `c9_pet_coral_bay_camel` (Coral Bay Camel / 珊瑚海湾驼) - single-hump dromedary morph.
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

export const ASSET_ID = 'c9_pet_coral_bay_camel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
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
  moodTint: Object.freeze([0.92, 0.56, 0.42]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#6c3828',
  lipHex: '#4f2c22',
  backingHex: '#201410',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('CoralBayCamel invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 116, 62];
const EYE_X = 7.4;
const EYE_Y = 119;
const EYE_Z = 71;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.112,
        0.032,
        0.112
      ],
      "max": [
        -0.08,
        0.08,
        0.192
      ]
    },
    "center": [
      -0.088,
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
    "irisHex": "#6c4420",
    "eyelidHex": "#a35d46",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.096,
        0.032,
        0.112
      ],
      "max": [
        0.128,
        0.08,
        0.192
      ]
    },
    "center": [
      0.104,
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
    "irisHex": "#6c4420",
    "eyelidHex": "#a35d46",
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
  strideHz: 1.4,
  sway: 0.042,
  lateral: 0.03,
  counter: 0.04,
  tailLag: 0.35,
  breathHz: 0.38,
  breath: 0.013,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const CORAL_CAMEL_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.18 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.3, 0.56], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.3, 0.48], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.36 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.26, 0.26], rz: [-0.3, 0.3] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.26, 0.26], rz: [-0.3, 0.3] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.36 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.54, 0.62], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.78], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.54, 0.62], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.78], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.58], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.72, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.58], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.72, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
});
export const JOINT_LIMITS = CORAL_CAMEL_JOINT_LIMITS;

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
  coral: 0xc26e52,
  coralDark: 0x8f4a34,
  belly: 0xe6c3ac,
  crest: 0x6b3222,
  seaCloth: 0x2f8e92,
  seaTrim: 0xe9e2cf,
  brass: 0xd1a444,
  pad: 0x52463c,
  nose: 0x3f2a22,
  irisDark: 0x4b2f16,
  irisBright: 0x996532,
  pupil: 0x130e0a,
  sclera: 0xece6d9,
  catchlight: 0xfff8e2,
  eyelid: 0xa35d46,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -40, cy: 78, rx: 10, ryTop: 10, ryBot: 9 },
  { z: -24, cy: 80, rx: 16, ryTop: 15.5, ryBot: 15.5 },
  { z: 0, cy: 81, rx: 19, ryTop: 18.5, ryBot: 18.5 },
  { z: 22, cy: 82, rx: 18, ryTop: 18, ryBot: 17.5 },
  { z: 38, cy: 83, rx: 13.5, ryTop: 14.5, ryBot: 13.5 },
]);

const HEAD = anatomicalProfile([
  { z: 62, cy: 116, rx: 8.4, ryTop: 8.2, ryBot: 7.2 },
  { z: 72, cy: 116, rx: 7.8, ryTop: 7.6, ryBot: 6.8 },
  { z: 82, cy: 114, rx: 5.6, ryTop: 5.5, ryBot: 5.0 },
  { z: 89, cy: 113, rx: 4.4, ryTop: 4.2, ryBot: 4.0 },
]);

const coatRel = (x, y, z) => coatFlowRelief(x, y, z, 1.1, 0.24, 337);

function shadeCoral(x, y, z) {
  if (y < 68) return { color: PAL.belly, mat: 'fur' };
  if (y > 98) return { color: PAL.crest, mat: 'fur' };
  return { color: hash3(x, y, z) > 0.62 ? PAL.coralDark : PAL.coral, mat: 'fur' };
}

function buildCoralBayCamelRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 112, 70];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(62, Math.min(89, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 112.5, tip: 87, baleen: false, skin: () => PAL.nose, gum: PAL.nose, palate: 0x5c2c34, tongue: 0xa4525c }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: CORAL_CAMEL_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 79, -22], [-25, 54, -46], [25, 108, 12], ({ loft }) => {
    loft(TORSO, -40, -2, shadeCoral, { relief: coatRel, maxReliefPad: 1.6, capStart: true, capEnd: true });
  });

  part('torso', 'pelvis', [0, 81, -2], [-28, 54, -22], [28, 134, 42], ({ loft, plug, sweep, point }) => {
    plug(TORSO, -2, -1, 0.35, PAL.coralDark, 2);
    loft(TORSO, -2, 38, shadeCoral, { relief: coatRel, maxReliefPad: 1.6 });
    // Single tall sweeping dromedary hump centered along spine
    sweep(
      [
        { x: 0, y: 95, z: -2, rx: 14.0, ry: 17.5 },
        { x: 0, y: 112, z: 0, rx: 10.5, ry: 14.0 },
        { x: 0, y: 124, z: 1, rx: 6.0, ry: 8.0 },
      ],
      (x, y) => ({ color: y > 116 ? PAL.crest : hash3(x, y, 0) > 0.5 ? PAL.coralDark : PAL.coral, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    // Aqua-turquoise coastal saddle drape hugging hump flanks
    for (let z = -15; z <= 14; z++) {
      for (let x = -20; x <= 20; x++) {
        for (let y = 78; y <= 104; y++) {
          if (Math.abs(x) >= 17 && y >= 79 && y <= 95) {
            const isTrim = z === -15 || z === 14 || y === 79 || y === 80;
            point(x, y, z, isTrim ? PAL.seaTrim : PAL.seaCloth, 'fabric');
          }
          if (y >= 96 && y <= 102 && Math.abs(x) >= 11 && Math.abs(x) <= 16) {
            point(x, y, z, z === -15 || z === 14 ? PAL.brass : PAL.seaCloth, 'fabric');
          }
        }
      }
    }
  });

  part('neck_0', 'torso', [0, 80, 34], [-18, 56, 28], [18, 124, 68], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 80, z: 32, rx: 12.2, ry: 13.0 },
        { x: 0, y: 74, z: 46, rx: 9.8, ry: 11.0 },
        { x: 0, y: 90, z: 56, rx: 8.4, ry: 9.2 },
        { x: 0, y: 108, z: 60, rx: 7.8, ry: 8.4 },
        { x: 0, y: 116, z: 62, rx: 7.4, ry: 7.8 },
      ],
      (x, y) => ({ color: y >= 94 && y <= 97 ? PAL.brass : y < 76 || y > 110 ? PAL.crest : PAL.coral, mat: y >= 94 && y <= 97 ? 'metallic_forged' : 'fur' }),
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.34 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 104, 56], [12, 130, 92], ({ point, clear, loft }) => {
    loft(HEAD, 62, 89, (x, y, z) => ({ color: z > 84 ? PAL.nose : y > 122 ? PAL.crest : PAL.coral, mat: 'fur' }), { maxReliefPad: 1.4 });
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

  part('jaw', 'head', jawPivot, [-7, 104, 66], [7, 116, 90], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 111, z: 70, rx: 4.6, ry: 2.5 },
        { x: 0, y: 110, z: 80, rx: 3.8, ry: 2.0 },
        { x: 0, y: 109.5, z: 87, rx: 3.2, ry: 1.7 },
      ],
      () => ({ color: PAL.nose, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 6, 123, 63], [s < 0 ? -14 : 2, 118, 58], [s < 0 ? -2 : 14, 130, 68], ({ sweep }) => {
      sweep(
        [
          { x: s * 6, y: 123, z: 63, rx: 2.2, ry: 2.2 },
          { x: s * 9, y: 126, z: 62, rx: 1.8, ry: 1.8 },
        ],
        () => ({ color: PAL.coralDark, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 77, -38], [-8, 44, -50], [8, 84, -32], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 78, z: -36, rx: 2.6, ry: 2.6 },
        { x: 0, y: 65, z: -43, rx: 2.0, ry: 2.0 },
        { x: 0, y: 52, z: -45, rx: 2.9, ry: 2.9 },
      ],
      (x, y) => ({ color: y < 60 ? PAL.crest : PAL.coralDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 24, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 24, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -24, midZ: -30, kneeZ: -29, footZ: -24, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -24, midZ: -30, kneeZ: -29, footZ: -24, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 12.5;
    part(`leg_${id}_upper`, parent, [x, 68, topZ], [x - 11, 34, Math.min(topZ, midZ) - 11], [x + 11, 82, Math.max(topZ, midZ) + 11], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 73, z: topZ, rxLat: 7.2, rxMed: 6.4, rFront: 7.6, rBack: 7.8 },
            { x, y: 55, z: midZ + 1, rxLat: 5.4, rxMed: 4.9, rFront: 5.6, rBack: 5.8 },
            { x, y: 39, z: kneeZ, rxLat: 4.4, rxMed: 4.1, rFront: 4.4, rBack: 4.6 },
          ]
          : [
            { x, y: 71, z: topZ, rxLat: 8.0, rxMed: 7.0, rFront: 8.6, rBack: 8.8 },
            { x, y: 54, z: midZ + 2, rxLat: 5.5, rxMed: 4.9, rFront: 5.8, rBack: 6.0 },
            { x, y: 39, z: kneeZ, rxLat: 4.5, rxMed: 4.2, rFront: 4.5, rBack: 4.7 },
          ],
        () => ({ color: PAL.coral, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 39, kneeZ], [x - 9, 5, Math.min(kneeZ, footZ) - 9], [x + 9, 43, Math.max(kneeZ, footZ) + 9], ({ limb }) => {
      limb(
        [
          { x, y: 40, z: kneeZ, rxLat: 4.3, rxMed: 4.1, rFront: 4.3, rBack: 4.5 },
          { x, y: 24, z: (kneeZ + footZ) * 0.5, rxLat: 3.9, rxMed: 3.7, rFront: 3.9, rBack: 4.1 },
          { x, y: 10, z: footZ, rxLat: 4.1, rxMed: 3.9, rFront: 4.1, rBack: 4.3 },
        ],
        () => ({ color: PAL.coralDark, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 10, 0, footZ - 10], [x + 10, 14, footZ + 10], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.0,
        hoofRadiusX: 5.8, hoofLenBack: 5.6, hoofLenFront: 6.2, hoofHeight: 5,
        pasternFwd: 0.7, cloven: true, dewclaws: false,
        horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: PAL.coralDark, mat: 'fur' },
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

export function buildVisual(ctx = {}) { return buildCoralBayCamelRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildCoralBayCamelRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildCoralBayCamelRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '珊瑚海湾驼',
  nameEn: 'Coral Bay Camel',
  domain: 'pets',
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
  jointLimits: CORAL_CAMEL_JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
