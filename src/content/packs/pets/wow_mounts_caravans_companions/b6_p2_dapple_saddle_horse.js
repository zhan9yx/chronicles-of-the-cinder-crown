/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/b6_p2_dapple_saddle_horse.js
 * Wave-9A Quadruped Anatomy V2 upgrade: `c6_mnt_dapple_saddle_horse`.
 *
 * Dapple Grey Saddle Horse (endurance riding mount):
 * - 0.014m lattice, ~1.55m withers, 0.51 belly ratio, 8-9v cannons grounded
 *   flush at y = 0 with iron horseshoes.
 * - Smooth organic coat-flow dappling via layered valueNoise3D / coatFlowRelief
 *   (zero checkerboard noise), warm blue wool saddle blanket with gold piping,
 *   padded brown leather saddle, brass stirrups, and fitted leather bridle.
 * - Parallel-transport arched neck, flowing charcoal-silver mane and tail,
 *   seamless muzzle with closed jaw, and Option B recessed lateral eyes.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  valueNoise3D,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ITEM_ID = 'c6_mnt_dapple_saddle_horse';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE_M = 0.014;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'DomesticatedCalm',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.28,
  nightGlow: 0.08,
  moodTint: 'warm_hazel',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const SADDLE_HEAD_PIVOT = [0, 112, 48];
const S_EYE_X = 6;
const S_EYE_Y = 112;
const S_EYE_Z = 52;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([(-S_EYE_X - SADDLE_HEAD_PIVOT[0]) * VOXEL_SIZE_M, -VOXEL_SIZE_M, (S_EYE_Z - 2 - SADDLE_HEAD_PIVOT[2]) * VOXEL_SIZE_M]),
      max: Object.freeze([(-S_EYE_X + 2 - SADDLE_HEAD_PIVOT[0]) * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M, (S_EYE_Z + 3 - SADDLE_HEAD_PIVOT[2]) * VOXEL_SIZE_M]),
    }),
    center: Object.freeze([(-S_EYE_X + 1.5 - SADDLE_HEAD_PIVOT[0]) * VOXEL_SIZE_M, 0.5 * VOXEL_SIZE_M, (S_EYE_Z + 0.5 - SADDLE_HEAD_PIVOT[2]) * VOXEL_SIZE_M]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'HorizontalRect',
    irisHex: '#c9934c',
    eyelidHex: '#5a5c62',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#c9934c',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([(S_EYE_X - 1 - SADDLE_HEAD_PIVOT[0]) * VOXEL_SIZE_M, -VOXEL_SIZE_M, (S_EYE_Z - 2 - SADDLE_HEAD_PIVOT[2]) * VOXEL_SIZE_M]),
      max: Object.freeze([(S_EYE_X + 1 - SADDLE_HEAD_PIVOT[0]) * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M, (S_EYE_Z + 3 - SADDLE_HEAD_PIVOT[2]) * VOXEL_SIZE_M]),
    }),
    center: Object.freeze([(S_EYE_X - 0.5 - SADDLE_HEAD_PIVOT[0]) * VOXEL_SIZE_M, 0.5 * VOXEL_SIZE_M, (S_EYE_Z + 0.5 - SADDLE_HEAD_PIVOT[2]) * VOXEL_SIZE_M]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'HorizontalRect',
    irisHex: '#c9934c',
    eyelidHex: '#5a5c62',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#c9934c',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    }),
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_M,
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
      lashHex: '#252629',
      eyelidHex: '#5a5c62',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 5, thicknessV: 1, reliefZ: 0, hex: '#5a5c62' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 5, thicknessV: 1, reliefZ: 0, hex: '#5a5c62' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#43454a',
      backingHex: '#1d1c20',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.06,
      eyeGlowHex: '#c9934c',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'backstep',
  'attack',
  'attack_stomp',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  intelligenceTier: 'Medium',
  attackStyle: 'hoof_kick',
  anatomicalPreset: 'ungulate',
  strideHz: 1.85,
  breathHz: 0.52,
  breath: 0.007,
  sway: 0.015,
  lateral: 0.018,
  counter: 0.022,
  tailLag: 0.44,
  crestLag: 0.24,
  curiosity: 0.45,
  windup: 0.22,
  strike: 0.14,
  recovery: 0.26,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -12 * VOXEL_SIZE_M, VOXEL_SIZE_M]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -12 * VOXEL_SIZE_M, VOXEL_SIZE_M]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -12 * VOXEL_SIZE_M, VOXEL_SIZE_M]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -12 * VOXEL_SIZE_M, VOXEL_SIZE_M]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'saddle', bone: 'torso', at: Object.freeze([0, 31 * VOXEL_SIZE_M, 0]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});

const MOUNT_SOCKETS = Object.freeze({
  rider: Object.freeze([0, 1.54, 0.02]),
  bridle: Object.freeze([0, 1.48, 0.88]),
});

const DAPPLE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.20, 0.22], ry: [-0.18, 0.18], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck', true, { rx: [-0.46, 0.78], ry: [-0.44, 0.44], rz: [-0.24, 0.24] }),
  head: jointLimits('head', true, { rx: [-0.36, 0.54], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.36], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear', true, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.22, 0.14] }),
  ear_R: jointLimits('ear', true, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.14, 0.22] }),
  tail_0: jointLimits('tail', true, { rx: [-0.48, 0.56], ry: [-0.44, 0.44], rz: [-0.28, 0.28] }),
  tail_1: jointLimits('tail', true, { rx: [-0.40, 0.48], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.76, 0.82], ry: [-0.10, 0.10], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.76, 0.82], ry: [-0.10, 0.10], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.80, 0.74], ry: [-0.10, 0.10], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.80, 0.74], ry: [-0.10, 0.10], rz: [-0.12, 0.12] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.94], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.94], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.90, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.90, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  hoof_FL: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_FR: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_BL: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_BR: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const GRAY_PAL = Object.freeze({
  light: 0xd0d4d8,
  base: 0xb1b7be,
  mid: 0x8e959e,
  dappleRing: 0x707780,
  stocking: 0x4c5158,
  muzzle: 0x3b3e44,
  maneDark: 0x3e4249,
  maneSilver: 0xaab0b8,
  leather: 0x6b4226,
  leatherDark: 0x4a2c18,
  blanketBlue: 0x264b7e,
  blanketDeep: 0x1b365c,
  goldTrim: 0xd3a749,
  brass: 0xc29238,
  hoofDark: 0x252427,
  hoofMid: 0x3c3a3f,
  hoofShoe: 0x89929e,
  coronet: 0x45474c,
  throat: 0x221a1c,
});

// Organic smooth dappled grey (uses low-frequency 3D noise + coatFlowRelief, zero checkerboard!)
function dappleCoat(x, y, z, vNorm) {
  const nBroad = valueNoise3D(x * 0.14, y * 0.14, z * 0.14, 11);
  const nFine = coatFlowRelief(x, y, z, 0.42, 0.11, 29);
  const ring = Math.abs(nBroad - 0.52);
  if (vNorm < -0.50) return { color: GRAY_PAL.light, mat: 'fur' };
  if (ring < 0.095 && z > -36 && z < 26 && y > 62) {
    return { color: nFine > 0 ? GRAY_PAL.mid : GRAY_PAL.dappleRing, mat: 'fur' };
  }
  if (nBroad > 0.62) return { color: GRAY_PAL.light, mat: 'fur' };
  if (nBroad < 0.34) return { color: GRAY_PAL.mid, mat: 'fur' };
  return { color: GRAY_PAL.base, mat: 'fur' };
}

const SADDLE_HORSE_PROFILE = anatomicalProfile([
  { z: -40, cy: 84, rx: 5.5, ryTop: 8, ryBot: 9, ...ANATOMY_STATIONS.muscular_croup },
  { z: -32, cy: 85, rx: 14.2, ryTop: 19, ryBot: 19, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.22 },
  { z: -20, cy: 85, rx: 16.0, ryTop: 22, ryBot: 21, ...ANATOMY_STATIONS.muscular_croup, flankFlat: 0.40 },
  { z: -8, cy: 83, rx: 14.8, ryTop: 21, ryBot: 23, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.52 },
  { z: 6, cy: 82, rx: 16.2, ryTop: 24, ryBot: 25, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.54 },
  { z: 18, cy: 82, rx: 15.6, ryTop: 28, ryBot: 25, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
  { z: 29, cy: 80, rx: 13.8, ryTop: 21, ryBot: 23, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.24 },
  { z: 38, cy: 78, rx: 8.2, ryTop: 11, ryBot: 13, ...ANATOMY_STATIONS.chest_keel },
]);

const DAPPLE_ORAL = oralSculpt(anatomicalProfile([
  { z: 44, cy: 112, rx: 6.0, ryTop: 7.0, ryBot: 7.0, ...ANATOMY_STATIONS.head_cranium },
  { z: 54, cy: 111, rx: 6.0, ryTop: 6.6, ryBot: 6.6, ...ANATOMY_STATIONS.head_cranium },
  { z: 66, cy: 103, rx: 4.0, ryTop: 4.2, ryBot: 4.2, ...ANATOMY_STATIONS.head_muzzle },
  { z: 72, cy: 100, rx: 3.4, ryTop: 3.4, ryBot: 3.4, ...ANATOMY_STATIONS.head_muzzle },
]), {
  hinge: [0, 106, 54],
  lip: (z) => 105 - (z - 54) * 0.34,
  tip: 72,
  skin: (x, y, z, ny) => dappleCoat(x, y, z, ny).color,
  gum: GRAY_PAL.muzzle,
  palate: GRAY_PAL.throat,
  tongue: GRAY_PAL.muzzle,
});

function buildDappleSaddleHorse(ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE_M);

  const kernel = rig(ITEM_ID, vs, 'quadruped', { ...ctx, lodLevel }, {
    oral: DAPPLE_ORAL.meta,
    limits: DAPPLE_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  const bone = createAnatomicalSculptor(kernel);
  const isBare = ctx?.saddleMode === 'bare' || Boolean(ctx?.bareback);
  let builtSockets = EYE_SOCKETS;

  // 1. TORSO (+ blue wool saddle blanket when saddled, or bare wild dapple coat)
  bone('torso', 'root', [0, 78, 0], [-20, 52, -44], [20, 120, 42], ({ loft }) => {
    loft(SADDLE_HORSE_PROFILE, -40, 38, (x, y, z, vNorm) => {
      // Draped blue wool saddle blanket hugging ribcage & spine
      if (!isBare && z >= -16 && z <= 14 && vNorm >= -0.05) {
        const border = z <= -14 || z >= 12 || vNorm < 0.08;
        if (border) return { color: GRAY_PAL.goldTrim, mat: 'brass' };
        return { color: (Math.round(x * 0.5 + z * 0.5) % 4 === 0 ? GRAY_PAL.blanketDeep : GRAY_PAL.blanketBlue), mat: 'wool' };
      }
      return dappleCoat(x, y, z, vNorm);
    }, {
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.45, 0.12, 29),
      maxReliefPad: 2,
      landmarks: [
        { x: 14.0, y: 90, z: 20, rx: 5, ry: 11, rz: 8, weight: 1.4, mirror: true },
        { x: 14.2, y: 93, z: -23, rx: 5, ry: 9, rz: 7, weight: 1.2, mirror: true },
      ],
    });
  });

  // Decoupled swappable saddle/tack group (controlled by ctx?.saddleMode !== 'bare')
  if (!isBare) {
    bone('mount_saddle_attachment', 'torso', [0, 78, 0], [-20, 52, -14], [20, 120, 14], ({ point }) => {
      // Contoured padded leather English saddle hugging SADDLE_HORSE_PROFILE spine & ribs
      const saddleSurfY = (x, z) => {
        const s = SADDLE_HORSE_PROFILE(z);
        const u = Math.min(0.98, Math.abs(x) / Math.max(1, s.rx));
        const pU = s.pU ?? 2.2;
        const arch = Math.pow(Math.max(0, 1 - Math.pow(u, pU)), 0.5);
        return Math.round(s.cy + s.ryTop * arch);
      };
      for (let z = -12; z <= 11; z++) {
        const s = SADDLE_HORSE_PROFILE(z);
        const maxX = Math.round(s.rx * 0.84);
        const uZ = (z + 0.5) / 11.5;
        const seatDip = Math.round(1.6 * (1 - uZ * uZ));
        for (let x = -maxX; x <= maxX; x++) {
          const ax = Math.abs(x);
          const ySurf = saddleSurfY(x, z);
          const isFlap = ax >= 9;
          const thick = isFlap ? 1 : (2 - (ax <= 5 ? Math.min(1, seatDip) : 0));
          for (let y = ySurf - 1; y <= ySurf + thick; y++) {
            point(x, y, z, isFlap || ax >= 8 ? GRAY_PAL.leatherDark : GRAY_PAL.leather, 'leather');
          }
        }
      }
      // Curved rear cantle arch (z = -11..-9)
      for (let x = -8; x <= 8; x++) {
        const arch = Math.round(4.0 * Math.max(0, 1 - (x / 8.5) ** 2));
        for (let z = -11; z <= -9; z++) {
          const y0 = saddleSurfY(x, z) + 1;
          const top = y0 + Math.max(1, arch - (z === -9 ? 1 : 0));
          for (let y = y0; y <= top; y++) {
            point(x, y, z, y === top ? GRAY_PAL.leather : GRAY_PAL.leatherDark, 'leather');
          }
        }
      }
      // Curved front pommel arch (z = 8..10) clearing withers cleanly
      for (let x = -7; x <= 7; x++) {
        const arch = Math.round(3.8 * Math.max(0, 1 - (x / 7.5) ** 2));
        for (let z = 8; z <= 10; z++) {
          const y0 = saddleSurfY(x, z) + 1;
          const top = y0 + Math.max(1, arch - (z === 8 ? 1 : 0));
          for (let y = y0; y <= top; y++) {
            point(x, y, z, y === top ? GRAY_PAL.goldTrim : GRAY_PAL.leatherDark, y === top ? 'brass' : 'leather');
          }
        }
      }
      // Contoured leather girth strap wrapping solidly underneath barrel at z = 5..7
      for (let z = 5; z <= 7; z++) {
        const s = SADDLE_HORSE_PROFILE(z);
        const outerX = Math.round(s.rx + 0.5);
        for (let x = -outerX; x <= outerX; x++) {
          const ax = Math.abs(x);
          const u = Math.min(0.99, ax / Math.max(1, s.rx));
          const yBot = Math.round(s.cy - s.ryBot * Math.sqrt(Math.max(0, 1 - u * u)));
          if (ax <= outerX - 2) {
            point(x, yBot, z, GRAY_PAL.leatherDark, 'leather');
          } else {
            const yTop = saddleSurfY(Math.sign(x) * Math.round(s.rx * 0.82), z);
            for (let y = Math.min(yBot + 1, Math.round(s.cy - 6)); y <= yTop; y++) {
              point(x, y, z, z === 6 && y === Math.round(s.cy - 9) ? GRAY_PAL.brass : GRAY_PAL.leatherDark, z === 6 && y === Math.round(s.cy - 9) ? 'brass' : 'leather');
            }
          }
        }
      }
      // Flank-hugged stirrup leathers & brass stirrup irons
      for (const sgn of [-1, 1]) {
        const sMid = SADDLE_HORSE_PROFILE(0);
        const sx = sgn * Math.round(sMid.rx + 0.6);
        const topFlank = saddleSurfY(sgn * Math.round(sMid.rx * 0.82), 0);
        for (let y = 76; y <= topFlank; y++) point(sx, y, 0, GRAY_PAL.leatherDark, 'leather');
        for (let dz = -1; dz <= 2; dz++) {
          point(sx, 73, dz, GRAY_PAL.brass, 'brass');
          point(sx, 76, dz, GRAY_PAL.brass, 'brass');
        }
        for (let y = 73; y <= 76; y++) {
          point(sx, y, -1, GRAY_PAL.brass, 'brass');
          point(sx, y, 2, GRAY_PAL.brass, 'brass');
        }
      }
    });
  }

  // 2. NECK_0: Arched graceful grey neck deeply socketed into chest/withers + salt-and-pepper flowing mane
  bone('neck_0', 'torso', [0, 83, 27], [-14, 64, 13], [14, 124, 54], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 84, z: 18, rx: 12.8, ryTop: 17.6, ryBot: 14.6, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 90, z: 26, rx: 10.2, ryTop: 13.2, ryBot: 11.4, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 98, z: 34, rx: 8.2, ryTop: 10.2, ryBot: 9.2, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 106, z: 41, rx: 6.8, ryTop: 8.4, ryBot: 7.6, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 112, z: 47, rx: 5.9, ryTop: 7.2, ryBot: 6.6, ...ANATOMY_STATIONS.arched_neck },
    ], dappleCoat, {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: GRAY_PAL.mid, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.38, color: { color: GRAY_PAL.mid, mat: 'fur' } },
    });
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const mz = Math.round(18 + t * 27);
      const my = Math.round(101 + t * 19);
      const col = i % 3 === 0 ? GRAY_PAL.maneSilver : GRAY_PAL.maneDark;
      point(0, my, mz, col, 'fur');
      point(1, my - 1, mz - 1, col, 'fur');
      point(2, my - 3, mz - 1, GRAY_PAL.maneDark, 'fur');
    }
  });

  // 3. HEAD: Refined dapple grey head + leather bridle + brass buckles + Option B eyes
  bone('head', 'neck_0', SADDLE_HEAD_PIVOT, [-10, 94, 41], [10, 126, 74], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 114, z: 44, rx: 6.2, ryTop: 6.6, ryBot: 7.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 112, z: 52, rx: 6.3, ryTop: 6.8, ryBot: 7.4, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 106, z: 60, rx: 4.6, ryTop: 4.9, ryBot: 4.8, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 101, z: 67, rx: 3.7, ryTop: 3.8, ryBot: 3.7, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 100, z: 71, rx: 3.2, ryTop: 3.2, ryBot: 3.1, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => {
      // Leather noseband & browband bridle straps
      if (z === 64 || (z === 49 && vNorm > 0.25)) return { color: GRAY_PAL.leatherDark, mat: 'leather' };
      if (Math.abs(x) >= 4.2 && z >= 52 && z <= 64 && Math.abs(y - (110 - (z - 52) * 0.48)) <= 0.9) {
        return { color: z === 60 ? GRAY_PAL.brass : GRAY_PAL.leatherDark, mat: z === 60 ? 'brass' : 'leather' };
      }
      if (z >= 67) return { color: GRAY_PAL.muzzle, mat: 'hide' };
      return dappleCoat(x, y, z, vNorm);
    }, {
      capStart: true,
      capEnd: 'dome',
      startCollar: { bendRad: 0.40, color: { color: GRAY_PAL.mid, mat: 'fur' } },
    });

    builtSockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: SADDLE_HEAD_PIVOT,
      voxelSize: vs,
      eyeXAbs: S_EYE_X,
      eyeY: S_EYE_Y,
      eyeZ: S_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: 0x8d6332,
      irisBrightHex: 0xc9934c,
      pupilHex: 0x101114,
      scleraHex: 0xe3dfd6,
      catchlightHex: 0xf4f8ff,
      eyelidHex: 0x5a5c62,
      browHex: GRAY_PAL.dappleRing,
      nocturnal: false,
    });
  });

  bone('jaw', 'head', [0, 106, 54], [-6, 95, 50], [6, 109, 72], ({ sweep }) => {
    sweep([
      { x: 0, y: 105.0, z: 52, rx: 4.3, ryTop: 2.1, ryBot: 2.8 },
      { x: 0, y: 102.0, z: 60, rx: 3.5, ryTop: 1.8, ryBot: 2.3 },
      { x: 0, y: 99.2, z: 67, rx: 2.8, ryTop: 1.5, ryBot: 1.9 },
      { x: 0, y: 98.4, z: 70, rx: 2.3, ryTop: 1.3, ryBot: 1.5 },
    ], (x, y, z) => ({
      color: z >= 67 ? GRAY_PAL.muzzle : GRAY_PAL.mid,
      mat: z >= 67 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    bone(`ear_${tag}`, 'head', [s * 3.4, 118, 46], [s < 0 ? -9 : 1, 116, 42], [s < 0 ? -1 : 9, 132, 50], ({ sweep }) => {
      sweep([
        { x: s * 3.4, y: 117.5, z: 46, rx: 1.8, ryTop: 1.7, ryBot: 1.7 },
        { x: s * 4.2, y: 122.5, z: 46.5, rx: 1.4, ryTop: 1.3, ryBot: 1.3 },
        { x: s * 4.6, y: 127.5, z: 47, rx: 0.9, ryTop: 0.8, ryBot: 0.8 },
      ], (x, y) => ({ color: y >= 125 ? GRAY_PAL.maneDark : GRAY_PAL.base, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  const tailShade = (x, y, z) => ({
    color: (Math.round(y + z) % 3 === 0) ? GRAY_PAL.maneSilver : GRAY_PAL.maneDark,
    mat: 'fur',
  });
  bone('tail_0', 'torso', [0, 88, -38], [-7, 62, -52], [7, 94, -34], ({ sweep }) => {
    sweep([
      { x: 0, y: 89, z: -36, rx: 3.5, ryTop: 3.3, ryBot: 3.3 },
      { x: 0, y: 78, z: -44, rx: 4.0, ryTop: 3.8, ryBot: 3.8 },
      { x: 0, y: 66, z: -47, rx: 3.8, ryTop: 3.5, ryBot: 3.5 },
    ], tailShade, { capStart: true, capEnd: true });
  });
  bone('tail_1', 'tail_0', [0, 66, -47], [-7, 29, -54], [7, 69, -42], ({ sweep }) => {
    sweep([
      { x: 0, y: 67, z: -47, rx: 3.7, ryTop: 3.5, ryBot: 3.5 },
      { x: 0, y: 48, z: -50, rx: 3.3, ryTop: 3.1, ryBot: 3.1 },
      { x: 0, y: 31, z: -50, rx: 1.7, ryTop: 1.6, ryBot: 1.6 },
    ], tailShade, { capStart: true, capEnd: 'dome' });
  });

  // 4. FOUR ATHLETIC LEGS (8-9v cannons + iron horseshoes flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const fx = s * 10.2;
    bone(`leg_F${side}_upper`, 'torso', [fx, 75, 23], [fx - 9, 32, 12], [fx + 9, 96, 34], ({ limb }) => {
      limb([
        { x: s * 9.2, y: 89, z: 21, rxLat: 6.2, rxMed: 6.5, rFront: 8.6, rBack: 8.0, frontKeel: 0.14, backKeel: 0.12 },
        { x: fx, y: 73, z: 24, rxLat: 5.8, rxMed: 5.8, rFront: 7.2, rBack: 7.6, frontKeel: 0.14, backKeel: 0.16 },
        { x: fx, y: 55, z: 20, rxLat: 5.0, rxMed: 4.8, rFront: 5.4, rBack: 6.2, frontKeel: 0.10, backKeel: 0.22 },
        { x: fx, y: 42, z: 23, rxLat: 4.6, rxMed: 4.4, rFront: 4.8, rBack: 5.0, frontKeel: 0.14, backKeel: 0.14 },
        { x: fx, y: 34, z: 24, rxLat: 4.5, rxMed: 4.3, rFront: 4.7, rBack: 4.9, frontKeel: 0.16, backKeel: 0.18 },
      ], (x, y, z, vNorm) => (y <= 40 ? { color: GRAY_PAL.stocking, mat: 'fur' } : dappleCoat(x, y, z, vNorm)), {
        sideSign: s,
        startCollar: { bendRad: 0.40, color: { color: GRAY_PAL.mid, mat: 'fur' } },
      });
    });

    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 34, 24], [fx - 7, 9, 16], [fx + 7, 38, 32], ({ limb }) => {
      limb([
        { x: fx, y: 36, z: 24, rxLat: 4.6, rxMed: 4.4, rFront: 4.7, rBack: 4.9, frontKeel: 0.14, backKeel: 0.18 },
        { x: fx, y: 23, z: 24, rxLat: 4.2, rxMed: 4.0, rFront: 4.2, rBack: 4.6, frontKeel: 0.10, backKeel: 0.22 },
        { x: fx, y: 12, z: 25, rxLat: 4.5, rxMed: 4.3, rFront: 4.5, rBack: 5.0, frontKeel: 0.10, backKeel: 0.22 },
      ], () => ({ color: GRAY_PAL.stocking, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });

    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 12, 25], [fx - 7, 0, 17], [fx + 7, 15, 35], ({ hoof }) => {
      hoof({
        cx: fx,
        cz: 25,
        fetlockY: 12,
        pasternR: 4.1,
        hoofRadiusX: 4.6,
        hoofLenBack: 4.5,
        hoofLenFront: 5.6,
        hoofHeight: 6,
        pasternFwd: 1.8,
        cloven: false,
        dewclaws: false,
        horseshoe: true,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: GRAY_PAL.stocking,
          coronet: GRAY_PAL.coronet,
          hoofRim: GRAY_PAL.hoofMid,
          hoofMid: GRAY_PAL.hoofMid,
          hoofDark: GRAY_PAL.hoofDark,
          hoofShoe: GRAY_PAL.hoofShoe,
          fetlockHair: GRAY_PAL.stocking,
        },
      });
    });

    const bx = s * 10.8;
    bone(`leg_B${side}_upper`, 'torso', [bx, 81, -23], [bx - 9, 32, -39], [bx + 9, 98, -13], ({ limb }) => {
      limb([
        { x: s * 9.4, y: 90, z: -23, rxLat: 7.2, rxMed: 7.2, rFront: 9.5, rBack: 9.3, frontKeel: 0.14, backKeel: 0.18 },
        { x: bx, y: 73, z: -21, rxLat: 6.8, rxMed: 6.4, rFront: 8.6, rBack: 8.6, frontKeel: 0.18, backKeel: 0.16 },
        { x: bx, y: 54, z: -22, rxLat: 5.6, rxMed: 5.2, rFront: 6.6, rBack: 7.2, frontKeel: 0.14, backKeel: 0.24 },
        { x: bx, y: 42, z: -30, rxLat: 4.9, rxMed: 4.7, rFront: 5.1, rBack: 6.2, frontKeel: 0.12, backKeel: 0.28 },
        { x: bx, y: 34, z: -32, rxLat: 4.7, rxMed: 4.5, rFront: 4.9, rBack: 5.8, frontKeel: 0.14, backKeel: 0.28 },
      ], (x, y, z, vNorm) => (y <= 40 ? { color: GRAY_PAL.stocking, mat: 'fur' } : dappleCoat(x, y, z, vNorm)), {
        sideSign: s,
        startCollar: { bendRad: 0.42, color: { color: GRAY_PAL.mid, mat: 'fur' } },
      });
    });

    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [bx, 34, -32], [bx - 7, 9, -40], [bx + 7, 38, -23], ({ limb }) => {
      limb([
        { x: bx, y: 36, z: -32, rxLat: 4.7, rxMed: 4.5, rFront: 4.9, rBack: 5.8, frontKeel: 0.14, backKeel: 0.28 },
        { x: bx, y: 23, z: -31, rxLat: 4.3, rxMed: 4.1, rFront: 4.3, rBack: 4.8, frontKeel: 0.10, backKeel: 0.24 },
        { x: bx, y: 12, z: -29, rxLat: 4.6, rxMed: 4.4, rFront: 4.6, rBack: 5.1, frontKeel: 0.10, backKeel: 0.22 },
      ], () => ({ color: GRAY_PAL.stocking, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });

    bone(`hoof_B${side}`, `leg_B${side}_lower`, [bx, 12, -29], [bx - 7, 0, -37], [bx + 7, 15, -19], ({ hoof }) => {
      hoof({
        cx: bx,
        cz: -29,
        fetlockY: 12,
        pasternR: 4.2,
        hoofRadiusX: 4.7,
        hoofLenBack: 4.7,
        hoofLenFront: 5.6,
        hoofHeight: 6,
        pasternFwd: 1.8,
        cloven: false,
        dewclaws: false,
        horseshoe: true,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: GRAY_PAL.stocking,
          coronet: GRAY_PAL.coronet,
          hoofRim: GRAY_PAL.hoofMid,
          hoofMid: GRAY_PAL.hoofMid,
          hoofDark: GRAY_PAL.hoofDark,
          hoofShoe: GRAY_PAL.hoofShoe,
          fetlockHair: GRAY_PAL.stocking,
        },
      });
    });
  }

  const handle = kernel.complete();
  const saddleNode = handle.joints?.mount_saddle_attachment;
  if (saddleNode) {
    saddleNode.userData = { ...(saddleNode.userData ?? {}), isMountSaddle: true };
  }
  const sMid = SADDLE_HORSE_PROFILE(0);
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
  handle.availableActions = availableActions;
  handle.eyeSockets = builtSockets;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.expressionSpec = EXPRESSION_SPEC;
  return handle;
}

export function buildVisual(ctx = {}) {
  return buildDappleSaddleHorse(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '灰斑鞍马',
  nameEn: 'Dapple Grey Saddle Horse',
  lore: '配备软垫牛皮鞍、蓝底金边鞍褥与黄铜马镫的耐力骑乘马，四蹄钉有防滑铁掌，日行百里只需喂饲燕麦干草与清水。',
  category: 'fauna',
  defaultPolityId: 'kingdom_morningstar',
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['pets', 'mount', 'fauna', 'saddle_horse', 'equine', 'travel']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  availableActions,
  motionProfile,
  motionFit,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.38,
    withersHeightM: 1.54,
    shoulderHeightM: 1.54,
    crownHeightM: 1.84,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    sockets: MOUNT_SOCKETS,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
