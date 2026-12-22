/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_copperplate_gear_steed.js
 * Session 5 Phase 3 (Wave P3F21 / Seat neon03) standalone Creature V3.2 module:
 * `c9_pet_copperplate_gear_steed` (pack_c9_rare_color_morph_companions).
 *
 * Sculpted Copperplate Gear Steed (`铜甲机巧驹`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` regal equine mount
 *   clad in forged purple-copper and riveted brass armor plates (`metallic_forged`).
 * - Articulated rotating interlocking brass shoulder gears (`gear_L`, `gear_R`)
 *   paired with warm amber energy-core glow slits (`core_vents`, `emissive_rune`)
 *   along the flanks and chest furnace grille.
 * - Copper-trimmed leather riding saddle (`saddle`, `matte_voxel`) with pommel,
 *   cantle, girth cinch, and stirrups, metallic braided mane and 3-segment
 *   braided metallic tail.
 * - Equine head with armored chanfron, brass bridle/bit, alert pointed ears,
 *   and `oralSculpt` articulated mouth/jaw (`oral: mouth.meta`).
 * - Four articulated ungulate limbs with copper-banded iron hooves grounded
 *   flush at y = 0, wired with `JointConstraints` (`jointLimits`) and
 *   `MOTION_FIT` (`preset: 'ungulate'`).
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
  intelligenceTier: "Medium",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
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
      eyeGlow01: 0.4,
      eyeGlowHex: "#7ee8ff",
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
        -0.1,
        0,
        0.04
      ],
      "max": [
        -0.06,
        0.04,
        0.08
      ]
    },
    "center": [
      -0.08,
      0.02,
      0.06
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "GlowingCore",
    "irisHex": "#f4a828",
    "eyelidHex": "#b88636",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f4a828",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.08,
        0,
        0.04
      ],
      "max": [
        0.12,
        0.04,
        0.08
      ]
    },
    "center": [
      0.1,
      0.02,
      0.06
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "GlowingCore",
    "irisHex": "#f4a828",
    "eyelidHex": "#b88636",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f4a828",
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


export const ASSET_ID = 'c9_pet_copperplate_gear_steed';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.02;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'attack',
  'attack_charge',
  'attack_stomp',
  'roar',
  'graze',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: false,
  nightGlow: 0.72,
  moodTint: Object.freeze([0.96, 0.72, 0.22]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.1, 0, 0.04], max: [-0.06, 0.04, 0.08] }, center: [-0.08, 0.02, 0.06], facing: [-1, 0, 0], voxelSize: 0.02, pupilShape: 'GlowingCore', irisHex: '#f4a828', eyelidHex: '#b88636', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.08, 0, 0.04], max: [0.12, 0.04, 0.08] }, center: [0.1, 0.02, 0.06], facing: [1, 0, 0], voxelSize: 0.02, pupilShape: 'GlowingCore', irisHex: '#f4a828', eyelidHex: '#b88636', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'graze',
  hearing: 'deer',
  strideHz: 1.75,
  breathHz: 0.58,
  breath: 0.002,
  sway: 0.030,
  lateral: 0.020,
  counter: 0.022,
  tailLag: 0.42,
  crestLag: 0.20,
  curiosity: 0.36,
  windup: 0.24,
  strike: 0.16,
  recovery: 0.30,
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
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 13.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'saddle',
      bone: 'torso',
      at: Object.freeze([0, 12.0 * VOXEL_SIZE, -2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -9.0 * VOXEL_SIZE, -2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const STEED_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.20, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck', true, { rx: [-0.46, 0.72], ry: [-0.45, 0.45], rz: [-0.26, 0.26] }),
  head: jointLimits('head', true, { rx: [-0.36, 0.46], ry: [-0.42, 0.42], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.46], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear', true, { rx: [-0.28, 0.24], ry: [-0.22, 0.22], rz: [-0.28, 0.16] }),
  ear_R: jointLimits('ear', true, { rx: [-0.28, 0.24], ry: [-0.22, 0.22], rz: [-0.16, 0.28] }),
  tail_0: jointLimits('tail', true, { rx: [-0.45, 0.55], ry: [-0.40, 0.40], rz: [-0.30, 0.30] }),
  tail_1: jointLimits('tail', true, { rx: [-0.35, 0.45], ry: [-0.35, 0.35], rz: [-0.25, 0.25] }),
  tail_2: jointLimits('tail', true, { rx: [-0.35, 0.45], ry: [-0.35, 0.35], rz: [-0.25, 0.25] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.72, 0.78], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.72, 0.78], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.78, 0.72], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.78, 0.72], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.95], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.95], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.90, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.90, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const PAL = Object.freeze({
  copperMain: 0xb85d23,
  copperBright: 0xd07438,
  copperDark: 0x8a3f15,
  copperDeep: 0x6b2f0e,
  brassMain: 0xe0aa3e,
  brassBright: 0xf0c45e,
  brassDark: 0xb58222,
  steelDark: 0x303642,
  steelFrame: 0x222730,
  steelMid: 0x485161,
  patinaTrim: 0x2e8a78,
  amberGlow: 0xffa62b,
  amberCore: 0xffd166,
  leatherMain: 0x5c331b,
  leatherDark: 0x422211,
  saddleBlanket: 0x7a2b1d,
  hoofIron: 0x1e222a,
  mouthDark: 0x2a1b16,
  tongueCopper: 0x8f402c,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function copperArmorShade(x, y, z) {
  const n = hash3(x, y, z);
  const isSeam = Math.abs(z % 8) === 0 || Math.abs(y % 9) === 0;
  if (isSeam && ((x + y + z) & 3) === 0) return PAL.brassBright;
  if (isSeam) return PAL.copperDark;
  return n > 0.72 ? PAL.copperBright : n < 0.25 ? PAL.copperDark : PAL.copperMain;
}

function torsoShade(x, y, z, ny) {
  const ax = Math.abs(x);
  // Dark steel furnace frame around chest & flank energy vents
  if (z >= 25 && ax <= 4 && y >= 50 && y <= 58) {
    return (ax === 4 || y === 50 || y === 58) ? PAL.brassMain : PAL.steelFrame;
  }
  if (ax >= 8 && y >= 47 && y <= 52 && z >= -10 && z <= 14) {
    if (y === 48 || y === 51) return PAL.steelFrame;
  }
  // Saddle blanket border on waist barrel
  if (z >= -12 && z <= 8 && y >= 55) {
    if (z === -12 || z === 8) return PAL.brassMain;
    return PAL.saddleBlanket;
  }
  // Dark steel under-chassis along belly keel
  if (ny < -0.45 || y <= 44) return PAL.steelDark;
  // Brass armor trim bands on croup and shoulder collars
  if ((z >= 18 && z <= 20) || (z >= -24 && z <= -22)) return PAL.brassMain;
  // Subtle verdigris patina rivets along lower plate border
  if (y === 45 && ((x + z) & 3) === 0) return PAL.patinaTrim;
  return copperArmorShade(x, y, z);
}

function neckShade(x, y, z, ny) {
  const ax = Math.abs(x);
  if (ax >= 4 && y >= 59 && y <= 69 && ((y - z) & 3) === 0) return PAL.amberGlow;
  if (ny < -0.35) return PAL.steelDark;
  if (y % 5 === 0) return PAL.brassMain;
  return copperArmorShade(x, y, z);
}

function headShade(x, y, z, ny) {
  const ax = Math.abs(x);
  if (z === 42 || (z >= 34 && z <= 42 && Math.abs(y - (74 - (z - 33) * 0.9)) < 1.0 && ax >= 3)) {
    return (z === 42 && ax <= 2) ? PAL.brassBright : PAL.leatherDark;
  }
  if (ax <= 1.2 && ny > 0.35 && z >= 31 && z <= 44) return PAL.brassMain;
  if (z >= 45) return PAL.steelDark;
  return copperArmorShade(x, y, z);
}

// Sculpted continuous anatomical profiles (VOXEL_SIZE = 0.020m; 1 vox = 2cm)
const BODY_PROFILE = axialProfile([
  [-31, 51, 3.2, 3.4],
  [-27, 53, 9.2, 8.8],
  [-18, 54, 10.8, 10.2],
  [-4, 52, 9.8, 9.8],
  [10, 53, 10.8, 11.2],
  [21, 54, 10.2, 10.6],
  [28, 54, 5.2, 5.6],
]);

const NECK_PROFILE = axialProfile([
  [19, 55, 6.2, 6.6],
  [24, 60, 5.6, 6.4],
  [29, 66, 4.8, 5.6],
  [34, 72, 4.4, 4.8],
]);

const HEAD_PROFILE = axialProfile([
  [29, 74, 4.2, 4.2],
  [33, 73, 5.2, 5.6],
  [38, 69, 4.2, 4.8],
  [43, 65, 3.4, 3.8],
  [47, 63, 2.7, 3.0],
]);

const HEAD_PLUG = loftSocketPlug(HEAD_PROFILE, 31, 1, 0.36, 2);

const mouth = oralSculpt(HEAD_PROFILE, {
  hinge: [0, 66.5, 36],
  lip: (z) => 67.2 - (z - 36) * 0.42,
  tip: 46.8,
  skin: headShade,
  gum: PAL.steelFrame,
  palate: PAL.mouthDark,
  tongue: PAL.tongueCopper,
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

function drawGearDisc(draw, gx, cy, cz, rOuter, rInner) {
  const ix = Math.round(gx);
  for (let dy = -rOuter - 1; dy <= rOuter + 1; dy++) {
    for (let dz = -rOuter - 1; dz <= rOuter + 1; dz++) {
      const dist = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      const tooth = Math.cos(ang * 8) > 0.25 ? 1.15 : 0;
      if (dist <= rOuter + tooth && dist >= rInner) {
        const isRim = dist > rOuter - 1.1;
        const isSpoke = Math.abs(Math.sin(ang * 4)) < 0.22;
        if (isRim || isSpoke) {
          draw.point(ix, Math.round(cy + dy), Math.round(cz + dz), isRim ? PAL.brassBright : PAL.brassMain);
        } else if (dist < rInner + 1.4) {
          draw.point(ix, Math.round(cy + dy), Math.round(cz + dz), PAL.amberGlow);
        }
      } else if (dist < rInner) {
        draw.point(ix, Math.round(cy + dy), Math.round(cz + dz), PAL.steelDark);
      }
    }
  }
}

function applyMaterialChannel(node, channelKey) {
  if (!node || !Array.isArray(node.buffers)) return;
  for (const buf of node.buffers) {
    if (buf.materialKey === 'eye_cornea' || buf.materialKey === 'eyelid_skin') continue;
    buf.materialKey = channelKey;
  }
}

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


export function buildCopperplateGearSteedRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: STEED_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      // Continuous clockwork shoulder gear rotation synced to pace
      const gearSpeed =
        clip === 'run' || clip === 'attack_charge'
          ? 4.6
          : clip === 'walk' || clip === 'backstep'
            ? 2.2
            : clip === 'sleep' || clip === 'death'
              ? 0.25
              : 1.05;
      if (n.name === 'gear_L') {
        n.rotation.x = t * gearSpeed;
      } else if (n.name === 'gear_R') {
        n.rotation.x = -t * gearSpeed;
      } else if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.44 + Math.sin(t * 2.1) * 0.05;
        else if (n.name === 'head') n.rotation.x += 0.22 + Math.cos(t * 3.2) * 0.04;
      } else if (clip === 'roar') {
        if (n.name === 'neck_0') n.rotation.x -= 0.24;
        else if (n.name === 'head') n.rotation.x -= 0.14;
      }
    },
  });

  const part = sculptor(kernel);

  // 1. TORSO: Forged copper & brass armored equine barrel (`metallic_forged`)
  part('torso', 'root', [0, 52, 0], [-14, 38, -33], [14, 65, 31], (draw) => {
    draw.loft(BODY_PROFILE, -31, 28, torsoShade);

    // Secondary meshing flank pinion gears behind shoulders + iron stirrup loops
    for (const s of [-1, 1]) {
      drawGearDisc(draw, s * 11, 51, 5, 3, 1);
      const sx = s * 11;
      fillBox(draw, sx, 40, -3, sx, 40, 1, PAL.brassMain);
      fillBox(draw, sx, 41, -3, sx, 43, -3, PAL.steelMid);
      fillBox(draw, sx, 41, 1, sx, 43, 1, PAL.steelMid);
    }
  });

  // 2. LEATHER RIDING SADDLE & CINCH STRAPS (`saddle`, matte leather contrasting forged metal)
  part('saddle', 'torso', [0, 62, -2], [-12, 42, -13], [12, 69, 10], (draw) => {
    // Contoured leather saddle seat, raised cantle, and pommel horn
    fillBox(draw, -7, 61, -9, 7, 62, 6, PAL.leatherMain);
    fillBox(draw, -6, 63, -11, 6, 65, -9, PAL.leatherDark);
    fillBox(draw, -5, 66, -11, 5, 66, -10, PAL.brassMain);
    fillBox(draw, -5, 63, 5, 5, 65, 8, PAL.leatherDark);
    fillBox(draw, -2, 66, 6, 2, 67, 8, PAL.brassBright);
    // Leather stirrup leathers and girth cinch straps down both flanks
    for (const s of [-1, 1]) {
      const sx = s * 11;
      for (let sy = 44; sy <= 59; sy++) {
        draw.point(sx, sy, -1, PAL.leatherDark);
      }
      for (let sy = 43; sy <= 58; sy++) {
        draw.point(s * 10, sy, 1, (sy % 5 === 0) ? PAL.brassMain : PAL.leatherMain);
      }
    }
  });

  // 3. WARM AMBER ENERGY-CORE GLOW SLITS (`core_vents`, `emissive_rune`)
  part('core_vents', 'torso', [0, 52, 8], [-12, 47, -11], [12, 59, 30], (draw) => {
    // Interior core anchor block seated inside torso so vents stay connected under special pose
    fillBox(draw, -3, 50, 6, 3, 54, 10, PAL.amberCore);
    // Glowing chest furnace grille slits
    for (let cy = 52; cy <= 56; cy += 2) {
      fillBox(draw, -2, cy, 28, 2, cy, 29, PAL.amberCore);
    }
    // Warm amber energy slits recessed along both flanks
    for (const s of [-1, 1]) {
      const vx = s * 10;
      for (let vz = -8; vz <= 12; vz += 4) {
        draw.point(vx, 49, vz, PAL.amberGlow);
        draw.point(vx, 50, vz, PAL.amberCore);
        draw.point(vx, 49, vz + 1, PAL.amberGlow);
        draw.point(vx, 50, vz + 1, PAL.amberCore);
      }
    }
  });

  // 4. EXPOSED INTERLOCKING BRASS SHOULDER GEARS (`gear_L`, `gear_R`, `metallic_forged`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    const gx = s * 11.5;
    part(`gear_${tag}`, 'torso', [gx, 54, 15.5], [s < 0 ? -14 : 7, 46, 8], [s < 0 ? -7 : 14, 62, 23], (draw) => {
      fillBox(draw, s < 0 ? -12 : 8, 53, 14, s < 0 ? -8 : 12, 55, 17, PAL.brassMain);
      drawGearDisc(draw, gx, 54, 15.5, 5, 2);
      draw.point(Math.round(gx + s * 1), 54, 15, PAL.brassBright);
      draw.point(Math.round(gx + s * 1), 54, 16, PAL.brassBright);
    });
  }

  // 5. NECK & METALLIC BRAIDED MANE (`neck_0`, `metallic_forged`)
  part('neck_0', 'torso', [0, 56, 21], [-8, 50, 17], [8, 80, 36], (draw) => {
    draw.loft(NECK_PROFILE, 19, 34, neckShade);

    // Metallic braided mane crest along dorsal arch of neck
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const mz = Math.round(18 + t * 14);
      const my = Math.round(62 + t * 15);
      const isBrassLink = (i % 2) === 0;
      const col = isBrassLink ? PAL.brassBright : PAL.copperBright;
      draw.point(0, my, mz, col);
      draw.point(0, my + 1, mz - 1, isBrassLink ? PAL.copperMain : PAL.brassMain);
      draw.point(-1, my, mz - 1, PAL.copperDark);
      draw.point(1, my, mz - 1, PAL.copperDark);
    }
  });

  // 6. HEAD: Armored equine cranium, chanfron, glowing amber optics, bridle & upper jaw
  const isOralCol = (c) => c === PAL.mouthDark || c === PAL.tongueCopper || c === mouth.meta.throat || c === PAL.steelFrame;
  sculptHeadWithMat(kernel, 'neck_0', [0, 72, 33], [-7, 59, 28], [7, 81, 49], (draw) => {
    HEAD_PLUG.draw(draw.loft, PAL.copperDark);
    draw.loft(HEAD_PROFILE, 29, 47, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? headShade(x, y, z, v) : c;
    });
    mouth.dentition(draw, true);
    // Sealed interior throat bulkhead at z = 36..37 wrapped in dark copper armor
    for (let z = 36; z <= 37; z++) {
      for (let y = 64; y <= 68; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(-3, y, z, PAL.copperDark);
        draw.point(3, y, z, PAL.copperDark);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 63, z, PAL.copperDark);
        draw.point(x, 69, z, PAL.copperMain);
      }
    }
    // Interior-only vaulted palate at z = 42..43 shielded under nasal armor bridge
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 67 : ax === 1 ? 65 : 64;
        for (let y = 60; y < yRoof; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(x, yRoof, z, PAL.mouthDark);
          draw.point(x, yRoof + 1, z, PAL.copperMain);
        } else {
          for (let y = yRoof; y <= 67; y++) draw.point(x, y, z, PAL.copperMain);
        }
      }
    }
    draw.clear(0, 64, 41);
    for (let z = 44; z <= 47; z++) {
      draw.clear(0, 64, z);
      draw.point(0, 67, z, PAL.copperMain);
    }

    // Option B recessed living amber optics under riveted brass browplates + bridle bit rings + nostrils
    for (const s of [-1, 1]) {
      for (let y = 72; y <= 76; y++) {
        for (let z = 34; z <= 37; z++) {
          draw.clear(s * 5, y, z);
          draw.clear(s * 6, y, z);
        }
      }
      // Solid dark backing inside orbital cavity
      for (let y = 72; y <= 74; y++) {
        for (let z = 35; z <= 36; z++) {
          draw.point(s * 3, y, z, 0x100c08);
          draw.point(s * 4, y, z, 0x18120c);
        }
      }
      // Layered eye_cornea (recessed amber optic core + bright glint)
      for (let y = 72; y <= 73; y++) {
        for (let z = 35; z <= 36; z++) {
          const col = (y === 73 && z === 36) ? 0xfff0b8 : (z === 36 ? PAL.amberGlow : PAL.amberCore);
          draw.point(s * 4, y, z, col, 'eye_cornea');
          draw.point(s * 5, y, z, col, 'eye_cornea');
        }
      }
      // Upper riveted brass eyelid shutter + 1-voxel brow ridge
      for (let z = 34; z <= 37; z++) {
        draw.point(s * 5, 74, z, PAL.brassMain, 'eyelid_skin');
        draw.point(s * 5, 75, z, PAL.brassBright, 'eyelid_skin');
        draw.point(s * 6, 75, z, PAL.copperDark, 'eyelid_skin');
      }
      draw.point(s * 4, 65, 42, PAL.brassBright);
      draw.point(s * 4, 64, 42, PAL.brassMain);
      draw.point(s * 2, 64, 47, PAL.steelFrame);
    }

    // Metallic forelock tuft between ears
    draw.point(0, 79, 32, PAL.brassBright);
    draw.point(0, 78, 34, PAL.copperBright);
  });

  // 7. JAW: Articulated equine lower jaw carved by oralSculpt
  sculptHeadWithMat(kernel, 'head', [0, 66.5, 36], [-5, 59, 34], [5, 68, 47], (draw) => {
    draw.loft(HEAD_PROFILE, 35, 46, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.copperDark : c;
    });
    for (let z = 42; z <= 43; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 64 : 62;
        for (let y = yTop + 1; y <= 68; y++) draw.clear(x, y, z);
        draw.point(x, 61, z, PAL.copperDark);
        if (ax === 2) {
          for (let y = 62; y <= 64; y++) draw.point(x, y, z, PAL.copperDark);
        } else if (ax === 1) {
          draw.point(x, 62, z, PAL.copperDark);
        } else {
          draw.point(x, 62, z, PAL.tongueCopper);
        }
      }
    }
    for (let z = 44; z <= 46; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 61, z, PAL.copperDark);
        draw.point(x, 62, z, PAL.copperDark);
      }
    }
  }, 'jaw');

  // 8. ALERT POINTED ARMORED EQUINE EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 3.2, 78, 31.5], [s < 0 ? -6 : 1, 77, 29], [s < 0 ? -1 : 6, 87, 34], (draw) => {
      draw.rod(
        [
          [s * 3.2, 78.0, 31.5, 1.5],
          [s * 3.6, 82.0, 31.8, 1.2],
          [s * 3.8, 85.2, 32.2, 0.8],
        ],
        (x, y) => (y >= 84 ? PAL.brassBright : PAL.copperMain),
      );
    });
  }

  // 9. METALLIC BRAIDED TAIL (3 segments: tail_0, tail_1, tail_2)
  part('tail_0', 'torso', [0, 55, -29], [-4, 43, -37], [4, 58, -28], (draw) => {
    draw.rod(
      [
        [0, 55.0, -29.2, 2.6],
        [0, 50.5, -33.5, 2.5],
        [0, 45.0, -35.2, 2.3],
      ],
      (x, y) => ((Math.round(y) % 2 === 0) ? PAL.copperMain : PAL.brassMain),
    );
  });

  part('tail_1', 'tail_0', [0, 45.0, -35.2], [-4, 33, -40], [4, 47, -33], (draw) => {
    draw.rod(
      [
        [0, 45.0, -35.2, 2.3],
        [0, 39.5, -36.5, 2.2],
        [0, 34.5, -37.2, 2.0],
      ],
      (x, y) => ((Math.round(y) % 2 === 0) ? PAL.brassMain : PAL.copperBright),
    );
  });

  part('tail_2', 'tail_1', [0, 34.5, -37.2], [-4, 23, -41], [4, 36, -34], (draw) => {
    draw.rod(
      [
        [0, 34.5, -37.2, 2.0],
        [0, 29.5, -38.0, 2.2],
        [0, 25.0, -38.4, 1.5],
      ],
      (x, y) => (y <= 28 ? PAL.brassBright : PAL.copperDark),
    );
  });

  // 10. FOUR ARTICULATED EQUINE LEGS WITH COPPER-BANDED IRON HOOVES FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 8.0 : 8.4);
      const lz = front ? 18.5 : -21.5;
      const kneeZ = front ? lz - 0.5 : lz - 4.2;
      const fetlockZ = front ? lz + 0.5 : lz - 1.5;

      const uLo = [Math.floor(Math.min(lx - 5, s * 4)), 22, Math.floor(kneeZ - 4)];
      const uHi = [Math.ceil(Math.max(lx + 5, s * 4)), 52, Math.ceil(lz + 5)];
      part(`leg_${tag}_upper`, 'torso', [lx, 46, lz], uLo, uHi, (draw) => {
        draw.rod(
          [
            [s * 4.5, 48.0, lz, 4.4],
            [lx, 47.5, lz, front ? 3.8 : 4.4],
            [lx, 36.0, (lz + kneeZ) * 0.5, front ? 3.1 : 3.5],
            [lx, 24.5, kneeZ, 2.6],
          ],
          (x, y) => (y <= 27 ? PAL.brassMain : PAL.copperMain),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 24.5, kneeZ], [Math.floor(lx - 4), 6, Math.floor(kneeZ - 3)], [Math.ceil(lx + 4), 27, Math.ceil(fetlockZ + 4)], (draw) => {
        draw.rod(
          [
            [lx, 24.5, kneeZ, 2.4],
            [lx, 15.5, (kneeZ + fetlockZ) * 0.5, 2.0],
            [lx, 7.5, fetlockZ, 2.1],
          ],
          (x, y) => (y >= 22 || y <= 9 ? PAL.brassMain : PAL.steelDark),
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 7.5, fetlockZ], [Math.floor(lx - 4), 0, Math.floor(fetlockZ - 4)], [Math.ceil(lx + 4), 10, Math.ceil(fetlockZ + 5)], (draw) => {
        const hx = Math.round(lx);
        const hz = Math.round(fetlockZ);
        fillBox(draw, hx - 2, 5, hz - 2, hx + 2, 9, hz + 2, PAL.copperBright);
        fillBox(draw, hx - 2, 4, hz - 2, hx + 2, 4, hz + 3, PAL.brassBright);
        fillBox(draw, hx - 2, 1, hz - 2, hx + 2, 3, hz + 3, PAL.hoofIron);
        fillBox(draw, hx - 2, 0, hz - 2, hx + 2, 0, hz + 3, PAL.steelMid);
      });
    }
  }

  const handle = kernel.complete();

  // Skill 13 special material channels: forged metal armor/gears/braids + warm amber core glow + matte leather saddle
  const metallicJoints = [
    'torso',
    'gear_L',
    'gear_R',
    'neck_0',
    'head',
    'jaw',
    'ear_L',
    'ear_R',
    'tail_0',
    'tail_1',
    'tail_2',
    'leg_FL_upper',
    'leg_FL_lower',
    'leg_FL_foot',
    'leg_FR_upper',
    'leg_FR_lower',
    'leg_FR_foot',
    'leg_BL_upper',
    'leg_BL_lower',
    'leg_BL_foot',
    'leg_BR_upper',
    'leg_BR_lower',
    'leg_BR_foot',
  ];
  for (const name of metallicJoints) {
    applyMaterialChannel(handle.joints[name], 'metallic_forged');
  }
  applyMaterialChannel(handle.joints.core_vents, 'emissive_rune');
  applyMaterialChannel(handle.joints.saddle, 'matte_voxel');

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildCopperplateGearSteedRig(ASSET_ID, ctx);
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

const STEED_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '铜甲机巧驹',
  nameEn: 'Copperplate Gear Steed',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildCopperplateGearSteedRig(ASSET_ID, {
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
  name: '铜甲机巧驹',
  nameEn: 'Copperplate Gear Steed',
  lore: '铜砧工坊秘藏的紫铜黄铜铆接机巧坐骑，肩侧与腹肋嵌有咬合黄铜齿轮及暖琥珀能量透缝，披覆镶铜软革骑鞍与金属编织鬃尾，铜箍铁蹄日行千里不知疲倦。',
  category: 'mount',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'commonwealth_copperanvil',
  tags: Object.freeze(['mount', 'companion', 'rare_morph', 'clockwork', 'steed', 'copperplate', 'gear']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 74,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'emissive_rune']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.28,
    saddleOffset: Object.freeze([0, 1.22, -0.05]),
    habitatMedium: 'terrestrial',
    dietType: 'clockwork_fuel',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'copperplate_gear_steed',
    animateStates: AVAILABLE_ACTIONS,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: STEED_ARCHETYPE_INSTANCE,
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
