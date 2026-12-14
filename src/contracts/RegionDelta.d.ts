/**
 * @file src/contracts/RegionDelta.d.ts
 * Partitioned deterministic region replication protocol replacing legacy
 * full-domain sync frames (Wave 8 A-P04, contractVersion = 1).
 *
 * Replication invariants:
 * - Clients deterministically generate base terrain from WorldDescriptor and
 *   subscribe ONLY to active, adjacent, and explicitly watched party regions.
 * - Host emits ordered RegionDeltaPatch operations per region; undiscovered
 *   secret encounters and private inventories of other peers are never leaked.
 * - Reconnecting clients receive either delta-log replay or a RegionCheckpoint
 *   plus trailing patches when their last acked revision predates log retention.
 */

import type { ActorId, PassportId, PeerId, WorldId } from './Passport.js';

export interface RegionKey {
  worldId: WorldId;
  domainId: number;
  floorId: number;
  regionId: string;
}

export type KnownRegionOperationKind =
  | 'npc.schedule.changed'
  | 'merchant.stock.changed'
  | 'crop.harvested'
  | 'plot.object.placed'
  | 'plot.object.removed'
  | 'encounter.revealed'
  | 'encounter.resolved'
  | 'boss.defeated'
  | 'quest.branch.resolved'
  | 'unique.reward.claimed'
  | 'settlement.prosperity.changed'
  | 'world.flag.set'
  | 'container.mutated';

export type RegionOperationKind = KnownRegionOperationKind | `custom.${string}`;

export interface RegionOperation {
  opId: string;
  kind: RegionOperationKind;
  entityId: string;
  actorId?: ActorId | null;
  passportId?: PassportId | null;
  revision: number;
  gameSeconds: number;
  payload: Record<string, unknown>;
  redactedForNonParticipants?: boolean;
}

/**
 * Ordered delta patch transitioning a single partitioned region from
 * fromRevision to toRevision with verifiable before/after hashes.
 */
export interface RegionDeltaPatch {
  worldId: WorldId;
  domainId: number;
  floorId: number;
  regionId: string;
  epoch: number;
  baseHash: string;
  fromRevision: number;
  toRevision: number;
  operations: RegionOperation[];
  resultHash: string;
  encodedBytes?: number;
}

export type RegionDelta = RegionDeltaPatch;

export interface RegionRevisionEntry {
  key: RegionKey;
  epoch: number;
  revision: number;
  stateHash: string;
  lastCheckpointRevision: number;
  updatedAtUtc: string;
}

export interface RegionRevisionIndex {
  schemaVersion: 1;
  worldId: WorldId;
  entries: Record<string, RegionRevisionEntry>;
}

export type RegionSubscriptionPriority = 'active' | 'adjacent' | 'party_watch';

export interface RegionSubscription {
  subscriptionId: string;
  peerId: PeerId;
  passportId?: PassportId;
  regionKey: RegionKey;
  priority: RegionSubscriptionPriority;
  lastAckedRevision: number;
  subscribedAtMs: number;
}

/**
 * Periodic compacted state checkpoint for a single region so cold joins and
 * long reconnects stay within bandwidth budgets without replaying full history.
 */
export interface RegionCheckpoint {
  checkpointId: string;
  regionKey: RegionKey;
  epoch: number;
  revision: number;
  stateHash: string;
  createdAtUtc: string;
  compressedBytes: number;
  snapshotData: Record<string, unknown>;
}

/**
 * Incremental authoritative replication frame replacing full-domain snapshots.
 */
export interface DeltaSyncFrame {
  readonly protocolVersion: 1;
  readonly frameSeq: number;
  readonly worldId: WorldId;
  readonly hostTimeSec: number;
  readonly worldClockSeconds: number;
  readonly regionPatches: RegionDeltaPatch[];
  readonly ackedCommandSeqByPeer: Record<string, number>;
  readonly omitsFullDomainBundle: true;
  readonly targetPeerId?: PeerId;
}

/**
 * Reconnection catch-up payload delivering either log-replay patches or
 * per-region checkpoints followed by trailing ordered patches.
 */
export interface ReconnectCatchupEnvelope {
  readonly protocolVersion: 1;
  readonly worldId: WorldId;
  readonly peerId: PeerId;
  readonly passportId: PassportId;
  readonly requestedFromRevisions: Record<string, number>;
  readonly mode: 'delta_log_replay' | 'checkpoint_plus_deltas';
  readonly checkpoints: RegionCheckpoint[];
  readonly trailingPatches: RegionDeltaPatch[];
  readonly currentWorldRevision: number;
  readonly serverTimestampMs: number;
}
