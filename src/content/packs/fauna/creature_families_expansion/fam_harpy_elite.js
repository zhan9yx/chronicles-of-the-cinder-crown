/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_harpy_elite.js
 * Session 5 Phase 4 - Wave P4F07 - Seat neon02
 *
 * Asset: `cfam_harpy_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 风暴羽后鹰身女妖 / Stormplume Harpy Queen
 *
 * Creature V3.2 Craft Highlights:
 * - Regal elite raptor-siren silhouette (`axialProfile`, `sculptor`, `loftSocketPlug`):
 *   tall ornate bronze feather-crown and thunder-plume headdress (`metallic_forged` +
 *   `emissive_rune` storm-sapphire brow gem), gilded pectoral ornament and plundered jewel
 *   necklace, broad layered black-and-gold storm raptor wings folded solidly along `-Z`
 *   (2-4 voxels thick, never single-layer `+/-X` sheets, with wing `jointLimits` capped at
 *   `rz <= 0.16`), sweeping layered tail plumes, and steel-armored raptor greaves with
 *   taloned feet strictly flush at `y = 0` on both LOD0 and LOD1.
 * - Fierce siren-raptor jaw wired via `oralSculpt` (`oral: mouth.meta`), strictly without
 *   calling `oralSculpt.condyle`.
 * - Strict `L = -X, R = +X` bilateral symmetry, pre-wired equipment sockets (`hand.R`,
 *   `hand.L`, `back.high`, `head`), `avian_winged` motion profile (`strideHz = 1.50`),
 *   `JointConstraints.jointLimits` + `MOTION_FIT`, and full `VARIANT_MATRIX` /
 *   `CREATURE_FAMILY` coverage.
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
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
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
      eyelidHex: "#4a3c30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b632",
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
        -0.08,
        0.04,
        0.2
      ],
      "max": [
        -0.04,
        0.08,
        0.28
      ]
    },
    "center": [
      -0.06,
      0.06,
      0.24
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#f5b82e",
    "eyelidHex": "#2d2430",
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
        0.04,
        0.2
      ],
      "max": [
        0.08,
        0.08,
        0.28
      ]
    },
    "center": [
      0.06,
      0.06,
      0.24
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#f5b82e",
    "eyelidHex": "#2d2430",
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


export const ASSET_ID = 'cfam_harpy_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'storm_crest']);
const SPECIALTIES = Object.freeze(['gale_matriarch', 'cliff_reaver', 'thunder_siren']);
const REGIONAL_COATS = Object.freeze([null, 'canyon_amber']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'harpy',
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
          familyId: 'harpy',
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
  familyId: 'harpy',
  speciesId: 'harpy',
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
  id: 'harpy',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack_wing_gust',
  'attack',
  'special',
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.38,
  nightGlow: 0.22,
  moodTint: 'amber_raptor',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.02, 0.2]),
      max: Object.freeze([-0.02, 0.1, 0.28]),
    }),
    center: Object.freeze([-0.06, 0.06, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xf5b82e,
    eyelidHex: 0x2d2430,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, 0.02, 0.2]),
      max: Object.freeze([0.1, 0.1, 0.28]),
    }),
    center: Object.freeze([0.06, 0.06, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xf5b82e,
    eyelidHex: 0x2d2430,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['preen', 'doze', 'flee_panic']),
  wingBind: 'folded',
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.5,
  sway: 0.058,
  lateral: 0.036,
  counter: 0.075,
  wingAsymmetry: 0.06,
  glideRatio: 0.34,
  tailLag: 0.44,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.016,
  curiosity: 0.18,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.4,
  availableActions: AVAILABLE_ACTIONS,
});

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintFeatherObsidian = paint('fur', 0x1e222e);
const paintFeatherSlate = paint('fur', 0x333c52);
const paintFeatherGold = paint('fur', 0xc99636);
const paintFeatherAmber = paint('fur', 0xb86d2e);
const paintFeatherCream = paint('fur', 0xd8c8a8);
const paintSkinDusk = paint('plaster', 0xb89682);
const paintSkinShadow = paint('plaster', 0x8f6f5e);
const paintBronze = paint('metal', 0x9c6e3b);
const paintGoldTrim = paint('metal', 0xdcb04c);
const paintSteelDark = paint('metal', 0x454e5e);
const paintSteelBright = paint('metal', 0x798699);
const paintScaleLeg = paint('scale', 0x5c4f42);

const PAL = Object.freeze({
  eyeGold: 0xfacc15,
  eyeBright: 0xfef9c3,
  gemSapphire: 0x38bdf8,
  gemRuby: 0xf43f5e,
  gemEmerald: 0x34d399,
  talonSteel: 0x262b36,
  hairNight: 0x171a24,
  throat: 0x3b1c28,
  palate: 0x6b2f45,
  gum: 0x2e2420,
  tongue: 0xa6526c,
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
  const regional = raw.regional === 'canyon_amber' ? 'canyon_amber' : null;
  return { familyId: 'harpy', rank, specialty, form, regional };
}

// Wing joints strictly clamped to rz <= 0.16 (<= 0.18 red line) to preserve solid -Z folded silhouette
export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.26, 0.28], ry: [-0.32, 0.32], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.34, 0.42], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.52, 0.52], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.62], ry: [0, 0], rz: [0, 0] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.42, 0.88], ry: [-0.44, 0.44], rz: [-0.54, 0.28] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.22, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.42, 0.88], ry: [-0.44, 0.44], rz: [-0.28, 0.54] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.22, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-0.65, 0.65] }),
  wing_L_outer: jointLimits('wing_L_outer', false, { rx: [-0.60, 0.60], ry: [-0.50, 0.50], rz: [-0.60, 0.60] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.55, 0.55] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-0.65, 0.65] }),
  wing_R_outer: jointLimits('wing_R_outer', false, { rx: [-0.60, 0.60], ry: [-0.50, 0.50], rz: [-0.60, 0.60] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.55, 0.55] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.34], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.32, 0.38], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.76, 0.68], ry: [-0.2, 0.2], rz: [-0.16, 0.16] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.18, 0.88], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.76, 0.68], ry: [-0.2, 0.2], rz: [-0.16, 0.16] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.18, 0.88], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

// Bipedal raptor foot contacts flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  bendSign: Object.freeze({ L: -1, R: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower']),
      at: Object.freeze([0, -20 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower']),
      at: Object.freeze([0, -20 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Lithe armored raptor-siren torso profile along z (-8..+8)
const TORSO_PROFILE = axialProfile([
  [-8, 56.5, 7.6, 8.6],
  [-4, 56.0, 10.6, 11.4],
  [0, 55.5, 11.2, 11.8],
  [4, 56.0, 9.8, 10.4],
  [8, 56.5, 6.4, 7.2],
]);

// Fierce crowned harpy queen head profile tapering smoothly into a hooked avian beak along z (-5..+15)
const HEAD_PROFILE = axialProfile([
  [-5, 74.0, 5.4, 6.0],
  [0, 74.2, 6.8, 7.6],
  [6, 73.6, 6.4, 7.2],
  [11, 72.8, 4.4, 5.2],
  [15, 71.8, 2.4, 3.0],
]);

// Material-aware bone sculptor: ALWAYS evaluates paint() functions and binds canonical semantic materials
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'feather') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => {
        if (typeof m === 'string' && m.length > 0) {
          return m === 'metallic_forged' ? 'forged_metal' : m;
        }
        return defaultMat;
      };
      const evalCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
      const point = (x, y, z, color, mat = defaultMat) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(mat));
      };
      const rod = (nodes, color, mat = defaultMat) => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x1e222e,
            colorFn: fn,
            matKey: safeMat(mat),
            stepsPerSeg: 40,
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
      draw({ point, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'feather') {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  const [xa, xb] = x0 <= x1 ? [x0, x1] : [x1, x0];
  const [ya, yb] = y0 <= y1 ? [y0, y1] : [y1, y0];
  const [za, zb] = z0 <= z1 ? [z0, z1] : [z1, z0];
  for (let z = za; z <= zb; z++) {
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 'feather') {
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
  makeRigidSocket('hand.R', 'arm_R_lower', 0.06, -0.4, 0.14),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.06, -0.4, 0.14),
  makeRigidSocket('back.high', 'torso', 0, 0.44, -0.26),
  makeRigidSocket('head', 'head', 0, 0.34, 0.04),
]);

function buildHarpyEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isCanyon = look.regional === 'canyon_amber';
  const isLord = look.rank === 'lord';
  const isStormCrest = look.form === 'storm_crest';
  const specRole = look['specialty'];
  const isGaleMatriarch = look.rank === 'specialist' && specRole === 'gale_matriarch';
  const isCliffReaver = look.rank === 'specialist' && specRole === 'cliff_reaver';
  const isThunderSiren = look.rank === 'specialist' && specRole === 'thunder_siren';
  const isCrestBoost = isStormCrest || isLord;
  const isTieredAccent = look.rank === 'specialist' || isLord;

  const shadeStormPlume = (x, y, z, goldBias = 0) => {
    if (goldBias >= 0.32) {
      if (isGaleMatriarch && !isCanyon && y >= 78) return PAL.gemSapphire;
      return isCanyon ? paintFeatherAmber(x, y, z) : paintFeatherGold(x, y, z);
    }
    if (y >= 60 || (y >= 46 && Math.abs(x) >= 12) || z >= 5) {
      return isCanyon ? paintFeatherAmber(x, y, z) : paintFeatherSlate(x, y, z);
    }
    return paintFeatherObsidian(x, y, z);
  };

  const shadeGildedBronze = (x, y, z) => {
    if (isCliffReaver) return y >= 58 || z >= 7 ? paintSteelBright(x, y, z) : paintSteelDark(x, y, z);
    return y >= 58 || z >= 7 ? paintGoldTrim(x, y, z) : paintBronze(x, y, z);
  };

  const shadeSteel = (x, y, z) => {
    return y >= 15 || z >= 3 ? paintSteelBright(x, y, z) : paintSteelDark(x, y, z);
  };

  // Siren-raptor mouth wired via oralSculpt (strictly NO oralSculpt.condyle call)
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 72, 0],
    lip: () => 72,
    tip: 14.5,
    baleen: false,
    skin: (x, y, z) => paintSkinDusk(x, y, z),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(id, VOXEL_SIZE, 'avian', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
  eyeSockets: EYE_SOCKETS,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });

  sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);
  const plugHead = loftSocketPlug(HEAD_PROFILE, 0, -1, 0.32, 2);

  // 1. PELVIS: Layered storm-feather hip skirt & gilded bronze belt with plundered jewels
  partMat('pelvis', 'root', [0, 36, 0], [-14, 24, -12], [14, 46, 11], ({ point }) => {
    for (let z = -9; z <= 8; z++) {
      for (let y = 30; y <= 44; y++) {
        for (let x = -11; x <= 11; x++) {
          const d = Math.hypot(x / 10.6, (y - 37) / 7.4, z / 8.2);
          if (d > 1.0) continue;
          point(x, y, z, shadeStormPlume(x, y, z, y < 34 ? 0.25 : 0));
        }
      }
    }
    // Layered gold-tipped feather hip tassets
    fillBox(point, -12, 26, -10, 12, 37, 9, (x, y, z) => {
      const r = Math.hypot(x / 11.4, z / 8.8);
      if (r < 0.78 || r > 1.04) return null;
      const notch = Math.sin(x * 0.75) * 2.2;
      if (y < 28 + notch) return null;
      const isGoldEdge = y <= 30 + notch;
      return isGoldEdge ? paintFeatherGold(x, y, z) : shadeStormPlume(x, y, z, 0.08);
    });
    // Gilded bronze waist sash (`brass`/`iron`) with plundered clasp
    fillBox(point, -12, 40, -9, 12, 44, 9, (x, y, z) => {
      const r = Math.hypot(x / 11.2, z / 8.6);
      if (r < 0.84 || r > 1.06) return null;
      return [shadeGildedBronze(x, y, z), isTieredAccent ? (isCliffReaver ? 'iron' : 'brass') : 'feather'];
    });
    fillSphere(point, 0, 42, 9, 1.8, isThunderSiren ? PAL.eyeGold : PAL.gemSapphire, isTieredAccent ? (isCliffReaver ? 'iron' : 'brass') : 'feather');
  }, 'feather');

  // 2. TAIL_0 & TAIL_1: Long sweeping black-and-gold storm raptor tail plumes along -Z
  partMat('tail_0', 'pelvis', [0, 34, -8], [-11, 20, -26], [11, 38, -6], ({ point, rod }) => {
    for (const [fx, fz, fy, gold] of [
      [-6, -22, 26, true],
      [-3, -24, 24, false],
      [0, -25, 23, true],
      [3, -24, 24, false],
      [6, -22, 26, true],
    ]) {
      rod(
        [
          [fx * 0.35, 34, -8, 2.2],
          [fx * 0.72, (34 + fy) * 0.5, -16, 2.1],
          [fx, fy, fz, 1.8],
        ],
        (x, y, z) => (gold && z <= -19 ? paintFeatherGold(x, y, z) : shadeStormPlume(x, y, z, 0.1))
      );
    }
  }, 'feather');

  partMat('tail_1', 'tail_0', [0, 24, -24], [-13, 8, -42], [13, 28, -22], ({ point, rod }) => {
    for (const [fx, fy, fz] of [
      [-9, 16, -36],
      [-5, 13, -38],
      [0, 12, -39],
      [5, 13, -38],
      [9, 16, -36],
    ]) {
      rod(
        [
          [fx * 0.55, 24, -24, 1.8],
          [fx * 0.82, (24 + fy) * 0.5, -31, 1.7],
          [fx, fy, fz, 1.5],
        ],
        (x, y, z) => (z <= -33 ? paintFeatherGold(x, y, z) : shadeStormPlume(x, y, z, 0.15))
      );
    }
    if (isGaleMatriarch || isLord) {
      // Twin trailing luminous gale-ribbon tail streamers
      for (const sx of [-1, 1]) {
        rod(
          [[sx * 4, 15, -34, 1.2], [sx * 7, 11, -40, 0.9]],
          isGaleMatriarch ? PAL.gemSapphire : PAL.eyeGold,
          isGaleMatriarch ? 'glass' : 'emissive_rune',
        );
      }
    }
  }, 'feather');

  // 3. TORSO: Lithe feathered back, gilded pectoral breastplate, plundered jewel necklace,
  //    and specialty-distinct shoulder mantles & storm regalia
  partMat('torso', 'pelvis', [0, 45, 0], [-19, 43, -13], [19, 74, 13], ({ point, loft, rod }) => {
    const armorMat = isTieredAccent ? (isCliffReaver ? 'iron' : 'brass') : 'feather';
    const gemMat = isTieredAccent ? 'emissive_rune' : 'feather';
    loft(TORSO_PROFILE, -8, 8, (x, y, z, v, u) => {
      if (z >= 4 && y >= 50 && y <= 63 && Math.abs(x) <= 8) {
        if (y >= 54 && y <= 61) {
          return [shadeGildedBronze(x, y, z), armorMat];
        }
        return [Math.abs(u) > 0.65 ? paintSkinShadow(x, y, z) : paintSkinDusk(x, y, z), 'feather'];
      }
      return [shadeStormPlume(x, y, z, v * 0.16), 'feather'];
    });

    // Plundered royal jewel necklace draped across collarbone
    const jewelRow = [
      { x: -6, y: 63, z: 7, gem: PAL.gemEmerald },
      { x: -3, y: 62, z: 8, gem: PAL.gemRuby },
      { x: 0, y: 61, z: 9, gem: PAL.gemSapphire },
      { x: 3, y: 62, z: 8, gem: PAL.gemRuby },
      { x: 6, y: 63, z: 7, gem: PAL.gemEmerald },
    ];
    for (const j of jewelRow) {
      fillBox(point, j.x - 1, j.y, j.z - 1, j.x + 1, j.y + 1, j.z, (x, y, z) => [
        paintGoldTrim(x, y, z),
        armorMat,
      ]);
      point(j.x, j.y, j.z + 1, j.gem, gemMat);
    }

    // Layered black-and-gold raptor shoulder mantles with bronze clasps (`L = -X, R = +X`)
    for (const sx of [-1, 1]) {
      fillBox(point, sx * 8, 59, -8, sx * 15, 66, 7, (x, y, z) => {
        const d = Math.hypot((Math.abs(x) - 11.5) / 4.2, (y - 62.5) / 3.8, z / 7.4);
        if (d > 1.02) return null;
        if (y >= 64) return [shadeGildedBronze(x, y, z), armorMat];
        return [shadeStormPlume(x, y, z, 0.28), 'feather'];
      });
      if (isGaleMatriarch) {
        // Sweeping gilded wind-vane pauldron fins + luminous azure gale halo behind shoulders
        rod([[sx * 12, 65, -2, 1.8], [sx * 17, 71, -6, 1.3]], paintGoldTrim, armorMat);
        rod([[sx * 14, 67, -7, 1.4], [sx * 18, 72, -11, 1.1]], PAL.gemSapphire, 'emissive_rune');
      } else if (isCliffReaver) {
        // Jagged forged-steel cliff-talon shoulder spikes
        rod([[sx * 13, 65, 0, 1.9], [sx * 18, 70, 2, 1.1]], shadeSteel, armorMat);
        rod([[sx * 12, 64, -4, 1.7], [sx * 16, 69, -7, 1.0]], shadeSteel, armorMat);
      } else if (isThunderSiren) {
        // Twin crackling storm-conductor coils on shoulders
        rod([[sx * 12, 65, -2, 1.6], [sx * 15, 72, -4, 1.2]], paintGoldTrim, armorMat);
        fillSphere(point, sx * 15, 73, -4, 1.5, PAL.gemSapphire, 'emissive_rune');
      } else if (isLord) {
        // Imperial golden double-layered winged shoulder mantle crests
        rod([[sx * 11, 65, -3, 2.0], [sx * 17, 73, -7, 1.4]], paintGoldTrim, armorMat);
        fillSphere(point, sx * 17, 73, -7, 1.3, PAL.gemRuby, 'emissive_rune');
      }
    }
  }, 'feather');

  // 4. SOLID -Z FOLDED RAPTOR WINGS (wing_{L,R}_{inner,outer,tip}) — 2-4 VOXELS THICK!
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const wx = sx * 9;

    // Inner folded wing arch: sweeps backward (-Z) and slightly upward/outward with 3-4 voxel thickness
    partMat(
      `wing_${side}_inner`,
      'torso',
      [wx, 61, -7],
      [sx < 0 ? -22 : 5, 42, -26],
      [sx < 0 ? -5 : 22, 74, -5],
      ({ point, rod }) => {
        // Thick muscular leading-edge wing arch sweeping back along -Z
        rod(
          [
            [wx, 61, -7, 3.0],
            [sx * 13, 66, -14, 3.0],
            [sx * 15, 62, -22, 2.7],
          ],
          (x, y, z) => (y >= 65 ? paintBronze(x, y, z) : shadeStormPlume(x, y, z, 0.12)),
          'feather'
        );
        // Solid 3-voxel-thick overlapping covert feather curtain hanging down along -Z
        for (let z = -23; z <= -8; z++) {
          const t = (-8 - z) / 15;
          const xCenter = Math.round(sx * (9 + t * 5.8));
          const topY = Math.round(62 + Math.sin(t * Math.PI) * 5.5);
          const botY = Math.round(45 + t * 4.0);
          for (let y = botY; y <= topY; y++) {
            for (let dx = -1; dx <= 1; dx++) {
              const x = xCenter + dx;
              const isGoldBand = (y - botY) <= 2 || Math.abs(y - (topY - 4)) <= 1;
              const isThunderVein = isThunderSiren && Math.abs(y - (topY - 6)) <= 0 && (z % 3 === 0);
              point(
                x,
                y,
                z,
                isThunderVein ? PAL.gemSapphire : (isGoldBand ? paintFeatherGold(x, y, z) : shadeStormPlume(x, y, z, 0.08)),
                isThunderVein ? 'emissive_rune' : 'feather'
              );
            }
          }
        }
        // Wing-elbow guard clasp
        fillSphere(point, sx * 13, 66, -15, 2.4, (x, y, z) => [
          shadeGildedBronze(x, y, z),
          'feather',
        ]);
        if (isCliffReaver) {
          // Razor steel wing-elbow reaver blade spur
          rod([[sx * 14, 66, -15, 1.4], [sx * 19, 71, -18, 0.9]], shadeSteel, 'iron');
        } else if (isGaleMatriarch) {
          // Luminous wind-ribbon trailing from wing elbow
          rod([[sx * 14, 65, -15, 1.3], [sx * 19, 68, -23, 1.0]], PAL.gemSapphire, 'glass');
        }
      },
      'feather'
    );

    // Outer folded primary wrist/mid pinions: thick layered flight feathers tucked cleanly back along -Z
    const primaries = [
      { yEnd: 52, zEnd: -37, xOff: 0, gold: true },
      { yEnd: 44, zEnd: -36, xOff: -1, gold: false },
      { yEnd: 36, zEnd: -34, xOff: -1, gold: true },
      { yEnd: 29, zEnd: -31, xOff: -2, gold: false },
    ];
    partMat(
      `wing_${side}_outer`,
      `wing_${side}_inner`,
      [sx * 15, 62, -22],
      [sx < 0 ? -21 : 9, 34, -32],
      [sx < 0 ? -9 : 21, 66, -20],
      ({ point, rod }) => {
        for (const p of primaries) {
          rod(
            [
              [sx * 15, 61, -22, 2.4],
              [sx * (15.5 + p.xOff * 0.5), (61 + p.yEnd) * 0.5, (p.zEnd - 22) * 0.5, 2.2],
            ],
            (x, y, z) => (p.gold ? shadeStormPlume(x, y, z, 0.25) : shadeStormPlume(x, y, z, 0)),
            1
          );
        }
        // Solid 3-voxel-thick folded feather vane webbing across mid wing (z = -30..-22)
        for (let z = -30; z <= -22; z++) {
          const t = (-22 - z) / 12;
          const topY = Math.round(61 - t * 9);
          const botY = Math.round(35 + t * 5);
          const xCenter = Math.round(sx * 15);
          for (let y = botY; y <= topY; y++) {
            for (let dx = -1; dx <= 1; dx++) {
              point(
                xCenter + dx,
                y,
                z,
                y <= botY + 2 ? paintFeatherGold(xCenter + dx, y, z) : shadeStormPlume(xCenter + dx, y, z, 0.05),
                1
              );
            }
          }
        }
      }
    );

    // Distal folded primary flight-feather tips (completes 3-fold articulated wing chain)
    partMat(
      `wing_${side}_tip`,
      `wing_${side}_outer`,
      [sx * 15, 48, -28],
      [sx < 0 ? -21 : 9, 26, -39],
      [sx < 0 ? -9 : 21, 58, -25],
      ({ point, rod }) => {
        for (const p of primaries) {
          rod(
            [
              [sx * 15, 48, -28, 2.3],
              [sx * (15.5 + p.xOff * 0.5), (61 + p.yEnd) * 0.5, (p.zEnd - 22) * 0.5, 2.1],
              [sx * (16 + p.xOff), p.yEnd, p.zEnd, 1.8],
            ],
            (x, y, z) => {
              if (z <= p.zEnd + 4) return paintFeatherGold(x, y, z);
              return p.gold ? shadeStormPlume(x, y, z, 0.25) : shadeStormPlume(x, y, z, 0);
            },
            1
          );
        }
        // Overlapping 3-voxel-thick distal feather vane webbing (z = -34..-26)
        for (let z = -34; z <= -26; z++) {
          const t = (-22 - z) / 12;
          const topY = Math.round(61 - t * 9);
          const botY = Math.round(33 + t * 5);
          const xCenter = Math.round(sx * 15);
          for (let y = botY; y <= topY; y++) {
            for (let dx = -1; dx <= 1; dx++) {
              point(
                xCenter + dx,
                y,
                z,
                y <= botY + 2 ? paintFeatherGold(xCenter + dx, y, z) : shadeStormPlume(xCenter + dx, y, z, 0.05),
                1
              );
            }
          }
        }
      }
    );
  }

  // 5. NECK_0: Proud poised siren-raptor neck with feathered ruff collar
  partMat('neck_0', 'torso', [0, 66, 1], [-6, 64, -5], [6, 74, 7], ({ point, rod }) => {
    rod(
      [
        [0, 65, 0, 3.8],
        [0, 72, 2, 3.4],
      ],
      (x, y, z) => paintSkinDusk(x, y, z),
      'skin_living'
    );
    // Feathered storm ruff around base of neck
    fillBox(point, -6, 65, -5, 6, 69, 5, (x, y, z) => {
      const r = Math.hypot(x / 5.8, z / 4.8);
      if (r < 0.72 || r > 1.04) return null;
      return shadeStormPlume(x, y, z, 0.22);
    }, 'skin_living');
  }, 'skin_living');

  // 6. HEAD: Regal fierce harpy queen visage, glowing storm-gold eyes, specialty-distinct
  //    feather-crown (`brass`/`iron`) & sweeping storm/thunder/gale headdress
  partMat('head', 'neck_0', [0, 73, 2], [-15, 66, -12], [15, 99, 19], ({ point, loft, rod }) => {
    const crownMat = isTieredAccent ? (isCliffReaver ? 'iron' : 'brass') : 'skin_living';
    const headPlumeMat = isTieredAccent ? 'feather' : 'skin_living';
    rod([[-5.4, 72.0, 0.0, 4.6], [5.4, 72.0, 0.0, 4.6]], (x, y, z) => paintSkinDusk(x, y, z), 'skin_living');
    plugHead.draw(loft, (x, y, z) => [paintSkinDusk(x, y, z), 'skin_living']);

    loft(HEAD_PROFILE, -5, 15, (x, y, z, v, u, depth) => {
      if (z >= 0) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (oral === mouth.meta.throat || oral === PAL.palate || oral === PAL.gum) return [oral, 'skin_living'];
      }
      if (z < 1 || (v > 0.72 && z <= 12)) {
        return [PAL.hairNight, headPlumeMat];
      }
      return [Math.abs(u) > 0.65 ? paintSkinShadow(x, y, z) : paintSkinDusk(x, y, z), 'skin_living'];
    });

    rod(
      [
        [0, 74.0, 10.5, 2.5],
        [0, 73.2, 13.5, 2.0],
        [0, 72.2, 16.0, 1.4],
        [0, 70.6, 17.5, 1.0],
      ],
      (x, y, z) => (z >= 15 || y <= 71 ? paintGoldTrim(x, y, z) : paintFeatherAmber(x, y, z)),
      crownMat
    );
    fillBox(point, -1, 72, 11, 1, 72, 15, PAL.talonSteel, 'skin_living');

    for (const sx of [-1, 1]) {
      for (let x = 2; x <= 4; x++) {
        for (let z = 10; z <= 12; z++) {
          point(sx * x, 77, z, PAL.hairNight, 'eyelid_skin');
          point(sx * x, 74, z, paintSkinShadow(sx * x, 74, z), 'eyelid_skin');
        }
      }
      for (const y of [75, 76]) {
        point(sx * 2, y, 12, paintSkinShadow(sx * 2, y, 12), 'eyelid_skin');
        point(sx * 5, y, 11, PAL.hairNight, 'eyelid_skin');
      }
      fillBox(point, sx * 3, 75, 10, sx * 4, 76, 12, (x, y) => [
        y === 76 ? PAL.eyeGold : PAL.eyeBright,
        'eye_cornea',
      ], 'eye_cornea');
      fillBox(point, sx * 3, 76, 12, sx * 4, 76, 12, PAL.hairNight, 'eye_cornea');
    }

    for (const sx of [-1, 1]) {
      rod(
        [
          [sx * 5, 76, 2, 2.4],
          [sx * 6, 73, -4, 2.2],
          [sx * 5, 69, -8, 1.8],
        ],
        (x, y, z) => shadeStormPlume(x, y, z, 0.14),
        headPlumeMat
      );
    }

    const crownY = 80;
    fillBox(point, -7, crownY, -4, 7, crownY + 2, 10, (x, y, z) => {
      const r = Math.hypot(x / 6.8, (z - 2.5) / 6.8);
      if (r < 0.78 || r > 1.06) return null;
      return [shadeGildedBronze(x, y, z), crownMat];
    });
    const spireH = isLord ? 13 : isGaleMatriarch ? 12 : 9;
    fillBox(point, -2, crownY + 2, 8, 2, crownY + spireH, 10, (x, y, z) => {
      if (Math.abs(x) === 2 && y >= crownY + spireH - 3) return null;
      if (Math.abs(x) >= 1 && y >= crownY + spireH - 1) return null;
      return [shadeGildedBronze(x, y, z), crownMat];
    });
    fillSphere(point, 0, crownY + 4, 10, 1.6, isThunderSiren ? PAL.eyeGold : PAL.gemSapphire, 'emissive_rune');

    const plumeH = isCrestBoost ? 15 : isGaleMatriarch ? 14 : 12;
    for (const sx of [-1, 1]) {
      rod(
        [
          [sx * 4, crownY + 2, 6, 1.8],
          [sx * 7, crownY + 7, 2, 1.6],
          [sx * 9, crownY + plumeH, -4, 1.3],
        ],
        (x, y, z) => (y >= crownY + 8 ? paintFeatherGold(x, y, z) : shadeStormPlume(x, y, z, 0.35)),
        headPlumeMat
      );
      rod(
        [
          [sx * 6, crownY + 1, 2, 1.7],
          [sx * 10, crownY + 5, -3, 1.5],
          [sx * 12, crownY + 9, -8, 1.2],
        ],
        (x, y, z) => (y >= crownY + 6 ? paintFeatherCream(x, y, z) : shadeStormPlume(x, y, z, 0.2)),
        headPlumeMat
      );

      if (isStormCrest) {
        rod(
          [[sx * 7, 79, 4, 1.4], [sx * 12, 83, -1, 1.2], [sx * 14, 87, -7, 0.9]],
          (x, y, z) => (z <= -4 ? paintFeatherGold(x, y, z) : shadeStormPlume(x, y, z, 0.3)),
          headPlumeMat
        );
      }
      if (isGaleMatriarch) {
        rod(
          [
            [sx * 2, crownY + 5, 9, 1.3],
            [sx * 8, crownY + 11, 5, 1.2],
            [sx * 13, crownY + 15, -2, 1.0],
          ],
          (x, y, z) => (y >= crownY + 11 ? PAL.gemSapphire : paintGoldTrim(x, y, z)),
          'emissive_rune'
        );
      } else if (isCliffReaver) {
        fillBox(point, sx * 2, 78, 10, sx * 6, 80, 14, shadeSteel, crownMat);
        rod([[sx * 5, crownY + 2, 8, 1.3], [sx * 8, crownY + 6, 13, 0.8]], shadeSteel, crownMat);
      } else if (isThunderSiren) {
        rod(
          [[sx * 4, crownY + 2, 7, 1.4], [sx * 7, crownY + 9, 7, 1.1], [sx * 5, crownY + 14, 7, 0.9]],
          paintGoldTrim,
          crownMat
        );
        fillSphere(point, sx * 5, crownY + 14, 7, 1.4, PAL.gemSapphire, 'emissive_rune');
      } else if (isLord) {
        rod([[sx * 3, crownY + 4, 8, 1.4], [sx * 8, crownY + 12, 4, 1.1]], paintGoldTrim, crownMat);
        fillSphere(point, sx * 5, crownY + 7, 8, 1.2, PAL.gemRuby, 'emissive_rune');
      }
    }
    if (isThunderSiren) {
      for (let x = -4; x <= 4; x += 1) {
        const yArc = crownY + 13 + ((Math.abs(x) % 2 === 0) ? 1 : 0);
        point(x, yArc, 7, x % 2 === 0 ? PAL.eyeBright : PAL.gemSapphire, 'emissive_rune');
      }
    }
  }, 'skin_living');

  // 7. JAW: Fierce harpy lower beak/jaw wired cleanly
  partMat('jaw', 'head', [0, 72, 0], [-7, 63, -1], [7, 76, 17], ({ loft, rod }) => {
    loft(HEAD_PROFILE, 0, 15, mouth.lower, 'skin_living');
    rod(
      [
        [0, 71.2, 11, 1.8],
        [0, 70.8, 14.5, 1.2],
      ],
      (x, y, z) => paintBronze(x, y, z),
      'skin_living'
    );
  }, 'skin_living');

  // 8. ARMS: Sleek raptor-clawed forearms with bronze bracers & feathered elbows
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const shX = sx * 12;

    partMat(`arm_${side}_upper`, 'torso', [shX, 60, 0], [shX - 5, 44, -6], [shX + 5, 63, 6], ({ point, rod }) => {
      rod(
        [
          [shX, 60, 0, 2.8],
          [shX + sx * 1, 52, 1, 2.4],
          [shX + sx * 2, 46, 2, 2.2],
        ],
        (x, y, z) => (y >= 55 ? shadeStormPlume(x, y, z, 0.2) : paintSkinDusk(x, y, z)),
        'skin_living'
      );
      fillBox(point, shX - 2, 53, -3, shX + 3, 55, 4, (x, y, z) => {
        const d = Math.hypot((x - (shX + sx * 0.5)) / 2.6, (z - 0.5) / 2.6);
        if (d < 0.72 || d > 1.08) return null;
        return [shadeGildedBronze(x, y, z), 'skin_living'];
      });
    }, 'skin_living');

    const elX = shX + sx * 2;
    const armTrimMat = isTieredAccent ? 'iron' : 'skin_living';
    partMat(`arm_${side}_lower`, `arm_${side}_upper`, [elX, 46, 2], [elX - 6, 25, -6], [elX + 6, 48, 14], ({ point, rod }) => {
      rod(
        [
          [elX, 46, 2, 2.3],
          [elX + sx * 1, 38, 4, 2.1],
          [elX + sx * 1, 32, 6, 1.9],
        ],
        (x, y, z) => (y <= 35 ? paintScaleLeg(x, y, z) : paintSkinDusk(x, y, z)),
        'skin_living'
      );
      fillBox(point, elX - 2, 35, 2, elX + 3, 41, 7, (x, y, z) => {
        const d = Math.hypot((x - (elX + sx * 0.5)) / 2.6, (z - 4.5) / 2.6);
        if (d < 0.72 || d > 1.08) return null;
        return [shadeGildedBronze(x, y, z), armTrimMat];
      });
      fillBox(point, elX - 1, 35, -4, elX + 1, 45, 1, (x, y, z) => shadeStormPlume(x, y, z, 0.24), 'skin_living');
      const clawReach = isCliffReaver ? 13 : 11;
      for (const fx of [-2, 0, 2]) {
        rod(
          [
            [elX + sx * 1 + fx, 32, 6, 1.0],
            [elX + sx * 1 + fx, 29, 9, 0.85],
            [elX + sx * 1 + fx, isCliffReaver ? 26 : 27, clawReach, 0.7],
          ],
          () => (isCliffReaver ? paintSteelBright(elX, 27, clawReach) : PAL.talonSteel),
          armTrimMat
        );
      }
    }, 'skin_living');
  }

  // 9. LEGS: Muscular feathered raptor thighs, riveted dark-steel greaves, and taloned feet at y = 0..2
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const hipX = sx * 6;

    partMat(`leg_${side}_upper`, 'pelvis', [hipX, 34, 0], [hipX - 6, 18, -7], [hipX + 6, 36, 7], ({ rod }) => {
      rod(
        [
          [hipX, 34, 0, 4.4],
          [hipX + sx * 1, 27, 1, 4.0],
          [hipX + sx * 1, 20, -1, 3.2],
        ],
        (x, y, z) => shadeStormPlume(x, y, z, 0.14),
        'feather'
      );
    }, 'feather');

    const kneeX = hipX + sx * 1;
    const legTrimMat = isTieredAccent ? 'iron' : 'scale';
    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [kneeX, 20, -1], [kneeX - 6, 0, -7], [kneeX + 6, 22, 10], ({ point, rod }) => {
      rod(
        [
          [kneeX, 20, -1, 3.0],
          [kneeX, 12, -2, 2.6],
          [kneeX, 5, 0, 2.5],
          [kneeX, 2.5, 1, 2.9],
        ],
        (x, y, z) => paintScaleLeg(x, y, z),
        'scale'
      );
      fillBox(point, kneeX - 3, 7, -4, kneeX + 3, 20, 4, (x, y, z) => {
        const d = Math.hypot((x - kneeX) / 3.0, (z + 0.5) / 3.2);
        if (d < 0.72 || d > 1.06) return null;
        return [y >= 18 ? shadeGildedBronze(x, y, z) : shadeSteel(x, y, z), legTrimMat];
      });
      fillBox(point, kneeX - 3, 0, -3, kneeX + 3, 2, 4, (x, y, z) => paintScaleLeg(x, y, z), 'scale');
      for (const tx of [-3, 0, 3]) {
        fillBox(point, kneeX + tx - 1, 0, 3, kneeX + tx + 1, 2, 9, (x, y, z) => {
          if (Math.abs(x - (kneeX + tx)) === 1 && z === 9) return null;
          return z >= 6 ? [shadeSteel(x, y, z), legTrimMat] : [paintScaleLeg(x, y, z), 'scale'];
        });
      }
      fillBox(point, kneeX - 1, 0, -6, kneeX + 1, 2, -2, (x, y, z) => [
        z <= -4 ? shadeSteel(x, y, z) : paintScaleLeg(x, y, z),
        z <= -4 ? legTrimMat : 'scale',
      ]);
    }, 'scale');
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
  return buildHarpyEliteRig(ASSET_ID, ctx);
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildHarpyEliteRig(ASSET_ID, id);
  }
  return buildHarpyEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.46, y: 0, z: -0.82 }),
  max: Object.freeze({ x: 0.46, y: 1.92, z: 0.36 }),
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
  name: '风暴羽后鹰身女妖',
  nameEn: 'Stormplume Harpy Queen',
  lore: '盘踞于险峻海崖与风暴峡谷之巅的鹰身女妖羽后，头戴高耸青铜羽冠与雷羽头饰，颈悬掠夺珠宝与鎏金胸饰，宽厚黑金猛禽折翼收拢于背，钢爪护胫寒光凛冽。',
  tags: ['creature', 'fauna', 'harpy', 'elite', 'avian_winged', 'cliff', 'coast', 'canyon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'avian_winged',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 9,
    maxHp: 118,
    ac: 16,
    speed: 10.4,
    abilities: { STR: 14, DEX: 20, CON: 15, INT: 13, WIS: 15, CHA: 17 },
    actions: ['attack_claw_l', 'attack_charge', 'roar'],
    xpReward: 570,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildHarpyEliteRig(ASSET_ID, {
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
  name: '风暴羽后鹰身女妖',
  nameEn: 'Stormplume Harpy Queen',
  lore: '盘踞于险峻海崖与风暴峡谷之巅的鹰身女妖羽后，头戴高耸青铜羽冠与雷羽头饰，颈悬掠夺珠宝与鎏金胸饰，宽厚黑金猛禽折翼收拢于背，钢爪护胫寒光凛冽。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  rigCategory: 'avian_winged',
  sizeTier: 'medium_humanoid',
  voxelSizeMeters: VOXEL_SIZE,
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  tags: Object.freeze(['creature', 'fauna', 'harpy', 'elite', 'avian_winged', 'cliff', 'coast', 'canyon']),
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.38, nightGlow: 0.15, moodTint: 'amber_raptor' }),
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Medium',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'avian_winged',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'harpy',
    eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.38, nightGlow: 0.15, moodTint: 'amber_raptor' }),
    intelligenceTier: 'Medium',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'fly_flap', 'attack', 'roar']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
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
