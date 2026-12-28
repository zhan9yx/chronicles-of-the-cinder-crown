/**
 * @file src/content/packs/fauna/hero_avatar_exemplars/hero_body_stout_114.js
 * Stout (1.14) Humanoid Hero Body & Vanguard Starter Outfit Exemplar
 * (`hero_body_stout_114`).
 *
 * Upgraded to the locked v7 Teardown 3.125 cm Body + 1.5625 cm C-Grip Hands & Neck +
 * Option-3 1.25 cm Head standard (`teardown_v7_option3`) via `buildV7ArticulatedRigHandle`.
 * Broad towering hero build (heightScale = 1.14, girthScale = 1.16), vanguard tunic +
 * shoulder pauldrons + heavy belt + iron-shod boots (plus `outfitMode: 'underlayer'`
 * toggle), 27-bone articulated rig, Option-3 4x3 recessed eyes with same-side upper-left
 * catchlight, and zero smooth primitives or non-semantic materials.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  V7_BODY_PITCH_M,
  V7_HAND_PITCH_M,
  V7_HEAD_PITCH_M,
  V7_STYLE_ID,
  buildV7Option3EyeSockets,
  resolveBodyProfile,
  resolveV7BodyDimensions,
} from '../../../../avatar/HumanoidBodyCage.js';
import { buildV7ArticulatedRigHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';

export const ASSET_ID = 'hero_body_stout_114';
export const PACK_ID = 'pack_fauna_hero_avatar_exemplars';
export const VOXEL_SIZE = V7_HEAD_PITCH_M;
export const BODY_VOXEL_SIZE = V7_BODY_PITCH_M;
export const HAND_VOXEL_SIZE = V7_HAND_PITCH_M;
export const HEAD_VOXEL_SIZE = V7_HEAD_PITCH_M;
export const STYLE_ID = V7_STYLE_ID;
export const BODY_ARCHETYPE = 'Stout';
export const HEIGHT_SCALE = 1.14;
export const GIRTH_SCALE = 1.16;

const _STOUT_BODY_PROFILE = resolveBodyProfile({
  raceId: 'c2_rc_race_morningstar_human',
  buildId: 'stout',
  heightScale: HEIGHT_SCALE,
});
const _STOUT_V7_DIMS = resolveV7BodyDimensions(_STOUT_BODY_PROFILE, {
  gender: 'male',
  archetype: 'broad',
  heightScale: HEIGHT_SCALE,
});

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.28, 0.34, 0.42]),
  styleId: V7_STYLE_ID,
  catchlightCorner: 'upper_left',
});

export const eyeSockets = buildV7Option3EyeSockets(_STOUT_V7_DIMS, {
  irisHex: '#4b6880',
  eyelidHex: '#b38060',
  pupilStyle: 'round',
  pupilShape: 'Round',
});

export const intelligenceTier = 'High';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'tantrum',
  'flee_panic',
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'sleep',
  'backstep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.52,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.048,
  breathHz: 0.32,
  breath: 0.006,
  curiosity: 0.18,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.36,
});

export const JOINT_LIMITS = Object.freeze({
  spine: jointLimits('spine', false, { rx: [-0.28, 0.38], ry: [-0.32, 0.32], rz: [-0.20, 0.20], bend: 0.36 }),
  chest: jointLimits('chest', false, { rx: [-0.24, 0.32], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.34 }),
  neck: jointLimits('neck', false, { rx: [-0.36, 0.44], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.40, 0.42], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  eyelid_L: jointLimits('eyelid_L', false, { rx: [-0.12, 0.62], ry: [0, 0], rz: [0, 0] }),
  eyelid_R: jointLimits('eyelid_R', false, { rx: [-0.12, 0.62], ry: [0, 0], rz: [0, 0] }),
  brow_L: jointLimits('brow_L', false, { rx: [-0.22, 0.22], ry: [0, 0], rz: [-0.28, 0.28] }),
  brow_R: jointLimits('brow_R', false, { rx: [-0.22, 0.22], ry: [0, 0], rz: [-0.28, 0.28] }),
  shoulder_L: jointLimits('shoulder_L', false, { rx: [-0.30, 0.30], ry: [-0.24, 0.24], rz: [-0.24, 0.32] }),
  shoulder_R: jointLimits('shoulder_R', false, { rx: [-0.30, 0.30], ry: [-0.24, 0.24], rz: [-0.32, 0.24] }),
  upper_arm_L: jointLimits('upper_arm_L', false, { rx: [-2.0, 1.15], ry: [-0.8, 0.8], rz: [-0.25, 1.65] }),
  upper_arm_R: jointLimits('upper_arm_R', false, { rx: [-2.0, 1.15], ry: [-0.8, 0.8], rz: [-1.65, 0.25] }),
  forearm_L: jointLimits('forearm_L', false, { rx: [-2.05, 0.1], ry: [-0.5, 0.5], rz: [-0.2, 0.2] }),
  forearm_R: jointLimits('forearm_R', false, { rx: [-2.05, 0.1], ry: [-0.5, 0.5], rz: [-0.2, 0.2] }),
  hand_L: jointLimits('hand_L', false, { rx: [-0.6, 0.6], ry: [-0.38, 0.38], rz: [-0.42, 0.42] }),
  hand_R: jointLimits('hand_R', false, { rx: [-0.6, 0.6], ry: [-0.38, 0.38], rz: [-0.42, 0.42] }),
  thigh_L: jointLimits('thigh_L', false, { rx: [-1.35, 0.85], ry: [-0.4, 0.4], rz: [-0.48, 0.24] }),
  thigh_R: jointLimits('thigh_R', false, { rx: [-1.35, 0.85], ry: [-0.4, 0.4], rz: [-0.24, 0.48] }),
  shin_L: jointLimits('shin_L', false, { rx: [-0.08, 1.95], ry: [-0.16, 0.16], rz: [-0.12, 0.12] }),
  shin_R: jointLimits('shin_R', false, { rx: [-0.08, 1.95], ry: [-0.16, 0.16], rz: [-0.12, 0.12] }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.5, 0.6], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.5, 0.6], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  styleId: V7_STYLE_ID,
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['thigh_L', 'shin_L', 'foot_L']),
      at: Object.freeze([0, -0.065, 0.035]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['thigh_R', 'shin_R', 'foot_R']),
      at: Object.freeze([0, -0.065, 0.035]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.09, 0.11]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.05, -0.06]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'back', bone: 'chest', at: Object.freeze([0, 0.16, -0.10]), up: UP_VEC, forward: FWD_VEC }),
  ]),
});

export const GARMENT_BONES = Object.freeze([
  'pelvis', 'spine', 'chest',
  'upper_arm_L', 'upper_arm_R', 'forearm_L', 'forearm_R',
  'thigh_L', 'thigh_R', 'shin_L', 'shin_R',
]);

export const GARMENT_META = Object.freeze({
  id: 'vanguard_starter_armor_stout',
  name: '先锋重装基础战袍',
  nameEn: 'Vanguard Starter Armor and War Trousers (Stout)',
  bodyArchetype: BODY_ARCHETYPE,
  styleId: V7_STYLE_ID,
  clearanceVoxels: Object.freeze([1, 2]),
  separateGarmentBones: 0,
  requiredBones: GARMENT_BONES,
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
});

export const garmentMeta = GARMENT_META;

export function buildWearableParts() {
  return Object.freeze(
    Object.fromEntries(
      GARMENT_BONES.map((bone) => [
        bone,
        Object.freeze({
          bone,
          garmentPart: `vanguard_${bone}`,
          clearanceVoxels: 1,
          materialKeys: Object.freeze(['fabric', 'leather', 'forged_metal']),
        }),
      ])
    )
  );
}

const STOUT_V7_CONFIG = Object.freeze({
  raceId: 'c2_rc_race_morningstar_human',
  buildId: 'stout',
  gender: 'male',
  archetype: 'broad',
  heightScale: HEIGHT_SCALE,
  outfitMode: 'starter',
  palette: Object.freeze({
    skin: 0xd6a07c,
    skinShade: 0xb38060,
    skinHi: 0xe8b999,
    skinBlush: 0xcf846b,
    skinLip: 0xa86454,
    hair: 0x33261d,
    hairHi: 0x523d2e,
    brow: 0x261c15,
    eyeIris: 0x4b6880,
    eyeDeep: 0x1e2e3d,
    tunic: 0x424a59,
    trim: 0xc49a3f,
    accent: 0x702d28,
    pants: 0x323742,
    pantsShade: 0x252932,
    belt: 0x523420,
    buckle: 0xd4a43c,
    metal: 0x8e98a6,
    fur: 0x6b5f54,
    boot: 0x332218,
    bootCuff: 0x543928,
    bootSole: 0x1b120c,
    underShirt: 0xc9bfb0,
    underPants: 0x3e4450,
  }),
  headSpec: Object.freeze({
    hairStyle: 'hero_swept',
    eyePupilStyle: 'round',
    pupilShape: 'Round',
  }),
  species: Object.freeze({
    earType: 'human',
  }),
  outfitSpec: Object.freeze({
    baldric: true,
    shoulderMantle: true,
    leatherPauldron: true,
    metalBracers: true,
    ironToes: true,
    metalMat: 'forged_metal',
    tunicSkirtHem: true,
    thighStrap: true,
    hipPouch: true,
  }),
  jointLimits: JOINT_LIMITS,
});

export function buildVisual(ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const equipArmor = safeCtx.equipArmor !== false;
  const outfitMode = safeCtx.outfitMode ?? safeCtx.styleVariant ?? (equipArmor ? 'starter' : 'underlayer');
  const handle = buildV7ArticulatedRigHandle(ASSET_ID, STOUT_V7_CONFIG, {
    ...safeCtx,
    outfitMode,
  });
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.eyeProfile = eyeProfile;
  handle.intelligenceTier = intelligenceTier;
  handle.emergentActions = emergentActions;
  handle.wearableParts = buildWearableParts();
  handle.garmentMeta = GARMENT_META;
  handle.motionFit = MOTION_FIT;
  handle.motionProfile = MOTION_PROFILE;

  if (safeCtx.scope?.onDispose && !safeCtx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = safeCtx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance(ctx = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '敦实壮硕人形与重装铁甲样板',
    nameEn: 'Stout 1.14 Hero Avatar and Vanguard Armor Exemplar',
    lore: '高大壮硕体型（Stout，heightScale=1.14，girthScale=1.16）的 v7 Teardown 3.125cm 躯干与 Option-3 1.25cm 头部人形英雄样板，具备27根标准人形与面部骨骼、活眼活肤语义材质与先锋基础战袍。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'humanoid', 'hero_avatar', 'exemplar', 'stout', 'wearable_armor', 'v7_option3'],
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE,
    buildRigFn(materials, voxelSize = VOXEL_SIZE) {
      return buildVisual({
        lodLevel: 0,
        voxelSizeMeters: voxelSize,
        materials,
        ...ctx,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '敦实壮硕人形与重装铁甲样板',
  nameEn: 'Stout 1.14 Hero Avatar and Vanguard Armor Exemplar',
  lore: '高大壮硕体型（Stout，heightScale=1.14，girthScale=1.16）的 v7 Teardown 3.125cm 躯干与 Option-3 1.25cm 头部人形英雄样板，具备27根标准人形与面部骨骼、活眼活肤语义材质与先锋基础战袍。',
  category: 'fauna',
  subCategory: 'hero_avatar_exemplar',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  rigCategory: 'biped',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  styleId: V7_STYLE_ID,
  voxelSizeMeters: VOXEL_SIZE,
  bodyPitchMeters: BODY_VOXEL_SIZE,
  handPitchMeters: HAND_VOXEL_SIZE,
  headPitchMeters: HEAD_VOXEL_SIZE,
  bodyArchetype: BODY_ARCHETYPE,
  heightScale: HEIGHT_SCALE,
  girthScale: GIRTH_SCALE,
  tags: Object.freeze(['fauna', 'humanoid', 'hero_avatar', 'exemplar', 'stout', 'wearable_armor', 'v7_option3']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
  garmentMeta: GARMENT_META,
  wearableParts: buildWearableParts,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    styleId: V7_STYLE_ID,
    voxelSizeMeters: VOXEL_SIZE,
    bodyArchetype: BODY_ARCHETYPE,
    heightScale: HEIGHT_SCALE,
    girthScale: GIRTH_SCALE,
    plainNamingVerified: true,
    eyeProfile,
    eyeSockets,
    intelligenceTier,
    emergentActions,
    garmentMeta: GARMENT_META,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
