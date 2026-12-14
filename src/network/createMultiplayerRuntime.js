/**
 * @file src/network/createMultiplayerRuntime.js
 * Canonical NetworkRuntime factory (src/contracts/Multiplayer.d.ts, contractVersion = 1).
 *
 * Honesty & Ownership Invariants:
 * - Initial state is strictly 'DISCONNECTED' (phase 'disconnected'), role is 'offline',
 *   and session.getPeers() is strictly [] (0 fake peers, 0 premature connected=true).
 * - Exposes distinct transport, session, replicator3D, and hubPresenceChannel instances while
 *   wiring authoritative PeerSyncFrames and L0 Shared Hub presence into replicator3D automatically.
 * - Forwards externally injected host WorldSession domain services to HostAuthoritativeSession
 *   without ever disposing external host services on leaveRoom() or runtime.dispose() (P0-2).
 * - Production experimental gate: MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED defaults to false
 *   until explicitly opted in via config.
 */

import { CONTRACT_VERSION } from './WireProtocol.js';
import { TransportLayer } from './TransportLayer.js';
import { ClientReplicator3D } from './ClientReplicator3D.js';
import { SharedHubPresenceChannel } from './SharedHubPresenceChannel.js';
import { HostAuthoritativeSession } from './HostAuthoritativeSession.js';

export const MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED = false;

/**
 * Creates an honest, host-authoritative Dual-Realm NetworkRuntime bundle matching
 * src/contracts/Multiplayer.d.ts plus Wave 8 W8-B7-03 Shared L0 Hub Presence support.
 *
 * @param {object} [config]
 * @returns {import('../contracts/Multiplayer.js').NetworkRuntime & {
 *   phase: string,
 *   contractVersion: 1,
 *   hubPresenceChannel: SharedHubPresenceChannel,
 *   sharedHubPresence: SharedHubPresenceChannel
 * }}
 */
export function createMultiplayerRuntime(config = {}) {
  const localPeerId = String(
    config.localPeerId || `peer_${Math.random().toString(36).slice(2, 9)}`
  ).trim();
  const localActorId = String(config.localActorId || `actor_${localPeerId}`).trim();

  const transport =
    config.transport instanceof TransportLayer
      ? config.transport
      : new TransportLayer({
          ...config,
          localPeerId,
        });

  const replicator3D =
    config.replicator3D instanceof ClientReplicator3D
      ? config.replicator3D
      : new ClientReplicator3D({
          localPeerId,
          localActorId,
          interpolationDelayMs: config.interpolationDelayMs ?? 120,
          maxExtrapolationMs: config.maxExtrapolationMs ?? 200,
          sceneRoot: config.sceneRoot || null,
        });

  const hubPresenceChannel =
    config.hubPresenceChannel instanceof SharedHubPresenceChannel
      ? config.hubPresenceChannel
      : new SharedHubPresenceChannel({
          transport,
          localPeerId,
          localActorId,
          passport: config.passport || null,
          passportId: config.passportId || config.passport?.passportId || null,
          displayName: config.displayName || config.passport?.identity?.name || localPeerId,
          networkOnline: config.networkOnline !== false,
          replicator3D,
          initialPosition: config.initialPosition,
          initialYaw: config.initialYaw,
          wardrobeAppearance: config.wardrobeAppearance,
          activeTitleId: config.activeTitleId,
          activeTitleZh: config.activeTitleZh,
          activeMountId: config.activeMountId,
          onEvictFromOuterWorld: config.onEvictFromOuterWorld,
        });

  const session =
    config.session instanceof HostAuthoritativeSession
      ? config.session
      : new HostAuthoritativeSession({
          ...config,
          localPeerId,
          localActorId,
          transport,
          replicator3D,
          hubPresenceChannel,
        });

  session.attachReplicator3D(replicator3D);
  session.attachSharedHubPresenceChannel(hubPresenceChannel);
  const unsubSync = session.onSyncFrame((frame) => {
    replicator3D.applySyncFrame(frame);
  });

  let disposed = false;

  const runtime = {
    contractVersion: CONTRACT_VERSION,
    experimental: config.experimental !== false,

    get state() {
      return transport.state;
    },

    get phase() {
      return transport.phase;
    },

    get role() {
      return session.role;
    },

    transport,
    session,
    replicator3D,
    hubPresenceChannel,
    sharedHubPresence: hubPresenceChannel,

    async connect(endpointUrl) {
      await transport.connect(endpointUrl);
      hubPresenceChannel.notifyTransportConnected();
      if (config.autoJoinRoom && config.roomId) {
        await session.joinRoom(config.roomId, config);
      }
    },

    async disconnect(reason = 'runtime_disconnect') {
      if (session.roomId) {
        await session.leaveRoom(reason);
      }
      await transport.disconnect(reason);
    },

    async submitCommand(type, payload, options) {
      return session.submitCommand(type, payload, options);
    },

    getMetrics() {
      const peers = session.getPeers();
      let connectedPeerCount = 0;
      for (let i = 0; i < peers.length; i += 1) {
        if (peers[i].connected) connectedPeerCount += 1;
      }
      const activeZone =
        session.activeZonePolicy || hubPresenceChannel.activeZonePolicy || null;
      return {
        state: transport.state,
        role: session.role,
        roomId: session.roomId,
        connectedPeerCount,
        rttMs: transport.telemetry.rttMs,
        packetLossRate: transport.impairment.packetLossRate,
        lastFrameSeq: session.lastFrameSeq,
        lastStateHash: session.lastStateHash,
        worldDescriptor: session.worldDescriptor || null,
        passportId: session.passportId || null,
        protocolCapabilities: session.protocolCapabilities,
        realmScope: activeZone?.realmScope || null,
        publicShardKey: activeZone?.publicShardKey || hubPresenceChannel.activeShardKey || null,
        offlineFallbackMode: activeZone?.offlineFallbackMode || hubPresenceChannel.offlineFallbackMode,
      };
    },

    async dispose() {
      if (disposed) return;
      disposed = true;
      unsubSync();
      hubPresenceChannel.dispose();
      replicator3D.unbind();
      replicator3D.dispose();
      await session.dispose();
      await transport.dispose();
    },
  };

  return runtime;
}

export default createMultiplayerRuntime;
