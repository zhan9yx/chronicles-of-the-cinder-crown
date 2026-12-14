/**
 * @file tests/wp/W8-B7-09/warfront-calamity-and-epic-encounters.test.js
 * Automated verification suite for Wave 8 Track B Round B7 — W8-B7-09:
 * 1. WarfrontAndCalamityDirector: all 24 C8 setpieces, 4-stage world evolution, RegionDelta hash chain.
 * 2. Strict Non-Coercion Redline: 0 raids & 0 forced combat pulls in 5 L0 hubs, plot_local estates, and slow-life players.
 * 3. Zero-Combat Relief & Postwar Rebuild Loop + Checklist-Free Personal Travel Journal.
 * 4. 8 New C9-Anchored World-Pool-Scoped T3/T4 Nonlinear Multi-Outcome Encounters.
 * 5. 14 New World-Pool-Scoped Rare Mechanic Affixes, Anti-Recursion, Anti-Inflation & Static Cycle Audit.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createPassportId,
  createWorldId,
} from '../../../src/core/IdentityIds.js';
import {
  SHARED_PUBLIC_HUB_IDS,
} from '../../../src/core/RealmVisibilityPolicy.js';
import {
  TRADE_ELIGIBILITY,
  generateWorldLootAvailability,
} from '../../../src/core/WorldLootAvailability.js';
import {
  assertNoChecklistLeak,
} from '../../../src/core/DiscoveryJournalRules.js';
import {
  createDefaultRewardCatalog,
} from '../../../src/core/RewardCatalog.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { PackLoader } from '../../../src/content/packs/PackLoader.js';

import {
  C8_WARFRONT_SETPIECE_MANIFEST,
  NON_COMBAT_SLOW_LIFE_ACTIVITIES,
  WARFRONT_EVOLUTION_STAGES,
  WARFRONT_SETPIECE_PACK_ID,
  WarfrontAndCalamityDirector,
  evaluatePlayerWarfrontProtection,
} from '../../../src/domain/worldevents/index.js';
import {
  C9_WORLD_POOL_EPIC_TEMPLATES,
  DEFAULT_RARE_ENCOUNTER_TEMPLATES,
  buildEncounterPersonalJournalView,
  createDefaultRareEncounterCatalog,
} from '../../../src/domain/encounters/RareEncounterCatalog.js';
import {
  WorldRarityBudgetManager,
} from '../../../src/domain/encounters/WorldRarityBudgetManager.js';
import {
  RareEncounterEngine,
} from '../../../src/domain/encounters/RareEncounterEngine.js';
import {
  APPROVED_MECHANIC_EFFECT_IDS,
  BUILTIN_MECHANIC_AFFIXES,
  MechanicAffixRegistry,
  MechanicAffixTriggerGuard,
  RARE_WORLD_POOL_MECHANIC_AFFIXES,
  V19_ANTI_INFLATION_CAPS,
  computeBoundedAffixStatBudget,
  validateMechanicAffixSpec,
} from '../../../src/domain/rewards/MechanicAffixRegistry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('W8-B7-09.1: WarfrontAndCalamityDirector integrates all 24 C8 setpieces and emits verifiable 4-stage RegionDeltaPatches', async () => {
  const worldId = createWorldId({ deterministicSeed: 'w8_b7_09_warfront_world_01' });
  const director = new WarfrontAndCalamityDirector({ worldId, domainId: 2, floorId: 0, epoch: 1 });

  assert.equal(C8_WARFRONT_SETPIECE_MANIFEST.length, 24);
  const packCheck = await director.verifyAndHydrateSetpiecePack();
  assert.equal(packCheck.ok, true);
  assert.equal(packCheck.packId, WARFRONT_SETPIECE_PACK_ID);
  assert.equal(packCheck.verifiedCount, 24);
  assert.deepEqual(packCheck.missingAssetIds, []);

  // Verify every single one of the 24 C8 setpieces is bound to >= 1 evolution stage and < 16 chars nameZh
  const stageCoverage = new Set();
  for (const item of C8_WARFRONT_SETPIECE_MANIFEST) {
    assert.ok(item.assetId.startsWith('c8_war_'));
    assert.ok(Array.from(item.nameZh).length < 16);
    assert.ok(item.activeStages.length >= 1);
    for (const st of item.activeStages) {
      assert.ok(WARFRONT_EVOLUTION_STAGES.includes(st));
    }
    stageCoverage.add(item.assetId);
  }
  assert.equal(stageCoverage.size, 24);

  // Run a full 4-stage realm_war campaign and a full 4-stage calamity_tide campaign
  const warStart = director.startCampaignEvent({
    regionId: 'reg_it_wolftrack_heath',
    regionNameZh: '苍狼砾石原',
    campaignKind: 'realm_war',
    gameDay: 10,
  });
  assert.equal(warStart.ok, true);
  assert.equal(warStart.campaign.stage, 'omen_warning');
  assert.equal(warStart.campaign.isMesh, undefined);
  assert.equal(warStart.campaign.isObject3D, undefined);

  const warCampaignId = warStart.campaign.campaignId;
  const expectedSequence = ['frontline_advance', 'relief_pacification', 'postwar_rebuild', 'completed_peaceful'];
  for (let i = 0; i < expectedSequence.length; i += 1) {
    const step = director.advanceCampaignStage({
      campaignId: warCampaignId,
      gameDay: 11 + i,
    });
    assert.equal(step.ok, true);
    assert.equal(step.currentStage, expectedSequence[i]);
    assert.ok(step.deltaPatch.toRevision > step.deltaPatch.fromRevision);
  }

  const tideStart = director.startCampaignEvent({
    regionId: 'reg_ca_cinderbell_shaft',
    regionNameZh: '哑钟古竖井',
    campaignKind: 'calamity_tide',
    gameDay: 20,
  });
  assert.equal(tideStart.ok, true);
  for (let i = 0; i < expectedSequence.length; i += 1) {
    const step = director.advanceCampaignStage({
      campaignId: tideStart.campaign.campaignId,
      gameDay: 21 + i,
    });
    assert.equal(step.ok, true);
    assert.equal(step.currentStage, expectedSequence[i]);
  }

  // Across the two campaigns, all 24 C8 setpieces must have been placed logically via RegionDelta
  const combinedPlaced = new Set([
    ...director.getCampaignSnapshot(warCampaignId).everPlacedSetpieceIds,
    ...director.getCampaignSnapshot(tideStart.campaign.campaignId).everPlacedSetpieceIds,
  ]);
  assert.equal(combinedPlaced.size, 24);

  // Verify contiguous hash chain on reg_it_wolftrack_heath patches
  const wolfPatches = director.listRegionDeltaPatches('reg_it_wolftrack_heath');
  assert.equal(wolfPatches.length, 5);
  for (let i = 1; i < wolfPatches.length; i += 1) {
    assert.equal(wolfPatches[i].fromRevision, wolfPatches[i - 1].toRevision);
    assert.equal(wolfPatches[i].baseHash, wolfPatches[i - 1].resultHash);
  }
});

test('W8-B7-09.2: Non-coercion redline strictly guarantees 0 raids & 0 forced combat pulls in 5 L0 hubs, plot_local estates, and non-opted-in slow-life players', () => {
  const worldId = createWorldId({ deterministicSeed: 'w8_b7_09_sanctuary_world_02' });
  const director = new WarfrontAndCalamityDirector({ worldId });

  // 1. None of the 5 L0 Shared Public Hubs (nor legacy hub aliases nor plot_local zones) can ever host a warfront campaign
  assert.equal(SHARED_PUBLIC_HUB_IDS.length, 5);
  for (const hubId of [...SHARED_PUBLIC_HUB_IDS, 'enclave_caravan_greysail_cove_port']) {
    const attempt = director.startCampaignEvent({
      regionId: hubId,
      campaignKind: 'calamity_tide',
    });
    assert.equal(attempt.ok, false);
    assert.equal(attempt.code, 'SANCTUARY_REGION_PROTECTED');
  }

  const plotAttempt = director.startCampaignEvent({
    regionId: 'reg_ms_sunwheat_market',
    zoneScope: 'plot_local',
  });
  assert.equal(plotAttempt.ok, false);
  assert.equal(plotAttempt.code, 'SANCTUARY_REGION_PROTECTED');

  // 2. Start an active frontline_advance warfront in an outer-world region
  const activeWar = director.startCampaignEvent({
    regionId: 'reg_ms_belltower_downs',
    regionNameZh: '残钟丘陵坡',
    campaignKind: 'realm_war',
  });
  director.advanceCampaignStage({ campaignId: activeWar.campaign.campaignId });
  assert.equal(director.getCampaignSnapshot(activeWar.campaign.campaignId).stage, 'frontline_advance');

  // 3. Players inside any of the 5 L0 hubs MUST get enemyRaidCount=0 & forcedCombatPull=false even if optInCombatFrontline=true
  for (const hubId of SHARED_PUBLIC_HUB_IDS) {
    const dispatch = director.evaluatePlayerEncounterDispatch(activeWar.campaign.campaignId, {
      hubId,
      regionId: 'reg_ms_belltower_downs',
      optInCombatFrontline: true,
    });
    assert.equal(dispatch.isProtected, true);
    assert.equal(dispatch.enemyRaidCount, 0);
    assert.equal(dispatch.forcedCombatPull, false);
    assert.equal(dispatch.optionalFrontlineEncounterCount, 0);
  }

  // 4. Players inside any plot_local estate, homestead, or leased shop MUST get 0 raids & 0 forced pulls
  for (const plotCtx of [
    { zoneScope: 'plot_local', regionId: 'reg_ms_belltower_downs', optInCombatFrontline: true },
    { plotId: 'plot_homestead_alpha', regionId: 'reg_ms_belltower_downs', optInCombatFrontline: true },
    { leasedShopId: 'shop_bakery_01', regionId: 'reg_ms_belltower_downs', optInCombatFrontline: true },
  ]) {
    const dispatch = director.evaluatePlayerEncounterDispatch(activeWar.campaign.campaignId, plotCtx);
    assert.equal(dispatch.isProtected, true);
    assert.equal(dispatch.enemyRaidCount, 0);
    assert.equal(dispatch.forcedCombatPull, false);
    assert.equal(dispatch.optionalFrontlineEncounterCount, 0);
  }

  // 5. Players right inside the outer-world warfront region who did NOT opt in OR are doing slow-life activities get 0 raids & 0 forced pulls
  const nonOptInDispatch = director.evaluatePlayerEncounterDispatch(activeWar.campaign.campaignId, {
    regionId: 'reg_ms_belltower_downs',
    optInCombatFrontline: false,
    currentActivity: 'exploring',
  });
  assert.equal(nonOptInDispatch.isProtected, true);
  assert.equal(nonOptInDispatch.enemyRaidCount, 0);
  assert.equal(nonOptInDispatch.forcedCombatPull, false);
  assert.equal(nonOptInDispatch.optionalFrontlineEncounterCount, 0);

  for (const activity of NON_COMBAT_SLOW_LIFE_ACTIVITIES) {
    const prot = evaluatePlayerWarfrontProtection({
      regionId: 'reg_ms_belltower_downs',
      optInCombatFrontline: true,
      currentActivity: activity,
    });
    assert.equal(prot.isProtected, true);
    assert.equal(prot.enemyRaidCount, 0);
    assert.equal(prot.forcedCombatPull, false);
  }

  // 6. Voluntary frontline combat opt-in outside protected zones exposes optional skirmish with 0 forced pull
  const voluntaryFrontline = director.evaluatePlayerEncounterDispatch(activeWar.campaign.campaignId, {
    regionId: 'reg_ms_belltower_downs',
    optInCombatFrontline: true,
    currentActivity: 'frontline_patrol',
  });
  assert.equal(voluntaryFrontline.isProtected, false);
  assert.equal(voluntaryFrontline.enemyRaidCount, 0);
  assert.equal(voluntaryFrontline.forcedCombatPull, false);
  assert.equal(voluntaryFrontline.optionalFrontlineEncounterCount, 1);
});

test('W8-B7-09.3: Zero-combat relief & postwar rebuild participation completes the full cycle and produces checklist-free personal travel journals', () => {
  const worldId = createWorldId({ deterministicSeed: 'w8_b7_09_relief_world_03' });
  const passportId = createPassportId({ deterministicSeed: 'slow_life_chef_mason_01' });
  const rewardCatalog = createDefaultRewardCatalog();

  const director = new WarfrontAndCalamityDirector({
    worldId,
    stageGoalProgress: 70,
  });

  const started = director.startCampaignEvent({
    regionId: 'reg_eb_birchdew_border',
    regionNameZh: '桦露林荫道',
    campaignKind: 'calamity_tide',
    gameDay: 5,
  });
  const cid = started.campaign.campaignId;

  // Step 1 (omen_warning -> frontline_advance): lamp oil to c8_war_alarm_bronze_belfry
  const step1 = director.contributeReliefOrRebuild({
    campaignId: cid,
    passportId,
    supplyKind: 'early_warning_oil',
    targetSetpieceId: 'c8_war_alarm_bronze_belfry',
    quantity: 2,
    gameDay: 5,
  });
  assert.equal(step1.ok, true);
  assert.equal(step1.zeroCombatRoute, true);
  assert.equal(step1.forcedCombatPull, false);
  assert.equal(step1.stageAdvanced, true);
  assert.equal(step1.currentStage, 'frontline_advance');

  // Step 2 (frontline_advance -> relief_pacification): herbal bandages to c8_war_field_triage_pavilion
  const step2 = director.contributeReliefOrRebuild({
    campaignId: cid,
    passportId,
    supplyKind: 'herbal_bandage',
    targetSetpieceId: 'c8_war_field_triage_pavilion',
    quantity: 2,
    gameDay: 6,
  });
  assert.equal(step2.currentStage, 'relief_pacification');

  // Step 3 (relief_pacification -> postwar_rebuild): hot porridge to c8_war_porridge_cauldron_shed + cloaks to c8_war_refugee_relief_shelter
  const step3a = director.contributeReliefOrRebuild({
    campaignId: cid,
    passportId,
    supplyKind: 'hot_porridge',
    targetSetpieceId: 'c8_war_porridge_cauldron_shed',
    quantity: 1,
    gameDay: 7,
  });
  assert.equal(step3a.stageAdvanced, false);
  const step3b = director.contributeReliefOrRebuild({
    campaignId: cid,
    passportId,
    supplyKind: 'warm_cloak_bundle',
    targetSetpieceId: 'c8_war_refugee_relief_shelter',
    quantity: 1,
    gameDay: 7,
  });
  assert.equal(step3b.currentStage, 'postwar_rebuild');

  // Step 4 (postwar_rebuild -> completed_peaceful): timber & masonry to c8_war_postwar_repair_scaffolding
  const step4 = director.contributeReliefOrRebuild({
    campaignId: cid,
    passportId,
    supplyKind: 'timber_and_masonry',
    targetSetpieceId: 'c8_war_postwar_repair_scaffolding',
    quantity: 2,
    gameDay: 8,
  });
  assert.equal(step4.stageAdvanced, true);
  assert.equal(step4.currentStage, 'completed_peaceful');

  for (const step of [step1, step2, step3a, step3b, step4]) {
    assert.equal(step.rewardRequests.length, 1);
    const req = step.rewardRequests[0];
    assert.equal(req.zeroCombatEligible, true);
    assert.ok(rewardCatalog.get(req.rewardDefinitionId), `Reward ${req.rewardDefinitionId} must exist in RewardCatalog`);
  }

  const journalView = director.getPersonalTravelJournalView(passportId);
  assert.equal(journalView.mode, 'personal_experienced_journal');
  assert.equal(journalView.entries.length, 5);
  assert.equal(assertNoChecklistLeak(journalView).ok, true);
  assert.equal('totalInCatalog' in journalView, false);
  assert.equal('unlitCount' in journalView, false);
  assert.equal('completionPercent' in journalView, false);
});

test('W8-B7-09.4: 8 new C9-anchored world-pool-scoped T3/T4 encounters verify real C9 pack assets, nonlinear single-clue entry, 3+ causal outcomes & world-pool scoping', async () => {
  const catalog = createDefaultRareEncounterCatalog();
  const rewardCatalog = createDefaultRewardCatalog();
  assert.equal(C9_WORLD_POOL_EPIC_TEMPLATES.length, 8);
  assert.equal(DEFAULT_RARE_ENCOUNTER_TEMPLATES.length, 54);
  assert.equal(catalog.size, 54);
  assert.equal(catalog.listWorldPoolScoped().length, 8);

  // Load real C9 packs and verify 100% of referenced c9_clu_*, c9_wpn_*, and c9_sig_* asset IDs exist!
  const registry = new PackRegistry();
  const loader = new PackLoader({ registry });
  const [cluePack, wpnPack, sigPack] = await Promise.all([
    loader.loadPack('pack_c9_rare_encounter_clue_sites'),
    loader.loadPack('pack_c9_signature_provenance_weapons'),
    loader.loadPack('pack_c9_signature_relics_and_garments'),
  ]);
  const extractIds = (loaded) =>
    new Set(
      (loaded?.descriptor?.entries || loaded?.entries || []).map((e) => e.assetId || e.id)
    );
  const realClueIds = extractIds(cluePack);
  const realWeaponIds = extractIds(wpnPack);
  const realSigIds = extractIds(sigPack);

  const experiencedRecords = [];

  for (const tpl of C9_WORLD_POOL_EPIC_TEMPLATES) {
    assert.equal(tpl.worldPoolScoped, true);
    assert.ok(tpl.rarityTier === 3 || tpl.rarityTier === 4);
    assert.ok(tpl.clues.length >= 3);
    assert.ok(tpl.solutions.length >= 3);
    assert.ok(tpl.fallbackPolicies.length >= 1);
    assert.ok(Array.from(tpl.nameZh).length < 16);

    for (const clue of tpl.clues) {
      assert.equal(clue.bypassesDialogueOrder, true);
      assert.ok(
        realClueIds.has(clue.clueSiteAssetId),
        `Missing clueSiteAssetId ${clue.clueSiteAssetId} in pack_c9_rare_encounter_clue_sites`
      );
    }
    for (const wpnId of tpl.c9AssetAnchors.signatureWeaponIds) {
      assert.ok(realWeaponIds.has(wpnId), `Missing weapon ${wpnId} in pack_c9_signature_provenance_weapons`);
    }
    for (const sigId of tpl.c9AssetAnchors.signatureRelicOrGarmentIds) {
      assert.ok(realSigIds.has(sigId), `Missing relic/garment ${sigId} in pack_c9_signature_relics_and_garments`);
    }

    // Verify nonlinear reverse entry (entering directly from the LAST clue without touching clue 0!)
    // and resolving different outcomes across isolated worlds
    const outcomePatches = new Set();
    for (let sIdx = 0; sIdx < tpl.solutions.length; sIdx += 1) {
      const sol = tpl.solutions[sIdx];
      for (const rb of sol.rewardBindings) {
        assert.ok(rewardCatalog.get(rb.rewardDefinitionId));
      }

      const simWorldId = createWorldId({
        deterministicSeed: `w8_b7_09_c9_${tpl.templateId}_sol_${sIdx}`,
      });
      const simPassportId = createPassportId({
        deterministicSeed: `p_c9_${tpl.templateId}_${sIdx}`,
      });
      const budgetManager = new WorldRarityBudgetManager({
        worldId: simWorldId,
        worldSeed: `C9-SIM-${tpl.templateId}-${sIdx}`,
        catalog,
        tuningOverrides: { forcedFamilyIds: [tpl.familyId] },
        initialLifecycleState: 'available',
      });
      const engine = new RareEncounterEngine({ budgetManager, rewardCatalog });
      const opp = budgetManager
        .listOpportunities({ tier: tpl.rarityTier })
        .find((o) => o.templateId === tpl.templateId);
      assert.ok(opp, `Forced family ${tpl.familyId} must spawn opportunity for ${tpl.templateId}`);

      const reverseClue = tpl.clues[(tpl.clues.length - 1 - sIdx + tpl.clues.length) % tpl.clues.length];
      const clueEntry = engine.inspectClue({
        opportunityId: opp.opportunityId,
        clueId: reverseClue.clueId,
        passportId: simPassportId,
        pursueImmediately: true,
        currentGameDay: 3,
      });
      assert.equal(clueEntry.lifecycleState, 'active');
      assert.equal(clueEntry.entryClueId, reverseClue.clueId);

      const resolved = engine.resolveEncounter({
        opportunityId: opp.opportunityId,
        solutionId: sol.solutionId,
        passportId: simPassportId,
        participantPassportIds: [simPassportId],
        currentGameDay: 4,
      });
      assert.equal(resolved.lifecycleState, 'resolved');
      assert.ok(resolved.regionOperations.length >= 2);
      assert.ok(resolved.rewardRequests.length >= 1);
      const mutKey = resolved.worldMutations.map((m) => `${m.operationKind}:${m.targetEntityId}:${m.mutationId}`).join('|');
      outcomePatches.add(mutKey);
    }
    assert.equal(outcomePatches.size, tpl.solutions.length, 'Each solution must emit a distinct world mutation hash');

    experiencedRecords.push({
      entryId: `exp_${tpl.templateId}`,
      titleZh: tpl.nameZh,
      noteZh: tpl.summaryZh,
      regionNameZh: '四境奇遇',
      recordedAtGameDay: 9,
    });
  }

  // Verify WorldLootAvailability produces distinct, non-empty per-world subsets across seeds
  const subsetsSeen = new Set();
  for (let i = 1; i <= 12; i += 1) {
    const pool = generateWorldLootAvailability({
      worldSeed: `CINDER-W8-B7-POOL-SEED-${i}`,
      worldId: createWorldId({ deterministicSeed: `pool_world_${i}` }),
    });
    assert.equal(pool.isChecklistExposedToPlayer, false);
    const availableEpic = catalog.listAvailableForWorld(pool, { onlyWorldPoolScoped: true });
    assert.ok(availableEpic.length >= 1 && availableEpic.length < 8);
    subsetsSeen.add(availableEpic.map((t) => t.templateId).join(','));
  }
  assert.ok(subsetsSeen.size >= 3, 'Different world seeds must yield distinct C9 epic encounter subsets');

  const journal = buildEncounterPersonalJournalView(experiencedRecords);
  assert.equal(assertNoChecklistLeak(journal).ok, true);
});

test('W8-B7-09.5: 14 new world-pool-scoped rare MechanicAffixes enforce maxTriggerDepth <= 2, V19_ANTI_INFLATION_CAPS, tradeable_future & 0 circular imports', () => {
  assert.equal(RARE_WORLD_POOL_MECHANIC_AFFIXES.length, 14);
  assert.equal(BUILTIN_MECHANIC_AFFIXES.length, 21);
  assert.ok(APPROVED_MECHANIC_EFFECT_IDS.length >= 25);

  const registry = new MechanicAffixRegistry();
  assert.equal(registry.listAll().length, 21);
  assert.equal(registry.listWorldPoolScoped().length, 14);

  // Verify archetype coverage across all 5 required rare affix families
  assert.equal(registry.listByArchetype('parry_resonance').length, 3);
  assert.equal(registry.listByArchetype('terrain_ward').length, 3);
  assert.equal(registry.listByArchetype('prism_chain').length, 3);
  assert.equal(registry.listByArchetype('part_stance_break').length, 2);
  assert.equal(registry.listByArchetype('slow_life_zero_loss_craft').length, 3);

  const guard = new MechanicAffixTriggerGuard(registry);

  for (const spec of registry.listWorldPoolScoped()) {
    const validCheck = validateMechanicAffixSpec(spec);
    assert.equal(validCheck.ok, true);
    assert.ok(spec.maxTriggerDepth >= 1 && spec.maxTriggerDepth <= 2);
    assert.equal(spec.selfTriggerAllowed, false);
    assert.equal(spec.oncePerTurn, true);
    assert.equal(spec.worldPoolScoped, true);
    assert.equal(spec.tradeEligibility, TRADE_ELIGIBILITY.TRADEABLE_FUTURE);
    assert.ok(Array.from(spec.nameZh).length < 16);

    if (spec.archetype === 'slow_life_zero_loss_craft') {
      assert.equal(spec.craftModifiers.requiresBaseMaterialInput, true);
      assert.equal(spec.craftModifiers.allowsZeroCostInfiniteProduction, false);
    }

    // Trigger depth 1 succeeds; self-trigger or exceeding maxTriggerDepth is strictly blocked
    const firstFire = guard.tryTrigger({
      actorId: 'actor_test_01',
      affixId: spec.affixId,
      eventType: spec.triggerEvent,
      currentDepth: 1,
    });
    assert.equal(firstFire.allowed, true);

    const selfLoop = guard.tryTrigger({
      actorId: 'actor_test_02',
      affixId: spec.affixId,
      eventType: spec.triggerEvent,
      currentDepth: firstFire.nextContext.currentDepth,
      causalAffixChain: firstFire.nextContext.causalAffixChain,
      causalExclusiveGroups: firstFire.nextContext.causalExclusiveGroups,
    });
    assert.equal(selfLoop.allowed, false);

    const depth3Attempt = guard.tryTrigger({
      actorId: 'actor_test_03',
      affixId: spec.affixId,
      eventType: spec.triggerEvent,
      currentDepth: 3,
    });
    assert.equal(depth3Attempt.allowed, false);
    assert.equal(depth3Attempt.reasonCode, 'MAX_TRIGGER_DEPTH_EXCEEDED');
  }

  // Reject illegal zero-cost infinite production craft affix
  const illegalZeroCost = validateMechanicAffixSpec({
    ...RARE_WORLD_POOL_MECHANIC_AFFIXES[11],
    affixId: 'afx_illegal_free_printer',
    craftModifiers: {
      requiresBaseMaterialInput: false,
      allowsZeroCostInfiniteProduction: true,
    },
  });
  assert.equal(illegalZeroCost.ok, false);
  assert.ok(illegalZeroCost.errors.some((e) => e.code === 'ZERO_COST_INFINITE_PRODUCTION_FORBIDDEN'));

  // Verify V19_ANTI_INFLATION_CAPS clamping even when stacking high-budget rare affixes
  const clamped = computeBoundedAffixStatBudget(RARE_WORLD_POOL_MECHANIC_AFFIXES, {
    enhancementPlus: 3,
    attackBonus: 3,
    damageBonus: 4,
    acBonus: 4,
  });
  assert.ok(clamped.enhancementPlus <= V19_ANTI_INFLATION_CAPS.maxEnhancementPlus);
  assert.ok(clamped.combinedAttackBonus <= V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus);
  assert.ok(clamped.combinedDamageBonus <= V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus);
  assert.ok(clamped.acBonus <= V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus);
  assert.ok(clamped.spellDcBonus <= V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus);
  assert.ok(clamped.critChanceBonusPct <= V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct);
  assert.ok(clamped.poiseBreakTotal <= V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal);

  // Verify WorldLootAvailability subset diversity for worldPoolScoped affixes
  const affixSubsets = new Set();
  for (let i = 1; i <= 10; i += 1) {
    const pool = generateWorldLootAvailability({
      worldSeed: `CINDER-AFFIX-SEED-${i}`,
      worldId: createWorldId({ deterministicSeed: `affix_pool_world_${i}` }),
    });
    const avail = registry.listAvailableForWorld(pool, { onlyWorldPoolScoped: true });
    assert.ok(avail.length >= 2 && avail.length < 14);
    affixSubsets.add(avail.map((a) => a.affixId).join(','));
  }
  assert.ok(affixSubsets.size >= 3);

  // Verify 0 static circular imports across all modified/new domain entrypoints
  const entryFiles = [
    path.join(REPO_ROOT, 'src/domain/worldevents/index.js'),
    path.join(REPO_ROOT, 'src/domain/encounters/RareEncounterCatalog.js'),
    path.join(REPO_ROOT, 'src/domain/rewards/MechanicAffixRegistry.js'),
  ];
  const importRe = /\bimport\s+(?:[^'"]+?\s+from\s+)?['"](\.[^'"]+)['"]/g;
  const visited = new Set();
  const stack = new Set();
  const cycles = [];

  function dfs(filePath) {
    if (stack.has(filePath)) {
      cycles.push([...stack, filePath]);
      return;
    }
    if (visited.has(filePath) || !fs.existsSync(filePath)) return;
    visited.add(filePath);
    stack.add(filePath);
    const code = fs.readFileSync(filePath, 'utf8');
    let match;
    while ((match = importRe.exec(code)) !== null) {
      const resolved = path.resolve(path.dirname(filePath), match[1]);
      dfs(resolved);
    }
    stack.delete(filePath);
  }

  for (const entry of entryFiles) {
    dfs(entry);
  }
  assert.deepEqual(cycles, [], `Detected static circular imports: ${JSON.stringify(cycles)}`);
});
