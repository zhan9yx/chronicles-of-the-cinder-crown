/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ice_elemental_base.js
 * Session 5 Phase 4 - Wave P4F09 / E4-W4 (Ice Elemental Base / Frost Crystal Spirit).
 *
 * Implements the V3.2 Mastercraft articulated floating-ethereal model for the
 * ice elemental family (`ice_elemental` / `cfam_ice_elemental_base`):
 * - Glacial crystal spirit (`icefield` / `snow_pass` / `dungeon`) rising from a
 *   spiraling frost-mist crystal vortex pillar grounded flush at y = 0 across
 *   both LOD0 and LOD1 (`tail_0`, `tail_1`).
 * - True `floating_ethereal` rig with independent orbiting crystal shards
 *   (`shard_L`, `shard_R`) tethered by translucent frost arcs and anti-phase
 *   `special` charge/release motion.
 * - Direct Skill 13 multi-material mesh buffer bindings (`translucent_crystal`,
 *   `emissive_rune`, `snow`, `stone`) plus Turn 24 semantic ocular separation
 *   (`eye_cornea`, `eyelid_skin`) on `head`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amorphous_slime_elemental",
  archetype: "heavy_biped",
  intelligenceTier: "Medium",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#2d5c78",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.7,
      eyeGlowHex: "#7ef0ff",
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
        -0.057,
        0.114,
        0.076
      ],
      "max": [
        -0.019,
        0.152,
        0.095
      ]
    },
    "center": [
      -0.038,
      0.133,
      0.0855
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "GlowingCore",
    "irisHex": "#99f6ff",
    "eyelidHex": "#2f7eb8",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#99f6ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.038,
        0.114,
        0.076
      ],
      "max": [
        0.076,
        0.152,
        0.095
      ]
    },
    "center": [
      0.057,
      0.133,
      0.0855
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "GlowingCore",
    "irisHex": "#99f6ff",
    "eyelidHex": "#2f7eb8",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#99f6ff",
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


export const ASSET_ID = 'cfam_ice_elemental_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.019;

const RANKS = Object.freeze(['common', 'glacial']);
const FORMS = Object.freeze(['base', 'crystal_crown']);
const COATS = Object.freeze([null, 'aurora_violet']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ice_elemental',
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
  'attack_claw_l',
  'attack_claw_r',
  'attack_breath',
  'attack_charge', 'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.0,
  nightGlow: 0.92,
  moodTint: 'glacial_cyan',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.057, 0.114, 0.076]),
      max: Object.freeze([-0.019, 0.152, 0.095]),
    }),
    center: Object.freeze([-0.038, 0.133, 0.0855]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'GlowingCore',
    irisHex: '#99f6ff',
    eyelidHex: '#2f7eb8',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.038, 0.114, 0.076]),
      max: Object.freeze([0.076, 0.152, 0.095]),
    }),
    center: Object.freeze([0.057, 0.133, 0.0855]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'GlowingCore',
    irisHex: '#99f6ff',
    eyelidHex: '#2f7eb8',
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;
export const INTELLIGENCE_TIER = 'Instinct';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 1.50,
  sway: 0.044,
  lateral: 0.030,
  counter: 0.078,
  tailLag: 0.46,
  crestLag: 0.22,
  breathHz: 0.48,
  breath: 0.016,
  curiosity: 0.22,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.36,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -32.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -16.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -16.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 14.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'frost_core',
      bone: 'torso',
      at: Object.freeze([0, 14.0 * VOXEL_SIZE, 6.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ice_elemental',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'ice_elemental', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'ice_elemental', rank: 'common', specialty: null, form: 'crystal_crown', regional: null }),
    Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'base', regional: 'aurora_violet' }),
    Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'crystal_crown', regional: 'aurora_violet' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'ice_elemental',
  speciesId: 'ice_elemental',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 4,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Glacial ice elemental with translucent faceted ice chestplate, suspended cyan frost-heart core, tethered orbiting crystal shards, frost-claw arms, and grounded rime-vortex pillar.',
    }),
    Object.freeze({
      key: 'common_crystal_crown_plain',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'common', specialty: null, form: 'crystal_crown', regional: null }),
      structuralSummary: 'Crowned frost elemental bearing taller multi-tiered icicle crest spires and an expanded translucent shard halo.',
    }),
    Object.freeze({
      key: 'glacial_base_aurora_violet',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'base', regional: 'aurora_violet' }),
      structuralSummary: 'Deep-glacier aurora elemental refracting pale violet-indigo runes through denser rime-snow shoulder plates.',
    }),
    Object.freeze({
      key: 'glacial_crystal_crown_aurora_violet',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'crystal_crown', regional: 'aurora_violet' }),
      structuralSummary: 'Full glacial aurora-violet silhouette with towering crystalline diadem, heavy frost spires, and radiant core.',
    }),
  ]),
  highTierVariants: Object.freeze([
    Object.freeze({
      id: 'glacier_spire',
      labelZh: '冰川尖塔元素',
      labelEn: 'Glacier Spire',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: 'glacier_spire', form: 'crystal_crown', regional: null }),
    }),
    Object.freeze({
      id: 'aurora_archon',
      labelZh: '极光冰晶执政体',
      labelEn: 'Aurora Archon',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: 'aurora_archon', form: 'crystal_crown', regional: 'aurora_violet' }),
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 3,
  tip: 9,
  lipY: 75,
  throat: 0x2a78b8,
  palate: 0x5bc8f5,
  tongue: 0xcff8ff,
  gum: 0x1e4d78,
  teeth: 0xeafcff,
  baleen: false,
});

const ICE_ELEMENTAL_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.24], ry: [-0.30, 0.30], rz: [-0.20, 0.20] }),
  tail_0: jointLimits('tail', false, { rx: [-0.24, 0.24], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
  tail_1: jointLimits('tail', false, { rx: [-0.26, 0.26], ry: [-0.40, 0.40], rz: [-0.26, 0.26] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck', false, { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.24, 0.90], ry: [-0.48, 0.48], rz: [-0.66, 0.32] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.24, 0.90], ry: [-0.48, 0.48], rz: [-0.32, 0.66] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.28, 0.22], ry: [-0.26, 0.26], rz: [-0.20, 0.20] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.28, 0.22], ry: [-0.26, 0.26], rz: [-0.20, 0.20] }),
  shard_L: jointLimits('shard_L', false, { rx: [-0.40, 0.40], ry: [-0.52, 0.52], rz: [-0.40, 0.40] }),
  shard_R: jointLimits('shard_R', false, { rx: [-0.40, 0.40], ry: [-0.52, 0.52], rz: [-0.40, 0.40] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const rimeSnow = paint('ashlar', 0xd8eef7);
const rimeShade = paint('ashlar', 0x99bdd4);
const permaSlate = paint('ashlar', 0x4c6f8c);
const crystalIce = paint('glaze', 0x6ecdf2);
const crystalDeep = paint('glaze', 0x2f7eb8);
const crystalPale = paint('glaze', 0xb8ecff);
const runeCyan = paint('glaze', 0x52f2ff);
const runeWhite = paint('glaze', 0xe6ffff);
const auroraCore = paint('glaze', 0x9c82ff);
const auroraIce = paint('glaze', 0x82b8ff);
const auroraDeep = paint('glaze', 0x4b58b0);

const PAL = Object.freeze({
  coreGlare: 0xf0ffff,
  auroraGlare: 0xede6ff,
  abyssIce: 0x16324f,
  browIce: 0x29527a,
});

function resolveLook(ctx = {}) {
  let rawLook = ctx?.look;
  if (!rawLook && typeof ctx?.variantIndex === 'number') {
    const idx = Math.abs(Math.floor(ctx.variantIndex)) % VARIANT_MATRIX.looks.length;
    rawLook = VARIANT_MATRIX.looks[idx].look;
  }
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'ice_elemental',
    rank: rawLook.rank === 'glacial' ? 'glacial' : 'common',
    specialty: null,
    form: rawLook.form === 'crystal_crown' ? 'crystal_crown' : 'base',
    regional: rawLook.regional === 'aurora_violet' ? 'aurora_violet' : null,
  };
}

function makeMaterialSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    if (dims.some((n) => n < 2 || n > 256)) throw RangeError('Split oversized bone ' + name);
    boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'snow') => {
        if (color == null || color === 0) return;
        const col = typeof color === 'function' ? color(x, y, z) : color;
        if (col != null && col !== 0) g.set(x - a, y - b, z - c, col, matKey);
      };
      const rod = (nodes, color, matKey = 'translucent_crystal') => {
        const colorFn = typeof color === 'function'
          ? (lx, ly, lz) => color(lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'number' ? color : 0x6ecdf2, colorFn, matKey, stepsPerSeg: 36 },
        );
      };
      const box = (x0, y0, z0, x1, y1, z1, colFn, matKey = 'snow') => {
        const ix0 = Math.round(Math.min(x0, x1));
        const ix1 = Math.round(Math.max(x0, x1));
        const iy0 = Math.round(Math.min(y0, y1));
        const iy1 = Math.round(Math.max(y0, y1));
        const iz0 = Math.round(Math.min(z0, z1));
        const iz1 = Math.round(Math.max(z0, z1));
        for (let x = ix0; x <= ix1; x += 1) {
          for (let y = iy0; y <= iy1; y += 1) {
            for (let z = iz0; z <= iz1; z += 1) {
              const res = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
              if (res == null || res === 0) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1] ?? matKey);
              else point(x, y, z, res, matKey);
            }
          }
        }
      };
      draw({ g, lo, hi, point, rod, box });
    });
  };
}

function applyIceElementalMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  const hover = a === 'death' ? 0 : 1.0;

  if (n.name === 'tail_0') {
    n.rotation.y += 0.18 * Math.sin(t * 2.1) * hover;
    n.rotation.z += 0.08 * Math.cos(t * 1.9) * hover;
  } else if (n.name === 'tail_1') {
    n.rotation.y += 0.24 * Math.sin(t * 2.1 - 0.7) * hover;
    n.rotation.z += 0.11 * Math.cos(t * 1.9 - 0.5) * hover;
  } else if (n.name === 'shard_L' || n.name === 'shard_R') {
    const sign = n.name === 'shard_L' ? -1 : 1;
    n.rotation.y += sign * 0.16 * Math.sin(t * 2.4) * hover;
    n.rotation.z += sign * 0.10 * Math.cos(t * 2.0) * hover;
  }

  if (a === 'attack_claw_l') {
    const s = Math.max(0, Math.sin(t * Math.PI * 2));
    if (n.name === 'arm_L_upper') n.rotation.x -= 0.72 * s;
    if (n.name === 'arm_L_lower') n.rotation.x -= 0.50 * s;
    if (n.name === 'torso') n.rotation.y += 0.22 * s;
  } else if (a === 'attack_claw_r') {
    const s = Math.max(0, Math.sin(t * Math.PI * 2));
    if (n.name === 'arm_R_upper') n.rotation.x -= 0.72 * s;
    if (n.name === 'arm_R_lower') n.rotation.x -= 0.50 * s;
    if (n.name === 'torso') n.rotation.y -= 0.22 * s;
  } else if (a === 'special' || a === 'attack_breath' || a === 'roar') {
    // Anti-phase charge/release burst for floating_ethereal frost spirit
    const charge = Math.sin(t * Math.PI * 2.0);
    const pulse = 0.5 + 0.5 * charge;
    if (n.name === 'torso') n.rotation.x -= 0.16 * pulse;
    if (n.name === 'head') n.rotation.x -= 0.20 * pulse;
    if (n.name === 'arm_L_upper') {
      n.rotation.z -= 0.44 * pulse;
      n.rotation.x -= 0.48 * pulse;
    } else if (n.name === 'arm_R_upper') {
      n.rotation.z += 0.44 * pulse;
      n.rotation.x -= 0.48 * pulse;
    } else if (n.name === 'shard_L' || n.name === 'shard_R') {
      const sign = n.name === 'shard_L' ? -1 : 1;
      n.rotation.y += sign * 0.46 * Math.sin(t * 5.0);
      n.rotation.z += sign * 0.30 * Math.cos(t * 5.0);
    }
  } else if (a === 'attack_stomp' || a === 'attack_charge') {
    const slam = Math.max(0, Math.sin(t * Math.PI * 2.2));
    if (n.name === 'torso') n.rotation.x += 0.18 * slam;
    if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.60 * slam;
  }
}

export function buildIceElementalBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx);

  const rawVariant = String(ctx.variant ?? ctx.specialty ?? ctx.look?.variant ?? ctx.look?.specialty ?? '').trim().toLowerCase();
  const isGlacierSpire = rawVariant === 'glacier_spire';
  const isAuroraArchon = rawVariant === 'aurora_archon';
  const isAurora = isAuroraArchon || look.regional === 'aurora_violet';
  const isGlacial = isGlacierSpire || isAuroraArchon || look.rank === 'glacial';
  const isCrowned = isGlacierSpire || isAuroraArchon || look.form === 'crystal_crown';

  const iceBody = isAurora ? auroraIce : crystalIce;
  const iceDeep = isAurora ? auroraDeep : crystalDeep;
  const iceEdge = crystalPale;
  const runeGlow = isAurora ? auroraCore : runeCyan;
  const coreGlareHex = isAurora ? PAL.auroraGlare : PAL.coreGlare;

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'floating_ethereal', rigCtx, {
    oral: ORAL_META,
    limits: ICE_ELEMENTAL_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
  eyeSockets: EYE_SOCKETS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve: applyIceElementalMotion,
  });

  const bone = makeMaterialSculptor(kernel.bone);

  // 1. Pelvis: faceted crystal waist prism + inner frost conduit (overlaps tail_0 & torso)
  bone('pelvis', 'root', [0, 32, 0], [-10, 24, -10], [10, 42, 10], ({ box, rod }) => {
    rod(
      [
        [0, 25, 0, 4.4],
        [0, 33, 0, 5.2],
        [0, 41, 0, 6.2],
      ],
      (x, y, z) => (Math.abs(x) + Math.abs(z) <= 2 ? runeWhite(x, y, z) : runeGlow(x, y, z)),
      'emissive_rune',
    );

    // Outer hexagonal translucent crystal waist shell (`translucent_crystal`)
    box(-8, 25, -8, 8, 40, 8, (x, y, z) => {
      const t = (y - 25) / 15;
      const rad = 5.0 + t * 2.8;
      const hex = Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(z) * 0.866);
      if (hex < rad - 2.0 || hex > rad) return null;
      return [hex > rad - 0.9 ? iceEdge(x, y, z) : iceBody(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');
  });

  // 2. Tail_0: upper tapering crystalline frost column (overlaps pelvis & tail_1)
  bone('tail_0', 'pelvis', [0, 26, 0], [-8, 11, -8], [8, 29, 8], ({ rod }) => {
    rod(
      [
        [0, 28, 0, 5.4],
        [0, 20, -0.4, 4.4],
        [0, 12, 0.4, 3.8],
      ],
      (x, y, z) => (y >= 22 ? iceBody(x, y, z) : iceDeep(x, y, z)),
      'translucent_crystal',
    );
  });

  // 3. Tail_1: lower frost-mist ice vortex pillar grounded STRICTLY flush at y = 0 (both LOD0 & LOD1)
  bone('tail_1', 'tail_0', [0, 13, 0], [-11, 0, -11], [11, 15, 11], ({ box, rod }) => {
    rod(
      [
        [0, 14, 0, 4.0],
        [0, 7, 0, 4.8],
        [0, 2, 0, 6.6],
        [0, 0, 0, 8.0],
      ],
      (x, y, z) => (y <= 2 ? rimeSnow(x, y, z) : iceBody(x, y, z)),
      'translucent_crystal',
    );

    // Solid grounded rime-ice swirl base disk at y = 0..3 (`snow` + `emissive_rune`)
    box(-10, 0, -10, 10, 3, 10, (x, y, z) => {
      const r = Math.hypot(x, z);
      const maxR = 9.4 - y * 1.4;
      if (r > maxR) return null;
      if (y === 0 && r <= 7.4) {
        return [r < 3.4 ? runeGlow(x, y, z) : rimeSnow(x, y, z), r < 3.4 ? 'emissive_rune' : 'snow'];
      }
      return [r > maxR - 2.0 ? rimeSnow(x, y, z) : rimeShade(x, y, z), 'snow'];
    }, 'snow');

    // Six jagged ice crystal fins sprouting upward from the vortex rim (`translucent_crystal`)
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2;
      const sx = Math.round(Math.cos(ang) * 7.0);
      const sz = Math.round(Math.sin(ang) * 7.0);
      box(sx - 1, 1, sz - 1, sx + 1, 6, sz + 1, (x, y, z) => {
        if (y >= 5 && (x !== sx || z !== sz)) return null;
        return [y >= 4 ? iceEdge(x, y, z) : iceDeep(x, y, z), 'translucent_crystal'];
      }, 'translucent_crystal');
    }
  });

  // 4. Torso: angular faceted ice-shell chestplate, suspended glowing crystal heart, rime pauldrons
  bone('torso', 'pelvis', [0, 38, 0], [-18, 36, -11], [18, 66, 11], ({ box, rod }) => {
    // Suspended glowing faceted frost-heart diamond core inside chest (`emissive_rune`)
    box(-6, 44, -5, 6, 58, 6, (x, y, z) => {
      const manhattan = Math.abs(x) * 1.15 + Math.abs(y - 51) * 0.85 + Math.abs(z - 0.5) * 1.15;
      if (manhattan > 6.6) return null;
      if (manhattan < 2.8) return [coreGlareHex, 'emissive_rune'];
      if (manhattan < 4.8) return [runeWhite(x, y, z), 'emissive_rune'];
      return [runeGlow(x, y, z), 'emissive_rune'];
    }, 'emissive_rune');

    // Broad angular translucent ice-crystal ribcage & chest carapace (`translucent_crystal`)
    box(-13, 37, -9, 13, 63, 9, (x, y, z) => {
      const t = (y - 37) / 26;
      const rx = 6.6 + t * 5.8 - Math.max(0, t - 0.82) * 7.5;
      const rz = 5.6 + Math.sin(t * Math.PI) * 3.0;
      const nx = Math.abs(x) / Math.max(1, rx);
      const nz = Math.abs(z) / Math.max(1, rz);
      const facet = Math.max(nx, nz, (nx + nz) * 0.72);
      if (facet > 1.0) return null;
      if (z > 2 && Math.abs(x) * 1.1 + Math.abs(y - 51) * 0.9 < 5.2) return null;
      if (facet > 0.88) return [iceEdge(x, y, z), 'translucent_crystal'];
      return [z < -3 ? iceDeep(x, y, z) : iceBody(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');

    // Rime-snow & permafrost collar / upper chest armor plates (`snow` / `stone`)
    box(-14, 56, -8, 14, 64, 8, (x, y, z) => {
      const dist = Math.hypot(x / 13.5, z / 7.5);
      if (dist > 1.0 || dist < 0.58) return null;
      if (y < 58 && Math.abs(x) < 6 && z > 2) return null;
      return [y >= 61 ? rimeSnow(x, y, z) : permaSlate(x, y, z), 'snow'];
    }, 'snow');

    // Mirrored jagged glacial shoulder crystal spires (L = -X, R = +X)
    const spireHeight = isGlacial ? 66 : 64;
    for (const side of [-1, 1]) {
      const sx = side * 13;
      box(sx - 4, 54, -6, sx + 4, spireHeight, 6, (x, y, z) => {
        const dy = Math.max(0, y - 54);
        const slopeX = sx + side * (dy * 0.25);
        const taper = Math.max(0.9, 3.6 - dy * 0.24);
        if (Math.abs(x - slopeX) + Math.abs(z) * 0.9 > taper) return null;
        if (y >= spireHeight - 2) return [runeGlow(x, y, z), 'emissive_rune'];
        return [iceBody(x, y, z), 'translucent_crystal'];
      }, 'translucent_crystal');
      if (isGlacierSpire || isAuroraArchon) {
        rod([[side * 10, 58, -5, 2.0], [side * 16, 65, -9, 1.0]], isAuroraArchon ? runeGlow : iceEdge, isAuroraArchon ? 'emissive_rune' : 'translucent_crystal');
      }
    }
  });

  // 4b. Independent orbiting frost-crystal shards (`shard_L`, `shard_R`) tethered to torso
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const xLo = side < 0 ? -21 : 8;
    const xHi = side < 0 ? -8 : 21;
    bone(`shard_${tag}`, 'torso', [side * 11, 56, -5], [xLo, 48, -14], [xHi, 66, 1], ({ rod, box }) => {
      rod(
        [
          [side * 9.5, 56.0, -4.0, 1.8],
          [side * 14.0, 57.0, -7.5, 1.4],
          [side * 17.0, 58.0, -10.0, 1.2],
        ],
        iceEdge,
        'translucent_crystal',
      );
      const cx = side * 17;
      box(cx - 2, 53, -12, cx + 2, 63, -8, (x, y, z) => {
        if (Math.abs(x - cx) + Math.abs(z + 10) + Math.abs(y - 58) * 0.55 > 3.6) return null;
        return [Math.abs(y - 58) <= 1 ? runeWhite(x, y, z) : iceBody(x, y, z), 'translucent_crystal'];
      }, 'translucent_crystal');
    });
  }

  // 5. Neck_0: chiseled crystalline prism neck (overlaps torso & head)
  bone('neck_0', 'torso', [0, 62, 0], [-6, 60, -6], [6, 71, 6], ({ rod }) => {
    rod(
      [
        [0, 61, 0, 4.0],
        [0, 66, 0, 3.6],
        [0, 70, 0, 3.8],
      ],
      iceBody,
      'translucent_crystal',
    );
  });

  // 6. Head: angular faceted frost-crystal visage, Turn 24 semantic eyes (`eye_cornea` + `eyelid_skin`), icicle crown
  bone('head', 'neck_0', [0, 68, 0], [-10, 66, -11], [10, 88, 10], ({ box, point }) => {
    box(-7, 68, -7, 7, 81, 8, (x, y, z) => {
      const ny = (y - 74.5) / 6.8;
      const rx = 6.2 - Math.abs(ny) * 2.2;
      const rz = 6.6 - Math.abs(ny) * 2.0 + (z > 0 && y < 74 ? 1.0 : 0);
      const nx = Math.abs(x) / Math.max(1, rx);
      const nz = Math.abs(z) / Math.max(1, rz);
      const facet = Math.max(nx, nz, (nx + nz) * 0.74);
      if (facet > 1.0) return null;
      if (Math.abs(x) >= 2 && Math.abs(x) <= 3 && y >= 74 && y <= 75) {
        if (z >= 5) return null;
        if (z === 2) return [PAL.abyssIce, 'eyelid_skin'];
      }
      if (z >= 5 && y === 70 && Math.abs(x) <= 2) {
        return [runeGlow(x, y, z), 'emissive_rune'];
      }
      return [facet > 0.88 ? iceEdge(x, y, z) : iceBody(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');

    // Option B ocular separation: flush glacial upper brow (`eyelid_skin`) & 1-voxel recessed frost eyes (`eye_cornea`)
    for (const side of [-1, 1]) {
      box(side * 2, 76, 4, side * 2, 76, 6, iceDeep, 'eyelid_skin');
      box(side * 3, 76, 4, side * 3, 76, 5, iceDeep, 'eyelid_skin');
      // 2-voxel Z depth (z=3..4) keeps front face recessed at z=4 for LOD0 and aligns even gz at z=3 for LOD1
      box(side * 2, 74, 3, side * 3, 75, 4, (x, y, z) => {
        if (y === 75 && Math.abs(x) === 2) return [coreGlareHex, 'eye_cornea'];
        return [runeWhite(x, y, z), 'eye_cornea'];
      }, 'eye_cornea');
    }

    // Swept-back glacial crystal crown spires (`translucent_crystal` + glowing `emissive_rune` tips)
    const crownBoost = isCrowned ? 3 : 0;
    const spires = [
      { x: 0, h: 85 + crownBoost, zOff: -1 },
      { x: -4, h: 83 + crownBoost, zOff: -2 },
      { x: 4, h: 83 + crownBoost, zOff: -2 },
      { x: -6, h: 80 + Math.floor(crownBoost * 0.7), zOff: -4 },
      { x: 6, h: 80 + Math.floor(crownBoost * 0.7), zOff: -4 },
    ];
    for (const sp of spires) {
      box(sp.x - 1, 79, sp.zOff - 4, sp.x + 1, sp.h, sp.zOff + 2, (x, y, z) => {
        const dy = y - 79;
        const cz = sp.zOff - dy * 0.32;
        if (Math.abs(z - cz) > 1.2) return null;
        if (y >= sp.h - 2 && x !== sp.x) return null;
        return [y >= sp.h - 1 ? runeGlow(x, y, z) : iceEdge(x, y, z), y >= sp.h - 1 ? 'emissive_rune' : 'translucent_crystal'];
      }, 'translucent_crystal');
    }
  });

  // 7-10. Mirrored glacial arms (L = -X, R = +X) with deep shoulder/elbow joint overlap
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sxIn = side * 9.5;
    const sx = side * 13.0;
    const elbowX = side * 16.0;

    bone(
      `arm_${tag}_upper`,
      'torso',
      [sx, 57, 0],
      [Math.floor(Math.min(sxIn, elbowX)) - 5, 40, -6],
      [Math.ceil(Math.max(sxIn, elbowX)) + 5, 62, 6],
      ({ box, rod }) => {
        rod(
          [
            [sxIn, 57.5, 0, 3.8],
            [sx, 57.0, 0, 3.6],
            [side * 15.0, 49.0, 0.8, 3.2],
            [elbowX, 42.0, 1.5, 3.0],
          ],
          iceBody,
          'translucent_crystal',
        );

        box(sx - 4, 55, -4, sx + 4, 61, 4, (x, y, z) => {
          const d = Math.hypot((x - sx) / 3.8, (y - 58) / 3.0, z / 3.8);
          if (d > 1.0 || d < 0.62) return null;
          return [y >= 59 ? rimeSnow(x, y, z) : rimeShade(x, y, z), 'snow'];
        }, 'snow');
      },
    );

    bone(
      `arm_${tag}_lower`,
      `arm_${tag}_upper`,
      [elbowX, 43, 1.5],
      [elbowX - 6, 22, -4],
      [elbowX + 6, 46, 10],
      ({ box, rod }) => {
        rod(
          [
            [elbowX, 44.5, 1.5, 3.0],
            [elbowX, 36.0, 3.0, 3.4],
            [elbowX, 29.0, 5.0, 3.8],
          ],
          (x, y, z) => (y <= 32 ? iceEdge(x, y, z) : iceBody(x, y, z)),
          'translucent_crystal',
        );

        const hx = Math.round(elbowX);
        for (const dx of [-2, 0, 2]) {
          const clawLen = dx === 0 ? (isGlacierSpire ? 22 : 23) : 25;
          box(hx + dx, clawLen, 5, hx + dx, 29, 8, (x, y, z) => {
            const tipZ = 6.0 + (29 - y) * 0.32;
            if (Math.abs(z - tipZ) > 0.9) return null;
            return [y <= clawLen + 1 ? runeWhite(x, y, z) : iceEdge(x, y, z), y <= clawLen + 1 ? 'emissive_rune' : 'translucent_crystal'];
          }, 'translucent_crystal');
        }
        if (isGlacierSpire) {
          // Crystalline dorsal glacier-blade edge along outer forearm
          rod([[hx + side * 3, 41, 2, 1.4], [hx + side * 4, 29, 6, 0.9]], iceEdge, 'translucent_crystal');
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  const origAnimate = handle.animate;
  if (typeof origAnimate === 'function') {
    const bodyLenZ = Math.max(0.1, (handle.bounds?.max?.z ?? 0.22) - (handle.bounds?.min?.z ?? -0.22));
    const maxLungeZ = bodyLenZ * 1.05;
    handle.animate = function animateCapped(t, clip, opts) {
      const out = origAnimate.call(this, t, clip, opts);
      const main = this.joints?.pelvis;
      if (main && typeof clip === 'string' && clip.startsWith('attack')) {
        const dz = main.position.z - main.pivotLocal.z;
        if (Math.abs(dz) > maxLungeZ) {
          main.position.z = main.pivotLocal.z + Math.sign(dz) * maxLungeZ;
        }
      }
      return out;
    };
  }
  return handle;
}

function _w8aOrig_build(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const handle = buildIceElementalBaseRig(resolvedId, resolvedCtx);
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

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.44, y: 0, z: -0.32 }),
  max: Object.freeze({ x: 0.44, y: 1.69, z: 0.32 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.30, 0.10),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.30, 0.10),
  makeSocket('head', 'head', 0.0, 0.28, 0.0),
  makeSocket('back.high', 'torso', 0.0, 0.36, -0.18),
  makeSocket('core', 'torso', 0.0, 0.24, 0.12),
]);

const ICE_ELEMENTAL_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '冰元素',
  nameEn: 'Ice Elemental',
  lore: '凝聚于极寒冰原、雪山隘口与冰封地牢的霜晶魔力灵体，由贴地螺旋霜雾冰柱升腾而起，身披棱角分明的半透明冰壳胸甲与霜雪护肩，胸腔悬浮自发光寒冰晶核并环绕冰晶碎环。',
  tags: ['fauna', 'creature', 'creature_family', 'ice_elemental', 'floating_ethereal', 'icefield', 'snow_pass', 'dungeon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'floating_ethereal',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 6,
    maxHp: 68,
    ac: 15,
    speed: 9.8,
    abilities: { STR: 15, DEX: 14, CON: 16, INT: 9, WIS: 12, CHA: 10 },
    actions: ['frost_claw_slash', 'glacial_vortex_pulse', 'freezing_breath'],
    xpReward: 360,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildIceElementalBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      return rigHandle.animate(elapsed, animState);
    }
    return null;
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '冰元素',
  nameEn: 'Ice Elemental',
  lore: '凝聚于极寒冰原、雪山隘口与冰封地牢的霜晶魔力灵体，由贴地螺旋霜雾冰柱升腾而起，身披棱角分明的半透明冰壳胸甲与霜雪护肩，胸腔悬浮自发光寒冰晶核并环绕冰晶碎环。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'ice_elemental',
    'floating_ethereal',
    'icefield',
    'snow_pass',
    'dungeon',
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
    declaredPrimitives: 13,
    maxVertices: 80000,
    declaredVertices: 44000,
    maxDrawCalls: 24,
    declaredDrawCalls: 21,
    sharedMaterialKeys: Object.freeze(['snow', 'translucent_crystal', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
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
    azimuthDeg: 32,
    elevationDeg: 20,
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'floating_ethereal',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ice_elemental',
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
  }),
  combatStats: Object.freeze({
    level: 6,
    maxHp: 68,
    ac: 15,
    speed: 9.8,
    abilities: Object.freeze({ STR: 15, DEX: 14, CON: 16, INT: 9, WIS: 12, CHA: 10 }),
    actions: Object.freeze(['frost_claw_slash', 'glacial_vortex_pulse', 'freezing_breath']),
    xpReward: 360,
  }),
  polymorphicInstance: ICE_ELEMENTAL_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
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
