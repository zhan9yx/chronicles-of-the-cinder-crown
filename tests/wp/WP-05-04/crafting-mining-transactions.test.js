/**
 * @file tests/wp/WP-05-04/crafting-mining-transactions.test.js
 * T(05-04) Verification Suite - Part 1:
 * - Zero fallback mineral/item fabrication on empty yields: [] (miss, chipping strike, depleted, craft fail, cancel)
 * - Atomic rejection on insufficient materials or insufficient crafting fee (0 material, 0 cp, 0 durability delta)
 * - Atomic rollback on INVENTORY_FULL (0 loss of rare mithril ore, fee, durability, or vein stage) + in-place stack replacement
 * - 100% commandId idempotency across 50 duplicate submissions (UI + 3D double-fire guard)
 * - Dual signature compatibility & full-bag safety on legacy 3D directors
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { EventBus } from '../../../src/core/EventBus.js';
import { InventoryService } from '../../../src/domain/inventory/index.js';
import { EconomyLedger, ProductionService } from '../../../src/domain/economy/index.js';
import {
  VEIN_DEPLETION_STAGES,
  MiningAndGeologyDirector3D,
  MetallurgySmeltingDirector3D,
  AlchemyAndDyeDistilleryDirector3D,
} from '../../../src/systems/MiningMetallurgyAndAlchemy3D.js';
import {
  CraftingStationTransactionService,
} from '../../../src/extensions/crafting/index.js';

function createHarness({ maxSlots = 40, initialItems = [], initialGoldCp = 10000 } = {}) {
  const eventBus = new EventBus();
  const inventoryService = new InventoryService({
    eventBus,
    sessionId: 'sess_wp_05_04',
    defaultMaxSlots: maxSlots,
  });
  inventoryService.ensureActor('player', initialItems, {
    maxSlots,
    maxWeightKg: 500,
    maxStackSize: 99,
  });

  const economyLedger = new EconomyLedger({
    eventBus,
    sessionId: 'sess_wp_05_04',
    initialBalancesCp: { player: initialGoldCp },
  });

  const productionService = new ProductionService({
    inventoryService,
    eventBus,
    sessionId: 'sess_wp_05_04',
    strictStations: false,
  });

  const txService = new CraftingStationTransactionService({
    inventoryService,
    productionService,
    economyLedger,
    eventBus,
    sessionId: 'sess_wp_05_04',
  });

  return { eventBus, inventoryService, economyLedger, productionService, txService };
}

function getToolDurability(inventoryService, actorId, itemId) {
  const entry = inventoryService.getInventory(actorId).find((s) => s && s.id === itemId);
  return entry ? entry.durability : null;
}

function getTotalBagQuantity(inventoryService, actorId) {
  return inventoryService
    .getInventory(actorId)
    .reduce((acc, entry) => acc + (entry ? entry.quantity : 0), 0);
}

test('T(05-04)-1: Empty yields [] (miss, chipping strike 1/2, depleted vein, craft failure, cancel) strictly grant 0 items with zero fallback ore', () => {
  const { inventoryService, txService } = createHarness({
    initialItems: [
      { itemId: 'iron_pickaxe', quantity: 1, durability: 50, maxDurability: 50 },
    ],
  });

  txService.registerMineralVein('vein_iron_01', 'vein_hematite_iron', {
    position: { x: 0, y: 0, z: 0 },
  });

  assert.equal(getTotalBagQuantity(inventoryService, 'player'), 1);

  // 1. Air-miss swing -> ok: true, produced: [], yields: [] -> 0 fallback iron ore!
  const missRes = txService.mineMineralVein({
    commandId: 'cmd_mine_miss_1',
    actorId: 'player',
    nodeId: 'vein_iron_01',
    actorPos: { x: 0.5, y: 0, z: 0.5 },
    equippedPickaxeId: 'iron_pickaxe',
    missedStrike: true,
  });
  assert.equal(missRes.ok, true);
  assert.deepEqual(missRes.produced, []);
  assert.deepEqual(missRes.yields, []);
  assert.equal(getTotalBagQuantity(inventoryService, 'player'), 1);
  assert.equal(inventoryService.getItemCount('player', 'ore_hematite_iron'), 0);
  assert.equal(inventoryService.getItemCount('player', 'ore_cold_iron_ingot'), 0);

  // 2. Cancelled strike -> ok: false, code: 'CANCELLED', produced: [] -> 0 fallback ore!
  const cancelRes = txService.mineMineralVein({
    commandId: 'cmd_mine_cancel_1',
    actorId: 'player',
    nodeId: 'vein_iron_01',
    actorPos: { x: 0.5, y: 0, z: 0.5 },
    equippedPickaxeId: 'iron_pickaxe',
    cancelled: true,
  });
  assert.equal(cancelRes.ok, false);
  assert.equal(cancelRes.code, 'CANCELLED');
  assert.deepEqual(cancelRes.produced, []);
  assert.equal(getTotalBagQuantity(inventoryService, 'player'), 1);

  // 3. Chipping strike 1 of 2 (iron_pickaxe requires 2 strikes per stage) -> yields: [], 0 items granted!
  const chip1 = txService.mineMineralVein({
    commandId: 'cmd_mine_chip_1',
    actorId: 'player',
    nodeId: 'vein_iron_01',
    actorPos: { x: 0.5, y: 0, z: 0.5 },
    equippedPickaxeId: 'iron_pickaxe',
  });
  assert.equal(chip1.ok, true);
  assert.equal(chip1.transitionedStage, false);
  assert.deepEqual(chip1.produced, []);
  assert.deepEqual(chip1.yields, []);
  assert.equal(inventoryService.getItemCount('player', 'ore_hematite_iron'), 0);
  assert.equal(getTotalBagQuantity(inventoryService, 'player'), 1);

  // 4. Strike 2 of 2 transitions INTACT_FULL -> CRACKED_HALF and yields exact hematite ore
  const harvest1 = txService.mineMineralVein({
    commandId: 'cmd_mine_harvest_1',
    actorId: 'player',
    nodeId: 'vein_iron_01',
    actorPos: { x: 0.5, y: 0, z: 0.5 },
    equippedPickaxeId: 'iron_pickaxe',
    deterministicRoll: 0.99,
  });
  assert.equal(harvest1.ok, true);
  assert.equal(harvest1.transitionedStage, true);
  assert.equal(harvest1.stage, VEIN_DEPLETION_STAGES.CRACKED_HALF);
  assert.equal(inventoryService.getItemCount('player', 'ore_hematite_iron'), 2);

  // Deplete remaining stage (strikes 3 and 4)
  txService.mineMineralVein({
    commandId: 'cmd_mine_chip_2',
    actorId: 'player',
    nodeId: 'vein_iron_01',
    actorPos: { x: 0.5, y: 0, z: 0.5 },
    equippedPickaxeId: 'iron_pickaxe',
  });
  const harvest2 = txService.mineMineralVein({
    commandId: 'cmd_mine_harvest_2',
    actorId: 'player',
    nodeId: 'vein_iron_01',
    actorPos: { x: 0.5, y: 0, z: 0.5 },
    equippedPickaxeId: 'iron_pickaxe',
    deterministicRoll: 0.99,
  });
  assert.equal(harvest2.stage, VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK);
  assert.equal(inventoryService.getItemCount('player', 'ore_hematite_iron'), 4);

  // 5. Striking depleted bedrock -> DEPLETED_NODE, strictly 0 fallback ore!
  const depletedRes = txService.mineMineralVein({
    commandId: 'cmd_mine_depleted',
    actorId: 'player',
    nodeId: 'vein_iron_01',
    actorPos: { x: 0.5, y: 0, z: 0.5 },
    equippedPickaxeId: 'iron_pickaxe',
  });
  assert.equal(depletedRes.ok, false);
  assert.equal(depletedRes.code, 'DEPLETED_NODE');
  assert.deepEqual(depletedRes.produced, []);
  assert.deepEqual(depletedRes.yields, []);
  assert.equal(inventoryService.getItemCount('player', 'ore_hematite_iron'), 4);

  // 6. Furnace thermal failure & alchemy solvent failure -> CRAFT_FAILED, produced: [], 0 fallback ingots/potions!
  txService.registerSmeltingFurnace('furnace_01', 'royal_capital_foundry');
  inventoryService.addItems('player', [
    { itemId: 'fuel_anthracite_coal', quantity: 1 },
    { itemId: 'flux_limestone_chunk', quantity: 1 },
    { itemId: 'concentrated_ore_hematite_iron', quantity: 3 },
  ]);
  const failedSmelt = txService.smeltAtFurnace({
    commandId: 'cmd_smelt_wrong_temp',
    actorId: 'player',
    facilityId: 'furnace_01',
    castingRecipeId: 'ingot_folded_fine_steel',
    temperatureC: 650, // way below 1250C..1460C steel zone
    consumeOnFailure: true,
  });
  assert.equal(failedSmelt.ok, false);
  assert.equal(failedSmelt.code, 'CRAFT_FAILED');
  assert.deepEqual(failedSmelt.produced, []);
  assert.equal(inventoryService.getItemCount('player', 'ingot_folded_fine_steel'), 0);
  assert.equal(inventoryService.getItemCount('player', 'ingot_cold_iron_refined'), 0);
});

test('T(05-04)-2: Insufficient materials or insufficient crafting fee atomically rejects with 0 material, 0 cp, and 0 durability delta', () => {
  const { inventoryService, economyLedger, txService } = createHarness({
    initialGoldCp: 1000, // 10 gp (anvil_mithril_rapier requires 25 gp = 2500 cp)
    initialItems: [
      { itemId: 'ingot_deepwell_mithril_alloy', quantity: 2 },
      { itemId: 'gem_amethyst_crystal', quantity: 1 },
      { itemId: 'blacksmith_hammer', quantity: 1, durability: 40, maxDurability: 40 },
    ],
  });

  txService.registerAnvilStation('anvil_royal_01');

  // Case A: Sufficient materials, but insufficient gold fee (1000 cp < 2500 cp)
  const feeFail = txService.forgeAtAnvil({
    commandId: 'cmd_forge_low_gold',
    actorId: 'player',
    stationId: 'anvil_royal_01',
    recipeId: 'anvil_mithril_rapier',
  });
  assert.equal(feeFail.ok, false);
  assert.equal(feeFail.code, 'MISSING_MATERIALS');
  assert.equal(feeFail.feeCode, 'INSUFFICIENT_FUNDS');
  assert.equal(inventoryService.getItemCount('player', 'ingot_deepwell_mithril_alloy'), 2);
  assert.equal(inventoryService.getItemCount('player', 'gem_amethyst_crystal'), 1);
  assert.equal(economyLedger.getBalanceCp('player'), 1000);
  assert.equal(economyLedger.getEntries('player').length, 0);
  assert.equal(getToolDurability(inventoryService, 'player', 'blacksmith_hammer'), 40);

  // Top up balance to 5000 cp (50 gp), remove 1 mithril ingot -> insufficient materials!
  economyLedger.transact({
    commandId: 'cmd_topup_gold',
    actorId: 'player',
    kind: 'quest_reward',
    amountCp: 4000,
    direction: 'credit',
    reason: 'Quest payout',
  });
  inventoryService.removeItems('player', [{ itemId: 'ingot_deepwell_mithril_alloy', quantity: 1 }]);
  assert.equal(economyLedger.getBalanceCp('player'), 5000);
  const ledgerEntriesCountBefore = economyLedger.getEntries('player').length;

  // Case B: Sufficient gold fee (5000 cp >= 2500 cp), but missing 1 mithril ingot
  const matFail = txService.forgeAtAnvil({
    commandId: 'cmd_forge_missing_mithril',
    actorId: 'player',
    stationId: 'anvil_royal_01',
    recipeId: 'anvil_mithril_rapier',
  });
  assert.equal(matFail.ok, false);
  assert.equal(matFail.code, 'MISSING_MATERIALS');
  // Ledger fee MUST have been rolled back atomically!
  assert.equal(economyLedger.getBalanceCp('player'), 5000);
  assert.equal(economyLedger.getEntries('player').length, ledgerEntriesCountBefore);
  assert.equal(inventoryService.getItemCount('player', 'ingot_deepwell_mithril_alloy'), 1);
  assert.equal(inventoryService.getItemCount('player', 'gem_amethyst_crystal'), 1);
  assert.equal(getToolDurability(inventoryService, 'player', 'blacksmith_hammer'), 40);
});

test('T(05-04)-3: Full inventory (INVENTORY_FULL) rolls back 100% of rare mithril, gold fee, tool durability, and vein stage; freeing a stack slot succeeds in-place', () => {
  // 4-slot bag completely full with partial excess stacks (consuming 2 of 5 mithril frees 0 slots!)
  const { inventoryService, economyLedger, txService } = createHarness({
    maxSlots: 4,
    initialGoldCp: 10000,
    initialItems: [
      { itemId: 'ingot_deepwell_mithril_alloy', quantity: 5 },
      { itemId: 'gem_amethyst_crystal', quantity: 3 },
      { itemId: 'blacksmith_hammer', quantity: 1, durability: 30, maxDurability: 30 },
      { itemId: 'steel_pickaxe', quantity: 1, durability: 25, maxDurability: 25 },
    ],
  });

  txService.registerAnvilStation('anvil_fullbag');

  // 1. Anvil forging with full bag -> INVENTORY_FULL, 0 mithril lost, 0 cp lost, 0 hammer durability lost!
  const fullForge = txService.forgeAtAnvil({
    commandId: 'cmd_forge_bag_full',
    actorId: 'player',
    stationId: 'anvil_fullbag',
    recipeId: 'anvil_mithril_rapier',
  });
  assert.equal(fullForge.ok, false);
  assert.equal(fullForge.code, 'INVENTORY_FULL');
  assert.equal(inventoryService.getItemCount('player', 'ingot_deepwell_mithril_alloy'), 5);
  assert.equal(inventoryService.getItemCount('player', 'gem_amethyst_crystal'), 3);
  assert.equal(economyLedger.getBalanceCp('player'), 10000);
  assert.equal(economyLedger.getEntries('player').length, 0);
  assert.equal(getToolDurability(inventoryService, 'player', 'blacksmith_hammer'), 30);
  assert.equal(txService.productionService.getStationRevision('anvil_fullbag'), 0);

  // 2. Mining gold ore with full bag -> INVENTORY_FULL, vein NOT depleted, 0 pickaxe durability lost!
  txService.registerMineralVein('vein_gold_01', 'vein_auriferous_quartz_gold', {
    position: { x: 0, y: 0, z: 0 },
  });
  const fullMine = txService.mineMineralVein({
    commandId: 'cmd_mine_bag_full',
    actorId: 'player',
    nodeId: 'vein_gold_01',
    actorPos: { x: 0, y: 0, z: 0 },
    equippedPickaxeId: 'steel_pickaxe', // 1 strike per stage
    deterministicRoll: 0.99,
  });
  assert.equal(fullMine.ok, false);
  assert.equal(fullMine.code, 'INVENTORY_FULL');
  assert.equal(txService.getVeinState('vein_gold_01').stage, VEIN_DEPLETION_STAGES.INTACT_FULL);
  assert.equal(getToolDurability(inventoryService, 'player', 'steel_pickaxe'), 25);

  // 3. In-place stack replacement: reduce ingot_deepwell_mithril_alloy to exact 2 (bag is still 4/4 full,
  //    but consuming all 2 mithril ingots frees 1 slot for the forged rapier!)
  inventoryService.removeItems('player', [{ itemId: 'ingot_deepwell_mithril_alloy', quantity: 3 }]);
  assert.equal(inventoryService.getCapacity('player').usedSlots, inventoryService.getCapacity('player').maxSlots);

  const inPlaceForge = txService.forgeAtAnvil({
    commandId: 'cmd_forge_inplace_ok',
    actorId: 'player',
    stationId: 'anvil_fullbag',
    recipeId: 'anvil_mithril_rapier',
  });
  assert.equal(inPlaceForge.ok, true);
  assert.equal(inventoryService.getItemCount('player', 'ingot_deepwell_mithril_alloy'), 0);
  assert.equal(inventoryService.getItemCount('player', 'gem_amethyst_crystal'), 2);
  assert.equal(inventoryService.getItemCount('player', 'wpn_deepwell_mithril_rapier'), 1);
  assert.equal(economyLedger.getBalanceCp('player'), 7500); // 10000 - 2500 cp
  assert.equal(getToolDurability(inventoryService, 'player', 'blacksmith_hammer'), 27); // 30 - 3
});

test('T(05-04)-4: 100% commandId idempotency across 50 duplicate submissions (UI modal + 3D callback double-settlement prevention)', () => {
  const { inventoryService, economyLedger, eventBus, txService } = createHarness({
    initialGoldCp: 10000,
    initialItems: [
      { itemId: 'ingot_deepwell_mithril_alloy', quantity: 10 },
      { itemId: 'gem_amethyst_crystal', quantity: 10 },
      { itemId: 'blacksmith_hammer', quantity: 1, durability: 50, maxDurability: 50 },
      { itemId: 'solvent_mountain_spring_water', quantity: 5 },
      { itemId: 'empty_glass_vial', quantity: 5 },
      { itemId: 'herb_yarrow_styptic', quantity: 5 },
      { itemId: 'herb_silverleaf_sprig', quantity: 5 },
    ],
  });

  let productionEventCount = 0;
  eventBus.subscribe('economy.production_committed', () => {
    productionEventCount += 1;
  });

  txService.registerAnvilStation('anvil_idem');
  txService.registerAlchemyBench('alchemy_idem', 'city_apothecary_shop');

  let firstAnvil = null;
  for (let i = 0; i < 50; i += 1) {
    const res = txService.forgeAtAnvil({
      commandId: 'cmd_dup_anvil_001',
      actorId: 'player',
      stationId: 'anvil_idem',
      recipeId: 'anvil_mithril_rapier',
    });
    assert.equal(res.ok, true);
    if (i === 0) {
      firstAnvil = res;
      assert.equal(res.idempotentReplay, false);
    } else {
      assert.equal(res.idempotentReplay, true);
      assert.equal(res.stationRevision, firstAnvil.stationRevision);
    }
  }

  // Strictly executed 1 time!
  assert.equal(inventoryService.getItemCount('player', 'ingot_deepwell_mithril_alloy'), 8);
  assert.equal(inventoryService.getItemCount('player', 'gem_amethyst_crystal'), 9);
  assert.equal(inventoryService.getItemCount('player', 'wpn_deepwell_mithril_rapier'), 1);
  assert.equal(economyLedger.getBalanceCp('player'), 7500);

  for (let i = 0; i < 30; i += 1) {
    const brewRes = txService.brewAtAlchemyBench({
      commandId: 'cmd_dup_alchemy_001',
      actorId: 'player',
      benchId: 'alchemy_idem',
      recipeId: 'potion_styptic_healing_draught',
      craftFeeCp: 200,
    });
    assert.equal(brewRes.ok, true);
    if (i > 0) assert.equal(brewRes.idempotentReplay, true);
  }

  assert.equal(inventoryService.getItemCount('player', 'potion_styptic_healing_draught'), 1);
  assert.equal(inventoryService.getItemCount('player', 'empty_glass_vial'), 4);
  assert.equal(economyLedger.getBalanceCp('player'), 7300);
  assert.equal(productionEventCount, 2);
});

test('T(05-04)-5: MiningMetallurgyAndAlchemy3D directors support dual main.js/positional signatures, commandId idempotency, and full-bag rollback', () => {
  const miningDir = new MiningAndGeologyDirector3D();
  const metalDir = new MetallurgySmeltingDirector3D();
  const alchDir = new AlchemyAndDyeDistilleryDirector3D();

  const vein = miningDir.spawnMineralVeinNode('vein_hematite_iron', { x: 2, y: 0, z: 2 });
  const furnace = metalDir.registerSmeltingFacility('royal_capital_foundry', { x: 5, y: 0, z: 5 });
  const bench = alchDir.registerAlchemyBench('city_apothecary_shop', { x: 8, y: 0, z: 8 });

  // Bounded legacy bag with __maxSlots = 1 (already full with 1 item!)
  const fullBag = { torch: 1, __maxSlots: 1 };
  // Strike 1 (chipping) -> yields []
  const s1 = miningDir.strikeMineralVeinWithPickaxe(vein.nodeId, {
    actorPos: { x: 2.5, y: 0, z: 2.5 },
    equippedPickaxeId: 'iron_pickaxe',
    inventory: fullBag,
  });
  assert.equal(s1.ok, true);
  assert.deepEqual(s1.yields, []);
  assert.equal(Object.keys(fullBag).filter((k) => !k.startsWith('__')).length, 1);

  // Strike 2 (harvest) with full bag -> INVENTORY_FULL, vein stays intact_full!
  const s2 = miningDir.strikeMineralVeinWithPickaxe(vein.nodeId, {
    actorPos: { x: 2.5, y: 0, z: 2.5 },
    equippedPickaxeId: 'iron_pickaxe',
    inventory: fullBag,
  });
  assert.equal(s2.ok, false);
  assert.equal(s2.code, 'INVENTORY_FULL');
  assert.equal(vein.stage, VEIN_DEPLETION_STAGES.INTACT_FULL);

  // Test main.js shorthand signatures on MetallurgySmeltingDirector3D (lines 1839, 1857, 1896)
  const metalBag = {
    ore_hematite_iron: 3,
    fuel_anthracite_coal: 1,
    flux_limestone_chunk: 1,
  };
  const crushRes = metalDir.crushAndBeneficiateOre(furnace.facilityId, 'vein_hematite_iron', {
    actorPos: { x: 5.5, y: 0, z: 5.5 },
    inventory: metalBag,
    qty: 3,
    commandId: 'cmd_dir_crush_1',
  });
  assert.equal(crushRes.ok, true);
  assert.equal(metalBag.concentrated_ore_hematite_iron, 3);

  // Duplicate commandId replay on director does not double-consume
  const crushDup = metalDir.crushAndBeneficiateOre(furnace.facilityId, 'vein_hematite_iron', {
    actorPos: { x: 5.5, y: 0, z: 5.5 },
    inventory: metalBag,
    qty: 3,
    commandId: 'cmd_dir_crush_1',
  });
  assert.equal(crushDup.idempotentReplay, true);
  assert.equal(metalBag.concentrated_ore_hematite_iron, 3);

  const chargeRes = metalDir.chargeFurnaceFuelAndFlux(
    furnace.facilityId,
    {
      fuelItemId: 'fuel_anthracite_coal',
      fluxItemId: 'flux_limestone_chunk',
      concentrates: { concentrated_ore_hematite_iron: 3 },
    },
    { actorPos: { x: 5.5, y: 0, z: 5.5 }, inventory: metalBag }
  );
  assert.equal(chargeRes.ok, true);

  // Delta-form pumpBellows (main.js passes 220) and target-form pumpBellows (1380C)
  const bellowsDelta = metalDir.pumpBellowsToTemperature(furnace.facilityId, 220, {
    actorPos: { x: 5.5, y: 0, z: 5.5 },
  });
  assert.equal(bellowsDelta.ok, true);
  assert.equal(bellowsDelta.currentTempC, 650);

  const bellowsTarget = metalDir.pumpBellowsToTemperature(
    furnace.facilityId,
    { x: 5.5, y: 0, z: 5.5 },
    1380
  );
  assert.equal(bellowsTarget.ok, true);
  assert.equal(bellowsTarget.currentTempC, 1380);

  // Pour into full bag -> INVENTORY_FULL preserves molten charge in crucible!
  const blockedPourBag = { lockpick: 1, __maxSlots: 1 };
  const pourFull = metalDir.pourCrucibleIntoSandMold(
    furnace.facilityId,
    { x: 5.5, y: 0, z: 5.5 },
    blockedPourBag,
    'ingot_folded_fine_steel'
  );
  assert.equal(pourFull.ok, false);
  assert.equal(pourFull.code, 'INVENTORY_FULL');
  assert.equal(furnace.chargedConcentrates.concentrated_ore_hematite_iron, 3);

  // Pour into bag with free space -> succeeds!
  const pourOkBag = {};
  const pourOk = metalDir.pourCrucibleIntoSandMold(
    furnace.facilityId,
    { x: 5.5, y: 0, z: 5.5 },
    pourOkBag,
    'ingot_folded_fine_steel'
  );
  assert.equal(pourOk.ok, true);
  assert.equal(pourOkBag.ingot_folded_fine_steel, 2);

  // Alchemy 3-step atomic rollback when bag is full on final distill step
  const alchFullBag = {
    herb_yarrow_styptic: 2,
    herb_silverleaf_sprig: 2,
    solvent_mountain_spring_water: 2,
    empty_glass_vial: 2,
    __maxSlots: 4, // 4/4 full, and consuming 1 of 2 from each frees 0 slots!
  };
  const alchRollback = alchDir.craftAlchemyOrDyeFromHarvestsAtBench(
    bench.benchId,
    { x: 8.5, y: 0, z: 8.5 },
    alchFullBag,
    { recipeId: 'potion_styptic_healing_draught' }
  );
  assert.equal(alchRollback.ok, false);
  assert.equal(alchRollback.code, 'INVENTORY_FULL');
  // Every single herb, solvent, and glass vial rolled back to initial counts!
  assert.equal(alchFullBag.herb_yarrow_styptic, 2);
  assert.equal(alchFullBag.herb_silverleaf_sprig, 2);
  assert.equal(alchFullBag.solvent_mountain_spring_water, 2);
  assert.equal(alchFullBag.empty_glass_vial, 2);
  assert.deepEqual(bench.sortedTray, {});
  assert.deepEqual(bench.processedPowders, {});

  miningDir.dispose();
  metalDir.dispose();
  alchDir.dispose();
});
