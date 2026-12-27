/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ghoul_base.js
 * Session 5 Phase 4 (Wave P4F05 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_ghoul_base` (pack_fauna_creature_families_expansion).
 *
 * Sculpted Crypt Ghoul (`食尸鬼` / `Crypt Ghoul`):
 * - Gaunt, hunched, forward-leaning carrion eater (`crypt` / `ruin` /
 *   `dungeon`): mottled grey-green corpse hide, partially exposed pale ribs
 *   across the sunken ribcage, protruding spinal vertebrae ridge along the
 *   stooped back, and tattered burial shroud rags (`shroud_0`, `shroud_1`).
 * - Deep-set eerie pale-white eyes, ragged snarling jaws with stained teeth,
 *   sinewy overlong arms tipped with elongated paralytic-green venom claws,
 *   and clawed undead feet grounded flush at y = 0 across both LOD0 and LOD1.
 * - Strictly mirrored `L = -X, R = +X`, wired with `JointConstraints`
 *   (`jointLimits`) and `MOTION_FIT` (`preset: 'humanoid'`).
 */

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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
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
      lashHex: '#221b18',
      eyelidHex: "#3c3a44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.7,
      eyeGlowHex: "#a8f052",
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
        0.072,
        0.063
      ],
      "max": [
        -0.036,
        0.108,
        0.099
      ]
    },
    "center": [
      -0.054,
      0.09,
      0.081
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ca864",
    "eyelidHex": "#2a2d28",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ca864",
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
        0.072,
        0.063
      ],
      "max": [
        0.072,
        0.108,
        0.099
      ]
    },
    "center": [
      0.054,
      0.09,
      0.081
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ca864",
    "eyelidHex": "#2a2d28",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ca864",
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


export const ASSET_ID = 'cfam_ghoul_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.018;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'rabid_frenzy']);
const COATS = Object.freeze([null, 'bog_rot']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ghoul',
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
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.65,
  nightGlow: 0.52,
  moodTint: 'carrion_pale',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, 0.072, 0.063]),
      max: Object.freeze([-0.036, 0.108, 0.099]),
    }),
    center: Object.freeze([-0.054, 0.09, 0.081]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'GlowingCore',
    irisHex: '#7ca864',
    eyelidHex: '#2a2d28',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.036, 0.072, 0.063]),
      max: Object.freeze([0.072, 0.108, 0.099]),
    }),
    center: Object.freeze([0.054, 0.09, 0.081]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'GlowingCore',
    irisHex: '#7ca864',
    eyelidHex: '#2a2d28',
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'forage_scavenge', 'flee_panic']),
  archetype: 'biped',
  idle: 'prowl',
  strideHz: 1.66,
  sway: 0.052,
  lateral: 0.028,
  counter: 0.095,
  tailLag: 0.44,
  crestLag: 0.25,
  breathHz: 0.52,
  breath: 0.011,
  curiosity: 0.26,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.30,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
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
      at: Object.freeze([0, 1.0 * VOXEL_SIZE, 10.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -16.0 * VOXEL_SIZE, 5.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -16.0 * VOXEL_SIZE, 5.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ghoul',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'rabid_frenzy', regional: null }),
    Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'base', regional: 'bog_rot' }),
    Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'rabid_frenzy', regional: 'bog_rot' }),
  ]),
});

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
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hunched grey-green crypt ghoul with exposed pale ribs, protruding spine ridge, tattered shroud rags, and venom-coated claws.',
    }),
    Object.freeze({
      key: 'common_rabid_frenzy_plain',
      look: Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'rabid_frenzy', regional: null }),
      structuralSummary: 'Frenzied ghoul with lengthened paralytic-green talons and wider jagged jaws over its gaunt frame.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Elder grave-ghoul with jagged protruding dorsal bone spurs and frayed iron-stained burial wrappings.',
    }),
    Object.freeze({
      key: 'veteran_rabid_frenzy_plain',
      look: Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'rabid_frenzy', regional: null }),
      structuralSummary: 'Veteran frenzied crypt ghoul combining prominent bone spurs with elongated venom-dripping claws.',
    }),
    Object.freeze({
      key: 'common_base_bog_rot',
      look: Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'base', regional: 'bog_rot' }),
      structuralSummary: 'Peat-darkened bog-rot ghoul with mildewed slate hide and sodden burial rags.',
    }),
    Object.freeze({
      key: 'common_rabid_frenzy_bog_rot',
      look: Object.freeze({ familyId: 'ghoul', rank: 'common', specialty: null, form: 'rabid_frenzy', regional: 'bog_rot' }),
      structuralSummary: 'Bog-rot frenzied ghoul with elongated venomous talons and wide stained fangs.',
    }),
    Object.freeze({
      key: 'veteran_base_bog_rot',
      look: Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'base', regional: 'bog_rot' }),
      structuralSummary: 'Veteran bog-rot ghoul sporting jagged spinal bone spurs and dark peat-stained wrappings.',
    }),
    Object.freeze({
      key: 'veteran_rabid_frenzy_bog_rot',
      look: Object.freeze({ familyId: 'ghoul', rank: 'veteran', specialty: null, form: 'rabid_frenzy', regional: 'bog_rot' }),
      structuralSummary: 'Full veteran bog-rot frenzied silhouette with bone spurs, sodden rags, and extended venom claws.',
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 5,
  tip: 12,
  lipY: 79,
  throat: 0x261a1b,
  palate: 0x4d2b2e,
  tongue: 0x6b3b42,
  gum: 0x3f2326,
  teeth: 0xd9d0b4,
  baleen: false,
});

const GHOUL_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.24, 0.28], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.34], ry: [-0.32, 0.32], rz: [-0.20, 0.20] }),
  shroud_0: jointLimits('tail', false, { rx: [-0.18, 0.44], ry: [-0.26, 0.26], rz: [-0.20, 0.20] }),
  shroud_1: jointLimits('tail', false, { rx: [-0.22, 0.50], ry: [-0.30, 0.30], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck', false, { rx: [-0.40, 0.42], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.40], ry: [-0.50, 0.50], rz: [-0.26, 0.26] }),
  ear_L: jointLimits('ear', false, { rx: [-0.12, 0.12], ry: [-0.14, 0.14], rz: [-0.14, 0.12] }),
  ear_R: jointLimits('ear', false, { rx: [-0.12, 0.12], ry: [-0.14, 0.14], rz: [-0.12, 0.14] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.25, 0.92], ry: [-0.48, 0.48], rz: [-0.68, 0.30] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.25, 0.92], ry: [-0.48, 0.48], rz: [-0.30, 0.68] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.30, 0.18], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.30, 0.18], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  leg_L_upper: jointLimits('hip', false, { rx: [-0.88, 0.82], ry: [-0.22, 0.22], rz: [-0.22, 0.16] }),
  leg_R_upper: jointLimits('hip', false, { rx: [-0.88, 0.82], ry: [-0.22, 0.22], rz: [-0.16, 0.22] }),
  leg_L_lower: jointLimits('knee', false, { rx: [-0.22, 1.12], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_R_lower: jointLimits('knee', false, { rx: [-0.22, 1.12], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_L_foot: jointLimits('ankle', false, { rx: [-0.46, 0.46], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_R_foot: jointLimits('ankle', false, { rx: [-0.46, 0.46], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const hideCrypt = paint('plaster', 0x7b8878);
const hideMottle = paint('ashlar', 0x5c6659);
const hideBog = paint('plaster', 0x59625a);
const hideBogShade = paint('ashlar', 0x3e4741);
const bonePale = paint('ashlar', 0xcac2ae);
const boneGrime = paint('ashlar', 0xa69c84);
const shroudCloth = paint('silk', 0x6b6458);
const shroudTatter = paint('plaster', 0x4f4a41);
const rustChain = paint('metal', 0x5e4d44);

const PAL = Object.freeze({
  socketDark: 0x222624,
  eyeGhost: 0xe8f7f0,
  eyeCore: 0xffffff,
  mawDark: 0x341c1f,
  toothBone: 0xd9d0b4,
  venomBright: 0x76e04c,
  venomDeep: 0x4ca832,
  clawHorn: 0x3d3b34,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'ghoul',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'rabid_frenzy' ? 'rabid_frenzy' : 'base',
    regional: rawLook.regional === 'bog_rot' ? 'bog_rot' : null,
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

export function buildGhoulBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isFrenzy = look.form === 'rabid_frenzy';
  const isBog = look.regional === 'bog_rot';

  const primaryHide = isBog ? hideBog : hideCrypt;
  const shadowHide = isBog ? hideBogShade : hideMottle;
  const hideColor = (x, y, z) => ((((x * 3 + y * 5 + z * 7) & 7) < 2) ? shadowHide(x, y, z) : primaryHide(x, y, z));

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: ORAL_META,
    limits: GHOUL_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
  eyeSockets: EYE_SOCKETS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.85;
          n.rotation.z += n.name === 'arm_L_upper' ? -0.32 : 0.32;
        } else if (n.name === 'torso') {
          n.rotation.x += 0.16;
        }
      } else if (clip === 'run' || clip === 'attack_pounce') {
        if (n.name === 'torso') n.rotation.x += 0.22;
        else if (n.name === 'shroud_0') n.rotation.x = 0.26 + 0.10 * Math.sin(t * 7.2);
        else if (n.name === 'shroud_1') n.rotation.x = 0.22 + 0.12 * Math.cos(t * 7.2);
      } else if (clip === 'attack_claw_l' && (n.name === 'arm_L_upper' || n.name === 'arm_L_lower')) {
        n.rotation.x -= 0.86 * Math.abs(Math.sin(t * 6.4));
      } else if (clip === 'attack_claw_r' && (n.name === 'arm_R_upper' || n.name === 'arm_R_lower')) {
        n.rotation.x -= 0.86 * Math.abs(Math.sin(t * 6.4));
      }
    },
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return kernel.bone(name, parent, pivot);
      const boneDefault = name.startsWith('shroud') ? 'fabric' : 'skin_living';
      return kernel.bone(name, parent, pivot, dims, anchor, (g) => {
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
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, matKey = defaultMat) =>
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, matKey: safeMat(matKey), stepsPerSeg: 44 },
        );
      draw({ point, clear, rod });
    });
  };

  // 1. PELVIS ([0, 44, -1]): Gaunt bony hips wrapped in tattered burial shroud rags
  part('pelvis', 'root', [0, 44, -1], [-10, 30, -9], [10, 52, 8], (draw) => {
    draw.rod(
      [
        [0, 41, -1.0, 6.4],
        [0, 45, -0.5, 6.8],
        [0, 50, 0.0, 5.6],
      ],
      hideColor,
    );
    // Ragged burial-shroud loincloth & waist binding (y = 38..49)
    fillBox(draw, -8, 43, -7, 8, 48, 6, (x, y, z) => {
      if (Math.abs(x) < 6 && Math.abs(z) < 5) return null;
      if (isVeteran && y === 46 && (x + z) % 2 === 0) return rustChain(x, y, z);
      return ((x + y) % 3 === 0) ? shroudTatter(x, y, z) : shroudCloth(x, y, z);
    });
    // Jagged hanging front shroud tatters
    fillBox(draw, -4, 33, 4, 4, 44, 6, (x, y, z) => {
      if (y < 36 && Math.abs(x) % 2 === 1) return null;
      return y <= 37 ? shroudTatter(x, y, z) : shroudCloth(x, y, z);
    });
  });

  // 2. TRAILING 2-SEGMENT TATTERED BURIAL SHROUD STRIPS (`shroud_0`, `shroud_1`)
  part('shroud_0', 'pelvis', [0, 44, -7], [-8, 26, -13], [8, 46, -5], (draw) => {
    for (let y = 28; y <= 44; y++) {
      const zBack = Math.round(-7 - (44 - y) * 0.18);
      // Split tattered cloth strips (solid 2-vox thick strips)
      fillBox(draw, -6, y, zBack - 1, -2, y, zBack, (x, yy, z) =>
        (yy % 4 === 0 ? shroudTatter(x, yy, z) : shroudCloth(x, yy, z)),
      );
      fillBox(draw, 2, y, zBack - 1, 6, y, zBack, (x, yy, z) =>
        (yy % 4 === 0 ? shroudTatter(x, yy, z) : shroudCloth(x, yy, z)),
      );
    }
  });

  part('shroud_1', 'shroud_0', [0, 28, -10], [-7, 13, -16], [7, 30, -8], (draw) => {
    for (let y = 15; y <= 28; y++) {
      const zBack = Math.round(-10 - (28 - y) * 0.16);
      fillBox(draw, -5, y, zBack - 1, -2, y, zBack, shroudTatter);
      fillBox(draw, 2, y, zBack - 1, 5, y, zBack, shroudTatter);
    }
  });

  // 3. TORSO ([0, 50, 0]): Forward-hunched emaciated torso with exposed ribs & knobby spine ridge
  part('torso', 'pelvis', [0, 50, 0], [-13, 48, -10], [13, 79, 13], (draw) => {
    draw.rod(
      [
        [0, 50, 0.0, 5.4],
        [0, 58, 1.5, 6.4],
        [0, 67, 3.5, 8.2],
        [0, 73, 5.0, 6.4],
      ],
      (x, y, z) => {
        // Exposed pale horizontal ribs across gaunt chest (y = 57..68, z >= 5)
        const isRibRow = y >= 57 && y <= 68 && (y % 3 === 0) && z >= 6 && Math.abs(x) >= 1 && Math.abs(x) <= 6;
        if (isRibRow) return bonePale(x, y, z);
        // Sunken dark intercostal hollows between ribs
        if (y >= 58 && y <= 67 && (y % 3 === 1) && z >= 7 && Math.abs(x) <= 5) return shadowHide(x, y, z);
        // Draped ragged burial shroud strip across left shoulder
        if (x <= -2 && x >= -7 && y >= 64 && y <= 75 && Math.abs(x + (y - 68)) <= 2) {
          return shroudCloth(x, y, z);
        }
        return hideColor(x, y, z);
      },
    );

    // Protruding pale vertebral spine ridge running up the stooped back
    for (let i = 0; i < 6; i++) {
      const sy = 53 + i * 4;
      const sz = Math.round(-5 + i * 0.7);
      const spurOut = isVeteran ? 3 : 2;
      fillBox(draw, -1, sy, sz - spurOut, 1, sy + 1, sz, (x, y, z) =>
        (z <= sz - spurOut + 1 ? bonePale(x, y, z) : boneGrime(x, y, z)),
      );
    }

    // Bony angular hunched shoulder blades
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 7.5, 70, 3.5, 3.2],
          [s * 10.5, 71, 4.0, 2.8],
        ],
        (x, y, z) => (isVeteran && y >= 73 ? bonePale(x, y, z) : hideColor(x, y, z)),
      );
    }
  });

  // 4. NECK_0 ([0, 73, 5.5]): Forward-craned sinewy neck
  part('neck_0', 'torso', [0, 73, 5.5], [-4, 71, 2], [4, 81, 12], (draw) => {
    draw.rod(
      [
        [0, 73.0, 5.5, 2.9],
        [0, 77.5, 8.0, 2.6],
      ],
      hideColor,
    );
  });

  // 5. HEAD ([0, 78, 8.5]): Gaunt skull-like head, hollow sockets, eerie necrotic-sage eyes & snarling jaws
  partMat('head', 'neck_0', [0, 78, 8.5], [-8, 74, 2], [8, 92, 18], (draw) => {
    draw.rod(
      [
        [0, 79.0, 8.5, 4.4],
        [0, 83.5, 9.5, 5.4],
        [0, 87.5, 8.5, 4.7],
      ],
      (x, y, z) => {
        // Gaunt cheekbones & bony brow ridge highlights
        if ((y === 85 && z >= 13 && Math.abs(x) <= 4) || (y === 81 && Math.abs(x) >= 4 && z >= 10)) {
          return boneGrime(x, y, z);
        }
        return hideColor(x, y, z);
      },
    );

    // Sculpted gaunt skull brow, cheekbones & deep-set eye sockets (no flat sticker mask)
    // Heavy recessed shadow crypt-hide brow & nose bridge
    fillBox(draw, -4, 85, 11, 4, 86, 13, shadowHide, 1);
    fillBox(draw, -1, 81, 11, 1, 85, 13, shadowHide, 1);
    // Subtle dark cheekbones framing gaunt sunken cheeks
    for (const s of [-1, 1]) {
      fillBox(draw, s * 4, 80, 10, s * 5, 83, 12, hideColor, 1);
    }

    // Mirror-symmetric recessed eye sockets aligned to 2x2x2 lodStep:2 bins ([-4,-3] & [2,3], y:[82,83], z:[12,13])
    for (const [exLo, exHi] of [[-4, -3], [2, 3]]) {
      // Deep dark orbital recess backing & lateral cheek framing so only +Z cornea face exposes
      fillBox(draw, exLo, 81, 10, exHi, 85, 11, PAL.socketDark, 'eyelid_skin');
      // Carve full front aperture through z=16 so no rod hide occludes either eye bin
      for (let x = exLo; x <= exHi; x++) {
        for (let y = 82; y <= 84; y++) {
          for (let z = 14; z <= 16; z++) draw.clear(x, y, z);
        }
      }
      // Solid cheekbone wall flanking outside of socket to prevent lateral normal leak
      const sideWallX = exLo < 0 ? exLo - 1 : exHi + 1;
      fillBox(draw, sideWallX, 82, 12, sideWallX, 83, 13, shadowHide, 'skin_living');
      // Dark orbital frame & brow/lower lid framing the glowing cornea
      fillBox(draw, exLo, 81, 12, exHi, 81, 13, shadowHide, 'skin_living');
      fillBox(draw, exLo, 84, 12, exHi, 84, 13, PAL.socketDark, 'eyelid_skin');
      fillBox(draw, exLo, 85, 12, exHi, 85, 13, shadowHide, 'skin_living');
      // Full 2x2x2 eerie necrotic-sage undead eyes (8/8 voxels per LOD1 bin -> guaranteed 2/2 at LOD0 & LOD1)
      fillBox(draw, exLo, 82, 12, exHi, 83, 13, 0x7ca864, 'eye_cornea');
    }

    // Organic recessed snarling carrion jaw & hollow maw (no protruding flat rectangle)
    const jawW = isFrenzy ? 3 : 2;
    // Outer hide lip/chin frame blending into lower skull
    fillBox(draw, -jawW - 1, 76, 10, jawW + 1, 80, 13, hideColor, 1);
    fillBox(draw, -jawW, 76, 13, jawW, 76, 13, shadowHide, 1);
    // Carve dark recessed mouth cavity (z = 11..13) with narrow corners
    for (let x = -jawW; x <= jawW; x++) {
      const yMin = Math.abs(x) === jawW ? 78 : 77;
      for (let y = yMin; y <= 79; y++) {
        draw.point(x, y, 12, PAL.mawDark);
        draw.point(x, y, 13, PAL.mawDark);
        draw.clear(x, y, 14);
        draw.clear(x, y, 15);
      }
    }
    // Staggered bone fangs inside upper & lower recessed rim
    for (let tx = -jawW; tx <= jawW; tx += 2) {
      draw.point(tx, 79, 13, PAL.toothBone);
      if (Math.abs(tx) < jawW) draw.point(tx, 77, 13, PAL.toothBone);
    }
  });

  // 6. RAGGED POINTED UNDEAD EARS (`ear_L`, `ear_R`, strictly mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 5.0, 83.5, 8.0], [s < 0 ? -10 : 4, 81, 4], [s < 0 ? -4 : 10, 88, 10], (draw) => {
      draw.rod(
        [
          [s * 5.0, 83.5, 8.0, 1.1],
          [s * 7.2, 84.5, 6.5, 0.8],
          [s * 8.4, 85.2, 5.5, 0.6],
        ],
        shadowHide,
      );
    });
  }

  // 7. SINEWY OVERLONG ARMS WITH PARALYTIC-GREEN VENOM CLAWS (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 10.5;
    const shIn = s * 7.0;
    const elbowX = s * 12.2;

    part(
      `arm_${side}_upper`,
      'torso',
      [sx, 70, 4.0],
      [Math.floor(Math.min(shIn, sx, elbowX) - 4), 46, -1],
      [Math.ceil(Math.max(shIn, sx, elbowX) + 4), 75, 10],
      (draw) => {
        draw.rod(
          [
            [shIn, 70.5, 4.0, 2.9],
            [sx, 70.5, 4.0, 2.9],
            [elbowX, 60.5, 4.5, 2.3],
            [elbowX, 49.5, 5.5, 2.3],
          ],
          (x, y, z) => (y >= 58 && y <= 62 ? shroudTatter(x, y, z) : hideColor(x, y, z)),
        );
      },
    );

    part(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elbowX, 51.5, 5.5],
      [Math.floor(elbowX - 4), 28, 2],
      [Math.ceil(elbowX + 4), 57, 15],
      (draw) => {
        draw.rod(
          [
            [elbowX, 54.0, 5.5, 2.3],
            [elbowX, 51.5, 5.5, 2.2],
            [elbowX, 43.0, 7.5, 2.0],
            [elbowX, 36.5, 9.5, 1.8],
          ],
          (x, y, z) => (y >= 40 && y <= 43 ? shroudCloth(x, y, z) : hideColor(x, y, z)),
        );
        // Bony hand with elongated paralytic-green venom-coated claws
        const hx = Math.round(elbowX);
        fillBox(draw, hx - 1, 33, 9, hx + 1, 36, 11, hideColor);
        const clawBottom = isFrenzy ? 29 : 31;
        for (const dx of [-1, 0, 1]) {
          fillBox(draw, hx + dx, clawBottom + 2, 11, hx + dx, 34, 12, PAL.clawHorn);
          fillBox(draw, hx + dx, clawBottom, 12, hx + dx, clawBottom + 1, 13, (x, y) =>
            (y === clawBottom ? PAL.venomBright : PAL.venomDeep),
          );
        }
      },
    );
  }

  // 8. GAUNT BENT LEGS & CLAWED UNDEAD FEET FLUSH AT y = 0 (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 4.8;
    const hipIn = s * 2.8;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [hx, 42, -1.0],
      [Math.floor(Math.min(hipIn, hx) - 4), 19, -5],
      [Math.ceil(Math.max(hipIn, hx) + 4), 49, 7],
      (draw) => {
        draw.rod(
          [
            [hipIn, 45.5, -0.5, 3.3],
            [hx, 42.5, -1.0, 3.2],
            [hx, 33.0, 1.0, 2.6],
            [hx, 21.5, 2.5, 2.5],
          ],
          hideColor,
        );
      },
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [hx, 23.5, 2.5],
      [Math.floor(hx - 4), 2, -4],
      [Math.ceil(hx + 4), 28, 6],
      (draw) => {
        draw.rod(
          [
            [hx, 25.5, 2.5, 2.5],
            [hx, 23.5, 2.5, 2.3],
            [hx, 14.0, 0.5, 2.1],
            [hx, 3.5, 0.0, 2.1],
          ],
          (x, y, z) => (y >= 10 && y <= 13 ? shroudTatter(x, y, z) : hideColor(x, y, z)),
        );
      },
    );

    // Clawed gaunt foot grounded flat at y = 0 (2-vox thick sole for LOD1 stability)
    part(
      `leg_${side}_foot`,
      `leg_${side}_lower`,
      [hx, 5.5, 0.0],
      [Math.floor(hx - 4), 0, -4],
      [Math.ceil(hx + 4), 9, 10],
      (draw) => {
        const fx = Math.round(hx);
        fillBox(draw, fx - 2, 2, -2, fx + 2, 7, 4, hideColor);
        fillBox(draw, fx - 2, 0, -2, fx + 2, 1, 7, shadowHide);
        for (const dx of [-2, 0, 2]) {
          fillBox(draw, fx + dx, 0, 7, fx + dx, 1, 9, PAL.clawHorn);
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

function _w8aOrig_build(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const handle = buildGhoulBaseRig(resolvedId, resolvedCtx);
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
  min: Object.freeze({ x: -0.288, y: 0, z: -0.288 }),
  max: Object.freeze({ x: 0.288, y: 1.656, z: 0.306 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.288, 0.090),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.288, 0.090),
  makeSocket('back.high', 'torso', 0.0, 0.324, -0.144),
  makeSocket('head', 'head', 0.0, 0.234, 0.054),
]);

const GHOUL_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '食尸鬼',
  nameEn: 'Crypt Ghoul',
  lore: '游荡于墓穴、废墟与阴暗地牢的瘦骨嶙峋腐肉啃食者，灰青斑驳尸皮下隐现肋骨与脊椎棱，裹着破烂裹尸布条，细长利爪沾染麻痹绿毒。',
  tags: ['fauna', 'creature', 'creature_family', 'ghoul', 'biped', 'crypt', 'ruin', 'dungeon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 4,
    maxHp: 42,
    ac: 13,
    speed: 9.8,
    abilities: { STR: 13, DEX: 15, CON: 12, INT: 7, WIS: 10, CHA: 6 },
    actions: ['paralytic_claw_swipe', 'carrion_bite', 'crypt_pounce'],
    xpReward: 220,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildGhoulBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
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
  name: '食尸鬼',
  nameEn: 'Crypt Ghoul',
  lore: '游荡于墓穴、废墟与阴暗地牢的瘦骨嶙峋腐肉啃食者，灰青斑驳尸皮下隐现肋骨与脊椎棱，裹着破烂裹尸布条，细长利爪沾染麻痹绿毒。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'ghoul',
    'biped',
    'crypt',
    'ruin',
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
    declaredPrimitives: 19,
    maxVertices: 80000,
    declaredVertices: 40000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['opaque_voxel']),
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
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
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
    sizeTier: 'medium',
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
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 42,
    ac: 13,
    speed: 9.8,
    abilities: Object.freeze({ STR: 13, DEX: 15, CON: 12, INT: 7, WIS: 10, CHA: 6 }),
    actions: Object.freeze(['paralytic_claw_swipe', 'carrion_bite', 'crypt_pounce']),
    xpReward: 220,
  }),
  polymorphicInstance: GHOUL_ARCHETYPE_INSTANCE,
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
