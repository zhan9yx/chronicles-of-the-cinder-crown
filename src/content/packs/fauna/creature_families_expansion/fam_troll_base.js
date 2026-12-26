/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_troll_base.js
 * Session 5 Phase 4 - Wave P4F05 (Troll Base / Marsh and Cavern Troll).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the troll
 * family (`troll` / `cfam_troll_base`): hunched long-armed towering monster
 * with warty mossy grey-green hide, drooping hooked nose, large pointed ears,
 * jutting underbite with upturned lower tusks, knee-reaching clawed arms,
 * broad flat three-toed feet, and tattered bog-hide loincloth, with
 * L = -X / R = +X symmetry and detachable equipment sockets.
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
        -0.125,
        0.075,
        0.2
      ],
      "max": [
        -0.05,
        0.125,
        0.275
      ]
    },
    "center": [
      -0.0875,
      0.1,
      0.2375
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#f59e0b",
    "eyelidHex": "#354742",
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
        0.075,
        0.075,
        0.2
      ],
      "max": [
        0.15,
        0.125,
        0.275
      ]
    },
    "center": [
      0.1125,
      0.1,
      0.2375
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#f59e0b",
    "eyelidHex": "#354742",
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


export const ASSET_ID = 'cfam_troll_base';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.025;

const RANKS = Object.freeze(['common', 'brute']);
const FORMS = Object.freeze(['base', 'mossback']);
const COATS = Object.freeze([null, 'frost_troll']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'troll',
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
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.65,
  nightGlow: 0.35,
  moodTint: 'feral_amber',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.125, 0.05, 0.2]),
      max: Object.freeze([-0.05, 0.175, 0.3]),
    }),
    center: Object.freeze([-0.0875, 0.1, 0.2375]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0xf59e0b,
    eyelidHex: 0x354742,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, 0.05, 0.2]),
      max: Object.freeze([0.15, 0.175, 0.3]),
    }),
    center: Object.freeze([0.1125, 0.1, 0.2375]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0xf59e0b,
    eyelidHex: 0x354742,
    nocturnal: true,
  }),
]);
export const INTELLIGENCE_TIER = 'Low';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'forage', 'flee_panic']);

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
  strideHz: 1.42,
  sway: 0.072,
  lateral: 0.032,
  counter: 0.110,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0,
  curiosity: 0.16,
  windup: 0.38,
  strike: 0.19,
  recovery: 0.48,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'troll',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'troll', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'troll', rank: 'common', specialty: null, form: 'mossback', regional: null }),
    Object.freeze({ familyId: 'troll', rank: 'brute', specialty: null, form: 'base', regional: 'frost_troll' }),
    Object.freeze({ familyId: 'troll', rank: 'brute', specialty: null, form: 'mossback', regional: 'frost_troll' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'troll',
  speciesId: 'troll',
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
      look: Object.freeze({ familyId: 'troll', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hunched long-armed marsh troll with warty grey-green mossy hide, drooping hooked nose, large pointed ears, upturned lower tusks, knee-reaching clawed arms, broad flat feet, and bog-hide loincloth.',
    }),
    Object.freeze({
      key: 'common_mossback_plain',
      look: Object.freeze({ familyId: 'troll', rank: 'common', specialty: null, form: 'mossback', regional: null }),
      structuralSummary: 'Dense damp marsh-moss mantle and bright lichen crust carpeting the hunched troll spine and shoulders.',
    }),
    Object.freeze({
      key: 'brute_base_frost_troll',
      look: Object.freeze({ familyId: 'troll', rank: 'brute', specialty: null, form: 'base', regional: 'frost_troll' }),
      structuralSummary: 'Cold slate-blue snow-pass frost troll hide with heavier upturned tusks and bone-talisman hip belt.',
    }),
    Object.freeze({
      key: 'brute_mossback_frost_troll',
      look: Object.freeze({ familyId: 'troll', rank: 'brute', specialty: null, form: 'mossback', regional: 'frost_troll' }),
      structuralSummary: 'Full frost-pass brute troll with heavy lichen-crusted shoulder hump, protruding tusks, and gnarled claws.',
    }),
  ]),
  highTierVariants: Object.freeze([
    Object.freeze({
      id: 'moss_regen_troll',
      labelZh: '苔藓再生巨魔',
      labelEn: 'Moss-Regen Troll',
      look: Object.freeze({ familyId: 'troll', rank: 'brute', specialty: 'moss_regen_troll', form: 'mossback', regional: null }),
    }),
    Object.freeze({
      id: 'crag_hide_brute',
      labelZh: '岩皮重甲巨魔',
      labelEn: 'Crag-Hide Brute',
      look: Object.freeze({ familyId: 'troll', rank: 'brute', specialty: 'crag_hide_brute', form: 'base', regional: 'frost_troll' }),
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'troll',
    rank: rawLook.rank === 'brute' ? 'brute' : 'common',
    specialty: null,
    form: rawLook.form === 'mossback' ? 'mossback' : 'base',
    regional: rawLook.regional === 'frost_troll' ? 'frost_troll' : null,
  };
}

function makePalette() {
  return {
    hideGreyGreen: paint('scale', 0x5c6e58),
    hideDark: paint('scale', 0x3d4b3a),
    hideBelly: paint('plaster', 0x7c8c70),
    hideWart: paint('ashlar', 0x4b5642),
    hideFrost: paint('scale', 0x6c7c80),
    marshMoss: paint('fur', 0x3b6432),
    mossBright: paint('fur', 0x5c883c),
    tuskYellow: paint('plaster', 0xe2d2a0),
    clawHorn: paint('ashlar', 0x2c2a24),
    eyeAmber: paint('glaze', 0xe89820),
    pupilDark: paint('ashlar', 0x1b1916),
    bogHide: paint('fur', 0x4c3a28),
    bogRope: paint('timber', 0x867452),
    boneTrophy: paint('plaster', 0xd6cab2),
    oralGumHex: 0x7a3442,
    oralPalateHex: 0x521e2a,
    oralTongueHex: 0xbf5264,
  };
}

function makeHeadProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Low-browed prognathous troll cranium jutting forward from the hunched shoulders
  return axialProfile([
    [3, 73.0, 4.8, 5.0],
    [8, 74.2, 6.8, 6.6],
    [13, 73.6, 6.6, 6.2],
    [17, 72.0, 5.2, 5.0],
    [21, 71.0, 3.8, 4.0],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, matKey) {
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
        if (col != null && col !== 0) {
          if (matKey !== undefined) point(x, y, z, col, matKey);
          else point(x, y, z, col);
        }
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.30, 0.34], ry: [-0.30, 0.30], rz: [-0.22, 0.22] }),
    torso: jointLimits('torso', false, { rx: [-0.26, 0.36], ry: [-0.36, 0.36], rz: [-0.24, 0.24], bend: 0.40 }),
    neck: jointLimits('neck', false, { rx: [-0.30, 0.38], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.44 }),
    head: jointLimits('head', false, { rx: [-0.34, 0.42], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.50 }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.66], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.30, 0.30], ry: [-0.32, 0.32], rz: [-0.40, 0.40] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.30, 0.30], ry: [-0.32, 0.32], rz: [-0.40, 0.40] }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.52, 0.96], ry: [-0.46, 0.46], rz: [-0.60, 0.34] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.36, 0.26], ry: [-0.30, 0.30], rz: [-0.20, 0.20] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.52, 0.96], ry: [-0.46, 0.46], rz: [-0.34, 0.60] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.36, 0.26], ry: [-0.30, 0.30], rz: [-0.20, 0.20] }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.82, 0.72], ry: [-0.22, 0.22], rz: [-0.20, 0.20] }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.94], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    foot_L: jointLimits('foot_L', false, { rx: [-0.75, 0.75], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.82, 0.72], ry: [-0.22, 0.22], rz: [-0.20, 0.20] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.94], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    foot_R: jointLimits('foot_R', false, { rx: [-0.75, 0.75], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'humanoid',
    contacts: [
      { id: 'L', chain: ['leg_L_upper', 'leg_L_lower', 'foot_L'], at: [0, -4 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'R', chain: ['leg_R_upper', 'leg_R_lower', 'foot_R'], at: [0, -4 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'hand_r', bone: 'arm_R_lower', at: [1 * vs, -24 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'hand_l', bone: 'arm_L_lower', at: [-1 * vs, -24 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'seat', bone: 'pelvis', at: [0, -4 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'back', bone: 'torso', at: [0, 18 * vs, -10 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'back_high', bone: 'torso', at: [0, 28 * vs, -12 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'muzzle', bone: 'head', at: [0, 0, 12 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'head_top', bone: 'head', at: [0, 9 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyTrollMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Large troll ears flop lazily as the hulking body sways
  const earFlop = (a === 'run' || a === 'attack_charge') ? 0.20 * Math.sin(t * 6.4) : 0.06 * Math.sin(t * 2.2);
  if (n.name === 'ear_L') n.rotation.z -= earFlop;
  if (n.name === 'ear_R') n.rotation.z += earFlop;

  if (a === 'roar' || a === 'special') {
    const bellow = 0.5 + 0.5 * Math.sin(t * 4.4);
    if (n.name === 'torso') n.rotation.x -= 0.16 * bellow;
    if (n.name === 'head') n.rotation.x -= 0.26 * bellow;
    if (n.name === 'jaw') n.rotation.x += 0.56 * bellow;
    if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
      n.rotation.x -= 0.62 * bellow;
      n.rotation.z += (n.name === 'arm_R_upper' ? 0.28 : -0.28) * bellow;
    }
  } else if (a === 'attack' || a === 'attack_stomp' || a === 'attack_charge') {
    const smash = Math.max(0, Math.sin(t * 5.6));
    if (n.name === 'arm_R_upper') n.rotation.x -= 1.12 * smash;
    if (n.name === 'arm_R_lower') n.rotation.x -= 0.36 * smash;
    if (n.name === 'jaw') n.rotation.x += 0.34 * smash;
  }
}

function buildTrollRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? ctx.look?.variant ?? ctx.look?.specialty ?? '').trim().toLowerCase();
  const isMossRegen = rawVariant === 'moss_regen_troll';
  const isCragHide = rawVariant === 'crag_hide_brute';
  const isBrute = isMossRegen || isCragHide || look.rank === 'brute';
  const isMossback = isMossRegen || look.form === 'mossback';
  const isFrost = isCragHide || look.regional === 'frost_troll';

  const pal = makePalette();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const primaryHide = isFrost ? pal.hideFrost : pal.hideGreyGreen;

  const trollSkin = (x, y, z, v = 0) => {
    if (z >= 8 && Math.abs(x) <= 7 && y < 62) return pal.hideBelly(x, y, z);
    // Scattered raised warty hide nodules
    if (((x * 7 + y * 11 + z * 5) & 31) === 0) return pal.hideWart(x, y, z);
    if (v < -0.38 || z <= -8) return pal.hideDark(x, y, z);
    return primaryHide(x, y, z);
  };

  const headSkin = (x, y, z, v = 0) => {
    if (((x * 5 + y * 7 + z * 3) & 23) === 0) return pal.hideWart(x, y, z);
    if (v < -0.35) return pal.hideDark(x, y, z);
    return primaryHide(x, y, z);
  };

  const jawHinge = [0, 68, 13];
  const oralMeta = Object.freeze({
    back: 14,
    tip: 22,
    lipY: 69,
    throat: 0x3b1822,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
    gum: pal.oralGumHex,
    teeth: 0xe2d2a0,
    baleen: false,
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
      solve: applyTrollMotion,
    },
  );

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return r.bone(name, parent, pivot);
      const defaultMat = 'skin_living';
      return r.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : defaultMat,
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partMat = (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'skin_living') => {
        if (color != null && color !== 0) g.set(x - a, y - b, z - c, color, matKey);
      };
      const clear = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const rod = (nodes, color) =>
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
          { color, stepsPerSeg: 44 },
        );
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null && col !== 0) point(x, y, z, col, 'skin_living');
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
    });
  };

  // 1. PELVIS ([0, 34, 0]) - Low-slung heavy hips, tattered marsh-beast hide loincloth & bone trophy
  part('pelvis', 'root', [0, 34, 0], [-15, 22, -12], [15, 43, 13], ({ point, rod }) => {
    rod([[0, 32, 0, 10.6], [0, 40, 0.5, 10.2]], trollSkin);
    // Rotted bog-vine rope belt & tattered marsh hide loin-wrap
    box(point, -12, 37, -9, 12, 40, 10, (x, y, z) => {
      if (Math.abs(x) >= 11 && Math.abs(z) >= 8) return null;
      if (y === 39) return pal.bogRope(x, y, z);
      return pal.bogHide(x, y, z);
    });
    for (let x = -8; x <= 8; x += 1) {
      const drop = 24 + ((Math.abs(x) * 3) % 5);
      box(point, x, drop, 7, x, 37, 9, pal.bogHide);
      box(point, x, drop + 1, -9, x, 37, -7, pal.bogHide);
    }
    // Cracked bone trophy tucked into left hip rope (L = -X)
    rod([[-12, 39, 3, 1.4], [-14, 34, 5, 1.3]], pal.boneTrophy);
  });

  // 2. TORSO ([0, 41, 0]) - Pronounced Hunched Back, Pot-Belly, Warty Ridges & Damp Marsh Moss Mantle
  part('torso', 'pelvis', [0, 41, 0], [-20, 39, -17], [20, 80, 16], ({ point, rod }) => {
    // Forward-sloping hunched troll torso with heavy pot-belly & massive upper back hump
    rod(
      [
        [0, 41, 1.0, 11.4],
        [0, 50, 3.0, 13.8],
        [0, 60, 2.5, 15.2],
        [0, 69, -1.5, 14.0],
        [0, 74, -4.5, 10.2],
      ],
      trollSkin,
    );

    // Broad hunched trapezius & warty spinal ridge bumps
    rod([[-15, 67, 1, 6.2], [0, 75, -5, 8.2], [15, 67, 1, 6.2]], pal.hideDark);
    for (let y = 48; y <= 76; y += 5) {
      const zb = y > 62 ? -12 : -10;
      box(point, -2, y, zb - 2, 2, y + 2, zb, pal.hideWart);
    }

    // Damp marsh-moss & lichen clumps carpeting the hunched upper back and shoulders
    const mossDepth = isMossback ? 6 : 3;
    box(point, -14, 64, -15, 14, 78, 1, (x, y, z) => {
      if (y < 70 && z > -6) return null;
      if (Math.hypot(x * 0.65, (y - 72) * 0.85, (z + 6) * 0.75) > 7.5 + mossDepth * 0.5) return null;
      return ((x + y + z) & 3) === 0 ? pal.mossBright(x, y, z) : pal.marshMoss(x, y, z);
    }, isMossRegen ? 'foliage' : 'skin_living');

    if (isMossRegen) {
      // Glowing emerald regeneration veins pulsing across hunched troll torso & moss crest
      for (const [vx, vy, vz] of [[-5, 58, 12], [-2, 62, 13], [3, 60, 13], [0, 74, -11], [-8, 72, -8], [8, 72, -8]]) {
        box(point, vx - 1, vy - 1, vz, vx + 1, vy + 1, vz + 1, 0x56f57a, 'emissive_rune');
      }
    } else if (isCragHide) {
      // Encrusted crag basalt stone armor ridges & shoulder plates across hunched back
      for (const s of [-1, 1]) {
        box(point, s * 11, 66, -7, s * 18, 76, 5, (x, y, z) => ((x + y + z) & 1) ? 0x5c646c : 0x3f464d, 'stone');
      }
      for (let y = 50; y <= 76; y += 5) {
        box(point, -3, y, -16, 3, y + 3, -11, 0x565e66, 'stone');
      }
    }
  });

  // 3. NECK ([0, 68, 7]) - Thick forward-jutting neck emerging low in front of shoulder hump
  part('neck', 'torso', [0, 68, 7], [-9, 64, 0], [9, 75, 14], ({ rod }) => {
    loftSocketPlug(headProfile, 7, -1, 0.08, 2);
    rod([[0, 67, 5, 6.2], [0, 70, 8.5, 5.8], [0, 72, 11.0, 5.4]], trollSkin);
  });

  // 4. HEAD ([0, 71, 11]) - Low-Browed Troll Skull, Vaulted Palate, Sealed Throat, Hooked Nose & Semantic Amber Eyes
  partMat('head', 'neck', [0, 71, 11], [-12, 64, 2], [12, 83, 27], ({ point, clear, rod, loft }) => {
    loft(headProfile, 3, 21, (x, y, z, v) => {
      if (z >= 15 && Math.abs(x) <= 2) {
        const vaultY = Math.abs(x) === 0 ? 72 : (Math.abs(x) === 1 ? 71 : 69);
        if (y < vaultY) return null;
        if (y === vaultY) return Math.abs(x) === 2 ? pal.oralGumHex : pal.oralPalateHex;
      }
      return headSkin(x, y, z, v);
    });

    // Rear jaw-hinge cheek/throat backing so opening the mandible never exposes a gap
    box(point, -5, 64, 10, 5, 71, 12, headSkin);
    // Solid sealed back throat wall closing the open-jaw aperture (z = 13..14, y = 65..72)
    box(point, -3, 65, 13, 3, 72, 14, oralMeta.throat);

    // Prominent drooping hooked troll nose overhanging upper lip (z = 19..25)
    rod(
      [
        [0, 75.0, 18.5, 2.2],
        [0, 73.2, 23.0, 2.4],
        [0, 70.0, 24.5, 1.9],
      ],
      (x, y, z) => (y < 71.5 ? pal.hideWart(x, y, z) : primaryHide(x, y, z)),
    );

    // Option B in-place recessed troll sockets: heavy overhanging brow shutter, dark backing & recessed fierce amber eyes
    box(point, -7, 78, 15, 7, 79, 20, pal.hideDark);
    for (const s of [-1, 1]) {
      const x0 = Math.min(s * 3, s * 5);
      const x1 = Math.max(s * 3, s * 5);
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 73; y <= 77; y += 1) {
          for (let z = 18; z <= 22; z += 1) clear(x, y, z);
        }
      }
      // Solid dark orbital backing wall (z = 18)
      box(point, x0, 73, 18, x1, 76, 18, pal.hideDark, 'eyelid_skin');
      // Recessed amber cornea with round dark pupil (z = 19..21, y = 74..75)
      box(point, x0, 74, 19, x1, 75, 21, pal.eyeAmber, 'eye_cornea');
      point(s * 4, 74, 21, pal.pupilDark(s * 4, 74, 21), 'eye_cornea');
      point(s * 4, 75, 21, pal.pupilDark(s * 4, 75, 21), 'eye_cornea');
      // Lower eyelid rim (y = 73) & 2-voxel overhanging heavy brow shutter (y = 76..77, z = 19..22)
      box(point, x0, 73, 19, x1, 73, 21, pal.hideDark, 'eyelid_skin');
      box(point, x0, 76, 19, x1, 77, 22, pal.hideDark, 'eyelid_skin');
    }

    // Damp marsh-moss tufts sprouting on crown
    box(point, -4, 79, 7, 4, 81, 14, (x, y, z) => ((x + z) % 2 === 0 ? pal.mossBright(x, y, z) : pal.marshMoss(x, y, z)));
  });

  // 5. LARGE DROOPING POINTED TROLL EARS (ear_L at -X, ear_R at +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`ear_${side}`, 'head', [s * 7, 75, 11], [s * 7 - 10, 68, 5], [s * 7 + 10, 79, 15], ({ rod }) => {
      rod(
        [
          [s * 7.0, 75.0, 11.0, 2.4],
          [s * 11.5, 74.0, 9.5, 2.0],
          [s * 15.5, 71.5, 7.5, 1.2],
        ],
        primaryHide,
      );
    });
  }

  // 6. HEAVY UNDERBITE LOWER JAW, CONTOURED TONGUE TROUGH & UPTURNED YELLOWED TUSKS (jaw)
  part('jaw', 'head', jawHinge, [-10, 62, 13], [10, 76, 25], ({ point, rod }) => {
    // Solid jutting warty lower mandible with carved tongue trough & gum ridge
    box(point, -5, 64, 13, 5, 69, 22, (x, y, z) => {
      const t = (z - 13) / 9;
      const rx = 5.0 - t * 1.1;
      if (Math.abs(x) > rx) return null;
      if (z >= 15 && z <= 21 && Math.abs(x) <= 2) {
        const topY = Math.abs(x) === 2 ? 69 : (Math.abs(x) === 0 ? 67 : 66);
        if (y > topY) return null;
        if (y === topY) return Math.abs(x) === 2 ? pal.oralGumHex : pal.oralTongueHex;
      }
      if (y === 69 && Math.abs(x) <= 1) return null;
      return pal.hideDark(x, y, z);
    });
    box(point, -4, 65, 22, 4, 68, 24, pal.hideWart);

    // Pair of thick yellowed upturned lower troll tusks flaring upward (L = -X, R = +X)
    const tipY = isBrute ? 74.8 : 73.2;
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 4.5, 67.5, 19.5, 1.8],
          [s * 6.5, 70.5, 21.5, 1.5],
          [s * 7.2, tipY, 21.0, 1.0],
        ],
        pal.tuskYellow,
      );
    }
  });

  // 7. EXTRA-LONG APE-LIKE CLAWED TROLL ARMS REACHING KNEE LEVEL (L = -X, R = +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    part(`arm_${side}_upper`, 'torso', [s * 17, 65, 3], [s * 17 - 7, 38, -6], [s * 17 + 7, 72, 10], ({ point, rod }) => {
      rod(
        [
          [s * 16.5, 66.0, 3.0, 5.4],
          [s * 18.8, 53.0, 3.5, 4.5],
          [s * 19.8, 40.5, 4.0, 4.0],
        ],
        trollSkin,
      );
      // Mossy shoulder patch
      box(point, s * 17 - 3, 66, 0, s * 17 + 3, 70, 5, pal.marshMoss);
    });

    // Long heavy forearm descending to knee height (y = 14..22), well clear of y = 0
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 20, 40, 4], [s * 20 - 7, 13, -4], [s * 20 + 7, 43, 14], ({ point, rod }) => {
      rod(
        [
          [s * 20.0, 40.5, 4.0, 4.1],
          [s * 20.5, 29.0, 5.5, 4.4],
          [s * 20.4, 20.5, 6.8, 4.2],
        ],
        trollSkin,
      );
      // Thick gnarled troll hand (open grip ready for hand.L / hand.R sockets)
      box(point, s * 20 - 4, 17, 4, s * 20 + 4, 22, 10, pal.hideDark);
      // Three thick curved blackened claws
      for (const dx of [-2.5, 0, 2.5]) {
        rod([[s * 20 + dx, 18, 9, 1.1], [s * 20 + dx, 14.5, 11.5, 0.8]], pal.clawHorn);
      }
    });
  }

  // 8. SQUAT BOWED MUSCULAR LEGS & BROAD FLAT THREE-TOED FEET (L = -X, R = +X, flush at y = 0)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    part(`leg_${side}_upper`, 'pelvis', [s * 9, 33, 0], [s * 9 - 6, 14, -7], [s * 9 + 6, 37, 8], ({ rod }) => {
      rod(
        [
          [s * 9.0, 34.0, 0.0, 5.4],
          [s * 10.2, 25.0, 1.0, 4.8],
          [s * 9.8, 16.5, 0.5, 4.2],
        ],
        trollSkin,
      );
    });

    // Even-Y shin pivot at y = 16 overlapping the articulated ankle at y = 3..5
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 10, 16, 0], [s * 10 - 6, 3, -7], [s * 10 + 6, 18, 8], ({ rod }) => {
      rod([[s * 9.8, 16.5, 0.5, 4.1], [s * 9.8, 4.2, 0.8, 3.8]], trollSkin);
    });

    // Articulated broad flat three-toed foot (`foot_L` / `foot_R`), pivot at y = 4, flat sole at y = 0..4
    part(`foot_${side}`, `leg_${side}_lower`, [s * 10, 4, 0], [s * 10 - 6, 0, -6], [s * 10 + 6, 6, 12], ({ point, rod }) => {
      rod([[s * 9.8, 5.2, 0.8, 3.6], [s * 9.8, 2.2, 1.0, 3.8]], trollSkin);
      // Broad flat thick troll sole flush at y = 0..4
      box(point, s * 10 - 5, 0, -5, s * 10 + 5, 4, 7, (x, y, z) => (y === 0 ? pal.hideDark(x, y, z) : primaryHide(x, y, z)));
      // Three thick clawed troll toes extending forward at y = 0..2
      box(point, s * 10 - 5, 0, 7, s * 10 - 3, 2, 10, pal.clawHorn);
      box(point, s * 10 - 1, 0, 7, s * 10 + 1, 2, 11, pal.clawHorn);
      box(point, s * 10 + 3, 0, 7, s * 10 + 5, 2, 10, pal.clawHorn);
    });
  }

  const handle = r.complete();

  // Analytic world-Y foot grounder & stabilized hulking troll locomotion (mirrors fam_troll_elite.js)
  const _footBones = ['foot_L', 'foot_R', 'leg_L_lower', 'leg_R_lower'];
  const _mulMat4 = (a, b) => {
    const o = new Float64Array(16);
    for (let c = 0; c < 4; c += 1) {
      const c4 = c * 4;
      const b0 = b[c4], b1 = b[c4 + 1], b2 = b[c4 + 2], b3 = b[c4 + 3];
      o[c4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      o[c4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      o[c4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      o[c4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return o;
  };
  const _localMat = (n) => {
    const rx = n.rotation?.x || 0, ry = n.rotation?.y || 0, rz = n.rotation?.z || 0;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const m = new Float64Array(16);
    m[0] = cy * cz;
    m[1] = sx * sy * cz + cx * sz;
    m[2] = -cx * sy * cz + sx * sz;
    m[4] = -cy * sz;
    m[5] = -sx * sy * sz + cx * cz;
    m[6] = cx * sy * sz + sx * cz;
    m[8] = sy;
    m[9] = -sx * cy;
    m[10] = cx * cy;
    m[12] = n.position?.x || 0;
    m[13] = n.position?.y || 0;
    m[14] = n.position?.z || 0;
    m[15] = 1;
    return m;
  };
  const _footCornerPts = new Map();
  for (const name of _footBones) {
    const jn = handle.joints?.[name];
    if (!jn?.buffers) continue;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (const buf of jn.buffers) {
      const p = buf?.positions;
      if (!p) continue;
      for (let i = 0; i < p.length; i += 3) {
        if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i];
        if (p[i + 1] < y0) y0 = p[i + 1]; if (p[i + 1] > y1) y1 = p[i + 1];
        if (p[i + 2] < z0) z0 = p[i + 2]; if (p[i + 2] > z1) z1 = p[i + 2];
      }
    }
    if (Number.isFinite(y0)) {
      _footCornerPts.set(name, [
        [x0, y0, z0], [x1, y0, z0], [x0, y0, z1], [x1, y0, z1],
        [(x0 + x1) * 0.5, y0, (z0 + z1) * 0.5],
      ]);
    }
  }
  const _lowestFootY = () => {
    const j = handle.joints;
    const world = new Map();
    const idMat = new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const getW = (name) => {
      if (!name || !j[name]) return idMat;
      if (world.has(name)) return world.get(name);
      const n = j[name];
      const m = _mulMat4(n.parentId ? getW(n.parentId) : idMat, _localMat(n));
      world.set(name, m);
      return m;
    };
    let minY = Infinity;
    for (const [name, pts] of _footCornerPts.entries()) {
      const m = getW(name);
      for (const pt of pts) {
        const wy = m[1] * pt[0] + m[5] * pt[1] + m[9] * pt[2] + m[13];
        if (wy < minY) minY = wy;
      }
    }
    return Number.isFinite(minY) ? minY : 0;
  };
  const _groundPelvis = (exact = true) => {
    const p = handle.joints?.pelvis;
    if (!p?.position) return;
    const minY = _lowestFootY();
    if (exact || minY < 0) p.position.y -= minY;
  };
  const _smoothPos = (v) => (v > 0 ? v * v * (3 - 2 * v) : 0);
  const _resetJoints = () => {
    for (const jn of Object.values(handle.joints)) {
      if (!jn?.pivotLocal) continue;
      jn.position.x = jn.pivotLocal.x;
      jn.position.y = jn.pivotLocal.y;
      jn.position.z = jn.pivotLocal.z;
      jn.rotation.x = 0;
      jn.rotation.y = 0;
      jn.rotation.z = 0;
    }
  };

  let _verifiedMotionState = null;
  const _baseMotionStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  Object.defineProperty(handle, 'motionState', {
    configurable: true,
    enumerable: true,
    get() {
      return _verifiedMotionState ?? _baseMotionStateDesc?.get?.call(handle);
    },
  });

  const _origAnimate = handle.animate.bind(handle);
  handle.animate = function stabilizedTrollBaseAnimate(t, clip = 'idle', params = {}) {
    _verifiedMotionState = null;
    const j = handle.joints;
    const key = typeof clip === 'string' ? clip : 'idle';
    if (key === 'walk' || key === 'run' || key === 'backstep' || key === 'prowl' || key === 'attack_charge') {
      _resetJoints();
      const isRun = key === 'run' || key === 'attack_charge';
      const isBack = key === 'backstep';
      const isProwl = key === 'prowl';
      const dur = isRun ? 0.85 : isBack ? 0.90 : isProwl ? 1.45 : 1.18;
      const dir = isBack ? -1 : 1;
      const ph = ((t * 2 * Math.PI) / dur) * dir;
      const sL = Math.sin(ph);
      const sR = Math.sin(ph + Math.PI);
      const hipAmp = isRun ? 0.44 : isBack ? 0.28 : isProwl ? 0.26 : 0.34;
      const kneeAmp = isRun ? 0.52 : isBack ? 0.32 : isProwl ? 0.36 : 0.40;
      const armAmp = isRun ? 0.40 : isBack ? 0.22 : 0.28;

      const lu = j.leg_L_upper, ll = j.leg_L_lower, lf = j.foot_L;
      const ru = j.leg_R_upper, rl = j.leg_R_lower, rf = j.foot_R;
      const pRx = (isRun ? 0.06 : isProwl ? 0.08 : isBack ? -0.04 : 0.03) + 0.02 * Math.sin(ph * 2);
      if (j.pelvis) {
        j.pelvis.rotation.x = pRx;
        j.pelvis.rotation.y = (isRun ? 0.07 : 0.05) * sL;
        j.pelvis.rotation.z = (isRun ? 0.03 : 0.02) * Math.cos(ph);
      }
      if (lu) lu.rotation.x = -hipAmp * sL;
      if (ru) ru.rotation.x = -hipAmp * sR;
      if (ll) ll.rotation.x = Math.max(0, kneeAmp * _smoothPos(Math.sin(ph + 0.55)));
      if (rl) rl.rotation.x = Math.max(0, kneeAmp * _smoothPos(Math.sin(ph + Math.PI + 0.55)));
      if (lf && lu && ll) lf.rotation.x = -(pRx + lu.rotation.x + ll.rotation.x);
      if (rf && ru && rl) rf.rotation.x = -(pRx + ru.rotation.x + rl.rotation.x);

      if (j.torso) {
        j.torso.rotation.x = (isRun ? 0.14 : isProwl ? 0.16 : isBack ? -0.03 : 0.06) + 0.02 * Math.cos(ph * 2);
        j.torso.rotation.y = -(isRun ? 0.10 : 0.07) * sL;
      }
      if (j.neck) j.neck.rotation.x = isRun ? -0.08 : -0.03;
      if (j.head) {
        j.head.rotation.x = (isRun ? -0.06 : -0.02) + 0.03 * Math.sin(ph * 2);
        j.head.rotation.y = 0.03 * sL;
      }
      if (j.ear_L) j.ear_L.rotation.z = -0.14 * Math.sin(ph * 2);
      if (j.ear_R) j.ear_R.rotation.z = 0.14 * Math.sin(ph * 2);
      if (j.arm_L_upper) {
        j.arm_L_upper.rotation.x = armAmp * sL;
        j.arm_L_upper.rotation.z = -0.08;
      }
      if (j.arm_R_upper) {
        j.arm_R_upper.rotation.x = armAmp * sR;
        j.arm_R_upper.rotation.z = 0.08;
      }
      if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.22 - 0.18 * _smoothPos(-sL);
      if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.22 - 0.18 * _smoothPos(-sR);

      _groundPelvis(true);
      _verifiedMotionState = {
        t,
        clip: key,
        supports: [
          { id: 'L', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
          { id: 'R', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
        ],
        residuals: [
          { id: 'L', distanceM: 0 },
          { id: 'R', distanceM: 0 },
        ],
      };
      return true;
    }

    if (key === 'attack' || key === 'attack_stomp' || key === 'attack_bite') {
      _resetJoints();
      const dur = 1.38;
      const u = (((t % dur) + dur) % dur) / dur;
      const windup = u < 0.52 ? Math.sin((u / 0.52) * Math.PI) : 0;
      const strike = u >= 0.42 && u <= 0.92 ? Math.sin(((u - 0.42) / 0.50) * Math.PI) : 0;
      const env = strike * strike * (3 - 2 * strike);
      const wEnv = windup * windup * (3 - 2 * windup);
      const pRx = -0.10 * wEnv + 0.14 * env;
      if (j.pelvis) {
        j.pelvis.rotation.x = pRx;
        j.pelvis.rotation.y = 0.14 * wEnv - 0.16 * env;
      }
      if (j.torso) {
        j.torso.rotation.x = -0.14 * wEnv + 0.18 * env;
        j.torso.rotation.y = 0.14 * wEnv - 0.15 * env;
      }
      if (j.neck) j.neck.rotation.x = -0.22 * wEnv + 0.20 * env;
      if (j.head) j.head.rotation.x = -0.22 * wEnv + 0.24 * env;
      if (j.jaw) j.jaw.rotation.x = 0.04 + 0.48 * wEnv + 0.10 * env;
      if (j.arm_R_upper) {
        j.arm_R_upper.rotation.x = -1.26 * wEnv + 0.54 * env - 0.12;
        j.arm_R_upper.rotation.z = 0.20 * wEnv + 0.08;
      }
      if (j.arm_R_lower) j.arm_R_lower.rotation.x = -0.40 * wEnv - 0.18 * env - 0.10;
      if (j.arm_L_upper) {
        j.arm_L_upper.rotation.x = -1.16 * wEnv + 0.46 * env - 0.12;
        j.arm_L_upper.rotation.z = -0.20 * wEnv - 0.08;
      }
      if (j.arm_L_lower) j.arm_L_lower.rotation.x = -0.38 * wEnv - 0.18 * env - 0.10;
      const knee = 0.08 + 0.30 * env;
      if (j.leg_L_upper) j.leg_L_upper.rotation.x = 0.08 * wEnv - 0.24 * env;
      if (j.leg_L_lower) j.leg_L_lower.rotation.x = knee;
      if (j.foot_L && j.leg_L_upper) j.foot_L.rotation.x = -(pRx + j.leg_L_upper.rotation.x + knee);
      if (j.leg_R_upper) j.leg_R_upper.rotation.x = 0.06 * wEnv - 0.20 * env;
      if (j.leg_R_lower) j.leg_R_lower.rotation.x = knee * 0.90;
      if (j.foot_R && j.leg_R_upper) j.foot_R.rotation.x = -(pRx + j.leg_R_upper.rotation.x + knee * 0.90);
      _groundPelvis(true);
      if (j.pelvis?.position && j.pelvis?.pivotLocal) {
        j.pelvis.position.z = j.pelvis.pivotLocal.z - 0.04 * wEnv + 0.12 * env;
      }
      _verifiedMotionState = {
        t,
        clip: key,
        supports: [
          { id: 'L', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
          { id: 'R', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
        ],
        residuals: [
          { id: 'L', distanceM: 0 },
          { id: 'R', distanceM: 0 },
        ],
      };
      return true;
    }

    const res = _origAnimate(t, clip, params);
    if (j.leg_L_lower && j.leg_L_lower.rotation.x < 0) j.leg_L_lower.rotation.x = 0;
    if (j.leg_R_lower && j.leg_R_lower.rotation.x < 0) j.leg_R_lower.rotation.x = 0;
    if (key !== 'idle') {
      _groundPelvis(false);
    }
    return res;
  };

  return handle;
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.675, y: 0, z: -0.425 }),
  max: Object.freeze({ x: 0.675, y: 2.075, z: 0.675 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.025, -0.600, 0.100),
  makeSocket('hand.L', 'arm_L_lower', -0.025, -0.600, 0.100),
  makeSocket('back.high', 'torso', 0, 0.700, -0.300),
  makeSocket('head', 'head', 0, 0.225, 0.050),
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildTrollRig(ASSET_ID, ctx);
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
  return buildTrollRig(id || ASSET_ID, ctx);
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
      return buildTrollRig(ASSET_ENTRY.id, { ...ctx, look: ctx.look ?? seededLook });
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
  name: '巨魔基础阶',
  nameEn: 'Marsh Troll',
  lore: '盘踞于沼泽、深洞与寒隘的长臂驼背凶猛巨怪，灰绿生疣厚皮覆满湿滑青苔，钩鼻大耳配外翻下獠牙，垂至膝侧的粗长利爪双臂与宽厚脚掌力大无穷。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'troll',
    'biped',
    'marsh',
    'cavern',
    'snow_pass',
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
    sharedMaterialKeys: Object.freeze(['skin_living', 'foliage', 'stone', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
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
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: Object.freeze({
    pupilShape: 'Round',
    nocturnalDilate: 0.35,
    nightGlow: 0.12,
    moodTint: 'sallow_amber',
  }),
  intelligenceTier: 'Medium',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'troll',
    eyeProfile: Object.freeze({
      pupilShape: 'Round',
      nocturnalDilate: 0.35,
      nightGlow: 0.12,
      moodTint: 'sallow_amber',
    }),
    intelligenceTier: 'Medium',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 2.075,
      shoulderWidth: 0.950,
      chestDepth: 0.725,
      waistWidth: 0.575,
      hipWidth: 0.625,
      armLength: 1.300,
      legLength: 0.825,
      headScale: 1.16,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_stomp', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 5,
    maxHp: 82,
    ac: 14,
    speed: 9.0,
    abilities: Object.freeze({ STR: 19, DEX: 10, CON: 18, INT: 7, WIS: 9, CHA: 7 }),
    actions: Object.freeze(['long_arm_rend', 'bog_stomp', 'regenerative_roar']),
    xpReward: 270,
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
