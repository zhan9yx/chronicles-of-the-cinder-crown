/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_amber_wall_gecko_pet.js
 * Session 5 Phase 3 (Wave P3F08 / Seat neon04) standalone Creature V3.2 module:
 * `c8_rnch_amber_wall_gecko_pet` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Amber Hearth Gecko pet:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` warm golden-amber
 *   spotted wall-gecko anatomy (low-slung sleek trunk with cocoa-brown leopard
 *   spots and cream belly, agile neck, broad triangular gecko head with big
 *   glossy golden slit-pupil eyes, and articulated `oralSculpt` jaw with pink
 *   tongue).
 * - Plump, nutrient-storing 3-segment fusiform gecko tail (`tail_0` -> `tail_1`
 *   -> `tail_2`) banded with warm amber rings and cocoa spots.
 * - Splayed 3-segment climbing legs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `foot_{FL,FR,BL,BR}`) ending in wide fanned adhesive toe-pads grounded
 *   flush at y = 0, `JointConstraints`, and `motionFit` (`preset: 'plantigrade'`,
 *   4 foot contacts + `muzzle` anchor) so `graze` brings the snout low.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "lizardfolk_reptile",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0065,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5b22e",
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
        -0.05205,
        0.0065,
        0.026
      ],
      "max": [
        -0.03255,
        0.026,
        0.052
      ]
    },
    "center": [
      -0.0423,
      0.01625,
      0.039
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0065,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#92400e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03895,
        0.0065,
        0.026
      ],
      "max": [
        0.05845,
        0.026,
        0.052
      ]
    },
    "center": [
      0.0487,
      0.01625,
      0.039
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0065,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#92400e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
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


export const ASSET_ID = 'c8_rnch_amber_wall_gecko_pet';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0065;


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
    );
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.98, 0.80, 0.08]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.05205, 0.0065, 0.026], max: [-0.03255, 0.026, 0.052] }, center: [-0.0423, 0.01625, 0.039], facing: [-1, 0, 0], voxelSize: 0.0065, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#92400e', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.03895, 0.0065, 0.026], max: [0.05845, 0.026, 0.052] }, center: [0.0487, 0.01625, 0.039], facing: [1, 0, 0], voxelSize: 0.0065, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#92400e', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'plantigrade',
  intelligenceTier: 'Low',
  attackStyle: 'tongue_snap',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.60,
  breathHz: 0.52,
  breath: 0.006,
  sway: 0.072,
  counter: 0.082,
  curiosity: 0.22,
  tailLag: 0.56,
  crestLag: 0.20,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Foot pivot sits at y = 3 voxels (0.0195m); fanned adhesive toe pads rest flush at global y = 0.
// Head pivot sits at [0, 17, 16]; snout tip sits at [0, 10.6, 38] -> local [0, -6.4, 22] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 15 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const GECKO_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.28 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.30, 0.36], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.35, 0.40], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.32], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.42 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.42 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.42 }),
});

const PALETTE = Object.freeze({
  amberMain: 0xe89c32,
  amberBright: 0xf6bc4e,
  amberDeep: 0xc26e1c,
  spotDark: 0x5c3312,
  bellyCream: 0xf7e8c8,
  toePad: 0xf2c8a8,
  toeTrim: 0xd48e48,
  eyeGold: 0xf9d84a,
  eyePupil: 0x16120e,
  eyeGlint: 0xfffaf0,
  nostril: 0x6b3a14,
  gum: 0x344226,
  palate: 0x7c4446,
  tongue: 0xb86c70,
});

function spotHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function isGeckoSpot(x, z) {
  const cx = Math.round(x / 3.8);
  const cz = Math.round(z / 4.2);
  const jx = cx * 3.8 + ((cz & 1) ? 1.8 : 0);
  const jz = cz * 4.2;
  const d2 = (x - jx) * (x - jx) + (z - jz) * (z - jz);
  if (d2 > 2.2) return false;
  return spotHash(cx + 17, cz + 29, 7) > 0.46;
}

// Low-slung, sleek wall-gecko trunk with gentle dorsal arch.
const trunkProfile = axialProfile([
  [-19, 12.6, 4.2, 3.8],
  [-15, 13.6, 6.8, 5.4],
  [-10, 14.2, 8.2, 6.0],
  [-4, 14.2, 8.6, 6.2],
  [2, 14.0, 8.4, 6.0],
  [8, 14.4, 7.6, 5.8],
  [13, 15.0, 6.2, 5.2],
  [16, 15.6, 4.8, 4.4],
]);

// Agile gecko neck bridging shoulders to broad triangular head.
const neckProfile = axialProfile([
  [8, 14.8, 5.6, 4.8],
  [13, 15.8, 5.2, 4.6],
  [17, 16.8, 5.0, 4.6],
  [21, 17.4, 5.0, 4.6],
]);

// Compact broad triangular gecko skull with cute rounded snout [0, 15.2, 31].
const headProfile = axialProfile([
  [11, 17.6, 5.0, 4.6],
  [15, 18.2, 7.0, 5.8],
  [19, 18.0, 8.0, 6.2],
  [23, 17.2, 7.0, 5.4],
  [26, 16.4, 5.4, 4.4],
  [29, 15.6, 3.6, 3.2],
  [31, 15.2, 2.4, 2.2],
]);

// Plump, nutrient-storing fusiform gecko tail (thickest in middle tail_1, tapering cleanly to tip).
const tailProfile = axialProfile([
  [-48, 8.8, 1.5, 1.5],
  [-43, 9.6, 3.4, 3.0],
  [-36, 10.8, 5.8, 4.8],
  [-29, 11.6, 6.2, 5.0],
  [-22, 12.4, 4.8, 4.2],
  [-16, 13.0, 4.4, 3.8],
  [-12, 13.4, 4.6, 4.0],
]);

function shadeBody(x, y, z, v, u) {
  if (v < -0.34) return PALETTE.bellyCream;
  if (v > 0.10 && isGeckoSpot(x, z)) return PALETTE.spotDark;
  if (v > 0.60 && Math.abs(u) < 0.40) return PALETTE.amberBright;
  const n = spotHash(x + 5, y + 11, z + 19);
  if (n > 0.72) return PALETTE.amberDeep;
  if (n < 0.28) return PALETTE.amberBright;
  return PALETTE.amberMain;
}

function shadeHead(x, y, z, v, u) {
  if (z >= 27 && z <= 29 && v > 0.12 && Math.abs(u) > 0.38) return PALETTE.nostril;
  if (v < -0.36) return PALETTE.bellyCream;
  if (v > 0.30 && z <= 25 && isGeckoSpot(x, z)) return PALETTE.spotDark;
  if (v > 0.55) return PALETTE.amberBright;
  return PALETTE.amberMain;
}

function shadePlumpTail(x, y, z, v) {
  if (v < -0.38) return PALETTE.bellyCream;
  // Soft alternating amber rings and cocoa leopard spots on plump tail
  if (v > 0.15 && isGeckoSpot(x, z)) return PALETTE.spotDark;
  if (v > 0.20 && ((Math.floor((z + 100) / 5) & 1) === 0)) return PALETTE.amberDeep;
  return v > 0.55 ? PALETTE.amberBright : PALETTE.amberMain;
}

function sculptGeckoToePadFoot(draw, cx, cz) {
  // Slender gecko wrist/ankle sloping from pivot y = 3 to fanned toe pads flush at y = 0
  draw.rod(
    [
      [cx, 4.4, cz, 2.0],
      [cx, 2.4, cz + 0.5, 1.9],
    ],
    PALETTE.amberDeep,
  );
  // Central palm resting flush at y = 0..1
  for (let y = 0; y <= 1; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 2; dz++) {
        if (Math.abs(dx) === 2 && dz === -1) continue;
        draw.point(cx + dx, y, cz + dz, y === 0 ? PALETTE.toePad : PALETTE.amberMain);
      }
    }
  }
  // Wide fanned 5-digit adhesive gecko toe pads resting flush at y = 0
  for (const [tdx, tdz] of [[-3, 1], [-2, 3], [0, 4], [2, 3], [3, 1]]) {
    draw.point(cx + tdx, 0, cz + tdz, PALETTE.toePad);
    draw.point(cx + tdx, 1, cz + tdz, PALETTE.toeTrim);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 16, 19],
    lip: (z) => Math.round(15.8 - Math.max(0, z - 19) * 0.12),
    tip: 30,
    skin: shadeHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });
  const isOral = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;

  const model = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 21, tip: 28 },
    limits: GECKO_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
  });

  const _i6w14GeckoLut = new Map([
    [PALETTE.amberMain, 'scale'],
    [PALETTE.amberBright, 'scale'],
    [PALETTE.amberDeep, 'scale'],
    [PALETTE.spotDark, 'scale'],
    [PALETTE.bellyCream, 'skin_living'],
    [PALETTE.toePad, 'skin_living'],
    [PALETTE.toeTrim, 'scale'],
    [PALETTE.nostril, 'skin_living'],
    [PALETTE.gum, 'skin_living'],
    [PALETTE.palate, 'skin_living'],
    [PALETTE.tongue, 'skin_living'],
  ]);
  _w14WrapBones(
    model,
    () => 'scale',
    (_n, _r, _g, _b, p, rgb) => _i6w14GeckoLut.get(rgb) || p,
  );
  const part = sculptor(model);

  // 1. Pelvis / Hindquarters (main translating root child)
  part('pelvis', 'root', [0, 13, -10], [-12, 6, -21], [12, 22, 4], (draw) => {
    draw.loft(trunkProfile, -19, 2, shadeBody);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.6, 12.6, -11.0, 3.6],
          [s * 7.6, 11.4, -11.0, 2.8],
        ],
        PALETTE.amberMain,
      );
    }
  });

  // 2. Torso / Sleek Amber Spotted Trunk
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 13, -2], [-12, 6, -10], [12, 22, 18], (draw) => {
    draw.loft(trunkProfile, -2, 16, shadeBody);
    torsoPlug.draw(draw.loft, PALETTE.amberDeep);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.4, 13.0, 8.0, 3.4],
          [s * 7.4, 11.6, 8.0, 2.8],
        ],
        PALETTE.amberMain,
      );
    }
  });

  // 3-5. Plump Nutrient-Storing Fusiform Gecko Tail (`tail_0` -> `tail_1` -> `tail_2`)
  const tail0Plug = loftSocketPlug(tailProfile, -19, 1, 0.40, 2);
  part('tail_0', 'pelvis', [0, 13, -19], [-7, 7, -30], [7, 19, -12], (draw) => {
    draw.loft(tailProfile, -29, -18, shadePlumpTail);
    tail0Plug.draw(draw.loft, PALETTE.amberDeep);
  });

  const tail1Plug = loftSocketPlug(tailProfile, -28, 1, 0.40, 2);
  part('tail_1', 'tail_0', [0, 12, -28], [-8, 6, -40], [8, 18, -24], (draw) => {
    draw.loft(tailProfile, -39, -27, shadePlumpTail);
    tail1Plug.draw(draw.loft, PALETTE.amberDeep);
  });

  const tail2Plug = loftSocketPlug(tailProfile, -38, 1, 0.40, 2);
  part('tail_2', 'tail_1', [0, 10, -38], [-6, 5, -50], [6, 16, -34], (draw) => {
    draw.loft(tailProfile, -48, -37, shadePlumpTail);
    tail2Plug.draw(draw.loft, PALETTE.amberDeep);
  });

  // 6. Agile Gecko Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 13, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 16, 13], [-8, 9, 8], [8, 24, 22], (draw) => {
    draw.loft(neckProfile, 12, 21, shadeBody);
    neck0Plug.draw(draw.loft, PALETTE.amberMain);
  });

  // 7. Head (broad triangular gecko cranium, big glossy golden slit-pupil eyes, compact rounded snout)
  const headPlug = loftSocketPlug(headProfile, 16, -1, 0.44, 2);
  sculptMatBone(model, 'head', 'neck_0', [0, 17, 16], [-10, 11, 10], [10, 26, 33], (draw) => {
    headPlug.draw(draw.loft, PALETTE.amberMain);
    draw.loft(headProfile, 13, 31, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeHead(x, y, z, v, u) : c;
    });

    // Option B glossy golden gecko eyes with vertical dark slit pupil & upper eyelid shutter
    for (const s of [-1, 1]) {
      for (let ey = 18; ey <= 22; ey++) {
        for (let ez = 20; ez <= 23; ez++) {
          draw.clear(s * 8, ey, ez);
          draw.clear(s * 7, ey, ez);
          draw.clear(s * 6, ey, ez);
        }
      }
      for (let ey = 18; ey <= 20; ey++) {
        for (let ez = 20; ez <= 23; ez++) {
          draw.point(s * 5, ey, ez, 0x0f172a);
          const isPupil = ez === 22 && (ey === 19 || ey === 20);
          const isGlint = ey === 20 && ez === 21;
          const col = isGlint ? PALETTE.eyeGlint : isPupil ? PALETTE.eyePupil : PALETTE.eyeGold;
          draw.point(s * 6, ey, ez, col, 'eye_cornea');
          draw.point(s * 7, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 20; ez <= 23; ez++) {
        draw.point(s * 6, 21, ez, 0x92400e, 'eyelid_skin');
        draw.point(s * 7, 21, ez, 0x92400e, 'eyelid_skin');
        draw.point(s * 8, 21, ez, 0x92400e, 'eyelid_skin');
        draw.point(s * 6, 22, ez, 0x92400e, 'eyelid_skin');
        draw.point(s * 7, 22, ez, 0x92400e, 'eyelid_skin');
      }
    }
    // Interior-only throat bulkhead at z = 19 enclosed strictly inside gecko skull
    for (let x = -2; x <= 2; x++) {
      for (let y = 14; y <= 18; y++) draw.point(x, y, 19, mouth.meta.throat);
      draw.point(x, 13, 19, PALETTE.bellyCream);
    }
    // Vaulted interior palate (z = 23..25) strictly enclosed under amber snout bridge
    for (let z = 23; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 19 : ax === 1 ? 17 : 16;
        for (let y = 11; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, roofY, z, PALETTE.palate);
          draw.point(0, roofY + 1, z, PALETTE.amberMain);
        } else {
          for (let y = roofY; y <= 19; y++) draw.point(x, y, z, PALETTE.amberMain);
        }
      }
    }
  });

  // 8. Articulated Lower Gecko Jaw with masked outer edge & solid chin for LOD1 safety
  part('jaw', 'head', [0, 16, 19], [-8, 10, 19], [8, 18, 32], (draw) => {
    const troughAt = (x) => {
      const ax = Math.abs(x);
      return ax === 0 ? 13 : ax === 1 ? 14 : 16;
    };
    for (let z = 19; z <= 21; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 15; y <= 17; y++) draw.point(x, y, z, PALETTE.bellyCream);
      }
    }
    draw.loft(headProfile, 19, 30, (x, y, z, v, u, depth) => {
      if (z >= 23 && z <= 25 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      if (y < Math.round(15.8 - Math.max(0, z - 19) * 0.12) && (Math.abs(u) >= 0.64 || z >= 28)) return shadeHead(x, y, z, v, u);
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeHead(x, y, z, v, u) : c;
    });
    draw.rod([[-2.0, 11.2, 23.0, 1.0], [2.0, 11.2, 23.0, 1.0]], PALETTE.bellyCream);
    for (let z = 23; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = troughAt(x);
        draw.point(x, 12, z, PALETTE.bellyCream);
        if (ax === 0) {
          draw.point(0, topY, z, PALETTE.tongue);
        } else {
          for (let y = 13; y <= topY; y++) draw.point(x, y, z, ax === 2 ? PALETTE.amberMain : PALETTE.bellyCream);
        }
      }
    }
    for (let z = 26; z <= 28; z++) {
      draw.point(0, 13, z, PALETTE.bellyCream);
    }
  });

  // 9-14. Forelegs: Splayed Gecko Arm -> Lower Foreleg (y >= 3) -> Wide Adhesive Toe-Pad Foot (y = 0..5)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const hipX = s * 7;
    const footX = s * 9;
    const cz = 8;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'torso', [hipX, 11, cz], [Math.min(hipX, footX) - 4, 6, cz - 4], [Math.max(hipX, footX) + 4, 16, cz + 4], (draw) => {
      draw.rod(
        [
          [hipX - s * 1.6, 12.6, cz, 3.0],
          [hipX + s * 0.6, 10.2, cz, 2.4],
          [footX, 7.6, cz, 2.1],
        ],
        PALETTE.amberMain,
      );
    });

    part(lowerName, upperName, [footX, 8, cz], [footX - 3, 3, cz - 3], [footX + 3, 11, cz + 3], (draw) => {
      draw.rod(
        [
          [footX, 9.2, cz, 2.1],
          [footX, 6.0, cz, 1.9],
          [footX, 4.0, cz, 1.8],
        ],
        PALETTE.amberDeep,
      );
    });

    part(footName, lowerName, [footX, 3, cz], [footX - 4, 0, cz - 2], [footX + 4, 5, cz + 5], (draw) => {
      sculptGeckoToePadFoot(draw, footX, cz);
    });
  }

  // 15-20. Hindlegs: Splayed Gecko Thigh -> Muscular Shin (y >= 3) -> Wide Adhesive Toe-Pad Foot (y = 0..5)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const hipX = s * 7;
    const footX = s * 9;
    const hipZ = -11;
    const footZ = -10;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const footName = `foot_${sideTag}`;

    part(upperName, 'pelvis', [hipX, 11, hipZ], [Math.min(hipX, footX) - 4, 6, hipZ - 4], [Math.max(hipX, footX) + 4, 16, footZ + 4], (draw) => {
      draw.rod(
        [
          [hipX - s * 1.6, 12.8, hipZ, 3.2],
          [hipX + s * 0.6, 10.2, hipZ + 0.5, 2.6],
          [footX, 7.6, footZ, 2.2],
        ],
        PALETTE.amberMain,
      );
    });

    part(lowerName, upperName, [footX, 8, footZ], [footX - 3, 3, footZ - 3], [footX + 3, 11, footZ + 3], (draw) => {
      draw.rod(
        [
          [footX, 9.2, footZ, 2.2],
          [footX, 6.0, footZ, 1.9],
          [footX, 4.0, footZ, 1.8],
        ],
        PALETTE.amberDeep,
      );
    });

    part(footName, lowerName, [footX, 3, footZ], [footX - 4, 0, footZ - 2], [footX + 4, 5, footZ + 5], (draw) => {
      sculptGeckoToePadFoot(draw, footX, footZ);
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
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

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.10, y: 0, z: -0.32 }),
  max: Object.freeze({ x: 0.10, y: 0.17, z: 0.21 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.10,
  height: 0.18,
  center: Object.freeze({ x: 0, y: 0.09, z: -0.02 }),
});

export function createArchetypeMeta() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '琥珀壁虎宠',
    nameEn: 'Amber Hearth Gecko',
    lore: '通体暖橙如蜜蜡琥珀，尾巴肥厚储满养分，专守灯笼与窗格捕食蚊蚋，深得农舍主人喜爱。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'pet', 'ranch', 'gecko', 'amber_gecko', 'hearth_companion'],
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.25,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'carnivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  itemId: ASSET_ID,
  i18nKey: `pack.fauna.ranch_livestock_pets_and_coops.${ASSET_ID}.name`,
  i18nLoreKey: `pack.fauna.ranch_livestock_pets_and_coops.${ASSET_ID}.lore`,
  name: '琥珀壁虎宠',
  nameEn: 'Amber Hearth Gecko',
  lore: '通体暖橙如蜜蜡琥珀，尾巴肥厚储满养分，专守灯笼与窗格捕食蚊蚋，深得农舍主人喜爱。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'pet',
    'ranch',
    'gecko',
    'amber_gecko',
    'hearth_companion',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.25,
    withersHeightM: 0.14,
    crownHeightM: 0.16,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'carnivore',
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  createArchetypeMeta,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }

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
