/**
 * @file tests/wp/W8-B7-03/dual-realm-visibility-and-presence.test.js
 * Wave 8 Round B7 - W8-B7-03 Automated Verification Suite:
 *   Dual-Realm Multiplayer: Shared L0 Public Hub Presence + Private L1/L2 Invite-Only Outer World
 *
 *   1. 4 total strangers entering L0 `hub_grand_freeport` automatically join `shared_hub:hub_grand_freeport`
 *      with zero prior invites and mutually replicate positions, yaw, wardrobeAppearance, titles,
 *      mounts, 3D stepped voxel avatars, and scrubbed exhibit showcase interactions across all 5 L0 shards.
 *   2. Owner transitions to L1/L2 `private_outer_world`: uninvited Stranger #3 and Stranger #4 are
 *      strictly blocked by `WorldJoinHandshake`, `HostAuthoritativeSession`, and `RegionSubscriptionManager`
 *      (`PRIVATE_OUTER_WORLD_INVITE_REQUIRED`, 0 entity visibility, 0 region delta leakage even across
 *      L0-to-L1 gate adjacency).
 *   3. Owner invites Peer #2 (`party_invite` + `acceptPartyInvite`) and issues `friend_pass` to Peer #3
 *      in L0 Freeport -> Peers #2 and #3 enter L1/L2 `private_outer_world` and sync movement + region
 *      deltas with Owner (`omitsFullDomainBundle === true`), while Stranger #4 remains strictly denied
 *      and invisible.
 *   4. Owner revokes Peer #3's `friend_pass` mid-session -> Peer #3 is immediately evicted from
 *      `private_outer_world` back to L0 `hub_grand_freeport` with an intact idempotent `TravelReceipt`,
 *      loses all private outer-world subscriptions and 3D tracks, and receives 0 subsequent outer-world deltas.
 *   5. Offline / weak-network disconnect & timeout fallback (`networkOnline: false`) degrades smoothly
 *      to `local_solo_degraded` with zero errors/hangs, allows free local L0 movement, and automatically
 *      recovers & re-announces presence upon reconnect, while preserving P0-2 external service ownership
 *      and strict text/geometry/DAG hygiene.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  CANONICAL_SHARED_HUB_SHARD_KEYS,
  PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE,
  SharedHubPresenceChannel,
  applyTravelReceiptToPassportIdempotent,
  buildPassportJoinManifest,
  createDefaultWorldDescriptor,
  createMultiplayerRuntime,
  evaluateWorldJoinHandshake,
  resolveSharedHubShardKey,
} from '../../../src/network/index.js';
import {
  createActorId,
  createInstanceId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../../../src/core/IdentityIds.js';
import {
  REALM_SCOPES,
  SHARED_PUBLIC_HUB_IDS,
} from '../../../src/core/RealmVisibilityPolicy.js';
import { WorldClock } from '../../../src/time/index.js';
import { EconomyLedger } from '../../../src/domain/economy/index.js';
import { InventoryService } from '../../../src/domain/inventory/index.js';
import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { startLocalRelayServer } from '../../../scripts/network/local-relay-server.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function makeTravelerPassport(tag, overrides = {}) {
  const profileId = overrides.profileId || createProfileId({ deterministicSeed: `b7_prof_${tag}` });
  const passportId = overrides.passportId || createPassportId({ deterministicSeed: `b7_pass_${tag}` });
  const weaponInstId = createInstanceId({ deterministicSeed: `b7_weapon_${tag}` });

  return {
    version: 1,
    passportId,
    profileId,
    revision: 2,
    createdAtUtc: '2026-12-14T00:00:00.000Z',
    updatedAtUtc: '2026-12-14T00:00:00.000Z',
    identity: {
      name: overrides.displayName || `Traveler_${tag}`,
      raceId: overrides.raceId || 'human',
      subraceId: null,
      cultureId: 'morningstar',
      originId: 'recommended_homeland',
      bodyProfile: { heightScale: 1, buildId: 'balanced' },
      appearance: { hairId: `hair_${tag}`, faceId: 'face_01' },
    },
    progression: {
      level: overrides.level ?? 12,
      experience: overrides.experience ?? 6400,
      classLevels: { fighter: overrides.level ?? 12 },
      learnedSkillIds: ['second_wind'],
      crystalSlots: [],
      professionProgress: [],
      recipeIds: [],
      blueprintIds: [],
    },
    possessions: {
      inventory: [
        {
          instanceId: weaponInstId,
          definitionId: overrides.weaponDefId || 'veinsilver_rapier',
          quantity: 1,
          durability: 100,
          maxDurability: 100,
          binding: 'unbound',
          lifecycleState: 'OWNED',
          originTrustDomain: 'personal',
        },
      ],
      equippedBySlot: {
        mainHand: weaponInstId,
        upper_outfit: overrides.coatId || `garment_coat_${tag}`,
      },
      wardrobe: {
        unlockedGarmentIds: [overrides.coatId || `garment_coat_${tag}`],
        unlockedDyeIds: ['dye_harbor_indigo'],
        unlockedAppearanceIds: [],
        dyeChannelsBySlot: {
          upper_outfit: { primary: overrides.primaryDye || '#2c4a70', secondary: '#d8b46a' },
        },
      },
      companions: [],
      mounts: overrides.mountId ? [{ mountId: overrides.mountId }] : [],
      titleIds: overrides.titleId ? [overrides.titleId] : [],
      activeTitleId: overrides.titleId || null,
      packedBlueprints: [],
    },
    claimBox: [{ claimEntryId: `private_claim_${tag}`, status: 'pending' }],
    ownedPlotRefs: [],
    provenanceRefs: [],
    hiddenFortune: {
      pityAccumulator: 0.7712,
      rareStreakDampener: 0.3125,
      omenSeedSalt: `SECRET_FORTUNE_SALT_${tag}_NEVER_LEAK`,
    },
    trustDomain: 'personal',
    travelState: 'at_home',
    activeTravelId: null,
    homeWorldId: createWorldId({ deterministicSeed: `b7_home_world_${tag}` }),
    lastCommittedReceiptSeq: 0,
  };
}

function waitForCondition(predicate, timeoutMs = 4500, pollMs = 20) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      try {
        if (predicate()) {
          resolve(true);
          return;
        }
      } catch (err) {
        reject(err);
        return;
      }
      if (Date.now() - start >= timeoutMs) {
        reject(new Error(`Timed out after ${timeoutMs}ms waiting for condition`));
        return;
      }
      setTimeout(check, pollMs);
    };
    check();
  });
}

test('T(W8-B7-03)-1: 4 total strangers entering L0 hub_grand_freeport auto-join public shard and replicate positions, wardrobe, titles, mounts & scrubbed exhibit interactions', async () => {
  assert.equal(CANONICAL_SHARED_HUB_SHARD_KEYS.length, 5);
  assert.deepEqual(CANONICAL_SHARED_HUB_SHARD_KEYS, [
    'shared_hub:hub_grand_freeport',
    'shared_hub:capital_morningstar_dawncrest',
    'shared_hub:capital_emeraldbough_whitebirch',
    'shared_hub:capital_copperanvil_ironvein',
    'shared_hub:capital_ironthorn_frostgate',
  ]);
  for (const hubId of SHARED_PUBLIC_HUB_IDS) {
    assert.equal(resolveSharedHubShardKey(hubId), `shared_hub:${hubId}`);
  }
  assert.equal(resolveSharedHubShardKey({ topologyLayer: 'L2_procedural_outer' }), null);

  const relay = await startLocalRelayServer({ port: 0, roomSecret: 'w8_b7_03_public_hub' });

  const strangerSpecs = [
    {
      tag: 'stranger_1',
      displayName: '阿斯特拉旅人',
      titleId: 'title_harbor_navigator',
      titleZh: '灰帆领航者',
      mountId: 'mount_coast_stag',
      primaryDye: '#2b4d7e',
      pos: { x: -12, y: 5.5, z: 18 },
      yaw: 0.45,
    },
    {
      tag: 'stranger_2',
      displayName: '晨星游侠',
      titleId: 'title_dawn_warden',
      titleZh: '晨辉巡林客',
      mountId: 'mount_sunmane_steed',
      primaryDye: '#8c3b2b',
      pos: { x: 8, y: 5.5, z: 14 },
      yaw: -1.1,
    },
    {
      tag: 'stranger_3',
      displayName: '白桦药师',
      titleId: 'title_sylvan_herbalist',
      titleZh: '银镜草木师',
      mountId: null,
      primaryDye: '#2f6f4e',
      pos: { x: 22, y: 5.5, z: -6 },
      yaw: 1.57,
    },
    {
      tag: 'stranger_4',
      displayName: '赤砧匠人',
      titleId: 'title_anvil_forger',
      titleZh: '百炼铸甲师',
      mountId: 'mount_stone_ram',
      primaryDye: '#5e4b3c',
      pos: { x: -24, y: 0, z: 54 },
      yaw: 2.35,
    },
  ];

  const scenes = strangerSpecs.map(() => new THREE.Group());
  const passports = strangerSpecs.map((s) =>
    makeTravelerPassport(s.tag, {
      displayName: s.displayName,
      titleId: s.titleId,
      mountId: s.mountId,
      primaryDye: s.primaryDye,
    })
  );
  const runtimes = strangerSpecs.map((s, idx) => {
    const peerId = createPeerId({ deterministicSeed: `b7_hub_peer_${s.tag}` });
    const actorId = createActorId({ deterministicSeed: `b7_hub_actor_${s.tag}` });
    const rt = createMultiplayerRuntime({
      localPeerId: peerId,
      localActorId: actorId,
      roomSecret: 'w8_b7_03_public_hub',
      passport: passports[idx],
      displayName: s.displayName,
      sceneRoot: scenes[idx],
      initialPosition: s.pos,
      initialYaw: s.yaw,
      activeTitleId: s.titleId,
      activeTitleZh: s.titleZh,
      activeMountId: s.mountId,
    });
    rt.replicator3D.bind({ id: `hub_scene_${idx}`, sceneRoot: scenes[idx] });
    return rt;
  });

  const inboundWireByPeer = [[], [], [], []];
  const observedExhibitsByPeer = [[], [], [], []];
  runtimes.forEach((rt, idx) => {
    rt.transport.onMessage((pkt) => inboundWireByPeer[idx].push(pkt));
    rt.hubPresenceChannel.onExhibitInteraction((ev) => observedExhibitsByPeer[idx].push(ev));
  });

  try {
    for (const rt of runtimes) {
      await rt.connect(relay.endpointUrl);
    }

    // All 4 total strangers enter L0 hub_grand_freeport with ZERO invites and ZERO shared room join
    for (let i = 0; i < 4; i += 1) {
      const joinOut = runtimes[i].hubPresenceChannel.enterZone({
        hubId: 'hub_grand_freeport',
        topologyLayer: 'L0_fixed_core',
        worldPos: strangerSpecs[i].pos,
        networkOnline: true,
      });
      assert.equal(joinOut.joinedPublicShard, true);
      assert.equal(joinOut.autoJoinPublicShard, true);
      assert.equal(joinOut.requiresExplicitInvite, false);
      assert.equal(joinOut.publicShardKey, 'shared_hub:hub_grand_freeport');
      assert.equal(joinOut.offlineFallbackMode, 'none');
    }

    // Wait until all 4 strangers mutually see 3 remote strangers (4 total including self)
    await waitForCondition(() =>
      runtimes.every(
        (rt) => rt.hubPresenceChannel.getVisibleHubPeers({ includeSelf: false }).length === 3
      )
    );

    // Verify full presence payload + 3D replicator tracks across every stranger pair
    for (let viewerIdx = 0; viewerIdx < 4; viewerIdx += 1) {
      const visibleAll = runtimes[viewerIdx].hubPresenceChannel.getVisibleHubPeers({
        includeSelf: true,
      });
      assert.equal(visibleAll.length, 4);
      assert.equal(
        runtimes[viewerIdx].replicator3D.getRemotePeerCount(),
        3,
        `Stranger ${viewerIdx} replicator3D must render 3 stepped micro-voxel stranger rigs`
      );
      assert.equal(
        scenes[viewerIdx].children.length,
        3,
        `Stranger ${viewerIdx} Three.js sceneRoot must contain 3 remote avatar groups`
      );

      for (let targetIdx = 0; targetIdx < 4; targetIdx += 1) {
        const expected = strangerSpecs[targetIdx];
        const found = visibleAll.find((p) => p.passportId === passports[targetIdx].passportId);
        assert.ok(found, `Viewer ${viewerIdx} must see stranger ${targetIdx}`);
        assert.equal(found.displayName, expected.displayName);
        assert.deepEqual(found.position, expected.pos);
        assert.equal(found.yaw, expected.yaw);
        assert.equal(found.activeTitleId, expected.titleId);
        assert.equal(found.activeTitleZh, expected.titleZh);
        assert.equal(found.activeMountId, expected.mountId);
        assert.equal(
          found.wardrobeAppearance.dyeChannelsBySlot.upper_outfit.primary,
          expected.primaryDye
        );
      }
    }

    // Stranger #1 moves, changes title & mount, and inspects an exhibit in Hall of Provenance
    runtimes[0].hubPresenceChannel.updateLocalPresence({
      position: { x: 68, y: 5.5, z: -18 },
      yaw: 1.5708,
      activeTitleId: 'title_provenance_patron',
      activeTitleZh: '铭刻鉴赏家',
      activeMountId: 'mount_harbor_griffon',
    });

    const exhibitOut = runtimes[0].hubPresenceChannel.interactWithHubExhibit({
      passportId: passports[0].passportId,
      hubId: 'hub_grand_freeport',
      exhibitSocketId: 'fp_exh_weapon_01',
      provenanceSummary: {
        itemNameZh: '潮汐青纹银细剑',
        crafterDisplayName: '赤砧匠人',
        originRealmLabelZh: '灰帆大自由港',
        worldSeed: 'RAW_WORLD_SEED_SECRET_DO_NOT_LEAK_888',
        rawSeed: 'RAW_SEED_999',
        hiddenFortune: {
          pityAccumulator: 0.99,
          omenSeedSalt: 'FORBIDDEN_FORTUNE_LEAK',
        },
      },
    });
    assert.equal('worldSeed' in exhibitOut.provenanceSummary, false);
    assert.equal('rawSeed' in exhibitOut.provenanceSummary, false);
    assert.equal('hiddenFortune' in exhibitOut.provenanceSummary, false);

    await waitForCondition(() =>
      [1, 2, 3].every((idx) => {
        const p0 = runtimes[idx].hubPresenceChannel
          .getVisibleHubPeers()
          .find((p) => p.passportId === passports[0].passportId);
        return (
          p0 &&
          p0.position.x === 68 &&
          p0.activeTitleId === 'title_provenance_patron' &&
          p0.activeMountId === 'mount_harbor_griffon' &&
          p0.exhibitInteractionState?.exhibitSocketId === 'fp_exh_weapon_01' &&
          observedExhibitsByPeer[idx].length >= 1
        );
      })
    );

    // Verify zero leakage of raw seeds or hiddenFortune across ALL raw wire packets
    for (let idx = 0; idx < 4; idx += 1) {
      const wireDump = JSON.stringify(inboundWireByPeer[idx]);
      assert.equal(wireDump.includes('RAW_WORLD_SEED_SECRET_DO_NOT_LEAK_888'), false);
      assert.equal(wireDump.includes('RAW_SEED_999'), false);
      assert.equal(wireDump.includes('FORBIDDEN_FORTUNE_LEAK'), false);
      assert.equal(wireDump.includes('SECRET_FORTUNE_SALT_'), false);
    }

    // Stranger #4 travels to a different L0 Royal Capital (`capital_morningstar_dawncrest`) -> isolated shard
    const dawncrestJoin = runtimes[3].hubPresenceChannel.enterZone({
      hubId: 'capital_morningstar_dawncrest',
      topologyLayer: 'L0_fixed_core',
      worldPos: { x: 0, y: 0, z: 22 },
    });
    assert.equal(dawncrestJoin.publicShardKey, 'shared_hub:capital_morningstar_dawncrest');

    await waitForCondition(() =>
      [0, 1, 2].every(
        (idx) => runtimes[idx].hubPresenceChannel.getVisibleHubPeers({ includeSelf: false }).length === 2
      )
    );
    assert.equal(
      runtimes[3].hubPresenceChannel.getVisibleHubPeers({ includeSelf: false }).length,
      0,
      'Stranger #4 in Dawncrest shard must not see Freeport shard players'
    );
  } finally {
    await Promise.all(runtimes.map((rt) => rt.dispose()));
    await relay.close();
  }
});

test('T(W8-B7-03)-2, 3 & 4: Private L1/L2 outer-world stranger block, L0 invite/friend_pass admission, authorized sync & immediate mid-session revocation eviction to Freeport', async () => {
  const relay = await startLocalRelayServer({ port: 0, roomSecret: 'w8_b7_03_dual_realm' });

  const ownerPassport = makeTravelerPassport('owner_1', { displayName: '领主艾琳', level: 16 });
  const peer2Passport = makeTravelerPassport('party_2', { displayName: '队友雷恩', level: 15 });
  const peer3Passport = makeTravelerPassport('friend_3', { displayName: '挚友薇拉', level: 14 });
  const stranger4Passport = makeTravelerPassport('stranger_4', { displayName: '路人凯恩', level: 13 });
  const passports = [ownerPassport, peer2Passport, peer3Passport, stranger4Passport];

  const ownerWorldId = ownerPassport.homeWorldId;
  const roomId = createRoomId({ deterministicSeed: 'b7_owner_world_room_01' });
  const worldDescriptor = createDefaultWorldDescriptor({
    worldId: ownerWorldId,
    worldName: '艾琳的私人疆域',
    worldSeed: 'owner_private_seed_7042',
    ownerPassportId: ownerPassport.passportId,
  });

  // Unit-level WorldJoinHandshake verification:
  // 1) L0 shared_hub_public admits uninvited Stranger #4
  const hubHandshakeOut = evaluateWorldJoinHandshake({
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_stranger_freeport_ok',
      roomId,
      peerId: createPeerId({ deterministicSeed: 'unit_stranger_peer' }),
      worldDescriptor,
      worldRevision: 1,
      admissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'single_or_friends' },
      passportManifest: buildPassportJoinManifest(stranger4Passport),
      clientCapabilities: [],
      targetZone: { hubId: 'hub_grand_freeport', topologyLayer: 'L0_fixed_core' },
    },
    hostWorldDescriptor: worldDescriptor,
    ownerPassportId: ownerPassport.passportId,
    accessGrants: [],
    partyMemberPassportIds: [ownerPassport.passportId],
  });
  assert.equal(hubHandshakeOut.decision.accepted, true);
  assert.equal(hubHandshakeOut.decision.realmScope, REALM_SCOPES.SHARED_HUB_PUBLIC);
  assert.equal(hubHandshakeOut.decision.allowStrangerPresence, true);
  assert.equal(hubHandshakeOut.decision.mandatoryOnlineVisibility, true);

  // 2) L1/L2 private_outer_world strictly rejects uninvited Stranger #4 with PRIVATE_OUTER_WORLD_INVITE_REQUIRED
  const outerStrangerHandshakeOut = evaluateWorldJoinHandshake({
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_stranger_outer_denied',
      roomId,
      peerId: createPeerId({ deterministicSeed: 'unit_stranger_peer_2' }),
      worldDescriptor,
      worldRevision: 1,
      admissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'single_or_friends' },
      passportManifest: buildPassportJoinManifest(stranger4Passport),
      clientCapabilities: [],
      targetZone: { regionId: 'l2_cinder_wilds', topologyLayer: 'L2_procedural_outer' },
    },
    hostWorldDescriptor: worldDescriptor,
    ownerPassportId: ownerPassport.passportId,
    accessGrants: [],
    partyMemberPassportIds: [ownerPassport.passportId],
  });
  assert.equal(outerStrangerHandshakeOut.decision.accepted, false);
  assert.equal(outerStrangerHandshakeOut.decision.code, PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE);

  // Live 4-runtime end-to-end Dual-Realm test over WebSocket relay
  const peerIds = [
    createPeerId({ deterministicSeed: 'b7_live_owner_1' }),
    createPeerId({ deterministicSeed: 'b7_live_peer_2' }),
    createPeerId({ deterministicSeed: 'b7_live_peer_3' }),
    createPeerId({ deterministicSeed: 'b7_live_stranger_4' }),
  ];
  const actorIds = [
    createActorId({ deterministicSeed: 'b7_live_actor_1' }),
    createActorId({ deterministicSeed: 'b7_live_actor_2' }),
    createActorId({ deterministicSeed: 'b7_live_actor_3' }),
    createActorId({ deterministicSeed: 'b7_live_actor_4' }),
  ];
  const scenes = peerIds.map(() => new THREE.Group());

  const runtimes = peerIds.map((peerId, idx) => {
    const rt = createMultiplayerRuntime({
      localPeerId: peerId,
      localActorId: actorIds[idx],
      roomSecret: 'w8_b7_03_dual_realm',
      worldDescriptor,
      ownerPassportId: ownerPassport.passportId,
      enforceDualRealm: true,
      passport: passports[idx],
      sceneRoot: scenes[idx],
    });
    rt.replicator3D.bind({ id: `dual_realm_scene_${idx}`, sceneRoot: scenes[idx] });
    return rt;
  });

  const syncFramesByPeer = [[], [], [], []];
  runtimes.forEach((rt, idx) => {
    rt.session.onSyncFrame((frame) => {
      syncFramesByPeer[idx].push(frame);
    });
  });

  try {
    for (const rt of runtimes) {
      await rt.connect(relay.endpointUrl);
    }

    // Step A: All 4 players meet in L0 `hub_grand_freeport` (both public hub presence shard + shared Freeport gate room)
    for (let i = 0; i < 4; i += 1) {
      runtimes[i].hubPresenceChannel.enterHub('hub_grand_freeport', {
        position: { x: i * 4, y: 5.5, z: 20 },
      });
    }
    await waitForCondition(() =>
      runtimes.every((rt) => rt.hubPresenceChannel.getVisibleHubPeers().length === 3)
    );

    const hostSession = runtimes[0].session;
    await hostSession.joinRoom(roomId, {
      role: 'host',
      hubId: 'hub_grand_freeport',
      regionId: 'hub_grand_freeport',
      topologyLayer: 'L0_fixed_core',
      initialPosition: { x: 0, y: 5.5, z: 20 },
    });

    // Register gate adjacency between L0 Freeport and L1/L2 private outer world to prove 0 cross-realm adjacency leak!
    const freeportRegionKey = {
      worldId: ownerWorldId,
      domainId: 0,
      floorId: 0,
      regionId: 'hub_grand_freeport',
    };
    const l1OutskirtsKey = {
      worldId: ownerWorldId,
      domainId: 1,
      floorId: 0,
      regionId: 'l1_freeport_north_outskirts',
    };
    const l2WildsKey = {
      worldId: ownerWorldId,
      domainId: 2,
      floorId: 0,
      regionId: 'l2_cinder_ridge_estate',
    };
    hostSession.regionSubscriptionManager.setRegionRealmMetadata(freeportRegionKey, {
      hubId: 'hub_grand_freeport',
      topologyLayer: 'L0_fixed_core',
    });
    hostSession.regionSubscriptionManager.setRegionRealmMetadata(l1OutskirtsKey, {
      settlementId: 'town_north_outskirts',
      topologyLayer: 'L1_constrained_urban',
    });
    hostSession.regionSubscriptionManager.setRegionRealmMetadata(l2WildsKey, {
      topologyLayer: 'L2_procedural_outer',
    });
    hostSession.regionSubscriptionManager.registerAdjacency(freeportRegionKey, l1OutskirtsKey);
    hostSession.regionSubscriptionManager.registerAdjacency(l1OutskirtsKey, l2WildsKey);

    // Peers #2, #3, and Stranger #4 join the session while still inside L0 `hub_grand_freeport` (allowed!)
    for (let idx = 1; idx < 4; idx += 1) {
      await runtimes[idx].session.joinRoom(roomId, {
        role: 'client',
        hostPeerId: peerIds[0],
        hubId: 'hub_grand_freeport',
        regionId: 'hub_grand_freeport',
        topologyLayer: 'L0_fixed_core',
        initialPosition: { x: idx * 4, y: 5.5, z: 20 },
      });
    }

    // Step B (Scenario 2): Owner transitions across the gate to L1/L2 `private_outer_world` BEFORE issuing any invites!
    for (let i = 0; i < 4; i += 1) syncFramesByPeer[i].length = 0;

    const ownerTransition = await hostSession.transitionZone({
      regionId: 'l1_freeport_north_outskirts',
      settlementId: 'town_north_outskirts',
      topologyLayer: 'L1_constrained_urban',
      domainId: 1,
      floorId: 0,
      position: { x: 220, y: 12, z: -140 },
    });
    assert.equal(ownerTransition.ok, true);
    assert.equal(ownerTransition.zonePolicy.realmScope, REALM_SCOPES.PRIVATE_OUTER_WORLD);

    // Owner left L0 Freeport shard -> remaining 3 peers in L0 Freeport no longer see Owner in L0 shard
    await waitForCondition(() =>
      [1, 2, 3].every(
        (idx) =>
          !runtimes[idx].hubPresenceChannel
            .getVisibleHubPeers()
            .some((p) => p.passportId === ownerPassport.passportId)
      )
    );

    // Stranger #3 (before friend_pass) and Stranger #4 try to follow Owner across the gate -> STRICTLY BLOCKED!
    const uninvitedPeer3GateTry = await runtimes[2].session.transitionZone({
      regionId: 'l1_freeport_north_outskirts',
      topologyLayer: 'L1_constrained_urban',
      domainId: 1,
      position: { x: 222, y: 12, z: -138 },
    });
    assert.equal(uninvitedPeer3GateTry.ok, false);
    assert.ok(uninvitedPeer3GateTry.message.includes(PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE));

    const stranger4GateTry = await runtimes[3].session.transitionZone({
      regionId: 'l1_freeport_north_outskirts',
      topologyLayer: 'L1_constrained_urban',
      domainId: 1,
      position: { x: 224, y: 12, z: -136 },
    });
    assert.equal(stranger4GateTry.ok, false);
    assert.ok(stranger4GateTry.message.includes(PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE));

    // Also test a fresh uninvited stranger connection attempting direct joinRoom into L2 private_outer_world -> REJECTED!
    const directIntruderRt = createMultiplayerRuntime({
      localPeerId: createPeerId({ deterministicSeed: 'b7_direct_intruder' }),
      localActorId: createActorId({ deterministicSeed: 'b7_direct_intruder_actor' }),
      roomSecret: 'w8_b7_03_dual_realm',
      worldDescriptor,
      passport: makeTravelerPassport('direct_intruder'),
    });
    await directIntruderRt.connect(relay.endpointUrl);
    await assert.rejects(
      () =>
        directIntruderRt.session.joinRoom(roomId, {
          role: 'client',
          hostPeerId: peerIds[0],
          regionId: 'l2_cinder_ridge_estate',
          topologyLayer: 'L2_procedural_outer',
        }),
      (err) => err.code === PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE
    );
    await directIntruderRt.dispose();

    // Owner mutates L1 private outer world -> Peers #2, #3, and #4 (still in L0 Freeport without invites) receive 0 patches & 0 Owner snapshots!
    for (let i = 0; i < 4; i += 1) syncFramesByPeer[i].length = 0;
    hostSession.recordRegionOperation(l1OutskirtsKey, {
      kind: 'plot.object.placed',
      entityId: 'owner_private_watchtower_01',
      actorId: actorIds[0],
      payload: { blueprintId: 'bp_stone_watchtower' },
    });
    const soloOuterSeq = hostSession.lastFrameSeq;

    await waitForCondition(() =>
      [1, 2, 3].every((idx) => syncFramesByPeer[idx].some((f) => f.frameSeq >= soloOuterSeq))
    );

    for (const strangerIdx of [1, 2, 3]) {
      const patches = syncFramesByPeer[strangerIdx].flatMap((f) => f.regionPatches || []);
      assert.equal(
        patches.length,
        0,
        `Uninvited L0 peer ${strangerIdx} must receive 0 private outer-world RegionDeltaPatches despite L0<->L1 adjacency`
      );
      const latestFrame = syncFramesByPeer[strangerIdx][syncFramesByPeer[strangerIdx].length - 1];
      assert.equal(
        latestFrame.peers.some((p) => p.peerId === peerIds[0]),
        false,
        `Uninvited L0 peer ${strangerIdx} must see 0 entity snapshots of Owner in private_outer_world`
      );
      assert.equal(latestFrame.omitsFullDomainBundle, true);
      assert.equal('domainBundle' in latestFrame, false);
    }

    // Step C (Scenario 3): In L0 Freeport social channel, Owner sends `party_invite` to Peer #2 (accepted)
    // and issues `friend_pass` to Peer #3 (plus verify `issueEstateGuestPass` API).
    const inviteOut = runtimes[0].hubPresenceChannel.sendPartyInvite({
      fromPassportId: ownerPassport.passportId,
      toPassportId: peer2Passport.passportId,
      worldId: ownerWorldId,
      expiresAtMs: Date.now() + 300_000,
    });
    assert.equal(inviteOut.grant.grantKind, 'party_invite');

    await waitForCondition(
      () => runtimes[1].hubPresenceChannel.getPartyInvite(inviteOut.inviteId) !== null
    );
    const acceptOut = runtimes[1].hubPresenceChannel.acceptPartyInvite({
      inviteId: inviteOut.inviteId,
      guestPassportId: peer2Passport.passportId,
    });
    assert.equal(acceptOut.ok, true);
    assert.equal(acceptOut.partyMemberPassportIds.includes(peer2Passport.passportId), true);

    await waitForCondition(() =>
      hostSession.getPartyMemberPassportIds().includes(peer2Passport.passportId)
    );

    const friendPassGrant = runtimes[0].hubPresenceChannel.issueFriendPass({
      ownerPassportId: ownerPassport.passportId,
      guestPassportId: peer3Passport.passportId,
      worldId: ownerWorldId,
      expiresAtMs: Date.now() + 300_000,
    });
    assert.equal(friendPassGrant.grantKind, 'friend_pass');
    assert.equal(friendPassGrant.revoked, false);

    // Verify estate_guest_pass issuance helper as well (scoped to a different world so Stranger #4 stays unauthorized here)
    const otherWorldId = createWorldId({ deterministicSeed: 'unrelated_estate_world' });
    const otherWorldEstatePass = runtimes[0].hubPresenceChannel.issueEstateGuestPass({
      ownerPassportId: ownerPassport.passportId,
      guestPassportId: stranger4Passport.passportId,
      worldId: otherWorldId,
      expiresAtMs: Date.now() + 60_000,
    });
    assert.equal(otherWorldEstatePass.grantKind, 'estate_guest_pass');

    // Now Owner, Peer #2 (party_invite / active_party), and Peer #3 (friend_pass) all enter L2 `l2_cinder_ridge_estate`!
    const ownerL2 = await hostSession.transitionZone({
      regionId: 'l2_cinder_ridge_estate',
      topologyLayer: 'L2_procedural_outer',
      domainId: 2,
      floorId: 0,
      position: { x: 510, y: 24, z: -310 },
    });
    assert.equal(ownerL2.ok, true);

    const peer2L2 = await runtimes[1].session.transitionZone({
      regionId: 'l2_cinder_ridge_estate',
      topologyLayer: 'L2_procedural_outer',
      domainId: 2,
      floorId: 0,
      position: { x: 514, y: 24, z: -308 },
    });
    assert.equal(peer2L2.ok, true);
    assert.equal(peer2L2.data.realmScope, REALM_SCOPES.PRIVATE_OUTER_WORLD);

    const peer3L2 = await runtimes[2].session.transitionZone({
      regionId: 'l2_cinder_ridge_estate',
      topologyLayer: 'L2_procedural_outer',
      domainId: 2,
      floorId: 0,
      position: { x: 518, y: 24, z: -306 },
    });
    assert.equal(peer3L2.ok, true);
    assert.equal(peer3L2.data.realmScope, REALM_SCOPES.PRIVATE_OUTER_WORLD);

    // Stranger #4 (only holding a pass for `otherWorldId`, NOT `ownerWorldId`) is STILL strictly denied!
    const stranger4L2Denied = await runtimes[3].session.transitionZone({
      regionId: 'l2_cinder_ridge_estate',
      topologyLayer: 'L2_procedural_outer',
      domainId: 2,
      floorId: 0,
      position: { x: 520, y: 24, z: -304 },
    });
    assert.equal(stranger4L2Denied.ok, false);
    assert.ok(stranger4L2Denied.message.includes(PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE));

    // Stranger #4 attempting direct region mutation or party_watch on L2 is strictly blocked!
    const stranger4OpDenied = await runtimes[3].submitCommand('world/region_op', {
      regionKey: l2WildsKey,
      kind: 'crop.harvested',
      entityId: 'illegal_harvest_attempt',
    });
    assert.equal(stranger4OpDenied.ok, false);
    assert.equal(
      hostSession.regionSubscriptionManager.watchPartyRegion(peerIds[3], l2WildsKey),
      null
    );

    // Verify Owner, Peer #2, and Peer #3 mutually sync movement & L2 region deltas while Stranger #4 sees 0!
    for (let i = 0; i < 4; i += 1) syncFramesByPeer[i].length = 0;

    const p2Move = await runtimes[1].submitCommand('player/move', {
      position: { x: 522, y: 24, z: -300 },
    });
    assert.equal(p2Move.ok, true);

    const p3RegionOp = await runtimes[2].submitCommand('world/region_op', {
      regionKey: l2WildsKey,
      kind: 'crop.harvested',
      entityId: 'estate_sunwheat_plot_01',
      payload: { cropId: 'sunwheat', yieldCount: 8 },
    });
    assert.equal(p3RegionOp.ok, true);
    const l2SyncSeq = hostSession.lastFrameSeq;

    await waitForCondition(() =>
      [1, 2, 3].every((idx) => syncFramesByPeer[idx].some((f) => f.frameSeq >= l2SyncSeq))
    );

    // Peers #2 and #3 see Owner, Peer #2, and Peer #3 (3 peers) + receive L2 patch!
    for (const authIdx of [1, 2]) {
      const patches = syncFramesByPeer[authIdx].flatMap((f) => f.regionPatches || []);
      assert.equal(
        patches.some((p) => p.regionId === 'l2_cinder_ridge_estate'),
        true,
        `Authorized outer-world peer ${authIdx} must receive L2 region patches`
      );
      const latest = syncFramesByPeer[authIdx][syncFramesByPeer[authIdx].length - 1];
      const visiblePeerIds = latest.peers.map((p) => p.peerId).sort();
      assert.deepEqual(
        visiblePeerIds,
        [peerIds[0], peerIds[1], peerIds[2]].sort(),
        `Authorized outer-world peer ${authIdx} must see Owner + Peer #2 + Peer #3 (and NOT L0 Stranger #4)`
      );
    }

    // Stranger #4 in L0 Freeport sees ONLY itself in session frame and 0 L2 patches!
    const stranger4Patches = syncFramesByPeer[3].flatMap((f) => f.regionPatches || []);
    assert.equal(stranger4Patches.length, 0, 'Stranger #4 must receive 0 L2 outer-world patches');
    const stranger4Latest = syncFramesByPeer[3][syncFramesByPeer[3].length - 1];
    assert.deepEqual(
      stranger4Latest.peers.map((p) => p.peerId),
      [peerIds[3]],
      'Stranger #4 must see 0 outer-world peer snapshots'
    );

    // Step D (Scenario 4): Owner revokes Peer #3's `friend_pass` mid-session!
    // Peer #3 must be immediately evicted back to L0 `hub_grand_freeport` with an intact idempotent TravelReceipt,
    // stripped of all private_outer_world subscriptions, and receive 0 subsequent outer-world deltas!
    const earnedRelicInstanceId = createInstanceId({ deterministicSeed: 'b7_peer3_earned_relic_01' });
    const revokeResult = hostSession.revokeOuterWorldAccess({
      grantId: friendPassGrant.grantId,
      guestPassportId: peer3Passport.passportId,
      worldId: ownerWorldId,
      nearestHubId: 'hub_grand_freeport',
      receiptSpec: {
        transactionId: 'tx_peer3_coop_harvest_share_01',
        grantedItems: [
          {
            instanceId: earnedRelicInstanceId,
            definitionId: 'cinder_ridge_amber_charm',
            quantity: 1,
            binding: 'unbound',
            lifecycleState: 'OWNED',
            originTrustDomain: 'personal',
          },
        ],
        progressionDelta: { experienceDelta: 320 },
      },
    });

    assert.equal(revokeResult.ok, true);
    assert.equal(revokeResult.evicted, true);
    assert.equal(revokeResult.evictedToHubId, 'hub_grand_freeport');
    assert.ok(revokeResult.strippedSubscriptionCount >= 1);
    assert.ok(revokeResult.travelReceipt);
    assert.equal(
      hostSession
        .getAccessGrants()
        .find((g) => g.grantId === friendPassGrant.grantId)?.revoked,
      true
    );

    // Verify Host immediately stripped Peer #3's L1/L2 subscriptions
    const peer3HostSubs = hostSession.regionSubscriptionManager.getPeerSubscriptions(peerIds[2]);
    assert.equal(
      peer3HostSubs.some((s) => s.regionKey.regionId === 'l2_cinder_ridge_estate'),
      false,
      'Host must immediately strip all private_outer_world subscriptions for evicted Peer #3'
    );
    assert.equal(
      peer3HostSubs.some((s) => s.regionKey.regionId === 'hub_grand_freeport'),
      true,
      'Evicted Peer #3 must be reassigned to L0 hub_grand_freeport on Host'
    );

    // Wait for Peer #3 client to process eviction notice + TravelReceipt
    await waitForCondition(
      () =>
        runtimes[2].session.lastEvictionNotice !== null &&
        peer3Passport.lastCommittedReceiptSeq >= 1
    );

    const evictionNotice = runtimes[2].session.lastEvictionNotice;
    assert.equal(evictionNotice.evictedToHubId, 'hub_grand_freeport');
    assert.equal(evictionNotice.publicShardKey, 'shared_hub:hub_grand_freeport');
    assert.equal(runtimes[2].session.activeZonePolicy.realmScope, REALM_SCOPES.SHARED_HUB_PUBLIC);
    assert.equal(runtimes[2].hubPresenceChannel.activeShardKey, 'shared_hub:hub_grand_freeport');

    // Verify TravelReceipt integrity & 5x duplicate replay idempotency on Peer #3's CharacterPassport
    assert.equal(
      peer3Passport.possessions.inventory.filter((it) => it.instanceId === earnedRelicInstanceId).length,
      1
    );
    assert.equal(peer3Passport.progression.experience, 6720);
    for (let r = 0; r < 5; r += 1) {
      const replay = applyTravelReceiptToPassportIdempotent(
        peer3Passport,
        revokeResult.travelReceipt
      );
      assert.equal(replay.applied, false);
      assert.equal(replay.idempotentSkip, true);
    }
    assert.equal(
      peer3Passport.possessions.inventory.filter((it) => it.instanceId === earnedRelicInstanceId).length,
      1,
      'Idempotent TravelReceipt must never duplicate earned item across replays'
    );

    // Verify next tick and subsequent outer-world mutations deliver 0 outer-world deltas & 0 outer-world peers to evicted Peer #3!
    for (let i = 0; i < 4; i += 1) syncFramesByPeer[i].length = 0;

    hostSession.recordRegionOperation(l2WildsKey, {
      kind: 'boss.defeated',
      entityId: 'boss_post_eviction_ridge_drake',
      actorId: actorIds[0],
      payload: { trophyTier: 3 },
    });
    const postEvictSeq = hostSession.lastFrameSeq;

    await waitForCondition(() =>
      [1, 2, 3].every((idx) => syncFramesByPeer[idx].some((f) => f.frameSeq >= postEvictSeq))
    );

    const peer2PostPatches = syncFramesByPeer[1].flatMap((f) => f.regionPatches || []);
    const peer3PostPatches = syncFramesByPeer[2].flatMap((f) => f.regionPatches || []);
    assert.equal(
      peer2PostPatches.some((p) => p.regionId === 'l2_cinder_ridge_estate'),
      true,
      'Remaining authorized party Peer #2 must continue receiving L2 outer-world deltas'
    );
    assert.equal(
      peer3PostPatches.length,
      0,
      'Evicted Peer #3 must receive 0 subsequent outer-world RegionDeltaPatches'
    );

    const peer3PostFrame = syncFramesByPeer[2][syncFramesByPeer[2].length - 1];
    assert.equal(
      peer3PostFrame.peers.some((p) => p.peerId === peerIds[0] || p.peerId === peerIds[1]),
      false,
      'Evicted Peer #3 must receive 0 outer-world peer entity snapshots on subsequent ticks'
    );

    // Evicted Peer #3 cannot re-enter L2 outer world after revocation
    const peer3ReentryTry = await runtimes[2].session.transitionZone({
      regionId: 'l2_cinder_ridge_estate',
      topologyLayer: 'L2_procedural_outer',
      domainId: 2,
    });
    assert.equal(peer3ReentryTry.ok, false);
    assert.ok(peer3ReentryTry.message.includes(PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE));
  } finally {
    await Promise.all(runtimes.map((rt) => rt.dispose()));
    await relay.close();
  }
});

test('T(W8-B7-03)-5: Offline / disconnect fallback (local_solo_degraded), seamless reconnect presence re-announcement, P0-2 service ownership & static hygiene', async () => {
  // 1. Pure offline boot (`networkOnline: false`) with zero transport connected -> zero throws, zero hangs
  const soloPassport = makeTravelerPassport('offline_solo', { displayName: '离线旅者' });
  const soloScene = new THREE.Group();
  const offlineRt = createMultiplayerRuntime({
    localPeerId: createPeerId({ deterministicSeed: 'b7_offline_solo_peer' }),
    localActorId: createActorId({ deterministicSeed: 'b7_offline_solo_actor' }),
    roomSecret: 'w8_b7_03_offline_recover',
    passport: soloPassport,
    networkOnline: false,
    sceneRoot: soloScene,
  });
  offlineRt.replicator3D.bind({ id: 'offline_solo_scene', sceneRoot: soloScene });

  const offlineEnter = offlineRt.hubPresenceChannel.enterZone({
    hubId: 'hub_grand_freeport',
    topologyLayer: 'L0_fixed_core',
    worldPos: { x: -10, y: 5.5, z: 12 },
    networkOnline: false,
  });
  assert.equal(offlineEnter.joinedPublicShard, true);
  assert.equal(offlineEnter.zonePolicy.realmScope, REALM_SCOPES.SHARED_HUB_PUBLIC);
  assert.equal(offlineEnter.offlineFallbackMode, 'local_solo_degraded');
  assert.equal(offlineRt.getMetrics().offlineFallbackMode, 'local_solo_degraded');

  // Local movement & exhibit inspection work smoothly in local_solo_degraded
  const movedLocal = offlineRt.hubPresenceChannel.updateLocalPresence({
    position: { x: 14, y: 5.5, z: -4 },
    yaw: 0.9,
  });
  assert.deepEqual(movedLocal.position, { x: 14, y: 5.5, z: -4 });
  assert.equal(offlineRt.hubPresenceChannel.getVisibleHubPeers({ includeSelf: false }).length, 0);
  assert.equal(offlineRt.hubPresenceChannel.getVisibleHubPeers({ includeSelf: true }).length, 1);

  // 2. Live disconnect -> local_solo_degraded -> reconnect automatic presence recovery + P0-2 external service ownership
  const relay = await startLocalRelayServer({ port: 0, roomSecret: 'w8_b7_03_offline_recover' });
  const extDisposeCounts = { clock: 0, economy: 0, inventory: 0 };
  const extClock = new WorldClock({ totalGameSeconds: 18000, baseRate: 60 });
  extClock.dispose = () => {
    extDisposeCounts.clock += 1;
  };
  const extEconomy = new EconomyLedger({ sessionId: 'ext_b7_world', clock: extClock });
  const origEcoDispose = extEconomy.dispose.bind(extEconomy);
  extEconomy.dispose = () => {
    extDisposeCounts.economy += 1;
    origEcoDispose();
  };
  const extInventory = new InventoryService({ sessionId: 'ext_b7_world' });
  const origInvDispose = extInventory.dispose.bind(extInventory);
  extInventory.dispose = () => {
    extDisposeCounts.inventory += 1;
    origInvDispose();
  };

  const peerAPassport = makeTravelerPassport('recover_a', { displayName: '重连旅人甲' });
  const peerBPassport = makeTravelerPassport('recover_b', { displayName: '守候旅人乙' });
  const peerAId = createPeerId({ deterministicSeed: 'b7_recover_peer_a' });
  const peerBId = createPeerId({ deterministicSeed: 'b7_recover_peer_b' });

  const rtA = createMultiplayerRuntime({
    localPeerId: peerAId,
    localActorId: createActorId({ deterministicSeed: 'b7_recover_actor_a' }),
    roomSecret: 'w8_b7_03_offline_recover',
    passport: peerAPassport,
    reconnectBaseDelayMs: 60,
    worldSession: {
      clock: extClock,
      economy: extEconomy,
      inventory: extInventory,
    },
  });
  const rtB = createMultiplayerRuntime({
    localPeerId: peerBId,
    localActorId: createActorId({ deterministicSeed: 'b7_recover_actor_b' }),
    roomSecret: 'w8_b7_03_offline_recover',
    passport: peerBPassport,
  });

  try {
    await rtA.connect(relay.endpointUrl);
    await rtB.connect(relay.endpointUrl);

    rtA.hubPresenceChannel.enterHub('hub_grand_freeport', {
      position: { x: 0, y: 5.5, z: 10 },
    });
    rtB.hubPresenceChannel.enterHub('hub_grand_freeport', {
      position: { x: 4, y: 5.5, z: 10 },
    });

    await waitForCondition(
      () =>
        rtA.hubPresenceChannel.getVisibleHubPeers().length === 1 &&
        rtB.hubPresenceChannel.getVisibleHubPeers().length === 1
    );

    // Simulate weak-network timeout / socket severance on Peer A
    relay.forceDisconnectPeer(peerAId, true);
    await waitForCondition(
      () => rtA.hubPresenceChannel.offlineFallbackMode === 'local_solo_degraded'
    );
    assert.equal(rtA.hubPresenceChannel.getVisibleHubPeers({ includeSelf: false }).length, 0);

    // Peer A moves freely inside L0 Freeport while offline degraded
    rtA.hubPresenceChannel.updateLocalPresence({
      position: { x: -42, y: 11.5, z: -58 },
      yaw: -0.75,
      activeTitleId: 'title_storm_survivor',
      activeTitleZh: '逆风归航者',
    });

    // Restore Peer A connectivity -> Peer A automatically recovers from local_solo_degraded & re-announces updated pose!
    relay.setBlockPeer(peerAId, false);
    await waitForCondition(
      () =>
        rtA.hubPresenceChannel.offlineFallbackMode === 'none' &&
        rtA.hubPresenceChannel.getVisibleHubPeers().length === 1 &&
        rtB.hubPresenceChannel
          .getVisibleHubPeers()
          .some(
            (p) =>
              p.passportId === peerAPassport.passportId &&
              p.position.x === -42 &&
              p.activeTitleId === 'title_storm_survivor'
          ),
      6000
    );

    // Also test Offline Rt connecting late after offline boot -> automatically joins online Freeport shard!
    offlineRt.hubPresenceChannel.setNetworkOnline(true);
    await offlineRt.connect(relay.endpointUrl);
    await waitForCondition(
      () =>
        offlineRt.hubPresenceChannel.offlineFallbackMode === 'none' &&
        offlineRt.hubPresenceChannel.getVisibleHubPeers().length === 2
    );
  } finally {
    await offlineRt.dispose();
    await rtA.dispose();
    await rtB.dispose();
    await relay.close();
  }

  assert.deepEqual(
    extDisposeCounts,
    { clock: 0, economy: 0, inventory: 0 },
    'P0-2 invariant: runtime.dispose() must NEVER dispose externally injected host WorldSession services'
  );

  // 3. Static circular import DAG + text/geometry hygiene across all src/network/*.js and W8-B7-03 test + handoff
  const networkDir = path.join(REPO_ROOT, 'src/network');
  const networkFiles = fs
    .readdirSync(networkDir)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(networkFiles.includes('SharedHubPresenceChannel.js'));
  assert.equal(SharedHubPresenceChannel.name, 'SharedHubPresenceChannel');

  const adj = new Map();
  const importRegex = /\bfrom\s+['"](\.[^'"]+)['"]/g;
  for (const file of networkFiles) {
    const src = fs.readFileSync(path.join(networkDir, file), 'utf8');
    const deps = [];
    let match;
    while ((match = importRegex.exec(src)) !== null) {
      const resolved = path.resolve(networkDir, match[1]);
      if (path.dirname(resolved) === networkDir) {
        deps.push(path.basename(resolved));
      }
    }
    adj.set(file, deps);
  }

  const visiting = new Set();
  const visited = new Set();
  const checkDag = (node, trail) => {
    if (visiting.has(node)) {
      assert.fail(`Static circular import in src/network: ${[...trail, node].join(' -> ')}`);
    }
    if (visited.has(node)) return;
    visiting.add(node);
    for (const next of adj.get(node) || []) {
      checkDag(next, [...trail, node]);
    }
    visiting.delete(node);
    visited.add(node);
  };
  for (const file of networkFiles) {
    checkDag(file, []);
  }

  const auditedRelPaths = [
    ...networkFiles.map((f) => `src/network/${f}`),
    'tests/wp/W8-B7-03/dual-realm-visibility-and-presence.test.js',
    'docs/engineering/handoffs/W8-B7-03.md',
  ];
  for (const rel of auditedRelPaths) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(src, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene failure in ${rel}: ${hygiene.errors.map((e) => e.message).join('; ')}`
    );
    if (rel.startsWith('src/')) {
      const smooth = validateNoSmoothPrimitives(src, rel);
      assert.equal(
        smooth.ok,
        true,
        `Smooth primitive failure in ${rel}: ${smooth.errors.map((e) => e.message).join('; ')}`
      );
    }
  }
});
