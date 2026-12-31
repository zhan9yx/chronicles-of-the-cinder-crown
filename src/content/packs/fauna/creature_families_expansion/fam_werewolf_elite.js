/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_werewolf_elite.js
 * Session 5 Phase 4 - Wave P4F04 - Seat neon02
 *
 * Asset: `cfam_werewolf_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 满月霜鬃狼王 / Full-Moon Frostmane Werewolf Alpha
 *
 * Creature V3.2 Craft Highlights:
 * - Towering hunched lupine alpha silhouette (`axialProfile`, `sculptor`, `loftSocketPlug`):
 *   heavy cascading frost-silver and charcoal wolf mane shawl over broad shoulders, diagonal
 *   battle scars across muscular chest and back, shattered forged silver-iron shackle armbands
 *   with dangling broken chain links (`metallic_forged`), and bone-plated rending claw gauntlets.
 * - Long predatory wolf skull with tall pointed ears (`ear_L/R`, strictly L = -X, R = +X),
 *   glowing amber-gold moonlit eyes (`emissive_rune`), and ferocious fanged carnivore jaws via
 *   `oralSculpt` (`oral: mouth.meta`).
 * - Lush 3-segment alpha wolf tail (`tail_0 -> tail_1 -> tail_2`) and digitigrade-style lupine
 *   legs (`leg_{L,R}_{upper,lower,foot}`) ending in wide clawed paws grounded strictly flush at
 *   `y = 0` on both LOD0 and LOD1.
 * - Pre-wired separable equipment sockets (`hand.R`, `hand.L`, `back.high`, `head`),
 *   `JointConstraints` (`jointLimits` + `motionFit` with `preset: 'humanoid'`), and full
 *   `VARIANT_MATRIX` / `CREATURE_FAMILY` coverage.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "wolf_canid",
  archetype: "heavy_biped",
  intelligenceTier: "Medium",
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
      eyelidHex: "#3a3430",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#f5b832",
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
        -0.126,
        0.021,
        0.168
      ],
      "max": [
        -0.063,
        0.084,
        0.231
      ]
    },
    "center": [
      -0.0945,
      0.0525,
      0.1995
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.021,
    "pupilShape": "VerticalSlit",
    "irisHex": "#fbbf24",
    "eyelidHex": "#252b34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fbbf24",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.084,
        0.021,
        0.168
      ],
      "max": [
        0.147,
        0.084,
        0.231
      ]
    },
    "center": [
      0.1155,
      0.0525,
      0.1995
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.021,
    "pupilShape": "VerticalSlit",
    "irisHex": "#fbbf24",
    "eyelidHex": "#252b34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fbbf24",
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


export const ASSET_ID = 'cfam_werewolf_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.021;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'bloodmoon_mane']);
const SPECIALTIES = Object.freeze(['pack_alpha', 'frost_stalker', 'chainbreaker']);
const REGIONAL_COATS = Object.freeze([null, 'snow_pass']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'werewolf',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  const roles = rank === 'specialist' ? SPECIALTIES : [null];
  for (const specialty of roles) {
    for (const form of FORMS) {
      for (const regional of REGIONAL_COATS) {
        const tuple = Object.freeze({
          familyId: 'werewolf',
          rank,
          specialty,
          form,
          regional,
        });
        ALL_COVERED_LOOKS.push(tuple);
        if (!(specialty === null && regional === null)) {
          EXPLICIT_LOOKS.push(tuple);
        }
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'werewolf',
  speciesId: 'werewolf',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: REGIONAL_COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'werewolf',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.9,
  nightGlow: 0.56,
  moodTint: 'lunar_gold',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.126, 0, 0.168]),
      max: Object.freeze([-0.063, 0.126, 0.252]),
    }),
    center: Object.freeze([-0.0945, 0.0525, 0.1995]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.021,
    pupilShape: 'VerticalSlit',
    irisHex: 0xfbbf24,
    eyelidHex: 0x252b34,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.084, 0, 0.168]),
      max: Object.freeze([0.147, 0.126, 0.252]),
    }),
    center: Object.freeze([0.1155, 0.0525, 0.1995]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.021,
    pupilShape: 'VerticalSlit',
    irisHex: 0xfbbf24,
    eyelidHex: 0x252b34,
    nocturnal: true,
  }),
]);
export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'prowl', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  speciesId: 'humanoid_standard',
  bendSign: 1,
  attackStyle: 'bear_maul',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'guard',
  strideHz: 1.52,
  sway: 0.062,
  lateral: 0.036,
  counter: 0.092,
  tailLag: 0.68,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0,
  curiosity: 0.2,
  windup: 0.33,
  strike: 0.15,
  recovery: 0.39,
  availableActions: AVAILABLE_ACTIONS,
});

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintFurCharcoal = paint('fur', 0x252b34);
const paintFurDarkSlate = paint('fur', 0x3b4452);
const paintFurSteel = paint('fur', 0x5d6a7a);
const paintManeFrost = paint('fur', 0xd8e2ec);
const paintManeSilver = paint('fur', 0xa6b5c6);
const paintManeBlood = paint('fur', 0x7a2b30);
const paintBellyAsh = paint('fur', 0x8f9dad);
const paintSilverShackle = paint('metal', 0xc8d4e0);
const paintSilverDark = paint('metal', 0x7c8a99);
const paintBonePlate = paint('plaster', 0xe6dcc8);
const paintBoneShade = paint('plaster', 0xc2b59d);
const paintLeatherWrap = paint('timber', 0x3b261a);

const PAL = Object.freeze({
  scarDeep: 0x99353c,
  scarEdge: 0xc96970,
  eyeMoonGold: 0xfbbf24,
  eyeMoonBright: 0xfef9c3,
  noseWet: 0x16191f,
  earInner: 0x6b5860,
  clawIvory: 0xf4eee0,
  clawTip: 0x2a2f38,
  padDark: 0x1e2229,
  fangIvory: 0xf8f4e8,
  throat: 0x3d1622,
  palate: 0x8a3044,
  gum: 0x2e2420,
  tongue: 0xde6c80,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty) ? raw.specialty : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'snow_pass' ? 'snow_pass' : null;
  return { familyId: 'werewolf', rank, specialty, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.26, 0.28], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.36], ry: [-0.36, 0.36], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.5], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.52], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.64], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.26, 0.3], ry: [-0.32, 0.32], rz: [-0.24, 0.32] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.26, 0.3], ry: [-0.32, 0.32], rz: [-0.32, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.44], ry: [-0.54, 0.54], rz: [-0.34, 0.34] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.44, 0.48], ry: [-0.58, 0.58], rz: [-0.38, 0.38] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.48, 0.52], ry: [-0.62, 0.62], rz: [-0.42, 0.42] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.56, 1.0], ry: [-0.46, 0.46], rz: [-0.58, 0.32] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.36, 0.26], ry: [-0.3, 0.3], rz: [-0.22, 0.22] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.56, 1.0], ry: [-0.46, 0.46], rz: [-0.32, 0.58] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.36, 0.26], ry: [-0.3, 0.3], rz: [-0.22, 0.22] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.84, 0.72], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 1.06], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_L_foot: jointLimits('leg_L_foot', false, { rx: [-0.48, 0.48], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.84, 0.72], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 1.06], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_foot: jointLimits('leg_R_foot', false, { rx: [-0.48, 0.48], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Humanoid bipedal motionFit: 2 grounded clawed wolf paw chains strictly flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Broad hunched lupine alpha chest loft profile along z (-15..+15) with organic front/back domes
const TORSO_PROFILE = axialProfile([
  [-15, 63.0, 3.4, 3.6],
  [-12, 62.5, 10.4, 10.2],
  [-6, 61.5, 16.0, 14.8],
  [0, 59.5, 17.2, 15.8],
  [6, 60.5, 15.6, 14.4],
  [12, 61.8, 9.6, 9.0],
  [15, 62.2, 3.2, 3.2],
]);

// Elongated predatory wolf head & snout profile along z (-5..+22) for oralSculpt
const HEAD_PROFILE = axialProfile([
  [-5, 79.5, 5.8, 5.8],
  [-1, 80.5, 8.0, 7.6],
  [6, 79.8, 7.4, 7.2],
  [11, 78.4, 6.2, 6.2],
  [17, 77.0, 4.8, 4.8],
  [22, 76.2, 3.6, 3.6],
]);

// Material-aware bone sculptor: ALWAYS evaluates paint() functions to concrete non-zero hex ints
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'fur') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const evalCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
      const safeMat = (m) => (typeof m === 'string' ? (m === 'metallic_forged' ? 'forged_metal' : m) : defaultMat);
      const point = (x, y, z, color, mat = defaultMat) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(mat));
      };
      const clear = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const rod = (nodes, color, mat = defaultMat) => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz, _gt, _dx, dy) => evalCol(color, lx + a, ly + b, lz + c, dy ?? 0)
          : null;
        g.sculptTaperedSpine(
          nodes.map((node) => (
            Array.isArray(node)
              ? { x: node[0] - a, y: node[1] - b, z: node[2] - c, r: node[3] }
              : { ...node, x: node.x - a, y: node.y - b, z: node.z - c }
          )),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x3b4452,
            colorFn: fn,
            matKey: safeMat(mat),
            stepsPerSeg: 42,
          }
        );
      };
      const loft = (profile, start, end, shade, matOrOpts = defaultMat) => {
        const opts = typeof matOrOpts === 'object' && matOrOpts !== null ? matOrOpts : { mat: matOrOpts };
        const mk = safeMat(opts.mat);
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null || (opts.onlyEmpty && g.isSolid(x - a, y - b, z - c))) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, mk);
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1] ?? mat);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  const r = Math.ceil(radius);
  const r2 = radius * radius;
  for (let dz = -r; dz <= r; dz++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy + dz * dz <= r2) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          const res = fn(x, y, z);
          if (res == null) continue;
          if (Array.isArray(res)) point(x, y, z, res[0], res[1] ?? mat);
          else point(x, y, z, res, mat);
        }
      }
    }
  }
}

function makeRigidSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix: Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]),
    inheritScale: false,
  });
}

const CREATURE_SOCKETS = Object.freeze([
  makeRigidSocket('hand.R', 'arm_R_lower', 0.05, -0.38, 0.12),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.05, -0.38, 0.12),
  makeRigidSocket('back.high', 'torso', 0, 0.44, -0.28),
  makeRigidSocket('head', 'head', 0, 0.34, 0.02),
]);

function buildWerewolfEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isBloodMane = look.form === 'bloodmoon_mane';
  const isSnowCoat = look.regional === 'snow_pass';
  const isBloodmoonAlpha = isBloodMane && !isSnowCoat;
  const isFrostStalker = !isBloodMane && isSnowCoat;
  const isChainbreaker = isBloodMane && isSnowCoat;
  const isPackAlpha = false;

  const shadeWolfFur = (x, y, z, v = 0) => {
    const n = hash3(x >> 1, y >> 1, z >> 1);
    if (z >= 6 && Math.abs(x) <= 6 && v < 0.2) return paintBellyAsh(x, y, z);
    if (isSnowCoat && n > (isFrostStalker ? 0.28 : 0.42)) return paintManeSilver(x, y, z);
    return n > 0.52 ? paintFurDarkSlate(x, y, z) : n > 0.2 ? paintFurCharcoal(x, y, z) : paintFurSteel(x, y, z);
  };

  const shadeFrostMane = (x, y, z) => {
    // Directional cascading fur streaks (frost-silver crests & tips over silver-slate & charcoal roots)
    const streak = hash3(Math.round(x * 0.5), Math.round(y * 0.25), Math.round(z * 0.5));
    if (isBloodMane && streak > (isBloodmoonAlpha ? 0.52 : 0.72)) return paintManeBlood(x, y, z);
    const crestBias = (y - 66) * 0.045 + (z < -6 ? 0.14 : 0);
    const tone = streak + crestBias;
    if (tone > 0.66) return paintManeFrost(x, y, z);
    if (tone > 0.30) return paintManeSilver(x, y, z);
    return paintFurDarkSlate(x, y, z);
  };

  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 76, 5],
    lip: () => 76,
    tip: 22,
    baleen: false,
    skin: (x, y, z) => shadeWolfFur(x, y, z, 0),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(id, VOXEL_SIZE, 'biped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });

  const origBone = rigHandle.bone.bind(rigHandle);
  const semRig = {
    bone(name, parent, pivot, dims, anchor, fn) {
      if (!fn) return origBone(name, parent, pivot, dims, anchor);
      return origBone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x, y, z, col,
          mat === 'metallic_forged' ? 'forged_metal' : (typeof mat === 'string' && mat.length > 0 ? mat : 'fur'),
        );
        fn(g);
      });
    },
  };
  const part = sculptor(semRig);
  const partMat = createMaterialPart(semRig);

  const plugHead = loftSocketPlug(HEAD_PROFILE, 0, -1, 0.34, 2);

  // 1. PELVIS: Lean muscular lupine hips with tattered hunter-belt & bone trophies
  partMat('pelvis', 'root', [0, 42, 0], [-15, 29, -11], [15, 51, 11], ({ point }) => {
    for (let z = -9; z <= 9; z++) {
      for (let y = 35; y <= 50; y++) {
        for (let x = -12; x <= 12; x++) {
          const d = Math.hypot(x / 11.8, (y - 42.5) / 7.8, z / 8.8);
          if (d > 1.0) continue;
          point(x, y, z, shadeWolfFur(x, y, z, (y - 42.5) / 7.8));
        }
      }
    }
    // Torn leather loin strap & broken silver buckle
    fillBox(point, -13, 43, -10, 13, 47, 10, (x, y, z) => {
      const r = Math.hypot(x / 12.6, z / 9.6);
      if (r < 0.85 || r > 1.06) return null;
      if (z >= 9 && Math.abs(x) <= 2) return paintSilverShackle(x, y, z);
      return paintLeatherWrap(x, y, z);
    }, 'fur');
  });

  // 2. TORSO: Towering hunched wolf alpha chest, diagonal battle scars & massive silver-black frost mane shawl
  partMat('torso', 'pelvis', [0, 49, 0], [-25, 46, -18], [25, 86, 17], ({ point, loft, rod }) => {
    loft(TORSO_PROFILE, -15, 15, (x, y, z, v) => {
      if (y < 47) return null;
      // Diagonal silver-blade & claw battle scars slashed across front chest (z >= 7) & back (z <= -8)
      const chestScar = Math.abs((y - 61) - x * 0.85);
      if (z >= 7 && Math.abs(x) <= 9 && y >= 52 && y <= 69 && chestScar <= 1.2) {
        return chestScar <= 0.55 ? PAL.scarDeep : PAL.scarEdge;
      }
      const backScar = Math.abs((y - 59) + x * 0.75);
      if (z <= -8 && Math.abs(x) <= 9 && y >= 51 && y <= 67 && backScar <= 1.1) {
        return backScar <= 0.5 ? PAL.scarDeep : PAL.scarEdge;
      }
      // Heavy frost-silver mane cascading over upper chest & shoulders
      if (y >= 67 || (z <= -7 && y >= 59)) return shadeFrostMane(x, y, z);
      return shadeWolfFur(x, y, z, v);
    });

    // MASSIVE SILVER-BLACK FROST MANE SHAWL billowing across hunched shoulders & upper spine
    for (const s of [-1, 1]) {
      fillSphere(point, s * 16.5, 72.0, -1, 7.4, shadeFrostMane, 'fur');
      // Shaggy jagged mane hackles fanning down over shoulders & upper back
      for (let i = 0; i <= 5; i++) {
        const mx = s * (10 + i * 2.2);
        const my = 76 - i * 1.6;
        const mz = -7 - (i % 2) * 2;
        fillSphere(point, mx, my, mz, 3.2, shadeFrostMane, 'fur');
      }
      // Cascading dorsal shoulder-blade frost locks tapering organically down back
      rod(
        [
          { x: s * 10.5, y: 74.0, z: -7.5, rx: 3.6, ry: 3.2, rz: 3.0 },
          { x: s * 7.5, y: 65.5, z: -12.5, rx: 2.8, ry: 2.6, rz: 2.4 },
          { x: s * 4.8, y: 58.0, z: -12.2, rx: 1.6, ry: 2.0, rz: 1.5 },
        ],
        shadeFrostMane,
        'fur',
      );
    }
    fillSphere(point, 0, 75.5, -5, 8.4, shadeFrostMane, 'fur');
    // Central dorsal mane cascade tapering smoothly down the spine
    rod(
      [
        { x: 0, y: 76.5, z: -9.5, rx: 4.8, ry: 3.8, rz: 3.4 },
        { x: 0, y: 68.0, z: -13.5, rx: 3.4, ry: 3.0, rz: 2.6 },
        { x: 0, y: 59.5, z: -13.2, rx: 2.0, ry: 2.2, rz: 1.8 },
        { x: 0, y: 53.0, z: -11.4, rx: 1.3, ry: 1.6, rz: 1.2 },
      ],
      shadeFrostMane,
      'fur',
    );

    if (isBloodmoonAlpha) {
      // Towering jagged blood-frosted dorsal alpha spine hackles along upper back & shoulders
      for (const [hx, hy, hz, hr] of [[0, 81, -8, 2.2], [0, 77, -12, 2.0], [0, 71, -14, 1.8], [-15, 79, -4, 2.2], [15, 79, -4, 2.2]]) {
        fillSphere(point, hx, hy, hz, hr, paintManeBlood, 'fur');
      }
    } else if (isPackAlpha) {
      // Pack Alpha: tall silver-frost spine crest & twin curved bleached bone shoulder fang trophies
      for (const [hx, hy, hz, hr] of [[0, 81, -8, 2.2], [0, 76, -12, 2.0], [0, 70, -14, 1.8]]) {
        fillSphere(point, hx, hy, hz, hr, paintManeFrost, 'fur');
      }
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 14.5, 73.5, 4.5, 2.0],
            [s * 16.5, 77.0, 5.5, 1.5],
            [s * 18.0, 80.5, 6.5, 0.9],
          ],
          paintBonePlate,
          'fur',
        );
      }
    } else if (isFrostStalker) {
      // Frost Stalker: rime-frosted silver dorsal hackle ridges sweeping back over spine
      for (const [hx, hy, hz, hr] of [[-7, 79, -9, 2.0], [7, 79, -9, 2.0], [-10, 74, -13, 1.8], [10, 74, -13, 1.8]]) {
        fillSphere(point, hx, hy, hz, hr, paintManeFrost, 'fur');
      }
    } else if (isChainbreaker) {
      // Chainbreaker: heavy shattered silver-iron chest chain harness & curved broken shoulder manacles
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const cx = Math.round(-13 + t * 26);
        const cy = Math.round(73 - t * 21);
        fillBox(point, cx - 1, cy - 1, 11, cx + 1, cy + 1, 14, (x, y, z) => (i % 2 === 0 ? paintSilverShackle(x, y, z) : paintSilverDark(x, y, z)), 'fur');
      }
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 14.5, 74.0, -4.5, 1.8],
            [s * 18.5, 72.5, 0.0, 1.9],
            [s * 14.5, 71.0, 4.5, 1.8],
          ],
          paintSilverShackle,
          'fur',
        );
      }
    }
  });

  // 3. NECK_0: Thick ruffed wolf alpha neck with sculpted frost-silver dorsal nape hackles
  partMat('neck_0', 'torso', [0, 74, 2], [-11, 69, -11], [11, 85, 10], ({ rod }) => {
    rod(
      [
        [0, 72, 0, 8.2],
        [0, 76, 2, 7.4],
        [0, 80, 4, 6.4],
      ],
      shadeFrostMane,
      'fur',
    );
    // Sweeping sculpted frost-silver dorsal nape plume & flanking hackle locks (zero flat box fin)
    rod(
      [
        { x: 0, y: 82.5, z: -2.0, rx: 3.0, ry: 2.2, rz: 2.6 },
        { x: 0, y: 77.5, z: -6.2, rx: 3.6, ry: 2.8, rz: 3.0 },
        { x: 0, y: 71.5, z: -8.0, rx: 3.8, ry: 2.6, rz: 2.6 },
      ],
      shadeFrostMane,
      'fur',
    );
    for (const s of [-1, 1]) {
      rod(
        [
          { x: s * 3.4, y: 79.0, z: -2.2, rx: 2.2, ry: 2.0, rz: 2.2 },
          { x: s * 5.0, y: 72.5, z: -6.4, rx: 2.6, ry: 2.2, rz: 2.2 },
        ],
        shadeFrostMane,
        'fur',
      );
    }
  });

  // 4. HEAD: Ferocious wolf alpha skull, blazing amber-gold moon eyes, wet black nose & upper fangs
  partMat('head', 'neck_0', [0, 80, 3], [-12, 71, -6], [12, 93, 24], ({ point, clear, loft, rod }) => {
    // Transverse cheek/jowl housing rod BEFORE oralSculpt loft to seal rear throat cavity
    rod([[-5.6, 76.5, 5.0, 4.6], [5.6, 76.5, 5.0, 4.6]], (x, y, z) => shadeWolfFur(x, y, z, 0), 'fur');
    plugHead.draw(loft, (x, y, z) => shadeWolfFur(x, y, z, 0));
    loft(HEAD_PROFILE, -5, 22, (x, y, z, v, u, depth) => {
      if (z >= 5) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (oral === mouth.meta.throat || oral === PAL.palate || oral === PAL.gum) return oral;
      }
      // Broad black wet wolf nose tip
      if (z >= 21 && Math.abs(x) <= 2 && y >= 76 && y <= 78) return PAL.noseWet;
      // Shaggy frost-silver cheek ruffs
      if (z <= 5 && Math.abs(u) > 0.65) return shadeFrostMane(x, y, z);
      return shadeWolfFur(x, y, z, v);
    });

    // Upper carnivore fangs via oralSculpt
    const fangPoint = (x, y, z, c) => point(x, y, z, c, 'fur');
    mouth.dentition({ point: fangPoint }, true);
    for (const s of [-1, 1]) {
      point(s * 3, 75, 19, PAL.fangIvory, 'fur');
      point(s * 3, 74, 19, PAL.fangIvory, 'fur');
      point(s * 4, 75, 16, PAL.fangIvory, 'fur');
    }

    // Option B in-place recessed alpha-wolf sockets: clear old region, dark backing, 2-tall brow shutter & recessed moon-gold cornea
    for (const s of [-1, 1]) {
      const x0 = s * 5 - 1;
      const x1 = s * 5 + 1;
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 80; y <= 85; y += 1) {
          for (let z = 10; z <= 14; z += 1) clear(x, y, z);
        }
      }
      // Solid dark orbital backing wall (z = 10)
      fillBox(point, x0, 80, 10, x1, 84, 10, (x, y, z) => [paintFurCharcoal(x, y, z), 'fur']);
      // Recessed moon-gold (or blazing bloodmoon crimson / frost-cyan) cornea with dark vertical slit pupil
      fillBox(point, x0, 81, 11, x1, 83, 13, (x, y, z) => {
        if (z === 13 && x === s * 5 && (y === 81 || y === 82)) return [PAL.noseWet, 'eye_cornea'];
        if (z === 13 && x === s * 5 && y === 83) return [isBloodmoonAlpha ? 0xff949a : isFrostStalker ? 0xe0f8ff : PAL.eyeMoonBright, 'eye_cornea'];
        return [isBloodmoonAlpha ? 0xff2838 : isFrostStalker ? 0x6ce8ff : PAL.eyeMoonGold, 'eye_cornea'];
      });
      // Lower eyelid rim (y = 80) & 2-voxel overhanging alpha brow shutter (y = 84..85, z = 11..14)
      fillBox(point, x0, 80, 11, x1, 80, 13, (x, y, z) => [paintFurDarkSlate(x, y, z), 'eyelid_skin']);
      fillBox(point, x0, 84, 11, x1, 85, 14, (x, y, z) => [paintFurCharcoal(x, y, z), 'eyelid_skin']);
    }
  });

  // 5. JAW: Articulated fanged wolf lower jaw via oralSculpt
  partMat('jaw', 'head', [0, 76, 5], [-7, 69, 4], [7, 79, 23], ({ point, loft }) => {
    loft(HEAD_PROFILE, 5, 22, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      return col;
    });
    const fangPoint = (x, y, z, c) => point(x, y, z, c, 'fur');
    mouth.dentition({ point: fangPoint }, false);
    for (const s of [-1, 1]) {
      point(s * 3, 75, 18, PAL.fangIvory, 'fur');
      point(s * 3, 76, 18, PAL.fangIvory, 'fur');
    }
  });

  // 6 & 7. EAR_L / EAR_R: Tall pointed alert alpha wolf ears (strictly L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -12 : 3;
    const hiX = s < 0 ? -3 : 12;
    partMat(`ear_${side}`, 'head', [s * 5.2, 85, 2], [loX, 84, -2], [hiX, 97, 6], ({ point }) => {
      for (let h = 0; h <= 11; h++) {
        const t = h / 11;
        const cx = s * (5.2 + t * 4.2);
        const cy = 85 + h;
        const cz = 2.0 - t * 1.4;
        const halfW = Math.max(1.0, (1 - t * 0.72) * 2.2);
        for (let dx = -Math.round(halfW); dx <= Math.round(halfW); dx++) {
          for (let dz = -1; dz <= 1; dz++) {
            const x = Math.round(cx + dx);
            const z = Math.round(cz + dz);
            const isInner = dz === 1 && Math.abs(dx) < halfW * 0.5 && h < 8;
            const col = isInner
              ? PAL.earInner
              : h >= 8
                ? paintFurCharcoal(x, cy, z)
                : shadeWolfFur(x, cy, z, 0.2);
            point(x, cy, z, col, 'fur');
          }
        }
      }
    });
  }

  // 8, 9, 10. TAIL_0 -> TAIL_1 -> TAIL_2: Thick massive 3-segment silver-charcoal alpha wolf tail
  partMat('tail_0', 'pelvis', [0, 41, -10], [-6, 32, -21], [6, 46, -8], ({ rod }) => {
    rod(
      [
        [0, 41, -10, 3.6],
        [0, 38, -15, 4.0],
        [0, 35, -19, 3.8],
      ],
      shadeWolfFur
    );
  });

  partMat('tail_1', 'tail_0', [0, 35, -19], [-6, 25, -29], [6, 39, -17], ({ rod }) => {
    rod(
      [
        [0, 35, -19, 3.8],
        [0, 31, -23.5, 4.2],
        [0, 28, -27, 3.8],
      ],
      shadeFrostMane
    );
  });

  partMat('tail_2', 'tail_1', [0, 28, -27], [-5, 20, -35], [5, 31, -25], ({ rod }) => {
    rod(
      [
        [0, 28, -27, 3.6],
        [0, 25, -30.5, 3.0],
        [0, 23, -33.5, 1.8],
      ],
      (x, y, z) => (z <= -31 ? paintFurCharcoal(x, y, z) : shadeFrostMane(x, y, z))
    );
  });

  // 11..14. LONG MUSCULAR ARMS WITH SHATTERED SILVER SHACKLES & BONE-PLATED CLAW GAUNTLETS (L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 18;

    partMat(
      `arm_${side}_upper`,
      'torso',
      [shX, 70, 1],
      [Math.min(shX - 7, shX + s * 5), 46, -8],
      [Math.max(shX + 7, shX + s * 5), 76, 9],
      ({ rod }) => {
        rod(
          [
            [shX, 70, 1, 5.2],
            [shX + s * 2, 59, 1, 4.5],
            [shX + s * 3, 49, 2, 4.0],
          ],
          (x, y, z) => (y >= 64 ? shadeFrostMane(x, y, z) : shadeWolfFur(x, y, z, 0.1))
        );
      }
    );

    const elX = shX + s * 3;
    partMat(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elX, 49, 2],
      [elX - 9, 20, -7],
      [elX + 9, 52, 14],
      ({ point, rod }) => {
        rod(
          [
            [elX, 49, 2, 4.1],
            [elX + s * 1, 40, 4.5, 4.2],
            [elX + s * 1, 31, 7.0, 3.8],
          ],
          (x, y, z) => shadeWolfFur(x, y, z, -0.1)
        );

        // SHATTERED SILVER-IRON SHACKLE ARMBAND (`forged_metal`) + DANGLING BROKEN CHAIN LINKS
        fillBox(point, elX + s * 1 - 5, 36, 1, elX + s * 1 + 5, 40, 11, (x, y, z) => {
          const r = Math.hypot((x - (elX + s * 1)) / 4.8, (z - 5.5) / 4.8);
          if (r < 0.8 || r > 1.1) return null;
          return [y === 38 ? paintSilverShackle(x, y, z) : paintSilverDark(x, y, z), 'forged_metal'];
        });
        // Dangling broken silver chain links hanging off outer shackle lug
        for (let k = 0; k < 3; k++) {
          const cy = 34 - k * 3;
          fillBox(point, elX + s * 5, cy - 1, 4, elX + s * 7, cy + 1, 6, (x, y, z) => {
            if (x === elX + s * 6 && y === cy) return null;
            return [paintSilverShackle(x, y, z), 'forged_metal'];
          });
        }

        // BONE-PLATED CLAW GAUNTLET & LONG RAZOR-SHARP RENDING CLAWS
        fillSphere(point, elX + s * 1, 29, 8.0, 3.8, (x, y, z) => shadeWolfFur(x, y, z, -0.2), 'fur');
        fillBox(point, elX + s * 1 - 3, 29, 9, elX + s * 1 + 3, 33, 11, (x, y, z) => {
          if (Math.abs(x - (elX + s * 1)) === 3 && y === 33) return null;
          return z === 11 ? paintBonePlate(x, y, z) : paintBoneShade(x, y, z);
        }, 'fur');
        // Three long curved ivory-and-steel rending claws (strictly face-adjacent 6-connected)
        for (const dx of [-2, 0, 2]) {
          let prevZ = 9;
          for (let i = 0; i <= 4; i++) {
            const cx = elX + s * 1 + dx;
            const cy = 27 - i;
            const cz = 9 + Math.round(i * 0.7);
            const col = i >= 3 ? PAL.clawTip : PAL.clawIvory;
            if (i > 0 && cz !== prevZ) {
              point(cx, cy, prevZ, col, 'fur');
            }
            point(cx, cy, cz, col, 'fur');
            prevZ = cz;
          }
        }
      }
    );
  }

  // 15..20. DIGITIGRADE LUPINE HIND LEGS & WIDE CLAWED WOLF PAWS STRICTLY FLUSH AT Y = 0 (L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 8;

    partMat(`leg_${side}_upper`, 'pelvis', [hipX, 38, 0], [hipX - 6, 19, -8], [hipX + 6, 43, 9], ({ rod }) => {
      rod(
        [
          [hipX, 38, 0, 5.2],
          [hipX, 30, 2.5, 4.6],
          [hipX, 22, 1, 3.8],
        ],
        (x, y, z) => shadeWolfFur(x, y, z, 0)
      );
    });

    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 22, 1], [hipX - 6, 4, -8], [hipX + 6, 25, 7], ({ rod }) => {
      rod(
        [
          [hipX, 22, 1, 3.8],
          [hipX, 13, -1, 3.4],
          [hipX, 5, 1, 3.3],
        ],
        (x, y, z) => (y <= 9 ? paintManeSilver(x, y, z) : shadeWolfFur(x, y, z, -0.1))
      );
    });

    // Wide clawed wolf paw strictly flush at y = 0..2 (survives LOD1 step=2)
    partMat(`leg_${side}_foot`, `leg_${side}_lower`, [hipX, 5, 1], [hipX - 5, 0, -4], [hipX + 5, 7, 10], ({ point, rod }) => {
      rod(
        [
          [hipX, 5, 1, 3.2],
          [hipX, 3.0, 2.2, 3.4],
        ],
        (x, y, z) => paintManeSilver(x, y, z)
      );
      fillBox(point, hipX - 4, 0, -2, hipX + 4, 2, 6, (x, y, z) => {
        if (Math.abs(x - hipX) === 4 && (z === -2 || z === 6)) return null;
        return y === 0 ? PAL.padDark : shadeWolfFur(x, y, z, -0.1);
      }, 'fur');
      // Three forward-jutting wolf claws flush at y = 0..1
      for (const tx of [-3, 0, 3]) {
        fillBox(point, hipX + tx - 1, 0, 6, hipX + tx + 1, 1, 9, (x, y, z) => {
          if (Math.abs(x - (hipX + tx)) === 1 && z === 9) return null;
          return z >= 8 ? PAL.clawTip : PAL.clawIvory;
        }, 'fur');
      }
    });
  }

  const handle = rigHandle.complete();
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

function _w7b_orig_buildVisual(ctx = {}) {
  return buildWerewolfEliteRig(ASSET_ID, ctx);
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildWerewolfEliteRig(ASSET_ID, id);
  }
  return buildWerewolfEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.52, y: 0, z: -0.74 }),
  max: Object.freeze({ x: 0.52, y: 2.04, z: 0.52 }),
});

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

const CREATURE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '满月霜鬃狼王',
  nameEn: 'Full-Moon Frostmane Werewolf Alpha',
  lore: '满月之夜统率深林雪隘狼群的魁梧霜鬃狼王，厚重银黑狼鬃披肩覆满宽阔胸背，旧日锁银镣铐崩断悬于双臂，琥珀金月瞳炽亮，锋利骨甲爪套与粗壮巨尾尽显凶悍。',
  tags: ['creature', 'fauna', 'werewolf', 'elite', 'biped', 'alpha', 'snow_pass'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 8,
    maxHp: 106,
    ac: 16,
    speed: 11.0,
    abilities: { STR: 20, DEX: 17, CON: 18, INT: 11, WIS: 14, CHA: 13 },
    actions: ['attack_pounce', 'attack_bite', 'roar'],
    xpReward: 490,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildWerewolfEliteRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '满月霜鬃狼王',
  nameEn: 'Full-Moon Frostmane Werewolf Alpha',
  lore: '满月之夜统率深林雪隘狼群的魁梧霜鬃狼王，厚重银黑狼鬃披肩覆满宽阔胸背，旧日锁银镣铐崩断悬于双臂，琥珀金月瞳炽亮，锋利骨甲爪套与粗壮巨尾尽显凶悍。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  rigCategory: 'biped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE,
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 20,
    maxVertices: 8000,
    declaredVertices: 7600,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['fur', 'forged_metal', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  tags: Object.freeze(['creature', 'fauna', 'werewolf', 'elite', 'biped', 'deep_forest', 'hills', 'snow_pass', 'grove']),
  eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.9, nightGlow: 0.52, moodTint: 'lunar_gold' }),
  intelligenceTier: 'Medium',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.9, nightGlow: 0.52, moodTint: 'lunar_gold' }),
    intelligenceTier: 'Medium',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'werewolf',
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_pounce', 'roar']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: CREATURE_ARCHETYPE_INSTANCE,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
