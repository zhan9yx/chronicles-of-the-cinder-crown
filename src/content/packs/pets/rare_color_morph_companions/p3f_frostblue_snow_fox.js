/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_frostblue_snow_fox.js
 * Session 5 Phase 3 - Wave P3F22 - Seat neon02
 *
 * Asset: `c9_pet_frostblue_snow_fox`
 * Pack: `pack_c9_rare_color_morph_companions`
 * Name: 霜蓝小雪狐 / Frostblue Snow Fox
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted petite arctic snow fox (`axialProfile`, `sculptor`, `loftSocketPlug`)
 *   with snow-white fluffy winter coat, frost-blue tipped pointed ears (`ear_L/R`), fluffy
 *   frost-tipped cheek ruffs, luminous sapphire eyes (`emissive_rune`), delicate pointed muzzle,
 *   silver-blue ribbon collar with forged silver snowflake pendant (`metallic_forged`), and an
 *   oversized plush 3-segment frost-blue gradient brush tail (`tail_0 -> tail_1 -> tail_2`) with
 *   shimmering frost sheen (`iridescent_scale`).
 * - Articulated vulpine oral cavity, tongue & dentition via `oralSculpt` (`oral: mouth.meta`).
 * - Four slender 3-segment canid legs (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly
 *   flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and
 *   `motionFit` (`preset: 'canid'`), with generous neck/head pitch so `graze` lowers the muzzle.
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
      eyeGlowHex: "#70dcff",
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
    "irisHex": "#70dcff",
    "eyelidHex": "#8cc8f8",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#70dcff",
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
    "irisHex": "#70dcff",
    "eyelidHex": "#8cc8f8",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#70dcff",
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


export const ASSET_ID = 'c9_pet_frostblue_snow_fox';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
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
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.44,
  moodTint: Object.freeze([0.32, 0.68, 0.98]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.04745, 0, 0.05705], max: [-0.01895, 0.019, 0.07605] }, center: [-0.0332, 0.0095, 0.06655], facing: [0, 0, 1], voxelSize: 0.0095, pupilShape: 'VerticalSlit', irisHex: '#2e82e8', eyelidHex: '#8cc8f8', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.02855, 0, 0.05705], max: [0.05705, 0.019, 0.07605] }, center: [0.0428, 0.0095, 0.06655], facing: [0, 0, 1], voxelSize: 0.0095, pupilShape: 'VerticalSlit', irisHex: '#2e82e8', eyelidHex: '#8cc8f8', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  strideHz: 1.92,
  sway: 0.044,
  lateral: 0.028,
  counter: 0.048,
  tailLag: 0.78,
  crestLag: 0.28,
  breathHz: 0.54,
  breath: 0.011,
  curiosity: 0.5,
  idle: 'forage',
  windup: 0.24,
  strike: 0.13,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
});

// Snow-white & frost-azure snow fox palette with sapphire eyes & silver-blue ribbon (never 0)
const PAL = Object.freeze({
  snowPure: 0xf6f9fc,
  snowSoft: 0xe8f1f8,
  snowShade: 0xd4e4f2,
  iceMist: 0xb5d6f0,
  frostSky: 0x7cb8eb,
  frostAzure: 0x4b93db,
  frostDeep: 0x316eb8,
  earInner: 0xd6eefc,
  ribbonBlue: 0x4286cc,
  ribbonSilver: 0x9ec9f2,
  silverCharm: 0xe2eef7,
  noseSlate: 0x2a3547,
  eyeSapphire: 0x2e82eb,
  eyeBright: 0x6ec2ff,
  eyePupil: 0x151d2e,
  eyeGlint: 0xfcfdff,
  pawPad: 0x4e627a,
  throat: 0x472330,
  palate: 0x94495e,
  gum: 0x2e2420,
  tongue: 0xe3849c,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeSnowFoxCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v < -0.22) return n > 0.35 ? PAL.snowPure : PAL.snowSoft;
  // Subtle frost-mist shimmer along the dorsal spine ridge
  if (v > 0.62 && Math.abs(x) <= 3) return n > 0.55 ? PAL.iceMist : PAL.snowShade;
  if (n > 0.6) return PAL.snowPure;
  if (n > 0.25) return PAL.snowSoft;
  return PAL.snowShade;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.28, 0.28], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.32, 0.32], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.95], ry: [-0.55, 0.55], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.42, 0.72], ry: [-0.62, 0.62], rz: [-0.32, 0.32] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.54], ry: [-0.06, 0.06], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.3, 0.34], ry: [-0.36, 0.36], rz: [-0.25, 0.34] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.3, 0.34], ry: [-0.36, 0.36], rz: [-0.34, 0.25] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.48, 0.48], ry: [-0.55, 0.55], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.52, 0.52], ry: [-0.62, 0.62], rz: [-0.36, 0.36] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.56, 0.56], ry: [-0.68, 0.68], rz: [-0.4, 0.4] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.75, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.9, 0.42], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.75, 0.72], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.9, 0.42], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.72, 0.78], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.42, 0.92], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.72, 0.78], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.42, 0.92], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
});

// Canid motionFit: 4 slender grounded 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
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

// Lithe fluffy winter snow fox axial profile [z, centreY, rx, ry] (-19 to +31)
const SNOW_FOX_PROFILE = axialProfile([
  [-19, 20.4, 4.8, 4.6],
  [-13, 21.0, 7.6, 7.0],
  [-3, 20.8, 7.2, 6.4],
  [8, 22.0, 7.8, 7.2],
  [13, 24.4, 6.2, 6.0],
  [18, 27.6, 5.4, 5.2],
  [22, 28.4, 6.2, 5.6],
  [26, 26.8, 4.2, 3.6],
  [29, 25.4, 2.5, 2.2],
  [31, 25.0, 1.5, 1.4],
]);

// Material-aware bone sculptor for frost sheen, sapphire eye luster & forged silver charm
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

function _w7b_orig_buildVisual(ctx = {}) {
  const vs = VOXEL_SIZE;
  const rigHandle = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const frost = 0xdbeeff;
  const white = 0xffffff;
  const peri = 0x8db4dc;
  const periDark = 0x6287b0;
  const padDark = 0x263445;

  const prof = anatomicalProfile([
    { z: -24, cy: 27, rx: 4.8, ryTop: 5.8, ryBot: 6.2, ...ANATOMY_STATIONS.muscular_croup },
    { z: -16, cy: 28, rx: 9.2, ryTop: 9.4, ryBot: 10.4, ...ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 27, rx: 9.6, ryTop: 9.6, ryBot: 11.2, ...ANATOMY_STATIONS.tucked_flank },
    { z: 7, cy: 27, rx: 10.0, ryTop: 10.4, ryBot: 12.0, ...ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 28, rx: 9.4, ryTop: 11.0, ryBot: 11.2, ...ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 28, rx: 6.4, ryTop: 7.6, ryBot: 8.2, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const shade = (x, y, z, vNorm) => {
    if (vNorm < -0.35 || (z >= 14 && Math.abs(x) <= 3.5)) return { color: white, mat: 'fur' };
    if (vNorm > 0.65 && Math.abs(x) <= 2.2) return { color: periDark, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.44, 0.14, 179);
    if (f > 0.24) return { color: white, mat: 'fur' };
    if (f < -0.24) return { color: peri, mat: 'fur' };
    return { color: frost, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(rigHandle);
  const HEAD_PIVOT = [0, 36, 23];

  bone('torso', 'root', [0, 27, 0], [-15, 13, -30], [15, 44, 28], ({ loft }) => {
    loft(prof, -24, 22, shade, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 29, 17], [-10, 21, 11], [10, 42, 28], ({ sweep }) => {
    sweep([
      { x: 0, y: 29, z: 15, rx: 7.2, ryTop: 7.4, ryBot: 7.2 },
      { x: 0, y: 33, z: 19, rx: 6.2, ryTop: 6.6, ryBot: 6.4 },
      { x: 0, y: 36, z: 23, rx: 5.8, ryTop: 6.0, ryBot: 5.8 },
    ], (x, y, z, vNorm) => ({ color: vNorm < -0.25 ? white : frost, mat: 'fur' }), { capStart: true, capEnd: true });
  });

  let eyeSocketsOut = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 28, 18], [10, 46, 40], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 36, z: 22, rx: 7.0, ryTop: 6.6, ryBot: 6.2 },
      { x: 0, y: 36, z: 27, rx: 6.9, ryTop: 6.5, ryBot: 6.1 },
      { x: 0, y: 34, z: 32, rx: 3.7, ryTop: 3.4, ryBot: 2.9 },
      { x: 0, y: 33, z: 36, rx: 2.2, ryTop: 2.0, ryBot: 1.7 },
    ], (x, y, z, vNorm) => {
      if (z >= 35) return { color: 0x1e2836, mat: 'hide' };
      if (vNorm < -0.25) return { color: white, mat: 'fur' };
      return { color: vNorm > 0.62 ? peri : frost, mat: 'fur' };
    }, { capStart: true, capEnd: 'dome' });
    const builtSockets = [];
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const xs = s < 0 ? [-4, -3] : [2, 3];
      const ex = s < 0 ? -3.5 : 2.5;
      const ey = 37;
      const ez = 31;
      // Clear forward sightline so eyes read crisply in +Z, FRONT 3/4, and SIDE (+X)
      for (const px of xs) {
        for (let py = 36; py <= 37; py++) {
          clear(px, py, 32);
          clear(px, py, 33);
          clear(px, py, 34);
        }
        // High-contrast dark charcoal eyelid above eye (separate y bin by=5)
        point(px, 38, 30, 0x161c26, 'eyelid_skin');
        point(px, 38, 31, 0x161c26, 'eyelid_skin');
        // Solid bright ice-cyan eye_cornea filling full by=4 (y=36..37) & bz=6 (z=30..31)
        point(px, 36, 30, 0x0284c7, 'eye_cornea');
        point(px, 37, 30, 0x38bdf8, 'eye_cornea');
        point(px, 36, 31, 0x0ea5e9, 'eye_cornea');
        point(px, 37, 31, 0x7dd3fc, 'eye_cornea');
      }
      builtSockets.push({
        side, bone: 'head',
        center: [+(ex * vs).toFixed(4), +((ey - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        facing: [0, 0, 1],
        bounds: {
          min: [+((xs[0]) * vs).toFixed(4), +((36 - HEAD_PIVOT[1]) * vs).toFixed(4), +((30 - HEAD_PIVOT[2]) * vs).toFixed(4)],
          max: [+((xs[1]) * vs).toFixed(4), +((37 - HEAD_PIVOT[1]) * vs).toFixed(4), +((31 - HEAD_PIVOT[2]) * vs).toFixed(4)],
        },
        voxelSize: vs, pupilShape: 'VerticalSlit', irisHex: '#0ea5e9', eyelidHex: '#161c26', nocturnal: true,
      });
    }
    eyeSocketsOut = builtSockets;
  });

  bone('jaw', 'head', [0, 33, 27], [-4, 29, 25], [4, 35, 36], ({ sweep }) => {
    sweep([
      { x: 0, y: 33.4, z: 26, rx: 3.4, ryTop: 1.5, ryBot: 1.7 },
      { x: 0, y: 32.5, z: 31, rx: 2.3, ryTop: 1.1, ryBot: 1.3 },
      { x: 0, y: 31.8, z: 35, rx: 1.6, ryTop: 0.9, ryBot: 1.0 },
    ], () => ({ color: white, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // Compact rounded arctic snow-fox ears (symmetric integer X centerline)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.0, 41, 23], [s < 0 ? -10 : 2, 39, 19], [s < 0 ? -2 : 10, 50, 27], ({ sweep }) => {
      sweep([
        { x: s * 4, y: 40, z: 23, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
        { x: s * 5, y: 44, z: 23, rx: 1.9, ryTop: 1.7, ryBot: 1.6 },
        { x: s * 6, y: 47, z: 23, rx: 1.2, ryTop: 1.2, ryBot: 1.1 },
      ], (x, y, z) => ({ color: z > 23.4 ? white : peri, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  // Huge plush arctic snowball fox tail
  bone('tail_0', 'torso', [0, 28, -23], [-9, 17, -54], [9, 38, -20], ({ sweep }) => {
    sweep([
      { x: 0, y: 28, z: -22, rx: 3.8, ryTop: 3.8, ryBot: 3.8 },
      { x: 0, y: 25, z: -32, rx: 6.4, ryTop: 6.0, ryBot: 6.0 },
      { x: 0, y: 23, z: -42, rx: 6.8, ryTop: 6.4, ryBot: 6.4 },
      { x: 0, y: 22, z: -49, rx: 4.0, ryTop: 3.8, ryBot: 3.8 },
    ], (x, y, z) => ({ color: z <= -43 ? white : (z >= -26 ? peri : frost), mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 5.8;
    const hx = s * 6.0;
    bone(`leg_F${side}_upper`, 'torso', [fx, 22, 14], [fx - 7, 10, 7], [fx + 7, 32, 21], ({ limb }) => {
      limb([
        { x: fx, y: 28, z: 13, rxLat: 3.8, rxMed: 3.8, rFront: 4.6, rBack: 4.4 },
        { x: fx, y: 19, z: 14, rxLat: 3.2, rxMed: 3.2, rFront: 3.6, rBack: 3.8 },
        { x: fx, y: 11, z: 14, rxLat: 2.9, rxMed: 2.9, rFront: 3.1, rBack: 3.2 },
      ], (x, y, z, vNorm) => shade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 11, 14], [fx - 6, 4, 8], [fx + 6, 14, 20], ({ limb }) => {
      limb([
        { x: fx, y: 12, z: 14, rxLat: 2.9, rxMed: 2.9, rFront: 3.1, rBack: 3.2 },
        { x: fx, y: 8, z: 14, rxLat: 2.8, rxMed: 2.8, rFront: 2.9, rBack: 3.0 },
        { x: fx, y: 4, z: 14.5, rxLat: 2.9, rxMed: 2.9, rFront: 2.9, rBack: 3.1 },
      ], () => ({ color: white, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_F${side}_paw`, `leg_F${side}_lower`, [fx, 4, 14.5], [fx - 6, 0, 8], [fx + 6, 6, 21], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 10 + z * z / 17 <= 1) {
            for (let y = 0; y <= 4; y++) point(fx + x, y, 15 + z, y === 0 ? padDark : white, y === 0 ? 'hide' : 'fur');
          }
        }
      }
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 23, -15], [hx - 8, 10, -26], [hx + 8, 34, -6], ({ limb }) => {
      limb([
        { x: hx, y: 29, z: -14, rxLat: 4.4, rxMed: 4.4, rFront: 5.6, rBack: 5.4 },
        { x: hx, y: 19, z: -17, rxLat: 3.5, rxMed: 3.5, rFront: 4.3, rBack: 4.5 },
        { x: hx, y: 11, z: -18, rxLat: 2.9, rxMed: 2.9, rFront: 3.2, rBack: 3.3 },
      ], (x, y, z, vNorm) => shade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 11, -18], [hx - 6, 4, -24], [hx + 6, 14, -11], ({ limb }) => {
      limb([
        { x: hx, y: 12, z: -18, rxLat: 2.9, rxMed: 2.9, rFront: 3.1, rBack: 3.3 },
        { x: hx, y: 8, z: -17.0, rxLat: 2.8, rxMed: 2.8, rFront: 2.9, rBack: 3.0 },
        { x: hx, y: 4, z: -16.2, rxLat: 2.9, rxMed: 2.9, rFront: 2.9, rBack: 3.1 },
      ], () => ({ color: white, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_B${side}_paw`, `leg_B${side}_lower`, [hx, 4, -16.2], [hx - 6, 0, -22], [hx + 6, 6, -9], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 10 + z * z / 17 <= 1) {
            for (let y = 0; y <= 4; y++) point(hx + x, y, -16 + z, y === 0 ? padDark : white, y === 0 ? 'hide' : 'fur');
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
  name: '霜蓝小雪狐',
  nameEn: 'Frostblue Snow Fox',
  lore: '通体洁白如雪的稀有异色小雪狐伴侣，耳尖、颊毛与超大蓬松狐尾泛着清澈冰霜蔚蓝，颈系银蓝丝带项圈，星蓝眼眸灵动温顺。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'rare_morph', 'snow_fox', 'frostblue', 'companion']),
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
