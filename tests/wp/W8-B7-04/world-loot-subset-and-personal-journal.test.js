/**
 * @file tests/wp/W8-B7-04/world-loot-subset-and-personal-journal.test.js
 * Wave 8 Track B Round B7 (W8-B7-04) Automated Verification Suite:
 *   1. 20-world-seed partial rare loot subset diversity, 100% T0/T1 retention,
 *      T4 dual-line guarantee (life >= 1 + adventure >= 1), and RareEncounterEngine alignment.
 *   2. RewardGrantService native world subset enforcement vs Cross-World / ClaimBox exemption,
 *      future-trade classification (`tradeEligibility`), and 4-char `originWorldDigest` (0 raw seed).
 *   3. 4-player co-op `world_unique` completion: strictly 1 physical entity (`__WORLD_SCOPE__`)
 *      plus teammate experienced 《行旅手札》 witness entries (`witnessRole: 'companion_witness'`).
 *   4. CombatMathAndAffixLootV10 per-world rare affix/set/trait partial subset filtering under
 *      strict `V19_ANTI_INFLATION_CAPS`.
 *   5. Global zero-checklist Personal Travel Journal enforcement (`assertNoChecklistLeak`,
 *      `isExperiencedJournalEntry`, `stripChecklistFieldsDeep`, `normalizeJournalCategory`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  JOURNAL_EMPTY_PROMPT_ZH,
  PERSONAL_JOURNAL_MODE,
  PERSONAL_JOURNAL_POLICY,
  assertNoChecklistLeak,
  buildPersonalTravelJournalView,
  isExperiencedJournalEntry,
  normalizeJournalCategory,
} from '../../../src/core/DiscoveryJournalRules.js';
import {
  createEncounterId,
  createPassportId,
  createWorldId,
} from '../../../src/core/IdentityIds.js';
import { createDefaultRewardCatalog } from '../../../src/core/RewardCatalog.js';
import {
  TRADE_ELIGIBILITY,
  classifyRewardTradeEligibility,
  computeWorldLootOverlapMetrics,
  generateWorldLootAvailability,
  isRewardAvailableInWorld,
} from '../../../src/core/WorldLootAvailability.js';
import {
  createRareEncounterEngine,
  createWorldRarityBudgetManager,
} from '../../../src/domain/encounters/index.js';
import { InventoryService } from '../../../src/domain/inventory/InventoryService.js';
import {
  ClaimBoxService,
  RewardGrantService,
  ensurePassportRewardSlices,
} from '../../../src/domain/rewards/index.js';
import {
  AffixLootGeneratorV10,
  ISEKAI_AND_ECOLOGY_AFFIXES_16,
  LEGENDARY_EQUIPMENT_SETS_16,
  V19_ANTI_INFLATION_CAPS,
  deriveWorldAffixLootSubsetV20,
  evaluateBoundedMechanicAffixBonusesV20,
  filterMechanicAffixRewardsForWorldV20,
} from '../../../src/rules/CombatMathAndAffixLootV10.js';
import { createProfileRosterStore } from '../../../src/save/ProfileRosterStore.js';

function makePassport(tag, nameZh) {
  const passportId = createPassportId({ deterministicSeed: `w8_b7_04_${tag}` });
  return ensurePassportRewardSlices(
    {
      version: 1,
      passportId,
      identity: { name: nameZh },
    },
    passportId
  );
}

test('W8-B7-04.1: 20 distinct world seeds yield genuinely partial & diverse T2-T4 loot subsets while preserving 100% T0/T1 and T4 life+adventure dual-line guarantees', () => {
  const masterCatalog = createDefaultRewardCatalog();
  const allDefs = masterCatalog.listAll();
  const masterByTier = {
    0: allDefs.filter((d) => d.rarityTier === 0),
    1: allDefs.filter((d) => d.rarityTier === 1),
    2: allDefs.filter((d) => d.rarityTier === 2),
    3: allDefs.filter((d) => d.rarityTier === 3),
    4: allDefs.filter((d) => d.rarityTier === 4),
  };

  const worlds = [];
  const rareSignatureSet = new Set();

  for (let i = 1; i <= 20; i += 1) {
    const rawSeed = `SECRET-W8B7-WORLD-SEED-${String(i).padStart(3, '0')}-CROWN`;
    const worldId = createWorldId({ deterministicSeed: `w8_b7_04_seed_${i}` });
    const budgetMgr = createWorldRarityBudgetManager({
      worldId,
      worldSeed: rawSeed,
      rewardCatalog: masterCatalog,
    });
    const engine = createRareEncounterEngine({
      budgetManager: budgetMgr,
      rewardCatalog: masterCatalog,
      worldName: `晨星第${i}纪元界域`,
    });

    const audit = budgetMgr.auditBudgetInvariants();
    assert.equal(
      audit.valid,
      true,
      `World #${i} failed budget/loot audit: ${audit.violations.join(', ')}`
    );

    const avail = budgetMgr.worldLootAvailability;
    assert.equal(avail.isChecklistExposedToPlayer, false);
    assert.match(avail.originWorldDigest, /^[A-F0-9]{4}$/);
    assert.equal(
      JSON.stringify(avail).includes(rawSeed),
      false,
      'WorldLootAvailability must NEVER leak raw worldSeed'
    );

    // 100% of T0 and T1 essentials must be available in every world
    for (const essential of [...masterByTier[0], ...masterByTier[1]]) {
      assert.equal(isRewardAvailableInWorld(avail, essential.rewardId), true);
      assert.equal(budgetMgr.isRewardAvailableInWorld(essential.rewardId), true);
    }

    // T2, T3, T4 must each be strictly < 100% of the master tier pool and >= 1
    assert.ok(
      avail.availableByTier.T2.length >= 1 &&
        avail.availableByTier.T2.length < masterByTier[2].length
    );
    assert.ok(
      avail.availableByTier.T3.length >= 1 &&
        avail.availableByTier.T3.length < masterByTier[3].length
    );
    assert.ok(
      avail.availableByTier.T4.length >= 2 &&
        avail.availableByTier.T4.length < masterByTier[4].length
    );

    // V20 Dual-line guarantee on T4 loot pool: >= 1 life AND >= 1 adventure/hybrid
    const t4Defs = avail.availableByTier.T4.map((id) => masterCatalog.get(id));
    assert.equal(
      t4Defs.some((d) => d.line === 'life' || d.category === 'life_masterwork'),
      true,
      `World #${i} missing T4 slow-life reward`
    );
    assert.equal(
      t4Defs.some((d) => d.line === 'adventure' || d.line === 'hybrid'),
      true,
      `World #${i} missing T4 adventure reward`
    );

    const rareSig = [
      ...avail.availableByTier.T2,
      ...avail.availableByTier.T3,
      ...avail.availableByTier.T4,
    ].join('|');
    rareSignatureSet.add(rareSig);

    // Resolve one T4 and one T3 encounter in this world and verify 100% of emitted rewardRequests belong to this world's subset!
    const explorer = makePassport(`explorer_${i}`, `行者${i}`);
    for (const targetTier of [3, 4]) {
      const opp = budgetMgr.listOpportunities({ tier: targetTier })[0];
      const tpl = engine.catalog.getTemplate(opp.templateId);
      engine.inspectClue({
        opportunityId: opp.opportunityId,
        clueId: tpl.clues[0].clueId,
        passportId: explorer.passportId,
        pursueImmediately: true,
        currentGameDay: i,
      });
      const sols = engine.listAvailableSolutions(opp.opportunityId);
      const resolved = engine.resolveEncounter({
        opportunityId: opp.opportunityId,
        solutionId: sols[0].solutionId,
        passportId: explorer.passportId,
        currentGameDay: i + 1,
      });
      assert.ok(resolved.rewardRequests.length >= 1);
      for (const req of resolved.rewardRequests) {
        const reqDef = masterCatalog.get(req.rewardDefinitionId);
        assert.ok(reqDef);
        if (reqDef.rarityTier >= 2) {
          assert.equal(
            isRewardAvailableInWorld(avail, req.rewardDefinitionId),
            true,
            `Resolved T${targetTier} reward "${req.rewardDefinitionId}" must belong to World #${i}'s partial subset`
          );
        }
        assert.equal(req.originWorldDigest, avail.originWorldDigest);
        assert.equal(
          [TRADE_ELIGIBILITY.TRADEABLE_FUTURE, TRADE_ELIGIBILITY.CHARACTER_BOUND].includes(
            req.tradeEligibility
          ),
          true
        );
        assert.equal(JSON.stringify(req).includes(rawSeed), false);
      }
    }

    worlds.push(avail);
  }

  // Across 20 distinct seeds, worlds must exhibit genuine rare-pool diversity (not identical subsets)
  assert.ok(
    rareSignatureSet.size >= 12,
    `Expected >= 12 distinct rare loot pools across 20 seeds, got ${rareSignatureSet.size}`
  );

  let nonIdenticalPairs = 0;
  let totalPairs = 0;
  let sumRareJaccard = 0;
  for (let a = 0; a < worlds.length; a += 1) {
    for (let b = a + 1; b < worlds.length; b += 1) {
      const metrics = computeWorldLootOverlapMetrics(worlds[a], worlds[b]);
      assert.equal(metrics.byTier.T0.jaccard, 1, 'T0 essentials must have 100% overlap across worlds');
      assert.equal(metrics.byTier.T1.jaccard, 1, 'T1 essentials must have 100% overlap across worlds');
      totalPairs += 1;
      sumRareJaccard += metrics.rareJaccard;
      if (!metrics.sameRarePool) {
        nonIdenticalPairs += 1;
      }
    }
  }
  const avgRareJaccard = sumRareJaccard / totalPairs;
  assert.ok(nonIdenticalPairs > totalPairs * 0.85);
  assert.ok(
    avgRareJaccard < 0.75,
    `Expected pairwise rare-pool Jaccard < 0.75 across 20 worlds, got ${avgRareJaccard.toFixed(3)}`
  );
});

test('W8-B7-04.2: RewardGrantService enforces native WorldLootAvailability, exempts Cross-World / ClaimBox withdrawals, and attaches tradeEligibility + originWorldDigest', () => {
  const catalog = createDefaultRewardCatalog();
  const worldIdA = createWorldId({ deterministicSeed: 'world_subset_alpha' });
  const worldIdB = createWorldId({ deterministicSeed: 'world_subset_beta' });
  const seedA = 'RAW-SEED-ALPHA-8812-DO-NOT-EXPOSE';
  const seedB = 'RAW-SEED-BETA-4409-DO-NOT-EXPOSE';

  const availA = generateWorldLootAvailability({
    worldId: worldIdA,
    worldSeed: seedA,
    masterCatalog: catalog,
  });
  const availB = generateWorldLootAvailability({
    worldId: worldIdB,
    worldSeed: seedB,
    masterCatalog: catalog,
  });

  // Pick a rare T2-T4 physical item present in World A but absent in World B
  const physicalCandidates = catalog
    .listAll()
    .filter(
      (d) =>
        d.rarityTier >= 2 &&
        ['weapon', 'armor_relic', 'life_masterwork'].includes(d.category) &&
        d.subtype !== 'recipe' &&
        d.subtype !== 'rare_companion'
    );
  const exclusiveToA = physicalCandidates.find(
    (d) => isRewardAvailableInWorld(availA, d.rewardId) && !isRewardAvailableInWorld(availB, d.rewardId)
  );
  assert.ok(exclusiveToA, 'Expected at least one physical rare reward available in World A but not World B');

  const tightInv = new InventoryService({ defaultMaxSlots: 1 });
  const claimBox = new ClaimBoxService();
  const rewardService = new RewardGrantService({
    rewardCatalog: catalog,
    inventoryService: tightInv,
    claimBoxService: claimBox,
    defaultWorldId: worldIdA,
    defaultWorldName: '晨星甲界',
    defaultWorldSeed: seedA,
    worldLootAvailabilityByWorldId: {
      [worldIdA]: availA,
      [worldIdB]: availB,
    },
  });

  const wanderer = makePassport('cross_world_traveler', '顾行舟');
  rewardService.registerPassport(wanderer);

  // 1. Native drop of `exclusiveToA` inside World B MUST be blocked!
  const illegalNativeDropInB = rewardService.grantFromEncounter({
    worldId: worldIdB,
    worldName: '翡翠乙界',
    worldSeed: seedB,
    opportunityId: createEncounterId({ deterministicSeed: 'enc_illegal_b' }),
    recipientPassportId: wanderer.passportId,
    recipientActorId: wanderer.passportId,
    rewardDefinitionId: exclusiveToA.rewardId,
  });
  assert.equal(illegalNativeDropInB.ok, false);
  assert.equal(illegalNativeDropInB.code, 'REWARD_NOT_IN_WORLD_LOOT_SUBSET');

  // 2. Fill bag to 1/1 in World A, then natively earn `exclusiveToA` in World A -> lands in ClaimBox!
  tightInv.addItems(wanderer.passportId, [{ id: 'ration_trail', quantity: 5 }]);
  const earnedInA = rewardService.grantFromEncounter({
    worldId: worldIdA,
    worldName: '晨星甲界',
    worldSeed: seedA,
    opportunityId: createEncounterId({ deterministicSeed: 'enc_valid_a' }),
    recipientPassportId: wanderer.passportId,
    recipientActorId: wanderer.passportId,
    targetPassport: wanderer,
    rewardDefinitionId: exclusiveToA.rewardId,
  });
  assert.equal(earnedInA.ok, true);
  assert.equal(earnedInA.deliveryTarget, 'claim_box');
  assert.equal(earnedInA.tradeEligibility, TRADE_ELIGIBILITY.TRADEABLE_FUTURE);
  assert.equal(earnedInA.originWorldDigest, availA.originWorldDigest);
  assert.equal(JSON.stringify(earnedInA).includes(seedA), false, 'Raw seedA must never leak');

  // 3. Traveler moves to World B (where `exclusiveToA` is NOT in World B's loot pool), frees a bag slot,
  //    and withdraws from ClaimBox -> MUST succeed cleanly with original World A provenance & digest intact!
  tightInv.removeItems(wanderer.passportId, [{ id: 'ration_trail', quantity: 5 }]);
  const pending = claimBox.listEntries(wanderer.passportId, { status: 'pending' });
  assert.equal(pending.length, 1);

  const withdrawnInB = rewardService.claimFromBoxInAnyWorld({
    currentWorldId: worldIdB,
    recipientPassportId: wanderer.passportId,
    claimEntryId: pending[0].claimEntryId,
    targetPassport: wanderer,
    inventoryService: tightInv,
    targetActorId: wanderer.passportId,
  });
  assert.equal(withdrawnInB.ok, true);
  assert.equal(withdrawnInB.crossWorldExempt, true);
  assert.equal(withdrawnInB.entry.itemInstance.originWorldDigest, availA.originWorldDigest);
  assert.equal(withdrawnInB.portableItem.originWorldDigest, availA.originWorldDigest);
  assert.equal(withdrawnInB.portableItem.tradeEligibility, TRADE_ELIGIBILITY.TRADEABLE_FUTURE);
  assert.equal(
    tightInv.hasItem(wanderer.passportId, { instanceId: earnedInA.receipt.grantedInstanceId }),
    true
  );

  // 4. Explicit cross-world settlement (`grantFromCrossWorldSettlement`) also passes cleanly in World B
  const crossSettlement = rewardService.grantFromCrossWorldSettlement({
    worldId: worldIdB,
    worldName: '翡翠乙界',
    originWorldDigest: availA.originWorldDigest,
    opportunityId: createEncounterId({ deterministicSeed: 'enc_guest_return_settlement' }),
    recipientPassportId: wanderer.passportId,
    rewardDefinitionId: 'rew_ttl_t3_hundred_feast_chef',
  });
  assert.equal(crossSettlement.ok, true);
  assert.equal(crossSettlement.receipt.crossWorldExempt, true);
  assert.equal(crossSettlement.tradeEligibility, TRADE_ELIGIBILITY.CHARACTER_BOUND);

  // 5. Exhaustively verify `tradeEligibility` rules across all reward archetypes
  const expectedClassifications = [
    ['rew_wpn_t4_cinder_bell_halberd', TRADE_ELIGIBILITY.TRADEABLE_FUTURE],
    ['rew_rel_t3_ember_surface_signet', TRADE_ELIGIBILITY.TRADEABLE_FUTURE],
    ['rew_app_t4_double_lined_travel_cloak', TRADE_ELIGIBILITY.TRADEABLE_FUTURE],
    ['rew_lif_t4_old_tailor_brass_shears', TRADE_ELIGIBILITY.TRADEABLE_FUTURE],
    ['rew_lif_t2_drought_heirloom_seedling', TRADE_ELIGIBILITY.TRADEABLE_FUTURE],
    ['rew_afx_t2_shallow_stride', TRADE_ELIGIBILITY.TRADEABLE_FUTURE],
    ['rew_ttl_t4_deepwell_pathfinder', TRADE_ELIGIBILITY.CHARACTER_BOUND],
    ['rew_skl_t4_layered_cloak_tailoring', TRADE_ELIGIBILITY.CHARACTER_BOUND],
    ['rew_skl_t4_frostgate_breaker_stance', TRADE_ELIGIBILITY.CHARACTER_BOUND],
    ['rew_lif_t0_stone_hearth_sourdough', TRADE_ELIGIBILITY.CHARACTER_BOUND],
  ];
  for (const [rewardId, expected] of expectedClassifications) {
    const def = catalog.get(rewardId);
    assert.equal(
      classifyRewardTradeEligibility(def),
      expected,
      `Reward ${rewardId} expected tradeEligibility="${expected}"`
    );
  }
});

test('W8-B7-04.3: 4-player co-op completion of world_unique encounter mints strictly 1 physical entity (__WORLD_SCOPE__) and writes companion_witness 《行旅手札》 entries for all teammates', () => {
  const worldId = createWorldId({ deterministicSeed: 'world_coop_witness_journal' });
  const rawSeed = 'SECRET-COOP-WORLD-7731';
  const budgetMgr = createWorldRarityBudgetManager({
    worldId,
    worldSeed: rawSeed,
  });
  const engine = createRareEncounterEngine({
    budgetManager: budgetMgr,
    worldName: '灰湾盟约界',
  });
  const invService = new InventoryService({ defaultMaxSlots: 20 });
  const rewardService = new RewardGrantService({
    rewardCatalog: engine.rewardCatalog,
    inventoryService: invService,
    defaultWorldId: worldId,
    defaultWorldName: '灰湾盟约界',
    defaultWorldSeed: rawSeed,
    worldLootAvailability: engine.worldLootAvailability,
    defaultTrustDomain: 'friends',
  });

  const p1 = makePassport('party_leader', '沈青梭');
  const p2 = makePassport('party_mate_2', '陆潮生');
  const p3 = makePassport('party_mate_3', '白桦伊芙');
  const p4 = makePassport('party_mate_4', '铜砧索林');
  const alt5 = makePassport('alt_farmer_5', '旁观小号');
  for (const p of [p1, p2, p3, p4, alt5]) {
    rewardService.registerPassport(p);
  }

  // Pick a world_unique T3/T4 physical reward that IS in this world's WorldLootAvailability
  const availDefs = engine.worldLootAvailability.availableRewardIds
    .map((id) => engine.rewardCatalog.get(id))
    .filter(Boolean);
  const worldUniqueDef = availDefs.find(
    (d) =>
      d.uniqueScope === 'world' &&
      (d.category === 'weapon' || d.category === 'armor_relic' || d.category === 'life_masterwork') &&
      d.subtype !== 'rare_companion'
  );
  assert.ok(worldUniqueDef, 'World subset should contain at least 1 world-unique physical reward');

  const oppId = createEncounterId({ deterministicSeed: 'enc_coop_apex_trial' });
  const partyRes = rewardService.grantMultiplayerOpportunity({
    worldId,
    worldName: '灰湾盟约界',
    worldSeed: rawSeed,
    opportunityId: oppId,
    stageId: 'climax_victory',
    rewardSlotId: 'slot_apex_heirloom',
    rewardDefinitionId: worldUniqueDef.rewardId,
    designatedWinnerPassportId: p1.passportId,
    participantPassportIds: [p1.passportId, p2.passportId, p3.passportId, p4.passportId],
    passportsById: {
      [p1.passportId]: p1,
      [p2.passportId]: p2,
      [p3.passportId]: p3,
      [p4.passportId]: p4,
    },
    sourceQuestName: '古钟深井共斗',
    sourceLocationName: '深井回响祭坛',
    acquiredGameDay: 24,
  });

  assert.equal(partyRes.ok, true);
  assert.equal(partyRes.mintedUniqueEntityCount, 1);
  assert.equal(invService.getItemCount(p1.passportId, worldUniqueDef.rewardId), 1);
  assert.equal(invService.getItemCount(p2.passportId, worldUniqueDef.rewardId), 0);
  assert.equal(invService.getItemCount(p3.passportId, worldUniqueDef.rewardId), 0);
  assert.equal(invService.getItemCount(p4.passportId, worldUniqueDef.rewardId), 0);

  // Alt character attempting to re-claim the world_unique reward receives 0 items
  const altReplay = rewardService.grantFromEncounter({
    worldId,
    opportunityId: oppId,
    stageId: 'climax_victory',
    rewardSlotId: 'slot_apex_heirloom',
    recipientPassportId: alt5.passportId,
    recipientActorId: alt5.passportId,
    rewardDefinitionId: worldUniqueDef.rewardId,
  });
  assert.equal(altReplay.ok, false);
  assert.equal(altReplay.code, 'WORLD_UNIQUE_ALREADY_CLAIMED');
  assert.equal(invService.getItemCount(alt5.passportId, worldUniqueDef.rewardId), 0);

  // Verify personal travel journals: p1 has `primary_recipient`, p2/p3/p4 each have `companion_witness`, alt5 is empty!
  const p1RawEntries = rewardService.getExperiencedJournalEntries(p1.passportId);
  assert.equal(p1RawEntries.length, 1);
  assert.equal(p1RawEntries[0].witnessRole, 'primary_recipient');
  assert.equal(p1RawEntries[0].originWorldDigest, engine.originWorldDigest);

  for (const mate of [p2, p3, p4]) {
    const rawMateEntries = rewardService.getExperiencedJournalEntries(mate.passportId);
    assert.equal(rawMateEntries.length, 1);
    assert.equal(rawMateEntries[0].witnessRole, 'companion_witness');
    assert.equal(rawMateEntries[0].rewardDefinitionId, worldUniqueDef.rewardId);
    assert.equal(isExperiencedJournalEntry(rawMateEntries[0]), true);

    const journalView = rewardService.getPersonalTravelJournal(mate.passportId);
    assert.equal(journalView.mode, PERSONAL_JOURNAL_MODE);
    assert.deepEqual(journalView.policy, PERSONAL_JOURNAL_POLICY);
    assert.equal(journalView.isEmpty, false);
    assert.equal(journalView.entries.length, 1);
    assert.equal(journalView.entries[0].titleZh, worldUniqueDef.nameZh);
    assert.equal(assertNoChecklistLeak(journalView).ok, true);
    assert.equal(JSON.stringify(journalView).includes(rawSeed), false);
  }

  const altJournal = rewardService.getPersonalTravelJournal(alt5.passportId);
  assert.equal(altJournal.isEmpty, true);
  assert.equal(altJournal.entries.length, 0);
  assert.equal(altJournal.presentCategories.length, 0);
  assert.equal(altJournal.emptyPromptZh, JOURNAL_EMPTY_PROMPT_ZH);
  assert.equal(assertNoChecklistLeak(altJournal).ok, true);
});

test('W8-B7-04.4: CombatMathAndAffixLootV10 enforces per-world rare affix/set/trait partial subsets and V19_ANTI_INFLATION_CAPS', () => {
  const catalog = createDefaultRewardCatalog();
  const rareAffixDefs = catalog.listAll().filter((d) => d.category === 'rare_affix');
  assert.ok(rareAffixDefs.length >= 3);

  const affixSubsets = [];
  const epicAffixSignatures = new Set();
  const observedMechAffixIdsAcrossWorlds = new Set();
  let worldsWithPartialMechAffixes = 0;

  for (let i = 1; i <= 20; i += 1) {
    const rawSeed = `SECRET-AFFIX-WORLD-SEED-${i}`;
    const worldAvail = generateWorldLootAvailability({
      worldSeed: rawSeed,
      masterCatalog: catalog,
    });
    const sub = deriveWorldAffixLootSubsetV20({
      worldSeed: rawSeed,
      worldLootAvailability: worldAvail,
    });

    assert.equal(sub.isChecklistExposedToPlayer, false);
    assert.equal(sub.tradeEligibility, TRADE_ELIGIBILITY.TRADEABLE_FUTURE);
    assert.equal(sub.originWorldDigest, worldAvail.originWorldDigest);
    assert.equal(JSON.stringify(sub).includes(rawSeed), false);

    // Partial subset invariants (< 100% of master rare pools)
    assert.ok(
      sub.availableEpicT3AffixIds.length >= 2 &&
        sub.availableEpicT3AffixIds.length < ISEKAI_AND_ECOLOGY_AFFIXES_16.length
    );
    assert.ok(
      sub.availableLegendarySetIds.length >= 2 &&
        sub.availableLegendarySetIds.length < Object.keys(LEGENDARY_EQUIPMENT_SETS_16).length
    );
    assert.ok(sub.availableLegendaryTraitIds.length >= 1 && sub.availableLegendaryTraitIds.length < 3);

    epicAffixSignatures.add(sub.availableEpicT3AffixIds.join(','));
    affixSubsets.push(sub);

    // Filter MechanicAffix RewardDefinitions against WorldLootAvailability
    const filteredMech = filterMechanicAffixRewardsForWorldV20(worldAvail, rareAffixDefs);
    assert.ok(filteredMech.length >= 0 && filteredMech.length <= rareAffixDefs.length);
    if (filteredMech.length < rareAffixDefs.length) {
      worldsWithPartialMechAffixes += 1;
    }
    for (const m of filteredMech) {
      assert.equal(isRewardAvailableInWorld(worldAvail, m.rewardId), true);
      observedMechAffixIdsAcrossWorlds.add(m.rewardId);
    }
  }
  assert.ok(
    worldsWithPartialMechAffixes >= 15,
    'Vast majority of worlds must contain a strict subset (< 100%) of cross-tier rare_affix rewards'
  );
  assert.ok(observedMechAffixIdsAcrossWorlds.size >= 2, 'Different world seeds should surface distinct rare_affix rewards');

  assert.ok(
    epicAffixSignatures.size >= 14,
    `Expected >= 14 distinct T3 affix subsets across 20 seeds, got ${epicAffixSignatures.size}`
  );

  // Generate 40 legendary/very_rare items in World #1 and verify every rolled affix, set, and trait belongs strictly to World #1's subset AND obeys V19 caps
  const world1Sub = affixSubsets[0];
  const allowedAffixSet = new Set(world1Sub.availableAffixIds);
  const allowedSetIds = new Set(world1Sub.availableSetIds);
  const allowedTraitIds = new Set(world1Sub.availableLegendaryTraitIds);

  const gen = new AffixLootGeneratorV10('loot_roller_w1', { worldAffixSubset: world1Sub });
  for (let k = 0; k < 40; k += 1) {
    const rarity = k % 2 === 0 ? 'legendary' : 'very_rare';
    const item = gen.generateEquipment({ rarity, allowRandomSet: true });
    assert.equal(item.tradeEligibility, TRADE_ELIGIBILITY.TRADEABLE_FUTURE);
    assert.equal(item.originWorldDigest, world1Sub.originWorldDigest);

    for (const aff of item.affixes) {
      assert.equal(
        allowedAffixSet.has(aff.id),
        true,
        `Rolled affix "${aff.id}" must belong to World #1 partial subset`
      );
    }
    if (item.setId) {
      assert.equal(
        allowedSetIds.has(item.setId),
        true,
        `Rolled equipment set "${item.setId}" must belong to World #1 partial subset`
      );
    }
    if (item.legendaryTrait) {
      assert.equal(
        allowedTraitIds.has(item.legendaryTrait.id),
        true,
        `Rolled legendary trait "${item.legendaryTrait.id}" must belong to World #1 partial subset`
      );
    }

    // Verify V19 bounded accuracy caps hold strictly
    assert.ok(item.attackBonus <= V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus);
    assert.ok(item.damageBonus <= V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus);
    assert.ok(item.acBonus <= V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus);
    assert.ok(item.spellDcBonus <= V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus);
  }

  // Verify V20 MechanicAffix combat evaluation still hard-clamps to V19_ANTI_INFLATION_CAPS
  const evalRes = evaluateBoundedMechanicAffixBonusesV20({}, [
    {
      affixId: 'afx_test_cap_1',
      oncePerTurn: true,
      internalCooldown: 1,
      exclusiveGroup: 'grp_a',
      budgetCost: 3,
      maxTriggerDepth: 2,
      selfTriggerAllowed: false,
      statModifiers: { attackBonus: 9, damageBonus: 12, acBonus: 9, critChanceBonusPct: 40, poiseBreakTotal: 99 },
    },
    {
      affixId: 'afx_test_cap_2',
      oncePerTurn: true,
      internalCooldown: 1,
      exclusiveGroup: 'grp_b',
      budgetCost: 3,
      maxTriggerDepth: 2,
      selfTriggerAllowed: false,
      statModifiers: { attackBonus: 9, damageBonus: 12 },
    },
  ]);
  assert.equal(evalRes.bonuses.attackBonus, V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus);
  assert.equal(evalRes.bonuses.damageBonus, V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus);
  assert.equal(evalRes.bonuses.acBonus, V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus);
  assert.equal(evalRes.bonuses.critChanceBonusPct, V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct);
  assert.equal(evalRes.bonuses.poiseBreakTotal, V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal);
});

test('W8-B7-04.5: Global Zero-Checklist Personal Travel Journal audit across Encounters, Rewards, and ProfileRosterStore rejects all unlit/locked/totalInCatalog leaks', async () => {
  const worldId = createWorldId({ deterministicSeed: 'world_journal_audit' });
  const hero = makePassport('journal_hero', '林栖梧');

  const budgetMgr = createWorldRarityBudgetManager({
    worldId,
    worldSeed: 'CINDER-JOURNAL-ZERO-CHECKLIST',
  });
  const engine = createRareEncounterEngine({
    budgetManager: budgetMgr,
    worldName: '白桦雾林界',
  });

  // 1. Before any experience, all 130+ planned world opportunities remain completely invisible in the journal (0 unlit slots!)
  const initialBudgetJournal = budgetMgr.exportExperiencedJournalView({
    worldName: '白桦雾林界',
    witnessPassportId: hero.passportId,
  });
  assert.equal(initialBudgetJournal.isEmpty, true);
  assert.equal(initialBudgetJournal.entries.length, 0);
  assert.equal(initialBudgetJournal.presentCategories.length, 0);
  assert.equal(assertNoChecklistLeak(initialBudgetJournal).ok, true);

  const initialEngineJournal = engine.getPersonalTravelJournal(hero.passportId);
  assert.equal(initialEngineJournal.isEmpty, true);
  assert.equal(initialEngineJournal.entries.length, 0);
  assert.equal(assertNoChecklistLeak(initialEngineJournal).ok, true);

  // 2. Experience 1 T3 encounter -> strictly 1 experienced entry appears, only 1 presentCategory tab ('奇遇')
  const opp = budgetMgr.listOpportunities({ tier: 3 })[0];
  const tpl = engine.catalog.getTemplate(opp.templateId);
  engine.inspectClue({
    opportunityId: opp.opportunityId,
    clueId: tpl.clues[0].clueId,
    passportId: hero.passportId,
    pursueImmediately: true,
    currentGameDay: 7,
  });

  const midJournal = engine.getPersonalTravelJournal(hero.passportId);
  assert.equal(midJournal.isEmpty, false);
  assert.equal(midJournal.entries.length, 1);
  assert.equal(midJournal.entries[0].category, normalizeJournalCategory('encounter'));
  assert.equal(midJournal.presentCategories.length, 1);
  assert.equal(midJournal.presentCategories[0].labelZh, '奇遇');
  assert.equal(assertNoChecklistLeak(midJournal).ok, true);

  // 3. Verify poisoned unlit/locked/checklist payloads are caught by `assertNoChecklistLeak` and filtered out by `buildPersonalTravelJournalView` & `ProfileRosterStore`
  const poisonedPayloads = [
    { totalInCatalog: 180, entries: [] },
    { remainingCount: 42, completionPercent: 18.5 },
    { entries: [{ entryId: 'e1', titleZh: '神秘剪影', locked: true, lit: false }] },
    '收集进度：12 / 180 已点亮 (6.7%)',
    '器物 (0) - 未解锁',
  ];
  for (const bad of poisonedPayloads) {
    const leakRes = assertNoChecklistLeak(bad);
    assert.equal(leakRes.ok, false, `Expected poisoned payload to fail assertNoChecklistLeak: ${JSON.stringify(bad)}`);
  }

  const mixedRaw = [
    {
      entryId: 'exp_dish_1',
      category: 'culinary',
      titleZh: '石炉麦香酸面包',
      noteZh: '在矿麓石窑品尝到的温热酸面包。',
      worldLabelZh: '白桦雾林界',
      totalInCatalog: 999,
      completionPercent: 5,
    },
    {
      entryId: 'unlit_ghost_2',
      category: 'relic',
      titleZh: '未知器物',
      locked: true,
      lit: false,
      discovered: false,
    },
    {
      entryId: 'unlit_ghost_3',
      category: 'ecology',
      titleZh: '未发现生灵',
      unlocked: false,
      isPlaceholder: true,
    },
  ];
  const cleanedView = buildPersonalTravelJournalView(mixedRaw);
  assert.equal(cleanedView.entries.length, 1);
  assert.equal(cleanedView.entries[0].entryId, 'exp_dish_1');
  assert.equal(cleanedView.entries[0].category, 'cuisine');
  assert.equal(assertNoChecklistLeak(cleanedView).ok, true);

  // 4. End-to-end integration with ProfileRosterStore.recordDiscovery + getPersonalTravelJournal
  const store = createProfileRosterStore({ allowMemoryFallback: true });
  const profRes = await store.createProfile({ profileId: 'prof_w8_b7_04_journal', displayName: '林栖梧档案' });
  assert.equal(profRes.ok, true);

  const rejectedUnlit = await store.recordDiscovery('prof_w8_b7_04_journal', {
    discoveryId: 'disc_locked_silhouette',
    category: 'relic',
    titleZh: '未解锁遗物',
    locked: true,
    unlocked: false,
  });
  assert.equal(rejectedUnlit.ok, false);
  assert.equal(rejectedUnlit.code, 'UNEXPERIENCED_DISCOVERY_REJECTED');

  const acceptedExp = await store.recordDiscovery('prof_w8_b7_04_journal', {
    discoveryId: midJournal.entries[0].entryId,
    category: midJournal.entries[0].category,
    titleZh: midJournal.entries[0].titleZh,
    noteZh: midJournal.entries[0].noteZh,
    originLabelZh: midJournal.entries[0].originLabelZh,
    worldLabelZh: midJournal.entries[0].worldLabelZh,
    discoveredByPassportId: hero.passportId,
    originWorldId: worldId,
  });
  assert.equal(acceptedExp.ok, true);

  const profileJournal = await store.getPersonalTravelJournal('prof_w8_b7_04_journal');
  assert.equal(profileJournal.ok, true);
  assert.equal(profileJournal.entries.length, 1);
  assert.equal(assertNoChecklistLeak(profileJournal.journal).ok, true);
  store.close();
});
