/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_pink_snout_spotted_pig.js
 * Session 5 Phase 3 - Wave P3F12 - Seat neon02
 *
 * Asset: `c8_rnch_pink_snout_spotted_pig`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 粉鼻黑花猪 / Pink-Snout Spotted Pig
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted plump barrel-bodied ranch hog (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with warm rosy-pink hide, irregular charcoal-brown saddle and rump spots,
 *   flat disc-shaped upturned pink rooting snout with dual nostrils, forward-drooping ears
 *   (`ear_L/R`), and a 3-segment curled corkscrew tail (`tail_0 -> tail_1 -> tail_2`).
 * - Articulated porcine oral cavity, tongue & dentition via `oralSculpt` (`oral: mouth.meta`).
 * - Four sturdy 3-segment limbs ending in dark cloven trotters (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`)
 *   grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'ungulate'`), with generous neck/head pitch so
 *   `graze` brings the rooting snout low toward the ground.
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
        0.084
      ],
      "max": [
        -0.07,
        0.042,
        0.126
      ]
    },
    "center": [
      -0.077,
      0.028,
      0.105
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "Round",
    "irisHex": "#e8b654",
    "eyelidHex": "#dc9b93",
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
        0.084,
        0.014,
        0.084
      ],
      "max": [
        0.098,
        0.042,
        0.126
      ]
    },
    "center": [
      0.091,
      0.028,
      0.105
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "Round",
    "irisHex": "#e8b654",
    "eyelidHex": "#dc9b93",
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


export const ASSET_ID = 'c8_rnch_pink_snout_spotted_pig';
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 'warm_earth',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.084, 0.014, 0.084], max: [-0.07, 0.042, 0.126] }, center: [-0.077, 0.028, 0.105], facing: [-1, 0, 0], voxelSize: 0.014, pupilShape: 'Round', irisHex: '#422a22', eyelidHex: '#dc9b93', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.084, 0.014, 0.084], max: [0.098, 0.042, 0.126] }, center: [0.091, 0.028, 0.105], facing: [1, 0, 0], voxelSize: 0.014, pupilShape: 'Round', irisHex: '#422a22', eyelidHex: '#dc9b93', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['snout_root', 'mud_wallow', 'ear_flop']),
  strideHz: 1.75,
  sway: 0.055,
  lateral: 0.036,
  counter: 0.044,
  tailLag: 0.65,
  crestLag: 0.25,
  breathHz: 0.44,
  breath: 0.014,
  curiosity: 0.36,
  idle: 'forage',
  windup: 0.3,
  strike: 0.15,
  recovery: 0.38,
  availableActions: AVAILABLE_ACTIONS,
});

// Warm rosy-pink spotted ranch hog palette (never 0)
const PAL = Object.freeze({
  skinLight: 0xf1c2bb,
  skinRosy: 0xe8aea6,
  skinWarm: 0xdc9b93,
  bellyPink: 0xf4cfc8,
  snoutBright: 0xf2958d,
  snoutRim: 0xe28079,
  nostrilDark: 0x7c3836,
  spotDeep: 0x2a2323,
  spotCharcoal: 0x3a2f2e,
  spotEdge: 0x4d3f3c,
  earInner: 0xf2a8a0,
  hoofDark: 0x3b2f2a,
  hoofMid: 0x4e3e37,
  hoofCleft: 0x241c19,
  eyeDark: 0x1a1413,
  eyeGlint: 0xf8f5ef,
  throat: 0x471e26,
  palate: 0x944252,
  gum: 0x2e2420,
  tongue: 0xe37c8f,
});

// Organic irregular charcoal-brown saddle, shoulder, and rump spot centers
const CHARCOAL_SPOTS = Object.freeze([
  [-5, 29, -15, 7.2], // Left rump patch
  [6, 27, -10, 6.4],  // Right haunch patch
  [-4, 30, 3, 8.2],   // Broad saddle patch
  [7, 25, 7, 5.8],    // Right shoulder patch
  [-6, 28, 17, 4.8],  // Left neck/crest spot
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadePigHide(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Soft pale pink underside
  if (v < -0.35) return n > 0.4 ? PAL.bellyPink : PAL.skinLight;

  // Irregular charcoal-brown saddle & rump patches
  for (let i = 0; i < CHARCOAL_SPOTS.length; i++) {
    const [sx, sy, sz, r] = CHARCOAL_SPOTS[i];
    const dx = x - sx;
    const dy = (y - sy) * 0.85;
    const dz = z - sz;
    const wobble = Math.sin(x * 0.35 + z * 0.25) * 1.1;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + wobble;
    if (d <= r) {
      if (d > r - 1.1) return PAL.spotEdge;
      return n > 0.45 ? PAL.spotCharcoal : PAL.spotDeep;
    }
  }

  if (v > 0.55) return n > 0.5 ? PAL.skinRosy : PAL.skinWarm;
  return n > 0.65 ? PAL.skinLight : n > 0.25 ? PAL.skinRosy : PAL.skinWarm;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.95], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.72], ry: [-0.46, 0.46], rz: [-0.25, 0.25] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.52], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.3, 0.35], ry: [-0.25, 0.25], rz: [-0.24, 0.32] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.3, 0.35], ry: [-0.25, 0.25], rz: [-0.32, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.4], ry: [-0.48, 0.48], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.35, 0.35] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.38, 0.38] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.68, 0.65], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.82, 0.02], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.68, 0.65], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.82, 0.02], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.65, 0.7], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.02, 0.85], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.65, 0.7], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.02, 0.85], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.5, 0.5], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Ungulate motionFit: 4 grounded cloven-trotter 3-bone chains resting flush at y = 0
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

// Plump barrel-bodied ranch hog axial profile [z, centreY, rx, ry] (-24 to +37)
const PIG_PROFILE = axialProfile([
  [-24, 24.0, 5.2, 5.0],
  [-19, 25.0, 10.6, 10.0],
  [-10, 25.2, 12.2, 11.2],
  [2, 25.4, 12.6, 11.6],
  [13, 25.8, 11.4, 10.6],
  [19, 26.2, 9.6, 9.2],
  [24, 26.4, 8.8, 8.2],
  [29, 25.4, 7.2, 6.4],
  [34, 24.4, 5.2, 4.4],
  [37, 24.2, 4.4, 3.8],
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

  const mouth = oralSculpt(PIG_PROFILE, {
    hinge: [0, 21.2, 27],
    lip: () => 21.8,
    tip: 35,
    baleen: false,
    skin: (x, y, z) => (z >= 33 ? PAL.snoutRim : shadePigHide(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 27, tip: 34 },
    lodStep: 2,
  });

  const part = sculptor(rigHandle);

  const plugTorso = loftSocketPlug(PIG_PROFILE, -6, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(PIG_PROFILE, 15, -1, 0.34, 2);
  const plugHead = loftSocketPlug(PIG_PROFILE, 22, -1, 0.36, 2);

  // 1. PELVIS: Plump rounded porcine hindquarters with charcoal rump patches
  part('pelvis', 'root', [0, 25, -15], [-14, 13, -26], [14, 38, -4], ({ loft }) => {
    loft(PIG_PROFILE, -24, -6, (x, y, z, v) => shadePigHide(x, y, z, v));
  });

  // 2. TORSO: Broad barrel-chested ranch hog body with saddle spots
  part('torso', 'pelvis', [0, 25, -6], [-14, 12, -9], [14, 39, 17], ({ loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadePigHide(x, y, z, 0));
    loft(PIG_PROFILE, -6, 15, (x, y, z, v) => shadePigHide(x, y, z, v));
  });

  // 3. NECK_0: Thick muscular porcine neck
  part('neck_0', 'torso', [0, 26, 15], [-12, 15, 12], [12, 37, 24], ({ loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadePigHide(x, y, z, 0));
    loft(PIG_PROFILE, 15, 22, (x, y, z, v) => shadePigHide(x, y, z, v));
  });

  // 4. HEAD: Stout pig head, Option B Living Eyes, and iconic flat disc-shaped pink snout with dual nostrils
  {
    const lo = [-11, 18, 19];
    const hi = [11, 36, 41];
    const pivot = [0, 26, 22];
    rigHandle.bone('head', 'neck_0', pivot, [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1], [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]], (g) => {
      const point = (x, y, z, color, mat = 1) => {
        if (color != null && color !== 0) g.set(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2], color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2]);
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const col = typeof shade === 'function' ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy)) : shade;
              if (col != null) point(x, y, z, col, 1);
            }
          }
        }
      };
      plugHead.draw(loft, (x, y, z) => shadePigHide(x, y, z, 0));
      loft(PIG_PROFILE, 22, 37, (x, y, z, v, u, depth) => {
        if (z >= 27) {
          const oral = mouth.upper(x, y, z, v, u, depth);
          if (oral === null) return null;
          if (Math.abs(x) <= 3 && z <= 32 && (oral === PAL.throat || oral === PAL.palate || oral === PAL.gum)) return oral;
        }
        if (z >= 35) return PAL.snoutRim;
        return shadePigHide(x, y, z, v);
      });
      fillBox(point, -5, 21, 37, 5, 28, 39, (x, y, z) => {
        const dx = x / 4.8;
        const dy = (y - 24.5) / 3.6;
        if (dx * dx + dy * dy > 1.0) return null;
        if (z === 39) {
          if ((Math.abs(x) === 2) && (y === 24 || y === 25)) return PAL.nostrilDark;
          if (dx * dx + dy * dy > 0.72) return PAL.snoutRim;
          return PAL.snoutBright;
        }
        return PAL.snoutRim;
      });
      // Internal throat bulkhead (z=25..27) & vaulted palate roof strictly inside porcine skull (z=29..31)
      for (let z = 25; z <= 27; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 19; y <= 23; y++) {
            point(x, y, z, z === 27 ? mouth.meta.throat : PAL.skinShadow);
          }
        }
      }
      for (let z = 29; z <= 31; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const roofY = 22 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = 18; y < roofY; y++) clear(x, y, z);
          point(x, roofY, z, PAL.palate);
        }
      }
      for (let z = 32; z <= 34; z++) {
        clear(0, 21, z);
      }
      // Option B Living Eyes at exact original coordinates
      for (const s of [-1, 1]) {
        for (const dx of [6, 7, 8]) {
          for (let y = 27; y <= 30; y++) {
            for (let z = 28; z <= 30; z++) clear(s * dx, y, z);
          }
        }
        for (const dx of [5, 6]) {
          for (let y = 27; y <= 28; y++) {
            for (let z = 28; z <= 30; z++) {
              const col = (y === 28 && z === 30 && dx === 6) ? PAL.eyeGlint : (z === 29 ? PAL.eyeDark : 0x422a22);
              point(s * dx, y, z, col, 'eye_cornea');
            }
          }
        }
        for (const dx of [5, 6]) {
          for (let y = 29; y <= 30; y++) {
            for (let z = 28; z <= 30; z++) point(s * dx, y, z, PAL.skinWarm, 'eyelid_skin');
          }
        }
      }
    });
  }

  // 5. JAW: Articulated lower porcine jaw + recessed internal tongue trough (zero exterior pink bleed)
  {
    const lo = [-6, 17, 26];
    const hi = [6, 23, 36];
    const pivot = [0, 21.2, 27];
    rigHandle.bone('jaw', 'head', pivot, [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1], [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]], (g) => {
      const point = (x, y, z, color, mat = 1) => {
        if (color != null && color !== 0) g.set(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2], color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2]);
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const col = typeof shade === 'function' ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy)) : shade;
              if (col != null) point(x, y, z, col, 1);
            }
          }
        }
      };
      loft(PIG_PROFILE, 27, 35, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        if ((Math.abs(x) >= 3 || z >= 32) && (c === PAL.tongue || c === PAL.gum || c === PAL.palate)) return PAL.skinWarm;
        return c;
      });
      // Contoured internal tongue trough strictly inside porcine lower jaw (z=29..31, x=-2..2)
      for (let z = 29; z <= 31; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const floorY = 21 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = floorY + 1; y <= 23; y++) clear(x, y, z);
          point(x, floorY, z, PAL.tongue);
          for (let y = 17; y < floorY; y++) point(x, y, z, PAL.skinWarm);
        }
      }
      // Solid outer chin shell at z=32..35
      for (let z = 32; z <= 35; z++) {
        for (let x = -2; x <= 2; x++) {
          point(x, 19, z, PAL.skinWarm);
          point(x, 20, z, PAL.skinWarm);
        }
      }
    });
  }

  // 6 & 7. EAR_L / EAR_R: Broad forward-drooping ranch hog ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -13 : 4;
    const hiX = s < 0 ? -4 : 13;
    part(`ear_${side}`, 'head', [s * 6, 32, 24], [loX, 26, 22], [hiX, 36, 34], ({ point }) => {
      // Triangular leaf ear angling up from crown then drooping forward-outward over the brow
      for (let step = 0; step <= 9; step++) {
        const t = step / 9;
        const cx = s * (6.2 + Math.sin(t * Math.PI * 0.75) * 4.2);
        const cy = 32.5 + Math.sin(t * Math.PI * 0.5) * 1.4 - t * t * 5.2;
        const cz = 24 + t * 8.5;
        const halfW = Math.max(1.2, (1.0 - t * 0.65) * 2.8);
        const x0 = Math.round(cx - halfW);
        const x1 = Math.round(cx + halfW);
        const y0 = Math.round(cy - 1);
        const y1 = Math.round(cy + 1);
        const z0 = Math.round(cz - 1);
        const z1 = Math.round(cz + 1);
        for (let z = z0; z <= z1; z++) {
          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              // Left ear carries a charcoal-brown tip spot for asymmetric ranch charm
              if (y === y0) {
                point(x, y, z, PAL.earInner);
              } else if (s < 0 && step >= 4) {
                point(x, y, z, PAL.spotCharcoal);
              } else {
                point(x, y, z, PAL.skinRosy);
              }
            }
          }
        }
      }
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Curled corkscrew pig tail!
  part('tail_0', 'pelvis', [0, 26, -24], [-4, 23, -29], [5, 31, -22], ({ rod }) => {
    rod(
      [
        [0, 26, -24, 1.8],
        [2, 27.5, -26.5, 1.5],
        [3, 29.5, -27.5, 1.4],
      ],
      PAL.skinRosy
    );
  });

  part('tail_1', 'tail_0', [3, 29.5, -27.5], [-4, 27, -31], [5, 33, -26], ({ rod }) => {
    rod(
      [
        [3, 29.5, -27.5, 1.4],
        [0, 31.5, -29, 1.3],
        [-2.5, 29.5, -29.5, 1.2],
      ],
      PAL.skinLight
    );
  });

  part('tail_2', 'tail_1', [-2.5, 29.5, -29.5], [-4, 26, -32], [3, 31, -28], ({ rod }) => {
    rod(
      [
        [-2.5, 29.5, -29.5, 1.2],
        [-1, 27.5, -30, 1.1],
        [1, 28, -30.5, 0.9],
      ],
      PAL.snoutBright
    );
  });

  // 11..22. FOUR STURDY 3-SEGMENT LEGS WITH DARK CLOVEN TROTTERS STRICTLY FLUSH AT Y = 0
  const legSpecs = [
    { id: 'FL', sx: -7, hipZ: 11, kneeZ: 10, ankleZ: 11, isRear: false },
    { id: 'FR', sx: 7, hipZ: 11, kneeZ: 10, ankleZ: 11, isRear: false },
    { id: 'BL', sx: -7, hipZ: -15, kneeZ: -18, ankleZ: -16, isRear: true },
    { id: 'BR', sx: 7, hipZ: -15, kneeZ: -18, ankleZ: -16, isRear: true },
  ];

  for (const { id, sx, hipZ, kneeZ, ankleZ, isRear } of legSpecs) {
    const uLo = [sx - 5, 9, Math.min(hipZ, kneeZ) - 5];
    const uHi = [sx + 5, 23, Math.max(hipZ, kneeZ) + 5];
    part(`leg_${id}_upper`, isRear ? 'pelvis' : 'torso', [sx, 20, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [sx, 20, hipZ, isRear ? 4.2 : 3.6],
          [sx, 15.5, Math.round((hipZ + kneeZ) * 0.5), 3.2],
          [sx, 11, kneeZ, 2.5],
        ],
        (x, y, z) => shadePigHide(x, y, z, 0)
      );
    });

    const lLo = [sx - 4, 3, Math.min(kneeZ, ankleZ) - 4];
    const lHi = [sx + 4, 13, Math.max(kneeZ, ankleZ) + 4];
    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 11, kneeZ], lLo, lHi, ({ rod }) => {
      rod(
        [
          [sx, 11, kneeZ, 2.4],
          [sx, 7.5, Math.round((kneeZ + ankleZ) * 0.5), 2.1],
          [sx, 4, ankleZ, 2.0],
        ],
        PAL.skinWarm
      );
    });

    const pLo = [sx - 4, 0, ankleZ - 3];
    const pHi = [sx + 4, 6, ankleZ + 5];
    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 4, ankleZ], pLo, pHi, ({ point, rod }) => {
      rod(
        [
          [sx, 4, ankleZ, 2.0],
          [sx, 2.5, ankleZ + 0.5, 2.1],
        ],
        PAL.skinWarm
      );
      // Sturdy dark cloven pig trotters resting strictly flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, sx - 2, 0, ankleZ - 1, sx + 2, 2, ankleZ + 3, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === ankleZ - 1 || z === ankleZ + 3)) return null;
        // Visible front cloven hoof cleft
        if (x === sx && z === ankleZ + 3) return y === 0 ? PAL.hoofCleft : null;
        if (y === 0) return PAL.hoofDark;
        return PAL.hoofMid;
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
  name: '粉鼻黑花猪',
  nameEn: 'Pink-Snout Spotted Pig',
  lore: '偏好熟芜菁拌米糠，吃饱后爱在阴凉泥坪打滚降温，育肥周期稳定且性格憨厚温顺。',
  category: 'fauna',
  domain: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'ranch_livestock', 'spotted_pig', 'ungulate']),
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
