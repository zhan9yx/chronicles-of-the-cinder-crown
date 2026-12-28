/**
 * @file src/content/packs/fauna/hero_avatar_exemplars/hero_body_petite_088.js
 * Petite (0.88) Humanoid Hero Body Exemplar (`hero_body_petite_088`).
 *
 * Upgraded to the locked v7 Teardown 3.125 cm Body + 1.5625 cm C-Grip Hands & Neck +
 * Option-3 1.25 cm Head standard (`teardown_v7_option3`) via `buildV7ArticulatedRigHandle`.
 * Clean uncluttered underlayer calibration body (female silhouette, heightScale = 0.88,
 * Option-3 4x3 recessed eyes with same-side upper-left catchlight, 27-bone articulated rig,
 * live `idle` / `walk` / `run` / `attack` / `sleep` animation, zero `matte_voxel`).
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

export const ASSET_ID = 'hero_body_petite_088';
export const PACK_ID = 'pack_fauna_hero_avatar_exemplars';
export const VOXEL_SIZE = V7_HEAD_PITCH_M;
export const BODY_VOXEL_SIZE = V7_BODY_PITCH_M;
export const HAND_VOXEL_SIZE = V7_HAND_PITCH_M;
export const HEAD_VOXEL_SIZE = V7_HEAD_PITCH_M;
export const STYLE_ID = V7_STYLE_ID;
export const BODY_ARCHETYPE = 'Petite';
export const HEIGHT_SCALE = 0.88;
export const GIRTH_SCALE = 0.90;

const _PETITE_BODY_PROFILE = resolveBodyProfile({
  raceId: 'c2_rc_race_morningstar_human',
  buildId: 'petite',
  heightScale: HEIGHT_SCALE,
});
const _PETITE_V7_DIMS = resolveV7BodyDimensions(_PETITE_BODY_PROFILE, {
  gender: 'female',
  archetype: 'slender',
  heightScale: HEIGHT_SCALE,
});

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.32, 0.24, 0.18]),
  styleId: V7_STYLE_ID,
  catchlightCorner: 'upper_left',
});

export const eyeSockets = buildV7Option3EyeSockets(_PETITE_V7_DIMS, {
  irisHex: '#6e4c32',
  eyelidHex: '#c49375',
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
  strideHz: 1.75,
  sway: 0.028,
  lateral: 0.014,
  counter: 0.055,
  breathHz: 0.36,
  breath: 0.005,
  curiosity: 0.22,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.32,
});

export const JOINT_LIMITS = Object.freeze({
  spine: jointLimits('spine', false, { rx: [-0.32, 0.42], ry: [-0.36, 0.36], rz: [-0.24, 0.24], bend: 0.40 }),
  chest: jointLimits('chest', false, { rx: [-0.28, 0.36], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.38 }),
  neck: jointLimits('neck', false, { rx: [-0.40, 0.48], ry: [-0.55, 0.55], rz: [-0.28, 0.28], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.45], ry: [-0.62, 0.62], rz: [-0.32, 0.32], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [0, 0], rz: [0, 0] }),
  eyelid_L: jointLimits('eyelid_L', false, { rx: [-0.12, 0.62], ry: [0, 0], rz: [0, 0] }),
  eyelid_R: jointLimits('eyelid_R', false, { rx: [-0.12, 0.62], ry: [0, 0], rz: [0, 0] }),
  brow_L: jointLimits('brow_L', false, { rx: [-0.22, 0.22], ry: [0, 0], rz: [-0.28, 0.28] }),
  brow_R: jointLimits('brow_R', false, { rx: [-0.22, 0.22], ry: [0, 0], rz: [-0.28, 0.28] }),
  shoulder_L: jointLimits('shoulder_L', false, { rx: [-0.32, 0.32], ry: [-0.28, 0.28], rz: [-0.26, 0.34] }),
  shoulder_R: jointLimits('shoulder_R', false, { rx: [-0.32, 0.32], ry: [-0.28, 0.28], rz: [-0.34, 0.26] }),
  upper_arm_L: jointLimits('upper_arm_L', false, { rx: [-2.1, 1.1], ry: [-0.9, 0.9], rz: [-0.2, 1.8] }),
  upper_arm_R: jointLimits('upper_arm_R', false, { rx: [-2.1, 1.1], ry: [-0.9, 0.9], rz: [-1.8, 0.2] }),
  forearm_L: jointLimits('forearm_L', false, { rx: [-2.2, 0.1], ry: [-0.6, 0.6], rz: [-0.2, 0.2] }),
  forearm_R: jointLimits('forearm_R', false, { rx: [-2.2, 0.1], ry: [-0.6, 0.6], rz: [-0.2, 0.2] }),
  hand_L: jointLimits('hand_L', false, { rx: [-0.65, 0.65], ry: [-0.4, 0.4], rz: [-0.45, 0.45] }),
  hand_R: jointLimits('hand_R', false, { rx: [-0.65, 0.65], ry: [-0.4, 0.4], rz: [-0.45, 0.45] }),
  thigh_L: jointLimits('thigh_L', false, { rx: [-1.45, 0.95], ry: [-0.45, 0.45], rz: [-0.55, 0.28] }),
  thigh_R: jointLimits('thigh_R', false, { rx: [-1.45, 0.95], ry: [-0.45, 0.45], rz: [-0.28, 0.55] }),
  shin_L: jointLimits('shin_L', false, { rx: [-0.08, 2.05], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  shin_R: jointLimits('shin_R', false, { rx: [-0.08, 2.05], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.55, 0.65], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.55, 0.65], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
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
      at: Object.freeze([0, -0.06, 0.025]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['thigh_R', 'shin_R', 'foot_R']),
      at: Object.freeze([0, -0.06, 0.025]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.08, 0.09]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.04, -0.05]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'back', bone: 'chest', at: Object.freeze([0, 0.12, -0.08]), up: UP_VEC, forward: FWD_VEC }),
  ]),
});

const PETITE_V7_CONFIG = Object.freeze({
  raceId: 'c2_rc_race_morningstar_human',
  buildId: 'petite',
  gender: 'female',
  archetype: 'slender',
  heightScale: HEIGHT_SCALE,
  outfitMode: 'underlayer',
  palette: Object.freeze({
    skin: 0xe3b695,
    skinShade: 0xc49375,
    skinHi: 0xf2ccb0,
    skinBlush: 0xde9280,
    skinLip: 0xc07468,
    hair: 0x5c3c28,
    hairHi: 0x80563c,
    brow: 0x452c1c,
    eyeIris: 0x6e4c32,
    eyeDeep: 0x2e1e12,
    tunic: 0x5b6b7c,
    trim: 0xc4b08e,
    accent: 0x8e4236,
    pants: 0x4b515c,
    pantsShade: 0x393e47,
    belt: 0x523a2b,
    buckle: 0xc4a04a,
    boot: 0x473326,
    bootCuff: 0x634836,
    bootSole: 0x261b14,
    underShirt: 0xd8cfc2,
    underPants: 0x4b525e,
  }),
  headSpec: Object.freeze({
    hairStyle: 'female_ponytail',
    eyePupilStyle: 'round',
    pupilShape: 'Round',
  }),
  species: Object.freeze({
    earType: 'human',
  }),
  outfitSpec: Object.freeze({
    openCollar: true,
    thighStrap: false,
    hipPouch: false,
  }),
  jointLimits: JOINT_LIMITS,
});

export function buildVisual(ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const handle = buildV7ArticulatedRigHandle(ASSET_ID, PETITE_V7_CONFIG, {
    ...safeCtx,
    outfitMode: safeCtx.outfitMode ?? safeCtx.styleVariant ?? 'underlayer',
  });
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.eyeProfile = eyeProfile;
  handle.intelligenceTier = intelligenceTier;
  handle.emergentActions = emergentActions;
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
    name: '娇小纤细人形角色样板',
    nameEn: 'Petite 0.88 Hero Avatar Exemplar',
    lore: '略矮纤细体型（Petite，heightScale=0.88，girthScale=0.90）的 v7 Teardown 3.125cm 躯干与 Option-3 1.25cm 头部精雕人形素体样板，具备标准骨骼与活眼活肤语义材质分离。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'humanoid', 'hero_avatar', 'exemplar', 'petite', 'v7_option3'],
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
  name: '娇小纤细人形角色样板',
  nameEn: 'Petite 0.88 Hero Avatar Exemplar',
  lore: '略矮纤细体型（Petite，heightScale=0.88，girthScale=0.90）的 v7 Teardown 3.125cm 躯干与 Option-3 1.25cm 头部精雕人形素体样板，具备标准骨骼与活眼活肤语义材质分离。',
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
  tags: Object.freeze(['fauna', 'humanoid', 'hero_avatar', 'exemplar', 'petite', 'v7_option3']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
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
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
