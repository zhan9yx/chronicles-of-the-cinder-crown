/**
 * @file src/network/WireProtocol.js
 * Isomorphic wire framing, deterministic canonical hashing, Challenge-Response handshake
 * proofs, NetworkCommandEnvelope validation, and zero-dependency RFC-6455 WebSocket codec
 * for Chronicles of the Cinder Crown (WP-05-08 / Wave 8 W8-B6-05 / W8-B7-03, contractVersion = 1).
 */

import {
  CONNECTION_STATES,
  CONTRACT_VERSION,
} from '../contracts/validators.js';

export { CONNECTION_STATES, CONTRACT_VERSION };

export const WIRE_PROTOCOL_VERSION = 'CINDER-NET-WIRE-V1';
export const MAX_PARTY_PEERS = 4;
export const WS_GUID_RFC6455 = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

export const CONNECTION_PHASES = Object.freeze([
  'disconnected',
  'signaling',
  'connecting',
  'handshaking',
  'syncing',
  'connected',
  'reconnecting',
  'error',
]);

export const RELIABILITY_CHANNELS = Object.freeze({
  RELIABLE_ORDERED: 'reliable_ordered',
  UNRELIABLE_FAST: 'unreliable_fast',
});

export const WIRE_MESSAGE_TYPES = Object.freeze({
  SIGNAL_CHALLENGE: 'SIGNAL_CHALLENGE',
  SIGNAL_CHALLENGE_RESPONSE: 'SIGNAL_CHALLENGE_RESPONSE',
  SIGNAL_CHALLENGE_OK: 'SIGNAL_CHALLENGE_OK',
  PACKET_ACK: 'PACKET_ACK',
  HEARTBEAT_PING: 'HEARTBEAT_PING',
  HEARTBEAT_PONG: 'HEARTBEAT_PONG',
  ROOM_JOIN_REQUEST: 'ROOM_JOIN_REQUEST',
  ROOM_JOIN_WELCOME: 'ROOM_JOIN_WELCOME',
  ROOM_JOIN_REJECT: 'ROOM_JOIN_REJECT',
  ROOM_LEAVE_NOTICE: 'ROOM_LEAVE_NOTICE',
  ROOM_RECONNECT_REQUEST: 'ROOM_RECONNECT_REQUEST',
  ROOM_RECONNECT_BUNDLE: 'ROOM_RECONNECT_BUNDLE',
  COMMAND_SUBMIT: 'COMMAND_SUBMIT',
  COMMAND_RESULT: 'COMMAND_RESULT',
  PEER_SYNC_FRAME: 'PEER_SYNC_FRAME',
  RELAY_FORCE_DROP_PEER: 'RELAY_FORCE_DROP_PEER',
  WORLD_JOIN_HANDSHAKE: 'WORLD_JOIN_HANDSHAKE',
  WORLD_JOIN_DECISION: 'WORLD_JOIN_DECISION',
  DELTA_SYNC_FRAME: 'DELTA_SYNC_FRAME',
  MOVEMENT_SNAPSHOT: 'MOVEMENT_SNAPSHOT',
  REGION_SUBSCRIPTION_UPDATE: 'REGION_SUBSCRIPTION_UPDATE',
  TRAVEL_RECEIPT_ISSUED: 'TRAVEL_RECEIPT_ISSUED',
  TRAVEL_RECEIPT_ACK: 'TRAVEL_RECEIPT_ACK',
  RECONNECT_CATCHUP_ENVELOPE: 'RECONNECT_CATCHUP_ENVELOPE',
  SHARED_HUB_PRESENCE_JOIN: 'SHARED_HUB_PRESENCE_JOIN',
  SHARED_HUB_PRESENCE_LEAVE: 'SHARED_HUB_PRESENCE_LEAVE',
  SHARED_HUB_PRESENCE_STATE: 'SHARED_HUB_PRESENCE_STATE',
  SHARED_HUB_SOCIAL_ACTION: 'SHARED_HUB_SOCIAL_ACTION',
  SHARED_HUB_EXHIBIT_INTERACT: 'SHARED_HUB_EXHIBIT_INTERACT',
  OUTER_WORLD_ACCESS_GRANT_SYNC: 'OUTER_WORLD_ACCESS_GRANT_SYNC',
  OUTER_WORLD_ACCESS_REVOKED_EVICT: 'OUTER_WORLD_ACCESS_REVOKED_EVICT',
});

/**
 * Default negotiated wire and replication capabilities (src/contracts/Multiplayer.d.ts).
 */
export const DEFAULT_PROTOCOL_CAPABILITIES = Object.freeze({
  wireVersion: 1,
  supportsRegionDeltaSync: true,
  supportsPassportTravel: true,
  supportsPlotCoopLeases: true,
  supportsVisualAssetFallback: true,
  supportsDualRealmVisibility: true,
  supportedFeatureIds: Object.freeze([
    'region_delta_v1',
    'passport_handshake_v1',
    'travel_receipt_v1',
    'ws_movement_coalesce_v1',
    'dual_realm_visibility_v1',
    'shared_hub_presence_v1',
  ]),
});

function isPlainObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

export function roundDeterministic(num, decimals = 4) {
  const n = Number(num);
  if (!Number.isFinite(n)) return 0;
  const factor = 10 ** decimals;
  const rounded = Math.round(n * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Normalizes any JSON-compatible value with sorted object keys and rounded floats
 * so cross-process hashes are 100% deterministic across V8 heaps and browsers.
 */
export function normalizeCanonicalValue(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 0;
    return Number.isInteger(value) ? (Object.is(value, -0) ? 0 : value) : roundDeterministic(value, 4);
  }
  if (Array.isArray(value)) {
    const out = new Array(value.length);
    for (let i = 0; i < value.length; i += 1) {
      out[i] = normalizeCanonicalValue(value[i]);
    }
    return out;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value)
      .filter((k) => value[k] !== undefined && typeof value[k] !== 'function' && typeof value[k] !== 'symbol')
      .sort();
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      out[k] = normalizeCanonicalValue(value[k]);
    }
    return out;
  }
  return String(value);
}

export function canonicalStringify(value) {
  return JSON.stringify(normalizeCanonicalValue(value));
}

/**
 * Pure isomorphic 32-bit FNV-1a + Murmur3 finalizer hex digest (8 hex chars).
 */
export function computeFnv1a32Hex(input) {
  const str = typeof input === 'string' ? input : canonicalStringify(input);
  let h = 0x811c9dc5 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Pure isomorphic SHA-256 implementation (FIPS 180-4) so both Browser and Node
 * produce identical 64-char hex state hashes without requiring async SubtleCrypto.
 */
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr32(x, n) {
  return (x >>> n) | (x << (32 - n));
}

export function sha256HexIsomorphic(input) {
  const text = typeof input === 'string' ? input : canonicalStringify(input);
  const utf8 = new TextEncoder().encode(text);
  const bitLen = utf8.length * 8;
  const totalLen = (((utf8.length + 9 + 63) >> 6) << 6);
  const padded = new Uint8Array(totalLen);
  padded.set(utf8, 0);
  padded[utf8.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(totalLen - 8, Math.floor(bitLen / 4294967296) >>> 0, false);
  view.setUint32(totalLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667 >>> 0;
  let h1 = 0xbb67ae85 >>> 0;
  let h2 = 0x3c6ef372 >>> 0;
  let h3 = 0xa54ff53a >>> 0;
  let h4 = 0x510e527f >>> 0;
  let h5 = 0x9b05688c >>> 0;
  let h6 = 0x1f83d9ab >>> 0;
  let h7 = 0x5be0cd19 >>> 0;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < totalLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr32(w[i - 15], 7) ^ rotr32(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr32(w[i - 2], 17) ^ rotr32(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((word) => (word >>> 0).toString(16).padStart(8, '0'))
    .join('');
}

export function computeCanonicalStateHash(stateValue) {
  return sha256HexIsomorphic(canonicalStringify(stateValue));
}

export function createChallengeNonce(prefix = 'nonce') {
  const randA = Math.floor(Math.random() * 0xffffffff) >>> 0;
  const randB = Math.floor(Math.random() * 0xffffffff) >>> 0;
  return `${prefix}_${Date.now().toString(36)}_${randA.toString(16).padStart(8, '0')}${randB.toString(16).padStart(8, '0')}`;
}

export function computeChallengeResponseProof(nonce, peerId, protocolVersion = WIRE_PROTOCOL_VERSION, roomSecret = '') {
  return sha256HexIsomorphic(
    `${String(protocolVersion)}::${String(nonce)}::${String(peerId)}::${String(roomSecret || 'cinder_public_room')}`
  );
}

export function verifyChallengeResponseProof(proof, nonce, peerId, protocolVersion = WIRE_PROTOCOL_VERSION, roomSecret = '') {
  if (typeof proof !== 'string' || proof.length !== 64) return false;
  const expected = computeChallengeResponseProof(nonce, peerId, protocolVersion, roomSecret);
  return proof === expected;
}

/**
 * Constructs and seals a NetworkCommandEnvelope with unique commandId, monotonic clientSeq,
 * and tamper-evident digest.
 */
export function createNetworkCommandEnvelope(spec = {}) {
  const clientId = String(spec.clientId || spec.peerId || '').trim();
  const actorId = String(spec.actorId || clientId).trim();
  const roomId = String(spec.roomId || '').trim();
  const clientSeq = Math.max(1, Math.floor(Number(spec.clientSeq ?? spec.seq ?? 1)));
  const commandId = String(spec.commandId || `cmd_${roomId}_${clientId}_${clientSeq}`).trim();
  const expectedRevision =
    Number.isInteger(spec.expectedRevision) && spec.expectedRevision >= 0 ? spec.expectedRevision : 0;
  const type = String(spec.type || '').trim();
  const payload = normalizeCanonicalValue(spec.payload !== undefined ? spec.payload : {});
  const issuedAtMs = Number.isFinite(Number(spec.issuedAtMs)) ? Math.round(Number(spec.issuedAtMs)) : Date.now();

  const body = {
    contractVersion: CONTRACT_VERSION,
    protocolVersion: WIRE_PROTOCOL_VERSION,
    commandId,
    clientId,
    actorId,
    roomId,
    clientSeq,
    expectedRevision,
    type,
    payload,
    issuedAtMs,
  };
  const digest = computeFnv1a32Hex(body);
  return Object.freeze({
    ...body,
    digest,
  });
}

export function validateNetworkCommandEnvelope(env) {
  if (!isPlainObject(env)) return { ok: false, reason: 'Envelope must be an object' };
  if (env.contractVersion !== CONTRACT_VERSION) {
    return { ok: false, reason: `Unsupported contractVersion ${String(env.contractVersion)}` };
  }
  if (typeof env.commandId !== 'string' || !env.commandId.trim()) {
    return { ok: false, reason: 'Missing commandId' };
  }
  if (typeof env.clientId !== 'string' || !env.clientId.trim()) {
    return { ok: false, reason: 'Missing clientId' };
  }
  if (typeof env.actorId !== 'string' || !env.actorId.trim()) {
    return { ok: false, reason: 'Missing actorId' };
  }
  if (typeof env.roomId !== 'string' || !env.roomId.trim()) {
    return { ok: false, reason: 'Missing roomId' };
  }
  if (!Number.isInteger(env.clientSeq) || env.clientSeq < 1) {
    return { ok: false, reason: 'clientSeq must be a positive integer' };
  }
  if (typeof env.type !== 'string' || !env.type.trim()) {
    return { ok: false, reason: 'Missing command type' };
  }
  const expectedDigest = computeFnv1a32Hex({
    contractVersion: env.contractVersion,
    protocolVersion: env.protocolVersion || WIRE_PROTOCOL_VERSION,
    commandId: env.commandId,
    clientId: env.clientId,
    actorId: env.actorId,
    roomId: env.roomId,
    clientSeq: env.clientSeq,
    expectedRevision: Number.isInteger(env.expectedRevision) ? env.expectedRevision : 0,
    type: env.type,
    payload: normalizeCanonicalValue(env.payload !== undefined ? env.payload : {}),
    issuedAtMs: env.issuedAtMs,
  });
  if (env.digest !== expectedDigest) {
    return { ok: false, reason: 'Envelope digest mismatch' };
  }
  return { ok: true };
}

export function serializeWirePacket(packetObj) {
  return JSON.stringify(packetObj);
}

export function deserializeWirePacket(raw) {
  try {
    if (typeof raw === 'string') {
      return { ok: true, packet: JSON.parse(raw) };
    }
    if (raw instanceof ArrayBuffer) {
      const str = new TextDecoder().decode(new Uint8Array(raw));
      return { ok: true, packet: JSON.parse(str) };
    }
    if (ArrayBuffer.isView(raw)) {
      const str = new TextDecoder().decode(new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength));
      return { ok: true, packet: JSON.parse(str) };
    }
    if (isPlainObject(raw)) {
      return { ok: true, packet: raw };
    }
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'Invalid wire JSON' };
  }
  return { ok: false, reason: 'Unsupported wire payload format' };
}

/* ============================================================================
 * Zero-Dependency RFC-6455 WebSocket Frame Encoder & Streaming Decoder
 * Supports Text (0x1), Binary (0x2), Close (0x8), Ping (0x9), Pong (0xA),
 * client-to-server masking, and arbitrary payload lengths (7-bit, 16-bit, 64-bit).
 * ========================================================================== */

export function encodeRfc6455Frame(payload, { opcode = 0x1, mask = false, maskBytes = null } = {}) {
  const dataBytes =
    typeof payload === 'string'
      ? new TextEncoder().encode(payload)
      : payload instanceof Uint8Array
        ? payload
        : new Uint8Array(payload || 0);

  const len = dataBytes.byteLength;
  let headerLen = 2;
  if (len >= 126 && len <= 65535) {
    headerLen += 2;
  } else if (len > 65535) {
    headerLen += 8;
  }
  if (mask) {
    headerLen += 4;
  }

  const out = new Uint8Array(headerLen + len);
  const view = new DataView(out.buffer);
  out[0] = 0x80 | (opcode & 0x0f);

  let cursor = 2;
  const maskBit = mask ? 0x80 : 0x00;
  if (len < 126) {
    out[1] = maskBit | len;
  } else if (len <= 65535) {
    out[1] = maskBit | 126;
    view.setUint16(2, len, false);
    cursor = 4;
  } else {
    out[1] = maskBit | 127;
    view.setUint32(2, Math.floor(len / 4294967296) >>> 0, false);
    view.setUint32(6, len >>> 0, false);
    cursor = 10;
  }

  if (mask) {
    const key =
      maskBytes instanceof Uint8Array && maskBytes.length === 4
        ? maskBytes
        : new Uint8Array([
            (Math.random() * 256) | 0,
            (Math.random() * 256) | 0,
            (Math.random() * 256) | 0,
            (Math.random() * 256) | 0,
          ]);
    out.set(key, cursor);
    cursor += 4;
    for (let i = 0; i < len; i += 1) {
      out[cursor + i] = dataBytes[i] ^ key[i & 3];
    }
  } else {
    out.set(dataBytes, cursor);
  }

  return out;
}

export class Rfc6455FrameDecoder {
  constructor(maxPayloadBytes = 8 * 1024 * 1024) {
    this.maxPayloadBytes = maxPayloadBytes;
    this._buffer = new Uint8Array(0);
    this._fragmentOpcode = 0;
    this._fragments = [];
  }

  pushChunk(chunk) {
    const incoming =
      chunk instanceof Uint8Array
        ? chunk
        : new Uint8Array(chunk.buffer || chunk, chunk.byteOffset || 0, chunk.byteLength || chunk.length || 0);
    if (incoming.byteLength === 0) return [];

    if (this._buffer.byteLength === 0) {
      this._buffer = new Uint8Array(incoming);
    } else {
      const merged = new Uint8Array(this._buffer.byteLength + incoming.byteLength);
      merged.set(this._buffer, 0);
      merged.set(incoming, this._buffer.byteLength);
      this._buffer = merged;
    }

    const frames = [];
    while (this._buffer.byteLength >= 2) {
      const b0 = this._buffer[0];
      const b1 = this._buffer[1];
      const fin = (b0 & 0x80) !== 0;
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (this._buffer.byteLength < 4) break;
        payloadLen = (this._buffer[2] << 8) | this._buffer[3];
        offset = 4;
      } else if (payloadLen === 127) {
        if (this._buffer.byteLength < 10) break;
        const view = new DataView(this._buffer.buffer, this._buffer.byteOffset, this._buffer.byteLength);
        const hi = view.getUint32(2, false);
        const lo = view.getUint32(6, false);
        payloadLen = hi * 4294967296 + lo;
        offset = 10;
      }

      if (payloadLen > this.maxPayloadBytes) {
        throw new Error(`RFC-6455 frame exceeds maxPayloadBytes (${payloadLen} > ${this.maxPayloadBytes})`);
      }

      const maskLen = masked ? 4 : 0;
      const totalFrameBytes = offset + maskLen + payloadLen;
      if (this._buffer.byteLength < totalFrameBytes) break;

      const payload = new Uint8Array(payloadLen);
      if (masked) {
        const m0 = this._buffer[offset];
        const m1 = this._buffer[offset + 1];
        const m2 = this._buffer[offset + 2];
        const m3 = this._buffer[offset + 3];
        const masks = [m0, m1, m2, m3];
        const dataStart = offset + 4;
        for (let i = 0; i < payloadLen; i += 1) {
          payload[i] = this._buffer[dataStart + i] ^ masks[i & 3];
        }
      } else {
        payload.set(this._buffer.subarray(offset, offset + payloadLen));
      }

      this._buffer = this._buffer.subarray(totalFrameBytes);

      // Control frames (Close 0x8, Ping 0x9, Pong 0xA) are never fragmented
      if (opcode >= 0x8) {
        frames.push({ opcode, payload });
        continue;
      }

      if (opcode !== 0x0) {
        this._fragmentOpcode = opcode;
        this._fragments = [payload];
      } else {
        this._fragments.push(payload);
      }

      if (fin) {
        let fullPayload;
        if (this._fragments.length === 1) {
          fullPayload = this._fragments[0];
        } else {
          const sum = this._fragments.reduce((acc, part) => acc + part.byteLength, 0);
          fullPayload = new Uint8Array(sum);
          let pos = 0;
          for (const part of this._fragments) {
            fullPayload.set(part, pos);
            pos += part.byteLength;
          }
        }
        const finalOpcode = this._fragmentOpcode || opcode || 0x1;
        this._fragments = [];
        this._fragmentOpcode = 0;
        frames.push({
          opcode: finalOpcode,
          payload: fullPayload,
          text: finalOpcode === 0x1 ? new TextDecoder().decode(fullPayload) : null,
        });
      }
    }

    return frames;
  }
}
