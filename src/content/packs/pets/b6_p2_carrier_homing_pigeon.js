/**
 * @file src/content/packs/pets/b6_p2_carrier_homing_pigeon.js
 * S5_PHASE2 | Wave P2F16 | Seat neon04
 *
 * Asset: `c5_pet_carrier_homing_pigeon`
 * Pack: `pack_c2_pets_companions`
 * Name: 信鸽 / Homing Carrier Pigeon
 *
 * V3.2 Avian Companion Craft & Rig Highlights:
 * - Rock-dove homing carrier pigeon lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   slate-blue and dove-grey plumage, iridescent metallic emerald-green and violet neck sheen,
 *   pale grey rump, broad fan tail with dark terminal band (`tail_0`), prominent white waxy cere
 *   over a dark articulated beak (`oralSculpt`, `oral: mouth.meta`) with independent `jaw`,
 *   and warm amber-orange eyes.
 * - Mandatory 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   displaying twin crisp dark rock-dove wing bars and charcoal primary pinions.
 * - Bipedal 3-toed coral-pink feet (`leg_L/R_upper -> lower -> foot_L/R`) grounded flush at y = 0
 *   on both LOD0 and LOD1, with a tiny leather-strapped brass scroll message tube bound to `leg_R_lower`,
 *   paired with `JointConstraints` (`jointLimits`) and bipedal `motionFit` (`preset: 'avian'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits, commitJoint } from '../../../core/creature_motion/JointConstraints.js';
import { TameablePetArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3f32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b638",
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
        -0.032,
        0.008,
        0.04
      ],
      "max": [
        -0.024,
        0.024,
        0.056
      ]
    },
    "center": [
      -0.028,
      0.016,
      0.048
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e87a24",
    "eyelidHex": "#7b8594",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.032,
        0.008,
        0.04
      ],
      "max": [
        0.04,
        0.024,
        0.056
      ]
    },
    "center": [
      0.036,
      0.016,
      0.048
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e87a24",
    "eyelidHex": "#7b8594",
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


export const ASSET_ID = 'c5_pet_carrier_homing_pigeon';
export const PACK_ID = 'pack_c2_pets_companions';
const VOXEL_SIZE_M = 0.008;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Homing Carrier Pigeon palette (never 0)
const PAL = Object.freeze({
  // Slate-blue & dove-grey plumage
  slateLight: 0x94a3b8,
  slateMid: 0x6c7c92,
  slateDeep: 0x4b586b,
  rumpPale: 0xcbd5e1,
  underCore: 0x566273,
  // Iridescent green-violet neck sheen
  neckEmerald: 0x168566,
  neckTeal: 0x197a82,
  neckViolet: 0x6d3ab0,
  neckMagenta: 0x8f3a8c,
  // Twin dark wing bars, primaries & tail band
  wingBarDark: 0x1e2530,
  flightDark: 0x2d3542,
  tailBand: 0x1a1f28,
  // White waxy cere, dark pigeon beak & amber-orange eyes
  cereWhite: 0xf2ede4,
  beakDark: 0x2f343d,
  beakTip: 0x1c1f24,
  eyeOrange: 0xf27d24,
  eyePupil: 0x151418,
  eyeGlint: 0xf4f8fc,
  // Tiny leather-strapped brass message scroll tube
  leatherBrown: 0x7c3b1e,
  leatherDark: 0x522512,
  brassGold: 0xe6b432,
  brassBright: 0xf7d25c,
  parchment: 0xf4ebd0,
  waxRed: 0xb82b2b,
  // 3-toed coral-pink pigeon feet
  footPink: 0xd96b73,
  footBright: 0xeb8890,
  footShadow: 0xb34f58,
  clawDark: 0x3b3133,
});

function shadeIridescentNeck(x, y, z) {
  const n = hash3(x, y, z);
  const band = (y + Math.abs(x)) % 4;
  if (band === 0) return n > 0.45 ? PAL.neckEmerald : PAL.neckTeal;
  if (band === 1) return n > 0.45 ? PAL.neckViolet : PAL.neckMagenta;
  if (band === 2) return PAL.neckTeal;
  return PAL.slateDeep;
}

function shadePigeonBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Crisp pale dove-grey rump patch ahead of tail
  if (z <= -12 && v > 0.1) return PAL.rumpPale;
  // Upper breast catches iridescent green-violet sheen
  if (z >= 7 && y >= 20 && v < 0.35) return shadeIridescentNeck(x, y, z);
  if (v < -0.4) return PAL.slateLight;
  if (v > 0.45) return n > 0.45 ? PAL.slateMid : PAL.slateDeep;
  return ((x + z) & 2) === 0 ? PAL.slateLight : PAL.slateMid;
}

function shadePigeonHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Prominent white waxy pigeon cere atop beak base (z = 23..25)
  if (z >= 23 && z <= 25 && y >= 32 && ax <= 2) return PAL.cereWhite;
  // Tapered dark horn-slate beak (z >= 24)
  if (z >= 24) return z >= 29 ? PAL.beakTip : PAL.beakDark;
  // Subtle lower throat iridescence
  if (y <= 27 && z <= 21) return shadeIridescentNeck(x, y, z);
  return n > 0.45 ? PAL.slateMid : PAL.slateDeep;
}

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
      min: Object.freeze([-0.04, 0, 0.04]),
      max: Object.freeze([-0.016, 0.032, 0.056]),
    }),
    center: Object.freeze([-0.032, 0.016, 0.048]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0xe87a24,
    eyelidHex: 0x7b8594,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0, 0.04]),
      max: Object.freeze([0.048, 0.032, 0.056]),
    }),
    center: Object.freeze([0.04, 0.016, 0.048]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0xe87a24,
    eyelidHex: 0x7b8594,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const PIGEON_MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "beak_peck_spur",
  emergentActions: Object.freeze(["preen", "dust_bathe", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: "avian",
  bendSign: -1,
  wingBind: "folded",

  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.42,
  sway: 0.06,
  lateral: 0.048,
  counter: 0.045,
  tailLag: 0.36,
  crestLag: 0.22,
  breathHz: 0.72,
  breath: 0.012,
  curiosity: 0.48,
  windup: 0.24,
  strike: 0.11,
  recovery: 0.28,
});

export const PIGEON_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const PIGEON_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.58], ry: [-0.7, 0.7], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.48], ry: [-0.62, 0.62], rz: [-0.25, 0.25] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.22] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] }),
});

// Continuous plump homing pigeon axial profile [z, centreY, rx, ry] from fan tail (-27) to slender beak (+30)
const PIGEON_SECTIONS = axialProfile([
  [-27, 17.5, 4.2, 2.0],
  [-17, 16.5, 6.8, 5.8],
  [-6, 17.0, 10.2, 8.8],
  [6, 19.5, 10.6, 9.4],
  [12, 25.5, 6.6, 6.6],
  [17, 31.0, 6.2, 6.2],
  [21, 31.4, 5.0, 4.8],
  [24, 30.8, 2.6, 2.4],
  [27, 30.4, 1.4, 1.3],
  [30, 30.2, 0.9, 0.9],
]);

// Bipedal avian motionFit (`preset: 'avian'`, L/R 3-toed pink feet at y = 0 + beak anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const PIGEON_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.13]),
      ...FIT_FRAME,
    }),
  ]),
});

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

function applyPigeonMotion(joints, t, clip, params) {
  const byName = jointsMap(joints);
  if (!byName) return;
  const elapsed = Math.max(0, params?.actionElapsed ?? params?.attackElapsed ?? t);
  const isWalk = clip === 'walk' || clip === 'run' || clip === 'backstep';
  const isRun = clip === 'run';
  const isAir =
    clip === 'fly' ||
    clip === 'fly_flap' ||
    clip === 'fly_glide' ||
    clip === 'takeoff' ||
    clip === 'land' ||
    clip === 'attack_wing_gust';
  const air =
    clip === 'takeoff'
      ? smoothstep(elapsed / 0.6)
      : clip === 'land'
        ? 1 - smoothstep(elapsed / 0.6)
        : clip === 'attack_wing_gust'
          ? Math.sin(Math.min(1, elapsed / 0.8) * Math.PI)
          : isAir
            ? 1
            : 0;
  const hz = isRun ? 2.55 : PIGEON_MOTION_PROFILE.strideHz;
  const phase = elapsed * Math.PI * 2 * hz;
  const strut = isWalk ? (isRun ? 1.15 : 1.0) : 0;
  const isAttack = clip === 'attack' || clip === 'attack_bite' || clip === 'special';
  const flare = isAttack ? 0.34 * Math.sin(Math.min(1, (elapsed % 0.85) / 0.72) * Math.PI) : 0;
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
      pelvis.position.y = pelvis.pivotLocal.y + 0.007 * Math.abs(step) * strut;
      pelvis.rotation.z = 0.07 * step * strut;
      pelvis.rotation.y = -0.075 * step * strut;
      commitJoint(pelvis);
    }
    set('leg_L_upper', 0.44 * step * strut - 0.16 * liftL, 0, 0);
    set('leg_L_lower', -0.36 * liftL * strut, 0, 0);
    set('foot_L', -0.24 * step * strut - 0.1 * liftL, 0, 0);
    set('leg_R_upper', -0.44 * step * strut - 0.16 * liftR, 0, 0);
    set('leg_R_lower', -0.36 * liftR * strut, 0, 0);
    set('foot_R', 0.24 * step * strut - 0.1 * liftR, 0, 0);
    // Signature pigeon head-bob when strutting
    set('neck_0', 0.22 * Math.sin(phase * 2) * strut, null, null);
    set('head', -0.18 * Math.sin(phase * 2) * strut, null, null);
    set('tail_0', -0.05 * Math.abs(step), 0.12 * step * strut, null);
  }
  const flap =
    clip === 'fly_glide'
      ? 0.06 * Math.sin(elapsed * 2.2)
      : air > 0.01
        ? 0.62 * Math.sin(elapsed * 12.2)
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
  if (jaw) {
    const keepClosed = !isAttack && clip !== 'graze' && clip !== 'roar';
    jaw.rotation.x = keepClosed ? 0 : Math.min(0.22, Math.max(0, jaw.rotation.x));
    commitJoint(jaw);
  }
}

function wrapPigeonHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animatePigeon(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyPigeonMotion(handle.joints, t, clip, params);
    return out;
  };
  handle.bindMotion = function bindPigeonMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updatePigeon(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyPigeonMotion(driver.handle?.joints, t, clip, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 30, 20];

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { back: 21, tip: 27, throat: 0x5c363e, palate: 0x8f4d57, tongue: 0xc97b84 },
    limits: PIGEON_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? PIGEON_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? PIGEON_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? PIGEON_AVAILABLE_ACTIONS,
  });
  const _origBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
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
        for (let z = 20; z <= 22; z++) {
          for (let x = -1; x <= 1; x++) {
            for (let y = 28; y <= 30; y++) stampSem(x, y, z, PAL.slateDeep, 1);
          }
        }
        for (let z = 23; z <= 24; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax <= 1 ? 28 : 30;
            for (let y = yTop + 1; y <= 33; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, 27, z, PAL.slateDeep, 1);
              stampSem(0, 28, z, 0xc97b84, 1);
            } else if (ax === 1) {
              stampSem(x, 28, z, PAL.slateDeep, 1);
            } else {
              stampSem(x, 29, z, PAL.slateDeep, 1);
              stampSem(x, 30, z, PAL.slateDeep, 1);
            }
          }
        }
        stampSem(0, 28, 25, PAL.beakDark, 1);
        return;
      }
      // Symmetric bright orange-amber pigeon eyes aligned to lodStep:2 bins with clear +Z sightline
      for (const s of [-1, 1]) {
        const ex0 = s < 0 ? -4 : 4;
        const ex1 = s < 0 ? -3 : 5;
        for (let oy = 0; oy <= 1; oy++) {
          for (let oz = 0; oz <= 1; oz++) {
            clearSem(s * 6, 32 + oy, 20 + oz);
            stampSem(s * 2, 32 + oy, 20 + oz, 0x111014, 1);
            for (let x = ex0; x <= ex1; x++) {
              stampSem(x, 32 + oy, 20 + oz, PAL.eyeOrange, 'eye_cornea');
            }
          }
          // Clear front face overhang along +Z so BOTH eyes read cleanly from front
          for (let x = ex0; x <= ex1; x++) {
            clearSem(x, 32 + oy, 22);
            clearSem(x, 32 + oy, 23);
          }
          stampSem(s * 4, 32 + oy, 19, PAL.slateDeep, 1);
        }
        // Subtle top/bottom lid without front +Z occlusion
        for (let oz = 0; oz <= 1; oz++) {
          for (let x = ex0; x <= ex1; x++) {
            stampSem(x, 34, 20 + oz, PAL.slateMid, 'eyelid_skin');
            stampSem(x, 31, 20 + oz, PAL.slateMid, 'eyelid_skin');
          }
        }
      }
      // Strictly enclosed interior throat bulkhead (z = 20..21) + interior-only vaulted palate (z = 23..24)
      for (let z = 20; z <= 21; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 28; y <= 32; y++) stampSem(x, y, z, 0x5c363e, 1);
          stampSem(x, 27, z, PAL.slateDeep, 1);
        }
      }
      for (let z = 23; z <= 24; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax <= 1 ? 31 : 29;
          for (let y = 26; y < yRoof; y++) clearSem(x, y, z);
          stampSem(x, yRoof, z, ax === 0 ? 0x8f4d57 : (ax === 1 ? PAL.beakDark : PAL.slateMid), 1);
        }
        stampSem(0, 32, z, PAL.cereWhite, 1);
      }
      for (let z = 24; z <= 27; z++) clearSem(0, 29, z);
    });
  };


  const _lutOrigBone = rigHandle.bone.bind(rigHandle);
const _lutPrimary = (name) => {
  return 'feather';
};
const _lutHex = Object.freeze({
  0x94a3b8: 'feather',
  0x6c7c92: 'feather',
  0x4b586b: 'feather',
  0xcbd5e1: 'feather',
  0x566273: 'feather',
  0x168566: 'feather',
  0x197a82: 'feather',
  0x6d3ab0: 'feather',
  0x8f3a8c: 'feather',
  0x1e2530: 'feather',
  0x2d3542: 'feather',
  0x1a1f28: 'feather',
  0xf2ede4: 'skin_living',
  0x2f343d: 'plaster',
  0x1c1f24: 'plaster',
  0x3b3133: 'plaster',
  0x7c3b1e: 'fur',
  0x522512: 'fur',
  0xe6b432: 'brass',
  0xf7d25c: 'brass',
  0xf4ebd0: 'fabric',
  0xb82b2b: 'glaze',
  0xd96b73: 'scale',
  0xeb8890: 'scale',
  0xb34f58: 'scale',
  0x5c363e: 'skin_living',
  0x8f4d57: 'skin_living',
  0xc97b84: 'skin_living',
});
const _lutResolve = (name, rgb, p) => {
  
  return _lutHex[rgb] || p;
};
const _lutBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = _lutPrimary(_nm);
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if (!_v) continue;
        const _curSlot = _v >>> 24;
        if (!_curSlot) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _lutResolve(_nm, _rgb, _curKey || _prim);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
rigHandle.bone = _lutBone;
  const part = sculptor(rigHandle);

  // 1. AXIAL PIGEON BODY: pelvis -> torso -> iridescent neck_0 + banded fan tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -17, to: -3, pivot: -10, bend: 0.28 },
    { name: 'torso', parent: 'pelvis', from: -3, to: 12, pivot: -3, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 12, to: 16, pivot: 12, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -27, to: -17, pivot: -17, bend: 0.44 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isNeck = name === 'neck_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(PIGEON_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = PIGEON_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-13), evenLo(6), zLo],
      [13, 38, zHi],
      ({ loft, rod, point }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = PIGEON_SECTIONS(pivot);
          const hubR = Math.max(2.0, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-27, Math.min(30, pivot + dir * 3));
          const [pCy] = PIGEON_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(PIGEON_SECTIONS, from, to, (x, y, z, v) => {
          if (isNeck) return shadeIridescentNeck(x, y, z);
          if (isTail) {
            // Broad slate-blue pigeon tail with crisp black terminal band & pale outer edges
            if (z <= -24) return PAL.tailBand;
            if (Math.abs(x) >= 4) return PAL.rumpPale;
            return PAL.slateMid;
          }
          return shadePigeonBody(x, y, z, v);
        });

        if (name === 'pelvis') {
          const [cyF, rxF, ryF] = PIGEON_SECTIONS(to);
          for (let step = 1; step <= 3; step++) {
            const zc = to + step;
            const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
            const rrx = Math.max(1, rxF * sc);
            const rry = Math.max(1, ryF * sc);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyF + dy), zc, PAL.underCore);
                }
              }
            }
          }
        }
      }
    );
  }

  // 2. HEAD: Rounded slate-blue pigeon head, crisp white waxy cere, slender dark beak, amber-orange eyes
  const headPlug = loftSocketPlug(PIGEON_SECTIONS, 15, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 31, 15],
    [-10, evenLo(23), evenLo(Math.min(10, headPlug.from))],
    [10, 39, 33],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.slateDeep);
      // Rounded slate-blue cranium & nape (zero purple cap)
      fillEllipsoid(point, 0, 31.2, 18.0, 5.8, 5.8, 5.0, (x, y, z) =>
        hash3(x, y, z) > 0.45 ? PAL.slateMid : PAL.slateDeep
      );

      loft(PIGEON_SECTIONS, 15, 24, shadePigeonHead);

      // Prominent white waxy pigeon cere atop solid tapered beak base
      for (let x = -1; x <= 1; x++) {
        point(x, 32, 23, PAL.cereWhite);
        point(x, 32, 24, PAL.cereWhite);
      }
      // Solid, thick, continuously tapered dark horn-slate pigeon beak (3x3 -> 3x2 -> 2x2 -> 1x1, zero split gap)
      for (let z = 23; z <= 30; z++) {
        const col = z >= 28 ? PAL.beakTip : PAL.beakDark;
        if (z <= 25) {
          for (let y = 29; y <= 31; y++) {
            for (let x = -1; x <= 1; x++) {
              point(x, y, z, col);
            }
          }
          if (z === 25) point(0, 32, z, PAL.cereWhite);
        } else if (z <= 27) {
          for (let y = 30; y <= 31; y++) {
            for (let x = -1; x <= 1; x++) {
              point(x, y, z, col);
            }
          }
          if (z === 26) point(0, 32, z, col);
        } else if (z === 28) {
          point(-1, 30, z, col);
          point(0, 30, z, col);
          point(1, 30, z, col);
          point(0, 31, z, col);
        } else if (z === 29) {
          point(0, 30, z, col);
          point(0, 31, z, col);
        } else {
          point(0, 30, z, PAL.beakTip);
        }
      }

      // Option B eyes sculpted cleanly inside the bone post-pass above
    }
  );

  // 3. JAW: Tucked hinged lower dark-slate mandible overlapping the solid closed beak base (zero air gap)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-4), evenLo(26), evenLo(20)],
    [4, 33, 30],
    ({ point }) => {
      for (let z = 25; z <= 27; z++) {
        const col = z === 22 ? PAL.slateDeep : z >= 26 ? PAL.beakTip : PAL.beakDark;
        if (z <= 25) {
          for (let x = -1; x <= 1; x++) {
            point(x, 29, z, col);
          }
        } else {
          point(0, 29, z, col);
        }
      }
    }
  );

  // 4. SOLID 4-SEGMENT FOLDED AVIAN WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Curved slate-grey layered coverts with twin crisp dark rock-dove wing bars & charcoal primaries.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Segment 1: wing shoulder
    part(
      `wing_${side}_shoulder`,
      'torso',
      [s * 9, 20, 4],
      [evenLo(s < 0 ? -14 : 4), evenLo(12), evenLo(-3)],
      [s < 0 ? -4 : 14, 28, 10],
      ({ point }) => {
        for (let z = -1; z <= 8; z++) {
          const [cy, rx] = PIGEON_SECTIONS(z);
          const yLo = Math.round(cy - 3.5);
          const yHi = Math.round(cy + 5.8);
          for (let y = yLo; y <= yHi; y++) {
            const dy = Math.abs(y - (cy + 1.2)) / 5.8;
            const xOut = s * Math.round(rx + 1.4 - dy * dy * 2.1);
            point(xOut, y, z, y >= yHi - 2 ? PAL.slateMid : PAL.slateLight);
            point(xOut - s, y, z, PAL.slateMid);
            point(xOut - s * 2, y, z, PAL.underCore);
          }
        }
      }
    );

    // Segment 2: wing inner (iconic twin dark rock-dove wing bars)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [s * 10, 20, -1],
      [evenLo(s < 0 ? -15 : 5), evenLo(11), evenLo(-14)],
      [s < 0 ? -5 : 15, 28, 3],
      ({ point }) => {
        for (let z = -12; z <= 1; z++) {
          const [cy, rx] = PIGEON_SECTIONS(z);
          const yLo = Math.round(cy - 3.5);
          const yHi = Math.round(cy + 6.0);
          for (let y = yLo; y <= yHi; y++) {
            const dy = Math.abs(y - (cy + 1.2)) / 6.0;
            const xOut = s * Math.round(rx + 1.5 - dy * dy * 2.1);
            let col = ((z + y) & 2) === 0 ? PAL.slateLight : PAL.slateMid;
            if (z === -4 || z === -8) col = PAL.wingBarDark;
            else if (z <= -10) col = PAL.flightDark;
            point(xOut, y, z, col);
            point(xOut - s, y, z, PAL.slateDeep);
            point(xOut - s * 2, y, z, PAL.underCore);
          }
        }
      }
    );

    // Segment 3: wing wrist (tapering dark secondary flight feathers)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [s * 9, 19, -12],
      [evenLo(s < 0 ? -14 : 4), evenLo(12), evenLo(-22)],
      [s < 0 ? -4 : 14, 26, -8],
      ({ point }) => {
        for (let z = -20; z <= -10; z++) {
          const t = (-10 - z) / 10;
          const [cy, rx] = PIGEON_SECTIONS(z);
          const yLo = Math.round(cy - 2.4 + t * 2.0);
          const yHi = Math.round(cy + 4.8 - t * 1.4);
          for (let y = yLo; y <= yHi; y++) {
            const dy = Math.abs(y - (yLo + yHi) * 0.5) / Math.max(1, (yHi - yLo) * 0.5);
            const xOut = s * Math.round(rx + 1.2 - t * 0.7 - dy * dy * 1.5);
            point(xOut, y, z, z === -13 ? PAL.wingBarDark : PAL.flightDark);
            point(xOut - s, y, z, PAL.slateDeep);
          }
        }
      }
    );

    // Segment 4: wing tip (tapering dark charcoal primary pinions resting over tail base)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [s * 6, 18, -20],
      [evenLo(s < 0 ? -10 : 1), evenLo(14), evenLo(-28)],
      [s < 0 ? -1 : 10, 23, -17],
      ({ rod }) => {
        rod(
          [
            [s * 6.4, 18.2, -19.0, 2.0],
            [s * 4.5, 18.4, -22.5, 1.5],
            [s * 2.6, 18.6, -25.8, 1.0],
          ],
          PAL.flightDark
        );
      }
    );
  }

  // 5. BIPEDAL CORAL-PINK 3-TOED FEET & TINY BRASS/LEATHER SCROLL TUBE STRAPPED TO RIGHT LEG
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 5;
    const hasScrollTube = side === 'R';

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 12, -2],
      [evenLo(lx - 3), evenLo(7), evenLo(-6)],
      [lx + 3, 15, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 13, -2, 2.2],
            [lx, 8, -3, 1.5],
          ],
          (x, y) => (y >= 10 ? PAL.slateLight : PAL.footPink)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 8, -3],
      [evenLo(lx - 4), evenLo(3), evenLo(-7)],
      [lx + (hasScrollTube ? 6 : 3), 10, 3],
      ({ point, rod }) => {
        rod(
          [
            [lx, 8, -3, 1.4],
            [lx, 4, -1, 1.35],
          ],
          PAL.footPink
        );

        // Signature tiny brass & leather carrier scroll tube strapped to right tarsus
        if (hasScrollTube) {
          // Dark saddle-leather cuff encircling the right lower leg
          for (let dx = -1; dx <= 2; dx++) {
            for (let dz = -3; dz <= 0; dz++) {
              point(lx + dx, 6, dz, PAL.leatherBrown);
              point(lx + dx, 7, dz, PAL.leatherDark);
            }
          }
          // Mini vertical brass scroll cylinder mounted on outer right side (x = lx + 2..4)
          for (let y = 5; y <= 9; y++) {
            for (let dx = 2; dx <= 4; dx++) {
              for (let dz = -2; dz <= 0; dz++) {
                let col = PAL.brassGold;
                if (y === 9) col = dx === 3 && dz === -1 ? PAL.waxRed : PAL.parchment;
                else if (y === 5 || y === 8) col = PAL.brassBright;
                else if (y === 6 || y === 7) col = dx === 2 ? PAL.leatherBrown : PAL.brassGold;
                point(lx + dx, y, dz, col);
              }
            }
          }
        }
      }
    );

    // 3-toed coral-pink pigeon foot (3 forward toes + rear hallux) flush at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -1],
      [evenLo(lx - 4), 0, evenLo(-6)],
      [lx + 4, 6, 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4, -1, 1.35],
            [lx, 1, -1, 1.35],
          ],
          PAL.footShadow
        );
        // Center forward toe & rear hallux
        for (let z = -4; z <= 4; z++) {
          const c = z === -4 || z === 4 ? PAL.clawDark : PAL.footPink;
          point(lx, 0, z, c);
          point(lx, 1, z, z === -4 || z === 4 ? PAL.clawDark : PAL.footBright);
        }
        // Left & right splayed forward toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            const tz = -1 + i;
            const c = i === 3 ? PAL.clawDark : PAL.footPink;
            point(tx, 0, tz, c);
            point(tx, 1, tz, i === 3 ? PAL.clawDark : PAL.footBright);
          }
        }
      }
    );
  }

  const handle = rigHandle.complete();
  handle.groundOffsetY = 0;
  return wrapPigeonHandle(handle);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '信鸽',
    nameEn: 'Homing Carrier Pigeon',
    lore: '城镇邮驿与商队广泛饲养的蓝灰信鸽，颈羽带金属翠紫微光，双翅具清晰黑斑，右脚系着轻巧皮带与迷你黄铜卷轴信筒，认路归巢从不迷失。',
    icon: `icon_${ASSET_ID}`,
    polityId: 'kingdom_greyharbor_south',
    tags: ['pet', 'companion', 'pigeon', 'carrier', 'avian', 'messenger'],
    sizeTier: 'tiny_critter',
    bodySizeM: 0.44,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'arboreal_avian',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: PIGEON_MOTION_PROFILE,
        availableActions: PIGEON_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const MOTION_PROFILE = PIGEON_MOTION_PROFILE;
export const motionProfile = PIGEON_MOTION_PROFILE;
export const MOTION_FIT = PIGEON_MOTION_FIT;
export const motionFit = PIGEON_MOTION_FIT;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionFit: MOTION_FIT,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '信鸽',
  nameEn: 'Homing Carrier Pigeon',
  category: 'pets',
  subCategory: 'avian_messenger_companion',
  baseClass: 'TameablePetArchetypeBase',
  polityId: 'kingdom_greyharbor_south',
  rigCategory: 'avian',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.1, y: 0, z: -0.236 }),
    max: Object.freeze({ x: 0.1, y: 0.304, z: 0.236 }),
  }),
  tags: Object.freeze(['pet', 'companion', 'pigeon', 'carrier', 'avian', 'messenger']),
  motionProfile: PIGEON_MOTION_PROFILE,
  availableActions: PIGEON_AVAILABLE_ACTIONS,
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
