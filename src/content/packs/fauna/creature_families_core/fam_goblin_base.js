/**
 * @file src/content/packs/fauna/creature_families_core/fam_goblin_base.js
 * Session 5 Priority 1 Creature Family Modeling - Seat 1 (Goblin Base & Veteran).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the goblin camp
 * scavenger family (`goblin` / `goblin_scavenger`), covering 8 structural looks:
 * ranks `['common', 'veteran']` x forms `['base', 'short_ear']` x regional `[null, 'dust_coat']`.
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
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "goblin",
  archetype: "agile_biped",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#485a32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#f0b838",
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
        -0.084,
        0.126,
        0.126
      ],
      "max": [
        -0.028,
        0.154,
        0.154
      ]
    },
    "center": [
      -0.056,
      0.14,
      0.14
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.014,
    "pupilShape": "Round",
    "irisHex": "#d99b26",
    "eyelidHex": "#4b5c2b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d99b26",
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
        0.126,
        0.126
      ],
      "max": [
        0.098,
        0.154,
        0.154
      ]
    },
    "center": [
      0.07,
      0.14,
      0.14
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.014,
    "pupilShape": "Round",
    "irisHex": "#d99b26",
    "eyelidHex": "#4b5c2b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d99b26",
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


const VOXEL_SIZE_METERS = 0.014;

/* ==========================================================================
 * DIRECTIONAL MICRO-VOXEL SURFACE PALETTES & ORAL TISSUE CONSTANTS
 * ========================================================================== */

const goblinMossSkin = paint('scale', 0x5c7a3b);
const goblinShadowSkin = paint('scale', 0x3f5628);
const goblinBellySkin = paint('plaster', 0x869e5a);
const goblinWartSkin = paint('ashlar', 0x4b6330);
const goblinCartilage = paint('silk', 0x7b804e);
const goblinScarTint = paint('plaster', 0xa17064);

const scavengerHide = paint('fur', 0x6c4c32);
const darkLeather = paint('timber', 0x432e1e);
const weatheredWood = paint('timber', 0x5f4027);
const raggedBurlap = paint('thatch', 0x8b7a5e);
const ruinAshMantle = paint('plaster', 0x76736c);
const ruinSootLining = paint('silk', 0x4b4844);

const scrapIron = paint('metal', 0x565f68);
const rustIron = paint('metal', 0x7e4829);
const tarnishedBrass = paint('metal', 0xc9963e);
const agedBone = paint('plaster', 0xe0d7c2);

const THROAT_HEX = 0x351d29;
const PALATE_HEX = 0x8a3647;
const GUM_HEX = 0x5e2230;
const TONGUE_HEX = 0xd85f6e;
const TEETH_HEX = 0xf1dfb2;
const EYE_SCLERA_HEX = 0xe8b931;
const EYE_PUPIL_HEX = 0x1d1714;

const ORAL_META = Object.freeze({
  back: 7,
  tip: 17,
  lipY: 66,
  throat: THROAT_HEX,
  palate: PALATE_HEX,
  tongue: TONGUE_HEX,
  gum: GUM_HEX,
  teeth: TEETH_HEX,
  baleen: false,
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'goblin',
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

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.38,
  moodTint: Object.freeze([0.95, 0.68, 0.14]),
});

export const intelligenceTier = 'Medium';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'tantrum',
  'flee_panic',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

const GOBLIN_BASE_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.28, 0.32], ry: [-0.34, 0.34], rz: [-1.58, 1.58] }),
  torso: jointLimits('torso', false, { rx: [-0.32, 0.36], ry: [-0.38, 0.38], rz: [-0.26, 0.26] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.35, 0.38], ry: [-0.45, 0.45], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.42], ry: [-0.52, 0.52], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.58], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.26, 0.26] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.26, 0.26] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.35, 0.85], ry: [-0.42, 0.42], rz: [-0.48, 0.28] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.18, 0.16], ry: [-0.22, 0.22], rz: [-0.18, 0.18] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.35, 0.85], ry: [-0.42, 0.42], rz: [-0.28, 0.48] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.18, 0.16], ry: [-0.22, 0.22], rz: [-0.18, 0.18] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.88, 0.80], ry: [-0.20, 0.20], rz: [-0.18, 0.18] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.42, 0.42], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.88, 0.80], ry: [-0.20, 0.20], rz: [-0.18, 0.18] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.42, 0.42], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
});

// Foot pivots sit at [+/-7, 5, -1] vox; flat soles rest at y = 0 (-5 vox), mid-sole at z = +2.5 vox.
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_METERS, 2.5 * VOXEL_SIZE_METERS]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_METERS, 2.5 * VOXEL_SIZE_METERS]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 4 * VOXEL_SIZE_METERS, 17 * VOXEL_SIZE_METERS]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 0.14, -0.126]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -4 * VOXEL_SIZE_METERS, -2 * VOXEL_SIZE_METERS]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.084, 0.112, 0.126]),
      max: Object.freeze([-0.028, 0.182, 0.168]),
    }),
    center: Object.freeze([-0.056, 0.14, 0.14]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.014,
    pupilShape: 'Round',
    irisHex: 0xd99b26,
    eyelidHex: 0x4b5c2b,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.042, 0.112, 0.126]),
      max: Object.freeze([0.098, 0.182, 0.168]),
    }),
    center: Object.freeze([0.07, 0.14, 0.14]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.014,
    pupilShape: 'Round',
    irisHex: 0xd99b26,
    eyelidHex: 0x4b5c2b,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'forage',
  strideHz: 1.56,
  sway: 0.068,
  lateral: 0.018,
  counter: 0.11,
  crestLag: 0.28,
  breathHz: 0.58,
  breath: 0.006,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.17,
  recovery: 0.44,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'goblin',
  ranks: Object.freeze(['common', 'veteran']),
  forms: Object.freeze(['base', 'short_ear']),
  looks: Object.freeze([
    Object.freeze({ familyId: 'goblin', rank: 'common', specialty: null, form: 'base', regional: 'dust_coat' }),
    Object.freeze({ familyId: 'goblin', rank: 'common', specialty: null, form: 'short_ear', regional: 'dust_coat' }),
    Object.freeze({ familyId: 'goblin', rank: 'veteran', specialty: null, form: 'base', regional: 'dust_coat' }),
    Object.freeze({ familyId: 'goblin', rank: 'veteran', specialty: null, form: 'short_ear', regional: 'dust_coat' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'goblin',
  speciesId: 'goblin_scavenger',
  assetId: 'cfam_goblin_camp_scavenger',
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'goblin', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Long swept bat-like notched goblin pinnae (13 voxels lateral span per ear), light asymmetrical burlap-and-hide loin-wrap, chest strap, and left hip scavenger pouch.',
    }),
    Object.freeze({
      key: 'common_short_ear_plain',
      look: Object.freeze({ familyId: 'goblin', rank: 'common', specialty: null, form: 'short_ear', regional: null }),
      structuralSummary: 'Cropped blunt 5-voxel dock-eared pinnae with thickened cartilage rim and scarred V-notch, light scavenger loin-wrap and left hip pouch.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'goblin', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Long swept bat-like pinnae with brass helix stud, riveted leather-and-iron left shoulder pauldron ridge, scarred brow ridge with forehead skullcap band and brass nostril hoop, iron-splinted forearm bracers, thigh guards, and right-hip sentry bone-whistle.',
    }),
    Object.freeze({
      key: 'veteran_short_ear_plain',
      look: Object.freeze({ familyId: 'goblin', rank: 'veteran', specialty: null, form: 'short_ear', regional: null }),
      structuralSummary: 'Cropped scarred 5-voxel dock-ears combined with veteran riveted shoulder pauldron, forehead iron-boss band, brass nostril hoop, splinted forearm bracers, thigh guards, and belt sentry bone-whistle.',
    }),
    Object.freeze({
      key: 'common_base_dust_coat',
      look: Object.freeze({ familyId: 'goblin', rank: 'common', specialty: null, form: 'base', regional: 'dust_coat' }),
      structuralSummary: 'Long swept bat-like pinnae and common scavenger kit layered beneath a sculpted ruin-ash hooded mantle collar, shoulder capelet overhangs, and pleated tattered dorsal dust-cape.',
    }),
    Object.freeze({
      key: 'common_short_ear_dust_coat',
      look: Object.freeze({ familyId: 'goblin', rank: 'common', specialty: null, form: 'short_ear', regional: 'dust_coat' }),
      structuralSummary: 'Cropped scarred 5-voxel dock-ears and common scavenger kit layered with the multi-fold ruin-ash hooded mantle collar and tattered dorsal dust-cape.',
    }),
    Object.freeze({
      key: 'veteran_base_dust_coat',
      look: Object.freeze({ familyId: 'goblin', rank: 'veteran', specialty: null, form: 'base', regional: 'dust_coat' }),
      structuralSummary: 'Long swept bat-like pinnae, veteran riveted shoulder pauldron, brow scar, nostril hoop, splinted bracers, and belt bone-whistle integrated over the ruin-ash hooded mantle collar and pleated dorsal dust-cape.',
    }),
    Object.freeze({
      key: 'veteran_short_ear_dust_coat',
      look: Object.freeze({ familyId: 'goblin', rank: 'veteran', specialty: null, form: 'short_ear', regional: 'dust_coat' }),
      structuralSummary: 'Cropped scarred 5-voxel dock-ears, veteran riveted pauldron, brow scar, nostril hoop, splinted bracers, and belt bone-whistle integrated over the ruin-ash hooded mantle collar and tattered dorsal dust-cape.',
    }),
  ]),
  botwRoleVariants: Object.freeze([
    'veteran',
    'horn_lookout',
    'horn_blower',
    'fire_alchemist',
    'fire_bomber',
  ]),
});

/* ==========================================================================
 * BOUNDED BONE LATTICE SCULPTING HELPER
 * ========================================================================== */

const GOBLIN_BASE_SPECIALTY_SET = new Set([
  'horn_lookout',
  'horn_blower',
  'lookout',
  'fire_alchemist',
  'fire_bomber',
]);

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  const rawSpec = typeof rawLook.specialty === 'string' ? rawLook.specialty.trim().toLowerCase() : null;
  const specialty = rawSpec && GOBLIN_BASE_SPECIALTY_SET.has(rawSpec) ? rawSpec : null;
  return {
    familyId: rawLook.familyId ?? 'goblin',
    rank: rawLook.rank === 'veteran' || rawLook.rank === 'chief' || rawLook.rank === 'lord' ? 'veteran' : 'common',
    specialty,
    form: rawLook.form === 'short_ear' ? 'short_ear' : 'base',
    regional: rawLook.regional === 'dust_coat' ? 'dust_coat' : null,
  };
}

function makeBoneSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return function part(name, parent, pivot, lo, hi, drawFn, defaultMat = 'skin_living') {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const set = (x, y, z, col, matKey = defaultMat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        if (c != null) g.set(x - ox, y - oy, z - oz, c, matKey ?? defaultMat);
      };
      const box = (x0, y0, z0, x1, y1, z1, col, matKey = defaultMat) => {
        const ax0 = Math.min(x0, x1);
        const ax1 = Math.max(x0, x1);
        const ay0 = Math.min(y0, y1);
        const ay1 = Math.max(y0, y1);
        const az0 = Math.min(z0, z1);
        const az1 = Math.max(z0, z1);
        const mk = matKey ?? defaultMat;
        if (typeof col === 'function') {
          for (let y = ay0; y <= ay1; y += 1) {
            for (let z = az0; z <= az1; z += 1) {
              for (let x = ax0; x <= ax1; x += 1) {
                const c = col(x, y, z);
                if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
              }
            }
          }
        } else {
          g.box(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz, col, mk);
        }
      };
      const clear = (x0, y0, z0, x1, y1, z1) => {
        const ax0 = Math.min(x0, x1);
        const ax1 = Math.max(x0, x1);
        const ay0 = Math.min(y0, y1);
        const ay1 = Math.max(y0, y1);
        const az0 = Math.min(z0, z1);
        const az1 = Math.max(z0, z1);
        g.clearBox(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, matKey = defaultMat) => {
        const mk = matKey ?? defaultMat;
        if (typeof col === 'function') {
          const ix = Math.ceil(rx);
          const iy = Math.ceil(ry);
          const iz = Math.ceil(rz);
          for (let dy = -iy; dy <= iy; dy += 1) {
            for (let dz = -iz; dz <= iz; dz += 1) {
              for (let dx = -ix; dx <= ix; dx += 1) {
                const d = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
                if (d <= 1) {
                  const x = Math.round(cx + dx);
                  const y = Math.round(cy + dy);
                  const z = Math.round(cz + dz);
                  const c = col(x, y, z);
                  if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
                }
              }
            }
          }
        } else {
          g.ellipsoid(cx - ox, cy - oy, cz - oz, rx, ry, rz, col, mk);
        }
      };
      const spine = (nodes, col, stepsPerSeg = 36, matKey = defaultMat) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - ox, y: y - oy, z: z - oz, r })),
          {
            matKey: matKey ?? defaultMat,
            color: typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col,
            stepsPerSeg,
          }
        );
      };
      const line = (points, col, r = 0, matKey = defaultMat) => {
        const localPts = points.map(([x, y, z]) => [x - ox, y - oy, z - oz]);
        const localCol = typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col;
        strand(g, localPts, localCol, r, matKey ?? defaultMat);
      };

      drawFn({ g, set, box, clear, ellipsoid, spine, line });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

function skinShade(x, y, z) {
  if (z >= 4 && Math.abs(x) <= 5) return goblinBellySkin(x, y, z);
  if (z <= -4 || (y + Math.abs(x)) % 7 === 0) return goblinShadowSkin(x, y, z);
  return goblinMossSkin(x, y, z);
}

/* ==========================================================================
 * BIPED GOBLIN RIG BUILDER (18 NODES / 17 MESH BONES, LOD0 & LOD1)
 * ========================================================================== */

const BOTW_CAMP_CLIPS = new Set([
  'roast_food', 'warm_fire', 'doze_nod', 'blow_alarm_horn', 'point_taunt',
  'rock_toss', 'cower_rain', 'campfire_banter', 'celebrate_beat', 'grab_weapon',
]);
const _botwSmooth01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
const _botwRotXYZ = (vx, vy, vz, rx, ry, rz) => {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const y1 = vy * cx - vz * sx, z1 = vy * sx + vz * cx;
  const x2 = vx * cy + z1 * sy, z2 = -vx * sy + z1 * cy;
  return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
};
function _applyGoblinBaseBotwClip(joints, t, clip) {
  const key = String(clip || '').trim().toLowerCase();
  if (!BOTW_CAMP_CLIPS.has(key)) return false;
  const byName = Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
  if (!byName?.pelvis) return false;
  for (const j of Object.values(byName)) {
    if (!j?.pivotLocal) continue;
    j.position.x = j.pivotLocal.x; j.position.y = j.pivotLocal.y; j.position.z = j.pivotLocal.z;
    j.rotation.x = 0; j.rotation.y = 0; j.rotation.z = 0;
  }
  const set = (name, rx, ry, rz) => {
    const j = byName[name]; if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  const s = Math.sin(t * 2.2), c = Math.cos(t * 2.2), s2 = Math.sin(t * 4.4);
  let pRx = 0, legUp = -0.08, legLo = 0.16;
  if (key === 'roast_food') {
    pRx = 0.08; legUp = -0.26; legLo = 0.44;
    set('torso', 0.16 + 0.03 * s, 0.08 * c, 0.02 * s);
    set('neck_0', 0.12, 0.05 * c, 0);
    set('head', 0.18 + 0.04 * Math.sin(t * 3.1), 0.12 * c, 0);
    set('jaw', 0.14 * Math.max(0, Math.sin(t * 3.4)), 0, 0);
    set('arm_R_upper', -0.78 + 0.12 * s, 0.08, 0.14); set('arm_R_lower', -0.92 + 0.16 * c, 0, 0);
    set('arm_L_upper', -0.48 - 0.06 * s, 0, -0.14); set('arm_L_lower', -0.78, 0, 0);
  } else if (key === 'warm_fire') {
    pRx = 0.06; legUp = -0.28; legLo = 0.5;
    set('torso', 0.15, 0.05 * s, 0.045 * Math.sin(t * 6.5));
    set('neck_0', 0.08, 0, 0); set('head', 0.1, 0.08 * s, 0);
    set('arm_L_upper', -0.84 + 0.06 * s2, 0.1, -0.12); set('arm_L_lower', -0.68, 0, 0);
    set('arm_R_upper', -0.84 - 0.06 * s2, -0.1, 0.12); set('arm_R_lower', -0.68, 0, 0);
  } else if (key === 'doze_nod') {
    const u = ((t % 3.2) + 3.2) % 3.2 / 3.2;
    const snap = _botwSmooth01((u - 0.70) / 0.10) * (1 - _botwSmooth01((u - 0.88) / 0.12));
    const droop = (1 - snap) * (0.45 + 0.55 * Math.min(1, u / 0.70));
    pRx = 0.04 * droop; legUp = -0.14 * droop; legLo = 0.26 * droop;
    set('torso', 0.18 * droop - 0.12 * snap, 0, 0.05 * s * droop);
    set('neck_0', 0.24 * droop - 0.18 * snap, 0, 0);
    set('head', 0.34 * droop - 0.26 * snap, 0, 0.14 * droop);
    set('ear_L', 0, 0, -0.2 * droop + 0.22 * snap); set('ear_R', 0, 0, 0.2 * droop - 0.22 * snap);
    set('arm_L_upper', 0.14 * droop - 0.38 * snap, 0, -0.12); set('arm_R_upper', 0.14 * droop - 0.38 * snap, 0, 0.12);
    set('arm_L_lower', -0.32, 0, 0); set('arm_R_lower', -0.32, 0, 0);
  } else if (key === 'blow_alarm_horn') {
    const blast = _botwSmooth01(0.5 + 0.5 * Math.sin(t * 2.4));
    pRx = -0.05 * blast; legUp = -0.16; legLo = 0.3;
    set('torso', -0.18 * blast, 0.1 * blast, 0);
    set('neck_0', -0.16 * blast, 0, 0); set('head', -0.24 * blast, 0, 0);
    set('jaw', 0.36 * blast, 0, 0);
    set('arm_R_upper', -1.16 - 0.12 * blast, 0.16, 0.18); set('arm_R_lower', -1.12, 0, 0);
    set('arm_L_upper', -0.44 + 0.12 * blast, 0, -0.24); set('arm_L_lower', -0.68, 0, 0);
    set('ear_L', 0, 0, 0.18 * blast); set('ear_R', 0, 0, -0.18 * blast);
  } else if (key === 'point_taunt') {
    const jab = Math.max(0, Math.sin(t * 4.2));
    pRx = 0.06; legUp = -0.14; legLo = 0.26;
    set('torso', 0.12, -0.2 + 0.32 * jab, 0.04 * s);
    set('head', -0.14, 0.18 * s, 0); set('jaw', 0.42 * Math.abs(Math.sin(t * 6.0)), 0, 0);
    set('arm_R_upper', -1.2 - 0.12 * jab, -0.08, 0.12); set('arm_R_lower', -0.16, 0, 0);
    set('arm_L_upper', 0.24 - 0.14 * s, 0, -0.24); set('arm_L_lower', -0.82, 0, 0);
  } else if (key === 'rock_toss') {
    const u = ((t % 1.8) + 1.8) % 1.8 / 1.8;
    const scoop = _botwSmooth01(u / 0.28) * (1 - _botwSmooth01((u - 0.28) / 0.14));
    const wind = _botwSmooth01((u - 0.25) / 0.22) * (1 - _botwSmooth01((u - 0.50) / 0.14));
    const throwF = _botwSmooth01((u - 0.50) / 0.14) * (1 - _botwSmooth01((u - 0.72) / 0.28));
    pRx = 0.14 * scoop - 0.06 * wind + 0.12 * throwF;
    legUp = -0.34 * scoop - 0.18 * wind - 0.22 * throwF; legLo = 0.62 * scoop + 0.32 * wind + 0.38 * throwF;
    set('torso', 0.18 * scoop - 0.18 * wind + 0.18 * throwF, 0.28 * wind - 0.32 * throwF, 0);
    set('head', 0.1 * scoop - 0.16 * wind + 0.16 * throwF, -0.14 * wind + 0.16 * throwF, 0);
    set('arm_R_upper', -0.45 * scoop - 1.3 * wind - 0.38 * throwF, 0.18 * wind - 0.18 * throwF, 0.22 * wind);
    set('arm_R_lower', -0.4 * scoop - 1.0 * wind - 0.16 * throwF, 0, 0);
    set('arm_L_upper', -0.32 * wind + 0.26 * throwF, 0, -0.2); set('arm_L_lower', -0.52, 0, 0);
  } else if (key === 'cower_rain') {
    const chill = Math.sin(t * 10.5);
    pRx = 0.08; legUp = -0.34; legLo = 0.62;
    set('torso', 0.18, 0, 0.055 * chill);
    set('neck_0', 0.16, 0, 0); set('head', 0.24, 0, 0.08 * s);
    set('arm_L_upper', -1.14, 0.24, -0.16); set('arm_L_lower', -1.12, 0, 0);
    set('arm_R_upper', -1.14, -0.24, 0.16); set('arm_R_lower', -1.12, 0, 0);
    set('ear_L', 0, 0, -0.22); set('ear_R', 0, 0, 0.22);
  } else if (key === 'campfire_banter') {
    const talk = Math.sin(t * 3.4);
    pRx = 0.04; legUp = -0.12; legLo = 0.22;
    set('torso', 0.06 + 0.05 * Math.cos(t * 2.2), 0.18 * talk, 0.04 * s);
    set('head', 0.08 * s2, 0.22 * c, 0); set('jaw', 0.3 * Math.abs(Math.sin(t * 5.8)), 0, 0);
    set('arm_L_upper', -0.62 + 0.28 * talk, 0, -0.14); set('arm_L_lower', -0.86 + 0.18 * c, 0, 0);
    set('arm_R_upper', -0.62 - 0.28 * talk, 0, 0.14); set('arm_R_lower', -0.86 - 0.18 * c, 0, 0);
  } else if (key === 'celebrate_beat') {
    const beat = Math.sin(t * 5.4), hop = 0.5 + 0.5 * Math.sin(t * 10.8);
    pRx = -0.04; legUp = -0.16 - 0.16 * (1 - hop); legLo = 0.3 + 0.28 * (1 - hop);
    set('torso', -0.14, 0.14 * beat, 0.05 * s);
    set('head', -0.2, 0, 0); set('jaw', 0.38 * Math.abs(beat), 0, 0);
    set('arm_L_upper', -0.92 + 0.32 * beat, 0.14, -0.2); set('arm_L_lower', -1.04, 0, 0);
    set('arm_R_upper', -0.92 - 0.32 * beat, -0.14, 0.2); set('arm_R_lower', -1.04, 0, 0);
  } else if (key === 'grab_weapon') {
    const u = ((t % 1.6) + 1.6) % 1.6 / 1.6;
    const stoop = _botwSmooth01(u / 0.38) * (1 - _botwSmooth01((u - 0.38) / 0.24));
    const rise = _botwSmooth01((u - 0.44) / 0.26);
    pRx = 0.14 * stoop - 0.04 * rise; legUp = -0.44 * stoop - 0.14 * rise; legLo = 0.78 * stoop + 0.24 * rise;
    set('torso', 0.18 * stoop - 0.06 * rise, -0.16 * stoop + 0.16 * rise, 0);
    set('head', 0.24 * stoop - 0.12 * rise, 0, 0);
    set('arm_R_upper', -0.62 * stoop - 0.88 * rise, 0, 0.12); set('arm_R_lower', -0.34 * stoop - 0.94 * rise, 0, 0);
    set('arm_L_upper', -0.36 * stoop - 0.24 * rise, 0, -0.14); set('arm_L_lower', -0.5, 0, 0);
  }
  set('pelvis', pRx, 0, 0);
  const footX = -(pRx + legUp + legLo);
  for (const side of ['L', 'R']) {
    set(`leg_${side}_upper`, legUp, 0, 0);
    set(`leg_${side}_lower`, legLo, 0, 0);
    set(`foot_${side}`, footX, 0, 0);
  }
  const p = byName.pelvis, rt = byName.root;
  if (p && rt) {
    let minY = Infinity;
    const vs = VOXEL_SIZE_METERS;
    const soles = [[-3 * vs, -5 * vs, -3 * vs], [3 * vs, -5 * vs, -3 * vs], [-3 * vs, -5 * vs, 10 * vs], [3 * vs, -5 * vs, 10 * vs]];
    for (const side of ['L', 'R']) {
      const up = byName[`leg_${side}_upper`], lo = byName[`leg_${side}_lower`], ft = byName[`foot_${side}`];
      if (!up || !lo || !ft) continue;
      for (const pt of soles) {
        let [x, y, z] = _botwRotXYZ(pt[0], pt[1], pt[2], ft.rotation.x, ft.rotation.y, ft.rotation.z);
        x += ft.position.x; y += ft.position.y; z += ft.position.z;
        [x, y, z] = _botwRotXYZ(x, y, z, lo.rotation.x, lo.rotation.y, lo.rotation.z);
        x += lo.position.x; y += lo.position.y; z += lo.position.z;
        [x, y, z] = _botwRotXYZ(x, y, z, up.rotation.x, up.rotation.y, up.rotation.z);
        x += up.position.x; y += up.position.y; z += up.position.z;
        [x, y, z] = _botwRotXYZ(x, y, z, p.rotation.x, p.rotation.y, p.rotation.z);
        minY = Math.min(minY, rt.position.y + p.position.y + y);
      }
    }
    if (Number.isFinite(minY)) {
      p.position.y -= minY;
      p.object3D?.position.set(p.position.x, p.position.y, p.position.z);
    }
  }
  return true;
}
function _wrapGoblinBaseHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = (t, clip = 'idle', params) => {
    if (_applyGoblinBaseBotwClip(handle.joints, t, clip)) return true;
    return baseAnimate(t, clip, params);
  };
  handle.bindMotion = (group, dna, instanceId) => {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = (t, clip = 'idle', params) => {
      if (_applyGoblinBaseBotwClip(driver.handle?.joints, t, clip)) return true;
      return baseUpdate(t, clip, params);
    };
    return driver;
  };
  return handle;
}

function buildGoblinCampScavengerRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isHornLookout = look.specialty === 'horn_lookout' || look.specialty === 'horn_blower' || look.specialty === 'lookout';
  const isFireAlchemist = look.specialty === 'fire_alchemist' || look.specialty === 'fire_bomber';
  const isShortEar = look.form === 'short_ear';
  const hasDustCoat = look.regional === 'dust_coat';

  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    limits: GOBLIN_BASE_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name === 'arm_R_upper') {
          n.rotation.x -= 0.92 + 0.16 * Math.sin(t * 6);
          n.rotation.z += 0.22;
        }
        if (n.name === 'arm_L_upper') {
          n.rotation.x -= 0.54;
          n.rotation.z -= 0.24;
        }
        if (n.name === 'arm_R_lower') n.rotation.x -= 0.48;
      } else if (clip === 'attack') {
        if (n.name === 'arm_R_upper') n.rotation.x -= 1.12 * Math.sin(t * 5);
        if (n.name === 'arm_R_lower') n.rotation.x -= 0.42;
        if (n.name === 'arm_L_upper') n.rotation.x += 0.28 * Math.sin(t * 5);
      } else if (clip === 'backstep') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.42;
          n.rotation.z += n.side * 0.25;
        }
      }
    },
  });

  const part = makeBoneSculptor(r.bone);

  // 1. PELVIS ([0, 31, 0]) - Hip basin, asymmetrical loin-wrap, belt pouch & veteran sentry bone-whistle / alarm horn
  part('pelvis', 'root', [0, 31, 0], [-14, 21, -12], [14, 43, 13], ({ box, ellipsoid, line }) => {
    ellipsoid(0, 31, 0, 8.6, 5.4, 6.6, scavengerHide);
    ellipsoid(0, 38, 0, 6.6, 5.2, 5.6, skinShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 6, 29, 0, 4.8, 4.8, 4.8, scavengerHide);
    }

    ellipsoid(0, 33, 0, 9.2, 2.4, 7.2, darkLeather);
    box(-2, 32, 6, 2, 35, 8, isVeteran ? tarnishedBrass : scrapIron);
    box(-1, 33, 7, 1, 34, 8, darkLeather);

    for (let x = -5; x <= 4; x += 1) {
      const drop = 24 + ((x + 5) % 3);
      box(x, drop, 5, x, 32, 7, x < 0 ? raggedBurlap : scavengerHide);
    }
    for (let x = -5; x <= 5; x += 1) {
      const drop = 25 + (Math.abs(x) % 2);
      box(x, drop, -7, x, 32, -5, raggedBurlap);
    }

    box(-11, 28, -2, -7, 34, 4, scavengerHide);
    box(-11, 32, -2, -7, 34, 4, darkLeather);
    box(-12, 30, 0, -11, 32, 2, scrapIron);

    if (isVeteran || isHornLookout) {
      for (const s of [-1, 1]) {
        box(s * 8, 25, -4, s * 10, 32, 4, darkLeather);
        box(s * 10, 26, -3, s * 11, 31, 3, rustIron);
        box(s * 11, 28, -1, s * 11, 29, 1, tarnishedBrass);
      }
      // Curved signaling horn slung at right hip with brass lip & collar
      line([[8, 34, 2], [11, 31, 4], [13, 25, 5], [12, 23, 8]], agedBone, 1.8);
      box(10, 29, 3, 12, 31, 5, tarnishedBrass);
      box(11, 22, 6, 13, 25, 9, tarnishedBrass);
    }
    if (isFireAlchemist) {
      // Belt ember grenades & oil phials
      for (const sx of [9, 12]) {
        box(sx - 1, 27, -2, sx + 1, 32, 2, 0xff7020);
        box(sx, 32, -1, sx, 34, 1, agedBone);
      }
    }
  }, 'fur');

  // 2. TORSO ([0, 39, 0]) - Hunched wiry goblin ribcage, scapulae, veteran pauldron harness & ruin dust_coat
  part('torso', 'pelvis', [0, 39, 0], [-19, 33, -16], [19, 62, 14], ({ set, box, ellipsoid, spine, line }) => {
    ellipsoid(0, 39, 0, 6.5, 5.2, 5.5, skinShade);
    spine(
      [
        [0, 39, 0, 6.4],
        [0, 44, 0.6, 8.2],
        [0, 49, 0.8, 9.6],
        [0, 53, -0.4, 9.2],
        [0, 56, 0, 5.6],
      ],
      skinShade
    );
    ellipsoid(0, 48, 0.8, 10.4, 7.2, 7.4, skinShade);
    ellipsoid(0, 56, 0, 5.6, 5.0, 5.4, skinShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 12, 52, 0, 4.8, 4.8, 4.8, goblinMossSkin);
    }

    for (const ry of [43, 46, 49]) {
      for (const s of [-1, 1]) {
        line([[s * 5, ry - 1, 6], [s * 9, ry, 3], [s * 9, ry + 1, -2]], goblinBellySkin, 1.1);
      }
    }
    for (let y = 41; y <= 55; y += 3) {
      ellipsoid(0, y, -7, 1.8, 1.5, 2.0, goblinWartSkin);
    }

    line([[-10, 55, 4], [-3, 49, 7], [5, 43, 6], [8, 39, 4]], scavengerHide, 1.5);
    line([[-10, 55, -4], [-2, 48, -7], [7, 40, -5]], scavengerHide, 1.5);
    box(-2, 47, 7, 1, 50, 8, scrapIron);

    if (hasDustCoat) {
      for (let y = 53; y <= 59; y += 1) {
        for (let z = -10; z <= 4; z += 1) {
          for (let x = -11; x <= 11; x += 1) {
            if (z > 0 && Math.abs(x) < 6) continue;
            const rad = Math.hypot(x / 11, (z + 2) / 8.5);
            if (rad >= 0.68 && rad <= 1.04) {
              set(x, y, z, rad < 0.82 ? ruinSootLining : ruinAshMantle);
            }
          }
        }
      }
      for (let z = -11; z <= 5; z += 1) {
        for (let x = -15; x <= 15; x += 1) {
          if (z > 1 && Math.abs(x) < 8) continue;
          const arch = 55 - Math.round(0.18 * Math.abs(x) + (z < -4 ? 1.5 : 0));
          for (let t = 0; t < 3; t += 1) {
            set(x, arch - t, z, t === 2 ? ruinSootLining : ruinAshMantle);
          }
        }
      }
      for (let x = -13; x <= 13; x += 1) {
        const pleat = Math.round(1.6 * Math.sin(x * 0.65));
        const hem = 36 + ((Math.abs(x * 3 + 2)) % 4);
        for (let y = hem; y <= 54; y += 1) {
          const flareZ = -9 - Math.round(((54 - y) / 18) * 3.2) + pleat;
          box(x, y, flareZ - 2, x, y, flareZ, (x + y) % 5 === 0 ? ruinSootLining : ruinAshMantle);
        }
      }
    }

    if (isVeteran) {
      line([[10, 55, 4], [2, 49, 7], [-6, 42, 6]], darkLeather, 1.6);
      box(-3, 47, 6, 3, 52, 9, scrapIron, 'forged_metal');
      box(-1, 49, 8, 1, 50, 9, tarnishedBrass, 'forged_metal');
      // Tribal crimson war-paint stripes across right chest
      line([[4, 53, 8], [8, 49, 7]], 0xb83424);
      line([[6, 54, 7], [10, 50, 6]], 0xb83424);

      for (let z = -7; z <= 7; z += 1) {
        for (let x = -17; x <= -8; x += 1) {
          const dome = 57 - Math.round(0.28 * Math.abs(x + 12) + 0.18 * Math.abs(z));
          box(x, dome - 2, z, x, dome, z, x <= -15 || Math.abs(z) >= 6 ? scrapIron : darkLeather, 'forged_metal');
        }
      }
      box(-16, 57, -2, -9, 60, 1, scrapIron, 'forged_metal');
      line([[-15, 59, 0], [-18, 62, 1]], agedBone, 1.2);
      for (const rz of [-4, 0, 4]) {
        box(-14, 57, rz, -13, 59, rz + 1, tarnishedBrass, 'forged_metal');
      }
    }
    if (isHornLookout) {
      // Slung curved bone signaling horn across chest strap
      line([[-10, 54, 7], [-3, 48, 9], [5, 45, 9], [10, 48, 8]], agedBone, 1.7);
      box(-5, 47, 8, -2, 50, 11, tarnishedBrass, 'forged_metal');
      box(7, 45, 7, 11, 49, 10, tarnishedBrass, 'forged_metal');
    }
    if (isFireAlchemist) {
      // Dorsal wicker-and-iron ember pack with twin glowing orange potion vials
      box(-7, 41, -13, 7, 54, -8, weatheredWood);
      box(-8, 43, -12, 8, 45, -8, scrapIron);
      box(-8, 51, -12, 8, 53, -8, scrapIron);
      for (const vx of [-4, 4]) {
        box(vx - 2, 46, -15, vx + 2, 55, -11, 0xff6e1a, 'emissive_rune');
        box(vx - 1, 55, -14, vx + 1, 58, -12, agedBone);
      }
    }
  }, 'skin_living');

  // 3. NECK_0 ([0, 56, 0])
  part('neck_0', 'torso', [0, 56, 0], [-8, 50, -8], [8, 67, 8], ({ ellipsoid, spine }) => {
    ellipsoid(0, 56, 0, 5.4, 4.8, 5.2, skinShade);
    spine(
      [
        [0, 55, 0, 5.2],
        [0, 59, 0.4, 4.9],
        [0, 62, 0, 5.3],
      ],
      skinShade
    );
    ellipsoid(0, 62, 0, 5.4, 4.8, 5.2, skinShade);
    ellipsoid(0, 59, -4, 1.8, 2.4, 1.8, goblinWartSkin);
  });

  // 4. HEAD ([0, 62, 0]) - Vaulted upper oral cavity, sealed dark pharynx, fierce brow & veteran scar/hoop
  part('head', 'neck_0', [0, 62, 0], [-13, 56, -10], [13, 82, 19], ({ set, box, clear, ellipsoid, spine, line }) => {
    ellipsoid(0, 62, 0, 5.4, 4.8, 5.2, skinShade);

    ellipsoid(0, 71, -0.5, 8.6, 8.2, 8.6, skinShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 6, 69, 4, 4.4, 3.8, 4.6, goblinMossSkin);
      ellipsoid(s * 8, 70, 1, 4.2, 4.2, 4.2, goblinShadowSkin);
      ellipsoid(s * 4, 65, 2, 4.2, 4.2, 4.0, goblinShadowSkin);
    }
    box(-6, 61, -3, 6, 70, 6, goblinShadowSkin);

    for (let z = 7; z <= 17; z += 1) {
      const t = (z - 7) / 10;
      const hw = Math.round(6.6 - 3.0 * t);
      const topY = Math.round(73.5 - 3.8 * t);
      box(-hw, 66, z, hw, topY, z, goblinMossSkin);
    }

    spine(
      [
        [0, 73, 9, 2.5],
        [0, 72, 14, 2.2],
        [0, 70, 18, 1.6],
      ],
      goblinMossSkin
    );
    box(-1, 68, 17, 1, 70, 18, goblinWartSkin);
    for (const s of [-1, 1]) {
      box(s * 2, 68, 14, s * 3, 70, 16, goblinCartilage);
      set(s * 2, 68, 15, THROAT_HEX);
    }

    for (const s of [-1, 1]) {
      spine(
        [
          [0, 73, 10, 2.2],
          [s * 5, 74, 9, 2.4],
          [s * 8, 75, 5, 2.0],
        ],
        goblinWartSkin
      );
      // Option B recessed goblin eye socket: clear outer recess, solid dark backing, 2x2+ cornea, 2-vox brow overhang & lower shutter
      clear(s * 3, 71, 10, s * 6, 72, 12);
      box(s * 3, 70, 8, s * 6, 73, 8, 0x141012);
      box(s * 3, 71, 9, s * 6, 72, 10, EYE_SCLERA_HEX, 'eye_cornea');
      box(s * 4, 71, 10, s * 5, 72, 10, EYE_PUPIL_HEX, 'eye_cornea');
      box(s * 3, 73, 9, s * 6, 74, 11, goblinWartSkin, 'eyelid_skin');
      box(s * 3, 70, 9, s * 6, 70, 11, goblinShadowSkin, 'eyelid_skin');
    }

    clear(-12, 56, 8, 12, 65, 19);

    for (let z = 8; z <= 16; z += 1) {
      const outerHw = z <= 11 ? 5 : z <= 14 ? 4 : 3;
      const innerHw = outerHw - 1;
      for (let x = -innerHw; x <= innerHw; x += 1) {
        const span = x / Math.max(1.4, innerHw + 0.35);
        const vault = z >= 16 ? 0 : Math.max(0, Math.round((3.4 - (z - 8) * 0.24) * (1 - span * span)));
        if (vault > 0) {
          clear(x, 66, z, x, 66 + vault - 1, z);
          set(x, 66 + vault, z, PALATE_HEX);
          set(x, 66 + vault + 1, z, goblinMossSkin);
        } else {
          set(x, 66, z, GUM_HEX);
        }
      }
      set(-outerHw, 66, z, GUM_HEX);
      set(outerHw, 66, z, GUM_HEX);
    }
    box(-2, 66, 17, 2, 68, 17, GUM_HEX);

    for (const s of [-1, 1]) {
      box(s * 4, 64, 10, s * 4, 66, 11, TEETH_HEX);
      box(s * 2, 64, 10, s * 2, 67, 10, TEETH_HEX);
      box(s * 2, 65, 13, s * 2, 67, 13, TEETH_HEX);
      box(s * 1, 66, 15, s * 1, 67, 15, TEETH_HEX);
    }

    box(-4, 62, 4, 4, 69, 7, THROAT_HEX);

    if (isVeteran) {
      spine(
        [
          [-6, 76, 6, 1.5],
          [-2, 74, 10, 1.5],
          [2, 72, 11, 1.3],
        ],
        goblinScarTint
      );
      // Crimson tribal cheek war-paint stripes
      line([[-7, 70, 9], [-4, 68, 12]], 0xb83424);
      line([[7, 70, 9], [4, 68, 12]], 0xb83424);
      for (let z = -7; z <= 8; z += 1) {
        for (let x = -8; x <= 8; x += 1) {
          const r = Math.hypot(x / 8.4, (z + 0.5) / 8.2);
          if (r >= 0.78 && r <= 1.06) {
            box(x, 75, z, x, 77, z, darkLeather);
          }
        }
      }
      box(-3, 75, 7, 3, 78, 9, scrapIron);
      box(-1, 76, 9, 1, 77, 10, tarnishedBrass);
      // Small forged horn-stubs on veteran scrap brow-band
      for (const s of [-1, 1]) {
        line([[s * 6, 76, 4], [s * 9, 79, 5], [s * 10, 81, 7]], agedBone, 1.1);
      }
      box(3, 67, 15, 4, 70, 17, tarnishedBrass);
    }
    if (isHornLookout) {
      // Feathered lookout brow-band & crest plume
      ellipsoid(0, 76, 0, 9.0, 1.6, 8.8, darkLeather);
      box(-2, 75, 8, 2, 78, 10, tarnishedBrass);
      line([[0, 77, -3], [0, 81, -7]], 0xb83424, 1.3);
      line([[3, 77, -2], [6, 81, -6]], agedBone, 1.0);
    }
    if (isFireAlchemist) {
      // Brass fire-alchemist brow goggles with glowing ember lenses
      box(-7, 74, 7, 7, 77, 10, darkLeather);
      for (const s of [-1, 1]) {
        box(s < 0 ? -6 : 2, 74, 10, s < 0 ? -2 : 6, 77, 12, tarnishedBrass);
        box(s < 0 ? -5 : 3, 75, 12, s < 0 ? -3 : 5, 76, 12, 0xff8428);
      }
    }
  }, 'skin_living');

  // 5. JAW ([0, 65, 3]) - Concealed condyle, U-shaped trough, grooved tongue & underbite tusks
  part('jaw', 'head', [0, 65, 3], [-8, 59, 1], [8, 69, 18], ({ set, box, ellipsoid }) => {
    box(-3, 63, 1, 3, 67, 4, GUM_HEX);
    ellipsoid(0, 65, 3, 3.8, 2.6, 2.2, goblinShadowSkin);

    for (let z = 5; z <= 17; z += 1) {
      const hw = z <= 10 ? 5 : z <= 13 ? 4 : z <= 15 ? 3 : 2;
      const botY = z <= 8 ? 61 : z <= 14 ? 60 : 61;

      for (let x = -hw; x <= hw; x += 1) {
        const ax = Math.abs(x);
        const onRim = ax >= hw - 1 || z >= 16;
        if (onRim) {
          box(x, botY, z, x, 64, z, z >= 15 ? goblinMossSkin : skinShade);
          set(x, 65, z, z >= 17 ? goblinMossSkin : GUM_HEX);
        } else {
          box(x, botY, z, x, botY + 1, z, goblinBellySkin);
          if (ax === 0) {
            const grooveTop = z <= 10 ? 63 : 62;
            box(x, botY + 2, z, x, grooveTop, z, TONGUE_HEX);
          } else if (ax === 1) {
            const lobeTop = z <= 11 ? 64 : 63;
            box(x, botY + 2, z, x, lobeTop, z, TONGUE_HEX);
          } else {
            box(x, botY + 2, z, x, 63, z, TONGUE_HEX);
            box(x, 64, z, x, 65, z, GUM_HEX);
          }
        }
      }
    }

    const tuskTop = isVeteran ? 68 : 67;
    for (const s of [-1, 1]) {
      box(s * 3, 65, 14, s * 3, tuskTop, 15, TEETH_HEX);
      box(s * 2, 65, 11, s * 2, 67, 11, TEETH_HEX);
      box(s * 2, 65, 14, s * 2, 66, 14, TEETH_HEX);
    }
  });

  // 6-17. PAIRED EARS, ARMS, FOREARMS, THIGHS, CALVES & FEET
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    if (!isShortEar) {
      const earLoX = s < 0 ? -22 : 4;
      const earHiX = s < 0 ? -4 : 22;
      part('ear_' + side, 'head', [s * 8, 70, 1], [earLoX, 65, -9], [earHiX, 77, 6], ({ box, clear, ellipsoid, spine }) => {
        ellipsoid(s * 8, 70, 1, 3.6, 3.6, 3.6, goblinMossSkin);
        spine(
          [
            [s * 8, 71, 1, 2.6],
            [s * 14, 73, -2, 2.2],
            [s * 18, 74, -5, 1.8],
            [s * 21, 75, -7, 1.3],
          ],
          goblinMossSkin
        );
        spine(
          [
            [s * 8, 68, 1, 2.3],
            [s * 13, 69, -2, 2.0],
            [s * 18, 72, -5, 1.6],
            [s * 21, 75, -7, 1.2],
          ],
          goblinShadowSkin
        );
        for (let d = 1; d <= 12; d += 1) {
          const x = s * (8 + d);
          const t = d / 12;
          const zMid = Math.round(1 - 7.5 * t);
          const yBot = Math.round(68.5 + 4.8 * t);
          const yTop = Math.round(71.5 + 3.2 * t);
          box(x, yBot, zMid - 1, x, yTop, zMid + 1, goblinCartilage);
        }
        clear(s * 15, 68, -6, s * 16, 70, -1);
        if (isVeteran && s > 0) {
          box(s * 12, 67, -2, s * 13, 69, 0, tarnishedBrass);
        }
      });
    } else {
      const earLoX = s < 0 ? -15 : 4;
      const earHiX = s < 0 ? -4 : 15;
      part('ear_' + side, 'head', [s * 8, 70, 1], [earLoX, 65, -6], [earHiX, 76, 6], ({ box, clear, ellipsoid, spine }) => {
        ellipsoid(s * 8, 70, 1, 3.6, 3.6, 3.6, goblinMossSkin);
        spine(
          [
            [s * 8, 71, 1, 2.8],
            [s * 11, 72, -1, 2.7],
            [s * 13, 72, -2, 2.4],
          ],
          goblinWartSkin
        );
        spine(
          [
            [s * 8, 68, 1, 2.6],
            [s * 11, 69, -1, 2.5],
            [s * 13, 69, -2, 2.3],
          ],
          goblinMossSkin
        );
        box(s * 9, 68, -2, s * 13, 73, 1, goblinCartilage);
        clear(s * 13, 70, -3, s * 14, 71, 0);
        box(s * 12, 69, -2, s * 13, 72, 0, goblinScarTint);
        if (isVeteran && s > 0) {
          box(s * 10, 67, -1, s * 11, 69, 1, tarnishedBrass);
        }
      });
    }

    const armUpLoX = s < 0 ? -22 : 7;
    const armUpHiX = s < 0 ? -7 : 22;
    part('arm_' + side + '_upper', 'torso', [s * 12, 52, 0], [armUpLoX, 34, -8], [armUpHiX, 58, 8], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 12, 52, 0, 4.4, 4.4, 4.4, goblinMossSkin);
      spine(
        [
          [s * 12, 52, 0, 4.1],
          [s * 14.5, 45, 0.5, 3.5],
          [s * 16, 39, 1, 3.9],
        ],
        skinShade
      );
      ellipsoid(s * 16, 39, 1, 3.9, 3.9, 3.9, goblinShadowSkin);
      ellipsoid(s * 14, 46, 0.5, 3.9, 1.8, 3.9, raggedBurlap);

      if (hasDustCoat) {
        for (let z = -6; z <= 5; z += 1) {
          for (let dx = 0; dx <= 6; dx += 1) {
            const x = s * (11 + dx);
            const yTop = 55 - Math.round(dx * 0.7);
            box(x, yTop - 3, z, x, yTop, z, dx === 6 ? ruinSootLining : ruinAshMantle);
          }
        }
      }

      if (isVeteran) {
        if (s < 0) {
          for (let z = -6; z <= 6; z += 1) {
            for (let x = -19; x <= -11; x += 1) {
              const yTop = 56 - Math.round(0.35 * Math.abs(x + 14) + 0.2 * Math.abs(z));
              box(x, yTop - 2, z, x, yTop, z, x <= -17 ? scrapIron : darkLeather);
            }
          }
          box(-18, 52, -1, -16, 55, 1, tarnishedBrass);
        } else {
          ellipsoid(14.5, 47, 0.5, 4.3, 3.0, 4.3, darkLeather);
          box(17, 46, -2, 18, 49, 2, rustIron);
        }
      }
    });

    const armLoX = s < 0 ? -23 : 11;
    const armHiX = s < 0 ? -11 : 23;
    part('arm_' + side + '_lower', 'arm_' + side + '_upper', [s * 16, 39, 1], [armLoX, 20, -6], [armHiX, 44, 10], ({ set, box, ellipsoid, spine }) => {
      ellipsoid(s * 16, 39, 1, 3.9, 3.9, 3.9, goblinShadowSkin);
      spine(
        [
          [s * 16, 39, 1, 3.7],
          [s * 17, 32, 2.5, 3.3],
          [s * 17, 26, 4, 3.5],
        ],
        skinShade
      );

      if (isVeteran) {
        spine(
          [
            [s * 16.5, 36, 1.6, 4.1],
            [s * 17, 29, 3.4, 3.9],
          ],
          darkLeather
        );
        box(s * 19, 29, 1, s * 20, 36, 4, scrapIron);
        box(s * 16, 29, 5, s * 18, 35, 6, rustIron);
        box(s * 19, 32, 2, s * 21, 34, 3, tarnishedBrass);
      } else {
        ellipsoid(s * 17, 29, 3.2, 3.7, 2.2, 3.7, raggedBurlap);
      }

      ellipsoid(s * 17, 25, 4.5, 3.4, 2.6, 3.2, goblinWartSkin);
      box(s * 15, 24, 6, s * 16, 26, 8, goblinMossSkin);
      set(s * 15, 24, 8, agedBone);
      for (const fz of [3, 5, 7]) {
        box(s * 17, 22, fz, s * 19, 24, fz + 1, goblinMossSkin);
        set(s * 18, 22, fz + 1, agedBone);
      }
    });

    const legUpLoX = s < 0 ? -14 : 1;
    const legUpHiX = s < 0 ? -1 : 14;
    part('leg_' + side + '_upper', 'pelvis', [s * 6, 29, 0], [legUpLoX, 12, -7], [legUpHiX, 34, 8], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 6, 29, 0, 4.6, 4.6, 4.6, scavengerHide);
      spine(
        [
          [s * 6, 29, 0, 4.5],
          [s * 7, 22, 1.2, 4.0],
          [s * 7, 16, 2, 4.1],
        ],
        skinShade
      );
      spine(
        [
          [s * 6, 28, 0, 4.7],
          [s * 6.8, 23, 0.9, 4.3],
        ],
        raggedBurlap
      );
      ellipsoid(s * 7, 16, 2, 4.1, 4.1, 4.1, goblinMossSkin);

      if (isVeteran) {
        box(s * 9, 19, -2, s * 11, 27, 4, darkLeather);
        box(s * 6, 15, 4, s * 9, 19, 6, scrapIron);
      }
    });

    const legLoX = s < 0 ? -13 : 1;
    const legHiX = s < 0 ? -1 : 13;
    part('leg_' + side + '_lower', 'leg_' + side + '_upper', [s * 7, 16, 2], [legLoX, 2, -7], [legHiX, 21, 8], ({ ellipsoid, spine }) => {
      ellipsoid(s * 7, 16, 2, 4.0, 4.0, 4.0, goblinMossSkin);
      spine(
        [
          [s * 7, 16, 2, 3.8],
          [s * 7, 10, 0.3, 3.3],
          [s * 7, 5, -1, 3.6],
        ],
        skinShade
      );
      spine(
        [
          [s * 7, 12, 0.8, 3.6],
          [s * 7, 7, -0.5, 3.7],
        ],
        isVeteran ? darkLeather : raggedBurlap
      );
      ellipsoid(s * 7, 5, -1, 3.6, 3.6, 3.6, goblinMossSkin);
    });

    const footLoX = s < 0 ? -13 : 1;
    const footHiX = s < 0 ? -1 : 13;
    part('foot_' + side, 'leg_' + side + '_lower', [s * 7, 5, -1], [footLoX, 0, -6], [footHiX, 10, 11], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 7, 5, -1, 3.6, 3.6, 3.6, goblinMossSkin);
      box(s * 7 - 3, 0, -4, s * 7 + 3, 1, 5, darkLeather);
      box(s * 7 - 3, 1, -4, s * 7 + 3, 3, 4, goblinMossSkin);
      box(s * 7 - 3, 3, -2, s * 7 + 3, 4, 2, scavengerHide);
      for (const dx of [-2, 0, 2]) {
        const tx = s * 7 + dx;
        const reach = dx === 0 ? 9 : 8;
        spine(
          [
            [tx, 2, 4, 1.5],
            [tx, 1, reach - 1, 1.3],
          ],
          goblinMossSkin
        );
        box(tx - 1, 0, 4, tx + 1, 1, reach - 1, goblinMossSkin);
        box(tx, 0, reach - 1, tx, 1, reach, agedBone);
      }
    }, 'fur');
  }

  const handle = r.complete();
  handle.object3D.userData.voxelStats = handle.stats;
  handle.object3D.userData.familyLook = look;
  return _wrapGoblinBaseHandle(handle);
}

/* ==========================================================================
 * PURE-DATA DETACHABLE GEAR SCULPTOR (NO DISPLAY STAND, SOCKET-LOCAL)
 * ========================================================================== */

export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;

  if (itemId === 'goblin_scrap_cleaver') {
    const vs = 0.012;
    const g = grid(16, 46, 22, vs);
    g.box(6, 2, 8, 9, 4, 12, agedBone);
    g.sculptTaperedSpine(
      [
        { x: 7.5, y: 4, z: 10, r: 2.1 },
        { x: 7.5, y: 14, z: 10, r: 2.2 },
      ],
      { color: (x, y, z) => (y % 3 === 0 ? darkLeather(x, y, z) : weatheredWood(x, y, z)), stepsPerSeg: 28 }
    );
    g.box(5, 14, 6, 10, 16, 15, rustIron);
    g.box(6, 15, 9, 9, 16, 11, tarnishedBrass);
    for (let y = 16; y <= 43; y += 1) {
      const flare = Math.round(((y - 16) / 27) * 4);
      const frontZ = 13 + flare;
      const backZ = 7;
      const notch = y > 22 && y < 38 && y % 5 <= 1 ? 2 : 0;
      for (let z = backZ + notch; z <= frontZ; z += 1) {
        const edge = z >= frontZ - 1 || y >= 42;
        const thick = edge ? 0 : 1;
        g.box(7 - thick, y, z, 8 + thick, y, z, edge ? scrapIron : (y + z) % 7 === 0 ? rustIron : scrapIron);
      }
    }
    g.clearBox(6, 37, 11, 9, 39, 13);
    g.pruneFloatingVoxels({ policy: 'largest_component' });

    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'feet_bottom_center' });
    return Object.freeze({
      itemId,
      socketId: 'grip.R',
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  if (itemId === 'goblin_potlid_buckler') {
    const vs = 0.012;
    const g = grid(30, 30, 16, vs);
    const cx = 15;
    const cy = 15;
    g.box(cx - 2, cy - 6, 2, cx + 2, cy + 6, 5, darkLeather);
    g.box(cx - 10, cy - 2, 5, cx + 10, cy + 2, 7, weatheredWood);
    for (let y = 3; y <= 27; y += 1) {
      for (let x = 3; x <= 27; x += 1) {
        const dist = Math.hypot(x - cx, y - cy);
        if (dist <= 11.8) {
          const domeZ = 7 + Math.round(Math.max(0, 1 - (dist / 12) ** 2) * 4);
          const rim = dist >= 9.6;
          g.box(
            x,
            y,
            7,
            x,
            y,
            domeZ,
            rim ? rustIron : dist <= 3.2 ? tarnishedBrass : (x + y) % 6 === 0 ? weatheredWood : scrapIron
          );
        }
      }
    }
    g.clearBox(4, 21, 6, 7, 24, 14);
    g.box(cx - 1, cy - 3, 11, cx + 1, cy + 3, 13, tarnishedBrass);
    g.pruneFloatingVoxels({ policy: 'largest_component' });

    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'center' });
    return Object.freeze({
      itemId,
      socketId: 'grip.L',
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  throw new RangeError(`Unsupported goblin detachable gear itemId: ${String(itemId)}`);
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR & EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.315, y: 0, z: -0.203 }),
  max: Object.freeze({ x: 0.315, y: 1.12, z: 0.203 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: 'col_cfam_goblin_camp_scavenger',
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: 'cfam_goblin_camp_scavenger',
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'grip.R',
    parentBoneId: 'arm_R_lower',
    position: Object.freeze({ x: 0.014, y: -0.196, z: 0.049 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'grip.L',
    parentBoneId: 'arm_L_lower',
    position: Object.freeze({ x: -0.014, y: -0.196, z: 0.049 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.14, z: -0.126 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.238, z: -0.007 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'belt.L',
    parentBoneId: 'pelvis',
    position: Object.freeze({ x: -0.14, y: 0, z: 0.014 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: 'cfam_goblin_camp_scavenger',
  name: '林墟拾荒哥布林',
  nameEn: 'Ruin-Edge Goblin Scavenger',
  lore: '活跃于林缘与断垣营地的低阶哥布林拾荒兵与老练哨卒，分工拾荒、换岗、守火与吹哨示警，怯战易退但可受筹码威慑停手。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'goblin',
    'goblin_scavenger',
    'biped',
    'camp',
    'grove',
    'ruin',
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
    maxPrimitives: 160,
    declaredPrimitives: 17,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['opaque_voxel']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: 'icon_cfam_goblin_camp_scavenger',
    assetId: 'cfam_goblin_camp_scavenger',
    track: 'atlas',
    projection: 'orthographic',
    geometryId: 'geo_cfam_goblin_camp_scavenger',
    azimuthDeg: 34,
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'small',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    eyeProfile,
    intelligenceTier,
    emergentActions,
    bodyProfile: Object.freeze({
      raceId: 'cfam_goblin_camp_scavenger',
      stature: 1.12,
      shoulderWidth: 0.364,
      chestDepth: 0.224,
      waistWidth: 0.252,
      hipWidth: 0.266,
      armLength: 0.448,
      legLength: 0.434,
      headScale: 1.18,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 2,
    maxHp: 22,
    ac: 13,
    speed: 9.0,
    abilities: Object.freeze({ STR: 10, DEX: 15, CON: 12, INT: 8, WIS: 11, CHA: 8 }),
    actions: Object.freeze(['scrap_cleaver_slash', 'sentry_whistle_alert', 'feigned_backstep']),
    xpReward: 75,
  }),
  createInstance() {
    const inst = new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      icon: ASSET_ENTRY.iconRecipe.recipeId,
      rigCategory: 'biped',
      voxelSize: VOXEL_SIZE_METERS,
      combatStats: {
        ...ASSET_ENTRY.combatStats,
        abilities: { ...ASSET_ENTRY.combatStats.abilities },
        actions: [...ASSET_ENTRY.combatStats.actions],
      },
      buildRigFn(_materials, _voxelSize = VOXEL_SIZE_METERS, variantSeed = 0) {
        const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
        return buildGoblinCampScavengerRig(ASSET_ENTRY.id, { look: seededLook });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
    inst.sizeTier = 'small';
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildGoblinCampScavengerRig(ASSET_ENTRY.id, ctx);
    if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
      const rawDispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(rawDispose);
      handle.dispose = () => {
        cancel?.();
        rawDispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
