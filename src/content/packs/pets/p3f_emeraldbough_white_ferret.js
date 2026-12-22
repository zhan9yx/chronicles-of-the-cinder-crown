/**
 * @file src/content/packs/pets/p3f_emeraldbough_white_ferret.js
 * Session 5 Phase 3 (Wave P3F14 / Seat neon03) standalone Creature V3.2 module:
 * `c2_pet_emeraldbough_white_ferret` (pack_c2_pets_companions).
 *
 * Sculpted Emeraldbough White Ferret (`雪白小雪貂`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` lithe arched mustelid
 *   body with ivory-white coat and warm cream undercoat.
 * - Forest-green woven collar with a faceted emerald leaf clasp tucked at the
 *   throat, slender neck, triangular mustelid head with rosy pink nose, rounded
 *   pink-lined ears, bright dark eyes, and `oralSculpt` muzzle + articulated
 *   jaw (`oral: mouth.meta`).
 * - Long plush 4-segment tail (`tail_0`..`tail_3`) with an ermine-dark tip and
 *   four agile paws grounded flush at y = 0.
 * - Wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'canid'`).
 */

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
  voxelSizeMeters: 0.0072,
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
        -0.036,
        -0.0072,
        0.0288
      ],
      "max": [
        -0.0144,
        0.0288,
        0.0648
      ]
    },
    "center": [
      -0.0288,
      0.0072,
      0.0468
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0072,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": 15262424,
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
        0.0216,
        -0.0072,
        0.0288
      ],
      "max": [
        0.0432,
        0.0288,
        0.0648
      ]
    },
    "center": [
      0.036,
      0.0072,
      0.0468
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0072,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": 15262424,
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


export const ASSET_ID = 'c2_pet_emeraldbough_white_ferret';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0072;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
  'attack_pounce',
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
      min: Object.freeze([-0.036, -0.0072, 0.0288]),
      max: Object.freeze([-0.0144, 0.0288, 0.0648]),
    }),
    center: Object.freeze([-0.0288, 0.0072, 0.0468]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0072,
    pupilShape: 'Round',
    irisHex: 0x1e1a18,
    eyelidHex: 0xe8e2d8,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0216, -0.0072, 0.0288]),
      max: Object.freeze([0.0432, 0.0288, 0.0648]),
    }),
    center: Object.freeze([0.036, 0.0072, 0.0468]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0072,
    pupilShape: 'Round',
    irisHex: 0x1e1a18,
    eyelidHex: 0xe8e2d8,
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
  anatomicalPreset: 'canid',
  bendSign: 1,
  archetype: 'quadruped',
  idle: 'graze',
  hearing: 'cat',
  strideHz: 2.35,
  breathHz: 1.02,
  breath: 0.020,
  sway: 0.044,
  lateral: 0.028,
  counter: 0.032,
  tailLag: 0.56,
  crestLag: 0.28,
  curiosity: 0.58,
  windup: 0.22,
  strike: 0.14,
  recovery: 0.26,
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
      at: Object.freeze([0, -0.5 * VOXEL_SIZE, 13.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_3',
      at: Object.freeze([0, 1.0 * VOXEL_SIZE, -6.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const FERRET_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.30, 0.36], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck', true, { rx: [-0.62, 0.96], ry: [-0.58, 0.58], rz: [-0.34, 0.34] }),
  head: jointLimits('head', true, { rx: [-0.48, 0.78], ry: [-0.62, 0.62], rz: [-0.36, 0.36] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.42], ry: [-0.04, 0.04], rz: [-0.03, 0.03] }),
  ear_L: jointLimits('ear', true, { rx: [-0.28, 0.28], ry: [-0.26, 0.26], rz: [-0.28, 0.28] }),
  ear_R: jointLimits('ear', true, { rx: [-0.28, 0.28], ry: [-0.26, 0.26], rz: [-0.28, 0.28] }),
  tail_0: jointLimits('tail', true, { rx: [-0.45, 0.48], ry: [-0.55, 0.55], rz: [-0.30, 0.30] }),
  tail_1: jointLimits('tail', true, { rx: [-0.45, 0.48], ry: [-0.60, 0.60], rz: [-0.32, 0.32] }),
  tail_2: jointLimits('tail', true, { rx: [-0.45, 0.48], ry: [-0.65, 0.65], rz: [-0.35, 0.35] }),
  tail_3: jointLimits('tail', true, { rx: [-0.45, 0.48], ry: [-0.68, 0.68], rz: [-0.35, 0.35] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.78, 0.78], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.78, 0.78], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [-0.65, 0.85], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [-0.65, 0.85], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.82, 0.82], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.82, 0.82], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.70, 0.88], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.70, 0.88], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const PAL = Object.freeze({
  ivoryMain: 0xf7f8fa,
  ivorySoft: 0xefede6,
  creamUnder: 0xf2e8d0,
  creamShade: 0xe0d2b6,
  ermineTip: 0x232a36,
  nosePink: 0xf0969c,
  earPink: 0xf6a8b0,
  earPinkDeep: 0xde8790,
  eyeDark: 0x18181b,
  eyeGlint: 0xffffff,
  collarGreen: 0x18763e,
  collarDark: 0x10542c,
  emeraldLeaf: 0x2ec26b,
  emeraldHi: 0x6ae89a,
  goldTrim: 0xd9b654,
  pawCream: 0xf0e8d8,
  clawPale: 0xc2b29b,
  gum: 0x2e2420,
  palate: 0xc9737b,
  tongue: 0xee9ba2,
});

function furHash(x, y, z) {
  return ((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0) % 21;
}

// Continuous lithe arched mustelid torso profile (z = -24..16)
const TORSO_PROFILE = axialProfile([
  [-24, 11.8, 3.6, 3.5],
  [-19, 13.6, 5.8, 5.6],
  [-12, 15.2, 6.4, 6.2],
  [-4, 15.8, 6.2, 6.0],
  [4, 14.8, 5.8, 5.6],
  [11, 14.0, 5.4, 5.2],
  [16, 13.8, 4.4, 4.4],
]);

// Continuous supple ferret neck & triangular mustelid head profile (z = 12..34)
const HEAD_PROFILE = axialProfile([
  [12, 14.6, 4.5, 4.4],
  [17, 17.6, 4.4, 4.3],
  [21, 19.6, 5.0, 4.6],
  [25, 19.8, 5.6, 4.8],
  [29, 19.0, 4.2, 3.6],
  [32, 18.2, 2.8, 2.5],
  [34, 17.8, 1.8, 1.7],
]);

function ferretCoatShade(x, y, z, v = 0) {
  if (v < -0.42) return v < -0.72 ? PAL.creamShade : PAL.creamUnder;
  const h = furHash(x, y, z);
  if (h < 3) return PAL.creamUnder;
  if (h < 8) return PAL.ivorySoft;
  return PAL.ivoryMain;
}

function headCoatShade(x, y, z, v = 0) {
  if (v < -0.45) return PAL.creamUnder;
  const h = furHash(x, y, z);
  if (h < 5) return PAL.ivorySoft;
  return PAL.ivoryMain;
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

export function buildEmeraldboughWhiteFerretRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  // Nimble mustelid muzzle & articulated jaw via OralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 17.2, 26],
    lip: (z) => 17.5 - 0.08 * (z - 26),
    tip: 33,
    skin: (x, y, z, ny) => headCoatShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plug between neck_0 and head
  const plugHead = loftSocketPlug(HEAD_PROFILE, 21, 1, 0.36, 2);

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 27, tip: 33 },
    limits: FERRET_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'torso') n.rotation.x += 0.16;
        else if (n.name === 'neck_0') n.rotation.x += 0.58;
        else if (n.name === 'head') {
          n.rotation.x += 0.38 + 0.06 * Math.sin(4.8 * t);
          n.rotation.y += 0.16 * Math.sin(3.4 * t);
        }
      } else if (clip === 'prowl' || clip === 'walk' || clip === 'run') {
        if (n.name === 'tail_1') n.rotation.y += 0.14 * Math.sin(4.2 * t - 0.6);
        else if (n.name === 'tail_2') n.rotation.y += 0.18 * Math.sin(4.2 * t - 1.2);
        else if (n.name === 'tail_3') n.rotation.y += 0.22 * Math.sin(4.2 * t - 1.8);
      }
    },
  });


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

  // 1. TORSO: Lithe arched mustelid body with ivory-white fur & warm cream undercoat
  part('torso', 'root', [0, 14, -4], [-9, 7, -26], [9, 24, 18], (draw) => {
    draw.loft(TORSO_PROFILE, -24, 16, ferretCoatShade);
  });

  // 2. NECK_0: Slender mustelid neck with forest-green woven collar & emerald leaf clasp
  part('neck_0', 'torso', [0, 15, 14], [-7, 9, 11], [7, 24, 23], (draw) => {
    draw.loft(HEAD_PROFILE, 12, 21, ferretCoatShade);

    // Forest-green woven collar encircling neck around z = 16..18
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 4.8);
      const cy = Math.round(16.8 + Math.sin(ang) * 4.7);
      const woven = a % 3 === 0 ? PAL.collarDark : PAL.collarGreen;
      draw.point(cx, cy, 16, woven);
      draw.point(cx, cy, 17, woven);
    }

    // Gold clasp mount + faceted emerald leaf pendant under the throat
    draw.point(0, 12, 18, PAL.goldTrim);
    draw.point(-1, 11, 19, PAL.emeraldLeaf);
    draw.point(0, 11, 19, PAL.emeraldHi);
    draw.point(1, 11, 19, PAL.emeraldLeaf);
    draw.point(0, 10, 19, PAL.emeraldLeaf);
    draw.point(0, 10, 20, PAL.emeraldHi);
  });

  // 3. HEAD: Triangular mustelid head with bright dark eyes, rosy pink nose & oralSculpt upper jaw
  part('head', 'neck_0', [0, 20, 21], [-8, 14, 19], [8, 27, 36], (draw) => {
    plugHead.draw(draw.loft, PAL.ivoryMain);
    draw.loft(HEAD_PROFILE, 21, 34, (x, y, z, v, u, depth) => {
      if (z >= 29 && z <= 30 && Math.abs(x) <= 2) {
        const yRoof = Math.abs(x) <= 1 ? 20 : 18;
        if (y < yRoof) return null;
      }
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return headCoatShade(x, y, z, v);
      }
      return col;
    });
    mouth.dentition(draw, true);
    for (let z = 29; z <= 30; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 18; y <= 20; y++) draw.point(sx, y, z, headCoatShade(sx, y, z, 0));
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 20, z, x === 0 ? mouth.meta.palate : headCoatShade(x, 20, z, 0));
        draw.point(x, 21, z, headCoatShade(x, 21, z, 0.8));
      }
    }
    for (let z = 26; z <= 27; z++) {
      for (let x = -3; x <= 3; x++) draw.point(x, 14, z, headCoatShade(x, 14, z, -0.9));
      for (let y = 15; y <= 19; y++) {
        for (const sx of [-3, 3]) draw.point(sx, y, z, headCoatShade(sx, y, z, 0));
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
      }
    }

    // Option B in-place eye socket: clear old pocket & carve 1-voxel dark backing
    for (const _es of [-1, 1]) {
      for (let _ox = 0; _ox <= 1; _ox++) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            if (typeof draw.clear === 'function') draw.clear(_es * (4 + _ox), 20 + _oy, 27 + _oz);
          }
        }
      }
      for (let _oy = 0; _oy <= 1; _oy++) {
        for (let _oz = -1; _oz <= 1; _oz++) {
          draw.point(_es * (4 - 1), 20 + _oy, 27 + _oz, 0x0e0f12, 1);
        }
      }
    }
    // Bright dark eyes ('eye_cornea') & orbital lid ('eyelid_skin')
    for (const s of [-1, 1]) {
      for (let z = 25; z <= 29; z++) {
        for (let dx = 3; dx <= 5; dx++) {
          draw.point(s * dx, 22, z, PAL.ivoryMain, 'eyelid_skin');
          draw.point(s * dx, 23, z, PAL.ivoryMain, 'eyelid_skin');
          draw.point(s * dx, 19, z, PAL.ivoryMain, 'eyelid_skin');
        }
      }
      for (let z = 26; z <= 28; z++) {
        for (let y = 20; y <= 21; y++) {
          for (let dx = 4; dx <= 5; dx++) {
            draw.point(s * dx, y, z, z === 28 && y === 21 ? PAL.eyeGlint : PAL.eyeDark, 'eye_cornea');
          }
        }
      }
    }

    // Rosy pink button nose at tip of snout
    fillBox(draw, -1, 18, 34, 1, 19, 35, PAL.nosePink);
  });

  // 4. JAW: Articulated lower jaw carved by oralSculpt
  part('jaw', 'head', [0, 17, 26], [-4, 14, 24], [4, 19, 34], (draw) => {
    draw.loft(HEAD_PROFILE, 25, 33, (x, y, z, v, u, depth) => {
      if (z >= 29 && z <= 30 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 17 : 15;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.tongue || col === mouth.meta.gum) {
        return headCoatShade(x, y, z, v);
      }
      return col;
    });
    for (let z = 29; z <= 30; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 14; y <= 17; y++) draw.point(sx, y, z, headCoatShade(sx, y, z, -0.5));
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 14, z, headCoatShade(x, 14, z, -0.9));
        draw.point(x, 15, z, x === 0 ? mouth.meta.tongue : headCoatShade(x, 15, z, -0.5));
      }
    }
    for (let z = 31; z <= 32; z++) {
      for (let x = -1; x <= 1; x++) draw.point(x, 15, z, headCoatShade(x, 15, z, -0.7));
    }
  });

  // 5. ROUNDED ROSY-LINED EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 4.2, 23.5, 23.0], [s < 0 ? -9 : 1, 21, 20], [s < 0 ? -1 : 9, 29, 26], (draw) => {
      // Rounded ivory outer cup
      draw.rod(
        [
          [s * 4.2, 23.5, 23.0, 2.2],
          [s * 5.2, 25.8, 22.8, 2.0],
          [s * 5.4, 27.0, 22.7, 1.3],
        ],
        PAL.ivoryMain,
      );
      // Rosy pink inner ear cup
      draw.point(Math.round(s * 4.8), 25, 24, PAL.earPink);
      draw.point(Math.round(s * 5.2), 26, 24, PAL.earPink);
      draw.point(Math.round(s * 4.6), 24, 24, PAL.earPinkDeep);
    });
  }

  // 6. LONG PLUSH MULTI-SEGMENT TAIL (4 joints: tail_0..tail_3 with subtle ermine dark tip)
  part('tail_0', 'torso', [0, 12, -23], [-5, 7, -31], [5, 16, -21], (draw) => {
    draw.rod(
      [
        [0, 12.0, -23.0, 3.2],
        [0, 10.8, -28.5, 3.0],
      ],
      (x, y) => (y < 10 ? PAL.creamUnder : PAL.ivoryMain),
    );
  });

  part('tail_1', 'tail_0', [0, 10.8, -28.5], [-5, 6, -37], [5, 15, -27], (draw) => {
    draw.rod(
      [
        [0, 10.8, -28.5, 3.0],
        [0, 10.0, -35.0, 2.8],
      ],
      (x, y) => (y < 9 ? PAL.creamUnder : PAL.ivorySoft),
    );
  });

  part('tail_2', 'tail_1', [0, 10.0, -35.0], [-4, 6, -43], [4, 15, -33], (draw) => {
    draw.rod(
      [
        [0, 10.0, -35.0, 2.8],
        [0, 10.8, -41.5, 2.4],
      ],
      PAL.ivoryMain,
    );
  });

  part('tail_3', 'tail_2', [0, 10.8, -41.5], [-4, 8, -50], [4, 17, -40], (draw) => {
    draw.rod(
      [
        [0, 10.8, -41.5, 2.3],
        [0, 12.2, -45.5, 1.9],
        [0, 13.4, -48.5, 1.2],
      ],
      (x, y, z) => (z < -44.5 ? PAL.ermineTip : PAL.ivoryMain),
    );
  });

  // 7. FOUR AGILE MUSTELID LEGS WITH NEAT PAWS FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 5;
      const lz = front ? 11 : -15;
      const kneeZ = front ? lz - 1 : lz - 2;

      part(`leg_${tag}_upper`, 'torso', [lx, 11, lz], [lx - 4, 5, lz - 5], [lx + 4, 15, lz + 5], (draw) => {
        draw.rod(
          [
            [lx - s * 2.0, 12.2, lz, front ? 3.0 : 3.5],
            [lx, 11.5, lz, front ? 2.6 : 3.2],
            [lx, 8.6, kneeZ, 2.3],
            [lx, 6.2, kneeZ, 2.0],
          ],
          (x, y) => (y < 8 ? PAL.creamUnder : PAL.ivoryMain),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 6, kneeZ], [lx - 3, 2, lz - 4], [lx + 3, 8, lz + 4], (draw) => {
        draw.rod(
          [
            [lx, 6.2, kneeZ, 1.9],
            [lx, 4.0, lz, 1.7],
            [lx, 2.2, lz + 1, 1.6],
          ],
          PAL.ivorySoft,
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 2, lz + 1], [lx - 3, 0, lz - 2], [lx + 3, 4, lz + 5], (draw) => {
        // Neat soft ferret paw resting flat on y = 0
        fillBox(draw, lx - 1, 0, lz, lx + 1, 2, lz + 3, PAL.pawCream);
        for (const toe of [-1, 0, 1]) {
          draw.point(lx + toe, 0, lz + 4, PAL.clawPale);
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

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildEmeraldboughWhiteFerretRig(ASSET_ID, ctx);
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

const FERRET_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '雪白小雪貂',
  nameEn: 'Emeraldbough White Ferret',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildEmeraldboughWhiteFerretRig(ASSET_ID, {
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
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '雪白小雪貂',
  nameEn: 'Emeraldbough White Ferret',
  lore: '林间树洞穿梭的纤长雪白小雪貂，冬毛如初雪般洁净，唯尾尖点缀一抹墨色，颈戴碧绿织带项圈与翡翠叶扣，能钻入狭窄树根与砖缝探出隐匿钱袋与野生松露菌。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'concord_emerald_bough',
  tags: Object.freeze(['pet', 'companion', 'mustelid', 'ferret', 'emeraldbough', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 64,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'soft_fur', 'woven_collar']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.33,
    habitatMedium: 'terrestrial',
    dietType: 'predator',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'emeraldbough_white_ferret',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: FERRET_ARCHETYPE_INSTANCE,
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
