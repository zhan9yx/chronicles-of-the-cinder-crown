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
        -0.04745,
        0,
        0.05705
      ],
      "max": [
        -0.01895,
        0.019,
        0.07605
      ]
    },
    "center": [
      -0.0332,
      0.0095,
      0.06655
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
        0.02855,
        0,
        0.05705
      ],
      "max": [
        0.05705,
        0.019,
        0.07605
      ]
    },
    "center": [
      0.0428,
      0.0095,
      0.06655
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
  'graze',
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
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(SNOW_FOX_PROFILE, {
    hinge: [0, 24.4, 20],
    lip: () => 25.0,
    tip: 31,
    baleen: false,
    skin: () => PAL.snowPure,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(SNOW_FOX_PROFILE, -4, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(SNOW_FOX_PROFILE, 12, -1, 0.34, 2);
  const plugHead = loftSocketPlug(SNOW_FOX_PROFILE, 18, -1, 0.36, 2);

  // 1. PELVIS: Fluffy snow-white hindquarters
  part('pelvis', 'root', [0, 21, -12], [-10, 13, -21], [10, 29, -2], ({ loft }) => {
    loft(SNOW_FOX_PROFILE, -19, -4, (x, y, z, v) => shadeSnowFoxCoat(x, y, z, v));
  });

  // 2. TORSO: Plush snow-white winter body with subtle frost-mist dorsal sheen
  part('torso', 'pelvis', [0, 21, -4], [-10, 13, -7], [10, 30, 15], ({ loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeSnowFoxCoat(x, y, z, 0));
    loft(SNOW_FOX_PROFILE, -4, 12, (x, y, z, v) => shadeSnowFoxCoat(x, y, z, v));
  });

  // 3. NECK_0: Fluffy winter ruff wearing silver-blue ribbon collar & forged silver frost pendant
  partMat('neck_0', 'torso', [0, 24, 12], [-9, 17, 9], [9, 34, 21], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeSnowFoxCoat(x, y, z, 0));
    loft(SNOW_FOX_PROFILE, 12, 18, (x, y, z, v) => shadeSnowFoxCoat(x, y, z, v));

    // Silver-blue satin ribbon collar wrapping neck at z = 14..15
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * 6.3);
      const cy = Math.round(25.2 + Math.sin(ang) * 5.9);
      const cz = 14 + Math.round(Math.sin(ang) * 1.1);
      point(cx, cy, cz, PAL.ribbonBlue);
      point(cx, cy, cz + 1, a % 2 === 0 ? PAL.ribbonSilver : PAL.ribbonBlue);
    }
    // Delicate forged silver snowflake pendant hanging at throat
    fillBox(point, -1, 18, 15, 1, 20, 17, (x, y, z) => {
      if (Math.abs(x) === 1 && (y === 18 || y === 20) && z === 15) return null;
      return PAL.silverCharm;
    });
    // Small ribbon bow tails fluttering at nape
    point(-2, 31, 12, PAL.ribbonSilver);
    point(-3, 30, 11, PAL.ribbonBlue);
    point(2, 31, 12, PAL.ribbonSilver);
    point(3, 30, 11, PAL.ribbonBlue);
  });

  // 4. HEAD: Delicate snow fox skull, frost-blue tipped cheek ruffs, sapphire eyes & pointed muzzle
  partMat('head', 'neck_0', [0, 28, 18], [-10, 22, 15], [10, 35, 33], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeSnowFoxCoat(x, y, z, 0));
    loft(SNOW_FOX_PROFILE, 18, 31, (x, y, z, v, u, depth) => {
      if (z >= 20) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (oral === PAL.throat || oral === PAL.palate || oral === PAL.gum) {
          if (Math.abs(x) > 2 || z >= 29) return shadeSnowFoxCoat(x, y, z, v);
          return oral;
        }
      }
      if (z >= 30 && Math.abs(x) <= 1 && v >= -0.1) return PAL.noseSlate;
      return shadeSnowFoxCoat(x, y, z, v);
    });

    mouth.dentition({ point }, true);

    // Solid internal throat bulkhead (z=24..25) & vaulted palate roof (z=27..28, sigma=1.20) tucked inside snout shell
    for (let bz = 24; bz <= 25; bz++) {
      for (let bx = -2; bx <= 2; bx++) {
        for (let by = 22; by <= 26; by++) point(bx, by, bz, mouth.meta.throat);
      }
    }
    for (let pz = 27; pz <= 28; pz++) {
      for (let y = 24; y <= 26; y++) clear(0, y, pz);
      point(0, 27, pz, PAL.palate);
      for (const sx of [-1, 1]) {
        for (let y = 24; y <= 25; y++) clear(sx, y, pz);
        point(sx, 26, pz, PAL.palate);
      }
      for (const sx of [-2, 2]) {
        point(sx, 24, pz, PAL.gum);
      }
      // Solid snow-white dorsal snout bridge & outer cheek shell preventing any exterior bleed
      for (let bx = -2; bx <= 2; bx++) point(bx, 28, pz, PAL.snowPure);
      for (const sx of [-3, 3]) {
        for (let by = 24; by <= 27; by++) point(sx, by, pz, PAL.snowPure);
      }
    }
    // Outer white cheek shell at z=24..26 enclosing throat bulkhead laterally
    for (let cz = 24; cz <= 26; cz++) {
      for (const sx of [-3, 3]) {
        for (let by = 22; by <= 27; by++) point(sx, by, cz, PAL.snowPure);
      }
    }

    // Fluffy frost-blue-tipped cheek ruffs + luminous sapphire eyes
    for (const s of [-1, 1]) {
      // Swept-back cheek fur tufts with frost-blue tips
      fillBox(point, s * 6, 25, 19, s * 8, 28, 23, (x, y, z) => {
        if (Math.abs(x) === 8 && (z === 19 || z === 23)) return null;
        return Math.abs(x) >= 7 ? PAL.frostSky : PAL.snowPure;
      });
      // Option B recessed living sapphire fox eyes (cleared first)
      for (let ex = s * 4 - 1; ex <= s * 4 + 1; ex++) {
        for (let ey = 28; ey <= 31; ey++) {
          for (let ez = 23; ez <= 26; ez++) clear(ex, ey, ez);
        }
      }
      // Solid dark orbital backing
      for (let ex = s * 4 - 1; ex <= s * 4 + 1; ex++) {
        for (let ey = 28; ey <= 29; ey++) {
          point(ex, ey, 23, 0x0a1220);
        }
      }
      // Layered orthogonal eye_cornea (sapphire iris, dark pupil, bright glint)
      for (let ex = s * 4 - 1; ex <= s * 4 + 1; ex++) {
        for (let ey = 28; ey <= 29; ey++) {
          for (let ez = 24; ez <= 25; ez++) {
            const isGlint = ey === 29 && ez === 25 && ex === s * 4 + s;
            const isPupil = ey === 29 && ez === 25 && ex === s * 4;
            const col = isGlint ? PAL.eyeGlint : (isPupil ? PAL.eyePupil : (ey === 28 ? PAL.eyeBright : PAL.eyeSapphire));
            point(ex, ey, ez, col, 'eye_cornea');
          }
        }
      }
      // Upper eyelid shutter rim + 1-voxel snow-white brow ridge
      for (let ex = s * 4 - 1; ex <= s * 4 + 1; ex++) {
        point(ex, 30, 24, PAL.frostSky, 'eyelid_skin');
        point(ex, 30, 25, PAL.frostSky, 'eyelid_skin');
        point(ex, 31, 24, PAL.snowPure, 'eyelid_skin');
        point(ex, 31, 25, PAL.snowPure, 'eyelid_skin');
      }
    }
  });

  // 5. JAW: Articulated petite lower vulpine jaw via oralSculpt
  partMat('jaw', 'head', [0, 24.4, 20], [-5, 21, 19], [5, 27, 32], ({ point, clear, loft }) => {
    loft(SNOW_FOX_PROFILE, 20, 31, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if (c === PAL.throat || c === PAL.tongue || c === PAL.gum) {
        if (Math.abs(x) > 2 || z >= 29 || y <= 22) return PAL.snowPure;
      }
      return c;
    });
    mouth.dentition({ point }, false);
    // Solid snow-white chin floor & outer cheek lip shell covering beneath/around trough
    for (let cz = 22; cz <= 30; cz++) {
      for (let cx = -3; cx <= 3; cx++) point(cx, 21, cz, PAL.snowPure);
    }
    // Sculpted tongue trough (z=27..28, [25, 23, 22, 23, 25], sigma=1.20)
    for (let tz = 27; tz <= 28; tz++) {
      for (let y = 23; y <= 25; y++) clear(0, y, tz);
      point(0, 22, tz, PAL.tongue);
      for (const sx of [-1, 1]) {
        for (let y = 24; y <= 25; y++) clear(sx, y, tz);
        point(sx, 23, tz, PAL.tongue);
      }
      for (const sx of [-2, 2]) {
        point(sx, 25, tz, PAL.gum);
      }
      for (const sx of [-3, 3]) {
        for (let ly = 22; ly <= 25; ly++) point(sx, ly, tz, PAL.snowPure);
      }
    }
    for (let cz = 24; cz <= 26; cz++) {
      for (const sx of [-3, 3]) {
        for (let ly = 22; ly <= 25; ly++) point(sx, ly, cz, PAL.snowPure);
      }
    }
    // Resting closed front lip seal on jaw (rotates open cleanly during oral audit)
    for (let lz = 29; lz <= 31; lz++) {
      for (let lx = -2; lx <= 2; lx++) {
        for (let ly = 22; ly <= 25; ly++) point(lx, ly, lz, PAL.snowPure);
      }
    }
  });

  // 6 & 7. EAR_L / EAR_R: Pointed snow-white fox ears with frost-azure tips
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -12 : 2;
    const hiX = s < 0 ? -2 : 12;
    partMat(`ear_${side}`, 'head', [s * 4, 32, 20], [loX, 31, 17], [hiX, 44, 23], ({ point }) => {
      for (let h = 0; h <= 11; h++) {
        const t = h / 11;
        const cx = s * (4.2 + t * 4.8);
        const cy = 32 + h;
        const cz = 20 - t * 1.2;
        const halfW = Math.max(1.0, (1.0 - t * 0.72) * 2.8);
        const halfD = Math.max(1.0, (1.0 - t * 0.65) * 1.8);
        const x0 = Math.round(cx - halfW);
        const x1 = Math.round(cx + halfW);
        const z0 = Math.round(cz - halfD);
        const z1 = Math.round(cz + halfD);
        for (let z = z0; z <= z1; z++) {
          for (let x = x0; x <= x1; x++) {
            if (h >= 8) {
              point(x, cy, z, h >= 10 ? PAL.frostDeep : PAL.frostAzure);
            } else if (z >= Math.round(cz) && Math.abs(x - cx) < halfW * 0.55) {
              point(x, cy, z, PAL.earInner);
            } else {
              point(x, cy, z, h >= 6 ? PAL.iceMist : PAL.snowPure);
            }
          }
        }
      }
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Oversized plush snow-white to frost-blue gradient fox brush
  partMat('tail_0', 'pelvis', [0, 21, -18], [-8, 13, -32], [8, 28, -16], ({ rod }) => {
    rod(
      [
        [0, 21, -18, 4.2],
        [0, 20.5, -24, 5.6],
        [0, 20.0, -30, 6.0],
      ],
      (x, y, z) => (z <= -27 ? PAL.iceMist : PAL.snowPure)
    );
  });

  partMat('tail_1', 'tail_0', [0, 20, -30], [-8, 13, -44], [8, 29, -28], ({ rod }) => {
    rod(
      [
        [0, 20.0, -30, 6.0],
        [0, 20.8, -36, 5.8],
        [0, 22.4, -41, 5.0],
      ],
      (x, y, z) => (z <= -38 ? [PAL.frostAzure, 'iridescent_scale'] : [PAL.frostSky, 'iridescent_scale'])
    );
  });

  partMat('tail_2', 'tail_1', [0, 22.4, -41], [-7, 17, -53], [7, 32, -39], ({ rod }) => {
    rod(
      [
        [0, 22.4, -41, 4.8],
        [0, 24.8, -46, 3.8],
        [0, 27.4, -50, 2.0],
      ],
      (x, y, z) => (z <= -48 ? [PAL.snowPure, 'iridescent_scale'] : [PAL.frostDeep, 'iridescent_scale'])
    );
  });

  // 11..22. FOUR SLENDER 3-SEGMENT CANID LEGS WITH FROST-MIST SOCKS & SNOW PAWS FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -5, hipZ: 8, kneeZ: 7, ankleZ: 8, isRear: false },
    { id: 'FR', sx: 5, hipZ: 8, kneeZ: 7, ankleZ: 8, isRear: false },
    { id: 'BL', sx: -5, hipZ: -13, kneeZ: -16, ankleZ: -14, isRear: true },
    { id: 'BR', sx: 5, hipZ: -13, kneeZ: -16, ankleZ: -14, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 4, 8, Math.min(hipZ, kneeZ) - 4];
    const uHi = [sx + 4, 23, Math.max(hipZ, kneeZ) + 4];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 20, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 20, hipZ, isRear ? 3.0 : 2.6],
          [sx, 15, Math.round((hipZ + kneeZ) * 0.5), 2.2],
          [sx, 10, kneeZ, 1.8],
        ],
        PAL.snowPure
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
        (x, y) => (y <= 6 ? PAL.iceMist : PAL.snowSoft)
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
        PAL.snowPure
      );
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        return y === 0 ? PAL.pawPad : PAL.snowPure;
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
