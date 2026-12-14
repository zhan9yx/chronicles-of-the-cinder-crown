/**
 * @file src/contracts/Multiplayer.d.ts
 * Host-authoritative multiplayer runtime, connection state machine, and peer
 * synchronization frame contracts.
 *
 * Ownership & honesty invariants:
 * - UI connection indicators MUST reflect real NetworkRuntime ConnectionState
 *   transitions and never hardcode fake connected peers.
 * - Host owns WorldClock, combat adjudication, inventory, quests, and economy.
 * - Clients submit sequenced commands and render interpolated peer snapshots.
 * - NetworkRuntime exposes distinct transport, session, and replicator3D members
 *   so callers never confuse the bundle with an inner session.
 */

import type { Quat, Vec3 } from './Spatial.js';
import type { DomainEvent } from './Events.js';
import type { CommandResult } from './Commands.js';
import type { PassportId } from './Passport.js';
import type { WorldDescriptor } from './WorldInstance.js';

export type ConnectionState =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'HANDSHAKING'
  | 'SYNCING'
  | 'CONNECTED'
  | 'RECONNECTING'
  | 'FAILED';

export type NetworkRole = 'offline' | 'host' | 'client';

/**
 * Negotiated wire and replication capabilities advertised during join handshake
 * (Wave 8 A-P04 / A-P05 additive extension, contractVersion = 1).
 */
export interface MultiplayerProtocolCapabilities {
  wireVersion: number;
  supportsRegionDeltaSync: boolean;
  supportsPassportTravel: boolean;
  supportsPlotCoopLeases: boolean;
  supportsVisualAssetFallback: boolean;
  supportedFeatureIds?: string[];
}

export interface PeerIdentity {
  peerId: string;
  displayName: string;
  actorId: string;
  role: Exclude<NetworkRole, 'offline'>;
  appearanceHash: string;
  equipmentRevision: number;
  connected: boolean;
  latencyMs: number | null;
  passportId?: PassportId;
}

export interface PeerActorSnapshot {
  peerId: string;
  actorId: string;
  position: Vec3;
  rotation: Quat;
  velocity: Vec3;
  floorId: number;
  domainId: number;
  animState: string;
  appearanceHash: string;
  equipmentRevision: number;
  hp?: number;
  maxHp?: number;
  passportId?: PassportId;
}

/**
 * Authoritative state frame broadcast from host to connected clients.
 */
export interface PeerSyncFrame {
  readonly frameSeq: number;
  readonly hostTimeSec: number;
  readonly worldClockSeconds: number;
  readonly stateHash: string;
  readonly peers: PeerActorSnapshot[];
  readonly ackedCommandSeqByPeer: Record<string, number>;
  readonly events: DomainEvent[];
  readonly worldDescriptor?: WorldDescriptor;
  readonly protocolCapabilities?: MultiplayerProtocolCapabilities;
}

export interface NetworkMetrics {
  state: ConnectionState;
  role: NetworkRole;
  roomId: string | null;
  connectedPeerCount: number;
  rttMs: number | null;
  packetLossRate: number | null;
  lastFrameSeq: number;
  lastStateHash: string | null;
  worldDescriptor?: WorldDescriptor | null;
  passportId?: PassportId | null;
  protocolCapabilities?: MultiplayerProtocolCapabilities;
}

export interface NetworkTransport {
  readonly state: ConnectionState;
  connect(endpointUrl?: string): Promise<void>;
  disconnect(reason?: string): Promise<void>;
  send(packet: unknown): void;
  onStateChange(listener: (next: ConnectionState, prev: ConnectionState) => void): () => void;
  dispose(): Promise<void>;
}

export interface MultiplayerSession {
  readonly roomId: string | null;
  readonly localPeerId: string | null;
  readonly role: NetworkRole;
  readonly passportId?: PassportId | null;
  readonly worldDescriptor?: WorldDescriptor | null;
  readonly protocolCapabilities?: MultiplayerProtocolCapabilities;
  joinRoom(roomId: string, options?: Record<string, unknown>): Promise<void>;
  leaveRoom(reason?: string): Promise<void>;
  getPeers(): readonly PeerIdentity[];
  submitCommand(
    type: string,
    payload: unknown,
    options?: { commandId?: string; expectedRevision?: number }
  ): Promise<CommandResult>;
  onSyncFrame(listener: (frame: Readonly<PeerSyncFrame>) => void): () => void;
  dispose(): Promise<void>;
}

export interface EntityReplicator3D {
  bind(worldSession: { id: string }): void;
  unbind(): void;
  applySyncFrame(frame: Readonly<PeerSyncFrame>): void;
  dispose(): void;
}

/**
 * Unified multiplayer runtime bundle owned by WorldSession.
 */
export interface NetworkRuntime {
  readonly state: ConnectionState;
  readonly role: NetworkRole;
  readonly transport: NetworkTransport;
  readonly session: MultiplayerSession;
  readonly replicator3D: EntityReplicator3D;
  connect(endpointUrl?: string): Promise<void>;
  disconnect(reason?: string): Promise<void>;
  submitCommand(
    type: string,
    payload: unknown,
    options?: { commandId?: string; expectedRevision?: number }
  ): Promise<CommandResult>;
  getMetrics(): NetworkMetrics;
  dispose(): Promise<void>;
}
