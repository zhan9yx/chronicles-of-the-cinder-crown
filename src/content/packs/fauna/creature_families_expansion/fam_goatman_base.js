/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_goatman_base.js
 * Session 5 Phase 4 - Wave P4F03 (Goatman Base / Nomadic Highland Hunter).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the goatman
 * family (`goatman` / `cfam_goatman_base`): sweeping corrugated spiral horns,
 * elongated caprine muzzle and shaggy chin beard, digitigrade reverse-jointed
 * cloven-hoof legs, coarse pelt loin-wrap, hemp-cord bone charms, and weathered
 * copper herd bells, with L = -X / R = +X symmetry and detachable sockets.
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
        -0.09,
        0.036,
        0.09
      ],
      "max": [
        -0.054,
        0.09,
        0.162
      ]
    },
    "center": [
      -0.072,
      0.063,
      0.126
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e6a82e",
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
        0.072,
        0.036,
        0.09
      ],
      "max": [
        0.108,
        0.09,
        0.162
      ]
    },
    "center": [
      0.09,
      0.063,
      0.126
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.018,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e6a82e",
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


export const ASSET_ID = 'cfam_goatman_base';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.018;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'great_horns']);
const COATS = Object.freeze([null, 'crag_ash']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'goatman',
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
  'graze',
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
      min: Object.freeze([-0.09, 0.018, 0.072]),
      max: Object.freeze([-0.054, 0.108, 0.162]),
    }),
    center: Object.freeze([-0.072, 0.063, 0.126]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'HorizontalRect',
    irisHex: 0xe6a82e,
    eyelidHex: 0x3b3029,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.072, 0.018, 0.072]),
      max: Object.freeze([0.108, 0.108, 0.162]),
    }),
    center: Object.freeze([0.09, 0.063, 0.126]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.018,
    pupilShape: 'HorizontalRect',
    irisHex: 0xe6a82e,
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
  idle: 'forage',
  strideHz: 1.58,
  sway: 0.058,
  lateral: 0.028,
  counter: 0.088,
  crestLag: 0.24,
  breathHz: 0.56,
  breath: 0.010,
  curiosity: 0.28,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.40,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'goatman',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'goatman', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'goatman', rank: 'common', specialty: null, form: 'great_horns', regional: null }),
    Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: null, form: 'base', regional: 'crag_ash' }),
    Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: null, form: 'great_horns', regional: 'crag_ash' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'goatman',
  speciesId: 'goatman',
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
      look: Object.freeze({ familyId: 'goatman', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Agile nomadic highland goatman hunter with spiral horns, long caprine muzzle and shaggy beard, reverse-jointed cloven hooves, pelt loin-wrap, hemp bone charms, and old copper bell.',
    }),
    Object.freeze({
      key: 'common_great_horns_plain',
      look: Object.freeze({ familyId: 'goatman', rank: 'common', specialty: null, form: 'great_horns', regional: null }),
      structuralSummary: 'Wider sweeping ram-spiral horns curling past the cheeks over the agile highland nomad silhouette.',
    }),
    Object.freeze({
      key: 'veteran_base_crag_ash',
      look: Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: null, form: 'base', regional: 'crag_ash' }),
      structuralSummary: 'Ash-grey highland fleece with twin weathered copper herd-bells, heavier shoulder pelt, and bone-talisman baldric.',
    }),
    Object.freeze({
      key: 'veteran_great_horns_crag_ash',
      look: Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: null, form: 'great_horns', regional: 'crag_ash' }),
      structuralSummary: 'Full veteran crag-ash nomad with sweeping great spiral horns, twin copper bells, and layered pelt mantle.',
    }),
  ]),
  highTierVariants: Object.freeze([
    Object.freeze({
      id: 'ram_horn_charger',
      labelZh: '铁角冲锋羊头人',
      labelEn: 'Ram-Horn Charger',
      look: Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: 'ram_horn_charger', form: 'great_horns', regional: 'crag_ash' }),
    }),
    Object.freeze({
      id: 'horn_cleaver',
      labelZh: '角刃劈砍羊头人',
      labelEn: 'Horn-Cleaver',
      look: Object.freeze({ familyId: 'goatman', rank: 'veteran', specialty: 'horn_cleaver', form: 'great_horns', regional: null }),
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'goatman',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'great_horns' ? 'great_horns' : 'base',
    regional: rawLook.regional === 'crag_ash' ? 'crag_ash' : null,
  };
}

function makePalette() {
  return {
    coatTawny: paint('fur', 0x7b6550),
    coatDark: paint('fur', 0x4f3e30),
    coatCream: paint('fur', 0xb8a389),
    coatAsh: paint('fur', 0x6b6762),
    hornRidge: paint('ashlar', 0x3b3530),
    hornTip: paint('ashlar', 0x585046),
    hoofBlack: paint('ashlar', 0x262220),
    peltWrap: paint('fur', 0x5c422c),
    hempCord: paint('timber', 0xa68e62),
    boneCharm: paint('plaster', 0xe2d6be),
    agedCopper: paint('metal', 0xb2733e),
    verdigris: paint('ashlar', 0x558478),
    eyeGold: paint('glaze', 0xdeb232),
    pupilDark: paint('ashlar', 0x1d1917),
    oralGumHex: 0x8c444c,
    oralPalateHex: 0x642e38,
    oralTongueHex: 0xcf6874,
  };
}

function makeHeadProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Narrow elongated caprine skull tapering gracefully into a long goat muzzle
  return axialProfile([
    [-4, 80.5, 4.4, 4.6],
    [1, 81.2, 6.2, 6.0],
    [6, 80.6, 5.8, 5.6],
    [11, 79.0, 4.4, 4.6],
    [16, 77.6, 3.2, 3.4],
    [20, 77.0, 2.4, 2.6],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, matKey = 1) {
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
        if (col != null && col !== 0) point(x, y, z, col, matKey);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.34, 0.36], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
    torso: jointLimits('torso', false, { rx: [-0.30, 0.36], ry: [-0.42, 0.42], rz: [-0.26, 0.26], bend: 0.44 }),
    neck: jointLimits('neck', false, { rx: [-0.36, 0.44], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.50 }),
    head: jointLimits('head', false, { rx: [-0.40, 0.48], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.56 }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.58], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.32, 0.32], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.32, 0.32], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.42], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.48, 0.96], ry: [-0.50, 0.50], rz: [-0.64, 0.36] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.40, 0.24], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.48, 0.96], ry: [-0.50, 0.50], rz: [-0.36, 0.64] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.40, 0.24], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.94, 0.82], ry: [-0.26, 0.26], rz: [-0.22, 0.22] }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 1.04], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.94, 0.82], ry: [-0.26, 0.26], rz: [-0.22, 0.22] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 1.04], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'humanoid',
    bendSign: { L: 1, R: 1 },
    contacts: [
      { id: 'L', chain: ['leg_L_upper', 'leg_L_lower'], at: [0, -20 * vs, 6 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'R', chain: ['leg_R_upper', 'leg_R_lower'], at: [0, -20 * vs, 6 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'hand_r', bone: 'arm_R_lower', at: [1 * vs, -18 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'hand_l', bone: 'arm_L_lower', at: [-1 * vs, -18 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'back_high', bone: 'torso', at: [0, 22 * vs, -9 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'head_top', bone: 'head', at: [0, 10 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyGoatmanMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Alert caprine ear flicks & short tail twitch
  const flick = (a === 'run' || a === 'attack_charge') ? 0.22 * Math.sin(t * 8.0) : 0.08 * Math.sin(t * 3.1);
  if (n.name === 'ear_L') n.rotation.z -= flick;
  if (n.name === 'ear_R') n.rotation.z += flick;
  if (n.name === 'tail_0') n.rotation.y += 0.30 * Math.sin(t * 6.0);

  if (a === 'attack_charge') {
    // Lower spiral horns forward for a highland ramming charge
    if (n.name === 'torso') n.rotation.x += 0.28;
    if (n.name === 'neck') n.rotation.x += 0.32;
    if (n.name === 'head') n.rotation.x += 0.36;
  } else if (a === 'roar' || a === 'special') {
    const bleat = 0.5 + 0.5 * Math.sin(t * 6.2);
    if (n.name === 'head') n.rotation.x -= 0.24 * bleat;
    if (n.name === 'jaw') n.rotation.x += 0.46 * bleat;
    if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.52 * bleat;
  } else if (a === 'graze') {
    const chew = Math.sin(t * 6.8);
    if (n.name === 'neck') n.rotation.x += 0.34;
    if (n.name === 'head') n.rotation.x += 0.26;
    if (n.name === 'jaw') n.rotation.x += 0.14 * Math.abs(chew);
  } else if (a === 'attack' || a === 'attack_bite') {
    const strike = Math.max(0, Math.sin(t * 6.5));
    if (n.name === 'arm_R_upper') n.rotation.x -= 0.96 * strike;
    if (n.name === 'arm_R_lower') n.rotation.x -= 0.40 * strike;
  }
}

function buildGoatmanRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? ctx.look?.variant ?? ctx.look?.specialty ?? '').trim().toLowerCase();
  const isRamCharger = rawVariant === 'ram_horn_charger';
  const isHornCleaver = rawVariant === 'horn_cleaver';
  const isVeteran = isRamCharger || isHornCleaver || look.rank === 'veteran';
  const isGreatHorns = isRamCharger || isHornCleaver || look.form === 'great_horns';
  const isCragAsh = isRamCharger || look.regional === 'crag_ash';

  const pal = makePalette();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const primaryCoat = isCragAsh ? pal.coatAsh : pal.coatTawny;

  const goatSkin = (x, y, z, v = 0) => {
    if (z >= 6 && Math.abs(x) <= 5) return pal.coatCream(x, y, z);
    if (v < -0.36 || z <= -6) return pal.coatDark(x, y, z);
    return primaryCoat(x, y, z);
  };

  const headSkin = (x, y, z, v = 0) => {
    if (z >= 15 && Math.abs(x) <= 2) return pal.coatCream(x, y, z);
    if (v < -0.35) return pal.coatDark(x, y, z);
    return primaryCoat(x, y, z);
  };

  const jawHinge = [0, 76, 8];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: z => 77.2 - (z - 8) * 0.08,
    tip: 20,
    baleen: false,
    skin: headSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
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
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
  eyeSockets: EYE_SOCKETS,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyGoatmanMotion,
    },
  );

  const origRBone = r.bone.bind(r);
  const semRig = {
    bone(name, parent, pivot, dims, anchor, fn) {
      if (!fn) return origRBone(name, parent, pivot, dims, anchor);
      return origRBone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x, y, z, col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'fur',
        );
        fn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // 1. PELVIS ([0, 39, 0]) - Lean highland hips, shaggy pelt loin-wrap, hemp cord, bone charms & copper bell
  part('pelvis', 'root', [0, 39, 0], [-13, 27, -11], [13, 47, 11], ({ point, rod }) => {
    rod([[0, 37, 0, 8.6], [0, 45, 0, 8.2]], goatSkin);
    // Coarse shaggy pelt waist wrap & twisted hemp cord belt
    box(point, -10, 41, -8, 10, 44, 8, (x, y, z) => {
      if (Math.abs(x) >= 9 && Math.abs(z) >= 7) return null;
      if (y === 43) return pal.hempCord(x, y, z);
      return pal.peltWrap(x, y, z);
    });
    // Hanging jagged pelt loincloth panels
    for (let x = -6; x <= 6; x += 1) {
      const drop = 29 + (Math.abs(x) % 4);
      box(point, x, drop, 6, x, 41, 8, Math.abs(x) <= 1 ? pal.coatCream : pal.peltWrap);
      box(point, x, drop + 1, -8, x, 41, -6, pal.peltWrap);
    }
    // Strung bone-shard charms on left hip (L = -X)
    box(point, -11, 35, 1, -9, 41, 3, pal.boneCharm);
    box(point, -11, 36, -3, -9, 41, -1, pal.boneCharm);
    // Dented old copper herd-bell hanging on right hip (R = +X)
    box(point, 9, 36, 1, 12, 40, 4, (x, y, z) => ((x + y + z) % 5 === 0 ? pal.verdigris(x, y, z) : pal.agedCopper(x, y, z)));
    box(point, 10, 35, 2, 11, 36, 3, pal.hempCord);
  });

  // 2. TAIL_0 ([0, 41, -8]) - Short perky tufted highland goat tail
  part('tail_0', 'pelvis', [0, 41, -8], [-4, 38, -16], [4, 48, -7], ({ rod }) => {
    rod(
      [
        [0, 41.0, -8.0, 2.0],
        [0, 43.2, -11.5, 1.8],
        [0, 45.2, -13.8, 1.3],
      ],
      pal.coatCream,
    );
  });

  // 3. TORSO ([0, 46, 0]) - Lean highland ribcage, shaggy fleece shoulders, bone & copper bell baldric
  part('torso', 'pelvis', [0, 46, 0], [-17, 44, -12], [17, 74, 12], ({ point, rod }) => {
    rod(
      [
        [0, 46, 0, 8.8],
        [0, 54, 0.8, 10.6],
        [0, 63, 1.2, 12.2],
        [0, 70, 1.6, 10.2],
      ],
      goatSkin,
    );
    // Shaggy upper shoulder ruff
    rod([[-12, 69, -1, 4.8], [0, 72, -3, 6.2], [12, 69, -1, 4.8]], pal.coatDark);

    // Diagonal hemp-rope nomad baldric with strung bone charms & chest copper bell
    rod([[-11, 71, 5, 1.4], [-2, 61, 10, 1.4], [8, 50, 8, 1.4]], pal.hempCord);
    rod([[-11, 71, -5, 1.4], [-2, 60, -10, 1.4], [8, 50, -8, 1.4]], pal.hempCord);
    box(point, -7, 65, 8, -5, 68, 10, pal.boneCharm);
    box(point, 3, 55, 9, 5, 58, 11, pal.boneCharm);
    // Small weathered copper bell pinned to chest strap
    box(point, -2, 59, 9, 1, 63, 12, (x, y, z) => (y === 60 && x === 0 ? pal.verdigris(x, y, z) : pal.agedCopper(x, y, z)));

    if (isVeteran) {
      // Layered shaggy pelt shoulder mantle on L (-X) shoulder
      box(point, -16, 66, -6, -6, 73, 6, pal.peltWrap);
      box(point, -14, 65, 4, -11, 69, 7, pal.agedCopper);
    }
  });

  // 4. NECK ([0, 72, 2]) - Slender alert caprine neck
  part('neck', 'torso', [0, 72, 2], [-7, 69, -4], [7, 81, 10], ({ rod }) => {
    loftSocketPlug(headProfile, 0, -1, 0.08, 2);
    rod([[0, 71, 1.5, 4.8], [0, 76, 3.5, 4.4], [0, 79, 5.0, 4.2]], goatSkin);
  });

  // 5. HEAD ([0, 78, 5]) - Elongated Caprine Muzzle, Sculpted Palate/Throat, Eye Separation & Sweeping Spiral Horns
  {
    const lo = [-19, 72, -14];
    const hi = [19, 99, 22];
    const pivot = [0, 78, 5];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone('head', 'neck', pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'fur') => {
        const col = typeof color === 'function' ? color(x, y, z) : color;
        if (col != null && col !== 0) g.set(x - a, y - b, z - c, col, matKey);
      };
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, matKey = 1) => {
        const colorFn = typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })),
          { color: typeof color === 'number' ? color : 0x7b6550, colorFn, matKey, stepsPerSeg: 40 },
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null && col !== 0) point(x, y, z, col, 1);
            }
          }
        }
      };

      loft(headProfile, -4, 20, mouth.upper);

      // Solid sealed back throat wall behind mouth.meta.back so open maw has zero see-through leaks
      for (let z = jawHinge[2]; z <= mouth.meta.back; z += 1) {
        for (let y = jawHinge[1] - 3; y <= jawHinge[1] + 4; y += 1) {
          for (let x = -3; x <= 3; x += 1) {
            point(x, y, z, mouth.meta.throat, 1);
          }
        }
      }
      // Split dark caprine nose tip above upper lip at front of elongated muzzle
      box(point, -2, 78, 19, 2, 80, 21, (x, y, z) => (z === 21 && y <= 79 ? pal.pupilDark(x, y, z) : pal.coatDark(x, y, z)));

      // Sculpted vaulted palate roof & open upper oral arch through z = tip
      for (let z = mouth.meta.back + 1; z <= mouth.meta.tip; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          const arch = Math.abs(x) === 0 ? 3 : (Math.abs(x) === 1 ? 2 : 0);
          const roofY = Math.round(77 + arch);
          for (let y = 72; y < roofY; y += 1) clear(x, y, z);
          point(x, roofY, z, arch > 0 ? mouth.meta.palate : mouth.meta.gum, 1);
          point(x, roofY + 1, z, headSkin(x, roofY + 1, z, 0.2), 1);
        }
      }

      // Signature golden goat eyes with horizontal dark pupil bar (`eye_cornea`) & orbital rim (`eyelid_skin`)
      for (const s of [-1, 1]) {
        box(point, s * 4, 79, 9, s * 5, 79, 13, pal.coatDark, 'eyelid_skin');
        box(point, s * 4, 83, 9, s * 5, 83, 13, pal.coatDark, 'eyelid_skin');
        box(point, s * 4, 80, 9, s * 5, 82, 9, pal.coatDark, 'eyelid_skin');
        box(point, s * 4, 80, 10, s * 5, 82, 13, pal.eyeGold, 'eye_cornea');
        box(point, s * 5, 81, 11, s * 5, 81, 13, pal.pupilDark, 'eye_cornea');
      }

      // Sweeping corrugated spiral ram/goat horns (L = -X, R = +X)
      const wide = isRamCharger ? 17.5 : isGreatHorns ? 16.5 : 13.0;
      const peakY = isRamCharger ? 97.5 : isGreatHorns ? 96.0 : 93.0;
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 3.0, 84.5, 4.0, isRamCharger ? 2.9 : 2.5],
            [s * 7.2, peakY - 2.0, -1.5, isRamCharger ? 2.6 : 2.2],
            [s * (wide - 1.5), peakY, -7.5, 2.0],
            [s * wide, 86.0, -9.5, 1.6],
            [s * (wide - 2.5), 81.5, -4.5, 1.3],
          ],
          (x, y, z) => (((x + y + z) & 2) === 0 ? pal.hornTip(x, y, z) : pal.hornRidge(x, y, z)),
        );
        if (isRamCharger) {
          // Riveted iron battering brow-guard & horn bands across forehead
          box(point, s * 5, 89, -4, s * 8, 93, 0, 0x5d646d, 'forged_metal');
        }
      }
      if (isRamCharger) {
        box(point, -4, 83, 8, 4, 86, 11, 0x5d646d, 'forged_metal');
      }
    });
  }

  // 6. SLIM FLARED GOAT EARS (ear_L at -X, ear_R at +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`ear_${side}`, 'head', [s * 6, 82, 4], [s * 6 - 7, 77, 0], [s * 6 + 7, 86, 8], ({ rod }) => {
      rod(
        [
          [s * 6.0, 82.0, 4.0, 1.8],
          [s * 9.5, 81.5, 4.5, 1.6],
          [s * 12.0, 80.2, 5.2, 1.1],
        ],
        primaryCoat,
      );
    });
  }

  // 7. ARTICULATED GOAT JAW & SHAGGY CHIN BEARD (jaw)
  {
    const lo = [-5, 65, 6];
    const hi = [5, 78, 21];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone('jaw', 'head', jawHinge, dims, jawHinge.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'fur') => {
        const col = typeof color === 'function' ? color(x, y, z) : color;
        if (col != null && col !== 0) g.set(x - a, y - b, z - c, col, matKey);
      };
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color) => {
        const colorFn = typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })),
          { color: typeof color === 'number' ? color : 0xb8a389, colorFn, matKey: 1, stepsPerSeg: 36 },
        );
      };
      for (let z = 8; z <= 20; z += 1) {
        const [cy, rx, ry] = headProfile(z);
        for (let x = -Math.floor(rx); x <= rx; x += 1) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
            const col = mouth.lower(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (col != null && col !== 0) point(x, y, z, col, 1);
          }
        }
      }
      // Contoured lower mandible trough: raised outer gum walls + deeply sculpted inner tongue bed
      for (let z = 10; z <= 20; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          const ax = Math.abs(x);
          const topY = ax === 2 ? 76 : (ax === 1 ? 74 : (z <= 14 ? 73 : 72));
          for (let y = topY + 1; y <= 78; y += 1) clear(x, y, z);
          box(point, x, 71, z, x, topY - 1, z, pal.coatDark);
          point(x, topY, z, ax === 2 ? mouth.meta.gum : mouth.meta.tongue);
        }
      }
      // Iconic shaggy cream-white goat chin goatee beard hanging below jaw
      rod([[0, 72, 15, 2.2], [0, 69.0, 16, 1.9], [0, 66.5, 15.5, 1.3]], pal.coatCream);
    });
  }

  // 8. SINEWY ARMS WITH HEMP CORD & BONE BANGLES (L = -X, R = +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    part(`arm_${side}_upper`, 'torso', [s * 14, 68, 1], [s * 14 - 6, 48, -6], [s * 14 + 6, 73, 7], ({ rod }) => {
      rod(
        [
          [s * 13.5, 68.5, 1.0, 4.0],
          [s * 15.2, 59.0, 1.2, 3.3],
          [s * 15.8, 50.0, 1.8, 2.9],
        ],
        goatSkin,
      );
    });

    const armHiZ = isHornCleaver && s > 0 ? 24 : 10;
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 16, 50, 2], [s * 16 - 5, 29, -4], [s * 16 + 5, 52, armHiZ], ({ point, rod }) => {
      rod(
        [
          [s * 16.0, 50.0, 2.0, 3.0],
          [s * 16.4, 41.0, 3.5, 2.7],
          [s * 16.2, 33.5, 5.0, 2.4],
        ],
        goatSkin,
      );
      // Hemp rope & bone-shard wrist binding
      box(point, s * 16 - 3, 37, 2, s * 16 + 3, 42, 7, (x, y, z) => {
        if (Math.hypot(x - s * 16, z - 4) > 3.3) return null;
        if (y === 39 && Math.abs(x - s * 16) >= 2) return pal.boneCharm(x, y, z);
        return pal.hempCord(x, y, z);
      });
      // Nimble open-grip hunter hand ready for hand.L / hand.R sockets
      box(point, s * 16 - 2, 30, 3, s * 16 + 2, 34, 8, pal.coatDark);
      if (isHornCleaver && s > 0) {
        // Heavy curved iron cleaver-chopper blade gripped in right fist
        box(point, 15, 31, 6, 17, 34, 12, pal.hempCord);
        box(point, 15, 30, 12, 17, 39, 22, (x, y, z) => (z >= 20 || y >= 37 ? 0x9aa4ae : 0x525a64), 'forged_metal');
      }
    });
  }

  // 9. DIGITIGRADE REVERSE-JOINTED CLOVEN-HOOF LEGS (L = -X, R = +X, flush at y = 0)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Upper leg: forward-angled shaggy thigh sweeping back to prominent rear hock at [s*7, 20, -4]
    part(`leg_${side}_upper`, 'pelvis', [s * 7, 38, 0], [s * 7 - 5, 18, -9], [s * 7 + 5, 42, 8], ({ rod }) => {
      rod(
        [
          [s * 7.0, 39.0, 0.5, 4.4],
          [s * 7.2, 30.5, 3.5, 3.8],
          [s * 7.2, 20.5, -4.0, 3.1],
        ],
        goatSkin,
      );
    });

    // Lower leg: reverse-jointed hock pivot at EVEN Y = 20, z = -4, cannon bone angling forward to cloven hoof at y = 0
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 7, 20, -4], [s * 7 - 5, 0, -8], [s * 7 + 5, 22, 9], ({ point, rod }) => {
      // Shaggy reverse-angled caprine cannon bone & fetlock
      rod(
        [
          [s * 7.2, 20.5, -4.0, 2.9],
          [s * 7.2, 12.0, -0.5, 2.5],
          [s * 7.2, 4.5, 2.0, 2.4],
        ],
        pal.coatDark,
      );
      // Hemp cord fetlock wrap above hoof
      box(point, s * 7 - 3, 5, 0, s * 7 + 3, 7, 4, pal.hempCord);
      // Split black cloven goat hoof flush at y = 0..4 (wide footprint guarantees min.y === 0 on LOD0 & LOD1)
      box(point, s * 7 - 3, 0, -1, s * 7 + 3, 4, 4, pal.hoofBlack);
      box(point, s * 7 - 3, 0, 3, s * 7 - 1, 3, 7, pal.hoofBlack);
      box(point, s * 7 + 1, 0, 3, s * 7 + 3, 3, 7, pal.hoofBlack);
    });
  }

  return r.complete();
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.414, y: 0, z: -0.252 }),
  max: Object.freeze({ x: 0.414, y: 1.764, z: 0.396 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.018, -0.324, 0.090),
  makeSocket('hand.L', 'arm_L_lower', -0.018, -0.324, 0.090),
  makeSocket('back.high', 'torso', 0, 0.396, -0.162),
  makeSocket('head', 'head', 0, 0.180, 0),
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildGoatmanRig(ASSET_ID, ctx);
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
  return buildGoatmanRig(id || ASSET_ID, ctx);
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
      return buildGoatmanRig(ASSET_ENTRY.id, { ...ctx, look: ctx.look ?? seededLook });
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
  name: '羊头人游牧猎手',
  nameEn: 'Goatman Highland Hunter',
  lore: '出没于丘陵高地、密林与古废墟的荒野亚人游牧猎手，头生螺旋弯角、山羊长吻与飘逸颌须，反曲偶蹄矫健善攀，腰缠粗毛皮并悬佩麻绳碎骨与旧铜铃。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'goatman',
    'biped',
    'hills',
    'highland',
    'deep_forest',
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
    declaredPrimitives: 16,
    maxVertices: 8000,
    declaredVertices: 7000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['fur', 'forged_metal', 'eye_cornea', 'eyelid_skin']),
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
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.764,
      shoulderWidth: 0.576,
      chestDepth: 0.396,
      waistWidth: 0.360,
      hipWidth: 0.396,
      armLength: 0.684,
      legLength: 0.720,
      headScale: 1.08,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'roar', 'graze']),
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 38,
    ac: 14,
    speed: 10.5,
    abilities: Object.freeze({ STR: 14, DEX: 15, CON: 13, INT: 10, WIS: 13, CHA: 10 }),
    actions: Object.freeze(['spiral_horn_ram', 'crag_spear_thrust', 'highland_bleat']),
    xpReward: 160,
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
