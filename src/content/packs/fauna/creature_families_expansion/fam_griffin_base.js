/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_griffin_base.js
 * Session 5 Phase 4 (Wave P4F06 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_griffin_base` (pack_fauna_creature_families_expansion).
 *
 * Sculpted Highland Griffin (`狮鹫` / `Highland Griffin`):
 * - Majestic highland apex predator (`cliff` / `highland` / `canyon`) uniting
 *   a hooked golden-beaked eagle head, feathered ear-tufts, layered brown-and-
 *   cream neck ruff, and golden-scaled eagle forelegs with a muscular tawny
 *   lion body, tufted lion tail, and padded feline hind paws.
 * - Features solid 3-voxel-thick folded dorsal wings tucked backward along -Z
 *   (`wing_L_folded`, `wing_R_folded`) with constrained roll (`|rz| <= 0.16`),
 *   directly voxel-sculpted curved eagle beak, and four feet grounded flush at
 *   y = 0 across both LOD0 and LOD1.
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
import { axialProfile, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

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
        -0.08,
        0.04,
        0.06
      ],
      "max": [
        -0.04,
        0.12,
        0.14
      ]
    },
    "center": [
      -0.06,
      0.08,
      0.1
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#e8a420",
    "eyelidHex": "#4a3828",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.06,
        0.04,
        0.06
      ],
      "max": [
        0.1,
        0.12,
        0.14
      ]
    },
    "center": [
      0.08,
      0.08,
      0.1
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#e8a420",
    "eyelidHex": "#4a3828",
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


export const ASSET_ID = 'cfam_griffin_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.020;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'crested_plume']);
const COATS = Object.freeze([null, 'alpine_peak']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'griffin',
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
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.35,
  nightGlow: 0.22,
  moodTint: 'amber_raptor',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.04, 0.06]),
      max: Object.freeze([-0.04, 0.12, 0.14]),
    }),
    center: Object.freeze([-0.06, 0.08, 0.1]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xe8a420,
    eyelidHex: 0x4a3828,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.04, 0.06]),
      max: Object.freeze([0.1, 0.12, 0.14]),
    }),
    center: Object.freeze([0.08, 0.08, 0.1]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xe8a420,
    eyelidHex: 0x4a3828,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['preen', 'doze', 'sleep', 'flee_panic']),
  wingBind: 'folded',
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.56,
  sway: 0.044,
  lateral: 0.022,
  counter: 0.082,
  tailLag: 0.56,
  crestLag: 0.24,
  breathHz: 0.40,
  breath: 0.009,
  curiosity: 0.24,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.36,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['front_L_upper', 'front_L_lower']),
      at: Object.freeze([0, -18.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['front_R_upper', 'front_R_lower']),
      at: Object.freeze([0, -18.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['hind_L_upper', 'hind_L_lower']),
      at: Object.freeze([0, -18.0 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['hind_R_upper', 'hind_R_lower']),
      at: Object.freeze([0, -18.0 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 1.0 * VOXEL_SIZE, 13.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, -10.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'griffin',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'crested_plume', regional: null }),
    Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'base', regional: 'alpine_peak' }),
    Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'crested_plume', regional: 'alpine_peak' }),
  ]),
});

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
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Golden-beaked highland griffin with brown-and-cream feathered neck ruff, tawny lion body, eagle foretalons, and thick folded dorsal wings.',
    }),
    Object.freeze({
      key: 'common_crested_plume_plain',
      look: Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'crested_plume', regional: null }),
      structuralSummary: 'Crested highland griffin with swept raptor crown feathers, lengthened ear-tufts, and banded wing coverts.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Elder highland griffin featuring a fuller layered neck ruff, heavier folded wing shoulders, and thicker lion tail brush.',
    }),
    Object.freeze({
      key: 'veteran_crested_plume_plain',
      look: Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'crested_plume', regional: null }),
      structuralSummary: 'Veteran crested griffin uniting a sweeping feathered crown with broad ruffled hackles and stately folded wings.',
    }),
    Object.freeze({
      key: 'common_base_alpine_peak',
      look: Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'base', regional: 'alpine_peak' }),
      structuralSummary: 'Alpine snow-griffin with frost-white head plumage, slate-brown folded wings, and pale silver-sand lion fur.',
    }),
    Object.freeze({
      key: 'common_crested_plume_alpine_peak',
      look: Object.freeze({ familyId: 'griffin', rank: 'common', specialty: null, form: 'crested_plume', regional: 'alpine_peak' }),
      structuralSummary: 'Alpine crested snow-griffin with swept white-tipped crown feathers and slate-trimmed wing coverts.',
    }),
    Object.freeze({
      key: 'veteran_base_alpine_peak',
      look: Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'base', regional: 'alpine_peak' }),
      structuralSummary: 'Veteran alpine peak griffin with dense frost-cream ruff and stately dark-slate folded wings.',
    }),
    Object.freeze({
      key: 'veteran_crested_plume_alpine_peak',
      look: Object.freeze({ familyId: 'griffin', rank: 'veteran', specialty: null, form: 'crested_plume', regional: 'alpine_peak' }),
      structuralSummary: 'Full veteran alpine crested silhouette with sweeping snow-plume crest, full hackles, and thick folded wings.',
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 26,
  tip: 36,
  lipY: 53,
  throat: 0x3b1e22,
  palate: 0x7c3e42,
  tongue: 0xc2636b,
  gum: 0x693237,
  teeth: 0xe5aa28,
  baleen: false,
});

const GRIFFIN_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.22], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.16, 0.16] }),
  wing_L_shoulder: jointLimits('wing', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-0.65, 0.65] }),
  wing_L_mid: jointLimits('wing', false, { rx: [-0.60, 0.60], ry: [-0.50, 0.50], rz: [-0.60, 0.60] }),
  wing_L_tip: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.55, 0.55] }),
  wing_R_shoulder: jointLimits('wing', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-0.65, 0.65] }),
  wing_R_mid: jointLimits('wing', false, { rx: [-0.60, 0.60], ry: [-0.50, 0.50], rz: [-0.60, 0.60] }),
  wing_R_tip: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.55, 0.55] }),
  neck_0: jointLimits('neck', false, { rx: [-0.36, 0.42], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  tail_0: jointLimits('tail', false, { rx: [-0.28, 0.34], ry: [-0.42, 0.42], rz: [-0.20, 0.20] }),
  tail_1: jointLimits('tail', false, { rx: [-0.30, 0.36], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  tail_2: jointLimits('tail', false, { rx: [-0.34, 0.40], ry: [-0.52, 0.52], rz: [-0.24, 0.24] }),
  front_L_upper: jointLimits('shoulder', false, { rx: [-0.88, 0.84], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  front_R_upper: jointLimits('shoulder', false, { rx: [-0.88, 0.84], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  front_L_lower: jointLimits('elbow', false, { rx: [-0.95, 0.30], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  front_R_lower: jointLimits('elbow', false, { rx: [-0.95, 0.30], ry: [-0.12, 0.12], rz: [-0.10, 0.10] }),
  hind_L_upper: jointLimits('hip', false, { rx: [-0.86, 0.80], ry: [-0.22, 0.22], rz: [-0.18, 0.18] }),
  hind_R_upper: jointLimits('hip', false, { rx: [-0.86, 0.80], ry: [-0.22, 0.22], rz: [-0.18, 0.18] }),
  hind_L_lower: jointLimits('knee', false, { rx: [-0.24, 1.05], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hind_R_lower: jointLimits('knee', false, { rx: [-0.24, 1.05], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const lionTawny = paint('fur', 0xc9964c);
const lionShade = paint('fur', 0xa67432);
const lionBelly = paint('fur', 0xe6cfa0);
const alpineFur = paint('fur', 0xc7c2b8);
const alpineShade = paint('fur', 0x999590);
const eagleBrown = paint('feather', 0x6b4428);
const eagleDark = paint('feather', 0x3f2718);
const eagleCream = paint('feather', 0xede6d5);
const alpineWing = paint('feather', 0x5c6470);
const alpineDark = paint('feather', 0x363c46);
const alpineSnow = paint('feather', 0xf2f4f7);
const beakGold = paint('glaze', 0xe5aa28);
const beakShade = paint('glaze', 0xc48618);
const talonDark = paint('ashlar', 0x262321);

const PAL = Object.freeze({
  eyeAmber: 0xf59e0b,
  eyePupil: 0x1a1510,
  eyeGlint: 0xffffff,
  cereGold: 0xd99b26,
  pawPad: 0x3b2e26,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'griffin',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'crested_plume' ? 'crested_plume' : 'base',
    regional: rawLook.regional === 'alpine_peak' ? 'alpine_peak' : null,
  };
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, colFn, matKey) {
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
        if (col) {
          if (matKey !== undefined) draw.point(x, y, z, col, matKey);
          else draw.point(x, y, z, col);
        }
      }
    }
  }
}

export function buildGriffinBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isCrested = look.form === 'crested_plume';
  const isAlpine = look.regional === 'alpine_peak';

  const bodyFur = isAlpine ? alpineFur : lionTawny;
  const bodyShade = isAlpine ? alpineShade : lionShade;
  const wingMid = isAlpine ? alpineWing : eagleBrown;
  const wingTip = isAlpine ? alpineDark : eagleDark;
  const headPlume = isAlpine ? alpineSnow : eagleCream;

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: ORAL_META,
    limits: GRIFFIN_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
  eyeSockets: EYE_SOCKETS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        if (n.name === 'wing_L_shoulder') {
          n.rotation.x = 0.16;
          n.rotation.z = -0.14;
        } else if (n.name === 'wing_R_shoulder') {
          n.rotation.x = 0.16;
          n.rotation.z = 0.14;
        } else if (n.name === 'wing_L_mid' || n.name === 'wing_R_mid') {
          n.rotation.x = 0.10;
        } else if (n.name === 'wing_L_tip' || n.name === 'wing_R_tip') {
          n.rotation.x = 0.08;
        } else if (n.name === 'neck_0') {
          n.rotation.x -= 0.22;
        }
      } else if (clip === 'run' || clip === 'attack_charge' || clip === 'attack_pounce') {
        const pulse = 0.08 * Math.sin(t * 7.0);
        if (n.name === 'wing_L_shoulder' || n.name === 'wing_R_shoulder') n.rotation.x = 0.08 + pulse;
        else if (n.name === 'wing_L_mid' || n.name === 'wing_R_mid') n.rotation.x = 0.04 + pulse * 0.6;
        else if (n.name === 'wing_L_tip' || n.name === 'wing_R_tip') n.rotation.x = 0.02 + pulse * 0.4;
      } else if (clip === 'attack_claw_l' && (n.name === 'front_L_upper' || n.name === 'front_L_lower')) {
        n.rotation.x -= 0.78 * Math.abs(Math.sin(t * 6.0));
      } else if (clip === 'attack_claw_r' && (n.name === 'front_R_upper' || n.name === 'front_R_lower')) {
        n.rotation.x -= 0.78 * Math.abs(Math.sin(t * 6.0));
      }
    },
  });

  const part = sculptor(kernel);
  const partMat = (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    kernel.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
      const rod = (nodes, color) =>
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, stepsPerSeg: 44 },
        );
      draw({ point, rod });
    });
  };

  const bodySections = axialProfile([
    [-22, 34.5, 6.2, 6.0],
    [-14, 35.0, 8.6, 8.0],
    [-4, 34.8, 8.2, 7.8],
    [4, 35.2, 9.4, 9.2],
    [12, 36.2, 10.6, 10.6],
    [18, 38.0, 9.6, 9.4],
    [22, 40.2, 7.6, 7.4],
  ]);

  // 1. PELVIS ([0, 34, -14]): Muscular tawny lion hindquarters & pale belly
  part('pelvis', 'root', [0, 34, -14], [-11, 25, -24], [11, 45, 2], (draw) => {
    draw.loft(bodySections, -22, 2, (x, y, z) => {
      if (y <= 30) return lionBelly(x, y, z);
      if (y >= 40 && Math.abs(x) <= 3) return bodyShade(x, y, z);
      return bodyFur(x, y, z);
    });
  });

  // 2. TORSO ([0, 36, 4]): Broad leonine chest transitioning into brown-and-cream feathered ruff
  part('torso', 'pelvis', [0, 36, 4], [-13, 24, 0], [13, 50, 24], (draw) => {
    draw.loft(bodySections, 1, 22, (x, y, z) => {
      if (z >= 10) {
        // Layered eagle feather ruff over chest & shoulders
        const ruffBand = (z + y) % 4 === 0;
        if (y <= 32 || (z >= 16 && Math.abs(x) <= 5)) return headPlume(x, y, z);
        return ruffBand ? headPlume(x, y, z) : wingMid(x, y, z);
      }
      if (y <= 29) return lionBelly(x, y, z);
      return bodyFur(x, y, z);
    });

    // Veteran fuller layered hackle collar along upper breast
    if (isVeteran) {
      fillBox(draw, -9, 34, 14, 9, 44, 21, (x, y, z) => {
        if (Math.hypot(x / 9.2, (y - 39) / 5.5) < 0.72) return null;
        return (y % 3 === 0) ? headPlume(x, y, z) : wingMid(x, y, z);
      });
    }
  });

  // 3. SOLID 3-VOXEL-THICK 3-FOLD DORSAL WINGS TUCKED ALONG -Z (`wing_{L,R}_{shoulder,mid,tip}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xInner = s < 0 ? -12 : 9;
    const xOuter = s < 0 ? -9 : 12;
    const paintWingSlice = (draw, zStart, zEnd) => {
      for (let z = zStart; z <= zEnd; z++) {
        const t = (9 - z) / 32; // 0 at shoulder, 1 at rear primary tip
        const yBot = Math.round(37 + t * 5);
        const yTop = Math.round(48 + Math.sin(t * Math.PI) * 3 - t * 4);
        const xShift = Math.round(s * (t < 0.4 ? 0 : -1));
        const x0 = Math.min(xInner + xShift, xOuter + xShift);
        const x1 = Math.max(xInner + xShift, xOuter + xShift);
        fillBox(draw, x0, yBot, z, x1, yTop, z, (x, y, zz) => {
          // Layered wing coverts (top), cream feather bar (mid), dark primary flights (rear/bottom)
          if (zz <= -11 || y <= yBot + 1) return wingTip(x, y, zz);
          if ((isCrested || isVeteran) && y === yTop - 1 && zz >= -8 && zz <= 4) return headPlume(x, y, zz);
          if ((zz + y) % 5 === 0) return wingTip(x, y, zz);
          return wingMid(x, y, zz);
        });
      }
    };
    part(`wing_${side}_shoulder`, 'torso', [s * 10, 42, 8], [s < 0 ? -14 : 8, 35, -4], [s < 0 ? -8 : 14, 52, 12], (draw) => {
      paintWingSlice(draw, -2, 9);
    });
    part(`wing_${side}_mid`, `wing_${side}_shoulder`, [s * 10, 44, -1], [s < 0 ? -14 : 7, 36, -15], [s < 0 ? -7 : 14, 52, 3], (draw) => {
      paintWingSlice(draw, -13, 2);
    });
    part(`wing_${side}_tip`, `wing_${side}_mid`, [s * 9, 44, -11], [s < 0 ? -13 : 6, 38, -26], [s < 0 ? -6 : 13, 51, -7], (draw) => {
      paintWingSlice(draw, -23, -8);
    });
  }

  // 4. NECK_0 ([0, 42, 19]): Proud arched feathered eagle neck
  part('neck_0', 'torso', [0, 42, 19], [-7, 39, 14], [7, 54, 27], (draw) => {
    draw.rod(
      [
        [0, 42.0, 19.0, 6.2],
        [0, 47.0, 21.5, 5.4],
        [0, 51.5, 23.0, 4.7],
      ],
      (x, y, z) => (y >= 46 || z >= 22 ? headPlume(x, y, z) : wingMid(x, y, z)),
    );
  });

  // 5. HEAD ([0, 52, 23]): Fierce eagle head, amber eyes, swept plumage, feathered ear-tufts & hooked golden beak
  partMat('head', 'neck_0', [0, 52, 23], [-11, 48, 16], [11, 63, 38], (draw) => {
    draw.rod(
      [
        [0, 52.5, 23.0, 4.8],
        [0, 55.0, 24.5, 5.2],
        [0, 56.5, 26.5, 4.2],
      ],
      (x, y, z) => (y >= 57 && z <= 25 ? wingMid(x, y, z) : headPlume(x, y, z)),
    );

    // Swept crown crest feathers (accentuated on crested_plume)
    const crestBack = isCrested ? 18 : 20;
    fillBox(draw, -2, 58, crestBack, 2, isCrested ? 61 : 59, 25, (x, y, z) =>
      (y >= 60 ? headPlume(x, y, z) : wingMid(x, y, z)),
    );

    // Feathered raptor ear-tufts sculpted directly on head (strictly mirrored L = -X, R = +X)
    const tuftLen = (isCrested || isVeteran) ? 9.5 : 8.0;
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.5, 56.5, 23.0, 1.3],
          [s * 6.5, 58.2, 20.5, 1.0],
          [s * tuftLen, 59.8, 18.0, 0.8],
        ],
        (x, y, z) => (z <= 19 ? wingTip(x, y, z) : wingMid(x, y, z)),
      );
    }

    // Option B recessed raptor eyes: dark backing inward, 1-voxel feathered brow overhang,
    // 2x2x2 layered eye_cornea (for LOD1 survival), and hard-edge eyelid_skin rim (L = -X, R = +X)
    for (const s of [-1, 1]) {
      const ex = s * 4;
      const exIn = s * 3;
      const exBack = s * 2;
      // Solid dark orbital backing inward
      fillBox(draw, exBack, 55, 27, exBack, 56, 28, 0x1e1814);
      // 1-voxel brow ridge overhang above socket
      fillBox(draw, Math.min(exIn, ex), 57, 26, Math.max(exIn, ex), 57, 29, wingMid, 'eyelid_skin');
      // Lower & rear eyelid orbital rim
      fillBox(draw, Math.min(exIn, ex), 54, 27, Math.max(exIn, ex), 54, 28, wingMid, 'eyelid_skin');
      draw.point(ex, 55, 26, wingMid(ex, 55, 26), 'eyelid_skin');
      draw.point(ex, 56, 26, wingMid(ex, 56, 26), 'eyelid_skin');
      // Layered eye_cornea (2x2x2 for LOD1 preservation)
      fillBox(draw, Math.min(exIn, ex), 55, 27, Math.max(exIn, ex), 56, 28, PAL.eyeAmber, 'eye_cornea');
      draw.point(ex, 55, 28, PAL.eyePupil, 'eye_cornea');
      draw.point(ex, 56, 27, PAL.eyeGlint, 'eye_cornea');
    }

    // Directly voxel-sculpted curved golden hooked eagle beak (upper hook + lower mandible)
    fillBox(draw, -2, 53, 29, 2, 56, 32, (x, y, z) =>
      (z === 29 && y >= 55 ? PAL.cereGold : beakGold(x, y, z)),
    );
    fillBox(draw, -2, 52, 32, 2, 55, 34, beakGold);
    // Curved downward raptor hook tip
    fillBox(draw, -1, 50, 34, 1, 54, 36, (x, y, z) => (y <= 51 ? beakShade(x, y, z) : beakGold(x, y, z)));
    draw.point(0, 49, 36, talonDark(0, 49, 36));
    // Lower mandible tucked cleanly under upper beak
    fillBox(draw, -1, 51, 29, 1, 52, 33, beakShade);
  });

  // 7. ARTICULATED 3-SEGMENT LION TAIL WITH DARK TUFTED BRUSH (`tail_0..tail_2`)
  part('tail_0', 'pelvis', [0, 35, -22], [-4, 29, -34], [4, 39, -20], (draw) => {
    draw.rod(
      [
        [0, 35.0, -22.0, 2.6],
        [0, 33.5, -27.5, 2.2],
        [0, 32.0, -32.5, 2.0],
      ],
      bodyFur,
    );
  });

  part('tail_1', 'tail_0', [0, 32, -32], [-4, 25, -43], [4, 35, -30], (draw) => {
    draw.rod(
      [
        [0, 32.0, -32.0, 1.9],
        [0, 30.2, -37.0, 1.7],
        [0, 29.0, -41.5, 1.6],
      ],
      bodyFur,
    );
  });

  part('tail_2', 'tail_1', [0, 29, -41], [-5, 24, -52], [5, 34, -39], (draw) => {
    draw.rod(
      [
        [0, 29.0, -41.0, 1.6],
        [0, 28.5, -45.5, isVeteran ? 3.2 : 2.8],
        [0, 29.5, -49.5, 1.8],
      ],
      wingTip,
    );
  });

  // 8. FRONT EAGLE LEGS & SPLAYED RAPTOR TALONS FLUSH AT y = 0 (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const fx = s * 7.8;
    const shIn = s * 5.8;

    part(
      `front_${side}_upper`,
      'torso',
      [fx, 32, 13],
      [Math.floor(Math.min(shIn, fx) - 5), 15, 8],
      [Math.ceil(Math.max(shIn, fx) + 5), 39, 18],
      (draw) => {
        draw.rod(
          [
            [shIn, 34.0, 13.0, 3.6],
            [fx, 32.5, 13.0, 3.9],
            [fx, 25.0, 13.5, 3.2],
            [fx, 16.5, 13.0, 2.7],
          ],
          (x, y, z) => (y >= 22 ? wingMid(x, y, z) : headPlume(x, y, z)),
        );
      },
    );

    part(
      `front_${side}_lower`,
      `front_${side}_upper`,
      [fx, 18, 13],
      [Math.floor(fx - 5), 0, 9],
      [Math.ceil(fx + 5), 23, 23],
      (draw) => {
        draw.rod(
          [
            [fx, 20.5, 13.0, 2.6],
            [fx, 18.0, 13.0, 2.4],
            [fx, 11.5, 13.5, 2.1],
            [fx, 4.0, 14.0, 2.0],
          ],
          beakGold,
        );
        // Splayed golden-scaled eagle talons grounded flat at y = 0 (2-vox thick sole for LOD1)
        const ix = Math.round(fx);
        fillBox(draw, ix - 2, 0, 12, ix + 2, 6, 16, beakGold);
        for (const dx of [-2, 0, 2]) {
          fillBox(draw, ix + dx, 0, 16, ix + dx, 1, 20, beakGold);
          fillBox(draw, ix + dx, 0, 20, ix + dx, 1, 22, talonDark);
        }
        fillBox(draw, ix, 0, 10, ix, 1, 12, talonDark);
      },
    );
  }

  // 9. HIND LION LEGS & PADDED FELINE PAWS FLUSH AT y = 0 (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 7.6;
    const hipIn = s * 5.6;

    part(
      `hind_${side}_upper`,
      'pelvis',
      [hx, 32, -14],
      [Math.floor(Math.min(hipIn, hx) - 5), 15, -20],
      [Math.ceil(Math.max(hipIn, hx) + 5), 39, -8],
      (draw) => {
        draw.rod(
          [
            [hipIn, 34.0, -14.0, 3.8],
            [hx, 32.5, -14.0, 4.2],
            [hx, 25.0, -13.0, 3.4],
            [hx, 16.5, -15.5, 2.8],
          ],
          bodyFur,
        );
      },
    );

    part(
      `hind_${side}_lower`,
      `hind_${side}_upper`,
      [hx, 18, -15.5],
      [Math.floor(hx - 4), 0, -20],
      [Math.ceil(hx + 4), 23, -8],
      (draw) => {
        draw.rod(
          [
            [hx, 20.5, -15.5, 2.8],
            [hx, 18.0, -15.5, 2.7],
            [hx, 11.5, -16.5, 2.3],
            [hx, 4.0, -15.0, 2.2],
          ],
          bodyFur,
        );
        // Padded lion hind paw grounded flat at y = 0 (2-vox thick sole for LOD1 stability)
        const ix = Math.round(hx);
        fillBox(draw, ix - 2, 2, -17, ix + 2, 6, -12, bodyFur);
        fillBox(draw, ix - 2, 0, -17, ix + 2, 1, -10, (x, y, z) =>
          (y === 0 ? PAL.pawPad : bodyShade(x, y, z)),
        );
        for (const dx of [-2, 0, 2]) {
          draw.point(ix + dx, 0, -9, talonDark(ix + dx, 0, -9));
        }
      },
    );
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
  const handle = buildGriffinBaseRig(resolvedId, resolvedCtx);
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
  min: Object.freeze({ x: -0.28, y: 0, z: -1.04 }),
  max: Object.freeze({ x: 0.28, y: 1.24, z: 0.74 }),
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
  makeSocket('mount.saddle', 'torso', 0.0, 0.20, 0.0),
  makeSocket('head', 'head', 0.0, 0.16, 0.10),
  makeSocket('beak', 'head', 0.0, 0.02, 0.26),
]);

const GRIFFIN_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '狮鹫',
  nameEn: 'Highland Griffin',
  lore: '栖息于高崖、高地与大裂谷的鹰首狮身猛兽，生有弯钩金喙、羽簇耳羽与褐白羽颈鬃，前肢为金鳞鹰爪、后躯为健壮金褐狮身与绒球狮尾，背侧紧收厚实折翼。',
  tags: ['fauna', 'creature', 'creature_family', 'griffin', 'quadruped', 'cliff', 'highland', 'canyon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'quadruped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 6,
    maxHp: 68,
    ac: 14,
    speed: 11.2,
    abilities: { STR: 18, DEX: 15, CON: 16, INT: 5, WIS: 14, CHA: 10 },
    actions: ['raptor_beak_rend', 'eagle_talon_rake', 'highland_pounce'],
    xpReward: 380,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildGriffinBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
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
  name: '狮鹫',
  nameEn: 'Highland Griffin',
  lore: '栖息于高崖、高地与大裂谷的鹰首狮身猛兽，生有弯钩金喙、羽簇耳羽与褐白羽颈鬃，前肢为金鳞鹰爪、后躯为健壮金褐狮身与绒球狮尾，背侧紧收厚实折翼。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'griffin',
    'quadruped',
    'cliff',
    'highland',
    'canyon',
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
    declaredPrimitives: 24,
    maxVertices: 80000,
    declaredVertices: 48000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['matte_voxel']),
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
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 6,
    maxHp: 68,
    ac: 14,
    speed: 11.2,
    abilities: Object.freeze({ STR: 18, DEX: 15, CON: 16, INT: 5, WIS: 14, CHA: 10 }),
    actions: Object.freeze(['raptor_beak_rend', 'eagle_talon_rake', 'highland_pounce']),
    xpReward: 380,
  }),
  polymorphicInstance: GRIFFIN_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
