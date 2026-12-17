#!/usr/bin/env node
/**
 * @file scripts/network/probe-room-reconnect.mjs
 * Turn 23 (WP-23AA / A11) real loopback RFC-6455 WebSocket drop and reconnect probe.
 *
 * Exercises two real TransportLayer clients connected to startLocalRelayServer on an
 * ephemeral 127.0.0.1 TCP port, destroys the guest TCP socket via
 * relay.forceDisconnectPeer while messages are in flight, verifies reconnection with a
 * strictly newer connection generation and fresh socket, proves the prior socket cannot
 * deliver frames after recovery, scrubs/blocks all credentials from output, and closes
 * every listener, socket, and timer inside finally.
 *
 * Modes:
 *   node scripts/network/probe-room-reconnect.mjs --self-check [--json]
 *   node scripts/network/probe-room-reconnect.mjs --loopback [options] [--json]
 *
 * Evidence boundary:
 *   Loopback TCP/WebSocket (127.0.0.1) evidence only. Does NOT certify physical device
 *   disconnect, carrier NAT, or browser-side radio loss.
 */

import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { TransportLayer } from '../../src/network/TransportLayer.js';
import {
  RELIABILITY_CHANNELS,
  Rfc6455FrameDecoder,
  WIRE_MESSAGE_TYPES,
  WIRE_PROTOCOL_VERSION,
  WS_GUID_RFC6455,
  deserializeWirePacket,
  encodeRfc6455Frame,
  serializeWirePacket,
} from '../../src/network/WireProtocol.js';
import { startLocalRelayServer } from './local-relay-server.mjs';

const PROBE_SCHEMA_VERSION = 1;
const CANONICAL_PEER_ID_RE = /^[A-Za-z][A-Za-z0-9_-]{1,63}$/;
const STRICT_UINT_RE = /^\d+$/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const FORBIDDEN_OUTPUT_KEY_RE =
  /token|secret|proof|nonce|password|passwd|cookie|authorization|credential|apikey|api_key|privatekey|private_key|claimkey|claim_key|passport/i;
const FORBIDDEN_BEARER_VALUE_RE = /\bbearer\s+[A-Za-z0-9._~+/=-]{8,}/i;
const EXPECTED_RECONNECT_EVENT_KEYS = Object.freeze(['generation', 'peerId', 'transportReady']);

const ALLOWED_OPTION_KEYS = new Set([
  'hostPeerId',
  'guestPeerId',
  'drops',
  'timeoutMs',
  'dropBlockMs',
  'reconnectBaseDelayMs',
  'reconnectMaxDelayMs',
  'maxReconnectAttempts',
  'connectTimeoutMs',
  'roomSecret',
  'dropMode',
  'simulateDrop',
  'startRelay',
]);

const LOOPBACK_ONLY_CLI_FLAGS = [
  'drops',
  'timeout-ms',
  'drop-block-ms',
  'reconnect-base-ms',
  'reconnect-max-ms',
  'max-reconnect-attempts',
  'connect-timeout-ms',
  'host-peer',
  'guest-peer',
];

const USAGE = [
  'Usage: node scripts/network/probe-room-reconnect.mjs [mode] [options]',
  '  --self-check                   Run 1-drop loopback probe plus guard rejection checks',
  '  --loopback                     Run real 127.0.0.1 WebSocket drop/reconnect probe',
  '  --drops <1..10>                Forced TCP drop rounds for --loopback (default: 2)',
  '  --timeout-ms <150..60000>      Total probe deadline in ms (default: 6000)',
  '  --drop-block-ms <0..1500>      Relay peer block duration per drop in ms (default: 120)',
  '  --reconnect-base-ms <20..500>  Transport reconnect base backoff in ms (default: 35)',
  '  --reconnect-max-ms <40..1000>  Transport reconnect max backoff in ms (default: 100)',
  '  --max-reconnect-attempts <n>   Max reconnect attempts 1..64 (default: 20)',
  '  --connect-timeout-ms <ms>      Per-attempt upgrade/handshake timeout 250..10000 (default: 2000)',
  '  --host-peer <id>               Canonical host peer ID (default: peer_host)',
  '  --guest-peer <id>              Canonical guest peer ID (default: peer_guest)',
  '  --json                         Emit machine-readable JSON output',
  '  --help                         Show this help text',
].join('\n');

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (seen.has(value)) {
    return value;
  }
  seen.add(value);
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    deepFreeze(value[keys[i]], seen);
  }
  return Object.freeze(value);
}

function createProbeError(reason, detail, extra = null) {
  const err = new Error(detail || reason);
  err.probeReason = reason;
  if (extra && typeof extra === 'object') {
    err.probeExtra = extra;
  }
  return err;
}

function readOwnEnumerableData(record, key) {
  if (!Object.prototype.hasOwnProperty.call(record, key)) {
    return { present: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(record, key);
  if (!desc || !desc.enumerable || !('value' in desc)) {
    throw createProbeError('invalid_option_accessor', `Option "${key}" must be an own enumerable data property`);
  }
  return { present: true, value: desc.value };
}

function validateSafeIntRange(value, field, min, max, fallback) {
  if (value === undefined) return fallback;
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw createProbeError('invalid_option_type', `Option "${field}" must be a safe integer`);
  }
  if (value < min || value > max) {
    throw createProbeError('invalid_option_range', `Option "${field}" must be within ${min}..${max}`);
  }
  return value === 0 ? 0 : value;
}

function validatePeerId(value, field, fallback) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !CANONICAL_PEER_ID_RE.test(value)) {
    throw createProbeError('invalid_peer_id', `Option "${field}" must be a canonical peer ID`);
  }
  return value;
}

function normalizeOptions(rawOptions) {
  if (rawOptions !== undefined && !isPlainRecord(rawOptions)) {
    throw createProbeError('invalid_options', 'Options must be a plain object');
  }
  const opts = rawOptions || {};
  const ownKeys = Reflect.ownKeys(opts);
  for (let i = 0; i < ownKeys.length; i += 1) {
    const key = ownKeys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) {
      throw createProbeError('invalid_option_key', 'Options contain a forbidden or symbol key');
    }
    const desc = Object.getOwnPropertyDescriptor(opts, key);
    if (!desc || !desc.enumerable || !('value' in desc)) {
      throw createProbeError('invalid_option_accessor', `Option "${key}" must be an own enumerable data property`);
    }
    if (!ALLOWED_OPTION_KEYS.has(key)) {
      throw createProbeError('unknown_option', `Unknown option "${key}"`);
    }
  }

  const simEntry = readOwnEnumerableData(opts, 'simulateDrop');
  if (simEntry.present) {
    throw createProbeError(
      'simulated_drop_forbidden',
      'Option "simulateDrop" is forbidden; real relay.forceDisconnectPeer() is required'
    );
  }

  const dropModeEntry = readOwnEnumerableData(opts, 'dropMode');
  const dropMode = dropModeEntry.value === undefined ? 'relay_force_disconnect' : dropModeEntry.value;
  if (dropMode !== 'relay_force_disconnect') {
    throw createProbeError(
      'simulated_drop_forbidden',
      'Only dropMode "relay_force_disconnect" is permitted'
    );
  }

  const hostPeerId = validatePeerId(readOwnEnumerableData(opts, 'hostPeerId').value, 'hostPeerId', 'peer_host');
  const guestPeerId = validatePeerId(readOwnEnumerableData(opts, 'guestPeerId').value, 'guestPeerId', 'peer_guest');
  if (hostPeerId === guestPeerId) {
    throw createProbeError('duplicate_peer_ids', 'hostPeerId and guestPeerId must be distinct');
  }

  const drops = validateSafeIntRange(readOwnEnumerableData(opts, 'drops').value, 'drops', 1, 10, 2);
  const timeoutMs = validateSafeIntRange(readOwnEnumerableData(opts, 'timeoutMs').value, 'timeoutMs', 150, 60000, 6000);
  const dropBlockMs = validateSafeIntRange(readOwnEnumerableData(opts, 'dropBlockMs').value, 'dropBlockMs', 0, 1500, 120);
  const reconnectBaseDelayMs = validateSafeIntRange(
    readOwnEnumerableData(opts, 'reconnectBaseDelayMs').value,
    'reconnectBaseDelayMs',
    20,
    500,
    35
  );
  const reconnectMaxDelayMs = validateSafeIntRange(
    readOwnEnumerableData(opts, 'reconnectMaxDelayMs').value,
    'reconnectMaxDelayMs',
    40,
    1000,
    Math.max(100, reconnectBaseDelayMs)
  );
  if (reconnectMaxDelayMs < reconnectBaseDelayMs) {
    throw createProbeError('invalid_option_range', 'reconnectMaxDelayMs must be >= reconnectBaseDelayMs');
  }
  const maxReconnectAttempts = validateSafeIntRange(
    readOwnEnumerableData(opts, 'maxReconnectAttempts').value,
    'maxReconnectAttempts',
    1,
    64,
    20
  );
  const connectTimeoutMs = validateSafeIntRange(
    readOwnEnumerableData(opts, 'connectTimeoutMs').value,
    'connectTimeoutMs',
    250,
    10000,
    2000
  );

  const secretEntry = readOwnEnumerableData(opts, 'roomSecret');
  let roomSecret;
  if (secretEntry.value === undefined) {
    roomSecret = `probe_room_${crypto.randomBytes(16).toString('hex')}`;
  } else {
    if (typeof secretEntry.value !== 'string' || secretEntry.value.length < 8 || secretEntry.value.length > 256) {
      throw createProbeError('invalid_room_secret', 'roomSecret must be a string of length 8..256');
    }
    roomSecret = secretEntry.value;
  }

  const startRelayEntry = readOwnEnumerableData(opts, 'startRelay');
  let startRelayFn = startLocalRelayServer;
  let customRelayFactory = false;
  if (startRelayEntry.value !== undefined) {
    if (typeof startRelayEntry.value !== 'function') {
      throw createProbeError('invalid_option_type', 'startRelay must be a function');
    }
    startRelayFn = startRelayEntry.value;
    customRelayFactory = startRelayEntry.value !== startLocalRelayServer;
  }

  return {
    hostPeerId,
    guestPeerId,
    drops,
    timeoutMs,
    dropBlockMs,
    reconnectBaseDelayMs,
    reconnectMaxDelayMs,
    maxReconnectAttempts,
    connectTimeoutMs,
    roomSecret,
    dropMode: 'relay_force_disconnect',
    startRelayFn,
    customRelayFactory,
  };
}

function trackSecret(secretSet, candidate) {
  if (typeof candidate !== 'string') return;
  const trimmed = candidate.trim();
  if (trimmed.length >= 6) {
    secretSet.add(trimmed);
  }
}

function redactText(text, secretSet) {
  let out = String(text ?? '');
  for (const secret of secretSet) {
    if (out.includes(secret)) {
      out = out.split(secret).join('[REDACTED]');
    }
  }
  out = out.replace(FORBIDDEN_BEARER_VALUE_RE, 'Bearer [REDACTED]');
  return out;
}

function inspectReportForCredentials(root, secretSet) {
  const seen = new WeakSet();
  const stack = [root];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (cur === null || cur === undefined) continue;
    if (typeof cur === 'string') {
      for (const secret of secretSet) {
        if (cur.includes(secret)) {
          return { ok: false, kind: 'forbidden_value' };
        }
      }
      if (FORBIDDEN_BEARER_VALUE_RE.test(cur)) {
        return { ok: false, kind: 'forbidden_bearer' };
      }
      continue;
    }
    if (typeof cur !== 'object') continue;
    if (seen.has(cur)) continue;
    seen.add(cur);
    if (Array.isArray(cur)) {
      for (let i = 0; i < cur.length; i += 1) {
        stack.push(cur[i]);
      }
      continue;
    }
    const keys = Object.keys(cur);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (FORBIDDEN_OUTPUT_KEY_RE.test(key)) {
        return { ok: false, kind: 'forbidden_key' };
      }
      stack.push(cur[key]);
    }
  }
  return { ok: true };
}

function assertNoCredentialsInReport(report, secretSet) {
  const check = inspectReportForCredentials(report, secretSet);
  if (!check.ok) {
    throw createProbeError('credential_leak_detected', `Credential guard blocked output (${check.kind})`);
  }
}

function incrementCounter(mapObj, key) {
  const label = typeof key === 'string' && key ? key : 'UNKNOWN';
  mapObj[label] = (mapObj[label] || 0) + 1;
}

function sortCounterObject(mapObj) {
  const sorted = {};
  const keys = Object.keys(mapObj).sort();
  for (let i = 0; i < keys.length; i += 1) {
    sorted[keys[i]] = mapObj[keys[i]];
  }
  return sorted;
}

function installSimulatedDropTrap(transport, onAttempt) {
  const descriptor = Object.getOwnPropertyDescriptor(transport, 'simulateUnderlyingSocketDrop');
  const hadOwn = descriptor !== undefined;
  Object.defineProperty(transport, 'simulateUnderlyingSocketDrop', {
    configurable: true,
    enumerable: false,
    writable: false,
    value: function blockedSimulatedSocketDrop() {
      if (typeof onAttempt === 'function') {
        onAttempt();
      }
      throw createProbeError(
        'simulated_drop_forbidden',
        'simulateUnderlyingSocketDrop() is forbidden; use relay.forceDisconnectPeer() on a real loopback socket'
      );
    },
  });
  return () => {
    try {
      if (hadOwn && descriptor) {
        Object.defineProperty(transport, 'simulateUnderlyingSocketDrop', descriptor);
      } else {
        delete transport.simulateUnderlyingSocketDrop;
      }
    } catch (_err) {
      // Ignore cleanup restoration error
    }
  };
}

function captureWireMetadata(raw, secretSet, wireTypeCounts) {
  try {
    const parsed = deserializeWirePacket(raw);
    if (!parsed || !parsed.ok || !isPlainRecord(parsed.packet)) {
      incrementCounter(wireTypeCounts, 'UNPARSED');
      return;
    }
    const pkt = parsed.packet;
    incrementCounter(wireTypeCounts, typeof pkt.wireType === 'string' ? pkt.wireType : 'UNKNOWN');
    if (typeof pkt.nonce === 'string') trackSecret(secretSet, pkt.nonce);
    if (typeof pkt.proof === 'string') trackSecret(secretSet, pkt.proof);
    if (typeof pkt.sessionToken === 'string') trackSecret(secretSet, pkt.sessionToken);
    if (typeof pkt.reconnectToken === 'string') trackSecret(secretSet, pkt.reconnectToken);
  } catch (_err) {
    incrementCounter(wireTypeCounts, 'UNPARSED');
  }
}

function createObservedWebSocketTracker(roleLabel, secretSet) {
  const records = [];
  const rawInstances = [];
  const wireTypesSent = {};
  const wireTypesReceived = {};
  const httpRejectStatuses = [];

  /**
   * Real RFC-6455 WebSocket client over node:http (agent: false) + node:crypto reusing
   * WireProtocol.js framing. Using agent: false prevents Node 22's undici global WebSocket
   * pool from keeping a 0-byte spare TCP connection open for ~4s after HTTP 503 rejections,
   * which would otherwise delay local-relay-server.close() (which lacks closeAllConnections).
   */
  class ObservedLoopbackWebSocket {
    constructor(url) {
      const socketId = records.length + 1;
      this.url = String(url || '');
      this.binaryType = 'arraybuffer';
      this._readyState = 0; // 0=CONNECTING, 1=OPEN, 2=CLOSING, 3=CLOSED
      this._closed = false;
      this._rawSocket = null;
      this._req = null;
      this._listeners = { open: new Set(), message: new Set(), close: new Set(), error: new Set() };

      const record = {
        socketId,
        role: roleLabel,
        opened: false,
        closed: false,
        closeCode: null,
        closeWasClean: null,
        errorCount: 0,
        httpRejectStatus: null,
        localPort: null,
        remotePort: null,
        remoteAddress: null,
        bytesRead: 0,
        bytesWritten: 0,
        rawSocketDestroyed: false,
        framesSent: 0,
        framesReceived: 0,
        addedCounts: { open: 0, message: 0, close: 0, error: 0 },
        removedCounts: { open: 0, message: 0, close: 0, error: 0 },
        activeListeners: { open: new Set(), message: new Set(), close: new Set(), error: new Set() },
        everListeners: { open: new Set(), message: new Set(), close: new Set(), error: new Set() },
        instance: this,
      };
      records.push(record);
      rawInstances.push(this);
      this._probeRecord = record;

      let parsed;
      try {
        parsed = new URL(this.url);
      } catch (_err) {
        throw createProbeError('invalid_relay_endpoint', 'WebSocket URL is invalid');
      }

      const secKey = crypto.randomBytes(16).toString('base64');
      const expectedAccept = crypto
        .createHash('sha1')
        .update(secKey + WS_GUID_RFC6455)
        .digest('base64');

      const emitEvent = (type, evt) => {
        const fns = Array.from(this._listeners[type]);
        for (let i = 0; i < fns.length; i += 1) {
          fns[i](evt);
        }
      };

      const finishClose = (code, reason, wasClean) => {
        if (this._closed) return;
        this._closed = true;
        this._readyState = 3;
        if (this._rawSocket) {
          record.bytesRead = this._rawSocket.bytesRead || record.bytesRead;
          record.bytesWritten = this._rawSocket.bytesWritten || record.bytesWritten;
          record.rawSocketDestroyed = this._rawSocket.destroyed === true;
        } else {
          record.rawSocketDestroyed = true;
        }
        record.closed = true;
        record.closeCode = code;
        record.closeWasClean = Boolean(wasClean);
        const closeFns = Array.from(this._listeners.close);
        this._listeners.open.clear();
        this._listeners.message.clear();
        this._listeners.close.clear();
        this._listeners.error.clear();
        const evt = { code, reason: String(reason || ''), wasClean: Boolean(wasClean) };
        for (let i = 0; i < closeFns.length; i += 1) {
          closeFns[i](evt);
        }
      };
      this._finishClose = finishClose;

      const req = http.request({
        hostname: parsed.hostname || '127.0.0.1',
        port: Number(parsed.port) || 80,
        path: `${parsed.pathname || '/'}${parsed.search || ''}`,
        method: 'GET',
        agent: false,
        headers: {
          Connection: 'Upgrade',
          Upgrade: 'websocket',
          'Sec-WebSocket-Version': '13',
          'Sec-WebSocket-Key': secKey,
        },
      });
      this._req = req;

      req.on('upgrade', (res, socket, head) => {
        this._req = null;
        this._rawSocket = socket;
        record.localPort = typeof socket.localPort === 'number' ? socket.localPort : null;
        record.remotePort = typeof socket.remotePort === 'number' ? socket.remotePort : null;
        record.remoteAddress = typeof socket.remoteAddress === 'string' ? socket.remoteAddress : null;

        if (this._closed) {
          socket.destroy();
          record.rawSocketDestroyed = true;
          return;
        }

        const acceptHeader = String(res.headers['sec-websocket-accept'] || '').trim();
        if (acceptHeader !== expectedAccept) {
          record.errorCount += 1;
          socket.destroy();
          emitEvent('error', new Error('INVALID_WEBSOCKET_ACCEPT_KEY'));
          finishClose(1002, 'invalid_accept', false);
          return;
        }

        socket.setNoDelay(true);
        const decoder = new Rfc6455FrameDecoder();
        this._readyState = 1;
        record.opened = true;

        const processFrames = (frames) => {
          for (let i = 0; i < frames.length; i += 1) {
            if (this._closed) return;
            const frame = frames[i];
            if (frame.opcode === 0x8) {
              let closeCode = 1000;
              let closeReason = 'peer_close_frame';
              if (frame.payload && frame.payload.byteLength >= 2) {
                closeCode = (frame.payload[0] << 8) | frame.payload[1];
                closeReason =
                  frame.payload.byteLength > 2
                    ? new TextDecoder().decode(frame.payload.subarray(2))
                    : '';
              }
              try {
                if (!socket.destroyed) {
                  socket.end(encodeRfc6455Frame(new Uint8Array(0), { opcode: 0x8, mask: true }));
                }
              } catch (_e) {
                // Ignore close-frame write error
              }
              socket.destroy();
              finishClose(closeCode, closeReason, true);
              return;
            }
            if (frame.opcode === 0x9) {
              if (!this._closed && !socket.destroyed) {
                socket.write(encodeRfc6455Frame(frame.payload, { opcode: 0xa, mask: true }));
              }
              continue;
            }
            if (frame.opcode === 0x1 || frame.opcode === 0x2) {
              const data = frame.text !== null ? frame.text : frame.payload;
              record.framesReceived += 1;
              captureWireMetadata(data, secretSet, wireTypesReceived);
              emitEvent('message', { data });
            }
          }
        };

        socket.on('data', (chunk) => {
          if (this._closed) return;
          try {
            const decoded = decoder.pushChunk(chunk);
            if (decoded.length > 0) processFrames(decoded);
          } catch (err) {
            record.errorCount += 1;
            emitEvent('error', err);
            socket.destroy();
            finishClose(1002, 'protocol_error', false);
          }
        });
        socket.on('end', () => {
          // Per RFC 6455, TCP FIN without a Close frame is abnormal closure (1006).
          if (!socket.destroyed) socket.destroy();
          finishClose(1006, 'socket_closed', false);
        });
        socket.on('close', () => {
          finishClose(1006, 'socket_closed', false);
        });
        socket.on('error', (err) => {
          if (this._closed) return;
          record.errorCount += 1;
          emitEvent('error', err);
        });

        emitEvent('open', {});

        if (head && head.byteLength > 0 && !this._closed) {
          try {
            const initialFrames = decoder.pushChunk(head);
            if (initialFrames.length > 0) processFrames(initialFrames);
          } catch (_err) {
            // Ignore malformed upgrade head
          }
        }
      });

      req.on('response', (res) => {
        this._req = null;
        const statusCode = Number(res.statusCode) || 0;
        record.httpRejectStatus = statusCode;
        httpRejectStatuses.push(statusCode);
        res.resume();
        try {
          res.socket?.destroy();
        } catch (_e) {
          // Ignore response socket destroy error
        }
        if (this._closed) return;
        record.errorCount += 1;
        const authRejected = statusCode === 401 || statusCode === 403;
        const err = new Error(`HTTP_UPGRADE_REJECTED_${statusCode}`);
        err.statusCode = statusCode;
        err.authRejected = authRejected;
        emitEvent('error', err);
        finishClose(1006, `http_${statusCode}`, false);
      });

      req.on('error', (err) => {
        this._req = null;
        if (this._closed) return;
        record.errorCount += 1;
        emitEvent('error', err);
        finishClose(1006, 'connect_error', false);
      });

      req.end();
    }

    get readyState() {
      if (this._closed) return 3;
      if (this._rawSocket && this._rawSocket.destroyed) return 3;
      return this._readyState;
    }

    addEventListener(type, listener) {
      if (this._closed) return;
      const rec = this._probeRecord;
      if (rec && typeof listener === 'function' && Object.prototype.hasOwnProperty.call(this._listeners, type)) {
        this._listeners[type].add(listener);
        rec.addedCounts[type] += 1;
        rec.activeListeners[type].add(listener);
        rec.everListeners[type].add(listener);
      }
    }

    removeEventListener(type, listener) {
      const rec = this._probeRecord;
      if (rec && typeof listener === 'function' && Object.prototype.hasOwnProperty.call(this._listeners, type)) {
        this._listeners[type].delete(listener);
        rec.removedCounts[type] += 1;
        rec.activeListeners[type].delete(listener);
      }
    }

    send(data) {
      if (this._closed || this._readyState !== 1 || !this._rawSocket || this._rawSocket.destroyed) {
        return false;
      }
      const rec = this._probeRecord;
      if (rec) {
        rec.framesSent += 1;
        captureWireMetadata(data, secretSet, wireTypesSent);
      }
      const opcode = typeof data === 'string' ? 0x1 : 0x2;
      return this._rawSocket.write(encodeRfc6455Frame(data, { opcode, mask: true }));
    }

    probeRawSend(data) {
      // Only transmits if the underlying OS socket is still undestroyed; if closed, returns false.
      if (!this._rawSocket || this._rawSocket.destroyed || this._readyState !== 1) {
        return false;
      }
      const opcode = typeof data === 'string' ? 0x1 : 0x2;
      return this._rawSocket.write(encodeRfc6455Frame(data, { opcode, mask: true }));
    }

    close(code = 1000, reason = 'local_close') {
      if (this._closed) return;
      if (this._req) {
        try {
          this._req.destroy();
        } catch (_e) {
          // Ignore pending request destroy error
        }
        this._req = null;
      }
      const sock = this._rawSocket;
      if (sock && !sock.destroyed) {
        try {
          if (this._readyState === 1) {
            sock.write(encodeRfc6455Frame(new Uint8Array(0), { opcode: 0x8, mask: true }));
            sock.end();
          }
        } catch (_e) {
          // Ignore teardown write error
        }
        sock.destroy();
      }
      this._finishClose(code, reason, code === 1000);
    }

    destroyImmediately() {
      if (this._req) {
        try {
          this._req.destroy();
        } catch (_e) {
          // Ignore destroy error
        }
        this._req = null;
      }
      if (this._rawSocket && !this._rawSocket.destroyed) {
        try {
          this._rawSocket.destroy();
        } catch (_e) {
          // Ignore destroy error
        }
      }
      if (!this._closed && typeof this._finishClose === 'function') {
        this._finishClose(1006, 'forced_cleanup', false);
      } else {
        this._probeRecord.rawSocketDestroyed = true;
      }
    }
  }

  return {
    Ctor: ObservedLoopbackWebSocket,
    records,
    rawInstances,
    wireTypesSent,
    wireTypesReceived,
    httpRejectStatuses,
    getLatestOpenedRecord() {
      for (let i = records.length - 1; i >= 0; i -= 1) {
        if (records[i].opened) return records[i];
      }
      return null;
    },
    getDistinctOpenedIds() {
      return records.filter((r) => r.opened).map((r) => r.socketId);
    },
    countOpenRemaining() {
      let open = 0;
      for (let i = 0; i < rawInstances.length; i += 1) {
        const rs = rawInstances[i].readyState;
        if (rs === 0 || rs === 1) open += 1;
      }
      return open;
    },
    forceCloseLingering() {
      for (let i = 0; i < rawInstances.length; i += 1) {
        try {
          rawInstances[i].destroyImmediately();
        } catch (_err) {
          // Ignore teardown close error
        }
      }
    },
  };
}

function readSafeRelayStats(relay) {
  if (!relay || typeof relay.getStats !== 'function') {
    throw createProbeError('missing_socket_evidence', 'Relay handle is missing getStats()');
  }
  const stats = relay.getStats();
  if (!stats || typeof stats !== 'object') {
    throw createProbeError('missing_socket_evidence', 'Relay getStats() returned an invalid record');
  }
  const port = stats.port;
  const totalFramesRouted = stats.totalFramesRouted;
  const challengeSuccessCount = stats.challengeSuccessCount;
  const forcedDropsExecuted = stats.forcedDropsExecuted;
  const connectedPeers = Array.isArray(stats.connectedPeers) ? stats.connectedPeers.map(String).sort() : null;
  if (
    !Number.isSafeInteger(port) ||
    !Number.isSafeInteger(totalFramesRouted) ||
    !Number.isSafeInteger(challengeSuccessCount) ||
    !Number.isSafeInteger(forcedDropsExecuted) ||
    connectedPeers === null
  ) {
    throw createProbeError('missing_socket_evidence', 'Relay getStats() is missing required integer counters');
  }
  return {
    port,
    totalFramesRouted,
    challengeSuccessCount,
    forcedDropsExecuted,
    connectedPeers,
  };
}

function validateRelayHandle(relay) {
  if (!relay || typeof relay !== 'object') {
    throw createProbeError('invalid_relay_handle', 'startRelay must return a relay handle object');
  }
  if (
    typeof relay.close !== 'function' ||
    typeof relay.forceDisconnectPeer !== 'function' ||
    typeof relay.setBlockPeer !== 'function' ||
    typeof relay.getConnectedPeerIds !== 'function' ||
    typeof relay.getStats !== 'function'
  ) {
    throw createProbeError('invalid_relay_handle', 'Relay handle is missing required control methods');
  }
  if (relay.host !== '127.0.0.1') {
    throw createProbeError('invalid_relay_endpoint', 'Relay host must be 127.0.0.1');
  }
  if (!Number.isSafeInteger(relay.port) || relay.port < 1 || relay.port > 65535) {
    throw createProbeError('invalid_relay_endpoint', 'Relay must bind an ephemeral TCP port in 1..65535');
  }
  if (typeof relay.endpointUrl !== 'string' || !relay.endpointUrl) {
    throw createProbeError('invalid_relay_endpoint', 'Relay endpointUrl must be a non-empty ws:// URL');
  }
  let parsed;
  try {
    parsed = new URL(relay.endpointUrl);
  } catch (_err) {
    throw createProbeError('invalid_relay_endpoint', 'Relay endpointUrl is not a valid URL');
  }
  if (
    parsed.protocol !== 'ws:' ||
    parsed.hostname !== '127.0.0.1' ||
    Number(parsed.port) !== relay.port ||
    parsed.username !== '' ||
    parsed.password !== ''
  ) {
    throw createProbeError('invalid_relay_endpoint', 'Relay endpointUrl must target ws://127.0.0.1:<port> without userinfo');
  }
  return { port: relay.port, endpointUrl: relay.endpointUrl };
}

function probeRelayHttpHealth(port, timeoutMs, activeHttpRequests) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: '/',
        method: 'GET',
        agent: false,
        headers: { Connection: 'close' },
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          activeHttpRequests.delete(req);
          const statusCode = Number(res.statusCode) || 0;
          if (statusCode !== 200) {
            reject(createProbeError('missing_socket_evidence', `Relay HTTP health probe returned status ${statusCode}`));
            return;
          }
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            resolve({
              statusCode,
              ok: body?.ok === true,
              protocol: typeof body?.protocol === 'string' ? body.protocol : '',
              connectedPeers: Array.isArray(body?.connectedPeers) ? body.connectedPeers.map(String).sort() : [],
            });
          } catch (_err) {
            reject(createProbeError('missing_socket_evidence', 'Relay HTTP health probe returned invalid JSON'));
          }
        });
        res.on('error', (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          activeHttpRequests.delete(req);
          reject(createProbeError('missing_socket_evidence', `Relay HTTP health response error: ${err.message}`));
        });
      }
    );
    activeHttpRequests.add(req);
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      activeHttpRequests.delete(req);
      try {
        req.destroy();
      } catch (_err) {
        // Ignore abort error
      }
      reject(createProbeError('probe_timeout', 'Relay HTTP health probe timed out'));
    }, Math.max(1, timeoutMs));
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      activeHttpRequests.delete(req);
      reject(createProbeError('missing_socket_evidence', `Relay HTTP health probe failed: ${err.code || err.message}`));
    });
    req.end();
  });
}

function summarizeTransportFrames(transport, receivedByWireType) {
  const t = transport.telemetry;
  return {
    sent: t.packetsSent,
    received: t.packetsReceived,
    acked: t.packetsAcked,
    retransmitted: t.packetsRetransmitted,
    duplicatesFiltered: t.duplicatePacketsFiltered,
    simulatedOutboundDrops: t.packetsDroppedOutboundSimulated,
    simulatedInboundDrops: t.packetsDroppedInboundSimulated,
    receivedByWireType: sortCounterObject(receivedByWireType),
  };
}

function countTag(tagMap, tag) {
  return tagMap.get(tag) || 0;
}

function recordTag(tagMap, tag) {
  if (typeof tag === 'string' && tag) {
    tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
  }
}

async function runWithTimeoutGuard(promiseFactory, timeoutMs, timeoutLabel) {
  let timer = null;
  try {
    return await Promise.race([
      Promise.resolve().then(promiseFactory),
      new Promise((_resolve, reject) => {
        timer = setTimeout(() => {
          reject(createProbeError('cleanup_timeout', timeoutLabel));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
  }
}

/**
 * Runs a real 127.0.0.1 loopback WebSocket forced-drop and reconnect probe between
 * two TransportLayer clients over startLocalRelayServer.
 *
 * Consumer: CLI (`--loopback` / `--self-check`) and WP-23AY (`scripts/network/replay-resident-room.mjs`).
 *
 * @param {object} [rawOptions]
 * @returns {Promise<Readonly<object>>}
 */
export async function runRoomReconnectProbe(rawOptions = {}) {
  const startedAtMs = Date.now();
  const secretSet = new Set();
  const activeTimers = new Set();
  const activeHttpRequests = new Set();
  const unsubscribers = [];
  const restoreTraps = [];
  const cleanupErrors = [];

  let config = null;
  let relay = null;
  let host = null;
  let guest = null;
  let hostTracker = null;
  let guestTracker = null;
  let relayClosed = false;
  let hostDisposed = false;
  let guestDisposed = false;
  let simulatedDropAttempted = false;
  let observedRelayPort = null;

  const clearTrackedTimer = (timer) => {
    clearTimeout(timer);
    activeTimers.delete(timer);
  };

  const trackTimeout = (fn, ms) => {
    const timer = setTimeout(() => {
      activeTimers.delete(timer);
      fn();
    }, Math.max(1, ms));
    activeTimers.add(timer);
    return timer;
  };

  const cleanup = {
    guestDisposed: false,
    hostDisposed: false,
    relayClosed: false,
    openSocketsRemaining: 0,
    cleanupErrors: [],
  };
  let successReport = null;
  let failureReport = null;

  try {
    config = normalizeOptions(rawOptions);
    trackSecret(secretSet, config.roomSecret);

    const deadlineMs = startedAtMs + config.timeoutMs;
    const remainingMs = (step) => {
      const left = deadlineMs - Date.now();
      if (left <= 0) {
        throw createProbeError('probe_timeout', `Probe exceeded timeoutMs (${config.timeoutMs}ms) during ${step}`);
      }
      return left;
    };

    const raceDeadline = (promise, step) => {
      const left = remainingMs(step);
      return new Promise((resolve, reject) => {
        let settled = false;
        const timer = trackTimeout(() => {
          if (settled) return;
          settled = true;
          reject(createProbeError('probe_timeout', `Probe exceeded timeoutMs (${config.timeoutMs}ms) during ${step}`));
        }, left);
        Promise.resolve(promise).then(
          (val) => {
            if (settled) return;
            settled = true;
            clearTrackedTimer(timer);
            resolve(val);
          },
          (err) => {
            if (settled) return;
            settled = true;
            clearTrackedTimer(timer);
            reject(err);
          }
        );
      });
    };

    const sleepBounded = async (ms, step) => {
      if (ms <= 0) {
        remainingMs(step);
        return;
      }
      const left = remainingMs(step);
      if (ms >= left) {
        await new Promise((_resolve, reject) => {
          trackTimeout(() => {
            reject(createProbeError('probe_timeout', `Probe exceeded timeoutMs (${config.timeoutMs}ms) during ${step}`));
          }, left);
        });
        return;
      }
      await new Promise((resolve) => {
        trackTimeout(resolve, ms);
      });
    };

    const waitFor = async (predicate, step, pollMs = 10) => {
      while (!predicate()) {
        const left = remainingMs(step);
        await new Promise((resolve) => {
          trackTimeout(resolve, Math.min(pollMs, left));
        });
      }
    };

    try {
      relay = await raceDeadline(
        Promise.resolve().then(() =>
          config.startRelayFn({
            host: '127.0.0.1',
            port: 0,
            roomSecret: config.roomSecret,
          })
        ),
        'start_relay'
      );
    } catch (err) {
      if (err && err.probeReason) throw err;
      const code = err && typeof err.code === 'string' ? err.code : '';
      throw createProbeError(
        'relay_listen_failed',
        `Failed to start local loopback relay${code ? ` (${code})` : ''}`
      );
    }

    const validatedRelay = validateRelayHandle(relay);
    observedRelayPort = validatedRelay.port;
    const relayStatsInit = readSafeRelayStats(relay);
    if (relayStatsInit.port !== validatedRelay.port) {
      throw createProbeError('invalid_relay_endpoint', 'Relay stats port does not match relay.port');
    }

    hostTracker = createObservedWebSocketTracker('host', secretSet);
    guestTracker = createObservedWebSocketTracker('guest', secretSet);

    host = new TransportLayer({
      localPeerId: config.hostPeerId,
      roomSecret: config.roomSecret,
      WebSocketImpl: hostTracker.Ctor,
      autoReconnect: false,
      connectTimeoutMs: config.connectTimeoutMs,
      heartbeatIntervalMs: 30000,
      promoteToConnectedOnHandshake: false,
      latencyMs: 0,
      jitterMs: 0,
      packetLossRate: 0,
      seed: 'wp23aa_host',
    });

    guest = new TransportLayer({
      localPeerId: config.guestPeerId,
      roomSecret: config.roomSecret,
      WebSocketImpl: guestTracker.Ctor,
      autoReconnect: true,
      maxReconnectAttempts: config.maxReconnectAttempts,
      reconnectBaseDelayMs: config.reconnectBaseDelayMs,
      reconnectMaxDelayMs: config.reconnectMaxDelayMs,
      connectTimeoutMs: config.connectTimeoutMs,
      heartbeatIntervalMs: 30000,
      promoteToConnectedOnHandshake: false,
      latencyMs: 0,
      jitterMs: 0,
      packetLossRate: 0,
      seed: 'wp23aa_guest',
    });

    restoreTraps.push(
      installSimulatedDropTrap(host, () => {
        simulatedDropAttempted = true;
      })
    );
    restoreTraps.push(
      installSimulatedDropTrap(guest, () => {
        simulatedDropAttempted = true;
      })
    );

    if (
      host.state !== 'DISCONNECTED' ||
      host.phase !== 'disconnected' ||
      guest.state !== 'DISCONNECTED' ||
      guest.phase !== 'disconnected'
    ) {
      throw createProbeError('pre_connect_state_invalid', 'Clients must start in DISCONNECTED / disconnected state');
    }

    let hostGen = 0;
    let guestGen = 0;
    const hostGenHistory = [];
    const guestGenHistory = [];
    let hostLastReason = null;
    let guestLastReason = null;
    const hostReceivedByWireType = {};
    const guestReceivedByWireType = {};
    const hostTags = new Map();
    const guestTags = new Map();
    const leaveNotices = [];
    const reconnectEvents = [];
    const resumeReqHandled = new Set();

    let activeDropRound = 0;
    let sawReconnectingForRound = false;
    let sessionClearedAtReconnecting = false;
    let offlineSendReturnForRound = null;
    let hostReliableSentCount = 0;
    let guestReliableSentCount = 0;

    unsubscribers.push(
      host.onStateChange((nextState, _prevState, meta) => {
        hostGen = typeof meta?.generation === 'number' ? meta.generation : hostGen;
        hostLastReason = typeof meta?.reason === 'string' ? meta.reason : null;
        if (hostGenHistory[hostGenHistory.length - 1] !== hostGen && hostGen > 0) {
          hostGenHistory.push(hostGen);
        }
      })
    );

    unsubscribers.push(
      guest.onStateChange((nextState, _prevState, meta) => {
        guestGen = typeof meta?.generation === 'number' ? meta.generation : guestGen;
        guestLastReason = typeof meta?.reason === 'string' ? meta.reason : null;
        if (guestGenHistory[guestGenHistory.length - 1] !== guestGen && guestGen > 0) {
          guestGenHistory.push(guestGen);
        }
        if (nextState === 'RECONNECTING' && activeDropRound > 0 && !sawReconnectingForRound) {
          sawReconnectingForRound = true;
          sessionClearedAtReconnecting = guest.sessionToken === null;
          offlineSendReturnForRound = guest.send(
            {
              wireType: 'PROBE_OFFLINE_BLOCKED',
              round: activeDropRound,
              tag: `offline_r${activeDropRound}`,
            },
            {
              channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
              targetPeerId: config.hostPeerId,
            }
          );
        }
      })
    );

    unsubscribers.push(
      host.onMessage((pkt) => {
        incrementCounter(hostReceivedByWireType, pkt?.wireType);
        recordTag(hostTags, pkt?.tag);
        if (pkt?.wireType === WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE && pkt?.peerId === config.guestPeerId) {
          leaveNotices.push({
            round: activeDropRound,
            preserveSession: pkt.preserveSession === true,
          });
        }
        if (pkt?.wireType === 'PROBE_RESUME_REQ' && typeof pkt?.tag === 'string' && !resumeReqHandled.has(pkt.tag)) {
          resumeReqHandled.add(pkt.tag);
          const seq = host.send(
            {
              wireType: 'PROBE_RESUME_ACK',
              round: pkt.round,
              tag: `resume_ack_r${pkt.round}`,
            },
            {
              channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
              targetPeerId: config.guestPeerId,
            }
          );
          if (seq > 0) hostReliableSentCount += 1;
        }
      })
    );

    unsubscribers.push(
      guest.onMessage((pkt) => {
        incrementCounter(guestReceivedByWireType, pkt?.wireType);
        recordTag(guestTags, pkt?.tag);
      })
    );

    unsubscribers.push(
      guest.onTransportReconnected((evt) => {
        if (evt && typeof evt === 'object' && typeof evt.generation === 'number') {
          guestGen = evt.generation;
          if (guestGenHistory[guestGenHistory.length - 1] !== guestGen) {
            guestGenHistory.push(guestGen);
          }
        }
        const ownKeys = evt && typeof evt === 'object' ? Object.keys(evt).sort() : [];
        const hasSessionField = Boolean(evt && typeof evt === 'object' && 'sessionToken' in evt);
        if (hasSessionField && typeof evt.sessionToken === 'string') {
          trackSecret(secretSet, evt.sessionToken);
        }
        reconnectEvents.push({
          round: activeDropRound,
          peerId: typeof evt?.peerId === 'string' ? evt.peerId : '',
          generation: typeof evt?.generation === 'number' ? evt.generation : 0,
          transportReady: evt?.transportReady === true,
          eventKeys: ownKeys,
          omittedSessionField: !hasSessionField,
          stateAtCallback: guest.state,
        });
      })
    );

    await raceDeadline(host.connect(validatedRelay.endpointUrl), 'host_connect');
    const hostInitialState = host.state;
    const hostInitialSession = host.sessionToken;
    trackSecret(secretSet, hostInitialSession);
    if (hostInitialState !== 'HANDSHAKING' || typeof hostInitialSession !== 'string' || hostInitialSession.length < 8) {
      throw createProbeError('missing_handshake_evidence', 'Host did not complete challenge handshake cleanly');
    }
    host.notifySessionPhase('CONNECTED', 'connected');

    await raceDeadline(guest.connect(validatedRelay.endpointUrl), 'guest_connect');
    const guestInitialState = guest.state;
    const guestInitialPhaseHistory = [...guest.phaseHistory];
    let currentGuestSession = guest.sessionToken;
    trackSecret(secretSet, currentGuestSession);
    if (guestInitialState !== 'HANDSHAKING' || typeof currentGuestSession !== 'string' || currentGuestSession.length < 8) {
      throw createProbeError('missing_handshake_evidence', 'Guest did not complete challenge handshake cleanly');
    }
    guest.notifySessionPhase('CONNECTED', 'connected');

    const hostInitialGen = hostGen;
    const guestInitialGen = guestGen;
    if (hostInitialGen !== 1 || guestInitialGen !== 1) {
      throw createProbeError('invalid_generation_evidence', 'Expected initial connection generation 1 for both clients');
    }

    const hostInitialSock = hostTracker.getLatestOpenedRecord();
    const guestInitialSock = guestTracker.getLatestOpenedRecord();
    if (
      !hostInitialSock ||
      !guestInitialSock ||
      hostInitialSock.remoteAddress !== '127.0.0.1' ||
      hostInitialSock.remotePort !== validatedRelay.port ||
      guestInitialSock.remoteAddress !== '127.0.0.1' ||
      guestInitialSock.remotePort !== validatedRelay.port ||
      !Number.isSafeInteger(hostInitialSock.localPort) ||
      !Number.isSafeInteger(guestInitialSock.localPort)
    ) {
      throw createProbeError('missing_socket_evidence', 'Expected real loopback TCP socket metadata for host and guest');
    }

    const statsAfterConnect = readSafeRelayStats(relay);
    if (statsAfterConnect.challengeSuccessCount < 2) {
      throw createProbeError('missing_handshake_evidence', 'Relay challengeSuccessCount did not reach 2 after initial connect');
    }
    const rawConnectedPeersInitial = relay.getConnectedPeerIds();
    const connectedPeersInitial = Array.isArray(rawConnectedPeersInitial)
      ? rawConnectedPeersInitial.map(String).sort()
      : null;
    const expectedPeersSorted = [config.hostPeerId, config.guestPeerId].sort();
    if (
      connectedPeersInitial === null ||
      connectedPeersInitial.length !== 2 ||
      connectedPeersInitial[0] !== expectedPeersSorted[0] ||
      connectedPeersInitial[1] !== expectedPeersSorted[1]
    ) {
      throw createProbeError('missing_socket_evidence', 'Relay connected peer list does not match both connected clients');
    }

    const httpHealth = await probeRelayHttpHealth(validatedRelay.port, remainingMs('http_health_probe'), activeHttpRequests);
    if (
      !httpHealth.ok ||
      httpHealth.protocol !== WIRE_PROTOCOL_VERSION ||
      httpHealth.connectedPeers.join(',') !== expectedPeersSorted.join(',')
    ) {
      throw createProbeError('missing_socket_evidence', 'Relay HTTP health response did not confirm live loopback peers');
    }

    const prePingTag = 'pre_drop_ping';
    const prePongTag = 'pre_drop_pong';
    if (
      host.send(
        { wireType: 'PROBE_PRE_DROP_PING', tag: prePingTag },
        { channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED, targetPeerId: config.guestPeerId }
      ) > 0
    ) {
      hostReliableSentCount += 1;
    }
    await waitFor(() => countTag(guestTags, prePingTag) === 1, 'pre_drop_ping');

    if (
      guest.send(
        { wireType: 'PROBE_PRE_DROP_PONG', tag: prePongTag },
        { channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED, targetPeerId: config.hostPeerId }
      ) > 0
    ) {
      guestReliableSentCount += 1;
    }
    await waitFor(() => countTag(hostTags, prePongTag) === 1, 'pre_drop_pong');
    await waitFor(
      () => host.telemetry.packetsAcked >= hostReliableSentCount && guest.telemetry.packetsAcked >= guestReliableSentCount,
      'pre_drop_acks'
    );

    const handshakeRounds = [];
    const frameRounds = [];
    const staleChecks = [];

    for (let round = 1; round <= config.drops; round += 1) {
      activeDropRound = round;
      sawReconnectingForRound = false;
      sessionClearedAtReconnecting = false;
      offlineSendReturnForRound = null;

      const statsBeforeDrop = readSafeRelayStats(relay);
      const oldSocketRec = guestTracker.getLatestOpenedRecord();
      if (!oldSocketRec || oldSocketRec.instance.readyState !== 1) {
        throw createProbeError('missing_socket_evidence', `Guest has no open socket before drop round ${round}`);
      }
      const oldSocketId = oldSocketRec.socketId;
      const oldGeneration = guestGen;
      const priorSession = currentGuestSession;
      const reconnectCountBefore = reconnectEvents.length;
      const leaveCountBefore = leaveNotices.length;

      const inflightFastTag = `inflight_fast_r${round}`;
      const inflightRelTag = `inflight_rel_r${round}`;
      const hostMidDropTag = `host_mid_drop_r${round}`;
      const offlineTag = `offline_r${round}`;
      const resumeReqTag = `resume_req_r${round}`;
      const resumeAckTag = `resume_ack_r${round}`;
      const staleOutboundTag = `stale_out_r${round}`;
      const staleInboundTag = `stale_in_r${round}`;
      const postPingTag = `post_ping_r${round}`;
      const postPongTag = `post_pong_r${round}`;

      const blockReconnect = config.dropBlockMs > 0;
      const dropReturned = relay.forceDisconnectPeer(config.guestPeerId, blockReconnect);
      if (dropReturned !== true) {
        throw createProbeError('forced_drop_failed', `relay.forceDisconnectPeer returned non-true on round ${round}`);
      }

      // Write both an unreliable and a reliable frame in the same tick while the client
      // socket still reads readyState === 1 before the TCP reset reaches the client.
      const fastReturn = guest.send(
        { wireType: 'PROBE_INFLIGHT_FAST', round, tag: inflightFastTag },
        { channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST, targetPeerId: config.hostPeerId }
      );
      const inflightRelSeq = guest.send(
        { wireType: 'PROBE_INFLIGHT_RELIABLE', round, tag: inflightRelTag },
        { channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED, targetPeerId: config.hostPeerId }
      );
      if (fastReturn !== 0 || !(inflightRelSeq > 0)) {
        throw createProbeError('inflight_send_failed', `Unexpected in-flight send return values on round ${round}`);
      }
      guestReliableSentCount += 1;

      const hostMidSeq = host.send(
        { wireType: 'PROBE_HOST_MID_DROP_RELIABLE', round, tag: hostMidDropTag },
        { channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED, targetPeerId: config.guestPeerId }
      );
      if (!(hostMidSeq > 0)) {
        throw createProbeError('inflight_send_failed', `Host mid-drop reliable send failed on round ${round}`);
      }
      hostReliableSentCount += 1;

      const statsAfterDropCall = readSafeRelayStats(relay);
      if (statsAfterDropCall.forcedDropsExecuted !== statsBeforeDrop.forcedDropsExecuted + 1) {
        throw createProbeError(
          'missing_socket_evidence',
          `Relay forcedDropsExecuted did not increment by 1 on round ${round}`
        );
      }

      await waitFor(
        () =>
          sawReconnectingForRound &&
          oldSocketRec.closed &&
          oldSocketRec.instance.readyState === 3 &&
          leaveNotices.length > leaveCountBefore &&
          (!blockReconnect || !relay.getConnectedPeerIds().includes(config.guestPeerId)),
        `round_${round}_drop_observed`
      );

      if (!sessionClearedAtReconnecting || offlineSendReturnForRound !== 0) {
        throw createProbeError(
          'drop_invalidation_failed',
          `Guest did not clear session or block sends while reconnecting on round ${round}`
        );
      }

      if (host.state !== 'CONNECTED' || hostGen !== hostInitialGen) {
        throw createProbeError('host_unexpectedly_dropped', `Surviving host changed state or generation on round ${round}`);
      }

      if (blockReconnect) {
        const blockDeadline = Date.now() + config.dropBlockMs;
        while (Date.now() < blockDeadline) {
          if (guest.state === 'FAILED') {
            throw createProbeError('reconnect_failed_while_blocked', `Guest entered FAILED during transient 503 block on round ${round}`);
          }
          if (guest.state !== 'RECONNECTING') {
            throw createProbeError('unexpected_state_while_blocked', `Guest left RECONNECTING (${guest.state}) while blocked on round ${round}`);
          }
          if (reconnectEvents.length !== reconnectCountBefore) {
            throw createProbeError('reconnected_while_blocked', `Guest emitted reconnect while blocked on round ${round}`);
          }
          if (guest.sessionToken !== null) {
            throw createProbeError('session_retained_while_blocked', `Guest retained active session while blocked on round ${round}`);
          }
          await sleepBounded(Math.min(15, blockDeadline - Date.now()), `round_${round}_block_window`);
        }

        if (countTag(hostTags, inflightRelTag) !== 0 || countTag(hostTags, inflightFastTag) !== 0) {
          throw createProbeError('inflight_delivered_before_recovery', `In-flight guest frame arrived before reconnect on round ${round}`);
        }
        if (countTag(guestTags, hostMidDropTag) !== 0) {
          throw createProbeError('inflight_delivered_before_recovery', `In-flight host frame arrived before reconnect on round ${round}`);
        }

        relay.setBlockPeer(config.guestPeerId, false);
      }

      await waitFor(() => reconnectEvents.length === reconnectCountBefore + 1, `round_${round}_reconnect_event`);
      const reconnectEvt = reconnectEvents[reconnectEvents.length - 1];
      if (reconnectEvents.length !== reconnectCountBefore + 1) {
        throw createProbeError('duplicate_reconnect_event', `Expected single reconnect event on round ${round}`);
      }
      if (!reconnectEvt.omittedSessionField) {
        throw createProbeError('credential_leak_detected', 'onTransportReconnected exposed a session credential field');
      }
      if (
        reconnectEvt.peerId !== config.guestPeerId ||
        !reconnectEvt.transportReady ||
        !(reconnectEvt.generation > oldGeneration) ||
        reconnectEvt.eventKeys.join(',') !== EXPECTED_RECONNECT_EVENT_KEYS.join(',')
      ) {
        throw createProbeError('invalid_reconnect_event', `Reconnect event contract mismatch on round ${round}`);
      }

      const stayedReconnectingUntilPromote = reconnectEvt.stateAtCallback === 'RECONNECTING' && guest.state === 'RECONNECTING';
      if (!stayedReconnectingUntilPromote) {
        throw createProbeError('premature_connected_promotion', `Guest promoted to ${guest.state} before session resume on round ${round}`);
      }

      const newSession = guest.sessionToken;
      trackSecret(secretSet, newSession);
      if (typeof newSession !== 'string' || newSession.length < 8) {
        throw createProbeError('missing_handshake_evidence', `Guest lacked authenticated session after reconnect on round ${round}`);
      }
      const relaySessionRotated = newSession !== priorSession;
      if (!relaySessionRotated) {
        throw createProbeError('missing_handshake_evidence', `Relay did not issue a fresh session after reconnect on round ${round}`);
      }
      currentGuestSession = newSession;

      const statsAfterReconnect = readSafeRelayStats(relay);
      if (statsAfterReconnect.challengeSuccessCount !== statsBeforeDrop.challengeSuccessCount + 1) {
        throw createProbeError('missing_handshake_evidence', `Relay challengeSuccessCount did not increment on round ${round}`);
      }

      const newSocketRec = guestTracker.getLatestOpenedRecord();
      if (
        !newSocketRec ||
        newSocketRec.socketId === oldSocketId ||
        !(newSocketRec.socketId > oldSocketId) ||
        newSocketRec.remoteAddress !== '127.0.0.1' ||
        newSocketRec.remotePort !== validatedRelay.port ||
        !Number.isSafeInteger(newSocketRec.localPort)
      ) {
        throw createProbeError('missing_socket_evidence', `Guest did not open a distinct new loopback socket on round ${round}`);
      }

      // Session-level resume handshake before promoting CONNECTED
      guest.notifySessionPhase('SYNCING', 'syncing');
      if (
        guest.send(
          { wireType: 'PROBE_RESUME_REQ', round, tag: resumeReqTag },
          { channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED, targetPeerId: config.hostPeerId }
        ) > 0
      ) {
        guestReliableSentCount += 1;
      }
      await waitFor(() => countTag(guestTags, resumeAckTag) === 1, `round_${round}_resume_ack`);
      guest.notifySessionPhase('CONNECTED', 'connected');

      // Wait for in-flight reliable frames to recover via retransmission and settle ACKs
      await waitFor(
        () => countTag(hostTags, inflightRelTag) >= 1 && countTag(guestTags, hostMidDropTag) >= 1,
        `round_${round}_inflight_recovery`
      );
      await waitFor(
        () => host.telemetry.packetsAcked >= hostReliableSentCount && guest.telemetry.packetsAcked >= guestReliableSentCount,
        `round_${round}_recovery_acks`
      );

      // Verify prior socket cannot deliver after recovery
      const listenersDetached =
        oldSocketRec.activeListeners.message.size === 0 &&
        oldSocketRec.activeListeners.close.size === 0 &&
        oldSocketRec.removedCounts.message >= 1 &&
        oldSocketRec.removedCounts.close >= 1;
      if (
        !listenersDetached ||
        oldSocketRec.instance.readyState !== 3 ||
        oldSocketRec.rawSocketDestroyed !== true ||
        !(oldSocketRec.bytesRead > 0) ||
        !(oldSocketRec.bytesWritten > 0)
      ) {
        throw createProbeError('stale_socket_not_detached', `Prior socket was not detached and closed on round ${round}`);
      }

      const routedBeforeStale = readSafeRelayStats(relay).totalFramesRouted;
      let oldSocketSendThrew = false;
      let oldSocketSendAccepted = false;
      try {
        oldSocketSendAccepted = Boolean(
          oldSocketRec.instance.probeRawSend(
            serializeWirePacket({
              wireType: 'PROBE_STALE_OLD_SOCKET_OUTBOUND',
              channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED,
              fromPeerId: config.guestPeerId,
              targetPeerId: config.hostPeerId,
              round,
              tag: staleOutboundTag,
              msgSeq: 900000 + round,
            })
          )
        );
      } catch (_err) {
        oldSocketSendThrew = true;
      }
      await sleepBounded(35, `round_${round}_stale_send_settle`);
      const routedAfterStale = readSafeRelayStats(relay).totalFramesRouted;
      const staleRoutedDelta = routedAfterStale - routedBeforeStale;

      // Separate in-process check confirming detached generation callbacks cannot inject frames or close new gen
      const guestStateBeforeLateCb = guest.state;
      const guestReconBeforeLateCb = guest.telemetry.reconnectCount;
      const staleInboundWire = serializeWirePacket({
        wireType: 'PROBE_STALE_OLD_SOCKET_INBOUND',
        channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
        fromPeerId: config.hostPeerId,
        targetPeerId: config.guestPeerId,
        round,
        tag: staleInboundTag,
      });
      for (const fn of oldSocketRec.everListeners.message) {
        try {
          fn({ data: staleInboundWire });
        } catch (_cbErr) {
          throw createProbeError('stale_callback_affected_new_generation', `Detached old message callback threw on round ${round}`);
        }
      }
      for (const fn of oldSocketRec.everListeners.close) {
        try {
          fn({ code: 1006, reason: 'late_stale_close' });
        } catch (_cbErr) {
          throw createProbeError('stale_callback_affected_new_generation', `Detached old close callback threw on round ${round}`);
        }
      }
      const lateMessageIgnored = countTag(guestTags, staleInboundTag) === 0;
      const lateCloseIgnored =
        guest.state === guestStateBeforeLateCb && guest.telemetry.reconnectCount === guestReconBeforeLateCb;
      if (!lateMessageIgnored || !lateCloseIgnored) {
        throw createProbeError('stale_callback_affected_new_generation', `Detached old socket callback affected active generation on round ${round}`);
      }

      // Post-recovery bidirectional barrier proves new generation delivers cleanly
      if (
        host.send(
          { wireType: 'PROBE_POST_RECOVERY_PING', round, tag: postPingTag },
          { channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED, targetPeerId: config.guestPeerId }
        ) > 0
      ) {
        hostReliableSentCount += 1;
      }
      await waitFor(() => countTag(guestTags, postPingTag) === 1, `round_${round}_post_ping`);
      if (
        guest.send(
          { wireType: 'PROBE_POST_RECOVERY_PONG', round, tag: postPongTag },
          { channel: RELIABILITY_CHANNELS.RELIABLE_ORDERED, targetPeerId: config.hostPeerId }
        ) > 0
      ) {
        guestReliableSentCount += 1;
      }
      await waitFor(() => countTag(hostTags, postPongTag) === 1, `round_${round}_post_pong`);
      await waitFor(
        () => host.telemetry.packetsAcked >= hostReliableSentCount && guest.telemetry.packetsAcked >= guestReliableSentCount,
        `round_${round}_post_acks`
      );

      const roundLeaves = leaveNotices.slice(leaveCountBefore);
      const leaveNoticePreservedSession = roundLeaves.length >= 1 && roundLeaves.every((n) => n.preserveSession === true);

      const roundFrames = {
        round,
        inflightFastDelivered: countTag(hostTags, inflightFastTag),
        inflightReliableDelivered: countTag(hostTags, inflightRelTag),
        hostMidDropReliableDelivered: countTag(guestTags, hostMidDropTag),
        offlineSendReturn: offlineSendReturnForRound,
        offlineDelivered: countTag(hostTags, offlineTag),
        resumeReqDelivered: countTag(hostTags, resumeReqTag),
        resumeAckDelivered: countTag(guestTags, resumeAckTag),
        staleOutboundDelivered: countTag(hostTags, staleOutboundTag),
        staleInboundDelivered: countTag(guestTags, staleInboundTag),
        postRecoveryPingDelivered: countTag(guestTags, postPingTag),
        postRecoveryPongDelivered: countTag(hostTags, postPongTag),
        leaveNoticeCount: roundLeaves.length,
        leaveNoticePreservedSession,
      };

      if (
        roundFrames.inflightFastDelivered !== 0 ||
        roundFrames.offlineDelivered !== 0 ||
        roundFrames.staleOutboundDelivered !== 0 ||
        roundFrames.staleInboundDelivered !== 0 ||
        oldSocketSendAccepted !== false ||
        staleRoutedDelta !== 0 ||
        roundFrames.inflightReliableDelivered !== 1 ||
        roundFrames.hostMidDropReliableDelivered !== 1 ||
        roundFrames.resumeReqDelivered !== 1 ||
        roundFrames.resumeAckDelivered !== 1 ||
        roundFrames.postRecoveryPingDelivered !== 1 ||
        roundFrames.postRecoveryPongDelivered !== 1 ||
        !leaveNoticePreservedSession
      ) {
        throw createProbeError('frame_delivery_invariant_failed', `Frame delivery invariant failed on round ${round}`, {
          round,
        });
      }

      handshakeRounds.push({
        round,
        relaySessionRotated,
        stayedReconnectingUntilPromote,
        resumeExchanged: true,
        challengeCountAfter: statsAfterReconnect.challengeSuccessCount,
      });
      frameRounds.push(roundFrames);
      staleChecks.push({
        round,
        oldSocketId,
        newSocketId: newSocketRec.socketId,
        oldSocketLocalPort: oldSocketRec.localPort,
        newSocketLocalPort: newSocketRec.localPort,
        oldSocketRemoteAddress: oldSocketRec.remoteAddress,
        oldSocketRemotePort: oldSocketRec.remotePort,
        oldSocketBytesRead: oldSocketRec.bytesRead,
        oldSocketBytesWritten: oldSocketRec.bytesWritten,
        oldSocketRawDestroyed: oldSocketRec.rawSocketDestroyed,
        oldSocketClosed: oldSocketRec.closed,
        oldSocketCloseCode: oldSocketRec.closeCode,
        oldSocketWasClean: oldSocketRec.closeWasClean,
        oldSocketReadyStateAfterDrop: oldSocketRec.instance.readyState,
        listenersDetached,
        oldSocketSendAttempted: true,
        oldSocketSendAccepted,
        oldSocketSendThrew,
        oldSocketSendRoutedFramesDelta: staleRoutedDelta,
        inProcessStaleCallbackCheck: {
          lateMessageIgnored,
          lateCloseIgnored,
        },
      });
    }

    activeDropRound = 0;

    if (
      simulatedDropAttempted ||
      host.telemetry.packetsDroppedOutboundSimulated !== 0 ||
      host.telemetry.packetsDroppedInboundSimulated !== 0 ||
      guest.telemetry.packetsDroppedOutboundSimulated !== 0 ||
      guest.telemetry.packetsDroppedInboundSimulated !== 0
    ) {
      throw createProbeError('simulated_drop_forbidden', 'Simulated drop telemetry detected; real TCP drop is required');
    }

    if (guest.telemetry.reconnectCount !== config.drops) {
      throw createProbeError('reconnect_count_mismatch', `Expected reconnectCount=${config.drops}, got ${guest.telemetry.reconnectCount}`);
    }

    // Graceful manual disconnect verification before final dispose
    await raceDeadline(guest.disconnect('probe_complete'), 'guest_disconnect');
    await raceDeadline(host.disconnect('probe_complete'), 'host_disconnect');
    if (
      guest.state !== 'DISCONNECTED' ||
      guest.sessionToken !== null ||
      guestLastReason !== 'manual_disconnect' ||
      host.state !== 'DISCONNECTED' ||
      host.sessionToken !== null ||
      hostLastReason !== 'manual_disconnect'
    ) {
      throw createProbeError('disconnect_state_invalid', 'Clients did not cleanly disconnect with cleared sessions');
    }
    await waitFor(() => relay.getConnectedPeerIds().length === 0, 'relay_peers_drained');

    const finalRelayStats = readSafeRelayStats(relay);
    const guestDistinctOpenedSocketIds = guestTracker.getDistinctOpenedIds();
    const guestClosedCount = guestTracker.records.filter((r) => r.closed).length;
    const hostOpenedCount = hostTracker.getDistinctOpenedIds().length;
    const hostClosedCount = hostTracker.records.filter((r) => r.closed).length;

    if (
      finalRelayStats.forcedDropsExecuted !== config.drops ||
      finalRelayStats.challengeSuccessCount < 2 + config.drops ||
      finalRelayStats.totalFramesRouted <= 0 ||
      guestDistinctOpenedSocketIds.length !== 1 + config.drops ||
      guestClosedCount < config.drops ||
      hostOpenedCount !== 1
    ) {
      throw createProbeError('missing_socket_evidence', 'Final socket evidence counts did not match expected drop rounds');
    }

    const report = {
      ok: true,
      schemaVersion: PROBE_SCHEMA_VERSION,
      mode: 'loopback',
      evidenceClass: 'loopback_tcp_websocket',
      physicalNetworkVerified: false,
      evidenceScopeNote: 'Verified on 127.0.0.1 loopback TCP/WebSocket only; does not certify physical network disconnect.',
      elapsedMs: Date.now() - startedAtMs,
      protocolVersion: WIRE_PROTOCOL_VERSION,
      config: {
        hostPeerId: config.hostPeerId,
        guestPeerId: config.guestPeerId,
        drops: config.drops,
        timeoutMs: config.timeoutMs,
        dropBlockMs: config.dropBlockMs,
        reconnectBaseDelayMs: config.reconnectBaseDelayMs,
        reconnectMaxDelayMs: config.reconnectMaxDelayMs,
        maxReconnectAttempts: config.maxReconnectAttempts,
        connectTimeoutMs: config.connectTimeoutMs,
        dropMode: config.dropMode,
        customRelayFactory: config.customRelayFactory,
      },
      generations: {
        host: {
          initial: hostInitialGen,
          final: hostGen,
          history: hostGenHistory,
        },
        guest: {
          initial: guestInitialGen,
          final: guestGen,
          history: guestGenHistory,
          reconnectCount: guest.telemetry.reconnectCount,
          reconnectEvents: reconnectEvents.map((e) => ({
            round: e.round,
            peerId: e.peerId,
            generation: e.generation,
            transportReady: e.transportReady,
            eventKeys: e.eventKeys,
            omittedSessionField: e.omittedSessionField,
          })),
        },
      },
      handshakes: {
        initialChallengeCount: statsAfterConnect.challengeSuccessCount,
        finalChallengeCount: finalRelayStats.challengeSuccessCount,
        hostInitialState,
        guestInitialState,
        guestInitialPhaseHistory,
        gracefulDisconnectVerified: true,
        rounds: handshakeRounds,
      },
      frames: {
        host: summarizeTransportFrames(host, hostReceivedByWireType),
        guest: summarizeTransportFrames(guest, guestReceivedByWireType),
        preDropPingDelivered: countTag(guestTags, prePingTag),
        preDropPongDelivered: countTag(hostTags, prePongTag),
        wireSummary: {
          hostSentByWireType: sortCounterObject(hostTracker.wireTypesSent),
          hostReceivedByWireType: sortCounterObject(hostTracker.wireTypesReceived),
          guestSentByWireType: sortCounterObject(guestTracker.wireTypesSent),
          guestReceivedByWireType: sortCounterObject(guestTracker.wireTypesReceived),
        },
        rounds: frameRounds,
      },
      socketEvidence: {
        relayHost: '127.0.0.1',
        relayPort: observedRelayPort,
        relayForcedDropsExecuted: finalRelayStats.forcedDropsExecuted,
        relayChallengeSuccessCount: finalRelayStats.challengeSuccessCount,
        relayTotalFramesRouted: finalRelayStats.totalFramesRouted,
        httpHealthVerified: true,
        httpHealthProtocol: httpHealth.protocol,
        websocketRuntime: 'node_http_rfc6455',
        dropMethod: 'relay_forceDisconnectPeer_tcp_destroy',
        simulatedDropAttempted: false,
        hostSocketsCreated: hostTracker.records.length,
        hostSocketsOpened: hostOpenedCount,
        hostSocketsClosed: hostClosedCount,
        guestSocketsCreated: guestTracker.records.length,
        guestSocketsOpened: guestDistinctOpenedSocketIds.length,
        guestSocketsClosed: guestClosedCount,
        guestHttpRejectStatuses: [...guestTracker.httpRejectStatuses],
        guestDistinctOpenedSocketIds,
        staleChecks,
      },
      cleanup: { ...cleanup },
      redaction: {
        forbiddenKeyCheckPassed: true,
        forbiddenValueCheckPassed: true,
        trackedValueCount: secretSet.size,
      },
    };

    assertNoCredentialsInReport(report, secretSet);
    successReport = report;
  } catch (err) {
    const reason = err && typeof err.probeReason === 'string' ? err.probeReason : 'probe_error';
    const rawDetail = err instanceof Error ? err.message : String(err);
    const detail = redactText(rawDetail, secretSet);
    failureReport = {
      ok: false,
      schemaVersion: PROBE_SCHEMA_VERSION,
      mode: 'loopback',
      evidenceClass: 'loopback_tcp_websocket',
      physicalNetworkVerified: false,
      reason,
      detail,
      elapsedMs: Date.now() - startedAtMs,
      relayPort: observedRelayPort,
    };
  } finally {
    for (const timer of activeTimers) {
      clearTimeout(timer);
    }
    activeTimers.clear();

    for (const req of activeHttpRequests) {
      try {
        req.destroy();
      } catch (_err) {
        // Ignore HTTP request abort error
      }
    }
    activeHttpRequests.clear();

    for (const unsub of unsubscribers.splice(0, unsubscribers.length)) {
      try {
        unsub();
      } catch (_err) {
        // Ignore unsubscribe error
      }
    }
    for (const restore of restoreTraps.splice(0, restoreTraps.length)) {
      try {
        restore();
      } catch (_err) {
        // Ignore trap restore error
      }
    }

    if (guest && !guestDisposed) {
      try {
        await runWithTimeoutGuard(() => guest.dispose(), 1500, 'guest_dispose_timeout');
        guestDisposed = true;
      } catch (e) {
        cleanupErrors.push(e && e.probeReason ? e.probeReason : 'guest_dispose_failed');
      }
    }
    if (host && !hostDisposed) {
      try {
        await runWithTimeoutGuard(() => host.dispose(), 1500, 'host_dispose_timeout');
        hostDisposed = true;
      } catch (e) {
        cleanupErrors.push(e && e.probeReason ? e.probeReason : 'host_dispose_failed');
      }
    }
    if (guestTracker) guestTracker.forceCloseLingering();
    if (hostTracker) hostTracker.forceCloseLingering();

    if (relay && !relayClosed && typeof relay.close === 'function') {
      try {
        await runWithTimeoutGuard(() => relay.close(), 1500, 'relay_close_timeout');
        relayClosed = true;
      } catch (e) {
        cleanupErrors.push(e && e.probeReason ? e.probeReason : 'relay_close_failed');
      }
    }

    cleanup.guestDisposed = guestDisposed;
    cleanup.hostDisposed = hostDisposed;
    cleanup.relayClosed = relayClosed;
    cleanup.openSocketsRemaining =
      (hostTracker ? hostTracker.countOpenRemaining() : 0) +
      (guestTracker ? guestTracker.countOpenRemaining() : 0);
    cleanup.cleanupErrors = [...cleanupErrors];
  }

  if (successReport && cleanup.cleanupErrors.length === 0) {
    successReport.cleanup = { ...cleanup };
    return deepFreeze(successReport);
  }

  const finalFailure = failureReport || {
    ok: false,
    schemaVersion: PROBE_SCHEMA_VERSION,
    mode: 'loopback',
    evidenceClass: 'loopback_tcp_websocket',
    physicalNetworkVerified: false,
    reason: 'cleanup_failed',
    detail: `Cleanup encountered errors: ${cleanup.cleanupErrors.join(', ')}`,
    elapsedMs: Date.now() - startedAtMs,
    relayPort: observedRelayPort,
  };
  finalFailure.cleanup = { ...cleanup };
  const credCheck = inspectReportForCredentials(finalFailure, secretSet);
  if (!credCheck.ok) {
    return deepFreeze({
      ok: false,
      schemaVersion: PROBE_SCHEMA_VERSION,
      mode: 'loopback',
      evidenceClass: 'loopback_tcp_websocket',
      physicalNetworkVerified: false,
      reason: 'credential_leak_detected',
      detail: 'Credential guard blocked failure output',
      elapsedMs: Date.now() - startedAtMs,
      relayPort: observedRelayPort,
      cleanup: { ...cleanup },
    });
  }
  return deepFreeze(finalFailure);
}

async function runSelfCheck() {
  const startedAtMs = Date.now();
  const checks = [];
  let loopbackSummary = null;

  const recordCheck = (id, ok, detail) => {
    checks.push({ id, ok: Boolean(ok), detail });
  };

  // 1. Real 1-drop loopback probe
  const live = await runRoomReconnectProbe({
    drops: 1,
    dropBlockMs: 60,
    timeoutMs: 5000,
    reconnectBaseDelayMs: 25,
    reconnectMaxDelayMs: 60,
  });
  loopbackSummary = live;
  recordCheck(
    'loopback_single_drop',
    live.ok === true &&
      live.generations?.guest?.final >= 2 &&
      live.socketEvidence?.relayForcedDropsExecuted === 1 &&
      live.cleanup?.relayClosed === true,
    live.ok ? `port=${live.socketEvidence.relayPort} guestGen=${live.generations.guest.final}` : `${live.reason}: ${live.detail}`
  );

  // 2. Reject simulatedDrop option before touching relay
  let simRelayStarted = false;
  const simOpt = await runRoomReconnectProbe({
    simulateDrop: true,
    startRelay: async (opts) => {
      simRelayStarted = true;
      return startLocalRelayServer(opts);
    },
  });
  recordCheck(
    'reject_simulated_drop_option',
    simOpt.ok === false && simOpt.reason === 'simulated_drop_forbidden' && !simRelayStarted,
    `reason=${simOpt.reason}`
  );

  // 3. Reject simulateUnderlyingSocketDrop() call via instance trap
  let trapReason = null;
  let trapTriggered = false;
  const trapTransport = new TransportLayer({ localPeerId: 'trap_peer', autoReconnect: false });
  const restoreTrap = installSimulatedDropTrap(trapTransport, () => {
    trapTriggered = true;
  });
  try {
    trapTransport.simulateUnderlyingSocketDrop();
  } catch (err) {
    trapReason = err && err.probeReason ? err.probeReason : null;
  } finally {
    restoreTrap();
    await trapTransport.dispose();
  }
  recordCheck(
    'reject_simulated_drop_trap',
    trapTriggered && trapReason === 'simulated_drop_forbidden',
    `reason=${String(trapReason)}`
  );

  // 4. Reject failed forceDisconnectPeer and verify finally closes relay
  let failedDropRelayClosed = false;
  const failedDrop = await runRoomReconnectProbe({
    drops: 1,
    dropBlockMs: 20,
    timeoutMs: 4000,
    startRelay: async (opts) => {
      const inner = await startLocalRelayServer(opts);
      return {
        ...inner,
        forceDisconnectPeer() {
          return false;
        },
        async close() {
          failedDropRelayClosed = true;
          return inner.close();
        },
      };
    },
  });
  recordCheck(
    'reject_forced_drop_false',
    failedDrop.ok === false && failedDrop.reason === 'forced_drop_failed' && failedDropRelayClosed,
    `reason=${failedDrop.reason} closed=${failedDropRelayClosed}`
  );

  // 5. Reject missing forcedDropsExecuted counter increment and verify finally closes relay
  let forgedCounterClosed = false;
  const forgedCounter = await runRoomReconnectProbe({
    drops: 1,
    dropBlockMs: 20,
    timeoutMs: 4000,
    startRelay: async (opts) => {
      const inner = await startLocalRelayServer(opts);
      return {
        ...inner,
        getStats() {
          return { ...inner.getStats(), forcedDropsExecuted: 0 };
        },
        async close() {
          forgedCounterClosed = true;
          return inner.close();
        },
      };
    },
  });
  recordCheck(
    'reject_missing_socket_counter',
    forgedCounter.ok === false && forgedCounter.reason === 'missing_socket_evidence' && forgedCounterClosed,
    `reason=${forgedCounter.reason} closed=${forgedCounterClosed}`
  );

  // 6. Reject timeout when peer remains blocked and verify finally closes relay
  let timeoutRelayClosed = false;
  const timedOut = await runRoomReconnectProbe({
    drops: 1,
    dropBlockMs: 20,
    timeoutMs: 320,
    reconnectBaseDelayMs: 25,
    reconnectMaxDelayMs: 50,
    startRelay: async (opts) => {
      const inner = await startLocalRelayServer(opts);
      return {
        ...inner,
        setBlockPeer(peerId, blocked) {
          if (blocked) inner.setBlockPeer(peerId, true);
        },
        async close() {
          timeoutRelayClosed = true;
          return inner.close();
        },
      };
    },
  });
  recordCheck(
    'reject_timeout_with_cleanup',
    timedOut.ok === false &&
      timedOut.reason === 'probe_timeout' &&
      timeoutRelayClosed &&
      timedOut.cleanup?.relayClosed === true &&
      timedOut.cleanup?.openSocketsRemaining === 0,
    `reason=${timedOut.reason} closed=${timedOut.cleanup?.relayClosed === true}`
  );

  // 7. Credential leak guard blocks forbidden keys and tracked values
  const sentinelValue = `guard_${crypto.randomBytes(8).toString('hex')}`;
  const guardSet = new Set([sentinelValue]);
  const badKeyObj = {};
  badKeyObj[`session${'Token'}`] = 'placeholder';
  const keyCheck = inspectReportForCredentials(badKeyObj, guardSet);
  const valCheck = inspectReportForCredentials({ nested: [`prefix_${sentinelValue}_suffix`] }, guardSet);
  const cleanCheck = inspectReportForCredentials({ nested: ['safe_value'], count: 1 }, guardSet);
  recordCheck(
    'reject_credential_leak',
    !keyCheck.ok && keyCheck.kind === 'forbidden_key' && !valCheck.ok && valCheck.kind === 'forbidden_value' && cleanCheck.ok,
    `keyBlocked=${!keyCheck.ok} valBlocked=${!valCheck.ok}`
  );

  // 8. Reject non-plain options and accessor getters without invoking them
  let getterHits = 0;
  const getterObj = Object.defineProperty({}, 'drops', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 1;
    },
  });
  const badGetter = await runRoomReconnectProbe(getterObj);
  const badUnknown = await runRoomReconnectProbe({ unknownFlag: true });
  const badSamePeers = await runRoomReconnectProbe({ hostPeerId: 'same_p', guestPeerId: 'same_p' });
  recordCheck(
    'reject_invalid_options',
    badGetter.ok === false &&
      badGetter.reason === 'invalid_option_accessor' &&
      getterHits === 0 &&
      badUnknown.ok === false &&
      badUnknown.reason === 'unknown_option' &&
      badSamePeers.ok === false &&
      badSamePeers.reason === 'duplicate_peer_ids',
    `getterHits=${getterHits}`
  );

  const passed = checks.filter((c) => c.ok).length;
  const report = {
    ok: passed === checks.length,
    schemaVersion: PROBE_SCHEMA_VERSION,
    mode: 'self-check',
    evidenceClass: 'self_check_loopback_and_guards',
    physicalNetworkVerified: false,
    elapsedMs: Date.now() - startedAtMs,
    passed,
    total: checks.length,
    checks,
    loopbackSummary,
  };
  assertNoCredentialsInReport(report, guardSet);
  return deepFreeze(report);
}

function parseStrictUint(raw, flagName) {
  if (typeof raw !== 'string' || !STRICT_UINT_RE.test(raw.trim())) {
    throw createProbeError('invalid_cli_integer', `Flag --${flagName} requires a non-negative integer`);
  }
  const n = Number(raw.trim());
  if (!Number.isSafeInteger(n)) {
    throw createProbeError('invalid_cli_integer', `Flag --${flagName} requires a safe integer`);
  }
  return n === 0 ? 0 : n;
}

function formatTextReport(report) {
  if (report.mode === 'self-check' && Array.isArray(report.checks)) {
    const lines = [
      `[probe-room-reconnect] self-check ${report.ok ? 'PASS' : 'FAIL'} (${report.passed}/${report.total}) elapsedMs=${report.elapsedMs}`,
    ];
    for (let i = 0; i < report.checks.length; i += 1) {
      const c = report.checks[i];
      lines.push(`  [${c.ok ? 'PASS' : 'FAIL'}] ${c.id}: ${c.detail}`);
    }
    return lines.join('\n');
  }
  if (!report.ok) {
    return `[probe-room-reconnect] ${report.mode || 'cli'} FAIL reason=${report.reason} detail=${report.detail}`;
  }
  const g = report.generations;
  const s = report.socketEvidence;
  const f = report.frames;
  const lines = [
    `[probe-room-reconnect] loopback PASS (${report.evidenceClass}, physicalNetworkVerified=false) elapsedMs=${report.elapsedMs}`,
    `  relay=${s.relayHost}:${s.relayPort} drops=${s.relayForcedDropsExecuted} challenges=${s.relayChallengeSuccessCount} routed=${s.relayTotalFramesRouted}`,
    `  generations host=${g.host.initial}->${g.host.final} guest=${g.guest.initial}->${g.guest.final} reconnects=${g.guest.reconnectCount} history=[${g.guest.history.join(',')}]`,
    `  handshakes hostInit=${report.handshakes.hostInitialState} guestInit=${report.handshakes.guestInitialState} gracefulDisconnect=${report.handshakes.gracefulDisconnectVerified}`,
    `  frames hostSent=${f.host.sent} hostRx=${f.host.received} hostRetx=${f.host.retransmitted} guestSent=${f.guest.sent} guestRx=${f.guest.received} guestRetx=${f.guest.retransmitted}`,
    `  sockets guestOpened=[${s.guestDistinctOpenedSocketIds.join(',')}] guestClosed=${s.guestSocketsClosed} simDropAttempted=${s.simulatedDropAttempted}`,
    `  cleanup guestDisposed=${report.cleanup.guestDisposed} hostDisposed=${report.cleanup.hostDisposed} relayClosed=${report.cleanup.relayClosed} openRemaining=${report.cleanup.openSocketsRemaining}`,
  ];
  for (let i = 0; i < s.staleChecks.length; i += 1) {
    const sc = s.staleChecks[i];
    const fr = f.rounds[i];
    lines.push(
      `  round=${sc.round} oldSock=${sc.oldSocketId}(code=${sc.oldSocketCloseCode},rs=${sc.oldSocketReadyStateAfterDrop}) newSock=${sc.newSocketId} inflightRel=${fr.inflightReliableDelivered} inflightFast=${fr.inflightFastDelivered} hostMid=${fr.hostMidDropReliableDelivered} staleOut=${fr.staleOutboundDelivered} staleRoutedDelta=${sc.oldSocketSendRoutedFramesDelta} lateCbIgnored=${sc.inProcessStaleCallbackCheck.lateMessageIgnored && sc.inProcessStaleCallbackCheck.lateCloseIgnored}`
    );
  }
  return lines.join('\n');
}

function emitOutput(payload, asJson) {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatTextReport(payload)}\n`);
  }
}

async function main() {
  let values;
  try {
    ({ values } = parseArgs({
      options: {
        'self-check': { type: 'boolean' },
        loopback: { type: 'boolean' },
        drops: { type: 'string' },
        'timeout-ms': { type: 'string' },
        'drop-block-ms': { type: 'string' },
        'reconnect-base-ms': { type: 'string' },
        'reconnect-max-ms': { type: 'string' },
        'max-reconnect-attempts': { type: 'string' },
        'connect-timeout-ms': { type: 'string' },
        'host-peer': { type: 'string' },
        'guest-peer': { type: 'string' },
        json: { type: 'boolean' },
        help: { type: 'boolean' },
      },
      strict: true,
      allowPositionals: false,
    }));
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n${USAGE}\n`);
    process.exitCode = 1;
    return;
  }

  if (values.help) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }

  const asJson = Boolean(values.json);
  const isSelfCheck = Boolean(values['self-check']);
  const isLoopback = Boolean(values.loopback);
  const modeCount = Number(isSelfCheck) + Number(isLoopback);

  if (modeCount === 0) {
    const errPayload = {
      ok: false,
      schemaVersion: PROBE_SCHEMA_VERSION,
      mode: 'cli',
      reason: 'missing_mode',
      detail: 'Specify exactly one of --self-check or --loopback',
    };
    if (!asJson) process.stderr.write(`${USAGE}\n`);
    emitOutput(errPayload, asJson);
    process.exitCode = 1;
    return;
  }
  if (modeCount > 1) {
    emitOutput(
      {
        ok: false,
        schemaVersion: PROBE_SCHEMA_VERSION,
        mode: 'cli',
        reason: 'mutually_exclusive_modes',
        detail: '--self-check and --loopback cannot be combined',
      },
      asJson
    );
    process.exitCode = 1;
    return;
  }

  if (isSelfCheck) {
    for (let i = 0; i < LOOPBACK_ONLY_CLI_FLAGS.length; i += 1) {
      const flag = LOOPBACK_ONLY_CLI_FLAGS[i];
      if (values[flag] !== undefined) {
        emitOutput(
          {
            ok: false,
            schemaVersion: PROBE_SCHEMA_VERSION,
            mode: 'self-check',
            reason: 'self_check_disallows_loopback_flags',
            detail: `--self-check cannot be combined with --${flag}`,
          },
          asJson
        );
        process.exitCode = 1;
        return;
      }
    }
    const report = await runSelfCheck();
    emitOutput(report, asJson);
    if (!report.ok) process.exitCode = 1;
    return;
  }

  const probeOptions = {};
  try {
    if (values.drops !== undefined) probeOptions.drops = parseStrictUint(values.drops, 'drops');
    if (values['timeout-ms'] !== undefined) probeOptions.timeoutMs = parseStrictUint(values['timeout-ms'], 'timeout-ms');
    if (values['drop-block-ms'] !== undefined) {
      probeOptions.dropBlockMs = parseStrictUint(values['drop-block-ms'], 'drop-block-ms');
    }
    if (values['reconnect-base-ms'] !== undefined) {
      probeOptions.reconnectBaseDelayMs = parseStrictUint(values['reconnect-base-ms'], 'reconnect-base-ms');
    }
    if (values['reconnect-max-ms'] !== undefined) {
      probeOptions.reconnectMaxDelayMs = parseStrictUint(values['reconnect-max-ms'], 'reconnect-max-ms');
    }
    if (values['max-reconnect-attempts'] !== undefined) {
      probeOptions.maxReconnectAttempts = parseStrictUint(values['max-reconnect-attempts'], 'max-reconnect-attempts');
    }
    if (values['connect-timeout-ms'] !== undefined) {
      probeOptions.connectTimeoutMs = parseStrictUint(values['connect-timeout-ms'], 'connect-timeout-ms');
    }
    if (values['host-peer'] !== undefined) probeOptions.hostPeerId = values['host-peer'];
    if (values['guest-peer'] !== undefined) probeOptions.guestPeerId = values['guest-peer'];
  } catch (err) {
    emitOutput(
      {
        ok: false,
        schemaVersion: PROBE_SCHEMA_VERSION,
        mode: 'loopback',
        reason: err && err.probeReason ? err.probeReason : 'invalid_cli_argument',
        detail: err instanceof Error ? err.message : String(err),
      },
      asJson
    );
    process.exitCode = 1;
    return;
  }

  const report = await runRoomReconnectProbe(probeOptions);
  emitOutput(report, asJson);
  if (!report.ok) process.exitCode = 1;
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  main().catch((err) => {
    const reason = err && err.probeReason ? err.probeReason : 'unexpected_cli_error';
    const detail = err instanceof Error ? err.message : String(err);
    process.stderr.write(`[probe-room-reconnect] FAIL reason=${reason} detail=${detail}\n`);
    process.exitCode = 1;
  });
}
