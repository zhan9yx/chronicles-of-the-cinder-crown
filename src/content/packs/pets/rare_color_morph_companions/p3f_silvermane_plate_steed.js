/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_silvermane_plate_steed.js
 * Wave-9A Quadruped Anatomy V2 upgrade: `c9_pet_silvermane_plate_steed`.
 *
 * Silvermane Plate Steed (royal dark iron-grey plate mount):
 * - 0.014m lattice, ~1.58m withers, 0.50 belly ratio, 9v cannons grounded
 *   flush at y = 0 with silver-shod hooves.
 * - Seated bright-silver crinet neck plates (zero floating armor tabs!),
 *   sweeping silver-white flowing mane & tail, deep navy leather war saddle,
 *   and sculpted silver chamfron + chest plate inlaid with blue-silver studs.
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
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c9_pet_silvermane_plate_steed';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.014;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.28, 0.34, 0.44]),
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const STEED_HEAD_PIVOT = [0, 114, 50];
const ST_EYE_X = 6;
const ST_EYE_Y = 114;
const ST_EYE_Z = 54;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([(-ST_EYE_X - STEED_HEAD_PIVOT[0]) * VOXEL_SIZE, -VOXEL_SIZE, (ST_EYE_Z - 2 - STEED_HEAD_PIVOT[2]) * VOXEL_SIZE]),
      max: Object.freeze([(-ST_EYE_X + 2 - STEED_HEAD_PIVOT[0]) * VOXEL_SIZE, 2 * VOXEL_SIZE, (ST_EYE_Z + 3 - STEED_HEAD_PIVOT[2]) * VOXEL_SIZE]),
    }),
    center: Object.freeze([(-ST_EYE_X + 1.5 - STEED_HEAD_PIVOT[0]) * VOXEL_SIZE, 0.5 * VOXEL_SIZE, (ST_EYE_Z + 0.5 - STEED_HEAD_PIVOT[2]) * VOXEL_SIZE]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#6cb4e8',
    eyelidHex: '#434c59',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#6cb4e8',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([(ST_EYE_X - 1 - STEED_HEAD_PIVOT[0]) * VOXEL_SIZE, -VOXEL_SIZE, (ST_EYE_Z - 2 - STEED_HEAD_PIVOT[2]) * VOXEL_SIZE]),
      max: Object.freeze([(ST_EYE_X + 1 - STEED_HEAD_PIVOT[0]) * VOXEL_SIZE, 2 * VOXEL_SIZE, (ST_EYE_Z + 3 - STEED_HEAD_PIVOT[2]) * VOXEL_SIZE]),
    }),
    center: Object.freeze([(ST_EYE_X - 0.5 - STEED_HEAD_PIVOT[0]) * VOXEL_SIZE, 0.5 * VOXEL_SIZE, (ST_EYE_Z + 0.5 - STEED_HEAD_PIVOT[2]) * VOXEL_SIZE]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#6cb4e8',
    eyelidHex: '#434c59',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#6cb4e8',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    }),
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'quadruped_ungulate_face',
  speciesClade: 'horse_cattle_swine',
  eyeLodModes: Object.freeze({ nearLod0: 'option_2', farLod1: 'option_1' }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 5,
      eyeHeightV: 3,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#1f242c',
      eyelidHex: '#434c59',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 5, thicknessV: 1, reliefZ: 0, hex: '#434c59' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 5, thicknessV: 1, reliefZ: 0, hex: '#434c59' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#2f3640',
      backingHex: '#181c22',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.14,
      eyeGlowHex: '#6cb4e8',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  intelligenceTier: 'Medium',
  attackStyle: 'hoof_kick',
  anatomicalPreset: 'ungulate',
  strideHz: 1.55,
  breathHz: 0.50,
  breath: 0.007,
  sway: 0.014,
  lateral: 0.016,
  counter: 0.020,
  tailLag: 0.44,
  crestLag: 0.22,
  curiosity: 0.34,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.28,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -12 * VOXEL_SIZE, VOXEL_SIZE]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -12 * VOXEL_SIZE, VOXEL_SIZE]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -12 * VOXEL_SIZE, VOXEL_SIZE]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -12 * VOXEL_SIZE, VOXEL_SIZE]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'saddle', bone: 'torso', at: Object.freeze([0, 32 * VOXEL_SIZE, 0]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const STEED_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.20], ry: [-0.16, 0.16], rz: [-0.12, 0.12] }),
  neck_0: jointLimits('neck', true, { rx: [-0.44, 0.74], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  head: jointLimits('head', true, { rx: [-0.36, 0.52], ry: [-0.40, 0.40], rz: [-0.20, 0.20] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.36], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear', true, { rx: [-0.22, 0.22], ry: [-0.20, 0.20], rz: [-0.20, 0.14] }),
  ear_R: jointLimits('ear', true, { rx: [-0.22, 0.22], ry: [-0.20, 0.20], rz: [-0.14, 0.20] }),
  tail_0: jointLimits('tail', true, { rx: [-0.48, 0.56], ry: [-0.44, 0.44], rz: [-0.28, 0.28] }),
  tail_1: jointLimits('tail', true, { rx: [-0.40, 0.48], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.62, 0.68], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.62, 0.68], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.66, 0.62], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.66, 0.62], ry: [-0.08, 0.08], rz: [-0.10, 0.10] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.85], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.85], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.82, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.82, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  hoof_FL: jointLimits('ankle', true, { rx: [-0.32, 0.32], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  hoof_FR: jointLimits('ankle', true, { rx: [-0.32, 0.32], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  hoof_BL: jointLimits('ankle', true, { rx: [-0.32, 0.32], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  hoof_BR: jointLimits('ankle', true, { rx: [-0.32, 0.32], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
});

const SPAL = Object.freeze({
  ironLight: 0x5c6573,
  ironBase: 0x454d59,
  ironDeep: 0x2f353f,
  silverBright: 0xd9e1ec,
  silverMid: 0xaab6c6,
  silverDark: 0x738092,
  maneSnow: 0xeff3f8,
  manePearl: 0xcbd5e2,
  navyLeather: 0x1d2b44,
  navyDark: 0x121b2c,
  studBlue: 0x6cb4e8,
  hoofDark: 0x1c2026,
  hoofMid: 0x313742,
  hoofShoe: 0xc2ccd8,
  coronet: 0x3e4550,
  throat: 0x181c22,
});

function ironCoat(x, y, z, vNorm) {
  const f = coatFlowRelief(x, y, z, 0.48, 0.13, 61);
  if (vNorm < -0.45 || f < -0.22) return { color: SPAL.ironDeep, mat: 'fur' };
  if (f > 0.25) return { color: SPAL.ironLight, mat: 'fur' };
  return { color: SPAL.ironBase, mat: 'fur' };
}

const ROYAL_PROFILE = anatomicalProfile([
  { z: -42, cy: 85, rx: 6.0, ryTop: 9, ryBot: 9, ...ANATOMY_STATIONS.muscular_croup },
  { z: -32, cy: 87, rx: 15.6, ryTop: 20, ryBot: 21, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.22 },
  { z: -20, cy: 86, rx: 17.2, ryTop: 22, ryBot: 22, ...ANATOMY_STATIONS.muscular_croup, flankFlat: 0.40 },
  { z: -6, cy: 84, rx: 16.4, ryTop: 22, ryBot: 24, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.48 },
  { z: 8, cy: 83, rx: 17.4, ryTop: 25, ryBot: 26, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.50 },
  { z: 20, cy: 83, rx: 16.8, ryTop: 29, ryBot: 26, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.30 },
  { z: 31, cy: 81, rx: 14.8, ryTop: 22, ryBot: 24, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.28 },
  { z: 40, cy: 79, rx: 9.0, ryTop: 12, ryBot: 14, ...ANATOMY_STATIONS.chest_keel },
]);

const ROYAL_ORAL = oralSculpt(anatomicalProfile([
  { z: 46, cy: 114, rx: 6.3, ryTop: 7.2, ryBot: 7.2, ...ANATOMY_STATIONS.head_cranium },
  { z: 56, cy: 113, rx: 6.3, ryTop: 6.9, ryBot: 6.9, ...ANATOMY_STATIONS.head_cranium },
  { z: 66, cy: 106, rx: 4.3, ryTop: 4.6, ryBot: 4.6, ...ANATOMY_STATIONS.head_muzzle },
  { z: 73, cy: 102, rx: 3.5, ryTop: 3.6, ryBot: 3.6, ...ANATOMY_STATIONS.head_muzzle },
]), {
  hinge: [0, 108, 54],
  lip: (z) => 107 - (z - 54) * 0.35,
  tip: 73,
  skin: (x, y, z, ny) => ironCoat(x, y, z, ny).color,
  gum: SPAL.ironDeep,
  palate: SPAL.throat,
  tongue: SPAL.ironDeep,
});

export function buildSilvermanePlateSteedRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);

  const kernel = rig(id, vs, 'quadruped', { ...ctx, lodLevel }, {
    oral: ROYAL_ORAL.meta,
    limits: STEED_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const bone = createAnatomicalSculptor(kernel);
  const isBare = ctx?.saddleMode === 'bare' || Boolean(ctx?.bareback);
  let builtSockets = EYE_SOCKETS;

  // 1. TORSO (+ bright silver barding & navy blanket when saddled, or bare wild iron-grey coat)
  bone('torso', 'root', [0, 79, 0], [-21, 52, -44], [21, 122, 44], ({ loft }) => {
    loft(ROYAL_PROFILE, -42, 40, (x, y, z, vNorm) => {
      if (!isBare) {
        // Sculpted bright silver breastplate hugging front chest keel
        if (z >= 27 && y >= 62 && y <= 98 && Math.abs(x) <= 14.5) {
          if (Math.abs(x) <= 1 && y >= 72 && y <= 90) return { color: SPAL.studBlue, mat: 'iron' };
          if (z === 27 || y <= 64) return { color: SPAL.silverBright, mat: 'iron' };
          return { color: SPAL.silverMid, mat: 'iron' };
        }
        // Navy saddle blanket with silver edging hugging spine
        if (z >= -24 && z <= 14 && vNorm >= 0.05) {
          const isEdge = z <= -22 || z >= 12 || vNorm < 0.16;
          if (isEdge) return { color: SPAL.silverBright, mat: 'iron' };
          return { color: (Math.round(x + z) % 5 === 0) ? SPAL.navyDark : SPAL.navyLeather, mat: 'leather' };
        }
        // Silver crupper plate over croup
        if (z >= -38 && z <= -25 && vNorm >= 0.25) {
          return { color: (Math.abs(x) <= 1.2 && z === -32) ? SPAL.studBlue : SPAL.silverMid, mat: 'iron' };
        }
      }
      return ironCoat(x, y, z, vNorm);
    }, {
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.45, 0.12, 61),
      maxReliefPad: 2,
      landmarks: [
        { x: 15.0, y: 92, z: 21, rx: 5, ry: 12, rz: 8, weight: 1.5, mirror: true },
        { x: 15.4, y: 95, z: -25, rx: 5, ry: 10, rz: 8, weight: 1.3, mirror: true },
      ],
    });
  });

  // Decoupled swappable saddle/tack group (controlled by ctx?.saddleMode !== 'bare')
  if (!isBare) {
    bone('mount_saddle_attachment', 'torso', [0, 79, 0], [-21, 52, -15], [21, 122, 15], ({ point }) => {
      // Contoured deep navy leather saddle hugging ROYAL_PROFILE spine & ribs
      const royalSurfY = (x, z) => {
        const s = ROYAL_PROFILE(z);
        const u = Math.min(0.98, Math.abs(x) / Math.max(1, s.rx));
        const pU = s.pU ?? 2.2;
        const arch = Math.pow(Math.max(0, 1 - Math.pow(u, pU)), 0.5);
        return Math.round(s.cy + s.ryTop * arch);
      };
      for (let z = -12; z <= 11; z++) {
        const s = ROYAL_PROFILE(z);
        const maxX = Math.round(s.rx * 0.84);
        const uZ = (z + 0.5) / 11.5;
        const seatDip = Math.round(1.6 * (1 - uZ * uZ));
        for (let x = -maxX; x <= maxX; x++) {
          const ax = Math.abs(x);
          const ySurf = royalSurfY(x, z);
          const isFlap = ax >= 9;
          const thick = isFlap ? 1 : (2 - (ax <= 5 ? Math.min(1, seatDip) : 0));
          for (let y = ySurf - 1; y <= ySurf + thick; y++) {
            point(x, y, z, isFlap || ax >= 8 ? SPAL.navyDark : SPAL.navyLeather, 'leather');
          }
        }
      }
      // Curved rear cantle arch (z = -11..-9) with silver trim
      for (let x = -8; x <= 8; x++) {
        const arch = Math.round(4.4 * Math.max(0, 1 - (x / 8.5) ** 2));
        for (let z = -11; z <= -9; z++) {
          const y0 = royalSurfY(x, z) + 1;
          const top = y0 + Math.max(1, arch - (z === -9 ? 1 : 0));
          for (let y = y0; y <= top; y++) {
            const isTrim = y === top && z !== -9;
            point(x, y, z, isTrim ? SPAL.silverBright : SPAL.navyLeather, isTrim ? 'iron' : 'leather');
          }
        }
      }
      // Curved front pommel arch (z = 8..10) with silver trim
      for (let x = -7; x <= 7; x++) {
        const arch = Math.round(4.0 * Math.max(0, 1 - (x / 7.5) ** 2));
        for (let z = 8; z <= 10; z++) {
          const y0 = royalSurfY(x, z) + 1;
          const top = y0 + Math.max(1, arch - (z === 8 ? 1 : 0));
          for (let y = y0; y <= top; y++) {
            const isTrim = y === top && z !== 8;
            point(x, y, z, isTrim ? SPAL.silverBright : SPAL.navyLeather, isTrim ? 'iron' : 'leather');
          }
        }
      }
      // Contoured leather girth strap wrapping solidly underneath barrel (z = 5..7)
      for (let z = 5; z <= 7; z++) {
        const s = ROYAL_PROFILE(z);
        const outerX = Math.round(s.rx + 0.5);
        for (let x = -outerX; x <= outerX; x++) {
          const ax = Math.abs(x);
          const u = Math.min(0.99, ax / Math.max(1, s.rx));
          const yBot = Math.round(s.cy - s.ryBot * Math.sqrt(Math.max(0, 1 - u * u)));
          if (ax <= outerX - 2) {
            point(x, yBot, z, SPAL.navyDark, 'leather');
          } else {
            const yTop = royalSurfY(Math.sign(x) * Math.round(s.rx * 0.82), z);
            for (let y = Math.min(yBot + 1, Math.round(s.cy - 6)); y <= yTop; y++) {
              point(x, y, z, z === 6 && y === Math.round(s.cy - 9) ? SPAL.silverBright : SPAL.navyDark, z === 6 && y === Math.round(s.cy - 9) ? 'iron' : 'leather');
            }
          }
        }
      }
    });
  }

  // 2. NECK_0: Arched iron-grey neck deeply socketed into chest/withers + silver crinet + silver-white mane
  bone('neck_0', 'torso', [0, 84, 28], [-16, 65, 14], [16, 128, 56], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 86, z: 19, rx: 14.0, ryTop: 18.8, ryBot: 15.8, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 92, z: 27, rx: 11.4, ryTop: 14.2, ryBot: 12.4, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 100, z: 35, rx: 9.2, ryTop: 11.2, ryBot: 10.2, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 107, z: 42, rx: 7.8, ryTop: 9.4, ryBot: 8.6, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 114, z: 49, rx: 6.6, ryTop: 8.0, ryBot: 7.4, ...ANATOMY_STATIONS.arched_neck },
    ], (x, y, z, vNorm) => {
      // Flush-seated silver crinet armor band wrapping lower-front throat & sides
      if (vNorm < -0.15 && Math.abs(x) <= 7 && z >= 25 && z <= 48) {
        return { color: Math.round(z) % 4 === 0 ? SPAL.silverDark : SPAL.silverMid, mat: 'iron' };
      }
      return ironCoat(x, y, z, vNorm);
    }, {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: SPAL.ironDeep, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.38, color: { color: SPAL.ironDeep, mat: 'fur' } },
    });

    // Luminous flowing silver-white mane cascading flush along upper crest from withers to poll
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const mz = Math.round(19 + t * 28);
      const my = Math.round(104 + t * 19);
      for (let d = 0; d <= 5; d++) {
        const col = d % 2 === 0 ? SPAL.maneSnow : SPAL.manePearl;
        point(d >= 3 ? -2 : 0, my - d, mz - Math.floor(d * 0.4), col, 'fur');
        point(d >= 3 ? 2 : 1, my - d, mz - Math.floor(d * 0.4), col, 'fur');
      }
    }
  });

  // 3. HEAD: Bright silver chamfron + blue-silver stud + sky-blue Option B eyes
  bone('head', 'neck_0', STEED_HEAD_PIVOT, [-11, 96, 42], [11, 128, 76], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 116, z: 46, rx: 6.5, ryTop: 7.0, ryBot: 7.5, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 114, z: 54, rx: 6.6, ryTop: 7.2, ryBot: 7.6, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 108, z: 62, rx: 4.9, ryTop: 5.2, ryBot: 5.0, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 103, z: 70, rx: 3.9, ryTop: 4.0, ryBot: 3.9, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 102, z: 73, rx: 3.4, ryTop: 3.4, ryBot: 3.3, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => {
      if (vNorm > 0.25 && z >= 48 && z <= 68) {
        if (Math.abs(x) <= 1 && z >= 53 && z <= 56) return { color: SPAL.studBlue, mat: 'iron' };
        return { color: Math.abs(x) <= 1.2 ? SPAL.silverBright : SPAL.silverMid, mat: 'iron' };
      }
      if (z >= 69) return { color: SPAL.ironDeep, mat: 'hide' };
      return ironCoat(x, y, z, vNorm);
    }, {
      capStart: true,
      capEnd: 'dome',
      startCollar: { bendRad: 0.40, color: { color: SPAL.ironDeep, mat: 'fur' } },
    });

    builtSockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: STEED_HEAD_PIVOT,
      voxelSize: vs,
      eyeXAbs: ST_EYE_X,
      eyeY: ST_EYE_Y,
      eyeZ: ST_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: 0x3b7cb8,
      irisBrightHex: 0x6cb4e8,
      pupilHex: 0x10141a,
      scleraHex: 0xe6eef6,
      catchlightHex: 0xffffff,
      eyelidHex: 0x434c59,
      browHex: SPAL.silverDark,
      nocturnal: false,
    });
  });

  bone('jaw', 'head', [0, 108, 54], [-6, 97, 50], [6, 111, 74], ({ sweep }) => {
    sweep([
      { x: 0, y: 107.0, z: 52, rx: 4.6, ryTop: 2.2, ryBot: 2.9 },
      { x: 0, y: 103.8, z: 60, rx: 3.7, ryTop: 1.9, ryBot: 2.4 },
      { x: 0, y: 100.8, z: 68, rx: 2.9, ryTop: 1.5, ryBot: 2.0 },
      { x: 0, y: 100.0, z: 72, rx: 2.4, ryTop: 1.3, ryBot: 1.6 },
    ], (x, y, z) => ({
      color: z >= 68 ? SPAL.ironDeep : SPAL.ironBase,
      mat: z >= 68 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  // Properly proportioned angled equine ears (not tall rabbit ears!)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    bone(`ear_${tag}`, 'head', [s * 3.6, 120, 48], [s < 0 ? -10 : 1, 118, 44], [s < 0 ? -1 : 10, 132, 52], ({ sweep }) => {
      sweep([
        { x: s * 3.6, y: 119.5, z: 48, rx: 1.9, ryTop: 1.7, ryBot: 1.7 },
        { x: s * 4.5, y: 124.0, z: 48.6, rx: 1.5, ryTop: 1.2, ryBot: 1.2 },
        { x: s * 4.9, y: 128.0, z: 49.4, rx: 0.9, ryTop: 0.8, ryBot: 0.8 },
      ], (x, y) => ({ color: y >= 126 ? SPAL.silverMid : SPAL.ironBase, mat: y >= 126 ? 'iron' : 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  // Flowing silver-white royal tail (2 segments)
  const sTail = (x, y, z) => ({
    color: (Math.round(y + z) % 2 === 0) ? SPAL.maneSnow : SPAL.manePearl,
    mat: 'fur',
  });
  bone('tail_0', 'torso', [0, 89, -40], [-8, 62, -55], [8, 95, -36], ({ sweep }) => {
    sweep([
      { x: 0, y: 90, z: -38, rx: 4.0, ryTop: 3.8, ryBot: 3.8 },
      { x: 0, y: 79, z: -46, rx: 4.5, ryTop: 4.2, ryBot: 4.2 },
      { x: 0, y: 66, z: -50, rx: 4.2, ryTop: 3.9, ryBot: 3.9 },
    ], sTail, { capStart: true, capEnd: true });
  });
  bone('tail_1', 'tail_0', [0, 66, -50], [-8, 28, -58], [8, 69, -44], ({ sweep }) => {
    sweep([
      { x: 0, y: 67, z: -50, rx: 4.1, ryTop: 3.8, ryBot: 3.8 },
      { x: 0, y: 47, z: -53, rx: 3.7, ryTop: 3.4, ryBot: 3.4 },
      { x: 0, y: 30, z: -53, rx: 1.9, ryTop: 1.7, ryBot: 1.7 },
    ], sTail, { capStart: true, capEnd: 'dome' });
  });

  // 4. FOUR MUSCULAR LEGS (9v cannons + silver shin guards + silver-shod hooves flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const fx = s * 11.0;
    bone(`leg_F${side}_upper`, 'torso', [fx, 76, 24], [fx - 10, 32, 12], [fx + 10, 98, 36], ({ limb }) => {
      limb([
        { x: s * 9.8, y: 91, z: 22, rxLat: 6.8, rxMed: 7.0, rFront: 9.2, rBack: 8.6, frontKeel: 0.16, backKeel: 0.12 },
        { x: fx, y: 74, z: 25, rxLat: 6.4, rxMed: 6.2, rFront: 7.8, rBack: 8.0, frontKeel: 0.14, backKeel: 0.16 },
        { x: fx, y: 55, z: 21, rxLat: 5.4, rxMed: 5.2, rFront: 6.0, rBack: 6.8, frontKeel: 0.12, backKeel: 0.22 },
        { x: fx, y: 42, z: 24, rxLat: 5.0, rxMed: 4.8, rFront: 5.2, rBack: 5.4, frontKeel: 0.14, backKeel: 0.16 },
        { x: fx, y: 34, z: 25, rxLat: 4.8, rxMed: 4.6, rFront: 5.0, rBack: 5.2, frontKeel: 0.16, backKeel: 0.18 },
      ], ironCoat, { sideSign: s, startCollar: { bendRad: 0.40, color: { color: SPAL.ironDeep, mat: 'fur' } } });
    });

    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 34, 25], [fx - 7, 9, 17], [fx + 7, 38, 34], ({ limb }) => {
      limb([
        { x: fx, y: 36, z: 25, rxLat: 4.9, rxMed: 4.7, rFront: 5.0, rBack: 5.2, frontKeel: 0.14, backKeel: 0.18 },
        { x: fx, y: 23, z: 25, rxLat: 4.5, rxMed: 4.3, rFront: 4.5, rBack: 4.9, frontKeel: 0.12, backKeel: 0.22 },
        { x: fx, y: 12, z: 26, rxLat: 4.8, rxMed: 4.6, rFront: 4.8, rBack: 5.3, frontKeel: 0.12, backKeel: 0.24 },
      ], (x, y, z) => (z >= 27 && y >= 15 && y <= 33
        ? { color: SPAL.silverBright, mat: 'iron' }
        : { color: SPAL.ironDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });

    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 12, 26], [fx - 7, 0, 18], [fx + 7, 15, 36], ({ hoof }) => {
      hoof({
        cx: fx,
        cz: 26,
        fetlockY: 12,
        pasternR: 4.4,
        hoofRadiusX: 4.9,
        hoofLenBack: 4.8,
        hoofLenFront: 5.9,
        hoofHeight: 6,
        pasternFwd: 1.8,
        cloven: false,
        dewclaws: false,
        horseshoe: true,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: SPAL.ironDeep,
          coronet: SPAL.coronet,
          hoofRim: SPAL.hoofMid,
          hoofMid: SPAL.hoofMid,
          hoofDark: SPAL.hoofDark,
          hoofShoe: SPAL.hoofShoe,
          fetlockHair: SPAL.manePearl,
        },
      });
    });

    const bx = s * 11.6;
    bone(`leg_B${side}_upper`, 'torso', [bx, 82, -24], [bx - 10, 32, -40], [bx + 10, 100, -13], ({ limb }) => {
      limb([
        { x: s * 10.2, y: 92, z: -24, rxLat: 7.8, rxMed: 7.6, rFront: 10.2, rBack: 9.8, frontKeel: 0.14, backKeel: 0.18 },
        { x: bx, y: 74, z: -22, rxLat: 7.2, rxMed: 6.8, rFront: 9.2, rBack: 9.0, frontKeel: 0.18, backKeel: 0.16 },
        { x: bx, y: 55, z: -23, rxLat: 6.0, rxMed: 5.5, rFront: 7.0, rBack: 7.6, frontKeel: 0.14, backKeel: 0.24 },
        { x: bx, y: 42, z: -31, rxLat: 5.2, rxMed: 4.9, rFront: 5.4, rBack: 6.6, frontKeel: 0.12, backKeel: 0.28 },
        { x: bx, y: 34, z: -33, rxLat: 5.0, rxMed: 4.7, rFront: 5.2, rBack: 6.2, frontKeel: 0.14, backKeel: 0.28 },
      ], ironCoat, { sideSign: s, startCollar: { bendRad: 0.42, color: { color: SPAL.ironDeep, mat: 'fur' } } });
    });

    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [bx, 34, -33], [bx - 7, 9, -41], [bx + 7, 38, -24], ({ limb }) => {
      limb([
        { x: bx, y: 36, z: -33, rxLat: 5.0, rxMed: 4.7, rFront: 5.2, rBack: 6.2, frontKeel: 0.14, backKeel: 0.28 },
        { x: bx, y: 23, z: -32, rxLat: 4.6, rxMed: 4.4, rFront: 4.7, rBack: 5.1, frontKeel: 0.12, backKeel: 0.24 },
        { x: bx, y: 12, z: -30, rxLat: 4.9, rxMed: 4.7, rFront: 4.9, rBack: 5.4, frontKeel: 0.12, backKeel: 0.24 },
      ], (x, y, z) => (z >= -29 && y >= 15 && y <= 33
        ? { color: SPAL.silverBright, mat: 'iron' }
        : { color: SPAL.ironDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });

    bone(`hoof_B${side}`, `leg_B${side}_lower`, [bx, 12, -30], [bx - 7, 0, -38], [bx + 7, 15, -20], ({ hoof }) => {
      hoof({
        cx: bx,
        cz: -30,
        fetlockY: 12,
        pasternR: 4.5,
        hoofRadiusX: 5.0,
        hoofLenBack: 4.9,
        hoofLenFront: 5.9,
        hoofHeight: 6,
        pasternFwd: 1.8,
        cloven: false,
        dewclaws: false,
        horseshoe: true,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: SPAL.ironDeep,
          coronet: SPAL.coronet,
          hoofRim: SPAL.hoofMid,
          hoofMid: SPAL.hoofMid,
          hoofDark: SPAL.hoofDark,
          hoofShoe: SPAL.hoofShoe,
          fetlockHair: SPAL.manePearl,
        },
      });
    });
  }

  const handle = kernel.complete();
  const saddleNode = handle.joints?.mount_saddle_attachment;
  if (saddleNode) {
    saddleNode.userData = { ...(saddleNode.userData ?? {}), isMountSaddle: true };
  }
  const sMid = ROYAL_PROFILE(0);
  const rootObj = handle.object3D ?? handle.root;
  const mountSaddleSocket = Object.freeze({
    anchorLocal: Object.freeze([0, +((sMid.cy + sMid.ryTop) * vs).toFixed(4), +((rootObj?.position?.z ?? 0)).toFixed(4)]),
    backLengthM: +(24 * vs).toFixed(4),
    torsoWidthM: +(sMid.rx * 2 * vs).toFixed(4),
    girthHeightM: +((sMid.ryTop + sMid.ryBot) * vs).toFixed(4),
    mountClass: 'horse',
    humpType: 'none',
    bone: 'torso',
  });
  if (rootObj) {
    rootObj.userData = { ...(rootObj.userData ?? {}), mountSaddleSocket };
  }
  handle.mountSaddleSocket = mountSaddleSocket;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.eyeSockets = builtSockets;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.expressionSpec = EXPRESSION_SPEC;
  return handle;
}

export function buildVisual(ctx = {}) {
  return buildSilvermanePlateSteedRig(ASSET_ID, ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const STEED_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '银鬃重甲驹',
  nameEn: 'Silvermane Plate Steed',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildSilvermanePlateSteedRig(ASSET_ID, { lodLevel: 0, voxelSizeMeters: voxelSize, materials });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') rigHandle.animate(elapsed, animState);
  },
});

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '银鬃重甲驹',
  nameEn: 'Silvermane Plate Steed',
  lore: '晨星高地罕见的深铁灰重甲战马坐骑，颈披流银白飘逸长鬃与马尾，身覆精锻亮银马面罩、颈护片与重胸战甲，镶嵌蓝银饰钉与深蓝皮革战鞍，冲锋铁蹄沉稳如钟。',
  category: 'mount',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'kingdom_sunspire',
  tags: Object.freeze(['mount', 'companion', 'rare_morph', 'silvermane', 'plate_steed', 'destrier']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 68,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['fur', 'hide', 'leather', 'iron', 'hoof', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 1.58,
    saddleOffset: Object.freeze([0, 1.54, -0.02]),
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'silvermane_plate_steed',
    animateStates: AVAILABLE_ACTIONS,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: STEED_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
