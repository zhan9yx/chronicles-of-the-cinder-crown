/**
 * @file src/content/packs/pets/p3f_orange_tabby_hearth_cat.js
 * Session 5 Phase 3 (Wave P3F15 / Seat neon04) standalone Creature V3.2 module:
 * `c2_pet_orange_tabby_hearth_cat` (pack_c2_pets_companions).
 *
 * Orange Tabby Hearth Cat (`橘纹虎斑猫`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` supple feline
 *   anatomy: warm marmalade-orange mackerel-striped pelvis & torso with soft
 *   cream chest bib and belly, cozy feline neck wearing a hearth-red ribbon
 *   collar with gleaming brass bell, rounded feline head with darker ginger
 *   forehead M-mark, bright golden-amber eyes, coral-pink nose, pointed ears
 *   (`ear_L`, `ear_R`), articulated `oralSculpt` lower jaw (`oral: mouth.meta`),
 *   and an expressive 4-segment S-curved ringed tail (`tail_0` -> `tail_1` ->
 *   `tail_2` -> `tail_3`).
 * - Nimble 3-segment feline legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) with snow-white mittens grounded flush at y = 0,
 *   wired with `JointConstraints` and `motionFit` (`preset: 'plantigrade'`,
 *   4 paw contacts + `muzzle` anchor) so `graze` brings the snout low toward
 *   the ground.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, loftAnatomical, sculptor } from '../../../core/creature_motion/AnatomyLoft.js';
import { coatFlowRelief } from '../../../core/creature_motion/AnatomicalSections.js';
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
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0075,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f5be32",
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
        -0.04495,
        0.015,
        0.04495
      ],
      "max": [
        -0.02245,
        0.03,
        0.06745
      ]
    },
    "center": [
      -0.0337,
      0.0225,
      0.0562
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0075,
    "pupilShape": "VerticalSlit",
    "irisHex": "#d8a034",
    "eyelidHex": "#8f5526",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d8a034",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03005,
        0.015,
        0.04495
      ],
      "max": [
        0.05255,
        0.03,
        0.06745
      ]
    },
    "center": [
      0.0413,
      0.0225,
      0.0562
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0075,
    "pupilShape": "VerticalSlit",
    "irisHex": "#d8a034",
    "eyelidHex": "#8f5526",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d8a034",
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


export const ASSET_ID = 'c2_pet_orange_tabby_hearth_cat';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0075;

export const eyeProfile = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.45,
  moodTint: Object.freeze([0.95, 0.72, 0.22]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.045, 0.0075, 0.045]),
      max: Object.freeze([-0.0225, 0.0375, 0.0675]),
    }),
    center: Object.freeze([-0.03375, 0.0225, 0.05625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0075,
    pupilShape: 'VerticalSlit',
    irisHex: '#d8a034',
    eyelidHex: '#8f5526',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.03, 0.0075, 0.045]),
      max: Object.freeze([0.0525, 0.0375, 0.0675]),
    }),
    center: Object.freeze([0.04125, 0.0225, 0.05625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0075,
    pupilShape: 'VerticalSlit',
    irisHex: '#d8a034',
    eyelidHex: '#8f5526',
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
  strideHz: 1.62,
  breathHz: 0.50,
  breath: 0.008,
  sway: 0.056,
  counter: 0.068,
  curiosity: 0.28,
  tailLag: 0.52,
  crestLag: 0.22,
  anatomicalPreset: 'canid',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Low',
  windup: 0.24,
  strike: 0.14,
  recovery: 0.3,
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
  'attack_claw_l',
  'attack_claw_r',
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

// Paw pivot sits at y = 4 voxels (0.030m); white mittens rest flush at y = 0.
// Head pivot sits at [0, 41, 22]; pink nose tip sits at [0, 40, 34] -> local [0, -1, 12] vox.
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
      at: Object.freeze([0, -1 * VOXEL_SIZE, 12 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const TABBY_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.26], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.28 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.34, 0.48], ry: [-0.40, 0.40], rz: [-0.22, 0.22], bend: 0.40 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.46], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.40], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.42], ry: [-0.50, 0.50], rz: [-0.26, 0.26], bend: 0.48 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.40, 0.44], ry: [-0.54, 0.54], rz: [-0.28, 0.28], bend: 0.50 }),
});

const PALETTE = Object.freeze({
  tabbyOrange: 0xe68832,
  tabbyGold: 0xf2a64e,
  tabbyStripe: 0xb85418,
  tabbyDeep: 0x8f3c10,
  creamBib: 0xf7eee0,
  creamSoft: 0xe8d7be,
  whiteMitten: 0xfaf7f0,
  nosePink: 0xe28f8c,
  earInner: 0xe6a6a0,
  eyeAmber: 0xeba828,
  eyeGold: 0xffd252,
  eyeDark: 0x1a1410,
  pawPad: 0xd9928c,
  claw: 0xe8dfd2,
  ribbonRed: 0xb82824,
  ribbonDeep: 0x8a1c19,
  bellBrass: 0xe0ae3c,
  bellBright: 0xf7d36b,
  gum: 0x2e2420,
  palate: 0x9c555c,
  tongue: 0xde848a,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Cozy, supple hearth-cat trunk: rounded haunches, flexible back, plush cream-bibbed chest.
const trunkProfile = axialProfile([
  [-24, 28.0, 3.6, 3.6],
  [-20, 29.6, 7.6, 7.6],
  [-14, 30.4, 9.2, 8.8],
  [-6, 29.8, 9.0, 8.8],
  [2, 29.6, 9.2, 9.0],
  [10, 30.2, 9.4, 9.6],
  [16, 31.2, 8.2, 8.6],
  [20, 32.0, 5.4, 5.8],
]);

// Cozy feline neck transitioning smoothly from chest up to rounded skull.
const neckProfile = axialProfile([
  [8, 30.2, 6.4, 6.8],
  [11, 31.4, 6.2, 6.6],
  [15, 34.4, 5.8, 6.2],
  [19, 37.8, 5.4, 5.8],
  [23, 40.6, 5.2, 5.4],
]);

// Compact rounded hearth-cat skull tapering softly to a short feline muzzle & nose at [0, 40, 34].
const headProfile = axialProfile([
  [16, 42.0, 5.0, 5.0],
  [19, 43.2, 6.8, 6.6],
  [23, 43.4, 7.6, 7.0],
  [27, 42.6, 7.2, 6.4],
  [30, 41.2, 5.4, 4.8],
  [32, 40.4, 3.8, 3.4],
  [34, 40.0, 2.2, 2.0],
]);

// Expressive 4-segment S-curved ringed feline tail rising gracefully behind the rump.
const tailProfile = axialProfile([
  [-48, 48.2, 2.0, 2.0],
  [-44, 49.4, 2.4, 2.4],
  [-39, 46.8, 2.6, 2.6],
  [-34, 41.8, 2.6, 2.6],
  [-29, 35.6, 2.7, 2.7],
  [-25, 30.6, 2.8, 2.8],
  [-21, 29.2, 2.8, 2.8],
]);

function shadeTabbyBody(x, y, z, v, u) {
  const n = furHash(x, y, z);
  // Soft cream chest bib & warm hearth belly
  if (v < -0.35 || (z >= 13 && v < 0.25 && Math.abs(u) < 0.65)) {
    return n > 0.5 ? PALETTE.creamBib : PALETTE.creamSoft;
  }
  // Darker dorsal spine stripe & curved ginger mackerel flank stripes
  if (v > 0.72 && Math.abs(u) < 0.24) return PALETTE.tabbyDeep;
  const stripeWave = Math.sin(z * 0.62 + Math.abs(u) * 2.2);
  if (stripeWave > 0.42) return n > 0.65 ? PALETTE.tabbyDeep : PALETTE.tabbyStripe;
  return n > 0.58 ? PALETTE.tabbyGold : PALETTE.tabbyOrange;
}

function shadeNeck(x, y, z, v, u) {
  // Hearth-red silk ribbon collar wrapped snugly around neck
  if (y >= 34 && y <= 37) {
    if (v < -0.68 && Math.abs(u) < 0.24) return PALETTE.bellBrass;
    return y === 34 || y === 37 ? PALETTE.ribbonDeep : PALETTE.ribbonRed;
  }
  if (v < 0.15) return PALETTE.creamBib;
  return shadeTabbyBody(x, y, z, v, u);
}

function shadeHead(x, y, z, v, u) {
  // Cute coral-pink nose pad at compact snout tip
  if (z >= 32 && Math.abs(x) <= 1 && v > -0.15 && v < 0.48) return PALETTE.nosePink;
  // Soft cream whisker pads, chin, and lower muzzle
  if ((z >= 27 && v < 0.14) || v < -0.52) {
    return furHash(x, y, z) > 0.5 ? PALETTE.creamBib : PALETTE.creamSoft;
  }
  // Classic tabby forehead "M" mark above the brow (z = 21..27, v > 0.48)
  if (z >= 21 && z <= 27 && v > 0.48) {
    const au = Math.abs(u);
    if (au < 0.14 || (au > 0.34 && au < 0.52)) return PALETTE.tabbyDeep;
  }
  // Cheek tabby whisker stripes
  if (z >= 21 && z <= 26 && Math.abs(u) > 0.62 && (Math.round(y) % 2 === 0)) {
    return PALETTE.tabbyStripe;
  }
  return furHash(x, y, z) > 0.55 ? PALETTE.tabbyGold : PALETTE.tabbyOrange;
}

function shadeTail(x, y, z) {
  // Soft cream tail tip
  if (z <= -45) return PALETTE.creamBib;
  // Crisp alternating ginger mackerel rings along S-curved tail
  const ring = Math.floor((z + 60) / 3.2) % 2;
  return ring === 0 ? PALETTE.tabbyStripe : PALETTE.tabbyOrange;
}

function sculptFelineMitten(draw, cx, cz) {
  // Crisp white mitten paw resting flush at y = 0
  draw.rod(
    [
      [cx, 4.8, cz, 1.9],
      [cx, 2.6, cz + 0.5, 2.0],
      [cx, 1.4, cz + 2.0, 2.0],
    ],
    PALETTE.whiteMitten,
  );
  // Ground-flush paw pad & toes at y = 0
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 3; dz++) {
      const isPad = dz <= 1 && Math.abs(dx) <= 1;
      const isClaw = dz === 3 && (dx === -1 || dx === 0 || dx === 1);
      draw.point(
        Math.round(cx) + dx,
        0,
        Math.round(cz) + dz,
        isPad ? PALETTE.pawPad : (isClaw ? PALETTE.claw : PALETTE.whiteMitten),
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
    hinge: [0, 39, 24],
    lip: () => 39.2,
    tip: 33,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });
  const isOralInner = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (Math.abs(u) > 0.48 || z >= 31 || z <= 29)) return shadeHead(x, y, z, v, u);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (Math.abs(u) > 0.48 || z >= 31 || z <= 29)) return PALETTE.creamBib;
    return c;
  };

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 24, tip: 32 },
    limits: TABBY_JOINT_LIMITS,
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
      0xe68832: 'fur',
      0xf2a64e: 'fur',
      0xb85418: 'fur',
      0x8f3c10: 'fur',
      0xf7eee0: 'fur',
      0xe8d7be: 'fur',
      0xfaf7f0: 'fur',
      0xe28f8c: 'skin_living',
      0xe6a6a0: 'skin_living',
      0xd9928c: 'skin_living',
      0x2e2420: 'skin_living',
      0x9c555c: 'skin_living',
      0xde848a: 'skin_living',
      0xe8dfd2: 'plaster',
      0xb82824: 'fabric',
      0x8a1c19: 'fabric',
      0xe0ae3c: 'brass',
      0xf7d36b: 'brass',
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
  const ORANGE_RELIEF = (x, y, z) => coatFlowRelief(x, y, z, 0.44, 0.16, 23);
  const ORANGE_LANDMARKS = [
    { mirror: true, x: 5.5, y: 31.0, z: -15, rx: 4.5, ry: 5.5, rz: 7.5, weight: 0.72 },
    { mirror: false, x: 0, y: 35.8, z: -11, rx: 3.0, ry: 2.2, rz: 8.5, weight: 0.36 },
    { mirror: true, x: 5.6, y: 31.0, z: 12, rx: 4.5, ry: 5.5, rz: 7.0, weight: 0.68 },
    { mirror: false, x: 0, y: 36.2, z: 13, rx: 3.2, ry: 2.4, rz: 7.5, weight: 0.42 },
    { mirror: false, x: 0, y: 24.5, z: 14, rx: 4.2, ry: 3.2, rz: 5.5, weight: 0.44 },
  ];
  const part = sculptor(model);

  // 1. Pelvis / Supple Striped Feline Hindquarters
  part('pelvis', 'root', [0, 29, -13], [-12, 18, -26], [12, 42, 2], (draw) => {
    loftAnatomical(draw.point, trunkProfile, -24, 0, shadeTabbyBody, { relief: ORANGE_RELIEF, landmarks: ORANGE_LANDMARKS, maxReliefPad: 2.0 });
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.6, 29.0, -16.0, 3.8],
          [s * 6.0, 27.0, -16.0, 3.2],
        ],
        PALETTE.tabbyOrange,
      );
    }
  });

  // 2. Torso / Mackerel-Striped Barrel & Plush Cream Chest Bib
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 29, -2], [-12, 17, -10], [12, 43, 22], (draw) => {
    loftAnatomical(draw.point, trunkProfile, -2, 20, shadeTabbyBody, { relief: ORANGE_RELIEF, landmarks: ORANGE_LANDMARKS, maxReliefPad: 2.0 });
    torsoPlug.draw(draw.loft, PALETTE.tabbyOrange);
    // Soft cream hearth-cat chest ruff
    draw.rod(
      [
        [0, 26.5, 13.0, 4.0],
        [0, 28.8, 17.5, 4.0],
        [0, 31.2, 19.6, 3.2],
      ],
      PALETTE.creamBib,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.6, 29.2, 14.0, 3.8],
          [s * 6.0, 27.2, 14.0, 3.2],
        ],
        PALETTE.tabbyOrange,
      );
    }
  });

  // 3. Expressive 4-Segment S-Curved Ringed Tail (`tail_0` -> `tail_1` -> `tail_2` -> `tail_3`)
  const tail0Plug = loftSocketPlug(trunkProfile, -23, 1, 0.36, 2);
  part('tail_0', 'pelvis', [0, 30, -23], [-4, 26, -31], [4, 40, -19], (draw) => {
    loftAnatomical(draw.point, tailProfile, -29, -22, shadeTail, { relief: ORANGE_RELIEF, maxReliefPad: 1.0 });
    tail0Plug.draw(draw.loft, PALETTE.tabbyOrange);
  });

  const tail1Plug = loftSocketPlug(tailProfile, -29, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 36, -29], [-4, 32, -37], [4, 46, -26], (draw) => {
    loftAnatomical(draw.point, tailProfile, -35, -28, shadeTail, { relief: ORANGE_RELIEF, maxReliefPad: 1.0 });
    tail1Plug.draw(draw.loft, PALETTE.tabbyStripe);
  });

  const tail2Plug = loftSocketPlug(tailProfile, -35, 1, 0.36, 2);
  part('tail_2', 'tail_1', [0, 43, -35], [-4, 39, -50], [4, 54, -32], (draw) => {
    loftAnatomical(draw.point, tailProfile, -48, -34, shadeTail, { relief: ORANGE_RELIEF, maxReliefPad: 1.0 });
    tail2Plug.draw(draw.loft, PALETTE.tabbyOrange);
  });

  // 4. Cozy Feline Neck (`neck_0`) + Hearth-Red Ribbon Collar & Brass Bell
  const neck0Plug = loftSocketPlug(neckProfile, 15, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 34, 15], [-9, 25, 8], [9, 47, 26], (draw) => {
    loftAnatomical(draw.point, neckProfile, 14, 23, shadeNeck, { relief: ORANGE_RELIEF, maxReliefPad: 1.5 });
    neck0Plug.draw(draw.loft, PALETTE.creamBib);
    // Gleaming round brass bell hanging from front of hearth-red ribbon collar
    draw.rod(
      [
        [0, 33.8, 20.8, 1.3],
        [0, 31.8, 21.6, 1.9],
        [0, 30.4, 21.6, 1.5],
      ],
      PALETTE.bellBrass,
    );
    draw.point(0, 32, 23, PALETTE.bellBright);
  });

  // 5. Head: rounded compact feline skull, M-mark, golden-amber eyes, tucked oral cavity
  const headPlug = loftSocketPlug(headProfile, 22, -1, 0.42, 2);
  sculptMatBone(model, 'head', 'neck_0', [0, 41, 22], [-10, 34, 14], [10, 52, 36], (draw) => {
    // Cheek/jowl housing rod BEFORE headPlug & draw.loft
    draw.rod([[-5.2, 40.2, 23.5, 4.0], [5.2, 40.2, 23.5, 4.0]], PALETTE.tabbyOrange);
    headPlug.draw(draw.loft, PALETTE.tabbyOrange);
    draw.loft(headProfile, 16, 34, shadeUpperHead);

    // Bright golden-amber feline eyes (eye_cornea) with sculpted orbital rims (eyelid_skin)
    for (const s of [-1, 1]) {
      draw.point(s * 6, 45, 28, PALETTE.tabbyStripe, 'eyelid_skin');
      draw.point(s * 5, 45, 29, PALETTE.tabbyStripe, 'eyelid_skin');
      draw.point(s * 4, 45, 30, PALETTE.tabbyStripe, 'eyelid_skin');
      draw.point(s * 6, 42, 28, PALETTE.tabbyOrange, 'eyelid_skin');
      draw.point(s * 5, 42, 29, PALETTE.tabbyOrange, 'eyelid_skin');
      draw.point(s * 4, 42, 30, PALETTE.tabbyOrange, 'eyelid_skin');
      draw.point(s * 6, 43, 28, PALETTE.eyeAmber, 'eye_cornea');
      draw.point(s * 6, 44, 28, PALETTE.eyeGold, 'eye_cornea');
      draw.point(s * 5, 43, 29, PALETTE.eyeDark, 'eye_cornea');
      draw.point(s * 5, 44, 29, PALETTE.eyeDark, 'eye_cornea');
      draw.point(s * 4, 43, 30, PALETTE.eyeAmber, 'eye_cornea');
      draw.point(s * 4, 44, 30, PALETTE.eyeGold, 'eye_cornea');
    }
    // Internal throat bulkhead & vaulted palate roof strictly inside feline skull
    for (let z = 22; z <= 24; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = 37; y <= 42; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 36, z, PALETTE.creamBib);
      }
      for (const sx of [-4, 4]) {
        for (let y = 36; y <= 41; y++) draw.point(sx, y, z, PALETTE.creamBib);
      }
    }
    for (let z = 26; z <= 29; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 40 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 37; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, PALETTE.palate);
      }
    }
    for (let z = 30; z <= 32; z++) draw.clear(0, 39, z);
    // Crisp pink button nose tip
    draw.point(0, 40, 34, PALETTE.nosePink);
    draw.point(-1, 41, 33, PALETTE.nosePink);
    draw.point(0, 41, 33, PALETTE.nosePink);
    draw.point(1, 41, 33, PALETTE.nosePink);
  });

  // 6. Articulated Lower Jaw (`jaw`, OralSculpt)
  sculptMatBone(model, 'jaw', 'head', [0, 39, 24], [-7, 35, 22], [7, 42, 34], (draw) => {
    draw.loft(headProfile, 24, 33, shadeLowerJaw);
    for (let z = 26; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) draw.point(x, 35, z, PALETTE.creamBib);
    }
    for (let z = 26; z <= 29; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 39 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 39; y++) draw.clear(x, y, z);
        draw.point(x, floorY, z, ax === 2 ? PALETTE.creamBib : PALETTE.tongue);
        if (ax === 2) {
          for (let y = 36; y < floorY; y++) draw.point(x, y, z, PALETTE.creamBib);
        }
      }
    }
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 36, 30, PALETTE.creamBib);
      draw.point(x, 37, 30, PALETTE.creamBib);
    }
    for (let z = 31; z <= 32; z++) {
      for (let x = -1; x <= 1; x++) draw.point(x, 38, z, PALETTE.creamBib);
    }
  });

  // 7 & 8. Pointed Alert Feline Ears (`ear_L`, `ear_R`)
  for (const [earName, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -10 : 2;
    const xHi = s < 0 ? -2 : 10;
    part(earName, 'head', [s * 4.5, 48, 22], [xLo, 45, 19], [xHi, 58, 26], (draw) => {
      draw.rod(
        [
          [s * 4.2, 47.4, 22.0, 2.2],
          [s * 5.2, 51.0, 22.0, 1.9],
          [s * 6.0, 54.2, 22.2, 1.4],
          [s * 6.4, 56.4, 22.4, 0.9],
        ],
        PALETTE.tabbyOrange,
      );
      draw.rod(
        [
          [s * 4.6, 49.4, 23.2, 1.1],
          [s * 5.4, 52.4, 23.2, 0.9],
        ],
        PALETTE.earInner,
      );
      draw.point(s * 6, 57, 22, PALETTE.tabbyStripe);
    });
  }

  // 9-14. Forelegs: Tabby-Striped Upper Arm -> White Mitten Lower & Paw at y = 0
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 6;
    const cz = 14;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'torso', [cx, 25, cz], [cx - 4, 12, cz - 4], [cx + 4, 31, cz + 4], (draw) => {
      draw.rod(
        [
          [cx - s * 1.0, 28.4, cz, 3.2],
          [cx, 23.2, cz + 0.3, 2.7],
          [cx, 17.6, cz, 2.2],
          [cx, 13.8, cz, 2.0],
        ],
        PALETTE.tabbyOrange,
      );
    });

    part(lowerName, upperName, [cx, 14, cz], [cx - 3, 4, cz - 3], [cx + 3, 16, cz + 3], (draw) => {
      draw.rod(
        [
          [cx, 15.2, cz, 2.1],
          [cx, 10.2, cz, 1.9],
          [cx, 5.4, cz, 1.9],
        ],
        PALETTE.tabbyGold,
      );
      // White mitten cuff above paw
      draw.rod(
        [
          [cx, 7.2, cz, 1.95],
          [cx, 4.8, cz, 1.95],
        ],
        PALETTE.whiteMitten,
      );
    });

    part(footName, lowerName, [cx, 4, cz], [cx - 4, 0, cz - 3], [cx + 4, 6, cz + 5], (draw) => {
      sculptFelineMitten(draw, cx, cz);
    });
  }

  // 15-20. Hindlegs: Supple Tabby Haunch -> Angled Hock & White Mitten Paw at y = 0
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 6;
    const hipZ = -16;
    const hockZ = -19;
    const footZ = -17;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'pelvis', [cx, 25, hipZ], [cx - 4, 12, hockZ - 4], [cx + 4, 31, hipZ + 4], (draw) => {
      draw.rod(
        [
          [cx - s * 1.0, 28.4, hipZ, 3.4],
          [cx, 23.2, hipZ - 0.6, 2.9],
          [cx, 17.6, hipZ - 2.0, 2.3],
          [cx, 13.8, hockZ, 2.1],
        ],
        PALETTE.tabbyOrange,
      );
    });

    part(lowerName, upperName, [cx, 14, hockZ], [cx - 3, 4, hockZ - 3], [cx + 3, 16, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 15.2, hockZ, 2.2],
          [cx, 10.2, hockZ + 1.0, 1.9],
          [cx, 5.4, footZ, 1.9],
        ],
        PALETTE.tabbyGold,
      );
      draw.rod(
        [
          [cx, 7.2, footZ, 1.95],
          [cx, 4.8, footZ, 1.95],
        ],
        PALETTE.whiteMitten,
      );
    });

    part(footName, lowerName, [cx, 4, footZ], [cx - 4, 0, footZ - 3], [cx + 4, 6, footZ + 5], (draw) => {
      sculptFelineMitten(draw, cx, footZ);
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
  min: Object.freeze({ x: -0.11, y: 0, z: -0.38 }),
  max: Object.freeze({ x: 0.11, y: 0.42, z: 0.36 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.14,
  height: 0.42,
  center: Object.freeze({ x: 0, y: 0.21, z: -0.01 }),
});

export function createArchetypeMeta() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '橘纹虎斑猫',
    nameEn: 'Orange Tabby Cat',
    lore: '喜爱守在面包坊与旅舍壁炉边的圆润橘纹虎斑猫，背脊至长尾布满深浅相间的琥珀虎斑条纹，性情亲人慵懒，亦是护粮捕鼠的好手。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'pet', 'companion', 'cat', 'tabby', 'hearth_cat'],
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.54,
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
  name: '橘纹虎斑猫',
  nameEn: 'Orange Tabby Cat',
  lore: '喜爱守在面包坊与旅舍壁炉边的圆润橘纹虎斑猫，背脊至长尾布满深浅相间的琥珀虎斑条纹，性情亲人慵懒，亦是护粮捕鼠的好手。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'pet',
    'companion',
    'cat',
    'tabby',
    'hearth_cat',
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
    sizeTier: 'small_fauna',
    bodySizeM: 0.54,
    withersHeightM: 0.31,
    crownHeightM: 0.42,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'predator',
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
