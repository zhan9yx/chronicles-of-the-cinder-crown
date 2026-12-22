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
        -0.14,
        0.04,
        0.12
      ],
      "max": [
        -0.1,
        0.08,
        0.16
      ]
    },
    "center": [
      -0.12,
      0.06,
      0.14
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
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
        0.12,
        0.04,
        0.12
      ],
      "max": [
        0.16,
        0.08,
        0.16
      ]
    },
    "center": [
      0.14,
      0.06,
      0.14
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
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
export const VOXEL_SIZE = 0.02;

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
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -10 * VOXEL_SIZE, 24 * VOXEL_SIZE]),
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
    torso: jointLimits('torso', false, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.18 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.56], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.38 }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.26, 0.52], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.36 }),
    head: jointLimits('head', false, { rx: [-0.28, 0.48], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.36 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.3, 0.3], ry: [-0.3, 0.3], rz: [-0.34, 0.34] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.3, 0.3], ry: [-0.3, 0.3], rz: [-0.34, 0.34] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.36 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.38], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.4 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.56, 0.64], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.78], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.56, 0.64], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.78], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.54, 0.6], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.74, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.54, 0.6], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.74, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
  };
}

function buildStagRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated snow-stag mouth with herbivore molars & tongue via oralSculpt
  const hinge = [0, 64, 46];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge,
    lip: (z) => Math.round(64.0 - Math.max(0, z - 46) * 0.42),
    tip: 66,
    skin: shadeStagHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const torsoPlug = loftSocketPlug(TRUNK_PROFILE, -2, -1, 0.26, 3);
  const neck0Plug = loftSocketPlug(NECK_PROFILE, 22, -1, 0.36, 3);
  const neck1Plug = loftSocketPlug(NECK_PROFILE, 34, -1, 0.36, 3);
  const headPlug = loftSocketPlug(HEAD_PROFILE, 42, -1, 0.4, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -30, 1, 0.36, 2);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -34, 1, 0.4, 2);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: buildJointLimits(),
    motionFit,
    motionProfile,
    availableActions,
    lodStep: 2,
  });

  const part = sculptor(model);

  // 1. PELVIS (slender frost-cyan & silver-white hindquarters with snow-white rump mirror, z = -32..0)
  part('pelvis', 'root', [0, 51, -16], [-13, 37, -34], [13, 65, 2], (draw) => {
    draw.loft(TRUNK_PROFILE, -32, 0, shadeStagCoat);
  });

  // 2. TORSO (lithe ribcage + lightweight pale-blue leather ranger saddle with silver trim, z = -2..28)
  part('torso', 'pelvis', [0, 51, -2], [-15, 37, torsoPlug.from - 1], [15, 70, 30], (draw) => {
    torsoPlug.draw(draw.loft, () => PAL.coatSilver);
    draw.loft(TRUNK_PROFILE, -2, 28, shadeStagCoat);

    // Sleek pale-blue leather ranger light saddle (z = -9..+9)
    for (let z = -9; z <= 9; z++) {
      const [yc, rx, ry] = TRUNK_PROFILE(z);
      for (let x = -11; x <= 11; x++) {
        const normX = x / Math.max(1, rx);
        if (Math.abs(normX) > 0.92) continue;
        const ySurf = Math.round(yc + ry * Math.sqrt(Math.max(0.04, 1 - normX * normX)));
        const ax = Math.abs(x);
        const isBorder = Math.abs(z) >= 8 || ax >= 9;
        const isStitch = !isBorder && ((x + z) % 4 === 0) && ax >= 3;
        const col = isBorder
          ? (x + z) % 2 === 0
            ? PAL.silverBright
            : PAL.silverTrim
          : isStitch
            ? PAL.saddleMist
            : ax <= 4
              ? PAL.saddleBlue
              : PAL.saddleSky;
        draw.point(x, ySurf + 1, z, col);
        if (ax <= 6 && Math.abs(z) <= 6) {
          draw.point(x, ySurf + 2, z, Math.abs(z) === 6 ? PAL.silverTrim : PAL.saddleSky);
        }
      }
      // Trim pale-blue leather side flaps & slim silver-buckled girth strap
      for (const s of [-1, 1]) {
        const xFlap = Math.round(s * (rx + 0.5));
        if (z >= -5 && z <= 5) {
          for (let y = 45; y <= 55; y++) {
            const isRim = y === 45 || Math.abs(z) === 5;
            const isEmblem = y === 50 && Math.abs(z) <= 1;
            draw.point(xFlap, y, z, isRim ? PAL.silverTrim : isEmblem ? PAL.silverBright : PAL.saddleSky);
          }
        }
        if (z >= 1 && z <= 2) {
          for (let y = 40; y <= 45; y++) {
            draw.point(xFlap, y, z, y === 43 && z === 1 ? PAL.silverBright : PAL.strapSlate);
          }
        }
      }
    }
    // Low streamlined ranger pommel (z = 7) and cantle (z = -7) edged in silver
    for (let x = -4; x <= 4; x++) {
      const arch = Math.round(2.4 * (1 - (x / 5) * (x / 5)));
      for (let dy = 0; dy <= arch; dy++) {
        const col = dy === arch ? PAL.silverBright : PAL.saddleDeep;
        draw.point(x, 64 + dy, 7, col);
        draw.point(x, 63 + dy, -7, col);
      }
    }
  });

  // 3. NECK_0 (graceful lower stag neck draped in thick pure-white fluffy winter chest mane, z = 22..35)
  part('neck_0', 'torso', [0, 53, 22], [-10, 40, neck0Plug.from - 1], [10, 68, 37], (draw) => {
    neck0Plug.draw(draw.loft, () => PAL.pureWhite);
    draw.loft(NECK_PROFILE, 22, 35, shadeStagCoat);
    // Thick pure-snow-white winter chest & throat ruff
    draw.rod(
      [
        [0, 44.5, 22, 5.0],
        [0, 47.0, 28, 4.6],
        [0, 51.8, 34, 4.0],
      ],
      (x, y, z) => (hash3(x, y, z) > 0.4 ? PAL.pureWhite : PAL.maneFluff),
    );
    // Subtle silver frost bell hanging at the chest collar (z = 27..29, y = 42..44)
    for (let x = -1; x <= 1; x++) {
      for (let y = 42; y <= 44; y++) {
        draw.point(x, y, 28, y === 42 ? PAL.crystalIce : PAL.silverBright);
      }
    }
  });

  // 4. NECK_1 (upper stag neck with cascading snow-white mane meeting the skull, z = 34..43)
  part('neck_1', 'neck_0', [0, 58, 34], [-9, 49, neck1Plug.from - 1], [9, 73, 45], (draw) => {
    neck1Plug.draw(draw.loft, () => PAL.pureWhite);
    draw.loft(NECK_PROFILE, 34, 43, shadeStagCoat);
    draw.rod(
      [
        [0, 55.2, 36, 3.6],
        [0, 60.2, 41, 3.0],
      ],
      (x, y, z) => ((y + z) % 2 === 0 ? PAL.pureWhite : PAL.maneFluff),
    );
  });

  // 5. HEAD (refined snow-stag skull + towering branching frost-white ice-crystal antlers)
  partMatOptB(model.bone, 'head', 'neck_1', [0, 66, 42], [-26, 52, 24], [26, 106, 70], (draw) => {
    // Transverse cheek/jowl housing rod BEFORE headPlug & draw.loft(..., mouth.upper)
    draw.rod([[-6.6, 64.5, 44.0, 4.4], [6.6, 64.5, 44.0, 4.4]], () => PAL.coatSilver);
    headPlug.draw(draw.loft, () => PAL.coatSilver);
    const isOral = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
    draw.loft(HEAD_PROFILE, 38, 68, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.55 || z >= 63)) return shadeStagHead(x, y, z, v, u);
      return c;
    });

    // Option B locked living stag eyes at exact original coordinates (s*6..7, y=68..70, z=48..49)
    for (const s of [-1, 1]) {
      for (let dz = 48; dz <= 49; dz++) {
        for (let dy = 68; dy <= 70; dy++) {
          draw.clear(s * 7, dy, dz);
          draw.clear(s * 8, dy, dz);
        }
      }
      for (let dz = 48; dz <= 49; dz++) {
        for (let dy = 68; dy <= 69; dy++) {
          draw.point(s * 5, dy, dz, 0x0a1220);
          const isGlint = dy === 69 && dz === 49;
          const isIris = dy === 68 && dz === 49;
          const col = isGlint ? PAL.eyeGlint : isIris ? PAL.eyeIce : PAL.eyeDark;
          draw.point(s * 6, dy, dz, col, 'eye_cornea');
          draw.point(s * 7, dy, dz, col, 'eye_cornea');
        }
        draw.point(s * 6, 70, dz, 0xdce6f2, 'eyelid_skin');
        draw.point(s * 7, 70, dz, 0xdce6f2, 'eyelid_skin');
        draw.point(s * 6, 71, dz, 0xc4d4e8, 'eyelid_skin');
      }
    }

    // Towering branching frost-white ice-crystal antlers with cool pale-blue crystal tips
    for (const s of [-1, 1]) {
      // Sweeping main frost-white antler beam soaring skyward (y = 74..103)
      draw.rod(
        [
          [s * 3.5, 74.0, 43.0, 1.7],
          [s * 8.5, 80.0, 40.5, 1.5],
          [s * 15.0, 87.5, 36.0, 1.3],
          [s * 20.0, 95.5, 31.0, 1.05],
          [s * 22.0, 103.0, 28.0, 0.8],
        ],
        (x, y) =>
          y > 98
            ? PAL.crystalIce
            : y > 93
              ? PAL.crystalGlow
              : y < 78
                ? PAL.antlerBase
                : PAL.antlerFrost,
      );
      // Tine 1: Forward-curving frost brow tine with shimmering ice tip
      draw.rod(
        [
          [s * 6.5, 78.0, 41.5, 1.15],
          [s * 9.0, 82.0, 47.0, 0.95],
          [s * 10.0, 87.0, 51.0, 0.75],
        ],
        (x, y) => (y >= 85 ? PAL.crystalIce : y >= 82 ? PAL.crystalGlow : PAL.antlerFrost),
      );
      // Tine 2: Tall upright mid-beam bez tine with pale-blue crystal point
      draw.rod(
        [
          [s * 12.5, 84.5, 37.5, 1.1],
          [s * 14.5, 91.5, 41.0, 0.9],
          [s * 15.0, 98.5, 43.5, 0.7],
        ],
        (x, y) => (y >= 96 ? PAL.crystalIce : y >= 92 ? PAL.crystalCore : PAL.antlerFrost),
      );
      // Tine 3: Upper crown fork tine
      draw.rod(
        [
          [s * 17.5, 91.5, 33.5, 1.0],
          [s * 22.0, 97.5, 36.5, 0.85],
          [s * 23.5, 103.0, 38.5, 0.65],
        ],
        (x, y) => (y >= 100 ? PAL.crystalIce : PAL.crystalGlow),
      );
      // Delicate shimmering ice-crystal facets glinting along upper antler forks
      for (const [cx, cy, cz] of [
        [s * 10, 87, 51],
        [s * 15, 99, 44],
        [s * 22, 103, 28],
        [s * 24, 103, 39],
      ]) {
        draw.point(cx, cy + 1, cz, PAL.crystalCore);
        draw.point(cx, cy, cz, PAL.crystalIce);
      }
    }
  });

  // 6. JAW (articulated lower stag jaw with herbivore molars & tongue via oralSculpt)
  part('jaw', 'head', hinge, [-9, 51, 42], [9, 68, 67], (draw) => {
    const isOralJaw = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
    draw.loft(HEAD_PROFILE, 45, 67, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralJaw(c) && (Math.abs(u) >= 0.55 || depth <= 1.2 || z >= 63)) return shadeStagHead(x, y, z, v, u);
      return c;
    });
    for (const s of [-1, 1]) {
      for (const zm of [54, 57, 60]) {
        draw.point(s * 3, 57, zm, PAL.molarIvory);
      }
    }
  });

  // 7-8. SIGNATURE PURE-SNOW-WHITE FLUFFY EARS (`ear_L`, `ear_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -16 : 4;
    const x1 = s < 0 ? -4 : 16;
    part(`ear_${tag}`, 'head', [s * 6, 71, 39], [x0, 69, 35], [x1, 80, 42], (draw) => {
      draw.rod(
        [
          [s * 6.0, 71.5, 39.0, 2.1],
          [s * 10.2, 74.8, 38.2, 1.9],
          [s * 14.0, 77.8, 37.6, 1.1],
        ],
        (x, y, z) => (z > 39 ? PAL.earInnerIce : PAL.pureWhite),
      );
    });
  }

  // 9-11. SHORT FLUFFY SNOWY STAG TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 50, -30], [-4, 46, -36], [4, 54, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => PAL.pureWhite);
    draw.loft(TAIL_PROFILE, -34, -30, () => PAL.pureWhite);
  });

  part('tail_1', 'tail_0', [0, 49, -34], [-4, 38, -44], [4, 52, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => PAL.pureWhite);
    draw.loft(TAIL_PROFILE, -42, -34, (x, y, z) => (z <= -38 && y < 42 ? PAL.coatCyan : PAL.pureWhite));
  });

  // 12-23. FOUR SLENDER STRONG STAG LEGS & DARK SLATE CLOVEN HOOVES FLUSH AT y = 0
  const legs = [
    ['FL', 'torso', -1, 14, 15],
    ['FR', 'torso', 1, 14, 15],
    ['BL', 'pelvis', -1, -20, -22],
    ['BR', 'pelvis', 1, -20, -22],
  ];

  for (const [idTag, parentBone, s, zHip, zFoot] of legs) {
    const xHip = s * 8;
    const xKnee = s * 8;
    const xFoot = s * 8;
    const xMin = xHip - 5;
    const xMax = xHip + 5;
    const zMin = Math.min(zHip, zFoot) - 6;
    const zMax = Math.max(zHip, zFoot) + 6;
    const isRear = idTag.startsWith('B');

    // Slender athletic upper leg (y = 26..48)
    part(`leg_${idTag}_upper`, parentBone, [xHip, 45, zHip], [xMin, 24, zMin], [xMax, 51, zMax], (draw) => {
      draw.rod(
        [
          [xHip, 47.0, zHip, isRear ? 4.0 : 3.5],
          [xHip, 37.5, isRear ? zHip - 1.5 : zHip + 0.5, isRear ? 3.2 : 2.8],
          [xKnee, 27.5, zFoot, 2.3],
        ],
        shadeStagLeg,
      );
    });

    // Trim lower cannon bone descending cleanly to the fetlock (y = 5..29)
    part(`leg_${idTag}_lower`, `leg_${idTag}_upper`, [xKnee, 27, zFoot], [xMin, 4, zMin], [xMax, 30, zMax], (draw) => {
      draw.rod(
        [
          [xKnee, 28.0, zFoot, 2.2],
          [xFoot, 17.5, zFoot, 1.8],
          [xFoot, 6.0, zFoot, 1.9],
        ],
        shadeStagLeg,
      );
    });

    // Neat dark slate cloven stag hoof resting strictly flush at y = 0 (y = 0..7)
    part(`hoof_${idTag}`, `leg_${idTag}_lower`, [xFoot, 6, zFoot], [xMin, 0, zMin], [xMax, 8, zMax + 2], (draw) => {
      for (let y = 0; y <= 6; y++) {
        const r = y <= 2 ? 2.2 : 1.9;
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 3; dz++) {
            // Subtle front cloven cleft at dx = 0, dz >= 2
            if (y <= 3 && dx === 0 && dz >= 2) continue;
            if (dx * dx + (dz - 0.3) * (dz - 0.3) <= r * r + 0.4) {
              const col = y >= 5 ? PAL.fetlockMist : y === 4 ? PAL.hoofRim : PAL.hoofDark;
              draw.point(xFoot + dx, y, zFoot + dz, col);
            }
          }
        }
      }
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = availableActions;

  return handle;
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
  worldSize: Object.freeze({ w: 1.0, h: 2.1, d: 2.24 }),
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
