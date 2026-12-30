/**
 * @file src/content/packs/pets/rare_color_morph_companions/b6_p2_goldcrest_dawn_finch.js
 * S5 Phase 2 (Wave P2F52 / Seat neon02) standalone V3.2 rare companion avian module:
 * `c9_pet_goldcrest_dawn_finch` (pack_c9_rare_color_morph_companions).
 *
 * Gold-Crested Dawn Finch (tiny_critter rare-morph songbird companion) V3.2 sculpt:
 * - Plump songbird torso (`spine_0..spine_2`, `neck`) with a vibrant crimson-coral breast,
 *   warm cream ventral plumage, and clear sky-blue dorsal mantle.
 * - Rounded songbird head (`head`) crowned with a radiant sunburst golden feather crest,
 *   glossy dark eyes with bright catchlights, and a conical seed-cracking finch beak (`jaw`)
 *   sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Full 4-segment articulated folding avian wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   patterned with distinct gold, tangerine-orange, and sky-blue tricolored wing bars.
 * - Slender perching avian legs (`leg_{L,R}_{upper,lower}`, `talon_{L,R}`) grounded flush at
 *   `y = 0`, featuring a tiny copper chime-bell ankle band wrapped around the right tarsus.
 * - Sleek 2-segment forked songbird tail (`tail_0`, `tail_1`) with `loftSocketPlug` overlaps.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'humanoid'`), dual LOD (`LOD0` / `LOD1`),
 *   and full flight/perch/chirp companion action set.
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
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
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
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0c452",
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
        -0.014,
        0.011,
        0.0248
      ],
      "max": [
        -0.009,
        0.021,
        0.0398
      ]
    },
    "center": [
      -0.0115,
      0.016,
      0.0323
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0038,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#fff8e7",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.026,
        0.011,
        0.0248
      ],
      "max": [
        0.031,
        0.021,
        0.0398
      ]
    },
    "center": [
      0.0285,
      0.016,
      0.0323
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0038,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#fff8e7",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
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


export const ITEM_ID = 'c9_pet_goldcrest_dawn_finch';
export const ASSET_ID = ITEM_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE_M = 0.0038;

function wrapPart(rawPart) {
  return (name, parent, pivot, lo, hi, draw) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, loft, rod }) => {
      const safeRod = (nodes, col) =>
        rod(
          nodes,
          typeof col === 'function' ? (x, y, z) => col(x + lo[0], y + lo[1], z + lo[2]) : col
        );
      draw({ point, loft, rod: safeRod });
    });
}

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'bank',
  'dive',
  'land',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: false, nightGlow: 0.14, moodTint: Object.freeze([0.22, 0.28, 0.36]) });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.07, 0.014, 0.056], max: [-0.042, 0.042, 0.098] }, center: [-0.056, 0.028, 0.077], facing: [-1, 0, 0], voxelSize: 0.0038, pupilShape: 'Round', irisHex: '#0f172a', eyelidHex: '#fff8e7', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.056, 0.014, 0.056], max: [0.084, 0.042, 0.098] }, center: [0.07, 0.028, 0.077], facing: [1, 0, 0], voxelSize: 0.0038, pupilShape: 'Round', irisHex: '#0f172a', eyelidHex: '#fff8e7', nocturnal: false },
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

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  wingBind: 'spread',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'preen',
  strideHz: 1.92,
  wingAsymmetry: 0.06,
  glideRatio: 0.36,
  wingLag: 0.48,
  tailLag: 0.64,
  sway: 0.032,
  lateral: 0.008,
  counter: 0.025,
  crestLag: 0.34,
  breathHz: 0.52,
  breath: 0.008,
  curiosity: 0.38,
  jawOpen: 0.56,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.28,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Slender songbird perching feet: ankle pivots at y = 4 voxels, perching toes strictly flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'talon_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'talon_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const FINCH_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.28 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.28 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.28 }),
  neck: jointLimits('neck', false, { rx: [-0.40, 0.40], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.54 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.40], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.60 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.60], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.60 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-1.25, 1.15], bend: 1.25 }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.85, 0.85], bend: 0.85 }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.35, 0.35], ry: [-0.50, 0.50], rz: [-1.45, 1.45], bend: 1.1 }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.30, 0.30], ry: [-0.40, 0.40], rz: [-0.75, 0.75], bend: 0.75 }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-1.15, 1.25], bend: 1.25 }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.85, 0.85], bend: 0.85 }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.35, 0.35], ry: [-0.50, 0.50], rz: [-1.45, 1.45], bend: 1.1 }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.30, 0.30], ry: [-0.40, 0.40], rz: [-0.75, 0.75], bend: 0.75 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.74, 0.70], ry: [-0.26, 0.26], rz: [-0.22, 0.28], bend: 0.76 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.82, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.84 }),
  talon_L: jointLimits('talon_L', false, { rx: [-0.52, 0.52], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.54 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.74, 0.70], ry: [-0.26, 0.26], rz: [-0.28, 0.22], bend: 0.76 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.82, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.84 }),
  talon_R: jointLimits('talon_R', false, { rx: [-0.52, 0.52], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.54 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.46 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.40, 0.40], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.56 }),
});

// Exact palette from rareCritterSpecs.js for c9_pet_goldcrest_dawn_finch.
const PAL = Object.freeze({
  CLAW_BROWN: 0x78350f,
  LEG_AMBER: 0xd97706,
  BELLY_CREAM: 0xfef3c7,
  BREAST_CORAL: 0xfb7185,
  BREAST_CRIMSON: 0xf43f5e,
  WING_ORANGE: 0xf97316,
  SKY_DEEP: 0x0284c7,
  SKY_BRIGHT: 0x38bdf8,
  CREST_GOLD: 0xfacc15,
  CREST_BRIGHT: 0xfde047,
  CREST_TIP: 0xfef9c3,
  BEAK_DARK: 0x451a03,
  EYE_DARK: 0x0f172a,
  EYE_GLINT: 0xffffff,
  BELL_COPPER: 0x92400e,
  BELL_GOLD: 0xfbbf24,
  GUM: 0x2e2420,
  PALATE: 0x6b2c32,
  TONGUE: 0xd46872,
});

// Plump songbird silhouette from tail tip (z = -24) through rounded chest to conical finch beak (z = 26).
const FINCH_PROFILE = axialProfile([
  [-24, 10.6, 1.4, 0.9],
  [-17, 11.4, 2.8, 1.4],
  [-10, 12.6, 4.4, 3.2],
  [-3, 14.2, 6.4, 5.8],
  [4, 15.8, 7.2, 6.8],
  [10, 18.2, 6.2, 5.8],
  [14, 21.4, 4.9, 4.6],
  [18, 24.4, 5.4, 5.2],
  [21, 24.0, 3.8, 3.6],
  [23, 23.4, 2.0, 1.9],
  [25, 22.9, 1.15, 1.1],
  [27, 22.6, 0.65, 0.65],
]);

function shadeDawnFinch(x, y, z) {
  const [cy, rx, ry] = FINCH_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  // Conical seed-cracker beak zone
  if (z >= 21.5) {
    return z >= 25.0 ? PAL.BEAK_DARK : y >= 23.8 ? PAL.CREST_GOLD : PAL.LEG_AMBER;
  }
  // Golden crown cap & warm cream cheek mask on rounded songbird head
  if (z >= 14.5) {
    if (ny > 0.25) return ny > 0.62 ? PAL.CREST_GOLD : PAL.CREST_BRIGHT;
    if (ny >= -0.22 && nx > 0.42) return PAL.BELLY_CREAM;
    if (ny < -0.22) return ny < -0.52 ? PAL.BREAST_CORAL : PAL.BREAST_CRIMSON;
    return PAL.SKY_BRIGHT;
  }
  // Vibrant crimson-coral breast & warm cream lower belly
  if (ny < -0.35 && z < 4) {
    return PAL.BELLY_CREAM;
  }
  if (ny < 0.05 && z >= 1 && z < 21) {
    return ny < -0.35 ? PAL.BREAST_CORAL : PAL.BREAST_CRIMSON;
  }
  // Clear sky-blue dorsal back & rump plumage
  if (ny > 0.35) {
    return Math.floor(z + x) % 3 === 0 ? PAL.SKY_BRIGHT : PAL.SKY_DEEP;
  }
  return PAL.WING_ORANGE;
}

function drawTricolorWing(draw, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, chordStart, chordEnd, bandStyle) {
  // Tricolored gold / tangerine-orange / sky-blue layered songbird wing feathers
  draw.rod(
    [
      [xStart, yStart, zLeadStart, 1.25],
      [(xStart + xEnd) * 0.5, (yStart + yEnd) * 0.5 + 0.3, (zLeadStart + zLeadEnd) * 0.5, 1.1],
      [xEnd, yEnd, zLeadEnd, 0.9],
    ],
    bandStyle === 'shoulder' ? PAL.CREST_GOLD : bandStyle === 'inner' ? PAL.WING_ORANGE : PAL.SKY_DEEP
  );

  const steps = Math.max(7, Math.ceil(Math.abs(xEnd - xStart) * 1.5));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = xStart + (xEnd - xStart) * t;
    const yLead = yStart + (yEnd - yStart) * t;
    const zLead = zLeadStart + (zLeadEnd - zLeadStart) * t;
    const chord = chordStart + (chordEnd - chordStart) * t;
    const featherNotch = 1.0 - 0.14 * Math.abs(Math.sin(t * Math.PI * 3));
    const localChord = Math.max(2.2, chord * featherNotch);

    for (let c = 1; c <= localChord; c += 0.85) {
      const cf = c / localChord;
      const z = zLead - c;
      const y = yLead - cf * 1.2;
      // Distinct tricolored wing bars: golden covert bar -> orange median bar -> sky-blue flight feathers
      let col = PAL.SKY_DEEP;
      if (cf < 0.28) {
        col = bandStyle === 'tip' ? PAL.WING_ORANGE : PAL.CREST_GOLD;
      } else if (cf < 0.56) {
        col = PAL.WING_ORANGE;
      } else if (cf > 0.84) {
        col = PAL.SKY_BRIGHT;
      } else {
        col = PAL.SKY_DEEP;
      }
      const ry = Math.round(y);
      draw.point(Math.round(x), ry, Math.round(z), col);
      draw.point(Math.round(x), ry - 1, Math.round(z), cf < 0.4 ? PAL.WING_ORANGE : PAL.SKY_DEEP);
    }
  }
}

function drawFinchLegUpper(draw, hip, knee) {
  draw.rod(
    [
      [hip[0], hip[1], hip[2], 1.8],
      [(hip[0] + knee[0]) * 0.5, (hip[1] + knee[1]) * 0.5, (hip[2] + knee[2]) * 0.5, 1.4],
      [knee[0], knee[1], knee[2], 1.05],
    ],
    PAL.BELLY_CREAM
  );
}

function drawFinchLegLower(draw, knee, ankle, hasCopperBell, side = 1) {
  draw.rod(
    [
      [knee[0], knee[1] + 0.4, knee[2], 0.9],
      [(knee[0] + ankle[0]) * 0.5, (knee[1] + ankle[1]) * 0.5, (knee[2] + ankle[2]) * 0.5 - 0.6, 0.78],
      [ankle[0], ankle[1] + 0.3, ankle[2], 0.72],
    ],
    PAL.LEG_AMBER
  );
  // Tiny copper chime-bell ankle band around the right tarsus per lore
  if (hasCopperBell) {
    const bx = ankle[0];
    const by = ankle[1] + 1.8;
    const bz = ankle[2] - 0.2;
    // Fine copper ankle ring
    draw.rod(
      [
        [bx - 1.0, by, bz, 0.65],
        [bx + 1.0, by, bz, 0.65],
      ],
      PAL.BELL_COPPER
    );
    // Tiny gleaming copper-gold chime bell hanging at the outer ankle
    draw.rod(
      [
        [bx + side * 1.3, by - 0.3, bz + 0.6, 1.05],
        [bx + side * 1.5, by - 0.8, bz + 1.1, 0.95],
      ],
      PAL.BELL_GOLD
    );
    draw.point(Math.round(bx + side * 1.5), Math.round(by - 1.2), Math.round(bz + 1.3), PAL.BEAK_DARK);
  }
}

function drawFinchTalon(draw, ankle, side) {
  // Ankle at y = 4; delicate 3-forward + 1-rear perching songbird toes flush at y = 0.
  const ax = ankle[0];
  const az = ankle[2];
  draw.rod(
    [
      [ax, 4.0, az, 0.85],
      [ax, 1.2, az + 0.5, 0.85],
    ],
    PAL.LEG_AMBER
  );
  for (const [tx, tz] of [[-1.6 * side, 2.8], [0.0, 3.6], [1.6 * side, 2.8]]) {
    draw.rod(
      [
        [ax + tx * 0.35, 1.1, az + tz * 0.35, 0.65],
        [ax + tx * 0.95, 0.5, az + tz * 0.95, 0.48],
      ],
      PAL.LEG_AMBER
    );
    draw.point(Math.round(ax + tx * 1.05), 0, Math.round(az + tz * 1.05), PAL.CLAW_BROWN);
  }
  // Rear perching hallux toe flush at y = 0 + LOD1-safe 2x2 sole pad at y = 0..1
  draw.rod(
    [
      [ax, 1.1, az - 0.4, 0.6],
      [ax, 0.4, az - 2.2, 0.45],
    ],
    PAL.LEG_AMBER
  );
  draw.point(Math.round(ax), 0, Math.round(az - 2.5), PAL.CLAW_BROWN);
  const bx = Math.round(ax), bz = Math.round(az);
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 2; dz++) {
      draw.point(bx + dx, 0, bz + dz, PAL.CLAW_BROWN);
      draw.point(bx + dx, 1, bz + dz, PAL.LEG_AMBER);
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 24, 18];
  const mouth = oralSculpt(FINCH_PROFILE, {
    hinge,
    lip: (z) => 23.2 - Math.max(0, z - 21) * 0.14,
    tip: 27,
    baleen: false,
    skin: shadeDawnFinch,
    gum: PAL.GUM,
    palate: PAL.PALATE,
    tongue: PAL.TONGUE,
  });

  const plugS1 = loftSocketPlug(FINCH_PROFILE, -2, -1, 0.34, 2);
  const plugS2 = loftSocketPlug(FINCH_PROFILE, 5, -1, 0.34, 2);
  const plugNeck = loftSocketPlug(FINCH_PROFILE, 11, -1, 0.36, 2);
  const plugHead = loftSocketPlug(FINCH_PROFILE, 15, -1, 0.38, 2);
  const plugT0 = loftSocketPlug(FINCH_PROFILE, -10, 1, 0.36, 2);
  const plugT1 = loftSocketPlug(FINCH_PROFILE, -17, 1, 0.38, 2);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: { ...mouth.meta, back: 19, tip: 25 },
    limits: FINCH_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

const _w14ResolveMat_LUT = [
  [254, 243, 199, 'feather', null],
  [251, 113, 133, 'feather', null],
  [244, 63, 94, 'feather', null],
  [249, 115, 22, 'feather', null],
  [2, 132, 199, 'feather', null],
  [56, 189, 248, 'feather', null],
  [250, 204, 21, 'feather', null],
  [253, 224, 71, 'feather', null],
  [254, 249, 195, 'feather', null],
  [217, 119, 6, 'scale', null],
  [120, 53, 15, 'plaster', null],
  [69, 26, 3, 'plaster', null],
  [146, 64, 14, 'brass', null],
  [251, 191, 36, 'brass', null],
  [46, 36, 32, 'skin_living', null],
  [107, 44, 50, 'skin_living', null],
  [212, 104, 114, 'skin_living', null],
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
  _i6w14WrapRigMaterials(model, 'feather', (bn, p) => _w14ResolveMat(bn, p.r, p.g, p.b, 'feather'));

  const part = wrapPart(sculptor(model));

  // --- PLUMP SONGBIRD TORSO & NECK (spine_0 -> spine_1 -> spine_2 -> neck) ---
  part('spine_0', 'root', [0, 13.8, -6], [-9, 7, -15], [9, 22, 5], (draw) => {
    draw.loft(FINCH_PROFILE, -10, -2, shadeDawnFinch, { capStart: true, capEnd: true });
  });

  part('spine_1', 'spine_0', [0, 15.2, -2], [-10, 8, -7], [10, 24, 12], (draw) => {
    plugS1.draw(draw.loft, PAL.SKY_DEEP);
    draw.loft(FINCH_PROFILE, -2, 5, shadeDawnFinch, { capStart: true, capEnd: true });
  });

  part('spine_2', 'spine_1', [0, 17.0, 5], [-9, 9, 2], [9, 26, 14], (draw) => {
    plugS2.draw(draw.loft, PAL.SKY_DEEP);
    draw.loft(FINCH_PROFILE, 5, 11, shadeDawnFinch);
  });

  part('neck', 'spine_2', [0, 19.6, 11], [-7, 14, 8], [7, 27, 18], (draw) => {
    plugNeck.draw(draw.loft, PAL.BREAST_CRIMSON);
    draw.loft(FINCH_PROFILE, 11, 15, shadeDawnFinch);
  });

  // --- SUNBURST GOLD-CRESTED FINCH HEAD & BEAK (head, jaw) ---
  partMatOptB(model.bone, 'head', 'neck', [0, 23, 15], [-8, 18, 9], [8, 36, 30], (draw) => {
    plugHead.draw(draw.loft, PAL.CREST_GOLD);
    draw.loft(FINCH_PROFILE, 15, 22, (x, y, z) => {
      if (z >= 21 && y < 23 && Math.abs(x) <= 2) return null;
      return shadeDawnFinch(x, y, z);
    });
    // Crisp tapered conical upper finch beak (no oversized pink oralSculpt condyle)
    draw.rod(
      [
        [0, 24.1, 21.2, 2.0],
        [0, 23.7, 23.6, 1.4],
        [0, 23.1, 26.0, 0.85],
        [0, 22.6, 27.6, 0.5],
      ],
      (x, y, z) => (z >= 25.5 ? PAL.BEAK_DARK : y >= 24 ? PAL.CREST_GOLD : PAL.LEG_AMBER)
    );
    draw.point(0, 22, 27, PAL.BEAK_DARK);
    draw.point(0, 22, 28, PAL.BEAK_DARK);
    // Strictly enclosed interior throat bulkhead (z = 18..19) + interior-only vaulted palate (z = 21..22)
    for (let z = 18; z <= 19; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 22; y <= 26; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 21, z, PAL.BREAST_CRIMSON);
        draw.point(x, 27, z, PAL.CREST_GOLD);
      }
      for (const sx of [-3, 3]) {
        for (let y = 22; y <= 26; y++) draw.point(sx, y, z, PAL.BREAST_CRIMSON);
      }
    }
    for (let z = 21; z <= 22; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 25 : 23;
        for (let y = 18; y < yRoof; y++) draw.clear(x, y, z);
        draw.point(x, yRoof, z, ax === 0 ? PAL.PALATE : (ax === 1 ? PAL.CREST_GOLD : PAL.BELLY_CREAM));
      }
      draw.point(0, 26, z, PAL.CREST_GOLD);
    }
    draw.point(0, 25, 23, PAL.CREST_GOLD);
    for (let z = 22; z <= 25; z++) draw.clear(0, 22, z);
    // Radiant fan-shaped sunburst golden crown feather crest
    const crestPlumes = [
      [0, 28.4, 19.5, 0, 33.2, 17.5],
      [0, 28.6, 17.8, 0, 34.0, 15.0],
      [0, 28.0, 16.0, 0, 31.8, 12.8],
      [1.8, 28.0, 17.5, 2.8, 31.6, 14.4],
      [-1.8, 28.0, 17.5, -2.8, 31.6, 14.4],
    ];
    for (const [x0, y0, z0, x1, y1, z1] of crestPlumes) {
      draw.rod(
        [
          [x0, y0, z0, 1.25],
          [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5, 1.05],
          [x1, y1, z1, 0.95],
        ],
        (x, y) => (y > y1 - 1.0 ? PAL.CREST_TIP : PAL.CREST_GOLD)
      );
    }
    // Option B locked living songbird eyes at exact original coordinates (side*4..5, y=25..26, z=19..21)
    for (const side of [-1, 1]) {
      for (let dz = 19; dz <= 21; dz++) {
        for (let dy = 24; dy <= 27; dy++) {
          draw.clear(side * 5, dy, dz);
          draw.clear(side * 6, dy, dz);
        }
      }
      // Solid dark orbital backing behind eye
      for (let dz = 19; dz <= 21; dz++) {
        for (let dy = 24; dy <= 26; dy++) {
          draw.point(side * 3, dy, dz, 0x0a0d14);
        }
      }
      // Recessed layered cornea (iris + pupil + catchlight)
      for (let dz = 19; dz <= 21; dz++) {
        for (let dy = 24; dy <= 25; dy++) {
          const isGlint = dy === 25 && dz === 20;
          const isPupil = dy === 24 && dz === 20;
          draw.point(side * 4, dy, dz, isGlint ? PAL.EYE_GLINT : isPupil ? 0x0f172a : 0xf0c452, 'eye_cornea');
        }
      }
      // Recessed cornea stays strictly at |x|=4 behind eyelid_skin at |x|=5
      // Upper sliding eyelid shutter + 1-voxel brow ridge
      for (let dz = 19; dz <= 21; dz++) {
        draw.point(side * 4, 26, dz, PAL.BELLY_CREAM, 'eyelid_skin');
        draw.point(side * 5, 26, dz, PAL.BELLY_CREAM, 'eyelid_skin');
        draw.point(side * 4, 27, dz, PAL.CREST_GOLD, 'eyelid_skin');
      }
    }
  }, true);

  part('jaw', 'head', hinge, [-4, 19, 18], [4, 25, 28], (draw) => {
    // Solid TMJ hinge anchor inside head throat bulkhead (z = 18..20)
    for (let z = 18; z <= 20; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 22; y <= 24; y++) draw.point(x, y, z, PAL.BREAST_CRIMSON);
      }
    }
    // Interior-only tongue trough at skull base (z = 21..22), capped by chin & natural lateral feathers
    for (let z = 21; z <= 22; z++) {
      draw.point(0, 20, z, PAL.BREAST_CRIMSON);
      draw.point(0, 21, z, PAL.TONGUE);
      for (const sx of [-1, 1]) draw.point(sx, 21, z, PAL.BREAST_CRIMSON);
      for (const sx of [-2, 2]) {
        for (let y = 21; y <= 23; y++) draw.point(sx, y, z, PAL.BELLY_CREAM);
      }
    }
    draw.point(0, 21, 23, PAL.LEG_AMBER);
    // Clean tucked conical lower finch mandible (z = 23..26)
    draw.rod(
      [
        [0, 22.2, 23.0, 1.15],
        [0, 22.3, 25.4, 0.7],
      ],
      (x, y, z) => (z >= 24.5 ? PAL.BEAK_DARK : PAL.LEG_AMBER)
    );
  });

  // --- 4-SEGMENT ARTICULATED FOLDING AVIAN WINGS (L = -X, R = +X) ---
  for (const w of [
    { suffix: 'L', side: -1 },
    { suffix: 'R', side: 1 },
  ]) {
    const s = w.side;
    const x0 = s * 6.0;
    const x1 = s * 11.5;
    const x2 = s * 17.5;
    const x3 = s * 23.0;
    const x4 = s * 28.0;

    part(
      `wing_${w.suffix}_shoulder`,
      'spine_2',
      [Math.round(x0), 18, 8],
      [Math.floor(Math.min(x0, x1) - 3), 10, -4],
      [Math.ceil(Math.max(x0, x1) + 3), 23, 12],
      (draw) => {
        draw.rod([[x0 - s * 2, 17.6, 8.0, 2.2], [x0, 17.6, 8.0, 2.0]], PAL.WING_DARK);
        drawTricolorWing(draw, x0, x1, 17.6, 18.8, 8.0, 9.2, 7.5, 9.5, 'shoulder');
      }
    );

    part(
      `wing_${w.suffix}_inner`,
      `wing_${w.suffix}_shoulder`,
      [Math.round(x1), 19, 9],
      [Math.floor(Math.min(x1, x2) - 3), 11, -5],
      [Math.ceil(Math.max(x1, x2) + 3), 24, 13],
      (draw) => {
        draw.rod([[x1 - s * 2, 18.8, 9.2, 2.0], [x1, 18.8, 9.2, 1.8]], PAL.WING_DARK);
        drawTricolorWing(draw, x1, x2, 18.8, 20.2, 9.2, 10.0, 9.5, 10.5, 'inner');
      }
    );

    part(
      `wing_${w.suffix}_wrist`,
      `wing_${w.suffix}_inner`,
      [Math.round(x2), 20, 10],
      [Math.floor(Math.min(x2, x3) - 3), 12, -4],
      [Math.ceil(Math.max(x2, x3) + 3), 25, 13],
      (draw) => {
        draw.rod([[x2 - s * 2, 20.2, 10.0, 1.8], [x2, 20.2, 10.0, 1.6]], PAL.WING_DARK);
        drawTricolorWing(draw, x2, x3, 20.2, 20.8, 10.0, 8.4, 10.5, 8.0, 'wrist');
      }
    );

    part(
      `wing_${w.suffix}_tip`,
      `wing_${w.suffix}_wrist`,
      [Math.round(x3), 21, 8],
      [Math.floor(Math.min(x3, x4) - 3), 12, -2],
      [Math.ceil(Math.max(x3, x4) + 3), 25, 11],
      (draw) => {
        draw.rod([[x3 - s * 2, 20.8, 8.4, 1.6], [x3, 20.8, 8.4, 1.4]], PAL.WING_DARK);
        drawTricolorWing(draw, x3, x4, 20.8, 20.0, 8.4, 4.8, 8.0, 3.2, 'tip');
      }
    );
  }

  // --- SLENDER PERCHING AVIAN LEGS + RIGHT ANKLE COPPER CHIME-BELL ---
  for (const leg of [
    { suffix: 'L', side: -1, bell: false },
    { suffix: 'R', side: 1, bell: true },
  ]) {
    const s = leg.side;
    const hip = [s * 3.8, 11.4, -1.0];
    const knee = [s * 4.4, 7.6, -2.6];
    const ankle = [s * 4.2, 4.0, -0.5];
    const xMin = Math.floor(Math.min(hip[0], knee[0], ankle[0]) - 4);
    const xMax = Math.ceil(Math.max(hip[0], knee[0], ankle[0]) + 4);

    part(`leg_${leg.suffix}_upper`, 'spine_0', hip, [xMin, 5, -6], [xMax, 14, 3], (draw) => {
      drawFinchLegUpper(draw, hip, knee);
    });
    part(`leg_${leg.suffix}_lower`, `leg_${leg.suffix}_upper`, knee, [xMin, 2, -6], [xMax, 11, 4], (draw) => {
      draw.rod([[knee[0], knee[1] + 2.0, knee[2], 1.8], [knee[0], knee[1] - 1.2, knee[2], 1.5]], PAL.LEG_AMBER);
      drawFinchLegLower(draw, knee, ankle, false, s);
      draw.rod([[ankle[0], ankle[1] + 1.4, ankle[2] - 0.1, 1.4], [ankle[0], ankle[1] - 0.5, ankle[2], 1.4]], PAL.LEG_AMBER);
    });
    part(`talon_${leg.suffix}`, `leg_${leg.suffix}_lower`, ankle, [xMin, 0, -5], [xMax, 6, 5], (draw) => {
      draw.rod([[ankle[0], ankle[1] + 1.2, ankle[2], 1.4], [ankle[0], ankle[1] - 0.8, ankle[2], 1.35]], PAL.LEG_AMBER);
      drawFinchTalon(draw, ankle, s);
    });
  }

  // --- TWO-SEGMENT FORKED SONGBIRD TAIL (tail_0 -> tail_1) ---
  part('tail_0', 'spine_0', [0, 12.2, -10], [-6, 8, -19], [6, 16, -8], (draw) => {
    plugT0.draw(draw.loft, PAL.SKY_DEEP);
    draw.loft(FINCH_PROFILE, -17, -10, shadeDawnFinch);
  });

  part('tail_1', 'tail_0', [0, 11.4, -17], [-7, 8, -28], [7, 15, -15], (draw) => {
    plugT1.draw(draw.loft, PAL.SKY_DEEP);
    draw.loft(FINCH_PROFILE, -24, -17, shadeDawnFinch);
    // Forked swallow-finch tail feathers edged in golden-orange
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 1.4, 11.2, -19.0, 1.0],
          [side * 3.0, 10.8, -24.0, 0.85],
          [side * 4.2, 10.6, -27.2, 0.50],
        ],
        (x, y, z) => (z < -24.5 ? PAL.CREST_GOLD : PAL.SKY_BRIGHT)
      );
    }
  });

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w8aOrig_build(opts = {}) {
  return buildVisual(opts);
}

export class GoldcrestDawnFinchAsset extends TameablePetArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '金冠报晓雀',
      nameEn: 'Gold-Crested Dawn Finch',
      lore: '晨星果园偶见的灿金羽冠绯胸小鸣雀，翼羽交织金橙晴蓝三色斑纹，脚系细铜音铃，拂晓啼鸣清脆悦耳。',
      companionRole: 'companion',
      rigCategory: 'avian',
      sizeTier: 'tiny_critter',
      voxelSizeMeters: VOXEL_SIZE_M,
      habitatMedium: 'air',
      dietType: 'omnivore',
      rarityTier: 2,
      tags: ['pet', 'companion', 'rare_morph', 'goldcrest_dawn_finch', 'tiny_critter'],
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
  return new GoldcrestDawnFinchAsset();
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '金冠报晓雀',
  nameEn: 'Gold-Crested Dawn Finch',
  domain: 'pets',
  companionRole: 'companion',
  rigCategory: 'avian',
  sizeTier: 'tiny_critter',
  voxelSizeMeters: VOXEL_SIZE_M,
  availableActions,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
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
