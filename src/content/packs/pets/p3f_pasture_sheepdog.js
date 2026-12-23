/**
 * @file src/content/packs/pets/p3f_pasture_sheepdog.js
 * Session 5 Phase 3 (Wave P3F17 / Seat neon03) standalone Creature V3.2 module:
 * `c5_pet_pasture_sheepdog` (pack_c2_pets_companions).
 *
 * Sculpted Pasture Sheepdog (`牧场牧羊犬`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` athletic herding dog
 *   torso with fluffy blue-grey and snow-white double coat and thick snowy mane
 *   ruff across the chest and neck.
 * - Leather herding collar with hanging brass name tag, alert semi-folded ears
 *   with rosy inner lining, damp black nose, warm dark eyes, and `oralSculpt`
 *   canine muzzle with teeth and tongue (`oral: mouth.meta`).
 * - Plumed 3-segment feathered tail (`tail_0`..`tail_2`) and four sturdy paws
 *   grounded flush at y = 0.
 * - Wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'canid'`).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.22,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.22, dorsalKeel: 0.09, ventralKeel: 0.05,
      flankFlat: 0.14, pearBias: 0.1, croupGroove: 0.05,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.2, 0.27, 12),
  });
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
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0115,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#544234",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#f0b848",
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
        -0.06905,
        0.0115,
        0.069
      ],
      "max": [
        -0.04605,
        0.046,
        0.1035
      ]
    },
    "center": [
      -0.05755,
      0.02875,
      0.08625
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0115,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0b848",
    "eyelidHex": 4537654,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0b848",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.05745,
        0.0115,
        0.069
      ],
      "max": [
        0.08045,
        0.046,
        0.1035
      ]
    },
    "center": [
      0.06895,
      0.02875,
      0.08625
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0115,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0b848",
    "eyelidHex": 4537654,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0b848",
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


export const ASSET_ID = 'c5_pet_pasture_sheepdog';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0115;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
  'attack_pounce',
  'roar',
  'graze',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "HorizontalRect",
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: "warm_amber",
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.069, 0, 0.069]),
      max: Object.freeze([-0.0345, 0.069, 0.1035]),
    }),
    center: Object.freeze([-0.0575, 0.02875, 0.08625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0115,
    pupilShape: 'HorizontalRect',
    irisHex: 0xc97e24,
    eyelidHex: 0x453d36,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.046, 0, 0.069]),
      max: Object.freeze([0.0805, 0.069, 0.1035]),
    }),
    center: Object.freeze([0.069, 0.02875, 0.08625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0115,
    pupilShape: 'HorizontalRect',
    irisHex: 0xc97e24,
    eyelidHex: 0x453d36,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "canid_lunge_bite",
  emergentActions: Object.freeze(["pack_howl", "play_bow", "paw_lick_groom", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  eyeSockets: EYE_SOCKETS,

  archetype: 'quadruped',
  idle: 'guard',
  hearing: 'hound',
  strideHz: 2.05,
  breathHz: 0.72,
  breath: 0.008,
  sway: 0.018,
  lateral: 0.022,
  counter: 0.026,
  tailLag: 0.48,
  crestLag: 0.28,
  curiosity: 0.50,
  windup: 0.26,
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
      at: Object.freeze([0, -3.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -3.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -3.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -3.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -1.0 * VOXEL_SIZE, 16.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_plume',
      bone: 'tail_2',
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, -8.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const SHEEPDOG_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.34], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', true, { rx: [-0.52, 0.96], ry: [-0.55, 0.55], rz: [-0.30, 0.30] }),
  head: jointLimits('head', true, { rx: [-0.45, 0.76], ry: [-0.58, 0.58], rz: [-0.32, 0.32] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.48], ry: [-0.04, 0.04], rz: [-0.03, 0.03] }),
  ear_L: jointLimits('ear', true, { rx: [-0.36, 0.38], ry: [-0.32, 0.32], rz: [-0.34, 0.34] }),
  ear_R: jointLimits('ear', true, { rx: [-0.36, 0.38], ry: [-0.32, 0.32], rz: [-0.34, 0.34] }),
  tail_0: jointLimits('tail', true, { rx: [-0.45, 0.50], ry: [-0.58, 0.58], rz: [-0.30, 0.30] }),
  tail_1: jointLimits('tail', true, { rx: [-0.45, 0.50], ry: [-0.62, 0.62], rz: [-0.32, 0.32] }),
  tail_2: jointLimits('tail', true, { rx: [-0.45, 0.50], ry: [-0.65, 0.65], rz: [-0.34, 0.34] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.75, 0.75], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.75, 0.75], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.85], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.85], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.80, 0.80], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.80, 0.80], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.75, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.75, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const PAL = Object.freeze({
  coatBlueGrey: 0x5c6d7e,
  coatSilver: 0x8697a8,
  coatSlate: 0x3b4754,
  coatDark: 0x262f38,
  ruffWhite: 0xf6f7f9,
  ruffCream: 0xe6e4de,
  noseBlack: 0x1a191b,
  noseShine: 0x3a3b40,
  eyeAmber: 0x5a3b22,
  eyeDark: 0x181412,
  eyeGlint: 0xffffff,
  earPink: 0xd99c94,
  collarLeather: 0x7c4524,
  collarStitch: 0x562e16,
  brassTag: 0xe0b23c,
  brassHi: 0xf4d678,
  pawPad: 0x2a2726,
  clawDark: 0x353230,
  gum: 0x2e2420,
  palate: 0xb66062,
  tongue: 0xe48c8e,
});

function furHash(x, y, z) {
  return ((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0) % 23;
}

// Continuous fluffy herding dog torso profile (z = -24..18)
const TORSO_PROFILE = axialProfile([
  [-24, 30.0, 5.4, 5.2],
  [-18, 32.0, 9.2, 8.8],
  [-10, 32.6, 9.6, 9.0],
  [-2, 32.4, 9.2, 8.8],
  [6, 33.2, 10.6, 10.2],
  [13, 33.8, 10.4, 10.2],
  [18, 34.0, 6.8, 7.2],
]);

// Continuous neck & sculpted collie/sheepdog head profile (z = 14..42)
const HEAD_PROFILE = axialProfile([
  [14, 36.2, 8.4, 8.4],
  [19, 43.0, 7.2, 7.0],
  [24, 48.2, 7.4, 7.0],
  [28, 48.8, 7.6, 6.8],
  [33, 47.2, 5.2, 4.6],
  [38, 46.2, 3.6, 3.3],
  [42, 45.8, 2.4, 2.3],
]);

function sheepdogCoatShade(x, y, z, v = 0) {
  const h = furHash(x, y, z);
  // Thick snowy white chest mane & underbelly
  if (z > 8 && v < 0.25) return h < 5 ? PAL.ruffCream : PAL.ruffWhite;
  if (v < -0.46) return h < 6 ? PAL.ruffCream : PAL.ruffWhite;
  // Deep slate dorsal saddle along spine
  if (v > 0.56 && Math.abs(x) <= 5) return h < 10 ? PAL.coatDark : PAL.coatSlate;
  if (h < 6) return PAL.coatSlate;
  if (h < 15) return PAL.coatBlueGrey;
  return PAL.coatSilver;
}

function headCoatShade(x, y, z, v = 0) {
  const h = furHash(x, y, z);
  // Classic white collie/sheepdog forehead blaze & white muzzle cheeks
  if (Math.abs(x) <= 1.8 && z >= 25 && z <= 37 && v > -0.1) return PAL.ruffWhite;
  if (z >= 33 && v < 0.35) return h < 4 ? PAL.ruffCream : PAL.ruffWhite;
  if (v < -0.45) return PAL.ruffWhite;
  if (v > 0.52) return h < 9 ? PAL.coatDark : PAL.coatSlate;
  return h < 8 ? PAL.coatSlate : h < 16 ? PAL.coatBlueGrey : PAL.coatSilver;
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

export function buildPastureSheepdogRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  // Full canine oral cavity with teeth & tongue via OralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 44.8, 32],
    lip: (z) => 45.2 - 0.08 * (z - 32),
    tip: 41,
    skin: (x, y, z, ny) => headCoatShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plug between neck_0 and head
  const plugHead = loftSocketPlug(HEAD_PROFILE, 24, 1, 0.36, 2);

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 33, tip: 41 },
    limits: SHEEPDOG_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'torso') n.rotation.x += 0.16;
        else if (n.name === 'neck_0') n.rotation.x += 0.62;
        else if (n.name === 'head') {
          n.rotation.x += 0.42 + 0.06 * Math.sin(3.6 * t);
          n.rotation.y += 0.14 * Math.sin(2.4 * t);
        } else if (n.name === 'tail_0' || n.name === 'tail_1') {
          n.rotation.y += 0.18 * Math.sin(4.2 * t);
        }
      } else if (clip === 'idle' || clip === 'walk' || clip === 'run') {
        if (n.name === 'tail_0') n.rotation.y += 0.18 * Math.sin(4.4 * t);
        else if (n.name === 'tail_1') n.rotation.y += 0.22 * Math.sin(4.4 * t - 0.5);
        else if (n.name === 'tail_2') n.rotation.y += 0.26 * Math.sin(4.4 * t - 1.0);
      }
    },
  });
  const _origBone = kernel.bone.bind(kernel);
  kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (boneName !== 'head' || typeof drawFn !== 'function') {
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
      // Option B recessed eye socket cavity + solid dark backing
      for (const _es of [-1, 1]) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            for (let _ox = 0; _ox <= 1; _ox++) clearSem(_es * (5 + _ox), 49 + _oy, 30 + _oz);
            stampSem(_es * 4, 49 + _oy, 30 + _oz, 0x111014, 1);
          }
          stampSem(_es * 5, 49 + _oy, 29, 0x111014, 1);
        }
      }
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 2; oy++) {
              for (let oz = 0; oz <= 2; oz++) {
                const isCatchlight = oy === 2 && oz === 2;
                const isPupil = oy === 1 && oz === 1;
                const eyeCol = isCatchlight ? 0xf5f7fa : (isPupil ? 0x161210 : (oy === 2 ? 0xf5c84c : 0xebb63c));
                stampSem(ex + s * ox, 49 + oy, 30 + oz, eyeCol, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 2; oz++) {
              stampSem(ex + s * ox, 52, 30 + oz, 0x453d36, 'eyelid_skin');
              stampSem(ex + s * ox, 53, 30 + oz, 0x453d36, 'eyelid_skin');
              stampSem(ex + s * ox, 48, 30 + oz, 0x453d36, 'eyelid_skin');
            }
          }
        }
    });
  };


  const part = sculptor(kernel);

  // 1. TORSO: Athletic double-coated sheepdog body with thick fluffy snow-white chest mane
  part('torso', 'root', [0, 32, 0], [-14, 19, -26], [14, 46, 21], (draw) => {
    __w13aLoft(draw.point, TORSO_PROFILE, -24, 18, sheepdogCoatShade);

    // Thick fluffy snowy chest mane ruff cascading over front sternum
    __w13aSweep(draw.point, 
      [
        [0, 31.0, 12.5, 8.2],
        [0, 29.0, 16.5, 7.4],
        [0, 26.2, 18.0, 5.2],
      ],
      (x, y, z) => (furHash(x, y, z) < 5 ? PAL.ruffCream : PAL.ruffWhite),
    );
  });

  // 2. NECK_0: Thick fluffy mane collar with leather herding collar & brass name tag
  part('neck_0', 'torso', [0, 36, 15], [-10, 28, 12], [10, 52, 26], (draw) => {
    __w13aLoft(draw.point, HEAD_PROFILE, 14, 24, (x, y, z, v) => (
      v < 0.28 ? PAL.ruffWhite : sheepdogCoatShade(x, y, z, v)
    ));

    // Leather herding collar encircling upper neck
    for (let a = 0; a < 32; a++) {
      const ang = (a / 32) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 7.6);
      const cy = Math.round(42.2 + Math.sin(ang) * 7.2);
      const cz = Math.round(19.5 - Math.sin(ang) * 1.4);
      const col = a % 4 === 0 ? PAL.collarStitch : PAL.collarLeather;
      draw.point(cx, cy, cz, col);
      draw.point(cx, cy, cz + 1, col);
    }

    // Hanging brass name tag medallion at front throat
    fillBox(draw, -1, 33, 21, 1, 35, 22, (x, y) => (y === 35 ? PAL.brassHi : PAL.brassTag));
    draw.point(0, 36, 21, PAL.brassHi);
  });

  // 3. HEAD: Sculpted sheepdog cranium & muzzle with damp black nose, warm eyes & oralSculpt
  part('head', 'neck_0', [0, 48, 24], [-9, 41, 16], [9, 57, 45], (draw) => {
    plugHead.draw(draw.loft, PAL.coatBlueGrey);
    __w13aSweep(draw.point, [[0, 48, 24, 5.8], [0, 45, 18, 5.2]], PAL.coatBlueGrey);
    __w13aLoft(draw.point, HEAD_PROFILE, 24, 42, (x, y, z, v, u, depth) => {
      if (z >= 35 && z <= 38 && Math.abs(x) <= 2) {
        const yRoof = Math.abs(x) <= 1 ? 47 : 45;
        if (y < yRoof) return null;
      }
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return headCoatShade(x, y, z, v);
      }
      return col;
    });
    mouth.dentition(draw, true);
    for (let z = 35; z <= 38; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 45; y <= 47; y++) draw.point(sx, y, z, headCoatShade(sx, y, z, 0));
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 47, z, x === 0 ? mouth.meta.palate : headCoatShade(x, 47, z, 0));
        draw.point(x, 48, z, headCoatShade(x, 48, z, 0.6));
      }
    }
    for (let z = 32; z <= 33; z++) {
      for (let x = -3; x <= 3; x++) draw.point(x, 42, z, PAL.ruffWhite);
      for (let y = 43; y <= 47; y++) {
        for (const sx of [-3, 3]) draw.point(sx, y, z, headCoatShade(sx, y, z, 0));
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
      }
    }

    // Damp glossy black canine nose pad at snout tip
    fillBox(draw, -2, 46, 41, 2, 48, 43, (x, y, z) => (
      y === 48 && z === 43 && Math.abs(x) <= 1 ? PAL.noseShine : PAL.noseBlack
    ));

    // Warm dark amber eyes with crisp white catchlight
    for (const s of [-1, 1]) {
      const ex = s * 5;
      fillBox(draw, ex, 49, 30, ex + s, 51, 32, (x, y, z) => {
        if (z === 32 && y === 51) return PAL.eyeGlint;
        return y === 49 ? PAL.eyeAmber : PAL.eyeDark;
      });
    }
  });

  // 4. JAW: Articulated lower canine jaw carved by oralSculpt
  part('jaw', 'head', [0, 45, 32], [-5, 41, 30], [5, 47, 42], (draw) => {
    __w13aLoft(draw.point, HEAD_PROFILE, 31, 41, (x, y, z, v, u, depth) => {
      if (z >= 35 && z <= 38 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 45 : 43;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.tongue || col === mouth.meta.gum) {
        return headCoatShade(x, y, z, v);
      }
      return col;
    });
    for (let z = 35; z <= 38; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 42; y <= 45; y++) draw.point(sx, y, z, headCoatShade(sx, y, z, -0.5));
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 42, z, PAL.ruffWhite);
        draw.point(x, 43, z, x === 0 ? mouth.meta.tongue : headCoatShade(x, 43, z, -0.5));
      }
    }
    for (let z = 39; z <= 40; z++) {
      for (let x = -1; x <= 1; x++) draw.point(x, 43, z, PAL.ruffWhite);
    }
  });

  // 5. ALERT SEMI-FOLDED EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 5.0, 53.5, 26.5], [s < 0 ? -12 : 2, 49, 23], [s < 0 ? -2 : 12, 63, 33], (draw) => {
      // Erect triangular base rising upward, then alert tip folding forward-outward
      __w13aSweep(draw.point, 
        [
          [s * 5.0, 53.5, 26.5, 2.5],
          [s * 6.4, 58.2, 26.8, 2.4],
          [s * 7.6, 60.4, 28.4, 2.0],
          [s * 8.4, 58.6, 30.8, 1.4],
        ],
        (x, y, z) => (z > 28 ? PAL.coatDark : PAL.coatSlate),
      );
      // Soft rosy inner ear lining
      __w13aSweep(draw.point, 
        [
          [s * 5.4, 55.2, 28.0, 1.1],
          [s * 6.6, 58.0, 28.6, 1.0],
        ],
        PAL.earPink,
      );
    });
  }

  // 6. PLUMED FEATHERED LONG TAIL (3 joints: tail_0..tail_2)
  part('tail_0', 'torso', [0, 31, -23], [-6, 22, -33], [6, 36, -21], (draw) => {
    __w13aSweep(draw.point, 
      [
        [0, 31.0, -23.0, 3.8],
        [0, 27.6, -29.5, 3.6],
      ],
      (x, y) => (y < 27 ? PAL.coatSilver : PAL.coatSlate),
    );
  });

  part('tail_1', 'tail_0', [0, 27.6, -29.5], [-6, 18, -41], [6, 32, -28], (draw) => {
    __w13aSweep(draw.point, 
      [
        [0, 27.6, -29.5, 3.6],
        [0, 24.4, -37.5, 3.8],
      ],
      (x, y) => (y < 24 ? PAL.ruffWhite : PAL.coatBlueGrey),
    );
  });

  part('tail_2', 'tail_1', [0, 24.4, -37.5], [-5, 19, -49], [5, 32, -36], (draw) => {
    __w13aSweep(draw.point, 
      [
        [0, 24.4, -37.5, 3.5],
        [0, 25.0, -43.0, 3.0],
        [0, 27.4, -46.8, 2.0],
      ],
      (x, y, z) => (z < -40 ? PAL.ruffWhite : PAL.coatSilver),
    );
  });

  // 7. FOUR STURDY CANINE LEGS WITH SNOW-WHITE SOCKS & PAWS FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 7.6;
      const lz = front ? 12.0 : -16.5;
      const kneeZ = front ? lz - 1.2 : lz - 3.2;

      part(`leg_${tag}_upper`, 'torso', [Math.round(lx), 26, Math.round(lz)], [Math.floor(lx - 5), 13, Math.floor(lz - 7)], [Math.ceil(lx + 5), 34, Math.ceil(lz + 6)], (draw) => {
        __w13aSweep(draw.point, 
          [
            [lx - s * 2.2, 28.5, lz, front ? 4.2 : 5.0],
            [lx, 28.0, lz, front ? 4.0 : 4.8],
            [lx, 21.5, kneeZ, front ? 3.2 : 3.8],
            [lx, 15.2, kneeZ, 2.8],
          ],
          (x, y) => (y < 18 ? PAL.coatSilver : PAL.coatBlueGrey),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [Math.round(lx), 15, Math.round(kneeZ)], [Math.floor(lx - 4), 3, Math.floor(lz - 6)], [Math.ceil(lx + 4), 18, Math.ceil(lz + 5)], (draw) => {
        __w13aSweep(draw.point, 
          [
            [lx, 15.2, kneeZ, 2.6],
            [lx, 9.2, (kneeZ + lz) * 0.5, 2.3],
            [lx, 3.8, lz + 0.6, 2.2],
          ],
          (x, y) => (y < 11 ? PAL.ruffWhite : PAL.coatSilver),
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 3.5, lz + 0.6], [Math.floor(lx - 4), 0, Math.floor(lz - 3)], [Math.ceil(lx + 4), 5, Math.ceil(lz + 6)], (draw) => {
        // Sturdy snowy canine paw with dark paw pad underneath flush at y = 0
        fillBox(draw, lx - 2, 1, lz - 1, lx + 2, 3, lz + 3, PAL.ruffWhite);
        fillBox(draw, lx - 2, 0, lz - 1, lx + 2, 0, lz + 3, PAL.pawPad);
        for (const toe of [-1, 0, 1]) {
          draw.point(Math.round(lx + toe), 0, Math.round(lz + 4), PAL.clawDark);
          draw.point(Math.round(lx + toe), 1, Math.round(lz + 4), PAL.ruffWhite);
        }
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

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildPastureSheepdogRig(ASSET_ID, ctx);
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

const SHEEPDOG_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '牧场牧羊犬',
  nameEn: 'Pasture Sheepdog',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildPastureSheepdogRig(ASSET_ID, {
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
  name: '牧场牧羊犬',
  nameEn: 'Pasture Sheepdog',
  lore: '草场羊群旁最忠诚的青灰雪白长毛牧羊犬，胸前披着厚实雪白鬃领，半折双耳机警灵动，颈间皮革项圈悬着黄铜名牌，擅长昼夜巡护营帐与牧栏。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'kingdom_morningstar',
  tags: Object.freeze(['pet', 'companion', 'canine', 'sheepdog', 'pasture', 'herding']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 68,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fluffy_coat', 'fluffy_coat', 'leather_collar']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 0.87,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'pasture_sheepdog',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: SHEEPDOG_ARCHETYPE_INSTANCE,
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
