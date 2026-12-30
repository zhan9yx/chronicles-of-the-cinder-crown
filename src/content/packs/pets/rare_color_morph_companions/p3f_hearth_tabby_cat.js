/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_hearth_tabby_cat.js
 * Session 5 Phase 3 (Wave P3F23 / Seat neon03) standalone Creature V3.2 module:
 * `c9_pet_hearth_tabby_cat` (pack_c9_rare_color_morph_companions).
 *
 * Sculpted Hearth Tabby Cat (`暖炉虎斑猫`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` lithe feline body in
 *   warm cinnamon-gold fur with dark-espresso mackerel tabby flank stripes,
 *   creamy-white chest bib and belly, and four snowy-white mitten paws flush
 *   at y = 0.
 * - Round feline head featuring a clear dark forehead M-mark, large luminous
 *   amber eyes, rosy nose, cream muzzle pads, pointed pink-lined ears, and
 *   `oralSculpt` feline oral cavity with small canines and tongue (`oral: mouth.meta`).
 * - Cozy warm-red knitted scarf wrapped around the neck with a forged brass
 *   hearth emblem badge (`hearth_badge`, canonical `brass` channel).
 * - Plush 3-segment ringed curling tail, wired with `JointConstraints`
 *   (`jointLimits`) and `MOTION_FIT` (`preset: 'canid'`).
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
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.11,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.11, dorsalKeel: 0.06, ventralKeel: 0.07,
      flankFlat: 0.19, pearBias: 0.06, croupGroove: 0.03,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.12, 0.27, 24),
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
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0095,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f5be32",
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
        0.00475,
        0.0855
      ],
      "max": [
        -0.01905,
        0.02375,
        0.1045
      ]
    },
    "center": [
      -0.02855,
      0.01425,
      0.095
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0095,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5be32",
    "eyelidHex": "#6b4226",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5be32",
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
        0.00475,
        0.0855
      ],
      "max": [
        0.04745,
        0.02375,
        0.1045
      ]
    },
    "center": [
      0.03795,
      0.01425,
      0.095
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0095,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5be32",
    "eyelidHex": "#6b4226",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5be32",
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


export const ASSET_ID = 'c9_pet_hearth_tabby_cat';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.0095;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack_pounce',
  'attack_claw_l',
  'attack_claw_r',
  'sleep',
  'hit_flinch',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: true, nightGlow: 0.56, moodTint: Object.freeze([0.85, 0.54, 0.17]) });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.03805, 0.00475, 0.0855], max: [-0.01905, 0.02375, 0.1045] }, center: [-0.02855, 0.01425, 0.095], facing: [0, 0, 1], voxelSize: 0.0095, pupilShape: 'VerticalSlit', irisHex: '#d98a2b', eyelidHex: '#6b4226', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.02845, 0.00475, 0.0855], max: [0.04745, 0.02375, 0.1045] }, center: [0.03795, 0.01425, 0.095], facing: [0, 0, 1], voxelSize: 0.0095, pupilShape: 'VerticalSlit', irisHex: '#d98a2b', eyelidHex: '#6b4226', nocturnal: true },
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
    const __legacySweep = (nodes, color) => {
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
    draw({ point, clear, sweepLegacy: __legacySweep, loft, g });
  });
}

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'quadruped',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.92,
  breathHz: 0.72,
  breath: 0.018,
  sway: 0.042,
  lateral: 0.026,
  counter: 0.028,
  tailLag: 0.44,
  crestLag: 0.18,
  curiosity: 0.48,
  windup: 0.22,
  strike: 0.14,
  recovery: 0.26,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -3.0 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -3.0 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -3.0 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -3.0 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -1.0 * VOXEL_SIZE, 10.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, 4.5 * VOXEL_SIZE, -3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const CAT_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.30], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', true, { rx: [-0.48, 0.82], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  head: jointLimits('head', true, { rx: [-0.42, 0.68], ry: [-0.56, 0.56], rz: [-0.30, 0.30] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.42], ry: [-0.04, 0.04], rz: [-0.03, 0.03] }),
  ear_L: jointLimits('ear', true, { rx: [-0.26, 0.24], ry: [-0.24, 0.24], rz: [-0.26, 0.16] }),
  ear_R: jointLimits('ear', true, { rx: [-0.26, 0.24], ry: [-0.24, 0.24], rz: [-0.16, 0.26] }),
  tail_0: jointLimits('tail', true, { rx: [-0.55, 0.55], ry: [-0.50, 0.50], rz: [-0.30, 0.30] }),
  tail_1: jointLimits('tail', true, { rx: [-0.48, 0.48], ry: [-0.52, 0.52], rz: [-0.30, 0.30] }),
  tail_2: jointLimits('tail', true, { rx: [-0.48, 0.48], ry: [-0.55, 0.55], rz: [-0.30, 0.30] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.82, 0.80], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.82, 0.80], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.72], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.72], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.80, 0.78], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.80, 0.78], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.85, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.85, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const PAL = Object.freeze({
  cinnamonMain: 0xd48b44,
  cinnamonWarm: 0xe3a059,
  cinnamonDeep: 0xb8702e,
  tabbyDark: 0x3e2518,
  tabbyMid: 0x5d3924,
  creamBelly: 0xf7efe0,
  creamShade: 0xe7dcc6,
  mittenWhite: 0xfcfaf5,
  mittenShade: 0xeae5da,
  pawPadPink: 0xe0959b,
  nosePink: 0xe68a93,
  earInnerPink: 0xebb0b5,
  amberEye: 0xf59e0b,
  amberBright: 0xfcd34d,
  pupilDark: 0x181310,
  eyeGlint: 0xffffff,
  scarfRed: 0xb82c2c,
  scarfDark: 0x8f1f1f,
  scarfLight: 0xd94841,
  brassMain: 0xe0aa3e,
  brassBright: 0xf5cd64,
  emberCenter: 0xf97316,
  gum: 0x2e2420,
  palate: 0xb8666c,
  tongue: 0xeb98a0,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function tabbyTorsoShade(x, y, z, ny) {
  const n = hash3(x, y, z);
  const ax = Math.abs(x);
  // Creamy-white chest bib and soft belly
  if (ny < -0.30 || (z >= 12 && ny < 0.15 && ax <= 4.5)) {
    return n < 0.28 ? PAL.creamShade : PAL.creamBelly;
  }
  // Dark espresso dorsal spine stripe
  if (ax <= 1.2 && ny > 0.55) {
    return PAL.tabbyDark;
  }
  // Classic mackerel tabby vertical flank stripes
  const stripePhase = Math.abs(((z + 24 + Math.round(y * 0.25)) % 6) - 3);
  if (stripePhase <= 0.85 && ny > -0.25) {
    return stripePhase < 0.4 ? PAL.tabbyDark : PAL.tabbyMid;
  }
  return n > 0.68 ? PAL.cinnamonWarm : n < 0.26 ? PAL.cinnamonDeep : PAL.cinnamonMain;
}

function tabbyHeadShade(x, y, z, ny) {
  const n = hash3(x, y, z);
  const ax = Math.abs(x);
  // Creamy-white muzzle whisker pads & chin
  if (z >= 29 && y <= 30.5 && ax <= 4.0) {
    return n < 0.25 ? PAL.creamShade : PAL.creamBelly;
  }
  // Classic tabby cheek stripes
  if (ax >= 4.2 && z >= 23 && z <= 28 && (y === 29 || y === 31)) {
    return PAL.tabbyDark;
  }
  // Clear dark-espresso forehead M-mark above the eyes
  if (z >= 26 && z <= 30 && y >= 32 && y <= 36 && ny > 0.2) {
    const isOuterLeg = ax >= 2.2 && ax <= 3.2;
    const isCenterV = (y <= 34 && ax <= 0.8) || (y === 35 && ax >= 0.8 && ax <= 1.8);
    if (isOuterLeg || isCenterV) {
      return PAL.tabbyDark;
    }
  }
  // Subtle crown tabby stripes behind M-mark
  if (z < 26 && ny > 0.45 && (ax <= 1.0 || (ax >= 2.5 && ax <= 3.3))) {
    return PAL.tabbyMid;
  }
  return n > 0.7 ? PAL.cinnamonWarm : n < 0.25 ? PAL.cinnamonDeep : PAL.cinnamonMain;
}

// Sculpted continuous anatomical profiles (VOXEL_SIZE = 0.0095m)
const TORSO_PROFILE = axialProfile([
  [-21, 18.0, 2.8, 3.0],
  [-17, 19.5, 7.2, 7.0],
  [-9, 19.8, 7.6, 7.4],
  [2, 19.4, 7.2, 7.2],
  [12, 20.5, 7.5, 7.6],
  [18, 21.5, 5.2, 5.5],
]);

const NECK_PROFILE = axialProfile([
  [13, 21.5, 4.8, 5.0],
  [17, 25.0, 4.4, 4.6],
  [21, 29.0, 4.0, 4.2],
]);

const HEAD_PROFILE = axialProfile([
  [19, 30.5, 4.4, 4.4],
  [23, 31.2, 6.2, 5.8],
  [27, 30.8, 5.8, 5.4],
  [31, 29.6, 3.8, 3.6],
  [34, 29.0, 2.2, 2.2],
]);

const HEAD_PLUG = loftSocketPlug(HEAD_PROFILE, 21, 1, 0.36, 2);

const mouth = oralSculpt(HEAD_PROFILE, {
  hinge: [0, 28.4, 27],
  lip: (z) => 28.6 - (z - 27) * 0.06,
  tip: 33.8,
  skin: tabbyHeadShade,
  gum: PAL.gum,
  palate: PAL.palate,
  tongue: PAL.tongue,
});

function fillBox(draw, x0, y0, z0, x1, y1, z1, col) {
  const ix0 = Math.round(x0);
  const iy0 = Math.round(y0);
  const iz0 = Math.round(z0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const iz1 = Math.round(z1);
  for (let x = ix0; x <= ix1; x++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        draw.point(x, y, z, col);
      }
    }
  }
}

function applyMaterialChannel(node, channelKey) {
  if (!node || !Array.isArray(node.buffers)) return;
  for (const buf of node.buffers) {
    buf.materialKey = channelKey;
  }
}

export function buildHearthTabbyCatRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 27, tip: 34 },
    limits: CAT_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'prowl') {
        if (n.name === 'torso') n.rotation.x += 0.08;
        else if (n.name === 'neck_0') n.rotation.x += 0.24;
        else if (n.name === 'tail_0') n.rotation.x -= 0.16;
      } else if (clip === 'attack_claw_l' && (n.name === 'leg_FL_upper' || n.name === 'leg_FL_lower')) {
        n.rotation.x -= 0.48 * Math.abs(Math.sin(6.0 * t));
      } else if (clip === 'attack_claw_r' && (n.name === 'leg_FR_upper' || n.name === 'leg_FR_lower')) {
        n.rotation.x -= 0.48 * Math.abs(Math.sin(6.0 * t));
      } else if (clip === 'sleep') {
        if (n.name === 'head') {
          n.rotation.x += 0.28;
          n.rotation.y += 0.26;
        } else if (n.name === 'tail_0' || n.name === 'tail_1') {
          n.rotation.y += 0.36;
        }
      }
    },
  });

const _w14ResolveMat_LUT = [
  [212, 139, 68, 'fur', null],
  [227, 160, 89, 'fur', null],
  [184, 112, 46, 'fur', null],
  [62, 37, 24, 'fur', null],
  [93, 57, 36, 'fur', null],
  [247, 239, 224, 'fur', null],
  [231, 220, 198, 'fur', null],
  [252, 250, 245, 'fur', null],
  [234, 229, 218, 'fur', null],
  [224, 149, 155, 'skin_living', null],
  [230, 138, 147, 'skin_living', null],
  [235, 176, 181, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [184, 102, 108, 'skin_living', null],
  [235, 152, 160, 'skin_living', null],
  [184, 44, 44, 'fabric', null],
  [143, 31, 31, 'fabric', null],
  [217, 72, 65, 'fabric', null],
  [224, 170, 62, 'brass', null],
  [245, 205, 100, 'brass', null],
  [249, 115, 22, 'emissive_rune', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  _i6w14WrapRigMaterials(kernel, 'fur', (bn, p) => _w14ResolveMat(bn, p.r, p.g, p.b, 'fur'));

  const part = sculptor(kernel);

  // 1. TORSO: Lithe cinnamon-gold mackerel tabby body with creamy-white chest & belly
  part('torso', 'root', [0, 19.5, 0], [-10, 11, -23], [10, 29, 20], (draw) => {
    __w13aLoft(draw.point, TORSO_PROFILE, -21, 18, tabbyTorsoShade);
  });

  // 2. NECK_0: Tabby neck wrapped in cozy warm-red knitted scarf with dangling tail
  part('neck_0', 'torso', [0, 22, 15], [-7, 15, 11], [7, 32, 24], (draw) => {
    __w13aLoft(draw.point, NECK_PROFILE, 13, 21, tabbyTorsoShade);

    // Warm-red ribbed knitted scarf wrapped snugly around neck (y = 22..26)
    for (let y = 22; y <= 26; y++) {
      const cy = 24;
      const cz = 17.5 + (y - 24) * 0.5;
      for (let ang = 0; ang < 36; ang++) {
        const a = (ang / 36) * Math.PI * 2;
        const rx = 5.4;
        const rz = 5.2;
        const sx = Math.round(Math.cos(a) * rx);
        const sz = Math.round(cz + Math.sin(a) * rz);
        const isRib = ((ang + y) & 1) === 0;
        const col = y === 22 || y === 26 ? PAL.scarfDark : isRib ? PAL.scarfRed : PAL.scarfLight;
        draw.point(sx, y, sz, col);
      }
    }
    // Dangling knit scarf end draping over left chest with fringe
    for (let sy = 16; sy <= 22; sy++) {
      const col = sy === 16 ? PAL.creamBelly : ((sy & 1) === 0 ? PAL.scarfRed : PAL.scarfLight);
      draw.point(-2, sy, 21, col);
      draw.point(-3, sy, 21, col);
      draw.point(-2, sy, 20, PAL.scarfDark);
    }
  });

  // 3. HEARTH_BADGE: Forged brass hearth emblem hanging on scarf front (`brass`)
  part('hearth_badge', 'neck_0', [0, 21.5, 22.5], [-3, 18, 21], [3, 24, 24], (draw) => {
    fillBox(draw, -1, 19, 22, 1, 22, 23, PAL.brassMain);
    draw.point(0, 22, 23, PAL.brassBright);
    draw.point(-1, 21, 23, PAL.brassBright);
    draw.point(1, 21, 23, PAL.brassBright);
    // Warm hearth ember motif at center of badge
    draw.point(0, 20, 23, PAL.emberCenter);
    draw.point(0, 21, 23, PAL.emberCenter);
  });

  // 4. HEAD: Round tabby feline head with forehead M-mark, amber eyes, rosy nose & upper jaw
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  partMatOptB(kernel.bone, 'head', 'neck_0', [0, 30.5, 21], [-8, 24, 18], [8, 38, 36], (draw) => {
    HEAD_PLUG.draw(draw.loft, PAL.cinnamonDeep);
    __w13aLoft(draw.point, HEAD_PROFILE, 19, 34, (x, y, z, v, u, depth) => {
      if (z >= 29 && z <= 31 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 31 : ax === 1 ? 29 : 28;
        if (y < roofY) return null;
        if (ax === 0 && y === roofY) return PAL.palate;
        return PAL.cinnamonMain;
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.cinnamonMain : c;
    });
    // Sealed interior throat bulkhead at z = 27 wrapped in exterior tabby coat
    for (let y = 26; y <= 30; y++) {
      for (let x = -2; x <= 2; x++) draw.point(x, y, 27, mouth.meta.throat);
      draw.point(-3, y, 27, PAL.cinnamonDeep);
      draw.point(3, y, 27, PAL.cinnamonDeep);
    }
    for (let x = -2; x <= 2; x++) {
      draw.point(x, 25, 27, PAL.creamBelly);
      draw.point(x, 31, 27, PAL.cinnamonMain);
    }
    for (let z = 29; z <= 31; z++) {
      draw.point(0, 31, z, PAL.palate);
      draw.point(0, 32, z, PAL.cinnamonMain);
      for (const sx of [-1, 1]) {
        for (let y = 29; y <= 31; y++) draw.point(sx, y, z, PAL.cinnamonMain);
      }
      for (const sx of [-2, 2]) {
        for (let y = 28; y <= 31; y++) draw.point(sx, y, z, PAL.cinnamonMain);
      }
    }
    draw.point(0, 31, 32, PAL.cinnamonMain);
    mouth.dentition(draw, true);

    // Symmetric feline living eyes aligned to complete 2x2x2 lodStep:2 bins
    // head lo = [-8, 24, 18]:
    //   s=-1 -> x=-4,-3 (ix=4,5), s=+1 -> x=2,3 (ix=10,11)
    //   y=30,31 (iy=6,7), z=30,31 (iz=12,13)
    // Uniform PAL.amberBright (eye_cornea) fills EVERY voxel in both bins so downsample(step=2) cannot pick a dark voxel.
    for (const s of [-1, 1]) {
      const xs = s < 0 ? [-4, -3] : [2, 3];
      const clearX = s < 0 ? [-5, -4, -3] : [2, 3, 4];
      for (const dx of clearX) {
        for (let dy = 30; dy <= 33; dy++) {
          for (let dz = 32; dz <= 36; dz++) {
            draw.clear(dx, dy, dz);
          }
        }
      }
      // Solid dark orbital backing strictly behind the 2x2x2 eye bin (z=29)
      for (const dx of xs) {
        for (const dy of [30, 31]) {
          draw.point(dx, dy, 29, 0x160f0a);
        }
      }
      // Complete uniform bright yellow-amber 2x2x2 eye_cornea bin
      for (const dx of xs) {
        for (const dy of [30, 31]) {
          for (const dz of [30, 31]) {
            draw.point(dx, dy, dz, PAL.amberBright, 'eye_cornea');
          }
        }
      }
      // Upper eyelid ridge strictly ABOVE the eye bin (y=32,33 -> iy=8,9)
      for (const dx of xs) {
        draw.point(dx, 32, 30, 0x6b4226, 'eyelid_skin');
        draw.point(dx, 32, 31, 0x6b4226, 'eyelid_skin');
        draw.point(dx, 33, 30, 0x4a2c18, 'eyelid_skin');
      }
      // Cream cheek whisker puffs
      draw.point(s < 0 ? -2 : 1, 29, 33, PAL.creamBelly);
      draw.point(s < 0 ? -3 : 2, 29, 32, PAL.creamBelly);
    }

    // Centered symmetric rosy-pink nose tip (x = -1..0, y = 30, z = 34..35)
    for (let nx = -1; nx <= 1; nx++) {
      draw.clear(nx, 30, 35);
      draw.clear(nx, 29, 35);
      draw.clear(nx, 30, 36);
    }
    draw.point(-1, 30, 34, PAL.nosePink);
    draw.point(0, 30, 34, PAL.nosePink);
    draw.point(1, 30, 34, PAL.nosePink);
    draw.point(-1, 30, 35, PAL.nosePink);
    draw.point(0, 30, 35, PAL.nosePink);
    draw.point(1, 30, 35, PAL.nosePink);
    draw.point(0, 29, 35, PAL.nosePink);
  });

  // 5. JAW: Articulated feline lower jaw carved by oralSculpt
  part('jaw', 'head', [0, 28.4, 27], [-4, 23, 25], [4, 30, 34], (draw) => {
    __w13aSweep(draw.point, [[-1.8, 28.4, 26.5, 1.5], [1.8, 28.4, 26.5, 1.5]], PAL.cinnamonDeep);
    __w13aLoft(draw.point, HEAD_PROFILE, 26, 33, (x, y, z, v, u, depth) => {
      if (z >= 29 && z <= 31 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 28 : 26;
        if (y > yTop) return null;
        if (ax === 0 && y === 26) return PAL.tongue;
        return PAL.creamBelly;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.creamBelly : c;
    });
    for (let z = 29; z <= 31; z++) {
      for (let x = -2; x <= 2; x++) draw.point(x, 25, z, PAL.creamBelly);
      for (const sx of [-2, 2]) {
        for (let y = 26; y <= 28; y++) draw.point(sx, y, z, PAL.creamBelly);
      }
      for (const sx of [-1, 1]) draw.point(sx, 26, z, PAL.creamBelly);
      draw.point(0, 26, z, PAL.tongue);
    }
    for (let z = 32; z <= 33; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 25, z, PAL.creamBelly);
        draw.point(x, 26, z, PAL.creamBelly);
      }
    }
  });

  // 6. POINTED TABBY EARS WITH SOFT PINK INNER EAR (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 3.8, 35.5, 23.5], [s < 0 ? -8 : 1, 34, 20], [s < 0 ? -1 : 8, 43, 27], (draw) => {
      __w13aSweep(draw.point, 
        [
          [s * 3.8, 35.5, 23.5, 2.2],
          [s * 4.4, 38.5, 23.8, 1.6],
          [s * 4.8, 41.2, 24.2, 0.9],
        ],
        (x, y, z) => (y >= 40 ? PAL.tabbyDark : z >= 24 ? PAL.earInnerPink : PAL.cinnamonMain),
      );
    });
  }

  // 7. PLUSH RINGED CURLING TAIL (3 segments: tail_0, tail_1, tail_2)
  part('tail_0', 'torso', [0, 21.5, -19.5], [-4, 19, -29], [4, 30, -18], (draw) => {
    __w13aSweep(draw.point, 
      [
        [0, 21.5, -19.8, 2.4],
        [0, 24.5, -24.5, 2.3],
        [0, 28.2, -26.8, 2.2],
      ],
      (x, y, z) => ((Math.round(y + z) % 4 === 0) ? PAL.tabbyDark : PAL.cinnamonMain),
    );
  });

  part('tail_1', 'tail_0', [0, 28.2, -26.8], [-4, 26, -32], [4, 38, -24], (draw) => {
    __w13aSweep(draw.point, 
      [
        [0, 28.2, -26.8, 2.2],
        [0, 32.8, -28.0, 2.2],
        [0, 36.8, -27.2, 2.1],
      ],
      (x, y) => ((Math.round(y) % 3 === 0) ? PAL.tabbyDark : PAL.cinnamonWarm),
    );
  });

  part('tail_2', 'tail_1', [0, 36.8, -27.2], [-4, 35, -31], [4, 45, -22], (draw) => {
    __w13aSweep(draw.point, 
      [
        [0, 36.8, -27.2, 2.1],
        [0, 40.6, -25.4, 2.0],
        [0, 42.2, -23.0, 1.6],
      ],
      (x, y, z) => (z >= -24 ? PAL.tabbyDark : ((Math.round(y) % 3 === 0) ? PAL.tabbyMid : PAL.cinnamonMain)),
    );
  });

  // 8. FOUR LITHE TABBY LEGS WITH SNOWY-WHITE MITTEN PAWS FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 4.8 : 5.2);
      const lz = front ? 11.5 : -13.5;
      const kneeZ = front ? lz - 0.6 : lz - 2.4;
      const ankleZ = front ? lz + 0.4 : lz - 0.8;

      part(
        `leg_${tag}_upper`,
        'torso',
        [lx, 17.5, lz],
        [Math.floor(Math.min(lx, lx * 0.7)) - 4, 8, Math.floor(Math.min(lz, kneeZ)) - 4],
        [Math.ceil(Math.max(lx, lx * 0.7)) + 4, 23, Math.ceil(Math.max(lz, kneeZ)) + 4],
        (draw) => {
          __w13aSweep(draw.point, 
            [
              [lx * 0.72, 20.5, lz, front ? 3.2 : 3.5],
              [lx, 18.0, lz, front ? 2.8 : 3.2],
              [lx, 13.5, (lz + kneeZ) * 0.5, front ? 2.3 : 2.6],
              [lx, 9.5, kneeZ, 2.0],
            ],
            (x, y) => ((Math.round(y) % 3 === 0) ? PAL.tabbyMid : PAL.cinnamonMain),
          );
        },
      );

      part(
        `leg_${tag}_lower`,
        `leg_${tag}_upper`,
        [lx, 9.5, kneeZ],
        [Math.floor(lx) - 4, 2, Math.floor(Math.min(kneeZ, ankleZ)) - 3],
        [Math.ceil(lx) + 4, 12, Math.ceil(Math.max(kneeZ, ankleZ)) + 3],
        (draw) => {
          __w13aSweep(draw.point, 
            [
              [lx, 10.2, kneeZ, 2.0],
              [lx, 6.0, (kneeZ + ankleZ) * 0.5, 1.8],
              [lx, 2.6, ankleZ, 1.9],
            ],
            (x, y) => (y <= 5 ? PAL.mittenWhite : ((Math.round(y) % 3 === 0) ? PAL.tabbyDark : PAL.cinnamonWarm)),
          );
        },
      );

      // Snowy-white mitten paw resting flat at y = 0 with rosy pink paw pads underneath
      part(
        `leg_${tag}_foot`,
        `leg_${tag}_lower`,
        [lx, 3.0, ankleZ],
        [Math.floor(lx) - 4, 0, Math.floor(ankleZ) - 3],
        [Math.ceil(lx) + 4, 5, Math.ceil(ankleZ) + 5],
        (draw) => {
          const px = Math.round(lx);
          const pz = Math.round(ankleZ);
          __w13aSweep(draw.point, [[lx, 4.2, ankleZ, 1.9], [lx, 1.5, ankleZ, 2.0]], PAL.mittenWhite);
          fillBox(draw, px - 2, 1, pz - 1, px + 2, 3, pz + 2, PAL.mittenWhite);
          fillBox(draw, px - 2, 0, pz - 1, px + 2, 0, pz + 2, PAL.mittenShade);
        // Rosy pink paw pad center at y = 0 + rounded white toe nubs
        draw.point(px, 0, pz + 1, PAL.pawPadPink);
        draw.point(px - 1, 0, pz + 2, PAL.pawPadPink);
        draw.point(px + 1, 0, pz + 2, PAL.pawPadPink);
        draw.point(px - 1, 1, pz + 3, PAL.mittenWhite);
        draw.point(px, 1, pz + 3, PAL.mittenWhite);
        draw.point(px + 1, 1, pz + 3, PAL.mittenWhite);
        },
      );
    }
  }

  const handle = kernel.complete();

  // Skill 13 special material channel: forged brass hearth badge on scarf
  applyMaterialChannel(handle.joints.hearth_badge, 'brass');

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildHearthTabbyCatRig(ASSET_ID, ctx);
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

const CAT_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '暖炉虎斑猫',
  nameEn: 'Hearth Tabby Cat',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildHearthTabbyCatRig(ASSET_ID, {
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
  name: '暖炉虎斑猫',
  nameEn: 'Hearth Tabby Cat',
  lore: '壁炉暖光中栖居的肉桂暖金鲭鱼虎斑伴侣猫，额带清晰深咖 M 字纹，四爪雪白如戴绒套，颈系暖红针织小围巾与黄铜火炉徽章，温顺灵巧。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'kingdom_sunspire',
  tags: Object.freeze(['pet', 'companion', 'rare_morph', 'hearth_tabby', 'cat', 'small_fauna']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 66,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fur', 'brass', 'fabric', 'skin_living', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    habitatMedium: 'terrestrial',
    dietType: 'carnivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'hearth_tabby_cat',
    animateStates: AVAILABLE_ACTIONS,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: CAT_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }


function _i6w14RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w14WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w14RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
