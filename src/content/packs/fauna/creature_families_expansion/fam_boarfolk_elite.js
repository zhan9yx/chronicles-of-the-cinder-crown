/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_boarfolk_elite.js
 * Session 5 Phase 4 - Wave P4F01 - Seat neon02
 *
 * Asset: `cfam_boarfolk_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 猪头人精英阶 / Boarfolk Tuskguard Elite
 *
 * Creature V3.2 Craft Highlights:
 * - Distinct porcine brute silhouette (zero orc overlap): hunched, broad-shouldered mud-palisade
 *   tuskguard elite with russet-umber bristled pigskin, paler rosy-clay underchest, stiff dark
 *   dorsal bristle mohawk crest, flared notched boar ears (`ear_L/R`, strictly L = -X, R = +X),
 *   flat-tipped porcine snout disc pierced by a forged copper nose ring (`metallic_forged`), and
 *   heavy double-tier outward-arching ivory tusks.
 * - Elite-tier armor layering: iron-riveted thick leather pauldrons, crossed chest-and-belly war
 *   straps with bronze clan buckle (`metallic_forged`), crimson clan tabard, iron-studded bracers,
 *   and heavy spiked leather war-boots grounded strictly flush at `y = 0` on both LOD0 and LOD1.
 * - Full porcine oral cavity, tongue, gums & molars/tusks via `oralSculpt` (`oral: mouth.meta`).
 * - Pre-wired separable equipment sockets (`hand.R`, `hand.L`, `back.high`, `head`), `JointConstraints`
 *   (`jointLimits` + `motionFit` with `preset: 'humanoid'`), and `VARIANT_MATRIX` / `CREATURE_FAMILY`.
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
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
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
  archetype: "agile_biped",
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
        -0.15,
        0.04,
        0.14
      ],
      "max": [
        -0.09,
        0.1,
        0.2
      ]
    },
    "center": [
      -0.12,
      0.07,
      0.17
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e6a83a",
    "eyelidHex": "#443228",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.09,
        0.04,
        0.14
      ],
      "max": [
        0.15,
        0.1,
        0.2
      ]
    },
    "center": [
      0.12,
      0.07,
      0.17
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e6a83a",
    "eyelidHex": "#443228",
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


export const ASSET_ID = 'cfam_boarfolk_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'broad_tusks']);
const SPECIALTIES = Object.freeze(['tuskguard', 'ramcharger', 'bristle_warden']);
const REGIONAL_COATS = Object.freeze([null, 'mud_bristle']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'boarfolk',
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
          familyId: 'boarfolk',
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
  familyId: 'boarfolk',
  speciesId: 'boarfolk',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: REGIONAL_COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
  botwRoleVariants: Object.freeze([
    'banner_chief',
    'butcher',
    'tuskguard',
    'ramcharger',
    'bristle_warden',
    'lord',
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'boarfolk',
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
  'attack_charge',
  'attack_bite',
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
  strideHz: 1.42,
  sway: 0.06,
  lateral: 0.032,
  counter: 0.082,
  tailLag: 0.45,
  crestLag: 0.22,
  breathHz: 0.42,
  breath: 0.014,
  curiosity: 0.16,
  windup: 0.4,
  strike: 0.18,
  recovery: 0.46,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['yawn', 'doze']),
  eyeProfile: Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.1, moodTint: 'blood_amber' }),
});

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintHideRusset = paint('fur', 0x7b5646);
const paintHideUmber = paint('fur', 0x5c3e32);
const paintHideMud = paint('fur', 0x665245);
const paintHideBelly = paint('plaster', 0xa88270);
const paintBristleDark = paint('fur', 0x2b1e19);
const paintLeatherThick = paint('timber', 0x4d311f);
const paintLeatherDark = paint('timber', 0x332014);
const paintIronPlate = paint('metal', 0x56606b);
const paintIronBright = paint('metal', 0x8793a1);
const paintCopperRing = paint('metal', 0xd6893e);
const paintClanCloth = paint('silk', 0x8a2a22);
const paintIvoryTusk = paint('plaster', 0xf0e5cc);

const PAL = Object.freeze({
  snoutPink: 0xb87a72,
  snoutShade: 0x996059,
  nostrilDark: 0x241616,
  earInner: 0xb57c74,
  eyeAmber: 0xeb9b24,
  eyePupil: 0x1c1410,
  eyeGlint: 0xfff8dc,
  tuskBase: 0xd9cbb0,
  tuskTip: 0xf7f1e1,
  bootSole: 0x241c18,
  throat: 0x3b1824,
  palate: 0x873446,
  gum: 0xa6495c,
  tongue: 0xd96b7e,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rawSpec = typeof raw.specialty === 'string' ? raw.specialty.trim().toLowerCase() : '';
  const aliasRank = rawSpec === 'banner_chief' || rawSpec === 'horn_blower' || rawSpec === 'horn_lookout' ? 'chief' : rawSpec === 'butcher' ? 'specialist' : null;
  const aliasSpec = rawSpec === 'butcher' ? 'tuskguard' : null;
  const rank = aliasRank ?? (RANKS.includes(raw.rank) ? raw.rank : 'chief');
  const specialty = aliasSpec ?? (rank === 'specialist' && SPECIALTIES.includes(rawSpec) ? rawSpec : null);
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'mud_bristle' ? 'mud_bristle' : null;
  return { familyId: 'boarfolk', rank, specialty, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.22, 0.22], rz: [-0.14, 0.14] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.34], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.35, 0.48], ry: [-0.38, 0.38], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.48], ry: [-0.44, 0.44], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.56], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.24, 0.28], ry: [-0.3, 0.3], rz: [-0.24, 0.32] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.24, 0.28], ry: [-0.3, 0.3], rz: [-0.32, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.38], ry: [-0.44, 0.44], rz: [-0.3, 0.3] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.48, 0.96], ry: [-0.36, 0.36], rz: [-0.48, 0.28] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.32, 0.24], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.48, 0.96], ry: [-0.36, 0.36], rz: [-0.28, 0.48] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.32, 0.24], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.8, 0.72], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.94], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_L_foot: jointLimits('leg_L_foot', false, { rx: [-0.45, 0.45], ry: [-0.12, 0.12], rz: [-0.1, 0.1] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.8, 0.72], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.94], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_R_foot: jointLimits('leg_R_foot', false, { rx: [-0.45, 0.45], ry: [-0.12, 0.12], rz: [-0.1, 0.1] }),
});

// Humanoid bipedal motionFit: 2 grounded studded war-boot chains strictly flush at y = 0
export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.1,
  moodTint: 'blood_amber',
});
const INTELLIGENCE_TIER = 'Medium';
const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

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

// Broad hunched boarfolk barrel torso loft profile along z (-13..+14)
const TORSO_PROFILE = axialProfile([
  [-13, 62.0, 11.0, 10.5],
  [-7, 60.5, 16.5, 15.2],
  [0, 58.0, 18.0, 16.5],
  [7, 59.0, 16.2, 15.0],
  [14, 61.5, 10.2, 9.4],
]);

// Porcine boarfolk head & projecting snout profile along z (-4..+21) for oralSculpt
const HEAD_PROFILE = axialProfile([
  [-6, 79.8, 5.0, 5.2],
  [-4, 80.5, 6.2, 6.4],
  [0, 81.5, 8.6, 8.4],
  [6, 81.0, 8.2, 7.6],
  [12, 79.4, 6.4, 5.8],
  [17, 78.2, 4.9, 4.4],
  [21, 77.6, 4.3, 3.9],
]);

// Material-aware bone sculptor: ALWAYS evaluates paint() functions to concrete hex ints before g.set
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'fur') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' || typeof m === 'number' ? m : defaultMat);
      const evalCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
      const point = (x, y, z, color, mat = defaultMat) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(mat));
      };
      const clearPt = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const rod = (nodes, color, mat = defaultMat) => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x7b5646,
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
      draw({ point, clearPt, rod, loft });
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
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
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

// Pre-reserved separable equipment sockets (strictly L = -X, R = +X)
const CREATURE_SOCKETS = Object.freeze([
  makeRigidSocket('hand.R', 'arm_R_lower', 0.04, -0.34, 0.1),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.04, -0.34, 0.1),
  makeRigidSocket('back.high', 'torso', 0, 0.44, -0.28),
  makeRigidSocket('head', 'head', 0, 0.34, 0.02),
]);

function buildBoarfolkEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const rawSource = ctx.look ?? ctx;
  const rawRoleStr = typeof rawSource?.specialty === 'string' ? rawSource.specialty.trim().toLowerCase() : '';
  const look = normalizeLook(rawSource);
  const isBroadTusks = look.form === 'broad_tusks';
  const isMudCoat = look.regional === 'mud_bristle';
  const isLord = look.rank === 'lord';
  const isChief = look.rank === 'chief';
  const isButcher = rawRoleStr === 'butcher';
  const isRamcharger = rawRoleStr === 'ramcharger';
  const isBristleWarden = rawRoleStr === 'bristle_warden';

  const shadePigskin = (x, y, z, v = 0) => {
    const n = hash3(x >> 1, y >> 1, z >> 1);
    if (z >= 6 && Math.abs(x) <= 7 && v < 0.25) return paintHideBelly(x, y, z);
    if (z <= -6 && Math.abs(x) <= 3 && v > 0.2) return paintBristleDark(x, y, z);
    if (isMudCoat && n > 0.55) return paintHideMud(x, y, z);
    return n > 0.42 ? paintHideRusset(x, y, z) : paintHideUmber(x, y, z);
  };

  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 76.2, 9],
    lip: () => 77.2,
    tip: 20,
    baleen: false,
    skin: (x, y, z) => (z >= 17 ? PAL.snoutShade : shadePigskin(x, y, z, 0)),
    throat: PAL.throat,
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

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugHead = loftSocketPlug(HEAD_PROFILE, 1, -1, 0.34, 2);

  // 1. PELVIS: Heavy boarfolk hips, studded war-girdle, bronze clan buckle & crimson clan tabard
  partMat('pelvis', 'root', [0, 41, 0], [-18, 28, -13], [18, 53, 14], ({ point }) => {
    for (let z = -10; z <= 10; z++) {
      for (let y = 34; y <= 51; y++) {
        for (let x = -14; x <= 14; x++) {
          const d = Math.hypot(x / 13.6, (y - 42.5) / 8.5, z / 9.8);
          if (d > 1.0) continue;
          point(x, y, z, y >= 43 ? paintLeatherThick(x, y, z) : paintLeatherDark(x, y, z));
        }
      }
    }
    // Thick riveted leather war-belt & forged bronze boar-clan buckle
    fillBox(point, -15, 44, -11, 15, 49, 11, (x, y, z) => {
      const r = Math.hypot(x / 14.8, z / 10.8);
      if (r < 0.85 || r > 1.05) return null;
      if (y === 46 && (Math.abs(x) === 11 || Math.abs(x) === 7)) {
        return [paintIronBright(x, y, z), 'forged_metal'];
      }
      return paintLeatherDark(x, y, z);
    });
    // Central forged copper-bronze clan medallion buckle
    fillBox(point, -4, 43, 10, 4, 50, 13, (x, y, z) => {
      if (Math.abs(x) === 4 && (y === 43 || y === 50)) return null;
      if (Math.abs(x) <= 2 && y >= 45 && y <= 48 && z === 13) return [paintIronPlate(x, y, z), 'forged_metal'];
      return [paintCopperRing(x, y, z), 'forged_metal'];
    });
    // Crimson mud-palisade clan front tabard & side leather hip tassets
    fillBox(point, -6, 30, 9, 6, 43, 11, (x, y, z) => {
      if (y === 30 && Math.abs(x) >= 5) return null;
      if (y <= 32) return [paintCopperRing(x, y, z), 'forged_metal'];
      return paintClanCloth(x, y, z);
    });
    for (const s of [-1, 1]) {
      const tx0 = s < 0 ? -17 : 12;
      const tx1 = s < 0 ? -12 : 17;
      fillBox(point, tx0, 33, -7, tx1, 45, 7, (x, y, z) => {
        if (Math.abs(z) === 7 && y === 33) return null;
        if (y === 39 && Math.abs(x) >= 16 && Math.abs(z) <= 3) {
          return [paintIronPlate(x, y, z), 'forged_metal'];
        }
        return paintLeatherThick(x, y, z);
      });
    }
  });

  // 2. TORSO: Towering broad-shouldered boarfolk chest, dorsal bristle ridge, chest war-straps, pauldrons & BotW war-banner
  partMat('torso', 'pelvis', [0, 49, 0], [-26, 46, -18], [26, 95, 17], ({ point, loft, rod }) => {
    loft(TORSO_PROFILE, -13, 14, (x, y, z, v) => {
      if (y < 47) return null;
      return shadePigskin(x, y, z, v);
    });

    // Heavy hunched trapezius hump & stiff dark bristle spine crest
    fillSphere(point, 0, 74, -5, 9.2, (x, y, z) => shadePigskin(x, y, z, 0.3));
    fillBox(point, -2, 62, -14, 2, 81, -9, (x, y, z) => {
      if (Math.abs(x) === 2 && z === -14) return null;
      return paintBristleDark(x, y, z);
    });

    // Crossed chest-and-belly leather war-harness straps + iron-plate central chest guard
    for (let y = 51; y <= 75; y++) {
      const t = (y - 51) / 24;
      const sx1 = Math.round(-13 + t * 26);
      const sx2 = Math.round(13 - t * 26);
      for (const sx of [sx1, sx2]) {
        fillBox(point, sx - 2, y, 12, sx + 2, y, 14, (x, yy, z) => {
          if (Math.abs(x - sx) === 0 && y % 6 === 0) return [paintIronBright(x, yy, z), 'forged_metal'];
          return paintLeatherDark(x, yy, z);
        });
        fillBox(point, sx - 2, y, -13, sx + 2, y, -11, (x, yy, z) => paintLeatherDark(x, yy, z));
      }
    }
    // Reinforced iron-riveted chest war-plate over upper sternum
    fillBox(point, -9, 60, 12, 9, 71, 15, (x, y, z) => {
      if (Math.abs(x) === 9 && (y === 60 || y === 71)) return null;
      if (z === 15 && (Math.abs(x) === 7 || x === 0) && (y === 62 || y === 69)) {
        return [isLord ? paintCopperRing(x, y, z) : paintIronBright(x, y, z), 'forged_metal'];
      }
      return z === 15 ? [paintIronPlate(x, y, z), 'forged_metal'] : paintLeatherThick(x, y, z);
    });

    // ELITE-TIER IRON-RIVETED HEAVY LEATHER PAULDRONS (strictly L = -X, R = +X)
    for (const s of [-1, 1]) {
      const px0 = s < 0 ? -25 : 13;
      const px1 = s < 0 ? -13 : 25;
      fillBox(point, px0, 67, -10, px1, 80, 10, (x, y, z) => {
        const dx = (x - s * 18.5) / 6.8;
        const dy = (y - 73.0) / 6.8;
        const dz = z / 9.8;
        const d = dx * dx + dy * dy + dz * dz;
        if (d > 1.0 || d < 0.42 || y < 68) return null;
        // Forged iron rim & rivets along outer pauldron arc
        if (y <= 70 || Math.abs(z) >= 8) return [paintIronPlate(x, y, z), 'forged_metal'];
        if (Math.abs(x - s * 22) <= 1 && (z === -4 || z === 0 || z === 4) && y >= 73 && y <= 76) {
          return [paintIronBright(x, y, z), 'forged_metal'];
        }
        return paintLeatherThick(x, y, z);
      });
      // Short iron shoulder spikes rising from elite pauldron crest
      for (const sz of [-3, 3]) {
        fillBox(point, s * 20 - 1, 79, sz - 1, s * 20 + 1, 83, sz + 1, (x, y, z) => {
          if (y >= 82 && (Math.abs(x - s * 20) === 1 || Math.abs(z - sz) === 1)) return null;
          return [y >= 82 ? paintIronBright(x, y, z) : paintIronPlate(x, y, z), 'forged_metal'];
        });
      }
    }

    // Role-specific BotW high-tier silhouettes
    if (isChief) {
      // Banner-Chief: tall ragged crimson clan war-banner rising behind left shoulder + slung curved horn
      rod([[-12, 62, -11, 1.3], [-15, 92, -15, 1.1]], paintIronPlate, 'forged_metal');
      rod([[-22, 87, -15, 0.9], [-9, 87, -15, 0.9]], paintCopperRing, 'forged_metal');
      for (let x = -21; x <= -10; x += 1) {
        const drop = 56 + Math.abs(x % 3);
        for (let y = drop; y <= 86; y += 1) {
          point(x, y, -16, Math.abs(x + 15.5) > 4.5 || y === drop ? paintCopperRing(x, y, -16) : paintClanCloth(x, y, -16), 'fabric');
        }
      }
      // Slung curved signaling war-horn across chest strap
      rod([[-12, 69, 13, 1.5], [-1, 61, 16, 1.8], [9, 58, 14, 2.1]], paintIvoryTusk);
      fillBox(point, 7, 56, 13, 11, 61, 16, paintCopperRing, 'forged_metal');
    } else if (isLord) {
      // Iron-Tusk Warlord: layered banded chest ribs + twin forked crimson war-banners with tusk finials
      for (const ry of [62, 66, 70]) {
        fillBox(point, -10, ry, 15, 10, ry + 1, 16, paintCopperRing, 'forged_metal');
      }
      for (const s of [-1, 1]) {
        rod([[s * 12, 64, -11, 1.3], [s * 15, 93, -15, 1.1]], paintIronPlate, 'forged_metal');
        rod([[s * 15, 91, -15, 1.6], [s * 18, 94, -14, 0.9]], paintIvoryTusk);
      }
      for (let x = -14; x <= 14; x += 1) {
        const drop = 50 + Math.abs(x % 4) + (Math.abs(x) <= 3 ? 5 : 0);
        for (let y = drop; y <= 88; y += 1) {
          point(x, y, -16, Math.abs(x) >= 13 || y === drop ? paintCopperRing(x, y, -16) : y % 5 === 0 ? 0x5c1a16 : paintClanCloth(x, y, -16), 'fabric');
        }
      }
    } else if (isButcher) {
      // Heavy crimson-stained butcher bib & iron meat-hook rack behind shoulders
      fillBox(point, -8, 49, 13, 8, 63, 15, 0x7d231e, 'fabric');
      for (const hx of [-7, 0, 7]) {
        rod([[hx, 74, -12, 1.2], [hx, 64, -16, 1.0], [hx, 60, -13, 0.9]], paintIronBright, 'forged_metal');
      }
    } else if (isBristleWarden) {
      // Towering dorsal bone-fetish totem rack
      rod([[0, 62, -13, 1.5], [0, 91, -16, 1.2]], paintLeatherDark);
      rod([[-11, 84, -16, 1.1], [11, 84, -16, 1.1]], paintIvoryTusk);
      for (const sx of [-9, 9]) {
        rod([[sx, 83, -16, 1.0], [sx, 71, -17, 1.0]], paintClanCloth, 'fabric');
      }
    }
  });

  // 3. NECK_0: Thick muscular boar bull-neck with coarse dorsal bristles
  partMat('neck_0', 'torso', [0, 74, 2], [-10, 70, -7], [10, 84, 10], ({ point, rod }) => {
    rod(
      [
        [0, 72, 0, 8.2],
        [0, 77, 2, 7.6],
        [0, 81, 4, 6.8],
      ],
      (x, y, z) => shadePigskin(x, y, z, 0)
    );
    fillBox(point, -2, 74, -6, 2, 83, -2, (x, y, z) => paintBristleDark(x, y, z));
  });

  // 4. HEAD: Broad boarfolk skull, vaulted oral palate, sealed throat, flat snout disc, copper nose ring & semantic eyes
  partMat('head', 'neck_0', [0, 80, 3], [-16, 72, -6], [16, 97, 24], ({ point, clearPt, loft, rod }) => {
    plugHead.draw(loft, (x, y, z) => shadePigskin(x, y, z, 0));
    loft(HEAD_PROFILE, -4, 21, (x, y, z, v, u, depth) => {
      if (z >= 9) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (oral === mouth.meta.throat || oral === mouth.meta.palate || oral === mouth.meta.gum) return oral;
      }
      // Flat pinkish-clay porcine snout disc & vertical dark nostrils at z = 19..21 (above oral lip)
      if (z >= 19 && y >= 77) {
        if (z === 21 && Math.abs(x) === 2 && (y === 78 || y === 79)) return PAL.nostrilDark;
        return z === 21 ? PAL.snoutPink : PAL.snoutShade;
      }
      if (z >= 16 && v > -0.2) return PAL.snoutShade;
      return shadePigskin(x, y, z, v);
    });

    // True recessed domed oral palate roof (z = 13..18) + solid sealed back throat wall (z = 9..12)
    for (let z = 13; z <= 18; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        const archRise = Math.abs(x) === 0 ? 4 : Math.abs(x) === 1 ? 3 : Math.abs(x) === 2 ? 1 : 0;
        const roofY = 77 + archRise;
        for (let y = 72; y < roofY; y += 1) clearPt(x, y, z);
        point(x, roofY, z, Math.abs(x) <= 2 ? mouth.meta.palate : mouth.meta.gum);
      }
    }
    fillBox(point, -3, 73, 9, 3, 80, 12, mouth.meta.throat);

    // Forged copper nose ring piercing the boar snout septum (z = 21..23)
    fillBox(point, -2, 74, 21, 2, 77, 23, (x, y, z) => {
      if (Math.abs(x) <= 1 && y >= 75 && y <= 76 && z >= 21 && z <= 22) return null;
      if (Math.abs(x) === 2 && (y === 74 || y === 77)) return null;
      return [paintCopperRing(x, y, z), 'forged_metal'];
    });

    // Coarse dark boar bristle mohawk crest with crimson clan cord bindings
    for (let z = -4; z <= 9; z++) {
      const crestTop = 90 + Math.round(Math.cos((z - 2) * 0.25) * 4.5);
      fillBox(point, -2, 86, z, 2, crestTop, z, (x, y) => {
        if (Math.abs(x) === 2 && y >= crestTop - 1) return null;
        if (z === 1 || z === 5) return paintClanCloth(x, y, z);
        return paintBristleDark(x, y, z);
      });
    }

    // Upper dentition + secondary outward-curving upper boar whetter tusks
    mouth.dentition({ point }, true);
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const tx = s * (4.5 + t * 4.6);
        const ty = 76.2 - Math.sin(t * Math.PI * 0.5) * 1.4 + t * 2.2;
        const tz = 15.0 + t * 2.2;
        fillSphere(point, tx, ty, tz, Math.max(0.85, (1 - t * 0.45) * 1.4), t > 0.5 ? PAL.tuskTip : PAL.tuskBase);
      }
    }

    // Fierce deep-set amber boar eyes ('eye_cornea') framed by bristled orbital eyelid rims ('eyelid_skin')
    for (const s of [-1, 1]) {
      fillBox(point, s * 6 - 1, 85, 11, s * 6 + 1, 85, 12, (x, y, z) => shadePigskin(x, y, z, 0.15), 'eyelid_skin');
      fillBox(point, s * 6 - 1, 82, 10, s * 6 + 1, 84, 12, (x, y, z) => {
        if (y === 84 && z === 12 && x === s * 6) return PAL.eyeGlint;
        if (y === 83 && z === 12 && Math.abs(x) === 6) return PAL.eyePupil;
        return PAL.eyeAmber;
      }, 'eye_cornea');
      if (isChief || isLord) {
        rod([[s * 8, 80, 12, 0.9], [s * 5, 78, 16, 0.9]], paintClanCloth);
      }
    }
    // Horned bronze/iron brow-crown for Chief, Lord, and Ramcharger
    if (isChief || isLord || isRamcharger) {
      fillBox(point, -9, 86, 6, 9, 88, 13, (x, y, z) => (Math.abs(x) <= 2 && z >= 12 ? paintIronBright(x, y, z) : paintCopperRing(x, y, z)), 'forged_metal');
      for (const s of [-1, 1]) {
        const reach = isRamcharger ? 15 : 13;
        rod([[s * 8, 87, 9, 2.0], [s * (reach - 1), 90, 11, 1.5], [s * reach, 94, 14, 1.0]], isLord ? paintIronBright : paintIvoryTusk);
      }
    }
  }, 'skin_living');

  // 5. JAW: Heavy articulated boar jaw with contoured tongue trough & massive double-tier ivory tusks
  partMat('jaw', 'head', [0, 76.2, 9], [-15, 70, 8], [15, 86, 23], ({ point, clearPt, rod, loft }) => {
    loft(HEAD_PROFILE, 9, 20, mouth.lower);
    // Contoured central tongue ridge & deeper lateral floor troughs (guarantees trough sigma >= 1.0)
    for (let z = 13; z <= 18; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const tongueTop = Math.abs(x) === 0 ? 76 : Math.abs(x) === 1 ? 75 : 73;
        for (let y = tongueTop + 1; y <= 77; y += 1) clearPt(x, y, z);
        const col = Math.abs(x) <= 1 ? mouth.meta.tongue : mouth.meta.gum;
        for (let y = 73; y <= tongueTop; y += 1) point(x, y, z, col);
      }
    }
    mouth.dentition({ point }, false);

    // Massive primary curved outward-arching ivory tusks sweeping up past cheeks
    const flare = isBroadTusks ? 1.22 : 1.0;
    for (const s of [-1, 1]) {
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const tx = s * (4.2 + Math.pow(t, 0.78) * 9.2 * flare);
        const ty = 74.5 + Math.pow(t, 1.35) * 10.2;
        const tz = 15.5 + Math.sin(t * Math.PI * 0.7) * 4.4;
        const rad = Math.max(0.95, (1 - t * 0.62) * 2.2);
        const col = t > 0.65 ? PAL.tuskTip : t > 0.25 ? paintIvoryTusk(Math.round(tx), Math.round(ty), Math.round(tz)) : PAL.tuskBase;
        fillSphere(point, tx, ty, tz, rad, col);
      }
    }
  });

  // 6 & 7. EAR_L / EAR_R: Flared notched triangular porcine ears (strictly L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -15 : 6;
    const hiX = s < 0 ? -6 : 15;
    partMat(`ear_${side}`, 'head', [s * 7.5, 85, 3], [loX, 83, -1], [hiX, 94, 7], ({ point }) => {
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const cx = s * (7.5 + t * 6.5);
        const cy = 85 + t * 7.0;
        const cz = 3.0 - t * 1.5;
        const halfW = Math.max(1.0, (1 - t * 0.58) * 2.4);
        for (let dz = -Math.round(halfW); dz <= Math.round(halfW); dz++) {
          for (let dy = -1; dy <= 1; dy++) {
            // Battle notch on outer ear edge
            if (i === 4 && dz === -Math.round(halfW)) continue;
            const x = Math.round(cx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            const col = dz >= 1 ? PAL.earInner : shadePigskin(x, y, z, 0.2);
            point(x, y, z, col);
          }
        }
      }
    });
  }

  // 8. TAIL_0: Short curly/tufted boar tail poking from rear girdle
  partMat('tail_0', 'pelvis', [0, 39, -11], [-4, 34, -18], [4, 44, -10], ({ rod }) => {
    rod(
      [
        [0, 39, -11, 1.8],
        [1, 38, -14, 1.4],
        [0, 40, -16, 1.3],
        [-1, 38, -16.5, 1.6],
      ],
      (x, y, z) => (z <= -15 ? paintBristleDark(x, y, z) : shadePigskin(x, y, z, 0))
    );
  });

  // 9..12. HEAVY MUSCULAR ARMS WITH IRON-STUDDED BRACERS (strictly L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 19;

    partMat(
      `arm_${side}_upper`,
      'torso',
      [shX, 70, 1],
      [Math.min(shX - 7, shX + s * 4), 48, -8],
      [Math.max(shX + 7, shX + s * 4), 76, 9],
      ({ point, rod }) => {
        rod(
          [
            [shX, 70, 1, 5.4],
            [shX + s * 2, 61, 1, 4.9],
            [shX + s * 2, 52, 2, 4.4],
          ],
          (x, y, z) => shadePigskin(x, y, z, 0.1)
        );
        // Leather bicep strap with iron stud
        fillBox(point, shX + s * 2 - 5, 59, -4, shX + s * 2 + 5, 62, 6, (x, y, z) => {
          const r = Math.hypot((x - (shX + s * 2)) / 5.2, (z - 1) / 5.2);
          if (r < 0.85 || r > 1.08) return null;
          if (y === 60 && Math.abs(x - (shX + s * 2)) >= 4) return paintIronBright(x, y, z);
          return paintLeatherDark(x, y, z);
        });
      }
    );

    const elX = shX + s * 2;
    partMat(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elX, 52, 2],
      [elX - 7, 30, -6],
      [elX + 7, 55, 11],
      ({ point, rod }) => {
        rod(
          [
            [elX, 52, 2, 4.4],
            [elX + s * 1, 44, 4, 4.6],
            [elX + s * 1, 36, 6, 4.2],
          ],
          (x, y, z) => {
            if (y >= 38 && y <= 49) return paintLeatherThick(x, y, z);
            return shadePigskin(x, y, z, -0.1);
          }
        );
        // Iron-riveted forearm bracer plate
        for (const ry of [40, 44, 48]) {
          point(elX + s * 5, ry, 4, paintIronBright(elX + s * 5, ry, 4));
          point(elX + s * 4, ry, 7, paintIronPlate(elX + s * 4, ry, 7));
        }
        // Broad clenched boarfolk fist ready for separable hand.L / hand.R weapons
        fillSphere(point, elX + s * 1, 34, 6.5, 4.0, (x, y, z) => shadePigskin(x, y, z, -0.2));
      }
    );
  }

  // 13..18. HEAVY BIPEDAL LEGS WITH STUDDED LEATHER WAR-BOOTS STRICTLY FLUSH AT Y = 0 (L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 9;

    partMat(`leg_${side}_upper`, 'pelvis', [hipX, 37, 0], [hipX - 7, 19, -8], [hipX + 7, 42, 8], ({ rod }) => {
      rod(
        [
          [hipX, 37, 0, 5.8],
          [hipX, 29, 1, 5.2],
          [hipX, 21, 1, 4.6],
        ],
        (x, y, z) => (y >= 26 ? paintLeatherDark(x, y, z) : shadePigskin(x, y, z, 0))
      );
    });

    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 21, 1], [hipX - 7, 4, -7], [hipX + 7, 24, 9], ({ point, rod }) => {
      rod(
        [
          [hipX, 21, 1, 4.6],
          [hipX, 13, 0, 4.5],
          [hipX, 5, 0, 4.4],
        ],
        (x, y, z) => (y <= 18 ? paintLeatherThick(x, y, z) : shadePigskin(x, y, z, 0))
      );
      // Forged iron knee-cop & boot-cuff studs
      fillBox(point, hipX - 3, 18, 4, hipX + 3, 22, 7, (x, y, z) => {
        if (Math.abs(x - hipX) === 3 && (y === 18 || y === 22)) return null;
        return paintIronPlate(x, y, z);
      });
      for (const sy of [8, 12, 16]) {
        point(hipX + s * 4, sy, 2, paintIronBright(hipX + s * 4, sy, 2));
      }
    });

    // Heavy iron-studded leather war-boot strictly flush at y = 0..2 (survives LOD1 step=2)
    partMat(`leg_${side}_foot`, `leg_${side}_lower`, [hipX, 5, 0], [hipX - 6, 0, -5], [hipX + 6, 7, 10], ({ point, rod }) => {
      rod(
        [
          [hipX, 5, 0, 4.2],
          [hipX, 3.2, 2.0, 4.3],
        ],
        (x, y, z) => paintLeatherThick(x, y, z)
      );
      // Solid heavy studded war-boot sole & iron toe-cap flush at y = 0..2
      fillBox(point, hipX - 4, 0, -4, hipX + 4, 3, 8, (x, y, z) => {
        if (Math.abs(x - hipX) === 4 && (z === -4 || z === 8)) return null;
        if (y === 0) return PAL.bootSole;
        if (z >= 6 && y >= 1 && y <= 2) return paintIronPlate(x, y, z);
        if (z === 8 && y === 1 && Math.abs(x - hipX) <= 2) return paintIronBright(x, y, z);
        return paintLeatherDark(x, y, z);
      });
      // Toe spikes protruding cleanly at y = 1..2 (above sole)
      for (const tx of [-2, 2]) {
        point(hipX + tx, 1, 9, paintIronBright(hipX + tx, 1, 9));
      }
    });
  }

  const handle = rigHandle.complete();
  handle.groundOffsetY = 0;
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  const applyBoarEliteBotw = (joints, t, clip) => {
    const key = String(clip || '').trim().toLowerCase();
    const setClips = new Set(['roast_food', 'warm_fire', 'doze_nod', 'blow_alarm_horn', 'point_taunt', 'rock_toss', 'cower_rain', 'campfire_banter', 'celebrate_beat', 'grab_weapon']);
    if (!setClips.has(key)) return false;
    const byName = Array.isArray(joints) ? Object.fromEntries(joints.map((jj) => [jj.name, jj])) : joints;
    if (!byName?.pelvis) return false;
    for (const jj of Object.values(byName)) {
      if (!jj?.pivotLocal) continue;
      jj.position.x = jj.pivotLocal.x; jj.position.y = jj.pivotLocal.y; jj.position.z = jj.pivotLocal.z;
      jj.rotation.x = 0; jj.rotation.y = 0; jj.rotation.z = 0;
    }
    const setJ = (nm, rx, ry, rz) => { const jn = byName[nm]; if (!jn) return; jn.rotation.x = rx ?? 0; jn.rotation.y = ry ?? 0; jn.rotation.z = rz ?? 0; commitJoint(jn); };
    const s = Math.sin(t * 2.2), c = Math.cos(t * 2.2), s2 = Math.sin(t * 4.4);
    const sm = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
    let pRx = 0, legUp = -0.08, legLo = 0.16;
    if (key === 'roast_food') {
      pRx = 0.08; legUp = -0.24; legLo = 0.4; setJ('torso', 0.15 + 0.03 * s, 0.08 * c, 0); setJ('head', 0.18 + 0.04 * s2, 0.1 * c, 0); setJ('jaw', 0.14 * Math.max(0, s2), 0, 0);
      setJ('arm_R_upper', -0.78 + 0.12 * s, 0.08, 0.12); setJ('arm_R_lower', -0.9 + 0.14 * c, 0, 0); setJ('arm_L_upper', -0.46, 0, -0.12); setJ('arm_L_lower', -0.72, 0, 0); setJ('tail_0', 0, 0.24 * s, 0);
    } else if (key === 'warm_fire') {
      pRx = 0.06; legUp = -0.26; legLo = 0.46; setJ('torso', 0.14, 0.05 * s, 0.04 * Math.sin(t * 6.5)); setJ('head', 0.1, 0.06 * s, 0);
      setJ('arm_L_upper', -0.82 + 0.06 * s2, 0.1, -0.1); setJ('arm_L_lower', -0.68, 0, 0); setJ('arm_R_upper', -0.82 - 0.06 * s2, -0.1, 0.1); setJ('arm_R_lower', -0.68, 0, 0);
    } else if (key === 'doze_nod') {
      const u = ((t % 3.2) + 3.2) % 3.2 / 3.2, snap = sm((u - 0.7) / 0.1) * (1 - sm((u - 0.88) / 0.12)), dr = (1 - snap) * (0.45 + 0.55 * Math.min(1, u / 0.7));
      pRx = 0.04 * dr; setJ('torso', 0.16 * dr - 0.12 * snap, 0, 0.04 * s * dr); setJ('neck_0', 0.22 * dr - 0.16 * snap, 0, 0); setJ('head', 0.32 * dr - 0.24 * snap, 0, 0.12 * dr);
      setJ('ear_L', 0, 0, -0.2 * dr + 0.2 * snap); setJ('ear_R', 0, 0, 0.2 * dr - 0.2 * snap); setJ('arm_L_upper', 0.14 * dr - 0.36 * snap, 0, -0.1); setJ('arm_R_upper', 0.14 * dr - 0.36 * snap, 0, 0.1);
    } else if (key === 'blow_alarm_horn') {
      const bl = sm(0.5 + 0.5 * Math.sin(t * 2.4)); pRx = -0.05 * bl; setJ('torso', -0.18 * bl, 0.1 * bl, 0); setJ('head', -0.24 * bl, 0, 0); setJ('jaw', 0.38 * bl, 0, 0);
      setJ('arm_R_upper', -1.16 - 0.12 * bl, 0.16, 0.16); setJ('arm_R_lower', -1.1, 0, 0); setJ('arm_L_upper', -0.44 + 0.1 * bl, 0, -0.2); setJ('arm_L_lower', -0.68, 0, 0);
    } else if (key === 'point_taunt') {
      const jab = Math.max(0, Math.sin(t * 4.2)); pRx = 0.05; setJ('torso', 0.12, -0.2 + 0.32 * jab, 0.04 * s); setJ('head', -0.12, 0.18 * s, 0); setJ('jaw', 0.42 * Math.abs(Math.sin(t * 6.0)), 0, 0);
      setJ('arm_R_upper', -1.2 - 0.12 * jab, -0.08, 0.12); setJ('arm_R_lower', -0.16, 0, 0); setJ('arm_L_upper', 0.24 - 0.14 * s, 0, -0.22); setJ('arm_L_lower', -0.8, 0, 0);
    } else if (key === 'rock_toss') {
      const u = ((t % 1.8) + 1.8) % 1.8 / 1.8, sc = sm(u / 0.28) * (1 - sm((u - 0.28) / 0.14)), wn = sm((u - 0.25) / 0.22) * (1 - sm((u - 0.5) / 0.14)), th = sm((u - 0.5) / 0.14) * (1 - sm((u - 0.72) / 0.28));
      pRx = 0.12 * sc - 0.06 * wn + 0.1 * th; legUp = -0.32 * sc - 0.16 * wn - 0.2 * th; legLo = 0.56 * sc + 0.28 * wn + 0.34 * th;
      setJ('torso', 0.16 * sc - 0.16 * wn + 0.16 * th, 0.26 * wn - 0.3 * th, 0); setJ('head', 0.08 * sc - 0.14 * wn + 0.14 * th, -0.12 * wn + 0.14 * th, 0);
      setJ('arm_R_upper', -0.45 * sc - 1.3 * wn - 0.38 * th, 0.18 * wn - 0.18 * th, 0.2 * wn); setJ('arm_R_lower', -0.4 * sc - 1.0 * wn - 0.16 * th, 0, 0); setJ('arm_L_upper', -0.3 * wn + 0.24 * th, 0, -0.18);
    } else if (key === 'cower_rain') {
      pRx = 0.06; legUp = -0.3; legLo = 0.56; setJ('torso', 0.17, 0, 0.05 * Math.sin(t * 10.5)); setJ('head', 0.22, 0, 0.08 * s);
      setJ('arm_L_upper', -1.14, 0.22, -0.16); setJ('arm_L_lower', -1.1, 0, 0); setJ('arm_R_upper', -1.14, -0.22, 0.16); setJ('arm_R_lower', -1.1, 0, 0);
    } else if (key === 'campfire_banter') {
      const tk = Math.sin(t * 3.4); pRx = 0.04; setJ('torso', 0.06 + 0.04 * c, 0.18 * tk, 0.04 * s); setJ('head', 0.08 * s2, 0.2 * c, 0); setJ('jaw', 0.34 * Math.abs(Math.sin(t * 5.8)), 0, 0);
      setJ('arm_L_upper', -0.62 + 0.28 * tk, 0, -0.12); setJ('arm_L_lower', -0.84 + 0.18 * c, 0, 0); setJ('arm_R_upper', -0.62 - 0.28 * tk, 0, 0.12); setJ('arm_R_lower', -0.84 - 0.18 * c, 0, 0);
    } else if (key === 'celebrate_beat') {
      const bt = Math.sin(t * 5.4), hp = 0.5 + 0.5 * Math.sin(t * 10.8); pRx = -0.04; legUp = -0.16 - 0.14 * (1 - hp); legLo = 0.28 + 0.24 * (1 - hp);
      setJ('torso', -0.14, 0.14 * bt, 0.05 * s); setJ('head', -0.18, 0, 0); setJ('jaw', 0.4 * Math.abs(bt), 0, 0);
      setJ('arm_L_upper', -0.92 + 0.32 * bt, 0.12, -0.18); setJ('arm_L_lower', -1.04, 0, 0); setJ('arm_R_upper', -0.92 - 0.32 * bt, -0.12, 0.18); setJ('arm_R_lower', -1.04, 0, 0);
    } else if (key === 'grab_weapon') {
      const u = ((t % 1.6) + 1.6) % 1.6 / 1.6, st = sm(u / 0.38) * (1 - sm((u - 0.38) / 0.24)), ri = sm((u - 0.44) / 0.26);
      pRx = 0.12 * st - 0.04 * ri; legUp = -0.4 * st - 0.14 * ri; legLo = 0.72 * st + 0.24 * ri;
      setJ('torso', 0.17 * st - 0.06 * ri, -0.16 * st + 0.16 * ri, 0); setJ('head', 0.22 * st - 0.1 * ri, 0, 0);
      setJ('arm_R_upper', -0.62 * st - 0.88 * ri, 0, 0.12); setJ('arm_R_lower', -0.34 * st - 0.94 * ri, 0, 0); setJ('arm_L_upper', -0.36 * st - 0.22 * ri, 0, -0.12); setJ('arm_L_lower', -0.5, 0, 0);
    }
    setJ('pelvis', pRx, 0, 0);
    const footX = -(pRx + legUp + legLo);
    for (const sd of ['L', 'R']) { setJ(`leg_${sd}_upper`, legUp, 0, 0); setJ(`leg_${sd}_lower`, legLo, 0, 0); setJ(`leg_${sd}_foot`, footX, 0, 0); }
    const p = byName.pelvis, rt = byName.root;
    if (p && rt) {
      let minY = Infinity;
      const vs = VOXEL_SIZE;
      const rot = (vx, vy, vz, rx, ry, rz) => {
        const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
        const y1 = vy * cx - vz * sx, z1 = vy * sx + vz * cx, x2 = vx * cy + z1 * sy, z2 = -vx * sy + z1 * cy;
        return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
      };
      const soles = [[-4 * vs, -5 * vs, -4 * vs], [4 * vs, -5 * vs, -4 * vs], [-4 * vs, -5 * vs, 8 * vs], [4 * vs, -5 * vs, 8 * vs]];
      for (const sd of ['L', 'R']) {
        const up = byName[`leg_${sd}_upper`], lo = byName[`leg_${sd}_lower`], ft = byName[`leg_${sd}_foot`];
        if (!up || !lo || !ft) continue;
        for (const pt of soles) {
          let [x, y, z] = rot(pt[0], pt[1], pt[2], ft.rotation.x, ft.rotation.y, ft.rotation.z); x += ft.position.x; y += ft.position.y; z += ft.position.z;
          [x, y, z] = rot(x, y, z, lo.rotation.x, lo.rotation.y, lo.rotation.z); x += lo.position.x; y += lo.position.y; z += lo.position.z;
          [x, y, z] = rot(x, y, z, up.rotation.x, up.rotation.y, up.rotation.z); x += up.position.x; y += up.position.y; z += up.position.z;
          [x, y, z] = rot(x, y, z, p.rotation.x, p.rotation.y, p.rotation.z);
          minY = Math.min(minY, rt.position.y + p.position.y + y);
        }
      }
      if (Number.isFinite(minY)) { p.position.y -= minY; p.object3D?.position.set(p.position.x, p.position.y, p.position.z); }
    }
    return true;
  };
  handle.animate = (t, clip = 'idle', params) => applyBoarEliteBotw(handle.joints, t, clip) || baseAnimate(t, clip, params);
  handle.bindMotion = (group, dna, instanceId) => {
    const driver = baseBindMotion(group, dna, instanceId);
    const bu = driver.update.bind(driver);
    driver.update = (t, clip = 'idle', params) => applyBoarEliteBotw(driver.handle?.joints, t, clip) || bu(t, clip, params);
    return driver;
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
  return buildBoarfolkEliteRig(ASSET_ID, ctx);
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildBoarfolkEliteRig(ASSET_ID, id);
  }
  return buildBoarfolkEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.52, y: 0, z: -0.36 }),
  max: Object.freeze({ x: 0.52, y: 1.94, z: 0.48 }),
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
  name: '猪头人精英阶',
  nameEn: 'Boarfolk Tuskguard Elite',
  lore: '泥栅猪寨中的精锐护寨卫与重装冲锋战酋，与兽人并无血缘，肩背厚实、双层象牙獠牙外拱、鼻佩铜环并披挂铁铆厚皮护肩与带钉战靴，正面冲撞势大力沉。',
  tags: ['creature', 'fauna', 'boarfolk', 'elite', 'biped', 'tuskguard'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 6,
    maxHp: 88,
    ac: 16,
    speed: 9.2,
    abilities: { STR: 19, DEX: 11, CON: 18, INT: 9, WIS: 11, CHA: 12 },
    actions: ['attack_charge', 'attack_stomp', 'roar'],
    xpReward: 390,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildBoarfolkEliteRig(ASSET_ID, {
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
      min: Object.freeze([-0.16, 0.02, 0.14]),
      max: Object.freeze([-0.06, 0.12, 0.2]),
    }),
    center: Object.freeze([-0.11, 0.07, 0.17]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0xb85a24,
    eyelidHex: 0x443228,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.02, 0.14]),
      max: Object.freeze([0.18, 0.12, 0.2]),
    }),
    center: Object.freeze([0.13, 0.07, 0.17]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0xb85a24,
    eyelidHex: 0x443228,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '猪头人精英阶',
  nameEn: 'Boarfolk Tuskguard Elite',
  lore: '泥栅猪寨中的精锐护寨卫与重装冲锋战酋，与兽人并无血缘，肩背厚实、双层象牙獠牙外拱、鼻佩铜环并披挂铁铆厚皮护肩与带钉战靴，正面冲撞势大力沉。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  rigCategory: 'biped',
  sizeTier: 'medium_herd_predator',
  voxelSizeMeters: VOXEL_SIZE,
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  tags: Object.freeze(['creature', 'fauna', 'boarfolk', 'elite', 'biped', 'tuskguard']),
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'boarfolk',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'roar']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  jointLimits: JOINT_LIMITS,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: CREATURE_ARCHETYPE_INSTANCE,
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
