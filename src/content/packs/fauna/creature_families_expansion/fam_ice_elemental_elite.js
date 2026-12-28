/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ice_elemental_elite.js
 * Session 5 Phase 4 - Wave P4F09 / E4-W4 - Seat 3B
 *
 * Asset: `cfam_ice_elemental_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 极寒霜晶领主 / Glacial Frostcrystal Sovereign
 *
 * Creature V3.2 Craft Highlights:
 * - Towering crystalline frost-lord silhouette (`axialProfile`, `sculptor`):
 *   wide swirling glacial ice-vortex crystal pedestal anchored solidly flush at `y = 0` on
 *   both LOD0 and LOD1, faceted translucent frost-crystal chest framing a blazing ice-rune
 *   core (`translucent_crystal` + `emissive_rune`), towering icicle-spire pauldrons bound by
 *   forged frost-iron rune collars (`forged_metal`), tethered dorsal frost-rune halo ring,
 *   tethered orbiting frost-crystal prism satellites (`shard_L`, `shard_R`), regal jagged
 *   glacier-crystal crown, and colossal frost-armored gauntlets (ice-blade right arm and
 *   frost-scepter left arm).
 * - Turn 24 semantic ocular separation (`eye_cornea`, `eyelid_skin`) on `head` and
 *   `Instinct` intelligence metadata (`eyeProfile`, `intelligenceTier`, `emergentPrimitives`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amorphous_slime_elemental",
  archetype: "heavy_biped",
  intelligenceTier: "Medium",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#2d5c78",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.7,
      eyeGlowHex: "#7ef0ff",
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
        -0.096,
        0.096,
        0.12
      ],
      "max": [
        -0.024,
        0.144,
        0.168
      ]
    },
    "center": [
      -0.06,
      0.12,
      0.144
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.024,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ee8ff",
    "eyelidHex": "#1f3a5c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ee8ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0.096,
        0.12
      ],
      "max": [
        0.12,
        0.144,
        0.168
      ]
    },
    "center": [
      0.084,
      0.12,
      0.144
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.024,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ee8ff",
    "eyelidHex": "#1f3a5c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ee8ff",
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


export const ASSET_ID = 'cfam_ice_elemental_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'glacier_spire']);
const SPECIALTIES = Object.freeze(['permafrost_warden', 'glacier_reaver', 'rime_archon']);
const REGIONAL_COATS = Object.freeze([null, 'abyssal_glacier']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ice_elemental',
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
          familyId: 'ice_elemental',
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
  familyId: 'ice_elemental',
  speciesId: 'ice_elemental',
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
  id: 'ice_elemental',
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
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.0,
  nightGlow: 0.92,
  moodTint: 'glacial_cyan',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.096, 0.096, 0.12]),
      max: Object.freeze([-0.024, 0.144, 0.168]),
    }),
    center: Object.freeze([-0.06, 0.12, 0.144]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.024,
    pupilShape: 'GlowingCore',
    irisHex: '#7ee8ff',
    eyelidHex: '#1f3a5c',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.048, 0.096, 0.12]),
      max: Object.freeze([0.12, 0.144, 0.168]),
    }),
    center: Object.freeze([0.084, 0.12, 0.144]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.024,
    pupilShape: 'GlowingCore',
    irisHex: '#7ee8ff',
    eyelidHex: '#1f3a5c',
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;
export const INTELLIGENCE_TIER = 'Instinct';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 1.46,
  sway: 0.068,
  lateral: 0.044,
  counter: 0.085,
  tailLag: 0.42,
  crestLag: 0.26,
  breathHz: 0.36,
  breath: 0.022,
  curiosity: 0.14,
  windup: 0.4,
  strike: 0.18,
  recovery: 0.46,
  availableActions: AVAILABLE_ACTIONS,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -26.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0.1, -0.46, 0.22]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([-0.1, -0.46, 0.22]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 0.42, 0.04]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Evaluated surface painters (deterministic, clean greedy-meshing facets)
const paintIceDeep = paint('glaze', 0x1e4e7a);
const paintIceMid = paint('glaze', 0x3b82b8);
const paintIceBright = paint('glaze', 0x7dd3fc);
const paintIceFrost = paint('glaze', 0xcbeeff);
const paintAbyssBlue = paint('glaze', 0x2a3b8f);
const paintAbyssMist = paint('glaze', 0x6376d9);
const paintRuneIron = paint('metal', 0x4b5c73);
const paintRuneSilver = paint('metal', 0x94a8bf);

const PAL = Object.freeze({
  runeCyan: 0x38bdf8,
  runeBright: 0xbae6fd,
  runeWhite: 0xf0f9ff,
  runeCobalt: 0x60a5fa,
  eyeCore: 0x7dd3fc,
  eyeWhite: 0xffffff,
  mawIce: 0x0f2540,
  browIce: 0x1f3a5c,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty) ? raw.specialty : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'abyssal_glacier' ? 'abyssal_glacier' : null;
  return { familyId: 'ice_elemental', rank, specialty, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.2, 0.2], ry: [-0.3, 0.3], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.36, 0.36], rz: [-0.22, 0.22] }),
  halo_back: jointLimits('halo_back', false, { rx: [-0.2, 0.2], ry: [-0.45, 0.45], rz: [-0.35, 0.35] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.34], ry: [-0.44, 0.44], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.3, 0.36], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.45, 0.92], ry: [-0.44, 0.44], rz: [-0.58, 0.3] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.24, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.45, 0.92], ry: [-0.44, 0.44], rz: [-0.3, 0.58] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.24, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  shard_L: jointLimits('shard_L', false, { rx: [-0.35, 0.35], ry: [-0.55, 0.55], rz: [-0.35, 0.35] }),
  shard_R: jointLimits('shard_R', false, { rx: [-0.35, 0.35], ry: [-0.55, 0.55], rz: [-0.35, 0.35] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.28], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
});

// Broad armored crystalline glacial torso profile along z (-11..+11), extending down to overlap pelvis
const TORSO_PROFILE = axialProfile([
  [-11, 52.0, 9.6, 11.2],
  [-5, 52.5, 15.6, 15.2],
  [0, 53.0, 17.0, 16.4],
  [5, 52.5, 15.0, 14.8],
  [11, 52.0, 8.8, 10.2],
]);

// Material-aware bone sculptor: binds Skill 13 + Turn 24 materials directly into compiled mesh buffers
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const evalCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
      const point = (x, y, z, color, mat = 1) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, mat);
      };
      const rod = (nodes, color, mat = 'translucent_crystal') => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x3b82b8,
            colorFn: fn,
            matKey: mat,
            stepsPerSeg: 32,
          }
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 'translucent_crystal');
            }
          }
        }
      };
      draw({ point, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'translucent_crystal') {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  const ax = Math.round(Math.min(x0, x1));
  const bx = Math.round(Math.max(x0, x1));
  const ay = Math.round(Math.min(y0, y1));
  const by = Math.round(Math.max(y0, y1));
  const az = Math.round(Math.min(z0, z1));
  const bz = Math.round(Math.max(z0, z1));
  for (let z = az; z <= bz; z++) {
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 'translucent_crystal') {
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

function drawCrystalSpire(point, x0, y0, z0, dx, dy, dz, len, rBase, shadeCrystal, tipColor = null, mat = 'translucent_crystal') {
  for (let i = 0; i <= len; i++) {
    const t = i / Math.max(1, len);
    const rad = Math.max(0.85, (1 - t * 0.78) * rBase);
    fillSphere(
      point,
      x0 + dx * i,
      y0 + dy * i,
      z0 + dz * i,
      rad,
      (x, y, z) => (t > 0.78 && tipColor ? [tipColor, mat] : [shadeCrystal(x, y, z, t * 0.35), mat]),
      mat,
    );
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
  makeRigidSocket('hand.R', 'arm_R_lower', 0.1, -0.46, 0.22),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.1, -0.46, 0.22),
  makeRigidSocket('back.high', 'torso', 0, 0.48, -0.34),
  makeRigidSocket('head', 'head', 0, 0.42, 0.04),
]);

function applyEliteIceMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  const hover = a === 'death' ? 0 : 1.0;

  if (n.name === 'halo_back') {
    n.rotation.z += 0.14 * Math.sin(t * 2.2) * hover;
  } else if (n.name === 'shard_L' || n.name === 'shard_R') {
    const sign = n.name === 'shard_L' ? -1 : 1;
    n.rotation.y += sign * 0.18 * Math.sin(t * 2.5) * hover;
    n.rotation.z += sign * 0.10 * Math.cos(t * 2.1) * hover;
  }

  if (a === 'special' || a === 'roar') {
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2.0);
    if (n.name === 'torso') n.rotation.x -= 0.14 * pulse;
    if (n.name === 'head') n.rotation.x -= 0.18 * pulse;
    if (n.name === 'arm_L_upper') {
      n.rotation.x -= 0.52 * pulse;
      n.rotation.z -= 0.36 * pulse;
    } else if (n.name === 'arm_R_upper') {
      n.rotation.x -= 0.52 * pulse;
      n.rotation.z += 0.36 * pulse;
    } else if (n.name === 'shard_L' || n.name === 'shard_R') {
      const sign = n.name === 'shard_L' ? -1 : 1;
      n.rotation.y += sign * 0.48 * Math.sin(t * 4.8);
      n.rotation.z += sign * 0.28 * Math.cos(t * 4.8);
    } else if (n.name === 'halo_back') {
      n.rotation.z += 0.30 * Math.sin(t * 4.8);
    }
  } else if (a === 'attack_claw_l' && (n.name === 'arm_L_upper' || n.name === 'arm_L_lower')) {
    n.rotation.x -= 0.72 * Math.max(0, Math.sin(t * Math.PI * 2));
  } else if (a === 'attack_claw_r' && (n.name === 'arm_R_upper' || n.name === 'arm_R_lower')) {
    n.rotation.x -= 0.72 * Math.max(0, Math.sin(t * Math.PI * 2));
  }
}

function buildIceElementalEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isLord = look.rank === 'lord';
  const isSpecialist = look.rank === 'specialist';
  const isAbyss = look.regional === 'abyssal_glacier';
  const isPermafrostWarden = isSpecialist && look.form === 'base' && !isAbyss;
  const isGlacierReaver = isSpecialist && look.form === 'glacier_spire' && !isAbyss;
  const isRimeArchon = isSpecialist && isAbyss;
  const isAbyssalSov = isLord;
  const isSpireBoost = isLord || isGlacierReaver || look.form === 'glacier_spire';

  // Smooth band-based crystal & metal painters (avoids per-voxel noise fragmentation)
  const shadeCrystal = (x, y, z, brightBias = 0) => {
    if (isAbyss) {
      return brightBias > 0.22 ? paintAbyssMist(x, y, z) : paintAbyssBlue(x, y, z);
    }
    if (brightBias > 0.30) return paintIceFrost(x, y, z);
    if (brightBias > 0.14) return paintIceBright(x, y, z);
    if (brightBias > -0.10) return paintIceMid(x, y, z);
    return paintIceDeep(x, y, z);
  };

  const shadeRuneGlow = (x, y, z) => {
    const band = Math.abs(x) + Math.abs(z);
    if (band <= 2) return PAL.runeWhite;
    if (band <= 4) return PAL.runeBright;
    return isAbyss ? PAL.runeCobalt : PAL.runeCyan;
  };

  const shadeRuneIron = (x, y, z) => (y % 4 === 0 ? paintRuneSilver(x, y, z) : paintRuneIron(x, y, z));

  const rigHandle = rig(id, VOXEL_SIZE, 'floating_ethereal', normalizedCtx, {
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
  eyeSockets: EYE_SOCKETS,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    lodStep: 2,
    solve: applyEliteIceMotion,
  });

  sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  // 1. PELVIS: Large swirling glacial ice-vortex crystal pedestal anchored solidly flush at y = 0..2
  //    Extends up to y = 42 to overlap torso solidly and close rig:gap:torso!
  partMat('pelvis', 'root', [0, 26, 0], [-19, 0, -19], [19, 43, 19], ({ point }) => {
    for (let y = 0; y <= 42; y++) {
      const t = y / 42;
      const baseFlare = y <= 8 ? (8 - y) * 1.1 : 0;
      const rad = 7.4 + baseFlare + Math.abs(t - 0.52) * 7.2;
      const twist = y * 0.22;
      for (let z = -Math.ceil(rad + 1); z <= Math.ceil(rad + 1); z++) {
        for (let x = -Math.ceil(rad + 1); x <= Math.ceil(rad + 1); x++) {
          const ang = Math.atan2(z, x);
          const facet = 1 + 0.12 * Math.cos(6 * ang + twist);
          const d = Math.hypot(x, z) / (rad * facet);
          if (d > 1.0) continue;
          const bias = y <= 3 ? 0.34 : (d > 0.78 ? 0.22 : -0.15);
          point(x, y, z, shadeCrystal(x, y, z, bias), 'translucent_crystal');
        }
      }
    }

    // 6 jagged radial glacier crystal buttress spires rising from the y = 0 base
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      drawCrystalSpire(point, cos * 13.5, 2, sin * 13.5, cos * 0.32, 0.92, sin * 0.32, 9, 2.4, shadeCrystal, PAL.runeBright, 'translucent_crystal');
    }

    // Forged frost-iron rune waist collar (`forged_metal`)
    fillBox(point, -12, 33, -11, 12, 38, 11, (x, y, z) => {
      const r = Math.hypot(x / 11.4, z / 10.4);
      if (r < 0.84 || r > 1.06) return null;
      return [shadeRuneIron(x, y, z), 'forged_metal'];
    }, 'forged_metal');
  });

  // 2. TAIL_0: Sweeping rear crystalline ice-wake shards anchored solidly into pelvis
  partMat('tail_0', 'pelvis', [0, 12, -12], [-10, 0, -23], [10, 22, -8], ({ point, rod }) => {
    rod([[0, 12, -9, 3.6], [0, 8, -14, 3.0]], (x, y, z) => shadeCrystal(x, y, z, 0.1), 'translucent_crystal');
    drawCrystalSpire(point, 0, 2, -13, 0, 0.65, -0.75, 9, 2.6, shadeCrystal, PAL.runeBright, 'translucent_crystal');
    drawCrystalSpire(point, -6, 2, -12, -0.35, 0.72, -0.6, 7, 2.1, shadeCrystal, PAL.runeBright, 'translucent_crystal');
    drawCrystalSpire(point, 6, 2, -12, 0.35, 0.72, -0.6, 7, 2.1, shadeCrystal, PAL.runeBright, 'translucent_crystal');
  });

  // 3. TORSO: Translucent frost-crystal chest framing a blazing ice-rune heart,
  //    forged frost-iron rune bands, and towering shoulder icicle-spire pauldrons
  partMat('torso', 'pelvis', [0, 40, 0], [-25, 36, -14], [25, 82, 14], ({ point, loft }) => {
    loft(TORSO_PROFILE, -11, 11, (x, y, z, v, u) => {
      const distHeart = Math.hypot(x / 5.4, (y - 54) / 6.2, (z - 7) / 5.6);
      if (z >= 3 && distHeart <= 1.0) {
        if (distHeart <= 0.65) return [shadeRuneGlow(x, y, z), 'emissive_rune'];
        return [shadeCrystal(x, y, z, 0.35), 'translucent_crystal'];
      }
      const bias = (Math.abs(u) > 0.56 || v > 0.42 || z >= 6) ? 0.2 : -0.15;
      return [shadeCrystal(x, y, z, bias), 'translucent_crystal'];
    });

    // Blazing ice-rune core crystal inlaid at sternum (`emissive_rune`)
    fillSphere(point, 0, 54, 8, 3.4, shadeRuneGlow, 'emissive_rune');

    // Forged frost-iron rune gorget & chest harness (`forged_metal`)
    for (const sx of [-1, 1]) {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const cx = Math.round(sx * (14 * (1 - t) + 3 * t));
        const cy = Math.round(64 * (1 - t) + 46 * t);
        const cz = Math.round(8 + Math.sin(t * Math.PI) * 2.8);
        fillSphere(point, cx, cy, cz, 1.4, shadeRuneIron, 'forged_metal');
      }
    }

    // Towering shoulder icicle-spire pauldrons (`translucent_crystal` + `forged_metal` collars)
    const spireLen = isAbyssalSov ? 16 : isSpireBoost ? 15 : 12;
    for (const sx of [-1, 1]) {
      fillBox(point, sx * 12, 60, -9, sx * 22, 66, 9, (x, y, z) => {
        const d = Math.hypot((Math.abs(x) - 16.5) / 5.4, (y - 63) / 3.4, z / 8.2);
        if (d > 1.02 || d < 0.64) return null;
        return [shadeRuneIron(x, y, z), 'forged_metal'];
      }, 'forged_metal');
      drawCrystalSpire(point, sx * 16, 65, 0, sx * 0.24, 0.96, 0, spireLen, 3.4, shadeCrystal, PAL.runeBright, 'translucent_crystal');
      drawCrystalSpire(point, sx * 19, 64, -4, sx * 0.42, 0.86, -0.25, spireLen - 3, 2.6, shadeCrystal, PAL.runeBright, 'translucent_crystal');
      drawCrystalSpire(point, sx * 18, 64, 4, sx * 0.40, 0.86, 0.25, spireLen - 4, 2.4, shadeCrystal, PAL.runeBright, 'translucent_crystal');
    }
    if (isPermafrostWarden) {
      // Permafrost Warden: heavy forged frost-iron sternum bastion plate & twin armored shoulder shields
      fillBox(point, -9, 48, 10, 9, 62, 13, (x, y, z) => (Math.abs(x) <= 3 && y >= 52 && y <= 57 ? null : [shadeRuneIron(x, y, z), 'forged_metal']), 'forged_metal');
      for (const sx of [-1, 1]) {
        fillBox(point, sx * 19, 58, -6, sx * 24, 67, 6, (x, y, z) => [shadeRuneIron(x, y, z), 'forged_metal'], 'forged_metal');
      }
    } else if (isGlacierReaver) {
      // Glacier Reaver: forward-angled jagged frost-fang crystal blades jutting from flanks
      for (const sx of [-1, 1]) {
        drawCrystalSpire(point, sx * 12, 56, 7, sx * 0.45, 0.65, 0.6, 8, 2.2, shadeCrystal, PAL.runeWhite, 'translucent_crystal');
      }
    } else if (isRimeArchon || isLord) {
      // Rime Archon & Sovereign Lord: luminous floating frost-rune pectoral crest
      fillBox(point, -6, 60, 10, 6, 64, 12, (x, y, z) => (Math.abs(x) % 2 === 0 ? [shadeRuneGlow(x, y, z), 'emissive_rune'] : null), 'emissive_rune');
    }
  });

  // 4. HALO_BACK: Dorsal frost-rune ring tethered solidly to upper torso at pivot
  partMat('halo_back', 'torso', [0, 60, -8], [-21, 49, -15], [21, 91, -4], ({ point, rod }) => {
    // Deep pivot-centered crystalline dorsal anchor + twin struts into torso (zero posed split)
    rod([[0, 60, -5, 3.4], [0, 60, -9, 3.0], [0, 62, -12, 2.2]], (x, y, z) => shadeCrystal(x, y, z, 0.2), 'translucent_crystal');
    rod([[0, 60, -8, 2.4], [-10, 63, -12, 1.6]], (x, y, z) => shadeCrystal(x, y, z, 0.2), 'translucent_crystal');
    rod([[0, 60, -8, 2.4], [10, 63, -12, 1.6]], (x, y, z) => shadeCrystal(x, y, z, 0.2), 'translucent_crystal');
    const cx = 0;
    const cy = 70;
    const cz = -12;
    for (let deg = 0; deg < 360; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(cx + Math.cos(rad) * 17);
      const ry = Math.round(cy + Math.sin(rad) * 17);
      const isNode = deg % 45 === 0;
      if (isNode) {
        fillSphere(point, rx, ry, cz, 2.0, shadeRuneGlow, 'emissive_rune');
        const sx = Math.round(cx + Math.cos(rad) * 20);
        const sy = Math.round(cy + Math.sin(rad) * 20);
        fillSphere(point, sx, sy, cz, 1.3, (x, y, z) => shadeCrystal(x, y, z, 0.35), 'translucent_crystal');
      } else {
        fillSphere(point, rx, ry, cz, 1.25, (x, y, z) => shadeCrystal(x, y, z, 0.28), 'translucent_crystal');
      }
    }
    if (isRimeArchon) {
      // Rime Archon inner glowing frost-rune halo crown ring
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = (deg * Math.PI) / 180;
        fillSphere(point, Math.round(cx + Math.cos(rad) * 11), Math.round(cy + Math.sin(rad) * 11), cz, 1.5, shadeRuneGlow, 'emissive_rune');
      }
    }
  });

  // 5. SHARD_L & SHARD_R: Orbiting frost-crystal prism satellites tethered by frost arcs to torso (closes rig:gap)
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const ox = sx * 23;
    const oy = 57;
    const oz = 5;
    const xLo = side === 'L' ? ox - 5 : 10;
    const xHi = side === 'L' ? -10 : ox + 5;
    partMat(`shard_${side}`, 'torso', [sx * 14, 56, 3], [xLo, oy - 8, -2], [xHi, oy + 8, oz + 5], ({ point, rod }) => {
      // Translucent frost-energy arc connecting torso flank to orbiting crystal prism
      rod(
        [
          [sx * 12, 56, 2, 2.0],
          [sx * 17, 56.5, 3.5, 1.5],
          [ox, oy, oz, 1.3],
        ],
        (x, y, z) => shadeCrystal(x, y, z, 0.3),
        'translucent_crystal',
      );
      drawCrystalSpire(point, ox, oy, oz, 0, 1, 0, 6, 2.3, shadeCrystal, PAL.runeWhite, 'translucent_crystal');
      drawCrystalSpire(point, ox, oy, oz, 0, -1, 0, 6, 2.3, shadeCrystal, PAL.runeWhite, 'translucent_crystal');
    });
  }

  // 6. NECK_0: Crystalline frost pillar neck (deep overlap with torso & head)
  partMat('neck_0', 'torso', [0, 66, 1], [-7, 62, -6], [7, 74, 7], ({ rod }) => {
    rod(
      [
        [0, 63, 0, 5.2],
        [0, 68, 0.5, 4.8],
        [0, 73, 1, 4.6],
      ],
      (x, y, z) => shadeCrystal(x, y, z, 0.15),
      'translucent_crystal'
    );
  });

  // 7. HEAD: Faceted glacial sovereign visage, Turn 24 semantic eyes (`eye_cornea` + `eyelid_skin`),
  //    integrated crystalline lower mandible, forged crown circlet & crystal crown spires
  partMat('head', 'neck_0', [0, 72, 1], [-12, 68, -10], [12, 95, 13], ({ point }) => {
    for (let z = -7; z <= 11; z++) {
      for (let y = 69; y <= 84; y++) {
        for (let x = -8; x <= 8; x++) {
          const d = Math.hypot(x / 7.6, (y - 76.5) / 7.2, (z - 1) / 8.2);
          if (d > 1.0) continue;
          const ax = Math.abs(x);
          if (y >= 76 && y <= 77 && ax >= 2 && ax <= 4) {
            const surfZ = ax <= 3 ? 8 : 7;
            if (z >= surfZ) continue;
            if (z === surfZ - 2) {
              point(x, y, z, PAL.mawIce, 'stone');
              continue;
            }
          }
          point(x, y, z, shadeCrystal(x, y, z, d > 0.72 ? 0.25 : -0.15), 'translucent_crystal');
        }
      }
    }

    // Option B ocular separation: flush glacial upper brow (`eyelid_skin`) & 1-voxel recessed glowing frost eyes (`eye_cornea`)
    for (const sx of [-1, 1]) {
      fillBox(point, sx * 2, 78, 7, sx * 3, 78, 8, PAL.browIce, 'eyelid_skin');
      fillBox(point, sx * 4, 78, 6, sx * 4, 78, 7, PAL.browIce, 'eyelid_skin');
      // 2-voxel Z depth (z=6..7) preserves LOD0 recess at z=7 and aligns even gz=16 at z=6 across x=sx*2..4 for LOD1
      fillBox(point, sx * 2, 76, 6, sx * 3, 77, 7, (x, y) => [
        y === 77 && Math.abs(x) === 3 ? PAL.eyeWhite : PAL.eyeCore,
        'eye_luminous',
      ], 'eye_luminous');
      fillBox(point, sx * 4, 76, 6, sx * 4, 77, 6, PAL.eyeCore, 'eye_luminous');
    }

    // Sculpted crystalline chin/mandible guard integrated into sovereign helm
    fillBox(point, -4, 69, 6, 4, 72, 11, (x, y, z) => {
      if (Math.abs(x) === 4 && z >= 10) return null;
      return [shadeCrystal(x, y, z, 0.22), 'translucent_crystal'];
    }, 'translucent_crystal');

    // Forged frost-iron crown circlet (`forged_metal`)
    fillBox(point, -9, 81, -7, 9, 83, 10, (x, y, z) => {
      const r = Math.hypot(x / 8.4, (z - 1) / 8.4);
      if (r < 0.78 || r > 1.06) return null;
      return [shadeRuneIron(x, y, z), 'forged_metal'];
    }, 'forged_metal');

    // Towering glacial crystal crown spires (`translucent_crystal`)
    const crownH = isSpireBoost ? 11 : 9;
    drawCrystalSpire(point, 0, 83, 8, 0, 0.98, 0.12, crownH, 2.2, shadeCrystal, PAL.runeWhite, 'translucent_crystal');
    for (const sx of [-1, 1]) {
      drawCrystalSpire(point, sx * 5, 83, 6, sx * 0.28, 0.94, 0.1, crownH - 2, 1.9, shadeCrystal, PAL.runeWhite, 'translucent_crystal');
      drawCrystalSpire(point, sx * 7, 83, 0, sx * 0.36, 0.92, -0.1, crownH - 3, 1.8, shadeCrystal, PAL.runeWhite, 'translucent_crystal');
      drawCrystalSpire(point, sx * 4, 83, -5, sx * 0.24, 0.94, -0.22, crownH - 4, 1.6, shadeCrystal, PAL.runeWhite, 'translucent_crystal');
    }
  });

  // 8. HEAVY ARMS: Glacial crystal-armored arms (`L = -X, R = +X`) with deep shoulder/elbow overlap
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const shIn = sx * 11;
    const shX = sx * 16;
    const elX = shX + sx * 3;
    const uLoX = Math.min(shIn, elX) - 5;
    const uHiX = Math.max(shIn, elX) + 5;

    partMat(`arm_${side}_upper`, 'torso', [shX, 58, 0], [uLoX, 39, -7], [uHiX, 63, 7], ({ point, rod }) => {
      rod(
        [
          [shIn, 58, 0, 4.6],
          [shX, 58, 0, 4.4],
          [shX + sx * 2, 50, 1, 4.0],
          [elX, 42, 2, 3.8],
        ],
        (x, y, z) => shadeCrystal(x, y, z, 0.12),
        'translucent_crystal'
      );
      fillBox(point, shX - 3, 49, -4, shX + 5, 52, 5, (x, y, z) => {
        const d = Math.hypot((x - (shX + sx * 1.5)) / 4.2, (z - 0.5) / 4.2);
        if (d < 0.72 || d > 1.08) return null;
        return [shadeRuneIron(x, y, z), 'forged_metal'];
      }, 'forged_metal');
    });

    partMat(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elX, 43, 2],
      [elX - 8, 16, -6],
      [elX + 8, 46, 23],
      ({ point, rod }) => {
        rod(
          [
            [elX, 44, 2, 4.0],
            [elX + sx * 1, 35, 5, 4.2],
            [elX + sx * 1, 28, 8, 4.4],
          ],
          (x, y, z) => shadeCrystal(x, y, z, 0.2),
          'translucent_crystal'
        );

        if (side === 'R') {
          // Colossal translucent glacial ice-blade extending forward from right gauntlet
          for (let i = 0; i <= 13; i++) {
            const t = i / 13;
            const bz = 9 + i;
            const by = Math.round(28 - t * 5);
            const halfH = Math.max(1, Math.round(3.4 * (1 - t * 0.72)));
            for (let dy = -halfH; dy <= halfH; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const isEdge = Math.abs(dy) === halfH || i >= 11;
                point(
                  elX + 1 + dx,
                  by + dy,
                  bz,
                  isEdge ? shadeRuneGlow(elX + 1 + dx, by + dy, bz) : shadeCrystal(elX + 1 + dx, by + dy, bz, 0.32),
                  isEdge ? 'emissive_rune' : 'translucent_crystal'
                );
              }
            }
          }
        } else {
          // Heavy frost-rune scepter / crystal war-fist on left gauntlet
          rod(
            [
              [elX - 1, 20, 9, 1.5],
              [elX - 1, 34, 11, 1.6],
              [elX - 1, 42, 13, 1.7],
            ],
            (x, y, z) => shadeCrystal(x, y, z, -0.15),
            'translucent_crystal'
          );
          fillSphere(point, elX - 1, 43, 13, 2.6, shadeRuneGlow, 'emissive_rune');
          drawCrystalSpire(point, elX - 1, 44, 13, 0, 1, 0.1, 5, 2.0, shadeCrystal, PAL.runeWhite, 'translucent_crystal');
        }
      }
    );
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

function _w8aOrig_buildVisual(ctx = {}) {
  return buildIceElementalEliteRig(ASSET_ID, ctx);
}

function _w8aOrig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildIceElementalEliteRig(ASSET_ID, id);
  }
  return buildIceElementalEliteRig(id || ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.74, y: 0, z: -0.62 }),
  max: Object.freeze({ x: 0.74, y: 2.28, z: 0.62 }),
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
  name: '极寒霜晶领主',
  nameEn: 'Glacial Frostcrystal Sovereign',
  lore: '凝聚极北冰原与雪隘深处万年寒髓的冰元素领主，高耸霜晶王冠与双肩冰棱尖塔傲然耸立，半透明晶甲胸膛内寒冰符文核心炽烈脉动，背悬寒冰光环，右臂凝霜刃、左臂握霜杖，脚踏旋转冰漩晶座镇压寒域。',
  tags: ['creature', 'fauna', 'ice_elemental', 'elite', 'floating_ethereal', 'icefield', 'snow_pass', 'dungeon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'floating_ethereal',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 10,
    maxHp: 142,
    ac: 17,
    speed: 8.8,
    abilities: { STR: 18, DEX: 14, CON: 20, INT: 16, WIS: 16, CHA: 15 },
    actions: ['attack', 'special', 'attack_stomp'],
    xpReward: 620,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildIceElementalEliteRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '极寒霜晶领主',
  nameEn: 'Glacial Frostcrystal Sovereign',
  lore: '凝聚极北冰原与雪隘深处万年寒髓的冰元素领主，高耸霜晶王冠与双肩冰棱尖塔傲然耸立，半透明晶甲胸膛内寒冰符文核心炽烈脉动，背悬寒冰光环，右臂凝霜刃、左臂握霜杖，脚踏旋转冰漩晶座镇压寒域。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  rigCategory: 'floating_ethereal',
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
  tags: Object.freeze(['creature', 'fauna', 'ice_elemental', 'elite', 'floating_ethereal', 'icefield', 'snow_pass', 'dungeon']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'floating_ethereal',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ice_elemental',
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'special', 'roar']),
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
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
