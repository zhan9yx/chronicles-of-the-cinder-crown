/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_giant_rat_base.js
 * Session 5 Phase 4 (Wave P4F07 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_giant_rat_base` (pack_fauna_creature_families_expansion).
 *
 * Sculpted Giant Rat (`巨鼠` / `Giant Rat`):
 * - Hound-sized subterranean rodent (`cavern` / `dungeon` / `ruin` /
 *   `town_village`) with a tapered pointed snout, directly voxel-sculpted
 *   protruding buck incisors, large rounded pink-grey ears, hunched coarse
 *   grey-brown furred back, four short clawed rodent feet grounded flush at
 *   y = 0 across both LOD0 and LOD1, and a long hairless ringed pink-grey
 *   3-segment tail (`tail_0`, `tail_1`, `tail_2`).
 * - Strictly mirrored `L = -X, R = +X`, wired with `JointConstraints`
 *   (`jointLimits`) and `MOTION_FIT` (`preset: 'canid'`).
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
import { axialProfile, createAnatomicalSculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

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
        -0.064,
        0.032,
        0.08
      ],
      "max": [
        -0.048,
        0.064,
        0.112
      ]
    },
    "center": [
      -0.056,
      0.048,
      0.096
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f29838",
    "eyelidHex": "#3b302a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f29838",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.064,
        0.032,
        0.08
      ],
      "max": [
        0.08,
        0.064,
        0.112
      ]
    },
    "center": [
      0.072,
      0.048,
      0.096
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f29838",
    "eyelidHex": "#3b302a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f29838",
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


export const ASSET_ID = 'cfam_giant_rat_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.016;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'gnawfang']);
const COATS = Object.freeze([null, 'sewer_soot']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'giant_rat',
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
  nocturnalDilate: 0.78,
  nightGlow: 0.38,
  moodTint: 'crimson_rodent',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.064, 0.016, 0.064]),
      max: Object.freeze([-0.048, 0.08, 0.128]),
    }),
    center: Object.freeze([-0.056, 0.048, 0.096]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'VerticalSlit',
    irisHex: 0x992020,
    eyelidHex: 0x3b302a,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.064, 0.016, 0.064]),
      max: Object.freeze([0.08, 0.08, 0.128]),
    }),
    center: Object.freeze([0.072, 0.048, 0.096]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'VerticalSlit',
    irisHex: 0x992020,
    eyelidHex: 0x3b302a,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'forage_scavenge', 'flee_panic']),
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.66,
  sway: 0.048,
  lateral: 0.024,
  counter: 0.084,
  tailLag: 0.62,
  crestLag: 0.22,
  breathHz: 0.56,
  breath: 0.008,
  curiosity: 0.32,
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
      at: Object.freeze([0, -4.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['front_R_upper', 'front_R_lower', 'front_R_foot']),
      at: Object.freeze([0, -4.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['hind_L_upper', 'hind_L_lower', 'hind_L_foot']),
      at: Object.freeze([0, -4.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['hind_R_upper', 'hind_R_lower', 'hind_R_foot']),
      at: Object.freeze([0, -4.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 0.0, 14.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, -14.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'giant_rat',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'giant_rat', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'giant_rat', rank: 'common', specialty: null, form: 'gnawfang', regional: null }),
    Object.freeze({ familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'base', regional: 'sewer_soot' }),
    Object.freeze({ familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'gnawfang', regional: 'sewer_soot' }),
  ]),
});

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
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hound-sized coarse grey-brown giant rat with tapered snout, exposed buck incisors, large rounded pink-grey ears, and ringed hairless tail.',
    }),
    Object.freeze({
      key: 'common_gnawfang_plain',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'common', specialty: null, form: 'gnawfang', regional: null }),
      structuralSummary: 'Oversized protruding ivory incisors and battle-notched rounded ears on the hunched rodent silhouette.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Scarred elder burrow-rat with bristling dorsal fur ridge and glint-red feral eyes.',
    }),
    Object.freeze({
      key: 'veteran_gnawfang_plain',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'gnawfang', regional: null }),
      structuralSummary: 'Veteran gnawfang giant rat combining oversized incisors, bristling spine fur, and red feral eyes.',
    }),
    Object.freeze({
      key: 'common_base_sewer_soot',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'common', specialty: null, form: 'base', regional: 'sewer_soot' }),
      structuralSummary: 'Charcoal-slate sewer-soot giant rat with soot-darkened coat and pale dusty-pink ringed tail.',
    }),
    Object.freeze({
      key: 'common_gnawfang_sewer_soot',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'common', specialty: null, form: 'gnawfang', regional: 'sewer_soot' }),
      structuralSummary: 'Sewer-soot gnawfang rat sporting oversized yellow-ivory incisors and dark matted fur.',
    }),
    Object.freeze({
      key: 'veteran_base_sewer_soot',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'base', regional: 'sewer_soot' }),
      structuralSummary: 'Veteran sewer-soot giant rat with raised charcoal dorsal bristles and red eyes.',
    }),
    Object.freeze({
      key: 'veteran_gnawfang_sewer_soot',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'gnawfang', regional: 'sewer_soot' }),
      structuralSummary: 'Full veteran sewer-soot gnawfang silhouette with oversized incisors, notched ears, and bristled spine.',
    }),
  ]),
  highTierVariants: Object.freeze([
    Object.freeze({
      id: 'plague_gnawer',
      labelZh: '瘟疫啃噬巨鼠',
      labelEn: 'Plague Gnawer',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'veteran', specialty: 'plague_gnawer', form: 'gnawfang', regional: 'sewer_soot' }),
    }),
    Object.freeze({
      id: 'mangy_scavenger',
      labelZh: '癣皮拾荒巨鼠',
      labelEn: 'Mangy Scavenger',
      look: Object.freeze({ familyId: 'giant_rat', rank: 'veteran', specialty: 'mangy_scavenger', form: 'gnawfang', regional: null }),
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 24,
  tip: 34,
  lipY: 18,
  throat: 0x3b1f22,
  palate: 0x8a4d55,
  tongue: 0xc9737f,
  gum: 0x733a42,
  teeth: 0xe8dc9c,
  baleen: false,
});

const RAT_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.28], ry: [-0.30, 0.30], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', false, { rx: [-0.38, 0.42], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.40], ry: [-0.50, 0.50], rz: [-0.24, 0.24] }),
  ear_L: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.16, 0.12] }),
  ear_R: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.16] }),
  tail_0: jointLimits('tail', false, { rx: [-0.26, 0.34], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  tail_1: jointLimits('tail', false, { rx: [-0.28, 0.36], ry: [-0.52, 0.52], rz: [-0.24, 0.24] }),
  tail_2: jointLimits('tail', false, { rx: [-0.32, 0.40], ry: [-0.56, 0.56], rz: [-0.26, 0.26] }),
  front_L_upper: jointLimits('shoulder', false, { rx: [-0.56, 0.56], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  front_R_upper: jointLimits('shoulder', false, { rx: [-0.56, 0.56], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  front_L_lower: jointLimits('elbow', false, { rx: [-0.60, 0.22], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  front_R_lower: jointLimits('elbow', false, { rx: [-0.60, 0.22], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  front_L_foot: jointLimits('ankle', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  front_R_foot: jointLimits('ankle', false, { rx: [-0.36, 0.36], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  hind_L_upper: jointLimits('hip', false, { rx: [-0.54, 0.58], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  hind_R_upper: jointLimits('hip', false, { rx: [-0.54, 0.58], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  hind_L_lower: jointLimits('knee', false, { rx: [-0.22, 0.62], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hind_R_lower: jointLimits('knee', false, { rx: [-0.22, 0.62], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hind_L_foot: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hind_R_foot: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const furGreyBrown = paint('fur', 0x6b645c);
const furCoarseDark = paint('fur', 0x4e4842);
const furBelly = paint('fur', 0x9c9489);
const furSoot = paint('fur', 0x43464b);
const furSootDark = paint('fur', 0x2e3035);
const skinPinkGrey = paint('plaster', 0xc2989c);
const skinTailRing = paint('plaster', 0x9e757a);
const skinEarInner = paint('plaster', 0xd4a5aa);

const PAL = Object.freeze({
  nosePink: 0xd89ba3,
  eyeDark: 0x1b1618,
  eyeRed: 0xc43b3b,
  eyeGlint: 0xffffff,
  incisorIvory: 0xe8dc9c,
  incisorTip: 0xd6c478,
  mawDark: 0x3b1f22,
  clawPale: 0xc9bfa8,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'giant_rat',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'gnawfang' ? 'gnawfang' : 'base',
    regional: rawLook.regional === 'sewer_soot' ? 'sewer_soot' : null,
  };
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, colFn) {
  const ix0 = Math.round(Math.min(x0, x1));
  const ix1 = Math.round(Math.max(x0, x1));
  const iy0 = Math.round(Math.min(y0, y1));
  const iy1 = Math.round(Math.max(y0, y1));
  const iz0 = Math.round(Math.min(z0, z1));
  const iz1 = Math.round(Math.max(z0, z1));
  for (let x = ix0; x <= ix1; x++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        const col = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

export function buildGiantRatBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? ctx.look?.variant ?? ctx.look?.specialty ?? '').trim().toLowerCase();
  const isPlagueGnawer = rawVariant === 'plague_gnawer';
  const isMangyScav = rawVariant === 'mangy_scavenger';
  const isVeteran = isPlagueGnawer || isMangyScav || look.rank === 'veteran';
  const isGnawfang = isPlagueGnawer || isMangyScav || look.form === 'gnawfang';
  const isSoot = isPlagueGnawer || look.regional === 'sewer_soot';

  const coatMain = isSoot ? furSoot : furGreyBrown;
  const coatDark = isSoot ? furSootDark : furCoarseDark;
  const coatShader = (x, y, z) => {
    if (y <= 14) return furBelly(x, y, z);
    if (y >= 26 && Math.abs(x) <= 3) return coatDark(x, y, z);
    return ((x * 3 + y * 5 + z) & 7) < 2 ? coatDark(x, y, z) : coatMain(x, y, z);
  };

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: ORAL_META,
    limits: RAT_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    eyeSockets: EYE_SOCKETS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'attack_bite') {
        if (n.name === 'head') n.rotation.x -= 0.22;
        else if (n.name === 'neck_0') n.rotation.x -= 0.14;
      } else if (clip === 'run' || clip === 'attack_pounce' || clip === 'attack_charge') {
        if (n.name === 'tail_0') n.rotation.y = 0.22 * Math.sin(t * 7.5);
        else if (n.name === 'tail_1') n.rotation.y = 0.28 * Math.sin(t * 7.5 - 0.7);
        else if (n.name === 'tail_2') n.rotation.y = 0.34 * Math.sin(t * 7.5 - 1.4);
      } else if (clip === 'attack_claw_l' && (n.name === 'front_L_upper' || n.name === 'front_L_lower')) {
        n.rotation.x -= 0.72 * Math.abs(Math.sin(t * 6.5));
      } else if (clip === 'attack_claw_r' && (n.name === 'front_R_upper' || n.name === 'front_R_lower')) {
        n.rotation.x -= 0.72 * Math.abs(Math.sin(t * 6.5));
      }
    },
  });

  const origKernelBone = kernel.bone.bind(kernel);
  const semKernel = {
    bone(name, parent, pivot, dims, pivotInGrid, fn) {
      if (!fn) return origKernelBone(name, parent, pivot, dims, pivotInGrid);
      const boneDefault = name.startsWith('tail_') ? 'skin_living' : 'fur';
      return origKernelBone(name, parent, pivot, dims, pivotInGrid, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, mat === undefined || mat === 1 ? boneDefault : mat);
        fn(g);
      });
    },
  };
  const part = createAnatomicalSculptor(semKernel);
  const partMat = (name, parent, pivot, lo, hi, drawFn, defaultMat = 'fur') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semKernel.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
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

  // Strongly hunched pear-shaped rodent torso profile (plump rump, arched back, tapered forequarters)
  const bodySections = axialProfile([
    [-19, 17.5, 5.2, 5.0],
    [-13, 21.5, 9.4, 9.2],
    [-5, 23.0, 10.2, 10.0],
    [3, 22.5, 9.2, 9.0],
    [10, 20.8, 7.6, 7.4],
    [16, 19.6, 5.8, 5.6],
  ]);

  // 1. PELVIS ([0, 20, -10]): Plump arched rodent hindquarters
  part('pelvis', 'root', [0, 20, -10], [-12, 10, -21], [12, 34, 5], (draw) => {
    draw.loft(bodySections, -19, 1, coatShader);
    const [cy, rx, ry] = bodySections(1);
    const caps = [[ 2, 0.84 ], [ 3, 0.60 ], [ 4, 0.30 ]];
    for (const [cz, sc] of caps) {
      const crx = Math.max(1, rx * sc);
      const cry = Math.max(1, ry * sc);
      for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
        const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
        for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
          const c = coatShader(x, y, cz, (y - cy) / cry, x / crx);
          if (c != null) draw.point(x, y, cz, c);
        }
      }
    }
  });

  // 2. TORSO ([0, 21, 2]): Hunched coarse-furred back tapering toward shoulders (overlaps pelvis z = -3..1)
  part('torso', 'pelvis', [0, 21, 2], [-11, 10, -4], [11, 35, 18], (draw) => {
    draw.loft(bodySections, -3, 16, coatShader);
    // W16B anatomical detail: solidly rooted dorsal spine crest flush on arched back
    draw.sweep(
      [
        { x: 0, y: 24.5, z: -3.0, rx: 2.2, ryTop: 2.8, ryBot: 2.2 },
        { x: 0, y: 29.0, z: 4.5, rx: 4.4, ryTop: 4.4, ryBot: 3.2 },
        { x: 0, y: 28.6, z: 11.5, rx: 4.0, ryTop: 3.8, ryBot: 3.0 },
        { x: 0, y: 24.8, z: 15.5, rx: 1.6, ryTop: 2.0, ryBot: 1.8 },
      ],
      (x, y, zz) => coatShader(x, y, zz),
    );
    // Veteran bristling coarse dorsal fur tufts along arched spine
    if (isVeteran) {
      for (let z = -2; z <= 12; z += 3) {
        const yTop = z <= 4 ? 32 : 30;
        fillBox(draw, -1, yTop - 1, z, 1, yTop + (isPlagueGnawer ? 2 : 1), z + 1, coatDark);
      }
    }
    if (isPlagueGnawer) {
      // Glowing toxic-green plague pustule sores erupting across hunched rodent back
      for (const [px, py, pz] of [[-5, 27, 2], [5, 27, 4], [0, 32, 6], [-4, 25, 10], [4, 26, -1]]) {
        draw.point(px, py, pz, 0x8ef038, 'emissive_rune');
        draw.point(px, py + 1, pz, 0xb8ff66, 'emissive_rune');
      }
    } else if (isMangyScav) {
      // Patchy mangy bald dorsal scars & stolen brass cellar ring tangled around shoulders
      fillBox(draw, -6, 25, 10, 6, 28, 12, skinPinkGrey);
      fillBox(draw, -2, 14, 15, 2, 16, 17, 0xc8963e);
    }
  });

  // 3. NECK_0 ([0, 20, 15]): Low forward-reaching rodent neck (embedded deep into torso z = 11..21)
  part('neck_0', 'torso', [0, 20, 15], [-7, 13, 6], [7, 27, 23], (draw) => {
    draw.sweep([
        { x: 0, y: 20.0, z: 11.5, rx: 5.4, ryTop: 5.4, ryBot: 5.4 },
        { x: 0, y: 19.8, z: 15.0, rx: 5.2, ryTop: 5.2, ryBot: 5.2 },
        { x: 0, y: 20.0, z: 20.5, rx: 4.8, ryTop: 4.8, ryBot: 4.8 },
      ], coatShader, { capStart: true, capEnd: true });
    const caps = [[ 10, 0.80 ], [ 9, 0.56 ], [ 8, 0.30 ]];
    for (const [cz, sc] of caps) {
      const cr = Math.max(1, 5.2 * sc);
      for (let x = -Math.floor(cr); x <= Math.floor(cr); x++) {
        const dy = cr * Math.sqrt(Math.max(0, 1 - (x / cr) ** 2));
        for (let y = Math.ceil(20 - dy); y <= Math.floor(20 + dy); y++) {
          const c = coatShader(x, y, cz, (y - 20) / cr, x / cr);
          if (c != null) draw.point(x, y, cz, c);
        }
      }
    }
  });

  // 4. HEAD ([0, 20, 20]): Pointed rodent snout, beady eyes ('eye_cornea' + 'eyelid_skin'), pink nose & buck incisors
  partMat('head', 'neck_0', [0, 20, 20], [-6, 13, 15], [6, 28, 36], (draw) => {
    draw.sweep([
        { x: 0, y: 20.2, z: 17.0, rx: 4.8, ryTop: 4.8, ryBot: 4.8 },
        { x: 0, y: 20.5, z: 20.5, rx: 5.0, ryTop: 5.0, ryBot: 5.0 },
        { x: 0, y: 20.2, z: 24.5, rx: 4.2, ryTop: 4.2, ryBot: 4.2 },
        { x: 0, y: 19.5, z: 28.5, rx: 3.0, ryTop: 3.0, ryBot: 3.0 },
        { x: 0, y: 19.0, z: 32.5, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
      ], (x, y, z) => (z >= 32 ? PAL.nosePink : coatMain(x, y, z)));

    // Pink twitching nose tip
    fillBox(draw, -1, 18, 33, 1, 20, 34, PAL.nosePink);

    // Beady side-set rodent eyes ('eye_cornea') framed by 'eyelid_skin' orbital rim (L = -X, R = +X)
    for (const s of [-1, 1]) {
      const ex = s * 4;
      // Orbital rim / eyelid skin
      for (const ez of [24, 25, 26, 27]) {
        draw.point(ex, 24, ez, coatDark(ex, 24, ez), 'eyelid_skin');
        draw.point(ex, 21, ez, coatDark(ex, 21, ez), 'eyelid_skin');
      }
      for (const ey of [22, 23]) {
        draw.point(ex, ey, 24, coatDark(ex, ey, 24), 'eyelid_skin');
        draw.point(ex, ey, 27, coatDark(ex, ey, 27), 'eyelid_skin');
      }
      // Eye cornea + specular glint
      draw.point(ex, 22, 25, isVeteran ? PAL.eyeRed : PAL.eyeDark, 'eye_cornea');
      draw.point(ex, 22, 26, PAL.eyeDark, 'eye_cornea');
      draw.point(ex, 23, 25, PAL.eyeGlint, 'eye_cornea');
      draw.point(ex, 23, 26, PAL.eyeRed, 'eye_cornea');
    }

    // Directly voxel-sculpted mouth & prominent twin yellow-ivory (or venom-dripping) buck incisors
    fillBox(draw, -2, 16, 28, 2, 17, 32, PAL.mawDark);
    const toothDrop = isPlagueGnawer ? 13 : isGnawfang ? 13 : 15;
    fillBox(draw, -1, toothDrop, 32, -1, 17, 33, (x, y) => (isPlagueGnawer && y <= 14 ? 0x94ff3b : y === toothDrop ? PAL.incisorTip : PAL.incisorIvory));
    fillBox(draw, 1, toothDrop, 32, 1, 17, 33, (x, y) => (isPlagueGnawer && y <= 14 ? 0x94ff3b : y === toothDrop ? PAL.incisorTip : PAL.incisorIvory));
    if (isPlagueGnawer) {
      draw.point(-1, toothDrop, 33, 0x94ff3b, 'emissive_rune');
      draw.point(1, toothDrop, 33, 0x94ff3b, 'emissive_rune');
    }
  });

  // 5. LARGE ROUNDED PINK-GREY RODENT EARS (`ear_L`, `ear_R`, strictly mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex0 = s < 0 ? -9 : 4;
    const ex1 = s < 0 ? -4 : 9;
    const earLoX = s < 0 ? -10 : 1;
    const earHiX = s < 0 ? -1 : 10;
    part(`ear_${side}`, 'head', [s * 4, 24, 20], [earLoX, 19, 17], [earHiX, 31, 23], (draw) => {
      // Solid ear-root socket plug embedded deeply inside head cranium to eliminate ear_L / ear_R gaps
      draw.sweep([
          { x: s * 2.0, y: 22.0, z: 20.5, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
          { x: s * 4.5, y: 24.5, z: 20.0, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
        ], coatMain);
      for (let x = ex0; x <= ex1; x++) {
        for (let y = 23; y <= 29; y++) {
          const cx = s * 6.5;
          const cy = 26.0;
          const d = Math.hypot((x - cx) / 2.8, (y - cy) / 3.2);
          if (d > 1.05) continue;
          // Gnawfang battle notch on left ear top rim
          if (isGnawfang && s < 0 && y >= 28 && x <= -7) continue;
          draw.point(x, y, 20, d > 0.72 ? skinPinkGrey(x, y, 20) : skinEarInner(x, y, 20));
          draw.point(x, y, 19, skinPinkGrey(x, y, 19));
        }
      }
    });
  }

  // 6. LONG HAIRLESS RINGED PINK-GREY RAT TAIL (`tail_0..tail_2`)
  part('tail_0', 'pelvis', [0, 18, -19], [-4, 10, -33], [4, 22, -15], (draw) => {
    draw.sweep([
        { x: 0, y: 18.2, z: -16.5, rx: 2.6, ryTop: 2.6, ryBot: 2.6 },
        { x: 0, y: 17.5, z: -19.0, rx: 2.4, ryTop: 2.4, ryBot: 2.4 },
        { x: 0, y: 15.5, z: -25.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
        { x: 0, y: 13.0, z: -31.0, rx: 1.7, ryTop: 1.7, ryBot: 1.7 },
      ], (x, y, z) => (Math.abs(z) % 3 === 0 ? skinTailRing(x, y, z) : skinPinkGrey(x, y, z)));
  });

  part('tail_1', 'tail_0', [0, 13, -31], [-3, 5, -46], [3, 17, -27], (draw) => {
    draw.sweep([
        { x: 0, y: 13.8, z: -28.5, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
        { x: 0, y: 13.0, z: -31.0, rx: 1.6, ryTop: 1.6, ryBot: 1.6 },
        { x: 0, y: 10.0, z: -37.5, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
        { x: 0, y: 7.2, z: -44.0, rx: 1.2, ryTop: 1.2, ryBot: 1.2 },
      ], (x, y, z) => (Math.abs(z) % 3 === 0 ? skinTailRing(x, y, z) : skinPinkGrey(x, y, z)));
  });

  part('tail_2', 'tail_1', [0, 7, -44], [-3, 2, -59], [3, 11, -40], (draw) => {
    draw.sweep([
        { x: 0, y: 8.2, z: -41.5, rx: 1.3, ryTop: 1.3, ryBot: 1.3 },
        { x: 0, y: 7.2, z: -44.0, rx: 1.2, ryTop: 1.2, ryBot: 1.2 },
        { x: 0, y: 4.8, z: -50.5, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
        { x: 0, y: 3.2, z: -57.0, rx: 0.85, ryTop: 0.85, ryBot: 0.85 },
      ], (x, y, z) => (Math.abs(z) % 3 === 0 ? skinTailRing(x, y, z) : skinPinkGrey(x, y, z)));
  });

  // 7. SHORT AGILE FRONT RODENT LEGS & PINK-GREY CLAWED PAWS FLUSH AT y = 0 (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const fx = s * 6;
    const fLoX = s < 0 ? -11 : 1;
    const fHiX = s < 0 ? -1 : 11;

    part(`front_${side}_upper`, 'torso', [fx, 17, 10], [fLoX, 8, 5], [fHiX, 25, 15], (draw) => {
      draw.sweep([
          { x: s * 3.5, y: 20.5, z: 10.0, rx: 3.8, ryTop: 3.8, ryBot: 3.8 },
          { x: fx, y: 17.5, z: 10.0, rx: 3.5, ryTop: 3.5, ryBot: 3.5 },
          { x: fx, y: 11.5, z: 10.5, rx: 2.7, ryTop: 2.7, ryBot: 2.7 },
        ], coatMain);
    });

    part(`front_${side}_lower`, `front_${side}_upper`, [fx, 11, 11], [fx - 4, 3, 6], [fx + 4, 16, 15], (draw) => {
      draw.sweep([
          { x: fx, y: 13.5, z: 10.5, rx: 2.6, ryTop: 2.6, ryBot: 2.6 },
          { x: fx, y: 11.5, z: 10.5, rx: 2.4, ryTop: 2.4, ryBot: 2.4 },
          { x: fx, y: 5.0, z: 11.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
        ], (x, y, z) => (y <= 7 ? skinPinkGrey(x, y, z) : coatMain(x, y, z)));
    });

    // Short clawed pink-grey rodent forepaw grounded flat at y = 0 (2-vox thick sole for LOD1)
    part(`front_${side}_foot`, `front_${side}_lower`, [fx, 5, 11], [fx - 4, 0, 8], [fx + 4, 7, 17], (draw) => {
      const ix = Math.round(fx);
      fillBox(draw, ix - 2, 0, 9, ix + 2, 4, 13, skinPinkGrey);
      for (const dx of [-2, 0, 2]) {
        fillBox(draw, ix + dx, 0, 13, ix + dx, 1, 15, skinPinkGrey);
        draw.point(ix + dx, 0, 16, PAL.clawPale);
      }
    });
  }

  // 8. HUNCHED HIND RODENT LEGS & ELONGATED CLAWED HIND FEET FLUSH AT y = 0 (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 7;
    const hLoX = s < 0 ? -13 : 1;
    const hHiX = s < 0 ? -1 : 13;

    part(`hind_${side}_upper`, 'pelvis', [hx, 18, -10], [hLoX, 8, -17], [hHiX, 27, -3], (draw) => {
      draw.sweep([
          { x: s * 4.0, y: 22.0, z: -10.0, rx: 4.8, ryTop: 4.8, ryBot: 4.8 },
          { x: hx, y: 19.0, z: -10.0, rx: 4.6, ryTop: 4.6, ryBot: 4.6 },
          { x: hx, y: 12.0, z: -12.0, rx: 3.2, ryTop: 3.2, ryBot: 3.2 },
        ], coatMain);
    });

    part(`hind_${side}_lower`, `hind_${side}_upper`, [hx, 12, -12], [hx - 4, 3, -17], [hx + 4, 17, -7], (draw) => {
      draw.sweep([
          { x: hx, y: 14.5, z: -12.0, rx: 2.9, ryTop: 2.9, ryBot: 2.9 },
          { x: hx, y: 12.0, z: -12.0, rx: 2.7, ryTop: 2.7, ryBot: 2.7 },
          { x: hx, y: 5.0, z: -13.0, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
        ], (x, y, z) => (y <= 7 ? skinPinkGrey(x, y, z) : coatMain(x, y, z)));
    });

    // Elongated rodent hind foot grounded flat at y = 0 (2-vox thick sole for LOD1 stability)
    part(`hind_${side}_foot`, `hind_${side}_lower`, [hx, 5, -13], [hx - 4, 0, -16], [hx + 4, 7, -5], (draw) => {
      const ix = Math.round(hx);
      fillBox(draw, ix - 2, 0, -15, ix + 2, 3, -9, skinPinkGrey);
      for (const dx of [-2, 0, 2]) {
        fillBox(draw, ix + dx, 0, -9, ix + dx, 1, -7, skinPinkGrey);
        draw.point(ix + dx, 0, -6, PAL.clawPale);
      }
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
  const handle = buildGiantRatBaseRig(resolvedId, resolvedCtx);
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
  min: Object.freeze({ x: -0.20, y: 0, z: -0.94 }),
  max: Object.freeze({ x: 0.20, y: 0.56, z: 0.56 }),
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
  makeSocket('head', 'head', 0.0, 0.08, 0.14),
  makeSocket('mouth', 'head', 0.0, -0.02, 0.22),
  makeSocket('back', 'torso', 0.0, 0.18, 0.0),
]);

const GIANT_RAT_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '巨鼠',
  nameEn: 'Giant Rat',
  lore: '出没于洞窟、地牢、废墟与城镇暗渠的猎犬体型灰毛啮齿兽，尖吻配外露门齿、圆大粉灰耳、拱背粗灰褐毛皮，拖着细长无毛环纹粉灰鼠尾。',
  tags: ['fauna', 'creature', 'creature_family', 'giant_rat', 'quadruped', 'cavern', 'dungeon', 'ruin', 'town_village'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'quadruped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 2,
    maxHp: 24,
    ac: 12,
    speed: 9.4,
    abilities: { STR: 9, DEX: 15, CON: 11, INT: 3, WIS: 10, CHA: 4 },
    actions: ['gnaw_bite', 'scurry_lunge', 'claw_scratch'],
    xpReward: 110,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildGiantRatBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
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
  name: '巨鼠',
  nameEn: 'Giant Rat',
  lore: '出没于洞窟、地牢、废墟与城镇暗渠的猎犬体型灰毛啮齿兽，尖吻配外露门齿、圆大粉灰耳、拱背粗灰褐毛皮，拖着细长无毛环纹粉灰鼠尾。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'giant_rat',
    'quadruped',
    'cavern',
    'dungeon',
    'ruin',
    'town_village',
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
    declaredPrimitives: 22,
    maxVertices: 80000,
    declaredVertices: 36000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['fur', 'skin_living', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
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
    azimuthDeg: 35,
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.78, nightGlow: 0.38, moodTint: 'crimson_bead' }),
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'giant_rat',
    eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.78, nightGlow: 0.38, moodTint: 'crimson_bead' }),
    intelligenceTier: 'Low',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 2,
    maxHp: 24,
    ac: 12,
    speed: 9.4,
    abilities: Object.freeze({ STR: 9, DEX: 15, CON: 11, INT: 3, WIS: 10, CHA: 4 }),
    actions: Object.freeze(['gnaw_bite', 'scurry_lunge', 'claw_scratch']),
    xpReward: 110,
  }),
  polymorphicInstance: GIANT_RAT_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
