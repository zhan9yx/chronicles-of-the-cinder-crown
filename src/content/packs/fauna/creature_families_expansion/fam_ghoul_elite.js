/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ghoul_elite.js
 * Session 5 Phase 4 (Wave P4F05 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_ghoul_elite` (pack_fauna_creature_families_expansion).
 *
 * Crypt Blightclaw Ghoul Elite (墓穴瘟爪厉鬼):
 * - Elite crypt and ruin predator (`crypt` / `ruin` / `dungeon`) sculpted with
 *   `VoxelV3RigKernel`, `AnatomyLoft`, and `JointConstraints`: jagged ossified
 *   dorsal bone spikes erupting along a hunched necrotic spine, rusted
 *   tomb-iron shackles and broken chain links at the neck, wrists, and ankles,
 *   a tattered 3-segment dark-purple burial shroud cloak (`tail_0` -> `tail_1`
 *   -> `tail_2`), enlarged curved claws glowing with virulent fluorescent
 *   blight-green toxin, gaunt skull-ridged visage with a protruding fanged
 *   underbite jaw sculpted directly on the head, pointed ears (`ear_L`,
 *   `ear_R`), and eerie spectral-green wrathful eyes.
 * - Sinewy bipedal limbs (`arm_{L,R}_{upper,lower}`, `leg_{L,R}_{upper,lower}`,
 *   `foot_{L,R}`) with strict `L = -X, R = +X` mirroring, clawed feet resting
 *   strictly flush at y = 0, detachable gear sockets (`hand.R`, `hand.L`,
 *   `back.high`, `head`), and `motionFit` (`preset: 'humanoid'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "skeleton_undead",
  archetype: "agile_biped",
  intelligenceTier: "Instinct",
  dignityTier: "MindlessUndead",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#2c2c34",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#a8f058",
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
        -0.06,
        0.2,
        0.16
      ],
      "max": [
        -0.02,
        0.22,
        0.18
      ]
    },
    "center": [
      -0.04,
      0.21,
      0.17
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ef24a",
    "eyelidHex": "#222620",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ef24a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04,
        0.2,
        0.16
      ],
      "max": [
        0.08,
        0.22,
        0.18
      ]
    },
    "center": [
      0.06,
      0.21,
      0.17
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ef24a",
    "eyelidHex": "#222620",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ef24a",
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


export const ASSET_ID = 'cfam_ghoul_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['elite', 'crypt_ravager', 'blight_lord']);
const FORMS = Object.freeze(['base', 'bone_crest']);
const COATS = Object.freeze([null, 'crypt_ash', 'plague_mire']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ghoul',
  rank: 'elite',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  for (const form of FORMS) {
    for (const regional of COATS) {
      const tuple = Object.freeze({
        familyId: 'ghoul',
        rank,
        specialty: null,
        form,
        regional,
      });
      ALL_COVERED_LOOKS.push(tuple);
      if (!(rank === 'elite' && form === 'base' && regional === null)) {
        EXPLICIT_LOOKS.push(tuple);
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'ghoul',
  speciesId: 'ghoul',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ghoul',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

// Strictly whitelisted from CreatureActions.actionNames
export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_claw_l',
  'attack_claw_r',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.7,
  nightGlow: 0.68,
  moodTint: 'blight_green',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.18, 0.14]),
      max: Object.freeze([-0.02, 0.24, 0.18]),
    }),
    center: Object.freeze([-0.04, 0.21, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'GlowingCore',
    irisHex: 0x7ef24a,
    eyelidHex: 0x222620,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.04, 0.18, 0.14]),
      max: Object.freeze([0.1, 0.24, 0.18]),
    }),
    center: Object.freeze([0.06, 0.21, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'GlowingCore',
    irisHex: 0x7ef24a,
    eyelidHex: 0x222620,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'forage_scavenge', 'flee_panic']),
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.56,
  sway: 0.06,
  lateral: 0.024,
  counter: 0.095,
  tailLag: 0.58,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.011,
  curiosity: 0.24,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Clawed ghoul foot pivot sits at y = 6 voxels (0.12m); sole rests strictly flush at y = 0.
// Head pivot sits at [0, 88, 5]; protruding fanged jaw front sits at [0, 91, 15] -> local [0, 3, 10] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 3 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Paint shaders (ALWAYS invoked immediately with (x, y, z) to produce integer hex colors)
const fleshPalePaint = paint('plaster', 0x626d61);
const fleshDarkPaint = paint('plaster', 0x454f47);
const fleshAshPaint = paint('plaster', 0x73757a);
const fleshMirePaint = paint('plaster', 0x4e5e46);
const boneIvoryPaint = paint('plaster', 0xd8ceb8);
const boneWeatheredPaint = paint('plaster', 0xb3a58b);
const shroudDeepPaint = paint('silk', 0x2a1236);
const shroudPlumPaint = paint('silk', 0x431d54);
const shroudTrimPaint = paint('silk', 0x5c2b6e);
const ironDarkPaint = paint('metal', 0x3b4046);
const ironRustPaint = paint('timber', 0x8a4221);

const PAL = Object.freeze({
  // Virulent fluorescent blight-green claws & toxic veins
  blightCore: 0xb8ff66,
  blightBright: 0x6bff2b,
  blightAcid: 0x32d618,
  blightDeep: 0x15803d,
  // Eerie spectral-green wrathful eyes
  eyeGlow: 0x4dff6b,
  eyeCenter: 0xe6ffeb,
  eyeSocket: 0x161b18,
  // Mouth cavity shadow & bloody gum accents
  gumDark: 0x4a1d24,
  fangTip: 0xefe7d6,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'ghoul', rank, specialty: null, form, regional };
}

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function makeGhoulShaders(look) {
  const isAsh = look.regional === 'crypt_ash';
  const isMire = look.regional === 'plague_mire';

  const shadeFlesh = (x, y, z) => {
    const n = hash3(x, y, z);
    if (isAsh) return n > 0.45 ? fleshAshPaint(x, y, z) : fleshDarkPaint(x, y, z);
    if (isMire) return n > 0.45 ? fleshMirePaint(x, y, z) : fleshDarkPaint(x, y, z);
    return n > 0.5 ? fleshPalePaint(x, y, z) : fleshDarkPaint(x, y, z);
  };

  const shadeBone = (x, y, z) => {
    const n = hash3(x, y, z);
    return n > 0.45 ? boneIvoryPaint(x, y, z) : boneWeatheredPaint(x, y, z);
  };

  const shadeIron = (x, y, z) => {
    const n = hash3(x, y, z);
    return n > 0.62 ? ironRustPaint(x, y, z) : ironDarkPaint(x, y, z);
  };

  const shadeShroud = (x, y, z, ny = 0) => {
    const n = hash3(x, y, z);
    if (y <= 12 && (Math.abs(x) + y) % 3 === 0) {
      return PAL.blightDeep;
    }
    if (ny > 0.35 && n > 0.55) return shroudTrimPaint(x, y, z);
    return n > 0.45 ? shroudPlumPaint(x, y, z) : shroudDeepPaint(x, y, z);
  };

  const shadeTorso = (x, y, z, ny = 0, nx = 0) => {
    const n = hash3(x, y, z);
    // Exposed gaunt ribcage ridges across front chest (y = 58..78, z > 5)
    if (z >= 5 && y >= 58 && y <= 78 && Math.abs(x) >= 2 && Math.abs(x) <= 9) {
      if ((y % 4 === 0) && Math.abs(x) <= 8) {
        return shadeBone(x, y, z);
      }
      if (Math.abs(x) <= 2 && y >= 64 && y <= 75 && y % 3 === 0) {
        return PAL.blightAcid;
      }
    }
    // Tattered dark-purple burial wrappings draped diagonally over upper chest
    if (y >= 72 && y <= 84 && Math.abs(nx) > 0.38) {
      return shadeShroud(x, y, z, ny);
    }
    return n > 0.5 ? shadeFlesh(x, y, z) : fleshDarkPaint(x, y, z);
  };

  const shadeClaw = (x, y, z, distRatio = 0.5) => {
    const n = hash3(x, y, z);
    if (distRatio >= 0.72) return n > 0.4 ? PAL.blightCore : PAL.blightBright;
    if (distRatio >= 0.35) return n > 0.5 ? PAL.blightBright : PAL.blightAcid;
    return PAL.blightDeep;
  };

  return { shadeFlesh, shadeBone, shadeIron, shadeShroud, shadeTorso, shadeClaw };
}

// Forward-hunched gaunt neck (z = -3..9)
const NECK_PROFILE = axialProfile([
  [-3, 81.0, 4.8, 4.6],
  [1, 83.5, 4.4, 4.2],
  [5, 86.5, 4.2, 4.0],
  [9, 89.0, 3.8, 3.8],
]);

// Tattered 3-segment dark-purple burial shroud cloak (`tail_0` -> `tail_1` -> `tail_2`)
const SHROUD_PROFILE = axialProfile([
  [-24, 8.0, 13.5, 2.2],
  [-20, 19.0, 12.6, 2.2],
  [-16, 31.0, 11.6, 2.4],
  [-12, 43.0, 10.6, 2.6],
  [-8, 51.0, 9.8, 2.8],
  [-4, 54.0, 9.2, 3.0],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.18, 0.24], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.24 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.36], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.34 }),
    head: jointLimits('head', false, { rx: [-0.26, 0.38], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.36 }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.18, 0.18], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.18, 0.18], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    // Tattered dark-purple burial shroud cloak
    tail_0: jointLimits('tail_0', false, { rx: [-0.16, 0.14], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.22 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.16, 0.14], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.26 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.18, 0.14], ry: [-0.3, 0.3], rz: [-0.14, 0.14], bend: 0.3 }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.72, 0.72], ry: [-0.34, 0.34], rz: [-0.28, 0.28], bend: 0.54 }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.74, 0.26], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.5 }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.72, 0.72], ry: [-0.34, 0.34], rz: [-0.28, 0.28], bend: 0.54 }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.74, 0.26], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.5 }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.58, 0.62], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.48 }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
    foot_L: jointLimits('foot_L', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.34 }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.58, 0.62], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.48 }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
    foot_R: jointLimits('foot_R', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.34 }),
  };
}

function buildGhoulEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const look = normalizeLook(ctx.look);
  const rigCtx = { ...ctx, lodLevel };
  const { shadeFlesh, shadeBone, shadeIron, shadeShroud, shadeTorso, shadeClaw } = makeGhoulShaders(look);
  const isCryptStalker = look.rank === 'crypt_ravager';
  const isBlightLord = look.rank === 'blight_lord';
  const isBoneCrest = look.form === 'bone_crest';
  const tallCrest = isBoneCrest || isBlightLord;

  const neck0Plug = loftSocketPlug(NECK_PROFILE, 1, -1, 0.32, 3);
  const tail0Plug = loftSocketPlug(SHROUD_PROFILE, -9, 1, 0.34, 2);
  const tail1Plug = loftSocketPlug(SHROUD_PROFILE, -15, 1, 0.36, 2);
  const tail2Plug = loftSocketPlug(SHROUD_PROFILE, -20, 1, 0.38, 2);

  const model = rig(id, VOXEL_SIZE, 'biped', rigCtx, {
    limits: buildJointLimits(),
    motionFit,
    motionProfile: MOTION_PROFILE,
    eyeSockets: EYE_SOCKETS,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return model.bone(name, parent, pivot);
      const boneDefault = name.startsWith('tail_') ? 'fabric' : 'skin_living';
      return model.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : boneDefault,
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partMat = (name, parent, pivot, lo, hi, draw, defaultMat = 'skin_living') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const point = (x, y, z, color, matKey = defaultMat) => g.set(x - a, y - b, z - c, color, safeMat(matKey));
      const rod = (nodes, color, matKey = defaultMat) => {
        const fn = typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'number' ? color : 0x5c6659, colorFn: fn, matKey: safeMat(matKey), stepsPerSeg: 44 },
        );
      };
      draw({ point, rod });
    });
  };

  // 1. PELVIS (gaunt hip girdle with rusted tomb-iron chain belt & tattered dark-purple shroud strips, y = 26..54)
  part('pelvis', 'root', [0, 45, 0], [-14, 25, -12], [14, 56, 12], (draw) => {
    for (let y = 39; y <= 54; y++) {
      const t = (y - 39) / 15;
      const rx = 10.0 + 1.5 * Math.sin(t * Math.PI);
      const rz = 7.8 + 1.4 * Math.sin(t * Math.PI);
      for (let x = -12; x <= 12; x++) {
        for (let z = -10; z <= 10; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d <= 1.0) {
            const isBelt = y >= 49 && y <= 52 && d > 0.68;
            const col = isBelt
              ? Math.abs(x) <= 2 && z > 5
                ? shadeBone(x, y, z)
                : shadeIron(x, y, z)
              : shadeShroud(x, y, z);
            draw.point(x, y, z, col);
          }
        }
      }
    }
    // Tattered dark-purple burial shroud strips hanging over hips (ragged hem)
    for (let y = 26; y <= 43; y++) {
      for (const s of [-1, 1]) {
        for (let z = -6; z <= 5; z++) {
          const notch = ((z * 3 + s * 2) & 3) === 0 ? 3 : 0;
          if (y < 26 + notch) continue;
          const xOuter = s * Math.round(9.5 + (43 - y) * 0.14);
          draw.point(xOuter, y, z, shadeShroud(xOuter, y, z));
          draw.point(xOuter - s, y, z, shroudDeepPaint(xOuter - s, y, z));
        }
      }
      // Front ragged loin shroud with dangling rusted chain links
      for (let x = -4; x <= 4; x++) {
        if (y < 28 && Math.abs(x) === 2) continue;
        const isChain = Math.abs(x) === 3 && y >= 32 && y <= 43 && y % 2 === 0;
        draw.point(x, y, 8, isChain ? shadeIron(x, y, 8) : shadeShroud(x, y, 8));
      }
    }
  });

  // 2. TORSO (hunched necrotic ribcage, jagged ossified dorsal bone spikes & rank-distinct collar/blight regalia)
  partMat('torso', 'pelvis', [0, 53, 0], [-19, 50, -21], [19, 96, 15], (draw) => {
    for (let y = 51; y <= 84; y++) {
      const t = (y - 51) / 33;
      const rx = 9.6 + 6.0 * Math.pow(t, 0.7) * (1 - 0.14 * Math.max(0, t - 0.82) * 5);
      const rz = 7.8 + 2.8 * Math.sin(t * Math.PI * 0.85);
      const zShift = Math.round(t * 2.5);
      for (let x = -16; x <= 16; x++) {
        for (let z = -11; z <= 12; z++) {
          const dz = z - zShift;
          const d = (x * x) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d <= 1.0) {
            const ny = (y - 67) / 17;
            const nx = x / Math.max(1, rx);
            draw.point(x, y, z, shadeTorso(x, y, z, ny, nx), 'skin_living');
          }
        }
      }
    }
    const spineSpikes = [
      { y: 58, z0: -8, z1: -14, dy: 2.5, r0: 1.8, r1: 0.75 },
      { y: 66, z0: -8, z1: -16, dy: 4.0, r0: 2.0, r1: 0.8 },
      { y: 74, z0: -7, z1: -17, dy: 5.5, r0: 2.2, r1: 0.85 },
      { y: 81, z0: -6, z1: -15, dy: tallCrest ? 9.5 : 7.5, r0: 2.1, r1: 0.85 },
    ];
    for (const sp of spineSpikes) {
      draw.rod(
        [
          [0, sp.y, sp.z0, sp.r0],
          [0, sp.y + sp.dy * 0.55, (sp.z0 + sp.z1) * 0.5, (sp.r0 + sp.r1) * 0.55],
          [0, sp.y + sp.dy, sp.z1, sp.r1],
        ],
        (x, y, z) => (z <= sp.z1 + 2 ? PAL.fangTip : shadeBone(x, y, z)),
        'skin_living',
      );
      if (sp.y >= 66) {
        for (const s of [-1, 1]) {
          draw.rod(
            [
              [s * 5.0, sp.y, sp.z0 + 1, 1.3],
              [s * 8.5, sp.y + sp.dy * 0.65, sp.z1 + 3, 0.75],
            ],
            shadeBone,
            'skin_living',
          );
        }
      }
    }
    for (let x = -11; x <= 11; x++) {
      for (let z = -7; z <= 9; z++) {
        const d = (x * x) / 84 + ((z - 1) * (z - 1)) / 52;
        if (d >= 0.65 && d <= 1.05) {
          draw.point(x, 83, z, shadeIron(x, 83, z), 'iron');
          draw.point(x, 84, z, shadeIron(x, 84, z), 'iron');
        }
      }
    }
    for (const cx of [-4, 4]) {
      for (let y = 74; y <= 82; y++) {
        draw.point(cx, y, 10 + (y % 2), shadeIron(cx, y, 10), 'iron');
      }
    }
    if (isCryptStalker) {
      // Crypt Stalker: jagged swept shoulder bone-scythe blades & hunched ragged collar mantle
      for (const s of [-1, 1]) {
        draw.rod([[s * 12, 81, -4, 1.8], [s * 17, 89, -9, 1.1]], shadeBone, 'skin_living');
        draw.rod([[s * 11, 78, 3, 1.4], [s * 16, 82, 8, 0.9]], shadeBone, 'skin_living');
      }
    } else if (isBlightLord) {
      // Blight Lord: glowing necrotic acid-blight pustule sacs erupting across hunched shoulders & sternum!
      for (const [bx, by, bz] of [[-12, 81, -5], [12, 81, -5], [0, 72, 12], [-9, 75, -8], [9, 75, -8]]) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
              if (dx * dx + dy * dy + dz * dz <= 5) {
                draw.point(bx + dx, by + dy, bz + dz, dx * dx + dy * dy <= 1 ? PAL.blightCore : PAL.blightBright, 'emissive_rune');
              }
            }
          }
        }
      }
    }
  }, 'skin_living');

  // 3. NECK_0 (hunched sinewy neck leaning forward into the fanged head, z = 1..8)
  part('neck_0', 'torso', [0, 84, 2], [-7, 79, neck0Plug.from - 2], [7, 94, 11], (draw) => {
    neck0Plug.draw(draw.loft, () => fleshDarkPaint(0, 84, 2));
    draw.loft(NECK_PROFILE, 1, 8, shadeFlesh);
  });

  // 4. HEAD (gaunt skull-ridged ghoul head, protruding fanged underbite jaw, bone brow spikes & eerie green eyes)
  partMat('head', 'neck_0', [0, 88, 5], [-13, 84, -4], [13, 114, 19], (draw) => {
    // Cranium & gaunt sunken cheeks (y = 89..106, z = -1..13)
    for (let y = 89; y <= 106; y++) {
      const ty = (y - 89) / 17;
      const rx = (5.4 + 1.9 * Math.sin(ty * Math.PI)) * (y < 94 ? 0.84 : 1.0);
      const rz = 6.4 + 1.4 * Math.sin(ty * Math.PI);
      for (let x = -8; x <= 8; x++) {
        for (let z = -2; z <= 14; z++) {
          const dz = z - 5.5;
          const d = (x * x) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d <= 1.0) {
            const isSkullRidge = y >= 103 && Math.abs(x) <= 2;
            const isCheekHollow = y >= 93 && y <= 97 && Math.abs(x) >= 4 && z >= 8;
            draw.point(
              x,
              y,
              z,
              isSkullRidge ? shadeBone(x, y, z) : isCheekHollow ? fleshDarkPaint(x, y, z) : shadeFlesh(x, y, z),
            );
          }
        }
      }
    }
    // Protruding fanged lower underbite jaw sculpted directly on head (y = 86..93, z = 8..16)
    for (let y = 86; y <= 92; y++) {
      for (let x = -5; x <= 5; x++) {
        for (let z = 8; z <= 15; z++) {
          const d = (x * x) / 26 + ((z - 10.5) * (z - 10.5)) / 22;
          if (d <= 1.0) {
            const isGum = y === 92 && z >= 12 && Math.abs(x) <= 4;
            const isChinBone = y <= 88 && z >= 13 && Math.abs(x) <= 2;
            draw.point(
              x,
              y,
              z,
              isGum ? PAL.gumDark : isChinBone ? shadeBone(x, y, z) : shadeFlesh(x, y, z),
            );
          }
        }
      }
    }
    // Snarling dark mouth slit & protruding curved lower tusks + upper fangs
    for (let x = -4; x <= 4; x++) {
      draw.point(x, 93, 13, PAL.eyeSocket);
      if (Math.abs(x) % 2 === 1 && Math.abs(x) <= 3) {
        draw.point(x, 93, 14, PAL.fangTip);
        draw.point(x, 92, 15, PAL.fangTip);
      }
    }
    for (const s of [-1, 1]) {
      // Massive protruding lower canine tusks curving upward past the upper lip
      draw.rod(
        [
          [s * 3.8, 90.5, 14.0, 1.1],
          [s * 4.4, 94.5, 16.2, 0.85],
          [s * 4.0, 97.2, 16.8, 0.6],
        ],
        (x, y, z) => (y >= 95 ? PAL.fangTip : shadeBone(x, y, z)),
      );
      // Downward-curving upper predator fangs
      draw.point(s * 2, 94, 15, PAL.fangTip);
      draw.point(s * 2, 93, 15, PAL.fangTip);
      // Deep sunken eye sockets with glowing eerie spectral-green wrathful pupils
      draw.point(s * 3, 99, 12, PAL.eyeSocket, 'eyelid_skin');
      draw.point(s * 2, 99, 12, PAL.eyeSocket, 'eyelid_skin');
      draw.point(s * 4, 98, 12, PAL.eyeSocket, 'eyelid_skin');
      draw.point(s * 3, 97, 12, PAL.eyeSocket, 'eyelid_skin');
      draw.point(s * 2, 97, 12, PAL.eyeSocket, 'eyelid_skin');
      draw.point(s * 3, 98, 12, PAL.eyeGlow, 'eye_cornea');
      draw.point(s * 3, 98, 13, PAL.eyeCenter, 'eye_cornea');
      draw.point(s * 2, 98, 12, PAL.blightAcid, 'eye_cornea');
      // Jagged bone brow horns swept back from the temples
      draw.rod(
        [
          [s * 4.5, 103.5, 8.5, 1.3],
          [s * 7.5, 107.5, 4.5, 1.0],
          [s * 9.5, 111.5, 0.5, 0.7],
        ],
        shadeBone,
      );
    }
    // Central ossified sagittal crest spikes along the crown + unconditional bone_crest / blight_lord crown
    for (let z = 1; z <= 8; z += 3) {
      draw.rod(
        [
          [0, 105.0, z, 1.1],
          [0, tallCrest ? 112.0 : 110.0, z - 2.0, 0.65],
        ],
        shadeBone,
        'skin_living',
      );
    }
    if (isBoneCrest) {
      // Unconditional bone_crest sweeping twin forehead bone-spires (distinct on all 3 ranks!)
      draw.rod([[0, 105, 11, 1.2], [0, 112, 13, 0.7]], shadeBone, 'skin_living');
      for (const s of [-1, 1]) {
        draw.rod([[s * 4, 105, 10, 1.1], [s * 8, 112, 8, 0.7]], shadeBone, 'skin_living');
      }
    }
  }, 'skin_living');

  // 5-6. POINTED TATTERED GHOUL EARS (`ear_L`, `ear_R`)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -15 : 5;
    const xHi = s < 0 ? -5 : 15;
    part(`ear_${side}`, 'head', [s * 6, 98, 5], [xLo, 95, -1], [xHi, 105, 8], (draw) => {
      draw.rod(
        [
          [s * 6.0, 98.0, 5.0, 1.5],
          [s * 10.0, 100.5, 2.5, 1.15],
          [s * 13.5, 102.5, 0.0, 0.7],
        ],
        (x, y, z) => (Math.abs(x) >= 12 ? fleshDarkPaint(x, y, z) : shadeFlesh(x, y, z)),
      );
    });
  }

  // 7-9. TATTERED DARK-PURPLE BURIAL SHROUD CLOAK (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 50, -9], [-14, 33, -17], [14, 57, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => shroudDeepPaint(0, 50, -9));
    draw.loft(SHROUD_PROFILE, -15, -9, shadeShroud);
  });

  part('tail_1', 'tail_0', [0, 33, -15], [-15, 18, -22], [15, 38, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => shroudDeepPaint(0, 33, -15));
    draw.loft(SHROUD_PROFILE, -20, -15, shadeShroud);
  });

  part('tail_2', 'tail_1', [0, 18, -20], [-16, 4, -26], [16, 23, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => shroudDeepPaint(0, 18, -20));
    draw.loft(SHROUD_PROFILE, -24, -20, shadeShroud);
  });

  // 10-19. PAIRED SHACKLED BLIGHTCLAW ARMS, SINEWY LEGS & CLAWED FEET FLUSH AT y = 0 (strict L = -X, R = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xArmLo = s < 0 ? -30 : 11;
    const xArmHi = s < 0 ? -11 : 30;

    // Gaunt sinewy upper arm with protruding bone shoulder spikes & tattered shroud sleeve (y = 51..89)
    part(`arm_${side}_upper`, 'torso', [s * 15, 78, 2], [xArmLo, 50, -9], [xArmHi, 90, 11], (draw) => {
      draw.rod(
        [
          [s * 15, 78.0, 2.0, 4.6],
          [s * 18, 67.0, 3.0, 3.9],
          [s * 19, 56.0, 4.0, 3.5],
        ],
        (x, y, z) => (y >= 72 ? shadeShroud(x, y, z) : shadeFlesh(x, y, z)),
      );
      // Ossified shoulder bone spur & rusted tomb-iron shoulder ring
      draw.rod(
        [
          [s * 17.5, 80.5, 2.0, 5.2],
          [s * 22.0, 79.0, 1.5, 4.4],
        ],
        (x, y, z) => (y >= 82 ? shadeIron(x, y, z) : shroudDeepPaint(x, y, z)),
      );
      draw.rod(
        [
          [s * 21.5, 81.5, 1.0, 1.5],
          [s * 27.0, 88.0, -1.5, 0.85],
        ],
        shadeBone,
      );
      // Elbow bone spur
      draw.rod(
        [
          [s * 19.5, 57.5, 1.5, 1.3],
          [s * 22.0, 56.0, -2.5, 0.75],
        ],
        shadeBone,
      );
    });

    // Elongated ghoul forearm with rusted tomb-iron wrist shackle & ENLARGED FLUORESCENT BLIGHT-GREEN CLAWS (y = 26..61)
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 19, 56, 4], [xArmLo, 24, -4], [xArmHi, 62, 22], (draw) => {
      draw.rod(
        [
          [s * 19, 57.0, 4.0, 3.6],
          [s * 20, 48.0, 7.0, 3.4],
          [s * 21, 39.5, 10.0, 3.2],
        ],
        (x, y, z) => {
          // Rusted tomb-iron wrist shackle cuff (y = 41..45)
          if (y >= 41 && y <= 45) return shadeIron(x, y, z);
          // Toxic blight veins glowing up the lower forearm
          if (y < 41 && (Math.abs(x) + y) % 3 === 0) return PAL.blightAcid;
          return shadeFlesh(x, y, z);
        },
      );
      // Dangling broken chain links from the wrist shackle
      for (let y = 34; y <= 41; y++) {
        draw.point(s * 24, y, 9 + (y % 2), shadeIron(s * 24, y, 9));
      }
      // Enlarged monstrous ghoul palm (keeps hand.L / hand.R socket clear)
      draw.rod(
        [
          [s * 21, 38.5, 10.5, 3.3],
          [s * 21, 35.0, 12.0, 3.1],
        ],
        (x, y, z) => (y <= 36 ? PAL.blightDeep : shadeFlesh(x, y, z)),
      );
      // Four oversized curved fluorescent blight-green talons (length ~10 voxels, unmistakable elite silhouette)
      for (const [cxOff, czOff] of [
        [-2.0, 10.5],
        [-0.7, 12.0],
        [0.8, 13.2],
        [2.0, 11.8],
      ]) {
        draw.rod(
          [
            [s * 21 + cxOff * 0.6, 35.0, czOff, 1.3],
            [s * 21 + cxOff, 30.5, czOff + 3.2, 1.1],
            [s * 20 + cxOff * 0.8, 26.2, czOff + 6.4, 0.75],
          ],
          (x, y, z) => shadeClaw(x, y, z, (35.0 - y) / 9.0),
        );
      }
    });

    // Legs (strict L = -X, R = +X)
    const xHip = s * 7;
    const xKnee = s * 8;
    const xFoot = s * 8;
    const xLegLo = Math.min(xHip, xFoot) - 6;
    const xLegHi = Math.max(xHip, xFoot) + 6;

    // Sinewy necrotic upper leg (y = 22..47)
    part(`leg_${side}_upper`, 'pelvis', [xHip, 44, 0], [xLegLo, 21, -8], [xLegHi, 48, 9], (draw) => {
      draw.rod(
        [
          [xHip, 44.5, 0.0, 4.5],
          [xKnee, 34.5, 1.5, 4.0],
          [xKnee, 24.5, 2.0, 3.5],
        ],
        (x, y, z) => (y >= 38 ? shadeShroud(x, y, z) : shadeFlesh(x, y, z)),
      );
    });

    // Lower gaunt shin with rusted tomb-iron ankle shackle (y = 5..27)
    part(`leg_${side}_lower`, `leg_${side}_upper`, [xKnee, 25, 2], [xLegLo, 4, -8], [xLegHi, 28, 9], (draw) => {
      draw.rod(
        [
          [xKnee, 25.5, 2.0, 3.5],
          [xFoot, 16.0, 0.5, 3.1],
          [xFoot, 6.5, 0.0, 3.0],
        ],
        (x, y, z) => (y >= 7 && y <= 11 ? shadeIron(x, y, z) : shadeFlesh(x, y, z)),
      );
    });

    // Clawed crypt ghoul foot resting strictly flush at y = 0 (y = 0..7)
    part(`foot_${side}`, `leg_${side}_lower`, [xFoot, 6, 0], [xLegLo, 0, -7], [xLegHi, 9, 14], (draw) => {
      for (let y = 0; y <= 6; y++) {
        const rx = y <= 2 ? 3.8 : 3.2;
        const rz = y <= 2 ? 4.8 : 3.6;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 6; dz++) {
            if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
              draw.point(xFoot + dx, y, dz, y === 0 ? fleshDarkPaint(xFoot + dx, y, dz) : shadeFlesh(xFoot + dx, y, dz));
            }
          }
        }
      }
      // Three venomous curved foot claws resting flush at y = 0
      for (const [tdx, tdz] of [
        [-2.5, 9.0],
        [0.0, 10.5],
        [2.5, 9.0],
      ]) {
        draw.rod(
          [
            [xFoot + tdx * 0.5, 2.5, 4.2, 1.2],
            [xFoot + tdx, 0.6, tdz, 0.85],
          ],
          (x, y, z) => (z >= tdz - 2.0 ? PAL.blightAcid : shadeBone(x, y, z)),
        );
        draw.point(Math.round(xFoot + tdx), 0, Math.round(tdz), PAL.blightBright);
      }
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelStats = handle.stats;
    handle.object3D.userData.familyLook = look;
  }

  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildGhoulEliteRig(ASSET_ID, ctx);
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

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildGhoulEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.6, y: 0, z: -0.56 }),
  max: Object.freeze({ x: 0.6, y: 2.28, z: 0.44 }),
});

function makeRigidSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix: Object.freeze([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      x, y, z, 1,
    ]),
    inheritScale: false,
  });
}

const CREATURE_SOCKETS = Object.freeze([
  makeRigidSocket('hand.R', 'arm_R_lower', 0.04, -0.42, 0.16),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.04, -0.42, 0.16),
  makeRigidSocket('back.high', 'torso', 0, 0.42, -0.26),
  makeRigidSocket('head', 'head', 0, 0.36, 0.04),
]);

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const GHOUL_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '墓穴瘟爪厉鬼',
  nameEn: 'Crypt Blightclaw Ghoul Elite',
  lore: '盘踞于古墓、遗迹与阴暗地牢深处的精英阶食尸厉鬼，佝偻脊背刺出狰狞骨棘，颈腕踝锁着锈蚀墓铁断链镣铐，披挂破烂暗紫裹尸大氅，外突獠牙颌骨配幽绿怨瞳，挥舞泛着腐毒荧光绿的巨化双爪撕裂闯入者。',
  tags: ['creature', 'fauna', 'ghoul', 'biped', 'elite', 'undead', 'crypt', 'ruin', 'dungeon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 11,
    maxHp: 138,
    ac: 16,
    speed: 10.2,
    abilities: { STR: 18, DEX: 17, CON: 17, INT: 9, WIS: 12, CHA: 10 },
    actions: ['attack_claw_r', 'attack_claw_l', 'attack_bite', 'roar'],
    xpReward: 740,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildGhoulEliteRig(ASSET_ID, {
      lodLevel: 0,
      look: ALL_COVERED_LOOKS[idx],
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '墓穴瘟爪厉鬼',
  nameEn: 'Crypt Blightclaw Ghoul Elite',
  lore: '盘踞于古墓、遗迹与阴暗地牢深处的精英阶食尸厉鬼，佝偻脊背刺出狰狞骨棘，颈腕踝锁着锈蚀墓铁断链镣铐，披挂破烂暗紫裹尸大氅，外突獠牙颌骨配幽绿怨瞳，挥舞泛着腐毒荧光绿的巨化双爪撕裂闯入者。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'ghoul', 'biped', 'elite', 'crypt_ravager', 'crypt', 'ruin', 'dungeon']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sockets: CREATURE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: Object.freeze({
    pupilShape: 'GlowingCore',
    nocturnalDilate: 0.2,
    nightGlow: 0.65,
    moodTint: 'sickly_jade',
  }),
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ghoul',
    eyeProfile: Object.freeze({
      pupilShape: 'GlowingCore',
      nocturnalDilate: 0.2,
      nightGlow: 0.65,
      moodTint: 'sickly_jade',
    }),
    intelligenceTier: 'Instinct',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  archetype: GHOUL_ELITE_ARCHETYPE,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
