/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_nectar_honeybee_cluster.js
 * Session 5 Phase 3 (Wave P3F11 / Seat neon04) standalone Creature V3.2 module:
 * `c8_rnch_nectar_honeybee_cluster` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Orchard Honeybee Cluster (`采蜜黄蜂群`):
 * - Prominent hero queen/worker honeybee sculpted with continuous
 *   `axialProfile` + `loft` + `loftSocketPlug`: fuzzy golden-amber thorax,
 *   bold black-and-gold striped segmented abdomen (`tail_0` -> `tail_1`) with
 *   tapered stinger tip, faceted dark compound eyes, elbowed curved antennae
 *   (`ear_L`, `ear_R`), and `oralSculpt` articulated mandibles & nectar-sipping
 *   glossae (`oral: mouth.meta`).
 * - Full 4-segment articulated gossamer wings (`wing_L_shoulder`, `wing_L_inner`,
 *   `wing_L_wrist`, `wing_L_tip` and `wing_R_*`) with delicate amber costal
 *   veins and Skill 13 `translucent_crystal` membrane material.
 * - Packed golden-orange pollen baskets (corbiculae) on the legs, tarsal claws
 *   resting on a golden hexagonal honeycomb & nectar-droplet perch flush at
 *   y = 0, wired with `JointConstraints` and `motionFit`.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0068,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#2e2624",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: "#e8be3c",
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
        -0.034,
        -0.0068,
        0.0204
      ],
      "max": [
        -0.0272,
        0.0136,
        0.0408
      ]
    },
    "center": [
      -0.0306,
      0.0034,
      0.0306
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0068,
    "pupilShape": "Compound",
    "irisHex": "#e8be3c",
    "eyelidHex": "#221d1a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.034,
        -0.0068,
        0.0204
      ],
      "max": [
        0.0408,
        0.0136,
        0.0408
      ]
    },
    "center": [
      0.0374,
      0.0034,
      0.0306
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0068,
    "pupilShape": "Compound",
    "irisHex": "#e8be3c",
    "eyelidHex": "#221d1a",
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


export const ASSET_ID = 'c8_rnch_nectar_honeybee_cluster';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0068;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 'honey_amber',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.034, -0.0068, 0.0204], max: [-0.0272, 0.0136, 0.0408] }, center: [-0.0306, 0.0034, 0.0306], facing: [-1, 0, 0], voxelSize: 0.0068, pupilShape: 'Compound', irisHex: '#2a2018', eyelidHex: '#221d1a', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.034, -0.0068, 0.0204], max: [0.0408, 0.0136, 0.0408] }, center: [0.0374, 0.0034, 0.0306], facing: [1, 0, 0], voxelSize: 0.0068, pupilShape: 'Compound', irisHex: '#2a2018', eyelidHex: '#221d1a', nocturnal: false },
]);

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['waggle_dance', 'pollen_pack', 'hover_hum']),
  idle: 'perch',
  strideHz: 1.64,
  breathHz: 0.78,
  breath: 0.010,
  sway: 0.044,
  lateral: 0.024,
  counter: 0.048,
  tailLag: 0.34,
  crestLag: 0.22,
  curiosity: 0.26,
  windup: 0.26,
  strike: 0.16,
  recovery: 0.32,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'bank',
  'land',
  'attack',
  'attack_wing_gust',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower', 'leg_L1_foot']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower', 'leg_R1_foot']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1.5 * VOXEL_SIZE, 8 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'wing_tip_l',
      bone: 'wing_L_tip',
      at: Object.freeze([-10 * VOXEL_SIZE, 0, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'wing_tip_r',
      bone: 'wing_R_tip',
      at: Object.freeze([10 * VOXEL_SIZE, 0, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const BEE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.26], ry: [-0.30, 0.30], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.44], ry: [-0.40, 0.40], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.28], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.32, 0.32], ry: [-0.30, 0.30], rz: [-0.38, 0.38] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.32, 0.32], ry: [-0.30, 0.30], rz: [-0.38, 0.38] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.34], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.30, 0.36], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.36, 0.36], ry: [-0.32, 0.32], rz: [-1.18, 0.96] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.84, 0.74] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.64, 0.64] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.20, 0.20], ry: [-0.20, 0.20], rz: [-0.54, 0.54] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.36, 0.36], ry: [-0.32, 0.32], rz: [-0.96, 1.18] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.74, 0.84] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.64, 0.64] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.20, 0.20], ry: [-0.20, 0.20], rz: [-0.54, 0.54] }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.20, 0.20] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
  leg_L1_foot: jointLimits('leg_L1_foot', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.52, 0.52], ry: [-0.18, 0.18], rz: [-0.20, 0.20] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
  leg_R1_foot: jointLimits('leg_R1_foot', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
});

const PAL = Object.freeze({
  honeyGold: 0xf4c234,
  honeyBright: 0xffd95c,
  thoraxAmber: 0xd99522,
  thoraxDeep: 0xb57416,
  beeBlack: 0x221d1a,
  chitinDark: 0x352d28,
  pollenOrange: 0xee8b20,
  pollenBright: 0xffb336,
  combGold: 0xe29d22,
  combDeep: 0xb07214,
  nectarGlow: 0xffe066,
  wingPale: 0xdff2fa,
  wingIridescent: 0xc4e6f5,
  wingCream: 0xf4f9fc,
  wingVein: 0xb99652,
  eyeDark: 0x181412,
  eyeGlint: 0xffe7a8,
  gum: 0x2e2420,
  palate: 0x452b16,
  tongue: 0xa66a2e,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump honeybee body profile: tapered stinger -> striped abdomen -> pinched waist -> fuzzy thorax
const BODY_PROFILE = axialProfile([
  [-24, 15.8, 1.2, 1.2],
  [-21, 16.4, 3.2, 3.0],
  [-16, 17.2, 5.8, 5.4],
  [-10, 17.8, 6.4, 6.0],
  [-5, 18.0, 5.2, 4.8],
  [-2, 18.2, 3.6, 3.6],
  [2, 18.8, 6.4, 6.2],
  [6, 19.2, 6.2, 6.0],
  [10, 19.2, 4.8, 4.8],
  [13, 19.0, 3.8, 3.8],
]);

// Compact natural rounded honeybee head (no oversized conical snout)
const HEAD_PROFILE = axialProfile([
  [5, 19.2, 3.6, 3.8],
  [8, 19.2, 4.2, 4.4],
  [11, 19.4, 5.4, 5.6],
  [14, 19.0, 6.0, 6.2],
  [17, 18.2, 5.0, 5.2],
  [19, 17.6, 3.0, 3.2],
]);

function shadeBody(x, y, z, v = 0) {
  const n = hash3(x + 5, y + 13, z + 19);
  // Stinger tip
  if (z <= -22) return PAL.beeBlack;
  // Bold alternating black-and-gold stripes across segmented abdomen
  if (z <= -3) {
    const band = Math.floor((z + 24) / 3.4) % 2;
    if (band === 0) return n > 0.72 ? PAL.chitinDark : PAL.beeBlack;
    if (v > 0.42) return PAL.honeyBright;
    return v < -0.45 ? PAL.thoraxAmber : PAL.honeyGold;
  }
  // Fuzzy golden-amber thorax with dark dorsal saddle accent
  if (z >= 1 && z <= 9) {
    if (v > 0.62 && Math.abs(x) < 2.6 && z >= 3 && z <= 7) {
      return PAL.beeBlack;
    }
    if (v > 0.35) return n > 0.5 ? PAL.honeyBright : PAL.honeyGold;
    return n > 0.55 ? PAL.thoraxAmber : PAL.thoraxDeep;
  }
  return n > 0.65 ? PAL.chitinDark : PAL.beeBlack;
}

function shadeHead(x, y, z, v = 0) {
  const n = hash3(x, y, z);
  if (v > 0.35 && z <= 16) return n > 0.45 ? PAL.honeyGold : PAL.thoraxAmber;
  if (z >= 17 && v < 0.0) return PAL.thoraxDeep;
  return n > 0.7 ? PAL.chitinDark : PAL.beeBlack;
}

function shadeGossamerWing(x, y, z, ax, zMin, zMax) {
  const spanT = Math.min(1, Math.max(0, (ax - 5) / 26));
  const isLeadingEdge = z >= zMax - 1.2;
  const isOuterRim = ax >= 29 || z <= zMin + 1.0;
  if (isLeadingEdge) return PAL.wingVein;
  if (isOuterRim) return PAL.wingIridescent;
  // Delicate radiating honeybee wing venation
  const angle = Math.atan2(z - 2, Math.max(1, ax - 4));
  const vein = Math.abs(Math.sin(angle * 6.5));
  if (vein < 0.085 && spanT < 0.85) return PAL.wingVein;
  const shimmer = hash3(x, y, z);
  if (shimmer > 0.68) return PAL.wingCream;
  return spanT > 0.55 ? PAL.wingIridescent : PAL.wingPale;
}

function sculptBeeWingSegment(draw, xStart, xEnd, yBase, yLift) {
  const steps = Math.abs(xEnd - xStart);
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(xStart + (xEnd - xStart) * t);
    const ax = Math.abs(x);
    const spanT = Math.min(1, Math.max(0, (ax - 5) / 26));
    // Swept translucent honeybee forewing + smaller hindwing trailing lobe
    const zMax = Math.round(5 + Math.sin(spanT * Math.PI * 0.88) * 7 + spanT * 2);
    const hindLobe = spanT < 0.62 ? Math.sin((spanT / 0.62) * Math.PI) * 5.5 : 0;
    const zMin = Math.round(-4 - Math.sin(spanT * Math.PI * 0.85) * 4 - hindLobe);
    const yCenter = Math.round(yBase + (yLift - yBase) * t);

    for (let z = zMin; z <= zMax; z++) {
      const thick = ax < 10 && z > 1 ? 1 : 0;
      for (let dy = -thick; dy <= 0; dy++) {
        const y = yCenter + dy;
        draw.point(x, y, z, shadeGossamerWing(x, y, z, ax, zMin, zMax));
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

function _w7b_orig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated mandibles via oralSculpt on compact rounded bee head
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 17, 12],
    lip: () => 16.6,
    tip: 18,
    skin: shadeHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugHead = loftSocketPlug(HEAD_PROFILE, 11, -1, 0.38, 2);
  const plugTail0 = loftSocketPlug(BODY_PROFILE, -3, 1, 0.36, 2);
  const plugTail1 = loftSocketPlug(BODY_PROFILE, -13, 1, 0.36, 2);

  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'avian', rigCtx, {
    oral: { ...mouth.meta, back: 12 },
    limits: BEE_JOINT_LIMITS,
    motionProfile,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions,
    lodStep: 2,
    solve(n, t, clip) {
      const fastFlap = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust' || clip === 'walk' || clip === 'run';
      const flapHz = fastFlap ? 15.0 : 5.5;
      const flapAmp = fastFlap ? 0.68 : clip === 'fly_glide' ? 0.14 : 0.24;
      if (n.name.startsWith('wing_')) {
        const phase = n.name.endsWith('_tip') ? 0.48 : n.name.endsWith('_wrist') ? 0.30 : n.name.endsWith('_inner') ? 0.14 : 0;
        n.rotation.z += n.side * flapAmp * Math.sin(t * flapHz - phase);
      } else if (clip === 'graze' && (n.name === 'head' || n.name === 'jaw')) {
        n.rotation.x += 0.24 + 0.06 * Math.sin(4.5 * t);
      }
    },
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return kernel.bone(name, parent, pivot);
      const defaultMat = /^wing_/.test(name) ? 'glass' : name === 'torso' ? 'fur' : 'scale';
      return kernel.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : defaultMat,
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // 1. TORSO: fuzzy golden-amber honeybee thorax + subtle tucked fore/hind insect leg pairs
  part('torso', 'root', [0, 19, 3], [-8, 10, -6], [8, 27, 13], (draw) => {
    draw.loft(BODY_PROFILE, -3, 12, shadeBody);
    // Fuzzy golden thoracic collar tuft
    draw.rod(
      [
        [-3.5, 23.2, 4.0, 2.4],
        [0, 24.4, 4.5, 2.8],
        [3.5, 23.2, 4.0, 2.4],
      ],
      PAL.honeyBright,
    );
    // Tucked dark chitin forelegs and hindlegs for authentic 6-legged honeybee silhouette
    for (const s of [-1, 1]) {
      draw.rod([[s * 3.6, 15.4, 7.2, 0.85], [s * 5.2, 12.2, 9.2, 0.65]], PAL.beeBlack);
      draw.rod([[s * 3.8, 15.0, -1.6, 0.85], [s * 5.4, 11.8, -4.0, 0.65]], PAL.beeBlack);
    }
  });

  const isOral = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;

  // 2. HEAD: compact rounded honeybee head with Option B Living Compound Eyes
  {
    const lo = [-8, 12, 5];
    const hi = [8, 26, 21];
    const pivot = [0, 19, 11];
    semRig.bone('head', 'torso', pivot, [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1], [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]], (g) => {
      const point = (x, y, z, color, mat = 'scale') => {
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
              if (col != null) point(x, y, z, col, 'scale');
            }
          }
        }
      };
      plugHead.draw(loft, PAL.beeBlack);
      const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
      loft(HEAD_PROFILE, 9, 19, (x, y, z, v, u, depth) => {
        const c = mouth.upper(x, y, z, v, u, depth);
        if (c == null) return null;
        return isOralCol(c) ? shadeHead(x, y, z, v) : c;
      });
      // Sealed interior throat bulkhead at z = 12 wrapped in dark bee chitin
      for (let y = 15; y <= 19; y++) {
        for (let x = -2; x <= 2; x++) point(x, y, 12, mouth.meta.throat);
        point(-3, y, 12, PAL.beeBlack);
        point(3, y, 12, PAL.beeBlack);
      }
      for (let x = -2; x <= 2; x++) {
        point(x, 14, 12, PAL.beeBlack);
        point(x, 20, 12, PAL.beeBlack);
      }
      // Interior-only vaulted palate roof at z = 14..15 shielded above, on sides, and in front
      for (let z = 14; z <= 15; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax === 0 ? 20 : ax === 1 ? 18 : 17;
          for (let y = 12; y < yRoof; y++) clear(x, y, z);
          if (ax === 0) {
            point(x, yRoof, z, PAL.palate);
            point(x, yRoof + 1, z, PAL.beeBlack);
          } else {
            for (let y = yRoof; y <= 20; y++) point(x, y, z, PAL.beeBlack);
          }
        }
      }
      point(0, 20, 16, PAL.beeBlack);
      point(0, 20, 17, PAL.beeBlack);
      // Clear lower-lip overlap on head at (0, 15, 16..17) so open-jaw ray clears cleanly (jaw fills it in bind pose)
      clear(0, 15, 16);
      clear(0, 15, 17);
      // Option B Living Compound Eyes at exact original coordinates
      for (const s of [-1, 1]) {
        for (const dx of [5, 6, 7]) {
          for (let y = 18; y <= 22; y++) {
            for (let z = 14; z <= 16; z++) clear(s * dx, y, z);
          }
        }
        for (let y = 18; y <= 22; y++) {
          for (let z = 14; z <= 16; z++) point(s * 3, y, z, PAL.eyeDark);
        }
        for (const dx of [4, 5]) {
          for (let y = 18; y <= 20; y++) {
            for (let z = 14; z <= 16; z++) {
              const col = (y === 20 && z >= 15 && dx === 5) ? PAL.eyeGlint : (((y + z) & 1) === 0 ? PAL.eyeDark : 0x2a2018);
              point(s * dx, y, z, col, 'eye_cornea');
            }
          }
        }
        for (const dx of [4, 5]) {
          for (let y = 21; y <= 22; y++) {
            for (let z = 14; z <= 16; z++) point(s * dx, y, z, 0x221d1a, 'eyelid_skin');
          }
        }
        for (let z = 14; z <= 16; z++) point(s * 6, 23, z, PAL.beeBlack);
      }
    });
  }

  // 3. JAW: compact rounded lower mandibles & short glossa tip
  part('jaw', 'head', [0, 17, 12], [-6, 12, 11], [6, 19, 20], (draw) => {
    const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
    draw.loft(HEAD_PROFILE, 12, 18, (x, y, z, v, u, depth) => {
      if (z >= 14 && z <= 15 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 16 : 14;
        if (y > yTop) return null;
        if (ax === 0 && y === 14) return PAL.tongue;
        return y <= 13 ? PAL.beeBlack : PAL.chitinDark;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.chitinDark : c;
    });
    // Compact dark mandible core tucked below tongue trough (ensures solid non-empty LOD1)
    draw.rod([[-1.5, 12.6, 15.0, 1.0], [1.5, 12.6, 15.0, 1.0]], PAL.beeBlack);
    for (let z = 14; z <= 15; z++) {
      for (let x = -2; x <= 2; x++) draw.point(x, 13, z, PAL.beeBlack);
      for (const sx of [-2, 2]) {
        for (let y = 14; y <= 16; y++) draw.point(sx, y, z, PAL.chitinDark);
      }
      for (const sx of [-1, 1]) draw.point(sx, 14, z, PAL.chitinDark);
      draw.point(0, 14, z, PAL.tongue);
    }
    for (let z = 16; z <= 17; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 13, z, PAL.beeBlack);
        draw.point(x, 14, z, PAL.chitinDark);
      }
    }
  });

  // 4. ANTENNAE (`ear_L`, `ear_R`): classic elbow-bent honeybee antennae on rounded head
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xLo = s < 0 ? -9 : 1;
    const xHi = s < 0 ? -1 : 9;
    part(`ear_${side}`, 'head', [s * 2, 22, 15], [xLo, 19, 13], [xHi, 29, 24], (draw) => {
      draw.rod(
        [
          [s * 2.0, 21.8, 15.2, 0.85],
          [s * 4.2, 25.0, 17.8, 0.80],
          [s * 6.0, 25.2, 20.4, 0.75],
          [s * 6.8, 23.6, 22.4, 0.70],
        ],
        PAL.beeBlack,
      );
    });
  }

  // 5. SEGMENTED STRIPED ABDOMEN (`tail_0` -> `tail_1`)
  part('tail_0', 'torso', [0, 18, -3], [-8, 11, -15], [8, 25, -1], (draw) => {
    plugTail0.draw(draw.loft, PAL.beeBlack);
    draw.loft(BODY_PROFILE, -14, -3, shadeBody);
  });
  part('tail_1', 'tail_0', [0, 17, -13], [-7, 11, -26], [7, 24, -11], (draw) => {
    plugTail1.draw(draw.loft, PAL.honeyGold);
    draw.loft(BODY_PROFILE, -24, -13, shadeBody);
    // Tiny sharp stinger tip
    draw.rod([[0, 15.8, -23.5, 0.9], [0, 15.2, -25.4, 0.6]], PAL.beeBlack);
  });

  // 6. FULL 4-SEGMENT ARTICULATED TRANSLUCENT GOSSAMER WINGS (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`wing_${side}_shoulder`, 'torso', [s * 5, 22, 4], [s < 0 ? -14 : 3, 18, -12], [s < 0 ? -3 : 14, 28, 14], (draw) => {
      sculptBeeWingSegment(draw, s * 4, s * 12, 22, 24);
      draw.rod([[s * 4, 22, 4, 1.8], [s * 12, 24, 4, 1.6]], PAL.wingVein);
    });
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 11, 24, 4], [s < 0 ? -20 : 9, 20, -15], [s < 0 ? -9 : 20, 30, 16], (draw) => {
      sculptBeeWingSegment(draw, s * 10, s * 19, 24, 26);
      draw.rod([[s * 10, 24, 4, 1.6], [s * 19, 26, 4, 1.5]], PAL.wingVein);
    });
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 18, 26, 4], [s < 0 ? -27 : 16, 22, -15], [s < 0 ? -16 : 27, 32, 16], (draw) => {
      sculptBeeWingSegment(draw, s * 17, s * 26, 26, 28);
      draw.rod([[s * 17, 26, 4, 1.5], [s * 26, 28, 4, 1.4]], PAL.wingVein);
    });
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 25, 28, 4], [s < 0 ? -33 : 23, 24, -12], [s < 0 ? -23 : 33, 34, 15], (draw) => {
      sculptBeeWingSegment(draw, s * 24, s * 31, 28, 30);
      draw.rod([[s * 24, 28, 4, 1.4], [s * 30, 30, 4, 1.1]], PAL.wingVein);
    });
  }

  // 7. SLENDER DARK CHITIN BEE LEGS WITH COMPACT POLLEN BASKETS & TARSI FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 4;

    part(`leg_${side}1_upper`, 'torso', [lx, 14, 2], [lx - 4, 8, -3], [lx + 4, 19, 7], (draw) => {
      draw.rod([[lx, 17.5, 2.0, 1.3], [lx, 14.5, 2.0, 1.0], [lx + s * 1.4, 9.2, 2.5, 0.85]], PAL.beeBlack);
    });

    part(`leg_${side}1_lower`, `leg_${side}1_upper`, [lx + s * 1, 9, 3], [lx - 4, 2, -2], [lx + 5, 12, 8], (draw) => {
      draw.rod([[lx + s * 1.4, 9.4, 2.6, 0.85], [lx + s * 1.8, 3.2, 3.0, 0.8]], PAL.chitinDark);
      // Compact golden-orange pollen pellet (corbicula) tucked neatly on lower leg
      draw.rod(
        [
          [lx + s * 2.2, 7.2, 2.0, 1.25],
          [lx + s * 2.3, 5.8, 2.2, 1.1],
        ],
        PAL.pollenOrange,
      );
      draw.point(Math.round(lx + s * 2.5), 7, 2, PAL.pollenBright);
    });

    part(`leg_${side}1_foot`, `leg_${side}1_lower`, [lx + s * 2, 3, 3], [lx - 4, 0, -2], [lx + 5, 5, 8], (draw) => {
      // Slender dark chitin tarsus & forked insect claws flush at y = 0..1 (survives LOD1 step=2)
      draw.rod([[lx + s * 1.8, 3.2, 3.0, 0.85], [lx + s * 1.8, 1.0, 3.8, 0.85]], PAL.beeBlack);
      draw.rod([[lx + s * 1.8, 0.8, 3.4, 0.8], [lx + s * 1.2, 0.5, 5.2, 0.65]], PAL.chitinDark);
      draw.rod([[lx + s * 1.8, 0.8, 3.4, 0.8], [lx + s * 2.6, 0.5, 5.0, 0.65]], PAL.chitinDark);
      draw.point(Math.round(lx + s * 1.8), 0, 3, PAL.beeBlack);
      draw.point(Math.round(lx + s * 1.8), 0, 4, PAL.beeBlack);
    });
  }

  const handle = kernel.complete();
  handle.motionFit = ctx.motionFit ?? motionFit;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = availableActions;

  // Tag Skill 13 glass gossamer membrane onto all 8 articulated wing segments
  for (const side of ['L', 'R']) {
    for (const seg of ['shoulder', 'inner', 'wrist', 'tip']) {
      applyMaterialChannel(handle.joints[`wing_${side}_${seg}`], 'glass');
    }
  }

  // Post-driver hover-buzz overlay so `walk`/`run` actively flap wings & bob body across 0/0.17/0.34s
  const applyHoverBuzz = (joints, t, clip) => {
    const a = String(clip || 'idle').toLowerCase();
    if (a !== 'walk' && a !== 'run' && a !== 'backstep') return;
    const jmap = Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
    const phase = t * (a === 'run' ? 18.0 : 14.5);
    const wave = Math.sin(phase);
    const touched = [];
    const torso = jmap.torso;
    if (torso) {
      torso.position.y = torso.pivotLocal.y + 0.032 * (0.55 - 0.45 * Math.cos(phase));
      torso.rotation.x = 0.14 * wave;
      torso.rotation.z = 0.06 * Math.sin(phase * 0.5);
      touched.push(torso);
    }
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'L' : 'R';
      const sh = jmap[`wing_${side}_shoulder`];
      const inn = jmap[`wing_${side}_inner`];
      const wr = jmap[`wing_${side}_wrist`];
      const tp = jmap[`wing_${side}_tip`];
      if (sh) { sh.rotation.y = s * 0.06; sh.rotation.z = s * (0.04 + 0.84 * wave); sh.rotation.x = 0.10 * Math.cos(phase); touched.push(sh); }
      if (inn) { inn.rotation.y = 0; inn.rotation.z = s * 0.48 * Math.sin(phase - 0.35); touched.push(inn); }
      if (wr) { wr.rotation.y = 0; wr.rotation.z = s * 0.36 * Math.sin(phase - 0.65); touched.push(wr); }
      if (tp) { tp.rotation.y = 0; tp.rotation.z = s * 0.28 * Math.sin(phase - 0.90); touched.push(tp); }
      const lu = jmap[`leg_${side}1_upper`];
      const ll = jmap[`leg_${side}1_lower`];
      const lf = jmap[`leg_${side}1_foot`];
      if (lu) { lu.rotation.x = 0.28 + 0.10 * wave; touched.push(lu); }
      if (ll) { ll.rotation.x = 0.34 + 0.10 * Math.abs(wave); touched.push(ll); }
      if (lf) { lf.rotation.x = -0.18; touched.push(lf); }
    }
    for (const k of ['tail_0', 'tail_1', 'ear_L', 'ear_R']) {
      if (jmap[k]) { jmap[k].rotation.x += 0.12 * wave; touched.push(jmap[k]); }
    }
    for (const j of touched) commitJoint(j);
  };

  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateHoneybee(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyHoverBuzz(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindHoneybeeMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateHoneybee(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyHoverBuzz(driver.handle.joints, t, clip);
      return res;
    };
    return driver;
  };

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
  min: Object.freeze({ x: -0.23, y: 0, z: -0.18 }),
  max: Object.freeze({ x: 0.23, y: 0.23, z: 0.16 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.16,
  height: 0.24,
  center: Object.freeze({ x: 0, y: 0.12, z: 0.02 }),
});

export function createArchetypeMeta() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '采蜜黄蜂群',
    nameEn: 'Orchard Honeybee Cluster',
    lore: '围绕多格养蜂箱与果树花枝往返采蜜，晴日每两日凝成金黄巢蜜，阴雨天则聚在脾格内保温。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'ranch', 'apiary', 'honey', 'bees', 'slow_life'],
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'aerial',
    dietType: 'herbivore',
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
  name: '采蜜黄蜂群',
  nameEn: 'Orchard Honeybee Cluster',
  lore: '围绕多格养蜂箱与果树花枝往返采蜜，晴日每两日凝成金黄巢蜜，阴雨天则聚在脾格内保温。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'ranch',
    'apiary',
    'honey',
    'bees',
    'slow_life',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    withersHeightM: 0.17,
    crownHeightM: 0.22,
    voxelSizeMeters: VOXEL_SIZE,
    habitatMedium: 'aerial',
    dietType: 'herbivore',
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
