/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_antfolk_elite.js
 * Session 5 Phase 4 (Wave P4F02 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_antfolk_elite` (pack_fauna_creature_families_expansion).
 *
 * Antfolk Nestguard Elite (蚂人护巢重卫):
 * - Heavy subterranean/canyon/desert/mine soldier-ant defender sculpted with
 *   `VoxelV3RigKernel`, `AnatomyLoft`, and `JointConstraints` (direct voxel
 *   mandible sculpting): thick obsidian and
 *   burnished-copper spiked chitinous armor plates, high-crested soldier-ant
 *   head carapace with serrated voxel mandibles, multifaceted amber compound
 *   eyes, segmented elbowed antennae (`ear_L`, `ear_R`), glowing amber
 *   pheromone glands along the thorax and segmented gaster (`tail_0` ->
 *   `tail_1` -> `tail_2`), and dorsal carapace spines.
 * - Powerful armored bipedal insectoid limbs (`arm_{L,R}_{upper,lower}`,
 *   `leg_{L,R}_{upper,lower}`, `foot_{L,R}`) with strict `L = -X, R = +X`
 *   mirroring, 3-pronged chitinous feet resting strictly flush at y = 0,
 *   detachable gear sockets (`hand.R`, `hand.L`, `back.high`, `head`), and
 *   `motionFit` (`preset: 'humanoid'`).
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
  clade: "arachnid_insect",
  archetype: "agile_biped",
  intelligenceTier: "Medium",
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
      eyelidHex: "#3a241c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.3,
      eyeGlowHex: "#f0a830",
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
        -0.16,
        0.04,
        0.08
      ],
      "max": [
        -0.12,
        0.12,
        0.16
      ]
    },
    "center": [
      -0.14,
      0.08,
      0.12
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "Compound",
    "irisHex": "#d48b28",
    "eyelidHex": "#261410",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.12,
        0.04,
        0.08
      ],
      "max": [
        0.16,
        0.12,
        0.16
      ]
    },
    "center": [
      0.14,
      0.08,
      0.12
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "Compound",
    "irisHex": "#d48b28",
    "eyelidHex": "#261410",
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


export const ASSET_ID = 'cfam_antfolk_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['elite', 'nestguard', 'broodwarden']);
const FORMS = Object.freeze(['base', 'spiked_crest']);
const COATS = Object.freeze([null, 'canyon_ochre', 'mine_soot']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'antfolk',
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
        familyId: 'antfolk',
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
  familyId: 'antfolk',
  speciesId: 'antfolk',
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
  id: 'antfolk',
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
  strideHz: 1.5,
  sway: 0.052,
  lateral: 0.02,
  counter: 0.088,
  tailLag: 0.48,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.008,
  curiosity: 0.16,
  windup: 0.44,
  strike: 0.19,
  recovery: 0.48,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['groom', 'doze']),
  eyeProfile: Object.freeze({ pupilShape: 'Compound', nocturnalDilate: 0.25, nightGlow: 0.0, moodTint: 'amber' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Chitinous tarsal foot pivot sits at y = 6 voxels (0.12m); claws & sole rest strictly flush at y = 0.
// Head pivot sits at [0, 92, 6]; mandible pincer tips sit at [0, 84, 29] -> local [0, -8, 23] vox.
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
      at: Object.freeze([0, -8 * VOXEL_SIZE, 23 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.25,
  nightGlow: 0.0,
  moodTint: 'amber',
});

export const INTELLIGENCE_TIER = 'Medium';

export const EMERGENT_PRIMITIVES = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

// Paint shaders (ALWAYS invoked immediately with (x, y, z) to produce integer hex colors)
const chitinObsidianPaint = paint('scale', 0x1d191e);
const chitinDeepPaint = paint('scale', 0x2c2224);
const copperArmorPaint = paint('metal', 0x9c4a26);
const copperBrightPaint = paint('metal', 0xc76b38);
const bronzeRimPaint = paint('metal', 0x73351c);
const ochreCarapacePaint = paint('scale', 0x6e4326);
const jointMembranePaint = paint('plaster', 0x4a342c);

const PAL = Object.freeze({
  // Glowing amber pheromone glands & faceted compound eyes
  amberCore: 0xffe066,
  amberGlow: 0xffa61a,
  amberDeep: 0xd96b08,
  // Heavy serrated mandible blades & chitin spikes
  mandibleEdge: 0xe6d4bc,
  mandibleMid: 0x5c3424,
  spikeDark: 0x161216,
  spikeTip: 0xd8c3a5,
  // Compound eye dark facet rim
  eyeFacetDark: 0x29120a,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'antfolk', rank, specialty: null, form, regional };
}

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function makeChitinShaders(look) {
  const isCanyon = look.regional === 'canyon_ochre';
  const isMine = look.regional === 'mine_soot';

  const shadeCarapace = (x, y, z, ny = 0, nx = 0) => {
    const n = hash3(x, y, z);
    // Glowing amber pheromone gland vents on upper sternum & thoracic seams
    if (z >= 6 && Math.abs(x) <= 5 && (y === 74 || y === 66 || y === 58)) {
      return Math.abs(x) <= 2 ? PAL.amberCore : PAL.amberGlow;
    }
    // Layered copper-bronze thoracic armor rims
    if (z >= 5 && Math.abs(x) <= 10 && (y % 6 === 0)) {
      return n > 0.45 ? copperBrightPaint(x, y, z) : copperArmorPaint(x, y, z);
    }
    if (isCanyon && Math.abs(nx) > 0.45) {
      return n > 0.5 ? ochreCarapacePaint(x, y, z) : copperArmorPaint(x, y, z);
    }
    if (isMine && ny > 0.25) {
      return chitinObsidianPaint(x, y, z);
    }
    if (ny > 0.55 || Math.abs(nx) > 0.72) {
      return n > 0.48 ? chitinObsidianPaint(x, y, z) : chitinDeepPaint(x, y, z);
    }
    return n > 0.48 ? copperArmorPaint(x, y, z) : chitinDeepPaint(x, y, z);
  };

  const shadeGaster = (x, y, z, ny = 0) => {
    const n = hash3(x, y, z);
    // Banded armored tergites with glowing amber pheromone seams
    const band = Math.abs(Math.round(z)) % 7;
    if (band === 0 && ny > -0.25) {
      return Math.abs(x) <= 4 ? PAL.amberCore : PAL.amberGlow;
    }
    if (band === 1 || band === 6) {
      return n > 0.5 ? copperBrightPaint(x, y, z) : bronzeRimPaint(x, y, z);
    }
    if (ny < -0.45) {
      return jointMembranePaint(x, y, z);
    }
    return n > 0.5 ? chitinObsidianPaint(x, y, z) : chitinDeepPaint(x, y, z);
  };

  const shadeLimb = (x, y, z) => {
    const n = hash3(x, y, z);
    if (y <= 8) return chitinObsidianPaint(x, y, z);
    if (y % 5 === 0) return copperArmorPaint(x, y, z);
    return n > 0.5 ? chitinDeepPaint(x, y, z) : chitinObsidianPaint(x, y, z);
  };

  return { shadeCarapace, shadeGaster, shadeLimb };
}

// Sturdy armored insectoid neck connecting thorax to crested soldier-ant head (z = -5..10)
const NECK_PROFILE = axialProfile([
  [-5, 81.0, 6.4, 6.0],
  [-1, 84.0, 5.8, 5.6],
  [3, 87.5, 5.4, 5.2],
  [7, 90.5, 5.2, 5.0],
  [10, 92.0, 5.0, 4.8],
]);

// Heavy segmented bulbous ant gaster/abdomen projecting behind the pelvis (z = -46..-2)
const GASTER_PROFILE = axialProfile([
  [-46, 33.0, 2.2, 2.4],
  [-40, 36.5, 6.6, 6.2],
  [-32, 40.5, 10.2, 9.2],
  [-24, 42.5, 10.6, 9.6],
  [-16, 43.5, 8.6, 7.8],
  [-10, 44.5, 6.4, 6.0],
  [-2, 45.5, 7.2, 6.6],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.16, 0.2], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.22 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.24, 0.38], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.32 }),
    head: jointLimits('head', false, { rx: [-0.24, 0.38], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.34 }),
    mandible_L: jointLimits('mandible_L', false, { rx: [-0.14, 0.14], ry: [-0.28, 0.22], rz: [-0.12, 0.12] }),
    mandible_R: jointLimits('mandible_R', false, { rx: [-0.14, 0.14], ry: [-0.22, 0.28], rz: [-0.12, 0.12] }),
    // Segmented elbowed soldier-ant antennae
    ear_L: jointLimits('ear_L', false, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
    // Heavy segmented ant gaster (`tail_0` -> `tail_1` -> `tail_2`)
    tail_0: jointLimits('tail_0', false, { rx: [-0.18, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.28 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.18, 0.18], ry: [-0.32, 0.32], rz: [-0.14, 0.14], bend: 0.32 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.2, 0.2], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.36 }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.64, 0.64], ry: [-0.3, 0.3], rz: [-0.26, 0.26], bend: 0.5 }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.68, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.48 }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.64, 0.64], ry: [-0.3, 0.3], rz: [-0.26, 0.26], bend: 0.5 }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.68, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16], bend: 0.48 }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.56, 0.6], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.46 }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.7], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.46 }),
    foot_L: jointLimits('foot_L', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.34 }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.56, 0.6], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.46 }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.7], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.46 }),
    foot_R: jointLimits('foot_R', false, { rx: [-0.38, 0.38], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.34 }),
  };
}

function drawChitinSpike(draw, x0, y0, z0, dx, dy, dz, baseR) {
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const cz = Math.round(z0 + dz * t);
    const r = Math.max(0, Math.round(baseR * (1 - t * 0.85)));
    const col = i >= 4 ? PAL.spikeTip : i >= 2 ? copperArmorPaint(cx, cy, cz) : PAL.spikeDark;
    for (let ox = -r; ox <= r; ox++) {
      for (let oz = -r; oz <= r; oz++) {
        if (Math.abs(ox) + Math.abs(oz) <= r + 1) {
          draw.point(cx + ox, cy, cz + oz, col);
        }
      }
    }
  }
}

function buildAntfolkEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const look = normalizeLook(ctx.look);
  const rigCtx = { ...ctx, lodLevel };
  const { shadeCarapace, shadeGaster, shadeLimb } = makeChitinShaders(look);
  const isNestguard = look.rank === 'nestguard';
  const isBroodwarden = look.rank === 'broodwarden';
  const isSpikedCrest = look.form === 'spiked_crest';

  const neck0Plug = loftSocketPlug(NECK_PROFILE, 0, -1, 0.32, 3);
  const tail0Plug = loftSocketPlug(GASTER_PROFILE, -10, 1, 0.4, 3);
  const tail1Plug = loftSocketPlug(GASTER_PROFILE, -20, 1, 0.44, 3);
  const tail2Plug = loftSocketPlug(GASTER_PROFILE, -34, 1, 0.48, 3);

  const model = rig(id, VOXEL_SIZE, 'biped', rigCtx, {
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
  const partMat = (name, parent, pivot, lo, hi, draw, defaultMat = 'scale') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const point = (x, y, z, color, matKey = defaultMat) => g.set(x - a, y - b, z - c, color, safeMat(matKey));
      const rod = (nodes, color, matKey = defaultMat) => {
        const fn = typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'number' ? color : 0x261511, colorFn: fn, matKey: safeMat(matKey), stepsPerSeg: 44 },
        );
      };
      draw({ point, rod });
    });
  };

  // 1. PELVIS (armored petiole waist & heavy copper-rimmed chitin hip plates, y = 37..54)
  part('pelvis', 'root', [0, 45, 0], [-16, 36, -13], [16, 56, 13], (draw) => {
    for (let y = 39; y <= 54; y++) {
      const t = (y - 39) / 15;
      const rx = 11.4 + 2.4 * Math.sin(t * Math.PI);
      const rz = 9.0 + 1.6 * Math.sin(t * Math.PI);
      for (let x = -14; x <= 14; x++) {
        for (let z = -11; z <= 11; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d <= 1.0) {
            const isBelt = y >= 50 && y <= 52 && d > 0.72;
            const col = isBelt
              ? Math.abs(x) <= 2 && z > 6
                ? PAL.amberCore
                : copperBrightPaint(x, y, z)
              : shadeCarapace(x, y, z, 0, x / rx);
            draw.point(x, y, z, col);
          }
        }
      }
    }
    // Front chitinous guard-tasset plate
    for (let y = 37; y <= 49; y++) {
      for (let x = -5; x <= 5; x++) {
        const isEdge = Math.abs(x) === 5 || y === 37;
        draw.point(x, y, 9, isEdge ? copperBrightPaint(x, y, 9) : chitinObsidianPaint(x, y, 9));
        if (Math.abs(x) <= 2 && y >= 42 && y <= 45) {
          draw.point(x, y, 10, PAL.amberGlow);
        }
      }
    }
  });

  // 2. TORSO (heavy spiked obsidian-copper thorax carapace, dorsal spines & rank-distinct shield/gland regalia)
  partMat('torso', 'pelvis', [0, 53, 0], [-21, 49, -19], [21, 95, 16], (draw) => {
    for (let y = 51; y <= 85; y++) {
      const t = (y - 51) / 34;
      const rx = 11.2 + 7.2 * Math.pow(t, 0.7) * (1 - 0.16 * Math.max(0, t - 0.82) * 5);
      const rz = 9.4 + 3.8 * Math.sin(t * Math.PI * 0.85);
      const zShift = t * 1.4;
      for (let x = -19; x <= 19; x++) {
        for (let z = -14; z <= 14; z++) {
          const dz = z - zShift;
          const d = (x * x) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d <= 1.0) {
            const ny = (y - 68) / 17;
            const nx = x / Math.max(1, rx);
            draw.point(x, y, z, shadeCarapace(x, y, z, ny, nx), 'scale');
          }
        }
      }
    }
    for (const s of [-1, 1]) {
      drawChitinSpike(draw, s * 6, 82, -10, s * 3, 7, -5, 2.0);
      drawChitinSpike(draw, s * 5, 72, -11, s * 2, 5, -5, 1.8);
      drawChitinSpike(draw, s * 4, 62, -10, s * 1, 4, -4, 1.5);
      // Glowing amber pheromone gland nodules flanking the dorsal ridge
      for (let y = 74; y <= 79; y++) {
        for (let dx = -1; dx <= 1; dx++) {
          draw.point(s * 9 + dx, y, -10, y === 76 || y === 77 ? PAL.amberCore : PAL.amberGlow, 'emissive_rune');
          draw.point(s * 9 + dx, y, -11, PAL.amberDeep, 'emissive_rune');
        }
      }
      if (isNestguard) {
        // Heavy vaulted copper-trimmed pronotum shield-collar plates over upper shoulders
        draw.rod([[s * 9, 82, -4, 2.8], [s * 16, 86, -6, 2.4], [s * 18, 91, -8, 1.6]], (x, y, z) => copperBrightPaint(x, y, z), 'brass');
      } else if (isBroodwarden) {
        // Enlarged glowing amber pheromone crown sacs & queen dorsal spines rising behind shoulders
        draw.rod([[s * 8, 84, -10, 2.2], [s * 14, 92, -14, 1.8]], (x, y, z) => chitinObsidianPaint(x, y, z), 'scale');
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4) {
              draw.point(s * 14 + dx, 92 + dy, -14, Math.abs(dx) <= 1 ? PAL.amberCore : PAL.amberGlow, 'emissive_rune');
            }
          }
        }
      }
    }
    if (isNestguard) {
      // Heavy copper-rimmed frontal sternum carapace buckler plate
      for (let x = -7; x <= 7; x++) {
        for (let y = 66; y <= 76; y++) {
          if (Math.abs(x) + Math.abs(y - 71) <= 8) {
            const isRim = Math.abs(x) + Math.abs(y - 71) >= 7;
            draw.point(x, y, 14, isRim ? copperBrightPaint(x, y, 14) : chitinObsidianPaint(x, y, 14), isRim ? 'brass' : 'scale');
          }
        }
      }
    }
    drawChitinSpike(draw, 0, 84, -9, 0, 6, -4, 2.2);
  }, 'scale');

  // 3. NECK_0 (armored segmented insectoid neck, z = 0..9)
  part('neck_0', 'torso', [0, 84, 1], [-8, 78, neck0Plug.from - 2], [8, 96, 12], (draw) => {
    neck0Plug.draw(draw.loft, () => chitinObsidianPaint(0, 84, 1));
    draw.loft(NECK_PROFILE, 0, 9, shadeCarapace);
  });

  // 4. HEAD (broad crested soldier-ant armored head, multifaceted amber eyes & direct voxel upper mandibles)
  partMat('head', 'neck_0', [0, 92, 6], [-16, 80, -8], [16, 114, 31], (draw) => {
    // Broad triangular armored soldier-ant head capsule (y = 85..103, z = -4..17)
    for (let y = 85; y <= 103; y++) {
      const ty = (y - 85) / 18;
      for (let z = -4; z <= 17; z++) {
        const tz = (z + 4) / 21;
        // Wider at the rear armored temples, tapering toward the heavy mandible sockets
        let rx = (11.2 - tz * 3.8) * Math.sin(Math.max(0.15, Math.min(0.95, ty)) * Math.PI);
        // Slightly narrow the anterior face plate in the eye band so both amber compound eyes read symmetrically in +Z
        if (y >= 93 && y <= 98 && z >= 12) rx = Math.min(rx, 5.8);
        for (let x = -13; x <= 13; x++) {
          if (Math.abs(x) <= rx) {
            const isRim = y >= 101 || Math.abs(x) >= rx - 1.2;
            const col = isRim ? copperArmorPaint(x, y, z) : chitinObsidianPaint(x, y, z);
            draw.point(x, y, z, col);
          }
        }
      }
    }
    // High obsidian-copper sagittal crown crest ridge (y = 101..112)
    for (let z = -6; z <= 14; z++) {
      const h = Math.round(7.5 * (1 - Math.abs(z - 3) / 11));
      for (let dy = 0; dy <= Math.max(1, h); dy++) {
        const py = 102 + dy;
        const col = dy >= h - 1 ? copperBrightPaint(0, py, z) : chitinObsidianPaint(0, py, z);
        draw.point(0, py, z, col);
        draw.point(-1, py, z, col);
        draw.point(1, py, z, col);
      }
    }
    if (isBroodwarden) {
      // Broodwarden sovereign copper-and-amber horned crown arch
      for (const s of [-1, 1]) {
        draw.rod([[s * 4, 104, 4, 1.5], [s * 9, 111, 0, 1.1]], (x, y, z) => copperBrightPaint(x, y, z), 'brass');
        draw.point(s * 9, 112, 0, PAL.amberCore, 'emissive_rune');
      }
    }
    if (isSpikedCrest) {
      // Unconditional spiked_crest lateral temple crown horns (distinct on all 3 ranks!)
      drawChitinSpike(draw, -7, 102, 2, -5, 9, -3, 1.8);
      drawChitinSpike(draw, 7, 102, 2, 5, 9, -3, 1.8);
      drawChitinSpike(draw, 0, 106, 9, 0, 6, 3, 1.4);
    }

    // Multifaceted glowing amber compound eyes seated flush into lateral head temples
    // Aligned strictly to lodStep:2 bins (L: [-8,-7], R: [6,7], y: [94..97], z: [10..13])
    for (const [s, x0, x1] of [[-1, -8, -7], [1, 6, 7]]) {
      // Solid chitin backing + orbital collar framing all sides except outward lateral face
      for (let y = 93; y <= 98; y++) {
        for (let z = 9; z <= 14; z++) {
          draw.point(s < 0 ? -6 : 5, y, z, chitinObsidianPaint(s < 0 ? -6 : 5, y, z));
          const isRim = y === 93 || y === 98 || z === 9 || z === 14;
          if (isRim) {
            for (let x = x0; x <= x1; x++) {
              draw.point(x, y, z, PAL.eyeFacetDark, 'eyelid_skin');
            }
          }
        }
      }
      // Flush lateral compound eye cornea (2x4x4 = 4 clean 2x2x2 LOD1 bins per eye)
      for (let y = 94; y <= 97; y++) {
        for (let z = 10; z <= 13; z++) {
          const isGlint = (y === 96 && (z === 12 || z === 13)) || (y === 95 && z === 12);
          const col = isGlint ? PAL.amberCore : ((y + z) & 1) === 0 ? PAL.amberGlow : PAL.amberDeep;
          for (let x = x0; x <= x1; x++) {
            draw.point(x, y, z, col, 'eye_cornea');
          }
        }
      }
    }
    for (const s of [-1, 1]) {

      // Reinforced chitin mandible socket buttress on lower cheek
      draw.rod(
        [
          [s * 5.5, 88.0, 14.0, 2.6],
          [s * 6.0, 87.0, 17.0, 2.2],
        ],
        (x, y, z) => chitinObsidianPaint(x, y, z),
      );
    }
  });

  // 5A-5B. ARTICULATED SERRATED SOLDIER-ANT MANDIBLES (`mandible_L`, `mandible_R`, direct voxel sculpting)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -12 : 1;
    const xHi = s < 0 ? -1 : 12;
    part(`mandible_${side}`, 'head', [s * 6, 87, 15], [xLo, 82, 12], [xHi, 92, 32], (draw) => {
      // Thick armored mandible hinge & sweeping serrated pincer blade
      draw.rod(
        [
          [s * 6.0, 87.5, 14.5, 2.6],
          [s * 8.0, 87.0, 21.0, 2.3],
          [s * 6.0, 86.5, 26.5, 1.8],
          [s * 2.4, 86.0, 30.0, 1.1],
        ],
        (x, y, z) => (z >= 26 ? PAL.mandibleEdge : z >= 20 ? PAL.mandibleMid : chitinObsidianPaint(x, y, z)),
      );
      // Inner serration crusher teeth along mandible inner edge
      draw.point(s * 5, 87, 20, PAL.mandibleEdge);
      draw.point(s * 4, 87, 23, PAL.mandibleEdge);
      draw.point(s * 3, 86, 26, PAL.mandibleEdge);
    });
  }

  // 6-7. SEGMENTED ELBOWED SOLDIER-ANT ANTENNAE (`ear_L`, `ear_R`)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -20 : 2;
    const xHi = s < 0 ? -2 : 20;
    part(`ear_${side}`, 'head', [s * 5, 100, 14], [xLo, 96, 10], [xHi, 118, 29], (draw) => {
      // Scape sweeping upward & outward, then funiculus elbowing forward & slightly down
      draw.rod(
        [
          [s * 5.0, 100.0, 14.5, 1.6],
          [s * 10.5, 108.5, 18.0, 1.3],
          [s * 14.5, 114.5, 20.5, 1.2],
          [s * 17.5, 112.0, 26.5, 0.9],
        ],
        (x, y, z) => (z >= 25 ? PAL.amberGlow : Math.round(y) % 4 === 0 ? copperBrightPaint(x, y, z) : chitinObsidianPaint(x, y, z)),
      );
    });
  }

  // 8-10. HEAVY SEGMENTED ARMORED ANT GASTER (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 44, -10], [-11, 34, -22], [11, 55, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => chitinObsidianPaint(0, 44, -10));
    draw.loft(GASTER_PROFILE, -20, -10, shadeGaster);
    drawChitinSpike(draw, 0, 51, -15, 0, 4, -2, 1.4);
  });

  part('tail_1', 'tail_0', [0, 42, -20], [-12, 30, -36], [12, 55, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => chitinObsidianPaint(0, 42, -20));
    draw.loft(GASTER_PROFILE, -34, -20, shadeGaster);
    drawChitinSpike(draw, 0, 51, -26, 0, 4, -2, 1.4);
  });

  part('tail_2', 'tail_1', [0, 38, -34], [-9, 28, -50], [9, 48, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => chitinObsidianPaint(0, 38, -34));
    draw.loft(GASTER_PROFILE, -46, -34, shadeGaster);
    // Rear defensive acid/stinger chitin point
    draw.rod(
      [
        [0, 33.5, -45.0, 1.8],
        [0, 32.0, -49.0, 0.9],
      ],
      (x, y, z) => (z <= -48 ? PAL.amberCore : PAL.spikeDark),
    );
  });

  // 11-20. PAIRED ARMORED ARMS, FOREARM SHIELDS, LEGS & 3-PRONGED CHITIN FEET FLUSH AT y = 0 (strict L = -X, R = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xArmLo = s < 0 ? -32 : 12;
    const xArmHi = s < 0 ? -12 : 32;

    // Upper armored chitin arm with spiked obsidian-copper pauldron (y = 54..89)
    part(`arm_${side}_upper`, 'torso', [s * 18, 77, 1], [xArmLo, 52, -10], [xArmHi, 90, 11], (draw) => {
      draw.rod(
        [
          [s * 18, 77.5, 1.0, 5.8],
          [s * 21, 68.0, 1.5, 5.0],
          [s * 22, 58.5, 2.0, 4.6],
        ],
        shadeLimb,
      );
      // Heavy tiered obsidian-copper chitin shoulder pauldron
      draw.rod(
        [
          [s * 20, 79.5, 1.0, 6.8],
          [s * 23, 76.5, 1.0, 6.2],
        ],
        (x, y, z) => (y >= 81 ? copperBrightPaint(x, y, z) : chitinObsidianPaint(x, y, z)),
      );
      drawChitinSpike(draw, s * 23, 81, 1, s * 5, 7, -1, 1.8);
    });

    // Lower armored forearm with spiked chitin buckler plate & pincer claw hand (y = 35..63; hand.L / hand.R clear)
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 22, 58, 2], [xArmLo, 34, -7], [xArmHi, 64, 15], (draw) => {
      draw.rod(
        [
          [s * 22, 58.5, 2.0, 4.6],
          [s * 23, 49.5, 4.5, 4.4],
          [s * 23, 42.0, 7.0, 3.8],
        ],
        shadeLimb,
      );
      // Thick exterior chitin forearm guard plate with copper edge & amber gland dot
      for (let y = 44; y <= 56; y++) {
        for (let z = 1; z <= 8; z++) {
          const isRim = y === 44 || y === 56 || z === 1 || z === 8;
          const isGland = y >= 49 && y <= 51 && z >= 4 && z <= 5;
          draw.point(
            s * 27,
            y,
            z,
            isGland ? PAL.amberGlow : isRim ? copperBrightPaint(s * 27, y, z) : chitinObsidianPaint(s * 27, y, z),
          );
        }
      }
      // Grasping insectoid pincer hand (socket center open for weapons)
      draw.rod(
        [
          [s * 23, 41.5, 7.5, 3.5],
          [s * 23, 38.0, 9.0, 3.2],
        ],
        (x, y, z) => chitinObsidianPaint(x, y, z),
      );
      for (const fz of [6, 9, 11]) {
        draw.rod(
          [
            [s * 23, 37.5, fz, 1.1],
            [s * 22, 35.0, fz + 1.5, 0.85],
          ],
          () => PAL.spikeTip,
        );
      }
    });

    // Legs (strict L = -X, R = +X)
    const xHip = s * 9;
    const xKnee = s * 10;
    const xFoot = s * 10;
    const xLegLo = Math.min(xHip, xFoot) - 7;
    const xLegHi = Math.max(xHip, xFoot) + 7;

    // Armored chitinous femur (y = 22..48)
    part(`leg_${side}_upper`, 'pelvis', [xHip, 44, 0], [xLegLo, 20, -10], [xLegHi, 50, 11], (draw) => {
      draw.rod(
        [
          [xHip, 45.0, 0.0, 5.8],
          [xKnee, 35.0, 1.5, 5.2],
          [xKnee, 25.0, 2.0, 4.5],
        ],
        shadeLimb,
      );
      // Heavy copper-rimmed outer thigh armor plate
      for (let y = 29; y <= 41; y++) {
        for (let z = -3; z <= 4; z++) {
          draw.point(xHip + s * 5, y, z, y === 35 ? copperBrightPaint(xHip + s * 5, y, z) : chitinObsidianPaint(xHip + s * 5, y, z));
        }
      }
    });

    // Reinforced lower tibia with spiked knee guard & copper shin ridge (y = 5..27)
    part(`leg_${side}_lower`, `leg_${side}_upper`, [xKnee, 25, 2], [xLegLo, 4, -9], [xLegHi, 29, 10], (draw) => {
      draw.rod(
        [
          [xKnee, 26.0, 2.0, 4.4],
          [xFoot, 16.0, -0.5, 3.8],
          [xFoot, 6.5, 0.0, 3.6],
        ],
        shadeLimb,
      );
      // Front copper-rimmed chitin greave
      for (let y = 10; y <= 23; y++) {
        for (let dx = -3; dx <= 3; dx++) {
          draw.point(xFoot + dx, y, 4, Math.abs(dx) === 3 ? copperBrightPaint(xFoot + dx, y, 4) : chitinObsidianPaint(xFoot + dx, y, 4));
        }
      }
    });

    // Broad 3-pronged chitinous tarsal foot resting strictly flush at y = 0 (y = 0..8)
    part(`foot_${side}`, `leg_${side}_lower`, [xFoot, 6, 0], [xLegLo, 0, -9], [xLegHi, 10, 15], (draw) => {
      for (let y = 0; y <= 6; y++) {
        const rx = y <= 2 ? 4.4 : 3.6;
        const rz = y <= 2 ? 5.0 : 4.0;
        for (let dx = -5; dx <= 5; dx++) {
          for (let dz = -5; dz <= 6; dz++) {
            if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
              draw.point(xFoot + dx, y, dz, y === 0 ? PAL.spikeDark : chitinObsidianPaint(xFoot + dx, y, dz));
            }
          }
        }
      }
      // Three broad gripping chitin claws touching y = 0 + rear stabilizing spur
      for (const [tdx, tdz] of [
        [-3.2, 8.5],
        [0.0, 10.5],
        [3.2, 8.5],
      ]) {
        draw.rod(
          [
            [xFoot + tdx * 0.5, 3.0, 4.2, 1.5],
            [xFoot + tdx * 0.85, 1.4, tdz - 2.0, 1.2],
            [xFoot + tdx, 0.5, tdz, 0.9],
          ],
          (x, y, z) => (z >= tdz - 1.5 ? PAL.spikeTip : copperArmorPaint(x, y, z)),
        );
        draw.point(Math.round(xFoot + tdx), 0, Math.round(tdz), PAL.spikeTip);
      }
      draw.rod(
        [
          [xFoot, 2.2, -4.5, 1.3],
          [xFoot, 0.6, -7.0, 0.9],
        ],
        () => PAL.spikeTip,
      );
      draw.point(xFoot, 0, -7, PAL.spikeTip);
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
  const handle = buildAntfolkEliteRig(ASSET_ID, ctx);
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
  return buildAntfolkEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.64, y: 0, z: -1.0 }),
  max: Object.freeze({ x: 0.64, y: 2.36, z: 0.62 }),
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
  makeRigidSocket('back.high', 'torso', 0, 0.44, -0.26),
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

const ANTFOLK_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '蚂人护巢重卫',
  nameEn: 'Antfolk Nestguard Elite',
  lore: '守卫岩窟、荒漠峡谷与深井矿脉巢穴的精英阶兵蚁重卫，身披黑曜赤铜尖刺几丁质重甲，生有冠脊大颚兵蚁头甲、背甲棘刺、发光琥珀信息素腺体与厚重分节尾腹。',
  tags: ['creature', 'fauna', 'antfolk', 'biped', 'elite', 'cavern', 'desert', 'canyon', 'mine'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 9,
    maxHp: 126,
    ac: 18,
    speed: 8.8,
    abilities: { STR: 19, DEX: 13, CON: 19, INT: 10, WIS: 13, CHA: 11 },
    actions: ['attack_bite', 'attack_charge', 'attack_stomp', 'roar'],
    xpReward: 620,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildAntfolkEliteRig(ASSET_ID, {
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
      min: Object.freeze([-0.2, 0.02, 0.06]),
      max: Object.freeze([-0.16, 0.14, 0.18]),
    }),
    center: Object.freeze([-0.18, 0.08, 0.12]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xd48b28,
    eyelidHex: 0x261410,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.18, 0.02, 0.06]),
      max: Object.freeze([0.22, 0.14, 0.18]),
    }),
    center: Object.freeze([0.2, 0.08, 0.12]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xd48b28,
    eyelidHex: 0x261410,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '蚂人护巢重卫',
  nameEn: 'Antfolk Nestguard Elite',
  lore: '守卫岩窟、荒漠峡谷与深井矿脉巢穴的精英阶兵蚁重卫，身披黑曜赤铜尖刺几丁质重甲，生有冠脊大颚兵蚁头甲、背甲棘刺、发光琥珀信息素腺体与厚重分节尾腹。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'antfolk', 'biped', 'elite', 'nestguard', 'cavern', 'desert', 'canyon', 'mine']),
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
    declaredPrimitives: 148,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['opaque_voxel', 'obsidian_chitin', 'copper_armor']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'antfolk',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit,
  polymorphicInstance: ANTFOLK_ELITE_ARCHETYPE,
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
