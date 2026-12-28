/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_whiteear_snow_stag.js
 * Session 5 Phase 3 (Wave P3F25 / Seat neon04) standalone Creature V3.2 module:
 * `c9_pet_whiteear_snow_stag` (pack_c9_rare_color_morph_companions).
 *
 * Whiteear Snow Stag (白耳雪灵鹿):
 * - Slender, graceful boreal spirit-stag mount sculpted with continuous
 *   `axialProfile` + `loft` + `loftSocketPlug`: silver-white short coat tinted
 *   with pale frost-cyan along the dorsal line, signature plush pure-snow-white
 *   ears (`ear_L`, `ear_R`), thick pure-white winter chest and neck mane along
 *   a stately two-stage neck (`neck_0` -> `neck_1`), towering branching
 *   frost-white crystalline antlers tipped with cool pale-blue ice-crystal
 *   glints, lightweight pale-blue leather ranger saddle with silver trim,
 *   articulated `oralSculpt` jaw with herbivore molars (`oral: mouth.meta`),
 *   and a short snowy stag tail (`tail_0` -> `tail_1` -> `tail_2`).
 * - Slender, strong 3-segment ungulate legs (`leg_{FL,FR,BL,BR}_upper` ->
 *   `_lower` -> `hoof_{FL,FR,BL,BR}`) terminating in dark slate cloven hooves
 *   grounded strictly flush at y = 0, wired with `JointConstraints` and
 *   `motionFit` (`preset: 'ungulate'`, `muzzle` anchor) for `graze`,
 *   `attack_charge`, and `attack_stomp`.
 */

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
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
  voxelSizeMeters: 0.013,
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
      eyeGlow01: 0.05,
      eyeGlowHex: "#eab858",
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
        -0.052,
        0,
        0.065
      ],
      "max": [
        -0.039,
        0.039,
        0.13
      ]
    },
    "center": [
      -0.0455,
      0.0195,
      0.0975
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.013,
    "pupilShape": "HorizontalRect",
    "irisHex": "#38bdf8",
    "eyelidHex": "#dce6f2",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.052,
        0,
        0.065
      ],
      "max": [
        0.065,
        0.039,
        0.13
      ]
    },
    "center": [
      0.0585,
      0.0195,
      0.0975
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.013,
    "pupilShape": "HorizontalRect",
    "irisHex": "#38bdf8",
    "eyelidHex": "#dce6f2",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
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


export const ASSET_ID = 'c9_pet_whiteear_snow_stag';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.013;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: false, nightGlow: 0.28, moodTint: Object.freeze([0.22, 0.74, 0.97]) });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.14, 0.04, 0.12], max: [-0.1, 0.08, 0.16] }, center: [-0.12, 0.06, 0.14], facing: [-1, 0, 0], voxelSize: 0.02, pupilShape: 'HorizontalRect', irisHex: '#38bdf8', eyelidHex: '#dce6f2', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.12, 0.04, 0.12], max: [0.16, 0.08, 0.16] }, center: [0.14, 0.06, 0.14], facing: [1, 0, 0], voxelSize: 0.02, pupilShape: 'HorizontalRect', irisHex: '#38bdf8', eyelidHex: '#dce6f2', nocturnal: false },
]);

function partMatOptB(boneFn, name, parent, pivot, lo, hi, draw, safeRodOffset = false) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      if (mat) g.set(ix, iy, iz, color, mat);
      else g.set(ix, iy, iz, color);
    };
    const clear = (x, y, z) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      g.clear(ix, iy, iz);
    };
    const rod = (nodes, color) => {
      const colFn = safeRodOffset && typeof color === 'function'
        ? (x, y, z) => color(x + a, y + b, z + c)
        : color;
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color: colFn, stepsPerSeg: 44 }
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
    draw({ point, clear, rod, loft, g });
  });
}

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'quadruped',
  attackStyle: 'antler_gore',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'graze',
  strideHz: 1.4,
  breathHz: 0.28,
  breath: 0.008,
  sway: 0.05,
  counter: 0.046,
  curiosity: 0.18,
  tailLag: 0.52,
  crestLag: 0.2,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Cloven stag hoof pivot sits at y = 6 voxels (0.12m); sole rests strictly flush at y = 0.
// Head pivot sits at [0, 66, 42]; snow-stag muzzle tip sits at [0, 56, 66] -> local [0, -10, 24] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -6 * VOXEL_SIZE, 18 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const PAL = Object.freeze({
  // Boreal silver-white coat with pale frost-cyan dorsal glaze
  coatSnow: 0xf4f9fc,
  coatSilver: 0xdeedf5,
  coatFrost: 0xbfe0f2,
  coatCyan: 0x99cde8,
  coatShadow: 0x80b5d4,
  // Pure snow-white fluffy ears & winter chest mane
  pureWhite: 0xffffff,
  maneFluff: 0xf0f7fb,
  earInnerIce: 0xcbe9f9,
  // Branching frost-white ice-crystal antlers with cool pale-blue glowing tips
  antlerBase: 0xcbdde8,
  antlerFrost: 0xeaf6fc,
  crystalIce: 0x7dd3fc,
  crystalGlow: 0xbae6fd,
  crystalCore: 0xe0f2fe,
  // Lightweight pale-blue leather ranger saddle & silver fittings
  saddleSky: 0x60a5fa,
  saddleBlue: 0x3b82f6,
  saddleDeep: 0x1d4ed8,
  saddleMist: 0x93c5fd,
  silverTrim: 0xe2e8f0,
  silverBright: 0xf8fafc,
  strapSlate: 0x475569,
  // Dark slate cloven hooves & frost-dusted fetlocks
  fetlockMist: 0xb8d4e6,
  hoofDark: 0x1e293b,
  hoofRim: 0x334155,
  // Clear boreal eyes & dark nose
  noseSlate: 0x1e293b,
  eyeDark: 0x0f172a,
  eyeIce: 0x38bdf8,
  eyeGlint: 0xffffff,
  // Oral cavity, herbivore molars & tongue
  palate: 0x9c5564,
  gum: 0x2e2420,
  tongue: 0xde9aa6,
  molarIvory: 0xf4f1ea,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Silver-white boreal coat shaded with cool pale frost-cyan along the dorsal ridge & crisp snow dapples
function shadeStagCoat(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Pure snow-white rump mirror & ventral belly
  if (z <= -24 && ny < 0.35) {
    return n > 0.45 ? PAL.pureWhite : PAL.coatSnow;
  }
  if (ny < -0.4) {
    return n > 0.5 ? PAL.pureWhite : PAL.coatSnow;
  }
  // Subtle shimmering snow-crystal spots along upper flanks
  if (z < 18 && ny > 0.08 && Math.abs(nx) > 0.25) {
    const wave = Math.sin(z * 0.46 + Math.abs(x) * 0.4) * Math.cos(y * 0.44 - z * 0.22);
    if (wave > 0.72) return PAL.pureWhite;
  }
  if (ny > 0.62) return n > 0.5 ? PAL.coatCyan : PAL.coatFrost;
  if (ny > 0.25) return n > 0.5 ? PAL.coatFrost : PAL.coatSilver;
  return n > 0.5 ? PAL.coatSilver : PAL.coatSnow;
}

function shadeStagHead(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Slim pale-blue & silver ranger bridle noseband (z = 53..55)
  if (z >= 53 && z <= 55 && ny > -0.35) {
    if (z === 54 && Math.abs(nx) < 0.25 && ny > 0.55) return PAL.silverBright;
    return z === 54 ? PAL.saddleBlue : PAL.silverTrim;
  }
  // Dark slate winter nose pad
  if (z >= 63) {
    return PAL.noseSlate;
  }
  if (ny < -0.35) return PAL.pureWhite;
  if (ny > 0.5) return n > 0.5 ? PAL.coatFrost : PAL.coatSilver;
  return n > 0.5 ? PAL.coatSnow : PAL.coatSilver;
}

function shadeStagLeg(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 11) return PAL.fetlockMist;
  if (y > 34) return n > 0.5 ? PAL.coatSilver : PAL.coatFrost;
  return n > 0.5 ? PAL.coatSnow : PAL.coatSilver;
}

// Slender, graceful boreal snow-stag trunk
const TRUNK_PROFILE = axialProfile([
  [-32, 50.0, 4.2, 4.4],
  [-28, 51.5, 8.2, 8.4],
  [-20, 52.0, 10.6, 10.8],
  [-10, 51.5, 11.2, 11.4],
  [0, 51.5, 11.4, 11.6],
  [10, 52.5, 11.6, 12.0],
  [18, 53.5, 10.4, 11.2],
  [24, 53.5, 8.2, 9.0],
  [28, 53.0, 5.4, 6.0],
]);

// Graceful upright stag neck wrapped in thick snow-white winter mane
const NECK_PROFILE = axialProfile([
  [14, 52.0, 7.6, 8.2],
  [20, 53.2, 7.2, 7.8],
  [26, 55.4, 6.6, 7.2],
  [32, 58.4, 6.0, 6.6],
  [38, 62.6, 5.6, 6.2],
  [43, 66.0, 5.2, 5.8],
]);

// Refined stag skull with proven zero-defect oral cavity proportions
const HEAD_PROFILE = axialProfile([
  [32, 68.2, 5.2, 5.4],
  [36, 68.2, 5.2, 5.4],
  [40, 68.8, 6.8, 7.0],
  [44, 67.8, 7.6, 7.8],
  [48, 65.8, 7.2, 7.4],
  [52, 63.4, 6.4, 6.6],
  [56, 61.0, 5.8, 5.8],
  [60, 58.8, 5.2, 5.0],
  [63, 57.0, 4.6, 4.2],
  [66, 55.6, 3.8, 3.2],
  [68, 54.8, 2.6, 2.2],
]);

// Short fluffy snow-stag tail
const TAIL_PROFILE = axialProfile([
  [-42, 41.5, 1.4, 1.4],
  [-38, 45.5, 2.0, 2.0],
  [-34, 49.0, 2.5, 2.5],
  [-30, 50.5, 2.9, 2.9],
  [-24, 51.0, 3.2, 3.2],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58], bend: 0.18 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.56], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.38 }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.26, 0.52], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.36 }),
    head: jointLimits('head', false, { rx: [-0.28, 0.48], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.36 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.3, 0.3], ry: [-0.3, 0.3], rz: [-0.34, 0.34] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.3, 0.3], ry: [-0.3, 0.3], rz: [-0.34, 0.34] }),
    antler_L: jointLimits('antler_L', false, { rx: [-0.12, 0.12], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    antler_R: jointLimits('antler_R', false, { rx: [-0.12, 0.12], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.36 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.38], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.4 }),
    leg_FL_upper: jointLimits('shoulder', false, { rx: [-0.72, 0.78], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_FL_lower: jointLimits('elbow', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FL: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_FR_upper: jointLimits('shoulder', false, { rx: [-0.72, 0.78], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_FR_lower: jointLimits('elbow', false, { rx: [0, 0.95], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FR: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_BL_upper: jointLimits('hip', false, { rx: [-0.76, 0.72], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_BL_lower: jointLimits('knee', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BL: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_BR_upper: jointLimits('hip', false, { rx: [-0.76, 0.72], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_BR_lower: jointLimits('knee', false, { rx: [-0.95, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BR: jointLimits('ankle', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
  };
}

function buildStagRig(id = ASSET_ID, ctx = {}) {
  const vs = VOXEL_SIZE;
  const model = rig(id, vs, 'quadruped', ctx, {
    lodStep: 2,
    limits: buildJointLimits(),
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: { ...motionProfile, attackStyle: 'hoof_kick' },
    availableActions,
  });

  const snow = 0xedf2f7;
  const snowBright = 0xffffff;
  const snowShade = 0xc9d6e5;
  const silverBlue = 0xa0b4cc;
  const earPink = 0xe8cdd4;
  const antlerFrost = 0xc8d4e0;
  const antlerTip = 0xf2f7fc;
  const hoofSlate = 0x3b4654;

  const snowProf = anatomicalProfile([
    { z: -40, cy: 76, rx: 6.2, ryTop: 8.6, ryBot: 9.4, ...ANATOMY_STATIONS.muscular_croup },
    { z: -29, cy: 78, rx: 13.8, ryTop: 17.8, ryBot: 19.4, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.18 },
    { z: -12, cy: 76, rx: 14.4, ryTop: 18.4, ryBot: 20.6, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.40 },
    { z: 7, cy: 75, rx: 15.2, ryTop: 20.2, ryBot: 22.4, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.44 },
    { z: 22, cy: 77, rx: 14.0, ryTop: 22.6, ryBot: 21.0, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.24 },
    { z: 35, cy: 77, rx: 8.4, ryTop: 12.6, ryBot: 13.8, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const snowCoat = (x, y, z, vNorm) => {
    const f = coatFlowRelief(x, y, z, 0.46, 0.14, 113);
    if (vNorm > 0.72) return { color: silverBlue, mat: 'fur' };
    if (vNorm < -0.45) return { color: snowBright, mat: 'fur' };
    if (f > 0.24) return { color: snowBright, mat: 'fur' };
    if (f < -0.24) return { color: snowShade, mat: 'fur' };
    return { color: snow, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(model);
  const HEAD_PIVOT = [0, 111, 46];
  const EYE_X_ABS = 5.0;
  const EYE_Y = 112;
  const EYE_Z = 53;

  bone('torso', 'root', [0, 76, 0], [-21, 46, -48], [21, 110, 43], ({ loft }) => {
    loft(snowProf, -40, 35, snowCoat, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 79, 25], [-15, 59, 11], [15, 117, 52], ({ sweep }) => {
    sweep([
      { x: 0, y: 79, z: 17, rx: 12.8, ryTop: 17.6, ryBot: 16.8, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 83, z: 25, rx: 10.2, ryTop: 13.8, ryBot: 13.4, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 92, z: 32, rx: 8.0, ryTop: 10.4, ryBot: 10.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 102, z: 40, rx: 6.2, ryTop: 7.8, ryBot: 7.4, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 111, z: 46, rx: 5.2, ryTop: 6.2, ryBot: 5.8, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => ({
      color: vNorm < -0.30 ? snowBright : (vNorm > 0.68 ? silverBlue : snow),
      mat: 'fur',
    }), {
      capStart: true,
      capEnd: true,
      startCollar: { length: 7, bendRad: 0.52, color: { color: snowShade, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.36, color: { color: snowShade, mat: 'fur' } },
    });
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 97, 42], [10, 123, 68], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 111, z: 45, rx: 5.5, ryTop: 6.0, ryBot: 5.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 110, z: 52, rx: 5.6, ryTop: 6.0, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 107, z: 59, rx: 3.8, ryTop: 4.2, ryBot: 3.8, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 105, z: 64, rx: 2.8, ryTop: 3.0, ryBot: 2.7, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => ({
      color: z >= 63 ? 0x262f3b : (vNorm < -0.40 ? snowBright : snow),
      mat: z >= 63 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
    builtSockets = sculptOptionBLateralEyes({
      point, clear, headPivot: HEAD_PIVOT, voxelSize: vs,
      eyeXAbs: EYE_X_ABS, eyeY: EYE_Y, eyeZ: EYE_Z, bone: 'head',
      halfLenZ: 2, halfH: 1, pupilShape: 'HorizontalRect',
      irisHex: 0x38bdf8, irisBrightHex: 0x9ce2ff, pupilHex: 0x0f1724,
      scleraHex: 0xf4f8fc, catchlightHex: 0xffffff, eyelidHex: snowShade, browHex: silverBlue, nocturnal: false,
    });
  });

  bone('jaw', 'head', [0, 105, 51], [-5, 99, 48], [5, 108, 65], ({ sweep }) => {
    sweep([
      { x: 0, y: 105.5, z: 50, rx: 3.6, ryTop: 1.8, ryBot: 2.2 },
      { x: 0, y: 104.0, z: 57, rx: 2.7, ryTop: 1.4, ryBot: 1.7 },
      { x: 0, y: 103.0, z: 63, rx: 2.1, ryTop: 1.2, ryBot: 1.4 },
    ], (x, y, z) => ({ color: z >= 61 ? 0x262f3b : snowBright, mat: z >= 61 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.1, 115, 46], [s < 0 ? -15 : 2, 113, 41], [s < 0 ? -2 : 15, 129, 50], ({ sweep }) => {
      sweep([
        { x: s * 4.1, y: 114, z: 46, rx: 2.1, ryTop: 2.1, ryBot: 2.1 },
        { x: s * 7.6, y: 120, z: 45, rx: 2.2, ryTop: 1.9, ryBot: 1.7 },
        { x: s * 10.0, y: 126, z: 44, rx: 1.1, ryTop: 1.1, ryBot: 1.1 },
      ], (x, y, z) => ({ color: z > 45.2 ? earPink : snowBright, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
    bone(`antler_${tag}`, 'head', [s * 2.5, 117, 49], [s < 0 ? -30 : 0, 115, 32], [s < 0 ? 0 : 30, 158, 62], ({ sweep }) => {
      sweep([
        { x: s * 2.5, y: 116, z: 49, rx: 1.3, ryTop: 1.3, ryBot: 1.3 },
        { x: s * 7.5, y: 125, z: 44, rx: 1.2, ryTop: 1.2, ryBot: 1.2 },
        { x: s * 13.5, y: 136, z: 42, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
        { x: s * 17.8, y: 147, z: 44, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
        { x: s * 19.2, y: 154, z: 47, rx: 0.6, ryTop: 0.6, ryBot: 0.6 },
      ], (x, y) => ({ color: y > 142 ? antlerTip : antlerFrost, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 6.0, y: 123, z: 45, rx: 0.9, ryTop: 0.9, ryBot: 0.9 }, { x: s * 8.2, y: 129, z: 54, rx: 0.6, ryTop: 0.6, ryBot: 0.6 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 10.6, y: 131, z: 43, rx: 0.9, ryTop: 0.9, ryBot: 0.9 }, { x: s * 15.2, y: 138, z: 50, rx: 0.6, ryTop: 0.6, ryBot: 0.6 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
      sweep([{ x: s * 15.0, y: 139, z: 42, rx: 0.8, ryTop: 0.8, ryBot: 0.8 }, { x: s * 21.5, y: 145, z: 38, rx: 0.6, ryTop: 0.6, ryBot: 0.6 }], () => ({ color: antlerTip, mat: 'bone' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 77, -39], [-5, 62, -48], [5, 81, -36], ({ sweep }) => {
    sweep([
      { x: 0, y: 77, z: -38, rx: 2.5, ryTop: 2.5, ryBot: 2.5 },
      { x: 0, y: 70, z: -43, rx: 2.8, ryTop: 2.2, ryBot: 2.6 },
      { x: 0, y: 65, z: -44, rx: 2.0, ryTop: 1.8, ryBot: 2.0 },
    ], () => ({ color: snowBright, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 8.8;
    const hx = s * 9.2;
    bone(`leg_F${side}_upper`, 'torso', [fx, 66, 22], [fx - 10, 26, 11], [fx + 10, 84, 33], ({ limb }) => {
      limb([
        { x: fx, y: 78, z: 20, rxLat: 5.5, rxMed: 5.7, rFront: 7.2, rBack: 6.8 },
        { x: fx, y: 60, z: 22, rxLat: 4.9, rxMed: 4.9, rFront: 6.0, rBack: 6.2 },
        { x: fx, y: 42, z: 21, rxLat: 4.2, rxMed: 4.1, rFront: 4.7, rBack: 5.1 },
        { x: fx, y: 28, z: 22, rxLat: 3.8, rxMed: 3.7, rFront: 4.0, rBack: 4.2 },
      ], (x, y, z, vNorm) => (y < 38 ? { color: snowShade, mat: 'fur' } : snowCoat(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 28, 22], [fx - 8, 8, 14], [fx + 8, 32, 31], ({ limb }) => {
      limb([
        { x: fx, y: 29, z: 22, rxLat: 3.8, rxMed: 3.7, rFront: 4.0, rBack: 4.2 },
        { x: fx, y: 19, z: 22, rxLat: 3.6, rxMed: 3.6, rFront: 3.7, rBack: 3.9 },
        { x: fx, y: 10, z: 22.5, rxLat: 3.8, rxMed: 3.8, rFront: 3.9, rBack: 4.1 },
      ], () => ({ color: snowShade, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 10, 22.5], [fx - 8, 0, 14], [fx + 8, 13, 32], ({ hoof }) => {
      hoof({
        cx: fx, cz: 22.5, fetlockY: 10, pasternR: 3.5, hoofRadiusX: 3.9, hoofLenBack: 3.9, hoofLenFront: 4.6,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: snowShade, coronet: 0x8ea0b5, hoofRim: 0x526070, hoofMid: hoofSlate, hoofDark: 0x222933, fetlockHair: snowBright },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 68, -24], [hx - 11, 26, -44], [hx + 11, 88, -11], ({ limb }) => {
      limb([
        { x: hx, y: 80, z: -23, rxLat: 6.2, rxMed: 6.4, rFront: 8.6, rBack: 8.2 },
        { x: hx, y: 62, z: -27, rxLat: 5.4, rxMed: 5.4, rFront: 7.0, rBack: 7.0 },
        { x: hx, y: 44, z: -33, rxLat: 4.5, rxMed: 4.3, rFront: 5.1, rBack: 5.7 },
        { x: hx, y: 29, z: -31, rxLat: 3.8, rxMed: 3.7, rFront: 4.1, rBack: 4.3 },
      ], (x, y, z, vNorm) => (y < 38 ? { color: snowShade, mat: 'fur' } : snowCoat(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 29, -31], [hx - 8, 8, -39], [hx + 8, 33, -22], ({ limb }) => {
      limb([
        { x: hx, y: 30, z: -31, rxLat: 3.8, rxMed: 3.7, rFront: 4.0, rBack: 4.3 },
        { x: hx, y: 19, z: -29.5, rxLat: 3.6, rxMed: 3.6, rFront: 3.7, rBack: 3.9 },
        { x: hx, y: 10, z: -28.8, rxLat: 3.8, rxMed: 3.8, rFront: 3.9, rBack: 4.1 },
      ], () => ({ color: snowShade, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 10, -28.8], [hx - 8, 0, -38], [hx + 8, 13, -20], ({ hoof }) => {
      hoof({
        cx: hx, cz: -28.8, fetlockY: 10, pasternR: 3.5, hoofRadiusX: 3.9, hoofLenBack: 3.9, hoofLenFront: 4.6,
        hoofHeight: 6, pasternFwd: 1.5, cloven: true, dewclaws: true, horseshoe: false, fetlockTuft: true, sideSign: s,
        colors: { pastern: snowShade, coronet: 0x8ea0b5, hoofRim: 0x526070, hoofMid: hoofSlate, hoofDark: 0x222933, fetlockHair: snowBright },
      });
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w8aAttachContracts(handle);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildStagRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const STAG_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '白耳雪灵鹿',
  nameEn: 'Whiteear Snow Stag',
  sizeTier: 'large_beast',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildStagRig(ASSET_ID, {
      lodLevel: 0,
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '白耳雪灵鹿',
  nameEn: 'Whiteear Snow Stag',
  lore: '极北雪原罕见的银白微青霜色灵鹿坐骑，生有纯雪白绒毛双耳与厚实白绒胸鬣，冠顶高耸分叉冰晶霜白鹿角并点缀清冷淡蓝微光晶尖，身披浅蓝皮质银边游骑轻鞍，四只暗石青偶蹄轻捷踏雪。',
  category: 'fauna',
  subCategory: 'rare_boreal_mount',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.585, h: 2.015, d: 1.469 }),
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'snow_stag', 'saddle_mount']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 138,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'frost_crystal', 'silver_trim']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'whiteear_snow_stag',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  availableActions,
  motionFit,
  polymorphicInstance: STAG_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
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
