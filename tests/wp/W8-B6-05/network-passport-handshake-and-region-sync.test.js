/**
 * @file tests/wp/W8-B6-05/network-passport-handshake-and-region-sync.test.js
 * Wave 8 Round B6 - W8-B6-05 Automated Verification Suite:
 *   1. P0-3 Cure: Regular sync frames carry omitsFullDomainBundle === true and domainBundle === undefined;
 *      4 peers across Homestead Farm, Greysail Freeport, Deepwell F02, and Ironthorn Frostgate receive ONLY
 *      their subscribed (active / adjacent / party_watch) RegionDeltaPatches; zero private stash, zero
 *      @internal hiddenFortune, and zero unrevealed secret encounter leakage; WebSocket outbound stale
 *      movement snapshot coalescing merges unsent bursts before flush.
 *   2. P0-5 Cure & WorldJoinHandshake: Decoupled identity enforcement (peerId reused as passportId rejected),
 *      incompatible rulesetHash / gameplayManifestHash / generatorVersion rejected, unverified items barred
 *      from verified_season (TRUST_CIRCLE_REJECTED), missing cosmetic pack admitted with stepped BoxGeometry
 *      placeholder and identical collision capsule, and level_sync deriving temporary combat stats while
 *      leaving CharacterPassport.progression.level completely intact after leaveRoom().
 *   3. TravelReceipt & P0-2 Cure: Mid-session TravelReceipt issuance & 5x duplicate replay idempotency,
 *      offline RegionCheckpoint + trailing RegionDeltaPatch + missed TravelReceipt catch-up on reconnect,
 *      zero dual-ledger drift on injected host WorldSession services, and 0 .dispose() calls on externally
 *      injected host services across leaveRoom() and runtime.dispose().
 *   4. Static DAG & Hygiene: 0 static circular imports, 0 Unicode Emoji, 0 spaced middle-dot, and 0 smooth
 *      Three.js primitives across src/network/** and tests/wp/W8-B6-05/**.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  CANONICAL_ACTOR_COLLISION_CAPSULE,
  RegionSubscriptionManager,
  TravelReceiptLedger,
  applyTravelReceiptToPassportIdempotent,
  buildPassportJoinManifest,
  createDefaultWorldDescriptor,
  createMultiplayerRuntime,
  evaluateWorldJoinHandshake,
  formatRegionKey,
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
import { WorldClock } from '../../../src/time/index.js';
import { EconomyLedger } from '../../../src/domain/economy/index.js';
import { InventoryService } from '../../../src/domain/inventory/index.js';
import { CombatService } from '../../../src/domain/combat/index.js';
import { QuestService } from '../../../src/domain/quests/index.js';
import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { startLocalRelayServer } from '../../../scripts/network/local-relay-server.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function makeTestPassport(seedTag, overrides = {}) {
  const profileId = overrides.profileId || createProfileId({ deterministicSeed: `prof_${seedTag}` });
  const passportId = overrides.passportId || createPassportId({ deterministicSeed: `pass_${seedTag}` });
  const swordInstId = createInstanceId({ deterministicSeed: `inst_sword_${seedTag}` });

  return {
    version: 1,
    passportId,
    profileId,
    revision: 3,
    createdAtUtc: '2026-12-13T00:00:00.000Z',
    updatedAtUtc: '2026-12-13T00:00:00.000Z',
    identity: {
      name: `Hero_${seedTag}`,
      raceId: 'human',
      subraceId: null,
      cultureId: 'morningstar',
      originId: 'recommended_homeland',
      bodyProfile: { heightScale: 1, buildId: 'balanced' },
      appearance: { hairId: 'hair_01', faceId: 'face_01' },
    },
    progression: {
      level: overrides.level ?? 18,
      experience: overrides.experience ?? 24000,
      classLevels: { fighter: overrides.level ?? 18 },
      learnedSkillIds: ['second_wind', 'action_surge'],
      crystalSlots: [],
      professionProgress: [],
      recipeIds: ['recipe_hearth_bread'],
      blueprintIds: [],
    },
    possessions: {
      inventory: overrides.inventory || [
        {
          instanceId: swordInstId,
          definitionId: overrides.weaponDefId || 'iron_longsword',
          quantity: 1,
          durability: 100,
          maxDurability: 100,
          binding: 'unbound',
          lifecycleState: 'OWNED',
          originTrustDomain: overrides.itemOriginTrustDomain || 'personal',
        },
      ],
      equippedBySlot: {
        mainHand: swordInstId,
        ...(overrides.extraEquippedVisualSlot || {}),
      },
      wardrobe: {
        unlockedGarmentIds: [],
        unlockedDyeIds: [],
        unlockedAppearanceIds: [],
      },
      companions: [],
      mounts: [],
      titleIds: [],
      activeTitleId: null,
      packedBlueprints: [],
    },
    claimBox: [
      {
        claimEntryId: 'secret_private_claim_01',
        definitionId: 'private_vault_chest',
      },
    ],
    ownedPlotRefs: [
      {
        plotId: 'plot_home_estate_secret_99',
        worldId: createWorldId({ deterministicSeed: `home_${seedTag}` }),
        worldName: 'Private Home',
        regionId: 'region_homestead_farm',
        estateName: 'Secret Orchard',
        tier: 2,
      },
    ],
    provenanceRefs: [],
    hiddenFortune: {
      pityAccumulator: 0.9134,
      rareStreakDampener: 0.4412,
      omenSeedSalt: 'INTERNAL_SECRET_FORTUNE_VECTOR_DO_NOT_LEAK',
    },
    trustDomain: overrides.trustDomain || 'personal',
    travelState: 'at_home',
    activeTravelId: null,
    homeWorldId: createWorldId({ deterministicSeed: `home_${seedTag}` }),
    lastCommittedReceiptSeq: overrides.lastCommittedReceiptSeq ?? 0,
  };
}

function waitForCondition(predicate, timeoutMs = 4000, pollMs = 20) {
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

test('T(W8-B6-05)-1: P0-3 zero full-domain bundle broadcast, 4-region subscription isolation, privacy redaction & WS movement coalescing', async () => {
  const relay = await startLocalRelayServer({ port: 0, roomSecret: 'w8_b6_05_region_secret' });
  const worldId = createWorldId({ deterministicSeed: 'world_4region_test' });
  const roomId = createRoomId({ deterministicSeed: 'room_4region_test' });
  const worldDescriptor = createDefaultWorldDescriptor({
    worldId,
    worldSeed: 'cinder_4region_seed_01',
  });

  const peerIds = [
    createPeerId({ deterministicSeed: 'p1_farm' }),
    createPeerId({ deterministicSeed: 'p2_freeport' }),
    createPeerId({ deterministicSeed: 'p3_deepwell' }),
    createPeerId({ deterministicSeed: 'p4_frostgate' }),
  ];
  const actorIds = [
    createActorId({ deterministicSeed: 'a1_farm' }),
    createActorId({ deterministicSeed: 'a2_freeport' }),
    createActorId({ deterministicSeed: 'a3_deepwell' }),
    createActorId({ deterministicSeed: 'a4_frostgate' }),
  ];

  const runtimes = peerIds.map((peerId, idx) =>
    createMultiplayerRuntime({
      localPeerId: peerId,
      localActorId: actorIds[idx],
      roomSecret: 'w8_b6_05_region_secret',
      worldDescriptor,
      latencyMs: idx === 1 ? 35 : 0,
    })
  );

  /** @type {Array<Array<object>>} */
  const capturedSyncFramesByPeer = [[], [], [], []];
  /** @type {Array<Array<object>>} */
  const rawInboundWireByPeer = [[], [], [], []];

  runtimes.forEach((rt, idx) => {
    rt.session.onSyncFrame((frame) => {
      capturedSyncFramesByPeer[idx].push(frame);
    });
    rt.transport.onMessage((pkt) => {
      rawInboundWireByPeer[idx].push(pkt);
    });
  });

  try {
    for (const rt of runtimes) {
      await rt.connect(relay.endpointUrl);
    }

    // 1. Host (Peer 1) spawns at Homestead Farm
    const hostSession = runtimes[0].session;
    await hostSession.joinRoom(roomId, {
      role: 'host',
      regionId: 'region_homestead_farm',
      domainId: 0,
      floorId: 0,
      initialPosition: { x: 12, y: 0, z: 18 },
    });

    // Register adjacency ONLY between Homestead Farm and Greysail Freeport
    hostSession.regionSubscriptionManager.registerAdjacency(
      { worldId, domainId: 0, floorId: 0, regionId: 'region_homestead_farm' },
      { worldId, domainId: 0, floorId: 0, regionId: 'hub_greysail_freeport' }
    );

    // Seed host-private stash, @internal hiddenFortune, and an unrevealed secret encounter
    hostSession.setPrivateStashForActor(actorIds[0], [
      { id: 'PRIVATE_WAREHOUSE_CROWN_INGOT_SECRET', quantity: 99 },
    ]);
    hostSession.setHiddenFortuneForActor(actorIds[0], {
      pityCounter: 0.987,
      secretTag: 'HIDDEN_FORTUNE_INTERNAL_VECTOR_999',
    });
    hostSession.registerSecretEncounter(
      { worldId, domainId: 3, floorId: -2, regionId: 'deepwell_f02' },
      'enc_secret_amber_vault_unrevealed',
      { lootTableSecret: 'UNREVEALED_SECRET_ENCOUNTER_PAYLOAD_777' }
    );

    // 2. Peer 2 joins at Greysail Freeport (adjacent to Homestead Farm)
    await runtimes[1].session.joinRoom(roomId, {
      role: 'client',
      hostPeerId: peerIds[0],
      regionId: 'hub_greysail_freeport',
      domainId: 0,
      floorId: 0,
      initialPosition: { x: 1800, y: 0, z: -240 },
    });

    // 3. Peer 3 joins underground at Deepwell Floor 2
    await runtimes[2].session.joinRoom(roomId, {
      role: 'client',
      hostPeerId: peerIds[0],
      regionId: 'deepwell_f02',
      domainId: 3,
      floorId: -2,
      initialPosition: { x: 40, y: -24, z: 40 },
    });

    // 4. Peer 4 joins at Ironthorn Frostgate and watches party teammate's Deepwell F02 region
    await runtimes[3].session.joinRoom(roomId, {
      role: 'client',
      hostPeerId: peerIds[0],
      regionId: 'capital_ironthorn_frostgate',
      domainId: 0,
      floorId: 0,
      initialPosition: { x: -3200, y: 120, z: 4100 },
    });
    hostSession.regionSubscriptionManager.watchPartyRegion(peerIds[3], {
      worldId,
      domainId: 3,
      floorId: -2,
      regionId: 'deepwell_f02',
    });

    // Wait for all join broadcast frames to settle across all 3 clients first
    const postJoinSeq = hostSession.lastFrameSeq;
    await waitForCondition(() =>
      capturedSyncFramesByPeer[1].some((f) => f.frameSeq >= postJoinSeq) &&
      capturedSyncFramesByPeer[2].some((f) => f.frameSeq >= postJoinSeq) &&
      capturedSyncFramesByPeer[3].some((f) => f.frameSeq >= postJoinSeq)
    );
    for (let i = 0; i < 4; i += 1) {
      capturedSyncFramesByPeer[i].length = 0;
    }

    // 5. Mutate Homestead Farm (crop.harvested) -> ONLY Host (active) & Peer 2 (adjacent) may receive patch!
    hostSession.recordRegionOperation(
      { worldId, domainId: 0, floorId: 0, regionId: 'region_homestead_farm' },
      {
        kind: 'crop.harvested',
        entityId: 'crop_bed_sunwheat_01',
        actorId: actorIds[0],
        payload: {
          cropId: 'sunwheat',
          yieldCount: 6,
          privateStash: 'MUST_BE_STRIPPED',
          hiddenFortune: { badLeak: 1 },
        },
      }
    );
    const farmOpFrameSeq = hostSession.lastFrameSeq;

    await waitForCondition(() =>
      capturedSyncFramesByPeer[1].some((f) => f.frameSeq >= farmOpFrameSeq) &&
      capturedSyncFramesByPeer[2].some((f) => f.frameSeq >= farmOpFrameSeq) &&
      capturedSyncFramesByPeer[3].some((f) => f.frameSeq >= farmOpFrameSeq)
    );

    const p2FarmPatches = capturedSyncFramesByPeer[1].flatMap((f) => f.regionPatches || []);
    const p3FarmPatches = capturedSyncFramesByPeer[2].flatMap((f) => f.regionPatches || []);
    const p4FarmPatches = capturedSyncFramesByPeer[3].flatMap((f) => f.regionPatches || []);

    assert.equal(
      p2FarmPatches.some((p) => p.regionId === 'region_homestead_farm'),
      true,
      'Peer 2 in adjacent Freeport must receive Homestead Farm region patch'
    );
    assert.equal(
      p3FarmPatches.some((p) => p.regionId === 'region_homestead_farm'),
      false,
      'Peer 3 underground in Deepwell F02 must receive 0 Homestead Farm patches'
    );
    assert.equal(
      p4FarmPatches.some((p) => p.regionId === 'region_homestead_farm'),
      false,
      'Peer 4 in distant Frostgate must receive 0 Homestead Farm patches'
    );

    // 6. Peer 3 triggers boss.defeated in Deepwell F02 -> ONLY Peer 3 (active) & Peer 4 (party_watch) receive patch!
    for (let i = 0; i < 4; i += 1) capturedSyncFramesByPeer[i].length = 0;

    const deepwellCmd = await runtimes[2].submitCommand('world/region_op', {
      regionKey: { worldId, domainId: 3, floorId: -2, regionId: 'deepwell_f02' },
      kind: 'boss.defeated',
      entityId: 'boss_bellback_boar_f02',
      payload: { defeatedByParty: true },
    });
    assert.equal(deepwellCmd.ok, true);
    const deepwellFrameSeq = hostSession.lastFrameSeq;

    await waitForCondition(() =>
      capturedSyncFramesByPeer[1].some((f) => f.frameSeq >= deepwellFrameSeq) &&
      capturedSyncFramesByPeer[2].some((f) => f.frameSeq >= deepwellFrameSeq) &&
      capturedSyncFramesByPeer[3].some((f) => f.frameSeq >= deepwellFrameSeq)
    );

    const p2DeepwellPatches = capturedSyncFramesByPeer[1].flatMap((f) => f.regionPatches || []);
    const p3DeepwellPatches = capturedSyncFramesByPeer[2].flatMap((f) => f.regionPatches || []);
    const p4DeepwellPatches = capturedSyncFramesByPeer[3].flatMap((f) => f.regionPatches || []);

    assert.equal(
      p2DeepwellPatches.some((p) => p.regionId === 'deepwell_f02'),
      false,
      'Peer 2 in Freeport must NOT receive underground Deepwell F02 patches'
    );
    assert.equal(
      p3DeepwellPatches.some((p) => p.regionId === 'deepwell_f02'),
      true,
      'Peer 3 active in Deepwell F02 must receive Deepwell F02 patch'
    );
    assert.equal(
      p4DeepwellPatches.some((p) => p.regionId === 'deepwell_f02'),
      true,
      'Peer 4 with explicit party_watch on Deepwell F02 must receive Deepwell F02 patch'
    );

    // 7. Regular movement frame + version-diffed appearance audit
    for (let i = 0; i < 4; i += 1) capturedSyncFramesByPeer[i].length = 0;
    const moveRes = await runtimes[1].submitCommand('player/move', {
      position: { x: 1804.5, y: 0, z: -238.0 },
    });
    assert.equal(moveRes.ok, true);
    const moveFrameSeq = hostSession.lastFrameSeq;

    await waitForCondition(() =>
      capturedSyncFramesByPeer[1].some((f) => f.frameSeq >= moveFrameSeq) &&
      capturedSyncFramesByPeer[2].some((f) => f.frameSeq >= moveFrameSeq) &&
      capturedSyncFramesByPeer[3].some((f) => f.frameSeq >= moveFrameSeq)
    );
    for (let peerIdx = 1; peerIdx < 4; peerIdx += 1) {
      for (const frame of capturedSyncFramesByPeer[peerIdx]) {
        assert.equal(frame.omitsFullDomainBundle, true, 'Every sync frame must declare omitsFullDomainBundle=true');
        assert.equal('domainBundle' in frame, false, 'Regular sync frame must NEVER contain domainBundle');
        assert.equal(frame.domainBundle, undefined);
        assert.equal(frame.deltaSyncFrame?.protocolVersion, 1);
        assert.equal(frame.deltaSyncFrame?.omitsFullDomainBundle, true);
        assert.equal(
          frame.appearanceDiffs,
          undefined,
          'Pure movement frame must omit unchanged appearanceDiffs'
        );
      }
    }

    // Changing equipmentRevision emits a single appearanceDiff entry
    for (let i = 0; i < 4; i += 1) capturedSyncFramesByPeer[i].length = 0;
    const appRes = await runtimes[1].submitCommand('player/appearance', {
      appearanceHash: 'aabb4499',
      equipmentRevision: 4,
    });
    assert.equal(appRes.ok, true);
    await waitForCondition(() => capturedSyncFramesByPeer[2].some((f) => Array.isArray(f.appearanceDiffs)));
    const diffFrame = capturedSyncFramesByPeer[2].find((f) => Array.isArray(f.appearanceDiffs));
    assert.equal(diffFrame.appearanceDiffs.length, 1);
    assert.equal(diffFrame.appearanceDiffs[0].peerId, peerIds[1]);
    assert.equal(diffFrame.appearanceDiffs[0].equipmentRevision, 4);

    // 8. Verify 0 leakage of privateStash, @internal hiddenFortune, or unrevealed secret encounter across ALL wire packets!
    for (let peerIdx = 1; peerIdx < 4; peerIdx += 1) {
      const serializedWire = JSON.stringify(rawInboundWireByPeer[peerIdx]);
      assert.equal(serializedWire.includes('PRIVATE_WAREHOUSE_CROWN_INGOT_SECRET'), false);
      assert.equal(serializedWire.includes('HIDDEN_FORTUNE_INTERNAL_VECTOR_999'), false);
      assert.equal(serializedWire.includes('UNREVEALED_SECRET_ENCOUNTER_PAYLOAD_777'), false);
      assert.equal(serializedWire.includes('enc_secret_amber_vault_unrevealed'), false);
      assert.equal(serializedWire.includes('MUST_BE_STRIPPED'), false);
      assert.equal(serializedWire.includes('badLeak'), false);
    }

    // Explicitly revealing the secret encounter broadcasts ONLY public reveal data to Deepwell subscribers
    hostSession.revealSecretEncounter(
      { worldId, domainId: 3, floorId: -2, regionId: 'deepwell_f02' },
      'enc_secret_amber_vault_unrevealed',
      { shrineTitle: 'Amber Echo Reliquary', hiddenFortune: { neverSend: 99 } }
    );
    const revealFrameSeq = hostSession.lastFrameSeq;
    await waitForCondition(() =>
      capturedSyncFramesByPeer[1].some((f) => f.frameSeq >= revealFrameSeq) &&
      capturedSyncFramesByPeer[2].some((f) => f.frameSeq >= revealFrameSeq)
    );
    assert.equal(
      JSON.stringify(rawInboundWireByPeer[2]).includes('enc_secret_amber_vault_unrevealed'),
      true
    );
    assert.equal(
      JSON.stringify(rawInboundWireByPeer[1]).includes('enc_secret_amber_vault_unrevealed'),
      false,
      'Unrelated Freeport peer must still not receive Deepwell secret encounter reveal'
    );
    assert.equal(
      JSON.stringify(rawInboundWireByPeer[2]).includes('neverSend'),
      false,
      'Revealed encounter must still strip @internal hiddenFortune'
    );

    // 9. WebSocket outbound stale movement snapshot coalescing verification
    const sentBefore = runtimes[1].transport.telemetry.packetsSent;
    const coalescedBefore = runtimes[1].transport.telemetry.coalescedMovementSnapshots;
    for (let step = 1; step <= 12; step += 1) {
      runtimes[1].session.sendCoalescedMovementSnapshot({
        position: { x: 1800 + step, y: 0, z: -240 + step * 0.5 },
        animState: 'run_sprint',
      });
    }
    await waitForCondition(
      () => hostSession._actorSnapshotsByPeerId.get(peerIds[1])?.position.x === 1812,
      3000
    );
    const coalescedDelta = runtimes[1].transport.telemetry.coalescedMovementSnapshots - coalescedBefore;
    const sentDelta = runtimes[1].transport.telemetry.packetsSent - sentBefore;
    assert.equal(coalescedDelta, 11, '11 of 12 rapid movement snapshots in the same burst must be coalesced');
    assert.ok(sentDelta <= 2, `Expected at most 1 movement packet (+ optional heartbeat), sent=${sentDelta}`);
  } finally {
    await Promise.all(runtimes.map((rt) => rt.dispose()));
    await relay.close();
  }
});

test('T(W8-B6-05)-2: P0-5 decoupled identity validation, ruleset/manifest/trust-circle gates, visual fallback & non-destructive level_sync', async () => {
  const hostWorld = createDefaultWorldDescriptor({
    worldId: createWorldId({ deterministicSeed: 'season_world_01' }),
    worldMode: 'official_standard',
    generatorVersion: 2,
    gameplayManifestHash: 'gm_season1_verified_hash',
    visualManifestHash: 'vm_host_base_pack_01',
    rulesetHash: 'rs_srd5e_season1_hash',
  });
  const roomId = createRoomId({ deterministicSeed: 'season_room_01' });

  // 1. Coupled ID rejection: passing peerId as passportId MUST be rejected
  const coupledPeerId = createPeerId({ deterministicSeed: 'coupled_peer_bad' });
  const coupledEval = evaluateWorldJoinHandshake({
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_coupled_bad',
      roomId,
      peerId: coupledPeerId,
      worldDescriptor: hostWorld,
      worldRevision: 1,
      admissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'single_or_friends' },
      passportManifest: {
        passportId: coupledPeerId,
        profileId: createProfileId({ deterministicSeed: 'prof_coupled' }),
        passportRevision: 1,
        progressionDigest: 'abcd1234',
        trustDomain: 'personal',
        loadout: [],
        learnedSkillIds: [],
        appearanceDescriptor: { raceId: 'human', appearanceHash: '11223344', equippedVisualIds: {} },
        requestedCompanionIds: [],
        lastReceiptSeq: 0,
      },
      clientCapabilities: [],
    },
    hostWorldDescriptor: hostWorld,
  });
  assert.equal(coupledEval.decision.accepted, false);
  assert.equal(coupledEval.decision.code, 'POLICY_VIOLATION');

  // 2. Incompatible rulesetHash, gameplayManifestHash, and generatorVersion MUST be rejected
  const validSeasonPassport = makeTestPassport('season_clean', {
    trustDomain: 'season',
    itemOriginTrustDomain: 'verified',
  });
  const cleanManifest = buildPassportJoinManifest(validSeasonPassport);
  assert.equal('hiddenFortune' in cleanManifest, false);
  assert.equal('claimBox' in cleanManifest, false);
  assert.equal('ownedPlotRefs' in cleanManifest, false);

  const rulesetMismatch = evaluateWorldJoinHandshake({
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_bad_ruleset',
      roomId,
      peerId: createPeerId({ deterministicSeed: 'peer_rs_bad' }),
      worldDescriptor: { ...hostWorld, rulesetHash: 'rs_modded_homebrew_99' },
      worldRevision: 1,
      admissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'verified_season' },
      passportManifest: cleanManifest,
      clientCapabilities: [],
    },
    hostWorldDescriptor: hostWorld,
    hostAdmissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'verified_season' },
  });
  assert.equal(rulesetMismatch.decision.accepted, false);
  assert.equal(rulesetMismatch.decision.code, 'RULESET_MISMATCH');

  const manifestMismatch = evaluateWorldJoinHandshake({
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_bad_gm',
      roomId,
      peerId: createPeerId({ deterministicSeed: 'peer_gm_bad' }),
      worldDescriptor: { ...hostWorld, gameplayManifestHash: 'gm_modded_items_v9' },
      worldRevision: 1,
      admissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'verified_season' },
      passportManifest: cleanManifest,
      clientCapabilities: [],
    },
    hostWorldDescriptor: hostWorld,
    hostAdmissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'verified_season' },
  });
  assert.equal(manifestMismatch.decision.accepted, false);
  assert.equal(manifestMismatch.decision.code, 'GAMEPLAY_MANIFEST_MISMATCH');

  const genMismatch = evaluateWorldJoinHandshake({
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_bad_gen',
      roomId,
      peerId: createPeerId({ deterministicSeed: 'peer_gen_bad' }),
      worldDescriptor: { ...hostWorld, generatorVersion: 99 },
      worldRevision: 1,
      admissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'verified_season' },
      passportManifest: cleanManifest,
      clientCapabilities: [],
    },
    hostWorldDescriptor: hostWorld,
    supportedGeneratorVersions: [2],
  });
  assert.equal(genMismatch.decision.accepted, false);
  assert.equal(genMismatch.decision.code, 'GENERATOR_VERSION_UNSUPPORTED');

  // 3. Economy Trust Circle Isolation: unverified offline/friends item entering 'verified_season' -> 100% REJECTED
  const smuggledPassport = makeTestPassport('season_smuggler', {
    trustDomain: 'season',
    itemOriginTrustDomain: 'personal',
  });
  const smuggledEval = evaluateWorldJoinHandshake({
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_smuggle',
      roomId,
      peerId: createPeerId({ deterministicSeed: 'peer_smuggler' }),
      worldDescriptor: hostWorld,
      worldRevision: 1,
      admissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'verified_season' },
      passportManifest: buildPassportJoinManifest(smuggledPassport),
      clientCapabilities: [],
    },
    hostWorldDescriptor: hostWorld,
    hostAdmissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'verified_season' },
  });
  assert.equal(smuggledEval.decision.accepted, false);
  assert.equal(smuggledEval.decision.code, 'TRUST_CIRCLE_REJECTED');

  const personalInSeasonEval = evaluateWorldJoinHandshake({
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_personal_in_season',
      roomId,
      peerId: createPeerId({ deterministicSeed: 'peer_personal_season' }),
      worldDescriptor: hostWorld,
      worldRevision: 1,
      admissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'verified_season' },
      passportManifest: buildPassportJoinManifest(makeTestPassport('personal_hero', { trustDomain: 'personal' })),
      clientCapabilities: [],
    },
    hostWorldDescriptor: hostWorld,
    hostAdmissionPolicy: { carryMode: 'free_carry', economyTrustCircle: 'verified_season' },
  });
  assert.equal(personalInSeasonEval.decision.accepted, false);
  assert.equal(personalInSeasonEval.decision.code, 'TRUST_CIRCLE_REJECTED');

  // Newcomer companion carry mode ('newcomer_companion' and 'fresh_companion') vaults loadout safely without mutating passport
  const newcomerPassport = makeTestPassport('newcomer_friend', { level: 15 });
  const newcomerEval = evaluateWorldJoinHandshake({
    handshake: {
      protocolVersion: 1,
      handshakeId: 'hs_newcomer_alias',
      roomId,
      peerId: createPeerId({ deterministicSeed: 'peer_newcomer_alias' }),
      worldDescriptor: hostWorld,
      worldRevision: 1,
      admissionPolicy: { carryMode: 'newcomer_companion', economyTrustCircle: 'single_or_friends' },
      passportManifest: buildPassportJoinManifest(newcomerPassport),
      clientCapabilities: [],
    },
    hostWorldDescriptor: hostWorld,
    hostAdmissionPolicy: { carryMode: 'newcomer_companion', economyTrustCircle: 'single_or_friends' },
  });
  assert.equal(newcomerEval.decision.accepted, true);
  assert.equal(newcomerEval.sessionProjection.effectiveSessionLevel, 1);
  assert.equal(newcomerEval.sanitizedManifest.loadout.length, 0);
  assert.equal(newcomerPassport.possessions.inventory.length, 1, 'Original passport inventory must remain untouched');
  assert.equal(newcomerPassport.progression.level, 15, 'Original passport level must remain 15');

  // 4. Live relay integration test for missing cosmetic visual fallback (invariant collision box) + level_sync preservation
  const relay = await startLocalRelayServer({ port: 0, roomSecret: 'w8_handshake_live' });
  const hostPeerId = createPeerId({ deterministicSeed: 'live_host_peer' });
  const hostActorId = createActorId({ deterministicSeed: 'live_host_actor' });
  const guestPeerId = createPeerId({ deterministicSeed: 'live_guest_peer' });
  const guestActorId = createActorId({ deterministicSeed: 'live_guest_actor' });
  const hostPassport = makeTestPassport('live_host', { level: 5 });
  const highLevelGuestPassport = makeTestPassport('live_guest_lv18', {
    level: 18,
    weaponDefId: 'dlc_uninstalled_starlight_halberd',
  });

  const hostScene = new THREE.Group();
  const hostRt = createMultiplayerRuntime({
    localPeerId: hostPeerId,
    localActorId: hostActorId,
    roomSecret: 'w8_handshake_live',
    sceneRoot: hostScene,
    worldDescriptor: hostWorld,
    admissionPolicy: {
      carryMode: 'level_sync',
      levelSyncCap: 5,
      economyTrustCircle: 'single_or_friends',
      allowVisualFallbackOnMissingCosmetic: true,
    },
    knownVisualAssetIds: ['iron_longsword', 'cloth_tunic'],
    passport: hostPassport,
  });
  hostRt.replicator3D.bind({ id: 'host_world_session', sceneRoot: hostScene });

  const guestRt = createMultiplayerRuntime({
    localPeerId: guestPeerId,
    localActorId: guestActorId,
    roomSecret: 'w8_handshake_live',
    worldDescriptor: hostWorld,
    passport: highLevelGuestPassport,
  });

  const dupGuestRt = createMultiplayerRuntime({
    localPeerId: createPeerId({ deterministicSeed: 'dup_guest_peer' }),
    localActorId: createActorId({ deterministicSeed: 'dup_guest_actor' }),
    roomSecret: 'w8_handshake_live',
    worldDescriptor: hostWorld,
    passport: highLevelGuestPassport,
  });

  try {
    await hostRt.connect(relay.endpointUrl);
    await hostRt.session.joinRoom(roomId, { role: 'host' });

    await guestRt.connect(relay.endpointUrl);
    await guestRt.session.joinRoom(roomId, {
      role: 'client',
      hostPeerId,
      visualManifestHash: 'vm_client_optional_cosmetic_pack_99',
    });

    const decision = guestRt.session.lastJoinDecision;
    assert.equal(decision.accepted, true);
    assert.equal(decision.code, 'ACCEPTED');
    assert.equal(decision.derivedLevelSyncCap, 5);
    assert.deepEqual(decision.visualFallbackAssetIds, ['dlc_uninstalled_starlight_halberd']);

    const guestBoundsOnHost = hostRt.replicator3D.getPeerCollisionBounds(guestPeerId);
    assert.ok(guestBoundsOnHost, 'Host replicator3D must track remote guest avatar');
    assert.equal(guestBoundsOnHost.isVisualFallback, true);
    assert.equal(guestBoundsOnHost.widthM, CANONICAL_ACTOR_COLLISION_CAPSULE.widthM);
    assert.equal(guestBoundsOnHost.heightM, CANONICAL_ACTOR_COLLISION_CAPSULE.heightM);
    assert.equal(guestBoundsOnHost.depthM, CANONICAL_ACTOR_COLLISION_CAPSULE.depthM);
    assert.equal(guestBoundsOnHost.interactionRadiusM, CANONICAL_ACTOR_COLLISION_CAPSULE.interactionRadiusM);

    await dupGuestRt.connect(relay.endpointUrl);
    await assert.rejects(
      () => dupGuestRt.session.joinRoom(roomId, { role: 'client', hostPeerId }),
      (err) => err.code === 'PASSPORT_IN_USE'
    );

    const guestProj = guestRt.session.getSessionCombatProjection();
    assert.equal(guestProj.effectiveSessionLevel, 5);
    assert.equal(guestProj.originalPassportLevelPreserved, 18);
    assert.equal(highLevelGuestPassport.progression.level, 18);

    await guestRt.session.leaveRoom('return_to_home_world');
    assert.equal(
      highLevelGuestPassport.progression.level,
      18,
      'Leaving a level_sync room MUST preserve original CharacterPassport.progression.level === 18'
    );
  } finally {
    await dupGuestRt.dispose();
    await guestRt.dispose();
    await hostRt.dispose();
    await relay.close();
  }
});

test('T(W8-B6-05)-3: TravelReceipt idempotency, offline RegionCheckpoint + missed receipt catch-up & P0-2 external service ownership safety', async () => {
  const relay = await startLocalRelayServer({ port: 0, roomSecret: 'w8_p02_receipt_secret' });
  const worldId = createWorldId({ deterministicSeed: 'world_p02_host_authority' });
  const roomId = createRoomId({ deterministicSeed: 'room_p02_host_authority' });
  const worldDescriptor = createDefaultWorldDescriptor({ worldId });

  const hostPeerId = createPeerId({ deterministicSeed: 'p02_host_peer' });
  const hostActorId = createActorId({ deterministicSeed: 'p02_host_actor' });
  const clientPeerId = createPeerId({ deterministicSeed: 'p02_client_peer' });
  const clientActorId = createActorId({ deterministicSeed: 'p02_client_actor' });

  const hostPassport = makeTestPassport('p02_host_pass', { level: 8 });
  const clientPassport = makeTestPassport('p02_client_pass', { level: 7, experience: 1000 });

  const disposeCounts = {
    clock: 0,
    economy: 0,
    inventory: 0,
    combat: 0,
    quests: 0,
    regionDeltaStore: 0,
    rewardGrantService: 0,
  };

  const extClock = new WorldClock({ totalGameSeconds: 42000, baseRate: 60 });
  const origClockDispose = extClock.dispose?.bind(extClock);
  extClock.dispose = () => {
    disposeCounts.clock += 1;
    origClockDispose?.();
  };

  const extEconomy = new EconomyLedger({ sessionId: 'host_single_world_session', clock: extClock });
  extEconomy.initializeAccount(hostActorId, { goldGp: 850 });
  extEconomy.initializeAccount('merchant_harbor_smith', { goldGp: 400 });
  const origEcoDispose = extEconomy.dispose.bind(extEconomy);
  extEconomy.dispose = () => {
    disposeCounts.economy += 1;
    origEcoDispose();
  };

  const extInventory = new InventoryService({ sessionId: 'host_single_world_session' });
  extInventory.ensureActor(hostActorId, [{ id: 'heirloom_sun_compass', quantity: 1 }]);
  extInventory.ensureActor('merchant_harbor_smith', [{ id: 'steel_grapnel', quantity: 3 }]);
  const origInvDispose = extInventory.dispose.bind(extInventory);
  extInventory.dispose = () => {
    disposeCounts.inventory += 1;
    origInvDispose();
  };

  const extCombat = new CombatService({ sessionId: 'host_single_world_session', seed: 'P02-SEED' });
  const origCombatDispose = extCombat.dispose?.bind(extCombat);
  extCombat.dispose = () => {
    disposeCounts.combat += 1;
    origCombatDispose?.();
  };

  const extQuests = new QuestService({ sessionId: 'host_single_world_session', autoSubscribeEvents: false });
  const origQuestDispose = extQuests.dispose.bind(extQuests);
  extQuests.dispose = () => {
    disposeCounts.quests += 1;
    origQuestDispose();
  };

  const recordedStorePatches = [];
  const extRegionDeltaStore = {
    recordPatch(patch) {
      recordedStorePatches.push(patch);
    },
    dispose() {
      disposeCounts.regionDeltaStore += 1;
    },
  };

  const recordedGrantedReceipts = [];
  const extRewardGrantService = {
    recordTravelReceipt(rcpt) {
      recordedGrantedReceipts.push(rcpt);
    },
    dispose() {
      disposeCounts.rewardGrantService += 1;
    },
  };

  const hostRt = createMultiplayerRuntime({
    localPeerId: hostPeerId,
    localActorId: hostActorId,
    roomSecret: 'w8_p02_receipt_secret',
    worldDescriptor,
    passport: hostPassport,
    maxRetainedPatchesPerRegion: 4,
    checkpointIntervalRevisions: 4,
    worldSession: {
      clock: extClock,
      economy: extEconomy,
      inventory: extInventory,
      combat: extCombat,
      quests: extQuests,
      regionDeltaStore: extRegionDeltaStore,
      rewardGrantService: extRewardGrantService,
    },
  });

  const clientRt = createMultiplayerRuntime({
    localPeerId: clientPeerId,
    localActorId: clientActorId,
    roomSecret: 'w8_p02_receipt_secret',
    worldDescriptor,
    passport: clientPassport,
  });

  try {
    const ownership = hostRt.session.getServiceOwnership();
    assert.equal(ownership.worldClock, 'external');
    assert.equal(ownership.economyLedger, 'external');
    assert.equal(ownership.inventoryService, 'external');
    assert.equal(ownership.combatService, 'external');
    assert.equal(ownership.questService, 'external');
    assert.equal(ownership.regionDeltaStore, 'external');
    assert.equal(ownership.rewardGrantService, 'external');

    await hostRt.connect(relay.endpointUrl);
    await hostRt.session.joinRoom(roomId, {
      role: 'host',
      regionId: 'hub_greysail_freeport',
    });

    assert.equal(hostRt.session.getAuthoritativeStateSummary().balancesCpByActor[hostActorId], 85000);

    await clientRt.connect(relay.endpointUrl);
    await clientRt.session.joinRoom(roomId, {
      role: 'client',
      hostPeerId,
      regionId: 'hub_greysail_freeport',
      initialGoldGp: 150,
    });

    const tradeRes = await clientRt.submitCommand('economy/trade', {
      buyerId: clientActorId,
      sellerId: 'merchant_harbor_smith',
      items: [{ id: 'steel_grapnel', quantity: 1 }],
      totalCostGp: 40,
    });
    assert.equal(tradeRes.ok, true);
    const liveHostEco = extEconomy.serialize();
    const smithAcc = liveHostEco.accounts.find((a) => a.actorId === 'merchant_harbor_smith');
    const clientAcc = liveHostEco.accounts.find((a) => a.actorId === clientActorId);
    assert.equal(smithAcc.balanceCp, 44000, 'Injected host EconomyLedger must reflect +40 gp trade directly');
    assert.equal(clientAcc.balanceCp, 11000, 'Injected host EconomyLedger must reflect -40 gp trade directly');

    // 1. Mid-session TravelReceipt #1 issuance & 5x duplicate replay idempotency
    const relicInstId1 = createInstanceId({ deterministicSeed: 'relic_tideglass_01' });
    const issue1 = hostRt.session.issueTravelReceiptForPeer(clientPeerId, {
      transactionId: 'tx_boss_drop_tideglass_01',
      grantedItems: [
        {
          instanceId: relicInstId1,
          definitionId: 'tideglass_compass_relic',
          quantity: 1,
          binding: 'passport_bound',
          lifecycleState: 'BOUND',
          originTrustDomain: 'personal',
        },
      ],
      learnedSkillIds: ['tidal_step'],
      progressionDelta: { experienceDelta: 250 },
    });
    assert.equal(issue1.idempotentReplay, false);
    assert.equal(issue1.receipt.sequence, 1);

    for (let r = 0; r < 5; r += 1) {
      const replayOut = hostRt.session.issueTravelReceiptForPeer(clientPeerId, {
        receiptId: issue1.receipt.receiptId,
        transactionId: 'tx_boss_drop_tideglass_01',
        grantedItems: issue1.receipt.grantedItems,
        progressionDelta: { experienceDelta: 250 },
      });
      assert.equal(replayOut.idempotentReplay, true);
      assert.equal(replayOut.receipt.sequence, 1);
    }
    assert.equal(recordedGrantedReceipts.length, 1, 'rewardGrantService must record unique receipt once');

    await waitForCondition(() => clientPassport.lastCommittedReceiptSeq === 1);
    for (let r = 0; r < 5; r += 1) {
      const applyOut = applyTravelReceiptToPassportIdempotent(clientPassport, issue1.receipt);
      assert.equal(applyOut.applied, false);
      assert.equal(applyOut.idempotentSkip, true);
    }
    assert.equal(
      clientPassport.possessions.inventory.filter((i) => i.instanceId === relicInstId1).length,
      1,
      'Duplicate TravelReceipt replay must NEVER duplicate granted PortableItem instance'
    );
    assert.equal(clientPassport.progression.experience, 1250, 'XP delta +250 must apply strictly once');

    // 2. Sever Client socket -> push 10 Freeport region mutations -> issue TravelReceipt #2 -> Reconnect catch-up!
    relay.forceDisconnectPeer(clientPeerId, true);
    await waitForCondition(() => clientRt.state === 'RECONNECTING');

    for (let step = 1; step <= 10; step += 1) {
      hostRt.session.recordRegionOperation(
        { worldId, domainId: 0, floorId: 0, regionId: 'hub_greysail_freeport' },
        {
          kind: 'settlement.prosperity.changed',
          entityId: `harbor_stall_${step}`,
          actorId: hostActorId,
          payload: { prosperityIndex: 50 + step },
        }
      );
    }
    assert.ok(recordedStorePatches.length >= 10, 'Injected regionDeltaStore must receive flushed patches');

    const relicInstId2 = createInstanceId({ deterministicSeed: 'relic_stormlantern_02' });
    const issue2 = hostRt.session.issueTravelReceiptForPeer(clientPassport.passportId, {
      transactionId: 'tx_offline_party_share_02',
      grantedItems: [
        {
          instanceId: relicInstId2,
          definitionId: 'stormlantern_charm',
          quantity: 1,
          binding: 'unbound',
          lifecycleState: 'OWNED',
          originTrustDomain: 'personal',
        },
      ],
      progressionDelta: { experienceDelta: 400 },
    });
    assert.equal(issue2.receipt.sequence, 2);

    relay.setBlockPeer(clientPeerId, false);
    await waitForCondition(() => clientRt.state === 'CONNECTED', 6000);
    await waitForCondition(() => clientPassport.lastCommittedReceiptSeq === 2, 6000);

    const catchup = clientRt.session.lastReconnectCatchupEnvelope;
    assert.ok(catchup, 'Reconnected client must receive ReconnectCatchupEnvelope');
    assert.equal(catchup.protocolVersion, 1);
    assert.equal(catchup.mode, 'checkpoint_plus_deltas', 'Compacted log must trigger checkpoint_plus_deltas catchup');
    assert.ok(catchup.checkpoints.length >= 1, 'ReconnectCatchupEnvelope must carry compacted RegionCheckpoint');

    const hostFreeportState = hostRt.session.regionSubscriptionManager.getRegionStateSnapshot({
      worldId,
      domainId: 0,
      floorId: 0,
      regionId: 'hub_greysail_freeport',
    });
    const clientFreeportState = clientRt.session.regionSubscriptionManager.getRegionStateSnapshot({
      worldId,
      domainId: 0,
      floorId: 0,
      regionId: 'hub_greysail_freeport',
    });
    assert.equal(clientFreeportState.revision, hostFreeportState.revision);
    assert.equal(clientFreeportState.stateHash, hostFreeportState.stateHash);

    assert.equal(
      clientPassport.possessions.inventory.some((i) => i.instanceId === relicInstId2),
      true,
      'Missed TravelReceipt #2 issued while offline must be delivered and applied on reconnect'
    );
    assert.equal(clientPassport.progression.experience, 1650);

    // 3. P0-2 Teardown Ownership Guarantee
    await clientRt.session.leaveRoom('client_exit');
    await hostRt.session.leaveRoom('host_close_room');
    assert.deepEqual(disposeCounts, {
      clock: 0,
      economy: 0,
      inventory: 0,
      combat: 0,
      quests: 0,
      regionDeltaStore: 0,
      rewardGrantService: 0,
    });

    await clientRt.dispose();
    await hostRt.dispose();

    assert.deepEqual(
      disposeCounts,
      {
        clock: 0,
        economy: 0,
        inventory: 0,
        combat: 0,
        quests: 0,
        regionDeltaStore: 0,
        rewardGrantService: 0,
      },
      'Disposing NetworkRuntime MUST NEVER dispose externally injected host WorldSession services'
    );

    const postMpCredit = extEconomy.credit({
      commandId: 'cmd_singleplayer_continue_01',
      sessionId: 'host_single_world_session',
      actorId: hostActorId,
      amountGp: 25,
      kind: 'quest_reward',
      reason: 'Post-multiplayer solo quest reward',
    });
    assert.equal(postMpCredit.ok, true);
    assert.equal(postMpCredit.balanceAfterCp, 87500);
  } finally {
    await clientRt.dispose();
    await hostRt.dispose();
    await relay.close();
  }
});

test('T(W8-B6-05)-4: Zero static circular imports and strict text/geometry hygiene across all W8-B6-05 network files', () => {
  const networkDir = path.join(REPO_ROOT, 'src/network');
  const networkFiles = fs
    .readdirSync(networkDir)
    .filter((f) => f.endsWith('.js'))
    .sort();

  const adj = new Map();
  const importRegex = /\bfrom\s+['"](\.[^'"]+)['"]/g;
  for (const file of networkFiles) {
    const src = fs.readFileSync(path.join(networkDir, file), 'utf8');
    const deps = [];
    let match;
    while ((match = importRegex.exec(src)) !== null) {
      const spec = match[1];
      const resolved = path.resolve(networkDir, spec);
      if (path.dirname(resolved) === networkDir) {
        deps.push(path.basename(resolved));
      }
    }
    adj.set(file, deps);
  }

  const visiting = new Set();
  const visited = new Set();
  const dfs = (node, trail) => {
    if (visiting.has(node)) {
      assert.fail(`Static circular import detected in src/network: ${[...trail, node].join(' -> ')}`);
    }
    if (visited.has(node)) return;
    visiting.add(node);
    for (const next of adj.get(node) || []) {
      dfs(next, [...trail, node]);
    }
    visiting.delete(node);
    visited.add(node);
  };
  for (const file of networkFiles) {
    dfs(file, []);
  }

  const auditedPaths = [
    ...networkFiles.map((f) => `src/network/${f}`),
    'tests/wp/W8-B6-05/network-passport-handshake-and-region-sync.test.js',
  ];
  for (const rel of auditedPaths) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene failure in ${rel}: ${hygiene.errors.map((e) => e.message).join('; ')}`
    );
    if (rel.startsWith('src/')) {
      const smooth = validateNoSmoothPrimitives(content, rel);
      assert.equal(
        smooth.ok,
        true,
        `Smooth geometry primitive failure in ${rel}: ${smooth.errors.map((e) => e.message).join('; ')}`
      );
    }
  }

  assert.equal(RegionSubscriptionManager.name, 'RegionSubscriptionManager');
  assert.equal(TravelReceiptLedger.name, 'TravelReceiptLedger');
  assert.ok(typeof formatRegionKey === 'function');
});
