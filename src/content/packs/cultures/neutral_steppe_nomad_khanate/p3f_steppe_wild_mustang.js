/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p3f_steppe_wild_mustang.js
 * Wave-9A Quadruped Anatomy V2 upgrade: `c3_sk_fauna_steppe_wild_mustang`.
 *
 * Sculpted Steppe Wild Mustang (bay-chestnut wild equine, zero armor/tack):
 * - 0.014m high-resolution lattice, ~1.57m withers height, 0.50 belly ratio,
 *   8-9v articulated cannons grounded flush at y = 0 via sculptQuadrupedHoof.
 * - Non-elliptical anatomical torso (withers crest, chest keel, flat ribcage
 *   walls, twin-gluteal croup midline groove) with organic coatFlowRelief.
 * - Twist-minimizing parallel-transport arched neck, windswept black mane,
 *   flowing 3-segment mustang tail, and pointed black-rimmed ears.
 * - Seamless equine head with forehead star, narrow blaze, closed seated jaw,
 *   and recessed Option B lateral eyes (eye_cornea ID 30 + eyelid_skin ID 31).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c3_sk_fauna_steppe_wild_mustang';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_steppe_nomad_khanate';
export const VOXEL_SIZE = 0.014;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const HEAD_PIVOT = [0, 114, 50];
const EYE_X_ABS = 6;
const EYE_Y = 114;
const EYE_Z = 53;

function makeStaticEyeSockets() {
  const toM = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  return Object.freeze([
    Object.freeze({
      side: 'L',
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([toM(-EYE_X_ABS, HEAD_PIVOT[0]), toM(EYE_Y - 1, HEAD_PIVOT[1]), toM(EYE_Z - 2, HEAD_PIVOT[2])]),
        max: Object.freeze([toM(-EYE_X_ABS + 2, HEAD_PIVOT[0]), toM(EYE_Y + 2, HEAD_PIVOT[1]), toM(EYE_Z + 3, HEAD_PIVOT[2])]),
      }),
      center: Object.freeze([toM(-EYE_X_ABS + 1.5, HEAD_PIVOT[0]), toM(EYE_Y + 0.5, HEAD_PIVOT[1]), toM(EYE_Z + 0.5, HEAD_PIVOT[2])]),
      facing: Object.freeze([-1, 0, 0]),
      voxelSize: VOXEL_SIZE,
      pupilShape: 'HorizontalRect',
      irisHex: '#d09242',
      eyelidHex: '#59331b',
      nocturnal: false,
      lod0Style: 'option2_flush_rpg',
      lod1Style: 'option1_micro_iris',
    }),
    Object.freeze({
      side: 'R',
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([toM(EYE_X_ABS - 1, HEAD_PIVOT[0]), toM(EYE_Y - 1, HEAD_PIVOT[1]), toM(EYE_Z - 2, HEAD_PIVOT[2])]),
        max: Object.freeze([toM(EYE_X_ABS + 1, HEAD_PIVOT[0]), toM(EYE_Y + 2, HEAD_PIVOT[1]), toM(EYE_Z + 3, HEAD_PIVOT[2])]),
      }),
      center: Object.freeze([toM(EYE_X_ABS - 0.5, HEAD_PIVOT[0]), toM(EYE_Y + 0.5, HEAD_PIVOT[1]), toM(EYE_Z + 0.5, HEAD_PIVOT[2])]),
      facing: Object.freeze([1, 0, 0]),
      voxelSize: VOXEL_SIZE,
      pupilShape: 'HorizontalRect',
      irisHex: '#d09242',
      eyelidHex: '#59331b',
      nocturnal: false,
      lod0Style: 'option2_flush_rpg',
      lod1Style: 'option1_micro_iris',
    }),
  ]);
}

export const EYE_SOCKETS = makeStaticEyeSockets();
export const eyeSockets = EYE_SOCKETS;
export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'hoof_kick',
  emergentActions: Object.freeze(['hoof_paw_ground', 'dust_bathe', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  hearing: 'deer',
  strideHz: 1.92,
  breathHz: 0.56,
  breath: 0.006,
  sway: 0.015,
  lateral: 0.020,
  counter: 0.024,
  tailLag: 0.46,
  crestLag: 0.22,
  curiosity: 0.42,
  windup: 0.22,
  strike: 0.15,
  recovery: 0.28,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -12.0 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -12.0 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -12.0 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -12.0 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -12.0 * VOXEL_SIZE, 20.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'withers',
      bone: 'torso',
      at: Object.freeze([0, 34.0 * VOXEL_SIZE, 16.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -18.0 * VOXEL_SIZE, -4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const MUSTANG_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.24], ry: [-0.20, 0.20], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck', true, { rx: [-0.48, 0.80], ry: [-0.46, 0.46], rz: [-0.26, 0.26] }),
  head: jointLimits('head', true, { rx: [-0.38, 0.56], ry: [-0.44, 0.44], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.44], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear', true, { rx: [-0.28, 0.24], ry: [-0.24, 0.24], rz: [-0.26, 0.16] }),
  ear_R: jointLimits('ear', true, { rx: [-0.28, 0.24], ry: [-0.24, 0.24], rz: [-0.16, 0.26] }),
  tail_0: jointLimits('tail', true, { rx: [-0.50, 0.58], ry: [-0.46, 0.46], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail', true, { rx: [-0.40, 0.48], ry: [-0.44, 0.44], rz: [-0.28, 0.28] }),
  tail_2: jointLimits('tail', true, { rx: [-0.40, 0.48], ry: [-0.44, 0.44], rz: [-0.28, 0.28] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.78, 0.84], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.78, 0.84], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.82, 0.76], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.82, 0.76], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.96], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.96], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.92, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.92, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const PAL = Object.freeze({
  bayMain: 0x8f4821,
  bayWarm: 0xa85b2c,
  bayHighlight: 0xbc6d38,
  bayDeep: 0x6f3516,
  bayBelly: 0xae7248,
  dorsalStripe: 0x261812,
  maneBlack: 0x1a1514,
  maneShade: 0x2e2420,
  pointDark: 0x211813,
  pointMid: 0x3b261b,
  blazeWhite: 0xf4f0e8,
  blazeSoft: 0xe3dcd0,
  muzzleDark: 0x2c2320,
  hoofBlack: 0x1b1918,
  hoofWall: 0x2a2624,
  hoofSole: 0x342e2a,
  coronet: 0x362c27,
  eyelidBay: 0x59331b,
  throat: 0x241414,
});

function bayShade(x, y, z, vNorm) {
  const flow = coatFlowRelief(x, y, z, 0.55, 0.13, 19);
  if (Math.abs(x) <= 1.6 && vNorm > 0.78 && z <= 32) {
    return { color: PAL.dorsalStripe, mat: 'fur' };
  }
  if (vNorm < -0.52) {
    return { color: flow > 0.15 ? PAL.bayBelly : PAL.bayDeep, mat: 'fur' };
  }
  if (flow > 0.28) return { color: PAL.bayHighlight, mat: 'fur' };
  if (flow > 0.02) return { color: PAL.bayWarm, mat: 'fur' };
  if (flow < -0.25) return { color: PAL.bayDeep, mat: 'fur' };
  return { color: PAL.bayMain, mat: 'fur' };
}

function mustangHeadShade(x, y, z, vNorm) {
  const ax = Math.abs(x);
  if (z >= 66) {
    return { color: PAL.muzzleDark, mat: 'hide' };
  }
  if (vNorm > 0.35 && z >= 50 && z <= 56 && ax <= 2.4) {
    return { color: ax <= 1.4 ? PAL.blazeWhite : PAL.blazeSoft, mat: 'fur' };
  }
  if (vNorm > 0.30 && z > 56 && z <= 65 && ax <= 1.2) {
    return { color: PAL.blazeWhite, mat: 'fur' };
  }
  return bayShade(x, y, z, vNorm);
}

// V2 non-elliptical equine torso profile (VOXEL_SIZE = 0.014m -> withers y=112 = 1.568m, belly y=56 -> bel=0.500)
const BODY_PROFILE = anatomicalProfile([
  { z: -42, cy: 84, rx: 5.5, ryTop: 8, ryBot: 9, ...ANATOMY_STATIONS.muscular_croup },
  { z: -34, cy: 86, rx: 14.5, ryTop: 20, ryBot: 20, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.22 },
  { z: -22, cy: 86, rx: 16.5, ryTop: 23, ryBot: 22, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.20, flankFlat: 0.38 },
  { z: -10, cy: 84, rx: 15.0, ryTop: 22, ryBot: 24, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.50 },
  { z: 4, cy: 82, rx: 16.5, ryTop: 25, ryBot: 26, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.52 },
  { z: 18, cy: 82, rx: 16.0, ryTop: 30, ryBot: 26, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
  { z: 30, cy: 81, rx: 14.2, ryTop: 22, ryBot: 24, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.26 },
  { z: 40, cy: 79, rx: 8.5, ryTop: 12, ryBot: 14, ...ANATOMY_STATIONS.chest_keel },
]);

const HEAD_ORAL_PROXY = anatomicalProfile([
  { z: 46, cy: 114, rx: 6.2, ryTop: 7.5, ryBot: 7.5, ...ANATOMY_STATIONS.head_cranium },
  { z: 54, cy: 113, rx: 6.4, ryTop: 7.2, ryBot: 7.2, ...ANATOMY_STATIONS.head_cranium },
  { z: 62, cy: 108, rx: 4.5, ryTop: 5.0, ryBot: 5.0, ...ANATOMY_STATIONS.head_muzzle },
  { z: 70, cy: 103, rx: 3.6, ryTop: 3.8, ryBot: 3.8, ...ANATOMY_STATIONS.head_muzzle },
]);

const MUSTANG_ORAL = oralSculpt(HEAD_ORAL_PROXY, {
  hinge: [0, 108, 54],
  lip: (z) => 107.2 - (z - 54) * 0.36,
  tip: 70,
  skin: (x, y, z, ny) => mustangHeadShade(x, y, z, ny).color,
  gum: PAL.muzzleDark,
  palate: PAL.throat,
  tongue: PAL.muzzleDark,
});

export function buildSteppeWildMustangRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: MUSTANG_ORAL.meta,
    limits: MUSTANG_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.58 + Math.sin(t * 2.1) * 0.04;
        else if (n.name === 'head') n.rotation.x += 0.28 + Math.cos(t * 3.2) * 0.04;
      } else if (clip === 'roar' || clip === 'special') {
        if (n.name === 'torso') n.rotation.x -= 0.14;
        else if (n.name === 'neck_0') n.rotation.x -= 0.22;
        else if (n.name === 'head') n.rotation.x -= 0.12;
      } else if (clip === 'attack_charge') {
        if (n.name === 'neck_0') n.rotation.x += 0.20;
        else if (n.name === 'head') n.rotation.x += 0.10;
      }
    },
  });

  const bone = createAnatomicalSculptor(kernel);
  let builtEyeSockets = EYE_SOCKETS;

  // 1. TORSO: Athletic bay steppe mustang body with scapula & tuber coxae landmarks
  bone('torso', 'root', [0, 78, 0], [-20, 52, -45], [20, 116, 44], ({ loft }) => {
    loft(BODY_PROFILE, -42, 40, bayShade, {
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.55, 0.12, 19),
      maxReliefPad: 2,
      landmarks: [
        { x: 14.5, y: 92, z: 20, rx: 5, ry: 12, rz: 8, weight: 1.5, mirror: true },
        { x: 14.8, y: 95, z: -24, rx: 5, ry: 9, rz: 8, weight: 1.3, mirror: true },
      ],
    });
  });

  // 2. NECK_0: Twist-minimizing Bishop/RMF arched equine neck deeply socketed into chest/withers + windswept mane
  bone('neck_0', 'torso', [0, 84, 28], [-15, 64, 14], [15, 126, 56], ({ sweep, point }) => {
    const neckPts = [
      { x: 0, y: 85, z: 19, rx: 13.4, ryTop: 18.5, ryBot: 15.0, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 91, z: 27, rx: 10.8, ryTop: 13.8, ryBot: 12.0, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 100, z: 36, rx: 8.6, ryTop: 10.8, ryBot: 9.6, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 108, z: 43, rx: 7.2, ryTop: 8.8, ryBot: 8.0, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 114, z: 49, rx: 6.2, ryTop: 7.6, ryBot: 7.0, ...ANATOMY_STATIONS.arched_neck },
    ];
    sweep(neckPts, bayShade, {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: PAL.bayDeep, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.38, color: { color: PAL.bayDeep, mat: 'fur' } },
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.35, 0.16, 41),
      maxReliefPad: 1.5,
    });

    // Thick windswept black mustang mane draping along dorsal crest & right/left neck flank
    const maneSpine = [
      { x: 0, y: 107, z: 18, rx: 2.6, ryTop: 4.5, ryBot: 2.2 },
      { x: 0.6, y: 105, z: 26, rx: 2.8, ryTop: 5.0, ryBot: 2.6 },
      { x: 1.0, y: 113, z: 36, rx: 2.6, ryTop: 5.2, ryBot: 2.8 },
      { x: 0.6, y: 121, z: 45, rx: 2.2, ryTop: 4.2, ryBot: 2.6 },
    ];
    sweep(maneSpine, (x, y, z) => ({
      color: Math.round(z + y) % 3 === 0 ? PAL.maneShade : PAL.maneBlack,
      mat: 'fur',
    }), { capStart: 'dome', capEnd: 'dome' });
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const mz = Math.round(19 + t * 27);
      const my = Math.round(103 + t * 19);
      for (let d = 0; d <= 6; d++) {
        const sx = (i % 2 === 0 ? 1 : -1) * (d >= 3 ? 2 : 1);
        point(sx, my - d, mz - Math.floor(d * 0.4), d > 4 ? PAL.maneShade : PAL.maneBlack, 'fur');
      }
    }
  });

  // 3. HEAD: Noble equine cranium & tapered muzzle + forehead star + white nasal blaze + Option B eyes
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 96, 42], [10, 128, 74], ({ sweep, point, clear }) => {
    const headSpine = [
      { x: 0, y: 116, z: 46, rx: 6.4, ryTop: 6.8, ryBot: 7.4, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 114, z: 53, rx: 6.5, ryTop: 7.0, ryBot: 7.6, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 109, z: 60, rx: 4.8, ryTop: 5.2, ryBot: 5.0, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 104, z: 67, rx: 3.9, ryTop: 4.0, ryBot: 3.9, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 102, z: 71, rx: 3.4, ryTop: 3.4, ryBot: 3.2, ...ANATOMY_STATIONS.head_muzzle },
    ];
    sweep(headSpine, mustangHeadShade, {
      capStart: true,
      capEnd: 'dome',
      startCollar: { bendRad: 0.42, color: { color: PAL.bayDeep, mat: 'fur' } },
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.25, 0.18, 53),
      maxReliefPad: 1,
    });

    // Subtle dark nostrils on muzzle sides
    for (const s of [-1, 1]) {
      point(s * 2, 104, 71, PAL.maneBlack, 'hide');
      point(s * 2, 103, 71, PAL.maneBlack, 'hide');
    }

    // Black forelock drifting above white forehead star
    for (let z = 46; z <= 51; z++) {
      const y = 121 - Math.floor((z - 46) * 0.4);
      point(0, y, z, PAL.maneBlack, 'fur');
      point(-1, y, z - 1, PAL.maneShade, 'fur');
      point(1, y, z - 1, PAL.maneShade, 'fur');
    }

    // Recessed Option B lateral eyes (eye_cornea ID 30 + eyelid_skin ID 31)
    builtEyeSockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: HEAD_PIVOT,
      voxelSize: vs,
      eyeXAbs: EYE_X_ABS,
      eyeY: EYE_Y,
      eyeZ: EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: 0x8f5d2c,
      irisBrightHex: 0xd09242,
      pupilHex: 0x101114,
      scleraHex: 0xdfd8ca,
      catchlightHex: 0xf4f8ff,
      eyelidHex: PAL.eyelidBay,
      browHex: PAL.bayDeep,
      nocturnal: false,
    });
  });

  // 4. JAW: Seamless closed mandible tucked flush under equine head
  bone('jaw', 'head', [0, 108, 54], [-6, 97, 50], [6, 111, 72], ({ sweep }) => {
    sweep([
      { x: 0, y: 107.0, z: 52, rx: 4.5, ryTop: 2.2, ryBot: 3.0 },
      { x: 0, y: 104.0, z: 59, rx: 3.6, ryTop: 1.9, ryBot: 2.4 },
      { x: 0, y: 101.0, z: 66, rx: 2.9, ryTop: 1.6, ryBot: 2.0 },
      { x: 0, y: 100.2, z: 70, rx: 2.4, ryTop: 1.4, ryBot: 1.6 },
    ], (x, y, z) => ({
      color: z >= 66 ? PAL.muzzleDark : PAL.bayDeep,
      mat: z >= 66 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  // 5. ALERT POINTED BAY EARS WITH BLACK RIMS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    bone(`ear_${tag}`, 'head', [s * 3.5, 120, 48], [s < 0 ? -9 : 1, 118, 44], [s < 0 ? -1 : 9, 134, 52], ({ sweep }) => {
      sweep([
        { x: s * 3.5, y: 119.5, z: 48.0, rx: 1.9, ryTop: 1.8, ryBot: 1.8 },
        { x: s * 4.4, y: 124.5, z: 48.4, rx: 1.5, ryTop: 1.3, ryBot: 1.4 },
        { x: s * 4.8, y: 129.5, z: 49.0, rx: 1.0, ryTop: 0.9, ryBot: 1.0 },
        { x: s * 4.9, y: 132.0, z: 49.2, rx: 0.6, ryTop: 0.6, ryBot: 0.6 },
      ], (x, y) => ({
        color: y >= 127 ? PAL.maneBlack : PAL.bayMain,
        mat: 'fur',
      }), { capStart: true, capEnd: 'dome' });
    });
  }

  // 6. LONG FLOWING JET-BLACK MUSTANG TAIL (3 articulated segments via sweepTransportTube)
  const tailShade = (x, y, z) => ({
    color: (Math.round(y + x) % 2 === 0) ? PAL.maneBlack : PAL.maneShade,
    mat: 'fur',
  });
  bone('tail_0', 'torso', [0, 88, -40], [-7, 66, -54], [7, 94, -36], ({ sweep }) => {
    sweep([
      { x: 0, y: 89, z: -38, rx: 3.6, ryTop: 3.4, ryBot: 3.4 },
      { x: 0, y: 80, z: -45, rx: 4.0, ryTop: 3.8, ryBot: 3.8 },
      { x: 0, y: 69, z: -49, rx: 3.9, ryTop: 3.6, ryBot: 3.6 },
    ], tailShade, { capStart: true, capEnd: true, relief: (x, y, z) => coatFlowRelief(x, y, z, 0.45, 0.16, 71), maxReliefPad: 1.5 });
  });
  bone('tail_1', 'tail_0', [0, 69, -49], [-7, 46, -57], [7, 72, -45], ({ sweep }) => {
    sweep([
      { x: 0, y: 70, z: -49, rx: 3.8, ryTop: 3.6, ryBot: 3.6 },
      { x: 0, y: 59, z: -52, rx: 3.5, ryTop: 3.4, ryBot: 3.4 },
      { x: 0, y: 48, z: -53, rx: 3.0, ryTop: 2.9, ryBot: 2.9 },
    ], tailShade, { capStart: true, capEnd: true, relief: (x, y, z) => coatFlowRelief(x, y, z, 0.45, 0.16, 73), maxReliefPad: 1.5 });
  });
  bone('tail_2', 'tail_1', [0, 48, -53], [-6, 26, -58], [6, 51, -48], ({ sweep }) => {
    sweep([
      { x: 0, y: 49, z: -53, rx: 3.0, ryTop: 2.8, ryBot: 2.8 },
      { x: 0, y: 38, z: -54, rx: 2.5, ryTop: 2.3, ryBot: 2.3 },
      { x: 0, y: 29, z: -54, rx: 1.5, ryTop: 1.4, ryBot: 1.4 },
    ], tailShade, { capStart: true, capEnd: 'dome' });
  });

  // 7. FOUR ARTICULATED MUSCULAR LIMBS (cannon >= 8-9v) & SOLID BLACK WILD HOOVES FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    // FRONT LEG (scapula -> humerus -> elbow -> forearm -> carpus -> cannon -> fetlock -> pastern -> hoof)
    const fx = s * 10.5;
    bone(`leg_F${side}_upper`, 'torso', [fx, 76, 24], [fx - 9, 32, 13], [fx + 9, 98, 35], ({ limb }) => {
      limb([
        { x: s * 9.5, y: 90, z: 22, rxLat: 6.4, rxMed: 6.8, rFront: 8.8, rBack: 8.2, frontKeel: 0.16, backKeel: 0.12 },
        { x: fx, y: 74, z: 25, rxLat: 6.0, rxMed: 6.0, rFront: 7.4, rBack: 7.8, frontKeel: 0.14, backKeel: 0.16 },
        { x: fx, y: 56, z: 21, rxLat: 5.2, rxMed: 5.0, rFront: 5.6, rBack: 6.4, frontKeel: 0.10, backKeel: 0.22 },
        { x: fx, y: 42, z: 24, rxLat: 4.8, rxMed: 4.6, rFront: 5.0, rBack: 5.2, frontKeel: 0.14, backKeel: 0.14 },
        { x: fx, y: 34, z: 25, rxLat: 4.6, rxMed: 4.4, rFront: 4.8, rBack: 5.0, frontKeel: 0.16, backKeel: 0.18 },
      ], (x, y, z, vNorm) => (y <= 40 ? { color: PAL.pointMid, mat: 'fur' } : bayShade(x, y, z, vNorm)), {
        sideSign: s,
        startCollar: { bendRad: 0.40, color: { color: PAL.bayDeep, mat: 'fur' } },
      });
    });

    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 34, 25], [fx - 7, 9, 17], [fx + 7, 38, 33], ({ limb }) => {
      limb([
        { x: fx, y: 36, z: 25, rxLat: 4.7, rxMed: 4.5, rFront: 4.8, rBack: 5.0, frontKeel: 0.14, backKeel: 0.18 },
        { x: fx, y: 23, z: 25, rxLat: 4.3, rxMed: 4.1, rFront: 4.3, rBack: 4.7, frontKeel: 0.10, backKeel: 0.22 },
        { x: fx, y: 12, z: 26, rxLat: 4.6, rxMed: 4.4, rFront: 4.6, rBack: 5.1, frontKeel: 0.10, backKeel: 0.24 },
      ], (x, y) => ({
        color: y <= 25 ? PAL.pointDark : PAL.pointMid,
        mat: 'fur',
      }), { sideSign: s, capStart: true, capEnd: true });
    });

    bone(`leg_F${side}_foot`, `leg_F${side}_lower`, [fx, 12, 26], [fx - 7, 0, 18], [fx + 7, 15, 36], ({ hoof }) => {
      hoof({
        cx: fx,
        cz: 26,
        fetlockY: 12,
        pasternR: 4.2,
        hoofRadiusX: 4.7,
        hoofLenBack: 4.6,
        hoofLenFront: 5.8,
        hoofHeight: 6,
        pasternFwd: 1.8,
        cloven: false,
        dewclaws: false,
        horseshoe: false,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: PAL.pointDark,
          coronet: PAL.coronet,
          hoofRim: PAL.hoofWall,
          hoofMid: PAL.hoofWall,
          hoofDark: PAL.hoofBlack,
          fetlockHair: PAL.pointDark,
        },
      });
    });

    // HIND LEG (pelvis/gluteal -> stifle -> gaskin -> calcaneus hock -> cannon -> fetlock -> pastern -> hoof)
    const bx = s * 11.2;
    bone(`leg_B${side}_upper`, 'torso', [bx, 82, -24], [bx - 9, 32, -40], [bx + 9, 100, -14], ({ limb }) => {
      limb([
        { x: s * 9.8, y: 92, z: -24, rxLat: 7.4, rxMed: 7.4, rFront: 9.8, rBack: 9.6, frontKeel: 0.14, backKeel: 0.18 },
        { x: bx, y: 74, z: -22, rxLat: 7.0, rxMed: 6.6, rFront: 8.8, rBack: 8.8, frontKeel: 0.18, backKeel: 0.16 },
        { x: bx, y: 55, z: -23, rxLat: 5.8, rxMed: 5.4, rFront: 6.8, rBack: 7.4, frontKeel: 0.14, backKeel: 0.24 },
        { x: bx, y: 42, z: -31, rxLat: 5.0, rxMed: 4.8, rFront: 5.2, rBack: 6.4, frontKeel: 0.12, backKeel: 0.28 },
        { x: bx, y: 34, z: -33, rxLat: 4.8, rxMed: 4.6, rFront: 5.0, rBack: 6.0, frontKeel: 0.14, backKeel: 0.28 },
      ], (x, y, z, vNorm) => (y <= 40 ? { color: PAL.pointMid, mat: 'fur' } : bayShade(x, y, z, vNorm)), {
        sideSign: s,
        startCollar: { bendRad: 0.42, color: { color: PAL.bayDeep, mat: 'fur' } },
      });
    });

    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [bx, 34, -33], [bx - 7, 9, -41], [bx + 7, 38, -24], ({ limb }) => {
      limb([
        { x: bx, y: 36, z: -33, rxLat: 4.8, rxMed: 4.6, rFront: 5.0, rBack: 6.0, frontKeel: 0.14, backKeel: 0.28 },
        { x: bx, y: 23, z: -32, rxLat: 4.4, rxMed: 4.2, rFront: 4.4, rBack: 4.9, frontKeel: 0.10, backKeel: 0.24 },
        { x: bx, y: 12, z: -30, rxLat: 4.7, rxMed: 4.5, rFront: 4.7, rBack: 5.2, frontKeel: 0.10, backKeel: 0.24 },
      ], (x, y) => ({
        color: y <= 25 ? PAL.pointDark : PAL.pointMid,
        mat: 'fur',
      }), { sideSign: s, capStart: true, capEnd: true });
    });

    bone(`leg_B${side}_foot`, `leg_B${side}_lower`, [bx, 12, -30], [bx - 7, 0, -38], [bx + 7, 15, -20], ({ hoof }) => {
      hoof({
        cx: bx,
        cz: -30,
        fetlockY: 12,
        pasternR: 4.3,
        hoofRadiusX: 4.8,
        hoofLenBack: 4.8,
        hoofLenFront: 5.8,
        hoofHeight: 6,
        pasternFwd: 1.8,
        cloven: false,
        dewclaws: false,
        horseshoe: false,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: PAL.pointDark,
          coronet: PAL.coronet,
          hoofRim: PAL.hoofWall,
          hoofMid: PAL.hoofWall,
          hoofDark: PAL.hoofBlack,
          fetlockHair: PAL.pointDark,
        },
      });
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.eyeSockets = builtEyeSockets;
  return handle;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'quadruped_ungulate_face',
  speciesClade: 'horse_cattle_swine',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 5,
      eyeHeightV: 3,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#59331b',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 5, thicknessV: 1, reliefZ: 0, hex: '#59331b' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 5, thicknessV: 1, reliefZ: 0, hex: '#59331b' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#3b261b',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.12,
      eyeGlowHex: '#d09242',
    },
  },
});

export const speciesTaxonomy = SPECIES_TAXONOMY;
export const expressionSpec = EXPRESSION_SPEC;

export function buildVisual(ctx = {}) {
  const handle = buildSteppeWildMustangRig(ASSET_ID, ctx);
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.expressionSpec = EXPRESSION_SPEC;
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const MUSTANG_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '草原野骏马',
  nameEn: 'Steppe Wild Mustang',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildSteppeWildMustangRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '草原野骏马',
  nameEn: 'Steppe Wild Mustang',
  lore: '驰骋于辽阔草原的枣骝栗色野骏马，背生深褐色背脊线，额带雪白额星与鼻梁纹，浓密黑鬃与长马尾迎风飞扬，四肢修长强健、黑硬马蹄疾驰如风。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'neutral_steppe_nomad_khanate',
  tags: Object.freeze(['cultures', 'steppe_nomad', 'fauna', 'large_beast', 'mustang', 'equine']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 64,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fur', 'hide', 'hoof', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 1.57,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'steppe_wild_mustang',
    speciesTaxonomy: SPECIES_TAXONOMY,
    expressionSpec: EXPRESSION_SPEC,
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: MUSTANG_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
