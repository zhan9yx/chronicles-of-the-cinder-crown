/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_snow_leopard_base.js
 * Session 5 Phase 4 - Wave P4F10 (Snow Leopard Base / Alpine Rosette Feline).
 *
 * Implements the V3.2 Mastercraft articulated quadruped feline model for the
 * snow leopard family (`snow_leopard` / `cfam_snow_leopard_base`):
 * - Lithe, muscular high-altitude alpine predator (`snow_pass` / `icefield` /
 *   `highland`) with smoky grey-white fur patterned in open charcoal rosettes,
 *   broad short feline muzzle, small rounded dark-backed ears, articulated jaw
 *   with voxel-sculpted fangs, an extra-long plush 3-segment counterbalancing
 *   tail (`tail_0`, `tail_1`, `tail_2`), and wide furred snowshoe paws rooted
 *   flush at y = 0 across both LOD0 and LOD1.
 * - Strictly mirrored `L = -X, R = +X`, 8 distinct variant looks, wired with
 *   `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'canid'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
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
      eyelidHex: "#4e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#74e2ff",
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
        -0.085,
        0.034,
        0.153
      ],
      "max": [
        -0.034,
        0.068,
        0.17
      ]
    },
    "center": [
      -0.0595,
      0.051,
      0.1615
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.017,
    "pupilShape": "VerticalSlit",
    "irisHex": "#70b8a8",
    "eyelidHex": "#2a2d33",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#70b8a8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.051,
        0.034,
        0.153
      ],
      "max": [
        0.102,
        0.068,
        0.17
      ]
    },
    "center": [
      0.0765,
      0.051,
      0.1615
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.017,
    "pupilShape": "VerticalSlit",
    "irisHex": "#70b8a8",
    "eyelidHex": "#2a2d33",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#70b8a8",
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


export const ASSET_ID = 'cfam_snow_leopard_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.017;

const RANKS = Object.freeze(['common', 'stalker']);
const FORMS = Object.freeze(['base', 'winter_ruff']);
const COATS = Object.freeze([null, 'pale_glacier']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'snow_leopard',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.75,
  nightGlow: 0.42,
  moodTint: 'glacial_jade',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.085, 0.017, 0.136]),
      max: Object.freeze([-0.034, 0.085, 0.187]),
    }),
    center: Object.freeze([-0.0595, 0.051, 0.153]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'VerticalSlit',
    irisHex: 0x70b8a8,
    eyelidHex: 0x2a2d33,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.051, 0.017, 0.136]),
      max: Object.freeze([0.102, 0.085, 0.187]),
    }),
    center: Object.freeze([0.0765, 0.051, 0.153]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'VerticalSlit',
    irisHex: 0x70b8a8,
    eyelidHex: 0x2a2d33,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  bendSign: -1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'groom_paw', 'flee_panic']),
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.56,
  sway: 0.044,
  lateral: 0.022,
  counter: 0.088,
  tailLag: 0.68,
  crestLag: 0.20,
  breathHz: 0.46,
  breath: 0.009,
  curiosity: 0.28,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.30,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['front_L_upper', 'front_L_lower', 'front_L_foot']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['front_R_upper', 'front_R_lower', 'front_R_foot']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['hind_L_upper', 'hind_L_lower', 'hind_L_foot']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['hind_R_upper', 'hind_R_lower', 'hind_R_foot']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 0.0, 12.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 8.0 * VOXEL_SIZE, 0.0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back_high',
      bone: 'torso',
      at: Object.freeze([0, 11.0 * VOXEL_SIZE, 0.0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, -18.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'snow_leopard',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'winter_ruff', regional: null }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'winter_ruff', regional: null }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: 'pale_glacier' }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'winter_ruff', regional: 'pale_glacier' }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'base', regional: 'pale_glacier' }),
    Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'winter_ruff', regional: 'pale_glacier' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'snow_leopard',
  speciesId: 'snow_leopard',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Smoky ash-grey snow leopard with open charcoal rosettes, cream underbelly, rounded ears, wide snowshoe paws, and a long plush ringed tail.',
    }),
    Object.freeze({
      key: 'common_winter_ruff_plain',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'winter_ruff', regional: null }),
      structuralSummary: 'Deep-winter snow leopard with fuller pale cheek ruffs, thick frost-dusted chest ruff, and an extra-plush tail plume.',
    }),
    Object.freeze({
      key: 'stalker_base_plain',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Highland ridge stalker with bolder dark charcoal dorsal stripe, high-contrast flank rosettes, and piercing pale-jade eyes.',
    }),
    Object.freeze({
      key: 'stalker_winter_ruff_plain',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'winter_ruff', regional: null }),
      structuralSummary: 'Veteran winter-coat ridge stalker with broad cheek ruff, dense dark spotting, and heavy banded counterbalancing tail.',
    }),
    Object.freeze({
      key: 'common_base_pale_glacier',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: 'pale_glacier' }),
      structuralSummary: 'High-icefield pale silver-white snow leopard with soft slate-grey rosettes and bright frost-white belly.',
    }),
    Object.freeze({
      key: 'common_winter_ruff_pale_glacier',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'winter_ruff', regional: 'pale_glacier' }),
      structuralSummary: 'Plush glacier-white winter coat with broad snowy ruff, silver-slate tail rings, and wide cushioned snowshoe paws.',
    }),
    Object.freeze({
      key: 'stalker_base_pale_glacier',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'base', regional: 'pale_glacier' }),
      structuralSummary: 'Glacier-ridge hunter featuring stark charcoal ear backs, crisp slate rosettes on pale fur, and glowing ice-amber eyes.',
    }),
    Object.freeze({
      key: 'stalker_winter_ruff_pale_glacier',
      look: Object.freeze({ familyId: 'snow_leopard', rank: 'stalker', specialty: null, form: 'winter_ruff', regional: 'pale_glacier' }),
      structuralSummary: 'Full pale-glacier winter stalker with thick snow-white mane ruff, dense charcoal rosette rings, and sweeping plush tail.',
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 31,
  tip: 38,
  lipY: 35,
  throat: 0x7a323c,
  palate: 0xa6505c,
  tongue: 0xc96b76,
  gum: 0x8f3f49,
  teeth: 0xf4efe2,
  baleen: false,
});

const LEOPARD_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.26, 0.28], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.30], ry: [-0.32, 0.32], rz: [-0.20, 0.20] }),
  neck_0: jointLimits('neck', false, { rx: [-0.42, 0.44], ry: [-0.48, 0.48], rz: [-0.26, 0.26] }),
  head: jointLimits('head', false, { rx: [-0.40, 0.42], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.62], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail', false, { rx: [-0.34, 0.42], ry: [-0.46, 0.46], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail', false, { rx: [-0.38, 0.46], ry: [-0.52, 0.52], rz: [-0.36, 0.36] }),
  tail_2: jointLimits('tail', false, { rx: [-0.42, 0.50], ry: [-0.58, 0.58], rz: [-0.40, 0.40] }),
  front_L_upper: jointLimits('shoulder', false, { rx: [-0.92, 0.88], ry: [-0.26, 0.26], rz: [-0.24, 0.18] }),
  front_L_lower: jointLimits('elbow', false, { rx: [-0.95, 0.30], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  front_L_foot: jointLimits('ankle', false, { rx: [-0.48, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  front_R_upper: jointLimits('shoulder', false, { rx: [-0.92, 0.88], ry: [-0.26, 0.26], rz: [-0.18, 0.24] }),
  front_R_lower: jointLimits('elbow', false, { rx: [-0.95, 0.30], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  front_R_foot: jointLimits('ankle', false, { rx: [-0.48, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  hind_L_upper: jointLimits('hip', false, { rx: [-0.88, 0.92], ry: [-0.24, 0.24], rz: [-0.22, 0.18] }),
  hind_L_lower: jointLimits('knee', false, { rx: [-0.30, 0.96], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  hind_L_foot: jointLimits('ankle', false, { rx: [-0.48, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  hind_R_upper: jointLimits('hip', false, { rx: [-0.88, 0.92], ry: [-0.24, 0.24], rz: [-0.18, 0.22] }),
  hind_R_lower: jointLimits('knee', false, { rx: [-0.30, 0.96], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  hind_R_foot: jointLimits('ankle', false, { rx: [-0.48, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const furSmokeGrey = paint('fur', 0xb7bcc2);
const furWarmAsh = paint('fur', 0x9da2a8);
const furPaleGlacier = paint('fur', 0xd8dfe6);
const furGlacierMid = paint('fur', 0xb9c4cf);
const furCreamBelly = paint('fur', 0xecebe4);
const furGlacierBelly = paint('fur', 0xf4f7fa);
const furRosetteRing = paint('fur', 0x353942);
const furRosetteSlate = paint('fur', 0x4b5361);
const furRosetteCore = paint('fur', 0x7b8088);
const furEarBack = paint('fur', 0x262930);
const furPawPad = paint('ashlar', 0x2f2d32);
const furNoseLeather = paint('ashlar', 0x4b4248);

const PAL = Object.freeze({
  eyeJade: 0x98d8b0,
  eyeAmberIce: 0xd9c878,
  pupilDark: 0x161b1e,
  ivoryClaw: 0xf0eadb,
  pinkEarInner: 0xc29aa0,
  mouthDark: 0x5c262e,
});

function resolveLook(ctx = {}) {
  let rawLook = ctx?.look;
  if (!rawLook && typeof ctx?.variantIndex === 'number') {
    const idx = Math.abs(Math.floor(ctx.variantIndex)) % VARIANT_MATRIX.looks.length;
    rawLook = VARIANT_MATRIX.looks[idx].look;
  }
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'snow_leopard',
    rank: rawLook.rank === 'stalker' ? 'stalker' : 'common',
    specialty: null,
    form: rawLook.form === 'winter_ruff' ? 'winter_ruff' : 'base',
    regional: rawLook.regional === 'pale_glacier' ? 'pale_glacier' : null,
  };
}

/**
 * Deterministic 3D rosette spot sampler for snow leopard pelage.
 * Returns: 2 = dark charcoal rosette ring, 1 = smoky rosette interior, 0 = base coat.
 */
function rosetteLevel(x, y, z, scale = 0.24, dense = false) {
  const sx = x * scale;
  const sy = y * scale;
  const sz = z * scale;
  const gx = Math.floor(sx);
  const gy = Math.floor(sy);
  const gz = Math.floor(sz);
  let bestD = 99;
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const cx = gx + dx;
        const cy = gy + dy;
        const cz = gz + dz;
        const h1 = Math.sin(cx * 127.1 + cy * 311.7 + cz * 74.7) * 43758.5453;
        const h2 = Math.sin(cx * 269.5 + cy * 183.3 + cz * 246.1) * 43758.5453;
        const h3 = Math.sin(cx * 113.5 + cy * 271.9 + cz * 124.6) * 43758.5453;
        const fx = cx + (h1 - Math.floor(h1));
        const fy = cy + (h2 - Math.floor(h2));
        const fz = cz + (h3 - Math.floor(h3));
        const d = Math.hypot(sx - fx, sy - fy, sz - fz);
        if (d < bestD) bestD = d;
      }
    }
  }
  const outer = dense ? 0.45 : 0.40;
  const inner = dense ? 0.21 : 0.19;
  if (bestD >= inner && bestD <= outer) return 2;
  if (bestD < inner) return 1;
  return 0;
}

function applySnowLeopardMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  const alive = a === 'death' ? 0 : 1;

  // Fluid counterbalancing snow-leopard tail sway
  if (n.name === 'tail_0') {
    n.rotation.y += 0.18 * Math.sin(t * 2.2) * alive;
    n.rotation.x += 0.08 * Math.cos(t * 1.8) * alive;
  } else if (n.name === 'tail_1') {
    n.rotation.y += 0.26 * Math.sin(t * 2.2 - 0.7) * alive;
    n.rotation.x += 0.10 * Math.cos(t * 1.8 - 0.6) * alive;
  } else if (n.name === 'tail_2') {
    n.rotation.y += 0.34 * Math.sin(t * 2.2 - 1.4) * alive;
    n.rotation.x += 0.12 * Math.cos(t * 1.8 - 1.2) * alive;
  }

  if (a === 'attack_bite' || a === 'roar') {
    const bite = Math.max(0, Math.sin(t * Math.PI * 2));
    if (n.name === 'jaw') n.rotation.x += 0.48 * bite;
    if (n.name === 'head') n.rotation.x -= 0.18 * bite;
  } else if (a === 'attack_pounce' || a === 'attack_charge') {
    const leap = Math.max(0, Math.sin(t * Math.PI * 2));
    if (n.name === 'torso') n.rotation.x -= 0.20 * leap;
    if (n.name === 'front_L_upper' || n.name === 'front_R_upper') n.rotation.x -= 0.56 * leap;
    if (n.name === 'hind_L_upper' || n.name === 'hind_R_upper') n.rotation.x += 0.42 * leap;
  } else if (a === 'attack_claw_l') {
    const sw = Math.max(0, Math.sin(t * Math.PI * 2));
    if (n.name === 'front_L_upper') n.rotation.x -= 0.78 * sw;
    if (n.name === 'front_L_lower') n.rotation.x -= 0.36 * sw;
  } else if (a === 'attack_claw_r') {
    const sw = Math.max(0, Math.sin(t * Math.PI * 2));
    if (n.name === 'front_R_upper') n.rotation.x -= 0.78 * sw;
    if (n.name === 'front_R_lower') n.rotation.x -= 0.36 * sw;
  } else if (a === 'prowl') {
    if (n.name === 'torso') n.rotation.x += 0.12;
    if (n.name === 'head') n.rotation.x -= 0.14;
  }
}

export function buildSnowLeopardBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx);

  const isPale = look.regional === 'pale_glacier';
  const isStalker = look.rank === 'stalker';
  const hasRuff = look.form === 'winter_ruff';

  const coatMain = isPale ? furPaleGlacier : furSmokeGrey;
  const coatMid = isPale ? furGlacierMid : furWarmAsh;
  const coatBelly = isPale ? furGlacierBelly : furCreamBelly;
  const ringDark = isPale && !isStalker ? furRosetteSlate : furRosetteRing;
  const eyeHex = isPale && isStalker ? PAL.eyeAmberIce : PAL.eyeJade;

  const sampleCoat = (x, y, z, bellyY = 23, allowDorsalStripe = true) => {
    if (y <= bellyY) return coatBelly(x, y, z);
    if (allowDorsalStripe && Math.abs(x) <= (isStalker ? 1.8 : 1.2) && y >= bellyY + 11) {
      return ringDark(x, y, z);
    }
    const rl = rosetteLevel(x, y, z, isStalker ? 0.26 : 0.23, isStalker);
    if (rl === 2) return ringDark(x, y, z);
    if (rl === 1) return furRosetteCore(x, y, z);
    return y < bellyY + 4 ? coatMid(x, y, z) : coatMain(x, y, z);
  };

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: ORAL_META,
    limits: LEOPARD_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
  eyeSockets: EYE_SOCKETS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve: applySnowLeopardMotion,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return kernel.bone(name, parent, pivot);
      return kernel.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'fur',
        );
        return sculptFn(g);
      });
    },
  };
  const bone = sculptor({ bone: semRig.bone });
  const partMat = (name, parent, pivot, lo, hi, draw, defaultMat = 'fur') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const point = (x, y, z, color, matKey = defaultMat) => {
        if (color != null && color !== 0) g.set(x - a, y - b, z - c, color, safeMat(matKey));
      };
      draw({ point });
    });
  };

  // Helper to paint an axis-aligned box inside a bone using point(x,y,z,col,matKey)
  const paintBox = (point, x0, y0, z0, x1, y1, z1, colFn, matKey) => {
    const ix0 = Math.round(Math.min(x0, x1));
    const ix1 = Math.round(Math.max(x0, x1));
    const iy0 = Math.round(Math.min(y0, y1));
    const iy1 = Math.round(Math.max(y0, y1));
    const iz0 = Math.round(Math.min(z0, z1));
    const iz1 = Math.round(Math.max(z0, z1));
    for (let x = ix0; x <= ix1; x += 1) {
      for (let y = iy0; y <= iy1; y += 1) {
        for (let z = iz0; z <= iz1; z += 1) {
          const col = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
          if (col != null && col !== 0) {
            if (matKey !== undefined) point(x, y, z, col, matKey);
            else point(x, y, z, col);
          }
        }
      }
    }
  };

  // 1. Pelvis: muscular feline hindquarters and lumbar arch
  bone('pelvis', 'root', [0, 30, -14], [-11, 21, -24], [11, 40, -3], ({ point }) => {
    paintBox(point, -10, 22, -23, 10, 39, -4, (x, y, z) => {
      const t = (z + 23) / 19;
      const cy = 30.5 + Math.sin(t * Math.PI) * 1.4;
      const rx = 7.4 + Math.sin(t * Math.PI) * 1.8;
      const ry = 7.2 + Math.sin(t * Math.PI) * 1.4;
      const d = Math.hypot(x / rx, (y - cy) / ry);
      if (d > 1.0) return null;
      return sampleCoat(x, y, z, 24.5, true);
    });
  });

  // 2. Torso: lithe deep-chested feline ribcage, strong shoulders, optional winter chest ruff
  bone('torso', 'pelvis', [0, 31, -5], [-12, 20, -7], [12, 42, 23], ({ point }) => {
    const chestBoost = hasRuff ? 1.5 : 0;
    paintBox(point, -11, 21, -6, 11, 41, 19, (x, y, z) => {
      const t = (z + 6) / 25;
      const cy = 31.2 + Math.sin(t * Math.PI * 0.85) * 1.6;
      const rx = 7.4 + Math.sin(t * Math.PI) * 2.2 + (t > 0.65 ? chestBoost * 0.6 : 0);
      const ry = 7.6 + t * 2.1 + (t > 0.72 && y < 30 ? chestBoost : 0);
      const d = Math.hypot(x / rx, (y - cy) / ry);
      if (d > 1.0) return null;
      // Plush cream chest ruff on forward underside
      if (z >= 13 && y <= 30) return coatBelly(x, y, z);
      return sampleCoat(x, y, z, 24.0, true);
    });
    {
      const cy = 31.2 + Math.sin(0.85 * Math.PI) * 1.6;
      const rx0 = 7.4 + chestBoost * 0.6;
      const ry0 = 9.7;
      for (let i = 1; i <= 3; i++) {
        const z = 19 + i;
        const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
        const rx = rx0 * scale;
        const ry = ry0 * scale;
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
          for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
            if (Math.hypot(x / rx, (y - cy) / ry) <= 1.0) {
              point(x, y, z, y <= 30 ? coatBelly(x, y, z) : sampleCoat(x, y, z, 24.0, true));
            }
          }
        }
      }
    }
    if (isStalker) {
      // Stalker rank: raised bristling alpine dorsal ridge crest along upper shoulders
      paintBox(point, -2, 41, 2, 2, 42, 16, (x, y, z) => (Math.abs(x) <= 1 ? ringDark(x, y, z) : coatMain(x, y, z)));
    }
    if (isPale) {
      // Pale Glacier regional coat: extra plush frost-dusted shoulder cape tuft
      paintBox(point, -7, 39, 9, 7, 41, 17, (x, y, z) => (Math.abs(x) >= 5 ? coatBelly(x, y, z) : null));
    }
  });

  // 3. Neck_0: sturdy muscular feline neck with optional winter ruff
  bone('neck_0', 'torso', [0, 34, 17], [-9, 27, 10], [9, 44, 28], ({ point }) => {
    const ruffRx = hasRuff ? 7.2 : 5.8;
    paintBox(point, -8, 28, 14, 8, 43, 27, (x, y, z) => {
      const t = (z - 14) / 13;
      const cy = 34.5 + t * 3.8;
      const rx = ruffRx - t * 0.8;
      const ry = (hasRuff ? 6.6 : 5.6) - t * 0.6;
      const d = Math.hypot(x / rx, (y - cy) / ry);
      if (d > 1.0) return null;
      if (y < cy - 2.2) return coatBelly(x, y, z);
      return sampleCoat(x, y, z, 31.5, true);
    });
    {
      const cy = 34.5;
      const rx0 = ruffRx;
      const ry0 = hasRuff ? 6.6 : 5.6;
      for (let i = 1; i <= 3; i++) {
        const z = 14 - i;
        const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
        const rx = rx0 * scale;
        const ry = ry0 * scale;
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
          for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
            if (Math.hypot(x / rx, (y - cy) / ry) <= 1.0) {
              point(x, y, z, y < cy - 2.2 ? coatBelly(x, y, z) : sampleCoat(x, y, z, 31.5, true));
            }
          }
        }
      }
    }
  });

  // 4. Head: broad domed snow-leopard cranium, vaulted palate, sealed throat wall, short muzzle & rounded ears
  partMat('head', 'neck_0', [0, 38, 25], [-10, 31, 21], [10, 50, 39], ({ point }) => {
    const cheekExtra = hasRuff ? 1.4 : 0;
    // Broad domed skull & cheek ruff (hollow under vaulted palate for z >= 32)
    paintBox(point, -9, 32, 22, 9, 45, 34, (x, y, z) => {
      if (z >= 32 && Math.abs(x) <= 2) {
        const vaultY = Math.abs(x) === 0 ? 38 : (Math.abs(x) === 1 ? 37 : 35);
        if (y < vaultY) return null;
        if (y === vaultY) return Math.abs(x) === 2 ? ORAL_META.gum : ORAL_META.palate;
      }
      const t = (z - 22) / 12;
      const cy = 39.2 - t * 0.6;
      const rx = 6.4 + Math.sin(t * Math.PI) * 1.4 + (y < 38 ? cheekExtra : 0);
      const ry = 5.6 + Math.sin(t * Math.PI) * 0.6;
      const d = Math.hypot(x / rx, (y - cy) / ry);
      if (d > 1.0) return null;
      // Cheek ruff fur
      if (y <= 36.5 && Math.abs(x) >= 4.5) return coatBelly(x, y, z);
      // Forehead solid dark feline spots
      if (y >= 41.5 && z >= 26) {
        const spot = rosetteLevel(x, y, z, 0.36, true);
        if (spot >= 1) return ringDark(x, y, z);
      }
      return sampleCoat(x, y, z, 35.0, false);
    });

    // Sealed back throat wall closing the open-jaw aperture (z = 30..31, y = 31..37)
    paintBox(point, -3, 31, 30, 3, 37, 31, ORAL_META.throat);

    // Short broad snow-leopard upper muzzle & whisker pads with vaulted palate underside
    paintBox(point, -5, 35, 32, 5, 40, 38, (x, y, z) => {
      if (Math.abs(x) <= 2 && z <= 37) {
        const vaultY = Math.abs(x) === 0 ? 38 : (Math.abs(x) === 1 ? 37 : 35);
        if (y < vaultY) return null;
        if (y === vaultY) return Math.abs(x) === 2 ? ORAL_META.gum : ORAL_META.palate;
      }
      const t = (z - 32) / 6;
      const rx = 4.6 - t * 1.1;
      const ry = 3.2 - t * 0.6;
      const d = Math.hypot(x / rx, (y - 37.2) / ry);
      if (d > 1.0) return null;
      // Nose leather tip
      if (z >= 37 && y >= 37 && y <= 39 && Math.abs(x) <= 1.5) return furNoseLeather(x, y, z);
      // White whisker pads
      if (y <= 36.8 && Math.abs(x) >= 1.2) return coatBelly(x, y, z);
      return coatMain(x, y, z);
    });

    // Upper ivory fangs directly sculpted in voxels (zero condyle)
    for (const sx of [-2, 2]) {
      paintBox(point, sx, 34, 36, sx, 35, 37, ORAL_META.teeth);
    }

    // Option B recessed snow-leopard eyes: dark backing, 1-voxel brow overhang,
    // 2-voxel-tall layered eye_cornea (for LOD1 survival), and hard-edge eyelid_skin rim (L = -X, R = +X)
    for (const side of [-1, 1]) {
      for (let ax = 3; ax <= 5; ax += 1) {
        const x = side * ax;
        // Solid dark socket backing behind eyeball
        point(x, 40, 32, 0x1b1e24);
        point(x, 41, 32, 0x1b1e24);
        // 1-voxel brow overhang above socket + lower eyelid rim
        for (let z = 33; z <= 35; z += 1) {
          point(x, 42, z, ringDark(x, 42, z), 'eyelid_skin');
        }
        for (let z = 33; z <= 34; z += 1) {
          point(x, 39, z, ringDark(x, 39, z), 'eyelid_skin');
          // Layered eye_cornea (2v tall x 3v wide x 2v deep for LOD1 survival)
          const col40 = ax === 4 ? PAL.pupilDark : eyeHex;
          const col41 = ax === 4 ? PAL.pupilDark : (ax === 3 && z === 34 ? 0xf6fbfa : eyeHex);
          point(x, 40, z, col40, 'eye_cornea');
          point(x, 41, z, col41, 'eye_cornea');
        }
      }
    }

    // Small rounded snow-leopard ears with charcoal back & pale central spot (sharper lynx-tufts on stalker)
    for (const side of [-1, 1]) {
      const ex = side * 5.2;
      paintBox(point, ex - 2, 43, 24, ex + 2, 49, 28, (x, y, z) => {
        const d = Math.hypot((x - ex) / 2.2, (y - 45.8) / 3.0);
        if (d > 1.0) return null;
        if (z <= 25) {
          return Math.abs(x - ex) <= 0.8 && y >= 45 && y <= 46 ? coatBelly(x, y, z) : furEarBack(x, y, z);
        }
        if (z >= 27 && d < 0.6) return PAL.pinkEarInner;
        return coatMain(x, y, z);
      });
      if (isStalker) {
        point(Math.round(ex), 49, 25, furEarBack(Math.round(ex), 49, 25));
        point(Math.round(ex + side), 50, 25, furEarBack(Math.round(ex + side), 50, 25));
      }
    }
  });

  // 5. Jaw: articulated lower chin, contoured tongue trough, gum rim, and lower fangs
  bone('jaw', 'head', [0, 34, 30], [-5, 31, 30], [5, 36, 38], ({ point }) => {
    paintBox(point, -4, 31, 30, 4, 35, 38, (x, y, z) => {
      const t = (z - 30) / 8;
      const rx = 3.8 - t * 1.0;
      if (Math.abs(x) > rx) return null;
      if (z >= 32 && z <= 37 && Math.abs(x) <= 2) {
        const topY = Math.abs(x) === 2 ? 35 : (Math.abs(x) === 0 ? 33 : 32);
        if (y > topY) return null;
        if (y === topY) return Math.abs(x) === 2 ? ORAL_META.gum : ORAL_META.tongue;
      }
      if (y === 35 && Math.abs(x) <= 1) return null;
      return coatBelly(x, y, z);
    });
    for (const sx of [-2, 2]) {
      paintBox(point, sx, 35, 36, sx, 36, 37, ORAL_META.teeth);
    }
  });

  // 6-8. Extra-long thick plush counterbalancing snow-leopard tail (3 segments)
  const tailPlush = hasRuff ? 0.6 : 0;
  bone('tail_0', 'pelvis', [0, 32, -22], [-5, 22, -40], [5, 37, -20], ({ point }) => {
    paintBox(point, -4, 23, -39, 4, 36, -21, (x, y, z) => {
      const t = (-21 - z) / 18;
      const cy = 32.0 - t * 6.5;
      const rad = 3.2 + tailPlush - t * 0.2;
      if (Math.hypot(x, y - cy) > rad) return null;
      const band = Math.sin(z * 0.72);
      if (y < cy - 1.4) return coatBelly(x, y, z);
      return band > 0.35 ? ringDark(x, y, z) : coatMain(x, y, z);
    });
  });

  bone('tail_1', 'tail_0', [0, 26, -38], [-5, 13, -57], [5, 30, -36], ({ point }) => {
    paintBox(point, -4, 14, -56, 4, 29, -37, (x, y, z) => {
      const t = (-37 - z) / 19;
      const cy = 25.5 - t * 7.2;
      const rad = 3.1 + tailPlush;
      if (Math.hypot(x, y - cy) > rad) return null;
      const band = Math.sin(z * 0.70);
      if (y < cy - 1.3) return coatBelly(x, y, z);
      return band > 0.30 ? ringDark(x, y, z) : coatMain(x, y, z);
    });
  });

  bone('tail_2', 'tail_1', [0, 18, -55], [-5, 11, -74], [5, 25, -53], ({ point }) => {
    paintBox(point, -4, 12, -73, 4, 24, -54, (x, y, z) => {
      const t = (-54 - z) / 19;
      // Graceful upward feline tail-tip curl
      const cy = 18.2 - Math.sin(t * Math.PI) * 1.4 + t * 2.2;
      const rad = (3.2 + tailPlush) * (1 - Math.max(0, t - 0.75) * 2.0);
      if (Math.hypot(x, y - cy) > Math.max(0.9, rad)) return null;
      // Classic dark charcoal tail tip
      if (t > 0.72) return furEarBack(x, y, z);
      const band = Math.sin(z * 0.74);
      if (y < cy - 1.2) return coatBelly(x, y, z);
      return band > 0.25 ? ringDark(x, y, z) : coatMain(x, y, z);
    });
  });

  // 9-14. Mirrored Front Legs & Wide Snowshoe Paws (L = -X, R = +X), grounded flush at y = 0
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sx = side * 8;

    bone(`front_${tag}_upper`, 'torso', [sx, 28, 13], [sx - 5, 14, 7], [sx + 5, 33, 19], ({ point }) => {
      paintBox(point, sx - 4, 15, 8, sx + 4, 32, 18, (x, y, z) => {
        const t = (32 - y) / 17;
        const cz = 13.5 - t * 2.2;
        const rx = 3.8 - t * 0.8;
        const rz = 4.2 - t * 1.0;
        if (Math.hypot((x - sx) / rx, (z - cz) / rz) > 1.0) return null;
        return sampleCoat(x, y, z, 13, false);
      });
    });

    bone(`front_${tag}_lower`, `front_${tag}_upper`, [sx, 16, 11], [sx - 4, 3, 7], [sx + 4, 18, 16], ({ point }) => {
      paintBox(point, sx - 4, 4, 8, sx + 4, 17, 15, (x, y, z) => {
        const t = (17 - y) / 13;
        const cz = 11.2 + t * 1.4;
        const rx = 3.0 - t * 0.3;
        const rz = 3.1 - t * 0.3;
        if (Math.hypot((x - sx) / rx, (z - cz) / rz) > 1.0) return null;
        const spot = rosetteLevel(x, y, z, 0.34, false);
        return spot === 2 ? ringDark(x, y, z) : coatMain(x, y, z);
      });
    });

    // Wide furred snowshoe paw grounded STRICTLY at y = 0 (both LOD0 and LOD1)
    bone(`front_${tag}_foot`, `front_${tag}_lower`, [sx, 5, 13], [sx - 5, 0, 9], [sx + 5, 6, 20], ({ point }) => {
      paintBox(point, sx - 4, 0, 10, sx + 4, 5, 19, (x, y, z) => {
        const rx = 3.9 - y * 0.18;
        const rz = 4.4 - y * 0.22;
        const cz = 14.4 - y * 0.25;
        if (Math.hypot((x - sx) / rx, (z - cz) / rz) > 1.0) return null;
        if (y === 0) return furPawPad(x, y, z);
        if (y === 1 && z >= 18 && Math.abs(x - sx) <= 2.5) return PAL.ivoryClaw;
        return coatBelly(x, y, z);
      });
    });
  }

  // 15-20. Mirrored Hind Legs & Wide Snowshoe Paws (L = -X, R = +X), grounded flush at y = 0
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sx = side * 8;

    bone(`hind_${tag}_upper`, 'pelvis', [sx, 28, -15], [sx - 5, 14, -22], [sx + 5, 34, -8], ({ point }) => {
      paintBox(point, sx - 4, 15, -21, sx + 4, 33, -9, (x, y, z) => {
        const t = (33 - y) / 18;
        const cz = -14.5 - t * 3.2;
        const rx = 4.1 - t * 0.9;
        const rz = 4.8 - t * 1.4;
        if (Math.hypot((x - sx) / rx, (z - cz) / rz) > 1.0) return null;
        return sampleCoat(x, y, z, 14, false);
      });
    });

    bone(`hind_${tag}_lower`, `hind_${tag}_upper`, [sx, 16, -18], [sx - 4, 3, -22], [sx + 4, 18, -12], ({ point }) => {
      paintBox(point, sx - 4, 4, -21, sx + 4, 17, -13, (x, y, z) => {
        const t = (17 - y) / 13;
        const cz = -17.8 + t * 2.2;
        const rx = 3.0 - t * 0.3;
        const rz = 3.2 - t * 0.4;
        if (Math.hypot((x - sx) / rx, (z - cz) / rz) > 1.0) return null;
        const spot = rosetteLevel(x, y, z, 0.34, false);
        return spot === 2 ? ringDark(x, y, z) : coatMain(x, y, z);
      });
    });

    // Wide furred hind snowshoe paw grounded STRICTLY at y = 0 (both LOD0 and LOD1)
    bone(`hind_${tag}_foot`, `hind_${tag}_lower`, [sx, 5, -15], [sx - 5, 0, -20], [sx + 5, 6, -9], ({ point }) => {
      paintBox(point, sx - 4, 0, -19, sx + 4, 5, -10, (x, y, z) => {
        const rx = 3.9 - y * 0.18;
        const rz = 4.4 - y * 0.22;
        const cz = -14.4 - y * 0.25;
        if (Math.hypot((x - sx) / rx, (z - cz) / rz) > 1.0) return null;
        if (y === 0) return furPawPad(x, y, z);
        if (y === 1 && z >= -11 && Math.abs(x - sx) <= 2.5) return PAL.ivoryClaw;
        return coatBelly(x, y, z);
      });
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const handle = buildSnowLeopardBaseRig(resolvedId, resolvedCtx);
  if (resolvedCtx.scope && typeof resolvedCtx.scope.onDispose === 'function' && !resolvedCtx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = resolvedCtx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.22, y: 0, z: -1.25 }),
  max: Object.freeze({ x: 0.22, y: 0.85, z: 0.66 }),
});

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

function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

const SOCKETS = Object.freeze([
  makeSocket('head', 'head', 0.0, 0.14, 0.08),
  makeSocket('back.high', 'torso', 0.0, 0.18, 0.0),
]);

const SNOW_LEOPARD_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '雪豹',
  nameEn: 'Snow Leopard',
  lore: '栖息于高海拔雪山隘口、冰原与高原峭壁的灰白斑毛猫科猛兽，体态修长柔韧，周身遍布深灰玫瑰斑点绒毛，拥有极长蓬松平衡尾与宽大雪地肉垫四爪，擅长无声潜行与峭壁飞扑。',
  tags: ['fauna', 'creature', 'creature_family', 'snow_leopard', 'quadruped', 'snow_pass', 'icefield', 'highland'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'quadruped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 5,
    maxHp: 56,
    ac: 15,
    speed: 12.2,
    abilities: { STR: 15, DEX: 18, CON: 14, INT: 5, WIS: 14, CHA: 8 },
    actions: ['alpine_pounce', 'rending_bite', 'snow_claw_swipe'],
    xpReward: 290,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildSnowLeopardBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      return rigHandle.animate(elapsed, animState);
    }
    return null;
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '雪豹',
  nameEn: 'Snow Leopard',
  lore: '栖息于高海拔雪山隘口、冰原与高原峭壁的灰白斑毛猫科猛兽，体态修长柔韧，周身遍布深灰玫瑰斑点绒毛，拥有极长蓬松平衡尾与宽大雪地肉垫四爪，擅长无声潜行与峭壁飞扑。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'snow_leopard',
    'quadruped',
    'snow_pass',
    'icefield',
    'highland',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 180,
    declaredPrimitives: 21,
    maxVertices: 80000,
    declaredVertices: 48000,
    maxDrawCalls: 4,
    declaredDrawCalls: 1,
    sharedMaterialKeys: Object.freeze(['fur_pelt']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 34,
    elevationDeg: 18,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: Object.freeze({
    pupilShape: 'VerticalSlit',
    nocturnalDilate: 0.88,
    nightGlow: 0.48,
    moodTint: 'glacial_green',
  }),
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'snow_leopard',
    eyeProfile: Object.freeze({
      pupilShape: 'VerticalSlit',
      nocturnalDilate: 0.88,
      nightGlow: 0.48,
      moodTint: 'glacial_green',
    }),
    intelligenceTier: 'Low',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 5,
    maxHp: 56,
    ac: 15,
    speed: 12.2,
    abilities: Object.freeze({ STR: 15, DEX: 18, CON: 14, INT: 5, WIS: 14, CHA: 8 }),
    actions: Object.freeze(['alpine_pounce', 'rending_bite', 'snow_claw_swipe']),
    xpReward: 290,
  }),
  polymorphicInstance: SNOW_LEOPARD_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
