/**
 * @file src/content/packs/pets/p3f_harbor_river_otter.js
 * Session 5 Phase 3 - Wave P3F15 - Seat neon02
 *
 * Asset: `c2_pet_harbor_river_otter`
 * Pack: `pack_c2_pets_companions`
 * Name: 海港水獭 / Harbor River Otter
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted playful harbor-companion otter (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with sleek glossy chestnut-brown dorsal coat (glossy `glaze` wet sheen),
 *   pale cream throat and belly, whiskered snout, small rounded ears (`ear_L/R`), braided
 *   sailor-blue neck cord with tiny forged brass anchor charm (`brass`), and muscular
 *   tapered 3-segment rudder tail (`tail_0 -> tail_1 -> tail_2`).
 * - Articulated piscivorous oral cavity, tongue & dentition via `oralSculpt` (`oral: mouth.meta`).
 * - Four sturdy short 3-segment limbs ending in broad webbed paddle paws
 *   (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at `y = 0` on both LOD0 and
 *   LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`),
 *   with generous neck/head pitch so `graze` brings the snout low toward ground or water.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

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
        -0.04755,
        0.0095,
        0.0475
      ],
      "max": [
        -0.01905,
        0.038,
        0.076
      ]
    },
    "center": [
      -0.0333,
      0.02375,
      0.06175
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#3e2f24",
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
        0.02845,
        0.0095,
        0.0475
      ],
      "max": [
        0.05695,
        0.038,
        0.076
      ]
    },
    "center": [
      0.0427,
      0.02375,
      0.06175
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#3e2f24",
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


export const ASSET_ID = 'c2_pet_harbor_river_otter';
export const PACK_ID = 'pack_c2_pets_companions';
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
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0475, 0, 0.038]),
      max: Object.freeze([-0.019, 0.057, 0.0855]),
    }),
    center: Object.freeze([-0.03325, 0.02375, 0.06175]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0095,
    pupilShape: 'Round',
    irisHex: '#241c18',
    eyelidHex: '#3e2f24',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0285, 0, 0.038]),
      max: Object.freeze([0.057, 0.057, 0.0855]),
    }),
    center: Object.freeze([0.04275, 0.02375, 0.06175]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0095,
    pupilShape: 'Round',
    irisHex: '#241c18',
    eyelidHex: '#3e2f24',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'plantigrade',
  archetype: 'quadruped',
  strideHz: 1.54,
  sway: 0.056,
  lateral: 0.036,
  counter: 0.052,
  tailLag: 0.78,
  crestLag: 0.2,
  breathHz: 0.5,
  breath: 0.011,
  curiosity: 0.46,
  idle: 'forage',
  windup: 0.26,
  strike: 0.14,
  recovery: 0.35,
  availableActions: AVAILABLE_ACTIONS,
});

// Glossy chestnut harbor otter palette with sailor-blue cord & brass anchor charm (never 0)
const PAL = Object.freeze({
  furAbyss: 0x3e2618,
  furDeep: 0x54331f,
  furMid: 0x674028,
  furChestnut: 0x784c31,
  furWarm: 0x8e5d3e,
  creamBelly: 0xe8dcc6,
  creamWarm: 0xd5c5a8,
  cordNavy: 0x224c82,
  cordBright: 0x3c74b8,
  brassAnchor: 0xe6ba3e,
  brassShade: 0xb88f28,
  noseDark: 0x1c1512,
  eyeDark: 0x1a1411,
  eyeGlint: 0xf7f4ed,
  whisker: 0xf2ebe0,
  webDark: 0x38251a,
  throat: 0x3d1c23,
  palate: 0x70323f,
  gum: 0x2e2420,
  tongue: 0xb55e6e,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeHarborOtter(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Pale cream throat, bib, and belly
  if (v < -0.24) return n > 0.35 ? PAL.creamBelly : PAL.creamWarm;
  // Glossy chestnut dorsal ridge
  if (v > 0.52) return n > 0.45 ? PAL.furDeep : PAL.furAbyss;
  if (n > 0.7) return PAL.furWarm;
  if (n > 0.32) return PAL.furChestnut;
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
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.7, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.85, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.7, 0.68], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.85, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.4, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.4, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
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
});

// Sleek streamlined harbor otter axial profile [z, centreY, rx, ry] (-22 to +33)
const HARBOR_OTTER_PROFILE = axialProfile([
  [-22, 13.8, 5.2, 4.6],
  [-14, 15.0, 8.0, 6.6],
  [-4, 14.8, 7.8, 6.4],
  [8, 15.4, 8.0, 6.6],
  [15, 16.8, 6.8, 6.0],
  [22, 18.8, 6.4, 5.4],
  [27, 18.4, 5.8, 4.8],
  [31, 17.2, 4.0, 3.4],
  [33, 16.8, 2.4, 2.2],
]);

// Material-aware bone sculptor for glossy dorsal coat & forged brass anchor charm
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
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

  const mouth = oralSculpt(HARBOR_OTTER_PROFILE, {
    hinge: [0, 16, 22],
    lip: () => 16.4,
    tip: 33,
    baleen: false,
    skin: (x, y, z) => (z >= 28 ? PAL.creamBelly : shadeHarborOtter(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });
  {
    const _lutOrigBone = rigHandle.bone.bind(rigHandle);
    const _lutPrimary = (bn) => {
      return 'fur';
    };
    const _lutHex = Object.freeze({
      0x3e2618: 'fur',
      0x54331f: 'fur',
      0x674028: 'fur',
      0x784c31: 'fur',
      0x8e5d3e: 'fur',
      0xe8dcc6: 'fur',
      0xd5c5a8: 'fur',
      0xf2ebe0: 'fur',
      0x224c82: 'fabric',
      0x3c74b8: 'fabric',
      0xe6ba3e: 'brass',
      0xb88f28: 'brass',
      0x1c1512: 'skin_living',
      0x38251a: 'skin_living',
      0x3d1c23: 'skin_living',
      0x70323f: 'skin_living',
      0x2e2420: 'skin_living',
      0xb55e6e: 'skin_living',
    });
    const _lutResolve = (bn, rgb, x, y, z, dims, p) => {
      if ((bn.startsWith('leg_') && bn.endsWith('_paw')) && rgb === 0x38251a) return 'skin_living';
      if (bn.startsWith('tail_')) return 'fur';
      return _lutHex[rgb] || p;
    };
    rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _lutOrigBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _lutOrigBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _lutPrimary(boneName);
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
                if (!val) continue;
                const curSlot = val >>> 24;
                if (!curSlot) continue;
                const curKey = g.materialKeys[curSlot - 1];
                if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
                const rgb = val & 0xFFFFFF;
                const mk = _lutResolve(boneName, rgb, x, y, z, dims, curKey || _p);
                if (mk && mk !== curKey) {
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

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(HARBOR_OTTER_PROFILE, -4, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(HARBOR_OTTER_PROFILE, 14, -1, 0.34, 2);
  const plugHead = loftSocketPlug(HARBOR_OTTER_PROFILE, 22, -1, 0.36, 2);

  // 1. PELVIS: Sleek streamlined harbor otter hindquarters
  partMat('pelvis', 'root', [0, 14, -13], [-10, 7, -24], [10, 23, 0], ({ loft, point }) => {
    loft(HARBOR_OTTER_PROFILE, -22, -4, (x, y, z, v) => {
      return shadeHarborOtter(x, y, z, v);
    }, { capStart: true, capEnd: true });
    for (const [z, rx, ry] of [[-3, 4, 3], [-2, 3, 2], [-1, 1, 1]]) {
      for (let y = 14 - ry; y <= 14 + ry; y++) {
        for (let x = -rx; x <= rx; x++) {
          const nx = x / (rx + 0.35);
          const ny = (y - 14) / (ry + 0.35);
          if (nx * nx + ny * ny <= 1.0) {
            const res = shadeHarborOtter(x, y, z, ny * 0.5 + 0.5);
            if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
            else if (res != null) point(x, y, z, res);
          }
        }
      }
    }
  });

  // 2. TORSO: Glossy chestnut-brown torso with pale cream belly
  partMat('torso', 'pelvis', [0, 14, -4], [-10, 7, -8], [10, 24, 17], ({ loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeHarborOtter(x, y, z, 0));
    loft(HARBOR_OTTER_PROFILE, -4, 14, (x, y, z, v) => {
      return shadeHarborOtter(x, y, z, v);
    });
  });

  // 3. NECK_0: Swimmer's neck with braided sailor-blue cord & tiny forged brass anchor charm
  partMat('neck_0', 'torso', [0, 16, 14], [-9, 7, 10], [9, 26, 24], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeHarborOtter(x, y, z, 0));
    loft(HARBOR_OTTER_PROFILE, 14, 22, (x, y, z, v) => {
      return shadeHarborOtter(x, y, z, v);
    });

    // Braided sailor-blue neck cord wrapping neck at z = 16..18
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 6.7);
      const cy = Math.round(17.2 + Math.sin(ang) * 5.9);
      const cz = 17 + Math.round(Math.sin(ang) * 0.8);
      const braid = a % 2 === 0 ? PAL.cordBright : PAL.cordNavy;
      const alt = a % 2 === 0 ? PAL.cordNavy : PAL.cordBright;
      point(cx, cy, cz, braid);
      point(cx, cy, cz + 1, alt);
    }

    // Tiny forged brass anchor charm hanging at the throat (shank, stock, and curved flukes)
    point(0, 11, 18, PAL.brassAnchor);
    point(0, 10, 18, PAL.brassAnchor);
    point(0, 9, 18, PAL.brassAnchor);
    point(-1, 10, 18, PAL.brassShade);
    point(1, 10, 18, PAL.brassShade);
    point(-2, 9, 18, PAL.brassAnchor);
    point(2, 9, 18, PAL.brassAnchor);
    point(-2, 8, 18, PAL.brassAnchor);
    point(-1, 8, 18, PAL.brassAnchor);
    point(0, 8, 18, PAL.brassShade);
    point(1, 8, 18, PAL.brassAnchor);
    point(2, 8, 18, PAL.brassAnchor);
  });

  // 4. HEAD: Playful rounded otter head, dark nose, cream cheeks, glossy eyes & crisp whiskers
  partMat('head', 'neck_0', [0, 18, 22], [-10, 12, 18], [10, 26, 36], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeHarborOtter(x, y, z, 0));
    loft(HARBOR_OTTER_PROFILE, 22, 33, (x, y, z, v, u, depth) => {
      if (z >= 25) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (oral === PAL.throat || oral === PAL.palate || oral === PAL.gum) {
          if (Math.abs(u) < 0.54 && z < 30) return oral;
        }
      }
      if (z >= 32 && Math.abs(x) <= 2 && v >= 0.0) return PAL.noseDark;
      if (z >= 27 && v < 0.16) return PAL.creamBelly;
      return shadeHarborOtter(x, y, z, v);
    });

    mouth.dentition({ point }, true);
    // Sealed interior throat back-wall strictly inside otter head contour (y = 14..18, z <= back)
    for (let tx = -2; tx <= 2; tx++) {
      for (let ty = 14; ty <= 18; ty++) {
        point(tx, ty, 23, mouth.meta.throat);
        point(tx, ty, 24, mouth.meta.throat);
      }
    }
    // Vaulted interior palate arch & open airway behind closed snout (z = 27..30)
    for (let pz = 27; pz <= 30; pz++) {
      for (let px = -1; px <= 1; px++) {
        clear(px, 16, pz);
        clear(px, 17, pz);
        clear(px, 18, pz);
      }
      clear(0, 19, pz);
      point(0, 20, pz, PAL.palate);
      point(-1, 19, pz, PAL.palate);
      point(1, 19, pz, PAL.palate);
      point(-2, 17, pz, PAL.palate);
      point(2, 17, pz, PAL.palate);
    }

    // Bright expressive otter eyes ('eye_cornea') & orbital lid ('eyelid_skin') + sensory whiskers
    for (const s of [-1, 1]) {
      for (let z = 26; z <= 30; z++) {
        for (let dx = 3; dx <= 5; dx++) {
          point(s * dx, 22, z, PAL.furDeep, 'eyelid_skin');
          point(s * dx, 23, z, PAL.furDeep, 'eyelid_skin');
          point(s * dx, 18, z, PAL.furDeep, 'eyelid_skin');
        }
      }
      fillBox(point, s * 4 - 1, 19, 27, s * 4 + 1, 21, 29, (x, y, z) => {
        if (y === 21 && z === 29 && x === s * 4) return PAL.eyeGlint;
        return PAL.eyeDark;
      }, 'eye_cornea');
      // Solidly attached cream-white whisker tufts flush against muzzle cheeks (no floating specks)
      point(s * 4, 17, 30, PAL.whisker);
      point(s * 5, 17, 30, PAL.whisker);
      point(s * 4, 17, 31, PAL.whisker);
    }
  });

  // 5. JAW: Articulated lower otter jaw via oralSculpt (outer edge masked to cream fur)
  partMat('jaw', 'head', [0, 16, 22], [-6, 11, 21], [6, 19, 33], ({ point, clear, loft }) => {
    const isOral = (c) => c === PAL.throat || c === PAL.palate || c === PAL.gum || c === PAL.tongue || c === mouth.meta.throat;
    loft(HARBOR_OTTER_PROFILE, 23, 32, (x, y, z, v, u, depth) => {
      if (y < 16.4 && (Math.abs(u) >= 0.68 || z >= 31)) return PAL.creamBelly;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOral(c) && (Math.abs(u) >= 0.54 || z >= 30)) return PAL.creamBelly;
      return c;
    });
    fillBox(point, -2, 13, 26, 2, 14, 31, PAL.creamBelly);
    mouth.dentition({ point }, false);
    // Concave interior tongue trough strictly inside closed cream chin & lips
    for (let tz = 27; tz <= 30; tz++) {
      for (let tx = -1; tx <= 1; tx++) {
        clear(tx, 15, tz);
        clear(tx, 16, tz);
        clear(tx, 17, tz);
        clear(tx, 18, tz);
      }
      point(0, 14, tz, PAL.tongue);
      point(-1, 15, tz, PAL.tongue);
      point(1, 15, tz, PAL.tongue);
      point(-2, 17, tz, PAL.tongue);
      point(2, 17, tz, PAL.tongue);
      point(-2, 18, tz, PAL.tongue);
      point(2, 18, tz, PAL.tongue);
    }
  });

  // 6 & 7. EAR_L / EAR_R: Small rounded water-sealing otter ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -8 : 3;
    const hiX = s < 0 ? -3 : 8;
    part(`ear_${side}`, 'head', [s * 5.5, 22.5, 24], [loX, 20, 22], [hiX, 25, 26], ({ point }) => {
      fillBox(point, s * 6 - 1, 21, 23, s * 6 + 1, 23, 25, (x, y, z) => {
        if (z === 25 && y === 22 && x === s * 6) return PAL.creamWarm;
        return PAL.furDeep;
      });
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Muscular tapered 3-segment rudder tail
  partMat('tail_0', 'pelvis', [0, 14, -21], [-7, 7, -36], [7, 21, -19], ({ point }) => {
    __w17cSweep(point, 
      [
        [0, 14, -21, 5.0],
        [0, 13, -28, 4.4],
        [0, 12, -34, 3.8],
      ],
      (x, y) => (y <= 10 ? PAL.creamWarm : PAL.furChestnut)
    );
  });

  partMat('tail_1', 'tail_0', [0, 12, -34], [-6, 6, -59], [6, 17, -32], ({ point }) => {
    __w17cSweep(point, 
      [
        [0, 12, -34, 3.7],
        [0, 11, -41, 3.0],
        [0, 10, -47, 2.4],
        [0, 9.5, -53, 1.7],
        [0, 9.2, -57, 1.0],
      ],
      (x, y, z) => (z <= -47 ? PAL.furAbyss : (y <= 9 ? PAL.furMid : PAL.furDeep))
    );
  });

  // 11..22. FOUR STURDY SHORT 3-SEGMENT LEGS WITH BROAD WEBBED PAWS STRICTLY FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -6, hipZ: 11, kneeZ: 10, ankleZ: 11, isRear: false },
    { id: 'FR', sx: 6, hipZ: 11, kneeZ: 10, ankleZ: 11, isRear: false },
    { id: 'BL', sx: -6, hipZ: -14, kneeZ: -17, ankleZ: -15, isRear: true },
    { id: 'BR', sx: 6, hipZ: -14, kneeZ: -17, ankleZ: -15, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 4, 5, Math.min(hipZ, kneeZ) - 4];
    const uHi = [sx + 4, 17, Math.max(hipZ, kneeZ) + 4];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 13, hipZ], uLo, uHi, ({ point }) => {
      __w17cSweep(point, 
        [
          [sx, 13, hipZ, isRear ? 3.2 : 2.8],
          [sx, 10, Math.round((hipZ + kneeZ) * 0.5), 2.5],
          [sx, 7, kneeZ, 2.2],
        ],
        PAL.furChestnut
      );
    });

    const lLo = [sx - 3, 2, Math.min(kneeZ, ankleZ) - 3];
    const lHi = [sx + 3, 9, Math.max(kneeZ, ankleZ) + 3];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 7, kneeZ], lLo, lHi, ({ point }) => {
      __w17cSweep(point, 
        [
          [sx, 7, kneeZ, 2.1],
          [sx, 5, Math.round((kneeZ + ankleZ) * 0.5), 1.9],
          [sx, 3, ankleZ, 1.8],
        ],
        PAL.furDeep
      );
    });

    const pLo = [sx - 4, 0, ankleZ - 3];
    const pHi = [sx + 4, 5, ankleZ + 6];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 3, ankleZ], pLo, pHi, ({ point, rod }) => {
      __w17cSweep(point, 
        [
          [sx, 3, ankleZ, 1.8],
          [sx, 1.8, ankleZ + 2, 2.0],
        ],
        PAL.furDeep
      );
      fillBox(point, sx - 3, 0, ankleZ - 1, sx + 3, 2, ankleZ + 4, (x, y, z) => {
        if (Math.abs(x - sx) === 3 && (z === ankleZ - 1 || z === ankleZ + 4)) return null;
        if (y === 0) return PAL.webDark;
        if (z >= ankleZ + 2 && Math.abs(x - sx) % 2 === 1) return PAL.webDark;
        return PAL.furAbyss;
      });
    });
  }

  const handle = rigHandle.complete();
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
  name: '海港水獭',
  nameEn: 'Harbor River Otter',
  lore: '活跃在码头栈桥间的顽皮短毛水獭伙伴，颈间系着海员蓝编绳与黄铜小锚牌，极擅潜泳与拾回落水小物。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'companion', 'harbor_otter', 'amphibious', 'mustelid']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
