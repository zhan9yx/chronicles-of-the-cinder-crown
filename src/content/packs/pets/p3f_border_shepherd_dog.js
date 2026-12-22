/**
 * @file src/content/packs/pets/p3f_border_shepherd_dog.js
 * Session 5 Phase 3 (Wave P3F13 / Seat neon04) standalone Creature V3.2 module:
 * `c2_pet_border_shepherd_dog` (pack_c2_pets_companions).
 *
 * Black-and-White Border Shepherd Dog (`黑白边境牧羊犬`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` athletic herding
 *   canine anatomy: deep-chested sleek trunk with tucked waist, crisp
 *   jet-black saddle and snow-white ruff/bib/blaze/socks markings, alert
 *   two-stage neck (`neck_0` -> `neck_1`) wearing a stitched leather collar
 *   with gleaming brass bell medallion, sculpted canine skull with warm
 *   amber-brown eyes, semi-pricked folded-tip ears (`ear_L`, `ear_R`),
 *   articulated `oralSculpt` jaw (`oral: mouth.meta`), and sweeping feathered
 *   white-tipped plumed tail (`tail_0` -> `tail_1` -> `tail_2`).
 * - Nimble 3-segment canine legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) with snow-white socks and padded paws grounded flush
 *   at y = 0, wired with `JointConstraints` and `motionFit` (`preset:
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
  voxelSizeMeters: 0.011,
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
        -0.066,
        -0.011,
        0.044
      ],
      "max": [
        -0.044,
        0.044,
        0.088
      ]
    },
    "center": [
      -0.055,
      0.011,
      0.066
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b434",
    "eyelidHex": "#222024",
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
        0.055,
        -0.011,
        0.044
      ],
      "max": [
        0.077,
        0.044,
        0.088
      ]
    },
    "center": [
      0.066,
      0.011,
      0.066
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b434",
    "eyelidHex": "#222024",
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


export const ASSET_ID = 'c2_pet_border_shepherd_dog';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.011;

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
      min: Object.freeze([-0.066, -0.011, 0.044]),
      max: Object.freeze([-0.044, 0.044, 0.088]),
    }),
    center: Object.freeze([-0.055, 0.011, 0.066]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'VerticalSlit',
    irisHex: '#c97b2e',
    eyelidHex: '#222024',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.055, -0.011, 0.044]),
      max: Object.freeze([0.077, 0.044, 0.088]),
    }),
    center: Object.freeze([0.066, 0.011, 0.066]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'VerticalSlit',
    irisHex: '#c97b2e',
    eyelidHex: '#222024',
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
  strideHz: 1.58,
  breathHz: 0.46,
  breath: 0.008,
  sway: 0.052,
  counter: 0.072,
  curiosity: 0.28,
  tailLag: 0.48,
  crestLag: 0.24,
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

// Paw pivot sits at y = 4 voxels (0.044m); padded canine paws rest flush at y = 0.
// Head pivot sits at [0, 51, 32]; wet black nose tip sits at [0, 40, 56] -> local [0, -11, 24] vox.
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

const COLLIE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.26 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.34, 0.50], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.34, 0.46], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.44], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.56], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.40], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.42], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.48 }),
});

const PALETTE = Object.freeze({
  coatBlack: 0x1e2024,
  coatCharcoal: 0x2e3138,
  coatWhite: 0xf4f2ec,
  coatCream: 0xe3dfd5,
  coatShade: 0xc9c4b8,
  noseBlack: 0x151314,
  eyeAmber: 0xf2b434,
  eyeDark: 0x1a1512,
  sclera: 0xf7f5ee,
  earInner: 0xd9a8a0,
  pawPad: 0x3b3532,
  claw: 0x24201e,
  collarLeather: 0x8c2e22,
  collarDark: 0x621e16,
  bellBrass: 0xdba944,
  bellBright: 0xf2c866,
  gum: 0x2e2420,
  palate: 0x6e3a40,
  tongue: 0xad5e66,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Athletic border collie trunk: muscular haunches, tucked waist, deep feathered chest.
const trunkProfile = axialProfile([
  [-28, 34.4, 3.6, 3.6],
  [-24, 36.0, 7.6, 7.4],
  [-18, 36.8, 9.4, 9.0],
  [-10, 36.0, 8.6, 8.4],
  [-2, 35.6, 8.8, 8.8],
  [6, 36.2, 9.6, 9.8],
  [14, 37.2, 9.8, 10.4],
  [20, 38.0, 8.4, 9.2],
  [24, 38.4, 5.4, 6.2],
]);

// Proud alert canine neck wrapped in snow-white ruff and stitched leather collar.
const neckProfile = axialProfile([
  [13, 37.2, 6.6, 7.4],
  [18, 40.0, 6.2, 7.0],
  [23, 43.6, 5.6, 6.4],
  [28, 47.4, 5.2, 5.8],
  [33, 50.8, 5.0, 5.4],
]);

// Balanced border collie skull with clear forehead stop and fuller proportional muzzle [0, 47.2, 48].
const headProfile = axialProfile([
  [26, 51.6, 5.0, 5.2],
  [30, 52.6, 6.2, 6.2],
  [34, 52.2, 6.6, 6.6],
  [38, 50.6, 5.8, 5.8],
  [41, 49.0, 4.6, 4.6],
  [45, 47.8, 3.8, 3.8],
  [48, 47.2, 3.0, 3.0],
]);

// Sweeping feathered border collie brush tail curving gently back and up at the white tip.
const tailProfile = axialProfile([
  [-51, 32.8, 2.0, 2.2],
  [-47, 30.8, 3.0, 3.2],
  [-42, 29.8, 3.4, 3.6],
  [-36, 30.8, 3.2, 3.4],
  [-30, 33.4, 2.8, 3.0],
  [-25, 35.0, 2.6, 2.8],
]);

function shadeBody(x, y, z, v) {
  const n = furHash(x, y, z);
  // Crisp snow-white chest bib & feathered ruff wrapping front brisket
  if (z >= 13 && v < 0.35) {
    return n > 0.55 ? PALETTE.coatWhite : PALETTE.coatCream;
  }
  // White underside belly trim
  if (v < -0.58) {
    return n > 0.5 ? PALETTE.coatWhite : PALETTE.coatShade;
  }
  // Jet-black border collie saddle & flanks with subtle charcoal sheen
  return n > 0.72 ? PALETTE.coatCharcoal : PALETTE.coatBlack;
}

function shadeNeck(x, y, z, v, u) {
  // Stitched chestnut-red leather companion collar around mid-neck
  if (z >= 21 && z <= 24) {
    if (z === 21 || z === 24) return PALETTE.collarDark;
    if (v < -0.70 && Math.abs(u) < 0.22) return PALETTE.bellBrass;
    return PALETTE.collarLeather;
  }
  // Signature full snow-white border collie neck ruff
  if (z <= 28 || v < 0.25) {
    return furHash(x, y, z) > 0.55 ? PALETTE.coatWhite : PALETTE.coatCream;
  }
  return furHash(x, y, z) > 0.7 ? PALETTE.coatCharcoal : PALETTE.coatBlack;
}

function shadeHead(x, y, z, v, u) {
  // Glossy black wet canine nose pad at snout tip
  if (z >= 46 && v > -0.20) return PALETTE.noseBlack;
  // Crisp snow-white central forehead blaze running down nose bridge to muzzle
  if (Math.abs(u) < 0.24 && v > 0.08) {
    return PALETTE.coatWhite;
  }
  // Snow-white lower muzzle & chin cheeks
  if (z >= 39 && v < 0.15) {
    return furHash(x, y, z) > 0.55 ? PALETTE.coatWhite : PALETTE.coatCream;
  }
  // Jet-black border collie facial mask over eyes & crown
  return furHash(x, y, z) > 0.72 ? PALETTE.coatCharcoal : PALETTE.coatBlack;
}

function shadeTail(x, y, z, v) {
  // Iconic snow-white border collie tail tip & light feathering on underside
  if (z <= -45) return furHash(x, y, z) > 0.5 ? PALETTE.coatWhite : PALETTE.coatCream;
  if (v < -0.42 && z < -35) return PALETTE.coatCream;
  return furHash(x, y, z) > 0.7 ? PALETTE.coatCharcoal : PALETTE.coatBlack;
}

function sculptCaninePaw(draw, cx, cz) {
  // Snow-white sock ankle down into nimble cushioned canine paw flush at y = 0
  draw.rod(
    [
      [cx, 5.4, cz, 2.0],
      [cx, 3.0, cz + 0.5, 2.1],
      [cx, 1.5, cz + 2.2, 2.1],
    ],
    PALETTE.coatWhite,
  );
  // Ground-flush paw pad & toes at y = 0 with tiny dark claws at front
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 3; dz++) {
      const isClaw = dz === 3 && (dx === -1 || dx === 0 || dx === 1);
      const isPad = dz <= 1 && Math.abs(dx) <= 1;
      draw.point(
        Math.round(cx) + dx,
        0,
        Math.round(cz) + dz,
        isClaw ? PALETTE.claw : (isPad ? PALETTE.pawPad : PALETTE.coatCream),
      );
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 46, 35],
    lip: (z) => Math.round(47.8 - Math.max(0, z - 35) * 0.14),
    tip: 47,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });
  const isOral = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: COLLIE_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });

function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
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

  // 1. Pelvis / Sleek Muscular Hindquarters
  part('pelvis', 'root', [0, 36, -15], [-11, 25, -30], [11, 47, 2], (draw) => {
    draw.loft(trunkProfile, -28, 0, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.2, 36.0, -18.0, 4.2],
          [s * 7.0, 33.8, -18.0, 3.6],
        ],
        PALETTE.coatBlack,
      );
    }
  });

  // 2. Torso / Deep Feathered Chest, Tucked Waist & White Ruff Bib
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 36, -2], [-11, 24, -10], [11, 49, 26], (draw) => {
    draw.loft(trunkProfile, -2, 24, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.coatBlack);
    // Fluffy snow-white feathered chest bib
    draw.rod(
      [
        [0, 32.0, 15.0, 4.4],
        [0, 34.5, 20.5, 4.6],
        [0, 37.0, 23.2, 3.8],
      ],
      PALETTE.coatWhite,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.2, 36.2, 16.0, 4.2],
          [s * 7.0, 34.0, 16.0, 3.6],
        ],
        PALETTE.coatBlack,
      );
    }
  });

  // 3. Sweeping Feathered White-Tipped Plumed Tail (`tail_0` -> `tail_1` -> `tail_2`)
  const tail0Plug = loftSocketPlug(trunkProfile, -27, 1, 0.36, 2);
  part('tail_0', 'pelvis', [0, 35, -27], [-5, 27, -37], [5, 39, -23], (draw) => {
    draw.loft(tailProfile, -36, -26, shadeTail);
    tail0Plug.draw(draw.loft, PALETTE.coatBlack);
  });

  const tail1Plug = loftSocketPlug(tailProfile, -36, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 31, -36], [-5, 25, -52], [5, 37, -32], (draw) => {
    draw.loft(tailProfile, -51, -35, shadeTail);
    tail1Plug.draw(draw.loft, PALETTE.coatBlack);
  });

  // 4. Lower Neck (`neck_0`) + White Ruff, Leather Collar & Gleaming Brass Bell Medallion
  const neck0Plug = loftSocketPlug(neckProfile, 18, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 40, 18], [-8, 30, 13], [8, 52, 29], (draw) => {
    draw.loft(neckProfile, 17, 26, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.coatWhite);
    // Brass bell / companion medallion hanging from front of leather collar
    draw.rod(
      [
        [0, 37.2, 24.5, 1.3],
        [0, 35.0, 25.4, 2.0],
        [0, 33.4, 25.4, 1.6],
      ],
      PALETTE.bellBrass,
    );
    draw.point(0, 35, 27, PALETTE.bellBright);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 26, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 46, 26], [-7, 38, 21], [7, 57, 35], (draw) => {
    draw.loft(neckProfile, 25, 33, shadeNeck);
    neck1Plug.draw(draw.loft, PALETTE.coatWhite);
  });

  // 6. Head: balanced border collie cranium & fuller muzzle, white blaze, warm amber eyes
  const headPlug = loftSocketPlug(headProfile, 32, -1, 0.42, 2);
  part('head', 'neck_1', [0, 51, 32], [-9, 43, 25], [9, 60, 50], (draw) => {
    headPlug.draw(draw.loft, PALETTE.coatBlack);
    draw.loft(headProfile, 28, 48, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(47.8 - Math.max(0, z - 35) * 0.14);
      if (z >= 42 && z <= 44 && Math.abs(x) <= 2) {
        if (x === 0) {
          if (y < lipZ + 3) return null;
          if (y === lipZ + 3) return PALETTE.palate;
        } else if (Math.abs(x) === 1) {
          if (y < lipZ + 2) return null;
          if (y === lipZ + 2) return PALETTE.palate;
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return shadeHead(x, y, z, v, u);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.52 || z >= 45)) return shadeHead(x, y, z, v, u);
      return c;
    });
    for (let z = 37; z <= 40; z++) {
      for (let y = 44; y <= 48; y++) {
        for (let x = -2; x <= 2; x++) {
          draw.point(x, y, z, mouth.meta.throat);
        }
        for (const s of [-3, 3]) draw.point(s, y, z, PALETTE.coatWhite);
      }
    }
    for (let z = 42; z <= 44; z++) {
      const lipZ = Math.round(47.8 - Math.max(0, z - 35) * 0.14);
      for (const s of [-2, 2]) draw.point(s, lipZ, z, PALETTE.coatWhite);
      draw.point(0, lipZ + 3, z, PALETTE.palate);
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
    // Expressive warm amber-brown border collie eyes ('eye_cornea') & orbital lid ('eyelid_skin')
    for (const s of [-1, 1]) {
      for (let z = 36; z <= 39; z++) {
        for (let dx = 5; dx <= 6; dx++) {
          draw.point(s * dx, 53, z, PALETTE.coatBlack, 'eyelid_skin');
          draw.point(s * dx, 54, z, PALETTE.coatBlack, 'eyelid_skin');
          draw.point(s * dx, 50, z, PALETTE.coatBlack, 'eyelid_skin');
        }
      }
      for (let dx = 5; dx <= 6; dx++) {
        draw.point(s * dx, 51, 37, PALETTE.eyeAmber, 'eye_cornea');
        draw.point(s * dx, 51, 38, dx === 6 ? PALETTE.eyeDark : PALETTE.eyeAmber, 'eye_cornea');
        draw.point(s * dx, 52, 37, PALETTE.sclera, 'eye_cornea');
        draw.point(s * dx, 52, 38, PALETTE.eyeAmber, 'eye_cornea');
      }
    }
  });

  // 7. Articulated Lower Jaw (`jaw`, recessed tongue trough + sealed white chin)
  part('jaw', 'head', [0, 46, 35], [-7, 42, 33], [7, 50, 49], (draw) => {
    draw.loft(headProfile, 35, 47, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(47.8 - Math.max(0, z - 35) * 0.14);
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 45)) return shadeHead(x, y, z, v, u);
      if (z >= 42 && z <= 44 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return PALETTE.tongue;
          return PALETTE.coatWhite;
        }
        return PALETTE.coatWhite;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.52 || z >= 45)) return shadeHead(x, y, z, v, u);
      return c;
    });
    for (let z = 42; z <= 44; z++) {
      const lipZ = Math.round(47.8 - Math.max(0, z - 35) * 0.14);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipZ - 3, z, PALETTE.tongue);
        draw.point(x, lipZ - 4, z, PALETTE.coatWhite);
      }
      for (const s of [-2, 2]) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          draw.point(s, y, z, PALETTE.coatWhite);
        }
      }
    }
    // Solid front white chin wall at z=45..46 hiding internal tongue trough when jaw is closed
    for (let z = 45; z <= 46; z++) {
      const lipZ = Math.round(47.8 - Math.max(0, z - 35) * 0.14);
      const hw = z === 45 ? 2 : 1;
      for (let x = -hw; x <= hw; x++) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          draw.point(x, y, z, PALETTE.coatWhite);
        }
      }
    }
    draw.rod([[-1.8, 45.2, 39.0, 1.3], [1.8, 45.2, 39.0, 1.3]], PALETTE.coatWhite);
  });

  // 8 & 9. Semi-Pricked Folded-Tip Border Collie Ears (`ear_L`, `ear_R`)
  for (const [earName, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -12 : 2;
    const xHi = s < 0 ? -2 : 12;
    part(earName, 'head', [s * 5, 55, 32], [xLo, 52, 28], [xHi, 65, 39], (draw) => {
      // Upright lower ear base rising cleanly from crown
      draw.rod(
        [
          [s * 4.4, 54.6, 32.0, 2.0],
          [s * 6.4, 58.6, 32.0, 1.9],
          [s * 7.8, 62.2, 32.6, 1.6],
        ],
        PALETTE.coatBlack,
      );
      // Signature folded-forward border collie ear tip
      draw.rod(
        [
          [s * 7.8, 62.2, 32.6, 1.5],
          [s * 9.0, 61.8, 35.0, 1.3],
          [s * 9.6, 59.8, 37.2, 0.95],
        ],
        PALETTE.coatBlack,
      );
      draw.rod(
        [
          [s * 5.8, 57.6, 33.2, 1.0],
          [s * 7.0, 60.4, 33.6, 0.9],
        ],
        PALETTE.earInner,
      );
    });
  }

  // 10-15. Forelegs: Sleek Black Upper Arm -> Snow-White Sock Lower -> Nimble Paw at y = 0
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
        PALETTE.coatBlack,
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
        PALETTE.coatWhite,
      );
    });

    part(footName, lowerName, [cx, 4, cz], [cx - 4, 0, cz - 3], [cx + 4, 7, cz + 5], (draw) => {
      sculptCaninePaw(draw, cx, cz);
    });
  }

  // 16-21. Hindlegs: Muscular Black Haunch -> Angled Hock & White Sock -> Nimble Paw at y = 0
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
        PALETTE.coatBlack,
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
        PALETTE.coatWhite,
      );
    });

    part(footName, lowerName, [cx, 4, footZ], [cx - 4, 0, footZ - 3], [cx + 4, 7, footZ + 5], (draw) => {
      sculptCaninePaw(draw, cx, footZ);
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
  min: Object.freeze({ x: -0.209, y: 0, z: -0.57 }),
  max: Object.freeze({ x: 0.209, y: 0.722, z: 0.55 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.24,
  height: 0.72,
  center: Object.freeze({ x: 0, y: 0.36, z: 0.04 }),
});

export function createArchetypeMeta() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '黑白边境牧羊犬',
    nameEn: 'Black-and-White Border Shepherd Dog',
    lore: '高地牧场培育的机敏牧羊犬，黑白分明的额线与白围脖极具辨识度，颈系皮革项圈与黄铜铃扣，夜间露营时耳尖微动便能提前察觉林间异响并低吠示警。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'pet', 'companion', 'dog', 'border_collie', 'herding'],
    rigCategory: 'quadruped',
    sizeTier: 'small_companion',
    bodySizeM: 0.72,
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
  name: '黑白边境牧羊犬',
  nameEn: 'Black-and-White Border Shepherd Dog',
  lore: '高地牧场培育的机敏牧羊犬，黑白分明的额线与白围脖极具辨识度，颈系皮革项圈与黄铜铃扣，夜间露营时耳尖微动便能提前察觉林间异响并低吠示警。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'pet',
    'companion',
    'dog',
    'border_collie',
    'herding',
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
    sizeTier: 'small_companion',
    bodySizeM: 0.72,
    withersHeightM: 0.54,
    crownHeightM: 0.72,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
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
