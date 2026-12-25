/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_blackhorn_plate_rhino.js
 * Wave-10A W10A-05 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c9_pet_blackhorn_plate_rhino` (黑角甲犀 / Blackhorn Plate Rhino)
 * Armored slate-grey rhinoceros at 0.020m/v: layered folded hide armor plates,
 * massive curved obsidian front horn & secondary brow horn, sturdy pillar legs,
 * three-toed broad pads flush at y=0, and sharp amber Option B lateral eyes.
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

export const ASSET_ID = 'c9_pet_blackhorn_plate_rhino';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.020;
const VS = VOXEL_SIZE;

const RHN = Object.freeze({
  plateMid: 0x5c616a,
  plateDark: 0x42464d,
  plateSeam: 0x2e3136,
  plateLight: 0x737882,
  hornBlack: 0x1c1d22,
  hornRidge: 0x363840,
  irisDark: 0x5e3c16,
  irisBright: 0xc98a34,
  pupil: 0x0d0d10,
  sclera: 0xe3dcd0,
  catchlight: 0xffffff,
  eyelid: 0x383b42,
  hoofDark: 0x26282e,
  hoofEdge: 0x4d5058,
});

function hashRh(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeRhino(x, y, z) {
  const n = hashRh(x, y, z);
  // Layered hide armor fold seams at shoulder and hip
  if (Math.abs(z - 16) <= 1.6 || Math.abs(z + 20) <= 1.6) {
    return { color: RHN.plateSeam, mat: 'hide' };
  }
  return { color: n > 0.55 ? RHN.plateLight : (n > 0.2 ? RHN.plateMid : RHN.plateDark), mat: 'hide' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine', archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low', dignityTier: 'TerritorialGiant',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect', nocturnalDilate: 0.2, nightGlow: 0.08,
  moodTint: 'fierce_amber', nearLodMode: 'option_2', farLodMode: 'option_1',
  corneaMaterialId: 30, eyelidMaterialId: 31,
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#222429', eyelidHex: '#383b42' },
    mouth: { bone: 'jaw', lipHex: '#3b3e45', backingHex: '#18161a' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#c98a34' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 52, 42];
const EYE_X = 12;
const EYE_Y = 54;
const EYE_Z = 52;

function rhnEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#c98a34', eyelidHex: '#383b42',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([rhnEyeSock('L', -1), rhnEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const availableActions = Object.freeze([
  'idle', 'walk', 'run', 'graze', 'attack', 'attack_charge', 'hit_flinch', 'stagger', 'sleep', 'death',
]);
export const motionProfile = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.08, sway: 0.048, lateral: 0.030,
  counter: 0.024, tailLag: 0.55, breathHz: 0.25, breath: 0.016,
  anatomicalPreset: 'ungulate', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const motionFit = Object.freeze({
  version: 1, preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.16, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.16, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.16, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.16, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.48]), ...UP })]),
});

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.14, 0.14], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.42], ry: [-0.30, 0.30], rz: [-0.10, 0.10] }),
  head: jointLimits('head', false, { rx: [-0.24, 0.38], ry: [-0.32, 0.32], rz: [-0.10, 0.10] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48] }),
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

const RHN_TORSO = anatomicalProfile([
  { z: -54.5, cy: 52.5, rx: 2.6, ryTop: 2.4, ryBot: 2.4, station: ANATOMY_STATIONS.muscular_croup },
  { z: -51.5, cy: 52.4, rx: 10.8, ryTop: 10.4, ryBot: 9.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -47, cy: 52.2, rx: 17.8, ryTop: 17.2, ryBot: 16.2, station: ANATOMY_STATIONS.muscular_croup },
  { z: -30, cy: 54.0, rx: 24.5, ryTop: 22.0, ryBot: 22.0, station: ANATOMY_STATIONS.muscular_croup },
  { z: -4, cy: 55.0, rx: 27.5, ryTop: 23.0, ryBot: 26.0, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 18, cy: 57.5, rx: 28.0, ryTop: 27.5, ryBot: 26.0, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
  { z: 36, cy: 55.0, rx: 23.0, ryTop: 22.5, ryBot: 22.0, station: ANATOMY_STATIONS.chest_keel },
]);

const RHN_HEAD = anatomicalProfile([
  { z: 38, cy: 54.0, rx: 14.0, ryTop: 13.5, ryBot: 12.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 54, cy: 52.0, rx: 12.5, ryTop: 11.2, ryBot: 10.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 68, cy: 48.0, rx: 9.8, ryTop: 8.6, ryBot: 8.0, station: ANATOMY_STATIONS.head_muzzle },
  { z: 76, cy: 46.5, rx: 8.4, ryTop: 7.0, ryBot: 6.5, station: ANATOMY_STATIONS.head_muzzle },
]);

const rhnRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.5, 0.12, 1709);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 44, 48];
  const mouth = oralSculpt(
    (z) => {
      const s = RHN_HEAD(Math.max(38, Math.min(76, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 45.0, tip: 74, baleen: false, skin: () => RHN.plateDark, gum: 0x453538, palate: 0x733840, tongue: 0xa6626a }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit, motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 52, -28], [-32, 24, -56], [32, 84, 2], ({ loft }) => {
    loft(RHN_TORSO, -54, -4, shadeRhino, { relief: rhnRelief, maxReliefPad: 1.5 });
  });

  part('torso', 'pelvis', [0, 55, -4], [-34, 24, -18], [34, 90, 42], ({ loft, plug }) => {
    plug(RHN_TORSO, -4, -1, 0.26, RHN.plateSeam, 2);
    loft(RHN_TORSO, -4, 36, shadeRhino, { relief: rhnRelief, maxReliefPad: 1.5 });
  });

  part('neck_0', 'torso', [0, 55, 34], [-22, 34, 22], [22, 78, 44], ({ sweep, point }) => {
    sweep(
      [
        { x: 0, y: 55, z: 32, rx: 19.5, ry: 19.5 },
        { x: 0, y: 54.5, z: 40, rx: 16.5, ry: 16.5 },
      ],
      (x, y, z) => shadeRhino(x, y, z),
      { capStart: true, capEnd: true, startCollar: { length: 5, bendRad: 0.24 }, endCollar: { length: 4, bendRad: 0.22 }, relief: rhnRelief }
    );
    const caps = [[ 26, 0.72 ], [ 25, 0.50 ], [ 24, 0.26 ]];
    for (const [cz, sc] of caps) {
      const cr = Math.max(1, 19.0 * sc);
      for (let x = -Math.floor(cr); x <= Math.floor(cr); x++) {
        const dy = cr * Math.sqrt(Math.max(0, 1 - (x / cr) ** 2));
        for (let y = Math.ceil(55 - dy); y <= Math.floor(55 + dy); y++) {
          point(x, y, cz, shadeRhino(x, y, cz));
        }
      }
    }
  });

  part('tail_0', 'pelvis', [0, 54, -46], [-6, 26, -62], [6, 58, -42], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 54, z: -45, rx: 2.8, ry: 2.8 },
        { x: 0, y: 42, z: -53, rx: 2.0, ry: 2.0 },
        { x: 0, y: 31, z: -55, rx: 2.8, ry: 2.8 },
      ],
      () => ({ color: RHN.plateDark, mat: 'hide' }),
      { capEnd: true, startCollar: { length: 3, bendRad: 0.3 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-18, 36, 34], [18, 86, 86], ({ point, clear, loft, sweep }) => {
    loft(RHN_HEAD, 38, 76, (x, y, z) => shadeRhino(x, y, z));
    // Massive curved obsidian front nose horn
    sweep(
      [
        { x: 0, y: 52, z: 71, rx: 4.6, ry: 4.6 },
        { x: 0, y: 60, z: 73, rx: 3.6, ry: 3.6 },
        { x: 0, y: 69, z: 71, rx: 2.4, ry: 2.4 },
        { x: 0, y: 78, z: 66, rx: 1.3, ry: 1.3 },
      ],
      (_hx, hy) => ({ color: Math.floor(hy) % 4 === 0 ? RHN.hornRidge : RHN.hornBlack, mat: 'horn' }),
      { capStart: true, capEnd: true }
    );
    // Secondary brow horn
    sweep(
      [
        { x: 0, y: 58, z: 59, rx: 3.0, ry: 3.0 },
        { x: 0, y: 64, z: 58, rx: 2.0, ry: 2.0 },
        { x: 0, y: 69, z: 56, rx: 1.1, ry: 1.1 },
      ],
      () => ({ color: RHN.hornBlack, mat: 'horn' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: RHN.irisDark, irisBrightHex: RHN.irisBright,
      pupilHex: RHN.pupil, scleraHex: RHN.sclera, catchlightHex: RHN.catchlight,
      eyelidHex: RHN.eyelid, browHex: RHN.plateSeam, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 38, 44], [10, 48, 72], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 44, z: 48, rx: 7.4, ry: 3.6 },
        { x: 0, y: 43, z: 60, rx: 6.2, ry: 3.0 },
        { x: 0, y: 42.5, z: 68, rx: 5.0, ry: 2.4 },
      ],
      () => ({ color: RHN.plateDark, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 9;
    part(`ear_${side}`, 'head', [ex, 64, 42], [Math.min(ex, ex + s * 6) - 3, 60, 36], [Math.max(ex, ex + s * 6) + 3, 74, 48], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 64, z: 42, rx: 2.2, ry: 2.4 },
          { x: ex + s * 2.5, y: 69, z: 41, rx: 1.8, ry: 2.0 },
          { x: ex + s * 3.5, y: 72, z: 40, rx: 1.1, ry: 1.2 },
        ],
        () => ({ color: RHN.plateDark, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 22, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 22, midZ: 20, kneeZ: 21, footZ: 22, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -30, midZ: -35, kneeZ: -33, footZ: -30, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -30, midZ: -35, kneeZ: -33, footZ: -30, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 16;
    part(`leg_${id}_upper`, parent, [x, 42, topZ], [x - 13, 22, Math.min(topZ, midZ) - 13], [x + 13, 56, Math.max(topZ, midZ) + 13], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 48, z: topZ, rxLat: 9.8, rxMed: 8.8, rFront: 10.0, rBack: 10.0 },
            { x, y: 35, z: midZ, rxLat: 7.8, rxMed: 7.2, rFront: 8.0, rBack: 8.2 },
            { x, y: 24, z: kneeZ, rxLat: 6.8, rxMed: 6.4, rFront: 7.0, rBack: 7.0 },
          ]
          : [
            { x, y: 47, z: topZ, rxLat: 10.2, rxMed: 9.2, rFront: 10.4, rBack: 10.4 },
            { x, y: 35, z: midZ, rxLat: 8.0, rxMed: 7.4, rFront: 8.2, rBack: 8.4 },
            { x, y: 24, z: kneeZ, rxLat: 7.0, rxMed: 6.6, rFront: 7.2, rBack: 7.2 },
          ],
        (lx, ly, lz) => shadeRhino(lx, ly, lz),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 24, kneeZ], [x - 10, 5, Math.min(kneeZ, footZ) - 10], [x + 10, 28, Math.max(kneeZ, footZ) + 10], ({ limb }) => {
      limb(
        [
          { x, y: 25, z: kneeZ, rxLat: 6.6, rxMed: 6.4, rFront: 6.8, rBack: 6.8 },
          { x, y: 16, z: (kneeZ + footZ) * 0.5, rxLat: 6.2, rxMed: 6.0, rFront: 6.4, rBack: 6.4 },
          { x, y: 8, z: footZ, rxLat: 6.6, rxMed: 6.4, rFront: 6.8, rBack: 6.8 },
        ],
        () => ({ color: RHN.plateMid, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 8, footZ], [x - 10, 0, footZ - 10], [x + 10, 12, footZ + 10], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 9, pasternR: 6.4, hoofRadiusX: 7.4,
        hoofLenBack: 6.8, hoofLenFront: 7.8, hoofHeight: 5, pasternFwd: 0.6,
        cloven: false, dewclaws: false, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: RHN.plateDark, mat: 'hide' },
          coronet: { color: RHN.hoofEdge, mat: 'hoof' },
          hoofWall: { color: RHN.hoofDark, mat: 'hoof' },
          hoofEdge: { color: RHN.hoofEdge, mat: 'hoof' },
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '黑角甲犀', nameEn: 'Blackhorn Plate Rhino',
  category: 'pet', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile, availableActions, motionFit,
  createInstance, build, buildVisual,
});
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
