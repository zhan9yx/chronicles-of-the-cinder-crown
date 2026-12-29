/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p3f_deepsea_flat_flounder.js
 * Session 5 Phase 3 (Wave P3F18 / Seat neon03) standalone Creature V3.2 module:
 * `c7_life_deepsea_flat_flounder` (pack_c7_seasonal_crops_orchards_fish).
 *
 * Sculpted Deepsea Flat Flounder (`深海比目鱼`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` broad leaf-shaped
 *   demersal flatfish body with sand-brown and olive-mottled camouflaged dorsal
 *   surface and smooth snow-white blind underside flush at y = 0.
 * - Both protruding amber-gold eyes clustered on the dorsal side near the front,
 *   paired with an asymmetric `oralSculpt` mouth and articulated jaw (`oral: mouth.meta`).
 * - 5-segment flexible undulating spine and tail chain (`spine_01`, `spine_02`,
 *   `spine_03`, `tail_01`, `tail_02`) plus 4 articulated rippling skirt-fin
 *   joints (`fin_skirt_L_front`, `fin_skirt_R_front`, `fin_skirt_L_rear`,
 *   `fin_skirt_R_rear`) and a broad fan caudal fin.
 * - Wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'gel'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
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
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0072,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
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
        -0.0504,
        0.03312,
        0.036
      ],
      "max": [
        -0.0288,
        0.04752,
        0.0504
      ]
    },
    "center": [
      -0.0396,
      0.04032,
      0.0432
    ],
    "facing": [
      0,
      1,
      0
    ],
    "voxelSize": 0.0072,
    "pupilShape": "Round",
    "irisHex": "#e6be4c",
    "eyelidHex": "#9c8662",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6be4c",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        -0.0144,
        0.03312,
        0.0144
      ],
      "max": [
        0.0072,
        0.04752,
        0.0288
      ]
    },
    "center": [
      -0.0036,
      0.04032,
      0.0216
    ],
    "facing": [
      0,
      1,
      0
    ],
    "voxelSize": 0.0072,
    "pupilShape": "Round",
    "irisHex": "#e6be4c",
    "eyelidHex": "#9c8662",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6be4c",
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


export const ASSET_ID = 'c7_life_deepsea_flat_flounder';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0072;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.90, 0.75, 0.30]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 }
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.036, 0.03312, 0.036], max: [-0.0144, 0.04752, 0.0504] }, center: [-0.0252, 0.04032, 0.0432], facing: [0, 1, 0], voxelSize: 0.0072, pupilShape: 'Round', irisHex: '#e6be4c', eyelidHex: '#9c8662', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [-0.0144, 0.03312, 0.0144], max: [0.0072, 0.04752, 0.0288] }, center: [-0.0036, 0.04032, 0.0216], facing: [0, 1, 0], voxelSize: 0.0072, pupilShape: 'Round', irisHex: '#e6be4c', eyelidHex: '#9c8662', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'prowl',
  strideHz: 1.55,
  breathHz: 0.58,
  breath: 0.016,
  sway: 0.045,
  lateral: 0.032,
  counter: 0.022,
  tailLag: 0.62,
  crestLag: 0.44,
  curiosity: 0.24,
  windup: 0.28,
  strike: 0.18,
  recovery: 0.34,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, -4.5 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 0, 12.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_fan',
      bone: 'tail_02',
      at: Object.freeze([0, 0, -10.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const FLOUNDER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.34, 0.34], ry: [-0.30, 0.30], rz: [-0.38, 0.38] }),
  head: jointLimits('head', true, { rx: [-0.30, 0.30], ry: [-0.34, 0.34], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.34], ry: [-0.06, 0.06], rz: [-0.05, 0.05] }),
  spine_01: jointLimits('spine', true, { rx: [-0.26, 0.26], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  spine_02: jointLimits('spine', true, { rx: [-0.26, 0.26], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  spine_03: jointLimits('spine', true, { rx: [-0.28, 0.28], ry: [-0.26, 0.26], rz: [-0.16, 0.16] }),
  tail_01: jointLimits('tail', true, { rx: [-0.20, 0.20], ry: [-0.22, 0.22], rz: [-0.14, 0.14] }),
  tail_02: jointLimits('tail', true, { rx: [-0.16, 0.16], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  fin_skirt_L_front: jointLimits('fin', true, { rx: [-0.24, 0.24], ry: [-0.14, 0.14], rz: [-0.42, 0.42] }),
  fin_skirt_R_front: jointLimits('fin', true, { rx: [-0.24, 0.24], ry: [-0.14, 0.14], rz: [-0.42, 0.42] }),
  fin_skirt_L_rear: jointLimits('fin', true, { rx: [-0.18, 0.18], ry: [-0.12, 0.12], rz: [-0.32, 0.32] }),
  fin_skirt_R_rear: jointLimits('fin', true, { rx: [-0.18, 0.18], ry: [-0.12, 0.12], rz: [-0.32, 0.32] }),
});

const PAL = Object.freeze({
  sandBase: 0x6f5946,
  sandLight: 0x998066,
  oliveSpot: 0x4b563b,
  oliveDeep: 0x37412b,
  umberRing: 0x3b2f26,
  pebbleTan: 0xb6a184,
  bellySnow: 0xf4f3ef,
  bellyPearl: 0xe2e1dc,
  finMembrane: 0x8d7a62,
  finEdge: 0xd9cbb4,
  finRay: 0x4c3f32,
  eyeGold: 0xe6be4c,
  eyePupil: 0x161412,
  eyeGlint: 0xffffff,
  gum: 0x2e2420,
  palate: 0xb06e6c,
  tongue: 0xda9894,
});

function hash3(x, y, z) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

// Broad leaf-shaped demersal flatfish body profile (z = -28..31, flat bottom touching y = 0)
const BODY_PROFILE = axialProfile([
  [-28, 3.6, 3.6, 2.2],
  [-21, 4.0, 8.2, 3.0],
  [-13, 4.4, 13.8, 3.8],
  [-4, 4.6, 17.6, 4.4],
  [5, 4.8, 19.2, 4.8],
  [13, 4.6, 16.8, 4.5],
  [20, 4.4, 12.2, 4.0],
  [26, 4.0, 7.6, 3.4],
  [31, 3.6, 3.4, 2.5],
]);

function flounderBodyShade(x, y, z, v = 0) {
  // Smooth snow-white blind underside
  if (v < -0.22 || y <= 1.2) {
    return Math.abs(x) > 12 ? PAL.bellyPearl : PAL.bellySnow;
  }
  const n = hash3(x + 3, y + 11, z + 23);
  // Subtle lateral line arching over dorsal midline
  if (Math.abs(x) <= 1 && v > 0.65 && z > -18 && z < 16) {
    return PAL.umberRing;
  }
  // Sand-brown & olive mottled seabed camouflage rosettes
  const spot1 = Math.sin(x * 0.34 + 0.4) * Math.cos(z * 0.28 - 0.6);
  const spot2 = Math.cos(x * 0.52 - 1.1) * Math.sin(z * 0.44 + 0.9);
  if (spot1 > 0.46) return n > 0.5 ? PAL.oliveSpot : PAL.oliveDeep;
  if (spot1 < -0.52 && spot2 > 0.15) return PAL.umberRing;
  if (spot2 > 0.58) return PAL.pebbleTan;
  return n > 0.58 ? PAL.sandLight : PAL.sandBase;
}

function skirtFinShade(x, y, z, outerEdge) {
  if (y <= 1) return PAL.bellyPearl;
  if (outerEdge) return PAL.finEdge;
  if (Math.abs(z) % 3 === 0) return PAL.finRay;
  return hash3(x, y, z) > 0.55 ? PAL.sandLight : PAL.finMembrane;
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const col = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

export function buildDeepseaFlatFlounderRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  // Slightly asymmetric flatfish mouth & fine dentition via OralSculpt
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [1, 3.2, 24],
    lip: (z) => 3.5 - 0.05 * (z - 24),
    tip: 30,
    skin: (x, y, z, ny) => flounderBodyShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const isOralInner = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c)) return flounderBodyShade(x, y, z, v);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c)) return flounderBodyShade(x, y, z, v);
    return c;
  };

  // Seamless socket plugs across head & multi-segment undulating spine/tail chain
  const plugHead = loftSocketPlug(BODY_PROFILE, 19, -1, 0.34, 2);
  const plugS1 = loftSocketPlug(BODY_PROFILE, 5, 1, 0.54, 3);
  const plugS2 = loftSocketPlug(BODY_PROFILE, -4, 1, 0.54, 3);
  const plugS3 = loftSocketPlug(BODY_PROFILE, -13, 1, 0.54, 3);
  const plugT1 = loftSocketPlug(BODY_PROFILE, -21, 1, 0.54, 3);
  const plugT2 = loftSocketPlug(BODY_PROFILE, -28, 1, 0.54, 3);

  const kernel = rig(id, vs, 'serpentine_aquatic', rigCtx, {
    oral: { ...mouth.meta, back: 24, tip: 31 },
    limits: FLOUNDER_JOINT_LIMITS,
    eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      const isActive = clip === 'swim' || clip === 'dive' || clip === 'surface' || clip === 'bank';
      const isSweep = clip === 'attack_tail_sweep' || clip === 'attack';
      const amp = isSweep ? 1.05 : isActive ? 1.0 : 0.45;
      const freq = isSweep ? 7.2 : isActive ? 4.8 : 2.2;

      if (n.name === 'spine_01') {
        n.rotation.x += 0.08 * amp * Math.sin(freq * t - 0.5);
        n.rotation.y += 0.06 * amp * Math.cos(freq * t - 0.5);
      } else if (n.name === 'spine_02') {
        n.rotation.x += 0.12 * amp * Math.sin(freq * t - 1.1);
        n.rotation.y += 0.10 * amp * Math.cos(freq * t - 1.1);
      } else if (n.name === 'spine_03') {
        n.rotation.x += 0.16 * amp * Math.sin(freq * t - 1.7);
        n.rotation.y += 0.14 * amp * Math.cos(freq * t - 1.7);
      } else if (n.name === 'tail_01') {
        n.rotation.x += 0.20 * amp * Math.sin(freq * t - 2.3);
        n.rotation.y += 0.22 * amp * Math.cos(freq * t - 2.3);
      } else if (n.name === 'tail_02') {
        n.rotation.x += 0.12 * amp * Math.sin(freq * t - 2.9);
        n.rotation.y += 0.15 * amp * Math.cos(freq * t - 2.9);
      } else if (n.name === 'fin_skirt_L_front') {
        n.rotation.z += 0.24 * amp * Math.sin(freq * t);
      } else if (n.name === 'fin_skirt_R_front') {
        n.rotation.z -= 0.24 * amp * Math.sin(freq * t + 0.35);
      } else if (n.name === 'fin_skirt_L_rear') {
        n.rotation.z += 0.28 * amp * Math.sin(freq * t - 1.1);
      } else if (n.name === 'fin_skirt_R_rear') {
        n.rotation.z -= 0.28 * amp * Math.sin(freq * t - 0.75);
      }
    },
  });

  _i6w13WrapRigMaterials(kernel, 'scale', () => 'scale');

  const part = sculptor(kernel);

  // 1. TORSO: Broadest leaf-shaped anterior disc (z = 5..19), flat white underside flush at y = 0
  part('torso', 'root', [0, 4.5, 11], [-21, 0, 1], [21, 11, 21], (draw) => {
    draw.loft(BODY_PROFILE, 5, 19, flounderBodyShade);
    {
      const [cy, rx0, ry0] = BODY_PROFILE(5);
      for (let i = 1; i <= 3; i++) {
        const z = 5 - i;
        const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
        const rx = rx0 * scale;
        const ry = ry0 * scale;
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
          for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
            if (Math.hypot(x / rx, (y - cy) / ry) <= 1.0) {
              draw.point(x, y, z, flounderBodyShade(x, y, z, (y - cy) / ry, x / rx, 0));
            }
          }
        }
      }
    }
  });

  // 2. HEAD: Asymmetric dorsal-eyed flatfish head with paired protruding eyes on the upper side & oralSculpt
  sculptHeadWithMat(kernel, 'head', 'torso', [0, 4.4, 19], [-15, 0, 17], [15, 12, 33], (draw) => {
    plugHead.draw(draw.loft, PAL.sandBase);
    draw.loft(BODY_PROFILE, 19, 31, shadeUpperHead);

    // Option B micro-recessed dorsal flatfish eyes on upper sandy eye turrets
    for (const [ex, ez] of [[-6, 24], [-1, 21]]) {
      draw.rod([[ex, 7.2, ez, 2.2], [ex, 8.6, ez, 1.8]], PAL.sandLight);
      for (let x = ex - 1; x <= ex + 1; x++) {
        for (let z = ez - 1; z <= ez + 1; z++) {
          draw.clear(x, 11, z);
          draw.clear(x, 10, z);
          draw.point(x, 8, z, 0x161412);
        }
      }
      // Upper/posterior sandy eyelid shutter hood & brow ridge
      for (let x = ex - 1; x <= ex + 1; x++) {
        draw.point(x, 9, ez - 1, PAL.sandBase);
        draw.point(x, 10, ez - 1, 0x9c8662, 'eyelid_skin');
      }
      // Recessed upward-looking golden cornea + pupil + glint (2-voxel thick in Y so LOD1 downsample(2) preserves cornea)
      for (let x = ex - 1; x <= ex + 1; x++) {
        for (let z = ez; z <= ez + 1; z++) {
          const isPupil = x === ex && z === ez;
          const isGlint = x === ex && z === ez + 1;
          const col = isPupil ? PAL.eyePupil : isGlint ? PAL.eyeGlint : PAL.eyeGold;
          draw.point(x, 9, z, col, 'eye_cornea');
          draw.point(x, 10, z, col, 'eye_cornea');
        }
      }
    }
    // Sealed throat bulkhead + interior-only vaulted palate cavity
    for (let z = 22; z <= 24; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 2; y <= 6; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 26; z <= 28; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 5 : 3;
        for (let y = 0; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 2) {
          for (let y = 3; y <= 5; y++) draw.point(x, y, z, flounderBodyShade(x, y, z, 0.2));
        } else {
          draw.point(x, 5, z, ax === 0 ? PAL.palate : flounderBodyShade(x, 5, z, 0.2));
          draw.point(x, 6, z, flounderBodyShade(x, 6, z, 0.7));
        }
      }
    }
    for (let z = 29; z <= 32; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 3; y <= 4; y++) draw.clear(x, y, z);
      }
    }
  });

  // 3. JAW: Articulated asymmetric lower jaw carved by oralSculpt
  part('jaw', 'head', [0, 4, 22], [-6, 0, 22], [7, 6, 31], (draw) => {
    const troughAt = (x) => (Math.abs(x) === 2 ? 3 : 1);
    for (let z = 22; z <= 24; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 3; y <= 5; y++) draw.point(x, y, z, flounderBodyShade(x, y, z, -0.5));
      }
    }
    draw.loft(BODY_PROFILE, 23, 30, (x, y, z, v, u, depth) => {
      if (z >= 26 && z <= 28 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      return shadeLowerJaw(x, y, z, v, u, depth);
    });
    for (let z = 26; z <= 28; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 0; y <= 3; y++) draw.point(x, y, z, flounderBodyShade(x, y, z, -0.3));
        } else {
          draw.point(x, 0, z, PAL.bellyWhite);
          draw.point(x, 1, z, ax === 0 ? PAL.tongue : PAL.bellyWhite);
        }
      }
    }
  });

  // 4. FLEXIBLE 5-SEGMENT SPINE & TAIL CHAIN (`spine_01` -> `spine_02` -> `spine_03` -> `tail_01` -> `tail_02`)
  part('spine_01', 'torso', [0, 4.6, 5], [-20, 0, -6], [20, 11, Math.min(20, plugS1.to + 2)], (draw) => {
    plugS1.draw(draw.loft, PAL.sandBase);
    draw.loft(BODY_PROFILE, -4, 5, flounderBodyShade);
  });

  part('spine_02', 'spine_01', [0, 4.4, -4], [-18, 0, -15], [18, 10, Math.min(6, plugS2.to + 2)], (draw) => {
    plugS2.draw(draw.loft, PAL.sandBase);
    draw.loft(BODY_PROFILE, -13, -4, flounderBodyShade);
  });

  part('spine_03', 'spine_02', [0, 4.2, -13], [-15, 0, -23], [15, 9, Math.min(-3, plugS3.to + 2)], (draw) => {
    plugS3.draw(draw.loft, PAL.sandBase);
    draw.loft(BODY_PROFILE, -21, -13, flounderBodyShade);
  });

  part('tail_01', 'spine_03', [0, 3.8, -21], [-10, 0, -30], [10, 8, Math.min(-12, plugT1.to + 2)], (draw) => {
    plugT1.draw(draw.loft, PAL.sandBase);
    draw.rod([[0, 3.8, -29, 2.8], [0, 4.0, -21, 3.2], [0, 4.0, -14, 3.2]], PAL.sandBase);
    draw.loft(BODY_PROFILE, -28, -21, flounderBodyShade);
  });

  // Broad rounded fan caudal fin (`tail_02`)
  part('tail_02', 'tail_01', [0, 3.6, -28], [-12, 0, -40], [12, 8, Math.min(-20, plugT2.to + 2)], (draw) => {
    plugT2.draw(draw.loft, PAL.sandBase);
    draw.rod([[0, 3.8, -28, 2.2], [0, 3.8, -22, 2.2]], PAL.sandBase);
    for (let z = -39; z <= -27; z++) {
      const u = (-27 - z) / 12; // 0 at base, 1 at trailing edge
      const halfW = Math.round(3.2 + 7.4 * Math.sin(Math.min(1, u * 0.92) * Math.PI * 0.58));
      for (let x = -halfW; x <= halfW; x++) {
        const edge = Math.abs(x) >= halfW - 1 || z <= -38;
        const isRay = Math.abs(x * 3) % 4 === 0;
        const topCol = edge ? PAL.finEdge : isRay ? PAL.finRay : PAL.finMembrane;
        draw.point(x, 3, z, topCol);
        draw.point(x, 4, z, topCol);
        if (Math.abs(x) < halfW - 1 && z > -35) {
          draw.point(x, 2, z, PAL.bellyPearl);
        }
      }
    }
  });

  // 5. FOUR ARTICULATED RIPPLING SKIRT-FIN JOINTS encircling both lateral margins
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Anterior rippling skirt fin (parent: torso, z = 4..24)
    part(`fin_skirt_${side}_front`, 'torso', [s * 16.5, 3.6, 12], [s < 0 ? -27 : 10, 1, 2], [s < 0 ? -10 : 27, 7, 26], (draw) => {
      for (let z = 4; z <= 24; z++) {
        const [, rx] = BODY_PROFILE(z);
        const finW = Math.max(2, Math.round(5.4 * Math.sin(((z - 2) / 24) * Math.PI * 0.85)));
        const waveY = Math.round(Math.sin(z * 0.55) * 0.9);
        for (let d = 0; d <= finW; d++) {
          const x = Math.round(s * (rx - 1 + d));
          const outer = d >= finW - 1;
          const yBase = 3 + waveY;
          draw.point(x, yBase, z, skirtFinShade(x, yBase, z, outer));
          if (d <= finW - 1) {
            draw.point(x, yBase - 1, z, d < 2 ? PAL.bellyPearl : skirtFinShade(x, yBase - 1, z, outer));
          }
          if (d <= 2) {
            draw.point(x, yBase + 1, z, skirtFinShade(x, yBase + 1, z, false));
          }
        }
      }
    });

    // Posterior rippling skirt fin (parent: spine_01, z = -22..4)
    part(`fin_skirt_${side}_rear`, 'spine_01', [s * 14.0, 3.6, -2], [s < 0 ? -26 : 2, 1, -24], [s < 0 ? -2 : 26, 7, 6], (draw) => {
      for (let z = -4; z <= 4; z++) {
        for (let dx = 6; dx <= 15; dx++) {
          for (let y = 2; y <= 5; y++) draw.point(s * dx, y, z, PAL.sandBase);
        }
      }
      for (let z = -22; z <= 4; z++) {
        const [, rx] = BODY_PROFILE(z);
        const finW = Math.max(2, Math.round(5.2 * Math.sin(((z + 24) / 28) * Math.PI * 0.85)));
        const waveY = Math.round(Math.sin(z * 0.55 + 1.0) * 0.9);
        for (let d = -7; d <= finW; d++) {
          const x = Math.round(s * Math.max(3, rx - 1 + d));
          const outer = d >= finW - 1;
          const yBase = 3 + waveY;
          draw.point(x, yBase, z, skirtFinShade(x, yBase, z, outer));
          if (d <= finW - 1) {
            draw.point(x, yBase - 1, z, d < 2 ? PAL.bellyPearl : skirtFinShade(x, yBase - 1, z, outer));
          }
          if (d <= 2) {
            draw.point(x, yBase + 1, z, skirtFinShade(x, yBase + 1, z, false));
          }
        }
      }
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return wrapFlounderMotion(handle);
}

const FLOUNDER_SWIM_CLIPS = new Set(['walk', 'run', 'swim', 'dive', 'surface', 'bank', 'prowl']);
const FLOUNDER_ATTACK_CLIPS = new Set(['attack', 'attack_tail_sweep']);

function toJointMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyFlounderSwimWave(joints, t, clip) {
  const k = typeof clip === 'string' ? clip : 'idle';
  const isSwim = FLOUNDER_SWIM_CLIPS.has(k);
  const isAttack = FLOUNDER_ATTACK_CLIPS.has(k);
  if (!isSwim && !isAttack && k !== 'idle') return;
  const map = toJointMap(joints);
  if (!map) return;
  const time = Number.isFinite(t) ? t : 0;
  const hz = isAttack ? 1.95 : k === 'run' ? 2.05 : isSwim ? MOTION_PROFILE.strideHz : 0.65;
  const amp = isAttack ? 1.25 : isSwim ? 1.0 : 0.24;
  const w = time * Math.PI * 2 * hz + 0.35;
  const touched = [];
  const touch = (name) => {
    const j = map[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    if (isSwim || isAttack) {
      torso.position.y = torso.pivotLocal.y + (0.018 + 0.022 * Math.sin(w)) * amp;
    }
    torso.rotation.x = 0.18 * amp * Math.sin(w + 0.35);
    torso.rotation.y = 0.12 * amp * Math.cos(w);
    torso.rotation.z = 0.22 * amp * Math.sin(w - 0.35);
  }
  const head = touch('head');
  if (head) {
    head.rotation.x = 0.16 * amp * Math.sin(w + 0.9);
    head.rotation.y = 0.18 * amp * Math.cos(w + 0.45);
  }
  const waveChain = [
    ['spine_01', 0.7, 0.22, 0.16],
    ['spine_02', 1.4, 0.28, 0.22],
    ['spine_03', 2.1, 0.34, 0.28],
    ['tail_01', 2.8, 0.40, 0.36],
    ['tail_02', 3.5, 0.46, 0.44],
  ];
  for (const [name, lag, gx, gy] of waveChain) {
    const j = touch(name);
    if (!j) continue;
    j.rotation.x = gx * amp * Math.sin(w - lag);
    j.rotation.y = gy * amp * Math.cos(w - lag);
  }
  const skirtWave = [
    ['fin_skirt_L_front', 1, 0.0, 0.46],
    ['fin_skirt_R_front', -1, 0.65, 0.46],
    ['fin_skirt_L_rear', 1, 1.55, 0.50],
    ['fin_skirt_R_rear', -1, 2.20, 0.50],
  ];
  for (const [name, s, lag, gz] of skirtWave) {
    const j = touch(name);
    if (!j) continue;
    j.rotation.z = s * gz * amp * Math.sin(w - lag);
  }
  for (const j of touched) commitJoint(j);
}

function wrapFlounderMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateFlounder(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyFlounderSwimWave(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindFlounderMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateFlounder(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyFlounderSwimWave(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildDeepseaFlatFlounderRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const FLOUNDER_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '深海比目鱼',
  nameEn: 'Sand-Camouflaged Deepwater Flat Flounder',
  rigCategory: 'aquatic',
  sizeTier: 'small_fauna',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildDeepseaFlatFlounderRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '深海比目鱼',
  nameEn: 'Sand-Camouflaged Deepwater Flat Flounder',
  lore: '贴伏在深冷海沟细沙底侧卧潜行的扁平海鱼，双眼并生于褐斑背侧而底侧雪白，体缘环绕厚实波浪裙边鳍与扇形尾鳍，沉底坠钓可得厚实裙边与雪白鱼柳。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'kingdom_greyharbor_south',
  tags: Object.freeze(['flora', 'aquatic', 'fish', 'flat_flounder', 'deep_seabed', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 52,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'aquatic',
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    habitatMedium: 'marine_pelagic',
    dietType: 'predator',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'deepsea_flat_flounder',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: FLOUNDER_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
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
