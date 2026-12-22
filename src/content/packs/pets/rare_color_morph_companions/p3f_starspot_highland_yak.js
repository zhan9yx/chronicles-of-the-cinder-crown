/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_starspot_highland_yak.js
 * Session 5 Phase 3 (Wave P3F25 / Seat neon03) standalone Creature V3.2 module:
 * `c9_pet_starspot_highland_yak` (pack_c9_rare_color_morph_companions).
 *
 * Sculpted Starspot Highland Yak (`星斑高地牛`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` burly highland yak
 *   mount with deep indigo-charcoal-brown long shaggy coat, prominent arched
 *   shoulder hump, and hanging fur skirt speckled with silver-white starspots.
 * - Sweeping outward-and-upward crescent ivory horns (`horn_L`, `horn_R`),
 *   broad shaggy bovine head with `oralSculpt` articulated jaw/tongue
 *   (`oral: mouth.meta`), furry ears, and swaying forged brass throat bell
 *   (`neck_bell`, Skill 13 `metallic_forged` channel).
 * - Woven multicolor geometric highland saddle blanket, sturdy leather saddle,
 *   and twin leather saddlebags (`saddle_pack`).
 * - Four stout shaggy legs with broad cloven hooves grounded flush at y = 0,
 *   wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT`
 *   (`preset: 'heavy'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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
        -0.132,
        0,
        0.088
      ],
      "max": [
        -0.11,
        0.044,
        0.132
      ]
    },
    "center": [
      -0.121,
      0.022,
      0.11
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#3b2c24",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.132,
        0,
        0.088
      ],
      "max": [
        0.154,
        0.044,
        0.132
      ]
    },
    "center": [
      0.143,
      0.022,
      0.11
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#3b2c24",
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


export const ASSET_ID = 'c9_pet_starspot_highland_yak';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.022;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: false, nightGlow: 0.14, moodTint: Object.freeze([0.32, 0.24, 0.18]) });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.132, 0, 0.088], max: [-0.11, 0.044, 0.132] }, center: [-0.121, 0.022, 0.11], facing: [-1, 0, 0], voxelSize: 0.022, pupilShape: 'HorizontalRect', irisHex: '#141218', eyelidHex: '#3b2c24', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.132, 0, 0.088], max: [0.154, 0.044, 0.132] }, center: [0.143, 0.022, 0.11], facing: [1, 0, 0], voxelSize: 0.022, pupilShape: 'HorizontalRect', irisHex: '#141218', eyelidHex: '#3b2c24', nocturnal: false },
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
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'graze',
  hearing: 'deer',
  strideHz: 1.45,
  breathHz: 0.50,
  breath: 0.018,
  sway: 0.032,
  lateral: 0.022,
  counter: 0.020,
  tailLag: 0.42,
  crestLag: 0.20,
  curiosity: 0.30,
  windup: 0.28,
  strike: 0.18,
  recovery: 0.34,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -6.0 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -6.0 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -6.0 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -6.0 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -4.5 * VOXEL_SIZE, 11.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'saddle',
      bone: 'torso',
      at: Object.freeze([0, 13.0 * VOXEL_SIZE, -4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_1',
      at: Object.freeze([0, -10.0 * VOXEL_SIZE, -3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const YAK_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.20], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck', true, { rx: [-0.38, 0.68], ry: [-0.38, 0.38], rz: [-0.22, 0.22] }),
  head: jointLimits('head', true, { rx: [-0.34, 0.54], ry: [-0.36, 0.36], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.40], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear', true, { rx: [-0.22, 0.22], ry: [-0.20, 0.20], rz: [-0.22, 0.16] }),
  ear_R: jointLimits('ear', true, { rx: [-0.22, 0.22], ry: [-0.20, 0.20], rz: [-0.16, 0.22] }),
  tail_0: jointLimits('tail', true, { rx: [-0.40, 0.48], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
  tail_1: jointLimits('tail', true, { rx: [-0.36, 0.42], ry: [-0.44, 0.44], rz: [-0.26, 0.26] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.62, 0.64], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.62, 0.64], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.64, 0.60], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.64, 0.60], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.80], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.80], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.78, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.78, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.38, 0.38], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.38, 0.38], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.38, 0.38], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.38, 0.38], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const PAL = Object.freeze({
  coatIndigo: 0x262430,
  coatDark: 0x1a1822,
  coatBrown: 0x3a2e2c,
  coatWarm: 0x4c3c36,
  starBright: 0xf1f5fa,
  starSilver: 0xd0d9e8,
  hornIvory: 0xf0e7d0,
  hornShade: 0xd4c6a8,
  hornTip: 0x2d3038,
  blanketRed: 0xb8382c,
  blanketGold: 0xe2a832,
  blanketTeal: 0x267373,
  blanketCream: 0xf3ead4,
  leatherMain: 0x5c3822,
  leatherDark: 0x3e2415,
  brassBell: 0xe0aa3e,
  brassBright: 0xf2c85c,
  muzzleSlate: 0x34323b,
  hoofDark: 0x202229,
  hoofRim: 0x3c404d,
  eyeDark: 0x141218,
  eyeGlint: 0xffffff,
  gum: 0x2e2420,
  palate: 0xab6064,
  tongue: 0xde8e93,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function yakCoatShade(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  // Crisp silver-white starspot constellations scattered across flanks & shaggy skirt
  const starCell = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
  if (starCell > 0.90 && ny < 0.55) {
    return n > 0.5 ? PAL.starBright : PAL.starSilver;
  }
  if (ny < -0.40) return PAL.coatDark;
  if (n > 0.72) return PAL.coatWarm;
  if (n > 0.42) return PAL.coatBrown;
  return n < 0.22 ? PAL.coatDark : PAL.coatIndigo;
}

function yakHeadShade(x, y, z, ny) {
  if (z >= 40) return PAL.muzzleSlate;
  // Occasional silver star-fleck on forehead
  if (z >= 30 && z <= 34 && Math.abs(x) <= 1.5 && ny > 0.55) {
    return PAL.starBright;
  }
  return yakCoatShade(x, y, z, ny);
}

// Sculpted continuous anatomical profiles (VOXEL_SIZE = 0.022m; burly arched-hump highland yak)
const BODY_PROFILE = axialProfile([
  [-30, 42, 4.2, 4.2],
  [-26, 44, 11.2, 10.6],
  [-16, 45, 13.0, 11.8],
  [-3, 45, 12.6, 11.8],
  [9, 49, 13.6, 13.8],
  [18, 48, 12.8, 13.2],
  [26, 44, 7.6, 8.8],
]);

const NECK_PROFILE = axialProfile([
  [21, 44, 8.2, 9.0],
  [26, 44, 7.4, 8.2],
  [31, 45, 6.4, 7.0],
]);

const HEAD_PROFILE = axialProfile([
  [28, 45, 6.0, 6.2],
  [32, 44, 7.2, 7.0],
  [37, 41, 5.8, 5.6],
  [41, 38, 4.6, 4.4],
  [44, 37, 3.6, 3.4],
]);

const HEAD_PLUG = loftSocketPlug(HEAD_PROFILE, 30, 1, 0.36, 2);

const mouth = oralSculpt(HEAD_PROFILE, {
  hinge: [0, 38.5, 35],
  lip: (z) => 38.8 - (z - 35) * 0.28,
  tip: 43.8,
  skin: yakHeadShade,
  gum: PAL.gum,
  palate: PAL.palate,
  tongue: PAL.tongue,
});

function fillBox(draw, x0, y0, z0, x1, y1, z1, col) {
  const ix0 = Math.round(x0);
  const iy0 = Math.round(y0);
  const iz0 = Math.round(z0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const iz1 = Math.round(z1);
  for (let x = ix0; x <= ix1; x++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        draw.point(x, y, z, col);
      }
    }
  }
}

function applyMaterialChannel(node, channelKey) {
  if (!node || !Array.isArray(node.buffers)) return;
  for (const buf of node.buffers) {
    buf.materialKey = channelKey;
  }
}

export function buildStarspotHighlandYakRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 36, tip: 42 },
    limits: YAK_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (n.name === 'neck_bell') {
        const amp = clip === 'run' || clip === 'attack_charge' ? 0.32 : clip === 'walk' ? 0.18 : 0.06;
        n.rotation.z = Math.sin(t * 5.2) * amp;
      } else if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.48 + Math.sin(t * 2.0) * 0.04;
        else if (n.name === 'head') n.rotation.x += 0.30 + Math.cos(t * 3.0) * 0.04;
      } else if (clip === 'attack_charge' || clip === 'special') {
        if (n.name === 'neck_0') n.rotation.x += 0.28;
        else if (n.name === 'head') n.rotation.x += 0.24;
      } else if (clip === 'roar') {
        if (n.name === 'neck_0') n.rotation.x -= 0.18;
        else if (n.name === 'head') n.rotation.x -= 0.16;
      }
    },
  });

  const part = sculptor(kernel);

  // 1. TORSO: Burly arched-hump yak body + shaggy hanging starspot fur skirt
  part('torso', 'root', [0, 44, 0], [-16, 22, -32], [16, 65, 28], (draw) => {
    draw.loft(BODY_PROFILE, -30, 26, yakCoatShade);

    // Shaggy long hanging belly/flank skirt curtain speckled with silver starspots
    for (let z = -23; z <= 21; z++) {
      const [cy, rx] = BODY_PROFILE(z);
      const skirtBottom = 25 + Math.round(Math.sin(z * 0.6) * 1.5);
      for (const s of [-1, 1]) {
        const sx = Math.round(s * (rx - 0.5));
        for (let y = skirtBottom; y <= Math.round(cy - 4); y++) {
          const isStar = hash3(sx, y, z) > 0.88;
          const col = isStar ? PAL.starBright : (y <= skirtBottom + 2 ? PAL.coatDark : PAL.coatIndigo);
          draw.point(sx, y, z, col);
          draw.point(sx - s, y, z, PAL.coatBrown);
        }
      }
    }
  });

  // 2. SADDLE_PACK: Woven multicolor highland blanket, leather saddle & twin saddlebags
  part('saddle_pack', 'torso', [0, 56, -4], [-16, 36, -17], [16, 64, 9], (draw) => {
    // Colorful geometric woven highland saddle blanket draped over waist back
    for (let z = -15; z <= 6; z++) {
      const [cy, rx, ry] = BODY_PROFILE(z);
      for (let x = -Math.ceil(rx + 1); x <= Math.ceil(rx + 1); x++) {
        const ax = Math.abs(x);
        if (ax > rx + 0.9) continue;
        const topY = Math.round(cy + ry * Math.sqrt(Math.max(0, 1 - Math.min(1, (ax / (rx + 0.9)) ** 2))));
        const stripe = Math.abs(z) % 4;
        const weaveCol =
          z === -15 || z === 6
            ? PAL.blanketGold
            : stripe === 0
              ? PAL.blanketRed
              : stripe === 1
                ? PAL.blanketCream
                : stripe === 2
                  ? PAL.blanketTeal
                  : PAL.blanketGold;
        draw.point(x, topY, z, weaveCol);
        if (ax >= Math.floor(rx - 0.4)) {
          for (let dy = 1; dy <= 6; dy++) {
            const dropCol = dy === 6 ? PAL.blanketGold : dy === 5 ? PAL.blanketCream : weaveCol;
            draw.point(x, topY - dy, z, dropCol);
          }
        }
      }
    }

    // Sturdy dark-leather riding saddle seat, raised pommel & cantle
    fillBox(draw, -7, 57, -12, 7, 58, 3, PAL.leatherMain);
    fillBox(draw, -6, 59, -14, 6, 61, -12, PAL.leatherDark);
    fillBox(draw, -6, 59, 2, 6, 61, 4, PAL.leatherDark);
    fillBox(draw, -5, 62, -14, 5, 62, -13, PAL.brassBell);
    fillBox(draw, -5, 62, 3, 5, 62, 4, PAL.brassBell);

    // Twin bulging leather saddlebags strapped to both flanks
    for (const s of [-1, 1]) {
      const bx0 = s < 0 ? -15 : 13;
      const bx1 = s < 0 ? -13 : 15;
      fillBox(draw, bx0, 40, -13, bx1, 49, -5, PAL.leatherMain);
      fillBox(draw, bx0, 48, -13, bx1, 50, -5, PAL.leatherDark);
      draw.point(s * 15, 47, -9, PAL.brassBright);
      draw.point(s * 15, 46, -9, PAL.brassBell);
    }
  });

  // 3. NECK_0: Thick shaggy yak neck & throat dewlap
  part('neck_0', 'torso', [0, 44, 22], [-10, 30, 19], [10, 56, 33], (draw) => {
    draw.loft(NECK_PROFILE, 21, 31, yakCoatShade);
    // Shaggy hanging dewlap beard beneath throat
    for (let z = 23; z <= 30; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = 32; y <= 37; y++) {
          draw.point(x, y, z, (hash3(x, y, z) > 0.88) ? PAL.starSilver : PAL.coatDark);
        }
      }
    }
  });

  // 4. NECK_BELL: Forged brass highland cowbell hanging beneath throat (`metallic_forged`)
  part('neck_bell', 'neck_0', [0, 33, 27], [-3, 27, 25], [3, 34, 30], (draw) => {
    fillBox(draw, -2, 29, 26, 2, 32, 29, PAL.brassBell);
    fillBox(draw, -2, 28, 26, 2, 28, 29, PAL.brassBright);
    draw.point(0, 27, 27, PAL.coatDark);
  });

  // 5. HEAD: Broad shaggy highland yak head with forehead fringe & upper jaw
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  partMatOptB(kernel.bone, 'head', 'neck_0', [0, 44, 30], [-9, 32, 27], [9, 54, 46], (draw) => {
    HEAD_PLUG.draw(draw.loft, PAL.coatDark);
    draw.loft(HEAD_PROFILE, 28, 44, (x, y, z, v, u, depth) => {
      if (z >= 38 && z <= 39 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 41 : ax === 1 ? 39 : 38;
        if (y < roofY) return null;
        if (ax === 0 && y === roofY) return PAL.palate;
        return PAL.coatDark;
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.coatDark : c;
    });
    for (let z = 38; z <= 39; z++) {
      draw.point(0, 41, z, PAL.palate);
      draw.point(0, 42, z, PAL.coatDark);
      for (const sx of [-1, 1]) {
        for (let y = 39; y <= 41; y++) draw.point(sx, y, z, PAL.coatDark);
      }
      for (const sx of [-2, 2]) {
        for (let y = 38; y <= 41; y++) draw.point(sx, y, z, PAL.coatDark);
      }
    }
    // Sealed interior throat bulkhead at z = 35..36 wrapped in dark yak coat
    for (let z = 35; z <= 36; z++) {
      for (let y = 36; y <= 40; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(-3, y, z, PAL.coatDark);
        draw.point(3, y, z, PAL.coatDark);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 35, z, PAL.coatDark);
        draw.point(x, 41, z, PAL.coatDark);
      }
    }
    // Clear stray upper-loft throat remnant at z = 40 below upper lip (sealed by closed lower jaw)
    draw.clear(0, 36, 40);
    mouth.dentition(draw, true);

    // Option B locked living yak eyes at exact original coordinates (s*5..6, y=44..47, z=34..35)
    for (const s of [-1, 1]) {
      for (let dz = 34; dz <= 35; dz++) {
        for (let dy = 44; dy <= 46; dy++) {
          draw.clear(s * 6, dy, dz);
          draw.clear(s * 7, dy, dz);
        }
      }
      for (let dz = 34; dz <= 35; dz++) {
        for (let dy = 44; dy <= 45; dy++) {
          draw.point(s * 4, dy, dz, 0x0a090d);
          const isGlint = dy === 45 && dz === 35;
          draw.point(s * 5, dy, dz, isGlint ? PAL.eyeGlint : PAL.eyeDark, 'eye_cornea');
          draw.point(s * 6, dy, dz, isGlint ? PAL.eyeGlint : PAL.eyeDark, 'eye_cornea');
        }
        draw.point(s * 5, 46, dz, 0x3b2c24, 'eyelid_skin');
        draw.point(s * 6, 46, dz, 0x3b2c24, 'eyelid_skin');
        draw.point(s * 5, 47, dz, 0x2c201a, 'eyelid_skin');
      }
      draw.point(s * 2, 38, 44, PAL.coatDark);
    }

    // Thick shaggy forehead fringe tufts
    fillBox(draw, -5, 50, 31, 5, 52, 36, PAL.coatBrown);
    draw.point(0, 52, 34, PAL.starBright);
    draw.point(-2, 51, 35, PAL.starSilver);
  });

  // 6. JAW: Articulated bovine lower jaw carved by oralSculpt
  part('jaw', 'head', [0, 38.5, 35], [-6, 30, 33], [6, 40, 44], (draw) => {
    draw.loft(HEAD_PROFILE, 34, 43, (x, y, z, v, u, depth) => {
      if (z >= 38 && z <= 39 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 38 : 36;
        if (y > yTop) return null;
        if (ax === 0 && y === 36) return PAL.tongue;
        return PAL.coatDark;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.coatDark : c;
    });
    for (let z = 38; z <= 39; z++) {
      for (let x = -2; x <= 2; x++) draw.point(x, 35, z, PAL.coatDark);
      for (const sx of [-2, 2]) {
        for (let y = 36; y <= 38; y++) draw.point(sx, y, z, PAL.coatDark);
      }
      for (const sx of [-1, 1]) draw.point(sx, 36, z, PAL.coatDark);
      draw.point(0, 36, z, PAL.tongue);
    }
    for (let z = 40; z <= 42; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 35, z, PAL.coatDark);
        draw.point(x, 36, z, PAL.coatDark);
      }
    }
  });

  // 7. WIDE SWEEPING CRESCENT IVORY HORNS (`horn_L`, `horn_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`horn_${tag}`, 'head', [s * 5.5, 49, 31], [s < 0 ? -23 : 4, 46, 27], [s < 0 ? -4 : 23, 68, 40], (draw) => {
      draw.rod(
        [
          [s * 5.5, 49.0, 31.0, 2.6],
          [s * 12.0, 50.0, 32.0, 2.3],
          [s * 17.5, 54.0, 34.5, 1.9],
          [s * 19.5, 60.5, 36.5, 1.4],
          [s * 17.5, 65.5, 37.5, 0.9],
        ],
        (x, y) => (y >= 62 ? PAL.hornTip : (Math.round(Math.abs(x)) % 3 === 0 ? PAL.hornShade : PAL.hornIvory)),
      );
    });
  }

  // 8. FUZZY HORIZONTAL YAK EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 6.5, 46.5, 30.5], [s < 0 ? -13 : 5, 44, 28], [s < 0 ? -5 : 13, 50, 33], (draw) => {
      draw.rod(
        [
          [s * 6.5, 46.5, 30.5, 1.6],
          [s * 10.5, 46.0, 30.0, 1.3],
        ],
        PAL.coatBrown,
      );
    });
  }

  // 9. BUSHY STARSPOT YAK TAIL (2 segments: tail_0, tail_1)
  part('tail_0', 'torso', [0, 44, -28], [-5, 28, -37], [5, 47, -27], (draw) => {
    draw.rod(
      [
        [0, 44.0, -28.2, 2.8],
        [0, 38.0, -33.0, 3.2],
        [0, 30.5, -34.8, 3.4],
      ],
      (x, y, z) => (hash3(x, y, z) > 0.85 ? PAL.starSilver : PAL.coatIndigo),
    );
  });

  part('tail_1', 'tail_0', [0, 30.5, -34.8], [-5, 16, -39], [5, 32, -32], (draw) => {
    draw.rod(
      [
        [0, 30.5, -34.8, 3.4],
        [0, 24.0, -35.8, 3.2],
        [0, 18.5, -36.2, 2.0],
      ],
      (x, y, z) => (y <= 21 || hash3(x, y, z) > 0.82 ? PAL.starBright : PAL.coatDark),
    );
  });

  // 10. FOUR STOUT SHAGGY LEGS WITH BROAD CLOVEN HOOVES FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 9.2 : 9.6);
      const lz = front ? 16.5 : -19.5;
      const kneeZ = front ? lz - 0.5 : lz - 3.2;
      const ankleZ = front ? lz + 0.5 : lz - 1.2;

      part(
        `leg_${tag}_upper`,
        'torso',
        [lx, 36, lz],
        [Math.floor(Math.min(lx, lx * 0.7)) - 6, 17, Math.floor(Math.min(lz, kneeZ)) - 5],
        [Math.ceil(Math.max(lx, lx * 0.7)) + 6, 45, Math.ceil(Math.max(lz, kneeZ)) + 6],
        (draw) => {
          draw.rod(
            [
              [lx * 0.72, 41.5, lz, front ? 5.2 : 5.4],
              [lx, 38.0, lz, front ? 4.8 : 5.0],
              [lx, 28.0, (lz + kneeZ) * 0.5, 4.0],
              [lx, 19.0, kneeZ, 3.2],
            ],
            (x, y, z) => yakCoatShade(x, y, z, 0),
          );
        },
      );

      part(
        `leg_${tag}_lower`,
        `leg_${tag}_upper`,
        [lx, 19.0, kneeZ],
        [Math.floor(lx) - 5, 5, Math.floor(Math.min(kneeZ, ankleZ)) - 4],
        [Math.ceil(lx) + 5, 22, Math.ceil(Math.max(kneeZ, ankleZ)) + 4],
        (draw) => {
          draw.rod(
            [
              [lx, 19.8, kneeZ, 3.0],
              [lx, 12.0, (kneeZ + ankleZ) * 0.5, 2.7],
              [lx, 5.5, ankleZ, 2.7],
            ],
            (x, y) => (y <= 8 ? PAL.coatBrown : PAL.coatDark),
          );
        },
      );

      // Broad cloven highland yak hoof resting flat at y = 0
      part(
        `leg_${tag}_foot`,
        `leg_${tag}_lower`,
        [lx, 6.0, ankleZ],
        [Math.floor(lx) - 5, 0, Math.floor(ankleZ) - 4],
        [Math.ceil(lx) + 5, 9, Math.ceil(ankleZ) + 5],
        (draw) => {
        const hx = Math.round(lx);
        const hz = Math.round(ankleZ);
        // Shaggy fetlock fur cuff (y = 4..6)
        fillBox(draw, hx - 3, 4, hz - 2, hx + 3, 6, hz + 2, PAL.coatIndigo);
        // Broad dark cloven hoof wall & sole flush at y = 0 (y = 0..3)
        fillBox(draw, hx - 3, 1, hz - 2, hx + 3, 3, hz + 3, PAL.hoofDark);
        fillBox(draw, hx - 3, 0, hz - 2, hx + 3, 0, hz + 3, PAL.hoofRim);
        // Subtle front cloven cleft notch
        draw.point(hx, 1, hz + 3, PAL.coatDark);
        draw.point(hx, 2, hz + 3, PAL.coatDark);
        },
      );
    }
  }

  const handle = kernel.complete();

  // Skill 13 special material channel: forged brass highland throat bell
  applyMaterialChannel(handle.joints.neck_bell, 'metallic_forged');

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildStarspotHighlandYakRig(ASSET_ID, ctx);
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

const YAK_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '星斑高地牛',
  nameEn: 'Starspot Highland Yak',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildStarspotHighlandYakRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '星斑高地牛',
  nameEn: 'Starspot Highland Yak',
  lore: '高地雪原稀有的深靛黑棕长毛牦牛坐骑，垂毛披裙点缀银白星斑，肩峰厚实、双角如上扬象牙弯月，背覆彩纹编织高地鞍毯与双侧皮鞍囊，步履沉稳有力。',
  category: 'mount',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'commonwealth_copperanvil',
  tags: Object.freeze(['mount', 'companion', 'rare_morph', 'starspot', 'highland_yak', 'heavy']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 76,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.46,
    saddleOffset: Object.freeze([0, 1.24, -0.06]),
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'starspot_highland_yak',
    animateStates: AVAILABLE_ACTIONS,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: YAK_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
