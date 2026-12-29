/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_plaza_white_doves.js
 * S5 Phase 2 (Wave P2F21 / Seat neon02) standalone V3.2 ambient fauna module:
 * `c10_amb_plaza_white_doves` (pack_c10_ambient_wildlife_and_critters).
 *
 * Town plaza white dove V3.2 sculpt:
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with clean ivory-white layered plumage and soft pearl-grey covert shading.
 * - Plump foraging breast, gently arched columbid neck with warm sunlit sheen,
 *   rounded dove head with dark glossy eyes, pale waxy cere, and slender pale
 *   beak articulated via `oralSculpt` (`oral: mouth.meta`).
 * - Broad fanned white tail feathers (`tail_0`) with subtle pearl-grey shafts,
 *   and coral-pink avian feet (`foot_L`, `foot_R`) grounded flat at `y = 0`.
 * - Calibrated `motionFit` (`preset: 'humanoid'`, L/R perched foot contacts),
 *   dual LOD (`LOD0` / `LOD1`), and full plaza foraging, perch, and flight actions.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint } from '../../../../core/creature_motion/JointConstraints.js';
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
        -0.024,
        0.008,
        0.024
      ],
      "max": [
        -0.016,
        0.024,
        0.04
      ]
    },
    "center": [
      -0.02,
      0.016,
      0.032
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 15986662,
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
        0.024,
        0.008,
        0.024
      ],
      "max": [
        0.032,
        0.024,
        0.04
      ]
    },
    "center": [
      0.028,
      0.016,
      0.032
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 15986662,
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


export const ITEM_ID = 'c10_amb_plaza_white_doves';
export const ASSET_ID = ITEM_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE_M = 0.008;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.032, 0, 0.016]),
      max: Object.freeze([-0.016, 0.032, 0.048]),
    }),
    center: Object.freeze([-0.024, 0.016, 0.032]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x1a1816,
    eyelidHex: 0xf3efe6,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0, 0.016]),
      max: Object.freeze([0.04, 0.032, 0.048]),
    }),
    center: Object.freeze([0.032, 0.016, 0.032]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x1a1816,
    eyelidHex: 0xf3efe6,
    nocturnal: false,
  }),
]);

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.52,
  wingAsymmetry: 0.06,
  glideRatio: 0.38,
  wingLag: 0.50,
  breathHz: 0.48,
  breath: 0.004,
  sway: 0.075,
  counter: 0.064,
  curiosity: 0.26,
  tailLag: 0.34,
  crestLag: 0.16,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.40,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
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
  'graze',
  'bank',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Coral-pink avian foot pivots sit at y = 3 voxels (0.024m); toes rest flat at y = 0.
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
  ivoryBright: 0xfbf9f4,
  ivoryWarm: 0xf3efe6,
  pearlLight: 0xe6e6e8,
  pearlGrey: 0xd4d7dd,
  pearlShade: 0xbcc2cc,
  neckGlow: 0xf5efe9,
  tailShaft: 0xc9cfd8,
  wingTipPearl: 0xdce0e7,
  cerePale: 0xf4f1ea,
  beakPale: 0xd9bc86,
  beakShade: 0xb89964,
  beakTip: 0x5c5550,
  eyeDark: 0x161414,
  eyeRim: 0xc27b38,
  footCoral: 0xd96e68,
  footCoralShade: 0xb3524d,
  clawPale: 0xdcd0c4,
  gum: 0x2e2420,
  palate: 0xdc938c,
  tongue: 0xe8a09a,
});

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump town plaza dove body (-Z tapered rump to +Z full rounded breast).
const trunkProfile = axialProfile([
  [-16, 15.6, 2.8, 2.6],
  [-12, 16.0, 5.8, 5.2],
  [-6, 16.3, 8.2, 7.2],
  [1, 16.9, 8.9, 8.0],
  [7, 17.8, 8.2, 7.8],
  [12, 19.2, 6.0, 5.8],
  [15, 20.6, 4.0, 4.0],
]);

// Graceful columbid neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [2, 17.6, 4.8, 4.6],
  [7, 19.2, 4.6, 4.4],
  [11, 21.6, 4.1, 4.1],
  [14, 24.4, 3.7, 3.7],
  [16, 26.8, 3.7, 3.7],
]);

// Rounded dove head tapering into a slender tapered pale-ivory beak (+Z), with rear margin for loftSocketPlug.
const headProfile = axialProfile([
  [4, 25.4, 3.8, 3.8],
  [9, 26.4, 4.2, 4.0],
  [13, 27.2, 4.4, 4.1],
  [16, 27.4, 4.3, 4.0],
  [19, 26.6, 2.7, 2.5],
  [21, 26.0, 1.5, 1.4],
  [24, 25.5, 0.95, 0.95],
  [27, 25.1, 0.5, 0.55],
]);

function shadeDoveBody(x, y, z, v, u) {
  const n = featherHash(x + 11, y + 19, z + 31);
  // Warm sunlit ivory crown and plump breast front
  if (z >= 4 && v > -0.25 && Math.abs(u) < 0.72) {
    return n > 0.55 ? PALETTE.ivoryWarm : PALETTE.ivoryBright;
  }
  if (v > 0.45 && Math.abs(u) < 0.62) return PALETTE.ivoryBright;
  // Soft pearl-grey shading along lower belly and flanks
  if (v < -0.48) return n > 0.48 ? PALETTE.pearlGrey : PALETTE.pearlShade;
  if (v < -0.15) return n > 0.52 ? PALETTE.pearlLight : PALETTE.pearlGrey;
  return n > 0.50 ? PALETTE.ivoryWarm : PALETTE.pearlLight;
}

function shadeDoveNeck(x, y, z, v) {
  const n = featherHash(x + 3, y + 13, z + 23);
  if (y >= 22 && y <= 25 && z >= 12) return n > 0.45 ? PALETTE.neckGlow : PALETTE.ivoryBright;
  return v < -0.25 ? PALETTE.pearlLight : PALETTE.ivoryWarm;
}

function shadeDoveHead(x, y, z, v, u) {
  // Slender pale ivory-ochre beak with darker slate-brown tip
  if (z >= 25) return PALETTE.beakTip;
  if (z >= 21) return v < -0.15 ? PALETTE.beakShade : PALETTE.beakPale;
  // Crisp pale waxy white cere at upper beak base
  if (z >= 19 && z <= 20 && v > 0.05 && Math.abs(u) < 0.65) return PALETTE.cerePale;
  if (v > 0.35) return PALETTE.ivoryBright;
  return v < -0.28 ? PALETTE.pearlLight : PALETTE.ivoryWarm;
}

function sculptFourFoldDoveWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, ivory-white covert arch)
  const shXLo = s < 0 ? -12 : 4;
  const shXHi = s < 0 ? -4 : 12;
  part(shoulder, 'torso', [s * 8, 18, 4], [shXLo, 14, -2], [shXHi, 22, 9], (draw) => {
    for (let z = -1; z <= 8; z++) {
      for (let y = 15; y <= 20; y++) {
        const xOut = s * Math.round(8.2 + (y === 18 ? 1.0 : 0.2));
        const col = y >= 19 ? PALETTE.ivoryBright : y <= 16 ? PALETTE.pearlGrey : PALETTE.ivoryWarm;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.pearlLight);
      }
    }
    draw.rod(
      [
        [s * 7.4, 18.4, 6.2, 1.8],
        [s * 8.6, 17.8, 3.0, 2.0],
        [s * 8.4, 17.0, -0.4, 1.7],
      ],
      PALETTE.ivoryBright,
    );
  });

  // 2. Wing Inner (layered ivory coverts with soft pearl-grey lower edging)
  const inXLo = s < 0 ? -12 : 5;
  const inXHi = s < 0 ? -5 : 12;
  part(inner, shoulder, [s * 9, 17, 0], [inXLo, 12, -10], [inXHi, 21, 2], (draw) => {
    for (let z = -9; z <= 1; z++) {
      const yTop = Math.round(19.6 + (z + 4) * 0.12);
      const yBot = Math.round(13.2 - (z + 4) * 0.08);
      for (let y = yBot; y <= yTop; y++) {
        const xOut = s * Math.round(8.8 + (y >= 16 && y <= 18 ? 0.8 : 0));
        const layeredEdge = y === yBot || (z % 3 === 0 && y < 16);
        const col = layeredEdge
          ? PALETTE.pearlGrey
          : y >= yTop - 1
            ? PALETTE.ivoryBright
            : PALETTE.ivoryWarm;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.pearlLight);
      }
    }
  });

  // 3. Wing Wrist (secondary remiges tapering neatly toward rump)
  const wrXLo = s < 0 ? -11 : 4;
  const wrXHi = s < 0 ? -4 : 11;
  part(wrist, inner, [s * 8, 16, -9], [wrXLo, 12, -17], [wrXHi, 20, -7], (draw) => {
    for (let z = -16; z <= -8; z++) {
      const t = (-8 - z) / 8;
      const xOut = s * Math.round(8.4 - t * 2.2);
      const yTop = Math.round(18.6 - t * 1.4);
      const yBot = Math.round(13.4 + t * 0.8);
      for (let y = yBot; y <= yTop; y++) {
        const col = y === yBot ? PALETTE.pearlShade : y >= yTop - 1 ? PALETTE.ivoryBright : PALETTE.wingTipPearl;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.pearlGrey);
      }
    }
  });

  // 4. Wing Tip (crossed ivory-pearl primary tips resting cleanly over tail base)
  const tpXLo = s < 0 ? -8 : 1;
  const tpXHi = s < 0 ? -1 : 8;
  part(tip, wrist, [s * 6, 16, -16], [tpXLo, 13, -24], [tpXHi, 19, -15], (draw) => {
    for (let i = 0; i <= 7; i++) {
      const z = -16 - i;
      const xOut = s * Math.max(2, Math.round(5.8 - i * 0.45));
      const yMid = Math.round(16.0 + i * 0.16);
      draw.point(xOut, yMid, z, i > 4 ? PALETTE.pearlGrey : PALETTE.wingTipPearl);
      draw.point(xOut, yMid + 1, z, PALETTE.ivoryBright);
      if (i < 5) draw.point(xOut, yMid - 1, z, PALETTE.pearlShade);
    }
  });
}

function sculptFannedDoveTail(draw) {
  // Broad gently fanned white tail feathers with soft pearl-grey shafts
  const featherXs = [-5, -3, -1, 0, 1, 3, 5];
  for (let i = 0; i < featherXs.length; i++) {
    const endX = featherXs[i];
    const outer = Math.abs(endX) >= 4;
    const endZ = outer ? -27 : -29;
    const endY = outer ? 15.8 : 15.2;
    draw.rod(
      [
        [endX * 0.30, 15.6, -14.0, 1.15],
        [endX * 0.68, 15.4, -21.0, 1.05],
        [endX, endY, endZ, 0.90],
      ],
      outer ? PALETTE.pearlLight : PALETTE.ivoryBright,
    );
    if (!outer) {
      draw.point(Math.round(endX * 0.72), Math.round(endY), -23, PALETTE.tailShaft);
      draw.point(Math.round(endX), Math.round(endY), endZ + 1, PALETTE.pearlGrey);
    }
  }
}

function sculptCoralAvianFoot(draw, cx, footZ) {
  // Coral-pink ankle pad above toes
  for (let x = cx - 1; x <= cx + 1; x++) {
    for (let y = 1; y <= 3; y++) {
      for (let z = footZ - 1; z <= footZ + 1; z++) {
        draw.point(x, y, z, y === 1 ? PALETTE.footCoralShade : PALETTE.footCoral);
      }
    }
  }
  // Three splayed forward coral-pink toes resting flat on y = 0
  for (const [dxEnd, dzEnd] of [[-2, 5], [0, 6], [2, 5]]) {
    for (let k = 1; k <= 5; k++) {
      const t = k / 5;
      const x = Math.round(cx + dxEnd * t);
      const z = Math.round(footZ + dzEnd * t);
      const isClaw = k === 5;
      draw.point(x, 0, z, isClaw ? PALETTE.clawPale : PALETTE.footCoral);
      if (!isClaw && k <= 3) draw.point(x, 1, z, PALETTE.footCoral);
    }
  }
  // Rear hallux toe resting flat at y = 0
  for (let z = footZ - 3; z <= footZ - 1; z++) {
    draw.point(cx, 0, z, PALETTE.footCoralShade);
  }
  draw.point(cx, 0, footZ - 4, PALETTE.clawPale);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 26, 16];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(25.6 - Math.max(0, z - 20) * 0.08),
    tip: 25,
    baleen: false,
    skin: shadeDoveHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const doveLimits = {
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  };
  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    limits: doveLimits,
    oral: { ...mouth.meta, back: 17, tip: 22 },
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions,
  });

  const _w13HexLut = new Map([
    [PALETTE.ivoryBright, 'feather'],
    [PALETTE.ivoryWarm, 'feather'],
    [PALETTE.pearlLight, 'feather'],
    [PALETTE.pearlGrey, 'feather'],
    [PALETTE.pearlShade, 'feather'],
    [PALETTE.neckGlow, 'feather'],
    [PALETTE.tailShaft, 'feather'],
    [PALETTE.wingTipPearl, 'feather'],
    [PALETTE.cerePale, 'skin_living'],
    [PALETTE.beakPale, 'plaster'],
    [PALETTE.beakShade, 'plaster'],
    [PALETTE.beakTip, 'plaster'],
    [PALETTE.footCoral, 'scale'],
    [PALETTE.footCoralShade, 'scale'],
    [PALETTE.clawPale, 'plaster'],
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

  // 1. Pelvis / Rear Rump (parented to root, full ivory-pearl underside)
  part('pelvis', 'root', [0, 16, -6], [-10, 8, -17], [10, 24, 5], (draw) => {
    draw.loft(trunkProfile, -16, 1, shadeDoveBody, { capStart: true, capEnd: true });
    const [cyF, rxF, ryF] = trunkProfile(1);
    for (let step = 1; step <= 3; step++) {
      const zc = 1 + step;
      const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
      const rrx = Math.max(1, rxF * sc);
      const rry = Math.max(1, ryF * sc);
      for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
        for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
          if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
            draw.point(dx, Math.round(cyF + dy), zc, PALETTE.pearlGrey);
          }
        }
      }
    }
  });

  // 2. Plump Dove Torso / Breast (parented to pelvis)
  const torsoPlug = loftSocketPlug(trunkProfile, -3, -1, 0.28, 2);
  part('torso', 'pelvis', [0, 17, -2], [-11, 8, -9], [11, 26, 17], (draw) => {
    draw.loft(trunkProfile, -3, 15, shadeDoveBody);
    torsoPlug.draw(draw.loft, PALETTE.pearlGrey);
  });

  // 3. Broad Fanned White Tail Feathers (`tail_0`)
  part('tail_0', 'pelvis', [0, 16, -14], [-8, 12, -31], [8, 20, -10], (draw) => {
    draw.loft(trunkProfile, -16, -12, shadeDoveBody);
    sculptFannedDoveTail(draw);
  });

  // 4. Gently Arched Columbid Neck (`neck_0`) with Socket Plug
  const neck0Plug = loftSocketPlug(neckProfile, 10, -1, 0.34, 2);
  part('neck_0', 'torso', [0, 20, 10], [-6, 15, 4], [6, 29, 18], (draw) => {
    draw.loft(neckProfile, 9, 16, shadeDoveNeck);
    neck0Plug.draw(draw.loft, PALETTE.pearlLight);
  });

  // 5. Rounded Dove Head (`head`) with Glossy Eyes, Pale Cere & Slender Tapered Upper Beak
  const headPlug = loftSocketPlug(headProfile, 12, -1, 0.34, 2);
  const lipAt = (z) => 25.6 - Math.max(0, z - 20) * 0.08;
  partEye('head', 'neck_0', [0, 26, 13], [-6, 20, 6], [6, 34, 30], (draw, setMat, clearMat) => {
    draw.loft(headProfile, 11, 27, (x, y, z, v, u) => {
      if (z >= 21 && y < lipAt(z)) return null;
      return shadeDoveHead(x, y, z, v, u);
    });
    headPlug.draw(draw.loft, PALETTE.pearlLight);
    // Clean centered slender tapered upper beak tip
    draw.point(0, 26, 24, PALETTE.beakPale);
    draw.point(0, 26, 25, PALETTE.beakPale);
    draw.point(0, 25, 26, PALETTE.beakTip);
    draw.point(0, 25, 27, PALETTE.beakTip);
    // Symmetric glossy dark dove eyes clearly visible in BOTH +Z and side views (matched lodStep: 2 bins)
    for (const s of [-1, 1]) {
      // Clear any overhanging ivory cheek/brow voxels strictly in front of eye plane (z = 18..20)
      for (let y = 27; y <= 28; y++) {
        for (let z = 18; z <= 20; z++) {
          clearMat(s * 3, y, z);
          clearMat(s * 4, y, z);
          clearMat(s * 5, y, z);
        }
      }
      // Mirror-symmetric solid dark eye block at x = s * (3..4), y = 27..28, z = 16..18
      for (let y = 27; y <= 28; y++) {
        for (let z = 16; z <= 18; z++) {
          setMat(s * 3, y, z, PALETTE.eyeDark, 'eye_cornea');
          setMat(s * 4, y, z, PALETTE.eyeDark, 'eye_cornea');
          setMat(s * 2, y, z, PALETTE.eyeDark, 1);
        }
      }
      // Clean flush upper/lower ivory lid rim (never occluding +Z eye face)
      for (let z = 16; z <= 17; z++) {
        setMat(s * 3, 29, z, PALETTE.ivoryWarm, 'eyelid_skin');
        setMat(s * 4, 29, z, PALETTE.ivoryWarm, 'eyelid_skin');
      }
    }
    // Interior-only throat bulkhead at z = 16 (enclosed in white skull) + vaulted interior palate at z = 19
    for (let x = -2; x <= 2; x++) {
      for (let y = 24; y <= 28; y++) draw.point(x, y, 16, mouth.meta.throat);
      draw.point(x, 23, 16, PALETTE.ivoryBright);
      const ax = Math.abs(x);
      const roofY = ax === 0 ? 27 : ax === 1 ? 25 : 24;
      for (let y = 21; y < roofY; y++) clearMat(x, y, 19);
      if (ax === 0) {
        draw.point(0, roofY, 19, PALETTE.palate);
        draw.point(0, roofY + 1, 19, PALETTE.ivoryBright);
      } else {
        for (let y = roofY; y <= 27; y++) draw.point(x, y, 19, PALETTE.ivoryBright);
      }
    }
    draw.point(0, 27, 20, PALETTE.cerePale);
    for (const s of [-1, 1]) draw.point(s * 3, 24, 16, PALETTE.ivoryBright);
  });

  // 6. Articulated Slender Lower Beak (`jaw`) with tiny tucked hinge (no oversized pink condyle)
  part('jaw', 'head', hinge, [-4, 22, 16], [4, 28, 28], (draw) => {
    // Solid TMJ hinge anchor inside head throat bulkhead
    for (let z = 16; z <= 18; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 25; y <= 26; y++) draw.point(x, y, z, PALETTE.ivoryWarm);
      }
    }
    // Interior-only cupped tongue trough at z = 19 enclosed by white dove throat feathers
    draw.point(0, 23, 19, PALETTE.ivoryBright);
    draw.point(0, 24, 19, PALETTE.tongue);
    for (const s of [-1, 1]) {
      for (let y = 23; y <= 26; y++) draw.point(s, y, 19, PALETTE.ivoryBright);
    }
    draw.point(0, 24, 20, PALETTE.ivoryWarm);
    // Clean untouched slender tapered lower beak (z = 20..25)
    for (let z = 20; z <= 25; z++) {
      const col = z >= 24 ? PALETTE.beakTip : PALETTE.beakShade;
      draw.point(0, 25, z, col);
      if (z <= 22) {
        draw.point(-1, 25, z, PALETTE.beakPale);
        draw.point(1, 25, z, PALETTE.beakPale);
      }
    }
  });

  // 7-14. Mandatory 4-Segment Folded Wings on Left and Right Sides
  sculptFourFoldDoveWing(part, -1);
  sculptFourFoldDoveWing(part, 1);

  // 15-20. Feathered Thighs, Coral-Pink Tarsi & Grounded Feet (y = 0)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 4;
    const hipZ = -1;
    const kneeZ = -3;
    const footZ = 0;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    // Feathered upper drumstick with natural backward knee bend
    part(upperName, 'pelvis', [cx, 11, hipZ], [cx - 3, 6, kneeZ - 3], [cx + 3, 15, hipZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 13.0, hipZ, 2.3],
          [cx, 10.4, hipZ - 1.0, 1.8],
          [cx, 8.2, kneeZ, 1.3],
        ],
        PALETTE.pearlLight,
      );
    });

    // Coral-pink tarsus angling forward to ankle above y >= 4
    part(lowerName, upperName, [cx, 8, kneeZ], [cx - 2, 4, kneeZ - 2], [cx + 2, 10, footZ + 2], (draw) => {
      draw.rod(
        [
          [cx, 8.6, kneeZ, 1.05],
          [cx, 6.4, (kneeZ + footZ) * 0.5, 0.95],
          [cx, 4.4, footZ - 0.5, 0.95],
        ],
        PALETTE.footCoral,
      );
    });

    // Coral-pink 3-toed + hallux foot resting flat at y = 0
    part(footName, lowerName, [cx, 3, footZ], [cx - 3, 0, footZ - 5], [cx + 3, 4, footZ + 7], (draw) => {
      sculptCoralAvianFoot(draw, cx, footZ);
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
  return wrapDoveWalkGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyDoveWalkGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.2 : 1.0;
  const phi = t * Math.PI * 2 * motionProfile.strideHz * speed + 4.65;
  const s = Math.sin(phi);
  const bob = Math.abs(Math.sin(phi));
  const nod = Math.sin(phi * 2 + 0.35);
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const pelvis = touch('pelvis');
  if (pelvis) {
    pelvis.rotation.x = (0.04 + 0.06 * bob) * amp;
    pelvis.rotation.z = -0.12 * s * amp;
    pelvis.rotation.y = -0.08 * s * amp;
    pelvis.position.y = pelvis.pivotLocal.y + (0.012 + 0.022 * bob) * amp;
  }
  const neck = touch('neck_0');
  if (neck) neck.rotation.x = (0.14 + 0.36 * nod) * amp;
  const head = touch('head');
  if (head) head.rotation.x = (-0.10 - 0.26 * nod) * amp;
  const tail = touch('tail_0');
  if (tail) {
    tail.rotation.x = -0.20 * nod * amp;
    tail.rotation.y = 0.16 * s * amp;
  }
  const mainRx = pelvis ? pelvis.rotation.x : 0;
  for (const [side, dir] of [['L', 1], ['R', -1]]) {
    const swing = s * dir;
    const lift = Math.max(0, swing);
    const back = Math.max(0, -swing);
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = (-0.70 * lift + 0.36 * back) * amp;
    if (lo) lo.rotation.x = 0.90 * lift * amp;
    if (ft) ft.rotation.x = -(mainRx + (up ? up.rotation.x : 0) + (lo ? lo.rotation.x : 0) * 0.8) - 0.12 * lift * amp;
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += (side === 'L' ? -1 : 1) * 0.16 * bob * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapDoveWalkGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateDove(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyDoveWalkGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindDoveMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateDove(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyDoveWalkGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.10, y: 0, z: -0.25 }),
  max: Object.freeze({ x: 0.10, y: 0.27, z: 0.23 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.12,
  height: 0.27,
  center: Object.freeze({ x: 0, y: 0.135, z: 0 }),
});

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '广场白鸽群',
    nameEn: 'Town Plaza White Dove Flock',
    lore: '常年栖落于喷泉石阶与钟楼檐下的洁白群鸽，象牙白层羽配柔和珠灰暗面，胸羽圆润饱满，午后常迈着珊瑚红小爪在石板间踱步啄食麦粒。',
    icon: `icon_${ITEM_ID}`,
    tags: [
      'fauna',
      'small_fauna',
      'arboreal_avian',
      'c10_ambient_wildlife',
      'plaza_coast_wetland',
      'white_doves',
    ],
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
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
  i18nKey: `pack.ambient.${ITEM_ID}.name`,
  i18nLoreKey: `pack.ambient.${ITEM_ID}.lore`,
  name: '广场白鸽群',
  nameEn: 'Town Plaza White Dove Flock',
  lore: '常年栖落于喷泉石阶与钟楼檐下的洁白群鸽，象牙白层羽配柔和珠灰暗面，胸羽圆润饱满，午后常迈着珊瑚红小爪在石板间踱步啄食麦粒。',
  category: 'fauna',
  subCategory: 'ambient_avian',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'small_fauna',
    'arboreal_avian',
    'c10_ambient_wildlife',
    'plaza_coast_wetland',
    'white_doves',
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
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    withersHeightM: 0.22,
    shoulderHeightM: 0.22,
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
