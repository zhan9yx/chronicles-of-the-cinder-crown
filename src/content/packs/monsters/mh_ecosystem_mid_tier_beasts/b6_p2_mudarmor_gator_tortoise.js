/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_mudarmor_gator_tortoise.js
 * S5 Phase 2 (Wave P2F37 / Seat neon02) standalone V3.2 swamp mid-tier monster module:
 * `c11_mhb_mon_mudarmor_gator_tortoise` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Mud-Armor Snapping Gator Tortoise (heavy swamp armored quadruped) V3.2 sculpt:
 * - Rugged serrated 3-keeled mud-crusted carapace (`spine_0..spine_2`) with dark-grey
 *   sawtooth osteoderm dorsal ridges, hardened mud-brown/swamp-olive camouflage crust,
 *   clinging bog algae patches, spiked marginal rim, and dull ochre-yellow plastron.
 * - Heavy scaly neck (`spine_3`) and elongated crocodilian-snapping skull (`head`) with
 *   articulated lower jaw (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`), armed
 *   with interlocking upper/lower conical fangs and raised swamp-yellow slit eyes.
 * - Four stout mud-scaled heavy limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`) ending in broad
 *   4-clawed feet (`paw_{FL,FR,BL,BR}`) grounded flush at `y = 0`.
 * - Long 4-segment armored crocodilian tail (`tail_0..tail_3`) with seamless `loftSocketPlug`
 *   overlaps and tall sawtooth slate-grey dorsal scute crests.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD (`LOD0` / `LOD1`),
 *   and full amphibious swamp locomotion/combat action support.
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
  clade: "chelonian_turtle",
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
      eyelidHex: "#3e4a34",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#e6b83c",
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
        -0.168,
        0.084,
        0.168
      ],
      "max": [
        -0.112,
        0.14,
        0.224
      ]
    },
    "center": [
      -0.14,
      0.112,
      0.196
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#d9b32b",
    "eyelidHex": "#4a523c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d9b32b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.14,
        0.084,
        0.168
      ],
      "max": [
        0.196,
        0.14,
        0.224
      ]
    },
    "center": [
      0.168,
      0.112,
      0.196
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "VerticalSlit",
    "irisHex": "#d9b32b",
    "eyelidHex": "#4a523c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d9b32b",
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


export const ITEM_ID = 'c11_mhb_mon_mudarmor_gator_tortoise';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE_M = 0.028;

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
  pupilShape: "VerticalSlit",
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: "predator_gold",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.196, 0.056, 0.168]),
      max: Object.freeze([-0.084, 0.168, 0.224]),
    }),
    center: Object.freeze([-0.14, 0.112, 0.196]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'VerticalSlit',
    irisHex: '#d9b32b',
    eyelidHex: '#4a523c',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.112, 0.056, 0.168]),
      max: Object.freeze([0.224, 0.168, 0.224]),
    }),
    center: Object.freeze([0.168, 0.112, 0.196]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'VerticalSlit',
    irisHex: '#d9b32b',
    eyelidHex: '#4a523c',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "tail_whip",
  emergentActions: Object.freeze(["sun_bask", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'heavy',
  bendSign: 1,

  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.18,
  tailLag: 0.82,
  sway: 0.003,
  lateral: 0.002,
  counter: 0.003,
  crestLag: 0.36,
  breathHz: 0.40,
  breath: 0.002,
  curiosity: 0.14,
  jawOpen: 0.68,
  windup: 0.40,
  strike: 0.16,
  recovery: 0.46,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Broad heavy mud-armored gator-tortoise feet: ankle/wrist pivots at y = 4 voxels, soles flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'heavy',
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

const GATOR_TORTOISE_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.08, 0.10], ry: [-0.12, 0.12], rz: [-0.08, 0.08], bend: 0.14 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.08, 0.10], ry: [-0.12, 0.12], rz: [-0.08, 0.08], bend: 0.14 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.10, 0.12], ry: [-0.14, 0.14], rz: [-0.08, 0.08], bend: 0.16 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.26, 0.28], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.30], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.72], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.72 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.52], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.54 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.58 }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.28, 0.34], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.34 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.52], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.54 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.36], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.58 }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.28, 0.34], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.34 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.52], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.54 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.58], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.58 }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.28, 0.34], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.34 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.52], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.54 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.58], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.58 }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.28, 0.34], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.34 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.20, 0.20], ry: [-0.40, 0.40], rz: [-0.16, 0.16], bend: 0.42 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.22, 0.22], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.48 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.24, 0.24], ry: [-0.52, 0.52], rz: [-0.20, 0.20], bend: 0.54 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.26, 0.26], ry: [-0.58, 0.58], rz: [-0.22, 0.22], bend: 0.60 }),
});

const PAL = Object.freeze({
  mudDark: 0x2e261d,
  mudBrown: 0x4d3f2f,
  mudDry: 0x6e5b44,
  oliveHide: 0x455436,
  oliveDark: 0x2d3823,
  algaeMoss: 0x59733c,
  slateRidge: 0x363b3e,
  slateLight: 0x575e63,
  plastronOchre: 0xc4a862,
  plastronShade: 0x9c8244,
  toothIvory: 0xebe3cc,
  clawDark: 0x24201c,
  eyeYellow: 0xd9b32b,
  eyeSlit: 0x12120e,
  gumDusky: 0x8c4448,
  palateDark: 0x662d32,
  tonguePink: 0xb85860,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Swamp alligator-snapping-turtle profile:
// long spiny gator tail (-56) -> broad low-domed serrated mud shell (-18..14) -> thick neck (14..22) -> elongated gator snout (+41).
const gatorTortoiseProfile = axialProfile([
  [-56, 9.4, 1.0, 1.4],
  [-46, 10.2, 2.0, 2.5],
  [-36, 11.2, 3.4, 3.6],
  [-26, 12.2, 5.2, 4.8],
  [-18, 13.8, 10.2, 6.6],
  [-8, 15.2, 15.0, 8.2],
  [2, 15.4, 15.4, 8.4],
  [10, 14.6, 13.2, 7.6],
  [16, 13.6, 8.2, 5.6],
  [22, 13.6, 5.8, 4.8],
  [28, 13.8, 6.4, 4.6],
  [34, 13.4, 5.2, 3.6],
  [38, 13.0, 4.0, 3.0],
  [41, 12.6, 2.6, 2.2],
]);

function shadeMudCarapace(x, y, z, ny = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Dull ochre-yellow ventral plastron
  if (ny < -0.34) {
    const seam = Math.abs(x) <= 1 || ((z + 80) % 6 === 0);
    return seam ? PAL.plastronShade : PAL.plastronOchre;
  }
  // Hardened mud-armor scute seams & swamp algae clinging in shell grooves
  const scuteSeam = ((Math.abs(x) + Math.abs(z) + 80) % 7 === 0) || ((z + 80) % 8 === 0);
  if (scuteSeam) return n > 0.48 ? PAL.algaeMoss : PAL.mudDark;
  // Swamp algae patches on upper mud shell
  if (ny > 0.45 && n > 0.80) return PAL.algaeMoss;
  if (ny > 0.35 && n > 0.62) return PAL.mudDry;
  if (n < 0.25) return PAL.mudDark;
  return n > 0.45 ? PAL.mudBrown : PAL.oliveDark;
}

function shadeGatorHide(x, y, z, ny = 0) {
  const n = scaleHash(x + 19, y + 31, z + 43);
  if (ny < -0.44) return ((z + 80) % 3 === 0) ? PAL.plastronShade : PAL.plastronOchre;
  // Mud-splattered swamp olive-green crocodilian hide
  if (n > 0.78) return PAL.mudBrown;
  if (n > 0.56) return PAL.oliveHide;
  if (n < 0.24) return PAL.mudDark;
  return PAL.oliveDark;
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

function drawThreeKeeledScutes(draw, zList, centerY, sideX, sideY, height) {
  // Iconic alligator-snapping-turtle 3 parallel dark-grey serrated osteoderm keel rows
  for (const z of zList) {
    // Central pyramidal dorsal keel
    draw.rod(
      [
        [0, centerY - 1, z, 2.0],
        [0, centerY + height, z - 1.6, 0.85],
      ],
      (x, y, zz) => (y > centerY + height * 0.55 ? PAL.slateLight : PAL.slateRidge),
    );
    // Paired lateral serrated keel rows
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * sideX, sideY - 1, z, 1.7],
          [s * (sideX + 1.4), sideY + height * 0.8, z - 1.4, 0.8],
        ],
        (x, y, zz) => (y > sideY + height * 0.4 ? PAL.slateLight : PAL.slateRidge),
      );
    }
  }
}

function drawSerratedShellRim(draw, zList, rimX, rimY) {
  for (const z of zList) {
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * rimX, rimY, z, 1.5],
          [s * (rimX + 2.8), rimY + 0.5, z - 1.2, 0.8],
        ],
        (x, y, zz) => (Math.abs(x) > rimX + 1.4 ? PAL.slateLight : PAL.slateRidge),
      );
    }
  }
}

function sculptMudSwampFoot(draw, wx, wz) {
  // Broad heavy mud-scaled clawed foot: pivot at y = 4 voxels, sole strictly flush at y = 0
  fillEllipsoid(draw, wx, 2.6, wz + 0.4, 3.8, 2.2, 3.8, shadeGatorHide);
  for (let z = wz - 2; z <= wz + 4; z++) {
    for (let x = wx - 3; x <= wx + 3; x++) {
      draw.point(x, 0, z, PAL.mudDark);
      draw.point(x, 1, z, PAL.mudBrown);
    }
  }
  // Four splayed heavy mud-stained clawed toes flush at y = 0
  for (const dx of [-3, -1, 1, 3]) {
    const zLen = Math.abs(dx) === 3 ? 4 : 5;
    for (let dz = 2; dz <= zLen; dz++) {
      const isClaw = dz >= zLen - 1;
      draw.point(wx + dx, 0, wz + dz, isClaw ? PAL.clawDark : PAL.oliveHide);
      if (!isClaw) draw.point(wx + dx, 1, wz + dz, PAL.mudBrown);
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 12.8, 27];
  const mouth = oralSculpt(gatorTortoiseProfile, {
    hinge,
    lip: (z) => 13.0 - Math.max(0, z - 27) * 0.04,
    tip: 41,
    baleen: false,
    skin: shadeGatorHide,
    gum: PAL.gumDusky,
    palate: PAL.palateDark,
    tongue: PAL.tonguePink,
  });

  // Seamless socket plugs across shell segments, neck, head, and 4-segment gator tail
  const plugS1 = loftSocketPlug(gatorTortoiseProfile, -8, -1, 0.32, 3);
  const plugS2 = loftSocketPlug(gatorTortoiseProfile, 6, -1, 0.32, 3);
  const plugS3 = loftSocketPlug(gatorTortoiseProfile, 16, -1, 0.36, 3);
  const plugHead = loftSocketPlug(gatorTortoiseProfile, 24, -1, 0.36, 3);
  const plugT0 = loftSocketPlug(gatorTortoiseProfile, -18, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(gatorTortoiseProfile, -28, 1, 0.38, 3);
  const plugT2 = loftSocketPlug(gatorTortoiseProfile, -38, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(gatorTortoiseProfile, -46, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: GATOR_TORTOISE_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

    const _origBone = model.bone.bind(model);
  model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (boneName !== 'head' || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      {
        const lx0 = pivot[0] - origin[0];
        const ly0 = pivot[1] - origin[1];
        const lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.clear(gx, gy, gz);
          }
        };
        const stampSem = (wx, wy, wz, col, mat) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.set(gx, gy, gz, col, mat);
          }
        };
        // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 17 + oy, 30 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 17 + oy, 30 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 17 + oy, 30 + oz, isPupil ? 0x12120e : 0xd9b32b, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 17 + 2, 30 + oz, 0x4a523c, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 17 - 1, 30 + oz, 0x4a523c, 'eyelid_skin');
            }
          }
        }
      }
    });
  };

  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_model = model.bone.bind(model);
  const _w12PrimaryMat = (b) => {
    return (b === 'spine_3') ? 'scale' : (b.includes('shell') || b.includes('torso') || b.includes('spine')) ? 'stone' : 'scale';
  };
  const _w12PalMap = [
    [0xebe3cc, 'plaster', null],
    [0x24201c, 'plaster', 'paw'],
    [0x8c4448, 'skin_living', 'oral'],
    [0x662d32, 'skin_living', 'oral'],
    [0xb85860, 'skin_living', 'oral'],
    [0x59733c, 'foliage', 'shell'],
    [0x2e261d, 'soil', 'shell'],
    [0x4d3f2f, 'soil', 'shell'],
    [0x6e5b44, 'soil', 'shell'],
    [0x363b3e, 'stone', 'shell'],
    [0x575e63, 'stone', 'shell'],
    [0x455436, 'scale', null],
    [0x2d3823, 'scale', null],
    [0xc4a862, 'scale', null],
    [0x9c8244, 'scale', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const isShell = b !== 'spine_3' && (b.includes('shell') || b.includes('torso') || b.includes('spine'));
    const isOral = b === 'head' || b === 'jaw';
    const isPaw = b.includes('paw') || b.includes('foot') || b.includes('claw');
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = isShell ? 'stone' : 'scale';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      if (e[2] === 'shell' && !isShell) continue;
      if (e[2] === 'oral' && !isOral) continue;
      if (e[2] === 'paw' && !isPaw) continue;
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
    const pm = _w12PrimaryMat(b);
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== pm) cells[i] = (g._resolveMatId(mk) << 24) | rgb;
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
  const part = sculptor(model);

  // 1. SPINE_0 (posterior serrated mud-armor shell, z = -18..-8)
  part('spine_0', 'root', [0, 14, -13], [-18, 6, -21], [18, 29, -4], (draw) => {
    draw.loft(gatorTortoiseProfile, -18, -8, shadeMudCarapace);
    drawThreeKeeledScutes(draw, [-15, -10], 22.0, 7.6, 19.8, 4.4);
    drawSerratedShellRim(draw, [-15, -10], 12.8, 11.2);
  });

  // 2. SPINE_1 (central broadest 3-keeled mud-armor carapace, z = -8..6)
  part('spine_1', 'spine_0', [0, 15, -8], [-19, 6, -14], [19, 30, 10], (draw) => {
    plugS1.draw(draw.loft, PAL.mudDark);
    draw.loft(gatorTortoiseProfile, -8, 6, shadeMudCarapace);
    drawThreeKeeledScutes(draw, [-5, 0, 5], 23.6, 8.8, 21.0, 5.2);
    drawSerratedShellRim(draw, [-5, 1, 5], 15.0, 11.0);
  });

  // 3. SPINE_2 (anterior serrated mud carapace arch, z = 6..16)
  part('spine_2', 'spine_1', [0, 14, 6], [-18, 6, 1], [18, 28, 20], (draw) => {
    plugS2.draw(draw.loft, PAL.mudDark);
    draw.loft(gatorTortoiseProfile, 6, 16, shadeMudCarapace);
    drawThreeKeeledScutes(draw, [9, 14], 21.8, 7.2, 19.6, 4.2);
    drawSerratedShellRim(draw, [9, 14], 12.2, 11.2);
  });

  // 4. SPINE_3 (thick mud-plated crocodilian neck, z = 16..24)
  part('spine_3', 'spine_2', [0, 14, 16], [-9, 8, 12], [9, 21, 27], (draw) => {
    plugS3.draw(draw.loft, PAL.oliveDark);
    draw.loft(gatorTortoiseProfile, 16, 24, shadeGatorHide);
    // Armored cervical scutes
    for (let z = 17; z <= 23; z += 3) {
      draw.point(0, 19, z, PAL.slateLight);
      draw.point(-2, 18, z, PAL.slateRidge);
      draw.point(2, 18, z, PAL.slateRidge);
    }
  });

  // 5. HEAD (elongated crocodilian-snapping skull with interlocking fangs & periscopic swamp eyes)
  part('head', 'spine_3', [0, 14, 24], [-9, 9, 19], [9, 22, 43], (draw) => {
    plugHead.draw(draw.loft, PAL.oliveDark);
    const isOralGator = (c) => c === PAL.gumDusky || c === PAL.palateDark || c === PAL.tonguePink || c === mouth.meta.throat;
    draw.loft(gatorTortoiseProfile, 24, 41, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(13.0 - Math.max(0, z - 27) * 0.04);
      if (z >= 34 && z <= 38 && Math.abs(x) <= 2 && Math.abs(u) < 0.60) {
        if (Math.abs(x) <= 1) {
          const dome = z <= 36 ? 2 : 1;
          if (y < lipZ + dome) return null;
          if (y === lipZ + dome) return PAL.palateDark;
          return shadeGatorHide(x, y, z, v, u);
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return shadeGatorHide(x, y, z, v, u);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralGator(c) && (Math.abs(u) >= 0.50 || z >= 39 || v >= 0.55)) return shadeGatorHide(x, y, z, v, u);
      return c;
    });
    mouth.dentition(draw, true);

    // Raised periscopic swamp-yellow crocodilian eye turrets, brow armor, and interlocking upper fangs
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.2, 18.0, 29.0, 1.5],
          [s * 5.6, 19.0, 25.0, 1.2],
        ],
        (x, y, z) => (z < 27 ? PAL.slateLight : PAL.slateRidge),
      );
      // Raised swamp-yellow slit eyes
      draw.point(s * 5, 17, 30, PAL.eyeYellow);
      draw.point(s * 5, 17, 31, PAL.eyeSlit);
      draw.point(s * 5, 18, 30, PAL.eyeYellow);
      // Raised snout nostrils at tip of gator muzzle
      draw.point(s * 2, 15, 39, PAL.mudDark);
      draw.point(s * 2, 15, 40, PAL.oliveHide);

      // Interlocking upper conical crocodilian fangs overhanging the jawline
      for (let z = 31; z <= 40; z += 2) {
        const w = Math.max(2, Math.round(5.4 - (z - 31) * 0.34));
        draw.point(s * w, 12, z, PAL.toothIvory);
        if (z === 33 || z === 37 || z === 39) {
          draw.point(s * w, 11, z, PAL.toothIvory);
        }
      }
    }
    // Rugged mud-crusted snout bridge ridge
    for (let z = 26; z <= 38; z += 3) {
      draw.point(0, 18 - Math.floor((z - 26) * 0.25), z, PAL.slateRidge);
    }
  });

  // 6. JAW (powerful long crocodilian lower jaw inset inside upper profile to eliminate coplanar tooth/gum z-fighting)
  const jawInsetProfile = (z) => {
    const [cy, rx, ry] = gatorTortoiseProfile(z);
    return [cy, Math.max(1.2, rx - 0.85), Math.max(1.0, ry - 0.65)];
  };
  part('jaw', 'head', hinge, [-8, 9, 26], [8, 15, 42], (draw) => {
    const isOralGatorJaw = (c) => c === PAL.gumDusky || c === PAL.palateDark || c === PAL.tonguePink || c === mouth.meta.throat;
    draw.loft(jawInsetProfile, 27, 40, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(13.0 - Math.max(0, z - 27) * 0.04);
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 38)) return PAL.oliveDark;
      if (z >= 34 && z <= 38 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return PAL.tonguePink;
          return PAL.oliveDark;
        }
        return PAL.oliveDark;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralGatorJaw(c) && (Math.abs(u) >= 0.50 || z >= 38)) return PAL.oliveDark;
      return c;
    });
    for (let z = 34; z <= 38; z++) {
      const lipZ = Math.round(13.0 - Math.max(0, z - 27) * 0.04);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipZ - 3, z, PAL.tonguePink);
        draw.point(x, lipZ - 4, z, PAL.oliveDark);
      }
      for (const s of [-2, 2]) {
        for (let y = lipZ - 3; y <= lipZ - 1; y++) {
          draw.point(s, y, z, PAL.oliveDark);
        }
      }
    }
    // Symmetric dark-olive outer chin rim (clears asymmetric tan/cream patch on lower jaw edge in +Z)
    for (let z = 36; z <= 40; z++) {
      for (let x = -4; x <= 4; x++) {
        draw.point(x, 10, z, PAL.oliveDark);
        if (Math.abs(x) >= 2 && z >= 37) draw.point(x, 11, z, PAL.oliveDark);
      }
    }

    // Interlocking upward lower crocodilian fangs (single-owner, cleanly recessed inside upper fangs)
    for (const s of [-1, 1]) {
      for (let z = 32; z <= 38; z += 2) {
        const w = Math.max(2, Math.round(4.0 - (z - 32) * 0.28));
        draw.point(s * w, 13, z, PAL.toothIvory);
      }
    }
  });

  // 7-12. FRONT STOUT MUD-SCALED LIMBS (FL / FR)
  for (const [tag, s] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const sx = s * 10;
    const ex = s * 14;
    const wx = s * 14;
    const minX = Math.min(sx, wx) - 5;
    const maxX = Math.max(sx, wx) + 5;

    part(`leg_${tag}_upper`, 'spine_2', [sx, 12, 10], [minX, 6, 4], [maxX, 17, 17], (draw) => {
      draw.rod(
        [
          [sx, 12.6, 10.0, 4.0],
          [s * 12.4, 10.2, 11.2, 3.6],
          [ex, 8.2, 12.0, 3.4],
        ],
        shadeGatorHide,
      );
      fillEllipsoid(draw, ex + s * 1.4, 10.2, 11.6, 2.2, 2.4, 2.6, shadeMudCarapace);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [ex, 8, 12], [minX, 2, 7], [maxX, 12, 18], (draw) => {
      draw.rod(
        [
          [ex, 8.4, 12.0, 3.4],
          [wx, 4.0, 12.8, 3.2],
        ],
        shadeGatorHide,
      );
      draw.point(wx + s * 2, 6, 14, PAL.slateLight);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [wx, 4, 13], [wx - 5, 0, 8], [wx + 5, 6, 21], (draw) => {
      sculptMudSwampFoot(draw, wx, 13);
    });
  }

  // 13-18. BACK STOUT MUD-SCALED LIMBS (BL / BR)
  for (const [tag, s] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const sx = s * 10;
    const kx = s * 14;
    const ax = s * 14;
    const minX = Math.min(sx, ax) - 5;
    const maxX = Math.max(sx, ax) + 5;

    part(`leg_${tag}_upper`, 'spine_0', [sx, 12, -11], [minX, 6, -18], [maxX, 17, -5], (draw) => {
      draw.rod(
        [
          [sx, 12.6, -11.0, 4.2],
          [s * 12.4, 10.2, -11.8, 3.7],
          [kx, 8.2, -12.4, 3.4],
        ],
        shadeGatorHide,
      );
      fillEllipsoid(draw, kx + s * 1.4, 10.2, -12.0, 2.2, 2.4, 2.6, shadeMudCarapace);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 8, -12], [minX, 2, -18], [maxX, 12, -7], (draw) => {
      draw.rod(
        [
          [kx, 8.4, -12.4, 3.4],
          [ax, 4.0, -12.0, 3.2],
        ],
        shadeGatorHide,
      );
      draw.point(ax + s * 2, 6, -10, PAL.slateLight);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [ax, 4, -12], [ax - 5, 0, -17], [ax + 5, 6, -5], (draw) => {
      sculptMudSwampFoot(draw, ax, -12);
    });
  }

  // 19-22. LONG 4-SEGMENT SPINY CROCODILIAN TAIL (tail_0..tail_3)
  part('tail_0', 'spine_0', [0, 12, -18], [-8, 6, -31], [8, 22, -13], (draw) => {
    plugT0.draw(draw.loft, PAL.oliveDark);
    draw.loft(gatorTortoiseProfile, -28, -18, shadeGatorHide);
    // Double crocodilian sawtooth dorsal scutes along tail base
    for (let z = -27; z <= -19; z += 3) {
      for (const s of [-1, 1]) {
        draw.rod(
          [
            [s * 2.2, 16.4, z, 1.1],
            [s * 2.4, 19.6, z - 1.4, 0.7],
          ],
          PAL.slateRidge,
        );
      }
    }
  });

  part('tail_1', 'tail_0', [0, 11, -28], [-6, 6, -41], [6, 20, -23], (draw) => {
    plugT1.draw(draw.loft, PAL.oliveDark);
    draw.loft(gatorTortoiseProfile, -38, -28, shadeGatorHide);
    for (let z = -37; z <= -29; z += 3) {
      draw.rod(
        [
          [0, 14.8, z, 1.2],
          [0, 18.6, z - 1.5, 0.7],
        ],
        (x, y, zz) => (y > 17 ? PAL.slateLight : PAL.slateRidge),
      );
    }
  });

  part('tail_2', 'tail_1', [0, 10, -38], [-5, 6, -49], [5, 18, -33], (draw) => {
    plugT2.draw(draw.loft, PAL.oliveDark);
    draw.loft(gatorTortoiseProfile, -46, -38, shadeGatorHide);
    for (let z = -45; z <= -39; z += 3) {
      draw.rod(
        [
          [0, 13.0, z, 1.0],
          [0, 16.4, z - 1.4, 0.65],
        ],
        (x, y, zz) => (y > 15 ? PAL.slateLight : PAL.slateRidge),
      );
    }
  });

  part('tail_3', 'tail_2', [0, 10, -46], [-4, 6, -60], [4, 16, -42], (draw) => {
    plugT3.draw(draw.loft, PAL.oliveDark);
    draw.loft(gatorTortoiseProfile, -56, -46, shadeGatorHide);
    for (let z = -54; z <= -48; z += 3) {
      draw.rod(
        [
          [0, 11.2, z, 0.9],
          [0, 14.0, z - 1.2, 0.6],
        ],
        PAL.slateLight,
      );
    }
    // Sharp spiked crocodilian tail tip
    draw.rod(
      [
        [0, 9.4, -55.5, 1.0],
        [0, 10.8, -59.0, 0.6],
      ],
      PAL.slateRidge,
    );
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

function _w7b_orig_build(opts = {}) {
  return buildVisual(opts);
}

export class MudarmorGatorTortoiseAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '泥铠鳄龟兽',
      nameEn: 'Mud-Armor Snapping Gator Tortoise',
      lore: '半沉在雾林黑泥浅水中的长尾鳄龟兽，背覆硬化淤泥与水藻伪装成浮岛，火焰烘烤使泥铠干裂剥落后方可伤及本体。',
      ecosystemBiome: 'swamp_mistwood',
      polityId: 'neutral_mistfen_apothecary_coven',
      rigCategory: 'quadruped',
      sizeTier: 'large',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'carnivore',
      trophicTier: 4,
      circadianHabit: 'crepuscular',
      magicStoneTier: 'C',
      weaknessTag: 'fire',
      rarityTier: 2,
      climateTags: ['humid', 'warm'],
      tags: ['monsters', 'c11_mid_tier_beast', 'swamp_mistwood', 'mud_tortoise'],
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
  return new MudarmorGatorTortoiseAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ITEM_ID,
  packId: PACK_ID,
  name: '泥铠鳄龟兽',
  nameEn: 'Mud-Armor Snapping Gator Tortoise',
  domain: 'monsters',
  ecosystemBiome: 'swamp_mistwood',
  polityId: 'neutral_mistfen_apothecary_coven',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  voxelSizeMeters: VOXEL_SIZE_M,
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
