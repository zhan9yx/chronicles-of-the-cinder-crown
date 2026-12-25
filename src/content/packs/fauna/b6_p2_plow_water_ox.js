/**
 * @file src/content/packs/fauna/b6_p2_plow_water_ox.js
 * Wave-10A W10A-01 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c2_fauna_plow_water_ox` (耕田水牛 / Plow Water Ox)
 * Heavy charcoal-slate water buffalo at 0.015m/v: broad raised shoulder hump,
 * pendulous neck dewlap, wide sweeping crescent horns, wet paddy-mud lower legs,
 * broad dark ruminant muzzle, tufted switch tail, cloven hooves flush at y=0,
 * and recessed Option B lateral golden-amber eyes.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_plow_water_ox';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE_M = 0.015;
const VS = VOXEL_SIZE_M;

const OX = Object.freeze({
  slateDark: 0x262930,
  slateMid: 0x353942,
  slateHi: 0x474c57,
  mudWet: 0x5c4734,
  mudLight: 0x765c42,
  muzzleDark: 0x2a2526,
  hornBase: 0x423e3a,
  hornTip: 0x242220,
  hornRidge: 0x61594f,
  irisDark: 0x8f6224,
  irisBright: 0xe8b654,
  pupil: 0x101013,
  sclera: 0xd9d2c4,
  catchlight: 0xf4f8ff,
  eyelid: 0x2c2b2e,
  hoofDark: 0x1b1a1c,
  hoofEdge: 0x3c3834,
});

function hashOx(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeWaterOx(x, y, z, v = 0) {
  const n = hashOx(x, y, z);
  if (y < 26 + Math.sin(z * 0.14) * 3) {
    return { color: n > 0.5 ? OX.mudWet : OX.mudLight, mat: 'hide' };
  }
  if (v < -0.45) return { color: OX.slateDark, mat: 'hide' };
  if (y > 82 && Math.abs(x) < 10 && n > 0.4) return { color: OX.slateHi, mat: 'hide' };
  return { color: n > 0.48 ? OX.slateMid : OX.slateDark, mat: 'hide' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.25,
  nightGlow: 0.05,
  moodTint: 'calm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#221b18', eyelidHex: '#544438' },
    mouth: { bone: 'jaw', lipHex: '#3b2c22', backingHex: '#1f1612' },
    overlays: { eyeGlow01: 0.05, eyeGlowHex: '#e8b654' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 72, 54];
const EYE_X = 12;
const EYE_Y = 76;
const EYE_Z = 64;

function oxEyeSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VS * 10000) / 10000;
  const cx = s * (EYE_X - 1);
  const ox = s * EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), HEAD_PIVOT[0]), m(EYE_Y - 1, HEAD_PIVOT[1]), m(EYE_Z - 2, HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, HEAD_PIVOT[0]), m(EYE_Y + 2, HEAD_PIVOT[1]), m(EYE_Z + 3, HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, HEAD_PIVOT[0]), m(EYE_Y + 0.5, HEAD_PIVOT[1]), m(EYE_Z + 0.5, HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#e8b654',
    eyelidHex: '#2c2b2e',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([oxEyeSock('L', -1), oxEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const availableActions = Object.freeze([
  'idle', 'walk', 'run', 'graze', 'attack', 'attack_charge', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.24,
  sway: 0.042,
  lateral: 0.026,
  counter: 0.028,
  tailLag: 0.65,
  breathHz: 0.30,
  breath: 0.016,
  anatomicalPreset: 'ungulate',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.15, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.15, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.15, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.15, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.03, 0.32]), ...UP }),
  ]),
});

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.56], ry: [-0.38, 0.38], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.48], ry: [-0.40, 0.40], rz: [-0.16, 0.16] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48] }),
  horn_L: jointLimits('horn_L', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  horn_R: jointLimits('horn_R', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.56, 0.64], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.56, 0.64], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.54, 0.60], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.54, 0.60], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const OX_TORSO = anatomicalProfile([
  { z: -56, cy: 65.0, rx: 16.0, ryTop: 15.0, ryBot: 14.0, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.22 },
  { z: -38, cy: 66.5, rx: 25.0, ryTop: 20.5, ryBot: 21.5, station: ANATOMY_STATIONS.muscular_croup, flankFlat: 0.42 },
  { z: -10, cy: 67.5, rx: 28.0, ryTop: 22.5, ryBot: 26.8, station: ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.35 },
  { z: 18, cy: 69.5, rx: 28.5, ryTop: 26.8, ryBot: 26.2, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.32 },
  { z: 36, cy: 70.0, rx: 25.2, ryTop: 26.0, ryBot: 24.5, station: ANATOMY_STATIONS.withers_crest, ventralKeel: 0.38 },
  { z: 46, cy: 69.0, rx: 18.8, ryTop: 18.2, ryBot: 19.2, station: ANATOMY_STATIONS.chest_keel },
]);

const OX_HEAD = anatomicalProfile([
  { z: 50, cy: 73.5, rx: 14.0, ryTop: 12.2, ryBot: 11.4, station: ANATOMY_STATIONS.head_cranium },
  { z: 64, cy: 73.2, rx: 13.0, ryTop: 11.0, ryBot: 9.8, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.42 },
  { z: 75, cy: 68.5, rx: 10.6, ryTop: 8.6, ryBot: 7.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 83, cy: 65.8, rx: 9.2, ryTop: 6.8, ryBot: 6.0, station: ANATOMY_STATIONS.head_muzzle },
]);

const oxRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.85, 0.13, 211);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 65, 58];
  const mouth = oralSculpt(
    (z) => {
      const s = OX_HEAD(Math.max(50, Math.min(83, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 65.5, tip: 81, baleen: false, skin: () => OX.muzzleDark, gum: 0x3b2c22, palate: 0x6e383e, tongue: 0x9c5a60 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 66, -34], [-34, 34, -62], [34, 98, -6], ({ loft }) => {
    loft(OX_TORSO, -56, -10, shadeWaterOx, { relief: oxRelief, maxReliefPad: 1.9 });
  });

  part('torso', 'pelvis', [0, 68, -10], [-34, 36, -24], [34, 102, 50], ({ loft, plug, sweep }) => {
    plug(OX_TORSO, -10, -1, 0.30, OX.slateDark, 2);
    loft(OX_TORSO, -10, 46, shadeWaterOx, { relief: oxRelief, maxReliefPad: 1.9 });
    // Pendulous water-ox neck dewlap
    sweep(
      [
        { x: 0, y: 52, z: 32, rx: 5.2, ry: 7.2 },
        { x: 0, y: 47, z: 42, rx: 4.4, ry: 7.8 },
        { x: 0, y: 51, z: 50, rx: 3.4, ry: 5.4 },
      ],
      (_x, y) => ({ color: y < 49 ? OX.slateDark : OX.slateMid, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  part('neck_0', 'torso', [0, 69, 38], [-22, 44, 28], [22, 92, 62], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 69, z: 36, rx: 18.0, ry: 18.8 },
        { x: 0, y: 71, z: 45, rx: 15.6, ry: 16.4 },
        { x: 0, y: 72.5, z: 53, rx: 13.4, ry: 14.0 },
        { x: 0, y: 73.2, z: 60, rx: 12.6, ry: 12.8 },
      ],
      (x, y, z) => shadeWaterOx(x, y, z, 0.1),
      { startCollar: { length: 6, bendRad: 0.32 }, endCollar: { length: 4, bendRad: 0.30 }, relief: oxRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 68, -54], [-8, 24, -72], [8, 74, -48], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 68, z: -53, rx: 3.6, ry: 3.4 },
        { x: 0, y: 56, z: -62, rx: 2.3, ry: 2.3 },
        { x: 0, y: 40, z: -65, rx: 2.0, ry: 2.0 },
        { x: 0, y: 29, z: -64, rx: 3.4, ry: 3.6 },
        { x: 0, y: 24, z: -63, rx: 2.2, ry: 2.2 },
      ],
      (_x, y) => ({ color: y <= 34 ? OX.hornTip : OX.slateDark, mat: y <= 34 ? 'fur' : 'hide' }),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.35 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-18, 56, 46], [18, 92, 88], ({ point, clear, loft, sweep }) => {
    loft(OX_HEAD, 50, 83, (_x, _y, z) => {
      if (z >= 77) return { color: OX.muzzleDark, mat: 'hide' };
      return { color: z > 66 ? OX.slateDark : OX.slateMid, mat: 'hide' };
    });
    sweep(
      [
        { x: 0, y: 67.5, z: 79, rx: 8.4, ry: 5.4 },
        { x: 0, y: 66.2, z: 84.2, rx: 7.0, ry: 4.5 },
      ],
      () => ({ color: OX.muzzleDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: OX.irisDark, irisBrightHex: OX.irisBright,
      pupilHex: OX.pupil, scleraHex: OX.sclera, catchlightHex: OX.catchlight,
      eyelidHex: OX.eyelid, browHex: OX.slateDark, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-12, 57, 52], [12, 69, 82], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 65, z: 57, rx: 7.8, ry: 4.0 },
        { x: 0, y: 64.2, z: 68, rx: 6.5, ry: 3.2 },
        { x: 0, y: 63.6, z: 78, rx: 5.2, ry: 2.5 },
      ],
      () => ({ color: OX.slateDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  // Sweeping ringed crescent water-buffalo horns
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 9, 82, 56], [s < 0 ? -44 : 4, 76, 32], [s < 0 ? -4 : 44, 104, 66], ({ sweep }) => {
      sweep(
        [
          { x: s * 8, y: 82, z: 55, rx: 3.8, ry: 3.4 },
          { x: s * 18, y: 84, z: 52, rx: 3.3, ry: 3.0 },
          { x: s * 28, y: 87, z: 46, rx: 2.6, ry: 2.4 },
          { x: s * 35, y: 92, z: 40, rx: 1.9, ry: 1.8 },
          { x: s * 38, y: 98, z: 37, rx: 1.2, ry: 1.2 },
        ],
        (hx, _hy, hz) => {
          const ridge = Math.abs(Math.floor(Math.abs(hx) + Math.abs(hz)) % 4) === 0;
          return { color: Math.abs(hx) > 30 ? OX.hornTip : (ridge ? OX.hornRidge : OX.hornBase), mat: 'horn' };
        },
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 12;
    part(`ear_${side}`, 'head', [ex, 77, 54], [Math.min(ex, ex + s * 14) - 4, 68, 46], [Math.max(ex, ex + s * 14) + 4, 84, 62], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 77, z: 54, rx: 3.2, ry: 3.4 },
          { x: ex + s * 6.5, y: 75.5, z: 54, rx: 2.8, ry: 2.8 },
          { x: ex + s * 11, y: 73, z: 55, rx: 1.8, ry: 1.9 },
        ],
        () => ({ color: OX.slateDark, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 28, midZ: 23, kneeZ: 24, footZ: 25, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 28, midZ: 23, kneeZ: 24, footZ: 25, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -38, midZ: -45, kneeZ: -42, footZ: -37, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -38, midZ: -45, kneeZ: -42, footZ: -37, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 17;
    part(`leg_${id}_upper`, parent, [x, 54, topZ], [x - 13, 28, Math.min(topZ, midZ) - 13], [x + 13, 68, Math.max(topZ, midZ) + 13], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 60, z: topZ, rxLat: 9.2, rxMed: 8.2, rFront: 9.4, rBack: 9.6 },
            { x, y: 44, z: midZ + 1, rxLat: 7.0, rxMed: 6.4, rFront: 7.2, rBack: 7.4 },
            { x, y: 31, z: kneeZ, rxLat: 5.6, rxMed: 5.2, rFront: 5.8, rBack: 5.8 },
          ]
          : [
            { x, y: 59, z: topZ, rxLat: 9.8, rxMed: 8.8, rFront: 10.2, rBack: 9.8 },
            { x, y: 44, z: midZ + 2, rxLat: 7.4, rxMed: 6.6, rFront: 7.6, rBack: 8.0 },
            { x, y: 31, z: kneeZ, rxLat: 5.8, rxMed: 5.4, rFront: 6.0, rBack: 6.4 },
          ],
        (lx, ly, lz) => shadeWaterOx(lx, ly, lz, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 31, kneeZ], [x - 10, 6, Math.min(kneeZ, footZ) - 10], [x + 10, 35, Math.max(kneeZ, footZ) + 10], ({ limb }) => {
      limb(
        [
          { x, y: 32, z: kneeZ, rxLat: 5.5, rxMed: 5.2, rFront: 5.7, rBack: 5.9 },
          { x, y: 20, z: (kneeZ + footZ) * 0.5, rxLat: 5.0, rxMed: 4.8, rFront: 5.2, rBack: 5.4 },
          { x, y: 10, z: footZ, rxLat: 5.2, rxMed: 5.0, rFront: 5.4, rBack: 5.6 },
        ],
        (lx, ly, lz) => shadeWaterOx(lx, ly, lz, -0.1),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 10, 0, footZ - 10], [x + 10, 14, footZ + 10], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.9, hoofRadiusX: 6.0,
        hoofLenBack: 5.6, hoofLenFront: 6.8, hoofHeight: 5, pasternFwd: 0.9,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: OX.mudWet, mat: 'hide' },
          coronet: { color: OX.hoofEdge, mat: 'hoof' },
          hoofWall: { color: OX.hoofDark, mat: 'hoof' },
          hoofEdge: { color: OX.hoofEdge, mat: 'hoof' },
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '耕田水牛', nameEn: 'Plow Water Ox',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile, availableActions, motionFit,
  createInstance, build, buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
