/**
 * @file src/content/packs/pets/p3f_clover_lop_rabbit.js
 * Session 5 Phase 3 (Wave P3F16 / Seat neon03) standalone Creature V3.2 module:
 * `c5_pet_clover_lop_rabbit` (pack_c2_pets_companions).
 *
 * Sculpted Clover Lop Rabbit (`垂耳兔`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` plump rounded lop
 *   rabbit body with warm honey-cream and butterscotch patched coat and snowy
 *   white underbelly.
 * - Clover-green ribbon collar with a tiny three-leaf charm under the throat,
 *   long velvety downward-drooping lop ears framing the cheeks, pink nose,
 *   bright dark eyes, and `oralSculpt` lagomorph muzzle + jaw (`oral: mouth.meta`).
 * - Folded springy hind haunches, flat hind feet and neat front paws grounded
 *   flush at y = 0, and a fluffy white cotton-puff tail.
 * - Wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'canid'`).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0bc52",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.056,
        0.016,
        0.056
      ],
      "max": [
        -0.04,
        0.032,
        0.072
      ]
    },
    "center": [
      -0.048,
      0.024,
      0.064
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 14274498,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0.016,
        0.056
      ],
      "max": [
        0.064,
        0.032,
        0.072
      ]
    },
    "center": [
      0.056,
      0.024,
      0.064
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 14274498,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c5_pet_clover_lop_rabbit';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.056, 0.008, 0.056]),
      max: Object.freeze([-0.032, 0.04, 0.072]),
    }),
    center: Object.freeze([-0.048, 0.024, 0.064]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x261e1a,
    eyelidHex: 0xd9cfc2,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.04, 0.008, 0.056]),
      max: Object.freeze([0.064, 0.04, 0.072]),
    }),
    center: Object.freeze([0.056, 0.024, 0.064]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x261e1a,
    eyelidHex: 0xd9cfc2,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "nimble_stab",
  emergentActions: Object.freeze(["paw_lick_groom", "dust_bathe", "sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  eyeSockets: EYE_SOCKETS,

  archetype: 'quadruped',
  idle: 'graze',
  hearing: 'hare',
  strideHz: 2.20,
  breathHz: 0.96,
  breath: 0.022,
  sway: 0.038,
  lateral: 0.020,
  counter: 0.024,
  tailLag: 0.36,
  crestLag: 0.48,
  curiosity: 0.44,
  windup: 0.24,
  strike: 0.16,
  recovery: 0.30,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 0.5 * VOXEL_SIZE, 13.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_puff',
      bone: 'tail_1',
      at: Object.freeze([0, 2.0 * VOXEL_SIZE, -4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const LOP_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.34], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', true, { rx: [-0.52, 0.96], ry: [-0.48, 0.48], rz: [-0.28, 0.28] }),
  head: jointLimits('head', true, { rx: [-0.45, 0.78], ry: [-0.52, 0.52], rz: [-0.30, 0.30] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.32], ry: [-0.04, 0.04], rz: [-0.03, 0.03] }),
  ear_L: jointLimits('ear', true, { rx: [-0.36, 0.44], ry: [-0.26, 0.26], rz: [-0.42, 0.28] }),
  ear_R: jointLimits('ear', true, { rx: [-0.36, 0.44], ry: [-0.26, 0.26], rz: [-0.28, 0.42] }),
  tail_0: jointLimits('tail', true, { rx: [-0.35, 0.40], ry: [-0.35, 0.35], rz: [-0.25, 0.25] }),
  tail_1: jointLimits('tail', true, { rx: [-0.35, 0.40], ry: [-0.35, 0.35], rz: [-0.25, 0.25] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.72, 0.72], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.72, 0.72], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [-0.62, 0.82], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [-0.62, 0.82], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.82, 0.82], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.82, 0.82], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.82, 0.88], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.82, 0.88], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.52, 0.52], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.52, 0.52], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const PAL = Object.freeze({
  honeyCream: 0xf0dfc4,
  creamLight: 0xf8f0e2,
  butterscotch: 0xc28c54,
  butterDark: 0x9b6b3c,
  snowBelly: 0xfaf8f2,
  creamShade: 0xe2d4bc,
  cottonWhite: 0xfdfcf9,
  earRose: 0xf0a0aa,
  nosePink: 0xf2869e,
  noseDeep: 0xd66b84,
  eyeDark: 0x241915,
  eyeGlint: 0xffffff,
  cloverGreen: 0x1b8340,
  cloverDark: 0x125e2d,
  leafBright: 0x3ec864,
  goldPin: 0xe6be46,
  pawWhite: 0xf6f1e8,
  clawTan: 0xb09980,
  gum: 0x2e2420,
  palate: 0xc57078,
  tongue: 0xec9aa2,
});

function furHash(x, y, z) {
  return ((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0) % 19;
}

// Plump rounded lop rabbit torso profile (z = -17..15)
const TORSO_PROFILE = axialProfile([
  [-17, 13.5, 4.8, 4.8],
  [-13, 16.0, 9.8, 9.2],
  [-7, 17.6, 11.2, 10.4],
  [0, 17.8, 10.6, 9.8],
  [7, 16.8, 9.2, 8.8],
  [12, 16.2, 7.8, 7.6],
  [15, 15.8, 4.8, 5.0],
]);

// Soft rounded lop head & plush neck profile (z = 11..30)
const HEAD_PROFILE = axialProfile([
  [11, 20.4, 5.6, 5.4],
  [15, 25.0, 6.0, 5.8],
  [18, 27.6, 7.6, 7.2],
  [22, 27.4, 7.8, 6.8],
  [26, 26.6, 5.8, 5.2],
  [29, 26.1, 3.4, 3.2],
  [30, 26.0, 2.2, 2.2],
]);

function lopCoatShade(x, y, z, v = 0) {
  if (v < -0.45 || y < 11.0) return y < 9.5 ? PAL.creamShade : PAL.snowBelly;
  const patch = Math.sin(x * 0.28 + 0.5) * Math.cos(z * 0.24 - 0.3);
  const h = furHash(x, y, z);
  if (patch > 0.28) {
    return h < 4 ? PAL.butterDark : PAL.butterscotch;
  }
  return h < 5 ? PAL.creamLight : PAL.honeyCream;
}

function headCoatShade(x, y, z, v = 0) {
  if (v < -0.46 || (y < 24.8 && z > 18)) return PAL.snowBelly;
  // Soft butterscotch forehead crown & cheek patch
  if (y > 29.8 && Math.abs(x) < 4.5 && z < 25) return PAL.butterscotch;
  const h = furHash(x, y, z);
  return h < 5 ? PAL.creamLight : PAL.honeyCream;
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const col = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

export function buildCloverLopRabbitRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  // Lagomorph muzzle & articulated nibbling jaw via OralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 24.4, 22],
    lip: (z) => 24.8 - 0.08 * (z - 22),
    tip: 29,
    skin: (x, y, z, ny) => headCoatShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plug between neck_0 and head
  const plugHead = loftSocketPlug(HEAD_PROFILE, 16, 1, 0.36, 2);

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 23, tip: 30 },
    limits: LOP_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'torso') n.rotation.x += 0.16;
        else if (n.name === 'neck_0') n.rotation.x += 0.56;
        else if (n.name === 'head') n.rotation.x += 0.42 + 0.07 * Math.sin(4.4 * t);
        else if (n.name === 'jaw') n.rotation.x += 0.14 * Math.abs(Math.sin(6.5 * t));
        else if (n.name === 'ear_L' || n.name === 'ear_R') n.rotation.x -= 0.18;
      } else if (clip === 'walk' || clip === 'run') {
        if (n.name === 'ear_L') n.rotation.z -= 0.10 * Math.sin(5.2 * t);
        else if (n.name === 'ear_R') n.rotation.z += 0.10 * Math.sin(5.2 * t);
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
      if (boneName === 'jaw') {
        for (let z = 25; z <= 27; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax === 2 ? 25 : 23;
            for (let y = yTop + 1; y <= 26; y++) clearSem(x, y, z);
            if (ax === 2) {
              for (let y = 21; y <= 25; y++) stampSem(x, y, z, PAL.snowBelly, 1);
            } else {
              stampSem(x, 21, z, PAL.snowBelly, 1);
              stampSem(x, 22, z, PAL.snowBelly, 1);
              stampSem(x, 23, z, ax === 0 ? PAL.tongue : PAL.snowBelly, 1);
            }
          }
        }
        for (let z = 28; z <= 29; z++) {
          for (let x = -2; x <= 2; x++) stampSem(x, 23, z, PAL.snowBelly, 1);
        }
        return;
      }
      // Option B recessed eye socket cavity + solid dark backing
      for (const _es of [-1, 1]) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            for (let _ox = 0; _ox <= 1; _ox++) clearSem(_es * (6 + _ox), 28 + _oy, 23 + _oz);
            stampSem(_es * 5, 28 + _oy, 23 + _oz, 0x111014, 1);
          }
          stampSem(_es * 6, 28 + _oy, 22, 0x111014, 1);
        }
      }
      // Interior-only throat bulkhead (z = 22..23) wrapped in snow-cream chin/cheek fur
      for (let z = 22; z <= 23; z++) {
        for (let x = -3; x <= 3; x++) stampSem(x, 21, z, PAL.snowBelly, 1);
        for (let y = 22; y <= 26; y++) {
          for (const sx of [-3, 3]) stampSem(sx, y, z, PAL.snowBelly, 1);
          for (let x = -2; x <= 2; x++) stampSem(x, y, z, mouth.meta.throat, 1);
        }
      }
      // Interior-only vaulted palate roof (z = 25..27)
      for (let z = 25; z <= 27; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax <= 1 ? 27 : 25;
          for (let y = 20; y < yRoof; y++) clearSem(x, y, z);
          if (ax === 2) {
            for (let y = 25; y <= 27; y++) stampSem(x, y, z, PAL.snowBelly, 1);
          } else {
            stampSem(x, 27, z, ax === 0 ? PAL.palate : PAL.snowBelly, 1);
            stampSem(x, 28, z, PAL.honeyCream, 1);
          }
        }
      }
        for (const s of [-1, 1]) {
          const ex = s * 6;
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const col = (ox === 1 && oy === 1 && oz === 1) ? 0xf2f7ff : ((ox === 1 && (oy === 0 && oz === 1 || oy === 1 && oz === 0)) ? 0xc47e3e : 0x1e1612);
                stampSem(ex + s * ox, 28 + oy, 23 + oz, col, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + ox, 30, 23 + oz, 0xd9cfc2, 'eyelid_skin');
              stampSem(ex + ox, 27, 23 + oz, 0xd9cfc2, 'eyelid_skin');
            }
          }
        }
    });
  };


  const _lutOrigBone = kernel.bone.bind(kernel);
const _lutPrimary = (name) => {
  return 'fur';
};
const _lutHex = Object.freeze({
  0xf0dfc4: 'fur',
  0xf8f0e2: 'fur',
  0xc28c54: 'fur',
  0x9b6b3c: 'fur',
  0xfaf8f2: 'fur',
  0xe2d4bc: 'fur',
  0xfdfcf9: 'fur',
  0xf6f1e8: 'fur',
  0xf0a0aa: 'skin_living',
  0xf2869e: 'skin_living',
  0xd66b84: 'skin_living',
  0x2e2420: 'skin_living',
  0xc57078: 'skin_living',
  0xec9aa2: 'skin_living',
  0x1b8340: 'fabric',
  0x125e2d: 'fabric',
  0x3ec864: 'foliage',
  0xe6be46: 'brass',
  0xb09980: 'plaster',
});
const _lutResolve = (name, rgb, p) => {
  
  return _lutHex[rgb] || p;
};
const _lutBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = _lutPrimary(_nm);
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if (!_v) continue;
        const _curSlot = _v >>> 24;
        if (!_curSlot) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _lutResolve(_nm, _rgb, _curKey || _prim);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
kernel.bone = _lutBone;
  const part = sculptor(kernel);

  // 1. TORSO: Plump honey-cream & butterscotch patched body with snowy chest ruff
  part('torso', 'root', [0, 14, 0], [-14, 6, -19], [14, 29, 18], (draw) => {
    draw.loft(TORSO_PROFILE, -17, 15, lopCoatShade);

    // Fluffy snowy chest ruff / dewlap
    __w17cSweep(draw.point, 
      [
        [0, 12.2, 10.8, 5.4],
        [0, 13.2, 14.0, 5.2],
        [0, 14.6, 15.8, 3.8],
      ],
      (x, y) => (y < 10.5 ? PAL.creamShade : PAL.snowBelly),
    );
  });

  // 2. NECK_0: Plush neck wearing clover-green ribbon collar & tiny leaf charm
  part('neck_0', 'torso', [0, 19, 12], [-8, 13, 10], [8, 29, 20], (draw) => {
    draw.loft(HEAD_PROFILE, 11, 16, (x, y, z, v) => (
      v < -0.35 || (y < 21.5 && z > 13.5) ? PAL.snowBelly : PAL.honeyCream
    ));

    // Clover-green ribbon collar wrapping neck
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 6.0);
      const cy = Math.round(22.0 + Math.sin(ang) * 5.8);
      draw.point(cx, cy, 14, a % 4 === 0 ? PAL.cloverDark : PAL.cloverGreen);
      draw.point(cx, cy, 15, PAL.cloverGreen);
    }

    // Tiny three-leaf clover charm + gold clasp at front throat
    draw.point(0, 16, 17, PAL.goldPin);
    draw.point(-1, 15, 18, PAL.leafBright);
    draw.point(1, 15, 18, PAL.leafBright);
    draw.point(0, 14, 18, PAL.cloverGreen);
    draw.point(0, 15, 18, PAL.leafBright);
  });

  // 3. HEAD: Soft plump dome head, snowy cheeks, bright dark eyes, pink nose & oralSculpt
  part('head', 'neck_0', [0, 26, 16], [-10, 20, 14], [10, 36, 32], (draw) => {
    plugHead.draw(draw.loft, PAL.honeyCream);
    draw.loft(HEAD_PROFILE, 16, 30, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.palate || col === PAL.gum) {
        return headCoatShade(x, y, z, v);
      }
      return col;
    });
    mouth.dentition(draw, true);

    // Chubby snowy cream cheeks
    for (const s of [-1, 1]) {
      __w17cSweep(draw.point, 
        [
          [s * 5.0, 25.0, 21.2, 3.0],
          [s * 5.4, 24.8, 24.4, 2.8],
        ],
        PAL.snowBelly,
      );
    }

    // Bright dark eyes with white catchlight
    for (const s of [-1, 1]) {
      const ex = s * 6;
      fillBox(draw, ex, 27, 21, ex + s, 29, 23, (x, y, z) => (
        z === 23 && y === 29 ? PAL.eyeGlint : PAL.eyeDark
      ));
      draw.point(ex, 26, 22, PAL.snowBelly);
    }

    // Rosy pink nose & whisker pads
    fillBox(draw, -1, 26, 29, 1, 27, 30, PAL.nosePink);
    draw.point(0, 25, 30, PAL.noseDeep);
    for (const s of [-1, 1]) {
      fillBox(draw, s * 2, 25, 28, s * 3, 26, 29, PAL.snowBelly);
    }
  });

  // 4. JAW: Articulated lower jaw carved by oralSculpt
  part('jaw', 'head', [0, 24, 22], [-5, 21, 20], [5, 26, 30], (draw) => {
    draw.loft(HEAD_PROFILE, 21, 29, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.tongue || col === PAL.gum) {
        return headCoatShade(x, y, z, v);
      }
      return col;
    });
  });

  // 5. LONG VELVETY DOWNWARD-DROOPING LOP EARS framing cheeks (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 5.5, 29.5, 19.5], [s < 0 ? -15 : 4, 11, 15], [s < 0 ? -4 : 15, 33, 25], (draw) => {
      // Arch gently outward from crown, then drape smoothly downward past cheeks
      __w17cSweep(draw.point, 
        [
          [s * 5.5, 29.5, 19.5, 2.5],
          [s * 8.2, 28.4, 19.8, 2.8],
          [s * 9.8, 24.2, 20.4, 3.0],
          [s * 10.4, 19.0, 20.8, 3.1],
          [s * 10.2, 14.5, 21.0, 2.6],
          [s * 9.6, 12.4, 21.0, 1.8],
        ],
        (x, y) => {
          if (y < 16) return PAL.butterDark;
          if (y < 23) return PAL.butterscotch;
          return PAL.honeyCream;
        },
      );
      // Soft rosy inner ear crease facing inward toward cheeks
      __w17cSweep(draw.point, 
        [
          [s * 8.4, 23.5, 21.2, 1.1],
          [s * 8.8, 17.5, 21.6, 1.2],
        ],
        PAL.earRose,
      );
    });
  }

  // 6. FLUFFY WHITE COTTON-PUFF TAIL (2 bones)
  part('tail_0', 'torso', [0, 14, -17], [-6, 10, -23], [6, 20, -15], (draw) => {
    __w17cSweep(draw.point, 
      [
        [0, 14.0, -16.8, 3.8],
        [0, 15.8, -20.0, 4.4],
      ],
      (x, y) => (y < 13 ? PAL.creamShade : PAL.cottonWhite),
    );
  });

  part('tail_1', 'tail_0', [0, 16, -20], [-6, 13, -26], [6, 24, -18], (draw) => {
    __w17cSweep(draw.point, 
      [
        [0, 16.4, -20.2, 4.2],
        [0, 18.4, -22.8, 3.9],
        [0, 19.8, -24.2, 2.6],
      ],
      PAL.cottonWhite,
    );
  });

  // 7. FORELEG CHAINS (neat snowy paws flush at y = 0)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'FL' : 'FR';
    const lx = s * 6.4;
    const lz = 10.0;

    part(`leg_${tag}_upper`, 'torso', [lx, 12, lz], [s < 0 ? -11 : 1, 6, lz - 5], [s < 0 ? -1 : 11, 16, lz + 5], (draw) => {
      __w17cSweep(draw.point, 
        [
          [s * 2.5, 13.5, lz, 3.2],
          [lx, 13.0, lz, 3.2],
          [lx, 10.0, lz - 0.6, 2.8],
          [lx, 7.2, lz - 0.4, 2.3],
        ],
        (x, y) => (y < 9 ? PAL.snowBelly : PAL.honeyCream),
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 7, lz - 0.4], [Math.floor(lx - 4), 2, lz - 4], [Math.ceil(lx + 4), 12, lz + 5], (draw) => {
      __w17cSweep(draw.point, 
        [
          [lx, 10.0, lz - 0.5, 2.6],
          [lx, 7.2, lz - 0.4, 2.2],
          [lx, 4.5, lz + 0.5, 2.0],
          [lx, 2.5, lz + 1.2, 1.9],
        ],
        PAL.pawWhite,
      );
    });

    part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 2.5, lz + 1.2], [Math.floor(lx - 4), 0, lz - 2], [Math.ceil(lx + 4), 4, lz + 6], (draw) => {
      fillBox(draw, lx - 2, 0, lz, lx + 2, 2, lz + 3, PAL.pawWhite);
      for (const toe of [-1, 0, 1]) {
        draw.point(lx + toe, 0, lz + 4, PAL.clawTan);
        draw.point(lx + toe, 1, lz + 4, PAL.pawWhite);
      }
    });
  }

  // 8. FOLDED SPRINGY HIND HAUNCHES & FLAT HIND FEET FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'BL' : 'BR';
    const lx = s * 8.4;
    const hipZ = -9.0;

    part(`leg_${tag}_upper`, 'torso', [lx, 14, hipZ], [s < 0 ? -14 : 1, 6, hipZ - 8], [s < 0 ? -1 : 14, 21, hipZ + 8], (draw) => {
      __w17cSweep(draw.point, 
        [
          [s * 3.0, 15.5, hipZ - 1.0, 4.8],
          [lx, 15.5, hipZ - 1.5, 5.0],
          [lx + s * 0.4, 13.0, hipZ + 1.5, 4.7],
          [lx + s * 0.4, 9.8, hipZ + 4.8, 3.5],
        ],
        (x, y, z) => {
          if (y < 9.5) return PAL.snowBelly;
          return (x * s > 9 && z < -8) ? PAL.butterscotch : PAL.honeyCream;
        },
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx + s * 0.4, 9.5, hipZ + 4.8], [Math.floor(lx - 4), 2, hipZ - 7], [Math.ceil(lx + 5), 15, hipZ + 7], (draw) => {
      __w17cSweep(draw.point, 
        [
          [lx + s * 0.4, 12.2, hipZ + 2.2, 3.2],
          [lx + s * 0.4, 9.6, hipZ + 4.8, 2.8],
          [lx + s * 0.2, 6.2, hipZ + 0.5, 2.4],
          [lx, 3.0, hipZ - 4.2, 2.2],
        ],
        (x, y) => (y < 5 ? PAL.pawWhite : PAL.honeyCream),
      );
    });

    part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 2.5, hipZ - 4.2], [Math.floor(lx - 4), 0, hipZ - 7], [Math.ceil(lx + 4), 4, hipZ + 6], (draw) => {
      fillBox(draw, lx - 2, 0, hipZ - 5, lx + 2, 2, hipZ + 4, PAL.pawWhite);
      for (const toe of [-1, 0, 1]) {
        draw.point(lx + toe, 0, hipZ + 5, PAL.clawTan);
        draw.point(lx + toe, 1, hipZ + 5, PAL.pawWhite);
      }
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildCloverLopRabbitRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const LOP_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '垂耳兔',
  nameEn: 'Clover Lop Rabbit',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildCloverLopRabbitRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '垂耳兔',
  nameEn: 'Clover Lop Rabbit',
  lore: '田园花圃与草药铺悉心饲养的温顺垂耳兔，一对柔软长耳自然垂落脸侧，粉润小鼻不停轻嗅，颈戴三叶草织带与微缩叶坠，极擅嗅寻草根下的块菌。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'concord_emerald_bough',
  tags: Object.freeze(['pet', 'companion', 'rabbit', 'lop_rabbit', 'clover', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 60,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fur', 'foliage', 'fabric', 'brass', 'skin_living', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.44,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'clover_lop_rabbit',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: LOP_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
