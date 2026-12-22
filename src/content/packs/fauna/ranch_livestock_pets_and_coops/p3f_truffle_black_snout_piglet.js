/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_truffle_black_snout_piglet.js
 * Session 5 Phase 3 (Wave P3F13 / Seat neon03) standalone Creature V3.2 module:
 * `c8_rnch_truffle_black_snout_piglet` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Sculpted Truffle Black-Snout Piglet (`寻菌黑鼻猪`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` stocky foraging piglet
 *   body with warm sandy-grey and charcoal bristled coat, subtle dorsal ridge,
 *   and a tiny brass foraging bell tucked beneath the throat.
 * - Wedge-tapered piglet head with distinctive damp dark truffle-foraging disc
 *   snout, perky slightly-drooped dark ears with rosy inner lining, bright dark
 *   eyes, and `oralSculpt` omnivore muzzle + articulated jaw (`oral: mouth.meta`).
 * - Tiny corkscrew curly tail and four sturdy short legs ending in neat dark
 *   cloven trotters grounded flush at y = 0.
 * - Wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'ungulate'`).
 */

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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.009,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#544438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8b654",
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
        -0.063,
        0.018,
        0.045
      ],
      "max": [
        -0.045,
        0.036,
        0.072
      ]
    },
    "center": [
      -0.054,
      0.027,
      0.0585
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#44403c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.054,
        0.018,
        0.045
      ],
      "max": [
        0.072,
        0.036,
        0.072
      ]
    },
    "center": [
      0.063,
      0.027,
      0.0585
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#44403c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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


export const ASSET_ID = 'c8_rnch_truffle_black_snout_piglet';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.009;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'attack_stomp',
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
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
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
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.28, 0.22, 0.18]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.063, 0.018, 0.045], max: [-0.045, 0.036, 0.072] }, center: [-0.054, 0.027, 0.0585], facing: [-1, 0, 0], voxelSize: 0.009, pupilShape: 'HorizontalRect', irisHex: '#292524', eyelidHex: '#44403c', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.054, 0.018, 0.045], max: [0.072, 0.036, 0.072] }, center: [0.063, 0.027, 0.0585], facing: [1, 0, 0], voxelSize: 0.009, pupilShape: 'HorizontalRect', irisHex: '#292524', eyelidHex: '#44403c', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'ungulate',
  intelligenceTier: 'Medium',
  attackStyle: 'tusk_gore',
  emergentActions: Object.freeze(['doze', 'sleep', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'graze',
  hearing: 'hound',
  strideHz: 1.95,
  breathHz: 0.78,
  breath: 0.020,
  sway: 0.042,
  lateral: 0.024,
  counter: 0.022,
  tailLag: 0.44,
  crestLag: 0.34,
  curiosity: 0.52,
  windup: 0.28,
  strike: 0.18,
  recovery: 0.34,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -1.0 * VOXEL_SIZE, 16.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'curly_tail',
      bone: 'tail_1',
      at: Object.freeze([0, 1.5 * VOXEL_SIZE, -3.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const PIGLET_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.28], ry: [-0.20, 0.20], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck', true, { rx: [-0.42, 0.88], ry: [-0.40, 0.40], rz: [-0.24, 0.24] }),
  head: jointLimits('head', true, { rx: [-0.38, 0.72], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.36], ry: [-0.04, 0.04], rz: [-0.03, 0.03] }),
  ear_L: jointLimits('ear', true, { rx: [-0.35, 0.42], ry: [-0.30, 0.30], rz: [-0.35, 0.35] }),
  ear_R: jointLimits('ear', true, { rx: [-0.35, 0.42], ry: [-0.30, 0.30], rz: [-0.35, 0.35] }),
  tail_0: jointLimits('tail', true, { rx: [-0.38, 0.42], ry: [-0.48, 0.48], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail', true, { rx: [-0.38, 0.42], ry: [-0.52, 0.52], rz: [-0.36, 0.36] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [-0.58, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [-0.58, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.40, 0.40], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.40, 0.40], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.68, 0.68], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.68, 0.68], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.64, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.64, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.40, 0.40], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.40, 0.40], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const PAL = Object.freeze({
  coatSand: 0xb09980,
  coatGrey: 0x897c70,
  coatCharcoal: 0x524842,
  coatDark: 0x37302d,
  bellyWarm: 0xc2b09c,
  snoutBlack: 0x262222,
  snoutRim: 0x423a39,
  nostrilPit: 0x151212,
  earDark: 0x3b3330,
  earInner: 0xc88d84,
  trotterDark: 0x231e1c,
  trotterRim: 0x443a35,
  eyeDark: 0x161211,
  eyeGlint: 0xf4f0ea,
  collarLeather: 0x6e472d,
  brassBell: 0xd6a444,
  brassHi: 0xecd078,
  gum: 0x2e2420,
  palate: 0xb86563,
  tongue: 0xe08d8a,
});

function bristleHash(x, y, z) {
  return ((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0) % 23;
}

// Continuous stocky plump piglet barrel torso (z = -20..16)
const TORSO_PROFILE = axialProfile([
  [-20, 17.0, 5.2, 5.0],
  [-15, 18.8, 10.2, 9.6],
  [-8, 19.6, 11.6, 10.6],
  [0, 19.8, 11.8, 10.8],
  [8, 19.6, 11.2, 10.4],
  [14, 19.2, 9.2, 8.8],
  [16, 19.0, 6.8, 6.8],
]);

// Continuous thick piglet neck & wedge-tapered truffle snout profile (z = 12..34)
const HEAD_PROFILE = axialProfile([
  [12, 19.4, 8.0, 7.6],
  [17, 20.6, 7.8, 7.4],
  [21, 21.8, 8.2, 7.6],
  [25, 21.4, 7.4, 6.8],
  [29, 20.4, 5.4, 5.0],
  [32, 19.8, 4.4, 4.0],
  [34, 19.6, 3.8, 3.4],
]);

function pigletCoatShade(x, y, z, v = 0) {
  const h = bristleHash(x, y, z);
  // Warm sandy-cream lower belly
  if (v < -0.52) return h < 6 ? PAL.coatSand : PAL.bellyWarm;
  // Charcoal bristled dorsal crest & subtle wild-piglet flank mottling
  if (v > 0.62 && Math.abs(x) <= 3) return h < 10 ? PAL.coatDark : PAL.coatCharcoal;
  // Subtle sandy-grey saddle & charcoal shoulder/rump patches
  if (z < -10 || z > 9) {
    if (h < 11) return PAL.coatCharcoal;
    return h < 17 ? PAL.coatGrey : PAL.coatSand;
  }
  if (h < 5) return PAL.coatCharcoal;
  if (h < 14) return PAL.coatGrey;
  return PAL.coatSand;
}

function headCoatShade(x, y, z, v = 0) {
  if (z >= 32) return PAL.snoutBlack;
  if (z >= 30 && v < 0.35) return PAL.coatDark;
  const h = bristleHash(x, y, z);
  if (v > 0.55) return h < 9 ? PAL.coatDark : PAL.coatCharcoal;
  if (v < -0.45) return PAL.coatGrey;
  return h < 8 ? PAL.coatCharcoal : h < 16 ? PAL.coatGrey : PAL.coatSand;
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

export function buildTruffleBlackSnoutPigletRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  // Omnivore foraging snout & articulated lower jaw via OralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 17.6, 25],
    lip: (z) => 17.8 - 0.06 * (z - 25),
    tip: 32,
    skin: (x, y, z, ny) => headCoatShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plug between neck_0 and head (extends backward into neck_0)
  const plugHead = loftSocketPlug(HEAD_PROFILE, 19, -1, 0.36, 2);

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 25 },
    limits: PIGLET_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'torso') n.rotation.x += 0.14;
        else if (n.name === 'neck_0') n.rotation.x += 0.50;
        else if (n.name === 'head') {
          n.rotation.x += 0.38 + 0.06 * Math.sin(4.6 * t);
          n.rotation.y += 0.14 * Math.sin(3.2 * t);
        } else if (n.name === 'tail_0' || n.name === 'tail_1') {
          n.rotation.y += 0.22 * Math.sin(6.5 * t);
        }
      }
    },
  });

  const part = sculptor(kernel);

  // 1. TORSO: Stocky rounded barrel body with dorsal bristle tuft
  part('torso', 'root', [0, 17, 0], [-14, 7, -22], [14, 33, 18], (draw) => {
    draw.loft(TORSO_PROFILE, -20, 16, pigletCoatShade);

    // Subtle coarse charcoal bristle ridge along upper spine
    draw.rod(
      [
        [0, 30.2, -10, 1.5],
        [0, 31.0, 0, 1.8],
        [0, 30.6, 10, 1.6],
      ],
      (x, y, z) => (bristleHash(x, y, z) < 12 ? PAL.coatDark : PAL.coatCharcoal),
    );
  });

  // 2. NECK_0: Thick short foraging neck with leather strap & tiny brass truffle-hunter bell
  part('neck_0', 'torso', [0, 19, 14], [-10, 10, 11], [10, 30, 21], (draw) => {
    draw.loft(HEAD_PROFILE, 12, 19, pigletCoatShade);

    // Subtle leather collar band around neck
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 7.8);
      const cy = Math.round(20.4 + Math.sin(ang) * 7.2);
      draw.point(cx, cy, 16, PAL.collarLeather);
      draw.point(cx, cy, 17, PAL.collarLeather);
    }
    // Tiny brass bell hanging under throat
    draw.rod(
      [
        [0, 12.6, 17.2, 2.0],
        [0, 11.4, 17.8, 1.7],
      ],
      (x, y) => (y >= 12 ? PAL.brassHi : PAL.brassBell),
    );
  });

  // 3. HEAD: Wedge-snouted head with distinctive damp black truffle-foraging disc snout
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  sculptMatBone(kernel, 'head', 'neck_0', [0, 21, 19], [-10, 13, 14], [10, 31, 38], (draw) => {
    plugHead.draw(draw.loft, PAL.coatCharcoal);
    draw.loft(HEAD_PROFILE, 19, 34, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.coatDark : c;
    });
    mouth.dentition(draw, true);
    // Sealed interior throat bulkhead at z = 25 wrapped in charcoal piglet coat
    for (let y = 16; y <= 20; y++) {
      for (let x = -2; x <= 2; x++) draw.point(x, y, 25, mouth.meta.throat);
      draw.point(-3, y, 25, PAL.coatDark);
      draw.point(3, y, 25, PAL.coatDark);
    }
    for (let x = -2; x <= 2; x++) {
      draw.point(x, 15, 25, PAL.coatCharcoal);
      draw.point(x, 21, 25, PAL.coatDark);
    }
    // Interior-only vaulted palate roof at z = 27..29
    for (let z = 27; z <= 29; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 21 : ax === 1 ? 19 : 18;
        for (let y = 13; y < yRoof; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(x, yRoof, z, PAL.palate);
          draw.point(x, yRoof + 1, z, PAL.coatDark);
        } else {
          for (let y = yRoof; y <= 21; y++) draw.point(x, y, z, PAL.coatDark);
        }
      }
    }
    draw.point(0, 21, 30, PAL.coatDark);
    // Clear lower-lip overlap on head at (0, 16, 30) so open-jaw ray clears cleanly (jaw fills it in bind pose)
    draw.clear(0, 16, 30);

    // Distinctive damp glossy charcoal-black truffle-foraging disc snout (z = 34..36)
    for (let dx = -4; dx <= 4; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        const d2 = (dx / 4.2) ** 2 + (dy / 3.3) ** 2;
        if (d2 <= 1.0) {
          const isRim = d2 > 0.68;
          draw.point(dx, 20 + dy, 34, PAL.snoutBlack);
          draw.point(dx, 20 + dy, 35, isRim ? PAL.snoutRim : PAL.snoutBlack);
          if (d2 <= 0.72) {
            draw.point(dx, 20 + dy, 36, PAL.snoutBlack);
          }
        }
      }
    }
    // Dual dark sniffing nostrils on the flat snout disc
    fillBox(draw, -2, 19, 36, -1, 20, 36, PAL.nostrilPit);
    fillBox(draw, 1, 19, 36, 2, 20, 36, PAL.nostrilPit);

    // Option B micro-recessed alert piglet eyes + upper eyelid shutter
    for (const s of [-1, 1]) {
      for (let ey = 23; ey <= 26; ey++) {
        for (let ez = 24; ez <= 26; ez++) {
          draw.clear(s * 7, ey, ez);
          draw.clear(s * 6, ey, ez);
        }
      }
      for (let ey = 23; ey <= 24; ey++) {
        for (let ez = 24; ez <= 26; ez++) {
          draw.point(s * 5, ey, ez, 0x0f172a);
          const isGlint = ey === 24 && ez === 26;
          const col = isGlint ? PAL.eyeGlint : PAL.eyeDark;
          draw.point(s * 6, ey, ez, col, 'eye_cornea');
          draw.point(s * 7, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 24; ez <= 26; ez++) {
        draw.point(s * 6, 25, ez, 0x44403c, 'eyelid_skin');
        draw.point(s * 7, 25, ez, 0x44403c, 'eyelid_skin');
        draw.point(s * 6, 26, ez, 0x44403c, 'eyelid_skin');
        draw.point(s * 7, 26, ez, 0x44403c, 'eyelid_skin');
      }
    }
  });

  // 4. JAW: Articulated lower piglet jaw carved by oralSculpt
  part('jaw', 'head', [0, 18, 25], [-6, 13, 23], [6, 20, 33], (draw) => {
    draw.loft(HEAD_PROFILE, 24, 32, (x, y, z, v, u, depth) => {
      if (z >= 27 && z <= 29 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 17 : 15;
        if (y > yTop) return null;
        if (ax === 0 && y === 15) return PAL.tongue;
        return y <= 14 ? PAL.coatCharcoal : PAL.coatDark;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.coatCharcoal : c;
    });
    for (let z = 27; z <= 29; z++) {
      for (let x = -2; x <= 2; x++) draw.point(x, 14, z, PAL.coatCharcoal);
      for (const sx of [-2, 2]) {
        for (let y = 15; y <= 17; y++) draw.point(sx, y, z, PAL.coatDark);
      }
      for (const sx of [-1, 1]) draw.point(sx, 15, z, PAL.coatDark);
      draw.point(0, 15, z, PAL.tongue);
    }
    for (let z = 30; z <= 32; z++) {
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 14, z, PAL.coatCharcoal);
        draw.point(x, 15, z, PAL.coatDark);
      }
    }
  });

  // 5. PERKY SLIGHTLY-DROOPED DARK EARS with rosy inner lining
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 5.2, 27.5, 22.0], [s < 0 ? -13 : 2, 24, 19], [s < 0 ? -2 : 13, 38, 30], (draw) => {
      // Base rises perkily, then leaf-shaped tip droops slightly forward-outward
      draw.rod(
        [
          [s * 5.2, 27.5, 22.0, 2.6],
          [s * 7.8, 31.8, 23.2, 2.8],
          [s * 9.8, 33.4, 25.4, 2.3],
          [s * 10.6, 31.8, 27.6, 1.5],
        ],
        (x, y, z) => (z > 25 ? PAL.coatDark : PAL.earDark),
      );
      // Warm rosy inner ear crease
      draw.rod(
        [
          [s * 6.4, 29.0, 23.6, 1.2],
          [s * 8.4, 31.2, 25.2, 1.1],
        ],
        PAL.earInner,
      );
    });
  }

  // 6. TINY CORKSCREW CURLY TAIL (2 bones)
  part('tail_0', 'torso', [0, 21, -20], [-5, 18, -26], [5, 28, -18], (draw) => {
    draw.rod(
      [
        [0, 21.0, -19.8, 1.8],
        [1.8, 23.4, -22.2, 1.5],
        [0.4, 25.8, -23.6, 1.4],
      ],
      PAL.coatCharcoal,
    );
  });

  part('tail_1', 'tail_0', [0.4, 25.8, -23.6], [-5, 21, -28], [5, 29, -20], (draw) => {
    draw.rod(
      [
        [0.4, 25.8, -23.6, 1.4],
        [-2.0, 25.4, -24.4, 1.3],
        [-1.8, 23.0, -24.8, 1.1],
        [0.6, 22.8, -25.4, 0.9],
      ],
      (x) => (x < 0 ? PAL.coatSand : PAL.coatCharcoal),
    );
  });

  // 7. FOUR STURDY SHORT LEGS WITH NEAT DARK CLOVEN TROTTERS FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 6.5;
      const lz = front ? 10.5 : -11.5;
      const kneeZ = front ? lz - 0.5 : lz - 1.5;

      part(`leg_${tag}_upper`, 'torso', [lx, 12.5, lz], [lx - 5, 6, lz - 5], [lx + 5, 17, lz + 5], (draw) => {
        draw.rod(
          [
            [lx, 14.0, lz, front ? 3.5 : 4.0],
            [lx, 10.5, kneeZ, 3.0],
            [lx, 7.6, kneeZ, 2.5],
          ],
          (x, y) => (y > 10 ? PAL.coatGrey : PAL.coatCharcoal),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 7.5, kneeZ], [lx - 4, 2, lz - 4], [lx + 4, 10, lz + 4], (draw) => {
        draw.rod(
          [
            [lx, 7.6, kneeZ, 2.4],
            [lx, 4.8, lz, 2.1],
            [lx, 2.6, lz + 0.5, 2.0],
          ],
          PAL.coatDark,
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 2.5, lz + 0.5], [lx - 4, 0, lz - 3], [lx + 4, 4, lz + 5], (draw) => {
        // Neat dark cloven piglet trotters flush at y = 0
        for (const toe of [-1, 1]) {
          fillBox(draw, lx + toe * 1.1 - 0.6, 0, lz - 1, lx + toe * 1.1 + 0.6, 2, lz + 2, (x, y) => (
            y >= 2 ? PAL.trotterRim : PAL.trotterDark
          ));
        }
        // Tiny dewclaw nub at rear heel
        draw.point(lx, 2, lz - 2, PAL.trotterRim);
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
  const handle = buildTruffleBlackSnoutPigletRig(ASSET_ID, ctx);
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

const PIGLET_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '寻菌黑鼻猪',
  nameEn: 'Truffle Black-Snout Piglet',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildTruffleBlackSnoutPigletRig(ASSET_ID, {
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
  name: '寻菌黑鼻猪',
  nameEn: 'Truffle Black-Snout Piglet',
  lore: '嗅觉灵敏的小型家猪，投喂烤橡子后会贴着栎树根嗅探埋藏地下的松露菌块并轻哼示意。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'kingdom_morningstar',
  tags: Object.freeze(['pet', 'companion', 'ranch', 'truffle', 'piglet', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 48,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'bristle_coat', 'forged_brass']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.58,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'truffle_black_snout_piglet',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: PIGLET_ARCHETYPE_INSTANCE,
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
