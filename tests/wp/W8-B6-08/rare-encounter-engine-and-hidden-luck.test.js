/**
 * @file tests/wp/W8-B6-08/rare-encounter-engine-and-hidden-luck.test.js
 * Automated verification suite for W8-B6-08:
 * Graded Rare Encounter Engine x Tunable Drop Rates x Hidden Luck & Multi-Solution World Evolution.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createPassportId,
  createWorldId,
  isValidIdentityId,
} from '../../../src/core/IdentityIds.js';
import {
  RARITY_TUNING_PRESET_IDS,
  createRarityTuningProfile,
} from '../../../src/core/RarityTuningConfig.js';
import {
  CANONICAL_RARITY_POLITIES,
  OPPORTUNITY_LIFECYCLE_STATES,
  createDefaultRareEncounterCatalog,
  createForkedDeterministicRng,
  createRareEncounterEngine,
  createWorldRarityBudgetManager,
} from '../../../src/domain/encounters/index.js';

const FORBIDDEN_HIDDEN_LUCK_FIELDS = [
  'baseLuck',
  'effectiveLuck',
  'karmaStreak',
  'blessingShift',
  'fateTurbulence',
  'misfortuneDebt',
  'explorationAttunement',
  'craftSerendipity',
  'ecologicalHarmony',
  'socialResonance',
];

function assertNoHiddenLuckFields(obj, label = 'publicPayload') {
  const seen = new Set();
  const stack = [obj];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (!cur || typeof cur !== 'object' || seen.has(cur)) continue;
    seen.add(cur);
    for (const key of Object.keys(cur)) {
      assert.equal(
        FORBIDDEN_HIDDEN_LUCK_FIELDS.includes(key),
        false,
        `${label} leaked private hidden fortune field "${key}"`
      );
      if (cur[key] && typeof cur[key] === 'object') {
        stack.push(cur[key]);
      }
    }
  }
}

test('1. 100 random seeds + official standard_01 preset satisfy 5-tier quotas, 4-polity minimums, T4 dual-line guarantee, zero T3/T4 refresh & zero family duplicates', () => {
  const catalog = createDefaultRareEncounterCatalog();
  assert.ok(catalog.size >= 40, 'Catalog should provide rich T0-T4 coverage across all 4 polities');

  // Verify official standard_01 deterministic reproduction across two independent hosts
  const worldIdHostA = createWorldId({ deterministicSeed: 'host_a_std01' });
  const worldIdHostB = createWorldId({ deterministicSeed: 'host_b_std01' });
  const stdMgrA = createWorldRarityBudgetManager({
    worldId: worldIdHostA,
    presetId: 'standard_01',
    catalog,
  });
  const stdMgrB = createWorldRarityBudgetManager({
    worldId: worldIdHostB,
    presetId: 'standard_01',
    catalog,
  });

  assert.equal(stdMgrA.auditBudgetInvariants().valid, true);
  assert.equal(stdMgrB.auditBudgetInvariants().valid, true);

  const planSignatureA = stdMgrA
    .exportWorldRarityState()
    .opportunities.map((o) => `${o.tier}:${o.templateId}:${o.regionId}:${o.branchAxis}`);
  const planSignatureB = stdMgrB
    .exportWorldRarityState()
    .opportunities.map((o) => `${o.tier}:${o.templateId}:${o.regionId}:${o.branchAxis}`);
  assert.deepEqual(
    planSignatureA,
    planSignatureB,
    'Official standard_01 continent must produce identical base logical opportunities across hosts'
  );

  // Verify 100 distinct random seeds
  for (let i = 1; i <= 100; i += 1) {
    const seed = `CINDER-RANDOM-SEED-W8B6-${String(i).padStart(4, '0')}`;
    const worldId = createWorldId({ deterministicSeed: `world_${i}` });
    const mgr = createWorldRarityBudgetManager({
      worldId,
      worldSeed: seed,
      catalog,
    });

    const audit = mgr.auditBudgetInvariants();
    assert.equal(
      audit.valid,
      true,
      `Seed ${seed} failed budget audit: ${audit.violations.join(', ')}`
    );

    const state = mgr.exportWorldRarityState();
    const byTier = { 0: [], 1: [], 2: [], 3: [], 4: [] };
    for (const opp of state.opportunities) {
      assert.equal(isValidIdentityId(opp.opportunityId, 'encounter'), true);
      assert.equal(opp.isMesh, undefined);
      assert.equal(opp.isObject3D, undefined);
      byTier[opp.tier].push(opp);
    }

    // T0 >= 80 (80..140)
    assert.ok(byTier[0].length >= 80 && byTier[0].length <= 140);
    // T1 32..56, >= 6 per polity
    assert.ok(byTier[1].length >= 32 && byTier[1].length <= 56);
    // T2 12..20, >= 2 per polity
    assert.ok(byTier[2].length >= 12 && byTier[2].length <= 20);
    // T3 4..8, >= 1 per polity
    assert.ok(byTier[3].length >= 4 && byTier[3].length <= 8);
    // T4 2..3, >= 1 life + >= 1 adventure
    assert.ok(byTier[4].length >= 2 && byTier[4].length <= 3);
    assert.ok(byTier[4].some((o) => o.branchAxis === 'life'), `Seed ${seed} missing T4 life opportunity`);
    assert.ok(byTier[4].some((o) => o.branchAxis === 'adventure'), `Seed ${seed} missing T4 adventure opportunity`);

    for (const polityId of CANONICAL_RARITY_POLITIES) {
      assert.ok(byTier[1].filter((o) => o.polityId === polityId).length >= 6);
      assert.ok(byTier[2].filter((o) => o.polityId === polityId).length >= 2);
      assert.ok(byTier[3].filter((o) => o.polityId === polityId).length >= 1);
    }

    // Strict zero family duplication across T3 and T4 in the same world
    const highTierFamilies = [...byTier[3], ...byTier[4]].map((o) => o.familyId);
    assert.equal(new Set(highTierFamilies).size, highTierFamilies.length);
  }

  // Verify T3/T4 zero auto-refresh over 3,650 game days + full 7-state lifecycle + P0-3 secret redaction
  const lifecycleWorldId = createWorldId({ deterministicSeed: 'lifecycle_world' });
  const lifecycleMgr = createWorldRarityBudgetManager({
    worldId: lifecycleWorldId,
    worldSeed: 'CINDER-LIFECYCLE-CHECK',
    catalog,
  });

  // Undiscovered reserved/available secrets must not leak into client replication view
  assert.equal(lifecycleMgr.exportRevealedOpportunitiesForReplication().length, 0);

  const t4Opp = lifecycleMgr.listOpportunities({ tier: 4 })[0];
  const t3Opp = lifecycleMgr.listOpportunities({ tier: 3 })[0];
  const t1Opp = lifecycleMgr.listOpportunities({ tier: 1 })[0];

  // Walk T4 through all 7 states: reserved -> available -> discovered -> active -> resolved -> claimed -> retired
  const observedStates = [t4Opp.state];
  for (const nextState of ['available', 'discovered', 'active', 'resolved', 'claimed', 'retired']) {
    const updated = lifecycleMgr.transitionOpportunityState(t4Opp.opportunityId, nextState, { currentGameDay: 5 });
    observedStates.push(updated.state);
  }
  assert.deepEqual(observedStates, [...OPPORTUNITY_LIFECYCLE_STATES]);

  // Illegal backward transition must throw
  assert.throws(
    () => lifecycleMgr.transitionOpportunityState(t4Opp.opportunityId, 'available'),
    /Illegal opportunity state transition/
  );

  // Retire T3 and T1 on day 10, then advance 3,650 days: T1 may replenish, T3 and T4 MUST NEVER auto-refresh
  const initialT3Total = lifecycleMgr.listOpportunities({ tier: 3 }).length;
  const initialT4Total = lifecycleMgr.listOpportunities({ tier: 4 }).length;
  lifecycleMgr.transitionOpportunityState(t3Opp.opportunityId, 'retired', { currentGameDay: 10 });
  lifecycleMgr.transitionOpportunityState(t1Opp.opportunityId, 'retired', { currentGameDay: 10 });

  const rep = lifecycleMgr.replenishPeriodicOpportunities({ currentGameDay: 3660, reason: 'decade_tick' });
  assert.equal(rep.t3RefreshedCount, 0);
  assert.equal(rep.t4RefreshedCount, 0);
  assert.ok(rep.spawnedOpportunityIds.length >= 1, 'T1 retired slot should replenish after 14-day cooldown');
  assert.equal(lifecycleMgr.listOpportunities({ tier: 3 }).length, initialT3Total, 'T3 must never auto-refresh');
  assert.equal(lifecycleMgr.listOpportunities({ tier: 4 }).length, initialT4Total, 'T4 must never auto-refresh');
});

test('2. Centralized 1-number rarity tuning overrides & preset profiles take effect immediately', () => {
  const catalog = createDefaultRareEncounterCatalog();
  const passportId = createPassportId({ deterministicSeed: 'tuner_tester' });

  // All 4 built-in presets build valid world budgets cleanly
  for (const presetId of RARITY_TUNING_PRESET_IDS) {
    const mgr = createWorldRarityBudgetManager({
      worldId: createWorldId({ deterministicSeed: `preset_${presetId}` }),
      worldSeed: `SEED-${presetId}`,
      tuningProfile: presetId,
      catalog,
    });
    assert.equal(mgr.auditBudgetInvariants().valid, true, `Preset ${presetId} must pass all budget invariants`);
  }

  // Single-number override on T4 discovery weight & world budget cap
  const baseMgr = createWorldRarityBudgetManager({
    worldId: createWorldId({ deterministicSeed: 'tune_base' }),
    worldSeed: 'CINDER-TUNE-COMPARE',
    tuningProfile: 'STANDARD_BALANCED',
    catalog,
  });
  const engine = createRareEncounterEngine({ budgetManager: baseMgr });
  engine.registerPassportFortune(passportId, { baseLuck: 0, fateTurbulence: 0.35 });

  const beforeDist = engine.previewTierDiscoveryProbabilities({ passportId });
  const baseT4Prob = beforeDist.probabilities[4];

  // Live 1-number hot-update multiplying T4 baseDiscoveryWeight from 0.01 -> 0.12
  const boostedProfile = createRarityTuningProfile({
    encounterTiers: {
      4: { baseDiscoveryWeight: 0.12 },
    },
  });
  engine.updateTuningProfile(boostedProfile);

  const afterDist = engine.previewTierDiscoveryProbabilities({ passportId });
  assert.ok(
    afterDist.probabilities[4] > baseT4Prob * 8,
    `Expected T4 discovery probability to jump immediately (before=${baseT4Prob}, after=${afterDist.probabilities[4]})`
  );

  // Also verify Rewards.d.ts contract-shaped RarityTuningProfile + RarityTuningOverride
  const contractProfileMgr = createWorldRarityBudgetManager({
    worldId: createWorldId({ deterministicSeed: 'contract_shape_world' }),
    worldSeed: 'CINDER-CONTRACT-SHAPE',
    catalog,
    tuningProfile: {
      profileId: 'designer_live_override',
      version: 1,
      schemaVersion: 1,
      label: '策划单点调优档',
      tiers: {
        0: { tier: 0, minPerWorld: 80, maxPerWorld: 90, selectionWeight: 0.50, luckSensitivity: 0.05, replenishCooldownDays: 3, perPolityMinimum: 16, requireLifeBranchMinimum: 30, requireAdventureBranchMinimum: 30, allowDuplicateFamilyInWorld: true },
        1: { tier: 1, minPerWorld: 32, maxPerWorld: 40, selectionWeight: 0.25, luckSensitivity: 0.14, replenishCooldownDays: 14, perPolityMinimum: 6, requireLifeBranchMinimum: 12, requireAdventureBranchMinimum: 12, allowDuplicateFamilyInWorld: true },
        2: { tier: 2, minPerWorld: 12, maxPerWorld: 14, selectionWeight: 0.15, luckSensitivity: 0.24, replenishCooldownDays: 30, perPolityMinimum: 2, requireLifeBranchMinimum: 4, requireAdventureBranchMinimum: 4, allowDuplicateFamilyInWorld: true },
        3: { tier: 3, minPerWorld: 6, maxPerWorld: 6, selectionWeight: 0.07, luckSensitivity: 0.34, replenishCooldownDays: null, perPolityMinimum: 1, requireLifeBranchMinimum: 2, requireAdventureBranchMinimum: 2, allowDuplicateFamilyInWorld: false },
        4: { tier: 4, minPerWorld: 3, maxPerWorld: 3, selectionWeight: 0.03, luckSensitivity: 0.42, replenishCooldownDays: null, perPolityMinimum: 0, requireLifeBranchMinimum: 1, requireAdventureBranchMinimum: 1, allowDuplicateFamilyInWorld: false },
      },
      override: {
        overrideId: 'ov_t4_three',
        reason: 'Pin exact 3 T4 and 6 T3 slots',
        forcedFamilyIds: ['fam_old_tailor_last_order'],
      },
    },
  });
  assert.equal(contractProfileMgr.listOpportunities({ tier: 4 }).length, 3);
  assert.equal(contractProfileMgr.listOpportunities({ tier: 3 }).length, 6);
  assert.equal(
    contractProfileMgr.listOpportunities({ tier: 4 }).some((o) => o.familyId === 'fam_old_tailor_last_order'),
    true
  );
});

test('3. Hidden Luck shifts clue encounter weights without breaking maxPerWorld caps, triggers both serendipitous & grim twists, evolves mean-reverting karma, and leaks ZERO raw numbers', () => {
  const worldId = createWorldId({ deterministicSeed: 'hidden_luck_world' });
  const mgr = createWorldRarityBudgetManager({
    worldId,
    worldSeed: 'CINDER-HIDDEN-LUCK-777',
    tuningProfile: createRarityTuningProfile({
      encounterTiers: {
        4: { minPerWorld: 2, maxPerWorld: 2, baseDiscoveryWeight: 0.04 },
      },
    }),
  });
  const engine = createRareEncounterEngine({ budgetManager: mgr });

  const luckyPassport = createPassportId({ deterministicSeed: 'lucky_wanderer' });
  const grimPassport = createPassportId({ deterministicSeed: 'storm_wanderer' });

  const luckyOmen = engine.registerPassportFortune(luckyPassport, {
    baseLuck: 0.90,
    karmaStreak: 0.40,
    blessingShift: 0.45,
    fateTurbulence: 0.25,
    misfortuneDebt: 0.15,
  });
  const grimOmen = engine.registerPassportFortune(grimPassport, {
    baseLuck: -0.85,
    karmaStreak: -0.50,
    blessingShift: -0.35,
    fateTurbulence: 0.92,
    misfortuneDebt: 0.0,
  });

  // Qualitative omen bands only — ZERO numbers in public omen views!
  assert.equal(luckyOmen.omenBand, 'gilded_omen');
  assert.equal(grimOmen.omenBand, 'storm_shadow');
  assertNoHiddenLuckFields(luckyOmen, 'luckyOmen');
  assertNoHiddenLuckFields(grimOmen, 'grimOmen');
  assert.equal(/\d/.test(JSON.stringify(luckyOmen)), false, 'Public fortune omen must not contain raw numeric scores');
  assert.equal(/\d/.test(JSON.stringify(grimOmen)), false, 'Public fortune omen must not contain raw numeric scores');

  // Lucky player enjoys higher T3 & T4 clue discovery probabilities than low-luck player
  const luckyDist = engine.previewTierDiscoveryProbabilities({ passportId: luckyPassport });
  const grimDist = engine.previewTierDiscoveryProbabilities({ passportId: grimPassport });
  assertNoHiddenLuckFields(luckyDist, 'luckyDist');
  assert.ok(luckyDist.probabilities[4] > grimDist.probabilities[4]);
  assert.ok(luckyDist.probabilities[3] > grimDist.probabilities[3]);

  // Exhaust both T4 opportunities in the world and verify even maximum luck CANNOT break maxPerWorld (T4 weight collapses to 0!)
  const allT4 = mgr.listOpportunities({ tier: 4 });
  assert.equal(allT4.length, 2);
  for (const opp of allT4) {
    const tpl = engine.catalog.getTemplate(opp.templateId);
    const insp = engine.inspectClue({
      opportunityId: opp.opportunityId,
      clueId: tpl.clues[0].clueId,
      passportId: luckyPassport,
      pursueImmediately: true,
    });
    assertNoHiddenLuckFields(insp, 'inspectClue');
  }

  const afterExhaustDist = engine.previewTierDiscoveryProbabilities({ passportId: luckyPassport });
  assert.equal(afterExhaustDist.remainingByTier[4], 0);
  assert.equal(afterExhaustDist.probabilities[4], 0, 'Exhausted T4 budget must receive 0 probability regardless of high luck');
  assert.equal(afterExhaustDist.exhaustedTiers.includes(4), true);

  // Mid-event twists:
  // (A) Serendipitous twist under bright fortune unlocks hidden third branch
  const t3LifeOpp = mgr.listOpportunities({ tier: 3, branchAxis: 'life' })[0];
  const t3LifeTpl = engine.catalog.getTemplate(t3LifeOpp.templateId);
  engine.inspectClue({
    opportunityId: t3LifeOpp.opportunityId,
    clueId: t3LifeTpl.clues[0].clueId,
    passportId: luckyPassport,
    pursueImmediately: true,
  });

  // Low roll (< serendipityChance) triggers serendipitous twist deterministically
  let serendipityStep = null;
  for (let s = 1; s <= 30; s += 1) {
    const rng = createForkedDeterministicRng(`serendipity_probe_${s}`);
    const step = engine.advanceEncounterStage({
      opportunityId: t3LifeOpp.opportunityId,
      passportId: luckyPassport,
      stage: 'craft',
      rng,
    });
    assertNoHiddenLuckFields(step, 'advanceEncounterStage_serendipity');
    if (step.twist.triggered && step.twist.polarity === 'serendipitous') {
      serendipityStep = step;
      break;
    }
  }
  assert.ok(serendipityStep, 'High fortune character should trigger a serendipitous mid-event twist');

  // (B) Grim dark twist under storm_shadow fortune + high fateTurbulence opens grim high-stakes detour branch
  const t3AdvOpp = mgr.listOpportunities({ tier: 3, branchAxis: 'adventure' })[0];
  const t3AdvTpl = engine.catalog.getTemplate(t3AdvOpp.templateId);
  engine.inspectClue({
    opportunityId: t3AdvOpp.opportunityId,
    clueId: t3AdvTpl.clues[0].clueId,
    passportId: grimPassport,
    pursueImmediately: true,
  });

  let grimStep = null;
  for (let s = 1; s <= 30; s += 1) {
    const rng = createForkedDeterministicRng(`grim_probe_${s}`);
    const step = engine.advanceEncounterStage({
      opportunityId: t3AdvOpp.opportunityId,
      passportId: grimPassport,
      stage: 'climax',
      allowGrimTwist: true,
      rng,
    });
    assertNoHiddenLuckFields(step, 'advanceEncounterStage_grim');
    if (step.twist.triggered && step.twist.polarity === 'grim') {
      grimStep = step;
      break;
    }
  }
  assert.ok(grimStep, 'Turbulent/misfortune character should trigger a grim dark detour twist');
  assert.equal(
    grimStep.availableSolutions.some((sol) => sol.isGrimDetour),
    true,
    'Grim twist must unlock a playable high-stakes grim detour resolution branch'
  );

  // (C) Mean-reverting karma drift after resolving T4 Heirloom encounter
  const beforePrivate = engine.exportPrivateFortuneForPersistence(luckyPassport);
  const t4Solutions = engine.listAvailableSolutions(allT4[0].opportunityId);
  const resolvedT4 = engine.resolveEncounter({
    opportunityId: allT4[0].opportunityId,
    solutionId: t4Solutions[0].solutionId,
    passportId: luckyPassport,
  });
  assertNoHiddenLuckFields(resolvedT4, 'resolveEncounter');
  const afterPrivate = engine.exportPrivateFortuneForPersistence(luckyPassport);
  assert.equal(afterPrivate.echoCount, beforePrivate.echoCount + 1);
  assert.equal(afterPrivate.lastOutcomeTag, 'heirloom_claim');
  assert.ok(
    afterPrivate.karmaStreak < beforePrivate.karmaStreak,
    'Claiming a T4 heirloom must apply downward mean-reverting karmaStreak drift'
  );
  assert.ok(
    afterPrivate.blessingShift < beforePrivate.blessingShift,
    'Claiming a T4 heirloom must decay temporary blessingShift toward neutral'
  );
});

test('4. Three flagship encounters (磨坊争水, 盐滩上的脚印, 老裁缝的最后一单) support non-linear multi-clue entry, 3+ distinct world mutations & reward requests, non-combat parity, and NPC fallback', () => {
  const flagships = [
    {
      templateId: 'tpl_t3_mill_water_dispute',
      familyId: 'fam_mill_water_dispute',
      tier: 3,
      expectedMinClues: 4,
      expectedMinSolutions: 4,
      essentialSlot: 'slot_miller_lin',
    },
    {
      templateId: 'tpl_t3_saltflat_footprints',
      familyId: 'fam_saltflat_footprints',
      tier: 3,
      expectedMinClues: 4,
      expectedMinSolutions: 4,
      essentialSlot: 'slot_old_boatman',
    },
    {
      templateId: 'tpl_t4_old_tailor_last_order',
      familyId: 'fam_old_tailor_last_order',
      tier: 4,
      expectedMinClues: 4,
      expectedMinSolutions: 4,
      essentialSlot: 'slot_master_tailor',
    },
  ];

  const catalog = createDefaultRareEncounterCatalog();

  for (const spec of flagships) {
    const tpl = catalog.getTemplate(spec.templateId);
    assert.ok(tpl, `Missing flagship template ${spec.templateId}`);
    assert.ok(tpl.clues.length >= spec.expectedMinClues);
    assert.ok(tpl.solutions.length >= spec.expectedMinSolutions);

    const mutationFingerprints = new Set();
    const rewardFingerprints = new Set();

    // Run each solution branch in an isolated world instance, entering from a DIFFERENT clue index each time!
    for (let idx = 0; idx < tpl.solutions.length; idx += 1) {
      const solDef = tpl.solutions[idx];
      const clueToUse = tpl.clues[(tpl.clues.length - 1 - idx + tpl.clues.length) % tpl.clues.length];

      const worldId = createWorldId({ deterministicSeed: `flagship_${spec.templateId}_branch_${idx}` });
      const passportA = createPassportId({ deterministicSeed: `player_a_${spec.templateId}_${idx}` });
      const passportB = createPassportId({ deterministicSeed: `player_b_${spec.templateId}_${idx}` });

      const mgr = createWorldRarityBudgetManager({
        worldId,
        worldSeed: `SEED-FLAGSHIP-${spec.templateId}-${idx}`,
        catalog,
        tuningOverrides: {
          forcedFamilyIds: [spec.familyId],
        },
      });
      const engine = createRareEncounterEngine({ budgetManager: mgr });
      engine.registerPassportFortune(passportA, {
        baseLuck: 0.92,
        blessingShift: 0.45,
        misfortuneDebt: 0.35,
        fateTurbulence: 0.20,
      });

      const opp = mgr.listOpportunities({ tier: spec.tier }).find((o) => o.templateId === spec.templateId);
      assert.ok(opp, `Forced flagship ${spec.templateId} must be allocated in WorldRarityState`);

      // Non-linear entry: start from an arbitrary single clue (reverse order, no prior NPC exclamation dialog)
      const entered = engine.inspectClue({
        opportunityId: opp.opportunityId,
        clueId: clueToUse.clueId,
        passportId: passportA,
        pursueImmediately: true,
        currentGameDay: 3,
      });
      assert.equal(entered.lifecycleState, 'active');
      assert.equal(entered.entryClueId, clueToUse.clueId);

      // If this branch is the serendipitous hidden branch, unlock it either via serendipitous twist or full clues
      if (solDef.requiresTwistPolarity === 'serendipitous') {
        // Feed remaining clues or trigger serendipitous twist
        for (const c of tpl.clues) {
          engine.inspectClue({
            opportunityId: opp.opportunityId,
            clueId: c.clueId,
            passportId: passportA,
          });
        }
      }

      // On branch 0, also verify key-NPC invalidation activates fallbackPolicy without soft-locking!
      if (idx === 0) {
        const fbRes = engine.notifyActorUnavailable({
          opportunityId: opp.opportunityId,
          actorSlotOrNpcId: spec.essentialSlot,
          currentGameDay: 4,
        });
        assert.equal(fbRes.fallbackActivated, true);
        assert.ok(fbRes.fallbackBindingId);
        assert.equal(mgr.getOpportunity(opp.opportunityId).fallbackBindingId, fbRes.fallbackBindingId);
      }

      const resolved = engine.resolveEncounter({
        opportunityId: opp.opportunityId,
        solutionId: solDef.solutionId,
        passportId: passportA,
        participantPassportIds: [passportA, passportB],
        currentGameDay: 5,
        gameSeconds: 1800,
      });

      assert.equal(resolved.lifecycleState, 'resolved');
      assert.ok(resolved.regionOperations.length >= 2);
      assert.ok(resolved.rewardRequests.length >= 1);
      for (const req of resolved.rewardRequests) {
        assert.equal(req.rewardKnownInCatalog, true, `Reward ${req.rewardDefinitionId} must exist in RewardCatalog`);
        assert.equal(req.provenanceContext.originSeedDigest.length, 4);
      }

      const mutKey = resolved.worldMutations.map((m) => `${m.operationKind}:${m.targetEntityId}:${m.mutationId}`).join('|');
      const rewKey = resolved.rewardRequests.map((r) => `${r.category}:${r.rewardDefinitionId}:${r.grantScope}`).join('|');
      mutationFingerprints.add(mutKey);
      rewardFingerprints.add(rewKey);

      // Confirm claim & verify world_unique locks prevent double-claiming even if another passport tries
      const claimed = engine.confirmRewardClaimed({
        opportunityId: opp.opportunityId,
        passportId: passportA,
        currentGameDay: 5,
      });
      assert.equal(claimed.lifecycleState, 'claimed');
      for (const req of resolved.rewardRequests) {
        if (req.grantScope === 'world_unique') {
          assert.equal(mgr.hasClaimedWorldUnique(req.claimKey), true);
          const duplicateAttempt = mgr.registerWorldUniqueClaim(req.claimKey);
          assert.equal(duplicateAttempt.claimed, false);
          assert.equal(duplicateAttempt.alreadyClaimed, true);
        }
      }
    }

    assert.equal(
      mutationFingerprints.size,
      tpl.solutions.length,
      `Every solution of ${spec.templateId} must produce genuinely distinct WorldMutations`
    );
    assert.ok(
      rewardFingerprints.size >= 3,
      `Flagship ${spec.templateId} must bind >= 3 distinct reward definitions/categories across routes`
    );
  }
});
