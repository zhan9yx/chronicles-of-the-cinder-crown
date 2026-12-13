/**
 * @file src/contracts/Spatial.d.ts
 * Canonical spatial, coordinate, support-surface, and collision contracts for
 * Chronicles of the Cinder Crown.
 *
 * Frozen invariants (contractVersion = 1):
 * - Length unit: meter.
 * - Angle unit: radian.
 * - Right-handed coordinate system, +Y up, +Z character forward.
 * - Actor and grounded asset origin: feet / bottom-center at local y = 0.
 * - Multi-story walkability uses explicit integer floorId and domainId spans;
 *   no uniform +0.25m actor elevation hacks and no single-highest-floor assumptions.
 */

export type ContractVersion = 1;

export type LengthUnit = 'meter';
export type AngleUnit = 'radian';
export type UpAxis = '+Y';
export type ForwardAxis = '+Z';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

/**
 * Column-major 4x4 affine transform matrix (matches Three.js Matrix4.elements).
 */
export type Mat4Tuple = [
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
];

/**
 * Explicit spatial domain identifier separating surface overworld, dungeons,
 * floating islands, and moving maritime decks.
 */
export const enum SpatialDomainId {
  OVERWORLD = 0,
  SUBTERRANEAN = 1,
  FLOATING_ISLAND = 2,
  VESSEL_DECK = 3,
  INTERIOR_INSTANCE = 4,
}

/**
 * Bitmask flags carried on every SurfaceSpan.
 */
export const enum SurfaceFlags {
  NONE = 0,
  WALKABLE = 1,
  WATER = 2,
  BRIDGE = 4,
  STAIRS = 8,
  INDOOR = 16,
  MOVING = 32,
  LAVA = 64,
  DIFFICULT_TERRAIN = 128,
}

/**
 * Axis-aligned bounding box in meters. Must satisfy min <= max on every axis.
 */
export interface AabbBounds {
  min: Vec3;
  max: Vec3;
}

/**
 * Oriented bounding box in meters for rotated buildings, walls, and room volumes.
 */
export interface ObbBounds {
  center: Vec3;
  halfExtents: Vec3;
  orientation: Quat;
}

/**
 * Kinematic character capsule specification in meters (bottom hemisphere touches y = 0).
 */
export interface CapsuleSpec {
  radius: number;
  height: number;
  skin: number;
}

/**
 * Single vertical support layer exported by chunk meshing, buildings, bridges, or ships.
 */
export interface SurfaceSpan {
  id: number;
  domainId: number;
  floorId: number;
  ownerId: number;
  bottomY: number;
  topY: number;
  normalX: number;
  normalY: number;
  normalZ: number;
  flags: number;
  revision: number;
}

/**
 * Result of querying walkable/support ground under an actor.
 */
export interface SupportHit {
  spanId: number;
  domainId: number;
  floorId: number;
  ownerId: number;
  surfaceY: number;
  normal: Vec3;
  flags: number;
  deltaY: number;
  revision: number;
  isCurrentFloor: boolean;
}

/**
 * Parameters for multi-layer ground support resolution.
 */
export interface SupportQuery {
  x: number;
  z: number;
  feetY: number;
  radius: number;
  height: number;
  currentFloorId: number;
  domainId: number;
  maxStepUp: number;
  maxSnapDown: number;
  minGroundNormalY?: number;
  locomotion: 'walk' | 'swim' | 'climb' | 'fly' | 'mounted' | 'ship';
}

export type ColliderKind = 'aabb' | 'obb' | 'capsule' | 'compound';

export interface ColliderBase {
  id: string;
  kind: ColliderKind;
  layerMask: number;
  isTrigger: boolean;
  ownerId: string | number;
  floorId: number;
  revision: number;
  tag?: string;
}

export interface AabbCollider extends ColliderBase {
  kind: 'aabb';
  bounds: AabbBounds;
}

export interface ObbCollider extends ColliderBase {
  kind: 'obb';
  bounds: ObbBounds;
}

export interface CapsuleCollider extends ColliderBase {
  kind: 'capsule';
  baseCenter: Vec3;
  capsule: CapsuleSpec;
}

export interface CompoundCollider extends ColliderBase {
  kind: 'compound';
  bounds: AabbBounds;
  children: Array<AabbCollider | ObbCollider | CapsuleCollider>;
}

export type Collider =
  | AabbCollider
  | ObbCollider
  | CapsuleCollider
  | CompoundCollider;

/**
 * Result of a raycast query against spatial colliders or terrain spans.
 */
export interface RayHit {
  hit: true;
  distance: number;
  point: Vec3;
  normal: Vec3;
  colliderId: string;
  ownerId: string | number;
  floorId: number;
  domainId: number;
  surfaceFlags: number;
  revision: number;
}

export interface CapsuleSweepHit {
  toi: number;
  point: Vec3;
  normal: Vec3;
  colliderId: string;
  ownerId: string | number;
  floorId: number;
  startedPenetrating: boolean;
}

export interface Portal {
  id: string;
  fromRoom: number;
  toRoom: number;
  center: Vec3;
  normal: Vec3;
  width: number;
  height: number;
  thresholdY: number;
  doorState: 'open' | 'closed' | 'locked';
}

export interface RoomVolume {
  roomId: number;
  floorId: number;
  bounds: ObbBounds;
  roofIds: number[];
  wallIds: number[];
  adjacentPortals: string[];
}

export interface BuildingPhysics {
  buildingId: string | number;
  transform: Mat4Tuple;
  colliders: Collider[];
  floors: SurfaceSpan[];
  rooms: RoomVolume[];
  portals: Portal[];
  revision: number;
}

/**
 * Multi-point maritime hull sampling profile (bow, stern, port, starboard, keel).
 */
export interface HullProfile {
  vesselId: string;
  lengthMeters: number;
  beamMeters: number;
  draftMeters: number;
  samplePointsLocal: Vec3[];
  deckFloors: SurfaceSpan[];
  colliders: Collider[];
}

/**
 * Read-only spatial query facade exposed to features and controllers.
 * Mutating registrations belong exclusively to SpatialWorld / SurfaceRegistry.
 */
export interface SpatialWorldQuery {
  querySupport(query: SupportQuery): SupportHit | null;
  raycast(origin: Vec3, direction: Vec3, maxDistance: number, layerMask?: number): RayHit | null;
  sweepCapsule(
    baseCenter: Vec3,
    capsule: CapsuleSpec,
    delta: Vec3,
    layerMask?: number
  ): CapsuleSweepHit | null;
  queryCollidersInAabb(bounds: AabbBounds, layerMask?: number): readonly Collider[];
  hasLineOfSight(from: Vec3, to: Vec3, layerMask?: number): boolean;
  dispose?(): void;
}
