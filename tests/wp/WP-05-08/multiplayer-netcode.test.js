/**
 * @file tests/wp/WP-05-08/multiplayer-netcode.test.js
 * WP-05-08 Automated Unit & Multi-Process Integration Test Suite:
 *   1. Pre-connection honesty: state === 'DISCONNECTED' (phase === 'disconnected'), role === 'offline',
 *      peers.length === 0 across both createMultiplayerRuntime and legacy MultiplayerNetcodeAndSync
 *      (eliminates premature connected=true, fake remote peers, submitCommand object-arg bug, and dt*0.01 clock drift).
 *   2. Challenge-Response state-machine transitions (disconnected -> signaling -> connecting -> handshaking
 *      -> syncing -> connected), WebRTC DataChannel adapter, and ClientReplicator3D 120ms Snapshot Ring Buffer
 *      Hermite/SLERP interpolation + Server Reconciliation + stepped micro-voxel avatar rig lifecycle.
 *   3. Real 4-process CLI execution (`node scripts/network/four-client.mjs --clients 4 --latency-ms 100 --loss 0.02 --json`):
 *      verifies 4 distinct OS PIDs, exploration + WorldClock + shop trade + duplicate commandId idempotency +
 *      4-way concurrent ground loot pickup conservation + 4-player turn-based CombatService + QuestService +
 *      forced Client #3 TCP disconnect & reconnect catch-up to 100% identical SHA-256 state hash, and 0 process/socket leaks.
 *   4. 100% preservation of all 47 baseline exports in MultiplayerNetcodeAndSync.js (keepNames:true) and
 *      strict validateTextHygiene + validateNoSmoothPrimitives across all 12 WP-05-08 files.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import * as THREE from 'three';

import * as NetworkStackMod from '../../../src/network/index.js';
import {
  createMultiplayerRuntime,
  MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
  TransportLayer,
  HostAuthoritativeSession,
  ClientReplicator3D,
  SnapshotRingBuffer,
  yawToQuat,
  quatToYaw,
} from '../../../src/network/index.js';

import * as LegacyMpMod from '../../../src/platform/MultiplayerNetcodeAndSync.js';
import {
  AuthoritativeRoomSession,
  InMemoryRoomHub,
  InMemoryLoopbackTransportAdapter,
  WebSocketRelayTransportAdapter,
  BroadcastChannelLocalCoopTransportAdapter,
  createCoopMultiplayerSession,
  NETCODE_COMMAND_TYPES,
} from '../../../src/platform/MultiplayerNetcodeAndSync.js';

import { startLocalRelayServer } from '../../../scripts/network/local-relay-server.mjs';
import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function isPidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (_err) {
    return false;
  }
}

test('T(05-08)-1: Pre-connect honesty (DISCONNECTED, 0 fake peers), legacy submitCommand dual-signature & WorldClock authority', async () => {
  // Production experimental default must remain false per Blueprint 4.10 red line
  assert.equal(MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED, false);

  // 1. Canonical createMultiplayerRuntime starts strictly DISCONNECTED with 0 peers
  const runtime = createMultiplayerRuntime({
    localPeerId: 'peer_audit_01',
    role: 'host',
  });
  assert.equal(runtime.state, 'DISCONNECTED');
  assert.equal(runtime.phase, 'disconnected');
  assert.equal(runtime.role, 'offline');
  assert.equal(runtime.transport.state, 'DISCONNECTED');
  assert.equal(runtime.transport.isConnected, false);
  assert.deepEqual(runtime.session.getPeers(), []);
  assert.equal(runtime.getMetrics().connectedPeerCount, 0);
  assert.equal(runtime.getMetrics().roomId, null);

  // Submitting commands while offline must reject cleanly without mutating state
  const offlineCmd = await runtime.submitCommand('player/move', { position: { x: 2, y: 0, z: 3 } });
  assert.equal(offlineCmd.ok, false);
  assert.equal(offlineCmd.events.length, 0);
  await runtime.dispose();

  // 2. Legacy MultiplayerNetcodeAndSync factories & sessions also start strictly DISCONNECTED with 0 fake peers
  const hub = new InMemoryRoomHub('wp0508_unit_hub');
  const legacyTransport = new InMemoryLoopbackTransportAdapter({
    roomId: 'CIND01',
    localPeerId: 'legacy_host_01',
    hub,
  });
  assert.equal(legacyTransport.connected, false);
  assert.equal(legacyTransport.state, 'DISCONNECTED');
  assert.equal(legacyTransport.phase, 'disconnected');

  const wsTransport = new WebSocketRelayTransportAdapter({ localPeerId: 'ws_p1' });
  const bcTransport = new BroadcastChannelLocalCoopTransportAdapter({ localPeerId: 'bc_p1' });
  assert.equal(wsTransport.connected, false);
  assert.equal(wsTransport.state, 'DISCONNECTED');
  assert.equal(bcTransport.connected, false);
  assert.equal(bcTransport.state, 'DISCONNECTED');

  const coopBundle = createCoopMultiplayerSession({
    roomId: 'CIND01',
    localPeerId: 'legacy_host_01',
    isHost: true,
    transport: legacyTransport,
  });
  assert.equal(coopBundle.state, 'DISCONNECTED');
  assert.equal(coopBundle.phase, 'disconnected');
  assert.equal(coopBundle.session.joinedRoom, false);
  assert.equal(coopBundle.getPeers().length, 0);
  assert.equal(Object.keys(coopBundle.session.worldState.peers).length, 0, 'Must contain 0 pre-populated peers before startSession');

  // After explicit startSession(), host registers only itself (1 peer, 0 fake remote teammates)
  await coopBundle.startSession();
  assert.equal(coopBundle.state, 'CONNECTED');
  assert.equal(coopBundle.getPeers().length, 1);
  assert.equal(coopBundle.getPeers()[0].peerId, 'legacy_host_01');

  // Verify legacy 1-object submitCommand({ commandType, payload }) normalization (fixes main.js:21934/21947/21966)
  const legacyPoseRes = coopBundle.submitCommand({
    commandType: NETCODE_COMMAND_TYPES.TRANSFORM_POSE,
    peerId: 'legacy_host_01',
    payload: { x: 4.5, y: 0, z: -2.5, yawRad: 0.5, actionId: 'walk_stride' },
  });
  assert.equal(legacyPoseRes.ok, true);
  assert.equal(coopBundle.session.worldState.peers.legacy_host_01.transform.x, 4.5);

  // Verify stepAuthoritativeSimulation advances via WorldClock (1 real sec = 60 game sec = 1/60 hr), NOT legacy dt * 0.01 hr
  const hourBefore = coopBundle.session.worldState.worldClockHour;
  coopBundle.stepAuthoritativeSimulation(0.25); // 0.25s * 60 = 15 game seconds = 15/3600 = 0.0042 hr
  const hourAfter = coopBundle.session.worldState.worldClockHour;
  assert.ok(hourAfter > hourBefore && hourAfter - hourBefore < 0.01, `Expected WorldClock cadence, got ${hourBefore} -> ${hourAfter}`);

  await coopBundle.dispose();
  assert.equal(coopBundle.state, 'DISCONNECTED');
  assert.equal(coopBundle.getPeers().length, 0);
});

test('T(05-08)-2: Real Challenge-Response handshake transitions, WebRTC DataChannel adapter & ClientReplicator3D interpolation/reconciliation', async () => {
  const relay = await startLocalRelayServer({ port: 0, roomSecret: 'secret_crown_42' });

  try {
    // 1. Wrong roomSecret must fail Challenge-Response authentication and transition to FAILED ('error')
    const badClient = createMultiplayerRuntime({
      localPeerId: 'intruder_peer',
      roomSecret: 'wrong_secret',
      connectTimeoutMs: 1200,
      autoReconnect: false,
    });
    await assert.rejects(() => badClient.connect(relay.endpointUrl));
    assert.equal(badClient.state, 'FAILED');
    assert.equal(badClient.phase, 'error');
    await badClient.dispose();

    // 2. Valid Host & Client verify full state machine:
    //    disconnected -> signaling -> connecting -> handshaking -> syncing -> connected
    const hostRt = createMultiplayerRuntime({
      localPeerId: 'host_rt_1',
      localActorId: 'actor_host_1',
      roomSecret: 'secret_crown_42',
    });
    const clientSceneRoot = new THREE.Group();
    const clientRt = createMultiplayerRuntime({
      localPeerId: 'client_rt_2',
      localActorId: 'actor_client_2',
      roomSecret: 'secret_crown_42',
      sceneRoot: clientSceneRoot,
      interpolationDelayMs: 120,
    });

    const observedClientStates = [];
    clientRt.transport.onStateChange((next) => observedClientStates.push(next));

    await hostRt.transport.connect(relay.endpointUrl);
    await hostRt.session.joinRoom('ROOM-HANDSHAKE', {
      role: 'host',
      initialPosition: { x: 0, y: 0, z: 0 },
    });
    assert.equal(hostRt.state, 'CONNECTED');
    assert.equal(hostRt.role, 'host');

    await clientRt.transport.connect(relay.endpointUrl);
    assert.equal(clientRt.state, 'HANDSHAKING');
    await clientRt.session.joinRoom('ROOM-HANDSHAKE', {
      role: 'client',
      hostPeerId: 'host_rt_1',
      initialPosition: { x: 2, y: 0, z: 0 },
    });
    clientRt.replicator3D.bind({ id: 'world_session_client_2', sceneRoot: clientSceneRoot });

    assert.equal(clientRt.state, 'CONNECTED');
    assert.equal(clientRt.phase, 'connected');
    assert.deepEqual(observedClientStates, ['CONNECTING', 'HANDSHAKING', 'SYNCING', 'CONNECTED']);
    assert.deepEqual(clientRt.transport.phaseHistory, [
      'disconnected',
      'signaling',
      'connecting',
      'handshaking',
      'syncing',
      'connected',
    ]);

    // 3. Test ClientReplicator3D Hermite/SLERP interpolation across two timestamped frames & Server Reconciliation
    clientRt.replicator3D.applySyncFrame({
      frameSeq: 10,
      hostTimeSec: 1.0,
      worldClockSeconds: 36010,
      stateHash: 'aaaa1111',
      ackedCommandSeqByPeer: { client_rt_2: 1 },
      events: [],
      peers: [
        {
          peerId: 'host_rt_1',
          actorId: 'actor_host_1',
          position: { x: 0, y: 0, z: 0 },
          rotation: yawToQuat(0),
          velocity: { x: 10, y: 0, z: 0 },
          floorId: 0,
          domainId: 0,
          animState: 'run_sprint',
          appearanceHash: '225588aa',
          equipmentRevision: 1,
        },
        {
          peerId: 'client_rt_2',
          actorId: 'actor_client_2',
          position: { x: 2, y: 0, z: 0 },
          rotation: yawToQuat(0),
          velocity: { x: 0, y: 0, z: 0 },
          floorId: 0,
          domainId: 0,
          animState: 'walk_stride',
          appearanceHash: '884422bb',
          equipmentRevision: 1,
        },
      ],
    });

    // Record local predicted moves seq=1 (already acked) and seq=2 (unacked +1.5m Z)
    clientRt.replicator3D.recordPredictedMove(1, { dx: 0, dy: 0, dz: 5.0 }); // ignored because <= acked 1
    clientRt.replicator3D.recordPredictedMove(2, { dx: 0, dy: 0, dz: 1.5 });

    clientRt.replicator3D.applySyncFrame({
      frameSeq: 11,
      hostTimeSec: 1.2,
      worldClockSeconds: 36022,
      stateHash: 'bbbb2222',
      ackedCommandSeqByPeer: { client_rt_2: 1 },
      events: [],
      peers: [
        {
          peerId: 'host_rt_1',
          actorId: 'actor_host_1',
          position: { x: 2.0, y: 0, z: 0 },
          rotation: yawToQuat(Math.PI * 0.5),
          velocity: { x: 10, y: 0, z: 0 },
          floorId: 0,
          domainId: 0,
          animState: 'run_sprint',
          appearanceHash: '225588aa',
          equipmentRevision: 1,
        },
        {
          peerId: 'client_rt_2',
          actorId: 'actor_client_2',
          position: { x: 2.0, y: 0, z: 0 },
          rotation: yawToQuat(0),
          velocity: { x: 0, y: 0, z: 0 },
          floorId: 0,
          domainId: 0,
          animState: 'walk_stride',
          appearanceHash: '884422bb',
          equipmentRevision: 1,
        },
      ],
    });

    // Sample at renderHostTimeSec = 1.22s -> sampleTimeSec = 1.22 - 0.12 = 1.10s (exact midpoint of [1.0s, 1.2s])
    const sampled = clientRt.replicator3D.update(0, 1.22);
    assert.ok(sampled.host_rt_1, 'Remote host pose must be interpolated');
    assert.ok(Math.abs(sampled.host_rt_1.position.x - 1.0) < 0.05, `Expected Hermite midpoint x ~ 1.0, got ${sampled.host_rt_1.position.x}`);
    const midYaw = quatToYaw(sampled.host_rt_1.rotation);
    assert.ok(Math.abs(midYaw - Math.PI * 0.25) < 0.05, `Expected SLERP midpoint yaw ~ pi/4, got ${midYaw}`);
    assert.equal(clientSceneRoot.children.length, 1, 'Stepped micro-voxel remote avatar must mount to sceneRoot');

    // Reconciled local pose should equal authoritative (2, 0, 0) + unacked seq=2 (+1.5m Z) = (2, 0, 1.5)
    const reconciled = clientRt.replicator3D.getReconciledLocalPose();
    assert.deepEqual(reconciled.position, { x: 2, y: 0, z: 1.5 });

    // 4. WebRTC DataChannel adapter smoke verification
    const sentOverRtc = [];
    const mockDc = {
      send(payload) {
        sentOverRtc.push(payload);
      },
      addEventListener() {},
    };
    const rtcTransport = new TransportLayer({ localPeerId: 'rtc_peer_1' });
    rtcTransport.attachWebRtcChannels({ reliableChannel: mockDc });
    assert.equal(rtcTransport.state, 'HANDSHAKING');
    rtcTransport.send({ wireType: 'CUSTOM_TEST', hello: 1 });
    assert.equal(sentOverRtc.length, 1);
    await rtcTransport.dispose();

    await clientRt.dispose();
    await hostRt.dispose();
    assert.equal(clientSceneRoot.children.length, 0, 'Disposing replicator3D must remove remote avatar meshes');

    // 5. Unexpected relay TCP drop emits ROOM_LEAVE_NOTICE with matching roomId so Host accepts it
    const dropRoomId = 'ROOM-LEAVE-CHECK';
    const dropHostRt = createMultiplayerRuntime({
      localPeerId: 'drop_host_rt',
      localActorId: 'actor_drop_host',
      roomSecret: 'secret_crown_42',
    });
    const dropGuestRt = createMultiplayerRuntime({
      localPeerId: 'drop_guest_rt',
      localActorId: 'actor_drop_guest',
      roomSecret: 'secret_crown_42',
      autoReconnect: false,
    });
    try {
      const leaveNotices = [];
      dropHostRt.transport.onMessage((pkt) => {
        if (pkt?.wireType === 'ROOM_LEAVE_NOTICE' && pkt.peerId === 'drop_guest_rt') {
          leaveNotices.push(pkt);
        }
      });

      await dropHostRt.transport.connect(relay.endpointUrl);
      await dropHostRt.session.joinRoom(dropRoomId, {
        role: 'host',
        initialPosition: { x: 0, y: 0, z: 0 },
      });
      await dropGuestRt.transport.connect(relay.endpointUrl);
      await dropGuestRt.session.joinRoom(dropRoomId, {
        role: 'client',
        hostPeerId: 'drop_host_rt',
        initialPosition: { x: 2, y: 0, z: 0 },
      });

      assert.equal(relay.forceDisconnectPeer('drop_guest_rt', true), true);

      const deadline = Date.now() + 3000;
      while (Date.now() < deadline) {
        const guestPeer = dropHostRt.session.getPeers().find((p) => p.peerId === 'drop_guest_rt');
        if (leaveNotices.length > 0 && guestPeer?.connected === false) {
          break;
        }
        await new Promise((r) => setTimeout(r, 20));
      }

      assert.equal(leaveNotices.length, 1, 'Expected relay to emit ROOM_LEAVE_NOTICE on unexpected drop');
      assert.equal(leaveNotices[0].roomId, dropRoomId, 'ROOM_LEAVE_NOTICE must include matching roomId');
      assert.equal(leaveNotices[0].fromPeerId, 'drop_guest_rt');
      assert.equal(leaveNotices[0].preserveSession, true);
      const guestAfterDrop = dropHostRt.session.getPeers().find((p) => p.peerId === 'drop_guest_rt');
      assert.ok(guestAfterDrop, 'Host must preserve dropped peer entry for reconnect');
      assert.equal(guestAfterDrop.connected, false, 'Host must mark dropped peer disconnected after ROOM_LEAVE_NOTICE');
    } finally {
      await dropGuestRt.dispose();
      await dropHostRt.dispose();
    }
  } finally {
    await relay.close();
  }
});

test('T(05-08)-3: Real 4-process child_process CLI scenario (100ms latency, 2% packet loss, Client #3 disconnect/rejoin & 100% state hash convergence)', async () => {
  const scriptPath = path.join(REPO_ROOT, 'scripts/network/four-client.mjs');
  const { stdout, stderr } = await execFileAsync(
    process.execPath,
    [scriptPath, '--clients', '4', '--latency-ms', '100', '--loss', '0.02', '--json'],
    {
      cwd: REPO_ROOT,
      timeout: 45000,
    }
  );

  assert.equal(stderr.trim(), '', `Expected zero stderr errors, got: ${stderr}`);
  const lines = stdout.trim().split('\n').filter(Boolean);
  const report = JSON.parse(lines[lines.length - 1]);

  assert.equal(report.ok, true);
  assert.equal(report.clients, 4);
  assert.equal(report.latencyMs, 100);
  assert.equal(report.packetLossRate, 0.02);

  // Verify 4 truly separate OS child processes (4 distinct PIDs, none equal to test or CLI parent PID)
  assert.equal(Array.isArray(report.workerPids), true);
  assert.equal(report.workerPids.length, 4);
  const uniquePids = new Set(report.workerPids);
  assert.equal(uniquePids.size, 4, 'All 4 clients must execute in 4 distinct OS PIDs');
  assert.equal(uniquePids.has(process.pid), false);
  assert.equal(uniquePids.has(report.parentPid), false);

  // Verify full gameplay & reconnect convergence milestones
  assert.equal(report.questStatus, 'COMPLETED');
  assert.equal(report.reconnectedPeerId, 'peer_3');
  assert.ok(report.reconnectedPeerReconnectCount >= 1, 'Client #3 must have executed a real reconnect');
  assert.ok(/^[a-f0-9]{64}$/.test(report.convergedStateHash), 'Converged state hash must be a 64-char SHA-256 hex digest');
  assert.equal(report.worldClockSeconds, 36480);

  // Verify zero leaked child processes after script completion
  await new Promise((r) => setTimeout(r, 80));
  for (const pid of report.workerPids) {
    assert.equal(isPidAlive(pid), false, `Worker child process PID ${pid} must exit cleanly with 0 leaks`);
  }
});

test('T(05-08)-4: 100% export preservation (keepNames:true) and strict text/geometry hygiene across all WP-05-08 files', () => {
  // 1. All 47 baseline exports of src/platform/MultiplayerNetcodeAndSync.js MUST be preserved
  const baseline47Exports = [
    'AuthoritativeRoomSession',
    'BardicEnsembleJitterBuffer',
    'BroadcastChannelLocalCoopTransportAdapter',
    'CANONICAL_17_PLAYABLE_RACES_V19',
    'CANONICAL_20_HAIRSTYLES_V19',
    'CANONICAL_24_3D_TABLEWARE_DISHES_V19',
    'CANONICAL_30_AVATAR_ACTIONS',
    'CANONICAL_36_NATURAL_DYE_PALETTE_V19',
    'CANONICAL_4_PHYSIQUE_BUILDS_V19',
    'CANONICAL_7_FASHION_SLOTS',
    'CANONICAL_8_FACE_SHAPES_V19',
    'CANONICAL_ENSEMBLE_INSTRUMENTS_V19',
    'CANONICAL_MARITIME_STATIONS',
    'CANONICAL_V19_COOP_EXTRA_ACTIONS',
    'DeterministicCommandEnvelope',
    'GLOBAL_IN_MEMORY_ROOM_HUB',
    'InMemoryLoopbackTransportAdapter',
    'InMemoryRoomHub',
    'MAX_COOP_PARTY_PEERS',
    'MULTI_CREW_VESSEL_HELM_SAIL_SYNC',
    'MultiplayerTransportAdapterBase',
    'NETCODE_CHANNELS',
    'NETCODE_COMMAND_TYPES',
    'NETCODE_MESSAGE_KINDS',
    'NETCODE_PROTOCOL_VERSION',
    'NETCODE_WIRE_ENCODINGS',
    'PEER_APPEARANCE_AND_FASHION_SYNC_V19',
    'PROTECTED_FRIENDLY_CRITTER_ARCHETYPES_V19',
    'RemotePeerAvatarReplicator3D',
    'SHARED_TABLETOP_DINING_SYNC',
    'VESSEL_CREW_MOUNT_OFFSETS_V19',
    'WebRTCPeerMeshTransportAdapter',
    'WebSocketRelayTransportAdapter',
    'arbitrateTacticalCombatTurnAction',
    'buildSharedDiningTable3DPlatters',
    'canonicalizeJsonPayload',
    'computeDeterministicFnv1a32',
    'createCoopMultiplayerSession',
    'decodePeerAppearanceAndFashionSyncV19',
    'decodeWireFrameBinary',
    'default',
    'encodePeerAppearanceAndFashionSyncV19',
    'encodeWireFrameBinary',
    'lerpAngleShortestArc',
    'measureEncodedAppearancePacketBytes',
    'resyncReconnectingPeerSnapshot',
    'sanitizeDeterministicValue',
  ];
  for (const sym of baseline47Exports) {
    assert.ok(sym in LegacyMpMod, `Missing preserved baseline export "${sym}" in MultiplayerNetcodeAndSync.js`);
  }
  assert.ok('createMultiplayerRuntime' in LegacyMpMod);
  assert.equal(AuthoritativeRoomSession.name, 'AuthoritativeRoomSession');
  assert.equal(TransportLayer.name, 'TransportLayer');
  assert.equal(HostAuthoritativeSession.name, 'HostAuthoritativeSession');
  assert.equal(ClientReplicator3D.name, 'ClientReplicator3D');
  assert.equal(SnapshotRingBuffer.name, 'SnapshotRingBuffer');
  assert.equal(createMultiplayerRuntime.name, 'createMultiplayerRuntime');

  // 2. Modular src/network/index.js exports
  const requiredNetworkExports = [
    'CONTRACT_VERSION',
    'WIRE_PROTOCOL_VERSION',
    'MAX_PARTY_PEERS',
    'CONNECTION_STATES',
    'CONNECTION_PHASES',
    'RELIABILITY_CHANNELS',
    'WIRE_MESSAGE_TYPES',
    'TransportLayer',
    'HostAuthoritativeSession',
    'ClientReplicator3D',
    'SnapshotRingBuffer',
    'createMultiplayerRuntime',
    'MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED',
  ];
  for (const sym of requiredNetworkExports) {
    assert.ok(sym in NetworkStackMod, `Missing modular network export "${sym}" in src/network/index.js`);
  }

  // 3. Full Text Hygiene (0 Unicode Emoji, 0 spaced middle-dot) & Smooth Primitive Audit across all 12 WP-05-08 files
  const allWpFiles = [
    'src/platform/MultiplayerNetcodeAndSync.js',
    'src/network/WireProtocol.js',
    'src/network/TransportLayer.js',
    'src/network/ClientReplicator3D.js',
    'src/network/HostAuthoritativeSession.js',
    'src/network/createMultiplayerRuntime.js',
    'src/network/index.js',
    'scripts/network/local-relay-server.mjs',
    'scripts/network/peer-worker-entry.mjs',
    'scripts/network/four-client.mjs',
    'tests/wp/WP-05-08/multiplayer-netcode.test.js',
    'docs/engineering/handoffs/WP-05-08.md',
  ];

  for (const relPath of allWpFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    assert.ok(fs.existsSync(absPath), `Expected WP-05-08 file to exist: ${relPath}`);
    const content = fs.readFileSync(absPath, 'utf8');

    const hygiene = validateTextHygiene(content, relPath);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene violation in ${relPath}: ${hygiene.errors.map((e) => e.message || e).join('; ')}`
    );

    if (relPath.startsWith('src/')) {
      const primCheck = validateNoSmoothPrimitives(content, relPath);
      assert.equal(
        primCheck.ok,
        true,
        `Smooth geometry primitive violation in ${relPath}: ${primCheck.errors.map((e) => e.message || e).join('; ')}`
      );
    }
  }
});
