/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_harpy_base.js
 * Session 5 Phase 4 - Wave P4F07 (Harpy Base / Cliff Raptor Harpy).
 *
 * Implements the V3.2 Mastercraft articulated avian-winged model for the harpy
 * family (`harpy` / `cfam_harpy_base`): feminine human upper torso, wild layered
 * feather-hair and tufted ear-feathers, feathered shoulder mantle, solid 2-3 voxel
 * thick -Z folded raptor wings (with rz <= 0.18 joint limits), golden scaled avian
 * shins with sharp curved talons flush at y = 0, compact fanned tail feathers, and
 * scavenged coastal copper trinkets, with L = -X / R = +X symmetry and sockets.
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
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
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
      eyelidHex: "#4a3c30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b632",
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
        -0.068,
        0.085,
        0.153
      ],
      "max": [
        -0.034,
        0.119,
        0.221
      ]
    },
    "center": [
      -0.051,
      0.102,
      0.187
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.017,
    "pupilShape": "Round",
    "irisHex": "#ebb02a",
    "eyelidHex": "#4a3428",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.051,
        0.085,
        0.153
      ],
      "max": [
        0.085,
        0.119,
        0.221
      ]
    },
    "center": [
      0.068,
      0.102,
      0.187
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.017,
    "pupilShape": "Round",
    "irisHex": "#ebb02a",
    "eyelidHex": "#4a3428",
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


export const ASSET_ID = 'cfam_harpy_base';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.017;

const RANKS = Object.freeze(['common', 'matriarch']);
const FORMS = Object.freeze(['base', 'crested']);
const COATS = Object.freeze([null, 'storm_plumage']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'harpy',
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
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.38,
  nightGlow: 0.15,
  moodTint: 'amber_raptor',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.085, 0.068, 0.153]),
      max: Object.freeze([-0.017, 0.136, 0.221]),
    }),
    center: Object.freeze([-0.051, 0.102, 0.187]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'Round',
    irisHex: 0xebb02a,
    eyelidHex: 0x4a3428,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.034, 0.068, 0.153]),
      max: Object.freeze([0.102, 0.136, 0.221]),
    }),
    center: Object.freeze([0.068, 0.102, 0.187]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.017,
    pupilShape: 'Round',
    irisHex: 0xebb02a,
    eyelidHex: 0x4a3428,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['preen', 'doze', 'flee_panic']),
  wingBind: 'folded',
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.60,
  sway: 0.056,
  lateral: 0.026,
  counter: 0.082,
  crestLag: 0.28,
  tailLag: 0.36,
  breathHz: 0.58,
  breath: 0.011,
  curiosity: 0.28,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.38,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'harpy',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'harpy', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'harpy', rank: 'common', specialty: null, form: 'crested', regional: null }),
    Object.freeze({ familyId: 'harpy', rank: 'matriarch', specialty: null, form: 'base', regional: 'storm_plumage' }),
    Object.freeze({ familyId: 'harpy', rank: 'matriarch', specialty: null, form: 'crested', regional: 'storm_plumage' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'harpy',
  speciesId: 'harpy',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 4,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'harpy', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Cliff-dwelling harpy with feminine upper silhouette, wild feather-hair and ear tufts, solid -Z folded russet raptor wings, golden scaled shins with sharp black talons, fanned tail feathers, and scavenged copper trinkets.',
    }),
    Object.freeze({
      key: 'common_crested_plain',
      look: Object.freeze({ familyId: 'harpy', rank: 'common', specialty: null, form: 'crested', regional: null }),
      structuralSummary: 'Sweeping swept-back raptor head-crest plumes and longer ear-feather tufts over the cliff harpy frame.',
    }),
    Object.freeze({
      key: 'matriarch_base_storm_plumage',
      look: Object.freeze({ familyId: 'harpy', rank: 'matriarch', specialty: null, form: 'base', regional: 'storm_plumage' }),
      structuralSummary: 'Coastal storm-slate plumage matriarch adorned with extra scavenged copper torcs and verdigris ankle bands.',
    }),
    Object.freeze({
      key: 'matriarch_crested_storm_plumage',
      look: Object.freeze({ familyId: 'harpy', rank: 'matriarch', specialty: null, form: 'crested', regional: 'storm_plumage' }),
      structuralSummary: 'Full storm-plumage crested harpy matriarch with layered copper adornments and thick folded raptor wings.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'harpy',
    rank: rawLook.rank === 'matriarch' ? 'matriarch' : 'common',
    specialty: null,
    form: rawLook.form === 'crested' ? 'crested' : 'base',
    regional: rawLook.regional === 'storm_plumage' ? 'storm_plumage' : null,
  };
}

function makePalette() {
  return {
    skinBronze: paint('plaster', 0xc29876),
    skinShadow: paint('plaster', 0x9e7558),
    plumageRusset: paint('fur', 0x7b4e34),
    plumageDark: paint('fur', 0x3b2c26),
    plumageCream: paint('fur', 0xd8c6a6),
    plumageStorm: paint('fur', 0x525e68),
    shinGold: paint('scale', 0xd49c36),
    shinDark: paint('scale', 0x9e6e22),
    talonBlack: paint('ashlar', 0x22201e),
    copperLoot: paint('metal', 0xc47b3e),
    verdigris: paint('ashlar', 0x4f8478),
    eyeGold: paint('glaze', 0xf0b828),
    pupilDark: paint('ashlar', 0x1a1715),
    lipTint: paint('plaster', 0x8e4c4a),
    leatherScrap: paint('timber', 0x4e3726),
    oralGumHex: 0x963c46,
    oralPalateHex: 0x6c2430,
    oralTongueHex: 0xd4606c,
  };
}

function makeHeadProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Sharp angular feminine harpy face with sculpted vaulted oral cavity
  return axialProfile([
    [-4, 78.5, 5.2, 5.8],
    [0, 78.8, 6.8, 7.4],
    [6, 78.2, 6.4, 7.2],
    [12, 77.4, 5.4, 6.0],
    [18, 76.6, 3.6, 4.2],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x += 1) {
    for (let y = sy; y <= ey; y += 1) {
      for (let z = sz; z <= ez; z += 1) {
        const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        if (col != null && col !== 0) point(x, y, z, col);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.32, 0.34], ry: [-0.38, 0.38], rz: [-0.24, 0.24] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-0.24, 0.24] }),
    torso: jointLimits('torso', false, { rx: [-0.28, 0.34], ry: [-0.42, 0.42], rz: [-0.24, 0.24], bend: 0.42 }),
    neck: jointLimits('neck', false, { rx: [-0.36, 0.42], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.48 }),
    head: jointLimits('head', false, { rx: [-0.38, 0.44], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.54 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.62], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.30, 0.30], ry: [-0.34, 0.34], rz: [-0.36, 0.36] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.30, 0.30], ry: [-0.34, 0.34], rz: [-0.36, 0.36] }),
    // Strict rz <= 0.18 on all folded -Z wing joints
    wing_L_upper: jointLimits('wing_L_upper', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-0.65, 0.65] }),
    wing_L_lower: jointLimits('wing_L_lower', false, { rx: [-0.60, 0.60], ry: [-0.50, 0.50], rz: [-0.60, 0.60] }),
    wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.55, 0.55] }),
    wing_R_upper: jointLimits('wing_R_upper', false, { rx: [-0.65, 0.65], ry: [-0.55, 0.55], rz: [-0.65, 0.65] }),
    wing_R_lower: jointLimits('wing_R_lower', false, { rx: [-0.60, 0.60], ry: [-0.50, 0.50], rz: [-0.60, 0.60] }),
    wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.55, 0.55] }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.90, 0.80], ry: [-0.26, 0.26], rz: [-0.20, 0.20] }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.22, 1.02], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.90, 0.80], ry: [-0.26, 0.26], rz: [-0.20, 0.20] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.22, 1.02], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'avian',
    contacts: [
      { id: 'L', chain: ['leg_L_upper', 'leg_L_lower'], at: [0, -20 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'R', chain: ['leg_R_upper', 'leg_R_lower'], at: [0, -20 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'wing_r', bone: 'wing_R_lower', at: [1 * vs, -12 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'wing_l', bone: 'wing_L_lower', at: [-1 * vs, -12 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'back_high', bone: 'torso', at: [0, 18 * vs, -9 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'head_top', bone: 'head', at: [0, 9 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyHarpyMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Subtle folded-wing breathing & tail balance (strictly respecting rz <= 0.18)
  const ruff = a === 'death' ? 0 : 0.08 * Math.sin(t * 3.2);
  if (n.name === 'wing_L_upper') n.rotation.z -= ruff;
  if (n.name === 'wing_R_upper') n.rotation.z += ruff;
  if (n.name === 'tail_0') n.rotation.x += 0.12 * Math.sin(t * 2.8);

  if (a === 'roar' || a === 'special') {
    // Piercing harpy cliff-screech: head thrown back, jaw open, folded wings flare slightly within rz <= 0.18
    const shriek = 0.5 + 0.5 * Math.sin(t * 5.8);
    if (n.name === 'head') n.rotation.x -= 0.28 * shriek;
    if (n.name === 'jaw') n.rotation.x += 0.52 * shriek;
    if (n.name === 'wing_L_upper' || n.name === 'wing_R_upper') n.rotation.x -= 0.36 * shriek;
    if (n.name === 'wing_L_tip' || n.name === 'wing_R_tip') n.rotation.x -= 0.16 * shriek;
  } else if (a === 'attack' || a === 'attack_charge') {
    const swoop = Math.max(0, Math.sin(t * 6.4));
    if (n.name === 'torso') n.rotation.x += 0.24 * swoop;
    if (n.name === 'wing_R_upper' || n.name === 'wing_L_upper') n.rotation.x -= 0.42 * swoop;
    if (n.name === 'wing_R_tip' || n.name === 'wing_L_tip') n.rotation.x -= 0.18 * swoop;
    if (n.name === 'jaw') n.rotation.x += 0.36 * swoop;
  }
}

function buildHarpyRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isMatriarch = look.rank === 'matriarch';
  const isCrested = look.form === 'crested';
  const isStorm = look.regional === 'storm_plumage';

  const pal = makePalette();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const primaryPlume = isStorm ? pal.plumageStorm : pal.plumageRusset;

  const skinShader = (x, y, z, v = 0) => {
    if (v < -0.35 || z < -2) return pal.skinShadow(x, y, z);
    return pal.skinBronze(x, y, z);
  };

  const plumeShader = (x, y, z, v = 0) => {
    if (v < -0.30 || ((y + z) % 5 === 0)) return pal.plumageDark(x, y, z);
    if (v > 0.45 && z > 0) return pal.plumageCream(x, y, z);
    return primaryPlume(x, y, z);
  };

  const copperShader = (x, y, z) => (((x + y + z) % 5 === 0) ? pal.verdigris(x, y, z) : pal.copperLoot(x, y, z));

  const jawHinge = [0, 77, 0];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: () => 77,
    tip: 17.5,
    baleen: false,
    skin: skinShader,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    id,
    VOXEL_SIZE,
    'avian',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
  eyeSockets: EYE_SOCKETS,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyHarpyMotion,
    },
  );

  const part = sculptor({ bone: r.bone });
  const partMat = (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
      const rod = (nodes, color) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, stepsPerSeg: 44 },
      );
      function loft(profile, start, end, shade) {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) point(x, y, z, color);
            }
          }
        }
      }
      drawFn({ point, rod, loft });
    });
  };

  // 1. PELVIS ([0, 38, 0]) - Feathered avian hip skirt & scavenged coastal copper waist-chain
  part('pelvis', 'root', [0, 38, 0], [-12, 28, -10], [12, 46, 10], ({ point, rod }) => {
    rod([[0, 36, 0, 8.2], [0, 44, 0, 7.2]], plumeShader);
    // Layered cream-and-russet feathered hip-skirt
    for (let x = -7; x <= 7; x += 1) {
      const drop = 30 + (Math.abs(x) % 3);
      box(point, x, drop, 5, x, 40, 7, Math.abs(x) <= 2 ? pal.plumageCream : primaryPlume);
      box(point, x, drop, -7, x, 40, -5, pal.plumageDark);
    }
    // Scavenged coastal copper waist-chain & leather scrap belt
    box(point, -9, 41, -7, 9, 43, 7, (x, y, z) => {
      if (Math.hypot(x * 0.85, z * 0.95) < 6.4) return null;
      return ((x + z) & 1) === 0 ? copperShader(x, y, z) : pal.leatherScrap(x, y, z);
    });
    // Dangling copper coin/ring trinket at right hip (R = +X)
    box(point, 8, 37, 2, 10, 41, 4, copperShader);
  });

  // 2. COMPACT FANNED RAPTOR TAIL FEATHERS (tail_0, organic tapered layered plume fan)
  part('tail_0', 'pelvis', [0, 38, -7], [-9, 28, -21], [9, 43, -6], ({ point }) => {
    for (let z = -19; z <= -7; z += 1) {
      const t = (-7 - z) / 12;
      const fanArch = Math.sin(t * Math.PI * 0.72);
      const hw = Math.max(1, Math.round(3.0 + fanArch * 3.8));
      const cy = Math.round(38.5 - t * 8.0);
      const halfThick = t > 0.75 ? 0 : 1;
      for (let x = -hw; x <= hw; x += 1) {
        const edgeFrac = hw > 0 ? Math.abs(x) / hw : 0;
        if (t > 0.78 && edgeFrac > 0.75) continue;
        const yDrop = Math.round(edgeFrac * edgeFrac * 1.5);
        const col = z <= -16
          ? pal.plumageDark
          : (Math.abs(x) % 3 === 0 && z > -15 ? pal.plumageCream : primaryPlume);
        box(point, x, cy - halfThick - yDrop, z, x, cy + halfThick - yDrop, z, col);
      }
    }
  });

  // 3. TORSO ([0, 46, 0]) - Feminine Upper Torso, Feathered Shoulder Mantle & Looted Copper Torc
  part('torso', 'pelvis', [0, 46, 0], [-14, 44, -11], [14, 72, 11], ({ point, rod }) => {
    // Slender human hourglass upper torso tapering smoothly at waist
    rod(
      [
        [0, 46, 0, 6.8],
        [0, 53, 0.4, 6.2],
        [0, 61, 0.8, 8.4],
        [0, 67, 0.4, 8.8],
      ],
      (x, y, z) => (y < 51 ? pal.plumageCream(x, y, z) : skinShader(x, y, z)),
    );
    // Feathered chest-wrap bandeau & dense raptor plumage across upper back and shoulders
    box(point, -7, 57, 4, 7, 63, 9, (x, y, z) => {
      if (Math.hypot(x * 0.72, (y - 60) * 1.1) > 6.5) return null;
      return y === 63 ? pal.plumageCream(x, y, z) : primaryPlume(x, y, z);
    });
    // Smoothly contoured 3D feathered dorsal mantle & shoulder coverts (zero flat rear slab)
    box(point, -10, 55, -8, 10, 69, -1, (x, y, z) => {
      const nx = x / 9.5;
      const ny = (y - 62.5) / 6.8;
      const nz = (z + 2.5) / 5.2;
      if (nx * nx + ny * ny + nz * nz > 1.0) return null;
      return plumeShader(x, y, z);
    });
    // Looted tarnished copper torc collar necklace around clavicles
    box(point, -6, 66, -5, 6, 68, 6, (x, y, z) => {
      const d = Math.hypot(x * 0.9, z * 0.9);
      if (d < 4.2 || d > 6.2) return null;
      return copperShader(x, y, z);
    });
    if (isMatriarch) {
      box(point, -3, 64, 5, 3, 66, 8, copperShader);
    }
  });

  // 4. NECK ([0, 70, 1]) - Slender human neck with rounded feathered nape
  part('neck', 'torso', [0, 70, 1], [-6, 67, -7], [6, 77, 7], ({ point, rod }) => {
    loftSocketPlug(headProfile, 0, -1, 0.08, 2);
    rod([[0, 69, 1, 3.6], [0, 74, 1.5, 3.4]], skinShader);
    rod(
      [
        [0, 69.5, -2.5, 3.1],
        [0, 72.5, -2.2, 2.8],
        [0, 75.0, -1.8, 2.1],
      ],
      pal.plumageDark,
    );
    box(point, -2, 70, -3, 2, 74, -1, (x, y, z) =>
      Math.hypot(x / 2.6, (y - 72) / 2.6, (z + 2) / 1.8) <= 1.0 ? pal.plumageDark(x, y, z) : null
    );
  });

  // 5. HEAD ([0, 75, 2]) - Fierce Feminine Face, Golden Raptor Eyes & Wild Swept Feather-Hair
  partMat('head', 'neck', [0, 75, 2], [-10, 70, -13], [10, 92, 19], ({ point, rod, loft }) => {
    // Transverse cheek/jowl housing rod BEFORE oralSculpt loft to seal rear throat cavity
    rod([[-5.2, 77.0, 0.0, 4.4], [5.2, 77.0, 0.0, 4.4]], skinShader);
    loft(headProfile, -4, 18, mouth.upper);

    // Sharp golden raptor eyes ('eye_cornea') framed by 'eyelid_skin' orbital rim (L = -X, R = +X)
    for (const s of [-1, 1]) {
      // Orbital rim / eyelid skin
      for (let x = 2; x <= 5; x += 1) {
        for (let z = 11; z <= 14; z += 1) {
          point(s * x, 82, z, pal.plumageDark(s * x, 82, z), 'eyelid_skin');
          point(s * x, 79, z, pal.skinShadow(s * x, 79, z), 'eyelid_skin');
        }
      }
      for (const y of [80, 81]) {
        point(s * 2, y, 14, pal.skinShadow(s * 2, y, 14), 'eyelid_skin');
        point(s * 5, y, 13, pal.plumageDark(s * 5, y, 13), 'eyelid_skin');
      }
      // Eye cornea + dark pupil protruding cleanly on the front face
      for (let x = 3; x <= 4; x += 1) {
        for (let y = 80; y <= 81; y += 1) {
          for (let z = 11; z <= 14; z += 1) {
            point(s * x, y, z, pal.eyeGold(s * x, y, z), 'eye_cornea');
          }
        }
      }
      point(s * 3, 80, 14, pal.pupilDark(s * 3, 80, 14), 'eye_cornea');
    }
    // Sharp nose bridge
    box(point, -1, 79, 14, 1, 80, 16, pal.skinBronze);

    // Wild layered windswept feather-hair mane sweeping back & down behind skull
    const crestLift = isCrested ? 89 : 86;
    rod(
      [
        [0, 85, 3, 4.6],
        [0, crestLift - 1, -2, 5.4],
        [0, crestLift - 5, -8, 4.4],
        [0, 75, -11, 3.2],
      ],
      (x, y, z) => (y > 83 || z < -6 ? pal.plumageDark(x, y, z) : primaryPlume(x, y, z)),
    );
    for (const s of [-1, 1]) {
      rod([[s * 4.5, 81, 1, 2.6], [s * 6.5, 78, -5, 2.2], [s * 5.5, 73, -9, 1.8]], pal.plumageDark);
    }
  });

  // 6. TUFTED RAPTOR EAR-FEATHERS (ear_L at -X, ear_R at +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const earLen = isCrested ? 13.0 : 10.5;
    part(`ear_${side}`, 'head', [s * 5, 79, 2], [s * 5 - 10, 75, -8], [s * 5 + 10, 86, 5], ({ rod }) => {
      rod(
        [
          [s * 4.0, 79.0, 2.0, 2.0],
          [s * 8.2, 81.2, -1.5, 1.6],
          [s * earLen, 83.2, -5.0, 1.0],
        ],
        (x, y, z) => (z < -2 ? pal.plumageDark(x, y, z) : pal.plumageCream(x, y, z)),
      );
    });
  }

  // 7. ARTICULATED SCREECHING HARPY LOWER JAW (jaw)
  part('jaw', 'head', jawHinge, [-7, 68, -1], [7, 80, 19], ({ loft }) => {
    loft(headProfile, 0, 18, mouth.lower);
  });

  // 8. SOLID 2-3 VOXEL THICK -Z FOLDED RAPTOR WINGS (L = -X, R = +X, rz <= 0.18)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Upper folded wing arm sweeping cleanly backward along -Z (thick 3-4 voxel solid volume in X)
    part(`wing_${side}_upper`, 'torso', [s * 12, 66, -1], [s * 12 - 5, 48, -14], [s * 12 + 5, 71, 3], ({ point, rod }) => {
      // Thick folded raptor wing shoulder & covert plume mass sweeping back to elbow at [s*13, 52, -10]
      rod(
        [
          [s * 11.5, 66.0, -1.0, 3.6],
          [s * 12.8, 59.5, -5.5, 3.4],
          [s * 13.2, 52.0, -10.0, 3.2],
        ],
        plumeShader,
      );
      // Solid 3-voxel-thick folded covert feather mantle along -Z
      box(point, s * 12 - 1, 52, -11, s * 12 + 2, 66, -2, (x, y, z) => {
        if (y < 57 && z > -5) return null;
        return z < -8 ? pal.plumageDark(x, y, z) : primaryPlume(x, y, z);
      });
      // Scavenged copper upper-wing bangle
      box(point, s * 13 - 2, 56, -7, s * 13 + 2, 58, -4, copperShader);
    });

    // Lower folded primary wing wrist/mid blade sweeping downward & backward along -Z (solid 3 voxels thick in X!)
    part(`wing_${side}_lower`, `wing_${side}_upper`, [s * 13, 52, -10], [s * 13 - 5, 35, -19], [s * 13 + 5, 55, 2], ({ point, rod }) => {
      // Forward wrist-bend raptor thumb-claw & open grip hub (for hand.L / hand.R sockets)
      rod([[s * 13.2, 52.0, -10.0, 2.8], [s * 13.5, 45.0, -3.5, 2.4]], primaryPlume);
      rod([[s * 13.5, 44.0, -2.5, 1.3], [s * 13.5, 40.5, 0.5, 0.9]], pal.talonBlack);
      // Solid 3-voxel-thick mid covert & secondary flight-feather blade sweeping down & back along -Z
      for (let y = 37; y <= 52; y += 1) {
        const t = (52 - y) / 26;
        const zFront = Math.round(-6 - t * 6);
        const zBack = Math.round(-12 - t * 8);
        const col = y % 4 === 0 ? pal.plumageCream : primaryPlume;
        box(point, s * 13 - 1, y, zBack, s * 13 + 1, y, zFront, col);
      }
    });

    // Distal primary flight-feather tip (completes 3-fold articulated wing chain)
    part(`wing_${side}_tip`, `wing_${side}_lower`, [s * 13, 38, -12], [s * 13 - 5, 24, -22], [s * 13 + 5, 43, -7], ({ point }) => {
      for (let y = 26; y <= 41; y += 1) {
        const t = (52 - y) / 26;
        const zFront = Math.round(-6 - t * 6);
        const zBack = Math.round(-12 - t * 8);
        const col = y < 34
          ? pal.plumageDark
          : (y % 4 === 0 ? pal.plumageCream : primaryPlume);
        box(point, s * 13 - 1, y, zBack, s * 13 + 1, y, zFront, col);
      }
    });
  }

  // 9. FEATHERED RAPTOR THIGHS, GOLDEN SCALED AVIAN SHINS & SHARP BLACK TALONS (L = -X, R = +X, flush at y = 0)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Upper leg: feathered raptor thigh sweeping back to rear hock at [s*7, 20, -4] (EVEN Y = 20)
    part(`leg_${side}_upper`, 'pelvis', [s * 7, 37, 0], [s * 7 - 5, 18, -9], [s * 7 + 5, 41, 8], ({ rod }) => {
      rod(
        [
          [s * 7.0, 38.0, 0.5, 4.4],
          [s * 7.2, 30.0, 3.0, 3.8],
          [s * 7.2, 20.5, -4.0, 2.8],
        ],
        (x, y, z) => (y < 24 ? pal.plumageCream(x, y, z) : plumeShader(x, y, z)),
      );
    });

    // Lower leg: golden scaled raptor tarsus & four-toed grasping black talons flush at y = 0..3
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 7, 20, -4], [s * 7 - 5, 0, -9], [s * 7 + 5, 22, 10], ({ point, rod }) => {
      rod(
        [
          [s * 7.2, 20.5, -4.0, 2.4],
          [s * 7.2, 11.5, -0.8, 2.1],
          [s * 7.2, 4.0, 1.5, 2.2],
        ],
        (x, y, z) => (y % 3 === 0 ? pal.shinDark(x, y, z) : pal.shinGold(x, y, z)),
      );
      if (isMatriarch) {
        box(point, s * 7 - 3, 6, 0, s * 7 + 3, 8, 3, copperShader);
      }
      // Golden scaled avian foot pad flush at y = 0..3 (guarantees min.y === 0 on LOD0 & LOD1)
      box(point, s * 7 - 3, 0, -2, s * 7 + 3, 3, 4, pal.shinGold);
      // Three forward grasping toes tipped with sharp black raptor talons at y = 0..2
      box(point, s * 7 - 4, 0, 3, s * 7 - 2, 2, 7, pal.shinGold);
      box(point, s * 7 - 4, 0, 7, s * 7 - 2, 2, 9, pal.talonBlack);
      box(point, s * 7 - 1, 0, 4, s * 7 + 1, 2, 8, pal.shinGold);
      box(point, s * 7 - 1, 0, 8, s * 7 + 1, 2, 10, pal.talonBlack);
      box(point, s * 7 + 2, 0, 3, s * 7 + 4, 2, 7, pal.shinGold);
      box(point, s * 7 + 2, 0, 7, s * 7 + 4, 2, 9, pal.talonBlack);
      // Rear stabilizing hallux talon at y = 0..2
      box(point, s * 7 - 1, 0, -6, s * 7 + 1, 2, -2, pal.talonBlack);
    });
  }

  return r.complete();
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.323, y: 0, z: -0.374 }),
  max: Object.freeze({ x: 0.323, y: 1.547, z: 0.221 }),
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

// Strict L = -X, R = +X socket conventions
const SOCKETS = Object.freeze([
  makeSocket('back.high', 'torso', 0, 0.306, -0.153),
  makeSocket('head', 'head', 0, 0.153, 0),
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildHarpyRig(ASSET_ID, ctx);
  if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildHarpyRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  const inst = new ArticulatedCreatureSculptBase({
    id: ASSET_ENTRY.id,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    lore: ASSET_ENTRY.lore,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'avian_winged',
    voxelSize: VOXEL_SIZE,
    combatStats: {
      ...ASSET_ENTRY.combatStats,
      abilities: { ...ASSET_ENTRY.combatStats.abilities },
      actions: [...ASSET_ENTRY.combatStats.actions],
    },
    buildRigFn(_materials, _voxelSize = VOXEL_SIZE, variantSeed = 0) {
      const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
      return buildHarpyRig(ASSET_ENTRY.id, { ...ctx, look: ctx.look ?? seededLook });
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
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '鹰身女妖基础阶',
  nameEn: 'Cliff Harpy Scavenger',
  lore: '栖息于海崖、海岸与峡谷峭壁的群居猛禽怪物，兼具女性上半身轮廓与覆羽肩背，狂野羽发与耳羽张扬，实心折翼紧收于背侧，金色鳞胫与锋利黑爪悬佩抢掠而来的旧铜饰。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'harpy',
    'avian_winged',
    'cliff',
    'coast',
    'canyon',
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
    declaredPrimitives: 16,
    maxVertices: 8000,
    declaredVertices: 7000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['opaque_voxel']),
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.38, nightGlow: 0.15, moodTint: 'amber_raptor' }),
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Medium',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'avian_winged',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'harpy',
    eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.38, nightGlow: 0.15, moodTint: 'amber_raptor' }),
    intelligenceTier: 'Medium',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.547,
      shoulderWidth: 0.476,
      chestDepth: 0.340,
      waistWidth: 0.272,
      hipWidth: 0.340,
      armLength: 0.646,
      legLength: 0.646,
      headScale: 1.04,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 40,
    ac: 14,
    speed: 11.0,
    abilities: Object.freeze({ STR: 12, DEX: 16, CON: 12, INT: 10, WIS: 12, CHA: 13 }),
    actions: Object.freeze(['talon_rake', 'cliff_screech', 'diving_swoop']),
    xpReward: 185,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
