/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_sulfur_twinhorn_bull.js
 * S5 Phase 2 (Wave P2F39 / Seat neon02) standalone V3.2 volcanic mid-tier monster module:
 * `c11_mhb_mon_sulfur_twinhorn_bull` (pack_c11_mh_ecosystem_mid_tier_beasts).
 *
 * Sulfur-Plume Twinhorn Crater Bull (heavy volcanic ungulate charger) V3.2 sculpt:
 * - Massive high-shouldered volcanic crater-bull torso (`spine_0..spine_3`) clad in
 *   scorched grey-brown rock-plate shoulder armor and shaggy charcoal dewlap mane,
 *   crowned along the dorsal ridge with jagged bright-yellow sulfur crystal clusters.
 * - Broad armored bull head (`head`) and heavy muzzle jaw (`jaw`) sculpted via `OralSculpt`
 *   (`oral: mouth.meta`), featuring acrid yellow-green sulfur-venting nostrils, fiery-amber
 *   eyes, and giant wide-sweeping forward-curved twin horns.
 * - Four powerful ungulate limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`) ending in cloven
 *   obsidian-black hooves (`hoof_{FL,FR,BL,BR}`) grounded flush at `y = 0`.
 * - Two-segment tufted bovine tail (`tail_0`, `tail_1`) with seamless `loftSocketPlug`
 *   overlaps and a thick charcoal-and-sulfur-dusted tail tassel.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'ungulate'`), dual LOD
 *   (`LOD0` / `LOD1`), and full charging/bovine combat action support.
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
        -0.224,
        0,
        0.14
      ],
      "max": [
        -0.112,
        0.112,
        0.196
      ]
    },
    "center": [
      -0.168,
      0.056,
      0.168
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e69c24",
    "eyelidHex": "#5c4f38",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.14,
        0,
        0.14
      ],
      "max": [
        0.252,
        0.112,
        0.196
      ]
    },
    "center": [
      0.196,
      0.056,
      0.168
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e69c24",
    "eyelidHex": "#5c4f38",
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


export const ITEM_ID = 'c11_mhb_mon_sulfur_twinhorn_bull';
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
  'attack_charge',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "HorizontalRect",
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: "warm_amber",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.224, 0, 0.14]),
      max: Object.freeze([-0.112, 0.112, 0.196]),
    }),
    center: Object.freeze([-0.168, 0.056, 0.168]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'HorizontalRect',
    irisHex: '#e69c24',
    eyelidHex: '#5c4f38',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.14, 0, 0.14]),
      max: Object.freeze([0.252, 0.112, 0.196]),
    }),
    center: Object.freeze([0.196, 0.056, 0.168]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'HorizontalRect',
    irisHex: '#e69c24',
    eyelidHex: '#5c4f38',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "horn_butt",
  emergentActions: Object.freeze(["ruminate_cud", "hoof_paw_ground", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'ungulate',
  bendSign: 1,

  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.54,
  tailLag: 0.72,
  sway: 0.014,
  lateral: 0.006,
  counter: 0.012,
  crestLag: 0.34,
  breathHz: 0.44,
  breath: 0.005,
  curiosity: 0.14,
  jawOpen: 0.50,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.46,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Sturdy cloven volcanic bull hooves: ankle/fetlock pivots at y = 4 voxels, soles flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const BULL_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.14, 0.16], ry: [-0.18, 0.18], rz: [-0.10, 0.10], bend: 0.20 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.14, 0.16], ry: [-0.20, 0.20], rz: [-0.10, 0.10], bend: 0.22 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.16, 0.18], ry: [-0.20, 0.20], rz: [-0.12, 0.12], bend: 0.24 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.34, 0.30], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.34], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.56], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.56 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.20, 0.20], rz: [-0.22, 0.22], bend: 0.64 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.74, 0.36], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.74 }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.32, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.38 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.20, 0.20], rz: [-0.22, 0.22], bend: 0.64 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.74, 0.36], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.74 }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.32, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.38 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.20, 0.20], rz: [-0.22, 0.22], bend: 0.64 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.36, 0.74], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.74 }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.32, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.38 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.20, 0.20], rz: [-0.22, 0.22], bend: 0.64 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.36, 0.74], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.74 }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.32, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.38 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.30, 0.30], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.34], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.50 }),
});

const PAL = Object.freeze({
  scorchedDark: 0x24201f,
  rockBrown: 0x473c36,
  ashTaupe: 0x695b52,
  bellySlate: 0x342f2d,
  sulfurBright: 0xf7e135,
  sulfurGold: 0xd9b31e,
  sulfurGreen: 0xb2cf2b,
  hornBase: 0x3b332c,
  hornMid: 0x5e5042,
  hornTip: 0xdfd2b4,
  hoofBlack: 0x1a1818,
  maneCharcoal: 0x292422,
  eyeAmber: 0xff991f,
  eyePupil: 0x140d0a,
  gumDusky: 0x8c4246,
  palateDark: 0x632b30,
  tonguePink: 0xb5595f,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// High-shouldered volcanic crater-bull profile:
// rump (-20) -> barrel torso (-6..4) -> towering armored shoulder hump (14) -> thick bull neck (22) -> broad bull muzzle (+36).
const bullProfile = axialProfile([
  [-24, 21.0, 4.2, 4.4],
  [-18, 22.8, 8.6, 8.2],
  [-8, 23.6, 10.6, 9.6],
  [2, 24.4, 11.4, 10.6],
  [12, 25.8, 12.6, 11.8],
  [20, 24.6, 9.4, 9.6],
  [26, 23.8, 7.6, 7.4],
  [31, 22.4, 6.2, 5.8],
  [36, 21.2, 4.4, 4.2],
]);

function shadeBullHide(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Shaggy dark underbelly & dewlap
  if (ny < -0.45) {
    return n > 0.5 ? PAL.bellySlate : PAL.maneCharcoal;
  }
  // Scorched rock-plate shoulder armor & sulfur-dusted crevices along upper back
  if (ny > 0.42) {
    const seam = ((Math.abs(x) + Math.abs(z) + 80) % 7 === 0);
    if (seam && n > 0.42) return n > 0.72 ? PAL.sulfurBright : PAL.sulfurGold;
    if (z >= 2 && z <= 18 && n > 0.55) return PAL.ashTaupe;
    return n > 0.45 ? PAL.rockBrown : PAL.scorchedDark;
  }
  if (Math.abs(nx) > 0.58 && z >= 4 && z <= 17 && ((y + z + 80) % 4 === 0)) {
    return PAL.ashTaupe;
  }
  return n > 0.46 ? PAL.rockBrown : PAL.scorchedDark;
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

function drawSulfurCrystalSpire(draw, bx, by, bz, height, leanX, leanZ) {
  draw.rod(
    [
      [bx, by - 1, bz, 1.8],
      [bx + leanX * 0.5, by + height * 0.55, bz + leanZ * 0.5, 1.35],
      [bx + leanX, by + height, bz + leanZ, 0.8],
    ],
    (x, y, z) => {
      const h = y - by;
      if (h >= height * 0.55) return PAL.sulfurBright;
      if (h >= height * 0.22) return PAL.sulfurGold;
      return PAL.sulfurGreen;
    },
  );
}

function sculptClovenHoof(draw, wx, wz) {
  // Heavy cloven obsidian bull hoof: pivot at y = 4 voxels, flat sole strictly flush at y = 0
  fillEllipsoid(draw, wx, 2.6, wz, 2.8, 2.1, 3.0, shadeBullHide);
  for (let y = 0; y <= 2; y++) {
    for (let z = wz - 2; z <= wz + 3; z++) {
      for (let x = wx - 2; x <= wx + 2; x++) {
        // Cloven front cleft notch at z = wz + 3, x = wx
        if (x === wx && z >= wz + 2 && y <= 1) continue;
        draw.point(x, y, z, y <= 1 ? PAL.hoofBlack : PAL.scorchedDark);
      }
    }
  }
  // Small dewclaw spur behind fetlock
  draw.point(wx, 2, wz - 3, PAL.hornBase);
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 21.8, 27];
  const mouth = oralSculpt(bullProfile, {
    hinge,
    lip: (z) => 22.0 - Math.max(0, z - 27) * 0.14,
    tip: 36,
    baleen: false,
    skin: shadeBullHide,
    gum: PAL.gumDusky,
    palate: PAL.palateDark,
    tongue: PAL.tonguePink,
  });

  // Seamless socket plugs across bull trunk, neck, and head
  const plugS1 = loftSocketPlug(bullProfile, -8, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(bullProfile, 4, -1, 0.34, 3);
  const plugS3 = loftSocketPlug(bullProfile, 16, -1, 0.34, 3);
  const plugHead = loftSocketPlug(bullProfile, 25, -1, 0.36, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 30, tip: 36 },
    limits: BULL_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

    const _origBone = model.bone.bind(model);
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
        for (let z = 31; z <= 34; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            const ax = Math.abs(x);
            const yTop = 21 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = yTop + 1; y <= 23; y += 1) clearSem(x, y, z);
            stampSem(x, yTop, z, ax <= 1 && yTop >= 19 ? PAL.tonguePink : PAL.scorchedDark);
          }
        }
        for (let x = -2; x <= 2; x += 1) stampSem(x, 20, 35, PAL.scorchedDark);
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
        for (let z = 27; z <= 30; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            for (let y = 20; y <= 24; y += 1) stampSem(x, y, z, mouth.meta.throat);
          }
        }
        for (let z = 31; z <= 34; z += 1) {
          for (let x = -2; x <= 2; x += 1) {
            const ax = Math.abs(x);
            const yRoof = 22 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = 21; y < yRoof; y += 1) clearSem(x, y, z);
            stampSem(x, yRoof, z, ax <= 1 ? PAL.palateDark : PAL.scorchedDark);
          }
        }
        for (let z = 31; z <= 36; z += 1) clearSem(0, 21, z);
                // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 6;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 25 + oy, 30 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 25 + oy, 30 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 25 + oy, 30 + oz, isPupil ? 0x181410 : 0xe69c24, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 25 + 2, 30 + oz, 0x5c4f38, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 25 - 1, 30 + oz, 0x5c4f38, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const part = sculptor(model);

  // 1. SPINE_0 (muscular hindquarters / rump, z = -20..-8)
  part('spine_0', 'root', [0, 23, -14], [-13, 12, -25], [13, 36, -4], (draw) => {
    draw.loft(bullProfile, -20, -8, shadeBullHide);
    // Posterior dorsal sulfur crystal cluster
    drawSulfurCrystalSpire(draw, 0, 31.4, -12.0, 5.2, 0, -1.6);
  });

  // 2. SPINE_1 (broad barrel chest with sulfur spine crystals, z = -8..4)
  part('spine_1', 'spine_0', [0, 24, -8], [-14, 12, -14], [14, 42, 8], (draw) => {
    plugS1.draw(draw.loft, PAL.scorchedDark);
    draw.loft(bullProfile, -8, 4, shadeBullHide);
    drawSulfurCrystalSpire(draw, 0, 34.4, -4.0, 6.8, 0, -1.8);
    drawSulfurCrystalSpire(draw, 0, 35.0, 2.0, 7.6, 0, -1.4);
    for (const s of [-1, 1]) {
      drawSulfurCrystalSpire(draw, s * 5.2, 32.8, -1.0, 4.6, s * 1.8, -1.2);
    }
  });

  // 3. SPINE_2 (towering volcanic rock-plated shoulder hump & sulfur crystal crown, z = 4..16)
  part('spine_2', 'spine_1', [0, 25, 4], [-16, 11, -1], [16, 46, 20], (draw) => {
    plugS2.draw(draw.loft, PAL.scorchedDark);
    draw.loft(bullProfile, 4, 16, shadeBullHide);
    // Heavy scorched rock-armor shoulder bolsters & shaggy charcoal chest mane
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 9.8, 25.4, 11.2, 4.2, 5.6, 5.2, (x, y, z) =>
        y > 26 ? PAL.ashTaupe : PAL.rockBrown,
      );
      drawSulfurCrystalSpire(draw, s * 6.4, 34.8, 10.0, 6.6, s * 2.4, -1.2);
      drawSulfurCrystalSpire(draw, s * 9.2, 30.2, 12.2, 5.0, s * 2.6, 0.8);
    }
    // Iconic tallest central bright-yellow sulfur crystal spire cluster atop the bull hump
    drawSulfurCrystalSpire(draw, 0, 37.2, 9.5, 9.2, 0.0, -1.8);
    drawSulfurCrystalSpire(draw, 0, 36.6, 14.5, 7.4, 0.0, 1.2);
    // Shaggy charcoal brisket dewlap hanging beneath chest
    fillEllipsoid(draw, 0, 15.0, 14.0, 5.2, 3.8, 5.4, PAL.maneCharcoal);
  });

  // 4. SPINE_3 (thick armored bull neck & dewlap mane, z = 16..25)
  part('spine_3', 'spine_2', [0, 24, 16], [-12, 13, 11], [12, 38, 28], (draw) => {
    plugS3.draw(draw.loft, PAL.scorchedDark);
    draw.loft(bullProfile, 16, 25, shadeBullHide);
    // Shaggy volcanic neck mane
    fillEllipsoid(draw, 0, 18.2, 20.4, 5.6, 4.4, 4.8, PAL.maneCharcoal);
    drawSulfurCrystalSpire(draw, 0, 32.8, 19.6, 5.6, 0.0, 0.8);
  });

  // 5. HEAD (broad armored bull skull, giant forward-curved twin horns, sulfur-plume nostrils)
  part('head', 'spine_3', [0, 24, 25], [-21, 15, 20], [21, 38, 46], (draw) => {
    plugHead.draw(draw.loft, PAL.scorchedDark);
    draw.loft(bullProfile, 25, 36, mouth.upper);
    mouth.dentition(draw, true);

    // Armored cranial rock boss between the horn roots
    fillEllipsoid(draw, 0, 29.2, 27.2, 6.2, 3.0, 3.6, PAL.ashTaupe);
    draw.point(0, 32, 27, PAL.sulfurBright);

    for (const s of [-1, 1]) {
      // GIANT FORWARD-CURVING TWIN BULL HORNS (outward -> forward -> upturned sharp pale tips)
      draw.rod(
        [
          [s * 5.2, 28.4, 26.8, 3.0],
          [s * 11.4, 28.8, 28.4, 2.5],
          [s * 16.4, 29.4, 33.0, 2.0],
          [s * 17.6, 31.6, 38.8, 1.4],
          [s * 15.8, 34.8, 43.4, 0.85],
        ],
        (x, y, z) => {
          if (z >= 39) return PAL.hornTip;
          if (z >= 33) return PAL.hornMid;
          return ((Math.round(Math.abs(x) + z) % 3) === 0) ? PAL.sulfurGold : PAL.hornBase;
        },
      );
      // Heavy bull ear tucked below horn root
      draw.rod(
        [
          [s * 6.4, 25.4, 25.4, 1.5],
          [s * 10.2, 24.4, 24.4, 1.0],
        ],
        PAL.rockBrown,
      );
      // Fierce fiery-amber bull eyes under heavy brow
      draw.point(s * 6, 25, 30, PAL.eyeAmber, 'eye_cornea');
      draw.point(s * 6, 25, 31, PAL.eyePupil);
      draw.point(s * 6, 26, 30, PAL.eyeAmber, 'eye_cornea');

      // Wide flaring acrid yellow-green sulfur-venting nostrils on the broad bull muzzle
      draw.point(s * 3, 22, 35, PAL.sulfurGreen);
      draw.point(s * 3, 22, 36, PAL.sulfurBright);
      draw.point(s * 2, 21, 36, PAL.scorchedDark);
    }
  });

  // 6. JAW (heavy broad bovine lower jaw)
  part('jaw', 'head', hinge, [-7, 16, 26], [7, 23, 37], (draw) => {
    draw.loft(bullProfile, 27, 36, mouth.lower);
    mouth.dentition(draw, false);
    // Shaggy chin beard tuft
    fillEllipsoid(draw, 0, 17.6, 31.5, 2.4, 1.6, 2.8, PAL.maneCharcoal);
  });

  // 7-12. FRONT POWERFUL UNGULATE LIMBS (FL / FR)
  for (const [tag, s] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const sx = s * 9;
    const ex = s * 9;
    const ax = s * 9;

    part(`leg_${tag}_upper`, 'spine_2', [sx, 19, 12], [sx - 5, 10, 6], [sx + 5, 24, 18], (draw) => {
      draw.rod(
        [
          [sx, 19.6, 12.0, 4.4],
          [sx, 15.2, 11.4, 3.6],
          [ex, 11.0, 11.0, 3.1],
        ],
        shadeBullHide,
      );
      // Rock-armored knee guard plate
      draw.point(ex + s * 2, 12, 13, PAL.ashTaupe);
      draw.point(ex, 11, 14, PAL.sulfurGold);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [ex, 11, 11], [ex - 4, 3, 7], [ex + 4, 14, 16], (draw) => {
      draw.rod(
        [
          [ex, 11.4, 11.0, 2.9],
          [ax, 4.0, 11.8, 2.4],
        ],
        shadeBullHide,
      );
      // Fetlock hair tuft
      draw.point(ax, 5, 10, PAL.maneCharcoal);
    });

    part(`hoof_${tag}`, `leg_${tag}_lower`, [ax, 4, 12], [ax - 4, 0, 8], [ax + 4, 6, 16], (draw) => {
      sculptClovenHoof(draw, ax, 12);
    });
  }

  // 13-18. BACK POWERFUL UNGULATE LIMBS (BL / BR)
  for (const [tag, s] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const sx = s * 8;
    const kx = s * 9;
    const ax = s * 9;

    part(`leg_${tag}_upper`, 'spine_0', [sx, 19, -13], [sx - 5, 10, -20], [sx + 6, 25, -7], (draw) => {
      draw.rod(
        [
          [sx, 19.8, -13.0, 4.6],
          [kx, 15.0, -15.4, 3.7],
          [kx, 11.0, -16.4, 3.1],
        ],
        shadeBullHide,
      );
      draw.point(kx, 11, -19, PAL.ashTaupe);
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 11, -16], [kx - 4, 3, -20], [kx + 4, 14, -10], (draw) => {
      draw.rod(
        [
          [kx, 11.4, -16.4, 2.9],
          [ax, 4.0, -14.2, 2.4],
        ],
        shadeBullHide,
      );
      draw.point(ax, 5, -16, PAL.maneCharcoal);
    });

    part(`hoof_${tag}`, `leg_${tag}_lower`, [ax, 4, -14], [ax - 4, 0, -18], [ax + 4, 6, -10], (draw) => {
      sculptClovenHoof(draw, ax, -14);
    });
  }

  // 19-20. TUFTED BOVINE WHIP TAIL (tail_0, tail_1)
  part('tail_0', 'spine_0', [0, 22, -20], [-4, 12, -28], [4, 25, -18], (draw) => {
    draw.rod(
      [
        [0, 22.0, -19.6, 2.0],
        [0, 18.2, -23.0, 1.5],
        [0, 14.0, -24.8, 1.2],
      ],
      shadeBullHide,
    );
  });

  part('tail_1', 'tail_0', [0, 14, -25], [-4, 5, -31], [4, 16, -22], (draw) => {
    draw.rod(
      [
        [0, 14.2, -24.8, 1.2],
        [0, 9.6, -26.4, 1.0],
      ],
      shadeBullHide,
    );
    // Thick shaggy charcoal & sulfur-dusted bovine tail tuft
    fillEllipsoid(draw, 0, 8.2, -27.2, 2.2, 2.8, 2.2, (x, y, z) =>
      y < 7.2 ? PAL.sulfurGold : PAL.maneCharcoal,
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

export class SulfurTwinhornBullAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '硫烟双角牛',
      nameEn: 'Sulfur-Plume Twinhorn Crater Bull',
      lore: '栖息硫磺喷气孔周边的暴烈重角巨牛，鼻腔喷吐刺鼻黄绿硫烟逼退近战猎手，逆风绕至侧后方斩击蹄踝即可破势。',
      ecosystemBiome: 'volcanic_scorch',
      polityId: 'marches_ironthorn',
      rigCategory: 'quadruped',
      sizeTier: 'large',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'herbivore',
      trophicTier: 4,
      circadianHabit: 'diurnal',
      magicStoneTier: 'B',
      weaknessTag: 'frost',
      rarityTier: 3,
      climateTags: ['volcanic', 'hot'],
      tags: ['monsters', 'c11_mid_tier_beast', 'volcanic_scorch', 'sulfur_bull'],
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
  return new SulfurTwinhornBullAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ITEM_ID,
  packId: PACK_ID,
  name: '硫烟双角牛',
  nameEn: 'Sulfur-Plume Twinhorn Crater Bull',
  domain: 'monsters',
  ecosystemBiome: 'volcanic_scorch',
  polityId: 'marches_ironthorn',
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
