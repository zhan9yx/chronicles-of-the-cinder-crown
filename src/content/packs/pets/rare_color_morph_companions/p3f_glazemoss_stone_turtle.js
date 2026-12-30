/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_glazemoss_stone_turtle.js
 * Session 5 Phase 3 (Wave P3F22 / Seat neon03) standalone Creature V3.2 module:
 * `c9_pet_glazemoss_stone_turtle` (pack_c9_rare_color_morph_companions).
 *
 * Sculpted Glazemoss Stone Turtle (`琉璃苔石龟`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` domed slate-grey
 *   stone carapace with carved hexagonal scute grooves and warm sandstone
 *   plastron (`stone`).
 * - Dedicated translucent emerald-jade glaze moss plaques and crystalline
 *   jade moss sprouts (`glaze_moss`, Skill 13 `glaze` channel)
 *   inlaid across the stone dome.
 * - Gentle rounded chelonian head with warm dark round eyes, keratinous beak,
 *   and `oralSculpt` oral cavity with beak ridge and tongue (`oral: mouth.meta`).
 * - Four thick scaly short plantigrade limbs with blunt ivory digging claws
 *   grounded flush at y = 0, plus a short tapered tail, wired with
 *   `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'plantigrade'`).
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
  clade: "chelonian_turtle",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0085,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4d5c48",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e6c656",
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
        -0.03395,
        0.0068,
        0.04255
      ],
      "max": [
        -0.01695,
        0.0238,
        0.05955
      ]
    },
    "center": [
      -0.02545,
      0.0153,
      0.05105
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": "#e6c656",
    "eyelidHex": "#3b4834",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6c656",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.02555,
        0.0068,
        0.04255
      ],
      "max": [
        0.04255,
        0.0238,
        0.05955
      ]
    },
    "center": [
      0.03405,
      0.0153,
      0.05105
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": "#e6c656",
    "eyelidHex": "#3b4834",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6c656",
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


export const ASSET_ID = 'c9_pet_glazemoss_stone_turtle';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.0085;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack_bite',
  'attack_stomp',
  'graze',
  'sleep',
  'hit_flinch',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.46, 0.56, 0.34]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.03395, 0.0068, 0.04255], max: [-0.01695, 0.0238, 0.05955] }, center: [-0.02545, 0.0153, 0.05105], facing: [-1, 0, 0], voxelSize: 0.0085, pupilShape: 'Round', irisHex: '#4d5e3b', eyelidHex: '#3b4834', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.02555, 0.0068, 0.04255], max: [0.04255, 0.0238, 0.05955] }, center: [0.03405, 0.0153, 0.05105], facing: [1, 0, 0], voxelSize: 0.0085, pupilShape: 'Round', irisHex: '#4d5e3b', eyelidHex: '#3b4834', nocturnal: false },
]);

function sculptHeadWithMat(rigHandle, parent, pivot, lo, hi, draw, boneName = 'head') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(boneName, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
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
            const res = typeof shade === 'function'
              ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy))
              : shade;
            if (res == null) continue;
            if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
            else point(x, y, z, res, 1);
          }
        }
      }
    };
    draw({ point, clear, rod, loft });
  });
}


export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'graze',
  hearing: 'deer',
  strideHz: 1.35,
  breathHz: 0.55,
  breath: 0.015,
  sway: 0.036,
  lateral: 0.026,
  counter: 0.018,
  tailLag: 0.30,
  crestLag: 0.16,
  curiosity: 0.38,
  windup: 0.28,
  strike: 0.18,
  recovery: 0.32,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -2.5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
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
      at: Object.freeze([0, 0.5 * VOXEL_SIZE, 11.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'shell_crest',
      bone: 'torso',
      at: Object.freeze([0, 14.0 * VOXEL_SIZE, -1.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_1',
      at: Object.freeze([0, -1.0 * VOXEL_SIZE, -4.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const TURTLE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.16], ry: [-0.16, 0.16], rz: [-0.12, 0.12] }),
  neck_0: jointLimits('neck', true, { rx: [-0.36, 0.62], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  head: jointLimits('head', true, { rx: [-0.32, 0.52], ry: [-0.44, 0.44], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.38], ry: [-0.04, 0.04], rz: [-0.03, 0.03] }),
  tail_0: jointLimits('tail', true, { rx: [-0.28, 0.30], ry: [-0.38, 0.38], rz: [-0.20, 0.20] }),
  tail_1: jointLimits('tail', true, { rx: [-0.26, 0.28], ry: [-0.42, 0.42], rz: [-0.20, 0.20] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.52, 0.54], ry: [-0.24, 0.24], rz: [-0.20, 0.20] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.52, 0.54], ry: [-0.24, 0.24], rz: [-0.20, 0.20] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.32, 0.32], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.32, 0.32], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.50, 0.50], ry: [-0.22, 0.22], rz: [-0.18, 0.18] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.50, 0.50], ry: [-0.22, 0.22], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.45, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.45, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.30, 0.30], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.30, 0.30], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

const PAL = Object.freeze({
  stoneMain: 0x627074,
  stoneLight: 0x7c8b8f,
  stoneDark: 0x475357,
  stoneGroove: 0x353f42,
  plastronMain: 0xb6a98a,
  plastronShade: 0x978a6c,
  glazeDeep: 0x16805c,
  glazeJade: 0x26b582,
  glazeBright: 0x5ae0a8,
  mossSprout: 0x8ef2bc,
  dewHighlight: 0xcffce5,
  skinMain: 0x5c6e5c,
  skinLight: 0x758a72,
  skinDark: 0x415043,
  scaleRidge: 0x4d5e4e,
  beakHorn: 0xc2b28b,
  beakShade: 0x9b8c68,
  clawIvory: 0xd8cdb4,
  clawShade: 0xb0a388,
  eyeDark: 0x151b1a,
  eyeRing: 0x98b58a,
  eyeGlint: 0xffffff,
  gum: 0x2e2420,
  palate: 0xa65c5c,
  tongue: 0xd98a8a,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function shellShade(x, y, z, ny) {
  const n = hash3(x, y, z);
  // Warm sandstone plastron on ventral underside
  if (ny < -0.35 || y <= 8) {
    const seam = (z % 7 === 0) || Math.abs(x) <= 0.5;
    return seam ? PAL.plastronShade : PAL.plastronMain;
  }
  // Flared stone marginal rim
  if (y <= 10) {
    return (z % 5 === 0) ? PAL.stoneGroove : PAL.stoneDark;
  }
  // Hexagonal scute bevel grooves across domed stone carapace
  const hexU = Math.abs(((z + 24) % 9) - 4.5);
  const hexV = Math.abs(((x + 20 + Math.floor((z + 24) / 9) * 4) % 9) - 4.5);
  if (hexU < 0.7 || hexV < 0.7) {
    return PAL.stoneGroove;
  }
  // Subtle mossy crevices tinted deep jade near scute seams
  if (ny > 0.45 && n > 0.80) {
    return PAL.glazeDeep;
  }
  return n > 0.68 ? PAL.stoneLight : n < 0.25 ? PAL.stoneDark : PAL.stoneMain;
}

function skinShade(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  if (ny < -0.35) return PAL.plastronMain;
  if (((x + y + z) & 3) === 0 && n > 0.5) return PAL.scaleRidge;
  return n > 0.7 ? PAL.skinLight : n < 0.28 ? PAL.skinDark : PAL.skinMain;
}

function headShade(x, y, z, ny) {
  // Keratinous horny beak tip on snout
  if (z >= 31) {
    return ny > 0.1 ? PAL.beakHorn : PAL.beakShade;
  }
  // Soft jade-tinted cheek spots
  if (Math.abs(x) >= 3.5 && z >= 24 && z <= 28 && y >= 13 && y <= 16) {
    return PAL.glazeJade;
  }
  return skinShade(x, y, z, ny);
}

// Sculpted continuous anatomical profiles (VOXEL_SIZE = 0.0085m)
const SHELL_PROFILE = axialProfile([
  [-20, 10.5, 4.5, 3.6],
  [-15, 13.5, 11.8, 6.8],
  [-6, 15.2, 14.5, 8.6],
  [3, 15.0, 14.2, 8.4],
  [12, 13.4, 11.2, 6.6],
  [18, 10.5, 5.2, 3.8],
]);

const NECK_PROFILE = axialProfile([
  [13, 11.5, 4.6, 3.8],
  [18, 12.2, 4.0, 3.5],
  [23, 13.8, 3.6, 3.3],
]);

const HEAD_PROFILE = axialProfile([
  [21, 14.2, 3.6, 3.4],
  [25, 14.8, 4.6, 4.2],
  [29, 14.5, 4.0, 3.6],
  [33, 13.8, 2.8, 2.6],
  [35, 13.4, 1.8, 1.8],
]);

const HEAD_PLUG = loftSocketPlug(HEAD_PROFILE, 23, 1, 0.36, 2);

const mouth = oralSculpt(HEAD_PROFILE, {
  hinge: [0, 13.4, 27],
  lip: (z) => 13.6 - (z - 27) * 0.08,
  tip: 34.8,
  skin: headShade,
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

export function buildGlazemossStoneTurtleRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 29, tip: 35 },
    limits: TURTLE_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.36;
        else if (n.name === 'head') {
          n.rotation.x += 0.24 + 0.06 * Math.sin(3.6 * t);
          n.rotation.y += 0.08 * Math.sin(2.4 * t);
        } else if (n.name === 'jaw') {
          n.rotation.x += 0.14 * Math.max(0, Math.sin(4.2 * t));
        }
      } else if (clip === 'sleep') {
        if (n.name === 'neck_0') n.rotation.x += 0.18;
        else if (n.name === 'head') n.rotation.x += 0.12;
      }
    },
  });


  // I6-W14: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w14OrigBone = kernel.bone;
  const _w14EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
const _w14ResolveMat_LUT = [
  [98, 112, 116, 'scale', null],
  [124, 139, 143, 'scale', null],
  [71, 83, 87, 'scale', null],
  [53, 63, 66, 'scale', null],
  [182, 169, 138, 'scale', null],
  [151, 138, 108, 'scale', null],
  [92, 110, 92, 'scale', null],
  [117, 138, 114, 'scale', null],
  [65, 80, 67, 'scale', null],
  [77, 94, 78, 'scale', null],
  [22, 128, 92, 'foliage', /glaze_moss/i],
  [38, 181, 130, 'foliage', /glaze_moss/i],
  [90, 224, 168, 'foliage', /glaze_moss/i],
  [142, 242, 188, 'foliage', /glaze_moss/i],
  [207, 252, 229, 'foliage', /glaze_moss/i],
  [22, 128, 92, 'scale', null],
  [38, 181, 130, 'scale', null],
  [90, 224, 168, 'scale', null],
  [194, 178, 139, 'plaster', null],
  [155, 140, 104, 'plaster', null],
  [216, 205, 180, 'plaster', null],
  [176, 163, 136, 'plaster', null],
  [46, 36, 32, 'skin_living', null],
  [166, 92, 92, 'skin_living', null],
  [217, 138, 138, 'skin_living', null],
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
  kernel.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = (name === 'glaze_moss' ? 'foliage' : 'scale');
    return _w14OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = _w14ResolveMat(name, r, gr, b, primaryMat);
        if (nextKey !== curKey) {
          cells[i] = ((_w14EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);

  // 1. TORSO: Domed slate-grey stone carapace & warm sandstone plastron
  part('torso', 'root', [0, 12, 0], [-16, 5, -22], [16, 25, 20], (draw) => {
    draw.loft(SHELL_PROFILE, -20, 18, shellShade);
  });

  // 2. GLAZE_MOSS: Translucent emerald-jade glaze moss plaques & crystalline sprouts (`glaze`)
  part('glaze_moss', 'torso', [0, 21, -1], [-13, 14, -17], [13, 30, 15], (draw) => {
    // Translucent glaze moss patches hugging the upper dome surface
    const plaques = [
      { cx: 0, cz: -2, rx: 5.2, rz: 6.2 },
      { cx: -6.5, cz: -7.5, rx: 3.6, rz: 4.0 },
      { cx: 6.5, cz: -5.5, rx: 3.8, rz: 4.2 },
      { cx: -5.5, cz: 6.0, rx: 3.4, rz: 3.8 },
      { cx: 5.5, cz: 5.5, rx: 3.2, rz: 3.5 },
    ];
    for (const p of plaques) {
      for (let z = Math.round(p.cz - p.rz); z <= Math.round(p.cz + p.rz); z++) {
        if (z < -18 || z > 16) continue;
        const [cy, rx, ry] = SHELL_PROFILE(z);
        for (let x = Math.round(p.cx - p.rx); x <= Math.round(p.cx + p.rx); x++) {
          const d = ((x - p.cx) / p.rx) ** 2 + ((z - p.cz) / p.rz) ** 2;
          if (d > 1.0 || Math.abs(x) >= rx - 0.5) continue;
          const domeY = Math.round(cy + ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)));
          const col = d < 0.35 ? PAL.glazeBright : d < 0.72 ? PAL.glazeJade : PAL.glazeDeep;
          draw.point(x, domeY, z, col);
          if (d < 0.48) {
            draw.point(x, domeY + 1, z, PAL.glazeBright);
          }
        }
      }
    }

    // Crystalline emerald moss sprouts & dewdrop buds rising from the dome
    const sprouts = [
      { x: 0, z: -2, h: 4 },
      { x: -2, z: -5, h: 3 },
      { x: 3, z: 1, h: 3 },
      { x: -6, z: -7, h: 3 },
      { x: 6, z: -5, h: 3 },
      { x: -5, z: 6, h: 2 },
      { x: 5, z: 5, h: 2 },
    ];
    for (const sp of sprouts) {
      const [cy, rx, ry] = SHELL_PROFILE(sp.z);
      const baseY = Math.round(cy + ry * Math.sqrt(Math.max(0, 1 - (sp.x / rx) ** 2)));
      for (let k = 1; k <= sp.h; k++) {
        const col = k === sp.h ? PAL.dewHighlight : k >= sp.h - 1 ? PAL.mossSprout : PAL.glazeBright;
        draw.point(sp.x, baseY + k, sp.z, col);
        if (k === 1) {
          draw.point(sp.x + 1, baseY + 1, sp.z, PAL.glazeJade);
          draw.point(sp.x, baseY + 1, sp.z + 1, PAL.glazeJade);
        }
      }
    }
  });

  // 3. NECK_0: Thick wrinkled scaly turtle neck
  part('neck_0', 'torso', [0, 11.5, 14], [-6, 7, 12], [6, 19, 25], (draw) => {
    draw.loft(NECK_PROFILE, 13, 23, skinShade);
  });

  // 4. HEAD: Gentle rounded turtle head, round eyes, keratinous upper beak
  sculptHeadWithMat(kernel, 'neck_0', [0, 14.2, 23], [-6, 10, 20], [6, 20, 36], (draw) => {
    HEAD_PLUG.draw(draw.loft, PAL.skinDark);
    draw.loft(HEAD_PROFILE, 21, 35, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return headShade(x, y, z, v);
      }
      return c;
    });
    mouth.dentition(draw, true);
    // Interior-only sealed throat bulkhead (z = 27) & enclosed vaulted palate (z = 31..32)
    for (let x = -2; x <= 2; x++) {
      for (let y = 11; y <= 16; y++) draw.point(x, y, 27, mouth.meta.throat);
      draw.point(x, 10, 27, PAL.skinDark);
    }
    for (const s of [-1, 1]) {
      for (let y = 11; y <= 16; y++) draw.point(s * 3, y, 27, headShade(s * 3, y, 27, 0));
    }
    for (let z = 31; z <= 32; z++) {
      for (let y = 10; y < 16; y++) draw.clear(0, y, z);
      draw.point(0, 16, z, PAL.palate);
      draw.point(0, 17, z, headShade(0, 17, z, 0.8));
      for (const s of [-1, 1]) {
        for (let y = 10; y < 14; y++) draw.clear(s, y, z);
        for (let y = 14; y <= 16; y++) draw.point(s, y, z, headShade(s, y, z, 0.2));
        for (let y = 10; y < 13; y++) draw.clear(s * 2, y, z);
        for (let y = 13; y <= 16; y++) draw.point(s * 2, y, z, headShade(s * 2, y, z, 0.0));
      }
    }
    draw.point(0, 16, 33, headShade(0, 16, 33, 0.7));
    for (let z = 33; z <= 35; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 12; y <= 13; y++) draw.clear(x, y, z);
      }
    }

    // Option B recessed living turtle eyes with olive-sage iris ring & crisp glint
    for (const s of [-1, 1]) {
      const ex = s * 4;
      for (let ey = 15; ey <= 18; ey++) {
        for (let ez = 27; ez <= 30; ez++) {
          draw.clear(ex, ey, ez);
          draw.clear(s * 5, ey, ez);
        }
      }
      // Solid dark orbital backing
      for (let ey = 15; ey <= 16; ey++) {
        for (let ez = 28; ez <= 29; ez++) {
          draw.point(s * 2, ey, ez, 0x10140e);
          draw.point(s * 3, ey, ez, 0x141a12);
        }
      }
      // Layered orthogonal eye_cornea (olive iris ring, dark pupil, bright glint)
      for (let ey = 15; ey <= 16; ey++) {
        for (let ez = 28; ez <= 29; ez++) {
          const col = (ey === 16 && ez === 29) ? PAL.eyeGlint : (ey === 15 ? PAL.eyeRing : PAL.eyeDark);
          draw.point(s * 3, ey, ez, col, 'eye_cornea');
          draw.point(ex, ey, ez, col, 'eye_cornea');
        }
      }
      // Upper eyelid shutter & 1-voxel brow ridge overhang
      for (let ez = 27; ez <= 30; ez++) {
        draw.point(ex, 17, ez, PAL.skinDark, 'eyelid_skin');
        draw.point(ex, 18, ez, PAL.skinDark, 'eyelid_skin');
        draw.point(s * 5, 17, ez, PAL.skinDark, 'eyelid_skin');
      }
      // Small nostrils on beak bridge
      draw.point(s * 1, 15, 34, PAL.skinDark);
    }
  });

  // 5. JAW: Articulated lower horny beak carved by oralSculpt
  sculptHeadWithMat(kernel, 'head', [0, 13.4, 27], [-4, 10, 25], [4, 15, 35], (draw) => {
    draw.loft(HEAD_PROFILE, 26, 34, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return headShade(x, y, z, v);
      return c;
    });
    for (let z = 31; z <= 32; z++) {
      for (let y = 13; y <= 15; y++) draw.clear(0, y, z);
      draw.point(0, 11, z, PAL.skinDark);
      draw.point(0, 12, z, PAL.tongue);
      for (const s of [-1, 1]) {
        for (let y = 13; y <= 15; y++) draw.clear(s, y, z);
        draw.point(s, 11, z, PAL.skinDark);
        draw.point(s, 12, z, PAL.skinDark);
        draw.clear(s * 2, 15, z);
        for (let y = 11; y <= 14; y++) draw.point(s * 2, y, z, headShade(s * 2, y, z, -0.3));
      }
    }
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 12, 33, headShade(x, 12, 33, 0));
      draw.point(x, 13, 33, headShade(x, 13, 33, 0));
    }
    draw.point(0, 12, 34, headShade(0, 12, 34, 0));
    draw.point(0, 13, 34, headShade(0, 13, 34, 0));
  }, 'jaw');

  // 6. SHORT TAPERED TAIL (`tail_0`, `tail_1`)
  part('tail_0', 'torso', [0, 9.5, -18], [-4, 6, -24], [4, 13, -17], (draw) => {
    draw.rod(
      [
        [0, 9.8, -18.0, 2.6],
        [0, 8.6, -22.5, 1.9],
      ],
      (x, y, z) => skinShade(x, y, z, 0),
    );
  });

  part('tail_1', 'tail_0', [0, 8.6, -22.5], [-3, 5, -28], [3, 11, -21], (draw) => {
    draw.rod(
      [
        [0, 8.6, -22.5, 1.8],
        [0, 7.6, -26.5, 1.1],
      ],
      (x, y, z) => skinShade(x, y, z, 0),
    );
  });

  // 7. FOUR THICK SCALY SHORT PLANTIGRADE LEGS WITH BLUNT CLAWS FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 10.5 : 10.0);
      const lz = front ? 10.5 : -11.5;
      const kneeX = s * (front ? 12.2 : 11.6);
      const kneeZ = front ? lz + 1.2 : lz - 1.0;

      const uLo = [Math.floor(Math.min(lx, kneeX, s * 5) - 4), 4, Math.floor(Math.min(lz, kneeZ) - 4)];
      const uHi = [Math.ceil(Math.max(lx, kneeX, s * 5) + 4), 14, Math.ceil(Math.max(lz, kneeZ) + 4)];
      part(`leg_${tag}_upper`, 'torso', [lx, 9.5, lz], uLo, uHi, (draw) => {
        draw.rod(
          [
            [s * 6.0, 10.5, lz, 3.6],
            [lx, 10.0, lz, 3.4],
            [kneeX, 6.2, kneeZ, 3.0],
          ],
          (x, y, z) => skinShade(x, y, z, 0),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kneeX, 6.2, kneeZ], [Math.floor(Math.min(lx, kneeX) - 4), 2, Math.floor(Math.min(lz, kneeZ) - 4)], [Math.ceil(Math.max(lx, kneeX) + 4), 11, Math.ceil(Math.max(lz, kneeZ) + 4)], (draw) => {
        draw.rod(
          [
            [lx, 8.5, lz, 3.0],
            [kneeX, 6.4, kneeZ, 2.9],
            [kneeX, 2.8, kneeZ + 0.5, 2.7],
          ],
          (x, y, z) => ((Math.round(y) % 2 === 0) ? PAL.scaleRidge : PAL.skinMain),
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [kneeX, 2.8, kneeZ + 0.5], [Math.floor(kneeX - 4), 0, Math.floor(kneeZ - 3)], [Math.ceil(kneeX + 4), 5, Math.ceil(kneeZ + 6)], (draw) => {
        const fx = Math.round(kneeX);
        const fz = Math.round(kneeZ);
        // Thick scaly foot pad resting flat at y = 0
        fillBox(draw, fx - 2, 1, fz - 1, fx + 2, 2, fz + 2, PAL.skinMain);
        fillBox(draw, fx - 2, 0, fz - 1, fx + 2, 0, fz + 2, PAL.skinDark);
        // Three stout ivory tortoise claws flush at y = 0
        for (const dx of [-2, 0, 2]) {
          draw.point(fx + dx, 0, fz + 3, PAL.clawShade);
          draw.point(fx + dx, 1, fz + 3, PAL.clawIvory);
          draw.point(fx + dx, 0, fz + 4, PAL.clawIvory);
        }
      });
    }
  }

  const handle = kernel.complete();

  // Skill 13 special material channel: translucent emerald-jade glaze moss & crystal sprouts
  applyMaterialChannel(handle.joints.glaze_moss, 'foliage');

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildGlazemossStoneTurtleRig(ASSET_ID, ctx);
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

const TURTLE_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '琉璃苔石龟',
  nameEn: 'Glazemoss Stone Turtle',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildGlazemossStoneTurtleRig(ASSET_ID, {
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
  name: '琉璃苔石龟',
  nameEn: 'Glazemoss Stone Turtle',
  lore: '灵泉幽潭孕育的青灰石甲小龟，穹顶石甲间镶嵌翠绿半透明琉璃青苔斑块与晶莹翡翠苔芽，鳞足稳健，步态从容温顺。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'concord_emerald_bough',
  tags: Object.freeze(['pet', 'companion', 'rare_morph', 'glazemoss', 'stone_turtle', 'small_fauna']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 68,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'foliage', 'plaster', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.44,
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'glazemoss_stone_turtle',
    animateStates: AVAILABLE_ACTIONS,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: TURTLE_ARCHETYPE_INSTANCE,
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
