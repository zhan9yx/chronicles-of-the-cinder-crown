/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_duck.js
 * S5 Phase 2 (Wave P2F14 / Seat neon02) standalone V3.2 fauna module:
 * `c4_wildlife_duck` (pack_fauna_creature_families_wildlife).
 *
 * Avian waterfowl pond duck V3.2 sculpt:
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with layered coverts, iridescent cobalt speculum patch, white wing-bars,
 *   and dark tapering primary tips.
 * - Sleek curved S-neck (`neck_0` -> `neck_1`) with crisp white collar ring,
 *   iridescent emerald head, chestnut breast, finely banded cream-gray flanks,
 *   upturned drake tail curl (`tail_0`), and articulated broad flat orange bill
 *   via `oralSculpt` (`oral: mouth.meta`, supports `base` and `broad_bill` forms).
 * - Bipedal orange fan-webbed feet (`foot_L`, `foot_R`) grounded flat at `y = 0`,
 *   `motionFit` (`preset: 'humanoid'` L/R contacts), dual LOD (`LOD0` / `LOD1`),
 *   and full terrestrial, swimming, and avian flight animations.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { commitJoint } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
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
        -0.06,
        0.024,
        0.036
      ],
      "max": [
        -0.048,
        0.048,
        0.06
      ]
    },
    "center": [
      -0.054,
      0.036,
      0.048
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#3f8f6b",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.06,
        0.024,
        0.036
      ],
      "max": [
        0.072,
        0.048,
        0.06
      ]
    },
    "center": [
      0.066,
      0.036,
      0.048
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#3f8f6b",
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


export const ITEM_ID = 'c4_wildlife_duck';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE_M = 0.012;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.30, 0.22, 0.14]),
});

export const intelligenceTier = 'Low';

export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

const _W7B_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.06, 0.024, 0.036], max: [-0.048, 0.048, 0.06] }, center: [-0.054, 0.036, 0.048], facing: [-1, 0, 0], voxelSize: 0.012, pupilShape: 'Round', irisHex: '#3b2a1c', eyelidHex: '#3f8f6b', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.06, 0.024, 0.036], max: [0.072, 0.048, 0.06] }, center: [0.066, 0.036, 0.048], facing: [1, 0, 0], voxelSize: 0.012, pupilShape: 'Round', irisHex: '#3b2a1c', eyelidHex: '#3f8f6b', nocturnal: false },
]);


export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  attackStyle: 'beak_peck_spur',
  intelligenceTier,
  eyeProfile,
  emergentActions,
  idle: 'preen',
  strideHz: 1.55,
  wingAsymmetry: 0.08,
  glideRatio: 0.22,
  breathHz: 0.42,
  breath: 0.005,
  sway: 0.055,
  counter: 0.075,
  curiosity: 0.20,
  tailLag: 0.36,
  crestLag: 0.18,
  windup: 0.44,
  strike: 0.20,
  recovery: 0.46,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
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

// Bipedal webbed foot pivots sit at y = 3 voxels (0.036m); broad webs rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  headGreen: 0x1d6a49,
  headGreenHi: 0x2b8c62,
  headGreenDeep: 0x124731,
  neckRing: 0xf4f2ec,
  chestBrown: 0x7d3d24,
  chestDark: 0x5c2b18,
  bodyLight: 0xded9cf,
  bodyMid: 0xc4beb2,
  bodyStripe: 0x9b9487,
  backSlate: 0x625d55,
  rumpDark: 0x2d2c2e,
  tailCurl: 0x1a2622,
  wingCovert: 0x7a7165,
  wingMid: 0x5c554c,
  wingBarWhite: 0xf0ede6,
  speculumBlue: 0x1f4ca8,
  speculumHi: 0x356cd4,
  primaryDark: 0x343235,
  billOrange: 0xe69c24,
  billBright: 0xf2b53c,
  billEdge: 0xc27a18,
  billNail: 0x382a1e,
  footOrange: 0xe07824,
  footWeb: 0xd4671c,
  footShade: 0xb05214,
  eyeDark: 0x121010,
  eyeRim: 0x3f8f6b,
  billInner: 0x9e6318,
});

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Boat-shaped buoyant waterfowl body (-Z upturned rump to +Z rounded chestnut breast).
const trunkProfile = axialProfile([
  [-21, 17.6, 3.4, 3.0],
  [-17, 17.2, 6.8, 5.6],
  [-11, 16.6, 9.6, 7.6],
  [-3, 16.4, 10.6, 8.2],
  [5, 17.0, 10.2, 8.2],
  [12, 18.2, 8.8, 7.4],
  [17, 19.6, 6.4, 5.8],
  [20, 20.8, 4.4, 4.4],
]);

// Sleek curved waterfowl neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [8, 18.8, 5.4, 5.2],
  [13, 20.4, 4.8, 4.8],
  [17, 23.2, 4.2, 4.2],
  [19, 26.8, 3.8, 3.8],
  [20, 30.2, 3.6, 3.6],
  [21, 32.8, 3.8, 3.8],
]);

function makeHeadProfile(isBroad) {
  const bw = isBroad ? 1.4 : 0;
  return axialProfile([
    [13, 31.8, 4.2, 4.2],
    [17, 32.8, 4.8, 4.6],
    [21, 33.4, 5.2, 4.8],
    [25, 32.8, 4.4, 3.8],
    [28, 31.8, 3.4 + bw * 0.4, 2.2],
    [32, 31.4, 3.6 + bw * 0.9, 1.9],
    [36, 31.1, 3.5 + bw * 1.1, 1.7],
    [39, 31.0, 2.6 + bw * 0.6, 1.4],
  ]);
}

function shadeDuckBody(x, y, z, v, u) {
  const n = featherHash(x + 7, y + 19, z + 31);
  // Crisp chestnut-mahogany breast at the front
  if (z >= 7) {
    if (z >= 14 && v > 0.35) return PALETTE.chestDark;
    return n > 0.56 ? PALETTE.chestDark : PALETTE.chestBrown;
  }
  // Dark rump near tail base
  if (z <= -15) return PALETTE.rumpDark;
  // Charcoal-slate upper mantle back
  if (v > 0.48 && Math.abs(u) < 0.65) {
    return n > 0.52 ? PALETTE.backSlate : PALETTE.wingMid;
  }
  // Finely penciled cream-gray flank plumage banding
  const band = (Math.floor(y * 1.2 + z * 0.4) & 1) === 0;
  if (v < -0.35) return PALETTE.bodyLight;
  if (band && n > 0.38) return PALETTE.bodyStripe;
  return n > 0.55 ? PALETTE.bodyLight : PALETTE.bodyMid;
}

function shadeDuckNeck(x, y, z, v) {
  const n = featherHash(x + 3, y + 11, z + 17);
  // Signature crisp white collar ring encircling the mid-upper neck
  if (y >= 26 && y <= 28) return PALETTE.neckRing;
  if (y > 28) {
    if (v > 0.35) return PALETTE.headGreenHi;
    return n > 0.58 ? PALETTE.headGreenDeep : PALETTE.headGreen;
  }
  return n > 0.55 ? PALETTE.chestDark : PALETTE.chestBrown;
}

function shadeDuckHead(x, y, z, v, u) {
  const n = featherHash(x + 5, y + 13, z + 23);
  // Broad flat orange-yellow bill from z >= 26
  if (z >= 26) {
    if (z >= 37 && Math.abs(u) < 0.45 && v > 0.1) return PALETTE.billNail;
    if (v > 0.25 && Math.abs(u) < 0.65) return PALETTE.billBright;
    if (Math.abs(u) > 0.80 || v < -0.35) return PALETTE.billEdge;
    return PALETTE.billOrange;
  }
  // Iridescent emerald-green drake head
  if (v > 0.45 && Math.abs(u) < 0.55) return PALETTE.headGreenHi;
  if (v < -0.40) return PALETTE.headGreenDeep;
  return n > 0.60 ? PALETTE.headGreenHi : PALETTE.headGreen;
}

function sculptFourFoldWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, hugging upper flank)
  const shXLo = s < 0 ? -13 : 6;
  const shXHi = s < 0 ? -6 : 13;
  part(shoulder, 'torso', [s * 9, 19, 6], [shXLo, 14, 0], [shXHi, 24, 11], (draw) => {
    for (let z = 1; z <= 9; z++) {
      for (let y = 16; y <= 22; y++) {
        const dx = Math.abs(y - 19) * 0.32;
        const xBase = s * Math.round(9.4 + (1.4 - dx));
        draw.point(xBase, y, z, y >= 21 ? PALETTE.backSlate : PALETTE.wingCovert);
        draw.point(xBase - s, y, z, PALETTE.wingMid);
      }
    }
  });

  // 2. Wing Inner (secondary coverts + iridescent cobalt speculum patch + white wing-bars)
  const inXLo = s < 0 ? -14 : 7;
  const inXHi = s < 0 ? -7 : 14;
  part(inner, shoulder, [s * 10, 19, 1], [inXLo, 13, -10], [inXHi, 24, 4], (draw) => {
    for (let z = -9; z <= 2; z++) {
      for (let y = 15; y <= 22; y++) {
        const arch = Math.max(0, 1.3 - Math.abs(y - 18.5) * 0.28);
        const xOut = s * Math.round(9.8 + arch);
        let col = PALETTE.wingCovert;
        // Signature iridescent blue speculum patch framed by white feather bars
        if (z >= -6 && z <= -1 && y >= 16 && y <= 19) {
          if (z === -6 || z === -1) col = PALETTE.wingBarWhite;
          else col = y === 18 ? PALETTE.speculumHi : PALETTE.speculumBlue;
        } else if (y >= 21) {
          col = PALETTE.wingMid;
        }
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.wingMid);
      }
    }
  });

  // 3. Wing Wrist (folded alula & outer secondary overlap tapering toward tail)
  const wrXLo = s < 0 ? -13 : 6;
  const wrXHi = s < 0 ? -6 : 13;
  part(wrist, inner, [s * 9, 18, -9], [wrXLo, 13, -17], [wrXHi, 22, -7], (draw) => {
    for (let z = -16; z <= -8; z++) {
      const t = (-8 - z) / 8;
      const yMin = Math.round(15 + t * 2);
      const yMax = Math.round(21 - t * 1.5);
      const xOut = s * Math.round(9.4 - t * 2.0);
      for (let y = yMin; y <= yMax; y++) {
        draw.point(xOut, y, z, y === yMin ? PALETTE.wingBarWhite : PALETTE.wingMid);
        draw.point(xOut - s, y, z, PALETTE.primaryDark);
      }
    }
  });

  // 4. Wing Tip (dark tapering primary flight feathers resting neatly above rump)
  const tpXLo = s < 0 ? -10 : 3;
  const tpXHi = s < 0 ? -3 : 10;
  part(tip, wrist, [s * 7, 18, -16], [tpXLo, 15, -23], [tpXHi, 22, -14], (draw) => {
    draw.rod(
      [
        [s * 7.2, 18.4, -15.5, 1.9],
        [s * 5.6, 18.8, -18.8, 1.5],
        [s * 4.0, 19.2, -21.8, 1.0],
      ],
      PALETTE.primaryDark,
    );
  });
}

function sculptWebbedFoot(draw, cx, cz) {
  // Ankle joint at y = 3 descending cleanly to broad orange webbed sole at y = 0
  draw.rod(
    [
      [cx, 3.6, cz, 1.3],
      [cx, 1.2, cz + 0.6, 1.4],
    ],
    PALETTE.footOrange,
  );
  // Fan-shaped orange webbing resting flat at y = 0..1
  for (let dz = -1; dz <= 6; dz++) {
    const t = Math.max(0, dz / 6);
    const halfW = Math.round(1.2 + t * 2.8);
    for (let dx = -halfW; dx <= halfW; dx++) {
      const isToe = Math.abs(dx) === halfW || dx === 0;
      const col = isToe ? PALETTE.footOrange : PALETTE.footWeb;
      draw.point(cx + dx, 0, cz + dz, col);
      if (isToe && dz <= 4) {
        draw.point(cx + dx, 1, cz + dz, PALETTE.footShade);
      }
    }
  }
  // Tiny rear hallux toe
  draw.point(cx, 0, cz - 2, PALETTE.footShade);
  draw.point(cx, 1, cz - 2, PALETTE.footShade);
}

function quatAxisAngle(ax, ay, az, rad) {
  const h = rad * 0.5;
  const s = Math.sin(h);
  return [ax * s, ay * s, az * s, Math.cos(h)];
}

function quatMul(a, b) {
  return [
    a[0] * b[3] + a[3] * b[0] + a[1] * b[2] - a[2] * b[1],
    a[1] * b[3] + a[3] * b[1] + a[2] * b[0] - a[0] * b[2],
    a[2] * b[3] + a[3] * b[2] + a[0] * b[1] - a[1] * b[0],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}

function eulerXYZFromQuat(q) {
  const [x, y, z, w] = q;
  const m11 = 1 - 2 * (y * y + z * z);
  const m12 = 2 * (x * y - z * w);
  const m13 = 2 * (x * z + y * w);
  const m22 = 1 - 2 * (x * x + z * z);
  const m23 = 2 * (y * z - x * w);
  const m32 = 2 * (y * z + x * w);
  const m33 = 1 - 2 * (x * x + y * y);
  const ry = Math.asin(Math.max(-1, Math.min(1, m13)));
  if (Math.abs(m13) < 0.9999999) {
    return { x: Math.atan2(-m23, m33), y: ry, z: Math.atan2(-m12, m11) };
  }
  return { x: Math.atan2(m32, m22), y: ry, z: 0 };
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyDuckMotion(joints, t, clip, params) {
  const byName = jointsMap(joints);
  if (!byName) return;
  const elapsed = Math.max(0, params?.actionElapsed ?? params?.attackElapsed ?? t);
  const isWalk = clip === 'walk' || clip === 'run' || clip === 'backstep' || clip === 'prowl';
  const isRun = clip === 'run';
  const isAir = clip === 'fly' || clip === 'fly_flap' || clip === 'fly_glide' || clip === 'takeoff' || clip === 'land' || clip === 'attack_wing_gust';
  const air =
    clip === 'takeoff'
      ? smoothstep(elapsed / 0.65)
      : clip === 'land'
        ? 1 - smoothstep(elapsed / 0.65)
        : clip === 'attack_wing_gust'
          ? Math.sin(Math.min(1, elapsed / 0.9) * Math.PI)
          : isAir
            ? 1
            : 0;
  const hz = isRun ? 2.4 : motionProfile.strideHz;
  const phase = elapsed * Math.PI * 2 * hz;
  const waddle = isWalk ? (isRun ? 1.15 : 1.0) : 0;
  if (clip === 'preen') return;
  const isAttack = clip === 'attack' || clip === 'special';
  const flare = isAttack ? 0.28 * Math.sin(Math.min(1, (elapsed % 1.0) / 0.85) * Math.PI) : 0;
  const spreadAmt = Math.max(air, flare);
  const set = (name, rx, ry, rz) => {
    const j = byName[name];
    if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  if (clip === 'swim') {
    const stroke = Math.sin(elapsed * Math.PI * 2 * 1.45);
    const bob = Math.sin(elapsed * Math.PI * 2 * 0.9);
    const pelvis = byName.pelvis;
    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y - 0.015 + 0.008 * bob;
      pelvis.rotation.x = 0.06 + 0.04 * bob;
      pelvis.rotation.z = 0.05 * stroke;
      commitJoint(pelvis);
    }
    set('torso', 0.04 + 0.03 * bob, 0.04 * stroke, null);
    set('neck_0', -0.06 + 0.08 * bob, 0.06 * stroke, null);
    set('neck_1', 0.08 - 0.06 * bob, null, null);
    set('head', 0.04 * Math.cos(elapsed * 2.8), 0.1 * Math.sin(elapsed * 1.8), null);
    set('tail_0', 0.16 + 0.06 * bob, 0.18 * stroke, null);
    set('leg_L_upper', 0.55 + 0.48 * stroke, 0, 0);
    set('leg_L_lower', 0.35 + 0.25 * Math.max(0, stroke), 0, 0);
    set('foot_L', -0.35 - 0.22 * stroke, 0, 0);
    set('leg_R_upper', 0.55 - 0.48 * stroke, 0, 0);
    set('leg_R_lower', 0.35 + 0.25 * Math.max(0, -stroke), 0, 0);
    set('foot_R', -0.35 + 0.22 * stroke, 0, 0);
    return;
  }
  if (clip === 'dive') {
    const plunge = 0.5 + 0.5 * Math.sin(elapsed * Math.PI * 2 * 0.75);
    const kick = Math.sin(elapsed * Math.PI * 2 * 2.2);
    const pelvis = byName.pelvis;
    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y + 0.01 * plunge;
      pelvis.rotation.x = 0.36 + 0.24 * plunge;
      pelvis.rotation.z = 0.03 * kick;
      commitJoint(pelvis);
    }
    set('torso', 0.24 + 0.16 * plunge, null, null);
    set('neck_0', 0.28 + 0.22 * plunge, null, null);
    set('neck_1', 0.2 + 0.18 * plunge, null, null);
    set('head', 0.14 + 0.12 * plunge, null, null);
    set('tail_0', 0.45 + 0.2 * plunge, 0.1 * kick, null);
    set('leg_L_upper', 0.7 + 0.38 * kick, 0, 0);
    set('leg_L_lower', 0.42 + 0.2 * Math.max(0, kick), 0, 0);
    set('foot_L', -0.4 - 0.2 * kick, 0, 0);
    set('leg_R_upper', 0.7 - 0.38 * kick, 0, 0);
    set('leg_R_lower', 0.42 + 0.2 * Math.max(0, -kick), 0, 0);
    set('foot_R', -0.4 + 0.2 * kick, 0, 0);
    for (const [tag, s] of [['L', -1], ['R', 1]]) {
      set(`wing_${tag}_shoulder`, -0.22 * plunge, 0, s * -0.18);
    }
    return;
  }
  if (isWalk) {
    const step = Math.sin(phase);
    const liftL = Math.max(0, -step);
    const liftR = Math.max(0, step);
    const pelvis = byName.pelvis;
    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y + 0.008 * Math.abs(step) * waddle;
      pelvis.position.x = pelvis.pivotLocal.x + 0.012 * step * waddle;
      pelvis.rotation.z = 0.09 * step * waddle;
      pelvis.rotation.y = -0.08 * step * waddle;
      commitJoint(pelvis);
    }
    set('leg_L_upper', 0.42 * step * waddle - 0.18 * liftL, 0, 0);
    set('leg_L_lower', 0.34 * liftL * waddle, 0, 0);
    set('foot_L', -0.26 * step * waddle - 0.12 * liftL, 0, 0);
    set('leg_R_upper', -0.42 * step * waddle - 0.18 * liftR, 0, 0);
    set('leg_R_lower', 0.34 * liftR * waddle, 0, 0);
    set('foot_R', 0.26 * step * waddle - 0.12 * liftR, 0, 0);
    set('neck_0', 0.12 * Math.cos(phase * 2) * waddle, null, -0.05 * step * waddle);
    set('neck_1', -0.1 * Math.cos(phase * 2) * waddle, null, null);
    set('tail_0', 0.06 * Math.abs(step), 0.14 * step * waddle, null);
  }
  const flap =
    clip === 'fly_glide'
      ? 0.08 * Math.sin(elapsed * 2.4)
      : air > 0.01
        ? 0.56 * Math.sin(elapsed * 10.5)
        : 0.03 * Math.sin(phase);
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const sh = byName[`wing_${tag}_shoulder`];
    if (sh) {
      if (spreadAmt <= 0.01) {
        sh.rotation.x = 0.02 * Math.sin(phase) * waddle;
        sh.rotation.y = 0;
        sh.rotation.z = s * (-0.03 + 0.03 * flap);
      } else {
        const q1 = quatAxisAngle(0, 0, 1, s * (0.14 * air + flap * spreadAmt));
        const q2 = quatAxisAngle(0, 1, 0, -s * 1.38 * spreadAmt);
        const q3 = quatAxisAngle(0, 0, 1, s * 1.42 * air);
        const e = eulerXYZFromQuat(quatMul(quatMul(q1, q2), q3));
        sh.rotation.x = e.x;
        sh.rotation.y = e.y;
        sh.rotation.z = e.z;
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

function wrapDuckHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateDuck(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyDuckMotion(handle.joints, t, clip, params);
    return out;
  };
  handle.bindMotion = function bindDuckMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateDuck(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyDuckMotion(driver.handle?.joints, t, clip, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const isBroad = ctx.form === 'broad_bill';
  const headProfile = makeHeadProfile(isBroad);
  const hinge = [0, 31, 24];
  const billLip = (z) => Math.round(31.2 - Math.max(0, z - 26) * 0.04);

  const DUCK_ORAL = Object.freeze({ back: 25, tip: 31, palate: 0xb85848, tongue: 0xd46e5e, throat: 0x351d29 });
  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: DUCK_ORAL,
    motionProfile,
    motionFit,
    availableActions,
    limits: {
      jaw: { rx: [0, 0.26] },
      wing_L_shoulder: { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] },
      wing_R_shoulder: { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] },
    },
  });

  const _duckDist = (rgb, hex) => {
    const dr = ((rgb >>> 16) & 255) - ((hex >>> 16) & 255);
    const dg = ((rgb >>> 8) & 255) - ((hex >>> 8) & 255);
    const db = (rgb & 255) - (hex & 255);
    return dr * dr + dg * dg + db * db;
  };
  const _duckBillHex = [PALETTE.billOrange, PALETTE.billBright, PALETTE.billEdge, PALETTE.billNail, PALETTE.billInner];
  _w13WrapBones(
    model,
    (n) => /leg|foot|toe|web|tarsus/i.test(n) ? 'scale' : /beak|bill|jaw/i.test(n) ? 'plaster' : 'feather',
    (n, r, g, b, p) => {
      if (/leg|foot|toe|web|tarsus/i.test(n)) return 'scale';
      if (/beak|bill|jaw/i.test(n)) return 'plaster';
      if (/head/i.test(n)) {
        const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
        if (_duckBillHex.some((h) => _duckDist(rgb, h) <= 225)) return 'plaster';
      }
      return p === 'plaster' || p === 'scale' ? p : 'feather';
    },
  );
  const part = sculptor(model);

  // 1. Buoyant Rear Hull / Pelvis
  part('pelvis', 'root', [0, 16, -8], [-12, 8, -23], [12, 26, 6], (draw) => {
    draw.loft(trunkProfile, -21, 2, shadeDuckBody);
    const [cyP, rxP, ryP] = trunkProfile(2);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zc = 2 + dz;
      draw.loft(() => [cyP, Math.max(1, rxP * sc), Math.max(1, ryP * sc)], zc, zc, shadeDuckBody);
    }
  });

  // 2. Boat-Shaped Torso & Chestnut Breast
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.26, 2);
  part('torso', 'pelvis', [0, 17, -2], [-12, 8, -10], [12, 27, 22], (draw) => {
    draw.loft(trunkProfile, -2, 20, shadeDuckBody);
    torsoPlug.draw(draw.loft, PALETTE.bodyMid);
  });

  // 3. Upturned Duck Tail with Signature Curled Drake Plume
  part('tail_0', 'pelvis', [0, 18, -20], [-5, 14, -29], [5, 25, -17], (draw) => {
    draw.rod(
      [
        [0, 17.8, -19.5, 3.0],
        [0, 18.8, -23.0, 2.3],
        [0, 20.2, -26.5, 1.5],
        [0, 21.0, -28.0, 0.9],
      ],
      PALETTE.rumpDark,
    );
    // Curled iridescent-black drake tail feather arching forward over the rump
    draw.point(0, 22, -25, PALETTE.tailCurl);
    draw.point(0, 23, -24, PALETTE.tailCurl);
    draw.point(0, 23, -23, PALETTE.tailCurl);
    draw.point(0, 22, -22, PALETTE.tailCurl);
  });

  // 4. Lower Curved Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 14, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 21, 14], [-6, 15, 8], [6, 29, 21], (draw) => {
    draw.loft(neckProfile, 12, 19, shadeDuckNeck);
    neck0Plug.draw(draw.loft, PALETTE.chestDark);
  });

  // 5. Upper Curved Neck (`neck_1`) with Crisp White Collar Ring
  const neck1Plug = loftSocketPlug(neckProfile, 18, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 26, 18], [-6, 22, 13], [6, 36, 24], (draw) => {
    draw.loft(neckProfile, 17, 21, shadeDuckNeck);
    neck1Plug.draw(draw.loft, PALETTE.chestBrown);
  });

  // 6. Iridescent Emerald Head + Upper Broad Flat Orange Bill (clean keratin, zero pink cheeks)
  const headPlug = loftSocketPlug(headProfile, 19, -1, 0.40, 2);
  sculptBoneWithMat(model, 'head', 'neck_1', [0, 32, 19], [-8, 26, 12], [8, 39, 41], (draw) => {
    draw.loft(headProfile, 16, 39, (x, y, z, v, u) => {
      if (z >= 26 && y < billLip(z)) return null;
      return shadeDuckHead(x, y, z, v, u);
    });
    headPlug.draw(draw.loft, PALETTE.headGreenDeep);
    // Nostrils near the upper bill base
    draw.point(-1, 33, 29, PALETTE.billNail);
    draw.point(1, 33, 29, PALETTE.billNail);
    // Exact mirror-symmetric lodStep: 2 dark obsidian eyes around x=0 border (lo=[-8,26,12]):
    // L: x=[-4,-3] (bin 2, [-0.048,-0.024]), R: x=[2,3] (bin 5, [+0.024,+0.048]), y=[34,35], z=[22,24].
    for (const [x0, x1] of [[-4, -3], [2, 3]]) {
      const s = x0 < 0 ? -1 : 1;
      for (let y = 34; y <= 38; y++) {
        for (let z = 22; z <= 26; z++) {
          for (const dx of [2, 3, 4, 5, 6]) draw.clear(s * dx, y, z);
        }
      }
      for (let x = x0; x <= x1; x++) {
        for (let y = 34; y <= 35; y++) {
          for (let z = 22; z <= 24; z++) {
            draw.point(x, y, z, PALETTE.eyeDark, 'eye_cornea');
          }
        }
      }
      // Clean symmetric emerald brow cap flush with eye bin (no protruding notch)
      for (let x = x0; x <= x1; x++) {
        for (let y = 36; y <= 37; y++) {
          for (let z = 22; z <= 23; z++) {
            draw.point(x, y, z, PALETTE.headGreenDeep, 'eyelid_skin');
          }
        }
      }
    }
    // Interior-only throat bulkhead at z = 24 (enclosed in emerald skull) + vaulted interior palate at bill base z = 27..28
    for (let x = -2; x <= 2; x++) {
      for (let y = 29; y <= 33; y++) draw.point(x, y, 24, DUCK_ORAL.throat);
      draw.point(x, 28, 24, PALETTE.headGreenDeep);
    }
    for (let z = 27; z <= 28; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 33 : ax === 1 ? 31 : 30;
        for (let y = 27; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, roofY, z, DUCK_ORAL.palate);
          draw.point(0, roofY + 1, z, PALETTE.headGreenDeep);
        } else {
          for (let y = roofY; y <= 33; y++) draw.point(x, y, z, PALETTE.headGreenDeep);
        }
      }
    }
    draw.point(0, 33, 29, PALETTE.billOrange);
    for (const s of [-1, 1]) draw.point(s * 3, 29, 24, PALETTE.headGreenDeep);
  });

  // 7. Articulated Lower Flat Keratin Bill (`jaw`) with tucked interior hinge core
  sculptBoneWithMat(model, 'jaw', 'head', hinge, [-6, 28, 24], [6, 33, 40], (draw) => {
    for (let z = 24; z <= 26; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 30; y <= 31; y++) draw.point(x, y, z, PALETTE.headGreenDeep);
      }
    }
    draw.loft(headProfile, 27, 38, (x, y, z) => {
      if (y >= billLip(z)) return null;
      return z >= 36 ? PALETTE.billEdge : PALETTE.billOrange;
    });
    for (let z = 27; z <= 28; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = ax === 0 ? 29 : ax === 1 ? 30 : 32;
        for (let y = topY + 1; y <= 33; y++) draw.clear(x, y, z);
        draw.point(x, 28, z, PALETTE.headGreenDeep);
        if (ax === 0) {
          draw.point(0, topY, z, DUCK_ORAL.tongue);
        } else {
          for (let y = 29; y <= topY; y++) draw.point(x, y, z, PALETTE.billOrange);
        }
      }
    }
    draw.point(0, 29, 29, PALETTE.billOrange);
  });

  // 8-15. Mandatory 4-Segment Folded Wings on Left and Right Sides
  sculptFourFoldWing(part, -1);
  sculptFourFoldWing(part, 1);

  // 16-21. Bipedal Waterfowl Legs & Orange Webbed Feet grounded strictly at y = 0
  // Natural avian backward knee bend (hipZ -> kneeZ -> footZ) provides a clean non-degenerate IK plane.
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 5;
    const hipZ = -2;
    const kneeZ = -4;
    const footZ = -1;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    part(upperName, 'pelvis', [cx, 12, hipZ], [cx - 4, 7, kneeZ - 3], [cx + 4, 16, hipZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 13.8, hipZ, 2.8],
          [cx, 10.8, hipZ - 1.0, 2.2],
          [cx, 8.4, kneeZ, 1.7],
        ],
        PALETTE.bodyMid,
      );
    });

    // Lower orange tarsus slopes forward from avian ankle to foot, ending cleanly at y >= 4
    part(lowerName, upperName, [cx, 8, kneeZ], [cx - 3, 4, kneeZ - 2], [cx + 3, 10, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 8.8, kneeZ, 1.5],
          [cx, 6.4, (kneeZ + footZ) * 0.5, 1.4],
          [cx, 4.8, footZ - 0.5, 1.3],
        ],
        PALETTE.footOrange,
      );
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 5, 0, footZ - 3], [cx + 5, 5, footZ + 8], (draw) => {
      sculptWebbedFoot(draw, cx, footZ);
    });
  }

  const handle = model.complete();
  handle.motionFit = motionFit;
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
  return wrapDuckHandle(handle);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.18, y: 0, z: -0.36 }),
  max: Object.freeze({ x: 0.18, y: 0.48, z: 0.50 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.20,
  height: 0.46,
  center: Object.freeze({ x: 0, y: 0.23, z: 0 }),
});

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '池畔家鸭',
    nameEn: 'Pond Duck',
    lore: '游弋于浅溪芦苇与池塘岸边的彩羽水禽，翠绿虹彩头颈配雪白领环与栗红胸羽，四段折叠翼间藏有钴蓝翼镜，扁阔橙喙频频戏水啄食，橙色大蹼稳健涉水迈步。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'small_fauna', 'terrestrial', 'duck', 'waterfowl', 'avian'],
    rigCategory: 'avian_winged',
    sizeTier: 'small_fauna',
    bodySizeM: 0.58,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, matKey = 1) => g.set(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c, color, matKey);
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const rod = (nodes, color, matKey = 1) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44, matKey },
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
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '池畔家鸭',
  nameEn: 'Pond Duck',
  lore: '游弋于浅溪芦苇与池塘岸边的彩羽水禽，翠绿虹彩头颈配雪白领环与栗红胸羽，四段折叠翼间藏有钴蓝翼镜，扁阔橙喙频频戏水啄食，橙色大蹼稳健涉水迈步。',
  category: 'fauna',
  subCategory: 'waterfowl',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'duck',
    ranks: Object.freeze(['adult']),
    forms: Object.freeze(['base', 'broad_bill']),
  }),
  tags: Object.freeze([
    'fauna',
    'small_fauna',
    'terrestrial',
    'duck',
    'waterfowl',
    'avian',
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
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    eyeProfile,
    intelligenceTier,
    emergentActions,
    rigCategory: 'avian_winged',
    sizeTier: 'small_fauna',
    bodySizeM: 0.58,
    withersHeightM: 0.44,
    shoulderHeightM: 0.44,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
