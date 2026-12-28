/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_thick_fleece_sheep.js
 * Wave-9B W9B-01 | Seat session2 | Quadruped Anatomy V2
 *
 * Asset: `c8_rnch_thick_fleece_sheep`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 厚绒牧场绵羊 / Thick Fleece Ranch Sheep
 *
 * Plush domestic Merino ranch sheep at 0.011m/v (withers ~0.77m, bellyRatio ~0.40,
 * cannon >= 7v): dense scalloped ivory fleece locks, warm tan-beige face & legs,
 * red leather ranch collar with a small brass bell, cloven hooves flush at y=0,
 * and recessed Option B lateral warm-amber eyes.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  woolLockField,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c8_rnch_thick_fleece_sheep';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.011;

function hashMerino(x, y, z) {
  let n = (Math.imul(x, 2654435761) + Math.imul(y, 1013904223) + Math.imul(z, 374761393)) | 0;
  n = Math.imul(n ^ (n >>> 14), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

const MERINO = Object.freeze({
  ivoryHi: 0xfbf7ec,
  cream: 0xf0e8d4,
  butter: 0xe2d5b8,
  taupe: 0xcab998,
  underside: 0xab9a7a,
  tanDark: 0x7c6550,
  tanMid: 0x9c8268,
  tanLight: 0xb69c80,
  noseRose: 0x8f6b64,
  leatherRed: 0x8b352c,
  brassBell: 0xd4a946,
  irisDark: 0x8d5e24,
  irisBright: 0xd8a23e,
  pupil: 0x101114,
  sclera: 0xe0d8c8,
  catchlight: 0xf8fbff,
  eyelid: 0x5c4a3c,
  hoofDark: 0x2b2622,
  hoofEdge: 0x4c433b,
});

function shadeMerinoFleece(x, y, z, v = 0, _u = 0, info = null) {
  const h = hashMerino(x >> 1, y >> 1, z >> 1);
  const t = info?.tuftVal ?? 0;
  if (v < -0.55) return { color: h > 0.5 ? MERINO.taupe : MERINO.underside, mat: 'wool' };
  if (t > 0.3 || (v > 0.55 && h > 0.45)) return { color: MERINO.ivoryHi, mat: 'wool' };
  if (t < -0.35 || h < 0.22) return { color: MERINO.taupe, mat: 'wool' };
  return { color: h > 0.5 ? MERINO.cream : MERINO.butter, mat: 'wool' };
}

function shadeMerinoFace(x, y, z) {
  const h = hashMerino(x, y, z);
  return { color: h > 0.7 ? MERINO.tanLight : (h > 0.32 ? MERINO.tanMid : MERINO.tanDark), mat: 'fur' };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.3,
  nightGlow: 0.08,
  moodTint: 'warm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const MERINO_HEAD_PIVOT = [0, 58, 39];
const M_EYE_X = 9;
const M_EYE_Y = 62;
const M_EYE_Z = 48;

function merinoSocket(side, s) {
  const m = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = s * (M_EYE_X - 1);
  const ox = s * M_EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), MERINO_HEAD_PIVOT[0]), m(M_EYE_Y - 1, MERINO_HEAD_PIVOT[1]), m(M_EYE_Z - 2, MERINO_HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, MERINO_HEAD_PIVOT[0]), m(M_EYE_Y + 2, MERINO_HEAD_PIVOT[1]), m(M_EYE_Z + 3, MERINO_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, MERINO_HEAD_PIVOT[0]), m(M_EYE_Y + 0.5, MERINO_HEAD_PIVOT[1]), m(M_EYE_Z + 0.5, MERINO_HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#d8a23e',
    eyelidHex: '#5c4a3c',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([merinoSocket('L', -1), merinoSocket('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.72,
  sway: 0.044,
  lateral: 0.032,
  counter: 0.038,
  tailLag: 0.48,
  breathHz: 0.42,
  breath: 0.013,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58], bend: 0.14 }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58], bend: 0.14 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.32], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.3, 0.36], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.42 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.56], ry: [-0.18, 0.18], rz: [-0.24, 0.24], bend: 0.48 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.55 }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.56], ry: [-0.18, 0.18], rz: [-0.24, 0.24], bend: 0.48 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.55 }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.56], ry: [-0.18, 0.18], rz: [-0.24, 0.24], bend: 0.48 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.55 }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.56], ry: [-0.18, 0.18], rz: [-0.24, 0.24], bend: 0.48 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.55 }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.14, 0.14], bend: 0.36 }),
});

const MERINO_AXES = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.088, 0.02]), ...MERINO_AXES }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.088, 0.02]), ...MERINO_AXES }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.088, 0.02]), ...MERINO_AXES }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.088, 0.02]), ...MERINO_AXES }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.03, 0.24]), ...MERINO_AXES }),
  ]),
});

// Plush thick-fleece silhouette (low bellyRatio ~0.40, rounded dense wool)
const MERINO_TORSO = anatomicalProfile([
  { z: -41, cy: 48.0, rx: 12.0, ryTop: 10.2, ryBot: 11.2, station: ANATOMY_STATIONS.wool_fleece, croupGroove: 0.14 },
  { z: -27, cy: 49.0, rx: 22.0, ryTop: 16.5, ryBot: 18.8, station: ANATOMY_STATIONS.wool_fleece, flankFlat: 0.25 },
  { z: -6, cy: 49.5, rx: 24.8, ryTop: 18.2, ryBot: 21.2, station: ANATOMY_STATIONS.wool_fleece, flankFlat: 0.3 },
  { z: 12, cy: 50.2, rx: 24.4, ryTop: 18.8, ryBot: 21.0, station: ANATOMY_STATIONS.wool_fleece, flankFlat: 0.32 },
  { z: 25, cy: 51.0, rx: 19.6, ryTop: 17.5, ryBot: 18.2, station: ANATOMY_STATIONS.withers_crest },
  { z: 33, cy: 51.5, rx: 14.0, ryTop: 13.0, ryBot: 13.5, station: ANATOMY_STATIONS.chest_keel },
]);

const MERINO_HEAD = anatomicalProfile([
  { z: 37, cy: 59.0, rx: 10.2, ryTop: 9.2, ryBot: 8.6, station: ANATOMY_STATIONS.head_cranium },
  { z: 47, cy: 59.2, rx: 9.2, ryTop: 8.2, ryBot: 7.0, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.34 },
  { z: 55, cy: 57.0, rx: 6.8, ryTop: 5.8, ryBot: 5.2, station: ANATOMY_STATIONS.head_muzzle },
  { z: 62, cy: 55.4, rx: 4.8, ryTop: 4.2, ryBot: 4.0, station: ANATOMY_STATIONS.head_muzzle },
]);

const merinoRelief = (x, y, z) => woolLockField(x, y, z, { amp: 2.5, lockSize: 5.5, droop: 0.8, seed: 63 });

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 53, 44];
  const mouth = oralSculpt(
    (z) => {
      const s = MERINO_HEAD(Math.max(37, Math.min(62, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 53.5, tip: 60, baleen: false, skin: () => MERINO.tanDark, gum: MERINO.tanDark, palate: 0x7a3d46, tongue: 0xc17480 }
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

  part('pelvis', 'root', [0, 48, -22], [-30, 22, -46], [30, 74, -2], ({ loft }) => {
    loft(MERINO_TORSO, -41, -6, shadeMerinoFleece, { relief: merinoRelief, maxReliefPad: 3.4 });
  });

  part('torso', 'pelvis', [0, 49, -6], [-32, 22, -18], [32, 76, 36], ({ loft, plug }) => {
    plug(MERINO_TORSO, -6, -1, 0.34, MERINO.underside, 2);
    loft(MERINO_TORSO, -6, 32, shadeMerinoFleece, { relief: merinoRelief, maxReliefPad: 3.6 });
  });

  part('neck_0', 'torso', [0, 51, 25], [-20, 32, 18], [20, 74, 46], ({ point, sweep }) => {
    sweep(
      [
        { x: 0, y: 51, z: 24, rx: 14.5, ry: 13.8 },
        { x: 0, y: 54, z: 31, rx: 12.6, ry: 12.0 },
        { x: 0, y: 57, z: 38, rx: 10.6, ry: 10.2 },
        { x: 0, y: 59, z: 42, rx: 9.2, ry: 8.8 },
      ],
      (x, y, z) => shadeMerinoFleece(x, y, z, (y - 51) / 14),
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.36 }, relief: merinoRelief, maxReliefPad: 2.6 }
    );
    // Red leather ranch collar & hanging brass bell
    sweep(
      [
        { x: 0, y: 55, z: 35, rx: 11.4, ry: 11.0 },
        { x: 0, y: 55.6, z: 36.8, rx: 11.4, ry: 11.0 },
      ],
      () => ({ color: MERINO.leatherRed, mat: 'leather' }),
      { capStart: false, capEnd: false }
    );
    for (let y = 39; y <= 44; y++) {
      for (let x = -2; x <= 2; x++) {
        for (let z = 35; z <= 38; z++) {
          point(x, y, z, MERINO.brassBell, 'brass');
        }
      }
    }
  });

  part('tail_0', 'pelvis', [0, 47, -38], [-10, 32, -52], [10, 56, -30], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 48, z: -36, rx: 5.8, ry: 5.4 },
        { x: 0, y: 43, z: -44, rx: 6.4, ry: 5.8 },
        { x: 0, y: 37, z: -46, rx: 5.0, ry: 5.0 },
      ],
      shadeMerinoFleece,
      { capEnd: true, startCollar: { length: 4, bendRad: 0.4 }, relief: merinoRelief, maxReliefPad: 2.0 }
    );
  });

  part('head', 'neck_0', MERINO_HEAD_PIVOT, [-14, 46, 33], [14, 75, 65], ({ point, clear, loft, sweep }) => {
    loft(MERINO_HEAD, 38, 62, (x, y, z, v) => (z <= 46 && y >= 62 ? shadeMerinoFleece(x, y, z, v) : shadeMerinoFace(x, y, z)), { maxReliefPad: 1.5 });
    // Fluffy Merino wool cap across crown
    sweep(
      [
        { x: 0, y: 67, z: 40, rx: 8.0, ry: 4.5 },
        { x: 0, y: 68, z: 45, rx: 7.2, ry: 4.2 },
        { x: 0, y: 66.5, z: 49, rx: 5.2, ry: 3.0 },
      ],
      (x, y, z) => shadeMerinoFleece(x, y, z, 0.8),
      { capStart: true, capEnd: true, relief: merinoRelief, maxReliefPad: 1.8 }
    );
    sweep(
      [
        { x: 0, y: 58, z: 36, rx: 7.6, ry: 7.0 },
        { x: 0, y: 58.5, z: 43, rx: 6.8, ry: 6.2 },
      ],
      () => ({ color: MERINO.tanDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    sweep(
      [
        { x: 0, y: 56.2, z: 60, rx: 3.8, ry: 2.6 },
        { x: 0, y: 55.8, z: 62.6, rx: 3.0, ry: 2.0 },
      ],
      () => ({ color: MERINO.noseRose, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: MERINO_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: M_EYE_X,
      eyeY: M_EYE_Y,
      eyeZ: M_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: MERINO.irisDark,
      irisBrightHex: MERINO.irisBright,
      pupilHex: MERINO.pupil,
      scleraHex: MERINO.sclera,
      catchlightHex: MERINO.catchlight,
      eyelidHex: MERINO.eyelid,
      browHex: MERINO.tanMid,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-9, 47, 40], [9, 57, 62], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 53, z: 43, rx: 5.6, ry: 3.0 },
        { x: 0, y: 52.4, z: 50, rx: 4.5, ry: 2.4 },
        { x: 0, y: 52.0, z: 57, rx: 3.5, ry: 1.8 },
        { x: 0, y: 52.2, z: 60.5, rx: 2.5, ry: 1.4 },
      ],
      shadeMerinoFace,
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 9;
    part(`ear_${side}`, 'head', [ex, 62, 42], [Math.min(ex, ex + s * 10) - 3, 55, 36], [Math.max(ex, ex + s * 10) + 3, 66, 48], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 62, z: 42, rx: 2.1, ry: 2.4 },
          { x: ex + s * 4.5, y: 60, z: 42, rx: 2.0, ry: 2.0 },
          { x: ex + s * 8, y: 58.5, z: 42.5, rx: 1.4, ry: 1.3 },
        ],
        shadeMerinoFace,
        { capStart: true, capEnd: true }
      );
    });
  }

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -25, midZ: -30, kneeZ: -29, footZ: -25, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -25, midZ: -30, kneeZ: -29, footZ: -25, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 12;
    part(`leg_${id}_upper`, parent, [x, 41, topZ], [x - 10, 20, Math.min(topZ, midZ) - 10], [x + 10, 50, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 45, z: topZ, rxLat: 6.4, rxMed: 5.8, rFront: 6.6, rBack: 6.8 },
            { x, y: 34, z: midZ + 1, rxLat: 5.2, rxMed: 4.8, rFront: 5.2, rBack: 5.4 },
            { x, y: 24, z: kneeZ, rxLat: 4.2, rxMed: 3.9, rFront: 4.2, rBack: 4.2 },
          ]
          : [
            { x, y: 44, z: topZ, rxLat: 7.0, rxMed: 6.2, rFront: 7.4, rBack: 7.2 },
            { x, y: 34, z: midZ + 2, rxLat: 5.4, rxMed: 4.8, rFront: 5.6, rBack: 6.0 },
            { x, y: 24, z: kneeZ, rxLat: 4.3, rxMed: 3.9, rFront: 4.3, rBack: 4.6 },
          ],
        (lx, ly, lz) => (ly >= 29 ? shadeMerinoFleece(lx, ly, lz, -0.25) : shadeMerinoFace(lx, ly, lz)),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 24, kneeZ], [x - 8, 5, Math.min(kneeZ, footZ) - 8], [x + 8, 28, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 25, z: kneeZ, rxLat: 4.2, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
          { x, y: 16, z: (kneeZ + footZ) * 0.5, rxLat: 3.9, rxMed: 3.7, rFront: 3.9, rBack: 4.1 },
          { x, y: 8, z: footZ, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
        ],
        shadeMerinoFace,
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 8, footZ], [x - 8, 0, footZ - 8], [x + 8, 11, footZ + 10], ({ hoof, clear }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 9,
        pasternR: 3.6,
        hoofRadiusX: 4.4,
        hoofLenBack: 4.2,
        hoofLenFront: 5.3,
        hoofHeight: 5,
        pasternFwd: 1.1,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: MERINO.tanDark,
          coronet: 0x675b50,
          hoofRim: MERINO.hoofEdge,
          hoofMid: 0x3b342e,
          hoofDark: MERINO.hoofDark,
        },
      });
      for (let cy = 0; cy <= 3; cy++) {
        clear(x, cy, footZ + 5);
        clear(x, cy, footZ + 6);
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
  species: 'thick_fleece_sheep',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#9c8268',
  lipHex: '#8f6b64',
  backingHex: '#181414',
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '厚绒牧场绵羊',
  nameEn: 'Thick Fleece Ranch Sheep',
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
