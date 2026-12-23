/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_cattle.js
 * Wave-10A W10A-01 | Seat session2 | Quadruped Anatomy V2
 * Asset: `c4_wildlife_cattle` (荒原黄牛 / Wildlife Cattle)
 * Warm ochre-russet and chestnut-patched pasture cattle at 0.0145m/v: cream underbelly
 * and forehead blaze, upward-outward curved ivory horns, wide drooping lateral ears,
 * moist pink-brown muzzle, cloven hooves flush at y=0, and Option B lateral eyes.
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

export const ASSET_ID = 'c4_wildlife_cattle';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE_M = 0.0145;
const VS = VOXEL_SIZE_M;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['graze', 'herd_cluster', 'startle_trot']);

const CAT = Object.freeze({
  ochre: 0x9c6132,
  russet: 0x7d4521,
  chestnut: 0x5c3018,
  cream: 0xe4d5be,
  creamShade: 0xcab69c,
  muzzlePink: 0xc28a86,
  muzzleDark: 0x9c6a66,
  hornIvory: 0xd9cbb0,
  hornTip: 0x2e2a26,
  irisDark: 0x613818,
  irisBright: 0xdea84c,
  pupil: 0x101114,
  sclera: 0xe0d8c8,
  catchlight: 0xf8fbff,
  eyelid: 0x613418,
  hoofDark: 0x201d1c,
  hoofEdge: 0x453d38,
});

function hashCat(x, y, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function shadeCattle(x, y, z, v = 0) {
  const n = hashCat(x, y, z);
  if (y < 46 && Math.abs(x) < 16) return { color: v < -0.3 ? CAT.creamShade : CAT.cream, mat: 'hide' };
  const patch = Math.sin(z * 0.065 + x * 0.04) * Math.cos(y * 0.08 - 0.5);
  if (patch > 0.35 && y > 50) return { color: n > 0.4 ? CAT.chestnut : CAT.russet, mat: 'hide' };
  return { color: n > 0.5 ? CAT.ochre : CAT.russet, mat: 'hide' };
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
  nocturnalDilate: 0.2,
  nightGlow: 0.15,
  moodTint: 'warm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#221b18', eyelidHex: '#523e2e' },
    mouth: { bone: 'jaw', lipHex: '#3b2c22', backingHex: '#1f1612' },
    overlays: { eyeGlow01: 0.15, eyeGlowHex: '#dea84c' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = [0, 72, 50];
const EYE_X = 11;
const EYE_Y = 76;
const EYE_Z = 60;

function catEyeSock(side, s) {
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
    voxelSize: VS, pupilShape: 'HorizontalRect', irisHex: '#dea84c', eyelidHex: '#613418',
    nocturnal: false, lod0Style: 'option2_flush_rpg', lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([catEyeSock('L', -1), catEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const availableActions = Object.freeze([
  'idle', 'walk', 'run', 'backstep', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped', idle: 'forage', strideHz: 1.32, sway: 0.038, lateral: 0.025,
  counter: 0.03, tailLag: 0.62, breathHz: 0.32, breath: 0.015,
  anatomicalPreset: 'heavy', eyeProfile: EYE_PROFILE, eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const motionFit = Object.freeze({
  version: 1, preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.12, 0.03]), ...UP }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.04, 0.35]), ...UP }),
  ]),
});

const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.56], ry: [-0.40, 0.40], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.48], ry: [-0.42, 0.42], rz: [-0.16, 0.16] }),
});

const CAT_TORSO = anatomicalProfile([
  { z: -52, cy: 65.5, rx: 14.5, ryTop: 14.2, ryBot: 13.0, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.24 },
  { z: -36, cy: 66.8, rx: 22.8, ryTop: 19.6, ryBot: 20.5, station: ANATOMY_STATIONS.muscular_croup, flankFlat: 0.48 },
  { z: -8, cy: 67.2, rx: 25.5, ryTop: 21.4, ryBot: 25.2, station: ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.44 },
  { z: 18, cy: 68.0, rx: 25.8, ryTop: 23.6, ryBot: 25.0, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 34, cy: 68.5, rx: 23.2, ryTop: 23.8, ryBot: 22.6, station: ANATOMY_STATIONS.withers_crest, ventralKeel: 0.32 },
  { z: 43, cy: 68.5, rx: 16.8, ryTop: 17.0, ryBot: 17.5, station: ANATOMY_STATIONS.chest_keel },
]);

const CAT_HEAD = anatomicalProfile([
  { z: 48, cy: 73.5, rx: 12.6, ryTop: 11.4, ryBot: 10.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 60, cy: 73.2, rx: 12.0, ryTop: 10.4, ryBot: 9.0, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.46 },
  { z: 70, cy: 69.0, rx: 9.5, ryTop: 7.9, ryBot: 7.0, station: ANATOMY_STATIONS.head_muzzle },
  { z: 78, cy: 66.4, rx: 8.2, ryTop: 6.2, ryBot: 5.5, station: ANATOMY_STATIONS.head_muzzle },
]);

const catRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.72, 0.14, 307);

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 65, 54];
  const mouth = oralSculpt(
    (z) => {
      const s = CAT_HEAD(Math.max(48, Math.min(78, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 65.5, tip: 76, baleen: false, skin: () => CAT.muzzleDark, gum: 0x5c362c, palate: 0x8a484c, tongue: 0xc27078 }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2, oral: mouth.meta, limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit, motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 65, -32], [-30, 32, -58], [30, 94, -4], ({ loft }) => {
    loft(CAT_TORSO, -52, -8, shadeCattle, { relief: catRelief, maxReliefPad: 1.8 });
  });

  part('torso', 'pelvis', [0, 67, -8], [-30, 36, -22], [30, 96, 48], ({ loft, plug, sweep }) => {
    plug(CAT_TORSO, -8, -1, 0.30, CAT.creamShade, 2);
    loft(CAT_TORSO, -8, 43, shadeCattle, { relief: catRelief, maxReliefPad: 1.8 });
    sweep(
      [
        { x: 0, y: 51, z: 32, rx: 4.5, ry: 6.2 },
        { x: 0, y: 48, z: 42, rx: 3.6, ry: 6.0 },
      ],
      () => ({ color: CAT.cream, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  part('neck_0', 'torso', [0, 68, 35], [-19, 44, 26], [19, 90, 56], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 68, z: 33, rx: 16.2, ry: 17.2 },
        { x: 0, y: 70, z: 42, rx: 14.0, ry: 15.2 },
        { x: 0, y: 72, z: 50, rx: 12.2, ry: 13.0 },
      ],
      (x, y, z) => shadeCattle(x, y, z, 0.1),
      { startCollar: { length: 6, bendRad: 0.32 }, endCollar: { length: 4, bendRad: 0.30 }, relief: catRelief }
    );
  });

  part('tail_0', 'pelvis', [0, 68, -50], [-8, 22, -68], [8, 74, -44], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 68, z: -49, rx: 3.2, ry: 3.0 },
        { x: 0, y: 55, z: -58, rx: 2.1, ry: 2.1 },
        { x: 0, y: 39, z: -60, rx: 1.8, ry: 1.8 },
        { x: 0, y: 28, z: -59, rx: 2.9, ry: 3.2 },
        { x: 0, y: 23, z: -58, rx: 2.0, ry: 2.0 },
      ],
      (_x, y) => ({ color: y <= 33 ? CAT.chestnut : CAT.ochre, mat: y <= 33 ? 'fur' : 'hide' }),
      { capEnd: true, startCollar: { length: 4, bendRad: 0.34 } }
    );
  });

  part('head', 'neck_0', HEAD_PIVOT, [-16, 56, 44], [16, 90, 84], ({ point, clear, loft, sweep }) => {
    loft(CAT_HEAD, 48, 78, (x, y, z) => {
      if (z >= 73) return { color: z >= 76 ? CAT.muzzleDark : CAT.muzzlePink, mat: 'hide' };
      if (Math.abs(x) <= 3.5 && y >= 72) return { color: CAT.cream, mat: 'hide' };
      return { color: Math.abs(x) > 6 ? CAT.chestnut : CAT.ochre, mat: 'hide' };
    });
    sweep(
      [
        { x: 0, y: 67.5, z: 75, rx: 7.2, ry: 4.8 },
        { x: 0, y: 66.5, z: 79.4, rx: 6.0, ry: 4.0 },
      ],
      () => ({ color: CAT.muzzlePink, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: VS,
      eyeXAbs: EYE_X, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: CAT.irisDark, irisBrightHex: CAT.irisBright,
      pupilHex: CAT.pupil, scleraHex: CAT.sclera, catchlightHex: CAT.catchlight,
      eyelidHex: CAT.eyelid, browHex: CAT.chestnut, nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-11, 57, 50], [11, 69, 78], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 65, z: 53, rx: 6.8, ry: 3.6 },
        { x: 0, y: 64.2, z: 64, rx: 5.8, ry: 2.9 },
        { x: 0, y: 63.8, z: 74, rx: 4.6, ry: 2.2 },
      ],
      () => ({ color: CAT.cream, mat: 'hide' }),
      { capStart: true, capEnd: true }
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 8, 82, 52], [s < 0 ? -28 : 4, 78, 46], [s < 0 ? -4 : 28, 100, 62], ({ sweep }) => {
      sweep(
        [
          { x: s * 7, y: 82, z: 52, rx: 2.8, ry: 2.6 },
          { x: s * 15, y: 85, z: 53, rx: 2.2, ry: 2.1 },
          { x: s * 21, y: 90, z: 55, rx: 1.6, ry: 1.6 },
          { x: s * 23, y: 96, z: 57, rx: 1.0, ry: 1.0 },
        ],
        (_x, y) => ({ color: y >= 93 ? CAT.hornTip : CAT.hornIvory, mat: 'horn' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 11;
    part(`ear_${side}`, 'head', [ex, 78, 51], [Math.min(ex, ex + s * 13) - 3, 70, 44], [Math.max(ex, ex + s * 13) + 3, 84, 58], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 78, z: 51, rx: 2.8, ry: 3.0 },
          { x: ex + s * 6, y: 76.5, z: 51, rx: 2.5, ry: 2.6 },
          { x: ex + s * 10, y: 74, z: 52, rx: 1.6, ry: 1.7 },
        ],
        () => ({ color: CAT.chestnut, mat: 'hide' }),
        { capStart: true, capEnd: true }
      );
    });
  }

  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 27, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 27, midZ: 22, kneeZ: 23, footZ: 24, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -35, midZ: -43, kneeZ: -40, footZ: -35, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -35, midZ: -43, kneeZ: -40, footZ: -35, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 15;
    part(`leg_${id}_upper`, parent, [x, 54, topZ], [x - 12, 28, Math.min(topZ, midZ) - 12], [x + 12, 66, Math.max(topZ, midZ) + 12], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 60, z: topZ, rxLat: 8.2, rxMed: 7.5, rFront: 8.4, rBack: 8.6 },
            { x, y: 44, z: midZ + 1, rxLat: 6.4, rxMed: 5.9, rFront: 6.5, rBack: 6.8 },
            { x, y: 31, z: kneeZ, rxLat: 5.1, rxMed: 4.9, rFront: 5.3, rBack: 5.3 },
          ]
          : [
            { x, y: 59, z: topZ, rxLat: 8.8, rxMed: 7.9, rFront: 9.2, rBack: 9.0 },
            { x, y: 44, z: midZ + 2, rxLat: 6.6, rxMed: 5.9, rFront: 6.9, rBack: 7.3 },
            { x, y: 31, z: kneeZ, rxLat: 5.3, rxMed: 4.9, rFront: 5.5, rBack: 5.9 },
          ],
        (lx, ly, lz) => shadeCattle(lx, ly, lz, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 31, kneeZ], [x - 9, 6, Math.min(kneeZ, footZ) - 9], [x + 9, 35, Math.max(kneeZ, footZ) + 9], ({ limb }) => {
      limb(
        [
          { x, y: 32, z: kneeZ, rxLat: 5.0, rxMed: 4.8, rFront: 5.2, rBack: 5.4 },
          { x, y: 20, z: (kneeZ + footZ) * 0.5, rxLat: 4.6, rxMed: 4.4, rFront: 4.7, rBack: 5.0 },
          { x, y: 10, z: footZ, rxLat: 4.8, rxMed: 4.6, rFront: 5.0, rBack: 5.2 },
        ],
        (_lx, ly) => ({ color: ly > 22 ? CAT.ochre : CAT.creamShade, mat: 'hide' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 9, 0, footZ - 9], [x + 9, 13, footZ + 9], ({ hoof }) => {
      hoof({
        cx: x, cz: footZ, fetlockY: 11, pasternR: 4.5, hoofRadiusX: 5.4,
        hoofLenBack: 5.2, hoofLenFront: 6.2, hoofHeight: 5, pasternFwd: 0.9,
        cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: false, sideSign: s,
        colors: {
          pastern: { color: CAT.chestnut, mat: 'hide' },
          coronet: { color: CAT.hoofEdge, mat: 'hoof' },
          hoofWall: { color: CAT.hoofDark, mat: 'hoof' },
          hoofEdge: { color: CAT.hoofEdge, mat: 'hoof' },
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
  id: ASSET_ID, itemId: ASSET_ID, packId: PACK_ID, name: '荒原黄牛', nameEn: 'Wildlife Cattle',
  category: 'fauna', rigCategory: 'quadruped', contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS, speciesTaxonomy: SPECIES_TAXONOMY, expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS, motionProfile, availableActions, motionFit,
  intelligenceTier, emergentActions, createInstance, build, buildVisual,
});
export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
