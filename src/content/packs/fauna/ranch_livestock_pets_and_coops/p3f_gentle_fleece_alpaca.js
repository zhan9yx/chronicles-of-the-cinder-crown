/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_gentle_fleece_alpaca.js
 * Session 5 Phase 3 (Wave P3F09 / Seat neon04) standalone Creature V3.2 module:
 * `c8_rnch_gentle_fleece_alpaca` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Gentle Cloud-Fleece Alpaca:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` camelid anatomy:
 *   soft layered cream-and-oatmeal fleece pelvis & torso, tall upright-angled
 *   woolly two-stage neck (`neck_0` -> `neck_1`), plush cloud topknot crown,
 *   tall spear-shaped upright ears (`ear_L`, `ear_R`), gentle tan-and-cream
 *   snout with articulated `oralSculpt` jaw and cleft upper lip, and fluffy
 *   short curved tail (`tail_0` -> `tail_1`).
 * - Woven crimson-and-gold picnic blanket saddle pad draped over the back and
 *   matching knitted neck scarf with golden tassel at the brisket.
 * - Slender 3-segment camelid legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) with padded two-toed feet grounded flush at y = 0,
 *   `JointConstraints`, and `motionFit` (`preset: 'ungulate'`, `muzzle` anchor)
 *   so `graze` lowers the long neck and snout toward the ground.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.08,
        -0.016,
        0.144
      ],
      "max": [
        -0.048,
        0.064,
        0.192
      ]
    },
    "center": [
      -0.064,
      0.016,
      0.168
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#8e7d6c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.064,
        -0.016,
        0.144
      ],
      "max": [
        0.096,
        0.064,
        0.192
      ]
    },
    "center": [
      0.08,
      0.016,
      0.168
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#8e7d6c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


export const ASSET_ID = 'c8_rnch_gentle_fleece_alpaca';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.016;

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.28, 0.20, 0.14]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, -0.016, 0.144]),
      max: Object.freeze([-0.048, 0.064, 0.192]),
    }),
    center: Object.freeze([-0.064, 0.016, 0.168]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'HorizontalRect',
    irisHex: 0x483222,
    eyelidHex: 0x8e7d6c,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.064, -0.016, 0.144]),
      max: Object.freeze([0.096, 0.064, 0.192]),
    }),
    center: Object.freeze([0.08, 0.016, 0.168]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'HorizontalRect',
    irisHex: 0x483222,
    eyelidHex: 0x8e7d6c,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.56,
  breathHz: 0.38,
  breath: 0.008,
  sway: 0.052,
  counter: 0.064,
  curiosity: 0.22,
  tailLag: 0.42,
  crestLag: 0.20,
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Low',
  windup: 0.38,
  strike: 0.19,
  recovery: 0.44,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Padded two-toed foot pivot sits at y = 6 voxels (0.096m); sole rests flush at y = 0.
// Head pivot sits at [0, 74, 30]; snout tip sits at [0, 65, 55] -> local [0, -9, 25] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -9 * VOXEL_SIZE, 25 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const ALPACA_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.16, 0.16], bend: 0.24 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.56], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.44 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.36, 0.54], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.44], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.38], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.42 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.36, 0.40], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.44 }),
});

const PALETTE = Object.freeze({
  fleeceCream: 0xf4ead8,
  fleeceBright: 0xfaf3e6,
  fleeceOatmeal: 0xe6d4bc,
  fleeceApricot: 0xdcb892,
  fleeceShade: 0xb89672,
  faceTan: 0xc8a482,
  faceLight: 0xdec0a0,
  faceShade: 0x9f7e60,
  noseDark: 0x4b3830,
  nostril: 0x261c18,
  earInner: 0xd9aca0,
  eyeDark: 0x1a1512,
  eyeRim: 0x624838,
  sclera: 0xf5efe2,
  hoofDark: 0x3b322b,
  padDark: 0x4e433a,
  scarfRed: 0xb84234,
  scarfDeep: 0x8f2e24,
  goldTassel: 0xdca944,
  goldDeep: 0xb4842b,
  blanketStripe: 0x3a6a5e,
  gum: 0x2e2420,
  palate: 0x925056,
  tongue: 0xc9787e,
});

function woolHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Soft, plush woolly camelid trunk: rounded rump, full fleece barrel, cozy brisket.
const trunkProfile = axialProfile([
  [-29, 44.0, 4.2, 4.4],
  [-25, 45.4, 8.8, 8.8],
  [-19, 46.2, 12.2, 11.8],
  [-12, 45.8, 13.0, 12.4],
  [-4, 45.2, 12.8, 12.2],
  [4, 45.4, 13.0, 12.4],
  [12, 46.2, 12.6, 12.2],
  [18, 47.0, 10.6, 10.8],
  [23, 47.6, 7.6, 8.0],
  [26, 48.0, 4.4, 4.8],
]);

// Characteristic tall, proud upright-angled woolly alpaca neck.
const neckProfile = axialProfile([
  [11, 47.6, 7.2, 7.6],
  [15, 50.8, 6.8, 7.2],
  [19, 55.6, 6.4, 6.8],
  [23, 61.2, 6.0, 6.4],
  [26, 66.8, 5.6, 6.0],
  [29, 71.8, 5.4, 5.8],
  [32, 75.4, 5.2, 5.4],
]);

// Gentle camelid skull with plush woolly forehead and tapered soft-tan snout.
const headProfile = axialProfile([
  [24, 76.6, 4.4, 4.6],
  [28, 76.8, 5.8, 6.0],
  [32, 75.8, 6.6, 6.8],
  [36, 74.0, 6.2, 6.4],
  [40, 71.8, 5.4, 5.8],
  [44, 69.6, 4.6, 5.2],
  [48, 67.6, 4.0, 4.6],
  [51, 66.0, 3.4, 3.8],
  [54, 64.6, 2.8, 3.0],
  [56, 63.8, 2.0, 2.2],
]);

// Short fluffy downward-curving alpaca tail (-Z from rounded rump).
const tailProfile = axialProfile([
  [-36, 35.4, 2.2, 2.4],
  [-34, 38.2, 3.2, 3.4],
  [-31, 41.4, 3.8, 3.8],
  [-28, 43.8, 3.8, 3.8],
  [-23, 44.8, 3.6, 3.6],
]);

function shadeWool(x, y, z, v) {
  const tuft = woolHash(Math.round(x * 0.5), Math.round(y * 0.5), Math.round(z * 0.5));
  const fine = woolHash(x, y, z);
  if (v < -0.55) {
    return tuft > 0.45 ? PALETTE.fleeceShade : PALETTE.fleeceApricot;
  }
  if (v > 0.55) {
    return fine > 0.42 ? PALETTE.fleeceBright : PALETTE.fleeceCream;
  }
  if (tuft > 0.62) return PALETTE.fleeceApricot;
  if (tuft > 0.30) return PALETTE.fleeceOatmeal;
  return fine > 0.55 ? PALETTE.fleeceCream : PALETTE.fleeceBright;
}

function shadeBody(x, y, z, v, u) {
  // Woven Andean crimson-and-gold picnic blanket saddle pad draped across back
  if (z >= -9 && z <= 9 && v > -0.10) {
    if (z === -9 || z === 9 || (v > -0.10 && v < 0.02)) {
      return ((Math.floor(x) + Math.floor(z)) & 1) === 0 ? PALETTE.goldTassel : PALETTE.goldDeep;
    }
    if (Math.abs(z) <= 1) {
      return PALETTE.goldTassel;
    }
    if (Math.abs(z) === 5) {
      return ((Math.floor(x) + Math.floor(y)) & 1) === 0 ? PALETTE.blanketStripe : PALETTE.fleeceCream;
    }
    return Math.abs(u) > 0.72 && v < 0.25 ? PALETTE.scarfDeep : PALETTE.scarfRed;
  }
  return shadeWool(x, y, z, v);
}

function shadeNeck(x, y, z, v, u) {
  // Cozy knitted crimson neck scarf wrapped cleanly around lower neck base
  if (y >= 50 && y <= 55 && z <= 23) {
    if (y === 50 || y === 55) {
      return ((Math.floor(x) + Math.floor(z)) & 1) === 0 ? PALETTE.goldTassel : PALETTE.scarfDeep;
    }
    if (y === 52 && Math.abs(u) < 0.55) {
      return PALETTE.goldTassel;
    }
    return Math.abs(u) > 0.68 ? PALETTE.scarfDeep : PALETTE.scarfRed;
  }
  return shadeWool(x, y, z, v);
}

function shadeHead(x, y, z, v, u) {
  // Soft dark nose pad and cleft upper lip at snout tip
  if (z >= 53) {
    if (Math.abs(u) < 0.14 && v < 0.15 && v > -0.45) return PALETTE.nostril;
    if (v > -0.25 && v < 0.55 && Math.abs(u) < 0.55) return PALETTE.noseDark;
    return PALETTE.faceShade;
  }
  // Gentle bare tan muzzle forward of the woolly cheeks
  if (z >= 41) {
    if (v < -0.45) return PALETTE.faceShade;
    if (v > 0.45 && Math.abs(u) < 0.42) return PALETTE.faceLight;
    return woolHash(x, y, z) > 0.65 ? PALETTE.faceLight : PALETTE.faceTan;
  }
  // Fluffy cloud topknot and woolly cheeks on cranium
  if (z < 37 || v > 0.35) {
    return shadeWool(x, y, z, v);
  }
  return PALETTE.faceLight;
}

function shadeTail(x, y, z, v) {
  const h = woolHash(Math.round(x * 0.5), Math.round(y * 0.5), Math.round(z * 0.5));
  if (v < -0.30) return PALETTE.fleeceShade;
  return h > 0.55 ? PALETTE.fleeceApricot : PALETTE.fleeceCream;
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
    for (let by = 2; by <= 3; by += 1) {
      draw.point(xOuter, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
      draw.point(xInner, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
    }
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

function sculptCamelidFoot(draw, cx, cz) {
  // Pastern collar connecting cleanly down from lower cannon
  draw.rod(
    [
      [cx, 8.2, cz, 2.2],
      [cx, 5.2, cz + 0.4, 2.3],
      [cx, 3.0, cz + 1.0, 2.4],
    ],
    PALETTE.faceTan,
  );
  // Two-toed padded camelid toes flush at y = 0 with dark curved toenails
  for (const toeS of [-1, 1]) {
    draw.rod(
      [
        [cx + toeS * 0.85, 3.4, cz + 0.2, 1.4],
        [cx + toeS * 1.35, 1.8, cz + 2.0, 1.4],
        [cx + toeS * 1.45, 1.2, cz + 3.4, 1.1],
      ],
      PALETTE.padDark,
    );
    draw.rod(
      [
        [cx + toeS * 1.35, 1.0, cz + 2.6, 1.05],
        [cx + toeS * 1.45, 0.9, cz + 3.9, 0.95],
      ],
      PALETTE.hoofDark,
    );
    // Ground-flush cushioned sole pad at y = 0
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        draw.point(
          Math.round(cx + toeS * 1.2) + dx,
          0,
          Math.round(cz) + dz,
          dz >= 2 ? PALETTE.hoofDark : PALETTE.padDark,
        );
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 72, 34],
    lip: (z) => Math.round(72.0 - Math.max(0, z - 34) * 0.42),
    tip: 54,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: ALPACA_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  const part = sculptor(model);

  // 1. Pelvis / Hindquarters (rounded woolly rump + rear picnic blanket edge)
  part('pelvis', 'root', [0, 44, -14], [-15, 32, -31], [15, 60, 2], (draw) => {
    draw.loft(trunkProfile, -29, 0, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 6.5, 44.5, -17.0, 5.2],
          [s * 8.5, 42.5, -17.0, 4.4],
        ],
        PALETTE.fleeceCream,
      );
      // Plush flank fleece puffs
      draw.rod(
        [
          [s * 10.5, 46.0, -21.0, 3.6],
          [s * 11.2, 44.0, -13.0, 3.8],
        ],
        PALETTE.fleeceOatmeal,
      );
    }
  });

  // 2. Torso / Ribcage, Brisket, Woven Crimson-and-Gold Picnic Blanket
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.26, 2);
  part('torso', 'pelvis', [0, 44, -2], [-15, 31, -12], [15, 61, 28], (draw) => {
    draw.loft(trunkProfile, -2, 26, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.fleeceApricot);

    // Plush woolly brisket and shoulder fleece tufts
    draw.rod(
      [
        [0, 44.5, 20.5, 5.2],
        [0, 46.5, 24.0, 4.2],
      ],
      PALETTE.fleeceBright,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 6.5, 44.5, 15.0, 5.2],
          [s * 8.2, 42.5, 15.0, 4.4],
        ],
        PALETTE.fleeceCream,
      );
      // Woven crimson belly strap under picnic blanket
      draw.rod(
        [
          [s * 11.4, 41.0, 0, 1.2],
          [s * 8.0, 33.8, 0, 1.2],
          [0, 32.8, 0, 1.2],
        ],
        PALETTE.scarfDeep,
      );
    }
  });

  // 3. Fluffy Short Curved Tail (`tail_0` -> `tail_1`)
  const tail0Plug = loftSocketPlug(trunkProfile, -27, 1, 0.38, 2);
  part('tail_0', 'pelvis', [0, 44, -27], [-6, 37, -34], [6, 49, -22], (draw) => {
    draw.loft(tailProfile, -32, -26, shadeTail);
    tail0Plug.draw(draw.loft, PALETTE.fleeceCream);
  });

  const tail1Plug = loftSocketPlug(tailProfile, -32, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 40, -32], [-5, 32, -38], [5, 44, -28], (draw) => {
    draw.loft(tailProfile, -36, -31, shadeTail);
    tail1Plug.draw(draw.loft, PALETTE.fleeceApricot);
  });

  // 4. Lower Upright Woolly Neck (`neck_0`) + Cozy Crimson Scarf & Golden Tassel
  const neck0Plug = loftSocketPlug(neckProfile, 16, -1, 0.38, 2);
  part('neck_0', 'torso', [0, 51, 16], [-10, 43, 10], [10, 67, 29], (draw) => {
    draw.loft(neckProfile, 15, 25, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.fleeceCream);
    // Hanging scarf tail & golden tassel at front brisket
    draw.rod(
      [
        [0, 51.5, 23.2, 2.0],
        [0, 48.0, 24.4, 1.8],
        [0, 45.2, 24.8, 1.5],
      ],
      PALETTE.scarfRed,
    );
    draw.rod(
      [
        [0, 45.2, 24.8, 1.6],
        [0, 43.4, 25.0, 1.3],
      ],
      PALETTE.goldTassel,
    );
  });

  // 5. Upper Upright Woolly Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 24, -1, 0.38, 2);
  part('neck_1', 'neck_0', [0, 62, 24], [-9, 55, 18], [9, 79, 34], (draw) => {
    draw.loft(neckProfile, 23, 32, shadeWool);
    neck1Plug.draw(draw.loft, PALETTE.fleeceOatmeal);
    // Soft woolly throat ruff puffs
    draw.rod(
      [
        [0, 64.0, 29.2, 3.0],
        [0, 70.0, 31.8, 2.8],
      ],
      PALETTE.fleeceBright,
    );
  });

  // 6. Head: cheek housing before loft (OralSculpt zero-leak rule), cloud topknot, gentle eyes
  const headPlug = loftSocketPlug(headProfile, 30, -1, 0.44, 2);
  sculptMatBone(model, 'head', 'neck_1', [0, 74, 30], [-10, 62, 23], [10, 86, 57], (draw) => {
    // Cheek/jowl housing rod BEFORE headPlug & draw.loft(..., mouth.upper)
    draw.rod([[-5.6, 72.5, 32.0, 4.2], [5.6, 72.5, 32.0, 4.2]], PALETTE.fleeceOatmeal);
    headPlug.draw(draw.loft, PALETTE.fleeceCream);
    draw.loft(headProfile, 26, 56, mouth.upper);

    // Adorable plush cloud-fleece topknot crown tuft on forehead
    draw.rod(
      [
        [-2.8, 80.2, 31.5, 3.6],
        [0, 82.0, 33.5, 4.2],
        [2.8, 80.2, 31.5, 3.6],
      ],
      PALETTE.fleeceBright,
    );
    draw.rod(
      [
        [0, 80.5, 36.8, 3.2],
        [0, 78.6, 39.2, 2.4],
      ],
      PALETTE.fleeceCream,
    );

    // Gentle glossy dark eyes tucked flush onto skull contour (x = +/-5, backed at x = +/-4, y = 73..75, z = 39..41)
    for (const s of [-1, 1]) {
      // Dark orbital backing socket inside skull wall
      for (let z = 39; z <= 41; z += 1) {
        for (let y = 73; y <= 75; y += 1) {
          draw.point(s * 4, y, z, PALETTE.eyeRim, 'eyelid_skin');
        }
      }
      // Glossy dark eye cornea + front-upper specular catchlight flush on orbital curve
      draw.point(s * 5, 73, 39, PALETTE.eyeDark, 'eye_cornea');
      draw.point(s * 5, 73, 40, PALETTE.eyeDark, 'eye_cornea');
      draw.point(s * 5, 73, 41, PALETTE.eyeDark, 'eye_cornea');
      draw.point(s * 5, 74, 39, PALETTE.eyeDark, 'eye_cornea');
      draw.point(s * 5, 74, 40, PALETTE.eyeDark, 'eye_cornea');
      draw.point(s * 5, 74, 41, PALETTE.sclera, 'eye_cornea');
      // Soft upper eyelid rim seated on orbital arch
      draw.point(s * 5, 75, 39, PALETTE.eyeRim, 'eyelid_skin');
      draw.point(s * 5, 75, 40, PALETTE.eyeRim, 'eyelid_skin');
      draw.point(s * 5, 75, 41, PALETTE.eyeRim, 'eyelid_skin');
    }
  
    for (const s of [-1, 1]) {
      carveOptionBEyeSocket(draw, {
        s, ex: 5, ey: 74, ez: 40,
        irisHex: 0x483222, pupilHex: 0x141010,
        glintHex: 0xf8fbff, eyelidHex: 0x8e7d6c,
      });
    }
  });

  // 7. Articulated Lower Jaw (`jaw`, OralSculpt)
  part('jaw', 'head', [0, 72, 34], [-8, 60, 30], [8, 76, 55], (draw) => {
    draw.loft(headProfile, 33, 55, mouth.lower);
  });

  // 8 & 9. Tall Spear-Shaped Upright Alpaca Ears (`ear_L`, `ear_R`)
  for (const [earName, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -11 : 2;
    const xHi = s < 0 ? -2 : 11;
    part(earName, 'head', [s * 5, 80, 29], [xLo, 77, 25], [xHi, 92, 33], (draw) => {
      draw.rod(
        [
          [s * 4.5, 79.4, 29.0, 2.2],
          [s * 6.0, 83.2, 28.8, 2.1],
          [s * 7.2, 87.0, 29.0, 1.7],
          [s * 7.4, 90.2, 29.6, 1.0],
        ],
        PALETTE.fleeceCream,
      );
      draw.rod(
        [
          [s * 5.6, 81.5, 30.1, 1.1],
          [s * 6.6, 85.4, 30.1, 1.0],
          [s * 7.0, 88.2, 30.2, 0.7],
        ],
        PALETTE.earInner,
      );
      draw.point(s * 7, 91, 30, PALETTE.fleeceApricot);
    });
  }

  // 10-15. Forelegs: Woolly Upper Shoulder -> Slender Cannon (y >= 6) -> Padded Two-Toed Foot (y = 0)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 8;
    const cz = 15;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 38, cz], [cx - 5, 19, cz - 6], [cx + 5, 45, cz + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.2, 42.5, cz, 4.6],
          [cx, 36.5, cz + 0.3, 4.2],
          [cx, 28.5, cz, 3.2],
          [cx, 21.8, cz, 2.6],
        ],
        PALETTE.fleeceCream,
      );
    });

    part(lowerName, upperName, [cx, 22, cz], [cx - 4, 6, cz - 4], [cx + 4, 25, cz + 4], (draw) => {
      draw.rod(
        [
          [cx, 23.8, cz, 2.6],
          [cx, 18.0, cz, 2.2],
          [cx, 12.0, cz - 0.2, 2.0],
          [cx, 7.6, cz, 2.1],
        ],
        PALETTE.fleeceOatmeal,
      );
    });

    part(hoofName, lowerName, [cx, 6, cz], [cx - 4, 0, cz - 4], [cx + 4, 10, cz + 6], (draw) => {
      sculptCamelidFoot(draw, cx, cz);
    });
  }

  // 16-21. Hindlegs: Woolly Thigh -> Angled Hock & Slender Cannon (y >= 6) -> Padded Two-Toed Foot (y = 0)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 8;
    const hipZ = -17;
    const hockZ = -20;
    const hoofZ = -18;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 38, hipZ], [cx - 5, 19, hockZ - 5], [cx + 5, 45, hipZ + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.2, 42.5, hipZ, 4.8],
          [cx, 36.5, hipZ - 0.5, 4.4],
          [cx, 28.5, hipZ - 1.8, 3.4],
          [cx, 21.8, hockZ, 2.7],
        ],
        PALETTE.fleeceCream,
      );
    });

    part(lowerName, upperName, [cx, 22, hockZ], [cx - 4, 6, hockZ - 4], [cx + 4, 25, hoofZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 23.8, hockZ, 2.7],
          [cx, 18.0, hockZ + 0.6, 2.2],
          [cx, 12.0, hoofZ + 0.2, 2.0],
          [cx, 7.6, hoofZ, 2.1],
        ],
        PALETTE.fleeceOatmeal,
      );
    });

    part(hoofName, lowerName, [cx, 6, hoofZ], [cx - 4, 0, hoofZ - 4], [cx + 4, 10, hoofZ + 6], (draw) => {
      sculptCamelidFoot(draw, cx, hoofZ);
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
  min: Object.freeze({ x: -0.26, y: 0, z: -0.62 }),
  max: Object.freeze({ x: 0.26, y: 1.48, z: 0.92 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.34,
  height: 1.46,
  center: Object.freeze({ x: 0, y: 0.73, z: 0.04 }),
});

export function createArchetypeMeta() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '温顺绒羊驼',
    nameEn: 'Gentle Cloud-Fleece Alpaca',
    lore: '长颈披满蓬松奶杏色细绒，喜食高山干草与胡萝卜片，性情乖巧亲人，同行时能帮背轻便野餐篮。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'pet', 'companion', 'ranch', 'alpaca', 'fleece', 'slow_life'],
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.42,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.fauna.ranch_livestock_pets_and_coops.${ASSET_ID}.name`,
  i18nLoreKey: `pack.fauna.ranch_livestock_pets_and_coops.${ASSET_ID}.lore`,
  name: '温顺绒羊驼',
  nameEn: 'Gentle Cloud-Fleece Alpaca',
  lore: '长颈披满蓬松奶杏色细绒，喜食高山干草与胡萝卜片，性情乖巧亲人，同行时能帮背轻便野餐篮。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'pet',
    'companion',
    'ranch',
    'alpaca',
    'fleece',
    'slow_life',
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
    eyeProfile,
    intelligenceTier,
    emergentActions,
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.42,
    withersHeightM: 0.94,
    crownHeightM: 1.46,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    plainNamingVerified: true,
    animateStates: availableActions,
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
