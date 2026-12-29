/**
 * @file src/content/packs/fauna/b6_p2_reed_mallard_duck.js
 * S5_PHASE2 | Wave P2F09 | Seat neon04
 *
 * Asset: `c2_fauna_reed_mallard_duck`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 芦苇绿头鸭 / Reed Mallard Duck
 *
 * V3.2 Avian Waterfowl Craft & Rig Highlights:
 * - Iconic drake mallard plumage lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   metallic emerald-green head & neck, crisp white neck ring, warm chestnut breast,
 *   silver-grey vermiculated flanks, curled ink-black tail feathers (`tail_0`), and
 *   broad ginger-yellow duck bill (`oralSculpt`, `oral: mouth.meta`) with independent `jaw`.
 * - Strict 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   featuring the signature iridescent blue-violet speculum patch bordered in white & black.
 * - Bipedal orange-red webbed feet (`leg_L/R_upper -> leg_L/R_lower -> foot_L/R`) resting
 *   flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`)
 *   and bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` bill anchor).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits, commitJoint } from '../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.01,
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
        -0.05,
        0.02,
        0.04
      ],
      "max": [
        -0.04,
        0.04,
        0.06
      ]
    },
    "center": [
      -0.045,
      0.03,
      0.05
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 1793596,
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
        0.04,
        0.02,
        0.04
      ],
      "max": [
        0.05,
        0.04,
        0.06
      ]
    },
    "center": [
      0.045,
      0.03,
      0.05
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 1793596,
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


export const ASSET_ID = 'c2_fauna_reed_mallard_duck';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE_M = 0.01;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Classic drake mallard palette (never 0)
const PAL = Object.freeze({
  // Metallic iridescent emerald-green drake head & neck
  emeraldDark: 0x0e4736,
  emeraldMid: 0x156e52,
  emeraldSheen: 0x249970,
  emeraldTeal: 0x187c74,
  // Crisp white neck collar
  neckWhite: 0xf4f2ea,
  // Warm chestnut-mahogany breast
  chestDark: 0x5c261b,
  chestMid: 0x7d3625,
  chestWarm: 0x994832,
  // Silver-grey vermiculated body feathers & brown back
  bodyLight: 0xc2c6c8,
  bodySilver: 0xa2a7aa,
  bodySlate: 0x7a8085,
  backBrown: 0x5e5043,
  underCore: 0x6b6761,
  // Wing speculum (iridescent royal blue-violet bordered in white & ink black)
  specBlue: 0x2648b8,
  specViolet: 0x4b38a8,
  specWhite: 0xf2f0eb,
  specBlack: 0x1c1e24,
  flightDark: 0x474548,
  // Curled ink-black drake tail & white outer tail edges
  tailBlack: 0x1a1c22,
  tailCream: 0xe6e2d5,
  // Broad flat ginger-yellow duck bill & dark nail
  billGold: 0xe5a92c,
  billBright: 0xf2c14b,
  billShadow: 0xc4861e,
  billNail: 0x2b241c,
  // Eyes & vivid orange-red webbed feet
  eyeDark: 0x181515,
  eyeGlint: 0xe0e8f0,
  footOrange: 0xe35a1e,
  footBright: 0xf27a35,
  footWeb: 0xc74718,
  billInner: 0x9b6816,
});

function shadeEmeraldHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y >= 36 && n > 0.55) return PAL.emeraldSheen;
  if (Math.abs(x) >= 5 && n > 0.5) return PAL.emeraldTeal;
  return n > 0.35 ? PAL.emeraldMid : PAL.emeraldDark;
}

function shadeMallardBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Warm chestnut-brown breast forward (z >= 4)
  if (z >= 4 && v < 0.35) {
    if (n > 0.65) return PAL.chestWarm;
    return n > 0.25 ? PAL.chestMid : PAL.chestDark;
  }
  // Ink-black rump at rear (z <= -16)
  if (z <= -16) {
    return v < -0.2 ? PAL.tailCream : PAL.tailBlack;
  }
  // Brownish-slate mantle across upper back
  if (v > 0.45 && Math.abs(x) <= 7) {
    return n > 0.45 ? PAL.backBrown : PAL.bodySlate;
  }
  // Vermiculated silver-grey flanks & pale belly
  if (v < -0.45) return PAL.bodyLight;
  return ((x + z) & 2) === 0 ? PAL.bodyLight : (n > 0.4 ? PAL.bodySilver : PAL.bodySlate);
}

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'eye_L' || name === 'eye_R') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 1);
        eyeG.set(lx, ly, lz, c, mat);
      }
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0];
    const ly = Math.round(y) - eyeLo[1];
    const lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      eyeG.clear(lx, ly, lz);
    }
  };
  return { part, eyeSet, eyeBox, eyeClear };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.06, 0.01, 0.03]),
      max: Object.freeze([-0.04, 0.06, 0.06]),
    }),
    center: Object.freeze([-0.05, 0.03, 0.045]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: 0x281e16,
    eyelidHex: 0x1b5e3c,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.04, 0.01, 0.03]),
      max: Object.freeze([0.06, 0.06, 0.06]),
    }),
    center: Object.freeze([0.05, 0.03, 0.045]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: 0x281e16,
    eyelidHex: 0x1b5e3c,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const DUCK_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'forage',
  strideHz: 1.55,
  sway: 0.085,
  lateral: 0.068,
  counter: 0.055,
  tailLag: 0.42,
  crestLag: 0.24,
  breathHz: 0.62,
  breath: 0.012,
  curiosity: 0.35,
  windup: 0.28,
  strike: 0.13,
  recovery: 0.34,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
});

export const DUCK_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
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

export const DUCK_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.55], ry: [-0.65, 0.65], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.45], ry: [-0.55, 0.55], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.26] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] }),
});

// Continuous streamlined mallard drake profile [z, centreY, rx, ry] from curled tail (-28) to broad flat bill (+36)
const DUCK_SECTIONS = axialProfile([
  [-28, 19.0, 2.8, 3.0],
  [-20, 17.5, 7.6, 6.6],
  [-8, 16.5, 11.4, 9.2],
  [6, 18.0, 11.2, 9.4],
  [14, 24.5, 6.8, 7.0],
  [18, 32.5, 6.6, 6.6],
  [23, 33.2, 6.8, 6.6],
  [26, 32.2, 4.4, 2.6],
  [30, 31.6, 4.0, 2.0],
  [34, 31.3, 3.8, 1.7],
  [36, 31.2, 2.8, 1.3],
]);

// Bipedal avian motionFit (`preset: 'humanoid'`, L/R webbed foot contacts at y = 0 + bill anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const DUCK_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.16]),
      ...FIT_FRAME,
    }),
  ]),
});
export const MOTION_FIT = DUCK_MOTION_FIT;
export const motionFit = DUCK_MOTION_FIT;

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

function zyzToXyzEuler(a1, a2, a3) {
  const c1 = Math.cos(a1), s1 = Math.sin(a1);
  const c2 = Math.cos(a2), s2 = Math.sin(a2);
  const c3 = Math.cos(a3), s3 = Math.sin(a3);
  const m00 = c1 * c2 * c3 - s1 * s3;
  const m01 = -c1 * c2 * s3 - s1 * c3;
  const m02 = c1 * s2;
  const m11 = -s1 * c2 * s3 + c1 * c3;
  const m12 = s1 * s2;
  const m21 = s2 * s3;
  const m22 = c2;
  const ry = Math.asin(Math.max(-1, Math.min(1, m02)));
  if (Math.abs(m02) < 0.9999999) {
    return { x: Math.atan2(-m12, m22), y: ry, z: Math.atan2(-m01, m00) };
  }
  return { x: Math.atan2(m21, m11), y: ry, z: 0 };
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyMallardMotion(joints, t, clip, params) {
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
      ? smoothstep(elapsed / 0.65)
      : clip === 'land'
        ? 1 - smoothstep(elapsed / 0.65)
        : clip === 'attack_wing_gust'
          ? Math.sin(Math.min(1, elapsed / 0.85) * Math.PI)
          : isAir
            ? 1
            : 0;
  const hz = isRun ? 2.4 : DUCK_MOTION_PROFILE.strideHz;
  const phase = elapsed * Math.PI * 2 * hz;
  const waddle = isWalk ? (isRun ? 1.15 : 1.0) : 0;
  const isAttack = clip === 'attack' || clip === 'attack_bite' || clip === 'special';
  const flare = isAttack ? 0.32 * Math.sin(Math.min(1, (elapsed % 0.9) / 0.78) * Math.PI) : 0;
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
      pelvis.position.y = pelvis.pivotLocal.y + 0.008 * Math.abs(step) * waddle;
      pelvis.position.x = pelvis.pivotLocal.x + 0.014 * step * waddle;
      pelvis.rotation.z = 0.1 * step * waddle;
      pelvis.rotation.y = -0.09 * step * waddle;
      commitJoint(pelvis);
    }
    set('leg_L_upper', 0.44 * step * waddle - 0.18 * liftL, 0, 0);
    set('leg_L_lower', 0.36 * liftL * waddle, 0, 0);
    set('foot_L', -0.26 * step * waddle - 0.12 * liftL, 0, 0);
    set('leg_R_upper', -0.44 * step * waddle - 0.18 * liftR, 0, 0);
    set('leg_R_lower', 0.36 * liftR * waddle, 0, 0);
    set('foot_R', 0.26 * step * waddle - 0.12 * liftR, 0, 0);
    set('neck_0', 0.14 * Math.cos(phase * 2) * waddle, null, -0.06 * step * waddle);
    set('head', -0.1 * Math.cos(phase * 2) * waddle, null, null);
    set('tail_0', 0.06 * Math.abs(step), 0.16 * step * waddle, null);
  }
  const flap =
    clip === 'fly_glide'
      ? 0.08 * Math.sin(elapsed * 2.2)
      : air > 0.01
        ? 0.58 * Math.sin(elapsed * 10.2)
        : 0.03 * Math.sin(phase);
  if (clip !== 'preen') for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const sh = byName[`wing_${tag}_shoulder`];
    if (sh) {
      if (spreadAmt <= 0.01) {
        sh.rotation.x = 0.02 * Math.sin(phase) * waddle;
        sh.rotation.y = 0;
        sh.rotation.z = s * (-0.02 + 0.03 * flap);
      } else {
        const _eu = zyzToXyzEuler(
          s * (0.14 * air + flap * spreadAmt),
          -s * 1.4 * spreadAmt,
          s * 1.42 * air,
        );
        sh.rotation.x = _eu.x;
        sh.rotation.y = _eu.y;
        sh.rotation.z = _eu.z;
      }
      commitJoint(sh);
    }
    set(`wing_${tag}_inner`, 0, 0, spreadAmt > 0.01 ? s * 0.24 * flap * air : 0);
    set(`wing_${tag}_wrist`, 0, 0, spreadAmt > 0.01 ? s * 0.18 * flap * air : 0);
    set(`wing_${tag}_tip`, 0, 0, spreadAmt > 0.01 ? s * 0.12 * flap * air : 0);
  }
  const jaw = byName.jaw;
  if (jaw && jaw.rotation.x > 0.26) {
    jaw.rotation.x = 0.26;
    commitJoint(jaw);
  }
}

function wrapMallardHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateMallard(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyMallardMotion(handle.joints, t, clip, params);
    return out;
  };
  handle.bindMotion = function bindMallardMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateMallard(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyMallardMotion(driver.handle?.joints, t, clip, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 31, 23];

  const duckOralMeta = {
    hinge: jawHinge,
    back: 24,
    tip: 30,
    throat: 0x351d29,
    palate: 0xc9767a,
    gum: 0x2e2420,
    tongue: 0xe09498,
  };

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: duckOralMeta,
    limits: DUCK_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? DUCK_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? DUCK_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? DUCK_AVAILABLE_ACTIONS,
  });

  const _duckPal = [
    0x0e4736, 'feather', 0x156e52, 'feather', 0x249970, 'feather', 0x187c74, 'feather',
    0xf4f2ea, 'feather', 0x5c261b, 'feather', 0x7d3625, 'feather', 0x994832, 'feather',
    0xc2c6c8, 'feather', 0xa2a7aa, 'feather', 0x7a8085, 'feather', 0x5e5043, 'feather', 0x6b6761, 'feather',
    0x2648b8, 'feather', 0x4b38a8, 'feather', 0xf2f0eb, 'feather', 0x1c1e24, 'feather', 0x474548, 'feather',
    0x1a1c22, 'feather', 0xe6e2d5, 'feather',
    0xe5a92c, 'plaster', 0xf2c14b, 'plaster', 0xc4861e, 'plaster', 0x2b241c, 'plaster', 0x9b6816, 'plaster',
    0xe35a1e, 'scale', 0xf27a35, 'scale', 0xc74718, 'scale',
    0x351d29, 'skin_living', 0xc9767a, 'skin_living', 0x2e2420, 'skin_living', 0xe09498, 'skin_living',
  ];
  _i6w13WrapRigMaterials(rigHandle, 'feather', (bn, p) => {
    const rgb = ((p.r & 255) << 16) | ((p.g & 255) << 8) | (p.b & 255);
    const m = _i6w13SemPick(rgb, _duckPal, 'feather');
    if (m === 'skin_living' && /head|jaw/i.test(bn)) return 'skin_living';
    if (/beak|bill|jaw/i.test(bn)) return 'plaster';
    if (/leg|foot|web|toe|tars/i.test(bn)) return 'scale';
    if (m === 'plaster' && !/beak|bill|jaw|head/i.test(bn)) return 'feather';
    if (m === 'scale' && !/leg|foot|web|toe|tars/i.test(bn)) return 'feather';
    return m;
  });

  const { part, eyeBox, eyeClear } = createEyeSculptor(rigHandle);

  // 1. AXIAL WATERFOWL BODY: pelvis -> torso -> neck_0 + curled drake tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -20, to: -4, pivot: -12, bend: 0.3 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 14, pivot: -4, bend: 0.28 },
    { name: 'neck_0', parent: 'torso', from: 14, to: 19, pivot: 14, bend: 0.44 },
    { name: 'tail_0', parent: 'pelvis', from: -28, to: -20, pivot: -20, bend: 0.48 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isNeck = name === 'neck_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(DUCK_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = DUCK_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-14), evenLo(6), zLo],
      [14, 38, zHi],
      ({ point, loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = DUCK_SECTIONS(pivot);
          const hubR = Math.max(2.2, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-28, Math.min(34, pivot + dir * 3));
          const [pCy] = DUCK_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(DUCK_SECTIONS, from, to, (x, y, z, v) => {
          if (isNeck) {
            // Crisp white neck ring separating chestnut chest from metallic emerald neck
            if (y >= 24 && y <= 26) return PAL.neckWhite;
            if (y > 26) return shadeEmeraldHead(x, y, z);
            return shadeMallardBody(x, y, z, v);
          }
          if (isTail) {
            return Math.abs(x) >= 2 && y <= 19 ? PAL.tailCream : PAL.tailBlack;
          }
          return shadeMallardBody(x, y, z, v);
        });
        if (name === 'pelvis') {
          const [cyP, rxP, ryP] = DUCK_SECTIONS(to);
          for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
            const zc = to + dz;
            loft(() => [cyP, Math.max(1, rxP * sc), Math.max(1, ryP * sc)], zc, zc, (x, y, z, v) =>
              shadeMallardBody(x, y, z, v)
            );
          }
        }

        // Signature upward-curled ink-black drake tail feathers at rear tip
        if (isTail) {
          rod(
            [
              [0, 19, -25, 1.8],
              [0, 23, -27, 1.4],
              [0, 25, -24, 1.0],
            ],
            PAL.tailBlack
          );
        }
      }
    );
  }

  // 2. HEAD: Rounded iridescent emerald-green drake head + clean broad flat golden-yellow upper bill
  const headPlug = loftSocketPlug(DUCK_SECTIONS, 18, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 32, 18],
    [evenLo(-10), evenLo(24), evenLo(Math.min(12, headPlug.from))],
    [10, 42, 38],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.emeraldDark);
      // Rounded emerald-green cranium & nape (pure metallic green, zero purple cap)
      fillEllipsoid(point, 0, 32.8, 19.5, 6.4, 6.4, 5.4, shadeEmeraldHead);

      loft(DUCK_SECTIONS, 18, 36, (x, y, z) => {
        if (z >= 26 && z <= 27 && Math.abs(x) <= 1 && y < 33) return null;
        if (z >= 26) {
          if (y < 31) return null;
          if (z >= 35 && Math.abs(x) <= 2 && y <= 32) return PAL.billNail;
          return y >= 32 ? PAL.billBright : PAL.billGold;
        }
        return shadeEmeraldHead(x, y, z);
      });

      // Strictly enclosed interior throat bulkhead (z = 23..24) + interior-only vaulted palate (z = 26..27)
      for (let z = 23; z <= 24; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 29; y <= 33; y++) point(x, y, z, duckOralMeta.throat);
          point(x, 28, z, shadeEmeraldHead(x, 28, z));
        }
        for (const sx of [-3, 3]) {
          for (let y = 29; y <= 33; y++) point(sx, y, z, shadeEmeraldHead(sx, y, z));
        }
      }
      for (let z = 26; z <= 27; z++) {
        point(0, 33, z, duckOralMeta.palate);
        point(0, 34, z, PAL.billBright);
        for (const sx of [-1, 1]) point(sx, 33, z, PAL.billBright);
        for (const sx of [-2, 2]) point(sx, 31, z, PAL.billGold);
      }
      point(0, 33, 28, PAL.billBright);

      // Subtle nostrils on upper bill
      point(-1, 33, 29, PAL.billNail);
      point(1, 33, 29, PAL.billNail);

      // Recessed glossy dark mallard eyes (`eye_cornea`) with overhanging orbital lids (`eyelid_skin`)
      for (const s of [-1, 1]) {
        for (let y = 34; y <= 35; y++) {
          for (let z = 22; z <= 23; z++) {
            eyeClear(s * 6, y, z);
            point(s * 4, y, z, PAL.eyeDark);
          }
        }
        eyeBox(s * 4, 36, 21, s * 6, 37, 24, PAL.emeraldDark, 'eyelid_skin');
        eyeBox(s * 4, 33, 21, s * 6, 33, 24, PAL.emeraldDark, 'eyelid_skin');
        eyeBox(s * 5, 34, 21, s * 6, 35, 21, PAL.emeraldDark, 'eyelid_skin');
        eyeBox(s * 5, 34, 24, s * 6, 35, 24, PAL.emeraldDark, 'eyelid_skin');
        eyeBox(s * 5, 34, 22, s * 5, 35, 23, PAL.eyeDark, 'eye_cornea');
      }
    }
  );

  // 3. JAW: Clean hinged lower golden-yellow duck bill with interior-only tongue
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-6), evenLo(28), evenLo(22)],
    [6, 33, 37],
    ({ point, loft, rod }) => {
      rod([[-1.5, 30.2, 23.5, 1.2], [1.5, 30.2, 23.5, 1.2]], PAL.emeraldDark);
      for (let z = 23; z <= 25; z++) {
        for (let x = -1; x <= 1; x++) {
          for (let y = 29; y <= 31; y++) point(x, y, z, PAL.emeraldDark);
        }
      }
      loft(DUCK_SECTIONS, 26, 35, (x, y, z) => {
        if (z >= 26 && z <= 27 && Math.abs(x) <= 1 && y > 29) return null;
        if (y >= 31) return null;
        return z >= 34 ? PAL.billShadow : PAL.billGold;
      });
      for (let z = 26; z <= 27; z++) {
        point(0, 28, z, PAL.billShadow);
        point(0, 29, z, duckOralMeta.tongue);
        for (const sx of [-1, 1]) point(sx, 29, z, PAL.billShadow);
        for (const sx of [-2, 2]) {
          point(sx, 30, z, PAL.billGold);
          point(sx, 31, z, PAL.billGold);
        }
      }
      point(0, 29, 28, PAL.billShadow);
    }
  );

  // 4. SOLID 4-SEGMENT FOLDED AVIAN WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Curved layered feather plates hugging the flanks with iridescent blue-violet speculum patch.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Segment 1: wing shoulder (snug brown-slate scapulars)
    part(
      `wing_${side}_shoulder`,
      'torso',
      [s * 10, 19, 6],
      [evenLo(s < 0 ? -15 : 5), evenLo(12), evenLo(-2)],
      [s < 0 ? -5 : 15, 26, 12],
      ({ point }) => {
        for (let z = 0; z <= 10; z++) {
          const [cy, rx] = DUCK_SECTIONS(z);
          const yLo = Math.round(cy - 3.5);
          const yHi = Math.round(cy + 5.5);
          for (let y = yLo; y <= yHi; y++) {
            const dy = Math.abs(y - (cy + 1)) / 5.5;
            const xOut = s * Math.round(rx + 1.4 - dy * dy * 2.2);
            const topCol = y >= yHi - 2 ? PAL.backBrown : PAL.bodySilver;
            point(xOut, y, z, topCol);
            point(xOut - s, y, z, PAL.bodySlate);
            point(xOut - s * 2, y, z, PAL.underCore);
          }
        }
      }
    );

    // Segment 2: wing inner (layered coverts + iridescent blue-violet speculum bordered in white & black)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [s * 11, 19, 0],
      [evenLo(s < 0 ? -16 : 6), evenLo(11), evenLo(-14)],
      [s < 0 ? -6 : 16, 26, 4],
      ({ point }) => {
        for (let z = -12; z <= 2; z++) {
          const [cy, rx] = DUCK_SECTIONS(z);
          const yLo = Math.round(cy - 3.5);
          const yHi = Math.round(cy + 5.8);
          for (let y = yLo; y <= yHi; y++) {
            const dy = Math.abs(y - (cy + 1.2)) / 5.8;
            const xOut = s * Math.round(rx + 1.6 - dy * dy * 2.2);
            let col = ((z + y) & 2) === 0 ? PAL.bodyLight : PAL.bodySlate;
            if (y >= yHi - 1) col = PAL.backBrown;
            else if (z >= -9 && z <= -3 && y >= Math.round(cy - 2) && y <= Math.round(cy + 2)) {
              if (z === -9 || z === -3) col = PAL.specWhite;
              else if (z === -8 || z === -4) col = PAL.specBlack;
              else col = (y & 1) === 0 ? PAL.specBlue : PAL.specViolet;
            }
            point(xOut, y, z, col);
            point(xOut - s, y, z, PAL.bodySlate);
            point(xOut - s * 2, y, z, PAL.underCore);
          }
        }
      }
    );

    // Segment 3: wing wrist (tapering dark secondary flight feathers hugging rear flank)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [s * 10, 18, -12],
      [evenLo(s < 0 ? -14 : 4), evenLo(12), evenLo(-22)],
      [s < 0 ? -4 : 14, 25, -8],
      ({ point }) => {
        for (let z = -20; z <= -10; z++) {
          const t = (-10 - z) / 10;
          const [cy, rx] = DUCK_SECTIONS(z);
          const yLo = Math.round(cy - 2.5 + t * 2.2);
          const yHi = Math.round(cy + 5.0 - t * 1.4);
          for (let y = yLo; y <= yHi; y++) {
            const dy = Math.abs(y - (yLo + yHi) * 0.5) / Math.max(1, (yHi - yLo) * 0.5);
            const xOut = s * Math.round(rx + 1.2 - t * 0.6 - dy * dy * 1.5);
            const col = y === yLo ? PAL.specWhite : t > 0.45 ? PAL.flightDark : PAL.bodySlate;
            point(xOut, y, z, col);
            point(xOut - s, y, z, PAL.flightDark);
          }
        }
      }
    );

    // Segment 4: wing tip (tapering dark charcoal primary pinions resting cleanly over rump)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [s * 7, 19, -20],
      [evenLo(s < 0 ? -11 : 1), evenLo(14), evenLo(-28)],
      [s < 0 ? -1 : 11, 24, -17],
      ({ rod }) => {
        rod(
          [
            [s * 7.2, 19.0, -19.0, 2.2],
            [s * 5.2, 19.6, -22.5, 1.7],
            [s * 3.0, 20.2, -25.8, 1.1],
          ],
          PAL.flightDark
        );
      }
    );
  }

  // 5. BIPEDAL ORANGE-RED WEBBED FEET: leg_L/R_upper -> leg_L/R_lower -> foot_L/R (grounded at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 5;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 12, -3],
      [evenLo(lx - 4), evenLo(6), evenLo(-7)],
      [lx + 4, 15, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 13, -3, 2.6],
            [lx, 8, -4, 1.8],
          ],
          (x, y) => (y >= 11 ? PAL.bodySilver : PAL.footOrange)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 8, -4],
      [evenLo(lx - 3), evenLo(3), evenLo(-7)],
      [lx + 3, 10, 1],
      ({ rod }) => {
        rod(
          [
            [lx, 8, -4, 1.6],
            [lx, 4, -2, 1.5],
          ],
          PAL.footOrange
        );
      }
    );

    // Broad orange-red webbed duck paddle resting flush at y = 0..1 (survives LOD1 step=2 at y = 0)
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -2],
      [evenLo(lx - 5), 0, evenLo(-6)],
      [lx + 5, 6, 7],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4, -2, 1.5],
            [lx, 1, -1, 1.5],
          ],
          PAL.footOrange
        );
        // Fan-shaped 3-toed webbed orange duck foot at y = 0..1
        for (let z = -3; z <= 5; z++) {
          const halfW = z <= -1 ? 1 : Math.min(4, Math.round(1 + (z + 1) * 0.55));
          for (let dx = -halfW; dx <= halfW; dx++) {
            const isToe = dx === 0 || Math.abs(dx) === halfW;
            point(lx + dx, 0, z, isToe ? PAL.footOrange : PAL.footWeb);
            point(lx + dx, 1, z, isToe ? PAL.footBright : PAL.footWeb);
          }
        }
      }
    );
  }

  return wrapMallardHandle(rigHandle.complete());
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '芦苇绿头鸭',
    nameEn: 'Reed Mallard Duck',
    lore: '栖息于芦苇沼泽与清溪浅湾的雄性绿头鸭，翡翠绿金属光泽头颈配鲜明白色颈环，双翼展开时蓝紫翼镜熠熠生辉，善在浅水摇摆觅食与低空掠飞。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'duck', 'mallard', 'avian', 'waterfowl'],
    sizeTier: 'small_fauna',
    bodySizeM: 0.62,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: DUCK_MOTION_PROFILE,
        availableActions: DUCK_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '芦苇绿头鸭',
  nameEn: 'Reed Mallard Duck',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.135, y: 0, z: -0.325 }),
    max: Object.freeze({ x: 0.135, y: 0.4, z: 0.325 }),
  }),
  tags: Object.freeze(['fauna', 'wildlife', 'duck', 'mallard', 'avian', 'waterfowl']),
  eyeSockets: EYE_SOCKETS,
  motionProfile: DUCK_MOTION_PROFILE,
  availableActions: DUCK_AVAILABLE_ACTIONS,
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


function _i6w13RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w13WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w13RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}

function _i6w13SemPick(rgb, pal, fallback) {
  const r = (rgb >>> 16) & 255, g = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback, bestD = 1e12;
  for (let i = 0; i < pal.length; i += 2) {
    const h = pal[i];
    const dr = r - ((h >>> 16) & 255);
    const dg = g - ((h >>> 8) & 255);
    const db = b - (h & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = pal[i + 1]; }
  }
  return best;
}
