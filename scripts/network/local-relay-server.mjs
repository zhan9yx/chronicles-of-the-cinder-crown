/**
 * @file scripts/network/local-relay-server.mjs
 * Zero-dependency local RFC-6455 WebSocket Signaling & Room Relay Server over node:http + node:crypto
 * for 4-process multiplayer integration testing and fault injection (WP-05-08).
 */

import http from 'node:http';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import {
  Rfc6455FrameDecoder,
  WIRE_MESSAGE_TYPES,
  WIRE_PROTOCOL_VERSION,
  WS_GUID_RFC6455,
  createChallengeNonce,
  deserializeWirePacket,
  encodeRfc6455Frame,
  serializeWirePacket,
  verifyChallengeResponseProof,
} from '../../src/network/WireProtocol.js';

export async function startLocalRelayServer(options = {}) {
  const host = String(options.host || '127.0.0.1');
  const requestedPort = Number.isInteger(options.port) ? options.port : 0;
  const roomSecret = String(options.roomSecret || 'cinder_public_room');
  const MAX_ROOM_ID_LEN = 128;
  const MAX_ROOMS_PER_SOCKET = 8;
  const normalizeRoomId = (raw) => {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > MAX_ROOM_ID_LEN) return '';
    return trimmed;
  };
  const trackRoomId = (set, rawRoomId) => {
    const normalized = normalizeRoomId(rawRoomId);
    if (!normalized) return '';
    if (!set.has(normalized) && set.size < MAX_ROOMS_PER_SOCKET) {
      set.add(normalized);
    }
    return normalized;
  };
  const defaultRoomId = normalizeRoomId(options.roomId);

  /** @type {Map<string, { peerId: string, socket: import('node:net').Socket, authenticated: boolean, sessionToken: string, roomIds: Set<string>, sendPacket: (obj: object) => void }>} */
  const clientsByPeerId = new Map();
  const allRawSockets = new Set();
  const blockedPeers = new Set();

  let totalFramesRouted = 0;
  let challengeSuccessCount = 0;
  let forcedDropsExecuted = 0;

  const server = http.createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        ok: true,
        protocol: WIRE_PROTOCOL_VERSION,
        connectedPeers: Array.from(clientsByPeerId.keys()),
      })
    );
  });

  server.on('upgrade', (req, socket, head) => {
    const reqUrl = new URL(req.url || '/', `http://${host}`);
    const queryPeerId = String(reqUrl.searchParams.get('peerId') || '').trim();
    const queryRoomId = normalizeRoomId(reqUrl.searchParams.get('roomId') || '');

    if (queryPeerId && blockedPeers.has(queryPeerId)) {
      socket.write('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }

    const secKey = String(req.headers['sec-websocket-key'] || '').trim();
    if (!secKey) {
      socket.write('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }

    const acceptKey = crypto
      .createHash('sha1')
      .update(secKey + WS_GUID_RFC6455)
      .digest('base64');

    const responseHeaders = [
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${acceptKey}`,
      '\r\n',
    ].join('\r\n');

    socket.setNoDelay(true);
    socket.write(responseHeaders);
    allRawSockets.add(socket);

    const decoder = new Rfc6455FrameDecoder();
    const challengeNonce = createChallengeNonce('relay_chal');
    const roomIds = new Set();
    if (queryRoomId) {
      trackRoomId(roomIds, queryRoomId);
    }
    let boundPeerId = queryPeerId || '';
    let authenticated = false;
    let closed = false;

    const sendPacket = (pktObj) => {
      if (closed || socket.destroyed) return;
      const wireStr = serializeWirePacket(pktObj);
      socket.write(encodeRfc6455Frame(wireStr, { opcode: 0x1, mask: false }));
    };

    const cleanupSocket = (wasGracefulLeave = false) => {
      if (closed) return;
      closed = true;
      allRawSockets.delete(socket);
      const targetRoomIds =
        roomIds.size > 0
          ? Array.from(roomIds)
          : defaultRoomId
            ? [defaultRoomId]
            : [];
      roomIds.clear();
      if (boundPeerId && clientsByPeerId.get(boundPeerId)?.socket === socket) {
        clientsByPeerId.delete(boundPeerId);
        if (authenticated && !wasGracefulLeave) {
          if (targetRoomIds.length > 0) {
            // Notify surviving peers strictly inside the same admitted room(s) that boundPeerId dropped unexpectedly
            // so HostAuthoritativeSession accepts ROOM_LEAVE_NOTICE (requires roomId) and preserves reconnect vault
            for (const roomId of targetRoomIds) {
              for (const other of clientsByPeerId.values()) {
                if (!other.authenticated) continue;
                if (!other.roomIds.has(roomId) && defaultRoomId !== roomId) continue;
                other.sendPacket({
                  wireType: WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE,
                  roomId,
                  fromPeerId: boundPeerId,
                  peerId: boundPeerId,
                  preserveSession: true,
                  channel: 'unreliable_fast',
                });
              }
            }
          } else {
            // Raw room-less TransportLayer peers notify only other raw room-less peers (never room-admitted peers)
            for (const other of clientsByPeerId.values()) {
              if (!other.authenticated || other.roomIds.size > 0) continue;
              other.sendPacket({
                wireType: WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE,
                fromPeerId: boundPeerId,
                peerId: boundPeerId,
                preserveSession: true,
                channel: 'unreliable_fast',
              });
            }
          }
        }
      }
    };

    const handleClientPacket = (rawTextOrBytes) => {
      const parsed = deserializeWirePacket(rawTextOrBytes);
      if (!parsed.ok || !parsed.packet) return;
      const pkt = parsed.packet;

      if (!authenticated) {
        if (pkt.wireType !== WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_RESPONSE) {
          socket.destroy();
          cleanupSocket(false);
          return;
        }
        const claimingPeerId = String(pkt.fromPeerId || boundPeerId || '').trim();
        if (!claimingPeerId || blockedPeers.has(claimingPeerId)) {
          socket.destroy();
          cleanupSocket(false);
          return;
        }
        const proofOk = verifyChallengeResponseProof(
          pkt.proof,
          challengeNonce,
          claimingPeerId,
          WIRE_PROTOCOL_VERSION,
          roomSecret
        );
        if (!proofOk) {
          socket.destroy();
          cleanupSocket(false);
          return;
        }

        boundPeerId = claimingPeerId;
        authenticated = true;
        challengeSuccessCount += 1;
        const sessionToken = crypto.randomBytes(16).toString('hex');

        const prevConn = clientsByPeerId.get(boundPeerId);
        if (prevConn && prevConn.socket !== socket) {
          try {
            prevConn.socket.destroy();
          } catch (_e) {
            // Ignore stale socket destroy error
          }
        }

        clientsByPeerId.set(boundPeerId, {
          peerId: boundPeerId,
          socket,
          authenticated: true,
          sessionToken,
          roomIds,
          sendPacket,
        });

        sendPacket({
          wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE_OK,
          protocolVersion: WIRE_PROTOCOL_VERSION,
          peerId: boundPeerId,
          sessionToken,
          clientSentAtMs: pkt.clientSentAtMs,
          serverTimeMs: Date.now(),
        });
        return;
      }

      const pktRoomId = normalizeRoomId(pkt.roomId);
      const isHostAdmissionFrame =
        pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_JOIN_WELCOME ||
        pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_RECONNECT_BUNDLE;
      if (
        pktRoomId &&
        pkt.wireType === WIRE_MESSAGE_TYPES.ROOM_LEAVE_NOTICE &&
        pkt.preserveSession !== true &&
        (!pkt.peerId || pkt.peerId === boundPeerId)
      ) {
        roomIds.delete(pktRoomId);
      }

      // Authenticated frame routing
      const target = pkt.targetPeerId || '*';
      const routedPkt = {
        ...pkt,
        fromPeerId: boundPeerId,
      };

      if (target === '*') {
        for (const [destId, destClient] of clientsByPeerId.entries()) {
          if (destId !== boundPeerId && destClient.authenticated) {
            destClient.sendPacket(routedPkt);
            totalFramesRouted += 1;
          }
        }
      } else {
        const destClient = clientsByPeerId.get(target);
        if (destClient && destClient.authenticated) {
          if (pktRoomId && isHostAdmissionFrame && destClient.peerId !== boundPeerId) {
            trackRoomId(roomIds, pktRoomId);
            trackRoomId(destClient.roomIds, pktRoomId);
          }
          destClient.sendPacket(routedPkt);
          totalFramesRouted += 1;
        }
      }
    };

    const processDecodedFrames = (frames) => {
      for (const frame of frames) {
        if (frame.opcode === 0x8) {
          cleanupSocket(true);
          try {
            socket.end(encodeRfc6455Frame(new Uint8Array(0), { opcode: 0x8, mask: false }));
          } catch (_e) {
            // Ignore write errors during close
          }
          socket.destroy();
          return;
        }
        if (frame.opcode === 0x9) {
          if (!closed && !socket.destroyed) {
            socket.write(encodeRfc6455Frame(frame.payload, { opcode: 0xa, mask: false }));
          }
          continue;
        }
        if (frame.opcode === 0x1 || frame.opcode === 0x2) {
          handleClientPacket(frame.text !== null ? frame.text : frame.payload);
        }
      }
    };

    socket.on('data', (chunk) => {
      try {
        const frames = decoder.pushChunk(chunk);
        if (frames.length > 0) {
          processDecodedFrames(frames);
        }
      } catch (_err) {
        socket.destroy();
        cleanupSocket(false);
      }
    });

    socket.on('close', () => cleanupSocket(false));
    socket.on('end', () => cleanupSocket(false));
    socket.on('error', () => cleanupSocket(false));

    if (head && head.byteLength > 0) {
      try {
        const initial = decoder.pushChunk(head);
        if (initial.length > 0) processDecodedFrames(initial);
      } catch (_err) {
        // Ignore malformed head
      }
    }

    // Issue immediate Challenge-Response prompt upon WebSocket upgrade
    sendPacket({
      wireType: WIRE_MESSAGE_TYPES.SIGNAL_CHALLENGE,
      protocolVersion: WIRE_PROTOCOL_VERSION,
      nonce: challengeNonce,
      serverTimeMs: Date.now(),
    });
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(requestedPort, host, () => {
      server.removeListener('error', reject);
      resolve();
    });
  });

  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : requestedPort;
  const endpointUrl = `ws://${host}:${actualPort}/v19/coop`;

  return {
    host,
    port: actualPort,
    endpointUrl,

    getConnectedPeerIds() {
      return Array.from(clientsByPeerId.keys()).sort();
    },

    setBlockPeer(peerId, blocked = true) {
      if (blocked) {
        blockedPeers.add(peerId);
      } else {
        blockedPeers.delete(peerId);
      }
    },

    forceDisconnectPeer(peerId, blockReconnect = false) {
      if (blockReconnect) {
        blockedPeers.add(peerId);
      }
      const entry = clientsByPeerId.get(peerId);
      if (!entry) return false;
      forcedDropsExecuted += 1;
      entry.socket.destroy();
      return true;
    },

    getStats() {
      return {
        port: actualPort,
        connectedPeers: Array.from(clientsByPeerId.keys()).sort(),
        totalFramesRouted,
        challengeSuccessCount,
        forcedDropsExecuted,
      };
    },

    async close() {
      blockedPeers.clear();
      for (const sock of allRawSockets) {
        try {
          sock.destroy();
        } catch (_e) {
          // Ignore socket destroy error
        }
      }
      allRawSockets.clear();
      clientsByPeerId.clear();
      await new Promise((resolve) => {
        server.close(() => resolve());
      });
    },
  };
}

// Allow standalone CLI execution if invoked directly
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const portArgIdx = process.argv.indexOf('--port');
  const port = portArgIdx >= 0 ? Number(process.argv[portArgIdx + 1]) || 0 : 0;
  startLocalRelayServer({ port }).then((relay) => {
    process.stdout.write(`LOCAL_RELAY_READY ${relay.endpointUrl}\n`);
    const shutdown = async () => {
      await relay.close();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  });
}
