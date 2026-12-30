/**
 * @file src/content/packs/pets/b6_p2_steppe_redtail_falcon.js
 * Session 5 Phase 2 - Wave P2F16 Seat neon03:
 * `c2_pet_steppe_redtail_falcon` (packId: `pack_c2_pets_companions`)
 * 红尾小猎隼 / Steppe Red-Tailed Falcon.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Agile steppe companion falcon lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` from the tail base through the proud streaked
 *   cream breast, dark chestnut mantle, compact raptor neck, flat-crowned skull
 *   with overhanging supraorbital brow ridges, piercing amber eyes, dark malar
 *   stripes, yellow cere, and sharply hooked raptor beak.
 * - Strict 4-segment folding pointed falcon wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   and a layered rufous-red fanned tail (`tail`) with dark subterminal band.
 * - Articulated hooked raptor beak carved via `oralSculpt` with hinged `jaw`
 *   (`oral: mouth.meta`).
 * - Feathered raptor thighs, golden scaled tarsi fitted with tanned leather
 *   falconry jesses and tiny brass bells, and grasping curved black talons
 *   (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`) strictly grounded at
 *   `y = 0` (`groundOffsetY = 0`) with bipedal `motionFit` (`preset: 'avian'`,
 *   L/R contacts + `muzzle` beak anchor).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { commitJoint } from '../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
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
        -0.04,
        0.008,
        0.024
      ],
      "max": [
        -0.032,
        0.024,
        0.04
      ]
    },
    "center": [
      -0.036,
      0.016,
      0.032
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f2a624",
    "eyelidHex": "#6b4c35",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04,
        0.008,
        0.024
      ],
      "max": [
        0.048,
        0.024,
        0.04
      ]
    },
    "center": [
      0.044,
      0.016,
      0.032
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f2a624",
    "eyelidHex": "#6b4c35",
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


export const ASSET_ID = 'c2_pet_steppe_redtail_falcon';
export const PACK_ID = 'pack_c2_pets_companions';
const VOXEL_SIZE = 0.008; // 8mm per voxel (~0.38m tall perched, ~0.88m unfolded wingspan)

/* ============================================================================
 * 1. Coherent Steppe Red-Tailed Falcon Plumage & Falconry Palettes
 * ========================================================================== */

const FEATHER_BROWN = paint('fur', 0x563926);
const FEATHER_DARK = paint('fur', 0x2c201a);
const FEATHER_TAWNY = paint('fur', 0x8e5c36);
const FEATHER_RUFOUS = paint('fur', 0xb83c1c);
const FEATHER_RUFOUS_BRIGHT = paint('fur', 0xd14c26);
const FEATHER_CREAM = paint('fur', 0xece0c8);
const FEATHER_STREAK = paint('fur', 0x6b462c);
const BEAK_SLATE = paint('ashlar', 0x2a2d34);
const CERE_YELLOW = paint('fur', 0xe8b82e);
const LEG_YELLOW = paint('ashlar', 0xe2ad2c);
const LEATHER_JESS = paint('fur', 0x64361c);
const BRASS_BELL = 0xf0c244;
const TALON_BLACK = paint('ashlar', 0x161518);
const EYE_AMBER = 0xf2a418;
const EYE_PUPIL = 0x141210;

/* ============================================================================
 * 2. Raptor Avian Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.048, 0, 0.024]),
      max: Object.freeze([-0.024, 0.032, 0.04]),
    }),
    center: Object.freeze([-0.04, 0.016, 0.032]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0xf2a624,
    eyelidHex: 0x6b4c35,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.032, 0, 0.024]),
      max: Object.freeze([0.056, 0.032, 0.04]),
    }),
    center: Object.freeze([0.048, 0.016, 0.032]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0xf2a624,
    eyelidHex: 0x6b4c35,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "raptor_talon_dive",
  emergentActions: Object.freeze(["preen", "sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: "avian",
  bendSign: -1,
  wingBind: "spread",

  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.52,
  sway: 0.036,
  lateral: 0.016,
  counter: 0.056,
  tailLag: 0.36,
  crestLag: 0.22,
  breathHz: 0.62,
  breath: 0.012,
  curiosity: 0.36,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.32,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'dive',
  'bank',
  'land',
  'prowl',
  'attack_bite',
  'attack_wing_gust',
  'attack_pounce',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Grasping talon feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.008 = -0.016m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((11 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Proud Raptor Axial Profile (Tail Base -> Breast -> Hooked Beak)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-18, 17.5, 4.0, 3.6],
  [-11, 21.5, 7.6, 6.8],
  [-2, 26.0, 9.2, 8.6],
  [6, 30.5, 8.6, 8.2],
  [11, 36.5, 5.4, 5.4],
  [14, 42.5, 5.6, 5.2],
  [18, 43.2, 4.2, 3.8],
  [21, 42.4, 2.2, 2.4],
  [24, 40.2, 1.0, 1.2],
]);

const MOUTH_LIP = (z) => 41.4 - Math.max(0, (z - 17) * 0.22);

function shadeFalconPlumage(x, y, z, v, u) {
  // Hooked dark slate raptor beak & golden-yellow cere
  if (z >= 20) return BEAK_SLATE(x, y, z);
  if (z >= 18 && v > -0.1) return CERE_YELLOW(x, y, z);

  // Head markings: dark cap, pale cheeks, iconic dark malar falcon mustache
  if (z >= 12 && y >= 37) {
    if (v > 0.28) return FEATHER_DARK(x, y, z);
    if (Math.abs(u) > 0.58 && z >= 14 && z <= 17 && v < 0.05) return FEATHER_DARK(x, y, z);
    if (v < -0.05) return FEATHER_CREAM(x, y, z);
    return FEATHER_BROWN(x, y, z);
  }

  // Streaked cream raptor breast & belly with dark brown teardrop chest streaks
  if (v < -0.1) {
    const streak = Math.sin(x * 1.45) * Math.cos(z * 0.65);
    if (streak > 0.58 && z >= -4 && z <= 8) return FEATHER_STREAK(x, y, z);
    return FEATHER_CREAM(x, y, z);
  }
  // Layered chocolate-brown & tawny barred raptor mantle
  const bar = Math.sin(z * 0.72 + Math.abs(x) * 0.3);
  if (v > 0.35 && bar > 0.35) return FEATHER_DARK(x, y, z);
  if (bar < -0.45) return FEATHER_TAWNY(x, y, z);
  return FEATHER_BROWN(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tube Feathers, Swept 4-Segment Raptor Wings, Talons)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Steppe Red-Tailed Falcon Rig Builder (Lazy)
 * ========================================================================== */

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

function applyFalconMotion(joints, t, clip, params) {
  const byName = jointsMap(joints);
  if (!byName) return;
  const elapsed = Math.max(0, params?.actionElapsed ?? params?.attackElapsed ?? t);
  const isWalk = clip === 'walk' || clip === 'run' || clip === 'prowl';
  const isRun = clip === 'run';
  const isDive = clip === 'dive' || clip === 'attack_pounce';
  const isAir =
    clip === 'fly' ||
    clip === 'fly_flap' ||
    clip === 'fly_glide' ||
    clip === 'takeoff' ||
    clip === 'land' ||
    clip === 'bank' ||
    clip === 'attack_wing_gust';
  const air =
    clip === 'takeoff'
      ? smoothstep(elapsed / 0.6)
      : clip === 'land'
        ? 1 - smoothstep(elapsed / 0.6)
        : clip === 'attack_wing_gust'
          ? Math.sin(Math.min(1, elapsed / 0.85) * Math.PI)
          : isAir
            ? 1
            : isDive
              ? 0.65
              : 0;
  const hz = isRun ? 2.35 : MOTION_PROFILE.strideHz;
  const phase = elapsed * Math.PI * 2 * hz;
  const strut = isWalk ? (isRun ? 1.15 : 1.0) : 0;
  const isAttack = clip === 'attack' || clip === 'attack_bite' || clip === 'special' || clip === 'roar';
  const strikeWave = isAttack ? Math.sin(Math.min(1, (elapsed % 0.88) / 0.72) * Math.PI) : 0;
  const spreadAmt = Math.max(air, 0.55 * strikeWave);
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
    const torso = byName.torso;
    if (torso) {
      torso.position.y = torso.pivotLocal.y + 0.008 * Math.abs(step) * strut;
      torso.rotation.x = 0.08 * strut + 0.05 * Math.cos(phase * 2);
      torso.rotation.z = 0.08 * step * strut;
      torso.rotation.y = -0.07 * step * strut;
      commitJoint(torso);
    }
    set('leg_L_upper', 0.44 * step * strut - 0.16 * liftL, 0, 0);
    set('leg_L_lower', 0.36 * liftL * strut, 0, 0);
    set('foot_L', -0.24 * step * strut - 0.1 * liftL, 0, 0);
    set('leg_R_upper', -0.44 * step * strut - 0.16 * liftR, 0, 0);
    set('leg_R_lower', 0.36 * liftR * strut, 0, 0);
    set('foot_R', 0.24 * step * strut - 0.1 * liftR, 0, 0);
    set('neck', 0.08 * Math.cos(phase * 2) * strut, null, -0.04 * step * strut);
    set('head', -0.06 * Math.cos(phase * 2) * strut, 0.14 * Math.sin(elapsed * 2.1), null);
    set('tail', -0.08 * Math.abs(step), 0.12 * step * strut, null);
  }
  if (isDive) {
    const stoop = 0.5 + 0.5 * Math.sin(elapsed * 2.6 - 0.5);
    const torso = byName.torso;
    if (torso) {
      torso.position.y = torso.pivotLocal.y + 0.052 + 0.018 * stoop;
      torso.rotation.x = 0.86 + 0.16 * stoop;
      torso.rotation.z = 0.06 * Math.sin(elapsed * 4.2);
      torso.rotation.y = 0;
      commitJoint(torso);
    }
    set('neck', 0.22 + 0.08 * stoop, 0, 0);
    set('head', -0.20, 0, 0);
    set('tail', -0.34 - 0.10 * stoop, 0, 0);
    for (const tag of ['L', 'R']) {
      set(`leg_${tag}_upper`, 0.82 + 0.12 * stoop, 0, 0);
      set(`leg_${tag}_lower`, 0.52, 0, 0);
      set(`foot_${tag}`, 0.34, 0, 0);
    }
  } else if (isAir) {
    const torso = byName.torso;
    if (torso) {
      const lift = clip === 'takeoff' ? 0.038 * air : 0.044;
      torso.position.y = torso.pivotLocal.y + lift;
      if (clip === 'bank') torso.rotation.z = 0.34 * Math.sin(elapsed * 1.8);
      commitJoint(torso);
    }
    for (const tag of ['L', 'R']) {
      set(`leg_${tag}_upper`, 0.48 * air, 0, 0);
      set(`leg_${tag}_lower`, 0.36 * air, 0, 0);
      set(`foot_${tag}`, 0.18 * air, 0, 0);
    }
  }
  const flap =
    clip === 'fly_glide' || clip === 'bank'
      ? 0.06 * Math.sin(elapsed * 2.0)
      : isDive
        ? -0.32
        : air > 0.01
          ? 0.6 * Math.sin(elapsed * 10.8)
          : 0.03 * Math.sin(phase);
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const sh = byName[`wing_${tag}_shoulder`];
    if (sh) {
      if (clip === 'preen' && tag === 'L') {
        const preenWave = 0.5 + 0.5 * Math.sin(elapsed * 4.2);
        sh.rotation.x = 0.14 * preenWave;
        sh.rotation.y = s * (0.28 + 0.12 * preenWave);
        sh.rotation.z = s * (-0.36 - 0.18 * preenWave);
      } else if (isDive) {
        // Dramatic peregrine-style swept delta wing tuck for high-speed stoop
        const tremble = 0.04 * Math.sin(elapsed * 14.0);
        const _we = _composeWingEulerXYZ(s * (0.36 + tremble), -s * 1.48, s * 0.62);
        sh.rotation.x = _we.x;
        sh.rotation.y = _we.y;
        sh.rotation.z = _we.z;
      } else if (spreadAmt <= 0.01) {
        sh.rotation.x = 0.02 * Math.sin(phase) * strut;
        sh.rotation.y = 0;
        sh.rotation.z = s * (-0.02 + 0.025 * flap);
      } else {
        const sweep = 1.38;
        const _we = _composeWingEulerXYZ(s * (0.18 * air + flap * spreadAmt), -s * sweep * spreadAmt, s * 1.4 * Math.min(1, spreadAmt * 1.1));
        sh.rotation.x = _we.x;
        sh.rotation.y = _we.y;
        sh.rotation.z = _we.z;
      }
      commitJoint(sh);
    }
    set(`wing_${tag}_inner`, 0, isDive ? -s * 0.28 : 0, clip === 'preen' && tag === 'L' ? s * (0.32 + 0.14 * Math.sin(elapsed * 4.2)) : isDive ? s * 0.34 : spreadAmt > 0.01 ? s * 0.22 * flap * air : 0);
    set(`wing_${tag}_wrist`, 0, isDive ? -s * 0.24 : 0, isDive ? s * 0.26 : spreadAmt > 0.01 ? s * 0.16 * flap * air : 0);
    set(`wing_${tag}_tip`, 0, 0, isDive ? s * 0.18 : spreadAmt > 0.01 ? s * 0.12 * flap * air : 0);
  }
  if (isAttack) {
    set('jaw', 0.24 * strikeWave, 0, 0);
    set('tail', -0.18 * strikeWave, null, null);
  } else {
    const jaw = byName.jaw;
    if (jaw && jaw.rotation.x > 0.24) {
      jaw.rotation.x = 0.24;
      commitJoint(jaw);
    }
  }
}

function wrapFalconHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateFalcon(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyFalconMotion(handle.joints, t, clip, params);
    return out;
  };
  handle.bindMotion = function bindFalconMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateFalcon(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyFalconMotion(driver.handle?.joints, t, clip, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w7b_orig_build(ctx = {}) {
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 9, 1, 0.24, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 9, -1, 0.24, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 13, 1, 0.24, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 13, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -15, 1, 0.24, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    oral: { back: 16, tip: 22, throat: 0x5c363e, palate: 0x8f4d57, tongue: 0xc97b84 },
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    limits: {
      jaw: { rx: [0, 0.24] },
      wing_L_shoulder: { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] },
      wing_R_shoulder: { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] },
    },
  });

  {
    const _lutOrigBone = builder.bone.bind(builder);
    const _lutPrimary = (bn) => {
      if (bn.startsWith('foot_') || bn.endsWith('_lower')) return 'scale';
      return 'feather';
    };
    const _lutHex = Object.freeze({
      0x563926: 'feather',
      0x2c201a: 'feather',
      0x8e5c36: 'feather',
      0xb83c1c: 'feather',
      0xd14c26: 'feather',
      0xece0c8: 'feather',
      0x6b462c: 'feather',
      0x2a2d34: 'plaster',
      0x161518: 'plaster',
      0xe8b82e: 'skin_living',
      0xe2ad2c: 'scale',
      0x64361c: 'fur',
      0xf0c244: 'brass',
      0x5c363e: 'skin_living',
      0x8f4d57: 'skin_living',
      0xc97b84: 'skin_living',
    });
    const _lutResolve = (bn, rgb, x, y, z, dims, p) => {
      if (bn === 'jaw' && (rgb === 0xece0c8 || rgb === 0x563926 || rgb === 0x2c201a || rgb === 0x8e5c36 || rgb === 0x6b462c)) return 'feather';
      return _lutHex[rgb] || p;
    };
    builder.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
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
  const _origBone = builder.bone.bind(builder);
  builder.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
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
        for (let z = 15; z <= 17; z++) {
          for (let x = -2; x <= 2; x++) {
            for (let y = 39; y <= 41; y++) stampSem(x, y, z, FEATHER_CREAM(x, y, z), 1);
          }
        }
        for (let z = 18; z <= 19; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax <= 1 ? 39 : 41;
            for (let y = yTop + 1; y <= 42; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, 38, z, FEATHER_CREAM(0, 38, z), 1);
              stampSem(0, 39, z, 0xc97b84, 1);
            } else if (ax === 1) {
              stampSem(x, 38, z, FEATHER_CREAM(x, 38, z), 1);
              stampSem(x, 39, z, FEATHER_CREAM(x, 39, z), 1);
            } else {
              stampSem(x, 39, z, FEATHER_CREAM(x, 39, z), 1);
              stampSem(x, 40, z, FEATHER_CREAM(x, 40, z), 1);
              stampSem(x, 41, z, FEATHER_CREAM(x, 41, z), 1);
            }
          }
        }
        for (const sx of [-1, 1]) {
          stampSem(sx, 39, 20, FEATHER_CREAM(sx, 39, 20), 1);
          stampSem(sx, 40, 20, BEAK_SLATE(sx, 40, 20), 1);
        }
        return;
      }
      // Option B recessed eye socket cavity + solid dark backing
      for (const _es of [-1, 1]) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            for (let _ox = 0; _ox <= 1; _ox++) clearSem(_es * (5 + _ox), 43 + _oy, 16 + _oz);
            stampSem(_es * 4, 43 + _oy, 16 + _oz, 0x111014, 1);
          }
          stampSem(_es * 5, 43 + _oy, 15, 0x111014, 1);
        }
      }
      // Strictly enclosed interior throat bulkhead (z = 15..16) + interior-only vaulted palate (z = 18..19)
      for (let z = 15; z <= 16; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 39; y <= 43; y++) stampSem(x, y, z, 0x5c363e, 1);
          stampSem(x, 38, z, FEATHER_CREAM(x, 38, z), 1);
        }
        for (const sx of [-3, 3]) {
          for (let y = 39; y <= 43; y++) stampSem(sx, y, z, FEATHER_BROWN(sx, y, z), 1);
        }
      }
      for (let z = 18; z <= 19; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax <= 1 ? 42 : 40;
          for (let y = 36; y < yRoof; y++) clearSem(x, y, z);
          stampSem(x, yRoof, z, ax === 0 ? 0x8f4d57 : (ax === 1 ? CERE_YELLOW(x, yRoof, z) : FEATHER_CREAM(x, yRoof, z)), 1);
        }
        stampSem(0, 43, z, CERE_YELLOW(0, 43, z), 1);
      }
      for (let z = 19; z <= 22; z++) clearSem(0, 39, z);
      for (const s of [-1, 1]) {
        const ex = s * 5;
        for (let oy = 0; oy <= 1; oy++) {
          for (let oz = 0; oz <= 1; oz++) {
            const isPupil = oy === 0 && oz === 1;
            stampSem(ex, 43 + oy, 16 + oz, isPupil ? 0x14100c : 0xf2a624, 'eye_cornea');
          }
        }
        for (let ox = -1; ox <= 1; ox++) {
          for (let oz = 0; oz <= 1; oz++) {
            stampSem(ex + ox, 43 + 2, 16 + oz, 0x6b4c35, 'eyelid_skin');
            stampSem(ex + ox, 43 - 1, 16 + oz, 0x6b4c35, 'eyelid_skin');
          }
        }
      }
    });
  };


  const add = sculptor(builder);

  // 1. Torso: Proud Streaked Cream Raptor Breast & Dark Brown Mantle
  add('torso', 'root', [0, 26, -2], [-11, 14, -19], [11, 37, 14], ({ loft }) => {
    loft(BODY_PROFILE, -16, 9, shadeFalconPlumage);
    torsoToNeckPlug.draw(loft, FEATHER_BROWN);
  });

  // 2. Neck: Compact Muscular Raptor Neck
  add('neck', 'torso', [0, 33, 9], [-7, 26, 4], [7, 45, 17], ({ point, loft }) => {
    loft(BODY_PROFILE, 9, 13, shadeFalconPlumage);
    neckToTorsoPlug.draw(loft, FEATHER_BROWN);
    neckToHeadPlug.draw(loft, FEATHER_BROWN);
    fillTaperedTube(point, 0, 32, 9, 0, 41, 13, 5.2, 4.6, (x, y, z) =>
      z > 11 ? FEATHER_CREAM(x, y, z) : FEATHER_BROWN(x, y, z),
    );
  });

  // 3. Head: Supraorbital Brow Ridge, Piercing Amber Eyes, Yellow Cere & Clean Hooked Raptor Beak
  add('head', 'neck', [0, 42, 13], [-7, 36, 9], [7, 49, 26], ({ point, loft }) => {
    loft(BODY_PROFILE, 13, 21, (x, y, z, v, u) => {
      if (z >= 19 && y < Math.round(MOUTH_LIP(z))) return null;
      return shadeFalconPlumage(x, y, z, v, u);
    });
    headToNeckPlug.draw(loft, FEATHER_BROWN);

    // Fierce overhanging supraorbital brow ridges & piercing amber eyes
    for (const sx of [-1, 1]) {
      const ex = sx * 5;
      for (let z = 14; z <= 18; z += 1) {
        point(ex, 45, z, FEATHER_DARK(ex, 45, z));
        point(sx * 4, 46, z, FEATHER_DARK(sx * 4, 46, z));
      }
      point(ex, 43, 16, EYE_AMBER);
      point(ex, 44, 16, EYE_AMBER);
      point(ex, 43, 17, EYE_PUPIL);
      point(ex, 44, 17, EYE_AMBER);
    }

    // Crisp golden-yellow cere at upper beak base
    for (let x = -2; x <= 2; x += 1) {
      point(x, 42, 19, CERE_YELLOW(x, 42, 19));
      point(x, 43, 19, CERE_YELLOW(x, 43, 19));
      if (Math.abs(x) <= 1) point(x, 43, 20, CERE_YELLOW(x, 43, 20));
    }

    // Sharply down-hooked dark-slate raptor beak (z = 20..25, zero pink)
    for (let z = 20; z <= 23; z += 1) {
      const halfW = z <= 21 ? 1 : 0;
      for (let x = -halfW; x <= halfW; x += 1) {
        point(x, 42, z, BEAK_SLATE(x, 42, z));
        point(x, 41, z, BEAK_SLATE(x, 41, z));
        if (z <= 22 && x === 0) point(x, 40, z, BEAK_SLATE(x, 40, z));
      }
    }
    for (let y = 38; y <= 41; y += 1) {
      point(0, y, 24, BEAK_SLATE(0, y, 24));
    }
    point(0, 38, 25, BEAK_SLATE(0, 38, 25));
    point(0, 37, 25, BEAK_SLATE(0, 37, 25));
  });

  // 4. Jaw: Compact Articulated Lower Dark-Slate Raptor Beak Mandible (zero pink or teeth)
  add('jaw', 'head', [0, 41, 15], [-3, 37, 15], [3, 42, 23], ({ point }) => {
    for (let z = 17; z <= 19; z += 1) {
      for (let y = 39; y <= 40; y += 1) {
        for (let x = -1; x <= 1; x += 1) {
          point(x, y, z, z === 17 ? FEATHER_CREAM(x, y, z) : BEAK_SLATE(x, y, z));
        }
      }
    }
    point(0, 40, 20, BEAK_SLATE(0, 40, 20));
    point(0, 39, 20, BEAK_SLATE(0, 39, 20));
    point(0, 40, 21, BEAK_SLATE(0, 40, 21));
    point(0, 39, 21, BEAK_SLATE(0, 39, 21));
    point(0, 39, 22, BEAK_SLATE(0, 39, 22));
  });

  // 5. Rufous-Red Fanned Tail Feathers (`tail` with dark subterminal band)
  add('tail', 'torso', [0, 17, -15], [-9, 5, -36], [9, 22, -10], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FEATHER_BROWN);
    const rectrices = [
      [0, 8, -34],
      [-3, 8, -33],
      [3, 8, -33],
      [-6, 9, -31],
      [6, 9, -31],
    ];
    for (const [tx, ty, tz] of rectrices) {
      fillTaperedTube(point, tx * 0.3, 17, -15, tx, ty, tz, 2.0, 1.1, (x, y, z, t) => {
        if (t > 0.9) return FEATHER_CREAM(x, y, z);
        if (t > 0.78) return FEATHER_DARK(x, y, z);
        return t > 0.25 ? FEATHER_RUFOUS_BRIGHT(x, y, z) : FEATHER_RUFOUS(x, y, z);
      });
    }
  });

  // 6. Solid 4-Segment Folded Raptor Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  // Curved layered barred-brown coverts & dark pointed primaries hugging the sloped raptor flank.
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [sx * 8, 30, 5],
      [sx < 0 ? -13 : 3, 21, -2],
      [sx < 0 ? -3 : 13, 38, 10],
      ({ point }) => {
        for (let z = 0; z <= 8; z += 1) {
          const [cy, rx] = BODY_PROFILE(z);
          const yLo = Math.round(cy - 3.5);
          const yHi = Math.round(cy + 5.2);
          for (let y = yLo; y <= yHi; y += 1) {
            const dy = Math.abs(y - (cy + 1.0)) / 5.2;
            const xOut = sx * Math.round(rx + 1.4 - dy * dy * 2.0);
            const col = (y + z) % 4 === 0 ? FEATHER_TAWNY(xOut, y, z) : FEATHER_BROWN(xOut, y, z);
            point(xOut, y, z, col);
            point(xOut - sx, y, z, FEATHER_DARK(xOut - sx, y, z));
            point(xOut - sx * 2, y, z, FEATHER_BROWN(xOut - sx * 2, y, z));
          }
        }
      },
    );

    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [sx * 9, 27, 0],
      [sx < 0 ? -14 : 4, 16, -12],
      [sx < 0 ? -4 : 14, 34, 3],
      ({ point }) => {
        for (let z = -10; z <= 2; z += 1) {
          const [cy, rx] = BODY_PROFILE(z);
          const yLo = Math.round(cy - 4.0);
          const yHi = Math.round(cy + 5.6);
          for (let y = yLo; y <= yHi; y += 1) {
            const dy = Math.abs(y - (cy + 1.0)) / 5.6;
            const xOut = sx * Math.round(rx + 1.5 - dy * dy * 2.0);
            let col = FEATHER_BROWN(xOut, y, z);
            if ((y % 3) === 0) col = FEATHER_DARK(xOut, y, z);
            else if ((z % 3) === 0) col = FEATHER_TAWNY(xOut, y, z);
            point(xOut, y, z, col);
            point(xOut - sx, y, z, FEATHER_DARK(xOut - sx, y, z));
            point(xOut - sx * 2, y, z, FEATHER_BROWN(xOut - sx * 2, y, z));
          }
        }
      },
    );

    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [sx * 8, 22, -10],
      [sx < 0 ? -12 : 2, 13, -20],
      [sx < 0 ? -2 : 12, 28, -7],
      ({ point }) => {
        for (let z = -18; z <= -8; z += 1) {
          const t = (-8 - z) / 10;
          const [cy, rx] = BODY_PROFILE(z);
          const yLo = Math.round(cy - 2.6 + t * 1.4);
          const yHi = Math.round(cy + 4.4 - t * 1.8);
          for (let y = yLo; y <= yHi; y += 1) {
            const dy = Math.abs(y - (yLo + yHi) * 0.5) / Math.max(1, (yHi - yLo) * 0.5);
            const xOut = sx * Math.round(rx + 1.2 - t * 0.6 - dy * dy * 1.5);
            const col = (y + z) % 3 === 0 ? FEATHER_BROWN(xOut, y, z) : FEATHER_DARK(xOut, y, z);
            point(xOut, y, z, col);
            point(xOut - sx, y, z, FEATHER_DARK(xOut - sx, y, z));
          }
        }
      },
    );

    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [sx * 5, 18, -18],
      [sx < 0 ? -9 : 1, 10, -28],
      [sx < 0 ? -1 : 9, 22, -15],
      ({ point }) => {
        fillTaperedTube(point, sx * 5.0, 18.0, -17.0, sx * 2.2, 13.0, -26.0, 2.0, 0.9, (x, y, z) =>
          FEATHER_DARK(x, y, z),
        );
      },
    );
  }

  // 7. Feathered Raptor Legs, Leather Falconry Jesses + Brass Bells & Curved Talons
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 5;
    // 7a. Feathered buff raptor thigh ("trousers")
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 18, -1],
      [lx - 3, 9, -5],
      [lx + 3, 21, 3],
      ({ point }) => {
        fillTaperedTube(point, lx, 19, -1, lx, 10, 0, 3.0, 1.8, (x, y, z, t) =>
          t < 0.7 ? FEATHER_CREAM(x, y, z) : FEATHER_BROWN(x, y, z),
        );
      },
    );

    // 7b. Golden scaled tarsus with tanned leather falconry jess & brass bell
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 10, 0],
      [lx - 3, 1, -5],
      [lx + 3, 12, 4],
      ({ point }) => {
        fillTaperedTube(point, lx, 10, 0, lx, 2, 1, 1.35, 1.15, (x, y, z) =>
          LEG_YELLOW(x, y, z),
        );
        // Leather falconry jess cuff wrapped around ankle (y = 4..6)
        for (let y = 4; y <= 6; y += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            for (let dz = -1; dz <= 2; dz += 1) {
              if (Math.abs(dx) === 2 && (dz === -1 || dz === 2)) continue;
              point(lx + dx, y, dz, LEATHER_JESS(lx + dx, y, dz));
            }
          }
        }
        // Trailing leather jess strap + tiny gleaming brass falconry bell behind ankle
        for (let k = 1; k <= 4; k += 1) {
          point(lx, Math.max(2, 5 - k), -k, LEATHER_JESS(lx, Math.max(2, 5 - k), -k));
        }
        point(lx + sx, 4, -2, BRASS_BELL);
        point(lx + sx, 5, -2, BRASS_BELL);
      },
    );

    // 7c. Powerful grasping raptor toes with curved black talons strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, 1],
      [lx - 5, 0, -5],
      [lx + 5, 3, 8],
      ({ point }) => {
        // Plantar pad
        for (let dx = -1; dx <= 1; dx += 1) {
          point(lx + dx, 0, 1, LEG_YELLOW(lx + dx, 0, 1));
          point(lx + dx, 1, 1, LEG_YELLOW(lx + dx, 1, 1));
        }
        // Three forward grasping toes with curved jet-black talons
        const frontToes = [
          [0, 6],
          [-3, 5],
          [3, 5],
        ];
        for (const [tx, tz] of frontToes) {
          const steps = 7;
          for (let i = 0; i <= steps; i += 1) {
            const t = i / steps;
            const px = Math.round(lx + tx * t);
            const pz = Math.round(1 + tz * t);
            if (t >= 0.78) {
              point(px, 0, pz, TALON_BLACK(px, 0, pz));
              point(px, 1, pz - 1, TALON_BLACK(px, 1, pz - 1));
            } else {
              point(px, 0, pz, LEG_YELLOW(px, 0, pz));
              point(px, 1, pz, LEG_YELLOW(px, 1, pz));
            }
          }
        }
        // Strong opposing rear hallux toe with curved talon
        for (let z = -3; z <= 0; z += 1) {
          const col = z <= -2 ? TALON_BLACK(lx, 0, z) : LEG_YELLOW(lx, 0, z);
          point(lx, 0, z, col);
          if (z >= -2) point(lx, 1, z, col);
        }
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return wrapFalconHandle(handle);
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.092, y: 0, z: -0.244 }),
  max: Object.freeze({ x: 0.092, y: 0.384, z: 0.244 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.14, y: 0, z: -0.24 }),
      max: Object.freeze({ x: 0.14, y: 0.39, z: 0.2 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-2.0 * VOXEL_SIZE).toFixed(5)), Number((11 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, -0.072, -0.152]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 90000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_pet_steppe_redtail_falcon',
  kind: 'creature_portrait',
  coatHex: 0xb83c1c,
  eyeHex: 0xf2a418,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function _w7b_orig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '红尾小猎隼',
    nameEn: 'Red-Tailed Falcon',
    lore: '草原猎手自幼驯养的敏捷红尾小猎隼，双翼覆羽层次分明，脚踝系着鞣皮脚绊与铜铃，交战时自高空俯冲掠过敌面以扰乱弓手瞄准。',
    icon: ICON_RECIPE.recipeId,
    tags: ['pet', 'companion', 'falcon', 'raptor', 'avian', 'steppe_nomad'],
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '红尾小猎隼',
  nameEn: 'Red-Tailed Falcon',
  lore: '草原猎手自幼驯养的敏捷红尾小猎隼，双翼覆羽层次分明，脚踝系着鞣皮脚绊与铜铃，交战时自高空俯冲掠过敌面以扰乱弓手瞄准。',
  category: 'pets',
  subCategory: 'raptor_companion',
  domain: 'pets',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'companion',
    'falcon',
    'raptor',
    'avian',
    'steppe_nomad',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
