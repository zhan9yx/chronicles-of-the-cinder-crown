import test from 'node:test';
import assert from 'node:assert/strict';

import { isValidIdentityId } from '../../../src/core/IdentityIds.js';
import {
  CANONICAL_SETTLEMENT_POPULATION_SPECS,
  CULTURAL_LINEAGE_POOLS,
  CRAFT_PROFESSIONS_CATALOG,
  LivingPopulationRegistry,
  PATRON_RAPPORT_BANDS,
  generateSettlementHouseholdGraph,
  resolveTimeOfDayPhase,
} from '../../../src/domain/population/index.js';

const FORBIDDEN_AFFINITY_KEYS = new Set([
  'affinity',
  'affinityScore',
  'favorability',
  'likability',
  'relationshipScore',
  'affectionPoints',
  'romanceScore',
]);

function assertZeroNumericAffinityDeep(value, path = 'root') {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    value.forEach((item, idx) => assertZeroNumericAffinityDeep(item, `${path}[${idx}]`));
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    assert.equal(
      FORBIDDEN_AFFINITY_KEYS.has(key),
      false,
      `Forbidden numeric affinity field "${key}" leaked at ${path}.${key}`
    );
    assertZeroNumericAffinityDeep(child, `${path}.${key}`);
  }
}

test('W8-B6-07.1: Deterministic household graph generation across identical seeds, shuffled load order, and cross-seed divergence', () => {
  const graphA1 = generateSettlementHouseholdGraph({
    worldSeed: 'CINDER-SEED-2026-ALPHA',
    settlement: 'capital_morningstar_dawncrest',
  });
  const graphA2 = generateSettlementHouseholdGraph({
    worldSeed: 'CINDER-SEED-2026-ALPHA',
    settlement: 'capital_morningstar_dawncrest',
  });
  const graphDifferentSeed = generateSettlementHouseholdGraph({
    worldSeed: 'CINDER-SEED-2026-OMEGA',
    settlement: 'capital_morningstar_dawncrest',
  });

  assert.equal(graphA1.graphDigest, graphA2.graphDigest);
  assert.deepEqual(graphA1, graphA2);
  assert.notEqual(graphA1.graphDigest, graphDifferentSeed.graphDigest);
  assert.notDeepEqual(
    graphA1.residents.map((r) => `${r.nameZh}:${r.preferences.craftEthos}`),
    graphDifferentSeed.residents.map((r) => `${r.nameZh}:${r.preferences.craftEthos}`)
  );

  // Validate all 22 canonical world settlements (4 capitals + Freeport + 17 racial settlements)
  assert.equal(CANONICAL_SETTLEMENT_POPULATION_SPECS.length, 22);
  assert.equal(Object.keys(CULTURAL_LINEAGE_POOLS).length, 17);
  assert.ok(Object.keys(CRAFT_PROFESSIONS_CATALOG).length >= 16);

  const regForward = new LivingPopulationRegistry({
    worldId: 'world_det_check',
    worldSeed: 'CINDER-ORDER-INVARIANT-99',
  });
  regForward.populateCanonicalWorldSettlements();

  const regReverse = new LivingPopulationRegistry({
    worldId: 'world_det_check',
    worldSeed: 'CINDER-ORDER-INVARIANT-99',
  });
  for (const spec of [...CANONICAL_SETTLEMENT_POPULATION_SPECS].reverse()) {
    regReverse.ensureSettlementPopulated(spec);
  }
  regReverse.advanceWorldClock({ gameSeconds: 8 * 3600, hourOfDay: 8, dayNumber: 1, seasonId: 'spring' });

  assert.deepEqual(regForward.listPopulatedSettlementIds(), regReverse.listPopulatedSettlementIds());

  for (const sid of regForward.listPopulatedSettlementIds()) {
    const g1 = regForward.getSettlementGraph(sid);
    const g2 = regReverse.getSettlementGraph(sid);
    assert.equal(g1.graphDigest, g2.graphDigest, `Digest mismatch for ${sid}`);
    assert.ok(g1.households.length >= 4, `${sid} must have >= 4 households`);
    assert.ok(g1.relations.length >= g1.households.length, `${sid} must form an interconnected social graph`);
    assert.ok(g1.settlementNameZh.length < 14);

    for (const hh of g1.households) {
      assert.ok(hh.householdNameZh.length >= 3 && hh.householdNameZh.length < 14);
      assert.equal(hh.livelihoodLedger.currencyUnit, 'cp');
      assert.equal(Number.isInteger(hh.livelihoodLedger.dailyIncomeCp), true);
      assert.equal(Number.isInteger(hh.livelihoodLedger.dailyExpenseCp), true);
      assert.equal(Number.isInteger(hh.livelihoodLedger.savingsCp), true);
    }

    for (const r of g1.residents) {
      assert.equal(isValidIdentityId(r.actorId, 'actor'), true, `Invalid actorId: ${r.actorId}`);
      assert.ok(r.nameZh.length >= 2 && r.nameZh.length < 14, `Resident name out of range: ${r.nameZh}`);
      assert.ok(r.roleZh.length >= 2 && r.roleZh.length < 14, `Role label out of range: ${r.roleZh}`);
      assert.equal(r.nameZh.includes(' \u00b7 '), false);
      assertZeroNumericAffinityDeep(r, `resident(${r.actorId})`);
    }
  }

  // Legacy Greysail Cove alias resolves seamlessly to hub_grand_freeport
  const freeportViaAlias = regForward.getSettlementGraph('enclave_caravan_greysail_cove_port');
  assert.ok(freeportViaAlias);
  assert.equal(freeportViaAlias.settlementId, 'hub_grand_freeport');
});

test('W8-B6-07.2: 24h x 4-season schedule state machine, incremental npc.schedule.changed RegionDeltaPatches, and W8-B6-10 regular patrons', () => {
  const registry = new LivingPopulationRegistry({
    worldId: 'world_schedule_and_tavern',
    worldSeed: 'CINDER-TAVERN-SEED-42',
  });
  const millbrook = registry.ensureSettlementPopulated('village_morningstar_millbrook');

  assert.equal(resolveTimeOfDayPhase(6), 'dawn_prep');
  assert.equal(resolveTimeOfDayPhase(12), 'day_labor');
  assert.equal(resolveTimeOfDayPhase(19), 'dusk_tavern');
  assert.equal(resolveTimeOfDayPhase(23), 'night_rest');

  // 1. Dawn tick (06:00, spring)
  const dawnDelta = registry.advanceWorldClock({
    gameSeconds: 6 * 3600,
    hourOfDay: 6,
    dayNumber: 1,
    seasonId: 'spring',
  });
  assert.equal(dawnDelta.phaseId, 'dawn_prep');
  assert.ok(dawnDelta.changedCount >= millbrook.residents.length);
  assert.equal(dawnDelta.regionDeltaPatches.length, 1);

  const patch1 = dawnDelta.regionDeltaPatches[0];
  assert.equal(patch1.regionId, millbrook.regionId);
  assert.equal(patch1.fromRevision, 0);
  assert.equal(patch1.toRevision, patch1.operations.length);
  assert.ok(patch1.operations.every((op) => op.kind === 'npc.schedule.changed'));

  // Re-advancing at identical hour/season/weather emits 0 redundant operations
  const duplicateTick = registry.advanceWorldClock({
    gameSeconds: 6 * 3600 + 120,
    hourOfDay: 6.2,
    dayNumber: 1,
    seasonId: 'spring',
  });
  assert.equal(duplicateTick.changedCount, 0);
  assert.equal(duplicateTick.regionDeltaPatches.length, 0);

  // 2. Summer drought day labor (11:00) -> miller & vegetable_grower react to drought water pressure
  const droughtDayDelta = registry.advanceWorldClock({
    gameSeconds: 11 * 3600,
    hourOfDay: 11,
    dayNumber: 2,
    seasonId: 'summer',
    weatherByRegion: { [millbrook.regionId]: 'drought' },
  });
  assert.equal(droughtDayDelta.phaseId, 'day_labor');
  assert.ok(droughtDayDelta.changedCount > 0);
  const patch2 = droughtDayDelta.regionDeltaPatches[0];
  assert.equal(patch2.fromRevision, patch1.toRevision);
  assert.ok(patch2.toRevision > patch2.fromRevision);

  const miller = millbrook.residents.find((r) => r.professionId === 'miller');
  const grower = millbrook.residents.find((r) => r.professionId === 'vegetable_grower');
  assert.equal(registry.getActor(miller.actorId).currentSchedule.activityTag, 'drought_sluice_rationing');
  assert.equal(registry.getActor(grower.actorId).currentSchedule.activityTag, 'drought_furrow_rescue');

  // 3. Winter dusk tavern hour (19:00) -> W8-B6-10 slow-life regular patron matching & repeat order memory
  const winterDuskDelta = registry.advanceWorldClock({
    gameSeconds: 19 * 3600,
    hourOfDay: 19,
    dayNumber: 3,
    seasonId: 'winter',
    weatherByRegion: { [millbrook.regionId]: 'snow_frost' },
  });
  assert.equal(winterDuskDelta.phaseId, 'dusk_tavern');
  assert.ok(winterDuskDelta.changedCount > 0);

  const targetResident = millbrook.residents.find(
    (r) => r.professionId !== 'tavern_keeper' && r.ageBracket !== 'youth'
  );
  const favDish = targetResident.preferences.culinaryTastes[0];
  const favDrink = targetResident.preferences.drinkPreferences[0];
  const favMusic = targetResident.preferences.musicStyles[0];

  const initialPatrons = registry.getRegularPatronsForPremises({
    settlementId: millbrook.settlementId,
    premisesId: 'player_hearth_tavern_01',
    premisesKind: 'tavern_hearth',
    menuTags: [favDish, 'crusty_wheat_bread'],
    drinkTags: [favDrink, 'amber_malt_ale'],
    musicStyle: favMusic,
    hourOfDay: 19,
    seasonId: 'winter',
  });

  assert.ok(initialPatrons.length >= 2, 'Expected evening regular patrons at tavern');
  const patronBefore = initialPatrons.find((p) => p.actorId === targetResident.actorId);
  assert.ok(patronBefore, 'Target adult artisan should visit tavern at dusk');
  assert.equal(patronBefore.rapportBand, 'first_visit');
  assert.equal(patronBefore.qualitativeFit.menuMatched, true);
  assert.equal(patronBefore.qualitativeFit.drinkMatched, true);
  assert.equal(patronBefore.qualitativeFit.musicMatched, true);
  assertZeroNumericAffinityDeep(patronBefore, 'patronBefore');

  // Serve the patron's favored dish & drink across 5 visits and verify qualitative rapport progression
  let latestOutcome = null;
  for (let day = 3; day <= 7; day += 1) {
    latestOutcome = registry.recordPatronVisitOutcome({
      premisesId: 'player_hearth_tavern_01',
      settlementId: millbrook.settlementId,
      actorId: targetResident.actorId,
      servedDishTag: favDish,
      servedDrinkTag: favDrink,
      musicStylePlayed: favMusic,
      dayNumber: day,
    });
  }

  assert.ok(PATRON_RAPPORT_BANDS.includes(latestOutcome.rapportBand));
  assert.equal(latestOutcome.rapportBand, 'hearth_friend');
  assert.equal(latestOutcome.visitCount, 5);
  assert.equal(latestOutcome.favoriteOrderedDishTag, favDish);
  assertZeroNumericAffinityDeep(latestOutcome, 'latestOutcome');

  const patronsAfter = registry.getRegularPatronsForPremises({
    settlementId: millbrook.settlementId,
    premisesId: 'player_hearth_tavern_01',
    menuTags: [favDish],
    drinkTags: [favDrink],
    hourOfDay: 19,
    seasonId: 'winter',
  });
  const loyalPatron = patronsAfter.find((p) => p.actorId === targetResident.actorId);
  assert.equal(loyalPatron.rapportBand, 'hearth_friend');
  assert.equal(loyalPatron.desiredOrder.dishTag, favDish);
  assert.equal(loyalPatron.desiredOrder.isRepeatFavorite, true);

  // 4. Night rest (23:30)
  const nightDelta = registry.advanceWorldClock({
    gameSeconds: 23 * 3600 + 1800,
    hourOfDay: 23.5,
    dayNumber: 7,
    seasonId: 'winter',
  });
  assert.equal(nightDelta.phaseId, 'night_rest');
  assert.equal(registry.getActor(miller.actorId).currentSchedule.locationKind, 'home');
});

test('W8-B6-07.3: Livelihood supply-demand pressures, W8-B6-08 Section 2.5 encounter matching, and mentor/kin/guild NPC fallback chain', () => {
  const registry = new LivingPopulationRegistry({
    worldId: 'world_encounters_and_fallbacks',
    worldSeed: 'CINDER-PEOPLE-FIRST-2026',
  });
  registry.populateCanonicalWorldSettlements();

  // Set summer drought to activate water-rights & salt-flat livelihood tensions
  registry.advanceWorldClock({
    gameSeconds: 10 * 3600,
    hourOfDay: 10,
    dayNumber: 4,
    seasonId: 'summer',
    defaultWeatherId: 'drought',
  });

  // Case A (Review Section 2.5 #1 - 磨坊争水): upstream miller vs downstream grower in drought
  const waterMatches = registry.matchActorsForEncounterRequirements({
    settlementId: 'village_morningstar_millbrook',
    npcRoleTags: ['vegetable_grower', 'miller'],
    settlementNeeds: ['canal_water'],
    requiredRelationKind: 'water_dispute',
  });
  assert.ok(waterMatches.length >= 1, 'Expected millstream water dispute match');
  assert.equal(waterMatches[0].matchedRelation.kind, 'water_dispute');
  assert.equal(waterMatches[0].matchedPressure.kind, 'drought_canal_water_shortage');
  assert.ok(waterMatches[0].actorBindings.miller);
  assert.ok(waterMatches[0].actorBindings.vegetable_grower);
  assert.ok(waterMatches[0].clueWitnesses.length >= 1);

  // Case B (Review Section 2.5 #2 - 盐滩上的脚印): salt-lake drover + old boatman + hunter/healer
  const saltFlatMatches = registry.matchActorsForEncounterRequirements({
    biomeTags: ['salt_lake', 'salt_estuary'],
    npcRoleTags: ['caravan_drover', 'ferry_boatman'],
    settlementNeeds: ['saltflat_track_investigation'],
    requiredRelationKind: 'caravan_ferry_bond',
  });
  assert.ok(saltFlatMatches.length >= 1, 'Expected salt-flat caravan/boatman encounter match');
  assert.equal(saltFlatMatches[0].matchedRelation.kind, 'caravan_ferry_bond');
  assert.equal(saltFlatMatches[0].matchedPressure.kind, 'pack_beasts_spooked_at_saltflat');

  // Case C (Review Section 2.5 #3 - 老裁缝的最后一单): retired tailor & estranged apprentice abroad
  const tailorMatches = registry.matchActorsForEncounterRequirements({
    settlementId: 'town_emeraldbough_silverleaf',
    npcRoleTags: ['retired_tailor'],
    settlementNeeds: ['ceremonial_garment'],
    requiredRelationKind: 'mentor_apprentice',
  });
  assert.ok(tailorMatches.length >= 1, 'Expected retired tailor lineage encounter match');
  const retiredTailor = tailorMatches[0].primaryActor;
  const estrangedEdge = registry
    .getSocialEdgesForActor(retiredTailor.actorId)
    .find((e) => e.kind === 'mentor_apprentice' && e.crossSettlement === true);
  assert.ok(estrangedEdge, 'Retired tailor must have a cross-settlement estranged apprentice edge');
  const distantApprentice = registry.getActor(estrangedEdge.toActorId);
  assert.ok(distantApprentice, 'Estranged apprentice must resolve to a real resident in distant settlement');
  assert.notEqual(distantApprentice.settlementId, retiredTailor.settlementId);

  // Test dynamic supply-chain break when upstream miller goes missing
  const millerId = waterMatches[0].actorBindings.miller;
  const millerGraph = registry.getSettlementGraph('village_morningstar_millbrook');
  const millerHousehold = registry.getHousehold(registry.getActor(millerId).householdId);
  for (const memberId of millerHousehold.memberActorIds) {
    registry.setActorAvailability(memberId, {
      status: 'missing',
      reasonTag: 'lost_in_gorge_storm',
      gameSeconds: 12 * 3600,
    });
  }

  const postMissingReport = registry.getSettlementLivelihoodReport('village_morningstar_millbrook');
  const flourShortage = postMissingReport.pressures.find(
    (p) => p.kind === 'upstream_producer_unavailable' && p.commodityTag === 'wheat_flour'
  );
  assert.ok(flourShortage, 'Baker must experience wheat_flour shortage when miller household is missing');
  const bakerHh = millerGraph.households.find((h) => h.primaryIndustry === 'stone_oven_baker');
  const bakerLedger = postMissingReport.householdLedgers.find(
    (l) => l.householdId === bakerHh.householdId
  );
  assert.equal(bakerLedger.shortageGoods.includes('wheat_flour'), true);

  // Test Fallback Chain 1: Retired tailor incapacitated -> apprentice_lineage inherits (including cross-settlement!)
  registry.setActorAvailability(retiredTailor.actorId, {
    status: 'incapacitated',
    reasonTag: 'severe_winter_chill',
    gameSeconds: 13 * 3600,
  });
  const tailorFallback = registry.resolveFallbackActorBinding({
    failedActorId: retiredTailor.actorId,
    opportunityId: 'opp_tailor_last_commission',
    allowCrossSettlement: true,
  });
  assert.equal(tailorFallback.resolved, true);
  assert.equal(tailorFallback.inheritanceMode, 'apprentice_lineage');
  assert.equal(tailorFallback.recommendedDisposition, 'rebind_successor');
  assert.ok(tailorFallback.fallbackActor);

  // Test Fallback Chain 2: Household head fails without apprentice -> household_kin or workshop_assistant inherits
  const bakerHeadId = bakerHh.headActorId;
  registry.setActorAvailability(bakerHeadId, {
    status: 'imprisoned',
    reasonTag: 'tax_quarrel',
    gameSeconds: 14 * 3600,
  });
  const bakerFallback = registry.resolveFallbackActorBinding({
    failedActorId: bakerHeadId,
    opportunityId: 'opp_bakery_order',
  });
  assert.equal(bakerFallback.resolved, true);
  assert.ok(
    ['household_kin', 'workshop_assistant', 'guild_deputy'].includes(
      bakerFallback.inheritanceMode
    ),
    `Unexpected inheritanceMode: ${bakerFallback.inheritanceMode}`
  );

  // Test Fallback Chain 3: If every member & peer in an isolated settlement is unavailable -> graceful_close
  for (const resident of millerGraph.residents) {
    registry.setActorAvailability(resident.actorId, {
      status: 'missing',
      reasonTag: 'evacuated',
      gameSeconds: 15 * 3600,
    });
  }
  const closedFallback = registry.resolveFallbackActorBinding({
    failedActorId: bakerHeadId,
    opportunityId: 'opp_evacuated_village',
    allowCrossSettlement: false,
  });
  assert.equal(closedFallback.resolved, false);
  assert.equal(closedFallback.recommendedDisposition, 'graceful_close');

  // Verify WorldInstance SettlementDelta export & Snapshot round-trip
  const settlementDeltas = registry.exportSettlementDeltas();
  const millbrookDelta = settlementDeltas.find(
    (d) => d.settlementId === 'village_morningstar_millbrook'
  );
  assert.ok(millbrookDelta);
  assert.equal(millbrookDelta.prosperityState, 'ruined');
  assert.equal(millbrookDelta.populationCount, 0);

  const snapshot = registry.exportSnapshot();
  const restored = new LivingPopulationRegistry({
    worldId: snapshot.worldId,
    worldSeed: snapshot.worldSeed,
  }).restoreSnapshot(snapshot);
  assert.equal(restored.getActor(retiredTailor.actorId).status, 'incapacitated');
  assert.equal(
    restored.getSettlementLivelihoodReport('village_morningstar_millbrook').activePopulationCount,
    0
  );
});
