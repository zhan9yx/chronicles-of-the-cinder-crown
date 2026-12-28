/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_holstein_dairy_cow.js
 * Wave-9B W9B-02 | Seat session2 | Quadruped Anatomy V2
 *
 * Asset: `c8_rnch_holstein_dairy_cow`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 荷斯坦奶牛 / Holstein Dairy Cow
 *
 * Large classic black-and-white spotted Holstein dairy cow at 0.015m/v
 * (withers ~1.43m, bellyRatio ~0.44, cannon >= 8v): deep angular ribcage with
 * flat flanks, broad flat rump, soft pink-tan broad muzzle pad, short cream
 * horn buds, rear belly udder, tufted switch tail, cloven hooves flush at y=0,
 * and recessed Option B lateral dark-brown/amber eyes.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c8_rnch_holstein_dairy_cow';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.015;

function hashCow(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

const COW = Object.freeze({
  whiteHi: 0xf4f1ea,
  whiteMid: 0xe4dfd4,
  whiteShadow: 0xcbc4b8,
  blackDeep: 0x1e1f24,
  blackSlate: 0x2e3038,
  muzzlePink: 0xd09ea0,
  muzzleShade: 0xb07c80,
  udderPink: 0xd8a8a8,
  udderShade: 0xba888a,
  hornIvory: 0xd0c2a4,
  hornBase: 0x928268,
  irisDark: 0x5c3c20,
  irisBright: 0x9c6838,
  pupil: 0x101114,
  sclera: 0xe2dcd0,
  catchlight: 0xf8fbff,
  eyelid: 0x242429,
  hoofDark: 0x1c1b1e,
  hoofEdge: 0x3b383c,
});

function isHolsteinBlackPatch(x, y, z) {
  const f1 = Math.sin(z * 0.08 + x * 0.05) + Math.cos(y * 0.09 - z * 0.06);
  const f2 = Math.cos(z * 0.055 - x * 0.09 + 1.4);
  return (f1 > 0.65 && y > 48) || (f2 > 0.72 && z < 8 && z > -38);
}

function shadeHolstein(x, y, z, v = 0) {
  const n = hashCow(x, y, z);
  if (isHolsteinBlackPatch(x, y, z)) {
    return { color: n > 0.5 ? COW.blackSlate : COW.blackDeep, mat: 'hide' };
  }
  if (v < -0.5) return { color: COW.whiteShadow, mat: 'hide' };
  return { color: n > 0.45 ? COW.whiteHi : COW.whiteMid, mat: 'hide' };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.25,
  nightGlow: 0.06,
  moodTint: 'calm_brown',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const C_HEAD_PIVOT = [0, 74, 52];
const CW_EYE_X = 12;
const CW_EYE_Y = 78;
const CW_EYE_Z = 62;

function cowSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = s * (CW_EYE_X - 1);
  const ox = s * CW_EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), C_HEAD_PIVOT[0]), m(CW_EYE_Y - 1, C_HEAD_PIVOT[1]), m(CW_EYE_Z - 2, C_HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, C_HEAD_PIVOT[0]), m(CW_EYE_Y + 2, C_HEAD_PIVOT[1]), m(CW_EYE_Z + 3, C_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, C_HEAD_PIVOT[0]), m(CW_EYE_Y + 0.5, C_HEAD_PIVOT[1]), m(CW_EYE_Z + 0.5, C_HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#9c6838',
    eyelidHex: '#242429',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([cowSock('L', -1), cowSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.38,
  sway: 0.036,
  lateral: 0.024,
  counter: 0.03,
  tailLag: 0.62,
  breathHz: 0.34,
  breath: 0.014,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.24, 0.24], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.6], ry: [-0.42, 0.42], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.3, 0.5], ry: [-0.42, 0.42], rz: [-0.18, 0.18] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  horn_L: jointLimits('horn_L', false, { rx: [-0.08, 0.08], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  horn_R: jointLimits('horn_R', false, { rx: [-0.08, 0.08], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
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

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -6.5 * VOXEL_SIZE, 18.0 * VOXEL_SIZE]), ...UP }),
  ]),
});

// Holstein dairy cow at 0.015m/v: withers ~94v (1.41m), belly ~42v (bel ~0.45)
const COW_TORSO = anatomicalProfile([
  { z: -61, cy: 67.2, rx: 5.4, ryTop: 5.6, ryBot: 4.8, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.08 },
  { z: -57, cy: 67.4, rx: 12.2, ryTop: 12.0, ryBot: 10.8, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.18 },
  { z: -52, cy: 67.6, rx: 17.6, ryTop: 16.5, ryBot: 15.8, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.24 },
  { z: -40, cy: 68.0, rx: 22.8, ryTop: 19.5, ryBot: 20.0, station: ANATOMY_STATIONS.muscular_croup, flankFlat: 0.55 },
  { z: -12, cy: 68.5, rx: 25.0, ryTop: 21.0, ryBot: 24.8, station: ANATOMY_STATIONS.deep_ribcage, dorsalKeel: 0.22, flankFlat: 0.58 },
  { z: 16, cy: 69.0, rx: 25.6, ryTop: 23.0, ryBot: 25.5, station: ANATOMY_STATIONS.deep_ribcage, dorsalKeel: 0.24, flankFlat: 0.52 },
  { z: 34, cy: 69.5, rx: 23.0, ryTop: 23.8, ryBot: 22.8, station: ANATOMY_STATIONS.withers_crest, ventralKeel: 0.3 },
  { z: 44, cy: 70.0, rx: 17.0, ryTop: 17.5, ryBot: 17.5, station: ANATOMY_STATIONS.chest_keel },
]);

const COW_HEAD = anatomicalProfile([
  { z: 50, cy: 75.5, rx: 13.0, ryTop: 11.8, ryBot: 10.6, station: ANATOMY_STATIONS.head_cranium },
  { z: 62, cy: 75.2, rx: 12.6, ryTop: 10.8, ryBot: 9.2, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.48 },
  { z: 72, cy: 71.0, rx: 9.8, ryTop: 8.2, ryBot: 7.4, station: ANATOMY_STATIONS.head_muzzle },
  { z: 80, cy: 68.2, rx: 8.4, ryTop: 6.4, ryBot: 5.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const cowRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.75, 0.14, 131);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 67, 56];
  const mouth = oralSculpt(
    (z) => {
      const s = COW_HEAD(Math.max(50, Math.min(80, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 67.5, tip: 78, baleen: false, skin: () => COW.whiteMid, gum: COW.muzzleShade, palate: 0x8a464e, tongue: 0xc27078 }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 67, -34], [-30, 32, -68], [30, 96, -8], ({ loft, sweep }) => {
    loft(COW_TORSO, -61, -12, shadeHolstein, { relief: cowRelief, maxReliefPad: 1.8 });
    // Smooth tapered rounded hindquarters dome + tail dock transition (zero flat cap)
    sweep(
      [
        { x: 0, y: 67.5, z: -55, rx: 13.5, ry: 12.8 },
        { x: 0, y: 67.3, z: -60, rx: 8.2, ry: 7.8 },
        { x: 0, y: 67.8, z: -63, rx: 3.8, ry: 3.6 },
      ],
      (x, y, z) => shadeHolstein(x, y, z, (y - 67.5) / 10),
      { capStart: true, capEnd: 'dome', relief: cowRelief, maxReliefPad: 1.4 }
    );
    // Grounded soft pink dairy udder tucked firmly beneath rear belly
    sweep(
      [
        { x: 0, y: 47, z: -26, rx: 9.8, ry: 5.2 },
        { x: 0, y: 43, z: -30, rx: 9.2, ry: 4.8 },
        { x: 0, y: 39, z: -32, rx: 6.4, ry: 3.4 },
      ],
      (_x, y) => ({ color: y <= 41 ? COW.udderShade : COW.udderPink, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  part('torso', 'pelvis', [0, 68, -12], [-30, 38, -26], [30, 98, 48], ({ loft, plug }) => {
    plug(COW_TORSO, -12, -1, 0.32, COW.whiteShadow, 2);
    loft(COW_TORSO, -12, 44, shadeHolstein, { relief: cowRelief, maxReliefPad: 1.8 });
  });

  part('neck_0', 'torso', [0, 71, 35], [-23, 42, 18], [23, 95, 58], ({ sweep }) => {
    // Deeply socketed bovine neck flowing seamlessly from withers & brisket into poll
    sweep(
      [
        { x: 0, y: 71, z: 26, rx: 20.6, ryTop: 21.8, ryBot: 20.8, ...ANATOMY_STATIONS.withers_crest },
        { x: 0, y: 72, z: 34, rx: 18.0, ryTop: 19.2, ryBot: 19.0, ...ANATOMY_STATIONS.chest_keel },
        { x: 0, y: 73.5, z: 42, rx: 15.2, ryTop: 16.4, ryBot: 16.6, ...ANATOMY_STATIONS.chest_keel },
        { x: 0, y: 74.5, z: 49, rx: 13.0, ryTop: 14.0, ryBot: 13.8, ...ANATOMY_STATIONS.head_cranium },
        { x: 0, y: 75, z: 55, rx: 11.4, ryTop: 12.2, ryBot: 11.8, ...ANATOMY_STATIONS.head_cranium },
      ],
      (x, y, z, vNorm) => shadeHolstein(x, y, z, vNorm),
      { capStart: true, capEnd: true, startCollar: { length: 8, bendRad: 0.46 }, endCollar: { length: 4, bendRad: 0.34 }, relief: cowRelief, maxReliefPad: 1.4 }
    );
    // Soft bovine brisket-to-throat dewlap keel blending chest into lower neck
    sweep(
      [
        { x: 0, y: 54, z: 30, rx: 6.2, ryTop: 5.5, ryBot: 6.2 },
        { x: 0, y: 56, z: 40, rx: 4.8, ryTop: 4.5, ryBot: 5.2 },
        { x: 0, y: 61, z: 49, rx: 3.6, ryTop: 3.6, ryBot: 3.8 },
      ],
      (x, y, z) => shadeHolstein(x, y, z, -0.55),
      { capStart: true, capEnd: 'dome' }
    );
  });

  // Slender drooping cow switch tail emerging organically from rounded tail dock
  part('tail_0', 'pelvis', [0, 69, -60], [-8, 22, -74], [8, 76, -52], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 69, z: -58, rx: 3.4, ry: 3.2 },
        { x: 0, y: 58, z: -65, rx: 2.2, ry: 2.2 },
        { x: 0, y: 42, z: -67, rx: 1.9, ry: 1.9 },
        { x: 0, y: 31, z: -66, rx: 3.0, ry: 3.2 },
        { x: 0, y: 25, z: -65, rx: 2.0, ry: 2.0 },
      ],
      (_x, y) => ({ color: y <= 34 ? COW.blackDeep : COW.whiteMid, mat: y <= 34 ? 'fur' : 'hide' }),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.35 } }
    );
  });

  part('head', 'neck_0', C_HEAD_PIVOT, [-16, 58, 46], [16, 92, 85], ({ point, clear, loft, sweep }) => {
    loft(COW_HEAD, 50, 80, (x, y, z) => {
      if (z >= 75) return { color: z >= 78 ? COW.muzzleShade : COW.muzzlePink, mat: 'hide' };
      if (Math.abs(x) <= 4 && y >= 76) return { color: COW.whiteHi, mat: 'hide' };
      return { color: Math.abs(x) > 6 && z < 70 ? COW.blackDeep : COW.whiteMid, mat: 'hide' };
    });
    sweep(
      [
        { x: 0, y: 73, z: 48, rx: 9.8, ry: 9.0 },
        { x: 0, y: 74, z: 56, rx: 9.0, ry: 8.2 },
      ],
      () => ({ color: COW.blackDeep, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    // Broad flat muzzle pad
    sweep(
      [
        { x: 0, y: 69.5, z: 77, rx: 7.4, ry: 5.0 },
        { x: 0, y: 68.5, z: 81.2, rx: 6.2, ry: 4.2 },
      ],
      () => ({ color: COW.muzzlePink, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: C_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: CW_EYE_X,
      eyeY: CW_EYE_Y,
      eyeZ: CW_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: COW.irisDark,
      irisBrightHex: COW.irisBright,
      pupilHex: COW.pupil,
      scleraHex: COW.sclera,
      catchlightHex: COW.catchlight,
      eyelidHex: COW.eyelid,
      browHex: COW.blackDeep,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-11, 59, 52], [11, 71, 80], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 67, z: 55, rx: 7.2, ry: 3.8 },
        { x: 0, y: 66.2, z: 65, rx: 6.0, ry: 3.0 },
        { x: 0, y: 65.5, z: 74, rx: 5.0, ry: 2.5 },
        { x: 0, y: 65.6, z: 78.5, rx: 4.0, ry: 2.0 },
      ],
      () => ({ color: COW.whiteMid, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  // Short sturdy cream horn buds
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 8, 84, 55], [s < 0 ? -20 : 4, 80, 48], [s < 0 ? -4 : 20, 96, 62], ({ sweep }) => {
      sweep(
        [
          { x: s * 7, y: 84, z: 54, rx: 2.6, ry: 2.4 },
          { x: s * 12, y: 88, z: 55, rx: 2.0, ry: 1.9 },
          { x: s * 15, y: 92, z: 57, rx: 1.2, ry: 1.2 },
        ],
        (_x, y) => ({ color: y >= 87 ? COW.hornIvory : COW.hornBase, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 11;
    part(`ear_${side}`, 'head', [ex, 80, 53], [Math.min(ex, ex + s * 12) - 3, 72, 46], [Math.max(ex, ex + s * 12) + 3, 86, 60], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 80, z: 53, rx: 2.8, ry: 3.0 },
          { x: ex + s * 5.5, y: 79, z: 53, rx: 2.5, ry: 2.6 },
          { x: ex + s * 9.5, y: 77, z: 54, rx: 1.7, ry: 1.8 },
        ],
        () => ({ color: COW.blackSlate, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 28, midZ: 23, kneeZ: 24, footZ: 25, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 28, midZ: 23, kneeZ: 24, footZ: 25, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -38, midZ: -46, kneeZ: -43, footZ: -37, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -38, midZ: -46, kneeZ: -43, footZ: -37, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 15;
    part(`leg_${id}_upper`, parent, [x, 56, topZ], [x - 12, 28, Math.min(topZ, midZ) - 12], [x + 12, 68, Math.max(topZ, midZ) + 12], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 61, z: topZ, rxLat: 8.0, rxMed: 7.4, rFront: 8.2, rBack: 8.4 },
            { x, y: 45, z: midZ + 1, rxLat: 6.2, rxMed: 5.8, rFront: 6.4, rBack: 6.6 },
            { x, y: 32, z: kneeZ, rxLat: 5.0, rxMed: 4.8, rFront: 5.2, rBack: 5.2 },
          ]
          : [
            { x, y: 60, z: topZ, rxLat: 8.8, rxMed: 7.8, rFront: 9.2, rBack: 9.0 },
            { x, y: 45, z: midZ + 2, rxLat: 6.5, rxMed: 5.8, rFront: 6.8, rBack: 7.2 },
            { x, y: 32, z: kneeZ, rxLat: 5.2, rxMed: 4.8, rFront: 5.4, rBack: 5.8 },
          ],
        (lx, ly, lz) => shadeHolstein(lx, ly, lz, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 32, kneeZ], [x - 9, 6, Math.min(kneeZ, footZ) - 9], [x + 9, 36, Math.max(kneeZ, footZ) + 9], ({ limb }) => {
      limb(
        [
          { x, y: 33, z: kneeZ, rxLat: 5.0, rxMed: 4.8, rFront: 5.2, rBack: 5.4 },
          { x, y: 21, z: (kneeZ + footZ) * 0.5, rxLat: 4.6, rxMed: 4.4, rFront: 4.7, rBack: 5.0 },
          { x, y: 10, z: footZ, rxLat: 4.8, rxMed: 4.6, rFront: 5.0, rBack: 5.2 },
        ],
        (lx, ly, lz) => ({ color: ly > 20 ? COW.whiteMid : COW.blackSlate, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 9, 0, footZ - 9], [x + 9, 14, footZ + 11], ({ hoof, clear }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 11,
        pasternR: 4.4,
        hoofRadiusX: 5.6,
        hoofLenBack: 5.2,
        hoofLenFront: 6.8,
        hoofHeight: 6,
        pasternFwd: 1.4,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: COW.blackDeep,
          coronet: 0x625a52,
          hoofRim: COW.hoofEdge,
          hoofMid: 0x2c2a30,
          hoofDark: COW.hoofDark,
        },
      });
      // Crisp anterior cloven toe cleft separating twin bovine claws cleanly
      for (let cy = 0; cy <= 4; cy++) {
        clear(x, cy, footZ + 6);
        clear(x, cy, footZ + 7);
        clear(x, cy, footZ + 8);
      }
    });
  }

  const h = rigH.complete();
  h.eyeSockets = sockets;
  h.expressionSpec = EXPRESSION_SPEC;
  return h;
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export function createInstance(overrides = {}) {
  return { id: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VOXEL_SIZE, ...overrides };
}

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'bovidae',
  species: 'holstein_dairy_cow',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#2e3038',
  lipHex: '#b07c80',
  backingHex: '#181414',
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '荷斯坦奶牛',
  nameEn: 'Holstein Dairy Cow',
  category: 'fauna',
  rigCategory: 'quadruped',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  build,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
