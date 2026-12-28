/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_highland_pack_yak.js
 * Wave-10A W10A-02 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c6_mnt_highland_pack_yak` (高原驮牦牛 / Highland Pack Yak)
 * Shaggy dark espresso-mahogany highland yak at 0.016m/v: deep wool skirt relief
 * (`woolLockField`), pronounced shoulder hump, broad outward-upward swept horns,
 * bushy draped tail, sturdy feathered legs, cloven hooves flush at y=0, and Option B lateral eyes.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  woolLockField,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c6_mnt_highland_pack_yak';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.016;
const VS = VOXEL_SIZE;

const YAK = Object.freeze({
  coatDark: 0x2a201b,
  coatMid: 0x3f2e24,
  coatWarm: 0x573f2f,
  skirtDeep: 0x1e1713,
  muzzleGrey: 0x4c4540,
  hornBase: 0x8f7e64,
  hornMid: 0xbda98a,
  hornTip: 0x292522,
  irisDark: 0x4a2f18,
  irisBright: 0x9c6e38,
  pupil: 0x101012,
  sclera: 0xd9d2c5,
  catchlight: 0xf4f8ff,
  eyelid: 0x231b17,
  hoofDark: 0x1a1817,
  hoofEdge: 0x39342f,
});

function hashYak(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeYak(x, y, z, v = 0) {
  const n = hashYak(x, y, z);
  if (y < 48) return { color: n > 0.45 ? YAK.skirtDeep : YAK.coatDark, mat: 'fur' };
  if (v > 0.25 && y > 78) return { color: n > 0.4 ? YAK.coatWarm : YAK.coatMid, mat: 'fur' };
  return { color: n > 0.5 ? YAK.coatMid : YAK.coatDark, mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.22, nightGlow: 0.08,
  moodTint: 'steady_amber', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1a1512', eyelidHex: '#3f2e24' },
    mouth: { bone: 'jaw', lipHex: '#332720', backingHex: '#1a1310' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#9c6e38' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 70, 50];
const EYE_X = 12;
const EYE_Y = 74;
const EYE_Z = 59;

function yakEyeSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VS * 10000) / 10000;
  const cx = s * (EYE_X - 1);
  const ox = s * EYE_X;
  return Object.freeze({
    side, bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), HEAD_PIVOT[0]), m(EYE_Y - 1, HEAD_PIVOT[1]), m(EYE_Z - 2, HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, HEAD_PIVOT[0]), m(EYE_Y + 2, HEAD_PIVOT[1]), m(EYE_Z + 3, HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, HEAD_PIVOT[0]), m(EYE_Y + 0.5, HEAD_PIVOT[1]), m(EYE_Z + 0.5, HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#9c6e38', eyelidHex: '#231b17',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([yakEyeSock('L', -1), yakEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'graze', 'attack', 'attack_charge', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.18, sway: 0.044, lateral: 0.028,
  counter: 0.026, tailLag: 0.70, breathHz: 0.28, breath: 0.017,
  anatomicalPreset: 'heavy', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1, preset: 'heavy',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.05, 0.34]), ...UP }),
  ]),
});

const JOINT_LIMITS = Object.freeze({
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

const YAK_TORSO = anatomicalProfile([
  { z: -50, cy: 62.0, rx: 18.0, ryTop: 15.5, ryBot: 20.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: -34, cy: 63.0, rx: 25.0, ryTop: 20.0, ryBot: 26.5, station: ANATOMY_STATIONS.wool_fleece },
  { z: -8, cy: 64.5, rx: 27.5, ryTop: 23.0, ryBot: 30.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: 18, cy: 67.5, rx: 28.0, ryTop: 29.0, ryBot: 28.5, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.36 },
  { z: 34, cy: 67.0, rx: 25.0, ryTop: 27.0, ryBot: 26.5, station: ANATOMY_STATIONS.withers_crest },
  { z: 44, cy: 66.0, rx: 18.8, ryTop: 18.5, ryBot: 21.0, station: ANATOMY_STATIONS.chest_keel },
]);

const YAK_HEAD = anatomicalProfile([
  { z: 46, cy: 71.0, rx: 13.8, ryTop: 12.6, ryBot: 11.4, station: ANATOMY_STATIONS.head_cranium },
  { z: 58, cy: 70.5, rx: 12.8, ryTop: 11.5, ryBot: 9.8, station: ANATOMY_STATIONS.head_cranium },
  { z: 68, cy: 66.5, rx: 9.8, ryTop: 8.2, ryBot: 7.4, station: ANATOMY_STATIONS.head_muzzle },
  { z: 76, cy: 64.2, rx: 8.2, ryTop: 6.4, ryBot: 5.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const yakRelief = (x, y, z) => woolLockField(x, y, z, { amp: 1.5, lockSize: 5.2, droop: 0.55, seed: 419 });

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 63, 52];
  const mouth = oralSculpt(
    (z) => {
      const s = YAK_HEAD(Math.max(46, Math.min(76, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 63.5, tip: 74, baleen: false, skin: () => YAK.muzzleGrey, gum: 0x473832, palate: 0x733a40, tongue: 0xa6626a }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 62, -30], [-34, 28, -58], [34, 96, -2], ({ loft }) => {
    loft(YAK_TORSO, -50, -8, shadeYak, { relief: yakRelief, maxReliefPad: 2.2 });
  });

  part('torso', 'pelvis', [0, 65, -8], [-35, 28, -22], [35, 102, 50], ({ loft, plug }) => {
    plug(YAK_TORSO, -8, -1, 0.28, YAK.coatDark, 2);
    loft(YAK_TORSO, -8, 44, shadeYak, { relief: yakRelief, maxReliefPad: 2.2 });
  });

  part('neck_0', 'torso', [0, 67, 36], [-22, 42, 26], [22, 92, 56], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 67, z: 34, rx: 18.0, ry: 19.0 },
        { x: 0, y: 69, z: 44, rx: 15.6, ry: 16.4 },
        { x: 0, y: 70.5, z: 52, rx: 13.4, ry: 14.0 },
      ],
      (x, y, z) => shadeYak(x, y, z, 0.1),
      { startCollar: { length: 6, bendRad: 0.30 }, endCollar: { length: 4, bendRad: 0.28 }, relief: yakRelief }
    );
  });

  // Heavy horse-like bushy yak tail
  part('tail_0', 'pelvis', [0, 64, -48], [-11, 20, -70], [11, 70, -44], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 64, z: -47, rx: 4.5, ry: 4.2 },
        { x: 0, y: 50, z: -57, rx: 6.4, ry: 6.0 },
        { x: 0, y: 34, z: -61, rx: 7.2, ry: 6.6 },
        { x: 0, y: 24, z: -60, rx: 4.6, ry: 4.4 },
      ],
      (tx, ty, tz) => shadeYak(tx, ty, tz, -0.2),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.32 }, relief: yakRelief }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-18, 54, 42], [18, 90, 82], ({ point, clear, loft, sweep }) => {
    loft(YAK_HEAD, 46, 76, (x, y, z) => {
      if (z >= 70) return { color: YAK.muzzleGrey, mat: 'hide' };
      return { color: y > 76 ? YAK.coatWarm : YAK.coatDark, mat: 'fur' };
    }, { relief: (x, y, z) => z < 66 ? yakRelief(x, y, z) * 0.5 : 0, maxReliefPad: 1.4 });
    // Shaggy forehead tuft
    sweep(
      [
        { x: 0, y: 80, z: 54, rx: 10.5, ry: 4.5 },
        { x: 0, y: 78.5, z: 62, rx: 9.2, ry: 3.6 },
      ],
      () => ({ color: YAK.coatDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: YAK.irisDark, irisBrightHex: YAK.irisBright,
      pupilHex: YAK.pupil, scleraHex: YAK.sclera, catchlightHex: YAK.catchlight,
      eyelidHex: YAK.eyelid, browHex: YAK.coatDark, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-11, 55, 48], [11, 67, 76], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 63, z: 51, rx: 7.4, ry: 3.8 },
        { x: 0, y: 62.2, z: 62, rx: 6.2, ry: 3.0 },
        { x: 0, y: 61.8, z: 72, rx: 4.8, ry: 2.4 },
      ],
      () => ({ color: YAK.muzzleGrey, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 9, 80, 52], [s < 0 ? -38 : 4, 74, 42], [s < 0 ? -4 : 38, 106, 66], ({ sweep }) => {
      sweep(
        [
          { x: s * 8, y: 80, z: 52, rx: 3.4, ry: 3.2 },
          { x: s * 18, y: 81, z: 53, rx: 2.9, ry: 2.7 },
          { x: s * 28, y: 86, z: 55, rx: 2.2, ry: 2.1 },
          { x: s * 32, y: 94, z: 58, rx: 1.5, ry: 1.5 },
          { x: s * 30, y: 101, z: 60, rx: 1.0, ry: 1.0 },
        ],
        (_x, y) => ({ color: y >= 97 ? YAK.hornTip : (y >= 88 ? YAK.hornMid : YAK.hornBase), mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 12;
    part(`ear_${side}`, 'head', [ex, 74, 50], [Math.min(ex, ex + s * 12) - 3, 66, 44], [Math.max(ex, ex + s * 12) + 3, 80, 58], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 74, z: 50, rx: 2.8, ry: 2.8 },
          { x: ex + s * 5.5, y: 72.5, z: 50, rx: 2.4, ry: 2.5 },
          { x: ex + s * 9.5, y: 70.5, z: 51, rx: 1.6, ry: 1.6 },
        ],
        () => ({ color: YAK.coatDark, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 25, midZ: 21, kneeZ: 22, footZ: 23, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 25, midZ: 21, kneeZ: 22, footZ: 23, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -34, midZ: -41, kneeZ: -38, footZ: -34, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -34, midZ: -41, kneeZ: -38, footZ: -34, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 17;
    part(`leg_${id}_upper`, parent, [x, 50, topZ], [x - 14, 24, Math.min(topZ, midZ) - 14], [x + 14, 66, Math.max(topZ, midZ) + 14], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 57, z: topZ, rxLat: 9.6, rxMed: 8.6, rFront: 9.8, rBack: 10.0 },
            { x, y: 41, z: midZ + 1, rxLat: 7.4, rxMed: 6.8, rFront: 7.6, rBack: 7.8 },
            { x, y: 28, z: kneeZ, rxLat: 5.8, rxMed: 5.4, rFront: 6.0, rBack: 6.0 },
          ]
          : [
            { x, y: 56, z: topZ, rxLat: 10.0, rxMed: 9.0, rFront: 10.2, rBack: 10.0 },
            { x, y: 41, z: midZ + 2, rxLat: 7.8, rxMed: 7.0, rFront: 8.0, rBack: 8.2 },
            { x, y: 28, z: kneeZ, rxLat: 6.0, rxMed: 5.5, rFront: 6.2, rBack: 6.4 },
          ],
        (lx, ly, lz) => shadeYak(lx, ly, lz, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 28, kneeZ], [x - 10, 6, Math.min(kneeZ, footZ) - 10], [x + 10, 32, Math.max(kneeZ, footZ) + 10], ({ limb }) => {
      limb(
        [
          { x, y: 29, z: kneeZ, rxLat: 5.6, rxMed: 5.2, rFront: 5.8, rBack: 6.0 },
          { x, y: 19, z: (kneeZ + footZ) * 0.5, rxLat: 5.1, rxMed: 4.8, rFront: 5.3, rBack: 5.6 },
          { x, y: 10, z: footZ, rxLat: 5.2, rxMed: 5.0, rFront: 5.4, rBack: 5.6 },
        ],
        (_lx, ly) => ({ color: ly > 18 ? YAK.coatDark : YAK.skirtDeep, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 10, 0, footZ - 10], [x + 10, 14, footZ + 12], ({ hoof, clear }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.8, hoofRadiusX: 6.1,
        hoofLenBack: 5.5, hoofLenFront: 7.0, hoofHeight: 6, pasternFwd: 1.3,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: {
          pastern: YAK.skirtDeep,
          coronet: 0x594e45,
          hoofRim: YAK.hoofEdge,
          hoofMid: 0x2b2724,
          hoofDark: YAK.hoofDark,
          fetlockHair: YAK.coatDark,
        },
      });
      // Distinct cloven front cleft between yak toes
      for (let cy = 0; cy <= 4; cy++) {
        clear(x, cy, footZ + 6);
        clear(x, cy, footZ + 7);
        clear(x, cy, footZ + 8);
      }
    });
  }

  const h = rigH.complete();
  const sMid = YAK_TORSO(-4);
  const rootObj = h.object3D ?? h.root;
  const mountSaddleSocket = Object.freeze({
    anchorLocal: Object.freeze([0, +((sMid.cy + sMid.ryTop) * VS).toFixed(4), +(-4 * VS + (rootObj?.position?.z ?? 0)).toFixed(4)]),
    backLengthM: +(28 * VS).toFixed(4),
    torsoWidthM: +(sMid.rx * 2 * VS).toFixed(4),
    girthHeightM: +((sMid.ryTop + sMid.ryBot) * VS).toFixed(4),
    mountClass: 'yak',
    humpType: 'shoulder_hump',
    bone: 'torso',
  });
  if (rootObj) {
    rootObj.userData = { ...(rootObj.userData ?? {}), mountSaddleSocket };
  }
  h.mountSaddleSocket = mountSaddleSocket;
  h.eyeSockets = sockets;
  h.expressionSpec = EXPRESSION_SPEC;
  return h;
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export function createInstance(overrides = {}) {
  return { id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VS, ...overrides };
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '高原驮牦牛', nameEn: 'Highland Pack Yak',
  category: 'mount', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
