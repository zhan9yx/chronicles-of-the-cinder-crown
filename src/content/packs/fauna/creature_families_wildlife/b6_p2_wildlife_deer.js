/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_deer.js
 * S5_PHASE2 | Wave P2F13 | Seat neon04
 *
 * Asset: `c4_wildlife_deer`
 * Pack: `pack_fauna_creature_families_wildlife`
 * Name: 林地梅花鹿 / Woodland Sika Deer
 *
 * V3.2 Woodland Ungulate Craft & Rig Highlights:
 * - Graceful spotted sika stag lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   slender tawny-chestnut body dappled with crisp cream sika spots, pale snow-white rump
 *   and belly, upright two-segment arched neck (`neck_0 -> neck_1 -> head`), alert leaf-shaped
 *   ears (`ear_L`, `ear_R`), branched forked antlers (`antler_L`, `antler_R`), articulated grazing
 *   muzzle (`oralSculpt`, `oral: mouth.meta`) with independent `jaw`, and short white-underside
 *   tail (`tail_0`).
 * - Delicate four-legged ungulate limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}`)
 *   ending in dark cloven hooves flush at y = 0 on both LOD0 and LOD1, paired with
 *   `JointConstraints` (`jointLimits`) and native ungulate `motionFit` (`preset: 'ungulate'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "deer_cervid",
  archetype: "ungulate_quadruped",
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
      eyelidHex: "#5a4634",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.12,
      eyeGlowHex: "#d9a452",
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
        0.044
      ],
      "max": [
        -0.022,
        0.033,
        0.099
      ]
    },
    "center": [
      -0.0275,
      0.0165,
      0.0715
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d9a452",
    "eyelidHex": "#6b4b32",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d9a452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.033,
        0,
        0.044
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
      0.0715
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d9a452",
    "eyelidHex": "#6b4b32",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d9a452",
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


export const ASSET_ID = 'c4_wildlife_deer';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
const VOXEL_SIZE_M = 0.011;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Woodland Sika Deer palette (never 0)
const PAL = Object.freeze({
  // Warm tawny-chestnut summer coat & dorsal stripe
  coatLight: 0xc27b42,
  coatMid: 0xa66230,
  coatDeep: 0x7d4520,
  spineDark: 0x542e18,
  underCore: 0x6b4328,
  // Crisp sika white spots, pale rump patch & cream belly/throat
  spotCream: 0xf4ece0,
  rumpWhite: 0xf7f4ec,
  bellyCream: 0xe6ddd0,
  // Branched ivory-bone antlers
  antlerBase: 0x736352,
  antlerBone: 0xc9bca4,
  antlerTip: 0xebe3d3,
  // Ears, nose, eyes & cloven hooves
  earInner: 0xdec8b4,
  noseBlack: 0x1b191c,
  eyeDark: 0x171413,
  eyeGlint: 0xeaf0f7,
  hoofDark: 0x222024,
  hoofEdge: 0x3b383d,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0x2e2420,
  tongue: 0xd97a7e,
});

function isSikaSpot(x, y, z) {
  // Deterministic dappled cream spots along upper flanks (not on spine or belly)
  if (Math.abs(x) < 4 || z < -20 || z > 12) return false;
  const gx = Math.round(x / 3);
  const gy = Math.round(y / 4);
  const gz = Math.round(z / 5);
  const h = hash3(gx + 17, gy + 31, gz + 53);
  if (h < 0.72) return false;
  const cy = gy * 4;
  const cz = gz * 5;
  return (y - cy) * (y - cy) + (z - cz) * (z - cz) <= 2.4;
}

function shadeDeerBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Crisp snow-white rump patch around rear hindquarters
  if (z <= -22 && v < 0.35) {
    return n > 0.25 ? PAL.rumpWhite : PAL.bellyCream;
  }
  // Pale cream underside belly & throat
  if (v < -0.45) {
    return n > 0.3 ? PAL.rumpWhite : PAL.bellyCream;
  }
  // Dark chestnut dorsal stripe along spine
  if (v > 0.72 && Math.abs(x) <= 2) {
    return PAL.spineDark;
  }
  // Dappled sika white spots on upper tawny flanks
  if (v > 0.05 && v < 0.68 && isSikaSpot(x, y, z)) {
    return PAL.spotCream;
  }
  if (n > 0.65) return PAL.coatLight;
  return n > 0.25 ? PAL.coatMid : PAL.coatDeep;
}

function shadeDeerHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Black wet nose pad at muzzle tip
  if (z >= 42 && y >= 62 && ax <= 2) return PAL.noseBlack;
  // Pale cream chin & lower throat
  if (y <= 60 && z >= 28) return PAL.bellyCream;
  // Soft pale eye-ring & bridge highlight
  if (z >= 36 && y >= 65 && ax <= 1) return PAL.coatDeep;
  return n > 0.45 ? PAL.coatLight : PAL.coatMid;
}

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: true,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.34, 0.22, 0.14]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.09, 0.054, 0.108]),
      max: Object.freeze([-0.072, 0.09, 0.144]),
    }),
    center: Object.freeze([-0.081, 0.072, 0.126]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.018,
    pupilShape: 'HorizontalRect',
    irisHex: '#4b311e',
    eyelidHex: '#6b4b32',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.09, 0.054, 0.108]),
      max: Object.freeze([0.108, 0.09, 0.144]),
    }),
    center: Object.freeze([0.099, 0.072, 0.126]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.018,
    pupilShape: 'HorizontalRect',
    irisHex: '#4b311e',
    eyelidHex: '#6b4b32',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const DEER_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.55,
  sway: 0.05,
  lateral: 0.045,
  counter: 0.072,
  tailLag: 0.52,
  crestLag: 0.2,
  breathHz: 0.48,
  breath: 0.008,
  curiosity: 0.28,
  anatomicalPreset: 'ungulate',
  attackStyle: 'antler_gore',
  intelligenceTier: 'Low',
  windup: 0.36,
  strike: 0.18,
  recovery: 0.42,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

export const DEER_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'attack_charge',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

export const DEER_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.75], ry: [-0.5, 0.5], rz: [-0.22, 0.22] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.4, 0.65], ry: [-0.55, 0.55], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.55], ry: [-0.6, 0.6], rz: [-0.24, 0.24] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.35, 0.35], ry: [-0.45, 0.45], rz: [-0.3, 0.3] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.35, 0.35], ry: [-0.45, 0.45], rz: [-0.3, 0.3] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.5], ry: [-0.45, 0.45], rz: [-0.2, 0.2] }),
});

// Continuous graceful sika deer axial profile [z, centreY, rx, ry] from short tail (-35) to muzzle (+44)
const DEER_SECTIONS = axialProfile([
  [-35, 45.0, 2.2, 2.4],
  [-27, 46.5, 5.2, 5.4],
  [-18, 45.5, 9.8, 9.2],
  [-4, 44.5, 9.6, 9.0],
  [12, 46.5, 10.2, 9.6],
  [18, 52.5, 6.2, 6.6],
  [23, 59.5, 5.4, 5.8],
  [28, 63.5, 6.8, 6.8],
  [35, 63.2, 5.4, 5.4],
  [40, 62.8, 4.2, 4.0],
  [44, 62.4, 2.8, 2.8],
]);

// Native quadrupedal ungulate motionFit (`preset: 'ungulate'`, FL/FR/BL/BR hoof contacts at y = 0 + muzzle anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});


export const DEER_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.31]),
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


/* Option B in-place recessed eye socket sculptor (LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xOuter = s * ex;
  const xInner = s * Math.max(1, ex - 1);
  const xBack = s * Math.max(0, ex - 2);
  // 1. Clear outer eye recess 1 voxel inward
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      draw.point(xBack, ey + dy, ez + dz, backHex);
    }
  }
  // 3. Layered eye_cornea (ID 30) 2x2x3 block for crisp LOD0 & LOD1 survival
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const col = (dy === 1 && dz === 1) ? glintHex : (dy === 0 && dz === 0) ? pupilHex : irisHex;
      draw.point(xInner, ey + dy, ez + dz, col, 'eye_cornea');
      draw.point(xOuter, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    draw.point(xOuter, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, drawFn) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const point = (x, y, z, color, matKey) => g.set(x - a, y - b, z - c, color, matKey);
    const rod = (nodes, color) =>
      g.sculptTaperedSpine(nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })), { color, stepsPerSeg: 44 });
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z += 1) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x += 1) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    drawFn({ point, clear, rod, loft });
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  const vs = typeof VOXEL_SIZE_M === 'number' ? VOXEL_SIZE_M : 0.011;
  const r = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? DEER_MOTION_FIT,
    motionProfile: { ...DEER_MOTION_PROFILE, attackStyle: 'hoof_kick' },
    availableActions: DEER_AVAILABLE_ACTIONS,
  });

  const fawn = 0xb2895b;
  const fawnLight = 0xcaa478;
  const fawnDeep = 0x84613b;
  const bellyWhite = 0xf2ece0;
  const noseDark = 0x261f1b;
  const tailBrown = 0x6b4b2a;
  const hoofDark = 0x1e1a17;

  const doeProfile = anatomicalProfile([
    { z: -36, cy: 71, rx: 5.5, ryTop: 8.0, ryBot: 8.5, ...ANATOMY_STATIONS.muscular_croup },
    { z: -27, cy: 72, rx: 11.8, ryTop: 14.5, ryBot: 16.2, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.16 },
    { z: -2, cy: 70, rx: 12.4, ryTop: 15.0, ryBot: 17.2, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.36 },
    { z: 8, cy: 69, rx: 12.6, ryTop: 16.5, ryBot: 18.2, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.42 },
    { z: 21, cy: 71, rx: 11.2, ryTop: 18.7, ryBot: 17.4, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.22 },
    { z: 31, cy: 71, rx: 6.8, ryTop: 10.7, ryBot: 11.8, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const doeShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    if (z <= -30 && y >= 62 && y <= 76 && ax <= 5.5) return { color: bellyWhite, mat: 'fur' };
    if (vNorm < -0.46) return { color: bellyWhite, mat: 'fur' };
    const flow = coatFlowRelief(x, y, z, 0.45, 0.14, 59);
    if (vNorm > 0.72) return { color: fawnDeep, mat: 'fur' };
    if (flow > 0.24) return { color: fawnLight, mat: 'fur' };
    if (flow < -0.24) return { color: fawnDeep, mat: 'fur' };
    return { color: fawn, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(r);
  const HEAD_PIVOT = [0, 100, 40];
  const EYE_X_ABS = 4.4;
  const EYE_Y = 101;
  const EYE_Z = 46;

  bone('torso', 'root', [0, 70, 0], [-20, 44, -44], [20, 98, 39], ({ loft }) => {
    loft(doeProfile, -36, 31, doeShade, {
      capStart: true,
      capEnd: true,
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.28, 0.16, 61),
      maxReliefPad: 1,
    });
  });

  // Graceful slender doe neck (parallel-transport)
  bone('neck_0', 'torso', [0, 72, 23], [-9, 60, 15], [9, 106, 46], ({ sweep }) => {
    sweep([
      { x: 0, y: 72, z: 22, rx: 6.8, ryTop: 9.6, ryBot: 9.4, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 82, z: 28, rx: 5.3, ryTop: 7.2, ryBot: 6.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 92, z: 34, rx: 4.5, ryTop: 5.8, ryBot: 5.4, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 100, z: 40, rx: 4.1, ryTop: 5.0, ryBot: 4.7, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => ({
      color: vNorm < -0.40 ? bellyWhite : (vNorm > 0.72 ? fawnDeep : fawn),
      mat: 'fur',
    }), {
      capStart: true,
      capEnd: true,
      startCollar: { bendRad: 0.34, color: { color: fawnDeep, mat: 'fur' } },
    });
  });

  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-9, 89, 36], [9, 112, 60], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 100, z: 39, rx: 4.7, ryTop: 5.1, ryBot: 5.1, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 99, z: 45, rx: 4.8, ryTop: 5.2, ryBot: 5.3, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 96, z: 51, rx: 3.2, ryTop: 3.5, ryBot: 3.1, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 94, z: 56, rx: 2.3, ryTop: 2.5, ryBot: 2.2, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => ({
      color: z >= 55 ? noseDark : (vNorm < -0.42 ? bellyWhite : (vNorm > 0.60 ? fawnDeep : fawn)),
      mat: z >= 55 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
    builtSockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: HEAD_PIVOT,
      voxelSize: vs,
      eyeXAbs: EYE_X_ABS,
      eyeY: EYE_Y,
      eyeZ: EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: 0x5c361a,
      irisBrightHex: 0xa66f3a,
      pupilHex: 0x101114,
      scleraHex: 0xe6dfd3,
      catchlightHex: 0xf7faff,
      eyelidHex: fawnDeep,
      browHex: tailBrown,
      nocturnal: false,
    });
  });

  bone('jaw', 'head', [0, 95, 44], [-4, 89, 42], [4, 97, 57], ({ sweep }) => {
    sweep([
      { x: 0, y: 95.2, z: 43, rx: 3.1, ryTop: 1.6, ryBot: 2.0 },
      { x: 0, y: 93.8, z: 50, rx: 2.3, ryTop: 1.3, ryBot: 1.6 },
      { x: 0, y: 92.6, z: 55, rx: 1.8, ryTop: 1.1, ryBot: 1.3 },
    ], (x, y, z) => ({ color: z >= 53 ? noseDark : bellyWhite, mat: z >= 53 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // Signature large alert white-tail doe ears
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 3.5, 104, 40], [s < 0 ? -14 : 2, 102, 35], [s < 0 ? -2 : 14, 119, 44], ({ sweep }) => {
      sweep([
        { x: s * 3.5, y: 103, z: 40, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
        { x: s * 6.8, y: 109, z: 39, rx: 2.1, ryTop: 1.8, ryBot: 1.6 },
        { x: s * 9.5, y: 115, z: 38, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y, z) => ({ color: z > 39.2 ? bellyWhite : fawnDeep, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  // White-tail deer flared flag tail
  bone('tail_0', 'torso', [0, 72, -35], [-6, 62, -48], [6, 86, -32], ({ sweep }) => {
    sweep([
      { x: 0, y: 72, z: -34, rx: 2.4, ryTop: 2.4, ryBot: 2.4 },
      { x: 0, y: 76, z: -41, rx: 3.1, ryTop: 2.2, ryBot: 3.0 },
      { x: 0, y: 82, z: -43, rx: 2.0, ryTop: 1.5, ryBot: 2.0 },
    ], (x, y, z) => ({ color: z > -39.5 ? bellyWhite : tailBrown, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // 4 Articulated limbs matching motionFit 3-segment chains (grounded flush at y=0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 7.1;
    const hx = s * 7.3;
    bone(`leg_F${side}_upper`, 'torso', [fx, 60, 21], [fx - 9, 24, 11], [fx + 9, 76, 31], ({ limb }) => {
      limb([
        { x: fx, y: 72, z: 19, rxLat: 4.8, rxMed: 5.0, rFront: 6.4, rBack: 6.0 },
        { x: fx, y: 56, z: 21, rxLat: 4.3, rxMed: 4.3, rFront: 5.4, rBack: 5.6 },
        { x: fx, y: 40, z: 20, rxLat: 3.7, rxMed: 3.6, rFront: 4.2, rBack: 4.6 },
        { x: fx, y: 26, z: 21, rxLat: 3.4, rxMed: 3.3, rFront: 3.6, rBack: 3.8 },
      ], (x, y, z, vNorm) => (y < 36 ? { color: 0x84613b, mat: 'fur' } : doeShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 26, 21], [fx - 8, 7, 13], [fx + 8, 30, 30], ({ limb }) => {
      limb([
        { x: fx, y: 27, z: 21, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 3.8 },
        { x: fx, y: 18, z: 21, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4000000000000004 },
        { x: fx, y: 9, z: 21.5, rxLat: 3.4000000000000004, rxMed: 3.4000000000000004, rFront: 3.4000000000000004, rBack: 3.6 },
      ], () => ({ color: 0x84613b, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 9, 21.5], [fx - 8, 0, 14], [fx + 8, 12, 30], ({ hoof }) => {
      hoof({
        cx: fx,
        cz: 21.5,
        fetlockY: 9,
        pasternR: 3.1,
        hoofRadiusX: 3.5,
        hoofLenBack: 3.5,
        hoofLenFront: 4.1,
        hoofHeight: 6,
        pasternFwd: 1.4,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: 0x84613b,
          coronet: 0x35281f,
          hoofRim: 0x2a231e,
          hoofMid: 0x1e1a17,
          hoofDark: 0x141210,
          
          fetlockHair: 0x84613b,
        },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 64, -21], [hx - 10, 24, -40], [hx + 10, 82, -10], ({ limb }) => {
      limb([
        { x: hx, y: 74, z: -20, rxLat: 5.5, rxMed: 5.7, rFront: 7.6, rBack: 7.2 },
        { x: hx, y: 58, z: -24, rxLat: 4.8, rxMed: 4.8, rFront: 6.2, rBack: 6.2 },
        { x: hx, y: 42, z: -30, rxLat: 4.0, rxMed: 3.8, rFront: 4.6, rBack: 5.2 },
        { x: hx, y: 27, z: -27, rxLat: 3.4, rxMed: 3.3, rFront: 3.7, rBack: 3.9 },
      ], (x, y, z, vNorm) => (y < 36 ? { color: 0x84613b, mat: 'fur' } : doeShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 27, -27], [hx - 8, 7, -34], [hx + 8, 31, -17], ({ limb }) => {
      limb([
        { x: hx, y: 28, z: -27, rxLat: 3.4, rxMed: 3.4, rFront: 3.6, rBack: 4.0 },
        { x: hx, y: 18, z: -25.5, rxLat: 3.2, rxMed: 3.2, rFront: 3.2, rBack: 3.4000000000000004 },
        { x: hx, y: 9, z: -24.8, rxLat: 3.4000000000000004, rxMed: 3.4000000000000004, rFront: 3.4000000000000004, rBack: 3.6 },
      ], () => ({ color: 0x84613b, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 9, -24.8], [hx - 8, 0, -33], [hx + 8, 12, -16], ({ hoof }) => {
      hoof({
        cx: hx,
        cz: -24.8,
        fetlockY: 9,
        pasternR: 3.1,
        hoofRadiusX: 3.5,
        hoofLenBack: 3.5,
        hoofLenFront: 4.1,
        hoofHeight: 6,
        pasternFwd: 1.4,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: 0x84613b,
          coronet: 0x35281f,
          hoofRim: 0x2a231e,
          hoofMid: 0x1e1a17,
          hoofDark: 0x141210,
          
          fetlockHair: 0x84613b,
        },
      });
    });
  }

  const handle = r.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
}


function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '林地无角母鹿',
    nameEn: 'Woodland Antlerless Doe',
    lore: '栖息于落叶林间与林缘草甸的优雅梅花鹿，棕栗夏毛缀满雪白梅花斑点，昂首顶着分叉鹿角，警觉灵动，善用纤细偶蹄轻盈跃过林间障碍。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'deer', 'sika', 'ungulate', 'woodland'],
    sizeTier: 'medium_fauna',
    bodySizeM: 1.44,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: DEER_MOTION_PROFILE,
        motionFit: DEER_MOTION_FIT,
        availableActions: DEER_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '林地无角母鹿',
  nameEn: 'Woodland Antlerless Doe',
  category: 'fauna',
  subCategory: 'woodland_ungulate',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'medium_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'deer',
    ranks: Object.freeze(['adult', 'young']),
    forms: Object.freeze(['base', 'forked_antler']),
  }),
  tags: Object.freeze(['fauna', 'wildlife', 'deer', 'sika', 'ungulate', 'woodland']),
  motionProfile: DEER_MOTION_PROFILE,
  motionFit: DEER_MOTION_FIT,
  availableActions: DEER_AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_fauna',
    bodySizeM: 1.44,
    voxelSizeMeters: VOXEL_SIZE_M,
    animateStates: DEER_AVAILABLE_ACTIONS,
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export const MOTION_PROFILE = DEER_MOTION_PROFILE;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
