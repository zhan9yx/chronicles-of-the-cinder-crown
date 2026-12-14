/**
 * @file tests/wp/L9-01/realm-visibility-and-world-loot-subset.test.js
 * Local Wave 9 Task L9-1 verification suite:
 * - src/core/RealmVisibilityPolicy.js
 * - src/core/WorldLootAvailability.js
 * - src/core/index.js additive re-exports
 *
 * Run with: node --test tests/wp/L9-01/*.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { scanModules } from '../../../scripts/engineering/scan-modules.mjs';

import {
  // Preserved Core foundations
  EventBus,
  CommandBus,
  ResourceScope,
  GRAND_HUB_ANCHOR_LIST,
  LEGACY_HUB_ANCHOR_ALIASES,
  createDefaultRewardCatalog,
  createPassportId,
  createWorldId,

  // RealmVisibilityPolicy
  REALM_POLICY_VERSION,
  REALM_SCOPES,
  OUTER_WORLD_ACCESS_GRANTS,
  OUTER_WORLD_ACCESS_GRANT_LIST,
  SHARED_PUBLIC_HUB_IDS,
  isSharedPublicHubId,
  resolveZoneRealmPolicy,
  issueOuterWorldAccessGrant,
  revokeOuterWorldAccessGrant,
  canPeerEnterOuterWorld,
  evaluatePeerVisibility,

  // WorldLootAvailability
  WORLD_LOOT_AVAILABILITY_SCHEMA_VERSION,
  DEFAULT_WORLD_SUBSET_RATIOS,
  TRADE_ELIGIBILITY,
  classifyRewardTradeEligibility,
  generateWorldLootAvailability,
  isRewardAvailableInWorld,
  filterRewardsForWorld,
  computeWorldLootOverlapMetrics,
} from '../../../src/core/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

// -----------------------------------------------------------------------------
// 1. Barrel Re-exports & Constants Sanity
// -----------------------------------------------------------------------------
test('L9-01 barrel exports preserve Core spine and expose all L9-1 APIs cleanly', () => {
  assert.equal(typeof EventBus, 'function');
  assert.equal(typeof CommandBus, 'function');
  assert.equal(typeof ResourceScope, 'function');

  assert.equal(REALM_POLICY_VERSION, 1);
  assert.deepEqual(REALM_SCOPES, {
    SHARED_HUB_PUBLIC: 'shared_hub_public',
    PRIVATE_OUTER_WORLD: 'private_outer_world',
  });
  assert.ok(Object.isFrozen(REALM_SCOPES));

  assert.deepEqual(OUTER_WORLD_ACCESS_GRANTS, {
    PARTY_INVITE: 'party_invite',
    FRIEND_PASS: 'friend_pass',
    ESTATE_GUEST_PASS: 'estate_guest_pass',
  });
  assert.ok(Object.isFrozen(OUTER_WORLD_ACCESS_GRANTS));
  assert.deepEqual(OUTER_WORLD_ACCESS_GRANT_LIST, [
    'party_invite',
    'friend_pass',
    'estate_guest_pass',
  ]);

  assert.equal(WORLD_LOOT_AVAILABILITY_SCHEMA_VERSION, 1);
  assert.deepEqual(DEFAULT_WORLD_SUBSET_RATIOS, {
    T0: 1.0,
    T1: 1.0,
    T2: 0.42,
    T3: 0.28,
    T4: 0.22,
  });
  assert.ok(Object.isFrozen(DEFAULT_WORLD_SUBSET_RATIOS));

  assert.deepEqual(TRADE_ELIGIBILITY, {
    TRADEABLE_FUTURE: 'tradeable_future',
    CHARACTER_BOUND: 'character_bound',
  });
  assert.ok(Object.isFrozen(TRADE_ELIGIBILITY));
});

// -----------------------------------------------------------------------------
// 2. Shared Public Hubs (All 5 L0 Hubs + Legacy Aliases + Mandatory Presence)
// -----------------------------------------------------------------------------
test('L9-01 all 5 L0 hubs and legacy aliases resolve to shared_hub_public with mandatory stranger visibility', () => {
  const expectedHubIds = [
    'hub_grand_freeport',
    'capital_morningstar_dawncrest',
    'capital_emeraldbough_whitebirch',
    'capital_copperanvil_ironvein',
    'capital_ironthorn_frostgate',
  ];

  assert.equal(SHARED_PUBLIC_HUB_IDS.length, 5);
  assert.deepEqual(
    SHARED_PUBLIC_HUB_IDS,
    GRAND_HUB_ANCHOR_LIST.map((h) => h.hubId)
  );
  assert.deepEqual(SHARED_PUBLIC_HUB_IDS, expectedHubIds);
  assert.ok(Object.isFrozen(SHARED_PUBLIC_HUB_IDS));

  const strangerA = createPassportId({ deterministicSeed: 'stranger_alpha' });
  const strangerB = createPassportId({ deterministicSeed: 'stranger_beta' });

  for (const hubId of expectedHubIds) {
    assert.equal(isSharedPublicHubId(hubId), true);

    const onlinePolicy = resolveZoneRealmPolicy({
      hubId,
      topologyLayer: 'L0_fixed_core',
      worldPos: { x: 12, y: 5.5, z: -8 },
      networkOnline: true,
    });

    assert.equal(onlinePolicy.realmScope, 'shared_hub_public');
    assert.equal(onlinePolicy.canonicalHubId, hubId);
    assert.equal(onlinePolicy.mandatoryOnlineVisibility, true);
    assert.equal(onlinePolicy.allowStrangerPresence, true);
    assert.equal(onlinePolicy.autoJoinPublicShard, true);
    assert.equal(onlinePolicy.requiresExplicitInvite, false);
    assert.equal(onlinePolicy.publicShardKey, `shared_hub:${hubId}`);
    assert.equal(onlinePolicy.offlineFallbackMode, 'none');
    assert.equal(onlinePolicy.badgeLabelZh, '共享枢纽·在线');
    assert.ok(Object.isFrozen(onlinePolicy));
    assert.equal(validateTextHygiene(onlinePolicy).ok, true);

    // Offline degradation check
    const offlinePolicy = resolveZoneRealmPolicy({
      hubId,
      networkOnline: false,
    });
    assert.equal(offlinePolicy.realmScope, 'shared_hub_public');
    assert.equal(offlinePolicy.mandatoryOnlineVisibility, true);
    assert.equal(offlinePolicy.publicShardKey, `shared_hub:${hubId}`);
    assert.equal(offlinePolicy.offlineFallbackMode, 'local_solo_degraded');
    assert.equal(offlinePolicy.badgeLabelZh, '共享枢纽·离线');
    assert.equal(validateTextHygiene(offlinePolicy).ok, true);

    // Two total strangers with zero invites, zero grants, zero party ties MUST see each other
    const vis = evaluatePeerVisibility({
      viewerPassportId: strangerA,
      targetPassportId: strangerB,
      viewerZonePolicy: onlinePolicy,
      targetZonePolicy: onlinePolicy,
      accessGrants: [],
      partyMemberPassportIds: [],
    });
    assert.equal(vis.visible, true);
    assert.equal(vis.reason, 'shared_hub_mandatory_presence');
    assert.equal(vis.realmScope, 'shared_hub_public');

    // Offline degraded viewer does not see remote strangers
    const offlineVis = evaluatePeerVisibility({
      viewerPassportId: strangerA,
      targetPassportId: strangerB,
      viewerZonePolicy: offlinePolicy,
      targetZonePolicy: onlinePolicy,
    });
    assert.equal(offlineVis.visible, false);
    assert.equal(offlineVis.reason, 'shared_hub_offline_degraded');
  }

  // Legacy aliases resolve to canonical hub shards via hubId or settlementId
  for (const [legacyAlias, canonicalId] of Object.entries(LEGACY_HUB_ANCHOR_ALIASES)) {
    assert.equal(isSharedPublicHubId(legacyAlias), true);
    const viaSettlement = resolveZoneRealmPolicy({ settlementId: legacyAlias });
    assert.equal(viaSettlement.realmScope, 'shared_hub_public');
    assert.equal(viaSettlement.canonicalHubId, canonicalId);
    assert.equal(viaSettlement.publicShardKey, `shared_hub:${canonicalId}`);
  }

  // Players in different shared hubs do not share visibility across shards
  const freeportPolicy = resolveZoneRealmPolicy({ hubId: 'hub_grand_freeport' });
  const dawncrestPolicy = resolveZoneRealmPolicy({ hubId: 'capital_morningstar_dawncrest' });
  const crossHubVis = evaluatePeerVisibility({
    viewerPassportId: strangerA,
    targetPassportId: strangerB,
    viewerZonePolicy: freeportPolicy,
    targetZonePolicy: dawncrestPolicy,
  });
  assert.equal(crossHubVis.visible, false);
  assert.equal(crossHubVis.reason, 'different_shared_hub_shard');
});

// -----------------------------------------------------------------------------
// 3. Private Personal Outer World Isolation, Grants, Party & Immediate Revocation
// -----------------------------------------------------------------------------
test('L9-01 L1/L2 outer worlds isolate strangers by default and honor owner/party/grants + revocation', () => {
  const worldId = createWorldId({ deterministicSeed: 'personal_realm_01' });
  const otherWorldId = createWorldId({ deterministicSeed: 'personal_realm_02' });
  const ownerId = createPassportId({ deterministicSeed: 'owner_alice' });
  const friendId = createPassportId({ deterministicSeed: 'friend_bob' });
  const partyMateId = createPassportId({ deterministicSeed: 'party_cara' });
  const estateGuestId = createPassportId({ deterministicSeed: 'estate_dylan' });
  const strangerId = createPassportId({ deterministicSeed: 'stranger_eve' });

  const l1Policy = resolveZoneRealmPolicy({
    settlementId: 'town_seagull_estuary_harbor',
    topologyLayer: 'L1_constrained_urban',
    worldPos: { x: 260, y: 8, z: 140 },
  });
  const l2Policy = resolveZoneRealmPolicy({
    topologyLayer: 'L2_procedural_outer',
    worldPos: { x: -480, y: 18, z: -220 },
  });

  for (const policy of [l1Policy, l2Policy]) {
    assert.equal(policy.realmScope, 'private_outer_world');
    assert.equal(policy.mandatoryOnlineVisibility, false);
    assert.equal(policy.allowStrangerPresence, false);
    assert.equal(policy.ownerOnlyDefault, true);
    assert.equal(policy.requiresExplicitInvite, true);
    assert.deepEqual(policy.allowedGrantKinds, [
      'party_invite',
      'friend_pass',
      'estate_guest_pass',
    ]);
    assert.equal(policy.badgeLabelZh, '私人异境');
    assert.equal(validateTextHygiene(policy).ok, true);
  }

  // Owner ALWAYS enters
  const ownerCheck = canPeerEnterOuterWorld({
    worldId,
    ownerPassportId: ownerId,
    candidatePassportId: ownerId,
  });
  assert.equal(ownerCheck.allowed, true);
  assert.equal(ownerCheck.reason, 'world_owner');

  // Stranger is STRICTLY denied & invisible
  const strangerEntry = canPeerEnterOuterWorld({
    worldId,
    ownerPassportId: ownerId,
    candidatePassportId: strangerId,
  });
  assert.equal(strangerEntry.allowed, false);
  assert.equal(strangerEntry.reason, 'private_world_invite_required');

  const strangerVis = evaluatePeerVisibility({
    viewerPassportId: ownerId,
    targetPassportId: strangerId,
    viewerZonePolicy: l2Policy,
    targetZonePolicy: l2Policy,
    worldId,
    ownerPassportId: ownerId,
  });
  assert.equal(strangerVis.visible, false);
  assert.equal(strangerVis.reason, 'private_outer_world_isolated');

  // Cross-realm (hub vs outer world) is NOT visible
  const freeportPolicy = resolveZoneRealmPolicy({ hubId: 'hub_grand_freeport' });
  const crossRealmVis = evaluatePeerVisibility({
    viewerPassportId: ownerId,
    targetPassportId: friendId,
    viewerZonePolicy: freeportPolicy,
    targetZonePolicy: l2Policy,
    worldId,
    ownerPassportId: ownerId,
  });
  assert.equal(crossRealmVis.visible, false);
  assert.equal(crossRealmVis.reason, 'realm_scope_mismatch');

  // Active party member passes cleanly (both full roster and authorized party list)
  const partyEntry = canPeerEnterOuterWorld({
    worldId,
    ownerPassportId: ownerId,
    candidatePassportId: partyMateId,
    partyMemberPassportIds: [ownerId, partyMateId],
  });
  assert.equal(partyEntry.allowed, true);
  assert.equal(partyEntry.reason, 'active_party');

  const partyVis = evaluatePeerVisibility({
    viewerPassportId: ownerId,
    targetPassportId: partyMateId,
    viewerZonePolicy: l1Policy,
    targetZonePolicy: l2Policy,
    worldId,
    ownerPassportId: ownerId,
    partyMemberPassportIds: [ownerId, partyMateId],
  });
  assert.equal(partyVis.visible, true);
  assert.equal(partyVis.reason, 'private_outer_world_authorized');

  // Explicit grants: friend_pass, party_invite, estate_guest_pass
  const t0 = 1_700_000_000_000;
  const friendGrant = issueOuterWorldAccessGrant({
    worldId,
    ownerPassportId: ownerId,
    guestPassportId: friendId,
    grantKind: OUTER_WORLD_ACCESS_GRANTS.FRIEND_PASS,
    issuedAtMs: t0,
    expiresAtMs: t0 + 60_000,
  });
  const estateGrant = issueOuterWorldAccessGrant({
    worldId,
    ownerPassportId: ownerId,
    guestPassportId: estateGuestId,
    grantKind: OUTER_WORLD_ACCESS_GRANTS.ESTATE_GUEST_PASS,
    issuedAtMs: t0,
    expiresAtMs: null,
  });
  const partyInviteGrant = issueOuterWorldAccessGrant({
    worldId,
    ownerPassportId: ownerId,
    guestPassportId: partyMateId,
    grantKind: OUTER_WORLD_ACCESS_GRANTS.PARTY_INVITE,
    issuedAtMs: t0,
    expiresAtMs: t0 + 120_000,
  });

  assert.ok(Object.isFrozen(friendGrant));
  assert.ok(friendGrant.grantId.startsWith('grant_'));
  assert.equal(friendGrant.revoked, false);

  // Deterministic grantId for identical inputs
  const friendGrantRepeat = issueOuterWorldAccessGrant({
    worldId,
    ownerPassportId: ownerId,
    guestPassportId: friendId,
    grantKind: OUTER_WORLD_ACCESS_GRANTS.FRIEND_PASS,
    issuedAtMs: t0,
    expiresAtMs: t0 + 60_000,
  });
  assert.equal(friendGrantRepeat.grantId, friendGrant.grantId);

  // Validation rejects invalid grantKind and empty IDs
  assert.throws(
    () =>
      issueOuterWorldAccessGrant({
        worldId,
        ownerPassportId: ownerId,
        guestPassportId: friendId,
        grantKind: 'backdoor_admin_pass',
      }),
    RangeError
  );
  assert.throws(
    () =>
      issueOuterWorldAccessGrant({
        worldId: '   ',
        ownerPassportId: ownerId,
        guestPassportId: friendId,
        grantKind: 'friend_pass',
      }),
    TypeError
  );

  const grants = Object.freeze([friendGrant, estateGrant, partyInviteGrant]);

  // Valid before expiry
  const friendOk = canPeerEnterOuterWorld({
    worldId,
    ownerPassportId: ownerId,
    candidatePassportId: friendId,
    accessGrants: grants,
    nowMs: t0 + 30_000,
  });
  assert.equal(friendOk.allowed, true);
  assert.equal(friendOk.reason, 'friend_pass');

  const estateOk = canPeerEnterOuterWorld({
    worldId,
    ownerPassportId: ownerId,
    candidatePassportId: estateGuestId,
    accessGrants: grants,
    nowMs: t0 + 999_999_999,
  });
  assert.equal(estateOk.allowed, true);
  assert.equal(estateOk.reason, 'estate_guest_pass');

  const partyGrantOk = canPeerEnterOuterWorld({
    worldId,
    ownerPassportId: ownerId,
    candidatePassportId: partyMateId,
    accessGrants: grants,
    nowMs: t0 + 10_000,
  });
  assert.equal(partyGrantOk.allowed, true);
  assert.equal(partyGrantOk.reason, 'party_invite');

  // Two authorized guests in the same private world can see each other
  const guestToGuestVis = evaluatePeerVisibility({
    viewerPassportId: friendId,
    targetPassportId: estateGuestId,
    viewerZonePolicy: l2Policy,
    targetZonePolicy: l2Policy,
    worldId,
    ownerPassportId: ownerId,
    accessGrants: grants,
    nowMs: t0 + 30_000,
  });
  assert.equal(guestToGuestVis.visible, true);
  assert.equal(guestToGuestVis.reason, 'private_outer_world_authorized');

  // Grant for worldId does NOT authorize entry into otherWorldId
  const wrongWorldCheck = canPeerEnterOuterWorld({
    worldId: otherWorldId,
    ownerPassportId: ownerId,
    candidatePassportId: friendId,
    accessGrants: grants,
    nowMs: t0 + 30_000,
  });
  assert.equal(wrongWorldCheck.allowed, false);
  assert.equal(wrongWorldCheck.reason, 'private_world_invite_required');

  // Expired grant is denied
  const expiredCheck = canPeerEnterOuterWorld({
    worldId,
    ownerPassportId: ownerId,
    candidatePassportId: friendId,
    accessGrants: grants,
    nowMs: t0 + 60_000,
  });
  assert.equal(expiredCheck.allowed, false);
  assert.equal(expiredCheck.reason, 'private_world_invite_required');

  // Revocation returns new immutable list and IMMEDIATELY blocks re-entry & visibility
  const afterRevoke = revokeOuterWorldAccessGrant(grants, {
    grantId: friendGrant.grantId,
  });
  assert.notEqual(afterRevoke, grants);
  assert.ok(Object.isFrozen(afterRevoke));
  assert.equal(friendGrant.revoked, false, 'source grant must never be mutated');
  assert.equal(afterRevoke[0].revoked, true);
  assert.equal(afterRevoke[1].revoked, false);

  const revokedFriendCheck = canPeerEnterOuterWorld({
    worldId,
    ownerPassportId: ownerId,
    candidatePassportId: friendId,
    accessGrants: afterRevoke,
    nowMs: t0 + 10_000,
  });
  assert.equal(revokedFriendCheck.allowed, false);
  assert.equal(revokedFriendCheck.reason, 'private_world_invite_required');

  const revokedVis = evaluatePeerVisibility({
    viewerPassportId: ownerId,
    targetPassportId: friendId,
    viewerZonePolicy: l2Policy,
    targetZonePolicy: l2Policy,
    worldId,
    ownerPassportId: ownerId,
    accessGrants: afterRevoke,
    nowMs: t0 + 10_000,
  });
  assert.equal(revokedVis.visible, false);
  assert.equal(revokedVis.reason, 'private_outer_world_isolated');

  // Revoking by guestPassportId + worldId revokes estate guest immediately too
  const afterGuestRevoke = revokeOuterWorldAccessGrant(afterRevoke, {
    guestPassportId: estateGuestId,
    worldId,
  });
  const estateAfterRevoke = canPeerEnterOuterWorld({
    worldId,
    ownerPassportId: ownerId,
    candidatePassportId: estateGuestId,
    accessGrants: afterGuestRevoke,
    nowMs: t0 + 10_000,
  });
  assert.equal(estateAfterRevoke.allowed, false);
  assert.equal(estateAfterRevoke.reason, 'private_world_invite_required');
});

// -----------------------------------------------------------------------------
// 4. Deterministic Per-World Partial Loot Subset Across 25 Distinct Seeds
// -----------------------------------------------------------------------------
test('L9-01 25 random world seeds guarantee T0/T1 completeness, T4 dual-line, <100% rare tiers, and strong rare-pool diversity', () => {
  const masterCatalog = createDefaultRewardCatalog();
  const t0Master = masterCatalog.getByTier(0).map((e) => e.rewardId);
  const t1Master = masterCatalog.getByTier(1).map((e) => e.rewardId);
  const t2Master = masterCatalog.getByTier(2).map((e) => e.rewardId);
  const t3Master = masterCatalog.getByTier(3).map((e) => e.rewardId);
  const t4Master = masterCatalog.getByTier(4).map((e) => e.rewardId);

  assert.ok(t2Master.length >= 3);
  assert.ok(t3Master.length >= 3);
  assert.ok(t4Master.length >= 3);

  const worlds = [];
  for (let i = 0; i < 25; i += 1) {
    const worldSeed = `CINDER-RAND-WORLD-SEED-${String(i + 1).padStart(2, '0')}-${7919 * (i + 3)}`;
    const worldId = createWorldId({ deterministicSeed: `loot_test_world_${i}` });
    const avail = generateWorldLootAvailability({
      worldSeed,
      worldId,
      worldMode: 'free_random',
      masterCatalog,
    });

    assert.equal(avail.schemaVersion, 1);
    assert.equal(avail.worldId, worldId);
    assert.equal(avail.worldMode, 'free_random');
    assert.equal(avail.isChecklistExposedToPlayer, false);
    assert.match(avail.originWorldDigest, /^[0-9A-F]{4}$/);
    assert.ok(Object.isFrozen(avail));
    assert.ok(Object.isFrozen(avail.availableRewardIds));

    // Deterministic repeat check
    const repeat = generateWorldLootAvailability({
      worldSeed,
      worldId,
      worldMode: 'free_random',
      masterCatalog,
    });
    assert.deepEqual(repeat, avail);

    // 100% of T0 and T1 essentials ALWAYS included
    assert.equal(avail.availableByTier.T0.length, t0Master.length);
    assert.equal(avail.availableByTier.T1.length, t1Master.length);
    for (const essentialId of [...t0Master, ...t1Master]) {
      assert.equal(isRewardAvailableInWorld(avail, essentialId), true);
    }

    // Rare tiers T2, T3, T4 strictly partial (< 100% of master catalog) and >= minimums
    assert.ok(avail.availableByTier.T2.length >= 1 && avail.availableByTier.T2.length < t2Master.length);
    assert.ok(avail.availableByTier.T3.length >= 1 && avail.availableByTier.T3.length < t3Master.length);
    assert.ok(avail.availableByTier.T4.length >= 2 && avail.availableByTier.T4.length < t4Master.length);

    // V20 dual-line guarantee on T4: >= 1 slow-life AND >= 1 adventure/combat
    const t4Entries = avail.availableByTier.T4.map((id) => masterCatalog.get(id));
    assert.ok(
      t4Entries.some((e) => e.line === 'life' || e.category === 'life_masterwork'),
      `world ${i} must guarantee >= 1 slow-life T4`
    );
    assert.ok(
      t4Entries.some((e) => e.line === 'adventure'),
      `world ${i} must guarantee >= 1 adventure/combat T4`
    );

    // Raw worldSeed must NEVER leak into serialized availability payload
    const serialized = JSON.stringify(avail);
    assert.equal(serialized.includes(worldSeed), false, 'raw worldSeed must never leak');

    worlds.push(avail);
  }

  // Compute all C(25, 2) = 300 pairwise rare-tier (T2-T4) Jaccard overlaps
  let jaccardSum = 0;
  let pairCount = 0;
  let maxRareJaccard = 0;
  const distinctRareSignatures = new Set();

  for (let i = 0; i < worlds.length; i += 1) {
    const rareSig = [
      ...worlds[i].availableByTier.T2,
      ...worlds[i].availableByTier.T3,
      ...worlds[i].availableByTier.T4,
    ].join('|');
    distinctRareSignatures.add(rareSig);

    for (let j = i + 1; j < worlds.length; j += 1) {
      const overlap = computeWorldLootOverlapMetrics(worlds[i], worlds[j]);
      assert.equal(overlap.byTier.T0.jaccard, 1);
      assert.equal(overlap.byTier.T1.jaccard, 1);
      jaccardSum += overlap.rareJaccard;
      pairCount += 1;
      if (overlap.rareJaccard > maxRareJaccard) {
        maxRareJaccard = overlap.rareJaccard;
      }
    }
  }

  const meanRareJaccard = jaccardSum / pairCount;
  assert.ok(
    meanRareJaccard < 0.55,
    `expected mean rare Jaccard << 0.80, got ${meanRareJaccard.toFixed(4)}`
  );
  assert.ok(
    maxRareJaccard < 0.80,
    `expected max pairwise rare Jaccard < 0.80 across 300 pairs, got ${maxRareJaccard.toFixed(4)}`
  );
  assert.ok(
    distinctRareSignatures.size >= 23,
    `expected at least 23/25 distinct rare pools, got ${distinctRareSignatures.size}`
  );

  // Across 25 worlds combined, rare catalog coverage should span broad variety
  const unionRareIds = new Set();
  for (const w of worlds) {
    for (const id of [...w.availableByTier.T2, ...w.availableByTier.T3, ...w.availableByTier.T4]) {
      unionRareIds.add(id);
    }
  }
  assert.ok(
    unionRareIds.size >= Math.floor((t2Master.length + t3Master.length + t4Master.length) * 0.85),
    `expected broad multi-world catalog coverage across 25 worlds, got ${unionRareIds.size}`
  );
});

// -----------------------------------------------------------------------------
// 5. Filtering, Order Preservation, Ratio Cap Enforcement & Trade Eligibility
// -----------------------------------------------------------------------------
test('L9-01 filterRewardsForWorld preserves order, subsetRatios stays <100% for >=3 rare entries, and tradeEligibility classifies accurately', () => {
  const masterCatalog = createDefaultRewardCatalog();
  const rawSeed = 'TOP-SECRET-WORLD-SEED-998811';
  const avail = generateWorldLootAvailability({
    worldSeed: rawSeed,
    worldMode: 'official_curated',
    subsetRatios: { T2: 1.0, T3: 1.0, T4: 1.0 },
    masterCatalog,
  });

  // Even when subsetRatios requests 1.0, rare tiers with >= 3 master entries remain strictly < 100%
  assert.equal(avail.availableByTier.T2.length, masterCatalog.getByTier(2).length - 1);
  assert.equal(avail.availableByTier.T3.length, masterCatalog.getByTier(3).length - 1);
  assert.equal(avail.availableByTier.T4.length, masterCatalog.getByTier(4).length - 1);

  // Order-preserving filter over reversed string IDs and full objects
  const allEntriesReversed = masterCatalog.listAll().slice().reverse();
  const filteredObjs = filterRewardsForWorld(avail, allEntriesReversed);
  const expectedIds = allEntriesReversed
    .filter((e) => isRewardAvailableInWorld(avail, e.rewardId))
    .map((e) => e.rewardId);
  assert.deepEqual(
    filteredObjs.map((e) => e.rewardId),
    expectedIds
  );

  const filteredIdStrings = filterRewardsForWorld(
    avail,
    allEntriesReversed.map((e) => e.rewardId)
  );
  assert.deepEqual(filteredIdStrings, expectedIds);

  // Trade eligibility classification across ALL 7 categories
  const byCategory = {
    weapon: masterCatalog.getByCategory('weapon'),
    armor_relic: masterCatalog.getByCategory('armor_relic'),
    skill_art: masterCatalog.getByCategory('skill_art'),
    rare_affix: masterCatalog.getByCategory('rare_affix'),
    title: masterCatalog.getByCategory('title'),
    signature_appearance: masterCatalog.getByCategory('signature_appearance'),
    life_masterwork: masterCatalog.getByCategory('life_masterwork'),
  };

  for (const w of byCategory.weapon) {
    assert.equal(classifyRewardTradeEligibility(w), TRADE_ELIGIBILITY.TRADEABLE_FUTURE);
  }
  for (const ar of byCategory.armor_relic) {
    assert.equal(classifyRewardTradeEligibility(ar), TRADE_ELIGIBILITY.TRADEABLE_FUTURE);
  }
  for (const gar of byCategory.signature_appearance) {
    assert.equal(classifyRewardTradeEligibility(gar), TRADE_ELIGIBILITY.TRADEABLE_FUTURE);
  }
  for (const sk of byCategory.skill_art) {
    assert.equal(classifyRewardTradeEligibility(sk), TRADE_ELIGIBILITY.CHARACTER_BOUND);
  }
  for (const tt of byCategory.title) {
    assert.equal(classifyRewardTradeEligibility(tt), TRADE_ELIGIBILITY.CHARACTER_BOUND);
  }
  for (const lm of byCategory.life_masterwork) {
    const expected =
      lm.subtype === 'recipe'
        ? TRADE_ELIGIBILITY.CHARACTER_BOUND
        : TRADE_ELIGIBILITY.TRADEABLE_FUTURE;
    assert.equal(classifyRewardTradeEligibility(lm), expected);
  }

  // Every available entry carries complete tradeMetadataById with 4-char digest and zero raw seed
  for (const rewardId of avail.availableRewardIds) {
    const meta = avail.tradeMetadataById[rewardId];
    assert.ok(meta, `missing trade metadata for ${rewardId}`);
    assert.equal(meta.originWorldDigest, avail.originWorldDigest);
    assert.match(meta.originWorldDigest, /^[0-9A-F]{4}$/);
    assert.ok(
      meta.tradeEligibility === 'tradeable_future' ||
        meta.tradeEligibility === 'character_bound'
    );
  }
  assert.equal(JSON.stringify(avail).includes(rawSeed), false);
});

// -----------------------------------------------------------------------------
// 6. Text Hygiene, Copy/IP Safety & Zero Static Circular Imports Gate
// -----------------------------------------------------------------------------
test('L9-01 source files pass zero-emoji, zero-spaced-dot, copy/IP scan, and zero static circular imports', () => {
  const ownedFiles = [
    'src/core/RealmVisibilityPolicy.js',
    'src/core/WorldLootAvailability.js',
    'src/core/index.js',
  ];

  for (const rel of ownedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const source = fs.readFileSync(abs, 'utf8');

    const hygiene = validateTextHygiene(source, rel);
    assert.equal(
      hygiene.ok,
      true,
      `text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );

    const ipIssues = scanSourceForCopyAndIp(source, rel).filter((i) => i.severity === 'error');
    assert.deepEqual(ipIssues, [], `copy/IP errors in ${rel}: ${JSON.stringify(ipIssues)}`);
  }

  const scan = scanModules({ root: REPO_ROOT });
  assert.equal(
    scan.summary.circularStaticSccCount,
    0,
    `static circular imports detected: ${JSON.stringify(scan.circularDependencies.static.stronglyConnectedComponents)}`
  );
  assert.deepEqual(
    scan.unresolvedImports,
    [],
    `unresolved imports detected: ${JSON.stringify(scan.unresolvedImports)}`
  );
});
