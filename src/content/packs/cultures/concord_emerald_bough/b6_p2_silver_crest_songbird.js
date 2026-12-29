/**
 * @file src/content/packs/cultures/concord_emerald_bough/b6_p2_silver_crest_songbird.js
 * S5 Phase 2 (Wave P2F53 / Seat neon02) standalone V3.2 arboreal woodland fauna module:
 * `c3_eb_fauna_silver_crest_songbird` (pack_c3_culture_concord_emerald_bough).
 *
 * Silver-Crested Woodland Warbler (tiny_critter arboreal canopy songbird) V3.2 sculpt:
 * - Graceful woodland warbler torso (`spine_0..spine_2`, `neck`) with refined mossy-emerald
 *   dorsal plumage, warm pale-cream belly, and a softly puffed singing throat.
 * - Delicate songbird head (`head`) crowned with an erect silver-white fine feather crest,
 *   pale silver eye-rings framing glossy dark eyes, and a slender articulated insectivore
 *   warbler beak (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Full 4-segment articulated folding avian wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with mossy-emerald coverts, delicate silver-white wing bars, and deep woodland-olive primaries.
 * - Slender perching avian legs (`leg_{L,R}_{upper,lower}`, `talon_{L,R}`) with 3 forward toes
 *   and rear hallux grounded strictly flush at `y = 0`.
 * - Sleek 2-segment woodland warbler tail (`tail_0`, `tail_1`) with silver-edged outer feathers
 *   and seamless `loftSocketPlug` overlaps.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'avian'`), dual LOD (`LOD0` / `LOD1`),
 *   and full arboreal perch/sing/flight action support.
 */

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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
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
      lashHex: '#221b18',
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0c452",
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
        -0.0152,
        0.016,
        0.0248
      ],
      "max": [
        -0.0102,
        0.026,
        0.0348
      ]
    },
    "center": [
      -0.0127,
      0.021,
      0.0298
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0038,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 1409085,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0248,
        0.016,
        0.0248
      ],
      "max": [
        0.0298,
        0.026,
        0.0348
      ]
    },
    "center": [
      0.0273,
      0.021,
      0.0298
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0038,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 1409085,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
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


export const ITEM_ID = 'c3_eb_fauna_silver_crest_songbird';
export const ASSET_ID = ITEM_ID;
export const PACK_ID = 'pack_c3_culture_concord_emerald_bough';
export const VOXEL_SIZE_M = 0.0038;

const evenLo = (v) => Math.floor(v / 2) * 2;

function wrapPart(rawPart) {
  return (name, parent, pivot, lo, hi, draw) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, loft, rod }) => {
      const safeRod = (nodes, col) =>
        rod(
          nodes,
          typeof col === 'function' ? (x, y, z) => col(x + lo[0], y + lo[1], z + lo[2]) : col
        );
      draw({ point, loft, rod: safeRod });
    });
}

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'bank',
  'dive',
  'land',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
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
      min: Object.freeze([-0.07, 0.014, 0.056]),
      max: Object.freeze([-0.028, 0.07, 0.084]),
    }),
    center: Object.freeze([-0.056, 0.042, 0.07]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0038,
    pupilShape: 'Round',
    irisHex: 0xf0c452,
    eyelidHex: 0x15803d,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.042, 0.014, 0.056]),
      max: Object.freeze([0.084, 0.07, 0.084]),
    }),
    center: Object.freeze([0.063, 0.042, 0.07]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0038,
    pupilShape: 'Round',
    irisHex: 0xf0c452,
    eyelidHex: 0x15803d,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const motionProfile = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "beak_peck_spur",
  emergentActions: Object.freeze(["preen", "dust_bathe", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: "avian",
  bendSign: -1,
  wingBind: "folded",

  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.62,
  wingAsymmetry: 0.05,
  glideRatio: 0.34,
  wingLag: 0.46,
  tailLag: 0.62,
  sway: 0.025,
  lateral: 0.015,
  counter: 0.05,
  crestLag: 0.32,
  breathHz: 0.90,
  breath: 0.005,
  curiosity: 0.40,
  jawOpen: 0.58,
  windup: 0.22,
  strike: 0.12,
  recovery: 0.26,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Delicate perching warbler talons: ankle pivots at y = 4 voxels, toes flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'talon_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'talon_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const WARBLER_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.28 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.28 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.28 }),
  neck: jointLimits('neck', false, { rx: [-0.4, 0.4], ry: [-0.36, 0.36], rz: [-0.14, 0.14], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.4], ry: [-0.42, 0.42], rz: [-0.14, 0.14], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.62], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.62 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18], bend: 0.22 }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94], bend: 0.18 }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94], bend: 0.18 }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74], bend: 0.16 }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18], bend: 0.22 }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94], bend: 0.18 }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94], bend: 0.18 }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74], bend: 0.16 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.74, 0.70], ry: [-0.26, 0.26], rz: [-0.22, 0.28], bend: 0.76 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.82, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.84 }),
  talon_L: jointLimits('talon_L', false, { rx: [-0.52, 0.52], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.54 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.74, 0.70], ry: [-0.26, 0.26], rz: [-0.28, 0.22], bend: 0.76 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.82, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.84 }),
  talon_R: jointLimits('talon_R', false, { rx: [-0.52, 0.52], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.54 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.48 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.42], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.58 }),
});

// Refined mossy-emerald & silver-white canopy warbler palette.
const PAL = Object.freeze({
  MOSS_DEEP: 0x166534,
  MOSS_MID: 0x15803d,
  MOSS_OLIVE: 0x4d7c0f,
  MOSS_SOFT: 0x65a30d,
  MOSS_LIGHT: 0x86efac,
  FLANK_SAGE: 0xd9f99d,
  BELLY_CREAM: 0xfefce8,
  THROAT_WARM: 0xfef3c7,
  CREST_BASE: 0xcbd5e1,
  CREST_SILVER: 0xe2e8f0,
  CREST_WHITE: 0xf8fafc,
  BEAK_UMBER: 0x78350f,
  LEG_BARK: 0x92400e,
  CLAW_DARK: 0x3b180c,
  EYE_DARK: 0x0f172a,
  EYE_GLINT: 0xffffff,
  GUM: 0x7c3b42,
  PALATE: 0x6b2c32,
  TONGUE: 0xb85862,
});

// Sleek arboreal warbler profile from slender tail (z = -25) through curved torso to pointed insectivore beak (z = 27).
const WARBLER_PROFILE = axialProfile([
  [-25, 11.4, 1.3, 0.85],
  [-18, 12.0, 2.6, 1.3],
  [-10, 12.8, 4.2, 3.0],
  [-3, 14.2, 6.0, 5.4],
  [4, 15.8, 6.6, 6.2],
  [10, 18.2, 5.6, 5.2],
  [14, 21.4, 4.5, 4.2],
  [18, 24.4, 5.0, 4.8],
  [21, 24.0, 3.5, 3.3],
  [23, 23.4, 1.8, 1.7],
  [25, 23.0, 1.0, 0.95],
  [27.5, 22.8, 0.55, 0.55],
]);

function shadeWoodlandWarbler(x, y, z) {
  const [cy, rx, ry] = WARBLER_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  // Slender pointed insectivore beak
  if (z >= 21.5) {
    return z >= 25.0 ? PAL.CLAW_DARK : PAL.BEAK_UMBER;
  }
  // Silver-white crown strip on top of head
  if (z >= 14.5 && ny > 0.58 && nx < 0.42) {
    return PAL.CREST_SILVER;
  }
  // Pale warm cream belly & singing throat
  if (ny < -0.18 && nx < 0.78) {
    return z >= 8 ? PAL.THROAT_WARM : PAL.BELLY_CREAM;
  }
  // Soft sage-tinted flanks
  if (ny < 0.18 && nx >= 0.65) {
    return PAL.FLANK_SAGE;
  }
  // Refined mossy-emerald dorsal plumage
  if (ny > 0.50) {
    return Math.floor(z + x) % 3 === 0 ? PAL.MOSS_SOFT : PAL.MOSS_MID;
  }
  return Math.floor(z) % 2 === 0 ? PAL.MOSS_OLIVE : PAL.MOSS_DEEP;
}

function shadeWarblerWingSlab(z, depth, bandStyle) {
  if (depth >= 2) return PAL.MOSS_DEEP;
  if (depth === 1) return bandStyle === 'tip' ? PAL.MOSS_DEEP : PAL.MOSS_OLIVE;
  if (bandStyle === 'inner' && (z === -2 || z === -3)) return PAL.CREST_SILVER;
  if (bandStyle === 'wrist' && z === -9) return PAL.CREST_WHITE;
  if (bandStyle === 'tip' && z <= -18) return PAL.CREST_WHITE;
  if (bandStyle === 'shoulder') return (z & 1) === 0 ? PAL.MOSS_SOFT : PAL.MOSS_MID;
  if (bandStyle === 'inner') return (z & 1) === 0 ? PAL.MOSS_MID : PAL.MOSS_SOFT;
  return PAL.MOSS_OLIVE;
}

function drawWarblerLegUpper(draw, hip, knee) {
  draw.rod(
    [
      [hip[0], hip[1], hip[2], 1.65],
      [(hip[0] + knee[0]) * 0.5, (hip[1] + knee[1]) * 0.5, (hip[2] + knee[2]) * 0.5, 1.3],
      [knee[0], knee[1], knee[2], 0.95],
    ],
    PAL.BELLY_CREAM
  );
}

function drawWarblerLegLower(draw, knee, ankle) {
  draw.rod(
    [
      [knee[0], knee[1] + 2.6, knee[2], 1.15],
      [knee[0], knee[1] + 0.4, knee[2], 0.92],
      [(knee[0] + ankle[0]) * 0.5, (knee[1] + ankle[1]) * 0.5, (knee[2] + ankle[2]) * 0.5 - 0.6, 0.78],
      [ankle[0], ankle[1] + 0.3, ankle[2], 0.72],
    ],
    PAL.LEG_BARK
  );
}

function drawWarblerTalon(draw, ankle, side) {
  // Ankle at y = 4; delicate 3-forward + 1-rear arboreal perching toes strictly flush at y = 0.
  const ax = ankle[0];
  const az = ankle[2];
  draw.rod(
    [
      [ax, 4.0, az, 0.8],
      [ax, 1.2, az + 0.5, 0.8],
    ],
    PAL.LEG_BARK
  );
  for (const [tx, tz] of [[-1.6 * side, 2.8], [0.0, 3.6], [1.6 * side, 2.8]]) {
    draw.rod(
      [
        [ax + tx * 0.35, 1.1, az + tz * 0.35, 0.62],
        [ax + tx * 0.95, 0.5, az + tz * 0.95, 0.46],
      ],
      PAL.LEG_BARK
    );
    draw.point(Math.round(ax + tx * 1.05), 0, Math.round(az + tz * 1.05), PAL.CLAW_DARK);
  }
  // Rear perching hallux flush at y = 0
  draw.rod(
    [
      [ax, 1.1, az - 0.4, 0.58],
      [ax, 0.4, az - 2.2, 0.44],
    ],
    PAL.LEG_BARK
  );
  draw.point(Math.round(ax), 0, Math.round(az - 2.5), PAL.CLAW_DARK);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 24, 18];
  const mouth = oralSculpt(WARBLER_PROFILE, {
    hinge,
    lip: (z) => 23.2 - Math.max(0, z - 21) * 0.1,
    tip: 27.5,
    baleen: false,
    skin: shadeWoodlandWarbler,
    gum: PAL.GUM,
    palate: PAL.PALATE,
    tongue: PAL.TONGUE,
  });

  const plugS1 = loftSocketPlug(WARBLER_PROFILE, -2, -1, 0.34, 2);
  const plugS2 = loftSocketPlug(WARBLER_PROFILE, 5, -1, 0.34, 2);
  const plugNeck = loftSocketPlug(WARBLER_PROFILE, 11, -1, 0.36, 2);
  const plugHead = loftSocketPlug(WARBLER_PROFILE, 15, -1, 0.38, 2);
  const plugT0 = loftSocketPlug(WARBLER_PROFILE, -10, 1, 0.36, 2);
  const plugT1 = loftSocketPlug(WARBLER_PROFILE, -18, 1, 0.38, 2);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: { ...mouth.meta, back: 19, tip: 25 },
    limits: WARBLER_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });
  const _origBone = model.bone.bind(model);
  model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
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
      if (boneName === 'head') {
        // Option B recessed eye socket seated 1v inward at |x| = 4 with flush green head-plumage rim (zero protruding goggles)
        for (const s of [-1, 1]) {
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = 0; oz <= 1; oz++) {
              clearSem(s * 6, 25 + oy, 19 + oz);
              clearSem(s * 5, 25 + oy, 19 + oz);
              clearSem(s * 4, 25 + oy, 19 + oz);
              stampSem(s * 3, 25 + oy, 19 + oz, 0x111014, 1);
              const isPupil = oy === 1 && oz === 1;
              stampSem(s * 4, 25 + oy, 19 + oz, isPupil ? 0xf2f6fa : (oy === 0 && oz === 0 ? 0x181c22 : 0xf0c452), 'eye_cornea');
            }
            stampSem(s * 4, 25 + oy, 18, PAL.MOSS_DEEP, 1);
          }
          for (let oz = 0; oz <= 1; oz++) {
            clearSem(s * 6, 27, 19 + oz);
            clearSem(s * 5, 27, 19 + oz);
            clearSem(s * 6, 24, 19 + oz);
            clearSem(s * 5, 24, 19 + oz);
            stampSem(s * 4, 27, 19 + oz, PAL.MOSS_MID, 'eyelid_skin');
            stampSem(s * 3, 27, 19 + oz, PAL.MOSS_DEEP, 'eyelid_skin');
            stampSem(s * 4, 24, 19 + oz, PAL.MOSS_OLIVE, 'eyelid_skin');
          }
        }
        // Strictly enclosed interior throat bulkhead (z = 18..19) + interior-only vaulted palate (z = 21..22)
        for (let z = 18; z <= 19; z++) {
          for (let x = -2; x <= 2; x++) {
            for (let y = 22; y <= 26; y++) stampSem(x, y, z, mouth.meta.throat, 1);
            stampSem(x, 21, z, PAL.THROAT_WARM, 1);
            stampSem(x, 27, z, PAL.MOSS_MID, 1);
          }
          for (const sx of [-3, 3]) {
            for (let y = 22; y <= 26; y++) stampSem(sx, y, z, PAL.MOSS_DEEP, 1);
          }
        }
        for (let z = 21; z <= 22; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yRoof = ax <= 1 ? 25 : 23;
            for (let y = 18; y < yRoof; y++) clearSem(x, y, z);
            stampSem(x, yRoof, z, ax === 0 ? PAL.PALATE : (ax === 1 ? PAL.MOSS_MID : PAL.THROAT_WARM), 1);
          }
          stampSem(0, 26, z, PAL.MOSS_MID, 1);
        }
        stampSem(0, 25, 23, PAL.BEAK_UMBER, 1);
        for (let z = 22; z <= 25; z++) clearSem(0, 22, z);
      } else if (boneName === 'jaw') {
        // Solid TMJ hinge anchor inside head throat bulkhead (z = 18..20)
        for (let z = 18; z <= 20; z++) {
          for (let x = -2; x <= 2; x++) {
            for (let y = 22; y <= 24; y++) stampSem(x, y, z, PAL.THROAT_WARM, 1);
          }
        }
        // Interior-only tongue trough at skull base (z = 21..22), capped below & sides by natural feathers
        for (let z = 21; z <= 22; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax <= 1 ? 21 : 23;
            for (let y = yTop + 1; y <= 25; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, 20, z, PAL.THROAT_WARM, 1);
              stampSem(0, 21, z, PAL.TONGUE, 1);
            } else if (ax === 1) {
              stampSem(x, 20, z, PAL.THROAT_WARM, 1);
              stampSem(x, 21, z, PAL.THROAT_WARM, 1);
            } else {
              for (let y = 20; y <= 23; y++) stampSem(x, y, z, PAL.THROAT_WARM, 1);
            }
          }
        }
        for (let x = -1; x <= 1; x++) {
          stampSem(x, 21, 23, PAL.THROAT_WARM, 1);
          stampSem(x, 22, 23, PAL.LEG_BARK, 1);
        }
      }
    });
  };

  const _songHex = (p) => ((p.r & 255) << 16) | ((p.g & 255) << 8) | (p.b & 255);
  const _songDist = (a, b) => {
    const dr = ((a >>> 16) & 255) - ((b >>> 16) & 255);
    const dg = ((a >>> 8) & 255) - ((b >>> 8) & 255);
    const db = (a & 255) - (b & 255);
    return dr * dr + dg * dg + db * db;
  };
  _i6w13WrapRigMaterials(model, 'feather', (bn, p) => {
    const rgb = _songHex(p);
    if (/beak|bill|jaw/i.test(bn)) {
      if (_songDist(rgb, PAL.GUM) <= 64 || _songDist(rgb, PAL.PALATE) <= 64 || _songDist(rgb, PAL.TONGUE) <= 64) return 'skin_living';
      return 'plaster';
    }
    if (/leg|foot|toe|claw|tars/i.test(bn)) {
      return _songDist(rgb, PAL.CLAW_DARK) <= 120 ? 'plaster' : 'scale';
    }
    if (/head/i.test(bn)) {
      if (_songDist(rgb, PAL.BEAK_UMBER) <= 120 || _songDist(rgb, PAL.CLAW_DARK) <= 120) return 'plaster';
      if (_songDist(rgb, PAL.GUM) <= 64 || _songDist(rgb, PAL.PALATE) <= 64 || _songDist(rgb, PAL.TONGUE) <= 64) return 'skin_living';
    }
    return 'feather';
  });


  const part = wrapPart(sculptor(model));

  const addWarblerCap = (draw, zEdge, dir) => {
    const [cy, rx0, ry0] = WARBLER_PROFILE(zEdge);
    for (let i = 1; i <= 3; i++) {
      const z = zEdge + dir * i;
      const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
      const rx = rx0 * scale;
      const ry = ry0 * scale;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
          const d = Math.hypot(x / rx, (y - cy) / ry);
          if (d <= 1.0) {
            draw.point(x, y, z, shadeWoodlandWarbler(x, y, z, (y - cy) / ry, x / rx, 0));
          }
        }
      }
    }
  };

  // --- DELICATE WOODLAND WARBLER TORSO & SINGING THROAT (spine_0..spine_2, neck) ---
  part('spine_0', 'root', [0, 13.8, -6], [-8, 7, -12], [8, 21, 1], (draw) => {
    draw.loft(WARBLER_PROFILE, -10, -2, shadeWoodlandWarbler);
    addWarblerCap(draw, -2, 1);
  });

  part('spine_1', 'spine_0', [0, 15.2, -2], [-9, 8, -5], [9, 23, 8], (draw) => {
    plugS1.draw(draw.loft, PAL.MOSS_DEEP);
    draw.loft(WARBLER_PROFILE, -2, 5, shadeWoodlandWarbler);
    addWarblerCap(draw, 5, 1);
  });

  part('spine_2', 'spine_1', [0, 17.0, 5], [-9, 9, 2], [9, 25, 14], (draw) => {
    plugS2.draw(draw.loft, PAL.MOSS_DEEP);
    draw.loft(WARBLER_PROFILE, 5, 11, shadeWoodlandWarbler);
  });

  part('neck', 'spine_2', [0, 19.6, 11], [-7, 14, 8], [7, 27, 18], (draw) => {
    plugNeck.draw(draw.loft, PAL.THROAT_WARM);
    draw.loft(WARBLER_PROFILE, 11, 15, shadeWoodlandWarbler);
  });

  // --- ERECT SILVER-WHITE CRESTED WARBLER HEAD & POINTED BEAK (head, jaw) ---
  part('head', 'neck', [0, 23, 15], [-8, 18, 10], [8, 36, 30], (draw) => {
    plugHead.draw(draw.loft, PAL.MOSS_MID);
    draw.loft(WARBLER_PROFILE, 15, 22, (x, y, z) => {
      if (z >= 21 && y < 23 && Math.abs(x) <= 2) return null;
      return shadeWoodlandWarbler(x, y, z);
    });
    // Slender pointed dark-umber upper insectivore warbler beak (no oversized pink oralSculpt condyle)
    draw.rod(
      [
        [0, 24.0, 21.2, 1.75],
        [0, 23.7, 23.8, 1.2],
        [0, 23.2, 26.5, 0.72],
        [0, 22.9, 28.4, 0.45],
      ],
      (x, y, z) => (z >= 26.0 ? PAL.CLAW_DARK : PAL.BEAK_UMBER)
    );
    draw.point(0, 23, 29, PAL.CLAW_DARK);
    // Erect silver-white fine feather crest standing delicately atop the crown
    const silverPlumes = [
      [0, 28.0, 19.2, 0, 33.8, 18.0],
      [0, 28.2, 17.6, 0, 34.8, 15.6],
      [0, 27.8, 16.0, 0, 32.6, 13.0],
      [1.3, 27.8, 17.8, 2.0, 32.2, 15.6],
      [-1.3, 27.8, 17.8, -2.0, 32.2, 15.6],
    ];
    for (const [x0, y0, z0, x1, y1, z1] of silverPlumes) {
      draw.rod(
        [
          [x0, y0, z0, 0.95],
          [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5, 0.72],
          [x1, y1, z1, 0.45],
        ],
        (x, y) => (y > y1 - 1.4 ? PAL.CREST_WHITE : PAL.CREST_SILVER)
      );
      draw.point(Math.round(x1), Math.round(y1 + 0.5), Math.round(z1), PAL.CREST_WHITE);
    }
    // Option B eyes are sculpted cleanly inside the bone post-pass above (zero protruding outer dots)
  });

  part('jaw', 'head', hinge, [-4, 19, 18], [4, 25, 29], (draw) => {
    // Slender tucked lower warbler mandible (solid on both LOD0 and LOD1)
    draw.rod(
      [
        [0, 22.4, 20.6, 1.4],
        [0, 22.4, 23.2, 1.0],
        [0, 22.5, 26.2, 0.65],
      ],
      (x, y, z) => (z >= 25.0 ? PAL.CLAW_DARK : PAL.LEG_BARK)
    );
  });

  // --- 4-SEGMENT SOLID FOLDED -Z AVIAN WINGS (3-voxel-thick flank-hugging feather slabs) ---
  for (const w of [
    { suffix: 'L', side: -1 },
    { suffix: 'R', side: 1 },
  ]) {
    const s = w.side;
    const xBounds = (loA, hiA) => (s < 0 ? [evenLo(-hiA), -loA] : [evenLo(loA), hiA]);

    const [sx0, sx1] = xBounds(3, 10);
    part(
      `wing_${w.suffix}_shoulder`,
      'spine_2',
      [s * 6, 17, 6],
      [sx0, evenLo(12), evenLo(-2)],
      [sx1, 22, 10],
      (draw) => {
        for (let z = 0; z <= 8; z++) {
          const t = (8 - z) / 8;
          const [cy, rx] = WARBLER_PROFILE(z);
          const yBot = Math.round(cy - 2.4 - t * 0.6);
          const yTop = Math.round(cy + 3.8 - t * 0.4);
          for (let y = yBot; y <= yTop; y++) {
            const bulge = Math.max(0, 1.3 - Math.abs(y - (yBot + yTop) * 0.5) * 0.28);
            const xOut = Math.round(rx + 0.5 + bulge);
            for (let d = 0; d <= 2; d++) {
              draw.point(s * Math.max(1, xOut - d), y, z, shadeWarblerWingSlab(z, d, 'shoulder'));
            }
          }
        }
      }
    );

    const [ix0, ix1] = xBounds(3, 10);
    part(
      `wing_${w.suffix}_inner`,
      `wing_${w.suffix}_shoulder`,
      [s * 6, 16, 0],
      [ix0, evenLo(10), evenLo(-9)],
      [ix1, 21, 3],
      (draw) => {
        for (let z = -7; z <= 1; z++) {
          const t = (1 - z) / 8;
          const [cy, rx] = WARBLER_PROFILE(z);
          const yBot = Math.round(cy - 2.6 + t * 0.3);
          const yTop = Math.round(cy + 3.6 - t * 0.8);
          for (let y = yBot; y <= yTop; y++) {
            const bulge = Math.max(0, 1.3 - Math.abs(y - (yBot + yTop) * 0.5) * 0.28);
            const xOut = Math.round(rx + 0.6 + bulge);
            for (let d = 0; d <= 2; d++) {
              draw.point(s * Math.max(1, xOut - d), y, z, shadeWarblerWingSlab(z, d, 'inner'));
            }
          }
        }
      }
    );

    const [wx0, wx1] = xBounds(2, 9);
    part(
      `wing_${w.suffix}_wrist`,
      `wing_${w.suffix}_inner`,
      [s * 5, 14, -6],
      [wx0, evenLo(10), evenLo(-16)],
      [wx1, 19, -4],
      (draw) => {
        for (let z = -14; z <= -6; z++) {
          const t = (-6 - z) / 8;
          const [cy, rx] = WARBLER_PROFILE(z);
          const yBot = Math.round(cy - 1.8 + t * 0.8);
          const yTop = Math.round(cy + 2.8 - t * 1.1);
          const xOut = Math.round(rx + 0.8 - t * 0.4);
          for (let y = yBot; y <= Math.max(yBot + 1, yTop); y++) {
            for (let d = 0; d <= 2; d++) {
              draw.point(s * Math.max(1, xOut - d), y, z, shadeWarblerWingSlab(z, d, 'wrist'));
            }
          }
        }
      }
    );

    const [tx0, tx1] = xBounds(1, 7);
    part(
      `wing_${w.suffix}_tip`,
      `wing_${w.suffix}_wrist`,
      [s * 3, 13, -13],
      [tx0, evenLo(10), evenLo(-22)],
      [tx1, 17, -11],
      (draw) => {
        for (let z = -20; z <= -12; z++) {
          const t = (-12 - z) / 8;
          const [cy, rx] = WARBLER_PROFILE(z);
          const yBot = Math.round(cy - 0.8 + t * 0.5);
          const yTop = Math.round(cy + 1.8 - t * 0.9);
          const xOut = Math.round(rx + 0.8 - t * 0.8);
          for (let y = yBot; y <= Math.max(yBot + 1, yTop); y++) {
            for (let d = 0; d <= 2; d++) {
              draw.point(s * Math.max(1, xOut - d), y, z, shadeWarblerWingSlab(z, d, 'tip'));
            }
          }
        }
      }
    );
  }

  // --- DELICATE PERCHING WOODLAND WARBLER LEGS & TALONS ---
  for (const leg of [
    { suffix: 'L', side: -1 },
    { suffix: 'R', side: 1 },
  ]) {
    const s = leg.side;
    const hip = [s * 3.6, 11.4, -1.0];
    const knee = [s * 4.2, 7.6, -2.6];
    const ankle = [s * 4.0, 4.0, -0.5];
    const xMin = Math.floor(Math.min(hip[0], knee[0], ankle[0]) - 4);
    const xMax = Math.ceil(Math.max(hip[0], knee[0], ankle[0]) + 4);

    part(`leg_${leg.suffix}_upper`, 'spine_0', hip, [xMin, 5, -6], [xMax, 14, 3], (draw) => {
      drawWarblerLegUpper(draw, hip, knee);
    });
    part(`leg_${leg.suffix}_lower`, `leg_${leg.suffix}_upper`, knee, [xMin, 2, -6], [xMax, 12, 4], (draw) => {
      draw.rod([[knee[0], knee[1] + 1.4, knee[2], 1.55], [knee[0], knee[1] - 0.6, knee[2], 1.45]], PAL.LEG_BARK);
      drawWarblerLegLower(draw, knee, ankle);
      draw.rod([[ankle[0], ankle[1] + 1.4, ankle[2] - 0.2, 1.35], [ankle[0], ankle[1] - 0.4, ankle[2], 1.35]], PAL.LEG_BARK);
    });
    part(`talon_${leg.suffix}`, `leg_${leg.suffix}_lower`, ankle, [xMin, 0, -5], [xMax, 6, 5], (draw) => {
      draw.rod([[ankle[0], ankle[1] + 1.2, ankle[2], 1.35], [ankle[0], ankle[1] - 0.8, ankle[2], 1.3]], PAL.LEG_BARK);
      drawWarblerTalon(draw, ankle, s);
    });
  }

  // --- TWO-SEGMENT SILVER-EDGED WARBLER TAIL (tail_0 -> tail_1) ---
  part('tail_0', 'spine_0', [0, 12.6, -10], [-6, 8, -20], [6, 16, -8], (draw) => {
    plugT0.draw(draw.loft, PAL.MOSS_DEEP);
    draw.loft(WARBLER_PROFILE, -18, -10, shadeWoodlandWarbler);
  });

  part('tail_1', 'tail_0', [0, 12.0, -18], [-7, 9, -29], [7, 16, -16], (draw) => {
    plugT1.draw(draw.loft, PAL.MOSS_DEEP);
    draw.loft(WARBLER_PROFILE, -25, -18, shadeWoodlandWarbler);
    // Slender silver-edged outer warbler tail feathers
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 1.2, 11.6, -19.5, 0.95],
          [side * 2.6, 11.4, -24.5, 0.80],
          [side * 3.6, 11.2, -28.0, 0.45],
        ],
        (x, y, z) => (z < -25.0 ? PAL.CREST_WHITE : PAL.MOSS_LIGHT)
      );
    }
  });

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w8aOrig_build(opts = {}) {
  return buildVisual(opts);
}

export class SilverCrestSongbirdAsset extends NaturalFaunaSizeTierArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '银冠林莺',
      nameEn: 'Silver-Crested Woodland Warbler',
      lore: '栖息于翠环古木花冠层的娇小鸣禽，头顶立有银白细羽小冠，背部呈淡雅青苔绿，清晨常立于茶轩藤拱枝头婉转啼鸣。',
      rigCategory: 'avian',
      sizeTier: 'tiny_critter',
      bodySizeM: 0.24,
      voxelSizeMeters: VOXEL_SIZE_M,
      habitatMedium: 'arboreal_avian',
      dietType: 'insectivore',
      tags: ['cultures', 'concord_emerald_bough', 'fauna', 'tiny_critter', 'arboreal_avian', 'songbird'],
      availableActions,
      motionProfile,
      motionFit,
      surfaceCraftTier: MASTER,
      contractVersion: CONTRACT_VERSION,
      canonicalUnits: CANONICAL_UNITS,
      canonicalCoordinates: CANONICAL_COORDINATES,
    });
  }

  buildVisual(opts = {}) {
    return buildVisual(opts);
  }
}

function _w8aOrig_createInstance() {
  return new SilverCrestSongbirdAsset();
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ITEM_ID,
  packId: PACK_ID,
  name: '银冠林莺',
  nameEn: 'Silver-Crested Woodland Warbler',
  domain: 'cultures',
  rigCategory: 'avian',
  sizeTier: 'tiny_critter',
  voxelSizeMeters: VOXEL_SIZE_M,
  availableActions,
  motionProfile,
  motionFit,
  buildVisual,
  build,
  createInstance,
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


function _i6w13RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w13WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w13RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
