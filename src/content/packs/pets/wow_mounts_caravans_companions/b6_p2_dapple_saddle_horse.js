/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/b6_p2_dapple_saddle_horse.js
 * S5 Phase 2 (Wave P2F02 / Seat neon02) standalone V3.2 mount module:
 * `c6_mnt_dapple_saddle_horse` (pack_c6_wow_mounts_caravans_companions).
 *
 * Batch 2 P0 / Turn 16 remediation:
 * - Calibrated equine withers (1.50m at vs = 0.020m) and three-stage
 *   `neck_0` -> `neck_1` -> `head` reach so grazing (`graze`) brings the
 *   `muzzle` anchor all the way to the ground grass plane under default
 *   `JointConstraints` (`neck: rx <= 0.36`, `head: rx <= 0.40`) with zero
 *   floating gap.
 * - Full 3-segment ungulate legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) with `motionFit` (`preset: 'ungulate'`, four hoof
 *   contacts at y = 0, `muzzle` anchor on `head`, and `seat` anchor on `torso`).
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` body, neck, and head
 *   with dapple-grey coat, leather saddle, royal-blue blanket, brass stirrups,
 *   flowing mane and tail, independent `ear_L`/`ear_R`, and `oralSculpt` jaw.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint } from '../../../../core/creature_motion/JointConstraints.js';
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
  intelligenceTier: "Medium",
  dignityTier: "SkittishPrey",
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
        -0.1,
        -0.04,
        0.1
      ],
      "max": [
        -0.08,
        0,
        0.16
      ]
    },
    "center": [
      -0.09,
      -0.02,
      0.13
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#4f5661",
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
        0.1,
        -0.04,
        0.1
      ],
      "max": [
        0.12,
        0,
        0.16
      ]
    },
    "center": [
      0.11,
      -0.02,
      0.13
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#4f5661",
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


export const ITEM_ID = 'c6_mnt_dapple_saddle_horse';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE_M = 0.02;


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.22, 0.24, 0.28]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.1, -0.04, 0.1], max: [-0.08, 0, 0.16] }, center: [-0.09, -0.02, 0.13], facing: [-1, 0, 0], voxelSize: 0.02, pupilShape: 'HorizontalRect', irisHex: '#2a241e', eyelidHex: '#4f5661', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.1, -0.04, 0.1], max: [0.12, 0, 0.16] }, center: [0.11, -0.02, 0.13], facing: [1, 0, 0], voxelSize: 0.02, pupilShape: 'HorizontalRect', irisHex: '#2a241e', eyelidHex: '#4f5661', nocturnal: false },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'ungulate',
  intelligenceTier: 'Low',
  attackStyle: 'hoof_kick',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.48,
  breathHz: 0.34,
  breath: 0.006,
  sway: 0.052,
  counter: 0.072,
  curiosity: 0.14,
  tailLag: 0.58,
  crestLag: 0.28,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_stomp',
  'attack_charge',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Hoof pivot sits at y = 6 voxels (0.120m); flat iron-shod sole sits at global y = 0.
// Head pivot sits at [0, 79, 55]; muzzle lower-lip contact sits at [0, 66, 80].
// Torso pivot sits at [0, 56, -2]; leather saddle seat center sits at [0, 71, 2].
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1.5 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -13 * VOXEL_SIZE_M, 25 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'torso',
      at: Object.freeze([0, 15 * VOXEL_SIZE_M, 4 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const PALETTE = Object.freeze({
  coatBase: 0x9aa3ae,
  coatLight: 0xd4dae2,
  coatDark: 0x67707c,
  dappleRing: 0x7b8592,
  dappleCore: 0xe3e8ef,
  bellySilver: 0xcbd2db,
  stockingDark: 0x454c56,
  fetlockHair: 0x5c6470,
  muzzleDark: 0x474f5a,
  nostrilBlack: 0x1d2127,
  blazeWhite: 0xf1f4f8,
  eyeDark: 0x12161c,
  eyeSclera: 0xe9e4da,
  eyeRim: 0x4f5661,
  earInner: 0xd9b8b0,
  maneDark: 0x343b45,
  maneMid: 0x565f6c,
  maneSilver: 0x8992a0,
  hoofDark: 0x20252c,
  hoofShoe: 0x6c737d,
  leatherMain: 0x6b3e24,
  leatherDark: 0x4a2916,
  leatherHighlight: 0x8b5434,
  blanketBlue: 0x23478f,
  blanketTrim: 0xd4a43c,
  brassMetal: 0xc99c3e,
  reinStrap: 0x3b2214,
  gum: 0x734a4c,
  palate: 0x5f3c40,
  tongue: 0x8f565c,
});

function coatHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous equine trunk: muscular croup, saddle dip, deep chest, crisp withers (y = 75 -> 1.50m).
const trunkProfile = axialProfile([
  [-34, 58.2, 3.4, 3.2],
  [-30, 60.0, 7.8, 7.6],
  [-24, 60.8, 11.4, 10.6],
  [-16, 60.2, 11.8, 10.8],
  [-8, 58.6, 10.8, 10.2],
  [2, 58.0, 11.2, 10.8],
  [12, 59.2, 12.2, 11.8],
  [20, 60.8, 12.0, 12.6],
  [26, 61.6, 10.4, 11.2],
  [31, 61.8, 7.4, 8.2],
  [34, 62.0, 4.4, 5.0],
]);

// Athletic forward-sweeping two-segment equine neck from chest/withers to poll.
const neckProfile = axialProfile([
  [16, 56.8, 7.6, 8.4],
  [24, 59.4, 7.2, 8.0],
  [31, 63.4, 6.4, 7.4],
  [38, 67.6, 5.8, 6.8],
  [45, 72.2, 5.2, 6.2],
  [51, 76.4, 5.0, 5.8],
  [56, 79.4, 5.2, 5.6],
]);

// Long sloping equine head from poll [0, 79, 55] down-forward to muzzle tip [0, 66, 80].
const headProfile = axialProfile([
  [48, 79.6, 4.6, 4.8],
  [52, 79.8, 5.6, 5.8],
  [56, 79.0, 6.8, 7.2],
  [60, 77.2, 6.8, 7.2],
  [64, 75.2, 6.0, 6.6],
  [68, 73.2, 5.4, 6.0],
  [72, 71.2, 4.8, 5.4],
  [76, 69.2, 4.2, 4.6],
  [79, 67.8, 3.6, 3.8],
  [81, 67.0, 2.6, 2.6],
]);

// Dock and upper flowing horse tail (-Z backward from croup).
const tailUpperProfile = axialProfile([
  [-45, 51.0, 2.2, 2.2],
  [-41, 55.6, 2.8, 2.8],
  [-36, 59.2, 3.2, 3.2],
  [-30, 60.0, 3.4, 3.4],
  [-24, 60.0, 3.4, 3.4],
]);

function dappleTone(x, y, z) {
  if (Math.abs(x) < 4 || y < 53 || z < -28 || z > 20) return 0;
  const cellZ = Math.round(z / 5.4);
  const cellY = Math.round(y / 5.0);
  const jz = cellZ * 5.4 + ((cellY & 1) ? 2.4 : 0);
  const jy = cellY * 5.0;
  const d2 = (z - jz) * (z - jz) + (y - jy) * (y - jy);
  if (d2 > 5.2) return 0;
  const h = coatHash(x >= 0 ? 1 : 0, cellY + 17, cellZ + 31);
  if (h < 0.36) return 0;
  return d2 < 1.9 ? 2 : 1;
}

function shadeBody(x, y, z, v, u) {
  // Saddle blanket and leather saddle draped across the mid-back on torso
  if (z >= -9 && z <= 14 && v > 0.16) {
    if (z >= -7 && z <= 11 && v > 0.42 && Math.abs(u) < 0.72) {
      if (z <= -5 || z >= 9 || Math.abs(u) > 0.62) return PALETTE.leatherDark;
      return v > 0.80 ? PALETTE.leatherHighlight : PALETTE.leatherMain;
    }
    if (z === -9 || z === 14 || (v > 0.16 && v < 0.24)) return PALETTE.blanketTrim;
    return PALETTE.blanketBlue;
  }
  // Leather girth cinch strap under chest behind forelegs
  if (z >= 4 && z <= 7 && v <= 0.16 && Math.abs(u) < 0.94) {
    return z === 5 || z === 6 ? PALETTE.leatherDark : PALETTE.leatherMain;
  }
  if (v < -0.56) return PALETTE.bellySilver;
  if (v > 0.78 && Math.abs(u) < 0.24) return PALETTE.coatDark;
  if (Math.abs(u) > 0.52 && v > -0.22 && v < 0.70) {
    const dp = dappleTone(x, y, z);
    if (dp === 2) return PALETTE.dappleCore;
    if (dp === 1) return PALETTE.dappleRing;
  }
  const n = coatHash(x + 5, y + 11, z + 19);
  if (v > 0.35 && n > 0.65) return PALETTE.coatDark;
  if (n < 0.34) return PALETTE.coatLight;
  return PALETTE.coatBase;
}

function shadeNeck(x, y, z, v, u) {
  // Leather breastplate collar near chest base
  if (z >= 21 && z <= 24 && v < 0.15) {
    return Math.abs(u) < 0.22 ? PALETTE.brassMetal : PALETTE.leatherDark;
  }
  if (v > 0.76 && Math.abs(u) < 0.26) return PALETTE.maneDark;
  if (v < -0.50 && Math.abs(u) < 0.52) return PALETTE.bellySilver;
  const n = coatHash(x + 9, y + 13, z + 3);
  return n < 0.32 ? PALETTE.coatLight : n > 0.74 ? PALETTE.coatDark : PALETTE.coatBase;
}

function shadeHead(_x, _y, z, v, u) {
  // White forehead and nasal blaze
  if (v > 0.56 && Math.abs(u) < 0.28 && z >= 57 && z <= 77) return PALETTE.blazeWhite;
  // Dark velvety horse muzzle and nostrils
  if (z >= 78 && v > -0.25) return Math.abs(u) > 0.35 && v > 0.05 ? PALETTE.nostrilBlack : PALETTE.muzzleDark;
  if (z >= 73 && v < 0.25) return PALETTE.muzzleDark;
  // Leather bridle noseband and browband
  if ((z === 71 || z === 72) && v > -0.55) return PALETTE.reinStrap;
  if ((z === 59 || z === 60) && v > 0.35) return PALETTE.reinStrap;
  if (v > 0.25) return PALETTE.coatBase;
  return PALETTE.coatLight;
}

function sculptEquineHoof(draw, cx, cz) {
  // Fetlock and pastern sloping smoothly from pivot y = 6 down to coronet y = 3
  draw.rod(
    [
      [cx, 8.6, cz, 2.5],
      [cx, 6.0, cz + 0.3, 2.3],
      [cx, 3.8, cz + 1.0, 2.2],
      [cx, 2.2, cz + 1.4, 2.4],
    ],
    PALETTE.stockingDark,
  );
  // Rear fetlock tuft
  draw.point(cx, 5, cz - 2, PALETTE.fetlockHair);
  draw.point(cx, 4, cz - 2, PALETTE.fetlockHair);

  // Solid round equine hoof wall with flat iron horseshoe at y = 0
  for (let y = 0; y <= 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        if (Math.abs(dx) === 2 && (dz === -1 || dz === 3)) continue;
        const isShoeRim = y === 0 && (Math.abs(dx) === 2 || dz === 3 || (Math.abs(dx) === 1 && dz === -1));
        const c = isShoeRim ? PALETTE.hoofShoe : PALETTE.hoofDark;
        draw.point(cx + dx, y, cz + dz, c);
      }
    }
  }
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyHorseStompPose(joints, t, clip, params) {
  if (clip !== 'attack_stomp' && clip !== 'attack_charge') return;
  const byName = jointsMap(joints);
  if (!byName) return;
  const w = 0.4;
  const s = 0.19;
  const r = 0.48;
  const raw = params?.attackElapsed ?? params?.actionElapsed;
  let elapsed = Math.max(0, raw ?? t);
  if (raw == null) elapsed %= w + s + r;
  const strike = smoothstep((elapsed - w) / s);
  const load = smoothstep(elapsed / w) * (1 - strike);
  const force = strike * (1 - smoothstep((elapsed - w - s) / r));
  const set = (name, rx, ry, rz) => {
    const j = byName[name];
    if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  if (clip === 'attack_stomp') {
    const pelvis = byName.pelvis;
    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y + 0.16 * load - 0.03 * force;
      pelvis.rotation.x = -0.38 * load + 0.1 * force;
      commitJoint(pelvis);
    }
    set('torso', -0.18 * load + 0.14 * force, null, null);
    set('neck_0', -0.18 * load + 0.16 * force, null, null);
    set('neck_1', -0.12 * load + 0.14 * force, null, null);
    set('head', 0.22 * load + 0.12 * force, null, null);
    set('leg_FL_upper', -0.98 * load + 0.44 * force, null, null);
    set('leg_FR_upper', -0.88 * load + 0.48 * force, null, null);
    set('leg_FL_lower', -0.78 * load + 0.08 * force, null, null);
    set('leg_FR_lower', -0.72 * load + 0.08 * force, null, null);
    set('hoof_FL', 0.35 * load - 0.12 * force, null, null);
    set('hoof_FR', 0.32 * load - 0.12 * force, null, null);
    set('leg_BL_upper', 0.34 * load - 0.08 * force, null, null);
    set('leg_BR_upper', 0.3 * load - 0.06 * force, null, null);
  } else {
    set('torso', 0.1 * load + 0.14 * force, null, null);
    set('neck_0', 0.22 * load + 0.28 * force, null, null);
    set('leg_FL_upper', -0.32 * load + 0.44 * force, null, null);
    set('leg_FR_upper', 0.24 * load - 0.48 * force, null, null);
    set('leg_BL_upper', 0.28 * load + 0.38 * force, null, null);
    set('leg_BR_upper', -0.2 * load + 0.34 * force, null, null);
  }
  set('jaw', 0, 0, 0);
}

function wrapHorseHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.variants = Object.freeze({ ...(handle.variants ?? {}), attack: 'attack_stomp' });
  handle.animate = function animateHorse(t, clip = 'idle', params) {
    const resolved = clip === 'attack' ? 'attack_stomp' : clip;
    const out = baseAnimate(t, resolved, params);
    if (out !== false) applyHorseStompPose(handle.joints, t, resolved, params);
    return out;
  };
  handle.bindMotion = function bindHorseMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateHorse(t, clip = 'idle', params) {
      const resolved = clip === 'attack' ? 'attack_stomp' : clip;
      const out = baseUpdate(t, resolved, params);
      if (out !== false) applyHorseStompPose(driver.handle?.joints, t, resolved, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 70, 66],
    lip: (z) => Math.round(70.5 - Math.max(0, z - 66) * 0.12),
    tip: 80,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const isOuterLip = (x, z) => {
    const [, rx] = headProfile(z);
    return Math.abs(x) >= rx - 2.2;
  };
  const shadeUpperMouth = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c == null) return null;
    if ((c === PALETTE.gum || c === PALETTE.palate) && (isOuterLip(x, z) || z >= 76)) {
      return shadeHead(x, y, z, v, u);
    }
    if (c === mouth.meta.throat && (isOuterLip(x, z) || depth <= 1.5)) {
      return shadeHead(x, y, z, v, u);
    }
    return c;
  };
  const shadeLowerMouth = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c == null) return null;
    if ((c === PALETTE.gum || c === PALETTE.tongue) && (isOuterLip(x, z) || depth <= 1.2 || z >= 76)) {
      return shadeHead(x, y, z, v, u);
    }
    return c;
  };

  // Preserves default neck/head JointConstraints (neck: rx <= 0.36, head: rx <= 0.40); caps jaw gape for herbivore realism.
  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    motionProfile,
    motionFit,
    availableActions,
    limits: {
      jaw: { rx: [0, 0.56] },
    },
  });
  const part = sculptor(model);

  // 1. Pelvis / Hindquarters (main translating root child)
  part('pelvis', 'root', [0, 56, -16], [-15, 44, -36], [15, 74, 4], (draw) => {
    draw.loft(trunkProfile, -34, 2, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 6.5, 56.5, -20.0, 5.4],
          [s * 8.8, 54.5, -20.0, 4.4],
        ],
        PALETTE.coatBase,
      );
    }
  });

  // 2. Torso / Ribcage, Withers, Leather Saddle and Brass Stirrups
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 56, -2], [-15, 40, -14], [15, 78, 36], (draw) => {
    draw.loft(trunkProfile, -2, 34, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.coatDark);
    // High equine withers crest (y = 75 -> 1.50m)
    draw.rod(
      [
        [0, 69.5, 14.0, 4.4],
        [0, 71.8, 20.0, 4.4],
        [0, 70.6, 25.0, 4.0],
      ],
      PALETTE.coatDark,
    );
    // Saddle cantle (rear raised lip) and pommel (front horn arch)
    draw.rod([[-6.0, 70.5, -6.5, 1.8], [0, 73.0, -7.2, 2.0], [6.0, 70.5, -6.5, 1.8]], PALETTE.leatherDark);
    draw.rod([[-5.5, 70.8, 10.5, 1.7], [0, 73.4, 11.2, 1.9], [5.5, 70.8, 10.5, 1.7]], PALETTE.leatherDark);
    // Saddle flaps, stirrup leathers, and brass stirrup irons on both flanks
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 11.4, 65.0, 3.0, 1.4],
          [s * 12.2, 57.5, 3.5, 1.3],
          [s * 12.0, 51.0, 4.0, 1.1],
        ],
        PALETTE.leatherDark,
      );
      // Stirrup iron loop
      draw.rod(
        [
          [s * 12.0, 49.5, 2.6, 0.9],
          [s * 12.0, 46.8, 2.8, 0.9],
          [s * 12.0, 46.8, 5.2, 0.9],
          [s * 12.0, 49.5, 5.0, 0.9],
        ],
        PALETTE.brassMetal,
      );
      // Muscular shoulder blend
      draw.rod(
        [
          [s * 6.4, 56.5, 20.0, 5.4],
          [s * 8.6, 54.5, 20.0, 4.4],
        ],
        PALETTE.coatBase,
      );
    }
  });

  // 3. Flowing Multi-Segment Horse Tail (`tail_0` -> `tail_1`)
  const tailPlug = loftSocketPlug(tailUpperProfile, -32, 1, 0.42, 2);
  part('tail_0', 'pelvis', [0, 60, -32], [-6, 46, -47], [6, 65, -24], (draw) => {
    draw.loft(tailUpperProfile, -45, -31, (_x, _y, z, v) => {
      if (z > -37 && v > 0.25) return PALETTE.coatDark;
      return v > 0.35 ? PALETTE.maneDark : PALETTE.maneMid;
    });
    tailPlug.draw(draw.loft, PALETTE.coatDark);
  });

  part('tail_1', 'tail_0', [0, 50, -44], [-5, 24, -50], [5, 54, -40], (draw) => {
    draw.rod(
      [
        [0, 51.5, -43.8, 2.5],
        [0, 44.0, -45.5, 2.8],
        [0, 35.0, -46.2, 2.5],
        [0, 26.5, -45.6, 1.7],
      ],
      PALETTE.maneDark,
    );
    draw.rod(
      [
        [0, 46.0, -44.6, 1.6],
        [0, 37.0, -45.0, 1.6],
        [0, 29.0, -44.8, 1.2],
      ],
      PALETTE.maneSilver,
    );
  });

  // 4. Lower Neck (`neck_0`, forward-sweeping with thick flowing mane)
  const neck0Plug = loftSocketPlug(neckProfile, 25, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 55, 25], [-10, 48, 16], [10, 78, 44], (draw) => {
    draw.loft(neckProfile, 24, 42, shadeNeck);
    neck0Plug.draw(draw.loft, PALETTE.coatDark);
    // Layered mane crest falling slightly along the right side
    draw.rod(
      [
        [0.4, 67.5, 25.0, 2.4],
        [0.8, 70.8, 32.0, 2.5],
        [0.8, 74.5, 40.0, 2.3],
      ],
      PALETTE.maneDark,
    );
    draw.rod(
      [
        [1.8, 66.0, 27.0, 1.5],
        [2.0, 69.5, 34.0, 1.5],
        [1.8, 73.2, 41.0, 1.4],
      ],
      PALETTE.maneSilver,
    );
  });

  // 5. Upper Neck (`neck_1`, sweeping to poll with crest mane)
  const neck1Plug = loftSocketPlug(neckProfile, 41, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 68, 41], [-9, 58, 31], [9, 88, 58], (draw) => {
    draw.loft(neckProfile, 40, 56, shadeNeck);
    neck1Plug.draw(draw.loft, PALETTE.coatBase);
    draw.rod(
      [
        [0.6, 75.0, 41.0, 2.3],
        [0.8, 79.4, 48.0, 2.2],
        [0.6, 83.2, 54.5, 2.0],
      ],
      PALETTE.maneDark,
    );
    draw.rod(
      [
        [1.8, 74.0, 42.5, 1.4],
        [1.8, 78.2, 49.5, 1.4],
        [1.4, 82.0, 54.5, 1.2],
      ],
      PALETTE.maneMid,
    );
  });

  // 6. Head (long equine cranium, eyes, bridle brass cheekpieces, forelock, upper oral cavity)
  const headPlug = loftSocketPlug(headProfile, 55, -1, 0.44, 2);
  sculptMatBone(model, 'head', 'neck_1', [0, 79, 55], [-10, 63, 47], [10, 88, 82], (draw) => {
    draw.loft(headProfile, 51, 81, shadeUpperMouth);
    // Internal throat bulkhead at z=66..68, y=68..72 strictly inside horse muzzle/cheek contour (zero exterior bleed)
    for (let z = 66; z <= 68; z++) {
      for (let y = 68; y <= 72; y++) {
        for (let x = -2; x <= 2; x++) {
          draw.point(x, y, z, mouth.meta.throat);
        }
      }
      for (let x = -2; x <= 2; x++) draw.point(x, 67, z, PALETTE.coatBase);
      for (const sx of [-3, 3]) {
        for (let y = 67; y <= 72; y++) draw.point(sx, y, z, PALETTE.coatBase);
      }
    }
    headPlug.draw(draw.loft, PALETTE.coatBase);
    // Full equine cheek / jowl behind jaw hinge
    draw.rod([[-5.8, 75.5, 56.5, 3.8], [5.8, 75.5, 56.5, 3.8]], PALETTE.coatBase);
    // Forelock tuft sweeping between ears onto forehead
    draw.rod([[0, 84.5, 55.5, 1.8], [0, 83.8, 60.5, 1.5], [0, 81.8, 64.5, 1.1]], PALETTE.maneDark);

    for (const s of [-1, 1]) {
      // Option B micro-recessed equine eyes with horizontal pupil & sliding eyelid shutter
      for (let y = 77; y <= 78; y++) {
        for (let z = 60; z <= 62; z++) {
          draw.clear(s * 6, y, z);
          draw.clear(s * 7, y, z);
          draw.point(s * 4, y, z, PALETTE.eyeDark);
          const col = z === 60 ? PALETTE.eyeSclera : (y === 78 && z === 62 ? 0xe9e4da : PALETTE.eyeDark);
          draw.point(s * 5, y, z, col, 'eye_cornea');
        }
      }
      for (let z = 60; z <= 62; z++) {
        draw.point(s * 5, 79, z, PALETTE.eyeRim, 'eyelid_skin');
        draw.point(s * 6, 79, z, PALETTE.eyeRim, 'eyelid_skin');
        draw.point(s * 6, 80, z, PALETTE.eyeRim);
      }
      // Bridle cheek strap and brass bit ring at mouth corner
      draw.rod(
        [
          [s * 6.2, 77.0, 59.0, 0.9],
          [s * 5.2, 73.0, 66.0, 0.9],
          [s * 4.5, 70.0, 72.0, 0.9],
        ],
        PALETTE.reinStrap,
      );
      draw.point(s * 5, 69, 73, PALETTE.brassMetal);
      draw.point(s * 5, 70, 73, PALETTE.brassMetal);
    }
  });

  // 7. Articulated Lower Jaw with closed muzzle-lined lip edge, recessed tongue trough & interior hinge plug
  part('jaw', 'head', [0, 70, 66], [-9, 62, 64], [9, 75, 81], (draw) => {
    draw.loft(headProfile, 67, 80, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(70.5 - Math.max(0, z - 66) * 0.12);
      if (z >= 70 && z <= 77 && Math.abs(x) <= 1 && y < lipZ) {
        if (y > lipZ - 3) return null;
        if (y === lipZ - 3) return PALETTE.tongue;
      }
      return shadeLowerMouth(x, y, z, v, u, depth);
    });
    for (let z = 70; z <= 77; z++) {
      const lipZ = Math.round(70.5 - Math.max(0, z - 66) * 0.12);
      for (let x = -1; x <= 1; x++) draw.point(x, lipZ - 4, z, PALETTE.coatBase);
    }
    draw.rod([[-2.0, 70, 67.5, 1.4], [2.0, 70, 67.5, 1.4]], PALETTE.coatDark);
  });

  // 8 & 9. Independent Alert Equine Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -10 : 1;
    const xHi = s < 0 ? -1 : 10;
    part(name, 'head', [s * 4, 84, 55], [xLo, 80, 51], [xHi, 95, 59], (draw) => {
      draw.rod(
        [
          [s * 3.0, 82.8, 55.0, 2.2],
          [s * 4.4, 85.2, 55.2, 2.0],
          [s * 5.6, 89.0, 55.6, 1.7],
          [s * 6.2, 92.6, 56.0, 1.0],
        ],
        PALETTE.coatBase,
      );
      draw.rod(
        [
          [s * 4.4, 86.2, 56.0, 1.1],
          [s * 5.4, 89.2, 56.2, 1.0],
        ],
        PALETTE.earInner,
      );
      draw.point(s * 6, 93, 56, PALETTE.maneDark);
    });
  }

  // 10-15. Forelegs: Muscular Upper Arm -> Cannon Lower (y >= 6) -> Iron-Shod Hoof (y = 0..9)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 8;
    const cz = 20;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 52, cz], [cx - 5, 25, cz - 6], [cx + 5, 58, cz + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.4, 55.0, cz, 4.4],
          [cx, 49.0, cz + 0.4, 3.9],
          [cx, 38.0, cz - 0.4, 3.0],
          [cx, 28.4, cz, 2.7],
        ],
        PALETTE.coatBase,
      );
    });

    // Cannon bone ends cleanly at fetlock y >= 6 so distal lower leg never penetrates ground
    part(lowerName, upperName, [cx, 28, cz], [cx - 4, 6, cz - 4], [cx + 4, 32, cz + 4], (draw) => {
      draw.rod(
        [
          [cx, 30.2, cz, 2.8],
          [cx, 24.0, cz, 2.3],
          [cx, 15.0, cz - 0.2, 2.1],
          [cx, 7.6, cz, 2.3],
        ],
        PALETTE.stockingDark,
      );
    });

    part(hoofName, lowerName, [cx, 6, cz], [cx - 4, 0, cz - 4], [cx + 4, 11, cz + 6], (draw) => {
      sculptEquineHoof(draw, cx, cz);
    });
  }

  // 16-21. Hindlegs: Powerful Gaskin/Thigh -> Hock and Cannon (y >= 6) -> Iron-Shod Hoof (y = 0..9)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 8;
    const hipZ = -20;
    const hockZ = -25;
    const hoofZ = -21;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 52, hipZ], [cx - 6, 27, hockZ - 5], [cx + 6, 59, hipZ + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.6, 55.5, hipZ, 5.0],
          [cx, 49.0, hipZ + 0.8, 4.5],
          [cx, 39.5, hipZ - 1.8, 3.5],
          [cx, 30.2, hockZ, 2.9],
        ],
        PALETTE.coatBase,
      );
    });

    // Cannon bone ends cleanly at fetlock y >= 6 so distal lower leg never penetrates ground
    part(lowerName, upperName, [cx, 30, hockZ], [cx - 4, 6, hockZ - 4], [cx + 4, 34, hoofZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 32.2, hockZ + 0.6, 2.9],
          [cx, 26.8, hockZ - 0.4, 2.45],
          [cx, 16.5, hoofZ - 0.8, 2.15],
          [cx, 7.6, hoofZ, 2.3],
        ],
        PALETTE.stockingDark,
      );
    });

    part(hoofName, lowerName, [cx, 6, hoofZ], [cx - 4, 0, hoofZ - 4], [cx + 4, 11, hoofZ + 6], (draw) => {
      sculptEquineHoof(draw, cx, hoofZ);
    });
  }

  const handle = model.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return wrapHorseHandle(handle);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.30, y: 0, z: -1.30 }),
  max: Object.freeze({ x: 0.30, y: 1.90, z: 1.30 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.44,
  height: 1.56,
  center: Object.freeze({ x: 0, y: 0.78, z: 0 }),
});

const MOUNT_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'saddle_rider_primary',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.30, z: 0.08 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'bridle.head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: -0.18, z: 0.36 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '灰斑鞍马',
    nameEn: 'Dapple Grey Saddle Horse',
    lore: '配备软垫牛皮鞍、蓝底金边鞍褥与黄铜马镫的耐力骑乘马，四蹄钉有防滑铁掌，日行百里只需喂饲燕麦干草与清水。',
    icon: `icon_${ITEM_ID}`,
    tags: ['pets', 'mount', 'fauna', 'saddle_horse', 'equine', 'travel'],
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.50,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.pets.wow_mounts_caravans_companions.${ITEM_ID}.name`,
  i18nLoreKey: `pack.pets.wow_mounts_caravans_companions.${ITEM_ID}.lore`,
  name: '灰斑鞍马',
  nameEn: 'Dapple Grey Saddle Horse',
  lore: '配备软垫牛皮鞍、蓝底金边鞍褥与黄铜马镫的耐力骑乘马，四蹄钉有防滑铁掌，日行百里只需喂饲燕麦干草与清水。',
  category: 'fauna',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pets',
    'mount',
    'fauna',
    'saddle_horse',
    'equine',
    'travel',
    'ungulate',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.50,
    withersHeightM: 1.50,
    shoulderHeightM: 1.50,
    crownHeightM: 1.88,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    sockets: MOUNT_SOCKETS,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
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
