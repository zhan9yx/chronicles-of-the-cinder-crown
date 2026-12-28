/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_spider_cave.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 6 (Cavern Weaver Spider).
 *
 * Implements the V3.2 Mastercraft articulated arachnid model for the hostile
 * cave spider family (`cave_spider` / `cave_spider`), covering all 4 canonical
 * structural looks: ranks `['adult', 'young']` x forms `['base', 'long_spinneret']`.
 */

import { sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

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
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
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
      eyelidHex: "#2e2624",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: "#ff7c44",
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
        -0.06,
        0.045,
        0.135
      ],
      "max": [
        -0.03,
        0.075,
        0.165
      ]
    },
    "center": [
      -0.045,
      0.06,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "Compound",
    "irisHex": "#ff7c44",
    "eyelidHex": "#3a323e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff7c44",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03,
        0.045,
        0.135
      ],
      "max": [
        0.06,
        0.075,
        0.165
      ]
    },
    "center": [
      0.045,
      0.06,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "Compound",
    "irisHex": "#ff7c44",
    "eyelidHex": "#3a323e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff7c44",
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


const VOXEL_SIZE_METERS = 0.015;

export const eyeProfile = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.62,
  moodTint: Object.freeze([0.92, 0.18, 0.18]),
});

export const intelligenceTier = 'Instinct';

export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L_1_upper', 'leg_L_1_lower']),
      at: Object.freeze([-0.248, -0.54, 0.204]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R_1_upper', 'leg_R_1_lower']),
      at: Object.freeze([0.259, -0.54, 0.203]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L_4_upper', 'leg_L_4_lower']),
      at: Object.freeze([-0.221, -0.57, -0.218]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R_4_upper', 'leg_R_4_lower']),
      at: Object.freeze([0.229, -0.57, -0.218]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, 0.165]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

/* ==========================================================================
 * DIRECTIONAL MICRO-VOXEL SURFACE PALETTES & ORAL / OCULAR CONSTANTS
 * ========================================================================== */

const PALETTES = Object.freeze({
  adult: Object.freeze({
    carapaceDark: paint('scale', 0x222633),
    carapaceMid: paint('scale', 0x333a4d),
    carapaceHighlight: paint('scale', 0x4b5570),
    sternumPlate: paint('ashlar', 0x2b2d38),
    abdomenBase: paint('scale', 0x242736),
    abdomenStripe: paint('plaster', 0xb8ad98),
    abdomenAccent: paint('glaze', 0x6e3645),
    legDark: paint('scale', 0x252a38),
    legBand: paint('ashlar', 0x5c5347),
    jointMembrane: paint('plaster', 0x4a433d),
    tarsusClaw: paint('metal', 0x1a1820),
    silkGland: paint('plaster', 0xd8e0eb),
    silkCore: paint('glaze', 0x9ab0c7),
    fangChitin: paint('metal', 0x1c1922),
    venomTip: 0x7e3aad,
    pedipalpMid: paint('scale', 0x3b4257),
    pedipalpTip: paint('ashlar', 0x6f6458),
    eyeRim: 0x16141a,
    eyeGloss: 0xc93242,
    eyeGlint: 0xff8c96,
  }),
  young: Object.freeze({
    carapaceDark: paint('scale', 0x3d3935),
    carapaceMid: paint('scale', 0x585046),
    carapaceHighlight: paint('ashlar', 0x7b7060),
    sternumPlate: paint('ashlar', 0x4a453f),
    abdomenBase: paint('scale', 0x433e3a),
    abdomenStripe: paint('plaster', 0xd6cab0),
    abdomenAccent: paint('glaze', 0x8c5646),
    legDark: paint('scale', 0x45403b),
    legBand: paint('ashlar', 0x8c7f69),
    jointMembrane: paint('plaster', 0x6b6257),
    tarsusClaw: paint('metal', 0x262328),
    silkGland: paint('plaster', 0xe2e6ec),
    silkCore: paint('glaze', 0xa8b8c9),
    fangChitin: paint('metal', 0x2a252e),
    venomTip: 0x8e4eb8,
    pedipalpMid: paint('scale', 0x635b50),
    pedipalpTip: paint('ashlar', 0x918470),
    eyeRim: 0x1d1a1f,
    eyeGloss: 0xd44650,
    eyeGlint: 0xffa4ac,
  }),
  venomsilk_weaver: Object.freeze({
    carapaceDark: paint('scale', 0x162426),
    carapaceMid: paint('scale', 0x223d3d),
    carapaceHighlight: paint('scale', 0x3b6e66),
    sternumPlate: paint('ashlar', 0x1b2e2f),
    abdomenBase: paint('scale', 0x182b2d),
    abdomenStripe: paint('plaster', 0x9ef552),
    abdomenAccent: paint('glaze', 0x5ae838),
    legDark: paint('scale', 0x1b2e30),
    legBand: paint('ashlar', 0x76d642),
    jointMembrane: paint('plaster', 0x3a5448),
    tarsusClaw: paint('metal', 0x141e1f),
    silkGland: paint('plaster', 0xbaff8c),
    silkCore: paint('glaze', 0x76f048),
    fangChitin: paint('metal', 0x182224),
    venomTip: 0x98ff38,
    pedipalpMid: paint('scale', 0x2a4a46),
    pedipalpTip: paint('ashlar', 0x82e644),
    eyeRim: 0x121d1f,
    eyeGloss: 0x84ff3a,
    eyeGlint: 0xe6ffb8,
  }),
  broodmother_matriarch: Object.freeze({
    carapaceDark: paint('scale', 0x241c2c),
    carapaceMid: paint('scale', 0x3b2c47),
    carapaceHighlight: paint('scale', 0x5e456e),
    sternumPlate: paint('ashlar', 0x2e2336),
    abdomenBase: paint('scale', 0x2d2138),
    abdomenStripe: paint('plaster', 0xe8d9be),
    abdomenAccent: paint('glaze', 0x9e344e),
    legDark: paint('scale', 0x292033),
    legBand: paint('ashlar', 0x7c6278),
    jointMembrane: paint('plaster', 0x523f54),
    tarsusClaw: paint('metal', 0x1c1522),
    silkGland: paint('plaster', 0xf2ece0),
    silkCore: paint('glaze', 0xd8cdb8),
    fangChitin: paint('metal', 0x22172a),
    venomTip: 0xd8466e,
    pedipalpMid: paint('scale', 0x453252),
    pedipalpTip: paint('ashlar', 0x94798e),
    eyeRim: 0x191220,
    eyeGloss: 0xff4c66,
    eyeGlint: 0xffc6cf,
    eggSilk: 0xf4eee0,
    eggGlow: 0xffba52,
  }),
  chitin_ambush_lurker: Object.freeze({
    carapaceDark: paint('scale', 0x2e2b2b),
    carapaceMid: paint('scale', 0x4b4442),
    carapaceHighlight: paint('ashlar', 0x786961),
    sternumPlate: paint('ashlar', 0x3b3533),
    abdomenBase: paint('scale', 0x36312f),
    abdomenStripe: paint('plaster', 0xa64632),
    abdomenAccent: paint('glaze', 0xc93b28),
    legDark: paint('scale', 0x332e2d),
    legBand: paint('ashlar', 0x825546),
    jointMembrane: paint('plaster', 0x574842),
    tarsusClaw: paint('metal', 0x1e1a1a),
    silkGland: paint('plaster', 0xc2b9ae),
    silkCore: paint('glaze', 0x8d8278),
    fangChitin: paint('metal', 0x241d1c),
    venomTip: 0xd43828,
    pedipalpMid: paint('scale', 0x4f433f),
    pedipalpTip: paint('ashlar', 0x8c6352),
    eyeRim: 0x1d1818,
    eyeGloss: 0xff3b28,
    eyeGlint: 0xffb29c,
  }),
  cinderweb_stalker: Object.freeze({
    carapaceDark: paint('scale', 0x1a171c),
    carapaceMid: paint('scale', 0x2c2428),
    carapaceHighlight: paint('ashlar', 0x453538),
    sternumPlate: paint('ashlar', 0x221b1f),
    abdomenBase: paint('scale', 0x1f191d),
    abdomenStripe: paint('plaster', 0xff7b24),
    abdomenAccent: paint('glaze', 0xff5a18),
    legDark: paint('scale', 0x221c20),
    legBand: paint('ashlar', 0x6b3a28),
    jointMembrane: paint('plaster', 0x422a22),
    tarsusClaw: paint('metal', 0x161214),
    silkGland: paint('plaster', 0xff9a38),
    silkCore: paint('glaze', 0xd9561a),
    fangChitin: paint('metal', 0x221818),
    venomTip: 0xff6e1e,
    pedipalpMid: paint('scale', 0x352524),
    pedipalpTip: paint('ashlar', 0x7c4630),
    eyeRim: 0x141012,
    eyeGloss: 0xff7218,
    eyeGlint: 0xffe094,
    emberVent: 0xff7018,
  }),
  frostsilk_lurker: Object.freeze({
    carapaceDark: paint('scale', 0x3d637c),
    carapaceMid: paint('scale', 0x5c8aa8),
    carapaceHighlight: paint('glaze', 0xa6dcf2),
    sternumPlate: paint('ashlar', 0x486e88),
    abdomenBase: paint('scale', 0x4e7996),
    abdomenStripe: paint('glaze', 0xd4f2ff),
    abdomenAccent: paint('glaze', 0x7ad4f0),
    legDark: paint('scale', 0x426882),
    legBand: paint('glaze', 0xb6e6fa),
    jointMembrane: paint('plaster', 0x7ca2ba),
    tarsusClaw: paint('glaze', 0x2d4a5e),
    silkGland: paint('glaze', 0xe2f6ff),
    silkCore: paint('glaze', 0x92dff8),
    fangChitin: paint('glaze', 0x6ec6e8),
    venomTip: 0x74ecff,
    pedipalpMid: paint('scale', 0x5a8ca8),
    pedipalpTip: paint('glaze', 0xc6eefe),
    eyeRim: 0x263f52,
    eyeGloss: 0x68e4ff,
    eyeGlint: 0xe6fbff,
    frostGlow: 0x82f0ff,
  }),
});

const THROAT_HEX = 0x241621;
const PALATE_HEX = 0x5d2838;
const GUM_HEX = 0x421d2a;
const TONGUE_HEX = 0x8b3a4f;
const TEETH_HEX = 0x231d29;

const DEFAULT_LOOK = Object.freeze({
  familyId: 'cave_spider',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'forage',
  strideHz: 1.72,
  sway: 0.055,
  lateral: 0.036,
  counter: 0.048,
  tailLag: 0.62,
  crestLag: 0.28,
  breathHz: 0.48,
  breath: 0.006,
  curiosity: 0.16,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
  anatomicalPreset: 'plantigrade',
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['groom', 'flee_panic']),
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: true, nightGlow: 0.62, moodTint: 'obsidian_red' }),
});

const SPIDER_RANKS = Object.freeze(['adult', 'young', 'elite']);
const SPIDER_FORMS = Object.freeze(['base', 'long_spinneret', 'frostsilk', 'cinderweb', 'broodmother']);

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'cave_spider',
  ranks: SPIDER_RANKS,
  forms: SPIDER_FORMS,
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'cave_spider',
  speciesId: 'cave_spider',
  assetId: 'cfam_spider_cave_weaver',
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'adult_base',
      look: Object.freeze({ familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Adult cavern weaver spider with obsidian-slate segmented carapace, plump chevron-striped opisthosoma, eight glossy ruby ocelli, venomous cheliceral fangs, sensory pedipalps, eight high-arched banded legs, and compact twin rear spinnerets.',
    }),
    Object.freeze({
      key: 'adult_long_spinneret',
      look: Object.freeze({ familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'long_spinneret', regional: null }),
      structuralSummary: 'Adult brood-weaver morph featuring swollen bilobed glistening silk-gland sacs, noticeably elongated multi-pronged rear silk spinnerets, and a ribbed dorsal silk-strand crest arching behind the opisthosoma.',
    }),
    Object.freeze({
      key: 'adult_frostsilk',
      look: Object.freeze({ familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'frostsilk', regional: null }),
      structuralSummary: 'Frostsilk Lurker with pale glacier-blue crystalline carapace, dorsal frost crystal ridges, and a fanned frosted spinneret plume.',
    }),
    Object.freeze({
      key: 'adult_cinderweb',
      look: Object.freeze({ familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'cinderweb', regional: null }),
      structuralSummary: 'Cinderweb Stalker with volcanic obsidian-plated carapace, glowing ember-orange seam vents, and jagged dorsal leg spine-bristles.',
    }),
    Object.freeze({
      key: 'young_base',
      look: Object.freeze({ familyId: 'cave_spider', rank: 'young', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Juvenile cavern weaver with scaled-down leaner carapace, lighter cavern-ochre and slate chitin striping, nimble banded legs, and short conical rear spinnerets.',
    }),
    Object.freeze({
      key: 'young_long_spinneret',
      look: Object.freeze({ familyId: 'cave_spider', rank: 'young', specialty: null, form: 'long_spinneret', regional: null }),
      structuralSummary: 'Juvenile long-spinneret morph pairing the leaner ochre-slate juvenile carapace with swollen posterior silk-gland lobes, elongated multi-pronged spinnerets, and a nascent silk-strand crest.',
    }),
    Object.freeze({
      key: 'elite_broodmother',
      look: Object.freeze({ familyId: 'cave_spider', rank: 'elite', specialty: null, form: 'broodmother', regional: null }),
      structuralSummary: 'Broodmother Matriarch elite with oversized bulbous amber-veined abdomen, clustered glossy egg-sacs, crowned multi-eye chitin ridge, and heavy serrated pedipalps.',
    }),
    Object.freeze({
      key: 'elite_cinderweb',
      look: Object.freeze({ familyId: 'cave_spider', rank: 'elite', specialty: null, form: 'cinderweb', regional: null }),
      structuralSummary: 'Elite Cinderweb Stalker combining volcanic obsidian armor plating, blazing ember-orange carapace seam vents, and reinforced jagged leg spines.',
    }),
  ]),
});

/* ==========================================================================
 * BOUNDED BONE LATTICE SCULPTING HELPERS
 * ========================================================================== */

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  const rank = SPIDER_RANKS.includes(rawLook.rank) ? rawLook.rank : 'adult';
  const form = SPIDER_FORMS.includes(rawLook.form) ? rawLook.form : 'base';
  return {
    familyId: rawLook.familyId ?? 'cave_spider',
    rank,
    specialty: null,
    form,
    regional: null,
  };
}

function makeWorldBone(boneFn) {
  return function wBone(name, parent, origin, bounds, paintFn, defaultMat = 'scale') {
    const [x0, x1, y0, y1, z0, z1] = bounds.map(Math.round);
    const dims = [x1 - x0 + 1, y1 - y0 + 1, z1 - z0 + 1];
    const anchor = [origin[0] - x0, origin[1] - y0, origin[2] - z0];
    boneFn(name, parent, origin, dims, anchor, (g) => {
      const wg = {
        set(x, y, z, col, mat = defaultMat) {
          const lx = Math.round(x) - x0;
          const ly = Math.round(y) - y0;
          const lz = Math.round(z) - z0;
          if (lx < 0 || ly < 0 || lz < 0 || lx >= dims[0] || ly >= dims[1] || lz >= dims[2]) return;
          const c = typeof col === 'function' ? col(Math.round(x), Math.round(y), Math.round(z)) : col;
          if (c !== null && c !== undefined) g.set(lx, ly, lz, c, mat ?? defaultMat);
        },
        clear(x, y, z) {
          const lx = Math.round(x) - x0;
          const ly = Math.round(y) - y0;
          const lz = Math.round(z) - z0;
          if (lx < 0 || ly < 0 || lz < 0 || lx >= dims[0] || ly >= dims[1] || lz >= dims[2]) return;
          g.cells[ly * g._strideY + lz * g.dimX + lx] = 0;
        },
        box(bx0, by0, bz0, bx1, by1, bz1, col, mat = defaultMat) {
          const ix0 = Math.max(x0, Math.floor(bx0));
          const ix1 = Math.min(x1, Math.ceil(bx1));
          const iy0 = Math.max(y0, Math.floor(by0));
          const iy1 = Math.min(y1, Math.ceil(by1));
          const iz0 = Math.max(z0, Math.floor(bz0));
          const iz1 = Math.min(z1, Math.ceil(bz1));
          for (let y = iy0; y <= iy1; y++) {
            for (let z = iz0; z <= iz1; z++) {
              for (let x = ix0; x <= ix1; x++) {
                const c = typeof col === 'function' ? col(x, y, z) : col;
                if (c !== null && c !== undefined) g.set(x - x0, y - y0, z - z0, c, mat ?? defaultMat);
              }
            }
          }
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, col, mat = defaultMat) {
          const ix0 = Math.max(x0, Math.floor(cx - rx - 1));
          const ix1 = Math.min(x1, Math.ceil(cx + rx + 1));
          const iy0 = Math.max(y0, Math.floor(cy - ry - 1));
          const iy1 = Math.min(y1, Math.ceil(cy + ry + 1));
          const iz0 = Math.max(z0, Math.floor(cz - rz - 1));
          const iz1 = Math.min(z1, Math.ceil(cz + rz + 1));
          const irx = 1 / Math.max(0.5, rx);
          const iry = 1 / Math.max(0.5, ry);
          const irz = 1 / Math.max(0.5, rz);
          const mk = mat ?? defaultMat;
          for (let y = iy0; y <= iy1; y++) {
            const dy = (y - cy) * iry;
            const dy2 = dy * dy;
            if (dy2 > 1.05) continue;
            for (let z = iz0; z <= iz1; z++) {
              const dz = (z - cz) * irz;
              const dyz2 = dy2 + dz * dz;
              if (dyz2 > 1.05) continue;
              for (let x = ix0; x <= ix1; x++) {
                const dx = (x - cx) * irx;
                if (dx * dx + dyz2 <= 1.0) {
                  const c = typeof col === 'function' ? col(x, y, z) : col;
                  if (c !== null && c !== undefined) g.set(x - x0, y - y0, z - z0, c, mk);
                }
              }
            }
          }
        },
        sweep(pts, col, mat = defaultMat) {
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i];
            const b = pts[i + 1];
            const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
            const steps = Math.max(2, Math.ceil(dist * 2.2));
            for (let s = 0; s <= steps; s++) {
              const t = s / steps;
              const cx = a[0] + (b[0] - a[0]) * t;
              const cy = a[1] + (b[1] - a[1]) * t;
              const cz = a[2] + (b[2] - a[2]) * t;
              const rx = a[3] + (b[3] - a[3]) * t;
              const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
              const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
              wg.ellipsoid(cx, cy, cz, rx, ry, rz, col, mat);
            }
          }
        },
      };
      paintFn(wg, g);
    });
  };
}

/* ==========================================================================
 * ANATOMICAL MORPHOMETRY & RIG BUILDER (23 SCULPTED BONES, <= 24 DRAW CALLS)
 * ========================================================================== */

function buildSpiderGeometrySpec(young, longSpin) {
  if (!young) {
    return {
      pelvisPivot: [0, 21, -15],
      abdomenCenter: [0, 22, -16],
      abdomenRadii: [13.5, 11.5, 16.5],
      pedicelY: 18,
      pedicelZ: 0,
      tailPivot: [0, 19, -31],
      torsoCenter: [0, 18.5, 9.5],
      torsoRadii: [11.5, 7.8, 10.5],
      headPivot: [0, 18, 17],
      headCenter: [0, 19.5, 20.5],
      headRadii: [7.2, 5.6, 5.2],
      jawPivot: [0, 14, 18],
      oralBack: 19,
      oralTip: 27,
      oralHalf: 3,
      fangSpan: 3.4,
      fangLen: 6.5,
      palpPivot: [7.5, 16, 16],
      palpPts: [
        [6.5, 16, 16, 2.3, 2.3, 2.3],
        [12.0, 18.5, 23.0, 2.1, 2.1, 2.1],
        [13.0, 15.0, 29.0, 1.8, 1.8, 1.8],
        [10.0, 9.5, 32.5, 1.4, 1.4, 1.4],
      ],
      spinLen: longSpin ? 20 : 7,
      spinGlandR: longSpin ? [4.6, 4.3, 5.4] : [3.2, 3.0, 3.2],
      legRadii: { coxa: 2.8, femur: 2.3, patella: 2.7, tibia: 2.1, meta: 1.7, tarsus: 1.4 },
      legs: [
        // [idx, coxa, femurMid, patellaKnee, tibiaMid, metaMid, tarsusFoot]
        [1, [9, 17, 15], [18, 28, 22], [26, 36, 28], [34, 21, 34], [41, 6, 39], [43, 0, 41]],
        [2, [10, 17, 10], [20, 30, 12], [29, 39, 14], [38, 22, 16], [44, 6, 17], [46, 0, 18]],
        [3, [10, 17, 5], [19, 28, 1], [28, 36, -3], [36, 20, -6], [42, 6, -9], [44, 0, -10]],
        [4, [9, 17, 1], [18, 29, -9], [27, 38, -19], [34, 21, -26], [40, 6, -32], [42, 0, -34]],
      ],
    };
  }
  // Juvenile: leaner carapace, ~0.98m legspan, lighter shorter spinnerets
  return {
    pelvisPivot: [0, 16, -11],
    abdomenCenter: [0, 16.5, -12],
    abdomenRadii: [9.4, 8.2, 12.0],
    pedicelY: 14,
    pedicelZ: 0,
    tailPivot: [0, 15, -23],
    torsoCenter: [0, 14.5, 7.0],
    torsoRadii: [8.4, 6.0, 8.0],
    headPivot: [0, 14, 12],
    headCenter: [0, 15.5, 15.5],
    headRadii: [5.8, 4.8, 4.6],
    jawPivot: [0, 11, 13],
    oralBack: 14,
    oralTip: 21,
    oralHalf: 2,
    fangSpan: 2.6,
    fangLen: 4.8,
    palpPivot: [5.5, 13, 12],
    palpPts: [
      [5.0, 13, 12, 2.0, 2.0, 2.0],
      [9.2, 14.8, 17.5, 1.8, 1.8, 1.8],
      [9.8, 12.0, 22.0, 1.6, 1.6, 1.6],
      [7.8, 7.8, 24.5, 1.3, 1.3, 1.3],
    ],
    spinLen: longSpin ? 14 : 4,
    spinGlandR: longSpin ? [3.6, 3.4, 4.2] : [2.6, 2.4, 2.6],
    legRadii: { coxa: 2.4, femur: 2.0, patella: 2.4, tibia: 1.9, meta: 1.6, tarsus: 1.35 },
    legs: [
      [1, [6, 14, 11], [13, 22, 16], [19, 28, 21], [24, 16, 25], [29, 5, 29], [31, 0, 30]],
      [2, [7, 14, 7], [14, 24, 9], [21, 30, 10], [27, 17, 11], [31, 5, 12], [32, 0, 13]],
      [3, [7, 14, 4], [14, 22, 1], [20, 28, -2], [26, 16, -4], [30, 5, -6], [31, 0, -7]],
      [4, [6, 14, 1], [13, 23, -6], [19, 29, -13], [24, 16, -18], [28, 5, -23], [30, 0, -24]],
    ],
  };
}

export function buildCaveSpiderRig(id = 'cfam_spider_cave_weaver', ctx = {}) {
  const look = resolveLook(ctx.look);
  const young = look.rank === 'young';
  const isElite = look.rank === 'elite';
  const isBroodmotherForm = look.form === 'broodmother';
  const isCinderweb = look.form === 'cinderweb';
  const isFrostsilk = look.form === 'frostsilk';
  const longSpin = look.form === 'long_spinneret' || isBroodmotherForm || isFrostsilk;
  const biomeId = ctx.appearance?.biomeId ?? null;
  const isVenomsilk = !young && look.form === 'long_spinneret' && (biomeId === 'forest' || biomeId === 'autumn_oak_wood');
  const isBroodmother = isBroodmotherForm || (!young && look.form === 'long_spinneret' && !isVenomsilk);
  const isAmbushLurker = !young && look.form === 'base' && biomeId === 'alpine_pine_ridge';
  const pal = isCinderweb
    ? PALETTES.cinderweb_stalker
    : isFrostsilk
      ? PALETTES.frostsilk_lurker
      : isVenomsilk
        ? PALETTES.venomsilk_weaver
        : isBroodmother
          ? PALETTES.broodmother_matriarch
          : isAmbushLurker
            ? PALETTES.chitin_ambush_lurker
            : young
              ? PALETTES.young
              : PALETTES.adult;
  const rawSpec = buildSpiderGeometrySpec(young, longSpin);
  const spec = isBroodmotherForm
    ? {
        ...rawSpec,
        abdomenRadii: [15.5, 13.4, 18.2],
        tailPivot: [0, 19, -33],
      }
    : rawSpec;

  const oralMeta = Object.freeze({
    back: spec.oralBack,
    tip: spec.oralTip,
    lipY: spec.jawPivot[1],
    throat: THROAT_HEX,
    palate: PALATE_HEX,
    tongue: TONGUE_HEX,
    gum: GUM_HEX,
    teeth: TEETH_HEX,
    baleen: false,
  });

  const { bone, complete } = rig(id, VOXEL_SIZE_METERS, 'arachnid', ctx, {
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
    oral: oralMeta,
    limits: {
      torso: { rx: [-0.18, 0.16], ry: [-0.18, 0.18], rz: [-0.14, 0.14], bend: 0.2 },
      head: { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.28 },
      tail_0: { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.28 },
      jaw: { rx: [0, 0.56], ry: [0, 0], rz: [0, 0] },
      leg_L_1_lower: { rx: [-1.1, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_R_1_lower: { rx: [-1.1, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_L_2_lower: { rx: [-1.1, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_R_2_lower: { rx: [-1.1, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_L_3_lower: { rx: [-1.1, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_R_3_lower: { rx: [-1.1, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_L_4_lower: { rx: [-1.1, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
      leg_R_4_lower: { rx: [-1.1, 0], ry: [-0.25, 0.25], rz: [-0.25, 0.25] },
    },
  });

  bone('root', null, [0, 0, 0]);
  const wBone = makeWorldBone(bone);

  // 1. Opisthosoma Abdomen (pelvis, main bone)
  const [abx, aby, abz] = spec.abdomenCenter;
  const [arx, ary, arz] = spec.abdomenRadii;
  const abdomenShader = (x, y, z) => {
    const relZ = (z - abz) / arz;
    const relX = Math.abs(x - abx) / arx;
    const relY = (y - aby) / ary;
    // Ventral book-lung armor plates
    if (relY < -0.45) return pal.sternumPlate(x, y, z);
    // Dorsal median venomous diamond / chevron markings
    const chevPhase = Math.abs(Math.sin((z - abz) * (young ? 0.58 : 0.44) + Math.abs(x) * 0.34));
    if (relY > 0.22 && relX < 0.24 && relZ > -0.55 && relZ < 0.48) {
      if (Math.abs(relZ + 0.05) < 0.26 && relX < 0.14) return pal.abdomenAccent(x, y, z);
      if (chevPhase > 0.78) return pal.abdomenStripe(x, y, z);
    }
    // Lateral cavern-ochre chevron stripes & dorsal spots
    if (relY > 0.05 && relX >= 0.24 && relX < 0.84) {
      const band = Math.sin((z - abz) * (young ? 0.52 : 0.42) - Math.abs(x) * 0.45);
      if (band > (young ? 0.48 : 0.62)) return pal.abdomenStripe(x, y, z);
      const spot = Math.sin(z * 0.65) * Math.cos(x * 0.65);
      if (spot > 0.76 && relY > 0.32) return pal.abdomenStripe(x, y, z);
    }
    return relY > 0.48 ? pal.carapaceMid(x, y, z) : pal.abdomenBase(x, y, z);
  };

  wBone(
    'pelvis',
    'root',
    spec.pelvisPivot,
    [
      Math.floor(-arx - (isBroodmother ? 5 : 3)),
      Math.ceil(arx + (isBroodmother ? 5 : 3)),
      Math.floor(aby - ary - 2),
      Math.ceil(aby + ary + (isBroodmother ? 9 : 4)),
      Math.floor(abz - arz - 3),
      Math.ceil(spec.pedicelZ + 5),
    ],
    (wg) => {
      // Plump ovoid opisthosoma
      wg.ellipsoid(abx, aby, abz, arx, ary, arz, abdomenShader);
      // Segmented dorsal chitinous tergite ribs along upper abdomen
      const ribCount = young ? 3 : 4;
      for (let i = 0; i < ribCount; i++) {
        const rz = abz - arz * 0.48 + (i / (ribCount - 1)) * arz * 0.96;
        const t = (rz - abz) / arz;
        const localR = arx * Math.sqrt(Math.max(0.1, 1 - t * t)) * 0.86;
        const localY = aby + ary * Math.sqrt(Math.max(0.1, 1 - t * t)) * 0.78;
        wg.ellipsoid(0, localY, rz, localR, 1.7, 1.5, pal.carapaceHighlight);
      }
      if (isVenomsilk) {
        // Luminous toxic-jade venom sacs pulsing along abdomen flanks & hourglass crest
        for (const [vx, vy, vz, vr] of [[-11, aby + 3, abz + 2, 3.0], [11, aby + 3, abz + 2, 3.0], [-9, aby + 5, abz - 6, 2.6], [9, aby + 5, abz - 6, 2.6], [0, aby + ary - 0.5, abz, 3.2]]) {
          wg.ellipsoid(vx, vy, vz, vr, vr * 0.85, vr * 1.15, pal.venomTip, 'emissive_rune');
        }
      } else if (isBroodmother) {
        // Pearlescent silken egg-sac cluster cradled atop the Broodmother's armored opisthosoma!
        for (const [ex, ey, ez, er] of [
          [0, aby + ary + 2.5, abz - 2, 5.4],
          [-6.5, aby + ary + 0.5, abz + 2, 4.2],
          [6.5, aby + ary + 0.5, abz + 2, 4.2],
          [-5.0, aby + ary + 0.2, abz - 8, 3.8],
          [5.0, aby + ary + 0.2, abz - 8, 3.8],
        ]) {
          wg.ellipsoid(ex, ey, ez, er, er * 0.88, er * 0.95, pal.eggSilk, 'fabric');
          wg.ellipsoid(ex, ey + er * 0.55, ez, er * 0.36, er * 0.34, er * 0.36, pal.eggGlow, 'emissive_rune');
        }
        if (isBroodmotherForm) {
          // Amber-veined side egg sacs and dorsal amber chitin seams
          for (const s of [-1, 1]) {
            wg.ellipsoid(s * (arx - 1.5), aby + 1.5, abz - 1, 3.8, 3.4, 4.2, pal.eggSilk, 'fabric');
            wg.ellipsoid(s * (arx + 0.5), aby + 2.0, abz - 1, 1.8, 1.8, 2.0, pal.eggGlow, 'emissive_rune');
            wg.sweep([[s * 4, aby + ary - 1, abz + 8, 1.4, 1.3, 1.4], [s * 12, aby + 4, abz - 4, 1.2, 1.2, 1.2]], pal.eggGlow, 'emissive_rune');
          }
        }
      } else if (isCinderweb) {
        // Volcanic obsidian dorsal plates & glowing ember-orange seam vents
        const ventCount = isElite ? 5 : 4;
        for (let i = 0; i < ventCount; i++) {
          const rz = abz - 10 + i * 5;
          wg.sweep([[0, aby + ary - 0.5, rz, 3.0, 1.8, 2.0], [0, aby + ary + 2.8, rz - 1.5, 1.1, 1.1, 1.1]], pal.carapaceHighlight, 'scale');
          for (const s of [-1, 1]) {
            wg.box(s * 6, aby + ary - 3.5, rz - 1, s * 10, aby + ary - 1.5, rz + 1, pal.emberVent, 'emissive_rune');
          }
        }
      } else if (isFrostsilk) {
        // Pale glacier-blue crystalline dorsal ridge shards
        for (let i = 0; i < 4; i++) {
          const rz = abz - 9 + i * 6;
          wg.sweep([[0, aby + ary - 1, rz, 2.8, 2.0, 2.2], [0, aby + ary + 4.0, rz - 2.0, 1.0, 1.2, 1.0]], pal.carapaceHighlight, 'scale');
          for (const s of [-1, 1]) {
            wg.ellipsoid(s * 9.5, aby + 4, rz, 2.0, 3.0, 2.0, pal.silkCore, 'scale');
          }
        }
      } else if (isAmbushLurker) {
        // Heavy jagged stony basalt armor carapace ridges across opisthosoma
        for (let i = 0; i < 4; i++) {
          const rz = abz - 9 + i * 6;
          wg.sweep([[0, aby + ary - 1, rz, 3.4, 2.2, 2.4], [0, aby + ary + 3.5, rz - 2, 1.4, 1.5, 1.5]], pal.carapaceHighlight, 'stone');
        }
        for (const s of [-1, 1]) {
          wg.sweep([[s * 11, aby + 2, abz + 4, 2.5, 2.0, 3.0], [s * 14, aby + 5, abz - 5, 1.8, 1.8, 2.5]], pal.carapaceHighlight, 'stone');
        }
      }
      // Tight pedicel waist collar extending forward into torso socket (zero gap)
      const pedR = young ? 3.8 : 4.8;
      wg.sweep(
        [
          [0, aby - 1.5, abz + arz * 0.72, pedR + 2.2, pedR + 1.4, pedR + 1.8],
          [0, spec.pedicelY, spec.pedicelZ, pedR, pedR * 0.9, pedR],
          [0, spec.pedicelY, spec.pedicelZ + 3.5, pedR * 0.95, pedR * 0.85, pedR * 0.95],
        ],
        pal.carapaceDark
      );
      // Posterior silk-sac socket collar overlapping tail_0
      wg.ellipsoid(
        spec.tailPivot[0],
        spec.tailPivot[1],
        spec.tailPivot[2] + 1,
        young ? 4.4 : 5.6,
        young ? 4.0 : 5.0,
        young ? 3.8 : 4.6,
        pal.carapaceDark
      );
    }
  );

  // 2. Spinneret Complex (tail_0, parent pelvis) - Structural Form Morph
  const [tx, ty, tz] = spec.tailPivot;
  const tailZMin = tz - spec.spinLen - 6;
  const tailXSpan = longSpin ? (young ? 10 : 13) : (young ? 7 : 9);
  wBone(
    'tail_0',
    'pelvis',
    spec.tailPivot,
    [
      -tailXSpan,
      tailXSpan,
      Math.floor(ty - (longSpin ? 8 : 6)),
      Math.ceil(ty + (longSpin ? 11 : 7)),
      Math.floor(tailZMin),
      Math.ceil(tz + 5),
    ],
    (wg) => {
      // Deep anterior socket plug inside pelvis for zero rotation gap
      const plugR = young ? 4.2 : 5.2;
      wg.sweep(
        [
          [0, ty, tz + 3.5, plugR, plugR * 0.9, plugR],
          [0, ty, tz - 1.5, plugR * 0.92, plugR * 0.85, plugR * 0.9],
        ],
        pal.carapaceDark
      );

      if (longSpin) {
        // Swollen bilobed posterior silk-gland sacs
        const [grx, gry, grz] = spec.spinGlandR;
        const lobeX = young ? 3.6 : 4.8;
        for (const s of [-1, 1]) {
          wg.ellipsoid(s * lobeX, ty + 1.0, tz - 2.0, grx, gry, grz, (x, y, z) =>
            y > ty + 1.8 && Math.abs(x) < lobeX + 1.5 ? pal.carapaceMid(x, y, z) : pal.silkGland(x, y, z)
          );
          // Elongated primary upper-outer multi-segmented spinneret prong
          const p1x = s * (young ? 2.8 : 3.6);
          const p2x = s * (young ? 5.2 : 6.8);
          const p3x = s * (young ? 4.2 : 5.4);
          wg.sweep(
            [
              [p1x, ty + 0.8, tz - 2.5, young ? 2.1 : 2.5, young ? 2.0 : 2.4, young ? 2.1 : 2.5],
              [p2x, ty + (young ? 2.8 : 3.8), tz - spec.spinLen * 0.52, young ? 1.8 : 2.1, young ? 1.8 : 2.1, young ? 1.8 : 2.1],
              [p3x, ty + (young ? 1.8 : 2.4), tz - spec.spinLen, young ? 1.2 : 1.4, young ? 1.2 : 1.4, young ? 1.2 : 1.4],
            ],
            (x, y, z) => (Math.floor(Math.abs(z) / 3) % 2 === 0 ? pal.carapaceMid(x, y, z) : pal.silkGland(x, y, z))
          );
          // Secondary lower-inner spinneret prong
          wg.sweep(
            [
              [s * 1.6, ty - 1.2, tz - 2.2, 1.7, 1.6, 1.7],
              [s * (young ? 2.5 : 3.2), ty - 2.2, tz - spec.spinLen * 0.68, 1.2, 1.2, 1.2],
            ],
            pal.silkCore
          );
        }
        // Ribbed dorsal silk-strand crest arching above spinneret complex
        wg.sweep(
          [
            [0, ty + (young ? 3.5 : 4.8), tz + 1.0, 2.0, 2.2, 2.2],
            [0, ty + (young ? 5.5 : 7.2), tz - spec.spinLen * 0.38, 1.6, 2.4, 2.0],
            [0, ty + (young ? 3.8 : 5.0), tz - spec.spinLen * 0.78, 1.2, 1.5, 1.5],
          ],
          (x, y, z) => (y > ty + (young ? 4.2 : 5.5) ? pal.silkGland(x, y, z) : pal.silkCore(x, y, z)),
          'scale'
        );
        if (isFrostsilk) {
          // Fanned frosted crystalline spinneret plume
          for (const s of [-1, 0, 1]) {
            wg.sweep([
              [s * 2.5, ty + 2.0, tz - 5, 1.3, 1.3, 1.3],
              [s * 7.5, ty + (s === 0 ? 9.5 : 6.0), tz - spec.spinLen - 3, 0.85, 0.9, 0.85],
            ], pal.silkGland, 'scale');
            wg.set(s * 7.5, ty + (s === 0 ? 9.5 : 6.0), tz - spec.spinLen - 3, pal.frostGlow, 'scale');
          }
        }
      } else {
        // Compact base silk-gland collar and twin conical spinnerets
        const [grx, gry, grz] = spec.spinGlandR;
        wg.ellipsoid(0, ty, tz - 2.0, grx + 1.2, gry, grz, pal.silkGland);
        for (const s of [-1, 1]) {
          wg.sweep(
            [
              [s * (young ? 1.8 : 2.3), ty - 0.3, tz - 2.2, young ? 1.6 : 1.9, young ? 1.6 : 1.9, young ? 1.6 : 1.9],
              [s * (young ? 2.6 : 3.4), ty - 1.4, tz - spec.spinLen, young ? 1.1 : 1.25, young ? 1.1 : 1.25, young ? 1.1 : 1.25],
            ],
            pal.carapaceMid
          );
        }
        // Small median spinneret nub
        wg.ellipsoid(0, ty - 1.0, tz - spec.spinLen * 0.6, 1.3, 1.2, 1.4, pal.silkCore);
      }
    }
  );

  // 3. Cephalothorax / Prosoma Carapace (torso, parent pelvis)
  const [tcx, tcy, tcz] = spec.torsoCenter;
  const [trx, tryR, trz] = spec.torsoRadii;
  const carapaceShader = (x, y, z) => {
    const relX = Math.abs(x - tcx) / trx;
    const relY = (y - tcy) / tryR;
    const relZ = (z - tcz) / trz;
    if (relY < -0.45) return pal.sternumPlate(x, y, z);
    // Radiating thoracic carapace grooves & median fovea crest
    const radial = Math.abs(Math.sin(Math.atan2(z - tcz, Math.abs(x) + 0.1) * 4.0));
    if (relY > 0.45 && relX < 0.16 && Math.abs(relZ) < 0.55) return pal.carapaceHighlight(x, y, z);
    if (relY > 0.25 && radial > 0.86) return pal.carapaceHighlight(x, y, z);
    if (young && relY > 0.35 && Math.abs(relX - 0.5) < 0.12) return pal.abdomenStripe(x, y, z);
    return relY > 0.15 ? pal.carapaceMid(x, y, z) : pal.carapaceDark(x, y, z);
  };

  wBone(
    'torso',
    'pelvis',
    [0, spec.pedicelY, spec.pedicelZ],
    [
      Math.floor(-trx - 3),
      Math.ceil(trx + 3),
      Math.floor(tcy - tryR - 2),
      Math.ceil(tcy + tryR + 3),
      Math.floor(spec.pedicelZ - 5),
      Math.ceil(tcz + trz + 3),
    ],
    (wg) => {
      // Deep pedicel plug into pelvis
      const pedR = young ? 3.8 : 4.8;
      wg.sweep(
        [
          [0, spec.pedicelY, spec.pedicelZ - 3.5, pedR, pedR * 0.9, pedR],
          [0, spec.pedicelY, spec.pedicelZ + 2.5, pedR + 1.2, pedR, pedR + 1.0],
        ],
        pal.carapaceDark
      );
      // Main domed cephalothorax carapace
      wg.ellipsoid(tcx, tcy, tcz, trx, tryR, trz, carapaceShader);
      // Raised dorsal cephalic ridge
      wg.sweep(
        [
          [0, tcy + tryR * 0.72, tcz - trz * 0.35, 2.2, 1.8, 2.2],
          [0, tcy + tryR * 0.82, tcz + trz * 0.65, 2.8, 2.0, 2.4],
        ],
        pal.carapaceHighlight
      );
      // Lateral coxal socket bosses where the 8 legs anchor
      for (const [, coxa] of spec.legs) {
        for (const s of [-1, 1]) {
          wg.ellipsoid(s * (coxa[0] - 1.2), coxa[1], coxa[2], 2.8, 2.5, 2.6, pal.jointMembrane);
        }
      }
      if (isBroodmother || isAmbushLurker || isCinderweb) {
        // Spiked royal cephalic crown ridges atop prosoma carapace
        for (const s of [-1, 1]) {
          wg.sweep([[s * 4.5, tcy + tryR * 0.65, tcz + 1, 1.8, 1.8, 2.0], [s * 7.5, tcy + tryR + 2.8, tcz - 3, 0.9, 1.1, 1.0]], pal.carapaceHighlight, isAmbushLurker ? 'stone' : 'scale');
        }
        if (isBroodmotherForm) {
          wg.sweep([[0, tcy + tryR * 0.7, tcz + 2, 2.0, 2.0, 2.0], [0, tcy + tryR + 3.0, tcz - 2, 0.9, 1.2, 1.0]], pal.eggGlow, 'scale');
        } else if (isCinderweb) {
          wg.box(-2, tcy + tryR - 0.5, tcz - 4, 2, tcy + tryR + 1.0, tcz + 4, pal.emberVent, 'scale');
        }
      }
    }
  );

  // 4. Ocular Tubercle & Upper Oral Hood (head, parent torso)
  const [hx, hy, hz] = spec.headPivot;
  const [hcx, hcy, hcz] = spec.headCenter;
  const [hrx, hry, hrz] = spec.headRadii;
  const [jx, jy, jz] = spec.jawPivot;

  wBone(
    'head',
    'torso',
    spec.headPivot,
    [
      Math.floor((-hrx - 3) / 2) * 2,
      Math.ceil(hrx + 3),
      Math.floor(jy - 5),
      Math.ceil(hcy + hry + 3),
      Math.floor((hz - 5) / 2) * 2,
      Math.ceil(spec.oralTip + 2),
    ],
    (wg) => {
      // Rear socket plug overlapping torso
      wg.ellipsoid(hx, hy, hz - 1.5, hrx * 0.85, hry * 0.88, 4.2, pal.carapaceDark);
      // Main domed cephalic hood above oral cavity
      wg.ellipsoid(hcx, hcy + 0.8, hcz, hrx, hry, hrz, (x, y, z) =>
        y > hcy + hry * 0.45 ? pal.carapaceHighlight(x, y, z) : pal.carapaceMid(x, y, z)
      );
      // Sealed pharyngeal rear throat wall + condyle enclosure covering jaw pivot
      const wallW = spec.oralHalf + 3;
      wg.box(-wallW, jy - 4, jz - 4, wallW, jy + 4, spec.oralBack, (x, y, z) => {
        if (Math.abs(x) <= spec.oralHalf + 1 && y >= jy - 3 && y <= jy + 3 && z >= jz - 1) {
          return THROAT_HEX;
        }
        return pal.carapaceDark(x, y, z);
      });
      // Lateral cheek walls enclosing jaw hinge condyles
      for (const s of [-1, 1]) {
        wg.box(
          s > 0 ? spec.oralHalf + 1 : -wallW - 1,
          jy - 3,
          jz - 3,
          s > 0 ? wallW + 1 : -spec.oralHalf - 1,
          jy + 4,
          spec.oralBack + 2,
          pal.carapaceDark
        );
      }
      // Sculpted arched upper labrum palate roof (sigma >= 1.0, PALATE_HEX + GUM_HEX)
      for (let z = spec.oralBack + 1; z <= spec.oralTip; z++) {
        for (let x = -(spec.oralHalf + 2); x <= spec.oralHalf + 2; x++) {
          const ax = Math.abs(x);
          // Vaulted oral arch high at midline (jy + 5), stepping down to jy + 1 at lateral gums
          const archY = ax === 0 ? jy + 5 : ax === 1 ? jy + 4 : ax === 2 ? jy + 2 : jy + 1;
          const ridge = (z - spec.oralBack) % 2 === 0 && ax <= 1 ? -1 : 0;
          const roofY = archY + ridge;
          for (let y = jy - 1; y < roofY; y++) {
            wg.clear(x, y, z);
          }
          for (let y = roofY; y <= jy + 6; y++) {
            const col =
              y === roofY && ax === 0 && z <= spec.oralTip - 2
                ? PALATE_HEX
                : y >= jy + 5
                  ? pal.carapaceMid(x, y, z)
                  : pal.carapaceDark(x, y, z);
            wg.set(x, y, z, col);
          }
        }
      }
      // Cluster of 8 glossy arachnid ocelli eyes on anterior brow:
      // 2 primary anterior median eyes use Option B eye_cornea/eyelid_skin sockets,
      // while 6 secondary ocelli use fixed glossy carapace pigment to preserve
      // authentic spider multi-eye anatomy without merging cornea clusters.
      const eyeZ = Math.round(hcz + hrz - 0.5);
      const eyeLayout = young
        ? [
            [-2.4, hcy + 1.5, eyeZ + 1, true],
            [2.4, hcy + 1.5, eyeZ + 1, true],
            [-4.2, hcy + 0.8, eyeZ, false],
            [4.2, hcy + 0.8, eyeZ, false],
            [-2.4, hcy + 3.4, eyeZ - 1, false],
            [2.4, hcy + 3.4, eyeZ - 1, false],
            [-4.6, hcy + 2.5, eyeZ - 2, false],
            [4.6, hcy + 2.5, eyeZ - 2, false],
          ]
        : [
            [-3.0, hcy + 1.6, eyeZ + 1, true],
            [3.0, hcy + 1.6, eyeZ + 1, true],
            [-5.2, hcy + 0.8, eyeZ, false],
            [5.2, hcy + 0.8, eyeZ, false],
            [-3.0, hcy + 3.8, eyeZ - 1, false],
            [3.0, hcy + 3.8, eyeZ - 1, false],
            [-5.6, hcy + 2.6, eyeZ - 2, false],
            [5.6, hcy + 2.6, eyeZ - 2, false],
          ];
      for (const [ex, ey, ez, large] of eyeLayout) {
        const ix = Math.round(ex);
        const iy = Math.round(ey);
        const iz = Math.round(ez);
        if (large) {
          // 2x2x2 LOD1-bin-aligned primary anterior median eyes separated cleanly across x=0
          const cx0 = ex < 0 ? -4 : 2;
          const cy0 = iy;
          const cz0 = iz;
          wg.box(cx0 - 1, cy0 - 1, cz0 - 1, cx0 + 2, cy0 + 2, cz0, pal.eyeRim, 'eyelid_skin');
          wg.box(cx0, cy0 + 2, cz0, cx0 + 1, cy0 + 2, cz0 + 1, pal.eyeRim, 'eyelid_skin');
          wg.box(cx0, cy0, cz0, cx0 + 1, cy0 + 1, cz0 + 1, 0x09080c, 'eye_cornea');
          wg.set(ex < 0 ? cx0 + 1 : cx0, cy0 + 1, cz0 + 1, pal.eyeGlint, 'eye_cornea');
        } else {
          wg.set(ix, iy, iz - 1, pal.eyeRim);
          wg.set(ix, iy + 1, iz + 1, pal.eyeRim);
          wg.set(ix, iy, iz, 0x09080c);
          wg.set(ix, iy, iz + 1, pal.eyeGlint);
        }
      }
      // Wave-16C: Sculpted arched ocular prosoma brow crests via AnatomyLoft sweepTransportTube
      const _ptCave = (x, y, z, col) => wg.set(Math.round(x), Math.round(y), Math.round(z), col);
      for (const sx of [-1, 1]) {
        __w16cSweep(_ptCave, [
          [sx * 0.8, hcy + 4.6, eyeZ - 0.5, 1.15],
          [sx * 3.8, hcy + 4.0, eyeZ - 1.5, 1.25],
          [sx * 6.4, hcy + 2.6, eyeZ - 3.5, 1.2],
          [sx * 7.2, hcy + 1.8, eyeZ - 7.5, 1.15],
        ], pal.eyeRim);
      }
    }
  );

  // 5. Articulated Venomous Chelicerae & Lower Labium (jaw, parent head)
  wBone(
    'jaw',
    'head',
    spec.jawPivot,
    [
      Math.floor(-spec.fangSpan - 4),
      Math.ceil(spec.fangSpan + 4),
      Math.floor(jy - spec.fangLen - 2),
      Math.ceil(jy + 3),
      Math.floor(jz - 2),
      Math.ceil(spec.oralTip + 4),
    ],
    (wg) => {
      // Rear condyle plug solidly enclosed inside head's throat/cheek box
      wg.box(-spec.oralHalf, jy - 2, jz - 1, spec.oralHalf, jy + 1, spec.oralBack + 1, pal.carapaceDark);
      // Lower labium trough floor (sculpted U-profile: TONGUE_HEX center, GUM_HEX/TEETH_HEX rims)
      for (let z = jz + 1; z <= spec.oralTip; z++) {
        for (let x = -(spec.oralHalf + 1); x <= spec.oralHalf + 1; x++) {
          const ax = Math.abs(x);
          // Deep central trough at jy - 3, raised lateral serration rims at jy - 1 / jy
          const topY = ax <= 1 ? jy - 3 : ax === 2 ? jy - 1 : jy;
          const botY = jy - 4;
          for (let y = botY; y <= topY; y++) {
            let col = pal.carapaceDark(x, y, z);
            if (y === topY) {
              if (ax === 0 && z <= spec.oralTip - 2) col = TONGUE_HEX;
              else if (ax >= 3 && z % 2 === 0) col = TEETH_HEX;
            }
            wg.set(x, y, z, col);
          }
        }
      }
      // Twin venomous cheliceral basal paturons & curved fangs (glowing venom tips on Venomsilk Weaver!)
      for (const s of [-1, 1]) {
        wg.sweep(
          [
            [s * (spec.fangSpan * 0.85), jy, spec.oralBack + 1.5, young ? 1.7 : 2.1, young ? 1.7 : 2.1, young ? 1.7 : 2.1],
            [s * (spec.fangSpan * 1.1), jy - 1.8, spec.oralTip + 0.5, young ? 1.5 : 1.9, young ? 1.5 : 1.9, young ? 1.5 : 1.9],
            [s * (spec.fangSpan * 0.72), jy - spec.fangLen * 0.72, spec.oralTip + 1.8, young ? 1.1 : 1.35, young ? 1.1 : 1.35, young ? 1.1 : 1.35],
            [s * (spec.fangSpan * 0.42), jy - spec.fangLen, spec.oralTip + 0.8, 0.9, 0.9, 0.9],
          ],
          (x, y, z) => (y < jy - spec.fangLen * 0.55 ? pal.venomTip : pal.fangChitin(x, y, z)),
          isVenomsilk ? 'emissive_rune' : 'scale'
        );
      }
    }
  );

  // 6-7. Articulated Sensory Pedipalps (arm_L, arm_R, parent torso)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const pv = [s * spec.palpPivot[0], spec.palpPivot[1], spec.palpPivot[2]];
    const pts = spec.palpPts.map(([px, py, pz, rx, ry, rz]) => [s * px, py, pz, rx, ry, rz]);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const zs = pts.map((p) => p[2]);
    wBone(
      `arm_${side}`,
      'torso',
      pv,
      [
        Math.floor(Math.min(...xs, pv[0]) - 4),
        Math.ceil(Math.max(...xs, pv[0]) + 4),
        Math.floor(Math.min(...ys, pv[1]) - 3),
        Math.ceil(Math.max(...ys, pv[1]) + 4),
        Math.floor(Math.min(...zs, pv[2]) - 4),
        Math.ceil(Math.max(...zs, pv[2]) + 4),
      ],
      (wg) => {
        // Socket anchor overlapping torso
        wg.ellipsoid(s * (spec.palpPivot[0] - 2.0), spec.palpPivot[1], spec.palpPivot[2] - 1.0, 2.5, 2.3, 2.4, pal.jointMembrane);
        wg.sweep(pts, (x, y, z) =>
          z > spec.palpPts[2][2] - 1 ? pal.pedipalpTip(x, y, z) : Math.floor(z / 4) % 2 === 0 ? pal.pedipalpMid(x, y, z) : pal.legDark(x, y, z)
        );
        if (isBroodmotherForm) {
          // Heavy serrated chitin teeth crowning Broodmother pedipalps
          for (const [px, py, pz] of spec.palpPts.slice(1)) {
            wg.box(s * (px - 1), py + 1.5, pz - 1, s * (px + 1), py + 3.2, pz + 1, pal.carapaceHighlight, 'scale');
          }
        }
      }
    );
  }

  // 8-23. Eight Articulated Multi-Segment Legs (leg_{L,R}_{1,2,3,4}_{upper,lower}, parent torso)
  const r = spec.legRadii;
  for (const [idx, coxa, femurMid, knee, tibiaMid, metaMid, foot] of spec.legs) {
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'L' : 'R';
      const pre = `leg_${side}_${idx}`;
      const pCoxa = [s * coxa[0], coxa[1], coxa[2]];
      const pAnchor = [s * (coxa[0] - 2.5), coxa[1], coxa[2]];
      const pFemur = [s * femurMid[0], femurMid[1], femurMid[2]];
      const pKnee = [s * knee[0], knee[1], knee[2]];
      const pTibia = [s * tibiaMid[0], tibiaMid[1], tibiaMid[2]];
      const pMeta = [s * metaMid[0], metaMid[1], metaMid[2]];
      const pFoot = [s * foot[0], foot[1], foot[2]];

      // Upper leg segment: Coxa -> Trochanter -> Femur -> Patella Knee Cap
      wBone(
        `${pre}_upper`,
        'torso',
        pCoxa,
        [
          Math.floor(Math.min(pAnchor[0], pKnee[0]) - 4),
          Math.ceil(Math.max(pAnchor[0], pKnee[0]) + 4),
          Math.floor(Math.min(pCoxa[1], pKnee[1]) - 4),
          Math.ceil(Math.max(pCoxa[1], pKnee[1]) + 4),
          Math.floor(Math.min(pCoxa[2], pKnee[2]) - 4),
          Math.ceil(Math.max(pCoxa[2], pKnee[2]) + 4),
        ],
        (wg) => {
          wg.sweep(
            [
              [pAnchor[0], pAnchor[1], pAnchor[2], r.coxa, r.coxa, r.coxa],
              [pCoxa[0], pCoxa[1], pCoxa[2], r.coxa, r.coxa, r.coxa],
              [pFemur[0], pFemur[1], pFemur[2], r.femur, r.femur * 1.1, r.femur],
              [pKnee[0], pKnee[1], pKnee[2], r.patella, r.patella, r.patella],
            ],
            (x, y, z) => {
              const distKnee = Math.hypot(x - pKnee[0], y - pKnee[1], z - pKnee[2]);
              if (distKnee < r.patella + 1.0) return pal.legBand(x, y, z);
              return Math.floor(y / 5) % 2 === 0 ? pal.legDark(x, y, z) : pal.carapaceMid(x, y, z);
            }
          );
          if (isCinderweb) {
            // Jagged obsidian & ember leg spine-bristles along upper femur
            const mx = (pCoxa[0] + pKnee[0]) * 0.5;
            const my = (pCoxa[1] + pKnee[1]) * 0.5;
            const mz = (pCoxa[2] + pKnee[2]) * 0.5;
            wg.sweep([[mx, my + 1.5, mz, 1.3, 1.3, 1.3], [mx + s * 1.5, my + 4.0, mz, 0.7, 0.9, 0.7]], pal.emberVent, 'scale');
          }
        }
      );

      // Lower leg segment: Patella Socket -> Tibia -> Metatarsus -> Grounded Tarsus (minY = 0)
      wBone(
        `${pre}_lower`,
        `${pre}_upper`,
        pKnee,
        [
          Math.floor(Math.min(pKnee[0], pFoot[0]) - 4),
          Math.ceil(Math.max(pKnee[0], pFoot[0]) + 4),
          0,
          Math.ceil(pKnee[1] + 4),
          Math.floor(Math.min(pKnee[2], pFoot[2]) - 4),
          Math.ceil(Math.max(pKnee[2], pFoot[2]) + 4),
        ],
        (wg) => {
          // Solid patella knee sphere overlapping upper leg for zero gap under all poses
          wg.ellipsoid(pKnee[0], pKnee[1], pKnee[2], r.patella, r.patella, r.patella, pal.legBand);
          wg.sweep(
            [
              [pKnee[0], pKnee[1], pKnee[2], r.tibia, r.tibia, r.tibia],
              [pTibia[0], pTibia[1], pTibia[2], r.tibia, r.tibia, r.tibia],
              [pMeta[0], pMeta[1], pMeta[2], r.meta, r.meta, r.meta],
              [pFoot[0], 1.5, pFoot[2], r.tarsus, r.tarsus, r.tarsus],
            ],
            (x, y, z) => {
              if (y <= 3) return pal.tarsusClaw(x, y, z);
              return Math.floor(y / 6) % 2 === 0 ? pal.legBand(x, y, z) : pal.legDark(x, y, z);
            }
          );
          // Grounded tarsal foot pad & claw tips seated cleanly at exact y = 0 (2-voxel thick for LOD1)
          const fx = Math.round(pFoot[0]);
          const fz = Math.round(pFoot[2]);
          wg.box(fx - 1, 0, fz - 1, fx + 1, 1, fz + 1, pal.tarsusClaw);
        }
      );
    }
  }

  return complete();
}

/* ==========================================================================
 * COLLIDERS, SOCKETS, BOUNDS & ASSET_ENTRY CONTRACT
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.7125, y: 0, z: -0.615 }),
  max: Object.freeze({ x: 0.7125, y: 0.63, z: 0.615 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: 'col_cfam_spider_cave_weaver',
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: 'cfam_spider_cave_weaver',
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({
    id: 'socket_fang_bite',
    bone: 'jaw',
    offset: Object.freeze({ x: 0, y: -0.04, z: 0.14 }),
  }),
  Object.freeze({
    id: 'socket_spinneret_silk',
    bone: 'tail_0',
    offset: Object.freeze({ x: 0, y: 0, z: -0.18 }),
  }),
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.62,
  moodTint: 'obsidian_red',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.075, 0.03, 0.09]),
      max: Object.freeze([0, 0.09, 0.165]),
    }),
    center: Object.freeze([-0.0375, 0.06, 0.135]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.015,
    pupilShape: 'Round',
    irisHex: 0x1e1820,
    eyelidHex: 0x3a323e,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.015, 0.03, 0.09]),
      max: Object.freeze([0.09, 0.09, 0.165]),
    }),
    center: Object.freeze([0.0525, 0.06, 0.135]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.015,
    pupilShape: 'Round',
    irisHex: 0x1e1820,
    eyelidHex: 0x3a323e,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: 'cfam_spider_cave_weaver',
  name: '洞穴织网蛛',
  nameEn: 'Cavern Weaver Spider',
  lore: '盘踞于岩洞暗隙、地牢穹顶与密林幽窟的伏击型织网魔蛛，黑曜石色几丁质背甲与八枚红宝石单眼在幽暗中泛光，常借主丝震动锁定猎物，以毒螯麻痹目标，唯独极畏明火。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'cave_spider',
    'crustacean_arachnid',
    'cavern',
    'dungeon',
    'deep_forest',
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
    declaredPrimitives: 23,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['scale', 'fabric', 'stone', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: 'icon_cfam_spider_cave_weaver',
    assetId: 'cfam_spider_cave_weaver',
    track: 'atlas',
    projection: 'orthographic',
    geometryId: 'geo_cfam_spider_cave_weaver',
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    eyeProfile,
    intelligenceTier,
    emergentActions,
    rigCategory: 'arachnid',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: 'cfam_spider_cave_weaver',
      stature: 0.62,
      legSpan: 1.41,
      bodyLength: 1.18,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'scuttle']),
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 34,
    ac: 14,
    speed: 9.5,
    abilities: Object.freeze({ STR: 13, DEX: 16, CON: 12, INT: 3, WIS: 11, CHA: 4 }),
    actions: Object.freeze(['venom_chelicerae_bite', 'silk_snare_web', 'cavern_scuttle']),
    xpReward: 200,
  }),
  createInstance() {
    const inst = new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      icon: ASSET_ENTRY.iconRecipe.recipeId,
      rigCategory: 'arachnid',
      voxelSize: VOXEL_SIZE_METERS,
      combatStats: {
        ...ASSET_ENTRY.combatStats,
        abilities: { ...ASSET_ENTRY.combatStats.abilities },
        actions: [...ASSET_ENTRY.combatStats.actions],
      },
      buildRigFn(_materials, _voxelSize = VOXEL_SIZE_METERS, variantSeed = 0) {
        const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
        return buildCaveSpiderRig(ASSET_ENTRY.id, { look: seededLook });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
    inst.sizeTier = 'medium';
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildCaveSpiderRig(ASSET_ENTRY.id, ctx);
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
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
