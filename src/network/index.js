/**
 * @file src/network/index.js
 * Public ESM barrel for the modular V19 / Wave 8 Dual-Realm host-authoritative
 * multiplayer stack (WP-05-08, W8-B6-05, & W8-B7-03).
 */

export {
  CONTRACT_VERSION,
  WIRE_PROTOCOL_VERSION,
  MAX_PARTY_PEERS,
  WS_GUID_RFC6455,
  CONNECTION_STATES,
  CONNECTION_PHASES,
  RELIABILITY_CHANNELS,
  WIRE_MESSAGE_TYPES,
  DEFAULT_PROTOCOL_CAPABILITIES,
  roundDeterministic,
  normalizeCanonicalValue,
  canonicalStringify,
  computeFnv1a32Hex,
  sha256HexIsomorphic,
  computeCanonicalStateHash,
  createChallengeNonce,
  computeChallengeResponseProof,
  verifyChallengeResponseProof,
  createNetworkCommandEnvelope,
  validateNetworkCommandEnvelope,
  serializeWirePacket,
  deserializeWirePacket,
  encodeRfc6455Frame,
  Rfc6455FrameDecoder,
} from './WireProtocol.js';

export { TransportLayer } from './TransportLayer.js';

export {
  ClientReplicator3D,
  SnapshotRingBuffer,
  yawToQuat,
  quatToYaw,
  slerpQuatShortestArc,
} from './ClientReplicator3D.js';

export {
  RegionSubscriptionManager,
  normalizeRegionKey,
  formatRegionKey,
  parseRegionKey,
  resolveRegionKeyFromPosition,
  sanitizeRegionOperationPayload,
} from './RegionSubscriptionManager.js';

export {
  PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE,
  VALID_ECONOMY_TRUST_CIRCLES,
  VALID_PASSPORT_CARRY_MODES,
  VISUAL_FALLBACK_PLACEHOLDER_ASSET_ID,
  CANONICAL_ACTOR_COLLISION_CAPSULE,
  DEFAULT_PASSPORT_ADMISSION_POLICY,
  resolveNetworkZonePolicy,
  isNewcomerCompanionCarryMode,
  createDefaultWorldDescriptor,
  normalizePassportAdmissionPolicy,
  buildPassportJoinManifest,
  sanitizePassportJoinManifest,
  validateJoinIdentityDecoupling,
  computeSessionCombatProjection,
  evaluateWorldJoinHandshake,
  TravelReceiptLedger,
  applyTravelReceiptToPassportIdempotent,
} from './WorldJoinHandshake.js';

export {
  CANONICAL_SHARED_HUB_SHARD_KEYS,
  SharedHubPresenceChannel,
  resolveSharedHubShardKey,
  sanitizeExhibitProvenanceSummary,
} from './SharedHubPresenceChannel.js';

export { HostAuthoritativeSession } from './HostAuthoritativeSession.js';

export {
  createMultiplayerRuntime,
  MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
} from './createMultiplayerRuntime.js';
