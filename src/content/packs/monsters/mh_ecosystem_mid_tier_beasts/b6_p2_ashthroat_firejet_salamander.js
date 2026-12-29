/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_ashthroat_firejet_salamander.js
 * S5 Phase 2 (Wave P2F33 / Seat neon02) standalone V3.2 volcanic mid-tier monster module:
 * `c11_mhb_mon_ashthroat_firejet_salamander` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Ash-Throat Flamejet Salamander (volcanic mid-tier quadruped beast) V3.2 sculpt:
 * - Low-slung heavy volcanic salamander torso (`spine_0..spine_3`) armored in charred
 *   basalt osteoderm plates, ash-grey scales, and glowing molten-orange dorsal magma
 *   fissures lined with obsidian-and-ember dorsal spines.
 * - Prominent inflatable ash-shelled molten lava throat sac (`throat_sac`) suspended
 *   beneath the lower neck/chin with incandescent ember-gold core and fractured volcanic
 *   ash ribs, dynamically pulsing during idle breathing and flaring on roar/attack/special.
 * - Broad flattened volcanic salamander head (`head`) and articulated fire-fanged jaw
 *   (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`) with ember-crimson palate,
 *   curved fire-fangs, flaring ash nostrils, and molten-gold slit eyes.
 * - Four muscular sprawling basalt-armored limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`)
 *   ending in broad 4-toed obsidian-clawed salamander feet (`paw_{FL,FR,BL,BR}`) grounded
 *   flush at `y = 0`, plus a 4-segment flexible spiny whip-tail (`tail_0..tail_3`) with
 *   seamless `loftSocketPlug` overlaps.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'plantigrade'`), dual LOD
 *   (`LOD0` / `LOD1`), and full volcanic terrestrial + amphibious action support.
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
  clade: "lizardfolk_reptile",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5b22e",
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
        -0.156,
        0.052,
        0.182
      ],
      "max": [
        -0.104,
        0.104,
        0.234
      ]
    },
    "center": [
      -0.13,
      0.078,
      0.208
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ffb824",
    "eyelidHex": "#2b282c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb824",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.13,
        0.052,
        0.182
      ],
      "max": [
        0.182,
        0.104,
        0.234
      ]
    },
    "center": [
      0.156,
      0.078,
      0.208
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ffb824",
    "eyelidHex": "#2b282c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb824",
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


export const ITEM_ID = 'c11_mhb_mon_ashthroat_firejet_salamander';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE_M = 0.026;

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
  'attack_tail_sweep',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.156, 0.026, 0.156]),
      max: Object.freeze([-0.104, 0.13, 0.26]),
    }),
    center: Object.freeze([-0.13, 0.078, 0.208]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'VerticalSlit',
    irisHex: 0xffb824,
    eyelidHex: 0x2b282c,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.13, 0.026, 0.156]),
      max: Object.freeze([0.182, 0.13, 0.26]),
    }),
    center: Object.freeze([0.156, 0.078, 0.208]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'VerticalSlit',
    irisHex: 0xffb824,
    eyelidHex: 0x2b282c,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const motionProfile = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'tongue_snap',
  emergentActions: Object.freeze(['throat_sac_croak', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.56,
  tailLag: 0.86,
  sway: 0.001,
  lateral: 0.024,
  counter: 0.085,
  crestLag: 0.42,
  breathHz: 0.54,
  breath: 0.001,
  curiosity: 0.15,
  jawOpen: 0.62,
  windup: 0.36,
  strike: 0.17,
  recovery: 0.44,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Broad sprawling salamander paws: ankle/wrist pivots at y = 4 voxels, soles flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const SALAMANDER_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.14, 0.16], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.26 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.16, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.30 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.16, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.30 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.24], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.36 }),
  throat_sac: jointLimits('throat_sac', false, { rx: [-0.18, 0.18], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.20 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.30], ry: [-0.46, 0.46], rz: [-0.20, 0.20], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.72], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.72 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.28, 0.28], rz: [-0.32, 0.32], bend: 0.66 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.72, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.72 }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.28, 0.28], rz: [-0.32, 0.32], bend: 0.66 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.72, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.72 }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.28, 0.28], rz: [-0.32, 0.32], bend: 0.66 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.72], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.72 }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.28, 0.28], rz: [-0.32, 0.32], bend: 0.66 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.72], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.72 }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.20, 0.20], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.36 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.50, 0.50], rz: [-0.20, 0.20], bend: 0.52 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.56, 0.56], rz: [-0.22, 0.22], bend: 0.58 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.28, 0.28], ry: [-0.62, 0.62], rz: [-0.24, 0.24], bend: 0.64 }),
});

const PAL = Object.freeze({
  basaltDark: 0x1d1c20,
  ashHide: 0x333136,
  ashMid: 0x4b484f,
  ashCrust: 0x6d6971,
  slateBelly: 0x29262a,
  magmaDeep: 0x9c200e,
  moltenOrange: 0xe94c14,
  emberGold: 0xff9d22,
  fireCore: 0xffd562,
  obsidianClaw: 0x151417,
  fireTooth: 0xf1ca7c,
  gumEmber: 0x8f2414,
  palateLava: 0xb83012,
  tongueLava: 0xda431f,
  eyeGold: 0xffba26,
  eyeSlit: 0x140d0c,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous volcanic salamander profile: spiny whip tail (-58) -> heavy low-slung torso -> ash-throat neck -> broad volcanic snout (+42).
const salamanderProfile = axialProfile([
  [-58, 10.2, 1.0, 1.3],
  [-48, 11.0, 2.0, 2.4],
  [-38, 11.8, 3.2, 3.6],
  [-28, 12.6, 4.8, 4.8],
  [-18, 13.4, 6.8, 6.0],
  [-8, 14.0, 8.6, 6.8],
  [2, 14.4, 9.4, 7.2],
  [12, 14.8, 9.8, 7.4],
  [20, 15.6, 7.8, 6.4],
  [27, 16.4, 6.8, 5.4],
  [34, 16.2, 6.4, 4.6],
  [39, 15.4, 4.8, 3.4],
  [43, 14.8, 2.8, 2.2],
]);

function shadeBasaltHide(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 13, y + 29, z + 41);
  // Charred dark ventral underbelly scutes with faint glowing heat seams
  if (ny < -0.46) {
    if (Math.abs(x) <= 2 && ((z + 80) % 5 === 0) && n > 0.52) return PAL.magmaDeep;
    return ((z + 80) % 3 === 0) ? PAL.basaltDark : PAL.slateBelly;
  }
  // Glowing molten-orange ember fissure cracks along the dorsal spine & upper flanks
  if (ny > 0.42) {
    const crackWave = Math.sin(z * 0.44 + Math.abs(x) * 0.62) + Math.cos(z * 0.25 - Math.abs(x) * 0.40);
    if (Math.abs(x) <= 2 && ((z + 100) % 4 === 0)) {
      return n > 0.58 ? PAL.emberGold : PAL.moltenOrange;
    }
    if (crackWave > 1.24 && n > 0.34) {
      return n > 0.72 ? PAL.emberGold : PAL.moltenOrange;
    }
    return n > 0.55 ? PAL.basaltDark : PAL.ashHide;
  }
  // Lateral volcanic basalt armor scales with weathered ash-crust edges
  if (Math.abs(nx) > 0.62 && ((z + y + 100) % 4 === 0)) {
    return n > 0.74 ? PAL.ashCrust : PAL.ashMid;
  }
  return n > 0.48 ? PAL.ashHide : PAL.basaltDark;
}

function shadeThroatSac(x, y, z) {
  const n = scaleHash(x + 7, y + 17, z + 31);
  const absX = Math.abs(x);
  // Fractured volcanic ash-shell ribs encasing the glowing inflated lava pouch
  const isAshRib = Math.abs(((z + 60) % 4) - 1.5) < 0.55 && y > 8.5;
  if (isAshRib && n > 0.34) {
    return n > 0.66 ? PAL.ashCrust : PAL.ashMid;
  }
  // Incandescent ember-gold core at the bottom center of the flame sac
  if (y <= 9.5 && absX <= 4) {
    return n > 0.64 ? PAL.fireCore : PAL.emberGold;
  }
  if (y <= 12.0) {
    return n > 0.50 ? PAL.emberGold : PAL.moltenOrange;
  }
  return n > 0.42 ? PAL.moltenOrange : PAL.magmaDeep;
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

function drawDorsalEmberSpines(draw, zStart, zEnd, stepZ, yTopBase, height, flankX) {
  for (let z = zStart; z <= zEnd; z += stepZ) {
    const h = height + (Math.abs(z) % 6 === 0 ? 1 : 0);
    // Central swept-back volcanic obsidian dorsal spine with glowing magma root
    draw.rod(
      [
        [0, yTopBase - 1, z, 1.3],
        [0, yTopBase + Math.round(h * 0.55), z - 1, 1.0],
        [0, yTopBase + h, z - 2.4, 0.7],
      ],
      (x, y, zz) => {
        if (y >= yTopBase + h - 1) return PAL.obsidianClaw;
        if (y <= yTopBase + 1) return PAL.moltenOrange;
        return scaleHash(x, y, zz) > 0.5 ? PAL.basaltDark : PAL.ashHide;
      },
    );
    // Paired basalt osteoderm dorsal studs flanking the magma fissure
    if (flankX > 1) {
      for (const s of [-1, 1]) {
        draw.point(s * flankX, yTopBase - 1, z, PAL.magmaDeep);
        draw.point(s * flankX, yTopBase, z, PAL.ashCrust);
        draw.point(s * (flankX + 1), yTopBase - 1, z - 1, PAL.basaltDark);
      }
    }
  }
}

function sculptVolcanicPaw(draw, wx, wz) {
  // Heavy basalt-scaled ankle cuff & broad salamander palm at y = 1..4
  fillEllipsoid(draw, wx, 2.8, wz + 0.5, 3.6, 2.2, 3.6, shadeBasaltHide);
  // Broad flat sole pad strictly flush at y = 0..1
  for (let z = wz - 2; z <= wz + 4; z++) {
    for (let x = wx - 3; x <= wx + 3; x++) {
      draw.point(x, 0, z, PAL.basaltDark);
      draw.point(x, 1, z, PAL.ashHide);
    }
  }
  // Four splayed muscular toes with obsidian claws flush at y = 0
  const toeOffsets = [-3, -1, 1, 3];
  for (const dx of toeOffsets) {
    const zLen = Math.abs(dx) === 3 ? 5 : 6;
    for (let dz = 2; dz <= zLen; dz++) {
      const isClaw = dz >= zLen - 1;
      draw.point(wx + dx, 0, wz + dz, isClaw ? PAL.obsidianClaw : PAL.ashHide);
      if (!isClaw) draw.point(wx + dx, 1, wz + dz, dz === 2 ? PAL.ashCrust : PAL.basaltDark);
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 15.2, 30];
  const mouth = oralSculpt(salamanderProfile, {
    hinge,
    lip: (z) => 15.2 - Math.max(0, z - 30) * 0.05,
    tip: 43,
    baleen: false,
    skin: shadeBasaltHide,
    gum: PAL.gumEmber,
    palate: PAL.palateLava,
    tongue: PAL.tongueLava,
  });

  // Seamless socket plugs across all continuous flexible spine & tail joints
  const plugS1 = loftSocketPlug(salamanderProfile, -8, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(salamanderProfile, 2, -1, 0.34, 3);
  const plugS3 = loftSocketPlug(salamanderProfile, 14, -1, 0.34, 3);
  const plugHead = loftSocketPlug(salamanderProfile, 26, -1, 0.34, 3);
  const plugT0 = loftSocketPlug(salamanderProfile, -18, 1, 0.56, 3);
  const plugT1 = loftSocketPlug(salamanderProfile, -28, 1, 0.38, 3);
  const plugT2 = loftSocketPlug(salamanderProfile, -38, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(salamanderProfile, -48, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 32, tip: 39 },
    limits: SALAMANDER_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_model = model.bone.bind(model);
  const _w12PrimaryMat = (b) => {
    return 'scale';
  };
  const _w12PalMap = [
    [0x151417, 'plaster', 'claw'],
    [0xf1ca7c, 'plaster', null],
    [0x8f2414, 'skin_living', null],
    [0xb83012, 'skin_living', null],
    [0xda431f, 'skin_living', null],
    [0x9c200e, 'emissive_rune', null],
    [0xe94c14, 'emissive_rune', null],
    [0xff9d22, 'emissive_rune', null],
    [0xffd562, 'emissive_rune', null],
    [0x1d1c20, 'scale', null],
    [0x333136, 'scale', null],
    [0x4b484f, 'scale', null],
    [0x6d6971, 'scale', null],
    [0x29262a, 'scale', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = 'scale';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      const cond = e[2];
      if (cond === 'claw' && !(b.includes('claw') || b.includes('paw') || b.includes('foot'))) continue;
      const hx = e[0];
      const dr = r - ((hx >>> 16) & 0xff), dg = gr - ((hx >>> 8) & 0xff), db = bl - (hx & 0xff);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestM = e[1]; }
    }
    return bestM;
  };
  const _w12Classify = (g, b) => {
    const cells = g?.cells;
    if (!cells) return;
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== 'scale') cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  model.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_model(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_model(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });



function sculptorWithHeadMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
      draw({ point, rod, loft, clear });
    });
  };
}

  const part = sculptorWithHeadMat(model);

  // 1. SPINE_0 (posterior hip/pelvis trunk, z = -18..-8)
  part('spine_0', 'root', [0, 14, -13], [-11, 6, -21], [11, 25, -5], (draw) => {
    draw.loft(salamanderProfile, -18, -8, shadeBasaltHide);
    drawDorsalEmberSpines(draw, -16, -9, 3, 20, 4, 4);
  });

  // 2. SPINE_1 (mid-torso with glowing magma fissure dorsal ridge, z = -8..2)
  part('spine_1', 'spine_0', [0, 14, -8], [-12, 6, -14], [12, 27, 5], (draw) => {
    plugS1.draw(draw.loft, PAL.basaltDark);
    draw.loft(salamanderProfile, -8, 2, shadeBasaltHide);
    drawDorsalEmberSpines(draw, -6, 1, 3, 21, 5, 5);
  });

  // 3. SPINE_2 (broad volcanic shoulder hump with basalt osteoderm plates, z = 2..14)
  part('spine_2', 'spine_1', [0, 15, 2], [-13, 6, -4], [13, 28, 18], (draw) => {
    plugS2.draw(draw.loft, PAL.basaltDark);
    draw.loft(salamanderProfile, 2, 14, shadeBasaltHide);
    drawDorsalEmberSpines(draw, 4, 13, 3, 22, 5, 5);
    // Heavy shoulder basalt crest bolsters
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 8.2, 17.5, 11.0, 3.6, 3.2, 4.4, shadeBasaltHide);
    }
  });

  // 4. SPINE_3 (thick ash-armored neck bridging shoulders to head, z = 14..26)
  part('spine_3', 'spine_2', [0, 16, 14], [-11, 8, 8], [11, 26, 29], (draw) => {
    plugS3.draw(draw.loft, PAL.basaltDark);
    draw.loft(salamanderProfile, 14, 26, shadeBasaltHide);
    drawDorsalEmberSpines(draw, 16, 24, 3, 22, 4, 3);
  });

  // 5. THROAT_SAC (iconic inflatable ash-shelled molten lava flame sac under the neck/chin)
  part('throat_sac', 'spine_3', [0, 12, 23], [-10, 5, 15], [10, 17, 32], (draw) => {
    // Primary glowing molten flame sac hanging below spine_3 and jaw hinge
    fillEllipsoid(draw, 0, 10.6, 23.8, 7.6, 5.0, 7.0, shadeThroatSac);
    // Lower incandescent ember belly pouch
    fillEllipsoid(draw, 0, 8.8, 24.8, 5.8, 3.2, 5.4, shadeThroatSac);
    // Curved volcanic ash-crust structural ribs cradling the glowing lava sac
    for (const s of [-1, 1]) {
      for (const rz of [20.5, 24.0, 27.5]) {
        draw.rod(
          [
            [s * 7.2, 13.5, rz, 1.1],
            [s * 6.4, 9.8, rz + 0.6, 1.0],
            [s * 3.8, 7.2, rz + 1.0, 0.9],
          ],
          (x, y, z) => (scaleHash(x, y, z) > 0.5 ? PAL.ashCrust : PAL.ashMid),
        );
      }
    }
  });

  // 6. HEAD (broad flattened volcanic salamander skull, molten-gold slit eyes, fire-fangs)
  part('head', 'spine_3', [0, 16, 26], [-10, 10, 20], [10, 25, 45], (draw) => {
    plugHead.draw(draw.loft, PAL.basaltDark);
    const isOral = (c) => c === mouth.meta.throat || c === PAL.gumEmber || c === PAL.palateLava || c === PAL.tongueLava;
    draw.loft(salamanderProfile, 26, 43, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeBasaltHide(x, y, z, v, u, depth) : c;
    });
    mouth.dentition(draw, true);

    // Armored basalt supraorbital brow horns, cheek spurs, eyes, nostrils, and upper fire-fangs
    for (const s of [-1, 1]) {
      // Swept-back basalt brow horns
      draw.rod(
        [
          [s * 4.2, 20.6, 30.0, 1.5],
          [s * 5.6, 22.0, 27.0, 1.3],
          [s * 6.8, 23.0, 23.5, 1.0],
        ],
        (x, y, z) => (z < 26 ? PAL.obsidianClaw : PAL.ashCrust),
      );
      // Cheek basalt guard spines
      draw.rod(
        [
          [s * 6.6, 16.4, 29.0, 1.3],
          [s * 8.6, 16.8, 26.2, 1.0],
        ],
        PAL.obsidianClaw,
      );
      // Clear eye socket cavity + solid dark backing + uniform brow rim
      for (let _ey = 18; _ey <= 19; _ey++) {
        for (let _ez = 32; _ez <= 35; _ez++) {
          for (const _ex of (s < 0 ? [-6, -5] : [4, 5])) draw.clear(_ex, _ey, _ez);
          draw.point(s < 0 ? -4 : 3, _ey, _ez, 0x111014);
        }
        draw.point(s < 0 ? -5 : 4, _ey, 31, 0x111014);
      }
      // Clear front (+Z) brow/snout voxels occluding either eye
      for (let _ey = 18; _ey <= 19; _ey++) {
        for (let _ez = 36; _ez <= 37; _ez++) {
          for (const _ex of (s < 0 ? [-6, -5] : [4, 5])) draw.clear(_ex, _ey, _ez);
        }
      }
      // Orbital eyelid rim ('eyelid_skin') & exact mirror-symmetric 2x2x2 uniform amber eyes ('eye_cornea')
      const eyeXs = s < 0 ? [-6, -5] : [4, 5];
      for (let z = 32; z <= 35; z++) {
        for (const ex of eyeXs) {
          draw.point(ex, 20, z, PAL.basaltDark, 'eyelid_skin');
          draw.point(ex, 17, z, PAL.basaltDark, 'eyelid_skin');
        }
      }
      for (const ex of eyeXs) {
        for (let ey = 18; ey <= 19; ey++) {
          for (let ez = 32; ez <= 35; ez++) {
            draw.point(ex, ey, ez, PAL.eyeGold, 'eye_cornea');
          }
        }
      }
      // Glowing ember-vent nostrils near snout tip
      draw.point(s * 2, 17, 41, PAL.moltenOrange);
      draw.point(s * 3, 17, 41, PAL.basaltDark);

      // Curved amber-ivory upper fire-fangs
      for (let z = 33; z <= 41; z += 2) {
        const w = Math.max(2, Math.round(5.4 - (z - 33) * 0.34));
        draw.point(s * w, 14, z, PAL.fireTooth);
        if (z <= 39) draw.point(s * w, 13, z, PAL.fireTooth);
      }
    }

    // Glowing dorsal skull fissure crest
    for (let z = 27; z <= 38; z += 3) {
      draw.point(0, 21, z, PAL.moltenOrange);
      draw.point(0, 21, z + 1, PAL.ashCrust);
    }
    // Sealed interior-only throat bulkhead (z = 30) + vaulted interior palate cavity (z = 34..36)
    for (let x = -2; x <= 2; x++) {
      for (let y = 13; y <= 17; y++) draw.point(x, y, 30, mouth.meta.throat);
      draw.point(x, 12, 30, PAL.basaltDark);
    }
    for (let z = 34; z <= 36; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 18 : ax === 1 ? 16 : 15;
        for (let y = 10; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(x, roofY, z, PAL.palateLava);
          draw.point(x, roofY + 1, z, PAL.basaltDark);
        } else {
          draw.point(x, roofY, z, PAL.basaltDark);
        }
      }
    }
    for (let z = 37; z <= 44; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 14; y <= 15; y++) draw.clear(x, y, z);
      }
    }
  });

  // 7. JAW (articulated fire-fanged lower jaw with glowing ember flame-gland floor)
  part('jaw', 'head', [0, 15, 30], [-8, 10, 30], [8, 17, 44], (draw) => {
    const isOral = (c) => c === mouth.meta.throat || c === PAL.gumEmber || c === PAL.palateLava || c === PAL.tongueLava;
    const troughAt = (x) => {
      const ax = Math.abs(x);
      return ax === 0 ? 12 : ax === 1 ? 13 : 15;
    };
    const safePt = (x, y, z, col) => {
      if (z >= 34 && z <= 36 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      draw.point(x, y, z, col);
    };
    for (let z = 30; z <= 32; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 12; y <= 14; y++) draw.point(x, y, z, PAL.basaltDark);
      }
    }
    // Recess jaw slightly inward & lower at the cheek/lip/snout seam so head & jaw never z-fight coplanarly
    draw.loft(salamanderProfile, 31, 43, (x, y, z, v, u, depth) => {
      if (y >= 14) return null;
      if (z >= 37 && y >= 13) return null;
      if (Math.abs(u) > 0.78 && y >= 12) return null;
      if (z >= 34 && z <= 36 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeBasaltHide(x, y, z, v, u, depth) : c;
    });
    // Skip duplicate outer lower dentition at the exact coplanar seam where head upper fangs sit
    for (const s of [-1, 1]) {
      for (let z = 34; z <= 40; z += 2) {
        const w = Math.max(2, Math.round(4.6 - (z - 34) * 0.32));
        safePt(s * w, 12, z, PAL.fireTooth);
      }
    }

    // Lower curved fire-fangs & glowing ember chin seam
    for (const s of [-1, 1]) {
      for (let z = 34; z <= 40; z += 2) {
        const w = Math.max(2, Math.round(4.6 - (z - 34) * 0.32));
        safePt(s * w, 15, z, PAL.fireTooth);
      }
    }
    for (let z = 32; z <= 39; z += 2) {
      safePt(0, 11, z, PAL.emberGold);
    }
    for (let z = 34; z <= 36; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = troughAt(x);
        draw.point(x, 11, z, PAL.basaltDark);
        if (ax === 0) {
          draw.point(0, topY, z, PAL.tongueLava);
        } else {
          for (let y = 12; y <= topY; y++) draw.point(x, y, z, PAL.basaltDark);
        }
      }
    }
  });

  // 8-13. FRONT SPRAWLING VOLCANIC LIMBS (FL / FR)
  for (const [tag, s] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const sx = s * 9;
    const ex = s * 13;
    const wx = s * 14;
    const minX = Math.min(sx, wx) - 5;
    const maxX = Math.max(sx, wx) + 5;

    part(`leg_${tag}_upper`, 'spine_2', [sx, 14, 11], [minX, 6, 4], [maxX, 20, 18], (draw) => {
      draw.rod(
        [
          [sx, 14.5, 11.0, 3.6],
          [s * 11.4, 11.8, 11.8, 3.3],
          [ex, 9.0, 12.6, 3.0],
        ],
        shadeBasaltHide,
      );
      // Obsidian elbow spur
      draw.rod(
        [
          [ex, 9.6, 11.6, 1.3],
          [ex + s * 2.2, 10.6, 10.2, 0.9],
        ],
        PAL.obsidianClaw,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [ex, 9, 13], [minX, 2, 7], [maxX, 13, 19], (draw) => {
      draw.rod(
        [
          [ex, 9.4, 12.8, 3.0],
          [s * 13.6, 6.6, 13.6, 2.7],
          [wx, 4.0, 14.4, 2.6],
        ],
        shadeBasaltHide,
      );
      // Glowing forearm heat-vent stud
      draw.point(ex + s * 2, 7, 13, PAL.moltenOrange);
      draw.point(ex + s * 2, 6, 13, PAL.ashCrust);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [wx, 4, 14], [wx - 5, 0, 10], [wx + 5, 6, 22], (draw) => {
      sculptVolcanicPaw(draw, wx, 14);
    });
  }

  // 14-19. BACK SPRAWLING VOLCANIC LIMBS (BL / BR)
  for (const [tag, s] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const sx = s * 9;
    const kx = s * 13;
    const ax = s * 14;
    const minX = Math.min(sx, ax) - 5;
    const maxX = Math.max(sx, ax) + 5;

    part(`leg_${tag}_upper`, 'spine_0', [sx, 14, -12], [minX, 6, -20], [maxX, 20, -5], (draw) => {
      draw.rod(
        [
          [sx, 14.5, -12.0, 3.8],
          [s * 11.4, 11.8, -13.2, 3.4],
          [kx, 9.0, -14.0, 3.0],
        ],
        shadeBasaltHide,
      );
      // Obsidian knee guard spur
      draw.rod(
        [
          [kx, 9.6, -13.2, 1.3],
          [kx + s * 2.2, 10.6, -12.0, 0.9],
        ],
        PAL.obsidianClaw,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 9, -14], [minX, 2, -20], [maxX, 13, -8], (draw) => {
      draw.rod(
        [
          [kx, 9.4, -14.0, 3.0],
          [s * 13.6, 6.6, -13.4, 2.7],
          [ax, 4.0, -12.8, 2.6],
        ],
        shadeBasaltHide,
      );
      draw.point(kx + s * 2, 7, -14, PAL.moltenOrange);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [ax, 4, -13], [ax - 5, 0, -17], [ax + 5, 6, -5], (draw) => {
      sculptVolcanicPaw(draw, ax, -13);
    });
  }

  // 20-23. CONTINUOUS 4-SEGMENT FLEXIBLE SPINY VOLCANIC TAIL (tail_0..tail_3)
  part('tail_0', 'spine_0', [0, 13, -18], [-9, 6, -31], [9, 23, Math.max(-8, plugT0.to + 2)], (draw) => {
    plugT0.draw(draw.loft, PAL.basaltDark);
    draw.rod([[0, 13.0, -18.0, 4.8], [0, 13.5, -11.0, 4.6]], PAL.basaltDark);
    draw.loft(salamanderProfile, -28, -18, shadeBasaltHide);
    drawDorsalEmberSpines(draw, -27, -19, 3, 18, 4, 3);
  });

  part('tail_1', 'tail_0', [0, 13, -28], [-7, 6, -41], [7, 22, -22], (draw) => {
    plugT1.draw(draw.loft, PAL.basaltDark);
    draw.loft(salamanderProfile, -38, -28, shadeBasaltHide);
    drawDorsalEmberSpines(draw, -37, -29, 3, 16, 4, 2);
  });

  part('tail_2', 'tail_1', [0, 12, -38], [-6, 6, -51], [6, 20, -32], (draw) => {
    plugT2.draw(draw.loft, PAL.basaltDark);
    draw.loft(salamanderProfile, -48, -38, shadeBasaltHide);
    drawDorsalEmberSpines(draw, -47, -39, 3, 14, 3, 1);
  });

  part('tail_3', 'tail_2', [0, 11, -48], [-5, 5, -63], [5, 19, -42], (draw) => {
    plugT3.draw(draw.loft, PAL.basaltDark);
    draw.loft(salamanderProfile, -58, -48, shadeBasaltHide);
    drawDorsalEmberSpines(draw, -56, -49, 3, 12, 3, 0);
    // Obsidian-and-ember forked volcanic whip-tail tip spikes
    draw.rod(
      [
        [0, 10.6, -57.5, 1.1],
        [0, 12.6, -61.5, 0.7],
      ],
      PAL.obsidianClaw,
    );
    draw.rod(
      [
        [0, 9.8, -57.5, 0.9],
        [0, 9.2, -61.0, 0.6],
      ],
      PAL.moltenOrange,
    );
  });

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  // Layer dynamic volcanic flame-sac inflation pulse on top of kernel animation
  const baseAnimate = handle.animate;
  handle.animate = (t, action = 'idle', dt = 0.016) => {
    const out = baseAnimate ? baseAnimate(t, action, dt) : undefined;
    const sacNode = handle.joints?.throat_sac?.group ?? handle.joints?.throat_sac;
    if (sacNode && sacNode.scale) {
      const isFlare =
        action === 'roar' ||
        action === 'special' ||
        action === 'attack' ||
        action === 'attack_bite';
      const isSleep = action === 'sleep' || action === 'death';
      const freq = isFlare ? 5.2 : 2.2;
      const amp = isSleep ? 0.02 : isFlare ? 0.16 : 0.06;
      const baseScale = isFlare ? 1.15 : isSleep ? 0.92 : 1.0;
      const pulse = baseScale + Math.sin(t * freq) * amp;
      sacNode.scale.set(pulse, pulse * (isFlare ? 1.06 : 1.0), pulse);
    }
    return out;
  };

  return handle;
}

function _w7b_orig_build(opts = {}) {
  return buildVisual(opts);
}

export class AshthroatFirejetSalamanderAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '灰烬喷火蜥',
      nameEn: 'Ash-Throat Flamejet Salamander',
      lore: '匍匐在熔岩裂谷边缘的灰黑巨蜥，喷火前颔下橙红炎喉囊会急剧鼓胀发光，集中重击其喉囊即可引爆内焰令其倒地。',
      ecosystemBiome: 'volcanic_scorch',
      polityId: 'commonwealth_copperanvil',
      rigCategory: 'quadruped',
      sizeTier: 'large',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'carnivore',
      trophicTier: 3,
      circadianHabit: 'nocturnal',
      magicStoneTier: 'C',
      weaknessTag: 'frost',
      rarityTier: 2,
      climateTags: ['volcanic', 'hot'],
      tags: ['monsters', 'c11_mid_tier_beast', 'volcanic_scorch', 'firejet_lizard'],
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
  return new AshthroatFirejetSalamanderAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '灰烬喷火蜥',
  nameEn: 'Ash-Throat Flamejet Salamander',
  domain: 'monsters',
  ecosystemBiome: 'volcanic_scorch',
  polityId: 'commonwealth_copperanvil',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  voxelSizeMeters: VOXEL_SIZE_M,
  availableActions,
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
