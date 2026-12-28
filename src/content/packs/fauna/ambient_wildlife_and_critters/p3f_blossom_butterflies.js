/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_blossom_butterflies.js
 * Session 5 Phase 3 (Wave P3F05 / Seat neon03) standalone Creature V3.2 module:
 * `c10_amb_blossom_butterflies` (pack_c10_ambient_wildlife_and_critters).
 *
 * Sculpted Wildflower Meadow Butterfly Cluster (`花丛彩蝶群`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` slender obsidian-and-gold
 *   thorax, segmented abdomen (`tail_0` -> `tail_1`), and compound-eyed head.
 * - `oralSculpt` articulated curled nectar-sipping proboscis (`oral: mouth.meta`).
 * - Full 4-segment articulated swallowtail wings (`wing_L_shoulder`, `wing_L_inner`,
 *   `wing_L_wrist`, `wing_L_tip` and `wing_R_*`) patterned in warm orange-gold,
 *   iridescent sky-blue scale eyespots, cream margin pearls, and obsidian veins.
 * - Clubbed sweeping antennae (`ear_L`, `ear_R`) and delicate landing legs grounded
 *   flush at y = 0, wired with `JointConstraints` and `MOTION_FIT`.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0058,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#ffbe44",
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
        -0.0232,
        0,
        0.0174
      ],
      "max": [
        -0.0116,
        0.0174,
        0.0348
      ]
    },
    "center": [
      -0.0174,
      0.0087,
      0.0261
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0058,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": 2038820,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0174,
        0,
        0.0174
      ],
      "max": [
        0.029,
        0.0174,
        0.0348
      ]
    },
    "center": [
      0.0232,
      0.0087,
      0.0261
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0058,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": 2038820,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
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


export const ASSET_ID = 'c10_amb_blossom_butterflies';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0058;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'graze',
  'sleep',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Compound', nocturnalDilate: 0.15, nightGlow: 0.1, moodTint: 'amber_chitin' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0232, -0.0058, 0.0116]),
      max: Object.freeze([-0.0058, 0.0232, 0.0348]),
    }),
    center: Object.freeze([-0.0174, 0.0087, 0.0261]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0058,
    pupilShape: 'Compound',
    irisHex: 0xd97706,
    eyelidHex: 0x1f1c24,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0116, -0.0058, 0.0116]),
      max: Object.freeze([0.029, 0.0232, 0.0348]),
    }),
    center: Object.freeze([0.0232, 0.0087, 0.0261]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0058,
    pupilShape: 'Compound',
    irisHex: 0xd97706,
    eyelidHex: 0x1f1c24,
    nocturnal: false,
  }),
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.58,
  breathHz: 0.72,
  breath: 0.012,
  sway: 0.048,
  lateral: 0.026,
  counter: 0.052,
  tailLag: 0.36,
  crestLag: 0.22,
  curiosity: 0.24,
  windup: 0.28,
  strike: 0.16,
  recovery: 0.34,
  intelligenceTier: 'Instinct',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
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
      id: 'proboscis',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 6 * VOXEL_SIZE]),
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

const BUTTERFLY_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.28, 0.28], ry: [-0.32, 0.32], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.45], ry: [-0.42, 0.42], rz: [-0.25, 0.25] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.55], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.3, 0.3], ry: [-0.3, 0.3], rz: [-0.4, 0.4] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.3, 0.3], ry: [-0.3, 0.3], rz: [-0.4, 0.4] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.35], ry: [-0.35, 0.35], rz: [-0.25, 0.25] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.32, 0.38], ry: [-0.4, 0.4], rz: [-0.28, 0.28] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.35, 0.35], ry: [-0.32, 0.32], rz: [-1.15, 0.95] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.28, 0.28], ry: [-0.25, 0.25], rz: [-0.85, 0.75] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.25, 0.25], ry: [-0.22, 0.22], rz: [-0.65, 0.65] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.22, 0.22], ry: [-0.2, 0.2], rz: [-0.55, 0.55] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.35, 0.35], ry: [-0.32, 0.32], rz: [-0.95, 1.15] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.28, 0.28], ry: [-0.25, 0.25], rz: [-0.75, 0.85] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.25, 0.25], ry: [-0.22, 0.22], rz: [-0.65, 0.65] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.22, 0.22], ry: [-0.2, 0.2], rz: [-0.55, 0.55] }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
  leg_L1_foot: jointLimits('leg_L1_foot', false, { rx: [-0.45, 0.45], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.55, 0.55], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
  leg_R1_foot: jointLimits('leg_R1_foot', false, { rx: [-0.45, 0.45], ry: [-0.12, 0.12], rz: [-0.15, 0.15] }),
});

const PAL = Object.freeze({
  obsidian: 0x181a24,
  chitinDark: 0x262a38,
  thoraxGold: 0x997028,
  abdomenStripe: 0xc98a2e,
  orangeDeep: 0xd96b14,
  orangeMain: 0xf49624,
  goldBright: 0xffbe3d,
  sunCream: 0xfee68a,
  skyDeep: 0x1c69a8,
  skyMain: 0x3ba8e6,
  skyBright: 0x7ed4ff,
  pearlSpot: 0xfbf6e8,
  eyeAmber: 0x6b3a16,
  eyeGlint: 0xffe49c,
  proboscis: 0x36241a,
  petalPink: 0xf08ab4,
  petalCenter: 0xf7d046,
  stemGreen: 0x3f7a38,
  gum: 0x523222,
  palate: 0x362016,
  tongue: 0x855032,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous axial profile from slender abdomen tip (z = -24) through velvety thorax to head (z = 14)
const BODY_PROFILE = axialProfile([
  [-24, 14.4, 1.2, 1.2],
  [-18, 15.2, 2.2, 2.2],
  [-10, 16.0, 2.6, 2.5],
  [-4, 16.8, 3.0, 3.0],
  [2, 17.6, 4.0, 4.0],
  [7, 18.0, 3.6, 3.6],
  [11, 18.2, 3.2, 3.2],
  [14, 17.8, 2.0, 2.0],
]);

function bodyShade(x, y, z, v = 0) {
  const n = hash3(x + 3, y + 11, z + 23);
  if (z < -4 && Math.abs(z) % 4 === 0 && v < 0.35) {
    return PAL.abdomenStripe;
  }
  if (z >= -2 && z <= 8 && v > 0.45 && n > 0.42) {
    return PAL.thoraxGold;
  }
  return n > 0.65 ? PAL.chitinDark : PAL.obsidian;
}

function shadeButterflyWing(x, y, z, ax, zMin, zMax) {
  const spanT = Math.min(1, Math.max(0, (ax - 3) / 30));
  const chordT = Math.min(1, Math.max(0, (z - zMin) / Math.max(1, zMax - zMin)));
  const isEdge = z <= zMin + 1.4 || z >= zMax - 1.4 || ax >= 31;
  // Crisp obsidian-black margin rim studded with cream pearl dots
  if (isEdge) {
    if ((Math.abs(Math.round(z)) + Math.abs(Math.round(ax))) % 4 === 0 && ax >= 12) {
      return PAL.pearlSpot;
    }
    return PAL.obsidian;
  }
  // Radiating dark obsidian wing veins from thoracic root
  const angle = Math.atan2(z - 1, Math.max(1, ax - 2));
  const veinWave = Math.abs(Math.sin(angle * 7.5));
  if (veinWave < 0.095) return PAL.obsidian;

  // Iridescent sky-blue swallowtail ocelli / eyespot bands on outer-mid wing & hindwing lobe
  const foreSpot = Math.hypot(ax - 21, z - 8);
  const hindSpot = Math.hypot(ax - 15, z + 11);
  if (foreSpot < 4.2 || hindSpot < 4.6) {
    const d = Math.min(foreSpot, hindSpot);
    if (d < 1.6) return PAL.skyBright;
    if (d < 3.0) return PAL.skyMain;
    return PAL.skyDeep;
  }
  // Sky-blue iridescent dorsal shimmer crescent near inner hindwing
  if (chordT < 0.34 && spanT > 0.25 && spanT < 0.72) {
    return hash3(x, y, z) > 0.55 ? PAL.skyBright : PAL.skyMain;
  }
  // Warm sunlit orange-gold gradient across primary forewing membrane
  if (spanT < 0.26) return PAL.orangeDeep;
  if (spanT > 0.72) return PAL.goldBright;
  return hash3(x, y, z) > 0.62 ? PAL.sunCream : PAL.orangeMain;
}

function sculptWingSegment(draw, side, xStart, xEnd, yBase, yLift) {
  const steps = Math.abs(xEnd - xStart);
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(xStart + (xEnd - xStart) * t);
    const ax = Math.abs(x);
    const spanT = Math.min(1, Math.max(0, (ax - 3) / 30));
    // Sweeping swallowtail forewing leading edge & scalloped hindwing trailing edge
    const zMax = Math.round(6 + Math.sin(spanT * Math.PI * 0.85) * 14 + spanT * 4);
    const scallop = Math.sin(spanT * Math.PI * 3.0) * 2.2;
    const zMin = Math.round(-6 - Math.sin(spanT * Math.PI * 0.92) * 13 + scallop);
    const yCenter = Math.round(yBase + (yLift - yBase) * t);

    for (let z = zMin; z <= zMax; z++) {
      // Sculpted swallowtail notch cutout between forewing and hindwing near outer margin
      if (ax > 23 && z < -2 && z > -6) continue;
      const thick = ax < 9 && Math.abs(z) < 4 ? 1 : 0;
      for (let dy = -thick; dy <= 0; dy++) {
        const y = yCenter + dy;
        draw.point(x, y, z, shadeButterflyWing(x, y, z, ax, zMin, zMax));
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

function buildBlossomButterfliesRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Delicate nectar-sipping mouth & curled proboscis via oralSculpt
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 17, 9],
    lip: (z) => 17.2 - 0.1 * (z - 9),
    tip: 17,
    skin: (x, y, z, ny) => bodyShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plugs along thorax, head, and segmented abdomen
  const plugHead = loftSocketPlug(BODY_PROFILE, 8, 1, 0.36, 2);
  const plugTail0 = loftSocketPlug(BODY_PROFILE, -4, -1, 0.36, 2);
  const plugTail1 = loftSocketPlug(BODY_PROFILE, -14, -1, 0.36, 2);

  const kernel = rig(id, VOXEL_SIZE, 'avian', rigCtx, {
    oral: { ...mouth.meta, back: 12, tip: 17 },
    limits: BUTTERFLY_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      const flapping = clip === 'fly_flap' || clip === 'takeoff' || clip === 'walk' || clip === 'run' || clip === 'special';
      const flapHz = flapping ? 14.0 : 3.2;
      const flapAmp = flapping ? 0.68 : clip === 'fly_glide' ? 0.12 : 0.24;
      if (n.name.startsWith('wing_')) {
        const phase = n.name.endsWith('_tip') ? 0.55 : n.name.endsWith('_wrist') ? 0.35 : n.name.endsWith('_inner') ? 0.18 : 0;
        n.rotation.z += n.side * flapAmp * Math.sin(t * flapHz - phase);
      } else if (clip === 'graze' && (n.name === 'head' || n.name === 'jaw')) {
        n.rotation.x += 0.28 + 0.08 * Math.sin(4.0 * t);
      }
    },
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return kernel.bone(name, parent, pivot);
      const defaultMat = /^wing_/.test(name) ? 'glaze' : 'scale';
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
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    semRig.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. TORSO (velvety obsidian thorax with golden pollen tufts & tucked fore/hind insect legs, z = -4..8)
  part('torso', 'root', [0, 18, 2], [-7, 10, -7], [7, 23, 10], (draw) => {
    draw.loft(BODY_PROFILE, -4, 8, bodyShade);
    // Subtle tucked slender insect forelegs & hindlegs for authentic 6-legged butterfly silhouette
    for (const s of [-1, 1]) {
      draw.rod([[s * 2.4, 15.0, 5.5, 0.7], [s * 3.8, 12.0, 7.0, 0.55]], PAL.obsidian);
      draw.rod([[s * 2.4, 14.8, -1.5, 0.7], [s * 4.0, 11.8, -3.5, 0.55]], PAL.obsidian);
    }
  });

  // 2. HEAD (large iridescent compound eyes & oralSculpt upper mouth)
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  partEye('head', 'torso', [0, 18, 8], [-6, 13, 6], [6, 23, 16], (draw, setMat, clearMat) => {
    plugHead.draw(draw.loft, PAL.obsidian);
    draw.loft(BODY_PROFILE, 8, 14, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? bodyShade(x, y, z, v) : c;
    });
    mouth.dentition(draw, true);
    // Sealed interior throat bulkhead at z = 10 wrapped in obsidian chitin so zero maroon bleeds
    for (let y = 15; y <= 19; y++) {
      for (let x = -2; x <= 2; x++) draw.point(x, y, 10, mouth.meta.throat);
      draw.point(-3, y, 10, PAL.obsidian);
      draw.point(3, y, 10, PAL.obsidian);
    }
    // Backing throat seal at z = 9 behind eye sockets (z = 10..13) for x = ±2, y = 17..19
    for (const s of [-1, 1]) {
      for (let y = 17; y <= 19; y++) {
        draw.point(s * 2, y, 9, mouth.meta.throat);
        draw.point(s * 3, y, 9, PAL.obsidian);
      }
      draw.point(s * 2, 16, 9, PAL.obsidian);
      draw.point(s * 2, 20, 9, PAL.obsidian);
    }
    for (let x = -2; x <= 2; x++) {
      draw.point(x, 14, 10, PAL.obsidian);
      draw.point(x, 20, 10, PAL.obsidian);
    }
    // Interior-only vaulted palate at z = 14 shielded on +Y, ±X, and +Z by exterior obsidian head contour
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      const roofY = ax === 0 ? 19 : ax === 1 ? 17 : 16;
      for (let y = 13; y < roofY; y++) clearMat(x, y, 14);
      if (ax === 0) {
        draw.point(x, roofY, 14, PAL.palate);
        draw.point(x, roofY + 1, 14, PAL.obsidian);
      } else {
        for (let y = roofY; y <= 19; y++) draw.point(x, y, 14, PAL.obsidian);
      }
    }
    draw.point(0, 19, 15, PAL.obsidian);
    draw.point(0, 20, 15, PAL.obsidian);
    // Large rounded compound eyes with sunlit glint (semantic eyelid rim + exposed cornea)
    for (const s of [-1, 1]) {
      for (let x = Math.min(s * 2, s * 4); x <= Math.max(s * 2, s * 4); x++) {
        for (let y = 17; y <= 21; y++) {
          for (let z = 10; z <= 13; z++) {
            clearMat(x, y, z);
            setMat(x, y, z, 0x161414, 'eyelid_skin');
            const isCore = Math.abs(x) >= 3 && y >= 18 && y <= 20 && z >= 11 && z <= 13;
            if (isCore) {
              const col = (Math.abs(x) === 4 && y === 19 && z === 13) ? PAL.eyeGlint : PAL.eyeAmber;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 21 || y === 17 || z === 10) {
              setMat(x, y, z, PAL.obsidian, 'eyelid_skin');
            }
          }
        }
      }
    }
  });

  // 3. JAW (articulated curled nectar-sipping proboscis carved by oralSculpt)
  partEye('jaw', 'head', [0, 17, 9], [-3, 10, 10], [3, 19, 19], (draw, _setMat, clearMat) => {
    draw.loft(BODY_PROFILE, 10, 14, (x, y, z, v, u, depth) => {
      if (y < 17.2 - 0.1 * (z - 9) && Math.abs(u) >= 0.65) return PAL.obsidian;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.obsidian : c;
    });
    // Delicate spiral curled proboscis unfurling forward and downward
    draw.rod(
      [
        [0, 16.5, 13.5, 0.8],
        [0, 14.5, 16.2, 0.7],
        [0, 12.6, 16.8, 0.7],
        [0, 12.0, 14.8, 0.7],
        [0, 13.4, 14.2, 0.6],
      ],
      PAL.proboscis,
    );
    // Interior-only cupped trough at z = 14 shielded underneath, on sides, and in front by obsidian/proboscis
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      const topY = ax === 2 ? 16 : 14;
      for (let y = topY + 1; y <= 19; y++) clearMat(x, y, 14);
      draw.point(x, 13, 14, PAL.obsidian);
      if (ax === 2) {
        for (let y = 14; y <= 16; y++) draw.point(x, y, 14, PAL.obsidian);
      } else if (ax === 1) {
        draw.point(x, 14, 14, PAL.obsidian);
      } else {
        draw.point(x, 14, 14, PAL.tongue);
      }
    }
    draw.point(0, 14, 15, PAL.proboscis);
  });

  // 4. ANTENNAE (`ear_L`, `ear_R`): Delicate sweeping club-tipped butterfly antennae
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 2, 20, 12], [s * 2 - 9, 17, 9], [s * 2 + 9, 31, 23], (draw) => {
      draw.rod(
        [
          [s * 1.0, 18.8, 10.4, 1.6],
          [s * 2.0, 20.4, 12.2, 1.3],
          [s * 4.5, 24.0, 15.8, 0.85],
          [s * 7.2, 27.5, 19.2, 0.8],
          [s * 8.4, 29.0, 21.0, 1.15], // Clubbed antenna tip
        ],
        (x, y) => (y >= 28 ? PAL.goldBright : PAL.obsidian),
      );
    });
  }

  // 5. SEGMENTED ABDOMEN (`tail_0` -> `tail_1`)
  part('tail_0', 'torso', [0, 17, -4], [-4, 12, -16], [4, 21, -2], (draw) => {
    plugTail0.draw(draw.loft, PAL.obsidian);
    draw.loft(BODY_PROFILE, -14, -4, bodyShade);
  });
  part('tail_1', 'tail_0', [0, 16, -14], [-4, 12, -25], [4, 19, -12], (draw) => {
    plugTail1.draw(draw.loft, PAL.obsidian);
    draw.loft(BODY_PROFILE, -24, -14, bodyShade);
  });

  // 6. FULL 4-SEGMENT ARTICULATED WINGS (`wing_L_shoulder/inner/wrist/tip` & `wing_R_*`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    part(`wing_${side}_shoulder`, 'torso', [s * 3, 19, 2], [s < 0 ? -12 : 2, 16, -18], [s < 0 ? -2 : 12, 24, 18], (draw) => {
      sculptWingSegment(draw, s, s * 3, s * 10, 19, 21);
    });

    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 10, 21, 2], [s < 0 ? -20 : 9, 18, -22], [s < 0 ? -9 : 20, 26, 22], (draw) => {
      sculptWingSegment(draw, s, s * 10, s * 18, 21, 23);
    });

    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 18, 23, 2], [s < 0 ? -27 : 17, 20, -22], [s < 0 ? -17 : 27, 28, 24], (draw) => {
      sculptWingSegment(draw, s, s * 18, s * 25, 23, 25);
    });

    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 25, 25, 2], [s < 0 ? -35 : 24, 22, -16], [s < 0 ? -24 : 35, 30, 24], (draw) => {
      sculptWingSegment(draw, s, s * 25, s * 33, 25, 27);
    });
  }

  // 7. DELICATE DARK CHITIN INSECT LEGS & TARSI FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 2.8;
    const uLoX = s < 0 ? -7 : -1;
    const uHiX = s < 0 ? 1 : 7;
    const lLoX = s < 0 ? -7 : 0;
    const lHiX = s < 0 ? 0 : 7;

    part(`leg_${side}1_upper`, 'torso', [s * 2, 16, 2], [uLoX, 7, -3], [uHiX, 20, 7], (draw) => {
      draw.rod([[s * 1.0, 18.0, 2.0, 1.8], [lx, 14.5, 2.0, 1.3], [lx + s * 1.4, 9.0, 2.6, 1.0]], PAL.obsidian);
    });

    part(`leg_${side}1_lower`, `leg_${side}1_upper`, [s * 4, 9, 3], [lLoX, 2, -2], [lHiX, 12, 7], (draw) => {
      draw.rod([[lx + s * 1.2, 10.2, 2.5, 1.0], [lx + s * 1.4, 9.2, 2.6, 0.9], [lx + s * 2.0, 3.0, 3.0, 0.85]], PAL.chitinDark);
    });

    const fLoX = s < 0 ? -8 : 0;
    const fHiX = s < 0 ? 0 : 8;
    part(`leg_${side}1_foot`, `leg_${side}1_lower`, [s * 5, 3, 3], [fLoX, 0, -2], [fHiX, 6, 8], (draw) => {
      // Slender dark chitin tarsus & twin delicate insect claws flush at y = 0..1 (survives LOD1 step=2)
      draw.rod([[lx + s * 2.0, 4.5, 3.0, 0.95], [lx + s * 2.0, 3.0, 3.0, 0.85], [lx + s * 2.0, 1.0, 3.8, 0.85]], PAL.obsidian);
      draw.rod([[lx + s * 2.0, 0.8, 3.4, 0.8], [lx + s * 1.4, 0.5, 5.2, 0.65]], PAL.chitinDark);
      draw.rod([[lx + s * 2.0, 0.8, 3.4, 0.8], [lx + s * 2.7, 0.5, 5.0, 0.65]], PAL.chitinDark);
      draw.point(Math.round(lx + s * 2.0), 0, 3, PAL.obsidian);
      draw.point(Math.round(lx + s * 2.0), 0, 4, PAL.obsidian);
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;

  // Tag Skill 13 glossy glaze channel onto all 8 butterfly wing segments
  for (const side of ['L', 'R']) {
    for (const seg of ['shoulder', 'inner', 'wrist', 'tip']) {
      applyMaterialChannel(handle.joints[`wing_${side}_${seg}`], 'glaze');
    }
  }

  // Post-driver hover-flutter overlay so `walk`/`run` actively flap wings & bob body (CreatureActions tucks wings when air=0)
  const applyHoverFlutter = (joints, t, clip) => {
    const a = String(clip || 'idle').toLowerCase();
    if (a !== 'walk' && a !== 'run' && a !== 'backstep') return;
    const jmap = Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
    const phase = t * (a === 'run' ? 17.5 : 14.0);
    const wave = Math.sin(phase);
    const touched = [];
    const torso = jmap.torso;
    if (torso) {
      torso.position.y = torso.pivotLocal.y + 0.030 * (0.55 - 0.45 * Math.cos(phase));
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
      if (sh) { sh.rotation.y = s * 0.06; sh.rotation.z = s * (0.04 + 0.82 * wave); sh.rotation.x = 0.10 * Math.cos(phase); touched.push(sh); }
      if (inn) { inn.rotation.y = 0; inn.rotation.z = s * 0.46 * Math.sin(phase - 0.35); touched.push(inn); }
      if (wr) { wr.rotation.y = 0; wr.rotation.z = s * 0.34 * Math.sin(phase - 0.65); touched.push(wr); }
      if (tp) { tp.rotation.y = 0; tp.rotation.z = s * 0.26 * Math.sin(phase - 0.90); touched.push(tp); }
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
  handle.animate = function animateButterfly(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyHoverFlutter(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindButterflyMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateButterfly(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyHoverFlutter(driver.handle.joints, t, clip);
      return res;
    };
    return driver;
  };

  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildBlossomButterfliesRig(ASSET_ID, ctx);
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

const BUTTERFLY_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '花丛彩蝶群',
  nameEn: 'Wildflower Meadow Butterfly Cluster',
  rigCategory: 'avian',
  sizeTier: 'tiny_critter',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildBlossomButterfliesRig(ASSET_ID, {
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
  name: '花丛彩蝶群',
  nameEn: 'Wildflower Meadow Butterfly Cluster',
  lore: '晴朗白昼翩跹于山坡野花灌丛间的斑斓粉蝶与凤蝶群，翅膀兼具橙金与天蓝花纹，轮流停驻花蕊吸食花蜜。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'concord_emerald_bough',
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'alpine_arid_nocturnal', 'butterflies', 'iridescent_scale']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 64,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['iridescent_scale', 'opaque_voxel']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.3,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'blossom_butterflies',
    animateStates: AVAILABLE_ACTIONS,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: BUTTERFLY_ARCHETYPE_INSTANCE,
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
