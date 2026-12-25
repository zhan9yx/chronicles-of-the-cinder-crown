/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_redmane_crag_ram.js
 * Wave-9B W9B-02 | Seat session2 | Quadruped Anatomy V2
 *
 * Asset: `c9_pet_redmane_crag_ram`
 * Pack: `pack_c9_rare_color_morph_companions`
 * Name: 赤鬃岩羊 / Redmane Crag Ram
 *
 * Rare volcanic-ridge ram companion at 0.012m/v (withers ~0.97m, bellyRatio ~0.44,
 * cannon >= 8v): copper-crimson shaggy shoulder ruff, warm basalt-slate body wool,
 * sweeping dark-ivory curled horns, golden Option B lateral eyes, cloven hooves at y=0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  woolLockField,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c9_pet_redmane_crag_ram';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.012;

function hashCrag(x, y, z) {
  let h = (Math.imul(x, 19349663) ^ Math.imul(y, 83492791) ^ Math.imul(z, 2654435761)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

const CRAG = Object.freeze({
  maneFlame: 0xb84624,
  maneRust: 0x92331b,
  maneDeep: 0x672315,
  woolLight: 0x8e8680,
  woolMid: 0x6c6560,
  woolDark: 0x4b4644,
  bellyAsh: 0x3b3634,
  legCharcoal: 0x2c292b,
  legSlate: 0x423e42,
  hornIvory: 0xbda886,
  hornBand: 0x76644c,
  hornTip: 0x2d2620,
  irisDark: 0xa66e1e,
  irisBright: 0xeab83e,
  pupil: 0x101114,
  sclera: 0xd8d0c4,
  catchlight: 0xf7fbff,
  eyelid: 0x2b2525,
  hoofDark: 0x1e1b1d,
  hoofRim: 0x403b3a,
});

function shadeCragCoat(x, y, z, v = 0, _u = 0, info = null) {
  const n = hashCrag(x >> 1, y >> 1, z >> 1);
  const tuft = info?.tuftVal ?? 0;
  if (z >= 10 && y >= 48) {
    const mc = tuft > 0.25 ? CRAG.maneFlame : (n > 0.42 ? CRAG.maneRust : CRAG.maneDeep);
    return { color: mc, mat: 'wool' };
  }
  if (v < -0.5) return { color: CRAG.bellyAsh, mat: 'wool' };
  if (tuft > 0.34) return { color: CRAG.woolLight, mat: 'wool' };
  if (tuft < -0.34) return { color: CRAG.woolDark, mat: 'wool' };
  return { color: n > 0.48 ? CRAG.woolMid : CRAG.woolDark, mat: 'wool' };
}

function shadeCragSkin(x, y, z) {
  return { color: hashCrag(x, y, z) > 0.5 ? CRAG.legSlate : CRAG.legCharcoal, mat: 'fur' };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.16,
  moodTint: 'golden_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const CRAG_HEAD_PIVOT = [0, 68, 46];
const C_EYE_X = 10;
const C_EYE_Y = 72;
const C_EYE_Z = 56;

function cragSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = s * (C_EYE_X - 1);
  const ox = s * C_EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), CRAG_HEAD_PIVOT[0]), m(C_EYE_Y - 1, CRAG_HEAD_PIVOT[1]), m(C_EYE_Z - 2, CRAG_HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, CRAG_HEAD_PIVOT[0]), m(C_EYE_Y + 2, CRAG_HEAD_PIVOT[1]), m(C_EYE_Z + 3, CRAG_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, CRAG_HEAD_PIVOT[0]), m(C_EYE_Y + 0.5, CRAG_HEAD_PIVOT[1]), m(C_EYE_Z + 0.5, CRAG_HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#eab83e',
    eyelidHex: '#2b2525',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([cragSock('L', -1), cragSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.7,
  sway: 0.038,
  lateral: 0.026,
  counter: 0.04,
  tailLag: 0.35,
  breathHz: 0.44,
  breath: 0.012,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const AXES = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.12, 0.02]), ...AXES }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.12, 0.02]), ...AXES }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.12, 0.02]), ...AXES }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.12, 0.02]), ...AXES }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.0504, 0.312]), ...AXES }),
  ]),
});

const CRAG_TORSO = anatomicalProfile([
  { z: -44, cy: 58.0, rx: 11.2, ryTop: 9.8, ryBot: 10.2, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.24 },
  { z: -28, cy: 59.0, rx: 19.2, ryTop: 15.8, ryBot: 16.5, station: ANATOMY_STATIONS.muscular_croup, flankFlat: 0.42 },
  { z: -6, cy: 59.5, rx: 21.4, ryTop: 17.5, ryBot: 19.2, station: ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.48 },
  { z: 16, cy: 60.5, rx: 23.2, ryTop: 20.5, ryBot: 21.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.22, ventralKeel: 0.26 },
  { z: 32, cy: 61.5, rx: 17.5, ryTop: 16.5, ryBot: 17.2, station: ANATOMY_STATIONS.chest_keel },
]);

const CRAG_HEAD = anatomicalProfile([
  { z: 44, cy: 68.5, rx: 11.2, ryTop: 10.0, ryBot: 9.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 55, cy: 69.0, rx: 10.4, ryTop: 9.2, ryBot: 7.8, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.4 },
  { z: 64, cy: 66.0, rx: 7.8, ryTop: 6.6, ryBot: 6.0, station: ANATOMY_STATIONS.head_muzzle },
  { z: 72, cy: 63.8, rx: 5.4, ryTop: 4.8, ryBot: 4.4, station: ANATOMY_STATIONS.head_muzzle },
]);

const cragWool = (x, y, z) => woolLockField(x, y, z, { amp: 1.9, lockSize: 4.8, droop: 0.7, seed: 83 });
const cragCoat = (x, y, z) => coatFlowRelief(x, y, z, 0.8, 0.16, 83);

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.4, 0.68], ry: [-0.5, 0.5], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.58], ry: [-0.48, 0.48], rz: [-0.2, 0.2] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.28], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  horn_L: jointLimits('horn_L', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  horn_R: jointLimits('horn_R', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.20, 0.20], ry: [-0.25, 0.25], rz: [-0.20, 0.20] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.20, 0.20], ry: [-0.25, 0.25], rz: [-0.20, 0.20] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.35], ry: [-0.40, 0.40], rz: [-0.20, 0.20] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.48, 0.48], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.48, 0.48], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.48, 0.48], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.48, 0.48], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 62, 51];
  const mouth = oralSculpt(
    (z) => {
      const s = CRAG_HEAD(Math.max(44, Math.min(72, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 62.5, tip: 70, baleen: false, skin: () => CRAG.legCharcoal, gum: CRAG.legCharcoal, palate: 0x622a36, tongue: 0xa45460 }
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

  part('pelvis', 'root', [0, 58, -24], [-26, 32, -48], [26, 82, -4], ({ loft }) => {
    loft(CRAG_TORSO, -44, -8, shadeCragCoat, { relief: cragWool, maxReliefPad: 2.8 });
  });

  part('torso', 'pelvis', [0, 59, -8], [-28, 32, -20], [28, 86, 36], ({ loft, plug }) => {
    plug(CRAG_TORSO, -8, -1, 0.34, CRAG.bellyAsh, 2);
    loft(CRAG_TORSO, -8, 32, shadeCragCoat, { relief: cragWool, maxReliefPad: 3.0 });
  });

  part('neck_0', 'torso', [0, 61, 28], [-20, 42, 20], [20, 86, 50], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 61, z: 26, rx: 15.6, ry: 15.0 },
        { x: 0, y: 64, z: 33, rx: 14.0, ry: 13.6 },
        { x: 0, y: 67, z: 41, rx: 12.0, ry: 11.8 },
        { x: 0, y: 69, z: 46, rx: 10.2, ry: 10.0 },
      ],
      (x, y, z) => ({ color: hashCrag(x, y, z) > 0.45 ? CRAG.maneFlame : CRAG.maneRust, mat: 'wool' }),
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.34 }, relief: cragWool, maxReliefPad: 2.5 }
    );
  });

  part('tail_0', 'pelvis', [0, 57, -42], [-8, 42, -56], [8, 65, -34], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 57, z: -40, rx: 4.8, ry: 4.5 },
        { x: 0, y: 52, z: -47, rx: 5.0, ry: 4.6 },
        { x: 0, y: 47, z: -50, rx: 3.8, ry: 4.0 },
      ],
      shadeCragCoat,
      { capEnd: true, startCollar: { length: 4, bendRad: 0.38 }, relief: cragCoat }
    );
  });

  part('head', 'neck_0', CRAG_HEAD_PIVOT, [-14, 54, 40], [14, 84, 75], ({ point, clear, loft, sweep }) => {
    loft(CRAG_HEAD, 44, 72, shadeCragSkin, { maxReliefPad: 1.5 });
    // Flame-red mane crest running over poll
    sweep(
      [
        { x: 0, y: 76, z: 45, rx: 6.2, ry: 3.6 },
        { x: 0, y: 77, z: 50, rx: 5.2, ry: 3.0 },
        { x: 0, y: 75, z: 54, rx: 3.6, ry: 2.2 },
      ],
      () => ({ color: CRAG.maneFlame, mat: 'wool' }),
      { capStart: true, capEnd: true, relief: cragCoat }
    );
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: CRAG_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: C_EYE_X,
      eyeY: C_EYE_Y,
      eyeZ: C_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: CRAG.irisDark,
      irisBrightHex: CRAG.irisBright,
      pupilHex: CRAG.pupil,
      scleraHex: CRAG.sclera,
      catchlightHex: CRAG.catchlight,
      eyelidHex: CRAG.eyelid,
      browHex: CRAG.maneDeep,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 56, 47], [10, 66, 71], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 62, z: 50, rx: 6.0, ry: 3.2 },
        { x: 0, y: 61.2, z: 58, rx: 4.8, ry: 2.5 },
        { x: 0, y: 60.6, z: 66, rx: 3.6, ry: 1.9 },
        { x: 0, y: 60.8, z: 69.5, rx: 2.6, ry: 1.4 },
      ],
      shadeCragSkin,
      { capStart: true, capEnd: true }
    );
  });

  // Sweeping crag horns flaring upward and curling back-outward
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 7, 76, 51], [s < 0 ? -36 : 4, 58, 22], [s < 0 ? -4 : 36, 94, 58], ({ sweep }) => {
      sweep(
        [
          { x: s * 6, y: 76, z: 50, rx: 4.2, ry: 4.0 },
          { x: s * 13, y: 84, z: 43, rx: 3.8, ry: 3.6 },
          { x: s * 22, y: 86, z: 33, rx: 3.2, ry: 3.0 },
          { x: s * 28, y: 78, z: 27, rx: 2.4, ry: 2.3 },
          { x: s * 30, y: 68, z: 30, rx: 1.6, ry: 1.6 },
        ],
        (x, y, z) => {
          if (z <= 32 && y < 74) return { color: CRAG.hornTip, mat: 'horn' };
          return { color: ((Math.abs(x) + y + z) & 2) === 0 ? CRAG.hornIvory : CRAG.hornBand, mat: 'horn' };
        },
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 9;
    part(`ear_${side}`, 'head', [ex, 72, 48], [Math.min(ex, ex + s * 11) - 3, 62, 42], [Math.max(ex, ex + s * 11) + 3, 76, 54], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 72, z: 48, rx: 2.2, ry: 2.4 },
          { x: ex + s * 5, y: 70, z: 48, rx: 2.0, ry: 2.0 },
          { x: ex + s * 8.5, y: 68, z: 49, rx: 1.4, ry: 1.3 },
        ],
        shadeCragSkin,
        { capStart: true, capEnd: true }
      );
    });
  }

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 22, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 22, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -26, midZ: -33, kneeZ: -31, footZ: -25, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -26, midZ: -33, kneeZ: -31, footZ: -25, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 12;
    part(`leg_${id}_upper`, parent, [x, 49, topZ], [x - 10, 26, Math.min(topZ, midZ) - 10], [x + 10, 58, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 52, z: topZ, rxLat: 6.8, rxMed: 6.2, rFront: 7.0, rBack: 7.2 },
            { x, y: 40, z: midZ + 1, rxLat: 5.5, rxMed: 5.0, rFront: 5.5, rBack: 5.8 },
            { x, y: 30, z: kneeZ, rxLat: 4.5, rxMed: 4.2, rFront: 4.5, rBack: 4.5 },
          ]
          : [
            { x, y: 51, z: topZ, rxLat: 7.4, rxMed: 6.5, rFront: 7.8, rBack: 7.6 },
            { x, y: 40, z: midZ + 2, rxLat: 5.6, rxMed: 5.0, rFront: 5.8, rBack: 6.2 },
            { x, y: 30, z: kneeZ, rxLat: 4.6, rxMed: 4.2, rFront: 4.6, rBack: 4.9 },
          ],
        (lx, ly, lz) => (ly >= 38 ? shadeCragCoat(lx, ly, lz, -0.25) : shadeCragSkin(lx, ly, lz)),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 30, kneeZ], [x - 8, 6, Math.min(kneeZ, footZ) - 8], [x + 8, 34, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 31, z: kneeZ, rxLat: 4.5, rxMed: 4.2, rFront: 4.5, rBack: 4.7 },
          { x, y: 20, z: (kneeZ + footZ) * 0.5, rxLat: 4.1, rxMed: 3.9, rFront: 4.1, rBack: 4.4 },
          { x, y: 10, z: footZ, rxLat: 4.2, rxMed: 4.0, rFront: 4.3, rBack: 4.5 },
        ],
        shadeCragSkin,
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 9, 0, footZ - 9], [x + 9, 13, footZ + 9], ({ hoof }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 11,
        pasternR: front ? 4.1 : 4.3,
        hoofRadiusX: front ? 5.6 : 6.2,
        hoofLenBack: front ? 5.2 : 5.8,
        hoofLenFront: front ? 5.8 : 6.4,
        hoofHeight: 5,
        pasternFwd: 0.7,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: { color: CRAG.legCharcoal, mat: 'fur' },
          coronet: { color: CRAG.hoofRim, mat: 'hoof' },
          hoofWall: { color: CRAG.hoofDark, mat: 'hoof' },
          hoofEdge: { color: CRAG.hoofRim, mat: 'hoof' },
        },
      });
    });
  }

  const h = rigH.finish ? rigH.finish() : rigH.complete();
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
  species: 'redmane_crag_ram',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#672315',
  lipHex: '#2c292b',
  backingHex: '#181414',
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '赤鬃岩羊',
  nameEn: 'Redmane Crag Ram',
  category: 'pet',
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
