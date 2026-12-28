/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_goatman_elite.js
 * Session 5 Phase 4 - Wave P4F03 - Seat neon02
 *
 * Asset: `cfam_goatman_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 羊头人荒野角领萨满 / Goatman Wilds Hornlord Shaman
 *
 * Creature V3.2 Craft Highlights:
 * - Agile wilds caprine-biped hornlord/shaman silhouette (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`): heather-brown and slate-ash shaggy goat hide, grand double-tier ribbed
 *   spiral horns ringed with bronze bands (`metallic_forged`), notched alert goat ears (`ear_L/R`,
 *   strictly L = -X, R = +X), horizontal-pupil amber eyes, and long braided goatee beard.
 * - Elite shaman regalia: bleached beast-bone layered shoulder pauldrons, weathered crimson-and-pelt
 *   totem cloak with dorsal bone fetish rack, hemp-and-leather waist girdle hung with glowing
 *   hex-jade curse stones (`emissive_rune`) and forged bronze ritual bells (`metallic_forged`).
 * - Full caprine oral cavity, tongue & herbivore dentition via `oralSculpt` (`oral: mouth.meta`).
 * - Reverse-angled digitigrade-style iron-shod hoof greaves (`leg_{L,R}_{upper,lower,foot}`)
 *   resting strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits` + `motionFit` with `preset: 'humanoid'`), separable equipment sockets
 *   (`hand.R`, `hand.L`, `back.high`, `head`), and full `VARIANT_MATRIX` / `CREATURE_FAMILY`.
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
        -0.12,
        0.02,
        0.12
      ],
      "max": [
        -0.06,
        0.08,
        0.2
      ]
    },
    "center": [
      -0.09,
      0.05,
      0.16
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f59e0b",
    "eyelidHex": "#3b3029",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.08,
        0.02,
        0.12
      ],
      "max": [
        0.14,
        0.08,
        0.2
      ]
    },
    "center": [
      0.11,
      0.05,
      0.16
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f59e0b",
    "eyelidHex": "#3b3029",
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


export const ASSET_ID = 'cfam_goatman_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'quad_horns']);
const SPECIALTIES = Object.freeze(['hex_shaman', 'crag_stalker', 'hornlord']);
const REGIONAL_COATS = Object.freeze([null, 'ash_crag']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'goatman',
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
          familyId: 'goatman',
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
  familyId: 'goatman',
  speciesId: 'goatman',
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
  id: 'goatman',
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
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.45,
  nightGlow: 0.18,
  moodTint: 'ochre_gold',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, 0, 0.1]),
      max: Object.freeze([-0.06, 0.1, 0.2]),
    }),
    center: Object.freeze([-0.09, 0.05, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0xf59e0b,
    eyelidHex: 0x3b3029,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0, 0.1]),
      max: Object.freeze([0.14, 0.1, 0.2]),
    }),
    center: Object.freeze([0.11, 0.05, 0.16]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0xf59e0b,
    eyelidHex: 0x3b3029,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.5,
  sway: 0.058,
  lateral: 0.032,
  counter: 0.086,
  tailLag: 0.5,
  crestLag: 0.25,
  breathHz: 0.44,
  breath: 0.013,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
});

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintFurHeather = paint('fur', 0x5c4b3f);
const paintFurDark = paint('fur', 0x3b3029);
const paintFurAsh = paint('fur', 0x736c66);
const paintFurBelly = paint('fur', 0xbab0a2);
const paintBoneLight = paint('plaster', 0xe6dcc8);
const paintBoneAged = paint('plaster', 0xc7baa0);
const paintCloakCrimson = paint('silk', 0x7d2922);
const paintCloakOchre = paint('silk', 0x995826);
const paintLeatherDark = paint('timber', 0x382518);
const paintHempRope = paint('timber', 0xb59c6b);
const paintBronzeBell = paint('metal', 0xd69a38);
const paintIronGreave = paint('metal', 0x4f5966);
const paintIronBright = paint('metal', 0x828e9e);

const PAL = Object.freeze({
  hornLight: 0xc9af82,
  hornMid: 0x967b52,
  hornGroove: 0x4d3c28,
  hornTip: 0x2e2318,
  hexJadeGlow: 0x34d399,
  hexJadeBright: 0x86efac,
  eyeAmber: 0xf59e0b,
  eyePupil: 0x1a1510,
  eyeGlint: 0xfff8d6,
  earInner: 0xc2aba0,
  hoofDark: 0x1c1c20,
  hoofIron: 0x3b424d,
  muzzleDark: 0x2b2320,
  toothIvory: 0xf5efe0,
  throat: 0x3b1824,
  palate: 0x873446,
  gum: 0x344226,
  tongue: 0xd96b7e,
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
  const regional = raw.regional === 'ash_crag' ? 'ash_crag' : null;
  return { familyId: 'goatman', rank, specialty, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.34], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.5], ry: [-0.46, 0.46], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.5], ry: [-0.52, 0.52], rz: [-0.26, 0.26] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.52], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.24, 0.28], ry: [-0.32, 0.32], rz: [-0.24, 0.32] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.24, 0.28], ry: [-0.32, 0.32], rz: [-0.32, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.38], ry: [-0.44, 0.44], rz: [-0.3, 0.3] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.52, 0.96], ry: [-0.44, 0.44], rz: [-0.54, 0.32] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.34, 0.24], ry: [-0.3, 0.3], rz: [-0.22, 0.22] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.52, 0.96], ry: [-0.44, 0.44], rz: [-0.32, 0.54] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.34, 0.24], ry: [-0.3, 0.3], rz: [-0.22, 0.22] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.84, 0.72], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 1.04], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_L_foot: jointLimits('leg_L_foot', false, { rx: [-0.48, 0.48], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.84, 0.72], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 1.04], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_foot: jointLimits('leg_R_foot', false, { rx: [-0.48, 0.48], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Humanoid bipedal motionFit: 2 grounded iron-shod cloven hoof chains strictly flush at y = 0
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

// Lean athletic goatman torso loft profile along z (-10..+11)
const TORSO_PROFILE = axialProfile([
  [-10, 62.0, 9.2, 10.2],
  [-5, 61.0, 13.4, 14.2],
  [0, 59.5, 14.6, 15.2],
  [5, 60.5, 13.2, 14.0],
  [11, 62.0, 8.6, 9.2],
]);

// Elongated caprine goatman head & muzzle profile along z (-6..+19) for oralSculpt
const HEAD_PROFILE = axialProfile([
  [-6, 80.5, 5.2, 5.4],
  [-2, 81.5, 7.2, 7.2],
  [4, 81.2, 6.8, 6.6],
  [10, 79.4, 5.2, 4.9],
  [15, 77.8, 4.0, 3.6],
  [19, 77.0, 3.2, 3.0],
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
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = defaultMat) => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x5c4b3f,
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
  makeRigidSocket('hand.R', 'arm_R_lower', 0.04, -0.34, 0.1),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.04, -0.34, 0.1),
  makeRigidSocket('back.high', 'torso', 0, 0.44, -0.26),
  makeRigidSocket('head', 'head', 0, 0.42, 0.0),
]);

function buildGoatmanEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isLord = look.rank === 'lord';
  const isSpecialist = look.rank === 'specialist';
  const isAshCoat = look.regional === 'ash_crag';
  const specRole = look['specialty'];
  const isHexShaman = isSpecialist && specRole === 'hex_shaman';
  const isCragStalker = isSpecialist && specRole === 'crag_stalker';
  const isHornlord = isSpecialist && specRole === 'hornlord';
  const isCliffShaman = isLord || isHexShaman;
  const isQuadHorns = look.form === 'quad_horns';
  const isQuadBoost = isLord || isHornlord || isQuadHorns;

  const shadeGoatFur = (x, y, z, v = 0) => {
    if (z >= 5 && Math.abs(x) <= 6 && v < 0.25) return paintFurBelly(x, y, z);
    return isAshCoat ? paintFurAsh(x, y, z) : paintFurHeather(x, y, z);
  };

  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 75.6, 8],
    lip: () => 76.5,
    tip: 18,
    baleen: false,
    skin: (x, y, z) => (z >= 15 ? PAL.muzzleDark : shadeGoatFur(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(id, VOXEL_SIZE, 'biped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    eyeSockets: EYE_SOCKETS,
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

  const plugHead = loftSocketPlug(HEAD_PROFILE, -1, -1, 0.34, 2);

  // 1. PELVIS: Shaman hemp-and-leather waist girdle hung with glowing hex-jade stones & bronze ritual bells
  partMat('pelvis', 'root', [0, 42, 0], [-16, 26, -12], [16, 52, 13], ({ point }) => {
    for (let z = -9; z <= 9; z++) {
      for (let y = 35; y <= 50; y++) {
        for (let x = -12; x <= 12; x++) {
          const d = Math.hypot(x / 11.6, (y - 42.5) / 7.8, z / 8.8);
          if (d > 1.0) continue;
          point(x, y, z, y >= 43 ? paintLeatherDark(x, y, z) : shadeGoatFur(x, y, z, 0));
        }
      }
    }
    // Braided hemp rope waist cord
    fillBox(point, -13, 44, -10, 13, 48, 10, (x, y, z) => {
      const r = Math.hypot(x / 12.6, z / 9.6);
      if (r < 0.85 || r > 1.06) return null;
      return y === 46 ? paintHempRope(x, y, z) : paintLeatherDark(x, y, z);
    });
    // Crimson-and-ochre shaman loincloth drape
    fillBox(point, -5, 29, 8, 5, 44, 10, (x, y, z) => {
      if (y === 29 && Math.abs(x) >= 4) return null;
      return y <= 33 ? paintCloakOchre(x, y, z) : paintCloakCrimson(x, y, z);
    });
    // GLOWING HEX-JADE CURSE STONES (`emissive_rune`) & FORGED BRONZE RITUAL BELL STRAND (`metallic_forged`)
    for (const sx of [-11, -6, 6, 11]) {
      const bz = Math.abs(sx) === 11 ? 3 : 9;
      // Hemp drop cord
      fillBox(point, sx, 38, bz, sx, 44, bz, (x, y, z) => paintHempRope(x, y, z));
      if (Math.abs(sx) === 11) {
        // Glowing hex-jade rune crystal talisman dangling at outer hip
        fillBox(point, sx - 1, 33, bz - 1, sx + 1, 38, bz + 1, (x, y) => {
          if (y === 33 && Math.abs(x - sx) === 1) return null;
          return y === 36 ? [PAL.hexJadeBright, 'emissive_rune'] : [PAL.hexJadeGlow, 'emissive_rune'];
        });
      } else {
        // Forged bronze ritual bell dangling at front hip
        fillBox(point, sx - 1, 35, bz - 1, sx + 1, 38, bz + 1, (x, y, z) => {
          if (y === 38 && Math.abs(x - sx) === 1) return null;
          return paintBronzeBell(x, y, z);
        });
      }
    }
    // Central carved bone fetish pendant on front belt
    fillBox(point, -2, 41, 10, 2, 47, 12, (x, y, z) => {
      if (x === 0 && y === 44 && z === 12) return [PAL.hexJadeBright, 'emissive_rune'];
      return paintBoneLight(x, y, z);
    });
  });

  // 2. TORSO: Sinewy goatman chest, bleached beast-bone pauldrons, crimson totem cloak & dorsal fetish rack
  partMat('torso', 'pelvis', [0, 49, 0], [-23, 46, -16], [23, 86, 15], ({ point, loft }) => {
    loft(TORSO_PROFILE, -10, 11, (x, y, z, v) => {
      if (y < 47) return null;
      return shadeGoatFur(x, y, z, v);
    });

    // Crossed shaman bone-charm bandolier across chest with glowing jade core amulet
    for (let y = 52; y <= 74; y++) {
      const t = (y - 52) / 22;
      const sx = Math.round(-10 + t * 20);
      fillBox(point, sx - 1, y, 10, sx + 1, y, 12, (x, yy, z) => {
        if (y % 5 === 0) return paintBoneLight(x, yy, z);
        return paintHempRope(x, yy, z);
      });
    }
    fillBox(point, -2, 61, 11, 2, 66, 13, (x, y, z) => {
      if (Math.abs(x) <= 1 && y >= 62 && y <= 65 && z === 13) return [PAL.hexJadeGlow, 'emissive_rune'];
      return paintBoneAged(x, y, z);
    });

    // WEATHERED CRIMSON-AND-OCHRE TOTEM CLOAK draped over shoulders and cascading down back
    for (let y = 47; y <= 76; y++) {
      const spread = 11 + Math.round(((76 - y) / 29) * 4);
      const cz = -11 - Math.round(((76 - y) / 29) * 2.5);
      fillBox(point, -spread, y, cz, spread, y, cz + 1, (x, yy, z) => {
        if (y <= 49 && (x + y) % 3 === 0) return null; // tattered hem
        if (Math.abs(x) >= spread - 2) return paintCloakOchre(x, yy, z);
        return paintCloakCrimson(x, yy, z);
      });
    }

    // BLEACHED BEAST-BONE LAYERED SHOULDER PAULDRONS (strictly L = -X, R = +X)
    for (const s of [-1, 1]) {
      fillSphere(point, s * 16.5, 72.5, 0, 6.2, (x, y, z) => {
        if (y < 69) return null;
        if (Math.abs(z) >= 4) return paintBoneAged(x, y, z);
        return paintBoneLight(x, y, z);
      });
      // Curved rib-bone & horn trophy spikes jutting upward from bone pauldrons
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const bx = s * (16 + t * 5.2);
        const by = 76 + t * 6.8;
        const bz = -1 - t * 2.5;
        fillSphere(point, bx, by, bz, Math.max(0.95, (1 - t * 0.55) * 1.9), (x, y, z) => paintBoneLight(x, y, z));
      }
      // Hanging bronze bell charm on shoulder bone rim
      fillBox(point, s * 20, 66, 2, s * 21, 69, 3, (x, y, z) => paintBronzeBell(x, y, z));
    }

    // DORSAL BONE TOTEM RACK rising behind the shoulders
    fillBox(point, -1, 64, -14, 1, 84, -12, (x, y, z) => paintBoneAged(x, y, z));
    fillBox(point, -8, 79, -14, 8, 81, -12, (x, y, z) => paintBoneLight(x, y, z));
    for (const s of [-1, 1]) {
      fillBox(point, s * 7, 73, -14, s * 8, 78, -13, [PAL.hexJadeGlow, 'emissive_rune']);
    }
    if (isCliffShaman) {
      // Glowing jade shaman totem crown orb & dual suspended hex-jade talismans
      fillBox(point, -2, 82, -15, 2, 86, -11, [PAL.hexJadeBright, 'emissive_rune']);
      for (const s of [-1, 1]) {
        fillBox(point, s * 10, 76, -15, s * 11, 80, -12, [PAL.hexJadeGlow, 'emissive_rune']);
      }
    }
    if (isLord) {
      // Sovereign Lord extended curved antler-rack crown finials rising above shaman totem
      for (const s of [-1, 1]) {
        fillBox(point, s * 11, 80, -15, s * 14, 86, -12, (x, y, z) => paintBoneLight(x, y, z));
        fillBox(point, s * 13, 85, -14, s * 15, 87, -13, [PAL.hexJadeBright, 'emissive_rune']);
      }
    }
    if (isCragStalker) {
      // Crag-stalker riveted iron chest-plate guards & mountain-hunter steel shoulder plates
      fillBox(point, -7, 62, 11, 7, 71, 13, (x, y, z) => (y === 66 ? paintIronBright(x, y, z) : paintIronGreave(x, y, z)));
      for (const s of [-1, 1]) {
        fillBox(point, s * 14, 73, -5, s * 20, 77, 5, (x, y, z) => paintIronGreave(x, y, z));
      }
    }
    if (isHornlord) {
      // Hornlord twin bronze-banded trophy horn-spires mounted on upper back & forged bronze chest gorget
      fillBox(point, -8, 69, 10, 8, 74, 13, (x, y, z) => paintBronzeBell(x, y, z));
      for (const s of [-1, 1]) {
        for (let i = 0; i <= 7; i++) {
          const t = i / 7;
          fillSphere(point, s * (9 + t * 8), 75 + t * 9, -12 - t * 2, Math.max(1.0, 2.0 - t * 0.8), i === 3 ? PAL.hornGroove : PAL.hornLight);
        }
      }
    }
  });

  // 3. NECK_0: Sinewy furred goatman neck
  partMat('neck_0', 'torso', [0, 74, 1], [-8, 70, -6], [8, 83, 8], ({ rod }) => {
    rod(
      [
        [0, 72, 0, 6.2],
        [0, 76, 1, 5.6],
        [0, 80, 2, 5.2],
      ],
      (x, y, z) => shadeGoatFur(x, y, z, 0.1)
    );
  });

  // 4. HEAD: Elongated caprine skull, sculpted oral cavity, amber horizontal-pupil eyes & GRAND DOUBLE-TIER SPIRAL HORNS!
  partMat('head', 'neck_0', [0, 80, 2], [-22, 71, -16], [22, 102, 21], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeGoatFur(x, y, z, 0));
    loft(HEAD_PROFILE, -6, 19, (x, y, z, v, u, depth) => {
      if (z >= 8) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (oral === mouth.meta.throat || oral === PAL.palate || oral === PAL.gum) return oral;
      }
      if (z >= 16) return PAL.muzzleDark;
      return shadeGoatFur(x, y, z, v);
    });

    // Sealed back throat wall behind mouth.meta.back so open maw has zero see-through leaks
    for (let z = 8; z <= mouth.meta.back; z += 1) {
      for (let y = 72; y <= 79; y += 1) {
        for (let x = -3; x <= 3; x += 1) {
          point(x, y, z, mouth.meta.throat, 1);
        }
      }
    }
    // Sculpted vaulted palate arch & open upper oral cavity (z = back + 1 .. tip - 1)
    for (let z = mouth.meta.back + 1; z <= mouth.meta.tip + 1; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const arch = Math.abs(x) === 0 ? 3 : (Math.abs(x) === 1 ? 2 : 0);
        const roofY = 77 + arch;
        for (let y = 72; y < roofY; y += 1) clear(x, y, z);
        point(x, roofY, z, arch > 0 ? PAL.palate : PAL.gum, 1);
        point(x, roofY + 1, z, z >= 16 ? PAL.muzzleDark : shadeGoatFur(x, roofY + 1, z, 0.2), 1);
      }
    }

    // Upper herbivore dentition via oralSculpt
    mouth.dentition({ point }, true);

    // Shaman jade brow-sigil
    point(0, 84, 10, PAL.hexJadeBright, 1);
    point(0, 83, 11, PAL.hexJadeGlow, 1);

    // Fierce amber horizontal-pupil goat eyes (`eye_cornea`) & orbital rim (`eyelid_skin`)
    for (const s of [-1, 1]) {
      const ex0 = Math.min(s * 4, s * 6);
      const ex1 = Math.max(s * 4, s * 6);
      fillBox(point, ex0, 84, 8, ex1, 84, 11, (x, y, z) => paintFurDark(x, y, z), 'eyelid_skin');
      fillBox(point, ex0, 81, 8, ex1, 83, 11, (x, y, z) => {
        if (y === 83 && z === 11 && x === s * 5) return PAL.eyeGlint;
        if (y === 82 && z >= 10 && Math.abs(x) >= 4 && Math.abs(x) <= 6) return PAL.eyePupil;
        return PAL.eyeAmber;
      }, 'eye_cornea');
    }

    // GRAND DOUBLE-TIER SPIRAL RAM HORNS (Primary massive ribbed spiral + Secondary inner crown horns!)
    const hornScale = isQuadBoost ? 1.12 : 1.0;
    for (const s of [-1, 1]) {
      // Primary massive sweeping spiral ram horns
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const theta = -0.3 + t * Math.PI * 1.48;
        const arcR = 9.2 * hornScale;
        const hx = s * (3.2 + Math.pow(t, 0.72) * 16.2 * hornScale);
        const hy = 86.5 + Math.sin(theta) * arcR + (1 - t) * 4.5;
        const hz = 1.5 - Math.cos(theta) * arcR - t * 3.5;
        const isRing = i % 3 === 0;
        const isBronzeBand = i === 10 || i === 11;
        const rad = Math.max(1.0, (1 - t * 0.65) * 3.0) + (isRing ? 0.3 : 0);
        const col = isBronzeBand
          ? paintBronzeBell(Math.round(hx), Math.round(hy), Math.round(hz))
          : t > 0.85
            ? PAL.hornTip
            : isRing
              ? PAL.hornGroove
              : i % 3 === 1
                ? PAL.hornLight
                : PAL.hornMid;
        if (Array.isArray(col)) fillSphere(point, hx, hy, hz, rad + 0.2, col[0], col[1]);
        else fillSphere(point, hx, hy, hz, rad, col);
      }

      // Secondary upper inner curved crown horns (distinct elite double-tier silhouette!)
      const subSteps = 16;
      for (let i = 0; i <= subSteps; i++) {
        const t = i / subSteps;
        const hx = s * (2.6 + t * 8.2 * hornScale);
        const hy = 87.5 + t * 12.2 + Math.sin(t * Math.PI) * 1.6;
        const hz = 3.5 - Math.pow(t, 1.2) * 9.5;
        const rad = Math.max(0.9, (1 - t * 0.62) * 1.9);
        const col = t > 0.78 ? PAL.hornTip : i % 3 === 0 ? PAL.hornGroove : PAL.hornLight;
        fillSphere(point, hx, hy, hz, rad, col);
      }
      if (isQuadHorns) {
        // Unconditional quad_horns form: twin forward-curved lower cheek-temple battle horns (distinct on all 5 roles!)
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const qx = s * (6.2 + t * 7.8);
          const qy = 85.0 - t * 2.0 + Math.sin(t * Math.PI) * 2.5;
          const qz = 7.0 + t * 8.5;
          fillSphere(point, qx, qy, qz, Math.max(0.85, 1.6 - t * 0.7), t > 0.75 ? PAL.hornTip : PAL.hornMid);
        }
      }
    }
  });

  // 5. JAW: Articulated caprine lower jaw with sculpted tongue trough & braided shaman goatee beard
  partMat('jaw', 'head', [0, 75.6, 8], [-5, 65, 7], [5, 78, 19], ({ point, clear, rod, loft }) => {
    loft(HEAD_PROFILE, 8, 18, mouth.lower);
    for (let z = 10; z <= 19; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const topY = ax === 2 ? 76 : (ax === 1 ? 74 : (z <= 13 ? 73 : 72));
        for (let y = topY + 1; y <= 78; y += 1) clear(x, y, z);
        fillBox(point, x, 71, z, x, topY - 1, z, (xx, yy, zz) => paintFurDark(xx, yy, zz));
        point(x, topY, z, ax === 2 ? PAL.gum : PAL.tongue, 1);
      }
    }
    mouth.dentition({ point }, false);
    // Long braided shaman goatee beard with bronze bead ring
    fillBox(point, -2, 66, 13, 2, 71, 16, (x, y, z) => {
      if (Math.abs(x) === 2 && y <= 69) return null;
      if (y === 69) return paintBronzeBell(x, y, z);
      return paintFurDark(x, y, z);
    });
  });

  // 6 & 7. EAR_L / EAR_R: Long alert goat ears angling outward (strictly L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -15 : 3;
    const hiX = s < 0 ? -3 : 15;
    partMat(`ear_${side}`, 'head', [s * 6, 83, 1], [loX, 80, -3], [hiX, 87, 4], ({ point }) => {
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const cx = s * (4.0 + t * 9.5);
        const cy = 83 - t * 1.2;
        const cz = 1 - t * 2.2;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            const x = Math.round(cx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            point(x, y, z, dz === 1 && dy === 0 ? PAL.earInner : shadeGoatFur(x, y, z, 0));
          }
        }
      }
    });
  }

  // 8. TAIL_0: Short tufted upturned goat tail (socket-plugged into pelvis)
  partMat('tail_0', 'pelvis', [0, 41, -10], [-4, 38, -16], [4, 47, -5], ({ rod }) => {
    rod(
      [
        [0, 41, -6.5, 2.4],
        [0, 41, -10, 2.0],
        [0, 43, -13, 1.6],
        [0, 45, -15, 1.2],
      ],
      (x, y, z) => paintFurDark(x, y, z)
    );
  });

  // 9..12. SINEWY SHAMAN ARMS WITH BONE & BRONZE WRIST WRAPS (strictly L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 16;

    partMat(
      `arm_${side}_upper`,
      'torso',
      [shX, 70, 0],
      [Math.min(shX - 8, shX + s * 4), 47, -7],
      [Math.max(shX + 8, shX + s * 4), 76, 7],
      ({ rod }) => {
        rod(
          [
            [s * 11.5, 70, 0, 4.8],
            [shX, 70, 0, 4.5],
            [shX + s * 1.5, 61, 1, 3.8],
            [shX + s * 2, 50.5, 1.5, 3.5],
          ],
          (x, y, z) => shadeGoatFur(x, y, z, 0.1)
        );
      }
    );

    const elX = shX + s * 2;
    partMat(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elX, 52, 1.5],
      [elX - 6, 30, -5],
      [elX + 6, 57, 10],
      ({ point, rod }) => {
        rod(
          [
            [elX, 55, 1.5, 3.6],
            [elX, 52, 1.5, 3.5],
            [elX + s * 1, 43, 3.5, 3.4],
            [elX + s * 1, 35, 5.5, 3.2],
          ],
          (x, y, z) => {
            if (y >= 38 && y <= 46) return paintLeatherDark(x, y, z);
            return shadeGoatFur(x, y, z, -0.1);
          }
        );
        // Forged bronze shaman bracer cuff & glowing jade stud
        fillBox(point, elX + s * 3, 40, 3, elX + s * 4, 44, 5, (x, y, z) => {
          if (y === 42 && z === 4) return PAL.hexJadeGlow;
          return paintBronzeBell(x, y, z);
        });
        // Agile clawed goatman hand ready for separable hand.L / hand.R weapons/staves
        fillSphere(point, elX + s * 1, 33.5, 6.0, 3.2, (x, y, z) => paintFurDark(x, y, z));
      }
    );
  }

  // 13..18. REVERSE-ANGLED DIGITIGRADE LEGS WITH IRON-SHOD HOOF GREAVES STRICTLY FLUSH AT Y = 0 (L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 8;

    // Furred muscular caprine thigh angling forward into knee (socket-plugged into pelvis)
    partMat(`leg_${side}_upper`, 'pelvis', [hipX, 38, 0], [hipX - 6, 18, -8], [hipX + 6, 46, 9], ({ rod }) => {
      rod(
        [
          [hipX, 42.5, 0, 5.2],
          [hipX, 38, 0, 5.0],
          [hipX, 30, 2.5, 4.4],
          [hipX, 20.5, 1, 3.7],
        ],
        (x, y, z) => shadeGoatFur(x, y, z, 0)
      );
    });

    // Armored lower shin in riveted iron greaves (`metallic_forged`) aligned to forward knee pivot
    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 22, 1], [hipX - 6, 3, -8], [hipX + 6, 27, 7], ({ point, rod }) => {
      rod(
        [
          [hipX, 25, 1, 3.7],
          [hipX, 22, 1, 3.6],
          [hipX, 13, -1, 3.2],
          [hipX, 4, 1, 3.2],
        ],
        (x, y, z) => (y >= 7 && y <= 18 ? paintIronGreave(x, y, z) : paintFurDark(x, y, z))
      );
      // Forged iron greave front ridge & bronze rivets
      fillBox(point, hipX - 2, 8, 1, hipX + 2, 18, 3, (x, y, z) => {
        if (Math.abs(x - hipX) === 2 && y % 4 === 0) return [paintBronzeBell(x, y, z), 'metallic_forged'];
        return [paintIronBright(x, y, z), 'metallic_forged'];
      });
    });

    // Iron-shod cloven goat hooves strictly flush at y = 0..2 (survives LOD1 step=2)
    partMat(`leg_${side}_foot`, `leg_${side}_lower`, [hipX, 5, 1], [hipX - 5, 0, -4], [hipX + 5, 10, 8], ({ point, rod }) => {
      rod(
        [
          [hipX, 7.5, 1, 3.1],
          [hipX, 5, 1, 3.1],
          [hipX, 3.0, 2.0, 3.1],
        ],
        (x, y, z) => paintFurDark(x, y, z)
      );
      // Solid iron-shod cloven hoof strictly flush at y = 0..2
      fillBox(point, hipX - 3, 0, -2, hipX + 3, 2, 6, (x, y, z) => {
        if (Math.abs(x - hipX) === 3 && (z === -2 || z === 6)) return null;
        if (x === hipX && z >= 5 && y === 0) return null; // cloven front cleft
        if (y === 0) return PAL.hoofIron;
        return PAL.hoofDark;
      });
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
  return buildGoatmanEliteRig(ASSET_ID, ctx);
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildGoatmanEliteRig(ASSET_ID, id);
  }
  return buildGoatmanEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.46, y: 0, z: -0.34 }),
  max: Object.freeze({ x: 0.46, y: 2.04, z: 0.44 }),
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
  name: '羊头人荒野角领萨满',
  nameEn: 'Goatman Wilds Hornlord Shaman',
  lore: '山脊古林废墟间统率羊头人部落的荒野角领与萨满，头生宏大双层螺旋盘角，身披兽骨肩甲与图腾披风，腰悬发光巫咒翠石与铜铃串，反曲铁蹄护胫踏岩如飞。',
  tags: ['creature', 'fauna', 'goatman', 'elite', 'biped', 'shaman', 'hornlord'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 7,
    maxHp: 82,
    ac: 15,
    speed: 10.2,
    abilities: { STR: 15, DEX: 16, CON: 15, INT: 13, WIS: 17, CHA: 14 },
    actions: ['attack_charge', 'attack_stomp', 'roar'],
    xpReward: 430,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildGoatmanEliteRig(ASSET_ID, {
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
  name: '羊头人荒野角领萨满',
  nameEn: 'Goatman Wilds Hornlord Shaman',
  lore: '山脊古林废墟间统率羊头人部落的荒野角领与萨满，头生宏大双层螺旋盘角，身披兽骨肩甲与图腾披风，腰悬发光巫咒翠石与铜铃串，反曲铁蹄护胫踏岩如飞。',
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
  tags: Object.freeze(['creature', 'fauna', 'goatman', 'elite', 'biped', 'hills', 'highland', 'deep_forest', 'ruin']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'goatman',
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'roar']),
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
