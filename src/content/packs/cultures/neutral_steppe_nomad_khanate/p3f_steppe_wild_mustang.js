/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p3f_steppe_wild_mustang.js
 * Session 5 Phase 3 (Wave P3F26 / Seat neon03) standalone Creature V3.2 module:
 * `c3_sk_fauna_steppe_wild_mustang` (pack_c3_culture_steppe_nomad_khanate).
 *
 * Sculpted Steppe Wild Mustang (`草原野骏马`):
 * - Pure natural wildlife equine (zero armor, zero tack, zero glow): continuous
 *   `axialProfile` + `loft` + `loftSocketPlug` athletic bay-chestnut steppe
 *   mustang with a dark-brown dorsal eel stripe, classic black lower-leg points,
 *   and hard black hooves grounded flush at y = 0.
 * - Lean noble equine head featuring a snowy-white forehead star and narrow
 *   nasal blaze, soulful dark eyes, velvety muzzle, alert black-rimmed ears,
 *   and `oralSculpt` articulated equine mouth/jaw (`oral: mouth.meta`).
 * - Thick windswept jet-black mane and flowing 3-segment long mustang tail,
 *   wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT`
 *   (`preset: 'ungulate'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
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

export const ASSET_ID = 'c3_sk_fauna_steppe_wild_mustang';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_steppe_nomad_khanate';
export const VOXEL_SIZE = 0.018;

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

export const EYE_PROFILE = Object.freeze({
  pupilShape: "HorizontalRect",
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: "warm_amber",
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, -0.018, 0.018]),
      max: Object.freeze([-0.036, 0.054, 0.072]),
    }),
    center: Object.freeze([-0.054, 0.018, 0.054]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.018,
    pupilShape: 'HorizontalRect',
    irisHex: 0x261c16,
    eyelidHex: 0x7a5233,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.054, -0.018, 0.018]),
      max: Object.freeze([0.09, 0.054, 0.072]),
    }),
    center: Object.freeze([0.072, 0.018, 0.054]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.018,
    pupilShape: 'HorizontalRect',
    irisHex: 0x261c16,
    eyelidHex: 0x7a5233,
    nocturnal: false,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "hoof_kick",
  emergentActions: Object.freeze(["hoof_paw_ground", "dust_bathe", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,

  archetype: 'quadruped',
  idle: 'guard',
  hearing: 'deer',
  strideHz: 1.92,
  breathHz: 0.56,
  breath: 0.006,
  sway: 0.015,
  lateral: 0.020,
  counter: 0.024,
  tailLag: 0.46,
  crestLag: 0.22,
  curiosity: 0.42,
  windup: 0.22,
  strike: 0.15,
  recovery: 0.28,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -7.2 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -7.2 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -7.2 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -7.2 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 13.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'withers',
      bone: 'torso',
      at: Object.freeze([0, 11.5 * VOXEL_SIZE, 10.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -10.5 * VOXEL_SIZE, -2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const MUSTANG_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.24], ry: [-0.20, 0.20], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck', true, { rx: [-0.48, 0.80], ry: [-0.46, 0.46], rz: [-0.26, 0.26] }),
  head: jointLimits('head', true, { rx: [-0.38, 0.56], ry: [-0.44, 0.44], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.44], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear', true, { rx: [-0.28, 0.24], ry: [-0.24, 0.24], rz: [-0.26, 0.16] }),
  ear_R: jointLimits('ear', true, { rx: [-0.28, 0.24], ry: [-0.24, 0.24], rz: [-0.16, 0.26] }),
  tail_0: jointLimits('tail', true, { rx: [-0.50, 0.58], ry: [-0.46, 0.46], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail', true, { rx: [-0.40, 0.48], ry: [-0.44, 0.44], rz: [-0.28, 0.28] }),
  tail_2: jointLimits('tail', true, { rx: [-0.40, 0.48], ry: [-0.44, 0.44], rz: [-0.28, 0.28] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.78, 0.84], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.78, 0.84], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.82, 0.76], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.82, 0.76], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.96], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.96], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.92, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.92, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const PAL = Object.freeze({
  bayMain: 0x8f4821,
  bayWarm: 0xa6592d,
  bayDeep: 0x733717,
  bayBelly: 0xab6c42,
  dorsalStripe: 0x261812,
  maneBlack: 0x1b1615,
  maneShade: 0x2b221f,
  pointDark: 0x231a15,
  pointMid: 0x3b261b,
  blazeWhite: 0xf4f0e8,
  blazeSoft: 0xe4ddd0,
  muzzleDark: 0x2b2320,
  hoofBlack: 0x171616,
  hoofSole: 0x2b2827,
  eyeDark: 0x151110,
  eyeGlint: 0xffffff,
  gum: 0xc97b7e,
  palate: 0xab6064,
  tongue: 0xde8e93,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function bayTorsoShade(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  // Crisp dark-brown dorsal eel stripe along spine from withers to croup
  if (Math.abs(x) <= 1.2 && ny > 0.72) {
    return PAL.dorsalStripe;
  }
  // Lighter warm buff belly undertone
  if (ny < -0.45) {
    return n < 0.35 ? PAL.bayDeep : PAL.bayBelly;
  }
  return n > 0.68 ? PAL.bayWarm : n < 0.25 ? PAL.bayDeep : PAL.bayMain;
}

function bayHeadShade(x, y, z, ny) {
  const ax = Math.abs(x);
  // Snowy-white forehead star (z = 32..36) tapering into a narrow nasal blaze (z = 37..44)
  if (ny > 0.45) {
    if (z >= 32 && z <= 36 && ax <= 2.0) {
      return ax <= 1.2 ? PAL.blazeWhite : PAL.blazeSoft;
    }
    if (z >= 37 && z <= 44 && ax <= 0.9) {
      return PAL.blazeWhite;
    }
  }
  // Soft dark velvety equine muzzle
  if (z >= 45) {
    return PAL.muzzleDark;
  }
  return bayTorsoShade(x, y, z, ny);
}

// Sculpted continuous anatomical profiles (VOXEL_SIZE = 0.018m; lean athletic steppe mustang)
const BODY_PROFILE = axialProfile([
  [-31, 52, 3.0, 3.2],
  [-27, 54, 8.6, 8.2],
  [-18, 55, 9.8, 9.4],
  [-4, 53, 8.8, 9.0],
  [10, 54, 9.6, 10.4],
  [21, 55, 8.8, 9.6],
  [28, 55, 4.6, 5.0],
]);

const NECK_PROFILE = axialProfile([
  [19, 56, 5.4, 6.2],
  [24, 62, 4.8, 5.8],
  [29, 68, 4.2, 5.0],
  [34, 74, 3.8, 4.4],
]);

const HEAD_PROFILE = axialProfile([
  [29, 76, 3.8, 4.0],
  [33, 75, 4.6, 5.2],
  [38, 71, 3.8, 4.4],
  [43, 67, 3.0, 3.5],
  [47, 65, 2.4, 2.7],
]);

const HEAD_PLUG = loftSocketPlug(HEAD_PROFILE, 31, 1, 0.36, 2);

const mouth = oralSculpt(HEAD_PROFILE, {
  hinge: [0, 68.5, 36],
  lip: (z) => 69.2 - (z - 36) * 0.42,
  tip: 46.8,
  skin: bayHeadShade,
  gum: PAL.gum,
  palate: PAL.palate,
  tongue: PAL.tongue,
});

function fillBox(draw, x0, y0, z0, x1, y1, z1, col) {
  const ix0 = Math.round(x0);
  const iy0 = Math.round(y0);
  const iz0 = Math.round(z0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const iz1 = Math.round(z1);
  for (let x = ix0; x <= ix1; x++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        draw.point(x, y, z, col);
      }
    }
  }
}

export function buildSteppeWildMustangRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: MUSTANG_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.62 + Math.sin(t * 2.1) * 0.04;
        else if (n.name === 'head') n.rotation.x += 0.30 + Math.cos(t * 3.2) * 0.04;
      } else if (clip === 'roar' || clip === 'special') {
        if (n.name === 'torso') n.rotation.x -= 0.16;
        else if (n.name === 'neck_0') n.rotation.x -= 0.24;
        else if (n.name === 'head') n.rotation.x -= 0.14;
      } else if (clip === 'attack_charge') {
        if (n.name === 'neck_0') n.rotation.x += 0.22;
        else if (n.name === 'head') n.rotation.x += 0.12;
      }
    },
  });
  const _origBone = kernel.bone.bind(kernel);
  kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      const lx0 = pivot[0] - origin[0];
      const ly0 = pivot[1] - origin[1];
      const lz0 = pivot[2] - origin[2];
      const stampSem = (wx, wy, wz, col, mat) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, col, mat);
        }
      };
      const clearSem = (wx, wy, wz) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.clear(gx, gy, gz);
        }
      };
      if (boneName === 'head') {
        // Option B recessed eye socket cavity + solid dark backing (recess >= 1.0 vox)
        // Near LOD0 = Option 2 (stylized RPG eye: warm sclera/glint + amber iris + dark pupil); Far LOD1 = Option 1
        const isNearLod = (ctx.lodLevel ?? ctx.lod ?? 0) < 1;
        for (const s of [-1, 1]) {
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = 0; oz <= 1; oz++) {
              clearSem(s * 3, 74 + oy, 35 + oz);
              clearSem(s * 4, 74 + oy, 35 + oz);
              clearSem(s * 5, 74 + oy, 35 + oz);
              stampSem(s * 2, 74 + oy, 35 + oz, 0x111014, 1);
              let eyeCol;
              if (isNearLod) {
                if (oy === 1 && oz === 1) eyeCol = 0xf4eee2; // warm ivory sclera/catchlight
                else if (oy === 1 && oz === 0) eyeCol = 0x141216; // bounded dark pupil
                else if (oy === 0 && oz === 1) eyeCol = 0x8c5628; // vivid amber-bay iris
                else eyeCol = 0x5a361a; // shaded iris
              } else {
                eyeCol = (oy === 1 && oz === 1) ? 0xf4eee2 : 0x1c1410;
              }
              stampSem(s * 3, 74 + oy, 35 + oz, eyeCol, 'eye_cornea');
            }
            stampSem(s * 3, 74 + oy, 34, 0x111014, 1);
          }
          for (let oz = 0; oz <= 1; oz++) {
            for (let ax = 3; ax <= 4; ax++) {
              stampSem(s * ax, 76, 35 + oz, 0x7a5233, 'eyelid_skin');
              stampSem(s * ax, 73, 35 + oz, 0x7a5233, 'eyelid_skin');
            }
            stampSem(s * 3, 74, 34, 0x7a5233, 'eyelid_skin');
            stampSem(s * 3, 75, 34, 0x7a5233, 'eyelid_skin');
          }
        }
        // Sealed interior throat bulkhead (z = 36..37) wrapped in bay coat + interior-only vaulted palate roof (z = 42..43)
        for (let z = 36; z <= 37; z++) {
          for (let y = 66; y <= 70; y++) {
            for (let x = -2; x <= 2; x++) stampSem(x, y, z, mouth.meta.throat, 1);
            stampSem(-3, y, z, PAL.bayDeep, 1);
            stampSem(3, y, z, PAL.bayDeep, 1);
          }
          for (let x = -2; x <= 2; x++) {
            stampSem(x, 65, z, PAL.bayDeep, 1);
            stampSem(x, 71, z, PAL.bayMain, 1);
          }
        }
        for (let z = 42; z <= 43; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yRoof = ax === 0 ? 69 : ax === 1 ? 67 : 66;
            for (let y = 61; y < yRoof; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(x, yRoof, z, PAL.palate, 1);
              stampSem(x, yRoof + 1, z, PAL.blazeWhite, 1);
            } else {
              for (let y = yRoof; y <= 69; y++) stampSem(x, y, z, PAL.bayMain, 1);
            }
          }
        }
        clearSem(0, 66, 41);
        for (let z = 44; z <= 47; z++) {
          clearSem(0, 66, z);
          stampSem(0, 69, z, z >= 45 ? PAL.muzzleDark : PAL.bayMain, 1);
        }
      } else if (boneName === 'jaw') {
        // Closed exterior bay chin/lip walls with interior-only cupped tongue trough (z = 42..43)
        for (let z = 42; z <= 43; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax === 2 ? 66 : 64;
            for (let y = yTop + 1; y <= 70; y++) clearSem(x, y, z);
            stampSem(x, 63, z, PAL.bayDeep, 1);
            if (ax === 2) {
              for (let y = 64; y <= 66; y++) stampSem(x, y, z, PAL.bayDeep, 1);
            } else if (ax === 1) {
              stampSem(x, 64, z, PAL.bayDeep, 1);
            } else {
              stampSem(x, 64, z, PAL.tongue, 1);
            }
          }
        }
        for (let z = 44; z <= 46; z++) {
          for (let x = -1; x <= 1; x++) {
            stampSem(x, 63, z, PAL.muzzleDark, 1);
            stampSem(x, 64, z, PAL.muzzleDark, 1);
          }
        }
      }
    });
  };


  const part = sculptor(kernel);

  // 1. TORSO: Lean muscular bay-chestnut steppe mustang body with dark dorsal stripe
  part('torso', 'root', [0, 53, 0], [-12, 41, -33], [12, 66, 30], (draw) => {
    draw.loft(BODY_PROFILE, -31, 28, bayTorsoShade);
  });

  // 2. NECK_0: Arched bay neck with thick windswept jet-black mane
  part('neck_0', 'torso', [0, 57, 21], [-8, 51, 15], [8, 83, 36], (draw) => {
    draw.loft(NECK_PROFILE, 19, 34, bayTorsoShade);

    // Thick windswept black mustang mane cascading along dorsal crest & flanks
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const mz = Math.round(17 + t * 15);
      const my = Math.round(63 + t * 17);
      draw.point(0, my, mz, PAL.maneBlack);
      draw.point(0, my + 1, mz - 1, PAL.maneBlack);
      draw.point(-1, my, mz - 1, PAL.maneShade);
      draw.point(1, my, mz - 1, PAL.maneShade);
      for (let d = 1; d <= 3; d++) {
        draw.point(2, my - d, mz - 1, d === 3 ? PAL.maneShade : PAL.maneBlack);
        draw.point(-2, my - d, mz - 1, d === 3 ? PAL.maneShade : PAL.maneBlack);
      }
    }
  });

  // 3. HEAD: Lean bay equine head with snowy-white forehead star, nasal blaze, eyes & upper jaw
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  part('head', 'neck_0', [0, 74, 33], [-6, 61, 28], [6, 83, 49], (draw) => {
    HEAD_PLUG.draw(draw.loft, PAL.bayDeep);
    draw.loft(HEAD_PROFILE, 29, 47, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? bayHeadShade(x, y, z, v) : c;
    });
    mouth.dentition(draw, true);

    for (const s of [-1, 1]) {
      draw.point(s * 2, 66, 47, PAL.maneBlack);
    }

    // Windswept black forelock falling lightly above white forehead star
    draw.point(0, 80, 32, PAL.maneBlack);
    draw.point(-1, 80, 32, PAL.maneShade);
    draw.point(1, 80, 32, PAL.maneShade);
    draw.point(0, 79, 33, PAL.maneBlack);
  });

  // 4. JAW: Articulated equine lower jaw carved by oralSculpt
  part('jaw', 'head', [0, 68.5, 36], [-4, 61, 34], [4, 70, 47], (draw) => {
    draw.loft(HEAD_PROFILE, 35, 46, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? (z >= 45 ? PAL.muzzleDark : PAL.bayDeep) : c;
    });
  });

  // 5. ALERT POINTED BAY EARS WITH BLACK RIMS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 2.8, 80, 31.5], [s < 0 ? -6 : 1, 79, 29], [s < 0 ? -1 : 6, 89, 34], (draw) => {
      draw.rod(
        [
          [s * 2.8, 80.0, 31.5, 1.4],
          [s * 3.2, 84.0, 31.8, 1.1],
          [s * 3.4, 87.2, 32.2, 0.7],
        ],
        (x, y) => (y >= 85 ? PAL.maneBlack : PAL.bayMain),
      );
    });
  }

  // 6. LONG FLOWING JET-BLACK MUSTANG TAIL (3 segments: tail_0, tail_1, tail_2)
  part('tail_0', 'torso', [0, 56, -29], [-4, 43, -38], [4, 59, -28], (draw) => {
    draw.rod(
      [
        [0, 56.0, -29.2, 2.6],
        [0, 51.0, -34.2, 2.7],
        [0, 45.2, -36.4, 2.6],
      ],
      (x, y) => ((Math.round(y) % 2 === 0) ? PAL.maneBlack : PAL.maneShade),
    );
  });

  part('tail_1', 'tail_0', [0, 45.2, -36.4], [-4, 33, -41], [4, 47, -33], (draw) => {
    draw.rod(
      [
        [0, 45.2, -36.4, 2.6],
        [0, 39.5, -38.0, 2.5],
        [0, 34.2, -38.8, 2.3],
      ],
      (x, y) => ((Math.round(y) % 2 === 0) ? PAL.maneShade : PAL.maneBlack),
    );
  });

  part('tail_2', 'tail_1', [0, 34.2, -38.8], [-4, 20, -42], [4, 36, -34], (draw) => {
    draw.rod(
      [
        [0, 34.2, -38.8, 2.3],
        [0, 28.0, -39.6, 2.1],
        [0, 22.0, -40.0, 1.4],
      ],
      PAL.maneBlack,
    );
  });

  // 7. FOUR ATHLETIC LEGS WITH CLASSIC BAY BLACK POINTS & HARD BLACK HOOVES FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 7 : 8);
      const lz = front ? 19 : -21;
      const kneeZ = front ? lz - 1 : lz - 4;
      const fetlockZ = front ? lz + 1 : lz - 2;

      part(`leg_${tag}_upper`, 'torso', [lx, 47, lz], [Math.min(lx, s * 5) - 5, 22, kneeZ - 4], [Math.max(lx, s * 5) + 5, 56, lz + 5], (draw) => {
        draw.rod(
          [
            [s * (front ? 5.6 : 5.8), 53.0, lz, front ? 3.8 : 4.4],
            [lx, 48.5, lz, front ? 3.6 : 4.2],
            [lx, 36.5, (lz + kneeZ) * 0.5, front ? 2.9 : 3.3],
            [lx, 24.5, kneeZ, 2.5],
          ],
          (x, y) => (y <= 28 ? PAL.pointMid : bayTorsoShade(x, y, lz, 0)),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 25, kneeZ], [lx - 4, 5, kneeZ - 4], [lx + 4, 28, fetlockZ + 4], (draw) => {
        draw.rod(
          [
            [lx, 25.5, kneeZ, 2.4],
            [lx, 15.5, (kneeZ + fetlockZ) * 0.5, 2.2],
            [lx, 6.5, fetlockZ, 2.2],
          ],
          (x, y) => (y <= 17 ? PAL.pointDark : PAL.pointMid),
        );
      });

      // Hard matte black mustang hoof resting flat at y = 0
      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 7, fetlockZ], [lx - 4, 0, fetlockZ - 4], [lx + 4, 11, fetlockZ + 5], (draw) => {
        const hx = Math.round(lx);
        const hz = Math.round(fetlockZ);
        // Dark fetlock & pastern (y = 4..10) overlapping lower cannon bone
        fillBox(draw, hx - 2, 4, hz - 2, hx + 2, 10, hz + 2, PAL.pointDark);
        // Hard black hoof wall & sole flush at y = 0 (y = 0..3)
        fillBox(draw, hx - 2, 1, hz - 2, hx + 2, 3, hz + 3, PAL.hoofBlack);
        fillBox(draw, hx - 2, 0, hz - 2, hx + 2, 0, hz + 3, PAL.hoofSole);
      });
    }
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.018,
  speciesRigTarget: 'quadruped_ungulate_face',
  speciesClade: 'horse_cattle_swine',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.12,
      eyeGlowHex: '#e8b24c',
    },
  },
});
export const speciesTaxonomy = SPECIES_TAXONOMY;
export const expressionSpec = EXPRESSION_SPEC;

export function buildVisual(ctx = {}) {
  const handle = buildSteppeWildMustangRig(ASSET_ID, ctx);
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.expressionSpec = EXPRESSION_SPEC;
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const MUSTANG_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '草原野骏马',
  nameEn: 'Steppe Wild Mustang',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildSteppeWildMustangRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '草原野骏马',
  nameEn: 'Steppe Wild Mustang',
  lore: '驰骋于辽阔草原的枣骝栗色野骏马，背生深褐色背脊线，额带雪白额星与鼻梁纹，浓密黑鬃与长马尾迎风飞扬，四肢修长强健、黑硬马蹄疾驰如风。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'neutral_steppe_nomad_khanate',
  tags: Object.freeze(['cultures', 'steppe_nomad', 'fauna', 'large_beast', 'mustang', 'equine']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 64,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.16,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'steppe_wild_mustang',
    speciesTaxonomy: SPECIES_TAXONOMY,
    expressionSpec: EXPRESSION_SPEC,
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: MUSTANG_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
