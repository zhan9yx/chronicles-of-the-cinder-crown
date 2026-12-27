/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ghost_elite.js
 * Session 5 Phase 4 - Wave P4F06 - Seat neon02
 *
 * Asset: `cfam_ghost_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 古堡怨灵领主 / Castle Wraith Lord
 *
 * Creature V3.2 Craft Highlights:
 * - Regal floating wraith lord silhouette (`axialProfile`, `sculptor`, `loftSocketPlug`):
 *   shattered gothic iron crown and chained iron pauldrons (`metallic_forged`), layered wide
 *   translucent spectral-blue royal robes and billowing mantle (`translucent_crystal`),
 *   orbiting soul-lantern will-o'-wisp cores and fiercely glowing wraith eyes (`emissive_rune`),
 *   and multi-stream spectral mist tail drapes sweeping flush to `y = 0` on both LOD0 and LOD1.
 * - Directly binds Skill 13 `translucent_crystal`, `emissive_rune`, and `metallic_forged`
 *   material channels onto compiled mesh buffers so translucent robes/mist and emissive
 *   soul-fire/eyes render with dedicated PBR/emissive/translucent materials.
 * - Hollow wailing spectral jaw wired via `oralSculpt` (`oral: mouth.meta`), without calling
 *   `oralSculpt.condyle`.
 * - Strict `L = -X, R = +X` bilateral symmetry, pre-wired equipment sockets (`hand.R`,
 *   `hand.L`, `back.high`, `head`), `floating_ethereal` motion profile (`strideHz = 1.44`),
 *   `JointConstraints.jointLimits`, and full `VARIANT_MATRIX` / `CREATURE_FAMILY` coverage.
 */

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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "skeleton_undead",
  archetype: "agile_biped",
  intelligenceTier: "Medium",
  dignityTier: "MindlessUndead",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3c3a44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.7,
      eyeGlowHex: "#78f0ff",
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
        -0.063,
        0.042,
        0.21
      ],
      "max": [
        -0.021,
        0.084,
        0.231
      ]
    },
    "center": [
      -0.042,
      0.063,
      0.2205
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.021,
    "pupilShape": "GlowingCore",
    "irisHex": "#5eead4",
    "eyelidHex": "#557391",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5eead4",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.042,
        0.042,
        0.21
      ],
      "max": [
        0.084,
        0.084,
        0.231
      ]
    },
    "center": [
      0.063,
      0.063,
      0.2205
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.021,
    "pupilShape": "GlowingCore",
    "irisHex": "#5eead4",
    "eyelidHex": "#557391",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5eead4",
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


export const ASSET_ID = 'cfam_ghost_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.021;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'crowned_shroud']);
const SPECIALTIES = Object.freeze(['crypt_warden', 'soul_lantern_keeper', 'chain_sovereign']);
const REGIONAL_COATS = Object.freeze([null, 'dungeon_violet']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ghost',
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
          familyId: 'ghost',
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
  familyId: 'ghost',
  speciesId: 'ghost',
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
  id: 'ghost',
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
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.0,
  nightGlow: 0.88,
  moodTint: 'spectral_cyan',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.063, 0.042, 0.21]),
      max: Object.freeze([-0.021, 0.084, 0.231]),
    }),
    center: Object.freeze([-0.042, 0.063, 0.2205]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.021,
    pupilShape: 'GlowingCore',
    irisHex: '#5eead4',
    eyelidHex: '#557391',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.042, 0.042, 0.21]),
      max: Object.freeze([0.084, 0.084, 0.231]),
    }),
    center: Object.freeze([0.063, 0.063, 0.2205]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.021,
    pupilShape: 'GlowingCore',
    irisHex: '#5eead4',
    eyelidHex: '#557391',
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'flee_panic', 'patrol_drift']),
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 1.44,
  sway: 0.082,
  lateral: 0.052,
  counter: 0.09,
  tailLag: 0.46,
  crestLag: 0.32,
  breathHz: 0.42,
  breath: 0.024,
  curiosity: 0.16,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -34 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0.06, -0.44, 0.14]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([-0.06, -0.44, 0.14]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'back_high', bone: 'torso', at: Object.freeze([0, 0.48, -0.3]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 0.34, 0.04]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});


const INTELLIGENCE_TIER = 'Instinct';
const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'flee_panic']);

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintShroudDark = paint('plaster', 0x1a263b);
const paintShroudMid = paint('plaster', 0x263957);
const paintSpectralBlue = paint('plaster', 0x2d7ab8);
const paintSpectralCyan = paint('plaster', 0x48b5e0);
const paintSpectralMist = paint('plaster', 0x7dd3fc);
const paintVioletSpectral = paint('plaster', 0x6358c7);
const paintVioletMist = paint('plaster', 0x9b8cf2);
const paintIronDark = paint('metal', 0x383f4d);
const paintIronEdge = paint('metal', 0x5c667a);
const paintIronRust = paint('metal', 0x5d4438);
const paintSkullPale = paint('plaster', 0xcbd5e1);
const paintSkullShadow = paint('plaster', 0x64748b);

const PAL = Object.freeze({
  soulCore: 0x67e8f9,
  soulWhite: 0xe0f2fe,
  soulJade: 0x34d399,
  soulViolet: 0xc084fc,
  eyeCore: 0x5eead4,
  eyeBright: 0xf0fdfa,
  mawDark: 0x111a2b,
  mawGlow: 0x22d3ee,
  throat: 0x162238,
  palate: 0x1e3552,
  gum: 0x29486b,
  tongue: 0x38bdf8,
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
  const regional = raw.regional === 'dungeon_violet' ? 'dungeon_violet' : null;
  return { familyId: 'ghost', rank, specialty, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.24], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.28], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
  cloak_back: jointLimits('cloak_back', false, { rx: [-0.32, 0.42], ry: [-0.22, 0.22], rz: [-0.26, 0.26] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.3, 0.36], ry: [-0.46, 0.46], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.4], ry: [-0.52, 0.52], rz: [-0.26, 0.26] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.56], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.46, 0.92], ry: [-0.48, 0.48], rz: [-0.62, 0.32] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.24, 0.24], ry: [-0.3, 0.3], rz: [-0.22, 0.22] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.46, 0.92], ry: [-0.48, 0.48], rz: [-0.32, 0.62] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.24, 0.24], ry: [-0.3, 0.3], rz: [-0.22, 0.22] }),
  orb_L: jointLimits('orb_L', false, { rx: [-0.4, 0.4], ry: [-0.6, 0.6], rz: [-0.4, 0.4] }),
  orb_R: jointLimits('orb_R', false, { rx: [-0.4, 0.4], ry: [-0.6, 0.6], rz: [-0.4, 0.4] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.36], ry: [-0.36, 0.36], rz: [-0.28, 0.28] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.36, 0.4], ry: [-0.42, 0.42], rz: [-0.32, 0.32] }),
});

// Floating ethereal torso profile along z (-11..+11)
const TORSO_PROFILE = axialProfile([
  [-11, 56.0, 9.2, 10.6],
  [-5, 55.5, 13.8, 13.6],
  [0, 55.0, 14.8, 14.2],
  [6, 55.5, 12.6, 12.4],
  [11, 56.0, 7.6, 8.2],
]);

// Hooded spectral wraith skull profile along z (-6..+15) for oralSculpt
const HEAD_PROFILE = axialProfile([
  [-6, 76.0, 5.4, 5.8],
  [-1, 76.5, 7.4, 7.6],
  [4, 76.2, 6.8, 7.0],
  [9, 75.4, 5.4, 5.8],
  [13, 74.8, 4.0, 4.4],
  [15, 74.4, 3.2, 3.4],
]);

// Material-aware bone sculptor: binds canonical semantic materials directly into compiled mesh buffers
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'translucent_crystal') => {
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
      const clearPt = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const rod = (nodes, color, mat = defaultMat) => {
        const mk = safeMat(mat);
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
          const steps = Math.max(4, Math.ceil(dist * 2.5));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const rad = r0 + (r1 - r0) * t;
            const rCeil = Math.ceil(rad);
            const r2 = rad * rad;
            for (let dz = -rCeil; dz <= rCeil; dz++) {
              for (let dy = -rCeil; dy <= rCeil; dy++) {
                for (let dx = -rCeil; dx <= rCeil; dx++) {
                  if (dx * dx + dy * dy + dz * dz <= r2) {
                    const vx = Math.round(cx + dx);
                    const vy = Math.round(cy + dy);
                    const vz = Math.round(cz + dz);
                    point(vx, vy, vz, color, mk);
                  }
                }
              }
            }
          }
        }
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
      draw({ point, clearPt, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'translucent_crystal') {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
  const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
  const za = Math.min(z0, z1), zb = Math.max(z0, z1);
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
  makeRigidSocket('hand.R', 'arm_R_lower', 0.06, -0.44, 0.14),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.06, -0.44, 0.14),
  makeRigidSocket('back.high', 'torso', 0, 0.48, -0.3),
  makeRigidSocket('head', 'head', 0, 0.34, 0.04),
]);

function buildGhostEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isViolet = look.regional === 'dungeon_violet';
  const isLord = look.rank === 'lord';
  const isCrownedShroud = look.form === 'crowned_shroud';
  const specRole = look['specialty'];
  const isCryptWarden = look.rank === 'specialist' && specRole === 'crypt_warden';
  const isLanternKeeper = look.rank === 'specialist' && specRole === 'soul_lantern_keeper';
  const isChainSovereign = look.rank === 'specialist' && specRole === 'chain_sovereign';
  const isCrownedBoost = isCrownedShroud || isLord;
  const isTieredAccent = look.rank === 'specialist' || isLord;

  const shadeEctoplasm = (x, y, z, brightBias = 0) => {
    const qx = x & ~3;
    const qy = y & ~3;
    const qz = z & ~3;
    const band = ((qy >> 3) & 1) * 0.25 + brightBias;
    if (isViolet) {
      return band > 0.3 ? paintVioletMist(qx, qy, qz) : paintVioletSpectral(qx, qy, qz);
    }
    if (isLanternKeeper && band > 0.34) return PAL.soulJade;
    if (band > 0.38) return paintSpectralMist(qx, qy, qz);
    if (band > 0.14) return paintSpectralCyan(qx, qy, qz);
    return paintSpectralBlue(qx, qy, qz);
  };

  const shadeSoulFire = (x, y, z) => {
    const band = ((y >> 2) + (Math.abs(x) >> 2)) & 3;
    if (isViolet) return band === 0 ? PAL.soulWhite : PAL.soulViolet;
    if (isLanternKeeper) return band === 0 ? PAL.soulWhite : band < 3 ? PAL.soulJade : PAL.soulCore;
    if (isChainSovereign) return band === 0 ? PAL.soulWhite : PAL.soulCore;
    return band === 0 ? PAL.soulWhite : band < 3 ? PAL.soulCore : PAL.soulJade;
  };

  const shadeIron = (x, y, z) => {
    const qx = x & ~3;
    const qy = y & ~3;
    const qz = z & ~3;
    const band = ((qy >> 2) + (qx >> 3)) & 3;
    if (band === 0) return paintIronEdge(qx, qy, qz);
    if (band < 3) return paintIronDark(qx, qy, qz);
    return paintIronRust(qx, qy, qz);
  };

  // Hollow spectral maw wired via oralSculpt (strictly NO oralSculpt.condyle call)
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 72, 5],
    lip: () => 73.2,
    tip: 15,
    baleen: false,
    skin: (x, y, z) => paintSkullPale(x, y, z),
    throat: PAL.throat,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(id, VOXEL_SIZE, 'floating_ethereal', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
  eyeSockets: EYE_SOCKETS,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    oral: mouth.meta,
    lodStep: 2,
    solve(n, t, clip) {
      const a = String(clip || 'idle').toLowerCase();
      if (a === 'special' || a === 'roar') {
        const s = 0.5 + 0.5 * Math.sin(t * 5.0);
        if (n.name === 'orb_L') n.rotation.y -= 0.55 * s;
        if (n.name === 'orb_R') n.rotation.y += 0.55 * s;
        if (n.name === 'jaw') n.rotation.x += 0.48 * s;
      }
    },
  });

  sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);
  const plugHead = loftSocketPlug(HEAD_PROFILE, 0, -1, 0.32, 2);

  // 1. PELVIS: Layered translucent spectral lower robe, forged iron waist chains,
  //    and multi-stream spectral mist drapes descending flush to y = 0..2
  partMat('pelvis', 'root', [0, 34, 0], [-19, 0, -16], [19, 46, 15], ({ point }) => {
    // Inner shadowy core column tapering down from waist to mist
    for (let y = 14; y <= 43; y++) {
      const t = (y - 14) / 29;
      const rx = 5.5 + t * 5.8;
      const rz = 5.0 + t * 4.8;
      for (let z = -Math.ceil(rz); z <= Math.ceil(rz); z++) {
        for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
          const d = Math.hypot(x / rx, z / rz);
          if (d <= 1.0) {
            point(x, y, z, d > 0.72 ? paintShroudMid(x, y, z) : paintShroudDark(x, y, z), 'translucent_crystal');
          }
        }
      }
    }

    // Layered wide translucent spectral-blue robe skirt (`translucent_crystal`)
    for (let y = 6; y <= 44; y++) {
      const t = (44 - y) / 38;
      const rx = 11.2 + t * 6.4;
      const rz = 9.4 + t * 5.2;
      for (let z = -Math.ceil(rz); z <= Math.ceil(rz); z++) {
        for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
          const d = Math.hypot(x / rx, z / rz);
          if (d < 0.78 || d > 1.04) continue;
          const wave = Math.sin(x * 0.45 + z * 0.32) * 3.2;
          if (y < 10 + wave) continue;
          const isRuneHem = Math.abs(y - (13 + Math.round(wave))) <= 1 && Math.abs(x) % 4 === 0;
          point(x, y, z, isRuneHem ? shadeSoulFire(x, y, z) : shadeEctoplasm(x, y, z, t * 0.22), 'translucent_crystal');
        }
      }
    }

    // Multi-stream spectral mist tail curtains reaching strictly flush to y = 0..2
    // (3+ voxels wide at y = 0..2 so LOD1 step = 2 preserves minY = 0)
    const mistStreams = [
      { cx: -11, cz: -4, r: 3.0 },
      { cx: 11, cz: -4, r: 3.0 },
      { cx: -7, cz: 7, r: 2.6 },
      { cx: 7, cz: 7, r: 2.6 },
      { cx: 0, cz: -9, r: 3.4 },
    ];
    for (const s of mistStreams) {
      for (let y = 0; y <= 22; y++) {
        const swayX = Math.round(Math.sin(y * 0.24 + s.cx) * 1.4);
        const swayZ = Math.round(Math.cos(y * 0.2 + s.cz) * 1.2);
        const rad = y <= 3 ? Math.max(2.4, s.r) : s.r * (0.75 + 0.25 * (y / 22));
        fillSphere(
          point,
          s.cx + swayX,
          y,
          s.cz + swayZ,
          rad,
          (x, yy, z) => {
            if (yy < 0) return null;
            if (yy <= 1) {
              return [shadeSoulFire(x, yy, z), 'translucent_crystal'];
            }
            return [shadeEctoplasm(x, yy, z, 0.25), 'translucent_crystal'];
          }
        );
      }
    }

    // Forged iron chain waist girdle (`forged_metal`) with hanging spectral censer buckle
    fillBox(point, -14, 38, -11, 14, 43, 11, (x, y, z) => {
      const r = Math.hypot(x / 13.4, z / 10.4);
      if (r < 0.86 || r > 1.06) return null;
      const linkGap = ((Math.abs(x) + Math.abs(z)) % 4 === 0) && y === 40;
      if (linkGap) return null;
      return [shadeIron(x, y, z), 'forged_metal'];
    });
    // Glowing soul-seal clasp at front center of belt
    fillSphere(point, 0, 40, 11, 2.2, (x, y, z) => [shadeSoulFire(x, y, z), isTieredAccent ? 'emissive_rune' : 'forged_metal']);
    // Specialty lower-robe silhouettes:
    if (isCryptWarden) {
      // Heavy crypt-gate iron key-sigil pendant hanging below waist clasp
      fillBox(point, -2, 27, 10, 2, 38, 12, (x, y, z) => [shadeIron(x, y, z), 'forged_metal']);
      fillBox(point, -4, 27, 10, 4, 30, 12, (x, y, z) => [shadeIron(x, y, z), 'forged_metal']);
      fillSphere(point, 0, 35, 12, 1.5, (x, y, z) => [shadeSoulFire(x, y, z), 'emissive_rune']);
    } else if (isChainSovereign) {
      // Triple heavy dangling forged iron anchor-chains sweeping around lower shroud
      for (const [cx, cz] of [[-13, 6], [13, 6], [0, 12]]) {
        for (let y = 12; y <= 38; y += 3) {
          fillSphere(point, cx, y, cz, y <= 15 ? 2.6 : 1.4, (x, yy, z) => [
            y % 6 === 0 ? shadeSoulFire(x, yy, z) : shadeIron(x, yy, z),
            y % 6 === 0 ? 'emissive_rune' : 'forged_metal',
          ]);
        }
      }
    } else if (isLanternKeeper) {
      // Spiraling translucent ethereal wisp ribbons orbiting the lower shroud
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const wx = Math.round(Math.cos(ang) * 14);
        const wz = Math.round(Math.sin(ang) * 11);
        const wy = 16 + Math.round((i / 14) * 20);
        fillSphere(point, wx, wy, wz, 1.5, (x, y, z) => [shadeSoulFire(x, y, z), 'emissive_rune']);
      }
    }
  });

  // 2. TAIL_0 & TAIL_1: Trailing central ectoplasm mist train sweeping down to y = 0..2
  partMat('tail_0', 'pelvis', [0, 22, -4], [-10, 0, -16], [10, 26, 2], ({ point, rod }) => {
    rod(
      [
        [0, 22, -4, 4.6],
        [0, 12, -8, 4.2],
        [0, 3, -11, 3.6],
      ],
      (x, y, z) => shadeEctoplasm(x, y, z, 0.15),
      'translucent_crystal'
    );
    // Ground-sweeping mist base flush at y = 0..2
    fillBox(point, -5, 0, -13, 5, 2, -7, (x, y, z) => {
      if (Math.abs(x) === 5 && (z === -13 || z === -7)) return null;
      return [shadeEctoplasm(x, y, z, 0.3), 'translucent_crystal'];
    });
    // Floating soul sparks inside mist train
    fillSphere(point, -3, 11, -10, 1.4, (x, y, z) => [shadeSoulFire(x, y, z), 'translucent_crystal']);
    fillSphere(point, 3, 7, -11, 1.3, (x, y, z) => [shadeSoulFire(x, y, z), 'translucent_crystal']);
  });

  partMat('tail_1', 'tail_0', [0, 8, -11], [-8, 0, -24], [8, 13, -9], ({ point, rod }) => {
    rod(
      [
        [0, 8, -11, 3.4],
        [-1, 4, -16, 3.0],
        [0, 2, -20, 2.6],
      ],
      (x, y, z) => shadeEctoplasm(x, y, z, 0.28),
      'translucent_crystal'
    );
    fillBox(point, -3, 0, -22, 3, 2, -16, (x, y, z) => [
      shadeEctoplasm(x, y, z, 0.35),
      'translucent_crystal',
    ]);
  });

  // 3. TORSO: Hollow spectral ribcage housing blazing soul-fire heart (`emissive_rune`),
  //    layered translucent royal robes (`translucent_crystal`), and role-distinct iron regalia
  partMat('torso', 'pelvis', [0, 44, 0], [-25, 42, -16], [25, 92, 16], ({ point, loft, rod }) => {
    // Sculpted ethereal torso shell with translucent outer robe & hollow glowing chest cavity
    loft(TORSO_PROFILE, -10, 10, (x, y, z, v, u) => {
      const distChestCore = Math.hypot(x / 5.2, (y - 56) / 6.2, (z - 5) / 5.2);
      if (z >= 2 && distChestCore <= 1.0) {
        // Hollow spectral ribcage opening revealing blazing soul-lantern core
        if (distChestCore <= 0.62) {
          return [shadeSoulFire(x, y, z), 'emissive_rune'];
        }
        // Spectral rib bars framing the glowing heart
        if ((y === 53 || y === 56 || y === 59) && Math.abs(x) >= 2 && z >= 6) {
          return [paintSkullPale(x, y, z), 'translucent_crystal'];
        }
        return null;
      }
      const isOuterRobe = Math.abs(u) > 0.72 || z < -5 || y > 64;
      if (isOuterRobe) {
        return [shadeEctoplasm(x, y, z, v * 0.18), 'translucent_crystal'];
      }
      return [paintShroudDark(x, y, z), 'translucent_crystal'];
    });

    // Blazing central soul-core crystal inside torso cavity (`emissive_rune`)
    fillSphere(point, 0, 56, 6, isLord ? 4.2 : 3.4, (x, y, z) => [shadeSoulFire(x, y, z), 'emissive_rune']);

    // High regal translucent upturned gothic collar framing the neck (`translucent_crystal`)
    for (let y = 62; y <= 70; y++) {
      const flare = (y - 62) * 0.45;
      for (let x = -11; x <= 11; x++) {
        for (let z = -11; z <= 3; z++) {
          const r = Math.hypot(x / (9.2 + flare), (z + 2) / (8.4 + flare));
          if (r >= 0.84 && r <= 1.04 && z <= 2) {
            const isTrim = y === 70 || Math.abs(x) === 11;
            point(
              x,
              y,
              z,
              isTrim ? shadeSoulFire(x, y, z) : shadeEctoplasm(x, y, z, 0.22),
              isTrim ? 'emissive_rune' : 'translucent_crystal'
            );
          }
        }
      }
    }

    // HEAVY CHAINED IRON PAULDRONS (`forged_metal`) — strictly mirrored L = -X, R = +X
    for (const sx of [-1, 1]) {
      // Multi-tiered spiked iron pauldron plates
      fillBox(point, sx * 12, 61, -9, sx * 22, 69, 8, (x, y, z) => {
        const lx = Math.abs(x) - 16.5;
        const d = Math.hypot(lx / 5.8, (y - 64.5) / 4.6, z / 8.2);
        if (d > 1.02 || d < 0.56) return null;
        if (y < 62 && Math.abs(z) > 6) return null;
        return [shadeIron(x, y, z), 'forged_metal'];
      });
      // Outer jagged gothic iron shoulder flange spikes
      for (const sz of [-4, 0, 4]) {
        for (let s = 0; s <= 3; s++) {
          fillSphere(
            point,
            sx * (19 + s),
            67 + s * 0.8,
            sz,
            1.4 - s * 0.22,
            (x, y, z) => [shadeIron(x, y, z), 'forged_metal']
          );
        }
      }
      // Diagonal forged iron chains draped across chest from pauldron to belt
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const cx = Math.round(sx * (15 * (1 - t) + 2 * t));
        const cy = Math.round(64 * (1 - t) + 46 * t);
        const cz = Math.round(7 + Math.sin(t * Math.PI) * 3.2);
        if (i % 2 === 0) {
          fillSphere(point, cx, cy, cz, 1.35, (x, y, z) => [shadeIron(x, y, z), 'forged_metal']);
        }
      }
    }

    // CANONICAL SPECIALTY & RANK TORSO SILHOUETTES:
    if (isLanternKeeper) {
      // Towering gothic wrought-iron Soul-Lantern Halo Arch anchored solidly into rear iron pauldrons
      for (let deg = 0; deg <= 180; deg += 4) {
        const rad = (deg * Math.PI) / 180;
        const ax = Math.round(Math.cos(rad) * 18);
        const ay = Math.round(67 + Math.sin(rad) * 22);
        const az = Math.round(-7 - Math.sin(rad) * 3);
        fillSphere(point, ax, ay, az, 1.45, (x, y, z) => [shadeIron(x, y, z), 'forged_metal']);
        if (deg >= 24 && deg <= 156 && deg % 24 === 0) {
          fillSphere(point, ax, ay + 2, az, 1.3, (x, y, z) => [shadeSoulFire(x, y, z), 'emissive_rune']);
        }
      }
      // Hanging gothic lantern hook extending backward from apex of arch above shoulders
      rod([[0, 89, -10, 1.4], [0, 89, -14, 1.2], [0, 81, -14, 1.1]], shadeIron, 'forged_metal');
      // Rear floating relic lantern cage + translucent glass + blazing jade-cyan soul flame
      fillSphere(point, 0, 77, -14, 2.8, (x, y, z) => [shadeSoulFire(x, y, z), 'emissive_rune']);
      fillBox(point, -3, 73, -16, 3, 81, -11, (x, y, z) => {
        const edgeX = Math.abs(x) === 3;
        const edgeZ = z === -16 || z === -11;
        if (y === 73 || y === 81 || (edgeX && edgeZ)) return [shadeIron(x, y, z), 'forged_metal'];
        if (edgeX || edgeZ) return [shadeEctoplasm(x, y, z, 0.35), 'translucent_crystal'];
        return null;
      });
    } else if (isCryptWarden) {
      // Twin sepulchral crypt-gate obelisk shoulder spires + heavy iron funerary cuirass
      for (const sx of [-1, 1]) {
        fillBox(point, sx * 13, 68, -7, sx * 17, 83, -3, (x, y, z) => {
          const dy = y - 68;
          if (dy > 11 && Math.abs(Math.abs(x) - 15) > 0) return null;
          return y === 78 ? [shadeSoulFire(x, y, z), 'emissive_rune'] : [shadeIron(x, y, z), 'forged_metal'];
        });
      }
      // Heavy iron breastplate gorget framing the soul ribcage
      fillBox(point, -10, 61, 6, 10, 66, 11, (x, y, z) => {
        if (Math.hypot(x / 10, (z - 6) / 5) > 1.02) return null;
        return [shadeIron(x, y, z), 'forged_metal'];
      });
    } else if (isChainSovereign) {
      // Spiked iron torture-collar halo cage + crossed heavy spectral manacle chains across back & chest
      for (const sx of [-1, 1]) {
        rod(
          [
            [sx * 16, 68, -4, 1.8],
            [sx * 21, 78, -8, 1.5],
            [sx * 23, 85, -5, 1.2],
          ],
          shadeIron,
          'forged_metal',
        );
        for (let dy = 0; dy <= 10; dy += 3) {
          fillSphere(point, sx * (18 + dy * 0.4), 70 + dy, -6, 1.3, (x, y, z) => [shadeSoulFire(x, y, z), 'emissive_rune']);
        }
      }
      fillBox(point, -10, 66, -9, 10, 72, 7, (x, y, z) => {
        const r = Math.hypot(x / 9.8, (z + 1) / 8.0);
        if (r < 0.86 || r > 1.04) return null;
        if (z > 4 && Math.abs(x) < 4) return null;
        return [shadeIron(x, y, z), 'forged_metal'];
      });
    } else if (isLord) {
      // Sovereign Wraith Lord: soaring double-horned gothic mantle arches + radiant floating back sigil
      for (const sx of [-1, 1]) {
        rod(
          [
            [sx * 14, 67, -5, 2.6],
            [sx * 21, 77, -8, 2.0],
            [sx * 17, 88, -10, 1.4],
          ],
          shadeIron,
          'forged_metal',
        );
        fillSphere(point, sx * 17, 88, -10, 2.0, (x, y, z) => [shadeSoulFire(x, y, z), 'emissive_rune']);
      }
      for (let deg = 0; deg < 360; deg += 20) {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.round(Math.cos(rad) * 11);
        const ry = Math.round(77 + Math.sin(rad) * 11);
        fillSphere(point, rx, ry, -12, 1.2, (x, y, z) => [shadeSoulFire(x, y, z), 'emissive_rune']);
      }
    }
  });

  // 4. CLOAK_BACK: Sweeping tattered translucent royal cape (`translucent_crystal`)
  partMat('cloak_back', 'torso', [0, 64, -9], [-20, 14, -22], [20, 68, -7], ({ point }) => {
    for (let y = 16; y <= 66; y++) {
      const t = (66 - y) / 50;
      const halfW = Math.round(12 + t * 7.5);
      const zCenter = Math.round(-9 - t * 9.5);
      for (let x = -halfW; x <= halfW; x++) {
        const tatter = Math.sin(x * 0.55) * 4.5 + Math.cos(x * 0.25) * 2.5;
        if (y < 20 + tatter) continue;
        const arch = Math.round((x * x) / (halfW * halfW + 1) * 3.0);
        for (let dz = -1; dz <= 1; dz++) {
          const z = zCenter + arch + dz;
          const isRuneBorder = Math.abs(Math.abs(x) - halfW) <= 1 && y % 4 === 0;
          point(x, y, z, isRuneBorder ? shadeSoulFire(x, y, z) : shadeEctoplasm(x, y, z, t * 0.25), 'translucent_crystal');
        }
      }
    }
  });

  // 5. ORB_L & ORB_R: Tethered Orbiting Soul-Lanterns / Will-o'-Wisp Censers
  //    (Specialty-scaled lantern cages with translucent glass, forged iron bars & blazing soul flame)
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const ox = sx * (isLanternKeeper ? 25 : 24);
    const oy = isLanternKeeper ? 62 : 60;
    const oz = isLanternKeeper ? 8 : 6;
    const loX = Math.min(sx * 10, ox - 7);
    const hiX = Math.max(sx * 10, ox + 7);
    partMat(`orb_${side}`, 'torso', [sx * 13, 59, 3], [loX, oy - 10, -2], [hiX, oy + 10, oz + 7], ({ point, rod }) => {
      rod(
        [
          [sx * 11, 59, 2, 2.6],
          [sx * 17, 59.5, 4, 1.7],
          [ox, oy, oz, 1.4],
        ],
        (x, y, z) => shadeEctoplasm(x, y, z, 0.25),
        'translucent_crystal'
      );
      // Blazing inner soul flame (`emissive_rune`)
      fillSphere(point, ox, oy, oz, isLanternKeeper ? 3.2 : 2.5, (x, y, z) => [shadeSoulFire(x, y, z), 'emissive_rune']);
      // Rising wisp tongue (`emissive_rune`)
      fillBox(point, ox - 1, oy + 2, oz - 1, ox + 1, oy + (isLanternKeeper ? 7 : 5), oz + 1, (x, y, z) => {
        if (Math.abs(x - ox) === 1 && Math.abs(z - oz) === 1) return null;
        return [shadeSoulFire(x, y, z), 'emissive_rune'];
      });
      // Translucent ethereal aura glass panes around lantern (`translucent_crystal`)
      fillSphere(point, ox, oy, oz, isLanternKeeper ? 4.8 : 4.4, (x, y, z) => {
        const d = Math.hypot(x - ox, y - oy, z - oz);
        if (d < 3.4 || d > (isLanternKeeper ? 4.8 : 4.4)) return null;
        return [shadeEctoplasm(x, y, z, 0.35), 'translucent_crystal'];
      });
      // Forged gothic iron lantern cap, base & 4 vertical cage bars (`forged_metal`)
      const capY = isLanternKeeper ? oy + 5 : oy + 4;
      const baseY = isLanternKeeper ? oy - 6 : oy - 5;
      fillBox(point, ox - 3, capY, oz - 3, ox + 3, capY + 2, oz + 3, (x, y, z) => {
        const d = Math.hypot(x - ox, z - oz);
        if (d > (y === capY + 2 ? 1.8 : 3.2)) return null;
        return [shadeIron(x, y, z), 'forged_metal'];
      });
      fillBox(point, ox - 3, baseY, oz - 3, ox + 3, baseY + 2, oz + 3, (x, y, z) => {
        const d = Math.hypot(x - ox, z - oz);
        if (d > (y === baseY ? 1.8 : 3.2)) return null;
        return [shadeIron(x, y, z), 'forged_metal'];
      });
      for (const [bx, bz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
        fillBox(point, ox + bx, baseY + 2, oz + bz, ox + bx, capY, oz + bz, (x, y, z) => [
          shadeIron(x, y, z),
          'forged_metal',
        ]);
      }
      // Soul Lantern Keeper: dangling luminous ectoplasm tail below each floating lantern
      if (isLanternKeeper) {
        rod(
          [[ox, baseY, oz, 1.3], [ox + sx * 1, baseY - 3, oz - 1, 0.9]],
          shadeSoulFire,
          'emissive_rune',
        );
      }
    });
  }

  // 6. NECK_0: Spectral shadowed neck column with translucent cowl folds
  partMat('neck_0', 'torso', [0, 68, 1], [-8, 66, -7], [8, 76, 8], ({ point, rod }) => {
    rod(
      [
        [0, 66, 0, 5.0],
        [0, 74, 2, 4.4],
      ],
      (x, y, z) => paintShroudDark(x, y, z),
      'translucent_crystal'
    );
    fillBox(point, -7, 67, -6, 7, 75, 5, (x, y, z) => {
      const r = Math.hypot(x / 6.8, z / 5.8);
      if (r < 0.78 || r > 1.02) return null;
      return [shadeEctoplasm(x, y, z, 0.12), 'translucent_crystal'];
    });
  });

  // 7. HEAD: Hooded hollow spectral skull, blazing wraith eyes (`eye_cornea`),
  //    translucent royal cowl (`translucent_crystal`), and shattered iron crown
  partMat('head', 'neck_0', [0, 74, 2], [-13, 69, -11], [13, 98, 17], ({ point, clearPt, loft }) => {
    const crownIronMat = isTieredAccent ? 'forged_metal' : 'ashlar';
    const crownFireMat = isTieredAccent ? 'emissive_rune' : 'eye_cornea';
    // Smooth neck-to-head plug
    plugHead.draw(loft, (x, y, z) => [paintShroudDark(x, y, z), 'translucent_crystal']);

    // Hollow-cheeked spectral wraith cranium sculpted with oralSculpt upper cavity
    loft(HEAD_PROFILE, -5, 15, (x, y, z, v, u, depth) => {
      if (z >= 5) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      // Carve deep recessed hollow wraith eye sockets flush inside HEAD_PROFILE
      if (Math.abs(x) >= 2 && Math.abs(x) <= 3 && y >= 76 && y <= 77) {
        if (z >= 13) return null;
        if (z === 10) return [PAL.mawDark, 'translucent_crystal'];
      }
      if (z < 2 || v > 0.52) {
        return [paintShroudDark(x, y, z), 'translucent_crystal'];
      }
      return [Math.abs(u) > 0.65 ? paintSkullShadow(x, y, z) : paintSkullPale(x, y, z), 'ashlar'];
    });

    // Interior-only vaulted spectral palate roof at z = 12 strictly enclosed behind skull front
    for (let z = 9; z <= 13; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 75 : 73;
        for (let y = 69; y < roofY; y += 1) clearPt(x, y, z);
        if (ax === 0 && z === 12) {
          point(0, roofY, 12, mouth.meta.palate, 'ashlar');
          point(0, roofY + 1, 12, paintSkullShadow(0, roofY + 1, 12), 'ashlar');
        } else {
          for (let y = roofY; y <= 75; y += 1) point(x, y, z, paintSkullShadow(x, y, z), 'ashlar');
        }
      }
    }

    // Option B spectral wraith eyes: flush haunted brow (`eyelid_skin`) & recessed glowing soul-fire cornea (`eye_cornea`)
    for (const sx of [-1, 1]) {
      fillBox(point, sx * 2, 78, 12, sx * 2, 78, 13, (x, y, z) => [paintSkullShadow(x, y, z), 'eyelid_skin'], 'eyelid_skin');
      fillBox(point, sx * 3, 78, 11, sx * 3, 78, 12, (x, y, z) => [paintSkullShadow(x, y, z), 'eyelid_skin'], 'eyelid_skin');
      // 2-voxel Z depth (z=11..12) preserves LOD0 recess at z=12 and aligns even gz at z=11 for LOD1
      fillBox(point, sx * 2, 76, 11, sx * 3, 77, 12, (x, y) => [
        y === 77 && Math.abs(x) === 2 ? PAL.eyeBright : PAL.eyeCore,
        'eye_cornea',
      ], 'eye_cornea');
    }

    // Layered deep translucent royal hood / cowl (`translucent_crystal`)
    for (let z = -10; z <= 13; z++) {
      for (let y = 71; y <= 87; y++) {
        for (let x = -11; x <= 11; x++) {
          const d = Math.hypot(x / 10.4, (y - 78.5) / 8.2, (z - 1) / 10.8);
          if (d < 0.84 || d > 1.04) continue;
          // Open front face aperture so wraith eyes & skull remain dramatic
          if (z > 8 && Math.abs(x) < 7 && y >= 72 && y <= 82) continue;
          point(x, y, z, shadeEctoplasm(x, y, z, 0.2), 'translucent_crystal');
        }
      }
    }

    // SHATTERED GOTHIC IRON CROWN hovering & locking around brow
    const crownBaseY = 84;
    fillBox(point, -9, crownBaseY, -7, 9, crownBaseY + 2, 11, (x, y, z) => {
      const r = Math.hypot(x / 8.8, (z - 2) / 8.8);
      if (r < 0.8 || r > 1.06) return null;
      if (!isLord && x >= 4 && x <= 7 && z <= 0 && y === crownBaseY + 2) return null;
      return [shadeIron(x, y, z), crownIronMat];
    });
    // Jagged gothic crown spires (branching per rank, specialty, and crowned_shroud form)
    const hBonus = (isCrownedShroud ? 3 : 0) + (isLord ? 3 : 0);
    const crownTines = [
      { x: 0, z: 10, h: 7 + hBonus, glowGem: true },
      { x: -6, z: 8, h: 6 + (isCrownedBoost ? 2 : 0), glowGem: isLord },
      { x: 6, z: 8, h: isLord ? 8 : 4, glowGem: isLord },
      { x: -8, z: 2, h: 5 + (isCryptWarden ? 3 : 0), glowGem: false },
      { x: 8, z: 2, h: 6 + (isCryptWarden ? 3 : 0), glowGem: false },
      { x: -5, z: -5, h: 4 + (isCrownedShroud ? 3 : 0), glowGem: false },
      { x: 5, z: -5, h: 3 + (isCrownedShroud ? 3 : 0), glowGem: false },
      { x: 0, z: -6, h: 5 + hBonus, glowGem: isLanternKeeper || isLord },
    ];
    for (const tine of crownTines) {
      for (let dy = 0; dy <= tine.h; dy++) {
        const w = dy < 2 ? 1 : 0;
        fillBox(
          point,
          tine.x - w,
          crownBaseY + 2 + dy,
          tine.z - w,
          tine.x + w,
          crownBaseY + 2 + dy,
          tine.z + w,
          (x, y, z) => [shadeIron(x, y, z), crownIronMat]
        );
      }
      if (tine.glowGem) {
        fillSphere(point, tine.x, crownBaseY + 4, tine.z + 1, 1.4, (x, y, z) => [
          shadeSoulFire(x, y, z),
          crownFireMat,
        ]);
      }
    }
    // Crowned Shroud form: soaring spectral hood-spire aura crest above crown
    if (isCrownedShroud) {
      fillBox(point, -4, crownBaseY + 7, -6, 4, crownBaseY + 12, -2, (x, y, z) => {
        if (Math.abs(x) + (y - (crownBaseY + 7)) > 5) return null;
        return [shadeEctoplasm(x, y, z, 0.35), 'translucent_crystal'];
      });
    }
    // Interior-only sealed back throat bulkhead at z = 5 wrapped in dark shroud
    for (let x = -2; x <= 2; x += 1) {
      for (let y = 70; y <= 74; y += 1) point(x, y, 5, mouth.meta.throat, 'translucent_crystal');
      point(x, 69, 5, paintShroudDark(x, 69, 5), 'translucent_crystal');
    }
    for (let y = 70; y <= 74; y += 1) {
      for (const sx of [-3, 3]) point(sx, y, 5, paintShroudDark(sx, y, 5), 'translucent_crystal');
    }
  }, 'ashlar');

  // 8. JAW: Hollow wailing lower mandible with contoured spectral tongue trough (NO condyle call)
  partMat('jaw', 'head', [0, 72, 5], [-6, 67, 4], [6, 76, 16], ({ point, clearPt, loft }) => {
    loft(HEAD_PROFILE, 5, 15, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return [paintSkullShadow(x, y, z), 'ashlar'];
      }
      return [col, 'ashlar'];
    });
    for (let z = 9; z <= 13; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const tongueTop = ax <= 1 ? 69 : 71;
        for (let y = tongueTop + 1; y <= 75; y += 1) clearPt(x, y, z);
        point(x, 68, z, paintSkullShadow(x, 68, z), 'ashlar');
        if (ax === 0 && z === 12) {
          point(0, 69, 12, mouth.meta.tongue, isTieredAccent ? 'emissive_rune' : 'ashlar');
        } else {
          for (let y = 69; y <= tongueTop; y += 1) point(x, y, z, paintSkullShadow(x, y, z), 'ashlar');
        }
      }
    }
  }, 'ashlar');

  // 9. ARMS: Gaunt spectral arms with flowing translucent robe sleeves (`translucent_crystal`),
  //    iron shackle vambraces (`metallic_forged`), and clawed glowing spectral hands
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const shX = sx * 16;

    partMat(`arm_${side}_upper`, 'torso', [shX, 62, 0], [shX - 7, 44, -8], [shX + 7, 65, 8], ({ point, rod }) => {
      rod(
        [
          [shX, 62, 0, 3.2],
          [shX + sx * 2, 54, 1, 2.8],
          [shX + sx * 3, 46, 2, 2.5],
        ],
        (x, y, z) => paintShroudDark(x, y, z),
        'translucent_crystal'
      );
      // Wide flowing translucent sleeve mantle (`translucent_crystal`)
      fillBox(point, shX - 4, 45, -6, shX + 5, 62, 5, (x, y, z) => {
        const dx = (x - (shX + sx * 1.5)) / 4.4;
        const dz = (z + 0.5) / 5.4;
        const d = Math.hypot(dx, dz);
        if (d < 0.68 || d > 1.04) return null;
        return [shadeEctoplasm(x, y, z, 0.2), 'translucent_crystal'];
      });
    });

    const elX = shX + sx * 3;
    partMat(`arm_${side}_lower`, `arm_${side}_upper`, [elX, 46, 2], [elX - 7, 25, -8], [elX + 7, 48, 12], ({ point, rod }) => {
      rod(
        [
          [elX, 46, 2, 2.6],
          [elX + sx * 1, 38, 4, 2.3],
          [elX + sx * 1, 32, 6, 2.1],
        ],
        (x, y, z) => shadeEctoplasm(x, y, z, 0.15),
        'translucent_crystal'
      );
      // Trailing spectral tattered sleeve drape hanging below elbow (`translucent_crystal`)
      fillBox(point, elX - 2, 28, -5, elX + 2, 44, 3, (x, y, z) => {
        if (y < 32 && Math.abs(x - elX) > 1) return null;
        return [shadeEctoplasm(x, y, z, 0.28), 'translucent_crystal'];
      });
      // Heavy forged iron shackle vambrace with dangling broken chain link
      fillBox(point, elX - 3, 35, 2, elX + 4, 40, 8, (x, y, z) => {
        const d = Math.hypot((x - (elX + sx * 0.5)) / 3.2, (z - 5) / 3.0);
        if (d < 0.72 || d > 1.06) return null;
        return [shadeIron(x, y, z), isTieredAccent ? 'forged_metal' : 'translucent_crystal'];
      });
      if (isChainSovereign) {
        for (let dy = 0; dy <= 7; dy += 2) {
          fillSphere(point, elX + sx * 2, 34 - dy, 7, 1.15, (x, y, z) => [shadeIron(x, y, z), 'forged_metal']);
        }
      }
      // Elongated gaunt spectral claw fingers (`translucent_crystal` with glowing soul-fire tips)
      for (const fx of [-2, 0, 2]) {
        rod(
          [
            [elX + sx * 1 + fx, 32, 6, 1.1],
            [elX + sx * 1 + fx, 28, 9, 0.9],
            [elX + sx * 1 + fx, 26, 11, 0.7],
          ],
          (x, y, z) => (y <= 28 ? shadeSoulFire(x, y, z) : shadeEctoplasm(x, y, z, 0.3)),
          'translucent_crystal'
        );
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

function _w8aOrig_buildVisual(ctx = {}) {
  return buildGhostEliteRig(ASSET_ID, ctx);
}

function _w8aOrig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildGhostEliteRig(ASSET_ID, id);
  }
  return buildGhostEliteRig(id || ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.64, y: 0, z: -0.52 }),
  max: Object.freeze({ x: 0.64, y: 2.0, z: 0.42 }),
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
  name: '古堡怨灵领主',
  nameEn: 'Castle Wraith Lord',
  lore: '游荡于荒废古堡地穴与断壁遗迹的怨灵领主，残破铁王冠与锈蚀锁链肩甲悬浮于层叠幽蓝灵袍之上，双侧魂灯磷火绕身明灭，幽雾尾幔垂地无声滑行。',
  tags: ['creature', 'fauna', 'ghost', 'elite', 'floating_ethereal', 'crypt', 'ruin', 'dungeon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'floating_ethereal',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 9,
    maxHp: 112,
    ac: 16,
    speed: 9.4,
    abilities: { STR: 10, DEX: 18, CON: 14, INT: 17, WIS: 16, CHA: 19 },
    actions: ['attack', 'special', 'roar'],
    xpReward: 560,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildGhostEliteRig(ASSET_ID, {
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
  name: '古堡怨灵领主',
  nameEn: 'Castle Wraith Lord',
  lore: '游荡于荒废古堡地穴与断壁遗迹的怨灵领主，残破铁王冠与锈蚀锁链肩甲悬浮于层叠幽蓝灵袍之上，双侧魂灯磷火绕身明灭，幽雾尾幔垂地无声滑行。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  rigCategory: 'floating_ethereal',
  sizeTier: 'large_humanoid',
  voxelSizeMeters: VOXEL_SIZE,
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  tags: Object.freeze(['creature', 'fauna', 'ghost', 'elite', 'floating_ethereal', 'crypt', 'ruin', 'dungeon']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'floating_ethereal',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ghost',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'special', 'roar']),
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
