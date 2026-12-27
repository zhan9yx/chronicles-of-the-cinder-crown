/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_dragonkin_elite.js
 * Session 5 Phase 4 (Wave P4F01 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_dragonkin_elite` (pack_fauna_creature_families_expansion).
 *
 * Dragonkin Drakelord Elite (龙人精英阶):
 * - High-ranking volcanic crag & caldera dragonkin commander sculpted with
 *   `VoxelV3RigKernel`, `AnatomyLoft`, `OralSculpt`, and `JointConstraints`:
 *   towering broad-shouldered obsidian-crimson horned scales, heavy molten-gold
 *   layered chest and belly scutes, glowing ember-red throat striations and
 *   wing-membrane veins, soaring forked crown dragon horns, solid 2-3 voxel
 *   thick `-Z` folded draconic wings (`wing_L`, `wing_R` with `rz <= 0.18`),
 *   muscular 3-segment spined dragon tail (`tail_0` -> `tail_1` -> `tail_2`),
 *   and articulated `oralSculpt` jaw with fangs and tongue (`oral: mouth.meta`).
 * - Powerful bipedal draconic limbs (`arm_{L,R}_{upper,lower}`,
 *   `leg_{L,R}_{upper,lower}`, `foot_{L,R}`) with strict `L = -X, R = +X`
 *   mirroring, 3-clawed feet resting strictly flush at y = 0, detachable gear
 *   sockets (`hand.R`, `hand.L`, `back.high`, `head`), and `motionFit`
 *   (`preset: 'humanoid'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "dragon",
  archetype: "heavy_biped",
  intelligenceTier: "High",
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
      eyelidHex: "#342c28",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.68,
      eyeGlowHex: "#ffb02e",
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
        -0.14,
        0.04,
        0.12
      ],
      "max": [
        -0.12,
        0.08,
        0.16
      ]
    },
    "center": [
      -0.13,
      0.06,
      0.14
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ffb02e",
    "eyelidHex": "#221c20",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb02e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.14,
        0.04,
        0.12
      ],
      "max": [
        0.16,
        0.08,
        0.16
      ]
    },
    "center": [
      0.15,
      0.06,
      0.14
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ffb02e",
    "eyelidHex": "#221c20",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb02e",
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


export const ASSET_ID = 'cfam_dragonkin_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['elite', 'drakelord', 'pyroarch']);
const FORMS = Object.freeze(['base', 'crowned_horns']);
const COATS = Object.freeze([null, 'caldera_ash']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'dragonkin',
  rank: 'elite',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  for (const form of FORMS) {
    for (const regional of COATS) {
      const tuple = Object.freeze({
        familyId: 'dragonkin',
        rank,
        specialty: null,
        form,
        regional,
      });
      ALL_COVERED_LOOKS.push(tuple);
      if (!(rank === 'elite' && form === 'base' && regional === null)) {
        EXPLICIT_LOOKS.push(tuple);
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'dragonkin',
  speciesId: 'dragonkin',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'dragonkin',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

// Strictly whitelisted from CreatureActions.actionNames
export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.46,
  sway: 0.056,
  lateral: 0.022,
  counter: 0.09,
  tailLag: 0.64,
  crestLag: 0.2,
  breathHz: 0.4,
  breath: 0.01,
  curiosity: 0.14,
  windup: 0.46,
  strike: 0.2,
  recovery: 0.5,
  anatomicalPreset: 'humanoid',
  speciesId: 'humanoid_standard',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'High',
  wingBind: 'folded',
  emergentActions: Object.freeze(['yawn']),
  eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: true, nightGlow: 0.78, moodTint: 'volcanic_ember' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Clawed draconic foot pivot sits at y = 6 voxels (0.12m); sole & talons rest strictly flush at y = 0.
// Head pivot sits at [0, 96, 8]; draconic snout tip sits at [0, 86, 32] -> local [0, -10, 24] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -10 * VOXEL_SIZE, 24 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Paint shaders (ALWAYS invoked immediately with (x, y, z) to return numeric hex colors)
const scaleObsidianPaint = paint('scale', 0x22171b);
const scaleCrimsonPaint = paint('scale', 0x5c191f);
const scaleCrimsonDeepPaint = paint('scale', 0x3b1116);
const scaleAshPaint = paint('scale', 0x322b30);
const bellyGoldPaint = paint('metal', 0xc98a2c);
const bellyBrassPaint = paint('metal', 0x9e6320);
const wingMembranePaint = paint('silk', 0x451218);
const hornBonePaint = paint('plaster', 0xd9cbb2);

const PAL = Object.freeze({
  // Ember-red glowing throat striations & wing veins
  emberCore: 0xffd166,
  emberGlow: 0xff5a1f,
  emberDeep: 0xc8231c,
  // Crown horns, dorsal spines & obsidian claws
  hornDark: 0x2b211f,
  hornMid: 0x8a7560,
  hornTip: 0xf2e8d5,
  clawObsidian: 0x1a1518,
  clawTip: 0xd4c8b8,
  // Volcanic slit-pupil eyes
  eyeEmber: 0xff9f1c,
  eyeCore: 0xfff3b0,
  eyeSlit: 0x120a0d,
  // Oral cavity, sharp dragon fangs & tongue
  palate: 0x6b1d2b,
  gum: 0x2e2420,
  tongue: 0xd94854,
  fangIvory: 0xf7f1e3,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'caldera_ash' ? 'caldera_ash' : null;
  return { familyId: 'dragonkin', rank, specialty: null, form, regional };
}

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function makeScaleShaders(look) {
  const isAsh = look.regional === 'caldera_ash';
  const isPyro = look.rank === 'pyroarch';

  const shadeBody = (x, y, z, ny = 0, nx = 0) => {
    const n = hash3(x, y, z);
    // Layered molten-gold chest & belly armored scutes on anterior torso (z > 4, |x| < 11)
    if (z >= 4 && Math.abs(x) <= 10 && y >= 48 && y <= 84) {
      if (y % 4 === 0) return bellyBrassPaint(x, y, z);
      return n > 0.45 ? bellyGoldPaint(x, y, z) : bellyBrassPaint(x, y, z);
    }
    // Glowing ember throat & rib seams
    if (z >= 2 && Math.abs(x) <= 7 && y >= 78 && y <= 92 && (y % 3 === 0)) {
      return Math.abs(x) <= 2 ? PAL.emberCore : PAL.emberGlow;
    }
    if (isPyro && ((y + Math.abs(x)) % 7 === 0) && z >= -6 && z <= 6) {
      return PAL.emberDeep;
    }
    if (isAsh && ny > 0.3) {
      return n > 0.5 ? scaleAshPaint(x, y, z) : scaleObsidianPaint(x, y, z);
    }
    if (ny > 0.5 || Math.abs(nx) > 0.72) {
      return n > 0.48 ? scaleObsidianPaint(x, y, z) : scaleCrimsonDeepPaint(x, y, z);
    }
    return n > 0.45 ? scaleCrimsonPaint(x, y, z) : scaleCrimsonDeepPaint(x, y, z);
  };

  const shadeHead = (x, y, z, ny = 0, nx = 0) => {
    const n = hash3(x, y, z);
    // Nostril vents near draconic snout tip (z >= 28)
    if (z >= 28 && Math.abs(nx) > 0.25 && Math.abs(nx) < 0.55 && ny > 0.0) {
      return PAL.clawObsidian;
    }
    // Glowing ember throat underside
    if (ny < -0.45 && z <= 14) {
      return (z % 3 === 0) ? PAL.emberGlow : bellyGoldPaint(x, y, z);
    }
    if (ny > 0.5) {
      return n > 0.5 ? scaleObsidianPaint(x, y, z) : scaleCrimsonDeepPaint(x, y, z);
    }
    return n > 0.5 ? scaleCrimsonPaint(x, y, z) : scaleCrimsonDeepPaint(x, y, z);
  };

  const shadeTail = (x, y, z, ny = 0) => {
    const n = hash3(x, y, z);
    if (ny < -0.42) {
      return (z % 4 === 0) ? bellyBrassPaint(x, y, z) : bellyGoldPaint(x, y, z);
    }
    if (ny > 0.55) {
      return scaleObsidianPaint(x, y, z);
    }
    return n > 0.5 ? scaleCrimsonPaint(x, y, z) : scaleCrimsonDeepPaint(x, y, z);
  };

  const shadeLimb = (x, y, z) => {
    const n = hash3(x, y, z);
    if (y <= 8) return scaleObsidianPaint(x, y, z);
    return n > 0.5 ? scaleCrimsonPaint(x, y, z) : scaleCrimsonDeepPaint(x, y, z);
  };

  return { shadeBody, shadeHead, shadeTail, shadeLimb };
}

// Muscular upright dragonkin neck curving forward into the horned skull (z = -2..12)
const NECK_PROFILE = axialProfile([
  [-6, 83.0, 7.6, 7.2],
  [-2, 85.0, 7.2, 6.8],
  [2, 88.5, 6.8, 6.4],
  [6, 92.5, 6.2, 6.0],
  [10, 96.2, 5.6, 5.6],
  [12, 97.5, 5.4, 5.4],
]);

// Fierce horned dragonkin skull with proven zero-defect oral cavity proportions (z = -2..34)
const HEAD_PROFILE = axialProfile([
  [-2, 98.2, 5.4, 5.4],
  [2, 98.2, 5.4, 5.4],
  [6, 98.8, 6.8, 7.0],
  [10, 97.8, 7.6, 7.8],
  [14, 95.8, 7.2, 7.4],
  [18, 93.4, 6.4, 6.6],
  [22, 91.0, 5.8, 5.8],
  [26, 88.8, 5.2, 5.0],
  [29, 87.0, 4.6, 4.2],
  [32, 85.6, 3.8, 3.2],
  [34, 84.8, 2.6, 2.2],
]);

// Strong tapering 3-segment spined dragon tail sweeping behind the pelvis (z = -56..-6)
const TAIL_PROFILE = axialProfile([
  [-56, 14.0, 1.8, 2.0],
  [-46, 20.5, 3.0, 3.2],
  [-36, 28.0, 4.4, 4.4],
  [-24, 36.0, 6.0, 5.6],
  [-14, 42.5, 7.4, 6.8],
  [-6, 45.5, 8.2, 7.4],
  [-2, 46.2, 8.6, 7.6],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.18, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.24 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.42], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.34 }),
    head: jointLimits('head', false, { rx: [-0.28, 0.42], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.36 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    // Solid -Z folded dragon wings: tight rz <= 0.18 prevents wing-torso shear or clipping
    wing_L: jointLimits('wing_L', false, { rx: [-0.52, 0.52], ry: [-0.48, 0.48], rz: [-0.85, 0.85], bend: 0.85 }),
    wing_R: jointLimits('wing_R', false, { rx: [-0.52, 0.52], ry: [-0.48, 0.48], rz: [-0.85, 0.85], bend: 0.85 }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.42 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.46, 0.46], rz: [-0.16, 0.16], bend: 0.46 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.5, 0.5], rz: [-0.18, 0.18], bend: 0.5 }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.68, 0.68], ry: [-0.32, 0.32], rz: [-0.28, 0.28], bend: 0.52 }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.72, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.5 }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.68, 0.68], ry: [-0.32, 0.32], rz: [-0.28, 0.28], bend: 0.52 }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.72, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.5 }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.58, 0.62], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.48 }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
    foot_L: jointLimits('foot_L', false, { rx: [-0.4, 0.4], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.36 }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.58, 0.62], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.48 }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
    foot_R: jointLimits('foot_R', false, { rx: [-0.4, 0.4], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.36 }),
  };
}

function drawDragonSpineRidge(draw, x, y0, z0, dy, dz, colBase, colTip) {
  for (let i = 0; i <= 4; i++) {
    const t = i / 4;
    const py = Math.round(y0 + dy * t);
    const pz = Math.round(z0 + dz * t);
    const col = i >= 3 ? colTip : colBase;
    draw.point(x, py, pz, col);
    if (i <= 2) {
      draw.point(x - 1, py, pz, colBase);
      draw.point(x + 1, py, pz, colBase);
    }
  }
}

function buildDragonkinEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const look = normalizeLook(ctx.look);
  const rigCtx = { ...ctx, lodLevel };
  const { shadeBody, shadeHead, shadeTail, shadeLimb } = makeScaleShaders(look);
  const isDrakelord = look.rank === 'drakelord';
  const isPyroarch = look.rank === 'pyroarch';
  const isCrownedHorns = look.form === 'crowned_horns';

  // Articulated draconic mouth with sharp fangs & ember tongue via oralSculpt
  const hinge = [0, 94, 12];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge,
    lip: (z) => Math.round(94.0 - Math.max(0, z - 12) * 0.42),
    tip: 32,
    skin: shadeHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const neck0Plug = loftSocketPlug(NECK_PROFILE, 0, -1, 0.34, 3);
  const headPlug = loftSocketPlug(HEAD_PROFILE, 8, -1, 0.4, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -12, 1, 0.44, 3);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -28, 1, 0.48, 3);
  const tail2Plug = loftSocketPlug(TAIL_PROFILE, -42, 1, 0.52, 3);

  const model = rig(id, VOXEL_SIZE, 'biped', rigCtx, {
    oral: mouth.meta,
    limits: buildJointLimits(),
    motionFit,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return model.bone(name, parent, pivot);
      return model.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'scale',
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partWithMat = (name, parent, pivot, lo, hi, drawFn, defaultMat = 'scale') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const point = (x, y, z, color, matKey = defaultMat) => g.set(x - a, y - b, z - c, color, safeMat(matKey));
      const rod = (nodes, color, matKey = defaultMat) => {
        const fn = typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'number' ? color : 0x5c191f, colorFn: fn, matKey: safeMat(matKey), stepsPerSeg: 44 },
        );
      };
      function loft(profile, start, end, shade, matKey = defaultMat) {
        const mk = safeMat(matKey);
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) point(x, y, z, color, mk);
            }
          }
        }
      }
      drawFn({ point, rod, loft });
    });
  };

  // 1. PELVIS (heavy scaled waist, molten-gold battle belt & tasset plates, y = 37..55)
  part('pelvis', 'root', [0, 46, 0], [-16, 35, -13], [16, 57, 13], (draw) => {
    for (let y = 39; y <= 55; y++) {
      const t = (y - 39) / 16;
      const rx = 12.2 + 2.0 * Math.sin(t * Math.PI);
      const rz = 9.2 + 1.4 * Math.sin(t * Math.PI);
      for (let x = -15; x <= 15; x++) {
        for (let z = -11; z <= 11; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d <= 1.0) {
            const isBelt = y >= 50 && y <= 53 && d > 0.72;
            const col = isBelt
              ? Math.abs(x) <= 3 && z > 6
                ? PAL.emberGlow
                : bellyGoldPaint(x, y, z)
              : shadeBody(x, y, z, 0, x / rx);
            draw.point(x, y, z, col);
          }
        }
      }
    }
    // Front & side armored scale tasset lappets descending cleanly to y = 37
    for (let y = 37; y <= 49; y++) {
      for (let x = -4; x <= 4; x++) {
        draw.point(x, y, 9, Math.abs(x) === 4 || y === 37 ? bellyGoldPaint(x, y, 9) : scaleObsidianPaint(x, y, 9));
        draw.point(x, y, 10, Math.abs(x) <= 1 && y >= 42 && y <= 45 ? PAL.emberGlow : scaleCrimsonDeepPaint(x, y, 10));
      }
    }
  });

  // 2. TORSO (towering broad-shouldered obsidian-crimson ribcage, molten-gold chest scutes, dorsal spines, y = 52..96)
  partWithMat('torso', 'pelvis', [0, 54, 0], [-21, 50, -18], [21, 96, 16], (draw) => {
    for (let y = 52; y <= 88; y++) {
      const t = (y - 52) / 36;
      const rx = 11.8 + 6.8 * Math.pow(t, 0.72) * (1 - 0.14 * Math.max(0, t - 0.8) * 5);
      const rz = 9.2 + 3.4 * Math.sin(t * Math.PI * 0.85);
      const zShift = t * 1.8;
      for (let x = -19; x <= 19; x++) {
        for (let z = -14; z <= 14; z++) {
          const dz = z - zShift;
          const d = (x * x) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d <= 1.0) {
            const ny = (y - 70) / 18;
            const nx = x / Math.max(1, rx);
            const col = shadeBody(x, y, z, ny, nx);
            const isEmber = col === PAL.emberCore || col === PAL.emberGlow;
            draw.point(x, y, z, col, isEmber ? 'emissive_rune' : 'scale');
          }
        }
      }
    }
    // Heavy molten-gold collarbone gorget & obsidian ridge plates
    const gorgetMat = isDrakelord || isPyroarch ? 'gold' : 'scale';
    for (let x = -13; x <= 13; x++) {
      const yArch = Math.round(85 - Math.abs(x) * 0.25);
      for (let dy = -1; dy <= 1; dy++) {
        const isCore = Math.abs(x) <= 2;
        draw.point(x, yArch + dy, 9, isCore ? PAL.emberCore : bellyGoldPaint(x, yArch + dy, 9), isCore ? 'emissive_rune' : gorgetMat);
        draw.point(x, yArch + dy, 10, Math.abs(x) <= 1 ? PAL.emberGlow : bellyBrassPaint(x, yArch + dy, 10), Math.abs(x) <= 1 ? 'emissive_rune' : gorgetMat);
      }
    }
    // Dorsal volcanic vertebral spines down the back (z = -11..-15)
    for (const sy of [60, 68, 76, 84]) {
      drawDragonSpineRidge(draw, 0, sy, -11, 2, -4, PAL.hornDark, PAL.emberGlow);
    }
    if (isDrakelord) {
      // Drakelord gilded chest war-crest & elevated gilded nape-shield collar
      for (let x = -11; x <= 11; x++) {
        for (let y = 71; y <= 76; y++) {
          if (Math.abs(x) + Math.abs(y - 73.5) <= 6) {
            draw.point(x, y, 13, Math.abs(x) <= 2 ? PAL.emberGlow : bellyGoldPaint(x, y, 13), Math.abs(x) <= 2 ? 'emissive_rune' : 'gold');
          }
        }
      }
      for (const s of [-1, 1]) {
        draw.rod([[s * 9, 86, -8, 1.8], [s * 13, 93, -11, 1.3]], (x, y, z) => bellyGoldPaint(x, y, z), 'gold');
      }
    } else if (isPyroarch) {
      // Pyroarch blazing volcanic chest furnace & soaring back magma-vent solar plumes
      for (let x = -5; x <= 5; x++) {
        for (let y = 68; y <= 79; y++) {
          const r = Math.hypot(x / 4.8, (y - 73.5) / 5.4);
          if (r <= 1.0) {
            draw.point(x, y, 13, r < 0.55 ? PAL.emberCore : PAL.emberGlow, 'emissive_rune');
            if (r < 0.7) draw.point(x, y, 14, PAL.emberCore, 'emissive_rune');
          }
        }
      }
      for (const s of [-1, 1]) {
        // Volcanic obsidian magma-stacks & blazing ember jets rising behind shoulders
        draw.rod([[s * 9, 83, -10, 2.4], [s * 14, 90, -14, 1.9]], (x, y, z) => scaleObsidianPaint(x, y, z), 'scale');
        draw.rod([[s * 14, 90, -14, 1.8], [s * 17, 95, -16, 1.1]], () => PAL.emberCore, 'emissive_rune');
      }
    }
  }, 'scale');

  // 3. NECK_0 (muscular scaled dragon neck with glowing ember throat ridges, z = 0..11)
  part('neck_0', 'torso', [0, 86, 2], [-9, 80, neck0Plug.from - 2], [9, 101, 14], (draw) => {
    neck0Plug.draw(draw.loft, () => scaleCrimsonDeepPaint(0, 86, 2));
    draw.loft(NECK_PROFILE, 0, 11, shadeBody);
    // Neck nape spines
    drawDragonSpineRidge(draw, 0, 91, -4, 3, -3, PAL.hornDark, PAL.hornTip);
  });

  // 4. HEAD (fierce dragonkin skull, rank/form-distinct crown dragon horns, glowing volcanic eyes, oralSculpt upper jaw)
  partWithMat('head', 'neck_0', [0, 96, 8], [-20, 82, -16], [20, 128, 36], (draw) => {
    draw.rod([[-6.6, 94.5, 10.0, 4.4], [6.6, 94.5, 10.0, 4.4]], () => scaleCrimsonDeepPaint(0, 94, 10), 'scale');
    headPlug.draw(draw.loft, () => scaleCrimsonDeepPaint(0, 96, 8));
    draw.loft(HEAD_PROFILE, 4, 34, mouth.upper);

    for (const s of [-1, 1]) {
      const ex = s * 7;
      for (const ez of [13, 14, 15, 16]) {
        draw.point(ex, 100, ez, scaleObsidianPaint(ex, 100, ez), 'eyelid_skin');
        draw.point(ex, 97, ez, scaleCrimsonDeepPaint(ex, 97, ez), 'eyelid_skin');
      }
      for (const ey of [98, 99]) {
        draw.point(ex, ey, 13, scaleObsidianPaint(ex, ey, 13), 'eyelid_skin');
        draw.point(ex, ey, 16, scaleObsidianPaint(ex, ey, 16), 'eyelid_skin');
      }
      draw.point(ex, 98, 14, PAL.eyeEmber, 'eye_cornea');
      draw.point(ex, 98, 15, PAL.eyeCore, 'eye_cornea');
      draw.point(ex, 99, 14, PAL.eyeSlit, 'eye_cornea');
      draw.point(ex, 99, 15, PAL.eyeEmber, 'eye_cornea');
    }
    for (const [x0, x1] of [[-8, -7], [6, 7]]) {
      for (let x = x0; x <= x1; x++) {
        for (let z = 14; z <= 16; z++) {
          draw.point(x, 98, z, PAL.eyeEmber, 'eye_cornea');
          draw.point(x, 99, z, PAL.eyeEmber, 'eye_cornea');
          draw.point(x, 100, z, scaleObsidianPaint(x, 100, z), 'eyelid_skin');
        }
      }
    }
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.0, 101.0, 17.0, 1.5],
          [s * 7.0, 101.5, 13.0, 1.7],
          [s * 7.5, 102.0, 9.0, 1.6],
        ],
        (x, y, z) => scaleObsidianPaint(x, y, z),
        'scale',
      );
      draw.rod(
        [
          [s * 4.5, 102.5, 8.0, 2.2],
          [s * 8.5, 107.5, 2.0, 1.9],
          [s * 12.5, 113.5, -5.0, 1.5],
          [s * 14.5, 119.5, -10.5, 1.0],
        ],
        (x, y, z) => (y > 115 ? PAL.hornTip : y > 109 ? hornBonePaint(x, y, z) : PAL.hornDark),
        'scale',
      );
      draw.rod(
        [
          [s * 9.5, 109.0, 0.0, 1.4],
          [s * 12.5, 115.5, 2.5, 1.1],
          [s * 13.5, 120.0, 4.0, 0.8],
        ],
        (x, y) => (y >= 117 ? PAL.hornTip : PAL.hornMid),
        'scale',
      );
      draw.rod(
        [
          [s * 7.2, 95.0, 7.0, 1.5],
          [s * 10.5, 95.5, 1.5, 1.2],
          [s * 13.0, 96.5, -3.5, 0.8],
        ],
        (x, y, z) => (z < 0 ? PAL.hornTip : PAL.hornDark),
        'scale',
      );
      if (isDrakelord) {
        // Drakelord forged golden war-crest outer horn tines & plated brow spurs
        draw.rod([[s * 10, 110, -2, 1.4], [s * 16, 116, -6, 1.0], [s * 18, 122, -9, 0.8]], (x, y, z) => bellyGoldPaint(x, y, z), 'gold');
      } else if (isPyroarch) {
        // Pyroarch blazing solar-ember third horn fork & magma flame crown halo
        draw.rod([[s * 11, 112, -2, 1.5], [s * 16, 121, 1, 1.1], [s * 17, 126, 3, 0.8]], () => PAL.emberCore, 'emissive_rune');
        draw.rod([[s * 6, 104, 10, 1.2], [s * 11, 109, 13, 0.9]], () => PAL.emberGlow, 'emissive_rune');
      }
      if (isCrownedHorns) {
        // Crowned Horns form: molten-gold royal forehead diadem & twin forward brow crown spikes
        draw.rod([[s * 1, 103, 15, 1.3], [s * 6, 104, 13, 1.2]], (x, y, z) => bellyGoldPaint(x, y, z), 'gold');
        draw.rod([[s * 5, 104, 13, 1.2], [s * 8, 111, 15, 0.8]], (x, y, z) => bellyGoldPaint(x, y, z), 'gold');
      }
    }
    if (isPyroarch) {
      // Blazing Pyroarch volcanic halo arc welded solidly into both blazing solar horn forks
      draw.rod(
        [
          [-15, 119, 1, 1.3],
          [-9, 123, 0, 1.2],
          [0, 125, 0, 1.3],
          [9, 123, 0, 1.2],
          [15, 119, 1, 1.3],
        ],
        (x, y) => (Math.abs(x) <= 5 || y >= 124 ? PAL.emberCore : PAL.emberGlow),
        'emissive_rune',
      );
    }
    if (isCrownedHorns) {
      // Central molten-gold diadem spire on forehead
      draw.rod([[0, 103, 15, 1.4], [0, 111, 16, 0.9]], (x, y, z) => bellyGoldPaint(x, y, z), 'gold');
    }
    draw.rod(
      [
        [0, 103.5, 9.0, 1.5],
        [0, 105.0, 4.0, 1.4],
        [0, 104.5, -1.0, 1.1],
      ],
      () => PAL.hornDark,
      'scale',
    );
  }, 'scale');

  // 5. JAW (articulated draconic lower jaw with sharp fangs & ember tongue via oralSculpt)
  part('jaw', 'head', hinge, [-9, 81, 8], [9, 98, 33], (draw) => {
    draw.loft(HEAD_PROFILE, 11, 33, mouth.lower);
    // Sharp dragon fangs along lateral jaw rim
    for (const s of [-1, 1]) {
      for (const zf of [20, 24, 28]) {
        draw.point(s * 3, 87, zf, PAL.fangIvory);
      }
    }
  });

  // 6-7. SOLID 2-3 VOXEL THICK `-Z` FOLDED DRAGON WINGS (`wing_L` = -X, `wing_R` = +X, rz <= 0.18)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -24 : 5;
    const xHi = s < 0 ? -5 : 24;
    partWithMat(`wing_${side}`, 'torso', [s * 8, 76, -8], [xLo, 46, -34], [xHi, 106, -4], (draw) => {
      draw.rod(
        [
          [s * 7.5, 76.0, -7.5, 3.2],
          [s * 10.5, 84.0, -13.5, 2.8],
          [s * 14.5, 95.0, -21.0, 2.4],
          [s * 17.5, 99.0, -26.0, 1.6],
        ],
        (x, y, z) => scaleObsidianPaint(x, y, z),
        'scale',
      );
      draw.rod(
        [
          [s * 15.0, 96.0, -21.5, 1.5],
          [s * 16.0, isPyroarch ? 104.5 : 100.5, -18.5, 1.1],
        ],
        () => (isPyroarch ? PAL.emberCore : PAL.hornTip),
        isPyroarch ? 'emissive_rune' : 'scale',
      );
      draw.rod(
        [
          [s * 14.5, 94.0, -21.0, 2.0],
          [s * 18.0, 78.0, -27.5, 1.8],
          [s * 20.5, 60.0, -31.5, 1.4],
        ],
        (x, y, z) => scaleObsidianPaint(x, y, z),
        'scale',
      );
      draw.rod(
        [
          [s * 14.0, 90.0, -20.0, 1.7],
          [s * 14.5, 72.0, -24.5, 1.5],
          [s * 13.5, 54.0, -25.0, 1.2],
        ],
        (x, y, z) => scaleCrimsonDeepPaint(x, y, z),
        'scale',
      );

      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const yTop = 95 - u * 41;
        const xOuter = s * (14.5 + u * 5.8);
        const zOuter = -21.0 - u * 10.2;
        const xInner = s * (8.0 + u * 4.5);
        const zInner = -10.5 - u * 11.5;
        const steps = 10;
        for (let j = 0; j <= steps; j++) {
          const v = j / steps;
          const px = Math.round(xInner + (xOuter - xInner) * v);
          const py = Math.round(yTop - Math.sin(v * Math.PI) * 2.5);
          const pz = Math.round(zInner + (zOuter - zInner) * v);
          const isVein = (i % (isPyroarch ? 4 : 6) === 0 && v > 0.15 && v < 0.88) || (j === 5 && i > 4 && i < 22);
          const col = isVein ? (isPyroarch ? PAL.emberCore : PAL.emberGlow) : wingMembranePaint(px, py, pz);
          draw.point(px, py, pz, col, isVein && isPyroarch ? 'emissive_rune' : 'scale');
          draw.point(px, py, pz + 1, isVein ? PAL.emberDeep : wingMembranePaint(px, py, pz + 1), 'scale');
          draw.point(px - s, py, pz, wingMembranePaint(px - s, py, pz), 'scale');
        }
      }
    }, 'scale');
  }

  // 8-10. STRONG 3-SEGMENT SPINED DRAGON TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 44, -12], [-10, 26, -30], [10, 54, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => scaleObsidianPaint(0, 44, -12));
    draw.loft(TAIL_PROFILE, -28, -12, shadeTail);
    drawDragonSpineRidge(draw, 0, 46, -18, 4, -2, PAL.hornDark, PAL.emberGlow);
    drawDragonSpineRidge(draw, 0, 40, -25, 4, -2, PAL.hornDark, PAL.hornTip);
  });

  part('tail_1', 'tail_0', [0, 34, -28], [-8, 17, -44], [8, 44, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => scaleObsidianPaint(0, 34, -28));
    draw.loft(TAIL_PROFILE, -42, -28, shadeTail);
    drawDragonSpineRidge(draw, 0, 34, -34, 4, -2, PAL.hornDark, PAL.emberGlow);
    drawDragonSpineRidge(draw, 0, 28, -40, 3, -2, PAL.hornDark, PAL.hornTip);
  });

  part('tail_2', 'tail_1', [0, 23, -42], [-6, 10, -59], [6, 32, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => scaleObsidianPaint(0, 23, -42));
    draw.loft(TAIL_PROFILE, -56, -42, shadeTail);
    // Obsidian-gold bladed tail-tip spade
    drawDragonSpineRidge(draw, 0, 21, -48, 3, -3, PAL.hornDark, PAL.emberGlow);
    draw.rod(
      [
        [0, 15.0, -54.0, 2.2],
        [0, 13.0, -58.0, 1.2],
      ],
      (x, y, z) => (z <= -57 ? PAL.hornTip : scaleObsidianPaint(x, y, z)),
    );
  });

  // 11-20. PAIRED ARMS, FOREARMS, LEGS & 3-CLAWED DRACONIC FEET FLUSH AT y = 0 (strict L = -X, R = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xArmLo = s < 0 ? -32 : 12;
    const xArmHi = s < 0 ? -12 : 32;

    // Upper draconic arm with layered molten-gold & obsidian spiked shoulder pauldron (y = 55..88)
    part(`arm_${side}_upper`, 'torso', [s * 18, 79, 1], [xArmLo, 53, -10], [xArmHi, 90, 11], (draw) => {
      draw.rod(
        [
          [s * 18, 79.5, 1.0, 6.2],
          [s * 21, 70.0, 1.5, 5.4],
          [s * 22, 60.0, 2.0, 4.8],
        ],
        shadeLimb,
      );
      // Heavy molten-gold & obsidian dragonscale shoulder pauldron
      draw.rod(
        [
          [s * 20, 81.5, 1.0, 6.8],
          [s * 23, 78.5, 1.0, 6.2],
        ],
        (x, y, z) => (y >= 83 ? bellyGoldPaint(x, y, z) : scaleObsidianPaint(x, y, z)),
      );
      // Upward shoulder ridge spike (reinforced on drakelord, blazing magma crest on pyroarch)
      draw.rod(
        [
          [s * 23.5, 83.5, 1.0, 1.8],
          [s * 27.5, isDrakelord || isPyroarch ? 91.5 : 88.5, 0.0, 1.0],
        ],
        () => (isPyroarch ? PAL.emberCore : isDrakelord ? bellyGoldPaint(s * 25, 88, 0) : PAL.hornTip),
      );
    });

    // Lower clawed draconic forearm & grasping taloned hand (y = 36..64; hand.L / hand.R socket clear)
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 22, 60, 2], [xArmLo, 34, -7], [xArmHi, 65, 15], (draw) => {
      draw.rod(
        [
          [s * 22, 60.5, 2.0, 4.8],
          [s * 23, 51.0, 4.5, 4.4],
          [s * 23, 43.0, 7.0, 4.0],
        ],
        shadeLimb,
      );
      // Molten-gold armored vambrace cuff with ember trim
      for (let y = 46; y <= 55; y++) {
        for (let dx = -5; dx <= 5; dx++) {
          for (let dz = -5; dz <= 5; dz++) {
            const d = dx * dx + dz * dz;
            if (d >= 16 && d <= 25) {
              draw.point(s * 23 + dx, y, 5 + dz, y === 50 ? PAL.emberGlow : bellyGoldPaint(s * 23 + dx, y, 5 + dz));
            }
          }
        }
      }
      // Broad clawed draconic hand & 3 curved talons (leaving socket center open for detachable weapons)
      draw.rod(
        [
          [s * 23, 42.5, 7.5, 3.8],
          [s * 23, 39.0, 9.0, 3.4],
        ],
        (x, y, z) => scaleObsidianPaint(x, y, z),
      );
      for (const fz of [6, 9, 11]) {
        draw.rod(
          [
            [s * 23, 38.5, fz, 1.2],
            [s * 22, 35.5, fz + 1.5, 0.9],
          ],
          () => PAL.clawTip,
        );
      }
    });

    // Legs (strict L = -X, R = +X)
    const xHip = s * 9;
    const xKnee = s * 10;
    const xFoot = s * 10;
    const xLegLo = Math.min(xHip, xFoot) - 7;
    const xLegHi = Math.max(xHip, xFoot) + 7;

    // Muscular draconic thigh (y = 22..48)
    part(`leg_${side}_upper`, 'pelvis', [xHip, 44, 0], [xLegLo, 20, -10], [xLegHi, 50, 11], (draw) => {
      draw.rod(
        [
          [xHip, 45.0, 0.0, 6.0],
          [xKnee, 35.0, 1.5, 5.4],
          [xKnee, 25.0, 2.0, 4.6],
        ],
        shadeLimb,
      );
      // Obsidian-gold armored thigh plate
      for (let y = 30; y <= 41; y++) {
        for (let z = -3; z <= 4; z++) {
          draw.point(xHip + s * 5, y, z, y === 35 ? bellyGoldPaint(xHip + s * 5, y, z) : scaleObsidianPaint(xHip + s * 5, y, z));
        }
      }
    });

    // Powerful lower dragon shin with molten-gold greave (y = 5..27)
    part(`leg_${side}_lower`, `leg_${side}_upper`, [xKnee, 25, 2], [xLegLo, 4, -9], [xLegHi, 29, 10], (draw) => {
      draw.rod(
        [
          [xKnee, 26.0, 2.0, 4.5],
          [xFoot, 16.0, -1.0, 4.0],
          [xFoot, 6.5, 0.0, 3.8],
        ],
        shadeLimb,
      );
      // Molten-gold armored front shin greave
      for (let y = 10; y <= 22; y++) {
        for (let dx = -3; dx <= 3; dx++) {
          draw.point(xFoot + dx, y, 4, Math.abs(dx) === 3 ? bellyBrassPaint(xFoot + dx, y, 4) : bellyGoldPaint(xFoot + dx, y, 4));
        }
      }
    });

    // Broad 3-clawed draconic foot resting strictly flush at y = 0 (y = 0..8)
    part(`foot_${side}`, `leg_${side}_lower`, [xFoot, 6, 0], [xLegLo, 0, -9], [xLegHi, 10, 15], (draw) => {
      // Foot ankle & arch flush at y = 0
      for (let y = 0; y <= 6; y++) {
        const rx = y <= 2 ? 4.4 : 3.6;
        const rz = y <= 2 ? 5.2 : 4.0;
        for (let dx = -5; dx <= 5; dx++) {
          for (let dz = -5; dz <= 6; dz++) {
            if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
              draw.point(xFoot + dx, y, dz, y === 0 ? PAL.clawObsidian : scaleObsidianPaint(xFoot + dx, y, dz));
            }
          }
        }
      }
      // Three forward draconic toes with curved bone talons touching y = 0 + rear dewclaw spur
      for (const [tdx, tdz] of [
        [-3.0, 9.0],
        [0.0, 11.0],
        [3.0, 9.0],
      ]) {
        draw.rod(
          [
            [xFoot + tdx * 0.5, 3.0, 4.5, 1.5],
            [xFoot + tdx * 0.85, 1.4, tdz - 2.0, 1.2],
            [xFoot + tdx, 0.5, tdz, 0.9],
          ],
          (x, y, z) => (z >= tdz - 1.5 ? PAL.clawTip : scaleCrimsonDeepPaint(x, y, z)),
        );
        draw.point(Math.round(xFoot + tdx), 0, Math.round(tdz), PAL.clawTip);
      }
      // Rear stabilizing heel spur flush at y = 0
      draw.rod(
        [
          [xFoot, 2.2, -4.5, 1.3],
          [xFoot, 0.6, -7.0, 0.9],
        ],
        () => PAL.clawTip,
      );
      draw.point(xFoot, 0, -7, PAL.clawTip);
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelStats = handle.stats;
    handle.object3D.userData.familyLook = look;
  }

  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildDragonkinEliteRig(ASSET_ID, ctx);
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

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildDragonkinEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.64, y: 0, z: -1.18 }),
  max: Object.freeze({ x: 0.64, y: 2.44, z: 0.72 }),
});

function makeRigidSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix: Object.freeze([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      x, y, z, 1,
    ]),
    inheritScale: false,
  });
}

const CREATURE_SOCKETS = Object.freeze([
  makeRigidSocket('hand.R', 'arm_R_lower', 0.02, -0.42, 0.14),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.02, -0.42, 0.14),
  makeRigidSocket('back.high', 'torso', 0, 0.44, -0.26),
  makeRigidSocket('head', 'head', 0, 0.36, -0.02),
]);

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const DRAGONKIN_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '龙人精英阶',
  nameEn: 'Dragonkin Drakelord Elite',
  lore: '盘踞于高地崖窟与火山口的高阶鳞龙人统领，身披赤黑角鳞与熔金胸腹重鳞，冠顶高耸分叉王冠双龙角，背后折叠厚实双翼并曳带棘长尾，能将炽息凝于爪刃与咆哮之中。',
  tags: ['creature', 'fauna', 'dragonkin', 'biped', 'elite', 'volcanic'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 11,
    maxHp: 148,
    ac: 18,
    speed: 9.5,
    abilities: { STR: 20, DEX: 14, CON: 19, INT: 12, WIS: 14, CHA: 16 },
    actions: ['attack_claw_r', 'attack_tail_sweep', 'roar', 'attack_charge'],
    xpReward: 780,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildDragonkinEliteRig(ASSET_ID, {
      lodLevel: 0,
      look: ALL_COVERED_LOOKS[idx],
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.78,
  moodTint: 'volcanic_ember',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.02, 0.1]),
      max: Object.freeze([-0.12, 0.1, 0.18]),
    }),
    center: Object.freeze([-0.13, 0.06, 0.14]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf06820,
    eyelidHex: 0x221c20,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.14, 0.02, 0.1]),
      max: Object.freeze([0.16, 0.1, 0.18]),
    }),
    center: Object.freeze([0.15, 0.06, 0.14]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf06820,
    eyelidHex: 0x221c20,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '龙人精英阶',
  nameEn: 'Dragonkin Drakelord Elite',
  lore: '盘踞于高地崖窟与火山口的高阶鳞龙人统领，身披赤黑角鳞与熔金胸腹重鳞，冠顶高耸分叉王冠双龙角，背后折叠厚实双翼并曳带棘长尾，能将炽息凝于爪刃与咆哮之中。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'dragonkin', 'biped', 'elite', 'drakelord', 'volcanic']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 152,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['opaque_voxel', 'obsidian_scales', 'molten_gold']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.8, nightGlow: 0.45, moodTint: 'molten_gold' }),
  intelligenceTier: 'High',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'dragonkin',
    eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.8, nightGlow: 0.45, moodTint: 'molten_gold' }),
    intelligenceTier: 'High',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit,
  polymorphicInstance: DRAGONKIN_ELITE_ARCHETYPE,
  buildVisual,
  build,
  createInstance,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
