/**
 * @file tests/turn23-transport-generation.test.js
 * WP-23K automated verification suite for TransportLayer private connection generation,
 * single in-flight socket & retry timer enforcement, four distinct termination paths
 * (manual_disconnect, transport_loss, auth_failed, disposed), stale socket isolation,
 * token non-retention/non-logging, and real loopback RFC-6455 recovery.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';

import { TransportLayer } from '../src/network/TransportLayer.js';
import {
  RELIABILITY_CHANNELS,
  WIRE_MESSAGE_TYPES,
  WIRE_PROTOCOL_VERSION,
  WS_GUID_RFC6455,
  computeChallengeResponseProof,
  encodeRfc6455Frame,
  serializeWirePacket,
} from '../src/network/WireProtocol.js';
import { startLocalRelayServer } from '../scripts/network/local-relay-server.mjs';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitFor(predicate, timeoutMs = 4000, pollMs = 15) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() <= deadline) {
    if (predicate()) return true;
    await sleep(pollMs);
  }
  return predicate();
}

function safeDumpOwn(obj) {
  const seen = new WeakSet();
  return JSON.stringify(obj, (_key, value) => {
    if (typeof value === 'function') return '[Function]';
    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) return '[Circular]';
      seen.add(value);
      if (value instanceof Map) return { $map: Array.from(value.entries()) };
      if (value instanceof Set) return { $set: Array.from(value.values()) };
    }
    return value;
  });
}

function createFakeWebSocketHarness({ rogueIgnoreRemove = false, onConstruct = null } = {}) {
  const sockets = [];
  let seq = 0;

  class FakeWebSocket {
    constructor(url) {
      seq += 1;
      this.id = seq;
      this.url = url;
      this.readyState = 0; // CONNECTING
      this.binaryType = 'blob';
      this.sent = [];
      this.closeCalls = 0;
      this.removedListeners = [];
      this._listeners = { open: new Set(), message: new Set(), close: new Set(), error: new Set() };
      this._allEverListeners = { open: new Set(), message: new Set(), close: new Set(), error: new Set() };
      sockets.push(this);
      if (typeof onConstruct === 'function') {
        onConstruct(this);
      }
    }

    addEventListener(type, fn) {
      if (!this._listeners[type]) this._listeners[type] = new Set();
      if (!this._allEverListeners[type]) this._allEverListeners[type] = new Set();
      this._listeners[type].add(fn);
      this._allEverListeners[type].add(fn);
    }

    removeEventListener(type, fn) {
      this.removedListeners.push({ type, fn });
      if (!rogueIgnoreRemove) {
        this._listeners[type]?.delete(fn);
      }
    }

    send(data) {
      if (this.readyState !== 1) {
        throw new Error('Socket not open');
      }
      this.sent.push(data);
    }

    close(code = 1000, reason = 'local_close') {
      this.closeCalls += 1;
      this.readyState = 3;
      this._lastClose = { code, reason };
    }

    emitOpen() {
      this.readyState = 1;
      for (const fn of Array.from(this._listeners.open)) fn({});
    }

    emitMessage(payload) {
      const data = typeof payload === 'string' ? payload : serializeWirePacket(payload);
      for (const fn of Array.from(this._listeners.message)) fn({ data });
    }

    emitRogueMessage(payload) {
      const data = typeof payload === 'string' ? payload : serializeWirePacket(payload);
      for (const fn of Array.from(this._allEverListeners.message)) fn({ data });
    }

    emitClose(code = 1006, reason = 'socket_closed') {
      this.readyState = 3;
      for (const fn of Array.from(this._listeners.close)) fn({ code, reason });
    }

    emitRogueClose(code = 1006, reason = 'delayed_close') {
      this.readyState = 3;
      for (const fn of Array.from(this._allEverListeners.close)) fn({ code, reason });
    }

    emitError(err) {
      for (const fn of Array.from(this._listeners.error)) fn(err);
    }
  }

  async function completeHandshake(sock, { peerId, roomSecret = 'sec_k', sessionToken = 'tok_default', nonce = 'n1' }) {
    sock.emitOpen();
    await sleep(0);
    const prevSent = sock.sent.length;
    sock.emitMessage({
      wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE,
      protocolVersion: WIRE_PROTOCOL_VERSION,
      nonce,
    });
    const gotResponse = await waitFor(() => sock.sent.length > prevSent, 500, 1);
    assert.equal(gotResponse, true, 'Expected SIGNAL_CHALLENGE_RESPONSE');
    const lastSent = sock.sent[sock.sent.length - 1];
    const parsed = JSON.parse(lastSent);
    assert.equal(parsed.wireType, WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_RESPONSE);
    const expectedProof = computeChallengeResponseProof(nonce, peerId, WIRE_PROTOCOL_VERSION, roomSecret);
    assert.equal(parsed.proof, expectedProof);
    sock.emitMessage({
      wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK,
      protocolVersion: WIRE_PROTOCOL_VERSION,
      peerId,
      sessionToken,
      clientSentAtMs: parsed.clientSentAtMs,
    });
  }

  return { FakeWebSocket, sockets, completeHandshake };
}

test('T23K-1: Reference exemplar - stale socket delayed close/message/auth never disrupt newer generation', async () => {
  const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness({
    rogueIgnoreRemove: true,
  });
  const peerId = 'peer_k1';
  const roomSecret = 'room_secret_k1';
  const t = new TransportLayer({
    localPeerId: peerId,
    roomSecret,
    WebSocketImpl: FakeWebSocket,
    autoReconnect: true,
    reconnectBaseDelayMs: 30,
  });

  const states = [];
  const messages = [];
  const reconnects = [];
  t.onStateChange((next, prev, meta) => states.push({ next, prev, meta }));
  t.onMessage((pkt) => messages.push(pkt));
  t.onTransportReconnected((evt) => reconnects.push(evt));

  // Connect generation 1
  const p1 = t.connect('ws://127.0.0.1:9001/coop');
  await sleep(0);
  const ws1 = sockets[0];
  await completeHandshake(ws1, { peerId, roomSecret, sessionToken: 'secret_tok_gen1', nonce: 'n_g1' });
  await p1;
  assert.equal(t.state, 'HANDSHAKING');
  t.notifySessionPhase('CONNECTED', 'connected');
  assert.equal(t.state, 'CONNECTED');
  assert.equal(t.sessionToken, 'secret_tok_gen1');

  // Start generation 2 explicitly (superseding gen 1)
  const p2 = t.connect('ws://127.0.0.1:9001/coop');
  assert.equal(ws1.closeCalls, 1, 'Old socket must be closed when superseded');
  assert.equal(t.sessionToken, null, 'Old token must be cleared immediately on supersede');
  await sleep(0);
  const ws2 = sockets[1];
  ws2.emitOpen();
  await sleep(0);

  // While gen 2 is mid-handshake, rogue ws1 emits delayed close, message, and stale CHALLENGE_OK
  ws1.emitRogueClose(1006, 'very_late_close');
  ws1.emitRogueClose(4401, 'auth_revoked');
  ws1.emitRogueMessage({
    wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK,
    protocolVersion: WIRE_PROTOCOL_VERSION,
    peerId,
    sessionToken: 'stale_tok_hijack',
  });
  ws1.emitRogueMessage({
    wireType: 'APP_PACKET',
    channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
    fromPeerId: 'remote_1',
    targetPeerId: peerId,
    text: 'ghost_from_gen1',
  });

  // Gen 2 finishes handshake unaffected
  ws2.emitMessage({
    wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE,
    protocolVersion: WIRE_PROTOCOL_VERSION,
    nonce: 'n_g2',
  });
  ws2.emitMessage({
    wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK,
    protocolVersion: WIRE_PROTOCOL_VERSION,
    peerId,
    sessionToken: 'secret_tok_gen2',
  });
  await p2;

  assert.equal(t.state, 'HANDSHAKING');
  assert.equal(t.sessionToken, 'secret_tok_gen2');
  assert.equal(messages.length, 0);
  assert.equal(t.telemetry.packetsReceived, 0);
  assert.equal(reconnects.length, 0);
  assert.equal(sockets.length, 2);

  // Even after gen 2 is CONNECTED, rogue ws1 close/message cannot touch gen 2
  t.notifySessionPhase('CONNECTED', 'connected');
  ws1.emitRogueClose(1006, 'second_late_close');
  ws1.emitRogueMessage({
    wireType: 'APP_PACKET',
    channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
    fromPeerId: 'remote_1',
    targetPeerId: peerId,
    msgSeq: 77,
    text: 'ghost_after_connected',
  });
  assert.equal(t.state, 'CONNECTED');
  assert.equal(t.sessionToken, 'secret_tok_gen2');
  assert.equal(messages.length, 0);
  assert.equal(t.telemetry.packetsReceived, 0);

  // Verify gen 2 still delivers normally
  const ws1SentBefore = ws1.sent.length;
  const ws2SentBefore = ws2.sent.length;
  t.send({ wireType: 'PING_APP', value: 42 }, { channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST });
  assert.equal(ws1.sent.length, ws1SentBefore, 'Must never write to stale socket');
  assert.equal(ws2.sent.length, ws2SentBefore + 1, 'Must write only to active generation socket');

  ws2.emitMessage({
    wireType: 'APP_PACKET',
    channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
    fromPeerId: 'remote_1',
    targetPeerId: peerId,
    text: 'live_from_gen2',
  });
  assert.equal(messages.length, 1);
  assert.equal(messages[0].text, 'live_from_gen2');

  // Verify generation numbers are private and monotonically increasing in state metadata
  const handshakingGens = states.filter((s) => s.next === 'HANDSHAKING').map((s) => s.meta.generation);
  assert.deepEqual(handshakingGens, [1, 2]);
  assert.equal(Object.getOwnPropertyNames(t).includes('generation'), false);
  assert.equal(Object.getOwnPropertyNames(t).includes('_generation'), false);
  assert.equal(Object.getOwnPropertyNames(t).includes('_sessionToken'), false);
  assert.equal(Object.getOwnPropertyNames(t).includes('roomSecret'), false);

  // Attempting to tamper with an external property cannot affect internal generation
  t.generation = 1;
  ws1.emitRogueClose(1006, 'tamper_attempt');
  assert.equal(t.state, 'CONNECTED');

  await t.dispose();
});

test('T23K-2: Overlapping connect calls keep only one in-flight socket and reject superseded attempts', async () => {
  const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness();
  const peerId = 'peer_k2';
  const roomSecret = 'sec_k2';
  const t = new TransportLayer({
    localPeerId: peerId,
    roomSecret,
    WebSocketImpl: FakeWebSocket,
  });

  const p1 = t.connect('ws://127.0.0.1:9002/a');
  const p2 = t.connect('ws://127.0.0.1:9002/b');
  const p3 = t.connect('ws://127.0.0.1:9002/c');

  await assert.rejects(p1, (err) => err.code === 'CONNECT_SUPERSEDED');
  await assert.rejects(p2, (err) => err.code === 'CONNECT_SUPERSEDED');

  assert.equal(sockets[0].closeCalls, 1);
  assert.equal(sockets[1].closeCalls, 1);
  assert.equal(sockets[2].closeCalls, 0);

  // Late open/error/close from superseded sockets do nothing
  sockets[0].emitOpen();
  sockets[1].emitError(new Error('late_error'));
  sockets[1].emitClose(4401, 'auth_failed');

  await completeHandshake(sockets[2], { peerId, roomSecret, sessionToken: 'tok_3', nonce: 'n3' });
  await p3;

  assert.equal(t.state, 'HANDSHAKING');
  assert.equal(t.sessionToken, 'tok_3');

  // Synchronous disconnect inside onStateChange aborts connect before creating socket
  await t.disconnect();
  const beforeCount = sockets.length;
  t.onStateChange((next) => {
    if (next === 'CONNECTING') {
      t.disconnect('abort_in_listener');
    }
  });
  await assert.rejects(
    t.connect('ws://127.0.0.1:9002/d'),
    (err) => err.code === 'DISCONNECTED'
  );
  assert.equal(sockets.length, beforeCount, 'Must not open socket after synchronous disconnect in listener');
  assert.equal(t.state, 'DISCONNECTED');

  await t.dispose();
});

test('T23K-3: Single retry timer, exponential backoff, maxReconnectAttempts, and explicit connect cancelling retry', async () => {
  const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness({
    rogueIgnoreRemove: true,
  });
  const peerId = 'peer_k3';
  const roomSecret = 'sec_k3';
  const t = new TransportLayer({
    localPeerId: peerId,
    roomSecret,
    WebSocketImpl: FakeWebSocket,
    autoReconnect: true,
    reconnectBaseDelayMs: 30,
    reconnectMaxDelayMs: 200,
    maxReconnectAttempts: 2,
  });

  const states = [];
  t.onStateChange((next, _prev, meta) => states.push({ next, reason: meta.reason, gen: meta.generation }));

  const p1 = t.connect('ws://127.0.0.1:9003/coop');
  await sleep(0);
  const ws1 = sockets[0];
  await completeHandshake(ws1, { peerId, roomSecret, sessionToken: 'tok_k3_1' });
  await p1;
  t.notifySessionPhase('CONNECTED', 'connected');

  // Fire close 3 times rapidly; only 1 reconnect timer / socket attempt may be scheduled
  const dropAt = Date.now();
  ws1.emitClose(1006, 'net_drop');
  ws1.emitClose(1006, 'dup_drop_1');
  ws1.emitRogueClose(1006, 'dup_drop_2');

  assert.equal(t.state, 'RECONNECTING');
  assert.equal(t.sessionToken, null);
  assert.equal(states[states.length - 1].reason, 'transport_loss');

  // Wait for first retry (delay ~30ms)
  assert.equal(await waitFor(() => sockets.length === 2, 1000, 5), true);
  const firstRetryElapsed = Date.now() - dropAt;
  assert.ok(firstRetryElapsed >= 20, `Expected first retry after >=20ms, got ${firstRetryElapsed}ms`);
  assert.equal(sockets.length, 2, 'Duplicate close events must not create multiple retry sockets');

  // Fail attempt 1 transiently during handshake (1006)
  sockets[1].emitOpen();
  await sleep(0);
  const fail1At = Date.now();
  sockets[1].emitClose(1006, 'transient_handshake_drop');
  assert.equal(t.state, 'RECONNECTING');

  // Wait for second retry (delay ~60ms)
  assert.equal(await waitFor(() => sockets.length === 3, 1000, 5), true);
  const secondRetryElapsed = Date.now() - fail1At;
  assert.ok(secondRetryElapsed >= 45, `Expected second retry backoff >=45ms, got ${secondRetryElapsed}ms`);

  // Fail attempt 2 -> exhausted -> FAILED
  sockets[2].emitClose(1006, 'still_down');
  assert.equal(await waitFor(() => t.state === 'FAILED', 500, 5), true);
  assert.equal(states[states.length - 1].reason, 'reconnect_exhausted');
  await sleep(160);
  assert.equal(sockets.length, 3, 'No further retries after maxReconnectAttempts exhausted');

  // Explicit connect while RECONNECTING cancels pending retry timer (no duplicate socket)
  const pRecover = t.connect('ws://127.0.0.1:9003/coop');
  await sleep(0);
  await completeHandshake(sockets[3], { peerId, roomSecret, sessionToken: 'tok_k3_4' });
  await pRecover;
  t.notifySessionPhase('CONNECTED', 'connected');

  t.reconnectBaseDelayMs = 120;
  sockets[3].emitClose(1006, 'drop_before_manual_retry');
  assert.equal(t.state, 'RECONNECTING');

  const pManual = t.connect('ws://127.0.0.1:9003/coop');
  await sleep(0);
  const manualSockIdx = sockets.length - 1;
  assert.equal(manualSockIdx, 4);
  await completeHandshake(sockets[4], { peerId, roomSecret, sessionToken: 'tok_k3_5' });
  await pManual;
  await sleep(180);
  assert.equal(sockets.length, 5, 'Pending retry timer must be cancelled by explicit connect');

  await t.dispose();
});

test('T23K-4: Four termination paths stay distinct - auth_failed never retries, manual_disconnect & dispose cancel retries', async () => {
  // 4a. autoReconnect: false on transport_loss -> RECONNECTING then FAILED, 0 retries
  {
    const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness();
    const t = new TransportLayer({
      localPeerId: 'peer_k4a',
      roomSecret: 'sec',
      WebSocketImpl: FakeWebSocket,
      autoReconnect: false,
      reconnectBaseDelayMs: 20,
    });
    const transitions = [];
    t.onStateChange((next, _prev, meta) => transitions.push({ next, reason: meta.reason }));

    const p = t.connect('ws://127.0.0.1:9004/coop');
    await sleep(0);
    await completeHandshake(sockets[0], { peerId: 'peer_k4a', roomSecret: 'sec', sessionToken: 'tok_a' });
    await p;
    t.notifySessionPhase('CONNECTED', 'connected');

    sockets[0].emitClose(1006, 'drop');
    assert.equal(t.state, 'FAILED');
    assert.deepEqual(
      transitions.slice(-2),
      [
        { next: 'RECONNECTING', reason: 'transport_loss' },
        { next: 'FAILED', reason: 'transport_loss' },
      ]
    );
    await sleep(80);
    assert.equal(sockets.length, 1);
    await t.dispose();
  }

  // 4b. auth_failed during reconnect (close code 4401) -> FAILED immediately, 0 further retries
  {
    const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness();
    const t = new TransportLayer({
      localPeerId: 'peer_k4b',
      roomSecret: 'sec',
      WebSocketImpl: FakeWebSocket,
      autoReconnect: true,
      reconnectBaseDelayMs: 25,
      maxReconnectAttempts: 5,
    });
    const transitions = [];
    t.onStateChange((next, _prev, meta) => transitions.push({ next, reason: meta.reason }));

    const p = t.connect('ws://127.0.0.1:9004/coop');
    await sleep(0);
    await completeHandshake(sockets[0], { peerId: 'peer_k4b', roomSecret: 'sec', sessionToken: 'tok_b' });
    await p;
    t.notifySessionPhase('CONNECTED', 'connected');

    sockets[0].emitClose(1006, 'transient');
    assert.equal(await waitFor(() => sockets.length === 2, 1000, 5), true);
    sockets[1].emitOpen();
    await sleep(0);
    sockets[1].emitClose(4401, 'unauthorized');

    assert.equal(await waitFor(() => t.state === 'FAILED', 500, 5), true);
    assert.equal(transitions[transitions.length - 1].reason, 'auth_failed');
    assert.equal(t.sessionToken, null);
    await sleep(120);
    assert.equal(sockets.length, 2, 'auth_failed must stop auto-reconnect');
    await t.dispose();
  }

  // 4c. auth_failed via close reason on active socket & via SIGNAL_CHALLENGE_REJECT / ok:false / peerId mismatch
  for (const variant of ['active_revoked', 'close_1008', 'close_4003', 'reject_pkt', 'ok_false', 'peer_mismatch', 'proto_mismatch']) {
    const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness();
    const t = new TransportLayer({
      localPeerId: 'peer_k4c',
      roomSecret: 'sec',
      WebSocketImpl: FakeWebSocket,
      autoReconnect: true,
      reconnectBaseDelayMs: 20,
      maxReconnectAttempts: 5,
    });
    const transitions = [];
    t.onStateChange((next, _prev, meta) => transitions.push({ next, reason: meta.reason }));

    const p = t.connect('ws://127.0.0.1:9004/coop');
    await sleep(0);
    if (variant === 'active_revoked') {
      await completeHandshake(sockets[0], { peerId: 'peer_k4c', roomSecret: 'sec', sessionToken: 'tok_c' });
      await p;
      t.notifySessionPhase('CONNECTED', 'connected');
      sockets[0].emitClose(4000, 'token_revoked');
    } else {
      sockets[0].emitOpen();
      await sleep(0);
      if (variant === 'close_1008') sockets[0].emitClose(1008, 'policy');
      if (variant === 'close_4003') sockets[0].emitClose(4003, 'forbidden');
      if (variant === 'reject_pkt') sockets[0].emitMessage({ wireType: 'SIGNAL_CHALLENGE_REJECT' });
      if (variant === 'ok_false') {
        sockets[0].emitMessage({ wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK, ok: false });
      }
      if (variant === 'peer_mismatch') {
        sockets[0].emitMessage({ wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK, peerId: 'other_peer' });
      }
      if (variant === 'proto_mismatch') {
        sockets[0].emitMessage({ wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK, protocolVersion: 'BAD-V99' });
      }
      await assert.rejects(p, (err) => err.code === 'AUTH_FAILED');
    }

    assert.equal(t.state, 'FAILED', `variant=${variant}`);
    assert.equal(transitions[transitions.length - 1].reason, 'auth_failed', `variant=${variant}`);
    assert.equal(t.sessionToken, null, `variant=${variant}`);
    await sleep(70);
    assert.equal(sockets.length, 1, `variant=${variant} must not retry`);
    await t.dispose();
  }

  // 4d. manual_disconnect cancels in-flight connect and pending retry timer, allows later reconnect
  {
    const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness();
    const t = new TransportLayer({
      localPeerId: 'peer_k4d',
      roomSecret: 'sec',
      WebSocketImpl: FakeWebSocket,
      autoReconnect: true,
      reconnectBaseDelayMs: 60,
    });
    const transitions = [];
    t.onStateChange((next, _prev, meta) => transitions.push({ next, reason: meta.reason }));

    const pOpen = t.connect('ws://127.0.0.1:9004/coop');
    await sleep(0);
    await t.disconnect('user_left');
    await assert.rejects(pOpen, (err) => err.code === 'DISCONNECTED');
    assert.equal(t.state, 'DISCONNECTED');
    assert.equal(transitions[transitions.length - 1].reason, 'manual_disconnect');
    assert.equal(sockets[0].closeCalls, 1);

    // Connect, drop, then disconnect while waiting for retry timer
    const p2 = t.connect('ws://127.0.0.1:9004/coop');
    await sleep(0);
    await completeHandshake(sockets[1], { peerId: 'peer_k4d', roomSecret: 'sec', sessionToken: 'tok_d' });
    await p2;
    sockets[1].emitClose(1006, 'drop');
    assert.equal(t.state, 'RECONNECTING');
    await t.disconnect('cancel_retry');
    assert.equal(t.state, 'DISCONNECTED');
    assert.equal(transitions[transitions.length - 1].reason, 'manual_disconnect');
    await sleep(120);
    assert.equal(sockets.length, 2, 'disconnect must cancel pending retry timer');
    await t.dispose();
  }

  // 4e. dispose is terminal and idempotent
  {
    const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness();
    const t = new TransportLayer({
      localPeerId: 'peer_k4e',
      roomSecret: 'sec',
      WebSocketImpl: FakeWebSocket,
      autoReconnect: true,
      reconnectBaseDelayMs: 50,
    });
    const transitions = [];
    t.onStateChange((next, _prev, meta) => transitions.push({ next, reason: meta.reason }));
    const p = t.connect('ws://127.0.0.1:9004/coop');
    await sleep(0);
    await completeHandshake(sockets[0], { peerId: 'peer_k4e', roomSecret: 'sec', sessionToken: 'tok_e' });
    await p;

    await t.dispose();
    await t.dispose(); // idempotent
    assert.equal(t.state, 'DISCONNECTED');
    assert.equal(t.sessionToken, null);
    assert.equal(transitions[transitions.length - 1].reason, 'disposed');

    await assert.rejects(t.connect('ws://127.0.0.1:9004/coop'), (err) => err.code === 'DISPOSED');
    assert.equal(t.send({ hello: 1 }), undefined);
    assert.equal(t.flushCoalescedSnapshots(), 0);
    assert.throws(() => t.attachWebRtcChannels({ reliableChannel: { send() {} } }));
    t.notifySessionPhase('CONNECTED', 'connected');
    assert.equal(t.state, 'DISCONNECTED');

    let called = 0;
    const u1 = t.onStateChange(() => { called += 1; });
    const u2 = t.onMessage(() => { called += 1; });
    const u3 = t.onTransportReconnected(() => { called += 1; });
    u1();
    u2();
    u3();
    assert.equal(called, 0);
    await sleep(90);
    assert.equal(sockets.length, 1);
  }
});

test('T23K-5: Reconnect reports transport readiness only (no sessionToken) and never leaks secrets/tokens', async () => {
  const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness();
  const peerId = 'peer_k5';
  const roomSecret = 'ultra_secret_room_pw_999';
  const tok1 = 'tok_alpha_secret_111';
  const tok2 = 'tok_beta_secret_222';
  const t = new TransportLayer({
    localPeerId: peerId,
    roomSecret,
    WebSocketImpl: FakeWebSocket,
    autoReconnect: true,
    reconnectBaseDelayMs: 25,
  });

  const reconnectEvents = [];
  const stateEvents = [];
  t.onTransportReconnected((evt) => reconnectEvents.push(evt));
  t.onStateChange((next, prev, meta) => stateEvents.push({ next, prev, meta }));

  const p1 = t.connect('ws://127.0.0.1:9005/coop');
  await sleep(0);
  await completeHandshake(sockets[0], { peerId, roomSecret, sessionToken: tok1 });
  await p1;
  t.notifySessionPhase('CONNECTED', 'connected');

  // Inspect own enumerable/non-enumerable surface and JSON serialization
  const dumped = safeDumpOwn(t);
  assert.equal(dumped.includes(tok1), false, 'sessionToken must not appear in serialized transport');
  assert.equal(dumped.includes(roomSecret), false, 'roomSecret must not appear in serialized transport');

  // Trigger unexpected drop and reconnect
  sockets[0].emitClose(1006, 'drop');
  assert.equal(t.sessionToken, null);
  // Stale notifySessionPhase while disconnected/reconnecting without active socket must be ignored
  t.notifySessionPhase('CONNECTED', 'connected');
  t.notifySessionPhase('SYNCING', 'syncing');
  assert.equal(t.state, 'RECONNECTING');

  assert.equal(await waitFor(() => sockets.length === 2, 1000, 5), true);
  await completeHandshake(sockets[1], { peerId, roomSecret, sessionToken: tok2 });
  assert.equal(await waitFor(() => reconnectEvents.length === 1, 1000, 5), true);

  // Transport stays RECONNECTING (NOT CONNECTED) until session layer promotes it
  assert.equal(t.state, 'RECONNECTING');
  assert.equal(t.isConnected, false);

  const evt = reconnectEvents[0];
  assert.equal(Object.isFrozen(evt), true);
  assert.equal(evt.peerId, peerId);
  assert.equal(evt.generation, 2);
  assert.equal(evt.transportReady, true);
  assert.equal('sessionToken' in evt, false, 'onTransportReconnected must not expose sessionToken');
  assert.equal(JSON.stringify(reconnectEvents).includes(tok1), false);
  assert.equal(JSON.stringify(reconnectEvents).includes(tok2), false);
  assert.equal(JSON.stringify(stateEvents).includes(tok1), false);
  assert.equal(JSON.stringify(stateEvents).includes(tok2), false);
  assert.equal(JSON.stringify(t.telemetry).includes(tok2), false);
  assert.equal(JSON.stringify(t.phaseHistory).includes(tok2), false);

  // Invalid URL error must not leak embedded userinfo or query token
  const leakUrl = 'http://alice:hunter2@127.0.0.1:9005/coop?token=url_secret_xyz';
  await assert.rejects(
    t.connect(leakUrl),
    (err) => {
      assert.equal(err.code, 'INVALID_ENDPOINT');
      assert.equal(err.message.includes('hunter2'), false);
      assert.equal(err.message.includes('url_secret_xyz'), false);
      assert.equal(err.message.includes('alice'), false);
      return true;
    }
  );
  assert.equal(sockets[1].closeCalls, 1, 'Invalid connect must close previously active socket');
  assert.equal(t.state, 'FAILED');
  assert.equal(t.sessionToken, null);

  await t.dispose();
});

test('T23K-6: Invalidated connections do not send/receive; stale coalesced microtasks and impaired timers stay isolated', async () => {
  const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness();
  const peerId = 'peer_k6';
  const roomSecret = 'sec_k6';
  const t = new TransportLayer({
    localPeerId: peerId,
    roomSecret,
    WebSocketImpl: FakeWebSocket,
    autoReconnect: false,
    movementCoalesceWindowMs: 0,
  });

  // Cannot send while DISCONNECTED
  assert.equal(t.send({ wireType: 'NOOP' }), 0);
  assert.equal(t.sendMovementSnapshot({ actorId: 'a1', position: { x: 1, y: 0, z: 0 } }), 0);
  assert.equal(t.telemetry.packetsSent, 0);

  // Connect gen 1, queue coalesced snapshot (microtask), then immediately disconnect before microtask runs
  const p1 = t.connect('ws://127.0.0.1:9006/coop');
  await sleep(0);
  await completeHandshake(sockets[0], { peerId, roomSecret, sessionToken: 'tok_1' });
  await p1;
  const sentAfterAuth1 = sockets[0].sent.length;
  t.sendMovementSnapshot({ actorId: 'a1', position: { x: 99, y: 0, z: 0 } });
  await t.disconnect();
  await sleep(10);
  assert.equal(sockets[0].sent.length, sentAfterAuth1, 'Stale coalesced snapshot must not flush after disconnect');

  // Connect gen 2, verify stale microtask did not break gen 2 coalesced flushing
  const p2 = t.connect('ws://127.0.0.1:9006/coop');
  await sleep(0);
  await completeHandshake(sockets[1], { peerId, roomSecret, sessionToken: 'tok_2' });
  await p2;
  t.sendMovementSnapshot({ actorId: 'a1', position: { x: 1, y: 0, z: 0 } });
  t.sendMovementSnapshot({ actorId: 'a1', position: { x: 2, y: 0, z: 0 } });
  await sleep(10);
  const movePackets = sockets[1].sent
    .map((s) => JSON.parse(s))
    .filter((p) => p.wireType === WIRE_MESSAGE_TYPES.MOVEMENT_SNAPSHOT);
  assert.equal(movePackets.length, 1);
  assert.equal(movePackets[0].position.x, 2);

  // Simulated latency: outbound & inbound delayed packet from gen 2 must not leak after supersede into gen 3
  t.setNetworkImpairment({ latencyMs: 120 }); // 60ms one-way
  const received = [];
  t.onMessage((pkt) => received.push(pkt));
  const recvBefore = t.telemetry.packetsReceived;
  const sentBefore = t.telemetry.packetsSent;

  t.send({ wireType: 'DELAYED_OUT', tag: 'gen2' }, { channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST });
  sockets[1].emitMessage({
    wireType: 'DELAYED_IN',
    channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
    fromPeerId: 'remote_6',
    targetPeerId: peerId,
    tag: 'gen2',
  });

  // Immediately supersede with gen 3
  const p3 = t.connect('ws://127.0.0.1:9006/coop');
  await sleep(0);
  await completeHandshake(sockets[2], { peerId, roomSecret, sessionToken: 'tok_3' });
  await p3;

  await sleep(120);
  assert.equal(received.length, 0, 'Delayed inbound packet from gen 2 must be dropped');
  assert.equal(t.telemetry.packetsReceived, recvBefore);
  const delayedOutOnGen3 = sockets[2].sent
    .map((s) => JSON.parse(s))
    .filter((p) => p.wireType === 'DELAYED_OUT');
  assert.equal(delayedOutOnGen3.length, 0, 'Delayed outbound packet from gen 2 must not fire on gen 3');
  assert.ok(t.telemetry.packetsSent === sentBefore + 1, 'Only gen 3 CHALLENGE_RESPONSE should have been sent');

  // Re-entrant disconnect inside onMessage stops subsequent listeners
  t.setNetworkImpairment({ latencyMs: 0 });
  let secondListenerCalls = 0;
  t.onMessage(() => {
    t.disconnect('stop_on_msg');
  });
  t.onMessage(() => {
    secondListenerCalls += 1;
  });
  sockets[2].emitMessage({
    wireType: 'TRIGGER_STOP',
    channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
    fromPeerId: 'remote_6',
    targetPeerId: peerId,
  });
  assert.equal(t.state, 'DISCONNECTED');
  assert.equal(secondListenerCalls, 0);

  // WebRTC channel generation isolation and listener cleanup
  const makeChannel = () => {
    const sent = [];
    const handlers = new Map();
    const removed = [];
    return {
      sent,
      removed,
      send(d) { sent.push(d); },
      addEventListener(type, fn) { handlers.set(type, fn); },
      removeEventListener(type, fn) { removed.push(type); if (handlers.get(type) === fn) handlers.delete(type); },
      emit(type, evt) { handlers.get(type)?.(evt); },
    };
  };
  const dc1 = makeChannel();
  const dc2 = makeChannel();
  const rtcMsgs = [];
  t.onMessage((pkt) => rtcMsgs.push(pkt));
  t.attachWebRtcChannels({ reliableChannel: dc1 });
  t.attachWebRtcChannels({ reliableChannel: dc2 });
  assert.ok(dc1.removed.includes('message'));
  dc1.emit('message', {
    data: serializeWirePacket({ wireType: 'RTC_OLD', fromPeerId: 'r', targetPeerId: peerId }),
  });
  assert.equal(rtcMsgs.length, 0);
  await t.disconnect();
  assert.ok(dc2.removed.includes('message'));
  assert.equal(t.send({ wireType: 'RTC_AFTER_DISC' }), 0);
  assert.equal(dc2.sent.length, 0);

  await t.dispose();
});

test('T23K-7: Rejects non-plain records and accessor getters without invoking them', async () => {
  let getterCalled = 0;
  const withGetter = Object.defineProperty({}, 'roomSecret', {
    enumerable: true,
    get() {
      getterCalled += 1;
      return 'boom';
    },
  });
  assert.throws(() => new TransportLayer(withGetter), TypeError);
  assert.throws(() => new TransportLayer([]), TypeError);
  assert.throws(() => new TransportLayer(null), TypeError);
  assert.equal(getterCalled, 0);

  const t = new TransportLayer({ localPeerId: 'peer_k7' });
  const badProfile = Object.defineProperty({}, 'latencyMs', {
    enumerable: true,
    get() {
      getterCalled += 1;
      return 10;
    },
  });
  assert.throws(() => t.setNetworkImpairment(badProfile), TypeError);
  assert.throws(() => t.setNetworkImpairment(null), TypeError);

  const badChannels = Object.defineProperty({}, 'reliableChannel', {
    enumerable: true,
    get() {
      getterCalled += 1;
      return { send() {} };
    },
  });
  assert.throws(() => t.attachWebRtcChannels(badChannels), TypeError);

  const badSnap = Object.defineProperty({}, 'actorId', {
    enumerable: true,
    get() {
      getterCalled += 1;
      return 'a1';
    },
  });
  assert.throws(() => t.sendMovementSnapshot(badSnap), TypeError);
  assert.throws(() => t.send({}, null), TypeError);
  assert.equal(getterCalled, 0, 'Must never invoke accessor getters on untrusted inputs');

  await t.dispose();
});

test('T23K-8: Real loopback RFC-6455 recovery, HTTP 401/403 vs 503, RFC-6455 close code 4401, and in-flight cancel', async () => {
  // 8a. Real local-relay-server recovery with forceDisconnectPeer
  const relay = await startLocalRelayServer({ host: '127.0.0.1', port: 0, roomSecret: 'loop_sec_k8' });
  const host = new TransportLayer({
    localPeerId: 'host_k8',
    roomSecret: 'loop_sec_k8',
    autoReconnect: false,
  });
  const guest = new TransportLayer({
    localPeerId: 'guest_k8',
    roomSecret: 'loop_sec_k8',
    autoReconnect: true,
    reconnectBaseDelayMs: 40,
    reconnectMaxDelayMs: 120,
    maxReconnectAttempts: 10,
  });
  const intruder = new TransportLayer({
    localPeerId: 'intruder_k8',
    roomSecret: 'wrong_sec',
    autoReconnect: true,
    reconnectBaseDelayMs: 25,
    connectTimeoutMs: 1200,
  });

  try {
    await host.connect(relay.endpointUrl);
    host.notifySessionPhase('CONNECTED', 'connected');

    await guest.connect(relay.endpointUrl);
    assert.deepEqual(guest.phaseHistory, ['disconnected', 'signaling', 'connecting', 'handshaking']);
    guest.notifySessionPhase('CONNECTED', 'connected');
    assert.ok(typeof guest.sessionToken === 'string' && guest.sessionToken.length > 0);

    // Wrong secret fails initial connect and transitions to FAILED
    await assert.rejects(intruder.connect(relay.endpointUrl));
    assert.equal(intruder.state, 'FAILED');
    assert.equal(intruder.sessionToken, null);

    const guestReconnects = [];
    const guestStates = [];
    const guestMsgs = [];
    guest.onTransportReconnected((evt) => guestReconnects.push(evt));
    guest.onStateChange((next, _prev, meta) => guestStates.push({ next, reason: meta.reason, gen: meta.generation }));
    guest.onMessage((pkt) => guestMsgs.push(pkt));

    // Force TCP drop while blocked (HTTP 503 during block)
    assert.equal(relay.forceDisconnectPeer('guest_k8', true), true);
    assert.equal(await waitFor(() => guest.state === 'RECONNECTING', 3000, 15), true);
    assert.equal(guest.sessionToken, null);
    assert.equal(guestStates[guestStates.length - 1].reason, 'transport_loss');

    await sleep(100);
    assert.equal(guest.state, 'RECONNECTING');

    // Unblock -> automatic reconnect with incremented generation and NO sessionToken in event
    relay.setBlockPeer('guest_k8', false);
    assert.equal(await waitFor(() => guestReconnects.length === 1, 4000, 15), true);
    assert.equal(guestReconnects[0].peerId, 'guest_k8');
    assert.equal(guestReconnects[0].transportReady, true);
    assert.ok(guestReconnects[0].generation >= 2);
    assert.equal('sessionToken' in guestReconnects[0], false);
    assert.equal(guest.state, 'RECONNECTING', 'Must stay RECONNECTING until session promotes');

    guest.notifySessionPhase('CONNECTED', 'connected');
    host.send(
      { wireType: 'AFTER_RECOVER', seqTag: 'ok_1' },
      { channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST, targetPeerId: 'guest_k8' }
    );
    assert.equal(await waitFor(() => guestMsgs.some((m) => m.seqTag === 'ok_1'), 2000, 15), true);
    assert.equal(guest.telemetry.reconnectCount, 1);

    await guest.disconnect('done');
    assert.equal(guest.state, 'DISCONNECTED');
    assert.equal(guest.sessionToken, null);
  } finally {
    await intruder.dispose();
    await guest.dispose();
    await host.dispose();
    await relay.close();
  }

  // 8b. Custom loopback HTTP server for HTTP 401/403 (Node RFC-6455 fallback), RFC-6455 close code 4401, and hung upgrade cancel
  let mode = 'http_401';
  let upgradeCount = 0;
  const openSockets = new Set();
  const server = http.createServer();
  server.on('upgrade', (req, socket) => {
    upgradeCount += 1;
    openSockets.add(socket);
    socket.on('close', () => openSockets.delete(socket));

    if (mode === 'hold') {
      return; // leave request pending until client cancels
    }
    if (mode === 'http_401' || mode === 'http_403') {
      const code = mode === 'http_401' ? 401 : 403;
      socket.write(`HTTP/1.1 ${code} Unauthorized\r\nConnection: close\r\n\r\n`);
      socket.destroy();
      return;
    }
    const secKey = String(req.headers['sec-websocket-key'] || '').trim();
    const acceptKey = crypto.createHash('sha1').update(secKey + WS_GUID_RFC6455).digest('base64');
    socket.write(
      [
        'HTTP/1.1 101 Switching Protocols',
        'Upgrade: websocket',
        'Connection: Upgrade',
        `Sec-WebSocket-Accept: ${acceptKey}`,
        '\r\n',
      ].join('\r\n')
    );
    if (mode === 'ws_close_4401') {
      const reasonBytes = new TextEncoder().encode('auth_denied');
      const payload = new Uint8Array(2 + reasonBytes.length);
      payload[0] = (4401 >> 8) & 0xff;
      payload[1] = 4401 & 0xff;
      payload.set(reasonBytes, 2);
      socket.write(encodeRfc6455Frame(payload, { opcode: 0x8, mask: false }));
      socket.end();
    }
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const url = `ws://127.0.0.1:${port}/auth`;

  const origGlobalWs = globalThis.WebSocket;
  try {
    // Exercise openNodeRfc6455Socket path directly by temporarily hiding globalThis.WebSocket
    globalThis.WebSocket = undefined;

    // HTTP 401
    mode = 'http_401';
    const t401 = new TransportLayer({ localPeerId: 'p401', autoReconnect: true, reconnectBaseDelayMs: 20 });
    const s401 = [];
    t401.onStateChange((next, _prev, meta) => s401.push({ next, reason: meta.reason }));
    await assert.rejects(t401.connect(url), (err) => err.code === 'AUTH_FAILED');
    assert.equal(t401.state, 'FAILED');
    assert.equal(s401[s401.length - 1].reason, 'auth_failed');
    await t401.dispose();

    // HTTP 403
    mode = 'http_403';
    const t403 = new TransportLayer({ localPeerId: 'p403', autoReconnect: true, reconnectBaseDelayMs: 20 });
    const s403 = [];
    t403.onStateChange((next, _prev, meta) => s403.push({ next, reason: meta.reason }));
    await assert.rejects(t403.connect(url), (err) => err.code === 'AUTH_FAILED');
    assert.equal(s403[s403.length - 1].reason, 'auth_failed');
    await t403.dispose();

    // RFC-6455 close frame 4401 decoded by openNodeRfc6455Socket
    mode = 'ws_close_4401';
    const t4401 = new TransportLayer({ localPeerId: 'p4401', autoReconnect: true, reconnectBaseDelayMs: 20 });
    const s4401 = [];
    t4401.onStateChange((next, _prev, meta) => s4401.push({ next, reason: meta.reason }));
    await assert.rejects(t4401.connect(url), (err) => err.code === 'AUTH_FAILED');
    assert.equal(s4401[s4401.length - 1].reason, 'auth_failed');
    await t4401.dispose();

    // Cancel in-flight RFC-6455 HTTP upgrade via disconnect()
    mode = 'hold';
    const countBefore = upgradeCount;
    const tHold = new TransportLayer({ localPeerId: 'phold', connectTimeoutMs: 5000 });
    const pHold = tHold.connect(url);
    assert.equal(await waitFor(() => upgradeCount === countBefore + 1, 2000, 10), true);
    const cancelStart = Date.now();
    await tHold.disconnect('cancel_inflight');
    await assert.rejects(pHold, (err) => err.code === 'DISCONNECTED');
    assert.ok(Date.now() - cancelStart < 1000, 'Cancel must not wait for connectTimeoutMs');
    assert.equal(tHold.state, 'DISCONNECTED');
    await tHold.dispose();

    // Also verify built-in globalThis.WebSocket path if present (close 4401 & hung upgrade cancel)
    if (typeof origGlobalWs === 'function') {
      globalThis.WebSocket = origGlobalWs;

      mode = 'ws_close_4401';
      const tNative4401 = new TransportLayer({ localPeerId: 'pnat4401', autoReconnect: true, reconnectBaseDelayMs: 20 });
      const sNative = [];
      tNative4401.onStateChange((next, _prev, meta) => sNative.push({ next, reason: meta.reason }));
      await assert.rejects(tNative4401.connect(url), (err) => err.code === 'AUTH_FAILED');
      assert.equal(sNative[sNative.length - 1].reason, 'auth_failed');
      await tNative4401.dispose();

      mode = 'hold';
      const countBeforeNat = upgradeCount;
      const tNatHold = new TransportLayer({ localPeerId: 'pnathold', connectTimeoutMs: 5000 });
      const pNatHold = tNatHold.connect(url);
      assert.equal(await waitFor(() => upgradeCount === countBeforeNat + 1, 2000, 10), true);
      const natStart = Date.now();
      await tNatHold.disconnect('cancel_native_inflight');
      await assert.rejects(pNatHold, (err) => err.code === 'DISCONNECTED');
      assert.ok(Date.now() - natStart < 1000, 'Native WS cancel must not wait for connectTimeoutMs');
      assert.equal(tNatHold.state, 'DISCONNECTED');
      await tNatHold.dispose();
    }
  } finally {
    globalThis.WebSocket = origGlobalWs;
    for (const sock of openSockets) {
      try { sock.destroy(); } catch (_e) {}
    }
    await new Promise((resolve) => server.close(resolve));
  }
});

test('T23K-9: Early same-tick open/challenge/close, reliable unacked scoping, re-entrant reconnect disconnect, and zero extra exports', async () => {
  const mod = await import('../src/network/TransportLayer.js');
  assert.deepEqual(Object.keys(mod).sort(), ['TransportLayer', 'default']);

  // 9a. Same-tick SIGNAL_CHALLENGE right after emitOpen() succeeds without losing frame
  {
    const { FakeWebSocket, sockets } = createFakeWebSocketHarness();
    const peerId = 'peer_k9a';
    const roomSecret = 'sec_k9';
    const t = new TransportLayer({
      localPeerId: peerId,
      roomSecret,
      WebSocketImpl: FakeWebSocket,
      connectTimeoutMs: 500,
    });
    const p = t.connect('ws://127.0.0.1:9009/coop');
    await sleep(0);
    const ws = sockets[0];
    ws.emitOpen();
    ws.emitMessage({
      wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE,
      protocolVersion: WIRE_PROTOCOL_VERSION,
      nonce: 'early_nonce',
    });
    assert.equal(await waitFor(() => ws.sent.length === 1, 500, 1), true);
    ws.emitMessage({
      wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK,
      protocolVersion: WIRE_PROTOCOL_VERSION,
      peerId,
      sessionToken: 'tok_early',
    });
    await p;
    assert.equal(t.state, 'HANDSHAKING');
    assert.equal(t.sessionToken, 'tok_early');
    await t.dispose();
  }

  // 9b. Same-tick emitClose(4401) right after emitOpen() is preserved as AUTH_FAILED
  {
    const { FakeWebSocket, sockets } = createFakeWebSocketHarness();
    const t = new TransportLayer({
      localPeerId: 'peer_k9b',
      WebSocketImpl: FakeWebSocket,
      autoReconnect: true,
      reconnectBaseDelayMs: 20,
    });
    const p = t.connect('ws://127.0.0.1:9009/coop');
    await sleep(0);
    sockets[0].emitOpen();
    sockets[0].emitClose(4401, 'early_auth_reject');
    await assert.rejects(p, (err) => err.code === 'AUTH_FAILED');
    assert.equal(t.state, 'FAILED');
    await sleep(60);
    assert.equal(sockets.length, 1);
    await t.dispose();
  }

  // 9c. Double close during pending handshake does not leak into _handleUnexpectedSocketClose
  {
    const { FakeWebSocket, sockets } = createFakeWebSocketHarness({ rogueIgnoreRemove: true });
    const t = new TransportLayer({
      localPeerId: 'peer_k9c',
      WebSocketImpl: FakeWebSocket,
      autoReconnect: true,
      reconnectBaseDelayMs: 25,
    });
    const p = t.connect('ws://127.0.0.1:9009/coop');
    await sleep(0);
    sockets[0].emitOpen();
    await sleep(0);
    sockets[0].emitClose(1006, 'first');
    sockets[0].emitClose(1006, 'second');
    await assert.rejects(p, (err) => err.code === 'SOCKET_CLOSED_DURING_HANDSHAKE');
    assert.equal(t.state, 'FAILED');
    await sleep(70);
    assert.equal(sockets.length, 1, 'Initial handshake double-close must not trigger auto-reconnect');
    await t.dispose();
  }

  // 9d. Reliable unacked cleared on disconnect & superseded, preserved across transient transport_loss
  {
    const { FakeWebSocket, sockets, completeHandshake } = createFakeWebSocketHarness();
    const peerId = 'peer_k9d';
    const roomSecret = 'sec_k9d';
    const t = new TransportLayer({
      localPeerId: peerId,
      roomSecret,
      WebSocketImpl: FakeWebSocket,
      autoReconnect: true,
      reconnectBaseDelayMs: 25,
      heartbeatIntervalMs: 5000,
    });

    const p1 = t.connect('ws://127.0.0.1:9009/coop');
    await sleep(0);
    await completeHandshake(sockets[0], { peerId, roomSecret, sessionToken: 't1' });
    await p1;
    t.send({ wireType: 'REL_DISCONNECT', tag: 'drop_me' });
    await t.disconnect();

    const p2 = t.connect('ws://127.0.0.1:9009/coop');
    await sleep(0);
    await completeHandshake(sockets[1], { peerId, roomSecret, sessionToken: 't2' });
    await p2;
    await sleep(200);
    const leaked = sockets[1].sent.filter((s) => s.includes('REL_DISCONNECT'));
    assert.equal(leaked.length, 0, 'Unacked reliable message must be cleared on disconnect');

    // Now send reliable message and drop transiently -> preserved and retransmitted on gen 3
    t.send({ wireType: 'REL_TRANSIENT', tag: 'keep_me' });
    sockets[1].emitClose(1006, 'transient');
    assert.equal(await waitFor(() => sockets.length === 3, 1000, 5), true);
    await completeHandshake(sockets[2], { peerId, roomSecret, sessionToken: 't3' });
    assert.equal(
      await waitFor(() => sockets[2].sent.some((s) => s.includes('REL_TRANSIENT')), 1000, 15),
      true,
      'Unacked reliable message should retransmit after transient reconnect'
    );

    // Re-entrant disconnect inside onTransportReconnected stops subsequent listener
    let secondReconnectCalled = 0;
    t.onTransportReconnected(() => {
      t.disconnect('stop_on_reconnect');
    });
    t.onTransportReconnected(() => {
      secondReconnectCalled += 1;
    });
    sockets[2].emitClose(1006, 'drop_again');
    assert.equal(await waitFor(() => sockets.length === 4, 1000, 5), true);
    await completeHandshake(sockets[3], { peerId, roomSecret, sessionToken: 't4' });
    assert.equal(await waitFor(() => t.state === 'DISCONNECTED', 1000, 10), true);
    assert.equal(secondReconnectCalled, 0);

    await t.dispose();
  }

  // 9e. dispose() while connecting and while waiting for retry timer
  {
    const { FakeWebSocket, sockets } = createFakeWebSocketHarness();
    const t = new TransportLayer({
      localPeerId: 'peer_k9e',
      WebSocketImpl: FakeWebSocket,
      autoReconnect: true,
      reconnectBaseDelayMs: 30,
    });
    const p = t.connect('ws://127.0.0.1:9009/coop');
    await sleep(0);
    await t.dispose();
    await assert.rejects(p, (err) => err.code === 'DISPOSED');
    assert.equal(sockets[0].closeCalls, 1);
    assert.equal(t.state, 'DISCONNECTED');
  }
});
