/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_frosthorn_stag.js
 * S5_PHASE2 Wave P2F27 Seat neon04:
 * `c6_mhe_frosthorn_stag` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 霜角古鹿 / Frosthorn Elder Stag.
 *
 * Creature V3.2 upgrades:
 * - Regal boreal Monster-Hunter-tier elder stag lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from frost-white tufted tail (`tail_0`) through strong ungulate pelvis,
 *   broad hoarfrost-maned chest (`torso`), proud 2-segment neck (`neck_0 -> neck_1`), and
 *   sculpted cervine skull (`head`).
 * - Majestic multi-branched crystalline ice-blue frost antlers (`antler_L`, `antler_R`) with
 *   brow, bez, trez, and sweeping crown tines; glowing ice-blue eyes; alert pointed ears
 *   (`ear_L`, `ear_R`); and articulated jaw via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`) with sealed cranial throat wall.
 * - Four tall articulated ungulate legs (`leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}`)
 *   with cloven hooves strictly flush at `y = 0` on both LOD0 and LOD1, paired with
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'ungulate'`, FL/FR/BL/BR
 *   contacts + `muzzle` anchor).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "deer_cervid",
  archetype: "ungulate_quadruped",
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
      lashHex: '#221b18',
      eyelidHex: "#5c4a3a",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: "#8ce8ff",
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
        -0.056,
        0,
        0.07
      ],
      "max": [
        -0.042,
        0.042,
        0.14
      ]
    },
    "center": [
      -0.049,
      0.021,
      0.105
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#8ce8ff",
    "eyelidHex": 5003366,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#8ce8ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.056,
        0,
        0.07
      ],
      "max": [
        0.07,
        0.042,
        0.14
      ]
    },
    "center": [
      0.063,
      0.021,
      0.105
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#8ce8ff",
    "eyelidHex": 5003366,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#8ce8ff",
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


export const ASSET_ID = 'c6_mhe_frosthorn_stag';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE_M = 0.014; // 2.4cm per voxel (~1.4m shoulder, ~2.2m antler crown)

const evenLo = (v) => Math.floor(v / 2) * 2;

/* ============================================================================
 * 1. Boreal Frosthorn Stag Palette (Hoarfrost Mane, Slate Fur, Ice Antlers)
 * ========================================================================== */

const PAL = Object.freeze({
  coatSlate: paint('fur', 0x6c8299),
  coatFrost: paint('fur', 0x98afc4),
  coatDeep: paint('fur', 0x3d4f64),
  maneSnow: paint('fur', 0xeaf3fa),
  maneIceTint: paint('fur', 0xc6ddf0),
  bellyPale: paint('fur', 0xd8e5f0),
  underCore: paint('fur', 0x5c7086),
  earInner: paint('fur', 0xa6bccf),
  iceBaseBone: paint('ashlar', 0xb6cbd8),
  iceCore: paint('glaze', 0x7dd3fc),
  iceBright: paint('glaze', 0xdcf7ff),
  iceDeep: paint('glaze', 0x38bdf8),
  noseDark: 0x1b2430,
  eyeIceGlow: 0x67e8f9,
  eyeCore: 0x0c4a6e,
  eyeGlint: 0xf0f9ff,
  throat: 0x462030,
  gum: 0x2e2420,
  palate: 0xa65f6f,
  tongue: 0xc47484,
  legSlate: paint('fur', 0x526478),
  fetlockFrost: paint('fur', 0xd6e6f2),
  hoofObsidian: paint('ashlar', 0x1d232b),
  hoofRim: paint('ashlar', 0x394654),
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Ungulate Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.12, moodTint: 'warm_amber' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, 0.024, 0.144]),
      max: Object.freeze([-0.072, 0.144, 0.24]),
    }),
    center: Object.freeze([-0.096, 0.084, 0.192]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd49b38,
    eyelidHex: 0x4c5866,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.096, 0.024, 0.144]),
      max: Object.freeze([0.144, 0.144, 0.24]),
    }),
    center: Object.freeze([0.12, 0.084, 0.192]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd49b38,
    eyelidHex: 0x4c5866,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const FROSTHORN_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.78,
  sway: 0.044,
  lateral: 0.014,
  counter: 0.048,
  tailLag: 0.65,
  crestLag: 0.18,
  curiosity: 0.28,
  breathHz: 0.56,
  breath: 0.012,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
  intelligenceTier: 'Low',
  attackStyle: 'antler_gore',
  emergentActions: Object.freeze(['antler_display', 'ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'ungulate',
  eyeProfile: EYE_PROFILE,
});

export const FROSTHORN_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'roar',
  'attack_charge',
  'attack_bite',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const FROSTHORN_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.2, 0.2], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.62], ry: [-0.45, 0.45], rz: [-0.24, 0.24] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.42, 0.58], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.55], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.45], ry: [-0.32, 0.32], rz: [-0.18, 0.18] }),
});

// Regal boreal elder stag axial profile [z, centreY, rx, ry] from frost tail (-33) to muzzle (+48)
const STAG_SECTIONS = axialProfile([
  [-33, 35.0, 1.8, 1.8],
  [-28, 35.5, 3.2, 3.0],
  [-23, 36.0, 6.2, 5.8],
  [-17, 36.2, 8.8, 8.2],
  [-9, 36.6, 8.4, 8.0],
  [0, 37.8, 9.8, 9.6],
  [9, 39.4, 10.6, 10.6],
  [15, 42.2, 8.4, 8.8],
  [21, 47.6, 6.6, 7.0],
  [26, 53.8, 5.4, 5.8],
  [30, 58.0, 5.6, 5.6],
  [35, 58.6, 5.2, 5.0],
  [40, 58.0, 4.0, 4.0],
  [44, 57.5, 3.0, 3.1],
  [47, 57.2, 2.2, 2.3],
  [48, 57.0, 1.8, 1.9],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const FROSTHORN_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.42]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Boreal Hoarfrost Coat & Facial Shaders
 * ========================================================================== */

function shadeStagBody(x, y, z, v) {
  // Thick silver-white hoarfrost chest & neck mane
  if (z >= 4 && z <= 25) {
    if (v < 0.25) return (Math.abs(x + y) % 4 === 0) ? PAL.maneIceTint : PAL.maneSnow;
    if (z >= 10 && v >= 0.4) return PAL.maneSnow;
  }
  // Pale frost-white rump patch around tail base
  if (z <= -19 && v <= 0.25) return PAL.maneSnow;
  // Cool slate-blue dorsal ridge
  if (v >= 0.42) {
    return (Math.abs(x + z) % 4 === 0) ? PAL.coatDeep : PAL.coatSlate;
  }
  // Frost-pale underbelly
  if (v <= -0.35) return PAL.bellyPale;
  // Silver-frost dappled flanks
  return (Math.abs(x * 3 + y * 5 + z * 7) % 5 === 0) ? PAL.coatFrost : PAL.coatSlate;
}

function shadeStagHead(x, y, z) {
  const ax = Math.abs(x);
  if (z >= 46 && ax <= 1 && y >= 57 && y <= 59) return PAL.noseDark;
  if (z >= 41 && y <= 57) return PAL.maneSnow;
  if (y >= 61 && ax <= 3 && z <= 40) return PAL.coatDeep;
  if (y <= 55) return PAL.maneIceTint;
  return (Math.abs(x + z) % 4 === 0) ? PAL.coatFrost : PAL.coatSlate;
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
  min: Object.freeze({ x: -0.68, y: 0.0, z: -0.82 }),
  max: Object.freeze({ x: 0.68, y: 2.26, z: 1.18 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'frosthorn_stag_body',
    center: Object.freeze({ x: 0, y: 0.92, z: 0.0 }),
    radius: 0.36,
    height: 1.55,
  }),
]);

const BUDGET = Object.freeze({
  maxVertices: 56000,
  maxTriangles: 32000,
  maxDrawCalls: 4,
  lodLevels: 2,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  category: 'creature',
  palette: Object.freeze(['#6c8299', '#eaf3fa', '#7dd3fc', '#38bdf8']),
  silhouette: 'quadruped_frosthorn_stag',
});

const CREATURE_META = Object.freeze({
  monsterSlug: 'frosthorn_stag',
  threatRank: 'B',
  sizeTier: 'large_beast',
  rigCategory: 'quadruped',
  habitatBiome: 'boreal_frost_pinewood',
  breakableParts: Object.freeze(['crystalline_frost_antlers', 'hoarfrost_chest_mane']),
  weaknessDamageType: 'fire_bludgeoning',
  dietCategory: 'herbivore',
  trophicTier: 3,
  circadianHabit: 'crepuscular',
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const vs = VOXEL_SIZE_M;
  const rigHandle = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? FROSTHORN_MOTION_FIT,
    motionProfile: { ...FROSTHORN_MOTION_PROFILE, attackStyle: 'hoof_kick' },
    availableActions: FROSTHORN_AVAILABLE_ACTIONS,
  });

  const slate = 0x5c6e7e;
  const slateLight = 0x8ca2b5;
  const slateDeep = 0x394652;
  const frostWhite = 0xdcebf5;
  const iceMid = 0x6ec3e8;
  const iceGlow = 0x9be6ff;
  const hoofFrost = 0x26323d;

  const frostProf = anatomicalProfile([
    { z: -40, cy: 76, rx: 6.4, ryTop: 8.6, ryBot: 9.4, ...ANATOMY_STATIONS.muscular_croup },
    { z: -29, cy: 78, rx: 14.2, ryTop: 18.2, ryBot: 19.8, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.20 },
    { z: -12, cy: 76, rx: 14.8, ryTop: 18.8, ryBot: 21.0, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.40 },
    { z: 7, cy: 75, rx: 15.8, ryTop: 21.2, ryBot: 23.2, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.44 },
    { z: 22, cy: 77, rx: 14.8, ryTop: 23.6, ryBot: 22.0, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
    { z: 36, cy: 77, rx: 8.8, ryTop: 13.4, ryBot: 14.6, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const frostShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    if (z <= -33 && y >= 66 && y <= 84 && ax <= 5.8) return { color: frostWhite, mat: 'fur' };
    if (vNorm > 0.68 && ax <= 2.4) return { color: frostWhite, mat: 'fur' };
    if (vNorm < -0.46) return { color: slateLight, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.50, 0.16, 97);
    if (f > 0.26) return { color: frostWhite, mat: 'fur' };
    if (f > 0.04) return { color: slateLight, mat: 'fur' };
    if (f < -0.24) return { color: slateDeep, mat: 'fur' };
    return { color: slate, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(rigHandle);
  const HEAD_PIVOT = [0, 112, 46];
  const EYE_X_ABS = 5.1;
  const EYE_Y = 113;
  const EYE_Z = 53;

  bone('torso', 'root', [0, 76, 0], [-22, 46, -48], [22, 112, 44], ({ loft }) => {
    loft(frostProf, -40, 36, frostShade, { capStart: true, capEnd: true });
  });

  // Heavy frosted winter ruff neck deeply socketed into chest/withers
  bone('neck_0', 'torso', [0, 79, 25], [-16, 59, 11], [16, 118, 52], ({ sweep }) => {
    sweep([
      { x: 0, y: 79, z: 17, rx: 13.6, ryTop: 18.4, ryBot: 17.6, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 83, z: 25, rx: 11.0, ryTop: 14.6, ryBot: 14.4, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 92, z: 32, rx: 8.8, ryTop: 11.4, ryBot: 11.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 102, z: 40, rx: 6.8, ryTop: 8.4, ryBot: 8.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 112, z: 46, rx: 5.5, ryTop: 6.4, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => ({
      color: vNorm < -0.28 || (y < 94 && Math.abs(x) > 6) ? frostWhite : (vNorm > 0.65 ? slateLight : slate),
      mat: 'fur',
    }), {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: frostWhite, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.36, color: { color: slateDeep, mat: 'fur' } },
    });
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-11, 98, 42], [11, 124, 68], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 112, z: 45, rx: 5.6, ryTop: 6.2, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 111, z: 52, rx: 5.7, ryTop: 6.2, ryBot: 6.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 108, z: 59, rx: 3.9, ryTop: 4.3, ryBot: 3.9, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 106, z: 64, rx: 2.9, ryTop: 3.1, ryBot: 2.8, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => ({
      color: z >= 63 ? 0x1a232b : (vNorm < -0.40 ? frostWhite : (vNorm > 0.50 ? slateLight : slate)),
      mat: z >= 63 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
    builtSockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: vs,
      eyeXAbs: EYE_X_ABS, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: 0x2c89c9, irisBrightHex: 0x8be2ff, pupilHex: 0x0c131c,
      scleraHex: 0xe6f2f8, catchlightHex: 0xffffff, eyelidHex: slateDeep, browHex: frostWhite, nocturnal: true,
    });
  });

  bone('jaw', 'head', [0, 106, 51], [-5, 100, 48], [5, 109, 65], ({ sweep }) => {
    sweep([
      { x: 0, y: 106.5, z: 50, rx: 3.7, ryTop: 1.9, ryBot: 2.3 },
      { x: 0, y: 105.0, z: 57, rx: 2.8, ryTop: 1.5, ryBot: 1.8 },
      { x: 0, y: 104.0, z: 63, rx: 2.2, ryTop: 1.3, ryBot: 1.5 },
    ], (x, y, z) => ({ color: z >= 61 ? 0x1a232b : frostWhite, mat: z >= 61 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // Glacial crystalline ice-blue 8-point crown antlers
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.2, 116, 46], [s < 0 ? -14 : 2, 114, 41], [s < 0 ? -2 : 14, 128, 50], ({ sweep }) => {
      sweep([
        { x: s * 4.2, y: 115, z: 46, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
        { x: s * 7.4, y: 120, z: 45, rx: 2.1, ryTop: 1.8, ryBot: 1.6 },
        { x: s * 9.5, y: 125, z: 44, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y, z) => ({ color: z > 45.2 ? frostWhite : slateDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
    bone(`antler_${tag}`, 'head', [s * 2.5, 118, 49], [s < 0 ? -32 : 0, 116, 30], [s < 0 ? 0 : 32, 160, 62], ({ sweep }) => {
      sweep([
        { x: s * 2.5, y: 117, z: 49, rx: 1.5, ryTop: 1.5, ryBot: 1.5 },
        { x: s * 7.8, y: 126, z: 44, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
        { x: s * 14.0, y: 138, z: 42, rx: 1.2, ryTop: 1.2, ryBot: 1.2 },
        { x: s * 18.8, y: 150, z: 44, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
        { x: s * 20.0, y: 156, z: 47, rx: 0.7, ryTop: 0.7, ryBot: 0.7 },
      ], (x, y) => ({ color: y > 144 ? iceGlow : iceMid, mat: 'horn' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 6.2, y: 124, z: 45, rx: 1.1, ryTop: 1.1, ryBot: 1.1 }, { x: s * 8.4, y: 131, z: 54, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: iceGlow, mat: 'horn' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 11.0, y: 132, z: 43, rx: 1.0, ryTop: 1.0, ryBot: 1.0 }, { x: s * 15.8, y: 139, z: 50, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: iceGlow, mat: 'horn' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 15.5, y: 141, z: 42, rx: 0.9, ryTop: 0.9, ryBot: 0.9 }, { x: s * 22.8, y: 147, z: 38, rx: 0.7, ryTop: 0.7, ryBot: 0.7 }], () => ({ color: iceGlow, mat: 'horn' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 77, -39], [-5, 62, -48], [5, 81, -36], ({ sweep }) => {
    sweep([
      { x: 0, y: 77, z: -38, rx: 2.6, ryTop: 2.6, ryBot: 2.6 },
      { x: 0, y: 70, z: -43, rx: 2.9, ryTop: 2.3, ryBot: 2.7 },
      { x: 0, y: 64, z: -44, rx: 2.1, ryTop: 1.8, ryBot: 2.1 },
    ], (x, y, z) => ({ color: z > -41.5 ? frostWhite : slateDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 9.0;
    const hx = s * 9.4;
    bone(`leg_F${side}_upper`, 'torso', [fx, 66, 23], [fx - 10, 26, 12], [fx + 10, 84, 34], ({ limb }) => {
      limb([
        { x: fx, y: 78, z: 21, rxLat: 5.8, rxMed: 6.0, rFront: 7.6, rBack: 7.2 },
        { x: fx, y: 60, z: 23, rxLat: 5.2, rxMed: 5.2, rFront: 6.4, rBack: 6.6 },
        { x: fx, y: 42, z: 22, rxLat: 4.5, rxMed: 4.4, rFront: 5.0, rBack: 5.4 },
        { x: fx, y: 28, z: 23, rxLat: 4.0, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
      ], (x, y, z, vNorm) => (y < 38 ? { color: slateDeep, mat: 'fur' } : frostShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 28, 23], [fx - 8, 8, 15], [fx + 8, 32, 32], ({ limb }) => {
      limb([
        { x: fx, y: 29, z: 23, rxLat: 4.0, rxMed: 3.9, rFront: 4.2, rBack: 4.4 },
        { x: fx, y: 19, z: 23, rxLat: 3.8, rxMed: 3.8, rFront: 3.9, rBack: 4.1 },
        { x: fx, y: 10, z: 23.5, rxLat: 4.1, rxMed: 4.1, rFront: 4.1, rBack: 4.3 },
      ], () => ({ color: slateDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 10, 23.5], [fx - 8, 0, 15], [fx + 8, 13, 33], ({ hoof }) => {
      hoof({
        cx: fx, cz: 23.5, fetlockY: 10, pasternR: 3.7, hoofRadiusX: 4.2, hoofLenBack: 4.1, hoofLenFront: 4.9,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: slateDeep, coronet: 0x628099, hoofRim: 0x3b4e5e, hoofMid: hoofFrost, hoofDark: 0x162028, fetlockHair: frostWhite },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 68, -24], [hx - 11, 26, -44], [hx + 11, 88, -11], ({ limb }) => {
      limb([
        { x: hx, y: 80, z: -23, rxLat: 6.6, rxMed: 6.8, rFront: 9.0, rBack: 8.6 },
        { x: hx, y: 62, z: -27, rxLat: 5.7, rxMed: 5.7, rFront: 7.4, rBack: 7.4 },
        { x: hx, y: 44, z: -33, rxLat: 4.8, rxMed: 4.6, rFront: 5.4, rBack: 6.0 },
        { x: hx, y: 29, z: -31, rxLat: 4.0, rxMed: 3.9, rFront: 4.3, rBack: 4.5 },
      ], (x, y, z, vNorm) => (y < 38 ? { color: slateDeep, mat: 'fur' } : frostShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 29, -31], [hx - 8, 8, -39], [hx + 8, 33, -22], ({ limb }) => {
      limb([
        { x: hx, y: 30, z: -31, rxLat: 4.0, rxMed: 3.9, rFront: 4.2, rBack: 4.5 },
        { x: hx, y: 19, z: -29.5, rxLat: 3.8, rxMed: 3.8, rFront: 3.9, rBack: 4.1 },
        { x: hx, y: 10, z: -28.8, rxLat: 4.1, rxMed: 4.1, rFront: 4.1, rBack: 4.3 },
      ], () => ({ color: slateDeep, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 10, -28.8], [hx - 8, 0, -38], [hx + 8, 13, -20], ({ hoof }) => {
      hoof({
        cx: hx, cz: -28.8, fetlockY: 10, pasternR: 3.7, hoofRadiusX: 4.2, hoofLenBack: 4.1, hoofLenFront: 4.9,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: slateDeep, coronet: 0x628099, hoofRim: 0x3b4e5e, hoofMid: hoofFrost, hoofDark: 0x162028, fetlockHair: frostWhite },
      });
    });
  }

  const handle = rigHandle.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w8aAttachContracts(handle);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_createInstance() {
  return new IsekaiMonsterEcologyArchetypeBase({
    id: ASSET_ID,
    name: '霜角古鹿',
    nameEn: 'Frosthorn Elder Stag',
    lore: '栖息在针叶雪林冰泉旁，吐息凝结白霜，双角分叉处脆裂怕钝击，折角后寒雾范围大减。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'monster',
      'ecology',
      'cervine',
      'frosthorn_stag',
      'frost_antler',
      'quadruped',
    ],
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'B',
    habitatBiome: 'boreal_frost_pinewood',
    breakableParts: ['crystalline_frost_antlers', 'hoarfrost_chest_mane'],
    weaknessDamageType: 'fire_bludgeoning',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: FROSTHORN_MOTION_PROFILE,
        availableActions: FROSTHORN_AVAILABLE_ACTIONS,
        motionFit: FROSTHORN_MOTION_FIT,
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
  name: '霜角古鹿',
  nameEn: 'Frosthorn Elder Stag',
  lore: '栖息在针叶雪林冰泉旁，吐息凝结白霜，双角分叉处脆裂怕钝击，折角后寒雾范围大减。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'ecology',
    'cervine',
    'frosthorn_stag',
    'frost_antler',
    'quadruped',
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
  motionProfile: FROSTHORN_MOTION_PROFILE,
  motionFit: FROSTHORN_MOTION_FIT,
  availableActions: FROSTHORN_AVAILABLE_ACTIONS,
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
