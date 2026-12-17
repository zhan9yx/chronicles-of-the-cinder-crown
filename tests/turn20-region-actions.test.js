/**
 * @file tests/turn20-region-actions.test.js
 * Turn 20 WP-20E verification suite using real domain services, EventBus,
 * RegionSubscriptionManager, and RegionDeltaStore.
 *
 * Covers:
 * 1. Reference exemplar: bilateral trade + quest signal + temp account + prior cache
 *    preservation under region rejection, followed by parity retry matching an untouched twin.
 * 2. Deferred publish timing, causal ordering across services, and strict isolation of
 *    throwing listeners/publish callbacks (never flipping commit to failure or rolling back).
 * 3. Region prepare and commit rejections (invalid kind, external prepare reject/throw,
 *    async/Promise external store, external commit reject/throw/null/thenable).
 * 4. Stage throw and explicit `{ ok: false }` rejection with LIFO rollback and throwing
 *    rollback isolation, plus ambiguous/missing/multi-op descriptor rejection.
 * 5. Quest turn-in + RewardGrantService + ClaimBox overflow + unregistered passport in-place
 *    restore + worldRarityState + hidden dedup tables/sequences + ClaimBox withdraw rollback.
 * 6. Multiplayer world_unique recipient + companion witness branch rollback, cross-service
 *    partial failure inside QuestService.turnInAndClaimReward & RewardGrantService.grant,
 *    and TransactionCoordinator meal/auction savepoint rollback.
 * 7. Private encounter privacy separation (`skipRegion: true`), `privacy_blocked` rollback
 *    on unrevealed encounters, and explicit `encounter.revealed` rollback on commit rejection.
 * 8. Strict sync/plain-record/getter/dangerous-key/sparse-array validation and single-export check.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import {
  createActorId,
  createPassportId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import { TransactionCoordinator } from '../src/domain/economy/TransactionCoordinator.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { QuestService } from '../src/domain/quests/QuestService.js';
import { ClaimBoxService } from '../src/domain/rewards/ClaimBoxService.js';
import { RewardGrantService } from '../src/domain/rewards/RewardGrantService.js';
import {
  RegionSubscriptionManager,
  formatRegionKey,
} from '../src/network/RegionSubscriptionManager.js';
import * as RegionActionsModule from '../src/network/routes/RegionActions.js';
import { runRegionAction } from '../src/network/routes/RegionActions.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';

const WORLD_A = createWorldId({ seed: 'turn20-wp20e-world-a', createdAtMs: 1765900000000 });
const ACTOR_BUYER = createActorId({ deterministicSeed: 'turn20-wp20e-buyer' });
const ACTOR_SELLER = createActorId({ deterministicSeed: 'turn20-wp20e-seller' });
const ACTOR_HERO = createActorId({ deterministicSeed: 'turn20-wp20e-hero' });
const PASS_A = createPassportId({ deterministicSeed: 'turn20-wp20e-pass-a' });
const PASS_B = createPassportId({ deterministicSeed: 'turn20-wp20e-pass-b' });
const PASS_PRIOR = createPassportId({ deterministicSeed: 'turn20-wp20e-pass-prior' });

function makeRegion(regionId = 'market_square', domainId = 0, floorId = 0, worldId = WORLD_A) {
  return { worldId, domainId, floorId, regionId };
}

function makeFixedClock(iso = '2026-12-17T04:00:00.000Z') {
  return () => iso;
}

function makeRegionHarness(externalStore = null) {
  const store = externalStore ?? new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 20000 });
  const manager = new RegionSubscriptionManager({
    worldId: WORLD_A,
    externalRegionDeltaStore: store,
  });
  const prepare = (regionKey, spec) => manager.prepareOperation(regionKey, spec);
  return { store, manager, prepare };
}

function snapshotRegion(manager, regionKey) {
  const token = formatRegionKey(regionKey, manager.worldId);
  const bucket = manager._regions.get(token) || null;
  return {
    regionCount: manager._regions.size,
    opCounter: manager._opCounter,
    hasBucket: bucket !== null,
    revision: bucket ? bucket.revision : 0,
    pendingOps: bucket ? structuredClone(bucket.pendingOps) : [],
    entities: bucket ? structuredClone(bucket.entities) : {},
  };
}

function snapshotEconomyAndInventory(ledger, inventory, txCoord) {
  return {
    ledger: {
      revision: ledger.getRevision(),
      nextEventSeq: ledger._nextEventSeq,
      entries: ledger.getEntries().map((e) => ({ ...e })),
      balances: Array.from(ledger._balancesCp.entries()),
      receiptKeys: Array.from(ledger._receipts.keys()),
    },
    inventory: {
      revision: inventory.getRevision(),
      nextInstanceSeq: inventory._nextInstanceSeq,
      nextEventSeq: inventory._nextEventSeq,
      containers: Array.from(inventory._containers.entries()).map(([k, v]) => [k, structuredClone(v)]),
      receiptKeys: Array.from(inventory._receipts.keys()),
    },
    txCoord: txCoord
      ? {
          tradeReceiptKeys: Array.from(txCoord._tradeReceipts.keys()),
          mealReceiptKeys: Array.from(txCoord._mealReceipts.keys()),
          auctionReceiptKeys: Array.from(txCoord._auctionReceipts.keys()),
          menuRecipes: Array.from(txCoord._menuRecipes.entries()).map(([k, v]) => [k, structuredClone(v)]),
          diningTables: Array.from(txCoord._diningTables.entries()).map(([k, v]) => [k, structuredClone(v)]),
          auctionLots: Array.from(txCoord._auctionLots.entries()).map(([k, v]) => [k, structuredClone(v)]),
        }
      : null,
  };
}

function makeRejectingTwoPhaseStore(reason = 'store_write_denied') {
  return {
    synchronous: true,
    atomic: true,
    prepareCount: 0,
    commitCount: 0,
    cancelCount: 0,
    prepareOperation() {
      this.prepareCount += 1;
      return {
        ok: true,
        commit: () => {
          this.commitCount += 1;
          return { ok: false, reason };
        },
        cancel: () => {
          this.cancelCount += 1;
          return { ok: true, cancelled: true };
        },
      };
    },
  };
}

function buildTradeRig(externalStore = null) {
  const events = [];
  const bus = new EventBus({ sessionId: 'sess_trade' });
  bus.subscribeAll((ev) => events.push(ev), 'legacy_observer');

  const ledger = new EconomyLedger({
    sessionId: 'sess_trade',
    eventBus: bus,
    initialBalancesGp: { [ACTOR_BUYER]: 100 },
  });
  const inventory = new InventoryService({
    sessionId: 'sess_trade',
    eventBus: bus,
    defaultMaxSlots: 10,
  });
  inventory.ensureActor(ACTOR_BUYER, []);
  inventory.ensureActor(ACTOR_SELLER, [
    { id: 'lantern_oil', quantity: 2 },
    { id: 'prior_bread', quantity: 1 },
  ]);

  const txCoord = new TransactionCoordinator({
    economyLedger: ledger,
    inventoryService: inventory,
    eventBus: bus,
    sessionId: 'sess_trade',
  });

  const quests = new QuestService({
    sessionId: 'sess_trade',
    eventBus: bus,
    autoSubscribeEvents: false,
    quests: [
      {
        id: 'q_prior',
        title: 'Prior Errand',
        objectives: [{ id: 'obj_p', type: 'pickup', targetId: 'prior_bread', requiredCount: 1 }],
        rewards: { goldGp: 0 },
      },
      {
        id: 'q_supply',
        title: 'Supply Lantern Oil',
        objectives: [{ id: 'obj_oil', type: 'pickup', targetId: 'lantern_oil', requiredCount: 2 }],
        rewards: { goldGp: 10 },
      },
    ],
  });
  quests.acceptQuest({ commandId: 'cmd_acc_prior', actorId: ACTOR_BUYER, questId: 'q_prior' });
  quests.acceptQuest({ commandId: 'cmd_acc_supply', actorId: ACTOR_BUYER, questId: 'q_supply' });

  // Commit one prior trade and quest event to prove savepoints preserve prior caches
  const priorTrade = txCoord.executeTrade({
    commandId: 'cmd_prior_trade',
    buyerId: ACTOR_BUYER,
    sellerId: 'merchant_existing',
    items: [{ id: 'prior_bread', quantity: 1 }],
    totalCostGp: 5,
    creditSeller: true,
    requireSellerStock: false,
  });
  assert.equal(priorTrade.ok, true);
  quests.applyEvent({
    commandId: 'cmd_evt_prior',
    eventId: 'evt_prior_bread',
    type: 'pickup',
    actorId: ACTOR_BUYER,
    payload: { itemId: 'prior_bread', quantity: 1 },
  });

  events.length = 0;
  const region = makeRegion('market_square');
  const { store, manager, prepare } = makeRegionHarness(externalStore);
  return { bus, events, ledger, inventory, txCoord, quests, region, store, manager, prepare };
}

test('reference exemplar: rejected region write rolls back trade, temp seller account, dedup caches, and quest signal; retry matches untouched twin', () => {
  const rejectStore = makeRejectingTwoPhaseStore('store_write_denied');
  const primary = buildTradeRig(rejectStore);
  const twin = buildTradeRig();

  const beforeState = snapshotEconomyAndInventory(primary.ledger, primary.inventory, primary.txCoord);
  const beforeRegion = snapshotRegion(primary.manager, primary.region);
  const beforeQuest = primary.quests.serialize();
  const beforeQuestCmdKeys = Array.from(primary.quests._commandReceipts.keys());
  const beforeQuestSeq = primary.quests._eventSequence;
  const beforeBusSeq = primary.bus.getLastSequence();
  assert.equal(primary.ledger.hasAccount(ACTOR_SELLER), false);

  let stageCalls = 0;
  let publishCalls = 0;
  const runTrade = (rig) =>
    runRegionAction({
      prepare: rig.prepare,
      services: [rig.txCoord, rig.quests],
      stage: () => {
        stageCalls += 1;
        const txRes = rig.txCoord.executeTrade({
          commandId: 'cmd_trade_oil_1',
          buyerId: ACTOR_BUYER,
          sellerId: ACTOR_SELLER,
          items: [{ id: 'lantern_oil', quantity: 2 }],
          totalCostGp: 20,
          creditSeller: true,
          requireSellerStock: true,
        });
        if (!txRes.ok) {
          return { ok: false, code: txRes.code, reason: txRes.reason, result: txRes };
        }
        rig.quests.applyEvent({
          commandId: 'cmd_qevt_oil_1',
          eventId: 'evt_q_oil_1',
          type: 'pickup',
          actorId: ACTOR_BUYER,
          payload: { itemId: 'lantern_oil', quantity: 2 },
        });
        return {
          result: txRes,
          regionKey: rig.region,
          spec: {
            kind: 'merchant.stock.changed',
            entityId: ACTOR_SELLER,
            actorId: ACTOR_BUYER,
            gameSeconds: 120,
            payload: { transactionId: txRes.transactionId, buyerId: ACTOR_BUYER, sellerId: ACTOR_SELLER },
          },
          publish: () => {
            publishCalls += 1;
          },
        };
      },
    });

  const failed = runTrade(primary);
  assert.equal(failed.ok, false);
  assert.equal(failed.phase, 'commit');
  assert.equal(failed.reason, 'store_write_denied');
  assert.equal(failed.result, undefined);
  assert.equal(stageCalls, 1);
  assert.equal(publishCalls, 0);
  assert.equal(rejectStore.prepareCount, 1);
  assert.equal(rejectStore.commitCount, 1);

  // Zero leakage to legacy EventBus subscribers or sequence
  assert.equal(primary.events.length, 0);
  assert.equal(primary.bus.getLastSequence(), beforeBusSeq);

  // Exact state rollback including removal of newly created temp seller ledger account
  assert.equal(primary.ledger.hasAccount(ACTOR_SELLER), false);
  assert.deepEqual(
    snapshotEconomyAndInventory(primary.ledger, primary.inventory, primary.txCoord),
    beforeState
  );
  assert.deepEqual(snapshotRegion(primary.manager, primary.region), beforeRegion);
  assert.deepEqual(primary.quests.serialize(), beforeQuest);
  assert.deepEqual(Array.from(primary.quests._commandReceipts.keys()), beforeQuestCmdKeys);
  assert.equal(primary.quests._eventSequence, beforeQuestSeq);
  assert.equal(primary.quests._processedEventIds.has('evt_q_oil_1'), false);

  // Prior receipt caches are intact (NOT wiped like restore())
  const priorReplay = primary.txCoord.executeTrade({
    commandId: 'cmd_prior_trade',
    buyerId: ACTOR_BUYER,
    sellerId: 'merchant_existing',
    items: [{ id: 'prior_bread', quantity: 1 }],
    totalCostGp: 5,
    creditSeller: true,
    requireSellerStock: false,
  });
  assert.equal(priorReplay.ok, true);
  assert.equal(priorReplay.idempotentReplay, true);
  assert.equal(primary.ledger.getBalanceGp(ACTOR_BUYER), 95);

  const priorQuestReplay = primary.quests.applyEvent({
    commandId: 'cmd_evt_prior',
    eventId: 'evt_prior_bread',
    type: 'pickup',
    actorId: ACTOR_BUYER,
    payload: { itemId: 'prior_bread', quantity: 1 },
  });
  assert.equal(priorQuestReplay.idempotentReplay, true);

  // Now attach a healthy store and retry; compare with untouched twin
  const healthyStore = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 20000 });
  primary.manager.externalRegionDeltaStore = healthyStore;
  stageCalls = 0;
  publishCalls = 0;
  const succeeded = runTrade(primary);
  assert.equal(succeeded.ok, true);
  assert.equal(stageCalls, 1);
  assert.equal(publishCalls, 1);

  stageCalls = 0;
  publishCalls = 0;
  const twinRes = runTrade(twin);
  assert.equal(twinRes.ok, true);

  assert.equal(succeeded.operation.opId, twinRes.operation.opId);
  assert.equal(succeeded.operation.revision, twinRes.operation.revision);
  assert.deepEqual(succeeded.operation, twinRes.operation);
  assert.equal(succeeded.result.transactionId, twinRes.result.transactionId);
  assert.equal(primary.ledger.getBalanceGp(ACTOR_BUYER), 75);
  assert.equal(primary.ledger.getBalanceGp(ACTOR_SELLER), 20);
  assert.equal(primary.inventory.getItemCount(ACTOR_BUYER, 'lantern_oil'), 2);
  assert.equal(primary.inventory.getItemCount(ACTOR_SELLER, 'lantern_oil'), 0);
  assert.equal(primary.quests.getQuestState('q_supply').status, 'READY_TO_TURN_IN');
  assert.deepEqual(
    primary.events.map((e) => ({ type: e.type, sequence: e.sequence })),
    twin.events.map((e) => ({ type: e.type, sequence: e.sequence }))
  );

  // Replaying the committed trade yields idempotent replay and only one receipt
  const retryReplay = primary.txCoord.executeTrade({
    commandId: 'cmd_trade_oil_1',
    buyerId: ACTOR_BUYER,
    sellerId: ACTOR_SELLER,
    items: [{ id: 'lantern_oil', quantity: 2 }],
    totalCostGp: 20,
    creditSeller: true,
    requireSellerStock: true,
  });
  assert.equal(retryReplay.idempotentReplay, true);
  assert.equal(primary.ledger.getBalanceGp(ACTOR_BUYER), 75);
  assert.equal(primary.ledger.getEntries().length, 2);
});

test('successful commit defers publish until after commit, preserves causal order, isolates throwing listeners, and closes tx boundary', () => {
  const timeline = [];
  const bus = new EventBus({
    sessionId: 'sess_order',
    onError: (err) => {
      throw err;
    },
  });
  bus.subscribeAll((ev) => {
    timeline.push(`event:${ev.type}`);
    if (ev.type === 'economy.ledger_committed') {
      throw new Error('listener_boom');
    }
  }, 'throwing_obs');

  const ledger = new EconomyLedger({ sessionId: 'sess_order', eventBus: bus });
  const inventory = new InventoryService({ sessionId: 'sess_order', eventBus: bus });
  const { manager, prepare } = makeRegionHarness();
  const region = makeRegion('harbor_dock');

  let leakedTx = null;
  let rollbackCalls = 0;
  let healthyPublishRan = false;
  let publishCtx = null;
  const capturedErrors = [];

  const action = runRegionAction({
    prepare: (rk, spec) => {
      timeline.push('prepare');
      // Nothing published during stage or prepare
      assert.equal(bus.getLastSequence(), 0);
      assert.equal(timeline.filter((t) => t.startsWith('event:')).length, 0);
      const handle = prepare(rk, spec);
      assert.equal(handle.ok, true);
      return {
        ok: true,
        cancel: handle.cancel,
        commit: () => {
          timeline.push('commit');
          const op = handle.commit();
          // Still nothing published during commit itself
          assert.equal(bus.getLastSequence(), 0);
          return op;
        },
      };
    },
    services: [inventory, ledger, null, undefined],
    onPublishError: (err, ctx) => {
      capturedErrors.push({ message: err.message, phase: ctx.phase });
    },
    stage: (tx) => {
      leakedTx = tx;
      // Guarding an already-guarded service is an idempotent no-op
      assert.ok(tx.guard(inventory));
      assert.equal(tx.guard(null), null);
      tx.onRollback(() => {
        rollbackCalls += 1;
      });
      tx.onPublish(() => {
        timeline.push('onPublish:throw');
        throw new Error('on_publish_boom');
      });
      inventory.ensureActor(ACTOR_HERO, []);
      inventory.addItems(ACTOR_HERO, [{ id: 'rope', quantity: 1 }], { commandId: 'cmd_inv_1' });
      ledger.credit({ commandId: 'cmd_led_1', actorId: ACTOR_HERO, amountGp: 12, kind: 'loot_pickup' });
      return {
        result: { ok: true, gold: 12 },
        operations: [
          {
            regionKey: region,
            spec: {
              kind: 'container.mutated',
              entityId: 'crate_7',
              actorId: ACTOR_HERO,
              gameSeconds: 10,
              payload: { action: 'loot_claimed' },
            },
          },
        ],
        publish: [
          () => {
            timeline.push('publish:throw');
            throw new Error('publish_boom');
          },
          (ctx) => {
            timeline.push('publish:ok');
            healthyPublishRan = true;
            publishCtx = ctx;
          },
        ],
      };
    },
  });

  assert.equal(action.ok, true);
  assert.equal(rollbackCalls, 0);
  assert.equal(healthyPublishRan, true);
  assert.equal(publishCtx.operation.opId, action.operation.opId);
  assert.equal(publishCtx.operations.length, 1);
  assert.deepEqual(publishCtx.result, { ok: true, gold: 12 });
  assert.equal(inventory.getItemCount(ACTOR_HERO, 'rope'), 1);
  assert.equal(ledger.getBalanceGp(ACTOR_HERO), 12);
  assert.equal(manager.getRegionStateSnapshot(region).revision, 1);
  assert.deepEqual(timeline, [
    'prepare',
    'commit',
    'event:inventory.items_added',
    'event:economy.ledger_committed',
    'onPublish:throw',
    'publish:throw',
    'publish:ok',
  ]);
  assert.deepEqual(
    capturedErrors.map((e) => e.message),
    ['listener_boom', 'on_publish_boom', 'publish_boom']
  );
  assert.deepEqual(action.publishErrors, ['listener_boom', 'on_publish_boom', 'publish_boom']);

  // Closed tx boundary rejects post-stage calls
  assert.throws(() => leakedTx.guard(ledger), /closed/i);
  assert.throws(() => leakedTx.onRollback(() => {}), /closed/i);
  assert.throws(() => leakedTx.onPublish(() => {}), /closed/i);
});

test('prepare and commit failures roll back merchant seeding, overwrite, and async/throwing external stores', () => {
  const region = makeRegion('guild_row');
  const cases = [
    {
      name: 'unregistered operation kind',
      store: null,
      spec: { kind: 'custom.unregistered', entityId: 'm1', payload: {} },
      expectedPhase: 'prepare',
    },
    {
      name: 'external prepare returns ok:false',
      store: {
        prepareOperation: () => ({ ok: false, reason: 'quota_exceeded' }),
      },
      spec: { kind: 'merchant.stock.changed', entityId: 'm1', payload: { seeded: true } },
      expectedPhase: 'prepare',
      expectedReason: 'quota_exceeded',
    },
    {
      name: 'external prepare throws',
      store: {
        prepareOperation: () => {
          throw new Error('disk_offline');
        },
      },
      spec: { kind: 'merchant.stock.changed', entityId: 'm1', payload: { seeded: true } },
      expectedPhase: 'prepare',
      expectedReason: 'external_store_error',
    },
    {
      name: 'external appendOperation returns Promise',
      store: {
        appendOperation: () => Promise.resolve({ ok: true }),
      },
      spec: { kind: 'merchant.stock.changed', entityId: 'm1', payload: { seeded: true } },
      expectedPhase: 'commit',
    },
    {
      name: 'external appendOperation throws',
      store: {
        appendOperation: () => {
          throw new Error('io_err');
        },
      },
      spec: { kind: 'merchant.stock.changed', entityId: 'm1', payload: { seeded: true } },
      expectedPhase: 'commit',
      expectedReason: 'external_store_error',
    },
    {
      name: 'external appendOperation returns null',
      store: {
        appendOperation: () => null,
      },
      spec: { kind: 'merchant.stock.changed', entityId: 'm1', payload: { seeded: true } },
      expectedPhase: 'commit',
    },
    {
      name: 'external prepare commit returns thenable',
      store: {
        prepareOperation: () => ({
          ok: true,
          commit: () => ({ then: () => {} }),
          cancel: () => ({ ok: true, cancelled: true }),
        }),
      },
      spec: { kind: 'merchant.stock.changed', entityId: 'm1', payload: { seeded: true } },
      expectedPhase: 'commit',
    },
  ];

  for (const tc of cases) {
    const bus = new EventBus({ sessionId: 'sess_seed' });
    const seen = [];
    bus.subscribeAll((ev) => seen.push(ev));
    const ledger = new EconomyLedger({
      sessionId: 'sess_seed',
      eventBus: bus,
      initialBalancesGp: { merchant_old: 42 },
    });
    const inventory = new InventoryService({ sessionId: 'sess_seed', eventBus: bus });
    inventory.ensureActor('merchant_old', [{ id: 'apple', quantity: 3 }]);
    const { manager, prepare } = makeRegionHarness(tc.store);
    const beforeRegion = snapshotRegion(manager, region);

    const res = runRegionAction({
      prepare,
      services: [ledger, inventory],
      stage: () => {
        ledger.initializeAccount('merchant_old', { goldGp: 999, overwrite: true });
        ledger.initializeAccount('merchant_new', { goldGp: 500 });
        inventory.ensureActor('merchant_old', [{ id: 'apple', quantity: 99 }]);
        inventory.ensureActor('merchant_new', [{ id: 'sword', quantity: 1 }]);
        return {
          result: { seeded: true },
          regionKey: region,
          spec: tc.spec,
          publish: () => {
            throw new Error(`publish must not run for ${tc.name}`);
          },
        };
      },
    });

    assert.equal(res.ok, false, tc.name);
    assert.equal(res.phase, tc.expectedPhase, tc.name);
    if (tc.expectedReason) {
      assert.equal(res.reason, tc.expectedReason, tc.name);
    }
    assert.equal(ledger.getBalanceGp('merchant_old'), 42, tc.name);
    assert.equal(ledger.hasAccount('merchant_new'), false, tc.name);
    assert.equal(inventory.getItemCount('merchant_old', 'apple'), 3, tc.name);
    assert.equal(inventory.hasActor('merchant_new'), false, tc.name);
    assert.equal(seen.length, 0, tc.name);
    assert.deepEqual(snapshotRegion(manager, region), beforeRegion, tc.name);
  }
});

test('custom prepare commit throw/thenable/invalid invokes cancel and rolls back domain state', () => {
  const badCommits = [
    { fn: () => { throw new Error('boom'); }, reason: 'commit_threw' },
    { fn: () => Promise.resolve({ opId: 'x', kind: 'k' }), reason: 'async_commit_not_supported' },
    { fn: () => null, reason: 'invalid_commit_result' },
    { fn: () => ({}), reason: 'invalid_commit_result' },
    { fn: () => ({ ok: false, reason: 'stale_base_revision' }), reason: 'stale_base_revision' },
  ];

  for (const bc of badCommits) {
    const ledger = new EconomyLedger({ initialBalancesGp: { a: 10 } });
    let cancelCalls = 0;
    const res = runRegionAction({
      prepare: () => ({
        ok: true,
        commit: bc.fn,
        cancel: () => {
          cancelCalls += 1;
          return { ok: true, cancelled: true };
        },
      }),
      services: [ledger],
      stage: () => {
        ledger.credit({ commandId: 'c1', actorId: 'a', amountGp: 5 });
        return { result: 15, regionKey: makeRegion(), spec: { kind: 'world.flag.set' } };
      },
    });
    assert.equal(res.ok, false);
    assert.equal(res.phase, 'commit');
    assert.equal(res.reason, bc.reason);
    assert.equal(cancelCalls, 1);
    assert.equal(ledger.getBalanceGp('a'), 10);
    assert.equal(ledger.hasProcessed('c1'), false);
  }
});

test('stage throw and explicit domain rejection execute LIFO rollback with throwing rollback isolation and never call prepare', () => {
  const ledger = new EconomyLedger({ initialBalancesGp: { [ACTOR_HERO]: 30 } });
  let prepareCalls = 0;
  const order = [];

  const threwRes = runRegionAction({
    prepare: () => {
      prepareCalls += 1;
      return { ok: true, commit: () => ({ ok: true }), cancel: () => ({ ok: true }) };
    },
    services: [ledger],
    stage: (tx) => {
      tx.onRollback(() => {
        order.push('r1');
      });
      ledger.debit({ commandId: 'cmd_debit_1', actorId: ACTOR_HERO, amountGp: 10 });
      tx.onRollback(() => {
        order.push('r2_throw');
        throw new Error('rollback_glitch');
      });
      throw new Error('stage_exploded');
    },
  });

  assert.equal(threwRes.ok, false);
  assert.equal(threwRes.phase, 'stage');
  assert.equal(threwRes.reason, 'stage_threw');
  assert.equal(threwRes.error, 'stage_exploded');
  assert.deepEqual(threwRes.rollbackErrors, ['rollback_glitch']);
  assert.deepEqual(order, ['r2_throw', 'r1']);
  assert.equal(prepareCalls, 0);
  assert.equal(ledger.getBalanceGp(ACTOR_HERO), 30);
  assert.equal(ledger.hasProcessed('cmd_debit_1'), false);

  let manualRollbackRan = false;
  const domainFailure = { ok: false, code: 'INVENTORY_FULL', reason: 'Bag is full' };
  const rejRes = runRegionAction({
    prepare: () => {
      prepareCalls += 1;
      return { ok: true, commit: () => ({ ok: true }), cancel: () => ({ ok: true }) };
    },
    services: [ledger],
    stage: () => {
      ledger.debit({ commandId: 'cmd_debit_2', actorId: ACTOR_HERO, amountGp: 5 });
      return {
        ok: false,
        code: domainFailure.code,
        reason: domainFailure.reason,
        result: domainFailure,
        rollback: () => {
          manualRollbackRan = true;
        },
      };
    },
  });

  assert.equal(rejRes.ok, false);
  assert.equal(rejRes.phase, 'stage');
  assert.equal(rejRes.code, 'INVENTORY_FULL');
  assert.equal(rejRes.reason, 'Bag is full');
  assert.equal(rejRes.result, domainFailure);
  assert.equal(manualRollbackRan, true);
  assert.equal(prepareCalls, 0);
  assert.equal(ledger.getBalanceGp(ACTOR_HERO), 30);

  // Missing, ambiguous, and multi-op stage returns roll back cleanly
  const badOutcomes = [
    { outcome: { result: 'oops' }, reason: 'missing_region_operation' },
    { outcome: { result: 'oops', operations: [] }, reason: 'missing_region_operation' },
    {
      outcome: {
        result: 'oops',
        regionKey: makeRegion(),
        spec: { kind: 'world.flag.set' },
        skipRegion: true,
      },
      reason: 'ambiguous_region_action',
    },
    {
      outcome: {
        result: 'oops',
        regionKey: makeRegion(),
        spec: { kind: 'world.flag.set' },
        operations: [{ regionKey: makeRegion(), spec: { kind: 'world.flag.set' } }],
      },
      reason: 'ambiguous_region_action',
    },
    {
      outcome: {
        result: 'oops',
        operations: [
          { regionKey: makeRegion('a'), spec: { kind: 'world.flag.set' } },
          { regionKey: makeRegion('b'), spec: { kind: 'world.flag.set' } },
        ],
      },
      reason: 'multiple_region_operations_unsupported',
    },
  ];
  for (const bo of badOutcomes) {
    let rb = false;
    const r = runRegionAction({
      prepare: () => {
        prepareCalls += 1;
        return { ok: true, commit: () => ({ ok: true }), cancel: () => ({ ok: true }) };
      },
      stage: () => ({ ...bo.outcome, rollback: () => { rb = true; } }),
    });
    assert.equal(r.ok, false);
    assert.equal(r.reason, bo.reason);
    assert.equal(rb, true);
    assert.equal(prepareCalls, 0);
  }
});

test('quest turn-in with world_unique reward, ClaimBox overflow, unregistered passport, and gold settlement rolls back completely on region reject and succeeds on retry', () => {
  const bus = new EventBus({ sessionId: 'sess_quest' });
  const seenEvents = [];
  bus.subscribeAll((ev) => seenEvents.push(ev));

  const ledger = new EconomyLedger({ sessionId: 'sess_quest', eventBus: bus });
  const inventory = new InventoryService({
    sessionId: 'sess_quest',
    eventBus: bus,
    defaultMaxSlots: 1,
  });
  // Fill the single inventory slot so the rare weapon overflows into ClaimBox
  inventory.ensureActor(ACTOR_HERO, [{ id: 'filler_stone', quantity: 1 }]);

  const claimBox = new ClaimBoxService({ nowUtcFn: makeFixedClock() });
  const rewardGrant = new RewardGrantService({
    claimBoxService: claimBox,
    inventoryService: inventory,
    eventBus: bus,
    defaultWorldId: WORLD_A,
    nowUtcFn: makeFixedClock(),
  });

  // Seed a prior reward grant so we verify prior dedup tables are preserved on rollback
  const priorPassport = { passportId: PASS_PRIOR, identity: { name: 'Elder' } };
  const priorGrant = rewardGrant.grant({
    worldId: WORLD_A,
    recipientPassportId: PASS_PRIOR,
    targetPassport: priorPassport,
    rewardDefinitionId: 'rew_ttl_t1_harbor_seasoned_captain',
    opportunityId: 'opp_prior_title',
    transactionId: 'tx_prior_title',
  });
  assert.equal(priorGrant.ok, true);

  const quests = new QuestService({
    sessionId: 'sess_quest',
    eventBus: bus,
    autoSubscribeEvents: false,
    worldId: WORLD_A,
    rewardGrantService: rewardGrant,
    inventoryService: inventory,
    claimBoxService: claimBox,
    onDispatchRewardSettlement: (settlement) => {
      if (settlement.rewards.goldGp > 0) {
        if (!ledger.hasAccount(settlement.actorId)) {
          ledger.initializeAccount(settlement.actorId, { goldGp: 0 });
        }
        ledger.credit({
          commandId: `quest_gold_${settlement.questId}_${settlement.rewardStageId}`,
          actorId: settlement.actorId,
          amountGp: settlement.rewards.goldGp,
          kind: 'quest_reward',
        });
      }
    },
    quests: [
      {
        id: 'q_bell_halberd',
        title: 'Claim the Cinder Bell Halberd',
        objectives: [{ id: 'obj_ring', type: 'interact', targetId: 'bell_altar', requiredCount: 1 }],
        rewards: {
          goldGp: 50,
          worldFlags: ['flag_bell_won'],
          rareRewards: [{ rewardDefinitionId: 'rew_wpn_t4_cinder_bell_halberd' }],
        },
      },
    ],
  });
  quests.acceptQuest({ commandId: 'cmd_acc_bell', actorId: ACTOR_HERO, questId: 'q_bell_halberd' });
  quests.journal.accept({ questId: 'q_bell_halberd', instance: 'q_bell_halberd', discoveredHour: 1 });
  quests.applyEvent({
    commandId: 'cmd_ring_1',
    eventId: 'evt_ring_1',
    type: 'interact',
    actorId: ACTOR_HERO,
    payload: { targetId: 'bell_altar' },
  });
  assert.equal(quests.getQuestState('q_bell_halberd').status, 'READY_TO_TURN_IN');

  seenEvents.length = 0;
  const beforeBusSeq = bus.getLastSequence();
  const beforeQuestSnap = quests.serialize();
  const beforeQuestSeq = quests._eventSequence;
  const beforeQuestCmdKeys = Array.from(quests._commandReceipts.keys());
  const beforeRewardSnap = rewardGrant.serialize();
  const beforeRewardTxKeys = Array.from(rewardGrant._receiptsByTransactionId.keys());
  const beforeClaimBoxRev = claimBox.getRevision();
  const beforeClaimBoxKeySize = claimBox._entryIdByPassportAndClaimKey.size;

  const targetPassport = { passportId: PASS_A, identity: { name: 'Lyra' } };
  const rejectStore = makeRejectingTwoPhaseStore('quest_region_denied');
  const { manager, prepare } = makeRegionHarness(rejectStore);
  const region = makeRegion('bell_sanctum');

  const runTurnIn = () =>
    runRegionAction({
      prepare,
      services: [ledger, inventory, quests, rewardGrant, claimBox],
      stage: () => {
        const qRes = quests.turnInAndClaimReward({
          commandId: 'cmd_turnin_bell_1',
          actorId: ACTOR_HERO,
          questId: 'q_bell_halberd',
          worldId: WORLD_A,
          recipientPassportId: PASS_A,
          targetPassport,
          deterministicInstanceSeed: 'bell_inst_seed_1',
        });
        if (!qRes.ok) {
          return { ok: false, code: qRes.code, reason: qRes.message, result: qRes };
        }
        return {
          result: qRes,
          regionKey: region,
          spec: {
            kind: 'quest.branch.resolved',
            entityId: 'q_bell_halberd',
            actorId: ACTOR_HERO,
            gameSeconds: 500,
            payload: { questId: 'q_bell_halberd', status: qRes.data.status },
          },
        };
      },
    });

  const failed = runTurnIn();
  assert.equal(failed.ok, false);
  assert.equal(failed.phase, 'commit');
  assert.equal(failed.reason, 'quest_region_denied');

  // Unregistered passport restored strictly in place (no added slices)
  assert.deepEqual(targetPassport, { passportId: PASS_A, identity: { name: 'Lyra' } });
  assert.equal(rewardGrant.getPassport(PASS_A), null);
  assert.equal(claimBox.listEntries(PASS_A).length, 0);
  assert.equal(claimBox.getRevision(), beforeClaimBoxRev);
  assert.equal(claimBox._entryIdByPassportAndClaimKey.size, beforeClaimBoxKeySize);

  assert.deepEqual(rewardGrant.serialize(), beforeRewardSnap);
  assert.deepEqual(Array.from(rewardGrant._receiptsByTransactionId.keys()), beforeRewardTxKeys);
  assert.equal(rewardGrant.getReceiptByTransactionId('tx_prior_title') !== null, true);

  assert.deepEqual(quests.serialize(), beforeQuestSnap);
  assert.equal(quests._eventSequence, beforeQuestSeq);
  assert.deepEqual(Array.from(quests._commandReceipts.keys()), beforeQuestCmdKeys);
  assert.equal(quests.hasClaimedReward('q_bell_halberd'), false);
  assert.equal(quests.getWorldFlags().flag_bell_won, undefined);
  assert.equal(quests.journal.rows.has('q_bell_halberd'), true);
  assert.equal(quests.journal.archive.length, 0);

  assert.equal(ledger.hasAccount(ACTOR_HERO), false);
  assert.equal(seenEvents.length, 0);
  assert.equal(bus.getLastSequence(), beforeBusSeq);

  // Retry with healthy store succeeds cleanly
  manager.externalRegionDeltaStore = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 20000 });
  const succeeded = runTurnIn();
  assert.equal(succeeded.ok, true);
  assert.equal(quests.getQuestState('q_bell_halberd').status, 'COMPLETED');
  assert.equal(quests.getWorldFlags().flag_bell_won, true);
  assert.equal(quests.journal.rows.has('q_bell_halberd'), false);
  assert.equal(quests.journal.archive.length, 1);
  assert.equal(ledger.getBalanceGp(ACTOR_HERO), 50);

  const boxEntries = claimBox.listEntries(PASS_A);
  assert.equal(boxEntries.length, 1);
  assert.equal(boxEntries[0].status, 'pending');
  assert.equal(boxEntries[0].reason, 'inventory_full');
  assert.equal(targetPassport.claimBox.length, 1);
  assert.deepEqual(rewardGrant.listClaimedWorldUniques(WORLD_A), ['rew_wpn_t4_cinder_bell_halberd']);
  assert.deepEqual(
    seenEvents.map((e) => e.type),
    ['reward/granted', 'economy.ledger_committed', 'quest/turned_in', 'quest/reward_claimed']
  );

  // Test ClaimBox withdrawal rollback when bag has space but region rejects
  inventory.removeItems(ACTOR_HERO, [{ id: 'filler_stone', quantity: 1 }], { commandId: 'cmd_drop_filler' });
  const entryId = boxEntries[0].claimEntryId;
  const passportBeforeWithdraw = structuredClone(targetPassport);
  const invBeforeWithdraw = snapshotEconomyAndInventory(ledger, inventory, null).inventory;
  manager.externalRegionDeltaStore = makeRejectingTwoPhaseStore('withdraw_denied');

  const runWithdraw = () =>
    runRegionAction({
      prepare,
      services: [claimBox, inventory],
      stage: () => {
        const wRes = rewardGrant.claimFromBoxInAnyWorld({
          recipientPassportId: PASS_A,
          claimEntryId: entryId,
          targetPassport,
          inventoryService: inventory,
          targetActorId: ACTOR_HERO,
        });
        if (!wRes.ok) {
          return { ok: false, code: wRes.code, reason: wRes.message, result: wRes };
        }
        return {
          result: wRes,
          regionKey: region,
          spec: {
            kind: 'container.mutated',
            entityId: entryId,
            actorId: ACTOR_HERO,
            gameSeconds: 510,
            payload: { action: 'claimbox_withdraw' },
          },
        };
      },
    });

  const withdrawFail = runWithdraw();
  assert.equal(withdrawFail.ok, false);
  assert.equal(claimBox.getEntry(PASS_A, entryId).status, 'pending');
  assert.deepEqual(targetPassport, passportBeforeWithdraw);
  assert.deepEqual(snapshotEconomyAndInventory(ledger, inventory, null).inventory, invBeforeWithdraw);

  manager.externalRegionDeltaStore = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 20000 });
  const withdrawOk = runWithdraw();
  assert.equal(withdrawOk.ok, true);
  assert.equal(claimBox.getEntry(PASS_A, entryId).status, 'claimed');
  assert.equal(inventory.getItemCount(ACTOR_HERO, 'rew_wpn_t4_cinder_bell_halberd'), 1);
  assert.equal(targetPassport.possessions.inventory.length, 1);
});

test('multiplayer recipient branches, worldRarityState, cross-service partial failure, and meal/auction savepoints roll back cleanly', () => {
  const bus = new EventBus({ sessionId: 'sess_multi' });
  const seen = [];
  bus.subscribeAll((ev) => seen.push(ev));

  const inventory = new InventoryService({ sessionId: 'sess_multi', eventBus: bus, defaultMaxSlots: 10 });
  const rewardGrant = new RewardGrantService({
    inventoryService: inventory,
    eventBus: bus,
    defaultWorldId: WORLD_A,
    nowUtcFn: makeFixedClock(),
  });
  const worldRarityState = { claimedWorldUniques: [] };
  const passWinner = { passportId: PASS_A, identity: { name: 'Winner' } };
  const passTeammate = { passportId: PASS_B, identity: { name: 'Witness' } };

  const { manager, prepare } = makeRegionHarness(makeRejectingTwoPhaseStore('party_denied'));
  const region = makeRegion('raid_hall');

  const partyFail = runRegionAction({
    prepare,
    services: [rewardGrant],
    stage: () => {
      const out = rewardGrant.grantMultiplayerOpportunity({
        worldId: WORLD_A,
        opportunityId: 'opp_spear_party',
        rewardDefinitionId: 'rew_wpn_t3_saltflat_glassray_spear',
        participantPassportIds: [PASS_A, PASS_B],
        designatedWinnerPassportId: PASS_A,
        passportsById: { [PASS_A]: passWinner, [PASS_B]: passTeammate },
        witnessCommemorativeRewardId: 'rew_ttl_t2_mill_accord_mediator',
        worldRarityState,
      });
      return {
        result: out,
        regionKey: region,
        spec: { kind: 'quest.branch.resolved', entityId: 'opp_spear_party', payload: { ok: true } },
      };
    },
  });

  assert.equal(partyFail.ok, false);
  assert.deepEqual(passWinner, { passportId: PASS_A, identity: { name: 'Winner' } });
  assert.deepEqual(passTeammate, { passportId: PASS_B, identity: { name: 'Witness' } });
  assert.deepEqual(worldRarityState.claimedWorldUniques, []);
  assert.deepEqual(rewardGrant.listClaimedWorldUniques(WORLD_A), []);
  assert.equal(rewardGrant.getExperiencedJournalEntries(PASS_A).length, 0);
  assert.equal(rewardGrant.getExperiencedJournalEntries(PASS_B).length, 0);
  assert.equal(rewardGrant.getWorldRevision(), 0);
  assert.equal(rewardGrant._receiptSequence, 0);
  assert.equal(seen.length, 0);

  // RewardGrantService.grant internal rollback when verified signature missing or target item missing
  const tempPass = { passportId: PASS_A };
  const sigFail = rewardGrant.grant({
    worldId: WORLD_A,
    recipientPassportId: PASS_A,
    targetPassport: tempPass,
    rewardDefinitionId: 'rew_ttl_t2_mill_accord_mediator',
    trustDomain: 'verified',
  });
  assert.equal(sigFail.ok, false);
  assert.equal(sigFail.code, 'MISSING_VERIFIED_SIGNATURE');
  assert.deepEqual(tempPass, { passportId: PASS_A });
  assert.equal(rewardGrant.getPassport(PASS_A), null);

  // Cross-service partial failure inside QuestService.turnInAndClaimReward (rare reward succeeds, stackable item fails full bag)
  const tinyInv = new InventoryService({ sessionId: 'sess_tiny', eventBus: bus, defaultMaxSlots: 0 });
  const tinyBox = new ClaimBoxService({ nowUtcFn: makeFixedClock() });
  const tinyReward = new RewardGrantService({
    claimBoxService: tinyBox,
    inventoryService: tinyInv,
    eventBus: bus,
    defaultWorldId: WORLD_A,
    nowUtcFn: makeFixedClock(),
  });
  const tinyQuests = new QuestService({
    sessionId: 'sess_tiny',
    eventBus: bus,
    autoSubscribeEvents: false,
    worldId: WORLD_A,
    rewardGrantService: tinyReward,
    inventoryService: tinyInv,
    claimBoxService: tinyBox,
    quests: [
      {
        id: 'q_partial',
        title: 'Partial Failure Quest',
        objectives: [],
        rewards: {
          rareRewards: [
            { rewardDefinitionId: 'rew_lif_t0_stone_hearth_sourdough' },
            { rewardDefinitionId: 'rew_wpn_t0_militia_billhook' },
          ],
          items: [{ id: 'iron_ingot', quantity: 1 }],
        },
      },
    ],
  });
  tinyQuests.acceptQuest({ actorId: ACTOR_HERO, questId: 'q_partial' });
  seen.length = 0;
  const partialPass = { passportId: PASS_A };
  const partialOut = tinyQuests.turnInAndClaimReward({
    actorId: ACTOR_HERO,
    questId: 'q_partial',
    worldId: WORLD_A,
    recipientPassportId: PASS_A,
    targetPassport: partialPass,
  });
  assert.equal(partialOut.ok, false);
  assert.equal(partialOut.code, 'INVENTORY_FULL');
  assert.equal(tinyQuests.hasClaimedReward('q_partial'), false);
  assert.equal(tinyQuests.getQuestState('q_partial').status, 'READY_TO_TURN_IN');
  assert.equal(tinyReward.getLifeKnowledgeUnlocks(PASS_A).length, 0);
  assert.equal(tinyBox.listEntries(PASS_A).length, 0);
  assert.deepEqual(partialPass, { passportId: PASS_A });
  assert.equal(seen.length, 0);

  // TransactionCoordinator meal & auction rollback
  const ledger = new EconomyLedger({ eventBus: bus, initialBalancesGp: { [ACTOR_BUYER]: 500 } });
  const bag = new InventoryService({ eventBus: bus, defaultMaxSlots: 10 });
  bag.ensureActor(ACTOR_BUYER, []);
  const txCoord = new TransactionCoordinator({ economyLedger: ledger, inventoryService: bag, eventBus: bus });
  txCoord.registerMenuRecipe('stew', { priceGp: 15, stock: 2 });
  txCoord.registerDiningTable('tbl_1', { maxRangeM: 5 });
  txCoord.registerAuctionLot({
    lotId: 'lot_1',
    item: { id: 'silver_goblet', quantity: 1 },
    reservePriceGp: 100,
  });
  const beforeTx = snapshotEconomyAndInventory(ledger, bag, txCoord);
  seen.length = 0;

  const mealFail = runRegionAction({
    prepare,
    services: [txCoord],
    stage: () => {
      const mRes = txCoord.purchaseMeal({
        commandId: 'cmd_meal_1',
        actorId: ACTOR_BUYER,
        tableId: 'tbl_1',
        recipeId: 'stew',
        quantity: 1,
      });
      assert.equal(mRes.ok, true);
      const aRes = txCoord.settleAuction({
        commandId: 'cmd_auc_1',
        winnerId: ACTOR_BUYER,
        lotId: 'lot_1',
        finalPriceGp: 120,
      });
      assert.equal(aRes.ok, true);
      return {
        result: { mRes, aRes },
        regionKey: region,
        spec: { kind: 'merchant.stock.changed', entityId: 'tbl_1', payload: {} },
      };
    },
  });
  assert.equal(mealFail.ok, false);
  assert.deepEqual(snapshotEconomyAndInventory(ledger, bag, txCoord), beforeTx);
  assert.equal(txCoord.getTableServings('tbl_1').length, 0);
  assert.equal(txCoord.getAuctionLot('lot_1').status, 'open');
  assert.equal(seen.length, 0);

  // Confirm manager stayed untouched across all rejected actions
  assert.equal(manager._regions.size, 0);
});

test('private encounters stay private with skipRegion, reject encounter.hidden via prepare, and roll back explicit reveal on commit failure', () => {
  const { manager, store, prepare } = makeRegionHarness();
  const region = makeRegion('mist_hollow');
  const secrets = new Map();
  let prepareCalls = 0;
  const wrappedPrepare = (rk, spec) => {
    prepareCalls += 1;
    return prepare(rk, spec);
  };

  // 1. Register hidden secret encounter privately with explicit skipRegion: true
  let secretPublished = false;
  const regRes = runRegionAction({
    prepare: wrappedPrepare,
    stage: (tx) => {
      secrets.set('enc_hidden_1', { revealed: false, secretData: { hiddenFortune: 77 }, publicData: null });
      tx.onRollback(() => secrets.delete('enc_hidden_1'));
      return {
        result: 'enc_hidden_1',
        skipRegion: true,
        operations: [],
        publish: (ctx) => {
          secretPublished = ctx.regionSkipped === true && ctx.operation === null;
        },
      };
    },
  });
  assert.equal(regRes.ok, true);
  assert.equal(regRes.regionSkipped, true);
  assert.equal(regRes.operation, null);
  assert.deepEqual(regRes.operations, []);
  assert.equal(secretPublished, true);
  assert.equal(prepareCalls, 0);
  assert.equal(manager._regions.size, 0);
  assert.equal(store.currentWorldRevision, 0);

  // 2. Attempting to write encounter.hidden to the region log is blocked and rolled back
  const blockedRes = runRegionAction({
    prepare: wrappedPrepare,
    stage: (tx) => {
      secrets.set('enc_hidden_2', { revealed: false, secretData: { clue: 'secret' }, publicData: null });
      tx.onRollback(() => secrets.delete('enc_hidden_2'));
      return {
        result: 'enc_hidden_2',
        regionKey: region,
        spec: {
          kind: 'encounter.hidden',
          entityId: 'enc_hidden_2',
          payload: { secretEncounter: true, revealed: false, clue: 'secret' },
        },
      };
    },
  });
  assert.equal(blockedRes.ok, false);
  assert.equal(blockedRes.phase, 'prepare');
  assert.equal(blockedRes.reason, 'privacy_blocked');
  assert.equal(secrets.has('enc_hidden_2'), false);
  assert.equal(manager._regions.size, 0);

  // 3. Explicit reveal rolls back revealed & publicData when region commit fails
  manager.externalRegionDeltaStore = makeRejectingTwoPhaseStore('reveal_denied');
  const record = secrets.get('enc_hidden_1');
  const runReveal = () =>
    runRegionAction({
      prepare: wrappedPrepare,
      stage: (tx) => {
        const prevRevealed = record.revealed;
        const prevPublic = record.publicData;
        record.revealed = true;
        record.publicData = { title: 'Sunken Bell' };
        tx.onRollback(() => {
          record.revealed = prevRevealed;
          record.publicData = prevPublic;
        });
        return {
          result: record,
          regionKey: region,
          spec: {
            kind: 'encounter.revealed',
            entityId: 'enc_hidden_1',
            gameSeconds: 300,
            payload: { encounterId: 'enc_hidden_1', revealed: true, title: 'Sunken Bell', hiddenFortune: 77 },
          },
        };
      },
    });

  const revealFail = runReveal();
  assert.equal(revealFail.ok, false);
  assert.equal(record.revealed, false);
  assert.equal(record.publicData, null);
  assert.equal(manager._regions.size, 0);

  // 4. Retry reveal with healthy store commits and strips private fields
  manager.externalRegionDeltaStore = store;
  const revealOk = runReveal();
  assert.equal(revealOk.ok, true);
  assert.equal(record.revealed, true);
  assert.deepEqual(record.publicData, { title: 'Sunken Bell' });
  assert.equal(revealOk.operation.kind, 'encounter.revealed');
  assert.equal(revealOk.operation.payload.hiddenFortune, undefined);
});

test('strict input validation rejects async, getters, dangerous keys, sparse arrays, and exports only runRegionAction', () => {
  assert.deepEqual(Object.keys(RegionActionsModule), ['runRegionAction']);

  const noopPrepare = () => ({ ok: true, commit: () => ({ ok: true }), cancel: () => ({ ok: true }) });
  const noopStage = () => ({ result: 1, skipRegion: true });

  assert.equal(runRegionAction(null).reason, 'invalid_action_input');
  assert.equal(runRegionAction(Promise.resolve({})).reason, 'invalid_action_input');
  assert.equal(runRegionAction({ prepare: noopPrepare, stage: noopStage, extra: 1 }).reason, 'invalid_action_input');
  assert.equal(runRegionAction({ prepare: async () => {}, stage: noopStage }).reason, 'async_prepare_not_supported');
  assert.equal(runRegionAction({ prepare: noopPrepare, stage: async () => ({}) }).reason, 'async_stage_not_supported');
  assert.equal(
    runRegionAction({ prepare: function* () {}, stage: noopStage }).reason,
    'async_prepare_not_supported'
  );
  assert.equal(
    runRegionAction({ prepare: noopPrepare, stage: () => Promise.resolve({ skipRegion: true }) }).reason,
    'async_stage_not_supported'
  );
  assert.equal(
    runRegionAction({ prepare: () => Promise.resolve({}), stage: () => ({ regionKey: {}, spec: { kind: 'k' } }) }).reason,
    'async_prepare_not_supported'
  );
  assert.equal(
    runRegionAction({
      prepare: noopPrepare,
      stage: () => ({ skipRegion: true, rollback: async () => {} }),
    }).reason,
    'async_rollback_not_supported'
  );
  assert.equal(
    runRegionAction({
      prepare: noopPrepare,
      stage: () => ({ skipRegion: true, publish: async () => {} }),
    }).reason,
    'async_publish_not_supported'
  );

  // Getter on input
  const getterInput = { prepare: noopPrepare };
  Object.defineProperty(getterInput, 'stage', {
    enumerable: true,
    get() {
      throw new Error('getter must not run');
    },
  });
  assert.equal(runRegionAction(getterInput).reason, 'invalid_action_input');

  // Dangerous key on stage outcome
  const dangerousStage = () => {
    const o = { skipRegion: true };
    Object.defineProperty(o, '__proto__', { value: {}, enumerable: true });
    return o;
  };
  assert.equal(runRegionAction({ prepare: noopPrepare, stage: dangerousStage }).reason, 'invalid_stage_result');

  // Sparse services array and service missing savepoint
  const sparse = new Array(2);
  sparse[0] = new EconomyLedger();
  assert.equal(
    runRegionAction({ prepare: noopPrepare, stage: noopStage, services: sparse }).reason,
    'invalid_services'
  );
  assert.equal(
    runRegionAction({ prepare: noopPrepare, stage: noopStage, services: [{ createSavepoint: () => ({}) }] }).reason,
    'service_missing_savepoint'
  );

  // Oversized services array
  const oversized = new Array(65).fill(null);
  assert.equal(
    runRegionAction({ prepare: noopPrepare, stage: noopStage, services: oversized }).reason,
    'invalid_services'
  );

  // Getter on prepare handle and invalid handle invoking cancel
  let cancelCalled = false;
  assert.equal(
    runRegionAction({
      prepare: () => {
        const h = {
          cancel: () => {
            cancelCalled = true;
            return { ok: true };
          },
          ok: true,
        };
        Object.defineProperty(h, 'commit', {
          enumerable: true,
          get() {
            throw new Error('commit getter must not run');
          },
        });
        return h;
      },
      stage: () => ({ regionKey: makeRegion(), spec: { kind: 'world.flag.set' } }),
    }).reason,
    'invalid_prepare_handle'
  );
  assert.equal(cancelCalled, true);

  // Getter named 'then' on commit result
  let cancelThen = false;
  assert.equal(
    runRegionAction({
      prepare: () => ({
        ok: true,
        commit: () => {
          const r = { opId: 'x', kind: 'k' };
          Object.defineProperty(r, 'then', {
            get() {
              throw new Error('then getter must not run');
            },
          });
          return r;
        },
        cancel: () => {
          cancelThen = true;
          return { ok: true };
        },
      }),
      stage: () => ({ regionKey: makeRegion(), spec: { kind: 'world.flag.set' } }),
    }).reason,
    'async_commit_not_supported'
  );
  assert.equal(cancelThen, true);
});
