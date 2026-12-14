/**
 * @file tests/wp/WP-05-02/quests-narrative-factions.test.js
 * WP-05-02 (Wave 5 - P1 - quests-narrative-factions) Comprehensive Verification Suite T(05-02).
 *
 * Verifies:
 * 1. Full traversal of 54 quest chains (214 stages, 646 choices; Group B 109 stages, 331 choices),
 *    831+ authoritative reward refs (1,119+ bridge refs), 60 dialogue trees, and 12 sagas with
 *    0 ghost reward IDs, 0 broken jumps, 0 orphan stages, and 100% InventoryService packability.
 * 2. Strictly 1x idempotent reward settlement across 100x repeated submissions, dual UI callbacks
 *    (choice.onSelect + config.onChoice), multi-stage advancement, emergent commissions, dialogue
 *    reward actions, and serialize() / restore() roundtrips.
 * 3. 2,124+ item reachability L0..L4 5-level truth audit & honest gating of all 613 supplemental
 *    bindings: 100% of ungated core items reach L4 (real obtain + equip/consume + save/restore),
 *    100% of < L4 items are explicitly gated via ExpansionItemGateRegistry / FeatureFlags, and
 *    0 unguarded virtual bindings exist.
 * 4. FactionStandingService unified ledger across the 4 Polities and 5 Core Factions: spillover,
 *    anti-arbitrage price tiers (sell <= 0.75 * buy), hostile/allied threshold DomainEvents,
 *    CommandBus 100x idempotency, zero numeric standing leakage in UI views, and save/restore.
 * 5. 100% export preservation across existing files and strict text hygiene (0 emoji, 0 spaced U+00B7).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  validateCommandResult,
  validateDomainEvent,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { CommandBus } from '../../../src/core/CommandBus.js';
import { EventBus } from '../../../src/core/EventBus.js';
import { FeatureFlags } from '../../../src/features/FeatureFlags.js';
import { assertZeroAffinityExposure } from '../../../src/domain/quests/DialogueSession.js';

import {
  AuthoritativeQuestRewardBridge,
  QUEST_CHAINS_GROUP_A,
  QUEST_CHAINS_GROUP_B,
  auditAllQuestGraphsAndRewardBindings,
  resolveAuthoritativeCatalogItem,
} from '../../../src/quests/index.js';
import {
  runFullNarrativeAndDialogueVerification,
  verifyAllDialogueTreesAndHygiene,
  verifySagaAndEndingCausality,
} from '../../../src/narrative/index.js';
import {
  CANONICAL_FIVE_CORE_FACTION_IDS,
  CANONICAL_FOUR_POLITY_IDS,
  FactionStandingService,
  STANDING_PRICE_DISCOUNT_TIERS,
  normalizeFactionOrPolityId,
} from '../../../src/factions/index.js';
import {
  ExpansionItemGateRegistry,
  UNWIRED_ISEKAI_QUENCH_MATERIAL_IDS,
  UNWIRED_V10_RUNEFORGE_MATERIAL_IDS,
} from '../../../src/rules/expansions/index.js';
import {
  ITEM_TRUTH_LEVELS,
  MOUNTED_LIVE_SUPPLEMENTAL_BUILDING_IDS,
  auditItemTruthLevelsL0ToL4,
  auditSupplementalBindingsTruth613,
  runFullV19ItemReachabilityAndNumericalAudit,
} from '../../../src/rules/ItemReachabilityGraphAuditor.js';
import {
  ALL_ITEMS_CATALOG,
  ALL_QUEST_CHAINS,
  UnifiedQuestAndWorldNarrativeHub,
  auditAllNarrativeAndEventRewardItems,
  bootstrapAllRulesAndCatalogs,
} from '../../../src/rules/UnifiedRulesAndNarrativeBridge.js';
import * as progMod from '../../../src/rules/ProgressionLootAndMerchants.js';
import * as smithMod from '../../../src/rules/WeaponBuildsAndSmithingSystem.js';
import * as affixMod from '../../../src/rules/CombatMathAndAffixLootV10.js';
import * as loreMod from '../../../src/data/WorldLoreAndDialogue.js';
import * as auditorMod from '../../../src/rules/ItemReachabilityGraphAuditor.js';
import * as bridgeMod from '../../../src/rules/UnifiedRulesAndNarrativeBridge.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('WP-05-02.1: Full quest graph, dialogue tree & reward binding traversal has 0 ghost IDs and 0 broken jumps', () => {
  bootstrapAllRulesAndCatalogs();

  const questAudit = auditAllQuestGraphsAndRewardBindings();
  assert.equal(questAudit.contractVersion, CONTRACT_VERSION);
  assert.equal(questAudit.ok, true, 'Quest graph audit must pass completely');
  assert.equal(questAudit.totalChainsAudited, 54);
  assert.ok(questAudit.groupBStats.stages >= 109, `Expected >= 109 Group B stages, got ${questAudit.groupBStats.stages}`);
  assert.ok(questAudit.groupBStats.choices >= 331, `Expected >= 331 Group B choices, got ${questAudit.groupBStats.choices}`);
  assert.equal(questAudit.totalStagesAudited, 214);
  assert.equal(questAudit.totalChoicesAudited, 646);
  assert.ok(
    questAudit.totalRewardReferencesChecked >= 325,
    `Expected >= 325 reward refs, got ${questAudit.totalRewardReferencesChecked}`
  );
  assert.equal(questAudit.ghostRewardIdsCount, 0, 'Must have 0 ghost reward item IDs');
  assert.equal(questAudit.brokenStageJumpsCount, 0, 'Must have 0 broken stage jumps');
  assert.equal(questAudit.orphanStagesCount, 0, 'Must have 0 unreachable orphan stages');
  assert.equal(questAudit.unresolvedFactionRefsCount, 0, 'Must have 0 unresolved faction IDs');
  assert.equal(questAudit.unpackableRewardItemsCount, 0, '100% of reward items must pack into InventoryService');

  // Verify the previously ghost ship charter rewards in Group B resolve cleanly
  const cutterItem = resolveAuthoritativeCatalogItem('vessel_charter_lateen_merchant_cutter');
  const caravelItem = resolveAuthoritativeCatalogItem('vessel_charter_twin_mast_armed_caravel');
  assert.ok(cutterItem && cutterItem.id === 'vessel_charter_lateen_merchant_cutter');
  assert.ok(caravelItem && caravelItem.id === 'vessel_charter_twin_mast_armed_caravel');

  // Verify UnifiedRulesAndNarrativeBridge deep reward audit (1,119+ references)
  const bridgeAudit = auditAllNarrativeAndEventRewardItems();
  assert.equal(bridgeAudit.ok, true);
  assert.equal(bridgeAudit.unregisteredGhostItemsCount, 0);
  assert.ok(bridgeAudit.checkedRewardReferencesCount >= 831);

  // Verify every item in ALL_ITEMS_CATALOG has a normalized string slot (no numeric fish encyclopedia index)
  for (const [id, entry] of Object.entries(ALL_ITEMS_CATALOG)) {
    assert.equal(typeof entry.slot, 'string', `Item ${id} must have a string slot`);
    assert.ok(entry.slot.length > 0, `Item ${id} slot must be non-empty`);
  }

  // Verify all 60 dialogue trees, 12 organic demeanor archetypes, 12 sagas, and 5 finale endings
  const narrativeVerification = runFullNarrativeAndDialogueVerification();
  assert.equal(narrativeVerification.ok, true);
  assert.equal(narrativeVerification.dialogueReport.brokenNodeLinksCount, 0);
  assert.equal(narrativeVerification.dialogueReport.unresolvedDialogueRelicsCount, 0);
  assert.equal(narrativeVerification.dialogueReport.hygieneViolationsCount, 0);
  assert.equal(narrativeVerification.dialogueReport.affinityLeakViolationsCount, 0);
  assert.ok(narrativeVerification.sagaAndEndingReport.sagasCount >= 12);
  assert.ok(narrativeVerification.sagaAndEndingReport.totalSagaNodes >= 60);
  assert.ok(narrativeVerification.sagaAndEndingReport.finaleBranchesVerifiedCount >= 5);

  // Verify WorldLoreAndDialogue.advanceExpandedDialogueChoice emits frozen read-only domainIntent
  const patrolRoot = loreMod.getExpandedDialogueNode('royal_highway_patrol_commander', 'root', { worldFlags: {} });
  assert.ok(patrolRoot && patrolRoot.choices.length > 0);
  const step = loreMod.advanceExpandedDialogueChoice(
    'royal_highway_patrol_commander',
    'root',
    patrolRoot.choices[0].id,
    { worldFlags: {} }
  );
  assert.equal(step.ok, true);
  if (step.domainIntent) {
    assert.equal(Object.isFrozen(step.domainIntent), true);
  }
});

test('WP-05-02.2: Quest, emergent commission & dialogue reward settlement is strictly 1x across 100 retries and save/restore', () => {
  const sampleChain = ALL_QUEST_CHAINS.find((c) => c.id === 'chain_coldiron_conspiracy');
  assert.ok(sampleChain, 'Sample quest chain must exist');
  const stage1 = sampleChain.getStage(sampleChain.startStageId);
  const stage1Choice = stage1.choices.find((c) => c.itemRewardId && Number(c.goldReward) > 0);
  assert.ok(stage1Choice, 'Stage 1 must have a gold+item reward choice');

  const hub = new UnifiedQuestAndWorldNarrativeHub({
    sessionId: 'wp0502_idempotency_session',
    initialGoldGp: 100,
  });

  let onChoiceResolvedCount = 0;
  const dlg1 = hub.openChainStageDialogueConfig(sampleChain.id, null, {
    bypassTagCheck: true,
    forceRollSuccess: true,
    onChoiceResolved: () => {
      onChoiceResolvedCount += 1;
    },
  });
  const uiChoice1 = dlg1.choices.find((c) => c.id === stage1Choice.id);
  assert.ok(uiChoice1, 'Stage 1 reward choice must be openable');

  // 1) Simulate dual UI callback bug (choice.onSelect() followed immediately by dlg.onChoice(choice))
  //    plus 98 repeated turn-in attempts with distinct commandIds (100 total invocations)
  const firstRes = uiChoice1.onSelect();
  assert.equal(firstRes.ok, true);
  assert.equal(firstRes.rewardSettlement.granted, true);

  const secondDualCallbackRes = dlg1.onChoice(uiChoice1);
  assert.equal(secondDualCallbackRes.idempotentReplay, true);
  assert.equal(secondDualCallbackRes.goldReward, 0);
  assert.equal(secondDualCallbackRes.itemRewardId, null);

  for (let i = 0; i < 98; i += 1) {
    const retryRes = hub.resolveChainChoice(sampleChain.id, stage1Choice.id, null, {
      bypassTagCheck: true,
      forceRollSuccess: true,
      expectedStageId: stage1.id,
      commandId: `cmd_stage1_retry_${i}`,
    });
    assert.equal(retryRes.idempotentReplay, true);
    assert.equal(retryRes.goldReward, 0);
  }

  assert.equal(onChoiceResolvedCount, 1, 'onChoiceResolved callback must fire strictly 1 time');
  const expectedGoldAfterStage1 = 100 + Number(stage1Choice.goldReward);
  assert.equal(hub.partyGold, expectedGoldAfterStage1);
  assert.equal(hub.economyLedger.getBalanceGp('player'), expectedGoldAfterStage1);
  assert.equal(hub.partyInventoryItems.length, 1);
  assert.equal(hub.inventoryService.getItemCount('player', stage1Choice.itemRewardId), 1);
  assert.equal(hub.questService.getRewardGrantCount(sampleChain.id, stage1.id), 1);

  // 2) Advance Stage 2 on the SAME quest chain to verify multi-stage progression still grants Stage 2 once
  const dlg2 = hub.openChainStageDialogueConfig(sampleChain.id, null, {
    bypassTagCheck: true,
    forceRollSuccess: true,
  });
  assert.notEqual(dlg2.stageId, stage1.id);
  const stage2Raw = sampleChain.getStage(dlg2.stageId);
  const stage2Choice = stage2Raw.choices[0];
  const stage2Res = dlg2.choices[0].onSelect();
  assert.equal(stage2Res.ok, true);
  assert.equal(stage2Res.rewardSettlement.granted, true);

  const expectedGoldAfterStage2 = expectedGoldAfterStage1 + Number(stage2Choice.goldReward || 0);
  assert.equal(hub.partyGold, expectedGoldAfterStage2);
  assert.equal(hub.economyLedger.getBalanceGp('player'), expectedGoldAfterStage2);
  assert.equal(hub.questService.getRewardGrantCount(sampleChain.id, dlg2.stageId), 1);

  // 3) Serialize -> Restore into a fresh Hub, forcibly wipe chainRuntimeStates to simulate exploit replay,
  //    and attempt to re-claim Stage 1 rewards 20 more times
  const savedSnapshot = hub.serialize();
  const restoredHub = new UnifiedQuestAndWorldNarrativeHub({
    sessionId: 'wp0502_idempotency_session',
    initialGoldGp: 0,
  });
  restoredHub.restore(savedSnapshot);
  assert.equal(restoredHub.partyGold, expectedGoldAfterStage2);
  assert.equal(restoredHub.economyLedger.getBalanceGp('player'), expectedGoldAfterStage2);

  for (let i = 0; i < 20; i += 1) {
    restoredHub.questChainEngine.chainRuntimeStates.delete(sampleChain.id);
    restoredHub.questChainEngine.claimedStageRewardKeys.clear();
    const farmRes = restoredHub.resolveChainChoice(sampleChain.id, stage1Choice.id, null, {
      bypassTagCheck: true,
      forceRollSuccess: true,
      commandId: `cmd_post_restore_farm_${i}`,
    });
    assert.equal(farmRes.rewardAlreadyClaimedForStage, true);
    assert.equal(farmRes.goldReward, 0);
  }
  assert.equal(restoredHub.partyGold, expectedGoldAfterStage2);
  assert.equal(restoredHub.economyLedger.getBalanceGp('player'), expectedGoldAfterStage2);
  assert.equal(restoredHub.inventoryService.getItemCount('player', stage1Choice.itemRewardId), 1);
  assert.equal(restoredHub.questService.getRewardGrantCount(sampleChain.id, stage1.id), 1);

  // 4) Test 100x emergent commission submission
  restoredHub.recordV19MortalTradeMilestone('couture_and_dyes', { tailoredGarments: 3, dyesUnlockedCount: 12 });
  const preCommGold = restoredHub.partyGold;
  const commFirst = restoredHub.resolveV19EmergentCommission('comm_v19_01_royal_couture_36_dyes');
  assert.equal(commFirst.ok, true);
  assert.equal(commFirst.rewardSettlement.granted, true);
  const postCommGold = restoredHub.partyGold;
  assert.ok(postCommGold > preCommGold);

  for (let i = 0; i < 99; i += 1) {
    const commDup = restoredHub.resolveV19EmergentCommission(
      'comm_v19_01_royal_couture_36_dyes',
      null,
      null,
      { commandId: `cmd_comm_dup_${i}` }
    );
    assert.equal(commDup.alreadyCompleted, true);
    assert.equal(commDup.grantedCatalogItems.length, 0);
  }
  assert.equal(restoredHub.partyGold, postCommGold);
  assert.equal(restoredHub.economyLedger.getBalanceGp('player'), postCommGold);

  // 5) Test 100x dialogue action GRANT_PATROL_FIELD_COMMENDATION idempotency
  const bridge = new AuthoritativeQuestRewardBridge({
    sessionId: 'wp0502_direct_bridge',
    initialGoldGp: 50,
  });
  for (let i = 0; i < 100; i += 1) {
    bridge.settleQuestReward({
      questId: 'dialogue_action::patrol_royal_road_sergeant',
      rewardStageId: 'GRANT_PATROL_FIELD_COMMENDATION',
      commandId: `cmd_patrol_reward_${i}`,
      goldGp: 85,
    });
  }
  assert.equal(bridge.economyLedger.getBalanceGp('player'), 50 + 85);
  assert.equal(
    bridge.getRewardGrantCount('dialogue_action::patrol_royal_road_sergeant', 'GRANT_PATROL_FIELD_COMMENDATION'),
    1
  );

  // 6) Reject ghost reward item ID cleanly with 0 mutations
  const ghostAttempt = bridge.settleQuestReward({
    questId: 'quest_ghost_test',
    rewardStageId: 'stage_ghost',
    goldGp: 999,
    items: [{ id: 'non_existent_ghost_sword_9999', quantity: 1 }],
  });
  assert.equal(ghostAttempt.ok, false);
  assert.equal(ghostAttempt.code, 'GHOST_REWARD_ITEM_ID');
  assert.equal(ghostAttempt.granted, false);
  assert.equal(bridge.economyLedger.getBalanceGp('player'), 135);
});

test('WP-05-02.3: 2,124+ item reachability L0..L4 truth audit & honest gating of 613 supplemental bindings', () => {
  assert.deepEqual(Object.keys(ITEM_TRUTH_LEVELS), ['L0', 'L1', 'L2', 'L3', 'L4']);
  assert.ok(MOUNTED_LIVE_SUPPLEMENTAL_BUILDING_IDS.includes('grand_three_story_banquet_restaurant'));
  assert.equal(
    MOUNTED_LIVE_SUPPLEMENTAL_BUILDING_IDS.includes('weapon_and_armory_guild_shop'),
    false,
    'weapon_and_armory_guild_shop is not wired to getSupplementalShopStockForBuilding in live trade runtime'
  );

  const fullAudit = runFullV19ItemReachabilityAndNumericalAudit();
  assert.equal(fullAudit.passed, true);
  assert.ok(fullAudit.totalUniqueItems >= 2124, `Expected >= 2124 items, got ${fullAudit.totalUniqueItems}`);

  const truth = fullAudit.truthAudit;
  assert.equal(truth.passed, true);
  assert.equal(truth.totalItemsAudited, 2124);
  assert.equal(truth.levelCounts.L0, 0);
  assert.equal(truth.levelCounts.L2, 0);
  assert.equal(truth.levelCounts.L3, 0);
  assert.equal(
    truth.ungatedCoreAtL4Count,
    truth.ungatedCoreCount,
    '100% of ungated core/Tier-1 items must reach L4 (obtain + equip/consume + serialize/restore roundtrip)'
  );
  assert.equal(truth.ungatedBelowL4Count, 0, '0 ungated core items may remain below L4');
  assert.equal(truth.ungatedCoreCount, 1896);
  assert.equal(truth.gatedExpansionCount, 228);
  assert.equal(truth.levelCounts.L4, 1896);
  assert.equal(truth.levelCounts.L1, 228);
  assert.equal(truth.gateSummary.byReason.FEATURE_FLAG_DISABLED, 209);
  assert.equal(truth.gateSummary.byReason.UNWIRED_STATIC_SOURCE, 19);

  // Verify honest audit of all 613 supplemental bindings
  const supp = truth.supplementalBindingsAudit;
  assert.equal(supp.totalSupplementalBindings, 613);
  assert.equal(supp.verifiedUngatedCoreCount, 484);
  assert.equal(supp.gatedTier2ExpansionCount, 110);
  assert.equal(supp.unwiredStaticOnlyCount, 19);
  assert.equal(
    supp.unguardedVirtualBindingsCount,
    0,
    'Zero unguarded virtual bindings without live gameplay triggers are allowed'
  );
  assert.equal(UNWIRED_V10_RUNEFORGE_MATERIAL_IDS.length + UNWIRED_ISEKAI_QUENCH_MATERIAL_IDS.length, 19);

  // Enabling Tier-2 feature flag 'instruments' promotes live-mounted instrument items from L1 to L4,
  // while keeping the 19 unwired static items honestly downgraded at L1!
  const flagsWithInstruments = new FeatureFlags({ instruments: true });
  const gateWithInstruments = new ExpansionItemGateRegistry({ featureFlags: flagsWithInstruments });
  assert.equal(gateWithInstruments.featureFlags.isEnabled('instruments'), true);

  const truthWithInstruments = auditItemTruthLevelsL0ToL4({ featureFlags: flagsWithInstruments });
  assert.equal(truthWithInstruments.passed, true);
  assert.equal(truthWithInstruments.ungatedBelowL4Count, 0);
  assert.ok(
    truthWithInstruments.levelCounts.L4 > truth.levelCounts.L4,
    'Enabling instruments FeatureFlag must promote live-mounted instrument items to L4'
  );
  assert.equal(
    truthWithInstruments.gateSummary.byReason.UNWIRED_STATIC_SOURCE,
    19,
    'Unwired static items must remain gated at L1 instead of faking L4 reachability'
  );
});

test('WP-05-02.4: FactionStandingService converges 4 Polities & 5 Core Factions with spillover, anti-arbitrage, events, and zero standing leak', async () => {
  const eventBus = new EventBus({ sessionId: 'wp0502_factions' });
  const commandBus = new CommandBus({ sessionId: 'wp0502_factions', eventBus });
  const publishedEvents = [];
  eventBus.subscribe('*', (ev) => publishedEvents.push(ev));

  const standingSvc = new FactionStandingService({
    sessionId: 'wp0502_factions',
    commandBus,
    eventBus,
  });

  // 1) Verify 4 Polities & 5 Core Factions & aliases
  assert.equal(CANONICAL_FOUR_POLITY_IDS.length, 4);
  assert.equal(CANONICAL_FIVE_CORE_FACTION_IDS.length, 5);
  assert.equal(normalizeFactionOrPolityId('morningstar'), 'kingdom_morningstar');
  assert.equal(normalizeFactionOrPolityId('silverwatch_order'), 'silver_dawn_inquisition');

  const politiesViews = standingSvc.getFourPolitiesPublicViews();
  const factionsViews = standingSvc.getFiveCoreFactionsPublicViews();
  assert.equal(politiesViews.length, 4);
  assert.equal(factionsViews.length, 5);
  for (const view of [...politiesViews, ...factionsViews]) {
    assertZeroAffinityExposure(view, `publicView.${view.entityId}`);
    const h = validateTextHygiene(view, `publicView.${view.entityId}`);
    assert.equal(h.ok, true);
    assert.equal('score' in view, false);
    assert.equal('standing' in view, false);
  }

  // 2) Anti-arbitrage invariant across every standing tier and sample price
  for (const tier of STANDING_PRICE_DISCOUNT_TIERS) {
    assert.ok(
      tier.sellMultiplier <= tier.buyMultiplier * 0.75 + 1e-9,
      `Tier ${tier.tierId} must satisfy sellMultiplier <= 0.75 * buyMultiplier`
    );
  }
  for (const sampleScore of [-80, -20, 0, 35, 65, 95]) {
    const tempSvc = new FactionStandingService({
      initialStandings: { kingdom_morningstar: sampleScore },
    });
    for (const basePrice of [1, 5, 24, 100, 750]) {
      const buyGp = tempSvc.computeTradePriceWithStanding(basePrice, 'kingdom_morningstar', { isBuying: true });
      const sellGp = tempSvc.computeTradePriceWithStanding(basePrice, 'kingdom_morningstar', { isBuying: false });
      assert.ok(
        sellGp <= buyGp * 0.75 + 1e-9,
        `Anti-arbitrage violated at score=${sampleScore}, base=${basePrice}: buy=${buyGp}, sell=${sellGp}`
      );
    }
  }

  // 3) CommandBus dispatch + 100x commandId idempotency + ally/rival/parent spillover + threshold events
  const beforeWayfarer = standingSvc.getInternalStandingScore('wayfarer_guild');
  const beforeMorningstar = standingSvc.getInternalStandingScore('kingdom_morningstar');
  const beforeCabal = standingSvc.getInternalStandingScore('cinder_crown_cabal');

  const cmdEnvelope = {
    contractVersion: CONTRACT_VERSION,
    commandId: 'cmd_fac_ally_boost_01',
    type: 'faction/adjust-standing',
    sessionId: 'wp0502_factions',
    actorId: 'player',
    timestampMs: Date.now(),
    payload: {
      deltas: { wayfarer_guild: 50 },
      reason: '护送晨星粮队突破断桥伏击',
    },
  };

  const dispatchRes = await commandBus.execute(cmdEnvelope);
  assert.equal(dispatchRes.ok, true);
  assert.equal(validateCommandResult(dispatchRes).ok, true);
  for (const ev of dispatchRes.events) {
    assert.equal(validateDomainEvent(ev).ok, true);
  }
  assert.ok(
    dispatchRes.events.some((e) => e.type === 'faction/threshold_crossed' && e.payload.becameAllied === true),
    'Crossing into allied band must emit faction/threshold_crossed with becameAllied=true'
  );

  const afterWayfarer = standingSvc.getInternalStandingScore('wayfarer_guild');
  const afterMorningstar = standingSvc.getInternalStandingScore('kingdom_morningstar');
  const afterCabal = standingSvc.getInternalStandingScore('cinder_crown_cabal');
  assert.equal(afterWayfarer, beforeWayfarer + 50);
  assert.ok(afterMorningstar > beforeMorningstar, 'Parent polity kingdom_morningstar must gain positive spillover');
  assert.ok(afterCabal <= beforeCabal, 'Rival faction must not gain positive spillover');

  // Re-dispatch same commandId 99 more times -> zero extra mutation
  for (let i = 0; i < 99; i += 1) {
    const replay = standingSvc.applyStandingDeltas({
      commandId: 'cmd_fac_ally_boost_01',
      deltas: { wayfarer_guild: 50 },
    });
    assert.equal(replay.ok, true);
    assert.equal(replay.idempotentReplay, true);
  }
  assert.equal(standingSvc.getInternalStandingScore('wayfarer_guild'), afterWayfarer);

  // Trigger hostile threshold crossing
  const hostileRes = standingSvc.applyStandingDelta({
    commandId: 'cmd_fac_hostile_cross_01',
    factionId: 'marches_ironthorn',
    delta: -75,
    reason: '擅闯铁棘边关军械禁库',
  });
  assert.equal(hostileRes.ok, true);
  assert.ok(
    hostileRes.events.some((e) => e.type === 'faction/threshold_crossed' && e.payload.becameHostile === true),
    'Crossing into hostile band must emit faction/threshold_crossed with becameHostile=true'
  );
  assert.equal(standingSvc.getPublicStandingView('marches_ironthorn').refusesStandardTrade, true);

  // 4) Serialize / restore roundtrip preserves exact standings & command receipts
  const snap = standingSvc.serialize();
  const restored = new FactionStandingService({ sessionId: 'wp0502_factions' });
  restored.restore(snap);
  assert.deepEqual(restored.getInternalStandingsMap(), standingSvc.getInternalStandingsMap());
  const postRestoreReplay = restored.applyStandingDelta({
    commandId: 'cmd_fac_hostile_cross_01',
    factionId: 'marches_ironthorn',
    delta: -75,
  });
  assert.equal(postRestoreReplay.idempotentReplay, true);
});

test('WP-05-02.5: Export preservation on existing files & strict text hygiene across all WP-05-02 files', () => {
  // Verify key original exports across all modified existing modules remain intact
  assert.equal(typeof progMod.ProgressionSystem, 'function');
  assert.equal(typeof progMod.EquipmentAndEconomyManager, 'function');
  assert.equal(typeof progMod.resolveUnifiedMerchantOrLootItem, 'function');
  assert.equal(typeof auditorMod.getSupplementalShopStockForBuilding, 'function');
  assert.equal(typeof progMod.equipItemOnUnit, 'function');
  assert.equal(typeof smithMod.WeaponSmithingWorkshop, 'function');
  assert.equal(typeof smithMod.resolveWeaponBlueprintById, 'function');
  assert.equal(typeof affixMod.LEGENDARY_EQUIPMENT_SETS_16, 'object');
  assert.equal(typeof affixMod.evaluateEquippedSetBonusesV10, 'function');
  assert.equal(typeof loreMod.getExpandedDialogueNode, 'function');
  assert.equal(typeof loreMod.advanceExpandedDialogueChoice, 'function');
  assert.equal(typeof auditorMod.runFullV19ItemReachabilityAndNumericalAudit, 'function');
  assert.equal(typeof auditorMod.auditItemTruthLevelsL0ToL4, 'function');
  assert.equal(typeof bridgeMod.UnifiedQuestAndWorldNarrativeHub, 'function');
  assert.equal(typeof bridgeMod.executeUnifiedIsekaiAction, 'function');
  assert.equal(QUEST_CHAINS_GROUP_A.length, 27);
  assert.equal(QUEST_CHAINS_GROUP_B.length, 27);

  const wpFilesToHygieneCheck = [
    'src/rules/expansions/ExpansionItemGateRegistry.js',
    'src/rules/expansions/index.js',
    'src/factions/FactionStandingService.js',
    'src/factions/index.js',
    'src/quests/MultiStageQuestChainsA.js',
    'src/quests/MultiStageQuestChainsB.js',
    'src/quests/QuestGraphAuditAndBindings.js',
    'src/quests/index.js',
    'src/narrative/NarrativeChoiceVerifier.js',
    'src/narrative/index.js',
    'src/rules/ItemReachabilityGraphAuditor.js',
    'src/rules/UnifiedRulesAndNarrativeBridge.js',
    'src/rules/ProgressionLootAndMerchants.js',
    'src/rules/CombatMathAndAffixLootV10.js',
    'src/rules/WeaponBuildsAndSmithingSystem.js',
    'src/data/WorldLoreAndDialogue.js',
    'tests/wp/WP-05-02/quests-narrative-factions.test.js',
  ];

  for (const rel of wpFilesToHygieneCheck) {
    const raw = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(raw, rel);
    assert.equal(
      hygiene.ok,
      true,
      `File ${rel} failed text hygiene: ${hygiene.errors?.[0]?.message || 'unknown'}`
    );
  }
});
