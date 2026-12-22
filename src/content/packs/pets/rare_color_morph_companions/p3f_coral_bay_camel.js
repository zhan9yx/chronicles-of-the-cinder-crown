/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_coral_bay_camel.js
 * Session 5 Phase 3 (Wave P3F21 / Seat neon04) standalone Creature V3.2 module:
 * `c9_pet_coral_bay_camel` (pack_c9_rare_color_morph_companions).
 *
 * Coral Bay Camel (珊瑚海湾驼):
 * - Rare coastal caravan mount sculpted with continuous `axialProfile` + `loft`
 *   + `loftSocketPlug`: warm sandy-white to pale coral-pink gradient fleece,
 *   plump single dromedary hump draped with an emerald-turquoise and coral-red
 *   bay brocade saddle blanket, pearl-shell tassels, and paired woven rattan
 *   cargo panniers, gracefully S-curved two-stage neck (`neck_0` -> `neck_1`)
 *   with soft throat mane, gentle camel head with long-lashed eyes, small
 *   rounded ears (`ear_L`, `ear_R`), turquoise coastal halter, articulated
 *   `oralSculpt` jaw with cheek molars (`oral: mouth.meta`), and tufted tail
 *   (`tail_0` -> `tail_1` -> `tail_2`).
 * - Tall slender 3-segment legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) with broad cushioned two-toed camel foot pads
 *   grounded flush at y = 0, wired with `JointConstraints` and `motionFit`
 *   (`preset: 'ungulate'`, `muzzle` anchor) for smooth `graze` lowering.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.154,
        0.044,
        0.132
      ],
      "max": [
        -0.11,
        0.088,
        0.176
      ]
    },
    "center": [
      -0.132,
      0.066,
      0.154
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#1e1612",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.132,
        0.044,
        0.132
      ],
      "max": [
        0.176,
        0.088,
        0.176
      ]
    },
    "center": [
      0.154,
      0.066,
      0.154
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#1e1612",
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


export const ASSET_ID = 'c9_pet_coral_bay_camel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.022;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.36, 0.24, 0.16]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.154, 0.044, 0.132], max: [-0.11, 0.088, 0.176] }, center: [-0.132, 0.066, 0.154], facing: [-1, 0, 0], voxelSize: 0.022, pupilShape: 'HorizontalRect', irisHex: '#2a1d14', eyelidHex: '#1e1612', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.132, 0.044, 0.132], max: [0.176, 0.088, 0.176] }, center: [0.154, 0.066, 0.154], facing: [1, 0, 0], voxelSize: 0.022, pupilShape: 'HorizontalRect', irisHex: '#2a1d14', eyelidHex: '#1e1612', nocturnal: false },
]);

function sculptHeadWithMat(rigHandle, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone('head', parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => {
      if (color) g.set(x - a, y - b, z - c, color, mat);
    };
    const clear = (x, y, z) => {
      g.clear(x - a, y - b, z - c);
    };
    const rod = (nodes, color, mat = 1) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: mat, stepsPerSeg: 44 }
      );
    };
    const loft = (profile, start, end, shade) => {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const res = typeof shade === 'function'
              ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy))
              : shade;
            if (res == null) continue;
            if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
            else point(x, y, z, res, 1);
          }
        }
      }
    };
    draw({ point, clear, rod, loft });
  });
}


export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'graze',
  strideHz: 1.18,
  breathHz: 0.28,
  breath: 0.008,
  sway: 0.058,
  counter: 0.052,
  curiosity: 0.16,
  tailLag: 0.56,
  crestLag: 0.2,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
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

// Broad cushioned two-toed foot pad pivot sits at y = 6 voxels (0.132m); sole rests flush at y = 0.
// Head pivot sits at [0, 66, 42]; soft muzzle tip sits at [0, 56, 66] -> local [0, -10, 24] vox.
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
  // Warm sandy-white to pale coral-pink gradient camel fleece
  sandBright: 0xf7ede2,
  sandCream: 0xefe0cf,
  sandWarm: 0xe2ccb4,
  coralBlush: 0xf4b4a8,
  coralSoft: 0xe9968a,
  coralWarm: 0xd97c72,
  coralTuft: 0xc9675d,
  // Emerald-turquoise & coral-red bay brocade saddle blanket
  jadeDeep: 0x0f766e,
  jadeMain: 0x14b8a6,
  jadeLight: 0x5eead4,
  brocadeRed: 0xe11d48,
  brocadeGold: 0xf59e0b,
  // Pearl-shell tassels & coastal halter
  pearlWhite: 0xf8fafc,
  pearlPink: 0xfce7f3,
  // Woven rattan cargo panniers
  rattanLight: 0xd9b589,
  rattanMid: 0xc69c6d,
  rattanDark: 0x9c7248,
  // Cushioned two-toed camel foot pads & toenails
  padTan: 0xc8a98e,
  padSole: 0x8f735b,
  nailDark: 0x4a3b31,
  // Gentle long-lashed eyes & ear lining
  eyeDark: 0x1e1614,
  eyeLash: 0x3b2822,
  eyeGlint: 0xffffff,
  earInner: 0xf5c8c0,
  // Oral cavity, cheek molars & tongue
  palate: 0xa65a63,
  gum: 0x2e2420,
  tongue: 0xe39fa6,
  molarIvory: 0xf2eadc,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Warm sandy-white underside blending smoothly into pale coral-pink fleece across upper flanks & hump
function shadeCamelCoat(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  const heightBlend = (y - 38) / 28 + ny * 0.35;
  if (heightBlend > 0.85) {
    return n > 0.55 ? PAL.coralWarm : PAL.coralSoft;
  }
  if (heightBlend > 0.45) {
    return n > 0.5 ? PAL.coralSoft : PAL.coralBlush;
  }
  if (heightBlend > 0.1) {
    return n > 0.55 ? PAL.coralBlush : PAL.sandCream;
  }
  return n > 0.5 ? PAL.sandBright : PAL.sandWarm;
}

function shadeCamelHead(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Decorative turquoise-and-pearl coastal halter strap over nasal bridge (z = 53..55)
  if (z >= 53 && z <= 55 && ny > -0.35) {
    if (z === 54 && Math.abs(nx) < 0.25 && ny > 0.55) return PAL.pearlWhite;
    return z === 54 ? PAL.jadeMain : PAL.brocadeRed;
  }
  // Soft sandy-cream velvety camel muzzle
  if (z >= 59) {
    if (z >= 64 && Math.abs(nx) > 0.25 && Math.abs(nx) < 0.55 && ny > -0.1 && ny < 0.35) {
      return PAL.nailDark;
    }
    return n > 0.5 ? PAL.sandBright : PAL.sandCream;
  }
  if (ny > 0.35) return n > 0.5 ? PAL.coralBlush : PAL.sandCream;
  return n > 0.5 ? PAL.sandCream : PAL.sandWarm;
}

function shadeCamelLeg(x, y, z) {
  const n = hash3(x, y, z);
  // Subtle calloused knee pad around y = 21..23
  if (y >= 21 && y <= 23) return PAL.padTan;
  if (y > 32) return n > 0.5 ? PAL.coralBlush : PAL.sandCream;
  return n > 0.5 ? PAL.sandCream : PAL.sandBright;
}

// Graceful dromedary trunk: deep chest, tucked flank, raised saddle back
const TRUNK_PROFILE = axialProfile([
  [-32, 50.0, 4.4, 4.6],
  [-28, 51.5, 9.0, 9.2],
  [-20, 52.0, 12.2, 12.2],
  [-10, 51.5, 13.4, 13.4],
  [0, 51.0, 13.8, 13.6],
  [10, 51.5, 13.2, 13.4],
  [18, 51.5, 11.4, 12.0],
  [24, 51.0, 8.6, 9.4],
  [28, 50.5, 5.2, 5.8],
]);

// Characteristic S-curved camel neck dipping forward then sweeping gracefully up to the poll
const NECK_PROFILE = axialProfile([
  [14, 50.5, 8.0, 8.6],
  [18, 50.0, 7.6, 8.2],
  [24, 49.0, 7.0, 7.6],
  [30, 51.5, 6.4, 7.0],
  [36, 57.5, 6.0, 6.6],
  [41, 63.5, 5.6, 6.2],
  [44, 66.5, 5.2, 5.8],
]);

// Gentle camel skull sloping smoothly to a soft sandy-cream muzzle (proven zero-defect oral proportions)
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

// Slender camel tail curving down from rump
const TAIL_PROFILE = axialProfile([
  [-44, 34.0, 1.4, 1.4],
  [-40, 41.0, 1.8, 1.8],
  [-36, 47.0, 2.2, 2.2],
  [-31, 50.5, 2.8, 2.8],
  [-25, 51.0, 3.2, 3.2],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.14, 0.14], ry: [-0.16, 0.16], rz: [-0.1, 0.1], bend: 0.18 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.3, 0.56], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.38 }),
    head: jointLimits('head', false, { rx: [-0.3, 0.48], ry: [-0.38, 0.38], rz: [-0.2, 0.2], bend: 0.36 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.26, 0.26], rz: [-0.3, 0.3] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.26, 0.26], rz: [-0.3, 0.3] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.36 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.38], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.4 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.42, 0.42], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.44 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.54, 0.62], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.78], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.54, 0.62], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.78], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.58], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.72, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.58], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.46 }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.72, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.5 }),
    hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.44, 0.44], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.38 }),
  };
}

function buildCamelRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated camel mouth with cheek molars & tongue via oralSculpt (20-voxel span)
  const hinge = [0, 64, 46];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge,
    lip: (z) => Math.round(64.0 - Math.max(0, z - 46) * 0.42),
    tip: 66,
    skin: shadeCamelHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const torsoPlug = loftSocketPlug(TRUNK_PROFILE, -2, -1, 0.26, 3);
  const neck0Plug = loftSocketPlug(NECK_PROFILE, 22, -1, 0.36, 3);
  const headPlug = loftSocketPlug(HEAD_PROFILE, 42, -1, 0.4, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -31, 1, 0.36, 2);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -36, 1, 0.4, 2);
  const tail2Plug = loftSocketPlug(TAIL_PROFILE, -40, 1, 0.44, 2);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: buildJointLimits(),
    motionFit,
    motionProfile,
    availableActions,
    lodStep: 2,
  });

  const part = sculptor(model);

  // 1. PELVIS (rounded coral-tinted hindquarters, z = -32..0)
  part('pelvis', 'root', [0, 51, -16], [-15, 36, -34], [15, 67, 2], (draw) => {
    draw.loft(TRUNK_PROFILE, -32, 0, shadeCamelCoat);
  });

  // 2. TORSO (ribcage, plump coral-blush single camel hump, jade-and-coral brocade blanket, pearl tassels & rattan panniers)
  part('torso', 'pelvis', [0, 51, -2], [-20, 35, torsoPlug.from - 1], [20, 78, 30], (draw) => {
    torsoPlug.draw(draw.loft, () => PAL.coralBlush);
    draw.loft(TRUNK_PROFILE, -2, 28, shadeCamelCoat);

    // Plump graceful single dromedary hump rising smoothly over z = -12..+12 up to y = 76
    for (let z = -12; z <= 12; z++) {
      const tz = z / 12;
      const humpH = Math.round(13.5 * Math.cos(tz * Math.PI * 0.5) * Math.cos(tz * Math.PI * 0.5));
      for (let dy = 0; dy <= humpH; dy++) {
        const fracY = dy / Math.max(1, humpH);
        const radX = Math.max(1.5, Math.round(9.2 * Math.sqrt(Math.max(0.05, 1 - tz * tz * 0.7)) * (1 - fracY * 0.62)));
        for (let x = -radX; x <= radX; x++) {
          const col =
            dy >= humpH - 2
              ? PAL.coralTuft
              : dy >= humpH - 5
                ? PAL.coralWarm
                : Math.abs(x) === radX
                  ? PAL.coralSoft
                  : PAL.coralBlush;
          draw.point(x, 62 + dy, z, col);
        }
      }
    }

    // Emerald-turquoise & coral-red bay brocade saddle blanket draped over flanks and hump base
    for (let z = -13; z <= 13; z++) {
      const [yc, rx, ry] = TRUNK_PROFILE(z);
      for (let x = -14; x <= 14; x++) {
        const normX = x / Math.max(1, rx);
        if (Math.abs(normX) > 0.96) continue;
        const ySurf = Math.round(yc + ry * Math.sqrt(Math.max(0.02, 1 - normX * normX)));
        if (Math.abs(x) < 7 && Math.abs(z) < 8) continue; // hump rises through saddle opening
        const isBorder = Math.abs(z) >= 12 || Math.abs(normX) > 0.86;
        const isDiamond = ((x + z) & 3) === 0 || ((x - z) & 3) === 0;
        const col = isBorder
          ? (z + x) % 2 === 0
            ? PAL.brocadeRed
            : PAL.brocadeGold
          : isDiamond
            ? PAL.jadeLight
            : Math.abs(z) % 3 === 0
              ? PAL.jadeDeep
              : PAL.jadeMain;
        draw.point(x, ySurf + 1, z, col);
      }
      // Hanging blanket side curtains + iridescent pearl-shell tassels along the lower hem
      for (const s of [-1, 1]) {
        const xCurtain = Math.round(s * (rx + 0.6));
        for (let y = 42; y <= 55; y++) {
          const isHem = y === 42 || y === 43 || Math.abs(z) === 13;
          const isDiamond = ((y + z) & 3) === 0;
          const col = isHem ? PAL.brocadeRed : isDiamond ? PAL.brocadeGold : PAL.jadeMain;
          draw.point(xCurtain, y, z, col);
        }
        // Pearl-shell tassels hanging every 3 voxels along hem (y = 39..41)
        if ((z + 15) % 3 === 0) {
          draw.point(xCurtain, 41, z, PAL.brocadeGold);
          draw.point(xCurtain, 40, z, PAL.pearlWhite);
          draw.point(xCurtain, 39, z, PAL.pearlPink);
        }
      }
    }

    // Paired woven rattan cargo panniers slung on both sides (x = ±14..18, z = -9..+7, y = 45..55)
    for (const s of [-1, 1]) {
      for (let z = -9; z <= 7; z++) {
        for (let y = 45; y <= 55; y++) {
          for (let dx = 0; dx <= 4; dx++) {
            const x = s * (14 + dx);
            const isRim = y === 55 || y === 45 || z === -9 || z === 7;
            const isStrap = z === -4 || z === 2;
            const isWeave = ((y + z + dx) & 1) === 0;
            const col = isStrap
              ? PAL.jadeDeep
              : isRim
                ? PAL.rattanDark
                : isWeave
                  ? PAL.rattanLight
                  : PAL.rattanMid;
            draw.point(x, y, z, col);
          }
        }
      }
    }
  });

  // 3. NECK_0 (continuous sweeping S-curve camel neck + shaggy coral-cream chest mane, z = 22..44)
  part('neck_0', 'torso', [0, 50, 22], [-10, 38, neck0Plug.from - 1], [10, 73, 46], (draw) => {
    neck0Plug.draw(draw.loft, () => PAL.sandCream);
    draw.loft(NECK_PROFILE, 22, 44, shadeCamelCoat);
    // Fluffy coral-cream ventral throat mane along lower S-curve
    draw.rod(
      [
        [0, 42.5, 24, 3.6],
        [0, 43.0, 30, 3.4],
        [0, 47.0, 35, 2.8],
      ],
      (x, y, z) => ((z + y) % 2 === 0 ? PAL.coralBlush : PAL.sandCream),
    );
  });

  // 4. HEAD (gentle camel head, long-lashed eyes, coastal halter, oralSculpt upper jaw)
  sculptHeadWithMat(model, 'neck_0', [0, 66, 42], [-10, 52, headPlug.from - 1], [10, 78, 70], (draw) => {
    // Transverse cheek/jowl housing rod BEFORE headPlug & draw.loft(..., mouth.upper)
    draw.rod([[-6.6, 64.5, 44.0, 4.4], [6.6, 64.5, 44.0, 4.4]], () => PAL.sandCream);
    headPlug.draw(draw.loft, () => PAL.coralBlush);
    draw.loft(HEAD_PROFILE, 38, 68, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === PAL.gum || c === PAL.palate || c === mouth.meta.throat) && (Math.abs(u) > 0.58 || z >= 64)) {
        return shadeCamelHead(x, y, z, v, u);
      }
      return c;
    });

    // Option B recessed living camel eyes beneath soft supraorbital brow arches
    for (const s of [-1, 1]) {
      for (let y = 68; y <= 71; y++) {
        for (let z = 47; z <= 50; z++) {
          draw.clear(s * 7, y, z);
          draw.clear(s * 8, y, z);
        }
      }
      // Solid dark orbital backing
      for (let y = 68; y <= 69; y++) {
        for (let z = 48; z <= 49; z++) {
          draw.point(s * 5, y, z, 0x16100c);
          draw.point(s * 6, y, z, 0x1c140e);
        }
      }
      // Layered eye_cornea (warm dark iris, horizontal pupil, white catchlight)
      for (let y = 68; y <= 69; y++) {
        for (let z = 48; z <= 49; z++) {
          const col = (y === 69 && z === 49) ? PAL.eyeGlint : (y === 68 ? 0x140e0a : PAL.eyeDark);
          draw.point(s * 6, y, z, col, 'eye_cornea');
          draw.point(s * 7, y, z, col, 'eye_cornea');
        }
      }
      // Upper eyelid shutter & long-lashed brow ridge
      for (let z = 47; z <= 50; z++) {
        draw.point(s * 7, 70, z, PAL.eyeLash, 'eyelid_skin');
        draw.point(s * 7, 71, z, PAL.coralBlush, 'eyelid_skin');
        draw.point(s * 8, 70, z, PAL.eyeLash, 'eyelid_skin');
      }
    }
  });

  // 6. JAW (articulated lower camel jaw with cheek molars & tongue via oralSculpt)
  part('jaw', 'head', hinge, [-9, 51, 42], [9, 68, 67], (draw) => {
    draw.loft(HEAD_PROFILE, 45, 67, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === PAL.gum || c === PAL.tongue || c === mouth.meta.throat) && (Math.abs(u) > 0.58 || z >= 64)) {
        return shadeCamelHead(x, y, z, v, u);
      }
      return c;
    });
    for (const s of [-1, 1]) {
      for (const zm of [54, 57, 60]) {
        draw.point(s * 3, 57, zm, PAL.molarIvory);
      }
    }
  });

  // 7-8. SMALL ROUNDED TUFTED CAMEL EARS (`ear_L`, `ear_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -12 : 4;
    const x1 = s < 0 ? -4 : 12;
    part(`ear_${tag}`, 'head', [s * 6, 72, 40], [x0, 70, 37], [x1, 78, 43], (draw) => {
      draw.rod(
        [
          [s * 6.0, 72.5, 40.0, 1.8],
          [s * 8.5, 74.8, 39.8, 1.6],
          [s * 9.8, 76.2, 39.6, 1.1],
        ],
        (x, y, z) => (z > 40 ? PAL.earInner : PAL.coralSoft),
      );
    });
  }

  // 9-11. SLENDER TUFTED CAMEL TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 50, -31], [-4, 44, -38], [4, 54, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => PAL.coralBlush);
    draw.loft(TAIL_PROFILE, -36, -31, shadeCamelCoat);
  });

  part('tail_1', 'tail_0', [0, 47, -36], [-4, 38, -42], [4, 50, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => PAL.coralBlush);
    draw.loft(TAIL_PROFILE, -40, -36, shadeCamelCoat);
  });

  part('tail_2', 'tail_1', [0, 41, -40], [-4, 28, -47], [4, 44, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => PAL.sandCream);
    draw.loft(TAIL_PROFILE, -44, -40, shadeCamelCoat);
    // Fluffy coral-tinted tail tassel switch
    draw.rod(
      [
        [0, 34.0, -44.0, 1.8],
        [0, 30.0, -45.0, 2.2],
      ],
      () => PAL.coralTuft,
    );
  });

  // 12-23. FOUR TALL SLENDER CAMEL LEGS WITH BROAD CUSHIONED TWO-TOED FOOT PADS FLUSH AT y = 0
  const legs = [
    ['FL', 'torso', -1, 14, 15],
    ['FR', 'torso', 1, 14, 15],
    ['BL', 'pelvis', -1, -20, -21],
    ['BR', 'pelvis', 1, -20, -21],
  ];

  for (const [idTag, parentBone, s, zHip, zFoot] of legs) {
    const xHip = s * 9;
    const xMin = xHip - 6;
    const xMax = xHip + 6;
    const zMin = Math.min(zHip, zFoot) - 6;
    const zMax = Math.max(zHip, zFoot) + 7;

    // Upper slender muscular camel leg (y = 22..48)
    part(`leg_${idTag}_upper`, parentBone, [xHip, 44, zHip], [xMin, 20, zMin], [xMax, 52, zMax], (draw) => {
      draw.rod(
        [
          [xHip, 48.0, zHip, 4.4],
          [xHip, 38.0, zHip, 3.6],
          [xHip, 29.0, zHip - 0.5, 2.9],
          [xHip, 22.0, zFoot, 2.7],
        ],
        shadeCamelLeg,
      );
    });

    // Lower tall slender camel cannon leg (y = 5..24)
    part(`leg_${idTag}_lower`, `leg_${idTag}_upper`, [xHip, 22, zFoot], [xMin, 4, zMin], [xMax, 26, zMax], (draw) => {
      draw.rod(
        [
          [xHip, 23.5, zFoot, 2.8],
          [xHip, 14.0, zFoot, 2.2],
          [xHip, 6.0, zFoot, 2.4],
        ],
        shadeCamelLeg,
      );
    });

    // Broad cushioned two-toed camel foot pad resting strictly flush at y = 0 (y = 0..7)
    part(`hoof_${idTag}`, `leg_${idTag}_lower`, [xHip, 6, zFoot], [xMin, 0, zMin], [xMax, 9, zMax + 2], (draw) => {
      // Pastern ankle sloping cleanly into the wide cushioned desert/bay pad
      draw.rod(
        [
          [xHip, 7.0, zFoot, 2.3],
          [xHip, 4.0, zFoot + 0.6, 2.7],
          [xHip, 2.0, zFoot + 1.4, 3.4],
        ],
        () => PAL.sandCream,
      );
      // Wide circular-oval cushioned leather foot pad flush at y = 0
      for (let y = 0; y <= 2; y++) {
        const radX = y === 0 ? 4.0 : 3.6;
        const radZ = y === 0 ? 4.4 : 4.0;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 5; dz++) {
            if ((dx * dx) / (radX * radX) + ((dz - 1) * (dz - 1)) / (radZ * radZ) <= 1.0) {
              const col = y === 0 ? PAL.padSole : PAL.padTan;
              draw.point(xHip + dx, y, zFoot + dz, col);
            }
          }
        }
      }
      // Twin curved camel toenails at the front tips of the broad two-toed pad
      for (const toeS of [-1, 1]) {
        draw.point(xHip + toeS * 2, 0, zFoot + 5, PAL.nailDark);
        draw.point(xHip + toeS * 2, 1, zFoot + 5, PAL.nailDark);
        draw.point(xHip + toeS * 2, 2, zFoot + 4, PAL.nailDark);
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

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildCamelRig(ASSET_ID, ctx);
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const CAMEL_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '珊瑚海湾驼',
  nameEn: 'Coral Bay Camel',
  sizeTier: 'large_beast',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildCamelRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '珊瑚海湾驼',
  nameEn: 'Coral Bay Camel',
  lore: '灰港南岸盐沼滩涂孕育的暖沙白与淡珊瑚粉渐变海湾单峰驼，饱满驼峰铺覆碧绿与珊瑚红海湾织锦鞍毯，悬垂珍珠贝壳流苏与藤编货篓，修长弯曲脖颈配温顺长睫毛与宽厚肉垫双趾足。',
  category: 'fauna',
  subCategory: 'rare_caravan_mount',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.88, h: 1.72, d: 2.55 }),
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'coral_bay_camel', 'saddle_mount']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 142,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'coral_fleece', 'jade_brocade', 'rattan_pannier']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'coral_bay_camel',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  availableActions,
  motionFit,
  polymorphicInstance: CAMEL_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
