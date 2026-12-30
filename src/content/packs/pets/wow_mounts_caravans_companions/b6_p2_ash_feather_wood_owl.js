/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/b6_p2_ash_feather_wood_owl.js
 * S5 Phase 2 (Wave P2F17 / Seat neon02) standalone V3.2 companion avian module:
 * `c6_mnt_ash_feather_wood_owl` (pack_c6_wow_mounts_caravans_companions).
 *
 * Ash-feather woodland owl V3.2 sculpt:
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with ash-brown mottled covert barring and soft primary flight tips.
 * - Broad rounded owl head with sculpted pale facial disc, dark facial rim,
 *   large forward-facing golden-amber eyes, expressive feathered ear tufts
 *   (`ear_L`, `ear_R`), and hooked raptor beak articulated via `oralSculpt`
 *   (`oral: mouth.meta`).
 * - Barred cream-and-umber breast, ash-mottled mantle, barred tail (`tail_0`),
 *   feathered owl legs (`leg_{L,R}_{upper,lower}`, right tarsus carrying a
 *   miniature leather-and-brass message ring), and strong curved talons
 *   (`foot_L`, `foot_R`) grounded flat at `y = 0`.
 * - Calibrated `motionFit` (`preset: 'humanoid'`, L/R talon contacts), dual
 *   LOD (`LOD0` / `LOD1`), and full perch/flight/watch animations.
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
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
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
      eyeGlow01: 0.6,
      eyeGlowHex: "#f7c234",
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
        -0.044,
        0,
        0.088
      ],
      "max": [
        -0.011,
        0.033,
        0.099
      ]
    },
    "center": [
      -0.0275,
      0.0165,
      0.0935
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b724",
    "eyelidHex": "#463d35",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b724",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.022,
        0,
        0.088
      ],
      "max": [
        0.055,
        0.033,
        0.099
      ]
    },
    "center": [
      0.0385,
      0.0165,
      0.0935
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b724",
    "eyelidHex": "#463d35",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b724",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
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


export const ITEM_ID = 'c6_mnt_ash_feather_wood_owl';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE_M = 0.011;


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
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.52,
  moodTint: Object.freeze([0.95, 0.72, 0.14]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.044, 0, 0.088], max: [-0.011, 0.033, 0.099] }, center: [-0.0275, 0.0165, 0.0935], facing: [0, 0, 1], voxelSize: 0.011, pupilShape: 'VerticalSlit', irisHex: '#f2b724', eyelidHex: '#463d35', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.022, 0, 0.088], max: [0.055, 0.033, 0.099] }, center: [0.0385, 0.0165, 0.0935], facing: [0, 0, 1], voxelSize: 0.011, pupilShape: 'VerticalSlit', irisHex: '#f2b724', eyelidHex: '#463d35', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.5,
  wingAsymmetry: 0.05,
  glideRatio: 0.48,
  wingLag: 0.56,
  breathHz: 0.36,
  breath: 0.005,
  sway: 0.042,
  counter: 0.062,
  curiosity: 0.28,
  tailLag: 0.36,
  crestLag: 0.22,
  windup: 0.44,
  strike: 0.20,
  recovery: 0.46,
});

export const availableActions = Object.freeze([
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
  'special',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Raptor talon foot pivots sit at y = 3 voxels (0.033m); talons rest flat at y = 0.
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
  ashBark: 0x6b6055,
  ashMid: 0x82766a,
  ashLight: 0xa3978a,
  ashDark: 0x463d35,
  ashDeep: 0x2f2823,
  breastCream: 0xd9cfc0,
  breastBar: 0x5c4f43,
  discCream: 0xe3dacb,
  discShade: 0xc4b8a6,
  discRim: 0x3b312a,
  tuftDark: 0x362d26,
  tuftTip: 0x52453b,
  eyeGold: 0xf2b724,
  eyeAmber: 0xd98a18,
  eyePupil: 0x121010,
  beakRidge: 0x8f7646,
  beakHorn: 0x4f463a,
  beakTip: 0x201c18,
  legFeather: 0xc9bfb0,
  toeGray: 0x73695e,
  talonDark: 0x1d1a18,
  strapLeather: 0x6b3e22,
  brassRing: 0xd4a438,
});

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Stout perched owl trunk (-Z tapered rump to +Z rounded barred chest).
const trunkProfile = axialProfile([
  [-14, 15.6, 3.0, 2.8],
  [-10, 17.2, 6.4, 6.0],
  [-4, 19.2, 8.8, 8.6],
  [2, 21.0, 9.2, 9.2],
  [7, 22.8, 8.4, 8.6],
  [11, 24.4, 6.6, 6.8],
  [14, 25.8, 4.8, 5.0],
]);

// Short thick owl neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [-4, 22.8, 6.4, 6.2],
  [2, 23.6, 6.4, 6.2],
  [6, 25.4, 6.2, 6.0],
  [9, 27.6, 6.0, 5.8],
  [11, 29.8, 6.0, 5.8],
]);

// Broad rounded owl skull with sculpted flat facial disc and compact hooked beak (+Z).
const headProfile = axialProfile([
  [-4, 29.0, 6.2, 6.0],
  [2, 29.6, 6.4, 6.2],
  [6, 31.2, 7.8, 7.2],
  [10, 32.0, 8.2, 7.4],
  [14, 31.6, 7.4, 6.6],
  [17, 30.4, 4.8, 4.4],
  [19, 29.4, 2.0, 2.2],
  [21, 28.4, 1.2, 1.5],
  [22, 27.6, 0.8, 1.0],
]);

function shadeOwlBody(x, y, z, v, u) {
  const n = featherHash(x + 7, y + 19, z + 31);
  // Barred cream-and-umber owl breast on front/ventral chest
  if (z >= 1 && v < 0.25) {
    const bar = (Math.floor(y * 0.9 + Math.abs(x) * 0.2) % 3) === 0;
    if (bar && n > 0.28) return PALETTE.breastBar;
    return n > 0.55 ? PALETTE.breastCream : PALETTE.ashLight;
  }
  // Ash-brown mottled bark camouflage across dorsal mantle
  if (n > 0.72) return PALETTE.ashLight;
  if (n < 0.24) return PALETTE.ashDark;
  if (v > 0.45 && Math.abs(u) < 0.50) return PALETTE.ashBark;
  return PALETTE.ashMid;
}

function shadeOwlHead(x, y, z, v, u) {
  const n = featherHash(x + 11, y + 17, z + 23);
  // Compact downward-hooked dark horn owl beak
  if (z >= 18) {
    return z >= 21 ? PALETTE.beakTip : PALETTE.beakHorn;
  }
  // Sculpted pale round facial disc on the front plane of the owl head
  if (z >= 13 && Math.abs(u) < 0.86 && v > -0.62 && v < 0.68) {
    const rDisc = Math.hypot(u * 1.05, (v - 0.05) * 1.25);
    if (rDisc > 0.74 && rDisc < 0.94) return PALETTE.discRim;
    if (rDisc <= 0.74) return n > 0.52 ? PALETTE.discCream : PALETTE.discShade;
  }
  if (n > 0.68) return PALETTE.ashLight;
  if (n < 0.25) return PALETTE.ashDark;
  return PALETTE.ashBark;
}

function sculptFourFoldOwlWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, broad mottled shoulder arch)
  const shXLo = s < 0 ? -12 : 5;
  const shXHi = s < 0 ? -5 : 12;
  part(shoulder, 'torso', [s * 8, 22, 3], [shXLo, 16, -2], [shXHi, 27, 8], (draw) => {
    for (let z = -1; z <= 7; z++) {
      for (let y = 17; y <= 25; y++) {
        const arch = Math.max(0, 1.4 - Math.abs(y - 21) * 0.26);
        const xOut = s * Math.round(8.4 + arch);
        const bar = ((y + z) & 3) === 0;
        draw.point(xOut, y, z, bar ? PALETTE.ashLight : PALETTE.ashBark);
        draw.point(xOut - s, y, z, PALETTE.ashDark);
      }
    }
  });

  // 2. Wing Inner (barred ash-brown secondary coverts hugging the rounded flank)
  const inXLo = s < 0 ? -13 : 6;
  const inXHi = s < 0 ? -6 : 13;
  part(inner, shoulder, [s * 9, 21, -1], [inXLo, 14, -10], [inXHi, 26, 2], (draw) => {
    for (let z = -9; z <= 1; z++) {
      for (let y = 15; y <= 24; y++) {
        const arch = Math.max(0, 1.4 - Math.abs(y - 19.5) * 0.24);
        const xOut = s * Math.round(8.6 + arch);
        let col = PALETTE.ashMid;
        if ((y % 3) === 0) col = PALETTE.ashDark;
        else if (((y + z) % 4) === 0) col = PALETTE.ashLight;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.ashBark);
      }
    }
  });

  // 3. Wing Wrist (tapering outer secondaries curving down-back over the rump)
  const wrXLo = s < 0 ? -11 : 4;
  const wrXHi = s < 0 ? -4 : 11;
  part(wrist, inner, [s * 8, 18, -9], [wrXLo, 11, -16], [wrXHi, 21, -7], (draw) => {
    for (let z = -15; z <= -8; z++) {
      const t = (-8 - z) / 7;
      const yMin = Math.round(12 + t * 1.5);
      const yMax = Math.round(19 - t * 2.0);
      const xOut = s * Math.round(8.0 - t * 2.2);
      for (let y = yMin; y <= yMax; y++) {
        const col = (z % 2 === 0) ? PALETTE.ashDark : PALETTE.ashBark;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.ashDeep);
      }
    }
  });

  // 4. Wing Tip (rounded dark-barred primary feathers tucked cleanly above tail)
  const tpXLo = s < 0 ? -8 : 2;
  const tpXHi = s < 0 ? -2 : 8;
  part(tip, wrist, [s * 5, 15, -15], [tpXLo, 11, -21], [tpXHi, 18, -13], (draw) => {
    draw.rod(
      [
        [s * 5.6, 15.2, -14.5, 1.8],
        [s * 4.2, 13.8, -17.4, 1.4],
        [s * 2.6, 12.6, -20.0, 1.0],
      ],
      PALETTE.ashDeep,
    );
  });
}

function sculptOwlTalonFoot(draw, cx, cz) {
  // Feathered ankle at y = 3 descending into strong curved zygodactyl raptor talons at y = 0
  draw.rod(
    [
      [cx, 3.8, cz, 1.5],
      [cx, 1.4, cz + 0.4, 1.4],
    ],
    PALETTE.legFeather,
  );
  // Strong splayed toes with dark curved gripping talons flat at y = 0
  for (const [dxEnd, dzEnd] of [[-2, 4], [0, 5], [2, 4]]) {
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      const px = Math.round(cx + dxEnd * t);
      const pz = Math.round(cz + dzEnd * t);
      draw.point(px, 0, pz, k >= 3 ? PALETTE.talonDark : PALETTE.toeGray);
      if (k === 1 || k === 2) draw.point(px, 1, pz, PALETTE.toeGray);
    }
  }
  // Strong rear gripping talon
  draw.point(cx, 0, cz - 1, PALETTE.toeGray);
  draw.point(cx, 1, cz - 1, PALETTE.toeGray);
  draw.point(cx, 0, cz - 2, PALETTE.talonDark);
  draw.point(cx, 0, cz - 3, PALETTE.talonDark);
}

function qMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}
function composeZYZToEulerXYZ(az1, ay, az2) {
  const q1 = [0, 0, Math.sin(az1 * 0.5), Math.cos(az1 * 0.5)];
  const q2 = [0, Math.sin(ay * 0.5), 0, Math.cos(ay * 0.5)];
  const q3 = [0, 0, Math.sin(az2 * 0.5), Math.cos(az2 * 0.5)];
  const [x, y, z, w] = qMul(qMul(q1, q2), q3);
  const m11 = 1 - 2 * (y * y + z * z), m12 = 2 * (x * y - z * w), m13 = 2 * (x * z + y * w);
  const m22 = 1 - 2 * (x * x + z * z), m23 = 2 * (y * z - x * w);
  const m32 = 2 * (y * z + x * w), m33 = 1 - 2 * (x * x + y * y);
  const ey = Math.asin(Math.max(-1, Math.min(1, m13)));
  let ex, ez;
  if (Math.abs(m13) < 0.9999999) {
    ex = Math.atan2(-m23, m33);
    ez = Math.atan2(-m12, m11);
  } else {
    ex = Math.atan2(m32, m22);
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

function applyOwlMotion(joints, t, clip, params) {
  if (clip === 'preen' || clip === 'doze' || clip === 'sleep' || clip === 'tantrum' || clip === 'flee_panic') return;
  const byName = jointsMap(joints);
  if (!byName) return;
  const elapsed = Math.max(0, params?.actionElapsed ?? params?.attackElapsed ?? t);
  const isWalk = clip === 'walk' || clip === 'run' || clip === 'backstep';
  const isRun = clip === 'run';
  const isAir = clip === 'fly' || clip === 'fly_flap' || clip === 'fly_glide' || clip === 'takeoff' || clip === 'land' || clip === 'attack_wing_gust';
  const air =
    clip === 'takeoff'
      ? smoothstep(elapsed / 0.7)
      : clip === 'land'
        ? 1 - smoothstep(elapsed / 0.7)
        : clip === 'attack_wing_gust'
          ? Math.sin(Math.min(1, elapsed / 0.9) * Math.PI)
          : isAir
            ? 1
            : 0;
  const hz = isRun ? 2.2 : motionProfile.strideHz;
  const phase = elapsed * Math.PI * 2 * hz;
  const walkAmt = isWalk ? (isRun ? 1.15 : 1.0) : 0;
  const isAttack = clip === 'attack' || clip === 'special';
  const flare = isAttack ? 0.36 * Math.sin(Math.min(1, (elapsed % 1.0) / 0.85) * Math.PI) : 0;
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
      pelvis.position.y = pelvis.pivotLocal.y + 0.008 * Math.abs(step) * walkAmt;
      pelvis.rotation.z = 0.08 * step * walkAmt;
      pelvis.rotation.y = -0.06 * step * walkAmt;
      commitJoint(pelvis);
    }
    set('leg_L_upper', 0.42 * step * walkAmt - 0.16 * liftL, 0, 0);
    set('leg_L_lower', 0.34 * liftL * walkAmt, 0, 0);
    set('foot_L', -0.24 * step * walkAmt - 0.1 * liftL, 0, 0);
    set('leg_R_upper', -0.42 * step * walkAmt - 0.16 * liftR, 0, 0);
    set('leg_R_lower', 0.34 * liftR * walkAmt, 0, 0);
    set('foot_R', 0.24 * step * walkAmt - 0.1 * liftR, 0, 0);
    // Keep owl head steady and attentive while body sways
    set('head', 0.06 * Math.cos(phase * 2) * walkAmt, 0.08 * step * walkAmt, -0.06 * step * walkAmt);
    set('tail_0', -0.05 * Math.abs(step), 0.1 * step * walkAmt, null);
  }
  const flap =
    clip === 'fly_glide'
      ? 0.05 * Math.sin(elapsed * 2.0)
      : air > 0.01
        ? 0.54 * Math.sin(elapsed * 8.0)
        : 0.02 * Math.sin(phase);
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const sh = byName[`wing_${tag}_shoulder`];
    if (sh) {
      if (spreadAmt <= 0.01) {
        sh.rotation.x = 0.02 * Math.sin(phase) * walkAmt;
        sh.rotation.y = 0;
        sh.rotation.z = s * (-0.02 + 0.02 * flap);
      } else {
        const e = composeZYZToEulerXYZ(s * (0.14 * air + flap * spreadAmt), -s * 1.42 * spreadAmt, s * 1.42 * air);
        sh.rotation.x = e.x;
        sh.rotation.y = e.y;
        sh.rotation.z = e.z;
      }
      commitJoint(sh);
    }
    set(`wing_${tag}_inner`, 0, 0, spreadAmt > 0.01 ? s * 0.22 * flap * air : 0);
    set(`wing_${tag}_wrist`, 0, 0, spreadAmt > 0.01 ? s * 0.16 * flap * air : 0);
    set(`wing_${tag}_tip`, 0, 0, spreadAmt > 0.01 ? s * 0.12 * flap * air : 0);
  }
  const jaw = byName.jaw;
  if (jaw && jaw.rotation.x > 0.22) {
    jaw.rotation.x = 0.22;
    commitJoint(jaw);
  }
}

function wrapOwlHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateOwl(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyOwlMotion(handle.joints, t, clip, params);
    return out;
  };
  handle.bindMotion = function bindOwlMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateOwl(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyOwlMotion(driver.handle?.joints, t, clip, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 27, 13];
  const oralMeta = Object.freeze({
    back: 16,
    tip: 21,
    palate: 0x5c3a3e,
    tongue: 0x7a484e,
    throat: 0x351d29,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: oralMeta,
    motionProfile,
    motionFit,
    availableActions,
    limits: {
      jaw: { rx: [0, 0.48] },
      wing_L_shoulder: { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] },
      wing_R_shoulder: { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] },
    },
  });
  const _pbrOrigBone = model.bone.bind(model);
const _i6w14WoodOwlLut = new Map([
  [PALETTE.ashBark, 'feather'],
  [PALETTE.ashMid, 'feather'],
  [PALETTE.ashLight, 'feather'],
  [PALETTE.ashDark, 'feather'],
  [PALETTE.ashDeep, 'feather'],
  [PALETTE.breastCream, 'feather'],
  [PALETTE.breastBar, 'feather'],
  [PALETTE.discCream, 'feather'],
  [PALETTE.discShade, 'feather'],
  [PALETTE.discRim, 'feather'],
  [PALETTE.tuftDark, 'feather'],
  [PALETTE.tuftTip, 'feather'],
  [PALETTE.legFeather, 'feather'],
  [PALETTE.beakRidge, 'plaster'],
  [PALETTE.beakHorn, 'plaster'],
  [PALETTE.beakTip, 'plaster'],
  [PALETTE.toeGray, 'scale'],
  [PALETTE.talonDark, 'plaster'],
  [PALETTE.strapLeather, 'fur'],
  [PALETTE.brassRing, 'brass'],
]);
const _pbrClassify = (_name, rgb, curKey) => _i6w14WoodOwlLut.get(rgb) || curKey || 'feather';
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'feather';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        const _curSlot = _v >>> 24;
        if (!_v || _curSlot === 0) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _pbrClassify(_nm, _rgb, _curKey);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
model.bone = _pbrBone;
  const part = sculptor(model);

  // 1. Rounded Rear Body / Pelvis
  part('pelvis', 'root', [0, 17, -5], [-11, 9, -17], [11, 29, 6], (draw) => {
    draw.loft(trunkProfile, -14, 2, shadeOwlBody);
    const [cy, rx, ry] = trunkProfile(2);
    for (let k = 1; k <= 3; k++) {
      const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
      const z = 2 + k;
      draw.loft(() => [cy, Math.max(1.0, rx * s), Math.max(1.0, ry * s)], z, z, shadeOwlBody);
    }
  });

  // 2. Stout Barred-Breast Owl Torso
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.26, 2);
  part('torso', 'pelvis', [0, 20, -2], [-11, 10, -8], [11, 33, 16], (draw) => {
    draw.loft(trunkProfile, -2, 14, shadeOwlBody);
    torsoPlug.draw(draw.loft, PALETTE.ashDark);
  });

  // 3. Barred Woodland Owl Tail (`tail_0`)
  part('tail_0', 'pelvis', [0, 15, -13], [-7, 7, -25], [7, 18, -11], (draw) => {
    for (let z = -23; z <= -12; z++) {
      const t = (-12 - z) / 11;
      const halfW = Math.round(2.4 + t * 2.8);
      const yMid = Math.round(14.8 - t * 5.2);
      const isBar = (Math.abs(z) % 3) === 0;
      for (let x = -halfW; x <= halfW; x++) {
        const col = isBar ? PALETTE.ashDeep : PALETTE.ashBark;
        draw.point(x, yMid, z, col);
        draw.point(x, yMid + 1, z, isBar ? PALETTE.ashDark : PALETTE.ashMid);
      }
    }
  });

  // 4. Short Thick Swiveling Owl Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 6, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 25, 6], [-8, 19, 1], [8, 35, 13], (draw) => {
    draw.loft(neckProfile, 4, 11, shadeOwlBody);
    neck0Plug.draw(draw.loft, PALETTE.ashDark);
  });

  // 5. Broad Rounded Owl Head with Sculpted Facial Disc, Large Golden-Amber Eyes, and Hooked Upper Beak
  const headPlug = loftSocketPlug(headProfile, 8, -1, 0.40, 2);
  sculptMatBone(model, 'head', 'neck_0', [0, 31, 8], [-10, 24, 1], [10, 41, 24], (draw) => {
    draw.loft(headProfile, 5, 17, shadeOwlHead);
    headPlug.draw(draw.loft, PALETTE.ashDark);
    // Option B micro-recessed forward-facing golden-amber owl eyes inside sculpted facial disc
    for (const s of [-1, 1]) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          draw.clear(s * 3 + dx, 32 + dy, 17);
          draw.clear(s * 3 + dx, 32 + dy, 18);
          draw.point(s * 3 + dx, 32 + dy, 14, PALETTE.eyePupil);
        }
      }
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const isSlit = dx === 0;
          const col = isSlit ? (dy === 1 ? 0xfff8d6 : PALETTE.eyePupil) : (dy === 0 ? PALETTE.eyeGold : PALETTE.eyeAmber);
          draw.point(s * 3 + dx, 32 + dy, 15, col, 'eye_cornea');
          draw.point(s * 3 + dx, 32 + dy, 16, col, 'eye_cornea');
        }
      }
      for (let dx = -1; dx <= 1; dx++) {
        draw.point(s * 3 + dx, 34, 16, PALETTE.ashDark, 'eyelid_skin');
        draw.point(s * 3 + dx, 34, 17, PALETTE.ashDark, 'eyelid_skin');
      }
      // Subtle dark facial eyebrow V-ridge framing the golden eyes
      draw.point(s * 2, 35, 16, PALETTE.discRim);
      draw.point(s * 4, 35, 16, PALETTE.discRim);
      draw.point(s * 5, 34, 15, PALETTE.discRim);
    }
    // Internal throat bulkhead strictly inside owl skull behind beak (z=13..16)
    for (let z = 13; z <= 16; z++) {
      for (let y = 25; y <= 29; y++) {
        for (let x = -2; x <= 2; x++) {
          draw.point(x, y, z, oralMeta.throat);
        }
        for (const s of [-3, 3]) draw.point(s, y, z, PALETTE.ashDark);
      }
      for (let x = -2; x <= 2; x++) draw.point(x, 24, z, PALETTE.ashDark);
    }
    // Recessed inner palate dome at z=18 strictly concealed behind dark horn beak & facial disc feathers
    for (let y = 26; y <= 29; y++) {
      for (let x = -1; x <= 1; x++) {
        draw.clear(x, y, 17);
        draw.clear(x, y, 18);
      }
    }
    for (let y = 27; y <= 29; y++) {
      for (const s of [-2, 2]) {
        draw.point(s, y, 17, PALETTE.discShade);
        draw.point(s, y, 18, PALETTE.discShade);
      }
    }
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 25, 17, PALETTE.ashDark);
    }
    draw.point(0, 30, 18, oralMeta.palate);
    draw.point(-1, 29, 18, oralMeta.palate);
    draw.point(1, 29, 18, oralMeta.palate);
    draw.point(-2, 27, 18, PALETTE.discRim);
    draw.point(2, 27, 18, PALETTE.discRim);
    draw.point(-2, 28, 18, PALETTE.discRim);
    draw.point(2, 28, 18, PALETTE.discRim);

    // Sharp compact downward-hooked dark horn/amber owl beak (zero exterior pink)
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 30, 18, x === 0 ? PALETTE.beakRidge : PALETTE.beakHorn);
      draw.point(x, 29, 19, PALETTE.beakHorn);
    }
    draw.point(0, 31, 18, PALETTE.beakRidge);
    draw.point(0, 30, 19, PALETTE.beakRidge);
    draw.point(-1, 28, 19, PALETTE.beakHorn);
    draw.point(0, 28, 19, PALETTE.beakHorn);
    draw.point(1, 28, 19, PALETTE.beakHorn);
    draw.point(0, 29, 20, PALETTE.beakRidge);
    draw.point(0, 28, 20, PALETTE.beakHorn);
    draw.point(0, 27, 20, PALETTE.beakTip);
    draw.point(0, 28, 21, PALETTE.beakTip);
    draw.point(0, 27, 21, PALETTE.beakTip);
    draw.point(0, 26, 21, PALETTE.beakTip);
  });

  // 6. Articulated Compact Lower Hooked Owl Mandible (`jaw`) with recessed inner trough & non-overlapping front beak cap
  part('jaw', 'head', hinge, [-3, 24, 13], [3, 30, 22], (draw) => {
    // Tucked interior hinge core strictly inside skull (z=14..17)
    for (let z = 14; z <= 17; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 25, z, PALETTE.ashDark);
      }
    }
    // Recessed inner tongue trough at z=18 (concealed behind front dark beak)
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 25, 18, oralMeta.tongue);
      draw.point(x, 24, 18, PALETTE.beakTip);
    }
    // Recessed lower cheek struts strictly at z=17 (clear of head's z=18 discRim/discShade)
    for (const s of [-2, 2]) {
      for (let y = 24; y <= 26; y++) draw.point(s, y, 17, PALETTE.ashDark);
    }
    // Solid front dark horn lower beak cap exclusively owned at z=19..20
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 25, 19, PALETTE.beakTip);
      draw.point(x, 26, 19, PALETTE.beakHorn);
    }
    draw.point(0, 26, 20, PALETTE.beakTip);
    draw.point(0, 25, 20, PALETTE.beakTip);
  });

  // 7 & 8. Expressive Feathered Owl Ear Tufts (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -12 : 3;
    const xHi = s < 0 ? -3 : 12;
    part(name, 'head', [s * 5, 38, 10], [xLo, 36, 7], [xHi, 45, 14], (draw) => {
      draw.rod(
        [
          [s * 5.2, 38.0, 10.5, 1.8],
          [s * 7.6, 40.6, 9.6, 1.5],
          [s * 9.8, 42.8, 8.6, 1.0],
        ],
        PALETTE.tuftDark,
      );
      draw.point(s * 10, 43, 8, PALETTE.tuftTip);
    });
  }

  // 9-16. Mandatory 4-Segment Folded Owl Wings on Left and Right Sides
  sculptFourFoldOwlWing(part, -1);
  sculptFourFoldOwlWing(part, 1);

  // 17-22. Feathered Owl Legs & Strong Talons (with leather-and-brass message ring on right tarsus)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 4;
    const hipZ = -1;
    const kneeZ = -3;
    const footZ = 0;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    part(upperName, 'pelvis', [cx, 12, hipZ], [cx - 4, 7, kneeZ - 2], [cx + 4, 16, hipZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 14.0, hipZ, 2.8],
          [cx, 10.8, hipZ - 1.0, 2.3],
          [cx, 8.4, kneeZ, 1.8],
        ],
        PALETTE.legFeather,
      );
    });

    // Feathered lower tarsus ends cleanly above ankle y >= 4; right leg wears messenger brass ring
    part(lowerName, upperName, [cx, 8, kneeZ], [cx - 3, 4, kneeZ - 2], [cx + 3, 10, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 8.8, kneeZ, 1.6],
          [cx, 6.4, (kneeZ + footZ) * 0.5, 1.4],
          [cx, 4.8, footZ - 0.5, 1.3],
        ],
        PALETTE.legFeather,
      );
      // Symmetric leather-and-brass message band on both shins (mirrored outward via s)
      draw.point(cx, 6, -1, PALETTE.strapLeather);
      draw.point(cx + s, 6, -1, PALETTE.brassRing);
      draw.point(cx + s, 5, -1, PALETTE.brassRing);
      draw.point(cx + s, 7, -1, PALETTE.strapLeather);
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 4, 0, footZ - 4], [cx + 4, 5, footZ + 6], (draw) => {
      sculptOwlTalonFoot(draw, cx, footZ);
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
  return wrapOwlHandle(handle);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.15, y: 0, z: -0.27 }),
  max: Object.freeze({ x: 0.15, y: 0.49, z: 0.27 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.16,
  height: 0.48,
  center: Object.freeze({ x: 0, y: 0.24, z: 0 }),
});

function _w7b_orig_createInstance() {
  return new TameablePetArchetypeBase({
    id: ITEM_ID,
    name: '灰羽林鸮',
    nameEn: 'Ash-Feather Woodland Owl',
    lore: '脚系黄铜信筒皮环的灰斑林鸮，圆润浅色面盘嵌着炯炯金琥珀大眼与立耳羽簇，白昼栖于旅人肩头或篷车横杆假寐，入夜可无声滑翔替营地巡视四周。',
    icon: `icon_${ITEM_ID}`,
    tags: ['pets', 'companion', 'pet', 'wood_owl', 'messenger_bird', 'night_watch'],
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'arboreal_avian',
    dietType: 'predator',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.pets.${ITEM_ID}.name`,
  i18nLoreKey: `pack.pets.${ITEM_ID}.lore`,
  name: '灰羽林鸮',
  nameEn: 'Ash-Feather Woodland Owl',
  lore: '脚系黄铜信筒皮环的灰斑林鸮，圆润浅色面盘嵌着炯炯金琥珀大眼与立耳羽簇，白昼栖于旅人肩头或篷车横杆假寐，入夜可无声滑翔替营地巡视四周。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pets',
    'companion',
    'pet',
    'wood_owl',
    'messenger_bird',
    'night_watch',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    withersHeightM: 0.46,
    shoulderHeightM: 0.46,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
