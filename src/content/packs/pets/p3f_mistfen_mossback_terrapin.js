/**
 * @file src/content/packs/pets/p3f_mistfen_mossback_terrapin.js
 * Session 5 Phase 3 (Wave P3F15 / Seat neon03) standalone Creature V3.2 module:
 * `c2_pet_mistfen_mossback_terrapin` (pack_c2_pets_companions).
 *
 * Sculpted Mistfen Mossback Terrapin (`青苔小草龟`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` streamlined wetland
 *   terrapin carapace with faceted dark-jade and slate scutes, soft emerald-teal
 *   fen moss tufts, and a warm ochre ventral plastron.
 * - Olive-green neck and tapered aquatic head with amber eyes, subtle pale cheek
 *   stripes, and `oralSculpt` terrapin jaw (`oral: mouth.meta`).
 * - Four webbed clawed feet grounded flush at y = 0 and a tapered 2-bone pointed
 *   tail, wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT`.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "chelonian_turtle",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3e4a34",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#e6b83c",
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
        -0.032,
        0.008,
        0.032
      ],
      "max": [
        -0.016,
        0.024,
        0.056
      ]
    },
    "center": [
      -0.024,
      0.016,
      0.044
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e6a629",
    "eyelidHex": "#4b5c38",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.024,
        0.008,
        0.032
      ],
      "max": [
        0.04,
        0.024,
        0.056
      ]
    },
    "center": [
      0.032,
      0.016,
      0.044
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e6a629",
    "eyelidHex": "#4b5c38",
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


export const ASSET_ID = 'c2_pet_mistfen_mossback_terrapin';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'attack',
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.032, 0, 0.024]),
      max: Object.freeze([-0.008, 0.04, 0.064]),
    }),
    center: Object.freeze([-0.024, 0.016, 0.044]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0xe6a629,
    eyelidHex: 0x4b5c38,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.016, 0, 0.024]),
      max: Object.freeze([0.04, 0.04, 0.064]),
    }),
    center: Object.freeze([0.032, 0.016, 0.044]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0xe6a629,
    eyelidHex: 0x4b5c38,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'canid',
  bendSign: 1,
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.25,
  breathHz: 0.44,
  breath: 0.012,
  sway: 0.028,
  lateral: 0.018,
  counter: 0.020,
  tailLag: 0.34,
  crestLag: 0.18,
  curiosity: 0.28,
  windup: 0.34,
  strike: 0.20,
  recovery: 0.38,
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
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -0.5 * VOXEL_SIZE, 10.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'shell_crown',
      bone: 'torso',
      at: Object.freeze([0, 11.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const TERRAPIN_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.16, 0.16], ry: [-0.20, 0.20], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck', true, { rx: [-0.36, 0.72], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  head: jointLimits('head', true, { rx: [-0.34, 0.56], ry: [-0.42, 0.42], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.34], ry: [-0.04, 0.04], rz: [-0.03, 0.03] }),
  tail_0: jointLimits('tail', true, { rx: [-0.25, 0.28], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  tail_1: jointLimits('tail', true, { rx: [-0.25, 0.28], ry: [-0.52, 0.52], rz: [-0.24, 0.24] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.58, 0.58], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.58, 0.58], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.58], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.58], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.36, 0.36], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.36, 0.36], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.58, 0.58], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.58, 0.58], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [0, 0.58], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [0, 0.58], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.36, 0.36], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.36, 0.36], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
});

const PAL = Object.freeze({
  jadeShell: 0x2f4b42,
  slateShell: 0x3b4d52,
  scuteGroove: 0x1e2c2a,
  rimJade: 0x4b6b5c,
  fenMoss: 0x2f8a6b,
  fenMossBright: 0x4cb582,
  fenMossDeep: 0x1f624e,
  plastronOchre: 0xc9a86a,
  plastronShade: 0xa2834b,
  skinOlive: 0x4f6e3f,
  skinLight: 0x6f8e56,
  skinDark: 0x364d2c,
  cheekStripe: 0xd9cfa0,
  webbing: 0x3f5e4d,
  clawHorn: 0xc2b28a,
  eyeAmber: 0xe6a832,
  eyePupil: 0x1a1510,
  beakOlive: 0x627848,
  gum: 0x2e2420,
  palate: 0xa26462,
  tongue: 0xcf8782,
});

function hash3(x, y, z) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

// Streamlined, lower-profile aquatic wetland terrapin carapace (z = -20..20)
const SHELL_PROFILE = axialProfile([
  [-20, 9.2, 4.8, 3.6],
  [-15, 11.4, 11.4, 6.2],
  [-7, 13.0, 14.8, 7.8],
  [0, 13.4, 15.6, 8.2],
  [8, 12.8, 14.4, 7.6],
  [15, 11.2, 10.6, 5.8],
  [20, 9.4, 4.4, 3.4],
]);

// Streamlined olive-green terrapin neck & tapered head profile (z = 16..37)
const HEAD_PROFILE = axialProfile([
  [16, 10.2, 3.6, 3.2],
  [22, 11.2, 3.4, 3.2],
  [27, 12.4, 4.0, 3.6],
  [31, 12.6, 4.2, 3.6],
  [35, 12.0, 3.0, 2.8],
  [37, 11.6, 1.8, 1.8],
]);

function carapaceShade(x, y, z, v = 0) {
  const n = hash3(x + 5, y + 13, z + 29);
  // Warm ochre ventral plastron
  if (v < -0.48) {
    const seam = Math.abs(x) <= 1 || Math.abs(z) % 7 === 0;
    return seam ? PAL.plastronShade : PAL.plastronOchre;
  }
  // Flared jade marginal rim skirting lower edge
  if (v < -0.18) {
    return n > 0.52 ? PAL.rimJade : PAL.jadeShell;
  }
  // Faceted hexagonal dark-jade & slate scute plates with dark seams
  const hx = x * 0.16;
  const hz = z * 0.16;
  const hexWave = Math.abs(Math.sin(hx * Math.PI) * Math.sin(hz * Math.PI + (Math.floor(hx) % 2) * 1.57));
  if (hexWave < 0.12 && v > -0.1) {
    return PAL.scuteGroove;
  }
  // Soft emerald-teal fen moss dusting upper carapace ridges
  const mossNoise = Math.sin(x * 0.26 + 0.6) * Math.cos(z * 0.24 - 0.4) + (n - 0.5) * 0.32;
  if (v > 0.44 && mossNoise > 0.26) {
    return mossNoise > 0.64 ? PAL.fenMossBright : n > 0.45 ? PAL.fenMoss : PAL.fenMossDeep;
  }
  return n > 0.55 ? PAL.slateShell : PAL.jadeShell;
}

function skinShade(x, y, z, v = 0) {
  const n = hash3(x + 9, y + 19, z + 37);
  // Subtle pale cheek & lateral neck stripes
  if (z >= 19 && z <= 33 && Math.abs(x) >= 2 && Math.abs(y - 11.5) <= 0.9) {
    return PAL.cheekStripe;
  }
  if (z >= 35) return PAL.beakOlive;
  if (v > 0.52) return n > 0.5 ? PAL.skinLight : PAL.skinOlive;
  return n < 0.30 ? PAL.skinDark : PAL.skinOlive;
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

export function buildMistfenMossbackTerrapinRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  // Streamlined terrapin beak & articulated lower jaw via OralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 11.2, 30],
    lip: (z) => 11.5 - 0.10 * (z - 30),
    tip: 36,
    skin: (x, y, z, ny) => skinShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plug between neck_0 and head
  const plugHead = loftSocketPlug(HEAD_PROFILE, 27, 1, 0.36, 2);

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 31, tip: 36 },
    limits: TERRAPIN_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.44;
        else if (n.name === 'head') n.rotation.x += 0.32 + 0.06 * Math.sin(3.4 * t);
      } else if (clip === 'swim' || clip === 'dive' || clip === 'surface') {
        if (n.name === 'leg_FL_upper' || n.name === 'leg_BR_upper') {
          n.rotation.y += 0.28 * Math.sin(3.8 * t);
        } else if (n.name === 'leg_FR_upper' || n.name === 'leg_BL_upper') {
          n.rotation.y -= 0.28 * Math.sin(3.8 * t);
        }
      }
    },
  });
  {
    const _lutOrigBone = kernel.bone.bind(kernel);
    const _lutPrimary = (bn) => {
      return 'scale';
    };
    const _lutHex = Object.freeze({
      0x2f4b42: 'scale',
      0x3b4d52: 'scale',
      0x1e2c2a: 'scale',
      0x4b6b5c: 'scale',
      0xc9a86a: 'scale',
      0xa2834b: 'scale',
      0x4f6e3f: 'scale',
      0x6f8e56: 'scale',
      0x364d2c: 'scale',
      0xd9cfa0: 'scale',
      0x3f5e4d: 'scale',
      0x2f8a6b: 'foliage',
      0x4cb582: 'foliage',
      0x1f624e: 'foliage',
      0xc2b28a: 'plaster',
      0x627848: 'plaster',
      0x2e2420: 'skin_living',
      0xa26462: 'skin_living',
      0xcf8782: 'skin_living',
    });
    const _lutResolve = (bn, rgb, x, y, z, dims, p) => {
      if (bn.endsWith('_foot') && rgb === 0xc2b28a) return 'plaster';
      return _lutHex[rgb] || p;
    };
    kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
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


function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
  };
}

  const part = sculptorWithEyeMat(kernel);

  // 1. TORSO: Streamlined faceted dark-jade/slate carapace, fen moss tufts & warm ochre plastron
  part('torso', 'root', [0, 11, 0], [-18, 4, -22], [18, 25, 22], (draw) => {
    draw.loft(SHELL_PROFILE, -20, 20, carapaceShade);

    // Subtle median vertebral keel ridge along dorsal carapace
    draw.rod(
      [
        [0, 19.6, -12, 1.3],
        [0, 21.8, 0, 1.5],
        [0, 19.4, 12, 1.2],
      ],
      PAL.rimJade,
    );

    // Soft emerald-teal fen moss tufts clinging to the upper shell crown
    for (const [mx, mz, r] of [[-5, 3, 3.2], [6, -4, 3.5], [-2, -9, 2.8], [3, 8, 2.6]]) {
      const [cy, , ry] = SHELL_PROFILE(mz);
      const topY = Math.round(cy + ry * Math.sqrt(Math.max(0.1, 1 - (mx / 16) ** 2)));
      draw.rod(
        [
          [mx - 1.0, topY, mz, r * 0.58],
          [mx + 1.0, topY + 0.9, mz + 0.8, r * 0.48],
        ],
        (x, y, z) => (hash3(x, y, z) > 0.50 ? PAL.fenMossBright : PAL.fenMoss),
      );
    }
  });

  // 2. NECK_0: Olive-green wetland terrapin neck with pale lateral stripes
  part('neck_0', 'torso', [0, 10, 18], [-5, 6, 15], [5, 16, 28], (draw) => {
    draw.loft(HEAD_PROFILE, 16, 27, skinShade);
  });

  // 3. HEAD: Tapered olive head with amber eyes, pale cheek stripes & oralSculpt upper jaw
  part('head', 'neck_0', [0, 12, 27], [-6, 8, 25], [6, 18, 39], (draw) => {
    plugHead.draw(draw.loft, PAL.skinOlive);
    draw.loft(HEAD_PROFILE, 27, 37, (x, y, z, v, u, depth) => {
      if (z >= 32 && z <= 33 && Math.abs(x) <= 2) {
        const yRoof = Math.abs(x) <= 1 ? 13 : 11;
        if (y < yRoof) return null;
      }
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return skinShade(x, y, z, v);
      }
      return col;
    });
    mouth.dentition(draw, true);
    for (let z = 32; z <= 33; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 11; y <= 13; y++) draw.point(sx, y, z, skinShade(sx, y, z, 0));
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 13, z, x === 0 ? mouth.meta.palate : skinShade(x, 13, z, 0));
        draw.point(x, 14, z, skinShade(x, 14, z, 0.7));
      }
    }
    // Throat bulkhead stamped after eye block below

    // Option B in-place eye socket: clear old pocket & carve 1-voxel dark backing
    for (const _es of [-1, 1]) {
      for (let _ox = 0; _ox <= 1; _ox++) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            if (typeof draw.clear === 'function') draw.clear(_es * (3 + _ox), 13 + _oy, 31 + _oz);
          }
        }
      }
      for (let _oy = 0; _oy <= 1; _oy++) {
        for (let _oz = -1; _oz <= 1; _oz++) {
          draw.point(_es * (3 - 1), 13 + _oy, 31 + _oz, 0x0e0f12, 1);
        }
      }
    }
    // Amber eyes ('eye_cornea') & olive orbital lid ('eyelid_skin')
    for (const s of [-1, 1]) {
      for (let z = 30; z <= 34; z++) {
        for (let dx = 2; dx <= 4; dx++) {
          draw.point(s * dx, 15, z, PAL.skinOlive, 'eyelid_skin');
          draw.point(s * dx, 16, z, PAL.skinOlive, 'eyelid_skin');
          draw.point(s * dx, 12, z, PAL.skinOlive, 'eyelid_skin');
        }
      }
      for (let z = 31; z <= 33; z++) {
        for (let y = 13; y <= 14; y++) {
          for (let dx = 3; dx <= 4; dx++) {
            draw.point(s * dx, y, z, z === 32 && y === 13 ? PAL.eyePupil : PAL.eyeAmber, 'eye_cornea');
          }
        }
      }
    }
    for (let z = 30; z <= 31; z++) {
      for (let x = -3; x <= 3; x++) draw.point(x, 8, z, skinShade(x, 8, z, -0.9));
      for (let y = 9; y <= 13; y++) {
        if (z === 30 || y <= 12) {
          for (const sx of [-3, 3]) draw.point(sx, y, z, skinShade(sx, y, z, 0));
        }
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
  });

  // 4. JAW: Articulated lower jaw carved by oralSculpt
  part('jaw', 'head', [0, 11, 30], [-4, 8, 28], [4, 13, 37], (draw) => {
    draw.loft(HEAD_PROFILE, 29, 36, (x, y, z, v, u, depth) => {
      if (z >= 32 && z <= 33 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 11 : 9;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.tongue || col === mouth.meta.gum) {
        return skinShade(x, y, z, v);
      }
      return col;
    });
    for (let z = 32; z <= 33; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 8; y <= 11; y++) draw.point(sx, y, z, skinShade(sx, y, z, -0.5));
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 8, z, skinShade(x, 8, z, -0.9));
        draw.point(x, 9, z, x === 0 ? mouth.meta.tongue : skinShade(x, 9, z, -0.5));
      }
    }
    for (let z = 34; z <= 35; z++) {
      for (let x = -1; x <= 1; x++) draw.point(x, 9, z, skinShade(x, 9, z, -0.7));
    }
  });

  // 5. POINTED TERRAPIN TAIL (2 bones: tail_0, tail_1)
  part('tail_0', 'torso', [0, 8.5, -19], [-4, 5, -26], [4, 12, -18], (draw) => {
    draw.rod(
      [
        [0, 8.6, -19.0, 2.4],
        [0, 7.6, -24.0, 1.8],
      ],
      PAL.skinOlive,
    );
  });

  part('tail_1', 'tail_0', [0, 7.6, -24.0], [-3, 5, -31], [3, 11, -23], (draw) => {
    draw.rod(
      [
        [0, 7.6, -24.0, 1.7],
        [0, 7.0, -27.5, 1.2],
        [0, 6.8, -30.0, 0.8],
      ],
      PAL.skinDark,
    );
  });

  // 6. FOUR WEBBED CLAWED FEET GROUNDED FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 11.0;
      const lz = front ? 10.5 : -10.5;

      part(`leg_${tag}_upper`, 'torso', [Math.round(lx), 8, Math.round(lz)], [Math.floor(lx - 5), 3, Math.floor(lz - 5)], [Math.ceil(lx + 5), 11, Math.ceil(lz + 5)], (draw) => {
        draw.rod(
          [
            [lx - s * 3.0, 8.8, lz, 3.0],
            [lx - s * 1.5, 8.4, lz, 2.8],
            [lx + s * 1.2, 4.8, lz + (front ? 1.0 : -0.6), 2.5],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.62 ? PAL.skinDark : PAL.skinOlive),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [Math.round(lx + s * 1.2), 5, Math.round(lz + (front ? 1.0 : -0.6))], [Math.floor(lx - 4), 1, Math.floor(lz - 4)], [Math.ceil(lx + 5), 7, Math.ceil(lz + 5)], (draw) => {
        draw.rod(
          [
            [lx + s * 1.2, 4.8, lz + (front ? 1.0 : -0.6), 2.4],
            [lx + s * 1.5, 2.0, lz + (front ? 1.6 : 0.2), 2.2],
          ],
          PAL.skinOlive,
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [Math.round(lx + s * 1.5), 2, Math.round(lz + (front ? 1.6 : 0.2))], [Math.floor(lx - 4), 0, Math.floor(lz - 3)], [Math.ceil(lx + 6), 4, Math.ceil(lz + 7)], (draw) => {
        const fx = lx + s * 1.5;
        const fz = lz + (front ? 1.6 : 0.2);
        // Splayed webbed aquatic paddle foot flush at y = 0
        fillBox(draw, fx - 3, 0, fz - 2, fx + 3, 1, fz + 2, (x) => (
          Math.abs(x - fx) === 1 ? PAL.webbing : PAL.skinOlive
        ));
        fillBox(draw, fx - 2, 1, fz - 1, fx + 2, 2, fz + 1, PAL.skinOlive);
        // 3 neat pointed claws along front edge at y = 0
        for (const toe of [-2, 0, 2]) {
          draw.point(Math.round(fx + toe), 0, Math.round(fz + 3), PAL.clawHorn);
          draw.point(Math.round(fx + toe), 0, Math.round(fz + 4), PAL.clawHorn);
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
  const handle = buildMistfenMossbackTerrapinRig(ASSET_ID, ctx);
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

const TERRAPIN_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '青苔小草龟',
  nameEn: 'Mistfen Mossback Terrapin',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildMistfenMossbackTerrapinRig(ASSET_ID, {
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
  name: '青苔小草龟',
  nameEn: 'Mistfen Mossback Terrapin',
  lore: '药庐浅水石盆中养育的温吞青苔小草龟，扁平流线型的暗玉青灰龟甲覆着翠绿绒苔，看似慢条斯理，实则对夜间地面震动与水波感应极准。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'neutral_mistfen_apothecary_coven',
  tags: Object.freeze(['pet', 'companion', 'terrapin', 'wetland', 'moss', 'mistfen']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 60,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'foliage', 'plaster', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.30,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'mistfen_mossback_terrapin',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: TERRAPIN_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
