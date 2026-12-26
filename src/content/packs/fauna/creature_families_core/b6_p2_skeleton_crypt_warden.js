/**
 * @file src/content/packs/fauna/creature_families_core/b6_p2_skeleton_crypt_warden.js
 * S5_PHASE2 | Wave P2F03 | Seat neon04 (Batch 2 P1 / Turn 16 Revision)
 *
 * Asset: `cfam_skeleton_crypt_warden`
 * Pack: `pack_fauna_creature_families_core`
 * Name: 古墓骷髅守卫 / Crypt Skeleton Boundary Warden
 *
 * Batch 2 P1 / Turn 16 Craft & Rig Highlights:
 * - Unarmed bipedal skeletal frame (`pelvis -> torso -> neck_0 -> head + jaw`,
 *   `arm_L/R_upper -> arm_L/R_lower`, `leg_L/R_upper -> leg_L/R_lower -> foot_L/R`)
 *   so `FittedMotion` drives natural contralateral arm swing without weapon interference.
 * - `motionFit` declares `preset: 'humanoid'`, exact foot contacts `['L', 'R']` flush at
 *   y = 0, and calibrated `seat` (on `pelvis`) + `back` (on `torso`) posture support anchors
 *   for smooth `crouch`, `sit`, and `lie_down` enter/hold/exit transitions.
 * - `axialProfile` + `loft` + `loftSocketPlug` for cranial vault, pelvis, and ribcage
 *   continuity; `oralSculpt` carves the skeletal oral cavity & hinged `jaw` (`oral: mouth.meta`).
 * - Declares `creatureFamily` (`id: 'skeleton'`, `ranks: ['common', 'veteran']`,
 *   `forms: ['base', 'cracked_rib']`) and valid `CreatureActions.js` action keys.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint } from '../../../../core/creature_motion/JointConstraints.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "skeleton_undead",
  archetype: "agile_biped",
  intelligenceTier: "Medium",
  dignityTier: "MindlessUndead",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3c3a44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.7,
      eyeGlowHex: "#ffd257",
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
        -0.064,
        0.128,
        0.096
      ],
      "max": [
        -0.016,
        0.176,
        0.112
      ]
    },
    "center": [
      -0.04,
      0.152,
      0.104
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "GlowingCore",
    "irisHex": "#38d8f0",
    "eyelidHex": "#cfc4aa",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38d8f0",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.032,
        0.128,
        0.096
      ],
      "max": [
        0.08,
        0.176,
        0.112
      ]
    },
    "center": [
      0.056,
      0.152,
      0.104
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "GlowingCore",
    "irisHex": "#38d8f0",
    "eyelidHex": "#cfc4aa",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38d8f0",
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


export const ASSET_ID = 'cfam_skeleton_crypt_warden';
export const PACK_ID = 'pack_fauna_creature_families_core';
const VOXEL_SIZE_M = 0.016;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Aged crypt-bone, verdigris bronze, tattered cloth & spectral ember palette (never 0)
const PAL = Object.freeze({
  boneLight: 0xe7dec8,
  boneMid: 0xd4c7ab,
  boneAged: 0xb9aa8c,
  boneShadow: 0x8f8168,
  boneMarrow: 0x5c5042,
  // Corroded crypt bronze armor remnants
  bronzeDark: 0x453928,
  bronzeMid: 0x6e5938,
  bronzeBright: 0x94794b,
  verdigris: 0x4f7c6e,
  // Ancient burial shroud / waist strap leather
  clothDark: 0x2c2832,
  clothMid: 0x3e3846,
  leatherDark: 0x3a261a,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x5d4c41,
  gum: 0x7b6a5a,
  tongue: 0x4d373d,
  // Sunken socket & spectral soul-fire embers
  socketVoid: 0x1b1922,
  soulCyan: 0x4fd1c5,
  soulGlow: 0x9ef7ee,
  // Grounded bone sole accent
  soleBone: 0xa4967a,
});

function shadeBone(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (n > 0.78) return PAL.boneLight;
  if (n > 0.36) return PAL.boneMid;
  if (n > 0.14) return PAL.boneAged;
  return PAL.boneShadow;
}

function shadeBronze(x, y, z, veteran = false) {
  const n = hash3(x, y, z);
  if (n > 0.8) return PAL.verdigris;
  if (veteran && n > 0.52) return PAL.bronzeBright;
  if (n > 0.35) return PAL.bronzeMid;
  return PAL.bronzeDark;
}

export const CREATURE_FAMILY = Object.freeze({
  id: 'skeleton',
  ranks: Object.freeze(['common', 'veteran']),
  forms: Object.freeze(['base', 'cracked_rib']),
});

export const VARIANT_MATRIX = Object.freeze({
  familyId: 'skeleton',
  assetId: ASSET_ID,
  ranks: Object.freeze(['common', 'veteran', 'specialist', 'warden', 'chief', 'lord']),
  forms: Object.freeze(['base', 'cracked_rib', 'broken_rib']),
  specialties: Object.freeze(['archer', 'marksman', 'heavy', 'captain', 'horn_blower']),
  botwRoleVariants: Object.freeze(['captain', 'marksman', 'heavy', 'horn_blower']),
});

// Valid action keys verified against CreatureActions.js
export const eyeProfile = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: false,
  nightGlow: 0.88,
  moodTint: Object.freeze([0.34, 0.86, 0.96]),
});
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.112, 0.08]),
      max: Object.freeze([-0.016, 0.192, 0.128]),
    }),
    center: Object.freeze([-0.048, 0.144, 0.096]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: '#38d8f0',
    eyelidHex: '#cfc4aa',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.016, 0.112, 0.08]),
      max: Object.freeze([0.08, 0.192, 0.128]),
    }),
    center: Object.freeze([0.048, 0.144, 0.096]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: '#38d8f0',
    eyelidHex: '#cfc4aa',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Instinct';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const SKELETON_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'guard',
  strideHz: 1.52,
  sway: 0.036,
  lateral: 0.028,
  counter: 0.055,
  tailLag: 0.2,
  crestLag: 0.18,
  breathHz: 0.32,
  breath: 0.006,
  curiosity: 0.26,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.42,
});
export const MOTION_PROFILE = SKELETON_MOTION_PROFILE;

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, drawFn, defaultMat = 'ashlar') {
  const [a, b, c] = lo;
  const dims = [hi[0] - a + 1, hi[1] - b + 1, hi[2] - c + 1];
  const origin = [pivot[0] - a, pivot[1] - b, pivot[2] - c];
  model.bone(name, parent, pivot, dims, origin, (g) => {
    const setMat = (x, y, z, color, matKey = defaultMat) => {
      if (color == null) return;
      g.set(x - a, y - b, z - c, color, matKey ?? defaultMat);
    };
    const point = (x, y, z, color, matKey = defaultMat) => setMat(x, y, z, color, matKey);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color, matKey = defaultMat) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, matKey: matKey ?? defaultMat, stepsPerSeg: 32 },
    );
    const loft = (sections, zFrom, zTo, shadeFn, matKey = defaultMat) => {
      const z0 = Math.round(Math.min(zFrom, zTo));
      const z1 = Math.round(Math.max(zFrom, zTo));
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = sections(z);
        if (rx <= 0 || ry <= 0) continue;
        const x0 = Math.floor(-rx);
        const x1 = Math.ceil(rx);
        const y0 = Math.floor(cy - ry);
        const y1 = Math.ceil(cy + ry);
        for (let y = y0; y <= y1; y++) {
          const v = (y - cy) / ry;
          for (let x = x0; x <= x1; x++) {
            const u = x / rx;
            const d2 = u * u + v * v;
            if (d2 <= 1) {
              const depth = 1 - Math.sqrt(d2);
              const col = typeof shadeFn === 'function' ? shadeFn(x, y, z, v, u, depth) : shadeFn;
              setMat(x, y, z, col, matKey);
            }
          }
        }
      }
    };
    drawFn({ point, loft, clear, rod });
  });
}

export const SKELETON_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'roar',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Humanoid motionFit with exact L/R foot contacts at y = 0 and seat/back posture anchors
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SKELETON_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 0.03]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 0.03]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 10 * VOXEL_SIZE_M, -7 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
  ]),
});

// Compact humanoid cranial & oral profile along Z (z from -9 occiput to +9 maxilla/chin)
const SKULL_ORAL_PROFILE = axialProfile([
  [-9, 102.0, 5.2, 6.2],
  [-6, 102.8, 8.2, 9.2],
  [-1, 102.4, 9.0, 10.2],
  [4, 100.6, 8.4, 9.6],
  [7, 98.4, 6.8, 7.8],
  [9, 96.4, 4.6, 5.2],
]);

// Pelvic basin profile along Z (for axialProfile + loft continuity)
const PELVIS_PROFILE = axialProfile([
  [-7, 56.0, 7.6, 5.2],
  [-3, 56.0, 10.6, 6.2],
  [2, 56.0, 10.2, 5.8],
  [6, 55.5, 7.4, 4.8],
]);

// Ribcage profile along Z (hollowed inside to form distinct ribs + dorsal spine)
const RIBCAGE_PROFILE = axialProfile([
  [-8, 74.0, 8.6, 10.2],
  [-4, 74.5, 11.4, 11.4],
  [2, 74.5, 11.2, 11.0],
  [7, 74.0, 8.2, 9.4],
]);

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y, z);
        if (c != null) point(x, y, z, c, matKey);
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

function applySkeletonClawStrike(joints, t, clip, params) {
  if (clip !== 'attack' && clip !== 'attack_claw_r' && clip !== 'attack_claw_l') return;
  const byName = jointsMap(joints);
  if (!byName) return;
  const w = 0.34;
  const s = 0.14;
  const r = 0.42;
  const raw = params?.attackElapsed ?? params?.actionElapsed;
  let elapsed = Math.max(0, raw ?? t);
  if (raw == null) elapsed %= w + s + r;
  const strike = smoothstep((elapsed - w) / s);
  const load = smoothstep(elapsed / w) * (1 - strike);
  const force = strike * (1 - smoothstep((elapsed - w - s) / r));
  const dir = clip === 'attack_claw_l' ? -1 : 1;
  const mainTag = dir > 0 ? 'R' : 'L';
  const offTag = dir > 0 ? 'L' : 'R';
  const set = (name, rx, ry, rz) => {
    const j = byName[name];
    if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  set('torso', -0.1 * load + 0.18 * force, dir * 0.22 * (load - force), null);
  set('head', -0.06 * load + 0.08 * force, -dir * 0.14 * (load - force), null);
  set('jaw', 0.16 * force, 0, 0);
  // Active arm slashes across from raised outer windup; off-arm counter-claws for balance
  set(`arm_${mainTag}_upper`, -1.32 * load - 0.48 * force, dir * (0.72 * load - 0.88 * force), dir * (0.52 * load - 0.12 * force));
  set(`arm_${mainTag}_lower`, -0.92 * load - 0.22 * force, dir * 0.18 * (load - force), null);
  set(`arm_${offTag}_upper`, -0.68 * load - 0.82 * force, -dir * (0.35 * load - 0.24 * force), -dir * (0.38 * load + 0.22 * force));
  set(`arm_${offTag}_lower`, -0.78 * load - 0.45 * force, null, null);
}

const BOTW_CAMP_CLIPS = new Set([
  'roast_food', 'warm_fire', 'doze_nod', 'blow_alarm_horn', 'point_taunt',
  'rock_toss', 'cower_rain', 'campfire_banter', 'celebrate_beat', 'grab_weapon',
]);
const _botwSmooth01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
const _botwRotXYZ = (vx, vy, vz, rx, ry, rz) => {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const y1 = vy * cx - vz * sx, z1 = vy * sx + vz * cx;
  const x2 = vx * cy + z1 * sy, z2 = -vx * sy + z1 * cy;
  return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
};
function applySkeletonBotwClip(joints, t, clip) {
  const key = String(clip || '').trim().toLowerCase();
  if (!BOTW_CAMP_CLIPS.has(key)) return false;
  const byName = jointsMap(joints);
  if (!byName?.pelvis) return false;
  for (const j of Object.values(byName)) {
    if (!j?.pivotLocal) continue;
    j.position.x = j.pivotLocal.x; j.position.y = j.pivotLocal.y; j.position.z = j.pivotLocal.z;
    j.rotation.x = 0; j.rotation.y = 0; j.rotation.z = 0;
  }
  const set = (name, rx, ry, rz) => {
    const j = byName[name]; if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  const s = Math.sin(t * 2.2), c = Math.cos(t * 2.2), s2 = Math.sin(t * 4.4);
  let pRx = 0, legUp = -0.06, legLo = 0.12;
  if (key === 'roast_food') {
    pRx = 0.08; legUp = -0.24; legLo = 0.4;
    set('torso', 0.16 + 0.03 * s, 0.08 * c, 0.02 * s);
    set('neck_0', 0.12, 0.04 * c, 0); set('head', 0.18 + 0.04 * Math.sin(t * 3.1), 0.1 * c, 0);
    set('jaw', 0.18 * Math.max(0, Math.sin(t * 3.4)), 0, 0);
    set('arm_R_upper', -0.78 + 0.12 * s, 0.08, 0.12); set('arm_R_lower', -0.9 + 0.16 * c, 0, 0);
    set('arm_L_upper', -0.46 - 0.06 * s, 0, -0.12); set('arm_L_lower', -0.76, 0, 0);
  } else if (key === 'warm_fire') {
    pRx = 0.06; legUp = -0.26; legLo = 0.46;
    set('torso', 0.15, 0.05 * s, 0.04 * Math.sin(t * 6.5));
    set('neck_0', 0.08, 0, 0); set('head', 0.1, 0.06 * s, 0);
    set('arm_L_upper', -0.82 + 0.06 * s2, 0.1, -0.1); set('arm_L_lower', -0.68, 0, 0);
    set('arm_R_upper', -0.82 - 0.06 * s2, -0.1, 0.1); set('arm_R_lower', -0.68, 0, 0);
  } else if (key === 'doze_nod') {
    const u = ((t % 3.2) + 3.2) % 3.2 / 3.2;
    const snap = _botwSmooth01((u - 0.70) / 0.10) * (1 - _botwSmooth01((u - 0.88) / 0.12));
    const droop = (1 - snap) * (0.45 + 0.55 * Math.min(1, u / 0.70));
    pRx = 0.04 * droop; legUp = -0.14 * droop; legLo = 0.26 * droop;
    set('torso', 0.18 * droop - 0.12 * snap, 0, 0.04 * s * droop);
    set('neck_0', 0.24 * droop - 0.18 * snap, 0, 0); set('head', 0.34 * droop - 0.26 * snap, 0, 0.14 * droop);
    set('jaw', 0.22 * droop, 0, 0);
    set('arm_L_upper', 0.14 * droop - 0.36 * snap, 0, -0.1); set('arm_R_upper', 0.14 * droop - 0.36 * snap, 0, 0.1);
    set('arm_L_lower', -0.32, 0, 0); set('arm_R_lower', -0.32, 0, 0);
  } else if (key === 'blow_alarm_horn') {
    const blast = _botwSmooth01(0.5 + 0.5 * Math.sin(t * 2.4));
    pRx = -0.05 * blast; legUp = -0.14; legLo = 0.26;
    set('torso', -0.18 * blast, 0.1 * blast, 0);
    set('neck_0', -0.16 * blast, 0, 0); set('head', -0.24 * blast, 0, 0); set('jaw', 0.42 * blast, 0, 0);
    set('arm_R_upper', -1.16 - 0.12 * blast, 0.16, 0.16); set('arm_R_lower', -1.12, 0, 0);
    set('arm_L_upper', -0.44 + 0.12 * blast, 0, -0.22); set('arm_L_lower', -0.68, 0, 0);
  } else if (key === 'point_taunt') {
    const jab = Math.max(0, Math.sin(t * 4.2));
    pRx = 0.05; legUp = -0.12; legLo = 0.22;
    set('torso', 0.12, -0.2 + 0.32 * jab, 0.04 * s);
    set('head', -0.14, 0.18 * s, 0); set('jaw', 0.46 * Math.abs(Math.sin(t * 6.0)), 0, 0);
    set('arm_R_upper', -1.2 - 0.12 * jab, -0.08, 0.12); set('arm_R_lower', -0.16, 0, 0);
    set('arm_L_upper', 0.24 - 0.14 * s, 0, -0.22); set('arm_L_lower', -0.82, 0, 0);
  } else if (key === 'rock_toss') {
    const u = ((t % 1.8) + 1.8) % 1.8 / 1.8;
    const scoop = _botwSmooth01(u / 0.28) * (1 - _botwSmooth01((u - 0.28) / 0.14));
    const wind = _botwSmooth01((u - 0.25) / 0.22) * (1 - _botwSmooth01((u - 0.50) / 0.14));
    const throwF = _botwSmooth01((u - 0.50) / 0.14) * (1 - _botwSmooth01((u - 0.72) / 0.28));
    pRx = 0.12 * scoop - 0.06 * wind + 0.12 * throwF;
    legUp = -0.32 * scoop - 0.16 * wind - 0.2 * throwF; legLo = 0.58 * scoop + 0.28 * wind + 0.34 * throwF;
    set('torso', 0.18 * scoop - 0.18 * wind + 0.18 * throwF, 0.26 * wind - 0.3 * throwF, 0);
    set('head', 0.1 * scoop - 0.14 * wind + 0.14 * throwF, -0.12 * wind + 0.14 * throwF, 0);
    set('arm_R_upper', -0.45 * scoop - 1.3 * wind - 0.38 * throwF, 0.18 * wind - 0.18 * throwF, 0.2 * wind);
    set('arm_R_lower', -0.4 * scoop - 1.0 * wind - 0.16 * throwF, 0, 0);
    set('arm_L_upper', -0.32 * wind + 0.24 * throwF, 0, -0.2); set('arm_L_lower', -0.5, 0, 0);
  } else if (key === 'cower_rain') {
    const chill = Math.sin(t * 10.5);
    pRx = 0.06; legUp = -0.3; legLo = 0.56;
    set('torso', 0.18, 0, 0.055 * chill);
    set('neck_0', 0.16, 0, 0); set('head', 0.24, 0, 0.08 * s);
    set('arm_L_upper', -1.14, 0.24, -0.16); set('arm_L_lower', -1.12, 0, 0);
    set('arm_R_upper', -1.14, -0.24, 0.16); set('arm_R_lower', -1.12, 0, 0);
  } else if (key === 'campfire_banter') {
    const talk = Math.sin(t * 3.4);
    pRx = 0.04; legUp = -0.12; legLo = 0.22;
    set('torso', 0.06 + 0.05 * Math.cos(t * 2.2), 0.18 * talk, 0.04 * s);
    set('head', 0.08 * s2, 0.2 * c, 0); set('jaw', 0.36 * Math.abs(Math.sin(t * 5.8)), 0, 0);
    set('arm_L_upper', -0.62 + 0.28 * talk, 0, -0.14); set('arm_L_lower', -0.84 + 0.18 * c, 0, 0);
    set('arm_R_upper', -0.62 - 0.28 * talk, 0, 0.14); set('arm_R_lower', -0.84 - 0.18 * c, 0, 0);
  } else if (key === 'celebrate_beat') {
    const beat = Math.sin(t * 5.4), hop = 0.5 + 0.5 * Math.sin(t * 10.8);
    pRx = -0.04; legUp = -0.14 - 0.16 * (1 - hop); legLo = 0.28 + 0.28 * (1 - hop);
    set('torso', -0.14, 0.14 * beat, 0.05 * s);
    set('head', -0.2, 0, 0); set('jaw', 0.42 * Math.abs(beat), 0, 0);
    set('arm_L_upper', -0.92 + 0.32 * beat, 0.14, -0.2); set('arm_L_lower', -1.04, 0, 0);
    set('arm_R_upper', -0.92 - 0.32 * beat, -0.14, 0.2); set('arm_R_lower', -1.04, 0, 0);
  } else if (key === 'grab_weapon') {
    const u = ((t % 1.6) + 1.6) % 1.6 / 1.6;
    const stoop = _botwSmooth01(u / 0.38) * (1 - _botwSmooth01((u - 0.38) / 0.24));
    const rise = _botwSmooth01((u - 0.44) / 0.26);
    pRx = 0.14 * stoop - 0.04 * rise; legUp = -0.4 * stoop - 0.14 * rise; legLo = 0.72 * stoop + 0.24 * rise;
    set('torso', 0.18 * stoop - 0.06 * rise, -0.16 * stoop + 0.16 * rise, 0);
    set('head', 0.24 * stoop - 0.12 * rise, 0, 0);
    set('arm_R_upper', -0.62 * stoop - 0.88 * rise, 0, 0.12); set('arm_R_lower', -0.34 * stoop - 0.94 * rise, 0, 0);
    set('arm_L_upper', -0.36 * stoop - 0.24 * rise, 0, -0.14); set('arm_L_lower', -0.5, 0, 0);
  }
  set('pelvis', pRx, 0, 0);
  const footX = -(pRx + legUp + legLo);
  for (const side of ['L', 'R']) {
    set(`leg_${side}_upper`, legUp, 0, 0);
    set(`leg_${side}_lower`, legLo, 0, 0);
    set(`foot_${side}`, footX, 0, 0);
  }
  const p = byName.pelvis, rt = byName.root;
  if (p && rt) {
    let minY = Infinity;
    const soles = [[-3 * VOXEL_SIZE_M, -6 * VOXEL_SIZE_M, -3 * VOXEL_SIZE_M], [3 * VOXEL_SIZE_M, -6 * VOXEL_SIZE_M, -3 * VOXEL_SIZE_M], [-3 * VOXEL_SIZE_M, -6 * VOXEL_SIZE_M, 7 * VOXEL_SIZE_M], [3 * VOXEL_SIZE_M, -6 * VOXEL_SIZE_M, 7 * VOXEL_SIZE_M]];
    for (const side of ['L', 'R']) {
      const up = byName[`leg_${side}_upper`], lo = byName[`leg_${side}_lower`], ft = byName[`foot_${side}`];
      if (!up || !lo || !ft) continue;
      for (const pt of soles) {
        let [x, y, z] = _botwRotXYZ(pt[0], pt[1], pt[2], ft.rotation.x, ft.rotation.y, ft.rotation.z);
        x += ft.position.x; y += ft.position.y; z += ft.position.z;
        [x, y, z] = _botwRotXYZ(x, y, z, lo.rotation.x, lo.rotation.y, lo.rotation.z);
        x += lo.position.x; y += lo.position.y; z += lo.position.z;
        [x, y, z] = _botwRotXYZ(x, y, z, up.rotation.x, up.rotation.y, up.rotation.z);
        x += up.position.x; y += up.position.y; z += up.position.z;
        [x, y, z] = _botwRotXYZ(x, y, z, p.rotation.x, p.rotation.y, p.rotation.z);
        minY = Math.min(minY, rt.position.y + p.position.y + y);
      }
    }
    if (Number.isFinite(minY)) {
      p.position.y -= minY;
      p.object3D?.position.set(p.position.x, p.position.y, p.position.z);
    }
  }
  return true;
}

function wrapSkeletonHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.variants = Object.freeze({ ...(handle.variants ?? {}), attack: 'attack_claw_r' });
  const clampAttackLunge = (joints, clip) => {
    if (!String(clip || '').startsWith('attack')) return;
    const byName = jointsMap(joints);
    const main = byName?.pelvis || byName?.root;
    if (!main || !main.position || !main.pivotLocal) return;
    const dz = main.position.z - main.pivotLocal.z;
    const maxLunge = 0.34;
    if (Math.abs(dz) > maxLunge) {
      main.position.z = main.pivotLocal.z + Math.sign(dz) * maxLunge;
      commitJoint(main);
    }
  };
  handle.animate = function animateSkeleton(t, clip = 'idle', params) {
    if (applySkeletonBotwClip(handle.joints, t, clip)) return true;
    const out = baseAnimate(t, clip, params);
    if (out !== false) {
      applySkeletonClawStrike(handle.joints, t, clip, params);
      clampAttackLunge(handle.joints, clip);
    }
    return out;
  };
  handle.bindMotion = function bindSkeletonMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateSkeleton(t, clip = 'idle', params) {
      if (applySkeletonBotwClip(driver.handle?.joints, t, clip)) return true;
      const out = baseUpdate(t, clip, params);
      if (out !== false) {
        applySkeletonClawStrike(driver.handle?.joints, t, clip, params);
        clampAttackLunge(driver.handle?.joints, clip);
      }
      return out;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const rawLook = ctx.look ?? ctx;
  const rawRank = typeof rawLook?.rank === 'string' ? rawLook.rank.trim().toLowerCase() : 'common';
  const rawSpec = typeof rawLook?.specialty === 'string' ? rawLook.specialty.trim().toLowerCase() : '';
  const veteran = rawRank === 'veteran' || rawRank === 'chief' || rawRank === 'lord' || rawRank === 'warden' || rawSpec === 'captain';
  const isCaptain = rawRank === 'chief' || rawRank === 'lord' || rawRank === 'warden' || rawSpec === 'captain' || (rawRank === 'veteran' && rawSpec === '');
  const isMarksman = rawSpec === 'archer' || rawSpec === 'marksman';
  const isHeavy = rawSpec === 'heavy';
  const isHornBlower = rawSpec === 'horn_blower' || rawSpec === 'horn_lookout';
  const crackedRib = (rawLook?.form ?? ctx.form) === 'cracked_rib' || (rawLook?.form ?? ctx.form) === 'broken_rib';

  const jawHinge = [0, 95, -1];
  const mouth = oralSculpt(SKULL_ORAL_PROFILE, {
    hinge: jawHinge,
    lip: () => 96,
    tip: 9,
    baleen: false,
    skin: (x, y, z) => shadeBone(x, y, z),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'biped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionFit: ctx.motionFit ?? SKELETON_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SKELETON_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SKELETON_AVAILABLE_ACTIONS,
  });

  sculptor(rigHandle);
  const part = (name, parent, pivot, lo, hi, drawFn, defaultMat = 'ashlar') =>
    sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, drawFn, defaultMat);
  const skullPlug = loftSocketPlug(SKULL_ORAL_PROFILE, -1, -1, 0.32, 2);

  // 1. PELVIS: Sculpted iliac basin + sacrum + corroded crypt belt & waist fauld
  part('pelvis', 'root', [0, 56, 0], [evenLo(-13), evenLo(48), evenLo(-10)], [13, 64, 10], ({ point, loft, rod }) => {
    loft(PELVIS_PROFILE, -7, 6, (x, y, z) => {
      // Carve hollow pelvic bowl interior while keeping solid iliac crests, sacrum & pubis
      const isHollowCenter = Math.abs(x) <= 5 && z >= -3 && z <= 3 && y >= 54 && y <= 59;
      if (isHollowCenter) return null;
      // Corroded bronze waist belt & central crypt buckle
      if (y >= 59 && y <= 61 && (Math.abs(x) >= 8 || Math.abs(z) >= 4)) {
        if (z >= 4 && Math.abs(x) <= 2) return PAL.bronzeBright;
        return shadeBronze(x, y, z, veteran);
      }
      return shadeBone(x, y, z);
    });

    // Sacral spine bridge rising cleanly into torso lumbar socket
    rod(
      [
        [0, 52, -4, 3.0],
        [0, 58, -4, 2.8],
        [0, 62, -4, 2.6],
      ],
      shadeBone
    );

    // Tattered dark burial-shroud side faulds
    for (const s of [-1, 1]) {
      fillBox(point, s * 9, 50, -3, s * 10, 58, 3, (x, y, z) =>
        (y + z) % 3 === 0 ? PAL.clothMid : PAL.clothDark, 'fabric'
      );
    }
    if (isCaptain || isHeavy) {
      // Burial war-tabard hanging at front pelvic center
      fillBox(point, -3, 49, 5, 3, 59, 6, (x, y) => (y <= 50 && Math.abs(x) === 0 ? null : Math.abs(x) === 3 ? PAL.verdigris : PAL.clothMid), 'fabric');
    }
  });

  // 2. TORSO: Lumbar & thoracic spine, hollow sculpted ribcage, clavicles, scapulae & crypt remnant armor
  part('torso', 'pelvis', [0, 62, 0], [evenLo(-17), evenLo(48), evenLo(-14)], [17, 94, 11], ({ point, loft, rod }) => {
    // Central dorsal vertebral column from lumbar (y=61) through upper thoracic (y=85)
    rod(
      [
        [0, 61, -4, 2.6],
        [0, 72, -5, 2.8],
        [0, 84, -4, 2.5],
      ],
      shadeBone
    );
    // Spinous processes along the back for clear silhouette & back-anchor contact
    for (let y = 63; y <= 83; y += 3) {
      fillBox(point, -1, y, -7, 1, y + 1, -5, PAL.boneAged);
    }

    // Hollowed ribcage loft using RIBCAGE_PROFILE: 6 distinct horizontal rib hoops + sternum
    loft(RIBCAGE_PROFILE, -8, 7, (x, y, z) => {
      if (y < 64 || y > 84) return null;
      // Interior thoracic void
      const rNorm = (x / 9.2) ** 2 + (z / 6.2) ** 2;
      if (rNorm < 0.56) return null;
      // Sternum bone plate down the front center
      if (z >= 4 && Math.abs(x) <= 2 && y >= 68 && y <= 82) {
        return veteran && y >= 74 && y <= 80 ? shadeBronze(x, y, z, true) : shadeBone(x, y, z);
      }
      // Cracked-rib form fractures lower-left ribs for family silhouette variety
      if (crackedRib && x <= -4 && y >= 66 && y <= 73 && z >= 0) return null;
      // Rib spacing: 2 voxels solid bone, 1 voxel intercostal air gap
      if ((y - 64) % 3 === 2 && z > -5) return null;
      return shadeBone(x, y, z);
    });

    // Broad clavicles & shoulder blades anchoring the unarmed arms
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 2, 82, 3, 1.8],
          [s * 8, 83, 2, 1.9],
          [s * 14, 82, 0, 2.4],
        ],
        shadeBone
      );
      // Scapula wing plate on upper back
      fillBox(point, s * 3, 75, -7, s * 9, 82, -5, shadeBone);
      // Weathered bronze crypt shoulder pauldron cap
      fillEllipsoid(point, s * 13, 83, 0, veteran || isHeavy ? 4.2 : 3.6, veteran || isHeavy ? 3.2 : 2.6, veteran || isHeavy ? 4.8 : 4.2, (x, y, z) =>
        shadeBronze(x, y, z, veteran || isHeavy)
      );
    }

    // Cracked bronze gorget/chest remnant across upper collarbone
    fillBox(point, -5, 81, 3, 5, 83, 5, (x, y, z) => shadeBronze(x, y, z, veteran || isHeavy), 'brass');

    if (isCaptain) {
      // Glowing cyan soul-fire heart core suspended inside hollow ribcage
      fillBox(point, -2, 72, -1, 2, 77, 2, PAL.soulCyan, 'emissive_rune');
      fillBox(point, -1, 74, 0, 1, 76, 1, PAL.soulGlow, 'emissive_rune');
      // Layered spiked bronze-and-bone pauldrons + tall tattered burial war-banner & cloak
      for (const s of [-1, 1]) {
        rod([[s * 14, 84, 0, 1.5], [s * 16, 88, 0, 0.9]], PAL.boneLight);
      }
      // Dorsal tattered indigo/slate burial war-cloak
      for (let x = -8; x <= 8; x += 1) {
        const drop = 52 + (Math.abs(x * 3) % 5);
        for (let y = drop; y <= 82; y += 1) {
          const zCloak = -8 - Math.round(((82 - y) / 30) * 3.0);
          const col = Math.abs(x) >= 7 || y <= drop + 1 ? PAL.verdigris : (x + y) % 5 === 0 ? PAL.clothDark : PAL.clothMid;
          point(x, y, zCloak, col, 'fabric');
        }
      }
      // Left-shoulder ragged crypt-captain pennant rising behind collar
      rod([[-10, 76, -6, 1.1], [-12, 92, -10, 0.9]], PAL.bronzeMid, 'brass');
      for (let y = 80; y <= 92; y += 1) {
        const reach = y > 87 ? 3 : 5;
        for (let x = -16; x <= -12; x += 1) {
          if (x < -12 - reach) continue;
          point(x, y, -10, y === 92 || x === -12 ? PAL.bronzeBright : PAL.verdigris, 'fabric');
        }
      }
    }
    if (isMarksman) {
      // Diagonal crypt quiver packed with bone-fletched cyan soul-arrows
      rod([[-5, 65, -7, 2.2], [5, 81, -9, 2.5]], PAL.leatherDark, 'fabric');
      for (const [ax, az] of [[4, -9], [7, -8], [6, -11]]) {
        rod([[ax, 78, az, 0.7], [ax + 2, 88, az - 2, 0.6]], PAL.boneLight);
        point(ax + 2, 89, az - 2, PAL.soulGlow, 'emissive_rune');
      }
    }
    if (isHeavy) {
      // Bolted heavy crypt sternum cuirass
      fillBox(point, -7, 68, 5, 7, 81, 8, (x, y, z) => (y % 4 === 0 ? PAL.bronzeBright : shadeBronze(x, y, z, true)), 'brass');
    }
    if (isHornBlower) {
      // Slung curved crypt signaling horn across sternum
      rod([[-9, 79, 5, 1.3], [-1, 72, 7, 1.5], [7, 69, 6, 1.9]], PAL.boneAged);
      fillBox(point, 5, 68, 5, 9, 72, 8, PAL.bronzeBright, 'brass');
    }
  });

  // 3. NECK_0: Stacked cervical vertebrae column
  part('neck_0', 'torso', [0, 84, 0], [evenLo(-6), evenLo(82), evenLo(-6)], [6, 94, 6], ({ point, rod }) => {
    rod(
      [
        [0, 83, -2, 2.6],
        [0, 88, -1, 2.4],
        [0, 93, 0, 2.6],
      ],
      shadeBone
    );
    // Vertebral rings & corroded bronze neck collar
    for (let y = 85; y <= 91; y += 2) {
      fillEllipsoid(point, 0, y, -1, 2.8, 0.9, 2.6, PAL.boneAged);
    }
    fillBox(point, -4, 84, -3, 4, 85, 3, (x, y, z) => shadeBronze(x, y, z, veteran));
  });

  // 4. HEAD: Compact rounded humanoid crypt skull with sunken soul-fire sockets & bronze brow circlet / winged helm
  sculptBoneWithMat(rigHandle, 'head', 'neck_0', [0, 92, 0], [evenLo(-13), evenLo(88), evenLo(-11)], [13, 117, 12], ({ point, loft, clear, rod }) => {
    skullPlug.draw(loft, PAL.boneShadow);

    // Compact interior cranial core strictly inside skull (zero purple protrusion)
    fillEllipsoid(point, 0, 98, -2, 5.8, 4.6, 4.8, PAL.boneShadow);
    // Rounded humanoid cranial vault dome
    fillEllipsoid(point, 0, 104, -1, 8.6, 7.6, 8.0, (x, y, z) => {
      if (y < 100 && z > 2) return null;
      if (veteran && y >= 106 && y <= 108 && z >= 1 && Math.abs(x) <= 7) {
        return shadeBronze(x, y, z, true);
      }
      return shadeBone(x, y, z);
    });
    loft(SKULL_ORAL_PROFILE, -9, 9, (x, y, z, v, u, depth) => {
      // Sunken dark orbital sockets (x = +-2..5, y = 100..104, z >= 5)
      if (z >= 5 && y >= 100 && y <= 104 && Math.abs(Math.abs(x) - 3.5) <= 1.8) {
        if (z >= 7) return null;
        return Math.abs(Math.abs(x) - 3.5) <= 0.8 && y === 102 ? PAL.soulGlow : PAL.socketVoid;
      }
      // Inverted-V nasal cavity (x = -1..1, y = 97..99, z >= 6)
      if (z >= 6 && Math.abs(x) <= 1 && y >= 97 && y <= 99) {
        return z >= 8 ? null : PAL.socketVoid;
      }
      if (z >= jawHinge[2] && z <= 9) {
        const c = mouth.upper(x, y, z, v, u, depth);
        if (c === mouth.meta.throat && depth <= 1.5) return shadeBone(x, y, z);
        return c;
      }
      // Veteran bronze crypt brow circlet
      if (veteran && y >= 106 && y <= 108 && z >= 1 && Math.abs(x) <= 7) {
        return shadeBronze(x, y, z, true);
      }
      return shadeBone(x, y, z);
    });
    if (isCaptain) {
      // Winged/crested tarnished bronze crypt-captain helm with verdigris crest plume & flared nasal guard
      fillEllipsoid(point, 0, 108, -1, 9.2, 4.8, 8.8, (x, y, z) => (y < 106 ? null : shadeBronze(x, y, z, true)), 'brass');
      fillBox(point, -1, 100, 8, 1, 109, 10, PAL.bronzeBright, 'brass');
      fillBox(point, -1, 111, -7, 1, 115, 3, PAL.verdigris, 'brass');
      for (const s of [-1, 1]) {
        rod([[s * 8, 107, -1, 1.6], [s * 11, 111, -3, 1.2], [s * 12, 115, -5, 0.9]], PAL.bronzeBright, 'brass');
      }
    } else if (isHeavy) {
      // Riveted crypt-iron kettle-helm
      fillEllipsoid(point, 0, 108, -1, 9.6, 4.6, 9.2, (x, y, z) => (y < 106 ? null : shadeBronze(x, y, z, true)), 'brass');
      fillBox(point, -10, 106, -9, 10, 107, 9, PAL.bronzeDark, 'brass');
    } else if (isMarksman) {
      // Pointed bronze-trimmed crypt archer skull-cap seated cleanly over cranium crown
      fillEllipsoid(point, 0, 108.2, -1.5, 9.2, 4.8, 8.8, (x, y, z) => (y < 106 ? null : PAL.clothDark), 'brass');
      fillBox(point, -7, 105, 5, 7, 107, 8, PAL.bronzeMid, 'brass');
    }

    // Strictly enclosed internal throat bulkhead (z=-1..2) inside skull cavity
    for (let z = -1; z <= 2; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 93; y <= 97; y++) {
          point(x, y, z, mouth.meta.throat);
        }
      }
    }
    // Strictly interior vaulted skull palate (z=6) behind front dental arch
    for (let y = 90; y < 96; y++) { clear(-2, y, 6); clear(2, y, 6); }
    point(-2, 96, 6, PAL.boneMid);
    point(2, 96, 6, PAL.boneMid);
    for (let x = -1; x <= 1; x++) {
      const roofY = x === 0 ? 99 : 98;
      for (let y = 90; y < roofY; y++) clear(x, y, 6);
      point(x, roofY, 6, PAL.palate);
    }

    // Crisp upper skeletal teeth row along compact maxilla arch
    for (let tx = -4; tx <= 4; tx += 2) {
      const tz = Math.abs(tx) <= 2 ? 8 : 7;
      point(tx, 96, tz, PAL.boneLight);
      point(tx, 95, tz, PAL.boneLight);
    }

    // Option B recessed spectral eye sockets: genuinely sunken inside skull contour with flush bone orbital rims
    for (const s of [-1, 1]) {
      for (const dx of [2, 3, 4]) {
        for (const dy of [100, 101, 102]) {
          clear(s * dx, dy, 7);
          clear(s * dx, dy, 8);
          clear(s * dx, dy, 9);
          point(s * dx, dy, 4, 0x101014);
          point(s * dx, dy, 5, dy === 102 && dx === 3 ? PAL.soulGlow : PAL.soulCyan, 'eye_cornea');
          point(s * dx, dy, 6, dy === 102 && dx === 3 ? PAL.soulGlow : PAL.soulCyan, 'eye_cornea');
        }
      }
      // Flush contoured upper & lower orbital rims strictly inside the rounded skull profile
      for (const dx of [2, 3, 4]) {
        point(s * dx, 103, 6, shadeBone(s * dx, 103, 6), 'eyelid_skin');
        point(s * dx, 103, 7, shadeBone(s * dx, 103, 7), 'eyelid_skin');
        point(s * dx, 99, 6, shadeBone(s * dx, 99, 6), 'eyelid_skin');
        point(s * dx, 99, 7, shadeBone(s * dx, 99, 7), 'eyelid_skin');
      }
      // Flush lateral orbital margin following the curved temple
      for (const dy of [100, 101, 102]) {
        point(s * 5, dy, 5, shadeBone(s * 5, dy, 5), 'eyelid_skin');
        point(s * 5, dy, 6, shadeBone(s * 5, dy, 6), 'eyelid_skin');
      }
    }
  });

  // 5. JAW: Compact independent articulated skeletal mandible + teeth + bone hinge
  sculptBoneWithMat(rigHandle, 'jaw', 'head', jawHinge, [evenLo(-9), evenLo(88), evenLo(-4)], [9, 98, 11], ({ point, loft, rod, clear }) => {
    rod([[-3.4, 95, -1, 1.8], [3.4, 95, -1, 1.8]], PAL.boneShadow);
    loft(SKULL_ORAL_PROFILE, jawHinge[2], 9, (x, y, z, v, u, depth) =>
      mouth.lower(x, y, z, v, u, depth)
    );
    // Compact bony chin and lower dental arch
    fillBox(point, -4, 92, 6, 4, 93, 8, PAL.boneMid);
    for (let tx = -3; tx <= 3; tx += 2) {
      point(tx, 94, 8, PAL.boneLight);
    }
    // Strictly interior recessed mandible floor (z=6) behind solid bony chin (z=7..8) & teeth
    point(-2, 95, 6, PAL.boneMid);
    point(2, 95, 6, PAL.boneMid);
    for (let x = -1; x <= 1; x++) {
      const floorY = x === 0 ? 92 : 93;
      for (let y = 97; y > floorY; y--) clear(x, y, 6);
      point(x, floorY, 6, mouth.meta.tongue);
      point(x, floorY - 1, 6, PAL.boneMid);
    }
  });

  // 6. UNARMED ARMS: arm_L/R_upper -> arm_L/R_lower (clean contralateral swing via FittedMotion)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 14;
    const elX = s * 15;

    part(
      `arm_${side}_upper`,
      'torso',
      [shX, 82, 0],
      [evenLo(shX - 5), evenLo(61), evenLo(-5)],
      [shX + 5, 86, 5],
      ({ point, rod }) => {
        // Humeral head + shaft + elbow condyle
        fillEllipsoid(point, shX, 82, 0, 2.8, 2.8, 2.8, PAL.boneLight);
        rod(
          [
            [shX, 82, 0, 2.2],
            [elX, 73, 0, 1.8],
            [elX, 64, 0, 2.3],
          ],
          shadeBone
        );
      }
    );

    part(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elX, 64, 0],
      [evenLo(elX - 5), evenLo(44), evenLo(-5)],
      [elX + 5, 68, 6],
      ({ point, rod }) => {
        // Twin radius + ulna forearm bones
        rod(
          [
            [elX, 64, -1, 1.6],
            [elX, 55, -1, 1.4],
            [elX, 50, 0, 1.8],
          ],
          shadeBone
        );
        rod(
          [
            [elX, 64, 1, 1.5],
            [elX, 55, 1, 1.3],
            [elX, 50, 1, 1.6],
          ],
          PAL.boneAged
        );
        // Corroded bronze wrist bracer
        fillBox(point, elX - 2, 52, -2, elX + 2, 56, 2, (x, y, z) =>
          shadeBronze(x, y, z, veteran)
        );
        // Unarmed skeletal carpal palm & open bony fingers
        fillBox(point, elX - 1, 47, -1, elX + 1, 50, 2, PAL.boneMid);
        for (const fz of [-1, 0, 1, 2]) {
          point(elX, 46, fz, PAL.boneLight);
          point(elX, 45, fz, PAL.boneAged);
        }
      }
    );
  }

  // 7. BIPEDAL LEGS: leg_L/R_upper -> leg_L/R_lower -> foot_L/R (grounded flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 7;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [hipX, 54, 0],
      [evenLo(hipX - 5), evenLo(28), evenLo(-5)],
      [hipX + 5, 58, 5],
      ({ point, rod }) => {
        fillEllipsoid(point, hipX, 54, 0, 3.0, 2.8, 2.8, PAL.boneLight);
        rod(
          [
            [hipX, 54, 0, 2.6],
            [hipX, 42, 0, 2.1],
            [hipX, 30, 0, 2.6],
          ],
          shadeBone
        );
        // Patella kneecap
        fillEllipsoid(point, hipX, 30, 2, 2.0, 2.0, 1.5, PAL.boneLight);
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [hipX, 30, 0],
      [evenLo(hipX - 5), evenLo(4), evenLo(-5)],
      [hipX + 5, 33, 5],
      ({ point, rod }) => {
        // Tibia + fibula shin bones
        rod(
          [
            [hipX, 30, 0, 2.4],
            [hipX, 18, 0, 1.9],
            [hipX, 6, 0, 2.3],
          ],
          shadeBone
        );
        rod(
          [
            [hipX + s * 2, 28, -1, 1.2],
            [hipX + s * 2, 16, -1, 1.1],
            [hipX + s * 2, 7, -1, 1.3],
          ],
          PAL.boneAged
        );
        // Weathered bronze crypt greave plate on front shin
        fillBox(point, hipX - 2, 12, 1, hipX + 2, 24, 3, (x, y, z) =>
          shadeBronze(x, y, z, veteran)
        );
      }
    );

    // Skeletal foot with flat grounded sole at y = 0..1 (survives LOD1 step=2 at y = 0)
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [hipX, 6, 0],
      [evenLo(hipX - 5), 0, evenLo(-6)],
      [hipX + 5, 9, 10],
      ({ point, rod }) => {
        // Ankle talus & heel calcaneus
        rod(
          [
            [hipX, 6, 0, 2.4],
            [hipX, 3, -2, 2.2],
            [hipX, 2, 4, 2.4],
          ],
          shadeBone
        );
        // Flat grounded sole spanning y = 0..2 from heel (-4) to toes (+8)
        fillBox(point, hipX - 3, 0, -4, hipX + 3, 1, 8, (x, y, z) => {
          if (Math.abs(x - hipX) === 3 && (z <= -3 || z >= 7)) return null;
          return y === 0 ? PAL.soleBone : shadeBone(x, y, z);
        });
        // Individual skeletal toe phalanges along front edge
        for (const tx of [-2, 0, 2]) {
          point(hipX + tx, 2, 7, PAL.boneLight);
          point(hipX + tx, 1, 9, PAL.boneMid);
        }
      }
    );
  }

  return wrapSkeletonHandle(rigHandle.complete());
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '古墓骷髅守卫',
    nameEn: 'Crypt Skeleton Boundary Warden',
    lore: '在古旧巡道、矿坑与墓室中静伏守界的白骨构骸，空手对侧摆臂巡行归位，中空肋笼与关节骨榫清晰可辨，可依墓室石台静坐或仰卧休眠。',
    icon: `icon_${ASSET_ID}`,
    tags: ['creature', 'skeleton', 'undead_construct', 'crypt_warden', 'biped', 'creature_family'],
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: SKELETON_MOTION_PROFILE,
        availableActions: SKELETON_AVAILABLE_ACTIONS,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '古墓骷髅守卫',
  nameEn: 'Crypt Skeleton Boundary Warden',
  category: 'creature',
  baseClass: 'ArticulatedCreatureSculptBase',
  rigCategory: 'biped',
  sizeTier: 'medium',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze([
    'creature',
    'skeleton',
    'undead_construct',
    'crypt_warden',
    'biped',
    'creature_family',
  ]),
  creatureFamily: CREATURE_FAMILY,
  motionProfile: SKELETON_MOTION_PROFILE,
  motionFit: SKELETON_MOTION_FIT,
  availableActions: SKELETON_AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    voxelSizeMeters: VOXEL_SIZE_M,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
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
