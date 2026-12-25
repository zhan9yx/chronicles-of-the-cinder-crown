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
        -0.0475,
        0,
        0.0665
      ],
      "max": [
        -0.0285,
        0.019,
        0.076
      ]
    },
    "center": [
      -0.038,
      0.0095,
      0.076
    ],
    "facing": [
      0,
      0,
      1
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
        0.0285,
        0,
        0.0665
      ],
      "max": [
        0.0475,
        0.019,
        0.076
      ]
    },
    "center": [
      0.038,
      0.0095,
      0.076
    ],
    "facing": [
      0,
      0,
      1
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
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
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
  const vs = VOXEL_SIZE;
  const rigHandle = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const champ = 0xebcfa3;
  const champLight = 0xf7e7ca;
  const champDeep = 0xc49f6e;
  const cream = 0xfef8ec;
  const turqCollar = 0x268d8c;
  const brass = 0xdcb44a;
  const earPink = 0xebb9a6;
  const padDark = 0x3b2f26;

  const prof = anatomicalProfile([
    { z: -22, cy: 25, rx: 4.5, ryTop: 5.5, ryBot: 5.8, ...ANATOMY_STATIONS.muscular_croup },
    { z: -14, cy: 26, rx: 8.6, ryTop: 8.8, ryBot: 9.8, ...ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 25, rx: 9.2, ryTop: 9.0, ryBot: 10.6, ...ANATOMY_STATIONS.tucked_flank },
    { z: 6, cy: 25, rx: 9.5, ryTop: 9.6, ryBot: 11.2, ...ANATOMY_STATIONS.deep_ribcage },
    { z: 14, cy: 26, rx: 8.6, ryTop: 10.0, ryBot: 10.2, ...ANATOMY_STATIONS.withers_crest },
    { z: 20, cy: 26, rx: 5.8, ryTop: 7.0, ryBot: 7.6, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const shade = (x, y, z, vNorm) => {
    if (vNorm < -0.40) return { color: cream, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.42, 0.14, 173);
    if (f > 0.24) return { color: champLight, mat: 'fur' };
    if (f < -0.24) return { color: champDeep, mat: 'fur' };
    return { color: champ, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(rigHandle);
  const HEAD_PIVOT = [0, 34, 22];

  bone('torso', 'root', [0, 25, 0], [-14, 12, -28], [14, 42, 26], ({ loft }) => {
    loft(prof, -22, 20, shade, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 27, 16], [-9, 20, 10], [9, 40, 26], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 27, z: 14, rx: 6.4, ryTop: 6.8, ryBot: 6.6 },
      { x: 0, y: 31, z: 18, rx: 5.6, ryTop: 6.0, ryBot: 5.8 },
      { x: 0, y: 34, z: 22, rx: 5.4, ryTop: 5.6, ryBot: 5.4 },
    ], (x, y, z, vNorm) => {
      if (y >= 28 && y <= 31 && z >= 15 && z <= 22) return { color: turqCollar, mat: 'fabric' };
      return { color: vNorm < -0.35 ? cream : champ, mat: 'fur' };
    }, { capStart: true, capEnd: true });
    point(0, 27, 23, brass, 'brass');
    point(0, 26, 23, brass, 'brass');
  });

  let eyeSocketsOut = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 26, 17], [10, 44, 38], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 34, z: 21, rx: 6.8, ryTop: 6.6, ryBot: 6.2 },
      { x: 0, y: 34, z: 26, rx: 6.9, ryTop: 6.6, ryBot: 6.2 },
      { x: 0, y: 32, z: 31, rx: 3.8, ryTop: 3.5, ryBot: 3.0 },
      { x: 0, y: 31, z: 35, rx: 2.2, ryTop: 2.1, ryBot: 1.8 },
    ], (x, y, z, vNorm) => {
      if (z >= 34) return { color: 0x26201b, mat: 'hide' };
      if (vNorm < -0.30 || (z >= 26 && Math.abs(x) >= 3 && y < 34)) return { color: cream, mat: 'fur' };
      return { color: champ, mat: 'fur' };
    }, { capStart: true, capEnd: 'dome' });
    const builtSockets = [];
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const ex = s * 4;
      const ey = 35;
      const ez = 30;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          clear(ex + dx, ey + dy, ez + 2);
          clear(ex + dx, ey + dy, ez + 1);
          clear(ex + dx, ey + dy, ez);
        }
      }
      for (let dz = 0; dz <= 1; dz++) {
        const z = ez + dz;
        for (let dx = 0; dx <= 1; dx++) {
          const x = ex - s * dx;
          // Crisp dark obsidian upper pupil + glowing desert-amber lower iris (2-voxel thick Z for LOD1 parity)
          point(x, ey + 1, z, dx === 0 ? 0x161210 : 0x2b1d12, 'eye_cornea');
          point(x, ey, z, dx === 0 ? 0x161210 : 0xf2b434, 'eye_cornea');
        }
        point(ex + s, ey + 1, z, 0xc49f6e, 'eyelid_skin');
        point(ex + s, ey, z, 0xc49f6e, 'eyelid_skin');
        point(ex - s, ey + 2, z, 0xc49f6e, 'eyelid_skin');
        point(ex, ey + 2, z, 0xc49f6e, 'eyelid_skin');
      }
      builtSockets.push({
        side, bone: 'head',
        center: [+(ex * vs).toFixed(4), +((ey - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        facing: [0, 0, 1],
        bounds: {
          min: [+((ex - 1) * vs).toFixed(4), +((ey - 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - 1 - HEAD_PIVOT[2]) * vs).toFixed(4)],
          max: [+((ex + 1) * vs).toFixed(4), +((ey + 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        },
        voxelSize: vs, pupilShape: 'VerticalSlit', irisHex: '#a86424', eyelidHex: '#c49f6e', nocturnal: true,
      });
    }
    eyeSocketsOut = builtSockets;
  });

  bone('jaw', 'head', [0, 31, 26], [-4, 27, 24], [4, 33, 35], ({ sweep }) => {
    sweep([
      { x: 0, y: 31.2, z: 25, rx: 3.4, ryTop: 1.5, ryBot: 1.7 },
      { x: 0, y: 30.4, z: 30, rx: 2.3, ryTop: 1.1, ryBot: 1.3 },
      { x: 0, y: 29.8, z: 34, rx: 1.6, ryTop: 0.9, ryBot: 1.0 },
    ], () => ({ color: cream, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.5, 39, 22], [s < 0 ? -18 : 2, 37, 16], [s < 0 ? -2 : 18, 63, 28], ({ sweep }) => {
      sweep([
        { x: s * 4.5, y: 38, z: 22, rx: 2.8, ryTop: 2.6, ryBot: 2.6 },
        { x: s * 8.4, y: 45, z: 21.5, rx: 3.5, ryTop: 2.8, ryBot: 2.2 },
        { x: s * 11.8, y: 53, z: 21.0, rx: 2.9, ryTop: 2.2, ryBot: 1.8 },
        { x: s * 13.4, y: 59, z: 20.5, rx: 1.3, ryTop: 1.2, ryBot: 1.1 },
      ], (x, y, z) => ({ color: z > 21.6 ? (Math.abs(x) < 11 ? earPink : cream) : (y > 55 ? champDeep : champ), mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 26, -21], [-8, 16, -48], [8, 34, -18], ({ sweep }) => {
    sweep([
      { x: 0, y: 26, z: -20, rx: 3.4, ryTop: 3.4, ryBot: 3.4 },
      { x: 0, y: 23, z: -28, rx: 5.0, ryTop: 4.8, ryBot: 4.8 },
      { x: 0, y: 20, z: -36, rx: 5.4, ryTop: 5.0, ryBot: 5.0 },
      { x: 0, y: 18, z: -44, rx: 2.8, ryTop: 2.6, ryBot: 2.6 },
    ], (x, y, z) => ({ color: z <= -38 ? 0x8f6b42 : (z >= -24 ? champDeep : champLight), mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 5.6;
    const hx = s * 5.8;
    bone(`leg_F${side}_upper`, 'torso', [fx, 21, 13], [fx - 7, 10, 6], [fx + 7, 30, 20], ({ limb }) => {
      limb([
        { x: fx, y: 26, z: 12, rxLat: 3.6, rxMed: 3.6, rFront: 4.4, rBack: 4.2 },
        { x: fx, y: 18, z: 13, rxLat: 3.1, rxMed: 3.1, rFront: 3.5, rBack: 3.6 },
        { x: fx, y: 11, z: 13, rxLat: 2.8, rxMed: 2.8, rFront: 3.0, rBack: 3.1 },
      ], (x, y, z, vNorm) => shade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 11, 13], [fx - 6, 4, 7], [fx + 6, 14, 19], ({ limb }) => {
      limb([
        { x: fx, y: 12, z: 13, rxLat: 2.8, rxMed: 2.8, rFront: 3.0, rBack: 3.1 },
        { x: fx, y: 8, z: 13, rxLat: 2.7, rxMed: 2.7, rFront: 2.8, rBack: 2.9 },
        { x: fx, y: 4, z: 13.5, rxLat: 2.8, rxMed: 2.8, rFront: 2.8, rBack: 3.0 },
      ], () => ({ color: cream, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_F${side}_paw`, `leg_F${side}_lower`, [fx, 4, 13.5], [fx - 6, 0, 8], [fx + 6, 6, 20], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 10 + z * z / 17 <= 1) {
            for (let y = 0; y <= 4; y++) point(fx + x, y, 14 + z, y === 0 ? padDark : cream, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 22, -13], [hx - 8, 10, -24], [hx + 8, 32, -5], ({ limb }) => {
      limb([
        { x: hx, y: 27, z: -12, rxLat: 4.2, rxMed: 4.2, rFront: 5.4, rBack: 5.2 },
        { x: hx, y: 18, z: -15, rxLat: 3.4, rxMed: 3.4, rFront: 4.2, rBack: 4.4 },
        { x: hx, y: 11, z: -16, rxLat: 2.8, rxMed: 2.8, rFront: 3.1, rBack: 3.2 },
      ], (x, y, z, vNorm) => shade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 11, -16], [hx - 6, 4, -22], [hx + 6, 14, -10], ({ limb }) => {
      limb([
        { x: hx, y: 12, z: -16, rxLat: 2.8, rxMed: 2.8, rFront: 3.0, rBack: 3.2 },
        { x: hx, y: 8, z: -15.2, rxLat: 2.7, rxMed: 2.7, rFront: 2.8, rBack: 2.9 },
        { x: hx, y: 4, z: -14.5, rxLat: 2.8, rxMed: 2.8, rFront: 2.8, rBack: 3.0 },
      ], () => ({ color: cream, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_B${side}_paw`, `leg_B${side}_lower`, [hx, 4, -14.5], [hx - 6, 0, -20], [hx + 6, 6, -8], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 10 + z * z / 17 <= 1) {
            for (let y = 0; y <= 4; y++) point(hx + x, y, -14 + z, y === 0 ? padDark : cream, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });
  }

  const handle = rigHandle.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = eyeSocketsOut;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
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
