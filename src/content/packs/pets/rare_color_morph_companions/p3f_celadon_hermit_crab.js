/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_celadon_hermit_crab.js
 * Session 5 Phase 3 - Wave P3F21 - Seat neon02
 *
 * Asset: `c9_pet_celadon_hermit_crab`
 * Pack: `pack_c9_rare_color_morph_companions`
 * Name: 青瓷寄居蟹 / Celadon Hermit Crab
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted coastal hermit crab (`axialProfile`, `sculptor`, `loftSocketPlug`)
 *   carrying a multi-whorl celadon porcelain spiral conch shell (`shell` joint) with glossy
 *   pearlescent glaze (`iridescent_scale`) and delicate ice-crackle vein lines.
 * - Asymmetric coral-orange chelipeds (`arm_L` heavy shield claw, `arm_R` nimble feeder claw),
 *   orange-and-white banded eyestalks, slender sweeping antennae, and articulated crustacean
 *   mouthparts & maxillipeds via `oralSculpt` (`oral: mouth.meta`).
 * - Three pairs of 3-segment articulated walking legs (`leg_{FL,FR,ML,MR,BL,BR}_{upper,lower,paw}`)
 *   grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'heavy'`).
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
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.007,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2c852",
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
        -0.035,
        0.042,
        0.042
      ],
      "max": [
        -0.014,
        0.056,
        0.056
      ]
    },
    "center": [
      -0.0245,
      0.049,
      0.049
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.007,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": "#e86c36",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.021,
        0.042,
        0.042
      ],
      "max": [
        0.042,
        0.056,
        0.056
      ]
    },
    "center": [
      0.0315,
      0.049,
      0.049
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.007,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": "#e86c36",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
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


export const ASSET_ID = 'c9_pet_celadon_hermit_crab';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.007;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.16, 0.24, 0.28]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.035, 0.042, 0.042], max: [-0.014, 0.056, 0.056] }, center: [-0.0245, 0.049, 0.049], facing: [0, 0, 1], voxelSize: 0.007, pupilShape: 'Compound', irisHex: '#161c24', eyelidHex: '#e86c36', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.021, 0.042, 0.042], max: [0.042, 0.056, 0.056] }, center: [0.0315, 0.049, 0.049], facing: [0, 0, 1], voxelSize: 0.007, pupilShape: 'Compound', irisHex: '#161c24', eyelidHex: '#e86c36', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  strideHz: 1.92,
  sway: 0.055,
  lateral: 0.048,
  counter: 0.042,
  tailLag: 0.35,
  crestLag: 0.25,
  breathHz: 0.46,
  breath: 0.012,
  curiosity: 0.45,
  idle: 'forage',
  windup: 0.24,
  strike: 0.12,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
});

// Celadon crackle-glaze porcelain & coral-orange hermit crab palette (never 0)
const PAL = Object.freeze({
  celadonHighlight: 0xe6f6f1,
  celadonPale: 0xbde5dc,
  celadonMid: 0x95cfc4,
  celadonDeep: 0x6ea9a0,
  celadonSuture: 0x528882,
  crackleLine: 0x456e6a,
  porcelainLip: 0xf4faf7,
  coralBright: 0xf06d42,
  coralMid: 0xd95530,
  coralDeep: 0xb03e22,
  coralCream: 0xf7cbb4,
  clawTipWhite: 0xfaf2e8,
  stalkWhite: 0xf8f3eb,
  stalkOrange: 0xeb7844,
  eyeDark: 0x181515,
  eyeGlint: 0xfcfaf5,
  antennaRed: 0xc94828,
  legTipDark: 0x6e2a1b,
  throat: 0x5e2420,
  palate: 0xa64d3d,
  gum: 0x2e2420,
  tongue: 0xeb9c84,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeCeladonGlaze(x, y, z, whorlT = 0) {
  // Subtle organic ice-crackle porcelain vein pattern
  const c1 = Math.sin(x * 0.62 + y * 0.48 - z * 0.51);
  const c2 = Math.cos(x * 0.44 - y * 0.59 + z * 0.46);
  if (Math.abs(c1 + c2) < 0.085) return PAL.crackleLine;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (whorlT > 0.78) return n > 0.45 ? PAL.celadonHighlight : PAL.celadonPale;
  if (y > 22 && n > 0.55) return PAL.celadonHighlight;
  if (y < 12) return PAL.celadonDeep;
  return n > 0.55 ? PAL.celadonPale : PAL.celadonMid;
}

function shadeCrabBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v < -0.25) return PAL.coralCream;
  if (v > 0.48) return n > 0.4 ? PAL.coralBright : PAL.coralMid;
  return n > 0.5 ? PAL.coralMid : PAL.coralDeep;
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  shell: jointLimits('shell', false, { rx: [-0.16, 0.18], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.25, 0.28], ry: [-0.32, 0.32], rz: [-0.2, 0.2] }),
  jaw: jointLimits('jaw', false, { rx: [-0.06, 0.48], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  arm_L: jointLimits('arm_L', false, { rx: [-0.6, 0.55], ry: [-0.5, 0.55], rz: [-0.45, 0.45] }),
  arm_R: jointLimits('arm_R', false, { rx: [-0.6, 0.55], ry: [-0.55, 0.5], rz: [-0.45, 0.45] }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.70], ry: [-0.25, 0.25], rz: [-0.35, 0.35] }),
  leg_L1_paw: jointLimits('leg_L1_paw', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.25, 0.25] }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.70], ry: [-0.25, 0.25], rz: [-0.35, 0.35] }),
  leg_R1_paw: jointLimits('leg_R1_paw', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.25, 0.25] }),
  leg_L2_upper: jointLimits('leg_L2_upper', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  leg_L2_lower: jointLimits('leg_L2_lower', false, { rx: [0, 0.70], ry: [-0.25, 0.25], rz: [-0.35, 0.35] }),
  leg_L2_paw: jointLimits('leg_L2_paw', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.25, 0.25] }),
  leg_R2_upper: jointLimits('leg_R2_upper', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  leg_R2_lower: jointLimits('leg_R2_lower', false, { rx: [0, 0.70], ry: [-0.25, 0.25], rz: [-0.35, 0.35] }),
  leg_R2_paw: jointLimits('leg_R2_paw', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.25, 0.25] }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.70], ry: [-0.25, 0.25], rz: [-0.35, 0.35] }),
  leg_L3_paw: jointLimits('leg_L3_paw', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.25, 0.25] }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.70], ry: [-0.25, 0.25], rz: [-0.35, 0.35] }),
  leg_R3_paw: jointLimits('leg_R3_paw', false, { rx: [-0.45, 0.45], ry: [-0.2, 0.2], rz: [-0.25, 0.25] }),
});

// Crustacean motionFit: 4 primary corner walking-leg chains grounded flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower', 'leg_L1_paw']),
      at: Object.freeze([-2 * VOXEL_SIZE, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower', 'leg_R1_paw']),
      at: Object.freeze([2 * VOXEL_SIZE, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower', 'leg_L3_paw']),
      at: Object.freeze([-2 * VOXEL_SIZE, -4 * VOXEL_SIZE, -1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower', 'leg_R3_paw']),
      at: Object.freeze([2 * VOXEL_SIZE, -4 * VOXEL_SIZE, -1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Hermit crab exposed cephalothorax axial profile [z, centreY, rx, ry] (-5 to +15)
const CRAB_PROFILE = axialProfile([
  [-5, 10.2, 7.6, 5.4],
  [1, 10.0, 8.2, 5.2],
  [7, 9.8, 7.8, 4.8],
  [12, 9.6, 6.4, 4.0],
  [15, 9.4, 4.2, 2.8],
]);

// Material-aware bone sculptor for glossy celadon crackle-glaze porcelain & coral chitin
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const rod = (nodes, color, mat = 1) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, material: mat, stepsPerSeg: 44 }
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(CRAB_PROFILE, {
    hinge: [0, 8.2, 10],
    lip: () => 8.8,
    tip: 15,
    baleen: false,
    skin: (x, y, z) => shadeCrabBody(x, y, z, 0),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 11, tip: 16 },
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return rigHandle.bone(name, parent, pivot);
      const defaultMat = name === 'shell' ? 'glaze' : 'scale';
      return rigHandle.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => {
          const cleanMat = mat === 'iridescent_scale'
            ? (name === 'shell' ? 'glaze' : 'scale')
            : (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
          return origSet(x, y, z, col, cleanMat);
        };
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partMat = createMaterialPart(semRig);

  const plugHead = loftSocketPlug(CRAB_PROFILE, 8, -1, 0.34, 2);

  // 1. TORSO: Exposed coral-orange cephalothorax emerging from the porcelain shell aperture
  partMat('torso', 'root', [0, 10, 2], [-10, 4, -9], [10, 17, 11], ({ loft }) => {
    loft(CRAB_PROFILE, -5, 8, (x, y, z, v) => {
      if (v > 0.35) return [shadeCrabBody(x, y, z, v), 'iridescent_scale'];
      return shadeCrabBody(x, y, z, v);
    });
    const [tCy, tRx, tRy] = CRAB_PROFILE(-5);
    for (const [dz, sc] of [[1, 0.85], [2, 0.64], [3, 0.38]]) {
      loft(() => [tCy, tRx * sc, tRy * sc], -5 - dz, -5 - dz, (x, y, z, v) => {
        if (v > 0.35) return [shadeCrabBody(x, y, z, v), 'iridescent_scale'];
        return shadeCrabBody(x, y, z, v);
      });
    }
  });

  // 2. SHELL: Multi-whorl celadon crackle-glaze spiral conch shell with pearlescent sheen
  partMat('shell', 'torso', [0, 12, -4], [-15, 6, -28], [15, 34, 8], ({ point }) => {
    // Sweep 4 diminishing helical whorls spiraling backward-upward from aperture to spire apex
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const theta = t * Math.PI * 6.5;
      const whorlR = (1.0 - t * 0.88) * 5.2;
      const tubeR = Math.max(1.2, (1.0 - t * 0.84) * 8.6);
      // Spine axis rises up and back from (0, 13, 0) to spire apex (1, 30, -24)
      const axX = Math.cos(theta) * whorlR + t * 1.2;
      const axY = 13.5 + t * 17.5 + Math.sin(theta) * whorlR * 0.65;
      const axZ = 0.0 - t * 23.5 + Math.sin(theta) * whorlR * 0.35;

      const rInt = Math.ceil(tubeR);
      const r2 = tubeR * tubeR;
      const x0 = Math.round(axX) - rInt;
      const x1 = Math.round(axX) + rInt;
      const y0 = Math.round(axY) - rInt;
      const y1 = Math.round(axY) + rInt;
      const z0 = Math.round(axZ) - rInt;
      const z1 = Math.round(axZ) + rInt;

      for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const dx = x - axX;
            const dy = y - axY;
            const dz = z - axZ;
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > r2) continue;
            // Hollow out the front aperture so crab torso emerges cleanly
            if (t < 0.08 && z > 2 && d2 < (tubeR - 2.0) ** 2) continue;
            // Crisp white porcelain aperture lip rim
            if (t < 0.05 && z >= 2) {
              point(x, y, z, PAL.porcelainLip, 'iridescent_scale');
            } else {
              const isSuture = Math.abs(Math.sin(theta * 0.5)) < 0.14 && d2 > r2 * 0.72;
              const col = isSuture ? PAL.celadonSuture : shadeCeladonGlaze(x, y, z, t);
              point(x, y, z, col, 'iridescent_scale');
            }
          }
        }
      }
    }
  });

  // 3. HEAD: Anterior carapace shield, banded orange-white eyestalks & sweeping antennae
  partMat('head', 'torso', [0, 10, 8], [-12, 5, 6], [12, 20, 24], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeCrabBody(x, y, z, 0));
    loft(CRAB_PROFILE, 8, 15, (x, y, z, v, u, depth) => {
      if (z >= 10) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      if (v > 0.35) return [shadeCrabBody(x, y, z, v), 'iridescent_scale'];
      return shadeCrabBody(x, y, z, v);
    });
    // Interior-only sealed throat bulkhead at z = 10 wrapped in coral carapace
    for (let x = -2; x <= 2; x++) {
      for (let y = 6; y <= 10; y++) point(x, y, 10, mouth.meta.throat);
      point(x, 5, 10, shadeCrabBody(x, 5, 10, 0));
    }
    for (let y = 6; y <= 10; y++) {
      for (const sx of [-3, 3]) point(sx, y, 10, shadeCrabBody(sx, y, 10, 0));
    }
    // Interior-only vaulted palate at z = 13 strictly at x = 0 beneath coral carapace
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      const yRoof = ax <= 1 ? 11 : 9;
      for (let y = 5; y < yRoof; y++) clear(x, y, 13);
      if (ax === 0) {
        point(0, yRoof, 13, PAL.palate);
        point(0, yRoof + 1, 13, shadeCrabBody(0, yRoof + 1, 13, 0.4));
      } else {
        for (let y = yRoof; y <= 11; y++) point(x, y, 13, shadeCrabBody(x, y, 13, 0));
      }
    }
    point(0, 11, 14, shadeCrabBody(0, 11, 14, 0));
    for (let z = 13; z <= 16; z++) clear(0, 8, z);

    // Iconic orange-and-white banded upright eyestalks & slender sweeping antennae
    for (const s of [-1, 1]) {
      // Banded stalk rising from (s*3, 12, 13) to (s*3.5, 17, 14)
      for (let h = 0; h <= 4; h++) {
        const ex = Math.round(s * (3 + h * 0.15));
        const ey = 12 + h;
        const ez = 13 + (h >= 2 ? 1 : 0);
        point(ex, ey, ez, h % 2 === 0 ? PAL.stalkOrange : PAL.stalkWhite);
      }
      // Option B recessed living compound eye atop eyestalk (cleared first)
      for (let ex = s * 4 - 1; ex <= s * 4 + 1; ex++) {
        for (let ey = 16; ey <= 19; ey++) {
          for (let ez = 13; ez <= 16; ez++) clear(ex, ey, ez);
        }
      }
      // Solid dark backing behind eye cornea
      for (let ex = s * 4 - 1; ex <= s * 4 + 1; ex++) {
        for (let ey = 16; ey <= 18; ey++) {
          point(ex, ey, 13, 0x0b0e14);
        }
      }
      // Layered orthogonal eye_cornea (iris, dark pupil, bright glint)
      for (let ex = s * 4 - 1; ex <= s * 4 + 1; ex++) {
        for (let ey = 16; ey <= 17; ey++) {
          for (let ez = 14; ez <= 15; ez++) {
            const isPupil = ex === s * 4 && ey === 17 && ez === 15;
            const isGlint = ex === s * 4 + s && ey === 17 && ez === 15;
            point(ex, ey, ez, isGlint ? PAL.eyeGlint : (isPupil ? 0x080a0f : PAL.eyeDark), 'eye_cornea');
          }
        }
      }
      // Upper eyelid shutter rim + 1-voxel brow overhang
      for (let ex = s * 4 - 1; ex <= s * 4 + 1; ex++) {
        point(ex, 18, 14, PAL.stalkOrange, 'eyelid_skin');
        point(ex, 18, 15, PAL.stalkOrange, 'eyelid_skin');
        point(ex, 19, 14, PAL.stalkWhite, 'eyelid_skin');
        point(ex, 19, 15, PAL.stalkWhite, 'eyelid_skin');
      }
      // Slender sweeping crimson-orange antennae curving outward-forward
      for (let k = 1; k <= 8; k++) {
        const ax = Math.round(s * (3 + k * 0.95));
        const ay = Math.round(11.5 + Math.sin(k * 0.35) * 1.4);
        const az = Math.round(14 + k * 0.9);
        point(ax, ay, az, k > 5 ? PAL.coralBright : PAL.antennaRed);
      }
    }
  });

  // 4. JAW: Articulated crustacean maxilliped mouthparts via oralSculpt
  partMat('jaw', 'head', [0, 8.2, 10], [-5, 4, 9], [5, 10, 16], ({ point, clear, loft }) => {
    loft(CRAB_PROFILE, 10, 15, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeCrabBody(x, y, z, 0);
      }
      return col;
    });
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      const yTop = ax <= 1 ? 6 : 8;
      for (let y = yTop + 1; y <= 10; y++) clear(x, y, 13);
      point(x, 5, 13, shadeCrabBody(x, 5, 13, 0));
      if (ax === 0) {
        point(0, yTop, 13, PAL.tongue);
      } else {
        for (let y = 6; y <= yTop; y++) point(x, y, 13, shadeCrabBody(x, y, 13, 0));
      }
    }
    point(0, 6, 14, shadeCrabBody(0, 6, 14, 0));
  });

  // 5. ARM_L: Heavy asymmetric coral-orange left shield claw (hermit crab door-claw)
  partMat('arm_L', 'torso', [-7, 8, 9], [-16, 2, 7], [-2, 15, 24], ({ point, rod }) => {
    // Muscular segmented cheliped arm
    rod(
      [
        [-7, 8, 9, 2.5],
        [-11, 7, 13, 2.8],
        [-10, 6.5, 17, 3.6],
      ],
      PAL.coralMid,
      'iridescent_scale'
    );
    // Broad rounded coral-orange shield manus (palm) & stout ivory-tipped pincer fingers
    fillBox(point, -14, 3, 15, -5, 11, 22, (x, y, z) => {
      const dx = (x + 9.5) / 4.6;
      const dy = (y - 7.0) / 4.0;
      const dz = (z - 18.2) / 3.8;
      if (dx * dx + dy * dy + dz * dz > 1.0) return null;
      if (z >= 21 && y >= 5 && y <= 8) return PAL.clawTipWhite;
      return [y >= 8 ? PAL.coralBright : PAL.coralDeep, 'iridescent_scale'];
    });
    // Articulated upper & lower pincer tips
    rod(
      [
        [-9, 8.5, 20, 1.8],
        [-6, 8.0, 22.5, 1.1],
      ],
      PAL.clawTipWhite
    );
    rod(
      [
        [-9, 5.2, 20, 1.7],
        [-6, 5.6, 22.5, 1.1],
      ],
      PAL.clawTipWhite
    );
  });

  // 6. ARM_R: Smaller nimble coral-orange right feeder claw
  partMat('arm_R', 'torso', [7, 8, 9], [2, 3, 7], [15, 13, 22], ({ rod }) => {
    rod(
      [
        [7, 8, 9, 2.1],
        [10.5, 7, 13, 2.2],
        [9.5, 6.5, 16.5, 2.5],
      ],
      PAL.coralBright,
      'iridescent_scale'
    );
    rod(
      [
        [9.5, 7.6, 17, 1.5],
        [7.2, 7.2, 20.5, 0.9],
      ],
      PAL.clawTipWhite
    );
    rod(
      [
        [9.5, 5.4, 17, 1.4],
        [7.2, 5.8, 20.5, 0.9],
      ],
      PAL.clawTipWhite
    );
  });

  // 7..24. SIX ARTICULATED 3-SEGMENT WALKING LEGS (L1/R1, L2/R2, L3/R3) FLUSH AT Y = 0
  const legSpecs = [
    { id: 'L1', s: -1, hipZ: 6, kneeX: -14, footX: -17, footZ: 10 },
    { id: 'R1', s: 1, hipZ: 6, kneeX: 14, footX: 17, footZ: 10 },
    { id: 'L2', s: -1, hipZ: 1, kneeX: -15, footX: -19, footZ: 2 },
    { id: 'R2', s: 1, hipZ: 1, kneeX: 15, footX: 19, footZ: 2 },
    { id: 'L3', s: -1, hipZ: -4, kneeX: -14, footX: -17, footZ: -7 },
    { id: 'R3', s: 1, hipZ: -4, kneeX: 14, footX: 17, footZ: -7 },
  ];

  for (const { id, s, hipZ, kneeX, footX, footZ } of legSpecs) {
    const hipX = s * 7;
    const midX = Math.round((kneeX + footX) * 0.5);
    const midZ = Math.round((hipZ + footZ) * 0.5);

    const uLo = [Math.min(hipX, kneeX) - 3, 6, Math.min(hipZ, midZ) - 3];
    const uHi = [Math.max(hipX, kneeX) + 3, 15, Math.max(hipZ, midZ) + 3];
    partMat(`leg_${id}_upper`, 'torso', [hipX, 9, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [hipX, 9, hipZ, 2.0],
          [Math.round((hipX + kneeX) * 0.5), 11, hipZ, 1.9],
          [kneeX, 10, midZ, 1.8],
        ],
        PAL.coralMid,
        'iridescent_scale'
      );
    });

    const lLo = [Math.min(kneeX, midX) - 3, 2, Math.min(midZ, footZ) - 3];
    const lHi = [Math.max(kneeX, midX) + 3, 12, Math.max(midZ, footZ) + 3];
    partMat(`leg_${id}_lower`, `leg_${id}_upper`, [kneeX, 10, midZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [kneeX, 10, midZ, 1.7],
          [midX, 7, footZ, 1.6],
          [footX - s, 4, footZ, 1.5],
        ],
        (x, y) => (y <= 6 ? PAL.coralCream : PAL.coralBright),
        'iridescent_scale'
      );
    });

    const pLo = [Math.min(footX - s, footX) - 3, 0, footZ - 3];
    const pHi = [Math.max(footX - s, footX) + 3, 6, footZ + 3];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [footX - s, 4, footZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [footX - s, 4, footZ, 1.4],
          [footX, 1.8, footZ, 1.4],
        ],
        PAL.coralDeep
      );
      // Pointed crustacean dactylus foot tip resting strictly flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, footX - 1, 0, footZ - 1, footX + 1, 2, footZ + 1, (x, y) => {
        return y === 0 ? PAL.legTipDark : PAL.coralDeep;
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
  name: '青瓷寄居蟹',
  nameEn: 'Celadon Hermit Crab',
  lore: '背负温润影青瓷釉螺旋海螺壳的稀有异色小宠，壳面浮现细腻冰裂纹与珍珠水光，一大一小珊瑚橘红双螯与橘白柄眼机敏灵动。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'crustacean_arachnid',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'rare_morph', 'hermit_crab', 'celadon_porcelain', 'crustacean']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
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
