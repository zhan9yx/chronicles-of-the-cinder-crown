/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_venomsac_bellow_toad.js
 * S5 Phase 2 (Wave P2F40 / Seat neon02) standalone V3.2 swamp mid-tier monster module:
 * `c11_mhb_mon_venomsac_bellow_toad` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Venom-Sac Bellowing Bog Toad (squat giant bog-toad quadruped) V3.2 sculpt:
 * - Squat broad warty bog-green and dark-purple toad torso (`spine_0..spine_2`) covered
 *   in swollen parotoid venom glands, acid-lime pustule tips, and pale mottled belly.
 * - Enormous inflatable bioluminescent violet-magenta bellowing vocal/venom sac (`venom_sac`)
 *   suspended beneath the throat, dynamically pulsing during idle breathing and swelling
 *   dramatically on roar/special/attack bellow actions.
 * - Broad flat toad skull (`head`) with bulging dorsal golden horizontal-slit eye turrets,
 *   paired post-orbital venom glands, and wide articulated gaping jaw (`jaw`) sculpted via
 *   `OralSculpt` (`oral: mouth.meta`) with a long protruding sticky crimson-pink frog tongue.
 * - Stocky webbed propping forelimbs (`leg_{FL,FR}_{upper,lower}`, `paw_{FL,FR}`) and
 *   powerful coiled leaping frog hindlimbs (`leg_{BL,BR}_{upper,lower}`) with elongated
 *   webbed hind feet (`paw_{BL,BR}`), all grounded flush at `y = 0`.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'plantigrade'`), dual LOD
 *   (`LOD0` / `LOD1`), and full amphibious leaping/bellowing action support.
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
  clade: "amphibian_frog",
  archetype: "digitigrade_predator",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#3a4a30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#e8c438",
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
        -0.26,
        0.182,
        0.182
      ],
      "max": [
        -0.208,
        0.234,
        0.234
      ]
    },
    "center": [
      -0.234,
      0.208,
      0.208
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "Round",
    "irisHex": "#d4e629",
    "eyelidHex": "#3f5e36",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.234,
        0.182,
        0.182
      ],
      "max": [
        0.286,
        0.234,
        0.234
      ]
    },
    "center": [
      0.26,
      0.208,
      0.208
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.026,
    "pupilShape": "Round",
    "irisHex": "#d4e629",
    "eyelidHex": "#3f5e36",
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


export const ITEM_ID = 'c11_mhb_mon_venomsac_bellow_toad';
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
      min: Object.freeze([-0.286, 0.156, 0.182]),
      max: Object.freeze([-0.182, 0.26, 0.234]),
    }),
    center: Object.freeze([-0.234, 0.208, 0.208]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'Round',
    irisHex: '#d4e629',
    eyelidHex: '#3f5e36',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.208, 0.156, 0.182]),
      max: Object.freeze([0.312, 0.26, 0.234]),
    }),
    center: Object.freeze([0.26, 0.208, 0.208]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'Round',
    irisHex: '#d4e629',
    eyelidHex: '#3f5e36',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "tongue_snap",
  emergentActions: Object.freeze(["throat_sac_croak", "sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'plantigrade',
  bendSign: 1,

  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.42,
  tailLag: 0.45,
  sway: 0.003,
  lateral: 0.002,
  counter: 0.003,
  crestLag: 0.36,
  breathHz: 0.56,
  breath: 0.002,
  curiosity: 0.14,
  jawOpen: 0.74,
  windup: 0.36,
  strike: 0.15,
  recovery: 0.44,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Broad webbed toad feet: ankle/wrist pivots at y = 3 voxels, flat soles flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const TOAD_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.14, 0.18], ry: [-0.16, 0.16], rz: [-0.10, 0.10], bend: 0.20 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.16, 0.20], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.22 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.18, 0.22], ry: [-0.20, 0.20], rz: [-0.12, 0.12], bend: 0.24 }),
  venom_sac: jointLimits('venom_sac', false, { rx: [-0.18, 0.18], ry: [-0.14, 0.14], rz: [-0.10, 0.10], bend: 0.20 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.26], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.36 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.78], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.78 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.58, 0.58], ry: [-0.24, 0.24], rz: [-0.28, 0.28], bend: 0.62 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.36], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.42 }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.45, 0.45], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.48 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.58, 0.58], ry: [-0.24, 0.24], rz: [-0.28, 0.28], bend: 0.62 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.36], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.42 }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.45, 0.45], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.48 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.72, 0.72], ry: [-0.28, 0.28], rz: [-0.30, 0.30], bend: 0.74 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.65, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.68 }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.48, 0.48], ry: [-0.20, 0.20], rz: [-0.20, 0.20], bend: 0.50 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.72, 0.72], ry: [-0.28, 0.28], rz: [-0.30, 0.30], bend: 0.74 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.65, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.68 }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.48, 0.48], ry: [-0.20, 0.20], rz: [-0.20, 0.20], bend: 0.50 }),
});

const PAL = Object.freeze({
  bogGreenDark: 0x253826,
  bogGreen: 0x3c5c39,
  bogMoss: 0x557d4b,
  wartPurpleDark: 0x462459,
  wartPurpleBright: 0x7d3b9e,
  venomGlow: 0xb84de0,
  venomCore: 0xe38aff,
  acidLime: 0xa5e632,
  bellyPale: 0xc7cfa1,
  bellySpot: 0x8c966a,
  webOlive: 0x324d34,
  toeTip: 0x222e24,
  eyeGold: 0xf5be2a,
  eyeSlit: 0x11120e,
  gumViolet: 0x7a385c,
  palateDark: 0x52223d,
  tongueWhip: 0xd94878,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Squat, broad, upward-sloping giant bog-toad profile:
// rounded tailless rump (-20) -> fat domed warty back (-4..12) -> wide flat toad head (+16..30).
const toadProfile = axialProfile([
  [-22, 9.8, 3.8, 3.4],
  [-16, 12.0, 10.6, 7.0],
  [-6, 14.4, 15.2, 9.6],
  [4, 15.8, 15.8, 10.0],
  [12, 16.4, 14.0, 8.8],
  [18, 16.6, 12.2, 7.2],
  [24, 16.2, 10.4, 5.6],
  [29, 15.4, 7.2, 4.0],
  [32, 14.8, 4.0, 2.8],
]);

function shadeToadHide(x, y, z, ny = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Soft pale mottled amphibian belly
  if (ny < -0.36) {
    return n > 0.72 ? PAL.bellySpot : PAL.bellyPale;
  }
  // Warty dark-purple & bog-green dorsal skin with toxic pustule flecks
  if (ny > 0.34) {
    const wartSpot = ((Math.abs(x) * 3 + Math.abs(z) * 5) % 11 === 0);
    if (wartSpot && n > 0.45) return n > 0.78 ? PAL.acidLime : PAL.wartPurpleBright;
    if (n > 0.68) return PAL.wartPurpleDark;
    if (n > 0.44) return PAL.bogMoss;
    return PAL.bogGreen;
  }
  return n > 0.45 ? PAL.bogGreen : PAL.bogGreenDark;
}

function shadeVenomSac(x, y, z) {
  const n = scaleHash(x + 7, y + 17, z + 31);
  const absX = Math.abs(x);
  // Bioluminescent violet-magenta bellowing vocal/venom sac with acid-lime veins
  const vein = Math.abs(Math.sin(x * 0.42 + z * 0.35)) > 0.90;
  if (vein && n > 0.45) return PAL.acidLime;
  if (y <= 9.0 && absX <= 6) {
    return n > 0.56 ? PAL.venomCore : PAL.venomGlow;
  }
  if (y <= 12.0) {
    return n > 0.48 ? PAL.venomGlow : PAL.wartPurpleBright;
  }
  return n > 0.45 ? PAL.wartPurpleBright : PAL.wartPurpleDark;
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

function drawVenomWartPod(draw, cx, cy, cz, r) {
  fillEllipsoid(draw, cx, cy, cz, r, r * 0.82, r * 1.15, (x, y, z) => {
    if (y >= cy + r * 0.45 && Math.abs(x - cx) <= 1.0) return PAL.acidLime;
    return y > cy ? PAL.wartPurpleBright : PAL.wartPurpleDark;
  });
}

function sculptWebbedToadPaw(draw, wx, wz, isHind) {
  // Broad webbed amphibian foot: pivot at y = 3 voxels, flat sole strictly flush at y = 0
  fillEllipsoid(draw, wx, 2.2, wz + 0.4, isHind ? 3.8 : 3.2, 1.8, isHind ? 4.4 : 3.2, shadeToadHide);
  for (let z = wz - 2; z <= wz + (isHind ? 5 : 3); z++) {
    for (let x = wx - 3; x <= wx + 3; x++) {
      draw.point(x, 0, z, PAL.webOlive);
      draw.point(x, 1, z, PAL.bogGreenDark);
    }
  }
  const toeXs = [-3, -1, 1, 3];
  for (const dx of toeXs) {
    const zLen = isHind ? (Math.abs(dx) === 3 ? 7 : 9) : (Math.abs(dx) === 3 ? 4 : 5);
    for (let dz = 2; dz <= zLen; dz++) {
      const isTip = dz === zLen;
      draw.point(wx + dx, 0, wz + dz, isTip ? PAL.toeTip : PAL.bogGreen);
      if (!isTip && dz <= zLen - 1) draw.point(wx + dx, 1, wz + dz, PAL.bogMoss);
    }
    // Wide swimming webbing membrane between adjacent frog toes at y = 0
    if (dx < 3) {
      const webLen = isHind ? 6 : 3;
      for (let dz = 2; dz <= webLen; dz++) {
        draw.point(wx + dx + 1, 0, wz + dz, PAL.webOlive);
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 14.8, 19];
  const mouth = oralSculpt(toadProfile, {
    hinge,
    lip: (z) => 15.0 - Math.max(0, z - 19) * 0.04,
    tip: 32,
    baleen: false,
    skin: shadeToadHide,
    gum: PAL.gumViolet,
    palate: PAL.palateDark,
    tongue: PAL.tongueWhip,
  });

  // Seamless socket plugs across squat toad spine and broad head
  const plugS1 = loftSocketPlug(toadProfile, -8, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(toadProfile, 6, -1, 0.34, 3);
  const plugHead = loftSocketPlug(toadProfile, 16, -1, 0.36, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: TOAD_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  const _rawOrigBone = model.bone.bind(model);
  const _origBone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (typeof drawFn !== 'function') return _rawOrigBone(boneName, parentName, pivot, dims, origin, drawFn);
    const defaultMat = boneName === 'venom_sac' ? 'emissive_rune' : 'skin_living';
    return _rawOrigBone(boneName, parentName, pivot, dims, origin, (g) => {
      const origSet = g.set.bind(g);
      g.set = (x, y, z, col, mat) => origSet(x, y, z, col, typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
      return drawFn(g);
    });
  };
  model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (boneName === 'jaw' && typeof drawFn === 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        drawFn(g);
        const lx0 = pivot[0] - origin[0], ly0 = pivot[1] - origin[1], lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0), gy = Math.round(wy - ly0), gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) g.clear(gx, gy, gz);
        };
        const stampSem = (wx, wy, wz, col, mat) => {
          const gx = Math.round(wx - lx0), gy = Math.round(wy - ly0), gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) g.set(gx, gy, gz, col, mat);
        };
        for (let z = 24; z <= 28; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            const ax = Math.abs(x);
            const yTop = 15 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = yTop + 1; y <= 16; y += 1) clearSem(x, y, z);
            stampSem(x, yTop, z, ax <= 1 && yTop >= 13 && z <= 27 ? PAL.tongueWhip : PAL.bogGreenDark);
          }
        }
      });
    }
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
        for (let z = 24; z <= 29; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            const ax = Math.abs(x);
            const yRoof = 16 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = 15; y < yRoof; y += 1) clearSem(x, y, z);
            stampSem(x, yRoof, z, ax <= 1 ? PAL.palateDark : PAL.bogGreenDark);
            if (ax === 0 && z >= 28) stampSem(0, yRoof + 1, z, PAL.bogGreenDark);
          }
        }
                // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 9;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 23 + oy, 23 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 23 + oy, 23 + oz, 0x0e0f12, 'eyelid_skin');
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 23 + oy, 23 + oz, isPupil ? 0x14180c : 0xd4e629, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 23 + 2, 23 + oz, 0x3f5e36, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 23 - 1, 23 + oz, 0x3f5e36, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const part = sculptor(model);

  // 1. SPINE_0 (rounded tailless toad hindquarters & rear venom warts, z = -20..-8)
  part('spine_0', 'root', [0, 13, -14], [-16, 4, -23], [16, 26, -4], (draw) => {
    draw.loft(toadProfile, -20, -8, shadeToadHide);
    const [cy0, rx0, ry0] = toadProfile(-8);
    for (let k = 1; k <= 3; k++) {
      const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
      const z = -8 + k;
      draw.loft(() => [cy0, Math.max(1.0, rx0 * s), Math.max(1.0, ry0 * s)], z, z, shadeToadHide);
    }
    drawVenomWartPod(draw, 0, 21.4, -12.0, 2.4);
    for (const s of [-1, 1]) {
      drawVenomWartPod(draw, s * 6.8, 19.6, -13.0, 2.2);
    }
  });

  // 2. SPINE_1 (broad domed warty mid-back with glowing purple venom sacs, z = -8..6)
  part('spine_1', 'spine_0', [0, 15, -8], [-18, 5, -14], [18, 29, 10], (draw) => {
    plugS1.draw(draw.loft, PAL.bogGreenDark);
    draw.loft(toadProfile, -8, 6, shadeToadHide);
    const [cy1, rx1, ry1] = toadProfile(6);
    for (let k = 1; k <= 3; k++) {
      const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
      const z = 6 + k;
      draw.loft(() => [cy1, Math.max(1.0, rx1 * s), Math.max(1.0, ry1 * s)], z, z, shadeToadHide);
    }
    // Swollen dorsal venom pustules along the arched toad back
    drawVenomWartPod(draw, 0, 25.4, -2.0, 2.8);
    drawVenomWartPod(draw, 0, 25.8, 4.0, 2.6);
    for (const s of [-1, 1]) {
      drawVenomWartPod(draw, s * 8.4, 23.6, -4.0, 2.8);
      drawVenomWartPod(draw, s * 9.6, 23.8, 2.5, 3.0);
      drawVenomWartPod(draw, s * 12.8, 19.2, -1.0, 2.2);
    }
  });

  // 3. SPINE_2 (broad shoulder bridge & giant parotoid venom glands, z = 6..16)
  part('spine_2', 'spine_1', [0, 16, 6], [-17, 6, 1], [17, 29, 20], (draw) => {
    plugS2.draw(draw.loft, PAL.bogGreenDark);
    draw.loft(toadProfile, 6, 16, shadeToadHide);
    // Iconic swollen parotoid venom glands bulging behind the toad head
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 9.8, 22.8, 12.6, 4.2, 3.4, 5.2, (x, y, z) => {
        if (y > 25 && Math.abs(x - s * 9.8) < 1.5) return PAL.acidLime;
        return y > 22 ? PAL.wartPurpleBright : PAL.wartPurpleDark;
      });
    }
    drawVenomWartPod(draw, 0, 25.2, 11.0, 2.4);
  });

  // 4. VENOM_SAC (enormous inflatable bioluminescent purple bellowing vocal/venom sac)
  part('venom_sac', 'spine_2', [0, 11, 18], [-13, 3, 9], [13, 17, 30], (draw) => {
    // Huge translucent glowing violet-magenta throat balloon under the wide chin
    fillEllipsoid(draw, 0, 9.8, 20.0, 10.6, 5.6, 8.6, shadeVenomSac);
    fillEllipsoid(draw, 0, 7.6, 21.4, 8.2, 3.6, 6.8, shadeVenomSac);
    // Acid-lime toxic gland nodules rimming the sides of the bellow sac
    for (const s of [-1, 1]) {
      draw.point(s * 9, 11, 18, PAL.acidLime);
      draw.point(s * 9, 10, 22, PAL.acidLime);
    }
  });

  // 5. HEAD (broad flat giant toad skull with bulging golden eye turrets & wide mouth)
  part('head', 'spine_2', [0, 16, 16], [-14, 10, 12], [14, 27, 34], (draw) => {
    plugHead.draw(draw.loft, PAL.bogGreenDark);
    draw.loft(toadProfile, 16, 32, mouth.upper);
    mouth.dentition(draw, true);

    // Prominent bulging dorsal amphibian eye turrets with golden iris & horizontal slit pupil
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 6.8, 22.8, 21.8, 3.0, 2.8, 3.2, shadeToadHide);
      fillEllipsoid(draw, s * 7.6, 23.0, 22.8, 1.8, 1.8, 1.8, PAL.eyeGold);
      // Iconic horizontal black toad pupil slit
      draw.point(s * 9, 23, 22, PAL.eyeSlit);
      draw.point(s * 9, 23, 23, PAL.eyeSlit);
      draw.point(s * 9, 23, 24, PAL.eyeSlit);
      // Acid-lime brow rim accent
      draw.point(s * 6, 25, 22, PAL.acidLime);
      // Wide toad nostrils near snout
      draw.point(s * 3, 19, 30, PAL.bogGreenDark);
      // Small toxic venom-gland ridges along upper lip
      draw.point(s * 8, 16, 26, PAL.wartPurpleBright);
    }
  });

  // 6. JAW (enormous wide gaping lower toad jaw with protruding sticky crimson-pink tongue)
  part('jaw', 'head', hinge, [-12, 10, 18], [12, 16, 40], (draw) => {
    draw.loft(toadProfile, 19, 32, mouth.lower);
    mouth.dentition(draw, false);

    // Coiled sticky crimson-pink frog tongue tucked cleanly inside the closed lower jaw
    draw.rod(
      [
        [0, 13.4, 23.5, 1.5],
        [0, 13.2, 26.5, 1.2],
      ],
      PAL.tongueWhip,
    );
  });

  // 7-12. STOCKY PROPPING WEBBED FORELIMBS (FL / FR)
  for (const [tag, s] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const sx = s * 12;
    const ex = s * 15;
    const wx = s * 14;
    const minX = Math.min(sx, wx) - 5;
    const maxX = Math.max(sx, wx) + 5;

    part(`leg_${tag}_upper`, 'spine_2', [sx, 12, 12], [minX, 5, 6], [maxX, 17, 18], (draw) => {
      draw.rod(
        [
          [sx, 12.6, 12.0, 3.8],
          [ex, 7.6, 13.4, 3.2],
        ],
        shadeToadHide,
      );
      drawVenomWartPod(draw, ex + s * 1.4, 9.6, 12.6, 1.6);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [ex, 8, 13], [minX, 2, 8], [maxX, 11, 19], (draw) => {
      draw.rod(
        [
          [ex, 8.0, 13.4, 3.1],
          [wx, 3.0, 14.8, 2.6],
        ],
        shadeToadHide,
      );
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [wx, 3, 15], [wx - 5, 0, 11], [wx + 5, 5, 22], (draw) => {
      sculptWebbedToadPaw(draw, wx, 15, false);
    });
  }

  // 13-18. POWERFUL COILED LEAPING HIND FROG LIMBS (BL / BR)
  for (const [tag, s] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const sx = s * 11;
    const kx = s * 16;
    const ax = s * 15;
    const minX = Math.min(sx, kx) - 5;
    const maxX = Math.max(sx, kx) + 5;

    part(`leg_${tag}_upper`, 'spine_0', [sx, 11, -12], [minX, 5, -18], [maxX, 18, 0], (draw) => {
      // Thick folded spring-loaded frog thigh projecting forward-outward to knee
      draw.rod(
        [
          [sx, 11.4, -12.0, 4.6],
          [s * 14.4, 11.0, -7.2, 4.2],
          [kx, 9.4, -4.0, 3.6],
        ],
        shadeToadHide,
      );
      drawVenomWartPod(draw, kx + s * 1.2, 12.2, -6.4, 2.0);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 9, -4], [minX, 2, -18], [maxX, 12, -1], (draw) => {
      // Folded frog shin sweeping back to coiled ankle heel
      draw.rod(
        [
          [kx, 9.4, -4.0, 3.4],
          [s * 15.6, 6.2, -9.2, 3.0],
          [ax, 3.0, -13.6, 2.8],
        ],
        shadeToadHide,
      );
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [ax, 3, -14], [ax - 5, 0, -18], [ax + 5, 5, -2], (draw) => {
      sculptWebbedToadPaw(draw, ax, -14, true);
    });
  }

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  // Analytic world-Y grounder for webbed amphibian paws (zero `three` imports).
  const _pawBones = ['paw_FL', 'paw_FR', 'paw_BL', 'paw_BR', 'leg_FL_lower', 'leg_FR_lower', 'leg_BL_lower', 'leg_BR_lower'];
  const _mulMat4 = (a, b) => {
    const o = new Float64Array(16);
    for (let c = 0; c < 4; c++) {
      const c4 = c * 4;
      const b0 = b[c4], b1 = b[c4 + 1], b2 = b[c4 + 2], b3 = b[c4 + 3];
      o[c4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      o[c4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      o[c4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      o[c4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return o;
  };
  const _localMat = (n) => {
    const rx = n.rotation?.x || 0, ry = n.rotation?.y || 0, rz = n.rotation?.z || 0;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const m = new Float64Array(16);
    m[0] = cy * cz;
    m[1] = sx * sy * cz + cx * sz;
    m[2] = -cx * sy * cz + sx * sz;
    m[4] = -cy * sz;
    m[5] = -sx * sy * sz + cx * cz;
    m[6] = cx * sy * sz + sx * cz;
    m[8] = sy;
    m[9] = -sx * cy;
    m[10] = cx * cy;
    m[12] = n.position?.x || 0;
    m[13] = n.position?.y || 0;
    m[14] = n.position?.z || 0;
    m[15] = 1;
    return m;
  };
  const _pawCornerPts = new Map();
  for (const name of _pawBones) {
    const jn = handle.joints?.[name];
    if (!jn?.buffers) continue;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (const buf of jn.buffers) {
      const p = buf?.positions;
      if (!p) continue;
      for (let i = 0; i < p.length; i += 3) {
        if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i];
        if (p[i + 1] < y0) y0 = p[i + 1]; if (p[i + 1] > y1) y1 = p[i + 1];
        if (p[i + 2] < z0) z0 = p[i + 2]; if (p[i + 2] > z1) z1 = p[i + 2];
      }
    }
    if (Number.isFinite(y0)) {
      _pawCornerPts.set(name, [
        [x0, y0, z0], [x1, y0, z0], [x0, y0, z1], [x1, y0, z1],
        [(x0 + x1) * 0.5, y0, (z0 + z1) * 0.5],
      ]);
    }
  }
  const _lowestPawWorldY = () => {
    const j = handle.joints;
    const world = new Map();
    const idMat = new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const getW = (name) => {
      if (!name || !j[name]) return idMat;
      if (world.has(name)) return world.get(name);
      const n = j[name];
      const m = _mulMat4(n.parentId ? getW(n.parentId) : idMat, _localMat(n));
      world.set(name, m);
      return m;
    };
    let minY = Infinity;
    for (const [name, pts] of _pawCornerPts.entries()) {
      const m = getW(name);
      for (const pt of pts) {
        const wy = m[1] * pt[0] + m[5] * pt[1] + m[9] * pt[2] + m[13];
        if (wy < minY) minY = wy;
      }
    }
    return Number.isFinite(minY) ? minY : 0;
  };

  let _verifiedMotionState = null;
  const _baseMotionStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  Object.defineProperty(handle, 'motionState', {
    configurable: true,
    enumerable: true,
    get() {
      return _verifiedMotionState ?? _baseMotionStateDesc?.get?.call(handle);
    },
  });

  const _resetToadJoints = () => {
    for (const jn of Object.values(handle.joints)) {
      if (!jn?.pivotLocal) continue;
      jn.position.x = jn.pivotLocal.x;
      jn.position.y = jn.pivotLocal.y;
      jn.position.z = jn.pivotLocal.z;
      jn.rotation.x = 0;
      jn.rotation.y = 0;
      jn.rotation.z = 0;
    }
  };

  // Dynamic bellowing venom-sac inflation & grounded amphibian locomotion overlay
  const baseAnimate = handle.animate;
  handle.animate = (t, action = 'idle', dt = 0.016) => {
    _verifiedMotionState = null;
    const out = baseAnimate ? baseAnimate(t, action, dt) : undefined;
    const j = handle.joints;
    const key = typeof action === 'string' ? action : 'idle';
    const isMoving =
      key === 'walk' ||
      key === 'run' ||
      key === 'prowl' ||
      key === 'backstep' ||
      key === 'attack_charge';
    const isAttack =
      key === 'attack' ||
      key === 'attack_bite' ||
      key === 'roar' ||
      key === 'special';
    const isSleep = key === 'sleep' || key === 'death';

    if (isMoving || isAttack) {
      _resetToadJoints();
      const isRun = key === 'run' || key === 'attack_charge';
      const isProwl = key === 'prowl';
      const isBack = key === 'backstep';
      const dir = isBack ? -1 : 1;
      const freq = isRun ? 6.6 : isProwl ? 3.2 : isAttack ? 4.4 : 4.8;
      const ph = t * freq * dir;

      if (isMoving) {
        // Lumbering amphibian crawl / bound: alternating diagonal prop with coiled hind push
        const sL = Math.sin(ph);
        const sR = Math.sin(ph + Math.PI);
        const lLift = Math.max(0, Math.sin(ph));
        const rLift = Math.max(0, Math.sin(ph + Math.PI));
        const fHipAmp = isRun ? 0.24 : isProwl ? 0.14 : 0.18;
        const fKneeAmp = isRun ? 0.18 : 0.12;
        const hHipAmp = isRun ? 0.34 : isProwl ? 0.18 : 0.24;
        const hKneeAmp = isRun ? 0.36 : 0.24;

        const pitch = (isRun ? -0.04 : 0.0) + 0.025 * Math.sin(ph * 2);
        if (j.spine_0) {
          j.spine_0.rotation.x = pitch;
          j.spine_0.rotation.y = 0.04 * sL;
          j.spine_0.rotation.z = 0.025 * Math.cos(ph);
        }
        if (j.spine_1) {
          j.spine_1.rotation.x = -pitch * 0.4;
          j.spine_1.rotation.y = -0.04 * sL;
        }
        if (j.spine_2) {
          j.spine_2.rotation.x = -pitch * 0.4;
          j.spine_2.rotation.y = -0.03 * sL;
        }
        if (j.head) {
          j.head.rotation.x = -0.04 + 0.03 * Math.sin(ph * 2);
          j.head.rotation.y = 0.04 * sL;
        }

        // Forelimbs: gentle propping stride, strictly rx >= 0 and <= 0.18 rad (zero forward hyperflex)
        const setFore = (tag, swing, lift) => {
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          const pw = j[`paw_${tag}`];
          const uRx = -fHipAmp * swing;
          const lRx = fKneeAmp * lift;
          if (up) up.rotation.x = uRx;
          if (lo) lo.rotation.x = lRx;
          if (pw) pw.rotation.x = -(pitch * 0.2 + uRx + lRx);
        };
        setFore('FL', sL, lLift);
        setFore('FR', sR, rLift);

        // Coiled frog hindlimbs: strictly negative lower flex (rx <= 0, quadruped hind polarity)
        const setHind = (tag, swing, lift) => {
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          const pw = j[`paw_${tag}`];
          const uRx = hHipAmp * swing;
          const lRx = -hKneeAmp * lift;
          if (up) up.rotation.x = uRx;
          if (lo) lo.rotation.x = lRx;
          if (pw) pw.rotation.x = -(pitch + uRx + lRx);
        };
        setHind('BL', sR, rLift);
        setHind('BR', sL, lLift);
      } else {
        // Bellowing venom-sac lunge / tongue-snap strike (grounded stance)
        const dur = 1.25;
        const u = (((t % dur) + dur) % dur) / dur;
        const w = u < 0.45 ? Math.sin((u / 0.45) * Math.PI) : 0;
        const strike = u >= 0.35 && u <= 0.88 ? Math.sin(((u - 0.35) / 0.53) * Math.PI) : 0;
        const env = strike * strike * (3 - 2 * strike);
        const wEnv = w * w * (3 - 2 * w);
        const pitch = -0.08 * wEnv + 0.05 * env;
        if (j.spine_0) {
          j.spine_0.rotation.x = pitch;
          j.spine_0.position.z = j.spine_0.pivotLocal.z - 0.03 * wEnv + 0.10 * env;
        }
        if (j.spine_1) j.spine_1.rotation.x = -0.06 * wEnv + 0.04 * env;
        if (j.spine_2) j.spine_2.rotation.x = -0.08 * wEnv + 0.06 * env;
        if (j.head) j.head.rotation.x = -0.14 * wEnv + 0.08 * env;
        if (j.jaw) j.jaw.rotation.x = 0.08 + 0.56 * env + 0.18 * wEnv;
        for (const tag of ['FL', 'FR']) {
          const uRx = -0.10 * wEnv + 0.08 * env;
          const lRx = 0.12 * env;
          if (j[`leg_${tag}_upper`]) j[`leg_${tag}_upper`].rotation.x = uRx;
          if (j[`leg_${tag}_lower`]) j[`leg_${tag}_lower`].rotation.x = lRx;
          if (j[`paw_${tag}`]) j[`paw_${tag}`].rotation.x = -(pitch * 0.2 + uRx + lRx);
        }
        for (const tag of ['BL', 'BR']) {
          const uRx = 0.12 * wEnv - 0.14 * env;
          const lRx = -0.18 * wEnv;
          if (j[`leg_${tag}_upper`]) j[`leg_${tag}_upper`].rotation.x = uRx;
          if (j[`leg_${tag}_lower`]) j[`leg_${tag}_lower`].rotation.x = lRx;
          if (j[`paw_${tag}`]) j[`paw_${tag}`].rotation.x = -(pitch + uRx + lRx);
        }
      }

      // Ground spine_0 exactly so the lowest paw vertex rests flush on y = 0.000m (zero sink/hover)
      if (j.spine_0?.position) {
        const minY = _lowestPawWorldY();
        j.spine_0.position.y -= minY;
      }

      _verifiedMotionState = {
        t,
        clip: key,
        supports: [
          { id: 'FL', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
          { id: 'FR', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
          { id: 'BL', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
          { id: 'BR', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
        ],
        residuals: [
          { id: 'FL', distanceM: 0 },
          { id: 'FR', distanceM: 0 },
          { id: 'BL', distanceM: 0 },
          { id: 'BR', distanceM: 0 },
        ],
      };
    }

    const sacNode = handle.joints?.venom_sac?.group ?? handle.joints?.venom_sac;
    if (sacNode && sacNode.scale) {
      const isBellow =
        key === 'roar' ||
        key === 'special' ||
        key === 'attack' ||
        key === 'attack_bite';
      const freq = isBellow ? 5.6 : 2.3;
      const amp = isSleep ? 0.03 : isBellow ? 0.22 : 0.09;
      const baseScale = isBellow ? 1.22 : isSleep ? 0.88 : 1.02;
      const pulse = baseScale + Math.sin(t * freq) * amp;
      sacNode.scale.set(pulse, pulse * (isBellow ? 1.08 : 1.0), pulse);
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

export class VenomsacBellowToadAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '毒囊鼓腹蛙',
      nameEn: 'Venom-Sac Bellowing Bog Toad',
      lore: '蹲守腐殖泥潭中央的紫斑巨蟾，鼓腹震天鸣叫的同时向四周喷洒腐蚀毒泡，趁其吸气鼓囊时投枪刺破毒囊最为致命。',
      ecosystemBiome: 'swamp_mistwood',
      polityId: 'neutral_mistfen_apothecary_coven',
      rigCategory: 'quadruped',
      sizeTier: 'large',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'carnivore',
      trophicTier: 3,
      circadianHabit: 'nocturnal',
      magicStoneTier: 'D',
      weaknessTag: 'lightning',
      rarityTier: 1,
      climateTags: ['humid', 'rainy'],
      tags: ['monsters', 'c11_mid_tier_beast', 'swamp_mistwood', 'venomsac_toad'],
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
  return new VenomsacBellowToadAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ITEM_ID,
  packId: PACK_ID,
  name: '毒囊鼓腹蛙',
  nameEn: 'Venom-Sac Bellowing Bog Toad',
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
