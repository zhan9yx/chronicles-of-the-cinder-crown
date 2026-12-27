/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_giant_rat_elite.js
 * Session 5 Phase 4 (Wave P4F07 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_giant_rat_elite` (pack_fauna_creature_families_expansion).
 *
 * Cellar Plague Rat King Elite (地窖瘟疫巨鼠王):
 * - Hulking subterranean apex vermin (`cavern` / `dungeon` / `ruin` /
 *   `town_village`) sculpted with `VoxelV3RigKernel`, `AnatomyLoft`, and
 *   `JointConstraints`: massive hunched dark-mottled dorsal mane, jagged
 *   ossified spine spikes and crimson battle scars, broken iron chains and a
 *   cracked bronze medallion wrapped around the neck, tapered scarred rodent
 *   snout with direct-voxel venom-coated long incisors and glowing plague-green
 *   eyes, notched tattered ears (`ear_L`, `ear_R`), and a thick muscular
 *   whip-like scaly rat tail ringed with bone bands (`tail_0` -> `tail_1` ->
 *   `tail_2`).
 * - Low-slung quadruped rig (`leg_{FL,FR,RL,RR}_{upper,lower}`,
 *   `foot_{FL,FR,RL,RR}`) with strict `L = -X, R = +X` mirroring, clawed paws
 *   resting strictly flush at y = 0, detachable sockets (`back.high`, `head`,
 *   `neck`, `chest`), and `motionFit` (`preset: 'plantigrade'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, createAnatomicalSculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3c32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.5,
      eyeGlowHex: "#f29838",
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
        -0.14,
        0.04,
        0.18
      ],
      "max": [
        -0.1,
        0.08,
        0.24
      ]
    },
    "center": [
      -0.12,
      0.06,
      0.21
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#7ce62e",
    "eyelidHex": "#2d2824",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ce62e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.12,
        0.04,
        0.18
      ],
      "max": [
        0.16,
        0.08,
        0.24
      ]
    },
    "center": [
      0.14,
      0.06,
      0.21
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#7ce62e",
    "eyelidHex": "#2d2824",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ce62e",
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


export const ASSET_ID = 'cfam_giant_rat_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['elite', 'sewer_tyrant', 'plague_king']);
const FORMS = Object.freeze(['base', 'spined_hump']);
const COATS = Object.freeze([null, 'sewer_soot', 'blight_brindle']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'giant_rat',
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
        familyId: 'giant_rat',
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
  familyId: 'giant_rat',
  speciesId: 'giant_rat',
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
  id: 'giant_rat',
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
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.78,
  nightGlow: 0.55,
  moodTint: 'plague_green',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.02, 0.16]),
      max: Object.freeze([-0.1, 0.1, 0.26]),
    }),
    center: Object.freeze([-0.12, 0.06, 0.21]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0x7ce62e,
    eyelidHex: 0x2d2824,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.02, 0.16]),
      max: Object.freeze([0.16, 0.1, 0.26]),
    }),
    center: Object.freeze([0.14, 0.06, 0.21]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0x7ce62e,
    eyelidHex: 0x2d2824,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'plantigrade',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'forage_scavenge', 'flee_panic']),
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.56,
  sway: 0.058,
  lateral: 0.022,
  counter: 0.09,
  tailLag: 0.68,
  crestLag: 0.2,
  breathHz: 0.42,
  breath: 0.012,
  curiosity: 0.26,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// All 4 foot pivots sit at y = 5 voxels (0.10m); clawed rodent paws rest strictly flush at y = 0.
// Head pivot sits at [0, 36, 24]; pointed rat snout tip sits at [0, 34, 44] -> local [0, -2, 20] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_RL_upper', 'leg_RL_lower', 'foot_RL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_RR_upper', 'leg_RR_lower', 'foot_RR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 20 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Paint shaders (ALWAYS invoked immediately with (x, y, z) to produce integer hex colors)
const furObsidianPaint = paint('fur', 0x242126);
const furMottledPaint = paint('fur', 0x474147);
const furBrindlePaint = paint('fur', 0x4c543e);
const furSootPaint = paint('fur', 0x1a1a1f);
const furBellyPaint = paint('fur', 0x6e625e);
const tailScalePaint = paint('scale', 0x9b7375);
const tailDarkPaint = paint('scale', 0x6e4e52);
const boneSpikePaint = paint('plaster', 0xd8cdb6);
const boneAgedPaint = paint('plaster', 0xb2a388);
const ironChainPaint = paint('metal', 0x454a52);
const ironRustPaint = paint('timber', 0x874322);
const bronzeTagPaint = paint('metal', 0xb37f38);

const PAL = Object.freeze({
  // Glowing plague-green eyes & venomous incisor tips
  plagueBright: 0x7bff2b,
  plagueCore: 0xe6ffdb,
  plagueAcid: 0x35cc14,
  plagueDeep: 0x166534,
  // Battle scars, ear flesh & nose
  scarRed: 0x8c2d3b,
  fleshPink: 0xb87a82,
  noseDark: 0x5c2e38,
  incisorIvory: 0xece3c8,
  clawDark: 0x2b231e,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'giant_rat', rank, specialty: null, form, regional };
}

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function makeRatShaders(look) {
  const isSoot = look.regional === 'sewer_soot';
  const isBrindle = look.regional === 'blight_brindle';

  const shadeFur = (x, y, z) => {
    const n = hash3(x, y, z);
    if (y <= 21) return furBellyPaint(x, y, z);
    if (isSoot) return n > 0.5 ? furSootPaint(x, y, z) : furObsidianPaint(x, y, z);
    if (isBrindle) return n > 0.45 ? furBrindlePaint(x, y, z) : furObsidianPaint(x, y, z);
    return n > 0.48 ? furObsidianPaint(x, y, z) : furMottledPaint(x, y, z);
  };

  const shadeBone = (x, y, z) => {
    const n = hash3(x, y, z);
    return n > 0.45 ? boneSpikePaint(x, y, z) : boneAgedPaint(x, y, z);
  };

  const shadeChain = (x, y, z) => {
    const n = hash3(x, y, z);
    return n > 0.62 ? ironRustPaint(x, y, z) : ironChainPaint(x, y, z);
  };

  const shadeTail = (x, y, z) => {
    const n = hash3(x, y, z);
    return n > 0.45 ? tailScalePaint(x, y, z) : tailDarkPaint(x, y, z);
  };

  return { shadeFur, shadeBone, shadeChain, shadeTail };
}

// Bulky low-slung hunched rat king torso & hindquarters (z = -36..24)
const BODY_PROFILE = axialProfile([
  [-36, 26.0, 9.2, 8.8],
  [-28, 30.0, 13.4, 12.6],
  [-18, 33.5, 15.2, 14.2],
  [-6, 36.0, 15.6, 15.0],
  [6, 37.0, 15.0, 14.8],
  [16, 36.0, 13.0, 12.6],
  [24, 34.5, 9.6, 9.4],
]);

// Thick muscular hunched neck carrying broken iron chains & bronze tag (z = 12..30)
const NECK_PROFILE = axialProfile([
  [8, 35.0, 11.2, 10.8],
  [12, 35.0, 10.6, 10.2],
  [18, 35.5, 9.6, 9.2],
  [24, 36.0, 8.6, 8.2],
  [30, 36.0, 7.6, 7.2],
]);

// Thick muscular whip-like scaly rat tail with bone rings (z = -84..-28)
const TAIL_PROFILE = axialProfile([
  [-84, 12.0, 1.5, 1.5],
  [-74, 11.0, 2.0, 2.0],
  [-62, 13.5, 2.8, 2.8],
  [-48, 18.0, 3.6, 3.6],
  [-36, 23.5, 4.6, 4.6],
  [-28, 26.0, 5.2, 5.2],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.14, 0.16], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.2 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.24, 0.3], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.3 }),
    head: jointLimits('head', false, { rx: [-0.24, 0.34], ry: [-0.4, 0.4], rz: [-0.18, 0.18], bend: 0.34 }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.2, 0.2], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.2, 0.2], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
    // Muscular bone-ringed whip tail
    tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.22], ry: [-0.32, 0.32], rz: [-0.16, 0.16], bend: 0.3 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.26], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.34 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.3, 0.3], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.38 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.56, 0.56], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.44 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.6, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.42 }),
    foot_FL: jointLimits('foot_FL', false, { rx: [-0.34, 0.34], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.3 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.56, 0.56], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.44 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.6, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.42 }),
    foot_FR: jointLimits('foot_FR', false, { rx: [-0.34, 0.34], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.3 }),
    leg_RL_upper: jointLimits('leg_RL_upper', false, { rx: [-0.54, 0.58], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_RL_lower: jointLimits('leg_RL_lower', false, { rx: [0, 0.62], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.44 }),
    foot_RL: jointLimits('foot_RL', false, { rx: [-0.34, 0.34], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.3 }),
    leg_RR_upper: jointLimits('leg_RR_upper', false, { rx: [-0.54, 0.58], ry: [-0.16, 0.16], rz: [-0.14, 0.14], bend: 0.46 }),
    leg_RR_lower: jointLimits('leg_RR_lower', false, { rx: [0, 0.62], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.44 }),
    foot_RR: jointLimits('foot_RR', false, { rx: [-0.34, 0.34], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.3 }),
  };
}

function buildGiantRatEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const look = normalizeLook(ctx.look);
  const isSewerTyrant = look.rank === 'sewer_tyrant';
  const isBroodAlpha = look.rank === 'plague_king';
  const isSpinedHump = look.form === 'spined_hump';
  const rigCtx = { ...ctx, lodLevel };
  const { shadeFur, shadeBone, shadeChain, shadeTail } = makeRatShaders(look);
  const extraSpikes = isBroodAlpha || isSpinedHump;

  const torsoPlug = loftSocketPlug(BODY_PROFILE, -10, -1, 0.34, 3);
  const neck0Plug = loftSocketPlug(NECK_PROFILE, 17, -1, 0.34, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -34, 1, 0.34, 3);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -50, 1, 0.36, 3);
  const tail2Plug = loftSocketPlug(TAIL_PROFILE, -66, 1, 0.38, 3);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    limits: buildJointLimits(),
    motionFit,
    motionProfile: MOTION_PROFILE,
    eyeSockets: EYE_SOCKETS,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const origModelBone = model.bone.bind(model);
  const semModel = {
    bone(name, parent, pivot, dims, pivotInGrid, fn) {
      if (!fn) return origModelBone(name, parent, pivot, dims, pivotInGrid);
      const boneDefault = name.startsWith('tail_') ? 'skin_living' : 'fur';
      return origModelBone(name, parent, pivot, dims, pivotInGrid, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, mat === undefined || mat === 1 ? boneDefault : mat);
        fn(g);
      });
    },
  };
  const part = createAnatomicalSculptor(semModel);
  const partMat = (name, parent, pivot, lo, hi, drawFn, defaultMat = 'fur') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semModel.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = defaultMat) => g.set(x - a, y - b, z - c, color, matKey ?? defaultMat);
      const sweep = (pts, colFn, opts) => {
        const localPts = pts.map((p) => ({
          x: p.x - a,
          y: p.y - b,
          z: p.z - c,
          rx: p.rx ?? p.r ?? 1.5,
          ryTop: p.ryTop ?? p.r ?? 1.5,
          ryBot: p.ryBot ?? p.r ?? 1.5,
        }));
        sweepTransportTube(
          (lx, ly, lz, col) => point(Math.round(lx + a), Math.round(ly + b), Math.round(lz + c), col),
          localPts,
          (lx, ly, lz) => (typeof colFn === 'function' ? colFn(lx + a, ly + b, lz + c) : colFn),
          opts ?? { stepsPerSeg: 24 },
        );
      };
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
      drawFn({ point, sweep, loft });
    });
  };

  // 1. PELVIS (heavy hunched hindquarters with battle scars & lower dorsal bone spikes, z = -34..-10)
  part('pelvis', 'root', [0, 30, -22], [-17, 15, -38], [17, 56, -8], (draw) => {
    draw.loft(BODY_PROFILE, -34, -10, (x, y, z) => {
      // Diagonal crimson battle scar across right haunch
      if (x >= 9 && z >= -26 && z <= -14 && Math.abs((y - 32) - (z + 20) * 0.5) <= 1.0) {
        return PAL.scarRed;
      }
      return shadeFur(x, y, z);
    });
    // Rear dorsal bone spikes erupting through matted dark fur
    for (const [sz, sy0, dy] of [
      [-26, 40, 6.5],
      [-17, 45, 8.0],
    ]) {
      draw.sweep([
          { x: 0, y: sy0, z: sz, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
          { x: 0, y: sy0 + dy, z: sz - 3.5, rx: 0.75, ryTop: 0.75, ryBot: 0.75 },
        ], (x, y, z) => (y >= sy0 + dy - 2 ? PAL.incisorIvory : shadeBone(x, y, z)));
    }
  });

  // 2. TORSO (hulking hunched mottled dorsal mane, jagged ossified spine spikes, battle scars & shoulder chains, z = -10..20)
  part('torso', 'pelvis', [0, 34, -10], [-18, 18, torsoPlug.from - 2], [18, 66, 25], (draw) => {
    torsoPlug.draw(draw.loft, () => furObsidianPaint(0, 34, -10));
    // W16B anatomical detail: solidly rooted armored dorsal spine crest on hunched back
    draw.sweep(
      [
        { x: 0, y: 45.0, z: -10.5, rx: 3.6, ryTop: 4.6, ryBot: 3.6 },
        { x: 0, y: 49.5, z: -1.0, rx: 4.0, ryTop: 5.2, ryBot: 4.0 },
        { x: 0, y: 50.0, z: 9.5, rx: 3.8, ryTop: 4.8, ryBot: 3.8 },
        { x: 0, y: 47.0, z: 18.5, rx: 3.0, ryTop: 3.8, ryBot: 3.2 },
      ],
      (x, y, zz) => (y >= 52 ? 0x6b6058 : furObsidianPaint(x, y, zz)),
    );
    draw.loft(BODY_PROFILE, -10, 20, (x, y, z) => {
      // Battle scar slash across left flank
      if (x <= -10 && z >= -4 && z <= 10 && Math.abs((y - 36) + (z - 3) * 0.6) <= 1.0) {
        return PAL.scarRed;
      }
      // Thick shaggy obsidian dorsal mane ridge along upper back
      if (y >= 46 && Math.abs(x) <= 7) {
        return furSootPaint(x, y, z);
      }
      return shadeFur(x, y, z);
    });

    // Shaggy hunched dorsal mane crest & towering jagged bone spikes along the spine (z = -8..15)
    for (const [sz, sy0, dy, r0] of [
      [-7, 48, extraSpikes ? 11.0 : 9.0, 2.2],
      [2, 50, extraSpikes ? 13.5 : 11.5, 2.4],
      [11, 48, extraSpikes ? 10.5 : 8.5, 2.1],
    ]) {
      // Matted black mane ruff surrounding each spine spike
      draw.sweep([
          { x: 0, y: sy0 - 2, z: sz + 1, rx: 4.2, ryTop: 4.2, ryBot: 4.2 },
          { x: 0, y: sy0 + 2, z: sz - 1, rx: 3.0, ryTop: 3.0, ryBot: 3.0 },
        ], (x, y, z) => furSootPaint(x, y, z));
      // Jagged ossified bone spike protruding up and slightly back
      draw.sweep([
          { x: 0, y: sy0, z: sz, rx: r0, ryTop: r0, ryBot: r0 },
          { x: 0, y: sy0 + dy * 0.55, z: sz - 2.0, rx: r0 * 0.62, ryTop: r0 * 0.62, ryBot: r0 * 0.62 },
          { x: 0, y: sy0 + dy, z: sz - 4.2, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
        ], (x, y, z) => (y >= sy0 + dy - 2.2 ? PAL.plagueAcid : shadeBone(x, y, z)));
      // Paired flanking shoulder bone spurs on the central hump
      if (sz === 2) {
        for (const s of [-1, 1]) {
          draw.sweep([
              { x: s * 7.5, y: 46.5, z: 4.0, rx: 1.6, ryTop: 1.6, ryBot: 1.6 },
              { x: s * 12.5, y: 53.5, z: 0.5, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
            ], shadeBone);
        }
      }
    }

    // Heavy broken rusted iron chain wrapped diagonally across the front shoulders (z = 12..19)
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 12.6);
      const cy = Math.round(36.0 + Math.sin(ang) * 12.2);
      const cz = Math.round(16.0 + Math.sin(ang) * 2.0);
      draw.point(cx, cy, cz, shadeChain(cx, cy, cz));
      draw.point(cx, cy, cz + 1, shadeChain(cx, cy, cz + 1));
    }
    if (isSewerTyrant) {
      // Sewer Tyrant: heavy jagged iron collar spikes & double rusted shoulder chain plates
      for (const s of [-1, 1]) {
        draw.sweep([
            { x: s * 11, y: 42, z: 12, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
            { x: s * 16, y: 48, z: 10, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
          ], shadeChain);
      }
    }
    if (isBroodAlpha) {
      // Plague King: glowing plague-blight pustule nodes along spine hump & flanking shoulder spurs
      for (const [px, py, pz] of [[-7, 45, 2], [7, 45, 2], [0, 62, -1], [0, 58, 8], [-10, 49, -2], [10, 49, -2]]) {
        for (let dy = 0; dy <= 2; dy++) {
          draw.point(px, py + dy, pz, dy === 1 ? PAL.plagueBright : PAL.plagueAcid, 'emissive_rune');
        }
      }
    }
    if (isSpinedHump) {
      // Unconditional spined_hump form: flanking twin rows of jagged lateral dorsal bone spines on ALL 3 ranks!
      for (const s of [-1, 1]) {
        for (const [sz, sy0] of [[-6, 46], [5, 47]]) {
          draw.sweep([
              { x: s * 5.5, y: sy0, z: sz, rx: 1.5, ryTop: 1.5, ryBot: 1.5 },
              { x: s * 9.5, y: sy0 + 7.5, z: sz - 2.5, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
            ], shadeBone);
        }
      }
    }
  });

  // 3. NECK_0 (thick hunched neck wrapped in broken iron chain collar & cracked bronze cellar medallion, z = 17..27)
  part('neck_0', 'torso', [0, 35, 17], [-12, 18, neck0Plug.from - 2], [12, 48, 30], (draw) => {
    neck0Plug.draw(draw.loft, () => furObsidianPaint(0, 35, 17));
    draw.loft(NECK_PROFILE, 17, 27, (x, y, z) => {
      // Heavy iron chain collar around the neck (z = 21..24)
      if (z >= 21 && z <= 24 && (Math.abs(x) >= 6 || y <= 30 || y >= 42)) {
        return shadeChain(x, y, z);
      }
      return shadeFur(x, y, z);
    });
    // Cracked bronze cellar medallion & dangling broken iron chain links hanging beneath the throat (y = 20..28, z = 24..27)
    for (let x = -3; x <= 3; x++) {
      for (let y = 21; y <= 27; y++) {
        const d = x * x + (y - 24) * (y - 24);
        if (d <= 9.5) {
          // Jagged crack line across the bronze medallion
          const isCrack = x === (y - 24);
          draw.point(x, y, 25, isCrack ? ironChainPaint(x, y, 25) : bronzeTagPaint(x, y, 25));
          draw.point(x, y, 26, isCrack ? PAL.plagueDeep : bronzeTagPaint(x, y, 26));
        }
      }
    }
    // Broken chain links dangling on left side of the neck collar
    for (let y = 20; y <= 29; y++) {
      draw.point(-9, y, 22 + (y % 2), shadeChain(-9, y, 22));
    }
  });

  // 4. HEAD (scarred rodent skull, tapered snout, direct-voxel venom-coated long incisors & glowing plague-green eyes)
  partMat('head', 'neck_0', [0, 36, 24], [-11, 24, 20], [11, 48, 46], (draw) => {
    // Broad scarred rodent cranium (z = 22..34, y = 29..44)
    for (let z = 22; z <= 34; z++) {
      const tz = (z - 22) / 12;
      const rx = 7.6 - tz * 1.8;
      const ry = 6.8 - tz * 1.4;
      for (let x = -8; x <= 8; x++) {
        for (let y = 29; y <= 44; y++) {
          const dy = y - 36.5;
          const d = (x * x) / (rx * rx) + (dy * dy) / (ry * ry);
          if (d <= 1.0) {
            const isScar = x >= 2 && x <= 5 && y >= 40 && z >= 27 && z <= 32;
            draw.point(x, y, z, isScar ? PAL.scarRed : shadeFur(x, y, z));
          }
        }
      }
    }
    // Tapered predatory rat snout extending forward (z = 33..44, y = 30..39)
    for (let z = 33; z <= 44; z++) {
      const t = (z - 33) / 11;
      const rx = Math.max(1.8, 5.6 * (1 - t * 0.66));
      const ry = Math.max(1.6, 4.6 * (1 - t * 0.62));
      const yc = 35.5 - t * 1.5;
      for (let x = -6; x <= 6; x++) {
        for (let y = 30; y <= 40; y++) {
          const d = (x * x) / (rx * rx) + ((y - yc) * (y - yc)) / (ry * ry);
          if (d <= 1.0) {
            const isNose = z >= 43;
            draw.point(x, y, z, isNose ? PAL.noseDark : shadeFur(x, y, z));
          }
        }
      }
    }
    // Snarling dark mouth interior & paired LONG CURVED VENOM-COATED INCISORS (direct voxels on head)
    for (let x = -3; x <= 3; x++) {
      draw.point(x, 31, 38, PAL.scarRed);
      draw.point(x, 31, 39, PAL.scarRed);
    }
    for (const s of [-1, 1]) {
      // Prominent long curved upper rat incisors dripping with fluorescent plague-green venom
      draw.sweep([
          { x: s * 1.6, y: 32.5, z: 40.5, rx: 1.05, ryTop: 1.05, ryBot: 1.05 },
          { x: s * 1.8, y: 29.0, z: 41.2, rx: 0.95, ryTop: 0.95, ryBot: 0.95 },
          { x: s * 1.7, y: 25.5, z: 40.4, rx: 0.75, ryTop: 0.75, ryBot: 0.75 },
        ], (x, y, z) => (y <= 28 ? PAL.plagueBright : y <= 30 ? PAL.plagueAcid : PAL.incisorIvory));
      // Smaller sharp lower incisors tucked behind
      draw.point(s * 1, 29, 38, PAL.incisorIvory);
      draw.point(s * 1, 30, 38, PAL.incisorIvory);
      // Glowing plague-green wrathful eyes ('eye_cornea') framed by 'eyelid_skin' orbital rim
      const ex = s * 6;
      const exOut = s * 7;
      for (const ez of [32, 33, 34, 35, 36]) {
        draw.point(ex, 40, ez, furSootPaint(ex, 40, ez), 'eyelid_skin');
        draw.point(ex, 37, ez, furSootPaint(ex, 37, ez), 'eyelid_skin');
        draw.point(exOut, 40, ez, furSootPaint(exOut, 40, ez), 'eyelid_skin');
        draw.point(exOut, 37, ez, furSootPaint(exOut, 37, ez), 'eyelid_skin');
      }
      for (const ey of [38, 39]) {
        draw.point(exOut, ey, 32, furSootPaint(exOut, ey, 32), 'eyelid_skin');
        draw.point(exOut, ey, 36, furSootPaint(exOut, ey, 36), 'eyelid_skin');
        draw.point(ex, ey, 33, PAL.plagueBright, 'eye_cornea');
        draw.point(ex, ey, 34, PAL.plagueCore, 'eye_cornea');
        draw.point(ex, ey, 35, PAL.plagueAcid, 'eye_cornea');
        draw.point(exOut, ey, 33, PAL.plagueBright, 'eye_cornea');
        draw.point(exOut, ey, 34, ey === 38 ? PAL.furSoot : PAL.plagueCore, 'eye_cornea');
        draw.point(exOut, ey, 35, PAL.plagueAcid, 'eye_cornea');
      }
      // Swept-back whisker bristle tips
      draw.point(s * 5, 34, 41, boneAgedPaint(s * 5, 34, 41));
      draw.point(s * 7, 33, 40, boneAgedPaint(s * 7, 33, 40));
    }
    // Ossified skull brow spikes atop the forehead (+ twin royal crown horns on Sewer Brood Alpha!)
    draw.sweep([
        { x: 0, y: 42.5, z: 29.0, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
        { x: 0, y: 46.5, z: 25.5, rx: 0.75, ryTop: 0.75, ryBot: 0.75 },
      ], shadeBone);
    if (isBroodAlpha) {
      for (const s of [-1, 1]) {
        draw.sweep([
          { x: s * 3.5, y: 42.0, z: 28.0, rx: 1.3, ryTop: 1.3, ryBot: 1.3 },
          { x: s * 6.5, y: 47.0, z: 23.0, rx: 0.7, ryTop: 0.7, ryBot: 0.7 },
        ], shadeBone);
      }
    }
  });

  // 5-6. LARGE NOTCHED TATTERED RAT EARS (`ear_L`, `ear_R`)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -15 : 3;
    const xHi = s < 0 ? -3 : 15;
    part(`ear_${side}`, 'head', [s * 5, 40, 26], [xLo, 37, 20], [xHi, 51, 30], (draw) => {
      // Solid ear-root socket plug deeply embedded in the rodent cranium to prevent pose splits
      draw.sweep([
          { x: s * 4.0, y: 39.0, z: 26.5, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
          { x: s * 6.5, y: 41.0, z: 25.5, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
        ], shadeFur);
      for (let dy = 0; dy <= 9; dy++) {
        for (let dx = 0; dx <= 7; dx++) {
          const d = ((dx - 3.5) * (dx - 3.5)) / 14 + ((dy - 4.5) * (dy - 4.5)) / 22;
          if (d <= 1.0) {
            // Battle notch cut out of the right ear rim for weathered veteran silhouette
            if (s > 0 && dy >= 6 && dy <= 7 && dx >= 5) continue;
            const px = s * (6 + dx);
            const py = 40 + dy;
            const pz = 25 - Math.round(dx * 0.4);
            const isInner = d < 0.55;
            draw.point(px, py, pz, isInner ? PAL.fleshPink : shadeFur(px, py, pz));
            draw.point(px, py, pz - 1, shadeFur(px, py, pz - 1));
          }
        }
      }
    });
  }

  // 7-9. THICK MUSCULAR BONE-RINGED WHIP-LIKE RAT TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 24, -34], [-7, 13, -52], [7, 32, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => tailDarkPaint(0, 24, -34));
    draw.loft(TAIL_PROFILE, -50, -34, (x, y, z) => {
      // Jagged ossified bone ring bands encasing the whip tail
      if (z === -41 || z === -42) return shadeBone(x, y, z);
      return shadeTail(x, y, z);
    });
  });

  part('tail_1', 'tail_0', [0, 17, -50], [-6, 8, -68], [6, 24, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => tailDarkPaint(0, 17, -50));
    draw.loft(TAIL_PROFILE, -66, -50, (x, y, z) => {
      if (z === -57 || z === -58) return shadeBone(x, y, z);
      return shadeTail(x, y, z);
    });
  });

  part('tail_2', 'tail_1', [0, 12, -66], [-5, 7, -86], [5, 19, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => tailDarkPaint(0, 12, -66));
    draw.loft(TAIL_PROFILE, -84, -66, (x, y, z) => {
      if (z === -73 || z === -74) return shadeBone(x, y, z);
      if (z <= -80) return PAL.plagueAcid;
      return shadeTail(x, y, z);
    });
  });

  // 10-15. MUSCULAR LOW-SLUNG FORELEGS & CLAWED RODENT PAWS FLUSH AT y = 0 (`FL` = -X, `FR` = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xHip = s * 11;
    const xLo = xHip - 7;
    const xHi = xHip + 7;

    part(`leg_F${side}_upper`, 'torso', [xHip, 28, 12], [xLo, 14, 4], [xHi, 36, 20], (draw) => {
      draw.sweep([
          { x: xHip, y: 29.0, z: 12.0, rx: 5.4, ryTop: 5.4, ryBot: 5.4 },
          { x: xHip + s * 1.0, y: 22.0, z: 11.0, rx: 4.6, ryTop: 4.6, ryBot: 4.6 },
          { x: xHip + s * 1.0, y: 16.0, z: 12.5, rx: 3.8, ryTop: 3.8, ryBot: 3.8 },
        ], shadeFur);
    });

    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [xHip + s * 1, 16, 13], [xLo, 4, 6], [xHi, 20, 20], (draw) => {
      draw.sweep([
          { x: xHip + s * 1.0, y: 17.0, z: 12.5, rx: 3.8, ryTop: 3.8, ryBot: 3.8 },
          { x: xHip + s * 1.0, y: 11.0, z: 14.0, rx: 3.3, ryTop: 3.3, ryBot: 3.3 },
          { x: xHip + s * 1.0, y: 5.5, z: 14.5, rx: 3.0, ryTop: 3.0, ryBot: 3.0 },
        ], (x, y, z) => (y <= 10 ? tailScalePaint(x, y, z) : shadeFur(x, y, z)));
    });

    part(`foot_F${side}`, `leg_F${side}_lower`, [xHip + s * 1, 5, 15], [xLo, 0, 8], [xHi, 8, 27], (draw) => {
      const fx = xHip + s * 1;
      for (let y = 0; y <= 5; y++) {
        const rx = y <= 2 ? 3.8 : 3.1;
        const rz = y <= 2 ? 4.4 : 3.4;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 5; dz++) {
            if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
              draw.point(fx + dx, y, 15 + dz, y === 0 ? tailDarkPaint(fx + dx, y, 15 + dz) : tailScalePaint(fx + dx, y, 15 + dz));
            }
          }
        }
      }
      // Three splayed plague-stained rodent claws flush at y = 0
      for (const [tdx, tdz] of [
        [-2.5, 8.8],
        [0.0, 10.2],
        [2.5, 8.8],
      ]) {
        draw.sweep([
            { x: fx + tdx * 0.5, y: 2.2, z: 18.5, rx: 1.15, ryTop: 1.15, ryBot: 1.15 },
            { x: fx + tdx, y: 0.5, z: 15 + tdz, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
          ], (x, y, z) => (z >= 15 + tdz - 2.0 ? PAL.plagueAcid : PAL.clawDark));
        draw.point(Math.round(fx + tdx), 0, Math.round(15 + tdz), PAL.plagueBright);
      }
    });
  }

  // 16-21. POWERFUL HAUNCHED HINDLEGS & CLAWED RODENT PAWS FLUSH AT y = 0 (`RL` = -X, `RR` = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xHip = s * 12;
    const xLo = xHip - 7;
    const xHi = xHip + 7;

    part(`leg_R${side}_upper`, 'pelvis', [xHip, 28, -22], [xLo, 14, -32], [xHi, 36, -13], (draw) => {
      draw.sweep([
          { x: xHip, y: 29.0, z: -22.0, rx: 6.0, ryTop: 6.0, ryBot: 6.0 },
          { x: xHip, y: 22.0, z: -20.5, rx: 5.0, ryTop: 5.0, ryBot: 5.0 },
          { x: xHip, y: 16.0, z: -23.5, rx: 4.0, ryTop: 4.0, ryBot: 4.0 },
        ], shadeFur);
    });

    part(`leg_R${side}_lower`, `leg_R${side}_upper`, [xHip, 16, -23], [xLo, 4, -31], [xHi, 20, -16], (draw) => {
      draw.sweep([
          { x: xHip, y: 17.0, z: -23.5, rx: 4.0, ryTop: 4.0, ryBot: 4.0 },
          { x: xHip, y: 11.0, z: -24.5, rx: 3.4, ryTop: 3.4, ryBot: 3.4 },
          { x: xHip, y: 5.5, z: -23.0, rx: 3.0, ryTop: 3.0, ryBot: 3.0 },
        ], (x, y, z) => (y <= 10 ? tailScalePaint(x, y, z) : shadeFur(x, y, z)));
    });

    part(`foot_R${side}`, `leg_R${side}_lower`, [xHip, 5, -23], [xLo, 0, -30], [xHi, 8, -11], (draw) => {
      for (let y = 0; y <= 5; y++) {
        const rx = y <= 2 ? 4.0 : 3.2;
        const rz = y <= 2 ? 5.0 : 3.6;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 6; dz++) {
            if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
              draw.point(xHip + dx, y, -23 + dz, y === 0 ? tailDarkPaint(xHip + dx, y, -23 + dz) : tailScalePaint(xHip + dx, y, -23 + dz));
            }
          }
        }
      }
      for (const [tdx, tdz] of [
        [-2.5, 9.0],
        [0.0, 10.5],
        [2.5, 9.0],
      ]) {
        draw.sweep([
            { x: xHip + tdx * 0.5, y: 2.2, z: -19.0, rx: 1.15, ryTop: 1.15, ryBot: 1.15 },
            { x: xHip + tdx, y: 0.5, z: -23 + tdz, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
          ], (x, y, z) => (z >= -23 + tdz - 2.0 ? PAL.plagueAcid : PAL.clawDark));
        draw.point(Math.round(xHip + tdx), 0, Math.round(-23 + tdz), PAL.plagueBright);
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
  const handle = buildGiantRatEliteRig(ASSET_ID, ctx);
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
  return buildGiantRatEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.38, y: 0, z: -1.72 }),
  max: Object.freeze({ x: 0.38, y: 1.28, z: 0.92 }),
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
  makeRigidSocket('back.high', 'torso', 0, 0.34, 0.04),
  makeRigidSocket('head', 'head', 0, 0.24, 0.08),
  makeRigidSocket('neck', 'neck_0', 0, -0.18, 0.16),
  makeRigidSocket('chest', 'torso', 0, -0.02, 0.56),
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

const GIANT_RAT_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '地窖瘟疫巨鼠王',
  nameEn: 'Cellar Plague Rat King Elite',
  lore: '盘踞于深窖、阴暗地牢、古城遗迹与城镇暗渠中的精英阶巨鼠之王，庞大厚重的深黑斑驳脊鬃刺出狰狞骨刺与战疤，颈部缠绕断铁链与碎铜牌，发光瘟毒绿眼配沾毒长门齿，拖着粗壮带骨环的鞭状鼠尾。',
  tags: ['creature', 'fauna', 'giant_rat', 'quadruped', 'elite', 'cavern', 'dungeon', 'ruin', 'town_village'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'quadruped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 9,
    maxHp: 118,
    ac: 15,
    speed: 10.6,
    abilities: { STR: 16, DEX: 18, CON: 16, INT: 7, WIS: 13, CHA: 8 },
    actions: ['attack_bite', 'attack_claw_r', 'attack_pounce', 'roar'],
    xpReward: 620,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildGiantRatEliteRig(ASSET_ID, {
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
  name: '地窖瘟疫巨鼠王',
  nameEn: 'Cellar Plague Rat King Elite',
  lore: '盘踞于深窖、阴暗地牢、古城遗迹与城镇暗渠中的精英阶巨鼠之王，庞大厚重的深黑斑驳脊鬃刺出狰狞骨刺与战疤，颈部缠绕断铁链与碎铜牌，发光瘟毒绿眼配沾毒长门齿，拖着粗壮带骨环的鞭状鼠尾。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'giant_rat', 'quadruped', 'elite', 'plague_king', 'cavern', 'dungeon', 'ruin', 'town_village']),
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
  eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.78, nightGlow: 0.38, moodTint: 'crimson_bead' }),
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'giant_rat',
    eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.78, nightGlow: 0.38, moodTint: 'crimson_bead' }),
    intelligenceTier: 'Low',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  archetype: GIANT_RAT_ELITE_ARCHETYPE,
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
