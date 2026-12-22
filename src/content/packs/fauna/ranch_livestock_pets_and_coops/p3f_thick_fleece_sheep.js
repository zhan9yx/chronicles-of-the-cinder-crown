/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_thick_fleece_sheep.js
 * Session 5 Phase 3 - Wave P3F13 - Seat neon02
 *
 * Asset: `c8_rnch_thick_fleece_sheep`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 厚毛绵绒羊 / Thick-Fleece Meadow Sheep
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted plump cloud-like woolly ranch sheep (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with billowing sculpted cream-white fleece puffs across torso and haunches,
 *   dark charcoal-brown ovine face crowned with a fluffy wool tuft, drooping charcoal ears
 *   (`ear_L/R`), warm amber sheep eyes, and puffy woolly stub tail (`tail_0 -> tail_1`).
 * - Articulated herbivore oral cavity & tongue via `oralSculpt` (`oral: mouth.meta`).
 * - Four slender dark 3-segment ungulate legs with woolly upper cuffs and dark cloven hooves
 *   (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at `y = 0` on both LOD0 and
 *   LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'ungulate'`),
 *   with generous neck/head pitch so `graze` brings the snout low toward meadow grass.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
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
      lashHex: '#221b18',
      eyelidHex: "#544438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8b654",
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
        -0.084,
        0.014,
        0.07
      ],
      "max": [
        -0.042,
        0.042,
        0.112
      ]
    },
    "center": [
      -0.063,
      0.028,
      0.091
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#3f3a36",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.056,
        0.014,
        0.07
      ],
      "max": [
        0.098,
        0.042,
        0.112
      ]
    },
    "center": [
      0.077,
      0.028,
      0.091
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#3f3a36",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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


export const ASSET_ID = 'c8_rnch_thick_fleece_sheep';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.014;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_charge',
  'attack_stomp',
  'backstep',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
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
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.92, 0.68, 0.18]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.084, 0.014, 0.07], max: [-0.042, 0.042, 0.112] }, center: [-0.063, 0.028, 0.091], facing: [-1, 0, 0], voxelSize: 0.014, pupilShape: 'HorizontalRect', irisHex: '#d97706', eyelidHex: '#3f3a36', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.056, 0.014, 0.07], max: [0.098, 0.042, 0.112] }, center: [0.077, 0.028, 0.091], facing: [1, 0, 0], voxelSize: 0.014, pupilShape: 'HorizontalRect', irisHex: '#d97706', eyelidHex: '#3f3a36', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'ungulate',
  intelligenceTier: 'Low',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['doze', 'sleep', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  strideHz: 1.72,
  sway: 0.052,
  lateral: 0.032,
  counter: 0.044,
  tailLag: 0.52,
  crestLag: 0.24,
  breathHz: 0.45,
  breath: 0.013,
  curiosity: 0.38,
  idle: 'forage',
  windup: 0.3,
  strike: 0.14,
  recovery: 0.38,
  availableActions: AVAILABLE_ACTIONS,
});

// Cream-white thick fleece & charcoal-brown face sheep palette (never 0)
const PAL = Object.freeze({
  woolBright: 0xf7f3e8,
  woolCream: 0xf1ead9,
  woolWarm: 0xe2d7c2,
  woolShade: 0xcfc1a7,
  faceLight: 0x52463d,
  faceMid: 0x423832,
  faceDark: 0x332b26,
  noseDark: 0x241e1b,
  earInner: 0xc99288,
  eyeAmber: 0xdba638,
  eyePupil: 0x1b1512,
  eyeGlint: 0xfaf7f0,
  legDark: 0x3b322d,
  hoofDark: 0x26201d,
  hoofMid: 0x362e29,
  hoofCleft: 0x1a1513,
  throat: 0x471f27,
  palate: 0x944352,
  gum: 0x2e2420,
  tongue: 0xe07b8e,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeWool(x, y, z, v = 0) {
  // Subtle curly wool clumping via 3D sinusoidal puff modulation
  const puff = Math.sin(x * 0.55) * Math.cos(y * 0.55) + Math.sin(z * 0.5);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v < -0.42) return puff > 0.2 ? PAL.woolWarm : PAL.woolShade;
  if (puff > 0.45 || (v > 0.45 && n > 0.35)) return PAL.woolBright;
  if (puff > -0.25) return PAL.woolCream;
  return PAL.woolWarm;
}

function shadeFace(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v > 0.35) return n > 0.5 ? PAL.faceLight : PAL.faceMid;
  return n > 0.4 ? PAL.faceMid : PAL.faceDark;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.98], ry: [-0.45, 0.45], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.72], ry: [-0.48, 0.48], rz: [-0.26, 0.26] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.48], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.32], ry: [-0.26, 0.26], rz: [-0.25, 0.34] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.32], ry: [-0.26, 0.26], rz: [-0.34, 0.25] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.38], ry: [-0.45, 0.45], rz: [-0.28, 0.28] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.4], ry: [-0.5, 0.5], rz: [-0.3, 0.3] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.7, 0.68], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.85, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.7, 0.68], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.85, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.38, 0.88], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.72], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.38, 0.88], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Ungulate motionFit: 4 grounded cloven-hoof 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Plump woolly meadow sheep axial profile [z, centreY, rx, ry] (-24 to +35)
const SHEEP_PROFILE = axialProfile([
  [-24, 33.5, 6.0, 5.8],
  [-18, 34.8, 12.2, 11.4],
  [-8, 35.2, 13.6, 12.4],
  [4, 35.4, 13.8, 12.6],
  [13, 36.2, 12.0, 11.2],
  [19, 39.2, 8.2, 8.2],
  [23, 41.2, 6.8, 6.6],
  [28, 39.8, 5.4, 5.0],
  [33, 38.0, 3.8, 3.4],
  [35, 37.4, 2.6, 2.4],
]);

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y, z);
        if (c != null) point(x, y, z, c);
      }
    }
  }
}

function addWoolPuff(point, cx, cy, cz, rx, ry, rz) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          point(x, y, z, shadeWool(x, y, z, (y - cy) / ry));
        }
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(SHEEP_PROFILE, {
    hinge: [0, 35.6, 27],
    lip: () => 36.2,
    tip: 34,
    baleen: false,
    skin: (x, y, z) => shadeFace(x, y, z, -0.2),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 27 },
    lodStep: 2,
  });

  const part = sculptor(rigHandle);

  const plugTorso = loftSocketPlug(SHEEP_PROFILE, -6, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(SHEEP_PROFILE, 14, -1, 0.34, 2);
  const plugHead = loftSocketPlug(SHEEP_PROFILE, 21, -1, 0.36, 2);

  // 1. PELVIS: Billowing woolly hindquarters with cloud-like fleece puffs
  part('pelvis', 'root', [0, 35, -15], [-17, 21, -27], [17, 50, -4], ({ point, loft }) => {
    loft(SHEEP_PROFILE, -24, -6, (x, y, z, v) => shadeWool(x, y, z, v));
    for (const s of [-1, 1]) {
      addWoolPuff(point, s * 11.5, 36, -16, 4.4, 4.6, 4.8);
      addWoolPuff(point, s * 12.2, 34, -9, 4.6, 4.8, 4.8);
    }
    addWoolPuff(point, 0, 45.5, -14, 7.5, 3.6, 6.2);
  });

  // 2. TORSO: Thick sculpted cloud-like fleece barrel with layered wool puffs
  part('torso', 'pelvis', [0, 35, -6], [-18, 21, -9], [18, 52, 17], ({ point, loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeWool(x, y, z, 0));
    loft(SHEEP_PROFILE, -6, 14, (x, y, z, v) => shadeWool(x, y, z, v));
    for (const s of [-1, 1]) {
      addWoolPuff(point, s * 12.6, 36, -1, 4.6, 5.0, 5.2);
      addWoolPuff(point, s * 12.4, 37, 8, 4.6, 5.0, 5.0);
    }
    addWoolPuff(point, 0, 46.8, 0, 8.2, 3.8, 6.8);
    addWoolPuff(point, 0, 46.4, 9, 7.6, 3.6, 5.8);
  });

  // 3. NECK_0: Thick woolly ruff collar transitioning to dark ovine throat
  part('neck_0', 'torso', [0, 37, 14], [-13, 27, 11], [13, 50, 23], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeWool(x, y, z, 0));
    loft(SHEEP_PROFILE, 14, 21, (x, y, z, v) => {
      if (z >= 20 && v < 0.25) return shadeFace(x, y, z, v);
      return shadeWool(x, y, z, v);
    });
    // Fluffy fleece ruff framing the neck
    addWoolPuff(point, 0, 45.5, 16, 6.8, 3.4, 4.2);
  });

  // 4. HEAD: Dark charcoal-brown ovine face, tufted wool crown, amber eyes & dark muzzle
  sculptMatBone(rigHandle, 'head', 'neck_0', [0, 40, 21], [-9, 32, 18], [9, 51, 37], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeFace(x, y, z, 0));
    loft(SHEEP_PROFILE, 21, 35, (x, y, z, v, u, depth) => {
      if (z >= 27) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      // Dark nostrils & nose tip
      if (z >= 34 && Math.abs(x) <= 2 && v >= -0.15) return PAL.noseDark;
      return shadeFace(x, y, z, v);
    });

    // Interior-only vaulted palate roof (z = 29..31) & sealed throat bulkhead (z = 27)
    for (let z = 29; z <= 31; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 38 : 36;
        for (let y = 32; y < yRoof; y++) clear(x, y, z);
        if (ax === 2) {
          for (let y = 36; y <= 38; y++) point(x, y, z, shadeFace(x, y, z, 0));
        } else {
          point(x, 38, z, ax === 0 ? PAL.palate : shadeFace(x, 38, z, 0));
          point(x, 39, z, shadeFace(x, 39, z, 0.5));
        }
      }
    }
    for (let x = -2; x <= 2; x++) point(x, 32, 27, PAL.faceDark);
    for (let y = 33; y <= 37; y++) {
      for (const sx of [-3, 3]) point(sx, y, 27, PAL.faceDark);
      for (let x = -2; x <= 2; x++) point(x, y, 27, mouth.meta.throat);
    }

    // Iconic fluffy cream-white wool tuft perched on the sheep's crown & brow
    addWoolPuff(point, 0, 47.0, 23, 5.4, 3.2, 4.4);
    addWoolPuff(point, -2.5, 46.2, 26, 2.8, 2.4, 2.6);
    addWoolPuff(point, 2.5, 46.2, 26, 2.8, 2.4, 2.6);

    // Option B micro-recessed warm golden-amber sheep eyes with horizontal pupils
    for (const s of [-1, 1]) {
      for (let ey = 41; ey <= 44; ey++) {
        for (let ez = 26; ez <= 29; ez++) {
          clear(s * 6, ey, ez);
          clear(s * 5, ey, ez);
          clear(s * 4, ey, ez);
        }
      }
      for (let ey = 41; ey <= 42; ey++) {
        for (let ez = 26; ez <= 28; ez++) {
          point(s * 3, ey, ez, 0x0f172a);
          const isPupil = ey === 42 && (ez === 26 || ez === 27);
          const isGlint = ey === 42 && ez === 28;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeAmber;
          point(s * 4, ey, ez, col, 'eye_cornea');
          point(s * 5, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 26; ez <= 28; ez++) {
        point(s * 4, 43, ez, 0x3f3a36, 'eyelid_skin');
        point(s * 5, 43, ez, 0x3f3a36, 'eyelid_skin');
        point(s * 6, 43, ez, 0x3f3a36, 'eyelid_skin');
        point(s * 4, 44, ez, 0x3f3a36, 'eyelid_skin');
        point(s * 5, 44, ez, 0x3f3a36, 'eyelid_skin');
      }
    }
  });

  // 5. JAW: Articulated lower ovine jaw via oralSculpt
  part('jaw', 'head', [0, 35.6, 27], [-5, 32, 26], [5, 38, 35], ({ point, rod, loft }) => {
    loft(SHEEP_PROFILE, 27, 34, (x, y, z, v, u, depth) => {
      if (z >= 29 && z <= 31 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 36 : 34;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.tongue || col === PAL.gum) {
        return shadeFace(x, y, z, v);
      }
      return col;
    });
    for (let x = -2; x <= 2; x++) {
      for (let y = 33; y <= 35; y++) point(x, y, 28, PAL.faceDark);
    }
    for (let z = 29; z <= 31; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 33; y <= 36; y++) point(x, y, z, shadeFace(x, y, z, -0.5));
        } else {
          point(x, 33, z, PAL.faceDark);
          point(x, 34, z, ax === 0 ? PAL.tongue : PAL.faceDark);
        }
      }
    }
    for (let z = 32; z <= 33; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 34, z, PAL.faceDark);
        point(x, 35, z, PAL.faceDark);
      }
    }
  });

  // 6 & 7. EAR_L / EAR_R: Drooping dark charcoal-brown sheep ears with dusty-rose inner lining
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -15 : 5;
    const hiX = s < 0 ? -5 : 15;
    part(`ear_${side}`, 'head', [s * 6, 43, 23], [loX, 37, 20], [hiX, 46, 27], ({ point }) => {
      for (let step = 0; step <= 7; step++) {
        const t = step / 7;
        const cx = s * (6.2 + t * 7.2);
        const cy = 43.2 - t * t * 4.5;
        const cz = 23.0 + t * 1.5;
        const halfD = Math.max(1.0, (1.0 - t * 0.55) * 2.2);
        const x0 = Math.round(cx - 1);
        const x1 = Math.round(cx + 1);
        const y0 = Math.round(cy - 1);
        const y1 = Math.round(cy + 1);
        const z0 = Math.round(cz - halfD);
        const z1 = Math.round(cz + halfD);
        for (let z = z0; z <= z1; z++) {
          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              point(x, y, z, y === y0 && z >= Math.round(cz) ? PAL.earInner : PAL.faceDark);
            }
          }
        }
      }
    });
  }

  // 8 & 9. TAIL_0 -> TAIL_1: Puffy drooping woolly stub tail
  part('tail_0', 'pelvis', [0, 34, -24], [-5, 27, -29], [5, 39, -22], ({ rod }) => {
    rod(
      [
        [0, 34, -24, 3.6],
        [0, 31.5, -26.5, 3.4],
      ],
      (x, y, z) => shadeWool(x, y, z, 0)
    );
  });

  part('tail_1', 'tail_0', [0, 31.5, -26.5], [-4, 23, -31], [4, 34, -24], ({ rod }) => {
    rod(
      [
        [0, 31.5, -26.5, 3.2],
        [0, 27.5, -28.0, 2.8],
        [0, 25.0, -28.2, 2.0],
      ],
      (x, y, z) => shadeWool(x, y, z, -0.2)
    );
  });

  // 10..21. FOUR SLENDER DARK 3-SEGMENT LEGS WITH WOOLLY CUFFS & CLOVEN HOOVES FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -7, hipZ: 10, kneeZ: 9, ankleZ: 10, isRear: false },
    { id: 'FR', sx: 7, hipZ: 10, kneeZ: 9, ankleZ: 10, isRear: false },
    { id: 'BL', sx: -7, hipZ: -14, kneeZ: -17, ankleZ: -15, isRear: true },
    { id: 'BR', sx: 7, hipZ: -14, kneeZ: -17, ankleZ: -15, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 5, 13, Math.min(hipZ, kneeZ) - 5];
    const uHi = [sx + 5, 32, Math.max(hipZ, kneeZ) + 5];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 28, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 28, hipZ, isRear ? 4.4 : 4.0],
          [sx, 22, Math.round((hipZ + kneeZ) * 0.5), 3.4],
          [sx, 15, kneeZ, 2.1],
        ],
        (x, y, z) => (y >= 21 ? shadeWool(x, y, z, 0) : PAL.legDark)
      );
    });

    const lLo = [sx - 3, 2, Math.min(kneeZ, ankleZ) - 3];
    const lHi = [sx + 3, 17, Math.max(kneeZ, ankleZ) + 3];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 15, kneeZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [sx, 15, kneeZ, 2.2],
          [sx, 9.5, Math.round((kneeZ + ankleZ) * 0.5), 2.1],
          [sx, 2.5, ankleZ, 2.1],
        ],
        PAL.legDark
      );
    });

    const pLo = [sx - 3, 0, ankleZ - 3];
    const pHi = [sx + 3, 7, ankleZ + 4];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 4, ankleZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [sx, 5.5, ankleZ, 2.1],
          [sx, 2.2, ankleZ + 0.4, 2.1],
        ],
        PAL.legDark
      );
      // Dark cloven ovine hooves resting strictly flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        if (x === sx && z === ankleZ + 3) return y === 0 ? PAL.hoofCleft : null;
        if (y === 0) return PAL.hoofDark;
        return PAL.hoofMid;
      });
    });
  }

  const handle = rigHandle.complete();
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '厚毛绵绒羊',
  nameEn: 'Thick-Fleece Meadow Sheep',
  lore: '专啃山坡燕麦嫩草，每隔三日可上剪毛台修剪一团厚实绵羊毛，受惊时爱挤作一团。',
  category: 'fauna',
  domain: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'ranch_livestock', 'fleece_sheep', 'ungulate']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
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
