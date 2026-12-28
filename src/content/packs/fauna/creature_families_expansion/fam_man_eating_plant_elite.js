/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_man_eating_plant_elite.js
 * Session 5 Phase 4 - Wave P4F08 - Seat neon02
 *
 * Asset: `cfam_man_eating_plant_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 瘴沼噬王食人花 / Blightmaw Devourer Sovereign
 *
 * Creature V3.2 Craft Highlights:
 * - Towering carnivorous botanical sovereign silhouette (`axialProfile`, `sculptor`):
 *   armored thorn-plated radial root pedestal firmly anchored flush at `y = 0` on both LOD0
 *   and LOD1, sinuous S-curved thorny main stalk (`spine_0`, `spine_1`, `neck_0`), colossal
 *   double-tiered crimson-violet toxic floral corolla crown and directly voxel-sculpted
 *   serrated giant jaws (`head` + `jaw`, strictly without `oralSculpt.condyle`), bioluminescent
 *   lure venom-sacs and glowing pollen bulbs (`emissive_rune` + `translucent_crystal`), and
 *   multi-segmented thorny strangling vine whips (`vine_L/R_0/1`, `tail_0/1`).
 * - Strict `L = -X, R = +X` bilateral symmetry, pre-wired equipment sockets (`hand.R`,
 *   `hand.L`, `back.high`, `head`), `serpentine` motion profile (`strideHz = 1.43`,
 *   `idle = 'coil'`), `JointConstraints.jointLimits`, and full `VARIANT_MATRIX` /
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
} from '../../../../core/creature_motion/AnatomyLoft.js';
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
  archetype: "amorphous_slime",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#2d4a26",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#98e048",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;
export const EYELESS_REASON = "botanical_predator";
export const eyelessReason = EYELESS_REASON;

export const EYE_SOCKETS = Object.freeze([]);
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


export const ASSET_ID = 'cfam_man_eating_plant_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'bloom_sovereign']);
const SPECIALTIES = Object.freeze(['mire_strangler', 'spore_lurer', 'thorn_devourer']);
const REGIONAL_COATS = Object.freeze([null, 'deep_forest_crimson']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'man_eating_plant',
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
          familyId: 'man_eating_plant',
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
  familyId: 'man_eating_plant',
  speciesId: 'man_eating_plant',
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
  id: 'man_eating_plant',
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
  'attack_bite',
  'attack_charge',
  'attack_tail_sweep',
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
  eyeless: true,
  nocturnalDilate: 0.0,
  nightGlow: 0.0,
  moodTint: 'none',
});
export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sun_bask']),
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 1.43,
  sway: 0.16,
  lateral: 0,
  counter: 0.08,
  tailLag: 0.52,
  crestLag: 0.28,
  breathHz: 0.38,
  breath: 0.02,
  curiosity: 0.16,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.44,
  availableActions: AVAILABLE_ACTIONS,
});


export const INTELLIGENCE_TIER = 'Instinct';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'flee_panic']);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -12.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'vine_r',
      bone: 'vine_R_1',
      at: Object.freeze([0.14, 0.12, 0.22]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'vine_l',
      bone: 'vine_L_1',
      at: Object.freeze([-0.14, 0.12, 0.22]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back_high',
      bone: 'spine_1',
      at: Object.freeze([0, 0.42, -0.26]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 0.44, 0.08]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintRootBark = paint('timber', 0x3b2f24);
const paintRootDark = paint('timber', 0x261f18);
const paintStalkMoss = paint('scale', 0x2f5e36);
const paintStalkDeep = paint('scale', 0x1e4026);
const paintLeafBright = paint('scale', 0x457d3b);
const paintPetalViolet = paint('plaster', 0x6b216e);
const paintPetalCrimson = paint('plaster', 0x9e1c4b);
const paintPetalDark = paint('plaster', 0x451242);
const paintPetalLip = paint('plaster', 0xc92a5c);
const paintThornBone = paint('plaster', 0xe5dcc3);
const paintThornDark = paint('timber', 0x5c4632);

const PAL = Object.freeze({
  venomLime: 0x84cc16,
  venomBright: 0xd9f99d,
  pollenGold: 0xfacc15,
  pollenGlow: 0xfef08a,
  lureMagenta: 0xe879f9,
  nectarAmber: 0x4ade80,
  mawDeep: 0x290c24,
  tongueFlesh: 0xbe185d,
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
  const regional = raw.regional === 'deep_forest_crimson' ? 'deep_forest_crimson' : null;
  return { familyId: 'man_eating_plant', rank, specialty, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.14, 0.14], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  spine_0: jointLimits('spine_0', false, { rx: [-0.32, 0.34], ry: [-0.38, 0.38], rz: [-0.28, 0.28] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.36, 0.38], ry: [-0.42, 0.42], rz: [-0.3, 0.3] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.4, 0.44], ry: [-0.48, 0.48], rz: [-0.3, 0.3] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.46], ry: [-0.5, 0.5], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.68], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  vine_L_0: jointLimits('vine_L_0', false, { rx: [-0.85, 0.85], ry: [-0.65, 0.65], rz: [-0.72, 0.45] }),
  vine_L_1: jointLimits('vine_L_1', false, { rx: [-0.95, 0.75], ry: [-0.55, 0.55], rz: [-0.6, 0.45] }),
  vine_R_0: jointLimits('vine_R_0', false, { rx: [-0.85, 0.85], ry: [-0.65, 0.65], rz: [-0.45, 0.72] }),
  vine_R_1: jointLimits('vine_R_1', false, { rx: [-0.95, 0.75], ry: [-0.55, 0.55], rz: [-0.45, 0.6] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.55, 0.55], ry: [-0.55, 0.55], rz: [-0.45, 0.45] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.65, 0.65], ry: [-0.6, 0.6], rz: [-0.5, 0.5] }),
});

// Bulbous floral calyx dome profile along z (-8..+12)
const CALYX_PROFILE = axialProfile([
  [-8, 63.0, 7.6, 7.4],
  [-3, 64.0, 12.2, 11.4],
  [2, 64.5, 13.4, 12.0],
  [7, 64.2, 12.6, 11.2],
  [12, 63.6, 9.6, 8.6],
]);

// Material-aware bone sculptor: ALWAYS evaluates paint() functions and binds canonical semantic materials
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'foliage') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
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
            color: typeof color === 'number' && color !== 0 ? color : 0x2f5e36,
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
      draw({ point, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'foliage') {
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

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 'foliage') {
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

function drawThorn(point, x0, y0, z0, dx, dy, dz, len, rBase, mat = 'foliage') {
  for (let i = 0; i <= len; i++) {
    const t = i / Math.max(1, len);
    const rad = Math.max(0.8, (1 - t * 0.72) * rBase);
    fillSphere(
      point,
      x0 + dx * i,
      y0 + dy * i,
      z0 + dz * i,
      rad,
      (x, y, z) => (t > 0.5 ? paintThornBone(x, y, z) : paintThornDark(x, y, z)),
      mat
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
  makeRigidSocket('vine.R', 'vine_R_1', 0.14, 0.12, 0.22),
  makeRigidSocket('vine.L', 'vine_L_1', -0.14, 0.12, 0.22),
  makeRigidSocket('back.high', 'spine_1', 0, 0.42, -0.26),
  makeRigidSocket('head', 'head', 0, 0.44, 0.08),
]);

function buildManEatingPlantEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isCrimson = look.regional === 'deep_forest_crimson';
  const isLord = look.rank === 'lord';
  const isBloomSovereign = look.form === 'bloom_sovereign';
  const specRole = look['specialty'];
  const isMireStrangler = look.rank === 'specialist' && specRole === 'mire_strangler';
  const isSporeLurer = look.rank === 'specialist' && specRole === 'spore_lurer';
  const isThornDevourer = look.rank === 'specialist' && specRole === 'thorn_devourer';
  const isBloomBoost = isBloomSovereign || isLord;

  const shadeStalk = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1);
    if (isMireStrangler && n > 0.55) return paintStalkDeep(x, y, z);
    if (n > 0.72) return paintLeafBright(x, y, z);
    if (n > 0.32) return paintStalkMoss(x, y, z);
    return paintStalkDeep(x, y, z);
  };

  const shadePetal = (x, y, z, edgeBias = 0) => {
    const n = hash3(x >> 1, y >> 1, z >> 1) + edgeBias;
    if (isCrimson) {
      return n > 0.65 ? paintPetalLip(x, y, z) : paintPetalCrimson(x, y, z);
    }
    if (isSporeLurer && n > 0.72) return PAL.lureMagenta;
    if (n > 0.74) return paintPetalLip(x, y, z);
    if (n > 0.36) return paintPetalCrimson(x, y, z);
    return n > 0.14 ? paintPetalViolet(x, y, z) : paintPetalDark(x, y, z);
  };

  const shadeVenomGlow = (x, y, z) => {
    const n = hash3(x, y, z);
    return n > 0.55 ? PAL.venomBright : PAL.venomLime;
  };

  const shadePollen = (x, y, z) => {
    const n = hash3(x, y, z);
    return n > 0.5 ? PAL.pollenGlow : PAL.pollenGold;
  };

  const rigHandle = rig(id, VOXEL_SIZE, 'serpentine', normalizedCtx, {
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    lodStep: 2,
    rooted: true,
  });

  sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  // 1. PELVIS: Massive thorn-armored radial root pedestal firmly rooted flush at y = 0..2
  partMat('pelvis', 'root', [0, 12, 0], [-24, 0, -24], [24, 24, 24], ({ point, rod }) => {
    // Central armored root-bulb core flush at y = 0..16
    for (let y = 0; y <= 16; y++) {
      const t = y / 16;
      const rad = 14.5 - t * 5.2;
      for (let z = -Math.ceil(rad); z <= Math.ceil(rad); z++) {
        for (let x = -Math.ceil(rad); x <= Math.ceil(rad); x++) {
          const d = Math.hypot(x / rad, z / rad);
          if (d > 1.0) continue;
          const isVein = y >= 4 && y <= 13 && d > 0.85 && Math.abs((x + z) % 7) === 0;
          if (isVein) {
            point(x, y, z, shadeVenomGlow(x, y, z), 'emissive_rune');
          } else {
            point(x, y, z, d > 0.72 ? paintRootBark(x, y, z) : paintRootDark(x, y, z), 'timber');
          }
        }
      }
    }

    // 6 heavy radial buttress roots gripping the ground flush at y = 0..3 (survives LOD1 step = 2)
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + Math.PI / 6;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      rod(
        [
          [cos * 7, 13, sin * 7, 4.4],
          [cos * 14, 7, sin * 14, 3.8],
          [cos * 20, 2.5, sin * 20, 3.2],
        ],
        (x, y, z) => (y <= 3 ? paintRootDark(x, y, z) : paintRootBark(x, y, z)),
        'timber'
      );
      const gx = Math.round(cos * 19);
      const gz = Math.round(sin * 19);
      fillBox(point, gx - 3, 0, gz - 3, gx + 3, 2, gz + 3, (x, y, z) => {
        if (Math.hypot(x - gx, z - gz) > 3.2) return null;
        return paintRootDark(x, y, z);
      }, 'timber');
      drawThorn(point, cos * 13, 10, sin * 13, cos * 0.45, 0.85, sin * 0.45, isThornDevourer ? 6 : 4, 1.8, 'timber');
    }

    // Broad serrated poison-veined basal rosette leaves radiating from the root crown
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      for (let d = 9; d <= 21; d++) {
        const t = (d - 9) / 12;
        const ly = Math.round(14 + Math.sin(t * Math.PI) * 5 - t * 3);
        const halfW = Math.round(3.8 * Math.sin(t * Math.PI) + 1.2);
        for (let w = -halfW; w <= halfW; w++) {
          const lx = Math.round(cos * d - sin * w);
          const lz = Math.round(sin * d + cos * w);
          for (let dy = 0; dy <= 1; dy++) {
            const isMidVein = Math.abs(w) === 0 && d % 2 === 0;
            point(
              lx,
              ly + dy,
              lz,
              isMidVein ? shadeVenomGlow(lx, ly + dy, lz) : shadeStalk(lx, ly + dy, lz),
              isMidVein ? 'emissive_rune' : 'foliage'
            );
          }
        }
      }
    }
  }, 'timber');

  // 2. SPINE_0 & SPINE_1: Muscular S-curved thorny stalk with glowing venom-bulb sacs
  partMat('spine_0', 'pelvis', [0, 16, 0], [-14, 14, -14], [14, 38, 12], ({ point, rod }) => {
    rod(
      [
        [0, 16, 0, 6.4],
        [0, 26, -3, 5.6],
        [0, 36, -5, 5.2],
      ],
      (x, y, z) => shadeStalk(x, y, z),
      'foliage'
    );
    const thornLen = isThornDevourer ? 7 : 4;
    for (const sx of [-1, 1]) {
      drawThorn(point, sx * 5, 22, -2, sx * 0.85, 0.45, -0.2, thornLen, 1.8, 'foliage');
      drawThorn(point, sx * 5, 31, -4, sx * 0.85, 0.45, -0.2, thornLen, 1.8, 'foliage');
    }
    if (isThornDevourer) {
      drawThorn(point, 0, 20, -6, 0, 0.4, -0.9, 6, 2.0, 'foliage');
      drawThorn(point, 0, 30, -8, 0, 0.4, -0.9, 6, 2.0, 'foliage');
    } else if (isMireStrangler) {
      // Heavy coiled strangling vine collar spiraling around lower stalk
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        fillSphere(point, Math.cos(ang) * 7.5, 19 + i * 0.9, -2 + Math.sin(ang) * 7.0, 1.8, shadeStalk, 'foliage');
      }
    } else if (isSporeLurer) {
      // Clustered glowing spore bulbs encircling lower stalk
      for (const [bx, by, bz] of [[-6, 24, 2], [6, 24, 2], [-5, 33, -1], [5, 33, -1]]) {
        fillSphere(point, bx, by, bz, 2.2, shadePollen, 'emissive_rune');
      }
    }
    fillSphere(point, 0, 25, 3, 2.0, shadeVenomGlow, 'emissive_rune');
    fillSphere(point, -4, 32, 0, 1.7, shadeVenomGlow, 'emissive_rune');
    fillSphere(point, 4, 32, 0, 1.7, shadeVenomGlow, 'emissive_rune');
  }, 'foliage');

  partMat('spine_1', 'spine_0', [0, 36, -5], [-14, 34, -14], [14, 56, 10], ({ point, rod }) => {
    rod(
      [
        [0, 36, -5, 5.2],
        [0, 45, -4, 5.0],
        [0, 54, -1, 5.2],
      ],
      (x, y, z) => shadeStalk(x, y, z),
      'foliage'
    );
    const sacRad = isSporeLurer || isLord ? 3.8 : 3.0;
    for (const sx of [-1, 1]) {
      fillSphere(point, sx * 7, 47, -2, sacRad, (x, y, z) => {
        const d = Math.hypot(x - sx * 7, y - 47, z + 2);
        if (d <= sacRad * 0.72) return [isSporeLurer ? shadePollen(x, y, z) : shadeVenomGlow(x, y, z), 'emissive_rune'];
        return [PAL.nectarAmber, 'translucent_crystal'];
      });
      drawThorn(point, sx * 4, 42, -5, sx * 0.7, 0.5, -0.5, isThornDevourer ? 7 : 4, 1.6, 'foliage');
    }
  }, 'foliage');

  // 3. NECK_0: Thick ribbed floral calyx collar supporting the sovereign devourer head
  partMat('neck_0', 'spine_1', [0, 54, -1], [-10, 52, -10], [10, 65, 10], ({ point, rod }) => {
    rod(
      [
        [0, 54, -1, 5.6],
        [0, 62, 1, 6.4],
      ],
      (x, y, z) => shadeStalk(x, y, z)
    );
    // Armored emerald sepal ruff under calyx
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      drawThorn(point, cos * 5, 59, sin * 5 + 1, cos * 0.85, 0.35, sin * 0.85, 4, 2.0);
    }
  });

  // 4. HEAD: Colossal double-tiered crimson-violet toxic floral corolla crown,
  //    upper serrated predator jaw & specialty-distinct pollen/thorn/vine crown
  partMat('head', 'neck_0', [0, 62, 1], [-26, 54, -16], [26, 94, 26], ({ point, loft, rod }) => {
    loft(CALYX_PROFILE, -8, 12, (x, y, z, v, u) => {
      if (z >= 9 && y <= 65 && Math.hypot(x / 10.2, (y - 61) / 7.5) < 1.0) {
        return null;
      }
      if (z >= 0 && y <= 66 && Math.hypot(x / 10.6, (y - 61) / 8.0) < 1.0) {
        return [PAL.mawDeep, 'foliage'];
      }
      if (v > 0.25 && hash3(x >> 2, y >> 2, z >> 2) > 0.86) {
        return [PAL.lureMagenta, 'emissive_rune'];
      }
      return [shadePetal(x, y, z, v * 0.2), 'foliage'];
    });

    for (let z = 9; z <= 22; z++) {
      const t = (z - 9) / 13;
      const halfW = Math.round(11.5 * Math.cos(t * Math.PI * 0.44));
      const archY = Math.round(67 + Math.sin(t * Math.PI) * 3.5);
      for (let x = -halfW; x <= halfW; x++) {
        const edge = Math.abs(x) / Math.max(1, halfW);
        const yBot = archY - Math.round((1 - edge * edge) * 2.5);
        for (let y = yBot; y <= archY + 3; y++) {
          const isLip = edge > 0.78 || z >= 20;
          point(x, y, z, isLip ? paintPetalLip(x, y, z) : shadePetal(x, y, z, 0.18), 'foliage');
        }
      }
    }

    const fangBonus = isThornDevourer ? 2 : 0;
    const upperTeeth = [
      [-9, 13, 4 + fangBonus], [-7, 16, 4 + fangBonus], [-4, 19, 5 + fangBonus], [-1, 21, 5 + fangBonus],
      [1, 21, 5 + fangBonus], [4, 19, 5 + fangBonus], [7, 16, 4 + fangBonus], [9, 13, 4 + fangBonus],
    ];
    for (const [tx, tz, len] of upperTeeth) {
      drawThorn(point, tx, 66, tz, 0, -0.92, 0.25, len, 1.3, 'foliage');
    }

    fillBox(point, -7, 55, 4, 7, 65, 8, PAL.mawDeep, 'foliage');
    fillSphere(point, 0, 64, 8, 3.2, shadeVenomGlow, 'emissive_rune');

    // DOUBLE-TIERED FLARED TOXIC COROLLA PETALS (expanded on bloom_sovereign / lord)
    const outerRadius = (isBloomSovereign ? 23 : 20) + (isLord ? 2 : 0);
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + Math.PI / 8;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      for (let r = 10; r <= outerRadius; r++) {
        const t = (r - 10) / (outerRadius - 10);
        const px = Math.round(cos * r);
        const py = Math.round(67 + sin * r * 0.85);
        const pz = Math.round(3 - t * 6);
        const rad = Math.max(1.2, 2.8 * Math.sin(t * Math.PI) + 1.0);
        fillSphere(point, px, py, pz, rad, (x, y, z) => {
          if (t > 0.72) return [PAL.lureMagenta, 'emissive_rune'];
          return [shadePetal(x, y, z, t * 0.25), 'foliage'];
        });
      }
      const innerAng = ang + Math.PI / 8;
      const icos = Math.cos(innerAng);
      const isin = Math.sin(innerAng);
      for (let r = 9; r <= (isBloomSovereign ? 18 : 16); r++) {
        const t = (r - 9) / 7;
        const px = Math.round(icos * r);
        const py = Math.round(67 + isin * r * 0.82);
        const pz = Math.round(8 - t * 3);
        fillSphere(point, px, py, pz, 1.9, (x, y, z) => {
          if (t > 0.68) return [shadePollen(x, y, z), 'emissive_rune'];
          return [paintPetalLip(x, y, z), 'foliage'];
        });
      }
    }

    // Twin arching bioluminescent pollen-lure stamens sprouting from crown
    for (const sx of [-1, 1]) {
      rod(
        [
          [sx * 4, 75, 4, 1.5],
          [sx * 9, 82, 10, 1.3],
          [sx * 11, 80, 18, 1.1],
        ],
        (x, y, z) => shadeStalk(x, y, z),
        'foliage'
      );
      fillSphere(point, sx * 11, 79, 19, isSporeLurer ? 3.2 : 2.4, shadePollen, 'emissive_rune');
      fillSphere(point, sx * 11, 79, 19, isSporeLurer ? 4.2 : 3.4, (x, y, z) => {
        const d = Math.hypot(x - sx * 11, y - 79, z - 19);
        if (d < (isSporeLurer ? 3.3 : 2.5) || d > (isSporeLurer ? 4.2 : 3.4)) return null;
        return [PAL.nectarAmber, 'translucent_crystal'];
      });
    }
    // Specialty & rank floral head crowns:
    if (isSporeLurer) {
      // Extra central twin high spore-lantern crown stalks arching over the corolla
      for (const sx of [-1, 1]) {
        rod([[sx * 3, 76, 2, 1.3], [sx * 7, 88, 6, 1.1], [sx * 5, 90, 14, 1.0]], shadeStalk, 'foliage');
        fillSphere(point, sx * 5, 90, 15, 2.6, PAL.lureMagenta, 'emissive_rune');
      }
    } else if (isThornDevourer) {
      // Armored saw-thorn crest horns crowning the top of the predator dome
      for (const sx of [-1, 1]) {
        drawThorn(point, sx * 5, 76, 8, sx * 0.45, 0.85, 0.35, 9, 2.2, 'foliage');
        drawThorn(point, sx * 8, 73, 12, sx * 0.55, 0.7, 0.4, 7, 1.8, 'foliage');
      }
    } else if (isLord) {
      // Sovereign triple royal sepal spire crown with glowing pollen halo
      rod([[0, 76, 4, 2.0], [0, 88, 2, 1.4], [0, 92, 6, 1.2]], shadePetal, 'foliage');
      fillSphere(point, 0, 92, 7, 2.4, shadePollen, 'emissive_rune');
    }
  }, 'foliage');

  // 5. JAW: Massive lower predatory floral mandible with serrated bone teeth & coiled nectar tongue
  partMat('jaw', 'head', [0, 60, 5], [-13, 50, 3], [13, 66, 24], ({ point, rod }) => {
    for (let z = 6; z <= 21; z++) {
      const t = (z - 6) / 15;
      const halfW = Math.round(11.0 * Math.cos(t * Math.PI * 0.44));
      const baseY = Math.round(57 - Math.sin(t * Math.PI) * 2.5);
      for (let x = -halfW; x <= halfW; x++) {
        const edge = Math.abs(x) / Math.max(1, halfW);
        for (let y = baseY; y <= baseY + 3; y++) {
          const isInner = edge < 0.7 && y >= baseY + 2;
          if (isInner) {
            point(x, y, z, PAL.mawDeep, 'foliage');
          } else {
            point(x, y, z, edge > 0.76 ? paintPetalLip(x, y, z) : shadePetal(x, y, z, 0.1), 'foliage');
          }
        }
      }
    }
    const lowerBonus = isThornDevourer ? 2 : 0;
    const lowerTeeth = [
      [-8, 12, 4 + lowerBonus], [-6, 16, 4 + lowerBonus], [-3, 19, 5 + lowerBonus], [0, 20, 5 + lowerBonus],
      [3, 19, 5 + lowerBonus], [6, 16, 4 + lowerBonus], [8, 12, 4 + lowerBonus],
    ];
    for (const [tx, tz, len] of lowerTeeth) {
      drawThorn(point, tx, 59, tz, 0, 0.92, 0.25, len, 1.25, 'foliage');
    }
    rod(
      [
        [0, 59, 8, 2.2],
        [0, 60, 14, 1.9],
        [0, 62, 18, 1.5],
      ],
      (x, y, z) => (z >= 16 ? PAL.lureMagenta : PAL.tongueFlesh),
      'foliage'
    );
    fillSphere(point, 0, 62, 19, 1.7, shadePollen, 'emissive_rune');
  }, 'foliage');

  // 6. STRANGLING THORNY VINE WHIPS (vine_{L,R}_{0,1}) — strictly mirrored L = -X, R = +X
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const vineThick = isMireStrangler ? 1.0 : 0;

    partMat(
      `vine_${side}_0`,
      'spine_0',
      [sx * 6, 26, 0],
      [sx < 0 ? -30 : 4, 18, -10],
      [sx < 0 ? -4 : 30, 48, 18],
      ({ point, rod }) => {
        rod(
          [
            [sx * 6, 26, 0, 3.4 + vineThick],
            [sx * 16, 33, 5, 3.0 + vineThick],
            [sx * 24, 40, 10, 2.6 + vineThick],
          ],
          (x, y, z) => shadeStalk(x, y, z),
          'foliage'
        );
        drawThorn(point, sx * 13, 32, 3, sx * 0.4, 0.85, 0.3, isThornDevourer ? 6 : 4, 1.5, 'foliage');
        drawThorn(point, sx * 19, 36, 7, sx * 0.3, 0.85, 0.4, isThornDevourer ? 6 : 4, 1.4, 'foliage');
        if (isMireStrangler) {
          // Secondary constrictor coil loop wrapping mid-vine
          rod(
            [[sx * 12, 30, 2, 1.8], [sx * 18, 38, 10, 1.7], [sx * 22, 35, 13, 1.6]],
            paintLeafBright,
            'foliage'
          );
        }
      },
      'foliage'
    );

    partMat(
      `vine_${side}_1`,
      `vine_${side}_0`,
      [sx * 24, 40, 10],
      [sx < 0 ? -38 : 16, 30, 6],
      [sx < 0 ? -16 : 38, 62, 32],
      ({ point, rod }) => {
        rod(
          [
            [sx * 24, 40, 10, 2.6 + vineThick * 0.7],
            [sx * 30, 48, 18, 2.2 + vineThick * 0.6],
            [sx * 26, 54, 25, 1.8 + vineThick * 0.5],
          ],
          (x, y, z) => shadeStalk(x, y, z),
          'foliage'
        );
        drawThorn(point, sx * 29, 46, 16, sx * 0.7, 0.5, 0.5, isThornDevourer ? 6 : 4, 1.3, 'foliage');
        if (isMireStrangler) {
          // Twin hooked grasping tendril claws at vine tip
          rod([[sx * 26, 54, 25, 1.4], [sx * 22, 57, 29, 1.0]], paintStalkDeep, 'foliage');
          rod([[sx * 26, 54, 25, 1.4], [sx * 31, 56, 28, 1.0]], paintStalkDeep, 'foliage');
        }
        fillSphere(point, sx * 26, 54, 26, isSporeLurer ? 3.0 : 2.4, isSporeLurer ? shadePollen : shadeVenomGlow, 'emissive_rune');
      },
      'foliage'
    );
  }

  // 7. REAR THORNY WHIP TENDRILS (tail_0, tail_1) sweeping back & upward for balance
  partMat('tail_0', 'spine_0', [0, 24, -6], [-9, 16, -24], [9, 38, -4], ({ point, rod }) => {
    rod(
      [
        [0, 24, -6, 3.4],
        [0, 28, -14, 3.0],
        [0, 34, -21, 2.6],
      ],
      (x, y, z) => shadeStalk(x, y, z)
    );
    drawThorn(point, 0, 29, -14, 0, 0.85, -0.45, 4, 1.5);
  });

  partMat('tail_1', 'tail_0', [0, 34, -21], [-8, 30, -34], [8, 52, -19], ({ point, rod }) => {
    rod(
      [
        [0, 34, -21, 2.5],
        [0, 42, -27, 2.1],
        [0, 48, -31, 1.7],
      ],
      (x, y, z) => shadeStalk(x, y, z)
    );
    fillSphere(point, 0, 49, -31, 2.2, shadePollen, 'emissive_rune');
  });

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
  return buildManEatingPlantEliteRig(ASSET_ID, ctx);
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildManEatingPlantEliteRig(ASSET_ID, id);
  }
  return buildManEatingPlantEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.84, y: 0, z: -0.82 }),
  max: Object.freeze({ x: 0.84, y: 2.1, z: 0.72 }),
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
  name: '瘴沼噬王食人花',
  nameEn: 'Blightmaw Devourer Sovereign',
  lore: '盘踞于腐沼与古林幽谷的噬王食人花，棘甲盘根牢牢扎地，双层紫红剧毒花冠环绕利齿巨颚，荧光毒囊与花粉球在瘴气中闪烁诱敌，四条带刺绞杀主藤鞭蓄势待发。',
  tags: ['creature', 'fauna', 'man_eating_plant', 'elite', 'serpentine', 'marsh', 'deep_forest'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'serpentine',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 9,
    maxHp: 132,
    ac: 15,
    speed: 6.4,
    abilities: { STR: 20, DEX: 12, CON: 20, INT: 5, WIS: 12, CHA: 10 },
    actions: ['attack_bite', 'attack_tail_sweep', 'roar'],
    xpReward: 575,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildManEatingPlantEliteRig(ASSET_ID, {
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

export const eyelessWaiver = true;
export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyelessWaiver: true,
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '瘴沼噬王食人花',
  nameEn: 'Blightmaw Devourer Sovereign',
  lore: '盘踞于腐沼与古林幽谷的噬王食人花，棘甲盘根牢牢扎地，双层紫红剧毒花冠环绕利齿巨颚，荧光毒囊与花粉球在瘴气中闪烁诱敌，四条带刺绞杀主藤鞭蓄势待发。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  rigCategory: 'serpentine',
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
  tags: Object.freeze(['creature', 'fauna', 'man_eating_plant', 'elite', 'serpentine', 'marsh', 'deep_forest']),
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'man_eating_plant',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack_bite', 'attack_tail_sweep', 'roar']),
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
