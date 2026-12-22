/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_silvermane_plate_steed.js
 * Session 5 Phase 3 (Wave P3F24 / Seat neon03) standalone Creature V3.2 module:
 * `c9_pet_silvermane_plate_steed` (pack_c9_rare_color_morph_companions).
 *
 * Sculpted Silvermane Plate Steed (`银鬃重甲驹`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` broad-chested heavy
 *   warhorse destrier with deep iron-grey dappled coat, flowing silver-white
 *   mane and 3-segment tail, and feathered fetlocks.
 * - Forged bright-silver plate barding (`barding` peytral/croup/flanchards,
 *   `crinet` articulated neck plates, and `chamfron` armored head face-plate,
 *   tagged Skill 13 `metallic_forged`) accented with cobalt-blue trim and
 *   silver-blue stud rivets.
 * - Deep cobalt-trimmed leather war-saddle (`saddle`, `matte_voxel`) with high
 *   pommel, cantle, cinch straps, and steel stirrups.
 * - Equine head with `oralSculpt` articulated mouth/jaw (`oral: mouth.meta`),
 *   alert armored ears, and four heavy iron hooves grounded flush at y = 0,
 *   wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT`
 *   (`preset: 'ungulate'`).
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
  dignityTier: "WildPredator",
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
        -0.105,
        0,
        0.042
      ],
      "max": [
        -0.063,
        0.042,
        0.084
      ]
    },
    "center": [
      -0.084,
      0.021,
      0.063
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#4b5563",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.084,
        0,
        0.042
      ],
      "max": [
        0.126,
        0.042,
        0.084
      ]
    },
    "center": [
      0.105,
      0.021,
      0.063
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#4b5563",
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


export const ASSET_ID = 'c9_pet_silvermane_plate_steed';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.021;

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

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: false, nightGlow: 0.16, moodTint: Object.freeze([0.28, 0.34, 0.44]) });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.105, 0, 0.042], max: [-0.063, 0.042, 0.084] }, center: [-0.084, 0.021, 0.063], facing: [-1, 0, 0], voxelSize: 0.021, pupilShape: 'HorizontalRect', irisHex: '#15181e', eyelidHex: '#4b5563', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.084, 0, 0.042], max: [0.126, 0.042, 0.084] }, center: [0.105, 0.021, 0.063], facing: [1, 0, 0], voxelSize: 0.021, pupilShape: 'HorizontalRect', irisHex: '#15181e', eyelidHex: '#4b5563', nocturnal: false },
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
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'graze',
  hearing: 'deer',
  strideHz: 1.68,
  breathHz: 0.54,
  breath: 0.017,
  sway: 0.028,
  lateral: 0.018,
  counter: 0.022,
  tailLag: 0.44,
  crestLag: 0.22,
  curiosity: 0.34,
  windup: 0.26,
  strike: 0.16,
  recovery: 0.30,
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
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 0.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -7.5 * VOXEL_SIZE, 13.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'saddle',
      bone: 'torso',
      at: Object.freeze([0, 12.0 * VOXEL_SIZE, -2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -9.5 * VOXEL_SIZE, -2.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const DESTRIER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck', true, { rx: [-0.46, 0.78], ry: [-0.44, 0.44], rz: [-0.24, 0.24] }),
  head: jointLimits('head', true, { rx: [-0.36, 0.52], ry: [-0.40, 0.40], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.44], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear', true, { rx: [-0.26, 0.24], ry: [-0.22, 0.22], rz: [-0.26, 0.16] }),
  ear_R: jointLimits('ear', true, { rx: [-0.26, 0.24], ry: [-0.22, 0.22], rz: [-0.16, 0.26] }),
  tail_0: jointLimits('tail', true, { rx: [-0.46, 0.55], ry: [-0.42, 0.42], rz: [-0.30, 0.30] }),
  tail_1: jointLimits('tail', true, { rx: [-0.36, 0.46], ry: [-0.38, 0.38], rz: [-0.26, 0.26] }),
  tail_2: jointLimits('tail', true, { rx: [-0.36, 0.46], ry: [-0.38, 0.38], rz: [-0.26, 0.26] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.74, 0.80], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.74, 0.80], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.78, 0.72], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.78, 0.72], ry: [-0.12, 0.12], rz: [-0.14, 0.14] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.95], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.95], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.90, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.90, 0], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.45, 0.45], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const PAL = Object.freeze({
  coatMain: 0x3f4752,
  coatDark: 0x2d333c,
  coatLight: 0x56606e,
  coatDapple: 0x707b8a,
  maneBright: 0xf1f5fa,
  maneMain: 0xdbe3ee,
  maneShade: 0xbac6d6,
  plateBright: 0xdce4ee,
  plateMain: 0xb8c4d4,
  plateShade: 0x8996a8,
  plateEdge: 0x627082,
  blueStud: 0x3b82f6,
  blueTrim: 0x1e3a6e,
  cobaltCloth: 0x223b6b,
  cobaltDark: 0x17284a,
  leatherMain: 0x4e3020,
  leatherDark: 0x362014,
  hoofIron: 0x1d2128,
  hoofRim: 0x4c5666,
  eyeDark: 0x15181e,
  eyeGlint: 0xffffff,
  noseDark: 0x242930,
  gum: 0x2e2420,
  palate: 0xab6064,
  tongue: 0xde8e93,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function coatShade(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  if (ny < -0.45) return PAL.coatDark;
  // Subtle iron-grey cloud dapples on hindquarters and barrel
  const dapple = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
  if (dapple > 0.80 && ny > -0.1) return PAL.coatDapple;
  return n > 0.68 ? PAL.coatLight : n < 0.26 ? PAL.coatDark : PAL.coatMain;
}

function headCoatShade(x, y, z, ny) {
  if (z >= 45) return PAL.noseDark;
  return coatShade(x, y, z, ny);
}

// Sculpted continuous anatomical profiles (VOXEL_SIZE = 0.021m; heavy destrier build)
const BODY_PROFILE = axialProfile([
  [-31, 51, 3.6, 3.6],
  [-27, 53, 9.8, 9.2],
  [-18, 54, 11.4, 10.6],
  [-4, 52, 10.4, 10.2],
  [10, 53, 11.4, 11.6],
  [21, 54, 10.8, 11.0],
  [28, 54, 5.6, 5.8],
]);

const NECK_PROFILE = axialProfile([
  [19, 55, 6.6, 7.0],
  [24, 60, 5.9, 6.7],
  [29, 66, 5.1, 5.8],
  [34, 72, 4.6, 5.0],
]);

const HEAD_PROFILE = axialProfile([
  [29, 74, 4.4, 4.4],
  [33, 73, 5.4, 5.8],
  [38, 69, 4.4, 5.0],
  [43, 65, 3.5, 4.0],
  [47, 63, 2.8, 3.1],
]);

const HEAD_PLUG = loftSocketPlug(HEAD_PROFILE, 31, 1, 0.36, 2);

const mouth = oralSculpt(HEAD_PROFILE, {
  hinge: [0, 66.5, 36],
  lip: (z) => 67.2 - (z - 36) * 0.42,
  tip: 46.8,
  skin: headCoatShade,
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

export function buildSilvermanePlateSteedRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 37, tip: 45 },
    limits: DESTRIER_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.56 + Math.sin(t * 2.0) * 0.04;
        else if (n.name === 'head') n.rotation.x += 0.28 + Math.cos(t * 3.0) * 0.04;
      } else if (clip === 'roar' || clip === 'special') {
        if (n.name === 'torso') n.rotation.x -= 0.16;
        else if (n.name === 'neck_0') n.rotation.x -= 0.26;
        else if (n.name === 'head') n.rotation.x -= 0.14;
      } else if (clip === 'attack_charge') {
        if (n.name === 'neck_0') n.rotation.x += 0.18;
        else if (n.name === 'head') n.rotation.x += 0.12;
      }
    },
  });

  const part = sculptor(kernel);

  // 1. TORSO: Muscular iron-grey dappled warhorse body
  part('torso', 'root', [0, 52, 0], [-14, 39, -33], [14, 66, 30], (draw) => {
    draw.loft(BODY_PROFILE, -31, 28, coatShade);
  });

  // 2. BARDING: Forged bright-silver peytral chest plate, crupper & flanchard armor (`metallic_forged`)
  part('barding', 'torso', [0, 54, 0], [-14, 42, -31], [14, 64, 31], (draw) => {
    // Interior torso anchor hub so barding never splits during alert/rear poses
    draw.rod([[0, 54, -22, 4.5], [0, 54, 22, 4.5]], PAL.plateShade);
    // Heavy forged silver chest peytral wrapping z = 14..29
    for (let z = 14; z <= 28; z++) {
      const [cy, rx, ry] = BODY_PROFILE(z);
      for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
        const ratio = Math.min(1, Math.abs(x) / Math.max(1, rx));
        const dy = ry * Math.sqrt(Math.max(0, 1 - ratio * ratio));
        const yMin = Math.round(cy - dy * 0.45);
        const yMax = Math.round(cy + dy * 0.72);
        for (let y = yMin; y <= yMax; y++) {
          const onSurface =
            Math.abs(x) >= Math.floor(rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2))) ||
            z >= 26;
          if (!onSurface) continue;
          const isBorder = z === 14 || y === yMin || y === yMax;
          const isStud = (z === 16 || z === 22) && ((y & 3) === 0);
          const col = isStud ? PAL.blueStud : isBorder ? PAL.blueTrim : (z >= 24 ? PAL.plateBright : PAL.plateMain);
          draw.point(x, y, z, col);
        }
      }
    }

    // Articulated silver croup armor (crupper) over hindquarters z = -29..-14
    for (let z = -28; z <= -14; z++) {
      const [cy, rx, ry] = BODY_PROFILE(z);
      for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
        const ratio = Math.min(1, Math.abs(x) / Math.max(1, rx));
        const dy = ry * Math.sqrt(Math.max(0, 1 - ratio * ratio));
        const yMin = Math.round(cy - dy * 0.15);
        const yMax = Math.round(cy + dy + 0.5);
        for (let y = yMin; y <= yMax; y++) {
          const onShell = y >= Math.round(cy + dy - 1.2) || Math.abs(x) >= Math.floor(rx - 1.0);
          if (!onShell) continue;
          const isBorder = z === -14 || y === yMin;
          const isStud = (z === -16 || z === -23) && ((Math.abs(x) & 3) === 0);
          const col = isStud ? PAL.blueStud : isBorder ? PAL.blueTrim : ((z % 5 === 0) ? PAL.plateShade : PAL.plateMain);
          draw.point(x, y, z, col);
        }
      }
    }

    // Side flanchard plates & forged steel stirrup irons
    for (const s of [-1, 1]) {
      const sx = s * 12;
      fillBox(draw, sx, 40, -3, sx, 40, 1, PAL.plateBright);
      fillBox(draw, sx, 41, -3, sx, 43, -3, PAL.plateShade);
      fillBox(draw, sx, 41, 1, sx, 43, 1, PAL.plateShade);
    }
  });

  // 3. SADDLE: Cobalt-blue caparison blanket & heavy leather war-saddle (`matte_voxel`)
  part('saddle', 'torso', [0, 62, -2], [-13, 43, -15], [13, 69, 12], (draw) => {
    // Deep cobalt-blue caparison saddlecloth draping over barrel
    for (let z = -13; z <= 10; z++) {
      const [cy, rx, ry] = BODY_PROFILE(z);
      for (let x = -Math.ceil(rx + 1); x <= Math.ceil(rx + 1); x++) {
        const ax = Math.abs(x);
        if (ax > rx + 0.8) continue;
        const surfY = Math.round(cy + ry * Math.sqrt(Math.max(0, 1 - Math.min(1, (ax / (rx + 0.8)) ** 2))));
        const isTrim = z === -13 || z === 10 || ax >= Math.floor(rx);
        draw.point(x, surfY, z, isTrim ? PAL.plateBright : PAL.cobaltCloth);
        if (ax >= Math.floor(rx - 0.5)) {
          for (let dy = 1; dy <= 5; dy++) {
            draw.point(x, surfY - dy, z, dy === 5 ? PAL.plateBright : PAL.cobaltDark);
          }
        }
      }
    }
    // High-backed leather war-saddle seat, raised cantle & pommel
    fillBox(draw, -7, 61, -10, 7, 62, 6, PAL.leatherMain);
    fillBox(draw, -6, 63, -12, 6, 66, -10, PAL.leatherDark);
    fillBox(draw, -5, 67, -12, 5, 67, -11, PAL.plateBright);
    fillBox(draw, -5, 63, 5, 5, 66, 8, PAL.leatherDark);
    fillBox(draw, -3, 67, 6, 3, 68, 8, PAL.plateBright);
    // Leather stirrup straps & girth cinch
    for (const s of [-1, 1]) {
      for (let sy = 44; sy <= 59; sy++) {
        draw.point(s * 12, sy, -1, PAL.leatherDark);
      }
    }
  });

  // 4. NECK_0: Iron-grey arched neck with lush flowing silver-white mane
  part('neck_0', 'torso', [0, 56, 21], [-9, 50, 15], [9, 81, 36], (draw) => {
    draw.loft(NECK_PROFILE, 19, 34, coatShade);

    // Flowing luminous silver-white mane cascading along dorsal crest & right side
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const mz = Math.round(17 + t * 15);
      const my = Math.round(62 + t * 16);
      draw.point(0, my, mz, PAL.maneBright);
      draw.point(0, my + 1, mz - 1, PAL.maneBright);
      draw.point(-1, my, mz - 1, PAL.maneMain);
      draw.point(1, my, mz - 1, PAL.maneMain);
      // Flowing windswept mane locks draping down the neck flanks
      for (let d = 1; d <= 4; d++) {
        draw.point(2 + (d > 2 ? 1 : 0), my - d, mz - 1, d >= 3 ? PAL.maneShade : PAL.maneMain);
        draw.point(-2 - (d > 2 ? 1 : 0), my - d, mz - 1, d >= 3 ? PAL.maneShade : PAL.maneMain);
      }
    }
  });

  // 5. CRINET: Overlapping forged silver neck guard plates (`metallic_forged`)
  part('crinet', 'neck_0', [0, 62, 26], [-8, 53, 19], [8, 74, 35], (draw) => {
    // Interior neck anchor spine so crinet plates stay fused to neck_0 during alert/rear poses
    draw.rod([[0, 58, 21, 3.2], [0, 66, 32, 3.0]], PAL.plateShade);
    for (let z = 20; z <= 33; z += 3) {
      const [cy, rx, ry] = NECK_PROFILE(z);
      for (const s of [-1, 1]) {
        const px = Math.round(s * (rx + 0.5));
        for (let dy = -Math.round(ry * 0.6); dy <= Math.round(ry * 0.35); dy++) {
          const isStud = dy === 0;
          const py = Math.round(cy + dy);
          draw.point(px - s, py, z, PAL.plateShade);
          draw.point(px, py, z, isStud ? PAL.blueStud : PAL.plateMain);
          draw.point(px, py, z + 1, PAL.plateBright);
        }
      }
    }
  });

  // 6. HEAD: Iron-grey equine cranium, dark eyes, silver forelock & upper jaw
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  partMatOptB(kernel.bone, 'head', 'neck_0', [0, 72, 33], [-7, 59, 28], [7, 82, 49], (draw) => {
    HEAD_PLUG.draw(draw.loft, PAL.coatDark);
    draw.loft(HEAD_PROFILE, 29, 47, (x, y, z, v, u, depth) => {
      if (z >= 39 && z <= 42 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const lipY = Math.round(67.2 - (z - 36) * 0.42);
        const roofY = ax === 0 ? lipY + 3 : ax === 1 ? lipY + 1 : lipY;
        if (y < roofY) return null;
        if (ax === 0 && y === roofY) return PAL.palate;
        return PAL.coatDark;
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.coatDark : c;
    });
    // Sealed interior throat bulkhead at z = 36..37 wrapped in iron-grey coat
    for (let z = 36; z <= 37; z++) {
      for (let y = 64; y <= 68; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(-3, y, z, PAL.coatDark);
        draw.point(3, y, z, PAL.coatDark);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 63, z, PAL.coatDark);
        draw.point(x, 69, z, PAL.coatDark);
      }
    }
    for (let z = 39; z <= 42; z++) {
      const lipY = Math.round(67.2 - (z - 36) * 0.42);
      draw.point(0, lipY + 3, z, PAL.palate);
      draw.point(0, lipY + 4, z, PAL.coatDark);
      for (const sx of [-1, 1]) {
        for (let y = lipY + 1; y <= lipY + 3; y++) draw.point(sx, y, z, PAL.coatDark);
      }
      for (const sx of [-2, 2]) {
        for (let y = lipY; y <= lipY + 3; y++) draw.point(sx, y, z, PAL.coatDark);
      }
    }
    mouth.dentition(draw, true);

    // Option B locked living steed eyes at exact original coordinates (s*4..5, y=72..75, z=35..36)
    for (const s of [-1, 1]) {
      for (let dz = 35; dz <= 36; dz++) {
        for (let dy = 72; dy <= 74; dy++) {
          draw.clear(s * 5, dy, dz);
          draw.clear(s * 6, dy, dz);
        }
      }
      for (let dz = 35; dz <= 36; dz++) {
        for (let dy = 72; dy <= 73; dy++) {
          draw.point(s * 3, dy, dz, 0x0a0c10);
          const isGlint = dy === 73 && dz === 36;
          draw.point(s * 4, dy, dz, isGlint ? PAL.eyeGlint : PAL.eyeDark, 'eye_cornea');
        }
        draw.point(s * 4, 74, dz, 0x4b5563, 'eyelid_skin');
        draw.point(s * 5, 74, dz, 0x4b5563, 'eyelid_skin');
        draw.point(s * 4, 75, dz, 0x374151, 'eyelid_skin');
      }
      draw.point(s * 2, 64, 47, PAL.noseDark);
    }

    // Flowing silver-white forelock spilling between ears
    draw.point(0, 79, 32, PAL.maneBright);
    draw.point(0, 78, 34, PAL.maneMain);
    draw.point(-1, 78, 33, PAL.maneBright);
    draw.point(1, 78, 33, PAL.maneBright);
  });

  // 7. CHAMFRON: Forged bright-silver horse face armor with blue-silver studs (`metallic_forged`)
  part('chamfron', 'head', [0, 71, 38], [-6, 63, 31], [6, 79, 46], (draw) => {
    for (let z = 32; z <= 45; z++) {
      const [cy, rx, ry] = HEAD_PROFILE(z);
      const topY = Math.round(cy + ry + 0.5);
      // Fluted central silver nasal plate
      draw.point(0, topY, z, (z % 4 === 0) ? PAL.blueStud : PAL.plateBright);
      draw.point(-1, topY, z, PAL.plateMain);
      draw.point(1, topY, z, PAL.plateMain);
      draw.point(-2, topY - 1, z, z === 35 ? PAL.blueTrim : PAL.plateShade);
      draw.point(2, topY - 1, z, z === 35 ? PAL.blueTrim : PAL.plateShade);
      // Flared silver cheek guards around eyes
      if (z >= 33 && z <= 39) {
        draw.point(-Math.round(rx + 0.4), Math.round(cy + 1), z, PAL.plateBright);
        draw.point(Math.round(rx + 0.4), Math.round(cy + 1), z, PAL.plateBright);
      }
    }
    // Silver bridle bit rings at mouth corners
    for (const s of [-1, 1]) {
      draw.point(s * 4, 65, 42, PAL.plateBright);
      draw.point(s * 4, 64, 42, PAL.plateMain);
    }
  });

  // 8. JAW: Articulated equine lower jaw carved by oralSculpt
  part('jaw', 'head', [0, 66.5, 36], [-5, 56, 33], [5, 69, 47], (draw) => {
    draw.rod([[-1.5, 66.5, 35.4, 1.8], [1.5, 66.5, 35.4, 1.8]], PAL.coatDark);
    draw.loft(HEAD_PROFILE, 35, 46, (x, y, z, v, u, depth) => {
      if (z >= 39 && z <= 42 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const lipY = Math.round(67.2 - (z - 36) * 0.42);
        const yTop = ax === 2 ? lipY : lipY - 2;
        if (y > yTop) return null;
        if (ax === 0 && y === lipY - 2) return PAL.tongue;
        return PAL.coatDark;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.coatDark : c;
    });
    for (let z = 39; z <= 42; z++) {
      const lipY = Math.round(67.2 - (z - 36) * 0.42);
      for (let x = -2; x <= 2; x++) draw.point(x, lipY - 3, z, PAL.coatDark);
      for (const sx of [-2, 2]) {
        for (let y = lipY - 2; y <= lipY; y++) draw.point(sx, y, z, PAL.coatDark);
      }
      for (const sx of [-1, 1]) draw.point(sx, lipY - 2, z, PAL.coatDark);
      draw.point(0, lipY - 2, z, PAL.tongue);
    }
    for (let z = 43; z <= 45; z++) {
      const lipY = Math.round(67.2 - (z - 36) * 0.42);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipY - 3, z, PAL.coatDark);
        draw.point(x, lipY - 2, z, PAL.coatDark);
        draw.point(x, lipY - 1, z, PAL.coatDark);
      }
    }
  });

  // 9. ALERT POINTED EARS WITH SILVER EAR-GUARDS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    part(`ear_${tag}`, 'head', [s * 3.2, 78, 31.5], [s < 0 ? -6 : 1, 77, 29], [s < 0 ? -1 : 6, 87, 34], (draw) => {
      draw.rod(
        [
          [s * 3.2, 78.0, 31.5, 1.5],
          [s * 3.6, 82.0, 31.8, 1.2],
          [s * 3.8, 85.4, 32.2, 0.8],
        ],
        (x, y) => (y >= 83 ? PAL.maneBright : PAL.coatMain),
      );
    });
  }

  // 10. FLOWING SILVER-WHITE WARHORSE TAIL (3 segments: tail_0, tail_1, tail_2)
  part('tail_0', 'torso', [0, 55, -29], [-5, 42, -38], [5, 58, -28], (draw) => {
    draw.rod(
      [
        [0, 55.0, -29.2, 3.0],
        [0, 50.0, -34.0, 3.0],
        [0, 44.5, -36.0, 2.8],
      ],
      (x, y) => ((Math.round(y) % 2 === 0) ? PAL.maneBright : PAL.maneMain),
    );
  });

  part('tail_1', 'tail_0', [0, 44.5, -36.0], [-5, 32, -41], [5, 47, -33], (draw) => {
    draw.rod(
      [
        [0, 44.5, -36.0, 2.8],
        [0, 39.0, -37.5, 2.7],
        [0, 33.8, -38.4, 2.5],
      ],
      (x, y) => ((Math.round(y) % 2 === 0) ? PAL.maneMain : PAL.maneBright),
    );
  });

  part('tail_2', 'tail_1', [0, 33.8, -38.4], [-5, 20, -42], [5, 36, -34], (draw) => {
    draw.rod(
      [
        [0, 33.8, -38.4, 2.5],
        [0, 28.0, -39.2, 2.3],
        [0, 22.5, -39.5, 1.6],
      ],
      (x, y) => (y <= 26 ? PAL.maneBright : PAL.maneShade),
    );
  });

  // 11. FOUR MUSCULAR WARHORSE LEGS WITH SILVER KNEE GUARDS, FEATHERED FETLOCKS & HEAVY HOOVES FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 8.2 : 8.6);
      const lz = front ? 18.5 : -21.5;
      const kneeZ = front ? lz - 0.5 : lz - 4.2;
      const fetlockZ = front ? lz + 0.5 : lz - 1.5;

      part(
        `leg_${tag}_upper`,
        'torso',
        [lx, 46, lz],
        [Math.floor(Math.min(lx, lx * 0.72)) - 5, 22, Math.floor(Math.min(lz, kneeZ)) - 4],
        [Math.ceil(Math.max(lx, lx * 0.72)) + 5, 53, Math.ceil(Math.max(lz, kneeZ)) + 5],
        (draw) => {
          draw.rod(
            [
              [lx * 0.75, 50.0, lz, front ? 4.4 : 4.8],
              [lx, 47.5, lz, front ? 4.0 : 4.6],
              [lx, 36.0, (lz + kneeZ) * 0.5, front ? 3.2 : 3.6],
              [lx, 24.5, kneeZ, 2.7],
            ],
            (x, y) => (y <= 27 ? PAL.plateMain : coatShade(x, y, lz, 0)),
          );
        },
      );

      part(
        `leg_${tag}_lower`,
        `leg_${tag}_upper`,
        [lx, 24.5, kneeZ],
        [Math.floor(lx) - 4, 6, Math.floor(Math.min(kneeZ, fetlockZ)) - 3],
        [Math.ceil(lx) + 4, 28, Math.ceil(Math.max(kneeZ, fetlockZ)) + 4],
        (draw) => {
          draw.rod(
            [
              [lx, 25.5, kneeZ, 2.6],
              [lx, 15.5, (kneeZ + fetlockZ) * 0.5, 2.1],
              [lx, 7.0, fetlockZ, 2.4],
            ],
            (x, y) => (y >= 22 ? PAL.plateBright : y <= 11 ? PAL.maneMain : PAL.coatDark),
          );
        },
      );

      // Heavy iron warhorse hoof with silver-white fetlock feathering flush at y = 0
      part(
        `leg_${tag}_foot`,
        `leg_${tag}_lower`,
        [lx, 7.5, fetlockZ],
        [Math.floor(lx) - 4, 0, Math.floor(fetlockZ) - 4],
        [Math.ceil(lx) + 4, 10, Math.ceil(fetlockZ) + 5],
        (draw) => {
          const hx = Math.round(lx);
          const hz = Math.round(fetlockZ);
          draw.rod([[lx, 8.5, fetlockZ, 2.3], [lx, 4.5, fetlockZ, 2.3]], PAL.maneBright);
          // Feathered silver-white fetlock tuft (y = 5..7)
          fillBox(draw, hx - 2, 5, hz - 3, hx + 2, 7, hz + 2, PAL.maneBright);
        // Silver-rimmed coronet band (y = 4)
        fillBox(draw, hx - 2, 4, hz - 2, hx + 2, 4, hz + 3, PAL.plateMain);
        // Heavy dark iron warhorse hoof flush at y = 0
        fillBox(draw, hx - 2, 1, hz - 2, hx + 2, 3, hz + 3, PAL.hoofIron);
        fillBox(draw, hx - 2, 0, hz - 2, hx + 2, 0, hz + 3, PAL.hoofRim);
        },
      );
    }
  }

  const handle = kernel.complete();

  // Skill 13 special material channels: bright-silver plate barding, crinet & chamfron
  applyMaterialChannel(handle.joints.barding, 'metallic_forged');
  applyMaterialChannel(handle.joints.crinet, 'metallic_forged');
  applyMaterialChannel(handle.joints.chamfron, 'metallic_forged');

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildSilvermanePlateSteedRig(ASSET_ID, ctx);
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

const STEED_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '银鬃重甲驹',
  nameEn: 'Silvermane Plate Steed',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildSilvermanePlateSteedRig(ASSET_ID, {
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
  name: '银鬃重甲驹',
  nameEn: 'Silvermane Plate Steed',
  lore: '晨星高地罕见的深铁灰重甲战马坐骑，颈披流银白飘逸长鬃与马尾，身覆精锻亮银马面罩、颈护片与重胸战甲，镶嵌蓝银饰钉与深蓝皮革战鞍，冲锋铁蹄沉稳如钟。',
  category: 'mount',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'kingdom_sunspire',
  tags: Object.freeze(['mount', 'companion', 'rare_morph', 'silvermane', 'plate_steed', 'destrier']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 78,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.38,
    saddleOffset: Object.freeze([0, 1.24, -0.05]),
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'silvermane_plate_steed',
    animateStates: AVAILABLE_ACTIONS,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: STEED_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
