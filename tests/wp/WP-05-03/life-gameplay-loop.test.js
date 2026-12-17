/**
 * @file tests/wp/WP-05-03/life-gameplay-loop.test.js
 * Comprehensive verification suite `T(05-03)` for WP-05-03 (`life-gameplay-loop`):
 *   1. End-to-end authoritative life loop:
 *      Farm harvest / Livestock collect / Fishing catch (ProductionService -> InventoryService)
 *      -> Campfire/Hearth cooking (consumes real inventory ingredients -> produces real dish)
 *      -> Dining table InteractionSocket seat reservation
 *      -> Single PurchaseMealCommand / lunchbox serving
 *      -> Single 3D tableware plating (TablewareAndDiningPlating3D)
 *      -> Meal consumption granting timed game-second tactical Buff
 *      -> Save serialization & lossless restore.
 *   2. Idempotent plating lock (`servingId` & `commandId`) and 100% mesh/material release.
 *   3. Dual-track WorldClock TimeInterval equivalence:
 *      1 x advanceBy(28800, 'rest') === 480 x advanceBy(60, 'exploration') === 28800 x tick(1/60).
 *   4. Exclusive EconomyLedger & InventoryService settlement (zero private gold balances,
 *      zero independent world clocks, zero Date.now(), zero emojis, zero spaced middle-dots, zero smooth primitives).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';
import { WorldClock } from '../../../src/time/index.js';
import {
  EconomyLedger,
  ProductionService,
  TransactionCoordinator,
} from '../../../src/domain/economy/index.js';
import { InventoryService } from '../../../src/domain/inventory/index.js';
import { FeatureRegistry, FeatureLoader, FeatureFlags } from '../../../src/features/index.js';
import { resetDefaultDiningDirector3D } from '../../../src/systems/TablewareAndDiningPlating3D.js';
import {
  LifeGameplayFeature,
  createLifeGameplayFeature,
} from '../../../src/extensions/life/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createAuthoritativeHarness({
  seed = 'wp-05-03-deterministic-seed',
  initialTotalGameSeconds = 0,
  initialGoldGp = 600,
  skipStarterPreset = false,
} = {}) {
  const clock = new WorldClock({
    totalGameSeconds: initialTotalGameSeconds,
    epochDay: 0,
    baseRate: 60,
  });

  const economy = new EconomyLedger({
    sessionId: `sess_${seed}`,
    clock: clock.asReadonly(),
    initialBalancesGp: {
      player: initialGoldGp,
      merchant_tavern_balto: 2000,
    },
  });

  const inventory = new InventoryService({
    sessionId: `sess_${seed}`,
    defaultMaxSlots: 64,
    defaultMaxStackSize: 99,
  });
  inventory.ensureActor('player', []);

  const production = new ProductionService({
    inventoryService: inventory,
    sessionId: `sess_${seed}`,
  });

  const transactions = new TransactionCoordinator({
    economyLedger: economy,
    inventoryService: inventory,
    productionService: production,
    sessionId: `sess_${seed}`,
  });

  const sceneGroup = new THREE.Group();
  const feature = createLifeGameplayFeature({
    seed,
    actorId: 'player',
    sessionId: `sess_${seed}`,
    parentGroup: sceneGroup,
    skipStarterPreset,
  });

  return {
    clock,
    economy,
    inventory,
    production,
    transactions,
    sceneGroup,
    feature,
    async boot() {
      await feature.initialize({
        clock: clock.asReadonly(),
        economy,
        inventory,
        production,
        transactions,
        parentGroup: sceneGroup,
      });
      await feature.activate();
      return feature;
    },
  };
}

describe('WP-05-03: Authoritative Life Gameplay Loop (T(05-03))', () => {
  it('1. executes full unbroken loop: Farm/Livestock/Fishing -> Inventory -> Cooking -> Dining Socket -> Single 3D Plating -> Timed Buff -> Teardown', async () => {
    const harness = createAuthoritativeHarness({
      seed: 'e2e-life-loop',
      initialTotalGameSeconds: 8 * 3600,
      initialGoldGp: 500,
    });
    const feature = await harness.boot();
    const { clock, economy, inventory } = harness;

    assert.equal(feature.state, 'ACTIVE');
    assert.equal(inventory.getInventory('player').length, 0, 'Player inventory starts clean with 0 phantom items');

    // Attempting to cook before gathering real ingredients MUST fail with missing_ingredient
    const prematureCook = feature.cooking.cookWithUtensilAndIngredients('copper_skillet', [
      'ing_rainbow_trout_fillet',
      'ing_fresh_cream_butter',
      'ing_golden_hen_egg',
    ]);
    assert.equal(prematureCook.ok, false);
    assert.equal(prematureCook.reason, 'missing_ingredient');

    // Step A: Buy seeds via EconomyLedger, plant on empty plot 11, advance WorldClock, and harvest into InventoryService
    const goldBeforeSeed = economy.getBalanceGp('player');
    const seedBuy = feature.farming.buySeeds('crop_goldenspike_wheat', 2, { commandId: 'cmd_buy_wheat_1' });
    assert.equal(seedBuy.ok, true);
    assert.equal(economy.getBalanceGp('player'), goldBeforeSeed - seedBuy.costGp);
    assert.equal(feature.farming.goldBalanceGp, economy.getBalanceGp('player'));

    const plantRes = feature.farming.plantSeed(11, 'crop_goldenspike_wheat');
    assert.equal(plantRes.ok, true);
    feature.farming.waterPlot(11);

    // Advance WorldClock by 26 hours so plot 11 (36h wheat with in-season +40% speed) matures via TimeInterval subscription
    clock.advanceBy(26 * 3600, 'exploration');
    assert.equal(feature.farming.plots[11].readyToHarvest, true);

    const wheatHarvest = feature.farming.harvestPlot(11);
    assert.equal(wheatHarvest.ok, true);
    assert.ok(
      inventory.getItemCount('player', 'ing_goldensheaf_flour') >= wheatHarvest.quantity,
      'Harvested wheat flour written into authoritative InventoryService'
    );

    // Step B: Collect fresh dairy milk / cream butter & golden hen egg from pasture livestock -> InventoryService
    const cow = feature.farming.livestock.find((a) => a.speciesId === 'livestock_spotted_dairy_cow');
    const hen = feature.farming.livestock.find((a) => a.speciesId === 'livestock_golden_hen');
    assert.ok(cow && hen);

    const milkCollect = feature.farming.collectLivestockProduct(cow.uid);
    const eggCollect = feature.farming.collectLivestockProduct(hen.uid);
    assert.equal(milkCollect.ok, true);
    assert.equal(eggCollect.ok, true);
    assert.ok(inventory.getItemCount('player', 'ing_fresh_farm_milk') >= 1);
    assert.ok(inventory.getItemCount('player', 'ing_fresh_cream_butter') >= 1);
    assert.ok(inventory.getItemCount('player', 'ing_golden_hen_egg') >= 1);

    // Step C: Catch fish via FishingSystemV10 -> ProductionService writes fish ingredient into InventoryService
    const castRes = feature.fishing.castInWaterStratum({
      spotId: 'spot_mill_arch_pool',
      stratumId: 'midwater',
      forcedFishId: 'fish_emerald_rainbow_trout',
    });
    assert.equal(castRes.ok, true);
    const strikeRes = feature.fishing.strikeRodOnBiteSplash(0.42);
    assert.equal(strikeRes.ok, true);
    const caughtIngId = feature.cooking.normalizeIngredientId(strikeRes.cookingIngredientId);
    assert.ok(
      inventory.getItemCount('player', caughtIngId) >= 1,
      `Caught fish ingredient ${caughtIngId} must be stored in InventoryService`
    );

    // Step D: Cook at hearth consuming real InventoryService ingredients -> producing real cooked dish in InventoryService
    const flourBeforeCook = inventory.getItemCount('player', 'ing_goldensheaf_flour');
    const eggBeforeCook = inventory.getItemCount('player', 'ing_golden_hen_egg');
    const fishBeforeCook = inventory.getItemCount('player', caughtIngId);

    const cookRes = feature.cooking.cookWithUtensilAndIngredients(
      'copper_skillet',
      [caughtIngId, 'ing_goldensheaf_flour', 'ing_golden_hen_egg'],
      { commandId: 'cmd_cook_hearth_1', forcedD20: 18 }
    );
    assert.equal(cookRes.ok, true);
    assert.ok(cookRes.dish && cookRes.dish.itemId);
    assert.equal(inventory.getItemCount('player', 'ing_goldensheaf_flour'), flourBeforeCook - 1);
    assert.equal(inventory.getItemCount('player', 'ing_golden_hen_egg'), eggBeforeCook - 1);
    assert.equal(inventory.getItemCount('player', caughtIngId), fishBeforeCook - 1);
    assert.equal(
      inventory.getItemCount('player', cookRes.dish.itemId),
      1,
      'Cooked dish item deposited into authoritative InventoryService'
    );

    // Step E: Register dining table InteractionSockets, reserve seat, reject concurrent seat collision
    const tableMeta = feature.dining.registerDiningTableWithSeats({
      tableId: 'tavern_oak_table_01',
      position: { x: 12, y: 0, z: -8 },
      seatCount: 4,
      merchantId: 'merchant_tavern_balto',
    });
    assert.equal(tableMeta.socketIds.length, 4);

    const seatRes = feature.dining.seatDiner({
      actorId: 'player',
      tableId: 'tavern_oak_table_01',
      seatIndex: 0,
    });
    assert.equal(seatRes.ok, true);
    assert.equal(seatRes.phase, 'Active');

    const seatCollision = feature.dining.seatDiner({
      actorId: 'rival_npc',
      tableId: 'tavern_oak_table_01',
      seatIndex: 0,
    });
    assert.equal(seatCollision.ok, false);
    assert.equal(seatCollision.code, 'SOCKET_OCCUPIED');

    // Step F: Serve cooked dish from inventory onto reserved table seat -> single 3D plating
    const serveRes = feature.dining.serveCookedDishFromInventory({
      commandId: 'cmd_serve_lunchbox_01',
      servingId: 'srv_lunchbox_01',
      actorId: 'player',
      tableId: 'tavern_oak_table_01',
      dishUid: cookRes.dish.uid,
    });
    assert.equal(serveRes.ok, true);
    assert.equal(inventory.getItemCount('player', cookRes.dish.itemId), 0);
    assert.equal(feature.platingDirector.getMemoryTelemetry().activeSeatOrdersCount, 1);
    assert.equal(feature.platingDirector.getMemoryTelemetry().sceneChildCount, 1);

    // Step G: Consume plated meal -> grants timed game-second tactical Buff & clears 3D tableware
    const eatRes = feature.dining.consumeServedMeal({
      actorId: 'player',
      clearTableware: true,
      leaveAfterMeal: true,
      partyContext: { durationGameSeconds: 14400 },
    });
    assert.equal(eatRes.ok, true);
    assert.equal(eatRes.seatReleased, true);
    assert.ok(eatRes.activeMealBuff);
    assert.equal(eatRes.activeMealBuff.remainingGameSeconds, 14400);

    const mods = feature.cooking.getPartyMealModifiers();
    assert.equal(mods.hasActiveMeal, true);
    assert.equal(mods.remainingGameSeconds, 14400);
    assert.ok(mods.tempHp > 0);

    // Advance WorldClock by 1 hour (3600s) -> buff decays to exact 10800s; then 3 hours -> buff expires
    clock.advanceBy(3600, 'exploration');
    assert.equal(feature.cooking.getPartyMealModifiers().remainingGameSeconds, 10800);
    clock.advanceBy(10800, 'exploration');
    assert.equal(feature.cooking.getPartyMealModifiers().hasActiveMeal, false);
    assert.equal(feature.cooking.activeMealBuff, null);

    // Verify 0 leaked 3D geometries and chair socket returned to 'free'
    const memAfterEat = feature.platingDirector.getMemoryTelemetry();
    assert.equal(memAfterEat.liveOwnedGeometries, 0);
    assert.equal(memAfterEat.sceneChildCount, 0);
    const releasedSocket = feature.socketRegistry.getSocket('tavern_oak_table_01_seat_0');
    assert.equal(releasedSocket.occupancy, 'free');

    await feature.dispose();
    assert.equal(feature.state, 'DISPOSED');
  });

  it('2. enforces strict servingId & commandId idempotent plating lock (eliminates triple overlapping dishes) & zero-leak dispose', async () => {
    resetDefaultDiningDirector3D();
    const harness = createAuthoritativeHarness({
      seed: 'idempotent-dining-test',
      initialGoldGp: 400,
    });
    const feature = await harness.boot();

    feature.dining.registerDiningTableWithSeats({
      tableId: 'tavern_banquet_table',
      position: { x: 4, y: 0, z: 6 },
      seatCount: 4,
      merchantId: 'merchant_tavern_balto',
    });
    const seatRes = feature.dining.seatDiner({
      actorId: 'player',
      tableId: 'tavern_banquet_table',
      seatIndex: 1,
    });
    assert.equal(seatRes.ok, true);

    const startGold = harness.economy.getBalanceGp('player');
    const firstOrder = feature.dining.orderTavernMeal({
      commandId: 'cmd_tavern_order_roast_01',
      actorId: 'player',
      tableId: 'tavern_banquet_table',
      recipeId: 'dish_honey_apple_roast_boar_chop',
      drinkId: 'drink_golden_barley_draft_ale',
      unitPriceGp: 28,
    });
    assert.equal(firstOrder.ok, true);
    assert.equal(firstOrder.idempotentReplay, false);
    assert.equal(harness.economy.getBalanceGp('player'), startGold - 28);

    // Replay the exact same PurchaseMealCommand 50 times (simulating duplicate UI/dialogue/proximity triggers)
    for (let i = 0; i < 50; i += 1) {
      const replay = feature.dining.orderTavernMeal({
        commandId: 'cmd_tavern_order_roast_01',
        actorId: 'player',
        tableId: 'tavern_banquet_table',
        recipeId: 'dish_honey_apple_roast_boar_chop',
        drinkId: 'drink_golden_barley_draft_ale',
        unitPriceGp: 28,
      });
      assert.equal(replay.ok, true);
      assert.equal(replay.idempotentReplay, true);
      assert.equal(replay.servingId, firstOrder.servingId);
      assert.equal(replay.platedOrder.orderId, firstOrder.platedOrder.orderId);
      assert.equal(replay.platedOrder.seatAnchor, firstOrder.platedOrder.seatAnchor);
    }

    // Also replay directly against TabletopDiningPlatingDirector3D by servingId AND by commandId
    const directByServing = feature.platingDirector.serveOrderOntoDiningTable3D({
      servingId: firstOrder.servingId,
      tableId: 'tavern_banquet_table',
      seatIndex: 1,
    });
    const directByCommand = feature.platingDirector.serveOrderOntoDiningTable3D({
      commandId: 'cmd_tavern_order_roast_01',
      tableId: 'tavern_banquet_table',
      seatIndex: 1,
    });
    assert.equal(directByServing.idempotentReplay, true);
    assert.equal(directByCommand.idempotentReplay, true);
    assert.equal(directByServing.orderId, firstOrder.platedOrder.orderId);
    assert.equal(directByCommand.orderId, firstOrder.platedOrder.orderId);

    // Verify strictly 1 gold debit and strictly 1 3D plated assembly in scene
    assert.equal(harness.economy.getBalanceGp('player'), startGold - 28);
    const telemetryMid = feature.platingDirector.getMemoryTelemetry();
    assert.equal(telemetryMid.totalOrdersServed, 1);
    assert.equal(telemetryMid.activeSeatOrdersCount, 1);
    assert.equal(telemetryMid.sceneChildCount, 1);
    assert.equal(telemetryMid.idempotentReplays, 52);
    assert.ok(telemetryMid.liveOwnedGeometries > 0);

    // Dispose session and verify 100% geometry & scene node cleanup
    await feature.dispose();
    const telemetryEnd = feature.platingDirector.getMemoryTelemetry();
    assert.equal(telemetryEnd.liveOwnedGeometries, 0);
    assert.equal(telemetryEnd.activeSeatOrdersCount, 0);
    assert.equal(telemetryEnd.sceneChildCount, 0);
    assert.equal(telemetryEnd.trackedServingIdsCount, 0);
    assert.equal(telemetryEnd.trackedCommandIdsCount, 0);
  });

  it('3. guarantees exact dual-track TimeInterval equivalence: 1 x advanceBy(28800, "rest") === 480 x advanceBy(60, "exploration") === 28800 x tick(1/60)', async () => {
    async function setupScenario(label) {
      // Start at 20:00 on Day 1 (72,000s) so an 8-hour advance (28,800s) crosses midnight into 04:00 Day 2 (100,800s)!
      const h = createAuthoritativeHarness({
        seed: 'dual-track-parity-v19',
        initialTotalGameSeconds: 20 * 3600,
        initialGoldGp: 800,
      });
      const feat = await h.boot();

      // Prepare diverse crop states across plots: newly planted watered, newly planted drying across threshold
      feat.farming.uprootPlot(0);
      feat.farming.plantSeed(0, 'crop_goldenspike_wheat');
      feat.farming.waterPlot(0);

      feat.farming.uprootPlot(1);
      feat.farming.plantSeed(1, 'crop_ravencrown_potato');
      feat.farming.plots[1].moisture = 24; // Crosses below 20 dry threshold mid-window!
      feat.farming.symbioticHelpersActive.helper_purewater_slime = false;

      // Shear sheep so wool regrowth progresses over the 8-hour window, and collect hen/cow so production cycles run
      const sheep = feat.farming.livestock.find((a) => a.speciesId === 'livestock_fluffy_sheep');
      const cow = feat.farming.livestock.find((a) => a.speciesId === 'livestock_spotted_dairy_cow');
      const hen = feat.farming.livestock.find((a) => a.speciesId === 'livestock_golden_hen');
      feat.farming.collectLivestockProduct(sheep.uid);
      feat.farming.collectLivestockProduct(cow.uid);
      feat.farming.collectLivestockProduct(hen.uid);
      feat.farming.buyLivestock('livestock_golden_hen', {
        growthStage: 'juvenile',
        nicknameZh: '幼雏测试',
        commandId: 'cmd_buy_juv_hen',
      });

      // Register adventurer, hire mercenary, and dispatch a 4-hour F-rank expedition completing during the 8-hour window!
      feat.guild.registerAdventurer({ leaderName: '亚瑟', squadName: '烬冠先锋' });
      const roster = feat.guild.getMercenaryRoster();
      const hireable = roster.find((m) => m.rankUnlocked);
      assert.ok(hireable, `Expected hireable F-rank mercenary in ${label}`);
      const hireRes = feat.guild.hireMercenary(hireable.id, { commandId: 'cmd_hire_merc_parity' });
      assert.equal(hireRes.ok, true);

      const expRes = feat.guild.dispatchExpedition('exp_gorge_shallows_forage', [hireable.id]);
      assert.equal(expRes.ok, true);

      // Activate a 12-hour (43,200s) tactical meal buff so 14,400s remain after 28,800s
      const firstRecipeId = feat.cooking.unlockedRecipes.values().next().value;
      h.inventory.addItems('player', [{ itemId: `dish_${firstRecipeId}`, quantity: 1 }]);
      const buffRes = feat.cooking.consumeMeal(firstRecipeId, { durationGameSeconds: 43200 });
      assert.equal(buffRes.ok, true);

      return h;
    }

    const trackBatch = await setupScenario('batch_8h');
    const trackMinutes = await setupScenario('minute_x480');
    const trackRealtime60Fps = await setupScenario('realtime_28800_frames');

    // Track A: Single 8-hour long rest batch jump
    trackBatch.clock.advanceBy(28800, 'rest');

    // Track B: 480 sequential 1-minute advancements (60 game seconds each)
    for (let m = 0; m < 480; m += 1) {
      trackMinutes.clock.advanceBy(60, 'exploration');
    }

    // Track C: 28,800 real-time frames at 60 FPS (dt = 1/60s, baseRate = 60 -> 1 game second per frame)
    for (let f = 0; f < 28800; f += 1) {
      trackRealtime60Fps.clock.tick(1 / 60);
    }

    assert.equal(trackBatch.clock.getTotalGameSeconds(), 100800);
    assert.equal(trackMinutes.clock.getTotalGameSeconds(), 100800);
    assert.equal(trackRealtime60Fps.clock.getTotalGameSeconds(), 100800);

    // 1. Compare Crop Plots
    const extractPlots = (f) =>
      f.farming.plots.map((p) => ({
        plotIndex: p.plotIndex,
        cropId: p.cropId,
        stage: p.stage,
        growthProgress: p.growthProgress,
        growthHoursAccum: p.growthHoursAccum,
        moisture: p.moisture,
        isWet: p.isWet,
        readyToHarvest: p.readyToHarvest,
        hasWeeds: p.hasWeeds,
        hasCaterpillarPests: p.hasCaterpillarPests,
      }));
    assert.deepEqual(extractPlots(trackBatch.feature), extractPlots(trackMinutes.feature));
    assert.deepEqual(extractPlots(trackBatch.feature), extractPlots(trackRealtime60Fps.feature));

    // 2. Compare Livestock
    const extractLivestock = (f) =>
      f.farming.livestock.map((a) => ({
        uid: a.uid,
        growthStage: a.growthStage,
        ageHours: a.ageHours,
        coatState: a.coatState,
        woolRegrowHoursRemaining: a.woolRegrowHoursRemaining,
        productionProgressHours: a.productionProgressHours,
        productReady: a.productReady,
        fedHoursRemaining: a.fedHoursRemaining,
        affection: a.affection,
      }));
    assert.deepEqual(extractLivestock(trackBatch.feature), extractLivestock(trackMinutes.feature));
    assert.deepEqual(extractLivestock(trackBatch.feature), extractLivestock(trackRealtime60Fps.feature));

    // 3. Compare Harvest & Livestock Collection Outputs after the 8-hour progression
    const harvestBatch = trackBatch.feature.farming.harvestAllReady();
    const harvestMin = trackMinutes.feature.farming.harvestAllReady();
    const harvestFps = trackRealtime60Fps.feature.farming.harvestAllReady();
    assert.deepEqual(harvestBatch, harvestMin);
    assert.deepEqual(harvestBatch, harvestFps);

    const collectBatch = trackBatch.feature.farming.collectAllLivestockProducts();
    const collectMin = trackMinutes.feature.farming.collectAllLivestockProducts();
    const collectFps = trackRealtime60Fps.feature.farming.collectAllLivestockProducts();
    assert.deepEqual(collectBatch, collectMin);
    assert.deepEqual(collectBatch, collectFps);

    // 4. Compare Guild Daily Commission Rollover, Completed Expeditions (0 duplicate payouts), & Economy/Inventory balances
    assert.equal(trackBatch.feature.guild.currentDay, 2);
    assert.deepEqual(
      trackBatch.feature.guild.dailyCommissionIds,
      trackMinutes.feature.guild.dailyCommissionIds
    );
    assert.deepEqual(
      trackBatch.feature.guild.dailyCommissionIds,
      trackRealtime60Fps.feature.guild.dailyCommissionIds
    );
    assert.equal(trackBatch.feature.guild.completedExpeditionLogs.length, 1);
    assert.deepEqual(
      trackBatch.feature.guild.completedExpeditionLogs,
      trackMinutes.feature.guild.completedExpeditionLogs
    );
    assert.deepEqual(
      trackBatch.feature.guild.completedExpeditionLogs,
      trackRealtime60Fps.feature.guild.completedExpeditionLogs
    );

    assert.equal(
      trackBatch.economy.getBalanceCp('player'),
      trackMinutes.economy.getBalanceCp('player')
    );
    assert.equal(
      trackBatch.economy.getBalanceCp('player'),
      trackRealtime60Fps.economy.getBalanceCp('player')
    );
    assert.deepEqual(
      trackBatch.inventory.getInventory('player'),
      trackMinutes.inventory.getInventory('player')
    );
    assert.deepEqual(
      trackBatch.inventory.getInventory('player'),
      trackRealtime60Fps.inventory.getInventory('player')
    );

    // 5. Compare Active Meal Tactical Buff Remaining Game Seconds (43,200 - 28,800 = 14,400s)
    assert.equal(trackBatch.feature.cooking.activeMealBuff.remainingGameSeconds, 14400);
    assert.equal(trackMinutes.feature.cooking.activeMealBuff.remainingGameSeconds, 14400);
    assert.equal(trackRealtime60Fps.feature.cooking.activeMealBuff.remainingGameSeconds, 14400);

    await trackBatch.feature.dispose();
    await trackMinutes.feature.dispose();
    await trackRealtime60Fps.feature.dispose();
  });

  it('4. settles all Guild commissions, Balto buybacks, and Homestead purchases exclusively through EconomyLedger & InventoryService', async () => {
    const harness = createAuthoritativeHarness({
      seed: 'guild-ledger-exclusivity',
      initialGoldGp: 100,
    });
    const feature = await harness.boot();
    const { economy, inventory } = harness;

    // 1. Register Adventurer -> welcome gold & starter supplies credited to EconomyLedger & InventoryService
    const regRes = feature.guild.registerAdventurer({ leaderName: '伊蕾娜', squadName: '灰星旅团' });
    assert.equal(regRes.ok, true);
    const afterRegGold = 100 + regRes.welcomeRewards.gold;
    assert.equal(economy.getBalanceGp('player'), afterRegGold);
    assert.ok(inventory.getItemCount('player', 'guild_trail_ration') >= 2);

    // 2. Accept an F-rank commission, complete objectives, and turn in
    const fComm = feature.guild
      .getCommissionBoard({ onlyAvailableForCurrentRank: true })
      .find((c) => c.rankRequired === 'F');
    assert.ok(fComm);
    const accRes = feature.guild.acceptCommission(fComm.id);
    assert.equal(accRes.ok, true);

    for (const obj of accRes.commission.objectives) {
      obj.currentCount = obj.targetCount;
      obj.completed = true;
    }
    accRes.commission.status = 'READY_TO_TURN_IN';

    const beforeTurnInGold = economy.getBalanceGp('player');
    const turnInRes = feature.guild.turnInCommission(fComm.id);
    assert.equal(turnInRes.ok, true);
    assert.equal(economy.getBalanceGp('player'), beforeTurnInGold + turnInRes.rewards.gold);
    for (const item of turnInRes.rewards.items) {
      assert.ok(inventory.getItemCount('player', item.id) >= item.count);
    }

    // 3. Selling fish not in InventoryService fails cleanly; selling real caught fish deducts item and credits EconomyLedger
    const missingSell = feature.guild.sellIngredientOrFishToBalto('silver_stream_trout', 1, 38);
    assert.equal(missingSell.ok, false);
    assert.equal(missingSell.reason, 'INSUFFICIENT_ITEMS');

    inventory.addItems('player', [{ itemId: 'silver_stream_trout', quantity: 2 }]);
    const beforeBaltoGold = economy.getBalanceGp('player');
    const validSell = feature.guild.sellIngredientOrFishToBalto('silver_stream_trout', 2, 42);
    assert.equal(validSell.ok, true);
    assert.equal(inventory.getItemCount('player', 'silver_stream_trout'), 0);
    assert.equal(economy.getBalanceGp('player'), beforeBaltoGold + validSell.goldEarned);

    // 4. Attempting to buy seeds exceeding EconomyLedger balance rejects with insufficient_gold and zero mutation
    const currentGold = economy.getBalanceGp('player');
    const overBuy = feature.farming.buySeeds('crop_goldenspike_wheat', 9999);
    assert.equal(overBuy.ok, false);
    assert.equal(overBuy.reason, 'insufficient_gold');
    assert.equal(economy.getBalanceGp('player'), currentGold);

    await feature.dispose();
  });

  it('5. serializes & losslessly restores full life loop state and loads cleanly via FeatureLoader', async () => {
    const h1 = createAuthoritativeHarness({
      seed: 'save-restore-life-v19',
      initialTotalGameSeconds: 10 * 3600,
      initialGoldGp: 500,
    });
    const f1 = await h1.boot();

    // Mutate all 4 domains: plant crop, shear sheep, accept commission, seat & serve meal, activate tactical buff
    f1.farming.uprootPlot(2);
    f1.farming.plantSeed(2, 'crop_emerald_crimson_tomato');
    f1.farming.waterPlot(2);

    const sheep = f1.farming.livestock.find((a) => a.speciesId === 'livestock_fluffy_sheep');
    f1.farming.collectLivestockProduct(sheep.uid);

    f1.guild.registerAdventurer({ leaderName: '罗兰', squadName: '黎明守望' });
    const comm = f1.guild.getCommissionBoard({ onlyAvailableForCurrentRank: true })[0];
    f1.guild.acceptCommission(comm.id);

    f1.dining.registerDiningTableWithSeats({
      tableId: 'inn_hearth_table',
      position: { x: -4, y: 0, z: 3 },
      seatCount: 4,
    });
    f1.dining.seatDiner({ actorId: 'player', tableId: 'inn_hearth_table', seatIndex: 2 });
    f1.dining.orderTavernMeal({
      commandId: 'cmd_pre_save_meal',
      actorId: 'player',
      tableId: 'inn_hearth_table',
      recipeId: 'dish_honey_apple_roast_boar_chop',
      unitPriceGp: 24,
    });
    const firstRec = f1.cooking.unlockedRecipes.values().next().value;
    h1.inventory.addItems('player', [{ itemId: `dish_${firstRec}`, quantity: 1 }]);
    f1.cooking.consumeMeal(firstRec, { durationGameSeconds: 28800 });

    h1.clock.advanceBy(3600, 'exploration');

    const snapshot = f1.serialize();
    const hygiene = validateTextHygiene(snapshot, 'saved_life_snapshot');
    assert.equal(hygiene.ok, true);

    // Restore into a second independent harness via FeatureRegistry + FeatureLoader
    const h2 = createAuthoritativeHarness({
      seed: 'save-restore-life-v19',
      initialTotalGameSeconds: h1.clock.getTotalGameSeconds(),
      initialGoldGp: h1.economy.getBalanceGp('player'),
    });

    const registry = new FeatureRegistry();
    registry.register(
      {
        id: 'life-gameplay-loop',
        tier: 1,
        dependencies: ['coreTime', 'coreWorld', 'coreEconomy', 'coreInventory', 'coreQuests'],
        load: () => import('../../../src/extensions/life/index.js'),
      },
      { override: true }
    );
    const flags = new FeatureFlags();
    const loader = new FeatureLoader({
      registry,
      flags,
      sessionId: 'loader_verify',
      createContext: () => ({
        clock: h2.clock.asReadonly(),
        economy: h2.economy,
        inventory: h2.inventory,
        production: h2.production,
        transactions: h2.transactions,
        parentGroup: h2.sceneGroup,
      }),
    });

    // FeatureLoader.load resolves and initializes transitive dependencies before activate()
    await loader.load('life-gameplay-loop');
    for (const dep of [
      'coreLifecycle',
      'coreTime',
      'coreRig',
      'coreCharacter',
      'coreWorld',
      'coreEconomy',
      'coreInventory',
      'coreDialogue',
      'coreQuests',
    ]) {
      await loader.activate(dep);
    }
    const loadedFeature = await loader.activate('life-gameplay-loop');
    assert.ok(loadedFeature instanceof LifeGameplayFeature);
    assert.equal(loadedFeature.state, 'ACTIVE');

    await loadedFeature.hydrate(snapshot);

    // Advance both original and restored clocks by 4 hours and verify identical state!
    h1.clock.advanceBy(4 * 3600, 'exploration');
    h2.clock.advanceBy(4 * 3600, 'exploration');

    assert.equal(
      loadedFeature.cooking.activeMealBuff.remainingGameSeconds,
      f1.cooking.activeMealBuff.remainingGameSeconds
    );
    assert.equal(
      loadedFeature.farming.plots[2].growthProgress,
      f1.farming.plots[2].growthProgress
    );
    assert.equal(
      loadedFeature.farming.plots[2].moisture,
      f1.farming.plots[2].moisture
    );
    assert.equal(
      loadedFeature.guild.getActiveCommissions()[0].id,
      f1.guild.getActiveCommissions()[0].id
    );
    assert.equal(
      loadedFeature.platingDirector.getMemoryTelemetry().activeSeatOrdersCount,
      1
    );
    assert.equal(
      loadedFeature.socketRegistry.getSocket('inn_hearth_table_seat_2').occupancy,
      'occupied'
    );

    // Suspend & re-activate cleanly
    await loader.suspend('life-gameplay-loop');
    assert.equal(loadedFeature.state, 'SUSPENDED');
    await loader.activate('life-gameplay-loop');
    assert.equal(loadedFeature.state, 'ACTIVE');

    await f1.dispose();
    await loader.disposeAll();
    assert.equal(loadedFeature.state, 'DISPOSED');
  });

  it('6. upholds zero-emoji, zero-spaced-middle-dot, zero-smooth-primitive, and zero-Date.now() hygiene across all WP-05-03 files', () => {
    const repoRoot = path.resolve(__dirname, '../../..');
    const ownedFiles = [
      'src/systems/TablewareAndDiningPlating3D.js',
      'src/systems/FarmingAndHusbandry3D.js',
      'src/systems/FishingAndCookingSystem.js',
      'src/systems/AdventurersGuildSystem.js',
      'src/extensions/life/DiningSessionCoordinator.js',
      'src/extensions/life/LifeGameplayFeature.js',
      'src/extensions/life/index.js',
      'tests/wp/WP-05-03/life-gameplay-loop.test.js',
    ];

    for (const relPath of ownedFiles) {
      const source = fs.readFileSync(path.join(repoRoot, relPath), 'utf8');
      const hygiene = validateTextHygiene(source, relPath);
      assert.equal(
        hygiene.ok,
        true,
        `Text hygiene failed in ${relPath}: ${JSON.stringify(hygiene.errors)}`
      );

      const noSmooth = validateNoSmoothPrimitives(source, relPath);
      assert.equal(
        noSmooth.ok,
        true,
        `Smooth primitive check failed in ${relPath}: ${JSON.stringify(noSmooth.errors)}`
      );

      if (!relPath.endsWith('.test.js')) {
        const dateNowMatches = source.match(/Date\.now\s*\(/g) || [];
        assert.equal(
          dateNowMatches.length,
          0,
          `Forbidden Date.now() found in ${relPath}`
        );
      }
    }
  });
});
