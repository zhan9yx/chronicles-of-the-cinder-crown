/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_tabby_hearth_cat.js
 * Session 5 Phase 3 - Wave P3F04 - Seat neon02
 *
 * Asset: `c6_mnt_tabby_hearth_cat`
 * Pack: `pack_c6_wow_mounts_caravans_companions`
 * Name: 虎斑家猫 / Striped Tabby Caravan Cat
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted lithe feline silhouette (`axialProfile`, `sculptor`, `loftSocketPlug`)
 *   spanning supple hindquarters (`pelvis`), mackerel-striped torso (`torso`), collared neck
 *   (`neck_0`), rounded feline skull (`head`), triangular pink-lined ears (`ear_L/R`), and
 *   expressive upright ringed tail (`tail_0 -> tail_1 -> tail_2`).
 * - Warm mackerel-tabby coat with dark dorsal stripe, flank stripes, cream belly and dainty
 *   white paw socks, crimson cord ribbon collar with a `brass` bell, and
 *   amber-green eyes with `emissive_rune` catchlights.
 * - Articulated feline lower jaw, pink nose, and delicate fangs via `oralSculpt` (`oral: mouth.meta`).
 * - Four 3-segment feline legs (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at
 *   `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'canid'`), with generous neck/head pitch so `graze` dips the snout cleanly.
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
  loftAnatomical,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { coatFlowRelief } from '../../../../core/creature_motion/AnatomicalSections.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.009,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f5be32",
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
        -0.045,
        -0.009,
        0.072
      ],
      "max": [
        -0.018,
        0.018,
        0.081
      ]
    },
    "center": [
      -0.0315,
      0.0045,
      0.0765
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.009,
    "pupilShape": "VerticalSlit",
    "irisHex": "#76b82a",
    "eyelidHex": "#d4a373",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#76b82a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.027,
        -0.009,
        0.072
      ],
      "max": [
        0.054,
        0.018,
        0.081
      ]
    },
    "center": [
      0.0405,
      0.0045,
      0.0765
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.009,
    "pupilShape": "VerticalSlit",
    "irisHex": "#76b82a",
    "eyelidHex": "#d4a373",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#76b82a",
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


export const ASSET_ID = 'c6_mnt_tabby_hearth_cat';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.009;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.46, 0.72, 0.16]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.045, -0.009, 0.072], max: [-0.018, 0.018, 0.081] }, center: [-0.0315, 0.0045, 0.0765], facing: [0, 0, 1], voxelSize: 0.009, pupilShape: 'VerticalSlit', irisHex: '#76b82a', eyelidHex: '#d4a373', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.027, -0.009, 0.072], max: [0.054, 0.018, 0.081] }, center: [0.0405, 0.0045, 0.0765], facing: [0, 0, 1], voxelSize: 0.009, pupilShape: 'VerticalSlit', irisHex: '#76b82a', eyelidHex: '#d4a373', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Medium';
export const ATTACK_STYLE = 'feline_pounce_rake';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.75,
  sway: 0.048,
  lateral: 0.032,
  counter: 0.056,
  tailLag: 0.72,
  crestLag: 0.22,
  breathHz: 0.5,
  breath: 0.011,
  curiosity: 0.42,
  idle: 'forage',
  windup: 0.3,
  strike: 0.13,
  recovery: 0.38,
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions: AVAILABLE_ACTIONS,
});

// Warm mackerel-tabby hearth cat palette (never 0)
const PAL = Object.freeze({
  furMain: 0xb28356,
  furLight: 0xd6ae80,
  stripeDark: 0x4c3422,
  stripeDeep: 0x362316,
  cream: 0xf5efe4,
  pink: 0xe39598,
  pinkDeep: 0xc97378,
  eyeGreen: 0x76b82a,
  eyeGlint: 0xdaf56c,
  eyePupil: 0x181c14,
  collarRed: 0xb82020,
  collarDark: 0x871515,
  brassMid: 0xebba34,
  brassBright: 0xffe07a,
  throat: 0x3b1a24,
  palate: 0x8c3a50,
  gum: 0x2e2420,
  tongue: 0xe37c92,
  fangIvory: 0xfaf5eb,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeTabbyCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Soft cream belly and chest bib
  if (v < -0.32) return PAL.cream;
  // Dark dorsal spine stripe
  if (v > 0.56 && Math.abs(x) <= 2) return n > 0.45 ? PAL.stripeDark : PAL.stripeDeep;
  // Mackerel flank vertical tabby bars
  const stripePhase = Math.abs(z + Math.round(v * 2)) % 5;
  if (v > -0.15 && stripePhase === 0) return PAL.stripeDark;
  if (v > 0.1 && stripePhase === 1 && n > 0.55) return PAL.stripeDark;
  if (n > 0.65) return PAL.furLight;
  return PAL.furMain;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.26, 0.28], ry: [-0.26, 0.26], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.3, 0.34], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.95], ry: [-0.55, 0.55], rz: [-0.3, 0.3] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.72], ry: [-0.62, 0.62], rz: [-0.35, 0.35] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.58], ry: [-0.06, 0.06], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.35, 0.3], ry: [-0.28, 0.38], rz: [-0.22, 0.44] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.35, 0.3], ry: [-0.38, 0.28], rz: [-0.44, 0.22] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.6, 0.52], ry: [-0.58, 0.58], rz: [-0.4, 0.4] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.55, 0.52], ry: [-0.62, 0.62], rz: [-0.42, 0.42] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.55, 0.55], ry: [-0.65, 0.65], rz: [-0.45, 0.45] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.75, 0.72], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.95, 0.35], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.75, 0.72], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.95, 0.35], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.72, 0.75], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.38, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.72, 0.75], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.38, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.55, 0.55], ry: [-0.15, 0.15], rz: [-0.14, 0.14] }),
});

// Digitigrade feline motionFit (canid preset): 4 grounded 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Continuous feline body axial profile [z, centreY, rx, ry] from rump (-22) to nose tip (+34)
const CAT_PROFILE = axialProfile([
  [-22, 26.0, 3.6, 3.8],
  [-16, 26.4, 7.6, 7.0],
  [-8, 25.8, 6.8, 6.4],
  [2, 26.2, 7.0, 6.8],
  [11, 27.6, 7.4, 7.2],
  [17, 30.8, 5.8, 5.8],
  [22, 34.8, 7.4, 7.0],
  [27, 35.0, 7.6, 6.8],
  [31, 33.0, 4.6, 4.4],
  [34, 32.4, 2.4, 2.4],
]);

// Material-aware bone sculptor for brass bell & emissive amber-green eye highlights
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const clear = (x, y, z) => {
        if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
        else g.set(x - a, y - b, z - c, 0);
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
      draw({ point, rod, loft, clear });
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

function _w7b_orig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(CAT_PROFILE, {
    hinge: [0, 31, 24],
    lip: () => 31.8,
    tip: 34,
    baleen: false,
    skin: (x, y, z) => (z >= 29 ? PAL.cream : shadeTabbyCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
    throat: PAL.throat,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });

  const _i6w14TabbyLut = new Map([
    [PAL.furMain, 'fur'],
    [PAL.furLight, 'fur'],
    [PAL.stripeDark, 'fur'],
    [PAL.stripeDeep, 'fur'],
    [PAL.cream, 'fur'],
    [PAL.pink, 'skin_living'],
    [PAL.pinkDeep, 'skin_living'],
    [PAL.collarRed, 'fabric'],
    [PAL.collarDark, 'fabric'],
    [PAL.brassMid, 'brass'],
    [PAL.brassBright, 'brass'],
    [PAL.throat, 'skin_living'],
    [PAL.palate, 'skin_living'],
    [PAL.gum, 'skin_living'],
    [PAL.tongue, 'skin_living'],
    [PAL.fangIvory, 'plaster'],
  ]);
  _w14WrapBones(
    rigHandle,
    (n) => /collar/i.test(n) ? 'fabric' : /bell/i.test(n) ? 'brass' : 'fur',
    (_n, _r, _g, _b, p, rgb) => _i6w14TabbyLut.get(rgb) || p,
  );

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(CAT_PROFILE, -4, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(CAT_PROFILE, 13, -1, 0.34, 2);
  const plugHead = loftSocketPlug(CAT_PROFILE, 21, -1, 0.36, 2);

  const TABBY_RELIEF = (x, y, z) => coatFlowRelief(x, y, z, 0.42, 0.16, 41) + 0.25;
  const TABBY_LANDMARKS = [
    { mirror: true, x: 5.0, y: 27.0, z: -14, rx: 4.2, ry: 5.0, rz: 7.0, weight: 0.68 },
    { mirror: false, x: 0, y: 31.2, z: -10, rx: 2.8, ry: 2.0, rz: 7.5, weight: 0.34 },
    { mirror: true, x: 5.2, y: 27.0, z: 8, rx: 4.2, ry: 5.0, rz: 6.5, weight: 0.64 },
    { mirror: false, x: 0, y: 31.5, z: 9, rx: 3.0, ry: 2.2, rz: 6.5, weight: 0.38 },
  ];
  // 1. PELVIS: Supple mackerel-striped feline hindquarters
  part('pelvis', 'root', [0, 25, -13], [-11, 16, -24], [11, 36, -2], ({ point }) => {
    loftAnatomical(point, CAT_PROFILE, -22, -4, (x, y, z, v) => shadeTabbyCoat(x, y, z, v), { relief: TABBY_RELIEF, landmarks: TABBY_LANDMARKS, maxReliefPad: 2.0 });
  });

  // 2. TORSO: Lithe striped tabby ribcage & cozy cream chest bib
  part('torso', 'pelvis', [0, 25, -4], [-11, 16, -8], [11, 37, 16], ({ point, loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeTabbyCoat(x, y, z, 0));
    loftAnatomical(point, CAT_PROFILE, -4, 13, (x, y, z, v) => {
      if (z >= 8 && v < -0.1) return PAL.cream;
      return shadeTabbyCoat(x, y, z, v);
    }, { relief: TABBY_RELIEF, landmarks: TABBY_LANDMARKS, maxReliefPad: 2.0 });
  });

  // 3. NECK_0: Slender tabby neck + crimson ribbon collar & polished brass bell
  partMat('neck_0', 'torso', [0, 29, 13], [-9, 21, 9], [9, 41, 24], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeTabbyCoat(x, y, z, 0));
    loftAnatomical(point, CAT_PROFILE, 13, 21, (x, y, z, v) => {
      if (z >= 15 && z <= 18) return z === 16 ? PAL.collarRed : PAL.collarDark;
      return shadeTabbyCoat(x, y, z, v);
    }, { relief: TABBY_RELIEF, maxReliefPad: 1.5 });

    // Raised red ribbon cord collar around neck
    const [cy, rx, ry] = CAT_PROFILE(17);
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * (rx + 0.8));
      const cyP = Math.round(cy + Math.sin(ang) * (ry + 0.8));
      point(cx, cyP, 17, PAL.collarRed);
      point(cx, cyP, 18, PAL.collarDark);
    }
    // Trailing crimson ribbon bow ends at nape & gleaming forged-brass bell under throat
    fillBox(point, -2, Math.round(cy + ry), 15, 2, Math.round(cy + ry + 2), 16, PAL.collarRed);
    fillBox(point, -2, Math.round(cy - ry - 3), 17, 2, Math.round(cy - ry), 20, (x, y, z) => {
      if (Math.abs(x) === 2 && (y === Math.round(cy - ry - 3) || z === 17)) return null;
      return y >= Math.round(cy - ry - 1) ? PAL.brassBright : PAL.brassMid;
    });
  });

  // 4. HEAD: Rounded feline skull, tabby M forehead mark, pink nose, amber-green eyes & whiskers
  partMat('head', 'neck_0', [0, 35, 21], [-11, 28, 16], [11, 43, 37], ({ point, loft, clear }) => {
    plugHead.draw(loft, (x, y, z) => shadeTabbyCoat(x, y, z, 0));
    const isOral = (c) => c === mouth.meta.throat || c === PAL.throat || c === PAL.palate || c === PAL.gum;
    loft(CAT_PROFILE, 21, 34, (x, y, z, v, u, depth) => {
      if (z >= 24) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (isOral(oral) && Math.abs(u) < 0.55 && z <= 31) return oral;
      }
      // Cute pink feline nose triangle at snout tip
      if (z >= 33 && Math.abs(x) <= 1 && v >= -0.05 && v <= 0.35) return PAL.pink;
      // Cream whisker muzzle pads
      if (z >= 30 && v < 0.18) return PAL.cream;
      // Classic tabby forehead M-mark
      if (z >= 25 && z <= 30 && v > 0.55 && (Math.abs(x) === 0 || Math.abs(x) === 3)) {
        return PAL.stripeDeep;
      }
      return shadeTabbyCoat(x, y, z, v);
    });

    // Internal throat bulkhead strictly inside feline skull (z=24..27, y=29..33, x=-2..2)
    for (let z = 24; z <= 27; z++) {
      for (let y = 29; y <= 33; y++) {
        for (let x = -2; x <= 2; x++) {
          point(x, y, z, mouth.meta.throat);
        }
      }
    }
    // Recessed interior palate dome at z=29..31, x=-1..1 concealed behind cream muzzle
    for (let z = 29; z <= 31; z++) {
      for (let x = -1; x <= 1; x++) {
        clear(x, 31, z);
        clear(x, 32, z);
        clear(x, 33, z);
        point(x, 34, z, PAL.palate);
      }
    }

    mouth.dentition({ point }, true);

    // Option B micro-recessed amber-green feline eyes (eye_cornea) + flush upper eyelid shutter (eyelid_skin)
    for (const s of [-1, 1]) {
      for (let x = s * 4 - 1; x <= s * 4 + 1; x++) {
        for (let y = 34; y <= 36; y++) {
          clear(x, y, 30);
          clear(x, y, 31);
        }
      }
      fillBox(point, s * 4 - 1, 34, 28, s * 4 + 1, 36, 29, (x, y, z) => {
        if (z === 29 && Math.abs(x) === 4 && y >= 35) return [PAL.eyePupil, 'eye_cornea'];
        if (z === 29 && y === 36 && x === s * 4 + s) return [PAL.eyeGlint, 'eye_cornea'];
        return [PAL.eyeGreen, 'eye_cornea'];
      });
      fillBox(point, s * 4 - 1, 37, 28, s * 4 + 1, 37, 29, () => [PAL.furLight, 'eyelid_skin']);
      // Cheek tabby stripes & delicate cream whiskers
      point(s * 8, 33, 28, PAL.cream);
      point(s * 9, 33, 29, PAL.cream);
      point(s * 8, 32, 29, PAL.cream);
      point(s * 9, 31, 30, PAL.cream);
    }
  });

  // 5. JAW: Articulated dainty feline lower jaw with recessed tongue trough & sealed cream chin
  part('jaw', 'head', [0, 31, 24], [-5, 28, 24], [5, 33, 34], ({ point, loft }) => {
    const isOralJaw = (c) => c === PAL.gum || c === PAL.tongue || c === PAL.palate || c === mouth.meta.throat;
    loft(CAT_PROFILE, 25, 33, (x, y, z, v, u, depth) => {
      if (y < 32 && (Math.abs(u) >= 0.55 || z >= 32)) return PAL.cream;
      if (z >= 29 && z <= 31 && Math.abs(x) <= 2 && y < 32) {
        if (Math.abs(x) <= 1) {
          if (y > 29) return null;
          if (y === 29) return PAL.tongue;
          return PAL.cream;
        }
        return PAL.cream;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralJaw(c) && (Math.abs(u) >= 0.55 || z >= 32)) return PAL.cream;
      return c;
    });
    for (let z = 29; z <= 31; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 29, z, PAL.tongue);
        point(x, 28, z, PAL.cream);
      }
      for (const sx of [-2, 2]) {
        for (let y = 28; y <= 31; y++) point(sx, y, z, PAL.cream);
      }
    }
    // Solid cream chin seal at z=32..33
    for (let z = 32; z <= 33; z++) {
      const hw = z === 32 ? 2 : 1;
      for (let x = -hw; x <= hw; x++) {
        for (let y = 29; y <= 31; y++) point(x, y, z, PAL.cream);
      }
    }
    mouth.dentition({ point }, false);
  });

  // 6 & 7. EAR_L / EAR_R: Alert triangular feline ears with warm pink inner hollows
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -9 : 2;
    const hiX = s < 0 ? -2 : 9;
    part(`ear_${side}`, 'head', [s * 5, 40, 23], [loX, 38, 20], [hiX, 49, 26], ({ point }) => {
      for (let dy = 0; dy <= 7; dy++) {
        const w = Math.max(1, Math.round(2.4 - dy * 0.28));
        const cx = Math.round(s * (5 + dy * 0.14));
        const cz = Math.round(23 - dy * 0.1);
        for (let ox = -w; ox <= w; ox++) {
          point(cx + ox, 40 + dy, cz - 1, dy > 4 ? PAL.stripeDark : PAL.furMain);
          point(cx + ox, 40 + dy, cz, Math.abs(ox) < w && dy <= 4 ? PAL.pink : PAL.furLight);
        }
      }
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Expressive high-curving striped tabby tail
  part('tail_0', 'pelvis', [0, 27, -21], [-4, 24, -31], [4, 37, -19], ({ rod }) => {
    rod(
      [
        [0, 27, -21, 2.2],
        [0, 30, -25, 2.1],
        [0, 34, -29, 2.0],
      ],
      (x, y, z) => (Math.abs(y + z) % 4 === 0 ? PAL.stripeDark : PAL.furMain)
    );
  });

  part('tail_1', 'tail_0', [0, 34, -29], [-4, 32, -36], [4, 45, -27], ({ rod }) => {
    rod(
      [
        [0, 34, -29, 2.0],
        [0, 38, -32, 1.9],
        [0, 42, -33, 1.8],
      ],
      (x, y, z) => (Math.abs(y) % 4 === 0 ? PAL.stripeDark : PAL.furLight)
    );
  });

  part('tail_2', 'tail_1', [0, 42, -33], [-4, 40, -37], [4, 51, -26], ({ rod }) => {
    rod(
      [
        [0, 42, -33, 1.8],
        [0, 46, -32, 1.7],
        [0, 48, -28.5, 1.4],
      ],
      (x, y, z) => (z >= -30 ? PAL.stripeDeep : Math.abs(y) % 3 === 0 ? PAL.stripeDark : PAL.furMain)
    );
  });

  // 11..22. FOUR 3-SEGMENT FELINE LEGS (FL, FR, BL, BR: upper -> lower -> paw)
  // Dainty cream-socked paws rest strictly flush at y = 0..2 with pink paw pads so LOD0 & LOD1 lock min.y === 0.
  const legSpecs = [
    { id: 'FL', sx: -5, hipZ: 10, kneeZ: 9, ankleZ: 10, isRear: false },
    { id: 'FR', sx: 5, hipZ: 10, kneeZ: 9, ankleZ: 10, isRear: false },
    { id: 'BL', sx: -5, hipZ: -15, kneeZ: -18, ankleZ: -16, isRear: true },
    { id: 'BR', sx: 5, hipZ: -15, kneeZ: -18, ankleZ: -16, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 4, 11, Math.min(hipZ, kneeZ) - 4];
    const uHi = [sx + 4, 27, Math.max(hipZ, kneeZ) + 4];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 23, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 24, hipZ, isRear ? 3.2 : 2.8],
          [sx, 18, Math.round((hipZ + kneeZ) * 0.5), isRear ? 2.5 : 2.2],
          [sx, 13, kneeZ, 2.1],
        ],
        (x, y, z) => (y % 4 === 0 ? PAL.stripeDark : PAL.furMain)
      );
    });

    const lLo = [sx - 3, 2, Math.min(kneeZ, ankleZ) - 3];
    const lHi = [sx + 3, 16, Math.max(kneeZ, ankleZ) + 3];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 13, kneeZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [sx, 13, kneeZ, 2.0],
          [sx, 8, Math.round((kneeZ + ankleZ) * 0.5), 1.8],
          [sx, 4, ankleZ, 1.7],
        ],
        (x, y, z) => (y <= 7 ? PAL.cream : PAL.furLight)
      );
    });

    const pLo = [sx - 3, 0, ankleZ - 2];
    const pHi = [sx + 3, 6, ankleZ + 5];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 4, ankleZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [sx, 4, ankleZ, 1.7],
          [sx, 2, ankleZ + 1.2, 1.8],
          [sx, 1.4, ankleZ + 2.6, 1.5],
        ],
        PAL.cream
      );
      // Grounded dainty cream feline paw sitting flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        return y === 0 ? PAL.pinkDeep : PAL.cream;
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '虎斑家猫',
  nameEn: 'Striped Tabby Caravan Cat',
  lore: '戴着红绳铜铃项圈的褐纹虎斑猫，随商车出行专门捕猎偷粮田鼠，闲暇时爱蜷在货箱暖阳处打呼噜伴行。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pets', 'companion', 'pet', 'tabby_cat', 'mouser', 'caravan_mascot']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }

function _w14WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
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
          const curSlot = v >>> 24;
          if (!v || curSlot === 0) continue;
          const curKey = g.materialKeys[curSlot - 1];
          if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, curKey || primary, rgb);
          if (nextKey && nextKey !== curKey) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
