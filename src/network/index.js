/**
 * @file src/network/index.js
 * Public ESM barrel for the modular V19 host-authoritative multiplayer stack (WP-05-08).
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

export { HostAuthoritativeSession } from './HostAuthoritativeSession.js';

export {
  createMultiplayerRuntime,
  MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
} from './createMultiplayerRuntime.js';
