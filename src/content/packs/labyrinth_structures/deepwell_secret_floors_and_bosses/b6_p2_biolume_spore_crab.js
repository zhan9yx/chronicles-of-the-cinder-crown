/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_biolume_spore_crab.js
 * S5 Phase 2 (Wave P2F49 / Seat neon02) standalone V3.2 deepwell secret-floor monster module:
 * `c9_dws_mon_biolume_spore_crab` (pack_c9_deepwell_secret_floors_and_bosses).
 *
 * Biolume Spore-Cap Carapace Crab (large_beast subterranean symbiotic crustacean) V3.2 sculpt:
 * - Broad dark river-slate & mossy-teal carapace (`pelvis`, `torso`) woven with glowing
 *   emerald mycelium veins and crowned with a towering multi-tiered cluster of bioluminescent
 *   emerald-jade spore-cap mushrooms (fluted lime-white gills, speckled dome caps, silt-tan stalks).
 * - Armored crab rostrum (`head`) with twin stalked bioluminescent eyes and articulated
 *   crustacean maxilliped mandibles (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Asymmetric luminous chelipeds grounded in lore: an oversized bioluminescent right crusher
 *   claw (`arm_R_upper` -> `claw_R` -> hinged `pincer_R`) laced with glowing mycelium, paired
 *   with an agile serrated left ripper claw (`arm_L_upper` -> `claw_L` -> hinged `pincer_L`).
 * - Full 8-legged decapod walking array (4 primary `motionFit` legs `FL/FR/BL/BR` + 2 pairs of
 *   mid-carapace crab legs `M1L/M1R`, `M2L/M2R`), all tarsal tips grounded flush at `y = 0`.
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
      eyeGlowHex: "#74f0ff",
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
        -0.228,
        0.2356,
        0.152
      ],
      "max": [
        -0.152,
        0.3116,
        0.228
      ]
    },
    "center": [
      -0.19,
      0.2736,
      0.19
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.038,
    "pupilShape": "Compound",
    "irisHex": "#5cc828",
    "eyelidHex": "#334155",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5cc828",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.228,
        0.2356,
        0.152
      ],
      "max": [
        0.304,
        0.3116,
        0.228
      ]
    },
    "center": [
      0.266,
      0.2736,
      0.19
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.038,
    "pupilShape": "Compound",
    "irisHex": "#5cc828",
    "eyelidHex": "#334155",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5cc828",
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


export const ITEM_ID = 'c9_dws_mon_biolume_spore_crab';
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
export const VOXEL_SIZE_M = 0.038;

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
  'hit_flinch',
  'stagger',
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
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.58,
  moodTint: Object.freeze([0.64, 0.90, 0.21]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.266, 0.2356, 0.19], max: [-0.152, 0.3116, 0.266] }, center: [-0.209, 0.2736, 0.228], facing: [0, 0, 1], voxelSize: 0.038, pupilShape: 'Compound', irisHex: '#a3e635', eyelidHex: '#334155', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.19, 0.2356, 0.19], max: [0.304, 0.3116, 0.266] }, center: [0.247, 0.2736, 0.228], facing: [0, 0, 1], voxelSize: 0.038, pupilShape: 'Compound', irisHex: '#a3e635', eyelidHex: '#334155', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'crustacean_arachnid',
  idle: 'forage',
  strideHz: 1.42,
  tailLag: 0.45,
  sway: 0.11,
  lateral: 0.034,
  counter: 0.08,
  crestLag: 0.34,
  breathHz: 0.44,
  breath: 0.012,
  curiosity: 0.18,
  jawOpen: 0.50,
  windup: 0.40,
  strike: 0.16,
  recovery: 0.44,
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

const SPORE_CRAB_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.10, 0.12], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.16 }),
  torso: jointLimits('torso', false, { rx: [-0.10, 0.12], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.16 }),
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.26 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.56], ry: [-0.06, 0.06], rz: [-0.04, 0.04], bend: 0.56 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.66, 0.12], ry: [-0.52, 0.52], rz: [-0.38, 0.44], bend: 0.72 }),
  claw_L: jointLimits('claw_L', false, { rx: [-0.54, 0.10], ry: [-0.46, 0.46], rz: [-0.34, 0.34], bend: 0.60 }),
  pincer_L: jointLimits('pincer_L', false, { rx: [-0.72, 0.12], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.74 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.60, 0.12], ry: [-0.46, 0.46], rz: [-0.42, 0.36], bend: 0.66 }),
  claw_R: jointLimits('claw_R', false, { rx: [-0.50, 0.10], ry: [-0.42, 0.42], rz: [-0.32, 0.32], bend: 0.56 }),
  pincer_R: jointLimits('pincer_R', false, { rx: [-0.66, 0.12], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.68 }),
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
  leg_L2_upper: jointLimits('leg_L2_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.45, 0.45], bend: 0.55 }),
  leg_R2_upper: jointLimits('leg_R2_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.45, 0.45], bend: 0.55 }),
  leg_ML2_upper: jointLimits('leg_ML2_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.45, 0.45], bend: 0.55 }),
  leg_MR2_upper: jointLimits('leg_MR2_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.45, 0.45], bend: 0.55 }),
});

// MPAL_SPORE_CRAB exact palette from secretMonsterAndRelicSpecs.js.
const PAL = Object.freeze({
  SLATE_ABYSS: 0x1f2e2b,
  SLATE_DARK: 0x2e4540,
  SLATE_MID: 0x3f5e57,
  SLATE_LIGHT: 0x54786f,
  SILT_DARK: 0x69543c,
  SILT_MID: 0x876c4d,
  SILT_PALE: 0xa38560,
  SPORE_EMERALD: 0x47cc8a,
  SPORE_BRIGHT: 0x6ef2ad,
  SPORE_LIME: 0xb8ff78,
  SPORE_WHITE: 0xe8fff0,
  GUM: 0x69543c,
  PALATE: 0x2e4540,
  TONGUE: 0x47cc8a,
});

// Broad river-bed crustacean carapace profile (z = -17..25).
const SPORE_CRAB_PROFILE = axialProfile([
  [-17, 11.2, 5.0, 3.5],
  [-11, 12.2, 11.8, 5.8],
  [-3, 13.0, 15.8, 7.0],
  [5, 13.2, 16.4, 7.2],
  [12, 12.6, 14.4, 6.4],
  [17, 11.8, 10.6, 5.2],
  [21, 11.2, 6.8, 4.0],
  [24, 10.6, 3.6, 2.6],
  [25, 10.4, 1.9, 1.7],
]);

function shadeSporeCarapace(x, y, z) {
  const [cy, rx, ry] = SPORE_CRAB_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  if (ny < -0.42) {
    return PAL.SILT_DARK;
  }
  const mycelium = Math.sin(x * 0.50 + z * 0.42) * Math.cos(x * 0.30 - z * 0.50);
  if (ny > 0.25 && mycelium > 0.66) {
    return mycelium > 0.82 ? PAL.SPORE_BRIGHT : PAL.SPORE_EMERALD;
  }
  if (ny > 0.58) {
    return PAL.SLATE_DARK;
  }
  if (nx > 0.78 && ny > -0.10) {
    return PAL.SLATE_LIGHT;
  }
  return Math.floor(z + x) % 3 === 0 ? PAL.SLATE_MID : PAL.SLATE_DARK;
}

function drawSporeMushroom(draw, mx, my, mz, stemH, capR, leanX, leanZ) {
  // Curved silt-tan fungal stalk
  const topX = mx + leanX;
  const topY = my + stemH;
  const topZ = mz + leanZ;
  draw.rod(
    [
      [mx, my - 1.0, mz, Math.max(1.2, capR * 0.34)],
      [mx + leanX * 0.5, my + stemH * 0.55, mz + leanZ * 0.5, Math.max(1.0, capR * 0.26)],
      [topX, topY, topZ, Math.max(1.0, capR * 0.28)],
    ],
    (x, y) => (y > my + stemH * 0.65 ? PAL.SILT_PALE : PAL.SILT_MID)
  );

  // Broad glowing emerald-jade umbrella cap with luminous lime-white gills underneath
  const rInt = Math.ceil(capR);
  const capH = Math.max(2.6, capR * 0.58);
  for (let dx = -rInt; dx <= rInt; dx++) {
    for (let dz = -rInt; dz <= rInt; dz++) {
      const dist = Math.hypot(dx, dz);
      if (dist > capR) continue;
      const frac = dist / capR;
      const domeY = Math.round(topY + capH * Math.sqrt(Math.max(0, 1 - frac * frac)));
      const gillY = Math.round(topY - 0.3 + frac * 0.5);
      const ix = Math.round(topX + dx);
      const iz = Math.round(topZ + dz);
      // Glowing fluted spore gills on underside
      draw.point(ix, gillY, iz, frac > 0.68 ? PAL.SPORE_LIME : PAL.SPORE_WHITE);
      // Domed emerald cap surface with luminous white-lime spots
      for (let iy = gillY + 1; iy <= domeY; iy++) {
        const isSpot = Math.abs(Math.sin(dx * 1.3 + dz * 0.9)) > 0.90 && iy === domeY;
        const col = isSpot
          ? PAL.SPORE_WHITE
          : frac > 0.78
            ? PAL.SPORE_LIME
            : iy >= domeY - 1
              ? PAL.SPORE_BRIGHT
              : PAL.SPORE_EMERALD;
        draw.point(ix, iy, iz, col);
      }
    }
  }
}

function drawArmUpper(draw, shoulder, elbow, side, scale) {
  const mid = [
    (shoulder[0] + elbow[0]) * 0.5 + side * 1.4,
    (shoulder[1] + elbow[1]) * 0.5 - 0.5,
    (shoulder[2] + elbow[2]) * 0.5 - 0.5,
  ];
  draw.rod(
    [
      [shoulder[0], shoulder[1], shoulder[2], 3.2 * scale],
      [mid[0], mid[1], mid[2], 2.8 * scale],
      [elbow[0], elbow[1], elbow[2], 3.2 * scale],
    ],
    PAL.SLATE_DARK
  );
  // Glowing mycelium joint collar
  draw.rod(
    [
      [elbow[0] - side * 0.7, elbow[1] + 0.5, elbow[2] - 0.7, 2.0 * scale],
      [elbow[0] + side * 0.7, elbow[1] + 0.5, elbow[2] + 0.7, 1.8 * scale],
    ],
    PAL.SPORE_EMERALD
  );
}

function drawChelipedPalm(draw, pivot, side, isLumenCrusher) {
  // Asymmetric crusher claw: right claw is the massive luminous spore-veined crusher per lore
  const sc = isLumenCrusher ? 1.24 : 0.92;
  const px = pivot[0];
  const py = pivot[1];
  const pz = pivot[2];

  draw.rod(
    [
      [px, py, pz, 3.8 * sc],
      [px - side * 1.6 * sc, py + 0.4, pz + 4.8 * sc, 5.2 * sc],
      [px - side * 3.6 * sc, py + 0.2, pz + 9.6 * sc, 4.4 * sc],
    ],
    (x, y, z) => {
      if (y < py - 2.2 * sc) return PAL.SILT_DARK;
      const vein = Math.sin(z * 0.55 + x * 0.45);
      if (isLumenCrusher) {
        if (vein > 0.58) return PAL.SPORE_LIME;
        if (vein > 0.15) return PAL.SPORE_BRIGHT;
        return PAL.SPORE_EMERALD;
      }
      return vein > 0.65 ? PAL.SPORE_EMERALD : PAL.SLATE_MID;
    }
  );
  // Fixed lower pincer jaw curving inward
  draw.rod(
    [
      [px - side * 3.6 * sc, py - 1.5 * sc, pz + 9.4 * sc, 2.6 * sc],
      [px - side * 6.5 * sc, py - 1.7 * sc, pz + 13.8 * sc, 2.0 * sc],
      [px - side * 9.4 * sc, py - 0.9 * sc, pz + 16.5 * sc, 1.15 * sc],
    ],
    isLumenCrusher ? PAL.SLATE_LIGHT : PAL.SLATE_DARK
  );
  // Luminous molar teeth along lower jaw rim
  for (let i = 0; i < 3; i++) {
    const t = (i + 1) / 4;
    const tx = Math.round(px - side * (3.6 + 5.8 * t) * sc);
    const ty = Math.round(py - 0.5 * sc);
    const tz = Math.round(pz + (9.6 + 6.9 * t) * sc);
    draw.point(tx, ty, tz, isLumenCrusher ? PAL.SPORE_WHITE : PAL.SPORE_LIME);
  }
  draw.point(Math.round(px - side * 3.5 * sc), Math.round(py + 2.1 * sc), Math.round(pz + 9.8 * sc), PAL.SPORE_WHITE);
}

function drawMovablePincer(draw, hinge, side, isLumenCrusher) {
  const sc = isLumenCrusher ? 1.24 : 0.92;
  const hx = hinge[0];
  const hy = hinge[1];
  const hz = hinge[2];
  draw.rod(
    [
      [hx, hy, hz, 2.3 * sc],
      [hx - side * 3.0 * sc, hy + 1.3 * sc, hz + 3.6 * sc, 1.9 * sc],
      [hx - side * 5.8 * sc, hy - 0.2 * sc, hz + 6.5 * sc, 1.25 * sc],
      [hx - side * 6.8 * sc, hy - 1.5 * sc, hz + 7.4 * sc, 0.78 * sc],
    ],
    (x, y) => (isLumenCrusher ? (y > hy + 0.6 * sc ? PAL.SPORE_BRIGHT : PAL.SPORE_LIME) : PAL.SLATE_LIGHT)
  );
  draw.point(
    Math.round(hx - side * 7.0 * sc),
    Math.round(hy - 1.7 * sc),
    Math.round(hz + 7.6 * sc),
    PAL.SPORE_WHITE
  );
}

function drawCrabLegUpper(draw, hip, knee) {
  draw.rod(
    [
      [hip[0], hip[1], hip[2], 2.4],
      [(hip[0] + knee[0]) * 0.5, (hip[1] + knee[1]) * 0.5 + 1.2, (hip[2] + knee[2]) * 0.5, 2.1],
      [knee[0], knee[1], knee[2], 1.9],
    ],
    PAL.SLATE_DARK
  );
  draw.point(Math.round(knee[0]), Math.round(knee[1] + 1.8), Math.round(knee[2]), PAL.SPORE_EMERALD);
}

function drawCrabLegLower(draw, knee, ankle) {
  draw.rod(
    [
      [knee[0], knee[1], knee[2], 1.8],
      [(knee[0] + ankle[0]) * 0.5, (knee[1] + ankle[1]) * 0.5, (knee[2] + ankle[2]) * 0.5, 1.5],
      [ankle[0], ankle[1], ankle[2], 1.35],
    ],
    PAL.SLATE_MID
  );
}

function drawCrabTarsus(draw, ankle, side) {
  const ax = ankle[0];
  const az = ankle[2];
  draw.rod(
    [
      [ax, 4.0, az, 1.3],
      [ax + side * 1.0, 2.0, az, 1.0],
      [ax + side * 1.6, 0.6, az, 0.68],
    ],
    PAL.SLATE_ABYSS
  );
  draw.point(Math.round(ax + side * 1.6), 0, Math.round(az), PAL.SLATE_ABYSS);
}

function drawMidCrabLeg(draw, hip, knee, foot, side) {
  drawCrabLegUpper(draw, hip, knee);
  drawCrabLegLower(draw, knee, [foot[0] - side * 1.4, 4.0, foot[2]]);
  drawCrabTarsus(draw, [foot[0] - side * 1.4, 4.0, foot[2]], side);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 10.4, 17];
  const mouth = oralSculpt(SPORE_CRAB_PROFILE, {
    hinge,
    lip: (z) => 10.6 - Math.max(0, z - 17) * 0.08,
    tip: 24.5,
    baleen: false,
    skin: shadeSporeCarapace,
    gum: PAL.GUM,
    palate: PAL.PALATE,
    tongue: PAL.TONGUE,
  });

  const plugTorso = loftSocketPlug(SPORE_CRAB_PROFILE, 0, -1, 0.30, 3);
  const plugHead = loftSocketPlug(SPORE_CRAB_PROFILE, 16, -1, 0.34, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 18, tip: 25 },
    limits: SPORE_CRAB_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return model.bone(name, parent, pivot);
      return model.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'scale',
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // --- SYMBIOTIC SPORE-CAP CARAPACE (pelvis -> torso) ---
  part('pelvis', 'root', [0, 12, -8], [-19, 4, -20], [19, 34, 3], (draw) => {
    draw.loft(SPORE_CRAB_PROFILE, -17, 0, shadeSporeCarapace);
    // Rear cluster of glowing bioluminescent spore-cap mushrooms
    drawSporeMushroom(draw, 0, 18.6, -6.5, 7.0, 6.2, 0.0, -1.5);
    drawSporeMushroom(draw, 7.6, 17.2, -7.5, 5.2, 4.4, 1.8, -1.2);
    drawSporeMushroom(draw, -7.4, 17.0, -6.5, 4.8, 4.2, -1.6, -1.0);
  });

  part('torso', 'pelvis', [0, 13, 0], [-20, 4, -4], [20, 38, 19], (draw) => {
    plugTorso.draw(draw.loft, PAL.SLATE_ABYSS);
    draw.loft(SPORE_CRAB_PROFILE, 0, 16, shadeSporeCarapace);
    // Towering central bioluminescent king spore-cap + twin flanking shelf caps
    drawSporeMushroom(draw, 0, 19.6, 4.0, 9.2, 7.6, 0.5, 0.5);
    drawSporeMushroom(draw, 9.2, 17.8, 5.5, 5.6, 4.8, 2.2, 0.8);
    drawSporeMushroom(draw, -9.0, 17.6, 6.5, 6.0, 5.0, -2.0, 1.0);
  });

  // --- ARMORED CRAB ROSTRUM, STALKED EYES & MAXILLIPED ORAL SCULPT (head, jaw) ---
  sculptMatBone(semRig, 'head', 'torso', [0, 11.8, 16], [-12, 6, 12], [12, 22, 27], (draw) => {
    plugHead.draw(draw.loft, PAL.SLATE_ABYSS);
    draw.loft(SPORE_CRAB_PROFILE, 16, 25, mouth.upper);
    mouth.dentition(draw, true);
    // Twin tall bioluminescent stalked crab eyes & frontal rostrum spikes
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 4.6, 14.8, 19.8, 1.1],
          [side * 5.8, 18.4, 21.4, 0.95],
        ],
        PAL.SLATE_MID
      );
      // Option B stalked bioluminescent compound crab eyes aligned to single 2x2x2 LOD1 bins (L:[-6,-5], R:[6,7], y:[18,19], z:[20,21])
      const exLo = side < 0 ? -6 : 6;
      const exHi = side < 0 ? -5 : 7;
      for (let ey = 18; ey <= 21; ey++) {
        for (let ex = exLo - 1; ex <= exHi + 1; ex++) {
          for (let ez = 20; ez <= 23; ez++) draw.clear(ex, ey, ez);
        }
      }
      for (let ey = 18; ey <= 19; ey++) {
        for (let ex = exLo; ex <= exHi; ex++) {
          draw.point(ex, ey, 19, PAL.SLATE_ABYSS, 'eyelid_skin');
          const isGlint = ey === 19 && ex === (side < 0 ? -5 : 6);
          const col = isGlint ? PAL.SPORE_WHITE : 0x5cc828;
          draw.point(ex, ey, 20, col, 'eye_cornea');
          draw.point(ex, ey, 21, col, 'eye_cornea');
        }
        // Dark slate side rims enclosing stalked eye so dominant cornea normal points strictly +Z
        draw.point(exLo - 1, ey, 20, 0x334155, 'eyelid_skin');
        draw.point(exLo - 1, ey, 21, 0x334155, 'eyelid_skin');
        draw.point(exHi + 1, ey, 20, 0x334155, 'eyelid_skin');
        draw.point(exHi + 1, ey, 21, 0x334155, 'eyelid_skin');
      }
      for (let ex = exLo; ex <= exHi; ex++) {
        draw.point(ex, 20, 20, 0x334155, 'eyelid_skin');
        draw.point(ex, 20, 21, 0x334155, 'eyelid_skin');
        draw.point(ex, 21, 20, 0x334155, 'eyelid_skin');
        draw.point(ex, 21, 21, 0x334155, 'eyelid_skin');
      }
      draw.rod(
        [
          [side * 2.3, 13.4, 22.0, 1.0],
          [side * 2.7, 14.2, 25.2, 0.52],
        ],
        PAL.SLATE_LIGHT
      );
    }
    for (let z = 17; z <= 18; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 8; y <= 13; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 20; z <= 22; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = 11 + (ax === 0 ? 4 : ax === 1 ? 2 : 0);
        for (let y = 6; y < yRoof; y++) draw.clear(x, y, z);
        draw.point(x, yRoof, z, PAL.PALATE);
      }
    }
    for (let z = 21; z <= 25; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 9; y <= 11; y++) draw.clear(x, y, z);
      }
    }
  });

  sculptMatBone(semRig, 'jaw', 'head', hinge, [-7, 6, 16], [7, 13, 26], (draw) => {
    draw.loft(SPORE_CRAB_PROFILE, 17, 25, mouth.lower);
    mouth.dentition(draw, false);
    for (let z = 20; z <= 22; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = 11 - (ax === 0 ? 4 : ax === 1 ? 2 : 0);
        for (let y = 7; y <= 13; y++) draw.clear(x, y, z);
        for (let y = 6; y <= yTop; y++) draw.point(x, y, z, PAL.TONGUE);
      }
    }
  });

  // --- ASYMMETRIC LUMINOUS CHELIPEDS (Oversized Luminous Right Crusher + Agile Left Ripper) ---
  // Left: Agile Serrated Ripper-Claw (scale 0.92)
  const lShoulder = [13.2, 11.0, 12.2];
  const lElbow = [19.4, 10.4, 20.0];
  const lHinge = [19.4 - 3.5 * 0.92, 10.4 + 2.1 * 0.92, 20.0 + 9.8 * 0.92];
  part('arm_L_upper', 'torso', lShoulder, [9, 4, 8], [25, 18, 25], (draw) => {
    drawArmUpper(draw, lShoulder, lElbow, 1, 0.94);
  });
  part('claw_L', 'arm_L_upper', lElbow, [4, 3, 15], [25, 20, 40], (draw) => {
    drawChelipedPalm(draw, lElbow, 1, false);
  });
  part('pincer_L', 'claw_L', lHinge, [4, 6, 25], [21, 21, 41], (draw) => {
    drawMovablePincer(draw, lHinge, 1, false);
  });

  // Right: Massive Bioluminescent Spore-Veined Crusher-Claw (scale 1.24, matching relic lore)
  const rShoulder = [-13.2, 11.0, 12.2];
  const rElbow = [-21.0, 10.4, 20.6];
  const rHinge = [-21.0 + 3.5 * 1.24, 10.4 + 2.1 * 1.24, 20.6 + 9.8 * 1.24];
  part('arm_R_upper', 'torso', rShoulder, [-27, 4, 8], [-9, 18, 26], (draw) => {
    drawArmUpper(draw, rShoulder, rElbow, -1, 1.18);
  });
  part('claw_R', 'arm_R_upper', rElbow, [-28, 2, 15], [-4, 22, 45], (draw) => {
    drawChelipedPalm(draw, rElbow, -1, true);
  });
  part('pincer_R', 'claw_R', rHinge, [-24, 6, 28], [-2, 23, 46], (draw) => {
    drawMovablePincer(draw, rHinge, -1, true);
  });

  // --- FOUR PRIMARY MOTIONFIT CRAB WALKING LEGS (L1, R1, L3, R3) ---
  const primaryLegs = [
    { id: 'L1', parent: 'torso', side: 1, hip: [14.0, 10.2, 8.2], knee: [22.8, 14.4, 11.0], ankle: [26.0, 4, 12.5] },
    { id: 'R1', parent: 'torso', side: -1, hip: [-14.0, 10.2, 8.2], knee: [-22.8, 14.4, 11.0], ankle: [-26.0, 4, 12.5] },
    { id: 'L3', parent: 'pelvis', side: 1, hip: [12.6, 9.8, -9.5], knee: [21.6, 13.8, -13.0], ankle: [24.8, 4, -14.8] },
    { id: 'R3', parent: 'pelvis', side: -1, hip: [-12.6, 9.8, -9.5], knee: [-21.6, 13.8, -13.0], ankle: [-24.8, 4, -14.8] },
  ];

  for (const l of primaryLegs) {
    const xMin = Math.floor(Math.min(l.hip[0], l.knee[0], l.ankle[0]) - 5);
    const xMax = Math.ceil(Math.max(l.hip[0], l.knee[0], l.ankle[0]) + 5);
    const zMin = Math.floor(Math.min(l.hip[2], l.knee[2], l.ankle[2]) - 5);
    const zMax = Math.ceil(Math.max(l.hip[2], l.knee[2], l.ankle[2]) + 5);

    part(`leg_${l.id}_upper`, l.parent, l.hip, [xMin, 6, zMin], [xMax, 19, zMax], (draw) => {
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
    { name: 'leg_L2_upper', parent: 'torso', side: 1, hip: [15.0, 10.2, 2.2], knee: [24.0, 14.6, 3.0], foot: [28.2, 0, 3.5] },
    { name: 'leg_R2_upper', parent: 'torso', side: -1, hip: [-15.0, 10.2, 2.2], knee: [-24.0, 14.6, 3.0], foot: [-28.2, 0, 3.5] },
    { name: 'leg_ML2_upper', parent: 'pelvis', side: 1, hip: [14.2, 10.0, -3.8], knee: [23.2, 14.2, -5.0], foot: [27.4, 0, -5.8] },
    { name: 'leg_MR2_upper', parent: 'pelvis', side: -1, hip: [-14.2, 10.0, -3.8], knee: [-23.2, 14.2, -5.0], foot: [-27.4, 0, -5.8] },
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

  // Dynamic hinged pincer-snap, ground-safe cheliped guard & alternating crab scuttle overlay.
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

    if (j.pelvis && !isSleep) {
      if (j.pelvis.position && j.pelvis.pivotLocal) {
        j.pelvis.position.y = j.pelvis.pivotLocal.y + (isMoving ? Math.max(0, Math.sin(timeSec * (action === 'run' ? 9.5 : 5.8)) * 0.01) : 0);
      }
      j.pelvis.rotation.x = 0;
      j.pelvis.rotation.z = Math.max(-0.02, Math.min(0.02, j.pelvis.rotation.z));
    }
    if (j.torso && !isSleep) {
      j.torso.rotation.x = Math.max(-0.04, Math.min(0, j.torso.rotation.x));
    }

    if (isMoving) {
      const isFast = action === 'run' || action === 'attack_charge';
      const spd = isFast ? 9.5 : action === 'prowl' ? 4.2 : 5.8;
      const yawAmp = isFast ? 0.22 : 0.16;
      const liftAmp = isFast ? 0.18 : 0.12;
      const kneeAmp = isFast ? 0.34 : 0.22;
      const hipPitchAmp = isFast ? 0.30 : 0.18;
      for (const [tag, side, zSign, phOff] of [['L1', 1, -1, 0], ['R1', -1, -1, Math.PI], ['L3', 1, 1, Math.PI], ['R3', -1, 1, 0]]) {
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
        for (const k of [`leg_${tag}_upper`, `leg_${tag}_lower`, `paw_${tag}`]) {
          if (j[k]) {
            j[k].rotation.x = 0;
            j[k].rotation.y = 0;
            j[k].rotation.z = 0;
          }
        }
      }
    }

    if (isSleep) {
      j.pincer_L.rotation.x = 0.04;
      j.pincer_R.rotation.x = 0.04;
      if (j.arm_L_upper) j.arm_L_upper.rotation.x = -0.06;
      if (j.arm_R_upper) j.arm_R_upper.rotation.x = -0.06;
    } else if (isAttack) {
      j.pincer_L.rotation.x = -0.34 - 0.30 * Math.abs(Math.sin(timeSec * 8.0));
      j.pincer_R.rotation.x = -0.30 - 0.28 * Math.abs(Math.cos(timeSec * 7.2));
      j.arm_L_upper.rotation.x = -0.20 - 0.24 * Math.abs(Math.sin(timeSec * 5.4));
      j.arm_R_upper.rotation.x = -0.22 - 0.26 * Math.abs(Math.cos(timeSec * 4.8));
      if (j.claw_L) j.claw_L.rotation.x = -0.08 * Math.abs(Math.sin(timeSec * 5.4));
      if (j.claw_R) j.claw_R.rotation.x = -0.08 * Math.abs(Math.cos(timeSec * 4.8));
    } else {
      j.pincer_L.rotation.x = -0.10 - 0.08 * Math.sin(timeSec * 2.4);
      j.pincer_R.rotation.x = -0.12 - 0.08 * Math.cos(timeSec * 2.1);
      if (j.arm_L_upper) j.arm_L_upper.rotation.x = -0.16;
      if (j.arm_R_upper) j.arm_R_upper.rotation.x = -0.16;
      if (j.claw_L) j.claw_L.rotation.x = -0.06;
      if (j.claw_R) j.claw_R.rotation.x = -0.06;
    }

    if (j.leg_L2_upper && j.leg_R2_upper && j.leg_ML2_upper && j.leg_MR2_upper) {
      const amp = isMoving ? 0.16 : isAttack ? 0.08 : 0;
      const lift = isMoving ? 0.12 : 0;
      const spd = action === 'run' || action === 'attack_charge' ? 9.5 : 5.8;
      const s1 = Math.cos(timeSec * spd) * amp;
      const s2 = Math.cos(timeSec * spd + Math.PI) * amp;
      const l1 = Math.max(0, Math.sin(timeSec * spd)) * lift;
      const l2 = Math.max(0, Math.sin(timeSec * spd + Math.PI)) * lift;
      j.leg_L2_upper.rotation.x = 0; j.leg_L2_upper.rotation.y = s1; j.leg_L2_upper.rotation.z = l1;
      j.leg_R2_upper.rotation.x = 0; j.leg_R2_upper.rotation.y = -s2; j.leg_R2_upper.rotation.z = -l2;
      j.leg_ML2_upper.rotation.x = 0; j.leg_ML2_upper.rotation.y = s2; j.leg_ML2_upper.rotation.z = l2;
      j.leg_MR2_upper.rotation.x = 0; j.leg_MR2_upper.rotation.y = -s1; j.leg_MR2_upper.rotation.z = -l1;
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

export class BiolumeSporeCrabAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '荧光孢伞巨蟹',
      nameEn: 'Biolume Spore-Cap Carapace Crab',
      lore: '共生着大片夜光伞菌的暗河浅滩巨蟹，挥动不对称翠光重螯砸击岩面时会抖落致幻孢粉迷乱视线。',
      ecosystemBiome: 'subterranean_river_shallows',
      threatTier: 'B',
      rigCategory: 'crustacean_shell',
      sizeTier: 'large_beast',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'symbiotic_colonial',
      trophicTier: 3,
      circadianHabit: 'subterranean_aseasonal',
      weaknessTag: 'fire_bludgeoning',
      rarityTier: 3,
      climateTags: ['subterranean', 'bioluminescent_mire'],
      tags: ['labyrinth_structures', 'c9_secret_monster', 'spore_crab', 'symbiotic_shell'],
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
  return new BiolumeSporeCrabAsset();
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '荧光孢伞巨蟹',
  nameEn: 'Biolume Spore-Cap Carapace Crab',
  domain: 'labyrinth_structures',
  ecosystemBiome: 'subterranean_river_shallows',
  threatTier: 'B',
  rigCategory: 'crustacean_shell',
  sizeTier: 'large_beast',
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
