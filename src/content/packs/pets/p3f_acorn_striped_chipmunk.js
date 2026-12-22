/**
 * @file src/content/packs/pets/p3f_acorn_striped_chipmunk.js
 * Session 5 Phase 3 - Wave P3F16 - Seat neon02
 *
 * Asset: `c5_pet_acorn_striped_chipmunk`
 * Pack: `pack_c2_pets_companions`
 * Name: 橡果花栗鼠 / Acorn Striped Chipmunk
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted nimble woodland chipmunk (`axialProfile`, `sculptor`, `loftSocketPlug`)
 *   with warm cinnamon-amber coat, five bold dark-brown and cream longitudinal dorsal stripes,
 *   rounded chubby cheek pouches, perky small ears (`ear_L/R`), bright dark eyes with facial
 *   eye-stripes, and a jaunty 3-segment striped bushy S-plume tail (`tail_0 -> tail_1 -> tail_2`).
 * - Articulated rodent oral cavity, tongue & incisors via `oralSculpt` (`oral: mouth.meta`).
 * - Four tiny nimble 3-segment legs ending in delicate paws (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`)
 *   grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`), with generous neck/head pitch so
 *   `graze` brings the snout low toward acorns on the ground.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0065,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0bc52",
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
        -0.0325,
        0.0065,
        0.0455
      ],
      "max": [
        -0.013,
        0.0325,
        0.0585
      ]
    },
    "center": [
      -0.026,
      0.0195,
      0.052
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0065,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 9198130,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0195,
        0.0065,
        0.0455
      ],
      "max": [
        0.039,
        0.0325,
        0.0585
      ]
    },
    "center": [
      0.0325,
      0.0195,
      0.052
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0065,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 9198130,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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


export const ASSET_ID = 'c5_pet_acorn_striped_chipmunk';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0065;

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
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0325, 0.0065, 0.0455]),
      max: Object.freeze([-0.013, 0.0325, 0.0585]),
    }),
    center: Object.freeze([-0.026, 0.0195, 0.052]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0065,
    pupilShape: 'Round',
    irisHex: 0x261d18,
    eyelidHex: 0x8c5a32,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0195, 0.0065, 0.0455]),
      max: Object.freeze([0.039, 0.0325, 0.0585]),
    }),
    center: Object.freeze([0.0325, 0.0195, 0.052]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0065,
    pupilShape: 'Round',
    irisHex: 0x261d18,
    eyelidHex: 0x8c5a32,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "nimble_stab",
  emergentActions: Object.freeze(["paw_lick_groom", "dust_bathe", "sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,

  archetype: 'quadruped',
  strideHz: 2.6,
  sway: 0.044,
  lateral: 0.03,
  counter: 0.048,
  tailLag: 0.72,
  crestLag: 0.25,
  breathHz: 0.65,
  breath: 0.012,
  curiosity: 0.58,
  idle: 'forage',
  windup: 0.22,
  strike: 0.11,
  recovery: 0.3,
  availableActions: AVAILABLE_ACTIONS,
});

// Warm cinnamon-amber & 5-stripe woodland chipmunk palette (never 0)
const PAL = Object.freeze({
  cinnamonDeep: 0x994f22,
  cinnamonMid: 0xb86630,
  cinnamonWarm: 0xcf7c40,
  amberLight: 0xde9254,
  stripeDark: 0x2b1910,
  stripeUmber: 0x3f2618,
  stripeCream: 0xf5ecd8,
  bellyCream: 0xf2e7d2,
  cheekPouch: 0xe6b07c,
  earInner: 0xe2a290,
  noseRose: 0x5c342c,
  eyeDark: 0x171210,
  eyeGlint: 0xfaf7f0,
  pawTan: 0xc48b62,
  pawPad: 0x6b4735,
  incisor: 0xfaf4e6,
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

function shadeChipmunkCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Soft cream belly & chest underside
  if (v < -0.25) return PAL.bellyCream;

  // Five bold dark-brown and cream longitudinal dorsal stripes across back & rump
  if (v > 0.05 && z >= -16 && z <= 12) {
    const ax = Math.abs(x);
    if (ax <= 1) return PAL.stripeDark;          // Center dark spine stripe
    if (ax <= 3) return PAL.stripeCream;         // Inner cream stripes
    if (ax <= 5) return PAL.stripeDark;          // Mid dark stripes
    if (ax === 6) return PAL.stripeCream;        // Outer cream stripes
    if (ax === 7 && v > 0.15) return PAL.stripeUmber; // Outer dark flank borders
  }

  if (n > 0.68) return PAL.amberLight;
  if (n > 0.3) return PAL.cinnamonWarm;
  return PAL.cinnamonMid;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.28, 0.3], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.32, 0.32], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.95], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.72], ry: [-0.58, 0.58], rz: [-0.32, 0.32] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.5], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.22, 0.3] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.28, 0.28], rz: [-0.3, 0.22] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-0.35, 0.35] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.55, 0.55], ry: [-0.62, 0.62], rz: [-0.38, 0.38] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.58, 0.58], ry: [-0.68, 0.68], rz: [-0.42, 0.42] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.7], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.88, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.7], ry: [-0.22, 0.22], rz: [-0.24, 0.24] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.88, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.75, 0.78], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.92], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.75, 0.78], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.92], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
});

// Plantigrade motionFit: 4 grounded tiny-paw 3-bone chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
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
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Nimble arched chipmunk axial profile [z, centreY, rx, ry] (-18 to +26)
const CHIPMUNK_PROFILE = axialProfile([
  [-18, 13.5, 4.4, 4.2],
  [-12, 14.8, 7.6, 6.6],
  [-3, 15.2, 8.2, 7.0],
  [6, 15.4, 7.4, 6.4],
  [11, 16.4, 6.0, 5.4],
  [15, 17.8, 6.4, 5.8],
  [20, 17.6, 6.2, 5.2],
  [24, 16.6, 3.6, 3.2],
  [26, 16.2, 2.0, 1.8],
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

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(CHIPMUNK_PROFILE, {
    hinge: [0, 14.6, 19],
    lip: () => 15.2,
    tip: 25,
    baleen: false,
    skin: () => PAL.bellyCream,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 20, tip: 26 },
    lodStep: 2,
  });
  const _origBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      const lx0 = pivot[0] - origin[0];
      const ly0 = pivot[1] - origin[1];
      const lz0 = pivot[2] - origin[2];
      const stampSem = (wx, wy, wz, col, mat) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, col, mat);
        }
      };
      const clearSem = (wx, wy, wz) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.clear(gx, gy, gz);
        }
      };
      if (boneName === 'jaw') {
        for (let z = 22; z <= 23; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax === 2 ? 15 : 13;
            for (let y = yTop + 1; y <= 16; y++) clearSem(x, y, z);
            stampSem(x, 12, z, PAL.bellyCream, 1);
            if (ax === 2) {
              for (let y = 13; y <= 15; y++) stampSem(x, y, z, PAL.bellyCream, 1);
            } else if (ax === 1) {
              stampSem(x, 13, z, PAL.bellyCream, 1);
            } else {
              stampSem(x, 13, z, PAL.tongue, 1);
            }
          }
        }
        for (let z = 24; z <= 25; z++) {
          for (let x = -1; x <= 1; x++) {
            stampSem(x, 12, z, PAL.bellyCream, 1);
            stampSem(x, 13, z, PAL.bellyCream, 1);
          }
        }
        return;
      }
      // Option B recessed eye socket cavity + solid dark backing
      for (const _es of [-1, 1]) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            for (let _ox = 0; _ox <= 1; _ox++) clearSem(_es * (4 + _ox), 19 + _oy, 21 + _oz);
            stampSem(_es * 3, 19 + _oy, 21 + _oz, 0x111014, 1);
          }
          stampSem(_es * 4, 19 + _oy, 20, 0x111014, 1);
        }
      }
      // Sealed interior throat bulkhead at z = 19..20 wrapped in chipmunk fur + interior-only vaulted palate
      for (let z = 19; z <= 20; z++) {
        for (let y = 12; y <= 16; y++) {
          for (let x = -2; x <= 2; x++) stampSem(x, y, z, mouth.meta.throat, 1);
          stampSem(-3, y, z, PAL.cinnamonMid, 1);
          stampSem(3, y, z, PAL.cinnamonMid, 1);
        }
        for (let x = -2; x <= 2; x++) {
          stampSem(x, 11, z, PAL.bellyCream, 1);
          stampSem(x, 17, z, PAL.cinnamonMid, 1);
        }
      }
      for (let z = 22; z <= 23; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax === 0 ? 18 : ax === 1 ? 16 : 15;
          for (let y = 11; y < yRoof; y++) clearSem(x, y, z);
          if (ax === 0) {
            stampSem(x, yRoof, z, PAL.palate, 1);
            stampSem(x, yRoof + 1, z, PAL.cinnamonMid, 1);
          } else {
            for (let y = yRoof; y <= 18; y++) stampSem(x, y, z, PAL.cinnamonMid, 1);
          }
        }
      }
      for (let z = 24; z <= 26; z++) {
        clearSem(0, 15, z);
      }
      stampSem(0, 18, 24, PAL.cinnamonMid, 1);
      stampSem(0, 18, 25, PAL.cinnamonMid, 1);
        for (const s of [-1, 1]) {
          const ex = s * 4;
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 19 + oy, 21 + oz, isPupil ? 0xf5f2ea : 0x261d18, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + ox, 19 + 2, 21 + oz, 0x8c5a32, 'eyelid_skin');
              stampSem(ex + ox, 19 - 1, 21 + oz, 0x8c5a32, 'eyelid_skin');
            }
          }
        }
    });
  };


  const part = sculptor(rigHandle);

  const plugTorso = loftSocketPlug(CHIPMUNK_PROFILE, -5, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(CHIPMUNK_PROFILE, 9, -1, 0.34, 2);
  const plugHead = loftSocketPlug(CHIPMUNK_PROFILE, 14, -1, 0.36, 2);

  // 1. PELVIS: Rounded hindquarters with 5-stripe dorsal pattern
  part('pelvis', 'root', [0, 14, -12], [-10, 7, -20], [10, 23, -3], ({ loft }) => {
    loft(CHIPMUNK_PROFILE, -18, -5, (x, y, z, v) => shadeChipmunkCoat(x, y, z, v));
  });

  // 2. TORSO: Nimble cinnamon-amber body with 5 bold longitudinal dorsal stripes
  part('torso', 'pelvis', [0, 15, -5], [-10, 7, -8], [10, 24, 12], ({ loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeChipmunkCoat(x, y, z, 0));
    loft(CHIPMUNK_PROFILE, -5, 9, (x, y, z, v) => shadeChipmunkCoat(x, y, z, v));
  });

  // 3. NECK_0: Nimble striped neck
  part('neck_0', 'torso', [0, 16, 9], [-8, 9, 6], [8, 24, 17], ({ loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeChipmunkCoat(x, y, z, 0));
    loft(CHIPMUNK_PROFILE, 9, 14, (x, y, z, v) => shadeChipmunkCoat(x, y, z, v));
  });

  // 4. HEAD: Expressive chipmunk skull, chubby cheek pouches, facial eye-stripes & bright eyes
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat || c === PAL.throat;
  part('head', 'neck_0', [0, 17, 14], [-9, 11, 11], [9, 25, 28], ({ point, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeChipmunkCoat(x, y, z, 0));
    loft(CHIPMUNK_PROFILE, 14, 26, (x, y, z, v, u, depth) => {
      if (z >= 19) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (isOralCol(oral)) return shadeChipmunkCoat(x, y, z, v);
      }
      // Rosy-brown button nose tip
      if (z >= 25 && Math.abs(x) <= 1 && v >= -0.1) return PAL.noseRose;
      // Characteristic chipmunk cream & dark-brown facial eye-stripes
      if (Math.abs(x) >= 3 && z >= 16 && z <= 23) {
        if (y === 20) return PAL.stripeCream;
        if (y === 19) return PAL.stripeDark;
        if (y === 18) return PAL.stripeCream;
      }
      return shadeChipmunkCoat(x, y, z, v);
    });

    // Upper rodent incisors
    point(-1, 15, 24, PAL.incisor);
    point(1, 15, 24, PAL.incisor);

    // Adorable rounded chubby cheek pouches stuffed with acorns + bright dark glossy eyes
    for (const s of [-1, 1]) {
      fillBox(point, s * 5 - 2, 14, 18, s * 5 + 2, 18, 23, (x, y, z) => {
        const dx = (x - s * 5.2) / 2.6;
        const dy = (y - 16.0) / 2.3;
        const dz = (z - 20.5) / 2.6;
        if (dx * dx + dy * dy + dz * dz > 1.0) return null;
        return y <= 15 ? PAL.bellyCream : PAL.cheekPouch;
      });
      fillBox(point, s * 4 - 1, 18, 20, s * 4 + 1, 20, 22, (x, y, z) => {
        if (y === 20 && z === 22 && x === s * 4) return PAL.eyeGlint;
        return PAL.eyeDark;
      });
    }
  });

  // 5. JAW: Articulated lower rodent jaw via oralSculpt
  part('jaw', 'head', [0, 14.6, 19], [-4, 12, 18], [4, 16, 26], ({ point, rod, loft }) => {
    loft(CHIPMUNK_PROFILE, 19, 25, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.bellyCream : c;
    });
  });

  // 6 & 7. EAR_L / EAR_R: Perky small rounded woodland chipmunk ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -8 : 2;
    const hiX = s < 0 ? -2 : 8;
    part(`ear_${side}`, 'head', [s * 4.5, 22, 16], [loX, 21, 14], [hiX, 28, 19], ({ point }) => {
      fillBox(point, s * 5 - 1, 22, 15, s * 5 + 1, 26, 18, (x, y, z) => {
        if (y === 26 && (z === 15 || z === 18)) return null;
        if (z === 18 && x === s * 5 && y >= 23 && y <= 25) return PAL.earInner;
        return y >= 25 ? PAL.stripeUmber : PAL.cinnamonMid;
      });
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Jaunty striped 3-segment bushy S-plume tail
  part('tail_0', 'pelvis', [0, 15, -17], [-5, 12, -26], [5, 26, -15], ({ rod }) => {
    rod(
      [
        [0, 15, -17, 2.8],
        [0, 18.5, -21, 3.2],
        [0, 23, -23.5, 3.4],
      ],
      (x, y, z) => {
        if (Math.abs(x) >= 2) return PAL.stripeCream;
        return z <= -21 ? PAL.stripeDark : PAL.cinnamonMid;
      }
    );
  });

  part('tail_1', 'tail_0', [0, 23, -23.5], [-5, 21, -28], [5, 36, -19], ({ rod }) => {
    rod(
      [
        [0, 23, -23.5, 3.4],
        [0, 29, -24.5, 3.5],
        [0, 34, -22.5, 3.2],
      ],
      (x, y) => {
        if (Math.abs(x) >= 2) return PAL.stripeCream;
        return y % 3 === 0 ? PAL.stripeDark : PAL.cinnamonWarm;
      }
    );
  });

  part('tail_2', 'tail_1', [0, 34, -22.5], [-5, 32, -26], [5, 44, -15], ({ rod }) => {
    rod(
      [
        [0, 34, -22.5, 3.0],
        [0, 39, -20.0, 2.5],
        [0, 42, -17.5, 1.6],
      ],
      (x, y) => {
        if (Math.abs(x) >= 2) return PAL.stripeCream;
        return y >= 40 ? PAL.stripeDark : PAL.cinnamonDeep;
      }
    );
  });

  // 11..22. FOUR TINY NIMBLE 3-SEGMENT LEGS WITH DELICATE PAWS STRICTLY FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -5, hipZ: 6, kneeZ: 5, ankleZ: 7, isRear: false },
    { id: 'FR', sx: 5, hipZ: 6, kneeZ: 5, ankleZ: 7, isRear: false },
    { id: 'BL', sx: -6, hipZ: -11, kneeZ: -14, ankleZ: -12, isRear: true },
    { id: 'BR', sx: 6, hipZ: -11, kneeZ: -14, ankleZ: -12, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 4, 5, Math.min(hipZ, kneeZ) - 4];
    const uHi = [sx + 4, 16, Math.max(hipZ, kneeZ) + 4];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 12, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 12, hipZ, isRear ? 3.2 : 2.3],
          [sx, 9.5, Math.round((hipZ + kneeZ) * 0.5), isRear ? 2.6 : 1.9],
          [sx, 7, kneeZ, 1.8],
        ],
        PAL.cinnamonWarm
      );
    });

    const lLo = [sx - 3, 2, Math.min(kneeZ, ankleZ) - 3];
    const lHi = [sx + 3, 9, Math.max(kneeZ, ankleZ) + 3];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 7, kneeZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [sx, 7, kneeZ, 1.7],
          [sx, 5, Math.round((kneeZ + ankleZ) * 0.5), 1.5],
          [sx, 3, ankleZ, 1.5],
        ],
        PAL.amberLight
      );
    });

    const pLo = [sx - 3, 0, ankleZ - 2];
    const pHi = [sx + 3, 5, ankleZ + 6];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 3, ankleZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [sx, 3, ankleZ, 1.5],
          [sx, 1.6, ankleZ + 1.5, 1.5],
        ],
        PAL.pawTan
      );
      // Tiny nimble chipmunk paw resting strictly flush at y = 0..2 (survives LOD1 step=2)
      const pawEnd = isRear ? ankleZ + 4 : ankleZ + 3;
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, pawEnd, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === pawEnd)) return null;
        return y === 0 ? PAL.pawPad : PAL.pawTan;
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '橡果花栗鼠',
  nameEn: 'Acorn Striped Chipmunk',
  lore: '林间灵活敏捷的五纹花栗鼠伙伴，鼓鼓囊囊的颊囊里总塞满橡果与松籽，蓬松条纹尾在奔跑时欢快高翘。',
  category: 'pet',
  domain: 'pets',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pet', 'companion', 'chipmunk', 'rodent', 'woodland']),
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
