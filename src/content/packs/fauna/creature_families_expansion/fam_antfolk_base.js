/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_antfolk_base.js
 * Session 5 Phase 4 (Wave P4F02 / Seat neon03) standalone Creature V3.2 module:
 * `cfam_antfolk_base` (pack_fauna_creature_families_expansion).
 *
 * Sculpted Antfolk Burrower / Soldier (`蚂人掘工` / `Antfolk Burrower`):
 * - Eusocial subterranean arthropod biped (`cavern` / `desert` / `canyon` / `mine`)
 *   clad in segmented reddish-chestnut and dark charcoal-brown chitin plates
 *   with warm ochre intersegmental joints.
 * - Distinct insectoid thorax, narrow waist petiole, banded 2-segment rear
 *   gaster (`abdomen_0`, `abdomen_1`), faceted amber compound eyes, long elbowed
 *   antennae (`antenna_L`, `antenna_R`), and directly voxel-sculpted serrated
 *   pincer mandibles (`mandible_L`, `mandible_R`).
 * - Segmented arthropod digging arms and bipedal tarsal legs grounded flush at
 *   y = 0 across both LOD0 and LOD1, strictly mirrored `L = -X, R = +X`, wired
 *   with `JointConstraints` (`jointLimits`) and `MOTION_FIT` (`preset: 'humanoid'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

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
        -0.136,
        0.017,
        0.017
      ],
      "max": [
        -0.085,
        0.119,
        0.119
      ]
    },
    "center": [
      -0.1105,
      0.068,
      0.068
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.017,
    "pupilShape": "Compound",
    "irisHex": "#d48b28",
    "eyelidHex": "#2a1814",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.102,
        0.017,
        0.017
      ],
      "max": [
        0.153,
        0.119,
        0.119
      ]
    },
    "center": [
      0.1275,
      0.068,
      0.068
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.017,
    "pupilShape": "Compound",
    "irisHex": "#d48b28",
    "eyelidHex": "#2a1814",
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


export const ASSET_ID = 'cfam_antfolk_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.017;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'soldier_mandibles']);
const COATS = Object.freeze([null, 'sand_chitin']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'antfolk',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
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
  idle: 'forage',
  strideHz: 1.62,
  sway: 0.048,
  lateral: 0.026,
  counter: 0.085,
  tailLag: 0.34,
  crestLag: 0.24,
  breathHz: 0.56,
  breath: 0.010,
  curiosity: 0.32,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.36,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['groom', 'doze', 'flee_panic']),
  eyeProfile: Object.freeze({ pupilShape: 'Compound', nocturnalDilate: 0.25, nightGlow: 0.0, moodTint: 'amber' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -5.0 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -1.0 * VOXEL_SIZE, 13.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -13.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -13.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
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

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'antfolk',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'soldier_mandibles', regional: null }),
    Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'sand_chitin' }),
    Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'soldier_mandibles', regional: 'sand_chitin' }),
  ]),
});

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
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Reddish-chestnut and dark-brown chitin antfolk burrower with segmented thorax, banded rear gaster, elbowed antennae, and serrated mandibles.',
    }),
    Object.freeze({
      key: 'common_soldier_mandibles_plain',
      look: Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'soldier_mandibles', regional: null }),
      structuralSummary: 'Broadened heavy soldier-caste serrated pincer mandibles and thickened cephalic shield over the base chitin frame.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Thickened pronotum ridge carapace, riveted leather mine-belt, and scarred veteran dorsal chitin.',
    }),
    Object.freeze({
      key: 'veteran_soldier_mandibles_plain',
      look: Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'soldier_mandibles', regional: null }),
      structuralSummary: 'Heavy soldier pincer mandibles paired with reinforced veteran pronotum carapace and mine-belt.',
    }),
    Object.freeze({
      key: 'common_base_sand_chitin',
      look: Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'base', regional: 'sand_chitin' }),
      structuralSummary: 'Desert canyon ochre-russet sand-chitin carapace variant on the base antfolk burrower silhouette.',
    }),
    Object.freeze({
      key: 'common_soldier_mandibles_sand_chitin',
      look: Object.freeze({ familyId: 'antfolk', rank: 'common', specialty: null, form: 'soldier_mandibles', regional: 'sand_chitin' }),
      structuralSummary: 'Desert sand-chitin carapace paired with heavy soldier-caste serrated mandibles.',
    }),
    Object.freeze({
      key: 'veteran_base_sand_chitin',
      look: Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'sand_chitin' }),
      structuralSummary: 'Desert veteran antfolk with sand-chitin pronotum plates and reinforced belt.',
    }),
    Object.freeze({
      key: 'veteran_soldier_mandibles_sand_chitin',
      look: Object.freeze({ familyId: 'antfolk', rank: 'veteran', specialty: null, form: 'soldier_mandibles', regional: 'sand_chitin' }),
      structuralSummary: 'Full desert canyon soldier-veteran silhouette with sand-chitin ridge plates and oversized serrated mandibles.',
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 8,
  tip: 19,
  lipY: 75,
  throat: 0x261210,
  palate: 0x5c241b,
  tongue: 0x993e2e,
  gum: 0x421a14,
  teeth: 0x21120e,
  baleen: false,
});

const ANTFOLK_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true),
  torso: jointLimits('torso', false, { rx: [-0.14, 0.16], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck', false, { rx: [-0.38, 0.44], ry: [-0.46, 0.46], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.48, 0.48], rz: [-0.26, 0.26] }),
  mandible_L: jointLimits('jaw', false, { rx: [-0.12, 0.12], ry: [-0.42, 0.26], rz: [-0.10, 0.10] }),
  mandible_R: jointLimits('jaw', false, { rx: [-0.12, 0.12], ry: [-0.26, 0.42], rz: [-0.10, 0.10] }),
  antenna_L: jointLimits('ear', false, { rx: [-0.36, 0.36], ry: [-0.30, 0.30], rz: [-0.30, 0.20] }),
  antenna_R: jointLimits('ear', false, { rx: [-0.36, 0.36], ry: [-0.30, 0.30], rz: [-0.20, 0.30] }),
  abdomen_0: jointLimits('tail', false, { rx: [-0.28, 0.32], ry: [-0.34, 0.34], rz: [-0.20, 0.20] }),
  abdomen_1: jointLimits('tail', false, { rx: [-0.26, 0.30], ry: [-0.36, 0.36], rz: [-0.20, 0.20] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-0.95, 0.78], ry: [-0.38, 0.38], rz: [-0.55, 0.24] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-0.95, 0.78], ry: [-0.38, 0.38], rz: [-0.24, 0.55] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-0.95, 0.14], ry: [-0.20, 0.20], rz: [-0.14, 0.14] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-0.95, 0.14], ry: [-0.20, 0.20], rz: [-0.14, 0.14] }),
  leg_L_upper: jointLimits('hip', false, { rx: [-0.80, 0.78], ry: [-0.22, 0.22], rz: [-0.24, 0.18] }),
  leg_R_upper: jointLimits('hip', false, { rx: [-0.80, 0.78], ry: [-0.22, 0.22], rz: [-0.18, 0.24] }),
  leg_L_lower: jointLimits('knee', false, { rx: [0, 1.00], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_R_lower: jointLimits('knee', false, { rx: [0, 1.00], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_L_foot: jointLimits('ankle', false, { rx: [-0.44, 0.44], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_R_foot: jointLimits('ankle', false, { rx: [-0.44, 0.44], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

// Paint shaders (ALWAYS evaluated via fn(x, y, z) to return pure non-zero hex integers)
const chitinRed = paint('scale', 0x7a2d1a);
const chitinBright = paint('scale', 0x993e22);
const chitinDark = paint('ashlar', 0x2d1812);
const chitinBlack = paint('ashlar', 0x1e110d);
const chitinSand = paint('scale', 0x9b5a2e);
const jointOchre = paint('plaster', 0xb87e3e);
const mandibleBone = paint('ashlar', 0x261511);
const mandibleTooth = paint('plaster', 0xd6c3a1);
const beltLeather = paint('timber', 0x452d1c);
const bronzePin = paint('metal', 0xc28f3e);

const PAL = Object.freeze({
  amberEye: 0xf59e0b,
  amberBright: 0xfcd34d,
  amberFacet: 0xb45309,
  eyeGlint: 0xffffff,
  mouthInner: 0x3b1713,
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'antfolk',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'soldier_mandibles' ? 'soldier_mandibles' : 'base',
    regional: rawLook.regional === 'sand_chitin' ? 'sand_chitin' : null,
  };
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, colFn, matKey) {
  const ix0 = Math.round(Math.min(x0, x1));
  const ix1 = Math.round(Math.max(x0, x1));
  const iy0 = Math.round(Math.min(y0, y1));
  const iy1 = Math.round(Math.max(y0, y1));
  const iz0 = Math.round(Math.min(z0, z1));
  const iz1 = Math.round(Math.max(z0, z1));
  for (let x = ix0; x <= ix1; x++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        const col = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        if (col) {
          if (matKey !== undefined) draw.point(x, y, z, col, matKey);
          else draw.point(x, y, z, col);
        }
      }
    }
  }
}

export function buildAntfolkBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isSoldier = look.form === 'soldier_mandibles';
  const isSand = look.regional === 'sand_chitin';

  const primaryChitin = isSand ? chitinSand : chitinRed;
  const carapaceShade = (x, y, z) => {
    const segBand = Math.abs(Math.round(y)) % 6 === 0;
    if (segBand) return jointOchre(x, y, z);
    if (z <= -5 || Math.abs(x) >= 9) return chitinDark(x, y, z);
    return ((x + y + z) & 3) === 0 ? chitinBright(x, y, z) : primaryChitin(x, y, z);
  };

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: ORAL_META,
    limits: ANTFOLK_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'attack_bite' || clip === 'attack') {
        const snap = 0.28 * Math.sin(t * 9.0);
        if (n.name === 'mandible_L') n.rotation.y = snap;
        else if (n.name === 'mandible_R') n.rotation.y = -snap;
      } else if (clip === 'roar') {
        if (n.name === 'mandible_L') n.rotation.y = -0.34;
        else if (n.name === 'mandible_R') n.rotation.y = 0.34;
        else if (n.name === 'antenna_L' || n.name === 'antenna_R') {
          n.rotation.x = -0.26 + 0.10 * Math.sin(t * 7.5);
        }
      } else if (n.name === 'antenna_L' || n.name === 'antenna_R') {
        const phase = n.name === 'antenna_L' ? 0 : 1.4;
        n.rotation.x = 0.14 * Math.sin(t * 3.8 + phase);
        n.rotation.y = 0.12 * Math.cos(t * 2.9 + phase);
      } else if (clip === 'attack_claw_l' && (n.name === 'arm_L_upper' || n.name === 'arm_L_lower')) {
        n.rotation.x -= 0.68 * Math.abs(Math.sin(t * 5.6));
      } else if (clip === 'attack_claw_r' && (n.name === 'arm_R_upper' || n.name === 'arm_R_lower')) {
        n.rotation.x -= 0.68 * Math.abs(Math.sin(t * 5.6));
      }
    },
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return kernel.bone(name, parent, pivot);
      return kernel.bone(name, parent, pivot, dims, anchor, (g) => {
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
      const rod = (nodes, color, matKey = defaultMat) =>
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, matKey: safeMat(matKey), stepsPerSeg: 44 },
        );
      draw({ point, rod });
    });
  };

  // 1. PELVIS ([0, 42, 0]): Narrow insectoid waist petiole node & hip chitin ring
  part('pelvis', 'root', [0, 42, 0], [-12, 35, -10], [12, 50, 10], (draw) => {
    draw.rod(
      [
        [0, 38, 0, 7.6],
        [0, 43, 0, 8.0],
        [0, 48, 0, 6.2],
      ],
      (x, y, z) => (y >= 46 ? jointOchre(x, y, z) : chitinDark(x, y, z)),
    );
    // Lateral hip socket bosses tucked inside pelvis rim to avoid coplanar z-fighting with leg_upper
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.5, 41.0, -0.5, 3.2],
          [s * 6.8, 40.5, -0.5, 2.9],
        ],
        (x, y, z) => chitinDark(x, y, z),
      );
    }
    // Worker leather utility belt & bronze pin
    fillBox(draw, -9, 43, -7, 9, 45, 7, (x, y, z) => {
      if (Math.abs(x) < 7 && Math.abs(z) < 6) return null;
      return (z >= 6 && Math.abs(x) <= 1) ? bronzePin(x, y, z) : beltLeather(x, y, z);
    });
  });

  // 2. BANDED 2-SEGMENT ANT GASTER / ABDOMEN (`abdomen_0`, `abdomen_1`)
  part('abdomen_0', 'pelvis', [0, 41, -7], [-11, 30, -23], [11, 51, -5], (draw) => {
    draw.rod(
      [
        [0, 41.5, -7.0, 4.4],
        [0, 40.5, -13.0, 8.2],
        [0, 39.0, -19.5, 9.2],
      ],
      (x, y, z) => {
        const band = Math.abs(Math.round(z)) % 4 === 0;
        return band ? jointOchre(x, y, z) : (y >= 42 ? chitinBlack(x, y, z) : primaryChitin(x, y, z));
      },
    );
  });

  part('abdomen_1', 'abdomen_0', [0, 39.0, -19.5], [-10, 28, -34], [10, 48, -17], (draw) => {
    draw.rod(
      [
        [0, 39.0, -19.5, 8.8],
        [0, 37.0, -26.0, 7.0],
        [0, 35.0, -31.5, 3.6],
      ],
      (x, y, z) => {
        const band = Math.abs(Math.round(z)) % 4 === 0;
        return band ? jointOchre(x, y, z) : (z <= -29 ? chitinBlack(x, y, z) : chitinDark(x, y, z));
      },
    );
  });

  // 3. TORSO ([0, 49, 0]): Segmented insectoid thorax & armored pronotum collar
  part('torso', 'pelvis', [0, 49, 0], [-15, 46, -12], [15, 75, 11], (draw) => {
    draw.rod(
      [
        [0, 49, 0, 6.2],
        [0, 57, 0.5, 9.6],
        [0, 65, 1.0, 11.4],
        [0, 72, 1.5, 7.6],
      ],
      carapaceShade,
    );

    // Chitinous segmented breastplates & pronotum shoulder shields raised clear of arm_upper plugs
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 8.5, 67.5, -0.5, 4.4],
          [s * 12.0, 68.5, -0.5, 4.1],
        ],
        (x, y, z) => (isVeteran && y >= 68 ? bronzePin(x, y, z) : chitinDark(x, y, z)),
      );
    }

    // Dorsal segmented thorax carapace ridge & veteran horned pronotum collar
    for (let y = 53; y <= 71; y += 5) {
      fillBox(draw, -3, y, -10, 3, y + 2, -8, chitinBlack);
    }
    if (isVeteran) {
      for (const s of [-1, 1]) {
        draw.rod([[s * 11, 69, -1, 1.8], [s * 14, 74, -4, 1.1]], bronzePin);
      }
      fillBox(draw, -4, 71, -11, 4, 74, -9, bronzePin);
    }
  });

  // 4. NECK_0 ([0, 72, 2]): Articulated chitin neck stalk
  part('neck_0', 'torso', [0, 72, 2], [-6, 69, -4], [6, 80, 9], (draw) => {
    draw.rod(
      [
        [0, 71, 1.5, 4.4],
        [0, 76, 3.0, 3.8],
      ],
      (x, y, z) => ((Math.round(y) & 1) === 0 ? jointOchre(x, y, z) : chitinDark(x, y, z)),
    );
  });

  // 5. HEAD ([0, 78, 4]): Triangular glossy ant head, faceted amber compound eyes & oral recess
  partMat('head', 'neck_0', [0, 78, 4], [-11, 71, -4], [11, 90, 15], (draw) => {
    draw.rod(
      [
        [0, 81, 2.0, 7.6],
        [0, 79, 6.5, 6.8],
        [0, 76, 11.5, 4.6],
      ],
      (x, y, z) => (y >= 84 && isSoldier ? chitinBlack(x, y, z) : primaryChitin(x, y, z)),
    );

    // Dark oral recess between mandible roots
    fillBox(draw, -3, 73, 12, 3, 76, 14, PAL.mouthInner);

    // Large faceted amber-gold compound eyes with eyelid_skin orbital rims & eye_cornea facets
    for (const s of [-1, 1]) {
      const ex = s * 7;
      // Orbital rim / eyelid collar around compound eye ('eyelid_skin')
      for (let y = 78; y <= 85; y++) {
        for (let z = 4; z <= 11; z++) {
          const isRim = y === 78 || y === 85 || z === 4 || z === 11;
          if (isRim) {
            draw.point(ex, y, z, chitinDark(ex, y, z), 'eyelid_skin');
          }
        }
      }
      // Faceted amber compound eye cornea ('eye_cornea')
      fillBox(draw, ex - 1, 79, 5, ex + 1, 84, 10, (x, y, z) => {
        if (y === 83 && z === 8) return PAL.eyeGlint;
        return ((y + z) & 1) === 0 ? PAL.amberEye : (y >= 82 ? PAL.amberBright : PAL.amberFacet);
      }, 'eye_cornea');
    }

    // Glossy cephalic crest ridge on crown
    fillBox(draw, -2, 86, 1, 2, 88, 6, chitinBlack);
  });

  // 6. DIRECTLY VOXEL-SCULPTED SERRATED PINCER MANDIBLES (`mandible_L`, `mandible_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const mx = s * 3.5;
    const spread = isSoldier ? 7.0 : 5.5;
    const tipZ = isSoldier ? 22 : 20;
    part(`mandible_${side}`, 'head', [mx, 75, 12], [s < 0 ? -9 : 0, 72, 11], [s < 0 ? 0 : 9, 78, 24], (draw) => {
      // Heavy curved outer chitin pincer blade
      draw.rod(
        [
          [mx, 75.0, 12.0, isSoldier ? 2.1 : 1.7],
          [s * spread, 74.6, 16.0, isSoldier ? 1.8 : 1.4],
          [s * (spread - 1.5), 74.4, tipZ - 1.5, 1.2],
          [s * 1.4, 74.4, tipZ, 0.9],
        ],
        (x, y, z) => (z >= tipZ - 2 ? chitinBlack(x, y, z) : mandibleBone(x, y, z)),
      );
      // Serrated inner chitin saw-teeth facing midline
      for (const tz of [14, 16, 18]) {
        const tx = Math.round(s * (spread - 2.2));
        draw.point(tx, 75, tz, mandibleTooth(tx, 75, tz));
        draw.point(tx - s, 75, tz, mandibleTooth(tx - s, 75, tz));
      }
    });
  }

  // 7. LONG ELBOWED SEGMENTED ANTENNAE (`antenna_L`, `antenna_R`, mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`antenna_${side}`, 'head', [s * 2.5, 84, 10], [s < 0 ? -15 : 1, 82, 8], [s < 0 ? -1 : 15, 102, 23], (draw) => {
      draw.rod(
        [
          [s * 2.5, 84.5, 10.0, 1.1],
          [s * 7.5, 92.5, 11.5, 0.9],
          [s * 11.5, 97.5, 15.0, 0.8],
          [s * 12.5, 94.0, 20.5, 0.7],
        ],
        (x, y, z) => (Math.round(z) % 3 === 0 ? jointOchre(x, y, z) : chitinDark(x, y, z)),
      );
    });
  }

  // 8. SEGMENTED ARTHROPOD DIGGING ARMS (`arm_L_*`, `arm_R_*`, strictly mirrored L = -X, R = +X)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx = s * 13.0;
    const elbowX = s * 15.5;
    const plugX = s * 9.5;
    const armXLo = Math.floor(Math.min(plugX, sx, elbowX)) - 4;
    const armXHi = Math.ceil(Math.max(plugX, sx, elbowX)) + 4;

    part(`arm_${side}_upper`, 'torso', [sx, 66, 0.5], [armXLo, 46, -5], [armXHi, 72, 6], (draw) => {
      draw.rod(
        [
          [plugX, 65.5, 0.5, 2.7],
          [sx, 65.5, 0.5, 3.4],
          [elbowX, 58.0, 0.0, 2.8],
          [elbowX, 49.0, 0.5, 2.6],
        ],
        (x, y, z) => (y <= 53 ? jointOchre(x, y, z) : primaryChitin(x, y, z)),
      );
    });

    part(`arm_${side}_lower`, `arm_${side}_upper`, [elbowX, 50.5, 0.5], [Math.floor(elbowX) - 5, 33, -4], [Math.ceil(elbowX) + 5, 56, 9], (draw) => {
      draw.rod(
        [
          [elbowX, 53.0, 0.5, 2.6],
          [elbowX, 50.5, 0.5, 2.6],
          [elbowX, 43.0, 2.5, 2.3],
          [elbowX, 37.0, 4.5, 2.0],
        ],
        (x, y, z) => (Math.round(y) % 4 === 0 ? chitinBlack(x, y, z) : chitinDark(x, y, z)),
      );
      // 2-prong grasping arthropod digging claws at wrist
      const hx = Math.round(elbowX);
      fillBox(draw, hx - 1, 34, 4, hx + 1, 37, 6, chitinBlack);
      draw.point(hx - 1, 33, 7, mandibleTooth(hx - 1, 33, 7));
      draw.point(hx + 1, 33, 7, mandibleTooth(hx + 1, 33, 7));
    });
  }

  // 9. SEGMENTED ARTHROPOD BIPED LEGS WITH TARSAL FEET FLUSH AT y = 0 (`L = -X, R = +X`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 7.2;
    const kneeX = s * 9.0;
    const hipPlugX = s * 4.5;
    const legXLo = Math.floor(Math.min(hipPlugX, hx, kneeX)) - 5;
    const legXHi = Math.ceil(Math.max(hipPlugX, hx, kneeX)) + 5;

    part(`leg_${side}_upper`, 'pelvis', [hx, 40, 0], [legXLo, 18, -6], [legXHi, 46, 8], (draw) => {
      draw.rod(
        [
          [hipPlugX, 41.5, 0.5, 3.0],
          [hx, 40.0, 0.5, 4.0],
          [kneeX, 31.0, 2.0, 3.3],
          [kneeX, 20.5, 3.0, 2.8],
        ],
        (x, y, z) => (y <= 24 ? jointOchre(x, y, z) : primaryChitin(x, y, z)),
      );
    });

    part(`leg_${side}_lower`, `leg_${side}_upper`, [kneeX, 22.0, 3.0], [Math.floor(Math.min(hx, kneeX)) - 5, 2, -6], [Math.ceil(Math.max(hx, kneeX)) + 5, 27, 7], (draw) => {
      draw.rod(
        [
          [kneeX, 24.5, 3.0, 2.7],
          [kneeX, 22.0, 3.0, 2.7],
          [kneeX, 13.5, -2.5, 2.2],
          [hx, 5.0, 0.0, 2.3],
          [hx, 3.0, 0.0, 2.2],
        ],
        (x, y, z) => (Math.round(y) % 4 === 0 ? jointOchre(x, y, z) : chitinDark(x, y, z)),
      );
    });

    // Splayed 3-prong arthropod tarsal foot resting solidly flat at y = 0 (2-vox thick sole + deep ankle socket plug)
    part(`leg_${side}_foot`, `leg_${side}_lower`, [hx, 5.0, 0.0], [Math.floor(hx) - 5, 0, -5], [Math.ceil(hx) + 5, 9, 10], (draw) => {
      const fx = Math.round(hx);
      fillBox(draw, fx - 2, 2, -2, fx + 2, 7, 3, chitinDark);
      fillBox(draw, fx - 2, 0, -2, fx + 2, 1, 4, chitinBlack);
      for (const dx of [-3, 0, 3]) {
        fillBox(draw, fx + dx, 0, 4, fx + dx, 1, 7, chitinBlack);
        draw.point(fx + dx, 0, 8, mandibleTooth(fx + dx, 0, 8));
      }
      fillBox(draw, fx - 1, 0, -4, fx + 1, 1, -2, chitinBlack);
    });
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  const isCtx = id && typeof id === 'object';
  const resolvedId = isCtx ? ASSET_ID : (id || ASSET_ID);
  const resolvedCtx = isCtx ? id : ctx;
  const handle = buildAntfolkBaseRig(resolvedId, resolvedCtx);
  if (resolvedCtx.scope && typeof resolvedCtx.scope.onDispose === 'function' && !resolvedCtx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = resolvedCtx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.34, y: 0, z: -0.578 }),
  max: Object.freeze({ x: 0.34, y: 1.717, z: 0.408 }),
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

function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

const SOCKETS = Object.freeze([
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.255, 0.085),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.255, 0.085),
  makeSocket('back.high', 'torso', 0.0, 0.306, -0.187),
  makeSocket('head', 'head', 0.0, 0.187, 0.0),
]);

const ANTFOLK_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '蚂人掘工',
  nameEn: 'Antfolk Burrower',
  lore: '栖居于地窟、荒漠峡谷与深层矿道中的真社会性穴居族群，身覆红褐与黑褐几丁质硬甲，具备分节胸腹、长弯曲触角、锯齿大颚与琥珀复眼，步态敏捷耐劳。',
  tags: ['fauna', 'creature', 'creature_family', 'antfolk', 'biped', 'cavern', 'desert', 'canyon', 'mine'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 4,
    maxHp: 44,
    ac: 15,
    speed: 9.0,
    abilities: { STR: 15, DEX: 13, CON: 14, INT: 8, WIS: 11, CHA: 7 },
    actions: ['serrated_mandible_snap', 'chitin_claw_rend', 'burrow_rush'],
    xpReward: 190,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildAntfolkBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      return rigHandle.animate(elapsed, animState);
    }
    return null;
  },
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.136, 0, 0]),
      max: Object.freeze([-0.085, 0.136, 0.136]),
    }),
    center: Object.freeze([-0.1105, 0.068, 0.068]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'Round',
    irisHex: 0xd48b28,
    eyelidHex: 0x2a1814,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.102, 0, 0]),
      max: Object.freeze([0.153, 0.136, 0.136]),
    }),
    center: Object.freeze([0.1275, 0.068, 0.068]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'Round',
    irisHex: 0xd48b28,
    eyelidHex: 0x2a1814,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '蚂人掘工',
  nameEn: 'Antfolk Burrower',
  lore: '栖居于地窟、荒漠峡谷与深层矿道中的真社会性穴居族群，身覆红褐与黑褐几丁质硬甲，具备分节胸腹、长弯曲触角、锯齿大颚与琥珀复眼，步态敏捷耐劳。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'antfolk',
    'biped',
    'cavern',
    'desert',
    'canyon',
    'mine',
  ]),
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
    maxPrimitives: 180,
    declaredPrimitives: 20,
    maxVertices: 80000,
    declaredVertices: 42000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([]),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 32,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'antfolk',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 44,
    ac: 15,
    speed: 9.0,
    abilities: Object.freeze({ STR: 15, DEX: 13, CON: 14, INT: 8, WIS: 11, CHA: 7 }),
    actions: Object.freeze(['serrated_mandible_snap', 'chitin_claw_rend', 'burrow_rush']),
    xpReward: 190,
  }),
  polymorphicInstance: ANTFOLK_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
