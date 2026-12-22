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
        -0.09,
        0.054,
        0.09
      ],
      "max": [
        -0.072,
        0.09,
        0.144
      ]
    },
    "center": [
      -0.081,
      0.072,
      0.117
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.018,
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
        0.09,
        0.054,
        0.09
      ],
      "max": [
        0.108,
        0.09,
        0.144
      ]
    },
    "center": [
      0.099,
      0.072,
      0.117
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.018,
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
const VOXEL_SIZE_M = 0.018;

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
  bendSign: -1,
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
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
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
  const jawHinge = [0, 62, 26];
  const mouth = oralSculpt(DEER_SECTIONS, {
    hinge: jawHinge,
    lip: () => 63,
    tip: 43,
    baleen: false,
    skin: shadeDeerHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: DEER_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? DEER_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? DEER_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? DEER_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      // Alert leaf-shaped ear swivel
      if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name === 'ear_L' ? -1 : 1;
        n.rotation.y = s * (0.14 * Math.sin(t * 2.4 + s * 0.8));
        n.rotation.z = s * (0.06 * Math.cos(t * 1.9));
      }
      // Graceful neck lowering during grazing & antler lowering on charge
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.36;
        if (n.name === 'neck_1') n.rotation.x += 0.24;
        if (n.name === 'jaw') n.rotation.x = 0.14 * Math.max(0, Math.sin(t * 5.2));
      } else if (clip === 'attack' || clip === 'attack_charge') {
        const thrust = Math.max(0, Math.sin(t * 5.5));
        if (n.name === 'neck_0' || n.name === 'neck_1') n.rotation.x += 0.22 * thrust;
      }
    },
  });

  const part = sculptor(rigHandle);

  // 1. AXIAL UNGULATE BODY: pelvis -> torso -> neck_0 -> neck_1 + short pale-underside tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -27, to: -4, pivot: -16, bend: 0.26 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 15, pivot: -4, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 15, to: 21, pivot: 15, bend: 0.4 },
    { name: 'neck_1', parent: 'neck_0', from: 21, to: 27, pivot: 21, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -35, to: -27, pivot: -27, bend: 0.42 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isNeck = name.startsWith('neck_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(DEER_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = DEER_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom] = DEER_SECTIONS(from);
    const [cyTo] = DEER_SECTIONS(to);
    const yLo = evenLo(Math.min(cyFrom, cyTo, pivotCy) - 12);
    const yHi = Math.ceil(Math.max(cyFrom, cyTo, pivotCy) + 12);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-13), Math.max(30, yLo), zLo],
      [13, Math.min(74, yHi), zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = DEER_SECTIONS(pivot);
          const hubR = Math.max(2.2, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-35, Math.min(44, pivot + dir * 3));
          const [pCy] = DEER_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(DEER_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            return v < 0.1 ? PAL.rumpWhite : PAL.spineDark;
          }
          if (isNeck) {
            if (v < -0.45) return PAL.bellyCream;
            if (v > 0.7 && Math.abs(x) <= 2) return PAL.spineDark;
            return PAL.coatMid;
          }
          return shadeDeerBody(x, y, z, v);
        });
      }
    );
  }

  // 2. HEAD: Slender woodland deer skull, dark eyes, articulated grazing upper muzzle (`oralSculpt.upper`)
  const headPlug = loftSocketPlug(DEER_SECTIONS, 26, -1, 0.36, 2);
  sculptBoneWithMat(
    rigHandle,
    'head',
    'neck_1',
    [0, 63, 26],
    [evenLo(-11), evenLo(54), evenLo(Math.min(18, headPlug.from))],
    [11, 74, 46],
    ({ point, clear, loft }) => {
      headPlug.draw(loft, PAL.coatDeep);
      // Compact cranial throat housing strictly clipped inside skull/neck envelope (zero protrusion)
      fillEllipsoid(point, 0, 62.5, 25, 5.2, 5.0, 5.0, (x, y, z) => {
        if (z > jawHinge[2]) return null;
        const [scy, srx, sry] = DEER_SECTIONS(z);
        const nx = x / Math.max(1, srx - 0.5);
        const ny = (y - scy) / Math.max(1, sry - 0.5);
        if (nx * nx + ny * ny > 1) return null;
        return Math.abs(x) <= 3 && z >= 23 && y >= 59 && y <= 65 ? PAL.throat : PAL.coatDeep;
      });

      loft(DEER_SECTIONS, 26, 44, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 43) {
          const c = mouth.upper(x, y, z, v, u, depth);
          if (c === PAL.gum) {
            const [, srx] = DEER_SECTIONS(z);
            if (Math.abs(x) >= srx - 1.2) return shadeDeerHead(x, y, z);
          }
          return c;
        }
        return shadeDeerHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Option B recessed luminous warm-amber woodland deer eyes (3x2 eye_cornea + bounded horizontal pupil + catchlight)
      for (const s of [-1, 1]) {
        for (let dy = 66; dy <= 67; dy += 1) {
          for (let dz = 31; dz <= 33; dz += 1) {
            clear(s * 6, dy, dz);
            clear(s * 7, dy, dz);
            point(s * 4, dy, dz, 0x161214);
            const col = (dy === 67 && dz === 33) ? 0xf8fbff : (dy === 66 && dz === 32) ? PAL.eyeDark : 0xd9a452;
            point(s * 5, dy, dz, col, 'eye_cornea');
          }
        }
        for (let dz = 31; dz <= 33; dz += 1) {
          point(s * 5, 68, dz, PAL.coatDeep, 'eyelid_skin');
          point(s * 6, 68, dz, PAL.coatDeep, 'eyelid_skin');
          point(s * 5, 65, dz, PAL.coatDeep, 'eyelid_skin');
          point(s * 6, 65, dz, PAL.coatDeep, 'eyelid_skin');
        }
      }
    }
  );

  // 3. JAW: Independent hinged grazing lower jaw (`oralSculpt.lower` + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(54), evenLo(21)],
    [9, 67, 45],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-1.345, 62, 26, 3.5], [1.345, 62, 26, 3.5]], mouth.meta.gum);
      loft(DEER_SECTIONS, jawHinge[2], 43, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c === PAL.gum) {
          const [, srx] = DEER_SECTIONS(z);
          if (Math.abs(x) >= srx - 1.2) return shadeDeerHead(x, y, z);
        }
        return c;
      });
      mouth.dentition({ point }, false);
    }
  );

  // 4. ALERT LEAF-SHAPED EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 5;
    part(
      `ear_${side}`,
      'head',
      [ex, 69, 27],
      [evenLo(ex - 5), evenLo(64), evenLo(22)],
      [ex + 5, 79, 31],
      ({ point, rod }) => {
        rod([[s * 3.5, 66.2, 26.5, 2.2], [ex, 69.2, 26.5, 1.8]], PAL.coatMid);
        for (let dy = 0; dy <= 8; dy++) {
          const y = 69 + dy;
          const cx = ex + s * Math.round(dy * 0.45);
          const halfW = dy <= 1 || dy >= 7 ? 1 : 2;
          for (let dx = -halfW; dx <= halfW; dx++) {
            point(cx + dx, y, 25, PAL.coatDeep);
            point(cx + dx, y, 26, PAL.coatMid);
            if (dy <= 6 && Math.abs(dx) < halfW) {
              point(cx + dx, y, 27, PAL.earInner);
            }
          }
        }
      }
    );
  }

  // 5. BRANCHED FORKED STAG ANTLERS (`antler_L`, `antler_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ax = s * 3;
    part(
      `antler_${side}`,
      'head',
      [ax, 69, 30],
      [evenLo(Math.min(ax, s * 16) - 3), evenLo(68), evenLo(19)],
      [Math.max(ax, s * 16) + 3, 88, 39],
      ({ rod }) => {
        const antlerCol = (x, y) => {
          if (y <= 71) return PAL.antlerBase;
          return y >= 82 ? PAL.antlerTip : PAL.antlerBone;
        };
        // Sweeping main beam curving outward, backward and upward
        rod(
          [
            [ax, 69, 30, 1.4],
            [s * 7, 75, 28, 1.2],
            [s * 12, 81, 25, 1.0],
            [s * 14, 86, 22, 0.8],
          ],
          antlerCol
        );
        // Forward brow tine
        rod(
          [
            [s * 6, 74, 29, 1.0],
            [s * 8, 77, 35, 0.8],
          ],
          antlerCol
        );
        // Upper royal fork tine
        rod(
          [
            [s * 11, 80, 26, 0.95],
            [s * 15, 85, 31, 0.75],
          ],
          antlerCol
        );
      }
    );
  }

  // 6. DELICATE FOUR UNGULATE LEGS & CLOVEN HOOVES:
  // leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR} (grounded flush at y = 0)
  const legSpecs = [
    { id: 'FL', parent: 'torso', sx: -7, z: 10 },
    { id: 'FR', parent: 'torso', sx: 7, z: 10 },
    { id: 'BL', parent: 'pelvis', sx: -7, z: -18 },
    { id: 'BR', parent: 'pelvis', sx: 7, z: -18 },
  ];

  for (const { id, parent, sx, z } of legSpecs) {
    const isRear = id.startsWith('B');
    const kneeZ = isRear ? z - 3 : z - 1;
    const hoofZ = isRear ? z - 1 : z;

    // Upper limb (muscular shoulder / haunch tapering to knee/hock)
    part(
      `leg_${id}_upper`,
      parent,
      [sx, 40, z],
      [evenLo(sx - 5), evenLo(20), evenLo(Math.min(z, kneeZ) - 5)],
      [sx + 5, 45, Math.max(z, kneeZ) + 5],
      ({ rod }) => {
        rod(
          [
            [sx, 42, z, isRear ? 3.8 : 3.2],
            [sx, 32, z - (isRear ? 1 : 0), 2.7],
            [sx, 22, kneeZ, 2.1],
          ],
          (x, y) => (y >= 30 ? PAL.coatMid : PAL.coatLight)
        );
      }
    );

    // Slender lower cannon bone (solid overlap into hoof socket for LOD0/LOD1)
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [sx, 22, kneeZ],
      [evenLo(sx - 4), evenLo(2), evenLo(Math.min(kneeZ, hoofZ) - 4)],
      [sx + 4, 25, Math.max(kneeZ, hoofZ) + 4],
      ({ rod }) => {
        rod(
          [
            [sx, 23, kneeZ, 2.2],
            [sx, 12, hoofZ, 2.05],
            [sx, 3.5, hoofZ, 2.05],
          ],
          PAL.coatLight
        );
      }
    );

    // Dark cloven deer hoof resting flush at y = 0..1 (survives LOD1 step=2 at y = 0)
    part(
      `hoof_${id}`,
      `leg_${id}_lower`,
      [sx, 5, hoofZ],
      [evenLo(sx - 4), 0, evenLo(hoofZ - 4)],
      [sx + 4, 8, hoofZ + 5],
      ({ point, rod }) => {
        rod(
          [
            [sx, 6.5, hoofZ, 2.05],
            [sx, 2, hoofZ, 2.05],
          ],
          (x, y) => (y >= 4 ? PAL.coatDeep : PAL.hoofDark)
        );
        // Compact cloven dark hoof base at y = 0..1 with subtle front cleft highlight
        for (let dz = -2; dz <= 3; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            const isCleft = dz === 3 && dx === 0;
            const col = isCleft ? PAL.hoofEdge : PAL.hoofDark;
            point(sx + dx, 0, hoofZ + dz, col);
            point(sx + dx, 1, hoofZ + dz, col);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '林地梅花鹿',
    nameEn: 'Woodland Sika Deer',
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
  name: '林地梅花鹿',
  nameEn: 'Woodland Sika Deer',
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
