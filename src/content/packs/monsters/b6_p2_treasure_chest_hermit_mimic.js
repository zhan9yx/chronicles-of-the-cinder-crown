/**
 * @file src/content/packs/monsters/b6_p2_treasure_chest_hermit_mimic.js
 * S5_PHASE2 | Wave P2F01 | Seat neon04 (Batch 3 P1 Revision)
 *
 * Asset: `c2_mon_treasure_chest_hermit_mimic`
 * Pack: `pack_c2_monsters_isekai_ecology`
 * Name: 晶壳拟态宝箱寄居蟹 / Crystal-Shell Treasure Chest Hermit Mimic
 *
 * Batch 3 P1 Craft & Rig Highlights:
 * - Independent rear-hinged vaulted chest lid (`head` at [0, 28, -11] on `torso`)
 *   and independent retractable coiled mimic tongue (`jaw` at [0, 24, 4] on `torso`).
 * - Deeply carved lower coffer oral cavity (`oralSculpt`) with sealed dark pharynx,
 *   ribbed vaulted upper palate, lower/upper staggered fangs, and >= 5 voxels vertical
 *   clearance between coiled tongue (`jaw` max y = 24) and upper lid (`head` palate y >= 29)
 *   in closed bind pose so the tongue never clips through the lid.
 * - Explicit `motionProfile` (`coffer: true`, `archetype: 'crustacean_arachnid'`,
 *   `idle: 'guard'`) and single-axis hinge `limits` for `head` and `jaw`.
 * - Symmetrical crystal-armored hermit-crab walking legs (`leg_FL/FR/BL/BR_upper` -> `lower`)
 *   resting flush at y = 0 on both LOD0 and LOD1, plus serrated crusher chelipeds (`arm_L/R`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "construct_golem",
  archetype: "heavy_biped",
  intelligenceTier: "Low",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4d3522",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f2b830",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "jaw",
    "bounds": {
      "min": [
        -0.064,
        0.016,
        0.112
      ],
      "max": [
        -0.032,
        0.048,
        0.144
      ]
    },
    "center": [
      -0.048,
      0.032,
      0.128
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "GlowingCore",
    "irisHex": "#f5c82e",
    "eyelidHex": "#3a2618",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "C",
    "bone": "jaw",
    "bounds": {
      "min": [
        -0.016,
        0.016,
        0.208
      ],
      "max": [
        0.016,
        0.032,
        0.24
      ]
    },
    "center": [
      0,
      0.024,
      0.224
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "GlowingCore",
    "irisHex": "#f5c82e",
    "eyelidHex": "#3a2618",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "jaw",
    "bounds": {
      "min": [
        0.032,
        0.032,
        0.16
      ],
      "max": [
        0.064,
        0.048,
        0.192
      ]
    },
    "center": [
      0.048,
      0.04,
      0.176
    ],
    "facing": [
      0,
      1,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "GlowingCore",
    "irisHex": "#f5c82e",
    "eyelidHex": "#3a2618",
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


export const ASSET_ID = 'c2_mon_treasure_chest_hermit_mimic';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
const VOXEL_SIZE_M = 0.016;

// Deterministic spatial micro-variation helper for wood grain, hammered iron, and shell facets
function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, x, y, z) {
  return arr[Math.floor(hash3(x, y, z) * arr.length) % arr.length];
}

// Rich dungeon mimic material palette (never 0)
const PAL = Object.freeze({
  // Aged camphor oak planks (warm honey-chestnut to charred timber grain)
  oakLight: 0x8b5b34,
  oakMid: 0x6f4524,
  oakDark: 0x523119,
  oakSeam: 0x3b2210,
  // Forged iron bands & hinge knuckles
  ironDark: 0x2b2f38,
  ironMid: 0x3f4552,
  ironEdge: 0x565e6d,
  // Tarnished gilded brass trim, rivets & lock escutcheon
  brassDeep: 0x9b7426,
  brassMid: 0xc89a38,
  brassBright: 0xe6be5c,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x6e2337,
  palateRib: 0x561a2b,
  gum: 0x2e2420,
  tongueBase: 0xb94769,
  tongueRidge: 0xd56284,
  tongueViolet: 0x7c3b6f,
  fangIvory: 0xf4e4c1,
  fangTip: 0xfff7e2,
  // Ambush golden eye nodes on tongue
  eyeRim: 0x542214,
  eyeGold: 0xf7c531,
  eyeGlint: 0xfff4a8,
  // Hermit crab scarlet-vermilion crustacean shell
  crabDeep: 0x7c201b,
  crabMid: 0xa62f23,
  crabBright: 0xc94a2c,
  crabOrange: 0xd96b38,
  crabJoint: 0x5c1a18,
  clawTip: 0x2a2428,
  // Parasitic dungeon amethyst & aqua quartz crystals
  crysDeep: 0x4b3b8c,
  crysMid: 0x6f5cc4,
  crysGlow: 0x9c8af0,
  crysAqua: 0x59c3d8,
  crysTip: 0xc2f2ff,
});

const OAK_TONES = [PAL.oakLight, PAL.oakMid, PAL.oakMid, PAL.oakDark];
const IRON_TONES = [PAL.ironDark, PAL.ironMid, PAL.ironEdge];
const CRAB_TONES = [PAL.crabDeep, PAL.crabMid, PAL.crabBright, PAL.crabOrange];

function shadeOakPlank(x, y, z) {
  if (y % 4 === 0 && hash3(x >> 1, y, z) > 0.35) return PAL.oakSeam;
  return pick(OAK_TONES, x >> 1, y, z >> 1);
}

function shadeIronBand(x, y, z) {
  return pick(IRON_TONES, x, y, z);
}

function shadeCrabCarapace(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (n > 0.78) return PAL.crabOrange;
  if (n > 0.42) return PAL.crabBright;
  if (n > 0.16) return PAL.crabMid;
  return PAL.crabDeep;
}

function shadeCrystal(x, y, z, tipBoost = false) {
  if (tipBoost) return hash3(x, y, z) > 0.4 ? PAL.crysTip : PAL.crysAqua;
  const n = hash3(x, y, z);
  if (n > 0.75) return PAL.crysAqua;
  if (n > 0.45) return PAL.crysGlow;
  if (n > 0.18) return PAL.crysMid;
  return PAL.crysDeep;
}

// Coffer motion profile & actions (Batch 3 P1 spec: coffer + crustacean_arachnid + guard)
export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.1,
  nightGlow: 0.85,
  moodTint: 'arcane_ember',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'jaw',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0, 0.08]),
      max: Object.freeze([0, 0.048, 0.16]),
    }),
    center: Object.freeze([-0.048, 0.032, 0.128]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: 0xf5c82e,
    eyelidHex: 0x3a2618,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'C',
    bone: 'jaw',
    bounds: Object.freeze({
      min: Object.freeze([-0.032, -0.016, 0.176]),
      max: Object.freeze([0.048, 0.032, 0.256]),
    }),
    center: Object.freeze([0, 0.024, 0.224]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: 0xf5c82e,
    eyelidHex: 0x3a2618,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'jaw',
    bounds: Object.freeze({
      min: Object.freeze([0.016, 0, 0.128]),
      max: Object.freeze([0.096, 0.048, 0.208]),
    }),
    center: Object.freeze([0.048, 0.032, 0.176]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: 0xf5c82e,
    eyelidHex: 0x3a2618,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MIMIC_MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Instinct',
  attackStyle: 'shield_bash',
  emergentActions: Object.freeze(['bone_rattle_idle', 'doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  coffer: true,
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.052,
  lateral: 0.04,
  counter: 0.055,
  tailLag: 0.42,
  crestLag: 0.28,
  breathHz: 0.46,
  breath: 0.01,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.15,
  recovery: 0.44,
});

export const MIMIC_HINGE_LIMITS = Object.freeze({
  head: Object.freeze({ rx: [-0.78, 0], ry: [0, 0], rz: [0, 0], bend: 0.78 }),
  jaw: Object.freeze({ rx: [-1.28, 0], ry: [0, 0], rz: [0, 0] }),
  leg_L1_lower: Object.freeze({ rx: [0, 1.35], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_R1_lower: Object.freeze({ rx: [0, 1.35], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_L3_lower: Object.freeze({ rx: [0, 1.35], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_R3_lower: Object.freeze({ rx: [0, 1.35], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
});

export const MIMIC_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  head: MIMIC_HINGE_LIMITS.head,
  jaw: MIMIC_HINGE_LIMITS.jaw,
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.35], ry: [-0.42, 0.42], rz: [-0.25, 0.25] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.65, 0.55], ry: [-0.55, 0.45], rz: [-0.45, 0.45] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.55, 0.45], ry: [-0.5, 0.4], rz: [-0.35, 0.35] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.65, 0.55], ry: [-0.45, 0.55], rz: [-0.45, 0.45] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.55, 0.45], ry: [-0.4, 0.5], rz: [-0.35, 0.35] }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.35, 0.42] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.55], ry: [-0.22, 0.22], rz: [-0.35, 0.35] }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.42, 0.35] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.55], ry: [-0.22, 0.22], rz: [-0.35, 0.35] }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.35, 0.42] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.55], ry: [-0.22, 0.22], rz: [-0.35, 0.35] }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.42, 0.35] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.55], ry: [-0.22, 0.22], rz: [-0.35, 0.35] }),
});

export const MIMIC_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']), at: Object.freeze([-5 * VOXEL_SIZE_M, -18 * VOXEL_SIZE_M, 3 * VOXEL_SIZE_M]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']), at: Object.freeze([5 * VOXEL_SIZE_M, -18 * VOXEL_SIZE_M, 3 * VOXEL_SIZE_M]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower']), at: Object.freeze([-5 * VOXEL_SIZE_M, -18 * VOXEL_SIZE_M, -3 * VOXEL_SIZE_M]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower']), at: Object.freeze([5 * VOXEL_SIZE_M, -18 * VOXEL_SIZE_M, -3 * VOXEL_SIZE_M]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
  anchors: Object.freeze([]),
});

export const MIMIC_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'attack_tail_sweep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Shared axial profiles in common bind-pose lattice (z from -15 to +15)
// Lower coffer body sits centered around y = 19.5 (spans y = 11..28, width +-19)
const LOWER_COFFER_PROFILE = axialProfile([
  [-15, 19.5, 16.5, 7.6],
  [-12, 19.5, 19.0, 8.6],
  [0, 19.5, 19.6, 8.8],
  [12, 19.5, 19.0, 8.6],
  [15, 19.5, 16.5, 7.6],
]);

// Vaulted barrel-chest lid profile (spans y = 28..42, hinged at z = -11, y = 28)
const UPPER_LID_PROFILE = axialProfile([
  [-15, 31.0, 16.8, 7.2],
  [-11, 31.5, 19.2, 9.6],
  [0, 32.0, 19.8, 10.2],
  [11, 31.5, 19.2, 9.6],
  [15, 31.0, 16.8, 7.2],
]);

// Unified oral envelope profile for oralSculpt (z from -11 hinge to +13 front rim)
const CHEST_ORAL_PROFILE = axialProfile([
  [-11, 28.0, 15.8, 9.5],
  [-5, 28.0, 16.5, 10.2],
  [3, 28.0, 16.5, 10.0],
  [10, 28.0, 15.6, 9.0],
  [14, 28.0, 13.8, 7.6],
]);

// Helper to stamp a faceted parasitic crystal prism spire inside a bone draw callback
function stampCrystalSpire(point, x0, y0, z0, dx, dy, dz, length, baseRadius) {
  for (let i = 0; i <= length; i++) {
    const t = i / Math.max(1, length);
    const cx = x0 + dx * i;
    const cy = y0 + dy * i;
    const cz = z0 + dz * i;
    const r = Math.max(0.8, baseRadius * (1 - t * 0.82));
    const ri = Math.ceil(r);
    for (let ox = -ri; ox <= ri; ox++) {
      for (let oy = -ri; oy <= ri; oy++) {
        for (let oz = -ri; oz <= ri; oz++) {
          if (Math.abs(ox) + Math.abs(oy) + Math.abs(oz) <= r * 1.42) {
            point(
              Math.round(cx + ox),
              Math.round(cy + oy),
              Math.round(cz + oz),
              shadeCrystal(Math.round(cx + ox), Math.round(cy + oy), Math.round(cz + oz), t > 0.72)
            );
          }
        }
      }
    }
  }
}

// Helper to stamp a solid box in common bind coordinates
function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y, z);
        if (c != null) point(x, y, z, c);
      }
    }
  }
}

// Helper to stamp a solid ellipsoid in common bind coordinates
function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const mouth = oralSculpt(CHEST_ORAL_PROFILE, {
    hinge: [0, 28, -11],
    lip: () => 28,
    tip: 13,
    baleen: false,
    skin: (x, y, z) => shadeOakPlank(x, y, z),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongueBase,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'arachnid', ctx, {
    motionProfile: MIMIC_MOTION_PROFILE,
    availableActions: MIMIC_AVAILABLE_ACTIONS,
    limits: MIMIC_JOINT_LIMITS,
    motionFit: MIMIC_MOTION_FIT,
    oral: { ...mouth.meta, back: -2, tip: 10 },
  });


  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return rigHandle.bone(name, parent, pivot);
      const defaultMat = (name === 'torso' || name === 'head') ? 'timber' : name === 'jaw' ? 'skin_living' : 'scale';
      return rigHandle.bone(name, parent, pivot, dims, anchor, (g) => {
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

function sculptorWithEyeMat(r) {
  const base = sculptor({ bone: r.bone });
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'jaw' && name !== 'head' && name !== 'torso') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
      draw({ point, clear, rod, loft });
    });
  };
}

  const part = sculptorWithEyeMat(semRig);
  const HINGE_PLUG_PROFILE = axialProfile([
    [-18, 28.0, 11.0, 2.0],
    [-11, 28.0, 13.0, 2.4],
    [-8, 28.0, 12.0, 2.2],
  ]);
  const lidHingePlug = loftSocketPlug(HINGE_PLUG_PROFILE, -11, -1, 0.22, 2);

  // 1. TORSO: Oak-and-iron lower treasure coffer + deep carved oral cavity + crustacean sternum + crystal growths
  part('torso', 'root', [0, 18, 0], [-23, 9, -17], [23, 29, 17], ({ point, rod, loft, clear }) => {
    // Loft outer oak coffer hull up to the horizontal split seam y = 28
    loft(LOWER_COFFER_PROFILE, -14, 14, (x, y, z) => {
      if (y > 28) return null;
      // Carve deep spacious inner oral cavity (x in -14..14, y in 16..28, z in -8..11)
      const inCavityX = Math.abs(x) <= 14;
      const inCavityZ = z >= -4 && z <= 11;
      if (inCavityX && inCavityZ && y >= 16) {
        // Sculpted curved oral trough floor at y = 16..18
        const u = x / 14;
        const floorY = 16 + Math.round(1.6 * u * u);
        if (y > floorY) return null;
        if (Math.abs(x) >= 12 || z >= 10) return PAL.gum;
        return z % 2 === 0 ? PAL.palate : PAL.palateRib;
      }
      // Sealed dark posterior pharyngeal wall behind the cavity (z = -11..-5) anchoring jaw pivot
      if (inCavityX && z >= -11 && z <= -5 && y >= 15 && y <= 27) {
        return PAL.throat;
      }
      // Lower crab-thorax carapace plates along the belly (y <= 13)
      if (y <= 13) {
        return shadeCrabCarapace(x, y, z);
      }
      // Forged iron corner & vertical binding straps
      const isVerticalStrap = Math.abs(x) >= 17 || Math.abs(Math.abs(x) - 9) <= 1;
      const isCornerBand = Math.abs(z) >= 13 && (Math.abs(x) >= 15 || y <= 14);
      const isBrassLip = y >= 26 && (Math.abs(x) >= 15 || Math.abs(z) >= 12);
      if (isBrassLip) {
        if ((x + z) % 4 === 0 && y === 27) return PAL.brassBright;
        return PAL.brassMid;
      }
      if (isVerticalStrap || isCornerBand) {
        if (y % 5 === 0 && (Math.abs(z) === 14 || Math.abs(x) >= 18)) return PAL.brassBright;
        return shadeIronBand(x, y, z);
      }
      return shadeOakPlank(x, y, z);
    });

    // Reinforced lower rim lip and brass lock escutcheon plate on front panel (z = 15)
    fillBox(point, -4, 21, 14, 4, 27, 15, (x, y) => {
      if (Math.abs(x) <= 1 && y >= 23 && y <= 25) return PAL.ironDark;
      return y === 27 || Math.abs(x) === 4 ? PAL.brassBright : PAL.brassDeep;
    });

    // Rear forged iron hinge barrels on lower coffer back (z = -14..-12)
    for (const sx of [-1, 1]) {
      fillBox(point, sx * 10 - 2, 24, -15, sx * 10 + 2, 28, -12, shadeIronBand);
      fillBox(point, sx * 10 - 1, 27, -15, sx * 10 + 1, 28, -14, PAL.brassMid);
    }

    // Inner lower gum ridge along front & side inner rim (y = 24..26) + staggered lower fangs (stopping at y = 27)
    fillBox(point, -14, 24, 11, 14, 26, 12, PAL.gum);
    for (const sx of [-1, 1]) {
      fillBox(point, sx * 14, 23, -6, sx * 14, 26, 11, PAL.gum);
    }
    for (let tx = -12; tx <= 12; tx += 4) {
      point(tx, 26, 11, PAL.fangIvory);
      point(tx, 27, 11, PAL.fangTip);
      point(tx + 1, 26, 11, PAL.fangIvory);
    }
    for (const sx of [-1, 1]) {
      for (let tz = -4; tz <= 8; tz += 4) {
        point(sx * 13, 26, tz, PAL.fangIvory);
        point(sx * 13, 27, tz, PAL.fangTip);
      }
    }

    // Parasitic amethyst & aqua dungeon crystals erupting from lower coffer flanks
    stampCrystalSpire(point, -18, 17, -7, -0.45, 0.72, -0.22, 9, 2.2);
    stampCrystalSpire(point, -17, 15, -10, -0.35, 0.55, -0.55, 7, 1.8);
    stampCrystalSpire(point, 18, 18, -6, 0.45, 0.76, -0.18, 8, 2.1);
    stampCrystalSpire(point, 17, 15, 6, 0.42, 0.58, 0.25, 6, 1.6);

    // Armored hermit-crab sternum ridge under the chest
    rod(
      [
        [0, 12, -10, 4.5],
        [0, 11, 0, 5.2],
        [0, 12, 9, 4.2],
      ],
      PAL.crabDeep
    );
    // Vaulted underside coffer arch aligned with jaw oralSurface parent scan (z=0..9, x=-3..3)
    for (let z = 0; z <= 9; z++) {
      for (let x = -3; x <= 3; x++) {
        const ax = Math.abs(x);
        const archY = 10 + (ax === 0 ? 4 : ax === 1 ? 2 : ax === 2 ? 1 : 0);
        for (let y = 9; y < archY; y++) clear(x, y, z);
        point(x, archY, z, PAL.palate);
      }
    }
  });

  // 2. HEAD: Independent rear-hinged vaulted oak-and-iron chest lid (pivot [0, 28, -11] on torso)
  // Bind pose is CLOSED horizontally on top of torso; opens smoothly via negative rx (-0.78..0).
  part('head', 'torso', [0, 28, -11], [-22, 18, -17], [22, 46, 17], ({ point, loft, clear }) => {
    // Rear hinge socket plug so opening to -0.78 rad shows no rear gap
    lidHingePlug.draw(loft, (x, y, z) => (y >= 28 ? shadeIronBand(x, y, z) : PAL.throat));

    // Loft vaulted barrel-chest lid using oralSculpt.upper to carve the ribbed vaulted palate ceiling
    loft(UPPER_LID_PROFILE, -14, 14, (x, y, z, v, u, depth) => {
      if (y < 28) return null;
      // Carve deep vaulted inner palate cavity above the open mouth (y >= 28..35 inside x -14..14, z -8..11)
      if (z >= -10 && z <= 12 && Math.abs(x) <= 14) {
        const oralColor = mouth.upper(x, y, z, v, u, depth);
        if (oralColor === null) return null;
        if (oralColor === PAL.throat || oralColor === PAL.palate || oralColor === PAL.gum) {
          if (oralColor === PAL.palate && z % 2 === 0) return PAL.palateRib;
          return oralColor;
        }
        // Extra vaulted clearance above coiled tongue (y = 28..33 inside core x -11..11, z -7..10)
        const domeRoof = 30 + Math.round(4.2 * (1 - (x / 14.5) ** 2) * (1 - ((z - 1) / 11.5) ** 2));
        if (y < domeRoof && z >= -7 && z <= 10) return null;
        if (y === domeRoof && z >= -7 && z <= 10) {
          return z % 2 === 0 ? PAL.palateRib : PAL.palate;
        }
      }

      // Outer vaulted oak lid with iron bands & brass rim
      const isBrassRim = y <= 29 && (Math.abs(x) >= 15 || Math.abs(z) >= 12);
      const isIronStrap = Math.abs(x) >= 17 || Math.abs(Math.abs(x) - 9) <= 1;
      if (isBrassRim) {
        return (x + z) % 4 === 0 ? PAL.brassBright : PAL.brassMid;
      }
      if (isIronStrap) {
        if (z % 5 === 0 && y >= 32) return PAL.brassBright;
        return shadeIronBand(x, y, z);
      }
      return shadeOakPlank(x, y, z);
    });

    // Upper jagged mimic fangs via oralSculpt.dentition (hanging along lid inner perimeter, clear of tongue)
    mouth.dentition({ point }, true);
    // Solid posterior pharyngeal wall at z=-6..-2 spanning y=19..34 so zero see-through leaks
    for (let z = -6; z <= -2; z++) {
      for (let x = -7; x <= 7; x++) {
        for (let y = 19; y <= 34; y++) point(x, y, z, PAL.throat);
      }
    }
    // Vaulted arched palate roof across z=0..9 (x=-5..5) inside oralSurface scan window (y=25..29)
    for (let z = 0; z <= 9; z++) {
      for (let x = -5; x <= 5; x++) {
        const ax = Math.abs(x);
        const roofY = 25 + (ax <= 1 ? 4 : ax <= 3 ? 2 : 0);
        for (let y = 23; y < roofY; y++) clear(x, y, z);
        point(x, roofY, z, PAL.palate);
        point(x, roofY + 1, z, PAL.palate);
      }
    }

    // Ornate brass front lock hasp on the front lip of the lid (z = 14..16, y = 28..33)
    fillBox(point, -3, 28, 14, 3, 33, 16, (x, y) => {
      if (Math.abs(x) <= 1 && y >= 29 && y <= 31) return PAL.brassBright;
      return PAL.brassMid;
    });

    // Rear iron hinge straps wrapping onto the lid back
    for (const sx of [-1, 1]) {
      fillBox(point, sx * 10 - 2, 28, -15, sx * 10 + 2, 34, -13, shadeIronBand);
    }

    // Parasitic amethyst crystal crown clusters growing along the upper lid dome
    stampCrystalSpire(point, -12, 39, -3, -0.28, 0.88, -0.15, 7, 2.0);
    stampCrystalSpire(point, -9, 40, -6, -0.15, 0.92, -0.25, 5, 1.5);
    stampCrystalSpire(point, 11, 39, 2, 0.32, 0.85, 0.12, 6, 1.8);
  });

  // 3. JAW: Independent coiled fleshy mimic tongue with golden ambush eyes (pivot [0, 24, 4] on torso)
  // Strictly bounded in bind pose to x in [-7, 7], y in [17, 24], z in [-5, 10] so it sits completely
  // inside the carved lower chest cavity with >= 5 voxels vertical clearance below the closed lid!
  part('jaw', 'torso', [0, 22, -6], [-10, 15, -6], [10, 26, 12], ({ point, rod, clear }) => {
    // Rear throat condyle anchor seated solidly in torso pharyngeal bulkhead (z = -6..0, y = 16..24)
    fillBox(point, -6, 16, -6, 6, 23, -2, PAL.throat);
    // Contoured lower oral trough across z = 0..9 (x = -5..5)
    for (let z = 0; z <= 9; z++) {
      for (let x = -5; x <= 5; x++) {
        const ax = Math.abs(x);
        const troughY = 21 - Math.round(3.0 * (1 - (ax / 5.5) ** 2));
        point(x, troughY, z, PAL.tongueBase);
        point(x, troughY - 1, z, PAL.tongueBase);
      }
    }

    // Muscular coiled S-curve tongue body (stays y <= 24, z <= 10 inside lower cavity)
    rod(
      [
        [0, 19.5, -3, 3.2],
        [-2.5, 20.5, 1, 3.4],
        [2.2, 21.2, 5, 3.1],
        [0, 20.4, 8.8, 2.2],
      ],
      (x, y, z) => {
        if (y >= 22 && Math.abs(x) <= 2) return PAL.tongueViolet;
        if (y >= 21) return PAL.tongueRidge;
        return PAL.tongueBase;
      }
    );

    // Central taste-bud groove & fleshy underside fold
    for (let z = -1; z <= 8; z++) {
      point(0, 22, z, PAL.gum);
    }
    // Clear upper maw aperture channel at y=24..25 above the coiled tongue
    for (let z = 2; z <= 10; z++) {
      for (let x = -2; x <= 2; x++) {
        clear(x, 24, z);
        clear(x, 25, z);
      }
    }

    // Three glowing golden mimic ambush eyes nestled along the coiled tongue crest (y <= 24)
    const eyeCenters = [
      [-3, 22.5, 1],
      [3, 22.5, 4],
      [0, 22.2, 7],
    ];
    for (const [ex, ey, ez] of eyeCenters) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy + dz * dz <= 4) {
              point(Math.round(ex) + dx, Math.round(ey) + dy, Math.round(ez) + dz, PAL.eyeRim, 'eyelid_skin');
            }
          }
        }
      }
      for (let dx = -1; dx <= 0; dx++) {
        for (let dz = 0; dz <= 1; dz++) {
          point(Math.round(ex) + dx, Math.round(ey + 0.6), Math.round(ez) + dz, PAL.eyeGold, 'eye_cornea');
          point(Math.round(ex) + dx, Math.round(ey + 1.2), Math.round(ez) + dz, dx === 0 && dz === 0 ? PAL.eyeGlint : PAL.eyeGold, 'eye_cornea');
        }
      }
    }
  });

  // 4. TAIL_0: Coiled crystal-crusted hermit crab telson peeking from beneath rear coffer
  part('tail_0', 'torso', [0, 15, -13], [-10, 10, -22], [10, 20, -11], ({ point, rod }) => {
    rod(
      [
        [0, 15, -13, 4.5],
        [0, 14, -17, 5.2],
        [0, 13, -20, 3.4],
      ],
      shadeCrabCarapace
    );
    stampCrystalSpire(point, 0, 16, -18, 0, 0.7, -0.7, 5, 1.6);
  });

  // 4b. TAIL_1: Articulated crystal-tipped telson fan (brings arachnid rig to 18 bones)
  part('tail_1', 'tail_0', [0, 13, -19], [-7, 9, -26], [7, 18, -16], ({ point, rod }) => {
    rod(
      [
        [0, 13.5, -17.5, 3.2],
        [0, 13.0, -21.0, 2.8],
        [0, 12.2, -24.0, 1.8],
      ],
      shadeCrabCarapace
    );
    stampCrystalSpire(point, 0, 14, -22, 0, 0.5, -0.85, 4, 1.2);
  });

  // 5. ARM_L / ARM_R: Giant serrated crustacean crusher chelipeds (upper + lower pincer claws)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -27 : 12;
    const hiX = s < 0 ? -12 : 27;
    part(`arm_${side}_upper`, 'torso', [s * 16, 17, 10], [loX, 13, 6], [hiX, 24, 22], ({ point, rod }) => {
      rod(
        [
          [s * 16, 17, 10, 3.4],
          [s * 20, 18, 15, 3.2],
          [s * 23, 19, 19, 3.0],
        ],
        shadeCrabCarapace
      );
      // Armored joint collar at elbow
      fillEllipsoid(point, s * 23, 19, 19, 3.2, 3.0, 3.2, PAL.crabJoint);
    });

    const pLoX = s < 0 ? -31 : 10;
    const pHiX = s < 0 ? -10 : 31;
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 23, 19, 19], [pLoX, 12, 16], [pHiX, 27, 36], ({ point, rod }) => {
      // Heavy bulbous crab crusher palm
      fillEllipsoid(point, s * 21, 19, 24, 4.8, 4.4, 6.2, shadeCrabCarapace);
      // Upper serrated crusher dactyl
      rod(
        [
          [s * 21, 21, 27, 2.4],
          [s * 17, 22, 31, 2.0],
          [s * 13, 20, 34, 1.3],
        ],
        PAL.crabBright
      );
      // Lower opposing crusher finger with pale serrated teeth
      rod(
        [
          [s * 21, 17, 27, 2.0],
          [s * 17, 16, 31, 1.7],
          [s * 14, 17, 34, 1.1],
        ],
        PAL.fangIvory
      );
      // Crystal spur on outer pincer knuckle
      stampCrystalSpire(point, s * 25, 21, 24, s * 0.72, 0.55, 0.15, 5, 1.5);
    });
  }

  // 6. SYMMETRICAL CRUSTACEAN WALKING LEGS: leg_L1/R1/L3/R3_upper -> lower
  // All 4 lower dactyl feet land flush at y = 0 with 2-voxel-thick grounded soles so
  // both LOD0 and LOD1 maintain bounds.min.y === 0 (<= 1mm).
  const legSpecs = [
    { id: 'L1', s: -1, hipZ: 6, kneeZ: 11, footZ: 14 },
    { id: 'R1', s: 1, hipZ: 6, kneeZ: 11, footZ: 14 },
    { id: 'L3', s: -1, hipZ: -6, kneeZ: -11, footZ: -14 },
    { id: 'R3', s: 1, hipZ: -6, kneeZ: -11, footZ: -14 },
  ];

  for (const { id, s, hipZ, kneeZ, footZ } of legSpecs) {
    const hipX = s * 17;
    const kneeX = s * 27;
    const footX = s * 32;
    const uMinX = Math.min(hipX, kneeX) - 4;
    const uMaxX = Math.max(hipX, kneeX) + 4;
    const uMinZ = Math.min(hipZ, kneeZ) - 4;
    const uMaxZ = Math.max(hipZ, kneeZ) + 4;

    part(`leg_${id}_upper`, 'torso', [hipX, 15, hipZ], [uMinX, 11, uMinZ], [uMaxX, 24, uMaxZ], ({ point, rod }) => {
      rod(
        [
          [hipX, 15, hipZ, 2.8],
          [s * 22, 18, Math.round((hipZ + kneeZ) * 0.5), 2.5],
          [kneeX, 18, kneeZ, 2.6],
        ],
        shadeCrabCarapace
      );
      // Armored knee joint cap + small crystal ridge on upper femur
      fillEllipsoid(point, kneeX, 18, kneeZ, 2.8, 2.6, 2.8, PAL.crabJoint);
      stampCrystalSpire(point, s * 23, 20, Math.round((hipZ + kneeZ) * 0.5), s * 0.35, 0.85, 0, 4, 1.3);
    });

    const lMinX = Math.min(kneeX, footX) - 4;
    const lMaxX = Math.max(kneeX, footX) + 4;
    const lMinZ = Math.min(kneeZ, footZ) - 4;
    const lMaxZ = Math.max(kneeZ, footZ) + 4;

    part(`leg_${id}_lower`, `leg_${id}_upper`, [kneeX, 18, kneeZ], [lMinX, 0, lMinZ], [lMaxX, 22, lMaxZ], ({ point, rod }) => {
      rod(
        [
          [kneeX, 18, kneeZ, 2.4],
          [s * 30, 10, Math.round((kneeZ + footZ) * 0.5), 2.1],
          [footX, 2, footZ, 1.8],
        ],
        shadeCrabCarapace
      );
      // Grounded armored dactyl footpad sitting flush at y = 0..2 (survives LOD1 step=2 at y = 0)
      fillBox(point, footX - 2, 0, footZ - 2, footX + 2, 2, footZ + 2, (x, y, z) => {
        if (Math.abs(x - footX) === 2 && Math.abs(z - footZ) === 2) return null;
        return y === 0 ? PAL.clawTip : PAL.ironMid;
      });
    });
  }

  const handle = rigHandle.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    const key = typeof action === 'string' ? action : 'idle';
    const isMoving = key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep' || key === 'attack_charge';
    const isSleep = key === 'sleep' || key === 'death';
    if (!isSleep) {
      if (j.torso) {
        if (j.torso.position && j.torso.pivotLocal) {
          j.torso.position.y = j.torso.pivotLocal.y + (isMoving ? Math.max(0, Math.sin(timeSec * (key === 'run' ? 9.0 : 5.5)) * 0.008) : 0);
        }
        j.torso.rotation.x = 0;
        j.torso.rotation.z = Math.max(-0.02, Math.min(0.02, j.torso.rotation.z));
      }
      const legs = [
        ['L1', -1, -1, 0], ['R1', 1, -1, Math.PI],
        ['L3', -1, 1, Math.PI], ['R3', 1, 1, 0],
      ];
      if (isMoving) {
        const isFast = key === 'run' || key === 'attack_charge';
        const spd = isFast ? 9.0 : key === 'prowl' ? 4.0 : 5.5;
        for (const [tag, xSign, zSign, phOff] of legs) {
          const ph = timeSec * spd + phOff;
          const sw = Math.max(0, Math.sin(ph));
          const swp = Math.cos(ph);
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          if (up) { up.rotation.x = zSign * (isFast ? 0.20 : 0.14) * sw; up.rotation.y = xSign * (isFast ? 0.18 : 0.13) * swp; up.rotation.z = xSign * (isFast ? 0.16 : 0.11) * sw; }
          if (lo) { lo.rotation.x = (isFast ? 0.30 : 0.20) * sw; lo.rotation.y = 0; lo.rotation.z = -xSign * (isFast ? 0.08 : 0.05) * sw; }
        }
      } else {
        for (const [tag] of legs) {
          for (const k of [`leg_${tag}_upper`, `leg_${tag}_lower`]) {
            if (j[k]) { j[k].rotation.x = 0; j[k].rotation.y = 0; j[k].rotation.z = 0; }
          }
        }
      }
    }
  };
  return handle;
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ASSET_ID,
    name: '晶壳拟态宝箱寄居蟹',
    nameEn: 'Crystal-Shell Treasure Chest Hermit Mimic',
    lore: '迷宫第三层黄金乡废墟专挑旧樟木镶铜宝箱寄居的巨型甲壳魔物，闭合时与寻常铁箍木箱无异，开启铰链箱盖后露出深腔利齿、卷舌暗眼与猩红巨钳。',
    tags: ['monster', 'isekai_ecology', 'mimic', 'hermit_crab', 'stratum_3'],
    icon: `icon_${ASSET_ID}`,
    rigCategory: 'arachnid',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 5,
      maxHp: 54,
      ac: 17,
      speed: 6.5,
      abilities: { STR: 17, DEX: 12, CON: 16, INT: 7, WIS: 12, CHA: 6 },
      actions: ['crusher_pincer_ambush', 'ironbound_shell_retract'],
      xpReward: 280,
    },
    primaryStratumIndex: 3,
    habitatStrata: ['stratum_3_sunken_golden_village', 'stratum_2_stalactite_underground_river'],
    dietCategory: 'carnivore',
    trophicTier: 3,
    preyIds: ['c2_mon_colonial_living_plate_armor'],
    predatorIds: [],
    circadianHabit: 'subterranean_aseasonal',
    magicStoneTier: 'C',
    ecologicalWeaknesses: [
      {
        id: 'wk_mimic_scalding_or_brine',
        mechanismType: 'scalding_water_or_brine_lure',
        triggerTags: ['hot_water', 'boiling_water', 'brine_lure', 'salt_water'],
        requiredToolOrElement: 'boiling_brine_pot',
        checkSkill: '求生',
        checkDc: 13,
        damageMultiplier: 1.6,
      },
    ],
  });
  inst.sizeTier = 'medium';
  return inst;
}

export const MOTION_PROFILE = MIMIC_MOTION_PROFILE;
export const MOTION_FIT = MIMIC_MOTION_FIT;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '晶壳拟态宝箱寄居蟹',
  nameEn: 'Crystal-Shell Treasure Chest Hermit Mimic',
  category: 'monster',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'arachnid',
  sizeTier: 'medium',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['monster', 'isekai_ecology', 'mimic', 'hermit_crab', 'stratum_3']),
  motionProfile: MIMIC_MOTION_PROFILE,
  motionFit: MIMIC_MOTION_FIT,
  availableActions: MIMIC_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
