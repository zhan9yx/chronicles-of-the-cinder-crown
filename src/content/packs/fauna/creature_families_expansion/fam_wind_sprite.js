/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_wind_sprite.js
 * Wave CR4C-W01: Standalone Creature V3.2 module for `cfam_wind_sprite_base` (`wind_sprite` / 风灵).
 *
 * Sculpted Wind Sprite (`风灵` / `Wind Sprite`):
 * - Delicate luminescent sylph-moth nature spirit dwelling in canopies and cliffs
 *   (`grove` / `deep_forest` / `cliff` / `oasis`): slender celadon-jade sprite
 *   body with an incandescent pale-gold wind core (`emissive_rune`), sweeping
 *   arched sensory antennae, gossamer 4-segment spread emerald-cyan/gold wings
 *   (`translucent_crystal` + glowing venation runes), and a swirling wind-ribbon
 *   tail tapering flush to y = 0.
 * - Native Option B eyes on `head`: 1-voxel recessed eye socket with dark solid
 *   socket backing, 1-voxel brow ridge overhang above, layered `eye_cornea` (ID 30:
 *   luminous emerald-gold core + crisp corner specular), `eyelid_skin` (ID 31)
 *   upper/rim shutter, and exported pure-data `eyeSockets` (L & R).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amorphous_slime_elemental",
  archetype: "amorphous_slime",
  intelligenceTier: "Medium",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3a6644",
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
        -0.048,
        0.024,
        0.036
      ],
      "max": [
        -0.012,
        0.048,
        0.048
      ]
    },
    "center": [
      -0.03,
      0.036,
      0.042
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "GlowingCore",
    "irisHex": "#7af5c4",
    "eyelidHex": "#4e9e82",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7af5c4",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.024,
        0.024,
        0.036
      ],
      "max": [
        0.06,
        0.048,
        0.048
      ]
    },
    "center": [
      0.042,
      0.036,
      0.042
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "GlowingCore",
    "irisHex": "#7af5c4",
    "eyelidHex": "#4e9e82",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7af5c4",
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


export const ASSET_ID = 'cfam_wind_sprite_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.012;

const RANKS = Object.freeze(['common', 'zephyr_guide']);
const FORMS = Object.freeze(['base', 'gilded_plume']);
const COATS = Object.freeze([null, 'oasis_mist']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'wind_sprite',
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
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.5,
  nightGlow: 0.75,
  moodTint: true,
});
export const eyeProfile = EYE_PROFILE;

export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  wingBind: 'spread',
  idle: 'perch',
  strideHz: 1.4,
  sway: 0.072,
  lateral: 0.044,
  counter: 0.062,
  wingLag: 0.34,
  tailLag: 0.54,
  crestLag: 0.32,
  breathHz: 0.52,
  breath: 0.02,
  curiosity: 0.64,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.26,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: 'nimble_stab',
  emergentActions: EMERGENT_PRIMITIVES,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze([
  {
    channel: 'translucent_crystal',
    parts: [
      'wing_L_shoulder',
      'wing_L_inner',
      'wing_L_wrist',
      'wing_L_tip',
      'wing_R_shoulder',
      'wing_R_inner',
      'wing_R_wrist',
      'wing_R_tip',
      'tail_0',
      'tail_1',
    ],
    note: 'Translucent emerald-cyan and pale-gold gossamer sprite wings and swirling wind-ribbon trail',
  },
  {
    channel: 'emissive_rune',
    parts: ['torso', 'head', 'wing_L_inner', 'wing_R_inner', 'wing_L_tip', 'wing_R_tip', 'tail_1'],
    note: 'Glowing pale-gold wind core, luminous sensory antenna tips, and gossamer wing venation',
  },
]);

// Pure-data Option B eye socket descriptors (head-bone local meters relative to head pivot [0, 35, 1])
const HEAD_PIVOT = Object.freeze([0, 35, 1]);
function makeEyeSocket(side) {
  const s = side === 'L' ? -1 : 1;
  const xMin = Math.min(s * 2, s * 4) * VOXEL_SIZE;
  const xMax = Math.max(s * 2, s * 4) * VOXEL_SIZE;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze({ x: xMin, y: (36 - HEAD_PIVOT[1]) * VOXEL_SIZE, z: (3 - HEAD_PIVOT[2]) * VOXEL_SIZE }),
      max: Object.freeze({ x: xMax, y: (40 - HEAD_PIVOT[1]) * VOXEL_SIZE, z: (6 - HEAD_PIVOT[2]) * VOXEL_SIZE }),
    }),
    center: Object.freeze({
      x: s * 3.0 * VOXEL_SIZE,
      y: (38 - HEAD_PIVOT[1]) * VOXEL_SIZE,
      z: (5.2 - HEAD_PIVOT[2]) * VOXEL_SIZE,
    }),
    facing: Object.freeze({ x: s * 0.42, y: 0.04, z: 0.91 }),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'GlowingCore',
    irisHex: 0x7af5c4,
    eyelidHex: 0x4e9e82,
    nocturnal: true,
  });
}

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.048, 0.024, 0.036]),
      max: Object.freeze([-0.012, 0.048, 0.048]),
    }),
    center: Object.freeze([-0.03, 0.036, 0.042]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'GlowingCore',
    irisHex: '#7af5c4',
    eyelidHex: '#4e9e82',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0.024, 0.036]),
      max: Object.freeze([0.06, 0.048, 0.048]),
    }),
    center: Object.freeze([0.042, 0.036, 0.042]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'GlowingCore',
    irisHex: '#7af5c4',
    eyelidHex: '#4e9e82',
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -18 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([2 * VOXEL_SIZE, -6 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([-2 * VOXEL_SIZE, -6 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 9 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'wind_sprite',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'gilded_plume', regional: null }),
    Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'base', regional: 'oasis_mist' }),
    Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'gilded_plume', regional: 'oasis_mist' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'wind_sprite',
  speciesId: 'wind_sprite',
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
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Luminous emerald-cyan canopy wind sprite with spread gossamer wings, pale-gold core glow, arched antennae, and swirling wind-ribbon tail.',
    }),
    Object.freeze({
      key: 'common_gilded_plume_plain',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'gilded_plume', regional: null }),
      structuralSummary: 'Extended pale-gold feather plumes crowning the antennae and brighter gilded wing veins.',
    }),
    Object.freeze({
      key: 'zephyr_guide_base_oasis_mist',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'base', regional: 'oasis_mist' }),
      structuralSummary: 'Cerulean-teal oasis breeze guide with luminous aqua mist trail and radiant golden chest wisp.',
    }),
    Object.freeze({
      key: 'zephyr_guide_gilded_plume_oasis_mist',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'gilded_plume', regional: 'oasis_mist' }),
      structuralSummary: 'Full oasis-mist zephyr guide adorned with gilded crown plumes and shimmering gossamer wings.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'wind_sprite',
    rank: rawLook.rank === 'zephyr_guide' ? 'zephyr_guide' : 'common',
    specialty: null,
    form: rawLook.form === 'gilded_plume' ? 'gilded_plume' : 'base',
    regional: rawLook.regional === 'oasis_mist' ? 'oasis_mist' : null,
  };
}

function makePalette(look) {
  const oasis = look.regional === 'oasis_mist';
  return {
    bodyCeladon: paint('glaze', oasis ? 0x5ab8c8 : 0x5ec49f),
    bodyJade: paint('glaze', oasis ? 0x3b8ea6 : 0x3b997c),
    bodyPale: paint('plaster', oasis ? 0xc2f2f5 : 0xc6f5de),
    petalDark: paint('glaze', oasis ? 0x265e73 : 0x286b58),
    wingCyan: oasis ? 0x72e2f2 : 0x6ef0c2,
    wingMint: oasis ? 0x9ef0fa : 0xa4fad8,
    wingGold: 0xffe896,
    coreGold: 0xfff4b0,
    runeGlow: oasis ? 0x8ef7ff : 0xa6ffcf,
    socketDark: 0x122622,
    eyeCore: 0x7af5c4,
    eyeBright: 0xfff3a8,
    eyeGlint: 0xffffff,
    eyelidJade: 0x4e9e82,
  };
}

function makeLimits() {
  return Object.freeze({
    pelvis: jointLimits('pelvis', true, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.32, 0.32] }),
    torso: jointLimits('torso', false, { rx: [-0.30, 0.32], ry: [-0.42, 0.42], rz: [-0.26, 0.26], bend: 0.38 }),
    neck: jointLimits('neck', false, { rx: [-0.38, 0.42], ry: [-0.54, 0.54], rz: [-0.28, 0.28], bend: 0.46 }),
    head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.62, 0.62], rz: [-0.32, 0.32], bend: 0.54 }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.46, 0.46], ry: [-0.52, 0.52], rz: [-0.36, 0.36] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.52, 0.52], ry: [-0.58, 0.58], rz: [-0.42, 0.42] }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.72, 0.72], ry: [-0.48, 0.48], rz: [-0.56, 0.56] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.82, 0.34], ry: [-0.32, 0.32], rz: [-0.32, 0.32] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.72, 0.72], ry: [-0.48, 0.48], rz: [-0.56, 0.56] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.82, 0.34], ry: [-0.32, 0.32], rz: [-0.32, 0.32] }),
    wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.58, 0.58], ry: [-0.62, 0.62], rz: [-0.95, 0.95] }),
    wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.58, 0.58], ry: [-0.62, 0.62], rz: [-0.95, 0.95] }),
    wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.48, 0.48], ry: [-0.52, 0.52], rz: [-0.82, 0.82] }),
    wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.48, 0.48], ry: [-0.52, 0.52], rz: [-0.82, 0.82] }),
    wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.40, 0.40], ry: [-0.46, 0.46], rz: [-0.72, 0.72] }),
    wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.40, 0.40], ry: [-0.46, 0.46], rz: [-0.72, 0.72] }),
    wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.32, 0.32], ry: [-0.40, 0.40], rz: [-0.62, 0.62] }),
    wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.32, 0.32], ry: [-0.40, 0.40], rz: [-0.62, 0.62] }),
  });
}

function evalColor(shader, x, y, z) {
  return typeof shader === 'function' ? shader(x, y, z) : shader;
}

function makePartBuilder(r) {
  return (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 1) => {
        const gx = Math.round(x) - a;
        const gy = Math.round(y) - b;
        const gz = Math.round(z) - c;
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, evalColor(color, x, y, z), matKey);
        }
      };
      const rod = (nodes, color, matKey = 1) => {
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const rr = r0 + (r1 - r0) * t;
            const R = Math.ceil(rr);
            const r2 = rr * rr;
            for (let dx = -R; dx <= R; dx++) {
              for (let dy = -R; dy <= R; dy++) {
                for (let dz = -R; dz <= R; dz++) {
                  if (dx * dx + dy * dy + dz * dz > r2) continue;
                  const vx = Math.round(cx + dx);
                  const vy = Math.round(cy + dy);
                  const vz = Math.round(cz + dz);
                  const col = typeof color === 'function' ? color(vx, vy, vz, t) : color;
                  if (col != null) point(vx, vy, vz, col, matKey);
                }
              }
            }
          }
        }
      };
      drawFn({ point, rod });
    });
  };
}

function _w8aOrig_buildVisual(ctx = {}) {
  const id = ctx.id ?? ASSET_ID;
  const lodLevel = ctx.lodLevel ?? 0;
  const look = resolveLook(ctx.look ?? DEFAULT_LOOK);
  const pal = makePalette(look);
  const isGilded = look.form === 'gilded_plume';

  const limits = makeLimits();
  const r = rig(
    id,
    VOXEL_SIZE,
    'floating_ethereal',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      limits,
      motionFit: ctx.motionFit ?? MOTION_FIT,
      motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
    },
  );

  r.bone('root', null, [0, 0, 0]);
  const part = makePartBuilder(r);

  // 1. Pelvis (slender sprite lower waist & layered petal-leaf skirt)
  part('pelvis', 'root', [0, 18, 0], [-7, 11, -7], [7, 23, 7], ({ rod }) => {
    rod([[0, 15.0, 0, 3.6], [0, 21.5, 0, 3.8]], pal.bodyJade);
    // Four delicate petal-lappets flaring outward
    for (const [dx, dz] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
      rod(
        [
          [dx * 2.5, 19.0, dz * 2.5, 2.0],
          [dx * 4.4, 13.8, dz * 4.4, 1.3],
        ],
        (x, y, z) => (y <= 15 ? pal.bodyPale(x, y, z) : pal.bodyCeladon(x, y, z)),
      );
    }
  });

  // 2. Trailing Swirling Wind-Ribbon Tail (`tail_0 -> tail_1`, grounded gently at y = 0)
  part('tail_0', 'pelvis', [0, 14, -1], [-6, 5, -9], [6, 16, 4], ({ rod }) => {
    rod(
      [
        [0, 14.2, -1.0, 3.0],
        [-1.4, 10.2, -3.2, 2.4],
        [0.8, 6.8, -5.2, 1.8],
      ],
      pal.wingCyan,
      'translucent_crystal',
    );
  });

  part('tail_1', 'tail_0', [0, 7, -5], [-6, 0, -13], [6, 9, 2], ({ rod }) => {
    rod(
      [
        [0.8, 7.0, -5.0, 1.8],
        [1.8, 3.8, -7.8, 1.4],
        [0.0, 1.0, -9.8, 1.1],
      ],
      pal.wingMint,
      'translucent_crystal',
    );
    // Luminous golden-jade breeze tip motes touching y = 0
    rod([[0.0, 1.2, -9.8, 0.9], [0.0, 0.5, -11.2, 0.7]], pal.runeGlow, 'emissive_rune');
  });

  // 3. Torso (slender sylph chest with radiant pale-gold wind core)
  part('torso', 'pelvis', [0, 22, 0], [-7, 20, -6], [7, 33, 6], ({ point, rod }) => {
    rod(
      [
        [0, 21.5, 0, 3.8],
        [0, 26.5, 0.3, 4.6],
        [0, 30.8, 0.4, 3.6],
      ],
      (x, y, z) => (z > 2 ? pal.bodyPale(x, y, z) : pal.bodyCeladon(x, y, z)),
    );
    // Leaf-collar mantle around shoulders
    for (const s of [-1, 1]) {
      rod([[s * 2.5, 30.5, 0, 1.8], [s * 5.2, 29.5, -0.5, 1.4]], pal.petalDark);
    }
    // Radiant pale-gold wind heart crystal on chest
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = 25; dy <= 28; dy++) {
        point(dx, dy, 4, (dx === 0 && (dy === 26 || dy === 27)) ? pal.coreGold : pal.wingGold, 'emissive_rune');
      }
    }
  });

  // 4. Neck
  part('neck', 'torso', [0, 31, 0], [-4, 29, -4], [4, 36, 4], ({ rod }) => {
    rod([[0, 30.2, 0.2, 2.2], [0, 34.8, 0.6, 2.0]], pal.bodyPale);
  });

  // 5. Head (delicate sprite head, arched feathery antennae, native Option B recessed glowing eyes)
  part('head', 'neck', [0, 35, 1], [-10, 33, -8], [10, 50, 8], ({ point, rod }) => {
    // Rounded delicate sprite head with recessed 1-voxel eye cavities carved at x = ±2..4, y = 37..38, z = 4..6
    const cx = 0;
    const cy = 38.4;
    const cz = 1.2;
    for (let x = -5; x <= 5; x++) {
      for (let y = 34; y <= 43; y++) {
        for (let z = -4; z <= 6; z++) {
          const nx = (x - cx) / 4.6;
          const ny = (y - cy) / 4.6;
          const nz = (z - cz) / 4.5;
          if (nx * nx + ny * ny + nz * nz > 1.0) continue;
          if (Math.abs(x) >= 2 && Math.abs(x) <= 4 && y >= 37 && y <= 38 && z >= 4) continue;
          const col = y >= 41 || z < -1 ? pal.bodyJade(x, y, z) : pal.bodyPale(x, y, z);
          point(x, y, z, col);
        }
      }
    }

    // Swept leaf-like crown hair & arched moth-sprite antennae with luminous tips
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 2.2, 41.8, -0.5, 1.8],
          [s * 4.5, 40.5, -3.5, 1.4],
          [s * 5.2, 37.5, -5.8, 0.9],
        ],
        pal.petalDark,
      );
      // Graceful upward-sweeping sensory antennae
      rod(
        [
          [s * 1.8, 42.4, 2.0, 1.0],
          [s * 4.8, 46.2, 1.2, 0.85],
          [s * 7.6, 48.2, -1.5, 0.75],
        ],
        isGilded ? pal.wingGold : pal.bodyCeladon,
        isGilded ? 'emissive_rune' : 1,
      );
      // Glowing antenna tip orb
      rod([[s * 7.4, 48.0, -1.4, 1.05], [s * 8.2, 48.6, -2.0, 0.85]], pal.coreGold, 'emissive_rune');

      // Native Option B eyes: solid dark backing (z = 3) + 1-voxel recessed cornea (z = 4) behind flush z = 5 brow/face
      for (let dx = 2; dx <= 4; dx++) {
        for (let dy = 36; dy <= 39; dy++) {
          point(s * dx, dy, 3, pal.socketDark);
        }
      }
      // Reinforce flush forehead & cheek skin rim at z = 5 (normal sprite skin, zero z = 6 goggles)
      for (let dx = 1; dx <= 4; dx++) {
        point(s * dx, 40, 5, pal.bodyJade(s * dx, 40, 5));
        point(s * dx, 35, 5, pal.bodyPale(s * dx, 35, 5));
      }
      for (let dy = 36; dy <= 39; dy++) {
        point(s * 1, dy, 5, pal.bodyPale(s * 1, dy, 5));
      }
      // Layered eye_cornea (ID 30) strictly recessed at z = 4 (1 voxel behind z = 5 face)
      for (let dx = 2; dx <= 4; dx++) {
        for (let dy = 37; dy <= 38; dy++) {
          const isGlint = dx === 2 && dy === 38;
          const isPupil = dx === 3 && dy === 37;
          const col = isGlint ? pal.eyeGlint : (isPupil ? pal.socketDark : pal.eyeBright);
          point(s * dx, dy, 4, col, 'eye_cornea');
        }
      }
      // Flush upper brow & lower orbital rim (`eyelid_skin` at z = 4..5, zero z = 6 overhang)
      for (let dx = 2; dx <= 4; dx++) {
        for (let dz = 4; dz <= 5; dz++) {
          point(s * dx, 39, dz, pal.eyelidJade, 'eyelid_skin');
          point(s * dx, 36, dz, pal.eyelidJade, 'eyelid_skin');
        }
      }
    }
  });

  // 6. Slender Expressive Sprite Arms (`arm_{L,R}_{upper,lower}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xr = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    const [ux0, ux1] = xr(3, 11);
    part(`arm_${side}_upper`, 'torso', [s * 5, 29, 0], [ux0, 22, -3], [ux1, 32, 4], ({ rod }) => {
      rod([[s * 4.8, 29.0, 0.2, 1.5], [s * 8.2, 24.5, 1.4, 1.25]], pal.bodyPale);
    });
    const [lx0, lx1] = xr(5, 13);
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 8, 25, 1], [lx0, 17, -2], [lx1, 27, 7], ({ rod }) => {
      rod([[s * 8.2, 24.5, 1.4, 1.2], [s * 9.4, 20.5, 4.4, 1.05]], pal.bodyCeladon);
      // Small glowing breeze wisp at fingertips
      rod([[s * 9.4, 20.2, 4.6, 0.85], [s * 9.6, 19.6, 5.4, 0.75]], pal.runeGlow, 'emissive_rune');
    });
  }

  // 7. 4-Segment Spread Gossamer Emerald-Cyan & Pale-Gold Wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xr = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    const [sx0, sx1] = xr(2, 11);
    part(`wing_${side}_shoulder`, 'torso', [s * 3, 28, -2], [sx0, 22, -7], [sx1, 34, 0], ({ rod }) => {
      rod([[s * 3.2, 28.0, -2.2, 1.5], [s * 8.8, 30.6, -4.4, 1.3]], pal.wingGold, 'emissive_rune');
      rod([[s * 3.6, 26.2, -2.8, 1.8], [s * 8.6, 26.8, -5.0, 1.7]], pal.wingCyan, 'translucent_crystal');
    });

    const [ix0, ix1] = xr(7, 19);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 9, 30, -4], [ix0, 17, -10], [ix1, 39, -2], ({ point, rod }) => {
      // Upper forewing lobe (translucent emerald-cyan with glowing gold leading vein)
      rod([[s * 8.8, 30.6, -4.4, 1.2], [s * 16.8, 36.2, -6.5, 1.05]], pal.wingGold, 'emissive_rune');
      for (let xi = 9; xi <= 17; xi++) {
        const t = (xi - 9) / 8;
        const yTop = Math.round(30.5 + t * 5.8);
        const yBot = Math.round(23.5 - t * 2.5);
        const zMid = Math.round(-4.6 - t * 2.2);
        for (let y = yBot; y <= yTop; y++) {
          const isVein = y === Math.round((yTop + yBot) * 0.55) || (xi % 4 === 0 && y > yBot + 2);
          point(s * xi, y, zMid, isVein ? pal.wingGold : pal.wingCyan, isVein ? 'emissive_rune' : 'translucent_crystal');
          point(s * xi, y, zMid - 1, pal.wingMint, 'translucent_crystal');
        }
      }
      // Lower hindwing tear-drop lobe
      rod([[s * 9.0, 24.5, -4.8, 1.6], [s * 14.5, 19.5, -6.8, 1.5]], pal.wingMint, 'translucent_crystal');
    });

    const [wx0, wx1] = xr(15, 26);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 17, 34, -6], [wx0, 21, -12], [wx1, 43, -4], ({ point, rod }) => {
      rod([[s * 16.8, 36.2, -6.5, 1.05], [s * 24.2, 40.4, -8.5, 0.9]], pal.wingGold, 'emissive_rune');
      for (let xi = 17; xi <= 24; xi++) {
        const t = (xi - 17) / 7;
        const yTop = Math.round(36.2 + t * 4.2);
        const yBot = Math.round(23.5 + t * 4.5);
        const zMid = Math.round(-6.8 - t * 2.0);
        for (let y = yBot; y <= yTop; y++) {
          const isRim = y >= yTop - 1 || y <= yBot + 1;
          point(s * xi, y, zMid, isRim ? pal.wingMint : pal.wingCyan, 'translucent_crystal');
          point(s * xi, y, zMid - 1, pal.wingCyan, 'translucent_crystal');
        }
      }
    });

    const [tx0, tx1] = xr(22, 32);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 24, 38, -8], [tx0, 27, -14], [tx1, 45, -6], ({ rod }) => {
      rod([[s * 24.0, 39.8, -8.4, 1.2], [s * 30.2, 42.4, -10.4, 0.8]], pal.wingMint, 'translucent_crystal');
      rod([[s * 24.0, 34.5, -8.4, 1.3], [s * 29.2, 35.8, -10.2, 0.75]], pal.wingCyan, 'translucent_crystal');
      rod([[s * 24.0, 30.0, -8.4, 1.1], [s * 27.6, 29.8, -9.8, 0.7]], pal.runeGlow, 'emissive_rune');
    });
  }

  return r.complete();
}

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.78,
  height: 0.60,
  depth: 0.34,
  min: Object.freeze({ x: -0.39, y: 0, z: -0.18 }),
  max: Object.freeze({ x: 0.39, y: 0.60, z: 0.16 }),
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: Object.freeze({ min: DEFAULT_BOUNDS.min, max: DEFAULT_BOUNDS.max }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ id: 'core_socket', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.054, z: 0.048 }) }),
  Object.freeze({ id: 'crown_socket', bone: 'head', offset: Object.freeze({ x: 0, y: 0.108, z: 0 }) }),
]);

function _w8aOrig_createInstance(ctx = {}) {
  return new ArticulatedCreatureSculptBase({
    ...ASSET_ENTRY,
    ...ctx,
    rigCategory: 'floating_ethereal',
    voxelSize: VOXEL_SIZE,
    buildVisual,
    buildRigFn: (_materials, _voxelSize, variantSeed = 0) => buildVisual({ lodLevel: 0, variantSeed }),
    animateRigFn: (rigHandle, animState = 'idle', elapsed = 0) => rigHandle?.animate?.(elapsed, animState) ?? null,
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  contractVersion: CONTRACT_VERSION,
  name: '风灵',
  nameEn: 'Wind Sprite',
  lore: '形如微光羽虫的自然精灵，常随风穿梭林冠，对纯净魔力与歌声颇为好奇。并无强力攻击手段，却能靠微风戏弄旅人或替迷路者带路。',
  category: 'creature',
  subCategory: 'nature_spirit',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze([
    'creature',
    'fauna',
    'sprite',
    'wind_sprite',
    'floating_ethereal',
    'nature_spirit',
    'grove',
    'deep_forest',
    'cliff',
    'oasis',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  geometrySpec: Object.freeze({
    geometryId: `geo_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 180,
    declaredPrimitives: 19,
    maxVertices: 70000,
    declaredVertices: 32000,
    maxDrawCalls: 5,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'translucent_crystal', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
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
  specialMaterialChannels: SPECIAL_MATERIAL_CHANNELS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'floating_ethereal',
    sizeTier: 'small',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'wind_sprite',
    habitats: Object.freeze(['grove', 'deep_forest', 'cliff', 'oasis']),
    eyeProfile: EYE_PROFILE,
    eyeSockets: EYE_SOCKETS,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 1,
    maxHp: 14,
    ac: 14,
    speed: 13.5,
    abilities: Object.freeze({ STR: 3, DEX: 17, CON: 8, INT: 11, WIS: 13, CHA: 15 }),
    actions: Object.freeze(['breeze_tease', 'guiding_gust', 'wind_chime']),
    xpReward: 30,
  }),
  createInstance,
  buildVisual,
  build,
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
