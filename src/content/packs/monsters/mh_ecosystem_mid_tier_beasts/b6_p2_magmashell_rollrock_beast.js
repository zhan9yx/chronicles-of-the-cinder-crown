/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_magmashell_rollrock_beast.js
 * S5 Phase 2 (Wave P2F36 / Seat neon02) standalone V3.2 volcanic mid-tier monster module:
 * `c11_mhb_mon_magmashell_rollrock_beast` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Magma-Shell Slag Roller Beast (volcanic armored armadillo-roller quadruped) V3.2 sculpt:
 * - High-arched domed carapace (`spine_0..spine_2`) built from overlapping interlocking
 *   charcoal-basalt and oxidized russet-iron armor bands separated by blazing molten-orange
 *   and ember-gold lava fissures.
 * - Heavy volcanic armored collar (`spine_3`), tapered pointed snout head (`head`) with
 *   armored cranial shield and swept cheek plates, and articulated jaw (`jaw`) sculpted via
 *   `OralSculpt` (`oral: mouth.meta`) with a long protruding crimson tongue.
 * - Massive burrowing forelimbs (`leg_{FL,FR}_{upper,lower}`) ending in oversized curved
 *   obsidian digging claws (`paw_{FL,FR}`) and compact sturdy hindlimbs (`leg_{BL,BR}_{upper,lower}`,
 *   `paw_{BL,BR}`), all grounded flush at `y = 0`.
 * - Multi-segment banded armor short tail (`tail_0..tail_2`) with seamless `loftSocketPlug`
 *   overlaps and molten inter-ring seams.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD (`LOD0` / `LOD1`),
 *   and full terrestrial volcanic combat action support.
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
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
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
        -0.14,
        0.028,
        0.14
      ],
      "max": [
        -0.084,
        0.084,
        0.196
      ]
    },
    "center": [
      -0.112,
      0.056,
      0.168
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "Round",
    "irisHex": "#ff6e24",
    "eyelidHex": "#2c2628",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.112,
        0.028,
        0.14
      ],
      "max": [
        0.168,
        0.084,
        0.196
      ]
    },
    "center": [
      0.14,
      0.056,
      0.168
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "Round",
    "irisHex": "#ff6e24",
    "eyelidHex": "#2c2628",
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


export const ITEM_ID = 'c11_mhb_mon_magmashell_rollrock_beast';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE_M = 0.028;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0, 0.112]),
      max: Object.freeze([-0.084, 0.112, 0.224]),
    }),
    center: Object.freeze([-0.112, 0.056, 0.168]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'Round',
    irisHex: '#ff6e24',
    eyelidHex: '#2c2628',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.112, 0, 0.112]),
      max: Object.freeze([0.168, 0.112, 0.224]),
    }),
    center: Object.freeze([0.14, 0.056, 0.168]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'Round',
    irisHex: '#ff6e24',
    eyelidHex: '#2c2628',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const motionProfile = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'heavy',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.48,
  tailLag: 0.72,
  sway: 0.003,
  lateral: 0.022,
  counter: 0.075,
  crestLag: 0.34,
  breathHz: 0.50,
  breath: 0.002,
  curiosity: 0.15,
  jawOpen: 0.58,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Heavy digging forepaws & sturdy hind feet: ankle/wrist pivots at y = 4 voxels, soles flush at y = 0.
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

const ROLLROCK_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.22, 0.28], ry: [-0.16, 0.16], rz: [-0.10, 0.10], bend: 0.30 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.24, 0.30], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.32 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.24, 0.30], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.32 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.28, 0.32], ry: [-0.30, 0.30], rz: [-0.16, 0.16], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.32], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.66], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.66 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.60, 0.60], ry: [-0.24, 0.24], rz: [-0.26, 0.26], bend: 0.62 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.68, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.68 }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.34, 0.40], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.40 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.60, 0.60], ry: [-0.24, 0.24], rz: [-0.26, 0.26], bend: 0.62 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.68, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.68 }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.34, 0.40], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.40 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.58, 0.58], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.60 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.66], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.66 }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.32, 0.36], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.36 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.58, 0.58], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.60 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.66], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.66 }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.32, 0.36], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.36 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.24], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.38 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.26], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.44 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.28], ry: [-0.48, 0.48], rz: [-0.20, 0.20], bend: 0.50 }),
});

const PAL = Object.freeze({
  charcoalDark: 0x1b191c,
  basaltShell: 0x2f2b2e,
  russetIron: 0x593026,
  slagRust: 0x753f2e,
  magmaDeep: 0x9e1f0d,
  moltenOrange: 0xeb4e12,
  emberGold: 0xff9e1f,
  ashBelly: 0x3b3536,
  clawObsidian: 0x141317,
  clawEdge: 0x8c7d70,
  eyeEmber: 0xffb424,
  eyePupil: 0x120d0c,
  gumRed: 0x942a22,
  palateDark: 0x6b1d19,
  tongueLong: 0xd94848,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// High-arched volcanic armadillo roller profile: banded short tail (-38) -> domed banded magma shell (-18..16) -> armored collar (16..22) -> pointed snout (+36).
const rollrockProfile = axialProfile([
  [-40, 9.6, 1.3, 1.4],
  [-32, 10.6, 2.8, 2.6],
  [-24, 12.0, 4.8, 4.0],
  [-16, 14.8, 10.6, 7.6],
  [-6, 17.0, 13.4, 9.8],
  [4, 17.2, 13.6, 10.0],
  [12, 15.8, 11.4, 8.4],
  [18, 14.0, 7.6, 6.0],
  [23, 13.6, 5.4, 4.6],
  [28, 13.4, 4.6, 4.0],
  [33, 12.6, 3.0, 2.8],
  [37, 12.0, 1.8, 1.8],
]);

function shadeMagmaCarapace(x, y, z, ny = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Tough volcanic ash-leather underbelly
  if (ny < -0.40) {
    return n > 0.55 ? PAL.ashBelly : PAL.charcoalDark;
  }
  // Interlocking transverse armadillo shell bands separated by blazing molten-orange fissures
  const bandPhase = (((z + 80) % 6) + 6) % 6;
  if (bandPhase === 0) {
    // Glowing molten seam between overlapping basalt bands
    if (ny > 0.15) return n > 0.52 ? PAL.emberGold : PAL.moltenOrange;
    return PAL.magmaDeep;
  }
  if (bandPhase === 1) {
    // Scorched russet-iron lip of each armor band
    return n > 0.45 ? PAL.slagRust : PAL.russetIron;
  }
  // Main charcoal-basalt armor plate with secondary heat hairline cracks
  if (ny > 0.45 && Math.abs(x) <= 2 && bandPhase === 3 && n > 0.55) {
    return PAL.moltenOrange;
  }
  if (n > 0.78) return PAL.russetIron;
  return n > 0.36 ? PAL.basaltShell : PAL.charcoalDark;
}

function shadeVolcanicLimb(x, y, z) {
  const n = scaleHash(x + 17, y + 29, z + 43);
  if (n > 0.80) return PAL.russetIron;
  if (n < 0.32) return PAL.charcoalDark;
  return PAL.basaltShell;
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

function drawArmorBandArch(draw, zBand, rx, cy, ry) {
  // Raised overlapping basalt-and-russet dorsal armor rib arching across the shell
  const steps = 11;
  for (let i = 0; i <= steps; i++) {
    const ang = -Math.PI * 0.14 + (i / steps) * Math.PI * 1.28;
    const x = Math.cos(ang) * (rx + 0.8);
    const y = cy + Math.sin(ang) * (ry + 0.8);
    const isTop = Math.abs(x) <= 3.5 && y > cy + ry * 0.7;
    draw.point(Math.round(x), Math.round(y), zBand, isTop ? PAL.slagRust : PAL.russetIron);
    draw.point(Math.round(x), Math.round(y), zBand - 1, PAL.charcoalDark);
    // Molten magma crack glowing beneath the overlapping band lip
    if (i > 1 && i < steps - 1) {
      draw.point(Math.round(x * 0.96), Math.round(y - 0.5), zBand + 1, i % 2 === 0 ? PAL.emberGold : PAL.moltenOrange);
    }
  }
  // Central blunt basalt-slag dorsal ridge stud on the arch crown
  draw.rod(
    [
      [0, cy + ry, zBand, 1.6],
      [0, cy + ry + 2.6, zBand - 1.4, 1.0],
    ],
    (x, y, z) => (y > cy + ry + 1.4 ? PAL.charcoalDark : PAL.slagRust),
  );
}

function sculptDiggingForePaw(draw, wx, wz) {
  // Massive burrowing forepaw: pivot at y = 4 voxels, sole strictly flush at y = 0
  fillEllipsoid(draw, wx, 2.6, wz + 0.4, 3.6, 2.2, 3.6, shadeVolcanicLimb);
  for (let z = wz - 2; z <= wz + 3; z++) {
    for (let x = wx - 3; x <= wx + 3; x++) {
      draw.point(x, 0, z, PAL.charcoalDark);
      draw.point(x, 1, z, PAL.basaltShell);
    }
  }
  // Three oversized curved obsidian digging claws extending forward flush at y = 0
  for (const [dx, len] of [
    [-2.4, 6],
    [0.0, 7],
    [2.4, 6],
  ]) {
    const cx = Math.round(wx + dx);
    draw.rod(
      [
        [cx, 1.6, wz + 2.0, 1.0],
        [cx, 0.8, wz + len - 2, 0.9],
        [cx, 0.2, wz + len, 0.65],
      ],
      (x, y, z) => (z >= wz + len - 1 ? PAL.clawEdge : PAL.clawObsidian),
    );
    draw.point(cx, 0, wz + len, PAL.clawEdge);
  }
}

function sculptSturdyHindPaw(draw, wx, wz) {
  // Compact powerful armored hind foot flush at y = 0
  fillEllipsoid(draw, wx, 2.6, wz + 0.2, 3.4, 2.2, 3.6, shadeVolcanicLimb);
  for (let z = wz - 2; z <= wz + 3; z++) {
    for (let x = wx - 3; x <= wx + 3; x++) {
      draw.point(x, 0, z, PAL.charcoalDark);
      draw.point(x, 1, z, PAL.basaltShell);
    }
  }
  for (const dx of [-2.2, -0.7, 0.8, 2.2]) {
    const cx = Math.round(wx + dx);
    const cz = wz + (Math.abs(dx) > 1.5 ? 3 : 4);
    draw.point(cx, 0, cz, PAL.clawObsidian);
    draw.point(cx, 0, cz + 1, PAL.clawEdge);
    draw.point(cx, 1, cz, PAL.russetIron);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 12.6, 26];
  const mouth = oralSculpt(rollrockProfile, {
    hinge,
    lip: (z) => 12.8 - Math.max(0, z - 26) * 0.08,
    tip: 37,
    baleen: false,
    skin: shadeVolcanicLimb,
    gum: PAL.gumRed,
    palate: PAL.palateDark,
    tongue: PAL.tongueLong,
  });

  // Seamless socket plugs across shell bands, collar, head, and 3-segment armored tail
  const plugS1 = loftSocketPlug(rollrockProfile, -8, -1, 0.32, 3);
  const plugS2 = loftSocketPlug(rollrockProfile, 6, -1, 0.32, 3);
  const plugS3 = loftSocketPlug(rollrockProfile, 16, -1, 0.36, 3);
  const plugHead = loftSocketPlug(rollrockProfile, 23, -1, 0.36, 3);
  const plugT0 = loftSocketPlug(rollrockProfile, -18, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(rollrockProfile, -26, 1, 0.40, 3);
  const plugT2 = loftSocketPlug(rollrockProfile, -33, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: ROLLROCK_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });
  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_model = model.bone.bind(model);
  const _w12PrimaryMat = (b) => {
    return (b.includes('torso') || b.includes('spine') || b.includes('shell')) ? 'ashlar' : 'stone';
  };
  const _w12PalMap = [
    [0x9e1f0d, 'emissive_rune', null],
    [0xeb4e12, 'emissive_rune', null],
    [0xff9e1f, 'emissive_rune', null],
    [0x141317, 'plaster', 'paw'],
    [0x8c7d70, 'plaster', 'paw'],
    [0x942a22, 'skin_living', 'oral'],
    [0x6b1d19, 'skin_living', 'oral'],
    [0xd94848, 'skin_living', 'oral'],
    [0x1b191c, 'stone', null],
    [0x2f2b2e, 'stone', null],
    [0x593026, 'stone', null],
    [0x753f2e, 'stone', null],
    [0x3b3536, 'stone', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const isOral = b === 'head' || b === 'jaw';
    const isPaw = b.includes('paw') || b.includes('claw') || b.includes('foot');
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = _w12PrimaryMat(b);
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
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

  // 1. SPINE_0 (posterior banded magma dome, z = -18..-8)
  part('spine_0', 'root', [0, 15, -13], [-16, 6, -22], [16, 29, 2], (draw) => {
    draw.loft(rollrockProfile, -18, -8, shadeMagmaCarapace, { capStart: true, capEnd: true });
    drawArmorBandArch(draw, -14, 11.4, 15.2, 8.0);
    drawArmorBandArch(draw, -9, 12.8, 16.4, 9.2);
  });

  // 2. SPINE_1 (highest central interlocking magma-shell roller dome, z = -8..6)
  part('spine_1', 'spine_0', [0, 16, -8], [-17, 6, -14], [17, 32, 10], (draw) => {
    plugS1.draw(draw.loft, PAL.charcoalDark);
    draw.loft(rollrockProfile, -8, 6, shadeMagmaCarapace);
    drawArmorBandArch(draw, -4, 13.6, 17.0, 9.8);
    drawArmorBandArch(draw, 1, 13.8, 17.2, 10.0);
    drawArmorBandArch(draw, 5, 13.2, 16.8, 9.6);
  });

  // 3. SPINE_2 (anterior basalt shoulder carapace, z = 6..16)
  part('spine_2', 'spine_1', [0, 15, 6], [-16, 6, 1], [16, 29, 20], (draw) => {
    plugS2.draw(draw.loft, PAL.charcoalDark);
    draw.loft(rollrockProfile, 6, 16, shadeMagmaCarapace);
    drawArmorBandArch(draw, 10, 12.0, 16.0, 8.6);
    drawArmorBandArch(draw, 14, 10.0, 15.0, 7.4);
  });

  // 4. SPINE_3 (armored volcanic neck shield bridging shell to head, z = 16..23)
  part('spine_3', 'spine_2', [0, 14, 16], [-10, 8, 12], [10, 22, 26], (draw) => {
    plugS3.draw(draw.loft, PAL.charcoalDark);
    draw.loft(rollrockProfile, 16, 23, shadeMagmaCarapace);
    // Swept volcanic neck armor plates
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.6, 16.5, 19.0, 1.6],
          [s * 7.6, 18.2, 16.8, 1.1],
        ],
        PAL.russetIron,
      );
    }
  });

  // 5. HEAD (tapered armored pangolin/armadillo skull, head shield plate, glowing ember eyes)
  part('head', 'spine_3', [0, 14, 23], [-8, 9, 19], [8, 22, 39], (draw) => {
    plugHead.draw(draw.loft, PAL.charcoalDark);
    const isOralRR = (c) => c === PAL.gumRed || c === PAL.palateDark || c === PAL.tongueLong || c === mouth.meta.throat;
    draw.loft(rollrockProfile, 23, 37, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(12.8 - Math.max(0, z - 26) * 0.08);
      if (z >= 33 && z <= 34 && Math.abs(x) <= 2) {
        if (x === 0) {
          if (y < lipZ + 2) return null;
          if (y === lipZ + 2) return PAL.palateDark;
        } else if (Math.abs(x) === 1) {
          if (y < lipZ + 1) return null;
          if (y === lipZ + 1) return PAL.palateDark;
        } else {
          if (y < lipZ - 1) return null;
          if (y <= lipZ) return shadeVolcanicLimb(x, y, z, v, u);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralRR(c) && (Math.abs(u) >= 0.50 || z >= 35)) return shadeVolcanicLimb(x, y, z, v, u);
      return c;
    });
    // Internal throat bulkhead strictly inside the skull behind the oral cavity (prevents see-through leaks)
    for (let z = 28; z <= 30; z++) {
      for (let y = 10; y <= 14; y++) {
        for (let x = -2; x <= 2; x++) {
          draw.point(x, y, z, mouth.meta.throat);
        }
      }
      for (let y = 10; y <= 14; y++) {
        for (const s of [-3, 3]) draw.point(s, y, z, PAL.charcoalDark);
      }
    }
    for (let z = 33; z <= 34; z++) {
      const lipZ = Math.round(12.8 - Math.max(0, z - 26) * 0.08);
      for (const s of [-2, 2]) {
        draw.point(s, lipZ - 1, z, PAL.basaltShell);
        draw.point(s, lipZ, z, PAL.basaltShell);
      }
      draw.point(0, lipZ + 2, z, PAL.palateDark);
    }
    mouth.dentition(draw, true);

    // Triangular armored cranial basalt shield with molten hairline seam
    for (let z = 24; z <= 34; z++) {
      const halfW = Math.max(1, Math.round(4.4 - (z - 24) * 0.34));
      const yTop = Math.round(17.8 - (z - 24) * 0.36);
      for (let x = -halfW; x <= halfW; x++) {
        const isSeam = x === 0 && (z === 27 || z === 31);
        draw.point(x, yTop, z, isSeam ? PAL.moltenOrange : (Math.abs(x) === halfW ? PAL.slagRust : PAL.basaltShell));
      }
    }
    // Swept-back basalt ear-horn shields & glowing ember eyes
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.2, 16.8, 25.4, 1.4],
          [s * 6.4, 19.2, 22.0, 1.0],
        ],
        (x, y, z) => (z < 23.5 ? PAL.charcoalDark : PAL.russetIron),
      );
      // Option B recessed eye socket cavity + solid dark backing + 1-vox brow overhang
      for (const _es of [s]) {
        for (let _ey = 15; _ey <= 16; _ey++) {
          for (let _ez = 28; _ez <= 29; _ez++) {
            for (let _ex = 4; _ex <= 5; _ex++) draw.clear(_es * _ex, _ey, _ez);
            draw.point(_es * 3, _ey, _ez, 0x111014);
          }
          draw.point(_es * 4, _ey, 27, 0x111014);
        }
        for (let _ex = 4; _ex <= 5; _ex++) {
          for (let _ez = 28; _ez <= 29; _ez++) {
            draw.point(_es * _ex, 17, _ez, 0x2c2628, 'eyelid_skin');
          }
        }
      }
      // Orbital eyelid rim ('eyelid_skin') & glowing ember eyes ('eye_cornea')
      for (let z = 27; z <= 30; z++) {
        for (let dx = 4; dx <= 5; dx++) {
          draw.point(s * dx, 17, z, PAL.charcoalDark, 'eyelid_skin');
          draw.point(s * dx, 14, z, PAL.charcoalDark, 'eyelid_skin');
        }
      }
      for (let dx = 4; dx <= 5; dx++) {
        draw.point(s * dx, 15, 28, PAL.eyeEmber, 'eye_cornea');
        draw.point(s * dx, 15, 29, dx === 5 ? PAL.eyePupil : PAL.eyeEmber, 'eye_cornea');
        draw.point(s * dx, 16, 28, PAL.eyeEmber, 'eye_cornea');
        draw.point(s * dx, 16, 29, PAL.eyeEmber, 'eye_cornea');
      }
      // Pointed armored snout tip
      draw.point(s * 1, 13, 36, PAL.russetIron);
    }
    draw.point(0, 13, 37, PAL.charcoalDark);
  });

  // 6. JAW (tapered lower jaw with recessed inner crimson tongue trough, zero exterior bleed)
  part('jaw', 'head', hinge, [-6, 8, 25], [6, 15, 37], (draw) => {
    const isOralRRJaw = (c) => c === PAL.gumRed || c === PAL.palateDark || c === PAL.tongueLong || c === mouth.meta.throat;
    draw.loft(rollrockProfile, 26, 36, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(12.8 - Math.max(0, z - 26) * 0.08);
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 35)) return shadeVolcanicLimb(x, y, z, v, u);
      if (z >= 33 && z <= 34 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return PAL.tongueLong;
          return PAL.charcoalDark;
        }
        return PAL.charcoalDark;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralRRJaw(c) && (Math.abs(u) >= 0.50 || z >= 35)) return shadeVolcanicLimb(x, y, z, v, u);
      return c;
    });
    for (let z = 33; z <= 34; z++) {
      const lipZ = Math.round(12.8 - Math.max(0, z - 26) * 0.08);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipZ - 3, z, PAL.tongueLong);
        draw.point(x, lipZ - 4, z, PAL.charcoalDark);
      }
      for (const s of [-2, 2]) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          draw.point(s, y, z, PAL.charcoalDark);
        }
      }
    }
    // Solid front volcanic chin wall at z=35..36 hiding internal tongue trough when jaw is closed
    for (let z = 35; z <= 36; z++) {
      const lipZ = Math.round(12.8 - Math.max(0, z - 26) * 0.08);
      const hw = z === 35 ? 2 : 1;
      for (let x = -hw; x <= hw; x++) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          draw.point(x, y, z, y === lipZ - 1 ? PAL.basaltShell : PAL.charcoalDark);
        }
      }
    }
    mouth.dentition(draw, false);
  });

  // 7-12. MASSIVE BURROWING FORELIMBS (FL / FR)
  for (const [tag, s] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const sx = s * 10;
    const ex = s * 13;
    const wx = s * 13;
    const minX = Math.min(sx, wx) - 5;
    const maxX = Math.max(sx, wx) + 5;

    part(`leg_${tag}_upper`, 'spine_2', [sx, 12, 11], [minX, 6, 5], [maxX, 18, 17], (draw) => {
      draw.rod(
        [
          [sx, 12.8, 11.0, 4.0],
          [s * 11.8, 10.2, 11.6, 3.7],
          [ex, 8.2, 12.2, 3.5],
        ],
        shadeVolcanicLimb,
      );
      // Armored russet-iron shoulder buckler with magma seam
      fillEllipsoid(draw, ex + s * 1.4, 10.8, 11.8, 2.2, 2.6, 2.8, shadeMagmaCarapace);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [ex, 8, 12], [minX, 2, 7], [maxX, 12, 18], (draw) => {
      draw.rod(
        [
          [ex, 8.4, 12.2, 3.5],
          [wx, 4.0, 12.8, 3.3],
        ],
        shadeVolcanicLimb,
      );
      draw.point(wx + s * 2, 6, 14, PAL.moltenOrange);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [wx, 4, 13], [wx - 5, 0, 8], [wx + 5, 6, 22], (draw) => {
      sculptDiggingForePaw(draw, wx, 13);
    });
  }

  // 13-18. COMPACT POWERFUL HINDLIMBS (BL / BR)
  for (const [tag, s] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const sx = s * 10;
    const kx = s * 13;
    const ax = s * 13;
    const minX = Math.min(sx, ax) - 5;
    const maxX = Math.max(sx, ax) + 5;

    part(`leg_${tag}_upper`, 'spine_0', [sx, 12, -11], [minX, 6, -17], [maxX, 18, -5], (draw) => {
      draw.rod(
        [
          [sx, 12.8, -11.0, 4.2],
          [s * 11.8, 10.2, -11.8, 3.8],
          [kx, 8.2, -12.2, 3.4],
        ],
        shadeVolcanicLimb,
      );
      fillEllipsoid(draw, kx + s * 1.4, 10.6, -12.0, 2.2, 2.4, 2.6, shadeMagmaCarapace);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 8, -12], [minX, 2, -17], [maxX, 12, -7], (draw) => {
      draw.rod(
        [
          [kx, 8.4, -12.2, 3.4],
          [ax, 4.0, -11.8, 3.2],
        ],
        shadeVolcanicLimb,
      );
      draw.point(ax + s * 2, 6, -10, PAL.russetIron);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [ax, 4, -12], [ax - 5, 0, -17], [ax + 5, 6, -5], (draw) => {
      sculptSturdyHindPaw(draw, ax, -12);
    });
  }

  // 19-21. MULTI-SEGMENT BANDED ARMOR SHORT TAIL (tail_0, tail_1, tail_2)
  part('tail_0', 'spine_0', [0, 12, -18], [-7, 7, -29], [7, 19, -13], (draw) => {
    plugT0.draw(draw.loft, PAL.charcoalDark);
    draw.loft(rollrockProfile, -26, -18, shadeMagmaCarapace);
    // Armor ring stud
    draw.point(0, 16, -22, PAL.slagRust);
    draw.point(0, 16, -21, PAL.moltenOrange);
  });

  part('tail_1', 'tail_0', [0, 11, -26], [-6, 6, -36], [6, 17, -22], (draw) => {
    plugT1.draw(draw.loft, PAL.charcoalDark);
    draw.loft(rollrockProfile, -33, -26, shadeMagmaCarapace);
    draw.point(0, 14, -29, PAL.slagRust);
    draw.point(0, 14, -28, PAL.moltenOrange);
  });

  part('tail_2', 'tail_1', [0, 10, -33], [-5, 6, -43], [5, 15, -29], (draw) => {
    plugT2.draw(draw.loft, PAL.charcoalDark);
    draw.loft(rollrockProfile, -40, -33, shadeMagmaCarapace);
    // Heavy spiked basalt slag-club tip
    draw.rod(
      [
        [0, 10.0, -38.5, 1.3],
        [0, 11.4, -41.8, 0.85],
      ],
      PAL.charcoalDark,
    );
    draw.point(0, 11, -39, PAL.emberGold);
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

export class MagmashellRollrockBeastAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '熔壳滚岩兽',
      nameEn: 'Magma-Shell Slag Roller Beast',
      lore: '吞食火山玄武矿渣的厚甲怪兽，背壳裂缝涌动赤红熔浆，翻滚冲撞时沿途洒落火炭，泼洒冷水可使其熔壳脆裂。',
      ecosystemBiome: 'volcanic_scorch',
      polityId: 'commonwealth_copperanvil',
      rigCategory: 'quadruped',
      sizeTier: 'large',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'lithovore',
      trophicTier: 4,
      circadianHabit: 'diurnal',
      magicStoneTier: 'C',
      weaknessTag: 'water',
      rarityTier: 2,
      climateTags: ['volcanic', 'hot'],
      tags: ['monsters', 'c11_mid_tier_beast', 'volcanic_scorch', 'rollrock_beast'],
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
  return new MagmashellRollrockBeastAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '熔壳滚岩兽',
  nameEn: 'Magma-Shell Slag Roller Beast',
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
