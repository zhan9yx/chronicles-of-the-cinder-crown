/**
 * @file tests/wp/W8-B7-06/apex-monster-ecology-and-part-forging.test.js
 * Automated acceptance test suite for Wave 8 Track B Round B7 (W8-B7-06):
 * - 100% real C11 & C8 pack asset verification (48 + 32 + 48 = 128 entries via PackLoader)
 * - Deterministic ecology PRNG migration, physical ground clues & < 25% limping retreat
 * - Authoritative 5-slot part breaking (head/horn/wing/tail/shell), real-time move
 *   weakening, per-passport idempotent squad carving & RegionDelta replication
 * - WorldLootAvailability-constrained rare subspecies per-world partial habitat diversity
 * - All 48 forging recipes (32 C11 + 16 C8), 2pc/4pc tactical sets clamped to
 *   V19_ANTI_INFLATION_CAPS, ProvenanceStamp, tradeable_future & ClaimBox overflow
 * - Pure experienced ecology Personal Travel Journal (assertNoChecklistLeak) & strict copy/IP hygiene
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { createPackLoader } from '../../../src/content/packs/PackLoader.js';
import { createPackRegistry } from '../../../src/content/packs/PackRegistry.js';
import {
  validateProvenanceStamp,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { assertNoChecklistLeak } from '../../../src/core/DiscoveryJournalRules.js';
import { createIdentityId } from '../../../src/core/IdentityIds.js';
import { REWARD_POWER_BUDGET_CAPS } from '../../../src/core/RewardCatalog.js';
import { computeWorldLootOverlapMetrics } from '../../../src/core/WorldLootAvailability.js';
import {
  ALL_MONSTER_FORGING_RECIPES,
  ApexMonsterEcologyService,
  C8_ENDGAME_FORGING_RECIPES,
  C8_RARE_PART_CATALOG,
  C8_SUBSPECIES_BEAST_CATALOG,
  C11_CARVED_PART_CATALOG,
  C11_FIELD_TRACK_CATALOG,
  C11_FORGING_RECIPES,
  C11_MID_TIER_BEAST_CATALOG,
  CANONICAL_BREAKABLE_PART_SLOTS,
  CANONICAL_HUNTING_BIOMES,
  CANONICAL_MIGRATION_STAGES,
  ECOLOGICAL_HUNTING_SETS,
  MonsterPartForgingService,
  evaluateEquippedHuntingLoadout,
} from '../../../src/domain/hunting/index.js';
import { V19_ANTI_INFLATION_CAPS } from '../../../src/domain/rewards/MechanicAffixRegistry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('T(W8-B7-06)-1: All 128 referenced C11 & C8 monster, track, part, and forged gear asset IDs exist in PackLoader with zero handle leaks', async () => {
  const registry = createPackRegistry();
  const loader = createPackLoader({ registry, sessionId: 'w8_b7_06_pack_audit' });

  const ecology = new ApexMonsterEcologyService({
    worldSeed: 'CINDER-7042-CROWN',
    packRegistry: registry,
    packLoader: loader,
  });
  const forging = new MonsterPartForgingService({
    ecologyService: ecology,
    packRegistry: registry,
    packLoader: loader,
  });

  const ecoPackAudit = await ecology.verifyAndHydratePacks(loader);
  assert.equal(ecoPackAudit.ok, true, `Missing ecology pack IDs: ${ecoPackAudit.missingIds.join(', ')}`);
  assert.equal(ecoPackAudit.c11PackEntryCount, 48);
  assert.equal(ecoPackAudit.c8PackEntryCount, 48);
  assert.equal(ecoPackAudit.verifiedMidTierBeastCount, 32);
  assert.equal(ecoPackAudit.verifiedTrackAssetCount, 8);
  assert.equal(ecoPackAudit.verifiedMidTierPartCount, 8);
  assert.equal(ecoPackAudit.verifiedSubspeciesBeastCount, 16);
  assert.equal(ecoPackAudit.verifiedRarePartCount, 16);

  const forgePackAudit = await forging.verifyAllRecipePackAssets(loader);
  assert.equal(
    forgePackAudit.ok,
    true,
    `Missing recipe asset refs: gear=${forgePackAudit.missingGearIds.join(',')}, mon=${forgePackAudit.missingMonsterIds.join(',')}, mat=${forgePackAudit.missingMaterialIds.join(',')}`
  );
  assert.equal(forgePackAudit.totalRecipeCount, 48);
  assert.equal(forgePackAudit.c11RecipeCount, 32);
  assert.equal(forgePackAudit.c8RecipeCount, 16);

  assert.equal(C11_MID_TIER_BEAST_CATALOG.length, 32);
  assert.equal(C11_FIELD_TRACK_CATALOG.length, 8);
  assert.equal(C11_CARVED_PART_CATALOG.length, 8);
  assert.equal(C8_SUBSPECIES_BEAST_CATALOG.length, 16);
  assert.equal(C8_RARE_PART_CATALOG.length, 16);
  assert.equal(C11_FORGING_RECIPES.length, 32);
  assert.equal(C8_ENDGAME_FORGING_RECIPES.length, 16);
  assert.equal(ALL_MONSTER_FORGING_RECIPES.length, 48);

  loader.dispose();
  assert.equal(loader.disposed, true);
  assert.equal(loader.listLoaded().length, 0);
});

test('T(W8-B7-06)-2: Deterministic ecology PRNG stream orthogonality, 4-stage migration circuit, progressive ground clue intel & <25% limping retreat', () => {
  const worldId = createIdentityId('world', { deterministicSeed: 'w8_b7_06_migration_world' });
  const hunterPassportId = createIdentityId('passport', { deterministicSeed: 'w8_b7_06_hunter_1' });

  const ecoA = new ApexMonsterEcologyService({
    worldId,
    worldSeed: 'STEPPE-THUNDER-8841',
    generatorVersion: 1,
  });
  const ecoB = new ApexMonsterEcologyService({
    worldId,
    worldSeed: 'STEPPE-THUNDER-8841',
    generatorVersion: 1,
  });

  const spawnA = ecoA.spawnHuntingBeast({
    monsterId: 'c11_mhb_mon_thunderhoof_gallop_beast',
    regionId: 'reg_steppe_north_01',
    spawnSlotKey: 'alpha_slot',
    gameSeconds: 100,
  });
  const spawnB = ecoB.spawnHuntingBeast({
    monsterId: 'c11_mhb_mon_thunderhoof_gallop_beast',
    regionId: 'reg_steppe_north_01',
    spawnSlotKey: 'alpha_slot',
    gameSeconds: 100,
  });

  assert.equal(spawnA.ok, true);
  assert.equal(spawnB.ok, true);
  assert.deepEqual(spawnA.hunt.lairAnchor, spawnB.hunt.lairAnchor);
  assert.deepEqual(spawnA.hunt.migrationRoute, spawnB.hunt.migrationRoute);
  assert.equal(spawnA.hunt.currentStage, 'foraging_grounds');

  // Verify 100% stream orthogonality: parent terrain/settlement/population/economy/encounter drawCount === 0
  const drawCounts = ecoA.getRegionRngDrawCounts('reg_steppe_north_01');
  assert.equal(drawCounts.terrain, 0);
  assert.equal(drawCounts.settlement, 0);
  assert.equal(drawCounts.population, 0);
  assert.equal(drawCounts.economy, 0);
  assert.equal(drawCounts.encounter, 0);

  // Verify all 4 canonical migration stages & 4 physical tracking clues with real C11 asset IDs
  const realTrackIds = new Set(C11_FIELD_TRACK_CATALOG.map((t) => t.id));
  for (const stage of CANONICAL_MIGRATION_STAGES) {
    assert.ok(spawnA.hunt.migrationRoute[stage], `Missing migration stage ${stage}`);
  }
  assert.equal(spawnA.hunt.clues.length, 4);
  for (const clue of spawnA.hunt.clues) {
    assert.equal(
      realTrackIds.has(clue.traceAssetId),
      true,
      `Clue traceAssetId "${clue.traceAssetId}" must be a real C11 asset`
    );
  }

  // Progressive clue inspection: 1 -> direction, 2 -> current zone, 3 -> weak points & lair
  const [clue1, clue2, clue3] = spawnA.hunt.clues;
  const step1 = ecoA.inspectTrackingClue({
    huntInstanceId: spawnA.huntInstanceId,
    clueId: clue1.clueId,
    passportId: hunterPassportId,
    gameSeconds: 110,
  });
  assert.equal(step1.ok, true);
  assert.equal(step1.intel.intelLevel, 1);
  assert.equal(step1.intel.revealsDirection, true);
  assert.equal(step1.intel.revealsCurrentZone, false);
  assert.equal(step1.intel.revealsWeaknessParts, false);

  // Re-inspecting the same clue is idempotent and does NOT advance intelLevel
  const step1Replay = ecoA.inspectTrackingClue({
    huntInstanceId: spawnA.huntInstanceId,
    clueId: clue1.clueId,
    passportId: hunterPassportId,
    gameSeconds: 112,
  });
  assert.equal(step1Replay.intel.idempotentReplay, true);
  assert.equal(step1Replay.intel.intelLevel, 1);

  const step2 = ecoA.inspectTrackingClue({
    huntInstanceId: spawnA.huntInstanceId,
    clueId: clue2.clueId,
    passportId: hunterPassportId,
    gameSeconds: 120,
  });
  assert.equal(step2.intel.intelLevel, 2);
  assert.equal(step2.intel.revealsCurrentZone, true);
  assert.equal(step2.intel.currentStage, 'foraging_grounds');

  const step3 = ecoA.inspectTrackingClue({
    huntInstanceId: spawnA.huntInstanceId,
    clueId: clue3.clueId,
    passportId: hunterPassportId,
    gameSeconds: 130,
  });
  assert.equal(step3.intel.intelLevel, 3);
  assert.equal(step3.intel.revealsWeaknessParts, true);
  assert.equal(step3.intel.primaryWeakPartSlot, 'horn');
  assert.equal(step3.intel.weaknessElement, 'frost');
  assert.equal(step3.intel.lairZoneId, spawnA.hunt.lairAnchor.zoneId);

  // Normal circadian patrol migration: foraging_grounds -> watering_shoal -> roosting_ledge
  const mig1 = ecoA.advanceMigrationStep({
    huntInstanceId: spawnA.huntInstanceId,
    gameSeconds: 240,
  });
  assert.equal(mig1.ok, true);
  assert.equal(mig1.fromStage, 'foraging_grounds');
  assert.equal(mig1.toStage, 'watering_shoal');
  assert.equal(mig1.isLimping, false);
  assert.equal(
    mig1.regionDeltaPatch.operations[0].payload.ecologyEvent,
    'ecology.beast.migrated'
  );

  const mig2 = ecoA.advanceMigrationStep({
    huntInstanceId: spawnA.huntInstanceId,
    gameSeconds: 360,
  });
  assert.equal(mig2.fromStage, 'watering_shoal');
  assert.equal(mig2.toStage, 'roosting_ledge');

  // At ~29% HP (>= 25%), beast stays in roosting_ledge without premature limping retreat
  const hitAboveThreshold = ecoA.applyPartDamage({
    huntInstanceId: spawnA.huntInstanceId,
    partSlot: 'head',
    rawDamage: 560,
    poiseDamage: 15,
    damageType: 'physical',
    passportId: hunterPassportId,
    gameSeconds: 390,
  });
  assert.equal(hitAboveThreshold.hunt.hpRatio >= 0.25, true);
  assert.equal(hitAboveThreshold.triggeredLimpingRetreat, false);
  assert.equal(hitAboveThreshold.hunt.currentStage, 'roosting_ledge');

  // Crossing strictly below 25% HP triggers immediate limping retreat to lair_sanctuary!
  const hitToNearDeath = ecoA.applyPartDamage({
    huntInstanceId: spawnA.huntInstanceId,
    partSlot: 'head',
    rawDamage: 90,
    poiseDamage: 15,
    damageType: 'physical',
    passportId: hunterPassportId,
    gameSeconds: 400,
  });
  assert.equal(hitToNearDeath.ok, true);
  assert.equal(hitToNearDeath.hunt.currentHp > 0, true);
  assert.equal(hitToNearDeath.hunt.hpRatio < 0.25, true);
  assert.equal(hitToNearDeath.triggeredLimpingRetreat, true);
  assert.equal(hitToNearDeath.hunt.isLimping, true);
  assert.equal(hitToNearDeath.hunt.locomotionState, 'limping_retreat');
  assert.equal(hitToNearDeath.hunt.currentStage, 'lair_sanctuary');
});

test('T(W8-B7-06)-3: Authoritative 5-slot part breaking weakens moves in real time, supports per-passport idempotent squad carving, and replicates RegionDelta frames', () => {
  const worldId = createIdentityId('world', { deterministicSeed: 'w8_b7_06_squad_world' });
  const passHunter1 = createIdentityId('passport', { deterministicSeed: 'squad_hunter_1' });
  const passHunter2 = createIdentityId('passport', { deterministicSeed: 'squad_hunter_2' });
  const passHunter3 = createIdentityId('passport', { deterministicSeed: 'squad_hunter_3' });
  const passOutsider = createIdentityId('passport', { deterministicSeed: 'outsider_hunter' });
  const peerWatcher = createIdentityId('peer', { deterministicSeed: 'peer_watcher_1' });

  const eco = new ApexMonsterEcologyService({
    worldId,
    worldSeed: 'REDROCK-CANYON-4410',
  });

  eco.regionDeltaStore.subscribePeer({
    peerId: peerWatcher,
    passportId: passHunter1,
    regionKey: 'reg_dune_redrock_02',
    priority: 'active',
  });

  const spawned = eco.spawnHuntingBeast({
    monsterId: 'c11_mhb_mon_redrock_ramhorn_drake',
    regionId: 'reg_dune_redrock_02',
    partyPassportIds: [passHunter1, passHunter2, passHunter3],
    gameSeconds: 50,
  });
  assert.equal(spawned.ok, true);

  const initialMoves = spawned.hunt.combatMoveProfile;
  assert.equal(initialMoves.tailSweepRadiusMeters, 4.2);
  assert.equal(initialMoves.tailVenomFlingEnabled, true);
  assert.equal(initialMoves.breathStability, 1.0);
  assert.equal(initialMoves.aerialHoverDurationSec, 6.0);
  assert.equal(initialMoves.shellArmorMitigation, 0.28);
  assert.equal(initialMoves.roarStaggerRadiusMeters, 6.5);

  // Break all 5 canonical anatomical slots sequentially and verify real-time move weakening!
  const tailBreak = eco.applyPartDamage({
    huntInstanceId: spawned.huntInstanceId,
    partSlot: 'tail',
    rawDamage: 40,
    poiseDamage: 140,
    damageType: 'frost',
    passportId: passHunter1,
    gameSeconds: 60,
  });
  assert.equal(tailBreak.partBrokenNow, true);
  assert.equal(tailBreak.spawnedPartCarveNode.nodeKind, 'severed_tail');
  assert.equal(tailBreak.hunt.combatMoveProfile.tailSweepRadiusMeters, 2.1);
  assert.equal(tailBreak.hunt.combatMoveProfile.tailVenomFlingEnabled, false);

  const hornBreak = eco.applyPartDamage({
    huntInstanceId: spawned.huntInstanceId,
    partSlot: 'horn',
    rawDamage: 40,
    poiseDamage: 140,
    damageType: 'frost',
    passportId: passHunter2,
    gameSeconds: 70,
  });
  assert.equal(hornBreak.partBrokenNow, true);
  assert.equal(hornBreak.hunt.combatMoveProfile.breathStability, 0.52);
  assert.equal(hornBreak.hunt.combatMoveProfile.chargeImpactMultiplier, 0.62);

  const wingBreak = eco.applyPartDamage({
    huntInstanceId: spawned.huntInstanceId,
    partSlot: 'wing',
    rawDamage: 35,
    poiseDamage: 140,
    damageType: 'frost',
    passportId: passHunter3,
    gameSeconds: 80,
  });
  assert.equal(wingBreak.partBrokenNow, true);
  assert.equal(wingBreak.hunt.combatMoveProfile.aerialHoverDurationSec, 2.7);

  const shellBreak = eco.applyPartDamage({
    huntInstanceId: spawned.huntInstanceId,
    partSlot: 'shell',
    rawDamage: 35,
    poiseDamage: 140,
    damageType: 'frost',
    passportId: passHunter1,
    gameSeconds: 90,
  });
  assert.equal(shellBreak.partBrokenNow, true);
  assert.equal(shellBreak.hunt.combatMoveProfile.shellArmorMitigation < 0.28, true);

  const headBreakAndFinish = eco.applyPartDamage({
    huntInstanceId: spawned.huntInstanceId,
    partSlot: 'head',
    rawDamage: 600,
    poiseDamage: 140,
    damageType: 'frost',
    passportId: passHunter1,
    gameSeconds: 100,
  });
  assert.equal(headBreakAndFinish.partBrokenNow, true);
  assert.equal(headBreakAndFinish.hunt.combatMoveProfile.roarStaggerRadiusMeters < 6.5, true);
  assert.equal(headBreakAndFinish.defeatedNow, true);
  assert.ok(headBreakAndFinish.spawnedCarcassNode);

  for (const slot of CANONICAL_BREAKABLE_PART_SLOTS) {
    assert.equal(headBreakAndFinish.hunt.partsBySlot[slot].broken, true);
  }

  // Squad per-passport idempotent carving on the severed tail node
  const tailNodeId = tailBreak.spawnedPartCarveNode.carveNodeId;

  const carve1A = eco.carveDropNode({
    carveNodeId: tailNodeId,
    passportId: passHunter1,
    gameSeconds: 105,
  });
  assert.equal(carve1A.ok, true);
  assert.equal(carve1A.idempotentReplay, false);
  assert.equal(carve1A.grantedMaterials.length, 1);
  assert.equal(carve1A.grantedMaterials[0].partAssetId, 'c11_mhb_prt_ramhorn_drake_redhorn');
  assert.equal(carve1A.grantedMaterials[0].tradeEligibility, 'tradeable_future');

  // Repeated carve by passHunter1 yields 0 extra materials
  const carve1AReplay = eco.carveDropNode({
    carveNodeId: tailNodeId,
    passportId: passHunter1,
    gameSeconds: 106,
  });
  assert.equal(carve1AReplay.ok, true);
  assert.equal(carve1AReplay.idempotentReplay, true);
  assert.equal(carve1AReplay.alreadyCarved, true);
  assert.equal(carve1AReplay.grantedMaterials.length, 0);
  assert.equal(
    eco.getCarvedMaterialInventory(passHunter1).c11_mhb_prt_ramhorn_drake_redhorn,
    1
  );

  // Squadmates passHunter2 & passHunter3 each carve their own independent single share
  const carve2 = eco.carveDropNode({
    carveNodeId: tailNodeId,
    passportId: passHunter2,
    gameSeconds: 107,
  });
  const carve3 = eco.carveDropNode({
    carveNodeId: tailNodeId,
    passportId: passHunter3,
    gameSeconds: 108,
  });
  assert.equal(carve2.ok && !carve2.idempotentReplay, true);
  assert.equal(carve3.ok && !carve3.idempotentReplay, true);
  assert.equal(
    eco.getCarvedMaterialInventory(passHunter2).c11_mhb_prt_ramhorn_drake_redhorn,
    1
  );
  assert.equal(
    eco.getCarvedMaterialInventory(passHunter3).c11_mhb_prt_ramhorn_drake_redhorn,
    1
  );

  // Non-squad outsider is blocked
  const outsiderAttempt = eco.carveDropNode({
    carveNodeId: tailNodeId,
    passportId: passOutsider,
    gameSeconds: 109,
  });
  assert.equal(outsiderAttempt.ok, false);
  assert.equal(outsiderAttempt.code, 'PASSPORT_NOT_IN_HUNT_SQUAD');

  // Verify RegionDeltaStore replication frame contains ordered spawned/part_broken/defeated/carved ops
  const syncFrame = eco.regionDeltaStore.buildDeltaSyncFrameForPeer(peerWatcher, {
    passportId: passHunter1,
    hostTimeSec: 110,
    worldClockSeconds: 110,
  });
  assert.equal(syncFrame.omitsFullDomainBundle, true);
  assert.equal(syncFrame.regionPatches.length > 0, true);
  const emittedEvents = syncFrame.regionPatches
    .flatMap((p) => p.operations)
    .map((op) => op.payload.ecologyEvent || op.kind);
  assert.equal(emittedEvents.includes('ecology.beast.spawned'), true);
  assert.equal(emittedEvents.includes('ecology.beast.part_broken'), true);
  assert.equal(emittedEvents.includes('ecology.beast.defeated'), true);
  assert.equal(emittedEvents.includes('ecology.beast.carved'), true);
});

test('T(W8-B7-06)-4: WorldLootAvailability gates C8 T3/T4 rare subspecies per world seed while keeping 100% of C11 mid-tier biomes active', () => {
  const seeds = [
    'CINDER-7042-CROWN',
    'IRONTHORN-9918-FROST',
    'GREYHARBOR-3304-TIDE',
    'STEPPE-5512-GALE',
  ];

  const services = seeds.map((worldSeed) => new ApexMonsterEcologyService({ worldSeed }));

  for (const svc of services) {
    // All 32 C11 mid-tier beasts are active across the 8 biomes in every world
    let totalMidTierAcrossBiomes = 0;
    for (const biome of CANONICAL_HUNTING_BIOMES) {
      const activeInBiome = svc
        .getAvailableBeastsForBiome(biome)
        .filter((b) => !b.isRareSubspecies);
      assert.equal(activeInBiome.length, 4, `Biome ${biome} must always host its 4 C11 mid-tier beasts`);
      totalMidTierAcrossBiomes += activeInBiome.length;
    }
    assert.equal(totalMidTierAcrossBiomes, 32);

    // C8 T3/T4 rare subspecies strictly form a non-empty proper subset (< 16)
    const inhabitingSubspecies = svc.getWorldInhabitingSubspecies();
    assert.equal(inhabitingSubspecies.length >= 2, true);
    assert.equal(
      inhabitingSubspecies.length < C8_SUBSPECIES_BEAST_CATALOG.length,
      true,
      'No single world seed may spawn all 16 T3/T4 rare subspecies'
    );

    // Attempting to spawn an excluded subspecies in this world is deterministically rejected
    const excluded = C8_SUBSPECIES_BEAST_CATALOG.find(
      (s) => !svc.isMonsterAvailableInWorld(s.id)
    );
    assert.ok(excluded);
    const blockedSpawn = svc.spawnHuntingBeast({
      monsterId: excluded.id,
      regionId: 'reg_subspecies_gate_check',
    });
    assert.equal(blockedSpawn.ok, false);
    assert.equal(blockedSpawn.code, 'SUBSPECIES_NOT_IN_WORLD_ECOLOGY_SUBSET');

    // Spawning an included subspecies succeeds cleanly
    const included = inhabitingSubspecies[0];
    const allowedSpawn = svc.spawnHuntingBeast({
      monsterId: included.id,
      regionId: 'reg_subspecies_gate_check',
    });
    assert.equal(allowedSpawn.ok, true);
    assert.equal(allowedSpawn.hunt.isRareSubspecies, true);
  }

  // Pairwise world seeds produce distinct rare subspecies subsets
  let distinctPairs = 0;
  for (let i = 0; i < services.length; i += 1) {
    for (let j = i + 1; j < services.length; j += 1) {
      const overlap = computeWorldLootOverlapMetrics(
        services[i].worldLootAvailability,
        services[j].worldLootAvailability
      );
      if (!overlap.sameRarePool) {
        distinctPairs += 1;
      }
    }
  }
  assert.equal(distinctPairs > 0, true, 'Distinct world seeds must yield distinct rare subspecies pools');
});

test('T(W8-B7-06)-5: MonsterPartForgingService forges all 48 recipes (32 C11 + 16 C8) with ProvenanceStamp, tradeable_future & ClaimBox full-bag fallback', () => {
  const worldSeed = 'COPPERANVIL-FORGE-2026';
  const eco = new ApexMonsterEcologyService({
    worldSeed,
    worldName: '铜砧山脉边疆',
  });
  const forging = new MonsterPartForgingService({
    ecologyService: eco,
  });

  const hunterPassId = createIdentityId('passport', { deterministicSeed: 'forge_hunter_main' });
  const smithPassId = createIdentityId('passport', { deterministicSeed: 'guild_master_smith' });
  const hunterPassport = {
    passportId: hunterPassId,
    identity: { name: '林野追猎者阿岚' },
    possessions: { inventory: [] },
  };

  // Insufficient materials check rejects cleanly without minting
  const failMissing = forging.forgeEquipment({
    recipeId: 'c8_end_gear_storm_azurewyvern',
    recipientPassportId: hunterPassId,
    targetPassport: hunterPassport,
  });
  assert.equal(failMissing.ok, false);
  assert.equal(failMissing.code, 'INSUFFICIENT_MONSTER_PARTS');
  assert.equal(hunterPassport.possessions.inventory.length, 0);

  // Stock materials and forge EVERY SINGLE ONE of the 48 recipes (32 C11 + 16 C8)
  const stockDeltas = {};
  for (const part of [...C11_CARVED_PART_CATALOG, ...C8_RARE_PART_CATALOG]) {
    stockDeltas[part.id] = 40;
  }
  eco.adjustCarvedMaterialBalance(hunterPassId, stockDeltas);

  const forgedItems = [];
  for (let i = 0; i < ALL_MONSTER_FORGING_RECIPES.length; i += 1) {
    const recipe = ALL_MONSTER_FORGING_RECIPES[i];
    const res = forging.forgeEquipment({
      recipeId: recipe.recipeId,
      recipientPassportId: hunterPassId,
      targetPassport: hunterPassport,
      artisanPassportId: smithPassId,
      artisanDisplayName: '铜砧炉主赫克托',
      acquiredGameDay: 12 + i,
      transactionId: `tx_forge_all48_${recipe.recipeId}`,
    });
    assert.equal(res.ok, true, `Failed forging recipe ${recipe.recipeId}: ${res.message}`);
    assert.equal(res.instanceId.startsWith('inst_'), true);
    assert.equal(res.tradeEligibility, 'tradeable_future');
    assert.equal(res.forgedItem.tradeEligibility, 'tradeable_future');
    assert.equal(res.deliveryTarget, 'inventory');

    const provValidation = validateProvenanceStamp(res.provenance);
    assert.equal(provValidation.ok, true);
    assert.equal(res.provenance.creatorPassportId, smithPassId);
    assert.equal(res.provenance.firstOwnerPassportId, hunterPassId);
    assert.equal(res.provenance.originSeedDigest, eco.originWorldDigest);
    assert.equal(res.formattedProvenance.text.includes(worldSeed), false, 'Raw worldSeed must never leak');
    assert.equal(res.formattedProvenance.text.includes('铜砧炉主赫克托'), true);

    forgedItems.push(res.forgedItem);
  }
  assert.equal(forgedItems.length, 48);
  assert.equal(hunterPassport.possessions.inventory.length, 48);

  // Idempotent replay on same transactionId does NOT deduct materials again or mint a 49th item
  const balanceBeforeReplay = { ...eco.getCarvedMaterialInventory(hunterPassId) };
  const replayRes = forging.forgeEquipment({
    recipeId: 'c8_end_gear_storm_azurewyvern',
    recipientPassportId: hunterPassId,
    targetPassport: hunterPassport,
    transactionId: 'tx_forge_all48_c8_end_gear_storm_azurewyvern',
  });
  assert.equal(replayRes.ok, true);
  assert.equal(replayRes.idempotentReplay, true);
  assert.deepEqual(eco.getCarvedMaterialInventory(hunterPassId), balanceBeforeReplay);
  assert.equal(hunterPassport.possessions.inventory.length, 48);

  // Full-bag ClaimBox overflow test (`maxPassportInventorySlots: 48` when bag already holds 48 items)
  const overflowRes = forging.forgeEquipment({
    recipeId: 'c11_mhg_woodsplitter_tusk_greatsword',
    recipientPassportId: hunterPassId,
    targetPassport: hunterPassport,
    maxPassportInventorySlots: 48,
    forgeOrderId: 'overflow_order_49',
  });
  assert.equal(overflowRes.ok, true);
  assert.equal(overflowRes.deliveryTarget, 'claim_box');
  assert.ok(overflowRes.claimBoxEntry);
  assert.equal(overflowRes.claimBoxEntry.reason, 'inventory_full');
  assert.equal(overflowRes.claimBoxEntry.status, 'pending');

  // Withdraw while still full -> remains safely pending
  const stillFull = forging.withdrawForgedItemFromClaimBox({
    recipientPassportId: hunterPassId,
    claimEntryId: overflowRes.claimBoxEntry.claimEntryId,
    targetPassport: hunterPassport,
    maxPassportInventorySlots: 48,
  });
  assert.equal(stillFull.ok, false);
  assert.equal(stillFull.code, 'INVENTORY_STILL_FULL');

  // Expand capacity to 49 -> withdraws cleanly into inventory and preserves ProvenanceStamp + tradeable_future
  const withdrawn = forging.withdrawForgedItemFromClaimBox({
    recipientPassportId: hunterPassId,
    claimEntryId: overflowRes.claimBoxEntry.claimEntryId,
    targetPassport: hunterPassport,
    maxPassportInventorySlots: 49,
  });
  assert.equal(withdrawn.ok, true);
  assert.equal(withdrawn.entry.status, 'claimed');
  assert.equal(hunterPassport.possessions.inventory.length, 49);
  const landed49 = hunterPassport.possessions.inventory.find(
    (it) => it.instanceId === overflowRes.instanceId
  );
  assert.ok(landed49);
  assert.equal(landed49.tradeEligibility, 'tradeable_future');
  assert.equal(landed49.provenance.instanceId, overflowRes.instanceId);
});

test('T(W8-B7-06)-6: 2-piece & 4-piece ecological tactical sets activate across distinct slots and strictly clamp within V19_ANTI_INFLATION_CAPS', () => {
  const forging = new MonsterPartForgingService();

  // Verify EVERY one of the 4 ecological hunting sets has >= 4 distinct equipment slots and activates 2pc + 4pc
  for (const setId of Object.keys(ECOLOGICAL_HUNTING_SETS)) {
    const setRecipes = ALL_MONSTER_FORGING_RECIPES.filter((r) => r.ecologicalSetId === setId);
    const bySlot = new Map();
    for (const r of setRecipes) {
      if (!bySlot.has(r.equipSlot)) {
        bySlot.set(r.equipSlot, r);
      }
    }
    assert.equal(
      bySlot.size >= 4,
      true,
      `Set ${setId} must span >= 4 distinct equipment slots, found ${bySlot.size}`
    );

    const distinctFour = Array.from(bySlot.values())
      .slice(0, 4)
      .map((r, idx) => ({
        instanceId: createIdentityId('instance', { deterministicSeed: `${setId}_${idx}` }),
        definitionId: r.rewardId,
        metadata: {
          equipSlot: r.equipSlot,
          ecologicalSetId: r.ecologicalSetId,
          powerBudget: r.powerBudget,
        },
      }));

    // 2-piece check
    const eval2 = forging.evaluateLoadout(distinctFour.slice(0, 2));
    assert.equal(eval2.pieceCountsBySet[setId], 2);
    assert.equal(eval2.activeSetBonuses.length, 1);
    assert.equal(eval2.activeSetBonuses[0].unlockedTierPieces, 2);

    // Duplicate same-slot items MUST NOT spoof 4-piece activation
    const duplicateSlotItems = [distinctFour[0], { ...distinctFour[0], instanceId: 'inst_dup_slot_0001' }];
    const evalDup = forging.evaluateLoadout(duplicateSlotItems);
    assert.equal(evalDup.pieceCountsBySet[setId], 1);
    assert.equal(evalDup.activeSetBonuses.length, 0);

    // 4-piece check + strict V19_ANTI_INFLATION_CAPS verification
    const eval4 = forging.evaluateLoadout(distinctFour);
    assert.equal(eval4.pieceCountsBySet[setId], 4);
    assert.equal(eval4.activeSetBonuses.length, 2);
    assert.equal(eval4.activeSetBonuses[0].unlockedTierPieces, 2);
    assert.equal(eval4.activeSetBonuses[1].unlockedTierPieces, 4);

    const s = eval4.boundedStats;
    assert.equal(s.enhancementPlus <= V19_ANTI_INFLATION_CAPS.maxEnhancementPlus, true);
    assert.equal(s.singleSourceAttackBonus <= V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus, true);
    assert.equal(s.singleSourceDamageBonus <= V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus, true);
    assert.equal(s.combinedAttackBonus <= V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus, true);
    assert.equal(s.combinedDamageBonus <= V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus, true);
    assert.equal(s.acBonus <= V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus, true);
    assert.equal(s.spellDcBonus <= V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus, true);
    assert.equal(s.critChanceBonusPct <= V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct, true);
    assert.equal(s.poiseBreakTotal <= V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal, true);
    assert.equal(s.sustainedDpsUpliftPct <= REWARD_POWER_BUDGET_CAPS.maxSustainedDpsUpliftPct, true);
    assert.equal(s.grantsInfiniteActions, false);
  }

  // Stress-test adversarial extreme numbers across 2 slots -> clamps single source to +3/+5 and combined to V19_ANTI_INFLATION_CAPS
  const extremeEval = evaluateEquippedHuntingLoadout([
    {
      definitionId: 'c8_end_gear_storm_azurewyvern',
      metadata: {
        equipSlot: 'main_hand',
        ecologicalSetId: 'set_gale_ridge_strider',
        powerBudget: {
          enhancementPlus: 99,
          attackBonus: 99,
          damageBonus: 99,
          acBonus: 99,
          spellDcBonus: 99,
          critChanceBonusPct: 99,
          poiseBreakTotal: 999,
          sustainedDpsUpliftPct: 99,
        },
      },
    },
    {
      definitionId: 'c11_mhg_windblade_wyvern_greatbow',
      metadata: {
        equipSlot: 'ranged_sidearm',
        ecologicalSetId: 'set_gale_ridge_strider',
        powerBudget: {
          enhancementPlus: 99,
          attackBonus: 99,
          damageBonus: 99,
          acBonus: 99,
          spellDcBonus: 99,
          critChanceBonusPct: 99,
          poiseBreakTotal: 999,
          sustainedDpsUpliftPct: 99,
        },
      },
    },
  ]);
  assert.equal(extremeEval.boundedStats.enhancementPlus, V19_ANTI_INFLATION_CAPS.maxEnhancementPlus);
  assert.equal(extremeEval.boundedStats.singleSourceAttackBonus, V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus);
  assert.equal(extremeEval.boundedStats.singleSourceDamageBonus, V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus);
  assert.equal(extremeEval.boundedStats.combinedAttackBonus, V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus);
  assert.equal(extremeEval.boundedStats.combinedDamageBonus, V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus);
  assert.equal(extremeEval.boundedStats.acBonus, V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus);
  assert.equal(extremeEval.boundedStats.spellDcBonus, V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus);
  assert.equal(extremeEval.boundedStats.critChanceBonusPct, V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct);
  assert.equal(extremeEval.boundedStats.poiseBreakTotal, V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal);
  assert.equal(extremeEval.boundedStats.sustainedDpsUpliftPct, REWARD_POWER_BUDGET_CAPS.maxSustainedDpsUpliftPct);
});

test('T(W8-B7-06)-7: Pure experienced ecology Personal Travel Journal passes assertNoChecklistLeak, strict copy/IP gate (0 errors, 0 warnings), and acyclic imports', () => {
  const passId = createIdentityId('passport', { deterministicSeed: 'journal_hunter_01' });
  const eco = new ApexMonsterEcologyService({
    worldSeed: 'MISTWOOD-JOURNAL-77',
    worldName: '翠枝雾林边疆',
  });

  // Empty journal before witnessing anything -> 0 unlit slots, 0 checklist denominators
  const emptyView = eco.getEcologyTravelJournalView(passId);
  assert.equal(emptyView.isEmpty, true);
  assert.equal(emptyView.entries.length, 0);
  assert.equal(assertNoChecklistLeak(emptyView).ok, true);

  const spawned = eco.spawnHuntingBeast({
    monsterId: 'c11_mhb_mon_mistwood_mimic_mantis',
    regionId: 'reg_swamp_mistwood_01',
    gameSeconds: 30,
  });
  eco.inspectTrackingClue({
    huntInstanceId: spawned.huntInstanceId,
    clueId: spawned.hunt.clues[0].clueId,
    passportId: passId,
    gameSeconds: 35,
  });
  const broken = eco.applyPartDamage({
    huntInstanceId: spawned.huntInstanceId,
    partSlot: 'wing',
    rawDamage: 80,
    poiseDamage: 160,
    damageType: 'fire',
    passportId: passId,
    gameSeconds: 45,
  });
  eco.carveDropNode({
    carveNodeId: broken.spawnedPartCarveNode.carveNodeId,
    passportId: passId,
    gameSeconds: 50,
  });

  const journalView = eco.getEcologyTravelJournalView(passId);
  assert.equal(journalView.isEmpty, false);
  assert.equal(journalView.entries.length, 1);
  assert.equal(journalView.entries[0].category, 'ecology');
  assert.equal(journalView.entries[0].categoryLabelZh, '生灵');
  assert.equal(journalView.entries[0].titleZh, '雾林拟态螳');
  assert.equal(assertNoChecklistLeak(journalView).ok, true);
  assert.equal(validateTextHygiene(journalView).ok, true);

  // Static copy, IP, external hunting trademark (encoded via \u escapes so zero literal IP strings appear in repo), emoji, spaced middle-dot & import cycle audit
  const ownedFiles = [
    'src/domain/hunting/ApexMonsterEcologyService.js',
    'src/domain/hunting/MonsterPartForgingService.js',
    'src/domain/hunting/index.js',
  ];
  const forbiddenExternalHuntingIpPattern = new RegExp(
    [
      '\\u91cc\\u5965\\u96f7\\u4e4c\\u65af',
      'Ratha' + 'los',
      'Rath' + 'ian',
      '\\u96f7\\u72fc\\u9f99',
      'Zino' + 'gre',
      '\\u706d\\u5c3d\\u9f99',
      'Nergi' + 'gante',
      '\\u827e\\u9732\\u732b',
      'Pali' + 'co',
      '\\u9f99\\u7389',
      '\\u9006\\u9cde',
    ].join('|'),
    'i'
  );

  for (const rel of ownedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');
    const issues = scanSourceForCopyAndIp(src, rel);
    assert.deepEqual(issues, [], `Copy/IP issues in ${rel}: ${JSON.stringify(issues)}`);
    assert.equal(
      forbiddenExternalHuntingIpPattern.test(src),
      false,
      `Forbidden external hunting IP term detected in ${rel}`
    );
    assert.equal(/\s\u00b7|\u00b7\s/.test(src), false, `Spaced middle-dot found in ${rel}`);
    assert.equal(
      /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u.test(src),
      false,
      `Emoji found in ${rel}`
    );
  }

  // Verify strict acyclic import direction inside src/domain/hunting
  const ecoSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/domain/hunting/ApexMonsterEcologyService.js'),
    'utf8'
  );
  const forgeSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/domain/hunting/MonsterPartForgingService.js'),
    'utf8'
  );
  assert.equal(/MonsterPartForgingService/.test(ecoSrc), false);
  assert.equal(/\.\/index\.js/.test(ecoSrc), false);
  assert.equal(/\.\/index\.js/.test(forgeSrc), false);
});
