/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_northland_frost_wolf.js
 * Session 5 Phase 3 - Wave P3F03 - Seat neon02
 *
 * Asset: `c6_mnt_northland_frost_wolf`
 * Pack: `pack_c6_wow_mounts_caravans_companions`
 * Name: 北境霜狼 / Northland Frost-Coat Companion Wolf
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted athletic northern timber-wolf silhouette (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) spanning hindquarters (`pelvis`), deep chest & thick silver-white winter
 *   shoulder ruff (`torso`), collared neck (`neck_0`), sculpted lupine cranium (`head`), and
 *   3-segment bushy brush tail (`tail_0 -> tail_1 -> tail_2`).
 * - Riveted dark-leather camp-guard collar with `metallic_forged` iron studs & front tag ring,
 *   plus piercing ice-blue `emissive_rune` wolf eyes and articulated pointed ears (`ear_L/R`).
 * - Articulated lupine jaw, dark wet nose, gum ridge, tongue & canine fangs via `oralSculpt`
 *   (`oral: mouth.meta`).
 * - Four 3-segment canid legs (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at
 *   `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'canid'`), with generous neck/head pitch range so `graze` brings the snout low.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.15,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.15, dorsalKeel: 0.12, ventralKeel: 0.08,
      flankFlat: 0.2, pearBias: 0.07, croupGroove: 0.06,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.16, 0.27, 13),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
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
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#70dcff",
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
        -0.084,
        0,
        0.112
      ],
      "max": [
        -0.056,
        0.028,
        0.14
      ]
    },
    "center": [
      -0.07,
      0.014,
      0.126
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "VerticalSlit",
    "irisHex": "#5cc8f8",
    "eyelidHex": "#1e2a38",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5cc8f8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.07,
        0,
        0.112
      ],
      "max": [
        0.098,
        0.028,
        0.14
      ]
    },
    "center": [
      0.084,
      0.014,
      0.126
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "VerticalSlit",
    "irisHex": "#5cc8f8",
    "eyelidHex": "#1e2a38",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5cc8f8",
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


export const ASSET_ID = 'c6_mnt_northland_frost_wolf';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.014;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'roar',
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
    const __legacySweep = (nodes, color) => g.sculptTaperedSpine(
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
    draw({ point, clear, sweepLegacy: __legacySweep, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.56,
  moodTint: Object.freeze([0.36, 0.78, 0.97]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.084, 0, 0.112], max: [-0.056, 0.028, 0.14] }, center: [-0.07, 0.014, 0.126], facing: [-1, 0, 0], voxelSize: 0.014, pupilShape: 'VerticalSlit', irisHex: '#5cc8f8', eyelidHex: '#1e2a38', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.07, 0, 0.112], max: [0.098, 0.028, 0.14] }, center: [0.084, 0.014, 0.126], facing: [1, 0, 0], voxelSize: 0.014, pupilShape: 'VerticalSlit', irisHex: '#5cc8f8', eyelidHex: '#1e2a38', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Medium',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  strideHz: 1.52,
  sway: 0.042,
  lateral: 0.026,
  counter: 0.052,
  tailLag: 0.62,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.012,
  curiosity: 0.34,
  idle: 'guard',
  windup: 0.32,
  strike: 0.14,
  recovery: 0.4,
  availableActions: AVAILABLE_ACTIONS,
});

// Northland frost-wolf coat & leather/iron camp-guard collar palette (never 0)
const PAL = Object.freeze({
  furDeep: 0x3a4654,
  furDark: 0x526173,
  furMain: 0x90a0b4,
  furLight: 0xc8d4e2,
  frostWhite: 0xf1f5f9,
  nose: 0x131922,
  pawPad: 0x222933,
  eyeRim: 0x1e2a38,
  eyeIce: 0x5cc8f8,
  eyeGlint: 0xd9f7ff,
  collarDark: 0x3b1f10,
  collarMid: 0x4c2916,
  collarEdge: 0x6b3c22,
  ironMid: 0xb0bccb,
  ironBright: 0xdce4ee,
  throat: 0x301622,
  palate: 0x6e2b42,
  gum: 0x2e2420,
  tongue: 0xc95b74,
  fangIvory: 0xf7f2e8,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeWolfCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Bright frost-white chest ruff, belly, and muzzle underside
  if (v < -0.25) return n > 0.3 ? PAL.frostWhite : PAL.furLight;
  // Dark slate dorsal saddle along spine and crown
  if (v > 0.48 && Math.abs(x) <= 7) {
    if (Math.abs(x) <= 2 && n > 0.38) return PAL.furDeep;
    return n > 0.55 ? PAL.furMain : PAL.furDark;
  }
  // Thick silver-frost shoulder ruff (z in 6..20)
  if (z >= 6 && z <= 20 && v < 0.35) {
    return n > 0.45 ? PAL.frostWhite : PAL.furLight;
  }
  if (n > 0.68) return PAL.furLight;
  if (n > 0.28) return PAL.furMain;
  return PAL.furDark;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.95], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.72], ry: [-0.58, 0.58], rz: [-0.32, 0.32] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.68], ry: [-0.06, 0.06], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.35, 0.3], ry: [-0.25, 0.35], rz: [-0.2, 0.42] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.35, 0.3], ry: [-0.35, 0.25], rz: [-0.42, 0.2] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.55, 0.48], ry: [-0.52, 0.52], rz: [-0.35, 0.35] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.48, 0.45], ry: [-0.56, 0.56], rz: [-0.35, 0.35] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.68], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.95, 0.35], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.68], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.95, 0.35], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.72], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.38, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.72], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.38, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.14, 0.14] }),
});

// Canid motionFit: 4 grounded 3-bone chains (upper -> lower -> paw) resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Continuous wolf body axial profile [z, centreY, rx, ry] from rump (-27) to nose tip (+47)
const WOLF_PROFILE = axialProfile([
  [-27, 33.5, 4.4, 4.6],
  [-20, 34.0, 9.2, 8.6],
  [-11, 33.4, 8.2, 7.6],
  [-2, 33.8, 8.4, 8.2],
  [8, 34.6, 10.2, 9.8],
  [16, 36.2, 10.6, 10.2],
  [22, 40.4, 8.2, 8.0],
  [28, 45.2, 7.6, 7.4],
  [34, 45.8, 7.8, 7.2],
  [39, 43.2, 5.2, 5.0],
  [44, 42.4, 3.6, 3.6],
  [47, 42.2, 2.2, 2.4],
]);

// Material-aware bone sculptor for metallic collar studs & emissive ice-blue eyes
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const clear = (x, y, z) => {
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix < dims[0] && iy < dims[1] && iz < dims[2]) {
          g.clear(ix, iy, iz);
        }
      };
      const __legacySweep = (nodes, color, mat = 1) => {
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
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, clear, sweepLegacy: __legacySweep, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(WOLF_PROFILE, {
    hinge: [0, 41, 33],
    lip: (z) => 41.6 - Math.max(0, (z - 34) * 0.08),
    tip: 46,
    baleen: false,
    skin: (x, y, z) => (z >= 40 ? PAL.frostWhite : shadeWolfCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 33, tip: 44 },
    lodStep: 2,
  });

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(WOLF_PROFILE, -6, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(WOLF_PROFILE, 17, -1, 0.36, 2);
  const plugHead = loftSocketPlug(WOLF_PROFILE, 28, -1, 0.38, 2);

  // 1. PELVIS: Muscular silver-grey wolf hindquarters & haunches
  part('pelvis', 'root', [0, 32, -16], [-12, 23, -29], [12, 44, -4], ({ point, loft }) => {
    __w13aLoft(point, WOLF_PROFILE, -27, -6, (x, y, z, v) => shadeWolfCoat(x, y, z, v));
  });

  // 2. TORSO: Deep northern timber-wolf ribcage + fluffy silver-white shoulder ruff
  part('torso', 'pelvis', [0, 33, -6], [-13, 22, -11], [13, 49, 20], ({ point, loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeWolfCoat(x, y, z, 0));
    __w13aLoft(point, WOLF_PROFILE, -6, 17, (x, y, z, v) => shadeWolfCoat(x, y, z, v));
    // Layered winter shoulder ruff tufts along front chest & flanks
    for (let z = 11; z <= 18; z++) {
      for (const s of [-1, 1]) {
        const ax = Math.round(9 + (z - 11) * 0.22);
        point(s * ax, 35, z, PAL.furLight);
        point(s * ax, 33, z, PAL.frostWhite);
      }
      if (z >= 14) {
        fillBox(point, -4, 25, z, 4, 28, z, PAL.frostWhite);
      }
    }
  });

  // 3. NECK_0: Thick winter-furred neck + riveted dark-leather camp-guard collar with iron studs
  partMat('neck_0', 'torso', [0, 38, 17], [-11, 27, 11], [11, 53, 31], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeWolfCoat(x, y, z, 0));
    __w13aLoft(point, WOLF_PROFILE, 17, 28, (x, y, z, v) => {
      // Riveted thick leather collar band at z = 20..24
      if (z >= 20 && z <= 24) {
        const edge = z === 20 || z === 24;
        return edge ? PAL.collarEdge : PAL.collarMid;
      }
      return shadeWolfCoat(x, y, z, v);
    });

    // Raised leather collar rim + forged iron rivets around neck circumference + front iron tag ring
    const [cy, rx, ry] = WOLF_PROFILE(22);
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * (rx + 0.8));
      const cyP = Math.round(cy + Math.sin(ang) * (ry + 0.8));
      for (let dz = -1; dz <= 1; dz++) {
        point(cx, cyP, 22 + dz, dz === 0 ? PAL.collarDark : PAL.collarMid);
      }
      if (a % 2 === 0) {
        const sx = Math.round(Math.cos(ang) * (rx + 1.4));
        const sy = Math.round(cy + Math.sin(ang) * (ry + 1.4));
        point(sx, sy, 22, PAL.ironBright, 'metallic_forged');
      }
    }
    // Front forged iron collar buckle & guard tag hanging beneath throat
    fillBox(point, -2, Math.round(cy - ry - 3), 22, 2, Math.round(cy - ry), 24, PAL.ironMid, 'metallic_forged');
    point(0, Math.round(cy - ry - 2), 24, PAL.ironBright, 'metallic_forged');
  });

  // 4. HEAD: Sculpted wolf skull, dark snout tip, cheek ruff, oralSculpt upper palate & ice-blue eyes
  partMat('head', 'neck_0', [0, 46, 28], [-12, 37, 22], [12, 55, 49], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeWolfCoat(x, y, z, 0));
    __w13aLoft(point, WOLF_PROFILE, 28, 47, (x, y, z, v, u, depth) => {
      if (z >= 33) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      // Dark wet lupine nose leather at tip
      if (z >= 45 && v >= 0.05 && Math.abs(x) <= 2) return PAL.nose;
      // Frost-white facial mask & muzzle bridge sides
      if (z >= 37 && v < 0.35) return PAL.frostWhite;
      if (Math.abs(x) >= 6 && z <= 35 && v < 0.15) return PAL.frostWhite;
      return shadeWolfCoat(x, y, z, v);
    });

    mouth.dentition({ point }, true);

    // Internal throat bulkhead & vaulted palate roof strictly inside lupine muzzle
    for (let z = 31; z <= 33; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = 39; y <= 44; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 35; z <= 41; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 42 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 40; y < roofY; y++) clear(x, y, z);
        point(x, roofY, z, PAL.palate);
      }
      for (const sSide of [-1, 1]) {
        point(sSide * 3, 41, z, PAL.frostWhite);
        point(sSide * 3, 42, z, PAL.frostWhite);
      }
    }
    for (let z = 42; z <= 44; z++) {
      for (let x = -2; x <= 2; x++) point(x, 42, z, PAL.frostWhite);
      clear(0, 41, z);
    }

    // Option B micro-recessed ice-blue northland wolf eyes aligned to lodStep: 2 bins ([-6,-5] -> -3, [4,5] -> 2)
    // Pure symmetric PAL.eyeIce cornea across z=36..37 so both eyes glow identically cyan in +Z, 3/4, and +X
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -6 : 4;
      const x1 = s < 0 ? -5 : 5;
      for (let x = x0; x <= x1; x++) {
        for (let y = 46; y <= 47; y++) {
          for (let z = 36; z <= 40; z++) clear(x, y, z);
        }
      }
      fillBox(point, x0, 46, 35, x1, 47, 35, PAL.eyeRim);
      fillBox(point, x0, 46, 36, x1, 47, 38, () => [PAL.eyeIce, 'eye_cornea']);
      fillBox(point, x0, 48, 35, x1, 48, 37, () => [PAL.eyeRim, 'eyelid_skin']);
      fillBox(point, x0, 49, 36, x1, 49, 37, PAL.furDeep);
      // Fluffy frost-white cheek ruff flare
      fillBox(point, s * 8, 42, 30, s * 9, 45, 34, PAL.frostWhite);
    }
  });

  // 5. JAW: Articulated lower lupine jaw with fangs & tongue via oralSculpt
  partMat('jaw', 'head', [0, 41, 33], [-7, 36, 32], [7, 44, 47], ({ point, clear, loft }) => {
    __w13aLoft(point, WOLF_PROFILE, 33, 46, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if (c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === PAL.throat || c === mouth.meta.throat) {
        return PAL.frostWhite;
      }
      return c;
    });
    mouth.dentition({ point }, false);
    for (let z = 34; z <= 42; z++) {
      for (let x = -2; x <= 2; x++) point(x, 37, z, PAL.frostWhite);
      for (const sSide of [-1, 1]) {
        point(sSide * 3, 38, z, PAL.frostWhite);
        point(sSide * 3, 39, z, PAL.frostWhite);
        point(sSide * 3, 40, z, PAL.frostWhite);
        point(sSide * 3, 41, z, PAL.frostWhite);
      }
    }
    for (let z = 35; z <= 41; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 41 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 42; y++) clear(x, y, z);
        point(x, floorY, z, ax === 2 ? PAL.gum : PAL.tongue);
      }
    }
    for (let z = 42; z <= 44; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 38, z, PAL.frostWhite);
        point(x, 39, z, PAL.frostWhite);
        point(x, 40, z, PAL.frostWhite);
        point(x, 41, z, PAL.frostWhite);
      }
    }
  });

  // 6 & 7. EAR_L / EAR_R: Erect pointed wolf ears with slate backs and frost-white inner fur
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -9 : 2;
    const hiX = s < 0 ? -2 : 9;
    part(`ear_${side}`, 'head', [s * 5, 51, 31], [loX, 49, 28], [hiX, 62, 35], ({ point }) => {
      for (let dy = 0; dy <= 10; dy++) {
        const w = Math.max(1, Math.round(2.6 - dy * 0.22));
        const cx = Math.round(s * (5 + dy * 0.18));
        const cz = Math.round(31 - dy * 0.12);
        for (let ox = -w; ox <= w; ox++) {
          point(cx + ox, 51 + dy, cz - 1, dy > 7 ? PAL.furDeep : PAL.furDark);
          point(cx + ox, 51 + dy, cz, Math.abs(ox) < w ? PAL.frostWhite : PAL.furMain);
        }
      }
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Thick bushy winter wolf brush tail with white tip
  part('tail_0', 'pelvis', [0, 34, -26], [-6, 25, -39], [6, 40, -24], ({ point, rod }) => {
    __w13aSweep(point, 
      [
        [0, 34, -26, 3.6],
        [0, 33, -31, 4.4],
        [0, 31, -37, 4.8],
      ],
      (x, y, z) => (y >= 34 ? PAL.furDark : y <= 29 ? PAL.frostWhite : PAL.furMain)
    );
  });

  part('tail_1', 'tail_0', [0, 31, -37], [-6, 20, -58], [6, 37, -35], ({ point, rod }) => {
    __w13aSweep(point, 
      [
        [0, 31, -37, 4.6],
        [0, 29, -43, 4.8],
        [0, 27, -48, 4.0],
        [0, 26, -53, 3.0],
        [0, 26.5, -56.5, 1.5],
      ],
      (x, y, z) => (z <= -51 ? PAL.frostWhite : y >= 31 ? PAL.furDeep : y <= 26 ? PAL.frostWhite : PAL.furLight)
    );
  });

  // 11..22. FOUR 3-SEGMENT CANID LEGS (FL, FR, BL, BR: upper -> lower -> paw)
  // Every paw rests strictly flush at y = 0..2 with solid frost-white toes so LOD0 & LOD1 lock min.y === 0.
  const legSpecs = [
    { id: 'FL', sx: -7, hipZ: 12, kneeZ: 11, ankleZ: 12, isRear: false },
    { id: 'FR', sx: 7, hipZ: 12, kneeZ: 11, ankleZ: 12, isRear: false },
    { id: 'BL', sx: -7, hipZ: -19, kneeZ: -23, ankleZ: -20, isRear: true },
    { id: 'BR', sx: 7, hipZ: -19, kneeZ: -23, ankleZ: -20, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 5, 14, Math.min(hipZ, kneeZ) - 5];
    const uHi = [sx + 5, 35, Math.max(hipZ, kneeZ) + 5];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 30, hipZ], uLo, uHi, ({ point, rod }) => {
      __w13aSweep(point, 
        [
          [sx, 31, hipZ, isRear ? 4.2 : 3.8],
          [sx, 24, Math.round((hipZ + kneeZ) * 0.5), isRear ? 3.4 : 3.0],
          [sx, 17, kneeZ, 2.7],
        ],
        (x, y, z) => (y >= 26 ? PAL.furMain : PAL.furLight)
      );
    });

    const lLo = [sx - 4, 3, Math.min(kneeZ, ankleZ) - 4];
    const lHi = [sx + 4, 20, Math.max(kneeZ, ankleZ) + 4];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 17, kneeZ], lLo, lHi, ({ point, rod }) => {
      __w13aSweep(point, 
        [
          [sx, 17, kneeZ, 2.6],
          [sx, 11, Math.round((kneeZ + ankleZ) * 0.5), 2.2],
          [sx, 5, ankleZ, 2.0],
        ],
        (x, y, z) => (y <= 10 ? PAL.frostWhite : PAL.furLight)
      );
    });

    const pLo = [sx - 4, 0, ankleZ - 3];
    const pHi = [sx + 4, 7, ankleZ + 6];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 5, ankleZ], pLo, pHi, ({ point}) => {
      __w13aSweep(point, 
        [
          [sx, 5, ankleZ, 2.0],
          [sx, 2.5, ankleZ + 1.5, 2.2],
          [sx, 1.5, ankleZ + 3.5, 1.8],
        ],
        PAL.frostWhite
      );
      // Grounded wolf paw pad sitting flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 4, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 4)) return null;
        if (y === 0) return PAL.pawPad;
        if (z === ankleZ + 4 && y === 1 && Math.abs(x - sx) <= 1) return PAL.nose;
        return PAL.frostWhite;
      });
    });
  }

  const handle = rigHandle.complete();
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '北境霜狼',
  nameEn: 'Northland Frost-Coat Companion Wolf',
  lore: '颈套铆钉厚皮项圈的银灰随行狼，耐寒厚毛可抵御暴雪，夜间守在帐篷风口警觉低吼驱离靠近的野兽。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pets', 'companion', 'pet', 'frost_wolf', 'camp_guard', 'northland']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
