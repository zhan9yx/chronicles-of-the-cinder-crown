/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_sand_runner_lizard.js
 * Session 5 Phase 3 (Wave P3F03 / Seat neon04) standalone Creature V3.2 module:
 * `c6_mnt_sand_runner_lizard` (pack_c6_wow_mounts_caravans_companions).
 *
 * Sandflats Runner Saddle Lizard mount:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` desert runner lizard
 *   anatomy (low-slung ochre/terracotta scaled torso with sage dorsal bands,
 *   agile two-stage neck with amber frilled crest and throat dewlap, sculpted
 *   wedge-shaped reptilian head with articulated `oralSculpt` jaw and tongue,
 *   and 4-segment flexible counterbalance tail).
 * - Low-center-of-gravity desert leather riding saddle over an oasis-teal cloth
 *   blanket, wide girth straps, brass stirrups, and twin corked leather water
 *   flasks strapped to the rear saddle flanks.
 * - Articulated 3-segment runner legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) with 3-toed clawed desert feet grounded flush at y = 0,
 *   `JointConstraints`, and `motionFit` (`preset: 'plantigrade'`, `muzzle` and
 *   `seat` anchors) so `graze` brings the snout low toward ground.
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
  clade: "lizardfolk_reptile",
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
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5b22e",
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
        -0.12,
        0.02,
        0.12
      ],
      "max": [
        -0.08,
        0.06,
        0.18
      ]
    },
    "center": [
      -0.1,
      0.04,
      0.15
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e0a62e",
    "eyelidHex": "#7a5c36",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e0a62e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.1,
        0.02,
        0.12
      ],
      "max": [
        0.14,
        0.06,
        0.18
      ]
    },
    "center": [
      0.12,
      0.04,
      0.15
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e0a62e",
    "eyelidHex": "#7a5c36",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e0a62e",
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


export const ASSET_ID = 'c6_mnt_sand_runner_lizard';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.02;

export const eyeProfile = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.32,
  moodTint: Object.freeze([0.88, 0.65, 0.18]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, 0, 0.12]),
      max: Object.freeze([-0.08, 0.1, 0.18]),
    }),
    center: Object.freeze([-0.1, 0.04, 0.15]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe0a62e,
    eyelidHex: 0x7a5c36,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.1, 0, 0.12]),
      max: Object.freeze([0.14, 0.1, 0.18]),
    }),
    center: Object.freeze([0.12, 0.04, 0.15]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe0a62e,
    eyelidHex: 0x7a5c36,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const intelligenceTier = 'Low';

export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.92,
  breathHz: 0.42,
  breath: 0.006,
  sway: 0.068,
  counter: 0.082,
  curiosity: 0.18,
  tailLag: 0.62,
  crestLag: 0.24,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  windup: 0.3,
  strike: 0.16,
  recovery: 0.36,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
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

// Foot pivot sits at y = 4 voxels (0.080m); clawed sole rests flush at global y = 0.
// Head pivot sits at [0, 42, 34]; snout tip sits at [0, 38, 58] -> local [0, -4, 24] vox.
// Torso pivot sits at [0, 29, -2]; low-slung desert saddle seat sits at [0, 39, 1] -> local [0, 10, 3] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -8 * VOXEL_SIZE, 26 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'torso',
      at: Object.freeze([0, 10 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const LIZARD_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.20], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.26 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.30, 0.36], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.36 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.30, 0.36], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.35, 0.40], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.42 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.42 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.42 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.42 }),
});

const PALETTE = Object.freeze({
  scaleMain: 0xa67e4d,
  scaleDark: 0x73522d,
  scaleLight: 0xc8a472,
  belly: 0xdfd0b2,
  stripe: 0x4e793f,
  dewlap: 0xd8882b,
  dewlapShade: 0xb0681e,
  claw: 0x282320,
  eyeGlow: 0xf4b22a,
  eye: 0x181512,
  blanket: 0x146e68,
  blanketDark: 0x0d4f4b,
  leather: 0x5b361e,
  leatherDark: 0x3e2312,
  leatherHighlight: 0x7c4c2c,
  flaskLeather: 0x8a5430,
  flaskCork: 0xc29e68,
  metal: 0xc9932e,
  gum: 0x344226,
  palate: 0x8f464b,
  tongue: 0xd06268,
  tooth: 0xf0e8d6,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Low-slung, muscular desert runner lizard torso.
const trunkProfile = axialProfile([
  [-28, 29.0, 5.8, 5.2],
  [-22, 30.2, 8.8, 7.6],
  [-15, 30.8, 10.6, 8.6],
  [-7, 30.4, 11.2, 8.8],
  [2, 30.2, 11.6, 9.0],
  [11, 31.0, 11.4, 9.2],
  [18, 32.0, 9.8, 8.6],
  [24, 33.2, 7.6, 7.2],
  [28, 34.4, 5.2, 5.4],
]);

// Agile forward-rising reptilian neck with ventral dewlap fold.
const neckProfile = axialProfile([
  [16, 32.4, 6.8, 6.4],
  [22, 35.0, 6.2, 6.0],
  [27, 38.0, 5.6, 5.6],
  [32, 40.6, 5.4, 5.4],
  [36, 42.2, 5.4, 5.4],
]);

// Sleek wedge-shaped desert lizard skull sloping cleanly from occiput [0, 42, 34] to snout [0, 34, 60].
const headProfile = axialProfile([
  [29, 42.6, 4.8, 5.0],
  [33, 43.0, 6.2, 6.0],
  [37, 42.4, 7.0, 6.6],
  [41, 41.0, 6.4, 6.2],
  [45, 39.6, 5.6, 5.6],
  [49, 38.0, 4.8, 5.0],
  [53, 36.6, 4.0, 4.2],
  [57, 35.2, 3.2, 3.4],
  [60, 34.4, 2.2, 2.4],
]);

// Long 4-segment counterbalance lizard tail (-Z from pelvis to z = -82).
const tailProfile = axialProfile([
  [-82, 23.0, 1.4, 1.4],
  [-74, 24.4, 2.0, 2.0],
  [-65, 26.0, 2.8, 2.6],
  [-55, 27.2, 3.6, 3.4],
  [-44, 28.0, 4.6, 4.2],
  [-33, 28.8, 5.6, 5.0],
  [-24, 29.6, 6.4, 5.6],
  [-18, 30.0, 6.8, 6.0],
]);

function shadeBody(x, y, z, v, u) {
  // Pale sandy belly scales
  if (v < -0.48) return PALETTE.belly;
  // Sage-olive desert camouflage crossbands across dorsal scales
  if (v > 0.22 && ((Math.floor((z + 60) / 6) & 1) === 0) && Math.abs(u) < 0.78) {
    return v > 0.72 ? PALETTE.scaleDark : PALETTE.stripe;
  }
  // Ochre/terracotta reptilian scale mosaic
  const n = scaleHash(x + 5, y + 11, z + 19);
  if (v > 0.65 && Math.abs(u) < 0.22) return PALETTE.scaleDark;
  if (n > 0.70) return PALETTE.scaleDark;
  if (n < 0.30) return PALETTE.scaleLight;
  return PALETTE.scaleMain;
}

function shadeNeck(x, y, z, v, u) {
  // Amber-terracotta throat dewlap along ventral neck
  if (v < -0.40 && Math.abs(u) < 0.56) {
    return (z & 1) === 0 ? PALETTE.dewlap : PALETTE.dewlapShade;
  }
  // Sage crossband stripe
  if (v > 0.25 && ((Math.floor((z + 40) / 5) & 1) === 0)) return PALETTE.stripe;
  const n = scaleHash(x + 7, y + 13, z + 3);
  if (v > 0.70 && Math.abs(u) < 0.24) return PALETTE.dewlap;
  return n < 0.30 ? PALETTE.scaleLight : n > 0.72 ? PALETTE.scaleDark : PALETTE.scaleMain;
}

function shadeHead(_x, _y, z, v, u) {
  // Dark nostril pits near snout tip
  if (z >= 55 && v > 0.05 && Math.abs(u) > 0.35) return PALETTE.eye;
  // Terracotta dorsal crown plates
  if (v > 0.55 && Math.abs(u) < 0.45) return PALETTE.scaleDark;
  if (v < -0.45) return PALETTE.belly;
  return v > 0.15 ? PALETTE.scaleMain : PALETTE.scaleLight;
}

function shadeTail(x, y, z, v, u) {
  if (v < -0.48) return PALETTE.belly;
  if (v > 0.74 && Math.abs(u) < 0.24) return PALETTE.dewlap;
  if (v > 0.18 && ((Math.floor((z + 120) / 7) & 1) === 0)) return PALETTE.stripe;
  const n = scaleHash(x + 11, y + 7, z + 23);
  return n > 0.68 ? PALETTE.scaleDark : n < 0.28 ? PALETTE.scaleLight : PALETTE.scaleMain;
}

function sculptLizardFoot(draw, cx, cz) {
  // Muscular reptilian ankle from pivot y = 4 down to sole
  draw.rod(
    [
      [cx, 6.2, cz, 2.5],
      [cx, 3.6, cz + 0.6, 2.4],
      [cx, 1.8, cz + 1.4, 2.5],
    ],
    PALETTE.scaleDark,
  );

  // Splayed 3-toed desert runner foot pad grounded flush at y = 0
  for (let y = 0; y <= 1; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 2; dz++) {
        draw.point(cx + dx, y, cz + dz, y === 0 ? PALETTE.scaleDark : PALETTE.scaleMain);
      }
    }
  }
  // Three splayed toes with curved dark sand-gripping claws at y = 0..1
  for (const [tdx, tdz] of [[-2, 3], [0, 4], [2, 3]]) {
    draw.point(cx + tdx, 1, cz + tdz, PALETTE.scaleLight);
    draw.point(cx + tdx, 0, cz + tdz, PALETTE.scaleDark);
    draw.point(cx + tdx, 0, cz + tdz + 1, PALETTE.claw);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 41, 38],
    lip: (z) => Math.round(40.4 - Math.max(0, z - 38) * 0.36),
    tip: 59,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 41, tip: 49 },
    limits: LIZARD_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });
  {
    const _origBone = model.bone.bind(model);
    const _w13Primary = (bn) => {
    return 'scale';
    };
    const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
    const r = (rgb >>> 16) & 0xFF, gg = (rgb >>> 8) & 0xFF, b = rgb & 0xFF;
    const lum = r * 0.299 + gg * 0.587 + b * 0.114;
    if (bn === 'torso' || bn === 'pelvis') {
      // Brass stirrups / saddle pommel rivet / cork collar
      if (r > 165 && gg > 130 && b < 95 && Math.abs(r - gg) < 55) return 'brass';
      // Oasis-teal saddle blanket
      if (b > r + 20 && gg > r + 15) return 'fabric';
      // Dark leather saddle / straps / flask
      if (y >= Math.floor(dims[1] * 0.55) && r > gg + 12 && r > b + 20 && lum < 110) return 'fur';
    }
    if ((bn.startsWith('neck_') || bn === 'torso' || bn === 'pelvis' || bn.startsWith('tail_')) && y >= Math.floor(dims[1] * 0.72) && lum > 155) return 'plaster'; // dorsal crests
    if (bn.startsWith('foot_') && y <= 2 && lum > 135) return 'plaster'; // claws
    if (bn === 'head' && z >= dims[2] - 4 && lum < 75) return 'skin_living'; // wet nostril/lip
    return p;
    };
    model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let y = 0; y < dy; y++) {
            for (let z = 0; z < dz; z++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * dx * dz;
                const val = cells[idx];
                if (!val || (val >>> 24) !== 1) continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _p) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }
  const part = sculptor(model);

  // 1. Pelvis / Hindquarters (main translating root child)
  part('pelvis', 'root', [0, 29, -15], [-15, 19, -30], [15, 42, 4], (draw) => {
    draw.loft(trunkProfile, -28, 2, shadeBody);
    // Continuous low dorsal crest ridge along pelvis
    draw.rod(
      [
        [0, 35.0, -26.0, 1.5],
        [0, 37.8, -18.0, 1.6],
        [0, 38.8, -10.0, 1.5],
      ],
      PALETTE.dewlap,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 7.2, 29.0, -17.0, 4.8],
          [s * 10.6, 27.0, -17.0, 4.0],
        ],
        PALETTE.scaleMain,
      );
    }
  });

  // 2. Torso: Clean bare sand-runner lizard barrel ready for decoupled swappable saddles
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 29, -2], [-17, 19, -12], [17, 46, 30], (draw) => {
    draw.loft(trunkProfile, -2, 28, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.scaleDark);

    for (const s of [-1, 1]) {
      // Muscular fore-shoulder blend
      draw.rod(
        [
          [s * 7.4, 29.8, 16.0, 4.8],
          [s * 10.6, 27.8, 16.0, 4.0],
        ],
        PALETTE.scaleMain,
      );
    }
  });

  // 3-6. Long 4-Segment Flexible Counterbalance Tail (`tail_0` -> `tail_1` -> `tail_2` -> `tail_3`)
  const tail0Plug = loftSocketPlug(tailProfile, -27, 1, 0.42, 2);
  part('tail_0', 'pelvis', [0, 29, -27], [-8, 21, -43], [8, 37, -23], (draw) => {
    draw.loft(tailProfile, -42, -26, shadeTail);
    tail0Plug.draw(draw.loft, PALETTE.scaleDark);
  });

  const tail1Plug = loftSocketPlug(tailProfile, -41, 1, 0.42, 2);
  part('tail_1', 'tail_0', [0, 28, -41], [-7, 20, -56], [7, 35, -37], (draw) => {
    draw.loft(tailProfile, -55, -40, shadeTail);
    tail1Plug.draw(draw.loft, PALETTE.scaleDark);
  });

  const tail2Plug = loftSocketPlug(tailProfile, -54, 1, 0.42, 2);
  part('tail_2', 'tail_1', [0, 27, -54], [-6, 19, -70], [6, 33, -50], (draw) => {
    draw.loft(tailProfile, -69, -53, shadeTail);
    tail2Plug.draw(draw.loft, PALETTE.scaleDark);
  });

  const tail3Plug = loftSocketPlug(tailProfile, -68, 1, 0.42, 2);
  part('tail_3', 'tail_2', [0, 25, -68], [-5, 18, -84], [5, 31, -64], (draw) => {
    draw.loft(tailProfile, -82, -67, shadeTail);
    tail3Plug.draw(draw.loft, PALETTE.scaleDark);
  });

  // 7. Lower Neck (`neck_0`, scaled neck with bright amber dewlap and dorsal frill)
  const neck0Plug = loftSocketPlug(neckProfile, 21, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 33, 21], [-9, 24, 15], [9, 46, 31], (draw) => {
    draw.loft(neckProfile, 20, 29, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.scaleMain);
    // Continuous amber dorsal frill crest
    draw.rod(
      [
        [0, 39.2, 20.5, 1.6],
        [0, 41.8, 25.0, 1.7],
        [0, 44.0, 29.0, 1.6],
      ],
      PALETTE.dewlap,
    );
    // Ventral throat dewlap fold
    draw.rod(
      [
        [0, 28.8, 22.0, 2.4],
        [0, 31.0, 26.5, 2.6],
      ],
      PALETTE.dewlap,
    );
  });

  // 8. Upper Neck (`neck_1`, rising to frilled reptilian occiput)
  const neck1Plug = loftSocketPlug(neckProfile, 28, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 38, 28], [-8, 30, 22], [8, 50, 37], (draw) => {
    draw.loft(neckProfile, 27, 36, shadeNeck);
    neck1Plug.draw(draw.loft, PALETTE.scaleMain);
    draw.rod(
      [
        [0, 44.0, 28.5, 1.7],
        [0, 46.2, 32.5, 1.8],
        [0, 47.8, 35.5, 1.6],
      ],
      PALETTE.dewlap,
    );
  });

  // 9. Head (wedge reptilian cranium, frilled crest horns, golden eyes, bridle, upper oral cavity)
  const headPlug = loftSocketPlug(headProfile, 34, -1, 0.44, 2);
  sculptBoneWithMat(model, 'head', 'neck_1', [0, 42, 34], [-11, 30, 27], [11, 53, 62], (draw) => {
    // Full reptilian cheek/jaw-muscle housing behind hinge (drawn BEFORE oralSculpt)
    draw.rod([[-6.2, 40.5, 36.0, 4.4], [6.2, 40.5, 36.0, 4.4]], PALETTE.scaleMain);
    headPlug.draw(draw.loft, PALETTE.scaleMain);
    draw.loft(headProfile, 30, 60, (x, y, z, v, u, depth) => {
      if (z >= 43 && z <= 46 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 41 : 39;
        if (y < yRoof) return null;
        if (y === yRoof && ax === 0) return PALETTE.palate;
        return shadeHead(x, y, z, v, u);
      }
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeHead(x, y, z, v, u);
      }
      return col;
    });
    // Interior-only throat bulkhead seated deep inside rear cranium at z = 38
    for (let x = -2; x <= 2; x++) {
      for (let y = 39; y <= 43; y++) draw.point(x, y, 38, mouth.meta.throat);
    }

    // Swept-back amber-terracotta frilled crest along rear skull crown
    draw.rod(
      [
        [0, 47.4, 34.0, 1.6],
        [0, 49.4, 31.5, 1.4],
        [0, 50.6, 29.0, 1.0],
      ],
      PALETTE.dewlap,
    );
    for (const s of [-1, 1]) {
      // Lateral frill spines sweeping backward from brow ridge
      draw.rod(
        [
          [s * 4.4, 46.2, 34.5, 1.5],
          [s * 6.8, 48.2, 31.5, 1.3],
          [s * 8.4, 49.2, 29.2, 0.9],
        ],
        PALETTE.dewlap,
      );
      // Golden reptilian eye with vertical dark pupil under heavy brow ridge
      draw.point(s * 6, 43, 40, PALETTE.eyeGlow, 'eye_cornea');
      draw.point(s * 6, 43, 41, PALETTE.eye, 'eye_cornea');
      draw.point(s * 6, 43, 42, PALETTE.eyeGlow, 'eye_cornea');
      draw.point(s * 6, 44, 40, PALETTE.scaleDark, 'eyelid_skin');
      draw.point(s * 6, 44, 41, PALETTE.scaleDark, 'eyelid_skin');
      draw.point(s * 6, 44, 42, PALETTE.scaleDark, 'eyelid_skin');

      // Leather desert bridle strap and brass cheek ring
      draw.rod(
        [
          [s * 6.4, 41.6, 39.0, 0.85],
          [s * 5.2, 40.2, 45.0, 0.85],
          [s * 4.4, 39.4, 50.0, 0.85],
        ],
        PALETTE.leatherDark,
      );
      draw.point(s * 5, 39, 51, PALETTE.metal);
    }
  
    for (const s of [-1, 1]) {
      carveOptionBEyeSocket(draw, {
        s, ex: 6, ey: 43, ez: 41,
        irisHex: 0xe0a62e, pupilHex: 0x141014,
        glintHex: 0xf8fbff, eyelidHex: 0x7a5c36,
      });
    }
  });

  // 10. Articulated Lower Reptilian Jaw with oral cavity, gums, tongue, and condyle plug
  part('jaw', 'head', [0, 41, 38], [-9, 29, 33], [9, 45, 60], (draw) => {
    draw.loft(headProfile, 37, 59, (x, y, z, v, u, depth) => {
      if (z >= 43 && z <= 46 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 36 : 38;
        if (y > yTop) return null;
        if (y === yTop && ax === 0) return PALETTE.tongue;
        return shadeHead(x, y, z, v, u);
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeHead(x, y, z, v, u);
      }
      return col;
    });
    draw.rod([[-3.2, 41, 38, 2.8], [3.2, 41, 38, 2.8]], PALETTE.scaleDark);
  });

  // 11-16. Forelegs: Splayed Muscular Reptilian Arm -> Lower Foreleg (y >= 4) -> 3-Toed Clawed Foot (y = 0..7)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const hipX = s * 8;
    const footX = s * 10;
    const cz = 16.0;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'torso', [hipX, 27, cz], [Math.min(hipX, footX) - 5, 13, cz - 5], [Math.max(hipX, footX) + 5, 34, cz + 5], (draw) => {
      draw.rod(
        [
          [hipX - s * 2.2, 29.5, cz, 4.5],
          [hipX + s * 0.6, 23.4, cz - 0.4, 3.6],
          [footX, 16.4, cz - 0.8, 3.1],
        ],
        PALETTE.scaleMain,
      );
    });

    part(lowerName, upperName, [footX, 16, cz - 1], [footX - 4, 4, cz - 5], [footX + 4, 21, cz + 4], (draw) => {
      draw.rod(
        [
          [footX, 18.6, cz - 0.8, 3.1],
          [footX, 12.0, cz - 0.2, 2.6],
          [footX, 5.6, cz + 0.2, 2.4],
        ],
        PALETTE.scaleDark,
      );
    });

    part(footName, lowerName, [footX, 4, cz], [footX - 4, 0, cz - 3], [footX + 4, 8, cz + 7], (draw) => {
      sculptLizardFoot(draw, footX, cz);
    });
  }

  // 17-22. Hindlegs: Powerful Sprinting Thigh -> Muscular Shin (y >= 4) -> 3-Toed Clawed Foot (y = 0..7)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const hipX = s * 8;
    const footX = s * 10;
    const hipZ = -17.0;
    const kneeZ = -15.0;
    const footZ = -17.0;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'pelvis', [hipX, 27, hipZ], [Math.min(hipX, footX) - 5, 14, hipZ - 6], [Math.max(hipX, footX) + 5, 35, kneeZ + 5], (draw) => {
      draw.rod(
        [
          [hipX - s * 2.2, 29.8, hipZ, 4.8],
          [hipX + s * 0.8, 23.8, hipZ + 1.0, 4.1],
          [footX, 17.2, kneeZ, 3.4],
        ],
        PALETTE.scaleMain,
      );
    });

    part(lowerName, upperName, [footX, 17, kneeZ], [footX - 4, 4, footZ - 4], [footX + 4, 22, kneeZ + 4], (draw) => {
      draw.rod(
        [
          [footX, 19.6, kneeZ, 3.4],
          [footX, 12.5, (kneeZ + footZ) * 0.5, 2.7],
          [footX, 5.6, footZ, 2.4],
        ],
        PALETTE.scaleDark,
      );
    });

    part(footName, lowerName, [footX, 4, footZ], [footX - 4, 0, footZ - 3], [footX + 4, 8, footZ + 7], (draw) => {
      sculptLizardFoot(draw, footX, footZ);
    });
  }

  const handle = model.complete();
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

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.34, y: 0, z: -1.68 }),
  max: Object.freeze({ x: 0.34, y: 1.06, z: 1.22 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.38,
  height: 0.96,
  center: Object.freeze({ x: 0, y: 0.48, z: -0.10 }),
});

const MOUNT_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'saddle_rider_primary',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.20, z: 0.06 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'bridle.head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: -0.06, z: 0.34 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export function createArchetypeMeta() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '砂地走蜥',
    nameEn: 'Sandflats Runner Saddle Lizard',
    lore: '旱地商路常见的鳞甲骑乘走蜥，背扣宽带牛皮低重心鞍座，长尾保持急转平衡，喜食干肉条与沙地甲虫。',
    icon: `icon_${ASSET_ID}`,
    tags: ['pets', 'mount', 'fauna', 'saddle_lizard', 'reptile_mount', 'arid_trail'],
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.10,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'insectivore',
    enforcePlainNaming: true,
  });
}


/* Option B in-place recessed eye socket sculptor (LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xOuter = s * ex;
  const xInner = s * Math.max(1, ex - 1);
  const xBack = s * Math.max(0, ex - 2);
  // 1. Clear outer eye recess 1 voxel inward
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      draw.point(xBack, ey + dy, ez + dz, backHex);
    }
  }
  // 3. Layered eye_cornea (ID 30) 2x2x3 block for crisp LOD0 & LOD1 survival
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const col = (dy === 1 && dz === 1) ? glintHex : (dy === 0 && dz === 0) ? pupilHex : irisHex;
      draw.point(xInner, ey + dy, ez + dz, col, 'eye_cornea');
      draw.point(xOuter, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let by = 2; by <= 3; by += 1) {
      draw.point(xOuter, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
      draw.point(xInner, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
    }
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
    const rod = (nodes, color, matKey = 1) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44, matKey },
    );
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
    draw({ point, clear, rod, loft });
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.pets.wow_mounts_caravans_companions.${ASSET_ID}.name`,
  i18nLoreKey: `pack.pets.wow_mounts_caravans_companions.${ASSET_ID}.lore`,
  name: '砂地走蜥',
  nameEn: 'Sandflats Runner Saddle Lizard',
  lore: '旱地商路常见的鳞甲骑乘走蜥，背扣宽带牛皮低重心鞍座，长尾保持急转平衡，喜食干肉条与沙地甲虫。',
  category: 'fauna',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  defaultPolityId: 'kingdom_greyharbor_south',
  craftTier: MASTER,
  tags: Object.freeze([
    'pets',
    'mount',
    'fauna',
    'saddle_lizard',
    'reptile_mount',
    'arid_trail',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  availableActions,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    eyeProfile,
    intelligenceTier,
    emergentActions,
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.10,
    withersHeightM: 0.78,
    shoulderHeightM: 0.78,
    crownHeightM: 1.04,
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    sockets: MOUNT_SOCKETS,
    animateStates: availableActions,
  }),
  createInstance,
  createArchetypeMeta,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
