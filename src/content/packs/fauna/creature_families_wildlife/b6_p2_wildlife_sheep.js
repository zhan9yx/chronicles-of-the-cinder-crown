/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_sheep.js
 * Wave-9B W9B-01 | Seat session2 | Quadruped Anatomy V2
 *
 * Asset: `c4_wildlife_sheep`
 * Pack: `pack_fauna_creature_families_wildlife`
 * Name: 荒野绵羊 / Meadow Wildlife Sheep
 *
 * Distinct polled meadow ewe silhouette with warm oatmeal-beige fleece locks,
 * slate-brown muzzle & lower shins, compact rounded ears, >=7v articulated
 * limbs, cloven hooves flush at y=0, and Option B lateral amber eyes at 0.011m/v.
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
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c4_wildlife_sheep';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.011;
export const RANKS = Object.freeze(['adult']);
export const FORMS = Object.freeze(['base', 'curled_fleece']);
export const REGIONALS = Object.freeze([null, 'deep_fleece']);

function hashMeadow(x, y, z) {
  let k = (Math.imul(x, 2246822519) + Math.imul(y, 3266489917) + Math.imul(z, 668265263)) | 0;
  k = Math.imul(k ^ (k >>> 15), 2246822519);
  return ((k ^ (k >>> 13)) >>> 0) / 4294967296;
}

const EWE_COLORS = Object.freeze({
  woolSun: 0xf0e9d6,
  woolWarm: 0xded3ba,
  woolOat: 0xcabca0,
  woolUmber: 0xa6967a,
  woolBelly: 0x83745c,
  underCore: 0xb1a288,
  skinDark: 0x3b3532,
  skinMid: 0x524944,
  skinLight: 0x6b6058,
  snoutPad: 0x2a2524,
  throat: 0x361e26,
  palate: 0x7b3a46,
  tongue: 0xc06d7a,
  irisDark: 0x8a6428,
  irisBright: 0xcea044,
  pupil: 0x101114,
  sclera: 0xd8d0c2,
  catchlight: 0xf4f8ff,
  eyelid: 0x36302d,
  hoofDark: 0x222024,
  hoofEdge: 0x3d393f,
  coronet: 0x504b4a,
});

function shadeMeadowFleece(x, y, z, v = 0, _u = 0, info = null) {
  const r = hashMeadow(x >> 1, y >> 1, z >> 1);
  const t = info?.tuftVal ?? 0;
  let c = EWE_COLORS.woolWarm;
  if (v < -0.5) c = r > 0.5 ? EWE_COLORS.woolUmber : EWE_COLORS.woolBelly;
  else if (t > 0.32 || (v > 0.52 && r > 0.45)) c = EWE_COLORS.woolSun;
  else if (t < -0.32 || r < 0.28) c = EWE_COLORS.woolUmber;
  else if (r < 0.62) c = EWE_COLORS.woolOat;
  return { color: c, mat: 'wool' };
}

function shadeEweFace(x, y, z) {
  const r = hashMeadow(x, y, z);
  const c = r > 0.72 ? EWE_COLORS.skinLight : (r > 0.3 ? EWE_COLORS.skinMid : EWE_COLORS.skinDark);
  return { color: c, mat: 'fur' };
}

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.32,
  nightGlow: 0.08,
  moodTint: 'amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const EWE_HEAD_PIVOT = [0, 58, 39];
const EWE_EYE_X = 8;
const EWE_EYE_Y = 62;
const EWE_EYE_Z = 48;

function mkSocket(side, s) {
  const m = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = s * (EWE_EYE_X - 1);
  const ox = s * EWE_EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), EWE_HEAD_PIVOT[0]), m(EWE_EYE_Y - 1, EWE_HEAD_PIVOT[1]), m(EWE_EYE_Z - 2, EWE_HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, EWE_HEAD_PIVOT[0]), m(EWE_EYE_Y + 2, EWE_HEAD_PIVOT[1]), m(EWE_EYE_Z + 3, EWE_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, EWE_HEAD_PIVOT[0]), m(EWE_EYE_Y + 0.5, EWE_HEAD_PIVOT[1]), m(EWE_EYE_Z + 0.5, EWE_HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#cea044',
    eyelidHex: '#36302d',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([mkSocket('L', -1), mkSocket('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);
export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'backstep', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.82,
  sway: 0.04,
  lateral: 0.028,
  counter: 0.036,
  tailLag: 0.42,
  breathHz: 0.48,
  breath: 0.011,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
});

const FIT_AXES = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.088, 0.02]), ...FIT_AXES }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.088, 0.02]), ...FIT_AXES }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.088, 0.02]), ...FIT_AXES }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.088, 0.02]), ...FIT_AXES }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.03, 0.24]), ...FIT_AXES }),
  ]),
});

const EWE_TORSO = anatomicalProfile([
  { z: -40, cy: 48.0, rx: 9.5, ryTop: 8.5, ryBot: 9.0, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.2 },
  { z: -27, cy: 49.0, rx: 17.8, ryTop: 14.5, ryBot: 15.2, station: ANATOMY_STATIONS.wool_fleece, flankFlat: 0.35 },
  { z: -8, cy: 49.6, rx: 20.6, ryTop: 16.5, ryBot: 18.0, station: ANATOMY_STATIONS.wool_fleece, flankFlat: 0.45 },
  { z: 10, cy: 50.2, rx: 20.2, ryTop: 17.2, ryBot: 18.2, station: ANATOMY_STATIONS.deep_ribcage, dorsalKeel: 0.16, flankFlat: 0.48 },
  { z: 24, cy: 51.0, rx: 17.2, ryTop: 16.5, ryBot: 16.0, station: ANATOMY_STATIONS.withers_crest, ventralKeel: 0.15 },
  { z: 32, cy: 51.5, rx: 12.6, ryTop: 12.0, ryBot: 12.4, station: ANATOMY_STATIONS.chest_keel },
]);

const EWE_HEAD = anatomicalProfile([
  { z: 37, cy: 59.0, rx: 9.6, ryTop: 8.8, ryBot: 8.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 47, cy: 59.2, rx: 8.6, ryTop: 7.8, ryBot: 6.6, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.4 },
  { z: 55, cy: 57.0, rx: 6.4, ryTop: 5.5, ryBot: 5.0, station: ANATOMY_STATIONS.head_muzzle },
  { z: 62, cy: 55.4, rx: 4.6, ryTop: 4.0, ryBot: 3.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const eweWool = (x, y, z) => woolLockField(x, y, z, { amp: 1.9, lockSize: 4.8, droop: 0.65, seed: 29 });

const EWE_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58], bend: 0.14 }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58], bend: 0.14 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.3, 0.36], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.42 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.56], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.48 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.55 }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.56], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.48 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.55 }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.56], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.48 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.55 }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.56], ry: [-0.12, 0.12], rz: [-0.14, 0.14], bend: 0.48 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.55 }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 0.36 }),
});

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 53, 44];
  const mouth = oralSculpt(
    (z) => {
      const s = EWE_HEAD(Math.max(37, Math.min(62, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    {
      hinge: jawPivot,
      lip: () => 53.5,
      tip: 60,
      baleen: false,
      skin: (x, y, z) => shadeEweFace(x, y, z).color,
      gum: EWE_COLORS.skinDark,
      palate: EWE_COLORS.palate,
      tongue: EWE_COLORS.tongue,
    }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: EWE_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 48, -22], [-25, 25, -44], [25, 72, -4], ({ loft }) => {
    loft(EWE_TORSO, -40, -6, shadeMeadowFleece, { relief: eweWool, maxReliefPad: 2.8 });
  });

  part('torso', 'pelvis', [0, 49, -6], [-26, 25, -18], [26, 74, 34], ({ loft, plug }) => {
    plug(EWE_TORSO, -6, -1, 0.34, EWE_COLORS.underCore, 2);
    loft(EWE_TORSO, -6, 31, shadeMeadowFleece, { relief: eweWool, maxReliefPad: 3.0 });
  });

  part('neck_0', 'torso', [0, 52, 24], [-18, 36, 16], [18, 72, 46], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 51, z: 23, rx: 12.6, ry: 12.0 },
        { x: 0, y: 54, z: 30, rx: 11.2, ry: 10.6 },
        { x: 0, y: 57, z: 37, rx: 9.8, ry: 9.4 },
        { x: 0, y: 59, z: 42, rx: 8.8, ry: 8.4 },
      ],
      (x, y, z) => shadeMeadowFleece(x, y, z, (y - 51) / 12),
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.36 }, relief: eweWool, maxReliefPad: 2.4 }
    );
  });

  part('tail_0', 'pelvis', [0, 47, -37], [-9, 32, -52], [9, 55, -30], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 48, z: -34, rx: 4.8, ry: 4.4 },
        { x: 0, y: 43, z: -42, rx: 5.4, ry: 4.8 },
        { x: 0, y: 36, z: -45, rx: 4.2, ry: 4.6 },
      ],
      (x, y, z) => shadeMeadowFleece(x, y, z, -0.1),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.4 }, relief: eweWool, maxReliefPad: 1.8 }
    );
  });

  part('head', 'neck_0', EWE_HEAD_PIVOT, [-13, 46, 33], [13, 73, 65], ({ point, clear, loft, sweep }) => {
    loft(EWE_HEAD, 38, 62, (x, y, z, v) => (z <= 45 && y >= 62 ? shadeMeadowFleece(x, y, z, v) : shadeEweFace(x, y, z)), { maxReliefPad: 1.4 });
    sweep(
      [
        { x: 0, y: 58, z: 36, rx: 7.4, ry: 6.8 },
        { x: 0, y: 58.5, z: 43, rx: 6.6, ry: 6.2 },
      ],
      () => ({ color: EWE_COLORS.skinDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    sweep(
      [
        { x: 0, y: 56.2, z: 60, rx: 3.8, ry: 2.6 },
        { x: 0, y: 55.8, z: 62.5, rx: 3.0, ry: 2.0 },
      ],
      () => ({ color: EWE_COLORS.snoutPad, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: EWE_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: EWE_EYE_X,
      eyeY: EWE_EYE_Y,
      eyeZ: EWE_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: EWE_COLORS.irisDark,
      irisBrightHex: EWE_COLORS.irisBright,
      pupilHex: EWE_COLORS.pupil,
      scleraHex: EWE_COLORS.sclera,
      catchlightHex: EWE_COLORS.catchlight,
      eyelidHex: EWE_COLORS.eyelid,
      browHex: EWE_COLORS.skinMid,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-9, 47, 40], [9, 57, 62], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 53, z: 43, rx: 5.4, ry: 3.0 },
        { x: 0, y: 52.4, z: 50, rx: 4.4, ry: 2.4 },
        { x: 0, y: 52.0, z: 57, rx: 3.4, ry: 1.8 },
        { x: 0, y: 52.2, z: 60.5, rx: 2.5, ry: 1.4 },
      ],
      shadeEweFace,
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 8;
    part(`ear_${side}`, 'head', [ex, 62, 42], [Math.min(ex, ex + s * 10) - 3, 55, 36], [Math.max(ex, ex + s * 10) + 3, 66, 48], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 62, z: 42, rx: 2.1, ry: 2.3 },
          { x: ex + s * 4.5, y: 60.5, z: 41.5, rx: 2.0, ry: 2.0 },
          { x: ex + s * 8, y: 59, z: 42, rx: 1.4, ry: 1.3 },
        ],
        shadeEweFace,
        { capStart: true, capEnd: true }
      );
    });
  }

  const legSpecs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 17, midZ: 14, kneeZ: 15, footZ: 16, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 17, midZ: 14, kneeZ: 15, footZ: 16, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -25, midZ: -30, kneeZ: -29, footZ: -25, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -25, midZ: -30, kneeZ: -29, footZ: -25, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legSpecs) {
    const x = s * 11;
    part(`leg_${id}_upper`, parent, [x, 41, topZ], [x - 9, 20, Math.min(topZ, midZ) - 9], [x + 9, 50, Math.max(topZ, midZ) + 9], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 45, z: topZ, rxLat: 5.8, rxMed: 5.4, rFront: 6.0, rBack: 6.2 },
            { x, y: 34, z: midZ + 1, rxLat: 4.8, rxMed: 4.4, rFront: 4.8, rBack: 5.0 },
            { x, y: 24, z: kneeZ, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.0 },
          ]
          : [
            { x, y: 44, z: topZ, rxLat: 6.6, rxMed: 5.8, rFront: 7.0, rBack: 6.8 },
            { x, y: 34, z: midZ + 2, rxLat: 5.0, rxMed: 4.4, rFront: 5.2, rBack: 5.6 },
            { x, y: 24, z: kneeZ, rxLat: 4.1, rxMed: 3.8, rFront: 4.2, rBack: 4.5 },
          ],
        (lx, ly, lz) => (ly >= 32 ? shadeMeadowFleece(lx, ly, lz, -0.25) : shadeEweFace(lx, ly, lz)),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 24, kneeZ], [x - 7, 5, Math.min(kneeZ, footZ) - 7], [x + 7, 28, Math.max(kneeZ, footZ) + 7], ({ limb }) => {
      limb(
        [
          { x, y: 25, z: kneeZ, rxLat: 4.0, rxMed: 3.8, rFront: 4.0, rBack: 4.2 },
          { x, y: 16, z: (kneeZ + footZ) * 0.5, rxLat: 3.8, rxMed: 3.6, rFront: 3.8, rBack: 4.0 },
          { x, y: 8, z: footZ, rxLat: 3.9, rxMed: 3.7, rFront: 3.9, rBack: 4.1 },
        ],
        shadeEweFace,
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 8, footZ], [x - 7, 0, footZ - 7], [x + 7, 11, footZ + 9], ({ hoof, clear }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 9,
        pasternR: 3.5,
        hoofRadiusX: 4.3,
        hoofLenBack: 4.0,
        hoofLenFront: 5.2,
        hoofHeight: 5,
        pasternFwd: 1.1,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: EWE_COLORS.skinDark,
          coronet: EWE_COLORS.coronet,
          hoofRim: EWE_COLORS.hoofEdge,
          hoofMid: 0x2f2c32,
          hoofDark: EWE_COLORS.hoofDark,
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
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    packId: PACK_ID,
    contractVersion: CONTRACT_VERSION,
    voxelSizeMeters: VOXEL_SIZE,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    ...overrides,
  });
}

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'bovidae',
  species: 'meadow_sheep',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile,
  browHex: '#524944',
  lipHex: '#3b3532',
  backingHex: '#181414',
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '荒野绵羊',
  nameEn: 'Meadow Wildlife Sheep',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'medium_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'wildlife', 'sheep', 'meadow', 'ungulate']),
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
