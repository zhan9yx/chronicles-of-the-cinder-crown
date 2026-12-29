/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_eave_house_swallows.js
 * S5 Phase 2 (Wave P2F20 / Seat neon02) standalone V3.2 ambient fauna module:
 * `c10_amb_eave_house_swallows` (pack_c10_ambient_wildlife_and_critters).
 *
 * Eave house swallow (barn swallow) V3.2 sculpt:
 * - Mandatory 4-segment folded swept wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with glossy indigo-blue coverts and long swept-back dark primary tips.
 * - Glossy indigo-blue crown and back, warm chestnut-red forehead and throat,
 *   crisp dark indigo chest band, creamy-white belly, and deeply forked
 *   twin-streamer scissor tail (`tail_0`) with subtle white inner spots.
 * - Nimble insect-catching beak articulated via `oralSculpt` (`oral: mouth.meta`),
 *   tiny perched passerine feet (`foot_L`, `foot_R`) grounded flat at `y = 0`,
 *   `motionFit` (`preset: 'humanoid'`, L/R foot contacts), dual LOD (`LOD0` / `LOD1`),
 *   and full aerial banking/gliding/perch animations.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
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
        -0.018,
        0.006,
        0.012
      ],
      "max": [
        -0.012,
        0.018,
        0.024
      ]
    },
    "center": [
      -0.015,
      0.012,
      0.018
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 2503245,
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
        0.018,
        0.006,
        0.012
      ],
      "max": [
        0.024,
        0.018,
        0.024
      ]
    },
    "center": [
      0.021,
      0.012,
      0.018
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 2503245,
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


export const ITEM_ID = 'c10_amb_eave_house_swallows';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE_M = 0.006;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.024, 0, 0.006]),
      max: Object.freeze([-0.012, 0.024, 0.03]),
    }),
    center: Object.freeze([-0.018, 0.012, 0.018]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.006,
    pupilShape: 'Round',
    irisHex: 0x181b22,
    eyelidHex: 0x26324d,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.018, 0, 0.006]),
      max: Object.freeze([0.03, 0.024, 0.03]),
    }),
    center: Object.freeze([0.024, 0.012, 0.018]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.006,
    pupilShape: 'Round',
    irisHex: 0x181b22,
    eyelidHex: 0x26324d,
    nocturnal: false,
  }),
]);

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.72,
  wingAsymmetry: 0.07,
  glideRatio: 0.46,
  wingLag: 0.50,
  breathHz: 0.54,
  breath: 0.005,
  sway: 0.08,
  counter: 0.09,
  curiosity: 0.28,
  tailLag: 0.36,
  crestLag: 0.18,
  windup: 0.20,
  strike: 0.20,
  recovery: 0.34,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'bank',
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

// Tiny perched passerine foot pivots sit at y = 3 voxels (0.018m); toes rest flat at y = 0.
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
  indigoGloss: 0x1d2f5e,
  indigoSheen: 0x2c4785,
  indigoDeep: 0x121d3b,
  chestBand: 0x172447,
  chestnutRed: 0xa63c24,
  chestnutDeep: 0x802a18,
  bellyCream: 0xf2e9d8,
  bellyWarm: 0xe3d5be,
  primaryBlack: 0x161a26,
  tailSpotWhite: 0xeaeef5,
  beakBlack: 0x1a1c20,
  beakEdge: 0x353840,
  eyeDark: 0x0e0e10,
  eyeIris: 0xffe26a,
  eyeIrisRim: 0xffd052,
  eyeGlint: 0xf5f7fa,
  footDark: 0x363230,
  clawDark: 0x1c1a18,
  gum: 0x2e2420,
  palate: 0xd4847e,
  tongue: 0xe0948e,
});

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Sleek aerodynamic barn swallow torso (-Z tapered rump to +Z chest).
const trunkProfile = axialProfile([
  [-13, 13.4, 2.2, 2.0],
  [-9, 13.8, 4.6, 4.0],
  [-3, 14.2, 6.2, 5.4],
  [3, 14.8, 6.4, 5.8],
  [8, 15.8, 5.4, 5.2],
  [12, 16.8, 4.0, 4.0],
]);

// Short streamlined swallow neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [0, 15.2, 4.2, 4.0],
  [5, 16.2, 4.0, 3.8],
  [9, 17.4, 3.6, 3.6],
  [12, 18.8, 3.4, 3.4],
]);

// Compact rounded swallow head tapering into a short nimble insect-catching beak (+Z).
const headProfile = axialProfile([
  [2, 18.2, 3.6, 3.4],
  [7, 19.2, 4.0, 3.8],
  [11, 19.8, 4.2, 3.8],
  [14, 19.6, 3.6, 3.2],
  [16, 19.0, 2.2, 1.8],
  [18, 18.8, 1.4, 1.3],
  [20, 18.6, 0.8, 0.9],
]);

function shadeSwallowBody(x, y, z, v, u) {
  const n = featherHash(x + 7, y + 17, z + 29);
  // Crisp dark indigo chest band across upper front breast
  if (z >= 6 && z <= 10 && v <= 0.10) return PALETTE.chestBand;
  // Warm chestnut-red throat bleeding into upper neck base
  if (z > 10 && v <= 0.05) return PALETTE.chestnutRed;
  // Creamy-white belly underneath
  if (v < -0.08) return n > 0.55 ? PALETTE.bellyWarm : PALETTE.bellyCream;
  // Glossy indigo-blue dorsal back with metallic blue sheen
  if (v > 0.45 && Math.abs(u) < 0.55 && n > 0.48) return PALETTE.indigoSheen;
  return n > 0.65 ? PALETTE.indigoDeep : PALETTE.indigoGloss;
}

function shadeSwallowNeck(x, y, z, v) {
  // Warm chestnut-red throat in front, glossy indigo nape behind
  if (v < 0.08) return PALETTE.chestnutRed;
  return v > 0.50 ? PALETTE.indigoSheen : PALETTE.indigoGloss;
}

function shadeSwallowHead(x, y, z, v, u) {
  // Nimble dark insect-catching beak
  if (z >= 16) return v < -0.20 ? PALETTE.beakEdge : PALETTE.beakBlack;
  // Warm chestnut-red forehead & throat mask
  if (z >= 13 && Math.abs(u) < 0.72 && v < 0.58) {
    return v < -0.15 ? PALETTE.chestnutDeep : PALETTE.chestnutRed;
  }
  // Glossy indigo-blue crown & nape
  if (v > 0.45 && Math.abs(u) < 0.55) return PALETTE.indigoSheen;
  return PALETTE.indigoGloss;
}

function sculptFourFoldSwallowWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, sleek solid aerodynamic indigo arch)
  const shXLo = s < 0 ? -9 : 3;
  const shXHi = s < 0 ? -3 : 9;
  part(shoulder, 'torso', [s * 6, 15, 4], [shXLo, 12, -2], [shXHi, 19, 8], (draw) => {
    for (let z = -1; z <= 7; z++) {
      for (let y = 13; y <= 17; y++) {
        const xOut = s * Math.round(6.2 + (y === 15 ? 0.8 : 0));
        draw.point(xOut, y, z, y >= 16 ? PALETTE.indigoSheen : PALETTE.indigoGloss);
        draw.point(xOut - s, y, z, PALETTE.indigoGloss);
        draw.point(xOut - s * 2, y, z, PALETTE.indigoDeep);
      }
    }
  });

  // 2. Wing Inner (glossy swept-back coverts hugging the streamlined flank)
  const inXLo = s < 0 ? -10 : 3;
  const inXHi = s < 0 ? -3 : 10;
  part(inner, shoulder, [s * 6, 15, 0], [inXLo, 12, -10], [inXHi, 19, 2], (draw) => {
    for (let z = -9; z <= 1; z++) {
      for (let y = 13; y <= 17; y++) {
        const xOut = s * Math.round(6.4 + (y === 15 ? 0.8 : 0));
        draw.point(xOut, y, z, y >= 16 ? PALETTE.indigoSheen : PALETTE.indigoGloss);
        draw.point(xOut - s, y, z, PALETTE.indigoGloss);
        draw.point(xOut - s * 2, y, z, PALETTE.indigoDeep);
      }
    }
  });

  // 3. Wing Wrist (long swept secondaries tapering neatly past the rump)
  const wrXLo = s < 0 ? -9 : 2;
  const wrXHi = s < 0 ? -2 : 9;
  part(wrist, inner, [s * 6, 15, -8], [wrXLo, 12, -17], [wrXHi, 18, -6], (draw) => {
    for (let z = -16; z <= -7; z++) {
      const t = (-7 - z) / 9;
      const yMin = Math.round(13 + t * 1.4);
      const yMax = Math.round(17 - t * 1.0);
      const xOut = s * Math.round(6.2 - t * 1.8);
      for (let y = yMin; y <= yMax; y++) {
        draw.point(xOut, y, z, PALETTE.indigoDeep);
        draw.point(xOut - s, y, z, PALETTE.primaryBlack);
      }
    }
  });

  // 4. Wing Tip (long scythe-pointed dark primary tips extending over tail base)
  const tpXLo = s < 0 ? -7 : 1;
  const tpXHi = s < 0 ? -1 : 7;
  part(tip, wrist, [s * 4, 15, -15], [tpXLo, 13, -24], [tpXHi, 17, -13], (draw) => {
    draw.rod(
      [
        [s * 4.4, 15.0, -14.2, 1.4],
        [s * 3.2, 14.8, -18.4, 1.1],
        [s * 1.8, 14.6, -22.5, 0.75],
      ],
      PALETTE.primaryBlack,
    );
  });
}

function sculptTinyPerchedFoot(draw, cx, cz) {
  draw.rod(
    [
      [cx, 6.2, cz - 0.2, 1.15],
      [cx, 3.4, cz, 1.05],
      [cx, 1.0, cz + 0.3, 0.95],
    ],
    PALETTE.footDark,
  );
  // Three slender forward toes + rear hallux flat at y = 0
  for (const [dxEnd, dzEnd] of [[-1, 3], [0, 4], [1, 3]]) {
    for (let k = 0; k <= 3; k++) {
      const t = k / 3;
      draw.point(Math.round(cx + dxEnd * t), 0, Math.round(cz + dzEnd * t), k === 3 ? PALETTE.clawDark : PALETTE.footDark);
    }
  }
  draw.point(cx, 0, cz - 1, PALETTE.footDark);
  draw.point(cx, 0, cz - 2, PALETTE.clawDark);
}

const SWALLOW_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.36, 0.42], ry: [-0.28, 0.28], rz: [-0.2, 0.2], bend: 0.42 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.52, 0.62], ry: [-0.58, 0.58], rz: [-0.25, 0.25], bend: 0.62 }),
  head: jointLimits('head', false, { rx: [-0.52, 0.62], ry: [-0.62, 0.62], rz: [-0.25, 0.25], bend: 0.62 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.48, 0.48], ry: [-0.35, 0.35], rz: [-0.22, 0.22], bend: 0.48 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.32, 0.32], ry: [-0.14, 0.14], rz: [-0.18, 0.58] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.32, 0.32], ry: [-0.14, 0.14], rz: [-0.58, 0.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-0.85, 1.15] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-1.15, 0.85] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.24, 0.24], ry: [-0.20, 0.20], rz: [-0.85, 1.15] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.24, 0.24], ry: [-0.20, 0.20], rz: [-1.15, 0.85] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-0.85, 1.15] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-1.15, 0.85] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 18, 11];

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { back: 12, tip: 18, palate: PALETTE.palate, tongue: PALETTE.tongue, throat: 0x4a1f26 },
    limits: SWALLOW_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    solve(n, t, clip) {
      const isWalk = clip === 'walk' || clip === 'run';
      const isStrike = clip === 'attack' || clip === 'attack_bite';
      if (isWalk) {
        const bob = Math.sin(t * 14.0);
        if (n.name === 'neck_0') n.rotation.x += 0.24 * bob;
        if (n.name === 'head') n.rotation.x -= 0.16 * bob;
        if (n.name === 'tail_0') n.rotation.x += 0.2 * bob;
      } else if (isStrike) {
        // Bold forward swoop-peck lunge with counterbalancing forked scissor tail
        if (n.name === 'torso') n.rotation.x += 0.3;
        if (n.name === 'neck_0') n.rotation.x += 0.44;
        if (n.name === 'head') n.rotation.x += 0.26;
        if (n.name === 'tail_0') n.rotation.x -= 0.38;
      }
    },
  });

  const _w13HexLut = new Map([
    [PALETTE.indigoGloss, 'feather'],
    [PALETTE.indigoSheen, 'feather'],
    [PALETTE.indigoDeep, 'feather'],
    [PALETTE.chestBand, 'feather'],
    [PALETTE.chestnutRed, 'feather'],
    [PALETTE.chestnutDeep, 'feather'],
    [PALETTE.bellyCream, 'feather'],
    [PALETTE.bellyWarm, 'feather'],
    [PALETTE.primaryBlack, 'feather'],
    [PALETTE.tailSpotWhite, 'feather'],
    [PALETTE.beakBlack, 'plaster'],
    [PALETTE.beakEdge, 'plaster'],
    [PALETTE.footDark, 'scale'],
    [PALETTE.clawDark, 'plaster'],
    [PALETTE.gum, 'skin_living'],
    [PALETTE.palate, 'skin_living'],
    [PALETTE.tongue, 'skin_living'],
  ]);
  _w13WrapBones(
    model,
    (n) => /claw/i.test(n) ? 'plaster' : /leg|foot|toe|tarsus/i.test(n) ? 'scale' : /beak|bill|jaw/i.test(n) ? 'plaster' : 'feather',
    (n, r, g, b, p) => {
      const rgb = (r << 16) | (g << 8) | b;
      if (_w13HexLut.has(rgb)) return _w13HexLut.get(rgb);
      return p;
    },
  );
  const part = sculptor(model);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    model.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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

  // 1. Sleek Tapered Rear / Pelvis
  part('pelvis', 'root', [0, 14, -5], [-8, 8, -15], [8, 21, 6], (draw) => {
    draw.loft(trunkProfile, -13, 2, shadeSwallowBody);
    const [cyP, rxP, ryP] = trunkProfile(2);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zc = 2 + dz;
      draw.loft(() => [cyP, Math.max(1, rxP * sc), Math.max(1, ryP * sc)], zc, zc, shadeSwallowBody);
    }
  });

  // 2. Aerodynamic Swallow Torso
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.26, 2);
  part('torso', 'pelvis', [0, 15, -2], [-8, 8, -8], [8, 22, 14], (draw) => {
    draw.loft(trunkProfile, -2, 12, shadeSwallowBody);
    torsoPlug.draw(draw.loft, PALETTE.indigoDeep);
  });

  // 3. Deeply Forked Twin-Streamer Scissor Tail (`tail_0`) with White Inner Spots
  part('tail_0', 'pelvis', [0, 13, -12], [-8, 8, -32], [8, 16, -10], (draw) => {
    // Short central forked base feathers (-12..-18)
    for (let z = -18; z <= -12; z++) {
      const t = (-12 - z) / 6;
      const halfW = Math.round(2.0 + t * 1.4);
      const yMid = Math.round(13.2 - t * 1.0);
      for (let x = -halfW; x <= halfW; x++) {
        if (z <= -16 && Math.abs(x) <= 1) continue; // deep V-fork notch
        const isSpot = z === -16 && Math.abs(x) === 2;
        draw.point(x, yMid, z, isSpot ? PALETTE.tailSpotWhite : PALETTE.indigoDeep);
      }
    }
    // Signature twin long slender outer scissor-tail streamers (-17..-30)
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 2.5, 12.6, -15.5, 1.1],
          [s * 3.8, 12.0, -20.5, 0.9],
          [s * 5.0, 11.4, -25.5, 0.75],
          [s * 6.0, 10.8, -30.0, 0.6],
        ],
        PALETTE.primaryBlack,
      );
      draw.point(s * 3, 12, -19, PALETTE.tailSpotWhite);
    }
  });

  // 4. Short Streamlined Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 8, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 17, 8], [-5, 12, 2], [5, 22, 13], (draw) => {
    draw.loft(neckProfile, 6, 12, shadeSwallowNeck);
    neck0Plug.draw(draw.loft, PALETTE.indigoDeep);
  });

  // 5. Glossy Indigo Swallow Head + Chestnut Forehead/Throat + Crisp Short Pointed Black Beak
  const headPlug = loftSocketPlug(headProfile, 10, -1, 0.40, 2);
  partEye('head', 'neck_0', [0, 19, 10], [-5, 15, 4], [5, 25, 22], (draw, setMat, clearMat) => {
    draw.loft(headProfile, 8, 15, shadeSwallowHead);
    headPlug.draw(draw.loft, PALETTE.indigoDeep);
    // Clean short pointed jet-black insect-catching upper swallow beak (no pink snout)
    for (let z = 15; z <= 20; z++) {
      const halfW = z <= 17 ? 1 : 0;
      const yTop = z <= 17 ? 20 : 19;
      for (let x = -halfW; x <= halfW; x++) {
        for (let y = 19; y <= yTop; y++) {
          draw.point(x, y, z, z <= 16 && y === 20 ? PALETTE.chestnutRed : PALETTE.beakBlack);
        }
      }
    }
    for (const s of [-1, 1]) {
      for (let y = 19; y <= 22; y++) {
        for (let z = 11; z <= 14; z++) {
          const isCore = y >= 20 && y <= 21 && z >= 12 && z <= 13;
          clearMat(s * 4, y, z);
          clearMat(s * 3, y, z);
          if (isCore) {
            const col = (y === 21 && z === 13)
              ? PALETTE.eyeGlint
              : (y === 20 && z === 13)
                ? PALETTE.eyeDark
                : (y === 21 ? PALETTE.eyeIris : PALETTE.eyeIrisRim);
            setMat(s * 3, y, z, col, 'eye_cornea');
            setMat(s * 2, y, z, 0x161414, 1);
          } else if (y === 22 || y === 19 || z === 11 || z === 14) {
            setMat(s * 4, y, z, PALETTE.indigoDeep, 'eyelid_skin');
            setMat(s * 3, y, z, PALETTE.indigoDeep, 'eyelid_skin');
          }
        }
      }
    }
    // Sealed interior throat bulkhead + strictly enclosed vaulted palate inside beak base
    for (let z = 11; z <= 12; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 16; y <= 20; y++) draw.point(x, y, z, 0x4a1f26);
        draw.point(x, 15, z, PALETTE.chestnutDeep);
      }
    }
    for (let z = 14; z <= 15; z++) {
      // Centerline vaulted palate strictly enclosed beneath chestnut forehead/beak roof (y >= 21)
      for (let y = 15; y < 20; y++) clearMat(0, y, z);
      draw.point(0, 20, z, PALETTE.palate);
      draw.point(0, 21, z, z === 14 ? PALETTE.chestnutRed : PALETTE.chestnutDeep);
      // Exterior beak/face walls at |x|=1 and |x|=2 keep natural plumage/beak silhouette with relief
      for (const s of [-1, 1]) {
        for (let y = 15; y < 19; y++) clearMat(s, y, z);
        draw.point(s, 19, z, z === 14 ? PALETTE.chestnutRed : PALETTE.beakBlack);
        draw.point(s, 20, z, z === 14 ? PALETTE.chestnutRed : PALETTE.chestnutDeep);
        for (let y = 15; y < 17; y++) clearMat(s * 2, y, z);
        draw.point(s * 2, 17, z, PALETTE.chestnutDeep);
      }
    }
  });

  // 6. Articulated Nimble Short Black Lower Beak (`jaw`)
  part('jaw', 'head', hinge, [-3, 14, 11], [3, 19, 20], (draw) => {
    // Solid TMJ hinge anchor inside head throat bulkhead (zero split in bite/LOD1)
    for (let z = 11; z <= 13; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 16; y <= 18; y++) draw.point(x, y, z, PALETTE.chestnutDeep);
      }
    }
    for (let z = 14; z <= 19; z++) {
      const halfW = z <= 17 ? 1 : 0;
      for (let x = -halfW; x <= halfW; x++) {
        const col = z === 14 ? PALETTE.chestnutDeep : z === 19 ? PALETTE.beakBlack : PALETTE.beakEdge;
        if (z <= 15 && x === 0) {
          // Recessed interior tongue strictly enclosed by outer beak walls (|x|=1) and chin floor (y=15)
          draw.point(0, 15, z, PALETTE.chestnutDeep);
          draw.point(0, 16, z, PALETTE.tongue);
        } else {
          draw.point(x, 18, z, col);
          if (z <= 16) draw.point(x, 17, z, z === 14 ? PALETTE.chestnutDeep : PALETTE.beakBlack);
          if (z <= 16) draw.point(x, 16, z, z === 14 ? PALETTE.chestnutDeep : PALETTE.chestnutDeep);
        }
      }
    }
  });

  // 7-14. Mandatory 4-Segment Folded Swept Wings on Left and Right Sides
  sculptFourFoldSwallowWing(part, -1);
  sculptFourFoldSwallowWing(part, 1);

  // 15-20. Tiny Perched Swallow Legs & Feet grounded strictly at y = 0
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 3;
    const hipZ = -1;
    const kneeZ = -3;
    const footZ = 0;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    part(upperName, 'pelvis', [cx, 10, hipZ], [cx - 3, 6, kneeZ - 2], [cx + 3, 13, hipZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 11.4, hipZ, 1.8],
          [cx, 9.0, hipZ - 1.0, 1.4],
          [cx, 7.4, kneeZ, 1.1],
        ],
        PALETTE.bellyWarm,
      );
    });

    // Slender lower tarsus slopes forward cleanly with ankle overlap sleeve
    part(lowerName, upperName, [cx, 7, kneeZ], [cx - 2, 2, kneeZ - 2], [cx + 2, 9, footZ + 2], (draw) => {
      draw.rod(
        [
          [cx, 7.6, kneeZ, 0.95],
          [cx, 5.8, (kneeZ + footZ) * 0.5, 0.95],
          [cx, 2.2, footZ - 0.1, 1.05],
        ],
        PALETTE.footDark,
      );
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 2, 0, footZ - 3], [cx + 2, 7, footZ + 5], (draw) => {
      sculptTinyPerchedFoot(draw, cx, footZ);
    });
  }

  const handle = model.complete();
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
  return handle;
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.06, y: 0, z: -0.20 }),
  max: Object.freeze({ x: 0.06, y: 0.16, z: 0.14 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.09,
  height: 0.18,
  center: Object.freeze({ x: 0, y: 0.09, z: 0 }),
});

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '屋檐家燕群',
    nameEn: 'Roof-Eave Barn Swallow Flock',
    lore: '在村镇骑楼木梁与青瓦屋檐下衔泥筑巢的剪尾小鸟，背羽绀青带金属光泽而额喉栗红，胸横暗蓝羽带配乳白腹羽，双叉剪尾灵动，雨前常低空掠水捕食飞虫。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'tiny_critter', 'arboreal_avian', 'swallow', 'ambient', 'village_eaves'],
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.30,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'arboreal_avian',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.ambient.${ITEM_ID}.name`,
  i18nLoreKey: `pack.ambient.${ITEM_ID}.lore`,
  name: '屋檐家燕群',
  nameEn: 'Roof-Eave Barn Swallow Flock',
  lore: '在村镇骑楼木梁与青瓦屋檐下衔泥筑巢的剪尾小鸟，背羽绀青带金属光泽而额喉栗红，胸横暗蓝羽带配乳白腹羽，双叉剪尾灵动，雨前常低空掠水捕食飞虫。',
  category: 'fauna',
  subCategory: 'ambient_avian',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'tiny_critter',
    'arboreal_avian',
    'swallow',
    'ambient',
    'village_eaves',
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
    bodySizeM: 0.30,
    withersHeightM: 0.15,
    shoulderHeightM: 0.15,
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

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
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
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
