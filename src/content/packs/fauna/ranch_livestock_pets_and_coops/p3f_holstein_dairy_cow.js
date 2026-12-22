/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_holstein_dairy_cow.js
 * Session 5 Phase 3 (Wave P3F10 / Seat neon04) standalone Creature V3.2 module:
 * `c8_rnch_holstein_dairy_cow` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Holstein Pied Dairy Cow:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` bovine anatomy:
 *   broad deep-chested piebald barrel pelvis & torso with dairy hip pins and
 *   withers, warm pink udder with four teats beneath rear belly, sturdy
 *   two-stage neck (`neck_0` -> `neck_1`) with dewlap, leather neck strap and
 *   brass cowbell, sculpted bovine head with short curved ivory horns, wide
 *   ears (`ear_L`, `ear_R`, brass ranch ear tag on right ear), warm pink
 *   muzzle with articulated `oralSculpt` jaw, and long swishing tufted tail
 *   (`tail_0` -> `tail_1` -> `tail_2`).
 * - Sturdy 3-segment bovine legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) with dark cloven hooves grounded flush at y = 0,
 *   `JointConstraints`, and `motionFit` (`preset: 'ungulate'`, `muzzle` anchor)
 *   so `graze` lowers the muzzle cleanly toward the ground.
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
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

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
        -0.133,
        0,
        0.114
      ],
      "max": [
        -0.076,
        0.076,
        0.171
      ]
    },
    "center": [
      -0.095,
      0.038,
      0.1425
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#2a2220",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.095,
        0,
        0.114
      ],
      "max": [
        0.152,
        0.076,
        0.171
      ]
    },
    "center": [
      0.114,
      0.038,
      0.1425
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#2a2220",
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


export const ASSET_ID = 'c8_rnch_holstein_dairy_cow';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.019;

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.24, 0.18, 0.14]),
});

export const intelligenceTier = 'Low';

export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

const _W7B_LEGACY_eyeSockets = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.133, 0, 0.114]),
      max: Object.freeze([-0.076, 0.076, 0.171]),
    }),
    center: Object.freeze([-0.095, 0.038, 0.1425]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.019,
    pupilShape: 'HorizontalRect',
    irisHex: '#1e1612',
    eyelidHex: '#2a2220',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.095, 0, 0.114]),
      max: Object.freeze([0.152, 0.076, 0.171]),
    }),
    center: Object.freeze([0.114, 0.038, 0.1425]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.019,
    pupilShape: 'HorizontalRect',
    irisHex: '#1e1612',
    eyelidHex: '#2a2220',
    nocturnal: false,
  }),
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'horn_butt',
  intelligenceTier,
  eyeProfile,
  emergentActions,
  idle: 'graze',
  strideHz: 1.24,
  breathHz: 0.30,
  breath: 0.008,
  sway: 0.056,
  counter: 0.052,
  curiosity: 0.14,
  tailLag: 0.55,
  crestLag: 0.18,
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

// Cloven hoof pivot sits at y = 6 voxels (0.114m); sole rests flush at y = 0.
// Head pivot sits at [0, 58, 42]; pink muzzle tip sits at [0, 48, 66] -> local [0, -10, 24] vox.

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
      at: Object.freeze([0, -10 * VOXEL_SIZE, 24 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const COW_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.18, 0.18], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.20 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.30, 0.52], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.38 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.30, 0.48], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.42], ry: [-0.38, 0.38], rz: [-0.20, 0.20], bend: 0.40 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.66], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.30, 0.34], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.36], ry: [-0.52, 0.52], rz: [-0.28, 0.28], bend: 0.48 }),
});

const PALETTE = Object.freeze({
  coatWhite: 0xf3f0e6,
  coatCream: 0xe7e2d4,
  coatShade: 0xd4cfc2,
  patchBlack: 0x24252a,
  patchCharcoal: 0x35373e,
  snoutPink: 0xe59d97,
  snoutLight: 0xf0b5af,
  snoutShade: 0xc97f79,
  nostrilDark: 0x6b3b38,
  udderPink: 0xe9a6a1,
  udderShade: 0xd18a85,
  hornBase: 0xc7b392,
  hornIvory: 0xdfd0b2,
  hornTip: 0x5c4f41,
  hoofDark: 0x2c2724,
  hoofRim: 0x47403b,
  strapLeather: 0x8f2e28,
  strapDark: 0x67201c,
  bellBrass: 0xdba944,
  bellShade: 0xa97d29,
  eyeDark: 0x1a1716,
  eyeRim: 0x383432,
  sclera: 0xf7f5ee,
  earInner: 0xdba49d,
  gum: 0x2e2420,
  palate: 0x9b555a,
  tongue: 0xd28084,
});

function coatHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function isBlackPatch(x, y, z) {
  const wave = Math.sin(x * 0.16 + z * 0.115 + 0.4) + Math.cos(y * 0.145 - z * 0.135);
  return wave > 0.32;
}

// Broad, deep-barreled Holstein dairy cow trunk: prominent rump/hips, full milk belly, stout chest.
const trunkProfile = axialProfile([
  [-36, 48.0, 4.8, 5.0],
  [-32, 49.8, 10.6, 10.4],
  [-25, 50.6, 14.6, 14.0],
  [-16, 49.8, 15.6, 15.2],
  [-6, 49.0, 16.0, 15.6],
  [4, 49.2, 15.6, 15.4],
  [14, 50.2, 14.8, 15.0],
  [22, 51.0, 13.0, 13.8],
  [28, 51.4, 9.2, 10.2],
  [31, 51.6, 5.2, 6.0],
]);

// Sturdy bovine neck arching gently forward and up from shoulders to poll.
const neckProfile = axialProfile([
  [18, 50.8, 8.6, 9.6],
  [24, 52.4, 8.2, 9.2],
  [30, 54.4, 7.6, 8.6],
  [36, 56.6, 7.0, 7.8],
  [41, 58.4, 6.4, 7.2],
  [44, 59.4, 5.8, 6.4],
]);

// Broad bovine skull sloping down to a wide, gentle warm-pink dairy muzzle.
const headProfile = axialProfile([
  [36, 60.2, 5.2, 5.4],
  [40, 60.8, 6.8, 7.0],
  [44, 59.8, 7.6, 7.8],
  [48, 57.8, 7.2, 7.4],
  [52, 55.4, 6.4, 6.6],
  [56, 53.0, 5.8, 5.8],
  [60, 50.8, 5.2, 5.0],
  [63, 49.0, 4.6, 4.2],
  [66, 47.6, 3.8, 3.2],
  [68, 46.8, 2.6, 2.2],
]);

// Upper dock of long dairy tail extending backward and curving downward from rump.
const tailProfile = axialProfile([
  [-41, 46.2, 2.0, 2.0],
  [-39, 49.0, 2.3, 2.3],
  [-36, 51.2, 2.6, 2.6],
  [-32, 51.6, 2.8, 2.8],
]);

function shadePied(x, y, z, v) {
  const fine = coatHash(x, y, z);
  if (isBlackPatch(x, y, z)) {
    return fine > 0.72 ? PALETTE.patchCharcoal : PALETTE.patchBlack;
  }
  if (v < -0.52) return PALETTE.coatShade;
  return fine > 0.58 ? PALETTE.coatWhite : PALETTE.coatCream;
}

function shadeNeck(x, y, z, v, u) {
  // Crimson-brown leather cowbell strap wrapped snugly around mid-neck
  if (z >= 29 && z <= 33) {
    if (z === 29 || z === 33) return PALETTE.strapDark;
    if (v < -0.78 && Math.abs(u) < 0.25) return PALETTE.bellBrass;
    return PALETTE.strapLeather;
  }
  return shadePied(x, y, z, v);
}

function shadeHead(x, y, z, v, u) {
  // Broad warm pink dairy cow muzzle with darker nostrils
  if (z >= 59) {
    if (z >= 64 && Math.abs(u) > 0.24 && Math.abs(u) < 0.56 && v > -0.15 && v < 0.35) {
      return PALETTE.nostrilDark;
    }
    if (v < -0.40) return PALETTE.snoutShade;
    return coatHash(x, y, z) > 0.55 ? PALETTE.snoutLight : PALETTE.snoutPink;
  }
  // Classic Holstein white blaze down forehead bridge flanked by black eye patches
  if (Math.abs(u) < 0.32 && v > 0.15) {
    return PALETTE.coatWhite;
  }
  if (z >= 41 && z <= 52 && Math.abs(u) >= 0.32) {
    return coatHash(x, y, z) > 0.7 ? PALETTE.patchCharcoal : PALETTE.patchBlack;
  }
  return shadePied(x, y, z, v);
}

function sculptBovineHoof(draw, cx, cz) {
  // Sturdy pastern & coronet band
  draw.rod(
    [
      [cx, 8.6, cz, 2.7],
      [cx, 5.4, cz + 0.4, 2.8],
      [cx, 3.0, cz + 0.8, 3.0],
    ],
    PALETTE.coatCream,
  );
  // Dark cloven bovine hoof toes flush at y = 0
  for (const toeS of [-1, 1]) {
    draw.rod(
      [
        [cx + toeS * 1.15, 3.2, cz + 0.4, 1.55],
        [cx + toeS * 1.35, 1.5, cz + 2.2, 1.55],
        [cx + toeS * 1.30, 1.0, cz + 3.4, 1.25],
      ],
      PALETTE.hoofDark,
    );
    // Ground-flush hoof sole at y = 0
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        draw.point(
          Math.round(cx + toeS * 1.25) + dx,
          0,
          Math.round(cz) + dz,
          dz === 3 ? PALETTE.hoofRim : PALETTE.hoofDark,
        );
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 56, 46],
    lip: (z) => Math.round(56.0 - Math.max(0, z - 46) * 0.42),
    tip: 66,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: COW_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  const part = sculptor(model);

  // 1. Pelvis / Hindquarters + Full Warm-Pink Dairy Udder with 4 Teats
  part('pelvis', 'root', [0, 49, -18], [-17, 29, -38], [17, 67, 2], (draw) => {
    draw.loft(trunkProfile, -36, 0, shadePied);
    // Angular dairy hip hook bones & haunch blend
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 8.0, 50.0, -22.0, 5.6],
          [s * 10.5, 47.0, -22.0, 4.6],
        ],
        isBlackPatch(s * 9, 49, -22) ? PALETTE.patchBlack : PALETTE.coatWhite,
      );
      draw.rod(
        [
          [s * 9.5, 58.0, -23.0, 3.2],
          [s * 10.5, 56.0, -29.0, 2.8],
        ],
        PALETTE.coatWhite,
      );
    }
    // Full warm-pink dairy udder tucked under rear belly between hind legs
    draw.rod(
      [
        [0, 36.2, -16.5, 5.4],
        [0, 35.4, -12.5, 5.8],
        [0, 36.6, -8.5, 4.8],
      ],
      PALETTE.udderPink,
    );
    // Four symmetrical teats
    for (const sx of [-2.4, 2.4]) {
      for (const sz of [-15.8, -10.8]) {
        draw.rod(
          [
            [sx, 33.0, sz, 1.2],
            [sx, 30.2, sz, 0.95],
          ],
          PALETTE.udderShade,
        );
      }
    }
  });

  // 2. Torso / Broad Ribcage Barrel, Withers & Chest Brisket
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 49, -2], [-17, 32, -14], [17, 68, 33], (draw) => {
    draw.loft(trunkProfile, -2, 31, shadePied);
    torsoPlug.draw(draw.loft, PALETTE.coatShade);

    // Dairy cow withers ridge
    draw.rod(
      [
        [0, 62.0, 12.0, 4.4],
        [0, 63.4, 19.0, 4.6],
        [0, 61.8, 25.0, 4.0],
      ],
      PALETTE.patchBlack,
    );
    // Deep bovine brisket
    draw.rod(
      [
        [0, 39.0, 21.0, 5.0],
        [0, 41.0, 27.5, 4.2],
      ],
      PALETTE.coatCream,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 8.0, 49.0, 20.0, 5.6],
          [s * 10.2, 46.5, 20.0, 4.6],
        ],
        PALETTE.coatWhite,
      );
    }
  });

  // 3. Long Swishing Tufted Bovine Tail (`tail_0` -> `tail_1` -> `tail_2`)
  const tail0Plug = loftSocketPlug(trunkProfile, -35, 1, 0.36, 2);
  part('tail_0', 'pelvis', [0, 51, -35], [-5, 41, -43], [5, 56, -30], (draw) => {
    draw.loft(tailProfile, -41, -34, () => PALETTE.coatWhite);
    tail0Plug.draw(draw.loft, PALETTE.coatWhite);
    draw.rod(
      [
        [0, 47.0, -40.2, 1.9],
        [0, 42.6, -40.8, 1.7],
      ],
      PALETTE.coatWhite,
    );
  });

  part('tail_1', 'tail_0', [0, 42, -41], [-5, 19, -45], [5, 45, -37], (draw) => {
    draw.rod(
      [
        [0, 43.2, -40.8, 1.8],
        [0, 37.0, -41.0, 1.55],
        [0, 30.8, -41.0, 1.45],
      ],
      PALETTE.coatCream,
    );
    draw.rod(
      [
        [0, 31.8, -41.0, 1.5],
        [0, 27.4, -41.0, 2.2],
        [0, 23.6, -41.0, 2.8],
        [0, 20.6, -41.0, 1.9],
      ],
      PALETTE.patchBlack,
    );
  });

  // 4. Lower Neck (`neck_0`) + Leather Strap & Gleaming Brass Cowbell
  const neck0Plug = loftSocketPlug(neckProfile, 24, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 52, 24], [-11, 33, 18], [11, 66, 37], (draw) => {
    draw.loft(neckProfile, 23, 35, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.coatWhite);
    // Soft bovine dewlap fold under neck
    draw.rod(
      [
        [0, 44.0, 24.5, 3.2],
        [0, 45.8, 30.5, 2.8],
      ],
      PALETTE.coatCream,
    );
    // Gleaming brass cowbell hanging beneath the leather neck strap
    draw.rod(
      [
        [0, 43.8, 31.5, 1.4],
        [0, 41.2, 31.8, 2.4],
        [0, 38.0, 32.0, 3.2],
        [0, 36.2, 32.0, 3.6],
      ],
      PALETTE.bellBrass,
    );
    // Bell clapper
    draw.rod(
      [
        [0, 36.4, 32.0, 1.5],
        [0, 34.8, 32.0, 1.2],
      ],
      PALETTE.bellShade,
    );
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 35, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 56, 35], [-10, 46, 29], [10, 68, 46], (draw) => {
    draw.loft(neckProfile, 34, 44, shadePied);
    neck1Plug.draw(draw.loft, PALETTE.patchBlack);
  });

  // 6. Head: cheek housing before loft (OralSculpt zero-leak rule), short curved ivory horns, eyes
  const headPlug = loftSocketPlug(headProfile, 42, -1, 0.44, 2);
  sculptMatBone(model, 'head', 'neck_1', [0, 58, 42], [-14, 44, 35], [14, 74, 70], (draw) => {
    // Cheek/jowl housing rod BEFORE headPlug & draw.loft(..., mouth.upper)
    draw.rod([[-6.6, 56.5, 44.0, 4.4], [6.6, 56.5, 44.0, 4.4]], PALETTE.patchBlack);
    headPlug.draw(draw.loft, PALETTE.patchBlack);
    draw.loft(headProfile, 38, 68, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((Math.abs(u) >= 0.62 || z >= 63) && (c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue)) {
        return shadeHead(x, y, z, v, u);
      }
      return c;
    });

    // Short curved ivory dairy cow horns
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.4, 65.2, 41.5, 2.1],
          [s * 7.8, 67.2, 42.0, 1.85],
          [s * 10.2, 69.8, 44.0, 1.5],
        ],
        PALETTE.hornIvory,
      );
      draw.rod(
        [
          [s * 10.0, 69.6, 43.8, 1.4],
          [s * 10.4, 72.0, 46.2, 0.95],
        ],
        PALETTE.hornTip,
      );

      // Option B recessed bovine eye socket with dark backing, cornea, eyelid shutter & brow overhang
      for (let y = 59; y <= 60; y++) {
        for (let z = 48; z <= 50; z++) {
          draw.clear(s * 7, y, z);
          draw.clear(s * 8, y, z);
          draw.point(s * 4, y, z, 0x141218);
          const isPupil = y === 59 && (z === 48 || z === 49);
          const isSclera = y === 60 && z === 48;
          const col = isSclera ? PALETTE.sclera : isPupil ? 0x100c0a : PALETTE.eyeDark;
          draw.point(s * 5, y, z, col, 'eye_cornea');
          draw.point(s * 6, y, z, col, 'eye_cornea');
        }
      }
      for (let z = 48; z <= 50; z++) {
        for (const ox of [6, 7]) {
          draw.point(s * ox, 61, z, PALETTE.eyeRim, 'eyelid_skin');
          draw.point(s * ox, 58, z, PALETTE.eyeRim, 'eyelid_skin');
        }
      }
      for (let z = 47; z <= 51; z++) {
        draw.point(s * 7, 62, z, PALETTE.patchBlack);
        draw.point(s * 8, 62, z, PALETTE.patchBlack);
      }
    }
  });

  // 7. Articulated Lower Jaw (`jaw`, OralSculpt)
  part('jaw', 'head', [0, 56, 46], [-9, 43, 42], [9, 60, 67], (draw) => {
    draw.loft(headProfile, 45, 67, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((Math.abs(u) >= 0.62 || z >= 63) && (c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue)) {
        return shadeHead(x, y, z, v, u);
      }
      return c;
    });
  });

  // 8 & 9. Wide Bovine Ears (`ear_L`, `ear_R`, brass ranch ear tag on right ear)
  for (const [earName, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -16 : 4;
    const xHi = s < 0 ? -4 : 16;
    part(earName, 'head', [s * 6, 62, 41], [xLo, 56, 37], [xHi, 67, 45], (draw) => {
      draw.rod(
        [
          [s * 5.6, 61.8, 41.0, 2.2],
          [s * 9.5, 62.4, 40.4, 2.1],
          [s * 13.4, 62.0, 40.0, 1.5],
        ],
        PALETTE.patchBlack,
      );
      draw.rod(
        [
          [s * 8.2, 61.8, 41.6, 1.1],
          [s * 11.8, 61.6, 41.2, 0.9],
        ],
        PALETTE.earInner,
      );
      // Small brass ranch ear tag on right ear
      if (s === 1) {
        draw.rod(
          [
            [10.2, 60.2, 41.2, 1.0],
            [10.8, 58.2, 41.5, 1.1],
          ],
          PALETTE.bellBrass,
        );
      }
    });
  }

  // 10-15. Forelegs: Sturdy Upper Shoulder -> Cannon (y >= 6) -> Dark Cloven Hoof (y = 0)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 10;
    const cz = 20;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 42, cz], [cx - 6, 21, cz - 6], [cx + 6, 49, cz + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 46.5, cz, 5.2],
          [cx, 40.0, cz + 0.4, 4.5],
          [cx, 31.0, cz, 3.4],
          [cx, 23.6, cz, 2.9],
        ],
        PALETTE.coatWhite,
      );
    });

    part(lowerName, upperName, [cx, 24, cz], [cx - 4, 6, cz - 4], [cx + 4, 27, cz + 4], (draw) => {
      draw.rod(
        [
          [cx, 25.8, cz, 2.9],
          [cx, 19.0, cz, 2.5],
          [cx, 12.5, cz - 0.2, 2.3],
          [cx, 7.8, cz, 2.5],
        ],
        s < 0 ? PALETTE.patchBlack : PALETTE.coatWhite,
      );
    });

    part(hoofName, lowerName, [cx, 6, cz], [cx - 4, 0, cz - 4], [cx + 4, 10, cz + 6], (draw) => {
      sculptBovineHoof(draw, cx, cz);
    });
  }

  // 16-21. Hindlegs: Muscular Haunch -> Angled Hock & Cannon (y >= 6) -> Dark Cloven Hoof (y = 0)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 10;
    const hipZ = -22;
    const hockZ = -26;
    const hoofZ = -23;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 42, hipZ], [cx - 6, 21, hockZ - 5], [cx + 6, 49, hipZ + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 46.5, hipZ, 5.4],
          [cx, 40.0, hipZ - 0.6, 4.7],
          [cx, 31.0, hipZ - 2.2, 3.6],
          [cx, 23.6, hockZ, 3.0],
        ],
        s > 0 ? PALETTE.patchBlack : PALETTE.coatWhite,
      );
    });

    part(lowerName, upperName, [cx, 24, hockZ], [cx - 4, 6, hockZ - 4], [cx + 4, 27, hoofZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 25.8, hockZ, 3.0],
          [cx, 19.0, hockZ + 1.0, 2.5],
          [cx, 12.5, hoofZ + 0.4, 2.3],
          [cx, 7.8, hoofZ, 2.5],
        ],
        PALETTE.coatWhite,
      );
    });

    part(hoofName, lowerName, [cx, 6, hoofZ], [cx - 4, 0, hoofZ - 4], [cx + 4, 10, hoofZ + 6], (draw) => {
      sculptBovineHoof(draw, cx, hoofZ);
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

function sculptMatBone(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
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
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    draw({ point, rod, loft, clear, grid: g });
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.34, y: 0, z: -0.84 }),
  max: Object.freeze({ x: 0.34, y: 1.42, z: 1.32 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.44,
  height: 1.42,
  center: Object.freeze({ x: 0, y: 0.71, z: 0.14 }),
});

export function createArchetypeMeta() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '黑白花奶牛',
    nameEn: 'Pied Dairy Cow',
    lore: '喜食甜苜蓿干草与温盐水，清晨挤奶一次可得满桶鲜乳，雨夜需归入干燥木棚避寒。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'ranch', 'livestock', 'dairy', 'cattle', 'slow_life'],
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.15,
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
  name: '黑白花奶牛',
  nameEn: 'Pied Dairy Cow',
  lore: '喜食甜苜蓿干草与温盐水，清晨挤奶一次可得满桶鲜乳，雨夜需归入干燥木棚避寒。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'ranch',
    'livestock',
    'dairy',
    'cattle',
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
  eyeSockets,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    eyeProfile,
    intelligenceTier,
    emergentActions,
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.15,
    withersHeightM: 1.24,
    crownHeightM: 1.40,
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
