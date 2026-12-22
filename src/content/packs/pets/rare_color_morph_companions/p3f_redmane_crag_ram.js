/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_redmane_crag_ram.js
 * Session 5 Phase 3 - Wave P3F24 - Seat neon02
 *
 * Asset: `c9_pet_redmane_crag_ram`
 * Pack: `pack_c9_rare_color_morph_companions`
 * Name: 赤鬃攀岩羊 / Redmane Crag Ram
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted agile mountain bighorn ram mount (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with crag-flecked ash-brown short coat, pale stone belly, thick flame-crimson
 *   neck mane and cascading shoulder mantle, stubby tufted alpine tail (`tail_0 -> tail_1`), and
 *   alert crag ears (`ear_L/R`).
 * - Massive twin curling bighorn spiral horns sculpted with alternating weathered ochre and dark
 *   annual growth-ring ridges, golden-amber mountain eyes, and crimson chin beard.
 * - Riveted brown leather alpine riding saddle over an indigo-and-crimson quilted pad, twin
 *   trail saddlebags, coiled climbing rope, and forged brass rivets/buckles/stirrups
 *   (`metallic_forged`).
 * - Full herbivore oral cavity, tongue & incisors/molars via `oralSculpt` (`oral: mouth.meta`).
 * - Four muscular 3-segment mountain legs ending in split dark basalt rock hooves
 *   (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at `y = 0` on both LOD0 and
 *   LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'ungulate'`),
 *   with generous neck/head pitch so `graze` lowers the muzzle to crop alpine lichen.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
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
        -0.095,
        0,
        0.095
      ],
      "max": [
        -0.076,
        0.038,
        0.152
      ]
    },
    "center": [
      -0.0855,
      0.019,
      0.1235
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f2a91b",
    "eyelidHex": "#5f5954",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.095,
        0,
        0.095
      ],
      "max": [
        0.114,
        0.038,
        0.152
      ]
    },
    "center": [
      0.1045,
      0.019,
      0.1235
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f2a91b",
    "eyelidHex": "#5f5954",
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


export const ASSET_ID = 'c9_pet_redmane_crag_ram';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.019;

export const AVAILABLE_ACTIONS = Object.freeze([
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

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: false, nightGlow: 0.24, moodTint: Object.freeze([0.95, 0.66, 0.11]) });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.095, 0, 0.095], max: [-0.076, 0.038, 0.152] }, center: [-0.0855, 0.019, 0.1235], facing: [-1, 0, 0], voxelSize: 0.019, pupilShape: 'HorizontalRect', irisHex: '#f2a91b', eyelidHex: '#5f5954', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.095, 0, 0.095], max: [0.114, 0.038, 0.152] }, center: [0.1045, 0.019, 0.1235], facing: [1, 0, 0], voxelSize: 0.019, pupilShape: 'HorizontalRect', irisHex: '#f2a91b', eyelidHex: '#5f5954', nocturnal: false },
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

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'quadruped',
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  strideHz: 1.72,
  sway: 0.046,
  lateral: 0.028,
  counter: 0.044,
  tailLag: 0.52,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.013,
  curiosity: 0.34,
  idle: 'forage',
  windup: 0.28,
  strike: 0.14,
  recovery: 0.36,
  availableActions: AVAILABLE_ACTIONS,
});

// Basalt-brown crag ram, flame-crimson mane, ridged spiral horn & alpine leather palette (never 0)
const PAL = Object.freeze({
  coatLight: 0x8f867e,
  coatBase: 0x787069,
  coatMid: 0x5f5954,
  coatDark: 0x45403d,
  dorsalSlate: 0x2f2b29,
  lowerLimb: 0x3f3c3a,
  bellyPale: 0xe8e0d8,
  bellyWarm: 0xd4c9be,
  muzzlePale: 0xdfd7cf,
  nostrilDark: 0x241f1e,
  maneBright: 0xe04628,
  maneCrimson: 0xc4261f,
  maneDeep: 0x8f1916,
  maneShadow: 0x611110,
  hornLight: 0xc9ab7c,
  hornMid: 0xa38255,
  hornGroove: 0x594228,
  hornTip: 0x3b2b1a,
  earInner: 0xd6cbc4,
  eyeAmber: 0xf2a91b,
  eyePupil: 0x1b1612,
  eyeGlint: 0xfff8d6,
  hoofDark: 0x1b1a1d,
  hoofMid: 0x312f34,
  padIndigo: 0x263f73,
  padTrim: 0xd63629,
  leatherWarm: 0x6b3d1e,
  leatherDeep: 0x4a2712,
  strapDark: 0x30190c,
  ropeTan: 0xc9b07e,
  ropeShade: 0xa68d5d,
  brassRivet: 0xebb83d,
  toothIvory: 0xf7f2e4,
  throat: 0x451e25,
  palate: 0x914252,
  gum: 0x2e2420,
  tongue: 0xe0788b,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeCragCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Pale stone underbelly & rump patch
  if (v < -0.34) return n > 0.42 ? PAL.bellyPale : PAL.bellyWarm;
  if (z <= -19 && v > -0.15 && Math.abs(x) <= 5) return PAL.bellyPale;
  // Dark crag dorsal ridge stripe
  if (v > 0.56 && Math.abs(x) <= 1 && z >= -20 && z <= 12) return PAL.dorsalSlate;
  // Subtle rocky mottling across flanks
  if (v > 0.36) return n > 0.5 ? PAL.coatMid : PAL.coatDark;
  return n > 0.68 ? PAL.coatLight : n > 0.28 ? PAL.coatBase : PAL.coatMid;
}

function shadeFlameMane(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v > 0.35) return n > 0.52 ? PAL.maneBright : PAL.maneCrimson;
  if (v < -0.25) return n > 0.45 ? PAL.maneDeep : PAL.maneShadow;
  return n > 0.62 ? PAL.maneBright : n > 0.22 ? PAL.maneCrimson : PAL.maneDeep;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.26], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 1.08], ry: [-0.46, 0.46], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.42, 0.74], ry: [-0.5, 0.5], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.46], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.32], ry: [-0.34, 0.34], rz: [-0.24, 0.3] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.32], ry: [-0.34, 0.34], rz: [-0.3, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.4], ry: [-0.45, 0.45], rz: [-0.3, 0.3] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.4, 0.44], ry: [-0.5, 0.5], rz: [-0.32, 0.32] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.74, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.9, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.52, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.74, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.9, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.52, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.72, 0.76], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.42, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.52, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.72, 0.76], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.42, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.52, 0.52], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Ungulate motionFit: 4 grounded mountain rock-hoof 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Deep-chested muscular crag bighorn ram axial profile [z, centreY, rx, ry] (-24 to +38)
const RAM_PROFILE = axialProfile([
  [-24, 33.5, 5.2, 5.0],
  [-18, 35.4, 10.6, 10.2],
  [-7, 35.4, 11.4, 10.8],
  [5, 36.2, 12.0, 11.4],
  [13, 38.4, 10.2, 10.4],
  [19, 43.2, 8.2, 8.8],
  [24, 47.4, 6.8, 7.0],
  [29, 46.8, 5.6, 5.4],
  [34, 44.6, 4.1, 3.8],
  [38, 43.2, 3.1, 2.9],
]);

// Material-aware bone sculptor for forged brass alpine rivets, buckles & stirrups
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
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
      draw({ point, rod, loft });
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

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  const r = Math.ceil(radius);
  const r2 = radius * radius;
  for (let dz = -r; dz <= r; dz++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy + dz * dz <= r2) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          const res = fn(x, y, z);
          if (res == null) continue;
          if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
          else point(x, y, z, res, mat);
        }
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(RAM_PROFILE, {
    hinge: [0, 41.0, 29],
    lip: () => 41.9,
    tip: 37,
    baleen: false,
    skin: (x, y, z) => (z >= 33 ? PAL.muzzlePale : shadeCragCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 30, tip: 36 },
    lodStep: 2,
  });

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(RAM_PROFILE, -7, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(RAM_PROFILE, 13, -1, 0.34, 2);
  const plugHead = loftSocketPlug(RAM_PROFILE, 23, -1, 0.36, 2);

  // 1. PELVIS: Muscular crag ram hindquarters with pale stone rump patch
  part('pelvis', 'root', [0, 34.5, -15], [-13, 24, -26], [13, 47, -5], ({ loft }) => {
    loft(RAM_PROFILE, -24, -7, (x, y, z, v) => shadeCragCoat(x, y, z, v));
  });

  // 2. TORSO: Deep chest + flame-red shoulder mantle + riveted leather mountain saddle & saddlebags
  partMat('torso', 'pelvis', [0, 35.5, -7], [-20, 22, -13], [20, 54, 17], ({ point, loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeCragCoat(x, y, z, 0));
    loft(RAM_PROFILE, -7, 13, (x, y, z, v) => {
      // Flame-crimson shoulder mantle cascading over withers & brisket (z = 4..13)
      const mantleEdge = 5 + Math.round(Math.sin(x * 0.7) * 1.4 + Math.cos(y * 0.5));
      if (z >= mantleEdge && (v > -0.15 || z >= 9)) {
        return shadeFlameMane(x, y, z, v);
      }
      return shadeCragCoat(x, y, z, v);
    });

    // Shaggy flame-crimson shoulder cape fringe hanging over forward shoulders (z = 6..13)
    for (let z = 6; z <= 13; z++) {
      const [cy, rx, ry] = RAM_PROFILE(z);
      for (let a = -82; a <= 82; a += 6) {
        const rad = (a * Math.PI) / 180;
        const fx = Math.round(Math.sin(rad) * (rx + 1.2));
        const fy = Math.round(cy + Math.cos(rad) * (ry + 1.1));
        point(fx, fy, z, shadeFlameMane(fx, fy, z, Math.cos(rad)));
      }
      // Deep crimson brisket mane tufts underneath chest
      if (z >= 8) {
        fillBox(point, -4, 24, z, 4, 26, z, (x, y) => {
          if (Math.abs(x) === 4 && y === 24) return null;
          return shadeFlameMane(x, y, z, -0.4);
        });
      }
    }

    // Quilted indigo alpine saddle pad with crimson trim (z = -11..6)
    for (let z = -11; z <= 6; z++) {
      const [cy, rx, ry] = RAM_PROFILE(z);
      for (let a = -64; a <= 64; a += 5) {
        const rad = (a * Math.PI) / 180;
        const bx = Math.round(Math.sin(rad) * (rx + 1.0));
        const by = Math.round(cy + Math.cos(rad) * (ry + 1.0));
        const isTrim = z === -11 || z === 6 || Math.abs(a) >= 58;
        point(bx, by, z, isTrim ? PAL.padTrim : PAL.padIndigo);
      }
    }

    // Heavy leather cinch girth strap wrapping under the barrel at z = -1..0
    for (let a = 0; a < 44; a++) {
      const ang = (a / 44) * Math.PI * 2;
      const gx = Math.round(Math.cos(ang) * 12.2);
      const gy = Math.round(35.8 + Math.sin(ang) * 11.4);
      point(gx, gy, -1, PAL.strapDark);
      point(gx, gy, 0, PAL.strapDark);
    }

    // Riveted brown leather mountain saddle (z = -8..4): scooped seat, high pommel & cantle
    fillBox(point, -7, 46, -8, 7, 48, 4, (x, y, z) => {
      if (Math.abs(x) === 7 && (z === -8 || z === 4)) return null;
      if (y === 48 && Math.abs(x) <= 4 && z >= -5 && z <= 1) return null;
      return z === 4 || z === -8 ? PAL.leatherDeep : PAL.leatherWarm;
    });
    // High riveted pommel horn (z = 3..4) & supportive alpine cantle (z = -8..-7)
    fillBox(point, -5, 49, 3, 5, 51, 4, (x, y) => {
      if (Math.abs(x) === 5 && y === 51) return null;
      if (Math.abs(x) === 3 && y === 50) return [PAL.brassRivet, 'metallic_forged'];
      return PAL.leatherDeep;
    });
    fillBox(point, -6, 49, -8, 6, 51, -7, (x, y) => {
      if (Math.abs(x) === 6 && y === 51) return null;
      if (Math.abs(x) === 4 && y === 50) return [PAL.brassRivet, 'metallic_forged'];
      return PAL.leatherWarm;
    });

    // Coiled climbing rope strapped behind the rear cantle (z = -11..-9)
    fillBox(point, -6, 46, -11, 6, 49, -9, (x, y, z) => {
      if (Math.abs(x) === 6 && (y === 49 || y === 46)) return null;
      if (Math.abs(x) === 3) return PAL.strapDark;
      return (x + y + z) % 2 === 0 ? PAL.ropeTan : PAL.ropeShade;
    });

    // Hanging mountain stirrups with forged brass irons (z = 0..1)
    for (const s of [-1, 1]) {
      fillBox(point, s * 12, 29, 0, s * 12, 43, 1, PAL.strapDark);
      fillBox(point, s * 12, 25, -1, s * 13, 28, 2, (x, y, z) => {
        if ((y === 26 || y === 27) && (z === 0 || z === 1)) return null;
        return [PAL.brassRivet, 'metallic_forged'];
      });
    }

    // Twin compact alpine leather saddlebags hung on rear flanks (x = ±12..±18, z = -10..-2)
    for (const s of [-1, 1]) {
      const bx0 = s < 0 ? -18 : 12;
      const bx1 = s < 0 ? -12 : 18;
      fillBox(point, bx0, 31, -10, bx1, 42, -2, (x, y, z) => {
        const edgeX = x === bx0 || x === bx1;
        const edgeY = y === 31 || y === 42;
        const edgeZ = z === -10 || z === -2;
        if ((edgeX && edgeY) || (edgeY && edgeZ)) return null;
        if (y === 39 && Math.abs(x) >= 16) return PAL.strapDark;
        if ((z === -8 || z === -4) && Math.abs(x) >= 17 && y >= 34 && y <= 41) {
          if (y === 36) return [PAL.brassRivet, 'metallic_forged'];
          return PAL.strapDark;
        }
        return y >= 38 ? PAL.leatherWarm : PAL.leatherDeep;
      });
    }
  });

  // 3. NECK_0: Thick muscular ram neck cloaked in lush flame-crimson mane & throat ruff
  part('neck_0', 'torso', [0, 38.5, 13], [-11, 27, 10], [11, 57, 25], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeFlameMane(x, y, z, 0));
    loft(RAM_PROFILE, 13, 23, (x, y, z, v) => shadeFlameMane(x, y, z, v));
    // Thick layered flame-red crest & deep throat mane
    for (let z = 13; z <= 23; z++) {
      const [cy, rx, ry] = RAM_PROFILE(z);
      const topY = Math.round(cy + ry);
      const botY = Math.round(cy - ry);
      fillBox(point, -2, topY, z, 2, topY + 3, z, (x, y) => {
        if (Math.abs(x) === 2 && y === topY + 3) return null;
        return shadeFlameMane(x, y, z, 0.7);
      });
      fillBox(point, -Math.round(rx * 0.55), botY - 2, z, Math.round(rx * 0.55), botY, z, (x, y) => {
        return shadeFlameMane(x, y, z, -0.5);
      });
    }
  });

  // 4. HEAD: Broad crag ram head, golden-amber eyes, massive curling ridged bighorn spiral horns
  partMatOptB(rigHandle.bone, 'head', 'neck_0', [0, 47, 23], [-19, 34, 12], [19, 66, 40], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeFlameMane(x, y, z, 0));
    loft(RAM_PROFILE, 23, 38, (x, y, z, v, u, depth) => {
      if (z >= 32 && z <= 33) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 44 : 42;
        if (ax <= 2 && y < roofY) return null;
      }
      if (z >= 29) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      // Pale rocky muzzle & dark nostrils
      if (z >= 34) {
        if (z >= 37 && Math.abs(x) === 2 && (y === 44 || y === 45)) return PAL.nostrilDark;
        return PAL.muzzlePale;
      }
      // Flame-red ruff wrapping behind cheeks
      if (z <= 25) return shadeFlameMane(x, y, z, v);
      return shadeCragCoat(x, y, z, v);
    });
    for (let z = 32; z <= 33; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 42; y <= 44; y++) point(x, y, z, PAL.muzzlePale);
        } else {
          point(x, 44, z, ax === 0 ? PAL.palate : PAL.muzzlePale);
          point(x, 45, z, PAL.muzzlePale);
        }
      }
    }

    // Solid cranial throat housing & interior-only bulkhead behind jaw hinge (zero throat tear)
    for (let z = 24; z <= 30; z++) {
      for (let y = 37; y <= 47; y++) {
        for (let x = -5; x <= 5; x++) {
          if (Math.abs(x) <= 2 && z >= 29 && y >= 39 && y <= 43) point(x, y, z, mouth.meta.throat);
          else point(x, y, z, PAL.coatMid);
        }
      }
    }

    // Upper herbivore incisors & molar ridges
    mouth.dentition({ point }, true);
    point(-1, 42, 36, PAL.toothIvory);
    point(1, 42, 36, PAL.toothIvory);

    // Option B locked living ram eyes at exact original coordinates (s*4..6, y=47..50, z=28..30)
    for (const s of [-1, 1]) {
      for (let dz = 28; dz <= 30; dz++) {
        for (let dy = 47; dy <= 49; dy++) {
          clear(s * 5, dy, dz);
          clear(s * 6, dy, dz);
        }
      }
      for (let dz = 28; dz <= 30; dz++) {
        for (let dy = 47; dy <= 48; dy++) {
          point(s * 3, dy, dz, 0x14100d);
          const isGlint = dy === 48 && dz === 30;
          const isPupil = dy === 48 && dz === 29;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeAmber;
          point(s * 4, dy, dz, col, 'eye_cornea');
          point(s * 5, dy, dz, col, 'eye_cornea');
        }
        point(s * 4, 49, dz, PAL.coatMid, 'eyelid_skin');
        point(s * 5, 49, dz, PAL.coatMid, 'eyelid_skin');
        point(s * 5, 50, dz, PAL.coatDark, 'eyelid_skin');
      }
    }

    // MASSIVE CURLED BIGHORN SPIRAL HORNS WITH ANNUAL GROWTH-RING RIDGES
    // Parametric full C-spiral sweeping up/back from brow boss, flaring wide, diving past cheek, curling forward!
    for (const s of [-1, 1]) {
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const theta = -0.35 + t * Math.PI * 1.62;
        const arcR = 7.4 - t * 1.1;
        const hx = s * (3.2 + Math.pow(t, 0.72) * 12.2 + Math.sin(t * Math.PI) * 1.4);
        const hy = 51.0 + Math.sin(theta) * arcR + (1 - t) * 4.2;
        const hz = 25.5 - Math.cos(theta) * arcR + t * 2.6;
        const isRing = i % 3 === 0;
        const baseRad = Math.max(1.1, (1 - t * 0.68) * 3.5);
        const rad = isRing ? baseRad + 0.35 : baseRad;
        const col = t > 0.86
          ? PAL.hornTip
          : isRing
            ? PAL.hornGroove
            : i % 3 === 1
              ? PAL.hornLight
              : PAL.hornMid;
        fillSphere(point, hx, hy, hz, rad, col);
      }
    }
  });

  // 5. JAW: Articulated lower ram jaw with herbivore dentition & flame-crimson chin beard
  part('jaw', 'head', [0, 41.0, 29], [-5, 35, 26], [5, 44, 38], ({ point, rod, loft }) => {
    rod([[-2.8, 41.0, 27.5, 2.3], [2.8, 41.0, 27.5, 2.3]], PAL.coatMid);
    rod([[0, 41.0, 27.2, 2.3], [0, 40.5, 30.5, 2.0]], PAL.coatMid);
    loft(RAM_PROFILE, 29, 37, (x, y, z, v, u, depth) => {
      if (z >= 32 && z <= 33 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 41 : 39;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.throat || col === PAL.tongue || col === PAL.gum) {
        return PAL.muzzlePale;
      }
      return col;
    });
    for (let z = 32; z <= 33; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 37; y <= 41; y++) point(x, y, z, PAL.muzzlePale);
        } else {
          point(x, 37, z, PAL.muzzlePale);
          point(x, 38, z, PAL.muzzlePale);
          point(x, 39, z, ax === 0 ? PAL.tongue : PAL.muzzlePale);
        }
      }
    }
    for (let z = 34; z <= 36; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 37; y <= 40; y++) point(x, y, z, PAL.muzzlePale);
      }
    }
    mouth.dentition({ point }, false);
    // Tufted flame-red mountain ram goatee beard under chin
    fillBox(point, -2, 35, 33, 2, 36, 36, (x, y, z) => {
      if (Math.abs(x) === 2 && y <= 37) return null;
      return shadeFlameMane(x, y, z, -0.3);
    });
  });

  // 6 & 7. EAR_L / EAR_R: Alert crag ears tucked cleanly behind the sweeping horn bases
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -12 : 3;
    const hiX = s < 0 ? -3 : 12;
    part(`ear_${side}`, 'head', [s * 5.2, 49, 24], [loX, 46, 20], [hiX, 53, 26], ({ point }) => {
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const cx = s * (5.2 + t * 5.5);
        const cy = 49 + t * 1.5;
        const cz = 24 - t * 2.2;
        const halfY = Math.max(0.9, (1 - t * 0.5) * 1.6);
        for (let dy = -Math.round(halfY); dy <= Math.round(halfY); dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            const x = Math.round(cx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            const col = dz === 1 && dy === 0 ? PAL.earInner : t > 0.7 ? PAL.coatDark : PAL.coatBase;
            point(x, y, z, col);
          }
        }
      }
    });
  }

  // 8 & 9. TAIL_0 -> TAIL_1: Compact agile alpine ram tail with dark tip
  part('tail_0', 'pelvis', [0, 35, -24], [-4, 30, -29], [4, 38, -22], ({ rod }) => {
    rod(
      [
        [0, 35, -24, 2.3],
        [0, 33.5, -26.5, 2.0],
        [0, 32, -28, 1.7],
      ],
      PAL.coatBase
    );
  });

  part('tail_1', 'tail_0', [0, 32, -28], [-3, 27, -32], [3, 34, -26], ({ rod }) => {
    rod(
      [
        [0, 32, -28, 1.7],
        [0, 30, -29.8, 1.8],
        [0, 28.5, -30.5, 1.2],
      ],
      PAL.dorsalSlate
    );
  });

  // 10..21. FOUR MUSCULAR 3-SEGMENT CRAG LEGS WITH CLOVEN ROCK HOOVES STRICTLY FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -7, hipZ: 9, kneeZ: 8, ankleZ: 9, isRear: false },
    { id: 'FR', sx: 7, hipZ: 9, kneeZ: 8, ankleZ: 9, isRear: false },
    { id: 'BL', sx: -7, hipZ: -15, kneeZ: -18, ankleZ: -16, isRear: true },
    { id: 'BR', sx: 7, hipZ: -15, kneeZ: -18, ankleZ: -16, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 5, 14, Math.min(hipZ, kneeZ) - 5];
    const uHi = [sx + 5, 34, Math.max(hipZ, kneeZ) + 5];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 30, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 30, hipZ, isRear ? 4.4 : 3.9],
          [sx, 23, Math.round((hipZ + kneeZ) * 0.5), 3.1],
          [sx, 16, kneeZ, 2.4],
        ],
        (x, y) => (y <= 19 ? PAL.coatDark : PAL.coatBase)
      );
    });

    const lLo = [sx - 4, 3, Math.min(kneeZ, ankleZ) - 4];
    const lHi = [sx + 4, 18, Math.max(kneeZ, ankleZ) + 4];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 16, kneeZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [sx, 16, kneeZ, 2.3],
          [sx, 10, Math.round((kneeZ + ankleZ) * 0.5), 2.0],
          [sx, 4, ankleZ, 2.0],
        ],
        (x, y) => (y <= 9 ? PAL.lowerLimb : PAL.coatMid)
      );
    });

    const pLo = [sx - 4, 0, ankleZ - 3];
    const pHi = [sx + 4, 6, ankleZ + 4];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 4, ankleZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [sx, 4, ankleZ, 2.0],
          [sx, 2.5, ankleZ + 0.4, 2.1],
        ],
        PAL.lowerLimb
      );
      // Sturdy cloven basalt rock hooves resting strictly flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        // Subtle front cleft notch of a bighorn cloven hoof
        if (x === sx && z === ankleZ + 3 && y === 0) return null;
        return y === 0 ? PAL.hoofDark : PAL.hoofMid;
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
  name: '赤鬃攀岩羊',
  nameEn: 'Redmane Crag Ram',
  lore: '断崖火成岩带特有的火焰赤鬃巨角攀岩公羊坐骑，灰褐岩纹短毛配厚实赤红颈鬃与肩披毛，粗壮螺旋大盘羊角带年轮刻纹，配铆扣皮质山地马鞍、鞍囊与强健岩蹄，峭壁如履平地。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'crag_bighorn_ram', 'saddle_mount']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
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
