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
async function openNodeRfc6455Socket(endpointUrl, connectTimeoutMs = 5000) {
  const httpSpecifier = `node:${'http'}`;
  const cryptoSpecifier = `node:${'crypto'}`;
  const [httpMod, cryptoMod] = await Promise.all([
    import(httpSpecifier),
    import(cryptoSpecifier),
  ]);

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

    const timeoutHandle = setTimeout(() => {
      if (!settled) {
        settled = true;
        req.destroy(new Error(`WebSocket upgrade timed out after ${connectTimeoutMs}ms`));
        reject(new Error('CONNECT_TIMEOUT'));
      }
    }, connectTimeoutMs);

    req.on('upgrade', (res, socket, head) => {
      clearTimeout(timeoutHandle);
      const acceptHeader = String(res.headers['sec-websocket-accept'] || '').trim();
      if (acceptHeader !== expectedAccept) {
        settled = true;
        socket.destroy();
        reject(new Error('INVALID_WEBSOCKET_ACCEPT_KEY'));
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

      const emitClose = (code = 1000, reason = '') => {
        if (closed) return;
        closed = true;
        for (const fn of listeners.close) {
          fn({ code, reason });
        }
      };

      const handleDecodedFrames = (frames) => {
        for (let i = 0; i < frames.length; i += 1) {
          const frame = frames[i];
          if (frame.opcode === 0x8) {
            try {
              socket.end(encodeRfc6455Frame(new Uint8Array(0), { opcode: 0x8, mask: true }));
            } catch (_e) {
              // Ignore write errors during close
            }
            socket.destroy();
            emitClose(1000, 'peer_close_frame');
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
              for (const fn of listeners.message) {
                fn({ data });
              }
            }
          }
        }
      };

      socket.on('data', (chunk) => {
        try {
          const decoded = decoder.pushChunk(chunk);
          if (decoded.length > 0) {
            handleDecodedFrames(decoded);
          }
        } catch (err) {
          for (const fn of listeners.error) fn(err);
          socket.destroy();
          emitClose(1002, 'protocol_error');
        }
      });

      socket.on('close', () => emitClose(1006, 'socket_closed'));
      socket.on('end', () => emitClose(1000, 'socket_ended'));
      socket.on('error', (err) => {
        for (const fn of listeners.error) fn(err);
      });

      if (head && head.byteLength > 0) {
        try {
          const initialFrames = decoder.pushChunk(head);
          if (initialFrames.length > 0) {
            queueMicrotask(() => handleDecodedFrames(initialFrames));
          }
        } catch (_err) {
          // Ignore malformed upgrade head
        }
      }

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
          if (listeners[eventName] && typeof fn === 'function') {
            listeners[eventName].add(fn);
            if (eventName === 'message' && earlyMessages.length > 0) {
              const queued = earlyMessages.splice(0, earlyMessages.length);
              queueMicrotask(() => {
                for (const evt of queued) {
                  for (const mFn of listeners.message) mFn(evt);
                }
              });
            }
          }
        },
        removeEventListener(eventName, fn) {
          listeners[eventName]?.delete(fn);
        },
      };

      settled = true;
      resolve(wrapper);
    });

    req.on('response', (res) => {
      clearTimeout(timeoutHandle);
      if (!settled) {
        settled = true;
        res.resume();
        reject(new Error(`Unexpected HTTP status ${res.statusCode} during WebSocket upgrade`));
      }
    });

    req.on('error', (err) => {
      clearTimeout(timeoutHandle);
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
    this.localPeerId = String(options.localPeerId || `peer_${Math.random().toString(36).slice(2, 9)}`).trim();
    this.endpointUrl = options.endpointUrl ? String(options.endpointUrl).trim() : '';
    this.roomSecret = String(options.roomSecret || 'cinder_public_room');
    this.WebSocketImpl = options.WebSocketImpl || null;
    this.autoReconnect = options.autoReconnect !== false;
    this.maxReconnectAttempts = Math.max(0, Math.floor(Number(options.maxReconnectAttempts ?? 12)));
    this.reconnectBaseDelayMs = clampNum(options.reconnectBaseDelayMs ?? 90, 20, 5000);
    this.reconnectMaxDelayMs = clampNum(options.reconnectMaxDelayMs ?? 2500, 100, 15000);
    this.connectTimeoutMs = clampNum(options.connectTimeoutMs ?? 5000, 250, 30000);
    this.heartbeatIntervalMs = clampNum(options.heartbeatIntervalMs ?? 1500, 200, 30000);
    this.promoteToConnectedOnHandshake = Boolean(options.promoteToConnectedOnHandshake);
    this.coalesceMovementSnapshots = options.coalesceMovementSnapshots !== false;
    this.movementCoalesceWindowMs = Math.max(0, Math.floor(Number(options.movementCoalesceWindowMs ?? 0) || 0));

    // Network impairment simulator (--latency-ms, --loss)
    this.impairment = {
      latencyMs: Math.max(0, Number(options.latencyMs ?? 0) || 0),
      jitterMs: Math.max(0, Number(options.jitterMs ?? 0) || 0),
      packetLossRate: clampNum(options.packetLossRate ?? options.loss ?? 0, 0, 0.95),
    };
    this._rng = createSeededRng(`${options.seed || 'wp0508'}::${this.localPeerId}`);

    /** @type {import('../contracts/Multiplayer.js').ConnectionState} */
    this._state = 'DISCONNECTED';
    this._phase = 'disconnected';
    this.phaseHistory = ['disconnected'];
    this.stateHistory = ['DISCONNECTED'];

    this._socket = null;
    this._webrtcChannels = null;
    this._socketAuthenticated = false;
    this._sessionToken = null;
    this._manualDisconnect = false;
    this._disposed = false;
    this._reconnectAttempts = 0;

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
    this._retransmitInterval = null;
    this._heartbeatInterval = null;
    this._reconnectTimer = null;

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
    return this._sessionToken;
  }

  setNetworkImpairment(profile = {}) {
    if (profile.latencyMs !== undefined) {
      this.impairment.latencyMs = Math.max(0, Number(profile.latencyMs) || 0);
    }
    if (profile.jitterMs !== undefined) {
      this.impairment.jitterMs = Math.max(0, Number(profile.jitterMs) || 0);
    }
    if (profile.packetLossRate !== undefined || profile.loss !== undefined) {
      this.impairment.packetLossRate = clampNum(profile.packetLossRate ?? profile.loss ?? 0, 0, 0.95);
    }
    return { ...this.impairment };
  }

  _transitionState(nextState, nextPhase) {
    if (!CONNECTION_STATES.includes(nextState)) {
      throw new Error(`Invalid ConnectionState transition target: ${String(nextState)}`);
    }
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
      for (const listener of this._stateListeners) {
        listener(nextState, prevState, { phase: this._phase, prevPhase });
      }
    }
  }

  /**
   * Called by HostAuthoritativeSession during joinRoom / snapshot synchronization
   * so ConnectionState reflects real room handshake & initial sync progress.
   */
  notifySessionPhase(sessionState, sessionPhase) {
    if (this._disposed) return;
    this._transitionState(sessionState, sessionPhase);
  }

  onStateChange(listener) {
    if (typeof listener !== 'function') return () => {};
    this._stateListeners.add(listener);
    return () => {
      this._stateListeners.delete(listener);
    };
  }

  onMessage(listener) {
    if (typeof listener !== 'function') return () => {};
    this._messageListeners.add(listener);
    return () => {
      this._messageListeners.delete(listener);
    };
  }

  onTransportReconnected(listener) {
    if (typeof listener !== 'function') return () => {};
    this._reconnectListeners.add(listener);
    return () => {
      this._reconnectListeners.delete(listener);
    };
  }

  /**
   * Optional WebRTC DataChannel adapter attachment for P2P browser sessions.
   */
  attachWebRtcChannels({ reliableChannel, unreliableChannel = null } = {}) {
    if (!reliableChannel || typeof reliableChannel.send !== 'function') {
      throw new TypeError('attachWebRtcChannels requires a valid RTCDataChannel reliableChannel');
    }
    this._webrtcChannels = { reliableChannel, unreliableChannel };
    const handleEvent = (evt) => {
      const raw = evt?.data !== undefined ? evt.data : evt;
      this._onRawSocketPayload(raw);
    };
    if (typeof reliableChannel.addEventListener === 'function') {
      reliableChannel.addEventListener('message', handleEvent);
    } else {
      reliableChannel.onmessage = handleEvent;
    }
    if (unreliableChannel) {
      if (typeof unreliableChannel.addEventListener === 'function') {
        unreliableChannel.addEventListener('message', handleEvent);
      } else {
        unreliableChannel.onmessage = handleEvent;
      }
    }
    this._socketAuthenticated = true;
    this._transitionState('HANDSHAKING', 'handshaking');
  }

  _scheduleDelayed(fn, delayMs) {
    if (this._disposed) return null;
    if (delayMs <= 0) {
      fn();
      return null;
    }
    const timer = setTimeout(() => {
      this._activeTimers.delete(timer);
      if (!this._disposed) {
        fn();
      }
    }, delayMs);
    this._activeTimers.add(timer);
    return timer;
  }

  _clearAllTimers() {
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
    if (this._coalesceFlushTimer) {
      clearTimeout(this._coalesceFlushTimer);
      this._coalesceFlushTimer = null;
    }
    if (this._retransmitInterval) {
      clearInterval(this._retransmitInterval);
      this._retransmitInterval = null;
    }
    if (this._heartbeatInterval) {
      clearInterval(this._heartbeatInterval);
      this._heartbeatInterval = null;
    }
    if (this._reconnectTimer) {
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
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
    if (this._disposed) {
      throw new Error('TransportLayer has been disposed');
    }
    const targetUrl = String(endpointUrl || this.endpointUrl || '').trim();
    if (!targetUrl || (!targetUrl.startsWith('ws://') && !targetUrl.startsWith('wss://'))) {
      this._transitionState('FAILED', 'error');
      throw new Error(`TransportLayer.connect requires a valid ws:// or wss:// endpointUrl (received "${targetUrl}")`);
    }

    this.endpointUrl = targetUrl;
    this._manualDisconnect = false;
    const isReconnecting = this._state === 'RECONNECTING';

    if (!isReconnecting) {
      this._transitionState('CONNECTING', 'signaling');
    }

    await this._closeActiveSocketOnly();
    if (!isReconnecting) {
      this._transitionState('CONNECTING', 'connecting');
    }

    let ws;
    try {
      ws = await this._openUnderlyingWebSocket(targetUrl);
    } catch (err) {
      if (isReconnecting && this.autoReconnect && this._reconnectAttempts < this.maxReconnectAttempts) {
        this._scheduleAutoReconnect();
        throw err;
      }
      this._transitionState('FAILED', 'error');
      throw err;
    }

    this._socket = ws;
    this._socketAuthenticated = false;
    this._transitionState(isReconnecting ? 'RECONNECTING' : 'HANDSHAKING', 'handshaking');

    try {
      await this._awaitChallengeResponseHandshake(ws);
    } catch (err) {
      await this._closeActiveSocketOnly();
      if (!this._manualDisconnect && isReconnecting && this.autoReconnect) {
        this._scheduleAutoReconnect();
      } else {
        this._transitionState('FAILED', 'error');
      }
      throw err;
    }

    this._reconnectAttempts = 0;
    this._startReliabilityAndHeartbeatLoops();

    if (this.promoteToConnectedOnHandshake) {
      this._transitionState('CONNECTED', 'connected');
    }

    if (isReconnecting) {
      this.telemetry.reconnectCount += 1;
      for (const fn of this._reconnectListeners) {
        fn({ peerId: this.localPeerId, sessionToken: this._sessionToken });
      }
    }
  }

  async _openUnderlyingWebSocket(urlStr) {
    const parsed = new URL(urlStr);
    parsed.searchParams.set('peerId', this.localPeerId);
    const fullUrl = parsed.toString();

    const WsCtor =
      this.WebSocketImpl ||
      (typeof globalThis !== 'undefined' && typeof globalThis.WebSocket === 'function'
        ? globalThis.WebSocket
        : null);

    if (!WsCtor && typeof process !== 'undefined' && process.versions?.node) {
      return openNodeRfc6455Socket(fullUrl, this.connectTimeoutMs);
    }

    if (!WsCtor) {
      throw new Error('No WebSocket runtime available');
    }

    return new Promise((resolve, reject) => {
      let settled = false;
      const ws = new WsCtor(fullUrl);
      if ('binaryType' in ws) {
        ws.binaryType = 'arraybuffer';
      }
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            ws.close();
          } catch (_e) {
            // Ignore close error on timeout
          }
          reject(new Error('CONNECT_TIMEOUT'));
        }
      }, this.connectTimeoutMs);

      const onOpen = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(ws);
      };
      const onError = (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err instanceof Error ? err : new Error('WEBSOCKET_CONNECT_FAILED'));
      };

      if (typeof ws.addEventListener === 'function') {
        ws.addEventListener('open', onOpen, { once: true });
        ws.addEventListener('error', onError, { once: true });
      } else {
        ws.onopen = onOpen;
        ws.onerror = onError;
      }
    });
  }

  _awaitChallengeResponseHandshake(ws) {
    return new Promise((resolve, reject) => {
      let handshakeDone = false;
      const timeout = setTimeout(() => {
        if (!handshakeDone) {
          handshakeDone = true;
          reject(new Error('CHALLENGE_HANDSHAKE_TIMEOUT'));
        }
      }, this.connectTimeoutMs);
      this._activeTimers.add(timeout);

      const onMessage = (evt) => {
        const raw = evt?.data !== undefined ? evt.data : evt;
        if (!handshakeDone) {
          const parsed = deserializeWirePacket(raw);
          if (!parsed.ok || !parsed.packet) return;
          const pkt = parsed.packet;

          if (pkt.wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE) {
            const proof = computeChallengeResponseProof(
              pkt.nonce,
              this.localPeerId,
              WIRE_PROTOCOL_VERSION,
              this.roomSecret
            );
            this._writeToActiveSocket({
              wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_RESPONSE,
              protocolVersion: WIRE_PROTOCOL_VERSION,
              fromPeerId: this.localPeerId,
              nonce: pkt.nonce,
              proof,
              clientSentAtMs: Date.now(),
            });
            return;
          }

          if (pkt.wireType === WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK) {
            handshakeDone = true;
            clearTimeout(timeout);
            this._activeTimers.delete(timeout);
            this._socketAuthenticated = true;
            this._sessionToken = String(pkt.sessionToken || '');
            if (typeof pkt.clientSentAtMs === 'number') {
              this.telemetry.rttMs = Math.max(1, Date.now() - pkt.clientSentAtMs + this.impairment.latencyMs);
            }
            resolve();
            return;
          }
        }

        this._onRawSocketPayload(raw);
      };

      const onClose = () => {
        if (!handshakeDone) {
          handshakeDone = true;
          clearTimeout(timeout);
          this._activeTimers.delete(timeout);
          reject(new Error('SOCKET_CLOSED_DURING_HANDSHAKE'));
          return;
        }
        this._handleUnexpectedSocketClose();
      };

      if (typeof ws.addEventListener === 'function') {
        ws.addEventListener('message', onMessage);
        ws.addEventListener('close', onClose);
      } else {
        ws.onmessage = onMessage;
        ws.onclose = onClose;
      }
    });
  }

  _handleUnexpectedSocketClose() {
    this._socketAuthenticated = false;
    this._socket = null;
    if (this._manualDisconnect || this._disposed) {
      return;
    }
    this._transitionState('RECONNECTING', 'reconnecting');
    if (this.autoReconnect) {
      this._scheduleAutoReconnect();
    } else {
      this._transitionState('FAILED', 'error');
    }
  }

  _scheduleAutoReconnect() {
    if (this._manualDisconnect || this._disposed || this._reconnectTimer) return;
    if (this._reconnectAttempts >= this.maxReconnectAttempts) {
      this._transitionState('FAILED', 'error');
      return;
    }
    const exp = Math.min(6, this._reconnectAttempts);
    const delayMs = Math.min(this.reconnectMaxDelayMs, this.reconnectBaseDelayMs * (2 ** exp));
    this._reconnectAttempts += 1;

    this._reconnectTimer = setTimeout(async () => {
      this._reconnectTimer = null;
      if (this._manualDisconnect || this._disposed) return;
      try {
        await this.connect(this.endpointUrl);
      } catch (_err) {
        // Further retries scheduled inside connect() if attempts remain
      }
    }, delayMs);
  }

  _startReliabilityAndHeartbeatLoops() {
    if (this._retransmitInterval) clearInterval(this._retransmitInterval);
    if (this._heartbeatInterval) clearInterval(this._heartbeatInterval);

    this._retransmitInterval = setInterval(() => {
      if (this._disposed || !this._socketAuthenticated) return;
      const now = Date.now();
      const rtoMs = Math.max(120, Math.round(this.impairment.latencyMs * 1.7 + 75));
      for (const [seq, entry] of this._unackedOutbound.entries()) {
        if (now - entry.sentAtMs >= rtoMs) {
          if (entry.retries >= 28) {
            this._unackedOutbound.delete(seq);
            continue;
          }
          entry.retries += 1;
          entry.sentAtMs = now;
          this.telemetry.packetsRetransmitted += 1;
          this._dispatchEnvelopeWithImpairment(entry.wireEnvelope);
        }
      }
    }, 45);

    this._heartbeatInterval = setInterval(() => {
      if (this._disposed || !this._socketAuthenticated) return;
      this._dispatchEnvelopeWithImpairment({
        wireType: WIRE_MESSAGE_TYPES.HEARTBEAT_PING,
        channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
        fromPeerId: this.localPeerId,
        targetPeerId: '*',
        sentAtMs: Date.now(),
      });
    }, this.heartbeatIntervalMs);
  }

  _writeToActiveSocket(wireObj) {
    const serialized = serializeWirePacket(wireObj);
    if (this._webrtcChannels) {
      const dc =
        wireObj.channel === RELIABILITY_CHANNELS.UNRELIABLE_FAST && this._webrtcChannels.unreliableChannel
          ? this._webrtcChannels.unreliableChannel
          : this._webrtcChannels.reliableChannel;
      dc.send(serialized);
      this.telemetry.packetsSent += 1;
      return true;
    }
    if (!this._socket || this._socket.readyState !== 1) return false;
    this._socket.send(serialized);
    this.telemetry.packetsSent += 1;
    return true;
  }

  _dispatchEnvelopeWithImpairment(wireEnvelope, coalesceKey = null) {
    if (this._disposed || !this._socketAuthenticated) return;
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
        this._pendingDelayedCoalescedTimers.delete(coalesceKey);
        if (!this._disposed && this._socketAuthenticated) {
          this._writeToActiveSocket(wireEnvelope);
        }
      }, delayMs);
      this._activeTimers.add(timer);
      this._pendingDelayedCoalescedTimers.set(coalesceKey, timer);
      return;
    }

    this._scheduleDelayed(() => {
      if (!this._disposed && this._socketAuthenticated) {
        this._writeToActiveSocket(wireEnvelope);
      }
    }, delayMs);
  }

  _resolveMovementCoalesceKey(pktObj, options, wireType, channel, targetPeerId) {
    if (!this.coalesceMovementSnapshots || options.coalesce === false) {
      return null;
    }
    if (typeof options.coalesceKey === 'string' && options.coalesceKey.trim()) {
      return options.coalesceKey.trim();
    }
    if (typeof pktObj.coalesceKey === 'string' && pktObj.coalesceKey.trim()) {
      return pktObj.coalesceKey.trim();
    }
    const isMovementPacket =
      wireType === WIRE_MESSAGE_TYPES.MOVEMENT_SNAPSHOT ||
      pktObj.isMovementSnapshot === true ||
      (channel === RELIABILITY_CHANNELS.UNRELIABLE_FAST &&
        pktObj.position &&
        typeof pktObj.position === 'object' &&
        (pktObj.actorId || pktObj.peerId));
    if (!isMovementPacket) {
      return null;
    }
    const actorToken = String(pktObj.actorId || pktObj.peerId || this.localPeerId).trim();
    return `move::${targetPeerId}::${actorToken}`;
  }

  _enqueueCoalescedOutbound(coalesceKey, fastEnvelope) {
    if (this._pendingCoalescedEnvelopes.has(coalesceKey)) {
      this.telemetry.coalescedMovementSnapshots += 1;
    }
    this._pendingCoalescedEnvelopes.set(coalesceKey, fastEnvelope);

    if (this._coalesceFlushScheduled) return;
    this._coalesceFlushScheduled = true;

    if (this.movementCoalesceWindowMs > 0) {
      this._coalesceFlushTimer = setTimeout(() => {
        this._coalesceFlushTimer = null;
        this.flushCoalescedSnapshots();
      }, this.movementCoalesceWindowMs);
    } else {
      queueMicrotask(() => {
        this.flushCoalescedSnapshots();
      });
    }
  }

  /**
   * Flushes all queued coalesced movement snapshots to the underlying transport immediately.
   */
  flushCoalescedSnapshots() {
    this._coalesceFlushScheduled = false;
    if (this._coalesceFlushTimer) {
      clearTimeout(this._coalesceFlushTimer);
      this._coalesceFlushTimer = null;
    }
    if (this._disposed || this._pendingCoalescedEnvelopes.size === 0) return 0;

    const entries = Array.from(this._pendingCoalescedEnvelopes.entries());
    this._pendingCoalescedEnvelopes.clear();
    for (let i = 0; i < entries.length; i += 1) {
      const [key, env] = entries[i];
      this._dispatchEnvelopeWithImpairment(env, key);
    }
    return entries.length;
  }

  /**
   * Sends a coalescible movement snapshot over UNRELIABLE_FAST, superseding any unsent
   * stale movement snapshot for the same actor before WebSocket flush.
   */
  sendMovementSnapshot(snapshot = {}, options = {}) {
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
    if (this._disposed) return;
    const pktObj = packet && typeof packet === 'object' ? packet : { payload: packet };
    const channel =
      options.channel ||
      pktObj.channel ||
      RELIABILITY_CHANNELS.RELIABLE_ORDERED;
    const targetPeerId = options.targetPeerId || pktObj.targetPeerId || '*';
    const wireType = pktObj.wireType || 'APP_PACKET';

    const coalesceKey = this._resolveMovementCoalesceKey(pktObj, options, wireType, channel, targetPeerId);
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
      this._enqueueCoalescedOutbound(coalesceKey, coalescedEnvelope);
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
      this._dispatchEnvelopeWithImpairment(wireEnvelope);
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
    this._dispatchEnvelopeWithImpairment(fastEnvelope);
    return 0;
  }

  _onRawSocketPayload(raw) {
    if (this._disposed) return;
    const parsed = deserializeWirePacket(raw);
    if (!parsed.ok || !parsed.packet) return;
    const pkt = parsed.packet;

    if (pkt.fromPeerId === this.localPeerId) return;
    if (pkt.targetPeerId && pkt.targetPeerId !== '*' && pkt.targetPeerId !== this.localPeerId) {
      return;
    }

    const inboundDelayMs = this._computeSimulatedOneWayDelayMs();
    this._scheduleDelayed(() => {
      this._deliverInboundPacket(pkt);
    }, inboundDelayMs);
  }

  _deliverInboundPacket(pkt) {
    if (this._disposed) return;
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
      this._dispatchEnvelopeWithImpairment({
        wireType: WIRE_MESSAGE_TYPES.HEARTBEAT_PONG,
        channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
        fromPeerId: this.localPeerId,
        targetPeerId: pkt.fromPeerId,
        pingSentAtMs: pkt.sentAtMs,
        sentAtMs: Date.now(),
      });
      return;
    }

    if (pkt.wireType === WIRE_MESSAGE_TYPES.HEARTBEAT_PONG) {
      if (typeof pkt.pingSentAtMs === 'number') {
        this.telemetry.rttMs = Math.max(1, Date.now() - pkt.pingSentAtMs);
      }
      return;
    }

    if (
      pkt.channel === RELIABILITY_CHANNELS.RELIABLE_ORDERED &&
      Number.isInteger(pkt.msgSeq) &&
      pkt.fromPeerId
    ) {
      this._dispatchEnvelopeWithImpairment({
        wireType: WIRE_MESSAGE_TYPES.PACKET_ACK,
        channel: RELIABILITY_CHANNELS.UNRELIABLE_FAST,
        fromPeerId: this.localPeerId,
        targetPeerId: pkt.fromPeerId,
        ackSeq: pkt.msgSeq,
        sentAtMs: Date.now(),
      });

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

    for (const listener of this._messageListeners) {
      listener(pkt);
    }
  }

  /**
   * Simulates a sudden TCP socket severance on this client (or via relay fault injection)
   * without marking manualDisconnect, triggering the real RECONNECTING -> CONNECTED recovery flow.
   */
  simulateUnderlyingSocketDrop() {
    if (this._socket) {
      if (typeof this._socket.destroyRawSocket === 'function') {
        this._socket.destroyRawSocket();
      } else {
        this._socket.close();
      }
    }
  }

  async _closeActiveSocketOnly() {
    const sock = this._socket;
    this._socket = null;
    this._socketAuthenticated = false;
    if (sock) {
      try {
        sock.close();
      } catch (_err) {
        // Ignore teardown socket close errors
      }
    }
  }

  async disconnect(_reason = 'client_disconnect') {
    this._manualDisconnect = true;
    this._clearAllTimers();
    this._unackedOutbound.clear();
    await this._closeActiveSocketOnly();
    this._webrtcChannels = null;
    if (this._state !== 'DISCONNECTED') {
      this._transitionState('DISCONNECTED', 'disconnected');
    }
  }

  async dispose() {
    if (this._disposed) return;
    await this.disconnect('dispose');
    this._disposed = true;
    this._stateListeners.clear();
    this._messageListeners.clear();
    this._reconnectListeners.clear();
    this._seenInboundSeqBySender.clear();
  }
}

export default TransportLayer;
