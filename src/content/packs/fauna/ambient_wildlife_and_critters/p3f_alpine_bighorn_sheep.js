/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_alpine_bighorn_sheep.js
 * Wave-10A W10A-03 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c10_amb_alpine_bighorn_sheep` (高山盘角绵羊 / Alpine Bighorn Sheep)
 * Warm taupe-slate bighorn ram at 0.0145m/v: iconic massive curled spiral golden-tan
 * horns, cream rump & muzzle patch, sturdy woolly torso, cloven hooves flush at y=0,
 * and Option B lateral amber eyes.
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

export const ASSET_ID = 'c10_amb_alpine_bighorn_sheep';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0145;
const VS = VOXEL_SIZE;

const RAM = Object.freeze({
  coatMid: 0x7a6a58,
  coatDark: 0x5c4f41,
  coatLight: 0x998874,
  cream: 0xe6dfd0,
  hornBase: 0x9e845c,
  hornMid: 0xc2a67a,
  hornRidge: 0x735e3e,
  noseDark: 0x3b3532,
  irisDark: 0x6b4b1a,
  irisBright: 0xd4a242,
  pupil: 0x0e0f12,
  sclera: 0xe6e0d4,
  catchlight: 0xffffff,
  eyelid: 0x423a32,
  hoofDark: 0x1e1d1e,
  hoofEdge: 0x423e3a,
});

function hashR(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeRam(x, y, z) {
  const n = hashR(x, y, z);
  if (z < -30 && y > 44) return { color: RAM.cream, mat: 'fur' };
  if (y < 40 && Math.abs(x) < 12) return { color: RAM.cream, mat: 'fur' };
  return { color: n > 0.52 ? RAM.coatLight : (n > 0.2 ? RAM.coatMid : RAM.coatDark), mat: 'fur' };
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
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#26201a', eyelidHex: '#423a32' },
    mouth: { bone: 'jaw', lipHex: '#3b3532', backingHex: '#181414' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#d4a242' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 62, 34];
const EYE_X = 9;
const EYE_Y = 66;
const EYE_Z = 43;

function ramEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#d4a242', eyelidHex: '#423a32',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([ramEyeSock('L', -1), ramEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

const AVAILABLE_ACTIONS = Object.freeze(['idle', 'walk', 'run', 'graze', 'attack', 'attack_charge', 'hit_flinch', 'stagger', 'sleep', 'death']);
export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.46, sway: 0.036, lateral: 0.024,
  counter: 0.028, tailLag: 0.45, breathHz: 0.35, breath: 0.015,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1, preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.10, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.28]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.56], ry: [-0.42, 0.42], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.46], ry: [-0.42, 0.42], rz: [-0.16, 0.16] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.45, 0.45], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
});

const RAM_TORSO = anatomicalProfile([
  { z: -36, cy: 52.0, rx: 12.6, ryTop: 12.0, ryBot: 12.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -22, cy: 53.0, rx: 17.5, ryTop: 15.2, ryBot: 17.2, station: ANATOMY_STATIONS.wool_fleece },
  { z: -2, cy: 54.0, rx: 18.8, ryTop: 17.0, ryBot: 19.0, station: ANATOMY_STATIONS.wool_fleece },
  { z: 16, cy: 55.8, rx: 19.2, ryTop: 19.8, ryBot: 19.4, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.26 },
  { z: 28, cy: 55.0, rx: 15.8, ryTop: 16.5, ryBot: 16.8, station: ANATOMY_STATIONS.chest_keel },
]);

const RAM_HEAD = anatomicalProfile([
  { z: 32, cy: 64.0, rx: 10.0, ryTop: 9.4, ryBot: 8.6, station: ANATOMY_STATIONS.head_cranium },
  { z: 43, cy: 63.5, rx: 9.2, ryTop: 8.4, ryBot: 7.5, station: ANATOMY_STATIONS.head_cranium },
  { z: 52, cy: 60.0, rx: 6.5, ryTop: 5.4, ryBot: 4.9, station: ANATOMY_STATIONS.head_muzzle },
  { z: 58, cy: 58.2, rx: 5.2, ryTop: 4.4, ryBot: 4.0, station: ANATOMY_STATIONS.head_muzzle },
]);

const ramRelief = (x, y, z) => woolLockField(x, y, z, { amp: 1.0, lockSize: 4.5, droop: 0.35, seed: 907 });

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 57, 38];
  const mouth = oralSculpt(
    (z) => {
      const s = RAM_HEAD(Math.max(32, Math.min(58, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 57.5, tip: 56, baleen: false, skin: () => RAM.noseDark, gum: 0x3b2c26, palate: 0x733a40, tongue: 0xa8646c }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT, motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 52, -20], [-23, 28, -42], [23, 76, 2], ({ loft }) => {
    loft(RAM_TORSO, -36, -2, shadeRam, { relief: ramRelief, maxReliefPad: 1.8 });
  });

  part('torso', 'pelvis', [0, 54, -2], [-24, 28, -14], [24, 80, 34], ({ loft, plug }) => {
    plug(RAM_TORSO, -2, -1, 0.28, RAM.coatDark, 2);
    loft(RAM_TORSO, -2, 28, shadeRam, { relief: ramRelief, maxReliefPad: 1.8 });
  });

  part('neck_0', 'torso', [0, 56, 24], [-15, 42, 16], [15, 74, 40], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 55, z: 22, rx: 13.0, ry: 14.0 },
        { x: 0, y: 59, z: 29, rx: 11.4, ry: 12.2 },
        { x: 0, y: 62, z: 35, rx: 9.8, ry: 10.6 },
      ],
      (x, y, z) => shadeRam(x, y, z),
      { startCollar: { length: 5, bendRad: 0.32 }, endCollar: { length: 4, bendRad: 0.28 }, relief: ramRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 55, -34], [-6, 44, -44], [6, 62, -30], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 55, z: -33, rx: 3.0, ry: 3.0 },
        { x: 0, y: 50, z: -38, rx: 2.3, ry: 2.4 },
        { x: 0, y: 46, z: -40, rx: 1.5, ry: 1.6 },
      ],
      () => ({ color: RAM.coatDark, mat: 'fur' }),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.30 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-13, 48, 28], [13, 76, 62], ({ point, clear, loft }) => {
    loft(RAM_HEAD, 32, 58, (_x, _y, z) => {
      if (z >= 54) return { color: RAM.noseDark, mat: 'hide' };
      if (z >= 49) return { color: RAM.cream, mat: 'fur' };
      return { color: RAM.coatMid, mat: 'fur' };
    });
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: RAM.irisDark, irisBrightHex: RAM.irisBright,
      pupilHex: RAM.pupil, scleraHex: RAM.sclera, catchlightHex: RAM.catchlight,
      eyelidHex: RAM.eyelid, browHex: RAM.coatDark, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-7, 50, 34], [7, 60, 56], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 57, z: 37, rx: 5.0, ry: 2.6 },
        { x: 0, y: 56.2, z: 46, rx: 4.2, ry: 2.2 },
        { x: 0, y: 55.8, z: 54, rx: 3.2, ry: 1.8 },
      ],
      () => ({ color: RAM.cream, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Iconic massive curled spiral bighorn ram horns
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 6, 70, 38], [s < 0 ? -24 : 2, 48, 16], [s < 0 ? -2 : 24, 88, 56], ({ sweep }) => {
      sweep(
        [
          { x: s * 5, y: 71, z: 38, rx: 4.0, ry: 4.0 },
          { x: s * 10, y: 76, z: 32, rx: 3.7, ry: 3.7 },
          { x: s * 15, y: 73, z: 24, rx: 3.2, ry: 3.2 },
          { x: s * 17, y: 63, z: 22, rx: 2.7, ry: 2.7 },
          { x: s * 17, y: 55, z: 29, rx: 2.2, ry: 2.2 },
          { x: s * 16, y: 54, z: 39, rx: 1.8, ry: 1.8 },
          { x: s * 16, y: 59, z: 46, rx: 1.3, ry: 1.3 },
        ],
        (_hx, hy, hz) => {
          const ridge = Math.abs(Math.floor(hy * 0.5 + hz * 0.5)) % 2 === 0;
          return { color: ridge ? RAM.hornMid : RAM.hornRidge, mat: 'horn' };
        },
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 9;
    part(`ear_${side}`, 'head', [ex, 65, 35], [Math.min(ex, ex + s * 8) - 3, 60, 29], [Math.max(ex, ex + s * 8) + 3, 71, 41], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 65, z: 35, rx: 2.0, ry: 2.2 },
          { x: ex + s * 4, y: 65, z: 34, rx: 1.7, ry: 1.9 },
          { x: ex + s * 6.5, y: 65, z: 33, rx: 1.1, ry: 1.2 },
        ],
        () => ({ color: RAM.coatMid, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 18, midZ: 15, kneeZ: 16, footZ: 17, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -24, midZ: -30, kneeZ: -28, footZ: -24, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -24, midZ: -30, kneeZ: -28, footZ: -24, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 11.5;
    part(`leg_${id}_upper`, parent, [x, 42, topZ], [x - 10, 22, Math.min(topZ, midZ) - 10], [x + 10, 54, Math.max(topZ, midZ) + 10], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 48, z: topZ, rxLat: 6.9, rxMed: 6.3, rFront: 7.1, rBack: 7.3 },
            { x, y: 36, z: midZ + 1, rxLat: 5.5, rxMed: 5.0, rFront: 5.7, rBack: 5.9 },
            { x, y: 25, z: kneeZ, rxLat: 4.6, rxMed: 4.3, rFront: 4.8, rBack: 4.8 },
          ]
          : [
            { x, y: 47, z: topZ, rxLat: 7.4, rxMed: 6.7, rFront: 7.6, rBack: 7.6 },
            { x, y: 36, z: midZ + 1, rxLat: 5.8, rxMed: 5.2, rFront: 6.0, rBack: 6.4 },
            { x, y: 25, z: kneeZ, rxLat: 4.8, rxMed: 4.4, rFront: 4.9, rBack: 5.2 },
          ],
        (lx, ly, lz) => shadeRam(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 25, kneeZ], [x - 8, 6, Math.min(kneeZ, footZ) - 8], [x + 8, 29, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb(
        [
          { x, y: 26, z: kneeZ, rxLat: 4.5, rxMed: 4.3, rFront: 4.7, rBack: 4.9 },
          { x, y: 17, z: (kneeZ + footZ) * 0.5, rxLat: 4.1, rxMed: 4.0, rFront: 4.3, rBack: 4.5 },
          { x, y: 10, z: footZ, rxLat: 4.2, rxMed: 4.1, rFront: 4.4, rBack: 4.6 },
        ],
        (_lx, ly) => ({ color: ly < 18 ? RAM.coatDark : RAM.coatMid, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 8, 0, footZ - 8], [x + 8, 13, footZ + 8], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.1, hoofRadiusX: 4.9,
        hoofLenBack: 4.6, hoofLenFront: 5.6, hoofHeight: 5, pasternFwd: 0.9,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: RAM.coatDark, mat: 'fur' },
          coronet: { color: RAM.hoofEdge, mat: 'hoof' },
          hoofWall: { color: RAM.hoofDark, mat: 'hoof' },
          hoofEdge: { color: RAM.hoofEdge, mat: 'hoof' },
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '高山盘角绵羊', nameEn: 'Alpine Bighorn Sheep',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile: MOTION_PROFILE, availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT, createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
