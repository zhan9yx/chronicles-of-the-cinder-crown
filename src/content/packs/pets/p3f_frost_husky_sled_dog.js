/**
 * @file src/content/packs/pets/p3f_frost_husky_sled_dog.js
 * Session 5 Phase 3 (Wave P3F14 / Seat neon04) standalone Creature V3.2 module:
 * `c2_pet_frost_husky_sled_dog` (pack_c2_pets_companions).
 *
 * Slate-and-White Husky Sled Dog (`灰白雪橇犬`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` athletic northern
 *   sled-dog anatomy: plush double-coated deep-chested trunk with cool
 *   wolf-grey dorsal coat and crisp snow-white chest/belly/legs, padded
 *   leather-and-crimson sled harness across chest and shoulders with brass
 *   pull-ring, sturdy two-stage neck (`neck_0` -> `neck_1`), classic husky
 *   masked skull with vivid ice-blue eyes, pricked triangular ears (`ear_L`,
 *   `ear_R`), articulated `oralSculpt` jaw (`oral: mouth.meta`), and thick
 *   sickle-curled brush tail (`tail_0` -> `tail_1` -> `tail_2`).
 * - Sturdy 3-segment canine legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) with broad snow-white padded paws grounded flush at
 *   y = 0, wired with `JointConstraints` and `motionFit` (`preset:
 *   'plantigrade'`, 4 paw contacts + `muzzle` anchor) so `graze` brings the
 *   snout low toward the ground.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#70dcff",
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
        -0.07495,
        0,
        0.0625
      ],
      "max": [
        -0.06245,
        0.025,
        0.0875
      ]
    },
    "center": [
      -0.0687,
      0.0125,
      0.075
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0125,
    "pupilShape": "VerticalSlit",
    "irisHex": "#5cd4ff",
    "eyelidHex": "#22262e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5cd4ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.07505,
        0,
        0.0625
      ],
      "max": [
        0.08755,
        0.025,
        0.0875
      ]
    },
    "center": [
      0.0813,
      0.0125,
      0.075
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0125,
    "pupilShape": "VerticalSlit",
    "irisHex": "#5cd4ff",
    "eyelidHex": "#22262e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5cd4ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


export const ASSET_ID = 'c2_pet_frost_husky_sled_dog';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0125;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.075, -0.0125, 0.05]),
      max: Object.freeze([-0.05, 0.05, 0.1]),
    }),
    center: Object.freeze([-0.0625, 0.0125, 0.075]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0125,
    pupilShape: 'VerticalSlit',
    irisHex: '#5cd4ff',
    eyelidHex: '#22262e',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0625, -0.0125, 0.05]),
      max: Object.freeze([0.0875, 0.05, 0.1]),
    }),
    center: Object.freeze([0.075, 0.0125, 0.075]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0125,
    pupilShape: 'VerticalSlit',
    irisHex: '#5cd4ff',
    eyelidHex: '#22262e',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['pack_howl', 'play_bow', 'paw_lick_groom', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.56,
  breathHz: 0.44,
  breath: 0.008,
  sway: 0.050,
  counter: 0.070,
  curiosity: 0.24,
  tailLag: 0.46,
  crestLag: 0.22,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
  'attack_pounce',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Paw pivot sits at y = 4 voxels (0.050m); broad snow-paws rest flush at y = 0.
// Head pivot sits at [0, 51, 32]; dark nose tip sits at [0, 40, 56] -> local [0, -11, 24] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -4 * VOXEL_SIZE, 16 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const HUSKY_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.26 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.34, 0.50], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.34, 0.46], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.44], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.38], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.42 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.40], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.44 }),
});

const PALETTE = Object.freeze({
  wolfGrey: 0x6c7480,
  wolfDark: 0x474e58,
  wolfSilver: 0x9aa3b0,
  snowWhite: 0xf4f6f8,
  snowCream: 0xe2e6ec,
  snowShade: 0xc2c9d2,
  noseBlack: 0x1b1c20,
  iceBlue: 0x4dc3f7,
  iceBright: 0xa6e8ff,
  eyeDark: 0x182028,
  eyeRim: 0x3b414a,
  earInner: 0xd9b3ad,
  pawPad: 0x3a3d42,
  claw: 0x26282c,
  harnessCrimson: 0xa82e2b,
  harnessLeather: 0x5c3624,
  harnessDark: 0x3f2316,
  brassBuckle: 0xdba944,
  gum: 0x2e2420,
  palate: 0x6e3a40,
  tongue: 0xad5e66,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Sturdy double-coated sled husky trunk: strong haunches, athletic waist, deep snow-furred chest.
const trunkProfile = axialProfile([
  [-28, 35.0, 4.0, 4.0],
  [-24, 36.6, 8.2, 8.0],
  [-18, 37.4, 10.2, 9.8],
  [-10, 36.6, 9.4, 9.2],
  [-2, 36.2, 9.8, 9.8],
  [6, 36.8, 10.6, 10.8],
  [14, 37.8, 10.8, 11.4],
  [20, 38.6, 9.2, 10.0],
  [24, 38.8, 5.8, 6.6],
]);

// Thick northern furred neck rising proudly from deep chest to wolf-like head.
const neckProfile = axialProfile([
  [13, 37.8, 7.2, 8.0],
  [18, 40.4, 6.8, 7.6],
  [23, 43.8, 6.2, 7.0],
  [28, 47.4, 5.6, 6.2],
  [33, 50.8, 5.2, 5.6],
]);

// Plush wolf-like sled husky skull with clear stop and broad proportional muzzle [0, 47.2, 48].
const headProfile = axialProfile([
  [26, 51.6, 5.2, 5.4],
  [30, 52.6, 6.4, 6.4],
  [34, 52.2, 6.8, 6.8],
  [38, 50.6, 6.0, 6.0],
  [41, 49.0, 4.8, 4.8],
  [45, 47.8, 4.0, 4.0],
  [48, 47.2, 3.2, 3.0],
]);

// Thick sickle-curled husky brush tail rising high above the croup.
const tailProfile = axialProfile([
  [-46, 51.0, 2.2, 2.4],
  [-43, 48.6, 3.2, 3.4],
  [-39, 45.0, 3.8, 4.0],
  [-35, 41.2, 3.6, 3.8],
  [-30, 37.8, 3.2, 3.4],
  [-25, 36.2, 3.0, 3.2],
]);

function shadeBody(x, y, z, v, u) {
  // Padded leather-and-crimson sled harness straps wrapping shoulders, chest, and mid-back
  if (z >= 9 && z <= 13 && v > -0.35) {
    if (z === 9 || z === 13) return PALETTE.harnessLeather;
    return PALETTE.harnessCrimson;
  }
  if (z >= -4 && z <= 0 && v > -0.20) {
    if (v > 0.78 && Math.abs(u) < 0.25) return PALETTE.brassBuckle;
    if (z === -4 || z === 0) return PALETTE.harnessLeather;
    return PALETTE.harnessCrimson;
  }
  // Diagonal side pull-straps connecting shoulder collar to mid-back harness band
  if (z >= 0 && z <= 9 && Math.abs(u) > 0.65 && Math.abs(v - 0.15) < 0.22) {
    return PALETTE.harnessLeather;
  }

  const n = furHash(x, y, z);
  // Crisp snow-white chest, belly, and lower flanks
  if (v < -0.18 || (z >= 16 && v < 0.30)) {
    return v < -0.60 ? PALETTE.snowShade : (n > 0.55 ? PALETTE.snowWhite : PALETTE.snowCream);
  }
  // Cool wolf-grey dorsal coat with darker spine & silvery flank feathering
  if (v > 0.58) return n > 0.55 ? PALETTE.wolfDark : PALETTE.wolfGrey;
  if (v < 0.08) return PALETTE.wolfSilver;
  return n > 0.62 ? PALETTE.wolfSilver : PALETTE.wolfGrey;
}

function shadeNeck(x, y, z, v, u) {
  // Padded crimson-and-leather sled collar band at base of neck
  if (z >= 18 && z <= 22) {
    if (v < -0.65 && Math.abs(u) < 0.25) return PALETTE.brassBuckle;
    return z === 18 || z === 22 ? PALETTE.harnessLeather : PALETTE.harnessCrimson;
  }
  const n = furHash(x, y, z);
  if (v < 0.22) return n > 0.55 ? PALETTE.snowWhite : PALETTE.snowCream;
  return v > 0.60 ? PALETTE.wolfDark : PALETTE.wolfGrey;
}

function shadeHead(x, y, z, v, u) {
  // Glossy black nose pad
  if (z >= 46 && v > -0.20) return PALETTE.noseBlack;
  // Classic snow-white husky muzzle and lower cheeks
  if (z >= 39) {
    if (z <= 43 && Math.abs(u) < 0.26 && v > 0.45) return PALETTE.wolfGrey;
    return furHash(x, y, z) > 0.55 ? PALETTE.snowWhite : PALETTE.snowCream;
  }
  // Crisp white facial mask below eye line + central forehead blaze
  if (v < 0.18 || (Math.abs(u) < 0.20 && v > 0.05 && z >= 34)) {
    return furHash(x, y, z) > 0.55 ? PALETTE.snowWhite : PALETTE.snowCream;
  }
  // Wolf-grey crown cap with darker mask trim
  return furHash(x, y, z) > 0.65 ? PALETTE.wolfDark : PALETTE.wolfGrey;
}

function shadeTail(x, y, z, v) {
  const n = furHash(x, y, z);
  // Plush wolf-grey upper plume with snow-white inner curl & tip
  if (v < -0.15 || z <= -43) {
    return n > 0.5 ? PALETTE.snowWhite : PALETTE.snowCream;
  }
  return v > 0.55 ? PALETTE.wolfDark : PALETTE.wolfGrey;
}

function sculptSnowPaw(draw, cx, cz) {
  // Plush snow-white lower ankle down into broad northern snow-paw flush at y = 0
  draw.rod(
    [
      [cx, 5.4, cz, 2.2],
      [cx, 3.0, cz + 0.5, 2.3],
      [cx, 1.5, cz + 2.2, 2.3],
    ],
    PALETTE.snowWhite,
  );
  // Ground-flush paw pad & toes at y = 0 with dark claws
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 3; dz++) {
      const isClaw = dz === 3 && (dx === -1 || dx === 0 || dx === 1);
      const isPad = dz <= 1 && Math.abs(dx) <= 1;
      draw.point(
        Math.round(cx) + dx,
        0,
        Math.round(cz) + dz,
        isClaw ? PALETTE.claw : (isPad ? PALETTE.pawPad : PALETTE.snowCream),
      );
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 48, 35],
    lip: (z) => Math.round(48.4 - Math.max(0, z - 35) * 0.08),
    tip: 47,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });
  const isOral = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: HUSKY_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  {
    const _lutOrigBone = model.bone.bind(model);
    const _lutPrimary = (bn) => {
      return 'fur';
    };
    const _lutHex = Object.freeze({
      0x6c7480: 'fur',
      0x474e58: 'fur',
      0x9aa3b0: 'fur',
      0xf4f6f8: 'fur',
      0xe2e6ec: 'fur',
      0xc2c9d2: 'fur',
      0x1b1c20: 'skin_living',
      0xd9b3ad: 'skin_living',
      0x3a3d42: 'skin_living',
      0x2e2420: 'skin_living',
      0x6e3a40: 'skin_living',
      0xad5e66: 'skin_living',
      0x26282c: 'plaster',
      0xa82e2b: 'fabric',
      0x5c3624: 'fur',
      0x3f2316: 'fur',
      0xdba944: 'brass',
    });
    const _lutResolve = (bn, rgb, x, y, z, dims, p) => {
      
      return _lutHex[rgb] || p;
    };
    model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _lutOrigBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _lutOrigBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _lutPrimary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let y = 0; y < dy; y++) {
            for (let z = 0; z < dz; z++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * dx * dz;
                const val = cells[idx];
                if (!val) continue;
                const curSlot = val >>> 24;
                if (!curSlot) continue;
                const curKey = g.materialKeys[curSlot - 1];
                if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
                const rgb = val & 0xFFFFFF;
                const mk = _lutResolve(boneName, rgb, x, y, z, dims, curKey || _p);
                if (mk && mk !== curKey) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
      );
      function loft(profile, start, end, shade) {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) point(x, y, z, color);
            }
          }
        }
      }
      draw({ point, clear, rod, loft });
    });
  };
}

  const part = sculptorWithEyeMat(model);

  // 1. Pelvis / Muscular Double-Coated Hindquarters
  part('pelvis', 'root', [0, 36, -15], [-12, 25, -30], [12, 48, 4], (draw) => {
    draw.loft(trunkProfile, -28, 0, shadeBody);
    const [cy, rx, ry] = trunkProfile(0);
    const caps = [[ 1, 0.84 ], [ 2, 0.60 ], [ 3, 0.30 ]];
    for (const [cz, sc] of caps) {
      const crx = Math.max(1, rx * sc);
      const cry = Math.max(1, ry * sc);
      for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
        const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
        for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
          const c = shadeBody(x, y, cz, (y - cy) / cry, x / crx);
          if (c != null) draw.point(x, y, cz, c);
        }
      }
    }
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.6, 36.2, -18.0, 4.4],
          [s * 7.2, 34.0, -18.0, 3.8],
        ],
        PALETTE.wolfSilver,
      );
    }
  });

  // 2. Torso / Deep Furred Chest & Padded Leather-and-Crimson Sled Harness
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 36, -2], [-12, 24, -10], [12, 51, 26], (draw) => {
    draw.loft(trunkProfile, -2, 24, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.wolfGrey);
    // Fluffy snow-white double-coat brisket ruff
    draw.rod(
      [
        [0, 32.5, 16.0, 4.8],
        [0, 35.2, 21.5, 4.8],
        [0, 37.8, 24.0, 4.0],
      ],
      PALETTE.snowWhite,
    );
    // Brass sled-trace pull-ring mounted on top of the crimson back harness band
    draw.rod(
      [
        [-1.8, 47.4, -2.0, 1.0],
        [0, 48.6, -2.0, 1.1],
        [1.8, 47.4, -2.0, 1.0],
      ],
      PALETTE.brassBuckle,
    );
    // Chest X-strap harness buckle in front of brisket
    draw.rod(
      [
        [-5.2, 39.2, 20.8, 1.1],
        [0, 34.8, 24.2, 1.2],
        [5.2, 39.2, 20.8, 1.1],
      ],
      PALETTE.harnessCrimson,
    );
    draw.point(0, 35, 25, PALETTE.brassBuckle);

    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.6, 36.4, 16.0, 4.4],
          [s * 7.2, 34.2, 16.0, 3.8],
        ],
        PALETTE.wolfSilver,
      );
    }
  });

  // 3. Thick Sickle-Curled Northern Brush Tail (`tail_0` -> `tail_1` -> `tail_2`)
  const tail0Plug = loftSocketPlug(trunkProfile, -27, 1, 0.36, 2);
  part('tail_0', 'pelvis', [0, 36, -27], [-5, 32, -37], [5, 46, -23], (draw) => {
    draw.loft(tailProfile, -35, -26, shadeTail);
    tail0Plug.draw(draw.loft, PALETTE.wolfGrey);
  });

  const tail1Plug = loftSocketPlug(tailProfile, -35, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 41, -35], [-5, 37, -48], [5, 56, -31], (draw) => {
    draw.loft(tailProfile, -46, -34, shadeTail);
    tail1Plug.draw(draw.loft, PALETTE.wolfGrey);
  });

  // 4. Lower Neck (`neck_0`) + Sled Harness Collar & Snow-White Ruff
  const neck0Plug = loftSocketPlug(neckProfile, 18, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 40, 18], [-9, 31, 13], [9, 52, 29], (draw) => {
    draw.loft(neckProfile, 17, 26, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.snowWhite);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 26, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 46, 26], [-8, 38, 21], [8, 57, 35], (draw) => {
    draw.loft(neckProfile, 25, 33, shadeNeck);
    neck1Plug.draw(draw.loft, PALETTE.snowWhite);
  });

  // 6. Head: broad wolf-like husky cranium & solid snow-white muzzle, vivid ice-blue eyes
  const headPlug = loftSocketPlug(headProfile, 32, -1, 0.42, 2);
  part('head', 'neck_1', [0, 51, 32], [-9, 43, 25], [9, 60, 50], (draw) => {
    headPlug.draw(draw.loft, PALETTE.wolfGrey);
    draw.loft(headProfile, 28, 48, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.52 || z >= 45)) return shadeHead(x, y, z, v, u);
      return c;
    });
    // Reinforce upper muzzle bridge above palate arch so snout tip stays solid without blocking oral airway
    draw.rod([[0, 50.0, 42.0, 1.6], [0, 48.8, 46.5, 1.6]], PALETTE.snowWhite);
    draw.rod([[-1.0, 48.8, 47.2, 1.2], [1.0, 48.8, 47.2, 1.2]], PALETTE.noseBlack);
    // Sculpt vaulted interior palate arch & open airway strictly behind closed snout
    for (let pz = 38; pz <= 44; pz++) {
      for (let px = -1; px <= 1; px++) {
        draw.clear(px, 47, pz);
        draw.clear(px, 48, pz);
      }
      draw.clear(0, 49, pz);
      draw.clear(0, 50, pz);
      draw.point(0, 51, pz, PALETTE.palate);
      draw.point(-1, 49, pz, PALETTE.palate);
      draw.point(1, 49, pz, PALETTE.palate);
      draw.point(-2, 48, pz, PALETTE.palate);
      draw.point(2, 48, pz, PALETTE.palate);
    }

    // Option B in-place eye socket: clear old pocket & carve 1-voxel dark backing
    for (const _es of [-1, 1]) {
      for (let _ox = 0; _ox <= 1; _ox++) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            if (typeof draw.clear === 'function') draw.clear(_es * (5 + _ox), 51 + _oy, 37 + _oz);
          }
        }
      }
      for (let _oy = 0; _oy <= 1; _oy++) {
        for (let _oz = -1; _oz <= 1; _oz++) {
          draw.point(_es * (5 - 1), 51 + _oy, 37 + _oz, 0x0e0f12, 1);
        }
      }
    }
    // Vivid ice-blue husky eyes ('eye_cornea') & crisp dark rim ('eyelid_skin')
    for (const s of [-1, 1]) {
      for (let z = 36; z <= 39; z++) {
        for (let dx = 5; dx <= 6; dx++) {
          draw.point(s * dx, 53, z, PALETTE.eyeRim, 'eyelid_skin');
          draw.point(s * dx, 54, z, PALETTE.eyeRim, 'eyelid_skin');
          draw.point(s * dx, 50, z, PALETTE.eyeRim, 'eyelid_skin');
        }
      }
      for (let dx = 5; dx <= 6; dx++) {
        draw.point(s * dx, 51, 37, PALETTE.iceBlue, 'eye_cornea');
        draw.point(s * dx, 51, 38, dx === 6 ? PALETTE.eyeDark : PALETTE.iceBlue, 'eye_cornea');
        draw.point(s * dx, 52, 37, PALETTE.iceBright, 'eye_cornea');
        draw.point(s * dx, 52, 38, PALETTE.iceBlue, 'eye_cornea');
      }
    }
  });

  // 7. Articulated Lower Jaw (`jaw`, masked outer edge & solid snow-white chin for LOD1 safety)
  part('jaw', 'head', [0, 48, 35], [-7, 42, 33], [7, 50, 49], (draw) => {
    draw.loft(headProfile, 35, 47, (x, y, z, v, u, depth) => {
      if (y < Math.round(48.4 - Math.max(0, z - 35) * 0.08) && (Math.abs(u) >= 0.66 || z >= 46)) return shadeHead(x, y, z, v, u);
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.52 || z >= 45)) return shadeHead(x, y, z, v, u);
      return c;
    });
    draw.rod([[-1.8, 45.2, 39.0, 1.3], [1.8, 45.2, 39.0, 1.3]], PALETTE.snowWhite);
    // Concave interior tongue trough strictly inside solid snow-white chin & lip walls
    for (let tz = 38; tz <= 43; tz++) {
      for (let tx = -1; tx <= 1; tx++) {
        draw.clear(tx, 46, tz);
        draw.clear(tx, 47, tz);
        draw.clear(tx, 48, tz);
        draw.clear(tx, 49, tz);
      }
      // Solid outer snow-white chin floor underneath (y = 44) & outer lip walls (|x| = 3)
      for (let tx = -2; tx <= 2; tx++) {
        draw.point(tx, 44, tz, PALETTE.snowWhite);
      }
      draw.point(-3, 45, tz, PALETTE.snowWhite);
      draw.point(3, 45, tz, PALETTE.snowWhite);
      draw.point(-3, 46, tz, PALETTE.snowWhite);
      draw.point(3, 46, tz, PALETTE.snowWhite);
      draw.point(-3, 47, tz, PALETTE.snowWhite);
      draw.point(3, 47, tz, PALETTE.snowWhite);
      // Interior tongue trough (y = 45 center -> y = 46 mid -> y = 48 rim)
      draw.point(0, 45, tz, PALETTE.tongue);
      draw.point(-1, 46, tz, PALETTE.tongue);
      draw.point(1, 46, tz, PALETTE.tongue);
      draw.point(-2, 48, tz, PALETTE.tongue);
      draw.point(2, 48, tz, PALETTE.tongue);
    }
  });

  // 8 & 9. Pricked Triangular Husky Ears (`ear_L`, `ear_R`)
  for (const [earName, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -10 : 2;
    const xHi = s < 0 ? -2 : 10;
    part(earName, 'head', [s * 4, 56, 32], [xLo, 53, 29], [xHi, 66, 36], (draw) => {
      // Crisp upright triangular spitz ear
      draw.rod(
        [
          [s * 4.0, 55.4, 32.0, 2.2],
          [s * 5.2, 59.2, 32.0, 1.9],
          [s * 6.0, 62.6, 32.2, 1.4],
          [s * 6.4, 64.6, 32.4, 0.85],
        ],
        PALETTE.wolfDark,
      );
      draw.rod(
        [
          [s * 4.6, 57.6, 33.2, 1.1],
          [s * 5.4, 60.8, 33.2, 0.9],
        ],
        PALETTE.earInner,
      );
    });
  }

  // 10-15. Forelegs: Silver-Grey Upper Shoulder -> Snow-White Lower -> Broad Snow-Paw at y = 0
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 7;
    const cz = 16;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'torso', [cx, 32, cz], [cx - 4, 15, cz - 5], [cx + 4, 38, cz + 5], (draw) => {
      draw.rod(
        [
          [cx - s * 1.1, 35.6, cz, 3.8],
          [cx, 29.8, cz + 0.3, 3.2],
          [cx, 22.8, cz, 2.6],
          [cx, 17.6, cz, 2.3],
        ],
        PALETTE.snowCream,
      );
    });

    part(lowerName, upperName, [cx, 18, cz], [cx - 3, 4, cz - 3], [cx + 3, 20, cz + 3], (draw) => {
      draw.rod(
        [
          [cx, 19.2, cz, 2.4],
          [cx, 13.5, cz, 2.1],
          [cx, 8.2, cz - 0.2, 2.0],
          [cx, 5.2, cz, 2.2],
        ],
        PALETTE.snowWhite,
      );
    });

    part(footName, lowerName, [cx, 4, cz], [cx - 4, 0, cz - 3], [cx + 4, 7, cz + 5], (draw) => {
      sculptSnowPaw(draw, cx, cz);
    });
  }

  // 16-21. Hindlegs: Muscular Haunch -> Angled Hock & Snow-White Lower -> Broad Snow-Paw at y = 0
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 7;
    const hipZ = -18;
    const hockZ = -22;
    const footZ = -19;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'pelvis', [cx, 32, hipZ], [cx - 4, 15, hockZ - 4], [cx + 4, 38, hipZ + 5], (draw) => {
      draw.rod(
        [
          [cx - s * 1.1, 35.6, hipZ, 4.0],
          [cx, 29.8, hipZ - 0.8, 3.4],
          [cx, 22.8, hipZ - 2.4, 2.8],
          [cx, 17.6, hockZ, 2.4],
        ],
        PALETTE.wolfSilver,
      );
    });

    part(lowerName, upperName, [cx, 18, hockZ], [cx - 3, 4, hockZ - 3], [cx + 3, 20, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 19.2, hockZ, 2.5],
          [cx, 13.5, hockZ + 1.2, 2.1],
          [cx, 8.2, footZ + 0.4, 2.0],
          [cx, 5.2, footZ, 2.2],
        ],
        PALETTE.snowWhite,
      );
    });

    part(footName, lowerName, [cx, 4, footZ], [cx - 4, 0, footZ - 3], [cx + 4, 7, footZ + 5], (draw) => {
      sculptSnowPaw(draw, cx, footZ);
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.231, y: 0, z: -0.60 }),
  max: Object.freeze({ x: 0.231, y: 0.82, z: 0.62 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.26,
  height: 0.80,
  center: Object.freeze({ x: 0, y: 0.40, z: 0.05 }),
});

export function createArchetypeMeta() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '灰白雪橇犬',
    nameEn: 'Slate-and-White Husky Sled Dog',
    lore: '北境雪原驿队饲养的双层厚毛灰白雪橇犬，立耳挺拔且耳廓分明，尾卷如镰，遭遇敌袭时会凭借矫健冲刺绕侧佯攻以牵制敌方视线。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'pet', 'companion', 'dog', 'husky', 'sled_dog'],
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.24,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'predator',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.pets.${ASSET_ID}.name`,
  i18nLoreKey: `pack.pets.${ASSET_ID}.lore`,
  name: '灰白雪橇犬',
  nameEn: 'Slate-and-White Husky Sled Dog',
  lore: '北境雪原驿队饲养的双层厚毛灰白雪橇犬，立耳挺拔且耳廓分明，尾卷如镰，遭遇敌袭时会凭借矫健冲刺绕侧佯攻以牵制敌方视线。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'pet',
    'companion',
    'dog',
    'husky',
    'sled_dog',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.24,
    withersHeightM: 0.62,
    crownHeightM: 0.81,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'predator',
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  createInstance,
  createArchetypeMeta,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
