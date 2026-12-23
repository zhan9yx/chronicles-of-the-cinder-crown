/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_dryad_elite.js
 * Session 5 Phase 4 (Wave P4F04 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_dryad_elite` (pack_fauna_creature_families_expansion).
 *
 * Mother-Tree Sanctum Dryad Elite (母树圣守树精灵):
 * - High-ranking guardian dryad (`deep_forest` / `grove` / `river`) sculpted
 *   with `VoxelV3RigKernel`, `AnatomyLoft`, and `JointConstraints`: lush
 *   blooming branch-antler crown adorned with wild blossoms and emerald
 *   foliage, thorny briar-rose heartwood shoulder pauldrons, cascading
 *   3-segment luminous spirit-dew vine veil (`tail_0` -> `tail_1` -> `tail_2`),
 *   layered petal-and-leaf long gown, glowing fluorescent emerald-green
 *   heartwood core insignia on the sternum, pointed sylvan ears (`ear_L`,
 *   `ear_R`), and luminous emerald eyes.
 * - Graceful living-bark bipedal limbs (`arm_{L,R}_{upper,lower}`,
 *   `leg_{L,R}_{upper,lower}`, `foot_{L,R}`) with strict `L = -X, R = +X`
 *   mirroring, root-woven feet resting strictly flush at y = 0, detachable
 *   gear sockets (`hand.R`, `hand.L`, `back.high`, `head`), and `motionFit`
 *   (`preset: 'humanoid'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "botanical_treant_mandrake",
  archetype: "agile_biped",
  intelligenceTier: "High",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#463826",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.5,
      eyeGlowHex: "#9ee85c",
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
        -0.06,
        0.14,
        0.14
      ],
      "max": [
        -0.02,
        0.16,
        0.16
      ]
    },
    "center": [
      -0.04,
      0.15,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#4ad68c",
    "eyelidHex": "#4a6642",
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
        0.14,
        0.14
      ],
      "max": [
        0.08,
        0.16,
        0.16
      ]
    },
    "center": [
      0.06,
      0.15,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#4ad68c",
    "eyelidHex": "#4a6642",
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


export const ASSET_ID = 'cfam_dryad_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['elite', 'sanctum_keeper', 'elder_dryad']);
const FORMS = Object.freeze(['base', 'blossom_antlers']);
const COATS = Object.freeze([null, 'autumn_amber', 'river_moss']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'dryad',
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
        familyId: 'dryad',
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
  familyId: 'dryad',
  speciesId: 'dryad',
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
  id: 'dryad',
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
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.52,
  sway: 0.052,
  lateral: 0.02,
  counter: 0.082,
  tailLag: 0.64,
  crestLag: 0.2,
  breathHz: 0.36,
  breath: 0.009,
  curiosity: 0.2,
  windup: 0.44,
  strike: 0.19,
  recovery: 0.48,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  emergentActions: Object.freeze(['doze', 'groom']),
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.25, moodTint: 'emerald_dew' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Root-woven dryad foot pivot sits at y = 6 voxels (0.12m); sole rests strictly flush at y = 0.
// Head pivot sits at [0, 91, 3]; dryad face front sits at [0, 95, 12] -> local [0, 4, 9] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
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
      at: Object.freeze([0, 4 * VOXEL_SIZE, 9 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.25,
  moodTint: 'emerald_dew',
});

export const INTELLIGENCE_TIER = 'High';

export const EMERGENT_PRIMITIVES = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

// Paint shaders (ALWAYS invoked immediately with (x, y, z) to produce integer hex colors)
const heartwoodDarkPaint = paint('timber', 0x4a3121);
const heartwoodWarmPaint = paint('timber', 0x6b472f);
const birchSkinPaint = paint('plaster', 0xc9d6be);
const birchShadePaint = paint('plaster', 0xa7ba9c);
const leafDeepPaint = paint('silk', 0x14532d);
const leafEmeraldPaint = paint('silk', 0x15803d);
const leafBrightPaint = paint('silk', 0x22c55e);
const autumnLeafPaint = paint('silk', 0xd97706);
const riverMossPaint = paint('silk', 0x0f766e);
const rosePetalPaint = paint('silk', 0xe11d48);
const roseBlushPaint = paint('silk', 0xf472b6);

const PAL = Object.freeze({
  // Fluorescent emerald heartwood core & spirit-dew vine luminescence
  coreGlow: 0x6ee7b7,
  coreBright: 0x34f5a5,
  coreEmerald: 0x10b981,
  dewAqua: 0x5eead4,
  dewPale: 0xd1fae5,
  // Blossoming rose petals, golden stamens & dark briar thorns
  blossomPink: 0xfbcfe8,
  blossomGold: 0xfef08a,
  thornDark: 0x2e1c14,
  // Luminous sylvan eyes & leafy hair highlights
  eyeGlow: 0x4ade80,
  eyeCore: 0xecfdf5,
  lipRose: 0xbe4b62,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'dryad', rank, specialty: null, form, regional };
}

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function makeSylvanShaders(look) {
  const isAutumn = look.regional === 'autumn_amber';
  const isRiver = look.regional === 'river_moss';

  const shadeLeaf = (x, y, z) => {
    const n = hash3(x, y, z);
    if (isAutumn) return n > 0.5 ? autumnLeafPaint(x, y, z) : roseBlushPaint(x, y, z);
    if (isRiver) return n > 0.5 ? riverMossPaint(x, y, z) : leafEmeraldPaint(x, y, z);
    return n > 0.55 ? leafBrightPaint(x, y, z) : n > 0.25 ? leafEmeraldPaint(x, y, z) : leafDeepPaint(x, y, z);
  };

  const shadeBarkBody = (x, y, z, ny = 0, nx = 0) => {
    const n = hash3(x, y, z);
    // Glowing emerald heartwood filigree veins tracing the ribcage
    if (z >= 4 && Math.abs(x) <= 7 && y >= 55 && y <= 82) {
      if (Math.abs(Math.abs(x) - Math.round(Math.abs(y - 69) * 0.45)) === 0) {
        return PAL.coreBright;
      }
    }
    // Layered leaf bodice wrapping torso sides
    if (Math.abs(nx) > 0.55 && y >= 54 && y <= 80) {
      return shadeLeaf(x, y, z);
    }
    if (ny > 0.5) return heartwoodWarmPaint(x, y, z);
    return n > 0.5 ? birchSkinPaint(x, y, z) : birchShadePaint(x, y, z);
  };

  const shadeSkin = (x, y, z) => {
    const n = hash3(x, y, z);
    return n > 0.5 ? birchSkinPaint(x, y, z) : birchShadePaint(x, y, z);
  };

  const shadeVeil = (x, y, z, ny = 0) => {
    const n = hash3(x, y, z);
    // Cascading glowing spirit-dew droplets along vine veil strands
    if ((Math.abs(x) % 4 === 0) && (Math.abs(y) % 5 === 0)) {
      return n > 0.5 ? PAL.dewPale : PAL.dewAqua;
    }
    if (y <= 13 && y >= 9) {
      return (x + y) % 2 === 0 ? PAL.coreGlow : PAL.dewAqua;
    }
    if (ny > 0.35 && (x + y) % 7 === 0) {
      return roseBlushPaint(x, y, z);
    }
    return shadeLeaf(x, y, z);
  };

  return { shadeLeaf, shadeBarkBody, shadeSkin, shadeVeil };
}

// Graceful slender sylvan neck (z = -4..7)
const NECK_PROFILE = axialProfile([
  [-4, 83.0, 4.6, 4.6],
  [0, 86.0, 4.2, 4.2],
  [3, 89.5, 4.0, 4.0],
  [7, 92.5, 3.8, 3.8],
]);

// Cascading 3-segment luminous spirit-dew vine veil (`tail_0` -> `tail_1` -> `tail_2`)
const VEIL_PROFILE = axialProfile([
  [-24, 9.0, 14.0, 2.2],
  [-20, 20.0, 13.0, 2.2],
  [-16, 32.0, 11.8, 2.4],
  [-12, 44.0, 10.6, 2.6],
  [-8, 52.0, 9.8, 2.8],
  [-4, 54.0, 9.2, 3.0],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.16, 0.2], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.22 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.24, 0.36], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.32 }),
    head: jointLimits('head', false, { rx: [-0.24, 0.36], ry: [-0.4, 0.4], rz: [-0.18, 0.18], bend: 0.34 }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.18, 0.18], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.18, 0.18], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    // Flowing luminous spirit-dew vine veil
    tail_0: jointLimits('tail_0', false, { rx: [-0.16, 0.14], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.22 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.16, 0.14], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.26 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.18, 0.14], ry: [-0.3, 0.3], rz: [-0.14, 0.14], bend: 0.3 }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.66, 0.66], ry: [-0.32, 0.32], rz: [-0.28, 0.28], bend: 0.5 }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.7, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.48 }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.66, 0.66], ry: [-0.32, 0.32], rz: [-0.28, 0.28], bend: 0.5 }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.7, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.48 }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.56, 0.6], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.46 }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.7], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.46 }),
    foot_L: jointLimits('foot_L', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.34 }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.56, 0.6], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.46 }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.7], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.46 }),
    foot_R: jointLimits('foot_R', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.34 }),
  };
}

function drawBlossomCluster(draw, cx, cy, cz, isRose = true) {
  const petalCol = isRose ? roseBlushPaint(cx, cy, cz) : PAL.blossomPink;
  const centerCol = isRose ? rosePetalPaint(cx, cy, cz) : PAL.blossomGold;
  draw.point(cx, cy, cz, centerCol);
  draw.point(cx + 1, cy, cz, petalCol);
  draw.point(cx - 1, cy, cz, petalCol);
  draw.point(cx, cy + 1, cz, petalCol);
  draw.point(cx, cy, cz + 1, petalCol);
}

function buildDryadEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const look = normalizeLook(ctx.look);
  const rigCtx = { ...ctx, lodLevel };
  const { shadeLeaf, shadeBarkBody, shadeSkin, shadeVeil } = makeSylvanShaders(look);
  const extraBlossoms = look.form === 'blossom_antlers' || look.rank === 'elder_dryad';

  const neck0Plug = loftSocketPlug(NECK_PROFILE, 0, -1, 0.32, 3);
  const tail0Plug = loftSocketPlug(VEIL_PROFILE, -9, 1, 0.34, 2);
  const tail1Plug = loftSocketPlug(VEIL_PROFILE, -15, 1, 0.36, 2);
  const tail2Plug = loftSocketPlug(VEIL_PROFILE, -20, 1, 0.38, 2);

  const model = rig(id, VOXEL_SIZE, 'biped', rigCtx, {
    limits: buildJointLimits(),
    motionFit,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const part = sculptor(model);
  const partMat = (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
      const rod = (nodes, color) =>
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, stepsPerSeg: 44 },
        );
      draw({ point, rod });
    });
  };

  // 1. PELVIS (woven heartwood vine sash & layered blooming petal-and-leaf long gown, y = 26..54)
  part('pelvis', 'root', [0, 46, 0], [-15, 25, -12], [15, 56, 12], (draw) => {
    for (let y = 40; y <= 54; y++) {
      const t = (y - 40) / 14;
      const rx = 10.4 + 1.6 * Math.sin(t * Math.PI);
      const rz = 8.0 + 1.4 * Math.sin(t * Math.PI);
      for (let x = -12; x <= 12; x++) {
        for (let z = -10; z <= 10; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d <= 1.0) {
            const isSash = y >= 50 && y <= 53 && d > 0.7;
            const col = isSash
              ? Math.abs(x) <= 2 && z > 5
                ? PAL.coreBright
                : heartwoodDarkPaint(x, y, z)
              : shadeLeaf(x, y, z);
            draw.point(x, y, z, col);
          }
        }
      }
    }
    // Layered petal-and-leaf skirt fronds flaring gracefully down around the thighs (y = 26..44)
    for (let y = 26; y <= 44; y++) {
      const flare = (44 - y) * 0.18;
      const isPetalTier = y >= 37 && y <= 42;
      for (const s of [-1, 1]) {
        for (let z = -7; z <= 6; z++) {
          const xOuter = s * Math.round(10 + flare);
          const isDewEdge = y <= 27 || (z === 6 && y % 4 === 0);
          const col = isDewEdge
            ? PAL.dewAqua
            : isPetalTier && (z + y) % 3 === 0
              ? roseBlushPaint(xOuter, y, z)
              : shadeLeaf(xOuter, y, z);
          draw.point(xOuter, y, z, col);
          draw.point(xOuter - s, y, z, leafDeepPaint(xOuter - s, y, z));
        }
      }
      // Front cascading emerald-and-blossom leaf apron (x = -4..4)
      for (let x = -4; x <= 4; x++) {
        const isEdge = Math.abs(x) === 4 || y === 26;
        const isVein = x === 0 && y % 2 === 0;
        draw.point(
          x,
          y,
          8,
          isVein ? PAL.coreBright : isEdge ? PAL.dewAqua : isPetalTier ? roseBlushPaint(x, y, 8) : shadeLeaf(x, y, 8),
        );
      }
    }
  });

  // 2. TORSO (living-bark sylvan torso, fluorescent emerald heartwood core rune & briar-vine collar, y = 52..88)
  part('torso', 'pelvis', [0, 54, 0], [-17, 50, -14], [17, 90, 13], (draw) => {
    for (let y = 52; y <= 85; y++) {
      const t = (y - 52) / 33;
      const rx = 9.8 + 5.2 * Math.pow(t, 0.72) * (1 - 0.14 * Math.max(0, t - 0.82) * 5);
      const rz = 7.8 + 2.4 * Math.sin(t * Math.PI * 0.85);
      for (let x = -15; x <= 15; x++) {
        for (let z = -10; z <= 10; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d <= 1.0) {
            const ny = (y - 68) / 17;
            const nx = x / Math.max(1, rx);
            draw.point(x, y, z, shadeBarkBody(x, y, z, ny, nx));
          }
        }
      }
    }
    // Fluorescent emerald-green heartwood core insignia set in twisted dark bark at the sternum (y = 70..79)
    for (let x = -3; x <= 3; x++) {
      for (let y = 70; y <= 79; y++) {
        const md = Math.abs(x) + Math.abs(y - 74.5) * 0.85;
        if (md <= 3.6) {
          const isBarkFrame = md >= 2.6;
          const isCenter = Math.abs(x) <= 1 && y >= 73 && y <= 76;
          const col = isBarkFrame ? heartwoodDarkPaint(x, y, 10) : isCenter ? PAL.coreGlow : PAL.coreBright;
          draw.point(x, y, 10, col);
          if (!isBarkFrame) draw.point(x, y, 11, isCenter ? PAL.dewPale : PAL.coreEmerald);
        }
      }
    }
    // Twisted living-heartwood & blooming rose vine collar arching behind the shoulders (y = 82..89)
    for (let x = -12; x <= 12; x++) {
      const yArch = Math.round(85 + 3.0 * Math.cos((x / 12) * Math.PI * 0.5));
      draw.point(x, yArch, -8, heartwoodWarmPaint(x, yArch, -8));
      draw.point(x, yArch + 1, -9, shadeLeaf(x, yArch + 1, -9));
      if (Math.abs(x) === 5 || Math.abs(x) === 10) {
        drawBlossomCluster(draw, x, yArch + 1, -8, true);
      }
    }
  });

  // 3. NECK_0 (graceful slender dryad neck entwined with emerald vine tendrils, z = 0..6)
  part('neck_0', 'torso', [0, 85, 1], [-7, 80, neck0Plug.from - 2], [7, 96, 9], (draw) => {
    neck0Plug.draw(draw.loft, () => leafDeepPaint(0, 85, 1));
    draw.loft(NECK_PROFILE, 0, 6, shadeSkin);
  });

  // 4. HEAD (serene woodland dryad visage, luminous emerald eyes, leafy hair & towering blooming branch-antler crown)
  partMat('head', 'neck_0', [0, 91, 3], [-22, 88, -12], [22, 125, 18], (draw) => {
    // Graceful dryad head sculpted in birch-pale skin & lush living leaf tresses (y = 89..106, z = -4..11)
    for (let y = 89; y <= 106; y++) {
      const ty = (y - 89) / 17;
      const rx = (5.2 + 1.8 * Math.sin(ty * Math.PI)) * (y < 93 ? 0.78 + (y - 89) * 0.06 : 1.0);
      const rz = 6.0 + 1.2 * Math.sin(ty * Math.PI);
      for (let x = -8; x <= 8; x++) {
        for (let z = -5; z <= 11; z++) {
          const dz = z - 3.2;
          const d = (x * x) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d <= 1.0) {
            const isLeafHair = y >= 102 || z <= 2 || (y >= 98 && Math.abs(x) >= 5 && z <= 6);
            draw.point(x, y, z, isLeafHair ? shadeLeaf(x, y, z) : shadeSkin(x, y, z));
          }
        }
      }
    }
    // Flowing living-leaf tresses cascading down the back of the head
    draw.rod(
      [
        [0, 102.0, -3.0, 5.2],
        [0, 96.0, -5.0, 4.8],
        [0, 90.0, -5.8, 3.8],
      ],
      shadeLeaf,
    );
    // Serene facial features: luminous emerald eyes, delicate nose & rose-tinted lips
    draw.point(0, 96, 11, birchSkinPaint(0, 96, 11));
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 93, 10, PAL.lipRose);
    }
    for (const s of [-1, 1]) {
      // Option B recessed luminous emerald cornea (z = 10) beneath overhanging leaf brow/rim ('eyelid_skin', z = 10..11)
      for (const ez of [10, 11]) {
        draw.point(s * 2, 99, ez, leafDeepPaint(s * 2, 99, ez), 'eyelid_skin');
        draw.point(s * 3, 99, ez, leafDeepPaint(s * 3, 99, ez), 'eyelid_skin');
        draw.point(s * 4, 99, ez, leafDeepPaint(s * 4, 99, ez), 'eyelid_skin');
        draw.point(s * 4, 98, ez, birchShadePaint(s * 4, 98, ez), 'eyelid_skin');
        draw.point(s * 2, 97, ez, birchShadePaint(s * 2, 97, ez), 'eyelid_skin');
        draw.point(s * 3, 97, ez, birchShadePaint(s * 3, 97, ez), 'eyelid_skin');
      }
      draw.point(s * 3, 98, 10, PAL.eyeCore, 'eye_cornea');
      draw.point(s * 2, 98, 10, PAL.coreEmerald, 'eye_cornea');
    }

    // Lush blooming branch-antler crown soaring above the dryad's brow (y = 104..123, x = -20..+20)
    for (const s of [-1, 1]) {
      // Sweeping main gnarled heartwood antler bough
      draw.rod(
        [
          [s * 3.5, 104.5, 5.0, 1.8],
          [s * 8.5, 109.5, 4.0, 1.5],
          [s * 14.5, 115.5, 1.5, 1.2],
          [s * 18.5, 121.5, -1.5, 0.9],
        ],
        (x, y, z) => (y > 118 ? heartwoodWarmPaint(x, y, z) : heartwoodDarkPaint(x, y, z)),
      );
      // Forward flowering branch tine
      draw.rod(
        [
          [s * 7.5, 108.5, 4.5, 1.2],
          [s * 10.5, 113.5, 9.0, 0.95],
          [s * 11.5, 118.0, 11.5, 0.75],
        ],
        (x, y, z) => heartwoodWarmPaint(x, y, z),
      );
      // Tall upright inner crown branch
      draw.rod(
        [
          [s * 12.5, 113.5, 2.5, 1.1],
          [s * 14.0, 120.5, 4.5, 0.85],
        ],
        (x, y, z) => heartwoodWarmPaint(x, y, z),
      );
      // Blooming wild roses, pale blossoms, emerald leaf buds & glowing dew pearls on the antler branches
      drawBlossomCluster(draw, s * 9, 111, 5, true);
      drawBlossomCluster(draw, s * 15, 117, 2, false);
      drawBlossomCluster(draw, s * 11, 118, 12, true);
      drawBlossomCluster(draw, s * 19, 122, -1, false);
      if (extraBlossoms) {
        drawBlossomCluster(draw, s * 14, 121, 5, true);
      }
      draw.point(s * 14, 115, 3, PAL.dewAqua);
      draw.point(s * 18, 120, 0, PAL.coreBright);
    }
    // Central blooming brow wreath with glowing emerald seed-gem
    drawBlossomCluster(draw, 0, 106, 9, true);
    draw.point(0, 105, 10, PAL.coreBright);
  });

  // 5-6. LONG POINTED LEAF-SHAPED SYLVAN EARS (`ear_L`, `ear_R`)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -14 : 5;
    const xHi = s < 0 ? -5 : 14;
    part(`ear_${side}`, 'head', [s * 6, 98, 3], [xLo, 95, -2], [xHi, 104, 6], (draw) => {
      draw.rod(
        [
          [s * 6.0, 98.0, 3.0, 1.4],
          [s * 9.5, 99.8, 1.0, 1.1],
          [s * 12.6, 101.6, -1.0, 0.7],
        ],
        (x, y, z) => (Math.abs(x) >= 11 ? leafBrightPaint(x, y, z) : shadeSkin(x, y, z)),
      );
    });
  }

  // 7-9. CASCADING LUMINOUS SPIRIT-DEW VINE VEIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 50, -9], [-14, 34, -17], [14, 57, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => leafDeepPaint(0, 50, -9));
    draw.loft(VEIL_PROFILE, -15, -9, shadeVeil);
  });

  part('tail_1', 'tail_0', [0, 34, -15], [-15, 19, -22], [15, 39, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => leafDeepPaint(0, 34, -15));
    draw.loft(VEIL_PROFILE, -20, -15, shadeVeil);
  });

  part('tail_2', 'tail_1', [0, 19, -20], [-16, 5, -26], [16, 24, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => leafDeepPaint(0, 19, -20));
    draw.loft(VEIL_PROFILE, -24, -20, shadeVeil);
  });

  // 10-19. PAIRED BRIAR-ROSE PAULDRON ARMS, VINE-WRAPPED LEGS & ROOT-WOVEN FEET FLUSH AT y = 0 (strict L = -X, R = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xArmLo = s < 0 ? -29 : 11;
    const xArmHi = s < 0 ? -11 : 29;

    // Slender living-bark upper arm topped with thorny briar-rose heartwood pauldron (y = 54..90)
    part(`arm_${side}_upper`, 'torso', [s * 15, 79, 1], [xArmLo, 52, -9], [xArmHi, 91, 10], (draw) => {
      draw.rod(
        [
          [s * 15, 79.0, 1.0, 4.4],
          [s * 18, 69.0, 1.5, 3.8],
          [s * 19, 59.0, 2.0, 3.4],
        ],
        shadeSkin,
      );
      // Sculpted thorny briar-rose heartwood shoulder guard
      draw.rod(
        [
          [s * 17, 81.5, 1.0, 5.6],
          [s * 22, 80.0, 1.0, 5.0],
        ],
        (x, y, z) => (y >= 84 ? shadeLeaf(x, y, z) : heartwoodDarkPaint(x, y, z)),
      );
      // Sharp briar thorn spire & blooming crimson-pink rose atop the pauldron
      draw.rod(
        [
          [s * 22.0, 82.5, 0.5, 1.3],
          [s * 26.5, 88.5, -1.5, 0.9],
        ],
        () => PAL.thornDark,
      );
      drawBlossomCluster(draw, s * 22, 83, 4, true);
    });

    // Lower sylvan forearm with spiraling emerald vine bracer & nimble hand (y = 36..63; hand.L / hand.R clear)
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 19, 59, 2], [xArmLo, 35, -6], [xArmHi, 64, 14], (draw) => {
      draw.rod(
        [
          [s * 19, 59.5, 2.0, 3.4],
          [s * 20, 50.5, 4.5, 3.2],
          [s * 20, 43.0, 7.0, 2.9],
        ],
        (x, y, z) => ((y + Math.round(z)) % 4 === 0 ? leafEmeraldPaint(x, y, z) : shadeSkin(x, y, z)),
      );
      // Nimble woodland sprite hand (socket center open for staff/bow)
      draw.rod(
        [
          [s * 20, 42.0, 7.5, 2.6],
          [s * 20, 39.0, 9.0, 2.3],
        ],
        shadeSkin,
      );
      for (const fz of [6, 8, 10]) {
        draw.rod(
          [
            [s * 20, 38.5, fz, 0.85],
            [s * 19, 36.2, fz + 1.3, 0.65],
          ],
          (x, y, z) => heartwoodDarkPaint(x, y, z),
        );
      }
    });

    // Legs (strict L = -X, R = +X)
    const xHip = s * 7;
    const xKnee = s * 8;
    const xFoot = s * 8;
    const xLegLo = Math.min(xHip, xFoot) - 6;
    const xLegHi = Math.max(xHip, xFoot) + 6;

    // Slender living-bark upper leg wrapped in climbing moss vines (y = 23..47)
    part(`leg_${side}_upper`, 'pelvis', [xHip, 44, 0], [xLegLo, 21, -8], [xLegHi, 49, 9], (draw) => {
      draw.rod(
        [
          [xHip, 45.0, 0.0, 4.6],
          [xKnee, 35.0, 1.0, 4.1],
          [xKnee, 25.0, 1.5, 3.6],
        ],
        (x, y, z) => ((y + Math.abs(x)) % 5 === 0 ? leafEmeraldPaint(x, y, z) : shadeSkin(x, y, z)),
      );
    });

    // Lower heartwood-wrapped shin with luminous dew-vine spiral (y = 5..27)
    part(`leg_${side}_lower`, `leg_${side}_upper`, [xKnee, 25, 1], [xLegLo, 4, -8], [xLegHi, 29, 9], (draw) => {
      draw.rod(
        [
          [xKnee, 26.0, 1.5, 3.6],
          [xFoot, 16.0, 0.0, 3.2],
          [xFoot, 6.5, 0.0, 3.0],
        ],
        (x, y, z) => (y % 6 === 0 ? PAL.coreBright : y % 3 === 0 ? leafDeepPaint(x, y, z) : heartwoodWarmPaint(x, y, z)),
      );
    });

    // Root-woven woodland dryad foot resting strictly flush at y = 0 (y = 0..7)
    part(`foot_${side}`, `leg_${side}_lower`, [xFoot, 6, 0], [xLegLo, 0, -7], [xLegHi, 9, 13], (draw) => {
      for (let y = 0; y <= 6; y++) {
        const rx = y <= 2 ? 3.8 : 3.2;
        const rz = y <= 2 ? 4.8 : 3.6;
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 6; dz++) {
            if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
              draw.point(xFoot + dx, y, dz, y === 0 ? heartwoodDarkPaint(xFoot + dx, y, dz) : heartwoodWarmPaint(xFoot + dx, y, dz));
            }
          }
        }
      }
      // Three delicate root-tendril toes flush at y = 0
      for (const [tdx, tdz] of [
        [-2.4, 8.5],
        [0.0, 10.0],
        [2.4, 8.5],
      ]) {
        draw.rod(
          [
            [xFoot + tdx * 0.5, 2.4, 4.0, 1.2],
            [xFoot + tdx, 0.6, tdz, 0.85],
          ],
          (x, y, z) => (z >= tdz - 1.5 ? leafEmeraldPaint(x, y, z) : heartwoodDarkPaint(x, y, z)),
        );
        draw.point(Math.round(xFoot + tdx), 0, Math.round(tdz), heartwoodDarkPaint(xFoot, 0, Math.round(tdz)));
      }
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
  const handle = buildDryadEliteRig(ASSET_ID, ctx);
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
  return buildDryadEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.58, y: 0, z: -0.56 }),
  max: Object.freeze({ x: 0.58, y: 2.48, z: 0.36 }),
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
  makeRigidSocket('hand.R', 'arm_R_lower', 0.02, -0.4, 0.14),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.02, -0.4, 0.14),
  makeRigidSocket('back.high', 'torso', 0, 0.44, -0.24),
  makeRigidSocket('head', 'head', 0, 0.36, 0.0),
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

const DRYAD_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '母树圣守树精灵',
  nameEn: 'Mother-Tree Sanctum Dryad Elite',
  lore: '守护深林古木、圣林溪谷与母树根脉的精英阶树精灵，冠顶繁茂花枝鹿角华冠，肩披荆棘蔷薇心木护肩，胸嵌荧光翠绿心核饰纹，垂坠发光灵露藤蔓披纱与层叠花叶长裙。',
  tags: ['creature', 'fauna', 'dryad', 'biped', 'elite', 'deep_forest', 'grove', 'river'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 10,
    maxHp: 124,
    ac: 16,
    speed: 9.8,
    abilities: { STR: 13, DEX: 17, CON: 16, INT: 15, WIS: 20, CHA: 18 },
    actions: ['special', 'attack_claw_r', 'roar'],
    xpReward: 680,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildDryadEliteRig(ASSET_ID, {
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.12, 0.14]),
      max: Object.freeze([-0.02, 0.18, 0.18]),
    }),
    center: Object.freeze([-0.04, 0.15, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0x4ad68c,
    eyelidHex: 0x4a6642,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.04, 0.12, 0.14]),
      max: Object.freeze([0.1, 0.18, 0.18]),
    }),
    center: Object.freeze([0.06, 0.15, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0x4ad68c,
    eyelidHex: 0x4a6642,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '母树圣守树精灵',
  nameEn: 'Mother-Tree Sanctum Dryad Elite',
  lore: '守护深林古木、圣林溪谷与母树根脉的精英阶树精灵，冠顶繁茂花枝鹿角华冠，肩披荆棘蔷薇心木护肩，胸嵌荧光翠绿心核饰纹，垂坠发光灵露藤蔓披纱与层叠花叶长裙。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'dryad', 'biped', 'elite', 'sanctum_keeper', 'deep_forest', 'grove', 'river']),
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
    declaredPrimitives: 144,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'heartwood_bark', 'sylvan_foliage']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'dryad',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'special']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit,
  polymorphicInstance: DRYAD_ELITE_ARCHETYPE,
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
