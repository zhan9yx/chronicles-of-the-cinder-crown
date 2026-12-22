/**
 * @file src/content/packs/pets/p3f_courtyard_yellow_hound.js
 * Session 5 Phase 3 (Wave P3F16 / Seat neon04) standalone Creature V3.2 module:
 * `c5_pet_courtyard_yellow_hound` (pack_c2_pets_companions).
 *
 * Courtyard Yellow Hound (`黄犬`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` sturdy short-coated
 *   village watch-hound anatomy: warm ochre-gold dorsal coat with lighter
 *   cream chest and belly, alert two-stage neck (`neck_0` -> `neck_1`) wearing
 *   a crimson-leather collar with gleaming brass ring, loyal hound skull with
 *   subtle dark muzzle shading, warm brown eyes, alert semi-folded ears
 *   (`ear_L`, `ear_R`), articulated `oralSculpt` lower jaw (`oral: mouth.meta`),
 *   and a lively curled sickle tail (`tail_0` -> `tail_1` -> `tail_2`).
 * - Nimble 3-segment canine legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) with lighter cream paws grounded flush at y = 0,
 *   wired with `JointConstraints` and `motionFit` (`preset: 'plantigrade'`,
 *   4 paw contacts + `muzzle` anchor) so `graze` brings the snout low toward
 *   the ground.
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
  voxelSizeMeters: 0.0112,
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
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b434",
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
        -0.0672,
        0,
        0.0448
      ],
      "max": [
        -0.0448,
        0.0448,
        0.0784
      ]
    },
    "center": [
      -0.056,
      0.0224,
      0.0616
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0112,
    "pupilShape": "Round",
    "irisHex": "#f2b434",
    "eyelidHex": "#9b6d34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.056,
        0,
        0.0448
      ],
      "max": [
        0.0784,
        0.0448,
        0.0784
      ]
    },
    "center": [
      0.0672,
      0.0224,
      0.0616
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0112,
    "pupilShape": "Round",
    "irisHex": "#f2b434",
    "eyelidHex": "#9b6d34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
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


export const ASSET_ID = 'c5_pet_courtyard_yellow_hound';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0112;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.28,
  moodTint: Object.freeze([0.58, 0.36, 0.16]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0672, 0, 0.0448]),
      max: Object.freeze([-0.0448, 0.0448, 0.0784]),
    }),
    center: Object.freeze([-0.056, 0.0224, 0.0616]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0112,
    pupilShape: 'Round',
    irisHex: '#8a5628',
    eyelidHex: '#9b6d34',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.056, 0, 0.0448]),
      max: Object.freeze([0.0784, 0.0448, 0.0784]),
    }),
    center: Object.freeze([0.0672, 0.0224, 0.0616]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0112,
    pupilShape: 'Round',
    irisHex: '#8a5628',
    eyelidHex: '#9b6d34',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.65,
  breathHz: 0.45,
  breath: 0.008,
  sway: 0.052,
  counter: 0.068,
  curiosity: 0.26,
  tailLag: 0.44,
  crestLag: 0.22,
  anatomicalPreset: 'canid',
  bendSign: 1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Low',
  windup: 0.28,
  strike: 0.16,
  recovery: 0.34,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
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

// Paw pivot sits at y = 4 voxels (0.0448m); cream paws rest flush at y = 0.
// Head pivot sits at [0, 51, 32]; dark nose tip sits at [0, 48, 49] -> local [0, -3, 17] vox.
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
      at: Object.freeze([0, -3 * VOXEL_SIZE, 17 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const HOUND_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.26 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.34, 0.50], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.34, 0.46], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.44], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.36, 0.40], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.48 }),
});

const PALETTE = Object.freeze({
  ochreMain: 0xd99b44,
  ochreWarm: 0xe6af5a,
  ochreDeep: 0xb57628,
  ochreSpine: 0x9c601e,
  creamBelly: 0xf4e8d2,
  creamSoft: 0xe6d4b5,
  muzzleDark: 0x5c4330,
  noseBlack: 0x1b1614,
  eyeBrown: 0x5c361a,
  eyeDark: 0x1a1410,
  sclera: 0xf6f0e4,
  earInner: 0xdca898,
  pawPad: 0x453a32,
  claw: 0x2b231e,
  collarCrimson: 0xa82a24,
  collarDark: 0x781c18,
  brassRing: 0xdba944,
  brassBright: 0xf5cd68,
  gum: 0x2e2420,
  palate: 0x995056,
  tongue: 0xd87c82,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Sturdy, athletic short-coated village watch hound trunk.
const trunkProfile = axialProfile([
  [-28, 34.6, 3.8, 3.8],
  [-24, 36.2, 7.8, 7.6],
  [-18, 37.0, 9.6, 9.2],
  [-10, 36.2, 8.8, 8.6],
  [-2, 35.8, 9.0, 9.0],
  [6, 36.4, 9.8, 10.0],
  [14, 37.4, 10.0, 10.4],
  [20, 38.2, 8.6, 9.2],
  [24, 38.4, 5.4, 6.2],
]);

// Alert, sturdy canine neck wearing crimson-leather collar and brass ring.
const neckProfile = axialProfile([
  [13, 37.4, 6.8, 7.4],
  [18, 40.0, 6.4, 7.0],
  [23, 43.6, 5.8, 6.4],
  [28, 47.4, 5.4, 5.8],
  [33, 50.8, 5.0, 5.4],
]);

// Loyal village hound skull with natural sturdy medium-length muzzle & black nose at [0, 48, 49].
const headProfile = axialProfile([
  [26, 51.8, 5.2, 5.2],
  [30, 53.0, 6.8, 6.8],
  [34, 52.8, 7.2, 6.8],
  [38, 51.0, 6.2, 5.6],
  [41, 49.4, 4.8, 4.4],
  [44, 48.6, 4.2, 3.8],
  [47, 48.2, 3.4, 3.2],
  [49, 48.0, 2.2, 2.2],
]);

// Lively sickle-curled yellow hound tail curving briskly upward over the rump.
const tailProfile = axialProfile([
  [-45, 50.4, 2.0, 2.2],
  [-42, 48.2, 2.8, 3.0],
  [-38, 44.6, 3.2, 3.4],
  [-34, 40.6, 3.2, 3.4],
  [-29, 37.2, 3.0, 3.2],
  [-25, 35.8, 2.8, 3.0],
]);

function shadeBody(x, y, z, v) {
  const n = furHash(x, y, z);
  // Lighter cream chest bib and belly
  if (v < -0.32 || (z >= 16 && v < 0.22)) {
    return n > 0.55 ? PALETTE.creamBelly : PALETTE.creamSoft;
  }
  // Subtle deeper ochre dorsal saddle along spine
  if (v > 0.62) return n > 0.55 ? PALETTE.ochreSpine : PALETTE.ochreDeep;
  return n > 0.58 ? PALETTE.ochreWarm : PALETTE.ochreMain;
}

function shadeNeck(x, y, z, v, u) {
  // Crimson-leather watch-hound collar around mid-neck
  if (z >= 21 && z <= 24) {
    if (v < -0.68 && Math.abs(u) < 0.24) return PALETTE.brassRing;
    return z === 21 || z === 24 ? PALETTE.collarDark : PALETTE.collarCrimson;
  }
  const n = furHash(x, y, z);
  if (v < -0.15) return n > 0.55 ? PALETTE.creamBelly : PALETTE.creamSoft;
  return v > 0.62 ? PALETTE.ochreDeep : PALETTE.ochreMain;
}

function shadeHead(x, y, z, v, u) {
  // Glossy black canine nose pad at snout tip
  if (z >= 47 && Math.abs(x) <= 2 && v > -0.20) return PALETTE.noseBlack;
  // Subtle dark-umber muzzle shading forward of the eyes
  if (z >= 41 && v > -0.15) {
    return furHash(x, y, z) > 0.65 ? PALETTE.ochreSpine : PALETTE.muzzleDark;
  }
  // Soft cream cheeks and chin under the muzzle
  if (v < -0.26 || (z >= 32 && z <= 40 && v < 0.05 && Math.abs(u) > 0.42)) {
    return furHash(x, y, z) > 0.55 ? PALETTE.creamBelly : PALETTE.creamSoft;
  }
  // Warm tan-gold brow & crown
  return furHash(x, y, z) > 0.58 ? PALETTE.ochreWarm : PALETTE.ochreMain;
}

function shadeTail(x, y, z, v) {
  const n = furHash(x, y, z);
  // Lighter cream underside & tip on lively curled tail
  if (v < -0.20 || z <= -43) return n > 0.5 ? PALETTE.creamBelly : PALETTE.creamSoft;
  return v > 0.55 ? PALETTE.ochreDeep : PALETTE.ochreMain;
}

function sculptHoundPaw(draw, cx, cz) {
  // Cream-socked ankle down into nimble padded paw flush at y = 0
  draw.rod(
    [
      [cx, 5.4, cz, 2.0],
      [cx, 3.0, cz + 0.5, 2.1],
      [cx, 1.5, cz + 2.2, 2.1],
    ],
    PALETTE.creamBelly,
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
        isClaw ? PALETTE.claw : (isPad ? PALETTE.pawPad : PALETTE.creamSoft),
      );
    }
  }
}


/* Option B in-place recessed eye socket sculptor (LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xOuter = s * ex;
  const xInner = s * Math.max(1, ex - 1);
  const xBack = s * Math.max(0, ex - 2);
  // 1. Clear outer eye recess 1 voxel inward
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      draw.point(xBack, ey + dy, ez + dz, backHex);
    }
  }
  // 3. Layered eye_cornea (ID 30) 2x2x3 block for crisp LOD0 & LOD1 survival
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const col = (dy === 1 && dz === 1) ? glintHex : (dy === 0 && dz === 0) ? pupilHex : irisHex;
      draw.point(xInner, ey + dy, ez + dz, col, 'eye_cornea');
      draw.point(xOuter, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    draw.point(xOuter, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptMatBone(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const point = (x, y, z, color, matKey) => (
      matKey === undefined ? g.set(x - a, y - b, z - c, color) : g.set(x - a, y - b, z - c, color, matKey)
    );
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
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
    draw({ point, clear, rod, loft, grid: g });
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 47, 36],
    lip: (z) => Math.round(47.2 - Math.max(0, z - 36) * 0.08),
    tip: 48,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });
  const isOralInner = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (Math.abs(u) > 0.38 || z >= 45 || z <= 41)) return shadeHead(x, y, z, v, u);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (Math.abs(u) > 0.38 || z >= 45 || z <= 41)) return shadeHead(x, y, z, v, u);
    return c;
  };

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: HOUND_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  const part = sculptor(model);

  // 1. Pelvis / Sturdy Ochre Hindquarters
  part('pelvis', 'root', [0, 36, -15], [-11, 25, -30], [11, 47, 2], (draw) => {
    draw.loft(trunkProfile, -28, 0, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.2, 36.0, -18.0, 4.2],
          [s * 7.0, 33.8, -18.0, 3.6],
        ],
        PALETTE.ochreMain,
      );
    }
  });

  // 2. Torso / Short-Coated Ribcage & Cream Chest Bib
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 36, -2], [-11, 24, -10], [11, 49, 26], (draw) => {
    draw.loft(trunkProfile, -2, 24, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.ochreDeep);
    // Warm cream chest brisket
    draw.rod(
      [
        [0, 32.0, 15.0, 4.2],
        [0, 34.8, 20.5, 4.2],
        [0, 37.2, 23.0, 3.4],
      ],
      PALETTE.creamBelly,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.2, 36.2, 16.0, 4.2],
          [s * 7.0, 34.0, 16.0, 3.6],
        ],
        PALETTE.ochreMain,
      );
    }
  });

  // 3. Lively Curled Sickle Tail (`tail_0` -> `tail_1` -> `tail_2`)
  const tail0Plug = loftSocketPlug(trunkProfile, -27, 1, 0.36, 2);
  part('tail_0', 'pelvis', [0, 36, -27], [-5, 32, -36], [5, 45, -23], (draw) => {
    draw.loft(tailProfile, -34, -26, shadeTail);
    tail0Plug.draw(draw.loft, PALETTE.ochreMain);
  });

  const tail1Plug = loftSocketPlug(tailProfile, -34, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 41, -34], [-5, 37, -47], [5, 55, -30], (draw) => {
    draw.loft(tailProfile, -45, -33, shadeTail);
    tail1Plug.draw(draw.loft, PALETTE.ochreDeep);
  });

  // 4. Lower Neck (`neck_0`) + Crimson-Leather Collar & Gleaming Brass Ring
  const neck0Plug = loftSocketPlug(neckProfile, 18, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 40, 18], [-8, 30, 13], [8, 52, 29], (draw) => {
    draw.loft(neckProfile, 17, 26, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.ochreMain);
    // Brass ring & courtyard tag hanging from front of crimson-leather collar
    draw.rod(
      [
        [0, 37.2, 24.5, 1.3],
        [0, 35.0, 25.4, 2.0],
        [0, 33.4, 25.4, 1.5],
      ],
      PALETTE.brassRing,
    );
    draw.point(0, 35, 27, PALETTE.brassBright);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 26, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 46, 26], [-7, 38, 21], [7, 57, 35], (draw) => {
    draw.loft(neckProfile, 25, 33, shadeNeck);
    neck1Plug.draw(draw.loft, PALETTE.ochreMain);
  });

  // 6. Head: sturdy hound skull, dark-shaded muzzle, warm brown eyes, tucked oral cavity
  const headPlug = loftSocketPlug(headProfile, 32, -1, 0.42, 2);
  sculptMatBone(model, 'head', 'neck_1', [0, 51, 32], [-10, 43, 24], [10, 62, 51], (draw) => {
    // Cheek/jowl housing rod BEFORE headPlug & draw.loft
    draw.rod([[-5.6, 48.8, 34.0, 4.2], [5.6, 48.8, 34.0, 4.2]], PALETTE.ochreMain);
    headPlug.draw(draw.loft, PALETTE.ochreMain);
    draw.loft(headProfile, 26, 49, shadeUpperHead);

    // Loyal warm dark-brown eyes (eye_cornea) with sculpted orbital rims (eyelid_skin)
    for (const s of [-1, 1]) {
      draw.point(s * 6, 54, 36, PALETTE.ochreDeep, 'eyelid_skin');
      draw.point(s * 6, 54, 37, PALETTE.ochreDeep, 'eyelid_skin');
      draw.point(s * 5, 53, 38, PALETTE.ochreDeep, 'eyelid_skin');
      draw.point(s * 6, 51, 36, PALETTE.ochreMain, 'eyelid_skin');
      draw.point(s * 6, 51, 37, PALETTE.ochreMain, 'eyelid_skin');
      draw.point(s * 5, 51, 38, PALETTE.ochreMain, 'eyelid_skin');
      draw.point(s * 6, 52, 36, PALETTE.eyeBrown, 'eye_cornea');
      draw.point(s * 6, 52, 37, PALETTE.eyeDark, 'eye_cornea');
      draw.point(s * 6, 53, 36, PALETTE.sclera, 'eye_cornea');
      draw.point(s * 6, 53, 37, PALETTE.eyeBrown, 'eye_cornea');
      draw.point(s * 5, 52, 38, PALETTE.eyeDark, 'eye_cornea');
    }
    // Interior sealed throat back-wall strictly inside skull contour (z <= back)
    for (let tx = -2; tx <= 2; tx++) {
      for (let ty = 45; ty <= 49; ty++) {
        draw.point(tx, ty, 35, mouth.meta.throat);
        draw.point(tx, ty, 36, mouth.meta.throat);
      }
    }
    // Glossy black canine nose pad
    for (let dx = -1; dx <= 1; dx++) {
      draw.point(dx, 48, 49, PALETTE.noseBlack);
      draw.point(dx, 49, 48, PALETTE.noseBlack);
    }
  });

  // 7. Articulated Lower Jaw (`jaw`, OralSculpt)
  sculptMatBone(model, 'jaw', 'head', [0, 47, 36], [-7, 43, 34], [7, 50, 49], (draw) => {
    draw.loft(headProfile, 36, 48, shadeLowerJaw);
    // Concave interior tongue trough strictly inside solid cream/ochre chin & lip walls
    for (let tz = 39; tz <= 43; tz++) {
      for (let tx = -1; tx <= 1; tx++) {
        draw.clear(tx, 46, tz);
        draw.clear(tx, 47, tz);
        draw.clear(tx, 48, tz);
      }
      // Solid outer chin floor underneath (y = 44) & outer lip walls (|x| = 3)
      for (let tx = -2; tx <= 2; tx++) {
        draw.point(tx, 44, tz, PALETTE.creamSoft);
      }
      draw.point(-3, 45, tz, PALETTE.creamSoft);
      draw.point(3, 45, tz, PALETTE.creamSoft);
      draw.point(-3, 46, tz, PALETTE.creamSoft);
      draw.point(3, 46, tz, PALETTE.creamSoft);
      draw.point(-3, 47, tz, PALETTE.ochreMain);
      draw.point(3, 47, tz, PALETTE.ochreMain);
      // Interior tongue trough (y = 45 center -> y = 46 mid -> y = 48 rim)
      draw.point(0, 45, tz, PALETTE.tongue);
      draw.point(-1, 46, tz, PALETTE.tongue);
      draw.point(1, 46, tz, PALETTE.tongue);
      draw.point(-2, 48, tz, PALETTE.tongue);
      draw.point(2, 48, tz, PALETTE.tongue);
    }
  });

  // 8 & 9. Alert Semi-Folded Watch-Hound Ears (`ear_L`, `ear_R`)
  for (const [earName, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -12 : 2;
    const xHi = s < 0 ? -2 : 12;
    part(earName, 'head', [s * 5, 56, 32], [xLo, 52, 28], [xHi, 66, 39], (draw) => {
      // Alert rising ear base
      draw.rod(
        [
          [s * 4.6, 55.6, 32.0, 2.0],
          [s * 6.4, 59.6, 32.0, 1.9],
          [s * 7.8, 62.8, 32.8, 1.6],
        ],
        PALETTE.ochreDeep,
      );
      // Semi-folded expressive forward tip
      draw.rod(
        [
          [s * 7.8, 62.8, 32.8, 1.5],
          [s * 9.0, 62.0, 35.2, 1.3],
          [s * 9.5, 59.8, 37.2, 0.95],
        ],
        PALETTE.ochreSpine,
      );
      draw.rod(
        [
          [s * 5.8, 58.4, 33.2, 1.0],
          [s * 7.0, 61.0, 33.6, 0.9],
        ],
        PALETTE.earInner,
      );
    });
  }

  // 10-15. Forelegs: Tan-Gold Upper Arm -> Cream Lower & Nimble Paw at y = 0
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 7;
    const cz = 16;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'torso', [cx, 32, cz], [cx - 4, 15, cz - 5], [cx + 4, 38, cz + 5], (draw) => {
      draw.rod(
        [
          [cx - s * 1.1, 35.4, cz, 3.6],
          [cx, 29.8, cz + 0.3, 3.0],
          [cx, 22.8, cz, 2.4],
          [cx, 17.6, cz, 2.2],
        ],
        PALETTE.ochreMain,
      );
    });

    part(lowerName, upperName, [cx, 18, cz], [cx - 3, 4, cz - 3], [cx + 3, 20, cz + 3], (draw) => {
      draw.rod(
        [
          [cx, 19.2, cz, 2.3],
          [cx, 13.5, cz, 2.0],
          [cx, 8.2, cz - 0.2, 1.9],
          [cx, 5.2, cz, 2.0],
        ],
        PALETTE.creamSoft,
      );
    });

    part(footName, lowerName, [cx, 4, cz], [cx - 4, 0, cz - 3], [cx + 4, 7, cz + 5], (draw) => {
      sculptHoundPaw(draw, cx, cz);
    });
  }

  // 16-21. Hindlegs: Tan-Gold Haunch -> Angled Hock & Cream Lower -> Nimble Paw at y = 0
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
          [cx - s * 1.1, 35.4, hipZ, 3.8],
          [cx, 29.8, hipZ - 0.8, 3.2],
          [cx, 22.8, hipZ - 2.4, 2.6],
          [cx, 17.6, hockZ, 2.3],
        ],
        PALETTE.ochreMain,
      );
    });

    part(lowerName, upperName, [cx, 18, hockZ], [cx - 3, 4, hockZ - 3], [cx + 3, 20, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 19.2, hockZ, 2.4],
          [cx, 13.5, hockZ + 1.2, 2.0],
          [cx, 8.2, footZ + 0.4, 1.9],
          [cx, 5.2, footZ, 2.0],
        ],
        PALETTE.creamSoft,
      );
    });

    part(footName, lowerName, [cx, 4, footZ], [cx - 4, 0, footZ - 3], [cx + 4, 7, footZ + 5], (draw) => {
      sculptHoundPaw(draw, cx, footZ);
    });
  }

  const handle = model.complete();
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
  min: Object.freeze({ x: -0.209, y: 0, z: -0.52 }),
  max: Object.freeze({ x: 0.209, y: 0.722, z: 0.67 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.24,
  height: 0.72,
  center: Object.freeze({ x: 0, y: 0.36, z: 0.05 }),
});

export function createArchetypeMeta() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '黄犬',
    nameEn: 'Courtyard Yellow Hound',
    lore: '农家院落与村镇铺面最忠诚朴实的短毛黄犬，一身暖赭黄皮毛配浅白胸腹与卷翘镰刀尾，颈戴编织皮圈与铜牌，看家护院机警无比。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'pet', 'companion', 'dog', 'hound', 'village_watch'],
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.06,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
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
  name: '黄犬',
  nameEn: 'Courtyard Yellow Hound',
  lore: '农家院落与村镇铺面最忠诚朴实的短毛黄犬，一身暖赭黄皮毛配浅白胸腹与卷翘镰刀尾，颈戴编织皮圈与铜牌，看家护院机警无比。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'pet',
    'companion',
    'dog',
    'hound',
    'village_watch',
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
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.06,
    withersHeightM: 0.55,
    crownHeightM: 0.72,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    plainNamingVerified: true,
    animateStates: availableActions,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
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
