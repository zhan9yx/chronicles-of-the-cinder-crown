/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_blackhorn_plate_rhino.js
 * Session 5 Phase 3 (Wave P3F20 / Seat neon04) standalone Creature V3.2 module:
 * `c9_pet_blackhorn_plate_rhino` (pack_c9_rare_color_morph_companions).
 *
 * Blackhorn Plate Rhino (黑角重甲犀):
 * - Heavy armored rare-morph quadruped mount sculpted with continuous
 *   `axialProfile` + `loft` + `loftSocketPlug`: pleated slate-iron natural
 *   dermal armor plates (shoulder, rib, and rump blocks separated by deep
 *   skin folds with dark-bronze tubercle highlights), heavy stitched leather
 *   war saddle with bronze buckles and girth strap, thick pleated neck
 *   (`neck_0` -> `neck_1`), low-slung armored skull with curved obsidian
 *   main nasal horn and secondary frontal horn, tubular cupped ears
 *   (`ear_L`, `ear_R`), broad muzzle with `oralSculpt` molars and articulated
 *   jaw (`oral: mouth.meta`), and short bristled tufted tail
 *   (`tail_0` -> `tail_1` -> `tail_2`).
 * - Pillar-like 3-segment columnar legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower`
 *   -> `hoof_{FL,FR,BL,BR}`) with broad three-toed heavy hooves grounded flush
 *   at y = 0, wired with `JointConstraints` and `motionFit` (`preset: 'heavy'`,
 *   `muzzle` anchor) for `graze`, `attack_charge`, and `attack_stomp`.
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
  dignityTier: "ApexRegal",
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
        -0.184,
        -0.069,
        0.23
      ],
      "max": [
        -0.161,
        -0.023,
        0.299
      ]
    },
    "center": [
      -0.1725,
      -0.046,
      0.2645
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.023,
    "pupilShape": "Round",
    "irisHex": "#e8b654",
    "eyelidHex": "#2d3238",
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
        0.184,
        -0.069,
        0.23
      ],
      "max": [
        0.207,
        -0.023,
        0.299
      ]
    },
    "center": [
      0.1955,
      -0.046,
      0.2645
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.023,
    "pupilShape": "Round",
    "irisHex": "#e8b654",
    "eyelidHex": "#2d3238",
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


export const ASSET_ID = 'c9_pet_blackhorn_plate_rhino';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.023;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.85, 0.47, 0.02]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 }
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.184, -0.069, 0.23], max: [-0.161, -0.023, 0.299] }, center: [-0.1725, -0.046, 0.2645], facing: [-1, 0, 0], voxelSize: 0.023, pupilShape: 'Round', irisHex: '#d97706', eyelidHex: '#2d3238', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.184, -0.069, 0.23], max: [0.207, -0.023, 0.299] }, center: [0.1955, -0.046, 0.2645], facing: [1, 0, 0], voxelSize: 0.023, pupilShape: 'Round', irisHex: '#d97706', eyelidHex: '#2d3238', nocturnal: false },
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.08,
  breathHz: 0.26,
  breath: 0.008,
  sway: 0.048,
  counter: 0.045,
  curiosity: 0.12,
  tailLag: 0.48,
  crestLag: 0.14,
  anatomicalPreset: 'ungulate',
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['graze', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Three-toed heavy hoof pivot sits at y = 6 voxels (0.138m); sole rests flush at y = 0.
// Head pivot sits at [0, 44, 38]; broad muzzle tip sits at [0, 32, 66] -> local [0, -12, 28] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -12 * VOXEL_SIZE, 28 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const PAL = Object.freeze({
  // Pleated slate-iron natural rhino dermal armor plates
  hideDeep: 0x353a44,
  hidePlate: 0x4b525e,
  hideMid: 0x5c6472,
  hideHighlight: 0x717a8a,
  foldCrease: 0x252930,
  bellySlate: 0x626a76,
  // Dark-bronze / ochre dermal tubercles & armor-fold highlights
  rivetBronze: 0xa8581b,
  rivetWarm: 0xc27832,
  // Curved obsidian nasal horns
  hornObsidian: 0x161922,
  hornSheen: 0x2b3140,
  hornTip: 0x0f1218,
  hornBand: 0xb45309,
  // Heavy stitched leather war saddle & bronze hardware
  saddleDark: 0x4a2c18,
  saddleLeather: 0x6b3e22,
  saddleTrim: 0x8c532e,
  blanketRed: 0x7f1d1d,
  bronzeBuckle: 0xd97706,
  bronzeBright: 0xf59e0b,
  // Three-toed heavy hooves & tail tuft
  hoofHorn: 0x2c2724,
  hoofRim: 0x443d37,
  tailTuft: 0x1f232b,
  // Fierce deep-set amber eyes & ear interior
  eyeIris: 0xd97706,
  eyePupil: 0x111318,
  eyeGlint: 0xfef3c7,
  earInner: 0x3f3a3e,
  // Oral cavity, molars & tongue
  palate: 0x8f4d56,
  gum: 0x2e2420,
  tongue: 0xd18a91,
  molarIvory: 0xe7dfd1,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Pleated slate-iron rhino armor hide with distinct shoulder/rib/rump folds and bronze tubercle studs
function shadeRhinoHide(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);

  // Heavy deep dermal armor folds separating shoulder plate (z ~ 17), rib plate, and rump plate (z ~ -14)
  const shoulderFold = Math.abs(z - 17) <= 1.2 && y > 24 && y < 56;
  const rumpFold = Math.abs(z + 14) <= 1.2 && y > 24 && y < 54;
  const neckFold = (Math.abs(z - 28) <= 1.0 || Math.abs(z - 34) <= 1.0) && y < 50;
  if (shoulderFold || rumpFold || neckFold) {
    return n > 0.72 ? PAL.rivetBronze : PAL.foldCrease;
  }

  // Dark-bronze dermal tubercle rivet studs lining the edges of the shoulder and rump armor plates
  const nearFoldEdge =
    (Math.abs(z - 15) <= 0.7 || Math.abs(z - 19) <= 0.7 || Math.abs(z + 12) <= 0.7 || Math.abs(z + 16) <= 0.7) &&
    Math.abs(nx) > 0.45 &&
    y > 28 &&
    y < 52 &&
    ((y % 4) === 0);
  if (nearFoldEdge) {
    return n > 0.4 ? PAL.rivetBronze : PAL.rivetWarm;
  }

  // Thick leather girth strap wrapping around the ribcage beneath the saddle (z = 2..6)
  if (z >= 2 && z <= 6 && y <= 50 && Math.abs(nx) > 0.55) {
    if (y >= 34 && y <= 37 && z === 4) return PAL.bronzeBuckle;
    return z === 2 || z === 6 ? PAL.saddleDark : PAL.saddleLeather;
  }

  // Broad dorsal armor highlight along spine ridge
  if (ny > 0.65) {
    return n > 0.55 ? PAL.hideHighlight : PAL.hideMid;
  }
  // Lighter warm-slate underside
  if (ny < -0.45) {
    return n > 0.5 ? PAL.bellySlate : PAL.hidePlate;
  }
  // Pebbled armored flank plates
  if (n > 0.86) return PAL.hideHighlight;
  if (n < 0.22) return PAL.hideDeep;
  return n > 0.5 ? PAL.hideMid : PAL.hidePlate;
}

function shadeRhinoHead(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Subtle dark-iron forehead plate & brow ridge shading
  if (z >= 44 && z <= 56 && ny > 0.45) {
    return n > 0.5 ? PAL.hideDeep : PAL.hidePlate;
  }
  // Thick leathery muzzle pad
  if (z >= 60) {
    return n > 0.5 ? PAL.foldCrease : PAL.hideDeep;
  }
  // Cheek skin creases
  if (Math.abs(nx) > 0.6 && (z === 45 || z === 51)) {
    return PAL.foldCrease;
  }
  return n > 0.6 ? PAL.hideMid : PAL.hidePlate;
}

function shadeRhinoLeg(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  // Heavy pleated knee/elbow skin rings around y = 17..19 and y = 25..27
  if (y === 18 || y === 26) {
    return n > 0.7 ? PAL.rivetBronze : PAL.foldCrease;
  }
  if (y <= 9) return n > 0.5 ? PAL.hideDeep : PAL.foldCrease;
  return ny > 0.2 ? PAL.hideMid : n > 0.5 ? PAL.hidePlate : PAL.hideDeep;
}

// Massive low-slung barrel rhinoceros torso & thick neck
const BODY_PROFILE = axialProfile([
  [-36, 40.0, 5.2, 5.0],
  [-30, 41.5, 11.2, 10.6],
  [-22, 42.5, 14.4, 13.8],
  [-12, 42.0, 15.6, 15.0],
  [0, 41.5, 16.2, 15.8],
  [12, 42.5, 16.4, 16.2],
  [20, 44.0, 15.2, 15.4],
  [28, 43.5, 12.6, 12.8],
  [35, 43.0, 10.8, 11.0],
  [41, 42.5, 9.4, 9.6],
]);

// Broad armored rhinoceros head with wide jaw and prehensile lip
// 20-voxel oral span (hinge z = 46 .. tip z = 66) for zero-defect roof/trough relief
const HEAD_PROFILE = axialProfile([
  [30, 42.2, 7.2, 7.4],
  [36, 42.2, 7.2, 7.4],
  [40, 42.8, 7.8, 8.0],
  [44, 41.8, 8.4, 8.6],
  [48, 39.8, 7.4, 7.4],
  [52, 37.4, 6.6, 6.6],
  [56, 35.0, 5.8, 5.8],
  [60, 32.8, 5.2, 5.0],
  [63, 31.0, 4.6, 4.2],
  [66, 29.6, 3.8, 3.2],
  [68, 28.8, 2.6, 2.2],
]);

// Short sturdy tapered rhino tail
const TAIL_PROFILE = axialProfile([
  [-52, 26.0, 1.6, 1.6],
  [-47, 30.0, 2.0, 2.0],
  [-41, 35.0, 2.5, 2.5],
  [-35, 39.0, 3.2, 3.2],
  [-30, 40.5, 3.8, 3.8],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.14, 0.14], ry: [-0.14, 0.14], rz: [-0.1, 0.1], bend: 0.18 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.42], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.32 }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.24, 0.42], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.3 }),
    head: jointLimits('head', false, { rx: [-0.26, 0.42], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.32 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.3, 0.3], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.3, 0.3], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.32], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.34 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.24, 0.24], bend: 0.38 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.48, 0.56], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.44 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.72], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.48 }),
    hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.36 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.48, 0.56], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.44 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.72], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.48 }),
    hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.36 }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.48, 0.54], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.44 }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.66, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.48 }),
    hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.36 }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.48, 0.54], ry: [-0.14, 0.14], rz: [-0.16, 0.16], bend: 0.44 }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.66, 0], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.48 }),
    hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.12, 0.12], bend: 0.36 }),
  };
}

function buildRhinoRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated rhino mouth & broad molars via oralSculpt (20-voxel span)
  const hinge = [0, 38, 46];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge,
    lip: (z) => Math.round(38.0 - Math.max(0, z - 46) * 0.42),
    tip: 66,
    skin: shadeRhinoHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const torsoPlug = loftSocketPlug(BODY_PROFILE, 0, -1, 0.28, 3);
  const neck0Plug = loftSocketPlug(BODY_PROFILE, 24, -1, 0.36, 3);
  const neck1Plug = loftSocketPlug(BODY_PROFILE, 32, -1, 0.36, 3);
  const headPlug = loftSocketPlug(HEAD_PROFILE, 38, -1, 0.36, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -34, 1, 0.36, 2);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -41, 1, 0.4, 2);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: buildJointLimits(),
    motionFit,
    motionProfile,
    availableActions,
    lodStep: 2,
  });

  const part = sculptor(model);

  // 1. PELVIS (massive armored rump plate block, z = -35..2)
  part('pelvis', 'root', [0, 42, -16], [-18, 24, -37], [18, 59, 4], (draw) => {
    draw.loft(BODY_PROFILE, -35, 2, shadeRhinoHide);
    // Raised armored rump plate ridge across rear hips
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 10.5, 48, -24, 3.0],
          [s * 13.0, 43, -15, 2.8],
        ],
        (x, y, z) => (z === -15 ? PAL.rivetBronze : PAL.hidePlate),
      );
    }
  });

  // 2. TORSO (broad ribcage, massive shoulder armor shield, & heavy leather war saddle with bronze buckles, z = 0..26)
  part('torso', 'pelvis', [0, 42, 0], [-19, 24, torsoPlug.from - 1], [19, 66, 28], (draw) => {
    torsoPlug.draw(draw.loft, () => PAL.hideDeep);
    draw.loft(BODY_PROFILE, 0, 26, shadeRhinoHide);

    // Massive raised shoulder dermal plate hump over withers
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 8.0, 52, 16, 4.2],
          [s * 13.0, 44, 18, 3.6],
          [s * 13.0, 34, 19, 3.2],
        ],
        (x, y) => (y % 5 === 0 ? PAL.rivetBronze : PAL.hidePlate),
      );
    }

    // Heavy leather war saddle with crimson saddle blanket, raised pommel/cantle, and bronze studs
    for (let z = -3; z <= 16; z++) {
      for (let x = -11; x <= 11; x++) {
        const ax = Math.abs(x);
        const [yc, rx, ry] = BODY_PROFILE(z);
        const normX = x / Math.max(1, rx);
        if (Math.abs(normX) > 0.85) continue;
        const ySurf = Math.round(yc + ry * Math.sqrt(Math.max(0.05, 1 - normX * normX)));

        // Crimson under-blanket border
        if (z === -3 || z === 16 || ax >= 10) {
          draw.point(x, ySurf + 1, z, PAL.blanketRed);
          continue;
        }
        // Thick saddle seat & side flaps
        const isTrim = ax === 9 || z === -2 || z === 15;
        const isRivet = (z === -1 || z === 14) && (ax === 4 || ax === 8);
        const col = isRivet ? PAL.bronzeBright : isTrim ? PAL.saddleTrim : PAL.saddleLeather;
        draw.point(x, ySurf + 1, z, col);
        if (ax <= 7) {
          draw.point(x, ySurf + 2, z, isRivet ? PAL.bronzeBuckle : PAL.saddleDark);
        }
      }
    }
    // Raised front pommel (z = 13..15) and rear cantle (z = -2..0) with bronze rim caps
    for (let x = -5; x <= 5; x++) {
      const arch = Math.round(2.5 * (1 - (x / 6) * (x / 6)));
      for (let dy = 0; dy <= arch; dy++) {
        const col = dy === arch ? PAL.bronzeBuckle : PAL.saddleDark;
        draw.point(x, 60 + dy, 14, col);
        draw.point(x, 59 + dy, -1, col);
      }
    }
  });

  // 3. NECK_0 (heavy pleated base of rhinoceros neck, z = 24..33)
  part('neck_0', 'torso', [0, 44, 24], [-15, 28, neck0Plug.from - 1], [15, 60, 35], (draw) => {
    neck0Plug.draw(draw.loft, () => PAL.hideDeep);
    draw.loft(BODY_PROFILE, 24, 33, shadeRhinoHide);
    // Thick armored neck crest fold
    draw.rod(
      [
        [0, 56, 25, 4.0],
        [0, 55, 32, 3.6],
      ],
      () => PAL.hidePlate,
    );
  });

  // 4. NECK_1 (upper pleated neck collar meeting the heavy skull, z = 32..40)
  part('neck_1', 'neck_0', [0, 44, 32], [-13, 30, neck1Plug.from - 1], [13, 58, 42], (draw) => {
    neck1Plug.draw(draw.loft, () => PAL.hideDeep);
    draw.loft(BODY_PROFILE, 32, 40, shadeRhinoHide);
  });

  // 5. HEAD (low-slung heavy armored skull, twin curved obsidian horns, deep-set amber eyes, oralSculpt upper jaw)
  sculptHeadWithMat(model, 'head', 'neck_1', [0, 44, 38], [-12, 26, headPlug.from - 1], [12, 69, 71], (draw) => {
    // Transverse cheek/jowl housing rod behind jaw hinge BEFORE loft (OralSculpt zero-leak rule)
    draw.rod([[-6.6, 38.5, 44.0, 4.4], [6.6, 38.5, 44.0, 4.4]], () => PAL.hidePlate);
    headPlug.draw(draw.loft, () => PAL.hideDeep);
    draw.loft(HEAD_PROFILE, 38, 68, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((Math.abs(u) >= 0.62 || z >= 63) && (c === PAL.gum || c === PAL.palate || c === PAL.tongue)) {
        return shadeRhinoHead(x, y, z, v, u);
      }
      return c;
    });

    // Massive curved obsidian main nasal horn (主鼻角, z = 58..67, seated cleanly on upper nasal ridge)
    draw.rod(
      [
        [0, 36.5, 61.5, 1.8],
        [0, 41.5, 63.0, 1.85],
        [0, 46.5, 63.5, 2.1],
        [0, 52.5, 62.5, 1.9],
        [0, 58.0, 60.5, 1.3],
        [0, 62.5, 58.5, 0.8],
      ],
      (x, y) => {
        if (y >= 36 && y <= 37) return PAL.hornBand;
        if (y >= 59) return PAL.hornTip;
        return x > 0 ? PAL.hornSheen : PAL.hornObsidian;
      },
    );

    // Stout secondary frontal obsidian horn behind the main horn (次角, z = 50..54)
    draw.rod(
      [
        [0, 43.0, 51.5, 2.6],
        [0, 47.0, 51.5, 2.0],
        [0, 50.5, 50.8, 1.4],
        [0, 53.0, 50.0, 0.8],
      ],
      (x, y) => (y >= 54 ? PAL.hornTip : x > 0 ? PAL.hornSheen : PAL.hornObsidian),
    );

    // Deep-set fierce amber rhino eyes tucked beneath heavy armored brow ridges
    for (const s of [-1, 1]) {
      // Heavy brow ridge
      draw.rod(
        [
          [s * 7.8, 45.5, 47, 1.8],
          [s * 8.2, 44.5, 52, 1.6],
        ],
        () => PAL.hideDeep,
      );
      // Option B micro-recessed fierce amber rhino eyes beneath armored brow
      for (let ey = 41; ey <= 44; ey++) {
        for (let ez = 48; ez <= 51; ez++) {
          draw.clear(s * 10, ey, ez);
          draw.clear(s * 9, ey, ez);
          draw.point(s * 7, ey, ez, 0x0e1014);
        }
      }
      for (let ez = 48; ez <= 51; ez++) {
        draw.point(s * 9, 45, ez, PAL.hideDeep);
        draw.point(s * 8, 45, ez, PAL.hideDeep);
        draw.point(s * 9, 43, ez, 0x2d3238, 'eyelid_skin');
        draw.point(s * 9, 44, ez, 0x2d3238, 'eyelid_skin');
        draw.point(s * 8, 43, ez, 0x2d3238, 'eyelid_skin');
        draw.point(s * 8, 44, ez, 0x2d3238, 'eyelid_skin');
      }
      for (let ey = 41; ey <= 42; ey++) {
        for (let ez = 48; ez <= 50; ez++) {
          const isPupil = ey === 42 && ez === 50;
          const isGlint = ey === 42 && ez === 49;
          const col = isPupil ? PAL.eyePupil : isGlint ? PAL.eyeGlint : PAL.eyeIris;
          draw.point(s * 8, ey, ez, col, 'eye_cornea');
        }
      }
      // Wide flared nostrils at front muzzle
      draw.point(s * 3, 31, 66, PAL.foldCrease);
      draw.point(s * 4, 31, 65, PAL.foldCrease);
    }
  });

  // 6. JAW (heavy lower rhino mandible with broad molars & tongue via oralSculpt)
  part('jaw', 'head', hinge, [-8, 22, hinge[2] - 3], [8, 42, 68], (draw) => {
    draw.loft(HEAD_PROFILE, 45, 67, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((Math.abs(u) >= 0.62 || z >= 63) && (c === PAL.gum || c === PAL.palate || c === PAL.tongue)) {
        return shadeRhinoHead(x, y, z, v, u);
      }
      return c;
    });
    // Broad herbivore cheek molars inside lower jaw rim
    for (const s of [-1, 1]) {
      for (const zm of [54, 57, 60]) {
        draw.point(s * 3, 31, zm, PAL.molarIvory);
      }
    }
  });

  // 7-8. TUBULAR CUPPED RHINO EARS (`ear_L`, `ear_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -15 : 4;
    const x1 = s < 0 ? -4 : 15;
    part(`ear_${tag}`, 'head', [s * 7, 50, 41], [x0, 48, 37], [x1, 61, 45], (draw) => {
      draw.rod(
        [
          [s * 7.2, 50.5, 41.0, 2.2],
          [s * 10.2, 55.0, 40.5, 2.0],
          [s * 12.2, 58.8, 40.2, 1.3],
        ],
        (x, y, z) => (z > 41 && y > 52 ? PAL.earInner : y >= 58 ? PAL.tailTuft : PAL.hidePlate),
      );
    });
  }

  // 9-11. SHORT TUFTED RHINO TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 39, -34], [-5, 31, -43], [5, 44, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => PAL.hideDeep);
    draw.loft(TAIL_PROFILE, -41, -34, shadeRhinoHide);
  });

  part('tail_1', 'tail_0', [0, 35, -41], [-4, 20, -56], [4, 39, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => PAL.hideDeep);
    draw.loft(TAIL_PROFILE, -52, -41, shadeRhinoHide);
    // Coarse dark-bristle rhino tail tuft
    draw.rod(
      [
        [0, 26.0, -52.0, 2.0],
        [0, 22.5, -54.0, 2.3],
      ],
      () => PAL.tailTuft,
    );
  });

  // 12-23. FOUR PILLAR-LIKE COLUMNAR LEGS WITH THREE-TOED HEAVY HOOVES FLUSH AT y = 0
  const legs = [
    ['FL', 'torso', -1, 14, 15],
    ['FR', 'torso', 1, 14, 15],
    ['BL', 'pelvis', -1, -20, -21],
    ['BR', 'pelvis', 1, -20, -21],
  ];

  for (const [idTag, parentBone, s, zHip, zFoot] of legs) {
    const xHip = s * 11;
    const xKnee = s * 11;
    const xAnkle = s * 11;
    const xMin = Math.min(xHip, xAnkle) - 7;
    const xMax = Math.max(xHip, xAnkle) + 7;
    const zMin = Math.min(zHip, zFoot) - 8;
    const zMax = Math.max(zHip, zFoot) + 8;

    // Upper massive armored pillar limb (y = 17..38)
    part(`leg_${idTag}_upper`, parentBone, [xHip, 34, zHip], [xMin, 15, zMin], [xMax, 42, zMax], (draw) => {
      draw.rod(
        [
          [xHip, 40.0, zHip, 5.8],
          [xHip, 31.0, zHip, 5.2],
          [xKnee, 23.0, zHip - 0.5, 4.6],
          [xKnee, 17.5, zFoot, 4.2],
        ],
        shadeRhinoLeg,
      );
    });

    // Lower stout vertical columnar leg (y = 5..19)
    part(`leg_${idTag}_lower`, `leg_${idTag}_upper`, [xKnee, 18, zFoot], [xMin, 4, zMin], [xMax, 22, zMax], (draw) => {
      draw.rod(
        [
          [xKnee, 19.5, zFoot, 4.3],
          [xAnkle, 12.5, zFoot, 4.1],
          [xAnkle, 6.0, zFoot, 4.3],
        ],
        shadeRhinoLeg,
      );
    });

    // Broad three-toed heavy rhino hoof resting strictly flush at y = 0 (y = 0..7)
    part(`hoof_${idTag}`, `leg_${idTag}_lower`, [xAnkle, 6, zFoot], [xMin, 0, zMin], [xMax, 9, zMax + 2], (draw) => {
      // Broad circular columnar rhino foot pad flush at y = 0
      for (let y = 0; y <= 7; y++) {
        const rad = y <= 2 ? 4.8 : 4.4;
        for (let dx = -5; dx <= 5; dx++) {
          for (let dz = -5; dz <= 5; dz++) {
            if (dx * dx + dz * dz <= rad * rad) {
              const col = y <= 1 ? PAL.hoofHorn : y <= 3 ? PAL.hoofRim : PAL.hideDeep;
              draw.point(Math.round(xAnkle) + dx, y, zFoot + dz, col);
            }
          }
        }
      }
      // Three distinct broad rhino toenails fanning across the front rim (+Z)
      for (const toeDx of [-3, 0, 3]) {
        const toeDz = toeDx === 0 ? 5 : 4;
        for (let y = 0; y <= 3; y++) {
          draw.point(Math.round(xAnkle) + toeDx, y, zFoot + toeDz, y <= 1 ? PAL.hoofHorn : PAL.hoofRim);
          draw.point(Math.round(xAnkle) + toeDx, y, zFoot + toeDz + 1, PAL.hoofHorn);
        }
      }
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = availableActions;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildRhinoRig(ASSET_ID, ctx);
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

const RHINO_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '黑角重甲犀',
  nameEn: 'Blackhorn Plate Rhino',
  sizeTier: 'large_beast',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildRhinoRig(ASSET_ID, {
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
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '黑角重甲犀',
  nameEn: 'Blackhorn Plate Rhino',
  lore: '铁棘边疆砾石原罕见的玄青褶皮重甲巨犀，肩肋臀天然厚甲皮板分块鲜明且带暗铜铆钉质感，鼻端耸立弯曲黑曜石双角，背设厚皮皮革战鞍与青铜鞍扣，柱状粗腿配三趾重蹄，涉水破障势不可挡。',
  category: 'fauna',
  subCategory: 'rare_armored_mount',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.88, h: 1.58, d: 2.68 }),
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'blackhorn_rhino', 'saddle_mount']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 138,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'slate_armor_hide', 'obsidian_horn', 'leather_saddle']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'blackhorn_plate_rhino',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  availableActions,
  motionFit,
  polymorphicInstance: RHINO_ARCHETYPE_INSTANCE,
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
