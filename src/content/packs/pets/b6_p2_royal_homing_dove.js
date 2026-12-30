/**
 * @file src/content/packs/pets/b6_p2_royal_homing_dove.js
 * S5 Phase 2 (Wave P2F16 / Seat neon02) standalone V3.2 companion pet module:
 * `c2_pet_royal_homing_dove` (pack_c2_pets_companions).
 *
 * Royal white homing dove companion V3.2 sculpt:
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with snow-white layered plumage and subtle pearl-silver covert edging.
 * - Sleek curved columbid neck with soft pearlescent sheen, rounded dove head
 *   with glossy amber-rimmed eyes, waxy pale cere, and slender beak articulated
 *   via `oralSculpt` (`oral: mouth.meta`).
 * - Broad fanned snow-white tail feathers (`tail_0`), perched coral-pink avian
 *   feet (`foot_L`, `foot_R`) grounded flat at `y = 0`, and a miniature crimson
 *   band with polished gold message capsule strapped to the right tarsus.
 * - Calibrated `motionFit` (`preset: 'avian'`, L/R perched foot contacts),
 *   dual LOD (`LOD0` / `LOD1`), and full avian perch/flight animations.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../core/creature_motion/AnatomyLoft.js';
import { commitJoint } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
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
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0c452",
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
        -0.024,
        0.008,
        0.016
      ],
      "max": [
        -0.016,
        0.024,
        0.032
      ]
    },
    "center": [
      -0.02,
      0.016,
      0.024
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 15922423,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.024,
        0.008,
        0.016
      ],
      "max": [
        0.032,
        0.024,
        0.032
      ]
    },
    "center": [
      0.028,
      0.016,
      0.024
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 15922423,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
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


export const ITEM_ID = 'c2_pet_royal_homing_dove';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE_M = 0.008;

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.032, 0, 0.016]),
      max: Object.freeze([-0.008, 0.032, 0.032]),
    }),
    center: Object.freeze([-0.024, 0.016, 0.024]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0xe89b24,
    eyelidHex: 0xf2f4f7,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.016, 0, 0.016]),
      max: Object.freeze([0.04, 0.032, 0.032]),
    }),
    center: Object.freeze([0.032, 0.016, 0.024]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0xe89b24,
    eyelidHex: 0xf2f4f7,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const motionProfile = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "beak_peck_spur",
  emergentActions: Object.freeze(["preen", "dust_bathe", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: "avian",
  bendSign: -1,
  wingBind: "folded",

  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.38,
  wingAsymmetry: 0.06,
  glideRatio: 0.36,
  wingLag: 0.52,
  breathHz: 0.48,
  breath: 0.004,
  sway: 0.045,
  counter: 0.065,
  curiosity: 0.24,
  tailLag: 0.34,
  crestLag: 0.16,
  windup: 0.40,
  strike: 0.18,
  recovery: 0.42,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'graze',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Perched avian foot pivots sit at y = 3 voxels (0.024m); toes rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  plumageSnow: 0xf7f8fa,
  plumagePearl: 0xeaeef2,
  plumageSilver: 0xd5dce3,
  plumageShade: 0xbac4cf,
  neckSheen: 0xf2e9ea,
  tailShaft: 0xcbd3dc,
  wingTipPearl: 0xdfe5ec,
  cerePale: 0xe8e2d8,
  beakHorn: 0x7a736c,
  beakTip: 0x383430,
  eyeDark: 0x161414,
  eyeAmber: 0xd97724,
  footCoral: 0xd16862,
  footShade: 0xa84c48,
  clawPale: 0xd6c7b8,
  bandCrimson: 0x9e1b24,
  capsuleGold: 0xdca532,
  capsuleHi: 0xf5cc62,
});

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump streamlined columbid dove body (-Z tapered rump to +Z proud chest).
const trunkProfile = axialProfile([
  [-16, 15.6, 2.8, 2.6],
  [-12, 16.0, 5.6, 5.0],
  [-6, 16.2, 7.8, 6.8],
  [1, 16.8, 8.4, 7.6],
  [7, 17.8, 7.6, 7.2],
  [12, 19.2, 5.6, 5.4],
  [15, 20.6, 3.8, 3.8],
]);

// Graceful upright dove neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [4, 18.0, 4.6, 4.4],
  [9, 19.8, 4.2, 4.2],
  [12, 22.4, 3.8, 3.8],
  [14, 25.0, 3.5, 3.5],
  [15, 27.2, 3.6, 3.6],
]);

// Rounded columbid head tapering smoothly into a slender beak (+Z).
const headProfile = axialProfile([
  [8, 26.2, 3.8, 3.8],
  [12, 27.2, 4.3, 4.2],
  [15, 27.6, 4.4, 4.2],
  [18, 27.0, 3.4, 3.2],
  [21, 26.2, 2.0, 1.8],
  [24, 25.8, 1.4, 1.4],
  [27, 25.5, 0.9, 1.0],
]);

function shadeDovePlumage(x, y, z, v, u) {
  const n = featherHash(x + 7, y + 17, z + 29);
  if (v > 0.50 && Math.abs(u) < 0.60) return PALETTE.plumageSnow;
  if (v < -0.52) return n > 0.50 ? PALETTE.plumageSilver : PALETTE.plumageShade;
  if (z >= 4 && v > -0.10 && n > 0.65) return PALETTE.neckSheen;
  return n > 0.52 ? PALETTE.plumageSnow : PALETTE.plumagePearl;
}

function shadeDoveNeck(x, y, z, v) {
  const n = featherHash(x + 3, y + 11, z + 19);
  if (y >= 21 && y <= 24 && n > 0.54) return PALETTE.neckSheen;
  if (v < -0.35) return PALETTE.plumageSilver;
  return n > 0.50 ? PALETTE.plumageSnow : PALETTE.plumagePearl;
}

function shadeDoveHead(x, y, z, v, u) {
  const n = featherHash(x + 5, y + 13, z + 23);
  // Pale waxy cere at the upper base of the beak
  if (z >= 19 && z <= 21 && v > 0.15) return PALETTE.cerePale;
  // Slender columbid beak
  if (z >= 20) {
    if (z >= 25) return PALETTE.beakTip;
    return PALETTE.beakHorn;
  }
  if (v > 0.45 && Math.abs(u) < 0.55) return PALETTE.plumageSnow;
  return n > 0.55 ? PALETTE.plumageSnow : PALETTE.plumagePearl;
}

function sculptFourFoldDoveWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, smooth snow-white shoulder curve)
  const shXLo = s < 0 ? -11 : 4;
  const shXHi = s < 0 ? -4 : 11;
  part(shoulder, 'torso', [s * 7, 18, 4], [shXLo, 13, -1], [shXHi, 23, 9], (draw) => {
    for (let z = 0; z <= 8; z++) {
      for (let y = 15; y <= 21; y++) {
        const arch = Math.max(0, 1.2 - Math.abs(y - 18) * 0.30);
        const xOut = s * Math.round(7.6 + arch);
        draw.point(xOut, y, z, y >= 20 ? PALETTE.plumageSnow : PALETTE.plumagePearl);
        draw.point(xOut - s, y, z, PALETTE.plumageSilver);
      }
    }
  });

  // 2. Wing Inner (layered snow-white coverts with delicate pearl-silver feather bar)
  const inXLo = s < 0 ? -12 : 5;
  const inXHi = s < 0 ? -5 : 12;
  part(inner, shoulder, [s * 8, 18, 0], [inXLo, 13, -9], [inXHi, 23, 2], (draw) => {
    for (let z = -8; z <= 1; z++) {
      for (let y = 15; y <= 21; y++) {
        const arch = Math.max(0, 1.3 - Math.abs(y - 18) * 0.28);
        const xOut = s * Math.round(7.8 + arch);
        let col = PALETTE.plumageSnow;
        if (z === -5 || z === -2) col = PALETTE.plumageSilver;
        else if (y <= 16) col = PALETTE.plumagePearl;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.plumageSilver);
      }
    }
  });

  // 3. Wing Wrist (sleek tapering secondary overlap hugging the flank)
  const wrXLo = s < 0 ? -10 : 4;
  const wrXHi = s < 0 ? -4 : 10;
  part(wrist, inner, [s * 7, 17, -8], [wrXLo, 13, -15], [wrXHi, 21, -6], (draw) => {
    for (let z = -14; z <= -7; z++) {
      const t = (-7 - z) / 7;
      const yMin = Math.round(14 + t * 2);
      const yMax = Math.round(20 - t * 1.4);
      const xOut = s * Math.round(7.5 - t * 1.8);
      for (let y = yMin; y <= yMax; y++) {
        draw.point(xOut, y, z, y === yMin ? PALETTE.plumageSilver : PALETTE.plumageSnow);
        draw.point(xOut - s, y, z, PALETTE.wingTipPearl);
      }
    }
  });

  // 4. Wing Tip (crossed tapering white primary flight feathers over the tail base)
  const tpXLo = s < 0 ? -8 : 2;
  const tpXHi = s < 0 ? -2 : 8;
  part(tip, wrist, [s * 5, 17, -14], [tpXLo, 14, -22], [tpXHi, 20, -12], (draw) => {
    draw.rod(
      [
        [s * 5.6, 17.2, -13.5, 1.6],
        [s * 4.2, 16.8, -17.2, 1.3],
        [s * 2.6, 16.4, -20.8, 0.9],
      ],
      PALETTE.wingTipPearl,
    );
  });
}

function sculptPerchedAvianFoot(draw, cx, cz) {
  // Ankle at y = 3 descending cleanly into three forward toes + rear hallux flat at y = 0
  draw.rod(
    [
      [cx, 3.6, cz, 1.1],
      [cx, 1.0, cz + 0.4, 1.1],
    ],
    PALETTE.footCoral,
  );
  // Three splayed forward toes resting flat at y = 0
  for (const [dxEnd, dzEnd] of [[-2, 4], [0, 5], [2, 4]]) {
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      const px = Math.round(cx + dxEnd * t);
      const pz = Math.round(cz + dzEnd * t);
      draw.point(px, 0, pz, k === 4 ? PALETTE.clawPale : PALETTE.footCoral);
    }
  }
  // Rear grasping hallux toe
  draw.point(cx, 0, cz - 1, PALETTE.footShade);
  draw.point(cx, 0, cz - 2, PALETTE.footCoral);
  draw.point(cx, 0, cz - 3, PALETTE.clawPale);
}

function _composeWingEulerXYZ(az1, ay, az2) {
  const c1 = Math.cos(az1 * 0.5), s1 = Math.sin(az1 * 0.5);
  const c2 = Math.cos(ay * 0.5), s2 = Math.sin(ay * 0.5);
  const c3 = Math.cos(az2 * 0.5), s3 = Math.sin(az2 * 0.5);
  const w12 = c1 * c2, x12 = -s1 * s2, y12 = c1 * s2, z12 = s1 * c2;
  const x = x12 * c3 + y12 * s3;
  const y = y12 * c3 - x12 * s3;
  const z = z12 * c3 + w12 * s3;
  const w = w12 * c3 - z12 * s3;
  const m11 = 1 - 2 * (y * y + z * z);
  const m12 = 2 * (x * y - z * w);
  const m13 = 2 * (x * z + y * w);
  const m22 = 1 - 2 * (x * x + z * z);
  const m23 = 2 * (y * z - x * w);
  const m33 = 1 - 2 * (x * x + y * y);
  const ey = Math.asin(Math.max(-1, Math.min(1, m13)));
  let ex, ez;
  if (Math.abs(m13) < 0.9999999) {
    ex = Math.atan2(-m23, m33);
    ez = Math.atan2(-m12, m11);
  } else {
    ex = Math.atan2(2 * (y * z + x * w), m22);
    ez = 0;
  }
  return { x: ex, y: ey, z: ez };
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyDoveMotion(joints, t, clip, params) {
  const byName = jointsMap(joints);
  if (!byName) return;
  const elapsed = Math.max(0, params?.actionElapsed ?? params?.attackElapsed ?? t);
  const isWalk = clip === 'walk' || clip === 'run' || clip === 'backstep';
  const isRun = clip === 'run';
  const isAir = clip === 'fly' || clip === 'fly_flap' || clip === 'fly_glide' || clip === 'takeoff' || clip === 'land' || clip === 'attack_wing_gust';
  const air =
    clip === 'takeoff'
      ? smoothstep(elapsed / 0.6)
      : clip === 'land'
        ? 1 - smoothstep(elapsed / 0.6)
        : clip === 'attack_wing_gust'
          ? Math.sin(Math.min(1, elapsed / 0.85) * Math.PI)
          : isAir
            ? 1
            : 0;
  const hz = isRun ? 2.5 : motionProfile.strideHz;
  const phase = elapsed * Math.PI * 2 * hz;
  const strut = isWalk ? (isRun ? 1.15 : 1.0) : 0;
  const isAttack = clip === 'attack' || clip === 'special';
  const flare = isAttack ? 0.34 * Math.sin(Math.min(1, (elapsed % 0.95) / 0.8) * Math.PI) : 0;
  const spreadAmt = Math.max(air, flare);
  const set = (name, rx, ry, rz) => {
    const j = byName[name];
    if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  if (isWalk) {
    const step = Math.sin(phase);
    const liftL = Math.max(0, -step);
    const liftR = Math.max(0, step);
    const pelvis = byName.pelvis;
    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y + 0.006 * Math.abs(step) * strut;
      pelvis.rotation.z = 0.06 * step * strut;
      pelvis.rotation.y = -0.07 * step * strut;
      commitJoint(pelvis);
    }
    set('leg_L_upper', 0.44 * step * strut - 0.16 * liftL, 0, 0);
    set('leg_L_lower', 0.36 * liftL * strut, 0, 0);
    set('foot_L', -0.24 * step * strut - 0.1 * liftL, 0, 0);
    set('leg_R_upper', -0.44 * step * strut - 0.16 * liftR, 0, 0);
    set('leg_R_lower', 0.36 * liftR * strut, 0, 0);
    set('foot_R', 0.24 * step * strut - 0.1 * liftR, 0, 0);
    // Signature columbid head-bob when walking
    set('neck_0', 0.18 * Math.sin(phase * 2) * strut, null, null);
    set('neck_1', -0.16 * Math.sin(phase * 2) * strut, null, null);
    set('tail_0', -0.05 * Math.abs(step), 0.1 * step * strut, null);
  }
  const flap =
    clip === 'fly_glide'
      ? 0.06 * Math.sin(elapsed * 2.4)
      : air > 0.01
        ? 0.62 * Math.sin(elapsed * 12.0)
        : 0.025 * Math.sin(phase);
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const sh = byName[`wing_${tag}_shoulder`];
    if (sh) {
      if (clip === 'preen' && tag === 'L') {
        const preenWave = 0.5 + 0.5 * Math.sin(elapsed * 4.2);
        sh.rotation.x = 0.14 * preenWave;
        sh.rotation.y = s * (0.28 + 0.12 * preenWave);
        sh.rotation.z = s * (-0.36 - 0.18 * preenWave);
      } else if (spreadAmt <= 0.01) {
        sh.rotation.x = 0.02 * Math.sin(phase) * strut;
        sh.rotation.y = 0;
        sh.rotation.z = s * (-0.02 + 0.025 * flap);
      } else {
        const _we = _composeWingEulerXYZ(s * (0.16 * air + flap * spreadAmt), -s * 1.4 * spreadAmt, s * 1.44 * air);
        sh.rotation.x = _we.x;
        sh.rotation.y = _we.y;
        sh.rotation.z = _we.z;
      }
      commitJoint(sh);
    }
    set(`wing_${tag}_inner`, 0, 0, clip === 'preen' && tag === 'L' ? s * (0.32 + 0.14 * Math.sin(elapsed * 4.2)) : spreadAmt > 0.01 ? s * 0.22 * flap * air : 0);
    set(`wing_${tag}_wrist`, 0, 0, spreadAmt > 0.01 ? s * 0.16 * flap * air : 0);
    set(`wing_${tag}_tip`, 0, 0, spreadAmt > 0.01 ? s * 0.12 * flap * air : 0);
  }
  const jaw = byName.jaw;
  if (jaw && jaw.rotation.x > 0.22) {
    jaw.rotation.x = 0.22;
    commitJoint(jaw);
  }
}

function wrapDoveHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateDove(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyDoveMotion(handle.joints, t, clip, params);
    return out;
  };
  handle.bindMotion = function bindDoveMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateDove(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyDoveMotion(driver.handle?.joints, t, clip, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 26, 16];

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: { back: 17, tip: 23, throat: 0x5c363e, palate: 0x8f4d57, tongue: 0xc97b84 },
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions,
    limits: {
      jaw: { rx: [0, 0.22] },
      wing_L_shoulder: { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] },
      wing_R_shoulder: { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] },
    },
  });

  {
    const _lutOrigBone = model.bone.bind(model);
    const _lutPrimary = (bn) => {
      if (bn.startsWith('foot_') || bn.endsWith('_lower')) return 'scale';
      return 'feather';
    };
    const _lutHex = Object.freeze({
      0xf7f8fa: 'feather',
      0xeaeef2: 'feather',
      0xd5dce3: 'feather',
      0xbac4cf: 'feather',
      0xf2e9ea: 'feather',
      0xcbd3dc: 'feather',
      0xdfe5ec: 'feather',
      0xe8e2d8: 'skin_living',
      0x7a736c: 'plaster',
      0x383430: 'plaster',
      0xd6c7b8: 'plaster',
      0xd16862: 'scale',
      0xa84c48: 'scale',
      0x9e1b24: 'fabric',
      0xdca532: 'brass',
      0xf5cc62: 'brass',
      0x5c363e: 'skin_living',
      0x8f4d57: 'skin_living',
      0xc97b84: 'skin_living',
    });
    const _lutResolve = (bn, rgb, x, y, z, dims, p) => {
      if (bn === 'jaw' && (rgb === 0xf7f8fa || rgb === 0xeaeef2 || rgb === 0xd5dce3 || rgb === 0xbac4cf)) return 'feather';
      if (bn === 'jaw' && (rgb === 0x7a736c || rgb === 0x383430)) return 'plaster';
      return _lutHex[rgb] || p;
    };
    model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _lutOrigBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _lutOrigBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _lutPrimary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let y = 0; y < dy; y++) {
            for (let z = 0; z < dz; z++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * dx * dz;
                const val = cells[idx];
                if (!val) continue;
                const curSlot = val >>> 24;
                if (!curSlot) continue;
                const curKey = g.materialKeys[curSlot - 1];
                if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
                const rgb = val & 0xFFFFFF;
                const mk = _lutResolve(boneName, rgb, x, y, z, dims, curKey || _p);
                if (mk && mk !== curKey) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }
  const _origBone = model.bone.bind(model);
  model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      const lx0 = pivot[0] - origin[0];
      const ly0 = pivot[1] - origin[1];
      const lz0 = pivot[2] - origin[2];
      const stampSem = (wx, wy, wz, col, mat) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, col, mat);
        }
      };
      const clearSem = (wx, wy, wz) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.clear(gx, gy, gz);
        }
      };
      if (boneName === 'jaw') {
        for (let z = 16; z <= 18; z++) {
          for (let x = -2; x <= 2; x++) {
            for (let y = 24; y <= 26; y++) stampSem(x, y, z, PALETTE.plumagePearl, 1);
          }
        }
        for (let z = 19; z <= 20; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax <= 1 ? 24 : 26;
            for (let y = yTop + 1; y <= 27; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, 23, z, PALETTE.plumagePearl, 1);
              stampSem(0, 24, z, 0xc97b84, 1);
            } else if (ax === 1) {
              stampSem(x, 23, z, PALETTE.plumagePearl, 1);
              stampSem(x, 24, z, PALETTE.plumagePearl, 1);
            } else {
              stampSem(x, 24, z, PALETTE.plumagePearl, 1);
              stampSem(x, 25, z, PALETTE.plumagePearl, 1);
              stampSem(x, 26, z, PALETTE.plumagePearl, 1);
            }
          }
        }
        for (const sx of [-1, 1]) {
          stampSem(sx, 24, 21, PALETTE.plumagePearl, 1);
          stampSem(sx, 25, 21, PALETTE.beakHorn, 1);
        }
        return;
      }
      // Option B recessed dove eyes seated 1v inward at |x| = 3 with flush snow-white skull rim (zero proud goggles)
      for (const s of [-1, 1]) {
        for (let oy = 0; oy <= 1; oy++) {
          for (let oz = 0; oz <= 1; oz++) {
            clearSem(s * 5, 28 + oy, 16 + oz);
            clearSem(s * 4, 28 + oy, 16 + oz);
            stampSem(s * 2, 28 + oy, 16 + oz, 0x111014, 1);
            const isPupil = oy === 0 && oz === 1;
            stampSem(s * 3, 28 + oy, 16 + oz, isPupil ? 0x161210 : 0xe89b24, 'eye_cornea');
          }
          stampSem(s * 3, 28 + oy, 15, PALETTE.plumageSnow, 1);
        }
        for (let oz = 0; oz <= 1; oz++) {
          clearSem(s * 5, 30, 16 + oz);
          clearSem(s * 5, 27, 16 + oz);
          stampSem(s * 3, 30, 16 + oz, PALETTE.plumageSnow, 'eyelid_skin');
          stampSem(s * 4, 30, 16 + oz, PALETTE.plumageSnow, 'eyelid_skin');
          stampSem(s * 3, 27, 16 + oz, PALETTE.plumagePearl, 'eyelid_skin');
          stampSem(s * 4, 27, 16 + oz, PALETTE.plumagePearl, 'eyelid_skin');
        }
      }
      // Strictly enclosed interior throat bulkhead (z = 16..17) + interior-only vaulted palate (z = 19..20)
      for (let z = 16; z <= 17; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 24; y <= 28; y++) stampSem(x, y, z, 0x5c363e, 1);
          stampSem(x, 23, z, PALETTE.plumagePearl, 1);
          stampSem(x, 29, z, PALETTE.plumageSnow, 1);
        }
        for (const sx of [-3, 3]) {
          for (let y = 24; y <= 27; y++) stampSem(sx, y, z, PALETTE.plumagePearl, 1);
        }
      }
      for (let z = 19; z <= 20; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax <= 1 ? 27 : 25;
          for (let y = 22; y < yRoof; y++) clearSem(x, y, z);
          stampSem(x, yRoof, z, ax === 0 ? 0x8f4d57 : (ax === 1 ? PALETTE.cerePale : PALETTE.plumagePearl), 1);
        }
        stampSem(0, 28, z, PALETTE.plumageSnow, 1);
      }
      for (let z = 20; z <= 23; z++) clearSem(0, 25, z);
    });
  };

  const part = sculptor(model);

  // 1. Streamlined Rear Body / Pelvis
  part('pelvis', 'root', [0, 16, -6], [-10, 9, -18], [10, 25, 8], (draw) => {
    draw.loft(trunkProfile, -16, 2, shadeDovePlumage);
    const [cy0, rx0, ry0] = trunkProfile(2);
    const capLen = 4;
    draw.loft((z) => {
      const t = Math.max(0, Math.min(1, (z - 2) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
      return [cy0, rx0 * k, ry0 * k];
    }, 3, 2 + capLen, shadeDovePlumage);
  });

  // 2. Proud Rounded Dove Torso & Chest
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.26, 2);
  part('torso', 'pelvis', [0, 17, -2], [-10, 9, -9], [10, 26, 17], (draw) => {
    draw.loft(trunkProfile, -2, 15, shadeDovePlumage);
    torsoPlug.draw(draw.loft, PALETTE.plumageSilver);
  });

  // 3. Broad Fanned Snow-White Tail Feathers (`tail_0`)
  part('tail_0', 'pelvis', [0, 16, -15], [-9, 11, -29], [9, 20, -13], (draw) => {
    for (let z = -27; z <= -14; z++) {
      const t = (-14 - z) / 13;
      const halfW = Math.round(2.4 + t * 5.2);
      const yMid = Math.round(15.6 - t * 2.2);
      for (let x = -halfW; x <= halfW; x++) {
        const isShaft = Math.abs(x) % 2 === 0;
        const col = isShaft ? PALETTE.plumageSnow : PALETTE.tailShaft;
        draw.point(x, yMid, z, col);
        if (Math.abs(x) < halfW) {
          draw.point(x, yMid + 1, z, PALETTE.plumageSnow);
        }
      }
    }
  });

  // 4. Lower Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 10, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 20, 10], [-6, 15, 5], [6, 26, 16], (draw) => {
    draw.loft(neckProfile, 8, 13, shadeDoveNeck);
    neck0Plug.draw(draw.loft, PALETTE.plumageSilver);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 13, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 24, 13], [-5, 20, 9], [5, 30, 18], (draw) => {
    draw.loft(neckProfile, 12, 15, shadeDoveNeck);
    neck1Plug.draw(draw.loft, PALETTE.plumagePearl);
  });

  // 6. Rounded Dove Head + Slender Tapered Keratin Upper Beak + Glossy Amber-Rimmed Eyes
  const headPlug = loftSocketPlug(headProfile, 14, -1, 0.40, 2);
  part('head', 'neck_1', [0, 27, 14], [-6, 22, 9], [6, 33, 29], (draw) => {
    draw.loft(headProfile, 11, 20, shadeDoveHead);
    headPlug.draw(draw.loft, PALETTE.plumagePearl);
    // Delicate pale-ivory waxy cere atop beak base
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 27, 19, PALETTE.cerePale);
      draw.point(x, 27, 20, PALETTE.cerePale);
    }
    // Sharp tapered slate-horn upper dove beak (z = 20..27)
    for (let z = 20; z <= 27; z++) {
      const halfW = z <= 22 ? 1 : 0;
      const col = z >= 25 ? PALETTE.beakTip : PALETTE.beakHorn;
      for (let x = -halfW; x <= halfW; x++) {
        draw.point(x, 26, z, col);
        if (z <= 23 && x === 0) draw.point(x, 27, z, z === 20 ? PALETTE.cerePale : col);
      }
    }
    draw.point(0, 25, 27, PALETTE.beakTip);
  });

  // 7. Articulated Slim Lower Keratin Beak (`jaw`) with tucked interior hinge core (zero pink)
  part('jaw', 'head', hinge, [-3, 23, 16], [3, 27, 28], (draw) => {
    // Tucked interior hinge core (strictly inside chin so LOD1 stays populated)
    for (let z = 19; z <= 21; z++) {
      for (let y = 24; y <= 25; y++) {
        for (let x = -1; x <= 1; x++) {
          draw.point(x, y, z, z === 19 ? PALETTE.plumagePearl : PALETTE.beakHorn);
        }
      }
    }
    // Slender tapered lower mandible
    for (let z = 22; z <= 26; z++) {
      const col = z >= 25 ? PALETTE.beakTip : PALETTE.beakHorn;
      draw.point(0, 25, z, col);
      if (z <= 23) {
        draw.point(-1, 25, z, col);
        draw.point(1, 25, z, col);
      }
    }
  });

  // 8-15. Mandatory 4-Segment Folded Wings on Left and Right Sides
  sculptFourFoldDoveWing(part, -1);
  sculptFourFoldDoveWing(part, 1);

  // 16-21. Perched Avian Legs & Feet with Royal Gold/Crimson Message Capsule on Right Tarsus
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 3;
    const hipZ = -1;
    const kneeZ = -3;
    const footZ = 0;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    part(upperName, 'pelvis', [cx, 12, hipZ], [cx - 3, 7, kneeZ - 2], [cx + 3, 15, hipZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 13.4, hipZ, 2.2],
          [cx, 10.6, hipZ - 1.0, 1.7],
          [cx, 8.4, kneeZ, 1.3],
        ],
        PALETTE.plumagePearl,
      );
    });

    // Lower coral tarsus slopes forward cleanly above ankle y >= 4; right leg carries royal message capsule
    part(lowerName, upperName, [cx, 8, kneeZ], [cx - 3, 4, kneeZ - 2], [cx + 3, 10, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 8.6, kneeZ, 1.1],
          [cx, 6.4, (kneeZ + footZ) * 0.5, 1.0],
          [cx, 4.6, footZ - 0.5, 1.0],
        ],
        PALETTE.footCoral,
      );
      if (tag === 'R') {
        // Subtle crimson strap band + miniature polished gold message capsule on outer right tarsus
        draw.point(cx, 6, -1, PALETTE.bandCrimson);
        draw.point(cx, 7, -2, PALETTE.bandCrimson);
        draw.point(cx + 1, 6, -1, PALETTE.capsuleGold);
        draw.point(cx + 1, 7, -1, PALETTE.capsuleHi);
        draw.point(cx + 1, 5, -1, PALETTE.capsuleGold);
        draw.point(cx + 1, 6, -2, PALETTE.bandCrimson);
      }
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 3, 0, footZ - 4], [cx + 3, 5, footZ + 6], (draw) => {
      sculptPerchedAvianFoot(draw, cx, footZ);
    });
  }

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return wrapDoveHandle(handle);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.11, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.11, y: 0.28, z: 0.24 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.12,
  height: 0.28,
  center: Object.freeze({ x: 0, y: 0.14, z: 0 }),
});

function _w8aOrig_createInstance() {
  return new TameablePetArchetypeBase({
    id: ITEM_ID,
    name: '白羽皇家传书鸽',
    nameEn: 'Royal Homing Dove',
    lore: '晨星王室驿馆与钟楼驯育的雪白传书鸽，层叠珠白羽翼优雅收拢，扇形尾羽轻盈灵动，右足系着深红细带与精致鎏金密信匣，擅长长途传讯与营地守夜警戒。',
    icon: `icon_${ITEM_ID}`,
    tags: ['pet', 'avian', 'dove', 'homing_dove', 'royal', 'night_camp_bark_watch'],
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.36,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'arboreal_avian',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.pets.${ITEM_ID}.name`,
  i18nLoreKey: `pack.pets.${ITEM_ID}.lore`,
  name: '白羽皇家传书鸽',
  nameEn: 'Royal Homing Dove',
  lore: '晨星王室驿馆与钟楼驯育的雪白传书鸽，层叠珠白羽翼优雅收拢，扇形尾羽轻盈灵动，右足系着深红细带与精致鎏金密信匣，擅长长途传讯与营地守夜警戒。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'avian',
    'dove',
    'homing_dove',
    'royal',
    'night_camp_bark_watch',
    'perch_glide_hop',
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
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.36,
    withersHeightM: 0.26,
    shoulderHeightM: 0.26,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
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
