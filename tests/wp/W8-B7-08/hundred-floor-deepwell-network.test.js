/**
 * @file tests/wp/W8-B7-08/hundred-floor-deepwell-network.test.js
 * Wave 8 Track B Round B7 (W8-B7-08) Verification Suite:
 * Original Hundred-Floor Deepwell Labyrinth Network (`deepwellId` shared across Grand Freeport
 * main hoist & 14 outer wilderness side shafts, 100 floors across 10 ecological strata,
 * every-10-floor Relay Safe Camps & C8 Guardian Bosses, and C9 Secret Floors with
 * WorldLootAvailability subset filtering + world_unique single-copy minting).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  DEEPWELL_RELAY_CAMP_FLOORS,
  DEEPWELL_SECRET_FLOOR_CATALOG,
  DEEPWELL_SECRET_REWARD_DEFINITIONS,
  DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID,
  DEEPWELL_TEN_STRATA_CATALOG,
  DEEPWELL_TOTAL_FLOORS,
  FREEPORT_MAIN_HOIST_SPEC,
  HundredFloorDeepwellService,
  createDeepwellRewardCatalog,
  createHundredFloorDeepwellService,
  getDeepwellStratumForFloor,
} from '../../../src/domain/deepwell/index.js';
import { deriveWorldDeepwellId } from '../../../src/world/HubTopology.js';
import {
  createPassportId,
  createPeerId,
} from '../../../src/core/IdentityIds.js';
import {
  computeWorldLootOverlapMetrics,
  isRewardAvailableInWorld,
} from '../../../src/core/WorldLootAvailability.js';
import { assertNoChecklistLeak } from '../../../src/core/DiscoveryJournalRules.js';
import {
  createPackLoader,
  createPackRegistry,
  defaultManifest,
} from '../../../src/content/packs/index.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

test('W8-B7-08.1: Grand Freeport main hoist and all 14 outer side shafts share one world deepwellId and enforce hatch/relay rules', () => {
  const worldSeed = 'CINDER-7042-GORGE';
  const expectedDeepwellId = deriveWorldDeepwellId(worldSeed);
  const service = createHundredFloorDeepwellService({ worldSeed });

  const overview = service.getNetworkOverview();
  assert.equal(service.deepwellId, expectedDeepwellId);
  assert.equal(overview.deepwellId, expectedDeepwellId);
  assert.equal(overview.mainEntrance.deepwellId, expectedDeepwellId);
  assert.equal(overview.mainEntrance.hubId, 'hub_grand_freeport');
  assert.equal(overview.mainEntrance.collarPlazaAssetId, 'c9_fpt_deepwell_collar_plaza');
  assert.equal(overview.mainEntrance.winchTowerAssetId, 'c9_fpt_counterweight_winch_tower');
  assert.equal(overview.mainEntrance.hoistPodAssetId, 'c11_veh_deepwell_vertical_hoistpod');

  // Verify 14 (>= 12) outer wilderness side shafts ALL share the exact same world deepwellId
  assert.ok(overview.sideShaftCount >= 12, `Expected >= 12 side shafts, got ${overview.sideShaftCount}`);
  const hubDeepwellTopo = service.hubTopology.getDeepwellTopology();
  assert.equal(hubDeepwellTopo.deepwellId, expectedDeepwellId);
  assert.equal(hubDeepwellTopo.sideEntrances.length, overview.sideShaftCount);

  for (const shaft of overview.sideShafts) {
    assert.equal(shaft.deepwellId, expectedDeepwellId);
    assert.equal(shaft.hatchAssetId, DEEPWELL_SIDE_SHAFT_HATCH_ASSET_ID);
    assert.equal(shaft.unlockedBidirectional, false);
    assert.ok(shaft.connectFloor >= 1 && shaft.connectFloor <= 100);
  }

  const explorerPassport = createPassportId();
  const peerId = createPeerId();

  // Hoist rejects non-relay stop (Floor 7) and locked relay camp (Floor 10 before visiting)
  const badStop = service.descendViaFreeportMainHoist({
    passportId: explorerPassport,
    targetFloor: 7,
  });
  assert.equal(badStop.ok, false);
  assert.equal(badStop.code, 'INVALID_HOIST_STOP');

  const lockedRelay = service.descendViaFreeportMainHoist({
    passportId: explorerPassport,
    targetFloor: 10,
  });
  assert.equal(lockedRelay.ok, false);
  assert.equal(lockedRelay.code, 'RELAY_CAMP_LOCKED');

  // Surface entry into a locked outer side shaft is blocked before opening bronze hydro hatch from inside
  const targetShaft = overview.sideShafts.find((s) => s.connectFloor === 4);
  assert.ok(targetShaft);
  const sealedEntry = service.enterViaSideShaft({
    passportId: explorerPassport,
    shaftId: targetShaft.shaftId,
  });
  assert.equal(sealedEntry.ok, false);
  assert.equal(sealedEntry.code, 'SIDE_SHAFT_HATCH_SEALED');

  // Descend via Grand Freeport Main Hoist to Floor 1, advance to Floor 4, and unlock bronze hydro hatch from inside
  const hoistF1 = service.descendViaFreeportMainHoist({
    passportId: explorerPassport,
    targetFloor: 1,
  });
  assert.equal(hoistF1.ok, true);
  assert.equal(hoistF1.currentFloor, 1);

  service.subscribePeerToDeepwellFloor({
    peerId,
    passportId: explorerPassport,
    floorNumber: 4,
  });
  // Flush baseline frame before unlocking shaft
  service.buildPeerDeltaSyncFrame(peerId, { autoAdvanceAck: true });

  const stepF4 = service.advanceToFloor({
    passportId: explorerPassport,
    targetFloor: 4,
    foundLootItems: [{ itemCode: 'ore_veinsilver_shard', qty: 3 }],
  });
  assert.equal(stepF4.ok, true);
  assert.equal(stepF4.currentFloor, 4);

  // Wrong-floor hatch unlock attempt fails cleanly
  const otherShaft = overview.sideShafts.find((s) => s.connectFloor === 14);
  const wrongFloorUnlock = service.unlockSideShaftFromInside({
    passportId: explorerPassport,
    shaftId: otherShaft.shaftId,
  });
  assert.equal(wrongFloorUnlock.ok, false);
  assert.equal(wrongFloorUnlock.code, 'FLOOR_MISMATCH_FOR_SHAFT_HATCH');

  // Unlock Floor 4 side shaft from inside
  const unlocked = service.unlockSideShaftFromInside({
    passportId: explorerPassport,
    shaftId: targetShaft.shaftId,
  });
  assert.equal(unlocked.ok, true);
  assert.equal(unlocked.bidirectional, true);
  assert.equal(unlocked.hatchAssetId, 'c9_dws_str_bronze_hydro_hatch');

  // Verify RegionDeltaStore incremental frame (`omitsFullDomainBundle: true`) carries `deepwell.shaft.unlocked`
  const syncFrame = service.buildPeerDeltaSyncFrame(peerId, { autoAdvanceAck: true });
  assert.equal(syncFrame.omitsFullDomainBundle, true);
  const allOps = syncFrame.regionPatches.flatMap((p) => p.operations);
  const shaftOps = allOps.filter(
    (op) =>
      op.kind === 'custom.deepwell.shaft.unlocked' &&
      op.payload?.eventType === 'deepwell.shaft.unlocked' &&
      op.payload?.shaftId === targetShaft.shaftId
  );
  assert.ok(shaftOps.length >= 1, 'Expected deepwell.shaft.unlocked operation in DeltaSyncFrame');

  // Bidirectional shortcut: ascend to outer wilderness carrying loot, then re-enter from surface straight to Floor 4
  const ascent = service.ascendViaSideShaft({
    passportId: explorerPassport,
    shaftId: targetShaft.shaftId,
  });
  assert.equal(ascent.ok, true);
  assert.equal(ascent.fromFloor, 4);
  assert.equal(ascent.extractedItems.length, 1);

  const reenter = service.enterViaSideShaft({
    passportId: explorerPassport,
    shaftId: targetShaft.shaftId,
  });
  assert.equal(reenter.ok, true);
  assert.equal(reenter.currentFloor, 4);
  assert.equal(reenter.deepwellId, expectedDeepwellId);
});

test('W8-B7-08.2: 100% of referenced assets across 100 floors, 10 relay camps, 10 guardian bosses, hoist, shafts, and 12 secret floors exist in Track C packs', async () => {
  const registry = createPackRegistry({ manifest: defaultManifest });
  const loader = createPackLoader({ registry });

  const requiredPacks = [
    'pack_c7_deepwell_biomes_and_living_npcs',
    'pack_c8_deepwell_boss_arenas_and_relics',
    'pack_c9_grand_freeport_landmarks',
    'pack_c9_deepwell_secret_floors_and_bosses',
    'pack_c10_underdark_fungi_and_crystals',
    'pack_c11_deepwell_traps_puzzles_and_camps',
    'pack_c11_carriages_ships_and_airships',
  ];

  const loadedAssetIds = new Set();
  const byPackEntries = new Map();

  for (const packId of requiredPacks) {
    assert.ok(registry.has(packId), `PackRegistry missing required pack "${packId}"`);
    const loaded = await loader.loadPack(packId);
    const entries = loaded.descriptor?.entries || [];
    byPackEntries.set(packId, entries.map((e) => e.id));
    for (const entry of entries) {
      loadedAssetIds.add(entry.id);
    }
  }

  const service = new HundredFloorDeepwellService({ worldSeed: 'CINDER-8810-FREEPORT' });
  const referencedIds = service.collectAllReferencedAssetIds();
  assert.ok(referencedIds.length >= 130, `Expected rich asset orchestration, got ${referencedIds.length}`);

  const missingIds = referencedIds.filter((id) => !loadedAssetIds.has(id));
  assert.deepEqual(missingIds, [], `Missing Track C pack asset IDs: ${missingIds.join(', ')}`);

  // Verify 100% coverage of all 20 C8 arena mechanisms (`c8_dwb_mech_*`) across the 10 Guardian Bosses
  const c8ArenaMechs = byPackEntries
    .get('pack_c8_deepwell_boss_arenas_and_relics')
    .filter((id) => id.startsWith('c8_dwb_mech_'));
  assert.equal(c8ArenaMechs.length, 20);
  for (const mechId of c8ArenaMechs) {
    assert.ok(referencedIds.includes(mechId), `C8 arena mechanism "${mechId}" not wired`);
  }

  // Verify 100% coverage of all 52 C9 secret floor assets (`c9_dws_*`)
  const c9SecretAssets = byPackEntries.get('pack_c9_deepwell_secret_floors_and_bosses');
  assert.equal(c9SecretAssets.length, 52);
  for (const c9Id of c9SecretAssets) {
    assert.ok(referencedIds.includes(c9Id), `C9 secret floor asset "${c9Id}" not wired`);
  }

  // Verify 100% coverage of all 32 C10 underdark fungi/crystal assets & all 32 C11 trap/puzzle/camp assets
  for (const c10Id of byPackEntries.get('pack_c10_underdark_fungi_and_crystals')) {
    assert.ok(referencedIds.includes(c10Id), `C10 ecology asset "${c10Id}" not wired`);
  }
  for (const c11Id of byPackEntries.get('pack_c11_deepwell_traps_puzzles_and_camps')) {
    assert.ok(referencedIds.includes(c11Id), `C11 trap/puzzle/camp asset "${c11Id}" not wired`);
  }

  await loader.resourceScope.dispose();
});

test('W8-B7-08.3: 1-100 floor 10 strata, every-10-floor Relay Safe Camp loot extraction, and C8 Guardian Boss counterplay gating', () => {
  const service = createHundredFloorDeepwellService({ worldSeed: 'CINDER-2049-IRONVEIN' });
  const allFloors = service.listAllFloorDescriptors();
  assert.equal(allFloors.length, DEEPWELL_TOTAL_FLOORS);
  assert.equal(DEEPWELL_TEN_STRATA_CATALOG.length, 10);

  const relayFloorsFound = [];
  for (let f = 1; f <= 100; f += 1) {
    const desc = allFloors[f - 1];
    const stratum = getDeepwellStratumForFloor(f);
    assert.equal(desc.floorNumber, f);
    assert.equal(desc.stratumCode, stratum.stratumCode);
    assert.ok(desc.ecologyAssetIds.length >= 1);
    assert.ok(desc.trapAssetIds.length >= 1);
    assert.ok(desc.puzzleAssetIds.length >= 1);

    if (f % 10 === 0) {
      relayFloorsFound.push(f);
      assert.equal(desc.isRelayCampFloor, true);
      assert.ok(desc.relayCamp);
      assert.ok(desc.guardianBoss);
      assert.equal(desc.guardianBoss.arenaMechanismIds.length, 2);
    } else {
      assert.equal(desc.isRelayCampFloor, false);
      assert.equal(desc.relayCamp, null);
      assert.equal(desc.guardianBoss, null);
    }
  }
  assert.deepEqual(relayFloorsFound, [...DEEPWELL_RELAY_CAMP_FLOORS]);

  const delver = createPassportId();
  service.descendViaFreeportMainHoist({ passportId: delver, targetFloor: 1 });

  // Solve a C11 physical puzzle on Floor 5
  const f5 = service.getFloorDescriptor(5);
  const mechSolved = service.resolveFloorMechanism({
    passportId: delver,
    floorNumber: 5,
    mechanismAssetId: f5.puzzleAssetIds[0],
  });
  assert.equal(mechSolved.ok, true);
  assert.ok(mechSolved.solvedMechanismIds.includes(f5.puzzleAssetIds[0]));

  // Reach Floor 10 Relay Safe Camp carrying loot
  const reachF10 = service.advanceToFloor({
    passportId: delver,
    targetFloor: 10,
    foundLootItems: [
      { itemCode: 'fungal_lantern_cap', qty: 4 },
      { itemCode: 'salt_crystal_core', qty: 2 },
    ],
  });
  assert.equal(reachF10.ok, true);
  assert.equal(reachF10.relayCampUnlockedNow, true);

  // Attempting to push past Floor 10 -> Floor 11 BEFORE defeating Floor 10 Guardian Boss is blocked
  const blockedDescent = service.advanceToFloor({
    passportId: delver,
    targetFloor: 11,
  });
  assert.equal(blockedDescent.ok, false);
  assert.equal(blockedDescent.code, 'GUARDIAN_BOSS_BLOCKING_DESCENT');
  assert.equal(blockedDescent.blockingFloor, 10);

  // Safe extraction from Floor 10 Relay Camp banks carried loot and returns delver to Grand Freeport
  const extraction = service.restOrExtractAtRelayCamp({
    passportId: delver,
    floorNumber: 10,
    extractToSurface: true,
  });
  assert.equal(extraction.ok, true);
  assert.equal(extraction.extractedToFreeport, true);
  assert.equal(extraction.extractedItems.length, 2);
  assert.equal(service.getExpeditionState(delver).inDeepwell, false);
  assert.equal(service.getExpeditionState(delver).carriedLoot.length, 0);

  // Direct fast-travel via Grand Freeport Main Hoist straight back to unlocked Floor 10 Relay Camp!
  const hoistF10 = service.descendViaFreeportMainHoist({
    passportId: delver,
    targetFloor: 10,
  });
  assert.equal(hoistF10.ok, true);
  assert.equal(hoistF10.currentFloor, 10);

  // Attempting to defeat Guardian Boss with zero arena counterplay mechanisms is rejected
  const noMechBoss = service.resolveFloorGuardianBossEncounter({
    passportId: delver,
    floorNumber: 10,
    activatedMechanismIds: [],
  });
  assert.equal(noMechBoss.ok, false);
  assert.equal(noMechBoss.code, 'ARENA_MECHANISM_COUNTERPLAY_REQUIRED');

  // Activate real C8 arena mechanisms (`c8_dwb_mech_quake_rockfall_pillar` + `c8_dwb_mech_pendulum_battering_ram`)
  const f10Desc = service.getFloorDescriptor(10);
  const bossVictory = service.resolveFloorGuardianBossEncounter({
    passportId: delver,
    floorNumber: 10,
    activatedMechanismIds: f10Desc.guardianBoss.arenaMechanismIds,
  });
  assert.equal(bossVictory.ok, true);
  assert.equal(bossVictory.bossId, 'boss_dw_f010_bellhall_basalt_colossus');

  // Now descent into Stratum 2 (Floor 11) succeeds cleanly!
  const stepF11 = service.advanceToFloor({
    passportId: delver,
    targetFloor: 11,
  });
  assert.equal(stepF11.ok, true);
  assert.equal(stepF11.stratumCode, 'F11-20');
});

test('W8-B7-08.4: Secret floors filter rare drops by WorldLootAvailability, enforce world_unique single-mint across 4-player co-op, and pass assertNoChecklistLeak', () => {
  const catalog = createDeepwellRewardCatalog();
  const serviceA = createHundredFloorDeepwellService({
    worldSeed: 'CINDER-ALPHA-1091',
    worldMode: 'friends',
    rewardCatalog: catalog,
  });
  const serviceB = createHundredFloorDeepwellService({
    worldSeed: 'CINDER-OMEGA-9473',
    worldMode: 'friends',
    rewardCatalog: catalog,
  });

  // Verify WorldLootAvailability produces partial subsets (< 12 of the 12 T3/T4 secret uniques) and differs across seeds
  const secretUniqueIds = DEEPWELL_SECRET_REWARD_DEFINITIONS.map((r) => r.rewardId);
  const availInA = secretUniqueIds.filter((id) =>
    isRewardAvailableInWorld(serviceA.worldLootAvailability, id)
  );
  const unavailInA = secretUniqueIds.filter(
    (id) => !isRewardAvailableInWorld(serviceA.worldLootAvailability, id)
  );
  assert.ok(
    availInA.length > 0 && availInA.length < secretUniqueIds.length,
    `Expected partial world subset of secret uniques, got ${availInA.length}/${secretUniqueIds.length}`
  );
  assert.ok(unavailInA.length > 0);

  const overlap = computeWorldLootOverlapMetrics(
    serviceA.worldLootAvailability,
    serviceB.worldLootAvailability
  );
  assert.equal(overlap.sameRarePool, false, 'Distinct world seeds must have distinct rare subsets');

  // 4-player co-op party passports
  const p1 = createPassportId();
  const p2 = createPassportId();
  const p3 = createPassportId();
  const p4 = createPassportId();
  const party = [p1, p2, p3, p4];
  const peer1 = createPeerId();

  // Case A: Pick a secret floor whose primary world_unique reward IS available in World A
  const availableSecretSpec = DEEPWELL_SECRET_FLOOR_CATALOG.find((s) =>
    availInA.includes(s.primaryUniqueRewardId)
  );
  assert.ok(availableSecretSpec);

  serviceA.subscribePeerToDeepwellFloor({
    peerId: peer1,
    passportId: p1,
    floorNumber: availableSecretSpec.anchorFloor,
    secretFloorId: availableSecretSpec.secretFloorId,
  });
  serviceA.buildPeerDeltaSyncFrame(peer1, { autoAdvanceAck: true });

  // Trigger secret floor discovery cleanly according to its qualitative triggerKind
  if (availableSecretSpec.triggerKind === 'mechanism_resonance') {
    const anchorDesc = serviceA.getFloorDescriptor(availableSecretSpec.anchorFloor);
    serviceA.resolveFloorMechanism({
      passportId: p1,
      floorNumber: availableSecretSpec.anchorFloor,
      mechanismAssetId: anchorDesc.puzzleAssetIds[0],
    });
  }

  const revealAvailable = serviceA.triggerSecretFloorDiscovery({
    passportId: p1,
    secretFloorId: availableSecretSpec.secretFloorId,
    sideShaftAnomalyDetected: availableSecretSpec.triggerKind === 'side_shaft_anomaly',
    serendipityCueObserved: availableSecretSpec.triggerKind === 'qualitative_serendipity',
  });
  assert.equal(revealAvailable.ok, true);
  assert.equal(revealAvailable.secretFloorId, availableSecretSpec.secretFloorId);
  // Qualitative omen contains zero raw numeric luck score or percentage
  assert.equal(typeof revealAvailable.qualitativeOmen.omenBand, 'string');
  assert.ok(!/\d+%/.test(revealAvailable.qualitativeOmen.readingZh));

  // First 4-player co-op defeat mints EXACTLY 1 world_unique instance to designated winner p2
  const firstKill = serviceA.settleSecretFloorBossDefeat({
    secretFloorId: availableSecretSpec.secretFloorId,
    participantPassportIds: party,
    designatedWinnerPassportId: p2,
    displayNamesById: {
      [p1]: '阿兰',
      [p2]: '琳恩',
      [p3]: '索尔',
      [p4]: '薇拉',
    },
  });
  assert.equal(firstKill.ok, true);
  assert.equal(firstKill.primaryUniqueAvailableInWorld, true);
  assert.equal(firstKill.grantedRewardId, availableSecretSpec.primaryUniqueRewardId);
  assert.equal(firstKill.winnerPassportId, p2);
  assert.equal(firstKill.mintedUniqueEntityCount, 1);

  // Replay or second attempt with a fresh passport p5 MUST NOT mint a duplicate world_unique copy!
  const p5 = createPassportId();
  const secondKill = serviceA.settleSecretFloorBossDefeat({
    secretFloorId: availableSecretSpec.secretFloorId,
    participantPassportIds: [p5, p1],
    designatedWinnerPassportId: p5,
  });
  assert.equal(secondKill.ok, true);
  assert.equal(secondKill.mintedUniqueEntityCount, 0);
  assert.deepEqual(serviceA.rewardGrantService.listClaimedWorldUniques(serviceA.worldId), [
    availableSecretSpec.primaryUniqueRewardId,
  ]);

  // All 4 co-op participants have clean experienced Personal Travel Journal (`《行旅手札》`) views with zero checklist leaks
  for (const pid of party) {
    const journalView = serviceA.getPersonalTravelJournalForPassport(pid);
    assert.equal(journalView.isEmpty, false);
    assert.ok(
      journalView.entries.some(
        (e) => e.entryId === `deepwell_secret_boss_${availableSecretSpec.secretFloorId}`
      )
    );
    const leakCheck = assertNoChecklistLeak(journalView);
    assert.equal(leakCheck.ok, true, leakCheck.violations.join('; '));
  }

  // Case B: Pick a secret floor whose primary world_unique reward is EXCLUDED from World A's subset
  const excludedSecretSpec = DEEPWELL_SECRET_FLOOR_CATALOG.find((s) =>
    unavailInA.includes(s.primaryUniqueRewardId)
  );
  assert.ok(excludedSecretSpec);

  const revealExcluded = serviceA.triggerSecretFloorDiscovery({
    passportId: p1,
    secretFloorId: excludedSecretSpec.secretFloorId,
    mechanismResonanceReady: true,
    sideShaftAnomalyDetected: true,
    serendipityCueObserved: true,
  });
  assert.equal(revealExcluded.ok, true);

  const excludedKill = serviceA.settleSecretFloorBossDefeat({
    secretFloorId: excludedSecretSpec.secretFloorId,
    participantPassportIds: party,
    designatedWinnerPassportId: p1,
  });
  assert.equal(excludedKill.ok, true);
  assert.equal(excludedKill.primaryUniqueAvailableInWorld, false);
  assert.notEqual(excludedKill.grantedRewardId, excludedSecretSpec.primaryUniqueRewardId);
  assert.ok(
    !serviceA.rewardGrantService
      .listClaimedWorldUniques(serviceA.worldId)
      .includes(excludedSecretSpec.primaryUniqueRewardId),
    'Excluded world_unique reward must never be minted in a world whose availability subset omits it'
  );

  // Verify RegionDelta sync frame omits full domain bundle and records boss.defeated + unique.reward.claimed
  const deltaFrame = serviceA.buildPeerDeltaSyncFrame(peer1, { autoAdvanceAck: true });
  assert.equal(deltaFrame.omitsFullDomainBundle, true);
  const deltaOps = deltaFrame.regionPatches.flatMap((p) => p.operations);
  assert.ok(deltaOps.some((op) => op.kind === 'encounter.revealed'));
  assert.ok(deltaOps.some((op) => op.kind === 'boss.defeated'));
  assert.ok(deltaOps.some((op) => op.kind === 'unique.reward.claimed'));
});

test('W8-B7-08.5: Source files pass strict IP, copy hygiene, zero-emoji, and zero-spaced-middle-dot checks', () => {
  const targetFiles = [
    'src/domain/deepwell/HundredFloorDeepwellService.js',
    'src/domain/deepwell/index.js',
  ];
  const emojiRegex = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
  const spacedDotRegex = /\s\u00b7|\u00b7\s/;
  const extraIpRegex = /\bSAO\b|刀剑神域|攻略组|来自深渊|Made in Abyss|阿比斯|生骸|白笛|奈落/i;

  for (const rel of targetFiles) {
    const abs = path.resolve(process.cwd(), rel);
    const content = fs.readFileSync(abs, 'utf8');
    const issues = scanSourceForCopyAndIp(content, rel);
    assert.deepEqual(issues, [], `Copy/IP issues in ${rel}: ${JSON.stringify(issues)}`);
    assert.equal(emojiRegex.test(content), false, `Forbidden emoji found in ${rel}`);
    assert.equal(spacedDotRegex.test(content), false, `Forbidden spaced middle-dot found in ${rel}`);

    const nonCommentLines = content
      .split(/\r?\n/)
      .filter((line) => {
        const t = line.trim();
        return !t.startsWith('//') && !t.startsWith('*') && !t.startsWith('/*');
      })
      .join('\n');
    assert.equal(extraIpRegex.test(nonCommentLines), false, `Forbidden external IP term in ${rel}`);
  }
});

test('W8-B7-08.6: MacroWorldGraph side-entrance hydration and Floor 100 centennial guardian RegionDelta catch-up convergence', () => {
  const worldSeed = 'CINDER-7042-GORGE';
  const mockGraphSideEntrances = Array.from({ length: 12 }, (_, idx) => ({
    id: `labyrinth_${String(idx + 1).padStart(2, '0')}_test_shaft`,
    nameZh: `荒野竖井${idx + 1}号`,
    targetStratumFloor: Math.floor(idx / 2) + 1,
    x: -400 + idx * 75,
    rimY: 16.5,
    z: 320 - idx * 55,
  }));

  const service = createHundredFloorDeepwellService({
    worldSeed,
    macroWorldGraph: { labyrinthSurfaceEntrances: mockGraphSideEntrances },
  });

  const overview = service.getNetworkOverview();
  assert.equal(overview.sideShaftCount, 12);
  assert.ok(overview.sideShafts.every((s) => s.deepwellId === deriveWorldDeepwellId(worldSeed)));
  assert.ok(new Set(overview.sideShafts.map((s) => s.stratumCode)).size >= 5);

  // Unlock Floor 90 & Floor 100 progression and defeat Floor 100 Centennial Cinder Archon
  const hero = createPassportId();
  const peer = createPeerId();
  const shaft90 = overview.sideShafts[overview.sideShafts.length - 1];
  service.unlockSideShaftFromInside({
    passportId: hero,
    shaftId: shaft90.shaftId,
    actorFloor: shaft90.connectFloor,
  });
  service.enterViaSideShaft({ passportId: hero, shaftId: shaft90.shaftId });

  // Clear intermediate guardian gates from shaft90.connectFloor up to Floor 100
  for (const gateFloor of DEEPWELL_RELAY_CAMP_FLOORS) {
    if (gateFloor >= shaft90.connectFloor && gateFloor < 100) {
      service.advanceToFloor({ passportId: hero, targetFloor: gateFloor });
      const gDesc = service.getFloorDescriptor(gateFloor);
      const res = service.resolveFloorGuardianBossEncounter({
        passportId: hero,
        floorNumber: gateFloor,
        activatedMechanismIds: gDesc.guardianBoss.arenaMechanismIds,
      });
      assert.equal(res.ok, true);
    }
  }

  const reach100 = service.advanceToFloor({ passportId: hero, targetFloor: 100 });
  assert.equal(reach100.ok, true);
  assert.equal(reach100.stratumCode, 'F91-100');

  const f100 = service.getFloorDescriptor(100);
  assert.deepEqual(f100.guardianBoss.arenaMechanismIds, [
    'c8_dwb_mech_centennial_throne_dais',
    'c8_dwb_mech_star_ward_plinth',
  ]);
  const clear100 = service.resolveFloorGuardianBossEncounter({
    passportId: hero,
    floorNumber: 100,
    activatedMechanismIds: f100.guardianBoss.arenaMechanismIds,
  });
  assert.equal(clear100.ok, true);

  // Verify ReconnectCatchupEnvelope replays Floor 100 state cleanly
  const catchup = service.regionDeltaStore.buildReconnectCatchupEnvelope({
    peerId: peer,
    passportId: hero,
    clientRevisions: { [f100.regionKey.regionId]: 0 },
    targetRegions: [f100.regionKey],
  });
  assert.equal(catchup.worldId, service.worldId);
  assert.ok(catchup.trailingPatches.length >= 1);
  const f100Snap = service.regionDeltaStore.getRegionSnapshot(f100.regionKey);
  assert.equal(
    Boolean(f100Snap.snapshotData.defeatedBosses[f100.guardianBoss.bossId]?.defeated),
    true
  );
});
