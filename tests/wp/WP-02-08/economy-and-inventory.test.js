/**
 * @file tests/wp/WP-02-08/economy-and-inventory.test.js
 * Comprehensive automated unit and integration tests for WP-02-08:
 * Single-writer EconomyLedger, InventoryService, EquipmentService,
 * ProductionService, and cross-domain TransactionCoordinator.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  FASHION_SLOTS,
  validateCommandResult,
  validateDomainEvent,
  validateTextHygiene,
  validateUnits,
} from '../../../src/contracts/validators.js';
import { CommandBus } from '../../../src/core/CommandBus.js';
import { EventBus } from '../../../src/core/EventBus.js';
import {
  CP_PER_GP,
  CURRENCY_UNIT,
  ECONOMY_COMMAND_TYPES,
  EconomyLedger,
  PRODUCTION_ERROR_CODES,
  ProductionService,
  TransactionCoordinator,
  cpToGp,
  extractLegacyGoldGp,
  gpToCp,
} from '../../../src/domain/economy/index.js';
import {
  ALL_EQUIPMENT_SLOTS,
  COMBAT_EQUIPMENT_SLOTS,
  EquipmentService,
  InventoryService,
} from '../../../src/domain/inventory/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

describe('WP-02-08 | EconomyLedger single-writer currency accounting & idempotency', () => {
  it('stores exact integer cp (1 gp = 100 cp) with zero IEEE-754 floating-point drift', () => {
    const eventBus = new EventBus({ sessionId: 'sess_econ_1', strictValidation: true });
    const emitted = [];
    eventBus.subscribeAll((ev) => emitted.push(ev), 'test');

    const ledger = new EconomyLedger({
      sessionId: 'sess_econ_1',
      eventBus,
      initialBalancesGp: { player_1: 0 },
    });

    assert.equal(ledger.getBalanceCp('player_1'), 0);
    assert.equal(ledger.getBalanceGp('player_1'), 0);

    // Classic float hazard: 0.1 + 0.2 in float is 0.30000000000000004, in cp it is exact 30 cp (0.3 gp)
    const r1 = ledger.credit({
      commandId: 'cmd_float_1',
      actorId: 'player_1',
      amountGp: 0.1,
      kind: 'loot_pickup',
      reason: 'Copper pouch A',
    });
    const r2 = ledger.credit({
      commandId: 'cmd_float_2',
      actorId: 'player_1',
      amountGp: 0.2,
      kind: 'loot_pickup',
      reason: 'Copper pouch B',
    });

    assert.equal(r1.ok, true);
    assert.equal(r2.ok, true);
    assert.equal(ledger.getBalanceCp('player_1'), 30);
    assert.equal(ledger.getBalanceGp('player_1'), 0.3);
    assert.equal(r2.balanceAfterCp, 30);
    assert.equal(r2.balanceAfterGp, 0.3);
    assert.equal(r2.currencyUnit, CURRENCY_UNIT);
    assert.equal(CP_PER_GP, 100);
    assert.equal(gpToCp(12.34), 1234);
    assert.equal(cpToGp(1234), 12.34);

    assert.equal(emitted.length, 2);
    for (const ev of emitted) {
      assert.equal(ev.category, 'economy');
      assert.deepEqual(validateDomainEvent(ev), { ok: true, errors: [] });
    }
    assert.deepEqual(validateCommandResult(r1), { ok: true, errors: [] });
    assert.deepEqual(validateCommandResult(r2), { ok: true, errors: [] });
  });

  it('guarantees 100% commandId idempotency across 100 duplicate submissions', () => {
    const eventBus = new EventBus({ sessionId: 'sess_idem', strictValidation: true });
    let eventCount = 0;
    eventBus.subscribeAll(() => {
      eventCount += 1;
    }, 'test');

    const ledger = new EconomyLedger({
      sessionId: 'sess_idem',
      eventBus,
      initialBalancesGp: { hero: 1000 },
    });

    const first = ledger.debit({
      commandId: 'cmd_idem_100',
      actorId: 'hero',
      amountGp: 125.5,
      expectedRevision: 0,
      kind: 'trade_buy',
      reason: 'Buy enchanted rope',
    });

    assert.equal(first.ok, true);
    assert.equal(first.idempotentReplay, false);
    assert.equal(first.deltaGp, -125.5);
    assert.equal(first.deltaCp, -12550);
    assert.equal(first.balanceAfterGp, 874.5);
    assert.equal(first.balanceAfterCp, 87450);
    assert.equal(first.committedRevision, 1);

    for (let i = 2; i <= 100; i += 1) {
      const replay = ledger.debit({
        commandId: 'cmd_idem_100',
        actorId: 'hero',
        amountGp: 125.5,
        expectedRevision: 0,
        kind: 'trade_buy',
        reason: 'Buy enchanted rope',
      });
      assert.equal(replay.ok, true);
      assert.equal(replay.idempotentReplay, true);
      assert.equal(replay.transactionId, first.transactionId);
      assert.equal(replay.balanceAfterGp, 874.5);
      assert.equal(replay.balanceAfterCp, 87450);
      assert.equal(replay.committedRevision, 1);
      assert.deepEqual(validateCommandResult(replay), { ok: true, errors: [] });
    }

    assert.equal(ledger.getBalanceGp('hero'), 874.5);
    assert.equal(ledger.getBalanceCp('hero'), 87450);
    assert.equal(ledger.getRevision(), 1);
    assert.equal(ledger.getEntries().length, 1);
    assert.equal(ledger.getEntries('hero').length, 1);
    assert.equal(eventCount, 1);
  });

  it('rejects insufficient funds, negative/NaN/sub-copper amounts, and revision conflicts with zero mutation', () => {
    const eventBus = new EventBus({ sessionId: 'sess_reject', strictValidation: true });
    let eventsEmitted = 0;
    eventBus.subscribeAll(() => {
      eventsEmitted += 1;
    }, 'test');

    const ledger = new EconomyLedger({
      sessionId: 'sess_reject',
      eventBus,
      initialBalancesGp: { hero: 50 },
    });

    const overDebit = ledger.debit({
      commandId: 'cmd_over',
      actorId: 'hero',
      amountGp: 50.01,
    });
    assert.equal(overDebit.ok, false);
    assert.equal(overDebit.code, 'INSUFFICIENT_FUNDS');
    assert.deepEqual(overDebit.events, []);
    assert.deepEqual(validateCommandResult(overDebit), { ok: true, errors: [] });

    const negAmount = ledger.debit({
      commandId: 'cmd_neg',
      actorId: 'hero',
      amountGp: -10,
    });
    assert.equal(negAmount.ok, false);
    assert.equal(negAmount.code, 'INVALID_AMOUNT');
    assert.deepEqual(negAmount.events, []);

    const nanAmount = ledger.transact({
      commandId: 'cmd_nan',
      actorId: 'hero',
      deltaGp: Number.NaN,
    });
    assert.equal(nanAmount.ok, false);
    assert.equal(nanAmount.code, 'INVALID_AMOUNT');

    const subCopper = ledger.credit({
      commandId: 'cmd_subcp',
      actorId: 'hero',
      amountGp: 1.004,
    });
    assert.equal(subCopper.ok, false);
    assert.equal(subCopper.code, 'INVALID_AMOUNT');

    const revConflict = ledger.credit({
      commandId: 'cmd_rev',
      actorId: 'hero',
      amountGp: 10,
      expectedRevision: 99,
    });
    assert.equal(revConflict.ok, false);
    assert.equal(revConflict.code, 'REVISION_CONFLICT');
    assert.deepEqual(revConflict.events, []);
    assert.deepEqual(validateCommandResult(revConflict), { ok: true, errors: [] });

    assert.equal(ledger.getBalanceGp('hero'), 50);
    assert.equal(ledger.getRevision(), 0);
    assert.equal(ledger.getEntries().length, 0);
    assert.equal(eventsEmitted, 0);
  });

  it('losslessly serializes and restores ledger state including legitimate 0 GP accounts', () => {
    const ledger = new EconomyLedger({
      sessionId: 'sess_save',
      initialBalancesGp: { pauper: 0, knight: 240.75 },
    });

    ledger.debit({
      commandId: 'cmd_knight_spend',
      actorId: 'knight',
      amountGp: 240.75,
      kind: 'lease_rent',
      reason: 'Paid full guildhall rent down to 0 GP',
    });
    assert.equal(ledger.getBalanceGp('knight'), 0);
    assert.equal(ledger.getBalanceGp('pauper'), 0);

    const snap = ledger.serialize();
    assert.deepEqual(validateUnits(snap.units), { ok: true, errors: [] });
    assert.deepEqual(validateTextHygiene(snap), { ok: true, errors: [] });

    // Ensure no parallel currency aliases exist in serialized snapshot
    const snapJson = JSON.stringify(snap);
    assert.equal(snapJson.includes('"gold":'), false);
    assert.equal(snapJson.includes('"balance":'), false);
    assert.equal(snapJson.includes('"money":'), false);

    const restored = new EconomyLedger({
      sessionId: 'other',
      initialBalancesGp: { knight: 999, pauper: 999 },
    });
    restored.restore(JSON.parse(snapJson));

    assert.equal(restored.hasAccount('knight'), true);
    assert.equal(restored.hasAccount('pauper'), true);
    assert.equal(restored.getBalanceGp('knight'), 0);
    assert.equal(restored.getBalanceCp('knight'), 0);
    assert.equal(restored.getBalanceGp('pauper'), 0);
    assert.equal(restored.getRevision(), 1);
    assert.equal(restored.getEntries().length, 1);

    // Idempotency receipt also survives restore
    const replay = restored.debit({
      commandId: 'cmd_knight_spend',
      actorId: 'knight',
      amountGp: 240.75,
    });
    assert.equal(replay.ok, true);
    assert.equal(replay.idempotentReplay, true);
    assert.equal(restored.getBalanceGp('knight'), 0);

    // Explicit legacy boundary helper converts legacy records safely
    assert.equal(extractLegacyGoldGp({ goldGp: 0 }), 0);
    assert.equal(extractLegacyGoldGp({ ['gold']: 45 }), 45);
  });
});

describe('WP-02-08 | InventoryService & EquipmentService atomic container guarantees', () => {
  it('merges stackable items, isolates unique instanceId/durability/dyed items, and rolls back full batches', () => {
    const inv = new InventoryService({
      defaultMaxSlots: 3,
      defaultMaxStackSize: 10,
      defaultMaxWeightKg: 25,
      itemCatalog: {
        iron_ore: { weightKg: 2, maxStack: 10 },
        silk_tunic: { weightKg: 1, stackable: false },
      },
    });

    inv.ensureActor('player_1', []);

    // Stack merging across two addItems calls
    assert.equal(inv.addItems('player_1', [{ id: 'iron_ore', quantity: 6 }]).ok, true);
    assert.equal(inv.addItems('player_1', [{ id: 'iron_ore', quantity: 4 }]).ok, true);
    assert.equal(inv.getInventory('player_1').length, 1);
    assert.equal(inv.getItemCount('player_1', 'iron_ore'), 10);

    // Dyed item with custom durability occupies a unique slot
    const addDyed = inv.addItems('player_1', [
      {
        id: 'silk_tunic',
        instanceId: 'tunic_crimson_01',
        quantity: 1,
        durability: 88,
        metadata: { dye: 'cinder_crimson', tintPrimary: '#8b1e1e' },
      },
    ]);
    assert.equal(addDyed.ok, true);
    assert.equal(inv.getInventory('player_1').length, 2);

    // Batch add where item 1 fits in slot 3, but item 2 overflows slot 4 -> ENTIRE batch rolls back!
    const beforeSnap = inv.getInventory('player_1');
    const beforeRev = inv.getRevision();
    const overflowAdd = inv.addItems('player_1', [
      { id: 'healing_herb', quantity: 3 },
      { id: 'mana_crystal', quantity: 1 },
    ]);
    assert.equal(overflowAdd.ok, false);
    assert.equal(overflowAdd.code, 'INVENTORY_FULL');
    assert.deepEqual(inv.getInventory('player_1'), beforeSnap);
    assert.equal(inv.getRevision(), beforeRev);

    // Weight overflow check (currently 10*2 + 1*1 = 21 kg, max 25 kg -> adding 3 ores = +6 kg = 27 kg > 25 kg)
    const weightOverflow = inv.addItems('player_1', [{ id: 'iron_ore', quantity: 3 }]);
    assert.equal(weightOverflow.ok, false);
    assert.equal(weightOverflow.code, 'INVENTORY_FULL');
    assert.equal(inv.getItemCount('player_1', 'iron_ore'), 10);
  });

  it('executes bilateral atomic transfer() without item loss and preserves empty [] bags across serialize/restore', () => {
    const inv = new InventoryService({ defaultMaxSlots: 2 });
    inv.ensureActor('seller', [
      {
        id: 'relic_blade',
        instanceId: 'blade_unique_7',
        quantity: 1,
        durability: 73,
        metadata: { dye: 'obsidian_gold' },
      },
      { id: 'ration_pack', quantity: 5 },
    ]);
    inv.ensureActor('buyer_full', [
      { id: 'stone', quantity: 1 },
      { id: 'wood', quantity: 1 },
    ]);
    inv.ensureActor('empty_hero', []);

    // Destination bag full -> seller MUST NOT lose relic_blade!
    const failedXfer = inv.transfer({
      commandId: 'cmd_xfer_fail',
      fromActorId: 'seller',
      toActorId: 'buyer_full',
      items: [{ instanceId: 'blade_unique_7', quantity: 1 }],
    });
    assert.equal(failedXfer.ok, false);
    assert.equal(failedXfer.code, 'INVENTORY_FULL');
    assert.equal(inv.hasItem('seller', { instanceId: 'blade_unique_7' }, 1), true);
    assert.equal(inv.hasItem('buyer_full', 'relic_blade', 1), false);

    // Valid transfer into empty_hero preserves exact instanceId, durability, and dye metadata
    const okXfer = inv.transfer({
      commandId: 'cmd_xfer_ok',
      fromActorId: 'seller',
      toActorId: 'empty_hero',
      items: [{ instanceId: 'blade_unique_7', quantity: 1 }],
    });
    assert.equal(okXfer.ok, true);
    assert.equal(inv.hasItem('seller', 'relic_blade', 1), false);
    const movedEntry = inv.getEntryByInstanceId('empty_hero', 'blade_unique_7');
    assert.notEqual(movedEntry, null);
    assert.equal(movedEntry.durability, 73);
    assert.equal(movedEntry.metadata.dye, 'obsidian_gold');

    // Empty out empty_hero completely and verify [] round-trips losslessly
    assert.equal(inv.removeItems('empty_hero', [{ instanceId: 'blade_unique_7', quantity: 1 }]).ok, true);
    assert.deepEqual(inv.getInventory('empty_hero'), []);

    const snap = inv.serialize();
    assert.equal(Array.isArray(snap.actors.empty_hero.items), true);
    assert.equal(snap.actors.empty_hero.items.length, 0);

    const restoredInv = new InventoryService();
    restoredInv.ensureActor('empty_hero', [{ id: 'unwanted_starter_sword', quantity: 1 }]);
    restoredInv.restore(JSON.parse(JSON.stringify(snap)));
    assert.equal(restoredInv.hasActor('empty_hero'), true);
    assert.deepEqual(restoredInv.getInventory('empty_hero'), []);
  });

  it('manages all 4 combat slots + 7 FASHION_SLOTS with two-handed/offHand mutual exclusion and full-bag protection', () => {
    assert.equal(COMBAT_EQUIPMENT_SLOTS.length, 4);
    assert.equal(FASHION_SLOTS.length, 7);
    assert.equal(ALL_EQUIPMENT_SLOTS.length, 11);

    const inv = new InventoryService({ defaultMaxSlots: 3 });
    const equip = new EquipmentService({
      inventoryService: inv,
      itemCatalog: {
        longsword_1h: { slot: 'mainHand', twoHanded: false },
        kite_shield: { slot: 'offHand' },
        warhammer_2h: { slot: 'mainHand', twoHanded: true },
        ash_plate: { slot: 'armor' },
        hunting_bow: { slot: 'ranged' },
        plumed_beret: { slot: 'headwear_hat' },
        monocle_brass: { slot: 'face_accessory' },
        velvet_doublet: { slot: 'upper_outfit' },
        riding_breeches: { slot: 'lower_outfit' },
        cinder_boots: { slot: 'footwear_shoes' },
        ember_cloak: { slot: 'cloak_backpiece' },
        guild_sash: { slot: 'waist_ornament' },
      },
    });

    // Equip all 7 fashion slots cleanly
    for (const [itemId, slot] of [
      ['plumed_beret', 'headwear_hat'],
      ['monocle_brass', 'face_accessory'],
      ['velvet_doublet', 'upper_outfit'],
      ['riding_breeches', 'lower_outfit'],
      ['cinder_boots', 'footwear_shoes'],
      ['ember_cloak', 'cloak_backpiece'],
      ['guild_sash', 'waist_ornament'],
    ]) {
      assert.equal(inv.addItems('hero', [{ id: itemId, quantity: 1 }]).ok, true);
      const res = equip.equip({ actorId: 'hero', itemId });
      assert.equal(res.ok, true);
      assert.equal(res.equipped[slot], itemId);
    }

    // Equip 1H sword + shield
    inv.addItems('hero', [
      { id: 'longsword_1h', instanceId: 'sw_1', quantity: 1, durability: 90 },
      { id: 'kite_shield', instanceId: 'sh_1', quantity: 1, durability: 95 },
    ]);
    assert.equal(equip.equip({ actorId: 'hero', instanceId: 'sw_1' }).ok, true);
    assert.equal(equip.equip({ actorId: 'hero', instanceId: 'sh_1' }).ok, true);
    assert.equal(equip.getEquippedSlots('hero').mainHand, 'longsword_1h');
    assert.equal(equip.getEquippedSlots('hero').offHand, 'kite_shield');

    // Fill hero's 3-slot bag completely: [warhammer_2h, potion_a, potion_b] (3/3 slots)
    inv.addItems('hero', [
      { id: 'warhammer_2h', instanceId: 'wh_2h', quantity: 1, durability: 100 },
      { id: 'potion_a', quantity: 1 },
      { id: 'potion_b', quantity: 1 },
    ]);
    assert.equal(inv.getCapacity('hero').usedSlots, 3);

    // Attempting to equip warhammer_2h frees 1 slot (2/3 used), but displaces BOTH sw_1 and sh_1 (needs 2 slots -> 4 > 3)!
    // Must reject with INVENTORY_FULL and roll back completely!
    const blockedSwap = equip.equip({ actorId: 'hero', instanceId: 'wh_2h' });
    assert.equal(blockedSwap.ok, false);
    assert.equal(blockedSwap.code, 'INVENTORY_FULL');
    assert.equal(equip.getEquippedSlots('hero').mainHand, 'longsword_1h');
    assert.equal(equip.getEquippedSlots('hero').offHand, 'kite_shield');
    assert.equal(inv.hasItem('hero', { instanceId: 'wh_2h' }, 1), true);

    // Free 1 slot (remove potion_b -> 2/3 used); now equipping warhammer_2h auto-unequips BOTH sw_1 & sh_1 (3/3 used)!
    inv.removeItems('hero', [{ id: 'potion_b', quantity: 1 }]);
    const ok2h = equip.equip({ actorId: 'hero', instanceId: 'wh_2h' });
    assert.equal(ok2h.ok, true);
    assert.equal(equip.getEquippedSlots('hero').mainHand, 'warhammer_2h');
    assert.equal(equip.getEquippedSlots('hero').offHand, null);
    assert.equal(inv.getEntryByInstanceId('hero', 'sw_1')?.durability, 90);
    assert.equal(inv.getEntryByInstanceId('hero', 'sh_1')?.durability, 95);

    // Reverse mutual exclusion: equipping kite_shield into offHand auto-unequips two-handed warhammer_2h!
    const okOffhand = equip.equip({ actorId: 'hero', instanceId: 'sh_1' });
    assert.equal(okOffhand.ok, true);
    assert.equal(equip.getEquippedSlots('hero').mainHand, null);
    assert.equal(equip.getEquippedSlots('hero').offHand, 'kite_shield');
    assert.equal(inv.hasItem('hero', { instanceId: 'wh_2h' }, 1), true);
  });
});

describe('WP-02-08 | TransactionCoordinator (Shop, Dining 3.5.3.A, Auction 3.5.3.B, CommandBus)', () => {
  it('remediates Audit 3.5.3.B auction defect: 9999 GP - 520 GP = 9479 GP + exact item delivery & full rollback on full bag', () => {
    const eventBus = new EventBus({ sessionId: 'sess_auction', strictValidation: true });
    const ledger = new EconomyLedger({
      sessionId: 'sess_auction',
      eventBus,
      initialBalancesGp: { bidder_alpha: 9999, seller_guild: 100 },
    });
    const inv = new InventoryService({ sessionId: 'sess_auction', defaultMaxSlots: 2 });
    inv.ensureActor('bidder_alpha', []);

    const coordinator = new TransactionCoordinator({
      economyLedger: ledger,
      inventoryService: inv,
      eventBus,
      sessionId: 'sess_auction',
    });

    coordinator.registerAuctionLot({
      lotId: 'lot_cinder_crown_shard',
      sellerId: 'seller_guild',
      item: {
        id: 'cinder_crown_shard',
        instanceId: 'relic_shard_001',
        quantity: 1,
        metadata: { quality: 'legendary' },
      },
      reservePriceGp: 300,
    });

    // Exact Audit 3.5.3.B reproduction: 9999 GP paying 520 GP -> 9479 GP (never 9919 / 80 GP fallback!) + exact relic received
    const settled = coordinator.settleAuction({
      commandId: 'cmd_auction_520',
      winnerId: 'bidder_alpha',
      lotId: 'lot_cinder_crown_shard',
      finalPriceGp: 520,
      expectedRevision: 0,
    });

    assert.equal(settled.ok, true);
    assert.equal(settled.deltaGp, -520);
    assert.equal(settled.deltaCp, -52000);
    assert.equal(settled.balanceAfterGp, 9479);
    assert.equal(settled.balanceAfterCp, 947900);
    assert.equal(ledger.getBalanceGp('bidder_alpha'), 9479);
    assert.equal(ledger.getBalanceGp('seller_guild'), 620);
    assert.equal(inv.hasItem('bidder_alpha', { instanceId: 'relic_shard_001' }, 1), true);
    assert.equal(coordinator.getAuctionLot('lot_cinder_crown_shard').status, 'settled');
    assert.deepEqual(validateCommandResult(settled), { ok: true, errors: [] });

    // 100 duplicate submissions of cmd_auction_520 never double-charge or duplicate item
    for (let i = 2; i <= 100; i += 1) {
      const replay = coordinator.settleAuction({
        commandId: 'cmd_auction_520',
        winnerId: 'bidder_alpha',
        lotId: 'lot_cinder_crown_shard',
        finalPriceGp: 520,
        expectedRevision: 0,
      });
      assert.equal(replay.ok, true);
      assert.equal(replay.idempotentReplay, true);
      assert.equal(replay.balanceAfterGp, 9479);
    }
    assert.equal(ledger.getBalanceGp('bidder_alpha'), 9479);
    assert.equal(inv.getItemCount('bidder_alpha', 'cinder_crown_shard'), 1);

    // Different commandId on an already settled lot fails with LOT_UNAVAILABLE
    const secondAttempt = coordinator.settleAuction({
      commandId: 'cmd_auction_other_bidder',
      winnerId: 'bidder_alpha',
      lotId: 'lot_cinder_crown_shard',
      finalPriceGp: 600,
    });
    assert.equal(secondAttempt.ok, false);
    assert.equal(secondAttempt.code, 'LOT_UNAVAILABLE');

    // Fill bidder_alpha's remaining 1 slot (2/2 full) and verify full-bag auction rolls back 100% (zero gold deducted!)
    inv.addItems('bidder_alpha', [{ id: 'filler_stone', quantity: 1 }]);
    assert.equal(inv.getCapacity('bidder_alpha').usedSlots, 2);

    coordinator.registerAuctionLot({
      lotId: 'lot_full_bag_test',
      sellerId: 'seller_guild',
      item: { id: 'ancient_grimoire', instanceId: 'grim_99', quantity: 1 },
    });

    const rolledBack = coordinator.settleAuction({
      commandId: 'cmd_auction_full_bag',
      winnerId: 'bidder_alpha',
      lotId: 'lot_full_bag_test',
      finalPriceGp: 400,
    });
    assert.equal(rolledBack.ok, false);
    assert.equal(rolledBack.code, 'INVENTORY_FULL');
    assert.deepEqual(rolledBack.events, []);
    assert.equal(ledger.getBalanceGp('bidder_alpha'), 9479);
    assert.equal(ledger.getBalanceGp('seller_guild'), 620);
    assert.equal(coordinator.getAuctionLot('lot_full_bag_test').status, 'open');
  });

  it('remediates Audit 3.5.3.A dining defect: single balance, single plating servingIds, 100x commandId idempotency', () => {
    const eventBus = new EventBus({ sessionId: 'sess_dining', strictValidation: true });
    const mealEvents = [];
    eventBus.subscribe('economy.meal_purchased', (ev) => mealEvents.push(ev), 'test');

    const ledger = new EconomyLedger({
      sessionId: 'sess_dining',
      eventBus,
      initialBalancesGp: { diner_1: 360, tavern_keeper: 0 },
    });
    const inv = new InventoryService({ sessionId: 'sess_dining' });
    const coordinator = new TransactionCoordinator({
      economyLedger: ledger,
      inventoryService: inv,
      eventBus,
      sessionId: 'sess_dining',
      menuCatalog: {
        roast_wyvern_cutlet: { priceGp: 23, stock: 5 },
      },
    });

    coordinator.registerDiningTable('table_hearth_01', {
      position: { x: 10, y: 0, z: 10 },
      maxRangeM: 4,
      merchantId: 'tavern_keeper',
    });

    // Out-of-range check rejects cleanly
    const tooFar = coordinator.purchaseMeal({
      commandId: 'cmd_meal_far',
      actorId: 'diner_1',
      sessionId: 'sess_dining',
      tableId: 'table_hearth_01',
      recipeId: 'roast_wyvern_cutlet',
      quantity: 2,
      expectedRevision: 0,
      actorPosition: { x: 25, y: 0, z: 10 },
    });
    assert.equal(tooFar.ok, false);
    assert.equal(tooFar.code, 'OUT_OF_RANGE');
    assert.equal(ledger.getBalanceGp('diner_1'), 360);

    // Unregistered recipe MUST NOT fall back to 12 GP
    const unknownDish = coordinator.purchaseMeal({
      commandId: 'cmd_meal_unknown',
      actorId: 'diner_1',
      sessionId: 'sess_dining',
      tableId: 'table_hearth_01',
      recipeId: 'nonexistent_soup',
      quantity: 1,
      expectedRevision: 0,
    });
    assert.equal(unknownDish.ok, false);
    assert.equal(unknownDish.code, 'INVALID_AMOUNT');
    assert.equal(ledger.getBalanceGp('diner_1'), 360);

    // Submit identical PurchaseMealCommand 100 times -> 360 - (2 * 23) = 314 GP ONCE, 1 plating batch, 1 event!
    let firstMeal = null;
    for (let i = 1; i <= 100; i += 1) {
      const res = coordinator.purchaseMeal({
        commandId: 'cmd_meal_360_to_314',
        actorId: 'diner_1',
        sessionId: 'sess_dining',
        tableId: 'table_hearth_01',
        recipeId: 'roast_wyvern_cutlet',
        quantity: 2,
        expectedRevision: 0,
        actorPosition: { x: 11, y: 0, z: 10 },
      });
      assert.equal(res.ok, true);
      assert.equal(res.totalBillGp, 46);
      assert.equal(res.balanceAfterGp, 314);
      assert.equal(res.servingIds.length, 2);
      if (i === 1) {
        firstMeal = res;
        assert.equal(res.idempotentReplay, false);
      } else {
        assert.equal(res.idempotentReplay, true);
        assert.deepEqual(res.servingIds, firstMeal.servingIds);
        assert.equal(res.transactionId, firstMeal.transactionId);
      }
    }

    assert.equal(ledger.getBalanceGp('diner_1'), 314);
    assert.equal(ledger.getBalanceGp('tavern_keeper'), 46);
    assert.equal(coordinator.getTableServings('table_hearth_01').length, 1);
    assert.equal(mealEvents.length, 1);
  });

  it('executes bilateral shop trades and integrates end-to-end with CommandBus + validateCommandResult', async () => {
    const eventBus = new EventBus({ sessionId: 'sess_bus', strictValidation: true });
    let busEventCount = 0;
    eventBus.subscribeAll(() => {
      busEventCount += 1;
    }, 'test');

    const commandBus = new CommandBus({
      sessionId: 'sess_bus',
      eventBus,
    });

    const ledger = new EconomyLedger({
      sessionId: 'sess_bus',
      eventBus,
      initialBalancesGp: { adventurer: 200, blacksmith: 500 },
    });
    const inv = new InventoryService({ sessionId: 'sess_bus', defaultMaxSlots: 2 });
    inv.ensureActor('adventurer', []);
    inv.ensureActor('blacksmith', [
      { id: 'steel_halberd', instanceId: 'halb_01', quantity: 1, durability: 100 },
    ]);
    const equip = new EquipmentService({
      inventoryService: inv,
      eventBus,
      sessionId: 'sess_bus',
      itemCatalog: { steel_halberd: { slot: 'mainHand', twoHanded: true } },
    });
    const prod = new ProductionService({
      inventoryService: inv,
      equipmentService: equip,
      eventBus,
      sessionId: 'sess_bus',
    });

    const coordinator = new TransactionCoordinator({
      economyLedger: ledger,
      inventoryService: inv,
      equipmentService: equip,
      productionService: prod,
      eventBus,
      commandBus,
      sessionId: 'sess_bus',
    });

    assert.equal(coordinator.disposed, false);

    // Submit shop purchase via CommandBus 20 times with same commandId
    const tradeCmd = {
      contractVersion: CONTRACT_VERSION,
      commandId: 'bus_cmd_trade_1',
      actorId: 'adventurer',
      sessionId: 'sess_bus',
      expectedRevision: 0,
      type: ECONOMY_COMMAND_TYPES.TRADE,
      payload: {
        buyerId: 'adventurer',
        sellerId: 'blacksmith',
        items: [{ instanceId: 'halb_01', quantity: 1 }],
        totalCostGp: 150,
      },
    };

    for (let i = 0; i < 20; i += 1) {
      const cmdRes = await commandBus.submit(tradeCmd);
      assert.equal(cmdRes.ok, true);
      assert.deepEqual(validateCommandResult(cmdRes), { ok: true, errors: [] });
    }

    assert.equal(ledger.getBalanceGp('adventurer'), 50);
    assert.equal(ledger.getBalanceGp('blacksmith'), 650);
    assert.equal(inv.hasItem('adventurer', { instanceId: 'halb_01' }, 1), true);
    assert.equal(inv.hasItem('blacksmith', { instanceId: 'halb_01' }, 1), false);
    // Exactly 2 domain events emitted ONCE (1 economy ledger event + 1 inventory transfer event), zero double-publish!
    assert.equal(busEventCount, 2);

    // Equip via CommandBus
    const equipRes = await commandBus.submit({
      contractVersion: CONTRACT_VERSION,
      commandId: 'bus_cmd_equip_1',
      actorId: 'adventurer',
      sessionId: 'sess_bus',
      expectedRevision: 0,
      type: ECONOMY_COMMAND_TYPES.EQUIPMENT_EQUIP,
      payload: { instanceId: 'halb_01' },
    });
    assert.equal(equipRes.ok, true);
    assert.deepEqual(validateCommandResult(equipRes), { ok: true, errors: [] });
    assert.equal(equip.getEquippedSlots('adventurer').mainHand, 'steel_halberd');

    // Failed trade via CommandBus (insufficient funds) validates cleanly with events: []
    const failedCmdRes = await commandBus.submit({
      contractVersion: CONTRACT_VERSION,
      commandId: 'bus_cmd_trade_fail',
      actorId: 'adventurer',
      sessionId: 'sess_bus',
      expectedRevision: 1,
      type: ECONOMY_COMMAND_TYPES.TRADE,
      payload: {
        buyerId: 'adventurer',
        items: [{ id: 'mythril_ingot', quantity: 1 }],
        totalCostGp: 999,
      },
    });
    assert.equal(failedCmdRes.ok, false);
    assert.equal(failedCmdRes.code, 'INSUFFICIENT_FUNDS');
    assert.deepEqual(failedCmdRes.events, []);
    assert.deepEqual(validateCommandResult(failedCmdRes), { ok: true, errors: [] });
  });
});

describe('WP-02-08 | ProductionService (Audit 3.5.3.C zero fallback items & full-bag rollback)', () => {
  it('never fabricates fallback items when produced is empty [] (barren strike, depleted node, craft fail, cancel)', () => {
    const inv = new InventoryService({ defaultMaxSlots: 2 });
    const equip = new EquipmentService({
      inventoryService: inv,
      itemCatalog: { iron_pickaxe: { slot: 'mainHand' } },
    });
    const prod = new ProductionService({
      inventoryService: inv,
      equipmentService: equip,
    });

    inv.ensureActor('miner', [
      { id: 'iron_pickaxe', instanceId: 'pick_1', quantity: 1, durability: 10 },
    ]);
    equip.equip({ actorId: 'miner', instanceId: 'pick_1' });
    assert.deepEqual(inv.getInventory('miner'), []);

    prod.registerStation('vein_basalt_01', {
      domain: 'mining',
      remainingCharges: 2,
      sceneId: 'cinder_quarry',
      defaultToolCost: 1,
      defaultElapsedSeconds: 4,
    });

    // 1. Barren mining strike returning yields: [] -> ok: true, produced: [], ZERO items added to inventory!
    const dryStrike = prod.commit({
      commandId: 'cmd_mine_dry',
      actorId: 'miner',
      stationId: 'vein_basalt_01',
      yields: [],
      tool: { slot: 'mainHand' },
    });
    assert.equal(dryStrike.ok, true);
    assert.deepEqual(dryStrike.produced, []);
    assert.equal(dryStrike.toolDurabilityDelta, -1);
    assert.equal(dryStrike.stationRevision, 1);
    assert.deepEqual(inv.getInventory('miner'), []);

    // 2. Productive strike returning 2x basalt_iron_ore -> exact 2 ores added, charges reach 0
    const richStrike = prod.commit({
      commandId: 'cmd_mine_rich',
      actorId: 'miner',
      stationId: 'vein_basalt_01',
      yields: [{ itemId: 'basalt_iron_ore', quantity: 2 }],
      tool: { slot: 'mainHand' },
    });
    assert.equal(richStrike.ok, true);
    assert.deepEqual(richStrike.produced, [{ itemId: 'basalt_iron_ore', quantity: 2 }]);
    assert.equal(inv.getItemCount('miner', 'basalt_iron_ore'), 2);

    // 100 duplicate clicks on cmd_mine_rich do NOT grant extra ore or drain pickaxe durability
    for (let i = 0; i < 99; i += 1) {
      const dup = prod.commit({
        commandId: 'cmd_mine_rich',
        actorId: 'miner',
        stationId: 'vein_basalt_01',
        yields: [{ itemId: 'basalt_iron_ore', quantity: 2 }],
        tool: { slot: 'mainHand' },
      });
      assert.equal(dup.ok, true);
      assert.equal(dup.idempotentReplay, true);
    }
    assert.equal(inv.getItemCount('miner', 'basalt_iron_ore'), 2);
    assert.equal(equip.getEquippedDetails('miner').mainHand.durability, 8);

    // 3. Depleted vein -> DEPLETED_NODE, produced: [], zero items added!
    const depleted = prod.commit({
      commandId: 'cmd_mine_depleted',
      actorId: 'miner',
      stationId: 'vein_basalt_01',
      yields: [{ itemId: 'basalt_iron_ore', quantity: 5 }],
    });
    assert.equal(depleted.ok, false);
    assert.equal(depleted.code, PRODUCTION_ERROR_CODES.DEPLETED_NODE);
    assert.deepEqual(depleted.produced, []);
    assert.equal(inv.getItemCount('miner', 'basalt_iron_ore'), 2);

    // 4. Scene switch / UI closed mid-craft -> CANCELLED, zero materials lost, zero items produced
    prod.registerStation('alchemy_bench_01', {
      domain: 'alchemy',
      sceneId: 'alchemist_cellar',
    });
    const cancelledByScene = prod.commit({
      commandId: 'cmd_alch_cancel',
      actorId: 'miner',
      stationId: 'alchemy_bench_01',
      activeSceneId: 'overworld_plaza',
      consumed: [{ itemId: 'basalt_iron_ore', quantity: 1 }],
      produced: [{ itemId: 'iron_tonic', quantity: 1 }],
    });
    assert.equal(cancelledByScene.ok, false);
    assert.equal(cancelledByScene.code, PRODUCTION_ERROR_CODES.CANCELLED);
    assert.equal(inv.getItemCount('miner', 'basalt_iron_ore'), 2);
    assert.equal(inv.getItemCount('miner', 'iron_tonic'), 0);
  });

  it('rolls back consumed materials and tool durability when bag is full, while allowing 1-slot in-place conversion', () => {
    const inv = new InventoryService({ defaultMaxSlots: 1 });
    const prod = new ProductionService({ inventoryService: inv });

    prod.registerStation('smelter_01', { domain: 'metallurgy' });
    prod.registerRecipe('smelt_iron_ingot', {
      domain: 'metallurgy',
      inputs: [{ itemId: 'iron_ore', quantity: 2 }],
      outputs: [{ itemId: 'iron_ingot', quantity: 1 }],
      toolDurabilityCost: 0,
      elapsedGameSeconds: 10,
    });

    // Bag has 3 iron_ore in 1/1 slot. Smelting 2 iron_ore leaves 1 iron_ore in slot 0, so iron_ingot needs slot 2 -> INVENTORY_FULL!
    inv.ensureActor('smith', [{ id: 'iron_ore', quantity: 3 }]);
    const fullFail = prod.commit({
      commandId: 'cmd_smelt_full',
      actorId: 'smith',
      stationId: 'smelter_01',
      recipeId: 'smelt_iron_ingot',
    });
    assert.equal(fullFail.ok, false);
    assert.equal(fullFail.code, PRODUCTION_ERROR_CODES.INVENTORY_FULL);
    // All 3 ores MUST be preserved!
    assert.equal(inv.getItemCount('smith', 'iron_ore'), 3);
    assert.equal(prod.getStationRevision('smelter_01'), 0);

    // Remove 1 ore so bag has exact 2 iron_ore in 1/1 slot -> consuming 2 frees slot 0, placing 1 iron_ingot succeeds!
    inv.removeItems('smith', [{ id: 'iron_ore', quantity: 1 }]);
    const exactFit = prod.commit({
      commandId: 'cmd_smelt_fit',
      actorId: 'smith',
      stationId: 'smelter_01',
      recipeId: 'smelt_iron_ingot',
    });
    assert.equal(exactFit.ok, true);
    assert.equal(inv.getItemCount('smith', 'iron_ore'), 0);
    assert.equal(inv.getItemCount('smith', 'iron_ingot'), 1);
    assert.equal(prod.getStationRevision('smelter_01'), 1);

    // Round-trip station state via serialize/restore
    const snap = prod.serialize();
    const restoredProd = new ProductionService({ inventoryService: inv });
    restoredProd.restore(JSON.parse(JSON.stringify(snap)));
    assert.equal(restoredProd.getStationRevision('smelter_01'), 1);
  });
});

describe('WP-02-08 | Code, class naming (keepNames), and zero-emoji / zero-spaced-dot hygiene', () => {
  it('verifies canonical class names and strict text hygiene across all WP-02-08 source and test files', () => {
    assert.equal(EconomyLedger.name, 'EconomyLedger');
    assert.equal(InventoryService.name, 'InventoryService');
    assert.equal(EquipmentService.name, 'EquipmentService');
    assert.equal(ProductionService.name, 'ProductionService');
    assert.equal(TransactionCoordinator.name, 'TransactionCoordinator');

    const wpFiles = [
      'src/domain/economy/EconomyLedger.js',
      'src/domain/economy/ProductionService.js',
      'src/domain/economy/TransactionCoordinator.js',
      'src/domain/economy/index.js',
      'src/domain/inventory/InventoryService.js',
      'src/domain/inventory/EquipmentService.js',
      'src/domain/inventory/index.js',
      'tests/wp/WP-02-08/economy-and-inventory.test.js',
      'docs/engineering/handoffs/WP-02-08.md',
    ];

    for (const relPath of wpFiles) {
      const absPath = path.join(REPO_ROOT, relPath);
      if (relPath.endsWith('.md') && !fs.existsSync(absPath)) {
        continue;
      }
      assert.equal(fs.existsSync(absPath), true, `Expected file ${relPath} to exist`);
      const text = fs.readFileSync(absPath, 'utf8');
      const hygiene = validateTextHygiene(text, relPath);
      assert.deepEqual(hygiene, { ok: true, errors: [] });
    }
  });
});
