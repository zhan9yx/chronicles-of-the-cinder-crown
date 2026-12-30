/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_creekside_river_otter.js
 * Session 5 Phase 3 - Wave P3F09 - Seat neon02
 *
 * Asset: `c8_rnch_creekside_river_otter`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 溪畔小水獭 / Creekside Pebble Otter
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted sleek streamlined semi-aquatic mustelid body (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with glossy water-repellent dark-chestnut dorsal coat (`glaze`
 *   sheen), warm cream-tan throat and belly, broad flattened otter skull, small rounded water-
 *   sealing ears (`ear_L/R`), whiskered snout, and muscular 3-segment tapered rudder tail
 *   (`tail_0 -> tail_1 -> tail_2`).
 * - Articulated piscivorous oral cavity, tongue & small fangs via `oralSculpt` (`oral: mouth.meta`).
 * - Four sturdy short 3-segment legs ending in broad webbed paddle paws
 *   (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at `y = 0` on both LOD0 and
 *   LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`),
 *   with generous neck/head pitch so `graze` brings the snout low toward ground/water.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "mustelid_otter",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0095,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4e4036",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f0bc4a",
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
        -0.03805,
        0,
        0.057
      ],
      "max": [
        -0.02855,
        0.019,
        0.0855
      ]
    },
    "center": [
      -0.0333,
      0.0095,
      0.07125
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#482e1e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03795,
        0,
        0.057
      ],
      "max": [
        0.04745,
        0.019,
        0.0855
      ]
    },
    "center": [
      0.0427,
      0.0095,
      0.07125
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#482e1e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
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


export const ASSET_ID = 'c8_rnch_creekside_river_otter';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';

function _w16aLoftTube(pointFn, nodes, shadeFn, opts = {}) {
  const rxMul = opts.rxMul ?? 1.04;
  const ryMul = opts.ryMul ?? 1.06;
  const stations = nodes.map((pt) => {
    const [x, y, z, r = 1.0] = pt;
    const rad = Math.max(0.55, r);
    return { x, y, z, rx: rad * rxMul, ry: rad * ryMul };
  });
  const colFn = typeof shadeFn === 'function' ? shadeFn : () => shadeFn;
  return sweepTransportTube(
    (x, y, z, col) => pointFn(x, y, z, col),
    stations,
    (x, y, z, u, v, t) => colFn(x, y, z, u, v, t),
    {
      capStart: opts.capStart ?? true,
      capEnd: opts.capEnd ?? true,
      linear: opts.linear ?? false,
      relief: opts.relief ?? null,
      maxReliefPad: opts.maxReliefPad ?? 2.0,
    }
  );
}

export const VOXEL_SIZE = 0.0095;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'prowl',
  'backstep',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 0x3b2618,
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.03805, 0, 0.057], max: [-0.02855, 0.019, 0.0855] }, center: [-0.0333, 0.0095, 0.07125], facing: [-1, 0, 0], voxelSize: 0.0095, pupilShape: 'Round', irisHex: '#3b2618', eyelidHex: '#482e1e', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.03795, 0, 0.057], max: [0.04745, 0.019, 0.0855] }, center: [0.0427, 0.0095, 0.07125], facing: [1, 0, 0], voxelSize: 0.0095, pupilShape: 'Round', irisHex: '#3b2618', eyelidHex: '#482e1e', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['pebble_juggle', 'whisker_twitch', 'creek_dive']),
  strideHz: 1.56,
  sway: 0.056,
  lateral: 0.036,
  counter: 0.052,
  tailLag: 0.78,
  crestLag: 0.2,
  breathHz: 0.48,
  breath: 0.01,
  curiosity: 0.4,
  idle: 'forage',
  windup: 0.28,
  strike: 0.14,
  recovery: 0.36,
  availableActions: AVAILABLE_ACTIONS,
});

// Sleek glossy chestnut river otter palette (never 0)
const PAL = Object.freeze({
  furAbyss: 0x3a2417,
  furDeep: 0x482e1e,
  furMid: 0x593a27,
  furChestnut: 0x6b4730,
  furWarm: 0x7d553b,
  creamBelly: 0xdfd0b8,
  creamTan: 0xcab79b,
  noseDark: 0x1b1411,
  eyeDark: 0x1b1411,
  eyeGlint: 0xf5f2eb,
  whisker: 0xf0e8dc,
  webDark: 0x36241a,
  pebbleMid: 0x92a0ad,
  pebbleLight: 0xb0bec9,
  throat: 0x381c22,
  palate: 0x6b323d,
  gum: 0x2e2420,
  tongue: 0xb05a6a,
  fangIvory: 0xfaf5eb,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeOtterCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Warm cream-tan throat, cheek bib, and underside
  if (v < -0.26) return n > 0.35 ? PAL.creamBelly : PAL.creamTan;
  // Sleek dark-brown dorsal ridge
  if (v > 0.52) return n > 0.45 ? PAL.furDeep : PAL.furAbyss;
  if (n > 0.72) return PAL.furWarm;
  if (n > 0.35) return PAL.furChestnut;
  return PAL.furMid;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.26, 0.28], ry: [-0.32, 0.32], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.95], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.72], ry: [-0.58, 0.58], rz: [-0.32, 0.32] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.38], ry: [-0.06, 0.06], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.2, 0.28] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.28, 0.2] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.48, 0.48], ry: [-0.62, 0.62], rz: [-0.36, 0.36] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.52, 0.52], ry: [-0.68, 0.68], rz: [-0.4, 0.4] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.7, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.85, 0.02], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.7, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.85, 0.02], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.02, 0.88], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.02, 0.88], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
});

// Plantigrade motionFit: 4 grounded webbed-paw 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([]),
});

// Sleek streamlined semi-aquatic otter axial profile [z, centreY, rx, ry] (-24 to +35)
const OTTER_PROFILE = axialProfile([
  [-24, 14.0, 5.4, 4.8],
  [-16, 15.2, 8.2, 6.8],
  [-5, 15.0, 8.0, 6.6],
  [8, 15.4, 8.2, 6.8],
  [16, 16.4, 7.2, 6.2],
  [23, 18.2, 6.6, 5.6],
  [29, 18.0, 6.2, 5.0],
  [33, 16.8, 4.4, 3.6],
  [35, 16.4, 2.6, 2.4],
]);

// Material-aware bone sculptor for sleek glossy waterproof dorsal sheen
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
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
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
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

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(OTTER_PROFILE, {
    hinge: [0, 14, 27],
    lip: () => 15.2,
    tip: 34,
    baleen: false,
    skin: (x, y, z) => (z >= 30 ? PAL.creamBelly : shadeOtterCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 29, tip: 34 },
    lodStep: 2,
  });

  const _i6w14OtterLut = new Map([
    [PAL.furAbyss, 'fur'],
    [PAL.furDeep, 'fur'],
    [PAL.furMid, 'fur'],
    [PAL.furChestnut, 'fur'],
    [PAL.furWarm, 'fur'],
    [PAL.creamBelly, 'fur'],
    [PAL.creamTan, 'fur'],
    [PAL.whisker, 'fur'],
    [PAL.noseDark, 'skin_living'],
    [PAL.webDark, 'skin_living'],
    [PAL.pebbleMid, 'stone'],
    [PAL.pebbleLight, 'stone'],
    [PAL.throat, 'skin_living'],
    [PAL.palate, 'skin_living'],
    [PAL.gum, 'skin_living'],
    [PAL.tongue, 'skin_living'],
    [PAL.fangIvory, 'plaster'],
  ]);
  _w14WrapBones(
    rigHandle,
    () => 'fur',
    (_n, _r, _g, _b, p, rgb) => _i6w14OtterLut.get(rgb) || p,
  );

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(OTTER_PROFILE, -4, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(OTTER_PROFILE, 15, -1, 0.34, 2);
  const plugHead = loftSocketPlug(OTTER_PROFILE, 23, -1, 0.36, 2);

  // 1. PELVIS: Sleek streamlined otter hindquarters
  partMat('pelvis', 'root', [0, 14, -14], [-10, 7, -26], [10, 24, 1], ({ loft, point }) => {
    loft(OTTER_PROFILE, -24, -4, (x, y, z, v) => shadeOtterCoat(x, y, z, v));
    const [cy, rx, ry] = OTTER_PROFILE(-4);
    const caps = [[ -3, 0.86 ], [ -2, 0.66 ], [ -1, 0.42 ], [ 0, 0.18 ]];
    for (const [cz, sc] of caps) {
      const crx = Math.max(1, rx * sc);
      const cry = Math.max(1, ry * sc);
      for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
        const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
        for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
          const c = shadeOtterCoat(x, y, cz, (y - cy) / cry);
          if (c != null) point(x, y, cz, c);
        }
      }
    }
  });

  // 2. TORSO: Elongated glossy dark-chestnut otter torso + cream-tan belly + tucked river pebble
  partMat('torso', 'pelvis', [0, 14, -4], [-10, 7, -8], [10, 25, 18], ({ point, loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeOtterCoat(x, y, z, 0));
    loft(OTTER_PROFILE, -4, 15, (x, y, z, v) => shadeOtterCoat(x, y, z, v));
    // Favorite smooth blue-grey creek pebble tucked in chest fur pouch
    fillBox(point, -2, 8, 9, 2, 10, 12, (x, y, z) => {
      if (Math.abs(x) === 2 && (z === 9 || z === 12)) return null;
      return y === 10 ? PAL.pebbleLight : PAL.pebbleMid;
    });
  });

  // 3. NECK_0: Thick streamlined swimmer's neck with warm cream-tan throat bib
  partMat('neck_0', 'torso', [0, 16, 15], [-9, 9, 10], [9, 25, 25], ({ loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeOtterCoat(x, y, z, 0));
    loft(OTTER_PROFILE, 15, 23, (x, y, z, v) => shadeOtterCoat(x, y, z, v));
  });

  // 4. HEAD: Broad flattened otter skull, dark wet nose, cream cheeks, glossy eyes & long whiskers
  partMat('head', 'neck_0', [0, 18, 23], [-10, 12, 18], [10, 25, 38], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeOtterCoat(x, y, z, 0));
    loft(OTTER_PROFILE, 23, 35, (x, y, z, v, u, depth) => {
      if (z >= 27) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (oral === PAL.throat || oral === PAL.palate || oral === PAL.gum) {
          if (Math.abs(u) < 0.54 && z < 32) return oral;
        }
      }
      // Broad dark wet diamond nose leather
      if (z >= 34 && Math.abs(x) <= 2 && v >= 0.0) return PAL.noseDark;
      // Bright cream whisker cheeks & chin muzzle
      if (z >= 29 && v < 0.15) return PAL.creamBelly;
      return shadeOtterCoat(x, y, z, v);
    });

    mouth.dentition({ point }, true);
    for (let z = 28; z <= 29; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 14; y <= 18; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      const yRoof = 15 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
      for (let y = 14; y < yRoof; y++) clear(x, y, 31);
      point(x, yRoof, 31, ax <= 1 && yRoof <= 17 ? PAL.palate : shadeOtterCoat(x, yRoof, 31, 0.2));
    }
    for (let z = 31; z <= 34; z++) { clear(0, 15, z); clear(0, 16, z); }

    // Option B Living Eyes at exact original coords (x=s*4-1..s*4+1, y=18..20, z=29..31)
    for (const s of [-1, 1]) {
      // 1) Clear old eye outer socket recess
      for (let y = 18; y <= 21; y += 1) {
        for (let z = 29; z <= 31; z += 1) {
          for (let dx = 4; dx <= 6; dx += 1) clear(s * dx, y, z);
        }
      }
      // 3) Layered eye_cornea (2x2x2 cluster for LOD0 & LOD1)
      for (let y = 18; y <= 19; y += 1) {
        for (let z = 29; z <= 31; z += 1) {
          for (const dx of [3, 4]) {
            const col = dx === 4 && y === 19 && z === 31 ? PAL.eyeGlint : y === 18 && z === 30 ? PAL.eyeDark : 0x3b2618;
            point(s * dx, y, z, col, 'eye_cornea');
          }
        }
      }
      // 4) Upper eyelid shutter (eyelid_skin, 2x2x2 exposed)
      for (let y = 20; y <= 21; y += 1) {
        for (let z = 29; z <= 31; z += 1) {
          for (const dx of [3, 4]) point(s * dx, y, z, PAL.furDeep, 'eyelid_skin');
        }
      }
      // Solidly attached cream-white whisker tufts flush against muzzle cheeks (no floating specks)
      point(s * 4, 16, 32, PAL.whisker);
      point(s * 5, 16, 32, PAL.whisker);
      point(s * 4, 16, 33, PAL.whisker);
    }
  });

  // 5. JAW: Articulated lower otter jaw via oralSculpt (outer edge masked to cream fur)
  partMat('jaw', 'head', [0, 16, 27], [-6, 11, 26], [6, 17, 35], ({ point, clear, loft }) => {
    const isOral = (c) => c === PAL.throat || c === PAL.palate || c === PAL.gum || c === PAL.tongue || c === mouth.meta.throat;
    loft(OTTER_PROFILE, 27, 34, (x, y, z, v, u, depth) => {
      if (y < 15.2 && (Math.abs(u) >= 0.68 || z >= 33)) return PAL.creamBelly;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.54 || z >= 32)) return PAL.creamBelly;
      return c;
    });
    fillBox(point, -2, 13, 28, 2, 14, 33, PAL.creamBelly);
    mouth.dentition({ point }, false);
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      const yTop = 16 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
      for (let y = yTop + 1; y <= 17; y++) clear(x, y, 31);
      point(x, yTop, 31, ax <= 1 && yTop >= 14 ? PAL.tongue : PAL.creamBelly);
    }
  });

  // 6 & 7. EAR_L / EAR_R: Small rounded water-sealing otter ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -8 : 3;
    const hiX = s < 0 ? -3 : 8;
    part(`ear_${side}`, 'head', [s * 5.5, 22, 25], [loX, 20, 23], [hiX, 25, 27], ({ point }) => {
      fillBox(point, s * 6 - 1, 21, 24, s * 6 + 1, 23, 26, (x, y, z) => {
        if (z === 26 && y === 22 && x === s * 6) return PAL.creamTan;
        return PAL.furDeep;
      });
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Thick muscular tapered 3-segment rudder tail
  partMat('tail_0', 'pelvis', [0, 14, -23], [-7, 7, -38], [7, 21, -21], ({ point }) => {
    _w16aLoftTube(point, 
      [
        [0, 14, -23, 5.2],
        [0, 13, -30, 4.6],
        [0, 12, -36, 4.0],
      ],
      (x, y, z) => (y <= 10 ? PAL.creamTan : PAL.furChestnut),
      1
    , { rxMul: 1.12, ryMul: 1.04, relief: (u, v, t) => Math.sin(t * 9.0) * 0.24 });
  });

  partMat('tail_1', 'tail_0', [0, 12, -36], [-6, 6, -51], [6, 17, -34], ({ point }) => {
    _w16aLoftTube(point, 
      [
        [0, 12, -36, 3.8],
        [0, 11, -43, 3.2],
        [0, 10, -49, 2.6],
      ],
      (x, y, z) => (y <= 9 ? PAL.furMid : PAL.furDeep),
      1
    , { rxMul: 1.12, ryMul: 1.04, relief: (u, v, t) => Math.sin(t * 9.0) * 0.24 });
  });

  partMat('tail_2', 'tail_1', [0, 10, -49], [-4, 6, -62], [4, 14, -47], ({ point }) => {
    _w16aLoftTube(point, 
      [
        [0, 10, -49, 2.5],
        [0, 9.5, -55, 1.8],
        [0, 9.2, -60, 1.0],
      ],
      PAL.furAbyss,
      1
    , { rxMul: 1.12, ryMul: 1.04, relief: (u, v, t) => Math.sin(t * 9.0) * 0.24 });
  });

  // 11..22. FOUR STURDY SHORT 3-SEGMENT LEGS WITH BROAD WEBBED PADDLE PAWS
  // Every webbed paw rests strictly flush at y = 0..2 so LOD0 & LOD1 lock min.y === 0.
  const legSpecs = [
    { id: 'FL', sx: -6, hipZ: 12, kneeZ: 11, ankleZ: 12, isRear: false },
    { id: 'FR', sx: 6, hipZ: 12, kneeZ: 11, ankleZ: 12, isRear: false },
    { id: 'BL', sx: -6, hipZ: -15, kneeZ: -18, ankleZ: -16, isRear: true },
    { id: 'BR', sx: 6, hipZ: -15, kneeZ: -18, ankleZ: -16, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 4, 5, Math.min(hipZ, kneeZ) - 4];
    const uHi = [sx + 4, 17, Math.max(hipZ, kneeZ) + 4];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 13, hipZ], uLo, uHi, ({ point }) => {
      _w16aLoftTube(point, 
        [
          [sx, 13, hipZ, isRear ? 3.2 : 2.8],
          [sx, 10, Math.round((hipZ + kneeZ) * 0.5), 2.5],
          [sx, 7, kneeZ, 2.2],
        ],
        PAL.furChestnut
      , { rxMul: 1.12, ryMul: 1.04, relief: (u, v, t) => Math.sin(t * 9.0) * 0.24 });
    });

    const lLo = [sx - 3, 2, Math.min(kneeZ, ankleZ) - 3];
    const lHi = [sx + 3, 9, Math.max(kneeZ, ankleZ) + 3];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 7, kneeZ], lLo, lHi, ({ point }) => {
      _w16aLoftTube(point, 
        [
          [sx, 7, kneeZ, 2.1],
          [sx, 5, Math.round((kneeZ + ankleZ) * 0.5), 1.9],
          [sx, 3, ankleZ, 1.8],
        ],
        PAL.furDeep
      , { rxMul: 1.12, ryMul: 1.04, relief: (u, v, t) => Math.sin(t * 9.0) * 0.24 });
    });

    const pLo = [sx - 4, 0, ankleZ - 3];
    const pHi = [sx + 4, 5, ankleZ + 6];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 3, ankleZ], pLo, pHi, ({ point }) => {
      _w16aLoftTube(point, 
        [
          [sx, 3, ankleZ, 1.8],
          [sx, 1.8, ankleZ + 2, 2.0],
        ],
        PAL.furDeep
      , { rxMul: 1.12, ryMul: 1.04, relief: (u, v, t) => Math.sin(t * 9.0) * 0.24 });
      // Broad webbed otter paddle paw sitting flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 3, 0, ankleZ - 1, sx + 3, 2, ankleZ + 4, (x, y, z) => {
        if (Math.abs(x - sx) === 3 && (z === ankleZ - 1 || z === ankleZ + 4)) return null;
        if (y === 0) return PAL.webDark;
        if (z >= ankleZ + 2 && Math.abs(x - sx) % 2 === 1) return PAL.webDark; // Webbing between toes
        return PAL.furAbyss;
      });
    });
  }

  const handle = rigHandle.complete();
  handle.motionFit = MOTION_FIT;
  handle.groundOffsetY = 0;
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '溪畔小水獭',
  nameEn: 'Creekside Pebble Otter',
  lore: '油亮栗褐短毛滴水不沾，投喂鲜小鱼后会潜入浅溪摸回光滑彩石与河蚌，总把最圆的石子揣在怀里。',
  category: 'pet',
  domain: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'ranch_pet', 'creek_otter', 'amphibious', 'companion']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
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

function _w14WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          const curSlot = v >>> 24;
          if (!v || curSlot === 0) continue;
          const curKey = g.materialKeys[curSlot - 1];
          if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, curKey || primary, rgb);
          if (nextKey && nextKey !== curKey) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
