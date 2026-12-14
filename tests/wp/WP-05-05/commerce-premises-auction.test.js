/**
 * @file tests/wp/WP-05-05/commerce-premises-auction.test.js
 * WP-05-05 Verification Suite T(05-05):
 * - Zero missing-export build/registry warnings in LeasablePremisesAndShopkeeping3D.js & commerce extension
 * - Royal Auction atomic settlement (9999 GP - 520 GP = 9479 GP + item delivery + full-bag rollback)
 * - Interior furniture validatePlacement (room bounds + >=0.95m Portal doorway clearance + OBB overlap + live actor capsule)
 * - BuildingPhysicsRegistry dynamic furniture OBB colliders & InteractionSocketRegistry lifecycle (place / undo / demolish / save->load)
 * - Atomic Premises Lease, Door Lock Ownership, Real-Inventory Shelf Stocking, Customer Sales & WorldClock onDayRollover
 * - CommerceAndPremisesFeature GameFeature contract lifecycle & hygiene invariants
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { EconomyLedger, TransactionCoordinator } from '../../../src/domain/economy/index.js';
import { InventoryService } from '../../../src/domain/inventory/index.js';
import {
  BuildingCollisionLayer,
  BuildingPhysicsRegistry,
} from '../../../src/physics/BuildingPhysics.js';
import { InteractionSocketRegistry } from '../../../src/physics/InteractionSocket.js';
import { WorldClock } from '../../../src/time/index.js';
import { EventBus } from '../../../src/core/EventBus.js';
import {
  validateCommandResult,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import * as PremisesModule from '../../../src/systems/LeasablePremisesAndShopkeeping3D.js';
import {
  COMMERCE_FEATURE_DEPENDENCIES,
  COMMERCE_FEATURE_ID,
  COMMERCE_FEATURE_TIER,
  CommerceAndPremisesFeature,
  PremisesLeaseAndShopService,
  createCommerceAndPremisesFeature,
  createPremisesLeaseAndShopService,
  getPremisesShelfActorId,
} from '../../../src/extensions/commerce/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createCommerceTestRig(options = {}) {
  const eventBus = new EventBus();
  const clock = new WorldClock({
    totalGameSeconds: 8 * 3600,
    timeScale: 1,
  });
  const economyLedger = new EconomyLedger({
    sessionId: 'sess_wp_05_05',
    eventBus,
    clock: () => Math.floor(clock.getTotalGameSeconds()),
    initialBalancesGp: options.initialBalancesGp ?? { player: 2000 },
  });
  const inventoryService = new InventoryService({
    sessionId: 'sess_wp_05_05',
    eventBus,
    defaultMaxSlots: options.defaultMaxSlots ?? 32,
  });
  const transactionCoordinator = new TransactionCoordinator({
    economyLedger,
    inventoryService,
    eventBus,
    sessionId: 'sess_wp_05_05',
  });
  const buildingPhysics = new BuildingPhysicsRegistry();
  const interactionSockets = new InteractionSocketRegistry({
    sessionId: 'sess_wp_05_05',
    spatialWorld: buildingPhysics,
  });
  const service = createPremisesLeaseAndShopService({
    sessionId: 'sess_wp_05_05',
    economyLedger,
    inventoryService,
    transactionCoordinator,
    buildingPhysics,
    interactionSockets,
    eventBus,
    worldClock: options.bindClock === false ? null : clock,
  });

  return {
    eventBus,
    clock,
    economyLedger,
    inventoryService,
    transactionCoordinator,
    buildingPhysics,
    interactionSockets,
    service,
  };
}

test('T(05-05)-1: Static ESM export resolution, 0 missing-export warnings, preserved symbols & hygiene invariants', async () => {
  const targetFiles = [
    'src/systems/LeasablePremisesAndShopkeeping3D.js',
    'src/extensions/commerce/PremisesLeaseAndShopService.js',
    'src/extensions/commerce/CommerceAndPremisesFeature.js',
    'src/extensions/commerce/index.js',
  ];

  const importBlockRegex = /import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]/g;
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/u;
  const smoothGeoRegex = /\bnew\s+(?:THREE\.)?(?:Sphere|Cylinder|Cone|Capsule|Torus|Box)Geometry\b/;

  for (const relPath of targetFiles) {
    const absPath = path.join(REPO_ROOT, relPath);
    const src = fs.readFileSync(absPath, 'utf8');

    assert.equal(
      src.includes('BaseRegistry.'),
      false,
      `${relPath} must not contain broken BaseRegistry namespace property lookups`
    );
    assert.equal(emojiRegex.test(src), false, `${relPath} must contain 0 Unicode Emoji`);
    assert.equal(src.includes(' \u00b7 '), false, `${relPath} must contain 0 spaced middle-dots`);
    assert.equal(
      smoothGeoRegex.test(src),
      false,
      `${relPath} must contain 0 smooth Three.js geometry primitives`
    );

    let match;
    while ((match = importBlockRegex.exec(src)) !== null) {
      const rawSpecifiers = match[1];
      const specifierPath = match[2];
      if (!specifierPath.startsWith('.')) continue;

      const targetAbs = path.resolve(path.dirname(absPath), specifierPath);
      const importedModule = await import(pathToFileURL(targetAbs).href);
      const specs = rawSpecifiers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      for (const sp of specs) {
        const exportedName = sp.split(/\s+as\s+/)[0].trim();
        assert.equal(
          exportedName in importedModule,
          true,
          `${relPath} imports "${exportedName}" from "${specifierPath}", which must be a real exported symbol`
        );
      }
    }
  }

  // Verify 100% of baseline exported symbols & class names (keepNames)
  const requiredExports = [
    'LeasablePremisesArchetypeBase',
    'InteriorFurnishingArchetypeBase',
    'MerchandiseDisplayItemArchetypeBase',
    'PremisesStaffRoleArchetypeBase',
    'PremisesInteriorBuilder3D',
    'PremisesStaffAndCustomerDirector',
    'LeasablePremisesAndShopkeepingManager3D',
    'LEASABLE_PREMISES_CATALOG',
    'LEASABLE_PREMISES_LIST',
    'FURNISHING_CATALOG',
    'FURNISHING_LIST',
    'MERCHANDISE_DISPLAY_CATALOG',
    'PREMISES_STAFF_ROLES_CATALOG',
    'V19_SPECIALIST_STAFF_ROLES_CATALOG',
    'V19_SPECIALIZED_PREMISES_FIXTURES_CATALOG',
    'serializeLeasedPremisesState',
    'restoreLeasedPremisesState',
    'configureLeasedPremisesArchetypeMode',
    'renovatePremisesStructureWithMaterials3D',
    'applyRemoteCoopFurnishingMutation',
  ];
  for (const sym of requiredExports) {
    assert.ok(sym in PremisesModule, `Missing required export ${sym}`);
  }
  assert.equal(PremisesModule.LeasablePremisesArchetypeBase.name, 'LeasablePremisesArchetypeBase');
  assert.equal(PremisesModule.InteriorFurnishingArchetypeBase.name, 'InteriorFurnishingArchetypeBase');
  assert.equal(PremisesModule.MerchandiseDisplayItemArchetypeBase.name, 'MerchandiseDisplayItemArchetypeBase');
  assert.equal(PremisesModule.PremisesStaffRoleArchetypeBase.name, 'PremisesStaffRoleArchetypeBase');
  assert.equal(CommerceAndPremisesFeature.name, 'CommerceAndPremisesFeature');
  assert.equal(PremisesLeaseAndShopService.name, 'PremisesLeaseAndShopService');
});

test('T(05-05)-2: Royal Auction atomic settlement (9999 GP - 520 GP = 9479 GP + item delivery + full-inventory rollback)', () => {
  const rig = createCommerceTestRig({
    initialBalancesGp: {
      archduke_player: 9999,
      full_bag_bidder: 9999,
    },
  });

  // Register lot #1 and settle for 520 GP
  const lot1 = rig.service.registerAuctionLot({
    lotId: 'royal_lot_cinder_crown_dagger',
    titleZh: '烬冠皇家秘银短剑',
    startingBidGp: 300,
    reservePriceGp: 400,
    item: {
      id: 'item_cinder_crown_dagger',
      itemId: 'item_cinder_crown_dagger',
      nameZh: '烬冠皇家秘银短剑',
      category: 'weapon',
      rarity: 'legendary',
      quantity: 1,
    },
  });
  assert.equal(lot1.status, 'open');

  const bidRes = rig.service.placeAuctionBid({
    lotId: 'royal_lot_cinder_crown_dagger',
    bidderId: 'archduke_player',
    bidAmountGp: 520,
  });
  assert.equal(bidRes.ok, true);
  assert.equal(bidRes.highestBidGp, 520);

  const settleRes = rig.service.settleAuctionLot({
    commandId: 'cmd_royal_auction_520',
    lotId: 'royal_lot_cinder_crown_dagger',
    winnerId: 'archduke_player',
    finalPriceGp: 520,
  });

  assert.equal(settleRes.ok, true);
  assert.equal(validateCommandResult(settleRes).ok, true);
  assert.equal(validateTextHygiene(settleRes.events).ok, true);

  // Exact 9999 - 520 = 9479 GP (947900 cp), zero 80-GP fallback!
  assert.equal(settleRes.balanceAfterGp, 9479);
  assert.equal(settleRes.balanceAfterCp, 947900);
  assert.equal(rig.economyLedger.getBalanceGp('archduke_player'), 9479);
  assert.equal(rig.economyLedger.getBalanceCp('archduke_player'), 947900);

  // Winner inventory received the exact auction item & settlement record exists
  assert.equal(rig.inventoryService.hasItem('archduke_player', 'item_cinder_crown_dagger', 1), true);
  assert.equal(rig.service.getAuctionLot('royal_lot_cinder_crown_dagger').status, 'settled');
  assert.equal(rig.service.getAuctionSettlementHistory().length, 1);

  // Idempotent replay with same commandId must NOT double-debit 520 GP
  const replayRes = rig.service.settleAuctionLot({
    commandId: 'cmd_royal_auction_520',
    lotId: 'royal_lot_cinder_crown_dagger',
    winnerId: 'archduke_player',
    finalPriceGp: 520,
  });
  assert.equal(replayRes.ok, true);
  assert.equal(replayRes.idempotentReplay, true);
  assert.equal(rig.economyLedger.getBalanceGp('archduke_player'), 9479);
  assert.equal(rig.inventoryService.getItemCount('archduke_player', 'item_cinder_crown_dagger'), 1);

  // Failure path: winner inventory is completely full (maxSlots = 1, occupied) -> 100% atomic rollback!
  rig.inventoryService.configureActor('full_bag_bidder', { maxSlots: 1, maxWeightKg: 100 });
  rig.inventoryService.addItems('full_bag_bidder', [
    { id: 'filler_rock', itemId: 'filler_rock', nameZh: '负重碎石', quantity: 1, maxStack: 1 },
  ]);

  rig.service.registerAuctionLot({
    lotId: 'royal_lot_astral_tome',
    titleZh: '星界奥术法典',
    startingBidGp: 200,
    item: {
      id: 'item_astral_tome',
      itemId: 'item_astral_tome',
      nameZh: '星界奥术法典',
      quantity: 1,
      maxStack: 1,
    },
  });

  const failedSettle = rig.service.settleAuctionLot({
    commandId: 'cmd_royal_auction_full_bag',
    lotId: 'royal_lot_astral_tome',
    winnerId: 'full_bag_bidder',
    finalPriceGp: 520,
  });
  assert.equal(failedSettle.ok, false);
  assert.equal(failedSettle.code, 'INVENTORY_FULL');

  // Balance remains untouched at 9999 GP and lot stays open/unlocked!
  assert.equal(rig.economyLedger.getBalanceGp('full_bag_bidder'), 9999);
  assert.equal(rig.economyLedger.getBalanceCp('full_bag_bidder'), 999900);
  assert.equal(rig.inventoryService.hasItem('full_bag_bidder', 'item_astral_tome', 1), false);
  assert.equal(rig.service.getAuctionLot('royal_lot_astral_tome').status, 'open');

  rig.service.dispose();
});

test('T(05-05)-3: validatePlacement enforces room bounds, >=0.95m Portal doorway clearance, furniture OBB overlap & live actor capsule occupancy, and syncs BuildingPhysics + InteractionSockets on place/undo', () => {
  const rig = createCommerceTestRig({
    initialBalancesGp: { player: 1500 },
    bindClock: false,
  });

  const prem = PremisesModule.LEASABLE_PREMISES_LIST[0];
  const portalId = rig.service.premisesManager.getPremisesPortalId(prem.id);

  // Unleased premises starts with locked portal and forbids furnishing
  assert.equal(rig.buildingPhysics.getPortal(portalId).doorState, 'locked');
  const unleasedFurnish = rig.service.placeFurnishing({
    actorId: 'player',
    premisesId: prem.id,
    archetypeId: 'oak_cashier_abacus_counter',
    gridX: 2.0,
    gridZ: 2.0,
  });
  assert.equal(unleasedFurnish.ok, false);
  assert.equal(unleasedFurnish.code, 'PREMISES_NOT_LEASED');

  // Sign lease -> unlocks portal and interior builder
  const leaseRes = rig.service.signLease({
    actorId: 'player',
    premisesId: prem.id,
    requireOnSite: false,
  });
  assert.equal(leaseRes.ok, true);
  assert.equal(rig.buildingPhysics.getPortal(portalId).doorState, 'open');

  const builder = rig.service.premisesManager.interiorBuilders.get(prem.id);
  assert.ok(builder);

  // 1) Reject out-of-bounds placement
  const outOfBounds = rig.service.placeFurnishing({
    actorId: 'player',
    premisesId: prem.id,
    archetypeId: 'oak_cashier_abacus_counter',
    gridX: builder.widthM - 0.5,
    gridZ: 2.0,
  });
  assert.equal(outOfBounds.ok, false);
  assert.equal(outOfBounds.code, 'OUT_OF_INTERIOR_ROOM_BOUNDS');

  // 2) Reject blocking doorway portal within < 0.95m radial clearance (even slightly outside 1.0m center box)
  const nearDoorX = snapHalf(prem.doorLocalPos.x + 0.5);
  const nearDoorZ = snapHalf(builder.depthM - 1.0);
  const blocksPortal = rig.service.placeFurnishing({
    actorId: 'player',
    premisesId: prem.id,
    archetypeId: 'three_tier_pine_goods_shelf',
    gridX: nearDoorX,
    gridZ: nearDoorZ,
  });
  assert.equal(blocksPortal.ok, false);
  assert.equal(blocksPortal.code, 'PORTAL_CLEARANCE_VIOLATION');

  // 3) Reject spawning solid furniture directly overlapping a live indoor actor capsule
  const balanceBeforeActorBlock = rig.economyLedger.getBalanceGp('player');
  const overlapsActor = rig.service.placeFurnishing({
    actorId: 'player',
    premisesId: prem.id,
    archetypeId: 'square_oak_tavern_dining_table',
    gridX: 2.0,
    gridZ: 2.0,
    occupiedActors: [
      { actorId: 'customer_standing_inside', x: 2.6, y: 0, z: 2.6, space: 'local', radius: 0.30, height: 1.75 },
    ],
  });
  assert.equal(overlapsActor.ok, false);
  assert.equal(overlapsActor.code, 'ACTOR_CAPSULE_OCCUPIED');
  assert.equal(rig.economyLedger.getBalanceGp('player'), balanceBeforeActorBlock);

  // 4) Valid placement registers dynamic BuildingPhysics OBB collider AND InteractionSocket
  const balanceBeforeValid = rig.economyLedger.getBalanceGp('player');
  const counterPlaced = rig.service.placeFurnishing({
    actorId: 'player',
    premisesId: prem.id,
    archetypeId: 'oak_cashier_abacus_counter',
    gridX: 2.0,
    gridZ: 2.0,
  });
  assert.equal(counterPlaced.ok, true);
  assert.ok(counterPlaced.colliderId);
  assert.ok(counterPlaced.socketIds.length >= 1);

  // Verify sphere sweep in BuildingPhysics hits the newly placed counter OBB!
  const worldCounterCenter = {
    x: builder.worldOrigin.x + 3.0,
    y: builder.worldOrigin.y + 0.55,
    z: builder.worldOrigin.z + 2.5,
  };
  const sweepHit = rig.buildingPhysics.sweepSphere(
    { x: worldCounterCenter.x, y: worldCounterCenter.y, z: worldCounterCenter.z - 1.5 },
    0.30,
    { x: 0, y: 0, z: 1.5 },
    BuildingCollisionLayer.FURNITURE
  );
  assert.ok(sweepHit, 'Expected BuildingPhysics sphere sweep to collide with placed counter OBB');
  assert.equal(sweepHit.colliderId, counterPlaced.colliderId);

  // Verify InteractionSocketRegistry holds the counter socket
  const registeredSockets = builder.getRegisteredSocketsForPlacement(counterPlaced.placementId);
  assert.equal(registeredSockets.length, 1);
  assert.equal(registeredSockets[0].actionId, 'tend_shop_abacus');

  // 5) Reject overlapping second furnishing on same cells (0.00 m^2 overlap invariant)
  const overlapSecond = rig.service.placeFurnishing({
    actorId: 'player',
    premisesId: prem.id,
    archetypeId: 'carved_highback_oak_chair',
    gridX: 2.5,
    gridZ: 2.0,
  });
  assert.equal(overlapSecond.ok, false);
  assert.equal(overlapSecond.code, 'FURNISHING_FOOTPRINT_COLLISION');
  assert.equal(builder.computeTotalPairwiseOverlapM2(), 0);

  // 6) Undo last placement removes 3D mesh, BuildingPhysics collider, and InteractionSocket in lockstep and refunds 100% cost
  const undoRes = rig.service.undoLastFurnishing({
    actorId: 'player',
    premisesId: prem.id,
  });
  assert.equal(undoRes.ok, true);
  assert.equal(rig.economyLedger.getBalanceGp('player'), balanceBeforeValid);
  assert.equal(builder.placements.size, 0);
  assert.equal(builder.getRegisteredSocketsForPlacement(counterPlaced.placementId).length, 0);

  const sweepAfterUndo = rig.buildingPhysics.sweepSphere(
    { x: worldCounterCenter.x, y: worldCounterCenter.y, z: worldCounterCenter.z - 1.5 },
    0.30,
    { x: 0, y: 0, z: 1.5 },
    BuildingCollisionLayer.FURNITURE
  );
  assert.equal(sweepAfterUndo, null, 'Furniture OBB collider must be removed immediately upon undo');

  rig.service.dispose();
});

function snapHalf(n) {
  return Math.round(Number(n) / 0.5) * 0.5;
}

test('T(05-05)-4: Atomic Lease Rollback Redline, Door Lock Ownership, Real-Inventory Shelf Sales & WorldClock onDayRollover Rent/Closing Statement', () => {
  const rig = createCommerceTestRig({
    initialBalancesGp: {
      merchant_hero: 500,
      poor_drifter: 15,
    },
    bindClock: true,
  });

  const prem = PremisesModule.LEASABLE_PREMISES_CATALOG.riverside_hearth_tavern || PremisesModule.LEASABLE_PREMISES_LIST[0];
  const portalId = rig.service.premisesManager.getPremisesPortalId(prem.id);

  // 1) Insufficient funds lease attempt -> 0 cp deducted, portal remains locked
  const poorRes = rig.service.signLease({
    actorId: 'poor_drifter',
    premisesId: prem.id,
    requireOnSite: false,
  });
  assert.equal(poorRes.ok, false);
  assert.equal(poorRes.code, 'INSUFFICIENT_FUNDS');
  assert.equal(rig.economyLedger.getBalanceGp('poor_drifter'), 15);
  assert.equal(rig.buildingPhysics.getPortal(portalId).doorState, 'locked');

  // 2) Blueprint Redline: Post-debit failure MUST rollback EconomyLedger debit (zero money lost!)
  const crashedLease = rig.service.signLease(
    {
      actorId: 'merchant_hero',
      premisesId: prem.id,
      requireOnSite: false,
    },
    { _simulatePostDebitFailure: true }
  );
  assert.equal(crashedLease.ok, false);
  assert.equal(crashedLease.code, 'TRANSACTION_ROLLED_BACK');
  assert.equal(rig.economyLedger.getBalanceGp('merchant_hero'), 500);
  assert.equal(rig.buildingPhysics.getPortal(portalId).doorState, 'locked');
  assert.equal(rig.service.premisesManager.leaseContracts.has(prem.id), false);

  // 3) Valid lease signing + door lock authorization check
  const expectedUpfrontGp = prem.securityDepositGp + prem.weeklyRentGp;
  const validLease = rig.service.signLease({
    actorId: 'merchant_hero',
    premisesId: prem.id,
    requireOnSite: false,
  });
  assert.equal(validLease.ok, true);
  assert.equal(rig.economyLedger.getBalanceGp('merchant_hero'), 500 - expectedUpfrontGp);
  assert.equal(rig.buildingPhysics.getPortal(portalId).doorState, 'open');

  // Stranger cannot lock owner's door; owner can lock & reopen it
  const strangerLock = rig.service.setPremisesDoorLockState({
    actorId: 'intruder_npc',
    premisesId: prem.id,
    doorState: 'locked',
  });
  assert.equal(strangerLock.ok, false);
  assert.equal(strangerLock.code, 'UNAUTHORIZED_DOOR_LOCK');

  const ownerLock = rig.service.setPremisesDoorLockState({
    actorId: 'merchant_hero',
    premisesId: prem.id,
    doorState: 'closed',
  });
  assert.equal(ownerLock.ok, true);
  assert.equal(rig.buildingPhysics.getPortal(portalId).doorState, 'closed');
  rig.service.setPremisesDoorLockState({
    actorId: 'merchant_hero',
    premisesId: prem.id,
    doorState: 'open',
  });

  // 4) Place a display shelf and verify real-inventory-only shelf stocking
  const shelfPlaced = rig.service.placeFurnishing({
    actorId: 'merchant_hero',
    premisesId: prem.id,
    archetypeId: 'three_tier_pine_goods_shelf',
    gridX: 1.5,
    gridZ: 1.5,
  });
  assert.equal(shelfPlaced.ok, true);

  // Cannot fabricate unowned items onto shelf
  const fakeStock = rig.service.stockShelfFromInventory({
    actorId: 'merchant_hero',
    premisesId: prem.id,
    placementId: shelfPlaced.placementId,
    itemId: 'phantom_elixir',
    quantity: 3,
    unitPriceGp: 25,
  });
  assert.equal(fakeStock.ok, false);
  assert.equal(fakeStock.code, 'INSUFFICIENT_ITEMS');

  // Grant real items to player inventory and stock 6 units at 30 GP each
  rig.inventoryService.addItems('merchant_hero', [
    {
      id: 'item_healing_draught',
      itemId: 'item_healing_draught',
      nameZh: '晨露疗伤药剂',
      category: 'consumable',
      quantity: 8,
    },
  ]);

  const realStock = rig.service.stockShelfFromInventory({
    actorId: 'merchant_hero',
    premisesId: prem.id,
    placementId: shelfPlaced.placementId,
    itemId: 'item_healing_draught',
    quantity: 6,
    unitPriceGp: 30,
  });
  assert.equal(realStock.ok, true);
  assert.equal(rig.inventoryService.getItemCount('merchant_hero', 'item_healing_draught'), 2);
  const shelfActorId = getPremisesShelfActorId(prem.id);
  assert.equal(rig.inventoryService.getItemCount(shelfActorId, 'item_healing_draught'), 6);

  // 5) Advance WorldClock across midnight (onDayRollover) -> customer purchases deduct real shelf stock,
  //    strongbox accumulates exact sales revenue, and immutable DailyClosingStatement is recorded!
  const balanceBeforeRollover = rig.economyLedger.getBalanceGp('merchant_hero');
  rig.clock.advanceBy(24 * 3600, 'rest');

  const statements = rig.service.getClosingStatements(prem.id);
  assert.equal(statements.length, 1);
  const stmtDay2 = statements[0];
  const remainingOnShelf = rig.inventoryService.getItemCount(shelfActorId, 'item_healing_draught');
  const totalSoldToday = 6 - remainingOnShelf;
  assert.ok(totalSoldToday >= 1, 'Expected at least 1 stocked item sold across day rollover');

  // Withdraw strongbox proceeds into EconomyLedger and verify exact conservation of value!
  const collectRes = rig.service.collectStrongboxProceeds({
    actorId: 'merchant_hero',
    premisesId: prem.id,
  });
  assert.equal(collectRes.ok, true);
  assert.equal(collectRes.withdrawnGp, totalSoldToday * 30);
  assert.equal(
    rig.economyLedger.getBalanceGp('merchant_hero'),
    balanceBeforeRollover + totalSoldToday * 30 - stmtDay2.rentRenewedGp
  );

  // Advance 6 more full days (total 7 days elapsed) to verify automatic weekly rent renewal via WorldClock
  for (let d = 0; d < 6; d++) {
    rig.clock.advanceBy(24 * 3600, 'rest');
  }
  const allStmts = rig.service.getClosingStatements(prem.id);
  assert.equal(allStmts.length, 7);
  const seventhDayStmt = allStmts[6];
  assert.equal(seventhDayStmt.rentRenewedGp, prem.weeklyRentGp);
  assert.equal(seventhDayStmt.remainingPaidDays, 7);

  rig.service.dispose();
});

test('T(05-05)-5: CommerceAndPremisesFeature GameFeature lifecycle & Save -> Load round-trip consistency across Economy, Inventory, Colliders & Sockets', async () => {
  const eventBusA = new EventBus();
  const clockA = new WorldClock({ totalGameSeconds: 9 * 3600 });
  const ledgerA = new EconomyLedger({
    sessionId: 'sess_save_a',
    eventBus: eventBusA,
    initialBalancesGp: { player: 1200 },
  });
  const inventoryA = new InventoryService({ sessionId: 'sess_save_a', eventBus: eventBusA });
  const physicsA = new BuildingPhysicsRegistry();
  const socketsA = new InteractionSocketRegistry({ sessionId: 'sess_save_a', spatialWorld: physicsA });

  const featureA = createCommerceAndPremisesFeature({
    buildingPhysics: physicsA,
    interactionSockets: socketsA,
  });

  assert.equal(featureA.id, COMMERCE_FEATURE_ID);
  assert.equal(featureA.tier, COMMERCE_FEATURE_TIER);
  assert.deepEqual(featureA.dependencies, COMMERCE_FEATURE_DEPENDENCIES);
  assert.equal(featureA.state, 'UNLOADED');

  const ctxA = {
    sessionId: 'sess_save_a',
    clock: clockA,
    inventory: inventoryA,
    economy: ledgerA,
    spatial: physicsA,
    events: eventBusA,
    ui: null,
    resources: null,
  };

  // Concurrent initialize() calls coalesce cleanly
  await Promise.all([featureA.initialize(ctxA), featureA.initialize(ctxA)]);
  assert.equal(featureA.state, 'READY');

  await featureA.activate();
  assert.equal(featureA.state, 'ACTIVE');

  // Lease premises, place bed + shelf, stock items, register an open auction lot
  const prem = PremisesModule.LEASABLE_PREMISES_LIST[1];
  const svcA = featureA.service;
  assert.equal(svcA.signLease({ actorId: 'player', premisesId: prem.id, requireOnSite: false }).ok, true);

  const bedPlaced = svcA.placeFurnishing({
    actorId: 'player',
    premisesId: prem.id,
    archetypeId: 'four_poster_velvet_canopy_bed',
    gridX: 1.0,
    gridZ: 1.0,
  });
  assert.equal(bedPlaced.ok, true);

  const rackPlaced = svcA.placeFurnishing({
    actorId: 'player',
    premisesId: prem.id,
    archetypeId: 'three_tier_pine_goods_shelf',
    gridX: 4.5,
    gridZ: 1.5,
  });
  assert.equal(rackPlaced.ok, true);

  inventoryA.addItems('player', [
    { id: 'fine_silk_bolt', itemId: 'fine_silk_bolt', nameZh: '云锦绸缎匹', quantity: 5 },
  ]);
  assert.equal(
    svcA.stockShelfFromInventory({
      actorId: 'player',
      premisesId: prem.id,
      placementId: rackPlaced.placementId,
      itemId: 'fine_silk_bolt',
      quantity: 3,
      unitPriceGp: 45,
    }).ok,
    true
  );

  svcA.registerAuctionLot({
    lotId: 'saved_open_lot_01',
    titleZh: '秘银星盘',
    startingBidGp: 150,
    item: { id: 'mithral_astrolabe', itemId: 'mithral_astrolabe', nameZh: '秘银星盘', quantity: 1 },
  });

  // Suspend unsubscribes clock cleanly (advancing clock while suspended does NOT trigger day rollover)
  featureA.suspend();
  assert.equal(featureA.state, 'SUSPENDED');
  clockA.advanceBy(24 * 3600, 'rest');
  assert.equal(svcA.getClosingStatements(prem.id).length, 0);

  // Serialize full state
  const featureSnapshot = JSON.parse(JSON.stringify(featureA.serialize()));
  const ledgerSnapshot = JSON.parse(JSON.stringify(ledgerA.serialize()));
  const inventorySnapshot = JSON.parse(JSON.stringify(inventoryA.serialize()));

  await featureA.dispose();
  assert.equal(featureA.state, 'DISPOSED');

  // Hydrate into brand-new runtime B and verify 1-to-1 consistency across all domains + physics colliders + sockets!
  const clockB = new WorldClock({ totalGameSeconds: 9 * 3600 });
  const ledgerB = new EconomyLedger({ sessionId: 'sess_save_b' });
  ledgerB.restore(ledgerSnapshot);
  const inventoryB = new InventoryService({ sessionId: 'sess_save_b' });
  inventoryB.restore(inventorySnapshot);
  const physicsB = new BuildingPhysicsRegistry();
  const socketsB = new InteractionSocketRegistry({ sessionId: 'sess_save_b', spatialWorld: physicsB });

  const featureB = new CommerceAndPremisesFeature({
    buildingPhysics: physicsB,
    interactionSockets: socketsB,
  });
  // Restore before initialize() to verify deferred restore queuing works too!
  await featureB.restore(featureSnapshot);
  await featureB.initialize({
    sessionId: 'sess_save_b',
    clock: clockB,
    inventory: inventoryB,
    economy: ledgerB,
    spatial: physicsB,
    events: new EventBus(),
    ui: null,
    resources: null,
  });
  await featureB.activate();

  const svcB = featureB.service;
  const builderB = svcB.premisesManager.interiorBuilders.get(prem.id);
  assert.ok(builderB);
  assert.equal(builderB.placements.size, 2);
  assert.equal(builderB.getRegisteredColliderIds().length, 2);

  // Bed socket and furniture OBB collider reconstructed identically in physicsB & socketsB
  const restoredBedSockets = builderB.getRegisteredSocketsForPlacement(bedPlaced.placementId);
  assert.equal(restoredBedSockets.length, 1);
  assert.equal(restoredBedSockets[0].actionId, 'sleep_in_bed');

  const portalIdB = svcB.premisesManager.getPremisesPortalId(prem.id);
  assert.equal(physicsB.getPortal(portalIdB).doorState, 'open');

  const bedWorldCenter = {
    x: builderB.worldOrigin.x + 2.0,
    y: builderB.worldOrigin.y + 0.5,
    z: builderB.worldOrigin.z + 2.0,
  };
  const sweepHitB = physicsB.sweepSphere(
    { x: bedWorldCenter.x, y: bedWorldCenter.y, z: bedWorldCenter.z - 2.0 },
    0.30,
    { x: 0, y: 0, z: 2.0 },
    BuildingCollisionLayer.FURNITURE
  );
  assert.ok(sweepHitB, 'Restored bed OBB collider must block sphere sweep in BuildingPhysicsRegistry');

  // Economy, inventory, shelf stock, and open auction lot match 1-to-1
  assert.equal(ledgerB.getBalanceCp('player'), ledgerA.getBalanceCp('player'));
  assert.equal(inventoryB.getItemCount('player', 'fine_silk_bolt'), 2);
  assert.equal(inventoryB.getItemCount(getPremisesShelfActorId(prem.id), 'fine_silk_bolt'), 3);
  assert.equal(svcB.getAuctionLot('saved_open_lot_01').status, 'open');

  await featureB.dispose();
});
