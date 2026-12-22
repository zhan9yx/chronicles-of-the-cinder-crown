/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_russet_bush_fox.js
 * Session 5 Phase 3 (Wave P3F03 / Seat neon03) standalone Creature V3.2 module:
 * `c6_mnt_russet_bush_fox` (pack_c6_wow_mounts_caravans_companions).
 *
 * Sculpted Russet Brush-Tail Companion Fox (`赤毛小狐`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` agile vulpine body,
 *   creamy white chest ruff, arched neck, and pointed tapered snout.
 * - `oralSculpt` articulated vulpine jaw & muzzle (`oral: mouth.meta`).
 * - Forest-green leather companion collar with golden brass bell, tall
 *   black-tipped pointed ears with cream inner fur, golden amber eyes, dark
 *   charcoal stockings with 3-toed paws grounded flush at y = 0, and a lush
 *   3-segment snow-white-tipped brush tail.
 * - `JointConstraints` (`jointLimits`) and `canid` `MOTION_FIT` wired into
 *   `rig()`, with `graze` lowering the snout to sniff woodland truffles.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f2b434",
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
        -0.055,
        0.022,
        0.055
      ],
      "max": [
        -0.055,
        0.044,
        0.077
      ]
    },
    "center": [
      -0.044,
      0.033,
      0.066
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b538",
    "eyelidHex": "#8b3a1a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b538",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.044,
        0.022,
        0.055
      ],
      "max": [
        0.066,
        0.044,
        0.077
      ]
    },
    "center": [
      0.055,
      0.033,
      0.066
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b538",
    "eyelidHex": "#8b3a1a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b538",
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


export const ASSET_ID = 'c6_mnt_russet_bush_fox';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.011;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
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
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.48,
  moodTint: Object.freeze([0.95, 0.71, 0.22]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.055, 0.022, 0.055], max: [-0.055, 0.044, 0.077] }, center: [-0.044, 0.033, 0.066], facing: [0, 0, 1], voxelSize: 0.011, pupilShape: 'VerticalSlit', irisHex: '#f2b538', eyelidHex: '#8b3a1a', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.044, 0.022, 0.055], max: [0.066, 0.044, 0.077] }, center: [0.055, 0.033, 0.066], facing: [0, 0, 1], voxelSize: 0.011, pupilShape: 'VerticalSlit', irisHex: '#f2b538', eyelidHex: '#8b3a1a', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  hearing: 'hound',
  idle: 'prowl',
  strideHz: 1.95,
  breathHz: 0.68,
  breath: 0.014,
  sway: 0.038,
  lateral: 0.022,
  counter: 0.034,
  tailLag: 0.56,
  crestLag: 0.24,
  curiosity: 0.28,
  windup: 0.26,
  strike: 0.16,
  recovery: 0.34,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -0.055, 0.011]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -0.055, 0.011]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -0.055, 0.011]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -0.055, 0.011]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 0, 0.165]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_0',
      at: Object.freeze([0, 0.03, -0.1]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'collar_bell',
      bone: 'neck_0',
      at: Object.freeze([0, -0.06, 0.04]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const FOX_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.28, 0.28], ry: [-0.32, 0.32], rz: [-0.24, 0.24] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.72], ry: [-0.55, 0.55], rz: [-0.3, 0.3] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.65], ry: [-0.62, 0.62], rz: [-0.35, 0.35] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.52], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.42, 0.42] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.42, 0.42] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.42, 0.52], ry: [-0.62, 0.62], rz: [-0.45, 0.45] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.45, 0.55], ry: [-0.68, 0.68], rz: [-0.48, 0.48] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.48, 0.58], ry: [-0.72, 0.72], rz: [-0.52, 0.52] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.78, 0.78], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FL_foot: jointLimits('leg_FL_foot', false, { rx: [-0.52, 0.52], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.78, 0.78], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_foot: jointLimits('leg_FR_foot', false, { rx: [-0.52, 0.52], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.78, 0.78], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.2, 1.05], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_foot: jointLimits('leg_BL_foot', false, { rx: [-0.52, 0.52], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.78, 0.78], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.2, 1.05], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_foot: jointLimits('leg_BR_foot', false, { rx: [-0.52, 0.52], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
});

const PAL = Object.freeze({
  furMain: 0xd85c23,
  furDark: 0x9c3612,
  furLight: 0xee8a46,
  cream: 0xf7f1e6,
  creamShade: 0xdfd5c5,
  socks: 0x20252d,
  socksDeep: 0x14171c,
  nose: 0x161412,
  eyeGold: 0xf2b538,
  eyePupil: 0x161412,
  eyeGlint: 0xfff8e6,
  collar: 0x1e6336,
  collarDark: 0x144525,
  bellGold: 0xe6b635,
  bellBright: 0xf9dc72,
  bellShade: 0xa67c1c,
  earInner: 0xf2e2d4,
  gum: 0x2e2420,
  palate: 0x7a3840,
  tongue: 0xd97c84,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous axial profile from rump (z = -18) through supple torso, arched neck, and pointed fox snout (z = 36)
const BODY_PROFILE = axialProfile([
  [-18, 20.5, 4.0, 4.5],
  [-14, 21.0, 6.2, 6.5],
  [-5, 21.2, 6.8, 7.0],
  [4, 21.6, 7.4, 7.6],
  [12, 23.0, 6.8, 7.4],
  [17, 27.6, 5.4, 5.8],
  [21, 31.8, 5.2, 5.2],
  [24, 33.4, 6.4, 5.8], // Broad cheek-ruff skull
  [28, 32.8, 4.2, 3.8],
  [32, 32.2, 2.6, 2.5],
  [36, 31.8, 1.6, 1.5],
]);

// Continuous lush brush tail profile sweeping behind pelvis (z = -17..-44)
const TAIL_PROFILE = axialProfile([
  [-44, 27.2, 1.8, 1.8],
  [-40, 26.2, 3.8, 3.8],
  [-34, 24.4, 5.2, 5.0],
  [-27, 22.4, 5.5, 5.3],
  [-21, 21.4, 4.6, 4.5],
  [-17, 21.0, 3.2, 3.2],
]);

function foxCoatShade(x, y, z, v = 0, u = 0) {
  const n = hash3(x + 9, y + 17, z + 31);
  // Crisp snow-cream throat, chest ruff, belly, and lower cheeks
  if (v < -0.34 && Math.abs(u) < 0.72) {
    return n > 0.65 ? PAL.creamShade : PAL.cream;
  }
  if (z >= 10 && z <= 20 && y < 27 && Math.abs(x) < 5 && v < 0.15) {
    return n > 0.72 ? PAL.creamShade : PAL.cream;
  }
  if (z >= 22 && z <= 35 && y <= 31.5) {
    return PAL.cream;
  }
  // Rich dark copper-russet dorsal saddle
  if (v > 0.62 && z >= -14 && z <= 14) {
    return n > 0.55 ? PAL.furDark : PAL.furMain;
  }
  // Warm sunlit copper-amber flank highlights
  if (n > 0.74) return PAL.furLight;
  return n < 0.24 ? PAL.furDark : PAL.furMain;
}

function tailShade(x, y, z, v = 0) {
  const n = hash3(x + 5, y + 11, z + 23);
  // Signature snow-white brush tail tip past z = -33 with soft feathering
  const whiteBoundary = -33.0 + (n - 0.5) * 3.0;
  if (z < whiteBoundary) {
    return v < -0.45 ? PAL.creamShade : PAL.cream;
  }
  if (v > 0.55) return n > 0.5 ? PAL.furDark : PAL.furMain;
  return n > 0.7 ? PAL.furLight : PAL.furMain;
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const col = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

function buildRussetBushFoxRig(id = ASSET_ID, ctx = {}) {
  const vs = VOXEL_SIZE;
  const kernel = rig(id, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const russet = 0x993a1b;
  const russetWarm = 0xb8522a;
  const russetDeep = 0x5c200e;
  const cream = 0xede2ce;
  const maskBlack = 0x1d1716;

  const prof = anatomicalProfile([
    { z: -28, cy: 31, rx: 5.0, ryTop: 6.2, ryBot: 6.6, ...ANATOMY_STATIONS.muscular_croup },
    { z: -18, cy: 32, rx: 9.6, ryTop: 10.2, ryBot: 11.0, ...ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 31, rx: 9.8, ryTop: 10.0, ryBot: 11.2, ...ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 31, rx: 10.6, ryTop: 11.2, ryBot: 12.8, ...ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 32, rx: 10.0, ryTop: 12.0, ryBot: 12.4, ...ANATOMY_STATIONS.withers_crest },
    { z: 25, cy: 31, rx: 6.8, ryTop: 8.2, ryBot: 8.8, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const shade = (x, y, z, vNorm) => {
    if (vNorm < -0.35 || (z >= 16 && Math.abs(x) <= 3.5)) return { color: cream, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.46, 0.14, 167);
    if (f > 0.24) return { color: russetWarm, mat: 'fur' };
    if (f < -0.24) return { color: russetDeep, mat: 'fur' };
    return { color: russet, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(kernel);
  const HEAD_PIVOT = [0, 41, 26];

  bone('torso', 'root', [0, 31, 0], [-16, 15, -34], [16, 50, 31], ({ loft }) => {
    loft(prof, -28, 25, shade, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 34, 19], [-10, 24, 12], [10, 49, 31], ({ sweep }) => {
    sweep([
      { x: 0, y: 34, z: 17, rx: 7.8, ryTop: 8.0, ryBot: 8.0 },
      { x: 0, y: 38, z: 22, rx: 6.6, ryTop: 7.0, ryBot: 6.8 },
      { x: 0, y: 41, z: 26, rx: 6.0, ryTop: 6.2, ryBot: 6.0 },
    ], (x, y, z, vNorm) => ({ color: vNorm < -0.22 ? cream : russetDeep, mat: 'fur' }), { capStart: true, capEnd: true });
  });

  let eyeSocketsOut = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 32, 21], [10, 52, 46], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 41, z: 25, rx: 7.2, ryTop: 6.8, ryBot: 6.4 },
      { x: 0, y: 41, z: 30, rx: 7.0, ryTop: 6.6, ryBot: 6.2 },
      { x: 0, y: 39, z: 36, rx: 3.8, ryTop: 3.4, ryBot: 2.9 },
      { x: 0, y: 38, z: 42, rx: 2.3, ryTop: 2.1, ryBot: 1.8 },
    ], (x, y, z, vNorm) => {
      if (z >= 40) return { color: maskBlack, mat: 'hide' };
      if (z >= 31 && z <= 35 && Math.abs(x) >= 2) return { color: maskBlack, mat: 'fur' };
      if (vNorm < -0.22) return { color: cream, mat: 'fur' };
      return { color: russet, mat: 'fur' };
    }, { capStart: true, capEnd: 'dome' });
    const builtSockets = [];
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const ex = s * 4;
      const ey = 42;
      const ez = 34;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          clear(ex + dx, ey + dy, ez + 2);
          clear(ex + dx, ey + dy, ez + 1);
          clear(ex + dx, ey + dy, ez);
        }
      }
      for (let dx = -1; dx <= 1; dx++) {
        point(ex + dx, ey + 1, ez, 0x1d1716, 'eyelid_skin');
        point(ex + dx, ey - 1, ez, 0x1d1716, 'eyelid_skin');
      }
      point(ex + s, ey, ez, 0x1d1716, 'eyelid_skin');
      point(ex - s, ey, ez, 0xf59e0b, 'eye_cornea');
      point(ex, ey, ez, 0x0e1014, 'eye_cornea');
      point(ex - s, ey - 1, ez, 0xfef08a, 'eye_cornea');
      point(ex, ey - 1, ez, 0xf59e0b, 'eye_cornea');
      point(ex, ey + 1, ez, 0xf7fbff, 'eye_cornea');
      builtSockets.push({
        side, bone: 'head',
        center: [+(ex * vs).toFixed(4), +((ey - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        facing: [0, 0, 1],
        bounds: {
          min: [+((ex - 1) * vs).toFixed(4), +((ey - 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - 1 - HEAD_PIVOT[2]) * vs).toFixed(4)],
          max: [+((ex + 1) * vs).toFixed(4), +((ey + 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        },
        voxelSize: vs, pupilShape: 'VerticalSlit', irisHex: '#f59e0b', eyelidHex: '#1d1716', nocturnal: true,
      });
    }
    eyeSocketsOut = builtSockets;
  });

  bone('jaw', 'head', [0, 38, 30], [-4, 34, 28], [4, 40, 42], ({ sweep }) => {
    sweep([
      { x: 0, y: 38.4, z: 29, rx: 3.5, ryTop: 1.5, ryBot: 1.7 },
      { x: 0, y: 37.5, z: 35, rx: 2.4, ryTop: 1.1, ryBot: 1.3 },
      { x: 0, y: 36.8, z: 40, rx: 1.7, ryTop: 0.9, ryBot: 1.0 },
    ], () => ({ color: maskBlack, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.5, 46, 26], [s < 0 ? -12 : 2, 44, 22], [s < 0 ? -2 : 12, 59, 31], ({ sweep }) => {
      sweep([
        { x: s * 4.5, y: 45, z: 26, rx: 2.3, ryTop: 2.2, ryBot: 2.2 },
        { x: s * 6.2, y: 51, z: 26, rx: 2.0, ryTop: 1.8, ryBot: 1.6 },
        { x: s * 7.0, y: 56, z: 26, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y, z) => ({ color: z > 26.5 ? cream : maskBlack, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 32, -26], [-9, 18, -64], [9, 42, -23], ({ sweep }) => {
    sweep([
      { x: 0, y: 32, z: -25, rx: 3.8, ryTop: 3.8, ryBot: 3.8 },
      { x: 0, y: 29, z: -36, rx: 6.6, ryTop: 6.2, ryBot: 6.2 },
      { x: 0, y: 27, z: -48, rx: 6.8, ryTop: 6.4, ryBot: 6.4 },
      { x: 0, y: 25, z: -58, rx: 3.6, ryTop: 3.4, ryBot: 3.4 },
    ], (x, y, z) => ({ color: z <= -51 ? cream : (z >= -30 ? russetDeep : russetWarm), mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 6.4;
    const hx = s * 6.6;
    bone(`leg_F${side}_upper`, 'torso', [fx, 26, 16], [fx - 7, 12, 8], [fx + 7, 36, 24], ({ limb }) => {
      limb([
        { x: fx, y: 32, z: 14, rxLat: 4.1, rxMed: 4.1, rFront: 4.9, rBack: 4.7 },
        { x: fx, y: 22, z: 16, rxLat: 3.5, rxMed: 3.5, rFront: 3.9, rBack: 4.1 },
        { x: fx, y: 13, z: 16, rxLat: 3.1, rxMed: 3.1, rFront: 3.3, rBack: 3.5 },
      ], (x, y) => ({ color: y < 20 ? maskBlack : russet, mat: 'fur' }), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 13, 16], [fx - 6, 4, 9], [fx + 6, 16, 23], ({ limb }) => {
      limb([
        { x: fx, y: 14, z: 16, rxLat: 3.1, rxMed: 3.1, rFront: 3.3, rBack: 3.5 },
        { x: fx, y: 9, z: 16, rxLat: 2.9, rxMed: 2.9, rFront: 3.0, rBack: 3.1 },
        { x: fx, y: 5, z: 16.5, rxLat: 3.1, rxMed: 3.1, rFront: 3.1, rBack: 3.3 },
      ], () => ({ color: maskBlack, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_F${side}_foot`, `leg_F${side}_lower`, [fx, 5, 16.5], [fx - 6, 0, 9], [fx + 6, 7, 24], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 11 + z * z / 18 <= 1) {
            for (let y = 0; y <= 5; y++) point(fx + x, y, 17 + z, maskBlack, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 27, -16], [hx - 8, 12, -30], [hx + 8, 38, -6], ({ limb }) => {
      limb([
        { x: hx, y: 34, z: -15, rxLat: 4.7, rxMed: 4.7, rFront: 5.9, rBack: 5.7 },
        { x: hx, y: 22, z: -19, rxLat: 3.8, rxMed: 3.8, rFront: 4.5, rBack: 4.7 },
        { x: hx, y: 13, z: -20, rxLat: 3.1, rxMed: 3.1, rFront: 3.4, rBack: 3.6 },
      ], (x, y) => ({ color: y < 20 ? maskBlack : russet, mat: 'fur' }), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 13, -20], [hx - 6, 4, -27], [hx + 6, 16, -12], ({ limb }) => {
      limb([
        { x: hx, y: 14, z: -20, rxLat: 3.1, rxMed: 3.1, rFront: 3.4, rBack: 3.6 },
        { x: hx, y: 9, z: -19.0, rxLat: 2.9, rxMed: 2.9, rFront: 3.0, rBack: 3.1 },
        { x: hx, y: 5, z: -18.2, rxLat: 3.1, rxMed: 3.1, rFront: 3.1, rBack: 3.3 },
      ], () => ({ color: maskBlack, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_B${side}_foot`, `leg_B${side}_lower`, [hx, 5, -18.2], [hx - 6, 0, -25], [hx + 6, 7, -10], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 11 + z * z / 18 <= 1) {
            for (let y = 0; y <= 5; y++) point(hx + x, y, -18 + z, maskBlack, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = eyeSocketsOut;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildRussetBushFoxRig(ASSET_ID, ctx);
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

const FOX_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '赤毛小狐',
  nameEn: 'Russet Brush-Tail Companion Fox',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildRussetBushFoxRig(ASSET_ID, {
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
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '赤毛小狐',
  nameEn: 'Russet Brush-Tail Companion Fox',
  lore: '脖系皮质小铃圈的蓬尾赤狐，嗅觉敏锐擅长刨寻林间松露与浅埋钱匣，投喂烤禽肉便会贴靴轻快随行。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'kingdom_morningstar',
  tags: Object.freeze(['pets', 'companion', 'pet', 'russet_fox', 'truffle_sniffer', 'woodland']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 52,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'soft_fur', 'metallic_forged']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.62,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'russet_bush_fox',
    animateStates: AVAILABLE_ACTIONS,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'companion_head_pat',
      socketType: 'pet_interact',
      localPosition: Object.freeze({ x: 0, y: 0.48, z: 0.28 }),
    }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: FOX_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
