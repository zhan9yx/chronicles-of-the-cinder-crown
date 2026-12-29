/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_hollow_woodpecker.js
 * S5_PHASE2 Wave P2F20 Seat neon04:
 * `c10_amb_hollow_woodpecker` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 树洞啄木鸟 / Tree-Hollow Spotted Woodpecker.
 *
 * Creature V3.2 upgrades:
 * - Unified axial body loft (`axialProfile` + `sculptor` + `loftSocketPlug`) from stiff pointed
 *   prop tail (`tail_0`) through upright pied body, shock-absorbing neck (`neck_0`), and
 *   crisp black-and-white striped head (`head`).
 * - Vivid crimson crown crest (`crest_0`) and strong straight chisel-like drumming beak
 *   with a solid continuously tapered silhouette and tucked hinged lower mandible (`jaw`).
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`) with crisp
 *   pied black-and-white barred flight feathers.
 * - Gripping zygodactyl toes (2 forward, 2 backward on `foot_L`, `foot_R`) strictly flush at
 *   `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`) and bipedal
 *   `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` drumming anchor).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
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
        -0.0204,
        0.0136,
        0.0272
      ],
      "max": [
        -0.0136,
        0.0272,
        0.0408
      ]
    },
    "center": [
      -0.017,
      0.0204,
      0.034
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0068,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 1842722,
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
        0.0136,
        0.0136,
        0.0272
      ],
      "max": [
        0.0204,
        0.0272,
        0.0408
      ]
    },
    "center": [
      0.017,
      0.0204,
      0.034
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0068,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 1842722,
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


export const ASSET_ID = 'c10_amb_hollow_woodpecker';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE_M = 0.0068; // 6.8mm per voxel (~0.30m tall woodland woodpecker)

const evenLo = (v) => Math.floor(v / 2) * 2;

function resolveColor(c, x, y, z) {
  let out = c;
  while (typeof out === 'function') out = out(x, y, z);
  return out;
}

/* ============================================================================
 * 1. Pied Woodpecker Palette (Jet Black, Snow White, Crimson Crest, Slate Bill)
 * ========================================================================== */

const PAL = Object.freeze({
  blackJet: paint('feather', 0x1f222a),
  blackSlate: paint('feather', 0x2e333e),
  blackSheen: paint('feather', 0x3d4452),
  whiteSnow: paint('feather', 0xf4f2eb),
  whiteWarm: paint('feather', 0xe5e1d4),
  whiteShade: paint('feather', 0xc9c5b7),
  underCore: paint('feather', 0xd6d2c5),
  crimsonBright: paint('feather', 0xdc2626),
  crimsonDeep: paint('feather', 0xa61c22),
  crimsonTip: paint('feather', 0xef4444),
  beakDark: paint('plaster', 0x2b313c),
  beakMid: paint('plaster', 0x454f5e),
  beakTip: paint('plaster', 0x181c24),
  eyeDark: 0x101216,
  eyeGlint: 0xfbf9f2,
  eyeRing: 0xd9d5c8,
  throat: 0x4a1f26,
  gum: 0x2e2420,
  palate: 0xa45c67,
  tongue: 0xc66e7b,
  footSlate: paint('scale', 0x4d535e),
  footLight: paint('scale', 0x676f7d),
  clawDark: paint('plaster', 0x1d2026),
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Bipedal Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0272, 0.0068, 0.0204]),
      max: Object.freeze([-0.0136, 0.034, 0.0476]),
    }),
    center: Object.freeze([-0.0204, 0.0204, 0.034]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0068,
    pupilShape: 'Round',
    irisHex: 0x17181c,
    eyelidHex: 0x1c1e22,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0204, 0.0068, 0.0204]),
      max: Object.freeze([0.034, 0.034, 0.0476]),
    }),
    center: Object.freeze([0.0272, 0.0204, 0.034]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0068,
    pupilShape: 'Round',
    irisHex: 0x17181c,
    eyelidHex: 0x1c1e22,
    nocturnal: false,
  }),
]);

export const WOODPECKER_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.68,
  sway: 0.075,
  lateral: 0.018,
  counter: 0.08,
  wingLag: 0.44,
  wingAsymmetry: 0.06,
  glideRatio: 0.24,
  tailLag: 0.42,
  crestLag: 0.16,
  breathHz: 1.05,
  breath: 0.015,
  curiosity: 0.24,
  windup: 0.2,
  strike: 0.18,
  recovery: 0.34,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const WOODPECKER_AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const WOODPECKER_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.58], ry: [-0.68, 0.68], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.52, 0.62], ry: [-0.65, 0.65], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.26], ry: [0, 0], rz: [0, 0] }),
  crest_0: jointLimits('crest_0', false, { rx: [-0.42, 0.38], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.18, 0.52] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.52, 0.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-0.85, 1.15] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-1.15, 0.85] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.24, 0.24], ry: [-0.20, 0.20], rz: [-0.85, 1.15] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.24, 0.24], ry: [-0.20, 0.20], rz: [-1.15, 0.85] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-0.85, 1.15] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-1.15, 0.85] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.45, 0.45], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.45, 0.45], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.85, 0.1], ry: [-0.1, 0.1], rz: [-0.1, 0.1] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.85, 0.1], ry: [-0.1, 0.1], rz: [-0.1, 0.1] }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.3, 0.35], ry: [-0.1, 0.1], rz: [-0.1, 0.1] }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.3, 0.35], ry: [-0.1, 0.1], rz: [-0.1, 0.1] }),
});

// Continuous upright woodpecker axial profile [z, centreY, rx, ry] from stiff pointed prop tail (-26) to straight chisel beak (+32)
const WOODPECKER_SECTIONS = axialProfile([
  [-26, 7.2, 1.1, 0.85],
  [-21, 9.6, 2.2, 1.25],
  [-16, 12.2, 3.2, 1.85],
  [-11, 14.8, 4.8, 4.2],
  [-6, 17.6, 6.4, 5.8],
  [0, 20.8, 7.0, 6.6],
  [6, 24.4, 6.4, 6.0],
  [10, 28.4, 4.8, 4.6],
  [14, 33.4, 5.2, 5.0],
  [18, 35.6, 5.5, 5.2],
  [21, 35.5, 4.6, 4.4],
  [24, 35.2, 3.2, 3.4],
  [28, 35.0, 2.2, 2.5],
  [31, 35.0, 1.4, 1.6],
  [32, 35.0, 1.0, 1.1],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const WOODPECKER_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.012]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.012]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.13]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Pied Plumage & Facial Pattern Shaders
 * ========================================================================== */

function shadeWoodpeckerBody(x, y, z, v) {
  const ax = Math.abs(x);
  // Crimson undertail coverts at lower rump
  if (z <= -8 && v < -0.25) return PAL.crimsonBright;
  // Crisp white breast & belly
  if (v < -0.05) {
    return (Math.abs(x + y) % 5 === 0) ? PAL.whiteWarm : PAL.whiteSnow;
  }
  // White scapular shoulder patches on upper back
  if (ax >= 3 && ax <= 6 && z >= -4 && z <= 4 && v >= 0.25) {
    return PAL.whiteSnow;
  }
  // Jet-black back & nape mantle with subtle feather sheen
  if (v >= 0.18) {
    return (Math.abs(x + z) % 4 === 0) ? PAL.blackSlate : PAL.blackJet;
  }
  // Crisp pied transition along flank
  return ax >= 5 && z >= -2 && z <= 7 ? PAL.whiteShade : PAL.blackJet;
}

function shadeWoodpeckerHead(x, y, z) {
  // Straight dark slate chisel bill from z >= 22
  if (z >= 22) {
    if (z >= 29) return PAL.beakTip;
    if (y >= 36 || Math.abs(x) <= 1) return PAL.beakMid;
    return PAL.beakDark;
  }
  const ax = Math.abs(x);
  // Vivid crimson crown & nape cap
  if (y >= 39 && z <= 19 && ax <= 4) {
    return z <= 15 ? PAL.crimsonBright : PAL.crimsonDeep;
  }
  // Jet-black forehead & lores
  if (y >= 38 && z > 19) return PAL.blackJet;
  // Crisp white cheek patch framed by black eye-stripe and black malar stripe
  if (ax >= 3 && y >= 33 && y <= 38 && z >= 13 && z <= 21) {
    if (y === 37 && z >= 15 && z <= 21) return PAL.blackJet; // eye stripe
    if (y === 33 && z >= 15 && z <= 21) return PAL.blackJet; // malar moustache stripe
    return PAL.whiteSnow;
  }
  // Crisp white chin & throat
  if (y <= 33 && z >= 14) return PAL.whiteSnow;
  // Jet-black hindneck & crown sides
  if (z <= 16) return PAL.blackJet;
  return PAL.whiteWarm;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Metadata, Bounds, Colliders, Budget & Icon Recipe
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.09, y: 0.0, z: -0.19 }),
  max: Object.freeze({ x: 0.09, y: 0.34, z: 0.24 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'woodpecker_body',
    center: Object.freeze({ x: 0, y: 0.16, z: 0.02 }),
    radius: 0.08,
    height: 0.28,
  }),
]);

const BUDGET = Object.freeze({
  maxVertices: 48000,
  maxTriangles: 28000,
  maxDrawCalls: 4,
  lodLevels: 2,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  category: 'fauna',
  palette: Object.freeze(['#1f222a', '#f4f2eb', '#dc2626', '#2b313c']),
  silhouette: 'avian_woodpecker_perched',
});

const CREATURE_META = Object.freeze({
  ecologicalGroup: 'forest_and_meadow',
  polityId: 'concord_emerald_bough',
  sizeTier: 'tiny_critter',
  bodySizeM: 0.26,
  rigCategory: 'avian',
  habitatMedium: 'arboreal_avian',
  dietType: 'insectivore',
  familyId: 'fam_c10_canopy_picid',
  biomeTags: Object.freeze(['temperate_forest', 'old_growth_woodland']),
  climateTags: Object.freeze(['temperate', 'cool']),
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 34, 17];

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { back: 18, tip: 23, palate: 0xd4847e, tongue: 0xe29892, throat: 0x4a1f26 },
    limits: WOODPECKER_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? WOODPECKER_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? WOODPECKER_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? WOODPECKER_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';
      const isDrum = clip === 'attack' || clip === 'attack_bite' || clip === 'special';
      const isWalk = clip === 'walk' || clip === 'run';

      // Vivid crimson crest bristle & rapid woodpecker drumming cadence
      if (n.name === 'crest_0') {
        n.rotation.x = isDrum
          ? -0.28 + 0.14 * Math.sin(t * 16.0)
          : isWalk
            ? -0.06 + 0.1 * Math.sin(t * 14.0)
            : -0.05 + 0.06 * Math.sin(t * 2.4);
      }
      if (isWalk) {
        const bob = Math.sin(t * 14.0);
        if (n.name === 'neck_0') n.rotation.x += 0.2 * bob;
        if (n.name === 'head') n.rotation.x -= 0.14 * bob;
      }
      if (n.name === 'head' && isDrum) {
        n.rotation.x += 0.34 + 0.22 * Math.sin(t * 18.0);
      }
      if (n.name === 'neck_0' && isDrum) {
        n.rotation.x += 0.28 + 0.14 * Math.sin(t * 18.0 - 0.3);
      }
      if (n.name === 'tail_0') {
        n.rotation.x = isFly || isGlide ? 0.18 : isWalk ? -0.08 - 0.1 * Math.sin(t * 14.0) : -0.08 + 0.03 * Math.sin(t * 2.2);
      }
    },
  });

  const _w13HexLut = new Map([
    [0x2b313c, 'plaster'], // beakDark
    [0x454f5e, 'plaster'], // beakMid
    [0x181c24, 'plaster'], // beakTip
    [0x1d2026, 'plaster'], // clawDark
    [0x4d535e, 'scale'],   // footSlate
    [0x676f7d, 'scale'],   // footLight
    [0x4a1f26, 'skin_living'], // throat
    [0x2e2420, 'skin_living'], // gum
    [0xa45c67, 'skin_living'], // palate
    [0xc66e7b, 'skin_living'], // tongue
  ]);
  _i6w13WrapRigMaterials(rigHandle, 'feather', (bn, p) => {
    const rgb = (p.r << 16) | (p.g << 8) | p.b;
    if (_w13HexLut.has(rgb)) return _w13HexLut.get(rgb);
    if (/beak|bill|jaw|claw|talon/i.test(bn)) return 'plaster';
    if (/leg|foot|tars|shank/i.test(bn)) return 'scale';
    return 'feather';
  });

  const rawPart = sculptor(rigHandle);
  const part = (name, parent, pivot, lo, hi, drawFn) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, rod, loft }) => {
      const [ox, oy, oz] = lo;
      const safePoint = (x, y, z, color) => {
        const hex = resolveColor(color, x, y, z);
        if (hex != null) point(x, y, z, hex);
      };
      const safeRod = (nodes, color) =>
        rod(
          nodes,
          typeof color === 'function'
            ? (lx, ly, lz) => resolveColor(color, lx + ox, ly + oy, lz + oz)
            : color
        );
      const safeLoft = (profile, start, end, shade) =>
        loft(profile, start, end, (x, y, z, v, u, depth) => {
          const out = typeof shade === 'function' ? shade(x, y, z, v, u, depth) : shade;
          return resolveColor(out, x, y, z);
        });
      drawFn({ point: safePoint, rod: safeRod, loft: safeLoft });
    });
  const partEye = (name, parent, pivot, lo, hi, drawFn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const localPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const hex = resolveColor(col, x, y, z);
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (hex != null && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, hex, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      localPart(name, parent, pivot, lo, hi, ({ point, rod, loft }) => {
        const [ox, oy, oz] = lo;
        const safePoint = (x, y, z, color) => {
          const hex = resolveColor(color, x, y, z);
          if (hex != null) point(x, y, z, hex);
        };
        const safeRod = (nodes, color) =>
          rod(nodes, typeof color === 'function' ? (lx, ly, lz) => resolveColor(color, lx + ox, ly + oy, lz + oz) : color);
        const safeLoft = (profile, start, end, shade) =>
          loft(profile, start, end, (x, y, z, v, u, depth) => {
            const out = typeof shade === 'function' ? shade(x, y, z, v, u, depth) : shade;
            return resolveColor(out, x, y, z);
          });
        drawFn({ point: safePoint, rod: safeRod, loft: safeLoft }, setMat, clearMat);
      });
    });

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY CHAIN: tail_0 <- pelvis -> torso -> neck_0
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', pivot: -6, from: -11, to: -3, plugDir: 0 },
    { name: 'tail_0', parent: 'pelvis', pivot: -11, from: -26, to: -12, plugDir: 1, isTail: true },
    { name: 'torso', parent: 'pelvis', pivot: -2, from: -2, to: 7, plugDir: -1 },
    { name: 'neck_0', parent: 'torso', pivot: 8, from: 8, to: 12, plugDir: -1 },
  ];

  for (const { name, parent, pivot, from, to, plugDir, isTail } of axialSpecs) {
    const plug = plugDir !== 0 ? loftSocketPlug(WOODPECKER_SECTIONS, pivot, plugDir, 0.55, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 2);
    const zHi = Math.max(to, plug ? plug.to : to) + (name === 'pelvis' ? 4 : 2);
    const [py] = WOODPECKER_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-11), evenLo(4), zLo],
      [11, 40, zHi],
      ({ loft, rod, point }) => {
        if (plug) {
          const recessedProfile = (z) => {
            const [cy, rx, ry] = WOODPECKER_SECTIONS(z);
            return [cy, Math.max(1.0, rx - 1.2), Math.max(1.0, ry - 1.2)];
          };
          loft(recessedProfile, plug.from, plug.to, (_x, _y, _z, v) =>
            v < -0.05 ? PAL.whiteSnow : PAL.underCore
          );
        }
        if (parent !== 'root') {
          const [cy, w, h] = WOODPECKER_SECTIONS(pivot);
          const hubR = Math.max(1.8, Math.min(w, h) - 0.7);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-26, Math.min(32, pivot + dir * 3));
          const [pCy] = WOODPECKER_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(WOODPECKER_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            // Stiff pointed black prop tail with white-barred outer rectrices
            const ax = Math.abs(x);
            if (ax >= 2 && Math.abs(Math.round(z)) % 3 === 0) return PAL.whiteSnow;
            return ax <= 1 ? PAL.blackJet : PAL.blackSlate;
          }
          return shadeWoodpeckerBody(x, y, z, v);
        }, { capStart: true, capEnd: true });

        if (name === 'pelvis') {
          const [cy] = WOODPECKER_SECTIONS(to);
          const cyR = Math.round(cy);
          for (const [dz, rx, ry] of [[1, 3, 2], [2, 2, 1], [3, 1, 1]]) {
            const z = to + dz;
            for (let y = cyR - ry; y <= cyR + ry; y++) {
              for (let x = -rx; x <= rx; x++) {
                const nx = x / (rx + 0.35);
                const ny = (y - cyR) / (ry + 0.35);
                if (nx * nx + ny * ny <= 1.0) {
                  point(x, y, z, shadeWoodpeckerBody(x, y, z, ny * 0.5 + 0.5));
                }
              }
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD & SLEEK STRAIGHT CHISEL DRUMMING BEAK (no protruding maroon throat or teeth)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(WOODPECKER_SECTIONS, 14, -1, 0.55, 2);
  partEye('head',
    'neck_0',
    [0, 35, 15],
    [evenLo(-8), evenLo(28), evenLo(Math.min(10, headPlug.from))],
    [8, 42, 35], ({ point, loft }, setMat, clearMat) => {
      // Recessed socket plug strictly inside neck_0 with matching white ventral / black dorsal plumage
      loft(
        (z) => {
          const [cy, rx, ry] = WOODPECKER_SECTIONS(z);
          return [cy, Math.max(1.0, rx - 1.2), Math.max(1.0, ry - 1.2)];
        },
        headPlug.from,
        headPlug.to,
        (_x, _y, _z, v) => (v < -0.05 ? PAL.whiteSnow : PAL.blackJet)
      );
      // Clean rounded pied woodpecker head (z = 13..22) owning cheek/face cleanly ahead of neck_0 (to=12)
      fillEllipsoid(point, 0, 35.8, 17.5, 5.1, 4.9, 5.2, (x, y, z) =>
        shadeWoodpeckerHead(x, y, Math.min(z, 21))
      );

      // Solid, thick, continuously tapered dark-slate chisel beak (3x3 -> 3x2 -> 2x2 -> 1x1, zero split gap)
      for (let z = 21; z <= 34; z++) {
        const colTip = z >= 31 ? PAL.beakTip : PAL.beakDark;
        if (z <= 24) {
          for (let y = 34; y <= 36; y++) {
            for (let x = -1; x <= 1; x++) {
              point(x, y, z, y === 36 ? PAL.beakMid : PAL.beakDark);
            }
          }
        } else if (z <= 27) {
          for (let y = 34; y <= 35; y++) {
            for (let x = -1; x <= 1; x++) {
              point(x, y, z, y === 35 ? PAL.beakMid : PAL.beakDark);
            }
          }
          point(0, 36, z, PAL.beakMid);
        } else if (z <= 29) {
          for (let y = 34; y <= 35; y++) {
            for (let x = -1; x <= 1; x++) {
              point(x, y, z, y === 35 ? PAL.beakMid : colTip);
            }
          }
        } else if (z <= 31) {
          point(-1, 35, z, colTip);
          point(0, 35, z, PAL.beakMid);
          point(1, 35, z, colTip);
          point(0, 34, z, colTip);
        } else if (z === 32) {
          point(0, 34, z, PAL.beakTip);
          point(0, 35, z, PAL.beakTip);
        } else {
          point(0, 35, z, PAL.beakTip);
        }
      }

      // Aligned single lodStep:2 bin (y=36..37 -> iy=8..9, z=18..19 -> iz=8..9) with symmetric bright amber iris
      // and untouched outer cheek contour (y=38..39, z=20..21) so both cheeks mirror cleanly in +Z.
      for (const s of [-1, 1]) {
        for (let y = 36; y <= 37; y++) {
          for (let z = 18; z <= 19; z++) {
            setMat(s * 5, y, z, PAL.blackJet, 'eyelid_skin');
            setMat(s * 4, y, z, 0xf0c452, 'eye_cornea');
            setMat(s * 3, y, z, 0xf0c452, 'eye_cornea');
            setMat(s * 2, y, z, 0x161414, 1);
          }
        }
        // Clear outer cover strictly over the 2x2 eye bin only
        for (let y = 36; y <= 37; y++) {
          for (let z = 18; z <= 19; z++) {
            clearMat(s * 5, y, z);
          }
        }
      }

      // Interior-only throat bulkhead at z = 17 (enclosed in round skull) + vaulted interior palate at z = 20
      for (let x = -2; x <= 2; x++) {
        for (let y = 32; y <= 36; y++) point(x, y, 17, 0x4a1f26);
        point(x, 31, 17, PAL.whiteSnow);
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 36 : ax === 1 ? 34 : 33;
        for (let y = 30; y < roofY; y++) clearMat(x, y, 20);
        if (ax === 0) {
          point(0, roofY, 20, 0xd4847e);
          point(0, roofY + 1, 20, PAL.blackJet);
        } else {
          for (let y = roofY; y <= 36; y++) point(x, y, 20, PAL.whiteSnow);
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Tucked hinged lower chisel mandible overlapping closed beak base (zero air gap)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-3), evenLo(30), evenLo(17)],
    [3, 35, 31],
    ({ point }) => {
      // Solid TMJ hinge anchor inside head throat bulkhead
      for (let z = 17; z <= 19; z++) {
        for (let x = -1; x <= 1; x++) {
          for (let y = 33; y <= 35; y++) point(x, y, z, PAL.whiteSnow);
        }
      }
      // Interior-only cupped tongue trough at z = 20 enclosed by white throat chin & cheek walls
      point(0, 31, 20, PAL.whiteSnow);
      point(0, 32, 20, 0xe29892);
      for (const s of [-1, 1]) {
        for (let y = 31; y <= 34; y++) point(s, y, 20, PAL.whiteSnow);
      }
      point(0, 32, 21, PAL.whiteSnow);
      // Clean untouched dark-slate lower chisel beak (z = 21..29)
      for (let z = 21; z <= 29; z++) {
        const col = z >= 28 ? PAL.beakTip : PAL.beakDark;
        if (z <= 24) {
          for (let y = 33; y <= 34; y++) {
            for (let x = -1; x <= 1; x++) {
              point(x, y, z, col);
            }
          }
        } else if (z <= 26) {
          point(-1, 34, z, col);
          point(0, 34, z, col);
          point(1, 34, z, col);
        } else {
          point(0, 34, z, col);
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. CREST: Vivid crimson woodland woodpecker crown crest (`crest_0`)
  // --------------------------------------------------------------------------
  part(
    'crest_0',
    'head',
    [0, 40, 16],
    [evenLo(-6), evenLo(38), evenLo(4)],
    [6, 48, 22],
    ({ rod }) => {
      const plumes = [
        { ox: 0, lift: 3.4, back: 5.5, r0: 1.8, r1: 1.0 },
        { ox: -1.5, lift: 2.6, back: 4.5, r0: 1.4, r1: 0.9 },
        { ox: 1.5, lift: 2.6, back: 4.5, r0: 1.4, r1: 0.9 },
      ];
      for (const pl of plumes) {
        rod(
          [
            [pl.ox, 39.6, 17.0, pl.r0],
            [pl.ox * 0.85, 39.6 + pl.lift * 0.65, 17.0 - pl.back * 0.5, pl.r0 * 0.88],
            [pl.ox * 0.55, 39.6 + pl.lift, 17.0 - pl.back, pl.r1],
          ],
          (x, y, z) => {
            if (z <= 12) return PAL.crimsonTip;
            if (y >= 41) return PAL.crimsonBright;
            return PAL.crimsonDeep;
          }
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 5. MANDATORY 4-SEGMENT SOLID FOLDED WINGS (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  //    Crisp pied black-and-white barred woodland woodpecker wings hugging the flanks.
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xPad = (a, b) => (s < 0 ? [evenLo(-b), -a] : [evenLo(a), b]);

    const [sx0, sx1] = xPad(5, 11);
    part(`wing_${side}_shoulder`, 'torso', [s * 7, 23, 3], [sx0, 18, -3], [sx1, 29, 8], ({ point }) => {
      for (let z = -2; z <= 6; z++) {
        const t = (6 - z) / 8;
        const [cy, rx] = WOODPECKER_SECTIONS(z);
        const yBot = Math.round(cy - 2.6 - t * 0.8);
        const yTop = Math.round(cy + 4.4 - t * 0.4);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.3 - Math.abs(y - (yBot + yTop) * 0.5) * 0.28);
          const xOut = Math.round(rx + 1.0 + bulge);
          const isPatch = z >= -1 && z <= 3 && y >= yBot + 2 && y <= yTop - 1;
          for (let d = 0; d <= 1; d++) {
            point(s * (xOut - d), y, z, isPatch && d === 0 ? PAL.whiteSnow : PAL.blackJet);
          }
        }
      }
    });

    const [ix0, ix1] = xPad(5, 11);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 7, 21, -1], [ix0, 15, -9], [ix1, 27, 1], ({ point }) => {
      for (let z = -8; z <= 0; z++) {
        const t = (0 - z) / 8;
        const [cy, rx] = WOODPECKER_SECTIONS(z);
        const yBot = Math.round(cy - 2.6 + t * 0.4);
        const yTop = Math.round(cy + 4.0 - t * 0.8);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.3 - Math.abs(y - (yBot + yTop) * 0.5) * 0.28);
          const xOut = Math.round(rx + 1.1 + bulge);
          const isBar = (Math.abs(z) % 3 === 1) && y >= yBot + 1 && y <= yTop - 1;
          for (let d = 0; d <= 1; d++) {
            point(s * (xOut - d), y, z, isBar && d === 0 ? PAL.whiteSnow : PAL.blackJet);
          }
        }
      }
    });

    const [wx0, wx1] = xPad(4, 10);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 6, 17, -7], [wx0, 11, -15], [wx1, 22, -5], ({ point }) => {
      for (let z = -14; z <= -6; z++) {
        const t = (-6 - z) / 8;
        const [cy, rx] = WOODPECKER_SECTIONS(z);
        const yBot = Math.round(cy - 1.8 + t * 0.6);
        const yTop = Math.round(cy + 3.2 - t * 1.2);
        const xOut = Math.round(rx + 1.2 - t * 0.4);
        for (let y = yBot; y <= yTop; y++) {
          const isBar = (Math.abs(z) % 3 === 0) && y === Math.round((yBot + yTop) * 0.5);
          for (let d = 0; d <= 1; d++) {
            point(s * (xOut - d), y, z, isBar && d === 0 ? PAL.whiteSnow : PAL.blackSlate);
          }
        }
      }
    });

    const [tx0, tx1] = xPad(1, 8);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 4, 14, -13], [tx0, 9, -20], [tx1, 18, -11], ({ rod }) => {
      rod(
        [
          [s * 4.4, 14.0, -12.4, 1.7],
          [s * 3.2, 12.6, -16.0, 1.3],
          [s * 2.0, 11.4, -19.2, 0.85],
        ],
        PAL.blackJet
      );
    });
  }

  // --------------------------------------------------------------------------
  // 6. BIPEDAL CLIMBING LEGS & GRIPPING ZYGODACTYL TOES (2 fwd, 2 rear at y = 0)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 4;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 14, -2],
      [evenLo(lx - 4), evenLo(7), evenLo(-7)],
      [lx + 4, 17, 3],
      ({ rod }) => {
        rod(
          [
            [lx, 14.5, -2.0, 2.3],
            [lx, 8.0, -3.0, 1.5],
          ],
          (x, y) => (y >= 10 ? PAL.whiteWarm : PAL.footSlate)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 8, -3],
      [evenLo(lx - 3), evenLo(3), evenLo(-7)],
      [lx + 3, 10, 1],
      ({ rod }) => {
        rod(
          [
            [lx, 8.0, -3.0, 1.45],
            [lx, 4.0, -1.0, 1.35],
          ],
          PAL.footSlate
        );
      }
    );

    // Gripping zygodactyl woodpecker foot (2 splayed forward toes + 2 splayed rear toes) at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -1],
      [evenLo(lx - 4), 0, evenLo(-6)],
      [lx + 4, 6, 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4.0, -1.0, 1.35],
            [lx, 1.0, -1.0, 1.35],
          ],
          PAL.footSlate
        );
        // Central foot pad grounded flush at y = 0..1
        for (let dx = -1; dx <= 1; dx++) {
          point(lx + dx, 0, -1, PAL.footSlate);
          point(lx + dx, 1, -1, PAL.footLight);
        }
        // True zygodactyl X-grip: 2 forward toes + 2 rear climbing toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            const col = i === 3 ? PAL.clawDark : PAL.footSlate;
            const hiCol = i === 3 ? PAL.clawDark : PAL.footLight;
            point(tx, 0, -1 + i, col);
            point(tx, 1, -1 + i, hiCol);
            point(tx, 0, -1 - i, col);
            point(tx, 1, -1 - i, hiCol);
          }
        }
      }
    );
  }

  const handle = rigHandle.complete();
  handle.groundOffsetY = 0;
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return wrapWoodpeckerPose(handle);
}

function toJointMap(src) {
  if (!src) return null;
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function stabilizeWoodpeckerJaw(joints, clip) {
  const byName = toJointMap(joints);
  const jaw = byName?.jaw;
  if (!jaw) return;
  const key = typeof clip === 'string' ? clip : 'idle';
  const allowOpen = key === 'attack' || key === 'attack_bite' || key === 'special' || key === 'graze' || key === 'roar';
  if (!allowOpen) {
    jaw.rotation.x = 0;
    commitJoint(jaw);
  }
}

function wrapWoodpeckerPose(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateWoodpecker(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) stabilizeWoodpeckerJaw(handle.joints, clip);
    return out;
  };
  handle.bindMotion = function bindWoodpeckerMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle?.joints);
    driver.update = function updateWoodpecker(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) stabilizeWoodpeckerJaw(jmap || driver.handle?.joints, clip);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '树洞啄木鸟',
    nameEn: 'Tree-Hollow Spotted Woodpecker',
    lore: '尾羽撑住粗糙树皮攀附老树干的森林益鸟，顶冠鲜红醒目，白昼笃笃叩击枯木凿出天牛幼虫为食。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'fauna',
      'c10_ambient_wildlife',
      'forest_meadow',
      'woodpecker',
      'avian',
      'arboreal',
    ],
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: WOODPECKER_MOTION_PROFILE,
        availableActions: WOODPECKER_AVAILABLE_ACTIONS,
        motionFit: WOODPECKER_MOTION_FIT,
        ...opts,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '树洞啄木鸟',
  nameEn: 'Tree-Hollow Spotted Woodpecker',
  lore: '尾羽撑住粗糙树皮攀附老树干的森林益鸟，顶冠鲜红醒目，白昼笃笃叩击枯木凿出天牛幼虫为食。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'forest_meadow',
    'woodpecker',
    'avian',
    'arboreal',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: WOODPECKER_MOTION_PROFILE,
  motionFit: WOODPECKER_MOTION_FIT,
  availableActions: WOODPECKER_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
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
