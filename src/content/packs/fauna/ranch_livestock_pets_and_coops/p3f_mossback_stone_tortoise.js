/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_mossback_stone_tortoise.js
 * Session 5 Phase 3 (Wave P3F11 / Seat neon03) standalone Creature V3.2 module:
 * `c8_rnch_mossback_stone_tortoise` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Sculpted Mossback Stone Tortoise (`青苔背石龟`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` domed weathered stone
 *   carapace with faceted hexagonal scute grooves, lush emerald moss cushions,
 *   tiny river-pebble accents, and a flat cream plastron.
 * - Wrinkled sage-olive neck and tortoise head with `oralSculpt` hooked beak
 *   and articulated jaw (`oral: mouth.meta`).
 * - Four stubby columnar clawed legs grounded flush at y = 0 and short tail,
 *   wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT`.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "chelonian_turtle",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0085,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4d5c48",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e6c656",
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
        -0.03405,
        0.0085,
        0.0425
      ],
      "max": [
        -0.02555,
        0.0255,
        0.068
      ]
    },
    "center": [
      -0.0298,
      0.017,
      0.05525
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": "#e6c656",
    "eyelidHex": "#6b6e52",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6c656",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03395,
        0.0085,
        0.0425
      ],
      "max": [
        0.04245,
        0.0255,
        0.068
      ]
    },
    "center": [
      0.0382,
      0.017,
      0.05525
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": "#e6c656",
    "eyelidHex": "#6b6e52",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6c656",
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


export const ASSET_ID = 'c8_rnch_mossback_stone_tortoise';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0085;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_bite',
  'attack_stomp',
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
  moodTint: 'calm_olive',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.03405, 0.0085, 0.0425], max: [-0.02555, 0.0255, 0.068] }, center: [-0.0298, 0.017, 0.05525], facing: [-1, 0, 0], voxelSize: 0.0085, pupilShape: 'Round', irisHex: '#4d4628', eyelidHex: '#6b6e52', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.03395, 0.0085, 0.0425], max: [0.04245, 0.0255, 0.068] }, center: [0.0382, 0.017, 0.05525], facing: [1, 0, 0], voxelSize: 0.0085, pupilShape: 'Round', irisHex: '#4d4628', eyelidHex: '#6b6e52', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['sun_bask', 'shell_tuck', 'slow_munch']),
  idle: 'graze',
  strideHz: 0.95,
  breathHz: 0.36,
  breath: 0.010,
  sway: 0.024,
  lateral: 0.014,
  counter: 0.018,
  tailLag: 0.28,
  crestLag: 0.16,
  curiosity: 0.18,
  windup: 0.40,
  strike: 0.22,
  recovery: 0.46,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 11 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'shell_crown',
      bone: 'torso',
      at: Object.freeze([0, 18 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const TORTOISE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.56], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.58], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [-0.06, 0.06], rz: [-0.04, 0.04] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.32], ry: [-0.38, 0.38], rz: [-0.26, 0.26] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.52], ry: [-0.22, 0.22], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.02, 0.72], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_FL_foot: jointLimits('leg_FL_foot', false, { rx: [-0.35, 0.35], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.52], ry: [-0.22, 0.22], rz: [-0.2, 0.2] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.02, 0.72], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_FR_foot: jointLimits('leg_FR_foot', false, { rx: [-0.35, 0.35], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.52], ry: [-0.22, 0.22], rz: [-0.2, 0.2] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.02, 0.72], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_BL_foot: jointLimits('leg_BL_foot', false, { rx: [-0.35, 0.35], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.52], ry: [-0.22, 0.22], rz: [-0.2, 0.2] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.02, 0.72], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_BR_foot: jointLimits('leg_BR_foot', false, { rx: [-0.35, 0.35], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
});

const PAL = Object.freeze({
  shellStone: 0x5a5850,
  shellDark: 0x3e3d37,
  shellRim: 0x7d7668,
  shellGroove: 0x2c2b26,
  plastronCream: 0xe3d8be,
  plastronShade: 0xc2b599,
  mossGreen: 0x4d7d38,
  mossBright: 0x78a84c,
  mossDeep: 0x315423,
  pebbleLight: 0x9c988c,
  pebbleDark: 0x6b675f,
  skinOlive: 0x6b6e52,
  skinLight: 0x878a6a,
  skinWrinkle: 0x4b4f3a,
  beakHorn: 0x9c9178,
  clawHorn: 0xb8ab91,
  eyeDark: 0x171814,
  eyeGlint: 0xf7f5e8,
  gum: 0x2e2420,
  palate: 0x82474a,
  tongue: 0xd68588,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous high-domed tortoise shell profile (z = -24..24)
const SHELL_PROFILE = axialProfile([
  [-24, 12.0, 5.2, 4.5],
  [-20, 14.5, 13.0, 8.2],
  [-13, 17.5, 17.6, 11.4],
  [-5, 19.2, 19.2, 13.0],
  [5, 19.2, 19.2, 13.0],
  [13, 17.5, 17.4, 11.2],
  [20, 14.5, 12.6, 8.0],
  [24, 12.0, 5.0, 4.5],
]);

// Continuous wrinkled neck & hooked-beak head profile (z = 19..42)
const HEAD_PROFILE = axialProfile([
  [19, 12.8, 4.4, 4.0],
  [25, 13.8, 4.2, 4.0],
  [30, 15.2, 4.8, 4.6],
  [35, 15.6, 5.2, 4.8],
  [39, 14.8, 4.0, 3.8],
  [42, 14.0, 2.4, 2.5],
]);

function shellShade(x, y, z, v = 0) {
  const n = hash3(x + 7, y + 17, z + 31);
  // Flat cream-ivory ventral plastron
  if (v < -0.52) {
    const seam = Math.abs(x) <= 1 || Math.abs(z) % 8 === 0;
    return seam ? PAL.plastronShade : PAL.plastronCream;
  }
  // Flared lighter stone marginal rim skirting the lower shell edge
  if (v < -0.18) {
    return n > 0.55 ? PAL.shellRim : PAL.shellStone;
  }
  // Faceted hexagonal scute grooves on weathered stone dome
  const hx = x * 0.14;
  const hz = z * 0.14;
  const hexWave = Math.abs(Math.sin(hx * Math.PI) * Math.sin(hz * Math.PI + (Math.floor(hx) % 2) * 1.57));
  if (hexWave < 0.12 && v > -0.1) {
    return PAL.shellGroove;
  }
  // Lush emerald moss patches clinging to the upper shell crown
  const mossNoise = Math.sin(x * 0.24 + 0.8) * Math.cos(z * 0.22 - 0.5) + (n - 0.5) * 0.35;
  if (v > 0.42 && mossNoise > 0.22) {
    return mossNoise > 0.62 ? PAL.mossBright : n > 0.45 ? PAL.mossGreen : PAL.mossDeep;
  }
  return n > 0.72 ? PAL.shellRim : n < 0.25 ? PAL.shellDark : PAL.shellStone;
}

function skinShade(x, y, z, v = 0) {
  const n = hash3(x + 3, y + 11, z + 23);
  // Wrinkled annular neck folds
  if (z >= 20 && z <= 30 && Math.abs(z) % 3 === 0) {
    return PAL.skinWrinkle;
  }
  if (z >= 39) return PAL.beakHorn;
  if (v > 0.55) return n > 0.55 ? PAL.skinLight : PAL.skinOlive;
  return n < 0.28 ? PAL.skinWrinkle : PAL.skinOlive;
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const col = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

function buildMossbackStoneTortoiseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Hooked herbivore tortoise beak & articulated jaw via oralSculpt
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 13.8, 34],
    lip: (z) => 14.0 - 0.12 * (z - 34),
    tip: 41,
    skin: (x, y, z, ny) => skinShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plug between neck_0 and head
  const plugHead = loftSocketPlug(HEAD_PROFILE, 30, 1, 0.36, 2);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 34, tip: 41 },
    limits: TORTOISE_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.36;
        else if (n.name === 'head') n.rotation.x += 0.28 + 0.06 * Math.sin(2.8 * t);
      }
    },
  });

  const _i6w14TortoiseLut = new Map([
    [PAL.shellStone, 'scale'],
    [PAL.shellDark, 'scale'],
    [PAL.shellRim, 'scale'],
    [PAL.shellGroove, 'scale'],
    [PAL.plastronCream, 'scale'],
    [PAL.plastronShade, 'scale'],
    [PAL.mossGreen, 'foliage'],
    [PAL.mossBright, 'foliage'],
    [PAL.mossDeep, 'foliage'],
    [PAL.pebbleLight, 'stone'],
    [PAL.pebbleDark, 'stone'],
    [PAL.skinOlive, 'scale'],
    [PAL.skinLight, 'scale'],
    [PAL.skinWrinkle, 'scale'],
    [PAL.beakHorn, 'plaster'],
    [PAL.clawHorn, 'plaster'],
    [PAL.gum, 'skin_living'],
    [PAL.palate, 'skin_living'],
    [PAL.tongue, 'skin_living'],
  ]);
  _w14WrapBones(
    kernel,
    () => 'scale',
    (_n, _r, _g, _b, p, rgb) => _i6w14TortoiseLut.get(rgb) || p,
  );

  const part = sculptor(kernel);

  // 1. TORSO: Domed weathered stone carapace, emerald moss cushions, pebble accents & cream plastron
  part('torso', 'root', [0, 15, 0], [-21, 5, -26], [21, 37, 26], (draw) => {
    draw.loft(SHELL_PROFILE, -24, 24, shellShade);

    // Raised velvety moss cushions growing along the upper stone carapace crown
    for (const [mx, mz, r] of [[-6, 4, 4.2], [7, -5, 4.6], [-2, -10, 3.6], [4, 9, 3.4]]) {
      const [cy, , ry] = SHELL_PROFILE(mz);
      const topY = Math.round(cy + ry * Math.sqrt(Math.max(0.1, 1 - (mx / 19) ** 2)));
      draw.rod([[mx - 1.5, topY, mz, r * 0.65], [mx + 1.5, topY + 1.2, mz + 1.0, r * 0.55]], (x, y, z) => (
        hash3(x, y, z) > 0.52 ? PAL.mossBright : PAL.mossGreen
      ));
    }

    // Tiny smooth river pebbles nestled on the mossy stone shell crown
    for (const [px, py, pz] of [[-5, 31, 5], [6, 30, -4], [0, 32, -2]]) {
      draw.rod([[px, py, pz, 1.5], [px + 1, py + 0.6, pz, 1.2]], (x, y) => (
        y > py ? PAL.pebbleLight : PAL.pebbleDark
      ));
    }
  });

  // 2. NECK_0 (wrinkled sage-olive tortoise neck extending from shell opening)
  part('neck_0', 'torso', [0, 13, 21], [-6, 8, 14], [6, 20, 36], (draw) => {
    draw.loft(HEAD_PROFILE, 19, 30, skinShade, { capStart: true, capEnd: true });
  });

  // 3. HEAD (wrinkled olive tortoise head, hooked horn beak, Option B Living Eyes, oralSculpt upper jaw)
  {
    const lo = [-7, 10, 28];
    const hi = [7, 22, 44];
    const pivot = [0, 15, 30];
    kernel.bone('head', 'neck_0', pivot, [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1], [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]], (g) => {
      const point = (x, y, z, color, mat = 1) => {
        if (color != null && color !== 0) g.set(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2], color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2]);
      };
      const rod = (nodes, color, mat = 1) => {
        g.sculptTaperedSpine(nodes.map(([x, y, z, r]) => ({ x: x - lo[0], y: y - lo[1], z: z - lo[2], r })), { color, material: mat, stepsPerSeg: 44 });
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
      const draw = { point, rod, loft, clear };
      plugHead.draw(draw.loft, PAL.skinOlive);
      draw.loft(HEAD_PROFILE, 30, 42, (x, y, z, v, u, depth) => {
        const c = mouth.upper(x, y, z, v, u, depth);
        if (c == null) return null;
        if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
          return skinShade(x, y, z, v);
        }
        return c;
      });
      mouth.dentition(draw, true);
      draw.rod([[0, 16.0, 41.0, 1.1], [0, 15.6, 42.2, 0.9]], PAL.beakHorn);
      // Option B Living Eyes at exact original coordinates
      for (const s of [-1, 1]) {
        for (const dx of [4, 5, 6]) {
          for (let y = 16; y <= 19; y++) {
            for (let z = 35; z <= 37; z++) clear(s * dx, y, z);
          }
        }
        for (const dx of [3, 4]) {
          for (let y = 16; y <= 17; y++) {
            for (let z = 35; z <= 37; z++) {
              const col = (y === 17 && z === 37 && dx === 4) ? PAL.eyeGlint : (z === 36 ? PAL.eyeDark : 0x4d4628);
              point(s * dx, y, z, col, 'eye_cornea');
            }
          }
        }
        for (const dx of [3, 4]) {
          for (let y = 18; y <= 19; y++) {
            for (let z = 35; z <= 37; z++) point(s * dx, y, z, 0x6b6e52, 'eyelid_skin');
          }
        }
      }
      // Interior-only sealed throat bulkhead (z = 32..33) + enclosed vaulted palate cavity (z = 36..38)
      for (let z = 32; z <= 33; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 12; y <= 16; y++) point(x, y, z, mouth.meta.throat);
          point(x, 11, z, PAL.skinWrinkle);
        }
        for (const s of [-1, 1]) {
          for (let y = 12; y <= 16; y++) point(s * 3, y, z, PAL.skinOlive);
        }
      }
      for (let z = 36; z <= 38; z++) {
        for (let y = 10; y < 18; y++) clear(0, y, z);
        point(0, 18, z, PAL.palate);
        point(0, 19, z, skinShade(0, 19, z, 0.7));
        for (const s of [-1, 1]) {
          for (let y = 10; y < 16; y++) clear(s, y, z);
          for (let y = 16; y <= 18; y++) point(s, y, z, skinShade(s, y, z, 0.2));
          for (let y = 10; y < 15; y++) clear(s * 2, y, z);
          for (let y = 15; y <= 18; y++) point(s * 2, y, z, skinShade(s * 2, y, z, 0.0));
        }
      }
      point(0, 18, 39, skinShade(0, 18, 39, 0.7));
      for (let z = 39; z <= 43; z++) {
        for (let x = -1; x <= 1; x++) {
          for (let y = 12; y <= 14; y++) clear(x, y, z);
        }
      }
    });
  }

  // 4. JAW (articulated lower tortoise beak carved by oralSculpt)
  part('jaw', 'head', [0, 14, 32], [-5, 9, 32], [5, 16, 42], (draw) => {
    const troughAt = (x) => (Math.abs(x) === 2 ? 14 : 12);
    for (let z = 32; z <= 34; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 13; y <= 15; y++) draw.point(x, y, z, PAL.skinOlive);
      }
    }
    draw.loft(HEAD_PROFILE, 32, 41, (x, y, z, v, u, depth) => {
      if (z >= 36 && z <= 38 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return skinShade(x, y, z, v);
      return c;
    });
    for (let z = 36; z <= 38; z++) {
      draw.point(0, 11, z, PAL.skinWrinkle);
      draw.point(0, 12, z, PAL.tongue);
      for (const s of [-1, 1]) {
        draw.point(s, 11, z, PAL.skinWrinkle);
        draw.point(s, 12, z, PAL.skinOlive);
        for (let y = 11; y <= 14; y++) draw.point(s * 2, y, z, PAL.skinOlive);
      }
    }
    for (let z = 39; z <= 41; z++) {
      draw.point(0, 12, z, PAL.beakHorn);
      draw.point(0, 13, z, PAL.beakHorn);
    }
  });

  // 5. SHORT STUBBY TAIL (`tail_0`)
  part('tail_0', 'torso', [0, 11, -23], [-4, 7, -32], [4, 15, -21], (draw) => {
    draw.rod([[0, 11.2, -23.0, 2.8], [0, 9.6, -27.5, 2.0], [0, 8.6, -30.8, 1.1]], PAL.skinOlive);
  });

  // 6. FOUR STUBBY COLUMNAR CLAWED LEGS GROUNDED FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 13;
      const lz = front ? 13 : -13;

      part(`leg_${tag}_upper`, 'torso', [lx, 10, lz], [s > 0 ? lx - 10 : lx - 6, 4, lz - 6], [s < 0 ? lx + 10 : lx + 6, 18, lz + 6], (draw) => {
        draw.rod(
          [
            [lx - s * 5.0, 14.0, lz - Math.sign(lz) * 2.0, 4.6],
            [lx - s * 1.5, 11.2, lz, 4.0],
            [lx + s * 1.0, 6.2, lz + (front ? 1.0 : -0.5), 3.6],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.65 ? PAL.skinWrinkle : PAL.skinOlive),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx + s * 1.0, 6, lz], [lx - 5, 2, lz - 5], [lx + 6, 9, lz + 6], (draw) => {
        draw.rod(
          [
            [lx + s * 1.0, 6.4, lz + (front ? 1.0 : -0.5), 3.4],
            [lx + s * 1.2, 2.4, lz + (front ? 1.5 : 0.0), 3.3],
          ],
          PAL.skinOlive,
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx + s * 1.2, 2, lz + (front ? 1 : 0)], [lx - 4, 0, lz - 4], [lx + 7, 4, lz + 7], (draw) => {
        const fx = lx + s * 1.2;
        const fz = lz + (front ? 1.5 : 0.0);
        // Columnar elephantine tortoise foot pad flush at y = 0
        fillBox(draw, fx - 3, 0, fz - 2, fx + 3, 2, fz + 2, PAL.skinWrinkle);
        // 3 broad blunt horn claws along front edge at y = 0..1
        for (const toe of [-2, 0, 2]) {
          fillBox(draw, fx + toe, 0, fz + 3, fx + toe, 1, fz + 4, PAL.clawHorn);
        }
      });
    }
  }

  const handle = kernel.complete();
  handle.motionFit = ctx.motionFit ?? MOTION_FIT;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildMossbackStoneTortoiseRig(ASSET_ID, ctx);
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

const TORTOISE_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '青苔背石龟',
  nameEn: 'Mossback Pond Tortoise',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildMossbackStoneTortoiseRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '青苔背石龟',
  nameEn: 'Mossback Pond Tortoise',
  lore: '背甲覆着细密绒苔，最爱嚼食熟南瓜片与水芹，性情沉稳长寿，常趴在菜畦石板边晒背。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'neutral_mistfen_apothecary_coven',
  tags: Object.freeze(['pet', 'companion', 'ranch', 'tortoise', 'moss', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 48,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'foliage', 'stone', 'plaster', 'skin_living']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'mossback_stone_tortoise',
    animateStates: AVAILABLE_ACTIONS,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: TORTOISE_ARCHETYPE_INSTANCE,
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
