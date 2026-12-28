/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_bandit_base.js
 * Wave-CR-04 clean rebuild using `hostileBipedRigKit.js` (`0.022m/v`).
 *
 * Asset: `cfam_bandit_base` (险道劫匪 / Highway Bandit)
 * Road-hardened outlaw highwayman and mountain-pass lookout (~1.78m tall):
 * - Athletic tapered leather jerkin with asymmetric shoulder strap, diagonal
 *   bandolier, left-hip loot satchel, right-hip bulging drawstring coin pouch,
 *   and rugged hip tassets grounded over slate trousers.
 * - Distinct `hooded_dagger` (pulled-up weathered travel hood, forged curved
 *   short dagger, veteran twin daggers + stolen gold chest chain) and
 *   `masked_axe` (crimson lower-face bandana mask, forged bearded hand-axe,
 *   compact braced off-hand crossbow, veteran iron browband + back bolt quiver).
 * - Style A recessed amber-hazel `eye_cornea` (ID 30) framed by crisp
 *   `eyelid_skin` (ID 31) orbits peering beneath the hood brim or above the
 *   bandana mask; ZERO separate `jaw` bone.
 * - Wrapped-gaiter leather road boots grounded solidly at `y = 0..2`.
 * - Visually differentiates ALL 8 `VARIANT_MATRIX` looks (`common`/`veteran`,
 *   `hooded_dagger`/`masked_axe`, plain/`canyon_raider`).
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildHostileBipedEntry,
  buildHostileBipedRig,
  computeForwardEyeSockets,
  createHostileExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/hostileBipedRigKit.js';

export const ASSET_ID = 'cfam_bandit_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'fabric',
  'timber',
  'forged_metal',
  'skin_living',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['hooded_dagger', 'masked_axe']);
const COATS = Object.freeze([null, 'canyon_raider']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'bandit',
  rank: 'common',
  specialty: null,
  form: 'hooded_dagger',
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
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  eyeless: false,
  eyeMaterialKey: 'eye_cornea',
  pupilShape: 'Round',
  nocturnalDilate: 0.2,
  nightGlow: 0.0,
  moodTint: 'hazel',
});

export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: INTELLIGENCE_TIER,
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const HEAD_PIVOT = Object.freeze([0, 69, 1]);
const HEAD_LO = Object.freeze([-8, 64, -10]);
const HEAD_HI = Object.freeze([8, 82, 10]);

// evenLo(HEAD_LO[2]) = -10 -> odd zCornea = 5 pairs [4, 5] into one LOD1 bin.
// evenLo(HEAD_LO[1]) = 64 -> even yEven = 72 pairs [72, 73] into one LOD1 bin.
const EYE_SPEC = Object.freeze({
  xStartAbs: 2,
  yEven: 72,
  zCornea: 5,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

const PAL = Object.freeze({
  irisHex: 0xe6b25c,
  pupilHex: 0x16110d,
  glintHex: 0xfff8e6,
  lidHex: 0x8f664b,
  browHex: 0x2e211a,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'Round',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createHostileExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#8f664b',
  lashHex: '#221814',
  lipHex: '#59362c',
  backingHex: '#1f1512',
  eyeGlow01: 0.15,
  eyeGlowHex: '#e6b25c',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'prowl',
  strideHz: 1.60,
  sway: 0.044,
  lateral: 0.022,
  counter: 0.092,
  tailLag: 0.38,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.28,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.30,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: Object.freeze(['yawn', 'doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VS, 1.5 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VS, 1.5 * VS]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'snout', bone: 'head', at: Object.freeze([0, 2 * VS, 6 * VS]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 2 * VS, 6 * VS]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0, -12 * VS, 4 * VS]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([0, -12 * VS, 4 * VS]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 14 * VS, -7 * VS]), up: UP_VEC, forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -4 * VS, 0]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 11 * VS, 0]), up: UP_VEC, forward: FWD_VEC }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'bandit',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'hooded_dagger', regional: null }),
    Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'masked_axe', regional: null }),
    Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'hooded_dagger', regional: 'canyon_raider' }),
    Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'masked_axe', regional: 'canyon_raider' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'bandit',
  speciesId: 'bandit',
  assetId: ASSET_ID,
  voxelSizeMeters: VS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_hooded_dagger_plain',
      look: Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'hooded_dagger', regional: null }),
      structuralSummary: 'Hooded road cutthroat in weathered brown leather jerkin, diagonal satchel, coin pouch, and forged curved short dagger.',
    }),
    Object.freeze({
      key: 'common_masked_axe_plain',
      look: Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'masked_axe', regional: null }),
      structuralSummary: 'Crimson-masked highway raider wielding a forged bearded hand-axe with a compact hand-crossbow braced on the off-arm.',
    }),
    Object.freeze({
      key: 'veteran_hooded_dagger_plain',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'hooded_dagger', regional: null }),
      structuralSummary: 'Veteran hooded ambush captain with iron-studded steel shoulder pauldrons, longer weathered cape, and twin forged daggers.',
    }),
    Object.freeze({
      key: 'veteran_masked_axe_plain',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'masked_axe', regional: null }),
      structuralSummary: 'Veteran masked bandit bruiser with riveted steel pauldrons, heavy bearded hand-axe, and steel-prod hand-crossbow.',
    }),
    Object.freeze({
      key: 'common_hooded_dagger_canyon_raider',
      look: Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'hooded_dagger', regional: 'canyon_raider' }),
      structuralSummary: 'Sun-bleached canyon-raider scout in sand-ochre hood, dusty leather harness, and forged curved dagger.',
    }),
    Object.freeze({
      key: 'common_masked_axe_canyon_raider',
      look: Object.freeze({ familyId: 'bandit', rank: 'common', specialty: null, form: 'masked_axe', regional: 'canyon_raider' }),
      structuralSummary: 'Canyon pass masked raider in burnt-ochre scarf, sand-worn leather, hand-axe, and wrist crossbow.',
    }),
    Object.freeze({
      key: 'veteran_hooded_dagger_canyon_raider',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'hooded_dagger', regional: 'canyon_raider' }),
      structuralSummary: 'Veteran canyon-raider hooded stalker with bronze-tinted steel pauldrons, travel cloak, and twin blades.',
    }),
    Object.freeze({
      key: 'veteran_masked_axe_canyon_raider',
      look: Object.freeze({ familyId: 'bandit', rank: 'veteran', specialty: null, form: 'masked_axe', regional: 'canyon_raider' }),
      structuralSummary: 'Full veteran canyon-raider raider with masked face, studded steel shoulders, bearded axe, and off-hand crossbow.',
    }),
  ]),
});

export const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.0, -0.264, 0.088]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([0.0, -0.264, 0.088]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0.0, 0.308, -0.154]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0.0, 0.242, 0.0]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.352, y: 0, z: -0.242 }),
  max: Object.freeze({ x: 0.352, y: 1.782, z: 0.396 }),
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

const BANDIT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.24], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.36 }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.42 }),
  neck: jointLimits('neck', false, { rx: [-0.36, 0.40], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.56 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.42], ry: [-0.50, 0.50], rz: [-0.24, 0.24], bend: 0.62 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.25, 0.90], ry: [-0.45, 0.45], rz: [-0.65, 0.30], bend: 1.38 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.25, 0.90], ry: [-0.45, 0.45], rz: [-0.30, 0.65], bend: 1.38 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.25, 0.04], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 1.30 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.25, 0.04], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 1.30 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.84, 0.80], ry: [-0.20, 0.20], rz: [-0.22, 0.16], bend: 0.92 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.84, 0.80], ry: [-0.20, 0.20], rz: [-0.16, 0.22], bend: 0.92 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 1.08 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08], bend: 1.08 }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.50 }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.44, 0.44], ry: [-0.10, 0.10], rz: [-0.10, 0.10], bend: 0.50 }),
});

const TONES = Object.freeze({
  skinLit: makeTone('plaster', 0xd6a785, 0.014),
  skinMain: makeTone('plaster', 0xc29170, 0.014),
  skinShade: makeTone('plaster', 0x9b6e52, 0.014),
  hairDark: makeTone('fur', 0x2b211a, 0.015),
  leatherLit: makeTone('fur', 0x734e37, 0.016),
  leatherMain: makeTone('fur', 0x573a27, 0.016),
  leatherShade: makeTone('fur', 0x3a2519, 0.014),
  sandLeatherLit: makeTone('fur', 0xa88055, 0.016),
  sandLeatherMain: makeTone('fur', 0x87623e, 0.016),
  sandLeatherShade: makeTone('fur', 0x5d4229, 0.014),
  hoodLit: makeTone('silk', 0x41464f, 0.016),
  hoodMain: makeTone('silk', 0x2d3138, 0.016),
  hoodShade: makeTone('silk', 0x1e2126, 0.014),
  sandHoodLit: makeTone('silk', 0xcab490, 0.016),
  sandHoodMain: makeTone('silk', 0xa89270, 0.016),
  sandHoodShade: makeTone('silk', 0x7d6b50, 0.014),
  crimsonLit: makeTone('silk', 0xa82c34, 0.016),
  crimsonMain: makeTone('silk', 0x852128, 0.016),
  crimsonShade: makeTone('silk', 0x5c151a, 0.014),
  ochreLit: makeTone('silk', 0xcc7b38, 0.016),
  ochreMain: makeTone('silk', 0xa45e28, 0.016),
  ochreShade: makeTone('silk', 0x73411b, 0.014),
  trouserLit: makeTone('silk', 0x4b5159, 0.014),
  trouserMain: makeTone('silk', 0x373c43, 0.014),
  trouserShade: makeTone('silk', 0x25282e, 0.012),
  gaiterSand: makeTone('silk', 0xb69e7a, 0.016),
  woodLit: makeTone('timber', 0x855936, 0.016),
  woodMain: makeTone('timber', 0x674326, 0.016),
  woodShade: makeTone('timber', 0x452b18, 0.014),
  steelLit: makeTone('metal', 0xd0dae3, 0.014),
  steelMain: makeTone('metal', 0x8e99a6, 0.016),
  steelDark: makeTone('metal', 0x59626e, 0.014),
  bronzeLit: makeTone('metal', 0xc29963, 0.014),
  bronzeDark: makeTone('metal', 0x785b36, 0.014),
  brassGold: makeTone('metal', 0xd6a73e, 0.014),
  bootSole: makeTone('fur', 0x211915, 0.010),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'bandit',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'masked_axe' ? 'masked_axe' : 'hooded_dagger',
    regional: rawLook.regional === 'canyon_raider' ? 'canyon_raider' : null,
  };
}

function makeBanditShaders(isCanyon) {
  const skin = makeSegmentedShader({
    lit: TONES.skinLit,
    main: TONES.skinMain,
    shade: TONES.skinShade,
    litThreshold: 0.36,
    shadeThreshold: -0.26,
    mat: 'skin_living',
  });
  const jerkin = makeSegmentedShader({
    lit: isCanyon ? TONES.sandLeatherLit : TONES.leatherLit,
    main: isCanyon ? TONES.sandLeatherMain : TONES.leatherMain,
    shade: isCanyon ? TONES.sandLeatherShade : TONES.leatherShade,
    litThreshold: 0.34,
    shadeThreshold: -0.24,
    mat: 'fur',
  });
  const leatherDark = makeSegmentedShader({
    lit: TONES.leatherMain,
    main: TONES.leatherShade,
    shade: TONES.bootSole,
    litThreshold: 0.35,
    shadeThreshold: -0.25,
    mat: 'fur',
  });
  const hood = makeSegmentedShader({
    lit: isCanyon ? TONES.sandHoodLit : TONES.hoodLit,
    main: isCanyon ? TONES.sandHoodMain : TONES.hoodMain,
    shade: isCanyon ? TONES.sandHoodShade : TONES.hoodShade,
    litThreshold: 0.32,
    shadeThreshold: -0.26,
    mat: 'fabric',
  });
  const scarf = makeSegmentedShader({
    lit: isCanyon ? TONES.ochreLit : TONES.crimsonLit,
    main: isCanyon ? TONES.ochreMain : TONES.crimsonMain,
    shade: isCanyon ? TONES.ochreShade : TONES.crimsonShade,
    litThreshold: 0.30,
    shadeThreshold: -0.28,
    mat: 'fabric',
  });
  const trousers = makeSegmentedShader({
    lit: TONES.trouserLit,
    main: TONES.trouserMain,
    shade: TONES.trouserShade,
    litThreshold: 0.35,
    shadeThreshold: -0.25,
    mat: 'fabric',
  });
  const wood = makeSegmentedShader({
    lit: TONES.woodLit,
    main: TONES.woodMain,
    shade: TONES.woodShade,
    litThreshold: 0.30,
    shadeThreshold: -0.26,
    mat: 'timber',
  });
  const steel = makeSegmentedShader({
    lit: TONES.steelLit,
    main: TONES.steelMain,
    shade: TONES.steelDark,
    litThreshold: 0.30,
    shadeThreshold: -0.26,
    mat: 'forged_metal',
  });
  const pauldronMetal = makeSegmentedShader({
    lit: isCanyon ? TONES.bronzeLit : TONES.steelMain,
    main: isCanyon ? TONES.bronzeDark : TONES.steelDark,
    shade: TONES.steelDark,
    litThreshold: 0.32,
    shadeThreshold: -0.24,
    mat: 'forged_metal',
  });
  return { skin, jerkin, leatherDark, hood, scarf, trousers, wood, steel, pauldronMetal };
}

function animateBanditBase(handle, t, clip, actionT) {
  const torso = handle.joints.torso;
  const armR = handle.joints.arm_R_upper;
  const armL = handle.joints.arm_L_upper;
  const foreR = handle.joints.arm_R_lower;
  const foreL = handle.joints.arm_L_lower;

  if (clip === 'attack' || clip === 'attack_claw_r' || clip === 'attack_pounce') {
    const slash = Math.sin(actionT * 6.4);
    if (torso) torso.rotation.y = -0.18 * slash;
    if (armR) {
      armR.rotation.x = -0.92 + 0.56 * slash;
      armR.rotation.z = 0.22;
    }
    if (foreR) foreR.rotation.x = -0.34 - 0.22 * Math.max(0, -slash);
  } else if (clip === 'attack_claw_l') {
    const slash = Math.sin(actionT * 6.2);
    if (armL) armL.rotation.x = -0.82 + 0.44 * slash;
    if (foreL) foreL.rotation.x = -0.38;
  } else if (clip === 'prowl' || clip === 'run' || clip === 'attack_charge') {
    if (torso) torso.rotation.x = Math.min(0.24, torso.rotation.x + 0.14);
    if (foreR) foreR.rotation.x = Math.min(0, foreR.rotation.x - 0.22);
    if (foreL) foreL.rotation.x = Math.min(0, foreL.rotation.x - 0.18);
  } else if (clip === 'idle') {
    if (foreR) foreR.rotation.x = -0.16 + 0.04 * Math.sin(t * 1.8);
    if (foreL) foreL.rotation.x = -0.14 - 0.04 * Math.sin(t * 1.8);
  }
}

export function buildVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isMaskedAxe = look.form === 'masked_axe';
  const isCanyon = look.regional === 'canyon_raider';
  const isHighwayman = isVeteran && !isMaskedAxe;
  const isCrossbowLookout = isVeteran && isMaskedAxe;
  const sh = makeBanditShaders(isCanyon);

  const headLoZEven = evenLo(HEAD_LO[2]);
  const zCornea = (EYE_SPEC.zCornea - headLoZEven) % 2 === 1 ? EYE_SPEC.zCornea : EYE_SPEC.zCornea + 1;

  const handle = buildHostileBipedRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: BANDIT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate: animateBanditBase,
    sculpt(part) {
      // 1. PELVIS: slate outlaw trousers, studded belt, brass buckle, left loot satchel & right coin pouch
      part('pelvis', 'root', [0, 38, 0], [-12, 26, -8], [12, 46, 9], 'fur', (h) => {
        h.superEllipsoid(0, 38.5, 0, 7.4, 5.4, 5.0, 2.25, sh.trousers, 'fur');
        // Leather hip belt & brass buckle
        h.superEllipsoid(0, 41.2, 0.2, 7.8, 1.9, 5.4, 2.4, (x, y, z, nx, ny, nz) => {
          if (isVeteran && y === 41 && Math.abs(x) >= 3 && (Math.abs(x) % 3 === 0)) {
            return { color: TONES.steelMain(x, y, z), mat: 'forged_metal' };
          }
          return sh.leatherDark(x, y, z, nx, ny, nz);
        }, 'fur');
        h.box(-2, 40, 5, 2, 42, 6, TONES.brassGold, 'forged_metal');

        // Tapered leather tasset flaps over upper thighs & rear
        for (let y = 32; y <= 41; y += 1) {
          const halfW = 6.0 - Math.max(0, 36 - y) * 0.45;
          const trim = y === 32;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            if (Math.abs(x) > halfW) continue;
            if (Math.abs(x) >= 2) {
              h.point(x, y, 5.2, trim ? sh.scarf : sh.jerkin, 'fur');
            }
            h.point(x, y, -5.2, trim ? sh.scarf : sh.jerkin, 'fur');
          }
        }
        // Left-hip slung leather loot satchel (-X)
        h.superEllipsoid(-8.6, 36.2, 0.4, 2.2, 3.6, 3.0, 2.4, sh.jerkin, 'fur');
        h.box(-10, 37, 0, -9, 38, 1, TONES.brassGold, 'forged_metal');
        // Right-hip bulging drawstring coin pouch (+X)
        h.superEllipsoid(8.5, 36.2, 0.6, 2.3, 3.2, 2.6, 2.15, isCanyon ? TONES.sandHoodMain : TONES.gaiterSand, 'fur');
        h.box(7, 39, 0, 9, 40, 2, TONES.brassGold, 'forged_metal');
      });

      // 2. TORSO: athletic tapered leather jerkin, diagonal satchel strap, shoulder cape & pauldrons
      part('torso', 'pelvis', [0, 44, 0], [-14, 40, -10], [14, 68, 10], 'fur', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 42.5,
          waistY: 47.0,
          chestY: 56.0,
          shoulderY: 63.0,
          zPelvis: 0,
          zWaist: 0.2,
          zChest: 0.9,
          zShoulder: 0.4,
          rPelvis: [6.8, 3.8, 4.6],
          rWaist: [5.9, 3.6, 4.1],
          rChest: [9.0, 5.2, 5.2],
          rShoulder: [10.4, 3.8, 4.6],
          shadeFn: (x, y, z, nx, ny, nz) => {
            if (y >= 61) return sh.scarf(x, y, z, nx, ny, nz);
            if (Math.abs(x) >= 6 && y <= 55) return sh.leatherDark(x, y, z, nx, ny, nz);
            return sh.jerkin(x, y, z, nx, ny, nz);
          },
          beltShade: sh.leatherDark,
          beltMat: 'fur',
          mat: 'fur',
        });

        // Diagonal leather cross-strap across chest & back feeding left-hip satchel
        h.sculptChain(
          [
            { x: 6.8, y: 62.6, z: 3.6, rx: 1.3, ry: 1.25, rz: 1.25, p: 2.2 },
            { x: 0.2, y: 53.5, z: 6.0, rx: 1.3, ry: 1.25, rz: 1.25, p: 2.2 },
            { x: -5.8, y: 44.5, z: 4.6, rx: 1.3, ry: 1.25, rz: 1.25, p: 2.2 },
          ],
          sh.leatherDark,
          'fur',
        );
        h.sculptChain(
          [
            { x: 6.8, y: 62.6, z: -3.0, rx: 1.3, ry: 1.25, rz: 1.25, p: 2.2 },
            { x: -0.2, y: 53.5, z: -5.0, rx: 1.3, ry: 1.25, rz: 1.25, p: 2.2 },
            { x: -5.8, y: 44.5, z: -3.8, rx: 1.3, ry: 1.25, rz: 1.25, p: 2.2 },
          ],
          sh.leatherDark,
          'fur',
        );
        // Brass chest strap buckle
        h.box(0, 53, 6, 2, 55, 7, TONES.brassGold, 'forged_metal');

        // Knotted scarf cowl collar resting proudly around upper chest
        h.superEllipsoid(0, 62.4, 0.4, 7.6, 2.4, 5.4, 2.25, sh.scarf, 'fur');

        // Short weathered shoulder cape hugging back cleanly (longer on veteran)
        const capeBottom = isVeteran ? 42 : 48;
        for (let y = capeBottom; y <= 63; y += 1) {
          const t = (63 - y) / Math.max(1, 63 - capeBottom);
          const halfW = 6.0 + t * (isVeteran ? 2.8 : 1.8);
          const zBack = -4.6 - t * 2.4;
          const trim = y <= capeBottom + 1;
          for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
            if (Math.abs(x) > halfW) continue;
            const curve = (Math.abs(x) / Math.max(1, halfW)) * 0.9;
            const colFn = trim ? sh.scarf : sh.hood;
            h.point(x, y, zBack + curve, colFn, 'fur');
            h.point(x, y, zBack + curve + 1, colFn, 'fur');
          }
        }

        // Shoulder pauldrons: left reinforced on all; both steel pauldrons on veteran (mounted on torso to save draw calls)
        for (const s of [-1, 1]) {
          const useSteel = isVeteran || s < 0;
          h.superEllipsoid(
            s * 9.8,
            62.4,
            0.4,
            3.5,
            2.6,
            4.0,
            2.3,
            useSteel ? sh.pauldronMetal : sh.leatherDark,
            useSteel ? 'forged_metal' : 'fur',
          );
        }

        if (isHighwayman) {
          // Stolen gold coin-chain draped across veteran highwayman chest
          h.sculptChain(
            [
              { x: -6.4, y: 61.5, z: 4.6, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.1 },
              { x: 0, y: 57.0, z: 6.6, rx: 1.05, ry: 1.05, rz: 1.05, p: 2.1 },
              { x: 6.4, y: 61.5, z: 4.6, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.1 },
            ],
            TONES.brassGold,
            'forged_metal',
          );
        } else if (isCrossbowLookout) {
          // Diagonal crossbow bolt quiver slung across back with iron-tipped quarrels
          h.sculptChain(
            [
              { x: -4.4, y: 49.0, z: -6.2, rx: 1.85, ry: 1.85, rz: 1.85, p: 2.2 },
              { x: 3.6, y: 62.0, z: -6.5, rx: 2.15, ry: 2.0, rz: 2.0, p: 2.2 },
            ],
            sh.leatherDark,
            'fur',
          );
          for (const [qx, qy] of [[2, 65], [4, 65], [3, 66]]) {
            h.box(qx, qy - 3, -7, qx, qy, -6, TONES.steelLit, 'forged_metal');
          }
        }
      });

      // 3. NECK: rounded tapered scarf-wrapped neck bridging torso into head (zero LOD1 flat end cap)
      part('neck', 'torso', [0, 64, 0], [-6, 60, -6], [6, 71, 6], 'fabric', (h) => {
        h.superEllipsoid(0, 63.4, 0.5, 4.8, 3.0, 4.4, 2.0, sh.scarf, 'fabric');
        h.superEllipsoid(0, 66.8, 0.6, 3.4, 2.8, 3.3, 2.0, sh.scarf, 'fabric');
        h.ellipsoid(0, 69.2, 0.8, 2.5, 2.1, 2.5, sh.skin, 'skin_living');
      });

      // 4. HEAD: pulled-up travel hood OR crimson bandana mask + Style A eyes (`eye_cornea` + `eyelid_skin`)
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'skin_living', (h) => {
        // Cranium & sculpted solid jawline (ZERO separate jaw bone)
        h.superEllipsoid(0, 72.4, 0.8, 4.9, 5.4, 5.0, 2.2, (x, y, z, nx, ny, nz) => {
          if ((isMaskedAxe || isHighwayman) && y <= 70 && z >= 1) {
            return sh.scarf(x, y, z, nx, ny, nz);
          }
          if (y >= 76 || z <= -2) {
            return { color: TONES.hairDark(x, y, z), mat: 'fabric' };
          }
          return sh.skin(x, y, z, nx, ny, nz);
        }, 'skin_living');

        // Sculpted nose bridge below eye level (stops strictly under eye row)
        h.box(0, 70, 5, 0, 71, 6, (x, y, z) => (isMaskedAxe || isHighwayman ? sh.scarf(x, y, z) : sh.skin(x, y, z)), isMaskedAxe || isHighwayman ? 'fabric' : 'skin_living');

        if (!isMaskedAxe) {
          // Pulled-up weathered deep road hood with flared cheek drapery & pointed rear tail
          h.superEllipsoid(0, 73.4, -0.8, 6.6, 6.9, 6.8, 2.2, (x, y, z, nx, ny, nz) => {
            // Keep open front face & clean brow clearance above eye lids (y <= 75)
            if (z >= 1 && Math.abs(x) <= 4 && y >= 68 && y <= 75) return null;
            if (z >= 4 && y <= 75) return null;
            if (isHighwayman && z >= 3 && y === 76 && Math.abs(x) <= 3) {
              return { color: TONES.brassGold(x, y, z), mat: 'forged_metal' };
            }
            return sh.hood(x, y, z, nx, ny, nz);
          }, 'fabric');
          // Peaked hood trail sweeping rearward
          h.sculptChain(
            [
              { x: 0, y: 76.6, z: -2.8, rx: 4.0, ry: 2.8, rz: 3.0, p: 2.15 },
              { x: 0, y: 75.0, z: -7.4, rx: 1.8, ry: 1.8, rz: 2.2, p: 2.1 },
            ],
            sh.hood,
            'fabric',
          );
          // Hood chin wrap hugging neck
          h.superEllipsoid(0, 67.4, 0.2, 5.4, 1.8, 4.9, 2.25, sh.scarf, 'fabric');
        } else {
          // Mask knot wrapping around back of head
          h.superEllipsoid(0, 69.2, -1.8, 5.2, 2.0, 4.0, 2.25, sh.scarf, 'fabric');
          h.box(-1, 67, -6, 1, 70, -5, sh.scarf, 'fabric');
          // Tousled outlaw hair cap
          h.superEllipsoid(0, 76.0, 0.2, 5.2, 2.6, 5.2, 2.2, TONES.hairDark, 'fabric');
          // Veteran riveted iron brow headband above eye brows
          if (isVeteran) {
            h.superEllipsoid(0, 76.2, 0.8, 5.4, 1.1, 5.4, 2.3, sh.pauldronMetal, 'forged_metal');
            h.box(-1, 76, 6, 1, 77, 6, TONES.brassGold, 'forged_metal');
          }
        }

        // Style A forward recessed eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        h.placeForwardEyePair({
          xStartAbs: EYE_SPEC.xStartAbs,
          yEven: EYE_SPEC.yEven,
          zCornea,
          widthX: EYE_SPEC.widthX,
          heightY: EYE_SPEC.heightY,
          depthZ: EYE_SPEC.depthZ,
          eyeStyle: 'cornea',
          irisHex: PAL.irisHex,
          pupilHex: PAL.pupilHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
        });
        // Symmetric LOD1 sightline clearance: keep upper brow row (yEven + 2) intact
        h.clearBox(-3, EYE_SPEC.yEven, zCornea + 1, -2, EYE_SPEC.yEven + 1, zCornea + 3);
        h.clearBox(2, EYE_SPEC.yEven, zCornea + 1, 3, EYE_SPEC.yEven + 1, zCornea + 3);
      });

      // 5. ARMS & FORGED WEAPONRY (`L = -X, R = +X`)
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const sxIn = s * 8.2;
        const sx = s * 10.6;
        const ex = s * 11.8;
        const xArmLo = Math.floor(Math.min(sxIn, ex)) - 4;
        const xArmHi = Math.ceil(Math.max(sxIn, ex)) + 4;

        part(`arm_${side}_upper`, 'torso', [sx, 61, 0], [xArmLo, 43, -5], [xArmHi, 66, 6], 'fur', (h) => {
          h.sculptChain(
            [
              { x: sxIn, y: 61.5, z: 0.4, rx: 3.3, ry: 3.2, rz: 3.2, p: 2.2 },
              { x: sx, y: 60.5, z: 0.4, rx: 3.0, ry: 3.0, rz: 3.0, p: 2.2 },
              { x: ex, y: 52.8, z: 0.2, rx: 2.7, ry: 2.7, rz: 2.7, p: 2.2 },
              { x: ex, y: 45.2, z: 0.4, rx: 2.6, ry: 2.6, rz: 2.6, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (y >= 58 ? sh.jerkin(x, y, z, nx, ny, nz) : sh.hood(x, y, z, nx, ny, nz)),
            'fur',
          );
        });

        const fx = Math.round(ex);
        const fLoX = s < 0 ? fx - 6 : fx - 4;
        const fHiX = s < 0 ? fx + 6 : fx + 4;
        part(`arm_${side}_lower`, `arm_${side}_upper`, [ex, 47, 0], [fLoX, 27, -5], [fHiX, 51, 20], 'fur', (h) => {
          h.sculptChain(
            [
              { x: ex, y: 48.2, z: 0.4, rx: 2.5, ry: 2.4, rz: 2.5, p: 2.2 },
              { x: ex, y: 45.5, z: 0.8, rx: 2.4, ry: 2.4, rz: 2.4, p: 2.2 },
              { x: ex, y: 39.5, z: 2.4, rx: 2.25, ry: 2.3, rz: 2.25, p: 2.25 },
              { x: ex, y: 34.5, z: 4.0, rx: 2.25, ry: 2.25, rz: 2.3, p: 2.3 },
            ],
            (x, y, z, nx, ny, nz) => (y <= 42 ? sh.leatherDark(x, y, z, nx, ny, nz) : sh.hood(x, y, z, nx, ny, nz)),
            'fur',
          );
          // Gloved fist
          h.superEllipsoid(fx, 34.0, 4.4, 2.3, 2.2, 2.5, 2.35, sh.leatherDark, 'fur');

          if (s > 0) {
            if (!isMaskedAxe) {
              // Forged curved outlaw short dagger (wood-toned grip on fur + brass guard + honed steel blade)
              h.box(fx - 1, 33, 5, fx + 1, 35, 7, sh.wood, 'fur');
              h.box(fx - 2, 32, 7, fx + 2, 36, 8, TONES.brassGold, 'forged_metal');
              h.sculptChain(
                [
                  { x: fx, y: 34.0, z: 8.5, rx: 1.0, ry: 1.35, rz: 1.05, p: 2.2 },
                  { x: fx, y: 35.0, z: 13.4, rx: 0.9, ry: 1.25, rz: 1.05, p: 2.2 },
                  { x: fx, y: 37.2, z: 18.2, rx: 0.7, ry: 0.9, rz: 0.95, p: 2.1 },
                ],
                sh.steel,
                'forged_metal',
              );
            } else {
              // Bearded bandit hand-axe (wood-toned haft on fur + crescent forged steel blade)
              h.sculptChain(
                [
                  { x: fx, y: 29.5, z: 4.6, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.1 },
                  { x: fx, y: 36.5, z: 5.8, rx: 1.1, ry: 1.1, rz: 1.1, p: 2.1 },
                  { x: fx, y: 44.0, z: 7.0, rx: 1.15, ry: 1.15, rz: 1.15, p: 2.1 },
                ],
                sh.wood,
                'fur',
              );
              h.box(fx - 1, 39, 7, fx + 1, 44, 10, TONES.steelDark, 'forged_metal');
              h.box(fx, 36, 10, fx + 1, 46, 13, (x, y, z) => (z >= 12 ? TONES.steelLit(x, y, z) : TONES.steelMain(x, y, z)), 'forged_metal');
            }
          } else if (isMaskedAxe) {
            // Compact off-hand braced crossbow (wood-toned tiller on fur + curved steel prod + bolt)
            h.box(fx - 1, 33, 5, fx + 1, 35, 13, sh.wood, 'fur');
            h.box(fx - 5, 34, 10, fx + 4, 35, 12, TONES.steelDark, 'forged_metal');
            h.box(fx, 35, 7, fx, 36, 15, TONES.steelLit, 'forged_metal');
          } else if (isVeteran) {
            // Veteran off-hand parrying dagger
            h.box(fx - 2, 32, 6, fx + 2, 36, 7, TONES.brassGold, 'forged_metal');
            h.sculptChain(
              [
                { x: fx, y: 34.0, z: 7.5, rx: 0.9, ry: 1.2, rz: 0.95, p: 2.2 },
                { x: fx, y: 35.4, z: 14.4, rx: 0.7, ry: 0.85, rz: 0.9, p: 2.1 },
              ],
              sh.steel,
              'forged_metal',
            );
          } else {
            // Subtle brass knuckle stud on common off-hand glove
            h.box(fx - 1, 34, 6, fx + 1, 35, 7, TONES.bronzeLit, 'fur');
          }
        });
      }

      // 6. LEGS, WRAPPED SHIN-GAITERS & GROUNDED ROAD BOOTS (`y = 0..2`)
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const hx = s * 4.2;
        const xLegLo = Math.floor(hx) - 5;
        const xLegHi = Math.ceil(hx) + 5;

        part(`leg_${side}_upper`, 'pelvis', [hx, 36, 0], [xLegLo, 18, -5], [xLegHi, 42, 6], 'fabric', (h) => {
          h.sculptChain(
            [
              { x: hx, y: 39.5, z: 0.0, rx: 3.4, ry: 3.3, rz: 3.5, p: 2.2 },
              { x: hx, y: 35.0, z: 0.2, rx: 3.2, ry: 3.1, rz: 3.3, p: 2.2 },
              { x: hx, y: 27.5, z: 0.8, rx: 2.9, ry: 2.9, rz: 2.9, p: 2.25 },
              { x: hx, y: 20.5, z: 1.0, rx: 2.7, ry: 2.7, rz: 2.7, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (y >= 28 && y <= 29 ? sh.leatherDark(x, y, z, nx, ny, nz) : sh.trousers(x, y, z, nx, ny, nz)),
            'fabric',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hx, 21, 1], [xLegLo, 3, -5], [xLegHi, 25, 6], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hx, y: 22.8, z: 1.0, rx: 2.65, ry: 2.5, rz: 2.7, p: 2.2 },
              { x: hx, y: 14.0, z: 0.4, rx: 2.5, ry: 2.4, rz: 2.55, p: 2.25 },
              { x: hx, y: 4.8, z: -0.2, rx: 2.4, ry: 2.1, rz: 2.5, p: 2.25 },
            ],
            (x, y, z, nx, ny, nz) => {
              if (y >= 11 && y <= 18 && y % 2 === 0) {
                return { color: TONES.gaiterSand(x, y, z), mat: 'fur' };
              }
              return sh.jerkin(x, y, z, nx, ny, nz);
            },
            'fur',
          );
        });

        part(`foot_${side}`, `leg_${side}_lower`, [hx, 5, 0], [xLegLo, 0, -4], [xLegHi, 8, 8], 'fur', (h) => {
          h.sculptGroundedFoot({
            xHip: hx,
            ankleY: 5,
            zAnkle: -0.2,
            zFoot: 1.5,
            footH: 2,
            footRx: 2.6,
            footRz: 3.8,
            style: 'boot',
            footShade: sh.leatherDark,
            soleShade: TONES.bootSole,
            footMat: 'fur',
          });
          h.superEllipsoid(hx, 6.2, 0.2, 2.7, 1.3, 2.8, 2.3, sh.jerkin, 'fur');
          h.point(Math.round(hx), 3, 3, TONES.bronzeDark, 'fur');
        });
      }
    },
  });

  handle.groundOffsetY = 0;
  handle.eyeless = false;
  return handle;
}

export const ASSET_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '险道劫匪',
  nameEn: 'Highway Bandit',
  lore: '埋伏于商道隘口、丘陵峡谷与林间小径的武装劫匪，头戴兜帽或蒙面巾，身着做旧皮甲、斜挎腰包与钱袋，持锻钢短刀、短斧或紧凑手弩，绑腿皮靴稳踏山路。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'medium',
  speciesId: 'bandit',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  emergentActions: Object.freeze(['yawn', 'doze', 'flee_panic']),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 38,
    ac: 13,
    speed: 9.6,
    abilities: Object.freeze({ STR: 12, DEX: 14, CON: 12, INT: 10, WIS: 11, CHA: 10 }),
    actions: Object.freeze(['quick_dagger_slash', 'bearded_axe_chop', 'ambush_bolt']),
    xpReward: 160,
  }),
  tags: ['fauna', 'creature', 'creature_family', 'bandit', 'biped', 'trade_road', 'hills', 'canyon', 'grove'],
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildBanditBaseRig(idOrCtx = ASSET_ID, ctx = {}) {
  if (idOrCtx && typeof idOrCtx === 'object') return buildVisual(idOrCtx);
  return buildVisual(ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') return buildVisual(id);
  return buildVisual(ctx);
}

export function createInstance(ctx = {}) {
  const inst = ASSET_ENTRY.createInstance();
  if (ctx?.look) {
    inst.look = resolveLook(ctx.look);
  }
  return inst;
}
