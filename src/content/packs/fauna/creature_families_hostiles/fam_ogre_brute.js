/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_ogre_brute.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 5 (Crag Ogre Brute).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the hostile ogre
 * brute family (`ogre` / `ogre`), covering all 8 structural looks:
 * ranks `['common', 'veteran']` x forms `['base', 'broad_shoulders']` x regional `[null, 'thick_ruff']`.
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
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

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
        -0.15,
        0.225,
        0.375
      ],
      "max": [
        -0.075,
        0.275,
        0.45
      ]
    },
    "center": [
      -0.1125,
      0.25,
      0.4125
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#df9f2b",
    "eyelidHex": "#6f5e4a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.075,
        0.225,
        0.375
      ],
      "max": [
        0.15,
        0.275,
        0.45
      ]
    },
    "center": [
      0.1125,
      0.25,
      0.4125
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#df9f2b",
    "eyelidHex": "#6f5e4a",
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


const VOXEL_SIZE_METERS = 0.025;

/* ==========================================================================
 * DIRECTIONAL MICRO-VOXEL SURFACE PALETTES & ORAL TISSUE CONSTANTS
 * ========================================================================== */

const ogreOchreHide = paint('ashlar', 0x8b7252);
const ogreShadowHide = paint('ashlar', 0x614c36);
const ogreBellyHide = paint('plaster', 0xa88f6c);
const ogreCallusSkin = paint('ashlar', 0x6f5e4a);
const ogreBoneCallus = paint('plaster', 0xc7ba9d);
const ogreScarHide = paint('plaster', 0xb67b6e);

const mammothHide = paint('fur', 0x563d28);
const darkRawhide = paint('timber', 0x3b281a);
const knottedTimber = paint('timber', 0x5c3e26);
const coarseRope = paint('thatch', 0x917c58);

const alpinePeltDark = paint('fur', 0x4b4642);
const alpinePeltMid = paint('fur', 0x736d66);
const alpineFrostTip = paint('fur', 0xb8b5ae);

const cragStone = paint('ashlar', 0x65686d);
const cragStoneDark = paint('ashlar', 0x484b50);
const hammeredIron = paint('metal', 0x4f565d);
const rustedIron = paint('metal', 0x7c462a);
const tarnishedBrass = paint('metal', 0xc4933f);
const agedBone = paint('plaster', 0xe2d8c0);

const frostHideMain = paint('ashlar', 0x7190a8);
const frostHideShadow = paint('ashlar', 0x4d6579);
const frostHideBelly = paint('plaster', 0xbad0de);
const frostBone = paint('ashlar', 0xdde8f2);
const glacierIce = paint('glaze', 0x9ce4ff);
const glacierIceTip = paint('glaze', 0xd6f6ff);
const tundraFurLight = paint('fur', 0xe0ebf2);
const tundraFurMid = paint('fur', 0x9cb2c4);
const frostIron = paint('metal', 0x4b6072);
const warChiefLeather = paint('fur', 0x3b261c);
const FROST_EYE_HEX = 0x5ce8ff;

const THROAT_HEX = 0x341c28;
const PALATE_HEX = 0x8d3848;
const GUM_HEX = 0x5f2331;
const TONGUE_HEX = 0xd65e6d;
const TEETH_HEX = 0xefe0b6;
const EYE_SCLERA_HEX = 0xdf9f2b;
const EYE_PUPIL_HEX = 0x1a1412;

const ORAL_META = Object.freeze({
  back: 10,
  tip: 21,
  lipY: 87,
  throat: THROAT_HEX,
  palate: PALATE_HEX,
  tongue: TONGUE_HEX,
  gum: GUM_HEX,
  teeth: TEETH_HEX,
  baleen: false,
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ogre',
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
  'hit_flinch',
  'stagger',
  'death',
  'sleep',
  'roar',
  'attack_charge',
  'attack_stomp',
  'attack_claw_l',
  'attack_claw_r',
  'backstep',
]);

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.84, 0.48, 0.16]),
});

export const intelligenceTier = 'Medium';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

const _W7B_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.15, 0.2, 0.275], max: [-0.05, 0.25, 0.3] }, center: [-0.1, 0.225, 0.2875], facing: [0, 0, 1], voxelSize: 0.025, pupilShape: 'Round', irisHex: '#df9f2b', eyelidHex: '#6f5e4a', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.075, 0.2, 0.275], max: [0.175, 0.25, 0.3] }, center: [0.125, 0.225, 0.2875], facing: [0, 0, 1], voxelSize: 0.025, pupilShape: 'Round', irisHex: '#df9f2b', eyelidHex: '#6f5e4a', nocturnal: false },
]);


const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

// Foot pivots sit at [+/-10, 7, -1] vox; flat bare soles rest at y = 0 (-7 vox), mid-sole at z = +3 vox.
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_METERS, 3 * VOXEL_SIZE_METERS]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_METERS, 3 * VOXEL_SIZE_METERS]),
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
      at: Object.freeze([0, 0.475, -0.3]),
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

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier,
  eyeProfile,
  emergentActions,
  idle: 'guard',
  strideHz: 0.96,
  sway: 0.088,
  lateral: 0.026,
  counter: 0.14,
  crestLag: 0.22,
  breathHz: 0.38,
  breath: 0.009,
  curiosity: 0.14,
  windup: 0.46,
  strike: 0.22,
  recovery: 0.52,
});

const RANKS = Object.freeze(['common', 'veteran', 'elite']);
const FORMS = Object.freeze(['base', 'broad_shoulders', 'warchief', 'frostcrag']);

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ogre',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'ogre', rank: 'common', specialty: null, form: 'base', regional: 'thick_ruff' }),
    Object.freeze({ familyId: 'ogre', rank: 'common', specialty: null, form: 'broad_shoulders', regional: 'thick_ruff' }),
    Object.freeze({ familyId: 'ogre', rank: 'veteran', specialty: null, form: 'base', regional: 'thick_ruff' }),
    Object.freeze({ familyId: 'ogre', rank: 'veteran', specialty: null, form: 'broad_shoulders', regional: 'thick_ruff' }),
    Object.freeze({ familyId: 'ogre', rank: 'elite', specialty: null, form: 'warchief', regional: null }),
    Object.freeze({ familyId: 'ogre', rank: 'elite', specialty: null, form: 'frostcrag', regional: null }),
    Object.freeze({ familyId: 'ogre', rank: 'elite', specialty: null, form: 'warchief', regional: 'thick_ruff' }),
    Object.freeze({ familyId: 'ogre', rank: 'elite', specialty: null, form: 'frostcrag', regional: 'thick_ruff' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'ogre',
  speciesId: 'ogre',
  assetId: 'cfam_ogre_crag_brute',
  coveredCount: 12,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'ogre', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Heavy-bellied crag ogre brute with sloping ape-like shoulders, thick tree-trunk legs, ragged mammoth-hide breech-wrap, braided rope belt, and heavy club-like bare fists.',
    }),
    Object.freeze({
      key: 'common_broad_shoulders_plain',
      look: Object.freeze({ familyId: 'ogre', rank: 'common', specialty: null, form: 'broad_shoulders', regional: null }),
      structuralSummary: 'Massively widened hunched deltoid and trapezius muscle shelves crowned with bony shoulder ridge calluses over the standard mammoth-hide breech-wrap.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'ogre', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Battle-scarred hide with deep chest and brow slashes, hammered iron and trophy-bone gut-plate belt, iron-studded baldric, and bone-ringed rawhide forearm bracers.',
    }),
    Object.freeze({
      key: 'veteran_broad_shoulders_plain',
      look: Object.freeze({ familyId: 'ogre', rank: 'veteran', specialty: null, form: 'broad_shoulders', regional: null }),
      structuralSummary: 'Widened hunched deltoid shelves with bony shoulder calluses paired with veteran battle scars, trophy gut-plate belt, studded baldric, and bone-ringed bracers.',
    }),
    Object.freeze({
      key: 'common_base_thick_ruff',
      look: Object.freeze({ familyId: 'ogre', rank: 'common', specialty: null, form: 'base', regional: 'thick_ruff' }),
      structuralSummary: 'Alpine mountain ogre draped in a thick layered frost-pelt shaggy fur mantle and collared ruff across shoulders, bull-neck, and upper back.',
    }),
    Object.freeze({
      key: 'common_broad_shoulders_thick_ruff',
      look: Object.freeze({ familyId: 'ogre', rank: 'common', specialty: null, form: 'broad_shoulders', regional: 'thick_ruff' }),
      structuralSummary: 'Massively widened hunched deltoid shelves and bony shoulder ridges framed beneath a heavy alpine shaggy frost-pelt mantle and neck ruff.',
    }),
    Object.freeze({
      key: 'veteran_base_thick_ruff',
      look: Object.freeze({ familyId: 'ogre', rank: 'veteran', specialty: null, form: 'base', regional: 'thick_ruff' }),
      structuralSummary: 'Veteran scarred hide, trophy gut-plate belt, and bone-ringed bracers layered with the shaggy alpine frost-pelt mantle and neck ruff.',
    }),
    Object.freeze({
      key: 'veteran_broad_shoulders_thick_ruff',
      look: Object.freeze({ familyId: 'ogre', rank: 'veteran', specialty: null, form: 'broad_shoulders', regional: 'thick_ruff' }),
      structuralSummary: 'Peak alpine veteran hulk combining widened hunched deltoid shelves, bony shoulder calluses, shaggy frost-pelt mantle, scarred hide, trophy gut-plate belt, and bone-ringed bracers.',
    }),
    Object.freeze({
      key: 'elite_warchief_plain',
      look: Object.freeze({ familyId: 'ogre', rank: 'elite', specialty: null, form: 'warchief', regional: null }),
      structuralSummary: 'Ogre War-Chief elite wearing a spiked iron jaw-guard, trophy-skull shoulder pauldron, heavy riveted iron belt-buckler, and twin braided tusk-horns.',
    }),
    Object.freeze({
      key: 'elite_frostcrag_plain',
      look: Object.freeze({ familyId: 'ogre', rank: 'elite', specialty: null, form: 'frostcrag', regional: null }),
      structuralSummary: 'Frostcrag Tyrant elite with glacier-pale blue-slate hide, frosted mammoth-bone shoulder crest, icicle-crusted iron bracers, and thick tundra fur mantle.',
    }),
    Object.freeze({
      key: 'elite_warchief_thick_ruff',
      look: Object.freeze({ familyId: 'ogre', rank: 'elite', specialty: null, form: 'warchief', regional: 'thick_ruff' }),
      structuralSummary: 'Alpine Ogre War-Chief layering a shaggy frost-pelt mantle beneath the trophy-skull pauldron, spiked jaw-guard, iron belt-buckler, and braided tusk-horns.',
    }),
    Object.freeze({
      key: 'elite_frostcrag_thick_ruff',
      look: Object.freeze({ familyId: 'ogre', rank: 'elite', specialty: null, form: 'frostcrag', regional: 'thick_ruff' }),
      structuralSummary: 'Peak Frostcrag Tyrant combining glacier-pale slate hide, frosted mammoth-bone crest, icicle-crusted bracers, and double-layered alpine tundra fur ruff.',
    }),
  ]),
});

/* ==========================================================================
 * BOUNDED BONE LATTICE SCULPTING HELPER
 * ========================================================================== */

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(rawLook.rank) ? rawLook.rank : 'common';
  const form = FORMS.includes(rawLook.form) ? rawLook.form : 'base';
  return {
    familyId: rawLook.familyId ?? 'ogre',
    rank,
    specialty: null,
    form,
    regional: rawLook.regional === 'thick_ruff' ? 'thick_ruff' : null,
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
      const spine = (nodes, col, stepsPerSeg = 32, matKey = defaultMat) => {
        const mk = matKey ?? defaultMat;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - ox, y: y - oy, z: z - oz, r })),
          {
            color: typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col,
            matKey: mk,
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

function hideShade(x, y, z) {
  if (z >= 7 && Math.abs(x) <= 9 && y >= 41 && y <= 67) return ogreBellyHide(x, y, z);
  if (z <= -6 || (y + Math.abs(x)) % 9 === 0) return ogreShadowHide(x, y, z);
  return ogreOchreHide(x, y, z);
}

function ruffShade(x, y, z) {
  const stripe = Math.abs(x * 3 + y * 2 + z) % 7;
  if (stripe <= 1 || y >= 80) return alpineFrostTip(x, y, z);
  if (stripe >= 5) return alpinePeltDark(x, y, z);
  return alpinePeltMid(x, y, z);
}

/* ==========================================================================
 * BIPED CRAG OGRE RIG BUILDER (18 NODES / 17 MESH BONES, LOD0 & LOD1)
 * ========================================================================== */

function buildOgreBruteRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isElite = look.rank === 'elite';
  const isWarChief = look.form === 'warchief';
  const isFrostcrag = look.form === 'frostcrag';
  const isVeteran = look.rank === 'veteran' || isElite;
  const isBroad = look.form === 'broad_shoulders' || isWarChief || isFrostcrag;
  const hasThickRuff = look.regional === 'thick_ruff' || isFrostcrag;
  const isIronClubTyrant = look.rank === 'veteran' && look.form === 'base' && !hasThickRuff;
  const isBoulderHeaver = look.rank === 'veteran' && look.form === 'broad_shoulders' && !hasThickRuff;
  const isBoneTrophyChief = look.rank === 'veteran' && hasThickRuff;
  const skinMain = isFrostcrag ? frostHideMain : ogreOchreHide;
  const skinShadow = isFrostcrag ? frostHideShadow : ogreShadowHide;
  const skinBelly = isFrostcrag ? frostHideBelly : ogreBellyHide;
  const skinShade = isFrostcrag
    ? (x, y, z) => (y > 74 || z < -5 ? frostHideShadow(x, y, z) : frostHideMain(x, y, z))
    : hideShade;
  const furMantleShade = isFrostcrag
    ? (x, y, z) => ((Math.abs(x * 3 + z) % 5 <= 1 || y >= 80) ? tundraFurLight(x, y, z) : tundraFurMid(x, y, z))
    : ruffShade;

  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name === 'arm_R_upper' || n.name === 'arm_L_upper') {
          n.rotation.x -= 0.72 + 0.14 * Math.sin(t * 5);
          n.rotation.z += n.side * 0.32;
        }
        if (n.name === 'arm_R_lower' || n.name === 'arm_L_lower') {
          n.rotation.x -= 0.42;
        }
      } else if (clip === 'attack' || clip === 'attack_charge') {
        if (n.name === 'arm_R_upper') n.rotation.x -= 1.05 * Math.sin(t * 4.5);
        if (n.name === 'arm_R_lower') n.rotation.x -= 0.36;
        if (n.name === 'arm_L_upper') n.rotation.x -= 0.65 * Math.sin(t * 4.5 + 0.4);
      } else if (clip === 'attack_stomp') {
        if (n.name === 'leg_R_upper') n.rotation.x -= 0.46 * Math.max(0, Math.sin(t * 5));
        if (n.name === 'leg_R_lower') n.rotation.x += 0.38 * Math.max(0, Math.sin(t * 5));
      } else if (clip === 'backstep') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.35;
          n.rotation.z += n.side * 0.22;
        }
      }
    },
  });

  const part = makeBoneSculptor(r.bone);

  // 1. PELVIS ([0, 42, 0]) - Heavy hip basin, lower gut overhang, mammoth-hide breech-wrap & veteran gut-plate belt
  part('pelvis', 'root', [0, 42, 0], [-18, 28, -14], [18, 56, 19], ({ box, ellipsoid, line }) => {
    ellipsoid(0, 42, 0, 13.8, 7.2, 10.2, mammothHide);
    ellipsoid(0, 50, 2, 12.2, 6.6, 9.6, hideShade);
    ellipsoid(0, 46, 6.5, 11.4, 6.6, 8.2, ogreBellyHide);
    for (const s of [-1, 1]) {
      ellipsoid(s * 10, 40, 0, 6.8, 6.4, 6.6, mammothHide);
    }

    // Thick braided hide & rope belt
    ellipsoid(0, 44, 1.5, 14.4, 3.0, 11.4, darkRawhide);
    for (let x = -13; x <= 13; x += 2) {
      box(x, 43, 11, x + 1, 45, 13, coarseRope);
      box(x, 43, -10, x + 1, 45, -8, coarseRope);
    }

    // Ragged mammoth-hide loincloth flaps front & back
    for (let x = -8; x <= 8; x += 1) {
      const dropF = 30 + (Math.abs(x * 3 + 1) % 4);
      const dropB = 31 + (Math.abs(x * 2) % 3);
      box(x, dropF, 9, x, 42, 12, Math.abs(x) % 4 === 0 ? darkRawhide : mammothHide);
      box(x, dropB, -10, x, 42, -7, mammothHide);
    }

    // Standard buckle or Veteran trophy gut-plate belt
    if (!isVeteran) {
      box(-3, 42, 12, 3, 47, 15, hammeredIron);
      box(-1, 43, 14, 1, 46, 15, darkRawhide);
    } else {
      // Heavy hammered iron & trophy-bone gut-plate anchored over belly
      for (let y = 39; y <= 51; y += 1) {
        const halfW = y <= 41 || y >= 49 ? 7 : 9;
        for (let x = -halfW; x <= halfW; x += 1) {
          const curveZ = 14 - Math.round((x * x) / 28);
          const isRim = Math.abs(x) >= halfW - 1 || y <= 40 || y >= 50;
          box(x, y, curveZ - 2, x, y, curveZ + 1, isRim ? rustedIron : hammeredIron);
        }
      }
      // Trophy skull-bone boss and curved bone ribs on gut-plate
      ellipsoid(0, 45, 15.5, 3.6, 3.8, 2.2, agedBone);
      box(-2, 44, 17, -1, 45, 18, darkRawhide);
      box(1, 44, 17, 2, 45, 18, darkRawhide);
      for (const s of [-1, 1]) {
        line([[s * 5, 48, 14], [s * 8, 46, 12], [s * 9, 42, 11]], agedBone, 1.3);
        box(s * 7, 49, 13, s * 8, 50, 14, tarnishedBrass);
        box(s * 7, 40, 13, s * 8, 41, 14, tarnishedBrass);
        // Hanging hip bone talismans
        line([[s * 13, 43, 3], [s * 15, 38, 4], [s * 15, 33, 5]], agedBone, 1.5);
        box(s * 13, 41, 2, s * 15, 43, 5, rustedIron);
      }
      if (isWarChief) {
        // Heavy riveted iron war-chief belt-buckler shield plate
        ellipsoid(0, 45, 16.0, 7.6, 6.2, 2.6, hammeredIron, 'forged_metal');
        for (let bx = -6; bx <= 6; bx += 3) {
          box(bx, 49, 17, bx + 1, 50, 18, tarnishedBrass, 'forged_metal');
          box(bx, 40, 17, bx + 1, 41, 18, tarnishedBrass, 'forged_metal');
        }
        line([[-5, 44, 17], [0, 46, 18], [5, 44, 17]], agedBone, 'skin_living');
      }
    }
  });

  // 2. TORSO ([0, 52, 0]) - Massive protruding pot-belly, sloping ape musculature, broad_shoulders shelves & thick_ruff mantle
  part('torso', 'pelvis', [0, 52, 0], [-27, 46, -19], [27, 87, 19], ({ set, box, ellipsoid, spine, line }) => {
    // Pelvis overlap core & massive protruding gut
    ellipsoid(0, 52, 1.5, 12.6, 7.2, 10.2, skinShade);
    ellipsoid(0, 56, 6.2, 14.0, 11.0, 10.8, skinShade);
    ellipsoid(0, 54, 9.2, 11.4, 8.8, 7.6, skinBelly);

    // Barrel ribcage & hunched ape-like upper back
    spine(
      [
        [0, 52, 1.0, 11.8],
        [0, 61, 1.8, 13.4],
        [0, 69, 1.0, 13.8],
        [0, 75, -0.5, 12.2],
        [0, 79, 1.0, 8.6],
      ],
      skinShade
    );
    ellipsoid(0, 69, 0.5, 15.6, 10.0, 11.2, skinShade);
    ellipsoid(0, 75, -4.2, 13.2, 8.4, 8.4, skinShadow);

    // Heavy drooping pectoral shelves & navel crease
    for (const s of [-1, 1]) {
      ellipsoid(s * 7.5, 67, 7.5, 6.6, 5.2, 4.8, skinMain);
      ellipsoid(s * 16.5, 72, 0, 6.6, 6.4, 6.4, skinMain);
    }
    box(-1, 53, 15, 1, 54, 16, ogreShadowHide);

    // Hunched spinal ridge lumps down the back
    for (let y = 56; y <= 78; y += 4) {
      ellipsoid(0, y, -10.5, 2.6, 2.2, 2.4, ogreCallusSkin);
    }

    // Broad shoulders form: massively widened hunched deltoid & trapezius muscle shelves with bony shoulder calluses
    if (isBroad) {
      ellipsoid(0, 78, -3.0, 18.8, 7.4, 9.6, ogreShadowHide);
      for (const s of [-1, 1]) {
        ellipsoid(s * 14.0, 78, -1.0, 9.4, 6.6, 7.8, ogreOchreHide);
        ellipsoid(s * 20.5, 73, -0.5, 6.4, 6.2, 6.8, ogreOchreHide);
        // Bony shoulder ridge calluses / osteoderm crests
        for (let k = 0; k < 4; k += 1) {
          const cx = s * (12 + k * 3.2);
          const cy = 83 - k * 1.4;
          const cz = -2 + (k % 2);
          ellipsoid(cx, cy, cz, 2.4, 2.6, 2.6, ogreBoneCallus);
        }
        line([[s * 11, 82, -5], [s * 18, 80, -4], [s * 23, 75, -2]], ogreCallusSkin, 2.0);
      }
    }

    // Thick ruff regional coat: alpine mountain shaggy fur mantle & layered frost-pelt ruff
    if (hasThickRuff) {
      const spanX = isBroad ? 24 : 20;
      const topY = isBroad ? 85 : 82;
      // Thick neck-base fur collar ruff
      for (let y = 76; y <= topY; y += 1) {
        for (let z = -12; z <= 9; z += 1) {
          for (let x = -13; x <= 13; x += 1) {
            if (z > 4 && Math.abs(x) < 5) continue;
            const rad = Math.hypot(x / 12.6, (z + 1.5) / 10.4);
            if (rad >= 0.64 && rad <= 1.06) {
              set(x, y, z, furMantleShade(x, y, z));
            }
          }
        }
      }
      // Shaggy shoulder mantle drape & tiered back pelt
      for (let z = -14; z <= 7; z += 1) {
        for (let x = -spanX; x <= spanX; x += 1) {
          if (z > 3 && Math.abs(x) < 9) continue;
          const dist = Math.hypot(x / spanX, (z + 3) / 11);
          if (dist > 1.05) continue;
          const arch = (isBroad ? 81 : 79) - Math.round(0.24 * Math.abs(x) + (z < -6 ? 2 : 0));
          const shaggy = (Math.abs(x * 5 + z * 3) % 3);
          for (let t = 0; t <= 3 + shaggy; t += 1) {
            set(x, arch - t, z, furMantleShade(x, arch - t, z));
          }
        }
      }
      // Layered shaggy dorsal pelt hanging across upper back
      for (let x = -17; x <= 17; x += 1) {
        const tuft = Math.round(2.0 * Math.sin(x * 0.55));
        const hem = 56 + (Math.abs(x * 3 + 2) % 5);
        for (let y = hem; y <= 77; y += 1) {
          const backZ = -11 - Math.round(((77 - y) / 21) * 3.5) + tuft;
          box(x, y, backZ - 2, x, y, backZ, furMantleShade(x, y, backZ));
        }
      }
    }

    // Veteran torso upgrades: scarred hide & iron-studded leather baldric
    if (isVeteran) {
      line([[-10, 74, 10], [-2, 66, 13], [6, 58, 14]], ogreScarHide, 1.5);
      line([[8, 72, -10], [1, 64, -12], [-7, 57, -11]], ogreScarHide, 1.4);
      line([[-14, 77, 6], [-4, 67, 12], [6, 58, 14], [12, 52, 10]], darkRawhide, 1.9);
      line([[-14, 77, -6], [-3, 67, -12], [10, 54, -10]], darkRawhide, 1.9);
      for (const [sx, sy, sz] of [[-9, 73, 9], [-3, 67, 13], [4, 60, 14]]) {
        box(sx - 1, sy - 1, sz, sx + 1, sy + 1, sz + 2, hammeredIron, 'forged_metal');
        set(sx, sy, sz + 2, tarnishedBrass, 'forged_metal');
      }
    }
    if (isBoulderHeaver) {
      // Massive crag granite boulder lashed onto dorsal rope-sling across ogre's hunched upper back!
      ellipsoid(0, 74, -13.5, 9.6, 8.8, 7.2, cragStone, 'stone');
      ellipsoid(-4, 78, -15.0, 5.2, 4.6, 4.2, cragStoneDark, 'stone');
      line([[-12, 76, 4], [-8, 78, -16], [8, 78, -16], [12, 76, 4]], coarseRope, 1.5, 'thatch');
    } else if (isIronClubTyrant) {
      // Spiked riveted iron war-pauldrons flanking both deltoid shelves
      for (const s of [-1, 1]) {
        ellipsoid(s * 20, 79, -1, 6.2, 4.6, 7.0, hammeredIron, 'forged_metal');
        line([[s * 20, 82, -1], [s * 24, 87, -2]], rustedIron, 1.4, 'forged_metal');
      }
    } else if (isBoneTrophyChief) {
      // Towering horned mammoth-skull trophy lashed to left shoulder & rib necklace across chest
      ellipsoid(-18, 82, 0, 5.8, 5.2, 6.4, agedBone, 'ashlar');
      line([[-21, 84, 3], [-26, 87, 8]], agedBone, 1.6, 'ashlar');
      line([[-15, 84, 3], [-12, 87, 8]], agedBone, 1.5, 'ashlar');
      for (const sx of [-7, -3, 1, 5, 9]) {
        line([[sx, 76, 8], [sx, 70, 11]], agedBone, 1.1, 'ashlar');
      }
    } else if (isWarChief) {
      // Ogre War-Chief: oversized horned trophy-skull shoulder pauldron + spiked iron right pauldron & war-collar
      ellipsoid(-19, 80, 0, 6.8, 5.6, 6.8, agedBone, 'skin_living');
      box(-22, 79, 5, -20, 81, 7, darkRawhide);
      box(-17, 79, 5, -15, 81, 7, darkRawhide);
      line([[-21, 82, 2], [-26, 86, 6]], agedBone, 1.6, 'skin_living');
      line([[-16, 82, 2], [-13, 86, 6]], agedBone, 1.5, 'skin_living');
      ellipsoid(19, 79, 0, 6.4, 4.8, 6.8, hammeredIron, 'forged_metal');
      line([[18, 82, -1], [23, 86, -2]], rustedIron, 1.5, 'forged_metal');
      line([[22, 81, 3], [26, 84, 5]], hammeredIron, 1.2, 'forged_metal');
      for (const sx of [-6, -2, 2, 6]) {
        box(sx - 1, 75, 9, sx + 1, 78, 12, tarnishedBrass, 'forged_metal');
      }
    } else if (isFrostcrag) {
      // Frostcrag Tyrant: frosted mammoth-bone shoulder crest arching over tundra mantle with glacier ice spikes
      for (const s of [-1, 1]) {
        ellipsoid(s * 17, 81, -1, 6.4, 4.8, 6.6, frostBone, 'skin_living');
        line([[s * 15, 83, -2], [s * 22, 86, -3]], frostBone, 2.0, 'skin_living');
        line([[s * 19, 83, 1], [s * 24, 86, 4]], glacierIce, 1.4, 'ice');
        line([[s * 12, 83, -6], [s * 16, 86, -11]], glacierIceTip, 1.3, 'ice');
      }
      box(-8, 76, 8, 8, 81, 11, frostIron, 'skin_living');
      box(-3, 77, 10, 3, 80, 12, glacierIce, 'ice');
      if (look.regional === 'thick_ruff') {
        // Extra layered blizzard-pelt dorsal tail & high alpine fur collar crest for regional thick_ruff
        for (let x = -14; x <= 14; x += 1) {
          const fringe = 48 + (Math.abs(x * 3) % 4);
          box(x, fringe, -17, x, 58, -14, tundraFurLight, 'skin_living');
        }
        box(-11, 82, -13, 11, 86, -8, tundraFurMid, 'skin_living');
      }
    }
  });

  // 3. NECK_0 ([0, 78, 1]) - Thick forward-pitched bull neck
  part('neck_0', 'torso', [0, 78, 1], [-12, 72, -10], [12, 90, 12], ({ ellipsoid, spine }) => {
    ellipsoid(0, 78, 1, 8.6, 6.2, 8.0, skinShade);
    spine(
      [
        [0, 77, 0.5, 8.4],
        [0, 81, 1.8, 7.6],
        [0, 84, 3.0, 7.4],
      ],
      skinShade
    );
    ellipsoid(0, 84, 3, 7.4, 5.8, 7.2, skinShade);
    ellipsoid(0, 81, -5.5, 4.2, 4.2, 3.8, skinShadow);
    if (hasThickRuff) {
      ellipsoid(0, 78, -1.5, 10.6, 4.2, 8.6, furMantleShade);
    }
  });

  // 4. HEAD ([0, 84, 3]) - Bull-necked cranium, heavy brow, deeply vaulted oral cavity & sealed dark pharynx
  part('head', 'neck_0', [0, 84, 3], [isWarChief ? -18 : -14, 79, -9], [isWarChief ? 18 : 14, isWarChief || isFrostcrag ? 109 : 102, 22], ({ set, box, clear, ellipsoid, spine, line }) => {
    ellipsoid(0, 84, 3, 7.4, 5.8, 7.2, skinShade);

    // Heavy low-domed ogre cranium & thick jowls
    ellipsoid(0, 92, 2.5, 9.8, 8.8, 9.6, skinShade);
    ellipsoid(0, 97, 0.5, 7.8, 4.6, 7.4, skinShadow);
    for (const s of [-1, 1]) {
      ellipsoid(s * 7.2, 90, 6.5, 4.8, 4.4, 5.0, skinMain);
      ellipsoid(s * 9.5, 91, 3.0, 4.2, 4.2, 4.2, skinShadow);
      ellipsoid(s * 5.0, 86, 5.5, 4.6, 4.4, 4.6, skinShadow);
    }
    box(-7, 82, 0, 7, 92, 10, skinShadow);

    // Upper snout & broad flattened nose bridge
    for (let z = 10; z <= 20; z += 1) {
      const t = (z - 10) / 10;
      const hw = Math.round(7.6 - 2.4 * t);
      const topY = Math.round(95.0 - 2.4 * t);
      box(-hw, 87, z, hw, topY, z, skinMain);
    }

    // Broad bulbous ogre nose with flared nostrils
    ellipsoid(0, 92.0, 18.5, 3.6, 2.6, 3.0, isFrostcrag ? skinShadow : ogreCallusSkin);
    for (const s of [-1, 1]) {
      box(s * 2, 90, 19, s * 3, 91, 20, skinShadow);
      set(s * 2, 90, 20, THROAT_HEX);
    }

    // Heavy overhanging ape-like brow ridge & clearly readable deep-set amber Option B eyes
    for (const s of [-1, 1]) {
      const x0 = Math.min(s * 3, s * 6);
      const x1 = Math.max(s * 3, s * 6);
      spine(
        [
          [0, 96.0, 14.5, 2.4],
          [s * 5.0, 96.5, 13.5, 2.4],
          [s * 8.8, 95.0, 9.5, 2.2],
        ],
        isFrostcrag ? skinShadow : ogreCallusSkin
      );
      // Clear forward snout aperture so eyes are unobstructed from +Z front closeup
      clear(x0, 91, 16, x1, 95, 22);
      // Solid dark orbital backing wall (z = 16)
      box(x0, 92, 16, x1, 95, 16, EYE_PUPIL_HEX);
      // Lower eyelid rim (y = 91..92) & upper brow eyelid rim (y = 95)
      box(x0, 91, 17, x1, 92, 19, isFrostcrag ? skinShadow : ogreCallusSkin, 'eyelid_skin');
      box(x0, 95, 17, x1, 95, 20, isFrostcrag ? skinShadow : ogreCallusSkin, 'eyelid_skin');
      // Amber or glacier-cyan cornea aligned cleanly on y = 93..94 (survives both LOD0 and LOD1 downsample)
      box(x0, 93, 17, x1, 94, 19, isFrostcrag ? FROST_EYE_HEX : EYE_SCLERA_HEX, 'eye_cornea');
      // Crisp dark pupil & catchlight
      box(s * 4, 93, 19, s * 4, 94, 19, EYE_PUPIL_HEX, 'eye_cornea');
      set(s * 5, 94, 19, 0xfaf5e4, 'eye_cornea');
    }

    // Carve lower aperture under upper jaw so open mouth rays clear cleanly
    clear(-13, 79, 11, 13, 86, 22);

    // Sculpt deeply vaulted arched palate with palatal rugae & gum arch (oralCavityIntegrityAudit roof sigma > 1.1)
    for (let z = 11; z <= 20; z += 1) {
      const outerHw = z <= 14 ? 6 : z <= 17 ? 5 : 4;
      const innerHw = outerHw - 1;
      for (let x = -innerHw; x <= innerHw; x += 1) {
        const ax = Math.abs(x);
        const rugae = (z % 2 === 0 && ax <= 1) ? 1 : 0;
        const arch = ax === 0 ? 4.8 : ax === 1 ? 3.2 : ax === 2 ? 1.2 : 0;
        const slope = (z - 11) * 0.24;
        const vault = z >= 19 ? 0 : Math.max(0, Math.round(arch - slope + rugae));
        if (vault > 0) {
          clear(x, 87, z, x, 87 + vault - 1, z);
          set(x, 87 + vault, z, PALATE_HEX);
          set(x, 87 + vault + 1, z, ogreOchreHide);
        } else {
          set(x, 87, z, z >= 19 ? ogreOchreHide : GUM_HEX);
        }
      }
      set(-outerHw, 87, z, z >= 19 ? ogreOchreHide : GUM_HEX);
      set(outerHw, 87, z, z >= 19 ? ogreOchreHide : GUM_HEX);
    }
    box(-3, 87, 20, 3, 89, 20, ogreOchreHide);

    // Upper teeth & blunt canines
    for (const s of [-1, 1]) {
      box(s * 5, 85, 13, s * 5, 87, 14, TEETH_HEX);
      box(s * 4, 85, 16, s * 4, 87, 17, TEETH_HEX);
      box(s * 2, 85, 13, s * 2, 87, 13, TEETH_HEX);
      box(s * 2, 86, 17, s * 2, 87, 17, TEETH_HEX);
      box(s * 1, 86, 19, s * 1, 87, 19, TEETH_HEX);
    }

    // Sealed dark pharynx wall backing all open-mouth raycasts
    box(-6, 82, 6, 6, 91, 10, THROAT_HEX);

    // Veteran facial scar & riveted iron brow band
    if (isVeteran) {
      line([[-7, 98, 9], [-2, 95, 13], [3, 92, 14]], ogreScarHide, 1.4);
      for (let z = -5; z <= 12; z += 1) {
        for (let x = -9; x <= 9; x += 1) {
          const rad = Math.hypot(x / 9.2, (z - 2.5) / 9.0);
          if (rad >= 0.80 && rad <= 1.06) {
            box(x, 96, z, x, 98, z, darkRawhide);
          }
        }
      }
      box(-3, 96, 11, 3, 99, 13, isFrostcrag ? frostIron : hammeredIron, isFrostcrag ? 'skin_living' : 'forged_metal');
      box(-1, 97, 13, 1, 98, 13, isFrostcrag ? glacierIce : tarnishedBrass, isFrostcrag ? 'ice' : 'forged_metal');
    }
    if (isWarChief) {
      // Twin braided tusk-horns arching symmetrically upward from skull brow
      for (const s of [-1, 1]) {
        spine([
          [s * 7, 96, 5, 2.5],
          [s * 12, 100, 7, 2.2],
          [s * 16, 105, 9, 1.5],
        ], agedBone, 24, 'skin_living');
        box(s < 0 ? -13 : 10, 98, 5, s < 0 ? -10 : 13, 101, 8, warChiefLeather, 'skin_living');
        box(s < 0 ? -10 : 8, 96, 4, s < 0 ? -8 : 10, 98, 6, tarnishedBrass, 'forged_metal');
      }
      box(-4, 99, 10, 4, 101, 12, hammeredIron, 'forged_metal');
      box(-1, 100, 11, 1, 102, 12, rustedIron, 'forged_metal');
    } else if (isFrostcrag) {
      // Jagged glacier ice-shard brow crown
      for (const [cx, cy, cz, ch] of [[-5, 98, 7, 3], [0, 99, 8, 4], [5, 98, 7, 3]]) {
        box(cx - 1, cy, cz - 1, cx + 1, cy + ch, cz + 1, glacierIce, 'ice');
      }
    }
  });

  // 5. JAW ([0, 86, 6]) - Concealed condyle, protruding underbite jaw, U-trough, grooved tongue & blunt lower tusks
  part('jaw', 'head', [0, 86, 6], [-9, 79, 4], [9, 92, 23], ({ set, box, ellipsoid }) => {
    // Concealed rear condyle inside head cheek/throat envelope
    box(-4, 84, 4, 4, 88, 7, GUM_HEX);
    ellipsoid(0, 86, 6, 4.4, 2.8, 2.4, skinShadow);

    // Heavy protruding underbite mandible extending to z = 22
    for (let z = 8; z <= 22; z += 1) {
      const hw = z <= 14 ? 6 : z <= 18 ? 5 : z <= 20 ? 4 : 3;
      const botY = z <= 12 ? 81 : z <= 19 ? 80 : 81;

      for (let x = -hw; x <= hw; x += 1) {
        const ax = Math.abs(x);
        const onRim = ax >= hw - 1 || z >= 21;
        if (onRim) {
          box(x, botY, z, x, 85, z, z >= 19 ? skinMain : skinShade);
          set(x, 86, z, z >= 18 || ax >= hw - 1 ? skinMain : GUM_HEX);
        } else {
          box(x, botY, z, x, botY + 1, z, skinBelly);
          if (ax === 0) {
            const grooveTop = z <= 14 ? 84 : 83;
            box(x, botY + 2, z, x, grooveTop, z, TONGUE_HEX);
          } else if (ax === 1) {
            const lobeTop = z <= 15 ? 85 : 84;
            box(x, botY + 2, z, x, lobeTop, z, TONGUE_HEX);
          } else {
            box(x, botY + 2, z, x, 84, z, TONGUE_HEX);
            box(x, 85, z, x, 86, z, GUM_HEX);
          }
        }
      }
    }

    // Thick blunt lower ogre tusks jutting upward from underbite rim
    const tuskTop = isVeteran ? 91 : 90;
    for (const s of [-1, 1]) {
      box(s * 4, 86, 18, s * 4, tuskTop, 20, TEETH_HEX);
      box(s * 3, 86, 19, s * 3, tuskTop - 1, 20, TEETH_HEX);
      box(s * 2, 86, 15, s * 2, 88, 16, TEETH_HEX);
      box(s * 1, 86, 19, s * 1, 87, 20, TEETH_HEX);
    }
    if (isWarChief) {
      // Spiked riveted iron jaw-guard wrapped around lower outer mandible (clear of oral opening)
      box(-6, 79, 17, 6, 84, 22, hammeredIron, 'forged_metal');
      box(-7, 80, 12, -5, 84, 18, hammeredIron, 'forged_metal');
      box(5, 80, 12, 7, 84, 18, hammeredIron, 'forged_metal');
      for (const sx of [-4, 0, 4]) {
        box(sx, 81, 22, sx, 83, 23, rustedIron, 'forged_metal');
      }
      box(-2, 80, 22, 2, 82, 23, tarnishedBrass, 'forged_metal');
    }
  });

  // 6-17. PAIRED EARS, ARMS, FOREARMS/FISTS, THIGHS, CALVES & BROAD BARE FEET
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Thick stubby cauliflower ogre ears
    const earLoX = s < 0 ? -16 : 6;
    const earHiX = s < 0 ? -6 : 16;
    part('ear_' + side, 'head', [s * 9, 91, 3], [earLoX, 86, -3], [earHiX, 96, 7], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 9, 91, 3, 3.8, 3.8, 3.6, skinMain);
      spine(
        [
          [s * 9, 91, 3, 2.8],
          [s * 12.5, 92, 1.5, 2.6],
          [s * 14.5, 91.5, 0, 2.1],
        ],
        skinMain
      );
      box(s * 11, 89, 0, s * 13, 92, 2, skinShadow);
      if (isVeteran && s > 0) {
        box(s * 12, 88, 0, s * 13, 90, 2, tarnishedBrass);
      }
    });

    // Upper Arm: massive ape-like biceps & deltoid cap
    const armUpLoX = s < 0 ? -31 : 10;
    const armUpHiX = s < 0 ? -10 : 31;
    part('arm_' + side + '_upper', 'torso', [s * 17, 72, 0], [armUpLoX, 46, -10], [armUpHiX, 82, 10], ({ box, ellipsoid, spine, line }) => {
      const deltRx = isBroad ? 7.6 : 6.4;
      const deltRy = isBroad ? 7.0 : 6.2;
      ellipsoid(s * 17, 72, 0, deltRx, deltRy, 6.6, skinMain);
      if (isBroad) {
        ellipsoid(s * 21.5, 73, -0.5, 6.2, 6.2, 6.4, skinMain);
        ellipsoid(s * 23.0, 77.5, -1.0, 3.0, 2.6, 3.0, isFrostcrag ? frostBone : ogreBoneCallus);
      }
      spine(
        [
          [s * 17.5, 72, 0, 6.0],
          [s * 20.0, 62, 1.0, 5.8],
          [s * 22.0, 52, 2.0, 5.6],
        ],
        skinShade
      );
      ellipsoid(s * 22, 52, 2, 5.6, 5.6, 5.6, skinShadow);

      if (hasThickRuff) {
        for (let z = -7; z <= 6; z += 1) {
          for (let dx = 0; dx <= (isBroad ? 10 : 7); dx += 1) {
            const x = s * (15 + dx);
            const yTop = (isBroad ? 79 : 77) - Math.round(dx * 0.65);
            box(x, yTop - 4, z, x, yTop, z, furMantleShade(x, yTop, z));
          }
        }
      }

      if (isVeteran) {
        line([[s * 17, 67, 5], [s * 21, 61, 6]], ogreScarHide, 1.4);
        ellipsoid(s * 20, 61, 1.0, 6.2, 2.6, 6.2, darkRawhide);
        box(s * 25, 60, -1, s * 26, 62, 2, isFrostcrag ? frostIron : rustedIron, 'skin_living');
      }
    });

    // Lower Arm & Club-like Bare Fist (+ gripped heavy war-club / femur maul on high-tier variants!)
    const armLoX = s < 0 ? -31 : 15;
    const armHiX = s < 0 ? -15 : 31;
    const armHiZ = (isIronClubTyrant || isBoneTrophyChief) && s > 0 ? 34 : 14;
    const armLoZ = (isIronClubTyrant || isBoneTrophyChief) && s > 0 ? -14 : -6;
    part('arm_' + side + '_lower', 'arm_' + side + '_upper', [s * 22, 52, 2], [armLoX, 24, armLoZ], [armHiX, 59, armHiZ], ({ box, ellipsoid, spine, line }) => {
      ellipsoid(s * 22, 52, 2, 5.6, 5.6, 5.6, skinShadow);
      spine(
        [
          [s * 22.0, 52, 2.0, 5.4],
          [s * 22.8, 43, 4.2, 5.2],
          [s * 23.0, 34, 6.5, 5.3],
        ],
        skinShade
      );

      // Veteran bone-ringed bracers / Frostcrag icicle-crusted iron bracers
      if (isFrostcrag) {
        spine(
          [
            [s * 22.4, 49, 3.0, 6.0],
            [s * 22.9, 38, 5.5, 6.0],
          ],
          frostIron,
          24,
          'skin_living'
        );
        for (const [by, bz, span] of [[47, 3.4, 3], [42, 4.8, 4], [37, 6.0, 3]]) {
          ellipsoid(s * 22.8, by, bz, 6.6, 1.4, 6.6, glacierIce, 'ice');
          line([[s * 28, by, bz], [s * (28 + span * 0.5), by - 3, bz + 1]], glacierIceTip, 1.0, 'ice');
        }
      } else if (isVeteran) {
        spine(
          [
            [s * 22.4, 48, 3.0, 5.8],
            [s * 22.9, 39, 5.4, 5.7],
          ],
          darkRawhide
        );
        for (const [by, bz] of [[46, 3.5], [42, 4.6], [38, 5.7]]) {
          ellipsoid(s * 22.8, by, bz, 6.2, 1.3, 6.2, agedBone);
        }
        box(s * 27, 40, 3, s * 29, 46, 6, hammeredIron, 'skin_living');
      } else {
        ellipsoid(s * 22.8, 40, 5.0, 5.6, 2.4, 5.6, coarseRope);
      }

      // Massive club-like bare ogre fist with thick gnarled knuckles & curled fingers
      ellipsoid(s * 23.0, 30.5, 7.2, 5.2, 4.6, 5.4, skinShadow);
      // Heavy thumb tucked along inner front
      ellipsoid(s * 19.2, 30.0, 10.2, 2.6, 2.6, 3.2, skinMain);
      box(s * 18, 29, 11, s * 19, 31, 12, isFrostcrag ? frostBone : ogreBoneCallus);
      // Curled club fingers & knuckle ridges
      for (const fz of [5, 7, 9, 11]) {
        box(s * 21, 26, fz, s * 26, 29, fz + 1, skinMain);
        box(s * 25, 28, fz, s * 27, 30, fz + 1, skinShadow);
      }
      if (isIronClubTyrant && s > 0) {
        // Massive iron-studded gnarled log war-club gripped in right fist!
        spine([[23, 30, -10, 2.1], [23, 30, 18, 2.8], [23, 31, 30, 5.2]], knottedTimber, 32, 'timber');
        for (const [sx, sy, sz] of [[18, 31, 26], [28, 31, 26], [23, 36, 28], [23, 26, 28], [23, 31, 33]]) {
          box(sx - 1, sy - 1, sz - 1, sx + 1, sy + 1, sz + 1, hammeredIron, 'forged_metal');
        }
      } else if (isBoneTrophyChief && s > 0) {
        // Colossal carved mammoth-femur bone war-maul gripped in right fist!
        spine([[23, 30, -10, 2.2], [23, 30, 22, 3.0], [23, 31, 30, 4.8]], agedBone, 32, 'ashlar');
        ellipsoid(20, 31, 31, 3.4, 3.6, 3.2, agedBone, 'ashlar');
        ellipsoid(26, 31, 31, 3.4, 3.6, 3.2, agedBone, 'ashlar');
      }
    });

    // Upper Leg: massive tree-trunk thigh
    const legUpLoX = s < 0 ? -19 : 2;
    const legUpHiX = s < 0 ? -2 : 19;
    part('leg_' + side + '_upper', 'pelvis', [s * 10, 40, 0], [legUpLoX, 17, -9], [legUpHiX, 47, 10], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 10, 40, 0, 6.8, 6.4, 6.6, isFrostcrag ? tundraFurMid : mammothHide);
      spine(
        [
          [s * 10, 40, 0, 6.6],
          [s * 10, 31, 1.2, 6.1],
          [s * 10, 23, 2.0, 5.8],
        ],
        skinShade
      );
      spine(
        [
          [s * 10, 39, 0, 7.0],
          [s * 10, 33, 1.0, 6.4],
        ],
        isFrostcrag ? tundraFurMid : mammothHide
      );
      ellipsoid(s * 10, 23, 2, 5.8, 5.8, 5.8, skinMain);

      if (isVeteran) {
        box(s * 13, 27, -3, s * 16, 36, 4, darkRawhide);
        box(s * 9, 22, 6, s * 13, 27, 8, isFrostcrag ? frostIron : rustedIron, 'skin_living');
      }
    });

    // Lower Leg: columnar tree-trunk calf & ankle
    const legLoX = s < 0 ? -18 : 2;
    const legHiX = s < 0 ? -2 : 18;
    part('leg_' + side + '_lower', 'leg_' + side + '_upper', [s * 10, 23, 2], [legLoX, 2, -8], [legHiX, 30, 10], ({ ellipsoid, spine }) => {
      ellipsoid(s * 10, 23, 2, 5.7, 5.7, 5.7, skinMain);
      spine(
        [
          [s * 10, 23, 2.0, 5.5],
          [s * 10, 15, 0.5, 5.1],
          [s * 10, 7, -1.0, 5.0],
        ],
        skinShade
      );
      spine(
        [
          [s * 10, 16, 0.6, 5.4],
          [s * 10, 10, -0.4, 5.3],
        ],
        isFrostcrag ? tundraFurLight : (isVeteran ? darkRawhide : coarseRope)
      );
      ellipsoid(s * 10, 7, -1, 5.0, 5.0, 5.0, skinShadow);
    });

    // Broad Flat Bare Ogre Foot grounded solidly at minY = 0 (footGap = 0)
    const footLoX = s < 0 ? -18 : 2;
    const footHiX = s < 0 ? -2 : 18;
    part('foot_' + side, 'leg_' + side + '_lower', [s * 10, 7, -1], [footLoX, 0, -8], [footHiX, 13, 14], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 10, 7, -1, 4.9, 4.9, 4.9, skinShadow);
      // Thick calloused flat sole grounded across y = 0..1
      box(s * 10 - 5, 0, -6, s * 10 + 5, 1, 8, skinShadow);
      box(s * 10 - 5, 1, -6, s * 10 + 5, 4, 7, skinMain);
      box(s * 10 - 4, 4, -5, s * 10 + 4, 6, 4, skinMain);
      // Four stubby broad bare ogre toes with horn toenails grounded at y = 0
      for (const dx of [-4, -1, 1, 4]) {
        const tx = s * 10 + dx;
        const reach = Math.abs(dx) <= 1 ? 12 : 11;
        spine(
          [
            [tx, 2, 6, 1.8],
            [tx, 1, reach - 1, 1.6],
          ],
          skinMain
        );
        box(tx - 1, 0, 6, tx + 1, 2, reach - 1, skinMain);
        box(tx - 1, 0, reach - 1, tx + 1, 1, reach + 1, isFrostcrag ? frostBone : ogreBoneCallus);
      }
    });
  }

  const handle = r.complete();
  handle.motionFit = MOTION_FIT;
  handle.object3D.userData.voxelStats = handle.stats;
  handle.object3D.userData.familyLook = look;
  return handle;
}

/* ==========================================================================
 * PURE-DATA DETACHABLE GEAR SCULPTOR (NO DISPLAY STAND, SOCKET-LOCAL)
 * ========================================================================== */

export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;

  if (itemId === 'ogre_stone_maul') {
    const vs = 0.022;
    const g = grid(24, 72, 26, vs);
    // Bone pommel cap at haft base
    g.box(9, 2, 10, 14, 6, 15, agedBone);
    // Heavy gnarled timber haft
    g.sculptTaperedSpine(
      [
        { x: 11.5, y: 6, z: 12.5, r: 2.6 },
        { x: 11.5, y: 24, z: 12.5, r: 2.8 },
        { x: 11.5, y: 44, z: 12.5, r: 3.1 },
        { x: 11.5, y: 66, z: 12.5, r: 2.8 },
      ],
      {
        color: (x, y, z) => (y >= 12 && y <= 26 && y % 3 === 0 ? darkRawhide(x, y, z) : knottedTimber(x, y, z)),
        stepsPerSeg: 28,
      }
    );
    // Jagged crag-stone slab head bound with iron & rawhide
    for (let y = 45; y <= 65; y += 1) {
      for (let z = 3; z <= 22; z += 1) {
        const taper = Math.abs(y - 55) / 11;
        const hw = Math.max(4, Math.round(9.5 - taper * 2.5 - (Math.abs(z - 12) > 7 ? 2 : 0)));
        for (let x = 12 - hw; x <= 12 + hw; x += 1) {
          const chiseled = (x + y + z) % 7 === 0;
          g.set(x, y, z, chiseled ? cragStoneDark(x, y, z) : cragStone(x, y, z));
        }
      }
    }
    // Iron binding collars & rawhide cross-lashings
    g.box(4, 48, 9, 19, 51, 16, rustedIron);
    g.box(4, 59, 9, 19, 62, 16, hammeredIron);
    g.box(8, 43, 9, 15, 46, 16, darkRawhide);
    g.box(9, 65, 10, 14, 68, 15, darkRawhide);
    g.pruneFloatingVoxels({ policy: 'largest_component' });

    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'feet_bottom_center' });
    return Object.freeze({
      itemId,
      socketId: 'hand.R',
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  if (itemId === 'ogre_bone_gutplate') {
    const vs = 0.022;
    const g = grid(34, 24, 18, vs);
    const cx = 17;
    const cy = 12;
    // Curved hammered iron plate with rusted rim
    for (let y = 3; y <= 21; y += 1) {
      const halfW = y <= 5 || y >= 19 ? 11 : 14;
      for (let x = cx - halfW; x <= cx + halfW; x += 1) {
        const dx = x - cx;
        const curveZ = 11 - Math.round((dx * dx) / 34);
        const rim = Math.abs(dx) >= halfW - 1 || y <= 4 || y >= 20;
        g.box(x, y, curveZ - 2, x, y, curveZ + 1, rim ? rustedIron : hammeredIron);
      }
    }
    // Central skull-bone trophy boss & flanking tusk-bone ribs
    g.ellipsoid(cx, cy, 13, 4.5, 4.8, 2.6, agedBone);
    g.box(cx - 2, cy - 1, 14, cx - 1, cy + 1, 16, darkRawhide);
    g.box(cx + 1, cy - 1, 14, cx + 2, cy + 1, 16, darkRawhide);
    for (const s of [-1, 1]) {
      g.box(cx + s * 7, 6, 9, cx + s * 11, 18, 12, agedBone);
      g.box(cx + s * 12, 10, 5, cx + s * 15, 14, 9, darkRawhide);
      g.box(cx + s * 8, 18, 10, cx + s * 10, 19, 12, tarnishedBrass);
      g.box(cx + s * 8, 5, 10, cx + s * 10, 6, 12, tarnishedBrass);
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });

    const meshGrid = step > 1 ? g.downsample(step) : g;
    const mesh = meshGrid.meshWithBakedAO({ pivotOrigin: 'center' });
    return Object.freeze({
      itemId,
      socketId: 'torso.belt',
      buffers: mesh.buffers,
      bounds: mesh.bounds,
      stats: mesh.stats,
    });
  }

  throw new RangeError(`Unsupported ogre detachable gear itemId: ${String(itemId)}`);
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR & EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.7125, y: 0, z: -0.4375 }),
  max: Object.freeze({ x: 0.7125, y: 2.55, z: 0.4375 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: 'col_cfam_ogre_crag_brute',
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: 'cfam_ogre_crag_brute',
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'hand.R',
    parentBoneId: 'arm_R_lower',
    position: Object.freeze({ x: 0.025, y: -0.55, z: 0.125 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'hand.L',
    parentBoneId: 'arm_L_lower',
    position: Object.freeze({ x: -0.025, y: -0.55, z: 0.125 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.475, z: -0.3 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'torso.belt',
    parentBoneId: 'pelvis',
    position: Object.freeze({ x: 0, y: 0.05, z: 0.325 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: 'cfam_ogre_crag_brute',
  name: '岩窟食人魔蛮卒',
  nameEn: 'Crag Ogre Brute',
  lore: '盘踞于丘陵峡谷与高寒岩窟的重腹食人魔蛮卒与老练霸主，双臂粗长如杵，常以咆哮驱逐闯入巢穴与储粮窖的猎手，挥拳与冲撞足以震裂岩地。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'ogre',
    'biped',
    'hills',
    'cavern',
    'canyon',
    'alpine_mountain',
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
    sharedMaterialKeys: Object.freeze(['skin_living', 'stone', 'forged_metal', 'timber', 'ashlar', 'thatch', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: 'icon_cfam_ogre_crag_brute',
    assetId: 'cfam_ogre_crag_brute',
    track: 'atlas',
    projection: 'orthographic',
    geometryId: 'geo_cfam_ogre_crag_brute',
    azimuthDeg: 34,
    elevationDeg: 20,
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
  eyeSockets,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    eyeProfile,
    intelligenceTier,
    emergentActions,
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: 'cfam_ogre_crag_brute',
      stature: 2.55,
      shoulderWidth: 1.15,
      chestDepth: 0.725,
      waistWidth: 0.825,
      hipWidth: 0.775,
      armLength: 1.2,
      legLength: 1.0,
      headScale: 1.25,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 5,
    maxHp: 68,
    ac: 12,
    speed: 8.0,
    abilities: Object.freeze({ STR: 19, DEX: 8, CON: 16, INT: 5, WIS: 7, CHA: 7 }),
    actions: Object.freeze(['crag_fist_slam', 'bellowing_roar', 'juggernaut_charge']),
    xpReward: 450,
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
        return buildOgreBruteRig(ASSET_ENTRY.id, { look: seededLook });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
    inst.sizeTier = 'large';
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildOgreBruteRig(ASSET_ENTRY.id, ctx);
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
