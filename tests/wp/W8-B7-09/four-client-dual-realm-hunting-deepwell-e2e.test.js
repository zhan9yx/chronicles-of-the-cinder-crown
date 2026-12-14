/**
 * @file tests/wp/W8-B7-09/four-client-dual-realm-hunting-deepwell-e2e.test.js
 * Wave 8 Round B7 - W8-B7-09 Cross-Module 4-Client End-to-End Acceptance Suite:
 *   4-Client Dual-Realm Multiplayer + Apex Monster Tail-Sever & Squad Carving
 *   + 100-Floor Deepwell Floor-10 Guardian Megastructure & Relay Safe Camp
 *   + C9 World-Pool T4 Epic Encounter (`world_unique` 1-copy + Companion Witness Journal)
 *   + 5% Deterministic Simulated Packet Loss & ReconnectCatchupEnvelope Zero-Divergence SHA-256
 *
 * Strictly exercises real production modules across:
 *   - `src/network/**` (`W8-B7-03`: `SharedHubPresenceChannel`, `HostAuthoritativeSession`,
 *     `WorldJoinHandshake`, `RegionSubscriptionManager`, `ClientReplicator3D`, `TransportLayer`)
 *   - `src/core/RealmVisibilityPolicy.js` & `src/core/WorldLootAvailability.js` & `src/core/DiscoveryJournalRules.js`
 *   - `src/domain/hunting/**` (`W8-B7-06`: `ApexMonsterEcologyService`)
 *   - `src/domain/deepwell/**` (`W8-B7-08`: `HundredFloorDeepwellService`, `createDeepwellRewardCatalog`)
 *   - `src/domain/encounters/**` & `src/domain/rewards/**` (`W8-B7-04` / `W8-B7-09`:
 *     `C9_WORLD_POOL_EPIC_TEMPLATES`, `createDefaultRareEncounterCatalog`, `WorldRarityBudgetManager`,
 *     `RareEncounterEngine`, `RewardGrantService`)
 *   - `src/world/regions/**` (`RegionDeltaStore`, `RegionCheckpointManager`)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import * as THREE from 'three';

import {
  PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE,
  applyTravelReceiptToPassportIdempotent,
  canonicalStringify,
  createDefaultWorldDescriptor,
  createMultiplayerRuntime,
} from '../../../src/network/index.js';
import {
  computeRewardClaimKey,
  createActorId,
  createEncounterId,
  createInstanceId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../../../src/core/IdentityIds.js';
import { REALM_SCOPES } from '../../../src/core/RealmVisibilityPolicy.js';
import {
  TRADE_ELIGIBILITY,
  generateWorldLootAvailability,
  isRewardAvailableInWorld,
} from '../../../src/core/WorldLootAvailability.js';
import {
  PERSONAL_JOURNAL_MODE,
  PERSONAL_JOURNAL_POLICY,
  assertNoChecklistLeak,
} from '../../../src/core/DiscoveryJournalRules.js';
import { deriveWorldDeepwellId } from '../../../src/world/HubTopology.js';
import { RegionDeltaStore } from '../../../src/world/regions/RegionDeltaStore.js';
import { RegionCheckpointManager } from '../../../src/world/regions/RegionCheckpointManager.js';
import { ApexMonsterEcologyService } from '../../../src/domain/hunting/index.js';
import {
  createDeepwellRewardCatalog,
  createHundredFloorDeepwellService,
} from '../../../src/domain/deepwell/index.js';
import {
  C9_WORLD_POOL_EPIC_TEMPLATES,
  createDefaultRareEncounterCatalog,
} from '../../../src/domain/encounters/RareEncounterCatalog.js';
import {
  RareEncounterEngine,
  WorldRarityBudgetManager,
} from '../../../src/domain/encounters/index.js';
import { InventoryService } from '../../../src/domain/inventory/index.js';
import { RewardGrantService } from '../../../src/domain/rewards/index.js';
import { startLocalRelayServer } from '../../../scripts/network/local-relay-server.mjs';

function makeE2ETravelerPassport(tag, spec) {
  const profileId = createProfileId({ deterministicSeed: `w8_b7_09_e2e_prof_${tag}` });
  const passportId = createPassportId({ deterministicSeed: `w8_b7_09_e2e_pass_${tag}` });
  const weaponInstId = createInstanceId({ deterministicSeed: `w8_b7_09_e2e_wpn_${tag}` });

  return {
    version: 1,
    passportId,
    profileId,
    revision: 1,
    createdAtUtc: '2026-12-14T00:00:00.000Z',
    updatedAtUtc: '2026-12-14T00:00:00.000Z',
    identity: {
      name: spec.displayName,
      raceId: spec.raceId || 'human',
      subraceId: null,
      cultureId: spec.cultureId || 'morningstar',
      originId: 'recommended_homeland',
      bodyProfile: { heightScale: 1, buildId: 'balanced' },
      appearance: { hairId: `hair_${tag}`, faceId: 'face_01' },
    },
    progression: {
      level: spec.level ?? 15,
      experience: spec.experience ?? 9200,
      classLevels: { fighter: spec.level ?? 15 },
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
          definitionId: spec.weaponDefId || 'veinsilver_rapier',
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
        upper_outfit: spec.coatId,
      },
      wardrobe: {
        unlockedGarmentIds: [spec.coatId],
        unlockedDyeIds: ['dye_harbor_indigo'],
        unlockedAppearanceIds: [],
        dyeChannelsBySlot: {
          upper_outfit: {
            primary: spec.primaryDye,
            secondary: spec.secondaryDye || '#d6b267',
          },
        },
      },
      companions: [],
      mounts: spec.mountId ? [{ mountId: spec.mountId }] : [],
      titleIds: spec.titleId ? [spec.titleId] : [],
      activeTitleId: spec.titleId || null,
      packedBlueprints: [],
    },
    claimBox: [],
    ownedPlotRefs: [],
    provenanceRefs: [],
    hiddenFortune: {
      pityAccumulator: 0.6815,
      rareStreakDampener: 0.245,
      omenSeedSalt: `INTERNAL_E2E_FORTUNE_SALT_${tag}_DO_NOT_LEAK`,
    },
    trustDomain: 'friends',
    travelState: 'at_home',
    activeTravelId: null,
    homeWorldId: createWorldId({ deterministicSeed: `w8_b7_09_home_world_${tag}` }),
    lastCommittedReceiptSeq: 0,
  };
}

function waitForCondition(predicate, options = {}) {
  const timeoutMs = Number(options.timeoutMs ?? 6500);
  const pollMs = Number(options.pollMs ?? 25);
  const onTick = typeof options.onTick === 'function' ? options.onTick : null;
  const start = Date.now();

  return new Promise((resolve, reject) => {
    const step = () => {
      try {
        if (onTick) {
          onTick();
        }
        if (predicate()) {
          resolve(true);
          return;
        }
      } catch (err) {
        reject(err);
        return;
      }
      if (Date.now() - start >= timeoutMs) {
        reject(new Error(`Timed out after ${timeoutMs}ms waiting for E2E condition`));
        return;
      }
      setTimeout(step, pollMs);
    };
    step();
  });
}

function computeSha256Hex(value) {
  const canonical = typeof value === 'string' ? value : canonicalStringify(value);
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

/**
 * Deterministically selects a world seed whose `WorldLootAvailability` subset includes
 * at least one C9 `T4` epic encounter (`C9_WORLD_POOL_EPIC_TEMPLATES`) with an active
 * `world_unique` physical heirloom reward (`inst_*` entity), without exposing any checklist.
 */
function selectDeterministicWorldSeedWithC9T4Unique(worldId, rewardCatalog, encounterCatalog) {
  const t4Templates = C9_WORLD_POOL_EPIC_TEMPLATES.filter((t) => t.rarityTier === 4);
  for (let idx = 1; idx <= 32; idx += 1) {
    const candidateSeed = `CINDER-W8-B7-09-E2E-SEED-${7040 + idx}`;
    const availability = generateWorldLootAvailability({
      worldSeed: candidateSeed,
      worldId,
      worldMode: 'friends',
      masterCatalog: rewardCatalog,
    });
    const activeWorldEpic = encounterCatalog
      .listAvailableForWorld(availability, { onlyWorldPoolScoped: true })
      .filter((t) => t.rarityTier === 4);

    for (const tpl of activeWorldEpic) {
      for (const sol of tpl.solutions) {
        for (const rb of sol.rewardBindings) {
          const def = rewardCatalog.get(rb.rewardDefinitionId);
          const isWorldUniqueScope =
            def &&
            (def.uniqueScope === 'world' ||
              rb.grantScope === 'world' ||
              rb.grantScope === 'world_unique');
          const isPhysicalEntity =
            def &&
            (def.category === 'weapon' ||
              def.category === 'armor_relic' ||
              def.category === 'life_masterwork') &&
            def.subtype !== 'rare_companion';
          if (
            isWorldUniqueScope &&
            isPhysicalEntity &&
            isRewardAvailableInWorld(availability, def.rewardId)
          ) {
            return {
              worldSeed: candidateSeed,
              worldLootAvailability: availability,
              selectedTemplate: tpl,
              selectedSolution: sol,
              selectedRewardBinding: rb,
              selectedRewardDef: def,
              allT4TemplateCount: t4Templates.length,
            };
          }
        }
      }
    }
  }
  throw new Error('Failed to locate deterministic world seed with C9 T4 world_unique physical reward');
}

/**
 * Relays every `RegionOperation` inside a domain service `RegionDeltaPatch` into the
 * authoritative `HostAuthoritativeSession`, which simultaneously commits to its injected
 * `hostRegionDeltaStore` and broadcasts filtered `PEER_SYNC_FRAME` patches over the 5%
 * packet-loss transport strictly to authorized subscribed peers.
 */
function bridgeDomainPatchToHostSession(hostSession, patch, defaultActorId) {
  assert.ok(patch && Array.isArray(patch.operations) && patch.operations.length > 0);
  const regionKey = {
    worldId: patch.worldId,
    domainId: patch.domainId,
    floorId: patch.floorId,
    regionId: patch.regionId,
  };
  for (const op of patch.operations) {
    hostSession.recordRegionOperation(regionKey, {
      kind: op.kind,
      entityId: op.entityId,
      actorId: op.actorId || defaultActorId || null,
      passportId: op.passportId || null,
      gameSeconds: op.gameSeconds ?? 0,
      payload: op.payload || {},
    });
  }
}

test('W8-B7-09 4-Client Cross-Module E2E: L0 Shared Freeport -> Private Outer World Gate -> Apex Tail-Sever + 100-Floor Deepwell F10 + C9 T4 world_unique + 5% Packet-Loss Zero-Divergence SHA-256', async () => {
  const relay = await startLocalRelayServer({
    port: 0,
    roomSecret: 'w8_b7_09_four_client_dual_realm_e2e',
  });

  // 4 unacquainted players with distinct wardrobes, titles, mounts, and @internal hiddenFortune
  const peerSpecs = [
    {
      tag: 'peer1_host',
      displayName: '沈青梭',
      coatId: 'garment_harbor_captain_coat',
      primaryDye: '#26466d',
      titleId: 'title_harbor_navigator',
      titleZh: '灰帆领航者',
      mountId: 'mount_coast_stag',
      hubPos: { x: -14, y: 5.5, z: 18 },
      hubYaw: 0.35,
      lossSeed: 'w8_b7_09_loss_rng_peer_1',
    },
    {
      tag: 'peer2_party',
      displayName: '陆潮生',
      coatId: 'garment_redrock_hunter_vest',
      primaryDye: '#7d3629',
      titleId: 'title_ridge_tracker',
      titleZh: '赤岩寻踪客',
      mountId: 'mount_sunmane_steed',
      hubPos: { x: 6, y: 5.5, z: 16 },
      hubYaw: -0.95,
      lossSeed: 'w8_b7_09_loss_rng_peer_2',
    },
    {
      tag: 'peer3_friend',
      displayName: '白桦伊芙',
      coatId: 'garment_birch_weaver_cloak',
      primaryDye: '#2b6a4c',
      titleId: 'title_sylvan_luthier',
      titleZh: '银月制琴师',
      mountId: 'mount_forest_elk',
      hubPos: { x: 20, y: 5.5, z: -8 },
      hubYaw: 1.52,
      lossSeed: 'w8_b7_09_loss_rng_peer_3',
    },
    {
      tag: 'peer4_stranger',
      displayName: '陌路游人凯恩',
      coatId: 'garment_iron_traveler_tunic',
      primaryDye: '#594a3c',
      titleId: 'title_wandering_peddler',
      titleZh: '远途行脚商',
      mountId: 'mount_stone_ram',
      hubPos: { x: -22, y: 5.5, z: 42 },
      hubYaw: 2.25,
      lossSeed: 'w8_b7_09_loss_rng_peer_4',
    },
  ];

  const passports = peerSpecs.map((s) => makeE2ETravelerPassport(s.tag, s));
  const [peer1Passport, peer2Passport, peer3Passport, peer4Passport] = passports;

  const ownerWorldId = peer1Passport.homeWorldId;
  const worldName = '灰帆风鸣界';
  const rewardCatalog = createDeepwellRewardCatalog();
  const rareEncounterCatalog = createDefaultRareEncounterCatalog();

  const worldSelection = selectDeterministicWorldSeedWithC9T4Unique(
    ownerWorldId,
    rewardCatalog,
    rareEncounterCatalog
  );
  const {
    worldSeed,
    worldLootAvailability,
    selectedTemplate,
    selectedSolution,
    selectedRewardBinding,
    selectedRewardDef,
  } = worldSelection;

  assert.equal(worldLootAvailability.isChecklistExposedToPlayer, false);
  assert.equal(selectedTemplate.rarityTier, 4);
  assert.equal(selectedTemplate.worldPoolScoped, true);

  // Authoritative Host RegionDeltaStore (shared target for HostAuthoritativeSession replication audit)
  const hostAuthoritativeDeltaStore = new RegionDeltaStore({
    worldId: ownerWorldId,
    checkpointIntervalRevisions: 4,
    maxPatchesPerRegion: 5,
  });

  // Independent domain services bound to the exact same worldId, worldSeed & WorldLootAvailability
  const inventoryService = new InventoryService({ defaultMaxSlots: 24 });
  const rewardGrantService = new RewardGrantService({
    rewardCatalog,
    inventoryService,
    defaultWorldId: ownerWorldId,
    defaultWorldName: worldName,
    defaultWorldSeed: worldSeed,
    worldLootAvailability,
    defaultTrustDomain: 'friends',
  });
  for (const p of passports) {
    rewardGrantService.registerPassport(p);
  }

  const ecologyService = new ApexMonsterEcologyService({
    worldId: ownerWorldId,
    worldSeed,
    worldName,
    worldMode: 'friends',
    worldLootAvailability,
    regionDeltaStore: new RegionDeltaStore({ worldId: ownerWorldId }),
  });

  const deepwellService = createHundredFloorDeepwellService({
    worldId: ownerWorldId,
    worldSeed,
    worldName,
    worldMode: 'friends',
    rewardCatalog,
    worldLootAvailability,
    rewardGrantService,
    regionDeltaStore: new RegionDeltaStore({ worldId: ownerWorldId }),
  });

  const budgetManager = new WorldRarityBudgetManager({
    worldId: ownerWorldId,
    worldSeed,
    catalog: rareEncounterCatalog,
    tuningOverrides: { forcedFamilyIds: [selectedTemplate.familyId] },
    initialLifecycleState: 'available',
  });
  const rareEncounterEngine = new RareEncounterEngine({
    budgetManager,
    rewardCatalog,
    worldLootAvailability,
    worldName,
  });

  const roomId = createRoomId({ deterministicSeed: 'w8_b7_09_owner_world_room' });
  const worldDescriptor = createDefaultWorldDescriptor({
    worldId: ownerWorldId,
    worldName,
    worldSeed: `public_realm_${worldLootAvailability.originWorldDigest}`,
    ownerPassportId: peer1Passport.passportId,
  });

  const peerIds = peerSpecs.map((s) =>
    createPeerId({ deterministicSeed: `w8_b7_09_peer_${s.tag}` })
  );
  const actorIds = peerSpecs.map((s) =>
    createActorId({ deterministicSeed: `w8_b7_09_actor_${s.tag}` })
  );
  const scenes = peerSpecs.map(() => new THREE.Group());

  // Launch all 4 runtimes with 5% (`packetLossRate: 0.05`) deterministic simulated packet loss!
  const runtimes = peerSpecs.map((s, idx) => {
    const rt = createMultiplayerRuntime({
      localPeerId: peerIds[idx],
      localActorId: actorIds[idx],
      roomSecret: 'w8_b7_09_four_client_dual_realm_e2e',
      worldDescriptor,
      ownerPassportId: peer1Passport.passportId,
      enforceDualRealm: true,
      passport: passports[idx],
      displayName: s.displayName,
      sceneRoot: scenes[idx],
      initialPosition: s.hubPos,
      initialYaw: s.hubYaw,
      activeTitleId: s.titleId,
      activeTitleZh: s.titleZh,
      activeMountId: s.mountId,
      latencyMs: 6,
      packetLossRate: 0.05,
      seed: s.lossSeed,
      maxRetainedPatchesPerRegion: 4,
      checkpointIntervalRevisions: 4,
      ...(idx === 0
        ? {
            worldSession: {
              inventory: inventoryService,
              regionDeltaStore: hostAuthoritativeDeltaStore,
              rewardGrantService,
            },
          }
        : {}),
    });
    rt.replicator3D.bind({ id: `w8_b7_09_scene_${idx}`, sceneRoot: scenes[idx] });
    return rt;
  });

  const syncFramesByPeer = [[], [], [], []];
  const rawWireByPeer = [[], [], [], []];
  const hubExhibitsByPeer = [[], [], [], []];

  runtimes.forEach((rt, idx) => {
    rt.session.onSyncFrame((frame) => {
      syncFramesByPeer[idx].push(frame);
    });
    rt.transport.onMessage((pkt) => {
      rawWireByPeer[idx].push(pkt);
    });
    rt.hubPresenceChannel.onExhibitInteraction((evt) => {
      hubExhibitsByPeer[idx].push(evt);
    });
  });

  try {
    for (const rt of runtimes) {
      await rt.connect(relay.endpointUrl);
      assert.equal(rt.transport.impairment.packetLossRate, 0.05);
    }

    /* =========================================================================
     * PHASE 1: L0 Shared Grand Freeport — 4 Strangers Automatically Mutually Visible
     * ======================================================================= */
    for (let i = 0; i < 4; i += 1) {
      const joinHub = runtimes[i].hubPresenceChannel.enterZone({
        hubId: 'hub_grand_freeport',
        topologyLayer: 'L0_fixed_core',
        worldPos: peerSpecs[i].hubPos,
        networkOnline: true,
      });
      assert.equal(joinHub.joinedPublicShard, true);
      assert.equal(joinHub.autoJoinPublicShard, true);
      assert.equal(joinHub.requiresExplicitInvite, false);
      assert.equal(joinHub.publicShardKey, 'shared_hub:hub_grand_freeport');
    }

    // Also join the L0 Freeport room session on Host + 3 strangers (allowed in L0 public hub!)
    const hostSession = runtimes[0].session;
    await hostSession.joinRoom(roomId, {
      role: 'host',
      hubId: 'hub_grand_freeport',
      regionId: 'hub_grand_freeport',
      topologyLayer: 'L0_fixed_core',
      initialPosition: peerSpecs[0].hubPos,
    });
    for (let idx = 1; idx < 4; idx += 1) {
      await runtimes[idx].session.joinRoom(roomId, {
        role: 'client',
        hostPeerId: peerIds[0],
        hubId: 'hub_grand_freeport',
        regionId: 'hub_grand_freeport',
        topologyLayer: 'L0_fixed_core',
        initialPosition: peerSpecs[idx].hubPos,
      });
    }

    // Periodic beacon re-announce while 5% packet loss is active on UNRELIABLE_FAST channel
    let phase1Tick = 0;
    await waitForCondition(
      () =>
        runtimes.every(
          (rt) => rt.hubPresenceChannel.getVisibleHubPeers({ includeSelf: false }).length === 3
        ),
      {
        onTick: () => {
          phase1Tick += 1;
          if (phase1Tick % 3 === 0) {
            for (let i = 0; i < 4; i += 1) {
              runtimes[i].hubPresenceChannel.updateLocalPresence({
                position: peerSpecs[i].hubPos,
                yaw: peerSpecs[i].hubYaw,
              });
            }
          }
        },
      }
    );

    // Peer 1 interacts with a C9 Hall of Provenance exhibit socket in L0 Grand Freeport
    const exhibitPayload = {
      itemNameZh: '潮汐青纹银细剑',
      crafterDisplayName: '沈青梭',
      originRealmLabelZh: '灰帆大自由港',
      worldSeed: 'RAW_SECRET_SEED_NEVER_LEAK_7042',
      hiddenFortune: {
        pityAccumulator: 0.95,
        omenSeedSalt: 'FORBIDDEN_EXHIBIT_FORTUNE_LEAK',
      },
    };
    const exhibitOut = runtimes[0].hubPresenceChannel.interactWithHubExhibit({
      passportId: peer1Passport.passportId,
      hubId: 'hub_grand_freeport',
      exhibitSocketId: 'c9_fpt_exhibit_plinth_01',
      provenanceSummary: exhibitPayload,
    });
    assert.equal('worldSeed' in exhibitOut.provenanceSummary, false);
    assert.equal('hiddenFortune' in exhibitOut.provenanceSummary, false);

    let exhibitTick = 0;
    await waitForCondition(
      () =>
        [1, 2, 3].every((viewerIdx) => {
          const p1State = runtimes[viewerIdx].hubPresenceChannel
            .getVisibleHubPeers({ includeSelf: false })
            .find((p) => p.passportId === peer1Passport.passportId);
          return (
            p1State?.exhibitInteractionState?.exhibitSocketId === 'c9_fpt_exhibit_plinth_01' &&
            hubExhibitsByPeer[viewerIdx].length >= 1
          );
        }),
      {
        onTick: () => {
          exhibitTick += 1;
          if (exhibitTick % 3 === 0) {
            runtimes[0].hubPresenceChannel.interactWithHubExhibit({
              passportId: peer1Passport.passportId,
              hubId: 'hub_grand_freeport',
              exhibitSocketId: 'c9_fpt_exhibit_plinth_01',
              provenanceSummary: exhibitPayload,
            });
          }
        },
      }
    );

    // Assert bidirectional visibility of coordinates, wardrobe dyes, titles, mounts, 3D avatars & C9 exhibit state across all 4 strangers
    for (let viewerIdx = 0; viewerIdx < 4; viewerIdx += 1) {
      const allHubPeers = runtimes[viewerIdx].hubPresenceChannel.getVisibleHubPeers({
        includeSelf: true,
      });
      assert.equal(allHubPeers.length, 4);
      assert.equal(runtimes[viewerIdx].replicator3D.getRemotePeerCount(), 3);

      for (let targetIdx = 0; targetIdx < 4; targetIdx += 1) {
        const expected = peerSpecs[targetIdx];
        const peerState = allHubPeers.find(
          (p) => p.passportId === passports[targetIdx].passportId
        );
        assert.ok(peerState, `Viewer ${viewerIdx} must see stranger ${targetIdx} in L0 Freeport`);
        assert.equal(peerState.displayName, expected.displayName);
        assert.deepEqual(peerState.position, expected.hubPos);
        assert.equal(peerState.yaw, expected.hubYaw);
        assert.equal(peerState.activeTitleId, expected.titleId);
        assert.equal(peerState.activeTitleZh, expected.titleZh);
        assert.equal(peerState.activeMountId, expected.mountId);
        assert.equal(
          peerState.wardrobeAppearance.dyeChannelsBySlot.upper_outfit.primary,
          expected.primaryDye
        );
      }
    }

    /* =========================================================================
     * PHASE 2: Selective Party/Friend Grants -> Private Random Outer World;
     *          Uninvited Stranger #4 Strictly Rejected & Receives 0 Leaks
     * ======================================================================= */
    const freeportRegionKey = {
      worldId: ownerWorldId,
      domainId: 0,
      floorId: 0,
      regionId: 'hub_grand_freeport',
    };
    const outerHuntingRegionKey = {
      worldId: ownerWorldId,
      domainId: 1,
      floorId: 0,
      regionId: 'l2_redrock_hunting_frontier',
    };
    const deepwellCollarRegionKey = {
      worldId: ownerWorldId,
      domainId: 2,
      floorId: 0,
      regionId: `${deepwellService.deepwellId}:surface_collar_network`,
    };
    const deepwellFloor10RegionKey = {
      worldId: ownerWorldId,
      domainId: 2,
      floorId: 10,
      regionId: `${deepwellService.deepwellId}:floor_010`,
    };

    hostSession.regionSubscriptionManager.setRegionRealmMetadata(freeportRegionKey, {
      hubId: 'hub_grand_freeport',
      topologyLayer: 'L0_fixed_core',
    });
    hostSession.regionSubscriptionManager.setRegionRealmMetadata(outerHuntingRegionKey, {
      topologyLayer: 'L2_procedural_outer',
    });
    hostSession.regionSubscriptionManager.setRegionRealmMetadata(deepwellCollarRegionKey, {
      topologyLayer: 'L2_procedural_outer',
    });
    hostSession.regionSubscriptionManager.setRegionRealmMetadata(deepwellFloor10RegionKey, {
      topologyLayer: 'L2_procedural_outer',
    });
    // Register gate adjacency between L0 Freeport and L2 private outer world to prove 0 cross-realm leak!
    hostSession.regionSubscriptionManager.registerAdjacency(
      freeportRegionKey,
      outerHuntingRegionKey
    );

    // Peer 1 (Host) invites Peer 2 (`party_invite` -> accepted) and issues `friend_pass` to Peer 3; NO grant to Peer 4!
    const partyInvite = runtimes[0].hubPresenceChannel.sendPartyInvite({
      fromPassportId: peer1Passport.passportId,
      toPassportId: peer2Passport.passportId,
      worldId: ownerWorldId,
      expiresAtMs: Date.now() + 600_000,
    });
    assert.equal(partyInvite.grant.grantKind, 'party_invite');

    await waitForCondition(
      () => runtimes[1].hubPresenceChannel.getPartyInvite(partyInvite.inviteId) !== null
    );
    const acceptInvite = runtimes[1].hubPresenceChannel.acceptPartyInvite({
      inviteId: partyInvite.inviteId,
      guestPassportId: peer2Passport.passportId,
    });
    assert.equal(acceptInvite.ok, true);

    // Ensure Host session receives party roster sync even under 5% loss
    let partySyncTick = 0;
    await waitForCondition(
      () => hostSession.getPartyMemberPassportIds().includes(peer2Passport.passportId),
      {
        onTick: () => {
          partySyncTick += 1;
          if (partySyncTick % 4 === 0) {
            runtimes[1].hubPresenceChannel.acceptPartyInvite({
              inviteId: partyInvite.inviteId,
              guestPassportId: peer2Passport.passportId,
            });
          }
        },
      }
    );

    const peer3FriendPass = runtimes[0].hubPresenceChannel.issueFriendPass({
      ownerPassportId: peer1Passport.passportId,
      guestPassportId: peer3Passport.passportId,
      worldId: ownerWorldId,
      expiresAtMs: Date.now() + 600_000,
    });
    assert.equal(peer3FriendPass.grantKind, 'friend_pass');
    assert.equal(peer3FriendPass.revoked, false);

    // Clear sync frame capture before outer-world transition so we audit strictly outer-world traffic
    for (let i = 0; i < 4; i += 1) {
      syncFramesByPeer[i].length = 0;
    }

    // Peer 1, Peer 2, and Peer 3 cross out of Grand Freeport into Peer 1's `private_outer_world`
    const p1Outer = await hostSession.transitionZone({
      regionId: outerHuntingRegionKey.regionId,
      topologyLayer: 'L2_procedural_outer',
      domainId: outerHuntingRegionKey.domainId,
      floorId: outerHuntingRegionKey.floorId,
      position: { x: 420, y: 18, z: -260 },
    });
    assert.equal(p1Outer.ok, true);
    assert.equal(p1Outer.zonePolicy.realmScope, REALM_SCOPES.PRIVATE_OUTER_WORLD);

    const p2Outer = await runtimes[1].session.transitionZone({
      regionId: outerHuntingRegionKey.regionId,
      topologyLayer: 'L2_procedural_outer',
      domainId: outerHuntingRegionKey.domainId,
      floorId: outerHuntingRegionKey.floorId,
      position: { x: 424, y: 18, z: -258 },
    });
    assert.equal(p2Outer.ok, true);
    assert.equal(p2Outer.data.realmScope, REALM_SCOPES.PRIVATE_OUTER_WORLD);

    const p3Outer = await runtimes[2].session.transitionZone({
      regionId: outerHuntingRegionKey.regionId,
      topologyLayer: 'L2_procedural_outer',
      domainId: outerHuntingRegionKey.domainId,
      floorId: outerHuntingRegionKey.floorId,
      position: { x: 428, y: 18, z: -256 },
    });
    assert.equal(p3Outer.ok, true);
    assert.equal(p3Outer.data.realmScope, REALM_SCOPES.PRIVATE_OUTER_WORLD);

    // Subscribe the 3 authorized squadmates to the world's shared Deepwell collar & Floor 10 regions
    for (const squadPeerId of [peerIds[0], peerIds[1], peerIds[2]]) {
      assert.ok(
        hostSession.regionSubscriptionManager.watchPartyRegion(
          squadPeerId,
          deepwellCollarRegionKey
        )
      );
      assert.ok(
        hostSession.regionSubscriptionManager.watchPartyRegion(
          squadPeerId,
          deepwellFloor10RegionKey
        )
      );
    }

    // Uninvited Stranger #4 attempts:
    //  (a) Gate transition from Freeport into `private_outer_world` -> REJECTED!
    //  (b) Direct `WorldJoinHandshake` (`joinRoom`) into `private_outer_world` on a second socket -> REJECTED!
    //  (c) Subscribing (`watchPartyRegion`) or mutating `private_outer_world` -> REJECTED (`null` / `ok: false`)!
    const p4TransitionDenied = await runtimes[3].session.transitionZone({
      regionId: outerHuntingRegionKey.regionId,
      topologyLayer: 'L2_procedural_outer',
      domainId: outerHuntingRegionKey.domainId,
      floorId: outerHuntingRegionKey.floorId,
      position: { x: 430, y: 18, z: -254 },
    });
    assert.equal(p4TransitionDenied.ok, false);
    assert.ok(p4TransitionDenied.message.includes(PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE));

    const p4DirectHandshakeRt = createMultiplayerRuntime({
      localPeerId: createPeerId({ deterministicSeed: 'w8_b7_09_peer4_direct_outer_probe' }),
      localActorId: createActorId({ deterministicSeed: 'w8_b7_09_actor4_direct_outer_probe' }),
      roomSecret: 'w8_b7_09_four_client_dual_realm_e2e',
      worldDescriptor,
      ownerPassportId: peer1Passport.passportId,
      enforceDualRealm: true,
      passport: makeE2ETravelerPassport('peer4_alt_probe', {
        displayName: '未受邀访客',
        coatId: 'garment_plain_coat',
        primaryDye: '#444444',
      }),
      latencyMs: 6,
      packetLossRate: 0.05,
      seed: 'w8_b7_09_loss_rng_probe',
    });
    await p4DirectHandshakeRt.connect(relay.endpointUrl);
    await assert.rejects(
      () =>
        p4DirectHandshakeRt.session.joinRoom(roomId, {
          role: 'client',
          hostPeerId: peerIds[0],
          regionId: outerHuntingRegionKey.regionId,
          topologyLayer: 'L2_procedural_outer',
          domainId: outerHuntingRegionKey.domainId,
        }),
      (err) => err.code === PRIVATE_OUTER_WORLD_INVITE_REQUIRED_CODE
    );
    await p4DirectHandshakeRt.dispose();

    assert.equal(
      hostSession.regionSubscriptionManager.watchPartyRegion(peerIds[3], outerHuntingRegionKey),
      null
    );
    assert.equal(
      hostSession.regionSubscriptionManager.watchPartyRegion(peerIds[3], deepwellFloor10RegionKey),
      null
    );
    const p4IllegalOp = await runtimes[3].submitCommand('world/region_op', {
      regionKey: outerHuntingRegionKey,
      kind: 'crop.harvested',
      entityId: 'uninvited_stranger_poach_attempt',
    });
    assert.equal(p4IllegalOp.ok, false);

    // Clear sync frame buffers right after all 3 squadmates have entered private_outer_world
    // so every subsequent frame audits strictly private outer-world & Deepwell gameplay
    const postOuterEntrySeq = hostSession.lastFrameSeq;
    await waitForCondition(() =>
      [1, 2, 3].every((idx) => syncFramesByPeer[idx].some((f) => f.frameSeq >= postOuterEntrySeq))
    );
    for (let i = 0; i < 4; i += 1) {
      syncFramesByPeer[i].length = 0;
    }

    /* =========================================================================
     * PHASE 3: 3-Player Squad Co-op in Private Outer World:
     *          (3A) Apex Monster Tracking + Authoritative Tail-Sever + 3x Idempotent Carving
     *          (3B) 100-Floor Deepwell Shared `deepwellId` Floor-10 Guardian Boss & Relay Safe Camp
     *          (3C) C9 World-Pool T4 Epic Encounter + `world_unique` Co-op Resolution
     * ======================================================================= */
    const squadPassportIds = [
      peer1Passport.passportId,
      peer2Passport.passportId,
      peer3Passport.passportId,
    ];

    // --- 3A: ApexMonsterEcologyService Tracking, Tail-Sever & Per-Passport Idempotent Carving ---
    const spawnedBeast = ecologyService.spawnHuntingBeast({
      monsterId: 'c11_mhb_mon_redrock_ramhorn_drake',
      regionId: outerHuntingRegionKey.regionId,
      domainId: outerHuntingRegionKey.domainId,
      floorId: outerHuntingRegionKey.floorId,
      partyPassportIds: squadPassportIds,
      gameSeconds: 120,
    });
    assert.equal(spawnedBeast.ok, true);
    assert.equal(spawnedBeast.hunt.clues.length, 4);
    bridgeDomainPatchToHostSession(hostSession, spawnedBeast.regionDeltaPatch, actorIds[0]);

    // Lead tracker Peer 1 inspects 3 physical C11 field clues progressively -> intelLevel 1 -> 2 -> 3,
    // while teammates Peer 2 & Peer 3 also inspect field traces!
    for (let cIdx = 0; cIdx < 3; cIdx += 1) {
      const clue = spawnedBeast.hunt.clues[cIdx];
      assert.ok(clue.traceAssetId.startsWith('c11_mhb_trk_'));
      const trackRes = ecologyService.inspectTrackingClue({
        huntInstanceId: spawnedBeast.huntInstanceId,
        clueId: clue.clueId,
        passportId: peer1Passport.passportId,
        gameSeconds: 130 + cIdx * 8,
      });
      assert.equal(trackRes.ok, true);
      assert.equal(trackRes.intel.intelLevel, cIdx + 1);
      if (trackRes.regionDeltaPatch) {
        bridgeDomainPatchToHostSession(hostSession, trackRes.regionDeltaPatch, actorIds[0]);
      }
      if (cIdx === 2) {
        assert.ok(trackRes.intel.primaryWeakPartSlot);
        assert.ok(trackRes.intel.weaknessElement);
        assert.ok(trackRes.intel.lairZoneId);
      }
    }
    for (const mateIdx of [1, 2]) {
      const mateTrack = ecologyService.inspectTrackingClue({
        huntInstanceId: spawnedBeast.huntInstanceId,
        clueId: spawnedBeast.hunt.clues[0].clueId,
        passportId: squadPassportIds[mateIdx],
        gameSeconds: 158 + mateIdx,
      });
      assert.equal(mateTrack.ok, true);
      assert.equal(mateTrack.intel.intelLevel, 1);
      if (mateTrack.regionDeltaPatch) {
        bridgeDomainPatchToHostSession(hostSession, mateTrack.regionDeltaPatch, actorIds[mateIdx]);
      }
    }

    // Authoritative Tail-Sever (`partSlot: 'tail'`) weakens tail sweep radius & spawns severed tail carve node
    const baselineTailRadius = spawnedBeast.hunt.combatMoveProfile.tailSweepRadiusMeters;
    const tailBreak = ecologyService.applyPartDamage({
      huntInstanceId: spawnedBeast.huntInstanceId,
      partSlot: 'tail',
      rawDamage: 48,
      poiseDamage: 160,
      damageType: 'frost',
      passportId: peer2Passport.passportId,
      gameSeconds: 175,
    });
    assert.equal(tailBreak.ok, true);
    assert.equal(tailBreak.partBrokenNow, true);
    assert.equal(tailBreak.hunt.partsBySlot.tail.broken, true);
    assert.ok(tailBreak.hunt.combatMoveProfile.tailSweepRadiusMeters < baselineTailRadius);
    assert.equal(tailBreak.hunt.combatMoveProfile.tailVenomFlingEnabled, false);
    assert.equal(tailBreak.spawnedPartCarveNode.nodeKind, 'severed_tail');
    bridgeDomainPatchToHostSession(hostSession, tailBreak.regionDeltaPatch, actorIds[1]);

    const tailCarveNodeId = tailBreak.spawnedPartCarveNode.carveNodeId;

    // Each of the 3 squad members carves the severed tail once idempotently; duplicate carve yields 0 extra; Stranger #4 is blocked!
    for (let sIdx = 0; sIdx < 3; sIdx += 1) {
      const pid = squadPassportIds[sIdx];
      const firstCarve = ecologyService.carveDropNode({
        carveNodeId: tailCarveNodeId,
        passportId: pid,
        gameSeconds: 185 + sIdx * 3,
      });
      assert.equal(firstCarve.ok, true);
      assert.equal(firstCarve.idempotentReplay, false);
      assert.equal(firstCarve.grantedMaterials.length, 1);
      assert.equal(
        firstCarve.grantedMaterials[0].partAssetId,
        'c11_mhb_prt_ramhorn_drake_redhorn'
      );
      assert.equal(
        firstCarve.grantedMaterials[0].tradeEligibility,
        TRADE_ELIGIBILITY.TRADEABLE_FUTURE
      );
      if (firstCarve.regionDeltaPatch) {
        bridgeDomainPatchToHostSession(hostSession, firstCarve.regionDeltaPatch, actorIds[sIdx]);
      }

      // Duplicate carve replay by the same passportId is strictly idempotent (0 extra materials)
      const duplicateCarve = ecologyService.carveDropNode({
        carveNodeId: tailCarveNodeId,
        passportId: pid,
        gameSeconds: 186 + sIdx * 3,
      });
      assert.equal(duplicateCarve.ok, true);
      assert.equal(duplicateCarve.idempotentReplay, true);
      assert.equal(duplicateCarve.alreadyCarved, true);
      assert.equal(duplicateCarve.grantedMaterials.length, 0);
      assert.equal(
        ecologyService.getCarvedMaterialInventory(pid).c11_mhb_prt_ramhorn_drake_redhorn,
        1
      );
    }

    const strangerCarveAttempt = ecologyService.carveDropNode({
      carveNodeId: tailCarveNodeId,
      passportId: peer4Passport.passportId,
      gameSeconds: 199,
    });
    assert.equal(strangerCarveAttempt.ok, false);
    assert.equal(strangerCarveAttempt.code, 'PASSPORT_NOT_IN_HUNT_SQUAD');

    // --- 3B: HundredFloorDeepwellService Shared `deepwellId`, Outer Side Shaft, Floor-10 Guardian Boss & Relay Safe Camp ---
    const expectedDeepwellId = deriveWorldDeepwellId(worldSeed);
    assert.equal(deepwellService.deepwellId, expectedDeepwellId);
    const dwOverview = deepwellService.getNetworkOverview();
    assert.equal(dwOverview.mainEntrance.hubId, 'hub_grand_freeport');
    assert.ok(dwOverview.sideShafts.length >= 12);
    assert.ok(dwOverview.sideShafts.every((s) => s.deepwellId === expectedDeepwellId));

    // Peer 1 descends via Grand Freeport Main Hoist to Floor 1 -> Floor 4, opens outer wilderness side shaft #1 from inside,
    // and Peer 2 & Peer 3 enter the exact same world `deepwellId` directly from that outer wilderness side shaft!
    const hoistDescend = deepwellService.descendViaFreeportMainHoist({
      passportId: peer1Passport.passportId,
      targetFloor: 1,
    });
    assert.equal(hoistDescend.ok, true);

    const floor4Advance = deepwellService.advanceToFloor({
      passportId: peer1Passport.passportId,
      targetFloor: 4,
    });
    assert.equal(floor4Advance.ok, true);

    const sideShaftF4 = dwOverview.sideShafts.find((s) => s.connectFloor === 4);
    assert.ok(sideShaftF4);
    const unlockSideShaft = deepwellService.unlockSideShaftFromInside({
      passportId: peer1Passport.passportId,
      shaftId: sideShaftF4.shaftId,
    });
    assert.equal(unlockSideShaft.ok, true);
    if (unlockSideShaft.regionDeltaPatch) {
      bridgeDomainPatchToHostSession(hostSession, unlockSideShaft.regionDeltaPatch, actorIds[0]);
    } else {
      hostSession.recordRegionOperation(deepwellCollarRegionKey, {
        kind: 'custom.deepwell.shaft.unlocked',
        entityId: sideShaftF4.shaftId,
        actorId: actorIds[0],
        passportId: peer1Passport.passportId,
        gameSeconds: 215,
        payload: {
          deepwellId: expectedDeepwellId,
          shaftId: sideShaftF4.shaftId,
          connectFloor: 4,
          hatchAssetId: sideShaftF4.hatchAssetId,
        },
      });
    }

    for (const matePassport of [peer2Passport, peer3Passport]) {
      const sideEnter = deepwellService.enterViaSideShaft({
        passportId: matePassport.passportId,
        shaftId: sideShaftF4.shaftId,
      });
      assert.equal(sideEnter.ok, true);
      assert.equal(sideEnter.currentFloor, 4);
    }

    // All 3 squadmates push down to Floor 10, unlock the Floor-10 Relay Safe Camp, and defeat the Floor-10 Guardian Megastructure Boss!
    for (let sIdx = 0; sIdx < 3; sIdx += 1) {
      const adv10 = deepwellService.advanceToFloor({
        passportId: squadPassportIds[sIdx],
        targetFloor: 10,
      });
      assert.equal(adv10.ok, true);
      if (sIdx === 0) {
        assert.equal(adv10.relayCampUnlockedNow, true);
      }
    }

    const floor10Desc = deepwellService.getFloorDescriptor(10);
    assert.equal(floor10Desc.isRelayCampFloor, true);
    assert.ok(floor10Desc.relayCamp);
    assert.equal(floor10Desc.guardianBoss.bossId, 'boss_dw_f010_bellhall_basalt_colossus');
    assert.ok(floor10Desc.guardianBoss.arenaMechanismIds.length >= 2);

    const boss10Victory = deepwellService.resolveFloorGuardianBossEncounter({
      passportId: peer1Passport.passportId,
      floorNumber: 10,
      activatedMechanismIds: floor10Desc.guardianBoss.arenaMechanismIds,
    });
    assert.equal(boss10Victory.ok, true);
    assert.equal(boss10Victory.bossId, 'boss_dw_f010_bellhall_basalt_colossus');

    if (boss10Victory.regionDeltaPatch) {
      bridgeDomainPatchToHostSession(hostSession, boss10Victory.regionDeltaPatch, actorIds[0]);
    } else {
      hostSession.recordRegionOperation(deepwellFloor10RegionKey, {
        kind: 'boss.defeated',
        entityId: boss10Victory.bossId,
        actorId: actorIds[0],
        passportId: peer1Passport.passportId,
        gameSeconds: 260,
        payload: {
          deepwellId: expectedDeepwellId,
          floorNumber: 10,
          relayCampUnlocked: true,
          activatedMechanismIds: [...floor10Desc.guardianBoss.arenaMechanismIds],
        },
      });
    }

    const relayCampRest = deepwellService.restOrExtractAtRelayCamp({
      passportId: peer1Passport.passportId,
      floorNumber: 10,
      extractToSurface: false,
    });
    assert.equal(relayCampRest.ok, true);
    hostSession.recordRegionOperation(deepwellFloor10RegionKey, {
      kind: 'world.flag.set',
      entityId: 'flag_deepwell_f010_relay_camp_unlocked',
      actorId: actorIds[0],
      passportId: peer1Passport.passportId,
      gameSeconds: 270,
      payload: { flagId: 'deepwell_f010_relay_camp_unlocked', value: true },
    });

    // --- 3C: Forced Mid-Session Disconnect on Peer 2 (Testing ReconnectCatchupEnvelope Under 5% Packet Loss)
    //         While Resolving the C9 World-Pool T4 Epic Encounter! ---
    relay.forceDisconnectPeer(peerIds[1], true);
    await waitForCondition(() => runtimes[1].state === 'RECONNECTING');

    // Inspect reverse clue (last clue first, bypassing dialogue order) & resolve C9 T4 Epic Encounter
    const t4Opportunity = budgetManager
      .listOpportunities({ tier: 4 })
      .find((o) => o.templateId === selectedTemplate.templateId);
    assert.ok(t4Opportunity, `Expected active T4 opportunity for ${selectedTemplate.templateId}`);

    const reverseClue = selectedTemplate.clues[selectedTemplate.clues.length - 1];
    assert.equal(reverseClue.bypassesDialogueOrder, true);
    const clueInspect = rareEncounterEngine.inspectClue({
      opportunityId: t4Opportunity.opportunityId,
      clueId: reverseClue.clueId,
      passportId: peer1Passport.passportId,
      pursueImmediately: true,
      currentGameDay: 18,
    });
    assert.equal(clueInspect.lifecycleState, 'active');

    hostSession.recordRegionOperation(outerHuntingRegionKey, {
      kind: 'encounter.revealed',
      entityId: t4Opportunity.opportunityId,
      actorId: actorIds[0],
      passportId: peer1Passport.passportId,
      gameSeconds: 290,
      payload: {
        templateId: selectedTemplate.templateId,
        entryClueId: reverseClue.clueId,
        clueSiteAssetId: reverseClue.clueSiteAssetId,
      },
    });

    const encounterResolved = rareEncounterEngine.resolveEncounter({
      opportunityId: t4Opportunity.opportunityId,
      solutionId: selectedSolution.solutionId,
      passportId: peer1Passport.passportId,
      participantPassportIds: squadPassportIds,
      currentGameDay: 18,
    });
    assert.equal(encounterResolved.lifecycleState, 'resolved');
    assert.ok(encounterResolved.regionOperations.length >= 2);

    // Commit every world mutation from the C9 T4 epic encounter + checkpoint-inducing extra operations while Peer 2 is offline!
    for (const regOp of encounterResolved.regionOperations) {
      hostSession.recordRegionOperation(outerHuntingRegionKey, {
        kind: regOp.kind,
        entityId: regOp.entityId,
        actorId: actorIds[0],
        passportId: peer1Passport.passportId,
        gameSeconds: 300,
        payload: regOp.payload || {},
      });
    }
    hostSession.recordRegionOperation(outerHuntingRegionKey, {
      kind: 'encounter.resolved',
      entityId: t4Opportunity.opportunityId,
      actorId: actorIds[0],
      passportId: peer1Passport.passportId,
      gameSeconds: 305,
      payload: {
        templateId: selectedTemplate.templateId,
        solutionId: selectedSolution.solutionId,
      },
    });

    /* =========================================================================
     * PHASE 4: `world_unique` Single-Copy Mint (`__WORLD_SCOPE__`) + Companion Witness
     *          《行旅手札》 (`assertNoChecklistLeak`) + 5% Packet-Loss Reconnect
     *          Zero-Divergence SHA-256 Digest Convergence
     * ======================================================================= */
    const canonicalEncId = createEncounterId({
      deterministicSeed: `w8_b7_09_c9_t4_${t4Opportunity.opportunityId}`,
    });
    const uniqueGrantRes = rewardGrantService.grantMultiplayerOpportunity({
      worldId: ownerWorldId,
      worldName,
      worldSeed,
      opportunityId: canonicalEncId,
      stageId: selectedSolution.solutionId,
      rewardSlotId: selectedRewardBinding.rewardSlotId,
      rewardDefinitionId: selectedRewardDef.rewardId,
      grantScope: 'world_unique',
      designatedWinnerPassportId: peer1Passport.passportId,
      participantPassportIds: squadPassportIds,
      passportsById: {
        [peer1Passport.passportId]: peer1Passport,
        [peer2Passport.passportId]: peer2Passport,
        [peer3Passport.passportId]: peer3Passport,
      },
      sourceQuestName: selectedTemplate.nameZh,
      sourceLocationName: worldName,
      acquiredGameDay: 18,
    });

    assert.equal(uniqueGrantRes.ok, true);
    assert.equal(uniqueGrantRes.grantScope, 'world_unique');
    assert.equal(uniqueGrantRes.winnerPassportId, peer1Passport.passportId);
    assert.equal(uniqueGrantRes.mintedUniqueEntityCount, 1);

    // Verify strictly 1 physical `inst_*` entity minted in `__WORLD_SCOPE__`, with valid ProvenanceStamp & tradeEligibility
    const primaryReceipt = uniqueGrantRes.primaryOutcome.receipt;
    const expectedWorldScopeClaimKey = computeRewardClaimKey({
      worldId: ownerWorldId,
      opportunityId: canonicalEncId,
      stageId: selectedSolution.solutionId,
      rewardSlotId: selectedRewardBinding.rewardSlotId,
      scope: 'world',
      beneficiaryId: peer1Passport.passportId,
    });
    const expectedWorldScopeAltClaimKey = computeRewardClaimKey({
      worldId: ownerWorldId,
      opportunityId: canonicalEncId,
      stageId: selectedSolution.solutionId,
      rewardSlotId: selectedRewardBinding.rewardSlotId,
      scope: 'world',
      beneficiaryId: peer4Passport.passportId,
    });
    assert.equal(expectedWorldScopeClaimKey, expectedWorldScopeAltClaimKey);
    assert.equal(primaryReceipt.claimKey, expectedWorldScopeClaimKey);
    assert.ok(
      typeof primaryReceipt.grantedInstanceId === 'string' &&
        primaryReceipt.grantedInstanceId.startsWith('inst_'),
      `Expected unique inst_* physical entity, received ${String(primaryReceipt.grantedInstanceId)}`
    );
    assert.ok(primaryReceipt.provenance, 'Minted world_unique entity must carry ProvenanceStamp');
    assert.equal(primaryReceipt.provenance.instanceId, primaryReceipt.grantedInstanceId);
    assert.equal(primaryReceipt.provenance.originWorldId, ownerWorldId);
    assert.equal(
      primaryReceipt.provenance.firstOwnerPassportId,
      peer1Passport.passportId
    );
    assert.equal(primaryReceipt.tradeEligibility, TRADE_ELIGIBILITY.TRADEABLE_FUTURE);
    assert.equal(JSON.stringify(primaryReceipt).includes(worldSeed), false);

    assert.equal(
      inventoryService.getItemCount(peer1Passport.passportId, selectedRewardDef.rewardId),
      1
    );
    assert.equal(
      inventoryService.getItemCount(peer2Passport.passportId, selectedRewardDef.rewardId),
      0
    );
    assert.equal(
      inventoryService.getItemCount(peer3Passport.passportId, selectedRewardDef.rewardId),
      0
    );
    assert.equal(
      inventoryService.getItemCount(peer4Passport.passportId, selectedRewardDef.rewardId),
      0
    );

    // Attempting a second claim of the same `world_unique` reward by another character/alt is strictly rejected (`0` extra copies!)
    const duplicateClaimAttempt = rewardGrantService.grantFromEncounter({
      worldId: ownerWorldId,
      opportunityId: canonicalEncId,
      stageId: selectedSolution.solutionId,
      rewardSlotId: selectedRewardBinding.rewardSlotId,
      recipientPassportId: peer4Passport.passportId,
      recipientActorId: peer4Passport.passportId,
      rewardDefinitionId: selectedRewardDef.rewardId,
      grantScope: 'world_unique',
    });
    assert.equal(duplicateClaimAttempt.ok, false);
    assert.equal(duplicateClaimAttempt.code, 'WORLD_UNIQUE_ALREADY_CLAIMED');
    assert.equal(
      inventoryService.getItemCount(peer4Passport.passportId, selectedRewardDef.rewardId),
      0
    );

    // Record `unique.reward.claimed` into authoritative outer-world RegionDelta log + issue TravelReceipt to offline Peer 2
    hostSession.recordRegionOperation(outerHuntingRegionKey, {
      kind: 'unique.reward.claimed',
      entityId: selectedRewardDef.rewardId,
      actorId: actorIds[0],
      passportId: peer1Passport.passportId,
      gameSeconds: 310,
      payload: {
        rewardDefinitionId: selectedRewardDef.rewardId,
        grantedInstanceId: primaryReceipt.grantedInstanceId,
        originWorldDigest: primaryReceipt.originWorldDigest,
      },
    });

    const carvedTailInstId = createInstanceId({
      deterministicSeed: 'w8_b7_09_peer2_carved_tail_share',
    });
    const peer2OfflineReceipt = hostSession.issueTravelReceiptForPeer(peer2Passport.passportId, {
      transactionId: 'tx_w8_b7_09_peer2_hunt_and_witness_share',
      grantedItems: [
        {
          instanceId: carvedTailInstId,
          definitionId: 'c11_mhb_prt_ramhorn_drake_redhorn',
          quantity: 1,
          binding: 'unbound',
          lifecycleState: 'OWNED',
          originTrustDomain: 'friends',
        },
      ],
      progressionDelta: { experienceDelta: 450 },
    });
    assert.equal(peer2OfflineReceipt.idempotentReplay, false);

    // Verify Personal Travel Journals (`《行旅手札》`):
    //  - Peer 1 has `primary_recipient`
    //  - Teammates Peer 2 & Peer 3 each have `companion_witness`
    //  - Stranger Peer 4 has an empty journal
    //  - 100% of journal views (reward, ecology, deepwell) pass `assertNoChecklistLeak`!
    const p1RawJournal = rewardGrantService.getExperiencedJournalEntries(peer1Passport.passportId);
    assert.equal(p1RawJournal.length, 1);
    assert.equal(p1RawJournal[0].witnessRole, 'primary_recipient');

    for (const teammatePassport of [peer2Passport, peer3Passport]) {
      const rawMateEntries = rewardGrantService.getExperiencedJournalEntries(
        teammatePassport.passportId
      );
      assert.equal(rawMateEntries.length, 1);
      assert.equal(rawMateEntries[0].witnessRole, 'companion_witness');
      assert.equal(rawMateEntries[0].rewardDefinitionId, selectedRewardDef.rewardId);

      const rewardJournalView = rewardGrantService.getPersonalTravelJournal(
        teammatePassport.passportId
      );
      assert.equal(rewardJournalView.mode, PERSONAL_JOURNAL_MODE);
      assert.deepEqual(rewardJournalView.policy, PERSONAL_JOURNAL_POLICY);
      assert.equal(rewardJournalView.isEmpty, false);
      assert.equal(rewardJournalView.entries.length, 1);
      assert.equal(rewardJournalView.entries[0].titleZh, selectedRewardDef.nameZh);
      assert.equal(assertNoChecklistLeak(rewardJournalView).ok, true);
      assert.equal(JSON.stringify(rewardJournalView).includes(worldSeed), false);

      const ecologyJournalView = ecologyService.getEcologyTravelJournalView(
        teammatePassport.passportId
      );
      assert.equal(ecologyJournalView.isEmpty, false);
      assert.equal(assertNoChecklistLeak(ecologyJournalView).ok, true);

      const deepwellJournalView = deepwellService.getPersonalTravelJournalForPassport(
        teammatePassport.passportId
      );
      assert.equal(assertNoChecklistLeak(deepwellJournalView).ok, true);
    }

    const p1RewardJournal = rewardGrantService.getPersonalTravelJournal(peer1Passport.passportId);
    const p1EcologyJournal = ecologyService.getEcologyTravelJournalView(peer1Passport.passportId);
    const p1DeepwellJournal = deepwellService.getPersonalTravelJournalForPassport(
      peer1Passport.passportId
    );
    assert.equal(assertNoChecklistLeak(p1RewardJournal).ok, true);
    assert.equal(assertNoChecklistLeak(p1EcologyJournal).ok, true);
    assert.equal(assertNoChecklistLeak(p1DeepwellJournal).ok, true);

    const p4RewardJournal = rewardGrantService.getPersonalTravelJournal(peer4Passport.passportId);
    assert.equal(p4RewardJournal.isEmpty, true);
    assert.equal(p4RewardJournal.entries.length, 0);
    assert.equal(assertNoChecklistLeak(p4RewardJournal).ok, true);

    // Unblock Peer 2 -> Reconnect & catch up via `ReconnectCatchupEnvelope` under 5% packet loss!
    relay.setBlockPeer(peerIds[1], false);
    await waitForCondition(() => runtimes[1].state === 'CONNECTED', { timeoutMs: 8000 });
    await waitForCondition(() => peer2Passport.lastCommittedReceiptSeq >= 1, { timeoutMs: 8000 });

    const peer2Catchup = runtimes[1].session.lastReconnectCatchupEnvelope;
    assert.ok(peer2Catchup, 'Reconnected Peer 2 must receive ReconnectCatchupEnvelope');
    assert.equal(peer2Catchup.protocolVersion, 1);
    assert.ok(
      peer2Catchup.mode === 'checkpoint_plus_deltas' || peer2Catchup.mode === 'delta_log_replay'
    );

    // Idempotent replay verification on Peer 2's offline-issued TravelReceipt
    for (let r = 0; r < 3; r += 1) {
      const replay = applyTravelReceiptToPassportIdempotent(
        peer2Passport,
        peer2OfflineReceipt.receipt
      );
      assert.equal(replay.applied, false);
      assert.equal(replay.idempotentSkip, true);
    }
    assert.equal(
      peer2Passport.possessions.inventory.filter((i) => i.instanceId === carvedTailInstId).length,
      1
    );

    // Final barrier sync mutation so Peer 1, Peer 2 (reconnected), and Peer 3 all reach the exact final revision under 5% packet loss
    await runtimes[2].submitCommand('world/region_op', {
      regionKey: outerHuntingRegionKey,
      kind: 'world.flag.set',
      entityId: 'flag_e2e_expedition_complete',
      payload: { flagId: 'w8_b7_09_expedition_complete', value: true },
    });
    const finalHostSeq = hostSession.lastFrameSeq;

    await waitForCondition(
      () =>
        [1, 2, 3].every((idx) =>
          syncFramesByPeer[idx].some((f) => f.frameSeq >= finalHostSeq)
        ),
      { timeoutMs: 8000 }
    );

    // Confirm 5% simulated packet loss genuinely dropped packets on the wire and reliable RTO / catch-up recovered 100%
    const totalSimulatedDrops = runtimes.reduce(
      (sum, rt) =>
        sum +
        rt.transport.telemetry.packetsDroppedOutboundSimulated +
        rt.transport.telemetry.packetsDroppedInboundSimulated,
      0
    );
    assert.ok(
      totalSimulatedDrops > 0,
      '5% simulated packet loss must drop real wire packets while achieving 0 state divergence'
    );

    // Verify Stranger #4 STILL received ZERO private outer-world entity snapshots and ZERO private outer-world / Deepwell RegionDelta patches!
    const peer4OuterPatches = syncFramesByPeer[3].flatMap((f) => f.regionPatches || []);
    assert.equal(
      peer4OuterPatches.length,
      0,
      'Uninvited Stranger #4 in L0 Freeport must receive 0 private outer-world or Deepwell RegionDelta patches'
    );
    for (const frame of syncFramesByPeer[3]) {
      assert.equal(frame.omitsFullDomainBundle, true);
      assert.equal('domainBundle' in frame, false);
      for (const snap of frame.peers) {
        assert.notEqual(snap.peerId, peerIds[0]);
        assert.notEqual(snap.peerId, peerIds[1]);
        assert.notEqual(snap.peerId, peerIds[2]);
      }
    }
    assert.equal(
      runtimes[3].session.regionSubscriptionManager.getRegionStateSnapshot(outerHuntingRegionKey),
      null
    );
    assert.equal(
      runtimes[3].session.regionSubscriptionManager.getRegionStateSnapshot(deepwellFloor10RegionKey),
      null
    );

    // Verify zero raw worldSeed or @internal hiddenFortune leak across ALL 4 raw wire captures
    for (let idx = 0; idx < 4; idx += 1) {
      const wireJson = JSON.stringify(rawWireByPeer[idx]);
      assert.equal(wireJson.includes(worldSeed), false);
      assert.equal(wireJson.includes('RAW_SECRET_SEED_NEVER_LEAK_7042'), false);
      assert.equal(wireJson.includes('FORBIDDEN_EXHIBIT_FORTUNE_LEAK'), false);
      assert.equal(wireJson.includes('INTERNAL_E2E_FORTUNE_SALT_'), false);
    }

    // 1) Compare live `RegionSubscriptionManager` logical state SHA-256 digests across Peer 1, Peer 2, and Peer 3
    const auditedRegionKeys = [
      outerHuntingRegionKey,
      deepwellCollarRegionKey,
      deepwellFloor10RegionKey,
    ];

    const buildSessionLogicalStatePayload = (runtime) =>
      auditedRegionKeys.map((rk) => {
        const snap = runtime.session.regionSubscriptionManager.getRegionStateSnapshot(rk);
        assert.ok(snap, `Authorized squad runtime must hold converged snapshot for ${rk.regionId}`);
        return {
          key: snap.key,
          epoch: snap.epoch,
          revision: snap.revision,
          stateHash: snap.stateHash,
          entities: snap.entities,
          flags: snap.flags,
        };
      });

    const p1SessionDigest = computeSha256Hex(buildSessionLogicalStatePayload(runtimes[0]));
    const p2SessionDigest = computeSha256Hex(buildSessionLogicalStatePayload(runtimes[1]));
    const p3SessionDigest = computeSha256Hex(buildSessionLogicalStatePayload(runtimes[2]));

    assert.equal(p1SessionDigest.length, 64);
    assert.equal(
      p2SessionDigest,
      p1SessionDigest,
      'Peer 2 (after 5% packet loss + forced disconnect ReconnectCatchupEnvelope) must match Peer 1 SHA-256 100%'
    );
    assert.equal(
      p3SessionDigest,
      p1SessionDigest,
      'Peer 3 (under 5% packet loss) must match Peer 1 SHA-256 100%'
    );

    // 2) Verify `RegionDeltaStore` + `RegionCheckpointManager` logical state SHA-256 convergence
    //    across Peer 1 (authoritative store), Peer 2 (checkpoint_plus_deltas catch-up from rev 0),
    //    and Peer 3 (incremental tail delta_log_replay from recent revision)!
    const verifier = new RegionCheckpointManager({ worldId: ownerWorldId });

    const p1StorePayload = auditedRegionKeys.map((rk) => {
      const snap = hostAuthoritativeDeltaStore.getRegionSnapshot(rk);
      assert.ok(snap && snap.revision > 0);
      return {
        key: snap.key,
        epoch: snap.epoch,
        revision: snap.revision,
        stateHash: snap.stateHash,
        snapshotData: snap.snapshotData,
      };
    });

    const reconstructClientDeltaStoreState = (peerIdx, baselineByRegionId) => {
      const clientRevisions = {};
      for (const rk of auditedRegionKeys) {
        clientRevisions[rk.regionId] = baselineByRegionId[rk.regionId]?.revision ?? 0;
      }
      const catchupEnv = hostAuthoritativeDeltaStore.buildReconnectCatchupEnvelope({
        peerId: peerIds[peerIdx],
        passportId: passports[peerIdx].passportId,
        clientRevisions,
        targetRegions: auditedRegionKeys,
      });
      return auditedRegionKeys.map((rk) => {
        const baselineCheckpoint = baselineByRegionId[rk.regionId] || null;
        const catchupCheckpoint =
          catchupEnv.checkpoints.find(
            (c) =>
              c.regionKey.regionId === rk.regionId &&
              c.regionKey.domainId === rk.domainId &&
              c.regionKey.floorId === rk.floorId
          ) || baselineCheckpoint;
        const patches = catchupEnv.trailingPatches.filter(
          (p) =>
            p.regionId === rk.regionId &&
            p.domainId === rk.domainId &&
            p.floorId === rk.floorId
        );
        const restored = verifier.restoreAndVerifyRegionState({
          checkpoint: catchupCheckpoint,
          regionKey: rk,
          trailingPatches: patches,
        });
        return {
          key: restored.regionKey,
          epoch: restored.epoch,
          revision: restored.revision,
          stateHash: restored.stateHash,
          snapshotData: restored.snapshotData,
        };
      });
    };

    const outerLatestCheckpoint = hostAuthoritativeDeltaStore.checkpointManager.getLatestCheckpoint(
      outerHuntingRegionKey
    );
    assert.ok(
      outerLatestCheckpoint,
      'Compacted outerHuntingRegion must emit at least 1 periodic RegionCheckpoint in RegionDeltaStore'
    );

    // Peer 2 reconstructs from scratch (`revision = 0`, exercising `checkpoint_plus_deltas`),
    // while Peer 3 reconstructs incrementally from `outerLatestCheckpoint` (`delta_log_replay`)!
    const p2StorePayload = reconstructClientDeltaStoreState(1, {});
    const p3StorePayload = reconstructClientDeltaStoreState(2, {
      [outerHuntingRegionKey.regionId]: outerLatestCheckpoint,
    });

    const p1DeltaStoreSha256 = computeSha256Hex(p1StorePayload);
    const p2DeltaStoreSha256 = computeSha256Hex(p2StorePayload);
    const p3DeltaStoreSha256 = computeSha256Hex(p3StorePayload);

    assert.equal(p1DeltaStoreSha256.length, 64);
    assert.equal(
      p2DeltaStoreSha256,
      p1DeltaStoreSha256,
      'Peer 2 RegionDeltaStore SHA-256 digest (checkpoint_plus_deltas) must match Peer 1 with zero divergence'
    );
    assert.equal(
      p3DeltaStoreSha256,
      p1DeltaStoreSha256,
      'Peer 3 RegionDeltaStore SHA-256 digest (delta_log_replay from checkpoint) must match Peer 1 with zero divergence'
    );

    // 3) Post-expedition access revocation check under 5% packet loss:
    //    Revoking Peer 3's `friend_pass` immediately evicts Peer 3 back to L0 `hub_grand_freeport`
    //    with an idempotent TravelReceipt and zero subsequent outer-world frame leakage!
    const revokePeer3 = hostSession.revokeOuterWorldAccess({
      grantId: peer3FriendPass.grantId,
      guestPassportId: peer3Passport.passportId,
      worldId: ownerWorldId,
      nearestHubId: 'hub_grand_freeport',
      receiptSpec: {
        transactionId: 'tx_w8_b7_09_peer3_return_to_freeport',
        progressionDelta: { experienceDelta: 300 },
      },
    });
    assert.equal(revokePeer3.ok, true);
    assert.equal(revokePeer3.evicted, true);
    assert.equal(revokePeer3.evictedToHubId, 'hub_grand_freeport');

    await waitForCondition(
      () =>
        runtimes[2].session.lastEvictionNotice !== null &&
        peer3Passport.lastCommittedReceiptSeq >= 1,
      { timeoutMs: 8000 }
    );
    assert.equal(runtimes[2].session.activeZonePolicy.realmScope, REALM_SCOPES.SHARED_HUB_PUBLIC);

    syncFramesByPeer[2].length = 0;
    hostSession.recordRegionOperation(outerHuntingRegionKey, {
      kind: 'world.flag.set',
      entityId: 'flag_post_eviction_owner_only',
      actorId: actorIds[0],
      payload: { flagId: 'post_eviction_owner_only', value: true },
    });
    const postEvictSeq = hostSession.lastFrameSeq;
    await waitForCondition(
      () => syncFramesByPeer[2].some((f) => f.frameSeq >= postEvictSeq),
      { timeoutMs: 8000 }
    );
    assert.equal(
      syncFramesByPeer[2].flatMap((f) => f.regionPatches || []).length,
      0,
      'Evicted Peer 3 must receive 0 outer-world RegionDelta patches on subsequent ticks'
    );
  } finally {
    await Promise.all(runtimes.map((rt) => rt.dispose()));
    await relay.close();
  }
});
