/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_red_comb_barred_hen.js
 * S5 Phase 2 (Wave P2F19 / Seat neon02) standalone V3.2 ranch livestock module:
 * `c8_rnch_red_comb_barred_hen` (pack_c8_ranch_livestock_pets_and_coops).
 *
 * Ranch red-comb barred Plymouth Rock hen V3.2 sculpt:
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with crisp charcoal-and-white transverse barred plumage.
 * - Plump rounded barred body, proud upright barred tail fan (`tail_0`),
 *   bright crimson serrated comb crowning the head, twin crimson wattles
 *   beneath the jaw, bright amber eyes, and articulated golden pecking beak
 *   via `oralSculpt` (`oral: mouth.meta`).
 * - Fluffy drumsticks, scaled yellow shanks, and 3-toed yellow scratching feet
 *   (`foot_L`, `foot_R`) grounded flat at `y = 0`.
 * - Calibrated `motionFit` (`preset: 'humanoid'`, L/R foot contacts), dual
 *   LOD (`LOD0` / `LOD1`), and full pecking/foraging/flutter animations.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.01,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3f32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b638",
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
        -0.04,
        0,
        0.01
      ],
      "max": [
        -0.03,
        0.02,
        0.05
      ]
    },
    "center": [
      -0.035,
      0.01,
      0.03
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f59e0b",
    "eyelidHex": "#475569",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04,
        0,
        0.01
      ],
      "max": [
        0.05,
        0.02,
        0.05
      ]
    },
    "center": [
      0.045,
      0.01,
      0.03
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f59e0b",
    "eyelidHex": "#475569",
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


export const ITEM_ID = 'c8_rnch_red_comb_barred_hen';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE_M = 0.010;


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
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.96, 0.62, 0.04]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.04, 0, 0.01], max: [-0.03, 0.02, 0.05] }, center: [-0.035, 0.01, 0.03], facing: [-1, 0, 0], voxelSize: 0.01, pupilShape: 'Round', irisHex: '#f59e0b', eyelidHex: '#475569', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.04, 0, 0.01], max: [0.05, 0.02, 0.05] }, center: [0.045, 0.01, 0.03], facing: [1, 0, 0], voxelSize: 0.01, pupilShape: 'Round', irisHex: '#f59e0b', eyelidHex: '#475569', nocturnal: false },
]);

export const motionProfile = Object.freeze({
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'graze',
  strideHz: 1.62,
  wingAsymmetry: 0.08,
  glideRatio: 0.14,
  wingLag: 0.48,
  breathHz: 0.46,
  breath: 0.006,
  sway: 0.08,
  counter: 0.09,
  curiosity: 0.26,
  tailLag: 0.34,
  crestLag: 0.22,
  windup: 0.22,
  strike: 0.18,
  recovery: 0.34,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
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

// Yellow scratching foot pivots sit at y = 3 voxels (0.030m); 3 toes rest flat at y = 0.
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
  barCharcoal: 0x26292e,
  barSlate: 0x3e444d,
  barWhite: 0xe6e8ec,
  barSilver: 0xc2c8d1,
  combRed: 0xc9242b,
  combHi: 0xe33940,
  combDeep: 0x94161c,
  beakGold: 0xe0a82e,
  beakTip: 0xb37e1c,
  eyeDark: 0x151210,
  eyeAmber: 0xe8b638,
  legYellow: 0xe3b136,
  legShade: 0xbd8d22,
  clawHorn: 0x8f7a5a,
  gum: 0x2e2420,
  palate: 0xd68682,
  tongue: 0xe39692,
});

function barPattern(x, y, z) {
  // Crisp Plymouth Rock charcoal-and-white transverse feather barring
  const stripe = Math.floor(z * 0.72 + y * 0.48 + Math.abs(x) * 0.18) & 3;
  if (stripe === 0) return PALETTE.barWhite;
  if (stripe === 1) return PALETTE.barCharcoal;
  if (stripe === 2) return PALETTE.barSilver;
  return PALETTE.barSlate;
}

// Plump rounded laying hen body (-Z fluffy rump to +Z full breast).
const trunkProfile = axialProfile([
  [-16, 17.6, 3.8, 3.6],
  [-12, 18.0, 7.6, 7.0],
  [-5, 18.0, 10.2, 9.2],
  [2, 18.6, 10.6, 9.6],
  [9, 20.0, 9.4, 8.8],
  [14, 21.8, 7.0, 6.8],
  [17, 23.6, 4.8, 4.8],
]);

// Upright hen neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [4, 20.4, 5.8, 5.6],
  [9, 22.8, 5.2, 5.2],
  [13, 26.2, 4.6, 4.6],
  [15, 29.8, 4.1, 4.1],
  [16, 32.8, 4.0, 4.0],
]);

// Compact hen head tapering into a sturdy golden pecking beak (+Z).
const headProfile = axialProfile([
  [7, 31.8, 4.2, 4.2],
  [11, 33.0, 4.6, 4.5],
  [15, 33.6, 4.8, 4.6],
  [18, 33.0, 3.8, 3.6],
  [21, 32.2, 2.2, 2.2],
  [24, 31.8, 1.4, 1.5],
  [26, 31.5, 0.9, 1.0],
]);

function shadeHenBody(x, y, z, v) {
  if (v < -0.62) return (Math.floor(z * 0.7) & 1) === 0 ? PALETTE.barSilver : PALETTE.barSlate;
  return barPattern(x, y, z);
}

function shadeHenHead(x, y, z) {
  if (z >= 20) {
    return z >= 25 ? PALETTE.beakTip : PALETTE.beakGold;
  }
  return barPattern(x, y, z);
}

function sculptFourFoldHenWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, plump barred shoulder)
  const shXLo = s < 0 ? -13 : 5;
  const shXHi = s < 0 ? -5 : 13;
  part(shoulder, 'torso', [s * 9, 20, 4], [shXLo, 14, -2], [shXHi, 25, 9], (draw) => {
    for (let z = -1; z <= 8; z++) {
      for (let y = 16; y <= 23; y++) {
        const arch = Math.max(0, 1.4 - Math.abs(y - 19.5) * 0.28);
        const xOut = s * Math.round(9.4 + arch);
        draw.point(xOut, y, z, barPattern(xOut, y, z));
        draw.point(xOut - s, y, z, barPattern(xOut - s, y, z));
        draw.point(xOut - s * 2, y, z, PALETTE.barSlate);
      }
    }
  });

  // 2. Wing Inner (rounded barred covert plumage)
  const inXLo = s < 0 ? -14 : 6;
  const inXHi = s < 0 ? -6 : 14;
  part(inner, shoulder, [s * 10, 19, 0], [inXLo, 13, -10], [inXHi, 25, 2], (draw) => {
    for (let z = -9; z <= 1; z++) {
      for (let y = 15; y <= 23; y++) {
        const arch = Math.max(0, 1.4 - Math.abs(y - 19) * 0.26);
        const xOut = s * Math.round(9.8 + arch);
        draw.point(xOut, y, z, barPattern(xOut, y, z));
        draw.point(xOut - s, y, z, barPattern(xOut - s, y, z));
        draw.point(xOut - s * 2, y, z, PALETTE.barCharcoal);
      }
    }
  });

  // 3. Wing Wrist (tapering barred secondary feathers curving toward rump)
  const wrXLo = s < 0 ? -12 : 4;
  const wrXHi = s < 0 ? -4 : 12;
  part(wrist, inner, [s * 9, 18, -8], [wrXLo, 13, -16], [wrXHi, 23, -6], (draw) => {
    for (let z = -15; z <= -7; z++) {
      const t = (-7 - z) / 8;
      const yMin = Math.round(14.5 + t * 2.0);
      const yMax = Math.round(21.5 - t * 1.5);
      const xOut = s * Math.round(9.2 - t * 2.0);
      for (let y = yMin; y <= yMax; y++) {
        draw.point(xOut, y, z, barPattern(xOut, y, z));
        draw.point(xOut - s, y, z, barPattern(xOut - s, y, z));
        draw.point(xOut - s * 2, y, z, PALETTE.barCharcoal);
      }
    }
  });

  // 4. Wing Tip (short rounded barred primary tips tucked cleanly by the tail base)
  const tpXLo = s < 0 ? -9 : 2;
  const tpXHi = s < 0 ? -2 : 9;
  part(tip, wrist, [s * 7, 18, -14], [tpXLo, 15, -19], [tpXHi, 21, -12], (draw) => {
    draw.rod(
      [
        [s * 7.2, 18.2, -13.2, 1.9],
        [s * 5.8, 18.6, -16.0, 1.5],
        [s * 4.2, 19.0, -18.2, 1.0],
      ],
      PALETTE.barCharcoal,
    );
  });
}

function sculptScratchingFoot(draw, cx, cz) {
  // Ankle at y = 3 descending cleanly into 3-toed yellow scratching foot flat at y = 0
  draw.rod(
    [
      [cx, 3.6, cz, 1.2],
      [cx, 1.0, cz + 0.4, 1.2],
    ],
    PALETTE.legYellow,
  );
  // Three splayed yellow scratching toes resting flat at y = 0
  for (const [dxEnd, dzEnd] of [[-2, 4], [0, 5], [2, 4]]) {
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      const px = Math.round(cx + dxEnd * t);
      const pz = Math.round(cz + dzEnd * t);
      draw.point(px, 0, pz, k === 4 ? PALETTE.clawHorn : PALETTE.legYellow);
    }
  }
  // Rear hallux toe
  draw.point(cx, 0, cz - 1, PALETTE.legShade);
  draw.point(cx, 0, cz - 2, PALETTE.legYellow);
  draw.point(cx, 0, cz - 3, PALETTE.clawHorn);
}

const HEN_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.55], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.55 }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.48, 0.58], ry: [-0.55, 0.55], rz: [-0.24, 0.24], bend: 0.58 }),
  head: jointLimits('head', false, { rx: [-0.5, 0.58], ry: [-0.6, 0.6], rz: [-0.26, 0.26], bend: 0.6 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.35, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.95, 0.35] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.75, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.75, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
});

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 33, 15];
  const beakLipY = (z) => 31.8 - Math.max(0, z - 20) * 0.14;
  const oralPalate = 0xd4847e;
  const oralTongue = 0xe29892;
  const oralThroat = 0x4a1f26;

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { back: 16, tip: 22, palate: oralPalate, tongue: oralTongue, throat: oralThroat },
    limits: HEN_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    solve(n, t, clip) {
      const isWalk = clip === 'walk' || clip === 'run';
      const isPeck = clip === 'attack' || clip === 'attack_bite';
      const bob = Math.sin(t * 14.0);
      if (isWalk) {
        if (n.name === 'neck_0') n.rotation.x += 0.18 * bob;
        if (n.name === 'neck_1') n.rotation.x += 0.12 * Math.sin(t * 14.0 - 0.5);
        if (n.name === 'head') n.rotation.x -= 0.15 * bob;
        if (n.name === 'tail_0') n.rotation.x += 0.08 * bob;
      } else if (isPeck) {
        if (n.name === 'neck_0') n.rotation.x += 0.3;
        if (n.name === 'neck_1') n.rotation.x += 0.22;
        if (n.name === 'head') n.rotation.x += 0.18 * Math.sin(t * 13.0);
      }
    },
  });

  _w13WrapBones(
    model,
    (n) => /leg.*lower|foot|toe|tarsus/i.test(n) ? 'scale' : 'feather',
    (n, r, g, b, p) => {
      const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
      if (/head|jaw/i.test(n) && (
        rgb === PALETTE.combRed || rgb === PALETTE.combHi || rgb === PALETTE.combDeep ||
        rgb === oralPalate || rgb === oralTongue || rgb === oralThroat ||
        rgb === PALETTE.palate || rgb === PALETTE.tongue || rgb === PALETTE.gum
      )) return 'skin_living'; // fleshy red comb, wattles, earlobes & oral mucosa
      if (/beak|bill|jaw|head/i.test(n) && (rgb === PALETTE.beakGold || rgb === PALETTE.beakTip)) return 'plaster'; // golden keratin beak
      if (/leg.*lower|foot|toe|tarsus/i.test(n)) return rgb === PALETTE.clawHorn ? 'plaster' : 'scale'; // claws plaster, legs/toes scale
      return p;
    },
  );
  const part = sculptor(model);

  // 1. Fluffy Barred Rear / Pelvis
  part('pelvis', 'root', [0, 18, -6], [-12, 9, -18], [12, 29, 8], (draw) => {
    draw.loft(trunkProfile, -16, 2, shadeHenBody);
    const [cy0, rx0, ry0] = trunkProfile(2);
    const capLen = 4;
    draw.loft((z) => {
      const t = Math.max(0, Math.min(1, (z - 2) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
      return [cy0, rx0 * k, ry0 * k];
    }, 3, 2 + capLen, shadeHenBody);
  });

  // 2. Plump Barred Plymouth Rock Torso
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.26, 2);
  part('torso', 'pelvis', [0, 19, -2], [-12, 9, -9], [12, 31, 19], (draw) => {
    draw.loft(trunkProfile, -2, 17, shadeHenBody);
    torsoPlug.draw(draw.loft, PALETTE.barSlate);
  });

  // 3. Full Upright Barred Hen Tail Fan (`tail_0`)
  part('tail_0', 'pelvis', [0, 21, -15], [-6, 17, -26], [6, 36, -13], (draw) => {
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      const zMid = Math.round(-15 - t * 8.5);
      const yMid = Math.round(21 + t * 12.5);
      const halfW = Math.round(2.0 + t * 2.4);
      for (let x = -halfW; x <= halfW; x++) {
        const yOff = Math.round(Math.abs(x) * 0.35);
        draw.point(x, yMid - yOff, zMid, barPattern(x, yMid, zMid));
        draw.point(x, yMid - yOff, zMid + 1, barPattern(x, yMid, zMid + 1));
      }
    }
  });

  // 4. Lower Neck (`neck_0`, barred hackle feathers)
  const neck0Plug = loftSocketPlug(neckProfile, 11, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 23, 11], [-7, 17, 5], [7, 32, 18], (draw) => {
    draw.loft(neckProfile, 9, 15, shadeHenBody);
    neck0Plug.draw(draw.loft, PALETTE.barSlate);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 14, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 29, 14], [-6, 24, 9], [6, 37, 20], (draw) => {
    draw.loft(neckProfile, 13, 16, shadeHenBody);
    neck1Plug.draw(draw.loft, PALETTE.barCharcoal);
  });

  // 6. Barred Hen Head + Bright Crimson Serrated Comb + Sharp Golden Upper Beak + Symmetric Dark Obsidian Eyes
  const headPlug = loftSocketPlug(headProfile, 14, -1, 0.40, 2);
  sculptMatBone(model, 'head', 'neck_1', [0, 33, 14], [-6, 28, 8], [6, 44, 28], (draw) => {
    draw.loft(headProfile, 11, 20, shadeHenHead);
    headPlug.draw(draw.loft, PALETTE.barSlate);
    // Clean, compact, sharply tapered golden upper pecking beak
    for (let z = 19; z <= 26; z++) {
      const t = (z - 19) / 7;
      const halfW = t < 0.35 ? 2 : t < 0.72 ? 1 : 0;
      const yBot = Math.ceil(beakLipY(z));
      const yTop = Math.round(34.0 - t * 2.2);
      for (let x = -halfW; x <= halfW; x++) {
        if (halfW === 2 && Math.abs(x) === 2 && (z > 20 || yTop <= yBot)) continue;
        for (let y = yBot; y <= Math.max(yBot, yTop); y++) {
          draw.point(x, y, z, z >= 25 ? PALETTE.beakTip : PALETTE.beakGold);
        }
      }
    }
    draw.point(0, 31, 26, PALETTE.beakTip);
    // Iconic bright crimson 5-point serrated comb crowning the head
    const combPoints = [
      [11, 39], [13, 41], [15, 42], [17, 41], [19, 39],
    ];
    for (let z = 11; z <= 19; z++) {
      for (let y = 37; y <= 38; y++) {
        draw.point(0, y, z, PALETTE.combRed);
      }
    }
    for (const [cz, cy] of combPoints) {
      for (let y = 39; y <= cy; y++) {
        draw.point(0, y, cz, y === cy ? PALETTE.combHi : PALETTE.combRed);
      }
    }
    // Exact mirror-symmetric bold dark obsidian eye_cornea bins (lodStep:2 parity) + pale cheek framing
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -4 : 2;
      const ex1 = s < 0 ? -3 : 3;
      for (let ey = 33; ey <= 34; ey++) {
        for (let ez = 15; ez <= 18; ez++) {
          for (let x = ex0; x <= ex1; x++) {
            draw.point(x, ey, ez, PALETTE.eyeDark, 'eye_cornea');
          }
        }
        // Clear front +Z overhang so BOTH eyes read identically
        for (let x = ex0; x <= ex1; x++) {
          draw.clear(x, ey, 19);
          draw.clear(x, ey, 20);
        }
      }
      // Pale cheek framing beneath both eyes so neither blends into barred plumage
      for (let x = ex0; x <= ex1; x++) {
        for (let ez = 15; ez <= 18; ez++) {
          draw.point(x, 32, ez, PALETTE.barWhite);
          draw.point(x, 35, ez, 0x475569, 'eyelid_skin');
        }
      }
      draw.point(s * 4, 32, 15, PALETTE.combRed);
    }
    // Strictly enclosed interior throat bulkhead (z = 15..16) + interior-only vaulted palate (z = 18..19)
    for (let z = 15; z <= 16; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 31; y <= 35; y++) draw.point(x, y, z, oralThroat);
        draw.point(x, 30, z, barPattern(x, 30, z));
        draw.point(x, 36, z, barPattern(x, 36, z));
      }
      for (const sx of [-3, 3]) {
        for (const y of [31, 32, 35]) draw.point(sx, y, z, barPattern(sx, y, z));
      }
    }
    for (let z = 18; z <= 19; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 34 : 32;
        for (let y = 28; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, ax === 0 ? oralPalate : barPattern(x, roofY, z));
      }
      draw.point(0, 35, z, barPattern(0, 35, z));
    }
    for (let y = 28; y <= 31; y++) draw.clear(0, y, 20);
  });

  // 7. Articulated Lower Pecking Beak (`jaw`) + Twin Hanging Crimson Wattles (no pink snout block)
  part('jaw', 'head', hinge, [-3, 27, 15], [3, 33, 26], (draw) => {
    // Solid TMJ hinge anchor seated inside head throat bulkhead
    for (let z = 15; z <= 17; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 31; y <= 33; y++) draw.point(x, y, z, PALETTE.barCharcoal);
      }
    }
    // Interior-only tongue at skull base (z = 18..19), enclosed by chin floor & lateral feather walls
    for (let z = 18; z <= 19; z++) {
      draw.point(0, 29, z, PALETTE.barCharcoal);
      draw.point(0, 30, z, oralTongue);
      for (const sx of [-1, 1]) draw.point(sx, 30, z, PALETTE.barCharcoal);
      for (const sx of [-2, 2]) {
        for (let y = 30; y <= 32; y++) draw.point(sx, y, z, PALETTE.barCharcoal);
      }
    }
    draw.point(0, 30, 20, PALETTE.barCharcoal);
    for (let z = 20; z <= 25; z++) {
      const t = (z - 19) / 6;
      const halfW = t < 0.5 ? 1 : 0;
      const yTop = Math.floor(beakLipY(z));
      const yBot = z <= 21 ? yTop - 1 : yTop;
      for (let x = -halfW; x <= halfW; x++) {
        for (let y = yBot; y <= yTop; y++) {
          const col = z >= 24 ? PALETTE.beakTip : PALETTE.beakGold;
          draw.point(x, y, z, col);
        }
      }
    }
    // Twin pendulous crimson wattles hanging distinctly beneath the throat/chin
    for (const s of [-1, 1]) {
      draw.point(s * 2, 30, 19, PALETTE.combRed);
      draw.point(s * 1, 30, 19, PALETTE.combDeep);
      draw.point(s * 2, 29, 19, PALETTE.combRed);
      draw.point(s * 2, 28, 19, PALETTE.combDeep);
      draw.point(s * 2, 29, 20, PALETTE.combHi);
      draw.point(s * 2, 28, 20, PALETTE.combRed);
    }
  });

  // 8-15. Mandatory 4-Segment Folded Wings on Left and Right Sides
  sculptFourFoldHenWing(part, -1);
  sculptFourFoldHenWing(part, 1);

  // 16-21. Fluffy Barred Drumsticks, Yellow Shanks, and 3-Toed Scratching Feet
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 4;
    const hipZ = -1;
    const kneeZ = -3;
    const footZ = 0;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    part(upperName, 'pelvis', [cx, 13, hipZ], [cx - 4, 7, kneeZ - 2], [cx + 4, 17, hipZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 15.0, hipZ, 3.0],
          [cx, 11.4, hipZ - 1.0, 2.3],
          [cx, 8.6, kneeZ, 1.6],
        ],
        PALETTE.barSlate,
      );
    });

    // Scaled yellow shank slopes forward cleanly above ankle y >= 4
    part(lowerName, upperName, [cx, 8, kneeZ], [cx - 3, 4, kneeZ - 2], [cx + 3, 10, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 8.8, kneeZ, 1.2],
          [cx, 6.4, (kneeZ + footZ) * 0.5, 1.1],
          [cx, 4.6, footZ - 0.5, 1.1],
        ],
        PALETTE.legYellow,
      );
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 3, 0, footZ - 4], [cx + 3, 5, footZ + 6], (draw) => {
      sculptScratchingFoot(draw, cx, footZ);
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

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.14, y: 0, z: -0.26 }),
  max: Object.freeze({ x: 0.14, y: 0.44, z: 0.27 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.16,
  height: 0.44,
  center: Object.freeze({ x: 0, y: 0.22, z: 0 }),
});

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '红冠芦花鸡',
    nameEn: 'Red-Comb Barred Hen',
    lore: '圆润健壮的农家红冠芦花母鸡，黑白相间芦花横纹羽衣层叠分明，鲜红锯齿肉冠与下垂肉髯醒目挺拔，常以三趾黄爪刨土觅食碎粟与草籽。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'small_fauna', 'terrestrial', 'poultry', 'hen', 'ranch', 'livestock'],
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    bodySizeM: 0.46,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.ranch.${ITEM_ID}.name`,
  i18nLoreKey: `pack.ranch.${ITEM_ID}.lore`,
  name: '红冠芦花鸡',
  nameEn: 'Red-Comb Barred Hen',
  lore: '圆润健壮的农家红冠芦花母鸡，黑白相间芦花横纹羽衣层叠分明，鲜红锯齿肉冠与下垂肉髯醒目挺拔，常以三趾黄爪刨土觅食碎粟与草籽。',
  category: 'fauna',
  subCategory: 'poultry',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'small_fauna',
    'terrestrial',
    'poultry',
    'hen',
    'ranch',
    'livestock',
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
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    bodySizeM: 0.46,
    withersHeightM: 0.42,
    shoulderHeightM: 0.42,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }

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
