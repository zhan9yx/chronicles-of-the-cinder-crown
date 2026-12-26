/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_rediron_moltencrab.js
 * S5 Phase 2 (Wave P2F47 / Seat neon02) standalone V3.2 colossal endgame crustacean module:
 * `c8_end_rediron_moltencrab` (pack_c8_mh_subspecies_and_endgame_gear).
 *
 * Rediron Molten-Shell Crab (S-tier colossal_megafauna hydrothermal decapod) V3.2 sculpt:
 * - Massive forged red-iron fortress carapace (`pelvis`, `torso`) with glowing hydrothermal
 *   magma chimney vents, slag-obsidian ventral plates, and incandescent orange-gold magma seams.
 * - Armored crab rostrum (`head`) with stalked glowing magma eyes and serrated arthropod
 *   maxilliped mandibles (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Asymmetric giant molten-iron chelipeds: an oversized left hammer-crusher claw
 *   (`arm_L_upper` -> `claw_L` -> articulated hinged `pincer_L`) and a jagged right ripper claw
 *   (`arm_R_upper` -> `claw_R` -> articulated hinged `pincer_R`) with glowing magma hinges.
 * - Full 8-legged decapod walking array: 4 primary `motionFit` legs (`FL/FR/BL/BR`) plus
 *   2 pairs of mid-carapace articulated crab legs (`M1L/M1R`, `M2L/M2R`), all dark-obsidian
 *   tarsal tips planted strictly flush at `y = 0`.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD (`LOD0` / `LOD1`),
 *   and dynamic pincer-snap + crab-scuttle animation overlay.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.5,
      eyeGlowHex: "#ffae42",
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
        -0.308,
        0.264,
        0.264
      ],
      "max": [
        -0.176,
        0.352,
        0.308
      ]
    },
    "center": [
      -0.242,
      0.308,
      0.286
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.044,
    "pupilShape": "Compound",
    "irisHex": "#f59e0b",
    "eyelidHex": "#3f2e2b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.22,
        0.264,
        0.264
      ],
      "max": [
        0.352,
        0.352,
        0.308
      ]
    },
    "center": [
      0.286,
      0.308,
      0.286
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.044,
    "pupilShape": "Compound",
    "irisHex": "#f59e0b",
    "eyelidHex": "#3f2e2b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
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


export const ITEM_ID = 'c8_end_rediron_moltencrab';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE_M = 0.044;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'swim',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'attack_charge',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw, defaultMat = 'forged_metal') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      g.set(rx, ry, rz, color, resolveMat(mat));
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
    };
    const rod = (nodes, color, mat) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, material: resolveMat(mat), stepsPerSeg: 44 },
    );
    function loft(profile, start, end, shade, mat) {
      const m = resolveMat(mat);
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color, m);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.56,
  moodTint: Object.freeze([0.99, 0.72, 0.16]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.308, 0.264, 0.264], max: [-0.176, 0.352, 0.308] }, center: [-0.242, 0.308, 0.286], facing: [0, 0, 1], voxelSize: 0.044, pupilShape: 'Compound', irisHex: '#f59e0b', eyelidHex: '#3f2e2b', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.22, 0.264, 0.264], max: [0.352, 0.352, 0.308] }, center: [0.286, 0.308, 0.286], facing: [0, 0, 1], voxelSize: 0.044, pupilShape: 'Compound', irisHex: '#f59e0b', eyelidHex: '#3f2e2b', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.32,
  tailLag: 0.45,
  sway: 0.10,
  lateral: 0.036,
  counter: 0.08,
  crestLag: 0.30,
  breathHz: 0.38,
  breath: 0.012,
  curiosity: 0.14,
  jawOpen: 0.52,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.48,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Crustacean tarsal claw contacts: ankle pivots at y = 4 voxels, tarsal tips flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower', 'paw_L1']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower', 'paw_R1']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower', 'paw_L3']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower', 'paw_R3']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const CRAB_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.10, 0.12], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.16 }),
  torso: jointLimits('torso', false, { rx: [-0.10, 0.12], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.16 }),
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.24 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.58], ry: [-0.06, 0.06], rz: [-0.04, 0.04], bend: 0.58 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.62, 0.12], ry: [-0.48, 0.48], rz: [-0.36, 0.42], bend: 0.68 }),
  claw_L: jointLimits('claw_L', false, { rx: [-0.52, 0.10], ry: [-0.44, 0.44], rz: [-0.32, 0.32], bend: 0.58 }),
  pincer_L: jointLimits('pincer_L', false, { rx: [-0.68, 0.12], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.70 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.66, 0.12], ry: [-0.52, 0.52], rz: [-0.42, 0.36], bend: 0.72 }),
  claw_R: jointLimits('claw_R', false, { rx: [-0.56, 0.10], ry: [-0.48, 0.48], rz: [-0.34, 0.34], bend: 0.62 }),
  pincer_R: jointLimits('pincer_R', false, { rx: [-0.72, 0.12], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.74 }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.45, 0.45], ry: [-0.36, 0.36], rz: [-0.38, 0.42], bend: 0.55 }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24], bend: 0.70 }),
  paw_L1: jointLimits('paw_L1', false, { rx: [-0.42, 0.42], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.46 }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.45, 0.45], ry: [-0.36, 0.36], rz: [-0.42, 0.38], bend: 0.55 }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24], bend: 0.70 }),
  paw_R1: jointLimits('paw_R1', false, { rx: [-0.42, 0.42], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.46 }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.45, 0.45], ry: [-0.36, 0.36], rz: [-0.38, 0.42], bend: 0.55 }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24], bend: 0.70 }),
  paw_L3: jointLimits('paw_L3', false, { rx: [-0.42, 0.42], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.46 }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.45, 0.45], ry: [-0.36, 0.36], rz: [-0.42, 0.38], bend: 0.55 }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24], bend: 0.70 }),
  paw_R3: jointLimits('paw_R3', false, { rx: [-0.42, 0.42], ry: [-0.22, 0.22], rz: [-0.20, 0.20], bend: 0.46 }),
  leg_L2_upper: jointLimits('leg_L2_upper', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.40, 0.40], bend: 0.55 }),
  leg_R2_upper: jointLimits('leg_R2_upper', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.40, 0.40], bend: 0.55 }),
  leg_ML2_upper: jointLimits('leg_ML2_upper', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.40, 0.40], bend: 0.55 }),
  leg_MR2_upper: jointLimits('leg_MR2_upper', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.40, 0.40], bend: 0.55 }),
});

// Hydrothermal red-iron & incandescent magma palette grounded in endgameMonsterSpecs.js.
const PAL = Object.freeze({
  SLAG_DARK: 0x18181b,
  SLAG_MID: 0x27272a,
  IRON_ABYSS: 0x450a0a,
  IRON_DARK: 0x7f1d1d,
  IRON_MID: 0x991b1b,
  IRON_BRIGHT: 0xb91c1c,
  IRON_REDHOT: 0xdc2626,
  MAGMA_ORANGE: 0xea580c,
  MAGMA_GLOW: 0xf97316,
  MAGMA_GOLD: 0xfacc15,
  MAGMA_WHITE: 0xfef08a,
  GUM: 0x7c2d12,
  PALATE: 0x450a0a,
  TONGUE: 0xea580c,
});

// Broad elliptical volcanic fortress crab carapace profile (z = -18..26).
const CRAB_PROFILE = axialProfile([
  [-18, 11.4, 5.2, 3.6],
  [-12, 12.6, 12.2, 6.2],
  [-4, 13.4, 16.4, 7.6],
  [4, 13.6, 17.2, 7.8],
  [11, 13.0, 15.2, 6.8],
  [16, 12.2, 11.2, 5.4],
  [21, 11.4, 7.2, 4.2],
  [25, 10.8, 3.8, 2.8],
  [26, 10.6, 2.0, 1.8],
]);

function shadeRedIronCarapace(x, y, z) {
  const [cy, rx, ry] = CRAB_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  if (ny < -0.42) {
    return PAL.SLAG_MID;
  }
  const crack = Math.sin(x * 0.45 + z * 0.35) * Math.cos(x * 0.25 - z * 0.55);
  if (ny > 0.35 && crack > 0.68) {
    return crack > 0.84 ? PAL.MAGMA_GOLD : PAL.MAGMA_ORANGE;
  }
  if (ny > 0.62) {
    return PAL.IRON_DARK;
  }
  if (nx > 0.78 && ny > -0.10) {
    return PAL.IRON_REDHOT;
  }
  return Math.floor(z + x) % 3 === 0 ? PAL.IRON_MID : PAL.IRON_BRIGHT;
}

function drawHydrothermalVent(draw, vx, vy, vz, height, radius) {
  // Volcanic basalt chimney stack with incandescent magma core glowing at the rim
  draw.rod(
    [
      [vx, vy - 0.8, vz, radius],
      [vx, vy + height * 0.55, vz - 0.5, radius * 0.82],
      [vx, vy + height, vz - 1.0, radius * 0.65],
    ],
    (x, y, z) => (y > vy + height * 0.70 ? PAL.MAGMA_ORANGE : PAL.SLAG_MID)
  );
  // Incandescent vent crater glow
  draw.point(Math.round(vx), Math.round(vy + height + 0.6), Math.round(vz - 1.0), PAL.MAGMA_WHITE);
  draw.point(Math.round(vx + 1), Math.round(vy + height), Math.round(vz - 1.0), PAL.MAGMA_GOLD);
  draw.point(Math.round(vx - 1), Math.round(vy + height), Math.round(vz - 1.0), PAL.MAGMA_GOLD);
}

function drawArmUpper(draw, shoulder, elbow, side, scale) {
  const mid = [
    (shoulder[0] + elbow[0]) * 0.5 + side * 1.4,
    (shoulder[1] + elbow[1]) * 0.5 - 0.6,
    (shoulder[2] + elbow[2]) * 0.5 - 0.6,
  ];
  draw.rod(
    [
      [shoulder[0], shoulder[1], shoulder[2], 3.4 * scale],
      [mid[0], mid[1], mid[2], 3.0 * scale],
      [elbow[0], elbow[1], elbow[2], 3.4 * scale],
    ],
    PAL.IRON_DARK
  );
  // Glowing red-hot iron hinge collar at elbow
  draw.rod(
    [
      [elbow[0] - side * 0.8, elbow[1] + 0.5, elbow[2] - 0.8, 2.2 * scale],
      [elbow[0] + side * 0.8, elbow[1] + 0.5, elbow[2] + 0.8, 2.0 * scale],
    ],
    PAL.MAGMA_ORANGE
  );
}

function drawChelipedPalm(draw, pivot, side, isCrusher) {
  // Massive forged red-iron crab claw palm (propodus) + fixed lower crushing jaw
  const sc = isCrusher ? 1.24 : 0.94;
  const px = pivot[0];
  const py = pivot[1];
  const pz = pivot[2];

  // Heavy bulbous red-iron palm body
  draw.rod(
    [
      [px, py, pz, 4.0 * sc],
      [px - side * 1.6 * sc, py + 0.4, pz + 5.0 * sc, 5.4 * sc],
      [px - side * 3.8 * sc, py + 0.2, pz + 10.0 * sc, 4.6 * sc],
    ],
    (x, y, z) => {
      if (y < py - 2.2 * sc) return PAL.SLAG_MID;
      const glow = Math.sin(z * 0.5 + x * 0.4);
      if (glow > 0.72) return PAL.MAGMA_GLOW;
      return isCrusher ? PAL.IRON_REDHOT : PAL.IRON_BRIGHT;
    }
  );
  // Fixed lower pincer jaw curving inward
  draw.rod(
    [
      [px - side * 3.8 * sc, py - 1.6 * sc, pz + 9.8 * sc, 2.8 * sc],
      [px - side * 6.8 * sc, py - 1.8 * sc, pz + 14.2 * sc, 2.1 * sc],
      [px - side * 9.8 * sc, py - 1.0 * sc, pz + 17.0 * sc, 1.2 * sc],
    ],
    PAL.IRON_DARK
  );
  // Serrated crushing molar teeth along lower jaw rim
  for (let i = 0; i < 3; i++) {
    const t = (i + 1) / 4;
    const tx = Math.round(px - side * (3.8 + 6.0 * t) * sc);
    const ty = Math.round(py - 0.5 * sc);
    const tz = Math.round(pz + (10.0 + 7.0 * t) * sc);
    draw.point(tx, ty, tz, PAL.MAGMA_GOLD);
  }
  // Glowing molten hinge seam where the movable upper pincer mounts
  draw.point(Math.round(px - side * 3.6 * sc), Math.round(py + 2.2 * sc), Math.round(pz + 10.2 * sc), PAL.MAGMA_WHITE);
}

function drawMovablePincer(draw, hinge, side, isCrusher) {
  // Articulated upper dactyl (movable pincer blade) curving down to meet the fixed lower jaw
  const sc = isCrusher ? 1.24 : 0.94;
  const hx = hinge[0];
  const hy = hinge[1];
  const hz = hinge[2];
  draw.rod(
    [
      [hx, hy, hz, 2.4 * sc],
      [hx - side * 3.2 * sc, hy + 1.4 * sc, hz + 3.8 * sc, 2.0 * sc],
      [hx - side * 6.2 * sc, hy - 0.2 * sc, hz + 6.8 * sc, 1.3 * sc],
      [hx - side * 7.2 * sc, hy - 1.6 * sc, hz + 7.6 * sc, 0.8 * sc],
    ],
    (x, y) => (y > hy + 0.8 * sc ? PAL.IRON_REDHOT : PAL.MAGMA_ORANGE)
  );
  // Glowing white-hot cutting tip
  draw.point(
    Math.round(hx - side * 7.3 * sc),
    Math.round(hy - 1.8 * sc),
    Math.round(hz + 7.8 * sc),
    PAL.MAGMA_WHITE
  );
}

function drawCrabLegUpper(draw, hip, knee) {
  draw.rod(
    [
      [hip[0], hip[1], hip[2], 2.5],
      [(hip[0] + knee[0]) * 0.5, (hip[1] + knee[1]) * 0.5 + 1.2, (hip[2] + knee[2]) * 0.5, 2.2],
      [knee[0], knee[1], knee[2], 2.0],
    ],
    PAL.IRON_DARK
  );
  draw.point(Math.round(knee[0]), Math.round(knee[1] + 1.8), Math.round(knee[2]), PAL.MAGMA_ORANGE);
}

function drawCrabLegLower(draw, knee, ankle) {
  draw.rod(
    [
      [knee[0], knee[1], knee[2], 1.9],
      [(knee[0] + ankle[0]) * 0.5, (knee[1] + ankle[1]) * 0.5, (knee[2] + ankle[2]) * 0.5, 1.6],
      [ankle[0], ankle[1], ankle[2], 1.4],
    ],
    PAL.IRON_MID
  );
}

function drawCrabTarsus(draw, ankle, side) {
  // Ankle at y = 4; sharp dark-obsidian crab tarsal spike planted strictly flush at y = 0.
  const ax = ankle[0];
  const az = ankle[2];
  draw.rod(
    [
      [ax, 4.0, az, 1.35],
      [ax + side * 1.0, 2.0, az, 1.05],
      [ax + side * 1.6, 0.6, az, 0.70],
    ],
    PAL.SLAG_DARK
  );
  draw.point(Math.round(ax + side * 1.6), 0, Math.round(az), PAL.SLAG_DARK);
}

function drawMidCrabLeg(draw, hip, knee, foot, side) {
  drawCrabLegUpper(draw, hip, knee);
  drawCrabLegLower(draw, knee, [foot[0] - side * 1.4, 4.0, foot[2]]);
  drawCrabTarsus(draw, [foot[0] - side * 1.4, 4.0, foot[2]], side);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 11, 15];
  const mouth = oralSculpt(CRAB_PROFILE, {
    hinge,
    lip: (z) => 11.0 - Math.max(0, z - 15) * 0.06,
    tip: 26,
    baleen: false,
    skin: shadeRedIronCarapace,
    gum: PAL.GUM,
    palate: PAL.PALATE,
    tongue: PAL.TONGUE,
  });

  const plugTorso = loftSocketPlug(CRAB_PROFILE, 0, -1, 0.30, 3);
  const plugHead = loftSocketPlug(CRAB_PROFILE, 16, -1, 0.34, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: CRAB_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return model.bone(name, parent, pivot);
      const defaultMat = /^(arm_|claw_|pincer_)/.test(name)
        ? 'forged_metal'
        : /^(paw_|leg_)/.test(name)
          ? 'iron'
          : 'scale';
      return model.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : defaultMat,
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // --- VOLCANIC RED-IRON FORTRESS CARAPACE (pelvis -> torso) ---
  part('pelvis', 'root', [0, 12, -8], [-19, 4, -21], [19, 28, 3], (draw) => {
    draw.loft(CRAB_PROFILE, -18, 0, shadeRedIronCarapace);
    // Twin rear hydrothermal magma chimney vents
    drawHydrothermalVent(draw, 0, 19.6, -6.5, 6.2, 2.8);
    for (const side of [-1, 1]) {
      drawHydrothermalVent(draw, side * 8.2, 17.8, -8.0, 4.8, 2.2);
      // Rear jagged iron carapace armor spikes
      draw.rod(
        [
          [side * 12.0, 13.0, -10.5, 1.8],
          [side * 15.2, 14.2, -13.5, 0.9],
        ],
        PAL.IRON_DARK
      );
    }
  });

  part('torso', 'pelvis', [0, 13, 0], [-20, 4, -4], [20, 30, 19], (draw) => {
    plugTorso.draw(draw.loft, PAL.SLAG_DARK);
    draw.loft(CRAB_PROFILE, 0, 16, shadeRedIronCarapace);
    // Towering central volcanic magma vent + flanking iron heat-vents
    drawHydrothermalVent(draw, 0, 20.6, 4.5, 7.0, 3.2);
    for (const side of [-1, 1]) {
      drawHydrothermalVent(draw, side * 9.5, 18.6, 5.5, 5.2, 2.3);
      // Heavy lateral forged red-iron carapace flanges
      draw.rod(
        [
          [side * 15.8, 13.2, 3.0, 2.2],
          [side * 18.6, 14.5, 1.5, 1.1],
        ],
        PAL.IRON_REDHOT
      );
      draw.rod(
        [
          [side * 14.6, 13.0, 10.0, 2.0],
          [side * 17.2, 14.0, 11.2, 1.0],
        ],
        PAL.IRON_REDHOT
      );
    }
  });

  // --- ARMORED CRAB ROSTRUM & MAXILLIPED ORAL SCULPT (head, jaw) ---
  sculptMatBone(semRig, 'head', 'torso', [0, 12.0, 16], [-12, 6, 12], [12, 22, 28], (draw) => {
    plugHead.draw(draw.loft, PAL.SLAG_DARK);
    draw.loft(CRAB_PROFILE, 16, 26, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.PALATE || c === PAL.GUM) {
        return shadeRedIronCarapace(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition(draw, true);
    // Interior-only sealed throat bulkhead (z = 15..16) & enclosed vaulted palate (z = 22..23)
    for (let z = 15; z <= 16; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 9; y <= 13; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 8, z, PAL.SLAG_DARK);
      }
      for (const s of [-1, 1]) {
        for (let y = 9; y <= 13; y++) draw.point(s * 3, y, z, PAL.SLAG_DARK);
      }
    }
    for (let z = 22; z <= 23; z++) {
      for (let y = 6; y < 14; y++) draw.clear(0, y, z);
      draw.point(0, 14, z, mouth.meta.palate);
      draw.point(0, 15, z, PAL.IRON_DARK);
      for (const s of [-1, 1]) {
        for (let y = 6; y < 12; y++) draw.clear(s, y, z);
        for (let y = 12; y <= 14; y++) draw.point(s, y, z, PAL.IRON_DARK);
        for (let y = 6; y < 11; y++) draw.clear(s * 2, y, z);
        for (let y = 11; y <= 14; y++) draw.point(s * 2, y, z, PAL.IRON_DARK);
      }
    }
    draw.point(0, 14, 24, PAL.IRON_DARK);
    // Twin stalked glowing hydrothermal eyes & serrated brow horns
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 4.8, 15.0, 20.5, 1.2],
          [side * 6.0, 18.4, 22.0, 1.0],
        ],
        PAL.IRON_DARK
      );
      // Option B stalked glowing hydrothermal compound eyes + iron upper hood
      for (let ey = 18; ey <= 21; ey++) {
        for (let ex = 5; ex <= 7; ex++) {
          for (let ez = 22; ez <= 24; ez++) draw.clear(side * ex, ey, ez);
        }
      }
      for (let ey = 18; ey <= 19; ey++) {
        for (let ex = 5; ex <= 7; ex++) {
          draw.point(side * ex, ey, 21, PAL.SLAG_DARK);
          const isGlint = ey === 19 && ex === 6;
          const col = isGlint ? PAL.MAGMA_WHITE : PAL.MAGMA_GOLD;
          draw.point(side * ex, ey, 22, col, 'eye_cornea');
        }
      }
      for (let ex = 5; ex <= 7; ex++) {
        draw.point(side * ex, 20, 22, 0x3f2e2b, 'eyelid_skin');
        draw.point(side * ex, 20, 23, 0x3f2e2b, 'eyelid_skin');
        draw.point(side * ex, 21, 22, 0x3f2e2b, 'eyelid_skin');
        draw.point(side * ex, 21, 23, 0x3f2e2b, 'eyelid_skin');
      }
      // Frontal rostrum iron spikes
      draw.rod(
        [
          [side * 2.4, 13.6, 23.0, 1.1],
          [side * 2.8, 14.4, 26.2, 0.55],
        ],
        PAL.IRON_REDHOT
      );
    }
  });

  sculptMatBone(semRig, 'jaw', 'head', hinge, [-7, 6, 14], [7, 13, 27], (draw) => {
    draw.loft(CRAB_PROFILE, 15, 26, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.TONGUE || c === PAL.GUM) return shadeRedIronCarapace(x, y, z, v, u);
      return c;
    });
    mouth.dentition(draw, false);
    for (let z = 22; z <= 23; z++) {
      for (let y = 10; y <= 13; y++) draw.clear(0, y, z);
      draw.point(0, 8, z, PAL.SLAG_DARK);
      draw.point(0, 9, z, mouth.meta.tongue);
      for (const s of [-1, 1]) {
        for (let y = 10; y <= 13; y++) draw.clear(s, y, z);
        draw.point(s, 8, z, PAL.SLAG_DARK);
        draw.point(s, 9, z, PAL.SLAG_DARK);
        for (let y = 12; y <= 13; y++) draw.clear(s * 2, y, z);
        for (let y = 8; y <= 11; y++) draw.point(s * 2, y, z, PAL.SLAG_DARK);
      }
    }
    draw.point(0, 9, 24, PAL.SLAG_DARK);
  });

  // --- ASYMMETRIC GIANT MOLTEN-IRON CHELIPEDS WITH HINGED PINCERS ---
  // Left: Massive Crusher Hammer-Claw (scale 1.24)
  const lShoulder = [13.8, 11.2, 12.5];
  const lElbow = [21.5, 10.6, 21.0];
  const lHinge = [21.5 - 3.6 * 1.24, 10.6 + 2.2 * 1.24, 21.0 + 10.2 * 1.24];
  part('arm_L_upper', 'torso', lShoulder, [10, 4, 8], [27, 18, 26], (draw) => {
    drawArmUpper(draw, lShoulder, lElbow, 1, 1.18);
  });
  part('claw_L', 'arm_L_upper', lElbow, [4, 2, 16], [28, 22, 46], (draw) => {
    drawChelipedPalm(draw, lElbow, 1, true);
  });
  part('pincer_L', 'claw_L', lHinge, [2, 6, 29], [24, 23, 47], (draw) => {
    drawMovablePincer(draw, lHinge, 1, true);
  });

  // Right: Jagged Serrated Ripper-Claw (scale 0.94)
  const rShoulder = [-13.8, 11.2, 12.5];
  const rElbow = [-20.0, 10.6, 20.5];
  const rHinge = [-20.0 + 3.6 * 0.94, 10.6 + 2.2 * 0.94, 20.5 + 10.2 * 0.94];
  part('arm_R_upper', 'torso', rShoulder, [-26, 4, 8], [-10, 18, 25], (draw) => {
    drawArmUpper(draw, rShoulder, rElbow, -1, 0.95);
  });
  part('claw_R', 'arm_R_upper', rElbow, [-26, 3, 16], [-4, 20, 41], (draw) => {
    drawChelipedPalm(draw, rElbow, -1, false);
  });
  part('pincer_R', 'claw_R', rHinge, [-22, 6, 26], [-4, 21, 42], (draw) => {
    drawMovablePincer(draw, rHinge, -1, false);
  });

  // --- FOUR PRIMARY MOTIONFIT CRAB WALKING LEGS (L1, R1, L3, R3) ---
  const primaryLegs = [
    { id: 'L1', parent: 'torso', side: 1, hip: [14.5, 10.4, 8.5], knee: [23.5, 14.8, 11.5], ankle: [26.8, 4, 13.0] },
    { id: 'R1', parent: 'torso', side: -1, hip: [-14.5, 10.4, 8.5], knee: [-23.5, 14.8, 11.5], ankle: [-26.8, 4, 13.0] },
    { id: 'L3', parent: 'pelvis', side: 1, hip: [13.0, 10.0, -10.0], knee: [22.2, 14.2, -13.5], ankle: [25.5, 4, -15.5] },
    { id: 'R3', parent: 'pelvis', side: -1, hip: [-13.0, 10.0, -10.0], knee: [-22.2, 14.2, -13.5], ankle: [-25.5, 4, -15.5] },
  ];

  for (const l of primaryLegs) {
    const xMin = Math.floor(Math.min(l.hip[0], l.knee[0], l.ankle[0]) - 5);
    const xMax = Math.ceil(Math.max(l.hip[0], l.knee[0], l.ankle[0]) + 5);
    const zMin = Math.floor(Math.min(l.hip[2], l.knee[2], l.ankle[2]) - 5);
    const zMax = Math.ceil(Math.max(l.hip[2], l.knee[2], l.ankle[2]) + 5);

    part(`leg_${l.id}_upper`, l.parent, l.hip, [xMin, 6, zMin], [xMax, 20, zMax], (draw) => {
      drawCrabLegUpper(draw, l.hip, l.knee);
    });
    part(`leg_${l.id}_lower`, `leg_${l.id}_upper`, l.knee, [xMin, 2, zMin], [xMax, 18, zMax], (draw) => {
      drawCrabLegLower(draw, l.knee, l.ankle);
    });
    part(`paw_${l.id}`, `leg_${l.id}_lower`, l.ankle, [xMin, 0, zMin], [xMax, 7, zMax], (draw) => {
      drawCrabTarsus(draw, l.ankle, l.side);
    });
  }

  // --- TWO PAIRS OF MID-CARAPACE ARTICULATED CRAB LEGS (L2/R2, ML2/MR2) ---
  const midLegs = [
    { name: 'leg_L2_upper', parent: 'torso', side: 1, hip: [15.5, 10.4, 2.5], knee: [24.8, 15.0, 3.2], foot: [29.2, 0, 3.8] },
    { name: 'leg_R2_upper', parent: 'torso', side: -1, hip: [-15.5, 10.4, 2.5], knee: [-24.8, 15.0, 3.2], foot: [-29.2, 0, 3.8] },
    { name: 'leg_ML2_upper', parent: 'pelvis', side: 1, hip: [14.8, 10.2, -4.0], knee: [24.0, 14.6, -5.2], foot: [28.4, 0, -6.2] },
    { name: 'leg_MR2_upper', parent: 'pelvis', side: -1, hip: [-14.8, 10.2, -4.0], knee: [-24.0, 14.6, -5.2], foot: [-28.4, 0, -6.2] },
  ];

  for (const ml of midLegs) {
    const xMin = Math.floor(Math.min(ml.hip[0], ml.knee[0], ml.foot[0]) - 4);
    const xMax = Math.ceil(Math.max(ml.hip[0], ml.knee[0], ml.foot[0]) + 4);
    const zMin = Math.floor(Math.min(ml.hip[2], ml.knee[2], ml.foot[2]) - 4);
    const zMax = Math.ceil(Math.max(ml.hip[2], ml.knee[2], ml.foot[2]) + 4);
    part(ml.name, ml.parent, ml.hip, [xMin, 0, zMin], [xMax, 19, zMax], (draw) => {
      drawMidCrabLeg(draw, ml.hip, ml.knee, ml.foot, ml.side);
    });
  }

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  // Dynamic hinged pincer-snap, ground-safe cheliped guard, and alternating crab-scuttle overlay.
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    if (!j?.pincer_L || !j?.pincer_R) return;

    const isAttack =
      action === 'attack' ||
      action === 'attack_claw_l' ||
      action === 'attack_claw_r' ||
      action === 'attack_stomp' ||
      action === 'attack_charge' ||
      action === 'special' ||
      action === 'roar';
    const isMoving =
      action === 'walk' ||
      action === 'run' ||
      action === 'prowl' ||
      action === 'backstep' ||
      action === 'swim' ||
      action === 'attack_charge';
    const isSleep = action === 'sleep' || action === 'death';

    // Stabilize carapace pitch & vertical anchor so arched decapod legs never plunge underground.
    if (j.pelvis) {
      if (j.pelvis.position && j.pelvis.pivotLocal && !isSleep) {
        j.pelvis.position.y = j.pelvis.pivotLocal.y + (isMoving ? Math.max(0, Math.sin(timeSec * (action === 'run' ? 9.5 : 5.8)) * 0.012) : 0);
      }
      if (!isSleep) {
        j.pelvis.rotation.x = 0;
        j.pelvis.rotation.z = Math.max(-0.02, Math.min(0.02, j.pelvis.rotation.z));
      }
    }
    if (j.torso && !isSleep) {
      j.torso.rotation.x = Math.max(-0.05, Math.min(0, j.torso.rotation.x));
    }

    // Decapod alternating scuttle on primary & mid legs (strictly ground-safe, zero knee inversion)
    if (isMoving) {
      const isFast = action === 'run' || action === 'attack_charge';
      const spd = isFast ? 9.5 : action === 'prowl' ? 4.2 : 5.8;
      const yawAmp = isFast ? 0.24 : action === 'prowl' ? 0.14 : 0.18;
      const liftAmp = isFast ? 0.20 : 0.14;
      const kneeAmp = isFast ? 0.34 : 0.24;
      const hipPitchAmp = isFast ? 0.32 : 0.20;
      const stride = [
        ['L1', 1, -1, 0],
        ['R1', -1, -1, Math.PI],
        ['L3', 1, 1, Math.PI],
        ['R3', -1, 1, 0],
      ];
      for (const [tag, side, zSign, phOff] of stride) {
        const up = j[`leg_${tag}_upper`];
        const lo = j[`leg_${tag}_lower`];
        const pw = j[`paw_${tag}`];
        const ph = timeSec * spd + phOff;
        const swing = Math.max(0, Math.sin(ph));
        const sweep = Math.cos(ph);
        if (up) {
          up.rotation.x = zSign * hipPitchAmp * swing;
          up.rotation.y = side * yawAmp * sweep;
          up.rotation.z = side * liftAmp * swing;
        }
        if (lo) {
          lo.rotation.x = kneeAmp * swing;
          lo.rotation.y = 0;
          lo.rotation.z = -side * liftAmp * 0.45 * swing;
        }
        if (pw) {
          pw.rotation.x = 0;
          pw.rotation.y = 0;
          pw.rotation.z = -side * liftAmp * 0.35 * swing;
        }
      }
    } else if (!isSleep) {
      for (const tag of ['L1', 'R1', 'L3', 'R3']) {
        const up = j[`leg_${tag}_upper`];
        const lo = j[`leg_${tag}_lower`];
        const pw = j[`paw_${tag}`];
        if (up) {
          up.rotation.x = 0;
          up.rotation.y = 0;
          up.rotation.z = 0;
        }
        if (lo) {
          lo.rotation.x = 0;
          lo.rotation.y = 0;
          lo.rotation.z = 0;
        }
        if (pw) {
          pw.rotation.x = 0;
          pw.rotation.y = 0;
          pw.rotation.z = 0;
        }
      }
    }

    // Hinged pincer snapping & elevated guard poise (prevents heavy crusher claw from dipping below y = 0)
    if (isSleep) {
      j.pincer_L.rotation.x = 0.04;
      j.pincer_R.rotation.x = 0.04;
      if (j.arm_L_upper) j.arm_L_upper.rotation.x = -0.06;
      if (j.arm_R_upper) j.arm_R_upper.rotation.x = -0.06;
      if (j.claw_L) j.claw_L.rotation.x = 0;
      if (j.claw_R) j.claw_R.rotation.x = 0;
    } else if (isAttack) {
      j.pincer_L.rotation.x = -0.32 - 0.28 * Math.abs(Math.sin(timeSec * 7.5));
      j.pincer_R.rotation.x = -0.34 - 0.30 * Math.abs(Math.cos(timeSec * 8.2));
      j.arm_L_upper.rotation.x = -0.22 - 0.24 * Math.abs(Math.sin(timeSec * 5.2));
      j.arm_R_upper.rotation.x = -0.24 - 0.26 * Math.abs(Math.cos(timeSec * 5.2));
      if (j.claw_L) j.claw_L.rotation.x = -0.10 * Math.abs(Math.sin(timeSec * 5.2));
      if (j.claw_R) j.claw_R.rotation.x = -0.10 * Math.abs(Math.cos(timeSec * 5.2));
    } else {
      j.pincer_L.rotation.x = -0.10 - 0.08 * Math.sin(timeSec * 2.2);
      j.pincer_R.rotation.x = -0.12 - 0.08 * Math.cos(timeSec * 2.4);
      const sway = isMoving ? 0.08 * Math.sin(timeSec * (action === 'run' ? 9.5 : 5.8)) : 0.02 * Math.sin(timeSec * 2.0);
      if (j.arm_L_upper) j.arm_L_upper.rotation.x = -0.18 - Math.abs(sway);
      if (j.arm_R_upper) j.arm_R_upper.rotation.x = -0.18 - Math.abs(sway);
      if (j.claw_L) j.claw_L.rotation.x = -0.08;
      if (j.claw_R) j.claw_R.rotation.x = -0.08;
    }

    // Mid-carapace crab legs alternating scuttle (upward-safe lift, zero ground sink)
    if (j.leg_L2_upper && j.leg_R2_upper && j.leg_ML2_upper && j.leg_MR2_upper) {
      const amp = isMoving ? 0.20 : isAttack ? 0.08 : 0;
      const lift = isMoving ? 0.12 : 0;
      const spd = action === 'run' || action === 'attack_charge' ? 9.5 : 5.8;
      const s1 = Math.cos(timeSec * spd) * amp;
      const s2 = Math.cos(timeSec * spd + Math.PI) * amp;
      const l1 = Math.max(0, Math.sin(timeSec * spd)) * lift;
      const l2 = Math.max(0, Math.sin(timeSec * spd + Math.PI)) * lift;
      j.leg_L2_upper.rotation.x = 0;
      j.leg_L2_upper.rotation.y = s1;
      j.leg_L2_upper.rotation.z = l1;
      j.leg_R2_upper.rotation.x = 0;
      j.leg_R2_upper.rotation.y = -s2;
      j.leg_R2_upper.rotation.z = -l2;
      j.leg_ML2_upper.rotation.x = 0;
      j.leg_ML2_upper.rotation.y = s2;
      j.leg_ML2_upper.rotation.z = l2;
      j.leg_MR2_upper.rotation.x = 0;
      j.leg_MR2_upper.rotation.y = -s1;
      j.leg_MR2_upper.rotation.z = -l1;
    }
  };

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w8aOrig_build(opts = {}) {
  return buildVisual(opts);
}

export class RedironMoltencrabAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '赤铁熔甲蟹',
      nameEn: 'Rediron Molten-Shell Crab',
      lore: '栖居海底火山热泉口的变异巨蟹，甲壳吸饱赤铁矿浆通红发烫，水冰重锤连击铰链冷却脆化后可敲断巨蟹螯。',
      ecosystemBiome: 'hydrothermal_magma_vent',
      threatTier: 'S',
      rigCategory: 'arachnid',
      sizeTier: 'colossal_megafauna',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'lithovore',
      trophicTier: 5,
      circadianHabit: 'subterranean_aseasonal',
      weaknessTag: 'water_ice_bludgeoning',
      rarityTier: 4,
      climateTags: ['abyssal', 'volcanic_vent'],
      tags: ['monster', 'subspecies', 'endgame', 'rediron_moltencrab', 'molten_crustacean'],
      availableActions,
      motionProfile,
      motionFit,
      surfaceCraftTier: MASTER,
      contractVersion: CONTRACT_VERSION,
      canonicalUnits: CANONICAL_UNITS,
      canonicalCoordinates: CANONICAL_COORDINATES,
    });
  }

  buildVisual(opts = {}) {
    return buildVisual(opts);
  }
}

function _w8aOrig_createInstance() {
  return new RedironMoltencrabAsset();
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '赤铁熔甲蟹',
  nameEn: 'Rediron Molten-Shell Crab',
  domain: 'monsters',
  ecosystemBiome: 'hydrothermal_magma_vent',
  threatTier: 'S',
  rigCategory: 'arachnid',
  sizeTier: 'colossal_megafauna',
  voxelSizeMeters: VOXEL_SIZE_M,
  availableActions,
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  createInstance,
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
