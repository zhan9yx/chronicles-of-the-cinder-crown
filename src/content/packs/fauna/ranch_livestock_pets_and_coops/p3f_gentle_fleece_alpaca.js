/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_gentle_fleece_alpaca.js
 * Wave-10A W10A-04 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c8_rnch_gentle_fleece_alpaca` (温顺绵绒羊驼 / Gentle Fleece Alpaca)
 * Fluffy cream-ivory alpaca at 0.013m/v: tall straight woolly neck, round puffball
 * forehead tuft, plush woolLockField fleece body, tiny alert pointed ears, soft dark
 * muzzle pad, padded cloven toes flush at y=0, and Option B lateral dark eyes.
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

export const ASSET_ID = 'c8_rnch_gentle_fleece_alpaca';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.013;
const VS = VOXEL_SIZE;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['graze', 'hum_alert', 'herd_cluster']);

const ALP = Object.freeze({
  fleeceHi: 0xf7f0e2,
  fleeceMid: 0xe6dac4,
  fleeceWarm: 0xd4c2a3,
  muzzleTan: 0xc2ab8e,
  noseDark: 0x3b3430,
  irisDark: 0x2e2116,
  irisBright: 0x6b4b2e,
  pupil: 0x0d0d10,
  sclera: 0xeae5dc,
  catchlight: 0xffffff,
  eyelid: 0x3b312a,
  padDark: 0x2e2a26,
});

function hashA(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeAlpaca(x, y, z) {
  const n = hashA(x, y, z);
  return { color: n > 0.55 ? ALP.fleeceHi : (n > 0.2 ? ALP.fleeceMid : ALP.fleeceWarm), mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine', archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low', dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.2, nightGlow: 0.04,
  moodTint: 'gentle_dark', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#261e18', eyelidHex: '#3b312a' },
    mouth: { bone: 'jaw', lipHex: '#3b3430', backingHex: '#181414' },
    overlays: { eyeGlow01: 0.04, eyeGlowHex: '#6b4b2e' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 88, 28];
const EYE_X = 8;
const EYE_Y = 92;
const EYE_Z = 35;

function alpEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#6b4b2e', eyelidHex: '#3b312a',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([alpEyeSock('L', -1), alpEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const availableActions = Object.freeze(['idle', 'walk', 'run', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death']);
export const motionProfile = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.48, sway: 0.032, lateral: 0.022,
  counter: 0.026, tailLag: 0.45, breathHz: 0.36, breath: 0.015,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const motionFit = Object.freeze({
  version: 1, preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.13, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.13, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.13, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.13, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.24]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.24], ry: [-0.36, 0.36], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.36, 0.36], rz: [-0.16, 0.16] }),
  jaw: jointLimits('jaw', false, { rx: [-0.05, 0.32], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.14, 0.14], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.14, 0.14], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.35], ry: [-0.40, 0.40], rz: [-0.35, 0.35] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.52], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.52], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.52], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.52], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.90], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.90], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.90, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.90, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.38, 0.38], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

export function createArchetypeMeta() {
  return Object.freeze({ clade: 'camelid', archetype: 'alpaca', voxelSizeMeters: VS, intelligenceTier });
}

const ALP_TORSO = anatomicalProfile([
  { z: -34, cy: 52.0, rx: 13.5, ryTop: 12.8, ryBot: 14.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: -20, cy: 53.0, rx: 17.8, ryTop: 16.0, ryBot: 17.8, station: ANATOMY_STATIONS.wool_fleece },
  { z: 0, cy: 53.5, rx: 18.8, ryTop: 16.8, ryBot: 18.8, station: ANATOMY_STATIONS.wool_fleece },
  { z: 16, cy: 54.0, rx: 17.5, ryTop: 16.8, ryBot: 18.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: 26, cy: 54.0, rx: 14.0, ryTop: 14.5, ryBot: 15.0, station: ANATOMY_STATIONS.chest_keel },
]);

const ALP_HEAD = anatomicalProfile([
  { z: 24, cy: 90.0, rx: 8.8, ryTop: 8.8, ryBot: 8.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 34, cy: 89.5, rx: 8.2, ryTop: 8.0, ryBot: 7.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 42, cy: 86.5, rx: 5.8, ryTop: 5.0, ryBot: 4.5, station: ANATOMY_STATIONS.head_muzzle },
  { z: 47, cy: 85.2, rx: 4.6, ryTop: 3.9, ryBot: 3.6, station: ANATOMY_STATIONS.head_muzzle },
]);

const alpRelief = (x, y, z) => woolLockField(x, y, z, { amp: 1.5, lockSize: 4.2, droop: 0.4, seed: 1201 });

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 84, 32];
  const mouth = oralSculpt(
    (z) => {
      const s = ALP_HEAD(Math.max(24, Math.min(47, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 84.5, tip: 45, baleen: false, skin: () => ALP.muzzleTan, gum: 0x523e36, palate: 0x7a4248, tongue: 0xb06c74 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit, motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 52, -18], [-23, 28, -40], [23, 76, 4], ({ loft }) => {
    loft(ALP_TORSO, -34, 0, shadeAlpaca, { relief: alpRelief, maxReliefPad: 2.1 });
  });

  part('torso', 'pelvis', [0, 53, 0], [-24, 28, -12], [24, 78, 34], ({ loft, plug }) => {
    plug(ALP_TORSO, 0, -1, 0.28, ALP.fleeceMid, 2);
    loft(ALP_TORSO, 0, 26, shadeAlpaca, { relief: alpRelief, maxReliefPad: 2.1 });
  });

  // Tall fluffy straight alpaca neck
  part('neck_0', 'torso', [0, 62, 22], [-14, 46, 12], [14, 96, 36], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 54, z: 20, rx: 11.4, ry: 11.8 },
        { x: 0, y: 66, z: 23, rx: 9.8, ry: 10.2 },
        { x: 0, y: 78, z: 25, rx: 9.2, ry: 9.6 },
        { x: 0, y: 88, z: 27, rx: 8.4, ry: 8.6 },
      ],
      (x, y, z) => shadeAlpaca(x, y, z),
      { startCollar: { length: 5, bendRad: 0.30 }, endCollar: { length: 4, bendRad: 0.28 }, relief: alpRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 54, -32], [-7, 36, -46], [7, 60, -28], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 54, z: -31, rx: 3.6, ry: 3.6 },
        { x: 0, y: 46, z: -38, rx: 4.0, ry: 4.0 },
        { x: 0, y: 40, z: -40, rx: 2.8, ry: 2.8 },
      ],
      (tx, ty, tz) => shadeAlpaca(tx, ty, tz),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.30 }, relief: alpRelief }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-12, 76, 20], [12, 104, 52], ({ point, clear, loft, sweep }) => {
    loft(ALP_HEAD, 24, 47, (_x, _y, z) => {
      if (z >= 44) return { color: ALP.noseDark, mat: 'hide' };
      if (z >= 39) return { color: ALP.muzzleTan, mat: 'fur' };
      return { color: ALP.fleeceHi, mat: 'fur' };
    });
    // Fluffy alpaca topknot puff
    sweep(
      [
        { x: 0, y: 97, z: 27, rx: 7.5, ry: 4.0 },
        { x: 0, y: 96.5, z: 33, rx: 6.4, ry: 3.4 },
      ],
      (fx, fy, fz) => shadeAlpaca(fx, fy, fz),
      { capStart: true, capEnd: true, relief: alpRelief }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: ALP.irisDark, irisBrightHex: ALP.irisBright,
      pupilHex: ALP.pupil, scleraHex: ALP.sclera, catchlightHex: ALP.catchlight,
      eyelidHex: ALP.eyelid, browHex: ALP.fleeceWarm, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-6, 78, 28], [6, 87, 46], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 84, z: 31, rx: 4.2, ry: 2.2 },
        { x: 0, y: 83.4, z: 39, rx: 3.5, ry: 1.9 },
        { x: 0, y: 83, z: 44, rx: 2.8, ry: 1.6 },
      ],
      () => ({ color: ALP.muzzleTan, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 6;
    part(`ear_${side}`, 'head', [ex, 96, 27], [Math.min(ex, ex + s * 5) - 3, 92, 22], [Math.max(ex, ex + s * 5) + 3, 108, 32], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 96, z: 27, rx: 1.9, ry: 2.2 },
          { x: ex + s * 1.5, y: 101, z: 26, rx: 1.6, ry: 1.8 },
          { x: ex + s * 2.0, y: 105, z: 25, rx: 1.0, ry: 1.1 },
        ],
        () => ({ color: ALP.fleeceMid, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 16, midZ: 14, kneeZ: 15, footZ: 16, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 16, midZ: 14, kneeZ: 15, footZ: 16, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -22, midZ: -28, kneeZ: -26, footZ: -22, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -22, midZ: -28, kneeZ: -26, footZ: -22, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 10.5;
    part(`leg_${id}_upper`, parent, [x, 42, topZ], [x - 10, 22, Math.min(topZ, midZ) - 10], [x + 10, 56, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 48, z: topZ, rxLat: 6.8, rxMed: 6.2, rFront: 7.0, rBack: 7.2 },
            { x, y: 36, z: midZ + 1, rxLat: 5.5, rxMed: 5.0, rFront: 5.7, rBack: 5.9 },
            { x, y: 25, z: kneeZ, rxLat: 4.5, rxMed: 4.2, rFront: 4.7, rBack: 4.7 },
          ]
          : [
            { x, y: 47, z: topZ, rxLat: 7.2, rxMed: 6.6, rFront: 7.4, rBack: 7.4 },
            { x, y: 36, z: midZ + 1, rxLat: 5.7, rxMed: 5.1, rFront: 5.9, rBack: 6.2 },
            { x, y: 25, z: kneeZ, rxLat: 4.6, rxMed: 4.3, rFront: 4.8, rBack: 5.0 },
          ],
        (lx, ly, lz) => shadeAlpaca(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 25, kneeZ], [x - 8, 6, Math.min(kneeZ, footZ) - 8], [x + 8, 29, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 26, z: kneeZ, rxLat: 4.4, rxMed: 4.2, rFront: 4.6, rBack: 4.8 },
          { x, y: 17, z: (kneeZ + footZ) * 0.5, rxLat: 4.0, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
          { x, y: 10, z: footZ, rxLat: 4.1, rxMed: 4.0, rFront: 4.3, rBack: 4.5 },
        ],
        () => ({ color: ALP.fleeceMid, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 8, 0, footZ - 8], [x + 8, 13, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.0, hoofRadiusX: 4.8,
        hoofLenBack: 4.6, hoofLenFront: 5.4, hoofHeight: 4, pasternFwd: 0.8,
        cloven: true, dewclaws: false, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: {
          pastern: { color: ALP.fleeceWarm, mat: 'fur' },
          coronet: { color: ALP.padDark, mat: 'hide' },
          hoofWall: { color: ALP.padDark, mat: 'hide' },
          hoofEdge: { color: ALP.fleeceWarm, mat: 'hide' },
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
  return { id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VS, ...overrides };
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '温顺绵绒羊驼', nameEn: 'Gentle Fleece Alpaca',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile, availableActions, motionFit,
  intelligenceTier, emergentActions, createArchetypeMeta, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
