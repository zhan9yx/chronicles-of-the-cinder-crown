/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_troll_elite.js
 * Session 5 Phase 4 - Wave P4F05 - Seat neon02
 *
 * Asset: `cfam_troll_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 霜痕巨魔首领 / Frostscar Troll Chieftain
 *
 * Creature V3.2 Craft Highlights:
 * - Towering hunched brute troll chieftain silhouette (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`): thick slate-moss and frost-grey warty hide crowned by a jagged bone-spike
 *   dorsal hump, fire-charred burn scars laced with glowing toxic-emerald regeneration veins
 *   (`emissive_rune`), heavy rusted-iron chest chains (`metallic_forged`), horned beast-skull
 *   pauldrons, and a riveted iron-banded waist girdle.
 * - Brutal low-browed troll head with bulbous hooked nose, drooping pointed ears (`ear_L/R`,
 *   strictly L = -X, R = +X), glowing amber eyes (`emissive_rune`), and massive tusked underbite
 *   jaw wired via `oralSculpt` (`oral: mouth.meta`).
 * - Elongated heavy arms (`arm_{L,R}_{upper,lower}`) ending in stone-bone knuckled claw fists
 *   and pillar-like legs (`leg_{L,R}_{upper,lower,foot}`) with broad 3-toed troll feet grounded
 *   strictly flush at `y = 0` on both LOD0 and LOD1.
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
  clade: "ogre_troll",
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
      eyelidHex: "#443830",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#e6a83a",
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
        -0.125,
        0.025,
        0.225
      ],
      "max": [
        -0.05,
        0.075,
        0.3
      ]
    },
    "center": [
      -0.0875,
      0.05,
      0.2625
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#f59e0b",
    "eyelidHex": "#354742",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.075,
        0.025,
        0.225
      ],
      "max": [
        0.15,
        0.075,
        0.3
      ]
    },
    "center": [
      0.1125,
      0.05,
      0.2625
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#f59e0b",
    "eyelidHex": "#354742",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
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


export const ASSET_ID = 'cfam_troll_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.025;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'crag_spines']);
const SPECIALTIES = Object.freeze(['frostscar_brute', 'bog_regenerator', 'chain_breaker']);
const REGIONAL_COATS = Object.freeze([null, 'cavern_slate']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'troll',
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
          familyId: 'troll',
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
  familyId: 'troll',
  speciesId: 'troll',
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
  id: 'troll',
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
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.65,
  nightGlow: 0.4,
  moodTint: 'feral_amber',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.125, 0, 0.225]),
      max: Object.freeze([-0.05, 0.125, 0.325]),
    }),
    center: Object.freeze([-0.0875, 0.05, 0.2625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0xf59e0b,
    eyelidHex: 0x354742,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, 0, 0.225]),
      max: Object.freeze([0.15, 0.125, 0.325]),
    }),
    center: Object.freeze([0.1125, 0.05, 0.2625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0xf59e0b,
    eyelidHex: 0x354742,
    nocturnal: true,
  }),
]);
export const INTELLIGENCE_TIER = 'Low';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'forage', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'bear_maul',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'guard',
  strideHz: 1.41,
  sway: 0.068,
  lateral: 0.04,
  counter: 0.08,
  tailLag: 0.35,
  crestLag: 0.22,
  breathHz: 0.36,
  breath: 0,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.21,
  recovery: 0.52,
  availableActions: AVAILABLE_ACTIONS,
});

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintHideMoss = paint('scale', 0x4c615b);
const paintHideDeep = paint('scale', 0x354742);
const paintHideFrost = paint('scale', 0x677d78);
const paintHideCavern = paint('scale', 0x4f5661);
const paintHideBelly = paint('plaster', 0x7b8f87);
const paintCharScar = paint('timber', 0x241d1c);
const paintCharRim = paint('timber', 0x422d29);
const paintBoneLight = paint('plaster', 0xe6dcc8);
const paintBoneStone = paint('plaster', 0xbab19f);
const paintRustIron = paint('metal', 0x6b4634);
const paintIronDark = paint('metal', 0x43484f);
const paintHideLoin = paint('fur', 0x4a3426);

const PAL = Object.freeze({
  regenGlow: 0x4ade80,
  regenBright: 0x86efac,
  eyeAmber: 0xf59e0b,
  eyeBright: 0xfef08a,
  tuskIvory: 0xf2ead6,
  clawStone: 0x8a8275,
  clawDark: 0x262422,
  soleDark: 0x232928,
  throat: 0x2d1a24,
  palate: 0x5c2e42,
  gum: 0x344226,
  tongue: 0x8f4d62,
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
  const regional = raw.regional === 'cavern_slate' ? 'cavern_slate' : null;
  return { familyId: 'troll', rank, specialty, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.34], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.42], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.44], ry: [-0.46, 0.46], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.58], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.2, 0.24], ry: [-0.26, 0.26], rz: [-0.22, 0.26] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.2, 0.24], ry: [-0.26, 0.26], rz: [-0.26, 0.22] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.52, 0.96], ry: [-0.42, 0.42], rz: [-0.56, 0.3] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.32, 0.24], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.52, 0.96], ry: [-0.42, 0.42], rz: [-0.3, 0.56] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.32, 0.24], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.78, 0.7], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_L_foot: jointLimits('leg_L_foot', false, { rx: [-0.44, 0.44], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.78, 0.7], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_foot: jointLimits('leg_R_foot', false, { rx: [-0.44, 0.44], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Humanoid bipedal motionFit: 2 grounded heavy 3-toed troll foot chains strictly flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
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

// Massive hunched troll torso loft profile along z (-14..+14)
const TORSO_PROFILE = axialProfile([
  [-14, 60.0, 11.4, 11.2],
  [-7, 58.5, 17.2, 16.4],
  [0, 56.0, 18.4, 17.2],
  [7, 57.5, 16.6, 15.6],
  [14, 60.0, 10.6, 9.8],
]);

// Brutal low-browed troll skull & snout profile along z (-4..+19) for oralSculpt
const HEAD_PROFILE = axialProfile([
  [-4, 72.5, 5.8, 5.8],
  [0, 73.5, 8.2, 7.6],
  [6, 73.0, 7.8, 7.2],
  [12, 71.8, 6.4, 5.8],
  [16, 70.8, 5.0, 4.6],
  [19, 70.2, 4.0, 3.6],
]);

// Material-aware bone sculptor: ALWAYS evaluates paint() functions to concrete non-zero hex ints
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'skin_living') => {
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
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x4c615b,
            colorFn: fn,
            matKey: safeMat(mat),
            stepsPerSeg: 42,
          }
        );
      };
      const loft = (profile, start, end, shade, mat = defaultMat) => {
        const mk = safeMat(mat);
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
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

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 1) {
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
          if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
          else point(x, y, z, res, mat);
        }
      }
    }
  }
}

function drawBoneSpike(point, x0, y0, z0, dx, dy, dz, len, rBase) {
  for (let i = 0; i <= len; i++) {
    const t = i / Math.max(1, len);
    const cx = x0 + dx * i;
    const cy = y0 + dy * i;
    const cz = z0 + dz * i;
    const rad = Math.max(0.9, (1 - t * 0.72) * rBase);
    fillSphere(point, cx, cy, cz, rad, (x, y, z) => (t > 0.55 ? paintBoneLight(x, y, z) : paintBoneStone(x, y, z)));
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
  makeRigidSocket('hand.R', 'arm_R_lower', 0.08, -0.5, 0.16),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.08, -0.5, 0.16),
  makeRigidSocket('back.high', 'torso', 0, 0.56, -0.36),
  makeRigidSocket('head', 'head', 0, 0.28, 0.05),
]);

function buildTrollEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isLord = look.rank === 'lord';
  const isSpecialist = look.rank === 'specialist';
  const isCavern = look.regional === 'cavern_slate';
  const isFrostscarBrute = isSpecialist && look.form === 'crag_spines' && !isCavern;
  const isBogRegenerator = isSpecialist && isCavern;
  const isChainBreaker = isSpecialist && look.form === 'base' && !isCavern;
  const isCavernWar = isLord;
  const isSpineBoost = isLord || isFrostscarBrute || look.form === 'crag_spines';

  const shadeTrollHide = (x, y, z, v = 0) => {
    const n = hash3(x >> 1, y >> 1, z >> 1);
    if (z >= 7 && Math.abs(x) <= 7 && v < 0.25) return paintHideBelly(x, y, z);
    if (isCavern) return n > 0.48 ? paintHideCavern(x, y, z) : paintHideDeep(x, y, z);
    return n > 0.62 ? paintHideFrost(x, y, z) : n > 0.24 ? paintHideMoss(x, y, z) : paintHideDeep(x, y, z);
  };

  const oralMeta = Object.freeze({
    back: 9,
    tip: 18,
    lipY: 69,
    throat: PAL.throat,
    palate: PAL.palate,
    tongue: PAL.tongue,
    gum: PAL.gum,
    teeth: PAL.tuskIvory,
    baleen: false,
  });

  const rigHandle = rig(id, VOXEL_SIZE, 'biped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: oralMeta,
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
          mat === 'metallic_forged' ? 'forged_metal' : (typeof mat === 'string' && mat.length > 0 ? mat : 'skin_living'),
        );
        fn(g);
      });
    },
  };
  const part = sculptor(semRig);
  const partMat = createMaterialPart(semRig);

  const plugHead = loftSocketPlug(HEAD_PROFILE, 1, -1, 0.34, 2);

  // 1. PELVIS: Heavy iron-banded waist girdle (`metallic_forged`), tattered pelt loincloth & bone trophies
  partMat('pelvis', 'root', [0, 36, 0], [-18, 22, -13], [18, 47, 14], ({ point }) => {
    for (let z = -10; z <= 10; z++) {
      for (let y = 29; y <= 45; y++) {
        for (let x = -14; x <= 14; x++) {
          const d = Math.hypot(x / 13.8, (y - 37) / 8.2, z / 9.8);
          if (d > 1.0) continue;
          point(x, y, z, y >= 37 ? paintHideLoin(x, y, z) : shadeTrollHide(x, y, z, 0));
        }
      }
    }
    // HEAVY RIVETED RUSTED-IRON BANDED WAIST GIRDLE
    fillBox(point, -15, 39, -11, 15, 45, 11, (x, y, z) => {
      const r = Math.hypot(x / 14.8, z / 10.8);
      if (r < 0.85 || r > 1.06) return null;
      if (y === 42 && (Math.abs(x) === 12 || Math.abs(x) === 6 || x === 0)) {
        return [paintIronDark(x, y, z), 'metallic_forged'];
      }
      return [y === 39 || y === 45 ? paintIronDark(x, y, z) : paintRustIron(x, y, z), 'metallic_forged'];
    });
    // Heavy pelt front loincloth with iron-ring hem
    fillBox(point, -7, 24, 9, 7, 38, 11, (x, y, z) => {
      if (y === 24 && Math.abs(x) >= 5) return null;
      if (y === 26 && Math.abs(x) <= 2) return [paintRustIron(x, y, z), 'metallic_forged'];
      return paintHideLoin(x, y, z);
    });
    // Hanging bone trophy shards on hips
    for (const s of [-1, 1]) {
      fillBox(point, s * 15, 31, -2, s * 16, 39, 3, (x, y, z) => {
        if (y === 31 && Math.abs(z) >= 2) return null;
        return paintBoneLight(x, y, z);
      });
    }
  });

  // 2. TORSO: Towering hunched bone-spined hump, fire-charred scars + glowing green regen veins, rusted chains & beast-skull pauldrons
  partMat('torso', 'pelvis', [0, 44, 0], [-27, 41, -21], [27, 90, 17], ({ point, loft }) => {
    loft(TORSO_PROFILE, -14, 14, (x, y, z, v) => {
      if (y < 42) return null;
      // Fire-charred burn patch on left chest & flank laced with glowing toxic-emerald regeneration veins
      const scarDist = Math.hypot((x + 6) / 7.5, (y - 57) / 8.0);
      if (z >= 7 && scarDist < 1.0) {
        const vein = Math.abs(Math.sin((x + y) * 0.85) + Math.cos((y - x) * 0.65));
        if (vein < 0.22) return [PAL.regenBright, 'emissive_rune'];
        if (vein < 0.4) return [PAL.regenGlow, 'emissive_rune'];
        return scarDist < 0.65 ? paintCharScar(x, y, z) : paintCharRim(x, y, z);
      }
      // Secondary glowing green regeneration veins pulsing along upper back scar
      if (z <= -8 && Math.abs(x - 4) <= 6 && y >= 55 && y <= 68) {
        const bVein = Math.abs(Math.sin(x * 0.9 - y * 0.7));
        if (bVein < 0.18) return [PAL.regenGlow, 'emissive_rune'];
        if (Math.hypot((x - 4) / 5.5, (y - 61) / 6.0) < 0.75) return paintCharScar(x, y, z);
      }
      return shadeTrollHide(x, y, z, v);
    });

    // MASSIVE HUNCHED DORSAL HUMP & JAGGED BONE-SPINE RIDGE PEAKS
    fillSphere(point, 0, 72.5, -5, 11.2, (x, y, z) => shadeTrollHide(x, y, z, 0.3));
    const spLen = isSpineBoost ? 11 : 9;
    drawBoneSpike(point, 0, 79, -6, 0, 0.88, -0.45, spLen, 3.0);
    drawBoneSpike(point, 0, 71, -12, 0, 0.62, -0.78, spLen - 1, 2.7);
    drawBoneSpike(point, 0, 61, -14, 0, 0.38, -0.92, spLen - 2, 2.3);
    for (const s of [-1, 1]) {
      drawBoneSpike(point, s * 7, 77, -7, s * 0.42, 0.82, -0.4, spLen - 2, 2.2);
    }

    // HEAVY RUSTED IRON CHAINS slung diagonally across broad chest & hunched back (`metallic_forged`)
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const cx = Math.round(-15 + t * 30);
      const cy = Math.round(73 - t * 25);
      const isLinkEdge = i % 2 === 0;
      fillBox(point, cx - 1, cy - 1, 13, cx + 1, cy + 1, 15, (x, y, z) => {
        if (x === cx && y === cy && isLinkEdge) return null;
        return [isLinkEdge ? paintRustIron(x, y, z) : paintIronDark(x, y, z), 'metallic_forged'];
      });
      fillBox(point, cx - 1, cy - 1, -14, cx + 1, cy + 1, -12, (x, y, z) => {
        return [isLinkEdge ? paintRustIron(x, y, z) : paintIronDark(x, y, z), 'metallic_forged'];
      });
    }

    // HORNED BEAST-SKULL PAULDRONS lashed to broad troll shoulders (strictly L = -X, R = +X)
    for (const s of [-1, 1]) {
      fillSphere(point, s * 19.5, 70.5, 0, 7.2, (x, y, z) => {
        if (y < 66) return null;
        // Dark hollow eye sockets on each beast-skull pauldron
        if (z >= 4 && Math.abs(x - s * 20) <= 2 && y >= 70 && y <= 72) return paintCharScar(x, y, z);
        return y >= 72 ? paintBoneLight(x, y, z) : paintBoneStone(x, y, z);
      });
      // Sweeping trophy skull horns rising from each pauldron
      drawBoneSpike(point, s * 21, 75, -2, s * 0.65, 0.72, -0.25, isCavernWar ? 9 : 7, 2.2);
      drawBoneSpike(point, s * 17, 76, 3, s * 0.35, 0.85, 0.38, isCavernWar ? 7 : 5, 1.8);
    }
    if (isCavernWar) {
      // Glowing regeneration core fissure & extra riveted war-troll iron shoulder collar
      fillBox(point, -4, 52, 11, 4, 62, 13, (x, y) => (Math.abs(x) <= 1 ? [PAL.regenBright, 'emissive_rune'] : null));
    } else if (isFrostscarBrute) {
      // Frostscar Brute: frost-rimed heavy iron shoulder plates & twin extra dorsal crag bone-spikes
      for (const s of [-1, 1]) {
        fillBox(point, s * 13, 61, 8, s * 22, 68, 12, (x, y, z) => [y === 65 ? paintHideFrost(x, y, z) : paintIronDark(x, y, z), 'forged_metal']);
        drawBoneSpike(point, s * 10, 74, -10, s * 0.45, 0.72, -0.52, 8, 2.2);
      }
    } else if (isBogRegenerator) {
      // Bog Regenerator: blazing toxic-emerald sternum & spine regeneration fissures
      fillBox(point, -5, 50, 12, 5, 65, 14, (x, y) => ((Math.abs(x) <= 1 || y === 57) ? [PAL.regenBright, 'emissive_rune'] : null));
      fillBox(point, -3, 56, -15, 3, 72, -13, (x, y) => (Math.abs(x) <= 1 ? [PAL.regenGlow, 'emissive_rune'] : null));
    } else if (isChainBreaker) {
      // Chain Breaker: second heavy crossed rusted-iron breaker chain & shattered collar shackle
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const cx = Math.round(15 - t * 30);
        const cy = Math.round(73 - t * 25);
        const isLinkEdge = i % 2 === 0;
        fillBox(point, cx - 1, cy - 1, 13, cx + 1, cy + 1, 16, (x, y, z) => {
          if (x === cx && y === cy && isLinkEdge) return null;
          return [isLinkEdge ? paintIronDark(x, y, z) : paintRustIron(x, y, z), 'forged_metal'];
        });
      }
    }
  });

  // 3. NECK_0: Thick forward-hunched troll bull-neck
  partMat('neck_0', 'torso', [0, 70, 5], [-10, 66, -3], [10, 77, 11], ({ rod }) => {
    rod(
      [
        [0, 69, 3, 7.6],
        [0, 72, 6, 7.0],
        [0, 74, 8, 6.2],
      ],
      (x, y, z) => shadeTrollHide(x, y, z, 0.1)
    );
  });

  // 4. HEAD: Low-browed brutal troll head, vaulted palate, sealed throat, hooked nose & semantic amber eyes
  partMat('head', 'neck_0', [0, 73, 5], [-14, 64, -5], [14, 82, 23], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeTrollHide(x, y, z, 0));
    loft(HEAD_PROFILE, -4, 19, (x, y, z, v) => {
      if (z >= 10 && Math.abs(x) <= 2) {
        const vaultY = Math.abs(x) === 0 ? 72 : (Math.abs(x) === 1 ? 71 : 69);
        if (y < vaultY) return null;
        if (y === vaultY) return [Math.abs(x) === 2 ? PAL.gum : PAL.palate, 1];
      }
      return shadeTrollHide(x, y, z, v);
    });

    // Rear jaw-hinge cheek backing + solid sealed back throat wall (z = 8..9, y = 65..72)
    fillBox(point, -5, 64, 6, 5, 71, 7, (x, y, z) => shadeTrollHide(x, y, z, -0.2), 1);
    fillBox(point, -3, 65, 8, 3, 72, 9, PAL.throat, 1);

    // Iconic bulbous hooked troll nose projecting forward & down
    fillBox(point, -2, 70, 18, 2, 74, 22, (x, y, z) => {
      if (Math.abs(x) === 2 && (y === 74 || z === 22)) return null;
      return shadeTrollHide(x, y, z, 0.1);
    });

    // Option B in-place recessed troll sockets: clear old region, dark backing, 2-tall brow shutter & recessed amber eyes
    for (const s of [-1, 1]) {
      const x0 = s * 4 - 1;
      const x1 = s * 4 + 1;
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 73; y <= 77; y += 1) {
          for (let z = 13; z <= 17; z += 1) clear(x, y, z);
        }
      }
      // Solid dark orbital backing wall (z = 13)
      fillBox(point, x0, 73, 13, x1, 76, 13, (x, y, z) => [paintHideDeep(x, y, z), 1]);
      // Recessed glowing amber cornea (z = 14..16, y = 74..75)
      fillBox(point, x0, 74, 14, x1, 75, 16, (x, y, z) => {
        if (z === 16 && x === s * 4) return [PAL.eyeBright, 'eye_cornea'];
        return [PAL.eyeAmber, 'eye_cornea'];
      });
      // Lower eyelid rim (y = 73) & 2-voxel overhanging brow shutter (y = 76..77, z = 14..17)
      fillBox(point, x0, 73, 14, x1, 73, 16, (x, y, z) => [paintHideDeep(x, y, z), 'eyelid_skin']);
      fillBox(point, x0, 76, 14, x1, 77, 17, (x, y, z) => [paintHideDeep(x, y, z), 'eyelid_skin']);
    }

    // Small forehead bone-stud ridge
    drawBoneSpike(point, 0, 78, 8, 0, 0.85, -0.5, 4, 1.5);
  });

  // 5. JAW: Massive underbite troll lower jaw with contoured tongue trough & long upward-jutting tusks
  part('jaw', 'head', [0, 68.5, 8], [-7, 63, 8], [7, 74, 21], ({ point }) => {
    fillBox(point, -5, 64, 8, 5, 69, 18, (x, y, z) => {
      const t = (z - 8) / 10;
      const rx = 5.0 - t * 1.1;
      if (Math.abs(x) > rx) return null;
      if (z >= 10 && z <= 17 && Math.abs(x) <= 2) {
        const topY = Math.abs(x) === 2 ? 69 : (Math.abs(x) === 0 ? 67 : 66);
        if (y > topY) return null;
        if (y === topY) return Math.abs(x) === 2 ? PAL.gum : PAL.tongue;
      }
      if (y === 69 && Math.abs(x) <= 1) return null;
      return shadeTrollHide(x, y, z, -0.2);
    });
    for (const s of [-1, 1]) {
      point(s * 4, 70, 17, PAL.tuskIvory);
      point(s * 4, 71, 18, PAL.tuskIvory);
      point(s * 4, 72, 18, PAL.tuskIvory);
      point(s * 4, 73, 19, PAL.tuskIvory);
    }
  });

  // 6 & 7. EAR_L / EAR_R: Long drooping pointed troll ears (strictly L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -16 : 6;
    const hiX = s < 0 ? -6 : 16;
    partMat(`ear_${side}`, 'head', [s * 7, 74, 4], [loX, 68, 0], [hiX, 76, 6], ({ point }) => {
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const cx = s * (7 + t * 7.5);
        const cy = 74 - t * 4.2;
        const cz = 4 - t * 2.5;
        for (let dy = -1; dy <= 1; dy++) {
          point(Math.round(cx), Math.round(cy + dy), Math.round(cz), shadeTrollHide(Math.round(cx), Math.round(cy + dy), Math.round(cz), 0));
        }
      }
    });
  }

  // 8..11. MASSIVE ELONGATED TROLL ARMS WITH RUSTED CHAIN WRAPS & STONE-BONE KNUCKLE CLAWS (L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 20;

    partMat(
      `arm_${side}_upper`,
      'torso',
      [shX, 65, 1],
      [Math.min(shX - 8, shX + s * 6), 40, -9],
      [Math.max(shX + 8, shX + s * 6), 72, 10],
      ({ point, rod }) => {
        rod(
          [
            [shX, 65, 1, 5.8],
            [shX + s * 2, 54, 2, 5.2],
            [shX + s * 3, 44, 3, 4.8],
          ],
          (x, y, z) => shadeTrollHide(x, y, z, 0.1)
        );
        // Jagged bony elbow spur
        drawBoneSpike(point, shX + s * 5, 47, -1, s * 0.7, -0.25, -0.65, 5, 1.8);
      }
    );

    const elX = shX + s * 3;
    partMat(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elX, 44, 3],
      [elX - 9, 13, -7],
      [elX + 9, 47, 16],
      ({ point, rod }) => {
        rod(
          [
            [elX, 44, 3, 4.9],
            [elX + s * 1, 33, 6, 5.5],
            [elX + s * 1, 22, 9, 5.2],
          ],
          (x, y, z) => shadeTrollHide(x, y, z, -0.1)
        );
        // Rusted iron forearm chain wrap (`metallic_forged`)
        fillBox(point, elX + s * 1 - 6, 28, 1, elX + s * 1 + 6, 33, 12, (x, y, z) => {
          const r = Math.hypot((x - (elX + s * 1)) / 5.6, (z - 6.5) / 5.6);
          if (r < 0.84 || r > 1.08) return null;
          return [y % 2 === 0 ? paintRustIron(x, y, z) : paintIronDark(x, y, z), 1];
        });
        // Glowing green regen vein pulsing along forearm
        fillBox(point, elX + s * 5, 34, 5, elX + s * 6, 40, 7, [PAL.regenGlow, 'emissive_rune']);

        // MASSIVE STONE-BONE KNUCKLED CLAW FIST (kept well above y = 0)
        fillSphere(point, elX + s * 1, 20, 10, 4.8, (x, y, z) => shadeTrollHide(x, y, z, -0.2));
        // Jagged stone-bone knuckle ridge armor
        fillBox(point, elX + s * 1 - 4, 20, 11, elX + s * 1 + 4, 24, 14, (x, y, z) => {
          if (Math.abs(x - (elX + s * 1)) === 4 && y === 24) return null;
          return z >= 13 ? paintBoneLight(x, y, z) : paintBoneStone(x, y, z);
        });
        // Three thick stone-bone tearing claws
        for (const dx of [-3, 0, 3]) {
          for (let i = 0; i <= 4; i++) {
            point(elX + s * 1 + dx, 18 - i, 11 + Math.round(i * 0.7), i >= 3 ? PAL.clawDark : PAL.clawStone);
          }
        }
      }
    );
  }

  // 12..17. STOUT PILLAR TROLL LEGS & BROAD 3-TOED CLAWED FEET STRICTLY FLUSH AT Y = 0 (L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 9;

    partMat(`leg_${side}_upper`, 'pelvis', [hipX, 32, 0], [hipX - 7, 16, -8], [hipX + 7, 37, 9], ({ rod }) => {
      rod(
        [
          [hipX, 32, 0, 5.8],
          [hipX, 25, 1, 5.2],
          [hipX, 18, 1, 4.7],
        ],
        (x, y, z) => shadeTrollHide(x, y, z, 0)
      );
    });

    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 18, 1], [hipX - 7, 4, -7], [hipX + 7, 21, 9], ({ point, rod }) => {
      rod(
        [
          [hipX, 18, 1, 4.8],
          [hipX, 11, 0, 4.9],
          [hipX, 5, 0, 5.0],
        ],
        (x, y, z) => shadeTrollHide(x, y, z, -0.1)
      );
      // Stone-bone knee callus spur
      drawBoneSpike(point, hipX, 18, 4, 0, 0.2, 0.95, 3, 1.8);
    });

    // Broad 3-toed troll foot strictly flush at y = 0..2 (survives LOD1 step=2)
    partMat(`leg_${side}_foot`, `leg_${side}_lower`, [hipX, 5, 0], [hipX - 7, 0, -5], [hipX + 7, 7, 10], ({ point, rod }) => {
      rod(
        [
          [hipX, 5, 0, 4.8],
          [hipX, 3.0, 1.5, 5.0],
        ],
        (x, y, z) => shadeTrollHide(x, y, z, -0.1)
      );
      fillBox(point, hipX - 5, 0, -4, hipX + 5, 2, 6, (x, y, z) => {
        if (Math.abs(x - hipX) === 5 && (z === -4 || z === 6)) return null;
        return y === 0 ? PAL.soleDark : shadeTrollHide(x, y, z, -0.15);
      });
      // Three thick stone-clawed troll toes flush at y = 0..2
      for (const tx of [-4, 0, 4]) {
        fillBox(point, hipX + tx - 1, 0, 5, hipX + tx + 1, 2, 9, (x, y, z) => {
          if (Math.abs(x - (hipX + tx)) === 1 && z === 9) return null;
          return z >= 8 ? PAL.clawStone : paintHideDeep(x, y, z);
        });
      }
    });
  }

  const handle = rigHandle.complete();
  handle.groundOffsetY = 0;

  // --- Wave BLD-W04A: Pack-level smooth FK-grounded motion stabilizer (mesh untouched) ---
  const _origAnimate = handle.animate;
  const _smoothPos = (x, eps = 0.14) => 0.5 * (x + Math.sqrt(x * x + eps * eps)) - 0.5 * eps;
  const _rotXYZ = (vx, vy, vz, rx, ry, rz) => {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // Apply X, then Y, then Z (matches Three.js Euler 'XYZ' default)
    const y1 = vy * cx - vz * sx;
    const z1 = vy * sx + vz * cx;
    const x1 = vx;
    const x2 = x1 * cy + z1 * sy;
    const z2 = -x1 * sy + z1 * cy;
    const y2 = y1;
    return [x2 * cz - y2 * sz, x2 * sz + y2 * cz, z2];
  };
  const _footLowestY = () => {
    const p = handle.joints.pelvis;
    const r = handle.joints.root;
    if (!p || !r) return 0;
    const rootY = r.position.y;
    const pRx = p.rotation.x, pRy = p.rotation.y, pRz = p.rotation.z;
    let minY = Infinity;
    for (const s of ['L', 'R']) {
      const up = handle.joints[`leg_${s}_upper`];
      const lo = handle.joints[`leg_${s}_lower`];
      const ft = handle.joints[`leg_${s}_foot`];
      if (!up || !lo || !ft) continue;
      // Foot sole corners in foot-local space (sole at y = -5*VS, heel z = -4*VS, toe z = 9*VS)
      const soles = [
        [-4 * VOXEL_SIZE, -5 * VOXEL_SIZE, -4 * VOXEL_SIZE],
        [4 * VOXEL_SIZE, -5 * VOXEL_SIZE, -4 * VOXEL_SIZE],
        [-4 * VOXEL_SIZE, -5 * VOXEL_SIZE, 9 * VOXEL_SIZE],
        [4 * VOXEL_SIZE, -5 * VOXEL_SIZE, 9 * VOXEL_SIZE],
      ];
      for (const pt of soles) {
        let [x, y, z] = _rotXYZ(pt[0], pt[1], pt[2], ft.rotation.x, ft.rotation.y, ft.rotation.z);
        x += ft.position.x; y += ft.position.y; z += ft.position.z;
        [x, y, z] = _rotXYZ(x, y, z, lo.rotation.x, lo.rotation.y, lo.rotation.z);
        x += lo.position.x; y += lo.position.y; z += lo.position.z;
        [x, y, z] = _rotXYZ(x, y, z, up.rotation.x, up.rotation.y, up.rotation.z);
        x += up.position.x; y += up.position.y; z += up.position.z;
        [x, y, z] = _rotXYZ(x, y, z, pRx, pRy, pRz);
        const wy = rootY + p.position.y + y;
        if (wy < minY) minY = wy;
      }
    }
    return Number.isFinite(minY) ? minY : 0;
  };
  const _groundPelvis = (exact = true) => {
    const p = handle.joints.pelvis;
    if (!p) return;
    const minY = _footLowestY();
    if (exact || minY < 0) {
      p.position.y -= minY;
    }
  };
  const _resetJointsToBind = () => {
    for (const j of Object.values(handle.joints)) {
      if (!j || !j.pivotLocal) continue;
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y;
      j.position.z = j.pivotLocal.z;
      j.rotation.x = 0; j.rotation.y = 0; j.rotation.z = 0;
    }
  };

  handle.animate = function stabilizedTrollAnimate(t, clip = 'idle', params = {}) {
    const j = handle.joints;
    const key = typeof clip === 'string' ? clip : 'idle';
    if (key === 'walk' || key === 'run' || key === 'backstep') {
      _resetJointsToBind();
      const isRun = key === 'run';
      const isBack = key === 'backstep';
      const dur = isRun ? 0.85 : isBack ? 0.90 : 1.20;
      const dir = isBack ? -1 : 1;
      const ph = ((t * 2 * Math.PI) / dur) * dir;
      const sL = Math.sin(ph);
      const sR = Math.sin(ph + Math.PI);
      const hipAmp = isRun ? 0.44 : isBack ? 0.28 : 0.34;
      const kneeAmp = isRun ? 0.54 : isBack ? 0.34 : 0.40;
      const armAmp = isRun ? 0.42 : isBack ? 0.24 : 0.28;

      const lu = j.leg_L_upper, ll = j.leg_L_lower, lf = j.leg_L_foot;
      const ru = j.leg_R_upper, rl = j.leg_R_lower, rf = j.leg_R_foot;
      lu.rotation.x = -hipAmp * sL;
      ru.rotation.x = -hipAmp * sR;
      ll.rotation.x = Math.max(0, kneeAmp * _smoothPos(Math.sin(ph + 0.55)));
      rl.rotation.x = Math.max(0, kneeAmp * _smoothPos(Math.sin(ph + Math.PI + 0.55)));
      lf.rotation.x = -0.55 * (lu.rotation.x + ll.rotation.x);
      rf.rotation.x = -0.55 * (ru.rotation.x + rl.rotation.x);

      if (j.pelvis) {
        j.pelvis.rotation.x = (isRun ? 0.08 : isBack ? -0.04 : 0.03) + 0.02 * Math.sin(ph * 2);
        j.pelvis.rotation.y = (isRun ? 0.07 : 0.05) * sL;
        j.pelvis.rotation.z = (isRun ? 0.035 : 0.025) * Math.cos(ph);
      }
      if (j.torso) {
        j.torso.rotation.x = (isRun ? 0.14 : isBack ? -0.03 : 0.06) + 0.02 * Math.cos(ph * 2);
        j.torso.rotation.y = -(isRun ? 0.10 : 0.07) * sL;
      }
      if (j.neck_0) j.neck_0.rotation.x = isRun ? -0.08 : -0.03;
      if (j.head) {
        j.head.rotation.x = (isRun ? -0.06 : -0.02) + 0.03 * Math.sin(ph * 2);
        j.head.rotation.y = 0.03 * sL;
      }
      if (j.arm_L_upper) {
        j.arm_L_upper.rotation.x = armAmp * sL;
        j.arm_L_upper.rotation.z = -0.08;
      }
      if (j.arm_R_upper) {
        j.arm_R_upper.rotation.x = armAmp * sR;
        j.arm_R_upper.rotation.z = 0.08;
      }
      if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.22 - 0.18 * _smoothPos(-sL);
      if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.22 - 0.18 * _smoothPos(-sR);
      _groundPelvis(true);
      return true;
    }

    if (key === 'attack') {
      _resetJointsToBind();
      const dur = 1.42;
      const u = ((t % dur) + dur) % dur / dur;
      // Towering slow brute overhead roar-windup (0..0.54) -> crushing two-handed slam (0.44..0.92)
      const windup = u < 0.54 ? Math.sin((u / 0.54) * Math.PI) : 0;
      const strike = u >= 0.44 && u <= 0.92 ? Math.sin(((u - 0.44) / 0.48) * Math.PI) : 0;
      const env = strike * strike * (3 - 2 * strike);
      const wEnv = windup * windup * (3 - 2 * windup);

      if (j.pelvis) {
        j.pelvis.rotation.x = -0.12 * wEnv + 0.16 * env;
        j.pelvis.rotation.y = 0.14 * wEnv - 0.18 * env;
      }
      if (j.torso) {
        j.torso.rotation.x = -0.15 * wEnv + 0.18 * env;
        j.torso.rotation.y = 0.14 * wEnv - 0.15 * env;
      }
      if (j.neck_0) {
        j.neck_0.rotation.x = -0.26 * wEnv + 0.24 * env;
        j.neck_0.rotation.y = 0.16 * wEnv - 0.18 * env;
      }
      if (j.head) {
        j.head.rotation.x = -0.24 * wEnv + 0.26 * env;
        j.head.rotation.y = 0.20 * wEnv - 0.20 * env;
      }
      if (j.jaw) j.jaw.rotation.x = 0.04 + 0.50 * wEnv + 0.06 * env;
      if (j.arm_R_upper) {
        j.arm_R_upper.rotation.x = -1.32 * wEnv + 0.58 * env - 0.12;
        j.arm_R_upper.rotation.z = 0.22 * wEnv + 0.08;
      }
      if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.44 * wEnv - 0.18 * env - 0.10;
      if (j.arm_L_upper) {
        j.arm_L_upper.rotation.x = -1.26 * wEnv + 0.54 * env - 0.12;
        j.arm_L_upper.rotation.z = -0.22 * wEnv - 0.08;
      }
      if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.42 * wEnv - 0.18 * env - 0.10;
      // Planted wide-stance crouch on heavy slam impact (strictly >= 0 knee bend, zero foot pop)
      const knee = 0.08 + 0.34 * env;
      if (j.leg_L_upper) j.leg_L_upper.rotation.x = 0.10 * wEnv - 0.28 * env;
      if (j.leg_L_lower) j.leg_L_lower.rotation.x = knee;
      if (j.leg_L_foot) j.leg_L_foot.rotation.x = -(j.leg_L_upper.rotation.x + knee);
      if (j.leg_R_upper) j.leg_R_upper.rotation.x = 0.08 * wEnv - 0.22 * env;
      if (j.leg_R_lower) j.leg_R_lower.rotation.x = knee * 0.90;
      if (j.leg_R_foot) j.leg_R_foot.rotation.x = -(j.leg_R_upper.rotation.x + knee * 0.90);
      _groundPelvis(true);
      if (j.pelvis && j.pelvis.position && j.pelvis.pivotLocal) {
        j.pelvis.position.z = j.pelvis.pivotLocal.z - 0.04 * wEnv + 0.14 * env;
      }
      return true;
    }

    if (key === 'sleep') {
      _resetJointsToBind();
      const breath = Math.sin((t * 2 * Math.PI) / 4.0);
      const deep = 0.5 + 0.5 * breath;
      if (j.pelvis) j.pelvis.rotation.x = 0.06;
      if (j.torso) j.torso.rotation.x = 0.14 + 0.055 * breath;
      if (j.neck_0) j.neck_0.rotation.x = 0.16 + 0.03 * breath;
      if (j.head) {
        j.head.rotation.x = 0.20 + 0.04 * breath;
        j.head.rotation.z = 0.06 * Math.sin((t * 2 * Math.PI) / 8.0);
      }
      if (j.jaw) j.jaw.rotation.x = 0.08 + 0.06 * deep;
      if (j.arm_L_upper) { j.arm_L_upper.rotation.x = 0.18 + 0.04 * breath; j.arm_L_upper.rotation.z = -0.10; }
      if (j.arm_R_upper) { j.arm_R_upper.rotation.x = 0.18 + 0.04 * breath; j.arm_R_upper.rotation.z = 0.10; }
      if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.35;
      if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.35;
      if (j.leg_L_upper) j.leg_L_upper.rotation.x = -0.18;
      if (j.leg_L_lower) j.leg_L_lower.rotation.x = 0.34;
      if (j.leg_L_foot) j.leg_L_foot.rotation.x = -0.16;
      if (j.leg_R_upper) j.leg_R_upper.rotation.x = -0.18;
      if (j.leg_R_lower) j.leg_R_lower.rotation.x = 0.34;
      if (j.leg_R_foot) j.leg_R_foot.rotation.x = -0.16;
      _groundPelvis(true);
      return true;
    }

    const res = _origAnimate(t, clip, params);
    if (j.leg_L_lower && j.leg_L_lower.rotation.x < 0) j.leg_L_lower.rotation.x = 0;
    if (j.leg_R_lower && j.leg_R_lower.rotation.x < 0) j.leg_R_lower.rotation.x = 0;
    if (key === 'crouch') {
      _groundPelvis(true);
    } else {
      _groundPelvis(false);
    }
    return res;
  };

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
  return buildTrollEliteRig(ASSET_ID, ctx);
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildTrollEliteRig(ASSET_ID, id);
  }
  return buildTrollEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.68, y: 0, z: -0.52 }),
  max: Object.freeze({ x: 0.68, y: 2.28, z: 0.58 }),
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
  name: '霜痕巨魔首领',
  nameEn: 'Frostscar Troll Chieftain',
  lore: '沼泽溶洞与雪隘深处的巍峨霜痕巨魔首领，驼背骨棘脊峰高耸，胸背火灼焦痕间脉动荧光绿再生脉纹，身缠锈铁锁链与兽颅护肩，石骨指节巨爪摧岩裂石。',
  tags: ['creature', 'fauna', 'troll', 'elite', 'biped', 'marsh', 'cavern', 'snow_pass'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 9,
    maxHp: 136,
    ac: 16,
    speed: 8.6,
    abilities: { STR: 22, DEX: 10, CON: 21, INT: 8, WIS: 11, CHA: 10 },
    actions: ['attack_stomp', 'attack_charge', 'roar'],
    xpReward: 580,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildTrollEliteRig(ASSET_ID, {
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
  name: '霜痕巨魔首领',
  nameEn: 'Frostscar Troll Chieftain',
  lore: '沼泽溶洞与雪隘深处的巍峨霜痕巨魔首领，驼背骨棘脊峰高耸，胸背火灼焦痕间脉动荧光绿再生脉纹，身缠锈铁锁链与兽颅护肩，石骨指节巨爪摧岩裂石。',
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
  tags: Object.freeze(['creature', 'fauna', 'troll', 'elite', 'biped', 'marsh', 'cavern', 'snow_pass']),
  eyeProfile: Object.freeze({
    pupilShape: 'Round',
    nocturnalDilate: 0.35,
    nightGlow: 0.12,
    moodTint: 'sallow_amber',
  }),
  intelligenceTier: 'Medium',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'troll',
    eyeProfile: Object.freeze({
      pupilShape: 'Round',
      nocturnalDilate: 0.35,
      nightGlow: 0.12,
      moodTint: 'sallow_amber',
    }),
    intelligenceTier: 'Medium',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_stomp', 'roar']),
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
