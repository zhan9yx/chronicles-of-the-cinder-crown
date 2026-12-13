/**
 * @file src/contracts/Rig.d.ts
 * Unified articulated skeleton, socket transform, garment shell/mask, and item
 * attachment profile contracts.
 *
 * Transform order invariant:
 *   Asset native unit normalization -> Standard Bind Pose -> BodyProfile local morph
 *   -> Garment fit -> Skeletal animation -> Socket attachment -> World transform.
 *
 * Unified socket formula:
 *   W_item = W_bone * L_socket * L_grip^-1
 *
 * Non-uniform root scaling must never introduce shear onto rigid props; sockets
 * explicitly declare inheritScale.
 */

import type { Collider, Mat4Tuple, Quat, Vec3 } from './Spatial.js';
import type { BodyProfile } from './Character.js';

export type CanonicalBoneId =
  | 'root'
  | 'pelvis'
  | 'spine'
  | 'chest'
  | 'neck'
  | 'head'
  | 'shoulder.L'
  | 'shoulder.R'
  | 'upperArm.L'
  | 'upperArm.R'
  | 'forearm.L'
  | 'forearm.R'
  | 'hand.L'
  | 'hand.R'
  | 'thigh.L'
  | 'thigh.R'
  | 'shin.L'
  | 'shin.R'
  | 'foot.L'
  | 'foot.R';

export type CanonicalSocketId =
  | CanonicalBoneId
  | 'grip.L'
  | 'grip.R'
  | 'back.high'
  | 'back.low'
  | 'belt.L'
  | 'belt.R'
  | 'cape.root';

export type BodyRegionId =
  | 'CHEST'
  | 'BACK'
  | 'ABDOMEN'
  | 'PELVIS'
  | 'UPPER_ARM_L'
  | 'UPPER_ARM_R'
  | 'FOREARM_L'
  | 'FOREARM_R'
  | 'THIGH_L'
  | 'THIGH_R'
  | 'SHIN_L'
  | 'SHIN_R'
  | 'NECK'
  | 'HAND_L'
  | 'HAND_R'
  | 'FOOT_L'
  | 'FOOT_R';

/**
 * Layered garment clearance shells:
 * 0 = body/skin, 1 = innerwear (0.008-0.015m), 2 = robes/coats/trousers (0.018-0.030m),
 * 3 = heavy outer/rigid (0.030-0.050m), 4 = cloaks/backpacks (0.050-0.090m).
 */
export type GarmentShellLayer = 0 | 1 | 2 | 3 | 4;

export type ExclusiveAttachChannel =
  | 'BACK_CENTER'
  | 'BACK_LEFT'
  | 'BACK_RIGHT'
  | 'CAPE_VOLUME'
  | 'HAND_L'
  | 'HAND_R';

export interface BodyRegionBounds {
  regionId: BodyRegionId;
  boneId: CanonicalBoneId;
  centerLocal: Vec3;
  halfExtents: Vec3;
  radiusMeters: number;
}

/**
 * Local transform of an attachment or interaction socket relative to its parent bone.
 */
export interface SocketTransform {
  socketId: CanonicalSocketId | string;
  parentBoneId: CanonicalBoneId | string;
  position: Vec3;
  rotation: Quat;
  scale: Vec3;
  inheritScale: boolean;
  localMatrix?: Mat4Tuple;
}

/**
 * Canonical articulated rig definition bound to a normalized BodyProfile.
 */
export interface RigDefinition {
  version: number;
  voxelUnitMeters: number;
  bindPose: Map<string, Mat4Tuple> | Record<string, Mat4Tuple>;
  sockets: Map<string, SocketTransform> | Record<string, SocketTransform>;
  regions: Map<BodyRegionId, BodyRegionBounds> | Record<BodyRegionId, BodyRegionBounds>;
  bodyProfile: BodyProfile;
}

/**
 * Attachment profile required on all wielded items, tools, shields, instruments,
 * and stowable backpieces.
 */
export interface AttachmentProfile {
  primarySocket: CanonicalSocketId | string;
  primaryGrip: SocketTransform | Mat4Tuple;
  secondarySocket?: CanonicalSocketId | string;
  secondaryGrip?: SocketTransform | Mat4Tuple;
  stowSocket?: CanonicalSocketId | string;
  stowGrip?: SocketTransform | Mat4Tuple;
  inheritScale: boolean;
  clearanceShapes: Collider[];
  exclusiveChannels: ExclusiveAttachChannel[];
}

/**
 * Coverage and clearance metadata for body-mask culling and non-clipping garment fit.
 */
export interface GarmentDefinition {
  id: string;
  slot: string;
  layer: GarmentShellLayer;
  requiredBones: CanonicalBoneId[];
  coverageMask: Uint32Array | BodyRegionId[];
  preserveMask: Uint32Array | BodyRegionId[];
  clearanceByRegion: Partial<Record<BodyRegionId, number>>;
  incompatibleTags: string[];
}
