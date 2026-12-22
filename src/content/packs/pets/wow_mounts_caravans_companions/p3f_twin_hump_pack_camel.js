/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_twin_hump_pack_camel.js
 * Session 5 Phase 3 (Wave P3F04 / Seat neon03) standalone Creature V3.2 module:
 * `c6_mnt_twin_hump_pack_camel` (pack_c6_wow_mounts_caravans_companions).
 *
 * Sculpted Twin-Hump Caravan Pack Camel (`双峰驮驼`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` Bactrian camel
 *   body, twin wool-capped humps, U-curved shaggy neck, and hooded-brow head.
 * - `oralSculpt` articulated herbivore muzzle & jaw (`oral: mouth.meta`).
 * - Geometric crimson-gold-teal woven desert carpet draped across the saddle
 *   valley, willow wood pack frame with rolled carpet/bales, side cargo crates,
 *   sealed water casks, crimson halter, and hanging brass caravan bell.
 * - Four tall knobby-kneed legs with broad cushioned 2-toed sand-pads flush
 *   at y = 0, wired with `JointConstraints` and `ungulate` `MOTION_FIT`.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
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
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.11,
        0.044,
        0.066
      ],
      "max": [
        -0.088,
        0.11,
        0.132
      ]
    },
    "center": [
      -0.099,
      0.077,
      0.099
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#7c5b3e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.11,
        0.044,
        0.066
      ],
      "max": [
        0.132,
        0.11,
        0.132
      ]
    },
    "center": [
      0.121,
      0.077,
      0.099
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#7c5b3e",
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


export const ASSET_ID = 'c6_mnt_twin_hump_pack_camel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.022;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.28, 0.22, 0.16]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.11, 0.044, 0.066], max: [-0.088, 0.11, 0.132] }, center: [-0.099, 0.077, 0.099], facing: [-1, 0, 0], voxelSize: 0.022, pupilShape: 'HorizontalRect', irisHex: '#1d1916', eyelidHex: '#7c5b3e', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.11, 0.044, 0.066], max: [0.132, 0.11, 0.132] }, center: [0.121, 0.077, 0.099], facing: [1, 0, 0], voxelSize: 0.022, pupilShape: 'HorizontalRect', irisHex: '#1d1916', eyelidHex: '#7c5b3e', nocturnal: false },
]);

export const INTELLIGENCE_TIER = 'Low';
export const ATTACK_STYLE = 'horn_butt';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  hearing: 'deer',
  idle: 'graze',
  strideHz: 1.48,
  breathHz: 0.40,
  breath: 0.015,
  sway: 0.036,
  lateral: 0.020,
  counter: 0.030,
  tailLag: 0.42,
  crestLag: 0.22,
  curiosity: 0.18,
  windup: 0.36,
  strike: 0.20,
  recovery: 0.44,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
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
      at: Object.freeze([0, -0.11, 0.022]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -0.11, 0.022]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -0.11, 0.022]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -0.11, 0.022]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'saddle',
      bone: 'torso',
      at: Object.freeze([0, 0.32, 0.04]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -0.04, 0.38]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'caravan_bell',
      bone: 'neck_0',
      at: Object.freeze([0, -0.24, 0.22]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const CAMEL_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.18, 0.18], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.65], ry: [-0.48, 0.48], rz: [-0.25, 0.25] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.42, 0.68], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.58], ry: [-0.52, 0.52], rz: [-0.26, 0.26] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.22, 0.22], ry: [-0.25, 0.25], rz: [-0.32, 0.32] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.22, 0.22], ry: [-0.25, 0.25], rz: [-0.32, 0.32] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.45], ry: [-0.45, 0.45], rz: [-0.35, 0.35] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.4, 0.5], ry: [-0.52, 0.52], rz: [-0.4, 0.4] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.18, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FL_foot: jointLimits('leg_FL_foot', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.18, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR_foot: jointLimits('leg_FR_foot', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.18, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL_foot: jointLimits('leg_BL_foot', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.65, 0.65], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.18, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR_foot: jointLimits('leg_BR_foot', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
});

const PAL = Object.freeze({
  coatMain: 0xc69b63,
  coatDark: 0x99703e,
  coatLight: 0xe3c698,
  wool: 0x6f4b27,
  woolDeep: 0x52351a,
  hoof: 0x483627,
  padSole: 0x33251a,
  sclera: 0xf3ecdc,
  eye: 0x1d1916,
  nostril: 0x38281c,
  rug: 0x962222,
  rugDeep: 0x6e1616,
  trim: 0xdfaf44,
  teal: 0x1e6b68,
  leather: 0x5f3d22,
  leatherDark: 0x422915,
  wood: 0x8a5b34,
  woodDark: 0x633f22,
  bale: 0xd4be98,
  baleShade: 0xb39b74,
  metal: 0xc89632,
  metalBright: 0xebbf54,
  gum: 0x2e2420,
  palate: 0x6e3636,
  tongue: 0xc77575,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous trunk & lower neck profile (z = -34..33)
const TRUNK_PROFILE = axialProfile([
  [-34, 53.0, 5.2, 6.2],
  [-28, 54.0, 11.2, 11.5],
  [-17, 55.0, 13.0, 13.2],
  [-6, 54.0, 12.8, 12.8],
  [6, 54.2, 14.0, 14.6],
  [18, 53.0, 12.6, 13.4],
  [24, 49.0, 8.8, 9.6],
  [33, 44.5, 6.8, 8.0],
]);

// Continuous Bactrian head & elongated camel muzzle profile (z = 38..58)
const HEAD_PROFILE = axialProfile([
  [38, 69.2, 5.0, 5.2],
  [43, 69.8, 5.8, 5.8],
  [49, 68.0, 4.6, 4.5],
  [54, 66.8, 3.8, 3.6],
  [58, 66.2, 3.0, 2.8],
]);

function camelCoatShade(x, y, z, v = 0) {
  const n = hash3(x + 7, y + 19, z + 31);
  if (v < -0.52 && z > -10 && z < 34) {
    return n > 0.62 ? PAL.woolDeep : PAL.wool;
  }
  if (v > 0.62) {
    return n > 0.58 ? PAL.coatLight : PAL.coatMain;
  }
  return n > 0.72 ? PAL.coatLight : n < 0.25 ? PAL.coatDark : PAL.coatMain;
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

function sculptCamelHump(draw, zCenter, yBase, yTop, rxBase, rzBase) {
  // Continuous lofted vertical camel hump dome with thick shaggy wool cap
  for (let y = yBase; y <= yTop; y++) {
    const t = (y - yBase) / Math.max(1, yTop - yBase);
    const taper = Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
    const rx = rxBase * taper;
    const rz = rzBase * taper;
    const zShift = (t - 0.3) * 1.2;
    const ix0 = Math.floor(-rx);
    const ix1 = Math.ceil(rx);
    const iz0 = Math.floor(zCenter + zShift - rz);
    const iz1 = Math.ceil(zCenter + zShift + rz);
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        const nx = x / Math.max(0.5, rx);
        const nz = (z - (zCenter + zShift)) / Math.max(0.5, rz);
        if (nx * nx + nz * nz > 1) continue;
        const n = hash3(x + 3, y + 11, z + 23);
        const col = t > 0.65
          ? (n > 0.55 ? PAL.wool : PAL.woolDeep)
          : t > 0.38
            ? (n > 0.6 ? PAL.coatDark : PAL.coatMain)
            : (n > 0.65 ? PAL.coatLight : PAL.coatMain);
        draw.point(x, y, z, col);
      }
    }
  }
}

function buildTwinHumpPackCamelRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated herbivore split-lip camel muzzle via oralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 65.4, 46],
    lip: (z) => 65.8 - 0.08 * (z - 46),
    tip: 57,
    skin: (x, y, z, ny) => (ny > 0.55 ? PAL.coatLight : PAL.coatMain),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plugs across trunk & neck joints
  const plugTorso = loftSocketPlug(TRUNK_PROFILE, -6, -1, 0.36, 3);
  const plugNeck0 = loftSocketPlug(TRUNK_PROFILE, 20, -1, 0.38, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: CAMEL_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.34;
        else if (n.name === 'neck_1') n.rotation.x += 0.42;
        else if (n.name === 'head') n.rotation.x += 0.24 + 0.06 * Math.sin(3.0 * t);
      }
    },
  });

  const part = sculptor(kernel);

  // 1. PELVIS + REAR BACTRIAN HUMP (z = -34..-6)
  part('pelvis', 'root', [0, 54, -20], [-18, 38, -36], [18, 84, -2], (draw) => {
    draw.loft(TRUNK_PROFILE, -34, -6, camelCoatShade);
    sculptCamelHump(draw, -17, 63, 81, 8.6, 9.2);
  });

  // 2. TORSO + FRONT HUMP + GEOMETRIC CARAVAN CARPET + WILLOW PACK FRAME, CRATES & WATER CASKS
  part('torso', 'pelvis', [0, 54, -6], [-26, 36, -12], [26, 86, 24], (draw) => {
    plugTorso.draw(draw.loft, PAL.coatMain);
    draw.loft(TRUNK_PROFILE, -6, 20, camelCoatShade);
    sculptCamelHump(draw, 13, 64, 83, 8.8, 9.0);

    // Geometric crimson-gold-teal woven desert caravan blanket draped across saddle valley
    for (let z = -9; z <= 8; z++) {
      const [cy, rx, ry] = TRUNK_PROFILE(z);
      const topY = Math.round(cy + ry);
      for (let x = -16; x <= 16; x++) {
        const ax = Math.abs(x);
        if (ax > Math.ceil(rx + 2)) continue;
        const drop = Math.max(0, Math.round((ax - rx * 0.42) * 0.95));
        const ySurf = topY - drop;
        const isEdge = z === -9 || z === 8 || ax >= Math.ceil(rx + 1);
        const isDiamond = (Math.abs(x) + Math.abs(z)) % 5 === 0;
        const col = isEdge ? PAL.trim : isDiamond ? PAL.teal : (Math.abs(x + z) % 3 === 0 ? PAL.rugDeep : PAL.rug);
        draw.point(x, ySurf + 1, z, col);
        draw.point(x, ySurf + 2, z, isEdge ? PAL.trim : col);
      }
    }

    // Willow wood pack frame & rolled desert carpet resting in saddle valley between humps
    fillBox(draw, -11, 68, -6, 11, 71, 5, (x, y, z) => (
      hash3(x, y, z) > 0.55 ? PAL.wood : PAL.woodDark
    ));
    draw.rod([[-12.0, 72.5, -1.0, 3.2], [0.0, 72.8, -1.0, 3.3], [12.0, 72.5, -1.0, 3.2]], (x, y, z) => (
      Math.abs(x) % 5 === 0 ? PAL.trim : Math.abs(z) % 2 === 0 ? PAL.rug : PAL.bale
    ));

    // Twin side spice cargo crates & sealed cylindrical desert water casks strapped to flanks
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -22 : 16;
      const x1 = s < 0 ? -16 : 22;
      fillBox(draw, x0, 47, -8, x1, 61, 7, (x, y, z) => {
        if (y === 53 || y === 54 || Math.abs(z) === 5) return PAL.leatherDark;
        return hash3(x, y, z) > 0.6 ? PAL.wood : PAL.woodDark;
      });
      // Sealed desert water-skin / wooden cask lashed forward of each crate
      draw.rod(
        [
          [s * 17.5, 46.5, 11.5, 4.0],
          [s * 17.5, 52.0, 11.5, 4.4],
          [s * 17.5, 57.5, 11.5, 4.0],
        ],
        (x, y) => (y === 49 || y === 55 ? PAL.metal : PAL.leather),
      );
    }
  });

  // 3. NECK_0 (sweeping downward U-curve of Bactrian neck + hanging brass caravan bell)
  part('neck_0', 'torso', [0, 51, 20], [-11, 34, 15], [11, 61, 37], (draw) => {
    plugNeck0.draw(draw.loft, PAL.coatMain);
    draw.loft(TRUNK_PROFILE, 20, 33, camelCoatShade);
    // Shaggy throat wool fringe under lower neck curve
    draw.rod([[0, 43.0, 24.0, 3.2], [0, 39.0, 30.0, 3.0]], PAL.wool);
    // Hanging brass caravan bell on leather strap
    draw.rod(
      [
        [0, 40.5, 31.0, 1.8],
        [0, 37.5, 31.2, 2.5],
        [0, 35.5, 31.4, 2.8],
      ],
      (x, y) => (y <= 36 ? PAL.metalBright : PAL.metal),
    );
  });

  // 4. NECK_1 (proudly rising upper curve of Bactrian neck with thick shaggy wool mane)
  part('neck_1', 'neck_0', [0, 45, 33], [-10, 40, 28], [10, 73, 46], (draw) => {
    draw.rod(
      [
        [0, 45.0, 33.0, 6.8],
        [0, 52.0, 36.5, 6.2],
        [0, 60.5, 39.2, 5.6],
        [0, 68.5, 41.0, 5.2],
      ],
      (x, y, z) => {
        if (y < 55 && z > 35) return PAL.wool;
        return hash3(x, y, z) > 0.65 ? PAL.coatLight : PAL.coatMain;
      },
    );
    // Thick woolly throat beard along anterior rising neck
    draw.rod([[0, 47.0, 39.0, 3.0], [0, 55.0, 42.0, 2.6], [0, 62.0, 43.0, 2.0]], PAL.woolDeep);
  });


function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = 1) => {
      if (color != null) g.set(x - a, y - b, z - c, color, mat);
    };
    const rod = (nodes, color, mat = 1) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: mat, stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, mat = 1) => {
      const z0 = Math.min(from, to);
      const z1 = Math.max(from, to);
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = profile(z);
        const m = Math.ceil(rx);
        const n = Math.ceil(ry);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            const x = dx;
            const y = Math.round(cy) + dy;
            const d = Math.hypot(dx / Math.max(0.5, rx), dy / Math.max(0.5, ry));
            if (d > 1) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], res[1] ?? mat);
            else g.set(x - a, y - b, z - c, res, mat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

  // 5. HEAD (noble camel head, hooded brow ridges, Option B living eyes, crimson halter, oralSculpt muzzle)
  sculptBoneWithMat(kernel, 'head', 'neck_1', [0, 68, 41], [-11, 62, 36], [11, 78, 60], (draw) => {
    draw.loft(HEAD_PROFILE, 38, 58, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.palate || col === PAL.gum) {
        return PAL.coatMain;
      }
      return col;
    });
    mouth.dentition(draw, true);
    // Seal interior-only oral throat back-wall (z = 46..47) wrapped in natural sand-camel coat
    for (let z = 45; z <= 47; z++) {
      for (let x = -3; x <= 3; x++) draw.point(x, 62, z, PAL.coatDark);
      for (let y = 63; y <= 67; y++) {
        for (const sx of [-3, 3]) draw.point(sx, y, z, PAL.coatMain);
        for (let x = -2; x <= 2; x++) {
          draw.point(x, y, z, z >= 46 ? mouth.meta.throat : PAL.coatMain);
        }
      }
    }
    // Interior-only vaulted palate roof (z = 53..54)
    for (let z = 53; z <= 54; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 68 : 66;
        for (let y = 62; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 2) {
          for (let y = 66; y <= 68; y++) draw.point(x, y, z, PAL.coatMain);
        } else {
          draw.point(x, 68, z, ax === 0 ? PAL.palate : PAL.coatMain);
          draw.point(x, 69, z, PAL.coatMain);
        }
      }
    }

    // Woolly crown tuft between ears
    draw.rod([[0, 74.0, 40.5, 3.2], [0, 75.2, 42.5, 2.8]], PAL.wool);

    // Option B micro-recessed camel eyes (eye_cornea) + hooded desert upper eyelid shutter (eyelid_skin)
    for (const s of [-1, 1]) {
      for (let z = 44; z <= 46; z++) {
        for (let y = 70; y <= 72; y++) {
          draw.clear(s * 6, y, z);
          draw.point(s * 4, y, z, PAL.eye, 1);
          const col = (z === 44 && y === 71) ? PAL.sclera : PAL.eye;
          draw.point(s * 5, y, z, col, 'eye_cornea');
        }
      }
      for (let z = 43; z <= 47; z++) {
        for (const y of [73, 74]) {
          draw.point(s * 5, y, z, PAL.coatDark, 'eyelid_skin');
          draw.point(s * 6, y, z, PAL.coatDark, 'eyelid_skin');
        }
      }
      // Crimson desert halter cheek straps
      draw.rod([[s * 5.2, 70.5, 41.0, 0.9], [s * 4.4, 67.2, 52.0, 0.9]], PAL.rug);
    }
    // Crimson halter noseband with brass ring
    draw.rod([[-4.4, 67.4, 52.0, 0.9], [4.4, 67.4, 52.0, 0.9]], PAL.rug);
    draw.point(0, 68, 53, PAL.metalBright);

    // Slanted desert nostrils at muzzle tip
    for (const s of [-1, 1]) {
      draw.point(s * 2, 67, 58, PAL.nostril);
    }
  });

  // 6. JAW (articulated lower camel jaw carved by oralSculpt)
  sculptBoneWithMat(kernel, 'jaw', 'head', [0, 65, 46], [-6, 61, 44], [6, 68, 58], (draw) => {
    draw.loft(HEAD_PROFILE, 45, 57, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.tongue || col === PAL.gum) {
        return PAL.coatMain;
      }
      return col;
    });
    mouth.dentition(draw, false);
    for (let z = 53; z <= 54; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = ax === 2 ? 65 : 63;
        for (let y = floorY + 1; y <= 68; y++) draw.clear(x, y, z);
        if (ax === 2) {
          for (let y = 62; y <= 65; y++) draw.point(x, y, z, PAL.coatMain);
        } else {
          draw.point(x, 62, z, PAL.coatDark);
          draw.point(x, 63, z, ax === 0 ? PAL.tongue : PAL.coatMain);
        }
      }
    }
    for (let z = 55; z <= 57; z++) {
      for (let x = -1; x <= 1; x++) draw.point(x, 63, z, PAL.coatMain);
    }
  });

  // 7. SMALL ROUNDED CAMEL EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const eLoX = s < 0 ? -10 : 1;
    const eHiX = s < 0 ? -1 : 10;
    part(`ear_${side}`, 'head', [s * 5, 73, 40], [eLoX, 69, 36], [eHiX, 79, 43], (draw) => {
      draw.rod([[s * 3.0, 71.5, 40.0, 2.2], [s * 5.0, 73.2, 40.0, 1.8], [s * 7.2, 76.0, 39.2, 1.5]], PAL.wool);
    });
  }

  // 8. TUFTED CAMEL TAIL (`tail_0` -> `tail_1`)
  part('tail_0', 'pelvis', [0, 52, -33], [-4, 38, -39], [4, 55, -29], (draw) => {
    draw.rod([[0, 52.5, -31.0, 2.6], [0, 52.0, -33.0, 2.2], [0, 41.0, -36.0, 1.8]], PAL.coatDark);
  });
  part('tail_1', 'tail_0', [0, 41, -36], [-5, 29, -40], [5, 45, -33], (draw) => {
    draw.rod([[0, 42.5, -35.5, 2.2], [0, 41.0, -36.0, 1.9], [0, 32.0, -36.8, 2.8]], PAL.woolDeep);
  });

  // 9. FOUR TALL KNOBBY-KNEED LEGS WITH BROAD CUSHIONED 2-TOED SAND-PADS AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 8;
      const lz = front ? 17 : -22;
      const kneeZ = lz + (front ? -2 : 4);

      part(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 46, lz], [lx - 7, 22, lz - 7], [lx + 7, 56, lz + 7], (draw) => {
        draw.rod(
          [
            [s * 6.5, 52.0, lz, 5.4],
            [lx, 48.0, lz, 4.8],
            [lx, 36.0, (lz + kneeZ) * 0.5, 3.8],
            [lx, 25.0, kneeZ, 3.4],
          ],
          (x, y) => (y <= 28 ? PAL.wool : PAL.coatMain),
        );
        // Knobby wool-tufted camel knee callus
        draw.rod([[lx, 25.2, kneeZ - 0.5, 3.8], [lx, 25.2, kneeZ + 1.0, 3.4]], PAL.wool);
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 25, kneeZ], [lx - 5, 4, lz - 6], [lx + 5, 30, lz + 7], (draw) => {
        draw.rod(
          [
            [lx, 26.8, kneeZ, 3.2],
            [lx, 25.2, kneeZ, 2.8],
            [lx, 15.0, (kneeZ + lz + 1) * 0.5, 2.5],
            [lx, 5.2, lz + 1, 2.4],
          ],
          PAL.coatLight,
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 5, lz + 1], [lx - 6, 0, lz - 4], [lx + 6, 10, lz + 8], (draw) => {
        // Broad cushioned 2-toed desert sand-pad resting flat at y = 0
        fillBox(draw, lx - 4, 0, lz - 2, lx + 4, 3, lz + 5, (x, y, z) => {
          if (y === 0) return PAL.padSole;
          if (x === Math.round(lx) && z >= lz + 3) return PAL.padSole; // twin-toe cleft
          return PAL.hoof;
        });
        draw.rod([[lx, 6.8, lz + 1.0, 2.8], [lx, 5.2, lz + 1.0, 2.5], [lx, 3.2, lz + 1.5, 3.2]], PAL.coatDark);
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
  const handle = buildTwinHumpPackCamelRig(ASSET_ID, ctx);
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

const CAMEL_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '双峰驮驼',
  nameEn: 'Twin-Hump Caravan Pack Camel',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildTwinHumpPackCamelRig(ASSET_ID, {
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
  name: '双峰驮驼',
  nameEn: 'Twin-Hump Caravan Pack Camel',
  lore: '荒漠商队主力双峰驮兽，两峰间架设柳木货鞍并挂载四只密封水桶，宽厚肉掌踩踏流沙不陷且数日耐渴。',
  category: 'fauna',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'neutral_steppe_nomad_khanate',
  tags: Object.freeze(['pets', 'mount', 'fauna', 'pack_camel', 'caravan_beast', 'desert_freight']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 62,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'woven_cloth', 'metallic_forged']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.35,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'twin_hump_pack_camel',
    animateStates: AVAILABLE_ACTIONS,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'saddle_rider_primary',
      socketType: 'mount_saddle',
      localPosition: Object.freeze({ x: 0, y: 0.858, z: 0 }),
    }),
    Object.freeze({
      socketId: 'flank_pack_pannier',
      socketType: 'cargo_pannier',
      localPosition: Object.freeze({ x: 0.36, y: 1.05, z: 0 }),
    }),
  ]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: CAMEL_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
