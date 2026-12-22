/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_hardy_grey_pack_mule.js
 * Session 5 Phase 3 (Wave P3F10 / Seat neon03) standalone Creature V3.2 module:
 * `c8_rnch_hardy_grey_pack_mule` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Sculpted Hardy Grey Pack Mule (`耐力灰驮骡`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` sturdy dappled
 *   slate-grey equine body with dark dorsal eel-stripe, cropped bristly mane,
 *   pale cream-ash muzzle, and long upright mule ears.
 * - `oralSculpt` articulated equine muzzle & jaw (`oral: mouth.meta`).
 * - Leather pack-saddle frame over a crimson saddle blanket, twin canvas
 *   saddlebags with brass buckles, rolled wool bedroll, leather halter,
 *   tufted switch tail, and four iron-shod dark hooves flush at y = 0.
 * - `JointConstraints` (`jointLimits`) and `ungulate` `MOTION_FIT` wired into
 *   `rig()`, with `graze` lowering the snout toward the ground.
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
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Medium",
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
        -0.108,
        0.018,
        0.072
      ],
      "max": [
        -0.09,
        0.054,
        0.126
      ]
    },
    "center": [
      -0.099,
      0.036,
      0.099
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.018,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#5e5954",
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
        0.108,
        0.018,
        0.072
      ],
      "max": [
        0.126,
        0.054,
        0.126
      ]
    },
    "center": [
      0.117,
      0.036,
      0.099
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.018,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#5e5954",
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


export const ASSET_ID = 'c8_rnch_hardy_grey_pack_mule';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.018;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 0x3b2a1e,
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.108, 0.018, 0.072], max: [-0.09, 0.054, 0.126] }, center: [-0.099, 0.036, 0.099], facing: [-1, 0, 0], voxelSize: 0.018, pupilShape: 'HorizontalRect', irisHex: '#3b2a1e', eyelidHex: '#5e5954', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.108, 0.018, 0.072], max: [0.126, 0.054, 0.126] }, center: [0.117, 0.036, 0.099], facing: [1, 0, 0], voxelSize: 0.018, pupilShape: 'HorizontalRect', irisHex: '#3b2a1e', eyelidHex: '#5e5954', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['ear_flick', 'pack_shift', 'hoof_stamp']),
  hearing: 'deer',
  idle: 'graze',
  strideHz: 1.72,
  breathHz: 0.46,
  breath: 0.014,
  sway: 0.030,
  lateral: 0.018,
  counter: 0.026,
  tailLag: 0.42,
  crestLag: 0.18,
  curiosity: 0.22,
  windup: 0.34,
  strike: 0.20,
  recovery: 0.42,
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
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'saddle',
      bone: 'torso',
      at: Object.freeze([0, 14 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -3 * VOXEL_SIZE, 16 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, -8 * VOXEL_SIZE, -2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const MULE_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.2, 0.2], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.66], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.34, 0.64], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.6], ry: [-0.52, 0.52], rz: [-0.25, 0.25] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.4, 0.4] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.28, 0.28], ry: [-0.35, 0.35], rz: [-0.4, 0.4] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.45], ry: [-0.48, 0.48], rz: [-0.35, 0.35] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.48], ry: [-0.52, 0.52], rz: [-0.38, 0.38] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.42, 0.52], ry: [-0.56, 0.56], rz: [-0.42, 0.42] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.02, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FL_foot: jointLimits('leg_FL_foot', false, { rx: [-0.46, 0.46], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.02, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR_foot: jointLimits('leg_FR_foot', false, { rx: [-0.46, 0.46], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.02, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL_foot: jointLimits('leg_BL_foot', false, { rx: [-0.46, 0.46], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.02, 0.96], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR_foot: jointLimits('leg_BR_foot', false, { rx: [-0.46, 0.46], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
});

const PAL = Object.freeze({
  coatMain: 0x827d77,
  coatShade: 0x5e5954,
  coatLight: 0xa6a098,
  dorsalStripe: 0x332e2b,
  maneDark: 0x2a2624,
  muzzleLight: 0xd4ccc0,
  muzzleTip: 0xb5ada1,
  nostril: 0x26211e,
  hoofDark: 0x26221f,
  ironShoe: 0x6e7378,
  eyeDark: 0x181512,
  eyeGlint: 0xf2eee6,
  leather: 0x7c4b2b,
  leatherDark: 0x52311b,
  blanketRed: 0x962e2c,
  blanketTrim: 0xd8a644,
  canvasBag: 0xcab693,
  canvasShade: 0xa89472,
  bedrollBlue: 0x4b6375,
  bedrollStripe: 0xd9cdb8,
  brass: 0xdca83c,
  gum: 0x2e2420,
  palate: 0x7a4245,
  tongue: 0xd68588,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous sturdy pack-mule axial profile from rump (z = -28) across barrel torso, neck & snout (z = 48)
const BODY_PROFILE = axialProfile([
  [-28, 44.0, 5.8, 6.6],
  [-22, 45.2, 11.4, 11.8],
  [-7, 45.8, 12.2, 12.6],
  [9, 46.5, 12.6, 13.2],
  [19, 49.0, 9.2, 10.4],
  [26, 56.5, 6.8, 7.6],
  [32, 62.5, 6.0, 6.4],
  [36, 63.5, 6.4, 6.2], // Sturdy equine skull
  [42, 60.8, 4.8, 4.6],
  [47, 58.6, 3.8, 3.6],
  [50, 57.8, 3.0, 2.8],
]);

function muleCoatShade(x, y, z, v = 0, u = 0) {
  const n = hash3(x + 7, y + 17, z + 31);
  // Pale cream-ash muzzle on anterior snout
  if (z >= 44) {
    return n > 0.6 ? PAL.muzzleLight : PAL.muzzleTip;
  }
  // Signature dark dorsal eel-stripe running down spine
  if (v > 0.78 && Math.abs(u) < 0.24 && z < 34) {
    return PAL.dorsalStripe;
  }
  // Lighter pale grey underbelly
  if (v < -0.52) {
    return n > 0.55 ? PAL.coatLight : PAL.coatMain;
  }
  // Subtle dappled slate-grey coat pattern along flanks & haunches
  const dapple = Math.sin(z * 0.45) * Math.cos(y * 0.55);
  if (dapple > 0.55 && n > 0.45) return PAL.coatLight;
  if (dapple < -0.55 && n < 0.55) return PAL.coatShade;
  return n > 0.68 ? PAL.coatLight : n < 0.28 ? PAL.coatShade : PAL.coatMain;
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

function buildHardyGreyPackMuleRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated equine grazing muzzle & jaw via oralSculpt
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 57.4, 39],
    lip: (z) => 57.6 - 0.08 * (z - 39),
    tip: 49,
    skin: (x, y, z, ny, nx) => muleCoatShade(x, y, z, ny, nx),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const plugTorso = loftSocketPlug(BODY_PROFILE, -7, 1, 0.36, 3);
  const plugNeck0 = loftSocketPlug(BODY_PROFILE, 17, -1, 0.68, 3);
  const plugNeck1 = loftSocketPlug(BODY_PROFILE, 25, 1, 0.36, 3);
  const plugHead = loftSocketPlug(BODY_PROFILE, 32, 1, 0.36, 2);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 41, tip: 48 },
    limits: MULE_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.38;
        else if (n.name === 'neck_1') n.rotation.x += 0.36;
        else if (n.name === 'head') n.rotation.x += 0.24 + 0.06 * Math.sin(3.2 * t);
      }
    },
  });

  const part = sculptor(kernel);

  // 1. PELVIS (dappled slate-grey haunches, z = -28..-7)
  part('pelvis', 'root', [0, 45, -18], [-14, 31, -30], [14, 60, -4], (draw) => {
    draw.loft(BODY_PROFILE, -28, -7, muleCoatShade);
  });

  // 2. TORSO (barrel trunk + crimson blanket + leather pack frame + twin canvas saddlebags + bedroll)
  part('torso', 'pelvis', [0, 46, -7], [-22, 31, -11], [22, 69, 20], (draw) => {
    plugTorso.draw(draw.loft, PAL.coatMain);
    draw.loft(BODY_PROFILE, -7, 17, muleCoatShade);

    // Crimson saddle blanket with gold trim draped across mid-back
    for (let z = -9; z <= 9; z++) {
      const [cy, rx, ry] = BODY_PROFILE(z);
      const topY = Math.round(cy + ry);
      for (let x = -14; x <= 14; x++) {
        const ax = Math.abs(x);
        if (ax > Math.ceil(rx + 1)) continue;
        const drop = Math.max(0, Math.round((ax - rx * 0.42) * 0.9));
        const ySurf = topY - drop;
        const isEdge = z === -9 || z === 9 || ax >= Math.ceil(rx);
        const col = isEdge ? PAL.blanketTrim : PAL.blanketRed;
        draw.point(x, ySurf + 1, z, col);
        draw.point(x, ySurf + 2, z, col);
      }
    }

    // Leather pack-saddle wooden cross-tree frame + cinch strap
    fillBox(draw, -11, 59, -6, 11, 62, 6, (x, y, z) => (
      hash3(x, y, z) > 0.55 ? PAL.leather : PAL.leatherDark
    ));
    // Front & rear saddle arches
    fillBox(draw, -9, 62, 4, 9, 66, 6, PAL.leatherDark);
    fillBox(draw, -9, 62, -6, 9, 66, -4, PAL.leatherDark);

    // Rolled wool bedroll tied across rear cantle
    draw.rod([[-12.0, 65.0, -7.5, 3.0], [0.0, 65.5, -7.5, 3.2], [12.0, 65.0, -7.5, 3.0]], (x) => (
      Math.abs(x) % 5 === 0 ? PAL.bedrollStripe : PAL.bedrollBlue
    ));

    // Twin heavy canvas saddlebags with leather flap straps & brass buckles on left/right flanks
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -19 : 13;
      const x1 = s < 0 ? -13 : 19;
      fillBox(draw, x0, 44, -7, x1, 57, 6, (x, y, z) => {
        if (y >= 55) return PAL.leather;
        if (Math.abs(z) === 3 && y >= 50) return PAL.leatherDark;
        if (Math.abs(z) === 3 && y === 49) return PAL.brass;
        return hash3(x, y, z) > 0.6 ? PAL.canvasBag : PAL.canvasShade;
      });
    }
  });

  // 3. NECK_0 (lower sturdy neck + cropped bristly upright mane)
  part('neck_0', 'torso', [0, 48, 17], [-12, 34, Math.min(8, plugNeck0.from - 2)], [12, 65, 29], (draw) => {
    plugNeck0.draw(draw.loft, PAL.coatMain);
    draw.rod([[0, 48.0, 17.0, 7.2], [0, 46.8, 9.0, 6.8]], PAL.coatMain);
    draw.loft(BODY_PROFILE, 17, 25, muleCoatShade);
    // Cropped upright bristly mane ridge along dorsal crest
    draw.rod([[0, 58.0, 18.0, 1.8], [0, 63.5, 24.5, 1.8]], PAL.maneDark);
  });

  // 4. NECK_1 (upper arched neck + bristly mane)
  part('neck_1', 'neck_0', [0, 56, 25], [-9, 48, 22], [9, 71, 35], (draw) => {
    plugNeck1.draw(draw.loft, PAL.coatMain);
    draw.loft(BODY_PROFILE, 25, 32, muleCoatShade);
    draw.rod([[0, 63.5, 25.0, 1.8], [0, 69.0, 31.5, 1.6]], PAL.maneDark);
  });

  // 5. HEAD (pale-muzzled equine skull, leather halter, Option B Living Eyes, oralSculpt upper muzzle)
  {
    const lo = [-9, 54, 29];
    const hi = [9, 72, 52];
    const pivot = [0, 62, 32];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const pivOff = pivot.map((v, i) => v - lo[i]);
    kernel.bone('head', 'neck_1', pivot, dims, pivOff, (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, col, mat) => {
        if (col != null) g.set(x - a, y - b, z - c, col, mat);
      };
      const rod = (nodes, color, steps = 40) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : color, stepsPerSeg: steps },
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col);
            }
          }
        }
      };
      const draw = { point, rod, loft };
      plugHead.draw(loft, PAL.coatMain);
      loft(BODY_PROFILE, 32, 50, (x, y, z, v, u, depth) => {
        const col = mouth.upper(x, y, z, v, u, depth);
        if (col == null) return null;
        if (col === mouth.meta.throat || col === PAL.palate || col === PAL.gum) {
          return muleCoatShade(x, y, z, v);
        }
        return col;
      });
      mouth.dentition(draw, true);
      rod([[0, 69.0, 34.0, 1.8], [0, 68.5, 37.0, 1.4]], PAL.maneDark);

      for (const s of [-1, 1]) {
        rod([[s * 5.6, 64.0, 33.0, 0.9], [s * 4.5, 59.8, 45.0, 0.9]], PAL.leather);
        point(Math.round(s * 5), 60, 44, PAL.brass);
        point(s * 2, 59, 49, PAL.nostril);

        // Option B Living Eyes at exact original coords (s*5..s*6, y=63..65, z=36..38)
        for (let y = 63; y <= 66; y += 1) {
          for (let z = 36; z <= 38; z += 1) {
            for (let dx = 6; dx <= 7; dx += 1) g.clear(s * dx - a, y - b, z - c);
          }
        }
        for (let y = 63; y <= 64; y += 1) {
          for (let z = 36; z <= 38; z += 1) {
            g.set(s * 4 - a, y - b, z - c, PAL.eyeDark);
            const col = y === 64 && z === 38 ? PAL.eyeGlint : y === 63 && z === 37 ? PAL.eyeDark : 0x3b2a1e;
            g.set(s * 5 - a, y - b, z - c, col, 'eye_cornea');
          }
        }
        for (let y = 65; y <= 66; y += 1) {
          for (let z = 36; z <= 38; z += 1) {
            for (const dx of [5, 6]) g.set(s * dx - a, y - b, z - c, PAL.coatShade, 'eyelid_skin');
          }
        }
      }
      rod([[-4.5, 60.0, 45.0, 0.9], [4.5, 60.0, 45.0, 0.9]], PAL.leatherDark);
      // Interior-only sealed throat bulkhead (z = 39..40) wrapped in coat fur + vaulted palate cavity
      for (let z = 39; z <= 40; z += 1) {
        for (let x = -2; x <= 2; x += 1) g.set(x - a, 54 - b, z - c, PAL.coatShade);
        for (let y = 55; y <= 59; y += 1) {
          for (const sx of [-3, 3]) g.set(sx - a, y - b, z - c, PAL.coatMain);
          for (let x = -2; x <= 2; x += 1) g.set(x - a, y - b, z - c, mouth.meta.throat);
        }
      }
      for (let z = 43; z <= 45; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          const ax = Math.abs(x);
          const roofY = ax <= 1 ? 60 : 58;
          for (let y = b; y < roofY; y += 1) g.clear(x - a, y - b, z - c);
          if (ax === 2) {
            for (let y = 58; y <= 60; y += 1) g.set(x - a, y - b, z - c, PAL.muzzleLight);
          } else {
            g.set(x - a, 60 - b, z - c, ax === 0 ? PAL.palate : PAL.muzzleLight);
            g.set(x - a, 61 - b, z - c, PAL.muzzleLight);
          }
        }
      }
    });
  }

  // 6. JAW (articulated lower equine jaw carved by oralSculpt)
  part('jaw', 'head', [0, 57, 39], [-6, 52, 39], [6, 60, 50], (draw) => {
    const troughAt = (x) => (Math.abs(x) === 2 ? 58 : 56);
    const safePt = (x, y, z, col, mat) => {
      if (z >= 43 && z <= 45 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      draw.point(x, y, z, col, mat);
    };
    for (let z = 39; z <= 42; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 55; y <= 58; y += 1) draw.point(x, y, z, PAL.coatShade);
      }
    }
    draw.loft(BODY_PROFILE, 39, 49, (x, y, z, v, u, depth) => {
      if (z >= 43 && z <= 45 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.tongue || col === PAL.gum) {
        return muleCoatShade(x, y, z, v);
      }
      return col;
    });
    mouth.dentition({ ...draw, point: safePt }, false);
    for (let z = 43; z <= 45; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 55; y <= 58; y += 1) draw.point(x, y, z, PAL.muzzleLight);
        } else {
          draw.point(x, 55, z, PAL.coatShade);
          draw.point(x, 56, z, ax === 0 ? PAL.tongue : PAL.muzzleLight);
        }
      }
    }
    for (let z = 46; z <= 48; z += 1) {
      for (let x = -1; x <= 1; x += 1) draw.point(x, 56, z, PAL.muzzleLight);
    }
  });

  // 7. SIGNATURE LONG UPRIGHT MULE EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 4, 68, 34], [s * 4 - 5, 66, 30], [s * 4 + 6, 85, 37], (draw) => {
      draw.rod(
        [
          [s * 4.2, 68.5, 34.0, 2.2],
          [s * 5.6, 74.5, 33.2, 1.9],
          [s * 6.8, 80.5, 32.6, 1.4],
          [s * 7.2, 83.5, 32.4, 0.9],
        ],
        (x, y, z) => {
          if (y >= 80) return PAL.maneDark;
          if (z >= 34 && y <= 79) return PAL.muzzleLight;
          return PAL.coatShade;
        },
      );
    });
  }

  // 8. TUFTED SWITCH MULE TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 48, -27], [-4, 38, -33], [4, 51, -25], (draw) => {
    draw.rod([[0, 48.0, -27.0, 2.1], [0, 40.0, -30.5, 1.8]], PAL.coatShade);
  });
  part('tail_1', 'tail_0', [0, 40, -31], [-4, 28, -35], [4, 42, -28], (draw) => {
    draw.rod([[0, 40.0, -30.5, 1.7], [0, 30.0, -32.2, 1.6]], PAL.dorsalStripe);
  });
  part('tail_2', 'tail_1', [0, 30, -32], [-5, 18, -36], [5, 32, -29], (draw) => {
    draw.rod([[0, 30.0, -32.2, 2.2], [0, 22.0, -33.0, 2.8], [0, 19.0, -33.0, 1.8]], PAL.maneDark);
  });

  // 9. FOUR SURE-FOOTED LEGS WITH IRON-SHOD DARK HOOVES FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 8;
      const lz = front ? 13 : -20;
      const kneeZ = lz + (front ? -1.5 : 3.5);

      part(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 38, lz], [lx - 6 - (s > 0 ? 3 : 0), 20, lz - 6], [lx + 6 + (s < 0 ? 3 : 0), 50, lz + 6], (draw) => {
        draw.rod(
          [
            [lx - s * 2.5, 47.0, lz, 4.6],
            [lx, 40.0, lz, 4.2],
            [lx, 30.5, (lz + kneeZ) * 0.5, 3.4],
            [lx, 21.5, kneeZ, 2.8],
          ],
          PAL.coatMain,
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 21, kneeZ], [lx - 4, 4, lz - 5], [lx + 4, 24, lz + 6], (draw) => {
        draw.rod(
          [
            [lx, 21.5, kneeZ, 2.6],
            [lx, 13.0, (kneeZ + lz + 1) * 0.5, 2.2],
            [lx, 5.2, lz + 1, 2.1],
          ],
          (x, y) => (y <= 10 ? PAL.coatShade : PAL.coatMain),
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 5, lz + 1], [lx - 4, 0, lz - 2], [lx + 4, 7, lz + 6], (draw) => {
        draw.rod([[lx, 5.2, lz + 1.0, 2.1], [lx, 3.6, lz + 1.4, 2.3]], PAL.coatShade);
        // Solid dark equine hoof with forged iron horseshoe rim flush at y = 0
        fillBox(draw, lx - 2, 0, lz - 1, lx + 2, 3, lz + 3, (x, y) => (
          y === 0 ? PAL.ironShoe : PAL.hoofDark
        ));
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
  const handle = buildHardyGreyPackMuleRig(ASSET_ID, ctx);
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

const MULE_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '耐力灰驮骡',
  nameEn: 'Hardy Grey Pack Mule',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildHardyGreyPackMuleRig(ASSET_ID, {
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
  name: '耐力灰驮骡',
  nameEn: 'Hardy Grey Pack Mule',
  lore: '饲以碎大麦拌麸皮即可长途驮运牧场草捆与奶桶，蹄质坚硬耐磨，极少在泥路滑倒。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'marches_ironthorn',
  tags: Object.freeze(['fauna', 'ranch', 'livestock', 'draft', 'mule', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 52,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'woven_cloth', 'metallic_forged']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.02,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'hardy_grey_pack_mule',
    animateStates: AVAILABLE_ACTIONS,
  }),
  livestockYieldMeta: Object.freeze({
    produceItemTag: 'heavy_pack_haul_labor',
    yieldIntervalDays: 1,
    feedTag: 'crushed_barley_bran',
    shelterPreference: 'roofed_hitch_stable',
    tameDifficultyDc: 10,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: MULE_ARCHETYPE_INSTANCE,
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
