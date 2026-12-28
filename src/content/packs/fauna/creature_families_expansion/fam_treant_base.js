/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_treant_base.js
 * Session 5 Phase 4 - Wave P4F02 (Treant Base / Ancient Woodland Treant).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the treant
 * family (`treant` / `cfam_treant_base`): gnarled furrowed ancient bark trunk,
 * mossy shoulder mantle, spreading tree-root feet, branching leafy canopy crown,
 * and bioluminescent sap eyes and chest heartwood core, with L = -X / R = +X
 * symmetry and detachable sockets (`hand.R`, `hand.L`, `back.high`, `head`).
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
        -0.13,
        0.078,
        0.208
      ],
      "max": [
        -0.052,
        0.13,
        0.26
      ]
    },
    "center": [
      -0.091,
      0.104,
      0.234
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.026,
    "pupilShape": "GlowingCore",
    "irisHex": "#f59e0b",
    "eyelidHex": "#33251b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.078,
        0.078,
        0.208
      ],
      "max": [
        0.156,
        0.13,
        0.26
      ]
    },
    "center": [
      0.117,
      0.104,
      0.234
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.026,
    "pupilShape": "GlowingCore",
    "irisHex": "#f59e0b",
    "eyelidHex": "#33251b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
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


export const ASSET_ID = 'cfam_treant_base';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.026;

const RANKS = Object.freeze(['common', 'elder']);
const FORMS = Object.freeze(['base', 'wide_canopy']);
const COATS = Object.freeze([null, 'autumn_moss']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'treant',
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
  nightGlow: 0.72,
  moodTint: 'moss_amber',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.13, 0.052, 0.208]),
      max: Object.freeze([-0.052, 0.182, 0.286]),
    }),
    center: Object.freeze([-0.091, 0.104, 0.234]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'GlowingCore',
    irisHex: 0xf59e0b,
    eyelidHex: 0x33251b,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.078, 0.052, 0.208]),
      max: Object.freeze([0.156, 0.182, 0.286]),
    }),
    center: Object.freeze([0.117, 0.104, 0.234]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.026,
    pupilShape: 'GlowingCore',
    irisHex: 0xf59e0b,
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
  strideHz: 1.40,
  sway: 0.054,
  lateral: 0.024,
  counter: 0.072,
  crestLag: 0.30,
  breathHz: 0.36,
  breath: 0.016,
  curiosity: 0.22,
  windup: 0.42,
  strike: 0.22,
  recovery: 0.54,
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze([
  {
    channel: 'emissive_rune',
    parts: ['torso', 'head', 'jaw'],
    note: 'Bioluminescent emerald tree-sap heartwood core inside bark chest hollow, glowing sap eyes, and luminous sap inner maw',
  },
]);

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'treant',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'treant', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'treant', rank: 'common', specialty: null, form: 'wide_canopy', regional: null }),
    Object.freeze({ familyId: 'treant', rank: 'elder', specialty: null, form: 'base', regional: 'autumn_moss' }),
    Object.freeze({ familyId: 'treant', rank: 'elder', specialty: null, form: 'wide_canopy', regional: 'autumn_moss' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'treant',
  speciesId: 'treant',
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
      look: Object.freeze({ familyId: 'treant', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Ancient furrowed-bark woodland treant with moss-draped shoulders, glowing emerald sap eyes and chest heartwood core, branching leafy crown, and gnarled root feet.',
    }),
    Object.freeze({
      key: 'common_wide_canopy_plain',
      look: Object.freeze({ familyId: 'treant', rank: 'common', specialty: null, form: 'wide_canopy', regional: null }),
      structuralSummary: 'Broader sprawling bough canopy and thicker verdant foliage clusters crowning the ancient bark frame.',
    }),
    Object.freeze({
      key: 'elder_base_autumn_moss',
      look: Object.freeze({ familyId: 'treant', rank: 'elder', specialty: null, form: 'base', regional: 'autumn_moss' }),
      structuralSummary: 'Elder ancient treant with golden-amber autumn foliage, deeper furrowed oak bark, and amber resin beads.',
    }),
    Object.freeze({
      key: 'elder_wide_canopy_autumn_moss',
      look: Object.freeze({ familyId: 'treant', rank: 'elder', specialty: null, form: 'wide_canopy', regional: 'autumn_moss' }),
      structuralSummary: 'Full elder autumn-canopy treant with expansive golden-russet boughs, glowing heartwood sap core, and thick gnarled roots.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'treant',
    rank: rawLook.rank === 'elder' ? 'elder' : 'common',
    specialty: null,
    form: rawLook.form === 'wide_canopy' ? 'wide_canopy' : 'base',
    regional: rawLook.regional === 'autumn_moss' ? 'autumn_moss' : null,
  };
}

function makePalette() {
  return {
    barkDeep: paint('timber', 0x3b2c20),
    barkMid: paint('timber', 0x523d2c),
    barkHighlight: paint('timber', 0x6b523c),
    heartwood: paint('timber', 0x7a5738),
    mossDeep: paint('fur', 0x2f5a2c),
    mossBright: paint('fur', 0x4e7c36),
    leafCanopy: paint('fur', 0x3c6f2e),
    leafSpring: paint('fur', 0x699a3e),
    autumnLeaf: paint('fur', 0xa86c28),
    autumnGold: paint('fur', 0xc99234),
    sapGlow: paint('glaze', 0x6ce87c),
    sapBright: paint('glaze', 0xb8ff9e),
    amberSap: paint('glaze', 0xf2b038),
    rootEarth: paint('ashlar', 0x362a20),
    oralGumHex: 0x4a3424,
    oralThroatHex: 0x1e140e,
    oralPalateHex: 0x2c1f16,
    oralTongueHex: 0x5ed86e,
  };
}

function makeHeadProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Tall carved wooden visage integrated with knotted brow and mossy beard-jaw
  return axialProfile([
    [-6, 73.5, 4.8, 5.4],
    [-2, 74.2, 6.8, 6.8],
    [2, 74.0, 7.0, 6.6],
    [6, 73.4, 6.2, 6.0],
    [10, 72.6, 4.6, 4.8],
    [12, 72.2, 3.2, 3.6],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, mat) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x += 1) {
    for (let y = sy; y <= ey; y += 1) {
      for (let z = sz; z <= ez; z += 1) {
        const res = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        if (res == null || res === 0) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1] ?? mat);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.26, 0.28], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
    torso: jointLimits('torso', false, { rx: [-0.24, 0.30], ry: [-0.34, 0.34], rz: [-0.20, 0.20], bend: 0.38 }),
    bough_L: jointLimits('bough_L', false, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.28, 0.28] }),
    bough_R: jointLimits('bough_R', false, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.28, 0.28] }),
    neck: jointLimits('neck', false, { rx: [-0.26, 0.32], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.42 }),
    head: jointLimits('head', false, { rx: [-0.30, 0.36], ry: [-0.48, 0.48], rz: [-0.20, 0.20], bend: 0.48 }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.56], ry: [0, 0], rz: [0, 0] }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.42, 0.92], ry: [-0.44, 0.44], rz: [-0.58, 0.34] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.32, 0.24], ry: [-0.28, 0.28], rz: [-0.20, 0.20] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.42, 0.92], ry: [-0.44, 0.44], rz: [-0.34, 0.58] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.32, 0.24], ry: [-0.28, 0.28], rz: [-0.20, 0.20] }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.78, 0.68], ry: [-0.20, 0.20], rz: [-0.18, 0.18] }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.90], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.78, 0.68], ry: [-0.20, 0.20], rz: [-0.18, 0.18] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.90], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'humanoid',
    contacts: [
      { id: 'L', chain: ['leg_L_upper', 'leg_L_lower'], at: [0, -18 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'R', chain: ['leg_R_upper', 'leg_R_lower'], at: [0, -18 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'hand_r', bone: 'arm_R_lower', at: [1 * vs, -18 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'hand_l', bone: 'arm_L_lower', at: [-1 * vs, -18 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'back_high', bone: 'torso', at: [0, 22 * vs, -10 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'head_top', bone: 'head', at: [0, 14 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'sap_heart', bone: 'torso', at: [0, 14 * vs, 9 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyTreantMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  const breath = Math.sin(t * 2.1);

  // Gentle wind-swept bough canopy sway across all living states
  const sway = a === 'death' ? 0 : (a === 'sleep' ? 0.03 : 0.12) * Math.sin(t * 1.9);
  if (n.name === 'bough_L') n.rotation.z -= sway;
  if (n.name === 'bough_R') n.rotation.z += sway;

  if (a === 'idle' || a === 'guard') {
    // Living breathing woodland treant poise: subtle trunk sway, relaxed branch-arm sway & bent elbows
    if (n.name === 'torso') {
      n.rotation.x += 0.025 * breath;
      n.rotation.z += 0.022 * Math.sin(t * 0.95);
    } else if (n.name === 'arm_L_upper') {
      n.rotation.z -= 0.08 + 0.04 * breath;
      n.rotation.x += -0.06 + 0.05 * Math.sin(t * 1.45);
    } else if (n.name === 'arm_R_upper') {
      n.rotation.z += 0.08 + 0.04 * breath;
      n.rotation.x += -0.06 - 0.05 * Math.sin(t * 1.45);
    } else if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
      n.rotation.x -= 0.22 + 0.04 * breath;
    }
  } else if (a === 'walk' || a === 'run') {
    // Reinforce heavy lumbering treant branch-arm swing & canopy counter-roll
    const pace = a === 'run' ? 5.2 : 3.2;
    const sw = Math.sin(t * pace);
    if (n.name === 'torso') n.rotation.z += (a === 'run' ? 0.06 : 0.04) * sw;
    if (n.name === 'arm_L_upper') {
      n.rotation.z -= 0.08;
      n.rotation.x += (a === 'run' ? 0.34 : 0.22) * sw;
    } else if (n.name === 'arm_R_upper') {
      n.rotation.z += 0.08;
      n.rotation.x -= (a === 'run' ? 0.34 : 0.22) * sw;
    } else if (n.name === 'arm_L_lower') {
      n.rotation.x -= 0.24 + 0.16 * Math.max(0, sw);
    } else if (n.name === 'arm_R_lower') {
      n.rotation.x -= 0.24 + 0.16 * Math.max(0, -sw);
    }
  } else if (a === 'sleep') {
    // Disguised as an ancient slumbering oak: arms tucked vertically like boughs, head bowed
    if (n.name === 'head') n.rotation.x += 0.24;
    if (n.name === 'arm_L_upper') n.rotation.z -= 0.14;
    if (n.name === 'arm_R_upper') n.rotation.z += 0.14;
  } else if (a === 'roar' || a === 'special') {
    const surge = 0.5 + 0.5 * Math.sin(t * 4.2);
    if (n.name === 'torso') n.rotation.x -= 0.14 * surge;
    if (n.name === 'head') n.rotation.x -= 0.22 * surge;
    if (n.name === 'jaw') n.rotation.x += 0.44 * surge;
    if (n.name === 'arm_L_upper') {
      n.rotation.x -= 0.72 * surge;
      n.rotation.z -= 0.26 * surge;
    }
    if (n.name === 'arm_R_upper') {
      n.rotation.x -= 0.72 * surge;
      n.rotation.z += 0.26 * surge;
    }
  } else if (a === 'attack' || a === 'attack_stomp' || a === 'attack_charge') {
    const slam = Math.max(0, Math.sin(t * 5.2));
    if (n.name === 'arm_R_upper') n.rotation.x -= 1.02 * slam;
    if (n.name === 'arm_R_lower') n.rotation.x -= 0.36 * slam;
    if (n.name === 'arm_L_upper') n.rotation.x -= 0.55 * slam;
    if (n.name === 'arm_L_lower') n.rotation.x -= 0.28 * slam;
    if (n.name === 'jaw') n.rotation.x += 0.28 * slam;
  }
}

function buildTreantRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isElder = look.rank === 'elder';
  const isWideCanopy = look.form === 'wide_canopy';
  const isAutumn = look.regional === 'autumn_moss';

  const pal = makePalette();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const canopyPrimary = isAutumn ? pal.autumnLeaf : pal.leafCanopy;
  const canopyTip = isAutumn ? pal.autumnGold : pal.leafSpring;

  const barkShader = (x, y, z, v = 0) => {
    // Deep vertical bark furrows characteristic of ancient oak
    const furrow = ((Math.abs(x * 2 + z) + Math.floor(y / 5)) % 4);
    if (v > 0.52 && y > 54) return pal.mossDeep(x, y, z);
    if (furrow === 0 || v < -0.40) return pal.barkDeep(x, y, z);
    if (furrow === 2) return pal.barkHighlight(x, y, z);
    return pal.barkMid(x, y, z);
  };

  const jawHinge = [0, 69, 5];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: z => 70.4 - (z - 5) * 0.08,
    tip: 12,
    baleen: false,
    skin: barkShader,
    throat: pal.oralThroatHex,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });
  const oralMeta = Object.freeze({
    ...mouth.meta,
    back: 7,
    tip: 12,
    throat: pal.oralThroatHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
    gum: pal.oralGumHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    id,
    VOXEL_SIZE,
    'biped',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: oralMeta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyTreantMotion,
    },
  );

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return r.bone(name, parent, pivot);
      return r.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'timber',
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partMat = (name, parent, pivot, lo, hi, draw, defaultMat = 'timber') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const point = (x, y, z, color, mat = defaultMat) => {
        const hex = typeof color === 'function' ? color(x, y, z) : color;
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(mat));
      };
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = defaultMat) => {
        const fn = typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })),
          { color: typeof color === 'number' ? color : 0x523d2c, colorFn: fn, matKey: safeMat(mat), stepsPerSeg: 36 },
        );
      };
      const loft = (profile, start, end, shade, mat = defaultMat) => {
        const mk = safeMat(mat);
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null && col !== 0) point(x, y, z, col, mk);
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
    });
  };

  // 1. PELVIS ([0, 34, 0]) - Gnarled lower tree trunk & flaring buttress root skirt
  part('pelvis', 'root', [0, 34, 0], [-14, 24, -11], [14, 42, 11], ({ point, rod }) => {
    rod([[0, 32, 0, 10.2], [0, 40, 0, 9.6]], barkShader);
    for (let x = -8; x <= 8; x += 2) {
      const drop = 26 + (Math.abs(x) % 3);
      box(point, x, drop, 7, x + 1, 37, 9, Math.abs(x) <= 2 ? pal.mossDeep : pal.barkDeep, Math.abs(x) <= 2 ? 'foliage' : 'timber');
      box(point, x, drop + 1, -9, x + 1, 37, -7, pal.barkDeep, 'timber');
    }
  });

  // 2. TORSO ([0, 40, 0]) - Furrowed Ancient Trunk, Mossy Shoulders & Glowing Sap Heartwood Core
  part('torso', 'pelvis', [0, 40, 0], [-18, 38, -14], [18, 70, 14], ({ point, rod }) => {
    rod(
      [
        [0, 40, 0, 10.6],
        [0, 49, 0.5, 12.2],
        [0, 58, 0.8, 13.8],
        [0, 65, 0.4, 12.0],
      ],
      barkShader,
    );

    // Split bark chest hollow revealing luminous emerald sap heartwood core (emissive_rune)
    box(point, -5, 48, 7, 5, 58, 11, (x, y, z) => {
      const d = Math.hypot(x * 0.9, (y - 53) * 0.75);
      if (d <= 1.8) return [pal.sapBright(x, y, z), 'emissive_rune'];
      if (d <= 3.3) return [pal.sapGlow(x, y, z), 'emissive_rune'];
      if (d <= 4.6) return [pal.heartwood(x, y, z), 'timber'];
      return [pal.barkDeep(x, y, z), 'timber'];
    });
    rod([[-6, 47, 9, 1.5], [-4, 53, 11, 1.4], [-5, 59, 9, 1.5]], pal.barkDeep);
    rod([[6, 47, 9, 1.5], [4, 53, 11, 1.4], [5, 59, 9, 1.5]], pal.barkDeep);

    // Lush forest moss mantle draping over shoulders & upper back
    box(point, -14, 60, -10, 14, 68, 6, (x, y, z) => {
      if (y < 64 && z > -2) return null;
      if (Math.hypot(x * 0.6, z * 0.9) > 10.5) return null;
      return [((x + y + z) & 3) === 0 ? pal.mossBright(x, y, z) : pal.mossDeep(x, y, z), 'foliage'];
    });

    // Knotted dorsal bark ridge & elder amber-sap burl nodules
    for (let y = 44; y <= 65; y += 5) {
      box(point, -2, y, -12, 2, y + 2, -9, pal.barkDeep, 'timber');
    }
    if (isElder) {
      box(point, -8, 54, 9, -6, 57, 12, pal.amberSap, 'emissive_rune');
      box(point, 6, 52, 9, 8, 55, 12, pal.amberSap, 'emissive_rune');
      // Elder ancient ironwood dorsal crest burl ridge
      box(point, -3, 62, -13, 3, 69, -10, pal.barkHighlight, 'timber');
    }
  });

  // 3. SHOULDER BOUGH CANOPIES (bough_L at -X, bough_R at +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const reach = isWideCanopy ? 24 : 20;
    part(`bough_${side}`, 'torso', [s * 12, 65, -2], [s * 12 - 14, 61, -12], [s * 12 + 14, 84, 10], ({ point, rod }) => {
      // Sweeping gnarled timber branch rising outward from shoulder
      rod(
        [
          [s * 12, 65, -2, 3.0],
          [s * (reach - 3), 72, -3, 2.2],
          [s * reach, 77, -1, 1.5],
        ],
        pal.barkDeep,
      );
      // Leafy canopy crown clusters perched on shoulder bough
      box(point, s * (reach - 4) - 5, 73, -7, s * (reach - 4) + 5, 81, 4, (x, y, z) => {
        const d = Math.hypot((x - s * (reach - 4)) * 0.85, (y - 77) * 1.1, (z + 1.5) * 0.9);
        if (d > 5.0) return null;
        return [y >= 79 || ((x + z) & 3) === 0 ? canopyTip(x, y, z) : canopyPrimary(x, y, z), 'foliage'];
      });
    });
  }

  // 4. NECK ([0, 66, 1]) - Twisted bark neck trunk
  part('neck', 'torso', [0, 66, 1], [-8, 63, -6], [8, 74, 8], ({ rod }) => {
    loftSocketPlug(headProfile, 0, -1, 0.08, 2);
    rod([[0, 65, 1, 5.4], [0, 71, 2, 5.0]], barkShader);
  });

  // 5. HEAD ([0, 71, 2]) - Carved Bark Visage, Vaulted Oral Palate, Turn 24 Eyes & Tree-Crown Antlers
  partMat('head', 'neck', [0, 71, 2], [-14, 66, -8], [14, 92, 15], ({ point, clear, rod, loft }) => {
    loft(headProfile, -6, 12, barkShader, 'timber');

    // Sealed dark bark throat backing wall behind oral cavity (z = 5..7, y = 66..72)
    for (let z = 5; z <= 7; z += 1) {
      for (let y = 66; y <= 72; y += 1) {
        for (let x = -4; x <= 4; x += 1) {
          point(x, y, z, pal.oralThroatHex, 'timber');
        }
      }
    }
    // Carve vaulted bark palate roof in front of throat (z = 8..12) so maw is genuinely open & sculpted
    for (let z = 8; z <= 12; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        const ax = Math.abs(x);
        const roofY = 73 - (ax >= 3 ? 4 : ax === 2 ? 3 : ax === 1 ? 1 : 0) - (z === 12 ? 1 : 0);
        for (let y = 66; y < roofY; y += 1) clear(x, y, z);
        point(x, roofY, z, ax <= 2 ? pal.oralPalateHex : pal.oralGumHex, 'timber');
        point(x, roofY + 1, z, barkShader(x, roofY + 1, z), 'timber');
      }
    }

    // Sculpted arched gnarled bark brow ridge (beveled organically, no flat rectangular block!) & carved wooden nose ridge
    box(point, -6, 76, 8, 6, 78, 11, (x, y, z) => {
      if (Math.abs(x) === 6 && (y === 78 || z === 11)) return null;
      if (y === 78 && z === 11 && Math.abs(x) >= 4) return null;
      return pal.barkDeep(x, y, z);
    }, 'timber');
    box(point, -4, 78, 6, 4, 79, 10, (x, y, z) => (
      Math.abs(x) === 4 && z === 10 ? null : [pal.mossDeep(x, y, z), 'foliage']
    ), 'foliage');
    rod([[0, 76, 10, 1.8], [0, 73, 13, 1.5]], pal.barkHighlight, 'timber');

    // Option B in-place recessed bark eye sockets: clear old region, dark wood backing, 2-tall brow shutter & recessed glowing sap core
    for (const s of [-1, 1]) {
      const ex = s * 4;
      const x0 = Math.min(s * 3, s * 5);
      const x1 = Math.max(s * 3, s * 5);
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 73; y <= 77; y += 1) {
          for (let z = 9; z <= 12; z += 1) clear(x, y, z);
        }
      }
      // Dark bark socket backing wall (z = 9)
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 73; y <= 76; y += 1) point(x, y, 9, pal.barkDeep(x, y, 9), 'timber');
      }
      // Recessed glowing moss-amber sap cornea (z = 10..11, y = 74..75)
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 74; y <= 75; y += 1) {
          for (let z = 10; z <= 11; z += 1) {
            const col = (x === ex && y === 75 && z === 11) ? pal.sapBright(x, y, z) : pal.sapGlow(x, y, z);
            point(x, y, z, col, 'eye_cornea');
          }
        }
      }
      // Lower bark rim (y = 73) & 2-voxel overhanging upper brow shutter (y = 76..77, z = 10..12)
      for (let x = x0; x <= x1; x += 1) {
        for (let z = 10; z <= 11; z += 1) point(x, 73, z, pal.barkDeep(x, 73, z), 'eyelid_skin');
        for (let y = 76; y <= 77; y += 1) {
          for (let z = 10; z <= 12; z += 1) point(x, y, z, pal.barkDeep(x, y, z), 'eyelid_skin');
        }
      }
    }

    // Branching twin crown boughs & leafy canopy crest atop head
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 3.5, 79, 1, 2.2],
          [s * 7.5, 84, 0, 1.6],
          [s * 10.5, 88, 1, 1.1],
        ],
        pal.barkMid,
        'timber',
      );
      if (isElder) {
        rod([[s * 7.5, 84, 0, 1.4], [s * 12, 90, -2, 1.0]], pal.barkHighlight, 'timber');
      }
    }
    rod([[0, 80, -1, 2.4], [0, 86, -2, 1.6]], pal.barkDeep, 'timber');
    // Lush leafy tree-crown tuft crowning the treant
    box(point, -9, 83, -6, 9, 90, 6, (x, y, z) => {
      const d = Math.hypot(x * 0.65, (y - 86.5) * 1.15, z * 0.85);
      if (d > 5.4) return null;
      return [y >= 88 || ((x + y) & 3) === 0 ? canopyTip(x, y, z) : canopyPrimary(x, y, z), 'foliage'];
    });
  }, 'timber');

  // 6. ARTICULATED SPLINTERED BARK LOWER JAW, CONTOURED TONGUE TROUGH & MOSS BEARD (jaw)
  part('jaw', 'head', jawHinge, [-5, 63, 5], [5, 70, 13], ({ point }) => {
    // Contoured lower bark mandible & sculpted tongue trough (zero voxels behind hinge z=5)
    for (let z = 5; z <= 12; z += 1) {
      for (let x = -4; x <= 4; x += 1) {
        const ax = Math.abs(x);
        if (ax === 4 && z >= 11) continue;
        // Outer bark rim walls (y=66..69)
        if (ax >= 3 || z === 12) {
          for (let y = 66; y <= 69; y += 1) {
            point(x, y, z, y === 69 ? pal.oralGumHex : pal.barkDeep(x, y, z));
          }
        } else {
          // Sculpted interior trough: central glowing-sap tongue ridge (y=68) flanked by depressed trough (y=66)
          const topY = (ax === 0 && z >= 6 && z <= 10) ? 69 : (ax === 1 && z >= 7 && z <= 9) ? 67 : 65;
          for (let y = (z <= 5 ? 66 : 65); y <= Math.max(z <= 5 ? 66 : 65, topY); y += 1) {
            point(x, y, z, y === topY ? pal.oralTongueHex : pal.barkDeep(x, y, z));
          }
        }
      }
    }
    // Hanging moss beard under chin
    box(point, -3, 64, 8, 3, 65, 11, (x, y, z) => (y === 64 ? pal.mossBright(x, y, z) : pal.mossDeep(x, y, z)));
  });

  // 7. GNARLED BRANCH ARMS & MULTI-TWIG HANDS (L = -X, R = +X, clearly articulated with natural shoulder poise!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    part(`arm_${side}_upper`, 'torso', [s * 15, 62, 0], [s * 15 - 7, 42, -7], [s * 15 + 7, 68, 7], ({ point, rod }) => {
      rod(
        [
          [s * 13.0, 62.5, 0.0, 4.6],
          [s * 16.2, 53.0, 0.8, 3.8],
          [s * 17.5, 44.0, 1.5, 3.4],
        ],
        barkShader,
      );
      // Mossy bark shoulder knot
      box(point, s * 15 - 3, 62, -3, s * 15 + 3, 66, 3, pal.mossDeep);
    });

    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 17, 44, 1], [s * 17 - 7, 22, -6], [s * 17 + 7, 46, 12], ({ point, rod }) => {
      // Heavy gnarled timber forearm angling naturally forward into clawed branch hand
      rod(
        [
          [s * 17.2, 44.0, 1.4, 3.4],
          [s * 18.0, 34.5, 3.2, 3.6],
          [s * 18.2, 27.5, 5.0, 3.8],
        ],
        barkShader,
      );
      // Spiraling green moss vine around forearm
      rod([[s * 20.6, 40, 1.5, 1.0], [s * 17.8, 35, 6.2, 1.0], [s * 15.2, 30, 3.8, 1.0]], pal.mossBright);
      // Three thick gnarled branch-finger claws (open grip for hand.L / hand.R)
      rod([[s * 16.2, 27, 6, 1.4], [s * 15.6, 23, 8, 1.1]], pal.barkDeep);
      rod([[s * 18.2, 27, 7, 1.5], [s * 18.2, 22.5, 9, 1.1]], pal.barkDeep);
      rod([[s * 20.2, 27, 6, 1.4], [s * 20.8, 23, 8, 1.1]], pal.barkDeep);
      box(point, s * 18 - 2, 26, 3, s * 18 + 2, 29, 7, pal.heartwood);
    });
  }

  // 8. THICK TREE-ROOT LEGS & SPREADING GNARLED ROOT FEET (L = -X, R = +X, flush at y = 0)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    part(`leg_${side}_upper`, 'pelvis', [s * 8, 34, 0], [s * 8 - 6, 16, -7], [s * 8 + 6, 38, 7], ({ rod }) => {
      rod(
        [
          [s * 8.0, 35.0, 0.0, 4.6],
          [s * 8.5, 26.5, 0.5, 4.1],
          [s * 8.5, 18.5, 0.5, 3.7],
        ],
        barkShader,
      );
    });

    // Even-Y lower pivot at y = 18, lo[1] = 0, broad root feet at y = 0..4 guarantees min.y === 0 on LOD0 & LOD1
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 8, 18, 0], [s * 8 - 7, 0, -8], [s * 8 + 7, 20, 11], ({ point, rod }) => {
      rod([[s * 8.5, 18.5, 0.5, 3.6], [s * 8.5, 6.0, 0.5, 4.0]], barkShader);
      // Mossy ankle collar
      box(point, s * 8 - 3, 7, -3, s * 8 + 3, 10, 4, pal.mossDeep);
      // Wide grounded trunk-root sole flush at y = 0..3
      box(point, s * 8 - 4, 0, -5, s * 8 + 4, 3, 6, (x, y, z) => (y === 0 ? pal.rootEarth(x, y, z) : pal.barkDeep(x, y, z)));
      // Spreading three-prong gnarled tree-root toes gripping the earth at y = 0..2
      box(point, s * 8 - 5, 0, 5, s * 8 - 2, 2, 9, pal.barkMid);
      box(point, s * 8 - 1, 0, 5, s * 8 + 2, 2, 10, pal.barkMid);
      box(point, s * 8 + 3, 0, 4, s * 8 + 5, 2, 8, pal.barkDeep);
      // Rear stabilizing heel root
      box(point, s * 8 - 2, 0, -7, s * 8 + 2, 2, -4, pal.rootEarth);
    });
  }

  const out = r.complete();
  out.specialMaterialChannels = SPECIAL_MATERIAL_CHANNELS;
  return out;
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.676, y: 0, z: -0.364 }),
  max: Object.freeze({ x: 0.676, y: 2.366, z: 0.390 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.026, -0.468, 0.104),
  makeSocket('hand.L', 'arm_L_lower', -0.026, -0.468, 0.104),
  makeSocket('back.high', 'torso', 0, 0.572, -0.260),
  makeSocket('head', 'head', 0, 0.364, 0),
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildTreantRig(ASSET_ID, ctx);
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
  return buildTreantRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  const inst = new ArticulatedCreatureSculptBase({
    id: ASSET_ENTRY.id,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    lore: ASSET_ENTRY.lore,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE,
    combatStats: {
      ...ASSET_ENTRY.combatStats,
      abilities: { ...ASSET_ENTRY.combatStats.abilities },
      actions: [...ASSET_ENTRY.combatStats.actions],
    },
    buildRigFn(_materials, _voxelSize = VOXEL_SIZE, variantSeed = 0) {
      const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
      return buildTreantRig(ASSET_ENTRY.id, { ...ctx, look: ctx.look ?? seededLook });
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
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '树精基础阶',
  nameEn: 'Woodland Treant',
  lore: '在魔力丰沛古林中生出灵智的巨木生灵，沉睡时与普通老树难以分辨；粗糙虬结古树皮躯干覆盖厚实青苔，胸腔木隙透出微光翠绿树液心核，迈动树根足守护深林秘境。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'treant',
    'biped',
    'deep_forest',
    'grove',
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
    declaredPrimitives: 15,
    maxVertices: 8000,
    declaredVertices: 7400,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['timber', 'foliage', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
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
  specialMaterialChannels: SPECIAL_MATERIAL_CHANNELS,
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
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 2.366,
      shoulderWidth: 0.884,
      chestDepth: 0.572,
      waistWidth: 0.546,
      hipWidth: 0.572,
      armLength: 0.936,
      legLength: 0.884,
      headScale: 1.15,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_stomp', 'roar', 'sleep']),
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
  }),
  combatStats: Object.freeze({
    level: 5,
    maxHp: 76,
    ac: 15,
    speed: 7.5,
    abilities: Object.freeze({ STR: 18, DEX: 8, CON: 18, INT: 11, WIS: 14, CHA: 10 }),
    actions: Object.freeze(['bough_slam', 'root_stomp', 'ancient_bellow']),
    xpReward: 260,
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
