/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_c6_mossback_bear.js
 * S5 Phase 2 (Wave P2F30 / Seat neon02) standalone V3.2 monster ecology module:
 * `c6_mhe_mossback_bear` (pack_c6_mh_monster_ecology_parts).
 *
 * Mossback Boulder Bear (heavy armored forest ursine monster) V3.2 sculpt:
 * - Massive broad-shouldered ursine torso (`pelvis`, `torso`) topped by an arched
 *   craggy granite-rock and bark-ridged carapace overgrown with lush forest moss tufts.
 * - Shaggy dark-umber bear fur with a thick neck fur ruff (`neck_0`), cream-buff
 *   throat blaze weakpoint, and stubby rear bear tail (`tail_0`).
 * - Heavy ursine skull (`head`), rounded bear ears (`ear_L`, `ear_R`), wet black
 *   rhinarium, and fanged bear jaws (`jaw`) articulated via `OralSculpt` (`oral: mouth.meta`).
 * - Four thick muscular plantigrade limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`) with
 *   stone-callused forearms and broad clawed paws (`paw_{FL,FR,BL,BR}`) grounded flush at `y = 0`.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'plantigrade'`), dual LOD
 *   (`LOD0` / `LOD1`), and full heavy ursine combat/roaming animations.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, loftAnatomical, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { coatFlowRelief } from '../../../../core/creature_motion/AnatomicalSections.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bear_ursid",
  archetype: "heavy_biped",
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
      eyelidHex: "#3e3024",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#eba834",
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
        -0.224,
        0.032,
        0.224
      ],
      "max": [
        -0.16,
        0.128,
        0.288
      ]
    },
    "center": [
      -0.192,
      0.08,
      0.256
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.032,
    "pupilShape": "Round",
    "irisHex": "#d98a26",
    "eyelidHex": "#3b2c20",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.16,
        0.032,
        0.224
      ],
      "max": [
        0.224,
        0.128,
        0.288
      ]
    },
    "center": [
      0.192,
      0.08,
      0.256
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.032,
    "pupilShape": "Round",
    "irisHex": "#d98a26",
    "eyelidHex": "#3b2c20",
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


export const ITEM_ID = 'c6_mhe_mossback_bear';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE_M = 0.032;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'attack_charge',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.224, 0, 0.192]),
      max: Object.freeze([-0.128, 0.192, 0.32]),
    }),
    center: Object.freeze([-0.192, 0.08, 0.256]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'Round',
    irisHex: '#d98a26',
    eyelidHex: '#3b2c20',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.16, 0, 0.192]),
      max: Object.freeze([0.256, 0.192, 0.32]),
    }),
    center: Object.freeze([0.224, 0.08, 0.256]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'Round',
    irisHex: '#d98a26',
    eyelidHex: '#3b2c20',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.28,
  tailLag: 0.42,
  sway: 0.085,
  counter: 0.075,
  breathHz: 0.36,
  breath: 0.009,
  curiosity: 0.16,
  jawOpen: 0.62,
  availableActions,
  intelligenceTier: 'Low',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['bipedal_stand_roar', 'paw_lick_groom', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  eyeSockets: EYE_SOCKETS,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Broad plantigrade bear paws have ankle/wrist pivots at y = 5 voxels; soles rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE_M, 12 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const BEAR_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.24, 0.24], rz: [-1.58, 1.58], bend: 0.28 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.28], ry: [-0.30, 0.30], rz: [-0.16, 0.16], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.28], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.64], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.20, 0.20], ry: [-0.20, 0.20], rz: [-0.22, 0.22] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.20, 0.20], ry: [-0.20, 0.20], rz: [-0.22, 0.22] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

const PALETTE = Object.freeze({
  furDeep: 0x291c14,
  furDark: 0x3d2a1e,
  furMid: 0x543a29,
  furRuff: 0x6b4b35,
  throatCream: 0xdfd3bc,
  throatWarm: 0xc9b99c,
  barkRidge: 0x473527,
  rockDark: 0x42474d,
  rockMid: 0x5c636b,
  rockLight: 0x79828c,
  mossDeep: 0x264a1f,
  mossMain: 0x3c732e,
  mossBright: 0x5b9c42,
  mossTip: 0x7cb856,
  noseBlack: 0x171616,
  snoutTan: 0x7a5c46,
  eyeAmber: 0xd98a26,
  eyeDark: 0x121010,
  pawPad: 0x2c2b2c,
  clawBase: 0x635b50,
  clawTip: 0xd9d2c3,
  toothIvory: 0xf4efe2,
  gum: 0x2e2420,
  palate: 0x73323c,
  tongue: 0xba636d,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Heavy broad-shouldered ursine body profile (-24 rump to +22 muscular chest).
const trunkProfile = axialProfile([
  [-24, 21.0, 4.6, 5.2],
  [-18, 22.0, 9.6, 9.4],
  [-10, 23.0, 12.2, 11.4],
  [0, 24.4, 13.4, 12.8],
  [10, 26.0, 13.8, 13.2],
  [18, 26.8, 11.4, 11.0],
  [22, 27.0, 8.8, 8.6],
]);

// Thick shaggy neck ruff profile with rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [4, 25.4, 10.2, 9.8],
  [10, 26.0, 9.8, 9.4],
  [16, 26.8, 9.2, 9.0],
  [22, 27.4, 8.4, 8.2],
  [26, 27.6, 7.6, 7.4],
]);

// Heavy ursine head tapering into broad bear snout (+Z), with rear margin for loftSocketPlug.
const headProfile = axialProfile([
  [10, 26.8, 7.8, 7.6],
  [16, 27.2, 7.6, 7.4],
  [22, 27.8, 8.2, 7.8],
  [27, 28.0, 7.8, 7.4],
  [31, 27.2, 6.2, 5.8],
  [35, 26.2, 4.4, 4.2],
  [38, 25.6, 3.2, 3.2],
]);

function shadeBearCoat(x, y, z, ny = 0, nx = 0) {
  const n = furHash(x + 7, y + 17, z + 29);
  // Signature cream-buff throat chest patch weakpoint
  if (z >= 14 && z <= 25 && ny < -0.18 && Math.abs(nx) < 0.60) {
    return n > 0.50 ? PALETTE.throatWarm : PALETTE.throatCream;
  }
  // Bark-ridged rocky dorsal shoulder carapace & moss overgrowth
  if (ny > 0.42 && z >= -20 && z <= 17) {
    const crag = Math.sin(z * 0.55 + x * 0.48);
    if (ny > 0.68 && (crag > 0.15 || n > 0.45)) {
      if (n > 0.72) return PALETTE.mossTip;
      return n > 0.38 ? PALETTE.mossMain : PALETTE.mossDeep;
    }
    if (crag > 0.30) return PALETTE.rockLight;
    return n > 0.48 ? PALETTE.rockMid : PALETTE.rockDark;
  }
  // Bark-textured rough flank transition
  if (ny > 0.15 && Math.abs(z) % 3 === 0 && n > 0.62) return PALETTE.barkRidge;
  if (ny < -0.50) return n > 0.50 ? PALETTE.furDeep : PALETTE.furDark;
  return n > 0.52 ? PALETTE.furMid : PALETTE.furDark;
}

function shadeBearNeck(x, y, z, ny = 0, nx = 0) {
  const n = furHash(x + 11, y + 23, z + 37);
  if (ny < -0.15 && Math.abs(nx) < 0.62) {
    return n > 0.48 ? PALETTE.throatWarm : PALETTE.throatCream;
  }
  if (ny > 0.55 && n > 0.55) return PALETTE.mossDeep;
  return n > 0.45 ? PALETTE.furRuff : PALETTE.furMid;
}

function shadeBearHead(x, y, z, ny = 0, nx = 0) {
  const n = furHash(x + 13, y + 19, z + 31);
  // Wet black bear rhinarium at snout tip
  if (z >= 37 && ny > -0.15 && Math.abs(nx) < 0.70) return PALETTE.noseBlack;
  // Lighter tanned muzzle fur around snout
  if (z >= 32 && ny < 0.35) return n > 0.50 ? PALETTE.snoutTan : PALETTE.furRuff;
  if (ny > 0.55 && z <= 27 && n > 0.65) return PALETTE.mossDeep;
  return n > 0.50 ? PALETTE.furMid : PALETTE.furDark;
}

function shadeMossRockPlate(x, y, z) {
  const n = furHash(x + 3, y + 29, z + 41);
  if (y >= 38 || (y >= 35 && n > 0.42)) {
    return n > 0.68 ? PALETTE.mossTip : n > 0.32 ? PALETTE.mossBright : PALETTE.mossMain;
  }
  if (n > 0.74) return PALETTE.mossDeep;
  return n > 0.48 ? PALETTE.rockLight : n > 0.22 ? PALETTE.rockMid : PALETTE.rockDark;
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, colorFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let x = x0; x <= x1; x++) {
    const dx = (x - cx) / rx;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let z = z0; z <= z1; z++) {
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
          draw.point(x, y, z, col);
        }
      }
    }
  }
}

function sculptHeavyBearPaw(draw, wx, wz) {
  // Thick furry wrist/ankle dome & plantigrade metacarpal body (y = 2..6)
  fillEllipsoid(draw, wx, 3.8, wz + 1.0, 4.4, 2.8, 4.8, (x, y, z) => {
    const n = furHash(x, y, z);
    return y >= 4 && n > 0.65 ? PALETTE.rockMid : n > 0.5 ? PALETTE.furDark : PALETTE.furDeep;
  });
  // Broad flat callused sole resting flush at y = 0..1 across LOD0 & LOD1
  for (let z = wz - 3; z <= wz + 5; z++) {
    for (let x = wx - 4; x <= wx + 4; x++) {
      const dx = (x - wx) / 4.2;
      const dz = (z - (wz + 1)) / 4.4;
      if (dx * dx + dz * dz <= 1.0) {
        draw.point(x, 0, z, PALETTE.pawPad);
        draw.point(x, 1, z, PALETTE.pawPad);
      }
    }
  }
  // Four heavy curved ivory-stone slashing bear claws (+Z)
  for (const dx of [-3, -1, 1, 3]) {
    const zBase = wz + (Math.abs(dx) === 3 ? 4 : 5);
    draw.rod(
      [
        [wx + dx, 2.2, zBase, 0.95],
        [wx + dx, 1.5, zBase + 1.8, 0.80],
        [wx + dx, 0.6, zBase + 3.0, 0.65],
      ],
      (x, y, z) => (z >= zBase + 2.0 ? PALETTE.clawTip : PALETTE.clawBase),
    );
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 25, 29];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => 25.4 - Math.max(0, z - 29) * 0.06,
    tip: 38,
    baleen: false,
    skin: shadeBearHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const plugTorso = loftSocketPlug(trunkProfile, -2, -1, 0.34, 3);
  const plugNeck = loftSocketPlug(neckProfile, 16, -1, 0.34, 3);
  const plugHead = loftSocketPlug(headProfile, 22, -1, 0.34, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 29, tip: 38 },
    limits: BEAR_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });


function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, fn) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, fn);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const clear = (x, y, z) => {
        const ix = Math.round(x) - a;
        const iy = Math.round(y) - b;
        const iz = Math.round(z) - c;
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix < dims[0] && iy < dims[1] && iz < dims[2]) {
          g.clear(ix, iy, iz);
        }
      };
      const point = (x, y, z, color, mat = 1) => {
        if (mat === 'eye_cornea' || mat === 'eyelid_skin') {
          g.clear(x - a, y - b, z - c);
          g.set(x - a, y - b, z - c, 0x161414, 1);
        }
        g.set(x - a, y - b, z - c, color, mat);
      };
      // Same rasterization as AnatomyLoft.sculptor, so the head keeps its canonical silhouette and shading.
      const rod = (nodes, color) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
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
      fn({ point, loft, rod, clear });
    });
  };
}

  const BEAR_RELIEF = (x, y, z) => coatFlowRelief(x, y, z, 0.56, 0.14, 53);
  const BEAR_LANDMARKS = [
    { mirror: true, x: 8.5, y: 26.0, z: -13, rx: 6.5, ry: 7.0, rz: 8.5, weight: 1.05 }, // heavy bear haunches
    { mirror: true, x: 9.5, y: 28.0, z: 8, rx: 7.2, ry: 7.8, rz: 9.5, weight: 1.15 },   // massive sloped shoulders
    { mirror: false, x: 0, y: 34.0, z: 9, rx: 6.0, ry: 4.5, rz: 8.0, weight: 0.72 },    // dorsal hump crest
    { mirror: false, x: 0, y: 17.5, z: 10, rx: 6.0, ry: 4.5, rz: 7.0, weight: 0.65 },   // deep brisket
  ];
  const part = sculptorWithEyeMat(model);

  // 1. PELVIS (heavy ursine hindquarters + rear mossy granite plate, parented to root)
  part('pelvis', 'root', [0, 22, -13], [-15, 10, -26], [15, 39, 1], (draw) => {
    loftAnatomical(draw.point, trunkProfile, -24, -1, shadeBearCoat, { relief: BEAR_RELIEF, landmarks: BEAR_LANDMARKS, maxReliefPad: 2.0 });
    // Rear boulder-moss dorsal carapace slab
    fillEllipsoid(draw, 0, 32.5, -11.0, 8.6, 4.4, 9.2, shadeMossRockPlate);
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 6.5, 30.2, -12.0, 4.6, 3.6, 6.4, shadeMossRockPlate);
    }
  });

  // 2. TORSO (towering arched boulder-moss shoulder hump + broad chest)
  part('torso', 'pelvis', [0, 24, -2], [-17, 11, -8], [17, 45, 24], (draw) => {
    plugTorso.draw(draw.loft, PALETTE.furDeep);
    loftAnatomical(draw.point, trunkProfile, -2, 22, shadeBearCoat, { relief: BEAR_RELIEF, landmarks: BEAR_LANDMARKS, maxReliefPad: 2.0 });
    // Towering arched granite-and-moss shoulder armor dome
    fillEllipsoid(draw, 0, 36.2, 6.5, 11.4, 5.8, 11.6, shadeMossRockPlate);
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 8.4, 33.4, 7.5, 5.4, 4.4, 8.2, shadeMossRockPlate);
    }
    // Raised craggy moss-tufted rock ridge crests along spine
    for (const [rz, ry] of [[-1, 39.5], [5, 41.2], [11, 40.4]]) {
      fillEllipsoid(draw, 0, ry, rz, 4.2, 2.4, 3.2, shadeMossRockPlate);
    }
  });

  // 3. STUBBY BEAR TAIL (`tail_0`, parented to `pelvis`)
  part('tail_0', 'pelvis', [0, 21, -23], [-4, 16, -29], [4, 25, -21], (draw) => {
    fillEllipsoid(draw, 0, 20.5, -25.2, 3.0, 3.2, 3.4, (x, y, z) =>
      furHash(x, y, z) > 0.5 ? PALETTE.furDark : PALETTE.furDeep,
    );
  });

  // 4. THICK SHAGGY NECK RUFF (`neck_0`, parented to `torso`)
  part('neck_0', 'torso', [0, 27, 17], [-12, 16, 11], [12, 38, 28], (draw) => {
    plugNeck.draw(draw.loft, PALETTE.furDeep);
    loftAnatomical(draw.point, neckProfile, 16, 26, shadeBearNeck, { relief: BEAR_RELIEF, maxReliefPad: 1.5 });
    // Shaggy protective neck-ruff fur collar around shoulders
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 6.8, 26.8, 21.0, 3.8, 5.2, 4.2, shadeBearNeck);
    }
    fillEllipsoid(draw, 0, 32.8, 20.5, 6.8, 3.4, 4.4, shadeBearNeck);
  });

  // 5. HEAVY URSINE HEAD (`head`, parented to `neck_0`) + Fangs + Eyes
  part('head', 'neck_0', [0, 27, 23], [-10, 19, 17], [10, 37, 40], (draw) => {
    plugHead.draw(draw.loft, PALETTE.furDeep);
    draw.loft(headProfile, 22, 38, mouth.upper);
    mouth.dentition(draw, true);

    for (const s of [-1, 1]) {
      // Deep-set fierce amber bear eyes beneath heavy brow
      for (let dx = 6; dx <= 7; dx++) {
        for (let dy = 28; dy <= 30; dy++) {
          for (let dz = 30; dz <= 31; dz++) {
            draw.point(s * dx, dy, dz, (dy === 29 && dz === 31) ? PALETTE.eyeDark : PALETTE.eyeAmber, 'eye_cornea');
          }
        }
      }
      for (let dx = 5; dx <= 7; dx++) {
        for (let dz = 29; dz <= 32; dz++) {
          draw.point(s * dx, 31, dz, PALETTE.furDeep, 'eyelid_skin');
          draw.point(s * dx, 32, dz, PALETTE.furDeep, 'eyelid_skin');
          draw.point(s * dx, 27, dz, PALETTE.furDeep, 'eyelid_skin');
        }
      }

      // Prominent upper canine tusks protruding from snout sides
      draw.point(s * 3, 25, 35, PALETTE.toothIvory);
      draw.point(s * 3, 24, 35, PALETTE.toothIvory);
      draw.point(s * 2, 25, 36, PALETTE.toothIvory);
    }
    // Internal throat bulkhead & vaulted upper palate roof strictly inside snout
    for (let z = 26; z <= 30; z++) {
      for (let x = -4; x <= 4; x++) {
        for (let y = 22; y <= 29; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 31; z <= 35; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 26 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 25; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, PALETTE.palate);
      }
    }
    for (let z = 36; z <= 38; z++) draw.clear(0, 25, z);
  });

  // 6-7. ROUNDED BEAR EARS (`ear_L`, `ear_R`, parented to `head`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const ex = s * 6;
    part(`ear_${tag}`, 'head', [ex, 33, 24], [ex - 3, 31, 21], [ex + 3, 38, 27], (draw) => {
      fillEllipsoid(draw, ex, 34.8, 24.0, 2.2, 2.5, 1.8, (x, y, z) =>
        z >= 25 && Math.abs(x - ex) <= 1 ? PALETTE.furDeep : PALETTE.furRuff,
      );
    });
  }

  // 8. ARTICULATED FANGED LOWER BEAR JAW (`jaw`, parented to `head`)
  part('jaw', 'head', hinge, [-6, 19, 27], [6, 27, 39], (draw) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.66, 25, 29, 2.75], [1.66, 25, 29, 2.75]], mouth.meta.gum);
    draw.loft(headProfile, 28, 37, mouth.lower);
    mouth.dentition(draw, false);

    for (const s of [-1, 1]) {
      draw.point(s * 3, 26, 34, PALETTE.toothIvory);
      draw.point(s * 2, 26, 35, PALETTE.toothIvory);
    }
    for (let z = 36; z <= 37; z++) {
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 24, z, PALETTE.snoutTan);
        if (Math.abs(x) >= 1) draw.point(x, 25, z, PALETTE.snoutTan);
      }
    }
    // Contoured lower tongue trough strictly inside jaw
    for (let z = 31; z <= 35; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 25 - (ax === 0 ? 2 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 25; y++) draw.clear(x, y, z);
        draw.point(x, floorY, z, ax === 2 ? PALETTE.gum : PALETTE.tongue);
      }
    }
  });

  // 9-20. FOUR HEAVY PLANTIGRADE CLAWED LIMBS (FL, FR, BL, BR) grounded flush at y = 0
  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', hipZ: 12, midZ: 9, pawZ: 13 },
    { id: 'FR', s: 1, parent: 'torso', hipZ: 12, midZ: 9, pawZ: 13 },
    { id: 'BL', s: -1, parent: 'pelvis', hipZ: -14, midZ: -17, pawZ: -13 },
    { id: 'BR', s: 1, parent: 'pelvis', hipZ: -14, midZ: -17, pawZ: -13 },
  ];

  for (const { id, s, parent, hipZ, midZ, pawZ } of limbs) {
    const hipX = s * 10;
    const midX = s * 11;
    const pawX = s * 11;
    const isFront = id === 'FL' || id === 'FR';

    // Upper muscular ursine shoulder/thigh column
    part(
      `leg_${id}_upper`,
      parent,
      [hipX, 21, hipZ],
      [Math.min(hipX, midX) - 6, 10, Math.min(hipZ, midZ) - 6],
      [Math.max(hipX, midX) + 6, 28, Math.max(hipZ, midZ) + 6],
      (draw) => {
        draw.rod(
          [
            [hipX, 23.0, hipZ, 4.8],
            [midX, 17.5, (hipZ + midZ) * 0.5, 4.4],
            [midX, 13.0, midZ, 4.1],
          ],
          (x, y, z) => (isFront && y >= 18 && furHash(x, y, z) > 0.72 ? PALETTE.rockMid : PALETTE.furDark),
        );
      },
    );

    // Lower stone-callused forearm/shin angling cleanly to ankle y = 5
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [midX, 13, midZ],
      [Math.min(midX, pawX) - 5, 4, Math.min(midZ, pawZ) - 5],
      [Math.max(midX, pawX) + 5, 16, Math.max(midZ, pawZ) + 5],
      (draw) => {
        draw.rod(
          [
            [midX, 13.6, midZ, 4.0],
            [pawX, 9.2, (midZ + pawZ) * 0.5, 3.7],
            [pawX, 5.4, pawZ, 3.6],
          ],
          (x, y, z) => {
            const n = furHash(x, y, z);
            if (isFront && z >= pawZ + 1 && n > 0.40) return n > 0.70 ? PALETTE.rockLight : PALETTE.rockMid;
            return n > 0.50 ? PALETTE.furMid : PALETTE.furDark;
          },
        );
      },
    );

    // Broad plantigrade clawed bear paw grounded flush at y = 0
    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      [pawX, 5, pawZ],
      [pawX - 6, 0, pawZ - 5],
      [pawX + 6, 8, pawZ + 9],
      (draw) => {
        sculptHeavyBearPaw(draw, pawX, pawZ);
      },
    );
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
  min: Object.freeze({ x: -0.56, y: 0, z: -0.94 }),
  max: Object.freeze({ x: 0.56, y: 1.40, z: 1.28 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.56,
  height: 1.40,
  center: Object.freeze({ x: 0, y: 0.70, z: 0.10 }),
});

function _w7b_orig_createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ITEM_ID,
    name: '苔背岩熊',
    nameEn: 'Mossback Boulder Bear',
    lore: '栖息于溪谷瀑布与古林断崖的重装巨熊怪物，厚实拱背覆盖森绿苔藓岩甲与树皮纹路，宽阔肩胛配颈部厚毛领与淡黄咽喉毛，粗壮石茧四肢与利爪撼石裂地。',
    tags: ['monster', 'ecology', 'ursine', 'mossback_bear', 'heavy_forepaw'],
    icon: `icon_${ITEM_ID}`,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 7,
      maxHp: 110,
      ac: 18,
      speed: 7.0,
      abilities: { STR: 20, DEX: 10, CON: 19, INT: 6, WIS: 13, CHA: 7 },
      actions: ['attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_stomp', 'attack_charge', 'roar'],
      xpReward: 460,
    },
    primaryStratumIndex: 1,
    habitatStrata: ['waterfall_boulder_gorge', 'mossy_ravine_forest'],
    dietCategory: 'omnivore',
    trophicTier: 4,
    preyIds: ['redspot_brook_trout', 'wild_boar'],
    predatorIds: [],
    circadianHabit: 'diurnal',
    magicStoneTier: 'B',
    ecologicalWeaknesses: [
      {
        id: 'wk_c6_mossback_fire_piercing',
        mechanismType: 'fire_scorch_dorsal_moss_throat_strike',
        triggerTags: ['fire', 'piercing', 'ember'],
        requiredToolOrElement: 'fire_piercing',
        checkSkill: '自然',
        checkDc: 14,
        damageMultiplier: 1.5,
      },
    ],
  });
  inst.sizeTier = 'large_beast';
  return inst;
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.c6_mh_ecology.${ITEM_ID}.name`,
  i18nLoreKey: `pack.c6_mh_ecology.${ITEM_ID}.lore`,
  name: '苔背岩熊',
  nameEn: 'Mossback Boulder Bear',
  lore: '栖息于溪谷瀑布与古林断崖的重装巨熊怪物，厚实拱背覆盖森绿苔藓岩甲与树皮纹路，宽阔肩胛配颈部厚毛领与淡黄咽喉毛，粗壮石茧四肢与利爪撼石裂地。',
  category: 'monster',
  subCategory: 'heavy_ursine_monster',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze([
    'monster',
    'ecology',
    'ursine',
    'mossback_bear',
    'heavy_forepaw',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  eyeProfile: EYE_PROFILE,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.22,
    withersHeightM: 1.38,
    shoulderHeightM: 1.38,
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
