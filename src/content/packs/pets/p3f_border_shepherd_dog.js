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
        -0.055,
        0.0,
        0.099
      ],
      "max": [
        -0.033,
        0.022,
        0.121
      ]
    },
    "center": [
      -0.044,
      0.011,
      0.11
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "Round",
    "irisHex": "#c98842",
    "eyelidHex": "#26282e",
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
        0.033,
        0.0,
        0.099
      ],
      "max": [
        0.055,
        0.022,
        0.121
      ]
    },
    "center": [
      0.044,
      0.011,
      0.11
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "Round",
    "irisHex": "#c98842",
    "eyelidHex": "#26282e",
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
  anatomicalPreset: 'canid',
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
      at: Object.freeze([0, -5 * VOXEL_SIZE, 16 * VOXEL_SIZE]),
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
  const vs = VOXEL_SIZE;
  const model = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile,
    availableActions,
  });

  const jet = 0x1d1f24;
  const jetHi = 0x33363f;
  const white = 0xf4f2ed;
  const whiteShade = 0xddd9d0;
  const padDark = 0x262220;
  const collarRed = 0x992e22;
  const collarDark = 0x6b1e16;
  const bellBrass = 0xe2b344;
  const earPink = 0xd9a8a0;

  const dogProf = anatomicalProfile([
    { z: -29, cy: 39.5, rx: 4.6, ryTop: 6.0, ryBot: 6.4, ...ANATOMY_STATIONS.muscular_croup },
    { z: -20, cy: 41.2, rx: 9.6, ryTop: 10.4, ryBot: 10.8, ...ANATOMY_STATIONS.muscular_croup },
    { z: -6, cy: 39.8, rx: 9.0, ryTop: 9.8, ryBot: 10.2, ...ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 39.8, rx: 10.4, ryTop: 11.4, ryBot: 13.0, ...ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 41.2, rx: 10.2, ryTop: 12.2, ryBot: 12.8, ...ANATOMY_STATIONS.withers_crest },
    { z: 25, cy: 41.6, rx: 7.4, ryTop: 8.6, ryBot: 9.0, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const dogShade = (x, y, z, vNorm) => {
    // Snow-white feathered chest bib & underbelly (strictly ventral/front brisket, never dorsal patch!)
    if (z >= 14 && vNorm < 0.15) return { color: vNorm < -0.35 ? whiteShade : white, mat: 'fur' };
    if (vNorm < -0.45) return { color: whiteShade, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.32, 0.12, 149);
    return { color: f > 0.28 ? jetHi : jet, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(model);
  const HEAD_PIVOT = [0, 55, 28];

  bone('torso', 'root', [0, 40, 0], [-16, 22, -34], [16, 58, 32], ({ loft }) => {
    loft(dogProf, -29, 25, dogShade, { capStart: true, capEnd: true });
  });

  // Proud arched border-collie neck smoothly joining chest & withers to raised head, with leather collar & brass bell
  bone('neck_0', 'torso', [0, 43, 19], [-12, 30, 12], [12, 64, 34], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 42.0, z: 16.5, rx: 9.2, ryTop: 10.2, ryBot: 10.6 },
      { x: 0, y: 46.8, z: 21.0, rx: 8.0, ryTop: 8.8, ryBot: 9.0 },
      { x: 0, y: 51.6, z: 25.0, rx: 6.9, ryTop: 7.5, ryBot: 7.5 },
      { x: 0, y: 55.2, z: 28.5, rx: 6.2, ryTop: 6.6, ryBot: 6.4 },
    ], (x, y, z, vNorm) => {
      // Stitched crimson leather companion collar wrapping cleanly perpendicular to the tilted neck axis
      const collarAxis = (z - 22.5) * 0.74 + (y - 47.0) * 0.67;
      if (Math.abs(collarAxis) <= 1.55) {
        const isEdge = Math.abs(collarAxis) >= 1.05;
        return { color: isEdge ? collarDark : collarRed, mat: 'fabric' };
      }
      // Crisp white border-collie ruff around throat & front chest, clean jet-black dorsal nape
      if (vNorm < 0.12 && z <= 27.5) return { color: vNorm < -0.35 ? whiteShade : white, mat: 'fur' };
      return { color: coatFlowRelief(x, y, z, 0.3, 0.1, 77) > 0.25 ? jetHi : jet, mat: 'fur' };
    }, { capStart: true, capEnd: true });
    // Gleaming brass collar bell hanging cleanly at front throat
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = 0; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) {
            point(dx, 39 + dy, 26 + dz, bellBrass, 'metal');
          }
        }
      }
    }
  });

  let eyeSocketsOut = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-11, 44, 22], [11, 67, 52], ({ sweep, point, clear }) => {
    // Overlap plug back into neck_0 so neck-to-head articulation never shows a seam gap
    sweep([
      { x: 0, y: 54.0, z: 26.0, rx: 6.4, ryTop: 6.6, ryBot: 6.2 },
      { x: 0, y: 56.0, z: 31.0, rx: 7.2, ryTop: 6.8, ryBot: 6.2 },
      { x: 0, y: 56.0, z: 36.0, rx: 6.8, ryTop: 6.2, ryBot: 5.6 },
      { x: 0, y: 53.6, z: 41.5, rx: 4.1, ryTop: 3.6, ryBot: 3.2 },
      { x: 0, y: 52.4, z: 47.0, rx: 2.8, ryTop: 2.5, ryBot: 2.1 },
    ], (x, y, z, vNorm) => {
      if (z >= 46) return { color: 0x161314, mat: 'glaze' };
      if (Math.abs(x) <= 1.5 && z >= 33 && vNorm > 0.15) return { color: white, mat: 'fur' };
      if (vNorm < -0.22 && z >= 35) return { color: white, mat: 'fur' };
      if (z <= 32 && vNorm < -0.18) return { color: whiteShade, mat: 'fur' };
      return { color: coatFlowRelief(x, y, z, 0.35, 0.12, 91) > 0.3 ? jetHi : jet, mat: 'fur' };
    }, { capStart: true, capEnd: 'dome' });

    // Recessed flush Option-B eye_cornea sockets framed cleanly inside skull slope
    const builtSockets = [];
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const ex = s * 4;
      const ey = 56;
      const ez = 39;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          clear(ex + dx, ey + dy, ez + 2);
          clear(ex + dx, ey + dy, ez + 1);
          point(ex + dx, ey + dy, ez - 1, 0x111216, 'fur');
        }
      }
      // Flush upper brow & lower rim eyelid_skin (never protruding past skull)
      for (let dx = -1; dx <= 1; dx++) {
        point(ex + dx, ey + 1, ez, 0x26282e, 'eyelid_skin');
        point(ex + dx, ey - 1, ez, 0x26282e, 'eyelid_skin');
      }
      point(ex + s, ey, ez, 0x26282e, 'eyelid_skin');
      // Warm luminous amber iris, dark pupil & crisp catchlight strictly flush at ez
      point(ex - s, ey, ez, 0xc98842, 'eye_cornea');
      point(ex, ey, ez, 0x0e1014, 'eye_cornea');
      point(ex - s, ey + 1, ez, 0xf7fbff, 'eye_cornea');
      point(ex, ey - 1, ez, 0x8f5624, 'eye_cornea');
      builtSockets.push({
        side, bone: 'head',
        center: [+(ex * vs).toFixed(4), +((ey - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        facing: [0, 0, 1],
        bounds: {
          min: [+((ex - 1) * vs).toFixed(4), +((ey - 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - 1 - HEAD_PIVOT[2]) * vs).toFixed(4)],
          max: [+((ex + 1) * vs).toFixed(4), +((ey + 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez + 1 - HEAD_PIVOT[2]) * vs).toFixed(4)],
        },
        voxelSize: vs, pupilShape: 'Round', irisHex: '#c98842', eyelidHex: '#26282e', nocturnal: true,
      });
    }
    eyeSocketsOut = builtSockets;
  });

  bone('jaw', 'head', [0, 51, 34], [-5, 46, 32], [5, 54, 47], ({ sweep }) => {
    sweep([
      { x: 0, y: 51.4, z: 33, rx: 3.8, ryTop: 1.6, ryBot: 1.9 },
      { x: 0, y: 50.4, z: 40, rx: 2.7, ryTop: 1.3, ryBot: 1.6 },
      { x: 0, y: 49.8, z: 45, rx: 2.0, ryTop: 1.1, ryBot: 1.3 },
    ], () => ({ color: white, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // Classic semi-flopped border collie ears with soft pink inner lining
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.6, 60, 30], [s < 0 ? -12 : 1, 56, 26], [s < 0 ? -1 : 12, 71, 38], ({ sweep }) => {
      sweep([
        { x: s * 4.6, y: 59.5, z: 30, rx: 2.3, ryTop: 2.2, ryBot: 2.2 },
        { x: s * 6.2, y: 65.0, z: 30.5, rx: 2.1, ryTop: 1.9, ryBot: 1.8 },
        { x: s * 7.6, y: 64.5, z: 33.8, rx: 1.4, ryTop: 1.2, ryBot: 1.2 },
      ], (x, y, z) => ({
        color: z >= 31.4 && y < 64.5 && Math.abs(x) < 6.4 ? earPink : (y > 63.5 ? jet : jetHi),
        mat: 'fur',
      }), { capStart: true, capEnd: 'dome' });
    });
  }

  // Feathered white-tipped shepherd tail
  bone('tail_0', 'torso', [0, 41, -27], [-7, 23, -55], [7, 47, -23], ({ sweep }) => {
    sweep([
      { x: 0, y: 41, z: -25.5, rx: 3.2, ryTop: 3.2, ryBot: 3.2 },
      { x: 0, y: 35, z: -35, rx: 4.1, ryTop: 3.7, ryBot: 3.9 },
      { x: 0, y: 29, z: -44, rx: 3.7, ryTop: 3.4, ryBot: 3.6 },
      { x: 0, y: 27, z: -51, rx: 2.2, ryTop: 2.0, ryBot: 2.0 },
    ], (x, y, z) => ({ color: z <= -45 ? white : jet, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // Tucked athletic canine legs: upper sockets nestled deeply INSIDE ribcage & haunches so legs NEVER pop out!
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 5.6;
    const hx = s * 5.8;
    bone(`leg_F${side}_upper`, 'torso', [fx, 34, 15], [fx - 7, 13, 6], [fx + 7, 45, 24], ({ limb }) => {
      limb([
        { x: s * 3.8, y: 41.5, z: 13.5, rxLat: 4.0, rxMed: 3.2, rFront: 4.8, rBack: 4.6 },
        { x: fx - s * 0.4, y: 34.0, z: 15.0, rxLat: 3.4, rxMed: 3.2, rFront: 4.2, rBack: 4.2 },
        { x: fx, y: 25.0, z: 14.5, rxLat: 2.9, rxMed: 2.8, rFront: 3.4, rBack: 3.6 },
        { x: fx, y: 15.0, z: 16.0, rxLat: 2.6, rxMed: 2.6, rFront: 2.8, rBack: 3.0 },
      ], (x, y) => ({ color: y < 20 ? white : jet, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 15, 16], [fx - 6, 4, 9], [fx + 6, 18, 23], ({ limb }) => {
      limb([
        { x: fx, y: 16.0, z: 16.0, rxLat: 2.6, rxMed: 2.6, rFront: 2.8, rBack: 3.0 },
        { x: fx, y: 10.0, z: 16.4, rxLat: 2.4, rxMed: 2.4, rFront: 2.6, rBack: 2.7 },
        { x: fx, y: 5.0, z: 17.0, rxLat: 2.5, rxMed: 2.5, rFront: 2.6, rBack: 2.7 },
      ], () => ({ color: white, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_F${side}`, `leg_F${side}_lower`, [fx, 5, 17.0], [fx - 6, 0, 10], [fx + 6, 7, 25], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -2; z <= 4; z++) {
          if (x * x / 9.5 + z * z / 18 <= 1) {
            for (let y = 0; y <= 4; y++) {
              if (y >= 3 && Math.abs(x) >= 3) continue;
              point(fx + x, y, 17.5 + z, y === 0 ? padDark : white, y === 0 ? 'hide' : 'fur');
            }
          }
        }
      }
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 35, -17], [hx - 8, 13, -31], [hx + 8, 46, -7], ({ limb }) => {
      limb([
        { x: s * 4.0, y: 42.0, z: -16.0, rxLat: 4.4, rxMed: 3.4, rFront: 5.8, rBack: 5.4 },
        { x: hx - s * 0.4, y: 34.5, z: -17.5, rxLat: 3.8, rxMed: 3.4, rFront: 4.8, rBack: 4.8 },
        { x: hx, y: 26.0, z: -19.5, rxLat: 3.2, rxMed: 3.0, rFront: 4.0, rBack: 3.9 },
        { x: hx, y: 15.0, z: -21.0, rxLat: 2.7, rxMed: 2.7, rFront: 3.0, rBack: 3.1 },
      ], (x, y) => ({ color: y < 20 ? white : jet, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 15, -21], [hx - 6, 4, -28], [hx + 6, 18, -13], ({ limb }) => {
      limb([
        { x: hx, y: 16.0, z: -21.0, rxLat: 2.7, rxMed: 2.7, rFront: 3.0, rBack: 3.1 },
        { x: hx, y: 10.0, z: -20.2, rxLat: 2.4, rxMed: 2.4, rFront: 2.6, rBack: 2.7 },
        { x: hx, y: 5.0, z: -19.5, rxLat: 2.5, rxMed: 2.5, rFront: 2.6, rBack: 2.7 },
      ], () => ({ color: white, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_B${side}`, `leg_B${side}_lower`, [hx, 5, -19.5], [hx - 6, 0, -27], [hx + 6, 7, -12], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -2; z <= 4; z++) {
          if (x * x / 9.5 + z * z / 18 <= 1) {
            for (let y = 0; y <= 4; y++) {
              if (y >= 3 && Math.abs(x) >= 3) continue;
              point(hx + x, y, -18.5 + z, y === 0 ? padDark : white, y === 0 ? 'hide' : 'fur');
            }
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
