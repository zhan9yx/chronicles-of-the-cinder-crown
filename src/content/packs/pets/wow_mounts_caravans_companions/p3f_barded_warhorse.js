/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_barded_warhorse.js
 * Wave-9A Quadruped Anatomy V2 upgrade: `c6_mnt_barded_warhorse`.
 *
 * Steel-Barded Heavy Warhorse (destrier mount):
 * - 0.014m lattice, ~1.60m withers, 0.49 belly ratio, 9-10v cannons with
 *   sculpted iron-shod destrier hooves (horseshoe: true) grounded flush at y = 0.
 * - Heavy muscular destrier torso draped in a contoured crimson caparison with
 *   gold trim, riveted steel peytral chest plate, high-cantle ironwood war saddle.
 * - Bishop parallel-transport arched neck with steel crinet crest guard, steel
 *   chamfron face armor framing recessed Option B lateral eyes, and steel shin greaves.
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
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c6_mnt_barded_warhorse';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.014;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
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
  nocturnalDilate: 0.25,
  nightGlow: 0.10,
  moodTint: 'amber_gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const WAR_HEAD_PIVOT = [0, 116, 52];
const WAR_EYE_X = 6;
const WAR_EYE_Y = 116;
const WAR_EYE_Z = 56;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([(-WAR_EYE_X - WAR_HEAD_PIVOT[0]) * VOXEL_SIZE, -1 * VOXEL_SIZE, (WAR_EYE_Z - 2 - WAR_HEAD_PIVOT[2]) * VOXEL_SIZE]),
      max: Object.freeze([(-WAR_EYE_X + 2 - WAR_HEAD_PIVOT[0]) * VOXEL_SIZE, 2 * VOXEL_SIZE, (WAR_EYE_Z + 3 - WAR_HEAD_PIVOT[2]) * VOXEL_SIZE]),
    }),
    center: Object.freeze([(-WAR_EYE_X + 1.5 - WAR_HEAD_PIVOT[0]) * VOXEL_SIZE, 0.5 * VOXEL_SIZE, (WAR_EYE_Z + 0.5 - WAR_HEAD_PIVOT[2]) * VOXEL_SIZE]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#e8b654',
    eyelidHex: '#3e271a',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#e8b654',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([(WAR_EYE_X - 1 - WAR_HEAD_PIVOT[0]) * VOXEL_SIZE, -1 * VOXEL_SIZE, (WAR_EYE_Z - 2 - WAR_HEAD_PIVOT[2]) * VOXEL_SIZE]),
      max: Object.freeze([(WAR_EYE_X + 1 - WAR_HEAD_PIVOT[0]) * VOXEL_SIZE, 2 * VOXEL_SIZE, (WAR_EYE_Z + 3 - WAR_HEAD_PIVOT[2]) * VOXEL_SIZE]),
    }),
    center: Object.freeze([(WAR_EYE_X - 0.5 - WAR_HEAD_PIVOT[0]) * VOXEL_SIZE, 0.5 * VOXEL_SIZE, (WAR_EYE_Z + 0.5 - WAR_HEAD_PIVOT[2]) * VOXEL_SIZE]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#e8b654',
    eyelidHex: '#3e271a',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#e8b654',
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
      lashHex: '#221b18',
      eyelidHex: '#3e271a',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 5, thicknessV: 1, reliefZ: 0, hex: '#3e271a' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 5, thicknessV: 1, reliefZ: 0, hex: '#3e271a' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#2f1c12',
      backingHex: '#1f1612',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.08,
      eyeGlowHex: '#e8b654',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  intelligenceTier: 'Medium',
  attackStyle: 'hoof_kick',
  anatomicalPreset: 'ungulate',
  strideHz: 1.65,
  breathHz: 0.48,
  breath: 0.008,
  sway: 0.014,
  lateral: 0.018,
  counter: 0.022,
  tailLag: 0.42,
  crestLag: 0.20,
  curiosity: 0.30,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.30,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

function makeMotionFit() {
  const up = Object.freeze([0, 1, 0]);
  const fwd = Object.freeze([0, 0, 1]);
  return Object.freeze({
    version: 1,
    preset: 'ungulate',
    bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
    contacts: Object.freeze(
      ['FL', 'FR', 'BL', 'BR'].map((id) =>
        Object.freeze({
          id,
          chain: Object.freeze([`leg_${id}_upper`, `leg_${id}_lower`, `hoof_${id}`]),
          at: Object.freeze([0, -12 * VOXEL_SIZE, VOXEL_SIZE]),
          up,
          forward: fwd,
        })
      )
    ),
    anchors: Object.freeze([
      Object.freeze({ id: 'saddle', bone: 'torso', at: Object.freeze([0, 34 * VOXEL_SIZE, 2 * VOXEL_SIZE]), up, forward: fwd }),
      Object.freeze({ id: 'chamfron', bone: 'head', at: Object.freeze([0, 3 * VOXEL_SIZE, 10 * VOXEL_SIZE]), up, forward: fwd }),
    ]),
  });
}

const WARHORSE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.20, 0.22], ry: [-0.18, 0.18], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck', true, { rx: [-0.42, 0.72], ry: [-0.40, 0.40], rz: [-0.22, 0.22] }),
  head: jointLimits('head', true, { rx: [-0.36, 0.50], ry: [-0.38, 0.38], rz: [-0.20, 0.20] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.38], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear', true, { rx: [-0.22, 0.22], ry: [-0.20, 0.20], rz: [-0.22, 0.14] }),
  ear_R: jointLimits('ear', true, { rx: [-0.22, 0.22], ry: [-0.20, 0.20], rz: [-0.14, 0.22] }),
  tail_0: jointLimits('tail', true, { rx: [-0.46, 0.54], ry: [-0.42, 0.42], rz: [-0.28, 0.28] }),
  tail_1: jointLimits('tail', true, { rx: [-0.38, 0.46], ry: [-0.40, 0.40], rz: [-0.24, 0.24] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.72, 0.78], ry: [-0.10, 0.10], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.72, 0.78], ry: [-0.10, 0.10], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.76, 0.72], ry: [-0.10, 0.10], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.76, 0.72], ry: [-0.10, 0.10], rz: [-0.12, 0.12] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.90], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.90], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.88, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.88, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  hoof_FL: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_FR: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_BL: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_BR: jointLimits('ankle', true, { rx: [-0.42, 0.42], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const PAL = Object.freeze({
  coatMid: 0x5c3621,
  coatBright: 0x73462d,
  coatDark: 0x3e2416,
  maneDark: 0x1a1615,
  maneEdge: 0x2c2523,
  steelBright: 0xaab4c0,
  steelMid: 0x7c8694,
  steelDark: 0x4f5864,
  brass: 0xd0a244,
  brassShade: 0x9b7128,
  crimson: 0x8f2226,
  crimsonDark: 0x621519,
  leather: 0x4e321e,
  leatherDark: 0x352113,
  ironWood: 0x3e2b1d,
  hoofDark: 0x1d1b1c,
  hoofMid: 0x2e2a2c,
  hoofShoe: 0x86909c,
  coronet: 0x3b2c23,
  throat: 0x1f1612,
});

function destrierCoat(x, y, z, vNorm) {
  const relief = coatFlowRelief(x, y, z, 0.45, 0.12, 37);
  if (vNorm < -0.45 || relief < -0.22) return { color: PAL.coatDark, mat: 'fur' };
  if (relief > 0.24) return { color: PAL.coatBright, mat: 'fur' };
  return { color: PAL.coatMid, mat: 'fur' };
}

function destrierTorsoShade(x, y, z, vNorm, uNorm) {
  const ax = Math.abs(x);
  // Draped contoured crimson caparison with gold brocade border hugging real anatomical torso
  const overChestPeytral = z >= 28 && y >= 62 && y <= 102 && ax <= 15;
  if (overChestPeytral) {
    if (Math.abs(z - 28) <= 1 || y <= 64) return { color: PAL.brass, mat: 'brass' };
    if (ax <= 1.2 && y >= 72 && y <= 92) return { color: PAL.brass, mat: 'brass' };
    return { color: ((Math.round(x + y) % 5) === 0 ? PAL.steelBright : PAL.steelMid), mat: 'iron' };
  }
  const inCaparison = z >= -36 && z <= 22 && vNorm >= -0.35;
  if (inCaparison) {
    const isTrim = z <= -34 || z >= 20 || (vNorm >= -0.35 && vNorm <= -0.20);
    if (isTrim) return { color: (Math.round(z + x) & 1) === 0 ? PAL.brass : PAL.brassShade, mat: 'brass' };
    // Flanchard steel hip & shoulder plates embedded cleanly on flanks
    if (Math.abs(uNorm) > 0.72 && ((z >= -28 && z <= -14) || (z >= 4 && z <= 16)) && y >= 74 && y <= 96) {
      return { color: (y >= 92 || y <= 76) ? PAL.steelDark : PAL.steelMid, mat: 'iron' };
    }
    return { color: (Math.round(y * 0.5 + z * 0.3) % 4 === 0) ? PAL.crimsonDark : PAL.crimson, mat: 'fabric' };
  }
  return destrierCoat(x, y, z, vNorm);
}

// Heavy destrier body profile (0.014m -> withers y=114 = 1.596m, belly y=56 -> bel=0.491)
const DESTRIER_PROFILE = anatomicalProfile([
  { z: -44, cy: 86, rx: 6.5, ryTop: 9, ryBot: 10, ...ANATOMY_STATIONS.muscular_croup },
  { z: -34, cy: 88, rx: 16.5, ryTop: 21, ryBot: 22, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.24 },
  { z: -20, cy: 87, rx: 18.2, ryTop: 23, ryBot: 24, ...ANATOMY_STATIONS.muscular_croup, flankFlat: 0.40 },
  { z: -6, cy: 85, rx: 17.5, ryTop: 23, ryBot: 26, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.48 },
  { z: 8, cy: 84, rx: 18.5, ryTop: 26, ryBot: 28, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.50 },
  { z: 20, cy: 84, rx: 17.8, ryTop: 30, ryBot: 28, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.30 },
  { z: 32, cy: 82, rx: 15.8, ryTop: 23, ryBot: 26, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.30 },
  { z: 42, cy: 80, rx: 9.5, ryTop: 13, ryBot: 15, ...ANATOMY_STATIONS.chest_keel },
]);

const WAR_ORAL_PROXY = anatomicalProfile([
  { z: 48, cy: 116, rx: 6.5, ryTop: 7.5, ryBot: 7.5, ...ANATOMY_STATIONS.head_cranium },
  { z: 58, cy: 114, rx: 6.4, ryTop: 7.0, ryBot: 7.0, ...ANATOMY_STATIONS.head_cranium },
  { z: 68, cy: 106, rx: 4.5, ryTop: 4.8, ryBot: 4.8, ...ANATOMY_STATIONS.head_muzzle },
  { z: 74, cy: 103, rx: 3.8, ryTop: 3.8, ryBot: 3.8, ...ANATOMY_STATIONS.head_muzzle },
]);

const WAR_ORAL = oralSculpt(WAR_ORAL_PROXY, {
  hinge: [0, 110, 56],
  lip: (z) => 109 - (z - 56) * 0.34,
  tip: 74,
  skin: (x, y, z, ny) => destrierCoat(x, y, z, ny).color,
  gum: PAL.coatDark,
  palate: PAL.throat,
  tongue: PAL.coatDark,
});

function buildWarhorseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const r = rig(id, vs, 'quadruped', { ...ctx, lodLevel }, {
    oral: WAR_ORAL.meta,
    limits: WARHORSE_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: makeMotionFit(),
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const bone = createAnatomicalSculptor(r);
  const isBare = ctx?.saddleMode === 'bare' || Boolean(ctx?.bareback);
  let builtSockets = EYE_SOCKETS;

  // 1. TORSO (+ contoured crimson caparison & steel peytral when saddled, or bare wild destrier coat)
  bone('torso', 'root', [0, 80, 0], [-22, 52, -46], [22, 124, 46], ({ loft }) => {
    loft(DESTRIER_PROFILE, -44, 42, isBare ? destrierCoat : destrierTorsoShade, {
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.50, 0.12, 37),
      maxReliefPad: 2,
      landmarks: [
        { x: 15.8, y: 94, z: 22, rx: 5.5, ry: 12, rz: 9, weight: 1.6, mirror: true },
        { x: 16.2, y: 97, z: -26, rx: 5.5, ry: 10, rz: 8, weight: 1.4, mirror: true },
      ],
    });
  });

  // Decoupled swappable saddle/tack group (controlled by ctx?.saddleMode !== 'bare')
  if (!isBare) {
    bone('mount_saddle_attachment', 'torso', [0, 80, 0], [-22, 52, -16], [22, 126, 16], ({ point }) => {
      // Contoured high-cantle ironwood & leather war saddle hugging DESTRIER_PROFILE spine & ribs
      const destrierSurfY = (x, z) => {
        const s = DESTRIER_PROFILE(z);
        const u = Math.min(0.98, Math.abs(x) / Math.max(1, s.rx));
        const pU = s.pU ?? 2.2;
        const arch = Math.pow(Math.max(0, 1 - Math.pow(u, pU)), 0.5);
        return Math.round(s.cy + s.ryTop * arch);
      };
      for (let z = -13; z <= 13; z++) {
        const s = DESTRIER_PROFILE(z);
        const maxX = Math.round(s.rx * 0.86);
        const uZ = z / 13;
        const seatDip = Math.round(1.6 * (1 - uZ * uZ));
        for (let x = -maxX; x <= maxX; x++) {
          const ax = Math.abs(x);
          const ySurf = destrierSurfY(x, z);
          const isFlap = ax >= 10;
          const isEdge = z === -13 || z === 13 || ax === maxX;
          const thick = isFlap ? 1 : (2 - (ax <= 6 ? Math.min(1, seatDip) : 0));
          for (let y = ySurf - 1; y <= ySurf + thick; y++) {
            const c = isEdge ? PAL.brass : (isFlap || ax >= 8 ? PAL.leatherDark : PAL.leather);
            const m = isEdge ? 'brass' : 'leather';
            point(x, y, z, c, m);
          }
        }
      }
      // Curved high cantle arch (z = -12..-9) hugging back spine
      for (let x = -9; x <= 9; x++) {
        const arch = Math.round(5.2 * Math.max(0, 1 - (x / 9.5) ** 2));
        for (let z = -12; z <= -9; z++) {
          const y0 = destrierSurfY(x, z) + 1;
          const zFall = z === -9 ? 1 : 0;
          const top = y0 + Math.max(1, arch - zFall);
          for (let y = y0; y <= top; y++) {
            const isTrim = y === top && (z === -11 || z === -10);
            point(x, y, z, isTrim ? PAL.brass : (z === -12 ? PAL.ironWood : PAL.leatherDark), isTrim ? 'brass' : 'leather');
          }
        }
      }
      // Curved armored front pommel arch (z = 9..12) clearing withers cleanly
      for (let x = -8; x <= 8; x++) {
        const arch = Math.round(4.6 * Math.max(0, 1 - (x / 8.5) ** 2));
        for (let z = 9; z <= 12; z++) {
          const y0 = destrierSurfY(x, z) + 1;
          const zFall = z === 9 ? 1 : 0;
          const top = y0 + Math.max(1, arch - zFall);
          for (let y = y0; y <= top; y++) {
            const isTrim = y === top && (z === 10 || z === 11);
            point(x, y, z, isTrim ? PAL.brass : PAL.leatherDark, isTrim ? 'brass' : 'leather');
          }
        }
      }
      // Contoured leather girth strap wrapping solidly underneath ribcage (z = 5..7)
      for (let z = 5; z <= 7; z++) {
        const s = DESTRIER_PROFILE(z);
        const outerX = Math.round(s.rx + 0.5);
        for (let x = -outerX; x <= outerX; x++) {
          const ax = Math.abs(x);
          const u = Math.min(0.99, ax / Math.max(1, s.rx));
          const yBot = Math.round(s.cy - s.ryBot * Math.sqrt(Math.max(0, 1 - u * u)));
          if (ax <= outerX - 2) {
            point(x, yBot, z, PAL.leatherDark, 'leather');
          } else {
            const yTop = destrierSurfY(Math.sign(x) * Math.round(s.rx * 0.84), z);
            for (let y = Math.min(yBot + 1, Math.round(s.cy - 6)); y <= yTop; y++) {
              point(x, y, z, z === 6 && y === Math.round(s.cy - 10) ? PAL.brass : PAL.leatherDark, z === 6 && y === Math.round(s.cy - 10) ? 'brass' : 'leather');
            }
          }
        }
      }
      // Steel stirrup straps seated flush along flanks
      for (const sgn of [-1, 1]) {
        const sMid = DESTRIER_PROFILE(1);
        const sx = sgn * Math.round(sMid.rx + 0.6);
        const topFlank = destrierSurfY(sgn * Math.round(sMid.rx * 0.84), 1);
        for (let y = 76; y <= topFlank; y++) {
          point(sx, y, 1, PAL.leatherDark, 'leather');
          point(sx, y, 2, PAL.leatherDark, 'leather');
        }
        for (let dz = 0; dz <= 3; dz++) {
          point(sx, 73, dz, PAL.steelBright, 'iron');
          point(sx, 76, dz, PAL.steelBright, 'iron');
        }
        for (let y = 73; y <= 76; y++) {
          point(sx, y, 0, PAL.steelMid, 'iron');
          point(sx, y, 3, PAL.steelMid, 'iron');
        }
      }
    });
  }

  // 2. NECK_0: Powerful crested destrier neck deeply socketed into chest/withers + riveted steel crinet plates
  bone('neck_0', 'torso', [0, 86, 30], [-16, 65, 14], [16, 130, 58], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 87, z: 21, rx: 14.6, ryTop: 19.6, ryBot: 16.6, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 92, z: 29, rx: 12.2, ryTop: 15.2, ryBot: 13.4, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 99, z: 37, rx: 10.2, ryTop: 12.4, ryBot: 11.2, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 108, z: 44, rx: 8.6, ryTop: 10.6, ryBot: 9.4, ...ANATOMY_STATIONS.arched_neck },
      { x: 0, y: 116, z: 51, rx: 7.0, ryTop: 8.6, ryBot: 7.8, ...ANATOMY_STATIONS.arched_neck },
    ], (x, y, z, vNorm) => {
      // Articulated steel crinet lames wrapping upper neck arch
      if (vNorm > 0.35 && z >= 26 && z <= 50) {
        const band = Math.round(z + y * 0.5) % 4 === 0;
        return { color: band ? PAL.steelDark : PAL.steelMid, mat: 'iron' };
      }
      return destrierCoat(x, y, z, vNorm);
    }, {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: PAL.coatDark, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.38, color: { color: PAL.coatDark, mat: 'fur' } },
    });
    // Braided dark warhorse crest ridge + gold rivets flowing cleanly from withers to poll
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const cz = Math.round(21 + t * 29);
      const cy = Math.round(106 + t * 18);
      point(0, cy, cz, i % 4 === 0 ? PAL.brass : PAL.maneDark, i % 4 === 0 ? 'brass' : 'fur');
      point(-1, cy - 1, cz, PAL.maneEdge, 'fur');
      point(1, cy - 1, cz, PAL.maneEdge, 'fur');
    }
  });

  // 3. HEAD: Steel-chamfron armored destrier head + brass forehead boss + Option B eyes
  bone('head', 'neck_0', WAR_HEAD_PIVOT, [-11, 98, 44], [11, 130, 78], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 118, z: 48, rx: 6.8, ryTop: 7.4, ryBot: 7.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 116, z: 56, rx: 6.9, ryTop: 7.4, ryBot: 7.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 110, z: 64, rx: 5.1, ryTop: 5.4, ryBot: 5.2, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 104, z: 72, rx: 4.1, ryTop: 4.1, ryBot: 4.0, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 103, z: 75, rx: 3.6, ryTop: 3.5, ryBot: 3.4, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => {
      // Riveted steel chamfron covering forehead & nasal bridge cleanly
      if (vNorm > 0.28 && z >= 50 && z <= 69) {
        if (Math.abs(x) <= 1.2 && z >= 54 && z <= 58) return { color: PAL.brass, mat: 'brass' };
        if (Math.abs(x) <= 0.8 && z > 58) return { color: PAL.steelBright, mat: 'iron' };
        return { color: PAL.steelMid, mat: 'iron' };
      }
      if (z >= 71) return { color: PAL.coatDark, mat: 'hide' };
      return destrierCoat(x, y, z, vNorm);
    }, {
      capStart: true,
      capEnd: 'dome',
      startCollar: { bendRad: 0.40, color: { color: PAL.coatDark, mat: 'fur' } },
    });

    // Small crimson crest plume rising between armored ears
    for (let y = 123; y <= 128; y++) {
      point(0, y, 51, y >= 126 ? PAL.crimson : PAL.crimsonDark, 'fabric');
      point(0, y, 50, PAL.crimsonDark, 'fabric');
    }

    builtSockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: WAR_HEAD_PIVOT,
      voxelSize: vs,
      eyeXAbs: WAR_EYE_X,
      eyeY: WAR_EYE_Y,
      eyeZ: WAR_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: 0x9c6d24,
      irisBrightHex: 0xe8b654,
      pupilHex: 0x101114,
      scleraHex: 0xe2dcd0,
      catchlightHex: 0xf4f8ff,
      eyelidHex: PAL.coatDark,
      browHex: PAL.steelDark,
      nocturnal: false,
    });
  });

  // 4. JAW: Seamless closed mandible
  bone('jaw', 'head', [0, 110, 56], [-6, 98, 52], [6, 113, 76], ({ sweep }) => {
    sweep([
      { x: 0, y: 108.5, z: 54, rx: 4.8, ryTop: 2.3, ryBot: 3.1 },
      { x: 0, y: 105.0, z: 62, rx: 3.9, ryTop: 2.0, ryBot: 2.5 },
      { x: 0, y: 101.8, z: 70, rx: 3.1, ryTop: 1.6, ryBot: 2.1 },
      { x: 0, y: 101.0, z: 74, rx: 2.6, ryTop: 1.4, ryBot: 1.7 },
    ], (x, y, z) => ({
      color: z >= 70 ? PAL.maneDark : PAL.coatDark,
      mat: z >= 70 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  // 5. EARS: Pointed steel-tipped ears
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    bone(`ear_${tag}`, 'head', [s * 3.8, 122, 50], [s < 0 ? -10 : 1, 120, 46], [s < 0 ? -1 : 10, 136, 54], ({ sweep }) => {
      sweep([
        { x: s * 3.8, y: 121.5, z: 50, rx: 2.0, ryTop: 1.8, ryBot: 1.8 },
        { x: s * 4.7, y: 126.5, z: 50.5, rx: 1.6, ryTop: 1.4, ryBot: 1.4 },
        { x: s * 5.0, y: 132.0, z: 51, rx: 1.0, ryTop: 0.9, ryBot: 0.9 },
      ], (x, y) => ({ color: y >= 129 ? PAL.steelMid : PAL.coatDark, mat: y >= 129 ? 'iron' : 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  // 6. TAIL (2 articulated heavy segments)
  const tailCol = (x, y) => ({ color: (Math.round(y) % 2 === 0) ? PAL.maneDark : PAL.maneEdge, mat: 'fur' });
  bone('tail_0', 'torso', [0, 90, -42], [-8, 60, -56], [8, 96, -38], ({ sweep }) => {
    sweep([
      { x: 0, y: 91, z: -40, rx: 4.1, ryTop: 3.9, ryBot: 3.9 },
      { x: 0, y: 80, z: -48, rx: 4.6, ryTop: 4.4, ryBot: 4.4 },
      { x: 0, y: 65, z: -51, rx: 4.4, ryTop: 4.1, ryBot: 4.1 },
    ], tailCol, { capStart: true, capEnd: true });
  });
  bone('tail_1', 'tail_0', [0, 65, -51], [-8, 28, -58], [8, 68, -46], ({ sweep }) => {
    sweep([
      { x: 0, y: 66, z: -51, rx: 4.3, ryTop: 4.0, ryBot: 4.0 },
      { x: 0, y: 48, z: -54, rx: 3.9, ryTop: 3.6, ryBot: 3.6 },
      { x: 0, y: 31, z: -54, rx: 2.0, ryTop: 1.8, ryBot: 1.8 },
    ], tailCol, { capStart: true, capEnd: 'dome' });
  });

  // 7. FOUR HEAVY MUSCULAR DESTRIER LEGS (9-10v cannons + steel greaves + iron-shod hooves)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const fx = s * 11.5;
    bone(`leg_F${side}_upper`, 'torso', [fx, 76, 25], [fx - 10, 32, 13], [fx + 10, 100, 37], ({ limb }) => {
      limb([
        { x: s * 10.5, y: 92, z: 23, rxLat: 7.2, rxMed: 7.4, rFront: 9.8, rBack: 9.2, frontKeel: 0.16, backKeel: 0.12 },
        { x: fx, y: 74, z: 26, rxLat: 6.8, rxMed: 6.6, rFront: 8.4, rBack: 8.4, frontKeel: 0.16, backKeel: 0.16 },
        { x: fx, y: 56, z: 22, rxLat: 5.8, rxMed: 5.4, rFront: 6.4, rBack: 7.2, frontKeel: 0.12, backKeel: 0.22 },
        { x: fx, y: 42, z: 25, rxLat: 5.3, rxMed: 5.0, rFront: 5.6, rBack: 5.8, frontKeel: 0.14, backKeel: 0.16 },
        { x: fx, y: 34, z: 26, rxLat: 5.2, rxMed: 4.9, rFront: 5.4, rBack: 5.6, frontKeel: 0.18, backKeel: 0.20 },
      ], destrierCoat, { sideSign: s, startCollar: { bendRad: 0.40, color: { color: PAL.coatDark, mat: 'fur' } } });
    });

    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 34, 26], [fx - 8, 9, 17], [fx + 8, 39, 36], ({ limb }) => {
      limb([
        { x: fx, y: 36, z: 26, rxLat: 5.2, rxMed: 4.9, rFront: 5.4, rBack: 5.5, frontKeel: 0.16, backKeel: 0.20 },
        { x: fx, y: 23, z: 26, rxLat: 4.8, rxMed: 4.6, rFront: 4.9, rBack: 5.2, frontKeel: 0.14, backKeel: 0.22 },
        { x: fx, y: 12, z: 27, rxLat: 5.1, rxMed: 4.9, rFront: 5.2, rBack: 5.6, frontKeel: 0.12, backKeel: 0.24 },
      ], (x, y, z) => (z >= 28 && y >= 15 && y <= 33
        ? { color: PAL.steelMid, mat: 'iron' }
        : { color: PAL.coatDark, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });

    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 12, 27], [fx - 8, 0, 18], [fx + 8, 16, 38], ({ hoof }) => {
      hoof({
        cx: fx,
        cz: 27,
        fetlockY: 12,
        pasternR: 4.6,
        hoofRadiusX: 5.2,
        hoofLenBack: 5.0,
        hoofLenFront: 6.2,
        hoofHeight: 6,
        pasternFwd: 1.8,
        cloven: false,
        dewclaws: false,
        horseshoe: true,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: PAL.coatDark,
          coronet: PAL.coronet,
          hoofRim: PAL.hoofMid,
          hoofMid: PAL.hoofMid,
          hoofDark: PAL.hoofDark,
          hoofShoe: PAL.hoofShoe,
          fetlockHair: PAL.maneDark,
        },
      });
    });

    const bx = s * 12.2;
    bone(`leg_B${side}_upper`, 'torso', [bx, 82, -25], [bx - 10, 32, -42], [bx + 10, 102, -14], ({ limb }) => {
      limb([
        { x: s * 10.6, y: 94, z: -25, rxLat: 8.2, rxMed: 8.0, rFront: 10.8, rBack: 10.4, frontKeel: 0.14, backKeel: 0.18 },
        { x: bx, y: 74, z: -23, rxLat: 7.6, rxMed: 7.2, rFront: 9.6, rBack: 9.6, frontKeel: 0.18, backKeel: 0.16 },
        { x: bx, y: 55, z: -24, rxLat: 6.4, rxMed: 5.8, rFront: 7.4, rBack: 8.0, frontKeel: 0.14, backKeel: 0.24 },
        { x: bx, y: 42, z: -32, rxLat: 5.6, rxMed: 5.2, rFront: 5.8, rBack: 7.0, frontKeel: 0.12, backKeel: 0.28 },
        { x: bx, y: 34, z: -34, rxLat: 5.3, rxMed: 5.0, rFront: 5.6, rBack: 6.6, frontKeel: 0.14, backKeel: 0.28 },
      ], destrierCoat, { sideSign: s, startCollar: { bendRad: 0.42, color: { color: PAL.coatDark, mat: 'fur' } } });
    });

    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [bx, 34, -34], [bx - 8, 9, -43], [bx + 8, 39, -24], ({ limb }) => {
      limb([
        { x: bx, y: 36, z: -34, rxLat: 5.3, rxMed: 5.0, rFront: 5.6, rBack: 6.5, frontKeel: 0.14, backKeel: 0.28 },
        { x: bx, y: 23, z: -33, rxLat: 4.9, rxMed: 4.7, rFront: 5.0, rBack: 5.4, frontKeel: 0.14, backKeel: 0.24 },
        { x: bx, y: 12, z: -31, rxLat: 5.2, rxMed: 5.0, rFront: 5.3, rBack: 5.7, frontKeel: 0.12, backKeel: 0.24 },
      ], (x, y, z) => (z >= -30 && y >= 15 && y <= 33
        ? { color: PAL.steelMid, mat: 'iron' }
        : { color: PAL.coatDark, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });

    bone(`hoof_B${side}`, `leg_B${side}_lower`, [bx, 12, -31], [bx - 8, 0, -40], [bx + 8, 16, -20], ({ hoof }) => {
      hoof({
        cx: bx,
        cz: -31,
        fetlockY: 12,
        pasternR: 4.7,
        hoofRadiusX: 5.3,
        hoofLenBack: 5.2,
        hoofLenFront: 6.2,
        hoofHeight: 6,
        pasternFwd: 1.8,
        cloven: false,
        dewclaws: false,
        horseshoe: true,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: PAL.coatDark,
          coronet: PAL.coronet,
          hoofRim: PAL.hoofMid,
          hoofMid: PAL.hoofMid,
          hoofDark: PAL.hoofDark,
          hoofShoe: PAL.hoofShoe,
          fetlockHair: PAL.maneDark,
        },
      });
    });
  }

  const handle = r.complete();
  const saddleNode = handle.joints?.mount_saddle_attachment;
  if (saddleNode) {
    saddleNode.userData = { ...(saddleNode.userData ?? {}), isMountSaddle: true };
  }
  const sMid = DESTRIER_PROFILE(0);
  const rootObj = handle.object3D ?? handle.root;
  const mountSaddleSocket = Object.freeze({
    anchorLocal: Object.freeze([0, +((sMid.cy + sMid.ryTop) * vs).toFixed(4), +((rootObj?.position?.z ?? 0)).toFixed(4)]),
    backLengthM: +(26 * vs).toFixed(4),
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
  return buildWarhorseRig(ASSET_ID, ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '重甲战马',
  nameEn: 'Steel-Barded Heavy Warhorse',
  category: 'creature',
  rigCategory: 'quadruped',
  sculptArchetype: 'barded_warhorse',
  defaultPolityId: 'kingdom_morningstar',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '披挂铆接钢制面甲、护胸板甲与红底马衣的军团重骑战马，高桥铁木战鞍稳固抗冲击，可负全甲骑士冲锋。',
  tags: Object.freeze(['pets', 'mount', 'creature', 'barded_warhorse', 'heavy_cavalry', 'armored_mount']),
  combatStats: Object.freeze({ level: 5, maxHp: 68, ac: 17, speed: 10.5 }),
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: makeMotionFit(),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
