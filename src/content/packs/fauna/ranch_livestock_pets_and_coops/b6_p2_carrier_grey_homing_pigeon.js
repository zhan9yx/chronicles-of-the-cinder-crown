/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_carrier_grey_homing_pigeon.js
 * S5 Phase 2 (Wave P2F18 / Seat neon02) standalone V3.2 ranch companion module:
 * `c8_rnch_carrier_grey_homing_pigeon` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Ranch grey carrier homing pigeon V3.2 sculpt:
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with slate-grey covert plumage, crisp double dark-charcoal wing bars, and
 *   dark tapering primary tips.
 * - Subtle iridescent emerald-violet neck collar, pale grey-white rump,
 *   fanned slate tail feathers with dark terminal band (`tail_0`), prominent
 *   white waxy cere, orange-amber eyes, and slender beak articulated via
 *   `oralSculpt` (`oral: mouth.meta`).
 * - Perched rose-red avian feet (`foot_L`, `foot_R`) grounded flat at `y = 0`,
 *   with a small brown leather message strap and bamboo scroll band on the
 *   right ankle.
 * - Calibrated `motionFit` (`preset: 'humanoid'`, L/R foot contacts), dual
 *   LOD (`LOD0` / `LOD1`), and full avian perch/flight animations.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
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
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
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
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0c452",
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
        -0.032,
        0,
        0.016
      ],
      "max": [
        -0.024,
        0.016,
        0.032
      ]
    },
    "center": [
      -0.028,
      0.008,
      0.024
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#535d6c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.032,
        0,
        0.016
      ],
      "max": [
        0.04,
        0.016,
        0.032
      ]
    },
    "center": [
      0.036,
      0.008,
      0.024
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#535d6c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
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


export const ITEM_ID = 'c8_rnch_carrier_grey_homing_pigeon';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE_M = 0.008;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 0xe07a24,
});

const _W8A_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.032, 0, 0.016], max: [-0.024, 0.016, 0.032] }, center: [-0.028, 0.008, 0.024], facing: [-1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#e07a24', eyelidHex: '#535d6c', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.032, 0, 0.016], max: [0.04, 0.016, 0.032] }, center: [0.036, 0.008, 0.024], facing: [1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#e07a24', eyelidHex: '#535d6c', nocturnal: false },
]);

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Medium',
  eyeProfile,
  emergentActions: Object.freeze(['head_bob_walk', 'coo_puff', 'scroll_preen']),
  idle: 'perch',
  strideHz: 1.58,
  wingAsymmetry: 0.06,
  glideRatio: 0.34,
  wingLag: 0.52,
  breathHz: 0.48,
  breath: 0.005,
  sway: 0.068,
  counter: 0.085,
  curiosity: 0.24,
  tailLag: 0.34,
  crestLag: 0.16,
  windup: 0.22,
  strike: 0.18,
  recovery: 0.36,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'graze',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'special',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Perched avian foot pivots sit at y = 3 voxels (0.024m); toes rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  slateLight: 0x9aa4b2,
  slateMid: 0x7b8594,
  slateDeep: 0x5c6675,
  slateHead: 0x535d6c,
  rumpPale: 0xd2d8e0,
  collarTeal: 0x3b7a6c,
  collarViolet: 0x6c4c7a,
  collarEmerald: 0x2f6b58,
  wingBarDark: 0x1e2228,
  primaryDark: 0x2d333d,
  tailBandDark: 0x222730,
  cereWhite: 0xe6e8ec,
  beakDark: 0x343840,
  beakTip: 0x1d2026,
  eyeDark: 0x141212,
  eyeOrange: 0xe07a24,
  footRed: 0xc25458,
  footShade: 0x963b40,
  clawDark: 0x2b2624,
  strapLeather: 0x6e4326,
  tubeBamboo: 0xc9a86b,
  bandBuckle: 0xd4a43a,
  gum: 0x2e2420,
  palate: 0xd48a84,
  tongue: 0xe09892,
});

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Streamlined carrier pigeon torso (-Z pale rump to +Z rounded chest).
const trunkProfile = axialProfile([
  [-16, 15.6, 2.8, 2.6],
  [-12, 16.0, 5.6, 5.0],
  [-6, 16.2, 7.8, 6.8],
  [1, 16.8, 8.4, 7.6],
  [7, 17.8, 7.6, 7.2],
  [12, 19.2, 5.6, 5.4],
  [15, 20.6, 3.8, 3.8],
]);

// Upright pigeon neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [4, 18.0, 4.6, 4.4],
  [9, 19.8, 4.2, 4.2],
  [12, 22.4, 3.8, 3.8],
  [14, 25.0, 3.5, 3.5],
  [15, 27.2, 3.6, 3.6],
]);

// Smooth slate pigeon head tapering into a slender dark beak (+Z).
const headProfile = axialProfile([
  [8, 26.2, 3.8, 3.8],
  [12, 27.2, 4.3, 4.2],
  [15, 27.6, 4.4, 4.2],
  [18, 27.0, 3.4, 3.2],
  [21, 26.2, 2.0, 1.8],
  [24, 25.8, 1.4, 1.4],
  [27, 25.5, 0.9, 1.0],
]);

function shadePigeonBody(x, y, z, v, u) {
  const n = featherHash(x + 9, y + 19, z + 31);
  // Pale grey-white rock-pigeon rump patch
  if (z <= -8 && v > 0.15) return PALETTE.rumpPale;
  // Subtle iridescent collar bleed at the upper chest
  if (z >= 9 && v > 0.05) {
    return n > 0.55 ? PALETTE.collarViolet : PALETTE.collarTeal;
  }
  if (v < -0.50) return PALETTE.slateDeep;
  if (v > 0.45 && Math.abs(u) < 0.55) return PALETTE.slateLight;
  return n > 0.54 ? PALETTE.slateLight : PALETTE.slateMid;
}

function shadePigeonNeck(x, y, z, v) {
  const n = featherHash(x + 5, y + 13, z + 23);
  // Subtle iridescent green-violet collar band encircling the neck
  if (y >= 20 && y <= 24) {
    if (y >= 22) return n > 0.48 ? PALETTE.collarTeal : PALETTE.collarEmerald;
    return n > 0.45 ? PALETTE.collarViolet : PALETTE.collarTeal;
  }
  if (v < -0.35) return PALETTE.slateDeep;
  return n > 0.52 ? PALETTE.slateHead : PALETTE.slateDeep;
}

function shadePigeonHead(x, y, z, v) {
  const n = featherHash(x + 7, y + 17, z + 29);
  // Prominent white waxy cere at upper beak base
  if (z >= 19 && z <= 21 && v > 0.12) return PALETTE.cereWhite;
  // Slender dark pigeon beak
  if (z >= 20) {
    return z >= 25 ? PALETTE.beakTip : PALETTE.beakDark;
  }
  return n > 0.58 ? PALETTE.slateMid : PALETTE.slateHead;
}

function sculptFourFoldPigeonWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, smooth solid slate-grey covert curve)
  const shXLo = s < 0 ? -11 : 4;
  const shXHi = s < 0 ? -4 : 11;
  part(shoulder, 'torso', [s * 7, 18, 4], [shXLo, 13, -2], [shXHi, 23, 9], (draw) => {
    for (let z = -1; z <= 8; z++) {
      const t = (8 - z) / 9;
      const yMin = Math.round(15.5 - t * 0.8);
      const yMax = Math.round(20.5 + t * 0.8);
      for (let y = yMin; y <= yMax; y++) {
        const arch = Math.max(0, 1.2 - Math.abs(y - 18) * 0.30);
        const xOut = s * Math.round(7.6 + arch);
        draw.point(xOut, y, z, y >= yMax - 1 ? PALETTE.slateLight : PALETTE.slateMid);
        draw.point(xOut - s, y, z, PALETTE.slateMid);
        draw.point(xOut - s * 2, y, z, PALETTE.slateDeep);
      }
    }
  });

  // 2. Wing Inner (slate-grey coverts with signature double dark charcoal wing bars)
  const inXLo = s < 0 ? -12 : 4;
  const inXHi = s < 0 ? -4 : 12;
  part(inner, shoulder, [s * 8, 18, 0], [inXLo, 13, -10], [inXHi, 23, 2], (draw) => {
    for (let z = -9; z <= 1; z++) {
      for (let y = 15; y <= 21; y++) {
        const arch = Math.max(0, 1.3 - Math.abs(y - 18) * 0.28);
        const xOut = s * Math.round(7.8 + arch);
        let col = PALETTE.slateLight;
        // Double bold dark wing bars running cleanly across the folded wing coverts
        if (z === -6 || z === -5 || z === -2) col = PALETTE.wingBarDark;
        else if (y <= 16) col = PALETTE.slateMid;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, z === -6 || z === -5 || z === -2 ? PALETTE.wingBarDark : PALETTE.slateMid);
        draw.point(xOut - s * 2, y, z, PALETTE.slateDeep);
      }
    }
  });

  // 3. Wing Wrist (sleek tapering outer secondaries hugging the flank)
  const wrXLo = s < 0 ? -11 : 3;
  const wrXHi = s < 0 ? -3 : 11;
  part(wrist, inner, [s * 7, 17, -8], [wrXLo, 13, -16], [wrXHi, 22, -6], (draw) => {
    for (let z = -15; z <= -7; z++) {
      const t = (-7 - z) / 8;
      const yMin = Math.round(14.5 + t * 1.6);
      const yMax = Math.round(20.5 - t * 1.6);
      const xOut = s * Math.round(7.8 - t * 2.0);
      for (let y = yMin; y <= yMax; y++) {
        draw.point(xOut, y, z, y === yMin ? PALETTE.wingBarDark : PALETTE.slateDeep);
        draw.point(xOut - s, y, z, PALETTE.primaryDark);
        draw.point(xOut - s * 2, y, z, PALETTE.primaryDark);
      }
    }
  });

  // 4. Wing Tip (dark slate primary flight feathers tapering neatly above the tail base)
  const tpXLo = s < 0 ? -8 : 1;
  const tpXHi = s < 0 ? -1 : 8;
  part(tip, wrist, [s * 5, 17, -14], [tpXLo, 14, -22], [tpXHi, 20, -12], (draw) => {
    draw.rod(
      [
        [s * 5.6, 17.2, -13.2, 1.8],
        [s * 4.2, 16.8, -17.0, 1.4],
        [s * 2.4, 16.4, -20.8, 0.9],
      ],
      PALETTE.primaryDark,
    );
  });
}

function sculptPerchedPigeonFoot(draw, cx, cz) {
  // Ankle at y = 3 descending cleanly into three forward toes + rear hallux flat at y = 0
  draw.rod(
    [
      [cx, 3.6, cz, 1.1],
      [cx, 1.0, cz + 0.4, 1.1],
    ],
    PALETTE.footRed,
  );
  for (const [dxEnd, dzEnd] of [[-2, 4], [0, 5], [2, 4]]) {
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      const px = Math.round(cx + dxEnd * t);
      const pz = Math.round(cz + dzEnd * t);
      draw.point(px, 0, pz, k === 4 ? PALETTE.clawDark : PALETTE.footRed);
    }
  }
  draw.point(cx, 0, cz - 1, PALETTE.footShade);
  draw.point(cx, 0, cz - 2, PALETTE.footRed);
  draw.point(cx, 0, cz - 3, PALETTE.clawDark);
}

const PIGEON_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.48], ry: [-0.34, 0.34], rz: [-0.1, 0.1], bend: 0.48 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.44, 0.5], ry: [-0.34, 0.34], rz: [-0.1, 0.1], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.52], ry: [-0.38, 0.38], rz: [-0.12, 0.12], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.24], ry: [0, 0], rz: [0, 0] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.32, 0.32], ry: [-0.14, 0.14], rz: [-0.85, 0.85] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.32, 0.32], ry: [-0.14, 0.14], rz: [-0.85, 0.85] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.24, 0.24], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.24, 0.24], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.88, 0.02], ry: [-0.1, 0.1], rz: [-0.1, 0.1] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.88, 0.02], ry: [-0.1, 0.1], rz: [-0.1, 0.1] }),
});

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 26, 17];

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: { tip: 22, back: 17, palate: 0xc28a8a, tongue: 0xd47a84, throat: 0x3b1c22 },
    lodStep: 2,
    limits: PIGEON_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    solve(n, t, clip) {
      const isWalk = clip === 'walk' || clip === 'run';
      const isPeck = clip === 'attack' || clip === 'attack_bite';
      const bob = Math.sin(t * 14.0);
      if (isWalk) {
        if (n.name === 'neck_0') n.rotation.x += 0.16 * bob;
        if (n.name === 'neck_1') n.rotation.x += 0.12 * Math.sin(t * 14.0 - 0.5);
        if (n.name === 'head') n.rotation.x -= 0.14 * bob;
        if (n.name === 'tail_0') n.rotation.x -= 0.1 * bob;
      } else if (isPeck) {
        const thrust = Math.sin(t * 12.0);
        if (n.name === 'neck_0') n.rotation.x += 0.26;
        if (n.name === 'neck_1') n.rotation.x += 0.22;
        if (n.name === 'head') n.rotation.x += 0.16 * thrust;
      }
    },
  });

  const _i6w14PigeonLut = new Map([
    [PALETTE.slateLight, 'feather'],
    [PALETTE.slateMid, 'feather'],
    [PALETTE.slateDeep, 'feather'],
    [PALETTE.slateHead, 'feather'],
    [PALETTE.rumpPale, 'feather'],
    [PALETTE.collarTeal, 'feather'],
    [PALETTE.collarViolet, 'feather'],
    [PALETTE.collarEmerald, 'feather'],
    [PALETTE.wingBarDark, 'feather'],
    [PALETTE.primaryDark, 'feather'],
    [PALETTE.tailBandDark, 'feather'],
    [PALETTE.cereWhite, 'skin_living'],
    [PALETTE.beakDark, 'plaster'],
    [PALETTE.beakTip, 'plaster'],
    [PALETTE.footRed, 'skin_living'],
    [PALETTE.footShade, 'skin_living'],
    [PALETTE.clawDark, 'plaster'],
    [PALETTE.strapLeather, 'fur'],
    [PALETTE.tubeBamboo, 'timber'],
    [PALETTE.bandBuckle, 'brass'],
    [PALETTE.gum, 'skin_living'],
    [PALETTE.palate, 'skin_living'],
    [PALETTE.tongue, 'skin_living'],
  ]);
  _w14WrapBones(
    model,
    () => 'feather',
    (_n, _r, _g, _b, p, rgb) => _i6w14PigeonLut.get(rgb) || p,
  );
  const part = sculptor(model);

  // 1. Streamlined Rear Body / Pelvis
  part('pelvis', 'root', [0, 16, -6], [-10, 9, -18], [10, 25, 4], (draw) => {
    draw.loft(trunkProfile, -16, 2, shadePigeonBody, { capStart: true, capEnd: true });
  });

  // 2. Rounded Slate-Grey Carrier Pigeon Torso
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.26, 2);
  part('torso', 'pelvis', [0, 17, -2], [-10, 9, -9], [10, 26, 17], (draw) => {
    draw.loft(trunkProfile, -2, 15, shadePigeonBody);
    torsoPlug.draw(draw.loft, PALETTE.slateDeep);
  });

  // 3. Fanned Slate-Grey Tail Feathers with Broad Dark Terminal Band (`tail_0`)
  part('tail_0', 'pelvis', [0, 16, -15], [-9, 11, -29], [9, 20, -13], (draw) => {
    for (let z = -27; z <= -14; z++) {
      const t = (-14 - z) / 13;
      const halfW = Math.round(2.4 + t * 5.0);
      const yMid = Math.round(15.6 - t * 2.2);
      const isTerminalBand = z <= -24;
      for (let x = -halfW; x <= halfW; x++) {
        const col = isTerminalBand
          ? PALETTE.tailBandDark
          : Math.abs(x) % 2 === 0
            ? PALETTE.slateMid
            : PALETTE.slateDeep;
        draw.point(x, yMid, z, col);
        if (Math.abs(x) < halfW) {
          draw.point(x, yMid + 1, z, isTerminalBand ? PALETTE.tailBandDark : PALETTE.slateLight);
        }
      }
    }
  });

  // 4. Lower Neck (`neck_0`) with Iridescent Collar Sheen
  const neck0Plug = loftSocketPlug(neckProfile, 10, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 20, 10], [-6, 15, 5], [6, 26, 16], (draw) => {
    draw.loft(neckProfile, 8, 13, shadePigeonNeck);
    neck0Plug.draw(draw.loft, PALETTE.slateDeep);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 13, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 24, 13], [-5, 20, 9], [5, 30, 18], (draw) => {
    draw.loft(neckProfile, 12, 15, shadePigeonNeck);
    neck1Plug.draw(draw.loft, PALETTE.collarTeal);
  });

  // 6. Slate-Grey Pigeon Head + White Waxy Cere + Slender Dark Upper Beak + Option B Living Eyes
  const headPlug = loftSocketPlug(headProfile, 14, -1, 0.40, 2);
  {
    const lo = [-6, 22, 9];
    const hi = [6, 33, 29];
    const pivot = [0, 27, 14];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const pivOff = pivot.map((v, i) => v - lo[i]);
    model.bone('head', 'neck_1', pivot, dims, pivOff, (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, col, mat) => {
        if (col != null) g.set(x - a, y - b, z - c, col, mat);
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
      loft(headProfile, 11, 20, shadePigeonHead);
      headPlug.draw(loft, PALETTE.slateHead);
      // Solid, thick, continuously tapered pigeon beak in dark slate keratin
      for (let z = 19; z <= 26; z++) {
        const col = z >= 25 ? PALETTE.beakTip : PALETTE.beakDark;
        if (z <= 21) {
          for (let y = 25; y <= 27; y++) {
            for (let x = -1; x <= 1; x++) {
              const isCere = z >= 20 && y === 27;
              point(x, y, z, isCere ? PALETTE.cereWhite : col);
            }
          }
        } else if (z <= 23) {
          for (let y = 25; y <= 26; y++) {
            for (let x = -1; x <= 1; x++) {
              point(x, y, z, col);
            }
          }
        } else if (z === 24) {
          point(-1, 25, z, col);
          point(0, 25, z, col);
          point(1, 25, z, col);
          point(0, 26, z, col);
        } else if (z === 25) {
          point(0, 25, z, PALETTE.beakTip);
          point(0, 26, z, PALETTE.beakDark);
        } else {
          point(0, 25, z, PALETTE.beakTip);
        }
      }
      // Option B Living Eyes at exact original eye coords (x=s*4, y=28..29, z=16..17)
      for (const sx of [-1, 1]) {
        // Clear outer eye cell recess (x = sx*4..5)
        for (let y = 27; y <= 30; y += 1) {
          for (let z = 16; z <= 17; z += 1) {
            g.clear(sx * 4 - a, y - b, z - c);
            g.clear(sx * 5 - a, y - b, z - c);
          }
        }
        // Recessed eye_cornea (dx = 3) with dark backing (dx = 2) beneath overhanging eyelid_skin (dx = 3..4)
        for (let y = 27; y <= 28; y += 1) {
          for (let z = 16; z <= 17; z += 1) {
            g.set(sx * 2 - a, y - b, z - c, 0x111014);
            const col = y === 28 && z === 17 ? 0xfff8e6 : y === 28 && z === 16 ? PALETTE.eyeDark : PALETTE.eyeOrange;
            g.set(sx * 3 - a, y - b, z - c, col, 'eye_cornea');
          }
        }
        // Upper eyelid shutter (eyelid_skin, dx = 3..4 overhanging cornea by 1 vox)
        for (let y = 29; y <= 30; y += 1) {
          for (let z = 16; z <= 17; z += 1) {
            for (const dx of [3, 4]) {
              g.set(sx * dx - a, y - b, z - c, PALETTE.slateHead, 'eyelid_skin');
            }
          }
        }
      }
      // Interior-only throat bulkhead (z = 17, enclosed in slate skull) + vaulted interior palate (z = 19)
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 24; y <= 28; y += 1) {
          if (x - a >= 0 && y - b >= 0 && 17 - c >= 0) g.set(x - a, y - b, 17 - c, 0x3b1c22);
        }
        if (x - a >= 0 && 23 - b >= 0 && 17 - c >= 0) g.set(x - a, 23 - b, 17 - c, PALETTE.slateHead);
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 27 : ax === 1 ? 25 : 24;
        for (let y = 22; y < yRoof; y += 1) {
          if (x - a >= 0 && y - b >= 0 && 19 - c >= 0) g.clear(x - a, y - b, 19 - c);
        }
        if (ax === 0) {
          g.set(0 - a, yRoof - b, 19 - c, 0xc28a8a);
          g.set(0 - a, yRoof + 1 - b, 19 - c, PALETTE.slateHead);
        } else {
          for (let y = yRoof; y <= 27; y += 1) g.set(x - a, y - b, 19 - c, PALETTE.slateHead);
        }
      }
      g.set(0 - a, 27 - b, 20 - c, PALETTE.cereWhite);
      for (const s of [-1, 1]) g.set(s * 3 - a, 24 - b, 17 - c, PALETTE.slateHead);
    });
  }

  // 7. Articulated Tucked Lower Beak (`jaw`) + interior-only cupped oral tongue trough
  {
    const jLo = [-2, 22, 16];
    const jHi = [2, 27, 26];
    const [ja, jb, jc] = jLo;
    model.bone('jaw', 'head', hinge, jHi.map((v, i) => v - jLo[i] + 1), hinge.map((v, i) => v - jLo[i]), (g) => {
      const jp = (x, y, z, col) => {
        const ix = Math.round(x) - ja, iy = Math.round(y) - jb, iz = Math.round(z) - jc;
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= jHi[0] - ja && iy <= jHi[1] - jb && iz <= jHi[2] - jc) g.set(ix, iy, iz, col);
      };
      const jcClr = (x, y, z) => {
        const ix = Math.round(x) - ja, iy = Math.round(y) - jb, iz = Math.round(z) - jc;
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= jHi[0] - ja && iy <= jHi[1] - jb && iz <= jHi[2] - jc) g.clear(ix, iy, iz);
      };
      // Solid TMJ anchor tucked inside skull
      for (let z = 17; z <= 18; z++) {
        for (let y = 25; y <= 26; y++) {
          for (let x = -1; x <= 1; x++) jp(x, y, z, PALETTE.slateHead);
        }
      }
      for (let z = 20; z <= 24; z++) {
        const col = z >= 24 ? PALETTE.beakTip : PALETTE.beakDark;
        if (z <= 21) {
          for (let y = 24; y <= 25; y++) {
            for (let x = -1; x <= 1; x++) jp(x, y, z, col);
          }
        } else if (z === 22) {
          jp(-1, 25, z, col);
          jp(0, 25, z, col);
          jp(1, 25, z, col);
        } else {
          jp(0, 25, z, col);
        }
      }
      // Interior-only cupped tongue trough at z = 19 enclosed by slate throat feathers
      for (let x = -2; x <= 2; x++) {
        for (let y = 22; y <= 27; y++) jcClr(x, y, 19);
      }
      jp(0, 23, 19, PALETTE.slateHead);
      jp(0, 24, 19, 0xd47a84);
      for (const s of [-1, 1]) {
        for (let y = 23; y <= 26; y++) jp(s, y, 19, PALETTE.slateHead);
      }
    });
  }

  // 8-15. Mandatory 4-Segment Folded Wings on Left and Right Sides
  sculptFourFoldPigeonWing(part, -1);
  sculptFourFoldPigeonWing(part, 1);

  // 16-21. Perched Avian Legs & Feet with Small Leather Message Band on Right Ankle
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 3;
    const hipZ = -1;
    const kneeZ = -3;
    const footZ = 0;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    part(upperName, 'pelvis', [cx, 12, hipZ], [cx - 3, 7, kneeZ - 2], [cx + 3, 15, hipZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 13.4, hipZ, 2.2],
          [cx, 10.6, hipZ - 1.0, 1.7],
          [cx, 8.4, kneeZ, 1.3],
        ],
        PALETTE.slateMid,
      );
    });

    // Lower rose-red tarsus ends cleanly above ankle y >= 4; right ankle wears leather message band
    part(lowerName, upperName, [cx, 8, kneeZ], [cx - 3, 4, kneeZ - 2], [cx + 3, 10, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 8.6, kneeZ, 1.1],
          [cx, 6.4, (kneeZ + footZ) * 0.5, 1.0],
          [cx, 4.6, footZ - 0.5, 1.0],
        ],
        PALETTE.footRed,
      );
      if (tag === 'R') {
        // Small brown leather strap + miniature bamboo message tube on right ankle
        draw.point(cx, 6, -1, PALETTE.strapLeather);
        draw.point(cx, 7, -2, PALETTE.strapLeather);
        draw.point(cx + 1, 6, -1, PALETTE.tubeBamboo);
        draw.point(cx + 1, 7, -1, PALETTE.tubeBamboo);
        draw.point(cx + 1, 5, -1, PALETTE.strapLeather);
        draw.point(cx + 1, 6, -2, PALETTE.bandBuckle);
      }
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 3, 0, footZ - 4], [cx + 3, 5, footZ + 6], (draw) => {
      sculptPerchedPigeonFoot(draw, cx, footZ);
    });
  }

  const handle = model.complete();
  handle.motionFit = motionFit;
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return wrapGreyPigeonPose(handle);
}

function toJointMap(src) {
  if (!src) return null;
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function stabilizeGreyPigeonPose(joints, clip) {
  const byName = toJointMap(joints);
  if (!byName) return;
  const key = typeof clip === 'string' ? clip : 'idle';
  const allowOpen = key === 'attack' || key === 'attack_bite' || key === 'special' || key === 'graze' || key === 'roar';
  const jaw = byName.jaw;
  if (jaw && !allowOpen) {
    jaw.rotation.x = 0;
    commitJoint(jaw);
  }
  if (key === 'idle') {
    for (const [name, maxRz, maxRy] of [['neck_0', 0.04, 0.14], ['neck_1', 0.04, 0.14], ['head', 0.06, 0.2]]) {
      const j = byName[name];
      if (!j) continue;
      j.rotation.z = Math.max(-maxRz, Math.min(maxRz, j.rotation.z));
      j.rotation.y = Math.max(-maxRy, Math.min(maxRy, j.rotation.y));
      commitJoint(j);
    }
  }
}

function wrapGreyPigeonPose(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateGreyPigeon(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) stabilizeGreyPigeonPose(handle.joints, clip);
    return out;
  };
  handle.bindMotion = function bindGreyPigeonMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle?.joints);
    driver.update = function updateGreyPigeon(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) stabilizeGreyPigeonPose(jmap || driver.handle?.joints, clip);
      return out;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.11, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.11, y: 0.28, z: 0.24 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.12,
  height: 0.28,
  center: Object.freeze({ x: 0, y: 0.14, z: 0 }),
});

function _w8aOrig_createInstance() {
  return new TameablePetArchetypeBase({
    id: ITEM_ID,
    name: '传书灰信鸽',
    nameEn: 'Carrier Grey Homing Pigeon',
    lore: '认巢本领极强的牧场传书灰信鸽，石板灰双翼缀有两道清晰墨黑翼斑，颈间泛着微弱翠紫虹彩，喂过剥壳火麻仁后便能系上细皮带与竹信筒往返邻镇驿站。',
    icon: `icon_${ITEM_ID}`,
    tags: ['pet', 'avian', 'pigeon', 'homing_pigeon', 'ranch', 'messenger_bird'],
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.34,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'arboreal_avian',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.ranch.${ITEM_ID}.name`,
  i18nLoreKey: `pack.ranch.${ITEM_ID}.lore`,
  name: '传书灰信鸽',
  nameEn: 'Carrier Grey Homing Pigeon',
  lore: '认巢本领极强的牧场传书灰信鸽，石板灰双翼缀有两道清晰墨黑翼斑，颈间泛着微弱翠紫虹彩，喂过剥壳火麻仁后便能系上细皮带与竹信筒往返邻镇驿站。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'avian',
    'pigeon',
    'homing_pigeon',
    'ranch',
    'messenger_bird',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile,
  eyeSockets,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.34,
    withersHeightM: 0.26,
    shoulderHeightM: 0.26,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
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
