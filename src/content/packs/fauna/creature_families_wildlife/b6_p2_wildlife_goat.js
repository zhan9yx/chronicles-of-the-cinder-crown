/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_goat.js
 * Wave-9B W9B-02 | Seat session2 | Quadruped Anatomy V2
 *
 * Asset: `c4_wildlife_goat`
 * Pack: `pack_fauna_creature_families_wildlife`
 * Name: 荒野山羊 / Wild Mountain Goat
 *
 * Agile alpine goat at 0.010m/v (withers ~0.73m, bellyRatio ~0.48, cannon >= 6v):
 * trim angular caprine torso with flat ribcage (`coatFlowRelief`), pied cream-and-
 * chestnut hide, chin beard, upswept ridged scimitar horns, erect ears, upturned
 * stub tail, cloven hooves flush at y=0, and pale-amber Option B lateral eyes.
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

export const ASSET_ID = 'c4_wildlife_goat';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.01;
export const RANKS = Object.freeze(['adult']);
export const FORMS = Object.freeze(['base', 'scimitar_horn']);

function hashGoat(x, y, z) {
  let s = (Math.imul(x, 374761393) ^ Math.imul(y, 1274126177) ^ Math.imul(z, 668265263)) | 0;
  s = Math.imul(s ^ (s >>> 13), 2654435761);
  return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
}

const GOAT = Object.freeze({
  cream: 0xe6dfd0,
  ivory: 0xf4efe4,
  chestnut: 0x7c5436,
  umber: 0x523624,
  darkStripe: 0x2d201a,
  beardLight: 0xd0c6b4,
  hornBase: 0x453b32,
  hornMid: 0x6e6050,
  hornTip: 0x241e19,
  irisDark: 0xa47c1e,
  irisBright: 0xf2cc4e,
  pupil: 0x0c0e12,
  sclera: 0xf4eee4,
  catchlight: 0xffffff,
  eyelid: 0x7c5436,
  hoofDark: 0x1c1a1c,
  hoofRim: 0x3b3636,
});

function shadeGoatCoat(x, y, z, v = 0) {
  const n = hashGoat(x, y, z);
  // Dorsal dark stripe
  if (Math.abs(x) <= 2 && v > 0.55) return { color: GOAT.darkStripe, mat: 'fur' };
  // Pied chestnut saddle / shoulders with smooth neck boundary transition
  const patch = Math.sin(z * 0.14 + 0.8) + Math.cos(y * 0.16) * 0.45;
  const shoulderBlend = z + (y - 50) * 0.35 + (n - 0.5) * 4;
  if (patch > 0.42 || shoulderBlend > 14) {
    return { color: n > 0.48 ? GOAT.chestnut : GOAT.umber, mat: 'fur' };
  }
  if (v < -0.5) return { color: GOAT.umber, mat: 'fur' };
  return { color: n > 0.5 ? GOAT.ivory : GOAT.cream, mat: 'fur' };
}

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.1,
  moodTint: 'gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const G_HEAD_PIVOT = [0, 62, 41];
const G_EYE_X = 8;
const G_EYE_Y = 66;
const G_EYE_Z = 50;

function gSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = s * (G_EYE_X - 1);
  const ox = s * G_EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), G_HEAD_PIVOT[0]), m(G_EYE_Y - 1, G_HEAD_PIVOT[1]), m(G_EYE_Z - 2, G_HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, G_HEAD_PIVOT[0]), m(G_EYE_Y + 2, G_HEAD_PIVOT[1]), m(G_EYE_Z + 3, G_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, G_HEAD_PIVOT[0]), m(G_EYE_Y + 0.5, G_HEAD_PIVOT[1]), m(G_EYE_Z + 0.5, G_HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#f2cc4e',
    eyelidHex: '#7c5436',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([gSock('L', -1), gSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'backstep', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.95,
  sway: 0.024,
  lateral: 0.014,
  counter: 0.022,
  tailLag: 0.35,
  breathHz: 0.5,
  breath: 0.011,
  windup: 0.42,
  strike: 0.24,
  recovery: 0.50,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.08, 0.02]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.08, 0.02]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.08, 0.02]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.08, 0.02]), ...UP }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.025, 0.18]), ...UP }),
  ]),
});

// Sleek angular caprine torso at 0.010m/v: withers ~71v (0.71m), belly ~36v (bel ~0.50)
const GOAT_TORSO = anatomicalProfile([
  { z: -40, cy: 52.0, rx: 9.0, ryTop: 8.5, ryBot: 8.0, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.25 },
  { z: -26, cy: 53.0, rx: 14.5, ryTop: 13.0, ryBot: 12.2, station: ANATOMY_STATIONS.tucked_flank, flankFlat: 0.55 },
  { z: -6, cy: 53.4, rx: 15.8, ryTop: 14.2, ryBot: 14.6, station: ANATOMY_STATIONS.deep_ribcage, dorsalKeel: 0.25, flankFlat: 0.58 },
  { z: 14, cy: 54.0, rx: 16.0, ryTop: 16.5, ryBot: 15.8, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.3, ventralKeel: 0.22 },
  { z: 28, cy: 54.8, rx: 12.0, ryTop: 12.2, ryBot: 12.4, station: ANATOMY_STATIONS.chest_keel },
]);

const GOAT_HEAD = anatomicalProfile([
  { z: 39, cy: 63.0, rx: 8.8, ryTop: 8.2, ryBot: 7.4, station: ANATOMY_STATIONS.head_cranium },
  { z: 49, cy: 63.2, rx: 8.2, ryTop: 7.4, ryBot: 6.2, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.45 },
  { z: 58, cy: 60.8, rx: 5.8, ryTop: 5.0, ryBot: 4.5, station: ANATOMY_STATIONS.head_muzzle },
  { z: 65, cy: 59.0, rx: 4.2, ryTop: 3.6, ryBot: 3.4, station: ANATOMY_STATIONS.head_muzzle },
]);

const goatRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.85, 0.18, 101);

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.48], ry: [-0.42, 0.42], rz: [-0.20, 0.20] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.38], ry: [-0.40, 0.40], rz: [-0.18, 0.18] }),
  jaw: jointLimits('jaw', false, { rx: [-0.42, 0.08], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  horn_L: jointLimits('horn_L', false, { rx: [-0.05, 0.05], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  horn_R: jointLimits('horn_R', false, { rx: [-0.05, 0.05], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.18, 0.18], ry: [-0.18, 0.18], rz: [-0.22, 0.22] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.18, 0.18], ry: [-0.18, 0.18], rz: [-0.22, 0.22] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.42, 0.42], ry: [-0.32, 0.32], rz: [-0.24, 0.24] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.10, 0.10], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.10, 0.10], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.10, 0.10], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.10, 0.10], rz: [-0.16, 0.16] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.06, 0.06], rz: [-0.08, 0.08] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.06, 0.06], rz: [-0.08, 0.08] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.06, 0.06], rz: [-0.08, 0.08] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.06, 0.06], rz: [-0.08, 0.08] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.06, 0.06], rz: [-0.08, 0.08] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.06, 0.06], rz: [-0.08, 0.08] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.06, 0.06], rz: [-0.08, 0.08] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.06, 0.06], rz: [-0.08, 0.08] }),
});

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 57, 46];
  const mouth = oralSculpt(
    (z) => {
      const s = GOAT_HEAD(Math.max(39, Math.min(65, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 57.5, tip: 63, baleen: false, skin: () => GOAT.umber, gum: GOAT.umber, palate: 0x723842, tongue: 0xbd6e78 }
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

  part('pelvis', 'root', [0, 52, -22], [-22, 34, -44], [22, 72, -4], ({ loft }) => {
    loft(GOAT_TORSO, -40, -6, shadeGoatCoat, { relief: goatRelief, maxReliefPad: 1.5 });
  });

  part('torso', 'pelvis', [0, 53, -6], [-22, 34, -18], [22, 76, 32], ({ loft, plug }) => {
    plug(GOAT_TORSO, -6, -1, 0.34, GOAT.umber, 2);
    loft(GOAT_TORSO, -6, 28, shadeGoatCoat, { relief: goatRelief, maxReliefPad: 1.6 });
  });

  // Rising alert goat neck
  part('neck_0', 'torso', [0, 55, 24], [-14, 42, 18], [14, 74, 46], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 55, z: 23, rx: 10.6, ry: 11.2 },
        { x: 0, y: 58, z: 30, rx: 9.2, ry: 9.8 },
        { x: 0, y: 61, z: 37, rx: 8.2, ry: 8.8 },
        { x: 0, y: 63, z: 42, rx: 7.4, ry: 7.8 },
      ],
      shadeGoatCoat,
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.34 }, relief: goatRelief }
    );
  });

  // Upright stub goat tail
  part('tail_0', 'pelvis', [0, 53, -38], [-6, 48, -50], [6, 68, -32], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 53, z: -36, rx: 3.4, ry: 3.2 },
        { x: 0, y: 57, z: -42, rx: 2.8, ry: 3.0 },
        { x: 0, y: 62, z: -45, rx: 1.8, ry: 2.0 },
      ],
      () => ({ color: GOAT.darkStripe, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.38 } }
    );
  });

  part('head', 'neck_0', G_HEAD_PIVOT, [-12, 50, 35], [12, 75, 68], ({ point, clear, loft, sweep }) => {
    loft(GOAT_HEAD, 40, 65, (x, y, z, v) => {
      if (Math.abs(x) <= 2 && y > 64) return { color: GOAT.cream, mat: 'fur' };
      return { color: v > 0.2 ? GOAT.umber : GOAT.chestnut, mat: 'fur' };
    });
    sweep(
      [
        { x: 0, y: 62, z: 38, rx: 6.6, ry: 6.2 },
        { x: 0, y: 62.5, z: 45, rx: 6.0, ry: 5.6 },
      ],
      () => ({ color: GOAT.umber, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: G_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: G_EYE_X,
      eyeY: G_EYE_Y,
      eyeZ: G_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: GOAT.irisDark,
      irisBrightHex: GOAT.irisBright,
      pupilHex: GOAT.pupil,
      scleraHex: GOAT.sclera,
      catchlightHex: GOAT.catchlight,
      eyelidHex: GOAT.eyelid,
      browHex: GOAT.darkStripe,
      nocturnal: false,
    });
  });

  // Jaw with signature hanging chin beard
  part('jaw', 'head', jawPivot, [-8, 45, 42], [8, 61, 66], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 57, z: 45, rx: 4.8, ry: 2.8 },
        { x: 0, y: 56.2, z: 52, rx: 3.9, ry: 2.2 },
        { x: 0, y: 55.8, z: 60, rx: 3.0, ry: 1.7 },
        { x: 0, y: 56.0, z: 63.5, rx: 2.2, ry: 1.3 },
      ],
      () => ({ color: GOAT.umber, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    // Chin beard
    sweep(
      [
        { x: 0, y: 54.5, z: 60, rx: 2.0, ry: 2.0 },
        { x: 0, y: 51, z: 61, rx: 1.8, ry: 1.8 },
        { x: 0, y: 47.5, z: 60.5, rx: 1.1, ry: 1.2 },
      ],
      () => ({ color: GOAT.beardLight, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Upswept ridged scimitar goat horns
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 4, 70, 46], [s < 0 ? -18 : 1, 66, 20], [s < 0 ? -1 : 18, 92, 52], ({ sweep }) => {
      sweep(
        [
          { x: s * 3.5, y: 70, z: 45, rx: 2.3, ry: 2.8 },
          { x: s * 5.5, y: 77, z: 39, rx: 2.0, ry: 2.4 },
          { x: s * 8.0, y: 83, z: 32, rx: 1.7, ry: 2.0 },
          { x: s * 10.5, y: 85, z: 25, rx: 1.1, ry: 1.3 },
        ],
        (x, y, z) => ({
          color: z <= 27 ? GOAT.hornTip : (((y + z) & 2) === 0 ? GOAT.hornMid : GOAT.hornBase),
          mat: 'horn',
        }),
        { capStart: true, capEnd: true }
      );
    });
  }

  // Erect alert goat ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 7;
    part(`ear_${side}`, 'head', [ex, 67, 44], [Math.min(ex, ex + s * 10) - 2, 62, 38], [Math.max(ex, ex + s * 10) + 2, 76, 50], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 67, z: 44, rx: 1.8, ry: 2.1 },
          { x: ex + s * 4.5, y: 70, z: 43, rx: 1.6, ry: 1.9 },
          { x: ex + s * 8, y: 72, z: 42.5, rx: 1.0, ry: 1.2 },
        ],
        () => ({ color: GOAT.umber, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -25, midZ: -31, kneeZ: -29, footZ: -24, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -25, midZ: -31, kneeZ: -29, footZ: -24, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 9.5;
    part(`leg_${id}_upper`, parent, [x, 45, topZ], [x - 8, 22, Math.min(topZ, midZ) - 8], [x + 8, 54, Math.max(topZ, midZ) + 8], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 49, z: topZ, rxLat: 5.0, rxMed: 4.6, rFront: 5.4, rBack: 5.6 },
            { x, y: 37, z: midZ + 1, rxLat: 4.1, rxMed: 3.8, rFront: 4.2, rBack: 4.5 },
            { x, y: 26, z: kneeZ, rxLat: 3.5, rxMed: 3.3, rFront: 3.6, rBack: 3.6 },
          ]
          : [
            { x, y: 48, z: topZ, rxLat: 5.8, rxMed: 5.0, rFront: 6.4, rBack: 6.2 },
            { x, y: 37, z: midZ + 2, rxLat: 4.4, rxMed: 3.9, rFront: 4.7, rBack: 5.1 },
            { x, y: 26, z: kneeZ, rxLat: 3.6, rxMed: 3.4, rFront: 3.8, rBack: 4.1 },
          ],
        (lx, ly, lz) => (ly >= 34 ? shadeGoatCoat(lx, ly, lz, 0) : { color: GOAT.umber, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 26, kneeZ], [x - 6, 5, Math.min(kneeZ, footZ) - 6], [x + 6, 30, Math.max(kneeZ, footZ) + 6], ({ limb }) => {
      limb(
        [
          { x, y: 27, z: kneeZ, rxLat: 3.5, rxMed: 3.3, rFront: 3.5, rBack: 3.7 },
          { x, y: 17, z: (kneeZ + footZ) * 0.5, rxLat: 3.3, rxMed: 3.1, rFront: 3.3, rBack: 3.5 },
          { x, y: 8, z: footZ, rxLat: 3.4, rxMed: 3.2, rFront: 3.5, rBack: 3.7 },
        ],
        () => ({ color: GOAT.umber, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 8, footZ], [x - 6, 0, footZ - 6], [x + 6, 11, footZ + 6], ({ hoof }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 9,
        pasternR: 3.2,
        hoofRadiusX: 3.8,
        hoofLenBack: 3.6,
        hoofLenFront: 4.4,
        hoofHeight: 4,
        pasternFwd: 0.7,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: { color: GOAT.umber, mat: 'fur' },
          coronet: { color: GOAT.hoofRim, mat: 'hoof' },
          hoofWall: { color: GOAT.hoofDark, mat: 'hoof' },
          hoofEdge: { color: GOAT.hoofRim, mat: 'hoof' },
        },
      });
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
  species: 'mountain_goat',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile,
  browHex: '#2d201a',
  lipHex: '#523624',
  backingHex: '#181414',
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '荒野山羊',
  nameEn: 'Wild Mountain Goat',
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
