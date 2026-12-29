/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_coral_thornback_turtle.js
 * S5 Phase 2 (Wave P2F34 / Seat neon02) standalone V3.2 coastal mid-tier monster module:
 * `c11_mhb_mon_coral_thornback_turtle` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Coral-Spire Thornback Reef Turtle (heavy armored reef quadruped beast) V3.2 sculpt:
 * - High-domed coastal blue-grey limestone carapace (`spine_0..spine_2`) with flared
 *   marginal scutes, warm cream-ivory ventral plastron, ivory bone rim spurs, and
 *   branching crimson/coral-red/salmon-orange staghorn coral spire clusters across the dome.
 * - Heavy scaly neck (`spine_3`) and armored snapping-turtle head (`head`) with
 *   articulated hooked-beak lower jaw (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Four thick columnar scale-armored pillar limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`)
 *   ending in broad 4-clawed heavy feet (`paw_{FL,FR,BL,BR}`) grounded flush at `y = 0`,
 *   plus a 2-segment spiny short tail (`tail_0`, `tail_1`) with `loftSocketPlug` overlaps.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD
 *   (`LOD0` / `LOD1`), and full reef terrestrial + aquatic action support.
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
  clade: "chelonian_turtle",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4d5c48",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e6c656",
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
        -0.14,
        0.056,
        0.14
      ],
      "max": [
        -0.084,
        0.112,
        0.196
      ]
    },
    "center": [
      -0.112,
      0.084,
      0.168
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "Round",
    "irisHex": "#e8a432",
    "eyelidHex": "#3a4a52",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a432",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.112,
        0.056,
        0.14
      ],
      "max": [
        0.168,
        0.112,
        0.196
      ]
    },
    "center": [
      0.14,
      0.084,
      0.168
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "Round",
    "irisHex": "#e8a432",
    "eyelidHex": "#3a4a52",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8a432",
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


export const ITEM_ID = 'c11_mhb_mon_coral_thornback_turtle';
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
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.028, 0.112]),
      max: Object.freeze([-0.084, 0.14, 0.224]),
    }),
    center: Object.freeze([-0.112, 0.084, 0.168]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.028,
    pupilShape: 'Round',
    irisHex: '#e8a432',
    eyelidHex: '#3a4a52',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.112, 0.028, 0.112]),
      max: Object.freeze([0.168, 0.14, 0.224]),
    }),
    center: Object.freeze([0.14, 0.084, 0.168]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.028,
    pupilShape: 'Round',
    irisHex: '#e8a432',
    eyelidHex: '#3a4a52',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;


export const motionProfile = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'heavy',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.08,
  tailLag: 0.64,
  sway: 0.003,
  lateral: 0.018,
  counter: 0.055,
  crestLag: 0.30,
  breathHz: 0.38,
  breath: 0.002,
  curiosity: 0.12,
  jawOpen: 0.56,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.48,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Heavy columnar reef-turtle feet: ankle/wrist pivots at y = 4 voxels, flat soles flush at y = 0.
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

const TURTLE_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.08, 0.10], ry: [-0.10, 0.10], rz: [-0.08, 0.08], bend: 0.12 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.08, 0.10], ry: [-0.10, 0.10], rz: [-0.08, 0.08], bend: 0.12 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.10, 0.12], ry: [-0.12, 0.12], rz: [-0.08, 0.08], bend: 0.14 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.26, 0.28], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.30], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.64], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.64 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.50, 0.50], ry: [-0.20, 0.20], rz: [-0.22, 0.22], bend: 0.52 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.56, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.56 }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.28, 0.32], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.32 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.50, 0.50], ry: [-0.20, 0.20], rz: [-0.22, 0.22], bend: 0.52 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.56, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.56 }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.28, 0.32], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.32 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.50, 0.50], ry: [-0.20, 0.20], rz: [-0.22, 0.22], bend: 0.52 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.56], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.56 }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.28, 0.32], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.32 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.50, 0.50], ry: [-0.20, 0.20], rz: [-0.22, 0.22], bend: 0.52 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.56], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.56 }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.28, 0.32], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.32 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.22], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.40 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.46 }),
});

const PAL = Object.freeze({
  reefDark: 0x2b3a42,
  reefStone: 0x465b66,
  reefLight: 0x68808c,
  barnaclePale: 0x9eb0b5,
  skinSlate: 0x3a4d54,
  skinScale: 0x526970,
  plastronCream: 0xe8dfc6,
  plastronBone: 0xcfc3a3,
  coralDeep: 0xb52b34,
  coralRed: 0xe04842,
  coralSalmon: 0xf57c5e,
  coralTip: 0xffb194,
  boneSpur: 0xd9ceb2,
  clawDark: 0x24282b,
  eyeAmber: 0xf0b238,
  eyePupil: 0x14171a,
  gumPink: 0xb5535c,
  palateDark: 0x873842,
  tonguePink: 0xd46a74,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Heavy domed reef-turtle profile: short spiny tail (-34) -> broad domed limestone shell (-18..16) -> thick neck (16..24) -> hooked beak snout (+35).
const turtleProfile = axialProfile([
  [-36, 10.6, 1.2, 1.4],
  [-28, 11.4, 2.8, 2.6],
  [-20, 12.6, 5.4, 4.2],
  [-14, 15.0, 12.8, 7.6],
  [-6, 16.8, 16.2, 9.6],
  [2, 17.2, 16.8, 10.0],
  [10, 16.4, 14.8, 8.8],
  [16, 14.4, 9.6, 6.2],
  [21, 14.0, 5.4, 4.6],
  [26, 14.2, 5.8, 4.8],
  [31, 14.0, 5.2, 4.2],
  [35, 13.4, 3.0, 2.8],
]);

function shadeCarapace(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Warm cream-ivory ventral plastron under the shell
  if (ny < -0.34) {
    const seam = (Math.abs(x) <= 1 || ((z + 60) % 6 === 0));
    return seam ? PAL.plastronBone : PAL.plastronCream;
  }
  // Hexagonal limestone scute plates on the upper dome
  const scuteSeam =
    ((Math.abs(x) + Math.abs(z) + 60) % 7 === 0) ||
    ((z + 60) % 8 === 0 && ny > 0.2);
  if (scuteSeam) return PAL.reefDark;
  // Calcified pale barnacle clusters & pink coral crust patches on dome ridges
  if (ny > 0.55 && n > 0.88) return PAL.barnaclePale;
  if (ny > 0.45 && Math.abs(nx) < 0.55 && n > 0.80 && ((x * 3 + z * 5) & 7) === 0) {
    return PAL.coralDeep;
  }
  if (ny > 0.35) return n > 0.48 ? PAL.reefStone : PAL.reefLight;
  return n > 0.5 ? PAL.reefDark : PAL.reefStone;
}

function shadeTurtleSkin(x, y, z, ny = 0) {
  const n = scaleHash(x + 19, y + 31, z + 43);
  if (ny < -0.45) return n > 0.5 ? PAL.plastronBone : PAL.plastronCream;
  if (n > 0.72) return PAL.skinScale;
  if (n < 0.25) return PAL.reefDark;
  return PAL.skinSlate;
}

function shadeCoralBranch(x, y, z, baseY) {
  const h = y - baseY;
  const n = scaleHash(x + 5, y + 13, z + 29);
  if (h >= 7) return n > 0.45 ? PAL.coralTip : PAL.coralSalmon;
  if (h >= 4) return n > 0.5 ? PAL.coralSalmon : PAL.coralRed;
  if (h >= 1.5) return PAL.coralRed;
  return n > 0.4 ? PAL.coralDeep : PAL.reefLight;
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

function drawCoralCluster(draw, bx, by, bz, height, leanX, leanZ) {
  const colFn = (x, y, z) => shadeCoralBranch(x, y, z, by);
  // Primary staghorn coral trunk rising from limestone carapace
  const midX = bx + leanX * 0.45;
  const midY = by + height * 0.52;
  const midZ = bz + leanZ * 0.45;
  const topX = bx + leanX;
  const topY = by + height;
  const topZ = bz + leanZ;
  draw.rod(
    [
      [bx, by - 1, bz, 1.8],
      [midX, midY, midZ, 1.4],
      [topX, topY, topZ, 0.9],
    ],
    colFn,
  );
  // Secondary forked coral tine
  draw.rod(
    [
      [midX, midY, midZ, 1.2],
      [midX + (leanX >= 0 ? 2.4 : -2.4), midY + height * 0.36, midZ - 1.4, 0.8],
    ],
    colFn,
  );
  // Tertiary lower coral bud
  draw.rod(
    [
      [bx, by + 1, bz, 1.1],
      [bx + (leanX >= 0 ? -1.8 : 1.8), by + height * 0.42, bz + 1.6, 0.75],
    ],
    colFn,
  );
}

function drawShellRimSpurs(draw, zList, rimX, rimY) {
  for (const z of zList) {
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * rimX, rimY, z, 1.4],
          [s * (rimX + 3.0), rimY + 0.6, z - 0.8, 0.75],
        ],
        (x, y, zz) => (Math.abs(x) > rimX + 1.4 ? PAL.boneSpur : PAL.reefLight),
      );
    }
  }
}

function sculptHeavyPillarFoot(draw, wx, wz) {
  // Broad heavy elephantine reef-turtle foot: pivot at y = 4 voxels, sole strictly flush at y = 0
  fillEllipsoid(draw, wx, 2.6, wz + 0.2, 4.0, 2.3, 4.0, shadeTurtleSkin);
  // Flat armored sole pad strictly at y = 0..1
  for (let z = wz - 3; z <= wz + 3; z++) {
    for (let x = wx - 3; x <= wx + 3; x++) {
      if ((x - wx) * (x - wx) + (z - wz) * (z - wz) <= 13) {
        draw.point(x, 0, z, PAL.reefDark);
        draw.point(x, 1, z, PAL.skinSlate);
      }
    }
  }
  // Four thick blunt armored toe claws jutting forward at y = 0..1
  for (const dx of [-2.4, -0.8, 0.8, 2.4]) {
    const cx = Math.round(wx + dx);
    const cz = wz + (Math.abs(dx) > 1.5 ? 3 : 4);
    draw.point(cx, 0, cz, PAL.clawDark);
    draw.point(cx, 0, cz + 1, PAL.boneSpur);
    draw.point(cx, 1, cz, PAL.skinScale);
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 13.4, 25];
  const mouth = oralSculpt(turtleProfile, {
    hinge,
    lip: (z) => 13.6 - Math.max(0, z - 25) * 0.08,
    tip: 35,
    baleen: false,
    skin: shadeTurtleSkin,
    gum: PAL.gumPink,
    palate: PAL.palateDark,
    tongue: PAL.tonguePink,
  });

  // Seamless socket plugs across shell segments, neck, head, and short spiny tail
  const plugS1 = loftSocketPlug(turtleProfile, -8, -1, 0.30, 3);
  const plugS2 = loftSocketPlug(turtleProfile, 6, -1, 0.30, 3);
  const plugS3 = loftSocketPlug(turtleProfile, 16, -1, 0.36, 3);
  const plugHead = loftSocketPlug(turtleProfile, 24, -1, 0.36, 3);
  const plugT0 = loftSocketPlug(turtleProfile, -18, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(turtleProfile, -26, 1, 0.40, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: TURTLE_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_model = model.bone.bind(model);
  const _w12PrimaryMat = (b) => {
    return (b === 'spine_3') ? 'scale' : (b.includes('shell') || b.includes('torso') || b.includes('spine') || b.includes('carapace')) ? 'stone' : 'scale';
  };
  const _w12PalMap = [
    [0xb52b34, 'plaster', null],
    [0xe04842, 'plaster', null],
    [0xf57c5e, 'plaster', null],
    [0xffb194, 'plaster', null],
    [0xe8dfc6, 'plaster', null],
    [0xcfc3a3, 'plaster', null],
    [0xd9ceb2, 'plaster', null],
    [0x24282b, 'plaster', 'claw'],
    [0xb5535c, 'skin_living', 'oral'],
    [0x873842, 'skin_living', 'oral'],
    [0xd46a74, 'skin_living', 'oral'],
    [0x465b66, 'stone', 'shell'],
    [0x68808c, 'stone', 'shell'],
    [0x9eb0b5, 'stone', 'shell'],
    [0x2b3a42, 'scale', null],
    [0x3a4d54, 'scale', null],
    [0x526970, 'scale', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const isShell = b !== 'spine_3' && (b.includes('shell') || b.includes('torso') || b.includes('spine') || b.includes('carapace'));
    const isOral = b === 'head' || b === 'jaw';
    const isClaw = b.includes('paw') || b.includes('claw') || b.includes('foot');
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = isShell ? 'stone' : 'scale';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      const cond = e[2];
      if (cond === 'shell' && !isShell) continue;
      if (cond === 'oral' && !isOral) continue;
      if (cond === 'claw' && !isClaw) continue;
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



function sculptorWithHeadMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, draw);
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

  // 1. SPINE_0 (posterior domed reef carapace & rear plastron, z = -18..-8)
  part('spine_0', 'root', [0, 15, -13], [-19, 7, -22], [19, 32, -4], (draw) => {
    draw.loft(turtleProfile, -18, -8, shadeCarapace);
    // Rear marginal bone spurs
    drawShellRimSpurs(draw, [-15, -10], 13.2, 11.4);
    // Posterior reef coral clusters
    drawCoralCluster(draw, 0, 23.0, -12.0, 7.2, 0.0, -2.2);
    for (const s of [-1, 1]) {
      drawCoralCluster(draw, s * 7.8, 20.6, -12.5, 6.2, s * 2.2, -1.8);
    }
  });

  // 2. SPINE_1 (central highest limestone carapace dome with towering coral spires, z = -8..6)
  part('spine_1', 'spine_0', [0, 16, -8], [-21, 7, -14], [21, 38, 10], (draw) => {
    plugS1.draw(draw.loft, PAL.reefDark);
    draw.loft(turtleProfile, -8, 6, shadeCarapace);
    // Flared mid-carapace rim bone spurs
    drawShellRimSpurs(draw, [-5, 1, 5], 16.0, 11.2);
    // Iconic central coral-spire crown on top of the limestone dome
    drawCoralCluster(draw, 0, 26.8, -1.0, 9.6, 0.4, -1.6);
    drawCoralCluster(draw, 0, 26.2, 4.2, 7.6, -0.5, 1.4);
    for (const s of [-1, 1]) {
      drawCoralCluster(draw, s * 8.6, 24.4, -3.5, 8.0, s * 2.6, -1.2);
      drawCoralCluster(draw, s * 9.2, 23.6, 3.0, 7.2, s * 2.8, 1.0);
      // Heavy calcified bone ridge spikes flanking the coral spires
      draw.rod(
        [
          [s * 13.2, 18.2, -1.0, 1.7],
          [s * 16.4, 21.4, -1.8, 0.9],
        ],
        PAL.boneSpur,
      );
    }
  });

  // 3. SPINE_2 (anterior carapace arch & front plastron collar, z = 6..16)
  part('spine_2', 'spine_1', [0, 15, 6], [-19, 7, 1], [19, 32, 20], (draw) => {
    plugS2.draw(draw.loft, PAL.reefDark);
    draw.loft(turtleProfile, 6, 16, shadeCarapace);
    drawShellRimSpurs(draw, [9, 14], 13.0, 11.4);
    // Front brow coral spires framing the neck opening
    for (const s of [-1, 1]) {
      drawCoralCluster(draw, s * 6.8, 22.0, 11.2, 6.4, s * 2.0, 1.8);
    }
    drawCoralCluster(draw, 0, 23.8, 10.6, 6.8, 0.0, 1.6);
  });

  // 4. SPINE_3 (thick heavily creased reptilian neck emerging from shell arch, z = 16..24)
  part('spine_3', 'spine_2', [0, 14, 16], [-8, 8, 12], [8, 21, 27], (draw) => {
    plugS3.draw(draw.loft, PAL.skinSlate);
    draw.loft(turtleProfile, 16, 24, shadeTurtleSkin);
    // Dorsal neck osteoderm studs
    for (let z = 17; z <= 23; z += 3) {
      draw.point(0, 19, z, PAL.boneSpur);
      draw.point(-2, 18, z, PAL.skinScale);
      draw.point(2, 18, z, PAL.skinScale);
    }
  });

  // 5. HEAD (armored snapping-turtle skull with hooked ivory beak & amber eyes)
  part('head', 'spine_3', [0, 14, 24], [-10, 8, 18], [10, 22, 38], (draw) => {
    plugHead.draw(draw.loft, PAL.skinSlate);
    draw.loft(turtleProfile, 24, 35, mouth.upper);
    mouth.dentition(draw, true);

    // Armored supraorbital brow ridges, cheek horns, eyes, and hooked snapping beak tip
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.4, 18.0, 26.8, 1.5],
          [s * 5.8, 19.2, 23.6, 1.1],
        ],
        (x, y, z) => (z < 25 ? PAL.boneSpur : PAL.reefLight),
      );
      // Cheek bone spur
      draw.rod(
        [
          [s * 5.6, 14.0, 26.0, 1.2],
          [s * 7.4, 13.8, 24.0, 0.9],
        ],
        PAL.boneSpur,
      );
      // Clear eye socket cavity + solid dark backing + clear +Z sightline
      const eyeXs = s < 0 ? [-6, -5] : [4, 5];
      for (let _ey = 16; _ey <= 17; _ey++) {
        for (let _ez = 28; _ez <= 31; _ez++) {
          for (const _ex of eyeXs) draw.clear(_ex, _ey, _ez);
          draw.point(s < 0 ? -4 : 3, _ey, _ez, 0x111014);
        }
        draw.point(s < 0 ? -5 : 4, _ey, 27, 0x111014);
      }
      // Clear front (+Z) brow overhang occluding either eye
      for (let _ey = 16; _ey <= 17; _ey++) {
        for (let _ez = 32; _ez <= 33; _ez++) {
          for (const _ex of eyeXs) draw.clear(_ex, _ey, _ez);
        }
      }
      // Orbital eyelid rim ('eyelid_skin') & exact mirror-symmetric 2x2x2 uniform yellow eyes ('eye_cornea')
      for (let z = 28; z <= 31; z++) {
        for (const ex of eyeXs) {
          draw.point(ex, 18, z, PAL.skinSlate, 'eyelid_skin');
          draw.point(ex, 15, z, PAL.skinSlate, 'eyelid_skin');
        }
      }
      for (const ex of eyeXs) {
        for (let ey = 16; ey <= 17; ey++) {
          for (let ez = 28; ez <= 31; ez++) {
            draw.point(ex, ey, ez, PAL.eyeAmber, 'eye_cornea');
          }
        }
      }
      // Serrated upper keratinous beak rim
      for (let z = 29; z <= 34; z += 2) {
        const w = Math.max(1, Math.round(4.4 - (z - 29) * 0.55));
        draw.point(s * w, 12, z, PAL.boneSpur);
      }
    }
    // Iconic downward-hooked snapping turtle beak tip
    draw.rod(
      [
        [0, 14.2, 34.4, 1.4],
        [0, 12.6, 35.8, 1.1],
        [0, 11.2, 35.6, 0.8],
      ],
      PAL.boneSpur,
    );
    // Small coral barnacle ridge on crown
    draw.point(0, 19, 26, PAL.coralRed);
    draw.point(0, 20, 26, PAL.coralSalmon);
    // Strictly interior oral roof vault (z=31..32) & throat bulkhead (z=29..30), enclosed by hooked beak
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 11; y <= 16; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 31; z <= 32; z++) {
      for (let y = 12; y <= 15; y++) draw.clear(0, y, z);
      draw.point(0, 16, z, PAL.palateDark);
      for (const sx of [-1, 1]) {
        for (let y = 12; y <= 14; y++) draw.clear(sx, y, z);
        draw.point(sx, 15, z, PAL.palateDark);
        draw.clear(sx * 2, 12, z);
        draw.point(sx * 2, 13, z, PAL.gumPink);
      }
    }
  });

  // 6. JAW (powerful lower snapping beak jaw)
  part('jaw', 'head', hinge, [-7, 9, 24], [7, 15, 36], (draw) => {
    // Recess jaw slightly inward & lower at the cheek/underside seam to eliminate z-fighting
    draw.loft(turtleProfile, 26, 35, (x, y, z, v, u, depth) => {
      if (y >= 14) return null;
      if (Math.abs(u) > 0.86 && y >= 12) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
    mouth.dentition(draw, false);
    // Strictly interior tongue trough (z=31..32, x=-2..2), enclosed by solid lower beak & chin
    for (let z = 28; z <= 33; z++) {
      for (let x = -3; x <= 3; x++) {
        draw.point(x, 10, z, shadeTurtleSkin(x, 10, z, -0.8));
      }
    }
    for (let z = 31; z <= 32; z++) {
      for (let y = 12; y <= 14; y++) draw.clear(0, y, z);
      draw.point(0, 11, z, PAL.tonguePink);
      for (const sx of [-1, 1]) {
        for (let y = 13; y <= 14; y++) draw.clear(sx, y, z);
        draw.point(sx, 12, z, PAL.tonguePink);
        draw.point(sx * 2, 14, z, PAL.gumPink);
      }
    }
    // Upward-hooked lower beak tip
    draw.rod(
      [
        [0, 11.2, 33.8, 1.2],
        [0, 12.4, 34.8, 0.9],
      ],
      PAL.boneSpur,
    );
  });

  // 7-12. FRONT HEAVY COLUMNAR PILLAR LIMBS (FL / FR)
  for (const [tag, s] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const sx = s * 11;
    const ex = s * 14;
    const wx = s * 14;
    const minX = Math.min(sx, wx) - 5;
    const maxX = Math.max(sx, wx) + 5;

    part(`leg_${tag}_upper`, 'spine_2', [sx, 12, 11], [minX, 6, 5], [maxX, 17, 18], (draw) => {
      draw.rod(
        [
          [sx, 12.6, 11.0, 4.2],
          [s * 12.8, 10.2, 11.8, 3.8],
          [ex, 8.2, 12.4, 3.6],
        ],
        shadeTurtleSkin,
      );
      // Limestone & coral forearm armor shield plates
      fillEllipsoid(draw, ex + s * 1.4, 10.2, 12.8, 2.2, 2.4, 2.8, shadeCarapace);
      draw.point(ex + s * 3, 10, 13, PAL.coralRed);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [ex, 8, 12], [minX, 2, 7], [maxX, 12, 18], (draw) => {
      draw.rod(
        [
          [ex, 7.6, 12.4, 3.0],
          [wx, 4.0, 13.0, 3.0],
        ],
        shadeTurtleSkin,
      );
      // Heavy osteoderm scale bumps down front of leg
      for (let y = 5; y <= 8; y += 2) {
        draw.point(wx + s * 2, y, 15, PAL.barnaclePale);
      }
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [wx, 4, 13], [wx - 5, 0, 8], [wx + 5, 6, 20], (draw) => {
      sculptHeavyPillarFoot(draw, wx, 13);
    });
  }

  // 13-18. BACK HEAVY COLUMNAR PILLAR LIMBS (BL / BR)
  for (const [tag, s] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const sx = s * 11;
    const kx = s * 14;
    const ax = s * 14;
    const minX = Math.min(sx, ax) - 5;
    const maxX = Math.max(sx, ax) + 5;

    part(`leg_${tag}_upper`, 'spine_0', [sx, 12, -11], [minX, 6, -18], [maxX, 17, -5], (draw) => {
      draw.rod(
        [
          [sx, 12.6, -11.0, 4.4],
          [s * 12.8, 10.2, -11.8, 3.9],
          [kx, 8.2, -12.2, 3.6],
        ],
        shadeTurtleSkin,
      );
      fillEllipsoid(draw, kx + s * 1.4, 10.2, -12.0, 2.2, 2.4, 2.8, shadeCarapace);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 8, -12], [minX, 2, -18], [maxX, 12, -7], (draw) => {
      draw.rod(
        [
          [kx, 8.4, -12.2, 3.6],
          [ax, 4.0, -12.0, 3.4],
        ],
        shadeTurtleSkin,
      );
      draw.point(ax + s * 2, 6, -10, PAL.barnaclePale);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [ax, 4, -12], [ax - 5, 0, -17], [ax + 5, 6, -5], (draw) => {
      sculptHeavyPillarFoot(draw, ax, -12);
    });
  }

  // 19-20. SPINY SHORT ARMORED REEF TAIL (tail_0, tail_1)
  part('tail_0', 'spine_0', [0, 12, -18], [-7, 7, -29], [7, 19, -13], (draw) => {
    plugT0.draw(draw.loft, PAL.skinSlate);
    draw.loft(turtleProfile, -26, -18, shadeTurtleSkin);
    // Dorsal bone & coral spikes along short tail base
    for (let z = -25; z <= -19; z += 3) {
      draw.rod(
        [
          [0, 14.2, z, 1.1],
          [0, 17.2, z - 1.2, 0.7],
        ],
        z === -22 ? PAL.coralRed : PAL.boneSpur,
      );
    }
  });

  part('tail_1', 'tail_0', [0, 11, -26], [-5, 7, -39], [5, 17, -22], (draw) => {
    plugT1.draw(draw.loft, PAL.skinSlate);
    draw.loft(turtleProfile, -36, -26, shadeTurtleSkin);
    // Spiked bony tail tip
    draw.rod(
      [
        [0, 11.4, -30.0, 1.0],
        [0, 13.8, -32.2, 0.65],
      ],
      PAL.boneSpur,
    );
    draw.rod(
      [
        [0, 10.6, -35.0, 1.0],
        [0, 11.6, -38.2, 0.65],
      ],
      PAL.coralRed,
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

function _w8aOrig_build(opts = {}) {
  return buildVisual(opts);
}

export class CoralThornbackTurtleAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '珊瑚刺背龟',
      nameEn: 'Coral-Spire Thornback Reef Turtle',
      lore: '背甲共生着锋利粉红石珊瑚簇的礁湾巨龟，缩首震地时会散播刺细胞水雾，唯有翻转或瞄准颈窝软皮方能奏效。',
      ecosystemBiome: 'coastal_reef_bay',
      polityId: 'kingdom_greyharbor_south',
      rigCategory: 'quadruped',
      sizeTier: 'large',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'omnivore',
      trophicTier: 3,
      circadianHabit: 'diurnal',
      magicStoneTier: 'C',
      weaknessTag: 'blunt',
      rarityTier: 2,
      climateTags: ['maritime', 'warm'],
      tags: ['monsters', 'c11_mid_tier_beast', 'coastal_reef_bay', 'coral_turtle'],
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
  return new CoralThornbackTurtleAsset();
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '珊瑚刺背龟',
  nameEn: 'Coral-Spire Thornback Reef Turtle',
  domain: 'monsters',
  ecosystemBiome: 'coastal_reef_bay',
  polityId: 'kingdom_greyharbor_south',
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
