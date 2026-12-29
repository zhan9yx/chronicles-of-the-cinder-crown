/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_saltcrust_waterjet_beast.js
 * S5 Phase 2 (Wave P2F38 / Seat neon02) standalone V3.2 coastal mid-tier monster module:
 * `c11_mhb_mon_saltcrust_waterjet_beast` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Salt-Crust Hydrojet Sea-Beast (amphibious coastal quadruped) V3.2 sculpt:
 * - Sturdy amphibious torso (`spine_0..spine_3`) with wet pale sea-blue-grey scaled hide
 *   and rugged white sea-salt crystal armor plates and prismatic salt spires along the back.
 * - Pressurized aqua-cyan neck water-reservoir sac (`hydro_sac`) braced by white salt-crust
 *   ribs beneath the throat, dynamically pulsing during idle breathing and hydrojet actions.
 * - Streamlined marine predator head (`head`) and articulated jaw (`jaw`) sculpted via
 *   `OralSculpt` (`oral: mouth.meta`), featuring twin flared high-pressure nasal hydro-nozzles,
 *   salt-rimmed brow crests, conical marine teeth, and marine-gold eyes.
 * - Four muscular amphibious limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`) ending in broad
 *   webbed 4-clawed paws (`paw_{FL,FR,BL,BR}`) grounded flush at `y = 0`.
 * - Continuous 4-segment flexible paddle-finned swimming tail (`tail_0..tail_3`) with
 *   seamless `loftSocketPlug` overlaps and translucent aqua-teal caudal fin membranes.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'plantigrade'`), dual LOD
 *   (`LOD0` / `LOD1`), and full terrestrial + aquatic action support.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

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
    "pupilShape": "Round",
    "irisHex": "#e8b82e",
    "eyelidHex": "#4b6a78",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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
    "pupilShape": "Round",
    "irisHex": "#e8b82e",
    "eyelidHex": "#4b6a78",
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


export const ITEM_ID = 'c11_mhb_mon_saltcrust_waterjet_beast';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE_M = 0.026;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'swim',
  'dive',
  'surface',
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
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.182, 0.026, 0.182]),
      max: Object.freeze([-0.078, 0.13, 0.234]),
    }),
    center: Object.freeze([-0.13, 0.078, 0.208]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'Round',
    irisHex: 0xe8b82e,
    eyelidHex: 0x4b6a78,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.104, 0.026, 0.182]),
      max: Object.freeze([0.208, 0.13, 0.234]),
    }),
    center: Object.freeze([0.156, 0.078, 0.208]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'Round',
    irisHex: 0xe8b82e,
    eyelidHex: 0x4b6a78,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "tail_whip",
  emergentActions: Object.freeze(["sun_bask", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'plantigrade',
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.46,
  tailLag: 0.84,
  sway: 0.001,
  lateral: 0.001,
  counter: 0.001,
  crestLag: 0.38,
  breathHz: 0.48,
  breath: 0.001,
  curiosity: 0.16,
  jawOpen: 0.60,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Broad webbed amphibious paws: ankle/wrist pivots at y = 4 voxels, soles flush at y = 0.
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

const SALTBEAST_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.14, 0.16], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.26 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.16, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.30 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.16, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.30 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.24, 0.26], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.36 }),
  hydro_sac: jointLimits('hydro_sac', false, { rx: [-0.18, 0.18], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.20 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.32], ry: [-0.46, 0.46], rz: [-0.20, 0.20], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.68], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.68 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.60, 0.60], ry: [-0.26, 0.26], rz: [-0.30, 0.30], bend: 0.64 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.40], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.70 }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.60, 0.60], ry: [-0.26, 0.26], rz: [-0.30, 0.30], bend: 0.64 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.40], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.70 }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.60, 0.60], ry: [-0.26, 0.26], rz: [-0.30, 0.30], bend: 0.64 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.70], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.70 }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.60, 0.60], ry: [-0.26, 0.26], rz: [-0.30, 0.30], bend: 0.64 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.70], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.70 }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.22], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.46 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.50, 0.50], rz: [-0.20, 0.20], bend: 0.52 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.56, 0.56], rz: [-0.22, 0.22], bend: 0.58 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.28, 0.28], ry: [-0.62, 0.62], rz: [-0.24, 0.24], bend: 0.64 }),
});

const PAL = Object.freeze({
  saltWhite: 0xf0f4f7,
  saltPale: 0xd5dfe6,
  saltShadow: 0xa7b7c4,
  seaBlueLight: 0x6c94ad,
  seaBlueMain: 0x4d738c,
  seaBlueDark: 0x2f4d63,
  bellyCream: 0xdce3e6,
  hydroCyan: 0x55c4d6,
  hydroDeep: 0x2c8ba3,
  hydroFoam: 0xbef2fa,
  webSlate: 0x3b6078,
  clawDark: 0x253038,
  toothIvory: 0xedf2f0,
  eyeGold: 0xf2c444,
  eyePupil: 0x101c24,
  gumCoral: 0xab5c68,
  palateBlue: 0x703b4a,
  tonguePink: 0xcc707c,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Amphibious salt-crust sea-beast profile:
// paddle swimming tail (-58) -> sturdy salt-crusted torso (-18..14) -> thick hydro-sac neck (14..26) -> hydrojet snout (+42).
const saltBeastProfile = axialProfile([
  [-58, 10.6, 1.0, 1.8],
  [-48, 11.4, 2.0, 2.8],
  [-38, 12.2, 3.4, 4.0],
  [-28, 13.0, 5.0, 5.2],
  [-18, 13.8, 7.2, 6.2],
  [-8, 14.6, 9.4, 7.4],
  [2, 15.0, 10.4, 8.0],
  [12, 15.2, 10.0, 7.8],
  [20, 15.8, 7.6, 6.4],
  [27, 16.4, 6.4, 5.4],
  [34, 16.0, 5.6, 4.4],
  [39, 15.2, 4.2, 3.4],
  [43, 14.6, 2.6, 2.4],
]);

function shadeSaltBeastHide(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Pale sea-mist ventral belly
  if (ny < -0.44) {
    return ((z + 80) % 3 === 0) ? PAL.saltShadow : PAL.bellyCream;
  }
  // Crystalline white sea-salt armor crust coating the entire upper back
  if (ny > 0.36) {
    const crystalFacet = ((Math.abs(x) * 2 + Math.abs(z)) % 5 === 0);
    if (crystalFacet || n > 0.62) return PAL.saltWhite;
    if (n > 0.28) return PAL.saltPale;
    return PAL.saltShadow;
  }
  // Damp pale sea-blue-grey marine scales with salt-fleck shimmer along flanks
  if (Math.abs(nx) > 0.58 && ((z + y + 100) % 4 === 0)) {
    return n > 0.66 ? PAL.saltPale : PAL.seaBlueLight;
  }
  return n > 0.45 ? PAL.seaBlueMain : PAL.seaBlueDark;
}

function shadeHydroSac(x, y, z) {
  const n = scaleHash(x + 7, y + 17, z + 31);
  const absX = Math.abs(x);
  // Pressurized translucent aqua-cyan & seafoam water-sac glow
  if (y <= 9.8 && absX <= 4) {
    return n > 0.58 ? PAL.hydroFoam : PAL.hydroCyan;
  }
  if (y <= 12.2) {
    return n > 0.46 ? PAL.hydroCyan : PAL.hydroDeep;
  }
  return n > 0.5 ? PAL.hydroDeep : PAL.seaBlueLight;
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

function drawSaltCrystalCluster(draw, zList, yTop, height, flankX) {
  for (const z of zList) {
    const h = height + (Math.abs(z) % 6 === 0 ? 1.5 : 0);
    // Prismatic white sea-salt crystal spire along the dorsal crest
    __w17cSweep(draw.point, 
      [
        [0, yTop - 1, z, 1.8],
        [0, yTop + h * 0.55, z - 0.6, 1.4],
        [0, yTop + h, z - 1.2, 0.85],
      ],
      (x, y, zz) => (y > yTop + h * 0.5 ? PAL.saltWhite : PAL.saltPale),
    );
    // Flanking chunky salt-crust facets
    if (flankX > 1) {
      for (const s of [-1, 1]) {
        __w17cSweep(draw.point, 
          [
            [s * flankX, yTop - 2, z, 1.4],
            [s * (flankX + 1.8), yTop + h * 0.45, z - 0.8, 0.85],
          ],
          (x, y, zz) => (y > yTop ? PAL.saltWhite : PAL.saltShadow),
        );
      }
    }
  }
}

function sculptWebbedMarinePaw(draw, wx, wz) {
  // Broad webbed amphibious swimming paw: pivot at y = 4 voxels, sole strictly flush at y = 0
  fillEllipsoid(draw, wx, 2.8, wz + 0.5, 3.6, 2.2, 3.6, shadeSaltBeastHide);
  for (let z = wz - 2; z <= wz + 4; z++) {
    for (let x = wx - 3; x <= wx + 3; x++) {
      draw.point(x, 0, z, PAL.webSlate);
      draw.point(x, 1, z, PAL.seaBlueDark);
    }
  }
  const toeXs = [-3, -1, 1, 3];
  for (const dx of toeXs) {
    const zLen = Math.abs(dx) === 3 ? 5 : 6;
    for (let dz = 2; dz <= zLen; dz++) {
      const isClaw = dz >= zLen - 1;
      draw.point(wx + dx, 0, wz + dz, isClaw ? PAL.clawDark : PAL.seaBlueMain);
      if (!isClaw) draw.point(wx + dx, 1, wz + dz, PAL.seaBlueLight);
    }
    // Swimming webbing membrane between adjacent toes at y = 0
    if (dx < 3) {
      for (let dz = 2; dz <= 4; dz++) {
        draw.point(wx + dx + 1, 0, wz + dz, PAL.hydroDeep);
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 15.2, 30];
  const mouth = oralSculpt(saltBeastProfile, {
    hinge,
    lip: (z) => 15.2 - Math.max(0, z - 30) * 0.05,
    tip: 43,
    baleen: false,
    skin: shadeSaltBeastHide,
    gum: PAL.gumCoral,
    palate: PAL.palateBlue,
    tongue: PAL.tonguePink,
  });

  // Seamless socket plugs across all continuous flexible spine & swimming tail joints
  const plugS1 = loftSocketPlug(saltBeastProfile, -8, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(saltBeastProfile, 2, -1, 0.34, 3);
  const plugS3 = loftSocketPlug(saltBeastProfile, 14, -1, 0.34, 3);
  const plugHead = loftSocketPlug(saltBeastProfile, 26, -1, 0.36, 3);
  const plugT0 = loftSocketPlug(saltBeastProfile, -18, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(saltBeastProfile, -28, 1, 0.38, 3);
  const plugT2 = loftSocketPlug(saltBeastProfile, -38, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(saltBeastProfile, -48, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 34, tip: 41 },
    limits: SALTBEAST_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

    const _origBone = model.bone.bind(model);
  model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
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
        if (boneName === 'jaw') {
          for (let z = 36; z <= 38; z++) {
            for (let x = -2; x <= 2; x++) {
              const ax = Math.abs(x);
              const troughY = ax <= 1 ? 13 : 15;
              for (let y = troughY + 1; y <= 17; y++) clearSem(x, y, z);
              stampSem(x, 11, z, PAL.seaBlueDark, 1);
              stampSem(x, 12, z, PAL.seaBlueDark, 1);
              if (ax === 0) {
                stampSem(0, troughY, z, mouth.meta.tongue, 1);
              } else {
                for (let y = 13; y <= troughY; y++) stampSem(x, y, z, PAL.seaBlueDark, 1);
              }
            }
          }
          stampSem(0, 13, 39, PAL.seaBlueDark, 1);
          stampSem(0, 12, 39, PAL.seaBlueDark, 1);
          return;
        }
        // Interior-only throat bulkhead at z = 30 wrapped in marine hide
        for (let x = -2; x <= 2; x++) {
          for (let y = 13; y <= 17; y++) stampSem(x, y, 30, mouth.meta.throat, 1);
          stampSem(x, 12, 30, PAL.seaBlueDark, 1);
        }
        for (let y = 13; y <= 17; y++) {
          for (const sx of [-3, 3]) stampSem(sx, y, 30, PAL.seaBlueDark, 1);
        }
        // Interior-only vaulted palate roof (z = 36..38) strictly enclosed beneath salt-crusted snout
        for (let z = 36; z <= 38; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const roofY = ax <= 1 ? 17 : 15;
            for (let y = 10; y < roofY; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, roofY, z, mouth.meta.palate, 1);
              stampSem(0, roofY + 1, z, PAL.saltPale, 1);
            } else {
              for (let y = roofY; y <= 17; y++) stampSem(x, y, z, PAL.seaBlueDark, 1);
              stampSem(x, 18, z, PAL.saltPale, 1);
            }
          }
        }
        for (let z = 36; z <= 41; z++) clearSem(0, 15, z);
        // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 18 + oy, 33 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 18 + oy, 33 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 18 + oy, 33 + oz, isPupil ? 0x14181e : 0xe8b82e, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 18 + 2, 33 + oz, 0x4b6a78, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 18 - 1, 33 + oz, 0x4b6a78, 'eyelid_skin');
            }
          }
        }
      }
    });
  };

  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_model = model.bone.bind(model);
  const _w12PrimaryMat = (b) => {
    return (b.includes('sac') || b === 'tail_2' || b === 'tail_3') ? 'skin_living' : 'scale';
  };
  const _w12PalMap = [
    [0xedf2f0, 'plaster', 'oral'],
    [0x253038, 'plaster', 'paw'],
    [0xf0f4f7, 'plaster', null],
    [0xd5dfe6, 'plaster', null],
    [0xa7b7c4, 'stone', null],
    [0xab5c68, 'skin_living', 'oral'],
    [0x703b4a, 'skin_living', 'oral'],
    [0xcc707c, 'skin_living', 'oral'],
    [0xdce3e6, 'skin_living', null],
    [0x55c4d6, 'skin_living', null],
    [0x2c8ba3, 'skin_living', null],
    [0xbef2fa, 'skin_living', null],
    [0x6c94ad, 'scale', null],
    [0x4d738c, 'scale', null],
    [0x2f4d63, 'scale', null],
    [0x3b6078, 'scale', null],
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
  const part = sculptor(model);

  // 1. SPINE_0 (posterior salt-crusted hip trunk, z = -18..-8)
  part('spine_0', 'root', [0, 14, -13], [-12, 6, -21], [12, 27, -5], (draw) => {
    draw.loft(saltBeastProfile, -18, -8, shadeSaltBeastHide);
    for (const sx of [-1, 1]) {
      __w17cSweep(draw.point, [
        [sx * 5.2, 18.0, -9.0, 1.85],
        [sx * 6.8, 17.5, -13.0, 2.1],
        [sx * 5.6, 16.5, -17.0, 1.8],
      ], shadeSaltBeastHide);
    }
    drawSaltCrystalCluster(draw, [-15, -10], 21.0, 4.4, 4.6);
  });

  // 2. SPINE_1 (broad central salt-crystal armored back, z = -8..2)
  part('spine_1', 'spine_0', [0, 15, -8], [-13, 6, -14], [13, 30, 6], (draw) => {
    plugS1.draw(draw.loft, PAL.seaBlueDark);
    draw.loft(saltBeastProfile, -8, 2, shadeSaltBeastHide);
    drawSaltCrystalCluster(draw, [-5, 0], 22.8, 5.6, 5.8);
  });

  // 3. SPINE_2 (anterior salt-armored shoulders, z = 2..14)
  part('spine_2', 'spine_1', [0, 15, 2], [-13, 6, -4], [13, 30, 18], (draw) => {
    plugS2.draw(draw.loft, PAL.seaBlueDark);
    draw.loft(saltBeastProfile, 2, 14, shadeSaltBeastHide);
    drawSaltCrystalCluster(draw, [5, 11], 22.8, 5.2, 5.4);
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 8.4, 18.0, 10.5, 3.4, 3.2, 4.2, (x, y, z) =>
        y > 18 ? PAL.saltWhite : PAL.saltPale,
      );
    }
  });

  // 4. SPINE_3 (thick marine neck bridging shoulders to head, z = 14..26)
  part('spine_3', 'spine_2', [0, 16, 14], [-10, 8, 9], [10, 27, 29], (draw) => {
    plugS3.draw(draw.loft, PAL.seaBlueDark);
    draw.loft(saltBeastProfile, 14, 26, shadeSaltBeastHide);
    drawSaltCrystalCluster(draw, [17, 22], 22.0, 3.8, 3.4);
  });

  // 5. HYDRO_SAC (pressurized aqua-cyan neck water-reservoir sac braced by salt ribs)
  part('hydro_sac', 'spine_3', [0, 12, 23], [-10, 5, 15], [10, 17, 32], (draw) => {
    fillEllipsoid(draw, 0, 10.8, 23.8, 7.2, 4.8, 6.8, shadeHydroSac);
    fillEllipsoid(draw, 0, 9.0, 24.6, 5.4, 3.0, 5.2, shadeHydroSac);
    // White sea-salt crystal structural ribs cradling the pressurized water pouch
    for (const s of [-1, 1]) {
      for (const rz of [20.5, 24.0, 27.5]) {
        __w17cSweep(draw.point, 
          [
            [s * 6.8, 13.4, rz, 1.1],
            [s * 5.8, 9.8, rz + 0.5, 0.95],
            [s * 3.4, 7.4, rz + 0.8, 0.8],
          ],
          (x, y, z) => (scaleHash(x, y, z) > 0.5 ? PAL.saltWhite : PAL.saltPale),
        );
      }
    }
  });

  // 6. HEAD (high-pressure hydrojet marine snout, flared salt brow crests, gold eyes)
  part('head', 'spine_3', [0, 16, 26], [-9, 10, 20], [9, 25, 45], (draw) => {
    plugHead.draw(draw.loft, PAL.seaBlueDark);
    draw.loft(saltBeastProfile, 26, 43, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeSaltBeastHide(x, y, z, v, u);
      }
      return col;
    });
    mouth.dentition(draw, true);

    for (const s of [-1, 1]) {
      // Swept crystalline salt brow crests
      __w17cSweep(draw.point, 
        [
          [s * 4.0, 20.4, 30.0, 1.4],
          [s * 5.4, 21.8, 26.8, 1.2],
          [s * 6.4, 22.6, 23.6, 0.9],
        ],
        (x, y, z) => (y > 21 ? PAL.saltWhite : PAL.saltPale),
      );
      // Marine-gold predator eyes
      draw.point(s * 5, 18, 33, PAL.eyeGold, 'eye_cornea');
      draw.point(s * 5, 18, 34, PAL.eyePupil);
      draw.point(s * 5, 19, 33, PAL.eyeGold, 'eye_cornea');

      // Flared twin high-pressure nasal hydro-nozzles on top of snout
      __w17cSweep(draw.point, 
        [
          [s * 2.2, 17.6, 38.6, 1.3],
          [s * 2.4, 18.8, 40.6, 1.1],
        ],
        PAL.saltWhite,
      );
      draw.point(s * 2, 18, 41, PAL.hydroFoam);
      draw.point(s * 2, 19, 41, PAL.hydroCyan);

      // Conical marine upper teeth
      for (let z = 33; z <= 41; z += 2) {
        const w = Math.max(2, Math.round(4.8 - (z - 33) * 0.30));
        draw.point(s * w, 14, z, PAL.toothIvory);
      }
    }
    // Central nasal salt-ridge crest
    for (let z = 28; z <= 37; z += 3) {
      draw.point(0, 21, z, PAL.saltWhite);
    }
  });

  // 7. JAW (articulated marine lower jaw with pressurized hydro-channel floor)
  part('jaw', 'head', hinge, [-7, 10, 28], [7, 17, 44], (draw) => {
    draw.loft(saltBeastProfile, 30, 43, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeSaltBeastHide(x, y, z, v, u);
      }
      return col;
    });
    mouth.dentition(draw, false);

    for (const s of [-1, 1]) {
      for (let z = 34; z <= 40; z += 2) {
        const w = Math.max(2, Math.round(4.2 - (z - 34) * 0.28));
        draw.point(s * w, 15, z, PAL.toothIvory);
      }
    }
    // Frothing hydrojet channel highlight along lower lip
    draw.point(0, 14, 42, PAL.hydroFoam);
  });

  // 8-13. FRONT WEBBED AMPHIBIOUS LIMBS (FL / FR)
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
      __w17cSweep(draw.point, 
        [
          [sx, 14.5, 11.0, 3.6],
          [s * 11.4, 11.8, 11.8, 3.3],
          [ex, 9.0, 12.6, 3.0],
        ],
        shadeSaltBeastHide,
      );
      // Salt-crust elbow crystal plate
      __w17cSweep(draw.point, 
        [
          [ex, 9.6, 11.6, 1.3],
          [ex + s * 2.2, 10.6, 10.2, 0.9],
        ],
        PAL.saltWhite,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [ex, 9, 13], [minX, 2, 7], [maxX, 13, 19], (draw) => {
      __w17cSweep(draw.point, 
        [
          [ex, 9.4, 12.8, 3.0],
          [s * 13.6, 6.6, 13.6, 2.7],
          [wx, 4.0, 14.4, 2.6],
        ],
        shadeSaltBeastHide,
      );
      draw.point(ex + s * 2, 7, 13, PAL.saltWhite);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [wx, 4, 14], [wx - 5, 0, 10], [wx + 5, 6, 22], (draw) => {
      sculptWebbedMarinePaw(draw, wx, 14);
    });
  }

  // 14-19. BACK WEBBED AMPHIBIOUS LIMBS (BL / BR)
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
      __w17cSweep(draw.point, 
        [
          [sx, 14.5, -12.0, 3.8],
          [s * 11.4, 11.8, -13.2, 3.4],
          [kx, 9.0, -14.0, 3.0],
        ],
        shadeSaltBeastHide,
      );
      __w17cSweep(draw.point, 
        [
          [kx, 9.6, -13.2, 1.3],
          [kx + s * 2.2, 10.6, -12.0, 0.9],
        ],
        PAL.saltWhite,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 9, -14], [minX, 2, -20], [maxX, 13, -8], (draw) => {
      __w17cSweep(draw.point, 
        [
          [kx, 9.4, -14.0, 3.0],
          [s * 13.6, 6.6, -13.4, 2.7],
          [ax, 4.0, -12.8, 2.6],
        ],
        shadeSaltBeastHide,
      );
      draw.point(kx + s * 2, 7, -14, PAL.saltWhite);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [ax, 4, -13], [ax - 5, 0, -17], [ax + 5, 6, -5], (draw) => {
      sculptWebbedMarinePaw(draw, ax, -13);
    });
  }

  // 20-23. CONTINUOUS 4-SEGMENT FLEXIBLE PADDLE-FINNED SWIMMING TAIL (tail_0..tail_3)
  part('tail_0', 'spine_0', [0, 13, -18], [-9, 6, -31], [9, 24, -12], (draw) => {
    plugT0.draw(draw.loft, PAL.seaBlueDark);
    draw.loft(saltBeastProfile, -28, -18, shadeSaltBeastHide);
    drawSaltCrystalCluster(draw, [-26, -21], 19.0, 3.6, 3.0);
  });

  part('tail_1', 'tail_0', [0, 13, -28], [-7, 6, -41], [7, 23, -20], (draw) => {
    plugT1.draw(draw.loft, PAL.seaBlueDark);
    __w17cSweep(draw.point, [[0, 13.0, -22.5, 4.4], [0, 13.0, -28.0, 4.2], [0, 12.6, -32.0, 3.8]], PAL.seaBlueDark);
    draw.loft(saltBeastProfile, -38, -28, shadeSaltBeastHide);
    drawSaltCrystalCluster(draw, [-36, -31], 17.0, 3.2, 2.0);
  });

  part('tail_2', 'tail_1', [0, 12, -38], [-6, 5, -51], [6, 22, -32], (draw) => {
    plugT2.draw(draw.loft, PAL.seaBlueDark);
    draw.loft(saltBeastProfile, -48, -38, shadeSaltBeastHide);
    // Vertical aqua-teal swimming fin membrane rising along dorsal & ventral edges
    for (let z = -47; z <= -39; z++) {
      for (let y = 14; y <= 19; y++) {
        draw.point(0, y, z, y >= 18 ? PAL.hydroFoam : (z % 2 === 0 ? PAL.hydroCyan : PAL.hydroDeep));
      }
      for (let y = 7; y <= 9; y++) {
        draw.point(0, y, z, PAL.hydroDeep);
      }
    }
  });

  part('tail_3', 'tail_2', [0, 11, -48], [-5, 4, -64], [5, 22, -42], (draw) => {
    plugT3.draw(draw.loft, PAL.seaBlueDark);
    draw.loft(saltBeastProfile, -58, -48, shadeSaltBeastHide);
    // Broad vertical seafoam-rimmed caudal propulsion paddle fin
    for (let z = -62; z <= -49; z++) {
      const dist = Math.abs(z + 55.5);
      const halfH = Math.max(2, Math.round(7.6 - dist * 0.65));
      for (let dy = -halfH; dy <= halfH; dy++) {
        const isEdge = Math.abs(dy) >= halfH - 1 || z <= -61;
        draw.point(0, 11 + dy, z, isEdge ? PAL.hydroFoam : (z % 2 === 0 ? PAL.hydroCyan : PAL.hydroDeep));
      }
    }
  });

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  // Dynamic pressurized water-sac pulse layered onto kernel animation
  const baseAnimate = handle.animate;
  handle.animate = (t, action = 'idle', dt = 0.016) => {
    const out = baseAnimate ? baseAnimate(t, action, dt) : undefined;
    const sacNode = handle.joints?.hydro_sac?.group ?? handle.joints?.hydro_sac;
    if (sacNode && sacNode.scale) {
      const isJet =
        action === 'roar' ||
        action === 'special' ||
        action === 'attack' ||
        action === 'attack_bite';
      const isSleep = action === 'sleep' || action === 'death';
      const freq = isJet ? 5.0 : 2.0;
      const amp = isSleep ? 0.02 : isJet ? 0.15 : 0.05;
      const baseScale = isJet ? 1.14 : isSleep ? 0.92 : 1.0;
      const pulse = baseScale + Math.sin(t * freq) * amp;
      sacNode.scale.set(pulse, pulse * (isJet ? 1.05 : 1.0), pulse);
    }
    return out;
  };

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w7b_orig_build(opts = {}) {
  return buildVisual(opts);
}

export class SaltcrustWaterjetBeastAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '盐壳喷水兽',
      nameEn: 'Salt-Crust Hydrojet Sea-Beast',
      lore: '趴在盐沼浅湾吸水蓄压的厚皮海兽，背甲结满灰白海盐晶壳，能从鼻孔激射高压水柱击退正面靠近的冒险者。',
      ecosystemBiome: 'coastal_reef_bay',
      polityId: 'kingdom_greyharbor_south',
      rigCategory: 'quadruped',
      sizeTier: 'large',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'herbivore',
      trophicTier: 3,
      circadianHabit: 'diurnal',
      magicStoneTier: 'D',
      weaknessTag: 'lightning',
      rarityTier: 1,
      climateTags: ['maritime', 'sunny'],
      tags: ['monsters', 'c11_mid_tier_beast', 'coastal_reef_bay', 'saltcrust_beast'],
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
  return new SaltcrustWaterjetBeastAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ITEM_ID,
  packId: PACK_ID,
  name: '盐壳喷水兽',
  nameEn: 'Salt-Crust Hydrojet Sea-Beast',
  domain: 'monsters',
  ecosystemBiome: 'coastal_reef_bay',
  polityId: 'kingdom_greyharbor_south',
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
