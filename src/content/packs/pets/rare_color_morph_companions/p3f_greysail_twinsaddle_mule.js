/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_greysail_twinsaddle_mule.js
 * Session 5 Phase 3 - Wave P3F23 - Seat neon02
 *
 * Asset: `c9_pet_greysail_twinsaddle_mule`
 * Pack: `pack_c9_rare_color_morph_companions`
 * Name: 灰帆双鞍骡 / Greysail Twinsaddle Mule
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted rare-morph silver-iron grey travel mule (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with classic dark slate dorsal stripe and shoulder cross, pale silver-white
 *   muzzle and belly, snowy lower stockings, upright dark mane, tall black-tipped alert mule ears
 *   (`ear_L/R`), and 3-segment dark-tufted tail (`tail_0 -> tail_1 -> tail_2`).
 * - Reinforced twin-saddle mount rig: front rider saddle with pommel, cantle and brass stirrups,
 *   rear cargo pack arch with rolled waterproof grey-sail tarp, symmetric waterproof canvas travel
 *   panniers, braided hemp rope lashings, leather halter, and forged brass saddle rings/buckles
 *   (`metallic_forged`).
 * - Full herbivore oral cavity, tongue & incisors/molars via `oralSculpt` (`oral: mouth.meta`).
 * - Four sturdy 3-segment equine legs ending in dark hard hooves
 *   (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at `y = 0` on both LOD0 and
 *   LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'ungulate'`),
 *   with generous neck/head pitch so `graze` lowers the muzzle to crop grass.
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
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.095,
        0.019,
        0.114
      ],
      "max": [
        -0.076,
        0.057,
        0.171
      ]
    },
    "center": [
      -0.0855,
      0.038,
      0.1425
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#8b99a8",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.095,
        0.019,
        0.114
      ],
      "max": [
        0.114,
        0.057,
        0.171
      ]
    },
    "center": [
      0.1045,
      0.038,
      0.1425
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#8b99a8",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


export const ASSET_ID = 'c9_pet_greysail_twinsaddle_mule';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.019;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'graze',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: false, nightGlow: 0.14, moodTint: Object.freeze([0.32, 0.34, 0.40]) });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.095, 0.019, 0.114], max: [-0.076, 0.057, 0.171] }, center: [-0.0855, 0.038, 0.1425], facing: [-1, 0, 0], voxelSize: 0.019, pupilShape: 'HorizontalRect', irisHex: '#191d24', eyelidHex: '#8b99a8', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.095, 0.019, 0.114], max: [0.114, 0.057, 0.171] }, center: [0.1045, 0.038, 0.1425], facing: [1, 0, 0], voxelSize: 0.019, pupilShape: 'HorizontalRect', irisHex: '#191d24', eyelidHex: '#8b99a8', nocturnal: false },
]);

function partMatOptB(boneFn, name, parent, pivot, lo, hi, draw, safeRodOffset = false) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      if (mat) g.set(ix, iy, iz, color, mat);
      else g.set(ix, iy, iz, color);
    };
    const clear = (x, y, z) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      g.clear(ix, iy, iz);
    };
    const rod = (nodes, color) => {
      const colFn = safeRodOffset && typeof color === 'function'
        ? (x, y, z) => color(x + a, y + b, z + c)
        : color;
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color: colFn, stepsPerSeg: 44 }
      );
    };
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

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'quadruped',
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  strideHz: 1.66,
  sway: 0.044,
  lateral: 0.026,
  counter: 0.04,
  tailLag: 0.68,
  crestLag: 0.26,
  breathHz: 0.38,
  breath: 0.012,
  curiosity: 0.38,
  idle: 'forage',
  windup: 0.3,
  strike: 0.14,
  recovery: 0.38,
  availableActions: AVAILABLE_ACTIONS,
});

// Silver-iron grey mule & waterproof grey-sail twin-saddle palette (never 0)
const PAL = Object.freeze({
  coatSilver: 0xa7b4c2,
  coatGrey: 0x8b99a8,
  coatIron: 0x707f8f,
  coatDeep: 0x566473,
  stripeSlate: 0x2f3945,
  maneInk: 0x222a33,
  bellyMist: 0xdce3eb,
  bellySoft: 0xc2ccd6,
  muzzlePale: 0xe6ebf0,
  stockingSnow: 0xedf2f7,
  nostrilDark: 0x282d33,
  earInner: 0xd3dbe3,
  earTipBlack: 0x1d232b,
  eyeDark: 0x191d24,
  eyeGlint: 0xf8fbff,
  hoofDark: 0x1e2630,
  hoofMid: 0x333f4d,
  sailLight: 0x9aa7b4,
  sailMid: 0x7c8a98,
  sailTrim: 0x4b5968,
  saddleLeather: 0x6b472f,
  saddleDeep: 0x4e3220,
  woodArch: 0x7a5434,
  woodDark: 0x573a22,
  strapDark: 0x3a2618,
  hempRope: 0xc7ae7c,
  hempShade: 0xa88f5e,
  brassRing: 0xe3b848,
  toothIvory: 0xf7f2e4,
  throat: 0x451e25,
  palate: 0x914252,
  gum: 0x2e2420,
  tongue: 0xe0788b,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeMuleCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Pale silver-mist belly and underside
  if (v < -0.32) return n > 0.4 ? PAL.bellyMist : PAL.bellySoft;
  // Crisp slate dorsal spine stripe
  if (v > 0.54 && Math.abs(x) <= 1 && z >= -26 && z <= 16) return PAL.stripeSlate;
  // Characteristic silver-dun shoulder cross bar at withers (z = 8..11)
  if (z >= 8 && z <= 11 && v > -0.08) return PAL.stripeSlate;
  if (v > 0.42) return n > 0.45 ? PAL.coatIron : PAL.coatDeep;
  return n > 0.64 ? PAL.coatSilver : n > 0.24 ? PAL.coatGrey : PAL.coatIron;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.26], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 1.08], ry: [-0.48, 0.48], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.74], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.48], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.34, 0.36], ry: [-0.38, 0.38], rz: [-0.25, 0.36] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.34, 0.36], ry: [-0.38, 0.38], rz: [-0.36, 0.25] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.42], ry: [-0.48, 0.48], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.45], ry: [-0.52, 0.52], rz: [-0.35, 0.35] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.45, 0.48], ry: [-0.58, 0.58], rz: [-0.38, 0.38] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.7], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.88, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.7], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.88, 0.38], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.7, 0.74], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.4, 0.9], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.7, 0.74], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.4, 0.9], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Ungulate motionFit: 4 grounded hard-hoof 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0.8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Athletic caravan mule axial profile [z, centreY, rx, ry] (-27 to +43)
const MULE_PROFILE = axialProfile([
  [-27, 35.0, 5.4, 5.2],
  [-21, 36.8, 10.8, 10.4],
  [-9, 36.6, 11.4, 10.8],
  [6, 37.2, 11.4, 10.8],
  [15, 39.2, 9.2, 9.5],
  [21, 44.6, 6.8, 7.8],
  [26, 49.8, 6.2, 6.4],
  [32, 48.8, 5.5, 5.3],
  [38, 46.0, 4.1, 3.8],
  [43, 44.2, 3.3, 3.1],
]);

// Material-aware bone sculptor for forged brass rings, buckles, stirrups & halter hardware
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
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
      draw({ point, rod, loft });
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

  const mouth = oralSculpt(MULE_PROFILE, {
    hinge: [0, 41.8, 33],
    lip: () => 42.8,
    tip: 42,
    baleen: false,
    skin: (x, y, z) => (z >= 37 ? PAL.muzzlePale : shadeMuleCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 34, tip: 41 },
    lodStep: 2,
  });

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugTorso = loftSocketPlug(MULE_PROFILE, -8, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(MULE_PROFILE, 15, -1, 0.34, 2);
  const plugHead = loftSocketPlug(MULE_PROFILE, 25, -1, 0.36, 2);

  // 1. PELVIS: Muscular silver-grey hindquarters with dark dorsal line
  part('pelvis', 'root', [0, 36, -17], [-13, 25, -29], [13, 49, -6], ({ loft }) => {
    loft(MULE_PROFILE, -27, -8, (x, y, z, v) => shadeMuleCoat(x, y, z, v));
  });

  // 2. TORSO: Silver-grey torso + reinforced grey-sail twin-saddle rig, twin panniers, hemp ropes & brass rings
  partMat('torso', 'pelvis', [0, 37, -8], [-22, 22, -16], [22, 56, 18], ({ point, loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeMuleCoat(x, y, z, 0));
    loft(MULE_PROFILE, -8, 15, (x, y, z, v) => shadeMuleCoat(x, y, z, v));

    // Heavy waterproof grey-sail saddlecloth draped across back and flanks (z = -14..10)
    for (let z = -14; z <= 10; z++) {
      const [cy, rx, ry] = MULE_PROFILE(z);
      for (let a = -68; a <= 68; a += 5) {
        const rad = (a * Math.PI) / 180;
        const bx = Math.round(Math.sin(rad) * (rx + 1.0));
        const by = Math.round(cy + Math.cos(rad) * (ry + 1.0));
        const isTrim = z === -14 || z === 10 || Math.abs(a) >= 62;
        const isSeam = z === -2 || z === -1;
        point(bx, by, z, isTrim ? PAL.sailTrim : isSeam ? PAL.hempRope : PAL.sailLight);
      }
    }

    // Dual leather girth cinch straps under the belly (front z = 3..4, rear z = -7..-6)
    for (const gz of [-7, 3]) {
      for (let a = 0; a < 44; a++) {
        const ang = (a / 44) * Math.PI * 2;
        const gx = Math.round(Math.cos(ang) * 12.0);
        const gy = Math.round(36.8 + Math.sin(ang) * 11.4);
        point(gx, gy, gz, PAL.strapDark);
        point(gx, gy, gz + 1, PAL.strapDark);
      }
    }

    // Chest breastplate harness with central forged brass ring on brisket (z = 14..15)
    for (let x = -8; x <= 8; x++) {
      const bz = Math.round(14.5 - (x * x) * 0.045);
      point(x, 35, bz, PAL.strapDark);
      point(x, 36, bz, PAL.strapDark);
    }
    fillBox(point, -1, 34, 15, 1, 36, 16, (x, y) => {
      if (x === 0 && y === 35) return null;
      return [PAL.brassRing, 'metallic_forged'];
    });

    // FRONT RIDER SADDLE (z = -1..9): deep leather seat, raised pommel & cantle, brass rivets
    fillBox(point, -7, 47, -1, 7, 49, 9, (x, y, z) => {
      if (Math.abs(x) === 7 && (z === -1 || z === 9)) return null;
      if (y === 49 && Math.abs(x) <= 4 && z >= 1 && z <= 6) return null; // scooped rider seat
      return z === 9 || z === -1 ? PAL.saddleDeep : PAL.saddleLeather;
    });
    // Raised front pommel arch (z = 8..9) and rear rider cantle (z = -2..-1)
    fillBox(point, -5, 50, 8, 5, 52, 9, (x, y) => {
      if (Math.abs(x) === 5 && y === 52) return null;
      if (Math.abs(x) === 3 && y === 51) return [PAL.brassRing, 'metallic_forged'];
      return PAL.saddleDeep;
    });
    fillBox(point, -6, 50, -2, 6, 52, -1, (x, y) => {
      if (Math.abs(x) === 6 && y === 52) return null;
      return PAL.saddleLeather;
    });

    // Hanging stirrup leathers & forged brass stirrup irons on left/right flanks (z = 3..4)
    for (const s of [-1, 1]) {
      fillBox(point, s * 12, 30, 3, s * 12, 44, 4, PAL.strapDark);
      fillBox(point, s * 12, 26, 2, s * 13, 29, 5, (x, y, z) => {
        if (y === 27 || y === 28) {
          if (z === 3 || z === 4) return null;
        }
        return [PAL.brassRing, 'metallic_forged'];
      });
    }

    // REAR CARGO TWIN-SADDLE PACK RACK (z = -13..-3): timber arch + rolled waterproof grey-sail tarp
    for (const fz of [-13, -4]) {
      fillBox(point, -9, 46, fz, 9, 49, fz + 1, (x, y) => {
        if (Math.abs(x) > 7 && y === 49) return null;
        return y === 49 ? PAL.woodArch : PAL.woodDark;
      });
      for (const s of [-1, 1]) {
        point(s * 3, 50, fz, PAL.woodArch);
        point(s * 3, 50, fz + 1, PAL.woodDark);
      }
    }
    // Rolled waterproof grey-sail rain-tarp lashed with braided hemp ropes & brass rings
    fillBox(point, -8, 49, -12, 8, 54, -4, (x, y, z) => {
      const dy = (y - 51.5) / 2.6;
      const dz = (z + 8) / 4.2;
      if (dy * dy + dz * dz > 1.0) return null;
      if (Math.abs(x) === 5) return y >= 52 ? PAL.hempRope : PAL.hempShade;
      if (Math.abs(x) === 8 && y === 51 && z === -8) return [PAL.brassRing, 'metallic_forged'];
      return y >= 52 ? PAL.sailLight : PAL.sailMid;
    });

    // Symmetric twin waterproof grey-sail canvas panniers on left and right flanks (x = ±12..±20, z = -13..-1)
    for (const s of [-1, 1]) {
      const bx0 = s < 0 ? -20 : 12;
      const bx1 = s < 0 ? -12 : 20;
      fillBox(point, bx0, 30, -13, bx1, 44, -1, (x, y, z) => {
        const edgeX = x === bx0 || x === bx1;
        const edgeY = y === 30 || y === 44;
        const edgeZ = z === -13 || z === -1;
        if ((edgeX && edgeY) || (edgeY && edgeZ)) return null;
        // Reinforced slate-trim waterproof storm flap
        if (y === 41 && Math.abs(x) >= 18) return PAL.sailTrim;
        // Braided hemp cross-lashing around outer pannier face
        if (Math.abs(x) === 20 && y === 36) return PAL.hempRope;
        // Twin vertical leather cinch straps with forged brass saddle rings
        if ((z === -10 || z === -4) && Math.abs(x) >= 19 && y >= 33 && y <= 43) {
          if (y === 37) return [PAL.brassRing, 'metallic_forged'];
          return PAL.strapDark;
        }
        return y >= 39 ? PAL.sailLight : PAL.sailMid;
      });
      // Brass tie-down D-ring on front upper pannier corner
      point(s * 18, 43, 0, PAL.brassRing, 'metallic_forged');
      point(s * 18, 42, 0, PAL.hempRope);
    }
  });

  // 3. NECK_0: Proud muscular silver-grey mule neck with stiff upright dark mane
  part('neck_0', 'torso', [0, 39, 15], [-10, 29, 12], [10, 58, 27], ({ point, loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeMuleCoat(x, y, z, 0));
    loft(MULE_PROFILE, 15, 25, (x, y, z, v) => shadeMuleCoat(x, y, z, v));
    // Upright clipped dark mane along neck crest
    for (let z = 15; z <= 25; z++) {
      const [cy, , ry] = MULE_PROFILE(z);
      const topY = Math.round(cy + ry);
      fillBox(point, -1, topY, z, 1, topY + 3, z, (x, y) => (y >= topY + 2 ? PAL.maneInk : PAL.stripeSlate));
    }
  });

  // 4. HEAD: Noble silver-grey mule head, pale silver-white muzzle, dark leather halter & brass rings
  partMatOptB(rigHandle.bone, 'head', 'neck_0', [0, 49, 25], [-8, 38, 22], [8, 58, 45], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeMuleCoat(x, y, z, 0));
    loft(MULE_PROFILE, 25, 43, (x, y, z, v, u, depth) => {
      if (z >= 36 && z <= 38) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 46 : 44;
        if (ax <= 2 && y < roofY) return null;
      }
      if (z >= 33) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      // Pale silver-white muzzle & dark nostrils
      if (z >= 38) {
        if (z >= 42 && Math.abs(x) === 2 && (y === 45 || y === 46)) return PAL.nostrilDark;
        return PAL.muzzlePale;
      }
      // Leather halter noseband (z = 36) & cheekpieces
      if (z === 36 && v > -0.25 && (Math.abs(u) > 0.72 || v > 0.65)) return PAL.strapDark;
      if (z >= 28 && z <= 35 && Math.abs(x) >= 4 && y === 48) return PAL.strapDark;
      // Soft pale eye-ring highlights
      if (z >= 30 && z <= 34 && Math.abs(x) >= 4 && y >= 49 && y <= 52) return PAL.bellyMist;
      return shadeMuleCoat(x, y, z, v);
    });
    for (let z = 36; z <= 38; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 44; y <= 46; y++) point(x, y, z, PAL.muzzlePale);
        } else {
          point(x, 46, z, ax === 0 ? PAL.palate : PAL.muzzlePale);
          point(x, 47, z, PAL.muzzlePale);
        }
      }
    }

    // Forged brass halter side rings
    for (const s of [-1, 1]) {
      point(s * 5, 46, 36, PAL.brassRing, 'metallic_forged');
    }

    // Contoured interior cranial throat bulkhead behind jaw hinge (no protruding cheek brick)
    for (let z = 31; z <= 34; z++) {
      for (let x = -2; x <= 2; x++) point(x, 38, z, PAL.coatGrey);
      for (let y = 39; y <= 45; y++) {
        for (const sx of [-3, 3]) point(sx, y, z, PAL.coatGrey);
        for (let x = -2; x <= 2; x++) {
          point(x, y, z, z >= 33 && y <= 44 ? mouth.meta.throat : PAL.coatGrey);
        }
      }
    }

    // Upper herbivore incisors & molar ridges
    mouth.dentition({ point }, true);
    point(-1, 43, 41, PAL.toothIvory);
    point(1, 43, 41, PAL.toothIvory);

    // Option B locked living mule eyes at exact original coordinates (s*4..6, y=50..52, z=31..33)
    for (const s of [-1, 1]) {
      for (let dz = 31; dz <= 33; dz++) {
        for (let dy = 50; dy <= 52; dy++) {
          clear(s * 5, dy, dz);
          clear(s * 6, dy, dz);
        }
      }
      for (let dz = 31; dz <= 33; dz++) {
        for (let dy = 50; dy <= 51; dy++) {
          point(s * 3, dy, dz, 0x0e1016);
          const isGlint = dy === 51 && dz === 33;
          const isPupil = dy === 50 && dz === 32;
          point(s * 4, dy, dz, isGlint ? PAL.eyeGlint : isPupil ? 0x090b10 : PAL.eyeDark, 'eye_cornea');
        }
        // Upper sliding eyelid shutter + 1-voxel brow ridge
        point(s * 4, 52, dz, PAL.coatGrey, 'eyelid_skin');
        point(s * 5, 52, dz, PAL.coatGrey, 'eyelid_skin');
        point(s * 5, 53, dz, PAL.coatIron, 'eyelid_skin');
      }
    }
  });

  // 5. JAW: Articulated lower equine jaw with herbivore dentition via oralSculpt
  part('jaw', 'head', [0, 41.8, 33], [-5, 37, 30], [5, 45, 43], ({ point, rod, loft }) => {
    rod([[-1.5, 41.8, 32.4, 1.6], [1.5, 41.8, 32.4, 1.6]], PAL.coatGrey);
    rod([[0, 41.8, 31.5, 2.1], [0, 41.2, 34.5, 1.9]], PAL.coatGrey);
    loft(MULE_PROFILE, 33, 42, (x, y, z, v, u, depth) => {
      if (z >= 36 && z <= 38 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 42 : 40;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.throat || col === PAL.tongue || col === PAL.gum) {
        return PAL.muzzlePale;
      }
      return col;
    });
    for (let z = 34; z <= 35; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 39; y <= 42; y++) point(x, y, z, PAL.coatGrey);
      }
    }
    for (let z = 36; z <= 38; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 39; y <= 42; y++) point(x, y, z, PAL.muzzlePale);
        } else {
          point(x, 39, z, PAL.muzzlePale);
          point(x, 40, z, ax === 0 ? PAL.tongue : PAL.muzzlePale);
        }
      }
    }
    for (let z = 39; z <= 41; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 39, z, PAL.muzzlePale);
        point(x, 40, z, PAL.muzzlePale);
        point(x, 41, z, PAL.muzzlePale);
      }
    }
    mouth.dentition({ point }, false);
  });

  // 6 & 7. EAR_L / EAR_R: Long, keen, black-tipped mule ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -15 : 2;
    const hiX = s < 0 ? -2 : 15;
    part(`ear_${side}`, 'head', [s * 4.5, 54, 27], [loX, 53, 22], [hiX, 71, 30], ({ point }) => {
      for (let h = 0; h <= 16; h++) {
        const t = h / 16;
        const cx = s * (4.6 + t * 6.8);
        const cy = 54 + h;
        const cz = 27 - t * 2.4;
        const halfW = Math.max(1.0, (1.0 - t * 0.66) * 2.3);
        const halfD = Math.max(1.0, (1.0 - t * 0.56) * 1.8);
        const x0 = Math.round(cx - halfW);
        const x1 = Math.round(cx + halfW);
        const z0 = Math.round(cz - halfD);
        const z1 = Math.round(cz + halfD);
        for (let z = z0; z <= z1; z++) {
          for (let x = x0; x <= x1; x++) {
            if (h >= 13) {
              point(x, cy, z, PAL.earTipBlack);
            } else if (z >= Math.round(cz) && Math.abs(x - cx) < halfW * 0.58) {
              point(x, cy, z, PAL.earInner);
            } else {
              point(x, cy, z, h >= 10 ? PAL.coatDeep : PAL.coatGrey);
            }
          }
        }
      }
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Flowing dark-tufted mule tail
  part('tail_0', 'pelvis', [0, 36, -27], [-4, 27, -32], [4, 39, -25], ({ rod }) => {
    rod(
      [
        [0, 36, -27, 2.3],
        [0, 32, -29.5, 1.9],
        [0, 28, -30.2, 1.7],
      ],
      PAL.coatIron
    );
  });

  part('tail_1', 'tail_0', [0, 28, -30.2], [-3, 18, -33], [3, 30, -28], ({ rod }) => {
    rod(
      [
        [0, 28, -30.2, 1.7],
        [0, 23, -30.6, 1.8],
        [0, 19, -30.6, 1.9],
      ],
      PAL.stripeSlate
    );
  });

  part('tail_2', 'tail_1', [0, 19, -30.6], [-4, 10, -34], [4, 21, -27], ({ rod }) => {
    rod(
      [
        [0, 19, -30.6, 2.0],
        [0, 15, -31.0, 2.6],
        [0, 11.5, -31.0, 1.5],
      ],
      PAL.maneInk
    );
  });

  // 11..22. FOUR STURDY 3-SEGMENT EQUINE LEGS WITH SNOWY STOCKINGS & HARD HOOVES FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -7, hipZ: 11, kneeZ: 10, ankleZ: 11, isRear: false },
    { id: 'FR', sx: 7, hipZ: 11, kneeZ: 10, ankleZ: 11, isRear: false },
    { id: 'BL', sx: -7, hipZ: -17, kneeZ: -20, ankleZ: -18, isRear: true },
    { id: 'BR', sx: 7, hipZ: -17, kneeZ: -20, ankleZ: -18, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 5, 14, Math.min(hipZ, kneeZ) - 5];
    const uHi = [sx + 5, 35, Math.max(hipZ, kneeZ) + 5];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 31, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 31, hipZ, isRear ? 4.3 : 3.7],
          [sx, 24, Math.round((hipZ + kneeZ) * 0.5), 3.1],
          [sx, 16, kneeZ, 2.3],
        ],
        (x, y) => (y <= 19 ? PAL.coatIron : PAL.coatGrey)
      );
    });

    const lLo = [sx - 4, 3, Math.min(kneeZ, ankleZ) - 4];
    const lHi = [sx + 4, 18, Math.max(kneeZ, ankleZ) + 4];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 16, kneeZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [sx, 16, kneeZ, 2.2],
          [sx, 10, Math.round((kneeZ + ankleZ) * 0.5), 1.9],
          [sx, 4, ankleZ, 1.9],
        ],
        (x, y) => (y <= 10 ? PAL.stockingSnow : PAL.coatSilver)
      );
    });

    const pLo = [sx - 4, 0, ankleZ - 3];
    const pHi = [sx + 4, 6, ankleZ + 4];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 4, ankleZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [sx, 4, ankleZ, 1.9],
          [sx, 2.5, ankleZ + 0.4, 2.0],
        ],
        PAL.stockingSnow
      );
      // Solid dark hard mule hooves resting strictly flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        return y === 0 ? PAL.hoofDark : PAL.hoofMid;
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
  name: '灰帆双鞍骡',
  nameEn: 'Greysail Twinsaddle Mule',
  lore: '商道偶遇的银铁灰十字背纹双鞍健骡，长耳黑尖、雪蹄踏石不滑，背负骑乘与货架一体灰帆双鞍及对称防水帆布行囊，麻绳黄铜扣件齐备，长途跋涉极为可靠。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'greysail_mule', 'twinsaddle']),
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
