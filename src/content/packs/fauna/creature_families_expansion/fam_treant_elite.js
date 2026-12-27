/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_treant_elite.js
 * Session 5 Phase 4 - Wave P4F02 - Seat neon02
 *
 * Asset: `cfam_treant_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 古林树精长老 / Ancient Grove Treant Elder
 *
 * Creature V3.2 Craft Highlights:
 * - Towering ironwood elder treant silhouette (`axialProfile`, `sculptor`, `loftSocketPlug`):
 *   knotted ironwood burl armor across broad shoulders and chest, deep recessed luminous
 *   emerald-amber rune heart core (`emissive_rune` + `translucent_crystal`), sweeping stag-antler
 *   ancient branch canopy crowned with lush layered foliage and hanging moss-vine tendrils.
 * - Gnarled bark-fissure maw & hanging lichen beard wired via `oralSculpt` (`oral: mouth.meta`)
 *   with articulated lower bark jaw and glowing forest-amber eyes (`emissive_rune`).
 * - Heavy root-knotted bough arms (`arm_{L,R}_{upper,lower}`, strictly L = -X, R = +X) with
 *   glowing sap-rune channels and stout coiled-root trunk legs (`leg_{L,R}_{upper,lower,foot}`)
 *   grounded with wide splayed root-feet strictly flush at `y = 0` on both LOD0 and LOD1.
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
  clade: "botanical_treant_mandrake",
  archetype: "heavy_biped",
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
        -0.144,
        0.024,
        0.192
      ],
      "max": [
        -0.072,
        0.096,
        0.24
      ]
    },
    "center": [
      -0.108,
      0.06,
      0.216
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.024,
    "pupilShape": "GlowingCore",
    "irisHex": "#fbbf24",
    "eyelidHex": "#33251b",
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
        0.096,
        0.024,
        0.192
      ],
      "max": [
        0.168,
        0.096,
        0.24
      ]
    },
    "center": [
      0.132,
      0.06,
      0.216
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.024,
    "pupilShape": "GlowingCore",
    "irisHex": "#fbbf24",
    "eyelidHex": "#33251b",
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


export const ASSET_ID = 'cfam_treant_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'antler_canopy']);
const SPECIALTIES = Object.freeze(['ironburl_warden', 'moss_caller', 'amber_heart']);
const REGIONAL_COATS = Object.freeze([null, 'autumn_amber']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'treant',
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
          familyId: 'treant',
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
  familyId: 'treant',
  speciesId: 'treant',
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
  id: 'treant',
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
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.35,
  nightGlow: 0.78,
  moodTint: 'moss_amber',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.144, 0, 0.192]),
      max: Object.freeze([-0.072, 0.144, 0.264]),
    }),
    center: Object.freeze([-0.108, 0.06, 0.216]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.024,
    pupilShape: 'GlowingCore',
    irisHex: 0xfbbf24,
    eyelidHex: 0x33251b,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.096, 0, 0.192]),
      max: Object.freeze([0.168, 0.144, 0.264]),
    }),
    center: Object.freeze([0.132, 0.06, 0.216]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.024,
    pupilShape: 'GlowingCore',
    irisHex: 0xfbbf24,
    eyelidHex: 0x33251b,
    nocturnal: true,
  }),
]);
export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'guard',
  strideHz: 1.4,
  sway: 0.056,
  lateral: 0.028,
  counter: 0.072,
  tailLag: 0.42,
  crestLag: 0.28,
  breathHz: 0.36,
  breath: 0,
  curiosity: 0.14,
  windup: 0.48,
  strike: 0.24,
  recovery: 0.56,
  availableActions: AVAILABLE_ACTIONS,
});

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintIronwood = paint('timber', 0x4a382b);
const paintBarkDeep = paint('timber', 0x33251b);
const paintBarkBurl = paint('timber', 0x634c3a);
const paintHeartwood = paint('timber', 0x7c5c42);
const paintMossDeep = paint('fur', 0x355e2e);
const paintMossLush = paint('fur', 0x52853e);
const paintMossVine = paint('fur', 0x6ba349);
const paintLeafCanopy = paint('fur', 0x2d692c);
const paintLeafSunlit = paint('fur', 0x6eb043);
const paintAutumnLeaf = paint('fur', 0xc96a28);
const paintAutumnGold = paint('fur', 0xe09a36);

const PAL = Object.freeze({
  amberCore: 0xf59e0b,
  amberBright: 0xfef08a,
  runeEmerald: 0x4ade80,
  runeTeal: 0x2dd4bf,
  eyeAmber: 0xfbbf24,
  eyeWhite: 0xfffbeb,
  rootDark: 0x291e16,
  throat: 0x241712,
  palate: 0x4a2f22,
  gum: 0x2e2420,
  tongue: 0x4d7a3c,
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
  const regional = raw.regional === 'autumn_amber' ? 'autumn_amber' : null;
  return { familyId: 'treant', rank, specialty, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.3], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.3, 0.38], ry: [-0.4, 0.4], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.32, 0.4], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.5], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.45, 0.92], ry: [-0.4, 0.4], rz: [-0.52, 0.3] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.28, 0.24], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.45, 0.92], ry: [-0.4, 0.4], rz: [-0.3, 0.52] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.28, 0.24], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.76, 0.68], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.9], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_L_foot: jointLimits('leg_L_foot', false, { rx: [-0.42, 0.42], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.76, 0.68], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.9], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_foot: jointLimits('leg_R_foot', false, { rx: [-0.42, 0.42], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Humanoid bipedal motionFit: 2 grounded coiled-root heavy foot chains strictly flush at y = 0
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

// Towering ancient ironwood trunk torso loft profile along z (-13..+13)
const TRUNK_PROFILE = axialProfile([
  [-13, 56.0, 11.2, 11.0],
  [-7, 55.0, 16.2, 15.8],
  [0, 54.0, 17.6, 17.0],
  [7, 55.0, 15.8, 15.2],
  [13, 56.5, 10.6, 10.0],
]);

// Gnarled treant elder head profile along z (-7..+14) for oralSculpt
const HEAD_PROFILE = axialProfile([
  [-7, 74.5, 6.2, 6.4],
  [-3, 75.5, 8.2, 8.0],
  [3, 75.0, 8.4, 8.0],
  [9, 73.8, 6.8, 6.4],
  [14, 72.8, 4.8, 4.6],
]);

// Material-aware bone sculptor: ALWAYS evaluates paint() functions and binds canonical semantic materials
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'timber') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const evalCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
      const point = (x, y, z, color, mat = defaultMat) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(mat));
      };
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = defaultMat) => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x4a382b,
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

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'timber') {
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

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 'timber') {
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
  makeRigidSocket('back.high', 'torso', 0, 0.48, -0.34),
  makeRigidSocket('head', 'head', 0, 0.56, 0.0),
]);

function buildTreantEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isAutumn = look.regional === 'autumn_amber';
  const isLord = look.rank === 'lord';
  const isAntlerCanopy = look.form === 'antler_canopy';
  const specRole = look['specialty'];
  const isIronburlWarden = look.rank === 'specialist' && specRole === 'ironburl_warden';
  const isMossCaller = look.rank === 'specialist' && specRole === 'moss_caller';
  const isAmberHeart = look.rank === 'specialist' && specRole === 'amber_heart';
  const isAntlerBoost = isAntlerCanopy || isLord;
  const isTieredAccent = look.rank === 'specialist' || isLord;
  const paintStoneWard = paint('ashlar', 0x677078);
  const paintStoneMoss = paint('ashlar', 0x4d5a54);

  const shadeBark = (x, y, z, v = 0) => {
    const furrow = Math.sin(x * 0.9 + y * 0.25 + z * 0.7);
    const n = hash3(x >> 1, y >> 1, z >> 1);
    if (v > (isMossCaller ? 0.36 : 0.58) && n > 0.42) return paintMossLush(x, y, z);
    if (furrow < -0.55) return paintBarkDeep(x, y, z);
    if (furrow > 0.62) return paintBarkBurl(x, y, z);
    return n > 0.45 ? paintIronwood(x, y, z) : paintBarkDeep(x, y, z);
  };

  const shadeLeaf = (x, y, z) => {
    const n = hash3(x, y, z);
    if (isAutumn) return n > 0.52 ? paintAutumnGold(x, y, z) : paintAutumnLeaf(x, y, z);
    return n > 0.58 ? paintLeafSunlit(x, y, z) : n > 0.22 ? paintLeafCanopy(x, y, z) : paintMossDeep(x, y, z);
  };

  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 71, 5],
    lip: () => 72,
    tip: 14,
    baleen: false,
    skin: (x, y, z) => shadeBark(x, y, z, 0),
    throat: PAL.throat,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });
  const oralMeta = Object.freeze({
    ...mouth.meta,
    back: 7,
    tip: 14,
    throat: PAL.throat,
    palate: PAL.palate,
    tongue: PAL.tongue,
    gum: PAL.gum,
  });

  const rigHandle = rig(id, VOXEL_SIZE, 'biped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: oralMeta,
    lodStep: 2,
  });

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugHead = loftSocketPlug(HEAD_PROFILE, -2, -1, 0.34, 2);

  // 1. PELVIS: Twisted ancient root-knot hip bole with hanging moss-vine loin curtain
  partMat('pelvis', 'root', [0, 36, 0], [-16, 22, -12], [16, 46, 12], ({ point }) => {
    for (let z = -10; z <= 10; z++) {
      for (let y = 28; y <= 45; y++) {
        for (let x = -14; x <= 14; x++) {
          const d = Math.hypot(x / 13.4, (y - 36.5) / 8.5, z / 9.8);
          if (d > 1.0) continue;
          point(x, y, z, shadeBark(x, y, z, (y - 36.5) / 8.5));
        }
      }
    }
    // Draped moss-and-vine root skirt hanging from pelvis
    for (const sx of [-9, -4, 0, 4, 9]) {
      const drop = 23 + (Math.abs(sx) % 3);
      fillBox(point, sx - 1, drop, 8, sx + 1, 35, 10, (x, y, z) => {
        if (y === drop && Math.abs(x - sx) === 1) return null;
        return y <= drop + 3 ? paintMossVine(x, y, z) : paintMossDeep(x, y, z);
      });
    }
  });

  // 2. TORSO: Towering ironwood burl-armored chest, glowing rune-amber heart core & specialty shoulder regalia
  partMat('torso', 'pelvis', [0, 44, 0], [-28, 41, -17], [28, 84, 18], ({ point, loft, rod }) => {
    loft(TRUNK_PROFILE, -13, 13, (x, y, z, v) => {
      if (y < 42) return null;
      if (z >= 7 && Math.hypot(x / 5.4, (y - 56) / 6.2) < 1.0) return null;
      return shadeBark(x, y, z, v);
    }, 'timber');

    // GLOWING ANCIENT GROVE RUNE-AMBER HEART CORE recessed inside ironwood ribcage
    const coreRadX = isAmberHeart ? 6.2 : 4.8;
    const coreRadY = isAmberHeart ? 7.0 : 5.6;
    for (let z = 6; z <= (isAmberHeart ? 14 : 12); z++) {
      for (let y = 48; y <= 64; y++) {
        for (let x = -7; x <= 7; x++) {
          const d = Math.hypot(x / coreRadX, (y - 56) / coreRadY, (z - 9.0) / 3.8);
          if (d > 1.0) continue;
          if (d < 0.48) {
            point(x, y, z, isMossCaller ? PAL.runeTeal : PAL.amberBright, 'emissive_rune');
          } else if (d < 0.78) {
            point(x, y, z, isMossCaller ? PAL.runeEmerald : PAL.amberCore, 'emissive_rune');
          } else {
            point(x, y, z, isMossCaller ? PAL.runeEmerald : PAL.amberCore, 'translucent_crystal');
          }
        }
      }
    }
    // Twisted ironwood rib-bars framing the amber core + emerald rune inlays
    for (const s of [-1, 1]) {
      fillBox(point, s * 5, 51, 10, s * 7, 61, 13, (x, y, z) => {
        if (z === 13 && (y === 53 || y === 56 || y === 59)) return [isAmberHeart ? PAL.amberBright : PAL.runeEmerald, 'emissive_rune'];
        return [paintBarkBurl(x, y, z), 'timber'];
      });
    }

    // MASSIVE IRONWOOD BURL SHOULDER ARMOR PAULDRONS + MOSS CARPET + SPECIALTY REGALIA
    const torsoMossMat = isTieredAccent ? 'foliage' : 'timber';
    for (const s of [-1, 1]) {
      fillSphere(point, s * 18.5, 66.5, -1, isIronburlWarden ? 8.6 : 7.6, (x, y, z) => {
        if (y >= 70) return [paintMossLush(x, y, z), torsoMossMat];
        if (y >= 67 && hash3(x, y, z) > 0.6) return [paintMossDeep(x, y, z), torsoMossMat];
        return [shadeBark(x, y, z, 0.3), 'timber'];
      });
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const bx = s * (18 + t * 6.5);
        const by = 70 + t * 7.2;
        const bz = -3 - t * 4.2;
        fillSphere(point, bx, by, bz, Math.max(1.2, (1 - t * 0.55) * 2.6), (x, y, z) => paintBarkBurl(x, y, z), 'timber');
        if (i >= 5) {
          fillSphere(point, bx, by + 1.5, bz, 2.4, shadeLeaf, torsoMossMat);
        }
      }
      for (const vz of [-5, 3]) {
        fillBox(point, s * 22, isMossCaller ? 47 : 54, vz, s * 23, 66, vz + 1, (x, y, z) => {
          if ((y + vz) % 5 === 0 && y < 62) return null;
          return [y < 58 ? paintMossVine(x, y, z) : paintMossLush(x, y, z), torsoMossMat];
        });
      }

      if (isIronburlWarden) {
        // Ancient standing-stone monolith ward plates bound into ironburl pauldrons with glowing emerald runes
        fillBox(point, s * 15, 68, -7, s * 21, 80, -3, (x, y, z) => {
          const isRune = z === -3 && Math.abs(Math.abs(x) - 18) <= 0 && (y >= 71 && y <= 77);
          if (isRune) return [PAL.runeEmerald, 'emissive_rune'];
          return [y % 3 === 0 ? paintStoneMoss(x, y, z) : paintStoneWard(x, y, z), 'ashlar'];
        });
        // Reinforced ironwood battlement chest collar plates
        fillBox(point, s * 6, 62, 10, s * 13, 67, 15, (x, y, z) => [
          z === 15 && y === 64 ? PAL.runeEmerald : paintBarkBurl(x, y, z),
          z === 15 && y === 64 ? 'emissive_rune' : 'timber',
        ]);
      } else if (isMossCaller) {
        // Hanging glowing spirit-bloom spore lanterns suspended from shoulder boughs
        fillSphere(point, s * 24, 72, 2, 2.2, PAL.runeTeal, 'emissive_rune');
        fillBox(point, s * 18, 46, -9, s * 20, 68, -7, (x, y, z) => [paintMossVine(x, y, z), 'foliage']);
      } else if (isAmberHeart) {
        // Crystallized fossil-amber crystal spires erupting from both ironwood shoulders
        rod([[s * 17, 70, 0, 2.4], [s * 22, 79, 2, 1.4]], PAL.amberCore, 'translucent_crystal');
        fillSphere(point, s * 21, 77, 2, 1.8, PAL.amberBright, 'emissive_rune');
      } else if (isLord) {
        // Worldtree Sovereign: towering paired ancient rune-carved back monolith boughs
        rod([[s * 12, 68, -9, 2.6], [s * 16, 82, -13, 1.6]], paintBarkBurl, 'timber');
        fillSphere(point, s * 16, 82, -13, 2.2, PAL.amberBright, 'emissive_rune');
      }
    }
  }, 'timber');

  // 3. NECK_0: Thick moss-draped ancient wood neck column
  partMat('neck_0', 'torso', [0, 68, 1], [-9, 64, -7], [9, 75, 9], ({ rod }) => {
    rod(
      [
        [0, 66, 0, 7.6],
        [0, 70, 1, 7.0],
        [0, 73, 2, 6.4],
      ],
      (x, y, z) => shadeBark(x, y, z, 0.2),
      'timber'
    );
  }, 'timber');

  // 4. HEAD: Gnarled elder treant face, vaulted oral palate, Turn 24 eyes & stag-antler canopy crown
  partMat('head', 'neck_0', [0, 74, 2], [-26, 67, -15], [26, 108, 18], ({ point, clear, loft, rod }) => {
    plugHead.draw(loft, (x, y, z) => shadeBark(x, y, z, 0), 'timber');
    loft(HEAD_PROFILE, -7, 14, (x, y, z, v) => {
      if (v > 0.62) return [paintMossLush(x, y, z), 'foliage'];
      return [shadeBark(x, y, z, v), 'timber'];
    });

    for (let z = 5; z <= 7; z += 1) {
      for (let y = 68; y <= 74; y += 1) {
        for (let x = -4; x <= 4; x += 1) {
          point(x, y, z, PAL.throat, 'timber');
        }
      }
    }
    for (let z = 8; z <= 14; z += 1) {
      for (let x = -4; x <= 4; x += 1) {
        const ax = Math.abs(x);
        const roofY = 75 - (ax >= 4 ? 5 : ax === 3 ? 4 : ax === 2 ? 3 : ax === 1 ? 1 : 0) - (z >= 13 ? 1 : 0);
        for (let y = 67; y < roofY; y += 1) clear(x, y, z);
        point(x, roofY, z, ax <= 2 ? PAL.palate : PAL.gum, 'timber');
      }
    }

    // Ancient forest rune etched vertically on forehead
    const headRune = isAmberHeart ? PAL.amberBright : PAL.runeEmerald;
    fillBox(point, 0, 77, 11, 0, 81, 13, [headRune, 'emissive_rune']);
    point(-1, 79, 12, isAmberHeart ? PAL.amberCore : PAL.runeTeal, 'emissive_rune');
    point(1, 79, 12, isAmberHeart ? PAL.amberCore : PAL.runeTeal, 'emissive_rune');

    // Option B in-place recessed bark eye sockets
    for (const s of [-1, 1]) {
      const ex = s * 5;
      for (let x = ex - 1; x <= ex + 1; x += 1) {
        for (let y = 74; y <= 79; y += 1) {
          for (let z = 9; z <= 12; z += 1) clear(x, y, z);
        }
      }
      fillBox(point, ex - 1, 74, 9, ex + 1, 78, 9, (x, y, z) => [paintBarkDeep(x, y, z), 'timber']);
      fillBox(point, ex - 1, 75, 10, ex + 1, 77, 11, (x, y, z) => [
        z === 11 && x === ex && y === 76 ? PAL.eyeWhite : (isMossCaller ? PAL.runeTeal : PAL.eyeAmber),
        'eye_cornea',
      ]);
      fillBox(point, ex - 1, 74, 10, ex + 1, 74, 11, (x, y, z) => [paintBarkDeep(x, y, z), 'eyelid_skin']);
      fillBox(point, ex - 1, 78, 10, ex + 1, 79, 12, (x, y, z) => [paintBarkDeep(x, y, z), 'eyelid_skin']);
    }

    // STAG-ANTLER ANCIENT BRANCH CANOPY CROWN
    const crownSpread = isAntlerBoost ? 1.15 : 1.0;
    const antlerMat = isAmberHeart ? 'translucent_crystal' : 'timber';
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const ax = s * (4.5 + Math.pow(t, 0.85) * 16.5 * crownSpread);
        const ay = 81 + t * 18.5 + Math.sin(t * Math.PI) * 2.5;
        const az = 1.5 - t * 6.5 + Math.sin(t * Math.PI) * 3.0;
        const rad = Math.max(1.1, (1 - t * 0.62) * 2.6);
        fillSphere(point, ax, ay, az, rad, (x, y, z) => (isAmberHeart ? PAL.amberCore : paintBarkBurl(x, y, z)), antlerMat);
        if (i === 7 || i === 13) {
          for (let j = 1; j <= 6; j++) {
            const tx = ax + s * (j * 0.35);
            const ty = ay + j * 1.15;
            const tz = az + (i === 7 ? j * 0.6 : -j * 0.4);
            fillSphere(point, tx, ty, tz, Math.max(0.95, 1.7 - j * 0.14), (x, y, z) => (isAmberHeart ? PAL.amberBright : paintHeartwood(x, y, z)), antlerMat);
          }
        }
        if (i >= 10 && i % 3 === 0) {
          fillSphere(point, ax, ay + 2.5, az, isMossCaller ? 4.8 : 4.0, shadeLeaf, 'foliage');
        }
      }
      // Antler canopy form: extra sweeping outer crown branches & sunlit canopy orbs
      if (isAntlerCanopy) {
        rod([[s * 14, 92, -3, 1.6], [s * 22, 102, -7, 1.1]], paintBarkBurl, 'timber');
        fillSphere(point, s * 22, 103, -7, 3.6, shadeLeaf, 'foliage');
      }
      // Ironburl Warden: carved runestone crown brow monoliths bridging antlers
      if (isIronburlWarden) {
        fillBox(point, s * 4, 83, 5, s * 7, 91, 8, (x, y, z) => [
          z === 8 && y === 87 ? PAL.runeEmerald : paintStoneWard(x, y, z),
          z === 8 && y === 87 ? 'emissive_rune' : 'ashlar',
        ]);
      } else if (isMossCaller) {
        // Hanging willow moss-vines from outer antlers
        fillBox(point, s * 15, 76, -2, s * 16, 92, 0, paintMossVine, 'foliage');
      }
      fillSphere(point, s * 11, 88, 2, isAmberHeart || isLord ? 2.0 : 1.4, isMossCaller ? PAL.runeTeal : PAL.amberBright, 'emissive_rune');
    }
    if (isLord) {
      // Worldtree Sovereign central crown bough & lantern
      rod([[0, 84, -1, 2.2], [0, 99, -3, 1.4]], paintBarkBurl, 'timber');
      fillSphere(point, 0, 102, -3, 4.6, shadeLeaf, 'foliage');
      fillSphere(point, 0, 96, 3, 2.0, PAL.amberBright, 'emissive_rune');
    }
    fillSphere(point, 0, 88, -1, 6.2, shadeLeaf, 'foliage');
  }, 'timber');

  // 5. JAW: Articulated gnarled bark lower jaw, contoured tongue trough & hanging moss-vine elder beard
  partMat('jaw', 'head', [0, 71, 5], [-6, 58, 5], [6, 72, 15], ({ point }) => {
    for (let z = 5; z <= 14; z += 1) {
      for (let x = -5; x <= 5; x += 1) {
        const ax = Math.abs(x);
        if (ax === 5 && z >= 12) continue;
        if (ax >= 4 || z >= 13) {
          for (let y = 67; y <= 70; y += 1) {
            point(x, y, z, y === 70 ? PAL.gum : shadeBark(x, y, z, -0.2), 'timber');
          }
        } else {
          const topY = (ax <= 1 && z >= 6 && z <= 11) ? 70 : (ax === 2 && z >= 7 && z <= 10) ? 68 : 67;
          for (let y = 67; y <= topY; y += 1) {
            point(x, y, z, y === topY ? PAL.tongue : shadeBark(x, y, z, -0.3), 'timber');
          }
        }
      }
    }
    fillBox(point, -4, 60, 10, 4, 67, 13, (x, y, z) => {
      if (Math.abs(x) === 4 && y <= 63) return null;
      if (Math.abs(x) === 3 && y <= 61) return null;
      return [y <= 64 ? paintMossVine(x, y, z) : paintMossLush(x, y, z), 'timber'];
    });
  }, 'timber');

  // 6..9. MASSIVE ROOT-KNOTTED BOUGH ARMS WITH RUNE CHANNELS & IRONBURL BUCKLE-SHIELD
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 19;

    partMat(
      `arm_${side}_upper`,
      'torso',
      [shX, 63, 0],
      [Math.min(shX - 7, shX + s * 8), 40, -8],
      [Math.max(shX + 7, shX + s * 8), 70, 9],
      ({ point, clear, rod }) => {
        rod(
          [
            [shX, 63, 0, 5.2],
            [shX + s * 2, 53, 1, 4.6],
            [shX + s * 3, 43, 2, 4.4],
          ],
          (x, y, z) => shadeBark(x, y, z, 0.1),
          'timber'
        );
        const runeX = shX + s * 7;
        for (let y = 48; y <= 57; y += 1) {
          for (let z = 0; z <= 2; z += 1) {
            clear(shX + s * 6, y, z);
            point(runeX, y, z, isAmberHeart ? PAL.amberCore : PAL.runeEmerald, isTieredAccent ? 'emissive_rune' : 'timber');
          }
        }
      },
      'timber'
    );

    const elX = shX + s * 3;
    partMat(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elX, 43, 2],
      [elX - 10, 16, -6],
      [elX + 10, 46, 15],
      ({ point, rod }) => {
        rod(
          [
            [elX, 43, 2, 4.5],
            [elX + s * 1, 33, 5, 5.2],
            [elX + s * 1, 23, 8, 4.8],
          ],
          (x, y, z) => {
            if (y >= 28 && y <= 38 && Math.abs(x - elX) >= 3) return paintBarkBurl(x, y, z);
            return shadeBark(x, y, z, -0.1);
          },
          'timber'
        );
        fillBox(point, elX + s * 5, 29, 4, elX + s * 6, 37, 6, [isMossCaller ? PAL.runeTeal : PAL.amberCore, 'emissive_rune']);
        fillSphere(point, elX + s * 1, 21, 8.5, isIronburlWarden && s > 0 ? 5.6 : 4.4, (x, y, z) => paintBarkBurl(x, y, z), 'timber');
        if (isIronburlWarden && s < 0) {
          // Heavy ironwood-and-runestone fortress buckler shield on left forearm
          fillBox(point, elX - 8, 22, 1, elX - 5, 40, 12, (x, y, z) => {
            const d = Math.hypot((y - 31) / 9.2, (z - 6.5) / 5.6);
            if (d > 1.0) return null;
            if (x === elX - 8 && d < 0.36) return [PAL.runeEmerald, 'emissive_rune'];
            if (d < 0.72) return [paintStoneWard(x, y, z), 'ashlar'];
            return [paintBarkBurl(x, y, z), 'timber'];
          });
        } else if (isAmberHeart) {
          // Glowing crystalline amber-sap knuckles
          fillSphere(point, elX + s * 1, 20, 11, 2.6, PAL.amberBright, 'emissive_rune');
        }
      },
      'timber'
    );
  }

  // 10..15. STOUT COILED-ROOT HEAVY TRUNK LEGS & SPLAYED ROOT-CLAW FEET FLUSH AT Y = 0 (L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 9;

    partMat(`leg_${side}_upper`, 'pelvis', [hipX, 32, 0], [hipX - 7, 16, -8], [hipX + 7, 37, 8], ({ rod }) => {
      rod(
        [
          [hipX, 32, 0, 5.6],
          [hipX, 25, 1, 5.1],
          [hipX, 18, 1, 4.6],
        ],
        (x, y, z) => shadeBark(x, y, z, 0)
      );
    });

    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 18, 1], [hipX - 7, 4, -7], [hipX + 7, 21, 8], ({ point, rod }) => {
      rod(
        [
          [hipX, 18, 1, 4.7],
          [hipX, 11, 0, 4.8],
          [hipX, 5, 0, 5.0],
        ],
        (x, y, z) => shadeBark(x, y, z, -0.1)
      );
      // Mossy knee knot
      fillSphere(point, hipX, 18, 4.5, 2.8, (x, y, z) => paintMossLush(x, y, z));
    });

    // Wide splayed ancient coiled-root heavy foot resting strictly flush at y = 0..2 (survives LOD1 step=2)
    partMat(`leg_${side}_foot`, `leg_${side}_lower`, [hipX, 5, 0], [hipX - 7, 0, -6], [hipX + 7, 7, 10], ({ point, rod }) => {
      rod(
        [
          [hipX, 5, 0, 4.8],
          [hipX, 3.0, 1.5, 5.0],
        ],
        (x, y, z) => paintIronwood(x, y, z)
      );
      // Solid rooted base sole strictly flush at y = 0..2
      fillBox(point, hipX - 5, 0, -5, hipX + 5, 2, 6, (x, y, z) => {
        if (Math.abs(x - hipX) === 5 && (z === -5 || z === 6)) return null;
        return y === 0 ? PAL.rootDark : paintBarkDeep(x, y, z);
      });
      // Three splayed gripping gnarled root toes flush at y = 0..2
      for (const tx of [-4, 0, 4]) {
        fillBox(point, hipX + tx - 1, 0, 5, hipX + tx + 1, 2, 9, (x, y, z) => {
          if (Math.abs(x - (hipX + tx)) === 1 && z === 9) return null;
          return y === 0 ? PAL.rootDark : paintBarkBurl(x, y, z);
        });
      }
      // Rear stabilizing heel root spur flush at y = 0..1
      fillBox(point, hipX - 2, 0, -6, hipX + 2, 1, -4, PAL.rootDark);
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
  return buildTreantEliteRig(ASSET_ID, ctx);
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildTreantEliteRig(ASSET_ID, id);
  }
  return buildTreantEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.62, y: 0, z: -0.38 }),
  max: Object.freeze({ x: 0.62, y: 2.52, z: 0.44 }),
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
  name: '古林树精长老',
  nameEn: 'Ancient Grove Treant Elder',
  lore: '深林古木圣苑中的巍峨树精长老，铁木树瘤护甲披覆宽厚肩胸，鹿角状古枝华盖垂挂青苔藤须，胸膛深嵌古林荧光符文琥珀心核，盘根重足踏地生威。',
  tags: ['creature', 'fauna', 'treant', 'elite', 'biped', 'deep_forest', 'grove'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 8,
    maxHp: 118,
    ac: 17,
    speed: 7.8,
    abilities: { STR: 21, DEX: 9, CON: 20, INT: 12, WIS: 16, CHA: 14 },
    actions: ['attack_stomp', 'attack_charge', 'roar'],
    xpReward: 520,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildTreantEliteRig(ASSET_ID, {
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
  name: '古林树精长老',
  nameEn: 'Ancient Grove Treant Elder',
  lore: '深林古木圣苑中的巍峨树精长老，铁木树瘤护甲披覆宽厚肩胸，鹿角状古枝华盖垂挂青苔藤须，胸膛深嵌古林荧光符文琥珀心核，盘根重足踏地生威。',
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
  tags: Object.freeze(['creature', 'fauna', 'treant', 'elite', 'biped', 'deep_forest', 'grove']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'treant',
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_stomp', 'roar']),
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
