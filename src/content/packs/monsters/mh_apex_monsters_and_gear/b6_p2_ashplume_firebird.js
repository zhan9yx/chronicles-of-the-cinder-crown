/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_ashplume_firebird.js
 * S5 Phase 2 (Wave P2F41 / Seat neon02) standalone V3.2 apex volcanic avian module:
 * `c7_apex_ashplume_firebird` (pack_c7_mh_apex_monsters_and_gear).
 *
 * Ashplume Cinder Firebird (S-tier volcanic apex raptor) V3.2 sculpt:
 * - Streamlined apex raptor torso (`spine_0..spine_2`, `neck`) clad in layered volcanic
 *   charcoal-ash plumage rimmed with glowing scarlet-crimson and molten-gold cinder edges.
 * - Tall sweeping phoenix-raptor crown crest (`head`) and downward-hooked obsidian beak
 *   with articulated lower mandible (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Full 4-segment articulated folding wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with layered charcoal coverts, blazing scarlet secondaries, and splayed molten-gold
 *   tipped primary flight feathers.
 * - Powerful bipedal raptor legs (`leg_{L,R}_{upper,lower}`) with clean avian backward knee
 *   bend ending in 4-toed hooked obsidian talons (`talon_{L,R}`) grounded flush at `y = 0`.
 * - Long 3-segment flowing ember-plume tail fan (`tail_0..tail_2`) with `loftSocketPlug`
 *   overlaps and glowing molten-gold streamer tips.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'humanoid'`), dual LOD (`LOD0` / `LOD1`),
 *   and full flight/perch/dive-combat action support.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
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
      lashHex: "#221b18",
      eyelidHex: "#4a3c30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b632",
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
        -0.128,
        0.032,
        0.16
      ],
      "max": [
        -0.096,
        0.096,
        0.224
      ]
    },
    "center": [
      -0.112,
      0.064,
      0.192
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "GlowingCore",
    "irisHex": "#ffc424",
    "eyelidHex": "#2c2426",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffc424",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.128,
        0.032,
        0.16
      ],
      "max": [
        0.16,
        0.096,
        0.224
      ]
    },
    "center": [
      0.144,
      0.064,
      0.192
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "GlowingCore",
    "irisHex": "#ffc424",
    "eyelidHex": "#2c2426",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffc424",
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


export const ITEM_ID = 'c7_apex_ashplume_firebird';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
export const VOXEL_SIZE_M = 0.032;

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
  'attack_pounce',
  'attack_wing_gust',
  'attack_breath',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.62,
  moodTint: Object.freeze([1.0, 0.77, 0.14]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.128, 0.032, 0.16], max: [-0.096, 0.096, 0.224] }, center: [-0.112, 0.064, 0.192], facing: [-1, 0, 0], voxelSize: 0.032, pupilShape: 'GlowingCore', irisHex: '#ffc424', eyelidHex: '#2c2426', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.128, 0.032, 0.16], max: [0.16, 0.096, 0.224] }, center: [0.144, 0.064, 0.192], facing: [1, 0, 0], voxelSize: 0.032, pupilShape: 'GlowingCore', irisHex: '#ffc424', eyelidHex: '#2c2426', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Medium';
export const ATTACK_STYLE = 'raptor_talon_dive';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']);

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.95,
  wingAsymmetry: 0.08,
  glideRatio: 0.45,
  wingLag: 0.56,
  tailLag: 0.72,
  sway: 0.032,
  lateral: 0.008,
  counter: 0.03,
  crestLag: 0.40,
  breathHz: 0.48,
  breath: 0.010,
  curiosity: 0.22,
  jawOpen: 0.58,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Bipedal apex raptor talons: ankle pivots at y = 4 voxels, hooked claws flush at y = 0.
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
  anchors: Object.freeze([]),
});

const FIREBIRD_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.22, 0.24], ry: [-0.24, 0.24], rz: [-0.16, 0.16], bend: 0.26 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.24, 0.26], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.28 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.24, 0.26], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.28 }),
  neck: jointLimits('neck', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.34], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.54 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.64], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.64 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-1.25, 1.15], bend: 1.25 }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.85, 0.85], bend: 0.85 }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.35, 0.35], ry: [-0.50, 0.50], rz: [-0.75, 0.75], bend: 0.75 }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.30, 0.30], ry: [-0.40, 0.40], rz: [-0.60, 0.60], bend: 0.60 }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-1.15, 1.25], bend: 1.25 }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.85, 0.85], bend: 0.85 }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.35, 0.35], ry: [-0.50, 0.50], rz: [-0.75, 0.75], bend: 0.75 }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.30, 0.30], ry: [-0.40, 0.40], rz: [-0.60, 0.60], bend: 0.60 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.68, 0.68], ry: [-0.24, 0.24], rz: [-0.26, 0.26], bend: 0.70 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.76, 0.44], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.76 }),
  talon_L: jointLimits('talon_L', false, { rx: [-0.42, 0.48], ry: [-0.20, 0.20], rz: [-0.20, 0.20], bend: 0.48 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.68, 0.68], ry: [-0.24, 0.24], rz: [-0.26, 0.26], bend: 0.70 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.76, 0.44], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.76 }),
  talon_R: jointLimits('talon_R', false, { rx: [-0.42, 0.48], ry: [-0.20, 0.20], rz: [-0.20, 0.20], bend: 0.48 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.34, 0.34], rz: [-0.20, 0.20], bend: 0.36 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.32, 0.32], ry: [-0.40, 0.40], rz: [-0.24, 0.24], bend: 0.42 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.28, 0.28], bend: 0.48 }),
});

const PAL = Object.freeze({
  ashDark: 0x1e1d21,
  ashCharcoal: 0x343238,
  ashMid: 0x524f58,
  ashPale: 0x7a7682,
  emberDeep: 0x9e1f12,
  flameCrimson: 0xd93518,
  moltenOrange: 0xf26419,
  moltenGold: 0xffb429,
  emberCore: 0xffe066,
  beakObsidian: 0x1c1a1e,
  beakRim: 0x4f4742,
  legScale: 0x3d3530,
  eyeGold: 0xffc424,
  eyePupil: 0x120a08,
  gumEmber: 0x942a1c,
  palateDark: 0x691c15,
  tongueFlame: 0xd94524,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Streamlined apex firebird raptor profile:
// tail base (-28) -> perched raptor torso (-14..12) -> raised graceful neck (12..22) -> hooked raptor head (+22..33).
const firebirdProfile = axialProfile([
  [-32, 16.0, 1.8, 1.4],
  [-22, 17.8, 3.8, 2.8],
  [-12, 20.6, 7.2, 6.4],
  [-2, 22.8, 9.6, 8.8],
  [8, 25.4, 9.4, 8.6],
  [15, 29.0, 6.0, 5.8],
  [21, 33.4, 4.6, 4.6],
  [26, 35.4, 4.8, 4.4],
  [30, 34.8, 3.2, 3.2],
  [34, 33.6, 1.8, 2.0],
]);

function shadeAshPlume(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Glowing ember-crimson & molten-gold breast keel feathering
  if (ny < -0.32 && z >= -4 && z <= 14) {
    if (Math.abs(x) <= 2 && ((z + 40) % 3 === 0)) return PAL.moltenGold;
    return n > 0.48 ? PAL.flameCrimson : PAL.emberDeep;
  }
  // Layered charcoal-ash dorsal plumage with glowing ember feather rims
  const layer = ((Math.floor(z * 0.5) + Math.floor(Math.abs(x) * 0.5)) & 3);
  if (layer === 0 && ny > 0.15) {
    return n > 0.65 ? PAL.moltenOrange : (n > 0.35 ? PAL.ashPale : PAL.ashMid);
  }
  if (Math.abs(nx) > 0.6 && ((z + y + 60) % 4 === 0)) {
    return n > 0.6 ? PAL.flameCrimson : PAL.ashMid;
  }
  return n > 0.45 ? PAL.ashCharcoal : PAL.ashDark;
}

function shadeWingFeather(uNorm, chordNorm, x, y, z) {
  // uNorm: 0 (wing root) -> 1 (wing tip); chordNorm: 0 (leading edge) -> 1 (trailing tip)
  const n = scaleHash(x + 13, y + 29, z + 41);
  if (chordNorm >= 0.84 || uNorm >= 0.88) {
    return n > 0.55 ? PAL.emberCore : PAL.moltenGold;
  }
  if (chordNorm >= 0.64 || uNorm >= 0.72) {
    return n > 0.5 ? PAL.moltenOrange : PAL.flameCrimson;
  }
  if (chordNorm >= 0.44) {
    return n > 0.45 ? PAL.emberDeep : PAL.ashCharcoal;
  }
  if (chordNorm <= 0.16) {
    return n > 0.5 ? PAL.ashMid : PAL.ashPale;
  }
  return n > 0.45 ? PAL.ashCharcoal : PAL.ashDark;
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, colorFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let x = x0; x <= x1; x++) {
    const dx = (x - cx) / rx;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let z = z0; z <= z1; z++) {
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
          draw.point(x, y, z, col);
        }
      }
    }
  }
}

function drawWingFeatherSheet(draw, side, x0, x1, y0, y1, zLead0, zLead1, chord0, chord1, u0, u1) {
  const stepsX = Math.max(4, Math.ceil(Math.abs(x1 - x0)));
  for (let ix = 0; ix <= stepsX; ix++) {
    const t = ix / stepsX;
    const x = Math.round(x0 + (x1 - x0) * t);
    const yBase = y0 + (y1 - y0) * t;
    const zLead = zLead0 + (zLead1 - zLead0) * t;
    const chord = chord0 + (chord1 - chord0) * t;
    const uNorm = u0 + (u1 - u0) * t;

    // Leading muscular ash-bone wing spar
    draw.point(x, Math.round(yBase), Math.round(zLead), PAL.ashDark);
    draw.point(x, Math.round(yBase + 1), Math.round(zLead), PAL.ashMid);
    draw.point(x, Math.round(yBase), Math.round(zLead - 1), PAL.ashCharcoal);

    // Layered flight feathers extending backward along chord
    const stepsC = Math.max(4, Math.ceil(chord));
    for (let ic = 1; ic <= stepsC; ic++) {
      const cn = ic / stepsC;
      // Subtle scalloped feather trailing edge notches
      if (cn > 0.86 && ((Math.abs(x) % 3) === 0)) continue;
      const z = Math.round(zLead - ic);
      const y = Math.round(yBase - cn * 1.4);
      const col = shadeWingFeather(uNorm, cn, x, y, z);
      draw.point(x, y, z, col);
      if (cn < 0.45) draw.point(x, y + 1, z, shadeWingFeather(uNorm, cn * 0.7, x, y + 1, z));
    }
  }
}

function sculptRaptorTalon(draw, ax, az) {
  // Heavy scaly raptor ankle & 4-toed hooked obsidian talons strictly flush at y = 0
  fillEllipsoid(draw, ax, 2.2, az, 2.4, 2.2, 2.4, PAL.legScale);
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 2; dz++) {
      draw.point(ax + dx, 0, az + dz, PAL.legScale);
      draw.point(ax + dx, 1, az + dz, PAL.legScale);
    }
  }
  // Three splayed forward hooked talons
  for (const [dx, len] of [
    [-2.4, 6],
    [0.0, 7],
    [2.4, 6],
  ]) {
    const tx = Math.round(ax + dx);
    for (let dz = 1; dz <= len; dz++) {
      const isClaw = dz >= len - 2;
      draw.point(tx, 0, az + dz, isClaw ? PAL.beakObsidian : PAL.legScale);
      if (!isClaw) draw.point(tx, 1, az + dz, PAL.legScale);
    }
    // Curved talon hook tip flush at y = 0
    draw.point(tx, 1, az + len - 2, PAL.beakObsidian);
  }
  // Rear opposing hallux talon flush at y = 0
  for (let dz = 1; dz <= 4; dz++) {
    draw.point(ax, 0, az - dz, dz >= 3 ? PAL.beakObsidian : PAL.legScale);
    if (dz <= 2) draw.point(ax, 1, az - dz, PAL.legScale);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 35, 26];
  const mouth = oralSculpt(firebirdProfile, {
    hinge,
    lip: (z) => 34.6 - Math.max(0, z - 28) * 0.16,
    tip: 34,
    baleen: false,
    skin: shadeAshPlume,
    gum: PAL.gumEmber,
    palate: PAL.palateDark,
    tongue: PAL.tongueFlame,
  });

  // Seamless socket plugs across torso, neck, head, and 3-segment phoenix tail
  const plugS1 = loftSocketPlug(firebirdProfile, -6, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(firebirdProfile, 4, -1, 0.34, 3);
  const plugNeck = loftSocketPlug(firebirdProfile, 14, -1, 0.36, 3);
  const plugHead = loftSocketPlug(firebirdProfile, 23, -1, 0.36, 3);
  const plugT0 = loftSocketPlug(firebirdProfile, -16, 1, 0.38, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: { ...mouth.meta, back: 27, tip: 33 },
    limits: FIREBIRD_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  const semModel = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return model.bone(name, parent, pivot);
      const defaultMat = /^(leg_|talon_)/.test(name) ? 'scale' : 'feather';
      return model.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
        return sculptFn(g);
      });
    },
  };
  const part = sculptor(semModel);

  // 1. SPINE_0 (posterior pelvis & feathered rump, z = -16..-6)
  part('spine_0', 'root', [0, 21, -11], [-11, 13, -22], [11, 30, 2], (draw) => {
    draw.loft(firebirdProfile, -16, -6, shadeAshPlume, { capStart: true, capEnd: true });
  });

  // 2. SPINE_1 (broad raptor keel chest, z = -6..4)
  part('spine_1', 'spine_0', [0, 23, -6], [-12, 13, -12], [12, 33, 12], (draw) => {
    plugS1.draw(draw.loft, PAL.ashDark);
    draw.loft(firebirdProfile, -6, 4, shadeAshPlume, { capStart: true, capEnd: true });
  });

  // 3. SPINE_2 (upper mantle & glowing cinder shoulder ruff, z = 4..14)
  part('spine_2', 'spine_1', [0, 26, 4], [-12, 15, -1], [12, 36, 18], (draw) => {
    plugS2.draw(draw.loft, PAL.ashDark);
    draw.loft(firebirdProfile, 4, 14, shadeAshPlume);
    // Layered flaming mantle ruff around upper chest & shoulders
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.4, 31.6, 10.6, 1.5],
          [s * 7.8, 32.8, 6.2, 1.1],
        ],
        (x, y, z) => (z < 8 ? PAL.moltenOrange : PAL.ashMid),
      );
    }
  });

  // 4. NECK (graceful arched ash-plumed raptor neck, z = 14..23)
  part('neck', 'spine_2', [0, 29, 14], [-8, 22, 10], [8, 39, 26], (draw) => {
    plugNeck.draw(draw.loft, PAL.ashDark);
    draw.loft(firebirdProfile, 14, 23, shadeAshPlume);
    // Swept-back cinder hackle feathers along nape
    for (let i = 0; i < 3; i++) {
      const ny = 31 + i * 2.2;
      const nz = 15.5 + i * 2.4;
      draw.rod(
        [
          [0, ny, nz, 1.2],
          [0, ny + 1.6, nz - 3.6, 0.7],
        ],
        (x, y, z) => (z < nz - 2 ? PAL.moltenGold : PAL.flameCrimson),
      );
    }
  });


function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw, defaultMat = 'feather') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = defaultMat) => {
      if (color != null) g.set(x - a, y - b, z - c, color, resolveMat(mat));
    };
    const rod = (nodes, color, mat = defaultMat) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, matKey: resolveMat(mat), stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, mat = defaultMat) => {
      const resolvedMat = resolveMat(mat);
      const onlyEmpty = Boolean(mat && typeof mat === 'object' && mat.onlyEmpty);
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
            if (onlyEmpty && g.isSolid(x - a, y - b, z - c)) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], resolveMat(res[1]));
            else g.set(x - a, y - b, z - c, res, resolvedMat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

  // 5. HEAD (fierce apex firebird skull, tall blazing crown crest, Option B living eyes, hooked obsidian beak)
  sculptBoneWithMat(model, 'head', 'neck', [0, 35, 23], [-8, 29, 13], [8, 46, 38], (draw) => {
    plugHead.draw(draw.loft, PAL.ashDark);
    draw.loft(firebirdProfile, 23, 34, (x, y, z, ny, nx) => {
      if (z >= 28 && y < 35) return null;
      return shadeAshPlume(x, y, z, ny, nx);
    });
    // Strictly enclosed interior throat bulkhead (z = 26..27) + interior-only vaulted palate (z = 29..30)
    for (let z = 26; z <= 27; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 33; y <= 37; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 32, z, PAL.ashDark);
        draw.point(x, 38, z, PAL.ashDark);
      }
      for (const sx of [-3, 3]) {
        for (let y = 33; y <= 37; y++) draw.point(sx, y, z, PAL.ashDark);
      }
    }
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 37 : 35;
        for (let y = 30; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, ax === 0 ? PAL.palateDark : PAL.ashDark);
      }
      draw.point(0, 38, z, PAL.ashDark);
    }
    draw.point(0, 37, 31, PAL.ashDark);

    // Tall sweeping volcanic phoenix-raptor crown crest plumes (center + paired side plumes)
    draw.rod(
      [
        [0, 39.2, 26.5, 1.5],
        [0, 42.6, 21.5, 1.2],
        [0, 44.4, 15.6, 0.8],
      ],
      (x, y, z) => (z < 18 ? PAL.emberCore : (z < 22 ? PAL.moltenGold : PAL.flameCrimson)),
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 2.6, 38.6, 26.2, 1.3],
          [s * 4.4, 41.2, 21.0, 1.0],
          [s * 5.2, 42.4, 16.4, 0.7],
        ],
        (x, y, z) => (z < 19 ? PAL.moltenGold : (z < 23 ? PAL.moltenOrange : PAL.ashMid)),
      );
      // Exact mirror-symmetric lodStep:2 bins (L: [-6,-5], R: [4,5]) with uniform molten-gold eye_cornea
    }
    for (const xs of [[-6, -5], [4, 5]]) {
      const innerX = xs[0] < 0 ? -4 : 3;
      const outerX = xs[0] < 0 ? -7 : 6;
      for (const dz of [28, 29]) {
        for (const dy of [36, 37]) {
          draw.clear(outerX, dy, dz);
          draw.point(innerX, dy, dz, PAL.eyePupil, 'feather');
          for (const x of xs) {
            draw.clear(x, dy, 30);
            draw.point(x, dy, dz, PAL.eyeGold, 'eye_luminous');
          }
        }
        for (const x of xs) {
          draw.point(x, 38, dz, PAL.ashDark, 'eyelid_skin');
          draw.point(x, 39, dz, PAL.ashDark, 'eyelid_skin');
        }
      }
    }

    // Sharp downward-hooked obsidian raptor beak tip
    draw.rod(
      [
        [0, 34.4, 33.0, 1.5],
        [0, 33.6, 36.0, 1.1],
        [0, 31.4, 36.8, 0.75],
      ],
      (x, y, z) => (y >= 34 ? PAL.beakRim : PAL.beakObsidian),
    );
    for (let z = 30; z <= 33; z++) draw.clear(0, 33, z);
  });

  // 6. JAW (articulated obsidian lower raptor mandible with interior-only tongue)
  sculptBoneWithMat(model, 'jaw', 'head', hinge, [-4, 30, 26], [4, 36, 36], (draw) => {
    for (let z = 26; z <= 28; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 33; y <= 35; y++) draw.point(x, y, z, PAL.ashDark);
      }
    }
    draw.loft(firebirdProfile, 28, 34, (x, y, z, ny, nx) => (y >= 35 ? null : shadeAshPlume(x, y, z, ny, nx)));
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const troughY = ax <= 1 ? 33 : 35;
        for (let y = troughY + 1; y <= 36; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, 32, z, PAL.ashDark);
          draw.point(0, 33, z, PAL.tongueFlame);
        } else {
          draw.point(x, troughY, z, PAL.ashDark);
        }
      }
    }
    draw.rod(
      [
        [0, 32.8, 32.8, 1.0],
        [0, 32.6, 35.0, 0.75],
      ],
      PAL.beakObsidian,
    );
  });

  // 7-14. MANDATORY 4-SEGMENT ARTICULATED FOLDING WINGS (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const [sideTag, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = s * 9;
    const inX = s * 19;
    const wrX = s * 33;
    const tpX = s * 46;
    const endX = s * 58;

    const minX1 = Math.min(shX, inX) - 2;
    const maxX1 = Math.max(shX, inX) + 2;
    part(`wing_${sideTag}_shoulder`, 'spine_2', [shX, 27, 8], [minX1, 18, -8], [maxX1, 33, 13], (draw) => {
      drawWingFeatherSheet(draw, s, shX, inX, 27.5, 29.0, 9.5, 10.5, 11, 14, 0.0, 0.25);
    });

    const minX2 = Math.min(inX, wrX) - 2;
    const maxX2 = Math.max(inX, wrX) + 2;
    part(`wing_${sideTag}_inner`, `wing_${sideTag}_shoulder`, [inX, 29, 10], [minX2, 20, -10], [maxX2, 35, 15], (draw) => {
      drawWingFeatherSheet(draw, s, inX, wrX, 29.0, 31.0, 10.5, 12.0, 14, 17, 0.25, 0.55);
    });

    const minX3 = Math.min(wrX, tpX) - 2;
    const maxX3 = Math.max(wrX, tpX) + 2;
    part(`wing_${sideTag}_wrist`, `wing_${sideTag}_inner`, [wrX, 31, 12], [minX3, 21, -10], [maxX3, 36, 16], (draw) => {
      drawWingFeatherSheet(draw, s, wrX, tpX, 31.0, 30.0, 12.0, 10.0, 17, 15, 0.55, 0.80);
      // Glowing molten-gold alula pinion spur at wrist bend
      draw.rod(
        [
          [wrX, 31.5, 12.2, 1.1],
          [wrX + s * 3.2, 32.6, 14.2, 0.7],
        ],
        PAL.moltenGold,
      );
    });

    const minX4 = Math.min(tpX, endX) - 3;
    const maxX4 = Math.max(tpX, endX) + 3;
    part(`wing_${sideTag}_tip`, `wing_${sideTag}_wrist`, [tpX, 30, 10], [minX4, 20, -14], [maxX4, 35, 14], (draw) => {
      // Five dramatic splayed finger-like blazing outer primary flight feathers
      const primaries = [
        [10.0, 12.0, 11.5, 1.5],
        [7.5, 12.5, 7.5, 1.0],
        [4.5, 11.5, 3.0, 0.0],
        [1.5, 10.0, -2.0, -1.0],
        [-1.5, 8.5, -7.0, -2.0],
      ];
      for (const [zStart, lenX, zEnd, dy] of primaries) {
        draw.rod(
          [
            [tpX, 30.0, zStart, 1.1],
            [tpX + s * lenX * 0.55, 29.6 + dy * 0.5, (zStart + zEnd) * 0.5, 0.95],
            [tpX + s * lenX, 29.2 + dy, zEnd, 0.65],
          ],
          (x, y, z) => {
            const dist = Math.abs(x - tpX) / lenX;
            if (dist > 0.72) return PAL.emberCore;
            if (dist > 0.45) return PAL.moltenGold;
            if (dist > 0.22) return PAL.flameCrimson;
            return PAL.ashCharcoal;
          },
        );
      }
    });
  }

  // 15-20. BIPEDAL HOOK-TALON RAPTOR LEGS (backward avian knee bend: hipZ = 0, kneeZ = -4, ankleZ = 2)
  for (const [sideTag, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const hx = s * 6;
    const kx = s * 7;
    const ax = s * 7;

    part(`leg_${sideTag}_upper`, 'spine_1', [hx, 18, 0], [Math.min(hx - 4, s * 2), 10, -8], [Math.max(hx + 4, s * 2), 23, 4], (draw) => {
      // Feathered muscular raptor drumstick sweeping backward to avian knee with deep hip socket plug
      draw.rod(
        [
          [s * 3.0, 20.0, 0.0, 4.0],
          [hx, 18.6, 0.0, 3.6],
          [s * 6.5, 15.0, -2.0, 3.0],
          [kx, 11.5, -4.0, 2.3],
        ],
        shadeAshPlume,
      );
    });

    part(`leg_${sideTag}_lower`, `leg_${sideTag}_upper`, [kx, 11, -4], [kx - 3, 3, -7], [kx + 3, 14, 5], (draw) => {
      // Scaly raptor tarsus sweeping forward from backward knee down to ankle at z = 2
      draw.rod(
        [
          [kx, 11.6, -4.0, 2.1],
          [ax, 7.6, -1.0, 1.8],
          [ax, 4.0, 2.0, 1.7],
        ],
        PAL.legScale,
      );
    });

    part(`talon_${sideTag}`, `leg_${sideTag}_lower`, [ax, 4, 2], [ax - 4, 0, -4], [ax + 4, 6, 11], (draw) => {
      sculptRaptorTalon(draw, ax, 2);
    });
  }

  // 21-23. LONG 3-SEGMENT FLOWING EMBER-PLUME PHOENIX TAIL FAN (tail_0..tail_2)
  part('tail_0', 'spine_0', [0, 19, -16], [-8, 12, -28], [8, 24, -12], (draw) => {
    plugT0.draw(draw.loft, PAL.ashDark);
    draw.loft(firebirdProfile, -26, -16, shadeAshPlume);
  });

  part('tail_1', 'tail_0', [0, 17, -26], [-11, 10, -40], [11, 22, -22], (draw) => {
    // Five radiating long volcanic ash-to-crimson tail plumes
    for (const [fx, fz] of [
      [-6.5, -38],
      [-3.2, -39],
      [0.0, -40],
      [3.2, -39],
      [6.5, -38],
    ]) {
      draw.rod(
        [
          [fx * 0.3, 17.4, -25.0, 1.2],
          [fx, 15.6, fz, 1.0],
        ],
        (x, y, z) => (z < -35 ? PAL.flameCrimson : (z < -31 ? PAL.emberDeep : PAL.ashCharcoal)),
      );
    }
  });

  part('tail_2', 'tail_1', [0, 15, -38], [-14, 8, -56], [14, 21, -35], (draw) => {
    // Blazing molten-gold and incandescent ember-core flowing tail streamer tips
    for (const [x0, x1, zEnd, yEnd] of [
      [-6.5, -11.2, -51, 14.0],
      [-3.2, -5.6, -53, 13.4],
      [0.0, 0.0, -55, 13.0],
      [3.2, 5.6, -53, 13.4],
      [6.5, 11.2, -51, 14.0],
    ]) {
      draw.rod(
        [
          [x0, 15.6, -37.5, 1.0],
          [(x0 + x1) * 0.5, 14.6, (zEnd - 37.5) * 0.5, 0.9],
          [x1, yEnd, zEnd, 0.65],
        ],
        (x, y, z) => {
          if (z < -49) return PAL.emberCore;
          if (z < -44) return PAL.moltenGold;
          return PAL.moltenOrange;
        },
      );
    }
  });

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  const applyFirebirdFlightLift = (joints, clip) => {
    if (clip !== 'fly' && clip !== 'bank') return;
    const jmap = Array.isArray(joints)
      ? Object.fromEntries(joints.filter((j) => j?.name).map((j) => [j.name, j]))
      : (joints && typeof joints.get === 'function'
          ? { spine_0: joints.get('spine_0') }
          : (joints || {}));
    const rootBone = jmap.spine_0;
    if (!rootBone || !rootBone.position) return;
    rootBone.position.y += 0.08;
    if (typeof rootBone.updateMatrix === 'function') rootBone.updateMatrix();
    if (typeof rootBone.updateMatrixWorld === 'function') rootBone.updateMatrixWorld(true);
  };
  if (typeof handle.animate === 'function') {
    const baseAnimate = handle.animate.bind(handle);
    handle.animate = function animateFirebird(t, clip = 'idle', params) {
      const res = baseAnimate(t, clip, params);
      if (res === false) return false;
      applyFirebirdFlightLift(handle.joints, clip);
      return res;
    };
  }
  if (typeof handle.bindMotion === 'function') {
    const baseBindMotion = handle.bindMotion.bind(handle);
    handle.bindMotion = function bindFirebirdMotion(group, dna, instanceId) {
      const driver = baseBindMotion(group, dna, instanceId);
      const baseUpdate = driver.update.bind(driver);
      driver.update = function updateFirebird(t, clip = 'idle', params) {
        const res = baseUpdate(t, clip, params);
        if (res === false) return false;
        if (driver.handle?.joints) applyFirebirdFlightLift(driver.handle.joints, clip);
        return res;
      };
      return driver;
    };
  }

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w7b_orig_build(opts = {}) {
  return buildVisual(opts);
}

export class AshplumeFirebirdAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '灰烬火翼鸟',
      nameEn: 'Ashplume Cinder Firebird',
      lore: '筑巢于喷烟火山灰柱顶端，抖落火星绒羽即旋转火风俯冲前兆，趁其落地散热时斩击尾翼可削下余烬羽。',
      ecosystemBiome: 'volcanic_magma_rift',
      threatTier: 'S',
      rigCategory: 'avian',
      sizeTier: 'large_beast',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'omnivore',
      trophicTier: 4,
      circadianHabit: 'diurnal',
      weaknessTag: 'water_piercing',
      rarityTier: 4,
      climateTags: ['volcanic', 'hot'],
      tags: ['monster', 'apex', 'volcanic_magma_rift', 'ashplume_firebird', 'fire_avian'],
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

    return _w7bAttachContracts(buildVisual(opts));

  }
}

function _w7b_orig_createInstance() {
  return new AshplumeFirebirdAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '灰烬火翼鸟',
  nameEn: 'Ashplume Cinder Firebird',
  domain: 'monsters',
  ecosystemBiome: 'volcanic_magma_rift',
  threatTier: 'S',
  rigCategory: 'avian',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions,
  motionProfile,
  motionFit,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
