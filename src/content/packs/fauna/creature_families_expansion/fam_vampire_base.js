/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_vampire_base.js
 * Session 5 Phase 4 (Wave P4F03 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_vampire_base` (pack_fauna_creature_families_expansion).
 *
 * Sculpted Vampire Nightthrall (`吸血鬼夜行眷族` / `Vampire Nightthrall`):
 * - Slender pale aristocratic humanoid (`crypt` / `ruin` / `cliff` / `town_village`)
 *   with pointed ears, glowing crimson eyes, swept-back raven hair, and directly
 *   voxel-sculpted fanged mouth.
 * - Tailored dark-crimson high-collared noble coat with silver-buckled waist
 *   sash, articulated 2-segment midnight-black crimson-lined cloak (`cloak_0`,
 *   `cloak_1`), pale clawed hands, and dark leather boots grounded flush at
 *   y = 0 across both LOD0 and LOD1.
 * - Strictly mirrored `L = -X, R = +X`, wired with `JointConstraints`
 *   (`jointLimits`) and `MOTION_FIT` (`preset: 'humanoid'`).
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
  clade: "humanoid",
  archetype: "agile_biped",
  intelligenceTier: "High",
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
      eyelidHex: "#382a34",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#ff8466",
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
        -0.072,
        0.108,
        0.072
      ],
      "max": [
        -0.018,
        0.144,
        0.09
      ]
    },
    "center": [
      -0.045,
      0.126,
      0.081
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff8466",
    "eyelidHex": "#19171f",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff8466",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.036,
        0.108,
        0.072
      ],
      "max": [
        0.09,
        0.144,
        0.09
      ]
    },
    "center": [
      0.063,
      0.126,
      0.081
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff8466",
    "eyelidHex": "#19171f",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff8466",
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


export const ASSET_ID = 'cfam_vampire_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.018;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'feral_fangs']);
const COATS = Object.freeze([null, 'ashen_court']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'vampire',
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
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.85,
  nightGlow: 0.55,
  moodTint: 'blood_crimson',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, 0.108, 0.072]),
      max: Object.freeze([-0.018, 0.144, 0.09]),
    }),
    center: Object.freeze([-0.045, 0.126, 0.081]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'VerticalSlit',
    irisHex: '#dc2626',
    eyelidHex: '#19171f',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.036, 0.108, 0.072]),
      max: Object.freeze([0.09, 0.144, 0.09]),
    }),
    center: Object.freeze([0.063, 0.126, 0.081]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'VerticalSlit',
    irisHex: '#dc2626',
    eyelidHex: '#19171f',
    nocturnal: true,
  }),
]);
export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'prowl',
  strideHz: 1.64,
  sway: 0.040,
  lateral: 0.020,
  counter: 0.090,
  tailLag: 0.42,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0,
  curiosity: 0.28,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.32,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -5.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -5.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 1.0 * VOXEL_SIZE, 9.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -15.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -15.0 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'vampire',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'feral_fangs', regional: null }),
    Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'base', regional: 'ashen_court' }),
    Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'feral_fangs', regional: 'ashen_court' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'vampire',
  speciesId: 'vampire',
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
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Pale slender nocturnal vampire in dark-crimson high-collared noble coat, silver-buckled waist sash, and flowing midnight-black cloak.',
    }),
    Object.freeze({
      key: 'common_feral_fangs_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'feral_fangs', regional: null }),
      structuralSummary: 'Pronounced elongated fangs, swept bat-like pointed ears, and lengthened clawed fingers over the nightthrall noble attire.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Silver-embroidered shoulder mantle, taller flared gothic collar, and silver-streaked swept hair.',
    }),
    Object.freeze({
      key: 'veteran_feral_fangs_plain',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'feral_fangs', regional: null }),
      structuralSummary: 'Veteran silver-embroidered high collar paired with pronounced feral fangs and elongated claws.',
    }),
    Object.freeze({
      key: 'common_base_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'base', regional: 'ashen_court' }),
      structuralSummary: 'Crypt-court deep plum-slate doublet and ashen pale complexion on the base vampire frame.',
    }),
    Object.freeze({
      key: 'common_feral_fangs_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'common', specialty: null, form: 'feral_fangs', regional: 'ashen_court' }),
      structuralSummary: 'Ashen crypt-court attire paired with elongated fangs and feral bat-tipped ears.',
    }),
    Object.freeze({
      key: 'veteran_base_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'base', regional: 'ashen_court' }),
      structuralSummary: 'Veteran silver-trimmed plum-slate court mantle with high gothic collar.',
    }),
    Object.freeze({
      key: 'veteran_feral_fangs_ashen_court',
      look: Object.freeze({ familyId: 'vampire', rank: 'veteran', specialty: null, form: 'feral_fangs', regional: 'ashen_court' }),
      structuralSummary: 'Full veteran ashen-court silhouette with silver shoulder trim, high collar, and feral fangs.',
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 4,
  tip: 10,
  lipY: 85,
  throat: 0x2b1018,
  palate: 0x6b1b2b,
  tongue: 0xa83248,
  gum: 0x521522,
  teeth: 0xf4f1ea,
  baleen: false,
});

const VAMPIRE_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.22], ry: [-0.26, 0.26], rz: [-0.16, 0.16] }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.30, 0.30], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', false, { rx: [-0.36, 0.40], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  ear_L: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.16, 0.12] }),
  ear_R: jointLimits('ear', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.12, 0.16] }),
  cloak_0: jointLimits('tail', false, { rx: [-0.18, 0.46], ry: [-0.28, 0.28], rz: [-0.20, 0.20] }),
  cloak_1: jointLimits('tail', false, { rx: [-0.22, 0.52], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.15, 0.90], ry: [-0.45, 0.45], rz: [-0.65, 0.30] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.15, 0.90], ry: [-0.45, 0.45], rz: [-0.30, 0.65] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.25, 0.16], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.25, 0.16], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  leg_L_upper: jointLimits('hip', false, { rx: [-0.84, 0.80], ry: [-0.20, 0.20], rz: [-0.22, 0.16] }),
  leg_R_upper: jointLimits('hip', false, { rx: [-0.84, 0.80], ry: [-0.20, 0.20], rz: [-0.16, 0.22] }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_L_foot: jointLimits('ankle', false, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_R_foot: jointLimits('ankle', false, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const skinPale = paint('plaster', 0xdcd7d4);
const skinAsh = paint('plaster', 0xc9c6cc);
const skinShadow = paint('plaster', 0xb5aeb6);
const coatCrimson = paint('silk', 0x6b1420);
const coatCrimsonBright = paint('silk', 0x8c1d2c);
const coatPlum = paint('silk', 0x3f1d38);
const cloakMidnight = paint('silk', 0x1b1922);
const cloakShade = paint('silk', 0x292433);
const silverFiligree = paint('metal', 0xd0d8e2);
const silverDark = paint('metal', 0x8a95a6);
const hairRaven = paint('fur', 0x19171f);
const bootLeather = paint('timber', 0x231e24);
const cravatLace = paint('plaster', 0xece8e2);

const PAL = Object.freeze({
  crimsonEye: 0xe11d48,
  crimsonBright: 0xfb7185,
  eyeGlint: 0xffffff,
  fangIvory: 0xf6f3ec,
  mouthDark: 0x3b101b,
  clawDark: 0x382d34,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'vampire',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'feral_fangs' ? 'feral_fangs' : 'base',
    regional: rawLook.regional === 'ashen_court' ? 'ashen_court' : null,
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

export function buildVampireBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isFeral = look.form === 'feral_fangs';
  const isAshen = look.regional === 'ashen_court';

  const primarySkin = isAshen ? skinAsh : skinPale;
  const primaryCoat = isAshen ? coatPlum : coatCrimson;

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: ORAL_META,
    limits: VAMPIRE_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.72;
          n.rotation.z += n.name === 'arm_L_upper' ? -0.34 : 0.34;
        } else if (n.name === 'cloak_0' || n.name === 'cloak_1') {
          n.rotation.x = 0.28 + 0.08 * Math.sin(t * 5.0);
        }
      } else if (clip === 'run' || clip === 'attack_pounce') {
        if (n.name === 'cloak_0') n.rotation.x = 0.24 + 0.08 * Math.sin(t * 7.0);
        else if (n.name === 'cloak_1') n.rotation.x = 0.20 + 0.10 * Math.cos(t * 7.0);
      } else if (clip === 'attack_claw_l' && (n.name === 'arm_L_upper' || n.name === 'arm_L_lower')) {
        n.rotation.x -= 0.75 * Math.abs(Math.sin(t * 6.0));
      } else if (clip === 'attack_claw_r' && (n.name === 'arm_R_upper' || n.name === 'arm_R_lower')) {
        n.rotation.x -= 0.75 * Math.abs(Math.sin(t * 6.0));
      }
    },
  });

  const part = sculptor(kernel);

  // 1. PELVIS ([0, 48, 0]): Slender waist, silver-buckled sash & split aristocratic coat tails
  part('pelvis', 'root', [0, 48, 0], [-11, 32, -9], [11, 56, 9], (draw) => {
    draw.rod(
      [
        [0, 41, 0, 8.2],
        [0, 49, 0, 8.2],
        [0, 54, 0, 7.2],
      ],
      cloakMidnight,
    );
    // Silver-buckled crimson waist sash (y = 50..53)
    fillBox(draw, -9, 50, -7, 9, 53, 7, (x, y, z) => {
      if (Math.abs(x) < 7 && Math.abs(z) < 6) return null;
      if (z >= 6 && Math.abs(x) <= 2) return silverFiligree(x, y, z);
      return primaryCoat(x, y, z);
    });
    // Tailored dark-crimson split coat tails draping over upper hips
    fillBox(draw, -8, 36, -7, 8, 50, -5, primaryCoat);
    fillBox(draw, -8, 38, 5, -3, 50, 7, primaryCoat);
    fillBox(draw, 3, 38, 5, 8, 50, 7, primaryCoat);
    fillBox(draw, -8, 36, -7, 8, 37, -5, silverDark);
  });

  // 2. TORSO ([0, 55, 0]): Slender crimson noble doublet, lace cravat & tall flared gothic collar
  part('torso', 'pelvis', [0, 55, 0], [-14, 53, -11], [14, 88, 10], (draw) => {
    draw.rod(
      [
        [0, 55, 0, 7.0],
        [0, 64, 0, 8.8],
        [0, 73, 0, 10.2],
        [0, 79, 0.5, 6.4],
      ],
      (x, y, z) => {
        // Pale silk lace cravat down upper chest center
        if (z >= 5 && Math.abs(x) <= 2 && y >= 68 && y <= 79) {
          return (y === 74 && x === 0) ? PAL.crimsonEye : cravatLace(x, y, z);
        }
        // Silver vertical filigree buttons on waistcoat front
        if (z >= 6 && Math.abs(x) === 3 && (y === 60 || y === 65 || y === 70)) {
          return silverFiligree(x, y, z);
        }
        return primaryCoat(x, y, z);
      },
    );

    // Structured gothic shoulder pauldrons / mantle (silver-embroidered on veteran)
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 8.5, 75, 0, 3.8],
          [s * 11.5, 76, 0, 3.4],
        ],
        (x, y, z) => (isVeteran && y >= 77 ? silverFiligree(x, y, z) : cloakMidnight(x, y, z)),
      );
    }

    // Iconic tall flared gothic standing collar rising behind neck (y = 77..86)
    const collarTop = isVeteran ? 87 : 85;
    for (let y = 77; y <= collarTop; y++) {
      const flare = Math.round((y - 77) * 0.35);
      fillBox(draw, -6 - flare, y, -8 - flare, 6 + flare, y, -6 - flare, (x, yy, z) =>
        yy === collarTop ? silverFiligree(x, yy, z) : (z >= -6 - flare ? coatCrimsonBright(x, yy, z) : cloakMidnight(x, yy, z)),
      );
      // Side collar wings framing jaw
      fillBox(draw, -6 - flare, y, -6 - flare, -5 - flare, y, -1, cloakMidnight);
      fillBox(draw, 5 + flare, y, -6 - flare, 6 + flare, y, -1, cloakMidnight);
    }
  });

  // 3. FLOWING 2-SEGMENT MIDNIGHT-BLACK CRIMSON-LINED CLOAK (`cloak_0`, `cloak_1`)
  part('cloak_0', 'torso', [0, 76, -8], [-12, 46, -15], [12, 78, -6], (draw) => {
    for (let y = 48; y <= 76; y++) {
      const halfW = Math.round(9 + (76 - y) * 0.08);
      const zBack = Math.round(-9 - (76 - y) * 0.12);
      // Solid 2-vox thick cloak: outer midnight-black, inner blood-crimson lining
      fillBox(draw, -halfW, y, zBack - 1, halfW, y, zBack - 1, cloakMidnight);
      fillBox(draw, -halfW + 1, y, zBack, halfW - 1, y, zBack, coatCrimsonBright);
    }
  });

  part('cloak_1', 'cloak_0', [0, 48, -12], [-13, 18, -19], [13, 50, -10], (draw) => {
    for (let y = 20; y <= 48; y++) {
      const halfW = Math.round(11 + (48 - y) * 0.04);
      const zBack = Math.round(-12 - (48 - y) * 0.14);
      fillBox(draw, -halfW, y, zBack - 1, halfW, y, zBack - 1, y <= 22 ? silverDark : cloakShade);
      fillBox(draw, -halfW + 1, y, zBack, halfW - 1, y, zBack, primaryCoat);
    }
  });

  // 4. NECK_0 ([0, 79, 0.5]): Slender pale neck
  part('neck_0', 'torso', [0, 79, 0.5], [-4, 77, -4], [4, 86, 5], (draw) => {
    draw.rod(
      [
        [0, 78, 0.5, 3.2],
        [0, 84, 1.0, 2.9],
      ],
      primarySkin,
    );
  });

  // 5. HEAD ([0, 85, 1]): Pale aristocratic face, crimson eyes (eye_cornea / eyelid_skin), swept raven hair & fangs
  const headMat = (name, parent, pivot, lo, hi, fn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const [a, b, c] = lo;
    kernel.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const point = (x, y, z, col, mat = 1) => {
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        const color = typeof col === 'function' ? col(Math.round(x), Math.round(y), Math.round(z)) : col;
        if (color) g.set(ix, iy, iz, color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
      };
      const rod = (pts, colFn, mat = 1) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0, z0, r0] = pts[i];
          const [x1, y1, z1, r1] = pts[i + 1];
          const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
          for (let k = 0; k <= steps; k++) {
            const t = k / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            const ri = Math.ceil(r);
            for (let dx = -ri; dx <= ri; dx++) {
              for (let dy = -ri; dy <= ri; dy++) {
                for (let dz = -ri; dz <= ri; dz++) {
                  if (dx * dx + dy * dy + dz * dz <= r * r + 0.25) {
                    point(cx + dx, cy + dy, cz + dz, colFn, mat);
                  }
                }
              }
            }
          }
        }
      };
      fn({ point, clear, rod });
    });
  };

  headMat('head', 'neck_0', [0, 85, 1], [-8, 82, -7], [8, 100, 10], (draw) => {
    draw.rod(
      [
        [0, 86, 1.0, 4.8],
        [0, 91, 1.0, 5.8],
        [0, 95, 0.5, 5.2],
      ],
      (x, y, z) => {
        // Swept-back raven hair crown & temple peaks (widow's peak)
        const isHair = y >= 95 || z <= -2 || (y >= 93 && Math.abs(x) >= 3) || (y >= 94 && Math.abs(x) <= 1 && z >= 4);
        if (isHair) {
          return (isVeteran && Math.abs(x) === 4 && y >= 92) ? silverFiligree(x, y, z) : hairRaven(x, y, z);
        }
        return z <= 1 ? skinShadow(x, y, z) : primarySkin(x, y, z);
      },
    );

    // Option B in-place recessed vampire sockets: 1-voxel deep cavity into z = 6 skull face (zero protruding goggles)
    for (const s of [-1, 1]) {
      const ex = s * 3;
      const x0 = Math.min(ex - 1, ex + 1);
      const x1 = Math.max(ex - 1, ex + 1);
      // Reinforce flush forehead & cheekbone rim at z = 6 (normal skull skin)
      for (let x = x0; x <= x1; x++) {
        draw.point(x, 94, 6, hairRaven(x, 94, 6), 1);
        draw.point(x, 89, 6, primarySkin(x, 89, 6), 1);
      }
      for (let y = 90; y <= 93; y++) {
        draw.point(s * 1, y, 6, primarySkin(s * 1, y, 6), 1);
        draw.point(s * 5, y, 6, skinShadow(s * 5, y, 6), 1);
      }
      for (let x = x0; x <= x1; x++) {
        for (let y = 91; y <= 92; y++) {
          for (let z = 5; z <= 8; z++) draw.clear(x, y, z);
        }
      }
      // Solid dark orbital backing wall (z = 4)
      for (let x = x0; x <= x1; x++) {
        for (let y = 90; y <= 93; y++) draw.point(x, y, 4, hairRaven(x, y, 4), 1);
      }
      // Recessed glowing crimson cornea with vertical slit pupil (z = 5, 1 voxel behind z = 6 face)
      for (let x = x0; x <= x1; x++) {
        for (let y = 91; y <= 92; y++) {
          const col = x === ex ? PAL.crimsonEye : (y === 92 ? PAL.eyeGlint : PAL.crimsonBright);
          draw.point(x, y, 5, col, 'eye_cornea');
        }
      }
      // Flush lower eyelid rim (y = 90) & upper brow shutter (y = 93) at z = 5..6 (no z = 7..8 protrusion)
      for (let x = x0; x <= x1; x++) {
        for (let z = 5; z <= 6; z++) {
          draw.point(x, 90, z, skinShadow(x, 90, z), 'eyelid_skin');
          draw.point(x, 93, z, hairRaven(x, 93, z), 'eyelid_skin');
        }
      }
    }

    // Directly voxel-sculpted snarling mouth with twin ivory vampire fangs
    fillBox(draw, -2, 85, 6, 2, 86, 7, PAL.mouthDark);
    const fangDrop = isFeral ? 84 : 85;
    fillBox(draw, -2, fangDrop, 7, -2, 86, 7, PAL.fangIvory);
    fillBox(draw, 2, fangDrop, 7, 2, 86, 7, PAL.fangIvory);
  });

  // 6. POINTED PALE VAMPIRE EARS (`ear_L`, `ear_R`, strictly mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const tipX = s * (isFeral ? 10.5 : 9.0);
    part(`ear_${side}`, 'head', [s * 5.5, 91, 0], [s < 0 ? -12 : 4, 89, -4], [s < 0 ? -4 : 12, 96, 3], (draw) => {
      draw.rod(
        [
          [s * 5.5, 91.0, 0.5, 1.3],
          [s * 7.8, 92.5, -0.8, 1.0],
          [tipX, 94.0, -2.0, 0.7],
        ],
        primarySkin,
      );
    });
  }

  // 7. SLENDER ARMS WITH LACE CUFFS & PALE CLAWED HANDS (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 11.5;
    const elbowX = s * 13.0;
    const shoulderPlugX = s * 8.0;

    part(`arm_${side}_upper`, 'torso', [sx, 74, 0.5], [Math.min(shoulderPlugX, elbowX) - 4, 52, -5], [Math.max(shoulderPlugX, elbowX) + 4, 80, 5], (draw) => {
      draw.rod(
        [
          [shoulderPlugX, 74.5, 0.5, 3.6],
          [sx, 74.5, 0.5, 3.4],
          [elbowX, 65.0, 0.0, 2.9],
          [elbowX, 55.0, 0.5, 2.8],
        ],
        primaryCoat,
      );
    });

    part(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 56.5, 0.5], [elbowX - 4, 37, -4], [elbowX + 4, 61, 8], (draw) => {
      draw.rod(
        [
          [elbowX, 58.5, 0.5, 2.8],
          [elbowX, 56.5, 0.5, 2.6],
          [elbowX, 49.0, 2.0, 2.3],
          [elbowX, 43.0, 3.5, 2.1],
        ],
        (x, y, z) => (y <= 45 ? cravatLace(x, y, z) : primaryCoat(x, y, z)),
      );
      // Pale vampire hand with sharp dark-tipped clawed fingers
      const hx = Math.round(elbowX);
      fillBox(draw, hx - 1, 39, 3, hx + 1, 42, 5, primarySkin);
      const clawY = isFeral ? 37 : 38;
      for (const dx of [-1, 0, 1]) {
        fillBox(draw, hx + dx, clawY, 5, hx + dx, 39, 6, PAL.clawDark);
      }
    });
  }

  // 8. LONG SLENDER LEGS & SILVER-BUCKLED DARK LEATHER BOOTS FLUSH AT y = 0 (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 5;

    part(`leg_${side}_upper`, 'pelvis', [hx, 45, 0], [hx - 5, 22, -6], [hx + 5, 52, 6], (draw) => {
      draw.rod(
        [
          [hx, 49.5, 0.0, 3.8],
          [hx, 45.5, 0.0, 3.7],
          [hx, 35.0, 0.5, 3.2],
          [hx, 24.0, 0.5, 2.9],
        ],
        cloakMidnight,
      );
    });

    part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 25.0, 0.5], [hx - 4, 4, -5], [hx + 4, 29, 5], (draw) => {
      draw.rod(
        [
          [hx, 27.0, 0.5, 2.8],
          [hx, 25.0, 0.5, 2.6],
          [hx, 15.0, 0.0, 2.4],
          [hx, 5.5, 0.0, 2.3],
        ],
        (x, y, z) => (y === 20 ? silverFiligree(x, y, z) : bootLeather(x, y, z)),
      );
    });

    // Tall aristocratic leather boot grounded flat at y = 0 (2-vox thick sole for LOD1 stability)
    part(`leg_${side}_foot`, `leg_${side}_lower`, [hx, 5.5, 0.0], [hx - 4, 0, -4], [hx + 4, 7, 9], (draw) => {
      const fx = Math.round(hx);
      fillBox(draw, fx - 2, 2, -2, fx + 2, 5, 4, bootLeather);
      fillBox(draw, fx - 2, 0, -2, fx + 2, 1, 7, bootLeather);
      draw.point(fx, 4, 4, silverFiligree(fx, 4, 4));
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
  const handle = buildVampireBaseRig(resolvedId, resolvedCtx);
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
  min: Object.freeze({ x: -0.306, y: 0, z: -0.342 }),
  max: Object.freeze({ x: 0.306, y: 1.80, z: 0.180 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.270, 0.072),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.270, 0.072),
  makeSocket('back.high', 'torso', 0.0, 0.378, -0.180),
  makeSocket('head', 'head', 0.0, 0.252, 0.0),
]);

const VAMPIRE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '吸血鬼夜行眷族',
  nameEn: 'Vampire Nightthrall',
  lore: '隐匿于古墓、废墟崖堡与雾夜街巷的苍白夜行眷族，尖耳绯目、身披暗红高领礼服与黑夜披风，银扣束腰、利爪凌厉，举止优雅而致命。',
  tags: ['fauna', 'creature', 'creature_family', 'vampire', 'biped', 'crypt', 'ruin', 'cliff', 'town_village'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 6,
    maxHp: 58,
    ac: 15,
    speed: 10.0,
    abilities: { STR: 14, DEX: 17, CON: 14, INT: 13, WIS: 12, CHA: 16 },
    actions: ['crimson_claw_slash', 'blood_drain_bite', 'night_cloak_lunge'],
    xpReward: 340,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildVampireBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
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
  name: '吸血鬼夜行眷族',
  nameEn: 'Vampire Nightthrall',
  lore: '隐匿于古墓、废墟崖堡与雾夜街巷的苍白夜行眷族，尖耳绯目、身披暗红高领礼服与黑夜披风，银扣束腰、利爪凌厉，举止优雅而致命。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'vampire',
    'biped',
    'crypt',
    'ruin',
    'cliff',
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
    declaredPrimitives: 19,
    maxVertices: 80000,
    declaredVertices: 40000,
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
    azimuthDeg: 32,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'vampire',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 6,
    maxHp: 58,
    ac: 15,
    speed: 10.0,
    abilities: Object.freeze({ STR: 14, DEX: 17, CON: 14, INT: 13, WIS: 12, CHA: 16 }),
    actions: Object.freeze(['crimson_claw_slash', 'blood_drain_bite', 'night_cloak_lunge']),
    xpReward: 340,
  }),
  polymorphicInstance: VAMPIRE_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
