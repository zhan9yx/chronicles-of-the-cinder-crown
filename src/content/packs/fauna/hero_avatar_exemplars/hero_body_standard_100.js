/**
 * @file src/content/packs/fauna/hero_avatar_exemplars/hero_body_standard_100.js
 * Standard 1.00 Sculpted Humanoid Hero Avatar & Basic Starter Adventurer
 * Exemplar (`hero_body_standard_100`).
 *
 * Upgraded to the locked v7 Teardown 3.125 cm Body + 1.5625 cm C-Grip Hands & Neck +
 * Option-3 1.25 cm Head standard (`teardown_v7_option3`) via `buildV7ArticulatedRigHandle`.
 * Canonical male human proportions (1.714 m bare / 1.745 m with hair), Fantasy
 * Adventurer starter tunic + baldric + cuffed boots (plus clean `outfitMode: 'underlayer'`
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

export const ASSET_ID = 'hero_body_standard_100';
export const BODY_ARCHETYPE = 'Standard';
export const HEIGHT_SCALE = 1.0;
export const GIRTH_SCALE = 1.0;
export const VOXEL_SIZE = V7_HEAD_PITCH_M;
export const BODY_VOXEL_SIZE = V7_BODY_PITCH_M;
export const HAND_VOXEL_SIZE = V7_HAND_PITCH_M;
export const HEAD_VOXEL_SIZE = V7_HEAD_PITCH_M;
export const STYLE_ID = V7_STYLE_ID;

export const SEMANTIC_MATERIAL_IDS = Object.freeze({
  eye_cornea: 30,
  eyelid_skin: 31,
  skin_living: 32,
});

const _STANDARD_BODY_PROFILE = resolveBodyProfile({
  raceId: 'c2_rc_race_morningstar_human',
  buildId: 'standard',
  heightScale: HEIGHT_SCALE,
});
const _STANDARD_V7_DIMS = resolveV7BodyDimensions(_STANDARD_BODY_PROFILE, {
  gender: 'male',
  archetype: 'standard',
  heightScale: HEIGHT_SCALE,
});

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.24, 0.44, 0.62]),
  styleId: V7_STYLE_ID,
  catchlightCorner: 'upper_left',
});

export const eyeSockets = buildV7Option3EyeSockets(_STANDARD_V7_DIMS, {
  irisHex: '#3a6e8c',
  eyelidHex: '#b9825d',
  pupilStyle: 'round',
  pupilShape: 'Round',
});

export const intelligenceTier = 'High';

export const emergentActions = Object.freeze(['doze', 'sleep', 'dance', 'tantrum', 'flee_panic']);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.55,
  sway: 0.042,
  lateral: 0.014,
  counter: 0.11,
  breathHz: 0.34,
  breath: 0.005,
  curiosity: 0.22,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.34,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  styleId: V7_STYLE_ID,
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['thigh_L', 'shin_L', 'foot_L']),
      at: Object.freeze([0, -0.0625, 0.03125]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['thigh_R', 'shin_R', 'foot_R']),
      at: Object.freeze([0, -0.0625, 0.03125]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.09, 0.10]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.04, -0.06]), up: UP_VEC, forward: FWD_VEC }),
    Object.freeze({ id: 'back', bone: 'chest', at: Object.freeze([0, 0.14, -0.09]), up: UP_VEC, forward: FWD_VEC }),
  ]),
});

export const HERO_JOINT_LIMITS = Object.freeze({
  spine: jointLimits('spine', false, { rx: [-0.28, 0.34], ry: [-0.32, 0.32], rz: [-0.24, 0.24], bend: 0.36 }),
  chest: jointLimits('chest', false, { rx: [-0.26, 0.32], ry: [-0.34, 0.34], rz: [-0.22, 0.22], bend: 0.34 }),
  neck: jointLimits('neck', false, { rx: [-0.38, 0.42], ry: [-0.46, 0.46], rz: [-0.26, 0.26], bend: 0.46 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.56 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  eyelid_L: jointLimits('eyelid_L', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  eyelid_R: jointLimits('eyelid_R', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  brow_L: jointLimits('brow_L', false, { rx: [-0.18, 0.18], ry: [0, 0], rz: [-0.22, 0.22] }),
  brow_R: jointLimits('brow_R', false, { rx: [-0.18, 0.18], ry: [0, 0], rz: [-0.22, 0.22] }),
  shoulder_L: jointLimits('shoulder_L', false, { rx: [-0.35, 0.35], ry: [-0.28, 0.28], rz: [-0.32, 0.38] }),
  shoulder_R: jointLimits('shoulder_R', false, { rx: [-0.35, 0.35], ry: [-0.28, 0.28], rz: [-0.38, 0.32] }),
  upper_arm_L: jointLimits('upper_arm_L', false, { rx: [-2.2, 1.35], ry: [-0.85, 0.85], rz: [-1.6, 0.45] }),
  upper_arm_R: jointLimits('upper_arm_R', false, { rx: [-2.2, 1.35], ry: [-0.85, 0.85], rz: [-0.45, 1.6] }),
  forearm_L: jointLimits('forearm_L', false, { rx: [-2.1, 0.12], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  forearm_R: jointLimits('forearm_R', false, { rx: [-2.1, 0.12], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  hand_L: jointLimits('hand_L', false, { rx: [-0.65, 0.65], ry: [-0.4, 0.4], rz: [-0.45, 0.45] }),
  hand_R: jointLimits('hand_R', false, { rx: [-0.65, 0.65], ry: [-0.4, 0.4], rz: [-0.45, 0.45] }),
  thigh_L: jointLimits('thigh_L', false, { rx: [-1.45, 0.95], ry: [-0.45, 0.45], rz: [-0.55, 0.28] }),
  thigh_R: jointLimits('thigh_R', false, { rx: [-1.45, 0.95], ry: [-0.45, 0.45], rz: [-0.28, 0.55] }),
  shin_L: jointLimits('shin_L', false, { rx: [-0.08, 2.05], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  shin_R: jointLimits('shin_R', false, { rx: [-0.08, 2.05], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.55, 0.65], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.55, 0.65], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
});

export const garmentMeta = Object.freeze({
  id: 'adventurer_tunic_pants_standard',
  name: '冒险者短袍与长裤',
  nameEn: 'Adventurer Tunic and Trousers (Standard)',
  bodyArchetype: BODY_ARCHETYPE,
  styleId: V7_STYLE_ID,
  clearanceVoxels: Object.freeze([1, 2]),
  clearanceMeters: Object.freeze([+(1 * V7_BODY_PITCH_M).toFixed(4), +(2 * V7_BODY_PITCH_M).toFixed(4)]),
  separateGarmentBones: 0,
  hemFoldMinVoxels: 2,
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'upper_arm_L', 'upper_arm_R', 'forearm_L', 'forearm_R',
    'thigh_L', 'thigh_R', 'shin_L', 'shin_R',
  ]),
  coverageMask: Object.freeze([
    'PELVIS', 'SPINE', 'CHEST',
    'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R',
    'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R',
  ]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
});

export const wearableParts = Object.freeze({
  pelvis: Object.freeze({ bone: 'pelvis', garmentPart: 'tunic_hem_and_trouser_hips', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric', 'leather']) }),
  spine: Object.freeze({ bone: 'spine', garmentPart: 'tunic_waist_and_belt', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric', 'leather', 'brass']) }),
  chest: Object.freeze({ bone: 'chest', garmentPart: 'tunic_bodice_collar_and_baldric', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric', 'leather', 'brass']) }),
  upper_arm_L: Object.freeze({ bone: 'upper_arm_L', garmentPart: 'tunic_sleeve_upper_L', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric', 'leather']) }),
  upper_arm_R: Object.freeze({ bone: 'upper_arm_R', garmentPart: 'tunic_sleeve_upper_R', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric', 'leather']) }),
  forearm_L: Object.freeze({ bone: 'forearm_L', garmentPart: 'tunic_cuff_and_bracer_L', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric', 'leather', 'brass']) }),
  forearm_R: Object.freeze({ bone: 'forearm_R', garmentPart: 'tunic_cuff_and_bracer_R', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric', 'leather', 'brass']) }),
  thigh_L: Object.freeze({ bone: 'thigh_L', garmentPart: 'trouser_thigh_L', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric']) }),
  thigh_R: Object.freeze({ bone: 'thigh_R', garmentPart: 'trouser_thigh_R', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric']) }),
  shin_L: Object.freeze({ bone: 'shin_L', garmentPart: 'trouser_calf_and_boot_cuff_L', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric', 'leather', 'brass']) }),
  shin_R: Object.freeze({ bone: 'shin_R', garmentPart: 'trouser_calf_and_boot_cuff_R', clearanceVoxels: 1, materialKeys: Object.freeze(['fabric', 'leather', 'brass']) }),
});

function buildThreeSceneGraph(handle, THREE) {
  if (!THREE || typeof THREE.Group !== 'function') return null;
  const matCache = new Map();
  const getMaterial = (matKey) => {
    if (matCache.has(matKey)) return matCache.get(matKey);
    const isEye = matKey === 'eye_cornea';
    const isMetal = matKey === 'forged_metal' || matKey === 'brass' || matKey === 'iron';
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: isEye ? 0.14 : isMetal ? 0.35 : matKey === 'skin_living' ? 0.62 : 0.78,
      metalness: isMetal ? 0.75 : 0.04,
      name: matKey,
    });
    mat.userData = { materialKey: matKey };
    matCache.set(matKey, mat);
    return mat;
  };
  const groupByBone = new Map();
  const buildNode = (node) => {
    const grp = new THREE.Group();
    grp.name = node.name;
    grp.position.set(node.pivotLocal.x, node.pivotLocal.y, node.pivotLocal.z);
    grp.userData = { boneName: node.name };
    for (const buf of node.buffers || []) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(buf.positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(buf.normals, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(buf.colors, 3));
      if (buf.indices) geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
      const m = new THREE.Mesh(geo, getMaterial(buf.materialKey));
      m.name = `${node.name}_${buf.materialKey}`;
      m.userData = { materialKey: buf.materialKey, parentBone: node.name };
      grp.add(m);
    }
    for (const child of node.children || []) {
      grp.add(buildNode(child));
    }
    groupByBone.set(node.name, grp);
    return grp;
  };
  const threeRoot = buildNode(handle.joints.root);
  threeRoot.name = ASSET_ID;
  return { threeRoot, groupByBone };
}

const STANDARD_V7_CONFIG = Object.freeze({
  raceId: 'c2_rc_race_morningstar_human',
  buildId: 'standard',
  gender: 'male',
  archetype: 'standard',
  heightScale: HEIGHT_SCALE,
  outfitMode: 'starter',
  palette: Object.freeze({
    skin: 0xd9a57f,
    skinShade: 0xb9825d,
    skinHi: 0xebc09e,
    skinBlush: 0xd48c74,
    skinLip: 0xb26e5c,
    hair: 0x453022,
    hairHi: 0x664834,
    brow: 0x352418,
    eyeIris: 0x3a6e8c,
    eyeDeep: 0x173447,
    tunic: 0x3b6950,
    trim: 0xc99c46,
    accent: 0x2d4f3d,
    pants: 0x3f4959,
    pantsShade: 0x2f3744,
    belt: 0x5c3a22,
    buckle: 0xd9a63c,
    boot: 0x3d281a,
    bootCuff: 0x5c3e2a,
    bootSole: 0x21160e,
    underShirt: 0xd9ccb8,
    underPants: 0x49515e,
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
    tunicSkirtHem: true,
    openCollar: true,
    thighStrap: true,
    hipPouch: true,
  }),
  jointLimits: HERO_JOINT_LIMITS,
});

export function buildVisual(ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const lodLevel = Math.max(0, Math.min(2, Number(safeCtx.lod ?? safeCtx.lodLevel ?? 0) | 0));
  const handle = buildV7ArticulatedRigHandle(ASSET_ID, STANDARD_V7_CONFIG, {
    ...safeCtx,
    lod: lodLevel,
    outfitMode: safeCtx.outfitMode ?? safeCtx.styleVariant ?? 'starter',
  });
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.eyeProfile = eyeProfile;
  handle.intelligenceTier = intelligenceTier;
  handle.emergentActions = emergentActions;
  handle.garmentMeta = garmentMeta;
  handle.wearableParts = wearableParts;
  handle.motionFit = motionFit;
  handle.motionProfile = MOTION_PROFILE;

  if (safeCtx.THREE) {
    const builtThree = buildThreeSceneGraph(handle, safeCtx.THREE);
    if (builtThree) {
      handle.threeRoot = builtThree.threeRoot;
      handle.threeBones = builtThree.groupByBone;
    }
  }

  if (safeCtx.scope && typeof safeCtx.scope.onDispose === 'function' && !safeCtx.scope.disposed) {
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

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.269, y: 0, z: -0.109 }),
  max: Object.freeze({ x: 0.269, y: 1.745, z: 0.131 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'hero_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '标准体型冒险者英雄样板',
  nameEn: 'Standard 1.00 Sculpted Hero Avatar with Starter Adventurer Tunic',
  lore: '身高约1.745米的标准体型 v7 Teardown 3.125cm 躯干与 Option-3 1.25cm 头部冒险者英雄样板，具备27根标准骨骼、活眼语义材质与基础冒险者短袍与长裤。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  styleId: V7_STYLE_ID,
  voxelSizeMeters: VOXEL_SIZE,
  bodyPitchMeters: BODY_VOXEL_SIZE,
  handPitchMeters: HAND_VOXEL_SIZE,
  headPitchMeters: HEAD_VOXEL_SIZE,
  tags: Object.freeze([
    'hero', 'avatar', 'humanoid', 'standard_100',
    'sculpted_anatomy', 'per_bone_garment', 'adventurer_tunic', 'v7_option3',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  motionProfile: MOTION_PROFILE,
  motionFit,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
  wearableParts,
  garmentMeta,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    styleId: V7_STYLE_ID,
    bodyArchetype: BODY_ARCHETYPE,
    heightScale: HEIGHT_SCALE,
    girthScale: GIRTH_SCALE,
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    eyeProfile,
    eyeSockets,
    intelligenceTier,
    emergentActions,
    garmentMeta,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.714,
      footPlaneY: 0,
    }),
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  createInstance() {
    return new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      icon: `icon_${ASSET_ID}`,
      rigCategory: 'biped',
      voxelSize: VOXEL_SIZE,
      buildRigFn() {
        return buildVisual({ lodLevel: 0 });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
  },
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
