/**
 * @file tests/turn23-relay-drop.test.js
 * WP-23AA (Turn 23 / A11) automated verification for scripts/network/probe-room-reconnect.mjs:
 *   - Real 127.0.0.1 loopback WebSocket forced TCP drop and reconnect recovery (1 and 2 drops,
 *     blocked 503 outage window and dropBlockMs=0 immediate reconnect)
 *   - In-flight reliable recovery vs unreliable/offline drop and post-recovery stale socket
 *     non-delivery (real closed TCP socket send + detached in-process callback isolation)
 *   - CLI --self-check, --loopback, --help, --json, and strict flag rejection
 *   - Timeout, missing socket/handshake evidence, invalid relay handle/endpoint, and cleanup
 *     failure rejection (all with finally listener/port release proven via ECONNREFUSED)
 *   - Simulated drop rejection (options, prototype spy, CLI flags, source check)
 *   - Credential non-leakage on success, error, and CLI outputs
 *   - Wrong-secret rejection baseline against local-relay-server.mjs (:128-144 raw destroy)
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import * as probeMod from '../scripts/network/probe-room-reconnect.mjs';
import { runRoomReconnectProbe } from '../scripts/network/probe-room-reconnect.mjs';
import { startLocalRelayServer } from '../scripts/network/local-relay-server.mjs';
import { TransportLayer } from '../src/network/TransportLayer.js';
import { Rfc6455FrameDecoder, deserializeWirePacket } from '../src/network/WireProtocol.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const PROBE_PATH = path.join(REPO_ROOT, 'scripts/network/probe-room-reconnect.mjs');
const FORBIDDEN_KEY_RE =
  /token|secret|proof|nonce|password|passwd|cookie|authorization|credential|apikey|api_key|privatekey|private_key|claimkey|claim_key|passport/i;

function runCli(args, timeoutMs = 20000) {
  return spawnSync(process.execPath, [PROBE_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: timeoutMs,
  });
}

function assertPortRefused(port) {
  assert.equal(typeof port, 'number');
  assert.ok(Number.isSafeInteger(port) && port >= 1 && port <= 65535, `Expected valid port, got ${String(port)}`);
  return new Promise((resolve, reject) => {
    const sock = net.createConnection({ host: '127.0.0.1', port });
    const timer = setTimeout(() => {
      sock.destroy();
      reject(new Error(`Timed out waiting for ECONNREFUSED on 127.0.0.1:${port}`));
    }, 1500);
    sock.once('connect', () => {
      clearTimeout(timer);
      sock.destroy();
      reject(new Error(`Port 127.0.0.1:${port} is still accepting TCP connections after probe cleanup`));
    });
    sock.once('error', (err) => {
      clearTimeout(timer);
      sock.destroy();
      if (err && (err.code === 'ECONNREFUSED' || err.code === 'EHOSTUNREACH')) {
        resolve();
        return;
      }
      reject(err);
    });
  });
}

function collectAllKeys(value, out = [], seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') return out;
  if (seen.has(value)) return out;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collectAllKeys(value[i], out, seen);
    }
    return out;
  }
  for (const key of Object.keys(value)) {
    out.push(key);
    collectAllKeys(value[key], out, seen);
  }
  return out;
}

function assertNoForbiddenKeys(obj, label) {
  const keys = collectAllKeys(obj);
  const bad = keys.filter((k) => FORBIDDEN_KEY_RE.test(k));
  assert.deepEqual(bad, [], `${label} contained forbidden output keys: ${bad.join(', ')}`);
}

test('T23AA-1: Export surface is strictly runRoomReconnectProbe and source has zero hygiene violations or simulated drop calls', () => {
  assert.deepEqual(Object.keys(probeMod), ['runRoomReconnectProbe']);
  assert.equal(typeof runRoomReconnectProbe, 'function');

  const src = fs.readFileSync(PROBE_PATH, 'utf8');
  assert.equal(src.includes(' \u00b7 '), false, 'Source must not contain spaced middle dot');
  assert.equal(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}])/u.test(src), false, 'Source must not contain emoji');
  assert.equal(/\bfrom\s+['"]three['"]/.test(src), false, 'Probe must remain zero-dependency (no three import)');

  // Verify simulateUnderlyingSocketDrop is only referenced inside trap definition, error message, or self-check trap test
  const lines = src.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.includes('simulateUnderlyingSocketDrop')) continue;
    const isAllowed =
      line.includes("getOwnPropertyDescriptor(transport, 'simulateUnderlyingSocketDrop')") ||
      line.includes("defineProperty(transport, 'simulateUnderlyingSocketDrop'") ||
      line.includes('delete transport.simulateUnderlyingSocketDrop') ||
      line.includes('simulateUnderlyingSocketDrop() is forbidden') ||
      line.includes('trapTransport.simulateUnderlyingSocketDrop()') ||
      line.trim().startsWith('//');
    assert.equal(isAllowed, true, `Unexpected simulateUnderlyingSocketDrop usage at line ${i + 1}: ${line.trim()}`);
  }
});

test('T23AA-2: Real 2-drop loopback probe recovers in-flight reliable frames, drops stale socket traffic, and releases TCP port', async () => {
  const report = await runRoomReconnectProbe({
    drops: 2,
    dropBlockMs: 90,
    timeoutMs: 6000,
    reconnectBaseDelayMs: 30,
    reconnectMaxDelayMs: 80,
  });

  assert.equal(report.ok, true, `Expected ok=true, got ${JSON.stringify(report)}`);
  assert.equal(Object.isFrozen(report), true);
  assert.equal(Object.isFrozen(report.socketEvidence), true);
  assert.equal(Object.isFrozen(report.cleanup), true);
  assert.equal(report.schemaVersion, 1);
  assert.equal(report.mode, 'loopback');
  assert.equal(report.evidenceClass, 'loopback_tcp_websocket');
  assert.equal(report.physicalNetworkVerified, false);

  assert.equal(report.generations.host.initial, 1);
  assert.equal(report.generations.host.final, 1);
  assert.equal(report.generations.guest.initial, 1);
  assert.equal(report.generations.guest.reconnectCount, 2);
  assert.equal(report.generations.guest.reconnectEvents.length, 2);
  const g1 = report.generations.guest.reconnectEvents[0].generation;
  const g2 = report.generations.guest.reconnectEvents[1].generation;
  assert.ok(g1 >= 2, `Expected first reconnect generation >= 2, got ${g1}`);
  assert.ok(g2 > g1, `Expected second reconnect generation > ${g1}, got ${g2}`);
  assert.equal(report.generations.guest.final, g2);

  for (const evt of report.generations.guest.reconnectEvents) {
    assert.deepEqual(evt.eventKeys, ['generation', 'peerId', 'transportReady']);
    assert.equal(evt.omittedSessionField, true);
    assert.equal(evt.transportReady, true);
    assert.equal(evt.peerId, 'peer_guest');
  }

  assert.equal(report.handshakes.initialChallengeCount, 2);
  assert.equal(report.handshakes.finalChallengeCount, 4);
  assert.equal(report.handshakes.hostInitialState, 'HANDSHAKING');
  assert.equal(report.handshakes.guestInitialState, 'HANDSHAKING');
  assert.deepEqual(report.handshakes.guestInitialPhaseHistory, [
    'disconnected',
    'signaling',
    'connecting',
    'handshaking',
  ]);
  assert.equal(report.handshakes.gracefulDisconnectVerified, true);
  assert.equal(report.handshakes.rounds.length, 2);
  for (const hr of report.handshakes.rounds) {
    assert.equal(hr.relaySessionRotated, true);
    assert.equal(hr.stayedReconnectingUntilPromote, true);
    assert.equal(hr.resumeExchanged, true);
  }

  assert.equal(report.frames.preDropPingDelivered, 1);
  assert.equal(report.frames.preDropPongDelivered, 1);
  assert.equal(report.frames.host.simulatedOutboundDrops, 0);
  assert.equal(report.frames.host.simulatedInboundDrops, 0);
  assert.equal(report.frames.guest.simulatedOutboundDrops, 0);
  assert.equal(report.frames.guest.simulatedInboundDrops, 0);
  assert.ok(report.frames.guest.retransmitted >= 2);
  assert.ok(report.frames.host.retransmitted >= 2);

  assert.equal(report.frames.rounds.length, 2);
  for (const fr of report.frames.rounds) {
    assert.equal(fr.inflightFastDelivered, 0);
    assert.equal(fr.inflightReliableDelivered, 1);
    assert.equal(fr.hostMidDropReliableDelivered, 1);
    assert.equal(fr.offlineSendReturn, 0);
    assert.equal(fr.offlineDelivered, 0);
    assert.equal(fr.resumeReqDelivered, 1);
    assert.equal(fr.resumeAckDelivered, 1);
    assert.equal(fr.staleOutboundDelivered, 0);
    assert.equal(fr.staleInboundDelivered, 0);
    assert.equal(fr.postRecoveryPingDelivered, 1);
    assert.equal(fr.postRecoveryPongDelivered, 1);
    assert.ok(fr.leaveNoticeCount >= 1);
    assert.equal(fr.leaveNoticePreservedSession, true);
  }

  const se = report.socketEvidence;
  assert.equal(se.relayHost, '127.0.0.1');
  assert.equal(se.relayForcedDropsExecuted, 2);
  assert.equal(se.relayChallengeSuccessCount, 4);
  assert.ok(se.relayTotalFramesRouted > 0);
  assert.equal(se.httpHealthVerified, true);
  assert.equal(se.websocketRuntime, 'node_http_rfc6455');
  assert.equal(se.dropMethod, 'relay_forceDisconnectPeer_tcp_destroy');
  assert.equal(se.simulatedDropAttempted, false);
  assert.equal(se.hostSocketsOpened, 1);
  assert.equal(se.guestSocketsOpened, 3);
  assert.ok(se.guestHttpRejectStatuses.length >= 2, 'Expected HTTP 503 rejections during blocked drop windows');
  assert.ok(se.guestHttpRejectStatuses.every((code) => code === 503));
  assert.equal(se.guestDistinctOpenedSocketIds.length, 3);
  assert.equal(new Set(se.guestDistinctOpenedSocketIds).size, 3);
  assert.ok(se.guestSocketsClosed >= 2);
  assert.equal(se.staleChecks.length, 2);
  for (const sc of se.staleChecks) {
    assert.ok(sc.newSocketId > sc.oldSocketId);
    assert.equal(sc.oldSocketRemoteAddress, '127.0.0.1');
    assert.equal(sc.oldSocketRemotePort, se.relayPort);
    assert.ok(Number.isSafeInteger(sc.oldSocketLocalPort) && sc.oldSocketLocalPort > 0);
    assert.ok(Number.isSafeInteger(sc.newSocketLocalPort) && sc.newSocketLocalPort > 0);
    assert.ok(sc.oldSocketBytesRead > 0);
    assert.ok(sc.oldSocketBytesWritten > 0);
    assert.equal(sc.oldSocketRawDestroyed, true);
    assert.equal(sc.oldSocketClosed, true);
    assert.equal(sc.oldSocketCloseCode, 1006);
    assert.equal(sc.oldSocketWasClean, false);
    assert.equal(sc.oldSocketReadyStateAfterDrop, 3);
    assert.equal(sc.listenersDetached, true);
    assert.equal(sc.oldSocketSendAttempted, true);
    assert.equal(sc.oldSocketSendAccepted, false);
    assert.equal(sc.oldSocketSendRoutedFramesDelta, 0);
    assert.equal(sc.inProcessStaleCallbackCheck.lateMessageIgnored, true);
    assert.equal(sc.inProcessStaleCallbackCheck.lateCloseIgnored, true);
  }

  assert.deepEqual(report.cleanup, {
    guestDisposed: true,
    hostDisposed: true,
    relayClosed: true,
    openSocketsRemaining: 0,
    cleanupErrors: [],
  });

  assertNoForbiddenKeys(report, '2-drop loopback report');
  await assertPortRefused(se.relayPort);
});

test('T23AA-3: Immediate reconnect (dropBlockMs=0) and custom peer IDs succeed and release port', async () => {
  const report = await runRoomReconnectProbe({
    drops: 1,
    dropBlockMs: 0,
    timeoutMs: 5000,
    reconnectBaseDelayMs: 25,
    reconnectMaxDelayMs: 60,
    hostPeerId: 'host_alpha_1',
    guestPeerId: 'guest_beta_2',
  });

  assert.equal(report.ok, true, `Expected ok=true, got ${JSON.stringify(report)}`);
  assert.equal(report.config.hostPeerId, 'host_alpha_1');
  assert.equal(report.config.guestPeerId, 'guest_beta_2');
  assert.equal(report.generations.guest.final, 2);
  assert.equal(report.socketEvidence.guestSocketsOpened, 2);
  assert.equal(report.socketEvidence.relayForcedDropsExecuted, 1);
  assert.equal(report.cleanup.relayClosed, true);
  await assertPortRefused(report.socketEvidence.relayPort);
});

test('T23AA-4: CLI --self-check, --loopback (text and json), and --help exit 0 without hanging', async () => {
  const helpRes = runCli(['--help']);
  assert.equal(helpRes.status, 0);
  assert.equal(helpRes.signal, null);
  assert.ok(helpRes.stdout.includes('Usage:'));

  const selfRes = runCli(['--self-check', '--json']);
  assert.equal(selfRes.status, 0, `stderr=${selfRes.stderr} stdout=${selfRes.stdout}`);
  assert.equal(selfRes.signal, null);
  const selfJson = JSON.parse(selfRes.stdout);
  assert.equal(selfJson.ok, true);
  assert.equal(selfJson.mode, 'self-check');
  assert.equal(selfJson.passed, 8);
  assert.equal(selfJson.total, 8);
  assertNoForbiddenKeys(selfJson, 'self-check JSON');
  await assertPortRefused(selfJson.loopbackSummary.socketEvidence.relayPort);

  const loopJsonRes = runCli(['--loopback', '--drops', '1', '--json']);
  assert.equal(loopJsonRes.status, 0, `stderr=${loopJsonRes.stderr} stdout=${loopJsonRes.stdout}`);
  assert.equal(loopJsonRes.signal, null);
  const loopJson = JSON.parse(loopJsonRes.stdout);
  assert.equal(loopJson.ok, true);
  assert.equal(loopJson.mode, 'loopback');
  assert.equal(loopJson.socketEvidence.relayForcedDropsExecuted, 1);
  assert.equal(loopJson.cleanup.relayClosed, true);
  assertNoForbiddenKeys(loopJson, 'loopback CLI JSON');
  await assertPortRefused(loopJson.socketEvidence.relayPort);

  const loopTextRes = runCli(['--loopback', '--drops', '1']);
  assert.equal(loopTextRes.status, 0, `stderr=${loopTextRes.stderr} stdout=${loopTextRes.stdout}`);
  assert.ok(loopTextRes.stdout.includes('loopback PASS'));
  assert.ok(loopTextRes.stdout.includes('generations'));
  assert.ok(loopTextRes.stdout.includes('handshakes'));
  assert.ok(loopTextRes.stdout.includes('frames'));
  assert.ok(loopTextRes.stdout.includes('relayClosed=true'));
});

test('T23AA-5: Simulated drop paths are strictly rejected and prototype simulateUnderlyingSocketDrop is never called', async () => {
  const origProtoDrop = TransportLayer.prototype.simulateUnderlyingSocketDrop;
  let protoDropCalls = 0;
  TransportLayer.prototype.simulateUnderlyingSocketDrop = function spiedDrop(...args) {
    protoDropCalls += 1;
    return origProtoDrop.apply(this, args);
  };
  try {
    const live = await runRoomReconnectProbe({ drops: 1, dropBlockMs: 40, timeoutMs: 5000 });
    assert.equal(live.ok, true);
    assert.equal(protoDropCalls, 0);
  } finally {
    TransportLayer.prototype.simulateUnderlyingSocketDrop = origProtoDrop;
  }

  let relayStarted = 0;
  const countingRelay = async (opts) => {
    relayStarted += 1;
    return startLocalRelayServer(opts);
  };

  for (const badOpts of [
    { simulateDrop: true, startRelay: countingRelay },
    { simulateDrop: false, startRelay: countingRelay },
    { dropMode: 'simulated', startRelay: countingRelay },
    { dropMode: 'client', startRelay: countingRelay },
    { dropMode: '', startRelay: countingRelay },
  ]) {
    const res = await runRoomReconnectProbe(badOpts);
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'simulated_drop_forbidden');
  }
  assert.equal(relayStarted, 0, 'Relay must not start when simulated drop option is passed');

  for (const badArgs of [['--loopback', '--simulate-drop'], ['--loopback', '--drop-mode', 'simulated']]) {
    const cli = runCli(badArgs);
    assert.equal(cli.status, 1, `Expected exit 1 for ${badArgs.join(' ')}`);
  }
});

test('T23AA-6: Missing socket or handshake evidence, bad relay handles, and cleanup errors fail cleanly with finally teardown', async () => {
  // 6a. forceDisconnectPeer returns false
  {
    let closed = false;
    const res = await runRoomReconnectProbe({
      drops: 1,
      timeoutMs: 4000,
      startRelay: async (opts) => {
        const inner = await startLocalRelayServer(opts);
        return {
          ...inner,
          forceDisconnectPeer: () => false,
          close: async () => {
            closed = true;
            return inner.close();
          },
        };
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'forced_drop_failed');
    assert.equal(closed, true);
    assert.equal(res.cleanup.relayClosed, true);
    assert.equal(res.cleanup.guestDisposed, true);
    assert.equal(res.cleanup.hostDisposed, true);
    await assertPortRefused(res.relayPort);
  }

  // 6b. forcedDropsExecuted frozen at 0 even though socket drops
  {
    let closed = false;
    const res = await runRoomReconnectProbe({
      drops: 1,
      timeoutMs: 4000,
      startRelay: async (opts) => {
        const inner = await startLocalRelayServer(opts);
        return {
          ...inner,
          getStats: () => ({ ...inner.getStats(), forcedDropsExecuted: 0 }),
          close: async () => {
            closed = true;
            return inner.close();
          },
        };
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_socket_evidence');
    assert.equal(closed, true);
    assert.equal(res.cleanup.relayClosed, true);
    await assertPortRefused(res.relayPort);
  }

  // 6c. No-op forceDisconnectPeer with forged forcedDropsExecuted counter -> times out waiting for real socket close
  {
    let closed = false;
    let fakeDrops = 0;
    const res = await runRoomReconnectProbe({
      drops: 1,
      timeoutMs: 320,
      dropBlockMs: 20,
      startRelay: async (opts) => {
        const inner = await startLocalRelayServer(opts);
        return {
          ...inner,
          forceDisconnectPeer: () => {
            fakeDrops += 1;
            return true;
          },
          getStats: () => ({ ...inner.getStats(), forcedDropsExecuted: fakeDrops }),
          close: async () => {
            closed = true;
            return inner.close();
          },
        };
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'probe_timeout');
    assert.equal(closed, true);
    assert.equal(res.cleanup.relayClosed, true);
    await assertPortRefused(res.relayPort);
  }

  // 6d. challengeSuccessCount fails to increment on reconnect
  {
    let closed = false;
    const res = await runRoomReconnectProbe({
      drops: 1,
      dropBlockMs: 30,
      timeoutMs: 4000,
      startRelay: async (opts) => {
        const inner = await startLocalRelayServer(opts);
        return {
          ...inner,
          getStats: () => {
            const st = inner.getStats();
            return { ...st, challengeSuccessCount: Math.min(2, st.challengeSuccessCount) };
          },
          close: async () => {
            closed = true;
            return inner.close();
          },
        };
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_handshake_evidence');
    assert.equal(closed, true);
    assert.equal(res.cleanup.relayClosed, true);
    await assertPortRefused(res.relayPort);
  }

  // 6e. Invalid relay endpoints (non-loopback, port 0, userinfo) and missing method still call close()
  for (const override of [
    { host: 'example.com', endpointUrl: 'ws://example.com:8080/v19/coop', port: 8080, expected: 'invalid_relay_endpoint' },
    { host: '127.0.0.1', endpointUrl: 'ws://127.0.0.1:0/v19/coop', port: 0, expected: 'invalid_relay_endpoint' },
    { host: '127.0.0.1', endpointUrl: 'ws://user:pass@127.0.0.1:4444/v19/coop', port: 4444, expected: 'invalid_relay_endpoint' },
    { forceDisconnectPeer: null, expected: 'invalid_relay_handle' },
  ]) {
    let closed = false;
    const res = await runRoomReconnectProbe({
      startRelay: async () => ({
        host: '127.0.0.1',
        port: 4444,
        endpointUrl: 'ws://127.0.0.1:4444/v19/coop',
        getConnectedPeerIds: () => [],
        getStats: () => ({ port: 4444, connectedPeers: [], totalFramesRouted: 0, challengeSuccessCount: 0, forcedDropsExecuted: 0 }),
        forceDisconnectPeer: () => false,
        setBlockPeer: () => {},
        ...override,
        close: async () => {
          closed = true;
        },
      }),
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, override.expected);
    assert.equal(closed, true);
    assert.equal(res.cleanup.relayClosed, true);
  }

  // 6f. startRelay rejects with EPERM
  {
    const res = await runRoomReconnectProbe({
      startRelay: async () => {
        const err = new Error('listen EPERM');
        err.code = 'EPERM';
        throw err;
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'relay_listen_failed');
    assert.ok(res.detail.includes('EPERM'));
  }

  // 6g. relay.close() throws during a failing probe -> preserves original reason AND records cleanupErrors
  {
    const res = await runRoomReconnectProbe({
      drops: 1,
      timeoutMs: 4000,
      startRelay: async (opts) => {
        const inner = await startLocalRelayServer(opts);
        return {
          ...inner,
          forceDisconnectPeer: () => false,
          close: async () => {
            await inner.close();
            throw new Error('close_boom');
          },
        };
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'forced_drop_failed');
    assert.equal(res.cleanup.relayClosed, false);
    assert.ok(res.cleanup.cleanupErrors.includes('relay_close_failed'));
    await assertPortRefused(res.relayPort);
  }

  // 6h. relay.close() throws during an otherwise-passing probe -> fails with cleanup_failed
  {
    const res = await runRoomReconnectProbe({
      drops: 1,
      dropBlockMs: 25,
      timeoutMs: 5000,
      startRelay: async (opts) => {
        const inner = await startLocalRelayServer(opts);
        return {
          ...inner,
          close: async () => {
            await inner.close();
            throw new Error('close_boom_after_pass');
          },
        };
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'cleanup_failed');
    assert.ok(res.cleanup.cleanupErrors.includes('relay_close_failed'));
    await assertPortRefused(res.relayPort);
  }

  // 6i. Works identically without globalThis.WebSocket (no reliance on undici global pool)
  {
    const origWs = globalThis.WebSocket;
    globalThis.WebSocket = undefined;
    try {
      const res = await runRoomReconnectProbe({ drops: 1, dropBlockMs: 25, timeoutMs: 4000 });
      assert.equal(res.ok, true);
      assert.equal(res.cleanup.relayClosed, true);
      await assertPortRefused(res.socketEvidence.relayPort);
    } finally {
      globalThis.WebSocket = origWs;
    }
  }
});

test('T23AA-7: Timeouts exit non-zero in both programmatic and CLI modes and release listeners', async () => {
  // 7a. Hanging startRelay hits deadline promptly
  let releaseHang;
  const hangStart = Date.now();
  const hangRes = await runRoomReconnectProbe({
    timeoutMs: 200,
    startRelay: () =>
      new Promise((resolve) => {
        releaseHang = () => resolve(null);
      }),
  });
  releaseHang();
  assert.equal(hangRes.ok, false);
  assert.equal(hangRes.reason, 'probe_timeout');
  assert.ok(Date.now() - hangStart < 1500);

  // 7b. Blocked peer never unblocked hits timeout and closes relay
  let closed = false;
  const blockRes = await runRoomReconnectProbe({
    drops: 1,
    dropBlockMs: 20,
    timeoutMs: 300,
    reconnectBaseDelayMs: 25,
    reconnectMaxDelayMs: 50,
    startRelay: async (opts) => {
      const inner = await startLocalRelayServer(opts);
      return {
        ...inner,
        setBlockPeer: (peerId, blocked) => {
          if (blocked) inner.setBlockPeer(peerId, true);
        },
        close: async () => {
          closed = true;
          return inner.close();
        },
      };
    },
  });
  assert.equal(blockRes.ok, false);
  assert.equal(blockRes.reason, 'probe_timeout');
  assert.equal(closed, true);
  assert.equal(blockRes.cleanup.relayClosed, true);
  assert.equal(blockRes.cleanup.openSocketsRemaining, 0);
  await assertPortRefused(blockRes.relayPort);

  // 7c. CLI timeout via drop-block-ms > timeout-ms exits 1 and releases relay port
  const cliTimeout = runCli(['--loopback', '--drops', '1', '--drop-block-ms', '1500', '--timeout-ms', '220', '--json']);
  assert.equal(cliTimeout.status, 1, `Expected exit 1 on CLI timeout, got ${cliTimeout.status}`);
  assert.equal(cliTimeout.signal, null);
  const parsed = JSON.parse(cliTimeout.stdout);
  assert.equal(parsed.ok, false);
  assert.equal(parsed.reason, 'probe_timeout');
  assert.equal(parsed.cleanup.relayClosed, true);
  if (typeof parsed.relayPort === 'number') {
    await assertPortRefused(parsed.relayPort);
  }
});

test('T23AA-8: Room secret, nonces, proofs, and session tokens never appear in success or error output', async () => {
  const sentinelSecret = 'sentinel_room_value_9f8e7d6c5b4a';
  const capturedSecrets = new Set([sentinelSecret]);
  const origEmit = http.Server.prototype.emit;

  const inspectFrames = (decoder, chunk) => {
    try {
      const frames = decoder.pushChunk(chunk);
      for (const frame of frames) {
        if (frame.opcode !== 0x1 && frame.opcode !== 0x2) continue;
        const parsed = deserializeWirePacket(frame.text !== null ? frame.text : frame.payload);
        if (parsed?.ok && parsed.packet) {
          if (typeof parsed.packet.nonce === 'string') capturedSecrets.add(parsed.packet.nonce);
          if (typeof parsed.packet.proof === 'string') capturedSecrets.add(parsed.packet.proof);
          if (typeof parsed.packet.sessionToken === 'string') capturedSecrets.add(parsed.packet.sessionToken);
        }
      }
    } catch (_err) {
      // Ignore partial/non-frame chunks
    }
  };

  http.Server.prototype.emit = function spyUpgrade(eventName, ...args) {
    if (eventName === 'upgrade') {
      const socket = args[1];
      const inDecoder = new Rfc6455FrameDecoder();
      const outDecoder = new Rfc6455FrameDecoder();
      let sawHeaderEnd = false;
      const origWrite = socket.write.bind(socket);
      socket.write = (chunk, ...rest) => {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        if (!sawHeaderEnd) {
          const marker = buf.indexOf('\r\n\r\n');
          if (marker >= 0) {
            sawHeaderEnd = true;
            const tail = buf.subarray(marker + 4);
            if (tail.length > 0) inspectFrames(outDecoder, tail);
          }
        } else {
          inspectFrames(outDecoder, buf);
        }
        return origWrite(chunk, ...rest);
      };
      socket.on('data', (chunk) => inspectFrames(inDecoder, chunk));
    }
    return origEmit.call(this, eventName, ...args);
  };

  let okReport;
  try {
    okReport = await runRoomReconnectProbe({
      drops: 1,
      dropBlockMs: 40,
      timeoutMs: 5000,
      roomSecret: sentinelSecret,
    });
  } finally {
    http.Server.prototype.emit = origEmit;
  }

  assert.equal(okReport.ok, true);
  assert.ok(capturedSecrets.size >= 10, `Expected >= 10 tracked wire credentials, captured ${capturedSecrets.size}`);
  assert.equal(okReport.redaction.forbiddenKeyCheckPassed, true);
  assert.equal(okReport.redaction.forbiddenValueCheckPassed, true);
  assert.ok(okReport.redaction.trackedValueCount >= capturedSecrets.size);

  const serializedOk = JSON.stringify(okReport);
  for (const val of capturedSecrets) {
    assert.equal(serializedOk.includes(val), false, `Output leaked a captured credential value of length ${val.length}`);
  }
  assertNoForbiddenKeys(okReport, 'credential-checked report');

  // Error path redacts roomSecret if an injected relay error message embeds it
  const errReport = await runRoomReconnectProbe({
    drops: 1,
    timeoutMs: 4000,
    roomSecret: sentinelSecret,
    startRelay: async (opts) => {
      const inner = await startLocalRelayServer(opts);
      return {
        ...inner,
        forceDisconnectPeer: () => {
          throw new Error(`injected failure containing ${sentinelSecret} and Bearer abcdefgh123456`);
        },
      };
    },
  });
  assert.equal(errReport.ok, false);
  const serializedErr = JSON.stringify(errReport);
  assert.equal(serializedErr.includes(sentinelSecret), false, 'Error report leaked roomSecret');
  assert.equal(serializedErr.includes('abcdefgh123456'), false, 'Error report leaked Bearer value');
  assert.ok(errReport.detail.includes('[REDACTED]'));
  assertNoForbiddenKeys(errReport, 'error report');
  await assertPortRefused(errReport.relayPort);
});

test('T23AA-9: Invalid programmatic options and invalid CLI flags are rejected without invoking getters or starting relays', async () => {
  let relayStarts = 0;
  const guardRelay = async (opts) => {
    relayStarts += 1;
    return startLocalRelayServer(opts);
  };

  let getterCalls = 0;
  const withGetter = Object.defineProperty({}, 'drops', {
    enumerable: true,
    get() {
      getterCalls += 1;
      return 1;
    },
  });
  const withNonEnum = Object.defineProperty({}, 'drops', {
    enumerable: false,
    value: 1,
  });
  const symKey = Symbol('extra');
  const withSym = { [symKey]: 1 };
  const withProto = JSON.parse('{"__proto__":{"polluted":true}}');

  const invalidCases = [
    null,
    [],
    new Date(),
    'bad',
    42,
    withGetter,
    withNonEnum,
    withSym,
    withProto,
    { unknownKey: 1, startRelay: guardRelay },
    { hostPeerId: 'dup_peer', guestPeerId: 'dup_peer', startRelay: guardRelay },
    { hostPeerId: '1starts_with_digit', startRelay: guardRelay },
    { hostPeerId: 'has space', startRelay: guardRelay },
    { guestPeerId: '', startRelay: guardRelay },
    { guestPeerId: `a${'b'.repeat(64)}`, startRelay: guardRelay },
    { drops: 0, startRelay: guardRelay },
    { drops: 11, startRelay: guardRelay },
    { drops: 1.5, startRelay: guardRelay },
    { drops: '1', startRelay: guardRelay },
    { timeoutMs: 149, startRelay: guardRelay },
    { timeoutMs: 60001, startRelay: guardRelay },
    { dropBlockMs: -1, startRelay: guardRelay },
    { dropBlockMs: 1501, startRelay: guardRelay },
    { reconnectBaseDelayMs: 19, startRelay: guardRelay },
    { reconnectMaxDelayMs: 39, startRelay: guardRelay },
    { reconnectBaseDelayMs: 200, reconnectMaxDelayMs: 100, startRelay: guardRelay },
    { maxReconnectAttempts: 0, startRelay: guardRelay },
    { connectTimeoutMs: 249, startRelay: guardRelay },
    { roomSecret: 'short', startRelay: guardRelay },
    { roomSecret: 12345678, startRelay: guardRelay },
    { startRelay: 'not_a_fn' },
  ];

  for (const input of invalidCases) {
    const res = await runRoomReconnectProbe(input);
    assert.equal(res.ok, false, 'Expected rejection for invalid options');
  }
  assert.equal(getterCalls, 0, 'Accessor getter must never be invoked');
  assert.equal(relayStarts, 0, 'Relay must never start for invalid options');

  const badCliInvocations = [
    [],
    ['--json'],
    ['--self-check', '--loopback'],
    ['--self-check', '--loopback', '--json'],
    ['--self-check', '--drops', '1'],
    ['--self-check', '--drops', '1', '--json'],
    ['--loopback', '--unknown-flag'],
    ['--loopback', 'positional_arg'],
    ['--loopback', '--drops', '0'],
    ['--loopback', '--drops', 'abc'],
    ['--loopback', '--drops', '1.5'],
    ['--loopback', '--drops', '-1'],
    ['--loopback', '--timeout-ms', '50'],
    ['--loopback', '--host-peer', 'dup_p', '--guest-peer', 'dup_p'],
    ['--loopback', '--reconnect-base-ms', '200', '--reconnect-max-ms', '100'],
    ['--loopback', '--room-secret', 'abcdefgh1234'],
  ];

  for (const args of badCliInvocations) {
    const cli = runCli(args);
    assert.equal(cli.status, 1, `Expected exit 1 for CLI args: ${args.join(' ')}, got ${cli.status}`);
  }
});

test('T23AA-10: Wrong-secret rejection baseline against local-relay-server.mjs (:128-144 destroys without RFC-6455 close code)', async () => {
  const relay = await startLocalRelayServer({
    host: '127.0.0.1',
    port: 0,
    roomSecret: 'relay_expected_secret_aa10',
  });
  const intruder = new TransportLayer({
    localPeerId: 'intruder_aa10',
    roomSecret: 'relay_wrong_secret_aa10',
    autoReconnect: true,
    reconnectBaseDelayMs: 25,
    connectTimeoutMs: 1200,
  });
  const transitions = [];
  intruder.onStateChange((next, _prev, meta) => {
    transitions.push({ next, reason: meta?.reason });
  });

  try {
    await assert.rejects(
      intruder.connect(relay.endpointUrl),
      (err) => err && err.code === 'SOCKET_CLOSED_DURING_HANDSHAKE'
    );
    assert.equal(intruder.state, 'FAILED');
    assert.equal(intruder.sessionToken, null);
    assert.equal(transitions[transitions.length - 1].reason, 'connect_failed');
    assert.deepEqual(relay.getConnectedPeerIds(), []);
    assert.equal(relay.getStats().challengeSuccessCount, 0);
  } finally {
    await intruder.dispose();
    await relay.close();
  }
  await assertPortRefused(relay.port);
});
