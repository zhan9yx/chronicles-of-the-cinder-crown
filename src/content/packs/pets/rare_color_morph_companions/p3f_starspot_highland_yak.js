/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_starspot_highland_yak.js
 * Wave-10A W10A-03 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c9_pet_starspot_highland_yak` (星斑高原牦牛 / Starspot Highland Yak)
 * Rare dark-indigo & pearl-white star-spotted highland yak at 0.0145m/v:
 * shaggy woolLockField fleece skirt, silver-tipped swept horns, starry forehead diamond,
 * bushy ivory-tipped tail, feathered legs, cloven hooves flush at y=0, Option B lateral eyes.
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

export const ASSET_ID = 'c9_pet_starspot_highland_yak';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.0145;
const VS = VOXEL_SIZE;

const SYAK = Object.freeze({
  coatDeep: 0x262938,
  coatMid: 0x3b4157,
  starWhite: 0xeee9df,
  starSilver: 0xcbd0dc,
  skirtDark: 0x1c1e2a,
  muzzleSlate: 0x4b4a52,
  hornBase: 0x878074,
  hornTip: 0xd9d2c4,
  irisDark: 0x3b5878,
  irisBright: 0x7cb6e6,
  pupil: 0x0e1014,
  sclera: 0xe3e0d8,
  catchlight: 0xffffff,
  eyelid: 0x222532,
  hoofDark: 0x1b1b20,
  hoofEdge: 0x3d3e46,
});

function hashS(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function isStarSpot(x, y, z) {
  const s = Math.sin(z * 0.16 + x * 0.12) * Math.cos(y * 0.18 - z * 0.11);
  return s > 0.72 && y > 48;
}

function shadeStarYak(x, y, z) {
  const n = hashS(x, y, z);
  if (isStarSpot(x, y, z)) return { color: n > 0.45 ? SYAK.starWhite : SYAK.starSilver, mat: 'fur' };
  if (y < 46) return { color: n > 0.5 ? SYAK.skirtDark : SYAK.coatDeep, mat: 'fur' };
  return { color: n > 0.5 ? SYAK.coatMid : SYAK.coatDeep, mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.24, nightGlow: 0.12,
  moodTint: 'cool_sky', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#181a24', eyelidHex: '#222532' },
    mouth: { bone: 'jaw', lipHex: '#3b3a44', backingHex: '#18161e' },
    overlays: { eyeGlow01: 0.12, eyeGlowHex: '#7cb6e6' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 68, 48];
const EYE_X = 11;
const EYE_Y = 72;
const EYE_Z = 57;

function syEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#7cb6e6', eyelidHex: '#222532',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([syEyeSock('L', -1), syEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);
export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.18, sway: 0.032, lateral: 0.020,
  counter: 0.022, tailLag: 0.58, breathHz: 0.30, breath: 0.016,
  anatomicalPreset: 'heavy', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1, preset: 'heavy',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.145, 0.01]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.145, 0.01]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.145, 0.01]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.145, 0.01]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.33]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.14, 0.14], ry: [-0.20, 0.20], rz: [-1.58, 1.58] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.34], ry: [-0.32, 0.32], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.28], ry: [-0.34, 0.34], rz: [-0.14, 0.14] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  horn_L: jointLimits('horn_L', false, { rx: [-0.12, 0.12], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  horn_R: jointLimits('horn_R', false, { rx: [-0.12, 0.12], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.36, 0.36], rz: [-0.20, 0.20] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.90], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.90], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.90, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.90, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const SY_TORSO = anatomicalProfile([
  { z: -48, cy: 60.0, rx: 17.5, ryTop: 15.0, ryBot: 19.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: -32, cy: 61.5, rx: 23.8, ryTop: 19.2, ryBot: 25.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: -6, cy: 63.0, rx: 26.2, ryTop: 22.0, ryBot: 28.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: 18, cy: 65.5, rx: 26.5, ryTop: 27.0, ryBot: 27.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.34 },
  { z: 33, cy: 65.2, rx: 23.8, ryTop: 25.0, ryBot: 24.8, station: ANATOMY_STATIONS.withers_crest },
  { z: 42, cy: 64.5, rx: 17.5, ryTop: 17.2, ryBot: 19.5, station: ANATOMY_STATIONS.chest_keel },
]);

const SY_HEAD = anatomicalProfile([
  { z: 44, cy: 69.0, rx: 12.8, ryTop: 11.8, ryBot: 10.6, station: ANATOMY_STATIONS.head_cranium },
  { z: 56, cy: 68.8, rx: 12.0, ryTop: 10.8, ryBot: 9.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 65, cy: 65.0, rx: 9.2, ryTop: 7.8, ryBot: 6.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 73, cy: 62.8, rx: 7.8, ryTop: 6.0, ryBot: 5.4, station: ANATOMY_STATIONS.head_muzzle },
]);

const syRelief = (x, y, z) => woolLockField(x, y, z, { amp: 1.4, lockSize: 5.0, droop: 0.5, seed: 613 });

export function buildStarspotHighlandYakRig(ctx = {}) {
  const jawPivot = [0, 61, 50];
  const mouth = oralSculpt(
    (z) => {
      const s = SY_HEAD(Math.max(44, Math.min(73, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 62.0, tip: 71, baleen: false, skin: () => SYAK.muzzleSlate, gum: 0x423a46, palate: 0x733a44, tongue: 0xa66270 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 60, -28], [-32, 26, -54], [32, 92, -2], ({ loft }) => {
    loft(SY_TORSO, -48, -6, shadeStarYak, { relief: syRelief, maxReliefPad: 2.1 });
  });

  part('torso', 'pelvis', [0, 63, -6], [-33, 26, -20], [33, 98, 48], ({ loft, plug }) => {
    plug(SY_TORSO, -6, -1, 0.28, SYAK.coatDeep, 2);
    loft(SY_TORSO, -6, 42, shadeStarYak, { relief: syRelief, maxReliefPad: 2.1 });
  });

  part('neck_0', 'torso', [0, 65, 34], [-20, 40, 24], [20, 88, 54], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 65, z: 32, rx: 16.8, ry: 17.8 },
        { x: 0, y: 67, z: 42, rx: 14.5, ry: 15.2 },
        { x: 0, y: 68.5, z: 50, rx: 12.6, ry: 13.0 },
      ],
      (x, y, z) => shadeStarYak(x, y, z),
      { startCollar: { length: 5, bendRad: 0.30 }, endCollar: { length: 4, bendRad: 0.28 }, relief: syRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 62, -46], [-10, 22, -68], [10, 68, -42], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 62, z: -45, rx: 4.2, ry: 4.0 },
        { x: 0, y: 49, z: -55, rx: 6.0, ry: 5.6 },
        { x: 0, y: 34, z: -58, rx: 6.8, ry: 6.2 },
        { x: 0, y: 24, z: -57, rx: 4.2, ry: 4.0 },
      ],
      (_x, y) => ({ color: y < 38 ? SYAK.starWhite : SYAK.coatDeep, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.30 }, relief: syRelief }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-17, 52, 40], [17, 86, 78], ({ point, clear, loft, sweep }) => {
    loft(SY_HEAD, 44, 73, (x, y, z) => {
      if (z >= 68) return { color: SYAK.muzzleSlate, mat: 'hide' };
      if (Math.abs(x) <= 3 && y >= 72 && z <= 64) return { color: SYAK.starWhite, mat: 'fur' };
      return { color: SYAK.coatMid, mat: 'fur' };
    });
    sweep(
      [
        { x: 0, y: 78, z: 52, rx: 9.8, ry: 4.0 },
        { x: 0, y: 76.5, z: 59, rx: 8.4, ry: 3.2 },
      ],
      () => ({ color: SYAK.starSilver, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: SYAK.irisDark, irisBrightHex: SYAK.irisBright,
      pupilHex: SYAK.pupil, scleraHex: SYAK.sclera, catchlightHex: SYAK.catchlight,
      eyelidHex: SYAK.eyelid, browHex: SYAK.coatDeep, nocturnal: false,
    });
    // Symmetric +Z specular eye highlights aligned to lodStep:2 bins (head lo=[-17,52,40])
    // L: x=[-11,-10] (lx=6..7, bin 3), R: x=[9,10] (lx=26..27, bin 13), y=[72,73] (bin 10), z=[58,62]
    for (const [ex0, ex1] of [[-11, -10], [9, 10]]) {
      for (let z = 58; z <= 62; z += 1) {
        for (let x = ex0; x <= ex1; x += 1) {
          point(x, 70, z, SYAK.irisBright, 'eye_cornea');
          point(x, 71, z, SYAK.irisBright, 'eye_cornea');
          point(x, 72, z, SYAK.catchlight, 'eye_cornea');
          point(x, 73, z, SYAK.catchlight, 'eye_cornea');
        }
      }
      for (let x = ex0; x <= ex1; x += 1) {
        point(x, 72, 57, SYAK.pupil, 'eye_cornea');
        point(x, 73, 57, SYAK.pupil, 'eye_cornea');
      }
    }
  });

  part('jaw', 'head', jawPivot, [-10, 53, 46], [10, 65, 73], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 61, z: 49, rx: 6.8, ry: 3.5 },
        { x: 0, y: 60.4, z: 60, rx: 5.8, ry: 2.8 },
        { x: 0, y: 60.0, z: 69, rx: 4.5, ry: 2.2 },
      ],
      () => ({ color: SYAK.muzzleSlate, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 8, 78, 50], [s < 0 ? -34 : 4, 72, 42], [s < 0 ? -4 : 34, 102, 62], ({ sweep }) => {
      sweep(
        [
          { x: s * 8, y: 78, z: 50, rx: 3.1, ry: 2.9 },
          { x: s * 16, y: 79, z: 51, rx: 2.6, ry: 2.4 },
          { x: s * 25, y: 84, z: 53, rx: 2.0, ry: 1.9 },
          { x: s * 28, y: 92, z: 56, rx: 1.4, ry: 1.4 },
          { x: s * 26, y: 98, z: 58, rx: 1.0, ry: 1.0 },
        ],
        (_x, y) => ({ color: y >= 88 ? SYAK.hornTip : SYAK.hornBase, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 11;
    part(`ear_${side}`, 'head', [ex, 72, 48], [Math.min(ex, ex + s * 11) - 3, 64, 42], [Math.max(ex, ex + s * 11) + 3, 78, 56], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 72, z: 48, rx: 2.6, ry: 2.6 },
          { x: ex + s * 5, y: 70.5, z: 48, rx: 2.2, ry: 2.3 },
          { x: ex + s * 9, y: 69, z: 49, rx: 1.5, ry: 1.5 },
        ],
        () => ({ color: SYAK.coatDeep, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 24, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 24, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -32, midZ: -39, kneeZ: -36, footZ: -32, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -32, midZ: -39, kneeZ: -36, footZ: -32, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 16;
    part(`leg_${id}_upper`, parent, [x, 49, topZ], [x - 13, 24, Math.min(topZ, midZ) - 13], [x + 13, 64, Math.max(topZ, midZ) + 13], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 55, z: topZ, rxLat: 9.0, rxMed: 8.2, rFront: 9.2, rBack: 9.4 },
            { x, y: 40, z: midZ + 1, rxLat: 7.0, rxMed: 6.4, rFront: 7.2, rBack: 7.4 },
            { x, y: 27, z: kneeZ, rxLat: 5.5, rxMed: 5.1, rFront: 5.7, rBack: 5.7 },
          ]
          : [
            { x, y: 54, z: topZ, rxLat: 9.5, rxMed: 8.5, rFront: 9.7, rBack: 9.5 },
            { x, y: 40, z: midZ + 2, rxLat: 7.4, rxMed: 6.6, rFront: 7.6, rBack: 7.8 },
            { x, y: 27, z: kneeZ, rxLat: 5.7, rxMed: 5.2, rFront: 5.9, rBack: 6.1 },
          ],
        (lx, ly, lz) => shadeStarYak(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 27, kneeZ], [x - 9, 6, Math.min(kneeZ, footZ) - 9], [x + 9, 31, Math.max(kneeZ, footZ) + 9], ({ limb }) => {
      limb(
        [
          { x, y: 28, z: kneeZ, rxLat: 5.3, rxMed: 5.0, rFront: 5.5, rBack: 5.7 },
          { x, y: 18, z: (kneeZ + footZ) * 0.5, rxLat: 4.8, rxMed: 4.6, rFront: 5.0, rBack: 5.2 },
          { x, y: 10, z: footZ, rxLat: 5.0, rxMed: 4.8, rFront: 5.2, rBack: 5.4 },
        ],
        (_lx, ly) => ({ color: ly < 16 ? SYAK.starWhite : SYAK.coatDeep, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 9, 0, footZ - 9], [x + 9, 14, footZ + 9], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.7, hoofRadiusX: 5.6,
        hoofLenBack: 5.2, hoofLenFront: 6.3, hoofHeight: 5, pasternFwd: 0.9,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: {
          pastern: { color: SYAK.starWhite, mat: 'fur' },
          coronet: { color: SYAK.hoofEdge, mat: 'hoof' },
          hoofWall: { color: SYAK.hoofDark, mat: 'hoof' },
          hoofEdge: { color: SYAK.hoofEdge, mat: 'hoof' },
        },
      });
    });
  }

  const h = rigH.complete();
  h.eyeSockets = sockets;
  h.expressionSpec = EXPRESSION_SPEC;
  return h;
}

export function buildVisual(ctx = {}) {
  return buildStarspotHighlandYakRig(ctx);
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export function createInstance(overrides = {}) {
  return { id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VS, ...overrides };
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '星斑高原牦牛', nameEn: 'Starspot Highland Yak',
  category: 'pet', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
