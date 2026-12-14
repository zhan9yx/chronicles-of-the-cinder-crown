/**
 * @file scripts/network/peer-worker-entry.mjs
 * Isolated Node.js child-process peer worker spawned via child_process.fork (WP-05-08).
 * Each worker runs in its own OS process (distinct PID & isolated V8 heap) and communicates
 * all gameplay actions exclusively over the real TCP/WebSocket TransportLayer.
 */

import { createMultiplayerRuntime } from '../../src/network/index.js';

let runtime = null;
let preConnectSnapshot = null;

function sendReply(reqId, ok, payload = {}) {
  if (typeof process.send === 'function') {
    process.send({
      reqId,
      pid: process.pid,
      ok,
      ...payload,
    });
  }
}

async function waitForCondition(predicate, timeoutMs = 8000, pollMs = 25) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() <= deadline) {
    if (predicate()) return true;
    await new Promise((r) => setTimeout(r, pollMs));
  }
  return predicate();
}

process.on('message', async (msg) => {
  if (!msg || typeof msg !== 'object') return;
  const { reqId, action } = msg;

  try {
    if (action === 'init_runtime') {
      runtime = createMultiplayerRuntime({
        localPeerId: msg.peerId,
        localActorId: msg.actorId,
        displayName: msg.displayName,
        role: msg.role,
        endpointUrl: msg.endpointUrl,
        latencyMs: msg.latencyMs,
        jitterMs: msg.jitterMs ?? 8,
        packetLossRate: msg.packetLossRate,
        seed: msg.seed || `seed_${msg.peerId}`,
        interpolationDelayMs: 120,
      });

      // Capture strict pre-connection honesty invariants inside isolated worker heap
      preConnectSnapshot = {
        state: runtime.state,
        phase: runtime.phase,
        role: runtime.role,
        peersCount: runtime.session.getPeers().length,
      };

      runtime.replicator3D.bind({ id: `world_session_${msg.peerId}` });

      sendReply(reqId, true, {
        peerId: msg.peerId,
        actorId: msg.actorId,
        preConnectSnapshot,
      });
      return;
    }

    if (action === 'connect_and_join') {
      if (!runtime) throw new Error('Runtime not initialized');
      await runtime.transport.connect(msg.endpointUrl);
      await runtime.session.joinRoom(msg.roomId, {
        role: msg.role,
        hostPeerId: msg.hostPeerId || null,
        displayName: msg.displayName,
        actorId: msg.actorId,
        initialGoldGp: msg.initialGoldGp ?? 100,
        initialItems: msg.initialItems ?? [],
        initialPosition: msg.initialPosition || { x: 0, y: 0, z: 0 },
      });

      sendReply(reqId, true, {
        state: runtime.state,
        phase: runtime.phase,
        role: runtime.role,
        roomId: runtime.session.roomId,
        phaseHistory: [...runtime.transport.phaseHistory],
        stateHistory: [...runtime.transport.stateHistory],
        peers: runtime.session.getPeers(),
      });
      return;
    }

    if (action === 'wait_for_peer_count') {
      if (!runtime) throw new Error('Runtime not initialized');
      const expected = Number(msg.expectedConnectedPeers ?? 4);
      const reached = await waitForCondition(() => {
        const connected = runtime.session.getPeers().filter((p) => p.connected);
        return runtime.state === 'CONNECTED' && connected.length === expected;
      }, msg.timeoutMs ?? 8000);

      sendReply(reqId, reached, {
        state: runtime.state,
        peers: runtime.session.getPeers(),
      });
      return;
    }

    if (action === 'wait_for_state') {
      if (!runtime) throw new Error('Runtime not initialized');
      const targetStates = Array.isArray(msg.states) ? msg.states : [msg.state];
      const reached = await waitForCondition(
        () => targetStates.includes(runtime.state),
        msg.timeoutMs ?? 8000
      );
      sendReply(reqId, reached, {
        state: runtime.state,
        phase: runtime.phase,
      });
      return;
    }

    if (action === 'wait_for_min_revision') {
      if (!runtime) throw new Error('Runtime not initialized');
      const minRevision = Number(msg.minRevision || 0);
      const reached = await waitForCondition(
        () =>
          runtime.state === 'CONNECTED' &&
          runtime.session.serverRevision >= minRevision &&
          (!msg.expectedStateHash || runtime.session.computeAuthoritativeStateHash() === msg.expectedStateHash),
        msg.timeoutMs ?? 10000
      );
      sendReply(reqId, reached, {
        state: runtime.state,
        serverRevision: runtime.session.serverRevision,
        stateHash: runtime.session.computeAuthoritativeStateHash(),
      });
      return;
    }

    if (action === 'submit_command') {
      if (!runtime) throw new Error('Runtime not initialized');
      const result = await runtime.submitCommand(msg.commandType, msg.payload || {}, msg.options || {});
      sendReply(reqId, true, { result });
      return;
    }

    if (action === 'sample_replicator') {
      if (!runtime) throw new Error('Runtime not initialized');
      const interpolatedPeers = runtime.replicator3D.update(msg.dtSec ?? 1 / 60);
      const reconciledLocal = runtime.replicator3D.getReconciledLocalPose();
      sendReply(reqId, true, {
        remotePeerCount: runtime.replicator3D.getRemotePeerCount(),
        interpolatedPeers,
        reconciledLocal,
        replicatorTelemetry: { ...runtime.replicator3D.telemetry },
      });
      return;
    }

    if (action === 'get_state_report') {
      if (!runtime) throw new Error('Runtime not initialized');
      const summary = runtime.session.getAuthoritativeStateSummary();
      const stateHash = runtime.session.computeAuthoritativeStateHash();
      sendReply(reqId, true, {
        state: runtime.state,
        phase: runtime.phase,
        role: runtime.role,
        peers: runtime.session.getPeers(),
        metrics: runtime.getMetrics(),
        transportTelemetry: { ...runtime.transport.telemetry },
        phaseHistory: [...runtime.transport.phaseHistory],
        stateHistory: [...runtime.transport.stateHistory],
        serverRevision: runtime.session.serverRevision,
        stateHash,
        summary,
      });
      return;
    }

    if (action === 'dispose_and_exit') {
      if (runtime) {
        await runtime.dispose();
        runtime = null;
      }
      sendReply(reqId, true, { disposed: true });
      setTimeout(() => process.exit(0), 15);
      return;
    }

    sendReply(reqId, false, { error: `Unknown worker action: ${String(action)}` });
  } catch (err) {
    sendReply(reqId, false, {
      error: err instanceof Error ? err.message : String(err),
    });
  }
});
