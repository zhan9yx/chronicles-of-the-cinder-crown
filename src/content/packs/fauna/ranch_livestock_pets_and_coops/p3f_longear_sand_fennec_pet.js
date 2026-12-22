/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_longear_sand_fennec_pet.js
 * Session 5 Phase 3 - Wave P3F11 - Seat neon02
 *
 * Asset: `c8_rnch_longear_sand_fennec_pet`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 长耳沙狐宠 / Long-Eared Sand Fox
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted petite desert fennec body (`axialProfile`, `sculptor`, `loftSocketPlug`)
 *   with pale sand-gold sleek coat, cream belly and paws, oversized flared cream-and-peach radar
 *   ears (`ear_L/R`), warm turquoise-beaded leather pet collar with forged brass charm, expressive
 *   dark amber eyes, and plush 3-segment dark-tipped brush tail (`tail_0 -> tail_1 -> tail_2`).
 * - Articulated vulpine oral cavity, tongue & dentition via `oralSculpt` (`oral: mouth.meta`).
 * - Four slender 3-segment canid limbs (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly
 *   flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and
 *   `motionFit` (`preset: 'canid'`), with generous neck/head pitch so `graze` lowers the snout.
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
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0095,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f2b434",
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
        -0.03795,
        0,
        0.04755
      ],
      "max": [
        -0.02845,
        0.019,
        0.07605
      ]
    },
    "center": [
      -0.0332,
      0.0095,
      0.0618
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b434",
    "eyelidHex": "#dcb982",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03805,
        0,
        0.04755
      ],
      "max": [
        0.04755,
        0.019,
        0.07605
      ]
    },
    "center": [
      0.0428,
      0.0095,
      0.0618
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b434",
    "eyelidHex": "#dcb982",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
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


export const ASSET_ID = 'c8_rnch_longear_sand_fennec_pet';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0095;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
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
  nightGlow: true,
  moodTint: 'desert_amber',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.03795, 0, 0.04755], max: [-0.02845, 0.019, 0.07605] }, center: [-0.0332, 0.0095, 0.0618], facing: [-1, 0, 0], voxelSize: 0.0095, pupilShape: 'VerticalSlit', irisHex: '#6b3a18', eyelidHex: '#dcb982', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.03805, 0, 0.04755], max: [0.04755, 0.019, 0.07605] }, center: [0.0428, 0.0095, 0.0618], facing: [1, 0, 0], voxelSize: 0.0095, pupilShape: 'VerticalSlit', irisHex: '#6b3a18', eyelidHex: '#dcb982', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  bendSign: 1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['radar_ear_swivel', 'sand_dig', 'curl_nap']),
  strideHz: 1.90,
  sway: 0.044,
  lateral: 0.028,
  counter: 0.048,
  tailLag: 0.72,
  crestLag: 0.3,
  breathHz: 0.56,
  breath: 0.011,
  curiosity: 0.52,
  idle: 'forage',
  windup: 0.24,
  strike: 0.13,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
});

// Pale sand-gold desert fennec palette with turquoise-beaded collar (never 0)
const PAL = Object.freeze({
  sandDeep: 0xc9a36b,
  sandMid: 0xdcb982,
  sandGold: 0xe6c894,
  sandLight: 0xf0d9ad,
  creamBelly: 0xf7f0e2,
  creamWarm: 0xeee3ce,
  earPeach: 0xe6a694,
  earPeachSoft: 0xf0bca9,
  tailDark: 0x453326,
  tailAbyss: 0x312319,
  collarLeather: 0x87522e,
  turquoise: 0x36b8b0,
  turquoiseBright: 0x62dcd4,
  brassCharm: 0xe6ba42,
  noseDark: 0x241a15,
  eyeAmber: 0xf2b434,
  eyeDark: 0x1b1410,
  eyeGlint: 0xfaf7f0,
  pawPad: 0x5c4637,
  throat: 0x421d24,
  palate: 0x8d4150,
  gum: 0x2e2420,
  tongue: 0xdd788b,
  fangIvory: 0xfaf5eb,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeFennecCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Soft cream chest, throat, and underside
  if (v < -0.24) return n > 0.35 ? PAL.creamBelly : PAL.creamWarm;
  // Slightly richer dune-gold along dorsal spine
  if (v > 0.56) return n > 0.5 ? PAL.sandMid : PAL.sandDeep;
  if (n > 0.68) return PAL.sandLight;
  if (n > 0.28) return PAL.sandGold;
  return PAL.sandMid;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.28, 0.28], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.32, 0.32], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.95], ry: [-0.55, 0.55], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.42, 0.72], ry: [-0.62, 0.62], rz: [-0.32, 0.32] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.55], ry: [-0.06, 0.06], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.32, 0.36], ry: [-0.4, 0.4], rz: [-0.28, 0.38] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.32, 0.36], ry: [-0.4, 0.4], rz: [-0.38, 0.28] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.48, 0.48], ry: [-0.55, 0.55], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.52, 0.52], ry: [-0.62, 0.62], rz: [-0.36, 0.36] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.55, 0.55], ry: [-0.68, 0.68], rz: [-0.4, 0.4] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.75, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.9, 0.02], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.75, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.9, 0.02], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.72, 0.78], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.02, 0.92], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.72, 0.78], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.02, 0.92], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
});

// Canid motionFit: 4 slender grounded 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Petite sleek fennec fox axial profile [z, centreY, rx, ry] (-18 to +30)
const FENNEC_PROFILE = axialProfile([
  [-18, 20.0, 4.2, 4.0],
  [-12, 20.6, 6.8, 6.4],
  [-3, 20.4, 6.4, 5.8],
  [7, 21.4, 7.0, 6.4],
  [12, 23.6, 5.4, 5.4],
  [17, 26.8, 5.0, 4.8],
  [21, 27.6, 5.8, 5.2],
  [25, 26.2, 4.2, 3.6],
  [28, 25.0, 2.6, 2.2],
  [30, 24.6, 1.5, 1.4],
]);

// Material-aware bone sculptor for glossy turquoise beads & forged brass charm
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

  const mouth = oralSculpt(FENNEC_PROFILE, {
    hinge: [0, 23.8, 22],
    lip: () => 24.4,
    tip: 29,
    baleen: false,
    skin: (x, y, z) => (z >= 25 ? PAL.creamBelly : shadeFennecCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 22, tip: 28 },
    lodStep: 2,
  });

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(FENNEC_PROFILE, -4, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(FENNEC_PROFILE, 11, -1, 0.34, 2);
  const plugHead = loftSocketPlug(FENNEC_PROFILE, 17, -1, 0.36, 2);

  // 1. PELVIS: Slender desert fox hindquarters
  part('pelvis', 'root', [0, 20, -11], [-9, 13, -20], [9, 28, -2], ({ loft }) => {
    loft(FENNEC_PROFILE, -18, -4, (x, y, z, v) => shadeFennecCoat(x, y, z, v));
  });

  // 2. TORSO: Lithe pale sand-gold body with soft cream chest & belly
  part('torso', 'pelvis', [0, 20, -4], [-9, 13, -7], [9, 29, 14], ({ loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeFennecCoat(x, y, z, 0));
    loft(FENNEC_PROFILE, -4, 11, (x, y, z, v) => shadeFennecCoat(x, y, z, v));
  });

  // 3. NECK_0: Slender upright neck wearing warm turquoise-beaded leather pet collar + brass charm
  partMat('neck_0', 'torso', [0, 23, 11], [-8, 16, 8], [8, 33, 20], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeFennecCoat(x, y, z, 0));
    loft(FENNEC_PROFILE, 11, 17, (x, y, z, v) => shadeFennecCoat(x, y, z, v));

    // Turquoise-beaded leather collar wrapping neck around z = 12..14
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 5.6);
      const cy = Math.round(24.4 + Math.sin(ang) * 5.2);
      const cz = 13 + Math.round(Math.sin(ang) * 1.1);
      const isBead = a % 3 === 0;
      if (isBead) {
        point(cx, cy, cz, PAL.turquoiseBright);
        point(cx, cy, cz + 1, PAL.turquoise);
      } else {
        point(cx, cy, cz, PAL.collarLeather);
        point(cx, cy, cz + 1, PAL.collarLeather);
      }
    }
    // Small gleaming brass charm pendant hanging below the collar (default material for draw-call budget)
    fillBox(point, -1, 17, 14, 1, 19, 16, (x, y, z) => {
      if (Math.abs(x) === 1 && y === 17 && z === 14) return null;
      return PAL.brassCharm;
    });
  });

  // 4. HEAD: Petite fennec skull, cream cheeks, dark button nose & expressive dark amber eyes
  partMat('head', 'neck_0', [0, 27, 17], [-8, 21, 14], [8, 34, 32], ({ point, loft, clear }) => {
    plugHead.draw(loft, (x, y, z) => shadeFennecCoat(x, y, z, 0));
    loft(FENNEC_PROFILE, 17, 30, (x, y, z, v, u, depth) => {
      if (z >= 22) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (Math.abs(x) <= 2 && z <= 25 && (oral === PAL.throat || oral === PAL.palate || oral === PAL.gum)) return oral;
      }
      // Petite dark wet fox nose tip
      if (z >= 29 && Math.abs(x) <= 1 && v >= -0.1) return PAL.noseDark;
      // Soft cream cheek mask & bridge highlights
      if (z >= 23 && v < 0.12) return PAL.creamBelly;
      return shadeFennecCoat(x, y, z, v);
    });

    // Internal throat bulkhead (z=20..22) wrapped on outer cheeks in soft cream fur (zero dark burgundy side nub)
    for (let z = 20; z <= 22; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 21; y <= 26; y++) {
          point(x, y, z, z === 22 ? mouth.meta.throat : PAL.creamBelly);
        }
      }
      for (let y = 21; y <= 24; y++) {
        point(-3, y, z, PAL.creamBelly);
        point(3, y, z, PAL.creamBelly);
      }
    }
    for (let z = 24; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 24 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 21; y < roofY; y++) clear(x, y, z);
        point(x, roofY, z, PAL.palate);
      }
    }
    for (let z = 26; z <= 28; z++) {
      clear(0, 24, z);
    }
    mouth.dentition({ point }, true);

    // Option B Living Eyes at exact original coordinates
    for (const s of [-1, 1]) {
      for (const dx of [4, 5, 6]) {
        for (let y = 27; y <= 30; y++) {
          for (let z = 22; z <= 24; z++) clear(s * dx, y, z);
        }
      }
      for (const dx of [3, 4]) {
        for (let y = 27; y <= 28; y++) {
          for (let z = 22; z <= 24; z++) {
            const col = (y === 28 && z === 24 && dx === 4) ? PAL.eyeGlint : (z === 23 ? PAL.eyeDark : PAL.eyeAmber);
            point(s * dx, y, z, col, 'eye_cornea');
          }
        }
      }
      for (const dx of [3, 4]) {
        for (let y = 29; y <= 30; y++) {
          for (let z = 22; z <= 24; z++) point(s * dx, y, z, PAL.sandMid, 'eyelid_skin');
        }
      }
    }
  });

  // 5. JAW: Articulated petite lower vulpine jaw + internal tongue trough (zero exterior pink bleed)
  partMat('jaw', 'head', [0, 23.8, 22], [-4, 20, 21], [4, 26, 30], ({ point, clear, loft }) => {
    loft(FENNEC_PROFILE, 22, 29, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if ((Math.abs(x) >= 3 || z >= 26) && (c === PAL.tongue || c === PAL.gum || c === PAL.palate)) return PAL.creamBelly;
      return c;
    });
    // Contoured internal tongue trough strictly inside jaw (z=24..25, x=-2..2), enclosed by cream chin
    for (let z = 24; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 24 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 26; y++) clear(x, y, z);
        point(x, floorY, z, PAL.tongue);
        for (let y = 20; y < floorY; y++) point(x, y, z, PAL.creamBelly);
      }
    }
    // Solid cream chin front cap at z=26..29
    for (let z = 26; z <= 29; z++) {
      for (let x = -2; x <= 2; x++) {
        if (Math.abs(x) <= (z >= 28 ? 1 : 2)) {
          point(x, 22, z, PAL.creamBelly);
          point(x, 23, z, PAL.creamBelly);
        }
      }
    }
    mouth.dentition({ point }, false);
  });

  // 6 & 7. EAR_L / EAR_R: Iconic oversized flared cream-and-peach desert radar ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -17 : 2;
    const hiX = s < 0 ? -2 : 17;
    part(`ear_${side}`, 'head', [s * 4, 30, 19], [loX, 29, 15], [hiX, 48, 23], ({ point }) => {
      // Sculpt tall flared triangular fennec pinna with concave peach inner shell & cream fur rim
      for (let h = 0; h <= 17; h++) {
        const t = h / 17;
        const cx = s * (4.5 + t * 9.5);
        const cy = 30 + h;
        const cz = 19 - t * 1.4;
        const halfW = Math.max(1.0, (1.0 - t * 0.78) * 3.6 + Math.sin(t * Math.PI) * 1.6);
        const halfD = Math.max(1.0, (1.0 - t * 0.65) * 2.2);
        const x0 = Math.round(cx - halfW);
        const x1 = Math.round(cx + halfW);
        const z0 = Math.round(cz - halfD);
        const z1 = Math.round(cz + halfD);
        for (let z = z0; z <= z1; z++) {
          for (let x = x0; x <= x1; x++) {
            const dx = (x - cx) / halfW;
            const dz = (z - cz) / halfD;
            if (dx * dx + dz * dz > 1.05) continue;
            // Front concave face: soft warm peach inner ear framed by fluffy cream edge tufts
            if (z >= Math.round(cz)) {
              const isEdge = Math.abs(dx) > 0.62 || h < 2 || h > 14;
              if (isEdge) {
                point(x, cy, z, PAL.creamBelly);
              } else {
                point(x, cy, z, h > 8 ? PAL.earPeachSoft : PAL.earPeach);
              }
            } else {
              // Outer rear pinna in sleek pale sand-gold fur
              point(x, cy, z, h > 12 ? PAL.sandMid : PAL.sandGold);
            }
          }
        }
      }
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Plush fluffy sand-gold brush tail with dark umber tip
  part('tail_0', 'pelvis', [0, 20, -17], [-6, 12, -29], [6, 25, -15], ({ rod }) => {
    rod(
      [
        [0, 20, -17, 3.6],
        [0, 18.5, -22, 4.4],
        [0, 17, -27, 4.6],
      ],
      (x, y) => (y <= 15 ? PAL.creamBelly : PAL.sandGold)
    );
  });

  part('tail_1', 'tail_0', [0, 17, -27], [-6, 11, -38], [6, 24, -25], ({ rod }) => {
    rod(
      [
        [0, 17, -27, 4.5],
        [0, 16.5, -32, 4.2],
        [0, 17.5, -36, 3.6],
      ],
      (x, y, z) => (z <= -34 ? PAL.sandDeep : y <= 14 ? PAL.creamWarm : PAL.sandGold)
    );
  });

  part('tail_2', 'tail_1', [0, 17.5, -36], [-5, 13, -46], [5, 25, -34], ({ rod }) => {
    rod(
      [
        [0, 17.5, -36, 3.5],
        [0, 19.2, -40, 2.8],
        [0, 21.0, -44, 1.5],
      ],
      (x, y, z) => (z <= -41 ? PAL.tailAbyss : PAL.tailDark)
    );
  });

  // 11..22. FOUR SLENDER 3-SEGMENT CANID LEGS WITH CREAM PAWS STRICTLY FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -5, hipZ: 8, kneeZ: 7, ankleZ: 8, isRear: false },
    { id: 'FR', sx: 5, hipZ: 8, kneeZ: 7, ankleZ: 8, isRear: false },
    { id: 'BL', sx: -5, hipZ: -12, kneeZ: -15, ankleZ: -13, isRear: true },
    { id: 'BR', sx: 5, hipZ: -12, kneeZ: -15, ankleZ: -13, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 4, 8, Math.min(hipZ, kneeZ) - 4];
    const uHi = [sx + 4, 22, Math.max(hipZ, kneeZ) + 4];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 19, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 19, hipZ, isRear ? 2.8 : 2.4],
          [sx, 14.5, Math.round((hipZ + kneeZ) * 0.5), 2.1],
          [sx, 10, kneeZ, 1.8],
        ],
        (x, y) => (y <= 12 ? PAL.sandLight : PAL.sandGold)
      );
    });

    const lLo = [sx - 3, 2, Math.min(kneeZ, ankleZ) - 3];
    const lHi = [sx + 3, 12, Math.max(kneeZ, ankleZ) + 3];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 10, kneeZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [sx, 10, kneeZ, 1.7],
          [sx, 6.5, Math.round((kneeZ + ankleZ) * 0.5), 1.5],
          [sx, 3, ankleZ, 1.5],
        ],
        (x, y) => (y <= 7 ? PAL.creamBelly : PAL.sandLight)
      );
    });

    const pLo = [sx - 3, 0, ankleZ - 2];
    const pHi = [sx + 3, 5, ankleZ + 5];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 3, ankleZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [sx, 3, ankleZ, 1.5],
          [sx, 1.6, ankleZ + 1.5, 1.6],
        ],
        PAL.creamBelly
      );
      // Petite desert-furred fennec paw resting flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        if (y === 0) return PAL.pawPad;
        return PAL.creamBelly;
      });
    });
  }

  const handle = rigHandle.complete();
  handle.motionFit = MOTION_FIT;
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
  name: '长耳沙狐宠',
  nameEn: 'Long-Eared Sand Fox',
  lore: '一对宽大尖耳能听清百步外沙草虫鸣，喜食蜜枣干与熟蛋黄，昼伏软垫午睡而入夜格外机警。',
  category: 'pet',
  domain: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'ranch_pet', 'sand_fennec', 'desert_fox', 'companion']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
