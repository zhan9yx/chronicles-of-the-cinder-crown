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
        -0.033,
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
  { side: 'L', bone: 'head', bounds: { min: [-0.055, 0.022, 0.055], max: [-0.033, 0.044, 0.077] }, center: [-0.044, 0.033, 0.066], facing: [0, 0, 1], voxelSize: 0.011, pupilShape: 'VerticalSlit', irisHex: '#f2b538', eyelidHex: '#8b3a1a', nocturnal: true },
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
      at: Object.freeze([0, -0.033, 0.011]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -0.033, 0.011]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -0.033, 0.011]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -0.033, 0.011]),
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
      bone: 'tail_2',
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
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated vulpine muzzle & snapping jaw via oralSculpt
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 31.2, 25],
    lip: (z) => 31.4 - 0.04 * (z - 25),
    tip: 35,
    skin: (x, y, z, ny, nx) => foxCoatShade(x, y, z, ny, nx),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plugs across body, neck, head, and brush tail
  const plugTorso = loftSocketPlug(BODY_PROFILE, -5, 1, 0.36, 3);
  const plugNeck0 = loftSocketPlug(BODY_PROFILE, 12, 1, 0.38, 3);
  const plugHead = loftSocketPlug(BODY_PROFILE, 21, 1, 0.38, 3);
  const plugTail1 = loftSocketPlug(TAIL_PROFILE, -26, -1, 0.36, 3);
  const plugTail2 = loftSocketPlug(TAIL_PROFILE, -34, -1, 0.36, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: FOX_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.72;
        else if (n.name === 'head') n.rotation.x += 0.26 + 0.08 * Math.sin(4.2 * t);
      }
    },
  });

  const part = sculptor(kernel);

  // 1. PELVIS (rear hindquarters, z = -18..-5)
  part('pelvis', 'root', [0, 21, -11], [-9, 13, -20], [9, 30, -2], (draw) => {
    draw.loft(BODY_PROFILE, -18, -5, foxCoatShade);
  });

  // 2. TORSO (agile fox ribcage & fluffy white chest ruff, z = -5..12)
  part('torso', 'pelvis', [0, 21, -5], [-10, 12, -9], [10, 31, 15], (draw) => {
    plugTorso.draw(draw.loft, PAL.furMain);
    draw.loft(BODY_PROFILE, -5, 12, foxCoatShade);
    // Fluffy white chest ruff tuft at anterior brisket
    draw.rod(
      [
        [0, 17.0, 11.0, 4.2],
        [0, 19.5, 13.0, 3.8],
        [0, 22.0, 13.5, 3.0],
      ],
      (x, y, z) => (hash3(x, y, z) > 0.65 ? PAL.creamShade : PAL.cream),
    );
  });

  // 3. NECK_0 (continuous arched neck + forest-green leather collar & golden companion bell)
  part('neck_0', 'torso', [0, 23, 12], [-8, 15, 8], [8, 38, 24], (draw) => {
    plugNeck0.draw(draw.loft, PAL.furMain);
    draw.loft(BODY_PROFILE, 12, 21, foxCoatShade);
    // Forest-green leather companion collar ring
    const steps = 20;
    for (let i = 0; i < steps; i++) {
      const th = (i / steps) * Math.PI * 2;
      const cx = Math.sin(th) * 5.8;
      const cy = 25.0 + Math.cos(th) * 5.5;
      const cz = 14.2 - Math.cos(th) * 1.4;
      draw.rod([[cx, cy, cz, 1.05], [cx, cy, cz + 0.6, 0.95]], i % 2 === 0 ? PAL.collar : PAL.collarDark);
    }
    // Gleaming golden companion bell under throat
    draw.rod(
      [
        [0, 19.2, 16.0, 1.8],
        [0, 17.6, 16.4, 2.0],
      ],
      (x, y) => (y >= 19 ? PAL.bellBright : y <= 17 ? PAL.bellShade : PAL.bellGold),
    );
  });

  // 4. HEAD (pointed fox skull, white cheek ruffs, golden eyes, black nose button, oralSculpt snout)
  sculptMatBone(kernel, 'head', 'neck_0', [0, 32, 21], [-11, 26, 18], [11, 41, 38], (draw) => {
    plugHead.draw(draw.loft, PAL.furMain);
    draw.loft(BODY_PROFILE, 21, 36, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === PAL.palate || c === PAL.gum || c === mouth.meta.throat) && (Math.abs(x) > 2 || z >= 33)) {
        return foxCoatShade(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition(draw, true);

    // Solid internal throat bulkhead (z=29..30) & vaulted palate roof (z=31..32, sigma=1.20)
    for (let bz = 29; bz <= 30; bz++) {
      for (let bx = -2; bx <= 2; bx++) {
        for (let by = 29; by <= 33; by++) draw.point(bx, by, bz, mouth.meta.throat);
      }
    }
    for (let pz = 31; pz <= 32; pz++) {
      for (let y = 31; y <= 33; y++) draw.clear(0, y, pz);
      draw.point(0, 34, pz, PAL.palate);
      for (const sx of [-1, 1]) {
        for (let y = 31; y <= 32; y++) draw.clear(sx, y, pz);
        draw.point(sx, 33, pz, PAL.palate);
      }
      for (const sx of [-2, 2]) {
        draw.point(sx, 31, pz, PAL.gum);
      }
    }
    // Solid dorsal snout bridge & lateral cheek shell preventing any exterior oral bleed
    for (let cz = 29; cz <= 33; cz++) {
      for (let bx = -2; bx <= 2; bx++) draw.point(bx, 35, cz, PAL.furMain);
      for (const sx of [-3, 3]) {
        for (let by = 30; by <= 34; by++) draw.point(sx, by, cz, by <= 31 ? PAL.cream : PAL.furMain);
      }
    }

    // Flared snow-cream cheek ruffs framing the fox face
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.0, 31.8, 23.0, 2.6],
          [s * 7.6, 31.4, 22.4, 2.0],
          [s * 8.6, 31.0, 21.8, 1.3],
        ],
        (x, y, z) => (hash3(x, y, z) > 0.68 ? PAL.creamShade : PAL.cream),
      );

      // Option B micro-recessed golden amber fox eyes with vertical slit & eyelid shutter
      for (let bx = 4; bx <= 5; bx++) {
        for (let by = 34; by <= 35; by++) {
          draw.clear(s * bx, by, 28);
          draw.clear(s * bx, by, 29);
          draw.point(s * bx, by, 25, PAL.eyePupil);
          const col = bx === 4 ? (by === 35 ? PAL.eyeGlint : PAL.eyePupil) : PAL.eyeGold;
          draw.point(s * bx, by, 26, col, 'eye_cornea');
          draw.point(s * bx, by, 27, col, 'eye_cornea');
        }
      }
      for (let bx = 4; bx <= 5; bx++) {
        draw.point(s * bx, 36, 26, PAL.furMain, 'eyelid_skin');
        draw.point(s * bx, 36, 27, PAL.furMain, 'eyelid_skin');
        draw.point(s * bx, 36, 28, PAL.furMain, 'eyelid_skin');
        draw.point(s * bx, 37, 27, PAL.furMain);
      }
    }

    // Glossy black fox nose button at tip of snout
    draw.rod([[0, 32.0, 35.4, 1.3], [0, 32.2, 36.4, 1.1]], PAL.nose);
  });

  // 5. JAW (articulated lower vulpine jaw carved by oralSculpt)
  sculptMatBone(kernel, 'jaw', 'head', [0, 31.2, 25], [-5, 27, 24], [5, 34, 36], (draw) => {
    draw.loft(BODY_PROFILE, 25, 35, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === PAL.tongue || c === PAL.gum || c === mouth.meta.throat) && (Math.abs(x) > 2 || z >= 33 || y <= 28)) {
        return PAL.cream;
      }
      return c;
    });
    mouth.dentition(draw, false);
    // Solid cream chin floor covering beneath throat/trough
    for (let cz = 27; cz <= 34; cz++) {
      for (let cx = -3; cx <= 3; cx++) draw.point(cx, 28, cz, PAL.cream);
    }
    // Sculpted tongue trough (z=31..32, [32, 30, 29, 30, 32], sigma=1.20)
    for (let tz = 31; tz <= 32; tz++) {
      for (let y = 30; y <= 32; y++) draw.clear(0, y, tz);
      draw.point(0, 29, tz, PAL.tongue);
      for (const sx of [-1, 1]) {
        for (let y = 31; y <= 32; y++) draw.clear(sx, y, tz);
        draw.point(sx, 30, tz, PAL.tongue);
      }
      for (const sx of [-2, 2]) {
        draw.point(sx, 32, tz, PAL.gum);
      }
    }
    // Lateral cream lip shell enclosing mouth sides
    for (let cz = 29; cz <= 32; cz++) {
      for (const sx of [-3, 3]) {
        for (let ly = 29; ly <= 32; ly++) draw.point(sx, ly, cz, PAL.cream);
      }
    }
    // Resting closed front lip seal on jaw
    for (let lz = 33; lz <= 35; lz++) {
      for (let lx = -2; lx <= 2; lx++) {
        for (let ly = 29; ly <= 32; ly++) draw.point(lx, ly, lz, PAL.cream);
      }
    }
  });

  // 7. POINTED BLACK-TIPPED FOX EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 5, 37, 23], [s * 5 - 5, 35, 18], [s * 5 + 6, 48, 26], (draw) => {
      draw.rod(
        [
          [s * 4.8, 37.5, 22.8, 2.6],
          [s * 6.4, 41.8, 21.8, 2.1],
          [s * 7.8, 45.6, 20.8, 1.3],
          [s * 8.4, 47.0, 20.4, 0.8],
        ],
        (x, y, z) => {
          if (y >= 44) return PAL.socks;
          if (z >= 22 && y <= 43 && Math.abs(x) <= 7) return PAL.earInner;
          return PAL.furMain;
        },
      );
    });
  }

  // 8. LUSH 3-SEGMENT WHITE-TIPPED BRUSH TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 21, -17], [-7, 15, -28], [7, 28, -15], (draw) => {
    draw.loft(TAIL_PROFILE, -26, -17, tailShade);
  });
  part('tail_1', 'tail_0', [0, 22, -26], [-8, 16, -36], [8, 30, -23], (draw) => {
    plugTail1.draw(draw.loft, PAL.furMain);
    draw.loft(TAIL_PROFILE, -34, -26, tailShade);
  });
  part('tail_2', 'tail_1', [0, 24, -34], [-7, 18, -45], [7, 32, -31], (draw) => {
    plugTail2.draw(draw.loft, PAL.cream);
    draw.loft(TAIL_PROFILE, -44, -34, tailShade);
  });

  // 9. FOUR AGILE VULPINE LEGS WITH SIGNATURE DARK STOCKINGS & PAWS AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 5.0;
      const lz = front ? 9 : -13;
      const kneeZ = lz + (front ? -1 : 2);

      part(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 18, lz], [lx - 5, 8, lz - 5], [lx + 5, 22, lz + 5], (draw) => {
        draw.rod(
          [
            [lx, 19.0, lz, 3.0],
            [lx, 14.0, (lz + kneeZ) * 0.5, 2.5],
            [lx, 10.0, kneeZ, 2.1],
          ],
          (x, y) => (y <= 11 ? PAL.socks : PAL.furMain),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 10, kneeZ], [lx - 4, 2, lz - 4], [lx + 4, 12, lz + 5], (draw) => {
        draw.rod(
          [
            [lx, 10.2, kneeZ, 2.0],
            [lx, 6.2, (kneeZ + lz + 1) * 0.5, 1.7],
            [lx, 3.0, lz + 1, 1.6],
          ],
          (x, y) => (y <= 5 ? PAL.socksDeep : PAL.socks),
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 3, lz + 1], [lx - 4, 0, lz - 2], [lx + 4, 5, lz + 6], (draw) => {
        // Neat dark vulpine paw pad + 3 sculpted toes flush at y = 0
        fillBox(draw, lx - 2, 0, lz, lx + 2, 2, lz + 3, PAL.socks);
        for (const toe of [-1, 0, 1]) {
          fillBox(draw, lx + toe, 0, lz + 3, lx + toe, 1, lz + 4, PAL.socksDeep);
        }
      });
    }
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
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
