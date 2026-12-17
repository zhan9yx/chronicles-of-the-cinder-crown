/**
 * @file src/network/TransportLayer.js
 * Real cross-process / cross-endpoint NetworkTransport implementation (src/contracts/Multiplayer.d.ts)
 * supporting browser WebSocket, zero-dependency Node.js RFC-6455 WebSocket over TCP/HTTP,
 * WebRTC DataChannel pairing, Challenge-Response signaling authentication, configurable
 * latency/jitter/packet-loss network impairment simulation, sequence-numbered ACK retransmission,
 * and outbound WebSocket stale movement snapshot coalescing (Wave 8 W8-B6-05 P0-3).
 */

import {
  CONNECTION_STATES,
  RELIABILITY_CHANNELS,
  Rfc6455FrameDecoder,
  WIRE_MESSAGE_TYPES,
  WIRE_PROTOCOL_VERSION,
  WS_GUID_RFC6455,
  computeChallengeResponseProof,
  computeFnv1a32Hex,
  deserializeWirePacket,
  encodeRfc6455Frame,
  serializeWirePacket,
} from './WireProtocol.js';

const PRIVATE_STATE = new WeakMap();
const SOCKET_EARLY_STATE = new WeakMap();

const AUTH_FAILURE_CLOSE_CODES = new Set([1008, 4001, 4003, 4401, 4403]);
const AUTH_FAILURE_REASON_RE =
  /(?:^|[^a-z])(auth|unauth|unauthorized|forbidden|invalid_proof|invalid_token|invalid_secret|bad_secret|auth_failed|auth_rejected|token_expired|token_revoked|revoked)(?:$|[^a-z])/i;
const SIGNAL_AUTH_REJECT_TYPES = new Set([
  'SIGNAL_CHALLENGE_REJECT',
  'SIGNAL_AUTH_REJECT',
  'SIGNAL_AUTH_FAILED',
]);
const TERMINATION_REASONS = Object.freeze({
  MANUAL_DISCONNECT: 'manual_disconnect',
  TRANSPORT_LOSS: 'transport_loss',
  AUTH_FAILED: 'auth_failed',
  DISPOSED: 'disposed',
  SUPERSEDED: 'superseded',
  INVALID_ENDPOINT: 'invalid_endpoint',
  CONNECT_FAILED: 'connect_failed',
  RECONNECT_EXHAUSTED: 'reconnect_exhausted',
});

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnDataProp(record, key) {
  if (!record || typeof record !== 'object') return undefined;
  if (!Object.prototype.hasOwnProperty.call(record, key)) return undefined;
  const desc = Object.getOwnPropertyDescriptor(record, key);
  if (!desc || !desc.enumerable || !('value' in desc)) {
    throw new TypeError(`TransportLayer rejects non-data or non-enumerable property "${key}"`);
  }
  return desc.value;
}

function assertOwnDataProperties(record, label) {
  for (const key of Object.keys(record)) {
    const desc = Object.getOwnPropertyDescriptor(record, key);
    if (!desc || !('value' in desc)) {
      throw new TypeError(`${label} rejects accessor property "${key}"`);
    }
  }
}

function createTransportError(message, code, extra = null) {
  const err = new Error(message);
  err.code = code;
  if (extra && typeof extra === 'object') {
    for (const key of Object.keys(extra)) {
      err[key] = extra[key];
    }
  }
  return err;
}

function createCancelError(reason) {
  if (reason === TERMINATION_REASONS.SUPERSEDED) {
    return createTransportError('TransportLayer connect superseded by newer connection', 'CONNECT_SUPERSEDED', {
      aborted: true,
      terminationReason: reason,
    });
  }
  if (reason === TERMINATION_REASONS.DISPOSED) {
    return createTransportError('TransportLayer has been disposed', 'DISPOSED', {
      aborted: true,
      terminationReason: reason,
    });
  }
  return createTransportError('TransportLayer connect aborted', 'DISCONNECTED', {
    aborted: true,
    terminationReason: reason || TERMINATION_REASONS.MANUAL_DISCONNECT,
  });
}

function createCancelToken() {
  const token = {
    aborted: false,
    reason: null,
    onAbort: null,
    abort(reason) {
      if (token.aborted) return;
      token.aborted = true;
      token.reason = reason || TERMINATION_REASONS.MANUAL_DISCONNECT;
      const handler = token.onAbort;
      token.onAbort = null;
      if (typeof handler === 'function') {
        handler(token.reason);
      }
    },
  };
  return token;
}

function isAuthCloseEvent(evt) {
  if (!evt || typeof evt !== 'object') return false;
  const code = Number(evt.code);
  if (Number.isInteger(code) && AUTH_FAILURE_CLOSE_CODES.has(code)) {
    return true;
  }
  const reason = typeof evt.reason === 'string' ? evt.reason : '';
  return reason.length > 0 && AUTH_FAILURE_REASON_RE.test(reason);
}

function isAuthError(err) {
  if (!err || typeof err !== 'object') return false;
  if (err.authRejected === true || err.code === 'AUTH_FAILED') return true;
  const status = Number(err.statusCode);
  return status === 401 || status === 403;
}

function parseWebSocketEndpoint(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || (!trimmed.startsWith('ws://') && !trimmed.startsWith('wss://'))) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'ws:' && parsed.protocol !== 'wss:') {
      return null;
    }
    return trimmed;
  } catch (_err) {
    return null;
  }
}

function closeSocketSafely(sock) {
  if (!sock) return;
  const early = SOCKET_EARLY_STATE.get(sock);
  if (early) {
    SOCKET_EARLY_STATE.delete(sock);
    if (typeof early.detach === 'function') {
      try {
        early.detach();
      } catch (_err) {
        // Ignore early listener detach errors
      }
    }
  }
  try {
    if (typeof sock.close === 'function') {
      sock.close();
    } else if (typeof sock.destroyRawSocket === 'function') {
      sock.destroyRawSocket();
    }
  } catch (_err) {
    // Ignore teardown socket close errors
  }
}

function getPrivateState(instance) {
  const priv = PRIVATE_STATE.get(instance);
  if (!priv) {
    throw new TypeError('Invalid TransportLayer receiver');
  }
  return priv;
}

function clampNum(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return n < lo ? lo : n > hi ? hi : n;
}

function createSeededRng(seedStr = 'cinder_transport_rng') {
  let state = Number.parseInt(computeFnv1a32Hex(String(seedStr)), 16) >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Minimal zero-dependency Node.js RFC-6455 WebSocket client over node:http + node:crypto.
 * Dynamically imports Node built-ins only when running in Node without a custom WebSocketImpl,
 * keeping Vite/browser bundles 100% free of Node core imports.
 */
async function openNodeRfc6455Socket(endpointUrl, connectTimeoutMs = 5000, cancelToken = null) {
  if (cancelToken?.aborted) {
    throw createCancelError(cancelToken.reason);
  }
  const httpSpecifier = `node:${'http'}`;
  const cryptoSpecifier = `node:${'crypto'}`;
  const [httpMod, cryptoMod] = await Promise.all([
    import(httpSpecifier),
    import(cryptoSpecifier),
  ]);
  if (cancelToken?.aborted) {
    throw createCancelError(cancelToken.reason);
  }

  const parsed = new URL(endpointUrl);
  const secKeyBytes = cryptoMod.randomBytes(16);
  const secKey = secKeyBytes.toString('base64');
  const expectedAccept = cryptoMod
    .createHash('sha1')
    .update(secKey + WS_GUID_RFC6455)
    .digest('base64');

  return new Promise((resolve, reject) => {
    let settled = false;
    const req = httpMod.request({
      hostname: parsed.hostname || '127.0.0.1',
      port: Number(parsed.port) || 80,
      path: `${parsed.pathname || '/'}${parsed.search || ''}`,
      method: 'GET',
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': secKey,
      },
    });

    const clearAbort = () => {
      if (cancelToken) {
        cancelToken.onAbort = null;
      }
    };

    const timeoutHandle = setTimeout(() => {
      if (!settled) {
        settled = true;
        clearAbort();
        req.destroy(new Error(`WebSocket upgrade timed out after ${connectTimeoutMs}ms`));
        reject(createTransportError('CONNECT_TIMEOUT', 'CONNECT_TIMEOUT'));
      }
    }, connectTimeoutMs);

    if (cancelToken) {
      cancelToken.onAbort = (reason) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutHandle);
        try {
          req.destroy();
        } catch (_err) {
          // Ignore request teardown errors
        }
        reject(createCancelError(reason));
      };
    }

    req.on('upgrade', (res, socket, head) => {
      clearTimeout(timeoutHandle);
      clearAbort();
      if (settled || cancelToken?.aborted) {
        socket.destroy();
        return;
      }
      const acceptHeader = String(res.headers['sec-websocket-accept'] || '').trim();
      if (acceptHeader !== expectedAccept) {
        settled = true;
        socket.destroy();
        reject(createTransportError('INVALID_WEBSOCKET_ACCEPT_KEY', 'INVALID_WEBSOCKET_ACCEPT_KEY'));
        return;
      }

      socket.setNoDelay(true);
      const decoder = new Rfc6455FrameDecoder();
      const listeners = {
        message: new Set(),
        close: new Set(),
        error: new Set(),
      };
      const earlyMessages = [];
      let closed = false;
      let lastCloseEvent = null;

      const emitClose = (code = 1000, reason = '') => {
        if (closed) return;
        closed = true;
        lastCloseEvent = { code, reason };
        const earlyState = SOCKET_EARLY_STATE.get(wrapper);
        if (earlyState && !earlyState.closeEvent) {
          earlyState.closeEvent = lastCloseEvent;
        }
        const closeFns = Array.from(listeners.close);
        listeners.message.clear();
        listeners.close.clear();
        listeners.error.clear();
        earlyMessages.length = 0;
        for (const fn of closeFns) {
          fn(lastCloseEvent);
        }
      };

      const handleDecodedFrames = (frames) => {
        if (closed) return;
        for (let i = 0; i < frames.length; i += 1) {
          if (closed) return;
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
              socket.end(encodeRfc6455Frame(new Uint8Array(0), { opcode: 0x8, mask: true }));
            } catch (_e) {
              // Ignore write errors during close
            }
            socket.destroy();
            emitClose(closeCode, closeReason);
            return;
          }
          if (frame.opcode === 0x9) {
            if (!closed && !socket.destroyed) {
              socket.write(encodeRfc6455Frame(frame.payload, { opcode: 0xa, mask: true }));
            }
            continue;
          }
          if (frame.opcode === 0x1 || frame.opcode === 0x2) {
            const data = frame.text !== null ? frame.text : frame.payload;
            if (listeners.message.size === 0) {
              earlyMessages.push({ data });
            } else {
              for (const fn of Array.from(listeners.message)) {
                if (closed) return;
                fn({ data });
              }
            }
          }
        }
      };

      const wrapper = {
        get readyState() {
          return closed || socket.destroyed ? 3 : 1;
        },
        send(data) {
          if (closed || socket.destroyed) return false;
          const opcode = typeof data === 'string' ? 0x1 : 0x2;
          const frameBytes = encodeRfc6455Frame(data, { opcode, mask: true });
          return socket.write(frameBytes);
        },
        close() {
          if (closed) return;
          try {
            if (!socket.destroyed) {
              socket.write(encodeRfc6455Frame(new Uint8Array(0), { opcode: 0x8, mask: true }));
              socket.end();
            }
          } catch (_e) {
            // Ignore teardown write errors
          }
          socket.destroy();
          emitClose(1000, 'local_close');
        },
        destroyRawSocket() {
          socket.destroy();
          emitClose(1006, 'raw_socket_destroyed');
        },
        addEventListener(eventName, fn) {
          if (closed) return;
          if (listeners[eventName] && typeof fn === 'function') {
            listeners[eventName].add(fn);
            if (eventName === 'message' && earlyMessages.length > 0) {
              const queued = earlyMessages.splice(0, earlyMessages.length);
              queueMicrotask(() => {
                if (closed) return;
                for (const evt of queued) {
                  if (closed) return;
                  for (const mFn of Array.from(listeners.message)) {
                    if (closed) return;
                    mFn(evt);
                  }
                }
              });
            }
          }
        },
        removeEventListener(eventName, fn) {
          listeners[eventName]?.delete(fn);
        },
      };

      const wrapperEarly = { messages: [], closeEvent: null, detach: null };
      SOCKET_EARLY_STATE.set(wrapper, wrapperEarly);

      if (head && head.byteLength > 0) {
        try {
          const initialFrames = decoder.pushChunk(head);
          if (initialFrames.length > 0) {
            handleDecodedFrames(initialFrames);
          }
        } catch (_err) {
          // Ignore malformed upgrade head
        }
      }

      socket.on('data', (chunk) => {
        if (closed) return;
        try {
          const decoded = decoder.pushChunk(chunk);
          if (decoded.length > 0) {
            handleDecodedFrames(decoded);
          }
        } catch (err) {
          for (const fn of Array.from(listeners.error)) fn(err);
          socket.destroy();
          emitClose(1002, 'protocol_error');
        }
      });

      socket.on('close', () => emitClose(1006, 'socket_closed'));
      socket.on('end', () => emitClose(1000, 'socket_ended'));
      socket.on('error', (err) => {
        if (closed) return;
        for (const fn of Array.from(listeners.error)) fn(err);
      });

      settled = true;
      resolve(wrapper);
    });

    req.on('response', (res) => {
      clearTimeout(timeoutHandle);
      clearAbort();
      if (!settled) {
        settled = true;
        res.resume();
        const statusCode = Number(res.statusCode) || 0;
        const authRejected = statusCode === 401 || statusCode === 403;
        reject(
          createTransportError(
            authRejected
              ? `WebSocket authentication rejected with HTTP status ${statusCode}`
              : `Unexpected HTTP status ${statusCode} during WebSocket upgrade`,
            authRejected ? 'AUTH_FAILED' : 'HTTP_UPGRADE_REJECTED',
            { statusCode, authRejected }
          )
        );
      }
    });

    req.on('error', (err) => {
      clearTimeout(timeoutHandle);
      clearAbort();
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    req.end();
  });
}

export class TransportLayer {
  /**
   * @param {object} [options]
   */
  constructor(options = {}) {
    if (options !== undefined && !isPlainRecord(options)) {
      throw new TypeError('TransportLayer options must be a plain object');
    }
    const opts = options || {};
    const optLocalPeerId = readOwnDataProp(opts, 'localPeerId');
    const optEndpointUrl = readOwnDataProp(opts, 'endpointUrl');
    const optRoomSecret = readOwnDataProp(opts, 'roomSecret');
    const optWebSocketImpl = readOwnDataProp(opts, 'WebSocketImpl');
    const optAutoReconnect = readOwnDataProp(opts, 'autoReconnect');
    const optMaxReconnectAttempts = readOwnDataProp(opts, 'maxReconnectAttempts');
    const optReconnectBaseDelayMs = readOwnDataProp(opts, 'reconnectBaseDelayMs');
    const optReconnectMaxDelayMs = readOwnDataProp(opts, 'reconnectMaxDelayMs');
    const optConnectTimeoutMs = readOwnDataProp(opts, 'connectTimeoutMs');
    const optHeartbeatIntervalMs = readOwnDataProp(opts, 'heartbeatIntervalMs');
    const optPromote = readOwnDataProp(opts, 'promoteToConnectedOnHandshake');
    const optCoalesce = readOwnDataProp(opts, 'coalesceMovementSnapshots');
    const optCoalesceWindow = readOwnDataProp(opts, 'movementCoalesceWindowMs');
    const optLatencyMs = readOwnDataProp(opts, 'latencyMs');
    const optJitterMs = readOwnDataProp(opts, 'jitterMs');
    const optPacketLossRate = readOwnDataProp(opts, 'packetLossRate');
    const optLoss = readOwnDataProp(opts, 'loss');
    const optSeed = readOwnDataProp(opts, 'seed');

    const rawMaxAttempts = optMaxReconnectAttempts === undefined ? 12 : Number(optMaxReconnectAttempts);
    this.localPeerId = String(optLocalPeerId || `peer_${Math.random().toString(36).slice(2, 9)}`).trim();
    this.endpointUrl = optEndpointUrl ? String(optEndpointUrl).trim() : '';
    this.WebSocketImpl = optWebSocketImpl || null;
    this.autoReconnect = optAutoReconnect !== false;
    this.maxReconnectAttempts = Number.isFinite(rawMaxAttempts) ? Math.max(0, Math.floor(rawMaxAttempts)) : 12;
    this.reconnectBaseDelayMs = clampNum(optReconnectBaseDelayMs ?? 90, 20, 5000);
    this.reconnectMaxDelayMs = clampNum(optReconnectMaxDelayMs ?? 2500, 100, 15000);
    this.connectTimeoutMs = clampNum(optConnectTimeoutMs ?? 5000, 250, 30000);
    this.heartbeatIntervalMs = clampNum(optHeartbeatIntervalMs ?? 1500, 200, 30000);
    this.promoteToConnectedOnHandshake = Boolean(optPromote);
    this.coalesceMovementSnapshots = optCoalesce !== false;
    this.movementCoalesceWindowMs = Math.max(0, Math.floor(Number(optCoalesceWindow ?? 0) || 0));

    // Network impairment simulator (--latency-ms, --loss)
    this.impairment = {
      latencyMs: Math.max(0, Number(optLatencyMs ?? 0) || 0),
      jitterMs: Math.max(0, Number(optJitterMs ?? 0) || 0),
      packetLossRate: clampNum(optPacketLossRate ?? optLoss ?? 0, 0, 0.95),
    };
    this._rng = createSeededRng(`${optSeed || 'wp0508'}::${this.localPeerId}`);

    /** @type {import('../contracts/Multiplayer.js').ConnectionState} */
    this._state = 'DISCONNECTED';
    this._phase = 'disconnected';
    this.phaseHistory = ['disconnected'];
    this.stateHistory = ['DISCONNECTED'];

    // Private per-instance connection generation, socket, timer, and credential state
    PRIVATE_STATE.set(this, {
      generation: 0,
      activeGeneration: 0,
      reconnectSeq: 0,
      reconnectTimer: null,
      reconnectAttempts: 0,
      coalesceGeneration: 0,
      socket: null,
      webrtcChannels: null,
      detachActiveMedia: null,
      inFlight: null,
      authenticated: false,
      sessionToken: null,
      roomSecret: String(optRoomSecret || 'cinder_public_room'),
      manualDisconnect: false,
      disposed: false,
      retransmitInterval: null,
      heartbeatInterval: null,
    });

    // Reliable-ordered sequence & ACK retransmission structures
    this._nextOutboundSeq = 1;
    /** @type {Map<number, { msgSeq: number, wireEnvelope: object, sentAtMs: number, firstSentAtMs: number, retries: number }>} */
    this._unackedOutbound = new Map();
    /** @type {Map<string, Set<number>>} */
    this._seenInboundSeqBySender = new Map();

    // Outbound WebSocket stale movement snapshot coalescing queues (P0-3)
    /** @type {Map<string, object>} */
    this._pendingCoalescedEnvelopes = new Map();
    /** @type {Map<string, any>} */
    this._pendingDelayedCoalescedTimers = new Map();
    this._coalesceFlushScheduled = false;
    this._coalesceFlushTimer = null;

    this._stateListeners = new Set();
    this._messageListeners = new Set();
    this._reconnectListeners = new Set();
    this._activeTimers = new Set();

    this.telemetry = {
      packetsSent: 0,
      packetsReceived: 0,
      packetsDroppedOutboundSimulated: 0,
      packetsDroppedInboundSimulated: 0,
      packetsRetransmitted: 0,
      packetsAcked: 0,
      duplicatePacketsFiltered: 0,
      coalescedMovementSnapshots: 0,
      reconnectCount: 0,
      rttMs: null,
    };
  }

  get state() {
    return this._state;
  }

  get phase() {
    return this._phase;
  }

  get isConnected() {
    return this._state === 'CONNECTED';
  }

  get sessionToken() {
    const priv = getPrivateState(this);
    if (priv.disposed || priv.activeGeneration === 0 || !priv.authenticated) {
      return null;
    }
    return priv.sessionToken;
  }

  setNetworkImpairment(profile = {}) {
    if (profile !== undefined && !isPlainRecord(profile)) {
      throw new TypeError('setNetworkImpairment profile must be a plain object');
    }
    const p = profile || {};
    const latencyMs = readOwnDataProp(p, 'latencyMs');
    const jitterMs = readOwnDataProp(p, 'jitterMs');
    const packetLossRate = readOwnDataProp(p, 'packetLossRate');
    const loss = readOwnDataProp(p, 'loss');
    if (latencyMs !== undefined) {
      this.impairment.latencyMs = Math.max(0, Number(latencyMs) || 0);
    }
    if (jitterMs !== undefined) {
      this.impairment.jitterMs = Math.max(0, Number(jitterMs) || 0);
    }
    if (packetLossRate !== undefined || loss !== undefined) {
      this.impairment.packetLossRate = clampNum(packetLossRate ?? loss ?? 0, 0, 0.95);
    }
    return { ...this.impairment };
  }

  _isCurrentSocket(priv, gen, ws) {
    return !priv.disposed && gen > 0 && priv.activeGeneration === gen && priv.socket === ws;
  }

  _transitionState(nextState, nextPhase, options = {}) {
    if (!CONNECTION_STATES.includes(nextState)) {
      throw new Error(`Invalid ConnectionState transition target: ${String(nextState)}`);
    }
    const priv = getPrivateState(this);
    const prevState = this._state;
    const prevPhase = this._phase;
    this._state = nextState;
    if (nextPhase) {
      this._phase = nextPhase;
      if (this.phaseHistory[this.phaseHistory.length - 1] !== nextPhase) {
        this.phaseHistory.push(nextPhase);
      }
    }
    if (prevState !== nextState) {
      this.stateHistory.push(nextState);
      const reason = typeof options.reason === 'string' && options.reason ? options.reason : undefined;
      const meta = Object.freeze({
        phase: this._phase,
        prevPhase,
        generation: priv.generation,
        ...(reason ? { reason } : {}),
      });
      for (const listener of Array.from(this._stateListeners)) {
        listener(nextState, prevState, meta);
      }
    }
  }

  /**
   * Called by HostAuthoritativeSession during joinRoom / snapshot synchronization
   * so ConnectionState reflects real room handshake & initial sync progress.
   */
  notifySessionPhase(sessionState, sessionPhase) {
    const priv = getPrivateState(this);
    if (priv.disposed) return;
    if (
      (sessionState === 'CONNECTED' || sessionState === 'SYNCING' || sessionState === 'HANDSHAKING') &&
      (priv.activeGeneration === 0 || !priv.authenticated)
    ) {
      return;
    }
    this._transitionState(sessionState, sessionPhase, { reason: 'session_phase' });
  }

  onStateChange(listener) {
    const priv = getPrivateState(this);
    if (priv.disposed || typeof listener !== 'function') return () => {};
    this._stateListeners.add(listener);
    return () => {
      this._stateListeners.delete(listener);
    };
  }

  onMessage(listener) {
    const priv = getPrivateState(this);
    if (priv.disposed || typeof listener !== 'function') return () => {};
    this._messageListeners.add(listener);
    return () => {
      this._messageListeners.delete(listener);
    };
  }

  onTransportReconnected(listener) {
    const priv = getPrivateState(this);
    if (priv.disposed || typeof listener !== 'function') return () => {};
    this._reconnectListeners.add(listener);
    return () => {
      this._reconnectListeners.delete(listener);
    };
  }

  /**
   * Optional WebRTC DataChannel adapter attachment for P2P browser sessions.
   */
  attachWebRtcChannels(channels = {}) {
    const priv = getPrivateState(this);
    if (priv.disposed) {
      throw new Error('TransportLayer has been disposed');
    }
    if (!isPlainRecord(channels)) {
      throw new TypeError('attachWebRtcChannels requires a valid RTCDataChannel reliableChannel');
    }
    const reliableChannel = readOwnDataProp(channels, 'reliableChannel');
    const unreliableChannel = readOwnDataProp(channels, 'unreliableChannel') ?? null;
    if (!reliableChannel || typeof reliableChannel.send !== 'function') {
      throw new TypeError('attachWebRtcChannels requires a valid RTCDataChannel reliableChannel');
    }

    this._clearReconnectTimer(priv);
    this._invalidateActiveConnection(priv, TERMINATION_REASONS.SUPERSEDED, { clearUnacked: true });
    priv.manualDisconnect = false;
    priv.reconnectAttempts = 0;

    const gen = priv.generation + 1;
    priv.generation = gen;
    priv.activeGeneration = gen;
    priv.webrtcChannels = { reliableChannel, unreliableChannel };

    const handleEvent = (evt) => {
      if (priv.disposed || priv.activeGeneration !== gen || priv.webrtcChannels?.reliableChannel !== reliableChannel) {
        return;
      }
      const raw = evt?.data !== undefined ? evt.data : evt;
      this._onRawSocketPayload(raw, gen);
    };

    const handleClose = (evt) => {
      if (priv.disposed || priv.activeGeneration !== gen || priv.webrtcChannels?.reliableChannel !== reliableChannel) {
        return;
      }
      const authFailed = isAuthCloseEvent(evt);
      const reason = authFailed ? TERMINATION_REASONS.AUTH_FAILED : TERMINATION_REASONS.TRANSPORT_LOSS;
      this._invalidateActiveConnection(priv, reason, { clearUnacked: true });
      if (!priv.manualDisconnect && !priv.disposed) {
        this._transitionState('FAILED', 'error', { reason });
      }
    };

    const detachFns = [];
    if (typeof reliableChannel.addEventListener === 'function') {
      reliableChannel.addEventListener('message', handleEvent);
      reliableChannel.addEventListener('close', handleClose);
      detachFns.push(() => {
        reliableChannel.removeEventListener?.('message', handleEvent);
        reliableChannel.removeEventListener?.('close', handleClose);
      });
    } else {
      reliableChannel.onmessage = handleEvent;
      detachFns.push(() => {
        if (reliableChannel.onmessage === handleEvent) reliableChannel.onmessage = null;
      });
    }
    if (unreliableChannel) {
      if (typeof unreliableChannel.addEventListener === 'function') {
        unreliableChannel.addEventListener('message', handleEvent);
        detachFns.push(() => {
          unreliableChannel.removeEventListener?.('message', handleEvent);
        });
      } else {
        unreliableChannel.onmessage = handleEvent;
        detachFns.push(() => {
          if (unreliableChannel.onmessage === handleEvent) unreliableChannel.onmessage = null;
        });
      }
    }
    priv.detachActiveMedia = () => {
      for (const fn of detachFns) {
        try {
          fn();
        } catch (_err) {
          // Ignore channel listener detachment errors
        }
      }
    };

    priv.authenticated = true;
    priv.sessionToken = null;
    this._transitionState('HANDSHAKING', 'handshaking', { reason: 'webrtc_attached' });
  }

  _scheduleDelayed(priv, fn, delayMs, expectedGen) {
    if (priv.disposed || !expectedGen || priv.activeGeneration !== expectedGen) return null;
    if (delayMs <= 0) {
      fn();
      return null;
    }
    const timer = setTimeout(() => {
      this._activeTimers.delete(timer);
      if (!priv.disposed && priv.activeGeneration === expectedGen) {
        fn();
      }
    }, delayMs);
    this._activeTimers.add(timer);
    return timer;
  }

  _clearReconnectTimer(priv) {
    priv.reconnectSeq += 1;
    if (priv.reconnectTimer !== null) {
      clearTimeout(priv.reconnectTimer);
      priv.reconnectTimer = null;
    }
  }

  _clearGenerationTimers(priv) {
    for (const t of this._activeTimers) {
      clearTimeout(t);
    }
    this._activeTimers.clear();
    for (const dt of this._pendingDelayedCoalescedTimers.values()) {
      clearTimeout(dt);
    }
    this._pendingDelayedCoalescedTimers.clear();
    this._pendingCoalescedEnvelopes.clear();
    this._coalesceFlushScheduled = false;
    priv.coalesceGeneration = 0;
    if (this._coalesceFlushTimer) {
      clearTimeout(this._coalesceFlushTimer);
      this._coalesceFlushTimer = null;
    }
    if (priv.retransmitInterval !== null) {
      clearInterval(priv.retransmitInterval);
      priv.retransmitInterval = null;
    }
    if (priv.heartbeatInterval !== null) {
      clearInterval(priv.heartbeatInterval);
      priv.heartbeatInterval = null;
    }
  }

  _detachAndCloseActiveMedia(priv) {
    const detach = priv.detachActiveMedia;
    priv.detachActiveMedia = null;
    const sock = priv.socket;
    priv.socket = null;
    priv.webrtcChannels = null;
    if (typeof detach === 'function') {
      try {
        detach();
      } catch (_err) {
        // Ignore listener detach errors
      }
    }
    closeSocketSafely(sock);
  }

  _invalidateActiveConnection(priv, reason, { clearUnacked = false } = {}) {
    priv.activeGeneration = 0;
    priv.authenticated = false;
    priv.sessionToken = null;
    const inFlight = priv.inFlight;
    priv.inFlight = null;
    this._clearGenerationTimers(priv);
    if (clearUnacked) {
      this._unackedOutbound.clear();
    }
    this._detachAndCloseActiveMedia(priv);
    if (inFlight && typeof inFlight.abort === 'function') {
      inFlight.abort(reason);
    }
  }

  _computeSimulatedOneWayDelayMs() {
    const baseOneWay = this.impairment.latencyMs * 0.5;
    if (baseOneWay <= 0 && this.impairment.jitterMs <= 0) return 0;
    const jitter = this.impairment.jitterMs > 0 ? (this._rng() * 2 - 1) * this.impairment.jitterMs : 0;
    return Math.max(0, Math.round(baseOneWay + jitter));
  }

  _shouldDropPacketSimulated(wireType) {
    if (this.impairment.packetLossRate <= 0) return false;
    if (
      wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE ||
      wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_RESPONSE ||
      wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK
    ) {
      return false;
    }
    return this._rng() < this.impairment.packetLossRate;
  }

  async connect(endpointUrl) {
    const priv = getPrivateState(this);
    if (priv.disposed) {
      throw createCancelError(TERMINATION_REASONS.DISPOSED);
    }
    const rawTarget = endpointUrl === undefined ? this.endpointUrl : endpointUrl;
    const targetUrl = parseWebSocketEndpoint(rawTarget);
    if (!targetUrl) {
      this._clearReconnectTimer(priv);
      this._invalidateActiveConnection(priv, TERMINATION_REASONS.INVALID_ENDPOINT, { clearUnacked: true });
      priv.reconnectAttempts = 0;
      this._transitionState('FAILED', 'error', { reason: TERMINATION_REASONS.INVALID_ENDPOINT });
      throw createTransportError(
        'TransportLayer.connect requires a valid ws:// or wss:// endpointUrl',
        'INVALID_ENDPOINT'
      );
    }
    return this._connectInternal(targetUrl, { fromRetryTimer: false });
  }

  async _connectInternal(targetUrl, { fromRetryTimer = false } = {}) {
    const priv = getPrivateState(this);
    if (priv.disposed) {
      throw createCancelError(TERMINATION_REASONS.DISPOSED);
    }
    if (fromRetryTimer && priv.manualDisconnect) {
      throw createCancelError(TERMINATION_REASONS.MANUAL_DISCONNECT);
    }

    const isReconnecting = fromRetryTimer || this._state === 'RECONNECTING';
    this.endpointUrl = targetUrl;
    if (!fromRetryTimer) {
      priv.manualDisconnect = false;
      priv.reconnectAttempts = 0;
      this._clearReconnectTimer(priv);
      this._invalidateActiveConnection(priv, TERMINATION_REASONS.SUPERSEDED, {
        clearUnacked: !isReconnecting,
      });
    } else if (priv.inFlight || priv.activeGeneration !== 0) {
      this._invalidateActiveConnection(priv, TERMINATION_REASONS.SUPERSEDED, { clearUnacked: false });
    }

    const gen = priv.generation + 1;
    priv.generation = gen;
    priv.activeGeneration = gen;
    const cancelToken = createCancelToken();
    priv.inFlight = {
      gen,
      abort: (reason) => cancelToken.abort(reason),
    };

    const assertStillCurrent = () => {
      if (priv.disposed) {
        throw createCancelError(TERMINATION_REASONS.DISPOSED);
      }
      if (priv.activeGeneration !== gen || cancelToken.aborted) {
        throw createCancelError(cancelToken.reason || TERMINATION_REASONS.SUPERSEDED);
      }
    };

    if (!isReconnecting) {
      this._transitionState('CONNECTING', 'signaling', { reason: 'connect' });
      assertStillCurrent();
      this._transitionState('CONNECTING', 'connecting', { reason: 'connect' });
      assertStillCurrent();
    }

    const handleConnectFailure = (err) => {
      if (priv.activeGeneration !== gen || priv.disposed) {
        if (cancelToken.aborted) {
          throw createCancelError(cancelToken.reason);
        }
        throw err;
      }

      const authFailed = isAuthError(err);
      const failureReason = authFailed
        ? TERMINATION_REASONS.AUTH_FAILED
        : isReconnecting
          ? TERMINATION_REASONS.TRANSPORT_LOSS
          : TERMINATION_REASONS.CONNECT_FAILED;

      priv.inFlight = null;
      this._invalidateActiveConnection(priv, failureReason, {
        clearUnacked: authFailed || !isReconnecting || !this.autoReconnect,
      });

      if (authFailed) {
        this._clearReconnectTimer(priv);
        priv.reconnectAttempts = 0;
        this._transitionState('FAILED', 'error', { reason: TERMINATION_REASONS.AUTH_FAILED });
        throw err;
      }

      if (
        !priv.manualDisconnect &&
        isReconnecting &&
        this.autoReconnect &&
        priv.reconnectAttempts < this.maxReconnectAttempts
      ) {
        this._scheduleAutoReconnect(priv);
        throw err;
      }

      this._clearReconnectTimer(priv);
      this._unackedOutbound.clear();
      this._transitionState('FAILED', 'error', {
        reason: isReconnecting && this.autoReconnect ? TERMINATION_REASONS.RECONNECT_EXHAUSTED : failureReason,
      });
      throw err;
    };

    let ws;
    try {
      ws = await this._openUnderlyingWebSocket(targetUrl, cancelToken);
    } catch (err) {
      handleConnectFailure(err);
    }

    if (priv.disposed || priv.activeGeneration !== gen || cancelToken.aborted) {
      closeSocketSafely(ws);
      throw createCancelError(
        priv.disposed ? TERMINATION_REASONS.DISPOSED : cancelToken.reason || TERMINATION_REASONS.SUPERSEDED
      );
    }

    priv.socket = ws;
    priv.authenticated = false;
    priv.sessionToken = null;
    this._transitionState(isReconnecting ? 'RECONNECTING' : 'HANDSHAKING', 'handshaking', {
      reason: 'handshake',
    });
    if (priv.disposed || priv.activeGeneration !== gen || cancelToken.aborted || priv.socket !== ws) {
      closeSocketSafely(ws);
      throw createCancelError(
        priv.disposed ? TERMINATION_REASONS.DISPOSED : cancelToken.reason || TERMINATION_REASONS.SUPERSEDED
      );
    }

    try {
      await this._awaitChallengeResponseHandshake(ws, gen, cancelToken);
    } catch (err) {
      handleConnectFailure(err);
    }

    if (!this._isCurrentSocket(priv, gen, ws) || cancelToken.aborted) {
      closeSocketSafely(ws);
      throw createCancelError(
        priv.disposed ? TERMINATION_REASONS.DISPOSED : cancelToken.reason || TERMINATION_REASONS.SUPERSEDED
      );
    }

    if (priv.inFlight?.gen === gen) {
      priv.inFlight = null;
    }
    priv.reconnectAttempts = 0;
    this._startReliabilityAndHeartbeatLoops(priv, gen);

    if (this.promoteToConnectedOnHandshake) {
      this._transitionState('CONNECTED', 'connected', { reason: 'transport_ready' });
    }

    if (isReconnecting && this._isCurrentSocket(priv, gen, ws)) {
      this.telemetry.reconnectCount += 1;
      const readyEvent = Object.freeze({
        peerId: this.localPeerId,
        generation: gen,
        transportReady: true,
      });
      for (const fn of Array.from(this._reconnectListeners)) {
        if (!this._isCurrentSocket(priv, gen, ws)) break;
        fn(readyEvent);
      }
    }
  }

  async _openUnderlyingWebSocket(urlStr, cancelToken = null) {
    if (cancelToken?.aborted) {
      throw createCancelError(cancelToken.reason);
    }
    const parsed = new URL(urlStr);
    parsed.searchParams.set('peerId', this.localPeerId);
    const fullUrl = parsed.toString();

    const WsCtor =
      this.WebSocketImpl ||
      (typeof globalThis !== 'undefined' && typeof globalThis.WebSocket === 'function'
        ? globalThis.WebSocket
        : null);

    if (!WsCtor && typeof process !== 'undefined' && process.versions?.node) {
      return openNodeRfc6455Socket(fullUrl, this.connectTimeoutMs, cancelToken);
    }

    if (!WsCtor) {
      throw createTransportError('No WebSocket runtime available', 'NO_WEBSOCKET_RUNTIME');
    }

    return new Promise((resolve, reject) => {
      let settled = false;
      let ws;
      try {
        ws = new WsCtor(fullUrl);
      } catch (_err) {
        reject(createTransportError('WEBSOCKET_CONNECT_FAILED', 'WEBSOCKET_CONNECT_FAILED'));
        return;
      }
      if ('binaryType' in ws) {
        ws.binaryType = 'arraybuffer';
      }

      let timer = null;
      const cleanup = () => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        if (cancelToken) {
          cancelToken.onAbort = null;
        }
        if (typeof ws.removeEventListener === 'function') {
          ws.removeEventListener('open', onOpen);
          ws.removeEventListener('error', onError);
          ws.removeEventListener('close', onClose);
        } else {
          if (ws.onopen === onOpen) ws.onopen = null;
          if (ws.onerror === onError) ws.onerror = null;
          if (ws.onclose === onClose) ws.onclose = null;
        }
      };

      const onOpen = () => {
        if (settled) return;
        settled = true;
        cleanup();
        let earlyActive = true;
        const earlyState = { messages: [], closeEvent: null, detach: null };
        const onEarlyMessage = (evt) => {
          if (earlyActive) earlyState.messages.push(evt);
        };
        const onEarlyClose = (evt) => {
          if (earlyActive && !earlyState.closeEvent) {
            earlyState.closeEvent = evt || { code: 1006, reason: '' };
          }
        };
        earlyState.detach = () => {
          if (!earlyActive) return;
          earlyActive = false;
          if (typeof ws.removeEventListener === 'function') {
            ws.removeEventListener('message', onEarlyMessage);
            ws.removeEventListener('close', onEarlyClose);
          } else {
            if (ws.onmessage === onEarlyMessage) ws.onmessage = null;
            if (ws.onclose === onEarlyClose) ws.onclose = null;
          }
        };
        if (typeof ws.addEventListener === 'function') {
          ws.addEventListener('message', onEarlyMessage);
          ws.addEventListener('close', onEarlyClose);
        } else {
          ws.onmessage = onEarlyMessage;
          ws.onclose = onEarlyClose;
        }
        SOCKET_EARLY_STATE.set(ws, earlyState);
        resolve(ws);
      };

      const onError = (err) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (isAuthError(err)) {
          reject(createTransportError('WEBSOCKET_AUTH_FAILED', 'AUTH_FAILED', { authRejected: true }));
          return;
        }
        reject(err instanceof Error ? err : createTransportError('WEBSOCKET_CONNECT_FAILED', 'WEBSOCKET_CONNECT_FAILED'));
      };

      const onClose = (evt) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (isAuthCloseEvent(evt)) {
          reject(createTransportError('WEBSOCKET_AUTH_REJECTED', 'AUTH_FAILED', { authRejected: true }));
          return;
        }
        reject(createTransportError('WEBSOCKET_CLOSED_BEFORE_OPEN', 'WEBSOCKET_CONNECT_FAILED'));
      };

      timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        closeSocketSafely(ws);
        reject(createTransportError('CONNECT_TIMEOUT', 'CONNECT_TIMEOUT'));
      }, this.connectTimeoutMs);

      if (cancelToken) {
        cancelToken.onAbort = (reason) => {
          if (settled) return;
          settled = true;
          cleanup();
          closeSocketSafely(ws);
          reject(createCancelError(reason));
        };
      }

      if (typeof ws.addEventListener === 'function') {
        ws.addEventListener('open', onOpen);
        ws.addEventListener('error', onError);
        ws.addEventListener('close', onClose);
      } else {
        ws.onopen = onOpen;
        ws.onerror = onError;
        ws.onclose = onClose;
      }

      if (cancelToken?.aborted && !settled) {
        settled = true;
        cleanup();
        closeSocketSafely(ws);
        reject(createCancelError(cancelToken.reason));
      }
    });
  }

  _awaitChallengeResponseHandshake(ws, gen, cancelToken = null) {
    const priv = getPrivateState(this);
    const earlyState = SOCKET_EARLY_STATE.get(ws) || null;
    if (earlyState) {
      SOCKET_EARLY_STATE.delete(ws);
      if (typeof earlyState.detach === 'function') {
        try {
          earlyState.detach();
        } catch (_err) {
          // Ignore early listener detach errors
        }
      }
    }
    if (cancelToken?.aborted || !this._isCurrentSocket(priv, gen, ws)) {
      return Promise.reject(createCancelError(cancelToken?.reason || TERMINATION_REASONS.SUPERSEDED));
    }
    if (earlyState?.closeEvent) {
      if (isAuthCloseEvent(earlyState.closeEvent)) {
        return Promise.reject(createTransportError('SIGNAL_AUTH_REJECTED', 'AUTH_FAILED', { authRejected: true }));
      }
      return Promise.reject(
        createTransportError('SOCKET_CLOSED_DURING_HANDSHAKE', 'SOCKET_CLOSED_DURING_HANDSHAKE')
      );
    }
    if (ws.readyState === 2 || ws.readyState === 3) {
      return Promise.reject(
        createTransportError('SOCKET_CLOSED_DURING_HANDSHAKE', 'SOCKET_CLOSED_DURING_HANDSHAKE')
      );
    }

    return new Promise((resolve, reject) => {
      let handshakeState = 'pending'; // 'pending' | 'succeeded' | 'failed'
      let challengeResponseSent = false;
      let detached = false;

      const clearHandshakeTimer = () => {
        clearTimeout(timeout);
        this._activeTimers.delete(timeout);
      };

      const clearAbort = () => {
        if (cancelToken) {
          cancelToken.onAbort = null;
        }
      };

      const detach = () => {
        if (detached) return;
        detached = true;
        clearHandshakeTimer();
        clearAbort();
        if (typeof ws.removeEventListener === 'function') {
          ws.removeEventListener('message', onMessage);
          ws.removeEventListener('close', onClose);
        } else {
          if (ws.onmessage === onMessage) ws.onmessage = null;
          if (ws.onclose === onClose) ws.onclose = null;
        }
      };

      const failHandshake = (err) => {
        if (handshakeState !== 'pending') return;
        handshakeState = 'failed';
        detach();
        if (priv.detachActiveMedia === detach) {
          priv.detachActiveMedia = null;
        }
        reject(err);
      };

      const timeout = setTimeout(() => {
        failHandshake(createTransportError('CHALLENGE_HANDSHAKE_TIMEOUT', 'CHALLENGE_HANDSHAKE_TIMEOUT'));
      }, this.connectTimeoutMs);
      this._activeTimers.add(timeout);

      if (cancelToken) {
        cancelToken.onAbort = (reason) => {
          failHandshake(createCancelError(reason));
        };
      }

      const onMessage = (evt) => {
        if (!this._isCurrentSocket(priv, gen, ws)) return;
        const raw = evt?.data !== undefined ? evt.data : evt;
        if (handshakeState === 'pending') {
          const parsed = deserializeWirePacket(raw);
          if (!parsed.ok || !isPlainRecord(parsed.packet)) return;
          const pkt = parsed.packet;

          if (pkt.wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE) {
            if (challengeResponseSent || typeof pkt.nonce !== 'string' || !pkt.nonce.trim()) {
              return;
            }
            const proof = computeChallengeResponseProof(
              pkt.nonce,
              this.localPeerId,
              WIRE_PROTOCOL_VERSION,
              priv.roomSecret
            );
            challengeResponseSent = true;
            this._writeToActiveSocket(
              priv,
              {
                wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_RESPONSE,
                protocolVersion: WIRE_PROTOCOL_VERSION,
                fromPeerId: this.localPeerId,
                nonce: pkt.nonce,
                proof,
                clientSentAtMs: Date.now(),
              },
              gen
            );
            return;
          }

          if (SIGNAL_AUTH_REJECT_TYPES.has(pkt.wireType)) {
            failHandshake(createTransportError('SIGNAL_AUTH_REJECTED', 'AUTH_FAILED', { authRejected: true }));
            return;
          }

          if (pkt.wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK) {
            if (
              pkt.ok === false ||
              (pkt.protocolVersion !== undefined && pkt.protocolVersion !== WIRE_PROTOCOL_VERSION) ||
              (pkt.peerId !== undefined && String(pkt.peerId).trim() !== this.localPeerId)
            ) {
              failHandshake(createTransportError('SIGNAL_AUTH_REJECTED', 'AUTH_FAILED', { authRejected: true }));
              return;
            }
            handshakeState = 'succeeded';
            clearHandshakeTimer();
            clearAbort();
            priv.authenticated = true;
            priv.sessionToken =
              typeof pkt.sessionToken === 'string' && pkt.sessionToken.trim()
                ? pkt.sessionToken.trim()
                : null;
            if (typeof pkt.clientSentAtMs === 'number' && Number.isFinite(pkt.clientSentAtMs)) {
              this.telemetry.rttMs = Math.max(1, Date.now() - pkt.clientSentAtMs + this.impairment.latencyMs);
            }
            resolve();
            return;
          }
          return;
        }

        if (handshakeState === 'succeeded') {
          this._onRawSocketPayload(raw, gen);
        }
      };

      const onClose = (evt) => {
        if (!this._isCurrentSocket(priv, gen, ws)) {
          if (handshakeState === 'pending') {
            failHandshake(createCancelError(cancelToken?.reason || TERMINATION_REASONS.SUPERSEDED));
          }
          return;
        }
        if (handshakeState === 'pending') {
          if (isAuthCloseEvent(evt)) {
            failHandshake(createTransportError('SIGNAL_AUTH_REJECTED', 'AUTH_FAILED', { authRejected: true }));
            return;
          }
          failHandshake(
            createTransportError('SOCKET_CLOSED_DURING_HANDSHAKE', 'SOCKET_CLOSED_DURING_HANDSHAKE')
          );
          return;
        }
        if (handshakeState === 'succeeded') {
          this._handleUnexpectedSocketClose(gen, ws, evt);
        }
      };

      priv.detachActiveMedia = detach;
      if (typeof ws.addEventListener === 'function') {
        ws.addEventListener('message', onMessage);
        ws.addEventListener('close', onClose);
      } else {
        ws.onmessage = onMessage;
        ws.onclose = onClose;
      }

      if (earlyState && earlyState.messages.length > 0) {
        for (let i = 0; i < earlyState.messages.length; i += 1) {
          if (handshakeState === 'failed' || !this._isCurrentSocket(priv, gen, ws)) break;
          onMessage(earlyState.messages[i]);
        }
      }
    });
  }

  _handleUnexpectedSocketClose(gen, ws, evt = null) {
    const priv = getPrivateState(this);
    if (!this._isCurrentSocket(priv, gen, ws)) {
      return;
    }
    const authFailed = isAuthCloseEvent(evt);
    const reason = authFailed ? TERMINATION_REASONS.AUTH_FAILED : TERMINATION_REASONS.TRANSPORT_LOSS;
    this._invalidateActiveConnection(priv, reason, {
      clearUnacked: authFailed || priv.manualDisconnect || priv.disposed || !this.autoReconnect,
    });
    if (priv.manualDisconnect || priv.disposed) {
      return;
    }
    if (authFailed) {
      this._clearReconnectTimer(priv);
      priv.reconnectAttempts = 0;
      this._transitionState('FAILED', 'error', { reason: TERMINATION_REASONS.AUTH_FAILED });
      return;
    }
    this._transitionState('RECONNECTING', 'reconnecting', { reason: TERMINATION_REASONS.TRANSPORT_LOSS });
    if (priv.manualDisconnect || priv.disposed || priv.activeGeneration !== 0 || priv.inFlight) {
      return;
    }
    if (this.autoReconnect) {
      this._scheduleAutoReconnect(priv);
    } else {
      this._transitionState('FAILED', 'error', { reason: TERMINATION_REASONS.TRANSPORT_LOSS });
    }
  }

  _scheduleAutoReconnect(priv = getPrivateState(this)) {
    if (
      priv.manualDisconnect ||
      priv.disposed ||
      priv.reconnectTimer !== null ||
      priv.inFlight !== null ||
      priv.activeGeneration !== 0 ||
      !this.endpointUrl
    ) {
      return;
    }
    if (priv.reconnectAttempts >= this.maxReconnectAttempts) {
      this._unackedOutbound.clear();
      this._transitionState('FAILED', 'error', { reason: TERMINATION_REASONS.RECONNECT_EXHAUSTED });
      return;
    }
    const exp = Math.min(6, priv.reconnectAttempts);
    const delayMs = Math.min(this.reconnectMaxDelayMs, this.reconnectBaseDelayMs * (2 ** exp));
    priv.reconnectAttempts += 1;
    priv.reconnectSeq += 1;
    const scheduledSeq = priv.reconnectSeq;

    priv.reconnectTimer = setTimeout(async () => {
      if (priv.reconnectSeq !== scheduledSeq) return;
      priv.reconnectTimer = null;
      if (
        priv.manualDisconnect ||
        priv.disposed ||
        priv.inFlight !== null ||
        priv.activeGeneration !== 0 ||
        this._state !== 'RECONNECTING'
      ) {
        return;
      }
      const targetUrl = parseWebSocketEndpoint(this.endpointUrl);
      if (!targetUrl) {
        this._unackedOutbound.clear();
        this._transitionState('FAILED', 'error', { reason: TERMINATION_REASONS.INVALID_ENDPOINT });
        return;
      }
      try {
        await this._connectInternal(targetUrl, { fromRetryTimer: true });
      } catch (_err) {
        // Further retries or FAILED transition handled inside _connectInternal()
      }
    }, delayMs);
  }

  _startReliabilityAndHeartbeatLoops(priv, gen) {
    if (priv.retransmitInterval !== null) clearInterval(priv.retransmitInterval);
    if (priv.heartbeatInterval !== null) clearInterval(priv.heartbeatInterval);

    priv.retransmitInterval = setInterval(() => {
      if (priv.disposed || priv.activeGeneration !== gen || !priv.authenticated) return;
      const now = Date.now();
      const rtoMs = Math.max(120, Math.round(this.impairment.latencyMs * 1.7 + 75));
      for (const [seq, entry] of this._unackedOutbound.entries()) {
        if (priv.disposed || priv.activeGeneration !== gen || !priv.authenticated) return;
        if (now - entry.sentAtMs >= rtoMs) {
          if (entry.retries >= 28) {
            this._unackedOutbound.delete(seq);
            continue;
          }
          entry.retries += 1;
          entry.sentAtMs = now;
          this.telemetry.packetsRetransmitted += 1;
          this._dispatchEnvelopeWithImpairment(priv, entry.wireEnvelope, null, gen);
        }
      }
    }, 45);

    priv.heartbeatInterval = setInterval(() => {
      if (priv.disposed || priv.activeGeneration !== gen || !priv.authenticated) return;
      this._dispatchEnvelopeWithImpairment(
        priv,
        {
          wireType: WIRE_MESSAGE_TYPES.HEARTBEAT_PING,
          channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
          fromPeerId: this.localPeerId,
          targetPeerId: '*',
          sentAtMs: Date.now(),
        },
        null,
        gen
      );
    }, this.heartbeatIntervalMs);
  }

  _writeToActiveSocket(priv, wireObj, expectedGen) {
    if (priv.disposed || !expectedGen || priv.activeGeneration !== expectedGen) {
      return false;
    }
    const serialized = serializeWirePacket(wireObj);
    if (priv.webrtcChannels) {
      const dc =
        wireObj.channel === RELIABILITY_CHANNELS.UNRELIABLE_FAST && priv.webrtcChannels.unreliableChannel
          ? priv.webrtcChannels.unreliableChannel
          : priv.webrtcChannels.reliableChannel;
      if ('readyState' in dc && dc.readyState !== 'open' && dc.readyState !== 1) {
        return false;
      }
      try {
        dc.send(serialized);
      } catch (_err) {
        return false;
      }
      this.telemetry.packetsSent += 1;
      return true;
    }
    const sock = priv.socket;
    if (!sock || sock.readyState !== 1) return false;
    try {
      sock.send(serialized);
    } catch (_err) {
      return false;
    }
    this.telemetry.packetsSent += 1;
    return true;
  }

  _dispatchEnvelopeWithImpairment(priv, wireEnvelope, coalesceKey, expectedGen) {
    if (priv.disposed || !expectedGen || priv.activeGeneration !== expectedGen || !priv.authenticated) {
      return;
    }
    if (this._shouldDropPacketSimulated(wireEnvelope.wireType)) {
      this.telemetry.packetsDroppedOutboundSimulated += 1;
      return;
    }
    const delayMs = this._computeSimulatedOneWayDelayMs();
    if (delayMs > 0 && coalesceKey) {
      const prevTimer = this._pendingDelayedCoalescedTimers.get(coalesceKey);
      if (prevTimer) {
        clearTimeout(prevTimer);
        this._activeTimers.delete(prevTimer);
        this._pendingDelayedCoalescedTimers.delete(coalesceKey);
        this.telemetry.coalescedMovementSnapshots += 1;
      }
      const timer = setTimeout(() => {
        this._activeTimers.delete(timer);
        if (this._pendingDelayedCoalescedTimers.get(coalesceKey) === timer) {
          this._pendingDelayedCoalescedTimers.delete(coalesceKey);
        }
        if (!priv.disposed && priv.activeGeneration === expectedGen && priv.authenticated) {
          this._writeToActiveSocket(priv, wireEnvelope, expectedGen);
        }
      }, delayMs);
      this._activeTimers.add(timer);
      this._pendingDelayedCoalescedTimers.set(coalesceKey, timer);
      return;
    }

    this._scheduleDelayed(
      priv,
      () => {
        if (!priv.disposed && priv.activeGeneration === expectedGen && priv.authenticated) {
          this._writeToActiveSocket(priv, wireEnvelope, expectedGen);
        }
      },
      delayMs,
      expectedGen
    );
  }

  _resolveMovementCoalesceKey(pktObj, options, wireType, channel, targetPeerId) {
    const optCoalesce = readOwnDataProp(options, 'coalesce');
    if (!this.coalesceMovementSnapshots || optCoalesce === false) {
      return null;
    }
    const optKey = readOwnDataProp(options, 'coalesceKey');
    if (typeof optKey === 'string' && optKey.trim()) {
      return optKey.trim();
    }
    const pktKey = readOwnDataProp(pktObj, 'coalesceKey');
    if (typeof pktKey === 'string' && pktKey.trim()) {
      return pktKey.trim();
    }
    const isMovementFlag = readOwnDataProp(pktObj, 'isMovementSnapshot');
    const position = readOwnDataProp(pktObj, 'position');
    const actorId = readOwnDataProp(pktObj, 'actorId');
    const peerId = readOwnDataProp(pktObj, 'peerId');
    const isMovementPacket =
      wireType === WIRE_MESSAGE_TYPES.MOVEMENT_SNAPSHOT ||
      isMovementFlag === true ||
      (channel === RELIABILITY_CHANNELS.UNRELIABLE_FAST &&
        position &&
        typeof position === 'object' &&
        (actorId || peerId));
    if (!isMovementPacket) {
      return null;
    }
    const actorToken = String(actorId || peerId || this.localPeerId).trim();
    return `move::${targetPeerId}::${actorToken}`;
  }

  _enqueueCoalescedOutbound(priv, coalesceKey, fastEnvelope, gen) {
    if (priv.disposed || !gen || priv.activeGeneration !== gen || !priv.authenticated) {
      return;
    }
    if (priv.coalesceGeneration !== gen) {
      this._pendingCoalescedEnvelopes.clear();
      this._coalesceFlushScheduled = false;
      if (this._coalesceFlushTimer) {
        clearTimeout(this._coalesceFlushTimer);
        this._coalesceFlushTimer = null;
      }
      priv.coalesceGeneration = gen;
    }
    if (this._pendingCoalescedEnvelopes.has(coalesceKey)) {
      this.telemetry.coalescedMovementSnapshots += 1;
    }
    this._pendingCoalescedEnvelopes.set(coalesceKey, fastEnvelope);

    if (this._coalesceFlushScheduled) return;
    this._coalesceFlushScheduled = true;

    if (this.movementCoalesceWindowMs > 0) {
      this._coalesceFlushTimer = setTimeout(() => {
        if (priv.coalesceGeneration !== gen || priv.activeGeneration !== gen) return;
        this._coalesceFlushTimer = null;
        this._flushCoalescedSnapshotsForGeneration(priv, gen);
      }, this.movementCoalesceWindowMs);
    } else {
      queueMicrotask(() => {
        this._flushCoalescedSnapshotsForGeneration(priv, gen);
      });
    }
  }

  _flushCoalescedSnapshotsForGeneration(priv, expectedGen) {
    if (
      expectedGen !== null &&
      (priv.disposed || priv.activeGeneration !== expectedGen || !priv.authenticated || priv.coalesceGeneration !== expectedGen)
    ) {
      return 0;
    }
    this._coalesceFlushScheduled = false;
    if (this._coalesceFlushTimer) {
      clearTimeout(this._coalesceFlushTimer);
      this._coalesceFlushTimer = null;
    }
    const gen = priv.activeGeneration;
    if (priv.disposed || gen === 0 || !priv.authenticated || priv.coalesceGeneration !== gen) {
      this._pendingCoalescedEnvelopes.clear();
      priv.coalesceGeneration = 0;
      return 0;
    }
    if (this._pendingCoalescedEnvelopes.size === 0) return 0;

    const entries = Array.from(this._pendingCoalescedEnvelopes.entries());
    this._pendingCoalescedEnvelopes.clear();
    for (let i = 0; i < entries.length; i += 1) {
      if (priv.disposed || priv.activeGeneration !== gen || !priv.authenticated) break;
      const [key, env] = entries[i];
      this._dispatchEnvelopeWithImpairment(priv, env, key, gen);
    }
    return entries.length;
  }

  /**
   * Flushes all queued coalesced movement snapshots to the underlying transport immediately.
   */
  flushCoalescedSnapshots() {
    const priv = getPrivateState(this);
    return this._flushCoalescedSnapshotsForGeneration(priv, null);
  }

  /**
   * Sends a coalescible movement snapshot over UNRELIABLE_FAST, superseding any unsent
   * stale movement snapshot for the same actor before WebSocket flush.
   */
  sendMovementSnapshot(snapshot = {}, options = {}) {
    if (snapshot !== undefined && !isPlainRecord(snapshot)) {
      throw new TypeError('sendMovementSnapshot snapshot must be a plain object');
    }
    if (options !== undefined && !isPlainRecord(options)) {
      throw new TypeError('sendMovementSnapshot options must be a plain object');
    }
    if (snapshot) assertOwnDataProperties(snapshot, 'sendMovementSnapshot');
    if (options) assertOwnDataProperties(options, 'sendMovementSnapshot');
    return this.send(
      {
        ...snapshot,
        wireType: WIRE_MESSAGE_TYPES.MOVEMENT_SNAPSHOT,
        channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
        isMovementSnapshot: true,
      },
      {
        ...options,
        channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
      }
    );
  }

  /**
   * Sends a packet across the transport (`NetworkTransport.send(packet)`).
   */
  send(packet, options = {}) {
    const priv = getPrivateState(this);
    if (priv.disposed) return;
    if (options !== undefined && !isPlainRecord(options)) {
      throw new TypeError('TransportLayer.send options must be a plain object');
    }
    const gen = priv.activeGeneration;
    if (gen === 0 || !priv.authenticated) {
      return 0;
    }
    const opts = options || {};
    const pktObj = packet && typeof packet === 'object' ? packet : { payload: packet };
    const optChannel = readOwnDataProp(opts, 'channel');
    const pktChannel = readOwnDataProp(pktObj, 'channel');
    const channel = optChannel || pktChannel || RELIABILITY_CHANNELS.RELIABLE_ORDERED;
    const targetPeerId = readOwnDataProp(opts, 'targetPeerId') || readOwnDataProp(pktObj, 'targetPeerId') || '*';
    const wireType = readOwnDataProp(pktObj, 'wireType') || 'APP_PACKET';

    const coalesceKey = this._resolveMovementCoalesceKey(pktObj, opts, wireType, channel, targetPeerId);
    if (coalesceKey && channel === RELIABILITY_CHANNELS.UNRELIABLE_FAST) {
      const coalescedEnvelope = {
        ...pktObj,
        wireType,
        channel,
        fromPeerId: this.localPeerId,
        targetPeerId,
        coalesceKey,
        sentAtMs: Date.now(),
      };
      this._enqueueCoalescedOutbound(priv, coalesceKey, coalescedEnvelope, gen);
      return 0;
    }

    if (channel === RELIABILITY_CHANNELS.RELIABLE_ORDERED && wireType !== WIRE_MESSAGE_TYPES.PACKET_ACK) {
      const msgSeq = this._nextOutboundSeq;
      this._nextOutboundSeq += 1;
      const now = Date.now();
      const wireEnvelope = {
        ...pktObj,
        wireType,
        channel,
        fromPeerId: this.localPeerId,
        targetPeerId,
        msgSeq,
        sentAtMs: now,
      };
      this._unackedOutbound.set(msgSeq, {
        msgSeq,
        wireEnvelope,
        sentAtMs: now,
        firstSentAtMs: now,
        retries: 0,
      });
      this._dispatchEnvelopeWithImpairment(priv, wireEnvelope, null, gen);
      return msgSeq;
    }

    const fastEnvelope = {
      ...pktObj,
      wireType,
      channel,
      fromPeerId: this.localPeerId,
      targetPeerId,
      sentAtMs: Date.now(),
    };
    this._dispatchEnvelopeWithImpairment(priv, fastEnvelope, null, gen);
    return 0;
  }

  _onRawSocketPayload(raw, expectedGen) {
    const priv = getPrivateState(this);
    if (priv.disposed || !expectedGen || priv.activeGeneration !== expectedGen || !priv.authenticated) {
      return;
    }
    const parsed = deserializeWirePacket(raw);
    if (!parsed.ok || !isPlainRecord(parsed.packet)) return;
    const pkt = parsed.packet;

    if (
      pkt.wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE ||
      pkt.wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_RESPONSE ||
      pkt.wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK ||
      SIGNAL_AUTH_REJECT_TYPES.has(pkt.wireType)
    ) {
      return;
    }

    if (pkt.fromPeerId === this.localPeerId) return;
    if (pkt.targetPeerId && pkt.targetPeerId !== '*' && pkt.targetPeerId !== this.localPeerId) {
      return;
    }

    const inboundDelayMs = this._computeSimulatedOneWayDelayMs();
    this._scheduleDelayed(
      priv,
      () => {
        this._deliverInboundPacket(pkt, expectedGen);
      },
      inboundDelayMs,
      expectedGen
    );
  }

  _deliverInboundPacket(pkt, expectedGen) {
    const priv = getPrivateState(this);
    if (priv.disposed || !expectedGen || priv.activeGeneration !== expectedGen || !priv.authenticated) {
      return;
    }
    this.telemetry.packetsReceived += 1;

    if (pkt.wireType === WIRE_MESSAGE_TYPES.PACKET_ACK) {
      const ackSeq = Number(pkt.ackSeq);
      const pending = this._unackedOutbound.get(ackSeq);
      if (pending) {
        this.telemetry.rttMs = Math.max(1, Date.now() - pending.firstSentAtMs);
        this._unackedOutbound.delete(ackSeq);
        this.telemetry.packetsAcked += 1;
      }
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.HEARTBEAT_PING) {
      this._dispatchEnvelopeWithImpairment(
        priv,
        {
          wireType: WIRE_MESSAGE_TYPES.HEARTBEAT_PONG,
          channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
          fromPeerId: this.localPeerId,
          targetPeerId: pkt.fromPeerId,
          pingSentAtMs: pkt.sentAtMs,
          sentAtMs: Date.now(),
        },
        null,
        expectedGen
      );
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.HEARTBEAT_PONG) {
      if (typeof pkt.pingSentAtMs === 'number' && Number.isFinite(pkt.pingSentAtMs)) {
        this.telemetry.rttMs = Math.max(1, Date.now() - pkt.pingSentAtMs);
      }
      return;
    }

    if (
      pkt.channel === RELIABILITY_CHANNELS.RELIABLE_ORDERED &&
      Number.isInteger(pkt.msgSeq) &&
      pkt.fromPeerId
    ) {
      this._dispatchEnvelopeWithImpairment(
        priv,
        {
          wireType: WIRE_MESSAGE_TYPES.PACKET_ACK,
          channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
          fromPeerId: this.localPeerId,
          targetPeerId: pkt.fromPeerId,
          ackSeq: pkt.msgSeq,
          sentAtMs: Date.now(),
        },
        null,
        expectedGen
      );

      let seenSet = this._seenInboundSeqBySender.get(pkt.fromPeerId);
      if (!seenSet) {
        seenSet = new Set();
        this._seenInboundSeqBySender.set(pkt.fromPeerId, seenSet);
      }
      if (seenSet.has(pkt.msgSeq)) {
        this.telemetry.duplicatePacketsFiltered += 1;
        return;
      }
      seenSet.add(pkt.msgSeq);
      if (seenSet.size > 2048) {
        const oldest = seenSet.values().next().value;
        seenSet.delete(oldest);
      }
    }

    for (const listener of Array.from(this._messageListeners)) {
      if (priv.disposed || priv.activeGeneration !== expectedGen || !priv.authenticated) break;
      listener(pkt);
    }
  }

  /**
   * Simulates a sudden TCP socket severance on this client (or via relay fault injection)
   * without marking manualDisconnect, triggering the real RECONNECTING -> CONNECTED recovery flow.
   */
  simulateUnderlyingSocketDrop() {
    const priv = getPrivateState(this);
    const sock = priv.socket;
    if (sock && !priv.disposed && priv.activeGeneration > 0) {
      if (typeof sock.destroyRawSocket === 'function') {
        sock.destroyRawSocket();
      } else if (typeof sock.close === 'function') {
        sock.close();
      }
    }
  }

  async _closeActiveSocketOnly() {
    const priv = getPrivateState(this);
    priv.authenticated = false;
    priv.sessionToken = null;
    this._detachAndCloseActiveMedia(priv);
  }

  async disconnect(_reason = 'client_disconnect') {
    const priv = getPrivateState(this);
    priv.manualDisconnect = true;
    priv.reconnectAttempts = 0;
    this._clearReconnectTimer(priv);
    const terminationReason = priv.disposed
      ? TERMINATION_REASONS.DISPOSED
      : TERMINATION_REASONS.MANUAL_DISCONNECT;
    this._invalidateActiveConnection(priv, terminationReason, { clearUnacked: true });
    if (this._state !== 'DISCONNECTED') {
      this._transitionState('DISCONNECTED', 'disconnected', { reason: terminationReason });
    }
  }

  async dispose() {
    const priv = getPrivateState(this);
    if (priv.disposed) return;
    priv.disposed = true;
    priv.manualDisconnect = true;
    priv.reconnectAttempts = 0;
    this._clearReconnectTimer(priv);
    this._invalidateActiveConnection(priv, TERMINATION_REASONS.DISPOSED, { clearUnacked: true });
    priv.roomSecret = '';
    priv.sessionToken = null;
    if (this._state !== 'DISCONNECTED') {
      this._transitionState('DISCONNECTED', 'disconnected', { reason: TERMINATION_REASONS.DISPOSED });
    }
    this._stateListeners.clear();
    this._messageListeners.clear();
    this._reconnectListeners.clear();
    this._seenInboundSeqBySender.clear();
  }
}

export default TransportLayer;
