/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_griffin_elite.js
 * Session 5 Phase 4 (Wave P4F06 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_griffin_elite` (pack_fauna_creature_families_expansion).
 *
 * Royal Armored Griffin King Elite (皇家战甲狮鹫王):
 * - High-ranking cliff and highland sovereign (`cliff` / `highland` / `canyon`)
 *   sculpted with `VoxelV3RigKernel`, `AnatomyLoft`, and `JointConstraints`:
 *   towering platinum-crested eagle head with direct-voxel hooked golden beak
 *  , gilded bronze royal breastplate and sculpted
 *   shoulder pauldrons, solid 3-voxel-thick `-Z` folded royal platinum-gold
 *   layered wings (`wing_L`, `wing_R` with `rz <= 0.18`), armored greaves over
 *   eagle talons and lion paws, and a long 3-segment lion tail ringed with
 *   gilded bronze bands (`tail_0` -> `tail_1` -> `tail_2`).
 * - Quadruped rig (`leg_{FL,FR,RL,RR}_{upper,lower}`, `foot_{FL,FR,RL,RR}`)
 *   with strict `L = -X, R = +X` mirroring, all four feet resting strictly
 *   flush at y = 0, detachable sockets (`saddle`, `back.high`, `head`,
 *   `chest`), and `motionFit` (`preset: 'plantigrade'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, createAnatomicalSculptor, loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3c30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b632",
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
        -0.132,
        0.11,
        0.154
      ],
      "max": [
        -0.088,
        0.154,
        0.198
      ]
    },
    "center": [
      -0.11,
      0.132,
      0.176
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#f2b026",
    "eyelidHex": "#3d3024",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.088,
        0.11,
        0.154
      ],
      "max": [
        0.132,
        0.154,
        0.198
      ]
    },
    "center": [
      0.11,
      0.132,
      0.176
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#f2b026",
    "eyelidHex": "#3d3024",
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


export const ASSET_ID = 'cfam_griffin_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;

const RANKS = Object.freeze(['elite', 'sky_marshal', 'griffin_king']);
const FORMS = Object.freeze(['base', 'royal_crest']);
const COATS = Object.freeze([null, 'sun_aegis', 'canyon_bronze']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'griffin',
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
        familyId: 'griffin',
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
  familyId: 'griffin',
  speciesId: 'griffin',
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
  id: 'griffin',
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
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.35,
  nightGlow: 0.28,
  moodTint: 'amber_raptor',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.132, 0.088, 0.132]),
      max: Object.freeze([-0.088, 0.176, 0.22]),
    }),
    center: Object.freeze([-0.11, 0.132, 0.176]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xf2b026,
    eyelidHex: 0x3d3024,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.11, 0.088, 0.132]),
      max: Object.freeze([0.154, 0.176, 0.22]),
    }),
    center: Object.freeze([0.132, 0.132, 0.176]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xf2b026,
    eyelidHex: 0x3d3024,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'plantigrade',
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['preen', 'doze', 'sleep', 'flee_panic']),
  wingBind: 'folded',
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.48,
  sway: 0.048,
  lateral: 0.018,
  counter: 0.078,
  tailLag: 0.62,
  crestLag: 0.18,
  breathHz: 0.34,
  breath: 0.01,
  curiosity: 0.22,
  windup: 0.4,
  strike: 0.17,
  recovery: 0.45,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// All 4 foot pivots sit at y = 6 voxels (0.132m); soles and talons rest strictly flush at y = 0.
// Head pivot sits at [0, 74, 28]; hooked eagle beak front sits at [0, 76, 46] -> local [0, 2, 18] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_RL_upper', 'leg_RL_lower', 'foot_RL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_RR_upper', 'leg_RR_lower', 'foot_RR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 2 * VOXEL_SIZE, 18 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Paint shaders (ALWAYS invoked immediately with (x, y, z) to produce integer hex colors)
const platinumFeatherPaint = paint('feather', 0xe8edf2);
const silverFeatherPaint = paint('feather', 0xbec9d6);
const slateFeatherPaint = paint('feather', 0x7c8fa6);
const lionGoldFurPaint = paint('fur', 0xc99642);
const lionTawnyFurPaint = paint('fur', 0x9c6b29);
const canyonFurPaint = paint('fur', 0xa86034);
const bronzePlatePaint = paint('metal', 0x9e7134);
const gildedGoldPaint = paint('metal', 0xe5b84b);
const royalCrimsonPaint = paint('silk', 0x8f1d2c);
const royalNavyPaint = paint('silk', 0x1e3358);

const PAL = Object.freeze({
  beakGold: 0xf4c430,
  beakTip: 0xc98a18,
  beakSlit: 0x2a1c14,
  eyeAmber: 0xffd54f,
  eyeCore: 0xfffbe6,
  eyeRim: 0x241910,
  talonIvory: 0x2c241d,
  talonTip: 0x16120e,
  goldHighlight: 0xffdf73,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'griffin', rank, specialty: null, form, regional };
}

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function makeGriffinShaders(look) {
  const isSun = look.regional === 'sun_aegis';
  const isCanyon = look.regional === 'canyon_bronze';

  const shadePlumage = (x, y, z) => {
    if (isSun && (y + z) % 8 === 0) return gildedGoldPaint(x, y, z);
    // Clean tonal plumage bands (no high-contrast per-voxel random speckle)
    const band = y * 0.65 + z * 0.35;
    const row = Math.floor(band / 5);
    if (y >= 72 || row % 3 === 0) return platinumFeatherPaint(x, y, z);
    if (row % 3 === 1 || y >= 56) return silverFeatherPaint(x, y, z);
    return slateFeatherPaint(x, y, z);
  };

  const shadeFur = (x, y, z) => {
    const n = hash3(x, y, z);
    if (isCanyon) return n > 0.45 ? canyonFurPaint(x, y, z) : lionTawnyFurPaint(x, y, z);
    return n > 0.45 ? lionGoldFurPaint(x, y, z) : lionTawnyFurPaint(x, y, z);
  };

  const shadeArmor = (x, y, z, isTrim = false) => {
    if (isTrim) return gildedGoldPaint(x, y, z);
    const n = hash3(x, y, z);
    return n > 0.65 ? gildedGoldPaint(x, y, z) : bronzePlatePaint(x, y, z);
  };

  const shadeCloth = (x, y, z) => {
    return isSun ? royalNavyPaint(x, y, z) : royalCrimsonPaint(x, y, z);
  };

  return { shadePlumage, shadeFur, shadeArmor, shadeCloth };
}

// Lion hindquarters to broad armored griffin chest (z = -38..24)
const BODY_PROFILE = axialProfile([
  [-38, 44.0, 8.8, 9.2],
  [-30, 45.5, 11.4, 11.4],
  [-20, 46.0, 11.8, 11.6],
  [-10, 46.5, 11.4, 11.8],
  [2, 48.0, 13.0, 13.4],
  [14, 50.5, 14.6, 14.4],
  [22, 52.0, 12.2, 12.6],
  [26, 53.0, 8.8, 9.6],
]);

// Majestic upright eagle neck (z = 16..34)
const NECK_PROFILE = axialProfile([
  [12, 50.0, 9.8, 10.2],
  [16, 54.0, 9.2, 9.6],
  [21, 60.5, 8.4, 8.6],
  [26, 67.5, 7.6, 7.8],
  [30, 73.5, 6.8, 7.0],
  [34, 77.0, 6.0, 6.2],
]);

// Long muscular lion tail with gilded bronze rings & plumed tuft (z = -74..-32)
const TAIL_PROFILE = axialProfile([
  [-74, 28.0, 4.2, 4.2],
  [-68, 25.0, 3.0, 3.0],
  [-60, 27.5, 2.5, 2.5],
  [-50, 33.0, 2.8, 2.8],
  [-40, 39.5, 3.2, 3.2],
  [-32, 43.0, 3.8, 3.8],
  [-28, 44.0, 4.2, 4.2],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.14, 0.16], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.18 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.34], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.32 }),
    head: jointLimits('head', false, { rx: [-0.24, 0.34], ry: [-0.4, 0.4], rz: [-0.18, 0.18], bend: 0.34 }),
    // Solid `-Z` folded royal wings strictly capped at rz <= 0.18
    wing_L: jointLimits('wing_L', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-0.65, 0.65], bend: 0.65 }),
    wing_R: jointLimits('wing_R', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-0.65, 0.65], bend: 0.65 }),
    // Long gilded-ring lion tail
    tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.3, 0.3], rz: [-0.16, 0.16], bend: 0.28 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.28, 0.28], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.32 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.32], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.36 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.58, 0.58], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.62, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.44 }),
    foot_FL: jointLimits('foot_FL', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.32 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.58, 0.58], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.62, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.44 }),
    foot_FR: jointLimits('foot_FR', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.32 }),
    leg_RL_upper: jointLimits('leg_RL_upper', false, { rx: [-0.56, 0.58], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_RL_lower: jointLimits('leg_RL_lower', false, { rx: [0, 0.64], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.46 }),
    foot_RL: jointLimits('foot_RL', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.32 }),
    leg_RR_upper: jointLimits('leg_RR_upper', false, { rx: [-0.56, 0.58], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_RR_lower: jointLimits('leg_RR_lower', false, { rx: [0, 0.64], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.46 }),
    foot_RR: jointLimits('foot_RR', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.32 }),
  };
}

function buildGriffinEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const look = normalizeLook(ctx.look);
  const rigCtx = { ...ctx, lodLevel };
  const { shadePlumage, shadeFur, shadeArmor, shadeCloth } = makeGriffinShaders(look);
  const isSkyMarshal = look.rank === 'sky_marshal';
  const isGriffinKing = look.rank === 'griffin_king';
  const isRoyalCrest = look.form === 'royal_crest';
  const grandCrest = isRoyalCrest || isGriffinKing;

  const torsoPlug = loftSocketPlug(BODY_PROFILE, -12, -1, 0.34, 3);
  const neck0Plug = loftSocketPlug(NECK_PROFILE, 20, -1, 0.34, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -36, 1, 0.34, 3);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -48, 1, 0.36, 3);
  const tail2Plug = loftSocketPlug(TAIL_PROFILE, -60, 1, 0.38, 3);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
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
      const boneDefault = (name.startsWith('wing_') || name === 'neck_0' || name === 'head') ? 'feather' : 'fur';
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
  const part = createAnatomicalSculptor({ bone: semRig.bone });
  const partMat = (name, parent, pivot, lo, hi, draw, defaultMat = 'feather') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const point = (x, y, z, color, matKey = defaultMat) => g.set(x - a, y - b, z - c, color, safeMat(matKey));
      const sweep = (pts, colFn, opts) => {
        const mk = safeMat(opts?.matKey ?? defaultMat);
        const localPts = pts.map((p) => ({
          x: p.x - a,
          y: p.y - b,
          z: p.z - c,
          rx: p.rx ?? p.r ?? 1.5,
          ryTop: p.ryTop ?? p.r ?? 1.5,
          ryBot: p.ryBot ?? p.r ?? 1.5,
        }));
        sweepTransportTube(
          (lx, ly, lz, col) => point(Math.round(lx + a), Math.round(ly + b), Math.round(lz + c), col, mk),
          localPts,
          (lx, ly, lz) => (typeof colFn === 'function' ? colFn(lx + a, ly + b, lz + c) : colFn),
          opts ?? { stepsPerSeg: 24 },
        );
      };
      draw({ point, sweep });
    });
  };

  // 1. PELVIS (muscular golden lion hindquarters with royal crimson & gilded bronze croup barding, z = -36..-12)
  part('pelvis', 'root', [0, 44, -22], [-15, 30, -39], [15, 60, -10], (draw) => {
    draw.loft(BODY_PROFILE, -36, -12, (x, y, z) => {
      // Royal barding saddle cloth & gilded bronze croup trim over the upper back
      if (y >= 51 && z >= -32 && z <= -14) {
        if (Math.abs(x) <= 9 && (z === -32 || z === -14 || Math.abs(x) === 9)) {
          return shadeArmor(x, y, z, true);
        }
        return shadeCloth(x, y, z);
      }
      return shadeFur(x, y, z);
    });
  });

  // 2. TORSO (broad armored griffin chest, gilded bronze breastplate & sculpted royal shoulder pauldrons, z = -12..24)
  part('torso', 'pelvis', [0, 46, -12], [-21, 32, torsoPlug.from - 2], [21, 68, 28], (draw) => {
    torsoPlug.draw(draw.loft, () => lionTawnyFurPaint(0, 46, -12));
    draw.loft(BODY_PROFILE, -12, 24, (x, y, z) => {
      // Transition from golden lion midsection to platinum-feathered eagle forequarters
      const isFrontPlate = z >= 10 && y >= 39 && y <= 61 && Math.abs(x) <= 13;
      if (isFrontPlate) {
        const isTrim =
          Math.abs(x) <= 2 && y >= 45 && y <= 57
          || z === 10
          || y === 39
          || y === 61;
        return shadeArmor(x, y, z, isTrim);
      }
      // Royal crimson & gold saddle-cloth mantle over the mid-back
      if (y >= 54 && z >= -10 && z <= 8 && Math.abs(x) <= 11) {
        if (Math.abs(x) >= 9 || z === -10 || z === 8) return shadeArmor(x, y, z, true);
        return shadeCloth(x, y, z);
      }
      if (z >= 4) return shadePlumage(x, y, z);
      return shadeFur(x, y, z);
    });

    // Sculpted gilded bronze breastplate keel & royal sun-emblem relief on the front chest (z = 23..27)
    for (let y = 43; y <= 59; y++) {
      const halfW = Math.max(1, Math.round(6.5 - Math.abs(y - 51) * 0.55));
      for (let x = -halfW; x <= halfW; x++) {
        const isRim = Math.abs(x) === halfW || y === 43 || y === 59;
        const isCrest = Math.abs(x) <= 1 && y >= 48 && y <= 54;
        draw.point(x, y, 25, isCrest ? PAL.goldHighlight : shadeArmor(x, y, 25, isRim));
        if (Math.abs(x) <= halfW - 1 && y >= 45 && y <= 57) {
          draw.point(x, y, 26, isCrest ? PAL.goldHighlight : shadeArmor(x, y, 26, false));
        }
      }
    }

    // Layered gilded bronze & platinum royal shoulder pauldrons over fore-shoulders (x = +-14..+-19)
    for (const s of [-1, 1]) {
      draw.sweep([
          { x: s * 14.5, y: 55.0, z: 14.0, rx: 5.2, ryTop: 5.2, ryBot: 5.2 },
          { x: s * 17.0, y: 52.0, z: 15.5, rx: 4.6, ryTop: 4.6, ryBot: 4.6 },
          { x: s * 16.0, y: 48.0, z: 16.0, rx: 3.8, ryTop: 3.8, ryBot: 3.8 },
        ], (x, y, z) => {
          const isTrim = y >= 58 || y <= 46 || Math.abs(x) >= 19;
          return shadeArmor(x, y, z, isTrim);
        });
      // Swept-back golden pauldron wing-fin (enlarged war-shields on sky_marshal, imperial crest on griffin_king)
      draw.sweep([
          { x: s * 16.5, y: 57.5, z: 13.0, rx: 1.6, ryTop: 1.6, ryBot: 1.6 },
          { x: s * (isSkyMarshal ? 20.0 : 18.5), y: isSkyMarshal || isGriffinKing ? 65.5 : 62.5, z: 8.0, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
        ], (x, y, z) => gildedGoldPaint(x, y, z));
      if (isSkyMarshal) {
        // Sky Marshal armored shoulder vane guard-bars
        draw.sweep([
            { x: s * 15.0, y: 58.0, z: 17.0, rx: 1.5, ryTop: 1.5, ryBot: 1.5 },
            { x: s * 19.0, y: 63.0, z: 18.5, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
          ], (x, y, z) => shadeArmor(x, y, z, true));
      } else if (isGriffinKing) {
        // Griffin King imperial high dorsal cantle-arch framing the royal saddle
        draw.sweep([
            { x: s * 8.0, y: 59.0, z: -6.0, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
            { x: s * 5.0, y: 66.0, z: -8.0, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
          ], (x, y, z) => gildedGoldPaint(x, y, z));
      }
    }
  });

  // 3. NECK_0 (majestic platinum-feathered eagle neck with gilded bronze gorget collar, z = 20..32)
  part('neck_0', 'torso', [0, 56, 20], [-11, 50, neck0Plug.from - 2], [11, 80, 36], (draw) => {
    neck0Plug.draw(draw.loft, () => silverFeatherPaint(0, 56, 20));
    draw.loft(NECK_PROFILE, 20, 32, (x, y, z) => {
      // Gilded bronze royal gorget band around the base of the neck
      if (y >= 55 && y <= 60) {
        return shadeArmor(x, y, z, y === 55 || y === 60);
      }
      return shadePlumage(x, y, z);
    });
    // Swept-back platinum hackle crest along the back of the neck
    for (let y = 58; y <= 76; y += 3) {
      const zBack = 16 + (y - 58) * 0.45;
      draw.sweep([
          { x: 0, y: y, z: zBack, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
          { x: 0, y: y + 2.5, z: zBack - 4.0, rx: 1.2, ryTop: 1.2, ryBot: 1.2 },
        ], shadePlumage);
    }
  });

  // 4. HEAD (noble platinum-crested eagle head, direct-voxel hooked golden beak, gilded brow circlet & amber eyes)
  // lo[0]=-12 (even) so lodStep=2 dx=1 winners mirror symmetrically around x=0:
  //   [-6,-5](-5) <-> [4,5](+5),  [-4,-3](-3) <-> [2,3](+3),  [-2,-1](-1) <-> [0,1](+1).
  partMat('head', 'neck_0', [0, 74, 28], [-12, 68, 12], [11, 98, 49], (draw) => {
    // Broad eagle cranium in platinum-white plumage (y = 71..86, z = 22..38)
    for (let y = 71; y <= 86; y++) {
      const ty = (y - 71) / 15;
      const rx = 6.2 + 1.4 * Math.sin(ty * Math.PI);
      const rz = 7.4 + 1.2 * Math.sin(ty * Math.PI);
      for (let x = -8; x <= 8; x++) {
        for (let z = 21; z <= 38; z++) {
          const dz = z - 29.5;
          const d = (x * x) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d <= 1.0) {
            const isCirclet = y === 82 && z >= 29 && Math.abs(x) <= 6;
            draw.point(x, y, z, isCirclet ? gildedGoldPaint(x, y, z) : shadePlumage(x, y, z));
          }
        }
      }
    }

    // Direct-voxel sculpted hooked golden eagle beak (z = 36..47, y = 70..81)
    // Centered symmetric spans under lo[0]=-12: x in [-4..3] (base) -> [-2..1] (tip).
    for (let z = 36; z <= 47; z++) {
      const t = (z - 36) / 11;
      const xLo = t < 0.45 ? -4 : -2;
      const xHi = t < 0.45 ? 3 : 1;
      const yTop = Math.round(80.5 - t * t * 6.5);
      const yBot = Math.round(72.5 - Math.max(0, t - 0.55) * 6.5);
      for (let x = xLo; x <= xHi; x++) {
        for (let y = yBot; y <= yTop; y++) {
          const isSlit = y === 74 && z <= 40 && (x <= xLo + 1 || x >= xHi - 1);
          const isTip = z >= 45 || y <= 71;
          const col = isSlit ? PAL.beakSlit : isTip ? PAL.beakTip : PAL.beakGold;
          draw.point(x, y, z, col);
        }
      }
    }

    // Exact lodStep=2 mirror-symmetric uniform golden-amber eyes ([-6,-5] <-> [4,5], y=79..80, z=35..36)
    for (const [exLo, exHi, backX] of [[-6, -5, -4], [4, 5, 3]]) {
      for (let y = 79; y <= 80; y += 1) {
        for (let z = 35; z <= 36; z += 1) draw.point(backX, y, z, 0x1e1814);
      }
      for (let x = exLo; x <= exHi; x += 1) {
        for (let z = 34; z <= 37; z += 1) draw.point(x, 81, z, PAL.eyeRim, 'eyelid_skin');
        for (let z = 35; z <= 36; z += 1) draw.point(x, 78, z, PAL.eyeRim, 'eyelid_skin');
      }
      for (let x = exLo; x <= exHi; x += 1) {
        for (let y = 79; y <= 80; y += 1) {
          for (let z = 35; z <= 36; z += 1) draw.point(x, y, z, PAL.eyeAmber, 'eye_cornea');
        }
      }
    }
    for (const s of [-1, 1]) {
      draw.point(s * 5, 81, 35, gildedGoldPaint(s * 5, 81, 35));
      // Towering swept-back platinum-gold ear-tuft crown plumes (y = 82..96, z = 14..32)
      draw.sweep([
          { x: s * 4.5, y: 83.0, z: 30.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
          { x: s * 6.5, y: 88.0, z: 23.0, rx: 1.7, ryTop: 1.7, ryBot: 1.7 },
          { x: s * 7.8, y: grandCrest ? 95.5 : 93.0, z: 15.5, rx: 1.15, ryTop: 1.15, ryBot: 1.15 },
        ], (x, y, z) => (y >= 91 ? gildedGoldPaint(x, y, z) : shadePlumage(x, y, z)));
      // Secondary lower cheek-plume tuft
      draw.sweep([
          { x: s * 5.5, y: 77.5, z: 28.0, rx: 1.5, ryTop: 1.5, ryBot: 1.5 },
          { x: s * 8.0, y: 79.0, z: 21.0, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
        ], shadePlumage);
    }

    // Central towering platinum-and-gold royal crown crest plumes + rank/form crown regalia
    for (const [yEnd, zEnd] of [
      [grandCrest ? 96.5 : 94.0, 24.0],
      [grandCrest ? 94.0 : 91.5, 17.0],
    ]) {
      draw.sweep([
          { x: 0, y: 84.5, z: 31.0, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
          { x: 0, y: (84.5 + yEnd) * 0.5, z: (31.0 + zEnd) * 0.5, rx: 1.7, ryTop: 1.7, ryBot: 1.7 },
          { x: 0, y: yEnd, z: zEnd, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
        ], (x, y, z) => (y >= 90 ? PAL.goldHighlight : shadePlumage(x, y, z)));
    }
    if (isSkyMarshal) {
      // Sky Marshal sculpted gilded eagle-chamfron nasal armor plate & crest ridge
      for (let z = 31; z <= 42; z++) {
        const yP = Math.round(83.5 - Math.max(0, z - 35) * 0.4);
        for (let x = -2; x <= 2; x++) {
          draw.point(x, yP, z, Math.abs(x) === 0 ? PAL.goldHighlight : gildedGoldPaint(x, yP, z), 'brass');
        }
      }
    } else if (isGriffinKing) {
      // Griffin King sovereign 3-tine gilded sunburst crown with glowing sapphire-gold forehead gem
      for (const [cx, ch] of [[0, 7], [-4, 5], [4, 5]]) {
        for (let dy = 0; dy <= ch; dy++) {
          draw.point(cx, 85 + dy, 34, dy === ch ? PAL.goldHighlight : gildedGoldPaint(cx, 85 + dy, 34), 'brass');
        }
      }
      draw.point(0, 86, 35, PAL.eyeAmber, 'emissive_rune');
      draw.point(0, 87, 35, PAL.goldHighlight, 'emissive_rune');
    }
    if (isRoyalCrest) {
      // Unconditional royal_crest sweeping outer golden crown feather-spears (distinct on all 3 ranks!)
      for (const s of [-1, 1]) {
        draw.sweep([
            { x: s * 3.0, y: 85.0, z: 31.0, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
            { x: s * 9.0, y: 95.5, z: 22.0, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
          ], (x, y, z) => (y >= 92 ? PAL.goldHighlight : gildedGoldPaint(x, y, z)));
      }
    }
  }, 'feather');

  // 5-6. CAMBERED OVERLAPPING ROYAL PLATINUM-GOLD FOLDED WINGS (W16B anatomical sculpt, zero louvers)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -21 : 9;
    const xHi = s < 0 ? -9 : 21;
    part(`wing_${side}`, 'torso', [s * 12, 58, 8], [xLo, 43, -38], [xHi, 96, 15], (draw) => {
      // Solid cambered airfoil covert shell between leading spar and trailing feather edge
      for (let z = -34; z <= 9; z++) {
        const tz = Math.max(0, Math.min(1, (9 - z) / 43));
        const yLead = 58 + Math.sin(Math.min(1, tz * 1.15) * Math.PI * 0.65) * 32;
        const yTrail = 46 + tz * 22 - Math.sin(tz * Math.PI) * 6;
        const yBot = Math.round(Math.min(yLead, yTrail));
        const yTop = Math.round(Math.max(yLead, yTrail));
        const span = Math.max(1, yTop - yBot);
        for (let y = yBot; y <= yTop; y++) {
          const v = (y - yBot) / span;
          const arch = Math.sin(v * Math.PI) * (2.2 + (1 - tz) * 1.4);
          const xIn = Math.round(s * (11.2 + tz * 0.6));
          const xOut = Math.round(s * (14.6 + arch * 0.95));
          const minX = Math.min(xIn, xOut);
          const maxX = Math.max(xIn, xOut);
          const row = Math.floor((y - yBot) / 3);
          for (let x = minX; x <= maxX; x++) {
            const isOuter = (s > 0 && x === maxX) || (s < 0 && x === minX);
            let col;
            if (v >= 0.88 && z >= -18) col = shadeArmor(x, y, z, z % 4 === 0);
            else if (z <= -28 && (row % 2 === 0)) col = gildedGoldPaint(x, y, z);
            else if (isOuter && (z + row * 2) % 6 === 0) col = silverFeatherPaint(x, y, z);
            else if (v >= 0.55) col = platinumFeatherPaint(x, y, z);
            else col = shadePlumage(x, y, z);
            draw.point(x, y, z, col);
          }
        }
      }
      // Armored gilded bronze wing-bow leading spar sweeping upward and backward along -Z
      draw.sweep(
        [
          { x: s * 13.0, y: 58.0, z: 9.2, rx: 3.1, ryTop: 3.0, ryBot: 2.6 },
          { x: s * 15.2, y: 70.5, z: 1.5, rx: 2.8, ryTop: 2.8, ryBot: 2.4 },
          { x: s * 16.0, y: 82.5, z: -8.5, rx: 2.4, ryTop: 2.4, ryBot: 2.0 },
          { x: s * 15.2, y: 90.5, z: -20.0, rx: 1.9, ryTop: 1.8, ryBot: 1.6 },
        ],
        (x, y, z) => (y >= 84 ? gildedGoldPaint(x, y, z) : shadeArmor(x, y, z, y % 5 === 0)),
      );
      // Individual sculpted overlapping royal primary pinions seated solidly inside the covert shell
      const featherSpars = [
        { y0: 88, z0: -18, y1: 86, z1: -34, r: 1.75, gildedTip: true },
        { y0: 82, z0: -11, y1: 79, z1: -33, r: 1.9, gildedTip: true },
        { y0: 75, z0: -4, y1: 71, z1: -31, r: 2.0, gildedTip: false },
        { y0: 68, z0: 1, y1: 63, z1: -26, r: 2.0, gildedTip: true },
        { y0: 61, z0: 4, y1: 55, z1: -20, r: 1.95, gildedTip: false },
        { y0: 54, z0: 6, y1: 49, z1: -14, r: 1.85, gildedTip: false },
      ];
      for (const sp of featherSpars) {
        draw.sweep(
          [
            { x: s * 14.2, y: sp.y0, z: sp.z0, rx: sp.r, ryTop: sp.r, ryBot: sp.r * 0.9 },
            { x: s * 14.6, y: (sp.y0 + sp.y1) * 0.5, z: (sp.z0 + sp.z1) * 0.5, rx: sp.r * 0.95, ryTop: sp.r * 0.9, ryBot: sp.r * 0.85 },
            { x: s * 13.6, y: sp.y1, z: sp.z1, rx: Math.max(1.25, sp.r - 0.35), ryTop: Math.max(1.15, sp.r - 0.4), ryBot: Math.max(1.05, sp.r - 0.45) },
          ],
          (x, y, z) => {
            if (sp.gildedTip && z <= sp.z1 + 5) return gildedGoldPaint(x, y, z);
            if (z >= sp.z0 - 4) return silverFeatherPaint(x, y, z);
            return shadePlumage(x, y, z);
          },
        );
      }
    });
  }

  // 7-9. LONG MUSCULAR LION TAIL WITH GILDED BRONZE RINGS & GOLDEN TUFT (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 41, -36], [-6, 30, -50], [6, 48, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => lionTawnyFurPaint(0, 41, -36));
    draw.loft(TAIL_PROFILE, -48, -36, (x, y, z) => {
      if (z === -41 || z === -42) return gildedGoldPaint(x, y, z);
      return shadeFur(x, y, z);
    });
  });

  part('tail_1', 'tail_0', [0, 34, -48], [-6, 22, -62], [6, 40, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => lionTawnyFurPaint(0, 34, -48));
    draw.loft(TAIL_PROFILE, -60, -48, (x, y, z) => {
      if (z === -54 || z === -55) return gildedGoldPaint(x, y, z);
      return shadeFur(x, y, z);
    });
  });

  part('tail_2', 'tail_1', [0, 27, -60], [-7, 20, -76], [7, 36, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => lionTawnyFurPaint(0, 27, -60));
    draw.loft(TAIL_PROFILE, -74, -60, (x, y, z) => {
      if (z === -65 || z === -66) return gildedGoldPaint(x, y, z);
      if (z <= -67) return shadePlumage(x, y, z);
      return shadeFur(x, y, z);
    });
  });

  // 10-15. ARMORED EAGLE-TALON FORELEGS FLUSH AT y = 0 (`FL` = -X, `FR` = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xHip = s * 11;
    const xLo = xHip - 7;
    const xHi = xHip + 7;

    // Feathered upper foreleg with gilded bronze knee cop (y = 22..48)
    part(`leg_F${side}_upper`, 'torso', [xHip, 44, 15], [xLo, 21, 7], [xHi, 50, 23], (draw) => {
      draw.sweep([
          { x: xHip, y: 45.0, z: 15.0, rx: 5.4, ryTop: 5.4, ryBot: 5.4 },
          { x: xHip, y: 35.0, z: 16.0, rx: 4.6, ryTop: 4.6, ryBot: 4.6 },
          { x: xHip, y: 25.0, z: 16.5, rx: 4.0, ryTop: 4.0, ryBot: 4.0 },
        ], (x, y, z) => (y <= 28 && z >= 16 ? shadeArmor(x, y, z, y === 28) : shadePlumage(x, y, z)));
    });

    // Lower armored fore-shin with sculpted gilded bronze greave (y = 5..27)
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [xHip, 25, 16], [xLo, 4, 9], [xHi, 28, 24], (draw) => {
      draw.sweep([
          { x: xHip, y: 26.0, z: 16.5, rx: 4.0, ryTop: 4.0, ryBot: 4.0 },
          { x: xHip, y: 16.0, z: 16.0, rx: 3.6, ryTop: 3.6, ryBot: 3.6 },
          { x: xHip, y: 6.5, z: 16.0, rx: 3.2, ryTop: 3.2, ryBot: 3.2 },
        ], (x, y, z) => {
          // Royal gilded bronze shin greave wrapping the lower foreleg
          if (y >= 9 && y <= 23) {
            return shadeArmor(x, y, z, y === 9 || y === 23 || z >= 19);
          }
          return PAL.beakGold;
        });
    });

    // Powerful golden eagle-talon forefoot resting strictly flush at y = 0 (y = 0..7)
    part(`foot_F${side}`, `leg_F${side}_lower`, [xHip, 6, 16], [xLo, 0, 8], [xHi, 9, 29], (draw) => {
      for (let y = 0; y <= 6; y++) {
        const rx = y <= 2 ? 3.8 : 3.2;
        const rz = y <= 2 ? 4.4 : 3.4;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 5; dz++) {
            if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
              draw.point(xHip + dx, y, 16 + dz, y === 0 ? PAL.beakTip : PAL.beakGold);
            }
          }
        }
      }
      // Three forward raptorial eagle talons + rear hallux flush at y = 0
      for (const [tdx, tdz] of [
        [-2.8, 9.5],
        [0.0, 11.2],
        [2.8, 9.5],
      ]) {
        draw.sweep([
            { x: xHip + tdx * 0.45, y: 2.8, z: 19.5, rx: 1.3, ryTop: 1.3, ryBot: 1.3 },
            { x: xHip + tdx * 0.85, y: 1.4, z: 16 + tdz - 2.2, rx: 1.05, ryTop: 1.05, ryBot: 1.05 },
            { x: xHip + tdx, y: 0.5, z: 16 + tdz, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
          ], (x, y, z) => (z >= 16 + tdz - 2.5 ? PAL.talonTip : PAL.beakGold));
        draw.point(Math.round(xHip + tdx), 0, Math.round(16 + tdz), PAL.talonTip);
      }
      // Rear gripping hallux talon flush at y = 0
      draw.sweep([
          { x: xHip, y: 2.4, z: 13.0, rx: 1.15, ryTop: 1.15, ryBot: 1.15 },
          { x: xHip, y: 0.5, z: 10.0, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
        ], (x, y, z) => (z <= 11 ? PAL.talonTip : PAL.beakGold));
      draw.point(xHip, 0, 10, PAL.talonTip);
    });
  }

  // 16-21. ARMORED LION HINDLEGS FLUSH AT y = 0 (`RL` = -X, `RR` = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xHip = s * 11;
    const xLo = xHip - 7;
    const xHi = xHip + 7;

    // Muscular golden lion haunch with bronze thigh trim (y = 22..48)
    part(`leg_R${side}_upper`, 'pelvis', [xHip, 44, -26], [xLo, 21, -35], [xHi, 50, -17], (draw) => {
      draw.sweep([
          { x: xHip, y: 44.5, z: -26.0, rx: 5.8, ryTop: 5.8, ryBot: 5.8 },
          { x: xHip, y: 34.5, z: -24.5, rx: 4.9, ryTop: 4.9, ryBot: 4.9 },
          { x: xHip, y: 25.0, z: -27.5, rx: 4.0, ryTop: 4.0, ryBot: 4.0 },
        ], (x, y, z) => (y >= 40 && Math.abs(x) >= 14 ? shadeArmor(x, y, z, true) : shadeFur(x, y, z)));
    });

    // Lower lion hock with gilded bronze shin greave (y = 5..27)
    part(`leg_R${side}_lower`, `leg_R${side}_upper`, [xHip, 25, -27], [xLo, 4, -35], [xHi, 28, -20], (draw) => {
      draw.sweep([
          { x: xHip, y: 26.0, z: -27.5, rx: 4.0, ryTop: 4.0, ryBot: 4.0 },
          { x: xHip, y: 16.0, z: -28.0, rx: 3.5, ryTop: 3.5, ryBot: 3.5 },
          { x: xHip, y: 6.5, z: -27.0, rx: 3.2, ryTop: 3.2, ryBot: 3.2 },
        ], (x, y, z) => {
          if (y >= 9 && y <= 21) {
            return shadeArmor(x, y, z, y === 9 || y === 21);
          }
          return shadeFur(x, y, z);
        });
    });

    // Clawed royal lion hindpaw resting strictly flush at y = 0 (y = 0..7)
    part(`foot_R${side}`, `leg_R${side}_lower`, [xHip, 6, -27], [xLo, 0, -34], [xHi, 9, -15], (draw) => {
      for (let y = 0; y <= 6; y++) {
        const rx = y <= 2 ? 4.0 : 3.3;
        const rz = y <= 2 ? 4.8 : 3.6;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 6; dz++) {
            if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
              draw.point(xHip + dx, y, -27 + dz, y === 0 ? lionTawnyFurPaint(xHip + dx, y, -27 + dz) : shadeFur(xHip + dx, y, -27 + dz));
            }
          }
        }
      }
      // Three clawed lion toes flush at y = 0
      for (const [tdx, tdz] of [
        [-2.4, 8.5],
        [0.0, 9.8],
        [2.4, 8.5],
      ]) {
        draw.sweep([
            { x: xHip + tdx * 0.5, y: 2.4, z: -23.0, rx: 1.2, ryTop: 1.2, ryBot: 1.2 },
            { x: xHip + tdx, y: 0.5, z: -27 + tdz, rx: 0.85, ryTop: 0.85, ryBot: 0.85 },
          ], (x, y, z) => (z >= -27 + tdz - 2.0 ? PAL.talonIvory : shadeFur(x, y, z)));
        draw.point(Math.round(xHip + tdx), 0, Math.round(-27 + tdz), PAL.talonTip);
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
  const handle = buildGriffinEliteRig(ASSET_ID, ctx);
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
  return buildGriffinEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.46, y: 0, z: -1.68 }),
  max: Object.freeze({ x: 0.46, y: 2.16, z: 1.08 }),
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
  makeRigidSocket('saddle', 'torso', 0, 0.36, 0.08),
  makeRigidSocket('back.high', 'torso', 0, 0.42, -0.06),
  makeRigidSocket('head', 'head', 0, 0.42, 0.04),
  makeRigidSocket('chest', 'torso', 0, 0.14, 0.84),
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

const GRIFFIN_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '皇家战甲狮鹫王',
  nameEn: 'Royal Armored Griffin King Elite',
  lore: '盘踞于高崖绝壁、高地圣坛与大峡谷之巅的精英阶狮鹫王者，白金冠羽鹰首配鎏金青铜胸甲与肩甲，背负厚实层叠的皇家白金羽纹折翼，四足护胫利爪与带金环的长狮尾尽显威仪。',
  tags: ['creature', 'fauna', 'griffin', 'quadruped', 'elite', 'cliff', 'highland', 'canyon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'quadruped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 13,
    maxHp: 176,
    ac: 18,
    speed: 11.4,
    abilities: { STR: 20, DEX: 17, CON: 18, INT: 12, WIS: 16, CHA: 16 },
    actions: ['attack_claw_r', 'attack_bite', 'attack_pounce', 'roar'],
    xpReward: 960,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildGriffinEliteRig(ASSET_ID, {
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
  name: '皇家战甲狮鹫王',
  nameEn: 'Royal Armored Griffin King Elite',
  lore: '盘踞于高崖绝壁、高地圣坛与大峡谷之巅的精英阶狮鹫王者，白金冠羽鹰首配鎏金青铜胸甲与肩甲，背负厚实层叠的皇家白金羽纹折翼，四足护胫利爪与带金环的长狮尾尽显威仪。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'griffin', 'quadruped', 'elite', 'griffin_king', 'cliff', 'highland', 'canyon']),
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
    pupilShape: 'Round',
    nocturnalDilate: 0.42,
    nightGlow: 0.2,
    moodTint: 'raptor_gold',
  }),
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'griffin',
    eyeProfile: Object.freeze({
      pupilShape: 'Round',
      nocturnalDilate: 0.42,
      nightGlow: 0.2,
      moodTint: 'raptor_gold',
    }),
    intelligenceTier: 'Low',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  archetype: GRIFFIN_ELITE_ARCHETYPE,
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
