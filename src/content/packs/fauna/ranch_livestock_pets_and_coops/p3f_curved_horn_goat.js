/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_curved_horn_goat.js
 * Session 5 Phase 3 (Wave P3F09 / Seat neon03) standalone Creature V3.2 module:
 * `c8_rnch_curved_horn_goat` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Sculpted Curved-Horn Ranch Goat (`弯角黑山羊`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` sturdy barrel torso,
 *   warm ivory-taupe & espresso shaggy coat, arched neck, and narrow caprid head.
 * - `oralSculpt` articulated grazing jaw (`oral: mouth.meta`) with hanging
 *   silver-ivory chin goatee beard.
 * - Prominent swept-back ringed curved scimitar horns, expressive golden-amber
 *   eyes with horizontal rectangular goat pupils, flared ears, short perky
 *   upturned tail, and four cloven dark hooves grounded flush at y = 0.
 * - `JointConstraints` (`jointLimits`) and `ungulate` `MOTION_FIT` wired into
 *   `rig()`, with `graze` bringing the snout low toward the ground.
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
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
        -0.07,
        0.014,
        0.056
      ],
      "max": [
        -0.042,
        0.042,
        0.112
      ]
    },
    "center": [
      -0.056,
      0.028,
      0.084
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e2ae3b",
    "eyelidHex": "#453d3a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e2ae3b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.056,
        0.014,
        0.056
      ],
      "max": [
        0.084,
        0.042,
        0.112
      ]
    },
    "center": [
      0.07,
      0.028,
      0.084
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e2ae3b",
    "eyelidHex": "#453d3a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e2ae3b",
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


export const ASSET_ID = 'c8_rnch_curved_horn_goat';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.014;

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
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 0xe2ae3b,
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.07, 0.014, 0.056], max: [-0.042, 0.042, 0.112] }, center: [-0.056, 0.028, 0.084], facing: [-1, 0, 0], voxelSize: 0.014, pupilShape: 'HorizontalRect', irisHex: '#e2ae3b', eyelidHex: '#453d3a', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.056, 0.014, 0.056], max: [0.084, 0.042, 0.112] }, center: [0.07, 0.028, 0.084], facing: [1, 0, 0], voxelSize: 0.014, pupilShape: 'HorizontalRect', irisHex: '#e2ae3b', eyelidHex: '#453d3a', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['salt_lick', 'crag_hop', 'beard_chew']),
  hearing: 'deer',
  idle: 'graze',
  strideHz: 1.85,
  breathHz: 0.56,
  breath: 0.014,
  sway: 0.034,
  lateral: 0.020,
  counter: 0.030,
  tailLag: 0.34,
  crestLag: 0.20,
  curiosity: 0.24,
  windup: 0.30,
  strike: 0.18,
  recovery: 0.38,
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
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 14 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'horns',
      bone: 'head',
      at: Object.freeze([0, 14 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_1',
      at: Object.freeze([0, 6 * VOXEL_SIZE, -2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const GOAT_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.26, 0.26], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.22], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.68], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.36, 0.64], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.62], ry: [-0.55, 0.55], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.24, 0.24], ry: [-0.3, 0.3], rz: [-0.38, 0.38] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.24, 0.24], ry: [-0.3, 0.3], rz: [-0.38, 0.38] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.42], ry: [-0.48, 0.48], rz: [-0.35, 0.35] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.45], ry: [-0.52, 0.52], rz: [-0.38, 0.38] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.02, 0.98], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FL_foot: jointLimits('leg_FL_foot', false, { rx: [-0.48, 0.48], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.02, 0.98], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_foot: jointLimits('leg_FR_foot', false, { rx: [-0.48, 0.48], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.72, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.02, 0.98], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_foot: jointLimits('leg_BL_foot', false, { rx: [-0.48, 0.48], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.72, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.02, 0.98], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_foot: jointLimits('leg_BR_foot', false, { rx: [-0.48, 0.48], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
});

const PAL = Object.freeze({
  ivoryCoat: 0xe6dfd0,
  taupeCoat: 0xb8aa96,
  taupeDeep: 0x857868,
  espresso: 0x453d3a,
  charcoalDark: 0x2f2d32,
  beardSilver: 0xf2eee4,
  beardShade: 0xd1cac0,
  hornBase: 0x9c8b70,
  hornRing: 0x6b5d49,
  hornTip: 0x3a3228,
  hoofDark: 0x29231e,
  hoofRim: 0x4a4037,
  udderPink: 0xd4968f,
  muzzleDark: 0x3b3532,
  nostril: 0x1c1816,
  eyeAmber: 0xe2ae3b,
  eyePupil: 0x141214,
  eyeGlint: 0xfff8e6,
  gum: 0x2e2420,
  palate: 0x7d4246,
  tongue: 0xd98085,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous sturdy ranch-goat axial profile from rump (z = -24) across barrel torso, raised neck & snout (z = 42)
const BODY_PROFILE = axialProfile([
  [-24, 37.5, 5.2, 6.0],
  [-18, 38.5, 10.2, 10.6],
  [-6, 39.2, 11.4, 11.8],
  [8, 40.0, 11.2, 12.0],
  [17, 42.5, 8.2, 9.2],
  [23, 49.5, 5.8, 6.2],
  [27, 54.0, 5.4, 5.6],
  [31, 55.2, 6.2, 5.8], // Alert narrow caprid skull
  [36, 53.6, 4.4, 4.2],
  [41, 51.8, 3.0, 2.8],
  [44, 51.2, 2.2, 2.0],
]);

function goatCoatShade(x, y, z, v = 0, u = 0) {
  const n = hash3(x + 7, y + 19, z + 31);
  // Dark espresso dorsal stripe & facial mask transitioning to warm ivory-taupe shaggy flanks
  if (z >= 37) {
    return n > 0.65 ? PAL.espresso : PAL.muzzleDark;
  }
  if (v > 0.62 && Math.abs(u) < 0.55) {
    return n > 0.55 ? PAL.espresso : PAL.charcoalDark;
  }
  if (v < -0.25) {
    return n > 0.58 ? PAL.ivoryCoat : PAL.taupeCoat;
  }
  const shag = Math.sin(z * 0.72 + x * 0.55);
  if (shag > 0.58) return PAL.taupeDeep;
  return n > 0.55 ? PAL.ivoryCoat : PAL.taupeCoat;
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

function buildCurvedHornGoatRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated herbivore caprid muzzle & jaw via oralSculpt
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 50.8, 34],
    lip: (z) => 51.0 - 0.08 * (z - 34),
    tip: 43,
    skin: (x, y, z, ny, nx) => goatCoatShade(x, y, z, ny, nx),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plugs across axial spine & neck joints
  const plugTorso = loftSocketPlug(BODY_PROFILE, -6, 1, 0.36, 3);
  const plugNeck0 = loftSocketPlug(BODY_PROFILE, 16, 1, 0.36, 3);
  const plugNeck1 = loftSocketPlug(BODY_PROFILE, 22, 1, 0.36, 2);
  const plugHead = loftSocketPlug(BODY_PROFILE, 28, 1, 0.36, 2);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 36, tip: 43 },
    limits: GOAT_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.38;
        else if (n.name === 'neck_1') n.rotation.x += 0.34;
        else if (n.name === 'head') n.rotation.x += 0.24 + 0.07 * Math.sin(3.6 * t);
      }
    },
  });

  const part = sculptor(kernel);

  // 1. PELVIS (sturdy hindquarters + dairy udder underneath, z = -24..-6)
  part('pelvis', 'root', [0, 38, -15], [-13, 24, -26], [13, 52, -3], (draw) => {
    draw.loft(BODY_PROFILE, -24, -6, goatCoatShade);
    // Dairy ranch goat udder tucked cleanly between hind legs
    draw.rod([[0, 29.0, -13.0, 3.6], [0, 27.2, -11.0, 3.2]], PAL.udderPink);
  });

  // 2. TORSO (shaggy ivory-taupe barrel trunk with espresso dorsal ridge, z = -6..16)
  part('torso', 'pelvis', [0, 39, -6], [-14, 24, -9], [14, 54, 19], (draw) => {
    plugTorso.draw(draw.loft, PAL.taupeCoat);
    draw.loft(BODY_PROFILE, -6, 16, goatCoatShade);
    // Shaggy warm ivory flank wool tufts along lower belly margin
    for (const s of [-1, 1]) {
      for (let z = -3; z <= 12; z += 4) {
        draw.rod(
          [
            [s * 10.2, 33.0, z, 2.2],
            [s * 11.0, 27.0, z, 1.6],
          ],
          PAL.ivoryCoat,
        );
      }
    }
  });

  // 3. NECK_0 (lower sturdy neck with shaggy throat fringe)
  part('neck_0', 'torso', [0, 42, 16], [-10, 33, 13], [10, 56, 26], (draw) => {
    plugNeck0.draw(draw.loft, PAL.taupeCoat);
    draw.loft(BODY_PROFILE, 16, 22, goatCoatShade);
  });

  // 4. NECK_1 (upper arched neck)
  part('neck_1', 'neck_0', [0, 49, 22], [-8, 42, 19], [8, 60, 30], (draw) => {
    plugNeck1.draw(draw.loft, PAL.taupeCoat);
    draw.loft(BODY_PROFILE, 22, 28, goatCoatShade);
  });

  // 5. HEAD (narrow goat skull, Option B living amber eyes, swept-back ringed curved horns)
  {
    const lo = [-16, 46, 10];
    const hi = [16, 78, 46];
    const pivot = [0, 54, 28];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const pivOff = pivot.map((v, i) => v - lo[i]);
    kernel.bone('head', 'neck_1', pivot, dims, pivOff, (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, col, mat) => {
        if (col != null) g.set(x - a, y - b, z - c, col, mat);
      };
      const rod = (nodes, color, steps = 40) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : color, stepsPerSeg: steps },
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col);
            }
          }
        }
      };
      const draw = { point, rod, loft };
      plugHead.draw(loft, PAL.taupeCoat);
      loft(BODY_PROFILE, 28, 44, (x, y, z, v, u, depth) => {
        const c = mouth.upper(x, y, z, v, u, depth);
        if (c == null) return null;
        if ((c === PAL.gum || c === PAL.palate || c === PAL.tongue) && (z >= 41 || Math.abs(u) > 0.5)) {
          return goatCoatShade(x, y, z, v, u);
        }
        return c;
      });
      mouth.dentition(draw, true);
      for (let z = 35; z <= 36; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          for (let y = 50; y <= 54; y += 1) point(x, y, z, mouth.meta.throat);
        }
      }
      for (let z = 38; z <= 40; z += 1) {
        const [cy, , ry] = BODY_PROFILE(z);
        const yTopBound = Math.floor(cy + ry) - 1;
        for (let x = -2; x <= 2; x += 1) {
          const ax = Math.abs(x);
          const yRoof = 51 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = 50; y < yRoof; y += 1) g.clear(x - a, y - b, z - c);
          point(x, yRoof, z, ax <= 1 && yRoof <= yTopBound ? PAL.palate : goatCoatShade(x, yRoof, z, 0.5, x / 3));
        }
      }
      for (let z = 38; z <= 43; z += 1) g.clear(0 - a, 51 - b, z - c);

      // Option B Living Eyes at exact original coords (x=s*5..s*6, y=55..57, z=32..35)
      for (const s of [-1, 1]) {
        // 1) Clear outer eye socket air recess
        for (let y = 55; y <= 58; y += 1) {
          for (let z = 32; z <= 35; z += 1) {
            for (let dx = 5; dx <= 7; dx += 1) g.clear(s * dx - a, y - b, z - c);
          }
        }
        // 2) Solid dark socket backing behind eye
        for (let y = 54; y <= 58; y += 1) {
          for (let z = 31; z <= 36; z += 1) g.set(s * 3 - a, y - b, z - c, PAL.eyePupil);
        }
        // 3) Layered eye_cornea (golden-amber iris + horizontal rectangular pupil + glint)
        for (let y = 55; y <= 56; y += 1) {
          for (let z = 32; z <= 35; z += 1) {
            for (const dx of [4, 5]) {
              const col = y === 56 && z >= 33 && z <= 34
                ? PAL.eyePupil
                : dx === 5 && y === 56 && z === 35
                  ? PAL.eyeGlint
                  : PAL.eyeAmber;
              g.set(s * dx - a, y - b, z - c, col, 'eye_cornea');
            }
          }
        }
        // 4) Upper eyelid shutter (eyelid_skin, 2x2x4 exposed in socket recess)
        for (let y = 57; y <= 58; y += 1) {
          for (let z = 32; z <= 35; z += 1) {
            for (const dx of [4, 5]) g.set(s * dx - a, y - b, z - c, PAL.espresso, 'eyelid_skin');
          }
        }
        // 5) 1-voxel overhanging brow ridge above socket
        for (let z = 32; z <= 35; z += 1) g.set(s * 6 - a, 59 - b, z - c, PAL.taupeDeep);

        // Dark caprid nostrils on narrow snout
        point(s * 2, 52, 43, PAL.nostril);

        // Dramatic swept-back ringed curved scimitar horns rising to y = 76 and arcing to z = 14
        rod(
          [
            [s * 3.0, 59.5, 31.0, 2.6],
            [s * 5.8, 67.0, 28.0, 2.3],
            [s * 8.6, 73.5, 22.5, 1.9],
            [s * 10.6, 74.0, 16.5, 1.5],
            [s * 11.4, 69.5, 12.2, 1.0],
          ],
          (x, y, z) => {
            if (z < 15) return PAL.hornTip;
            const ringIdx = Math.floor((y + Math.abs(z)) * 0.65);
            return ringIdx % 2 === 0 ? PAL.hornRing : PAL.hornBase;
          },
        );
      }
    });
  }

  // 6. JAW (articulated caprid lower jaw + signature hanging silver-ivory chin goatee beard!)
  {
    const pivot = [0, 52, 34];
    const lo = [-5, 39, 32];
    const hi = [5, 53, 44];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const pivOff = pivot.map((v, i) => v - lo[i]);
    kernel.bone('jaw', 'head', pivot, dims, pivOff, (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, col, mat) => {
        if (col != null) g.set(x - a, y - b, z - c, col, mat);
      };
      const rod = (nodes, color, steps = 40) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : color, stepsPerSeg: steps },
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col);
            }
          }
        }
      };
      const draw = { point, rod, loft };
      loft(BODY_PROFILE, 33, 43, (x, y, z, v, u, depth) => {
        const col = mouth.lower(x, y, z, v, u, depth);
        if (col == null) return null;
        if ((col === PAL.gum || col === PAL.tongue || col === PAL.palate) && (z >= 41 || Math.abs(u) > 0.5 || y <= 49)) {
          return goatCoatShade(x, y, z, v, u);
        }
        return col;
      });
      mouth.dentition(draw, false);
      // Shaggy hanging goatee beard under chin
      rod(
        [
          [0, 48.2, 38.5, 2.0],
          [0, 44.8, 38.2, 1.9],
          [0, 41.2, 37.5, 1.3],
        ],
        (x, y, z) => (hash3(x, y, z) > 0.55 ? PAL.beardSilver : PAL.beardShade),
      );
      // Recessed interior tongue strictly enclosed inside closed jaw above chin/beard (y<=49 stays solid chin/beard)
      for (let z = 38; z <= 40; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          const ax = Math.abs(x);
          const yTop = ax === 0 ? 50 : ax === 1 ? 51 : 53;
          for (let y = yTop + 1; y <= 53; y += 1) g.clear(x - a, y - b, z - c);
          if (ax <= 1) {
            point(x, yTop, z, PAL.tongue);
          } else {
            for (let y = 50; y <= yTop; y += 1) point(x, y, z, goatCoatShade(x, y, z, -0.3, x / 3));
          }
        }
      }
    });
  }

  // 7. FLARED GOAT EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 5, 57, 30], [s * 5 - 7, 54, 26], [s * 5 + 8, 63, 33], (draw) => {
      draw.rod(
        [
          [s * 5.2, 57.4, 30.0, 1.8],
          [s * 9.6, 59.5, 29.0, 1.5],
          [s * 12.0, 60.5, 28.4, 1.0],
        ],
        (x, y, z) => (z >= 30 ? PAL.ivoryCoat : PAL.espresso),
      );
    });
  }

  // 8. SHORT PERKY UPTURNED GOAT TAIL (`tail_0` -> `tail_1`)
  part('tail_0', 'pelvis', [0, 43, -23], [-4, 41, -28], [4, 51, -21], (draw) => {
    draw.rod([[0, 43.2, -23.0, 2.2], [0, 48.0, -25.8, 2.0]], PAL.espresso);
  });
  part('tail_1', 'tail_0', [0, 48, -26], [-4, 47, -29], [4, 55, -23], (draw) => {
    draw.rod([[0, 48.0, -25.8, 1.9], [0, 52.8, -26.5, 1.4]], (x, y, z) => (
      z <= -26 ? PAL.ivoryCoat : PAL.espresso
    ));
  });

  // 9. FOUR STURDY CLIMBING LEGS WITH CLOVEN DARK HOOVES FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 7.0;
      const lz = front ? 11 : -16;
      const kneeZ = lz + (front ? -1.5 : 3.0);

      part(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 32, lz], [lx - 5, 17, lz - 6], [lx + 5, 37, lz + 6], (draw) => {
        draw.rod(
          [
            [lx, 34.0, lz, 3.6],
            [lx, 26.0, (lz + kneeZ) * 0.5, 3.0],
            [lx, 18.5, kneeZ, 2.6],
          ],
          (x, y) => (y > 26 ? PAL.taupeCoat : PAL.espresso),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 18, kneeZ], [lx - 4, 4, lz - 5], [lx + 4, 21, lz + 6], (draw) => {
        draw.rod(
          [
            [lx, 18.5, kneeZ, 2.4],
            [lx, 11.5, (kneeZ + lz + 1) * 0.5, 2.1],
            [lx, 5.2, lz + 1, 2.0],
          ],
          PAL.charcoalDark,
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 5, lz + 1], [lx - 4, 0, lz - 2], [lx + 4, 7, lz + 6], (draw) => {
        draw.rod([[lx, 5.2, lz + 1.0, 2.0], [lx, 3.5, lz + 1.4, 2.1]], PAL.charcoalDark);
        // Split cloven dark mountain hooves resting flat on y = 0
        for (const toe of [-1, 1]) {
          fillBox(draw, lx + toe * 1.2 - 0.8, 0, lz - 1, lx + toe * 1.2 + 0.8, 3, lz + 3, (x, y) => (
            y >= 3 ? PAL.hoofRim : PAL.hoofDark
          ));
        }
      });
    }
  }

  const handle = kernel.complete();
  handle.motionFit = ctx.motionFit ?? MOTION_FIT;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildCurvedHornGoatRig(ASSET_ID, ctx);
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

const GOAT_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '弯角黑山羊',
  nameEn: 'Curved-Horn Black Goat',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildCurvedHornGoatRig(ASSET_ID, {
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
  name: '弯角黑山羊',
  nameEn: 'Curved-Horn Black Goat',
  lore: '爱嚼灌木嫩枝并常去盐砖架舔食矿盐，隔日产出浓醇羊奶，善在碎石坡栏间攀跳。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'commonwealth_copperanvil',
  tags: Object.freeze(['fauna', 'ranch', 'livestock', 'goat', 'dairy', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 52,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'soft_fur']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.12,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'curved_horn_goat',
    animateStates: AVAILABLE_ACTIONS,
  }),
  livestockYieldMeta: Object.freeze({
    produceItemTag: 'rich_goat_milk',
    yieldIntervalDays: 2,
    feedTag: 'mountain_shrub_twigs',
    shelterPreference: 'sloped_timber_pen',
    tameDifficultyDc: 10,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: GOAT_ARCHETYPE_INSTANCE,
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
