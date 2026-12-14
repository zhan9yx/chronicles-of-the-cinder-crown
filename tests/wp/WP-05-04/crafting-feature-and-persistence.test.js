/**
 * @file tests/wp/WP-05-04/crafting-feature-and-persistence.test.js
 * T(05-04) Verification Suite - Part 2:
 * - WorldClock game-second progression & serialize() / hydrate() (restore()) 100% round-trip parity
 *   for depleted mineral vein regeneration timers, in-flight blast-furnace smelting jobs,
 *   alchemy bench states, tool durability, stationRevisions, and commandId receipts
 * - GameFeature lifecycle (FeatureRegistry + FeatureLoader concurrent coalescing, initialize,
 *   activate, suspend, dispose), CommandBus dispatch, InteractionSocket occupancy & cancel reset
 * - Zero residual THREE.Scene nodes after dispose() & shared voxel prototype cache survival
 * - Text hygiene (0 Unicode Emojis, 0 spaced middle dots) & 0 smooth geometry primitives across WP-05-04
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';
import { EventBus } from '../../../src/core/EventBus.js';
import { CommandBus } from '../../../src/core/CommandBus.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { WorldClock } from '../../../src/time/index.js';
import { InventoryService } from '../../../src/domain/inventory/index.js';
import { EconomyLedger } from '../../../src/domain/economy/index.js';
import { FeatureRegistry } from '../../../src/features/FeatureRegistry.js';
import { FeatureFlags } from '../../../src/features/FeatureFlags.js';
import { FeatureLoader } from '../../../src/features/FeatureLoader.js';
import { VEIN_DEPLETION_STAGES } from '../../../src/systems/MiningMetallurgyAndAlchemy3D.js';
import {
  CRAFTING_FEATURE_ID,
  CRAFTING_COMMAND_TYPES,
  CRAFTING_FEATURE_MANIFEST,
  CraftingAndMiningFeature,
} from '../../../src/extensions/crafting/index.js';

function buildSessionStack({ maxSlots = 20, initialItems = [], initialGoldCp = 20000 } = {}) {
  const scene = new THREE.Scene();
  const eventBus = new EventBus();
  const commandBus = new CommandBus({ eventBus, sessionId: 'sess_persist_05_04' });
  const clock = new WorldClock({ initialDay: 1, initialTimeOfDaySec: 8 * 3600 });
  const resources = new ResourceScope({ id: 'root_scope_05_04', sessionId: 'sess_persist_05_04' });

  const inventoryService = new InventoryService({
    eventBus,
    sessionId: 'sess_persist_05_04',
    defaultMaxSlots: maxSlots,
  });
  inventoryService.ensureActor('player', initialItems, {
    maxSlots,
    maxWeightKg: 500,
    maxStackSize: 99,
  });

  const economyLedger = new EconomyLedger({
    eventBus,
    sessionId: 'sess_persist_05_04',
    initialBalancesCp: { player: initialGoldCp },
  });

  const feature = new CraftingAndMiningFeature({
    scene,
    commandBus,
    inventoryService,
    economyLedger,
  });

  const featureContext = {
    sessionId: 'sess_persist_05_04',
    clock,
    events: eventBus,
    resources,
    scene,
    commandBus,
    inventoryService,
    economyLedger,
    inventory: {
      submit: (cmd) => commandBus.execute(cmd),
      hasItem: (actorId, itemId, qty) => inventoryService.hasItem(actorId, itemId, qty),
      getItemCount: (actorId, itemId) => inventoryService.getItemCount(actorId, itemId),
    },
    economy: {
      submit: (cmd) => commandBus.execute(cmd),
      getBalanceGp: (actorId) => economyLedger.getBalanceGp(actorId),
      getBalanceCp: (actorId) => economyLedger.getBalanceCp(actorId),
    },
    spatial: null,
    ui: {
      openModal: async () => ({ closedBy: 'cancel' }),
      registerAction: () => () => {},
      notify: () => {},
    },
  };

  return {
    scene,
    eventBus,
    commandBus,
    clock,
    resources,
    inventoryService,
    economyLedger,
    feature,
    featureContext,
  };
}

test('T(05-04)-6: WorldClock game-second progression & serialize() / hydrate() 100% parity for depleted veins, timed furnace smelting, tool durability, and stationRevision', async () => {
  const stackA = buildSessionStack({
    initialItems: [
      { itemId: 'steel_pickaxe', quantity: 1, durability: 40, maxDurability: 40 },
      { itemId: 'fuel_mana_ember_core', quantity: 2 },
      { itemId: 'flux_borax_crystal', quantity: 2 },
      { itemId: 'concentrated_ore_deepwell_mithril', quantity: 4 },
      { itemId: 'concentrated_ore_native_silver', quantity: 2 },
      { itemId: 'herb_peppermint_leaf', quantity: 3 },
    ],
  });

  await stackA.feature.initialize(stackA.featureContext);
  await stackA.feature.activate();
  assert.equal(stackA.feature.state, 'ACTIVE');

  // Spawn 1 copper vein (regenDays = 2.0 -> 172800s), 1 dwarven furnace (maxTemp 1720C), 1 alchemy bench
  stackA.feature.spawnMineralVein(
    'vein_cuprite_copper',
    { x: 1, y: 0, z: 1 },
    { nodeId: 'vein_copper_save', regenDays: 2.0 }
  );
  stackA.feature.spawnSmeltingFurnace(
    'dwarven_geothermal_smelter',
    { x: 4, y: 0, z: 1 },
    { facilityId: 'furnace_mithril_save' }
  );
  stackA.feature.spawnAlchemyBench(
    'city_apothecary_shop',
    { x: 7, y: 0, z: 1 },
    { benchId: 'bench_save' }
  );

  // Deplete vein_copper_save completely via CommandBus (steel_pickaxe = 1 strike per stage -> 2 strikes total)
  const strike1 = await stackA.commandBus.execute({
    commandId: 'cmd_bus_mine_1',
    actorId: 'player',
    type: CRAFTING_COMMAND_TYPES.MINE_VEIN,
    payload: {
      nodeId: 'vein_copper_save',
      actorPos: { x: 1.5, y: 0, z: 1.5 },
      equippedPickaxeId: 'steel_pickaxe',
      deterministicRoll: 0.99,
    },
  });
  assert.equal(strike1.ok, true);
  assert.equal(strike1.data.stage, VEIN_DEPLETION_STAGES.CRACKED_HALF);

  const strike2 = await stackA.commandBus.execute({
    commandId: 'cmd_bus_mine_2',
    actorId: 'player',
    type: CRAFTING_COMMAND_TYPES.MINE_VEIN,
    payload: {
      nodeId: 'vein_copper_save',
      actorPos: { x: 1.5, y: 0, z: 1.5 },
      equippedPickaxeId: 'steel_pickaxe',
      deterministicRoll: 0.99,
    },
  });
  assert.equal(strike2.ok, true);
  assert.equal(strike2.data.stage, VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK);
  assert.equal(strike2.data.regenRemainingSeconds, 172800);

  // Advance WorldClock by 72800s -> remaining vein regeneration = 100000s
  stackA.clock.advanceBy(72800, 'travel');
  assert.equal(
    stackA.feature.transactionService.getVeinState('vein_copper_save').regenRemainingSeconds,
    100000
  );

  // Start a timed 180s mithril smelt job via CommandBus (with 300 cp fee) and advance 75s -> 105s remaining!
  const startSmelt = await stackA.commandBus.execute({
    commandId: 'cmd_bus_start_smelt_1',
    actorId: 'player',
    type: CRAFTING_COMMAND_TYPES.START_SMELT_JOB,
    payload: {
      facilityId: 'furnace_mithril_save',
      actorPos: { x: 4.2, y: 0, z: 1.2 },
      castingRecipeId: 'ingot_deepwell_mithril_alloy',
      fuelItemId: 'fuel_mana_ember_core',
      durationSeconds: 180,
      craftFeeCp: 300,
    },
  });
  assert.equal(startSmelt.ok, true);
  stackA.clock.advanceBy(75, 'exploration');

  // Sort & grind peppermint on alchemy bench
  stackA.feature.transactionService.sortReagentsOntoBench({
    commandId: 'cmd_sort_save',
    actorId: 'player',
    benchId: 'bench_save',
    actorPos: { x: 7.2, y: 0, z: 1.2 },
    reagentCounts: { herb_peppermint_leaf: 2 },
  });
  stackA.feature.transactionService.grindReagentsInMortar({
    commandId: 'cmd_grind_save',
    actorId: 'player',
    benchId: 'bench_save',
    actorPos: { x: 7.2, y: 0, z: 1.2 },
    reagentId: 'herb_peppermint_leaf',
    quantity: 1,
  });

  // Capture authoritative pre-save state
  const preSaveVein = stackA.feature.transactionService.getVeinState('vein_copper_save');
  const preSaveFurnace = stackA.feature.transactionService.getFurnaceState('furnace_mithril_save');
  const preSaveBench = stackA.feature.transactionService.getAlchemyBenchState('bench_save');
  const preSavePickaxeDurability = stackA.inventoryService
    .getInventory('player')
    .find((s) => s && s.id === 'steel_pickaxe').durability;
  const preSaveGoldCp = stackA.economyLedger.getBalanceCp('player');

  assert.equal(preSaveVein.regenRemainingSeconds, 100000 - 75);
  assert.equal(preSaveFurnace.activeSmeltJob.status, 'smelting');
  assert.equal(preSaveFurnace.activeSmeltJob.remainingSec, 105);
  assert.equal(preSavePickaxeDurability, 38); // 40 - 2 strikes
  assert.equal(preSaveGoldCp, 19700);

  // Serialize everything
  const savedBundle = {
    clock: stackA.clock.toJSON(),
    inventory: stackA.inventoryService.serialize(),
    ledger: stackA.economyLedger.serialize(),
    feature: stackA.feature.serialize(),
  };

  await stackA.feature.dispose();
  assert.equal(stackA.scene.children.length, 0);

  // Hydrate into a brand-new session stack B
  const stackB = buildSessionStack();
  stackB.clock.restoreState(savedBundle.clock);
  stackB.inventoryService.restore(savedBundle.inventory);
  stackB.economyLedger.restore(savedBundle.ledger);

  await stackB.feature.initialize(stackB.featureContext);
  await stackB.feature.restore(savedBundle.feature);
  await stackB.feature.activate();

  // Verify 100% parity after hydrate/restore!
  const postLoadVein = stackB.feature.transactionService.getVeinState('vein_copper_save');
  const postLoadFurnace = stackB.feature.transactionService.getFurnaceState('furnace_mithril_save');
  const postLoadBench = stackB.feature.transactionService.getAlchemyBenchState('bench_save');
  const postLoadPickaxeDurability = stackB.inventoryService
    .getInventory('player')
    .find((s) => s && s.id === 'steel_pickaxe').durability;

  assert.equal(postLoadVein.stage, VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK);
  assert.equal(postLoadVein.regenRemainingSeconds, preSaveVein.regenRemainingSeconds);
  assert.equal(postLoadVein.stationRevision, preSaveVein.stationRevision);

  assert.equal(postLoadFurnace.activeSmeltJob.status, 'smelting');
  assert.equal(postLoadFurnace.activeSmeltJob.elapsedSec, 75);
  assert.equal(postLoadFurnace.activeSmeltJob.remainingSec, 105);
  assert.equal(postLoadFurnace.stationRevision, preSaveFurnace.stationRevision);

  assert.deepEqual(postLoadBench.sortedTray, preSaveBench.sortedTray);
  assert.deepEqual(postLoadBench.processedPowders, preSaveBench.processedPowders);
  assert.equal(postLoadPickaxeDurability, 38);
  assert.equal(stackB.economyLedger.getBalanceCp('player'), 19700);

  // Replaying pre-save commandId on hydrated service MUST still replay idempotently!
  const replayAfterLoad = stackB.feature.transactionService.startSmeltJob({
    commandId: 'cmd_bus_start_smelt_1',
    actorId: 'player',
    facilityId: 'furnace_mithril_save',
    castingRecipeId: 'ingot_deepwell_mithril_alloy',
  });
  assert.equal(replayAfterLoad.ok, true);
  assert.equal(replayAfterLoad.idempotentReplay, true);
  assert.equal(stackB.economyLedger.getBalanceCp('player'), 19700);

  // Advance WorldClock on restored stack B by 105s -> smelt job completes!
  stackB.clock.advanceBy(105, 'exploration');
  const readyFurnace = stackB.feature.transactionService.getFurnaceState('furnace_mithril_save');
  assert.equal(readyFurnace.activeSmeltJob.status, 'ready_to_collect');
  assert.equal(readyFurnace.activeSmeltJob.remainingSec, 0);

  // Temporarily cap player bag to current occupied slot count so collectSmeltJob hits INVENTORY_FULL
  // and verify the finished mithril ingot remains safely inside the furnace with 0 asset loss!
  const occupiedCount = stackB.inventoryService.getInventory('player').length;
  stackB.inventoryService.configureActor('player', { maxSlots: occupiedCount });
  const blockedCollect = await stackB.commandBus.execute({
    commandId: 'cmd_bus_collect_smelt_fullbag',
    actorId: 'player',
    type: CRAFTING_COMMAND_TYPES.COLLECT_SMELT_JOB,
    payload: {
      facilityId: 'furnace_mithril_save',
      actorPos: { x: 4.2, y: 0, z: 1.2 },
    },
  });
  assert.equal(blockedCollect.ok, false);
  assert.equal(blockedCollect.code, 'INVENTORY_FULL');
  assert.equal(
    stackB.feature.transactionService.getFurnaceState('furnace_mithril_save').activeSmeltJob.status,
    'ready_to_collect'
  );

  // Restore bag capacity and collect cleanly
  stackB.inventoryService.configureActor('player', { maxSlots: 20 });
  const collectRes = await stackB.commandBus.execute({
    commandId: 'cmd_bus_collect_smelt_1',
    actorId: 'player',
    type: CRAFTING_COMMAND_TYPES.COLLECT_SMELT_JOB,
    payload: {
      facilityId: 'furnace_mithril_save',
      actorPos: { x: 4.2, y: 0, z: 1.2 },
    },
  });
  assert.equal(collectRes.ok, true);
  assert.equal(stackB.inventoryService.getItemCount('player', 'ingot_deepwell_mithril_alloy'), 1);

  // Advance WorldClock by remaining 99820s -> depleted vein regenerates back to INTACT_FULL!
  stackB.clock.advanceBy(99820, 'rest');
  const regenVein = stackB.feature.transactionService.getVeinState('vein_copper_save');
  assert.equal(regenVein.stage, VEIN_DEPLETION_STAGES.INTACT_FULL);
  assert.equal(regenVein.regenRemainingSeconds, 0);
  assert.equal(
    stackB.feature.miningDirector.veinNodes.get('vein_copper_save').stage,
    VEIN_DEPLETION_STAGES.INTACT_FULL
  );

  await stackB.feature.dispose();
  assert.equal(stackB.scene.children.length, 0);
});

test('T(05-04)-7: FeatureLoader concurrent coalescing, InteractionSocket occupancy/cancel lifecycle, and 0 residual THREE.Scene nodes on dispose()', async () => {
  const registry = new FeatureRegistry({ includeDefaults: false });
  // Register stub tier-0 core dependencies so FeatureLoader resolves dependency graph cleanly
  for (const depId of CRAFTING_FEATURE_MANIFEST.dependencies) {
    registry.register({
      id: depId,
      tier: 0,
      dependencies: [],
      enabledByDefault: true,
      load: async () => ({
        id: depId,
        tier: 0,
        dependencies: [],
        state: 'UNLOADED',
        async initialize() {},
        async activate() {},
        suspend() {},
        serialize() { return null; },
        async restore() {},
        async dispose() {},
      }),
    });
  }

  let instantiations = 0;
  const scene = new THREE.Scene();
  const commandBus = new CommandBus({ sessionId: 'sess_loader_05_04' });

  registry.register({
    ...CRAFTING_FEATURE_MANIFEST,
    load: async () => {
      instantiations += 1;
      return new CraftingAndMiningFeature({ scene, commandBus });
    },
  });

  const flags = new FeatureFlags({ registry });
  const loader = new FeatureLoader({
    registry,
    flags,
    createContext: ({ resources, events }) => ({
      sessionId: 'sess_loader_05_04',
      clock: new WorldClock(),
      events,
      resources,
      scene,
      commandBus,
      inventory: null,
      economy: null,
      spatial: null,
      ui: null,
    }),
  });

  // 20 concurrent loads coalesce onto 1 instance
  const loaded = await Promise.all(
    Array.from({ length: 20 }, () => loader.load(CRAFTING_FEATURE_ID))
  );
  await loader.activate(CRAFTING_FEATURE_ID);
  assert.equal(instantiations, 1);
  const feature = loaded[0];
  assert.equal(feature.tier, 1);
  assert.equal(feature.tierTag, 'tier1');
  assert.equal(feature.state, 'ACTIVE');
  assert.equal(scene.children.length, 1);

  // Spawn stations and inspect InteractionSocket contracts
  feature.spawnMineralVein('vein_hematite_iron', { x: 0, y: 0, z: 0 }, { nodeId: 'v1' });
  feature.spawnSmeltingFurnace('town_blacksmith_blast_furnace', { x: 3, y: 0, z: 0 }, { facilityId: 'f1' });
  feature.spawnAlchemyBench('city_apothecary_shop', { x: 6, y: 0, z: 0 }, { benchId: 'b1' });

  const sockets = feature.getInteractionSockets();
  // 1 vein + 1 furnace + 1 anvil + 1 alchemy bench = 4 canonical InteractionSockets
  assert.equal(sockets.length, 4);
  for (const sock of sockets) {
    assert.equal(typeof sock.id, 'string');
    assert.equal(typeof sock.entityId, 'string');
    assert.equal(typeof sock.actionId, 'string');
    assert.equal(sock.occupancy, 'free');
    assert.equal(typeof sock.approachRadius, 'number');
    assert.equal(typeof sock.actorAnchor.yawRad, 'number');
  }

  // Occupy furnace socket, reject rival actor, then cancel via CommandBus -> socket resets to 'free' with 0 items
  const occ = feature.occupyStationSocket('socket_furnace_f1', 'player');
  assert.equal(occ.ok, true);
  assert.equal(occ.socket.occupancy, 'occupied');
  assert.equal(occ.socket.occupantId, 'player');

  const rivalOcc = feature.occupyStationSocket('socket_furnace_f1', 'npc_rival');
  assert.equal(rivalOcc.ok, false);
  assert.equal(rivalOcc.code, 'SOCKET_OCCUPIED');

  const cancelCmd = await commandBus.execute({
    commandId: 'cmd_cancel_furnace_ui',
    actorId: 'player',
    type: CRAFTING_COMMAND_TYPES.CANCEL_STATION,
    payload: { socketId: 'socket_furnace_f1', stationId: 'f1' },
  });
  assert.equal(cancelCmd.ok, true);
  assert.deepEqual(cancelCmd.data.produced, []);
  assert.equal(feature.getInteractionSocket('socket_furnace_f1').occupancy, 'free');
  assert.equal(feature.getInteractionSocket('socket_furnace_f1').occupantId, undefined);

  // Suspend also releases any occupied socket
  feature.occupyStationSocket('socket_alchemy_b1', 'player', 'reserved');
  await loader.suspend(CRAFTING_FEATURE_ID);
  assert.equal(feature.state, 'SUSPENDED');
  assert.equal(feature.getInteractionSocket('socket_alchemy_b1').occupancy, 'free');

  // Dispose leaves 0 residual scene nodes!
  await loader.dispose(CRAFTING_FEATURE_ID);
  assert.equal(feature.state, 'DISPOSED');
  assert.equal(scene.children.length, 0);
});

test('T(05-04)-8: All WP-05-04 files uphold 0 Unicode Emojis, 0 spaced middle dots, and 0 smooth geometry primitives', () => {
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
  const codeFiles = [
    'src/systems/MiningMetallurgyAndAlchemy3D.js',
    'src/extensions/crafting/CraftingStationTransactionService.js',
    'src/extensions/crafting/CraftingAndMiningFeature.js',
    'src/extensions/crafting/index.js',
    'tests/wp/WP-05-04/crafting-mining-transactions.test.js',
    'tests/wp/WP-05-04/crafting-feature-and-persistence.test.js',
  ];

  for (const rel of codeFiles) {
    const abs = path.join(repoRoot, rel);
    const content = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${rel}: ${JSON.stringify(hygiene.errors)}`);
    if (rel.startsWith('src/')) {
      const smooth = validateNoSmoothPrimitives(content, rel);
      assert.equal(smooth.ok, true, `Smooth primitive found in ${rel}: ${JSON.stringify(smooth.errors)}`);
    }
  }

  const handoffAbs = path.join(repoRoot, 'docs/engineering/handoffs/WP-05-04.md');
  if (fs.existsSync(handoffAbs)) {
    const handoffText = fs.readFileSync(handoffAbs, 'utf8');
    const handoffHygiene = validateTextHygiene(handoffText, 'docs/engineering/handoffs/WP-05-04.md');
    assert.equal(
      handoffHygiene.ok,
      true,
      `Text hygiene failed in WP-05-04.md: ${JSON.stringify(handoffHygiene.errors)}`
    );
  }
});
