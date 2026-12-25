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
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../core/creature_motion/AnatomyLoft.js';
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
        -0.056,
        0,
        0.0896
      ],
      "max": [
        -0.0336,
        0.0224,
        0.1008
      ]
    },
    "center": [
      -0.0448,
      0.0112,
      0.1008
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
        0.0336,
        0,
        0.0896
      ],
      "max": [
        0.056,
        0.0224,
        0.1008
      ]
    },
    "center": [
      0.0448,
      0.0112,
      0.1008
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
  idle: 'guard',
  bendSign: 1,
  strideHz: 1.65,
  breathHz: 0.45,
  breath: 0.008,
  sway: 0.052,
  counter: 0.068,
  curiosity: 0.26,
  tailLag: 0.44,
  crestLag: 0.22,
  anatomicalPreset: 'canid',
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
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Paw pivot sits at y = 4 voxels (0.0448m); cream paws rest flush at y = 0.
// Head pivot sits at [0, 51, 32]; dark nose tip sits at [0, 48, 49] -> local [0, -3, 17] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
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
  const vs = VOXEL_SIZE;
  const model = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    limits: HOUND_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile,
    availableActions,
  });

  const ochre = 0xd69a45;
  const ochreLight = 0xebb663;
  const ochreDeep = 0x9c6825;
  const cream = 0xf5ebd3;
  const collarRed = 0xb83028;
  const brass = 0xd9b24c;
  const padDark = 0x261f19;

  const prof = anatomicalProfile([
    { z: -29, cy: 38, rx: 5.2, ryTop: 6.8, ryBot: 7.2, ...ANATOMY_STATIONS.muscular_croup },
    { z: -19, cy: 40, rx: 10.6, ryTop: 11.4, ryBot: 12.2, ...ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 39, rx: 10.6, ryTop: 11.2, ryBot: 12.2, ...ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 39, rx: 12.0, ryTop: 13.2, ryBot: 15.2, ...ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 40, rx: 12.0, ryTop: 14.6, ryBot: 15.2, ...ANATOMY_STATIONS.withers_crest },
    { z: 26, cy: 39, rx: 8.2, ryTop: 9.8, ryBot: 10.6, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const shade = (x, y, z, vNorm) => {
    if (vNorm < -0.35 || (z >= 15 && Math.abs(x) <= 3.5)) return { color: cream, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.44, 0.14, 163);
    if (f > 0.24) return { color: ochreLight, mat: 'fur' };
    if (f < -0.24) return { color: ochreDeep, mat: 'fur' };
    return { color: ochre, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(model);
  const HEAD_PIVOT = [0, 50, 28];

  bone('torso', 'root', [0, 39, 0], [-18, 19, -35], [18, 60, 33], ({ loft }) => {
    loft(prof, -29, 26, shade, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 42, 20], [-12, 30, 12], [12, 60, 34], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 42, z: 18, rx: 9.4, ryTop: 10.2, ryBot: 10.4 },
      { x: 0, y: 46, z: 23, rx: 8.4, ryTop: 9.0, ryBot: 8.8 },
      { x: 0, y: 50, z: 28, rx: 7.4, ryTop: 7.6, ryBot: 7.4 },
    ], (x, y, z, vNorm) => {
      if (y >= 41 && y <= 44 && z >= 20 && z <= 27) return { color: collarRed, mat: 'fabric' };
      return { color: vNorm < -0.25 ? cream : ochre, mat: 'fur' };
    }, { capStart: true, capEnd: true });
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = 0; dy <= 2; dy++) point(dx, 37 + dy, 28, brass, 'brass');
    }
  });

  let eyeSocketsOut = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-11, 40, 23], [11, 62, 48], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 50, z: 27, rx: 7.8, ryTop: 7.2, ryBot: 6.8 },
      { x: 0, y: 50, z: 33, rx: 7.6, ryTop: 7.0, ryBot: 6.6 },
      { x: 0, y: 48, z: 39, rx: 4.5, ryTop: 4.0, ryBot: 3.4 },
      { x: 0, y: 47, z: 44, rx: 3.0, ryTop: 2.7, ryBot: 2.3 },
    ], (x, y, z, vNorm) => {
      if (z >= 43) return { color: 0x1c1714, mat: 'hide' };
      if (vNorm < -0.25 && z >= 33) return { color: cream, mat: 'fur' };
      return { color: ochre, mat: 'fur' };
    }, { capStart: true, capEnd: 'dome' });
    const builtSockets = [];
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const ex = s * 4;
      const ey = 51;
      const ez = 37;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          clear(ex + dx, ey + dy, ez + 2);
          clear(ex + dx, ey + dy, ez + 1);
          clear(ex + dx, ey + dy, ez);
        }
      }
      for (let dx = -1; dx <= 1; dx++) {
        point(ex + dx, ey + 1, ez, 0x9c6825, 'eyelid_skin');
        point(ex + dx, ey - 1, ez, 0x9c6825, 'eyelid_skin');
      }
      point(ex + s, ey, ez, 0x9c6825, 'eyelid_skin');
      point(ex - s, ey, ez, 0x5c3618, 'eye_cornea');
      point(ex, ey, ez, 0x0e1014, 'eye_cornea');
      point(ex - s, ey - 1, ez, 0xb07335, 'eye_cornea');
      point(ex, ey - 1, ez, 0x5c3618, 'eye_cornea');
      point(ex, ey + 1, ez, 0xf7fbff, 'eye_cornea');
      builtSockets.push({
        side, bone: 'head',
        center: [+(ex * vs).toFixed(4), +((ey - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        facing: [0, 0, 1],
        bounds: {
          min: [+((ex - 1) * vs).toFixed(4), +((ey - 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - 1 - HEAD_PIVOT[2]) * vs).toFixed(4)],
          max: [+((ex + 1) * vs).toFixed(4), +((ey + 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        },
        voxelSize: vs, pupilShape: 'VerticalSlit', irisHex: '#5c3618', eyelidHex: '#9c6825', nocturnal: false,
      });
    }
    eyeSocketsOut = builtSockets;
  });

  bone('jaw', 'head', [0, 46, 32], [-5, 42, 30], [5, 49, 44], ({ sweep }) => {
    sweep([
      { x: 0, y: 46.8, z: 31, rx: 4.2, ryTop: 1.7, ryBot: 2.0 },
      { x: 0, y: 45.8, z: 38, rx: 2.9, ryTop: 1.3, ryBot: 1.6 },
      { x: 0, y: 45.2, z: 42, rx: 2.1, ryTop: 1.1, ryBot: 1.3 },
    ], () => ({ color: cream, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 5.0, 55, 28], [s < 0 ? -12 : 2, 53, 24], [s < 0 ? -2 : 12, 67, 33], ({ sweep }) => {
      sweep([
        { x: s * 5.0, y: 54, z: 28, rx: 2.3, ryTop: 2.2, ryBot: 2.2 },
        { x: s * 6.4, y: 60, z: 28.5, rx: 2.0, ryTop: 1.7, ryBot: 1.6 },
        { x: s * 7.0, y: 64, z: 29, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y, z) => ({ color: z > 28.8 ? cream : ochreDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  // Cheerful curled sickle tail arched over back!
  bone('tail_0', 'torso', [0, 42, -27], [-7, 40, -44], [7, 68, -22], ({ sweep }) => {
    sweep([
      { x: 0, y: 42, z: -26, rx: 3.0, ryTop: 3.0, ryBot: 3.0 },
      { x: 0, y: 50, z: -34, rx: 3.6, ryTop: 3.4, ryBot: 3.4 },
      { x: 0, y: 58, z: -34, rx: 3.4, ryTop: 3.2, ryBot: 3.2 },
      { x: 0, y: 60, z: -28, rx: 2.2, ryTop: 2.0, ryBot: 2.0 },
    ], (x, y, z) => ({ color: y > 56 ? cream : ochreLight, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 7.4;
    const hx = s * 7.6;
    bone(`leg_F${side}_upper`, 'torso', [fx, 33, 17], [fx - 8, 13, 8], [fx + 8, 45, 26], ({ limb }) => {
      limb([
        { x: fx, y: 41, z: 15, rxLat: 4.5, rxMed: 4.5, rFront: 5.4, rBack: 5.2 },
        { x: fx, y: 27, z: 17, rxLat: 3.9, rxMed: 3.9, rFront: 4.4, rBack: 4.6 },
        { x: fx, y: 14, z: 17, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 3.8 },
      ], (x, y, z, vNorm) => shade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 14, 17], [fx - 7, 5, 10], [fx + 7, 17, 24], ({ limb }) => {
      limb([
        { x: fx, y: 15, z: 17, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 3.8 },
        { x: fx, y: 10, z: 17, rxLat: 3.3, rxMed: 3.3, rFront: 3.4, rBack: 3.6 },
        { x: fx, y: 5, z: 17.5, rxLat: 3.5, rxMed: 3.5, rFront: 3.5, rBack: 3.7 },
      ], () => ({ color: ochreLight, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_F${side}`, `leg_F${side}_lower`, [fx, 5, 17.5], [fx - 7, 0, 10], [fx + 7, 7, 26], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 5; z++) {
          if (x * x / 13 + z * z / 25 <= 1) {
            for (let y = 0; y <= 5; y++) point(fx + x, y, 18 + z, y === 0 ? padDark : cream, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 34, -18], [hx - 9, 13, -33], [hx + 9, 47, -7], ({ limb }) => {
      limb([
        { x: hx, y: 43, z: -17, rxLat: 5.1, rxMed: 5.1, rFront: 6.6, rBack: 6.2 },
        { x: hx, y: 28, z: -21, rxLat: 4.2, rxMed: 4.2, rFront: 5.0, rBack: 5.0 },
        { x: hx, y: 14, z: -22, rxLat: 3.4, rxMed: 3.4, rFront: 3.8, rBack: 4.0 },
      ], (_x, _y, _z, vNorm) => ({ color: vNorm < -0.35 ? cream : ochre, mat: 'fur' }), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 14, -22], [hx - 7, 5, -29], [hx + 7, 17, -14], ({ limb }) => {
      limb([
        { x: hx, y: 15, z: -22, rxLat: 3.4, rxMed: 3.4, rFront: 3.8, rBack: 4.0 },
        { x: hx, y: 10, z: -20.8, rxLat: 3.3, rxMed: 3.3, rFront: 3.4, rBack: 3.6 },
        { x: hx, y: 5, z: -20.0, rxLat: 3.5, rxMed: 3.5, rFront: 3.5, rBack: 3.7 },
      ], () => ({ color: ochreLight, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_B${side}`, `leg_B${side}_lower`, [hx, 5, -20.0], [hx - 7, 0, -28], [hx + 7, 7, -12], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 5; z++) {
          if (x * x / 13 + z * z / 25 <= 1) {
            for (let y = 0; y <= 5; y++) point(hx + x, y, -19 + z, y === 0 ? padDark : cream, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = eyeSocketsOut;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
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
