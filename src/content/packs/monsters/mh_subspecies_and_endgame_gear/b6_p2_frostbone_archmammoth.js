/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_frostbone_archmammoth.js
 * Wave-9B (W9B-06) Quadruped Anatomy V2 upgrade:
 * `c8_end_frostbone_archmammoth` (Frostbone Arch-Mammoth / 霜骸古猛犸).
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

export const ASSET_ID = 'c8_end_frostbone_archmammoth';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE = 0.024;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'megafauna_pachyderm',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.55, 0.88, 1.0]),
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#3c5268',
  lipHex: '#3a4654',
  backingHex: '#18222c',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('FrostboneArchmammoth invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 84, 42];
const EYE_X = 14.0;
const EYE_Y = 88;
const EYE_Z = 54;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.336,
        0.072,
        0.24
      ],
      "max": [
        -0.288,
        0.144,
        0.36
      ]
    },
    "center": [
      -0.3,
      0.108,
      0.3
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "HorizontalRect",
    "irisHex": "#66f0ff",
    "eyelidHex": "#46586b",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.312,
        0.072,
        0.24
      ],
      "max": [
        0.36,
        0.144,
        0.36
      ]
    },
    "center": [
      0.324,
      0.108,
      0.3
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "HorizontalRect",
    "irisHex": "#66f0ff",
    "eyelidHex": "#46586b",
    "nocturnal": false,
    "lod0Style": "optionB_lateral",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'special', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 0.96,
  sway: 0.028,
  lateral: 0.018,
  counter: 0.024,
  tailLag: 0.4,
  breathHz: 0.28,
  breath: 0.016,
  windup: 0.42,
  strike: 0.24,
  recovery: 0.50,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MAMMOTH_AVAILABLE_ACTIONS = AVAILABLE_ACTIONS;
export const MAMMOTH_MOTION_PROFILE = MOTION_PROFILE;

export const MAMMOTH_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.08, 0.04], ry: [-0.18, 0.18], rz: [-1.58, 1.58] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.18, 0.18], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.24, 0.30], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.28], ry: [-0.30, 0.30], rz: [-0.14, 0.14] }),
  jaw: jointLimits('jaw', false, { rx: [-0.10, 0.36], ry: [-0.06, 0.06], rz: [-0.04, 0.04] }),
  tusk_L: jointLimits('tusk_L', false, { rx: [-0.08, 0.08], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  tusk_R: jointLimits('tusk_R', false, { rx: [-0.08, 0.08], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.25, 0.25], ry: [-0.25, 0.25], rz: [-0.20, 0.20] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.25, 0.25], ry: [-0.25, 0.25], rz: [-0.20, 0.20] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});
export const JOINT_LIMITS = MAMMOTH_JOINT_LIMITS;

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.144, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.144, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.144, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.144, 0.02]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.30]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});
export const MAMMOTH_MOTION_FIT = MOTION_FIT;

const PAL = Object.freeze({
  wool: 0x3b4d63,
  woolDark: 0x243140,
  bone: 0xcbe0ec,
  iceCrystal: 0x72dcf2,
  iceBright: 0xc8f6ff,
  tuskBase: 0x7ba4bf,
  tuskTip: 0xe6f8ff,
  pad: 0x242c36,
  irisDark: 0x1ca2c8,
  irisBright: 0x7ef6ff,
  pupil: 0x0b1620,
  sclera: 0xe8fbff,
  catchlight: 0xffffff,
  eyelid: 0x46586b,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

const TORSO = anatomicalProfile([
  { z: -42, cy: 64, rx: 14, ryTop: 14, ryBot: 16 },
  { z: -24, cy: 68, rx: 25.5, ryTop: 22.5, ryBot: 26.0 },
  { z: 0, cy: 73, rx: 29.0, ryTop: 26.5, ryBot: 28.0 },
  { z: 24, cy: 79, rx: 31.5, ryTop: 31.5, ryBot: 31.0 },
  { z: 38, cy: 79, rx: 23.0, ryTop: 23.5, ryBot: 24.0 },
]);

const HEAD = anatomicalProfile([
  { z: 40, cy: 84, rx: 16.2, ryTop: 18.0, ryBot: 14.0 },
  { z: 54, cy: 84, rx: 15.0, ryTop: 16.8, ryBot: 13.0 },
  { z: 64, cy: 79, rx: 10.6, ryTop: 11.2, ryBot: 9.6 },
]);

const woolRel = (x, y, z) => coatFlowRelief(x, y, z, 2.0, 0.2, 379);

function shadeArch(x, y, z) {
  const h = hash3(x, y, z);
  if (Math.abs(x) <= 6 && y > 92) return { color: PAL.bone, mat: 'horn' };
  if (y > 88) return { color: h > 0.55 ? PAL.iceCrystal : PAL.bone, mat: 'wool' };
  if (y < 54) return { color: PAL.woolDark, mat: 'wool' };
  return { color: h > 0.55 ? PAL.woolDark : PAL.wool, mat: 'wool' };
}

function buildArchMammothRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 74, 50];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(40, Math.min(64, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 74.5, tip: 62, baleen: false, skin: () => PAL.woolDark, gum: PAL.woolDark, palate: 0x3b4d63, tongue: 0x6ba0c4 }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: MAMMOTH_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 66, -22], [-34, 30, -48], [34, 100, -2], ({ loft }) => {
    loft(TORSO, -42, -4, shadeArch, { relief: woolRel, maxReliefPad: 2.2 });
  });

  part('torso', 'pelvis', [0, 74, -4], [-36, 32, -16], [36, 126, 44], ({ loft, plug, sweep }) => {
    plug(TORSO, -4, -1, 0.35, PAL.woolDark, 2);
    loft(TORSO, -4, 38, shadeArch, { relief: woolRel, maxReliefPad: 2.4 });
    // Crystalline frost-bone dorsal spires embedded deeply into spine
    for (const sp of [
      { z: 28, y0: 102, y1: 120, r: 4.5 },
      { z: 16, y0: 98, y1: 114, r: 3.8 },
      { z: 2, y0: 94, y1: 108, r: 3.4 },
    ]) {
      sweep(
        [
          { x: 0, y: sp.y0, z: sp.z, rx: sp.r, ry: sp.r },
          { x: 0, y: sp.y1, z: sp.z - 5, rx: 1.3, ry: 1.3 },
        ],
        (x, y) => ({ color: y > (sp.y0 + sp.y1) * 0.55 ? PAL.iceBright : PAL.iceCrystal, mat: 'crystal' }),
        { capStart: true, capEnd: true }
      );
    }
  });

  part('neck_0', 'torso', [0, 80, 34], [-24, 56, 24], [24, 110, 48], ({ sweep, loft }) => {
    sweep(
      [
        { x: 0, y: 79, z: 32, rx: 19.2, ry: 20.2 },
        { x: 0, y: 83, z: 42, rx: 16.6, ry: 17.6 },
      ],
      shadeArch,
      { capStart: true, capEnd: true, startCollar: { length: 5, bendRad: 0.3 }, endCollar: { length: 4, bendRad: 0.28 } }
    );
    for (const [dz, sc] of [[1, 0.92], [2, 0.82], [3, 0.68], [4, 0.50], [5, 0.30]]) {
      loft(() => [79, 19.2 * sc, 20.2 * sc], 32 - dz, 32 - dz, shadeArch);
    }
  });

  part('head', 'neck_0', HEAD_PIVOT, [-22, 16, 34], [22, 116, 90], ({ point, clear, loft, sweep }) => {
    loft(HEAD, 40, 64, shadeArch, { relief: woolRel, maxReliefPad: 1.6 });
    // Crown frost-bone ridge
    sweep(
      [
        { x: 0, y: 100, z: 46, rx: 6.5, ry: 3.5 },
        { x: 0, y: 105, z: 54, rx: 4.5, ry: 3.5 },
      ],
      () => ({ color: PAL.bone, mat: 'horn' }),
      { capStart: true, capEnd: true }
    );
    sweep(
      [
        { x: 0, y: 76, z: 59, rx: 8.0, ry: 7.5 },
        { x: 0, y: 62, z: 68, rx: 6.2, ry: 6.0 },
        { x: 0, y: 44, z: 72, rx: 4.8, ry: 4.8 },
        { x: 0, y: 28, z: 74, rx: 3.8, ry: 3.8 },
        { x: 0, y: 24, z: 81, rx: 3.2, ry: 3.0 },
      ],
      () => ({ color: PAL.woolDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VOXEL_SIZE,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: PAL.irisDark, irisBrightHex: PAL.irisBright,
      pupilHex: PAL.pupil, scleraHex: PAL.sclera,
      catchlightHex: PAL.catchlight, eyelidHex: PAL.eyelid,
      browHex: PAL.bone, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 66, 46], [10, 78, 62], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 73, z: 50, rx: 7.0, ry: 3.5 },
        { x: 0, y: 71, z: 58, rx: 5.5, ry: 2.8 },
      ],
      () => ({ color: PAL.woolDark, mat: 'wool' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`tusk_${side}`, 'head', [s * 10, 72, 56], [s < 0 ? -38 : 4, 24, 50], [s < 0 ? -4 : 38, 102, 112], ({ sweep }) => {
      sweep(
        [
          { x: s * 10, y: 72, z: 56, rx: 4.8, ry: 4.8 },
          { x: s * 18, y: 56, z: 68, rx: 4.2, ry: 4.2 },
          { x: s * 25, y: 42, z: 82, rx: 3.3, ry: 3.3 },
          { x: s * 26, y: 46, z: 98, rx: 2.4, ry: 2.4 },
          { x: s * 18, y: 64, z: 105, rx: 1.4, ry: 1.4 },
        ],
        (x, y, z) => ({ color: z > 86 ? PAL.tuskTip : PAL.tuskBase, mat: 'crystal' }),
        { capStart: true, capEnd: true }
      );
    });

    part(`ear_${side}`, 'head', [s * 14, 88, 46], [s < 0 ? -28 : 8, 74, 38], [s < 0 ? -8 : 28, 100, 52], ({ sweep }) => {
      sweep(
        [
          { x: s * 14, y: 88, z: 46, rx: 3.2, ry: 6.5 },
          { x: s * 20, y: 86, z: 42, rx: 2.0, ry: 5.5 },
        ],
        () => ({ color: PAL.woolDark, mat: 'wool' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  part('tail_0', 'pelvis', [0, 64, -40], [-8, 32, -52], [8, 70, -34], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 65, z: -38, rx: 3.2, ry: 3.2 },
        { x: 0, y: 51, z: -45, rx: 2.2, ry: 2.2 },
        { x: 0, y: 38, z: -47, rx: 3.2, ry: 3.2 },
      ],
      () => ({ color: PAL.woolDark, mat: 'wool' }),
      { capStart: true, capEnd: true }
    );
  });

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 24, midZ: 23, kneeZ: 23, footZ: 23, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 24, midZ: 23, kneeZ: 23, footZ: 23, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -24, midZ: -26, kneeZ: -26, footZ: -25, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -24, midZ: -26, kneeZ: -26, footZ: -25, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ } of limbs) {
    const x = s * 16;
    part(`leg_${id}_upper`, parent, [x, 56, topZ], [x - 16, 28, Math.min(topZ, midZ) - 16], [x + 16, 72, Math.max(topZ, midZ) + 16], ({ limb }) => {
      limb(
        [
          { x, y: 62, z: topZ, rxLat: 11.6, rxMed: 11.2, rFront: 12.0, rBack: 12.0 },
          { x, y: 46, z: midZ, rxLat: 9.8, rxMed: 9.0, rFront: 10.0, rBack: 10.2 },
          { x, y: 32, z: kneeZ, rxLat: 8.6, rxMed: 8.2, rFront: 8.7, rBack: 8.9 },
        ],
        (lx, ly, lz) => shadeArch(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true, relief: woolRel, maxReliefPad: 1.4 }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 32, kneeZ], [x - 14, 6, Math.min(kneeZ, footZ) - 14], [x + 14, 36, Math.max(kneeZ, footZ) + 14], ({ limb }) => {
      limb(
        [
          { x, y: 33, z: kneeZ, rxLat: 8.6, rxMed: 8.2, rFront: 8.7, rBack: 8.9 },
          { x, y: 21, z: (kneeZ + footZ) * 0.5, rxLat: 8.1, rxMed: 7.9, rFront: 8.2, rBack: 8.4 },
          { x, y: 11, z: footZ, rxLat: 8.8, rxMed: 8.6, rFront: 9.0, rBack: 8.8 },
        ],
        (lx, ly, lz) => (ly <= 14 ? { color: hash3(lx, ly, lz) > 0.65 ? PAL.tuskBase : PAL.wool, mat: 'wool' } : { color: hash3(lx, ly, lz) > 0.52 ? PAL.wool : PAL.woolDark, mat: 'wool' }),
        { sideSign: s, capStart: true, capEnd: true, relief: woolRel, maxReliefPad: 1.2 }
      );
    });

    // Wide splayed columnar arch-mammoth padded foot with 3 sculpted frost-bone toenails grounded flush at y = 0
    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 14, 0, footZ - 13], [x + 14, 15, footZ + 14], ({ point }) => {
      for (let y = 0; y <= 12; y++) {
        const ht = y / 12;
        const flare = y <= 5 ? (1.18 - ht * 0.14) : (1.04 - (ht - 0.42) * 0.16);
        const rx = 8.6 * flare;
        const rzFront = 9.0 * flare;
        const rzBack = 8.0 * flare;
        const zShift = (1 - ht) * 0.8;
        for (let dz = -11; dz <= 12; dz++) {
          const zRel = dz - zShift;
          const rz = zRel >= 0 ? rzFront : rzBack;
          for (let dx = -11; dx <= 11; dx++) {
            const nx = dx / rx;
            const nz = zRel / rz;
            const rho = Math.pow(Math.abs(nx) ** 2.4 + Math.abs(nz) ** 2.4, 1 / 2.4);
            if (rho > 1.0) continue;
            const wx = x + dx;
            const wz = footZ + dz;
            if (y >= 9) {
              const col = hash3(wx, y, wz) > 0.52 ? PAL.wool : PAL.woolDark;
              point(wx, y, wz, col, 'wool');
            } else if (y === 0) {
              point(wx, y, wz, 0x181f28, 'hoof');
            } else if (y >= 6 && y <= 8 && rho > 0.86) {
              point(wx, y, wz, 0x3a4858, 'hide');
            } else {
              point(wx, y, wz, rho > 0.85 ? 0x313d4b : PAL.pad, 'hide');
            }
          }
        }
      }
      // Three broad sculpted frost-bone pachyderm toenails around the front perimeter (y = 0..4)
      for (const ang of [-0.62, 0, 0.62]) {
        const nailCX = x + Math.sin(ang) * 7.8;
        const nailCZ = footZ + 1.0 + Math.cos(ang) * 8.4;
        for (let y = 0; y <= 4; y++) {
          const tap = 1 - y * 0.12;
          for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -1; dz <= 2; dz++) {
              if ((dx * dx) / (2.3 * tap) ** 2 + (dz * dz) / (1.8 * tap) ** 2 > 1.0) continue;
              const col = y === 4 ? PAL.tuskBase : (y <= 1 ? 0x9ab5c7 : PAL.bone);
              point(Math.round(nailCX + dx), y, Math.round(nailCZ + dz), col, 'horn');
            }
          }
        }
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

export function buildVisual(ctx = {}) { return buildArchMammothRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildArchMammothRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildArchMammothRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '霜骸古猛犸',
  nameEn: 'Frostbone Arch-Mammoth',
  domain: 'monsters',
  rigCategory: 'quadruped',
  sizeTier: 'huge',
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  limits: MAMMOTH_JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
