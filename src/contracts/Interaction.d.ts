/**
 * @file src/contracts/Interaction.d.ts
 * Unified entity interaction socket, reservation lifecycle, and action request contracts.
 *
 * State machine:
 *   Idle -> Reserve -> NavigateToApproach -> ValidateClearance -> AlignTween
 *        -> PoseBlend -> Active -> Release -> SafeExit -> Idle
 *
 * Failure or interruption (entity disposal, save switch, dialogue, combat, cancel)
 * MUST transition cleanly via Cancel -> Release -> SafeExit and leave occupancy
 * reset to 'free' with zero orphaned actor parenting.
 */

import type { Mat4Tuple, Vec3 } from './Spatial.js';
import type { SocketTransform } from './Rig.js';
import type { InputDevice } from './Input.js';

export type SocketOccupancyState = 'free' | 'reserved' | 'occupied';

export type InteractionPhase =
  | 'Idle'
  | 'Reserve'
  | 'NavigateToApproach'
  | 'ValidateClearance'
  | 'AlignTween'
  | 'PoseBlend'
  | 'Active'
  | 'Release'
  | 'SafeExit'
  | 'Cancel';

export type InteractionCancelReason =
  | 'USER_CANCELLED'
  | 'ALIGN_BLOCKED'
  | 'CLEARANCE_BLOCKED'
  | 'SOCKET_OCCUPIED'
  | 'ENTITY_DISPOSED'
  | 'COMBAT_INTERRUPTED'
  | 'DIALOGUE_INTERRUPTED'
  | 'SESSION_TEARDOWN'
  | 'UNKNOWN_ACTION';

/**
 * Canonical interaction anchor exported by chairs, beds, tables, workbenches,
 * ore veins, mounts, ship helms, instruments, and doors.
 * All distances are in meters, angles in radians, durations in seconds.
 */
export interface InteractionSocket {
  id: string;
  entityId: string;
  floorId: number;
  actionId: string;
  approachLocal: SocketTransform | Mat4Tuple;
  contactLocal: SocketTransform | Mat4Tuple;
  exitLocal: SocketTransform | Mat4Tuple;
  actorAnchor: string;
  handTargets?: Record<string, SocketTransform | Mat4Tuple>;
  approachRadius: number;
  facingTolerance: number;
  alignDuration: number;
  occupancy: SocketOccupancyState;
  occupantId?: string | null;
  revision: number;
}

/**
 * Authoritative request to perform an interaction against an entity or socket.
 * Unknown actionId values MUST be explicitly rejected; silent success is forbidden.
 */
export interface ActionRequest {
  requestId: string;
  actorId: string;
  sessionId: string;
  targetEntityId: string;
  socketId?: string | null;
  actionId: string;
  sourceDevice: InputDevice | 'ai' | 'system';
  requestedAtMs: number;
  targetWorldPos?: Vec3;
  cancelPrevious?: boolean;
}

/**
 * Active or pending reservation token guaranteeing exclusive socket ownership.
 */
export interface SocketReservation {
  readonly reservationId: string;
  readonly socketId: string;
  readonly entityId: string;
  readonly actorId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly phase: InteractionPhase;
  readonly reservedAtMs: number;
  readonly expiresAtMs?: number | null;
  readonly revision: number;
  cancel(reason: InteractionCancelReason): Promise<void>;
  release(): void;
}

export interface InteractableDescriptor {
  entityId: string;
  label: string;
  category: string;
  floorId: number;
  interactRadius: number;
  requiresLineOfSight: boolean;
  sockets: InteractionSocket[];
}
